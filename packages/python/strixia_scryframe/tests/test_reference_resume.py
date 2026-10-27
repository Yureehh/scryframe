"""Complete acquisition resumes its own work and never publishes an incomplete bank input."""

import hashlib
import importlib.util
import json
from pathlib import Path
from types import SimpleNamespace

import pytest

SCRIPT = (
    Path(__file__).resolve().parents[4] / "scripts/scryframe/acquire_reference_batch.py"
)
spec = importlib.util.spec_from_file_location("reference_resume", SCRIPT)
assert spec is not None and spec.loader is not None
batch = importlib.util.module_from_spec(spec)
spec.loader.exec_module(batch)


def inputs(tmp_path: Path) -> tuple[Path, Path, Path]:
    inventory = tmp_path / "inventory"
    inventory.mkdir()
    refs = [
        {
            "id": f"{i:064x}",
            "parent_id": f"oracle:fictional-{i}",
            "printing_id": f"00000000-0000-4000-8000-{i:012d}",
            "surface": 0,
            "printing_ids": [f"00000000-0000-4000-8000-{i:012d}"],
            "image_url": f"https://cards.scryfall.io/{i}.webp",
        }
        for i in (1, 2)
    ]
    raw = "".join(json.dumps(r) + "\n" for r in refs).encode()
    (inventory / "references.jsonl").write_bytes(raw)
    (inventory / "identities.jsonl").write_text("{}\n")
    (inventory / "deficits.jsonl").write_bytes(b"")
    manifest = {
        "recipe": {"schema": "scryframe-modern-inventory-v1"},
        "metadata_complete": True,
        "references": 2,
        "files": {
            n: hashlib.sha256((inventory / n).read_bytes()).hexdigest()
            for n in ("references.jsonl", "identities.jsonl", "deficits.jsonl")
        },
    }
    (inventory / "manifest.json").write_text(json.dumps(manifest))
    digest = hashlib.sha256((inventory / "manifest.json").read_bytes()).hexdigest()
    approval = tmp_path / "approval.json"
    approval.write_text(
        json.dumps(
            {
                "approved": True,
                "manifest_sha256": digest,
                "limits": {
                    "image_bytes": 1000,
                    "per_image_bytes": 32,
                    "reference_limit": 10,
                    "temporary_bytes": 16 * 1024**3,
                    "free_reserve_bytes": 8 * 1024**3,
                    "cumulative_seconds": 3600,
                },
            }
        )
    )
    opening = tmp_path / "opening.json"
    opening.write_text(
        json.dumps(
            {
                "approval_sha256": hashlib.sha256(approval.read_bytes()).hexdigest(),
                "approved_manifest_sha256": digest,
                "charged_image_bytes": 10,
                "charged_seconds": 1,
            }
        )
    )
    return inventory, approval, opening


def fake_network(monkeypatch: pytest.MonkeyPatch, calls: list[str]) -> None:
    def download(url: str, target: Path, **kwargs: object) -> dict[str, object]:
        calls.append(url)
        target.write_bytes(b"owned")
        return {
            "bytes": 5,
            "sha256": hashlib.sha256(b"owned").hexdigest(),
            "url": url,
            "attempts": 1,
        }

    monkeypatch.setattr(batch, "download", download)
    monkeypatch.setattr(
        batch, "validate_image", lambda *args: {"width": 100, "height": 140}
    )
    monkeypatch.setattr(
        batch.importlib, "import_module", lambda name: SimpleNamespace()
    )


