"""Bulk transport contracts against a loopback server with fictional metadata."""

import gzip
import http.client
import json
import threading
import urllib.request
import urllib.response
from collections.abc import Iterator
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import cast

import pytest
from strixia_scryframe.bulk import (
    Limits,
    _Client,
    _Redirects,
    _safe_url,
    acquire_snapshot,
)
from strixia_scryframe.catalog import CatalogError


@pytest.fixture
def endpoint(monkeypatch: pytest.MonkeyPatch) -> Iterator[dict[str, object]]:
    body = gzip.compress(b'{"id":"fictional","name":"Owned fixture"}\n', mtime=0)
    state: dict[str, object] = {
        "body": body,
        "status": [],
        "requests": [],
        "size": len(body),
    }

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self) -> None:
            requests = cast(list[tuple[str, str | None, str | None]], state["requests"])
            requests.append(
                (
                    self.path,
                    self.headers.get("User-Agent"),
                    self.headers.get("If-None-Match"),
                )
            )
            statuses = cast(list[int], state["status"])
            code = statuses.pop(0) if statuses else 200
            self.send_response(code)
            self.send_header("ETag", '"fixture-v1"')
            if code == 429:
                self.send_header("Retry-After", "35")
            self.end_headers()
            if code != 200:
                return
            if self.path == "/bulk-data":
                self.wfile.write(
                    json.dumps(
                        {
                            "data": [
                                {
                                    "id": "bulk-fixture",
                                    "type": state.get("bulk_type", "default_cards"),
                                    "updated_at": "2026-10-21",
                                    "compressed_size": state["size"],
                                    "jsonl_download_uri": "https://data.scryfall.io/fixture.jsonl.gz",
                                }
                            ]
                        }
                    ).encode()
                )
            else:
                self.wfile.write(cast(bytes, state["body"]))

        def log_message(self, format: str, *args: object) -> None:
            pass

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    class LoopbackHTTPS(urllib.request.HTTPSHandler):
        def https_open(self, req: urllib.request.Request) -> http.client.HTTPResponse:
            # Test-only transport: keep production URLs/redirect validation, route bytes locally.
            connection = http.client.HTTPConnection("127.0.0.1", server.server_port)
            connection.request("GET", req.selector, headers=dict(req.header_items()))
            response = connection.getresponse()
            return cast(
                http.client.HTTPResponse,
                urllib.response.addinfourl(
                    response, response.headers, req.full_url, response.status
                ),
            )

    build = urllib.request.build_opener
    monkeypatch.setattr(
        urllib.request,
        "build_opener",
        lambda *handlers: build(LoopbackHTTPS(), *handlers),
    )
    waits: list[float] = []
    state["waits"] = waits
    monkeypatch.setattr(_Client, "wait", lambda self, delay: waits.append(delay))
    try:
        yield state
    finally:
        server.shutdown()
        server.server_close()
        thread.join()


def test_complete_snapshot_and_conditional_verified_cache(
    endpoint: dict[str, object], tmp_path: Path
) -> None:
    first = tmp_path / "first"
    result = acquire_snapshot(first)
    assert result["record_count"] == 1
    assert first.is_symlink()
    assert (first / "source.jsonl").read_bytes().startswith(b'{"id":')
    endpoint["status"] = [304]
    again = acquire_snapshot(tmp_path / "second", cache=first, refresh=True)
    assert again["expanded_sha256"] == result["expanded_sha256"]
    requests = cast(list[tuple[str, str, str | None]], endpoint["requests"])
    assert (
        len(requests) == 3
    )  # discovery, download, conditional discovery; no repeated bulk
    assert requests[-1][2] == '"fixture-v1"'
    assert all("Scryframe/" in request[1] for request in requests)


