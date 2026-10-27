"""The full builder requires exact bounded surface coverage and approved provenance."""

import hashlib
import importlib.util
import json
from pathlib import Path

import pytest

SCRIPT = (
    Path(__file__).resolve().parents[4] / "scripts/scryframe/build_reference_bank.py"
)
spec = importlib.util.spec_from_file_location("complete_bank", SCRIPT)
assert spec is not None and spec.loader is not None
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)


def test_complete_matching_retains_physical_surfaces() -> None:
    refs = [
        {"printing_id": "fictional", "surface": i, "reference_id": f"{i:064x}"}
        for i in (0, 1)
    ]
    cards = [{"id": f"fictional:{i}"} for i in (0, 1)]
    assert set(builder.match_references(refs, cards, complete=True)) == {
        "fictional:0",
        "fictional:1",
    }
    with pytest.raises(ValueError, match="match exactly"):
        builder.match_references(refs + refs[:1], cards, complete=True)
    with pytest.raises(ValueError, match="match exactly"):
        builder.match_references(refs, cards[:-1], complete=True)


@pytest.mark.parametrize("count,valid", [(61000, True), (61001, False)])
def test_complete_reference_bound(count: int, valid: bool) -> None:
    refs = [
        {"printing_id": str(i), "surface": 0, "reference_id": f"{i:064x}"}
        for i in range(count)
    ]
    cards = [{"id": str(i) + ":0"} for i in range(count)]
    if valid:
        assert len(builder.match_references(refs, cards, complete=True)) == count
    else:
        with pytest.raises(ValueError, match="match exactly"):
            builder.match_references(refs, cards, complete=True)


def test_complete_projection_and_owner_binding_verified(tmp_path: Path) -> None:
    projection = b'{"game":"magic","cards":[]}\n'
    (tmp_path / "cardvision.json").write_bytes(projection)
    (tmp_path / "identity-bindings.json").write_text(
        json.dumps(
            {
                "references": [
                    {
                        "id": "fictional:0",
                        "reference_id": "0" * 64,
                        "parent_id": "oracle:fictional",
                    }
                ]
            }
        )
    )
    (tmp_path / "parents.jsonl").write_text("{}\n")
    digest = "a" * 64
    metadata = {
        "schema": "scryframe-complete-projection-v1",
        "inventory_sha256": digest,
        "references": 1,
        "files": {
            name: hashlib.sha256((tmp_path / name).read_bytes()).hexdigest()
            for name in ("cardvision.json", "identity-bindings.json", "parents.jsonl")
        },
    }
    (tmp_path / "projection.json").write_text(json.dumps(metadata))
    approval = tmp_path / "approval.json"
    approval.write_text(
        json.dumps(
            {
                "approved": True,
                "manifest_sha256": digest,
                "limits": {"reference_limit": 61000, "image_bytes": 8 * 1024**3},
            }
        )
    )
    refs = {
        "complete_inventory_sha256": digest,
        "approval_sha256": hashlib.sha256(approval.read_bytes()).hexdigest(),
        "references": [
            {
                "reference_id": "0" * 64,
                "printing_id": "fictional",
                "surface": 0,
                "parent_id": "oracle:fictional",
            }
        ],
        "limits": json.loads(approval.read_text())["limits"],
        "charged_image_bytes": 100,
    }
    assert (
        builder.verify_complete_generation(refs, tmp_path, approval, projection)[
            "approved"
        ]
        is True
    )
    refs["references"][0]["parent_id"] = "oracle:wrong"
    with pytest.raises(ValueError, match="binding"):
        builder.verify_complete_generation(refs, tmp_path, approval, projection)
    refs["references"][0]["parent_id"] = "oracle:fictional"
    (tmp_path / "parents.jsonl").write_text("changed")
    with pytest.raises(ValueError, match="hash"):
        builder.verify_complete_generation(refs, tmp_path, approval, projection)


def test_builder_clock_shares_acquisition_budget_and_refuses_exhaustion(
    tmp_path: Path,
) -> None:
    import sqlite3
    import time

    opening = tmp_path / "opening.json"
    opening.write_text(json.dumps({"charged_seconds": 1}))
    (tmp_path / "job.json").write_text(
        json.dumps(
            {
                "opening_sha256": hashlib.sha256(opening.read_bytes()).hexdigest(),
                "approval_sha256": "approval",
                "manifest_sha256": "manifest",
            }
        )
    )
    (tmp_path / "lock").write_text("")
    with sqlite3.connect(tmp_path / "checkpoint.sqlite3") as db:
        db.execute(
            "CREATE TABLE runs(run INTEGER PRIMARY KEY,seconds REAL,script_sha256 TEXT)"
        )
        db.execute("INSERT INTO runs(seconds,script_sha256) VALUES (100,'fixture')")
    refs = {"workdir": str(tmp_path), "approval_sha256": "approval"}
    approved = {
        "manifest_sha256": "manifest",
        "limits": {"cumulative_seconds": 3600, "free_reserve_bytes": 8 * 1024**3},
    }
    with builder.complete_build_budget(
        refs, approved, opening, time.monotonic()
    ) as budget:
        assert budget["seconds_before"] == 101
        assert budget["reserved_seconds"] == 3499
    with sqlite3.connect(tmp_path / "checkpoint.sqlite3") as db:
        charged = db.execute(
            "SELECT seconds FROM runs WHERE run=?", (budget["run"],)
        ).fetchone()[0]
        assert 0 <= charged < 3499
        db.execute("UPDATE runs SET seconds=3600 WHERE run=1")
    with (
        pytest.raises(ValueError, match="time exhausted"),
        builder.complete_build_budget(refs, approved, opening, time.monotonic()),
    ):
        pass
