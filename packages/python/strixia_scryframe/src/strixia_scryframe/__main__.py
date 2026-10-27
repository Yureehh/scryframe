"""Command-line entry point for local catalog exports."""

import argparse
import json
import sys
from pathlib import Path

from strixia_scryframe.catalog import CatalogError, export_catalog


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Normalize local Scryfall JSONL; never downloads images or data."
    )
    parser.add_argument("source", type=Path, help="local JSONL source")
    parser.add_argument(
        "--selection", type=Path, required=True, help="JSON array of printing UUIDs"
    )
    parser.add_argument(
        "--output",
        type=Path,
        required=True,
        help="fresh generation path (must not exist)",
    )
    parser.add_argument("--allow-single-faced-sagas", action="store_true")
    args = parser.parse_args()
    try:
        manifest = export_catalog(
            args.source,
            args.selection,
            args.output,
            allow_single_faced_sagas=args.allow_single_faced_sagas,
        )
    except (CatalogError, OSError) as exc:
        print(f"scryframe-catalog: {exc}", file=sys.stderr)
        return 1
    # Output failure must not turn a successfully saved generation into a failed job.
    try:
        print(json.dumps(manifest, sort_keys=True))
    except BrokenPipeError:
        pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
