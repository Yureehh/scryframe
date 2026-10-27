"""A pilot selection follows observed deck presence rather than model successes."""

import json
from pathlib import Path

import pytest
from strixia_scryframe.catalog import CatalogError
from strixia_scryframe.metagame import parse_event, select_pilot


def event(player: str = "Viewer") -> dict[str, object]:
    return {
        "event_id": "123",
        "description": "Modern Challenge 32",
        "starttime": "2026-10-22 13:00:00.0",
        "format": "CMODERN",
        "type": "TOURNAMENT",
        "decklists": [
            {
                "player": player,
                "tournamentid": "123",
                "main_deck": [{"qty": "4", "card_attributes": {"card_name": "Alpha"}}],
                "sideboard_deck": [
                    {"qty": "1", "card_attributes": {"card_name": "Beta"}}
                ],
            }
        ],
    }


def page(value: dict[str, object]) -> str:
    return "<script>window.MTGO.decklists.data = " + json.dumps(value) + ";</script>"


def card(number: int, name: str, **patch: object) -> dict[str, object]:
    return {
        "id": f"00000000-0000-4000-8000-{number:012d}",
        "oracle_id": f"10000000-0000-4000-8000-{number:012d}",
        "illustration_id": None,
        "name": name,
        "lang": "en",
        "layout": "normal",
        "legalities": {"modern": "legal"},
        "games": ["paper"],
        "image_status": "highres_scan",
        "image_uris": {"normal": "https://cards.scryfall.io/normal/fictional.webp"},
        "released_at": "2020-01-01",
        **patch,
    }


def test_mtgo_data_is_parsed_as_json_without_executing_script() -> None:
    parsed = parse_event(page(event()))
    assert parsed.event_id == "123"
    assert parsed.decks[0].cards == (("Alpha", 4), ("Beta", 1))
    for text in [
        "window.MTGO.decklists.data = alert(1);",
        page({**event(), "format": "CPAUPER"}),
    ]:
        with pytest.raises(CatalogError):
            parse_event(text)
    bad = event()
    bad["decklists"] = [
        {
            "player": "Viewer",
            "tournamentid": "123",
            "main_deck": [],
            "sideboard_deck": [],
        }
    ]
    with pytest.raises(CatalogError):
        parse_event(page(bad))


def test_ranking_deduplication_and_seeded_variety_are_order_independent(
    tmp_path: Path,
) -> None:
    a = card(1, "Alpha")
    alpha_art = {**a, "id": "00000000-0000-4000-8000-000000000099", "promo": True}
    rows = [
        a,
        alpha_art,
        card(2, "Beta", layout="saga"),
        card(3, "Gamma"),
        card(4, "Delta"),
        card(5, "Excluded", lang="ja"),
    ]
    bulk = tmp_path / "bulk.jsonl"
    bulk.write_text("".join(json.dumps(row) + "\n" for row in rows))
    first = parse_event(page(event()))
    second = parse_event(page(event("Other")))
    result = select_pilot(bulk, [first, first, second], meta_count=2, variety_count=1)
    assert result["observed_deck_count"] == 2
    assert result["duplicate_deck_count"] == 1
    assert result["selected"][0]["name"] == "Alpha"
    assert result["selected"][0]["deck_count"] == 2
    assert result["selected"][0]["quantity"] == 8
    assert len(result["selected"][0]["printings"]) == 2
    assert result["selected"][1]["name"] == "Beta"
    assert result["selected"][2]["cohort"] == "variety"
    assert result["selected"][0]["reference_printing_id"] == a["id"]
    bulk.write_text("".join(json.dumps(row) + "\n" for row in reversed(rows)))
    repeated = select_pilot(bulk, [second, first, first], meta_count=2, variety_count=1)
    assert result == repeated


def test_insufficient_pool_and_conflicting_duplicate_decks_are_not_silently_accepted(
    tmp_path: Path,
) -> None:
    bulk = tmp_path / "bulk.jsonl"
    bulk.write_text(json.dumps(card(1, "Alpha")) + "\n")
    with pytest.raises(CatalogError, match="insufficient"):
        select_pilot(bulk, [parse_event(page(event()))], meta_count=2, variety_count=1)
    changed = event()
    changed["decklists"] = [
        {
            "player": "Viewer",
            "tournamentid": "123",
            "main_deck": [{"qty": "2", "card_attributes": {"card_name": "Alpha"}}],
            "sideboard_deck": [],
        }
    ]
    with pytest.raises(CatalogError, match="conflicting"):
        select_pilot(
            bulk,
            [parse_event(page(event())), parse_event(page(changed))],
            meta_count=1,
            variety_count=0,
        )


