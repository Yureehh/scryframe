"""Freeze a development workload and unopened reservations without certifying a test."""

import hashlib
import json
import math
from pathlib import Path
from typing import Any, cast


def _object(value: object) -> dict[str, Any]:
    if not isinstance(value, dict) or any(not isinstance(k, str) for k in value):
        raise ValueError("expected a partition object")
    return cast(dict[str, Any], value)


def _rows(value: object) -> list[dict[str, Any]]:
    if not isinstance(value, list):
        raise ValueError("expected a partition array")
    return [_object(row) for row in value]


def _text(value: object) -> str:
    if not isinstance(value, str) or not value:
        raise ValueError("expected nonempty partition text")
    return value


def _pinned(pin: dict[str, Any]) -> bytes:
    path = Path(_text(pin.get("path")))
    expected = _text(pin.get("sha256"))
    digest = hashlib.sha256()
    content = bytearray()
    keep = path.suffix in {".json", ".jsonl"}
    with path.open("rb") as incoming:
        while block := incoming.read(1024 * 1024):
            digest.update(block)
            if keep:
                content.extend(block)
    if digest.hexdigest() != expected:
        raise ValueError(f"partition input hash mismatch: {path}")
    return bytes(content)


def _time(value: object) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError("invalid frame time")
    result = float(value)
    if not math.isfinite(result) or result < 0:
        raise ValueError("invalid frame time")
    return result


def freeze_partitions(inventory: Path, output: Path) -> None:
    """Verify pinned inputs and exclusively write a reproducible private generation.

    Reserved recordings have metadata only. Empty train/test outputs are explicit
    reservations, not usable evaluation sets. No image decoding or media download
    occurs; exact hashes cannot establish absence of perceptual near-duplicates.
    """
    original = inventory.read_bytes()
    data = _object(json.loads(original))
    for pin in _rows(data.get("permission_evidence", [])):
        _pinned(pin)
    recordings = _rows(data.get("recordings"))
    if not recordings:
        raise ValueError("no recordings")
    by_group: dict[str, dict[str, Any]] = {}
    videos: set[str] = set()
    uploaders: dict[str, set[str]] = {}
    for source in recordings:
        group = _text(source.get("group"))
        video = _text(source.get("video_id"))
        partition = source.get("partition")
        if partition not in {"development", "reserved"}:
            raise ValueError("only development or unopened reserved sources allowed")
        if group in by_group or video in videos:
            raise ValueError("recording group/video reused")
        _text(source.get("domain"))
        metadata = _object(json.loads(_pinned(_object(source.get("metadata")))))
        if metadata.get("id") != f"v{video}":
            raise ValueError("metadata/video mismatch")
        uploader = _text(metadata.get("uploader"))
        uploaders.setdefault(uploader, set()).add(group)
        by_group[group] = source
        videos.add(video)

    frames: dict[tuple[str, float], dict[str, Any]] = {}
    hashes: dict[str, str] = {}
    labels: list[dict[str, Any]] = []
    seen: set[tuple[str, float]] = set()
    workloads = _rows(data.get("workloads"))
    if not workloads:
        raise ValueError("no development workload")
    for pin in workloads:
        workload = _object(json.loads(_pinned(pin)))
        for frame in _rows(workload.get("frames")):
            group = _text(frame.get("group"))
            if group not in by_group or by_group[group]["partition"] != "development":
                raise ValueError("reserved or unknown group has exposed frames")
            key = group, _time(frame.get("t"))
            digest = _text(frame.get("sha256"))
            if key in frames or (digest in hashes and hashes[digest] != group):
                raise ValueError("duplicate frame/group leakage")
            _pinned(frame)
            frames[key] = frame
            hashes[digest] = group
        files = _object(workload.get("files"))
        raw = _pinned(_object(files.get("manifest")))
        for line in raw.splitlines():
            if not line.strip():
                continue
            row = _object(json.loads(line))
            group = _text(row.get("group"))
            key = group, _time(row.get("t"))
            if key not in frames or key in seen:
                raise ValueError("duplicate or unbound annotation frame")
            if row.get("video_id") != by_group[group]["video_id"]:
                raise ValueError("annotation/video mismatch")
            if row.get("role") not in {None, "extra", "dev", "development"}:
                raise ValueError("exposed workload has incompatible role")
            seen.add(key)
            labels.append(row)
    if seen != frames.keys():
        raise ValueError("incomplete frame/annotation binding")

    def encoded(value: object) -> bytes:
        return (
            json.dumps(value, sort_keys=True, separators=(",", ":")) + "\n"
        ).encode()

    labels.sort(key=lambda row: (row["group"], row["t"]))
    groups = {
        name: sorted(s["group"] for s in recordings if s["partition"] == name)
        for name in ["development", "reserved"]
    }
    groups.update(train=[], final_test=[])
    payloads = {
        "development.jsonl": b"".join(encoded(row) for row in labels),
        "reserved.jsonl": b"".join(encoded(by_group[g]) for g in groups["reserved"]),
        "train.jsonl": b"",
        "final-test.jsonl": b"",
    }
    report = {
        "schema_version": 1,
        "inventory_sha256": hashlib.sha256(original).hexdigest(),
        "inputs": data,
        "groups": groups,
        "frame_count": len(frames),
        "frames": sorted(frames.values(), key=lambda row: (row["group"], row["t"])),
        "shared_uploaders": sorted(u for u, gs in uploaders.items() if len(gs) > 1),
        "final_test_ready": False,
        "independence": "Unverified; separate URLs and dates do not certify independence.",
        "duplicate_check": "Pinned exposed bytes and video/group keys only; reserved pixels unopened, perceptual near-duplicates untested.",
        "access_policy": "Development may be inspected; reserved pixels/labels/results stay unopened until split review and criteria freeze. No training or redistribution authorized.",
        "outputs": {
            name: hashlib.sha256(value).hexdigest() for name, value in payloads.items()
        },
    }
    payloads["partitions.json"] = encoded(report)
    output.mkdir()
    for name, content in payloads.items():
        with (output / name).open("xb") as destination:
            destination.write(content)
