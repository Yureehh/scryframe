# Scryframe Mac setup and research gates

Proposed commands, not executed setup. M0 downloaded text/metadata only. Owner approval
is required before checkout/dependency/model/data acquisition or training. Main
Strixia remains Python 3.12 with its existing uv lock; never add CardVision/PyTorch/
ONNX/YOLOX requirements for Scryframe to that workspace.

## Observed hardware and current workspace

On 2026-10-20: Apple M2, arm64, 8 GiB RAM, macOS 26.6.2 build 25G83, about 64 GiB
free on the checkout volume. uv 0.7.5, Node v26.0.0, workspace Python 3.12.13 and
PyTorch 2.14.1 were observed. MPS reports built/available, which is not evidence
that CardVision training works. Importing workspace PyTorch warned that NumPy is
absent; do not expand unrelated workspace dependencies to resolve this research need.

Recheck before setup using `sw_vers`, `uname -m`, `sysctl -n hw.memsize`,
`sysctl -n machdep.cpu.brand_string`, `df -h .`, `uv --version` and `node --version`.
Free space changes; ask for a storage budget/location before downloading bulk/images.
Use a separate work root, default `~/scryframe-research`, subject to approval.

## Isolated baseline installation

Upstream's locks were tested with CPython 3.10 arm64. Use that first for the external
environment only; record the actual interpreter patch/build. Do not install yt-dlp
or use unpermissioned video downloading. If current wheels/interpreter cannot meet
the lock, report the failing requirement and validate a separate 3.12 lock rather
than upgrading packages silently.

After setup approval, run these from a shell with uv/Git installed. They create a
new external checkout and fail if its destination exists; never replace an existing
research tree. No environment activation is needed.

```sh
export SCRYFRAME_RESEARCH="$HOME/scryframe-research"
mkdir -p "$SCRYFRAME_RESEARCH"
git clone https://github.com/ryangswe/riftsight-vision.git "$SCRYFRAME_RESEARCH/cardvision"
git -C "$SCRYFRAME_RESEARCH/cardvision" checkout --detach b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc
cd "$SCRYFRAME_RESEARCH/cardvision"
uv python install 3.10
uv venv --python 3.10 .venv
uv pip install --python .venv/bin/python -r requirements-lock.txt
uv pip install --python .venv/bin/python --no-deps -e .
uv run --no-project --python .venv/bin/python cardvision --version
uv pip freeze --python .venv/bin/python > "$SCRYFRAME_RESEARCH/baseline-freeze.txt"
```

The freeze redirection above is for a new setup only; use a fresh destination for
subsequent captures. During implementation replace ad hoc reports with exclusive
run-specific output. Model files/footage are not installed by these commands.
Run the upstream generated-toy quickstart only after approval; stand-in model
outputs demonstrate wiring, not recognition accuracy.

Training setup is a later gate. Audited training lock pins torch 2.14.1,
torchvision 0.29.1, ONNX/ORT 1.23.2, NumPy 2.2.6, Pillow 12.3.0 and
opencv-python-headless 5.0.0.93. Install its exact requirements first. YOLOX needs
PyTorch already present and conflicts with its own dependency metadata, so upstream
requires the pinned no-deps/nonisolated build:

```sh
# Run in the external CardVision checkout, after training-setup approval.
uv pip install --python .venv/bin/python -r requirements-lock-train.txt
# Preflight must first select/pin compatible setuptools and wheel in a reviewed
# build-tools.lock; upstream's training lock omits these build prerequisites.
uv pip install --python .venv/bin/python -r "$SCRYFRAME_RESEARCH/build-tools.lock"
uv pip install --python .venv/bin/python --no-deps --no-build-isolation 'yolox @ git+https://github.com/Megvii-BaseDetection/YOLOX@6ddff4824372906469a7fae2dc3206c7aa4bbaee'
uv pip freeze --python .venv/bin/python > "$SCRYFRAME_RESEARCH/training-freeze.txt"
```

`build-tools.lock` is a planned preflight output, not an existing file. These commands
are not yet a fully reproducible installation: interpreter patch, build tools/wheels,
resolution/install logs and platform hashes still need capture. Stop at that missing
lock rather than guessing an unconstrained setuptools version. Pin a validated complete
environment before claiming reproducibility. Do not use pip/uv upgrade-all commands.

## Preflight and CPU/MPS gate

In the external environment report Python/macOS/architecture, RAM/free space, package
versions, MPS built/available and selected device. No CUDA assumption. Run the same
small deterministic batch from the same initial weights/seed on CPU and MPS for each
trainer. Check forward/backward, finite loss/gradients, optimizer parameter change,
checkpoint save/reload and CPU ONNX export/runtime parity. Compare loss trajectories
and outputs with stated tolerances, not exact cross-device equality.

Recognizer auto-selects CUDA→MPS→CPU upstream. Detector auto-select deliberately skips
MPS; explicit `--device mps` is required for the experiment. Record each unsupported
operation and minimal reproduction. Do not silently set global MPS fallback or switch
the whole job to CPU. A targeted compatibility patch needs its own source diff/tests.
If only CPU works, present measured cost and obtain the training-strategy decision.

Synchronize MPS timing, warm up, repeat a fixed number of steps and report iteration
throughput, process RSS and available MPS allocated/driver memory. Start with tiny
micro-workloads on 8 GiB; choose batches from measured memory. Test 0/1 loaders first,
then decoding/caching/transfers only when profiling identifies them. No throughput
or duration estimate is established by M0.

Released ONNX baselines cannot initialize upstream trainers. Obtain a compatible
permission-reviewed checkpoint, or approve COCO/ImageNet/random initialization as a
new experiment. Current checkpoint restart is weights-only, not exact optimizer/RNG
resume; long runs need a demonstrated full-state checkpoint plan or explicitly new
continuation-run lineage. Do not begin long training with an untested recovery claim.

