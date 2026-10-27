# Scryframe M0 upstream audit — 2026-10-20

Research only. Inspected bounded source text, GitHub API metadata and HF model metadata in a temporary audit workspace. No clone, upstream installation, model/image/video download, training, upstream tests or browser compatibility execution. Searches for repository deprecation/sunset/breaking changes produced no useful targeted result; inspected current project docs do not announce sunset. This is not a maintenance guarantee.

## Exact revisions and evidence

| Source | Revision observed | Status |
|---|---|---|
| ryangswe/riftsight-vision main | `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc` | toolkit package `cardvision` 0.1.0 |
| ryangswe/kenbunshoku main | `8a319d72ccf381836aaa8517c69b1a4756770f74` | extension 0.1.0 |
| Kenbunshoku bundled cardvision-browser | `9e59fee44750e1da7314355768a83ef4d8172f37` | older than observed toolkit main; do not mix untested runtime/release versions |
| HF JuicyKaraageNo1/kenbunshoku-onepiece main | `5526f531863381745780f4377f1cae767077ca77` | B2.1 release `f80d5b56cd907f03` |
| YOLOX used by CardVision | `6ddff4824372906469a7fae2dc3206c7aa4bbaee` | explicit separate installation required |
| Optional OpenCV | `40738fb16ceddb5fb3fea747585f7ce6abb0605b` (tag 5.0.0) | Emscripten SDK 4.0.20; omit initially |