def test_presence_outranks_quantity_and_unsupported_layouts_stay_excluded(
    tmp_path: Path,
) -> None:
    bulk = tmp_path / "bulk.jsonl"
    rows = [
        card(1, "Alpha"),
        card(2, "Beta"),
        card(3, "Gamma", layout="saga"),
        card(4, "Double", layout="transform", card_faces=[{"name": "Front"}]),
        card(5, "No Image", image_uris={}),
    ]
    bulk.write_text("".join(json.dumps(row) + "\n" for row in rows))
    extra = event("Other")
    extra["decklists"] = [
        {
            "player": "Other",
            "tournamentid": "123",
            "main_deck": [
                {"qty": "1", "card_attributes": {"card_name": name}}
                for name in ("Beta", "Front", "Absent")
            ],
            "sideboard_deck": [],
        }
    ]
    result = select_pilot(
        bulk,
        [parse_event(page(event())), parse_event(page(extra))],
        meta_count=2,
        variety_count=1,
    )
    assert [c["name"] for c in result["selected"]] == ["Beta", "Alpha", "Gamma"]
    assert result["selected"][0]["deck_count"] == 2
    assert result["supported_identity_count"] == 3
    assert result["unsupported_names"] == ["Front"]
    assert result["unresolved_names"] == ["Absent"]


def test_ambiguous_names_and_duplicate_printing_ids_fail(tmp_path: Path) -> None:
    bulk = tmp_path / "bulk.jsonl"
    alpha = card(1, "Alpha")
    for rows, message in [
        ([alpha, card(2, "Alpha")], "ambiguous"),
        ([alpha, alpha], "duplicate"),
    ]:
        bulk.write_text("".join(json.dumps(row) + "\n" for row in rows))
        with pytest.raises(CatalogError, match=message):
            select_pilot(
                bulk, [parse_event(page(event()))], meta_count=1, variety_count=0
            )


def test_freeze_verifies_sources_preserves_output_and_publishes_metadata_only(
    tmp_path: Path,
) -> None:
    import hashlib

    from strixia_scryframe.metagame import freeze_pilot

    bulk = tmp_path / "bulk.jsonl"
    bulk.write_text(
        "".join(json.dumps(card(i, f"Card {i}")) + "\n" for i in range(1, 501))
    )
    data = event()
    data["decklists"] = [
        {
            "player": "Viewer",
            "tournamentid": "123",
            "main_deck": [
                {"qty": "1", "card_attributes": {"card_name": f"Card {i}"}}
                for i in range(1, 451)
            ],
            "sideboard_deck": [],
        }
    ]
    raw = page(data).encode()
    (tmp_path / "event.html").write_bytes(raw)
    manifest = {
        "freeze_date": "2026-10-23",
        "start_date": "2026-09-23",
        "events": [
            {
                "url": "https://www.mtgo.com/decklist/modern-challenge-32-2026-10-22123",
                "path": "event.html",
                "bytes": len(raw),
                "sha256": hashlib.sha256(raw).hexdigest(),
            }
        ],
    }
    sources = tmp_path / "sources.json"
    sources.write_text(json.dumps(manifest))
    output = tmp_path / "published"
    report = freeze_pilot(bulk, sources, output)
    assert report["artwork_downloaded"] is False
    frozen = json.loads((output / "selection-manifest.json").read_text())
    assert len(frozen["selection"]["selected"]) == 500
    assert (
        sum(c["cohort"] == "metagame" for c in frozen["selection"]["selected"]) == 450
    )
    assert {p.name for p in output.iterdir()} == {
        "selection-manifest.json",
        "names.json",
        "selection.json",
    }
    before = (output / "selection-manifest.json").read_bytes()
    with pytest.raises(FileExistsError):
        freeze_pilot(bulk, sources, output)
    assert (output / "selection-manifest.json").read_bytes() == before
    assert not any(
        p.name.startswith(".scf-modern500-") and p != output.resolve()
        for p in tmp_path.iterdir()
    )
    (tmp_path / "event.html").write_bytes(raw + b"changed")
    with pytest.raises(CatalogError, match="hash mismatch"):
        freeze_pilot(bulk, sources, tmp_path / "tampered")
    assert not (tmp_path / "tampered").exists()
