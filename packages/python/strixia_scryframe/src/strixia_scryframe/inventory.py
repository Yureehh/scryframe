"""Freeze a metadata-only reference inventory from a local Scryfall JSONL."""

import argparse
import hashlib
import shutil
import tempfile
from collections.abc import Iterator
from pathlib import Path

from strixia_scryframe.catalog import (
    CatalogError,
    Json,
    _json_bytes,
    _load,
    _object,
    _url,
    _uuid,
)

VISUAL_FIELDS = (
    "layout",
    "frame",
    "frame_effects",
    "border_color",
    "full_art",
    "textless",
    "flavor_name",
    "watermark",
    "security_stamp",
    "printed_name",
    "printed_text",
    "flavor_text",
    "promo_types",
)
INVENTORY_FORMATS = (
    "modern",
    "standard",
    "pioneer",
    "pauper",
    "legacy",
    "vintage",
    "commander",
    "historic",
    "premodern",
    "duel",
)
RECIPE: dict[str, Json] = {
    "schema": "scryframe-modern-inventory-v1",
    "language": "en",
    "games": ["paper"],
    "modern": ["legal", "banned"],
    "visual_fields": list(VISUAL_FIELDS),
    "missing_illustration": "printing_id",
    "reversible_parent": "shared nonmissing face Oracle ID, otherwise printing fallback",
    "token_scope": "all_parts token relations",
    "grouping": "conservative metadata candidates; pixel equivalence not verified",
    "printing_marks": "set/collector number ignored for visual grouping; all aliases retained",
    "format_membership": "union across printings; per-printing legality retained",
    "image_preference": ["normal", "large", "png"],
    "publication_authorized": False,
}


def _rows(source: Path, digests: list[str]) -> Iterator[dict[str, Json]]:
    digest = hashlib.sha256()
    with source.open("rb") as stream:
        while raw := stream.readline(1024 * 1024 + 1):
            if len(raw) > 1024 * 1024:
                raise CatalogError("bulk JSONL line exceeds 1 MiB")
            digest.update(raw)
            try:
                yield _object(_load(raw.decode("utf-8")), "bulk row")
            except (UnicodeError, ValueError) as exc:
                raise CatalogError(f"invalid bulk row: {exc}") from exc
    value = digest.hexdigest()
    if digests and value != digests[0]:
        raise CatalogError("bulk source changed during inventory")
    digests.append(value)


def _identity(card: dict[str, Json]) -> str:
    oracle = _uuid(card, "oracle_id", optional=True)
    # Reversible promotional printings can repeat one Oracle card on both sides
    # while omitting the root Oracle ID. Never infer this association from names.
    faces = card.get("card_faces")
    if (
        oracle is None
        and card.get("layout") == "reversible_card"
        and isinstance(faces, list)
    ):
        face_ids = {
            _uuid(_object(face, "face"), "oracle_id", optional=True) for face in faces
        }
        if len(face_ids) == 1 and None not in face_ids:
            oracle = next(iter(face_ids))
    printing = _uuid(card, "id")
    return "oracle:" + oracle if oracle else "printing:" + str(printing)


def _english_printing(card: dict[str, Json], allowed_games: tuple[str, ...]) -> bool:
    games = card.get("games", [])
    return (
        card.get("lang") == "en"
        and isinstance(games, list)
        and any(game in games for game in allowed_games)
    )


def _formats(card: dict[str, Json]) -> list[str]:
    legalities = _object(card.get("legalities", {}), "legalities")
    return sorted(
        k for k, v in legalities.items() if v in ("legal", "banned", "restricted")
    )


def _parts(card: dict[str, Json]) -> list[dict[str, Json]]:
    parts = card.get("all_parts", [])
    if not isinstance(parts, list):
        raise CatalogError("all_parts must be a list")
    return [_object(part, "part") for part in parts]


def _surfaces(card: dict[str, Json]) -> list[dict[str, Json]]:
    faces = card.get("card_faces", [])
    if not isinstance(faces, list):
        raise CatalogError("card_faces must be a list")
    logical: list[Json] = [_object(face, "face") for face in faces]
    if card.get("layout") not in (
        "transform",
        "modal_dfc",
        "double_faced_token",
        "reversible_card",
        "art_series",
    ):
        return [{"surface": 0, "logical_faces": logical, "source": card}]
    if logical:
        return [
            {"surface": i, "logical_faces": [face], "source": face}
            for i, face in enumerate(logical)
        ]
    return [{"surface": 0, "logical_faces": [], "source": card}]


def _image(source: dict[str, Json]) -> str | None:
    images = _object(source.get("image_uris") or {}, "image_uris")
    for key in ("normal", "large", "png"):
        value = images.get(key)
        if isinstance(value, str):
            return _url(value)
    return None


