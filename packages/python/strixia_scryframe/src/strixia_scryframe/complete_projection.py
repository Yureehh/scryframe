"""Project a frozen complete inventory into pinned CardVision catalog semantics."""

import argparse
import hashlib
import shutil
import tempfile
from pathlib import Path

from strixia_scryframe.catalog import (
    CatalogError,
    Json,
    _json_bytes,
    _load,
    _object,
    _text,
)


def _list(value: Json, label: str) -> list[Json]:
    if not isinstance(value, list):
        raise CatalogError(f"{label} must be a list")
    return value


def export_projection(inventory: Path, output: Path) -> dict[str, Json]:
    """Write fresh metadata only; group references explicitly, never by card name."""
    raw = (inventory / "manifest.json").read_bytes()
    manifest = _object(_load(raw.decode()), "inventory manifest")
    hashes = _object(manifest.get("files"), "inventory hashes")
    count = manifest.get("references")
    if (
        manifest.get("metadata_complete") is not True
        or type(count) is not int
        or not 1 <= count <= 61000
    ):
        raise CatalogError("complete inventory reference count is invalid")
    for name in ("identities.jsonl", "references.jsonl"):
        path = inventory / name
        if path.stat().st_size > 256 * 1024**2:
            raise CatalogError("inventory metadata exceeds 256 MiB")
        if hashlib.sha256(path.read_bytes()).hexdigest() != hashes.get(name):
            raise CatalogError("inventory hash mismatch")
    parents: dict[str, dict[str, Json]] = {}
    printing_parent: dict[str, str] = {}
    face_names: dict[tuple[str, int], str] = {}
    with (inventory / "identities.jsonl").open() as stream:
        for line in stream:
            row = _object(_load(line), "parent identity")
            parent = _text(row, "id")
            parent_name = _text(row, "name")
            assert parent is not None and parent_name is not None
            if parent in parents:
                raise CatalogError("duplicate parent identity")
            parents[parent] = {
                key: row.get(key)
                for key in (
                    "id",
                    "name",
                    "kind",
                    "layout",
                    "formats",
                    "legalities",
                    "related_from",
                )
            }
            for value in _list(row.get("printings"), "printings"):
                printing = _object(value, "printing")
                pid = _text(printing, "id")
                assert pid is not None
                if pid in printing_parent:
                    raise CatalogError("duplicate printing association")
                printing_parent[pid] = parent
                for value in _list(printing.get("surfaces"), "surfaces"):
                    surface = _object(value, "surface")
                    index = surface.get("index")
                    if type(index) is not int or index < 0:
                        raise CatalogError("invalid physical surface")
                    components = _list(surface.get("logical_faces"), "logical faces")
                    observed_name = parent_name
                    if len(components) == 1:
                        observed_name = (
                            _text(_object(components[0], "logical face"), "name")
                            or name
                        )
                    face_names[(pid, index)] = observed_name
    references: list[dict[str, Json]] = []
    with (inventory / "references.jsonl").open() as stream:
        for line in stream:
            references.append(_object(_load(line), "reference"))
            if len(references) > 61000:
                raise CatalogError("reference count exceeds bound")
    references.sort(key=lambda r: (str(r.get("printing_id")), str(r.get("surface"))))
    if len(references) != count:
        raise CatalogError("reference count mismatch")
    roots: dict[str, str] = {}
    cards: list[Json] = []
    bindings: list[Json] = []
    seen: set[str] = set()
    card_ids: set[str] = set()
    for row in references:
        rid = _text(row, "id")
        pid = _text(row, "printing_id")
        parent = _text(row, "parent_id")
        index = row.get("surface")
        assert rid is not None and pid is not None and parent is not None
        if (
            len(rid) != 64
            or any(c not in "0123456789abcdef" for c in rid)
            or rid in seen
            or parent not in parents
            or printing_parent.get(pid) != parent
            or type(index) is not int
            or (pid, index) not in face_names
        ):
            raise CatalogError("reference identity or physical surface mismatch")
        for alias in _list(row.get("printing_ids"), "printing aliases"):
            if (
                not isinstance(alias, str)
                or printing_parent.get(alias) != parent
                or (alias, index) not in face_names
            ):
                raise CatalogError(
                    "printing alias belongs to a different identity/surface"
                )
        seen.add(rid)
        card_id = f"{pid}:{index}"
        if card_id in card_ids or len(card_id) > 64:
            raise CatalogError("duplicate or oversized CardVision ID")
        card_ids.add(card_id)
        root = roots.setdefault(parent, card_id)
        card: dict[str, Json] = {
            "id": card_id,
            "name": face_names[(pid, index)],
            "printingOf": None if root == card_id else root,
            "art": "images/" + rid + ".image",
        }
        if parents[parent].get("kind") == "token":
            card["token"] = True
        cards.append(card)
        binding: dict[str, Json] = {
            key: row.get(key)
            for key in (
                "parent_id",
                "printing_id",
                "printing_ids",
                "surface",
            )
        }
        binding.update(id=card_id, reference_id=rid)
        bindings.append(binding)

    payloads = {
        "cardvision.json": _json_bytes(
            {"game": "magic", "locale": "en", "identity": "printing", "cards": cards}
        ),
        "identity-bindings.json": _json_bytes(
            {"schema": "scryframe-reference-bindings-v1", "references": bindings}
        ),
        "parents.jsonl": b"".join(_json_bytes(parents[k]) for k in sorted(parents)),
    }
    report: dict[str, Json] = {
        "schema": "scryframe-complete-projection-v1",
        "inventory_sha256": hashlib.sha256(raw).hexdigest(),
        "references": len(cards),
        "represented_parents": len(roots),
        "source_parents": len(parents),
        "grouping": "explicit parent identity; observed surface retained",
        "files": {
            name: hashlib.sha256(data).hexdigest() for name, data in payloads.items()
        },
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix=".scryframe-projection-", dir=output.parent))
    published = False
    try:
        for name, data in payloads.items():
            with (stage / name).open("xb") as stream:
                stream.write(data)
        with (stage / "projection.json").open("xb") as stream:
            stream.write(_json_bytes(report))
        output.symlink_to(stage.name, target_is_directory=True)
        published = True
    finally:
        if not published:
            shutil.rmtree(stage)
    return report


def main() -> None:
    """Export local metadata without images, network or a CardVision dependency."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inventory", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    report = export_projection(args.inventory, args.output)
    print(_json_bytes(report).decode(), end="")


if __name__ == "__main__":
    main()
