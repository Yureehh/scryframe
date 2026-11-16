"""Build a private pilot bank using pinned CardVision and already validated local images."""

import argparse
import fcntl
import hashlib
import importlib
import importlib.metadata
import json
import shutil
import signal
import sqlite3
import subprocess
import sys
import tempfile
import time
from collections.abc import Iterator
from contextlib import AbstractContextManager, contextmanager, nullcontext
from pathlib import Path
from typing import Any

PIN = "b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc"
MODEL_HASH = "a65ee03103893c39f8a0bbde9b3d18b8540130205df7883c4467b2673c47fd3b"


def match_references(
    references: list[dict[str, Any]],
    cards: list[dict[str, Any]],
    *,
    complete: bool = False,
) -> dict[str, dict[str, Any]]:
    """Require one reference and one catalog row for each bounded face identity."""
    by_id = {
        r["printing_id"] + ":" + str(r.get("surface", 0) if complete else 0): r
        for r in references
    }
    if (
        len(by_id) != len(references)
        or not 1 <= len(by_id) <= (61000 if complete else 500)
        or len(cards) != len(by_id)
        or set(by_id) != {c["id"] for c in cards}
    ):
        raise ValueError("catalog and bounded reference batch must match exactly")
    return by_id


def verify_complete_generation(
    references: dict[str, Any],
    projection_dir: Path,
    approval_path: Path,
    projection_bytes: bytes,
) -> dict[str, Any]:
    """Bind complete input coverage to accepted inventory and projection hashes."""
    approved_bytes = approval_path.read_bytes()
    approved = json.loads(approved_bytes)
    metadata = json.loads((projection_dir / "projection.json").read_bytes())
    count = len(references["references"])
    if (
        approved.get("approved") is not True
        or references.get("complete_inventory_sha256") != approved["manifest_sha256"]
        or metadata.get("inventory_sha256") != approved["manifest_sha256"]
        or references.get("approval_sha256")
        != hashlib.sha256(approved_bytes).hexdigest()
        or references.get("limits") != approved["limits"]
        or count != metadata.get("references")
        or not 1 <= count <= min(61000, approved["limits"]["reference_limit"])
        or not 0
        < references.get("charged_image_bytes", 0)
        <= approved["limits"]["image_bytes"]
    ):
        raise ValueError("complete references/projection do not match owner approval")
    for name in ("cardvision.json", "identity-bindings.json", "parents.jsonl"):
        data = (
            projection_bytes
            if name == "cardvision.json"
            else (projection_dir / name).read_bytes()
        )
        if hashlib.sha256(data).hexdigest() != metadata["files"][name]:
            raise ValueError("complete projection hash mismatch")
    bindings = json.loads((projection_dir / "identity-bindings.json").read_bytes())[
        "references"
    ]
    expected = {row["id"]: (row["reference_id"], row["parent_id"]) for row in bindings}
    if len(expected) != count:
        raise ValueError("reference identity binding count mismatch")
    for row in references["references"]:
        card_id = row["printing_id"] + ":" + str(row["surface"])
        if expected.get(card_id) != (row["reference_id"], row["parent_id"]):
            raise ValueError("reference identity binding mismatch")
    return dict(approved)


