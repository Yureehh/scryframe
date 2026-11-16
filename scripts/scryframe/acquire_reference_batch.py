"""Acquire at most 500 English full-card references for an explicit Modern name list.

Run with the isolated CardVision interpreter (Pillow is used only for validation).
Names discover candidates; Oracle IDs, never names, define their identity groups.
"""

import argparse
import fcntl
import hashlib
import http.client
import importlib
import json
import os
import re
import shutil
import signal
import sqlite3
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
import warnings
from collections.abc import Iterator
from concurrent.futures import Future, ThreadPoolExecutor, as_completed
from contextlib import contextmanager
from pathlib import Path
from types import SimpleNamespace
from typing import Any
from urllib.parse import urljoin, urlsplit
from uuid import UUID

MAX_IMAGE = 3 * 1024 * 1024
MAX_TOTAL = 128 * 1024 * 1024
MAX_PIXELS = 16_000_000
RESERVE = 2 * 1024**3
HOST = "cards.scryfall.io"


def validate_url(url: str) -> None:
    """Reject credentials, ports and unreviewed origins, including redirects."""
    parsed = urlsplit(url)
    if (
        parsed.scheme != "https"
        or parsed.hostname != HOST
        or parsed.port not in (None, 443)
        or parsed.username is not None
        or parsed.password is not None
        or parsed.fragment
    ):
        raise ValueError("reference URL must use the reviewed Scryfall image origin")


class ImageRedirect(urllib.request.HTTPRedirectHandler):
    """Validate before following any image redirect."""

    def redirect_request(
        self, req: Any, fp: Any, code: int, msg: str, headers: Any, newurl: str
    ) -> Any:
        validate_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


class PersistentImages:
    """Reuse one verified-origin HTTPS connection; use one client per worker."""

    def __init__(self) -> None:
        self.connection: http.client.HTTPSConnection | None = None

    def close(self) -> None:
        """Release the connection, including after a partial or failed response."""
        if self.connection is not None:
            self.connection.close()
            self.connection = None

    @contextmanager
    def open(self, request: urllib.request.Request, *, timeout: int) -> Iterator[Any]:
        """Preserve the existing bounded-reader contract without page-origin access."""
        response: http.client.HTTPResponse | None = None
        url = request.full_url
        try:
            for redirect in range(4):
                validate_url(url)
                if self.connection is None:
                    self.connection = http.client.HTTPSConnection(HOST, timeout=timeout)
                parsed = urlsplit(url)
                path = parsed.path or "/"
                if parsed.query:
                    path += "?" + parsed.query
                self.connection.request(
                    "GET", path, headers=dict(request.header_items())
                )
                response = self.connection.getresponse()
                if response.status in (301, 302, 303, 307, 308):
                    location = response.headers.get("Location")
                    if not location or redirect == 3:
                        raise ValueError(
                            "missing image redirect or redirect limit exceeded"
                        )
                    destination = urljoin(url, location)
                    validate_url(destination)
                    self.close()
                    response.close()
                    url = destination
                    continue
                if response.status != 200:
                    raise urllib.error.HTTPError(
                        url, response.status, response.reason, response.headers, None
                    )
                yield SimpleNamespace(
                    url=url, headers=response.headers, read=response.read
                )
                return
        except urllib.error.HTTPError:
            self.close()
            raise
        except (OSError, http.client.HTTPException) as error:
            self.close()
            raise urllib.error.URLError(error) from error
        finally:
            if response is not None:
                if not response.isclosed():
                    self.close()
                response.close()


