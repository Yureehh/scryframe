"""Create a deterministic local review archive from a sealed private build."""

import argparse
import hashlib
import json
import os
import platform
import re
import tempfile
import zipfile
import zlib
from pathlib import Path, PurePosixPath
from typing import Any

from strixia_scryframe.formats import FORMATS
from strixia_scryframe.inventory import INVENTORY_FORMATS

MAXIMUM = 1024 * 1024 * 1024


def archive_extension(build: Path, output: Path) -> dict[str, Any]:
    """Exclude private receipts; never overwrite an output or approve distribution."""
    build = build.resolve(strict=True)
    root = Path(__file__).resolve().parents[2]
    output = output.parent.resolve(strict=True) / output.name
    if output.is_relative_to(root) or output.is_relative_to(build):
        raise ValueError("archive output must be external to the repository and build")
    receipt_path = build / "private-build.json"
    if receipt_path.is_symlink() or receipt_path.stat().st_size > 4 * 1024 * 1024:
        raise ValueError("invalid private build receipt")
    receipt = json.loads(receipt_path.read_bytes())
    if not isinstance(receipt, dict):
        raise ValueError("invalid private build receipt")
    source = receipt.get("source", {})
    if not isinstance(source, dict):
        raise ValueError("invalid source provenance")
    if (
        not re.fullmatch(r"[a-f0-9]{40}", source.get("commit", ""))
        or type(source.get("dirty")) is not bool
    ):
        raise ValueError("missing source provenance")
    files = receipt.get("files")
    if not isinstance(files, list) or not 1 <= len(files) <= 1000:
        raise ValueError("invalid sealed file inventory")
    seen: set[str] = set()
    total = 0
    for row in files:
        if not isinstance(row, dict):
            raise ValueError("invalid file seal")
        name, size, digest = row.get("path"), row.get("bytes"), row.get("sha256")
        if (
            not isinstance(name, str)
            or not name
            or "\\" in name
            or PurePosixPath(name).is_absolute()
            or ".." in PurePosixPath(name).parts
            or str(PurePosixPath(name)) != name
            or name in {"private-build.json", "build-info.json"}
            or name in seen
        ):
            raise ValueError("invalid sealed file path")
        if (
            type(size) is not int
            or size < 0
            or not isinstance(digest, str)
            or not re.fullmatch(r"[a-f0-9]{64}", digest)
        ):
            raise ValueError("invalid file seal")
        total += size
        if total > MAXIMUM:
            raise ValueError("archive input exceeds 1 GiB")
        seen.add(name)
        file = build / name
        if (
            not file.is_file()
            or any(
                parent.is_symlink()
                for parent in [file, *file.parents]
                if parent != build and parent.is_relative_to(build)
            )
            or file.stat().st_size != size
        ):
            raise ValueError("missing, linked or changed sealed file")
    actual = {
        p.relative_to(build).as_posix()
        for p in build.rglob("*")
        if p.is_file() or p.is_symlink()
    }
    if actual != seen | {"private-build.json"}:
        raise ValueError("unsealed files in build")
    source_files = source.get("files")
    if not isinstance(source_files, list) or not source_files:
        raise ValueError("missing source file hashes")
    for row in source_files:
        if not isinstance(row, dict):
            raise ValueError("invalid public source provenance")
        name = row.get("path")
        if (
            not isinstance(name, str)
            or not name.startswith("apps/scryframe-extension/")
            or "\\" in name
            or ".." in PurePosixPath(name).parts
            or not re.fullmatch(r"[a-f0-9]{64}", row.get("sha256", ""))
        ):
            raise ValueError("invalid public source provenance")
    if not re.fullmatch(
        r"[a-f0-9]{40}", receipt.get("upstream", "")
    ) or not re.fullmatch(r"[a-f0-9]{16}", receipt.get("releaseId", "")):
        raise ValueError("invalid upstream or release identity")
    formats = receipt.get("formats", {})
    if not isinstance(formats, dict) or any(
        name not in (*FORMATS, *INVENTORY_FORMATS)
        or not isinstance(value, dict)
        or not isinstance(value.get("releaseId"), str)
        or not re.fullmatch(r"[a-f0-9]{16}", value["releaseId"])
        for name, value in formats.items()
    ):
        raise ValueError("invalid format release identity")
    metadata = {
        "source": {
            "commit": source["commit"],
            "dirty": source["dirty"],
            "files": [
                {"path": row["path"], "sha256": row["sha256"]} for row in source_files
            ],
        },
        "upstream": receipt["upstream"],
        "releaseId": receipt["releaseId"],
        "formats": {name: value["releaseId"] for name, value in formats.items()},
        "distributionApproved": False,
    }
    public = (
        json.dumps(metadata, sort_keys=True, separators=(",", ":")) + "\n"
    ).encode()
    descriptor, temporary_name = tempfile.mkstemp(
        prefix=".scf-review-", dir=output.parent
    )
    temporary = Path(temporary_name)
    try:
        with (
            os.fdopen(descriptor, "w+b") as destination,
            zipfile.ZipFile(
                destination, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9
            ) as archive,
        ):
            for row in sorted(files, key=lambda row: row["path"]):
                info = zipfile.ZipInfo(row["path"], date_time=(2020, 1, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                digest = hashlib.sha256()
                size = 0
                with (
                    (build / row["path"]).open("rb") as incoming,
                    archive.open(info, "w") as member,
                ):
                    while chunk := incoming.read(65536):
                        size += len(chunk)
                        if size > row["bytes"]:
                            raise ValueError("file grew during archive creation")
                        digest.update(chunk)
                        member.write(chunk)
                if size != row["bytes"] or digest.hexdigest() != row["sha256"]:
                    raise ValueError("sealed file changed during archive creation")
            info = zipfile.ZipInfo("build-info.json", date_time=(2020, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, public)
        digest = hashlib.sha256()
        with temporary.open("rb") as incoming:
            for chunk in iter(lambda: incoming.read(65536), b""):
                digest.update(chunk)
        report = {
            "sha256": digest.hexdigest(),
            "bytes": temporary.stat().st_size,
            "files": len(files) + 1,
            "sourceCommit": source["commit"],
            "distributionApproved": False,
            "python": platform.python_version(),
            "zlib": zlib.ZLIB_VERSION,
        }
        os.link(temporary, output)
        return report
    finally:
        temporary.unlink(missing_ok=True)


def main() -> None:
    """Package existing inputs only; never download or publish any artifact."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("build", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    try:
        result = archive_extension(args.build, args.output)
    except (OSError, ValueError, KeyError, TypeError) as exc:
        parser.exit(1, f"archive failed: {exc}\n")
    try:
        print(json.dumps(result, sort_keys=True))
    except BrokenPipeError:
        pass


if __name__ == "__main__":
    main()
