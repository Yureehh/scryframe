"""Add-only card refresh: append newly selected printings to one format's shipped card data.

Inputs are the format's current release folder (bank, catalog, details, models), a fresh
metadata inventory made by ``strixia_scryframe.inventory`` and the Scryfall snapshot it was
made from. Existing cards are never changed, reordered or removed: their catalog rows, detail
rows and bank vectors are carried over byte for byte and new cards are appended. Output goes
to a new folder; the current one is only read.

    refresh_cards.py FORMAT CURRENT INVENTORY SNAPSHOT UPSTREAM --dry-run
    refresh_cards.py FORMAT CURRENT INVENTORY SNAPSHOT UPSTREAM --output NEW_FOLDER

Run with numpy, onnxruntime and Pillow available (``uv run --with ...``). Only the images of
the added cards are fetched, one at a time, from the URLs in the inventory.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import sys
import time
from pathlib import Path
from typing import Any


def load(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def compact(value: Any) -> bytes:
    """The byte format of the shipped catalog, details and release files."""
    return json.dumps(value, sort_keys=True, separators=(",", ":")).encode() + b"\n"


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def face_names(inventory: Path) -> dict[str, str]:
    """Card id -> displayed name, by the rule of ``complete_projection``."""
    names: dict[str, str] = {}
    with (inventory / "identities.jsonl").open(encoding="utf-8") as stream:
        for line in stream:
            parent = json.loads(line)
            for printing in parent["printings"]:
                for surface in printing["surfaces"]:
                    faces = surface["logical_faces"]
                    name = (
                        (faces[0].get("name") or parent["name"])
                        if len(faces) == 1
                        else parent["name"]
                    )
                    names[f"{printing['id']}:{surface['index']}"] = name
    return names


def detail(
    row: dict[str, Any],
    surface: int,
    reference: dict[str, Any],
    name: str,
    format_name: str,
) -> dict[str, Any]:
    """The panel's detail row for one physical surface of a Scryfall card object."""
    faces = row.get("card_faces")
    # A surface with its own image is one face; faces that share one image (split, adventure) are joined.
    own_image = bool(faces) and "image_uris" in faces[0]
    parts = [faces[surface]] if own_image else (faces or [row])

    def joined(key: str) -> str:
        if not own_image and row.get(key):
            return row[key]
        return " // ".join(part.get(key) or "" for part in parts)

    result = {
        "artist": reference.get("artist") or joined("artist"),
        "id": f"{row['id']}:{surface}",
        "imageUrl": reference["image_url"],
        "manaCost": joined("mana_cost"),
        "name": name,
        "oracleText": joined("oracle_text"),
        "pageUrl": reference["scryfall_uri"],
        "parentId": reference["parent_id"],
        "typeLine": joined("type_line"),
    }
    if own_image and len(faces) == 2:
        other = faces[1 - surface]
        result["otherFace"] = {
            "artist": other.get("artist"),
            "imageUrl": other["image_uris"]["normal"],
            "name": other["name"],
        }
    status = (row.get("legalities") or {}).get(format_name)
    if status in ("banned", "restricted"):
        result[f"{status}InFormat"] = True
    return result


def without_image(row: dict[str, Any]) -> dict[str, Any]:
    """A detail row without its image URLs, which carry a timestamp that changes on a rescan."""
    return {
        key: (
            {k: v for k, v in value.items() if k != "imageUrl"}
            if isinstance(value, dict)
            else value
        )
        for key, value in row.items()
        if key != "imageUrl"
    }


def snapshot_rows(snapshot: Path, wanted: set[str]) -> dict[str, dict[str, Any]]:
    rows: dict[str, dict[str, Any]] = {}
    with snapshot.open(encoding="utf-8") as stream:
        for line in stream:
            # ponytail: read the id by position before parsing; a full parse of 650 MB is not needed.
            start = line.find('"id":"')
            if start != -1 and line[start + 6 : start + 42] in wanted:
                row = json.loads(line)
                if row.get("id") in wanted:
                    rows[row["id"]] = row
    return rows


