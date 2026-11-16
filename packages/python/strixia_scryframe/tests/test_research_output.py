"""Research entrypoints reject repository destinations before loading ML or data."""

import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[4]


@pytest.mark.parametrize(
    ("script", "inputs"),
    [
        ("verify_baseline_models.py", []),
        (
            "build_reference_bank.py",
            ["missing-references", "missing-catalog", "missing-models"],
        ),
    ],
)
def test_research_output_must_be_external(script: str, inputs: list[str]) -> None:
    output = ROOT / "products/scryframe/private-research-output"
    result = subprocess.run(
        [
            sys.executable,
            str(ROOT / "scripts/scryframe" / script),
            *inputs,
            "--output",
            str(output),
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode != 0
    assert "output must remain outside Git" in result.stderr
    assert not output.exists()