@pytest.mark.parametrize("failure", [None, "hash", "budget"])
def test_archived_cache_verifies_expanded_hash_and_bound_without_restoring_input(
    endpoint: dict[str, object], tmp_path: Path, failure: str | None
) -> None:
    cache = tmp_path / "first"
    acquire_snapshot(cache)
    (cache / "source.jsonl").unlink()
    if failure == "hash":
        metadata = json.loads((cache / "snapshot.json").read_bytes())
        metadata["expanded_sha256"] = "0" * 64
        (cache / "snapshot.json").write_text(json.dumps(metadata))
    limits = Limits(expanded=8) if failure == "budget" else Limits()
    output = tmp_path / "second"
    if failure:
        with pytest.raises(CatalogError, match="hash mismatch|exceeds current budget"):
            acquire_snapshot(output, cache=cache, limits=limits)
        assert not output.exists()
    else:
        acquire_snapshot(output, cache=cache, limits=limits)
        assert json.loads((output / "source.jsonl").read_bytes())["id"] == "fictional"
    assert not (cache / "source.jsonl").exists()
    assert len(cast(list[object], endpoint["requests"])) == 2


@pytest.mark.parametrize("status", [429, 503])
def test_retry_policy(endpoint: dict[str, object], tmp_path: Path, status: int) -> None:
    endpoint["status"] = [status, 200]
    acquire_snapshot(tmp_path / "retry")
    assert max(cast(list[float], endpoint["waits"])) >= (35 if status == 429 else 1)


@pytest.mark.parametrize(
    "body",
    [
        b"not gzip",
        gzip.compress(b"not JSON\n"),
        gzip.compress(b"[]\n"),
        gzip.compress(b""),
    ],
)
def test_invalid_download_never_publishes(
    endpoint: dict[str, object], tmp_path: Path, body: bytes
) -> None:
    endpoint["body"] = body
    endpoint["size"] = len(body)
    with pytest.raises(CatalogError):
        acquire_snapshot(tmp_path / "bad")
    assert not (tmp_path / "bad").exists()
    assert not list(tmp_path.glob(".scf-bulk-*"))


def test_truncation_and_expansion_limits(
    endpoint: dict[str, object], tmp_path: Path
) -> None:
    endpoint["size"] = cast(int, endpoint["size"]) + 1
    with pytest.raises(CatalogError, match="truncated"):
        acquire_snapshot(tmp_path / "truncated")
    endpoint["size"] = len(cast(bytes, endpoint["body"]))
    with pytest.raises(CatalogError, match="limit"):
        acquire_snapshot(tmp_path / "expanded", limits=Limits(expanded=2))


def test_corrupt_cache_rejected_before_request(
    endpoint: dict[str, object], tmp_path: Path
) -> None:
    first = tmp_path / "first"
    acquire_snapshot(first)
    (first / "source.jsonl").write_bytes(b"tampered")
    before = len(cast(list[object], endpoint["requests"]))
    with pytest.raises(CatalogError, match="hash mismatch"):
        acquire_snapshot(tmp_path / "second", cache=first, refresh=True)
    assert len(cast(list[object], endpoint["requests"])) == before


def test_unexpected_304_and_existing_output(
    endpoint: dict[str, object], tmp_path: Path
) -> None:
    endpoint["status"] = [304]
    with pytest.raises(CatalogError, match="304 without"):
        acquire_snapshot(tmp_path / "no-cache")
    out = tmp_path / "existing"
    out.mkdir()
    with pytest.raises(FileExistsError):
        acquire_snapshot(out)
    assert out.is_dir() and not out.is_symlink()


def test_concurrent_publish_has_one_winner(
    endpoint: dict[str, object], tmp_path: Path
) -> None:
    def publish() -> bool:
        try:
            acquire_snapshot(tmp_path / "one")
        except FileExistsError:
            return False
        return True

    with ThreadPoolExecutor(max_workers=2) as pool:
        assert sorted(pool.map(lambda _: publish(), range(2))) == [False, True]
    assert (tmp_path / "one/source.jsonl").is_file()


@pytest.mark.parametrize(
    "url",
    [
        "http://api.scryfall.com/x",
        "https://localhost/x",
        "https://data.scryfall.io.evil.invalid/x",
        "https://user@data.scryfall.io/x",
        "https://data.scryfall.io:8443/x",
    ],
)
def test_unsafe_urls_and_redirects_rejected(url: str) -> None:
    with pytest.raises(CatalogError):
        _safe_url(url)
    with pytest.raises(CatalogError):
        _Redirects().redirect_request(
            urllib.request.Request("https://api.scryfall.com"),
            None,
            302,
            "redirect",
            {},
            url,
        )


