"""Behavioral contracts for the local metadata adapter; no artwork or network."""

import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pytest
from strixia_scryframe.catalog import CatalogError, export_catalog

FIXTURES = Path(__file__).parent / "fixtures"


def test_order_independent_content_and_raw_provenance(tmp_path: Path) -> None:
    source = FIXTURES / "cards.jsonl"
    reversed_source = tmp_path / "reversed.jsonl"
    reversed_source.write_bytes(
        b"\n".join(reversed(source.read_bytes().splitlines())) + b"\n"
    )
    selection = FIXTURES / "selection.json"
    a = export_catalog(source, selection, tmp_path / "a")
    b = export_catalog(reversed_source, selection, tmp_path / "b")
    assert a["catalog_sha256"] == b["catalog_sha256"]
    assert a["source_sha256"] != b["source_sha256"]
    assert (tmp_path / "a/catalog.json").read_bytes() == (
        tmp_path / "b/catalog.json"
    ).read_bytes()
    assert (tmp_path / "a/source.jsonl").read_bytes() == source.read_bytes()


def test_identity_groups_faces_images_and_exclusions(tmp_path: Path) -> None:
    export_catalog(
        FIXTURES / "cards.jsonl", FIXTURES / "selection.json", tmp_path / "out"
    )
    catalog = json.loads((tmp_path / "out/catalog.json").read_text())
    cards = catalog["printings"]
    assert len(cards) == 7
    assert cards[0]["faces"][0]["image_uris"]["display"].endswith(".webp")
    assert cards[1]["faces"][0]["image_uris"]["normal"].endswith(".jpg")
    assert len(cards[4]["faces"]) == 2
    assert cards[4]["exclusions"] == ["unsupported_layout", "multiple_faces"]
    assert cards[5]["exclusions"] == ["unsupported_language"]
    assert cards[6]["exclusions"] == ["missing_image"]
    projection = json.loads((tmp_path / "out/cardvision.json").read_text())
    assert set(projection) == {"game", "locale", "identity", "cards"}
    selected = projection["cards"]
    assert len(selected) == 4
    assert selected[0]["printingOf"] is None
    assert selected[1]["printingOf"] == selected[0]["id"]
    # Same names without Oracle IDs do not create identity groups.
    assert selected[2]["printingOf"] is None
    assert selected[3]["printingOf"] is None


@pytest.mark.parametrize("bad", [None, [], {"id": 3}, {"id": "not-a-uuid"}])
def test_invalid_records_do_not_publish(tmp_path: Path, bad: object) -> None:
    source = tmp_path / "bad.jsonl"
    source.write_text(json.dumps(bad) + "\n")
    with pytest.raises(CatalogError, match="line 1"):
        export_catalog(source, FIXTURES / "selection.json", tmp_path / "out")
    assert not (tmp_path / "out").exists()


def test_conflicting_and_identical_duplicates(tmp_path: Path) -> None:
    first = (FIXTURES / "cards.jsonl").read_text().splitlines()[0]
    source = tmp_path / "duplicate.jsonl"
    source.write_text(first + "\n" + first + "\n")
    selection = tmp_path / "selection.json"
    selection.write_text(json.dumps([json.loads(first)["id"]]))
    result = export_catalog(source, selection, tmp_path / "equal")
    assert result["duplicate_count"] == 1
    altered = json.loads(first)
    altered["name"] = "Conflicting name"
    source.write_text(first + "\n" + json.dumps(altered) + "\n")
    with pytest.raises(CatalogError, match="conflicting duplicate"):
        export_catalog(source, selection, tmp_path / "conflict")
    assert not (tmp_path / "conflict").exists()


def test_concurrent_publication_has_one_winner(tmp_path: Path) -> None:
    out = tmp_path / "generation"

    def publish() -> bool:
        try:
            export_catalog(FIXTURES / "cards.jsonl", FIXTURES / "selection.json", out)
        except FileExistsError:
            return False
        return True

    with ThreadPoolExecutor(max_workers=4) as executor:
        assert list(executor.map(lambda _: publish(), range(4))).count(True) == 1
    original = (out / "manifest.json").read_bytes()
    with pytest.raises(FileExistsError):
        export_catalog(FIXTURES / "cards.jsonl", FIXTURES / "selection.json", out)
    assert (out / "manifest.json").read_bytes() == original
    assert len(list(tmp_path.glob(".scf-generation-*"))) == 1


def test_existing_empty_directory_or_broken_link_not_replaced(tmp_path: Path) -> None:
    directory = tmp_path / "empty"
    directory.mkdir()
    broken = tmp_path / "broken"
    broken.symlink_to("absent")
    for out in (directory, broken):
        with pytest.raises(FileExistsError):
            export_catalog(FIXTURES / "cards.jsonl", FIXTURES / "selection.json", out)
    assert directory.is_dir()
    assert broken.is_symlink()


@pytest.mark.parametrize(
    "text", ['{"id":1,"id":2}\n', '{"x":NaN}\n', "{}\n\n", "\ufeff{}\n"]
)
def test_invalid_jsonl_is_explicit(tmp_path: Path, text: str) -> None:
    source = tmp_path / "invalid.jsonl"
    source.write_text(text)
    with pytest.raises(CatalogError):
        export_catalog(source, FIXTURES / "selection.json", tmp_path / "out")


