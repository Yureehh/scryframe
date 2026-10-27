"""Freeze the approved 500-card pilot into disjoint Oracle/face training cohorts."""

import argparse
import hashlib
import json
from collections import Counter
from pathlib import Path
from typing import Any
from uuid import UUID

SEED = "scryframe-magic-pilot-v1"


def partition(selected: list[dict[str, Any]]) -> dict[str, list[dict[str, Any]]]:
    """Split identities independently of metagame rank, input order or predictions."""
    if len(selected) != 500:
        raise ValueError("the pilot requires exactly 500 selected identities")
    identities = set()
    printings = set()
    rows = []
    for card in selected:
        oracle = str(UUID(card["oracle_id"]))
        printing = str(UUID(card["reference_printing_id"]))
        face = card["face_index"]
        if type(face) is not int or face != 0:
            raise ValueError("this pilot supports single-faced identities only")
        identity = f"{oracle}:{face}"
        if identity in identities or printing in printings:
            raise ValueError("duplicate identity or printing in training selection")
        identities.add(identity)
        printings.add(printing)
        if card["cohort"] not in ("metagame", "variety"):
            raise ValueError("unknown catalog cohort")
        rows.append(
            {
                "oracle_id": oracle,
                "face_index": face,
                "printing_id": printing,
                "name": card["name"],
                "catalog_cohort": card["cohort"],
                "identity": identity,
            }
        )
    rows.sort(
        key=lambda row: (
            hashlib.sha256(f"{SEED}:{row['identity']}".encode()).hexdigest(),
            row["identity"],
        )
    )
    return {
        "train": rows[:450],
        "unseen_development": rows[450:475],
        "unseen_locked": rows[475:],
    }


def main() -> int:
    """Write a new immutable split without loading pixels or running any model."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--selection-manifest", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    content = args.selection_manifest.read_bytes()
    manifest = json.loads(content)
    parts = partition(manifest["selection"]["selected"])
    record = {
        "format": "scryframe-synthetic-identity-split-v1",
        "seed": SEED,
        "selection_sha256": hashlib.sha256(content).hexdigest(),
        "script_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
        "partitions": parts,
        "cohort_counts": {
            name: dict(Counter(row["catalog_cohort"] for row in rows))
            for name, rows in parts.items()
        },
        "real_recordings_used_for_training": [],
        "reserved_real_recordings_opened": False,
    }
    with args.output.open("x") as destination:
        json.dump(record, destination, sort_keys=True, indent=2)
        destination.write("\n")
    print("Frozen 450 train / 25 unseen-development / 25 unseen-locked identities")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
