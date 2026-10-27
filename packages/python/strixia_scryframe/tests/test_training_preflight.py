"""Training probes preserve external evidence and reject unreviewed source."""

import importlib.util
from pathlib import Path
from unittest.mock import patch

import pytest

SCRIPT = Path(__file__).resolve().parents[4] / "scripts/scryframe/training_preflight.py"
spec = importlib.util.spec_from_file_location("training_preflight", SCRIPT)
assert spec is not None and spec.loader is not None
probe = importlib.util.module_from_spec(spec)
spec.loader.exec_module(probe)


def test_output_is_external_exclusive_and_preserves_evidence(tmp_path: Path) -> None:
    with patch.object(probe, "RESEARCH", tmp_path):
        output = probe.reserve_output(tmp_path / "cpu")
        evidence = output / "report.json"
        evidence.write_text('{"owner":"preserve"}')
        with pytest.raises(FileExistsError):
            probe.reserve_output(output)
        assert evidence.read_text() == '{"owner":"preserve"}'
        with pytest.raises(ValueError, match="external"):
            probe.reserve_output(tmp_path.parent / "outside-research")
        outside = tmp_path.parent / "outside-symlink-target"
        outside.mkdir()
        (tmp_path / "link").symlink_to(outside, target_is_directory=True)
        with pytest.raises(ValueError, match="external"):
            probe.reserve_output(tmp_path / "link" / "cpu")
        assert not (outside / "cpu").exists()


@pytest.mark.parametrize("revision,dirty", [("other", ""), (probe.PIN, " M model.py")])
def test_unreviewed_training_source_is_rejected(revision: str, dirty: str) -> None:
    with patch.object(probe.subprocess, "check_output", side_effect=[revision, dirty]):
        with pytest.raises(ValueError, match="clean audited"):
            probe.source_revision(Path("unused"))


def test_clean_pin_is_accepted() -> None:
    with patch.object(probe.subprocess, "check_output", side_effect=[probe.PIN, ""]):
        assert probe.source_revision(Path("unused")) == probe.PIN
