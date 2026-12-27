"""The add-only card refresh builds detail rows the way the shipped data has them."""

import importlib.util
import json
from pathlib import Path

SCRIPT = (
    Path(__file__).resolve().parents[4] / "scripts" / "scryframe" / "refresh_cards.py"
)
spec = importlib.util.spec_from_file_location("refresh_cards", SCRIPT)
assert spec is not None and spec.loader is not None
refresh_cards = importlib.util.module_from_spec(spec)
spec.loader.exec_module(refresh_cards)

REFERENCE = {
    "artist": "A",
    "image_url": "https://img/front.jpg",
    "scryfall_uri": "https://page",
    "parent_id": "oracle:1",
}


def test_single_face_and_ban_flag() -> None:
    row = {
        "id": "p",
        "mana_cost": "{U}",
        "oracle_text": "Draw.",
        "type_line": "Instant",
        "legalities": {"pauper": "banned"},
    }
    assert refresh_cards.detail(row, 0, REFERENCE, "Card", "pauper") == {
        "artist": "A", "id": "p:0", "imageUrl": "https://img/front.jpg", "manaCost": "{U}", "name": "Card",
        "oracleText": "Draw.", "pageUrl": "https://page", "parentId": "oracle:1", "typeLine": "Instant", "bannedInFormat": True,
    }  # fmt: skip


def test_faces_sharing_one_image_are_joined() -> None:
    row = {"id": "p", "mana_cost": "", "oracle_text": None, "type_line": "Creature // Sorcery",
           "card_faces": [{"mana_cost": "", "oracle_text": "One."}, {"mana_cost": "", "oracle_text": "Two."}]}  # fmt: skip
    result = refresh_cards.detail(row, 0, REFERENCE, "A // B", "pauper")
    assert (result["manaCost"], result["oracleText"], result["typeLine"]) == (
        " // ",
        "One. // Two.",
        "Creature // Sorcery",
    )
    assert "otherFace" not in result


def test_two_sided_card_names_its_other_face() -> None:
    faces = [
        {
            "name": n,
            "artist": "A",
            "mana_cost": "",
            "oracle_text": n,
            "type_line": "T",
            "image_uris": {"normal": f"https://img/{n}.jpg"},
        }
        for n in ("Front", "Back")
    ]
    result = refresh_cards.detail(
        {"id": "p", "card_faces": faces}, 1, REFERENCE, "Back", "modern"
    )
    assert result["oracleText"] == "Back"
    assert result["otherFace"] == {
        "artist": "A",
        "imageUrl": "https://img/Front.jpg",
        "name": "Front",
    }


def test_compact_is_the_shipped_byte_format() -> None:
    assert refresh_cards.compact({"b": "—", "a": 1}) == b'{"a":1,"b":"\\u2014"}\n'
    assert json.loads(refresh_cards.compact([1])) == [1]


def test_text_update_changes_only_display_fields() -> None:
    path = SCRIPT.with_name("update_card_text.py")
    text_spec = importlib.util.spec_from_file_location("update_card_text", path)
    assert text_spec is not None and text_spec.loader is not None
    module = importlib.util.module_from_spec(text_spec)
    text_spec.loader.exec_module(module)
    stored = {
        "id": "p:0",
        "name": "Old name",
        "imageUrl": "old",
        "oracleText": "Old.",
        "artist": "A",
        "restrictedInFormat": True,
    }
    rebuilt = {
        "id": "p:0",
        "name": "New name",
        "imageUrl": "new",
        "oracleText": "New.",
        "artist": "A",
        "bannedInFormat": True,
    }
    row, changes = module.updated(stored, rebuilt)
    assert row == {
        "id": "p:0",
        "name": "Old name",
        "imageUrl": "old",
        "oracleText": "New.",
        "artist": "A",
        "bannedInFormat": True,
    }
    assert changes == {
        "oracleText": ["Old.", "New."],
        "bannedInFormat": [None, True],
        "restrictedInFormat": [True, None],
    }