@contextmanager
def complete_build_budget(
    references: dict[str, Any],
    approved: dict[str, Any],
    opening_path: Path,
    started: float,
) -> Iterator[dict[str, Any]]:
    """Share the acquired job's local cumulative clock; retain images on failure."""
    workdir = Path(references["workdir"])
    header = json.loads((workdir / "job.json").read_bytes())
    opening_bytes = opening_path.read_bytes()
    opening = json.loads(opening_bytes)
    if (
        hashlib.sha256(opening_bytes).hexdigest() != header["opening_sha256"]
        or references["approval_sha256"] != header["approval_sha256"]
        or approved["manifest_sha256"] != header["manifest_sha256"]
    ):
        raise ValueError("builder budget inputs mismatch")
    if (
        shutil.disk_usage(workdir).free
        < approved["limits"]["free_reserve_bytes"] + 256 * 1024**2
    ):
        raise ValueError("approved builder free-disk reserve would be crossed")
    with (workdir / "lock").open("r+b") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if not (workdir / "checkpoint.sqlite3").is_file():
            raise ValueError("acquisition checkpoint missing")
        db = sqlite3.connect(workdir / "checkpoint.sqlite3")
        run_id = None
        previous_alarm: Any = None
        try:
            used = (
                opening["charged_seconds"]
                + db.execute("SELECT COALESCE(SUM(seconds),0) FROM runs").fetchone()[0]
            )
            seconds = min(10800, int(approved["limits"]["cumulative_seconds"] - used))
            remaining = int(seconds - (time.monotonic() - started))
            if remaining < 1:
                raise ValueError("approved cumulative build time exhausted")
            cursor = db.execute(
                "INSERT INTO runs(seconds,script_sha256) VALUES (?,?)",
                (seconds, hashlib.sha256(Path(__file__).read_bytes()).hexdigest()),
            )
            run_id = cursor.lastrowid
            db.commit()
            previous_alarm = signal.signal(signal.SIGALRM, signal.SIG_DFL)
            signal.alarm(remaining)
            yield {
                "checkpoint": str(workdir / "checkpoint.sqlite3"),
                "run": run_id,
                "seconds_before": used,
                "reserved_seconds": seconds,
            }
        finally:
            if run_id is not None:
                db.execute(
                    "UPDATE runs SET seconds=? WHERE run=?",
                    (time.monotonic() - started, run_id),
                )
                db.commit()
            if previous_alarm is not None:
                signal.alarm(0)
                signal.signal(signal.SIGALRM, previous_alarm)
            db.close()


def progress(done: int, total: int) -> None:
    """Report bounded progress without failing a build when a pipe closes."""
    if done % 128 == 0 or done == total:
        try:
            print(f"bank embeddings: {done}/{total}", flush=True)
        except BrokenPipeError:
            pass