def test_resume_skips_verified_work_and_publishes_only_exact_coverage(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    inv, approval, opening = inputs(tmp_path)
    work = tmp_path / "work"
    out = tmp_path / "published"
    calls: list[str] = []
    fake_network(monkeypatch, calls)
    first = batch.acquire_complete(inv, approval, opening, work, out, max_new=1)
    assert first["completed"] == 1 and not first["published"] and not out.exists()
    second = batch.acquire_complete(
        inv, approval, opening, work, out, resume=True, max_new=1
    )
    assert second["completed"] == 2 and second["published"]
    assert len(calls) == 2 and len(set(calls)) == 2
    records = json.loads((out / "references.json").read_text())["references"]
    assert len(records) == 2 and all(
        (out / r["path"]).read_bytes() == b"owned" for r in records
    )
    assert (
        second["charged_image_bytes"] == 20
    )  # opening10 + two successful5-byte images


def test_changed_approval_fails_before_network(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    inv, approval, opening = inputs(tmp_path)
    calls: list[str] = []
    fake_network(monkeypatch, calls)
    approval.write_text(approval.read_text() + " ")
    with pytest.raises(ValueError, match="opening|approval"):
        batch.acquire_complete(
            inv, approval, opening, tmp_path / "work", tmp_path / "out"
        )
    assert not calls and not (tmp_path / "work").exists()


def test_failed_attempt_remains_charged_and_can_resume(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    inv, approval, opening = inputs(tmp_path)
    work = tmp_path / "work"
    out = tmp_path / "out"
    fake_network(monkeypatch, [])

    def fail(*args: object, **kwargs: object) -> None:
        raise ConnectionError("fixture interruption")

    monkeypatch.setattr(batch, "download", fail)
    with pytest.raises(ConnectionError, match="interruption"):
        batch.acquire_complete(inv, approval, opening, work, out, max_new=1)
    assert not out.exists()
    calls: list[str] = []
    fake_network(monkeypatch, calls)
    result = batch.acquire_complete(
        inv, approval, opening, work, out, resume=True, max_new=1
    )
    assert result["charged_image_bytes"] >= 10 + 3 * 32 + 5
    assert result["completed"] == 1 and not result["published"]


def test_invalid_source_and_existing_output_do_not_touch_owner_files(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    inv, approval, opening = inputs(tmp_path)
    calls: list[str] = []
    fake_network(monkeypatch, calls)
    output = tmp_path / "owner-output"
    output.write_text("preserve")
    with pytest.raises(FileExistsError):
        batch.acquire_complete(inv, approval, opening, tmp_path / "unused", output)
    assert output.read_text() == "preserve" and not (tmp_path / "unused").exists()
    (inv / "references.jsonl").write_text("changed")
    with pytest.raises(ValueError, match="hash"):
        batch.acquire_complete(
            inv, approval, opening, tmp_path / "unused", tmp_path / "out"
        )
    assert not calls and not (tmp_path / "unused").exists()


def test_disk_reserve_stops_before_request_and_resume_can_continue(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    inv, approval, opening = inputs(tmp_path)
    calls: list[str] = []
    fake_network(monkeypatch, calls)
    monkeypatch.setattr(
        batch.shutil, "disk_usage", lambda path: SimpleNamespace(free=0)
    )
    work = tmp_path / "work"
    out = tmp_path / "out"
    with pytest.raises(ValueError, match="free-disk"):
        batch.acquire_complete(inv, approval, opening, work, out, max_new=1)
    assert not calls and not out.exists()
    monkeypatch.setattr(
        batch.shutil, "disk_usage", lambda path: SimpleNamespace(free=100 * 1024**3)
    )
    result = batch.acquire_complete(
        inv, approval, opening, work, out, resume=True, max_new=2
    )
    assert result["published"] and len(calls) == 2


def test_corrupt_completed_file_never_publishes(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    inv, approval, opening = inputs(tmp_path)
    calls: list[str] = []
    fake_network(monkeypatch, calls)
    work = tmp_path / "work"
    out = tmp_path / "out"
    batch.acquire_complete(inv, approval, opening, work, out, max_new=1)
    image = next((work / "images").glob("*.image"))
    image.write_bytes(b"other")
    with pytest.raises(ValueError, match="hash changed"):
        batch.acquire_complete(
            inv, approval, opening, work, out, resume=True, max_new=1
        )
    assert not out.exists() and len(calls) == 2
    image.write_bytes(b"owned")
    assert batch.acquire_complete(
        inv, approval, opening, work, out, resume=True, max_new=0
    )["published"]
    assert len(calls) == 2


def test_decoder_failure_cleans_own_partial_and_remains_resumable(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    inv, approval, opening = inputs(tmp_path)
    calls: list[str] = []
    fake_network(monkeypatch, calls)

    def fail(*args: object) -> None:
        raise ValueError("fixture invalid pixels")

    monkeypatch.setattr(batch, "validate_image", fail)
    work = tmp_path / "work"
    out = tmp_path / "out"
    with pytest.raises(ValueError, match="invalid pixels"):
        batch.acquire_complete(inv, approval, opening, work, out, max_new=1)
    assert not list((work / "images").iterdir()) and not out.exists()
    fake_network(monkeypatch, calls)
    assert (
        batch.acquire_complete(
            inv, approval, opening, work, out, resume=True, max_new=1
        )["completed"]
        == 1
    )


def test_active_workspace_lock_prevents_second_writer(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    inv, approval, opening = inputs(tmp_path)
    calls: list[str] = []
    fake_network(monkeypatch, calls)
    work = tmp_path / "work"
    out = tmp_path / "out"
    batch.acquire_complete(inv, approval, opening, work, out, max_new=0)
    with (work / "lock").open("a+b") as lock:
        batch.fcntl.flock(lock, batch.fcntl.LOCK_EX | batch.fcntl.LOCK_NB)
        with pytest.raises(BlockingIOError):
            batch.acquire_complete(
                inv, approval, opening, work, out, resume=True, max_new=1
            )
    assert not calls and not out.exists()


def test_cli_completes_multiple_slices_and_closed_progress_pipe_is_harmless(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    inv, approval, opening = inputs(tmp_path)
    calls: list[str] = []
    fake_network(monkeypatch, calls)
    work = tmp_path / "work"
    out = tmp_path / "out"
    monkeypatch.setattr(
        batch.sys,
        "argv",
        [
            "references",
            "--inventory",
            str(inv),
            "--approval",
            str(approval),
            "--opening-budget",
            str(opening),
            "--workdir",
            str(work),
            "--output",
            str(out),
            "--max-new",
            "1",
            "--until-complete",
        ],
    )

    def closed_pipe(*args: object, **kwargs: object) -> None:
        raise BrokenPipeError("fixture progress pipe closed")

    monkeypatch.setattr(batch, "print", closed_pipe, raising=False)
    assert batch.main() == 0
    assert len(calls) == 2 and out.is_symlink()
    assert len(json.loads((out / "references.json").read_text())["references"]) == 2
