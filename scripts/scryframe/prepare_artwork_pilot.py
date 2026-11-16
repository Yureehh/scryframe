"""Freeze a private artwork-reference experiment from existing English metadata."""

import argparse
import hashlib
import json
from pathlib import Path
from typing import Any
from urllib.parse import urlsplit

SEED = "scryframe-artwork-500-v1"


def sha256(path: Path) -> str:
    """Hash metadata without loading the bulk snapshot into memory."""
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def prepare(inventory: Path, source: Path, names: list[str]) -> dict[str, Any]:
    """Select targets plus a seeded sample; never acquire image bytes."""
    identities: dict[str, str] = {}
    with inventory.open() as stream:
        for line in stream:
            row = json.loads(line)
            if (
                row["kind"] == "card"
                and "modern" in row["formats"]
                and row["layout"] in {"normal", "adventure"}
            ):
                identities[row["id"]] = row["name"]
    wanted = {name.casefold() for name in names}
    targets = {key for key, name in identities.items() if name.casefold() in wanted}
    unresolved = sorted(wanted - {identities[key].casefold() for key in targets})
    if len(targets) > 500 or len(identities) < 500:
        raise ValueError("insufficient identities or too many targets")
    ranked = sorted(
        identities,
        key=lambda key: (hashlib.sha256(f"{SEED}:{key}".encode()).hexdigest(), key),
    )
    selected = set(targets)
    for key in ranked:
        if len(selected) == 500:
            break
        selected.add(key)
    best: dict[str, tuple[tuple[bool, bool, bool, str, str], dict[str, Any]]] = {}
    with source.open() as stream:
        for line in stream:
            card = json.loads(line)
            parent = "oracle:" + str(card.get("oracle_id", ""))
            if parent not in selected or card.get("lang") != "en":
                continue
            url = card.get("image_uris", {}).get("art_crop")
            if not isinstance(url, str):
                continue
            parsed = urlsplit(url)
            if (
                parsed.scheme != "https"
                or parsed.netloc != "cards.scryfall.io"
                or parsed.username
                or parsed.password
            ):
                continue
            rank = (
                card.get("border_color") != "black",
                bool(card.get("promo")),
                bool(card.get("full_art")),
                card["released_at"],
                card["id"],
            )
            reference = {
                "parent_id": parent,
                "name": identities[parent],
                "printing_id": card["id"],
                "face": 0,
                "illustration_id": card.get("illustration_id"),
                "image_url": url,
                "lang": "en",
                "layout": card["layout"],
                "artist": card.get("artist"),
                "scryfall_uri": card["scryfall_uri"],
                "image_updated_at": card.get("image_updated_at"),
                "selection": "target" if parent in targets else "seeded",
            }
            if parent not in best or rank < best[parent][0]:
                best[parent] = (rank, reference)
    return {
        "schema_version": 1,
        "seed": SEED,
        "inventory_sha256": sha256(inventory),
        "source_sha256": sha256(source),
        "targets": sorted(names),
        "unresolved_targets": unresolved,
        "deficits": sorted(selected - best.keys()),
        "references": [best[key][1] for key in sorted(best)],
        "acquisition_approved": False,
        "limits": {
            "references": 500,
            "image_bytes": 128 * 1024 * 1024,
            "per_image_bytes": 3 * 1024 * 1024,
            "free_reserve_bytes": 2 * 1024 * 1024 * 1024,
        },
    }


def main() -> None:
    """Write an exclusive metadata-only proposal outside the repository."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inventory", type=Path, required=True)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--names", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    repo = Path(__file__).resolve().parents[2]
    output = args.output.parent.resolve() / args.output.name
    if output.resolve().is_relative_to(repo):
        raise ValueError("artwork proposal must remain outside Git")
    names = json.loads(args.names.read_text())
    if not isinstance(names, list) or not all(isinstance(n, str) for n in names):
        raise ValueError("names must be a JSON string list")
    report = prepare(args.inventory, args.source, names)
    with output.open("x") as stream:
        json.dump(report, stream, indent=2, sort_keys=True)
        stream.write("\n")
    print(
        json.dumps(
            {
                "references": len(report["references"]),
                "deficits": report["deficits"],
                "unresolved_targets": report["unresolved_targets"],
            }
        )
    )


if __name__ == "__main__":
    main()
