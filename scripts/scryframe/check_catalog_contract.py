"""Check exported catalogs with the pinned external CardVision interpreter (Python 3.10+)."""

import argparse
import hashlib
import importlib
import importlib.metadata
import json
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

PIN = "b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc"


def digest(path: Path) -> str:
    """Hash a local file without retaining its bytes."""
    result = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(65536), b""):
            result.update(chunk)
    return result.hexdigest()


def verify_generation(module: Any, generation: Path) -> dict[str, Any]:
    """Compare actual upstream identities and metadata with the hashed sidecar."""
    manifest = json.loads((generation / "manifest.json").read_text())
    for name, expected in manifest["files"].items():
        if name not in {"catalog.json", "cardvision.json"}:
            raise ValueError("unexpected export manifest file")
        if digest(generation / name) != expected:
            raise ValueError(f"export hash mismatch: {name}")
    if digest(generation / "source.jsonl") != manifest["source_sha256"]:
        raise ValueError("source hash mismatch")
    started = time.monotonic()
    catalog = module.load_catalog(generation / "cardvision.json")
    seconds = time.monotonic() - started
    sidecar = json.loads((generation / "catalog.json").read_text())
    selected = [p for p in sidecar["printings"] if not p["exclusions"]]
    if (
        catalog.game != "magic"
        or catalog.locale != "en"
        or catalog.identity != "printing"
    ):
        raise ValueError("unexpected game/locale/identity contract")
    expected_ids = {f"{p['id']}:0" for p in selected}
    if set(catalog.ids()) != expected_ids:
        raise ValueError("upstream IDs do not match selected printing faces")
    groups: dict[str, list[str]] = {}
    for printing in selected:
        face = printing["faces"][0]
        card_id = f"{printing['id']}:0"
        oracle = face["oracle_id"] or printing["oracle_id"]
        groups.setdefault(oracle or card_id, []).append(card_id)
        actual = catalog.card(card_id)
        if actual.name != face["name"]:
            raise ValueError("face/name round-trip mismatch")
        if actual.art is not None and actual.art not in {
            face["image_uris"][key]
            for key in ("display", "normal", "large", "png", "grid")
            if key in face["image_uris"]
        }:
            raise ValueError("art URL is not a full-card source for full128")
    for members in groups.values():
        anchor = min(members)
        for card_id in members:
            if catalog.identity_of(card_id) != anchor:
                raise ValueError("upstream identity differs from Oracle-face grouping")
    return {
        "generation": str(generation),
        "catalog_sha256": manifest["catalog_sha256"],
        "projection_sha256": manifest["files"]["cardvision.json"],
        "cards": len(catalog),
        "identities": len(groups),
        "load_seconds": seconds,
    }


def check_rejections(module: Any) -> list[str]:
    """Exercise real parser semantics with authored metadata, never downloaded assets."""
    cards: list[dict[str, Any]] = [
        {"id": "a", "name": "Same name", "art": None},
        {"id": "b", "name": "Same name", "art": "https://example.invalid/b.webp"},
        {"id": "c", "name": "Variant", "art": None, "printingOf": "a"},
    ]
    doc: dict[str, Any] = {
        "game": "magic",
        "locale": "en",
        "identity": "printing",
        "cards": cards,
    }
    catalog = module.parse_catalog(doc)
    if (
        catalog.same_identity("a", "b")
        or not catalog.same_identity("a", "c")
        or catalog.card("a").art is not None
    ):
        raise ValueError("name/printing/null-art semantics changed")
    rejected = []
    for label, extra in (
        ("unknown-key", {"oracle_id": "unsupported"}),
        ("missing-root", {"printingOf": "absent"}),
        ("printing-chain", {"printingOf": "c"}),
    ):
        bad = dict(doc, cards=[dict(cards[0], **extra), *cards[1:]])
        try:
            module.parse_catalog(bad)
        except module.CatalogError:
            rejected.append(label)
        else:
            raise ValueError(f"upstream unexpectedly accepted {label}")
    changed = dict(doc, cards=[cards[1], dict(cards[2], printingOf=None)])
    if module.parse_catalog(changed).identity_of("c") != "c":
        raise ValueError("new selection cannot establish an independent anchor")
    return rejected


def main() -> int:
    """Write an exclusive evidence record only after every real-parser check passes."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("generations", nargs="+", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    try:
        module = importlib.import_module("cardvision.core.catalog")
        if module.__file__ is None:
            raise ValueError("CardVision source path unavailable")
        root = Path(module.__file__).resolve().parents[2]
        revision = subprocess.check_output(
            ["git", "-C", str(root), "rev-parse", "HEAD"], text=True
        ).strip()
        dirty = subprocess.check_output(
            ["git", "-C", str(root), "status", "--porcelain"], text=True
        ).strip()
        if revision != PIN or dirty:
            raise ValueError("CardVision must be clean at the reviewed source pin")
        report = {
            "upstream_commit": revision,
            "upstream_version": importlib.metadata.version("cardvision"),
            "parser_sha256": digest(Path(module.__file__)),
            "python": sys.version,
            "rejected_contract_cases": check_rejections(module),
            "generations": [verify_generation(module, p) for p in args.generations],
        }
        with args.output.open("x") as stream:
            json.dump(report, stream, indent=2, sort_keys=True)
            stream.write("\n")
    except (ImportError, ValueError, OSError, subprocess.CalledProcessError) as exc:
        print(f"scryframe contract check: {exc}", file=sys.stderr)
        return 1
    try:
        print(json.dumps(report, sort_keys=True))
    except BrokenPipeError:
        pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
