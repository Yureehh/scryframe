"""Normalize local Scryfall JSONL into versioned metadata and a catalog projection."""

import hashlib
import json
import math
import shutil
import tempfile
from importlib.metadata import version
from pathlib import Path
from typing import cast
from urllib.parse import urlsplit
from uuid import UUID

type Json = None | bool | int | float | str | list[Json] | dict[str, Json]


class CatalogError(ValueError):
    """An input cannot produce a valid reproducible catalog."""


def _json_bytes(value: Json) -> bytes:
    return (
        json.dumps(
            value,
            sort_keys=True,
            separators=(",", ":"),
            ensure_ascii=False,
            allow_nan=False,
        )
        + "\n"
    ).encode("utf-8")


def _pairs(pairs: list[tuple[str, Json]]) -> dict[str, Json]:
    result: dict[str, Json] = {}
    for key, value in pairs:
        if key in result:
            raise CatalogError(f"duplicate JSON key: {key}")
        result[key] = value
    return result


def _constant(value: str) -> None:
    raise CatalogError(f"nonfinite JSON number: {value}")


def _float(value: str) -> float:
    number = float(value)
    if not math.isfinite(number):
        raise CatalogError("nonfinite JSON number")
    return number


def _load(text: str) -> Json:
    return cast(
        Json,
        json.loads(
            text, object_pairs_hook=_pairs, parse_constant=_constant, parse_float=_float
        ),
    )


def _object(value: Json, label: str) -> dict[str, Json]:
    if not isinstance(value, dict):
        raise CatalogError(f"{label} must be an object")
    return value


def _text(
    obj: dict[str, Json], key: str, *, optional: bool = False, allow_empty: bool = False
) -> str | None:
    value = obj.get(key)
    if optional and value is None:
        return None
    if not isinstance(value, str) or (not allow_empty and not value.strip()):
        raise CatalogError(f"{key} must be a nonempty string")
    return value


def _uuid(obj: dict[str, Json], key: str, *, optional: bool = False) -> str | None:
    value = _text(obj, key, optional=optional)
    if value is None:
        return None
    try:
        if str(UUID(value)) != value:
            raise ValueError("not canonical")
    except ValueError as exc:
        raise CatalogError(f"{key} must be a canonical UUID") from exc
    return value


def _url(value: str) -> str:
    parsed = urlsplit(value)
    if (
        parsed.scheme != "https"
        or not parsed.hostname
        or parsed.username
        or parsed.password
    ):
        raise CatalogError(
            "image/page URLs must be absolute HTTPS URLs without credentials"
        )
    return value


def _face(source: dict[str, Json], index: int) -> dict[str, Json]:
    images = source.get("image_uris")
    if images is None:
        images = {}
    images = _object(images, "image_uris")
    for key, value in images.items():
        if not key or not isinstance(value, str):
            raise CatalogError("image_uris requires named string URLs")
        _url(value)
    face: dict[str, Json] = {
        "index": index,
        "name": _text(source, "name"),
        "image_uris": images,
    }
    for key in ("oracle_id", "illustration_id"):
        face[key] = _uuid(source, key, optional=True)
    for key in ("mana_cost", "type_line", "oracle_text", "artist", "image_updated_at"):
        face[key] = _text(
            source,
            key,
            optional=True,
            allow_empty=key in ("mana_cost", "oracle_text", "artist"),
        )
    artist_ids = source.get("artist_ids")
    if artist_ids is not None:
        if not isinstance(artist_ids, list):
            raise CatalogError("artist_ids must be a UUID list")
        for item in artist_ids:
            _uuid({"artist_id": item}, "artist_id")
    face["artist_ids"] = artist_ids
    return face


def _normalize(
    source: dict[str, Json],
    selected: set[str],
    *,
    allow_single_faced_sagas: bool = False,
) -> dict[str, Json]:
    printing_id = _uuid(source, "id")
    assert printing_id is not None
    printing: dict[str, Json] = {
        "id": printing_id,
        "oracle_id": _uuid(source, "oracle_id", optional=True),
    }
    for key in ("name", "set", "collector_number", "lang", "layout", "scryfall_uri"):
        printing[key] = _text(source, key)
    _url(cast(str, printing["scryfall_uri"]))
    for key in ("image_status", "image_updated_at"):
        printing[key] = _text(source, key, optional=True)
    highres = source.get("highres_image")
    if highres is not None and not isinstance(highres, bool):
        raise CatalogError("highres_image must be a boolean or null")
    printing["highres_image"] = highres
    faces = source.get("card_faces")
    if faces is None:
        normalized_faces = [_face(source, 0)]
    elif isinstance(faces, list) and faces:
        normalized_faces = [
            _face(_object(face, "card face"), i) for i, face in enumerate(faces)
        ]
    else:
        raise CatalogError("card_faces must be a nonempty array when supplied")
    printing["faces"] = cast(list[Json], normalized_faces)
    exclusions: list[Json] = []
    if printing_id not in selected:
        exclusions.append("not_selected")
    if printing["lang"] not in {"en", "ja"}:
        exclusions.append("unsupported_language")
    if printing["layout"] not in (
        {"normal", "saga"} if allow_single_faced_sagas else {"normal"}
    ):
        exclusions.append("unsupported_layout")
    if len(normalized_faces) != 1:
        exclusions.append("multiple_faces")
    if not _art(normalized_faces[0]) or printing["image_status"] == "missing":
        exclusions.append("missing_image")
    printing["exclusions"] = exclusions
    return printing


