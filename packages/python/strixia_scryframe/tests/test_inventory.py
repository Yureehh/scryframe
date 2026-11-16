"""Complete metadata inventory preserves physical faces and related identities."""

import json
from pathlib import Path

import pytest
from strixia_scryframe.catalog import CatalogError
from strixia_scryframe.inventory import freeze_inventory


def card(n: int, **changes: object) -> dict[str, object]:
    return {
        "id": f"00000000-0000-4000-8000-{n:012d}",
        "oracle_id": f"10000000-0000-4000-8000-{n:012d}",
        "illustration_id": f"20000000-0000-4000-8000-{n:012d}",
        "name": f"Fictional {n}",
        "layout": "normal",
        "lang": "en",
        "games": ["paper"],
        "legalities": {"modern": "legal"},
        "image_uris": {"normal": f"https://example.invalid/{n}.webp"},
        "released_at": "2020-01-01",
        "frame": "2015",
        "border_color": "black",
        "type_line": "Creature",
        **changes,
    }


def freeze(tmp_path: Path, rows: list[dict[str, object]], name: str) -> Path:
    source = tmp_path / f"{name}.jsonl"
    source.write_text("".join(json.dumps(row) + "\n" for row in rows))
    output = tmp_path / name
    freeze_inventory(source, output)
    return output


def read(path: Path) -> list[dict[str, object]]:
    return [json.loads(line) for line in path.read_text().splitlines()]


def test_visual_variants_banned_and_order(tmp_path: Path) -> None:
    base = card(1, legalities={"modern": "banned"})
    same = card(
        2,
        oracle_id=base["oracle_id"],
        illustration_id=base["illustration_id"],
        legalities={"modern": "banned"},
    )
    different = {**same, "id": card(3)["id"], "frame_effects": ["showcase"]}
    a = freeze(tmp_path, [base, same, different], "a")
    b = freeze(tmp_path, [different, same, base], "b")
    assert (a / "identities.jsonl").read_bytes() == (
        b / "identities.jsonl"
    ).read_bytes()
    assert (a / "references.jsonl").read_bytes() == (
        b / "references.jsonl"
    ).read_bytes()
    refs = read(a / "references.jsonl")
    assert len(refs) == 2
    assert sorted(len(r["printing_ids"]) for r in refs) == [1, 2]  # type: ignore[arg-type]
    identity = read(a / "identities.jsonl")[0]
    assert identity["legalities"] == {"modern": "banned"}
    assert len(identity["printings"]) == 3  # type: ignore[arg-type]


def test_surfaces_tokens_and_missing_images(tmp_path: Path) -> None:
    token = card(
        9,
        layout="token",
        type_line="Token Creature — Bird",
        legalities={"modern": "not_legal"},
    )
    parts = [{"id": token["id"], "component": "token"}]
    front = {
        "name": "Front",
        "illustration_id": card(5)["illustration_id"],
        "image_uris": {"normal": "https://example.invalid/front.webp"},
    }
    back = {
        "name": "Back",
        "illustration_id": card(6)["illustration_id"],
        "image_uris": {"normal": "https://example.invalid/back.webp"},
    }
    dfc = card(
        1,
        layout="transform",
        image_uris=None,
        card_faces=[front, back],
        all_parts=parts,
    )
    split = card(2, layout="split", card_faces=[{"name": "Left"}, {"name": "Right"}])
    missing = card(3, image_uris={})
    out = freeze(tmp_path, [dfc, split, missing, token, card(10, lang="ja")], "faces")
    refs = read(out / "references.jsonl")
    assert len(refs) == 4  # two DFC, one split, one token
    identities = read(out / "identities.jsonl")
    assert len(identities) == 4
    token_identity = next(i for i in identities if i["kind"] == "token")
    assert token_identity["formats"] == ["modern"]
    assert token_identity["related_from"] == ["oracle:" + str(dfc["oracle_id"])]
    deficits = read(out / "deficits.jsonl")
    assert any(d["reason"] == "missing_image" for d in deficits)


def test_exclusive_output_and_invalid_metadata(tmp_path: Path) -> None:
    source = tmp_path / "source.jsonl"
    source.write_text(json.dumps(card(1)) + "\n")
    output = tmp_path / "occupied"
    output.write_text("keep")
    with pytest.raises(FileExistsError):
        freeze_inventory(source, output)
    assert output.read_text() == "keep"
    source.write_text('{"id":"x","id":"y"}\n')
    with pytest.raises(CatalogError, match="duplicate"):
        freeze_inventory(source, tmp_path / "invalid")
    assert not (tmp_path / "invalid").exists()


def test_foreign_token_link_meld_and_no_oracle_merge(tmp_path: Path) -> None:
    foreign = card(
        8,
        lang="ja",
        layout="token",
        type_line="Token Creature",
        legalities={"modern": "not_legal"},
    )
    english = card(
        9,
        oracle_id=foreign["oracle_id"],
        layout="token",
        type_line="Token Creature",
        legalities={"modern": "not_legal"},
    )
    result = card(7, layout="meld", legalities={"modern": "not_legal"})
    generator = card(
        1,
        all_parts=[
            {"id": foreign["id"], "component": "token"},
            {"id": result["id"], "component": "meld_result"},
        ],
    )
    missing_a = card(2, name="Same name", oracle_id=None)
    missing_b = card(3, name="Same name", oracle_id=None)
    out = freeze(
        tmp_path,
        [foreign, english, generator, result, missing_a, missing_b],
        "relations",
    )
    identities = read(out / "identities.jsonl")
    assert len(identities) == 5
    refs = read(out / "references.jsonl")
    assert all(r["printing_id"] != foreign["id"] for r in refs)
    assert any(r["printing_id"] == english["id"] for r in refs)
    meld = next(i for i in identities if i["layout"] == "meld")
    assert meld["id"] != "oracle:" + str(generator["oracle_id"])
    assert len([i for i in identities if str(i["id"]).startswith("printing:")]) == 2


