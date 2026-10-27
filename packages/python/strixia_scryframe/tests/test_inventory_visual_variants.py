"""Visually distinct printings and format pools survive complete inventory grouping."""

import json
from pathlib import Path

from strixia_scryframe.inventory import freeze_inventory


def test_flavor_promo_and_face_text_are_distinct(tmp_path: Path) -> None:
    base: dict[str, object] = {
        "id": "00000000-0000-4000-8000-000000000001",
        "oracle_id": "10000000-0000-4000-8000-000000000001",
        "illustration_id": "20000000-0000-4000-8000-000000000001",
        "name": "Fictional",
        "layout": "normal",
        "lang": "en",
        "games": ["paper"],
        "legalities": {"modern": "legal"},
        "image_uris": {"normal": "https://example.invalid/reference.webp"},
    }
    patches: list[dict[str, object]] = [
        {"flavor_text": "A"},
        {"flavor_text": "B"},
        {"flavor_text": "A", "promo_types": ["datestamped", "prerelease"]},
    ]
    rows = [
        {**base, "id": f"00000000-0000-4000-8000-{i:012d}", **patch}
        for i, patch in enumerate(patches, 1)
    ]
    source = tmp_path / "source.jsonl"
    source.write_text("".join(json.dumps(row) + "\n" for row in rows))
    out = tmp_path / "frozen"
    report = freeze_inventory(source, out)
    assert report["references"] == 3
    # Also distinguish text located on the physical faces, not the parent record.
    front = {
        "name": "Front",
        "illustration_id": base["illustration_id"],
        "image_uris": base["image_uris"],
        "flavor_text": "A",
    }
    back = {**front, "name": "Back"}
    dfcs = [
        {
            **base,
            "image_uris": None,
            "layout": "transform",
            "id": f"00000000-0000-4000-8000-{i:012d}",
            "card_faces": [{**front, "flavor_text": text}, back],
        }
        for i, text in enumerate(["A", "B"], 4)
    ]
    source.write_text("".join(json.dumps(row) + "\n" for row in dfcs))
    assert freeze_inventory(source, tmp_path / "faces")["references"] == 3


def test_pool_membership_is_union_with_printing_legality_retained(
    tmp_path: Path,
) -> None:
    base: dict[str, object] = {
        "oracle_id": "10000000-0000-4000-8000-000000000001",
        "name": "Fictional",
        "layout": "normal",
        "lang": "en",
        "games": ["paper"],
        "image_uris": {"normal": "https://example.invalid/reference.webp"},
    }
    rows = [
        {
            **base,
            "id": f"00000000-0000-4000-8000-{i:012d}",
            "legalities": {"modern": "legal", "oldschool": status},
        }
        for i, status in enumerate(["legal", "not_legal"], 1)
    ]
    outputs = []
    for index, ordered in enumerate([rows, rows[::-1]]):
        source = tmp_path / f"source-{index}.jsonl"
        source.write_text("".join(json.dumps(row) + "\n" for row in ordered))
        out = tmp_path / f"generation-{index}"
        freeze_inventory(source, out)
        outputs.append((out / "identities.jsonl").read_bytes())
    assert outputs[0] == outputs[1]
    identity = json.loads(outputs[0])
    assert identity["formats"] == ["modern", "oldschool"]
    assert [p["legalities"]["oldschool"] for p in identity["printings"]] == [
        "legal",
        "not_legal",
    ]


def test_concurrent_publication_and_existing_symlink_are_not_clobbered(
    tmp_path: Path,
) -> None:
    from concurrent.futures import ThreadPoolExecutor

    import pytest

    source = tmp_path / "source.jsonl"
    source.write_text(
        json.dumps(
            {
                "id": "00000000-0000-4000-8000-000000000001",
                "oracle_id": "10000000-0000-4000-8000-000000000001",
                "name": "Fictional",
                "lang": "en",
                "layout": "normal",
                "games": ["paper"],
                "legalities": {"modern": "legal"},
                "image_uris": {"normal": "https://example.invalid/reference.webp"},
            }
        )
        + "\n"
    )
    target = tmp_path / "keep.json"
    target.write_text("keep")
    existing = tmp_path / "existing"
    existing.symlink_to(target.name)
    with pytest.raises(FileExistsError):
        freeze_inventory(source, existing)
    assert existing.is_symlink() and target.read_text() == "keep"
    output = tmp_path / "winner"
    with ThreadPoolExecutor(max_workers=2) as executor:
        jobs = [executor.submit(freeze_inventory, source, output) for _ in range(2)]
        winners = 0
        conflicts = 0
        for job in jobs:
            try:
                job.result()
                winners += 1
            except FileExistsError:
                conflicts += 1
    assert (winners, conflicts) == (1, 1)
    assert json.loads((output / "manifest.json").read_text())["metadata_complete"]
    assert len(list(tmp_path.glob(".scryframe-inventory-*"))) == 1
