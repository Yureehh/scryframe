"""Attach physical reverse faces to an already verified private details generation."""

from collections.abc import Iterable

from strixia_scryframe.catalog import CatalogError, Json, _object, _text
from strixia_scryframe.complete_projection import _list


def attach_preview_faces(
    details: list[Json], parents: Iterable[Json]
) -> list[dict[str, Json]]:
    """Preserve observed details; never turn split components or meld into a back."""
    if not 1 <= len(details) <= 85000:
        raise CatalogError("preview reference count exceeds bound")
    rows = [_object(value, "card details") for value in details]
    wanted: set[str] = set()
    for row in rows:
        identity = _text(row, "id")
        assert identity is not None
        if identity in wanted:
            raise CatalogError("duplicate preview identity")
        wanted.add(identity)
    bindings: dict[str, tuple[str, list[Json], dict[str, Json], int]] = {}
    seen_printings: set[str] = set()
    for value in parents:
        parent = _object(value, "parent")
        parent_id = _text(parent, "id")
        assert parent_id is not None
        for value in _list(parent.get("printings"), "printings"):
            printing = _object(value, "printing")
            pid = _text(printing, "id")
            assert pid is not None
            if pid in seen_printings:
                raise CatalogError("duplicate preview printing")
            seen_printings.add(pid)
            surfaces = _list(printing.get("surfaces"), "surfaces")
            indices: set[int] = set()
            for value in surfaces:
                surface = _object(value, "surface")
                index = surface.get("index")
                if type(index) is not int or index < 0 or index in indices:
                    raise CatalogError("invalid preview surface")
                indices.add(index)
                if f"{pid}:{index}" in wanted:
                    bindings[f"{pid}:{index}"] = (parent_id, surfaces, printing, index)
    result: list[dict[str, Json]] = []
    for row in rows:
        identity = _text(row, "id")
        assert identity is not None
        if identity not in bindings:
            raise CatalogError("preview identity has no physical surface binding")
        parent_id, surfaces, printing, observed = bindings[identity]
        enriched = dict(row, parentId=parent_id)
        if len(surfaces) == 2:
            opposite = next(
                _object(value, "surface")
                for value in surfaces
                if _object(value, "surface")["index"] != observed
            )
            faces = _list(opposite.get("logical_faces"), "logical faces")
            if len(faces) != 1:
                raise CatalogError("reverse surface must have one logical face")
            face = _object(faces[0], "reverse face")
            name = _text(face, "name")
            image_uris = _object(face.get("image_uris") or {}, "face images")
            image = next(
                (
                    image_uris[key]
                    for key in ("normal", "display", "large", "png")
                    if isinstance(image_uris.get(key), str) and image_uris[key]
                ),
                None,
            )
            enriched["otherFace"] = {
                "name": name,
                "artist": face.get("artist") or printing.get("artist") or "",
                "imageUrl": image,
            }
        result.append(enriched)
    return result
