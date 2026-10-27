"""Write an exclusive macOS LaunchAgent for the bounded maintainer workflow."""

import argparse
import plistlib
import shutil
from pathlib import Path

LABEL = "com.strixia.scryframe.catalog-refresh"


def write_agent(output: Path, state: Path, cache: Path, inventory: Path) -> None:
    """Write configuration only; launchctl installation is an explicit next command."""
    uv = shutil.which("uv")
    if uv is None:
        raise ValueError("uv executable not found")
    root = Path(__file__).resolve().parents[2]
    if (
        not (cache / "snapshot.json").is_file()
        or not (inventory / "manifest.json").is_file()
    ):
        raise ValueError("existing snapshot and inventory are required")
    state.mkdir(parents=True, exist_ok=True)
    output.parent.mkdir(parents=True, exist_ok=True)
    command = [
        uv,
        "run",
        "--project",
        str(root),
        "--locked",
        "--all-packages",
        "python",
        "-m",
        "strixia_scryframe.refresh",
        "--state",
        str(state.resolve()),
        "--cache",
        str(cache.resolve()),
        "--inventory",
        str(inventory.resolve()),
    ]
    with output.open("xb") as stream:
        plistlib.dump(
            {
                "Label": LABEL,
                "ProgramArguments": command,
                "WorkingDirectory": str(root),
                "RunAtLoad": True,
                "StartInterval": 86400,
                "ProcessType": "Background",
                "StandardOutPath": str(state.resolve() / "launchd.log"),
                "StandardErrorPath": str(state.resolve() / "launchd-error.log"),
            },
            stream,
        )


def main() -> None:
    """Generate a fresh LaunchAgent without overwriting or loading an existing job."""
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("output", "state", "cache", "inventory"):
        parser.add_argument(f"--{name}", type=Path, required=True)
    args = parser.parse_args()
    try:
        write_agent(args.output, args.state, args.cache, args.inventory)
    except (ValueError, OSError) as exc:
        parser.exit(1, f"configuration failed: {exc}\n")
    print(f"LaunchAgent written: {args.output}")


if __name__ == "__main__":
    main()
