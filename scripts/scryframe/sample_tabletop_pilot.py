"""Sample bounded permissioned Ghent development frames using pinned CardVision.

No labels or predictions are generated. Short temporary clips are deleted; the
second recording remains unopened. Run with the isolated research interpreter.
"""

import argparse
import hashlib
import importlib
import json
import os
import re
import resource
import shutil
import signal
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any

PIN = "b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc"
TIMES = (1800, 4800, 7800)


def sample_times(values: list[int] | None) -> tuple[int, ...]:
    """Validate an explicit plan of at most twelve timestamps in the fixed Ghent VOD."""
    if values is None:
        return TIMES
    if (
        not 1 <= len(values) <= 12
        or len(set(values)) != len(values)
        or any(isinstance(t, bool) or not 3 <= t <= 10047 for t in values)
    ):
        raise ValueError("timestamps must be 1–12 distinct seconds between 3 and 10047")
    return tuple(sorted(values))


def extract(second: int, output: Path) -> None:
    fetching = importlib.import_module("cardvision.data.fetch")
    extraction = importlib.import_module("cardvision.data.extract")
    image = importlib.import_module("PIL.Image")
    resource.setrlimit(resource.RLIMIT_FSIZE, (64 * 1024**2, 64 * 1024**2))
    with tempfile.TemporaryDirectory(prefix="clip-", dir=output) as scratch:
        clip = fetching.download_video(
            "twitch", "2897999610", second - 3, second + 3, Path(scratch)
        )
        with extraction.VideoReader(clip.path, offset=clip.offset) as reader:
            frame = reader.frame_at(second)
        assert frame.rgb.shape == (1080, 1920, 3), "unexpected source dimensions"
        name = f"ghent-{second}.png"
        with (output / name).open("xb") as target:
            image.fromarray(frame.rgb).save(target, format="PNG")
        record = {
            "name": name,
            "t": second,
            "decoded_timestamp": frame.time,
            "width": 1920,
            "height": 1080,
            "sha256": hashlib.sha256((output / name).read_bytes()).hexdigest(),
            "section_seconds": [second - 3, second + 3],
        }
        with (output / f"frame-{second}.json").open("x") as target:
            json.dump(record, target, indent=2)


def main() -> int:
    """Publish a fresh bounded sample, stopping after the first extraction failure."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument(
        "--times", type=int, nargs="+", help="1–12 explicit development timestamps"
    )
    parser.add_argument("--frame", type=int, help=argparse.SUPPRESS)
    args = parser.parse_args()
    if args.frame is not None:
        sample_times([args.frame])
        extract(args.frame, args.output)
        return 0
    times = sample_times(args.times)
    fetching = importlib.import_module("cardvision.data.fetch")
    assert fetching.__file__ is not None
    root = Path(fetching.__file__).resolve().parents[2]
    if (
        subprocess.check_output(
            ["git", "-C", str(root), "rev-parse", "HEAD"], text=True
        ).strip()
        != PIN
    ):
        raise ValueError("unexpected CardVision revision")
    if subprocess.check_output(
        ["git", "-C", str(root), "status", "--porcelain"], text=True
    ).strip():
        raise ValueError("CardVision checkout must be clean")
    if not fetching.sections_supported():
        raise ValueError(
            "section extraction unavailable; whole-video fallback forbidden"
        )
    args.output.parent.mkdir(parents=True, exist_ok=True)
    if args.output.exists() or args.output.is_symlink():
        raise FileExistsError(args.output)
    if shutil.disk_usage(args.output.parent).free < 2 * 1024**3 + 256 * 1024**2:
        raise ValueError("insufficient free disk for bounded pilot and 2 GiB reserve")
    stage = Path(tempfile.mkdtemp(prefix=".scf-tabletop-", dir=args.output.parent))
    published = False
    started = time.monotonic()
    try:
        records = []
        for second in times:
            if shutil.disk_usage(stage).free < 2 * 1024**3 + 128 * 1024**2:
                raise ValueError(
                    "2 GiB disk reserve plus clip/frame allowance would be crossed"
                )
            child = subprocess.Popen(
                [
                    sys.executable,
                    str(Path(__file__).resolve()),
                    "--output",
                    str(stage),
                    "--frame",
                    str(second),
                ],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                start_new_session=True,
            )
            try:
                _, diagnostic = child.communicate(timeout=90)
            except subprocess.TimeoutExpired:
                os.killpg(child.pid, signal.SIGKILL)
                child.communicate()
                raise ValueError(
                    f"frame {second}: 90-second extraction limit exceeded"
                ) from None
            except BaseException:
                if child.poll() is None:
                    os.killpg(child.pid, signal.SIGKILL)
                child.communicate()
                raise
            if child.returncode:
                # FFmpeg diagnostics may contain signed media URLs; do not log them.
                safe = re.sub(
                    r"https?://\S+",
                    "<redacted-url>",
                    diagnostic.decode(errors="replace"),
                )
                raise ValueError(
                    f"frame {second}: upstream extraction failed (exit {child.returncode}); stopped without retries: {safe[-1600:]}"
                )
            records.append(json.loads((stage / f"frame-{second}.json").read_text()))
            try:
                print(f"sampled Ghent at {second}s", flush=True)
            except BrokenPipeError:
                pass
        sample: dict[str, Any] = {
            "schemaVersion": 1,
            "assets": [
                {
                    "assetId": "ghent-dev",
                    "platform": "twitch",
                    "videoId": "2897999610",
                    "title": "RC GHENT DAY 2",
                    "uploadDate": "2026-10-11",
                    "sourceType": "physical/tournament",
                    "group": "ghent-2897999610",
                    "framesDir": ".",
                    "frames": [{"t": r["t"], "name": r["name"]} for r in records],
                }
            ],
        }
        report = {
            "upstream_commit": PIN,
            "frames": records,
            "elapsed_seconds": time.monotonic() - started,
            "script_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
            "clips_retained": False,
            "annotations_present": False,
            "sampling": "Explicit preselected development timestamps; exploratory, not representative.",
            "permission": "Owner retain/annotate attestation, 2026-10-22; private only.",
            "held_out_recording_accessed": False,
        }
        for name, value in (
            ("sample.json", sample),
            ("sampling-provenance.json", report),
        ):
            with (stage / name).open("x") as target:
                json.dump(value, target, indent=2)
        args.output.symlink_to(stage.name, target_is_directory=True)
        published = True
    finally:
        if not published:
            shutil.rmtree(stage)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
