"""Keep unknown and unsupported truth visible beside pinned CardVision hover evidence."""

import argparse
import hashlib
import json
import math
import sys
from collections import Counter
from pathlib import Path
from typing import Any, cast

from strixia_scryframe.catalog import _load

type Record = dict[str, Any]


def _object(value: object) -> Record:
    if not isinstance(value, dict) or any(not isinstance(k, str) for k in value):
        raise ValueError("expected a JSON object")
    return cast(Record, value)


def _objects(value: object) -> list[Record]:
    if not isinstance(value, list):
        raise ValueError("expected an object array")
    return [_object(v) for v in value]


def _number(value: object) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError("expected a finite number")
    result = float(value)
    if not math.isfinite(result):
        raise ValueError("expected a finite number")
    return result


def _text(value: object) -> str:
    if not isinstance(value, str) or not value:
        raise ValueError("expected a nonempty string")
    return value


def _records(path: Path) -> list[Record]:
    rows = []
    with path.open() as incoming:
        while line := incoming.readline(4 * 1024**2 + 1):
            if len(line.encode()) > 4 * 1024**2:
                raise ValueError("JSONL record exceeds 4 MiB")
            if line.strip():
                rows.append(_object(_load(line)))
    if not rows:
        raise ValueError("empty JSONL input")
    return rows


def _key(row: Record) -> tuple[str, str, float]:
    return _text(row["platform"]), _text(row["video_id"]), _number(row["t"])


def _covers(face: Record, x: float, y: float) -> bool:
    box = face["box"]
    if not isinstance(box, list) or len(box) != 4:
        raise ValueError("invalid detector box")
    left, top, width, height = [_number(v) for v in box]
    if width < 0 or height < 0 or not isinstance(face["accepted"], bool):
        raise ValueError("invalid detector box/acceptance")
    return left <= x <= left + width and top <= y <= top + height


