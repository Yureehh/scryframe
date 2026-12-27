"""Maintainer-triggered weekly metadata refresh; bank promotion remains separate."""

import argparse
import fcntl
import gzip
import hashlib
import os
import shutil
import tempfile
from datetime import UTC, datetime, timedelta
from pathlib import Path

from strixia_scryframe.bulk import acquire_snapshot
from strixia_scryframe.catalog import CatalogError, Json, _json_bytes, _load, _object
from strixia_scryframe.inventory import INVENTORY_FORMATS, freeze_inventory


def _read(path: Path) -> dict[str, Json]:
    if path.stat().st_size > 1024 * 1024:
        raise CatalogError("maintenance metadata exceeds limit")
    return _object(_load(path.read_text()), str(path))


def _date(value: Json) -> datetime:
    if not isinstance(value, str):
        raise CatalogError("missing maintenance timestamp")
    try:
        result = datetime.fromisoformat(value)
    except ValueError as exc:
        raise CatalogError("invalid maintenance timestamp") from exc
    if result.tzinfo is None:
        raise CatalogError("maintenance timestamp needs a timezone")
    return result


def _save(path: Path, value: dict[str, Json]) -> None:
    descriptor, name = tempfile.mkstemp(prefix=".state-", dir=path.parent)
    temporary = Path(name)
    try:
        with os.fdopen(descriptor, "wb") as stream:
            stream.write(_json_bytes(value))
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)


def _references(path: Path, source_hash: Json) -> tuple[str, dict[str, str]]:
    manifest = _read(path / "manifest.json")
    recipe = _object(manifest.get("recipe"), "inventory recipe")
    if recipe.get("schema") == "scryframe-modern-inventory-v1":
        format_name = "modern"
    elif recipe.get("schema") == "scryframe-format-inventory-v1":
        selected = recipe.get("format")
        if not isinstance(selected, str) or selected not in INVENTORY_FORMATS:
            raise CatalogError("unsupported inventory recipe format")
        format_name = selected
    else:
        raise CatalogError("unsupported inventory recipe")
    if manifest.get("metadata_complete") is not True:
        raise CatalogError("incomplete catalog cannot be selected")
    if manifest.get("source_sha256") != source_hash:
        raise CatalogError("snapshot/catalog source hash mismatch")
    expected = _object(manifest.get("files"), "inventory files")
    identity_digest = hashlib.sha256()
    updates: dict[str, Json] = {}
    identities = path / "identities.jsonl"
    with (
        identities.open("rb")
        if identities.exists()
        else gzip.open(path / "identities.jsonl.gz", "rb") as stream
    ):
        while line := stream.readline(16 * 1024 * 1024 + 1):
            if len(line) > 16 * 1024 * 1024:
                raise CatalogError("identity exceeds line limit")
            identity_digest.update(line)
            parent = _object(_load(line.decode("utf-8")), "identity")
            printings = parent.get("printings")
            if not isinstance(printings, list):
                raise CatalogError("missing printing metadata")
            for value in printings:
                printing = _object(value, "printing")
                pid = printing.get("id")
                if not isinstance(pid, str) or pid in updates:
                    raise CatalogError("invalid or duplicate printing ID")
                updates[pid] = printing.get("image_updated_at")
    if identity_digest.hexdigest() != expected.get("identities.jsonl"):
        raise CatalogError("identity hash mismatch")
    digest = hashlib.sha256()
    result: dict[str, str] = {}
    references = path / "references.jsonl"
    with (
        references.open("rb")
        if references.exists()
        else gzip.open(path / "references.jsonl.gz", "rb") as stream
    ):
        while line := stream.readline(1024 * 1024 + 1):
            if len(line) > 1024 * 1024:
                raise CatalogError("reference exceeds line limit")
            digest.update(line)
            row = _object(_load(line.decode("utf-8")), "reference")
            identity = row.get("id")
            if not isinstance(identity, str) or identity in result:
                raise CatalogError("invalid or duplicate reference ID")
            pid = row.get("printing_id")
            if not isinstance(pid, str) or pid not in updates:
                raise CatalogError("reference has no printing metadata")
            result[identity] = hashlib.sha256(
                _json_bytes({"reference": row, "image_updated_at": updates[pid]})
            ).hexdigest()
    if digest.hexdigest() != expected.get("references.jsonl"):
        raise CatalogError("reference hash mismatch")
    return format_name, result


