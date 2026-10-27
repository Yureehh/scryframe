"""Select the owner-approved English single-face Modern pilot from a local snapshot."""

import argparse
import hashlib
import json
import shutil
import sys
import tempfile
from collections import Counter
from pathlib import Path
from typing import cast

from strixia_scryframe.catalog import (
    CatalogError,
    Json,
    _json_bytes,
    _load,
    _normalize,
    _object,
)


def select_modern(source: Path, output: Path) -> dict[str, Json]:
    """Publish uncapped Modern printing IDs and matching raw records atomically.

    Legality is evaluated at this exact snapshot, not at the date of a historical
    tournament. Art/printing alternatives remain separate; this selects no images.
    """
    output.parent.mkdir(parents=True, exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix=".scf-selection-", dir=output.parent))
    published = False
    digest = hashlib.sha256()
    selected: set[str] = set()
    identities: set[str] = set()
    exclusions: Counter[str] = Counter()
    try:
        with source.open("rb") as incoming, (stage / "source.jsonl").open("xb") as raw:
            while line := incoming.readline(1024 * 1024 + 1):
                if len(line) > 1024 * 1024:
                    raise CatalogError("selection source line exceeds 1 MiB")
                digest.update(line)
                card = _object(_load(line.decode("utf-8")), "card")
                if card.get("lang") != "en":
                    exclusions["language_deferred"] += 1
                    continue
                legalities = card.get("legalities")
                if (
                    not isinstance(legalities, dict)
                    or legalities.get("modern") != "legal"
                ):
                    exclusions["not_modern_legal"] += 1
                    continue
                printing_id = card.get("id")
                normalized = _normalize(
                    card, {printing_id} if isinstance(printing_id, str) else set()
                )
                reasons = cast(list[str], normalized["exclusions"])
                if reasons:
                    exclusions.update(reasons)
                    continue
                assert isinstance(printing_id, str)
                if printing_id in selected:
                    raise CatalogError("duplicate printing ID in selection source")
                selected.add(printing_id)
                identities.add(cast(str, normalized["oracle_id"]) or printing_id)
                raw.write(line)
        if not selected:
            raise CatalogError("no supported Modern printings in snapshot")
        selection = _json_bytes(cast(list[Json], sorted(selected)))
        record: dict[str, Json] = {
            "schema_version": 1,
            "policy": "modern-legal-en-normal-single-face-with-image-v3",
            "printing_cap": None,
            "source_sha256": digest.hexdigest(),
            "selection_sha256": hashlib.sha256(selection).hexdigest(),
            "selector_source_sha256": hashlib.sha256(
                Path(__file__).read_bytes()
            ).hexdigest(),
            "printing_count": len(selected),
            "underlying_identity_count": len(identities),
            "exclusions": dict(sorted(exclusions.items())),
            "historical_event_coverage_verified": False,
        }
        with (stage / "selection.json").open("xb") as target:
            target.write(selection)
        with (stage / "selection-metadata.json").open("xb") as target:
            target.write(_json_bytes(record))
        output.symlink_to(stage.name, target_is_directory=True)
        published = True
        return record
    except (ValueError, UnicodeError, RecursionError) as exc:
        raise CatalogError(f"invalid selection input: {exc}") from exc
    finally:
        if not published:
            shutil.rmtree(stage)


def main() -> int:
    """Select metadata only; reference acquisition and bank construction are later gates."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument(
        "--output", type=Path, required=True, help="fresh generation path"
    )
    args = parser.parse_args()
    try:
        result = select_modern(args.source, args.output)
    except (CatalogError, OSError) as exc:
        print(f"scryframe-select-modern: {exc}", file=sys.stderr)
        return 1
    try:
        print(json.dumps(result, sort_keys=True))
    except BrokenPipeError:
        pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
