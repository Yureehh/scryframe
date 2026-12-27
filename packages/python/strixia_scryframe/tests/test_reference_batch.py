"""Private reference acquisition rejects unreviewed origins and ambiguous identities."""

import importlib.util
import io
import json
from contextlib import nullcontext
from email.message import Message
from pathlib import Path
from types import SimpleNamespace
from typing import Any

import pytest

SCRIPT = (
    Path(__file__).resolve().parents[4] / "scripts/scryframe/acquire_reference_batch.py"
)
spec = importlib.util.spec_from_file_location("reference_batch", SCRIPT)
assert spec is not None and spec.loader is not None
batch = importlib.util.module_from_spec(spec)
spec.loader.exec_module(batch)


@pytest.mark.parametrize(
    "url",
    [
        "http://cards.scryfall.io/normal/front/a.jpg",
        "https://cards.scryfall.io.evil.invalid/a.webp",
        "https://user@cards.scryfall.io/a.png",
        "https://cards.scryfall.io:444/a.jpg",
        "https://example.invalid/a.jpg",
    ],
)
def test_unreviewed_image_origin(url: str) -> None:
    with pytest.raises(ValueError, match="origin"):
        batch.validate_url(url)


def test_english_choice_is_stable_and_does_not_merge_ambiguous_names(
    tmp_path: Path,
) -> None:
    card = {
        "id": "00000000-0000-4000-8000-000000000001",
        "name": "Fictional Card",
        "oracle_id": "10000000-0000-4000-8000-000000000001",
        "lang": "en",
        "layout": "normal",
        "legalities": {"modern": "legal"},
        "games": ["paper"],
        "image_status": "highres_scan",
        "image_uris": {"normal": "https://example.invalid/a.jpg"},
        "released_at": "2020-01-01",
    }
    alternative = dict(card, id="00000000-0000-4000-8000-000000000002", promo=True)
    japanese = dict(card, id="00000000-0000-4000-8000-000000000003", lang="ja")
    source = tmp_path / "cards.jsonl"
    for rows in ([alternative, japanese, card], [card, japanese, alternative]):
        source.write_text("".join(json.dumps(c) + "\n" for c in rows))
        selected, missing = batch.choose(source, ["Fictional Card", "Missing"])
        assert [c["id"] for c in selected] == [card["id"]]
        assert missing == ["Missing"]
    conflicting = dict(alternative, oracle_id="10000000-0000-4000-8000-000000000002")
    source.write_text(json.dumps(card) + "\n" + json.dumps(conflicting) + "\n")
    with pytest.raises(ValueError, match="ambiguous"):
        batch.choose(source, ["Fictional Card"])


def test_batch_bound_and_duplicate_names() -> None:
    for names in ([], ["same", "same"], [str(i) for i in range(501)]):
        with pytest.raises(ValueError, match="1–500"):
            batch.choose(Path("unused"), names)


@pytest.mark.parametrize(
    "content_type,body",
    [
        ("text/html", b"<html>not a card</html>"),
        ("image/webp", b"x" * (batch.MAX_IMAGE + 1)),
        ("image/png", b""),
    ],
)
def test_bad_download_is_never_saved(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, content_type: str, body: bytes
) -> None:
    headers = Message()
    headers["Content-Type"] = content_type
    response = SimpleNamespace(
        headers=headers,
        read=lambda limit: body[:limit],
        url="https://cards.scryfall.io/test.webp",
    )
    monkeypatch.setattr(
        batch.urllib.request,
        "build_opener",
        lambda *args: SimpleNamespace(open=lambda *a, **kw: nullcontext(response)),
    )
    target = tmp_path / "image"
    with pytest.raises(ValueError):
        batch.download(response.url, target)
    assert not target.exists()


def test_redirect_rejects_unreviewed_destination_before_following() -> None:
    with pytest.raises(ValueError, match="origin"):
        batch.ImageRedirect().redirect_request(
            None, None, 302, "Found", {}, "https://example.invalid/redirected.jpg"
        )


