"""Modern pilot selection uses metadata policy, never source position or card names."""

import json
from pathlib import Path

import pytest
from strixia_scryframe.catalog import CatalogError
from strixia_scryframe.selection import select_modern

FIXTURES = Path(__file__).parent / "fixtures"


def test_selection_preserves_printings_and_is_order_independent(tmp_path: Path) -> None:
    cards = [
        json.loads(line) for line in (FIXTURES / "cards.jsonl").read_text().splitlines()
    ]
    for card in cards:
        card["legalities"] = {"modern": "legal"}
    source = tmp_path / "cards.jsonl"
    source.write_text("".join(json.dumps(c) + "\n" for c in cards))
    result = select_modern(source, tmp_path / "a")
    assert result["printing_count"] == 4
    assert result["underlying_identity_count"] == 3
    assert result["printing_cap"] is None
    assert result["historical_event_coverage_verified"] is False
    source.write_text("".join(json.dumps(c) + "\n" for c in reversed(cards)))
    again = select_modern(source, tmp_path / "b")
    assert result["selection_sha256"] == again["selection_sha256"]
    assert result["source_sha256"] != again["source_sha256"]


def test_no_eligible_cards_and_existing_destination(tmp_path: Path) -> None:
    with pytest.raises(CatalogError, match="no supported Modern"):
        select_modern(FIXTURES / "cards.jsonl", tmp_path / "none")
    assert not (tmp_path / "none").exists()
    source = tmp_path / "modern.jsonl"
    card = json.loads((FIXTURES / "cards.jsonl").read_text().splitlines()[0])
    card["legalities"] = {"modern": "legal"}
    source.write_text(json.dumps(card) + "\n")
    destination = tmp_path / "existing"
    destination.symlink_to("missing")
    with pytest.raises(FileExistsError):
        select_modern(source, destination)
    assert destination.is_symlink()


def test_duplicate_printings_fail_without_publication(tmp_path: Path) -> None:
    card = json.loads((FIXTURES / "cards.jsonl").read_text().splitlines()[0])
    card["legalities"] = {"modern": "legal"}
    source = tmp_path / "duplicates.jsonl"
    source.write_text((json.dumps(card) + "\n") * 2)
    with pytest.raises(CatalogError, match="duplicate printing"):
        select_modern(source, tmp_path / "out")
    assert not list(tmp_path.glob(".scf-selection-*"))


def test_pilot_defers_japanese_and_other_languages(tmp_path: Path) -> None:
    from strixia_scryframe.catalog import export_catalog

    english = json.loads((FIXTURES / "cards.jsonl").read_text().splitlines()[0])
    english["legalities"] = {"modern": "legal"}
    japanese = dict(
        english,
        id="ffffffff-ffff-4fff-8fff-ffffffffffff",
        lang="ja",
        printed_name="架空のカード",
    )
    french = dict(english, id="eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee", lang="fr")
    source = tmp_path / "languages.jsonl"
    source.write_text(
        "".join(json.dumps(c) + "\n" for c in (english, japanese, french))
    )
    result = select_modern(source, tmp_path / "selected")
    assert result["printing_count"] == 1
    assert result["underlying_identity_count"] == 1
    export_catalog(
        tmp_path / "selected/source.jsonl",
        tmp_path / "selected/selection.json",
        tmp_path / "export",
    )
    data = json.loads((tmp_path / "export/catalog.json").read_text())
    assert {p["lang"] for p in data["printings"]} == {"en"}
    assert result["exclusions"] == {"language_deferred": 2}
    assert all(p["name"] == english["name"] for p in data["printings"])
    projection = json.loads((tmp_path / "export/cardvision.json").read_text())
    assert projection["locale"] == "en"
    assert sum(c["printingOf"] is None for c in projection["cards"]) == 1