## Baseline data and execution

Before M2: authorize model bytes and notices; authorize reference-image preprocessing;
freeze permissioned tabletop recording groups and catalog selection. Digital footage
is a separately authorized secondary evaluation and is not a prerequisite of the
first tabletop baseline. Keep all
raw/derived assets outside Git. Verify published model hashes against actual bytes;
the M0 audit only read their manifests. Use CardVision's current CLI rather than
rewriting its generator, bank builder, labeler, grouped evaluator or exporter.

Documented future forms, with the external environment's `cardvision` executable:

```sh
uv run --no-project --python .venv/bin/python cardvision build-bank --catalog "$SCRYFRAME_RESEARCH/work/catalog.json" --art "$SCRYFRAME_RESEARCH/work/art" --recognizer "$SCRYFRAME_RESEARCH/work/recognizer.onnx" --out "$SCRYFRAME_RESEARCH/work/bank.json"
uv run --no-project --python .venv/bin/python cardvision infer "$SCRYFRAME_RESEARCH/work/clip.mp4" --detector "$SCRYFRAME_RESEARCH/work/detector.onnx" --recognizer "$SCRYFRAME_RESEARCH/work/recognizer.onnx" --bank "$SCRYFRAME_RESEARCH/work/bank.json" --catalog "$SCRYFRAME_RESEARCH/work/catalog.json" --accept "$SCRYFRAME_RESEARCH/work/accept.json"
uv run --no-project --python .venv/bin/python cardvision verify-release "$SCRYFRAME_RESEARCH/work/release.json"
```

Those inputs do not exist. `verify-release` requires a release generated with the
same pinned toolkit. Add export/training commands only alongside actual validated
configs and inputs. See [upstream contracts](../../planning/scryframe/upstream-audit.md)
and [evaluation unit](../../planning/scryframe/README.md#u4-m2--unchanged-magic-video-baseline).

Split by recording group, check duplicates, lock final test, calibrate on development.
Record configs/seeds/source dirty patch, system/dependencies, data hashes/splits,
duration/memory/metrics/failures and model/export hashes for every run. Report digital
and physical results separately and use group-aware confidence intervals. Upstream
performance claims and toy outputs never become Scryframe metrics.


## Executed inference setup — SCF-076, 2026-10-21

Owner-authorized root: `/Users/yureeh/scryframe-research`. Detached upstream
revision remains b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc. In that checkout:

```sh
uv venv --python 3.10 .venv
uv pip install --python .venv/bin/python -r requirements-lock.txt
uv pip install --python .venv/bin/python setuptools==80.9.0
uv pip install --python .venv/bin/python --no-deps --no-build-isolation -e .
uv run --no-project --python .venv/bin/python cardvision --version
uv run --no-project --python .venv/bin/python python examples/toy_quickstart.py /Users/yureeh/scryframe-research/toy-smoke-20261021
```

The last path was fresh; do not rerun upstream's overwriting toy script over needed
outputs. Use a fresh path for future smokes. CPython resolved to 3.10.17. Setuptools
80.9.0 is a separate build-tool pin, satisfying upstream >=77 without unconstrained
isolated builds. Upstream lock installation succeeded unchanged. The toy run printed
one frame/six faces/three named; its fixed-box detector and toy projection prove
wiring only. OpenCV also decoded the owned synthetic WebM. Provenance/freeze files
are external, as recorded in E03. This setup installs neither training dependencies
nor released recognition models and makes no MPS training claim. The initial venv
command was run from the workspace and printed its >=3.12 compatibility warning;
subsequent installation and execution used the external checkout and explicit venv.

The executed [English reference pilot](reference-pilot.md) records unchanged model/bank commands, input hashes, image deletion and actual timings; no training is implied.

## Preflight e proposta training — 2026-10-24

Sola lettura: Apple M2 arm64, RAM 8 GiB, macOS 26.7.1 build 25G241, circa
67 GiB liberi sul volume di ricerca, uv 0.7.5. Nessuna compatibilità MPS dimostrata.
Il [piano del pilota](../../planning/scryframe/training-pilot-plan-20261024.md)
contiene i comandi proposti per una nuova venv esterna, distinta dalla venv di
inferenza, e i gate CPU/MPS/recupero. Quei comandi non sono stati eseguiti;
ricontrollare hardware e spazio prima di un incremento autorizzato.

## Training foundation executed — 2026-10-24

The [execution report](../../planning/scryframe/training-foundation-20261024.md)
records the installed separate venv, verified CPU/MPS operations, export and complete
epoch recovery. Use [the scoped patch instructions](../../../scripts/scryframe/patches/README.md)
for the separate training source; keep the original inference checkout clean.
The venv alone is not a Magic training result. Source, data, device and schedule
must match before exact recovery; workers=0 and epoch boundaries only.

## First Magic pilot completed — 2026-10-24

[Measured result and rejection](../../planning/scryframe/training-pilot-results-20261024.md):
five MPS epochs completed, FP32 export/bank/release checks passed, original model
retained after the candidate regressed. FP16W is excluded following an edge parity
failure. ORT Web WASM was checked in Node, not as a new Chrome/Brave UI validation.

Reference originals, composites, derived crops and pixel tensor fixtures were deleted
after verification. Existing training commands cannot rerun from the empty image paths.
Reproduction needs separately authorized reacquisition, exact input-hash verification,
fresh generations and the recorded producer patch/runtime. If source bytes changed,
record a new snapshot; do not silently substitute new images. Owner gameplay frames
and labels remain intact. No additional training/download or publication follows
from the completed pilot.
