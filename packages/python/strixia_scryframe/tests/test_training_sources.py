"""Pilot negatives use the pinned generator with no footage or held-out-art input."""

import importlib.util
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch

SCRIPT = Path(__file__).resolve().parents[4] / "scripts/scryframe/training_sources.py"
spec = importlib.util.spec_from_file_location("training_sources", SCRIPT)
assert spec is not None and spec.loader is not None
sources = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sources)


def test_background_source_never_reads_artwork_or_footage() -> None:
    images = [object(), object()]
    upstream = SimpleNamespace(make_background_patches=Mock(return_value=images))
    with patch.object(sources.importlib, "import_module", return_value=upstream):
        result = sources.synthetic_negatives(SimpleNamespace(seed=2406))
    upstream.make_background_patches.assert_called_once_with(256, 320, 2406)
    assert list(result) == ["synthetic_negatives"]
    rows = result["synthetic_negatives"]
    assert [row["image"] for row in rows] == images
    assert all(row["card_id"] is None and row["label"] == "not-card" for row in rows)
    assert all("path" not in row and row["inner"] == [0, 0, 320, 320] for row in rows)