def _batch_inputs(tmp_path: Path) -> tuple[Path, Path, Path]:
    source = tmp_path / "source.jsonl"
    names = tmp_path / "names.json"
    source.write_text(
        json.dumps(
            {
                "id": "00000000-0000-4000-8000-000000000001",
                "name": "Fictional Card",
                "oracle_id": "10000000-0000-4000-8000-000000000001",
                "lang": "en",
                "layout": "normal",
                "legalities": {"modern": "legal"},
                "games": ["paper"],
                "image_status": "highres_scan",
                "image_uris": {"normal": "https://cards.scryfall.io/test.png"},
            }
        )
        + "\n"
    )
    names.write_text(json.dumps({"names": ["Fictional Card"]}))
    return source, names, tmp_path / "published"


def test_batch_cleanup_removes_only_owned_partial_images(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Publication cleanup runs in root CI with an injected decoder failure."""
    source, names, published = _batch_inputs(tmp_path)
    first = json.loads(source.read_text())
    second = dict(
        first,
        id="00000000-0000-4000-8000-000000000002",
        oracle_id="10000000-0000-4000-8000-000000000002",
        name="Fictional Card 2",
    )
    source.write_text(json.dumps(first) + "\n" + json.dumps(second) + "\n")
    names.write_text(json.dumps({"names": [first["name"], second["name"]]}))
    owner_stage = tmp_path / ".scf-reference-owner"
    owner_stage.mkdir()
    sentinel = owner_stage / "preserve.image"
    sentinel.write_bytes(b"owner work")
    decoded_paths: list[Path] = []

    def local_download(
        url: str, target: Path, *, maximum: int = batch.MAX_IMAGE
    ) -> dict[str, object]:
        with target.open("xb") as output:
            output.write(b"owned fixture bytes")
        return {"bytes": target.stat().st_size, "url": url}

    def decoder_failure(target: Path, image: object) -> dict[str, int]:
        assert target.exists()
        decoded_paths.append(target)
        if len(decoded_paths) == 2:
            raise ValueError("injected decoder failure")
        return {"width": 100, "height": 100}

    monkeypatch.setattr(batch, "download", local_download)
    monkeypatch.setattr(batch, "validate_image", decoder_failure)
    monkeypatch.setattr(
        batch,
        "importlib",
        SimpleNamespace(import_module=lambda name: SimpleNamespace()),
    )
    monkeypatch.setattr(batch.time, "sleep", lambda seconds: None)
    monkeypatch.setattr(
        batch.sys,
        "argv",
        ["reference-batch", str(source), str(names), "--output", str(published)],
    )
    assert batch.main() == 1
    assert len(decoded_paths) == 2
    assert not published.exists() and not published.is_symlink()
    assert not any(path.exists() for path in decoded_paths)
    assert list(tmp_path.glob(".scf-reference-*")) == [owner_stage]
    assert sentinel.read_bytes() == b"owner work"


def test_existing_batch_destination_is_preserved(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    source, names, published = _batch_inputs(tmp_path)
    existing = tmp_path / "owner-generation"
    existing.mkdir()
    marker = existing / "preserve.image"
    marker.write_bytes(b"owner reference")
    published.symlink_to(existing.name, target_is_directory=True)
    monkeypatch.setattr(
        batch,
        "importlib",
        SimpleNamespace(import_module=lambda name: SimpleNamespace()),
    )
    monkeypatch.setattr(
        batch.sys,
        "argv",
        ["reference-batch", str(source), str(names), "--output", str(published)],
    )
    assert batch.main() == 1
    assert published.is_symlink() and published.resolve() == existing
    assert marker.read_bytes() == b"owner reference"
    assert not list(tmp_path.glob(".scf-reference-*"))


@pytest.mark.parametrize(
    "kind,expected",
    [
        ("PNG", 0),
        ("JPEG", 0),
        ("WEBP", 0),
        ("malformed", 1),
        ("truncated-jpeg", 1),
        ("BMP", 1),
        ("too-small", 1),
        ("too-wide", 1),
        ("too-many-pixels", 1),
        ("missing", 1),
    ],
)
def test_real_decoder_acceptance_and_failure_cleanup(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, kind: str, expected: int
) -> None:
    """Run with the isolated Pillow environment; root CI keeps no CV dependency."""
    image = pytest.importorskip("PIL.Image", reason="real decoder uses isolated Pillow")
    source, names, published = _batch_inputs(tmp_path)
    size = {
        "too-small": (99, 100),
        "too-wide": (4097, 100),
        "too-many-pixels": (4096, 4096),
    }.get(kind, (100, 100))
    encoded = io.BytesIO()
    format_name = kind if kind in {"PNG", "JPEG", "WEBP", "BMP"} else "PNG"
    if kind == "truncated-jpeg":
        format_name = "JPEG"
    with image.new("RGB", size, "navy") as fixture:
        fixture.save(encoded, format=format_name)
    data = encoded.getvalue()
    if kind == "malformed":
        data = b"fictional invalid image bytes"
    elif kind == "truncated-jpeg":
        data = data[:-20]

    def local_download(
        url: str, target: Path, *, maximum: int = batch.MAX_IMAGE
    ) -> dict[str, object]:
        if kind != "missing":
            with target.open("xb") as output:
                output.write(data)
        return {"bytes": len(data), "url": url}

    monkeypatch.setattr(batch, "download", local_download)
    monkeypatch.setattr(batch.time, "sleep", lambda seconds: None)
    monkeypatch.setattr(
        batch.sys,
        "argv",
        ["reference-batch", str(source), str(names), "--output", str(published)],
    )
    assert batch.main() == expected
    if expected:
        assert not published.exists() and not published.is_symlink()
        assert not list(tmp_path.glob(".scf-reference-*"))
    else:
        report = json.loads((published / "references.json").read_text())
        assert report["references"][0]["width"] == 100
        assert report["references"][0]["height"] == 100
        assert report["total_bytes"] == len(data)


def test_single_face_saga_requires_opt_in_and_multiface_stays_excluded(
    tmp_path: Path,
) -> None:
    card = {
        "id": "00000000-0000-4000-8000-000000000001",
        "name": "Fictional Saga",
        "oracle_id": "10000000-0000-4000-8000-000000000001",
        "lang": "en",
        "layout": "saga",
        "legalities": {"modern": "legal"},
        "games": ["paper"],
        "image_status": "highres_scan",
        "image_uris": {"normal": "https://example.invalid/a.jpg"},
    }
    source = tmp_path / "saga.jsonl"
    source.write_text(json.dumps(card) + "\n")
    assert batch.choose(source, ["Fictional Saga"]) == ([], ["Fictional Saga"])
    selected, missing = batch.choose(source, ["Fictional Saga"], allow_sagas=True)
    assert selected == [card] and missing == []
    multiface = {**card, "card_faces": [{"name": "Front"}, {"name": "Back"}]}
    source.write_text(json.dumps(multiface) + "\n")
    assert batch.choose(source, ["Fictional Saga"], allow_sagas=True) == (
        [],
        ["Fictional Saga"],
    )


def test_exactly_500_names_are_allowed(tmp_path: Path) -> None:
    source, _, _ = _batch_inputs(tmp_path)
    card = json.loads(source.read_text())
    cards = [
        {
            **card,
            "id": f"00000000-0000-4000-8000-{i:012d}",
            "oracle_id": f"10000000-0000-4000-8000-{i:012d}",
            "name": f"Fictional {i}",
        }
        for i in range(500)
    ]
    source.write_text("".join(json.dumps(c) + "\n" for c in cards))
    selected, missing = batch.choose(source, [c["name"] for c in cards])
    assert len(selected) == 500 and not missing


def test_remaining_budget_bounds_download_before_saving(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    headers = Message()
    headers["Content-Type"] = "image/webp"
    response = SimpleNamespace(
        headers=headers,
        read=lambda limit: b"abcd"[:limit],
        url="https://cards.scryfall.io/test.webp",
    )
    monkeypatch.setattr(
        batch.urllib.request,
        "build_opener",
        lambda *args: SimpleNamespace(open=lambda *a, **kw: nullcontext(response)),
    )
    target = tmp_path / "image"
    with pytest.raises(ValueError, match="budget"):
        batch.download(response.url, target, maximum=3)
    assert not target.exists()


def test_missing_reference_cannot_publish_a_partial_batch(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    source, names, published = _batch_inputs(tmp_path)
    names.write_text(json.dumps({"names": ["Fictional Card", "Absent"]}))
    monkeypatch.setattr(
        batch.sys,
        "argv",
        ["reference-batch", str(source), str(names), "--output", str(published)],
    )
    assert batch.main() == 1
    assert not published.exists()


@pytest.mark.parametrize("failure", ["transport", "total-budget"])
def test_transport_and_total_budget_fail_without_publication(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, failure: str
) -> None:
    source, names, published = _batch_inputs(tmp_path)
    first = json.loads(source.read_text())
    second = dict(
        first,
        id="00000000-0000-4000-8000-000000000002",
        oracle_id="10000000-0000-4000-8000-000000000002",
        name="Second",
    )
    source.write_text(json.dumps(first) + "\n" + json.dumps(second) + "\n")
    names.write_text(json.dumps({"names": [first["name"], second["name"]]}))
    limits: list[int] = []

    def fetch(url: str, target: Path, *, maximum: int) -> dict[str, object]:
        limits.append(maximum)
        if failure == "transport":
            raise batch.urllib.error.URLError("interrupted fixture")
        if maximum < 6:
            raise ValueError("image/batch budget")
        target.write_bytes(b"123456")
        return {"bytes": 6}

    monkeypatch.setattr(batch, "MAX_TOTAL", 8)
    monkeypatch.setattr(batch, "download", fetch)
    monkeypatch.setattr(batch, "validate_image", lambda *args: {})
    monkeypatch.setattr(
        batch,
        "importlib",
        SimpleNamespace(import_module=lambda name: SimpleNamespace()),
    )
    monkeypatch.setattr(batch.time, "sleep", lambda seconds: None)
    monkeypatch.setattr(
        batch.sys,
        "argv",
        ["batch", str(source), str(names), "--output", str(published)],
    )
    assert batch.main() == 1
    assert limits == ([8] if failure == "transport" else [8, 2])
    assert not published.exists()
    assert not list(tmp_path.glob(".scf-reference-*"))


def test_bank_requires_exact_bounded_unique_reference_coverage() -> None:
    bank_spec = importlib.util.spec_from_file_location(
        "reference_bank", SCRIPT.with_name("build_reference_bank.py")
    )
    assert bank_spec is not None and bank_spec.loader is not None
    builder = importlib.util.module_from_spec(bank_spec)
    bank_spec.loader.exec_module(builder)
    refs = [{"printing_id": str(i)} for i in range(500)]
    cards = [{"id": str(i) + ":0"} for i in range(500)]
    assert len(builder.match_references(refs, cards)) == 500
    for invalid_refs, invalid_cards in (
        (refs + [{"printing_id": "500"}], cards + [{"id": "500:0"}]),
        (refs + refs[:1], cards),
        (refs, cards + cards[:1]),
        (refs, cards[:-1]),
    ):
        with pytest.raises(ValueError, match="match exactly"):
            builder.match_references(invalid_refs, invalid_cards)


@pytest.mark.parametrize("changed", [False, True])
def test_frozen_500_manifest_checked_before_network(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, changed: bool
) -> None:
    import hashlib

    source, names, published = _batch_inputs(tmp_path)
    template = json.loads(source.read_text())
    cards: list[dict[str, Any]] = [
        dict(
            template,
            id=f"00000000-0000-4000-8000-{i:012d}",
            oracle_id=f"10000000-0000-4000-8000-{i:012d}",
            name=f"Fictional {i}",
        )
        for i in range(500)
    ]
    source.write_text("".join(json.dumps(c) + "\n" for c in cards))
    manifest = tmp_path / "manifest.json"
    manifest.write_text(
        json.dumps(
            {
                "bulk_sha256": hashlib.sha256(source.read_bytes()).hexdigest(),
                "selection": {
                    "selected": [
                        {
                            "reference_printing_id": c["id"],
                            "oracle_id": c["oracle_id"],
                            "name": c["name"],
                            "reference_image_url": c["image_uris"]["normal"],
                        }
                        for c in cards
                    ]
                },
            }
        )
    )
    names.write_text(
        json.dumps(
            {
                "names": [c["name"] for c in cards],
                "selection_source_sha256": hashlib.sha256(
                    manifest.read_bytes()
                ).hexdigest(),
            }
        )
    )
    if changed:
        source.write_text(source.read_text().replace("highres_scan", "lowres"))
    calls: list[str] = []

    def fetch(url: str, target: Path, *, maximum: int) -> dict[str, object]:
        calls.append(url)
        raise ValueError("stop before actual download")

    monkeypatch.setattr(batch, "download", fetch)
    monkeypatch.setattr(
        batch,
        "importlib",
        SimpleNamespace(import_module=lambda name: SimpleNamespace()),
    )
    monkeypatch.setattr(
        batch.sys,
        "argv",
        [
            "batch",
            str(source),
            str(names),
            "--selection-manifest",
            str(manifest),
            "--output",
            str(published),
        ],
    )
    assert batch.main() == 1
    assert len(calls) == (0 if changed else 1)
    assert not published.exists()


@pytest.mark.parametrize("recover", [True, False])
def test_connection_closed_uses_only_the_existing_three_attempts(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, recover: bool
) -> None:
    from http.client import RemoteDisconnected

    calls = 0
    headers = Message()
    headers["Content-Type"] = "image/png"
    response = SimpleNamespace(
        headers=headers,
        read=lambda limit: b"123",
        url="https://cards.scryfall.io/test.png",
    )

    def open_request(*args: object, **kwargs: object) -> object:
        nonlocal calls
        calls += 1
        if not recover or calls == 1:
            raise RemoteDisconnected("fixture closed connection")
        return nullcontext(response)

    monkeypatch.setattr(
        batch.urllib.request,
        "build_opener",
        lambda *args: SimpleNamespace(open=open_request),
    )
    monkeypatch.setattr(batch.time, "sleep", lambda seconds: None)
    target = tmp_path / "image"
    if recover:
        assert batch.download(response.url, target)["bytes"] == 3
        assert calls == 2 and target.read_bytes() == b"123"
    else:
        with pytest.raises(RemoteDisconnected):
            batch.download(response.url, target)
        assert calls == 3 and not target.exists()


def test_artwork_requires_exact_approval_and_stops_at_total_budget(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    import hashlib
    import uuid

    rows = [
        {
            "parent_id": f"oracle:{i}",
            "printing_id": str(uuid.UUID(int=i)),
            "image_url": f"https://cards.scryfall.io/art_crop/{i}.jpg",
            "lang": "en",
            "face": 0,
        }
        for i in range(500)
    ]
    plan = {
        "references": rows,
        "deficits": [],
        "limits": {
            "references": 500,
            "image_bytes": batch.MAX_TOTAL,
            "per_image_bytes": batch.MAX_IMAGE,
            "free_reserve_bytes": batch.RESERVE,
        },
    }
    proposal = tmp_path / "proposal.json"
    proposal.write_text(json.dumps(plan))
    approval = tmp_path / "approval.json"
    approval.write_text(json.dumps({"approved": True, "manifest_sha256": "wrong"}))
    with pytest.raises(ValueError, match="approved pilot"):
        batch.acquire_artwork(proposal, approval, tmp_path / "rejected")
    approval.write_text(
        json.dumps(
            {
                "approved": True,
                "manifest_sha256": hashlib.sha256(proposal.read_bytes()).hexdigest(),
            }
        )
    )
    monkeypatch.setattr(batch.importlib, "import_module", lambda _: SimpleNamespace())
    monkeypatch.setattr(batch.time, "sleep", lambda _: None)
    monkeypatch.setattr(batch, "validate_image", lambda *_: {"width": 1, "height": 1})
    calls = []

    def download(
        url: str, target: Path, *, maximum: int, client: object
    ) -> dict[str, object]:
        calls.append(maximum)
        target.write_bytes(b"owned")
        return {"bytes": 1024**2, "sha256": "owned-fixture"}

    monkeypatch.setattr(batch, "download", download)
    output = tmp_path / "bounded"
    with pytest.raises(ValueError, match="byte budget exhausted"):
        batch.acquire_artwork(proposal, approval, output)
    assert len(calls) == 128
    assert calls[-1] == 1024**2
    assert not output.exists()
    assert not list(tmp_path.glob(".scf-artwork-*"))
