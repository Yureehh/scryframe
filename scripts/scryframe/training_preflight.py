"""Prove pinned CardVision training operations on owned tensors outside the workspace."""

import argparse
import hashlib
import importlib
import json
import math
import os
import platform
import resource
import subprocess
import time
from pathlib import Path
from typing import Any

PIN = "b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc"
RESEARCH = Path("/Users/yureeh/scryframe-research")


def reserve_output(output: Path) -> Path:
    """Reserve a new external evidence directory without replacing prior work."""
    output = output.absolute()
    if not output.parent.resolve().is_relative_to(RESEARCH.resolve()):
        raise ValueError("preflight output must be inside the external research root")
    output.mkdir(exist_ok=False)
    return output


def source_revision(root: Path) -> str:
    """Refuse an unreviewed source revision or local changes before importing it."""
    revision = subprocess.check_output(
        ["git", "-C", str(root), "rev-parse", "HEAD"], text=True
    ).strip()
    dirty = subprocess.check_output(
        ["git", "-C", str(root), "status", "--porcelain"], text=True
    ).strip()
    if revision != PIN or dirty:
        raise ValueError("training preflight requires the clean audited CardVision pin")
    return revision


def prove(device: str, output: Path) -> dict[str, Any]:
    """Exercise the upstream encoder, losses, optimizer, checkpoint and ONNX export."""
    torch = importlib.import_module("torch")
    np = importlib.import_module("numpy")
    model_api = importlib.import_module("cardvision.train_recognizer.model")
    loss_api = importlib.import_module("cardvision.train_recognizer.losses")
    loop = importlib.import_module("cardvision.train_recognizer.loop")
    config = importlib.import_module("cardvision.train_recognizer.config")
    export = importlib.import_module("cardvision.export.recognizer")
    torch.set_num_threads(2)
    if os.environ.get("PYTORCH_ENABLE_MPS_FALLBACK") == "1":
        raise ValueError("silent MPS fallback must be disabled for this proof")
    if device == "mps" and not torch.backends.mps.is_available():
        raise RuntimeError("MPS is unavailable; no automatic CPU substitution")
    torch.manual_seed(0)
    model = model_api.Encoder(init="random").to(device)
    head = loss_api.ArcFace(4, 128, 32.0, 0.2).to(device)
    optimizer = torch.optim.AdamW(
        list(model.parameters()) + list(head.parameters()), lr=3e-4, weight_decay=1e-4
    )
    scheduler = torch.optim.lr_scheduler.LambdaLR(
        optimizer, lambda step: loop.lr_factor(step, 3, 22)
    )
    generator = torch.Generator().manual_seed(19)
    bank = torch.randn(4, 3, 128, 128, generator=generator)
    crops = torch.randn(8, 3, 128, 128, generator=generator)
    arts = bank[[0, 1, 2, 3, 0, 1, 0, 0]].clone()
    labels = torch.tensor([0, 1, 2, 3, 0, 1, -1, -2])
    model.eval()
    with torch.no_grad():
        initial_embeddings = model(crops.to(device)).cpu().numpy()
    np.save(output / "initial-embeddings.npy", initial_embeddings)
    initial_weight = model.proj.weight.detach().cpu().clone()
    step = loop.Step(
        model,
        head,
        optimizer,
        scheduler,
        config.DEFAULTS["loss"],
        bank.to(device),
        None,
    )
    model.train()
    # Two warm-up updates are excluded from the measured interval, but included in state.
    losses = []
    elapsed = []
    for index in range(22):
        if device == "mps":
            torch.mps.synchronize()
        started = time.monotonic()
        loss = step(crops, arts, labels)
        if device == "mps":
            torch.mps.synchronize()
        elapsed.append(time.monotonic() - started)
        if not math.isfinite(loss):
            raise ValueError(f"non-finite loss at update {index}")
        for parameter in list(model.parameters()) + list(head.parameters()):
            if not bool(torch.isfinite(parameter).all()):
                raise ValueError(f"non-finite weights at update {index}")
            if parameter.grad is not None and not bool(
                torch.isfinite(parameter.grad).all()
            ):
                raise ValueError(f"non-finite gradients at update {index}")
        losses.append(loss)
        print(f"{device}: update {index + 1}/22 loss={loss:.6f}", flush=True)
    if torch.equal(initial_weight, model.proj.weight.detach().cpu()):
        raise ValueError("optimizer did not update the encoder")
    checkpoint = output / "checkpoint.pt"
    torch.save({"model": model.cpu().state_dict()}, checkpoint)
    restored = model_api.Encoder(init="random")
    restored.load_state_dict(torch.load(checkpoint, weights_only=True)["model"])
    model.eval()
    restored.eval()
    with torch.no_grad():
        reference = model(crops).numpy()
        actual = restored(crops).numpy()
    np.testing.assert_allclose(actual, reference, atol=1e-3, rtol=1e-2)
    if float(export.row_cosines(reference, actual).min()) < 0.999:
        raise ValueError("checkpoint round-trip embedding mismatch")
    parity = export.export_recognizer(restored, output / "export")
    return {
        "device": device,
        "initialization": "random technical control; not a Magic training run",
        "batch": 8,
        "positive_rows": 6,
        "negative_rows": 2,
        "warmup_updates": 2,
        "measured_updates": 20,
        "losses": losses,
        "seconds_per_measured_update": sum(elapsed[2:]) / 20,
        "measured_rows_per_second": 160 / sum(elapsed[2:]),
        "rss_peak_bytes": resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
        "mps_allocated_bytes": (
            torch.mps.current_allocated_memory() if device == "mps" else None
        ),
        "checkpoint_sha256": hashlib.sha256(checkpoint.read_bytes()).hexdigest(),
        "checkpoint_scope": "encoder round trip only; not exact training recovery",
        "onnx_parity": parity["parity"],
        "versions": loop.versions(),
    }


def main() -> int:
    """Write truthful success or failure evidence in a newly reserved directory."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--device", choices=("cpu", "mps"), required=True)
    args = parser.parse_args()
    revision = source_revision(args.source)
    output = reserve_output(args.output)
    started = time.monotonic()
    report: dict[str, Any] = {
        "source_commit": revision,
        "platform": platform.platform(),
        "device": args.device,
        "fallback_enabled": os.environ.get("PYTORCH_ENABLE_MPS_FALLBACK"),
    }
    try:
        module = importlib.import_module("cardvision.train_recognizer.model")
        if (
            module.__file__ is None
            or Path(module.__file__).resolve().parents[2] != args.source.resolve()
        ):
            raise ValueError("imported CardVision differs from the verified checkout")
        report.update(prove(args.device, output), status="passed")
    except Exception as error:
        report.update(
            status="failed", error_type=type(error).__name__, error=str(error)
        )
        raise
    finally:
        report["wall_seconds"] = time.monotonic() - started
        with (output / "report.json").open("x") as destination:
            json.dump(report, destination, indent=2, allow_nan=False)
            destination.write("\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
