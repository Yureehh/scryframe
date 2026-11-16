"""Format pools retain physical surfaces and inherited tokens without name joins."""

import hashlib
import json
from pathlib import Path

import pytest
from strixia_scryframe.catalog import CatalogError, Json, _json_bytes
from strixia_scryframe.formats import freeze_format_pools


def projection(tmp_path: Path) -> Path:
    output = tmp_path / "projection"
    output.mkdir()
    parents: list[Json] = [
        {
            "id": "one",
            "kind": "card",
            "name": "Same",
            "formats": [
                "modern",
                "pauper",
                "vintage",
                "legacy",
                "commander",
                "historic",
                "premodern",
                "duel",
            ],
            "legalities": {"modern": "banned", "pauper": "banned", "vintage": "banned"},
        },
        {
            "id": "two",
            "kind": "card",
            "name": "Same",
            "formats": ["modern", "standard", "pioneer", "vintage"],
            "legalities": {"vintage": "restricted"},
        },
        {
            "id": "token",
            "kind": "token",
            "formats": ["modern", "pioneer", "pauper"],
            "legalities": {},
        },
    ]
    bindings: list[Json] = [
        {"id": "first:0", "parent_id": "one"},
        {"id": "double:0", "parent_id": "two"},
        {"id": "double:1", "parent_id": "two"},
        {"id": "token:0", "parent_id": "token"},
    ]
    documents = {
        "parents.jsonl": b"".join(_json_bytes(row) for row in parents),
        "identity-bindings.json": _json_bytes({"references": bindings}),
        "cardvision.json": _json_bytes(
            {
                "cards": [
                    {"id": "first:0"},
                    {"id": "double:0"},
                    {"id": "double:1"},
                    {"id": "token:0"},
                ]
            }
        ),
    }
    for name, data in documents.items():
        (output / name).write_bytes(data)
    (output / "projection.json").write_bytes(
        _json_bytes(
            {
                "references": len(bindings),
                "files": {
                    name: hashlib.sha256(data).hexdigest()
                    for name, data in documents.items()
                },
            }
        )
    )
    return output


def test_exact_pools_preserve_faces_tokens_banned_and_determinism(
    tmp_path: Path,
) -> None:
    source = projection(tmp_path)
    output = tmp_path / "pools.json"
    freeze_format_pools(source, output)
    pools = json.loads(output.read_text())["pools"]
    assert pools["modern"]["references"] == 4
    assert pools["modern"]["banned_parents"] == ["one"]
    assert pools["standard"]["ids"] == ["double:0", "double:1"]
    assert pools["standard"]["cards"] == 1
    assert pools["standard"]["tokens"] == 0
    assert pools["pioneer"]["tokens"] == 1
    assert "vintage" not in pools
    second = tmp_path / "second.json"
    freeze_format_pools(source, second)
    assert second.read_bytes() == output.read_bytes()
    with pytest.raises(FileExistsError):
        freeze_format_pools(source, output)


def test_modified_projection_refused_before_output(tmp_path: Path) -> None:
    source = projection(tmp_path)
    (source / "parents.jsonl").write_bytes(b"{}\n")
    with pytest.raises(CatalogError, match="hash mismatch"):
        freeze_format_pools(source, tmp_path / "pools.json")
    assert not (tmp_path / "pools.json").exists()


def test_explicit_pauper_pool_is_bounded_and_does_not_add_other_pools(
    tmp_path: Path,
) -> None:
    source = projection(tmp_path)
    output = tmp_path / "pauper.json"
    freeze_format_pools(source, output, formats=("pauper",))
    pools = json.loads(output.read_text())["pools"]
    assert set(pools) == {"pauper"}
    assert pools["pauper"]["ids"] == ["first:0", "token:0"]
    assert pools["pauper"]["banned_parents"] == ["one"]
    assert pools["pauper"]["tokens"] == 1
    for invalid in [(), ("pauper", "pauper"), ("unknown",)]:
        with pytest.raises(CatalogError, match="selected formats"):
            freeze_format_pools(source, tmp_path / "bad.json", formats=invalid)
    assert not (tmp_path / "bad.json").exists()


def test_vintage_restrictions_are_not_bans_or_name_groups(tmp_path: Path) -> None:
    source = projection(tmp_path)
    output = tmp_path / "vintage.json"
    freeze_format_pools(source, output, formats=("vintage",))
    pool = json.loads(output.read_text())["pools"]["vintage"]
    assert pool["banned_parents"] == ["one"]
    assert pool["restricted_parents"] == ["two"]
    assert pool["ids"] == ["double:0", "double:1", "first:0"]


@pytest.mark.parametrize(
    "format_name", ["legacy", "commander", "historic", "premodern", "duel"]
)
def test_other_explicit_formats_remain_separate(
    tmp_path: Path, format_name: str
) -> None:
    source = projection(tmp_path)
    output = tmp_path / "pool.json"
    freeze_format_pools(source, output, formats=(format_name,))
    pools = json.loads(output.read_text())["pools"]
    assert set(pools) == {format_name}
    assert pools[format_name]["ids"] == ["first:0"]
