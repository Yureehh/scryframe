"""The local timer invokes the same bounded command and never overwrites a job."""

import importlib.util
import plistlib
from pathlib import Path
from types import ModuleType

import pytest


def script() -> ModuleType:
    root = Path(__file__).resolve().parents[4]
    spec = importlib.util.spec_from_file_location(
        "refresh_agent", root / "scripts/scryframe/configure_catalog_refresh.py"
    )
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_daily_timer_uses_due_command_and_exclusive_configuration(
    tmp_path: Path,
) -> None:
    module = script()
    cache, inventory = tmp_path / "cache", tmp_path / "inventory"
    cache.mkdir()
    inventory.mkdir()
    (cache / "snapshot.json").write_text("{}")
    (inventory / "manifest.json").write_text("{}")
    output = tmp_path / "agent.plist"
    state = tmp_path / "state with spaces"
    module.write_agent(output, state, cache, inventory)
    with output.open("rb") as stream:
        data = plistlib.load(stream)
    assert data["StartInterval"] == 86400
    assert data["RunAtLoad"] is True
    args = data["ProgramArguments"]
    assert "strixia_scryframe.refresh" in args
    assert "--manual" not in args
    assert args[args.index("--state") + 1] == str(state.resolve())
    original = output.read_bytes()
    with pytest.raises(FileExistsError):
        module.write_agent(output, state, cache, inventory)
    assert output.read_bytes() == original