@pytest.mark.parametrize(
    ("key", "value"),
    [
        ("name", 2),
        ("oracle_id", "bad"),
        ("image_uris", []),
        ("image_uris", {"display": "http://example.invalid/card"}),
        ("highres_image", "yes"),
        ("card_faces", []),
        ("artist_ids", ["bad"]),
    ],
)
def test_field_types_fail_without_output(
    tmp_path: Path, key: str, value: object
) -> None:
    card = json.loads((FIXTURES / "cards.jsonl").read_text().splitlines()[0])
    card[key] = value
    source = tmp_path / "bad.jsonl"
    source.write_text(json.dumps(card) + "\n")
    with pytest.raises(CatalogError, match="line 1"):
        export_catalog(source, FIXTURES / "selection.json", tmp_path / "out")
    assert not (tmp_path / "out").exists()


def test_nonfinite_unprojected_metadata_is_rejected(tmp_path: Path) -> None:
    source = tmp_path / "overflow.jsonl"
    card = (FIXTURES / "cards.jsonl").read_text().splitlines()[0]
    source.write_text(card[:-1] + ',"unknown_field":1e999}\n')
    with pytest.raises(CatalogError, match="nonfinite"):
        export_catalog(source, FIXTURES / "selection.json", tmp_path / "out")


def test_selection_errors_and_unselected_cards(tmp_path: Path) -> None:
    selection = tmp_path / "selection.json"
    first = json.loads((FIXTURES / "selection.json").read_text())[0]
    for value in (
        [],
        [first, first],
        ["bad"],
        ["ffffffff-ffff-4fff-8fff-ffffffffffff"],
    ):
        selection.write_text(json.dumps(value))
        with pytest.raises(CatalogError):
            export_catalog(FIXTURES / "cards.jsonl", selection, tmp_path / "out")
    selection.write_text(json.dumps([first]))
    export_catalog(FIXTURES / "cards.jsonl", selection, tmp_path / "out")
    catalog = json.loads((tmp_path / "out/catalog.json").read_text())
    assert catalog["printings"][1]["exclusions"] == ["not_selected"]


def test_empty_mana_cost_and_oracle_text_are_valid(tmp_path: Path) -> None:
    card = json.loads((FIXTURES / "cards.jsonl").read_text().splitlines()[0])
    card.update(mana_cost="", oracle_text="", type_line="Land")
    source = tmp_path / "land.jsonl"
    source.write_text(json.dumps(card) + "\n")
    selection = tmp_path / "selection.json"
    selection.write_text(json.dumps([card["id"]]))
    export_catalog(source, selection, tmp_path / "out")
    catalog = json.loads((tmp_path / "out/catalog.json").read_text())
    face = catalog["printings"][0]["faces"][0]
    assert face["mana_cost"] == ""
    assert face["oracle_text"] == ""


def test_empty_source_artist_is_preserved(tmp_path: Path) -> None:
    card = json.loads((FIXTURES / "cards.jsonl").read_text().splitlines()[0])
    card["artist"] = ""
    source = tmp_path / "empty-artist.jsonl"
    source.write_text(json.dumps(card) + "\n")
    selection = tmp_path / "selection.json"
    selection.write_text(json.dumps([card["id"]]))
    export_catalog(source, selection, tmp_path / "out")
    data = json.loads((tmp_path / "out/catalog.json").read_text())
    assert data["printings"][0]["faces"][0]["artist"] == ""


def test_full128_reference_uses_whole_card_not_art_crop(tmp_path: Path) -> None:
    card = json.loads((FIXTURES / "cards.jsonl").read_text().splitlines()[0])
    card["image_uris"]["art"] = "https://example.invalid/art.webp"
    card["image_uris"]["art_crop"] = "https://example.invalid/art_crop.jpg"
    source = tmp_path / "images.jsonl"
    source.write_text(json.dumps(card) + "\n")
    selection = tmp_path / "selection.json"
    selection.write_text(json.dumps([card["id"]]))
    export_catalog(source, selection, tmp_path / "whole")
    projection = json.loads((tmp_path / "whole/cardvision.json").read_text())
    assert projection["cards"][0]["art"] == card["image_uris"]["display"]
    card["image_uris"] = {"art_crop": "https://example.invalid/crop.jpg"}
    source.write_text(json.dumps(card) + "\n")
    result = export_catalog(source, selection, tmp_path / "crop-only")
    assert result["selected_count"] == 0


def test_single_faced_saga_export_is_explicit_and_does_not_enable_multiface(
    tmp_path: Path,
) -> None:
    rows = [
        json.loads(line) for line in (FIXTURES / "cards.jsonl").read_text().splitlines()
    ]
    saga = {**rows[0], "layout": "saga"}
    source = tmp_path / "saga.jsonl"
    source.write_text(json.dumps(saga) + "\n")
    selection = tmp_path / "selection.json"
    selection.write_text(json.dumps([saga["id"]]))
    default = export_catalog(source, selection, tmp_path / "normal")
    assert default["selected_count"] == 0
    allowed = export_catalog(
        source, selection, tmp_path / "saga", allow_single_faced_sagas=True
    )
    assert allowed["selected_count"] == 1
    changed = {**saga, "card_faces": [{"name": "Front"}, {"name": "Back"}]}
    source.write_text(json.dumps(changed) + "\n")
    result = export_catalog(
        source, selection, tmp_path / "double", allow_single_faced_sagas=True
    )
    assert result["selected_count"] == 0
