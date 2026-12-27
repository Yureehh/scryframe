"""Display-only card update: bring the panel text of existing cards in line with Scryfall.

Rewrites only ``card-details.json`` of one format folder, and in it only the fields the panel
shows as text: rules text, mana cost, type line, artist and the banned/restricted mark. Names,
ids, order, image URLs, the catalog, the bank and the models are not touched, so recognition
cannot change. Cards are never removed; a newly banned card stays and gets its mark.

    update_card_text.py FORMAT FOLDER INVENTORY SNAPSHOT --report changes.json [--apply]

Without ``--apply`` nothing is written except the report, which lists every changed card with
its old and new values.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).parent))
from refresh_cards import compact, detail, face_names, load, snapshot_rows

FIELDS = (
    "artist",
    "manaCost",
    "oracleText",
    "typeLine",
    "bannedInFormat",
    "restrictedInFormat",
)


def updated(
    stored: dict[str, Any], rebuilt: dict[str, Any]
) -> tuple[dict[str, Any], dict[str, list[Any]]]:
    """The stored row with its text fields taken from the rebuilt one, and what changed (old, new)."""
    row, changes = dict(stored), {}
    for field in FIELDS:
        old, new = stored.get(field), rebuilt.get(field)
        if old == new:
            continue
        changes[field] = [old, new]
        if new is None:
            del row[field]
        else:
            row[field] = new
    return row, changes


def main() -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("format")
    parser.add_argument("folder", type=Path)
    parser.add_argument("inventory", type=Path)
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("--report", type=Path, required=True)
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()

    path = args.folder / "card-details.json"
    details = load(path)
    references = {}
    with (args.inventory / "references.jsonl").open(encoding="utf-8") as stream:
        for line in stream:
            reference = json.loads(line)
            references[f"{reference['printing_id']}:{reference['surface']}"] = reference
    names = face_names(args.inventory)
    rows = snapshot_rows(
        args.snapshot / "source.jsonl", {row["id"].split(":")[0] for row in details}
    )

    result, changed = [], []
    for stored in details:
        printing, surface = stored["id"].split(":")
        # A card Scryfall or the selection no longer lists keeps its text as it is.
        if stored["id"] not in references or printing not in rows:
            result.append(stored)
            continue
        rebuilt = detail(
            rows[printing],
            int(surface),
            references[stored["id"]],
            names[stored["id"]],
            args.format,
        )
        row, changes = updated(stored, rebuilt)
        result.append(row)
        if changes:
            changed.append(
                {
                    "id": stored["id"],
                    "name": stored["name"],
                    "page": stored["pageUrl"],
                    "changes": changes,
                }
            )

    by_field = {
        field: sum(field in item["changes"] for item in changed) for field in FIELDS
    }
    report = {"format": args.format, "cards": len(details), "changed": len(changed), "byField": by_field,
              "applied": args.apply, "changes": changed}  # fmt: skip
    args.report.write_text(
        json.dumps(report, indent=1, ensure_ascii=False), encoding="utf-8"
    )
    if args.apply:
        assert [r["id"] for r in result] == [r["id"] for r in details]
        path.write_bytes(compact(result))
    print(json.dumps({k: v for k, v in report.items() if k != "changes"}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
