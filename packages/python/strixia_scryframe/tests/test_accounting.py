"""Every labeled hover remains accounted for, including unverifiable predictions."""

import hashlib
import json
import subprocess
from pathlib import Path

import pytest
from strixia_scryframe.accounting import account_hover


def fixture(tmp_path: Path) -> tuple[Path, Path, Path]:
    bank = tmp_path / "bank.json"
    bank.write_text(json.dumps({"entries": [{"cardId": "A"}, {"cardId": "C"}]}))
    points = []
    events = []
    faces = []
    cases = [
        ("face", "A", "A-alt", True),
        ("face", "B", None, True),
        ("face", "A", None, False),
        ("face", "A", None, True),
        ("face", "A", "C", True),
        ("face", None, "A", True),
        ("back", None, None, False),
        ("not-card", None, "A", True),
        ("face", "A", None, True),
    ]
    for n, (kind, truth, shown, detected) in enumerate(cases):
        x = (n + 0.5) / 10
        point: dict[str, object] = {
            "id": str(n),
            "x": x,
            "y": 0.5,
            "kind": kind,
            "origin": "seeded",
            "attributes": {"slice": "tabletop"},
        }
        if kind == "face":
            point.update(
                card_id=truth, identity="named" if truth else "unknown", readable="yes"
            )
        points.append(point)
        events.append(
            {
                "label": str(n),
                "kind": "point",
                "x": x,
                "y": 0.5,
                "truthId": truth,
                "shownId": shown,
                "outcome": "nothing",
            }
        )
        if detected:
            faces.append({"box": [x * 100 - 2, 45, 4, 10], "accepted": n == 8})
    manifest = tmp_path / "labels.jsonl"
    row = {
        "platform": "local",
        "video_id": "fixture-a",
        "t": 1,
        "group": "fixture-group",
        "completeness": "points",
        "points": points,
        "frame_width": 100,
        "frame_height": 100,
    }
    manifest.write_text(json.dumps(row) + "\n")
    header = {
        "kind": "cardvision-hover-evidence",
        "version": 1,
        "configuration": {
            "files": {"bank": {"sha256": hashlib.sha256(bank.read_bytes()).hexdigest()}}
        },
        "identities": {
            "A": "identity-a",
            "A-alt": "identity-a",
            "B": "identity-b",
            "C": "identity-c",
        },
    }
    evidence = tmp_path / "evidence.jsonl"
    frame = {
        "platform": "local",
        "video_id": "fixture-a",
        "t": 1,
        "group": "fixture-group",
        "frame": {"width": 100, "height": 100},
        "events": events,
        "faces": faces,
    }
    evidence.write_text(json.dumps(header) + "\n" + json.dumps(frame) + "\n")
    return manifest, evidence, bank


def test_counts_distinguish_identity_coverage_detection_and_acceptance(
    tmp_path: Path,
) -> None:
    manifest, evidence, bank = fixture(tmp_path)
    report = account_hover(manifest, evidence, bank)
    assert report["event_count"] == 9
    assert report["groups"] == ["fixture-group"]
    assert report["outcomes"] == {
        "correct": 1,
        "catalog_missing": 1,
        "detector_miss_at_point": 1,
        "abstained": 1,
        "wrong_identity": 1,
        "unknown_truth": 1,
        "suppressed_on_nonface": 1,
        "shown_on_nonface": 1,
        "hover_not_selected": 1,
    }
    assert report["displayed"] == {
        "total": 4,
        "verified_correct": 1,
        "verified_incorrect": 2,
        "unverifiable": 1,
    }
    assert report["display_precision"] is None
    assert report["slices"]["tabletop"]["events"] == 9
    assert report["group_interval"] is None
    assert {event["origin"] for event in report["events"]} == {"seeded"}


def test_wrong_bank_or_incomplete_evidence_is_refused(tmp_path: Path) -> None:
    manifest, evidence, bank = fixture(tmp_path)
    original = bank.read_text()
    bank.write_text(original + " ")
    with pytest.raises(ValueError, match="bank hash"):
        account_hover(manifest, evidence, bank)
    bank.write_text(original)
    lines = evidence.read_text().splitlines()
    frame = json.loads(lines[1])
    frame["events"].pop()
    evidence.write_text(lines[0] + "\n" + json.dumps(frame) + "\n")
    with pytest.raises(ValueError, match="point coverage"):
        account_hover(manifest, evidence, bank)


def test_coordinates_and_duplicate_rows_cannot_silently_join(tmp_path: Path) -> None:
    manifest, evidence, bank = fixture(tmp_path)
    lines = evidence.read_text().splitlines()
    frame = json.loads(lines[1])
    frame["events"][0]["x"] += 0.1
    evidence.write_text(lines[0] + "\n" + json.dumps(frame) + "\n")
    with pytest.raises(ValueError, match="coordinates"):
        account_hover(manifest, evidence, bank)
    evidence.write_text("\n".join(lines + [lines[1]]) + "\n")
    with pytest.raises(ValueError, match="duplicate"):
        account_hover(manifest, evidence, bank)


def test_one_recording_cannot_be_counted_as_two_independent_groups(
    tmp_path: Path,
) -> None:
    manifest, evidence, bank = fixture(tmp_path)
    row = json.loads(manifest.read_text())
    second = dict(row, t=2, group="invented-independent-group")
    manifest.write_text(json.dumps(row) + "\n" + json.dumps(second) + "\n")
    lines = evidence.read_text().splitlines()
    frame = json.loads(lines[1])
    second_frame = dict(frame, t=2, group="invented-independent-group")
    evidence.write_text("\n".join(lines + [json.dumps(second_frame)]) + "\n")
    with pytest.raises(ValueError, match="multiple groups"):
        account_hover(manifest, evidence, bank)


def test_cli_preserves_existing_report(tmp_path: Path) -> None:
    manifest, evidence, bank = fixture(tmp_path)
    output = tmp_path / "report.json"
    command = [
        "scryframe-account-hover",
        str(manifest),
        str(evidence),
        str(bank),
        "--output",
        str(output),
    ]
    subprocess.run(command, check=True, capture_output=True, text=True)
    before = output.read_bytes()
    failure = subprocess.run(command, capture_output=True, text=True)
    assert failure.returncode == 1 and "File exists" in failure.stderr
    assert output.read_bytes() == before
