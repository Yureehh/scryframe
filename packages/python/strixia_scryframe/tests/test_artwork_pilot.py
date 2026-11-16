"""Artwork selection uses metadata only and preserves deterministic identities."""

import importlib.util
import json
import sys
from pathlib import Path

import pytest

SCRIPT = (
    Path(__file__).resolve().parents[4] / "scripts/scryframe/prepare_artwork_pilot.py"
)
spec = importlib.util.spec_from_file_location("artwork_pilot", SCRIPT)
assert spec is not None and spec.loader is not None
pilot = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pilot)


def test_cli_refuses_a_dangling_output_symlink(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    names = tmp_path / "names.json"
    names.write_text("[]")
    target = tmp_path / "uncreated.json"
    output = tmp_path / "proposal.json"
    output.symlink_to(target)
    monkeypatch.setattr(
        pilot,
        "prepare",
        lambda *_: {"references": [], "deficits": [], "unresolved_targets": []},
    )
    monkeypatch.setattr(
        sys,
        "argv",
        [
            str(SCRIPT),
            "--inventory",
            "unused",
            "--source",
            "unused",
            "--names",
            str(names),
            "--output",
            str(output),
        ],
    )
    with pytest.raises(FileExistsError):
        pilot.main()
    assert output.is_symlink()
    assert not target.exists()


def test_selection_is_order_independent_and_reports_absent_artwork(
    tmp_path: Path,
) -> None:
    inventory = tmp_path / "inventory.jsonl"
    source = tmp_path / "source.jsonl"
    identities = [
        {
            "id": f"oracle:{i}",
            "name": f"Owned {i}",
            "kind": "card",
            "formats": ["modern"],
            "layout": "normal",
        }
        for i in range(501)
    ]
    cards = [
        {
            "oracle_id": str(i),
            "id": str(i),
            "lang": "en",
            "image_uris": {"art_crop": f"https://cards.scryfall.io/art_crop/{i}.jpg"},
            "border_color": "black",
            "released_at": "2020-01-01",
            "layout": "normal",
            "scryfall_uri": f"https://scryfall.com/card/owned/{i}",
        }
        for i in range(501)
    ]
    # Later variants and non-English references must not win by source order.
    cards += [
        {**cards[500], "id": "later", "released_at": "2025-01-01"},
        {**cards[500], "id": "ja", "lang": "ja"},
    ]
    inventory.write_text("\n".join(json.dumps(row) for row in identities))
    source.write_text("\n".join(json.dumps(row) for row in cards))
    first = pilot.prepare(inventory, source, ["Owned 500", "Unresolved"])
    source.write_text("\n".join(json.dumps(row) for row in reversed(cards)))
    second = pilot.prepare(inventory, source, ["Owned 500", "Unresolved"])
    assert first["references"] == second["references"]
    assert len(first["references"]) == 500
    assert len({row["parent_id"] for row in first["references"]}) == 500
    assert first["unresolved_targets"] == ["unresolved"]
    assert not first["acquisition_approved"]
    chosen = next(
        row for row in first["references"] if row["parent_id"] == "oracle:500"
    )
    assert chosen["printing_id"] == "500"
    cards[500]["image_uris"] = {"art_crop": "https://evil.invalid/image.jpg"}
    source.write_text("\n".join(json.dumps(row) for row in cards[:501]))
    failed = pilot.prepare(inventory, source, ["Owned 500"])
    assert "oracle:500" in failed["deficits"]
    assert len(failed["references"]) == 499