def main() -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("format")
    parser.add_argument("current", type=Path)
    parser.add_argument("inventory", type=Path)
    parser.add_argument(
        "snapshot",
        type=Path,
        help="snapshot folder with source.jsonl and snapshot.json",
    )
    parser.add_argument("upstream", type=Path, help="pinned TabletopCV checkout")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--dry-run", action="store_true")
    group.add_argument("--output", type=Path)
    parser.add_argument(
        "--self-check",
        type=int,
        default=400,
        help="existing cards whose details are rebuilt and compared",
    )
    parser.add_argument(
        "--art-cache",
        type=Path,
        help="folder that keeps fetched images between formats; delete it when done",
    )
    args = parser.parse_args()

    catalog = load(args.current / "catalog.json")
    details = load(args.current / "card-details.json")
    old_ids = [card["id"] for card in catalog["cards"]]
    known = set(old_ids)
    references = {}
    with (args.inventory / "references.jsonl").open(encoding="utf-8") as stream:
        for line in stream:
            reference = json.loads(line)
            references[f"{reference['printing_id']}:{reference['surface']}"] = reference
    names = face_names(args.inventory)
    added = sorted(set(references) - known)
    retired = sorted(known - set(references))
    snapshot_date = load(args.snapshot / "snapshot.json")["bulk"]["updated_at"][:10]

    # Roots: an added printing of a known card points at the representative that card already has.
    root_of: dict[str, str] = {}
    for card, row in zip(catalog["cards"], details, strict=True):
        if card["id"] != row["id"]:
            raise SystemExit("catalog and details are not in the same order")
        if card["printingOf"] is None:
            root_of.setdefault(row["parentId"], card["id"])
    by_id = {row["id"]: row for row in details}
    for card in catalog["cards"]:
        if (
            card["printingOf"] is not None
            and root_of.get(by_id[card["id"]]["parentId"]) != card["printingOf"]
        ):
            raise SystemExit(
                f"representative of {card['id']} does not follow the parent rule"
            )

    sample = old_ids[:: max(1, len(old_ids) // max(1, args.self_check))]
    rows = snapshot_rows(
        args.snapshot / "source.jsonl",
        {card_id.split(":")[0] for card_id in [*added, *sample]},
    )
    mismatched = []
    compared = 0
    for card_id in sample:
        printing, surface = card_id.split(":")
        if card_id not in references or printing not in rows:
            continue
        compared += 1
        rebuilt = detail(
            rows[printing],
            int(surface),
            references[card_id],
            names[card_id],
            args.format,
        )
        stored = by_id[card_id]
        # Image URLs carry a timestamp that changes when Scryfall rescans a card; everything else must agree.
        differing = sorted(
            key
            for key in set(rebuilt) | set(stored)
            if without_image(rebuilt).get(key) != without_image(stored).get(key)
        )
        if differing:
            mismatched.append((card_id, differing))

    new_cards, new_details = [], []
    for card_id in added:
        printing, surface = card_id.split(":")
        reference = references[card_id]
        root = root_of.setdefault(reference["parent_id"], card_id)
        new_cards.append(
            {
                "art": reference["image_url"],
                "id": card_id,
                "name": names[card_id],
                "printingOf": None if root == card_id else root,
            }
        )
        new_details.append(
            detail(rows[printing], int(surface), reference, names[card_id], args.format)
        )

    report = {
        "format": args.format,
        "snapshotDate": snapshot_date,
        "existing": len(old_ids),
        "added": len(added),
        "addedNewNames": sorted(
            {card["name"] for card in new_cards if card["printingOf"] is None}
        ),
        "addedCards": [
            f"{card['name']} ({detail_row['pageUrl'].split('/card/')[1].split('?')[0]})"
            for card, detail_row in zip(new_cards, new_details, strict=True)
        ],
        "keptThoughNoLongerSelected": len(retired),
        # Existing rows are never rewritten, so text, artist or ban changes made at Scryfall since the
        # last build show up here. A few are expected; many would mean the detail recipe has drifted.
        "existingRowsThatDifferFromScryfallNow": {
            "compared": compared,
            "differing": len(mismatched),
            "byField": {
                key: sum(key in fields for _, fields in mismatched)
                for key in sorted({k for _, f in mismatched for k in f})
            },
            "examples": mismatched[:5],
        },
    }
    drifted = compared > 0 and len(mismatched) > compared * 0.01
    if args.dry_run or drifted:
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 1 if drifted else 0

    sys.path.insert(0, str(args.upstream))
    import numpy as np
    import onnxruntime
    from cardvision.bank import build, release
    from cardvision.core import bank as bank_api
    from cardvision.core.catalog import parse_catalog

    out: Path = args.output
    out.mkdir(parents=True, exist_ok=False)
    # Models, licence texts and anything else the updater does not rewrite are carried over unchanged.
    rewritten = {
        "bank.json",
        "bank.identity-groups.json",
        "catalog.json",
        "card-details.json",
        "preparation.json",
        "release.json",
    }
    for source in args.current.iterdir():
        if source.is_file() and source.name not in rewritten:
            shutil.copyfile(source, out / source.name)

    # Embed only the added cards. Their images sit in a working folder that is deleted after the build.
    session = onnxruntime.InferenceSession(
        str(out / "recognizer.onnx"), providers=["CPUExecutionProvider"]
    )
    base = load(args.current / "bank.json")
    art_dir = args.art_cache or out / ".art"
    art_dir.mkdir(parents=True, exist_ok=True)
    for card in new_cards:
        target = art_dir / (hashlib.sha256(card["id"].encode()).hexdigest() + ".image")
        if not target.exists():
            target.write_bytes(build.read_art(card["art"]))
            time.sleep(0.12)  # Scryfall asks for at most 10 requests a second
    local_cards = [
        {**card, "art": hashlib.sha256(card["id"].encode()).hexdigest() + ".image"}
        for card in new_cards
    ]
    work_catalog = parse_catalog(
        {**catalog, "cards": [*catalog["cards"], *local_cards]}
    )
    result = build.build_bank(work_catalog, art_dir, session, base=base)
    shipped_catalog = {
        **catalog,
        "cards": [*catalog["cards"], *({**card, "art": None} for card in new_cards)],
    }
    (out / "catalog.json").write_bytes(compact(shipped_catalog))
    build.write_bank(result.bank, parse_catalog(shipped_catalog), out / "bank.json")
    if args.art_cache is None:
        shutil.rmtree(art_dir)
    (out / "card-details.json").write_bytes(compact([*details, *new_details]))
    (out / "preparation.json").write_text(
        json.dumps(
            {"format": args.format, "catalogDate": snapshot_date}, separators=(",", ":")
        ),
        encoding="utf-8",
    )

    # Release document: same settings, new seals.
    document = load(args.current / "release.json")
    if (
        release.release_id(document) != document["id"]
        or compact(document) != (args.current / "release.json").read_bytes()
    ):
        raise SystemExit("the current release document is not in the expected form")
    new_bank = load(out / "bank.json")
    for block, name in (
        (document["bank"], "bank.json"),
        (document["catalog"], "catalog.json"),
        (document["identity"]["groups"], "bank.identity-groups.json"),
    ):
        block["bytes"] = (out / name).stat().st_size
        block["sha256"] = sha256(out / name)
    document["bank"].update(
        cardCount=new_bank["cardCount"],
        entryCount=new_bank["entryCount"],
        version=new_bank["version"],
    )
    document["catalog"]["cardCount"] = len(shipped_catalog["cards"])
    document["identity"]["groups"]["version"] = new_bank["version"]
    document["id"] = release.release_id(document)
    (out / "release.json").write_bytes(compact(document))

    # Checks: nothing existing changed, counts add up, upstream accepts the release.
    old_entries, new_entries = base["entries"], new_bank["entries"]
    new_catalog = load(out / "catalog.json")
    new_detail_rows = load(out / "card-details.json")
    checks = {
        "existingVectorsIdentical": new_entries[: len(old_entries)] == old_entries,
        "existingCatalogRowsIdentical": new_catalog["cards"][: len(old_ids)]
        == catalog["cards"],
        "existingDetailsIdentical": new_detail_rows[: len(details)] == details,
        "existingBytesArePrefix": all(
            (out / name)
            .read_bytes()
            .startswith((args.current / name).read_bytes()[:-3])
            for name in ("card-details.json",)
        ),
        "modelsIdentical": all(
            sha256(out / name) == sha256(args.current / name)
            for name in ("detector.onnx", "recognizer.onnx")
        ),
        "countsAgree": len(new_entries)
        == len(new_catalog["cards"])
        == len(new_detail_rows)
        == len(old_ids) + len(added),
        "sameOrderEverywhere": [e["cardId"] for e in new_entries]
        == [c["id"] for c in new_catalog["cards"]]
        == [d["id"] for d in new_detail_rows],
        "newVectorsUnitLength": bool(
            np.allclose(
                np.linalg.norm(
                    bank_api.load_bank(out / "bank.json")[1][len(old_entries) :], axis=1
                ),
                1,
                atol=1e-2,
            )
        )
        if added
        else True,
        "releaseErrors": release.release_errors(load(out / "release.json"), out),
    }
    report["checks"] = checks
    report["releaseId"] = load(out / "release.json")["id"]
    print(json.dumps(report, indent=2, ensure_ascii=False))
    ok = (
        all(value is True for key, value in checks.items() if key != "releaseErrors")
        and not checks["releaseErrors"]
    )
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
