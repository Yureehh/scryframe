"""Acquire the audited unchanged CardVision pair outside Git and test its CPU contract."""

import argparse
import hashlib
import importlib
import importlib.metadata
import json
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path
from typing import Any

PIN = "b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc"
BASE = "https://github.com/ryangswe/riftsight-vision/releases/download/v0.1.0/"
HASHES = {
    "release.json": "5054fc41bc3d85a66d934e494ef9f114a7b27ac08eca0a6328c95750428e0a73",
    "detector.onnx": "dd9dc32b74756d83316bf8347784f09fad69d6f54c55384c1d093cb312727185",
    "recognizer.onnx": "a65ee03103893c39f8a0bbde9b3d18b8540130205df7883c4467b2673c47fd3b",
    "accept.json": "b3a3ec47fcfdaafc0923707218eeb056684e5b1407611a6e716c47fdb8b26dc3",
}


def download(stage: Path, name: str, maximum: int) -> dict[str, Any]:
    """Read only fixed audited release URLs and reject oversized or changed bytes."""
    digest = hashlib.sha256()
    count = 0
    request = urllib.request.Request(
        BASE + name, headers={"User-Agent": "Scryframe/0.1 local baseline verification"}
    )
    with (
        urllib.request.urlopen(request, timeout=20) as response,
        (stage / name).open("xb") as output,
    ):
        while chunk := response.read(65536):
            count += len(chunk)
            if count > maximum:
                raise ValueError(f"{name}: size budget exceeded")
            digest.update(chunk)
            output.write(chunk)
    if digest.hexdigest() != HASHES[name]:
        raise ValueError(f"{name}: published SHA-256 mismatch")
    return {"url": BASE + name, "bytes": count, "sha256": digest.hexdigest()}


def main() -> int:
    """Publish one immutable complete model generation after actual runtime checks."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    stage: Path | None = None
    published = False
    try:
        if args.output.resolve().is_relative_to(Path(__file__).resolve().parents[2]):
            raise ValueError("output must remain outside Git")
        core = importlib.import_module("cardvision.core.onnx")
        np = importlib.import_module("numpy")
        onnx = importlib.import_module("onnx")
        if core.__file__ is None:
            raise ValueError("CardVision source unavailable")
        root = Path(core.__file__).resolve().parents[2]
        revision = subprocess.check_output(
            ["git", "-C", str(root), "rev-parse", "HEAD"], text=True
        ).strip()
        dirty = subprocess.check_output(
            ["git", "-C", str(root), "status", "--porcelain"], text=True
        ).strip()
        if revision != PIN or dirty:
            raise ValueError("CardVision must be clean at the audited source pin")
        args.output.parent.mkdir(parents=True, exist_ok=True)
        stage = Path(tempfile.mkdtemp(prefix=".scf-models-", dir=args.output.parent))
        assets = {"release.json": download(stage, "release.json", 65536)}
        release = json.loads((stage / "release.json").read_text())
        if (
            release["id"] != "201478a00d6ef6ba"
            or release["recognizer"]["preprocessing"]["id"] != "full128"
        ):
            raise ValueError("unexpected baseline release/preprocessing")
        smoke: dict[str, Any] = {}
        for name, shape, expected_output in (
            ("detector", (1, 3, 384, 640), (1, 5040, 7)),
            ("recognizer", (1, 3, 128, 128), (1, 128)),
        ):
            filename = name + ".onnx"
            assets[filename] = download(stage, filename, 16 * 1024 * 1024)
            if (
                assets[filename]["bytes"] != release[name]["bytes"]
                or assets[filename]["sha256"] != release[name]["sha256"]
            ):
                raise ValueError(f"{name}: actual bytes differ from release manifest")
            model = onnx.load(str(stage / filename), load_external_data=False)
            if any(
                t.data_location == onnx.TensorProto.EXTERNAL
                for t in model.graph.initializer
            ):
                raise ValueError("external tensor files are not approved")
            onnx.checker.check_model(model)
            session = core.create_session(
                stage / filename, providers=["CPUExecutionProvider"]
            )
            started = time.monotonic()
            result = session.run(
                None, {session.get_inputs()[0].name: np.zeros(shape, dtype=np.float32)}
            )[0]
            seconds = time.monotonic() - started
            if tuple(result.shape) != expected_output or not np.isfinite(result).all():
                raise ValueError(f"{name}: nonfinite or incompatible CPU output")
            if name == "recognizer" and not np.allclose(
                np.linalg.norm(result, axis=1), 1, atol=0.005
            ):
                raise ValueError("recognizer output is not unit-normalized")
            smoke[name] = {
                "input": list(shape),
                "output": list(result.shape),
                "input_name": session.get_inputs()[0].name,
                "output_name": session.get_outputs()[0].name,
                "dtype": str(result.dtype),
                "providers": session.get_providers(),
                "zero_input_seconds": seconds,
            }
        assets["accept.json"] = download(stage, "accept.json", 65536)
        accept = json.loads((stage / "accept.json").read_text())
        if accept != release["accept"]:
            raise ValueError("published accept rule differs from release")
        notices = {}
        for name in ("LICENSE", "NOTICE", "PROVENANCE.md", "TRADEMARK.md"):
            data = (root / name).read_bytes()
            with (stage / name).open("xb") as stream:
                stream.write(data)
            notices[name] = hashlib.sha256(data).hexdigest()
        report = {
            "upstream_commit": revision,
            "release_id": release["id"],
            "original_game": release["game"],
            "source_script_sha256": hashlib.sha256(
                Path(__file__).read_bytes()
            ).hexdigest(),
            "assets": assets,
            "notices": notices,
            "cpu_smoke": smoke,
            "accept": accept,
            "python": sys.version,
            "versions": {
                name: importlib.metadata.version(name)
                for name in ("cardvision", "onnx", "onnxruntime", "numpy")
            },
            "scope": "unchanged ONNX inference only; synthetic zero-input smoke, not Magic accuracy",
            "training_checkpoint": False,
            "redistribution_approved": False,
            "rights_limitations": "Apache-2.0 covers upstream contributions; starting-checkpoint, artwork and footage rights remain separate; see retained PROVENANCE.md",
        }
        with (stage / "model-provenance.json").open("x") as stream:
            json.dump(report, stream, indent=2, sort_keys=True)
            stream.write("\n")
        args.output.symlink_to(stage.name, target_is_directory=True)
        published = True
    except (ImportError, ValueError, OSError, subprocess.CalledProcessError) as exc:
        print(f"scryframe model verification: {exc}", file=sys.stderr)
        return 1
    finally:
        if stage is not None and not published:
            shutil.rmtree(stage)
    try:
        print(json.dumps(report, sort_keys=True))
    except BrokenPipeError:
        pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
