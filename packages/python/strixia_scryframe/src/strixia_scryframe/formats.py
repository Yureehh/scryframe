"""Freeze supported format pools from the verified complete catalog projection."""

import argparse
import hashlib
from pathlib import Path

from strixia_scryframe.catalog import CatalogError, Json, _json_bytes, _load, _object
from strixia_scryframe.inventory import INVENTORY_FORMATS

FORMATS = ("modern", "standard", "pioneer")


def freeze_format_pools(
    projection: Path, output: Path, *, formats: tuple[str, ...] = FORMATS
) -> dict[str, Json]:
    """Bind exact reference IDs to format metadata without images or model changes."""
    if (
        not formats
        or len(set(formats)) != len(formats)
        or any(value not in (*FORMATS, *INVENTORY_FORMATS) for value in formats)
    ):
        raise CatalogError("invalid selected formats")
    manifest = _object(
        _load((projection / "projection.json").read_text()), "projection"
    )
    hashes = _object(manifest.get("files"), "projection hashes")
    documents: dict[str, bytes] = {}
    for name in ("parents.jsonl", "identity-bindings.json", "cardvision.json"):
        path = projection / name
        if path.stat().st_size > 256 * 1024**2:
            raise CatalogError("projection exceeds metadata limit")
        data = path.read_bytes()
        if hashlib.sha256(data).hexdigest() != hashes.get(name):
            raise CatalogError("projection hash mismatch")
        documents[name] = data
    parents: dict[str, dict[str, Json]] = {}
    parent_formats: dict[str, set[str]] = {}
    for line in documents["parents.jsonl"].decode().splitlines():
        parent = _object(_load(line), "parent")
        pid, memberships = parent.get("id"), parent.get("formats")
        if (
            not isinstance(pid, str)
            or pid in parents
            or not isinstance(memberships, list)
            or not all(isinstance(f, str) for f in memberships)
            or parent.get("kind") not in ("card", "token")
        ):
            raise CatalogError("invalid or duplicate format parent")
        parents[pid] = parent
        parent_formats[pid] = {str(f) for f in memberships}
    bindings = _object(_load(documents["identity-bindings.json"].decode()), "bindings")
    rows = bindings.get("references")
    catalog = _object(_load(documents["cardvision.json"].decode()), "catalog")
    cards = catalog.get("cards")
    if (
        not isinstance(rows, list)
        or not isinstance(cards, list)
        or not 1 <= len(rows) <= 85000
    ):
        raise CatalogError("invalid format reference count")
    catalog_ids = [_object(card, "card").get("id") for card in cards]
    if not all(isinstance(cid, str) for cid in catalog_ids) or len(
        set(catalog_ids)
    ) != len(cards):
        raise CatalogError("invalid catalog IDs")
    seen: set[str] = set()
    members: dict[str, list[Json]] = {format: [] for format in formats}
    represented: dict[str, set[str]] = {format: set() for format in formats}
    for value in rows:
        row = _object(value, "reference binding")
        cid, pid = row.get("id"), row.get("parent_id")
        if (
            not isinstance(cid, str)
            or cid in seen
            or not isinstance(pid, str)
            or pid not in parents
        ):
            raise CatalogError("invalid or duplicate format binding")
        seen.add(cid)
        for format in formats:
            if format in parent_formats[pid]:
                members[format].append(cid)
                represented[format].add(pid)
    if seen != set(catalog_ids) or len(rows) != manifest.get("references"):
        raise CatalogError("format pool/catalog coverage mismatch")
    pools: dict[str, Json] = {}
    for format in formats:
        if not members[format]:
            raise CatalogError(f"empty supported pool: {format}")
        pools[format] = {
            "ids": sorted(members[format], key=str),
            "references": len(members[format]),
            "cards": sum(parents[pid]["kind"] == "card" for pid in represented[format]),
            "tokens": sum(
                parents[pid]["kind"] == "token" for pid in represented[format]
            ),
            "banned_parents": list[Json](
                sorted(
                    pid
                    for pid in represented[format]
                    if _object(parents[pid].get("legalities"), "legalities").get(format)
                    == "banned"
                )
            ),
        }
        restricted = sorted(
            pid
            for pid in represented[format]
            if _object(parents[pid].get("legalities"), "legalities").get(format)
            == "restricted"
        )
        if restricted:
            _object(pools[format], "pool")["restricted_parents"] = list[Json](
                restricted
            )
    report: dict[str, Json] = {
        "schema": "scryframe-format-pools-v1",
        "projection_sha256": hashlib.sha256(
            (projection / "projection.json").read_bytes()
        ).hexdigest(),
        "catalog_sha256": hashes["cardvision.json"],
        "bindings_sha256": hashes["identity-bindings.json"],
        "policy": "parent formats include legal/banned; tokens inherit generating parents",
        "pools": pools,
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    with output.open("xb") as stream:
        stream.write(_json_bytes(report))
    return report


def main() -> None:
    """Export immutable, metadata-only format pools from a verified projection."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("projection", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument(
        "--format",
        action="append",
        choices=tuple(dict.fromkeys((*FORMATS, *INVENTORY_FORMATS))),
    )
    args = parser.parse_args()
    try:
        result = freeze_format_pools(
            args.projection, args.output, formats=tuple(args.format or FORMATS)
        )
    except (CatalogError, OSError) as exc:
        parser.exit(1, f"format export failed: {exc}\n")
    print(
        _json_bytes({"schema": result["schema"], "output": str(args.output)}).decode(),
        end="",
    )


if __name__ == "__main__":
    main()
