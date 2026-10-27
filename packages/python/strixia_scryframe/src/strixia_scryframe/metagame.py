"""Select a private Modern pilot from frozen official MTGO pages and Scryfall JSONL."""

import argparse
import hashlib
import json
import re
import shutil
import sys
import tempfile
from collections import Counter
from dataclasses import dataclass
from datetime import date
from pathlib import Path
from typing import TypedDict, cast
from urllib.parse import urlsplit
from uuid import UUID

from strixia_scryframe.catalog import CatalogError, Json, _json_bytes, _load, _object

SEED = "scryframe-modern-500-v1"
ASSIGNMENT = re.compile(r"window\.MTGO\.decklists\.data\s*=\s*")


@dataclass(frozen=True)
class Deck:
    """One published player's combined main deck and sideboard."""

    player: str
    cards: tuple[tuple[str, int], ...]


@dataclass(frozen=True)
class Event:
    """One official Modern Challenge or Showcase Challenge."""

    event_id: str
    event_date: date
    description: str
    decks: tuple[Deck, ...]


class SelectedCard(TypedDict):
    """A selected identity with a single reference and preserved printing metadata."""

    oracle_id: str
    face_index: int
    name: str
    cohort: str
    deck_count: int
    quantity: int
    reference_printing_id: str
    reference_image_url: str
    printings: list[dict[str, Json]]


class PilotSelection(TypedDict):
    """Deterministic output independent of page and bulk record ordering."""

    seed: str
    observed_deck_count: int
    duplicate_deck_count: int
    supported_identity_count: int
    observed_supported_identity_count: int
    unresolved_names: list[str]
    unsupported_names: list[str]
    selected: list[SelectedCard]