def choose(
    source: Path, names: list[str], *, allow_sagas: bool = False
) -> tuple[list[dict[str, Any]], list[str]]:
    """Choose one deterministic paper printing per requested, unambiguous Oracle ID."""
    if (
        not names
        or len(names) > 500
        or any(not isinstance(name, str) or not name for name in names)
        or len(set(names)) != len(names)
    ):
        raise ValueError("name list must contain 1–500 distinct names")
    wanted = set(names)
    candidates: dict[str, list[dict[str, Any]]] = {}
    with source.open() as incoming:
        for line in incoming:
            card = json.loads(line)
            if (
                card.get("name") not in wanted
                or card.get("lang") != "en"
                or card.get("layout")
                not in ({"normal", "saga"} if allow_sagas else {"normal"})
                or card.get("card_faces")
                or card.get("legalities", {}).get("modern") != "legal"
                or card.get("image_status") not in {"highres_scan", "lowres"}
                or "paper" not in card.get("games", [])
                or not card.get("oracle_id")
                or not card.get("image_uris", {}).get("normal")
            ):
                continue
            if str(UUID(card["id"])) != card["id"]:
                raise ValueError("printing ID must be a canonical UUID")
            candidates.setdefault(card["name"], []).append(card)
    selected = []
    for name in sorted(candidates):
        options = candidates[name]
        if len({c["oracle_id"] for c in options}) != 1:
            raise ValueError(f"ambiguous underlying identity for {name}")
        # Ordinary early printings are a reproducible default, not measured art popularity.
        selected.append(
            min(
                options,
                key=lambda c: (
                    bool(c.get("promo")),
                    bool(c.get("full_art")),
                    bool(c.get("textless")),
                    bool(c.get("frame_effects")),
                    c.get("released_at", "9999"),
                    c["id"],
                ),
            )
        )
    return selected, sorted(wanted - candidates.keys())


def download(
    url: str,
    target: Path,
    *,
    maximum: int = MAX_IMAGE,
    client: PersistentImages | None = None,
) -> dict[str, Any]:
    """Fetch bounded bytes with three attempts and bounded Retry-After handling."""
    validate_url(url)
    if not 1 <= maximum <= MAX_IMAGE:
        raise ValueError("image budget exhausted or invalid")
    opener = (
        client if client is not None else urllib.request.build_opener(ImageRedirect())
    )
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Scryframe/0.1 (+https://github.com/Yureehh/oracle_suite)",
            "Accept": "image/jpeg,image/png,image/webp",
        },
    )
    for attempt in range(3):
        try:
            with opener.open(request, timeout=20) as response:
                data = response.read(maximum + 1)
                if not data or len(data) > maximum:
                    raise ValueError("image is empty or exceeds image/batch budget")
                content_type = response.headers.get_content_type()
                if content_type not in {"image/jpeg", "image/png", "image/webp"}:
                    raise ValueError("unsupported image content type")
                record = {
                    "url": url,
                    "resolved_url": response.url,
                    "content_type": content_type,
                    "etag": response.headers.get("ETag"),
                    "last_modified": response.headers.get("Last-Modified"),
                    "bytes": len(data),
                    "attempts": attempt + 1,
                    "sha256": hashlib.sha256(data).hexdigest(),
                }
            with target.open("xb") as output:
                output.write(data)
            return record
        except urllib.error.HTTPError as error:
            if error.code not in {429, 500, 502, 503, 504} or attempt == 2:
                raise
            retry = error.headers.get("Retry-After", "")
            if retry and (not retry.isdigit() or int(retry) > 30):
                raise ValueError(
                    "Retry-After requires a later operator retry"
                ) from error
            time.sleep(max(2**attempt, int(retry or "0")))
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if attempt == 2:
                raise
            time.sleep(2**attempt)
    raise AssertionError("retry loop did not return or raise")


def validate_image(target: Path, image: Any) -> dict[str, int]:
    """Bound decoded allocation and fully decode before publishing reference bytes."""
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", image.DecompressionBombWarning)
            with image.open(target) as decoded:
                if (
                    decoded.format not in {"JPEG", "PNG", "WEBP"}
                    or not (
                        100 <= decoded.width <= 4096 and 100 <= decoded.height <= 4096
                    )
                    or decoded.width * decoded.height > MAX_PIXELS
                ):
                    raise ValueError("invalid reference format or dimensions")
                # Header verification alone can accept truncated JPEG pixel data.
                decoded.load()
                return {"width": decoded.width, "height": decoded.height}
    except (image.DecompressionBombError, image.DecompressionBombWarning) as error:
        raise ValueError("reference exceeds decoded pixel limit") from error


