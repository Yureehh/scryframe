"""Bounded Scryfall bulk acquisition; immutable snapshots contain metadata only."""

import argparse
import gzip
import hashlib
import http.client
import json
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import zlib
from dataclasses import asdict, dataclass
from datetime import UTC, datetime
from email.utils import parsedate_to_datetime
from importlib.metadata import version
from pathlib import Path
from typing import cast
from urllib.parse import urlsplit

from strixia_scryframe.catalog import CatalogError, Json, _json_bytes, _load, _object

MANIFEST_URL = "https://api.scryfall.com/bulk-data"
USER_AGENT = "Scryframe/0.1 (local research; github.com/Yureehh/oracle_suite)"


@dataclass(frozen=True)
class Limits:
    """Fixed workload bounds; changing them requires a new acquisition record."""

    compressed: int = 128 * 1024 * 1024
    expanded: int = 2 * 1024 * 1024 * 1024
    line: int = 1024 * 1024
    records: int = 1_000_000
    reserve: int = 2 * 1024 * 1024 * 1024
    timeout: float = 20
    deadline: float = 1800
    attempts: int = 4

    def __post_init__(self) -> None:
        if any(value <= 0 for value in asdict(self).values()):
            raise CatalogError("acquisition limits must be positive")


def _safe_url(url: str) -> str:
    parts = urlsplit(url)
    if (
        parts.scheme != "https"
        or parts.hostname not in {"api.scryfall.com", "data.scryfall.io"}
        or parts.port not in (None, 443)
        or parts.username
        or parts.password
        or parts.fragment
    ):
        raise CatalogError("bulk URL is outside reviewed HTTPS Scryfall origins")
    return url


class _Redirects(urllib.request.HTTPRedirectHandler):
    max_redirections = 4
    max_repeats = 2

    def redirect_request(
        self,
        req: urllib.request.Request,
        fp: object,
        code: int,
        msg: str,
        headers: object,
        newurl: str,
    ) -> urllib.request.Request | None:
        _safe_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)  # type: ignore[arg-type]


class _Client:
    def __init__(self, limits: Limits) -> None:
        self.limits = limits
        self.end = time.monotonic() + limits.deadline
        self.last = -float("inf")
        self.used: dict[str, int] = {}
        self.opener = urllib.request.build_opener(_Redirects())

    def check(self) -> None:
        if time.monotonic() >= self.end:
            raise CatalogError("bulk acquisition deadline exceeded")

    def wait(self, seconds: float) -> None:
        if seconds >= self.end - time.monotonic():
            raise CatalogError("retry delay exceeds acquisition deadline; retry later")
        time.sleep(max(0, seconds))

    def request(
        self, url: str, accept: str, etag: str | None = None
    ) -> http.client.HTTPResponse:
        _safe_url(url)
        headers = {
            "User-Agent": USER_AGENT,
            "Accept": accept,
            "Accept-Encoding": "identity",
        }
        if etag:
            headers["If-None-Match"] = etag
        for attempt in range(self.used.get(url, 0), self.limits.attempts):
            self.used[url] = attempt + 1
            self.check()
            self.wait(max(0, 0.1 - (time.monotonic() - self.last)))
            self.last = time.monotonic()
            try:
                response = cast(
                    http.client.HTTPResponse,
                    self.opener.open(
                        urllib.request.Request(url, headers=headers),
                        timeout=min(self.limits.timeout, self.end - time.monotonic()),
                    ),
                )
                if response.status != 200:
                    response.close()
                    raise CatalogError("unexpected bulk HTTP response")
                return response
            except urllib.error.HTTPError as exc:
                if exc.code == 304:
                    return cast(http.client.HTTPResponse, exc)
                retry = exc.code == 429 or 500 <= exc.code < 600
                delay = float(2**attempt)
                value = exc.headers.get("Retry-After")
                if value:
                    try:
                        delay = max(delay, float(value))
                    except ValueError:
                        try:
                            delay = max(
                                delay,
                                parsedate_to_datetime(value).timestamp() - time.time(),
                            )
                        except (TypeError, ValueError, OverflowError) as error:
                            exc.close()
                            raise CatalogError("invalid Retry-After") from error
                if exc.code == 429:
                    delay = max(delay, 30)
                code = exc.code
                exc.close()
                if not retry or attempt + 1 == self.limits.attempts:
                    raise CatalogError(
                        f"bulk HTTP {code}; acquisition stopped"
                    ) from exc
                self.wait(delay)
            except (urllib.error.URLError, TimeoutError, ConnectionError) as exc:
                if attempt + 1 == self.limits.attempts:
                    raise CatalogError(
                        "bulk connection failed after bounded attempts"
                    ) from exc
                self.wait(float(2**attempt))
        raise CatalogError("request attempt budget exhausted")