def refresh_catalog(
    state: Path,
    cache: Path,
    inventory: Path,
    *,
    manual: bool = False,
    now: datetime | None = None,
) -> dict[str, Json]:
    """Check every seven days or manually; retain immutable candidates and receipts.

    Invoke from the maintainer's local workflow. This does not schedule a daemon,
    acquire artwork, or change the extension's active model/bank/catalog set.
    """
    current_time = now or datetime.now(UTC)
    if current_time.tzinfo is None:
        raise CatalogError("refresh time needs a timezone")
    state.mkdir(parents=True, exist_ok=True)
    with (state / ".lock").open("a+b") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError as exc:
            raise CatalogError("catalog refresh already running") from exc
        saved_path = state / "state.json"
        if saved_path.exists():
            saved = _read(saved_path)
        else:
            metadata = _read(cache / "snapshot.json")
            _references(inventory, metadata.get("expanded_sha256"))
            saved = {
                "snapshot": str(cache.resolve()),
                "inventory": str(inventory.resolve()),
                "last_success": _date(metadata.get("manifest_checked_at")).isoformat(),
                "last_failure": None,
                "bank_promotion_required": False,
            }
            _save(saved_path, saved)
        if not manual and current_time < _date(saved.get("last_success")) + timedelta(
            days=7
        ):
            return {"status": "not_due", **saved}
        previous_cache = Path(str(saved["snapshot"]))
        previous_inventory = Path(str(saved["inventory"]))
        previous_metadata = _read(previous_cache / "snapshot.json")
        format_name, old = _references(
            previous_inventory, previous_metadata.get("expanded_sha256")
        )
        generations = state / "generations"
        checks = state / "checks"
        generations.mkdir(exist_ok=True)
        checks.mkdir(exist_ok=True)
        job = Path(tempfile.mkdtemp(prefix="refresh-", dir=generations))
        selected = False
        try:
            kind = _object(previous_metadata.get("bulk"), "bulk").get("type")
            if not isinstance(kind, str):
                raise CatalogError("missing bulk type")
            metadata = acquire_snapshot(
                job / "snapshot", cache=previous_cache, refresh=True, bulk_type=kind
            )
            unchanged = metadata.get("expanded_sha256") == previous_metadata.get(
                "expanded_sha256"
            )
            result: dict[str, Json] = {
                "status": "unchanged" if unchanged else "refreshed",
                "checked_at": current_time.isoformat(),
                "manual": manual,
                "snapshot": saved["snapshot"],
                "inventory": saved["inventory"],
                "bank_promotion_required": not unchanged
                or saved.get("bank_promotion_required") is True,
                "snapshot_metadata": metadata,
            }
            if not unchanged:
                freeze_inventory(
                    job / "snapshot" / "source.jsonl",
                    job / "inventory",
                    format_name=format_name,
                )
                new_format, new = _references(
                    job / "inventory", metadata.get("expanded_sha256")
                )
                if new_format != format_name:
                    raise CatalogError("inventory recipe format changed during refresh")
                added = sorted(new.keys() - old.keys())
                removed = sorted(old.keys() - new.keys())
                changed = sorted(
                    key for key in old.keys() & new.keys() if old[key] != new[key]
                )
                result.update(
                    {
                        "snapshot": str((job / "snapshot").resolve()),
                        "inventory": str((job / "inventory").resolve()),
                        "added": list(added),
                        "removed": list(removed),
                        "changed": list(changed),
                        "counts": {
                            "added": len(added),
                            "removed": len(removed),
                            "changed": len(changed),
                        },
                    }
                )
            with (checks / f"{job.name}.json").open("xb") as receipt:
                receipt.write(_json_bytes(result))
            updated = {
                "snapshot": result["snapshot"],
                "inventory": result["inventory"],
                "last_success": current_time.isoformat(),
                "last_failure": None,
                "bank_promotion_required": result["bank_promotion_required"],
            }
            _save(saved_path, updated)
            selected = not unchanged
            return result
        except (CatalogError, OSError, ValueError) as exc:
            saved["last_failure"] = {
                "at": current_time.isoformat(),
                "message": str(exc),
            }
            _save(saved_path, saved)
            raise
        finally:
            if not selected:
                # Only this invocation's reserved directory, including its symlink targets.
                shutil.rmtree(job)


def main() -> None:
    """Run the bounded local maintainer refresh."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--state", type=Path, required=True)
    parser.add_argument("--cache", type=Path, required=True)
    parser.add_argument("--inventory", type=Path, required=True)
    parser.add_argument("--manual", action="store_true")
    args = parser.parse_args()
    try:
        result = refresh_catalog(
            args.state, args.cache, args.inventory, manual=args.manual
        )
    except (CatalogError, OSError) as exc:
        parser.exit(1, f"refresh failed: {exc}\n")
    print(_json_bytes(result).decode(), end="")


if __name__ == "__main__":
    main()