def _rank(card: dict[str, Json]) -> tuple[bool, bool, bool, bool, str, str]:
    return (
        bool(card.get("promo")),
        bool(card.get("full_art")),
        bool(card.get("textless")),
        bool(card.get("frame_effects")),
        str(card.get("released_at", "")),
        str(card["id"]),
    )


def freeze_inventory(
    source: Path, output: Path, *, format_name: str = "modern"
) -> dict[str, Json]:
    """Publish a fresh hashed generation; read metadata only, never image pixels."""
    if format_name not in INVENTORY_FORMATS:
        raise CatalogError("invalid inventory format")
    allowed_games = ("paper", "arena") if format_name == "historic" else ("paper",)
    recipe = RECIPE
    if format_name != "modern":
        recipe = {key: value for key, value in RECIPE.items() if key != "modern"}
        recipe.update(
            schema="scryframe-format-inventory-v1",
            format=format_name,
            statuses=["legal", "banned", "restricted"],
            games=list(allowed_games),
        )
    digests: list[str] = []
    selected: set[str] = set()
    # Relation IDs may point to a non-English printing; resolve them before selecting
    # English references by identity. Names never serve as keys.
    targets: dict[str, set[str]] = {}
    target_components: dict[str, str] = {}
    parent_formats: dict[str, set[str]] = {}
    for card in _rows(source, digests):
        if not _english_printing(card, allowed_games) or format_name not in _formats(
            card
        ):
            continue
        parent = _identity(card)
        selected.add(parent)
        parent_formats.setdefault(parent, set()).update(_formats(card))
        for part in _parts(card):
            component = part.get("component")
            if component not in ("token", "meld_part", "meld_result"):
                continue
            target = _uuid(part, "id")
            assert target is not None
            targets.setdefault(target, set()).add(parent)
            target_components[target] = str(component)
    related: dict[str, set[str]] = {}
    kinds: dict[str, str] = {}
    resolved: set[str] = set()
    for card in _rows(source, digests):
        printing = str(card.get("id"))
        if printing not in targets:
            continue
        resolved.add(printing)
        line = str(card.get("type_line", ""))
        component = target_components[printing]
        if component == "token" and ("Token" not in line or "Emblem" in line):
            continue
        parent = _identity(card)
        selected.add(parent)
        related.setdefault(parent, set()).update(targets[printing])
        kinds[parent] = "token" if component == "token" else "card"
    identities: dict[str, dict[str, Json]] = {}
    identity_printings: dict[str, str] = {}
    groups: dict[str, dict[str, Json]] = {}
    ranks: dict[str, tuple[bool, bool, bool, bool, str, str]] = {}
    deficits: list[dict[str, Json]] = []
    seen: set[str] = set()
    for card in _rows(source, digests):
        if not _english_printing(card, allowed_games):
            continue
        parent = _identity(card)
        if parent not in selected:
            continue
        printing = str(card["id"])
        if printing in seen:
            raise CatalogError(f"duplicate printing: {printing}")
        seen.add(printing)
        identity = identities.setdefault(
            parent,
            {
                "id": parent,
                "name": card.get("name"),
                "layout": card.get("layout"),
                "kind": kinds.get(parent, "card"),
                "legalities": card.get("legalities", {}),
                "formats": list[Json](sorted(parent_formats.get(parent, set()))),
                "related_from": list[Json](sorted(related.get(parent, set()))),
                "printings": [],
            },
        )
        if parent not in parent_formats:
            identity["formats"] = list[Json](
                sorted(
                    {
                        f
                        for generator in related.get(parent, set())
                        for f in parent_formats.get(generator, set())
                    }
                )
            )
        printings = identity["printings"]
        assert isinstance(printings, list)
        surfaces: list[Json] = []
        for surface in _surfaces(card):
            face = _object(surface["source"], "surface source")
            surface_index = surface["surface"]
            logical = surface["logical_faces"]
            surfaces.append({"index": surface_index, "logical_faces": logical})
            image = _image(face)
            if image is None:
                deficits.append(
                    {
                        "id": parent,
                        "printing_id": printing,
                        "surface": surface_index,
                        "reason": "missing_image",
                    }
                )
                continue
            illustration = face.get("illustration_id") or card.get("illustration_id")
            visual: dict[str, Json] = {k: card.get(k) for k in VISUAL_FIELDS}
            # A face's own flavor name/watermark may differ from its parent's.
            visual["face_flavor_name"] = face.get("flavor_name")
            visual["face_watermark"] = face.get("watermark")
            for field in ("flavor_text", "printed_name", "printed_text"):
                visual["face_" + field] = face.get(field)
            for field in ("frame_effects", "promo_types"):
                values = visual[field]
                if isinstance(values, list):
                    visual[field] = list[Json](sorted(str(v) for v in values))
            signature: dict[str, Json] = {
                "id": parent,
                "surface": surface_index,
                "art": illustration or printing,
                "presentation": visual,
            }
            key = hashlib.sha256(_json_bytes(signature)).hexdigest()
            rank = _rank(card)
            if key not in groups:
                groups[key] = {
                    "id": key,
                    "parent_id": parent,
                    "surface": surface_index,
                    "signature": signature,
                    "printing_ids": [],
                }
            group = groups[key]
            aliases = group["printing_ids"]
            assert isinstance(aliases, list)
            aliases.append(printing)
            if key not in ranks or rank < ranks[key]:
                ranks[key] = rank
                group.update(
                    {
                        "printing_id": printing,
                        "image_url": image,
                        "image_status": card.get("image_status"),
                        "artist": face.get("artist"),
                        "scryfall_uri": card.get("scryfall_uri"),
                    }
                )
        printings.append(
            {
                k: card.get(k)
                for k in (
                    "id",
                    "name",
                    "set",
                    "collector_number",
                    "lang",
                    "released_at",
                    "image_status",
                    "image_updated_at",
                    "scryfall_uri",
                    "all_parts",
                    "legalities",
                    "mana_cost",
                    "type_line",
                    "oracle_text",
                    "artist",
                )
            }
            | {"surfaces": surfaces}
        )
        if parent not in identity_printings or printing < identity_printings[parent]:
            identity_printings[parent] = printing
            metadata = card
            raw_faces = card.get("card_faces")
            if (
                card.get("layout") == "reversible_card"
                and not card.get("oracle_id")
                and parent.startswith("oracle:")
                and isinstance(raw_faces, list)
            ):
                metadata = _object(raw_faces[0], "face")
            identity.update(
                {
                    "name": metadata.get("name"),
                    "layout": metadata.get("layout"),
                    "legalities": card.get("legalities", {}),
                }
            )
    for parent in sorted(selected - identities.keys()):
        reason = (
            "missing_english_supported_printing"
            if format_name == "historic"
            else "missing_english_paper_printing"
        )
        deficits.append({"id": parent, "reason": reason})
    for target in sorted(targets.keys() - resolved):
        deficits.append({"printing_id": target, "reason": "unresolved_relation"})
    for identity in identities.values():
        values = identity["printings"]
        assert isinstance(values, list)
        values.sort(key=lambda p: str(_object(p, "printing")["id"]))
    for group in groups.values():
        aliases = group["printing_ids"]
        assert isinstance(aliases, list)
        aliases.sort(key=str)
    payloads: dict[str, Iterator[dict[str, Json]]] = {
        "identities.jsonl": (identities[k] for k in sorted(identities)),
        "references.jsonl": (groups[k] for k in sorted(groups)),
        "deficits.jsonl": iter(sorted(deficits, key=_json_bytes)),
    }
    files: dict[str, Json] = {}
    report: dict[str, Json] = {
        "recipe": recipe,
        "recipe_sha256": hashlib.sha256(_json_bytes(recipe)).hexdigest(),
        "source_sha256": digests[0],
        "identities": len(identities),
        "printings": len(seen),
        "references": len(groups),
        "deficits": len(deficits),
        "banned_" + format_name: sum(
            _object(i["legalities"], "legalities").get(format_name) == "banned"
            for i in identities.values()
        ),
        "tokens": sum(i["kind"] == "token" for i in identities.values()),
        "metadata_complete": not deficits,
        "grouping_review_required": True,
        "implementation_sha256": hashlib.sha256(
            Path(__file__).read_bytes()
        ).hexdigest(),
        "acquisition": {
            "approved": False,
            "image_bytes": 8 * 1024**3,
            "per_image_bytes": 3 * 1024**2,
            "reference_limit": 60000,
            "temporary_bytes": 16 * 1024**3,
            "free_reserve_bytes": 8 * 1024**3,
            "cumulative_seconds": 86400,
        },
        "files": files,
    }
    if format_name != "modern":
        report["acquisition"] = {"approved": False, "budget_required": True}
    output.parent.mkdir(parents=True, exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix=".scryframe-inventory-", dir=output.parent))
    published = False
    try:
        for name, rows in payloads.items():
            digest = hashlib.sha256()
            with (stage / name).open("xb") as stream:
                for row in rows:
                    data = _json_bytes(row)
                    stream.write(data)
                    digest.update(data)
            files[name] = digest.hexdigest()
        with (stage / "manifest.json").open("xb") as stream:
            stream.write(_json_bytes(report))
        output.symlink_to(stage.name, target_is_directory=True)
        published = True
    finally:
        if not published:
            shutil.rmtree(stage)
    return report


def main() -> None:
    """Run a local metadata inventory without network access or image decoding."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--format", choices=INVENTORY_FORMATS, default="modern")
    args = parser.parse_args()
    report = freeze_inventory(args.source, args.output, format_name=args.format)
    print(_json_bytes(report).decode(), end="")


if __name__ == "__main__":
    main()
