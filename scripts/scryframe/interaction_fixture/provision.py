"""Copy only owned interaction assets into a fresh external fixture directory."""

import argparse
import hashlib
import json
import shutil
from pathlib import Path

ASSETS = ("index.html", "fixture.css", "fixture.js", "state.mjs", "scenes.mjs")


def provision(output: Path) -> None:
    """Refuse existing generations and clean only this attempt on failure."""
    output.mkdir(parents=True, exist_ok=False)
    try:
        hashes = {}
        for name in ASSETS:
            content = Path(__file__).with_name(name).read_bytes()
            with (output / name).open("xb") as target:
                target.write(content)
            hashes[name] = hashlib.sha256(content).hexdigest()
        with (output / "manifest.json").open("x") as manifest:
            json.dump(
                {"synthetic_only": True, "models": False, "assets": hashes}, manifest
            )
    except BaseException:
        shutil.rmtree(output)
        raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    provision(parser.parse_args().output)