def main() -> int:
    """Check every input and publish a fresh bank only after consumer validation."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("references", type=Path)
    parser.add_argument("catalog", type=Path)
    parser.add_argument("models", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--complete-approval", type=Path)
    parser.add_argument("--opening-budget", type=Path)
    parser.add_argument("--base", type=Path)
    parser.add_argument("--artwork-proposal", type=Path)
    parser.add_argument("--artwork-approval", type=Path)
    args = parser.parse_args()
    stage = None
    published = False
    job_started = time.monotonic()
    try:
        if args.output.resolve().is_relative_to(Path(__file__).resolve().parents[2]):
            raise ValueError("output must remain outside Git")
        if args.complete_approval is not None and args.opening_budget is None:
            raise ValueError("complete build requires the approved opening budget")
        if args.base is not None and args.complete_approval is None:
            raise ValueError(
                "base extension requires the explicit complete generation route"
            )
        catalog_api = importlib.import_module("cardvision.core.catalog")
        build_api = importlib.import_module("cardvision.bank.build")
        bank_api = importlib.import_module("cardvision.core.bank")
        onnx_api = importlib.import_module("cardvision.core.onnx")
        art_api = importlib.import_module("cardvision.bank.art")
        np = importlib.import_module("numpy")
        if build_api.__file__ is None:
            raise ValueError("CardVision source unavailable")
        root = Path(build_api.__file__).resolve().parents[2]
        if (
            subprocess.check_output(
                ["git", "-C", str(root), "rev-parse", "HEAD"], text=True
            ).strip()
            != PIN
            or subprocess.check_output(
                ["git", "-C", str(root), "status", "--porcelain"], text=True
            ).strip()
        ):
            raise ValueError("CardVision must be clean at the audited pin")
        model = args.models / "recognizer.onnx"
        if hashlib.sha256(model.read_bytes()).hexdigest() != MODEL_HASH:
            raise ValueError("recognizer hash differs from unchanged baseline")
        reference_bytes = (args.references / "references.json").read_bytes()
        reference_report = json.loads(reference_bytes)
        references = reference_report["references"]
        artwork_hash = None
        if reference_report.get("reference_mode") == "artwork":
            if args.artwork_proposal is None or args.artwork_approval is None:
                raise ValueError("artwork bank requires its separate approved proposal")
            artwork_bytes = args.artwork_proposal.read_bytes()
            artwork_hash = hashlib.sha256(artwork_bytes).hexdigest()
            consent = json.loads(args.artwork_approval.read_text())
            proposal = json.loads(artwork_bytes)
            expected = {r["printing_id"]: r for r in proposal["references"]}
            if (
                consent.get("approved") is not True
                or consent.get("manifest_sha256") != artwork_hash
                or reference_report.get("manifest_sha256") != artwork_hash
                or reference_report.get("approval_sha256")
                != hashlib.sha256(args.artwork_approval.read_bytes()).hexdigest()
                or len(references) != 500
                or len(expected) != 500
                or {r["printing_id"] for r in references} != expected.keys()
                or any(
                    any(
                        r[key] != expected[r["printing_id"]][key]
                        for key in expected[r["printing_id"]]
                    )
                    for r in references
                )
            ):
                raise ValueError("artwork bank inputs differ from approved proposal")
        elif args.artwork_proposal is not None or args.artwork_approval is not None:
            raise ValueError("artwork approval cannot label full-card references")
        projection_bytes = (args.catalog / "cardvision.json").read_bytes()
        projection = json.loads(projection_bytes)
        complete = args.complete_approval is not None
        approved = (
            verify_complete_generation(
                reference_report, args.catalog, args.complete_approval, projection_bytes
            )
            if complete
            else None
        )
        by_id = match_references(references, projection["cards"], complete=complete)
        base_document = None
        if args.base is not None:
            _, _, base_document = bank_api.load_bank(args.base)
            if (
                not {entry["cardId"] for entry in base_document["entries"]}
                <= by_id.keys()
            ):
                raise ValueError(
                    "baseline IDs must be retained in the complete catalog"
                )
        budget_context: AbstractContextManager[dict[str, Any]] = (
            complete_build_budget(
                reference_report, approved, args.opening_budget, job_started
            )
            if approved is not None
            else nullcontext({})
        )
        with budget_context as budget:
            for card in projection["cards"]:
                ref = by_id[card["id"]]
                path = (args.references / ref["path"]).resolve()
                if not path.is_relative_to(args.references.resolve() / "images"):
                    raise ValueError(
                        "reference must stay within the local image directory"
                    )
                if (
                    ref["lang"] != "en"
                    or hashlib.sha256(path.read_bytes()).hexdigest() != ref["sha256"]
                ):
                    raise ValueError("non-English or changed reference bytes")
                card["art"] = path.relative_to(args.references.resolve()).as_posix()
            args.output.parent.mkdir(parents=True, exist_ok=True)
            if args.output.exists() or args.output.is_symlink():
                raise FileExistsError(args.output)
            stage = Path(tempfile.mkdtemp(prefix=".scf-bank-", dir=args.output.parent))
            local_catalog = stage / "local-cardvision.json"
            with local_catalog.open("x") as output:
                json.dump(projection, output, sort_keys=True)
            catalog = catalog_api.load_catalog(local_catalog)
            session = onnx_api.create_session(model, providers=["CPUExecutionProvider"])
            started = time.monotonic()

            def build_progress(done: int, total: int) -> None:
                if (
                    artwork_hash is not None
                    and shutil.disk_usage(stage).free < 2 * 1024**3
                ):
                    raise ValueError(
                        "artwork builder free-disk reserve would be crossed"
                    )
                if (
                    approved is not None
                    and done % 128 == 0
                    and shutil.disk_usage(stage).free
                    < approved["limits"]["free_reserve_bytes"] + 256 * 1024**2
                ):
                    raise ValueError(
                        "approved builder free-disk reserve would be crossed"
                    )
                progress(done, total)

            result = build_api.build_bank(
                catalog,
                args.references,
                session,
                model=MODEL_HASH,
                version=(
                    base_document["version"] + 1
                    if base_document is not None
                    else (2 if complete else 1)
                ),
                base=base_document,
                tau=0.62,
                contract="full128",
                progress=build_progress,
            )
            elapsed = time.monotonic() - started
            if (
                approved is not None
                and shutil.disk_usage(stage).free
                < approved["limits"]["free_reserve_bytes"] + 256 * 1024**2
            ):
                raise ValueError("approved builder free-disk reserve would be crossed")
            bank_path, groups_path = build_api.write_bank(
                result.bank, catalog, stage / "bank.json"
            )
            ids, vectors, document = bank_api.load_bank(bank_path)
            if (
                len(ids) != len(by_id)
                or set(ids) != set(by_id)
                or tuple(vectors.shape) != (len(ids), 128)
                or not np.isfinite(vectors).all()
                or not np.allclose(np.linalg.norm(vectors, axis=1), 1, atol=0.005)
            ):
                raise ValueError(
                    "built bank fails consumer shape/identity/finiteness checks"
                )
            for entry in document["entries"]:
                if entry["artV"] != by_id[entry["cardId"]]["sha256"][:16]:
                    raise ValueError("bank image hash differs from verified reference")
            base_rows = (
                {row["cardId"]: row for row in base_document["entries"]}
                if base_document is not None
                else {}
            )
            for row in document["entries"]:
                old = base_rows.get(row["cardId"])
                if (
                    old is not None
                    and old.get("artV") == row["artV"]
                    and old["vec"] != row["vec"]
                ):
                    raise ValueError("unchanged baseline image vector was modified")
            art_report = art_api.check_bank_art(document, catalog, args.references)
            if len(art_report.matching) != len(ids):
                raise ValueError("bank/image consumer round trip failed")
            report: dict[str, Any] = {
                "schema_version": 1,
                "reference_mode": reference_report.get("reference_mode", "full-card"),
                "artwork_proposal_sha256": artwork_hash,
                "complete_inventory_sha256": reference_report.get(
                    "complete_inventory_sha256"
                ),
                "budget": budget,
                "base_sha256": hashlib.sha256(args.base.read_bytes()).hexdigest()
                if args.base is not None
                else None,
                "reused_count": len(result.reused),
                "reembedded_count": len(result.reembedded),
                "upstream_commit": PIN,
                "recognizer_sha256": MODEL_HASH,
                "reference_manifest_sha256": hashlib.sha256(
                    reference_bytes
                ).hexdigest(),
                "projection_sha256": hashlib.sha256(projection_bytes).hexdigest(),
                "script_sha256": hashlib.sha256(
                    Path(__file__).read_bytes()
                ).hexdigest(),
                "preprocessing": "full128; upstream 16 deterministic views, unchanged",
                "entry_count": len(ids),
                "dimension": 128,
                "build_seconds": elapsed,
                "bank_bytes": bank_path.stat().st_size,
                "bank_sha256": hashlib.sha256(bank_path.read_bytes()).hexdigest(),
                "groups_sha256": hashlib.sha256(groups_path.read_bytes()).hexdigest(),
                "providers": session.get_providers(),
                "versions": {
                    n: importlib.metadata.version(n)
                    for n in ("cardvision", "Pillow", "numpy", "onnxruntime")
                },
                "reference_round_trip_passed": True,
                "suspects": vars(art_report.suspects),
                "tabletop_accuracy_measured": False,
                "distribution_approved": False,
            }
            with (stage / "bank-provenance.json").open("x") as output:
                json.dump(report, output, indent=2)
            args.output.symlink_to(stage.name, target_is_directory=True)
            published = True
            try:
                print(json.dumps(report, sort_keys=True))
            except BrokenPipeError:
                pass
    except (OSError, ValueError, KeyError, sqlite3.Error) as error:
        print(f"scryframe-build-reference-bank: {error}", file=sys.stderr)
        return 1
    finally:
        if stage is not None and not published:
            shutil.rmtree(stage)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
