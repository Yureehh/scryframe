"""The existing downloader may reuse HTTPS without weakening redirect checks."""

import http.client
import importlib.util
import io
from pathlib import Path
from typing import Any, cast

import pytest

SCRIPT = (
    Path(__file__).resolve().parents[4] / "scripts/scryframe/acquire_reference_batch.py"
)
spec = importlib.util.spec_from_file_location("reference_keepalive", SCRIPT)
assert spec is not None and spec.loader is not None
batch = importlib.util.module_from_spec(spec)
spec.loader.exec_module(batch)


def response(raw: bytes) -> http.client.HTTPResponse:
    class Socket:
        def makefile(self, *args: object) -> io.BytesIO:
            return io.BytesIO(raw)

    incoming = http.client.HTTPResponse(cast(Any, Socket()))
    incoming.begin()
    return incoming


def test_download_reuses_connection_and_keeps_origin_validation(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    opened: list[Any] = []

    class Connection:
        def __init__(self, host: str, **kwargs: object) -> None:
            assert host == "cards.scryfall.io"
            self.requests: list[str] = []
            self.closed = False
            opened.append(self)

        def request(self, method: str, path: str, **kwargs: object) -> None:
            assert method == "GET"
            self.requests.append(path)

        def getresponse(self) -> http.client.HTTPResponse:
            return response(
                b"HTTP/1.1 200 OK\r\nContent-Type: image/jpeg\r\nContent-Length: 3\r\n\r\nabc"
            )

        def close(self) -> None:
            self.closed = True

    monkeypatch.setattr(batch.http.client, "HTTPSConnection", Connection)
    client = batch.PersistentImages()
    try:
        for i in range(2):
            result = batch.download(
                f"https://cards.scryfall.io/{i}.jpg", tmp_path / str(i), client=client
            )
            assert result["bytes"] == 3
        assert len(opened) == 1
        assert opened[0].requests == ["/0.jpg", "/1.jpg"]
        with pytest.raises(ValueError, match="origin"):
            batch.download(
                "https://example.invalid/evil.jpg", tmp_path / "evil", client=client
            )
        assert len(opened[0].requests) == 2
    finally:
        client.close()
    assert opened[0].closed


def test_persistent_redirect_is_checked_before_following(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    requests: list[str] = []

    class Connection:
        def __init__(self, *args: object, **kwargs: object) -> None:
            pass

        def request(self, method: str, path: str, **kwargs: object) -> None:
            requests.append(path)

        def getresponse(self) -> http.client.HTTPResponse:
            return response(
                b"HTTP/1.1 302 Found\r\nLocation: https://example.invalid/evil\r\nContent-Length: 0\r\n\r\n"
            )

        def close(self) -> None:
            pass

    monkeypatch.setattr(batch.http.client, "HTTPSConnection", Connection)
    client = batch.PersistentImages()
    request = batch.urllib.request.Request("https://cards.scryfall.io/start.jpg")
    with pytest.raises(ValueError, match="origin"), client.open(request, timeout=20):
        pass
    assert requests == ["/start.jpg"]


@pytest.mark.parametrize(
    "packet,maximum,expected",
    [
        (
            b"HTTP/1.1 200 OK\r\nContent-Type: image/jpeg\r\nContent-Length: 6\r\n\r\nabcdef",
            2,
            "budget",
        ),
        (
            b"HTTP/1.1 429 Slow Down\r\nRetry-After: 999\r\nContent-Length: 0\r\n\r\n",
            3,
            "later operator retry",
        ),
    ],
)
def test_persistent_failures_close_without_publishing(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    packet: bytes,
    maximum: int,
    expected: str,
) -> None:
    closed: list[bool] = []

    class Connection:
        def __init__(self, *args: object, **kwargs: object) -> None:
            pass

        def request(self, *args: object, **kwargs: object) -> None:
            pass

        def getresponse(self) -> http.client.HTTPResponse:
            return response(packet)

        def close(self) -> None:
            closed.append(True)

    monkeypatch.setattr(batch.http.client, "HTTPSConnection", Connection)
    client = batch.PersistentImages()
    target = tmp_path / "not-published"
    with pytest.raises(ValueError, match=expected):
        batch.download(
            "https://cards.scryfall.io/test.jpg", target, maximum=maximum, client=client
        )
    assert closed
    assert not target.exists()