def _hash(path: Path, *, compressed: bool = False, maximum: int | None = None) -> str:
    digest = hashlib.sha256()
    size = 0
    with gzip.open(path, "rb") if compressed else path.open("rb") as source:
        for chunk in iter(lambda: source.read(65536), b""):
            size += len(chunk)
            if maximum is not None and size > maximum:
                raise CatalogError("cached snapshot exceeds current budget")
            digest.update(chunk)
    return digest.hexdigest()


def _unpack(
    source: Path, destination: Path, limits: Limits, client: _Client
) -> tuple[int, int]:
    expanded = count = 0
    with gzip.open(source, "rb") as zipped, destination.open("xb") as output:
        while line := zipped.readline(limits.line + 1):
            client.check()
            expanded += len(line)
            count += 1
            if (
                len(line) > limits.line
                or expanded > limits.expanded
                or count > limits.records
            ):
                raise CatalogError(
                    "bulk JSONL expansion, line or record limit exceeded"
                )
            _object(_load(line.decode("utf-8")), "bulk card")
            output.write(line)
    if not count:
        raise CatalogError("bulk snapshot contains no card records")
    return expanded, count


def acquire_snapshot(
    output: Path,
    *,
    cache: Path | None = None,
    limits: Limits | None = None,
    refresh: bool = False,
    bulk_type: str = "default_cards",
) -> dict[str, Json]:
    """Publish a fresh no-clobber snapshot, reusing only verified complete cache bytes.

    Interrupted downloads restart; arbitrary gzip byte-range resume is unsupported.
    A cache never becomes trusted merely because the server answers 304.
    """
    if bulk_type not in {"default_cards", "all_cards"}:
        raise CatalogError("unsupported bulk type")
    limits = limits or (
        Limits(compressed=512 * 1024 * 1024, expanded=6 * 1024**3)
        if bulk_type == "all_cards"
        else Limits()
    )
    client = _Client(limits)
    output.parent.mkdir(parents=True, exist_ok=True)
    if (
        shutil.disk_usage(output.parent).free
        < limits.reserve + limits.compressed + limits.expanded
    ):
        raise CatalogError("insufficient free disk for bounded snapshot and reserve")
    previous: dict[str, Json] | None = None
    if cache is not None:
        try:
            with (cache / "snapshot.json").open("rb") as metadata:
                payload = metadata.read(1024 * 1024 + 1)
            if len(payload) > 1024 * 1024:
                raise CatalogError("cached metadata exceeds 1 MiB")
            previous = _object(_load(payload.decode("utf-8")), "cached snapshot")
            if (
                _object(previous.get("bulk"), "cached bulk entry").get("type")
                != bulk_type
            ):
                raise CatalogError("cached bulk type differs from requested type")
            etag = previous.get("manifest_etag")
            if etag is not None and not isinstance(etag, str):
                raise CatalogError("cached ETag must be a string or null")
        except (ValueError, UnicodeError, RecursionError) as exc:
            raise CatalogError(f"invalid cached snapshot metadata: {exc}") from exc
        for name, field in (
            ("source.jsonl.gz", "compressed_sha256"),
            ("source.jsonl", "expanded_sha256"),
        ):
            bound = limits.compressed if name.endswith(".gz") else limits.expanded
            path = cache / name
            archived = name == "source.jsonl" and not path.exists()
            if archived:
                path = cache / "source.jsonl.gz"
            if not archived and path.stat().st_size > bound:
                raise CatalogError("cached snapshot exceeds current budget")
            if _hash(path, compressed=archived, maximum=bound) != previous.get(field):
                raise CatalogError("cached snapshot hash mismatch")
    stage = Path(tempfile.mkdtemp(prefix=".scf-bulk-", dir=output.parent))
    published = False
    try:
        checked_at = datetime.now(UTC).isoformat()
        cached_check = previous.get("manifest_checked_at") if previous else None
        age = (
            time.time() - datetime.fromisoformat(cached_check).timestamp()
            if isinstance(cached_check, str)
            else float("inf")
        )
        if previous and not refresh and 0 <= age < 86400:
            document = _object(previous.get("bulk"), "cached bulk entry")
            manifest_etag = previous.get("manifest_etag")
            checked_at = cast(str, cached_check)
        else:
            with client.request(
                MANIFEST_URL,
                "application/json",
                cast(str | None, previous.get("manifest_etag")) if previous else None,
            ) as response:
                if response.status == 304:
                    if previous is None:
                        raise CatalogError("304 without verified cache")
                    document = _object(previous.get("bulk"), "cached bulk entry")
                    manifest_etag = previous.get("manifest_etag")
                else:
                    payload = response.read(1024 * 1024 + 1)
                    if len(payload) > 1024 * 1024:
                        raise CatalogError("bulk discovery response exceeds 1 MiB")
                    manifest = _object(_load(payload.decode("utf-8")), "bulk manifest")
                    data = manifest.get("data")
                    if not isinstance(data, list):
                        raise CatalogError("bulk manifest data must be an array")
                    entries = [
                        v
                        for v in data
                        if isinstance(v, dict) and v.get("type") == bulk_type
                    ]
                    if len(entries) != 1:
                        raise CatalogError(f"expected exactly one {bulk_type} entry")
                    document = entries[0]
                    manifest_etag = response.headers.get("ETag")
        size = document.get("compressed_size")
        url = document.get("jsonl_download_uri")
        if (
            not isinstance(size, int)
            or isinstance(size, bool)
            or not 0 < size <= limits.compressed
        ):
            raise CatalogError("declared compressed size is missing or exceeds budget")
        if not isinstance(url, str):
            raise CatalogError("bulk entry lacks jsonl_download_uri")
        _safe_url(url)
        for key in ("id", "updated_at"):
            if not isinstance(document.get(key), str) or not document[key]:
                raise CatalogError(f"bulk entry lacks {key}")
        compressed = stage / "source.jsonl.gz"
        if previous and document == previous.get("bulk"):
            assert cache is not None
            shutil.copyfile(cache / "source.jsonl.gz", compressed)
        else:
            while True:
                try:
                    with (
                        client.request(url, "application/gzip") as response,
                        compressed.open("xb") as target,
                    ):
                        if response.status == 304:
                            raise CatalogError(
                                "unexpected download 304 without matching validator"
                            )
                        length = response.headers.get("Content-Length")
                        if length is not None and int(length) != size:
                            raise CatalogError(
                                "download Content-Length disagrees with manifest"
                            )
                        received = 0
                        while chunk := response.read(65536):
                            client.check()
                            received += len(chunk)
                            if received > size:
                                raise CatalogError(
                                    "download exceeds declared compressed size"
                                )
                            target.write(chunk)
                    break
                except (TimeoutError, ConnectionError, urllib.error.URLError) as exc:
                    compressed.unlink(missing_ok=True)
                    if client.used.get(url, 0) >= limits.attempts:
                        raise CatalogError(
                            "bulk read failed after bounded attempts"
                        ) from exc
                    client.wait(float(2 ** (client.used.get(url, 1) - 1)))
        if compressed.stat().st_size != size:
            raise CatalogError("download truncated or declared size mismatch")
        expanded, count = _unpack(compressed, stage / "source.jsonl", limits, client)
        try:
            revision = subprocess.run(
                ["git", "-C", str(Path(__file__).parent), "rev-parse", "HEAD"],
                capture_output=True,
                text=True,
                timeout=5,
            )
            status = subprocess.run(
                ["git", "-C", str(Path(__file__).parent), "status", "--porcelain"],
                capture_output=True,
                text=True,
                timeout=5,
            )
            commit = revision.stdout.strip() if revision.returncode == 0 else None
            dirty = bool(status.stdout.strip()) if status.returncode == 0 else None
        except (OSError, subprocess.TimeoutExpired):
            commit = dirty = None
        record: dict[str, Json] = {
            "schema_version": 1,
            "adapter_version": version("strixia-scryframe"),
            "code_commit": commit,
            "dirty_working_tree": dirty,
            "bulk": document,
            "manifest_etag": manifest_etag,
            "manifest_checked_at": checked_at,
            "cache_reused": bool(previous and document == previous.get("bulk")),
            "retrieved_at": datetime.now(UTC).isoformat(),
            "limits": cast(dict[str, Json], asdict(limits)),
            "compressed_sha256": _hash(compressed),
            "expanded_sha256": _hash(stage / "source.jsonl"),
            "expanded_bytes": expanded,
            "record_count": count,
            "adapter_source_sha256": _hash(Path(__file__)),
        }
        with (stage / "snapshot.json").open("xb") as target:
            target.write(_json_bytes(record))
        output.symlink_to(stage.name, target_is_directory=True)
        published = True
        return record
    except (
        ValueError,
        UnicodeError,
        RecursionError,
        EOFError,
        gzip.BadGzipFile,
        zlib.error,
        http.client.HTTPException,
    ) as exc:
        raise CatalogError(f"invalid or incomplete bulk snapshot: {exc}") from exc
    finally:
        if not published:
            shutil.rmtree(stage)


def main() -> int:
    """Run an explicit bounded metadata acquisition; never retrieve card images."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output", type=Path, required=True, help="fresh immutable snapshot path"
    )
    parser.add_argument(
        "--cache", type=Path, help="previous complete verified snapshot"
    )
    parser.add_argument(
        "--refresh",
        action="store_true",
        help="conditionally recheck metadata before its 24-hour cache expiry",
    )
    parser.add_argument(
        "--type",
        choices=("default_cards", "all_cards"),
        default="default_cards",
        help="all_cards uses approved 512 MiB/6 GiB bounds",
    )
    args = parser.parse_args()
    try:
        record = acquire_snapshot(
            args.output, cache=args.cache, refresh=args.refresh, bulk_type=args.type
        )
    except (CatalogError, OSError) as exc:
        print(f"scryframe-bulk: {exc}", file=sys.stderr)
        return 1
    try:
        print(json.dumps(record, sort_keys=True))
    except BrokenPipeError:
        pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