Immutable evidence:
- [CardVision adaptation](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/docs/adapt-your-game.md), [quickstart](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/docs/quickstart.md), [package](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/pyproject.toml).
- [Kenbunshoku adaptation](https://github.com/ryangswe/kenbunshoku/blob/8a319d72ccf381836aaa8517c69b1a4756770f74/docs/make-it-yours.md), [vendor pin](https://github.com/ryangswe/kenbunshoku/blob/8a319d72ccf381836aaa8517c69b1a4756770f74/vendor/cardvision-browser/VENDOR.json).
- [HF immutable model card](https://huggingface.co/JuicyKaraageNo1/kenbunshoku-onepiece/blob/5526f531863381745780f4377f1cae767077ca77/README.md), [release contract](https://huggingface.co/JuicyKaraageNo1/kenbunshoku-onepiece/blob/5526f531863381745780f4377f1cae767077ca77/release.json).

## Reuse strategy and actual model contract

Keep a detached pinned CardVision checkout and its virtual environment outside the uv workspace. Invoke existing CLI for composites, labeling exports, bank construction/update, detector/recognizer training, ONNX export, calibration, grouped evaluation and release verification. Do not reimplement these in Strixia. Build lightweight Scryfall normalization and provenance adapter only. A future narrowly scoped script may orchestrate CLI invocation and register completed evidence in Core, after a real run proves the need.

Verified source uses YOLOX-Nano with two classes (face/back), MobileNetV3-Small convolutional features (576 channels), global pool, linear projection to 128 values, BatchNorm1d and unit normalization. Upstream released detector initialization traces to COCO YOLOX-Nano; recognizer to torchvision IMAGENET1K_V1. The existing matching pipeline compares embeddings using identity-aware nearest candidates, tau and delta, rotation retry and explicit abstention. Preserve its preprocessing and baseline before any change.

HF release contract: detector float32 input 640x384, NCHW BGR 0–255, top-left pad114 letterboxing, Pillow bilinear, graph-decoded output5040x7; score=obj*max(cls), threshold0.3, class-agnostic greedy NMS IoU0.45, max80 proposals, min crop24px. Recognizer float32 full128 preprocessing, dim128. Accept tau0.62/delta0.05 with rotationRetry. Hover maxAge2000ms, analysis width720–1920. These are upstream settings, not Magic calibration.

CardVision's original v0.1.0 baseline release id `201478a00d6ef6ba` is published on GitHub. Detector sha256 `dd9dc32b74756d83316bf8347784f09fad69d6f54c55384c1d093cb312727185`; recognizer `a65ee03103893c39f8a0bbde9b3d18b8540130205df7883c4467b2673c47fd3b`. Release manifests and published checksums were inspected; model bytes were not downloaded/verified. Use this unchanged Riftbound pair for Experiment A and a Magic bank, preserving the original accept rule as a named baseline; optional One Piece pair is an additional comparison, never a silent baseline replacement.

[Released files and hashes](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/docs/release-files.md).

**Important limitation:** CardVision's public release is ONNX-only, with no trainable PyTorch checkpoint. `--init` takes a compatible PyTorch or safetensors checkpoint, not ONNX. M3 cannot promise continuation from the exact M2 ONNX model without obtaining/reconstructing a verified trainable checkpoint. Supported alternatives are fine-tuning from documented COCO/ImageNet starts, or owner-approved upstream checkpoint acquisition. Preserve the unchanged ONNX M2 baseline whichever is chosen. Recognizer checkpoint restart reads weights only and explicitly has no optimizer state; detector checkpoint restart similarly restores model weights only. Exact interrupted-run resume needs a separate bounded improvement, or document weights-only continuation as a new run.

Sources: [recognizer architecture/checkpoint contract](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/cardvision/train_recognizer/model.py), [detector initialization](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/cardvision/train_detector/model.py).

## Adapter: exact formats and constraints

CardVision catalog has top-level `game`, `locale`, optional `identity`, `cards`, optional `kinds`, `facets`. Required card keys: `id`, `name`, `art`; optional `kind`, `printingOf`, `token`, `facets`. Unknown keys are rejected. IDs are unique, at most64 non-whitespace/control-free characters. `art` is null, a relative path or HTTP(S) URL. Prefer local content-addressed files for reproducible runs; preserve URL in separate normalized provenance. Missing/placeholder images get `art:null`, never an invented image. Facets require declarations and exact types.

The native contract cannot carry the complete Scryfall identity and metadata schema: retain normalized printing/face/Oracle/illustration records and provenance in a versioned sidecar, and emit a strict CardVision projection. Set `identity:"printing"`; make canonical face entries `printingOf:null`, other entries of the same Oracle/face identity point directly at that canonical entry. Chains are rejected. Deterministically choose and record canonical anchors. A face-level ID can be a Scryfall UUID plus face index and remains under64 chars. Do not let identical display names determine Magic identity. Keep exact printing and illustration distinctions in sidecar/evaluation even if recognition correctness groups printings.

Initial support: English normal single-faced cards with approved catalog selection and usable imagery; do not drop excluded/unknown identities silently. Missing Oracle IDs must not be merged by name; mark unsupported/independent with explicit reason. Multi-face mappings can be represented in sidecar now and excluded explicitly from experimental bank until validated. Scryfall live manifest changes (JSONL/compression rather than historical JSON arrays) must be handled by adapter based on current API source, independently of this upstream contract.

Bank is JSON with `entries:[{cardId,vec,artV?}]`; vec is base64 little-endian fp16, normalized again on load, not uncompressed128-element arrays. artV is first16 hex of source image-byte SHA256. Full SHA256 must remain in Scryframe provenance; artV alone is not a collision-resistant artifact identity. Existing build-bank supports extending existing banks and checking stale art. Do not design new compression/sharding before measuring this existing representation.

Release is schemaVersion1, kind vision-release, hashes and byte sizes for detector/recognizer/bank/catalog/identity groups; embedded accept/runtime settings, content-derived16-hex id. Build/verify existing contract; outer Scryframe provenance additionally pins full source/config/model/catalog hashes.

Sources: [catalog validator](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/cardvision/core/catalog.py), [bank](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/cardvision/core/bank.py).

Existing labeler supports box/corner/training/point/center modes and training/development/test roles. Coordinates are frame pixels for boxes/corners, normalized for points/centers. Export through existing tools. Frame groups and permissions still need Scryframe source records. Grouped evaluation already exists; reuse and extend outcome accounting rather than deriving independent-frame confidence intervals.

## Mac environment plan (commands proposed, not executed)

Use upstream tested CPython3.10 arm64 baseline in its external environment only, contingent on installed/available interpreter, package wheel resolution and hardware discovery. Strixia stays Python3.12. CardVision supports>=3.10, but download extra warns yt-dlp is dropping3.10; owner footage needs no yt-dlp. If3.10 installation is unavailable or unsupported, validate a separate3.12 lock rather than silently resolving arbitrary upgrades.

The authoritative Scryframe installation recipe is the [Mac development runbook](../../runbooks/scryframe/mac-development.md). It uses uv without manual activation and stops at the missing reviewed build-tools lock. Do not execute a separate unconstrained setup recipe from this audit.

Setuptools is required for nonisolated YOLOX installation but not pinned by upstream train lock; resolve/pin build tools during preflight before claiming fully reproducible environment. Avoid pip -U. Training lock pins torch2.14.1, torchvision0.29.1, ONNX1.23.2, ORT1.23.2, numpy2.2.6, pillow12.3.0, opencv-python-headless5.0.0.93. These were read from upstream, not locally installed/validated. Pin a successful complete environment export with architecture/platform/build-tool provenance. Node>=22; extension has ORT Web1.29.0, TypeScript5.9.3, esbuild0.28.2, vitest5.0.3 with committed package-lock. Use npm ci, never unconstrained install.

CPU and MPS need actual forward/backward/optimizer/finiteness/save-reload/export parity gates. Recognizer auto-selects CUDA→MPS→CPU. Detector auto intentionally skips MPS, though `--device mps` or CARDVISION_DEVICE=mps forces it; requesting unavailable hardware is an error. Compare fixed toy batches first on cpu/mps, then small permitted data, synchronize timing, report memory and iteration rates. This may expose YOLOX unsupported ops; targeted compatibility fix requires evidence and separate patch. Do not set global fallback without profiling. Upstream timings are other hardware/data, not Scryframe results.

[Train lock](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/requirements-lock-train.txt), [device selection](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/cardvision/core/device.py), [detector exclusion](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/cardvision/train_detector/trainer.py).

## Extension reuse and generic capture incompatibility

Kenbunshoku is actual MV3 source, minimum Chrome121. It uses persistent YouTube/Twitch host permissions, content scripts in all frames, page-embedded web-accessible compute.html/tooltip.html, extension worker, direct video→canvas→ImageBitmap capture, source/pointer gate and generation/request-id stale reply rejection. It does **not** implement tabCapture/offscreen. Model/release bundled. Background handles action/settings; not pixel processing. Geometric optional stage adds unlimitedStorage and OpenCV; omit for Scryframe baseline. Its config accepts YouTube/Twitch toggles, image hosts, settings endpoint, icons, key and model/legal files. Arbitrary domains are not a config-only feature.

Strong reuse: CardVision browser runtime (preprocess/detect/embed/search/accept), scheduling/generation freshness concepts, geometry unit tests, tooltip layout/accessibility foundations, release hash guards, build/legal packaging checks, local-player smoke design. Adapt in a bounded M4 change after model/data permission gate, with Apache provenance. Do not copy whole repository now; no One Piece CDN publisher, settings hosts, keys/icons, model bank or claims.

Security change is material: existing `shared/messages.ts` explicitly says a webpage can post messages into compute/tooltip frames and read replies; tag marker is a discriminator, not authentication. Frame accepts same allowed page origin/source, not isolated content-script identity. Broadening allowedParentOrigin to all websites would expand privileged entry points to arbitrary pages. Generic Scryframe should put compute + captured pixels in extension-owned offscreen/worker contexts, bind control to runtime ports validated with extension id + activated tab/frame/document/session generation, expose no compute page as a web-accessible arbitrary-origin service, and validate bounds/types before action. Never send tab bitmaps over window.postMessage. Content-script pointer/control messages over authenticated extension messaging; any DOM-derived data is untrusted. A renderer compromise/DOM modification is not solved by a secret marker.

Tab-capture implementation/API availability and Brave need a fresh proof at M4: SW user-gesture stream ID→offscreen getUserMedia(video-only)→ephemeral frame surface→worker; explicit stop/navigation/track-end cleanup; one active tab initially; no audio requested or recorded. Do not claim compatibility from Chromium lineage. Current upstream Chrome121 floor should remain provisional default even though capture workflow exists116+; test chosen ORT/runtime requirements before lowering it.

Tab capture changes geometry to viewport coordinates and captures overlays, unlike upstream direct-video path. Mapping must use measured captured frame dimensions vs CSS viewport, resize/zoom/fullscreen invalidation, pointer timestamp/session generation. No free iframe internal-pointer access under activeTab cross-origin permissions. Cross-origin iframe rendered pixels can be captured but pointer reporting may fail, so mark hover unsupported there until a least-privilege solution is tested. No all-sites permissions as workaround. Must explicitly solve tooltip/outline feedback: hide/mask/freeze regions as supported and test that contaminated pixels cannot produce predictions. Direct video remains later optimization only, preserving tainted-canvas failure handling.

Sources: [manifest](https://github.com/ryangswe/kenbunshoku/blob/8a319d72ccf381836aaa8517c69b1a4756770f74/scripts/manifest.mjs), [capture agent](https://github.com/ryangswe/kenbunshoku/blob/8a319d72ccf381836aaa8517c69b1a4756770f74/src/content/agent.ts), [message trust assumptions](https://github.com/ryangswe/kenbunshoku/blob/8a319d72ccf381836aaa8517c69b1a4756770f74/src/shared/messages.ts), [compute frame checks](https://github.com/ryangswe/kenbunshoku/blob/8a319d72ccf381836aaa8517c69b1a4756770f74/src/compute/frame.ts).

## Licensing inventory and gates

- CardVision code/docs: Apache2.0, Raymond Yang2026. Retain LICENSE, NOTICE, PROVENANCE, TRADEMARK and modifications. Label manifests are separately CC BY4.0 (LICENSE-DATA), rights cover annotations only, not videos/card art. No need to copy Riftbound labels for Magic.
- Adapted YOLOX loss/augment files: Megvii Apache2.0 notice and modification statements. Pillow routine reimplementation: retain recorded attribution/license in upstream NOTICE.
- Kenbunshoku source: Apache2.0,2026 The Kenbunshoku authors. Runtime vendored Apache2.0, retain its own LICENSE/NOTICE and VENDOR.json source pin; built LEGAL.txt notices travel with bundles.
- ONNX Runtime Web1.29.0: MIT. Preserve THIRD_PARTY_LICENSES.txt, generated bundle legal comments and binary notices.
- Optional OpenCV5: Apache2.0; generated OpenCV.js also contains zlib, Emscripten MIT/NCSA runtime, musl MIT, LLVM Apache2 with LLVM-exception. Audit generated legal output if stage ever enabled; no need ship them initially.
- HF card metadata says Apache2.0 and LICENSE is present; **NOTICE and PROVENANCE.md are absent in HF main (404)**. Kenbunshoku release-legal provides B2.1-specific NOTICE/PROVENANCE; preserve and checksum exact files alongside any internal model acquisition. HF card is stale about toolkit being unpublished; actual toolkit is now public. Do not follow its unpinned hf download or pip-U setup verbatim.
- Upstream explicitly limits grants to authors' own contributions to weights/bank/catalog arrangement. Riot/Bandai artwork and gameplay rights are not granted. COCO/ImageNet initialization rights are open issues in CardVision provenance; ImageNet terms are not resolved by torchvision BSD3 code license. Released Riftbound models include private training inputs and cannot be rebuilt exactly from public materials. Do not claim upstream baseline fully reproducible training; distinguish reproducible evaluation from reconstructable pretraining.
- Upstream One Piece models are no shortcut around Magic source/artwork rights. Keep new weights/banks private pending publication review. No Scryframe source license chosen and no root license assignment authorized.
- Attribution must visibly name Raymond Yang / JuicyKaraageTCG and CardVision/Kenbunshoku, link pinned source, list modifications and exact artifact provenance. Original branding/public key/extension id not reused. Generate signing material only in future release work; private key outside Git.

[CardVision grant and upstream provenance](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/PROVENANCE.md), [NOTICE](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/NOTICE), [Kenbunshoku notices](https://github.com/ryangswe/kenbunshoku/blob/8a319d72ccf381836aaa8517c69b1a4756770f74/NOTICE), [model legal provenance](https://github.com/ryangswe/kenbunshoku/blob/8a319d72ccf381836aaa8517c69b1a4756770f74/release-legal/PROVENANCE.md).

## Decisions needed for next slice

1. Approve proposed boundary/ADR and M1 offline deterministic adapter first. Fixture-only start requires no bulk/artwork acquisition.
2. Pick bounded English normal-card catalog policy (recommended explicit set list + max count, immutable snapshot and deterministic order), after confirming owner's intended recording/card sample. Do not default to every historical printing.
3. Owner-provided permissioned digital and physical recordings later, before M2 dataset extraction; no need delay fixture-only M1 for footage choice.
4. Publication rights and source-license choice are later gates, not permission inferred by M0. No distribution now.
5. M3 checkpoint initialization/restart gap is recorded; not an M1 blocker.


## CLI verification inputs for board cards

These CLI forms are documented at the pinned adaptation/quickstart source; they are future commands, not executed checks:

```sh
cardvision build-bank --catalog "$SCRYFRAME_WORK/catalog.json" --art "$SCRYFRAME_WORK/art" --recognizer "$SCRYFRAME_WORK/recognizer.onnx" --out "$SCRYFRAME_WORK/bank.json"
cardvision infer "$SCRYFRAME_WORK/clip.mp4" --detector "$SCRYFRAME_WORK/detector.onnx" --recognizer "$SCRYFRAME_WORK/recognizer.onnx" --bank "$SCRYFRAME_WORK/bank.json" --catalog "$SCRYFRAME_WORK/catalog.json" --accept "$SCRYFRAME_WORK/accept.json" --annotate "$SCRYFRAME_WORK/annotated"
cardvision build-release --detector "$SCRYFRAME_WORK/detector.onnx" --recognizer "$SCRYFRAME_WORK/recognizer.onnx" --bank "$SCRYFRAME_WORK/bank.json" --catalog "$SCRYFRAME_WORK/catalog.json" --accept "$SCRYFRAME_WORK/accept.json" --out "$SCRYFRAME_WORK/release.json"
cardvision verify-release "$SCRYFRAME_WORK/release.json"
```

Use trainer CLI `--device cpu` and `--device mps` for paired preflight; recognizer `--init` checkpoint semantics and detector `--download-pretrained`/`--init` are documented. The config/CLI must be audited in full before writing training commands with dataset paths. Public release ONNX inference is not checkpoint fine-tuning.

Sample license/version register for planning: CardVision0.1.0 Apache2; Kenbunshoku0.1.0 Apache2; ORT Web1.29.0 MIT; YOLOX pinned6ddff48 Apache2; torchvision0.29.1 BSD3 code with distinct ImageNet weight terms; optional OpenCV5.0.0 Apache2 plus generated third-party notices. Versions read from exact manifests; full dependency/transitive distribution inventory remains a release build output and is not claimed completed by this sampled audit.