def _complete_inputs(
    inventory: Path, approval_path: Path, opening_path: Path
) -> tuple[dict[str, Any], dict[str, Any], dict[str, Any], list[dict[str, Any]]]:
    raw = (inventory / "manifest.json").read_bytes()
    manifest = json.loads(raw)
    approval_bytes = approval_path.read_bytes()
    approval = json.loads(approval_bytes)
    opening = json.loads(opening_path.read_bytes())
    digest = hashlib.sha256(raw).hexdigest()
    if (
        approval.get("approved") is not True
        or approval.get("manifest_sha256") != digest
        or opening.get("approved_manifest_sha256") != digest
        or opening.get("approval_sha256") != hashlib.sha256(approval_bytes).hexdigest()
        or manifest.get("metadata_complete") is not True
        or manifest.get("deficits", 0) != 0
    ):
        raise ValueError("inventory, approval or opening budget is not verified")
    limits = approval["limits"]
    ceilings = {
        "image_bytes": 8 * 1024**3,
        "per_image_bytes": MAX_IMAGE,
        "reference_limit": 61000,
        "temporary_bytes": 16 * 1024**3,
        "cumulative_seconds": 172800,
    }
    for key, maximum in ceilings.items():
        if type(limits.get(key)) is not int or not 1 <= limits[key] <= maximum:
            raise ValueError(f"invalid approved {key}")
    if (
        type(limits.get("free_reserve_bytes")) is not int
        or limits["free_reserve_bytes"] < 8 * 1024**3
    ):
        raise ValueError("approved disk reserve must be at least 8 GiB")
    if limits["temporary_bytes"] < limits["image_bytes"] + 512 * 1024**2:
        raise ValueError("temporary budget cannot hold images and bounded metadata")
    for key in ("charged_image_bytes", "charged_seconds"):
        if type(opening.get(key)) is not int or opening[key] < 0:
            raise ValueError("invalid opening budget charge")
    for name in ("references.jsonl", "identities.jsonl", "deficits.jsonl"):
        source = inventory / name
        if source.stat().st_size > 256 * 1024**2:
            raise ValueError("inventory metadata exceeds file bound")
        if hashlib.sha256(source.read_bytes()).hexdigest() != manifest["files"][name]:
            raise ValueError("inventory metadata hash mismatch")
    refs: list[dict[str, Any]] = []
    with (inventory / "references.jsonl").open() as stream:
        for line in stream:
            if len(line) > 1024**2:
                raise ValueError("reference metadata line exceeds bound")
            row = json.loads(line)
            if not re.fullmatch(r"[0-9a-f]{64}", row["id"]):
                raise ValueError("reference ID must be a 64-character digest")
            validate_url(row["image_url"])
            refs.append(row)
            if len(refs) > limits["reference_limit"]:
                raise ValueError("approved reference count exceeded")
    if (
        not refs
        or len(refs) != manifest["references"]
        or len({r["id"] for r in refs}) != len(refs)
    ):
        raise ValueError("reference count or uniqueness mismatch")
    header = {
        "schema": "scryframe-complete-acquisition-v1",
        "manifest_sha256": digest,
        "approval_sha256": hashlib.sha256(approval_bytes).hexdigest(),
        "opening_sha256": hashlib.sha256(opening_path.read_bytes()).hexdigest(),
        "limits": limits,
    }
    return header, limits, opening, sorted(refs, key=lambda r: r["id"])


