"""Owned UI fixture behavior runs in normal CI without browser or copyrighted assets."""

import importlib.util
import json
import subprocess
from pathlib import Path

import pytest

FIXTURE = Path(__file__).resolve().parents[4] / "scripts/scryframe/interaction_fixture"


def test_interaction_state_contracts() -> None:
    subprocess.run(
        ["node", "--test", str(FIXTURE / "state.test.mjs")],
        check=True,
        capture_output=True,
        text=True,
        timeout=30,
    )


def test_provision_refuses_overwrite_and_copies_only_fixture_assets(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    spec = importlib.util.spec_from_file_location(
        "interaction_provision", FIXTURE / "provision.py"
    )
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    output = tmp_path / "interaction"
    module.provision(output)
    manifest = json.loads((output / "manifest.json").read_text())
    assert manifest["synthetic_only"] is True and manifest["models"] is False
    assert {p.name for p in output.iterdir()} == {*module.ASSETS, "manifest.json"}
    before = (output / "index.html").read_bytes()
    with pytest.raises(FileExistsError):
        module.provision(output)
    assert (output / "index.html").read_bytes() == before
    monkeypatch.setattr(module, "ASSETS", (*module.ASSETS, "missing-fixture-asset"))
    failed = tmp_path / "failed-generation"
    with pytest.raises(FileNotFoundError):
        module.provision(failed)
    assert not failed.exists()
    assert (output / "index.html").read_bytes() == before
