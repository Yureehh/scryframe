"""Partition metadata must never silently promote exposed or reserved footage."""

import hashlib
import json
from pathlib import Path

import pytest
from strixia_scryframe.partitions import freeze_partitions


def put(path: Path, value: object) -> dict[str, str]:
    path.write_text(json.dumps(value))
    return {"path": str(path), "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}


def inventory(tmp_path: Path) -> Path:
    meta = put(tmp_path / "a.json", {"id": "v123", "uploader": "shared"})
    reserved = put(tmp_path / "b.json", {"id": "v456", "uploader": "shared"})
    frame = tmp_path / "owned-frame.bin"
    frame.write_bytes(b"owned fixture, not decoded")
    manifest = tmp_path / "labels.jsonl"
    manifest.write_text(json.dumps({"group": "a", "video_id": "123", "t": 1}) + "\n")
    workload = put(
        tmp_path / "workload.json",
        {
            "files": {
                "manifest": {
                    "path": str(manifest),
                    "sha256": hashlib.sha256(manifest.read_bytes()).hexdigest(),
                }
            },
            "frames": [
                {
                    "group": "a",
                    "t": 1,
                    "path": str(frame),
                    "sha256": hashlib.sha256(frame.read_bytes()).hexdigest(),
                }
            ],
        },
    )
    path = tmp_path / "inventory.json"
    put(
        path,
        {
            "recordings": [
                {
                    "group": "a",
                    "video_id": "123",
                    "partition": "development",
                    "domain": "current",
                    "metadata": meta,
                },
                {
                    "group": "b",
                    "video_id": "456",
                    "partition": "reserved",
                    "domain": "historical",
                    "metadata": reserved,
                },
            ],
            "workloads": [workload],
        },
    )
    return path


def test_freeze_is_reproducible_and_reserved_source_is_not_a_final_test(
    tmp_path: Path,
) -> None:
    source = inventory(tmp_path)
    first, second = tmp_path / "first", tmp_path / "second"
    freeze_partitions(source, first)
    freeze_partitions(source, second)
    assert {p.name: p.read_bytes() for p in first.iterdir()} == {
        p.name: p.read_bytes() for p in second.iterdir()
    }
    report = json.loads((first / "partitions.json").read_text())
    assert report["groups"] == {
        "development": ["a"],
        "reserved": ["b"],
        "train": [],
        "final_test": [],
    }
    assert report["final_test_ready"] is False
    assert report["shared_uploaders"] == ["shared"]
    assert report["frame_count"] == 1
    assert (
        (first / "train.jsonl").read_bytes()
        == (first / "final-test.jsonl").read_bytes()
        == b""
    )
    with pytest.raises(FileExistsError):
        freeze_partitions(source, first)


@pytest.mark.parametrize(
    "change",
    [
        "source-reuse",
        "reserved-labels",
        "tampered-frame",
        "tampered-metadata",
        "promoted-test",
        "duplicate-frame-group",
    ],
)
def test_invalid_or_leaking_inputs_are_refused(tmp_path: Path, change: str) -> None:
    source = inventory(tmp_path)
    data = json.loads(source.read_text())
    if change == "source-reuse":
        data["recordings"][1]["video_id"] = "123"
    elif change == "reserved-labels":
        data["recordings"][0]["partition"] = "reserved"
    elif change == "tampered-frame":
        (tmp_path / "owned-frame.bin").write_bytes(b"changed")
    elif change == "tampered-metadata":
        (tmp_path / "b.json").write_text("{}")
    elif change == "promoted-test":
        data["recordings"][1]["partition"] = "final_test"
    else:
        data["recordings"][1]["partition"] = "development"
        workload = json.loads((tmp_path / "workload.json").read_text())
        workload["frames"].append({**workload["frames"][0], "group": "b"})
        data["workloads"][0] = put(tmp_path / "workload.json", workload)
    source.write_text(json.dumps(data))
    with pytest.raises(ValueError):
        freeze_partitions(source, tmp_path / "output")
    assert not (tmp_path / "output").exists()
