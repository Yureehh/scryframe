"""Review archives preserve seals, privacy and exclusive publication."""

import hashlib
import importlib.util
import json
import zipfile
from pathlib import Path
from typing import Any

import pytest

SCRIPT = Path(__file__).resolve().parents[4] / "scripts/scryframe/archive_extension.py"
spec = importlib.util.spec_from_file_location("archive_extension", SCRIPT)
assert spec and spec.loader
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


def fixture(root: Path) -> tuple[Path, dict[str, Any]]:
    build = root / "build"
    build.mkdir()
    data = b'{"name":"Owned fixture","version":"1.0.0"}'
    (build / "manifest.json").write_bytes(data)
    receipt = {
        "source": {
            "commit": "a" * 40,
            "privatePath": "/Users/private/source",
            "dirty": False,
            "files": [
                {
                    "path": "apps/scryframe-extension/build-private.mjs",
                    "sha256": "b" * 64,
                }
            ],
        },
        "upstream": "c" * 40,
        "releaseId": "d" * 16,
        "inputs": ["/Users/private/research/model.onnx"],
        "files": [
            {
                "path": "manifest.json",
                "bytes": len(data),
                "sha256": hashlib.sha256(data).hexdigest(),
            }
        ],
    }
    (build / "private-build.json").write_text(json.dumps(receipt))
    return build, receipt


def test_archive_is_identical_and_excludes_private_paths(tmp_path: Path) -> None:
    build, _ = fixture(tmp_path)
    first, second = tmp_path / "one.zip", tmp_path / "two.zip"
    result = module.archive_extension(build, first)
    module.archive_extension(build, second)
    assert first.read_bytes() == second.read_bytes()
    assert result["distributionApproved"] is False
    with zipfile.ZipFile(first) as archive:
        assert set(archive.namelist()) == {"manifest.json", "build-info.json"}
        assert b"/Users/" not in archive.read("build-info.json")
        assert (
            json.loads(archive.read("build-info.json"))["source"]["commit"] == "a" * 40
        )
    with pytest.raises(FileExistsError):
        module.archive_extension(build, first)
    assert first.read_bytes() == second.read_bytes()


@pytest.mark.parametrize(
    "failure", ["hash", "extra", "traversal", "symlink", "no-source", "private-format"]
)
def test_invalid_build_never_publishes_partial_archive(
    tmp_path: Path, failure: str
) -> None:
    build, receipt = fixture(tmp_path)
    if failure == "hash":
        receipt["files"][0]["sha256"] = "0" * 64
    elif failure == "extra":
        (build / "secret.txt").write_text("must stay local")
    elif failure == "traversal":
        receipt["files"][0]["path"] = "../manifest.json"
    elif failure == "symlink":
        outside = tmp_path / "outside.json"
        (build / "manifest.json").rename(outside)
        (build / "manifest.json").symlink_to(outside)
    elif failure == "private-format":
        receipt["formats"] = {"modern": {"releaseId": "/Users/private/catalog"}}
    else:
        receipt.pop("source")
    (build / "private-build.json").write_text(json.dumps(receipt))
    output = tmp_path / "invalid.zip"
    with pytest.raises(ValueError):
        module.archive_extension(build, output)
    assert not output.exists()
    assert not list(tmp_path.glob(".scf-review-*"))


@pytest.mark.parametrize("part", ["root", "source", "file", "source-file"])
def test_malformed_receipt_objects_fail_cleanly(tmp_path: Path, part: str) -> None:
    build, receipt = fixture(tmp_path)
    malformed: Any = receipt
    if part == "root":
        malformed = []
    elif part == "source":
        receipt["source"] = []
    elif part == "file":
        receipt["files"] = [None]
    else:
        receipt["source"]["files"] = [None]
    (build / "private-build.json").write_text(json.dumps(malformed))
    output = tmp_path / "invalid.zip"
    with pytest.raises(ValueError):
        module.archive_extension(build, output)
    assert not output.exists()
    assert not list(tmp_path.glob(".scf-review-*"))


def test_archive_retains_all_ten_format_release_ids(tmp_path: Path) -> None:
    build, receipt = fixture(tmp_path)
    names = (
        "modern",
        "standard",
        "pioneer",
        "pauper",
        "legacy",
        "vintage",
        "commander",
        "historic",
        "premodern",
        "duel",
    )
    receipt["formats"] = {
        name: {"releaseId": f"{index:016x}"} for index, name in enumerate(names)
    }
    (build / "private-build.json").write_text(json.dumps(receipt))
    output = tmp_path / "formats.zip"
    module.archive_extension(build, output)
    with zipfile.ZipFile(output) as archive:
        public = json.loads(archive.read("build-info.json"))
    assert public["formats"] == {
        name: value["releaseId"] for name, value in receipt["formats"].items()
    }


def test_archive_rejects_bytes_beyond_its_finite_limit(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    build, receipt = fixture(tmp_path)
    size = receipt["files"][0]["bytes"]
    monkeypatch.setattr(module, "MAXIMUM", size)
    module.archive_extension(build, tmp_path / "at-limit.zip")
    monkeypatch.setattr(module, "MAXIMUM", size - 1)
    output = tmp_path / "over-limit.zip"
    with pytest.raises(ValueError, match="archive input exceeds"):
        module.archive_extension(build, output)
    assert not output.exists()
