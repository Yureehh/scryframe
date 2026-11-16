"""The full projection groups by parent identity while retaining observed surfaces."""

import json
from pathlib import Path

import pytest
from strixia_scryframe.catalog import CatalogError
from strixia_scryframe.complete_projection import export_projection
from strixia_scryframe.inventory import freeze_inventory


def test_explicit_groups_do_not_merge_names_or_lose_faces(tmp_path: Path) -> None:
    def card(n: int, **patch: object) -> dict[str, object]:
        return {
            "id": f"00000000-0000-4000-8000-{n:012d}",
            "oracle_id": f"10000000-0000-4000-8000-{n:012d}",
            "name": "Same name",
            "layout": "normal",
            "lang": "en",
            "games": ["paper"],
            "legalities": {"modern": "legal"},
            "image_uris": {"normal": f"https://example.invalid/{n}.webp"},
            **patch,
        }

    first = card(1)
    rows = [
        first,
        card(2, oracle_id=first["oracle_id"]),
        card(3),
        card(
            4,
            name="Front // Back",
            layout="transform",
            image_uris=None,
            card_faces=[
                {
                    "name": "Front",
                    "image_uris": {"normal": "https://example.invalid/front.webp"},
                },
                {
                    "name": "Back",
                    "image_uris": {"normal": "https://example.invalid/back.webp"},
                },
            ],
        ),
    ]
    source = tmp_path / "source.jsonl"
    source.write_text("".join(json.dumps(r) + "\n" for r in rows))
    inventory = tmp_path / "inventory"
    freeze_inventory(source, inventory)
    output = tmp_path / "projection"
    export_projection(inventory, output)
    catalog = json.loads((output / "cardvision.json").read_text())
    assert catalog["identity"] == "printing" and len(catalog["cards"]) == 5
    cards = catalog["cards"]
    assert "00000000-0000-4000-8000-000000000001:0" in {c["id"] for c in cards}
    assert all(1 <= len(c["id"]) <= 64 for c in cards)
    assert len([c for c in cards if c["printingOf"] is None]) == 3
    assert {c["name"] for c in cards} == {"Same name", "Front", "Back"}
    roots = {c["id"] for c in cards if c["printingOf"] is None}
    assert all(c["printingOf"] is None or c["printingOf"] in roots for c in cards)
    bindings = json.loads((output / "identity-bindings.json").read_text())["references"]
    faces = [
        r for r in bindings if r["parent_id"] == "oracle:" + str(rows[-1]["oracle_id"])
    ]
    assert {r["surface"] for r in faces} == {0, 1}
    duplicate = tmp_path / "projection-again"
    export_projection(inventory, duplicate)
    assert (output / "cardvision.json").read_bytes() == (
        duplicate / "cardvision.json"
    ).read_bytes()
    with pytest.raises(FileExistsError):
        export_projection(inventory, output)


def test_projection_rejects_modified_inventory_before_publication(
    tmp_path: Path,
) -> None:
    inventory = tmp_path / "inventory"
    inventory.mkdir()
    (inventory / "manifest.json").write_text(
        json.dumps(
            {
                "metadata_complete": True,
                "references": 1,
                "files": {"identities.jsonl": "0" * 64, "references.jsonl": "0" * 64},
            }
        )
    )
    (inventory / "identities.jsonl").write_text("changed\n")
    with pytest.raises(CatalogError, match="hash"):
        export_projection(inventory, tmp_path / "out")
    assert not (tmp_path / "out").exists()


def test_oversized_projection_header_is_rejected_before_reading_metadata(
    tmp_path: Path,
) -> None:
    inventory = tmp_path / "inventory"
    inventory.mkdir()
    (inventory / "manifest.json").write_text(
        json.dumps({"metadata_complete": True, "references": 85001, "files": {}})
    )
    with pytest.raises(CatalogError, match="reference count"):
        export_projection(inventory, tmp_path / "too-large")
    assert not (tmp_path / "too-large").exists()


def test_current_large_format_passes_header_bound_before_hash_validation(
    tmp_path: Path,
) -> None:
    inventory = tmp_path / "inventory"
    inventory.mkdir()
    (inventory / "manifest.json").write_text(
        json.dumps(
            {
                "metadata_complete": True,
                "references": 80647,
                "files": {"identities.jsonl": "0" * 64, "references.jsonl": "0" * 64},
            }
        )
    )
    (inventory / "identities.jsonl").write_text("changed\n")
    with pytest.raises(CatalogError, match="hash mismatch"):
        export_projection(inventory, tmp_path / "output")
    assert not (tmp_path / "output").exists()