def acquire_complete(
    inventory: Path,
    approval: Path,
    opening_path: Path,
    workdir: Path,
    output: Path,
    *,
    resume: bool = False,
    max_new: int = 512,
) -> dict[str, Any]:
    """Acquire a bounded resumable slice; publish only exact complete coverage.

    The private SQLite checkpoint accounts for transfer reservations and interrupted
    runs. It is job state, not an experiment tracker. Research execution is on macOS.
    """
    started = time.monotonic()
    if not 0 <= max_new <= 512:
        raise ValueError("max_new must be between zero and 512")
    header, limits, opening, refs = _complete_inputs(inventory, approval, opening_path)
    repo = Path(__file__).resolve().parents[2]
    if any(p.resolve().is_relative_to(repo) for p in (workdir, output)):
        raise ValueError("reference outputs must remain outside Git")
    if workdir.is_symlink() or output.exists() or output.is_symlink():
        raise FileExistsError("workspace symlink or occupied output")
    if resume:
        if json.loads((workdir / "job.json").read_bytes()) != header:
            raise ValueError("resume workspace belongs to different approved inputs")
        if not (workdir / "checkpoint.sqlite3").is_file():
            raise ValueError("resume checkpoint missing")
    else:
        workdir.mkdir(parents=True)
        with (workdir / "job.json").open("x") as stream:
            json.dump(header, stream, sort_keys=True)
        (workdir / "images").mkdir()
    images = workdir / "images"
    if images.is_symlink() or not images.is_dir():
        raise ValueError("invalid workspace image directory")
    clients: list[PersistentImages] = []
    clients_lock = threading.Lock()
    local = threading.local()
    stage: Path | None = None
    published = False
    previous_alarm: Any = None
    run_id: int | None = None
    image: Any = importlib.import_module("PIL.Image")
    image.MAX_IMAGE_PIXELS = MAX_PIXELS
    with (workdir / "lock").open("a+b") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        db = sqlite3.connect(workdir / "checkpoint.sqlite3")
        try:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS attempts (
                  attempt INTEGER PRIMARY KEY, id TEXT NOT NULL, status TEXT NOT NULL,
                  charged_bytes INTEGER NOT NULL, record TEXT);
                CREATE TABLE IF NOT EXISTS runs (
                  run INTEGER PRIMARY KEY, seconds REAL NOT NULL, script_sha256 TEXT NOT NULL);
                CREATE TABLE IF NOT EXISTS publication_stages (path TEXT PRIMARY KEY);
            """)
            for (saved_stage,) in db.execute("SELECT path FROM publication_stages"):
                old_stage = Path(saved_stage)
                if (
                    old_stage.is_symlink()
                    or old_stage.parent.resolve() != output.parent.resolve()
                    or not old_stage.name.startswith(".scf-complete-references-")
                ):
                    raise ValueError("invalid owned publication staging path")
                if old_stage.exists():
                    shutil.rmtree(old_stage)
            db.execute("DELETE FROM publication_stages")
            ref_by_id = {r["id"]: r for r in refs}
            for (rid,) in db.execute("SELECT id FROM attempts WHERE status='reserved'"):
                if rid not in ref_by_id:
                    raise ValueError("unknown reserved reference in checkpoint")
                (images / (rid + ".image")).unlink(missing_ok=True)
            db.execute("UPDATE attempts SET status='abandoned' WHERE status='reserved'")
            db.commit()
            completed = {
                rid: json.loads(record)
                for rid, record in db.execute(
                    "SELECT id,record FROM attempts WHERE status='done'"
                )
            }
            if not completed.keys() <= ref_by_id.keys():
                raise ValueError("unknown completed reference in checkpoint")
            for rid, record in completed.items():
                path = images / (rid + ".image")
                if path.is_symlink() or path.stat().st_size != record["bytes"]:
                    raise ValueError("completed reference file changed")
            temporary_used = sum(
                (Path(base) / name).stat().st_size
                for base, _, names in os.walk(workdir)
                for name in names
            )
            charged = (
                opening["charged_image_bytes"]
                + db.execute(
                    "SELECT COALESCE(SUM(charged_bytes),0) FROM attempts"
                ).fetchone()[0]
            )
            initial_charge = charged
            seconds_used = (
                opening["charged_seconds"]
                + db.execute("SELECT COALESCE(SUM(seconds),0) FROM runs").fetchone()[0]
            )
            seconds = min(600, int(limits["cumulative_seconds"] - seconds_used))
            if seconds < 1 or charged >= limits["image_bytes"]:
                raise ValueError("approved cumulative time/image budget exhausted")
            cursor = db.execute(
                "INSERT INTO runs(seconds,script_sha256) VALUES (?,?)",
                (seconds, hashlib.sha256(Path(__file__).read_bytes()).hexdigest()),
            )
            run_id = cursor.lastrowid
            assert run_id is not None
            db.commit()
            previous_alarm = signal.signal(signal.SIGALRM, signal.SIG_DFL)
            remaining_seconds = int(seconds - (time.monotonic() - started))
            if remaining_seconds < 1:
                raise ValueError("approved remaining execution time exhausted")
            signal.alarm(remaining_seconds)
            pending_rows = iter([r for r in refs if r["id"] not in completed][:max_new])

            def acquire(row: dict[str, Any], maximum: int) -> dict[str, Any]:
                if not hasattr(local, "client"):
                    local.client = PersistentImages()
                    with clients_lock:
                        clients.append(local.client)
                target = images / (row["id"] + ".image")
                with tempfile.TemporaryDirectory(
                    prefix=".transfer-", dir=images
                ) as temporary:
                    partial = Path(temporary) / "image"
                    record = download(
                        row["image_url"], partial, maximum=maximum, client=local.client
                    )
                    record.update(validate_image(partial, image))
                    os.link(partial, target)
                record.update(
                    reference_id=row["id"],
                    parent_id=row["parent_id"],
                    printing_id=row["printing_id"],
                    surface=row["surface"],
                    printing_ids=row["printing_ids"],
                    lang="en",
                    artist=row.get("artist"),
                    image_status=row.get("image_status"),
                    path="images/" + target.name,
                )
                return record

            error: Exception | None = None
            with ThreadPoolExecutor(max_workers=4) as pool:
                jobs: dict[Future[dict[str, Any]], tuple[int, dict[str, Any], int]] = {}

                def submit_next() -> None:
                    nonlocal charged
                    row = next(pending_rows, None)
                    if row is None:
                        return
                    available = limits["image_bytes"] - charged
                    maximum = min(limits["per_image_bytes"], available // 3 - 1)
                    if maximum < 1:
                        raise ValueError("approved image budget exhausted")
                    reservation = 3 * (maximum + 1)
                    if (
                        temporary_used
                        + charged
                        - initial_charge
                        + reservation
                        + 256 * 1024**2
                        > limits["temporary_bytes"]
                    ):
                        raise ValueError("approved temporary-storage budget exhausted")
                    if (
                        shutil.disk_usage(workdir).free
                        < limits["free_reserve_bytes"] + 4 * reservation
                    ):
                        raise ValueError("approved free-disk reserve would be crossed")
                    cursor = db.execute(
                        "INSERT INTO attempts(id,status,charged_bytes) VALUES (?,'reserved',?)",
                        (row["id"], reservation),
                    )
                    attempt_id = cursor.lastrowid
                    assert attempt_id is not None
                    db.commit()
                    charged += reservation
                    jobs[pool.submit(acquire, row, maximum)] = (
                        attempt_id,
                        row,
                        reservation,
                    )

                for _ in range(min(4, max_new)):
                    try:
                        submit_next()
                    except Exception as exc:
                        error = exc
                        break
                while jobs:
                    future = next(as_completed(jobs))
                    attempt_id, row, reservation = jobs.pop(future)
                    try:
                        record = future.result()
                        attempts = record.get("attempts", 1)
                        if not 1 <= attempts <= 3:
                            raise ValueError("invalid transfer attempt count")
                        # Unknown failed bodies remain conservatively charged at the reserved maximum.
                        actual_charge = (reservation // 3) * (attempts - 1) + record[
                            "bytes"
                        ]
                        if not 0 < actual_charge <= reservation:
                            raise ValueError("transfer exceeds reserved budget")
                        db.execute(
                            "UPDATE attempts SET status='done',charged_bytes=?,record=? WHERE attempt=?",
                            (
                                actual_charge,
                                json.dumps(record, sort_keys=True),
                                attempt_id,
                            ),
                        )
                        charged -= reservation - actual_charge
                        completed[row["id"]] = record
                    except Exception as exc:
                        db.execute(
                            "UPDATE attempts SET status='failed' WHERE attempt=?",
                            (attempt_id,),
                        )
                        error = error or exc
                    db.commit()
                    if error is None:
                        try:
                            submit_next()
                        except Exception as exc:
                            error = exc
            if error is not None:
                raise error
            if len(completed) == len(refs):
                output.parent.mkdir(parents=True, exist_ok=True)
                stage = Path(
                    tempfile.mkdtemp(
                        prefix=".scf-complete-references-", dir=output.parent
                    )
                )
                db.execute(
                    "INSERT INTO publication_stages(path) VALUES (?)",
                    (str(stage.resolve()),),
                )
                db.commit()
                (stage / "images").mkdir()
                for rid, record in completed.items():
                    path = images / (rid + ".image")
                    if (
                        hashlib.sha256(path.read_bytes()).hexdigest()
                        != record["sha256"]
                    ):
                        raise ValueError("completed reference hash changed")
                    os.link(path, stage / record["path"])
                records = [completed[r["id"]] for r in refs]
                report = {
                    "schema_version": 2,
                    "complete_inventory_sha256": header["manifest_sha256"],
                    "approval_sha256": header["approval_sha256"],
                    "references": records,
                    "limits": limits,
                    "charged_image_bytes": charged,
                    "workdir": str(workdir.resolve()),
                    "distribution_approved": False,
                }
                with (stage / "references.json").open("x") as stream:
                    json.dump(report, stream, sort_keys=True)
                output.symlink_to(
                    os.path.relpath(stage, output.parent), target_is_directory=True
                )
                published = True
            return {
                "completed": len(completed),
                "target": len(refs),
                "published": published,
                "charged_image_bytes": charged,
                "workspace": str(workdir),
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
            for client in clients:
                client.close()
            if stage is not None and not published:
                shutil.rmtree(stage)


def inventory_main() -> int:
    """Acquire one resumable complete-inventory slice with an explicit approval."""
    parser = argparse.ArgumentParser(
        description="Approved complete Modern reference acquisition"
    )
    parser.add_argument("--inventory", type=Path, required=True)
    parser.add_argument("--approval", type=Path, required=True)
    parser.add_argument("--opening-budget", type=Path, required=True)
    parser.add_argument("--workdir", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--resume", action="store_true")
    parser.add_argument("--max-new", type=int, default=512)
    parser.add_argument("--until-complete", action="store_true")
    args = parser.parse_args()
    if args.until_complete and args.max_new < 1:
        parser.error("--until-complete needs at least one new reference per slice")
    previous = -1
    resume = args.resume
    try:
        while True:
            result = acquire_complete(
                args.inventory,
                args.approval,
                args.opening_budget,
                args.workdir,
                args.output,
                resume=resume,
                max_new=args.max_new,
            )
            try:
                print(json.dumps(result, sort_keys=True), flush=True)
            except BrokenPipeError:
                pass
            if not args.until_complete or result["published"]:
                return 0
            if result["completed"] <= previous:
                raise ValueError("acquisition stopped making progress")
            previous = result["completed"]
            resume = True
    except (OSError, ValueError, KeyError, sqlite3.Error) as error:
        print(f"scryframe-complete-references: {error}", file=sys.stderr)
        return 1


def acquire_artwork(proposal: Path, approval: Path, output: Path) -> dict[str, Any]:
    """Acquire only the separately approved, hashed artwork pilot using this downloader."""
    raw = proposal.read_bytes()
    plan = json.loads(raw)
    consent = json.loads(approval.read_text())
    rows = plan["references"]
    if (
        consent.get("approved") is not True
        or consent.get("manifest_sha256") != hashlib.sha256(raw).hexdigest()
        or len(rows) != 500
        or len({r["parent_id"] for r in rows}) != 500
        or len({r["printing_id"] for r in rows}) != 500
        or plan.get("deficits")
        or plan["limits"]
        != {
            "references": 500,
            "image_bytes": MAX_TOTAL,
            "per_image_bytes": MAX_IMAGE,
            "free_reserve_bytes": RESERVE,
        }
    ):
        raise ValueError("artwork inputs differ from approved pilot")
    for row in rows:
        validate_url(row["image_url"])
        if (
            row["lang"] != "en"
            or row["face"] != 0
            or not re.fullmatch(r"[0-9a-f-]{36}", row["printing_id"])
            or not urlsplit(row["image_url"]).path.startswith("/art_crop/")
        ):
            raise ValueError("invalid artwork reference")
    destination = output.resolve()
    if destination.is_relative_to(Path(__file__).resolve().parents[2]):
        raise ValueError("artwork output must remain outside Git")
    if output.exists() or output.is_symlink():
        raise FileExistsError(output)
    image: Any = importlib.import_module("PIL.Image")
    image.MAX_IMAGE_PIXELS = MAX_PIXELS
    stage = Path(tempfile.mkdtemp(prefix=".scf-artwork-", dir=output.parent))
    client = PersistentImages()
    try:
        (stage / "images").mkdir()
        records = []
        total = 0
        for index, row in enumerate(rows, 1):
            if shutil.disk_usage(stage).free < RESERVE + MAX_IMAGE:
                raise ValueError("2 GiB artwork reserve would be crossed")
            remaining = MAX_TOTAL - total
            if remaining <= 0:
                raise ValueError("artwork byte budget exhausted")
            target = stage / "images" / (row["printing_id"] + ".image")
            record = download(
                row["image_url"],
                target,
                maximum=min(MAX_IMAGE, remaining),
                client=client,
            )
            total += record["bytes"]
            record.update(validate_image(target, image))
            record.update(row)
            record.update(path="images/" + target.name, surface=0)
            records.append(record)
            if index % 10 == 0:
                try:
                    print(f"artwork references: {index}/500", flush=True)
                except BrokenPipeError:
                    pass
            time.sleep(0.125)
        report = {
            "schema_version": 1,
            "reference_mode": "artwork",
            "manifest_sha256": hashlib.sha256(raw).hexdigest(),
            "approval_sha256": hashlib.sha256(approval.read_bytes()).hexdigest(),
            "references": records,
            "total_bytes": total,
            "distribution_approved": False,
        }
        with (stage / "references.json").open("x") as stream:
            json.dump(report, stream, indent=2)
        output.symlink_to(stage.name, target_is_directory=True)
        return report
    finally:
        client.close()
        if not output.is_symlink() or output.resolve() != stage:
            shutil.rmtree(stage)


def main() -> int:
    """Publish one complete private batch; never overwrite an existing generation."""
    if "--inventory" in sys.argv[1:]:
        return inventory_main()
    if "--artwork-proposal" in sys.argv[1:]:
        parser = argparse.ArgumentParser(description="Approved private artwork pilot")
        parser.add_argument("--artwork-proposal", type=Path, required=True)
        parser.add_argument("--approval", type=Path, required=True)
        parser.add_argument("--output", type=Path, required=True)
        args = parser.parse_args()
        acquire_artwork(args.artwork_proposal, args.approval, args.output)
        return 0
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="selected raw Scryfall JSONL")
    parser.add_argument("names", type=Path, help="provenance JSON with a names list")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--allow-single-faced-sagas", action="store_true")
    parser.add_argument("--selection-manifest", type=Path)
    args = parser.parse_args()
    stage = None
    published = False
    try:
        inputs = json.loads(args.names.read_text())
        cards, excluded = choose(
            args.source, inputs["names"], allow_sagas=args.allow_single_faced_sagas
        )
        if not cards or excluded:
            raise ValueError(f"missing supported reference candidates: {excluded}")
        approved_hash = None
        if len(cards) > 256 and args.selection_manifest is None:
            raise ValueError(
                "more than 256 references requires a frozen selection manifest"
            )
        if args.selection_manifest is not None:
            approved_bytes = args.selection_manifest.read_bytes()
            approved_hash = hashlib.sha256(approved_bytes).hexdigest()
            approved = json.loads(approved_bytes)
            expected = approved["selection"]["selected"]
            source_digest = hashlib.sha256()
            with args.source.open("rb") as incoming:
                for chunk in iter(lambda: incoming.read(1024 * 1024), b""):
                    source_digest.update(chunk)
            source_hash = source_digest.hexdigest()
            actual = {
                c["id"]: (c["oracle_id"], c["name"], c["image_uris"]["normal"])
                for c in cards
            }
            frozen = {
                c["reference_printing_id"]: (
                    c["oracle_id"],
                    c["name"],
                    c["reference_image_url"],
                )
                for c in expected
            }
            if (
                len(expected) != 500
                or len(frozen) != 500
                or actual != frozen
                or inputs.get("selection_source_sha256") != approved_hash
                or source_hash != approved["bulk_sha256"]
            ):
                raise ValueError(
                    "reference inputs differ from the frozen 500 selection"
                )
        image: Any = importlib.import_module("PIL.Image")
        image.MAX_IMAGE_PIXELS = MAX_PIXELS
        args.output.parent.mkdir(parents=True, exist_ok=True)
        if args.output.exists() or args.output.is_symlink():
            raise FileExistsError(args.output)
        stage = Path(tempfile.mkdtemp(prefix=".scf-reference-", dir=args.output.parent))
        (stage / "images").mkdir()
        records = []
        total_bytes = 0
        started = time.monotonic()
        for index, card in enumerate(cards, 1):
            if shutil.disk_usage(stage).free < RESERVE + MAX_IMAGE:
                raise ValueError("2 GiB free-disk reserve would be crossed")
            filename = card["id"] + ".image"
            target = stage / "images" / filename
            remaining = MAX_TOTAL - total_bytes
            if remaining <= 0:
                raise ValueError("128 MiB image budget exhausted")
            record = download(
                card["image_uris"]["normal"], target, maximum=min(MAX_IMAGE, remaining)
            )
            total_bytes += record["bytes"]
            if total_bytes > MAX_TOTAL:
                raise ValueError("128 MiB image budget exceeded")
            record.update(validate_image(target, image))
            record.update(
                printing_id=card["id"],
                oracle_id=card["oracle_id"],
                illustration_id=card.get("illustration_id"),
                name=card["name"],
                lang=card["lang"],
                artist=card.get("artist"),
                path="images/" + filename,
            )
            records.append(record)
            if index % 10 == 0 or index == len(cards):
                try:
                    print(f"references: {index}/{len(cards)}", flush=True)
                except BrokenPipeError:
                    pass
            time.sleep(0.125)
        report = {
            "schema_version": 1,
            "input": inputs,
            "excluded_names": excluded,
            "single_faced_sagas_allowed": args.allow_single_faced_sagas,
            "approved_selection_sha256": approved_hash,
            "limits": {
                "image_bytes": MAX_IMAGE,
                "total_bytes": MAX_TOTAL,
                "free_reserve_bytes": RESERVE,
            },
            "selection_policy": "one ordinary early English paper printing per unambiguous Oracle ID",
            "references": records,
            "elapsed_seconds": time.monotonic() - started,
            "total_bytes": sum(r["bytes"] for r in records),
            "script_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
            "distribution_approved": False,
            "cleanup": "Delete images after verified bank work, retaining this manifest.",
        }
        with (stage / "references.json").open("x") as output:
            json.dump(report, output, indent=2, ensure_ascii=False)
        with (stage / "source.jsonl").open("x") as output:
            for card in cards:
                output.write(json.dumps(card, ensure_ascii=False) + "\n")
        with (stage / "selection.json").open("x") as output:
            json.dump(sorted(c["id"] for c in cards), output)
        args.output.symlink_to(stage.name, target_is_directory=True)
        published = True
    except (OSError, ValueError, KeyError) as error:
        print(f"scryframe-reference-batch: {error}", file=sys.stderr)
        return 1
    finally:
        if stage is not None and not published:
            shutil.rmtree(stage)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
