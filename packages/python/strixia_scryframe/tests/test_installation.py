"""Exercise installed distribution and CLI through real subprocess boundaries."""

import json
import subprocess
from importlib.metadata import version
from pathlib import Path


def test_installed_cli_and_error_exit(tmp_path: Path) -> None:
    assert version("strixia-scryframe") == "0.1.0"
    fixtures = Path(__file__).parent / "fixtures"
    command = [
        "scryframe-catalog",
        str(fixtures / "cards.jsonl"),
        "--selection",
        str(fixtures / "selection.json"),
        "--output",
        str(tmp_path / "out"),
    ]
    result = subprocess.run(command, capture_output=True, text=True, check=True)
    manifest = json.loads(result.stdout)
    assert manifest["printing_count"] == 7
    assert manifest["selected_count"] == 4
    failure = subprocess.run(command, capture_output=True, text=True)
    assert failure.returncode == 1
    assert "File exists" in failure.stderr