def test_retry_cannot_shorten_deadline() -> None:
    client = _Client(Limits(deadline=0.01))
    with pytest.raises(CatalogError, match="retry delay"):
        client.wait(30)


def test_fresh_cache_avoids_requests(
    endpoint: dict[str, object], tmp_path: Path
) -> None:
    first = tmp_path / "first"
    record = acquire_snapshot(first)
    before = len(cast(list[object], endpoint["requests"]))
    again = acquire_snapshot(tmp_path / "cached", cache=first)
    assert len(cast(list[object], endpoint["requests"])) == before
    assert again["manifest_checked_at"] == record["manifest_checked_at"]
    assert again["cache_reused"] is True


def test_body_timeout_restarts_owned_partial_download(
    endpoint: dict[str, object], tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    request = _Client.request
    fail_once = True

    def open_response(
        self: _Client, url: str, accept: str, etag: str | None = None
    ) -> http.client.HTTPResponse:
        nonlocal fail_once
        response = request(self, url, accept, etag)
        if url.endswith(".gz") and fail_once:
            fail_once = False

            def fail(amount: int = -1) -> bytes:
                raise TimeoutError("fixture read timeout")

            monkeypatch.setattr(response, "read", fail)
        return response

    monkeypatch.setattr(_Client, "request", open_response)
    result = acquire_snapshot(tmp_path / "retried")
    assert result["record_count"] == 1
    assert len(cast(list[object], endpoint["requests"])) == 3


@pytest.mark.parametrize("status,attempts", [(401, 1), (503, 4), (429, 4)])
def test_terminal_and_exhausted_http_failures(
    endpoint: dict[str, object], tmp_path: Path, status: int, attempts: int
) -> None:
    endpoint["status"] = [status] * 4
    with pytest.raises(CatalogError, match=f"HTTP {status}"):
        acquire_snapshot(tmp_path / "failed")
    assert len(cast(list[object], endpoint["requests"])) == attempts
    assert not list(tmp_path.glob(".scf-bulk-*"))


def test_gzip_crc_and_missing_trailer_rejected(
    endpoint: dict[str, object], tmp_path: Path
) -> None:
    body = cast(bytes, endpoint["body"])
    for index, broken in enumerate((body[:-5], body[:-8] + b"\0" * 8)):
        endpoint["body"] = broken
        endpoint["size"] = len(broken)
        with pytest.raises(CatalogError):
            acquire_snapshot(tmp_path / f"broken-{index}")


@pytest.mark.parametrize("limit", [Limits(line=2), Limits(records=1)])
def test_bounded_lines_and_record_count(
    endpoint: dict[str, object], tmp_path: Path, limit: Limits
) -> None:
    body = gzip.compress(b'{"id":"one"}\n{"id":"two"}\n')
    endpoint["body"] = body
    endpoint["size"] = len(body)
    with pytest.raises(CatalogError, match="limit"):
        acquire_snapshot(tmp_path / "limited", limits=limit)


def test_malformed_cache_metadata_has_explicit_error(tmp_path: Path) -> None:
    cache = tmp_path / "cache"
    cache.mkdir()
    (cache / "snapshot.json").write_text("{broken")
    with pytest.raises(CatalogError, match="invalid cached snapshot metadata"):
        acquire_snapshot(tmp_path / "new", cache=cache)


def test_all_cards_selection_and_cache_type_guard(
    endpoint: dict[str, object], tmp_path: Path
) -> None:
    endpoint["bulk_type"] = "all_cards"
    record = acquire_snapshot(tmp_path / "all", bulk_type="all_cards")
    assert isinstance(record["bulk"], dict) and record["bulk"]["type"] == "all_cards"
    assert (
        isinstance(record["limits"], dict)
        and record["limits"]["expanded"] == 6 * 1024**3
    )
    with pytest.raises(CatalogError, match="bulk type"):
        acquire_snapshot(tmp_path / "wrong", cache=tmp_path / "all")
