"""Interrupted extraction cleans private staging without touching existing data."""

import importlib.util
import subprocess
from pathlib import Path
from types import SimpleNamespace

import pytest

SCRIPT = (
    Path(__file__).resolve().parents[4] / "scripts/scryframe/sample_tabletop_pilot.py"
)
spec = importlib.util.spec_from_file_location("tabletop_sampling", SCRIPT)
assert spec is not None and spec.loader is not None
sampler = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sampler)


def test_timestamp_plan_is_bounded_and_reproducible() -> None:
    assert sampler.sample_times(None) == (1800, 4800, 7800)
    assert sampler.sample_times([5400, 600, 3000]) == (600, 3000, 5400)
    for bad in ([], [1], [10048], [600, 600], list(range(600, 613))):
        with pytest.raises(ValueError, match="timestamps"):
            sampler.sample_times(bad)


@pytest.mark.parametrize("interrupted", [False, True])
def test_timeout_or_interrupt_does_not_publish_or_leave_clip_staging(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, interrupted: bool
) -> None:
    output = tmp_path / "sample"
    original = tmp_path / "owner-labels.json"
    original.write_text("preserve me")
    monkeypatch.setattr(sampler.sys, "argv", [str(SCRIPT), "--output", str(output)])
    monkeypatch.setattr(
        sampler,
        "importlib",
        SimpleNamespace(
            import_module=lambda _: SimpleNamespace(
                __file__=str(tmp_path / "cardvision/data/fetch.py"),
                sections_supported=lambda: True,
            )
        ),
    )
    killed = []

    class Child:
        pid = 424242
        calls = 0

        def __init__(self, args: list[str], **kwargs: object) -> None:
            stage = Path(args[args.index("--output") + 1])
            (stage / "temporary-clip.mp4").write_bytes(b"unfinished")

        def communicate(self, timeout: int | None = None) -> tuple[bytes, bytes]:
            self.calls += 1
            if self.calls == 1:
                if interrupted:
                    raise KeyboardInterrupt
                raise subprocess.TimeoutExpired("fixture-extractor", timeout or 0)
            return b"", b""

        def poll(self) -> None:
            return None

    monkeypatch.setattr(
        sampler, "os", SimpleNamespace(killpg=lambda pid, sig: killed.append(pid))
    )
    monkeypatch.setattr(
        sampler,
        "subprocess",
        SimpleNamespace(
            check_output=lambda args, **kwargs: (
                sampler.PIN if args[-1] == "HEAD" else ""
            ),
            Popen=Child,
            PIPE=subprocess.PIPE,
            TimeoutExpired=subprocess.TimeoutExpired,
        ),
    )
    expected = KeyboardInterrupt if interrupted else ValueError
    with pytest.raises(expected):
        sampler.main()
    assert killed == [424242]
    assert not output.exists() and not output.is_symlink()
    assert not list(tmp_path.glob(".scf-tabletop-*"))
    assert original.read_text() == "preserve me"