def _art(face: dict[str, Json]) -> str | None:
    images = cast(dict[str, Json], face["image_uris"])
    return next(
        (
            cast(str, images[key])
            for key in ("display", "normal", "large", "png", "grid")
            if key in images
        ),
        None,
    )


def _projection(printings: list[dict[str, Json]]) -> dict[str, Json]:
    roots: dict[str, str] = {}
    cards: list[Json] = []
    for printing in printings:
        if printing["exclusions"]:
            continue
        face = cast(list[dict[str, Json]], printing["faces"])[0]
        card_id = f"{printing['id']}:0"
        # Missing Oracle IDs retain independent printing-face identities.
        oracle = face["oracle_id"] or printing["oracle_id"]
        group = str(oracle) if oracle else card_id
        root = roots.setdefault(group, card_id)
        cards.append(
            {
                "id": card_id,
                "name": face["name"],
                "art": _art(face),
                "printingOf": None if root == card_id else root,
            }
        )
    return {"game": "magic", "locale": "en", "identity": "printing", "cards": cards}


def export_catalog(
    source: Path,
    selection: Path,
    output: Path,
    *,
    allow_single_faced_sagas: bool = False,
) -> dict[str, Json]:
    """Publish a complete generation via an exclusive relative directory symlink.

    The symlink is the atomic commit point on macOS/Linux. Existing destinations,
    including dangling links and empty directories, are never replaced. Keep the
    adjacent hidden generation directory when moving or backing up the output.
    """
    try:
        selection_value = _load(selection.read_text(encoding="utf-8"))
        if not isinstance(selection_value, list) or not selection_value:
            raise CatalogError("selection must be a nonempty array of printing UUIDs")
        selected: set[str] = set()
        for item in selection_value:
            selected.add(cast(str, _uuid({"id": item}, "id")))
        if len(selected) != len(selection_value):
            raise CatalogError("selection contains duplicate printing IDs")
        records: dict[str, dict[str, Json]] = {}
        digest = hashlib.sha256()
        duplicates = 0
        # Stage on the destination filesystem; only the final link exposes output.
        output.parent.mkdir(parents=True, exist_ok=True)
        staging = Path(tempfile.mkdtemp(prefix=".scf-generation-", dir=output.parent))
        published = False
        try:
            with (
                source.open("rb") as incoming,
                (staging / "source.jsonl").open("xb") as raw,
            ):
                number = 0
                while line := incoming.readline(1024 * 1024 + 1):
                    number += 1
                    try:
                        if len(line) > 1024 * 1024:
                            raise CatalogError("JSONL line exceeds 1 MiB")
                        obj = _object(_load(line.decode("utf-8")), "card")
                        normalized = _normalize(
                            obj,
                            selected,
                            allow_single_faced_sagas=allow_single_faced_sagas,
                        )
                        key = cast(str, normalized["id"])
                        # Compare exact parsed sources, including fields not projected.
                        if key in records:
                            if records[key] != obj:
                                raise CatalogError(
                                    f"conflicting duplicate printing ID {key}"
                                )
                            duplicates += 1
                        records[key] = obj
                        digest.update(line)
                        raw.write(line)
                    except (ValueError, UnicodeError, RecursionError) as exc:
                        raise CatalogError(f"line {number}: {exc}") from exc
            if not records:
                raise CatalogError("source contains no cards")
            missing = selected - records.keys()
            if missing:
                raise CatalogError(
                    f"selection IDs absent from source: {', '.join(sorted(missing))}"
                )
            printings = [
                _normalize(
                    records[key],
                    selected,
                    allow_single_faced_sagas=allow_single_faced_sagas,
                )
                for key in sorted(records)
            ]
            catalog: dict[str, Json] = {
                "schema_version": 1,
                "selection": cast(list[Json], sorted(selected)),
                "printings": cast(list[Json], printings),
            }
            files = {
                "catalog.json": _json_bytes(catalog),
                "cardvision.json": _json_bytes(_projection(printings)),
            }
            hashes: dict[str, Json] = {
                name: hashlib.sha256(content).hexdigest()
                for name, content in files.items()
            }
            manifest: dict[str, Json] = {
                "schema_version": 1,
                "adapter_version": version("strixia-scryframe"),
                "adapter_source_sha256": hashlib.sha256(
                    Path(__file__).read_bytes()
                ).hexdigest(),
                "source_sha256": digest.hexdigest(),
                "catalog_sha256": hashes["catalog.json"],
                "selection_sha256": hashlib.sha256(
                    _json_bytes(cast(list[Json], sorted(selected)))
                ).hexdigest(),
                "files": hashes,
                "printing_count": len(printings),
                "selected_count": sum(not p["exclusions"] for p in printings),
                "duplicate_count": duplicates,
                "single_faced_sagas_allowed": allow_single_faced_sagas,
            }
            files["manifest.json"] = _json_bytes(manifest)
            for name, content in files.items():
                with (staging / name).open("xb") as stream:
                    stream.write(content)
                if (staging / name).read_bytes() != content:
                    raise CatalogError(f"staged verification failed: {name}")
            output.symlink_to(staging.name, target_is_directory=True)
            published = True
            return manifest
        finally:
            if not published:
                shutil.rmtree(staging)
    except (json.JSONDecodeError, UnicodeError, RecursionError) as exc:
        raise CatalogError(f"invalid input JSON: {exc}") from exc
