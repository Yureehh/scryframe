"""Synthetic pilot partitions cannot leak identities or depend on input ordering."""

import importlib.util
from copy import deepcopy
from pathlib import Path
from typing import Any
from uuid import UUID

import pytest

SCRIPT = (
    Path(__file__).resolve().parents[4] / "scripts/scryframe/freeze_training_split.py"
)
spec = importlib.util.spec_from_file_location("freeze_training_split", SCRIPT)
assert spec is not None and spec.loader is not None
split = importlib.util.module_from_spec(spec)
spec.loader.exec_module(split)


def selection() -> list[dict[str, Any]]:
    return [
        {
            "oracle_id": str(UUID(int=index + 1)),
            "reference_printing_id": str(UUID(int=index + 501)),
            "face_index": 0,
            "name": f"Fictional {index}",
            "cohort": "metagame" if index < 450 else "variety",
        }
        for index in range(500)
    ]


def test_identity_split_is_order_independent_disjoint_and_does_not_mutate() -> None:
    rows = selection()
    original = deepcopy(rows)
    parts = split.partition(rows)
    assert parts == split.partition(list(reversed(rows)))
    assert rows == original
    assert [len(group) for group in parts.values()] == [450, 25, 25]
    identities = [row["identity"] for group in parts.values() for row in group]
    assert len(set(identities)) == 500
    assert sum(row["catalog_cohort"] == "variety" for row in parts["train"]) > 0
    assert any(row["catalog_cohort"] == "metagame" for row in parts["unseen_locked"])


@pytest.mark.parametrize("size", [499, 501])
def test_exact_catalog_size_is_required(size: int) -> None:
    with pytest.raises(ValueError, match="exactly 500"):
        split.partition((selection() * 2)[:size])


@pytest.mark.parametrize("field", ["oracle_id", "reference_printing_id"])
def test_duplicate_identities_or_printings_are_rejected(field: str) -> None:
    rows = selection()
    rows[1][field] = rows[0][field]
    with pytest.raises(ValueError, match="duplicate"):
        split.partition(rows)


def test_multiface_selection_is_not_silently_admitted() -> None:
    rows = selection()
    rows[0]["face_index"] = 1
    with pytest.raises(ValueError, match="single-faced"):
        split.partition(rows)