def test_missing_split_image_is_one_surface_and_emblem_excluded(tmp_path: Path) -> None:
    emblem = card(9, layout="emblem", type_line="Emblem", legalities={})
    split = card(
        1,
        layout="split",
        image_uris={},
        card_faces=[{"name": "Left"}, {"name": "Right"}],
        all_parts=[{"id": emblem["id"], "component": "token"}],
    )
    out = freeze(tmp_path, [split, emblem], "missing-split")
    assert len(read(out / "identities.jsonl")) == 1
    assert len(read(out / "deficits.jsonl")) == 1
    identity = read(out / "identities.jsonl")[0]
    printings = identity["printings"]
    assert isinstance(printings, list)
    assert len(printings[0]["surfaces"]) == 1


def test_invalid_url_and_duplicate_printing_are_not_published(tmp_path: Path) -> None:
    with pytest.raises(CatalogError, match="HTTPS"):
        freeze(
            tmp_path,
            [card(1, image_uris={"normal": "http://example.invalid/a"})],
            "url",
        )
    with pytest.raises(CatalogError, match="duplicate printing"):
        freeze(tmp_path, [card(1), card(1)], "duplicate")
    assert not (tmp_path / "duplicate").exists()


def test_reversible_printing_uses_its_shared_face_oracle(tmp_path: Path) -> None:
    normal = card(1)
    face = {
        "name": normal["name"],
        "layout": "normal",
        "oracle_id": normal["oracle_id"],
        "image_uris": {"normal": "https://example.invalid/face.webp"},
    }
    reverse = card(
        2,
        oracle_id=None,
        layout="reversible_card",
        image_uris=None,
        card_faces=[
            face,
            {**face, "image_uris": {"normal": "https://example.invalid/back.webp"}},
        ],
    )
    out = freeze(tmp_path, [normal, reverse], "reversible")
    identities = read(out / "identities.jsonl")
    assert len(identities) == 1
    assert identities[0]["id"] == "oracle:" + str(normal["oracle_id"])
    assert len(read(out / "references.jsonl")) == 3


def test_pauper_pool_preserves_shared_references_and_related_tokens(
    tmp_path: Path,
) -> None:
    shared = card(1, legalities={"modern": "legal", "pauper": "legal"})
    token = card(9, layout="token", type_line="Token Creature", legalities={})
    pauper = card(
        2,
        legalities={"modern": "not_legal", "pauper": "banned"},
        all_parts=[{"id": token["id"], "component": "token"}],
    )
    source = tmp_path / "source.jsonl"
    rows = [shared, pauper, card(3), token, card(4, lang="ja")]
    source.write_text("".join(json.dumps(row) + "\n" for row in rows))
    modern = tmp_path / "modern"
    freeze_inventory(source, modern)
    first, second = tmp_path / "pauper-a", tmp_path / "pauper-b"
    report = freeze_inventory(source, first, format_name="pauper")
    source.write_text("".join(json.dumps(row) + "\n" for row in reversed(rows)))
    freeze_inventory(source, second, format_name="pauper")
    assert (first / "references.jsonl").read_bytes() == (
        second / "references.jsonl"
    ).read_bytes()
    assert (first / "identities.jsonl").read_bytes() == (
        second / "identities.jsonl"
    ).read_bytes()
    refs = read(first / "references.jsonl")
    modern_shared = next(
        r for r in read(modern / "references.jsonl") if r["printing_id"] == shared["id"]
    )
    assert modern_shared in refs
    assert {r["printing_id"] for r in refs} == {shared["id"], pauper["id"], token["id"]}
    assert report["tokens"] == 1 and report["banned_pauper"] == 1
    assert report["acquisition"] == {"approved": False, "budget_required": True}
    assert (
        report["recipe"] != json.loads((modern / "manifest.json").read_text())["recipe"]
    )
    with pytest.raises(CatalogError, match="inventory format"):
        freeze_inventory(source, tmp_path / "unsupported", format_name="unknown")
    assert not (tmp_path / "unsupported").exists()


@pytest.mark.parametrize(
    "format_name",
    [
        "standard",
        "pioneer",
        "legacy",
        "vintage",
        "commander",
        "historic",
        "premodern",
        "duel",
    ],
)
def test_additional_format_inventory_keeps_old_printings_and_digital_scope(
    tmp_path: Path, format_name: str
) -> None:
    legal = card(1, legalities={format_name: "restricted"})
    old = card(2, oracle_id=legal["oracle_id"], legalities={})
    digital = card(3, games=["arena"], legalities={format_name: "legal"})
    excluded = card(4, lang="ja", legalities={format_name: "legal"})
    source = tmp_path / "source.jsonl"
    source.write_text(
        "".join(json.dumps(row) + "\n" for row in [legal, old, digital, excluded])
    )
    output = tmp_path / "inventory"
    report = freeze_inventory(source, output, format_name=format_name)
    expected = {legal["id"], old["id"]}
    if format_name == "historic":
        expected.add(digital["id"])
    assert {r["printing_id"] for r in read(output / "references.jsonl")} == expected
    assert report["metadata_complete"] is True
    assert report["acquisition"] == {"approved": False, "budget_required": True}
