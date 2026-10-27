"""Monthly and manual maintenance never silently promotes a new recognition bank."""

import gzip
import hashlib
import json
from datetime import UTC, datetime, timedelta
from pathlib import Path

import pytest
from strixia_scryframe import refresh
from strixia_scryframe.catalog import CatalogError, Json, _json_bytes
from strixia_scryframe.inventory import freeze_inventory

DAY = datetime(2026, 10, 1, tzinfo=UTC)


def card(n: int, image: str = "old") -> Json:
    return {
        "id": f"00000000-0000-4000-8000-{n:012d}",
        "oracle_id": f"10000000-0000-4000-8000-{n:012d}",
        "name": f"Fictional {n}",
        "lang": "en",
        "games": ["paper"],
        "layout": "normal",
        "legalities": {"modern": "legal", "standard": "legal", "pioneer": "legal"},
        "image_uris": {"normal": f"https://example.invalid/{n}-{image}.webp"},
    }


def snapshot(path: Path, rows: list[Json]) -> dict[str, Json]:
    path.mkdir(parents=True)
    data = b"".join(_json_bytes(row) for row in rows)
    (path / "source.jsonl").write_bytes(data)
    compressed = gzip.compress(data, mtime=0)
    (path / "source.jsonl.gz").write_bytes(compressed)
    metadata: dict[str, Json] = {
        "bulk": {"type": "default_cards"},
        "manifest_checked_at": DAY.isoformat(),
        "expanded_sha256": hashlib.sha256(data).hexdigest(),
        "compressed_sha256": hashlib.sha256(compressed).hexdigest(),
    }
    (path / "snapshot.json").write_bytes(_json_bytes(metadata))
    return metadata


def fixture(tmp_path: Path) -> tuple[Path, Path, Path]:
    cache = tmp_path / "cache"
    snapshot(cache, [card(1), card(3)])
    inventory = tmp_path / "inventory"
    freeze_inventory(cache / "source.jsonl", inventory)
    return tmp_path / "maintenance", cache, inventory


def test_monthly_boundary_manual_diff_and_idempotence(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    state, cache, inventory = fixture(tmp_path)
    calls: list[Path] = []

    def acquire(output: Path, **kwargs: object) -> dict[str, Json]:
        assert kwargs["refresh"] is True
        calls.append(output)
        return snapshot(output, [card(1, "new"), card(2)])

    monkeypatch.setattr(refresh, "acquire_snapshot", acquire)
    assert (
        refresh.refresh_catalog(state, cache, inventory, now=DAY + timedelta(days=29))[
            "status"
        ]
        == "not_due"
    )
    assert calls == []
    result = refresh.refresh_catalog(
        state, cache, inventory, now=DAY + timedelta(days=30)
    )
    assert result["status"] == "refreshed"
    assert result["counts"] == {"added": 1, "removed": 1, "changed": 1}
    assert result["bank_promotion_required"] is True
    assert (inventory / "manifest.json").exists()
    assert (
        refresh.refresh_catalog(state, cache, inventory, now=DAY + timedelta(days=31))[
            "status"
        ]
        == "not_due"
    )
    manual = refresh.refresh_catalog(
        state, cache, inventory, manual=True, now=DAY + timedelta(days=31)
    )
    assert manual["status"] == "unchanged"
    assert manual["bank_promotion_required"] is True
    assert len(calls) == 2
    saved = json.loads((state / "state.json").read_text())
    assert saved["snapshot"] == result["snapshot"]
    assert saved["inventory"] == result["inventory"]
    assert len(list((state / "checks").glob("*.json"))) == 2
    assert len(list((state / "generations").iterdir())) == 1


def test_failure_preserves_last_success_and_another_trigger_cannot_overlap(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    state, cache, inventory = fixture(tmp_path)
    refresh.refresh_catalog(state, cache, inventory, now=DAY)
    original = json.loads((state / "state.json").read_text())

    def acquire(output: Path, **kwargs: object) -> dict[str, Json]:
        with pytest.raises(CatalogError, match="already running"):
            refresh.refresh_catalog(state, cache, inventory, manual=True, now=DAY)
        raise CatalogError("owned offline failure")

    monkeypatch.setattr(refresh, "acquire_snapshot", acquire)
    with pytest.raises(CatalogError, match="offline failure"):
        refresh.refresh_catalog(
            state, cache, inventory, manual=True, now=DAY + timedelta(days=1)
        )
    saved = json.loads((state / "state.json").read_text())
    assert saved["last_success"] == original["last_success"]
    assert saved["snapshot"] == original["snapshot"]
    assert saved["inventory"] == original["inventory"]
    assert saved["last_failure"]["message"] == "owned offline failure"
    assert list((state / "generations").iterdir()) == []


def test_new_incomplete_catalog_is_not_selected(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    state, cache, inventory = fixture(tmp_path)

    def acquire(output: Path, **kwargs: object) -> dict[str, Json]:
        broken = card(1)
        assert isinstance(broken, dict)
        broken["image_uris"] = {}
        return snapshot(output, [broken])

    monkeypatch.setattr(refresh, "acquire_snapshot", acquire)
    with pytest.raises(CatalogError, match="incomplete"):
        refresh.refresh_catalog(state, cache, inventory, manual=True, now=DAY)
    saved = json.loads((state / "state.json").read_text())
    assert saved["inventory"] == str(inventory.resolve())


def test_corrupt_initial_references_cannot_bootstrap(tmp_path: Path) -> None:
    state, cache, inventory = fixture(tmp_path)
    with (inventory / "references.jsonl").open("ab") as stream:
        stream.write(b"\n")
    with pytest.raises((CatalogError, ValueError)):
        refresh.refresh_catalog(state, cache, inventory, now=DAY)
    assert not (state / "state.json").exists()


def test_interrupted_download_keeps_current_generation(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    state, cache, inventory = fixture(tmp_path)
    refresh.refresh_catalog(state, cache, inventory, now=DAY)

    def interrupted(output: Path, **kwargs: object) -> dict[str, Json]:
        stage = output.parent / ".owned-partial"
        stage.mkdir()
        (stage / "partial.gz").write_bytes(b"partial")
        output.symlink_to(stage.name, target_is_directory=True)
        raise OSError("interrupted download")

    monkeypatch.setattr(refresh, "acquire_snapshot", interrupted)
    with pytest.raises(OSError, match="interrupted"):
        refresh.refresh_catalog(state, cache, inventory, manual=True, now=DAY)
    assert (inventory / "references.jsonl").exists()
    assert list((state / "generations").iterdir()) == []
    saved = json.loads((state / "state.json").read_text())
    assert saved["inventory"] == str(inventory.resolve())


def test_image_update_with_unchanged_url_is_reported(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    state, cache, inventory = fixture(tmp_path)

    def acquire(output: Path, **kwargs: object) -> dict[str, Json]:
        updated = card(1)
        assert isinstance(updated, dict)
        updated["image_updated_at"] = "2026-10-26T12:00:00Z"
        return snapshot(output, [updated, card(3)])

    monkeypatch.setattr(refresh, "acquire_snapshot", acquire)
    result = refresh.refresh_catalog(state, cache, inventory, manual=True, now=DAY)
    assert result["counts"] == {"added": 0, "removed": 0, "changed": 1}
    assert result["bank_promotion_required"] is True
