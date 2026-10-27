"""Generate a short, deterministic shapes-only video for SCF-066 capture testing."""

import argparse
import hashlib
import json
import shutil
import subprocess
import sys
from pathlib import Path

WIDTH, HEIGHT, FPS, FRAMES = 640, 360, 10, 80


def generate(output: Path) -> None:
    """Create a fresh fixture directory; no existing output is ever replaced."""
    if shutil.which("ffmpeg") is None:
        raise RuntimeError(
            "ffmpeg is required; install it explicitly before generating"
        )
    output.mkdir(parents=True, exist_ok=False)
    try:
        command = [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-nostdin",
            "-n",
            "-f",
            "rawvideo",
            "-pixel_format",
            "rgb24",
            "-video_size",
            f"{WIDTH}x{HEIGHT}",
            "-framerate",
            str(FPS),
            "-i",
            "pipe:0",
            "-an",
            "-c:v",
            "libvpx-vp9",
            "-lossless",
            "1",
            "-threads",
            "1",
            "-fflags",
            "+bitexact",
            "-map_metadata",
            "-1",
            "-f",
            "webm",
            str(output / "fixture.webm"),
        ]
        with subprocess.Popen(
            command, stdin=subprocess.PIPE, stderr=subprocess.PIPE
        ) as encoder:
            assert encoder.stdin is not None
            try:
                for index in range(FRAMES):
                    frame = bytearray(bytes((30, 35, 45)) * WIDTH * HEIGHT)
                    rectangles = [
                        (40 + index * 4, 100, 80, 120, (240, 80, 80)),
                        (500, 160, 70, 100, (80, 200, 240)),
                    ]
                    for x, y, width, height, color in rectangles:
                        row = bytes(color) * width
                        for row_y in range(y, y + height):
                            offset = (row_y * WIDTH + x) * 3
                            frame[offset : offset + len(row)] = row
                    encoder.stdin.write(frame)
            except BrokenPipeError:
                pass
            finally:
                encoder.stdin.close()
            assert encoder.stderr is not None
            error = encoder.stderr.read().decode("utf-8", errors="replace")
            if encoder.wait() != 0:
                raise RuntimeError(f"ffmpeg failed: {error.strip()}")
        for name in ("index.html", "fixture.js", "fixture.css"):
            shutil.copyfile(Path(__file__).with_name(name), output / name)
        expected = {
            "schema_version": 1,
            "synthetic_only": True,
            "width": WIDTH,
            "height": HEIGHT,
            "fps": FPS,
            "frames": FRAMES,
            "duration_seconds": FRAMES / FPS,
            "moving_target": {
                "x": "40 + 4 * frame_index",
                "y": 100,
                "width": 80,
                "height": 120,
            },
            "stationary_target": {"x": 500, "y": 160, "width": 70, "height": 100},
            "frame_time_rule": "frame_index = min(79, floor(currentTime * 10))",
            "ffmpeg_version": subprocess.check_output(
                ["ffmpeg", "-version"], text=True
            ).splitlines()[0],
            "video_sha256": hashlib.sha256(
                (output / "fixture.webm").read_bytes()
            ).hexdigest(),
        }
        (output / "expected.json").write_text(json.dumps(expected, indent=2) + "\n")
    except BaseException:
        shutil.rmtree(output)
        raise


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    try:
        generate(args.output)
    except (OSError, RuntimeError) as exc:
        print(f"fixture generation failed: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