def _text(value: Json, label: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise CatalogError(f"{label} must be nonempty text")
    return value.strip()


def parse_event(html: str) -> Event:
    """Read JSON data without evaluating any page script or executable expression."""
    matches = list(ASSIGNMENT.finditer(html))
    if len(matches) != 1:
        raise CatalogError("expected one MTGO decklist JSON assignment")
    text = html[matches[0].end() :]
    try:
        _, end = json.JSONDecoder().raw_decode(text)
        data = _object(_load(text[:end]), "MTGO event")
        event_id = _text(data.get("event_id"), "event ID")
        description = _text(data.get("description"), "description")
        event_date = date.fromisoformat(_text(data.get("starttime"), "date")[:10])
        if (
            not event_id.isdecimal()
            or data.get("format") != "CMODERN"
            or data.get("type") != "TOURNAMENT"
            or not re.fullmatch(r"Modern (?:Showcase )?Challenge(?: \d+)?", description)
        ):
            raise CatalogError("not an eligible Modern tournament")
        rows = data.get("decklists")
        if not isinstance(rows, list) or not rows:
            raise CatalogError("event has no published decklists")
        decks = []
        for value in rows:
            row = _object(value, "deck")
            if row.get("tournamentid") != event_id:
                raise CatalogError("deck belongs to another event")
            player = _text(row.get("player"), "player").casefold()
            cards: Counter[str] = Counter()
            for section in ("main_deck", "sideboard_deck"):
                entries = row.get(section)
                if not isinstance(entries, list):
                    raise CatalogError(f"missing {section}")
                for entry in entries:
                    item = _object(entry, "deck entry")
                    attrs = _object(item.get("card_attributes"), "card attributes")
                    name = _text(attrs.get("card_name"), "card name")
                    quantity = _text(item.get("qty"), "quantity")
                    if not quantity.isdecimal() or not 1 <= int(quantity) <= 250:
                        raise CatalogError("invalid card quantity")
                    cards[name] += int(quantity)
            if not cards:
                raise CatalogError("empty published deck")
            decks.append(Deck(player, tuple(sorted(cards.items()))))
        return Event(event_id, event_date, description, tuple(decks))
    except (ValueError, TypeError, RecursionError) as exc:
        raise CatalogError(f"invalid MTGO JSON: {exc}") from exc


def _supported(card: dict[str, Json]) -> bool:
    legalities, images, games = (
        card.get("legalities"),
        card.get("image_uris"),
        card.get("games"),
    )
    return (
        card.get("lang") == "en"
        and card.get("layout") in ("normal", "saga")
        and not card.get("card_faces")
        and isinstance(legalities, dict)
        and legalities.get("modern") == "legal"
        and isinstance(games, list)
        and "paper" in games
        and card.get("image_status") in ("highres_scan", "lowres")
        and isinstance(images, dict)
        and isinstance(images.get("normal"), str)
        and bool(images["normal"])
        and isinstance(card.get("oracle_id"), str)
    )


def _printing_order(card: dict[str, Json]) -> tuple[bool, bool, bool, bool, str, str]:
    return (
        bool(card.get("promo")),
        bool(card.get("full_art")),
        bool(card.get("textless")),
        bool(card.get("frame_effects")),
        str(card.get("released_at", "9999")),
        str(card["id"]),
    )


def select_pilot(
    bulk: Path, events: list[Event], *, meta_count: int = 450, variety_count: int = 50
) -> PilotSelection:
    """Rank identities by deck presence and select a seeded, disjoint variety cohort."""
    if meta_count < 1 or variety_count < 0 or meta_count + variety_count > 500:
        raise CatalogError("pilot quotas must total at most 500")
    observed: dict[tuple[str, str], tuple[tuple[str, int], ...]] = {}
    duplicates = 0
    for event in events:
        for deck in event.decks:
            key = (event.event_id, deck.player)
            if key in observed:
                if observed[key] != deck.cards:
                    raise CatalogError(
                        "conflicting decklists for the same event/player"
                    )
                duplicates += 1
            else:
                observed[key] = deck.cards
    candidates: dict[str, list[dict[str, Json]]] = {}
    names: dict[str, set[str]] = {}
    known_names: set[str] = set()
    printing_ids: set[str] = set()
    with bulk.open("rb") as incoming:
        while line := incoming.readline(1024 * 1024 + 1):
            if len(line) > 1024 * 1024:
                raise CatalogError("bulk record exceeds 1 MiB")
            card = _object(_load(line.decode("utf-8")), "bulk card")
            name = _text(card.get("name"), "card name")
            known_names.add(name)
            known_names.add(name.replace(" // ", "/"))
            faces = card.get("card_faces")
            if isinstance(faces, list):
                for face in faces:
                    if isinstance(face, dict) and isinstance(face.get("name"), str):
                        known_names.add(cast(str, face["name"]))
            if not _supported(card):
                continue
            oracle = _text(card.get("oracle_id"), "Oracle ID")
            printing = _text(card.get("id"), "printing ID")
            if str(UUID(oracle)) != oracle or str(UUID(printing)) != printing:
                raise CatalogError("noncanonical card ID")
            if printing in printing_ids:
                raise CatalogError("duplicate printing ID")
            printing_ids.add(printing)
            reference_keys = (
                "id",
                "name",
                "image_uris",
                "released_at",
                "promo",
                "full_art",
                "textless",
                "frame_effects",
            )
            candidates.setdefault(oracle, []).append(
                {key: card.get(key) for key in reference_keys}
            )
            names.setdefault(name, set()).add(oracle)
    if any(len(ids) != 1 for ids in names.values()):
        raise CatalogError("ambiguous card name maps to multiple Oracle IDs")
    presence: Counter[str] = Counter()
    quantities: Counter[str] = Counter()
    unresolved: set[str] = set()
    unsupported: set[str] = set()
    for observed_deck in observed.values():
        identities: Counter[str] = Counter()
        for name, quantity in observed_deck:
            oracle_options = names.get(name)
            if not oracle_options:
                (unsupported if name in known_names else unresolved).add(name)
                continue
            identities[next(iter(oracle_options))] += quantity
        presence.update(identities.keys())
        quantities.update(identities)
    ranked = sorted(presence, key=lambda oid: (-presence[oid], -quantities[oid], oid))
    if len(ranked) < meta_count or len(candidates) < meta_count + variety_count:
        raise CatalogError(
            f"insufficient supported identities: observed={len(ranked)}/{meta_count}, "
            f"pool={len(candidates)}/{meta_count + variety_count}"
        )
    meta = ranked[:meta_count]
    remaining = sorted(
        candidates.keys() - set(meta),
        key=lambda oid: (hashlib.sha256(f"{SEED}\n{oid}:0".encode()).hexdigest(), oid),
    )[:variety_count]
    selected: list[SelectedCard] = []
    metadata_keys = (
        "id",
        "illustration_id",
        "lang",
        "set",
        "collector_number",
        "layout",
        "image_status",
        "image_uris",
        "scryfall_uri",
        "artist",
        "released_at",
    )
    associations: dict[str, list[dict[str, Json]]] = {
        oid: [] for oid in meta + remaining
    }
    with bulk.open("rb") as incoming:
        while line := incoming.readline(1024 * 1024 + 1):
            if len(line) > 1024 * 1024:
                raise CatalogError("bulk record exceeds 1 MiB")
            item = _object(_load(line.decode("utf-8")), "bulk card")
            oracle_id = item.get("oracle_id")
            if isinstance(oracle_id, str) and oracle_id in associations:
                associations[oracle_id].append(
                    {key: item.get(key) for key in metadata_keys}
                )
    for cohort, ids in (("metagame", meta), ("variety", remaining)):
        for oid in ids:
            options = candidates[oid]
            preferred = min(options, key=_printing_order)
            images = cast(dict[str, Json], preferred["image_uris"])
            selected.append(
                {
                    "oracle_id": oid,
                    "face_index": 0,
                    "name": str(preferred["name"]),
                    "cohort": cohort,
                    "deck_count": presence[oid],
                    "quantity": quantities[oid],
                    "reference_printing_id": str(preferred["id"]),
                    "reference_image_url": str(images["normal"]),
                    "printings": sorted(
                        associations[oid], key=lambda item: str(item["id"])
                    ),
                }
            )
    return {
        "seed": SEED,
        "observed_deck_count": len(observed),
        "duplicate_deck_count": duplicates,
        "supported_identity_count": len(candidates),
        "observed_supported_identity_count": len(ranked),
        "unresolved_names": sorted(unresolved),
        "unsupported_names": sorted(unsupported),
        "selected": selected,
    }


def freeze_pilot(bulk: Path, sources: Path, output: Path) -> dict[str, Json]:
    """Verify frozen pages and publish metadata only into an exclusive generation."""
    manifest = _object(_load(sources.read_text()), "sources")
    freeze = date.fromisoformat(_text(manifest.get("freeze_date"), "freeze date"))
    start = date.fromisoformat(_text(manifest.get("start_date"), "start date"))
    if (freeze - start).days not in (30, 90):
        raise CatalogError("source window must be 30 or 90 days")
    rows = manifest.get("events")
    if not isinstance(rows, list) or not rows:
        raise CatalogError("no frozen event sources")
    events = []
    for row in rows:
        record = _object(row, "source")
        url = urlsplit(_text(record.get("url"), "source URL"))
        if (
            url.scheme != "https"
            or url.netloc != "www.mtgo.com"
            or not url.path.startswith("/decklist/modern-")
            or url.query
            or url.fragment
        ):
            raise CatalogError("source is not an official Modern decklist")
        path = (sources.parent / _text(record.get("path"), "source path")).resolve()
        if path.parent != sources.parent.resolve():
            raise CatalogError("source path escapes its generation")
        with path.open("rb") as incoming:
            raw = incoming.read(8 * 1024 * 1024 + 1)
        if (
            len(raw) > 8 * 1024 * 1024
            or hashlib.sha256(raw).hexdigest() != record.get("sha256")
            or len(raw) != record.get("bytes")
        ):
            raise CatalogError("source size/hash mismatch")
        event = parse_event(raw.decode("utf-8"))
        if not start <= event.event_date < freeze:
            raise CatalogError("event outside frozen window")
        if not url.path.endswith(event.event_id):
            raise CatalogError("source URL/event ID mismatch")
        events.append(event)
    selection = select_pilot(bulk, events)
    with bulk.open("rb") as incoming:
        bulk_hash = hashlib.file_digest(incoming, "sha256").hexdigest()
    report: dict[str, Json] = {
        "schema_version": 1,
        "freeze_date": freeze.isoformat(),
        "window_start": start.isoformat(),
        "event_count": len({e.event_id for e in events}),
        "sources_sha256": hashlib.sha256(sources.read_bytes()).hexdigest(),
        "bulk_sha256": bulk_hash,
        "selector_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
        "selection": cast(Json, selection),
        "budget_proposal": {
            "image_count": 500,
            "total_bytes": 128 * 1024**2,
            "per_image_bytes": 3 * 1024**2,
            "free_reserve_bytes": 2 * 1024**3,
        },
        "artwork_downloaded": False,
        "acquisition_approved": False,
        "distribution_approved": False,
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix=".scf-modern500-", dir=output.parent))
    published = False
    try:
        for name, value in (
            ("selection-manifest.json", report),
            (
                "names.json",
                {
                    "names": [c["name"] for c in selection["selected"]],
                    "selection_source_sha256": hashlib.sha256(
                        _json_bytes(report)
                    ).hexdigest(),
                },
            ),
            (
                "selection.json",
                [c["reference_printing_id"] for c in selection["selected"]],
            ),
        ):
            with (stage / name).open("xb") as target:
                target.write(_json_bytes(cast(Json, value)))
        output.symlink_to(stage.name, target_is_directory=True)
        published = True
        return report
    finally:
        if not published:
            shutil.rmtree(stage)


def main() -> int:
    """Freeze metadata; image acquisition remains a separately accepted increment."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("bulk", type=Path)
    parser.add_argument("sources", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    try:
        report = freeze_pilot(args.bulk, args.sources, args.output)
        selection = cast(dict[str, Json], report["selection"])
        print(
            json.dumps(
                {
                    "selected": len(cast(list[Json], selection["selected"])),
                    "events": report["event_count"],
                    "output": str(args.output),
                    "artwork_downloaded": False,
                }
            )
        )
    except (CatalogError, OSError, ValueError) as exc:
        print(f"scryframe-modern-pilot: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