def account_hover(manifest: Path, evidence: Path, bank: Path) -> Record:
    """Join all point labels to evidence, without treating absent truth as correctness.

    Counts describe selected points, not video-time frequency or IoU detection
    metrics. Statistical intervals remain the upstream grouped evaluator's job.
    """
    labels = _records(manifest)
    header, *frames = _records(evidence)
    if (
        header.get("kind") != "cardvision-hover-evidence"
        or type(header.get("version")) is not int
        or header.get("version") != 1
    ):
        raise ValueError("unsupported CardVision evidence contract")
    bank_bytes = bank.read_bytes()
    bank_hash = hashlib.sha256(bank_bytes).hexdigest()
    files = _object(_object(header["configuration"])["files"])
    if _object(files["bank"])["sha256"] != bank_hash:
        raise ValueError("evidence bank hash does not match supplied bank")
    identities = _object(header["identities"])
    if any(not isinstance(v, str) or not v for v in identities.values()):
        raise ValueError("invalid identity mapping")
    entries = _objects(_object(_load(bank_bytes.decode()))["entries"])
    supported = {_text(identities[_text(e["cardId"])]) for e in entries}
    if not supported:
        raise ValueError("empty bank")
    indexed: dict[tuple[str, str, float], Record] = {}
    for frame in frames:
        key = _key(frame)
        if key in indexed:
            raise ValueError("duplicate evidence frame")
        indexed[key] = frame
    counts: Counter[str] = Counter()
    displayed: Counter[str] = Counter(
        total=0, verified_correct=0, verified_incorrect=0, unverifiable=0
    )
    slices: dict[str, Record] = {}
    groups: set[str] = set()
    recording_groups: dict[tuple[str, str], str] = {}
    seen: set[tuple[str, str, float]] = set()
    details = []
    for row in labels:
        key = _key(row)
        if key in seen:
            raise ValueError("duplicate manifest frame")
        seen.add(key)
        if row.get("completeness") != "points":
            raise ValueError(
                "this report requires point labels; boxes use upstream detector evaluation"
            )
        frame = indexed[key]
        group = _text(row["group"])
        if frame["group"] != group:
            raise ValueError("recording group mismatch")
        recording = key[:2]
        if recording in recording_groups and recording_groups[recording] != group:
            raise ValueError("one recording cannot be assigned to multiple groups")
        recording_groups[recording] = group
        groups.add(group)
        size = _object(frame["frame"])
        width, height = _number(size["width"]), _number(size["height"])
        if (
            width <= 0
            or height <= 0
            or (width, height) != (row["frame_width"], row["frame_height"])
        ):
            raise ValueError("frame dimension mismatch")
        points = _objects(row["points"])
        events = _objects(frame["events"])
        event_map = {_text(e["label"]): e for e in events if e.get("kind") == "point"}
        if len(event_map) != len(events) or len(
            {_text(p["id"]) for p in points}
        ) != len(points):
            raise ValueError("duplicate or non-point evidence")
        if set(event_map) != {_text(p["id"]) for p in points}:
            raise ValueError("evidence point coverage differs from labels")
        faces = _objects(frame["faces"])
        for point in points:
            event = event_map[point["id"]]
            x, y = _number(point["x"]), _number(point["y"])
            if not 0 <= x <= 1 or not 0 <= y <= 1:
                raise ValueError("point coordinates outside frame")
            if (
                abs(x - _number(event["x"])) > 1e-6
                or abs(y - _number(event["y"])) > 1e-6
            ):
                raise ValueError("point coordinates differ from evidence")
            truth = point.get("card_id") if point["kind"] == "face" else None
            if truth != event.get("truthId"):
                raise ValueError("truth identity differs from evidence")
            shown = event.get("shownId")
            shown_key = _text(identities[_text(shown)]) if shown is not None else None
            covering = [f for f in faces if _covers(f, x * width, y * height)]
            if point["kind"] == "face":
                if point.get("identity") not in {"named", "unknown", "unlabeled"}:
                    raise ValueError("invalid face identity state")
                if (point["identity"] == "named") != (truth is not None):
                    raise ValueError("named/unknown face has incompatible truth ID")
                true_key = (
                    _text(identities[_text(truth)]) if truth is not None else None
                )
                if true_key is None:
                    outcome = "unknown_truth"
                elif true_key not in supported:
                    outcome = "catalog_missing"
                elif shown_key is not None:
                    outcome = "correct" if shown_key == true_key else "wrong_identity"
                elif not covering:
                    outcome = "detector_miss_at_point"
                else:
                    outcome = (
                        "hover_not_selected"
                        if any(f["accepted"] for f in covering)
                        else "abstained"
                    )
                verification = (
                    "unverifiable"
                    if true_key is None
                    else (
                        "verified_correct"
                        if shown_key == true_key
                        else "verified_incorrect"
                    )
                )
            elif point["kind"] in {"back", "not-card"}:
                adjacent = event.get("outcome") == "adjacent"
                outcome = (
                    "adjacent_show"
                    if shown is not None and adjacent
                    else (
                        "shown_on_nonface"
                        if shown is not None
                        else "suppressed_on_nonface"
                    )
                )
                verification = "unverifiable" if adjacent else "verified_incorrect"
            elif point["kind"] == "unreadable":
                outcome, verification = "unreadable_target", "unverifiable"
            else:
                raise ValueError("unsupported point kind")
            counts[outcome] += 1
            if shown is not None:
                displayed["total"] += 1
                displayed[verification] += 1
            name = _text(
                _object(point.get("attributes", {})).get("slice", "unspecified")
            )
            section = slices.setdefault(name, {"events": 0, "outcomes": {}})
            section["events"] += 1
            section["outcomes"][outcome] = section["outcomes"].get(outcome, 0) + 1
            details.append(
                {
                    "frame": list(key),
                    "point": point["id"],
                    "origin": point.get("origin"),
                    "group": group,
                    "slice": name,
                    "outcome": outcome,
                    "shown_id": shown,
                    "raw_boxes_at_point": len(covering),
                    "readable": point.get("readable"),
                }
            )
    if seen != set(indexed):
        raise ValueError("evidence frame coverage differs from labels")
    return {
        "schema_version": 1,
        "event_count": sum(counts.values()),
        "frame_count": len(labels),
        "groups": sorted(groups),
        "outcomes": dict(sorted(counts.items())),
        "displayed": dict(displayed),
        "display_precision": None,
        "precision_note": "Not estimated: unknown displayed identities remain explicit; validate ground truth and domain before computing precision.",
        "group_interval": None,
        "interval_note": "Unavailable with fewer than two recording groups."
        if len(groups) < 2
        else "Use the pinned upstream group bootstrap; no parallel statistics implementation.",
        "slices": dict(sorted(slices.items())),
        "events": details,
        "inputs": {
            "manifest_sha256": hashlib.sha256(manifest.read_bytes()).hexdigest(),
            "evidence_sha256": hashlib.sha256(evidence.read_bytes()).hexdigest(),
            "bank_sha256": bank_hash,
        },
        "upstream_configuration": header["configuration"],
        "upstream_runtime": header.get("runtime"),
        "adapter_source_sha256": hashlib.sha256(
            Path(__file__).read_bytes()
        ).hexdigest(),
        "limitations": [
            "Point-local detector coverage is not bounding-box recall/precision.",
            "Manual hover samples are not false-tooltip frequency per unit video time.",
            "Coordinate/truth joins checked; pixel-to-label binding needs the dataset provenance.",
            "Exact printing/artwork are not scored.",
        ],
    }


def main() -> int:
    """Write a new local accounting report; no frames, model execution or network access."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("evidence", type=Path)
    parser.add_argument("bank", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    try:
        report = account_hover(args.manifest, args.evidence, args.bank)
        with args.output.open("x") as output:
            json.dump(report, output, sort_keys=True, indent=2, allow_nan=False)
            output.write("\n")
    except (OSError, ValueError, KeyError, TypeError) as error:
        print(f"scryframe-account-hover: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
