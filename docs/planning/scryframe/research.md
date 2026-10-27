# Scryframe research and decision guide

Updated: 2026-10-20. This guide explains the evidence/choices behind the
[board](kanban.md); it does not own task state or replace its story cards.
The [upstream audit](upstream-audit.md) and [policy audit](policy-and-capture-audit.md)
retain dated source evidence and exact pins. New browser/rights decisions must
recheck current official sources when their story is selected.

## What we can reuse and what is not yet proven

Reuse pinned CardVision catalog, preprocessing, bank builder, synthetic generator,
labeler, trainers, exporter and evaluation/runtime components. Adapt selected
Kenbunshoku extension concepts with notices; do not import its whole application,
brand, key, original-game bank or permanent site permissions.

The released architecture is YOLOX-Nano detection followed by MobileNetV3-Small
embeddings, a 128-dimensional reference bank and similarity/margin abstention. Preserve
the unchanged baseline before replacing architectures or adding geometry. Existing
banks already encode fp16 vectors; measure actual size/lookup/memory before inventing
new compression/sharding/index systems.

The audited public releases are ONNX inference artifacts. The trainer loaders take
compatible PyTorch/safetensors checkpoints; no direct continuation from those ONNX
releases was demonstrated. Upstream checkpoint restart also does not establish exact
optimizer/scheduler/RNG resume. E01 investigates availability/rights without implicitly
contacting the author; E05 settles initialization and recovery before long training.
See the pinned [adaptation guide](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/docs/adapt-your-game.md)
and [trainer initialization](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/cardvision/train_recognizer/model.py).

Scryframe is a narrower problem than a game-playing agent and can reuse substantial
implementation. That does not establish that fine-tuning is the only remaining task
or that its duration/accuracy is known. The first experiment asks whether unchanged
models plus a Magic bank already work well enough on supported tabletop footage.

## Tabletop evidence and identity semantics

Primary sampling covers actual tournament-style camera views, card sizes, sleeves,
glare, compression, rotation, overlap, occlusion and broadcast overlays. Recordings
from one event/channel may not be independent sources. Digital gameplay is a separately
reported secondary slice and cannot satisfy first-tabletop acceptance.

Preserve Scryfall printing UUID, optional Oracle/illustration IDs and local face
keys. Do not merge by name or train exact-print distinctions invisible in pixels.
CardVision's strict catalog needs an explicit projection plus richer sidecar; see
[ingestion](ingestion.md). Its `identity:printing` groups entries through canonical
roots and is not a demand for exact-printing classification.

Training/dev/final-test data is split by recording groups, with duplicate checks
and explicit source permission. Reference images and synthetic scenes are not real
deployment evaluation. Detector miss, wrong identity/face, abstention and missing
catalog truth need distinct accounting. Runtime Unknown cannot reliably tell which
cause applies. Use grouped intervals and source counts, not hundreds of adjacent
frames as independent observations. The [roadmap](roadmap.md#evaluation-and-release-progression)
defines final-test access and failed-evaluation recovery.

## Browser portability and capture

The first proof is synthetic and contains no Magic media or ML dependency. Chromium
uses user-activated tab capture into an extension-owned offscreen context. Captured
pixels can include visible personal content, while hovering is allowed only on the
bound gameplay surface. Do not capture audio, save/upload frames or trust page-world
messages for privileged operations.

Cross-origin iframe pixels do not grant pointer events inside the iframe. Overlays
can contaminate later frames. Both are measured early proof obligations, not details
that training can solve. The old site-specific Kenbunshoku message bridge cannot be
made generic by broadening allowed origins. See [browser design](browser-design.md).

Desktop scope is Chrome/Brave first, then independently tested Edge, Firefox and
Safari. Shared WebExtension concepts do not guarantee the same capture, background,
manifest, data-cloning, CSP or installation behavior. Screenshot APIs are not proof
of usable continuous video capture. A generic screen-capture API may require different
user consent/selection and is not automatically an extension-context replacement.

- [Chrome tabCapture](https://developer.chrome.com/docs/extensions/reference/api/tabCapture)
  and [offscreen](https://developer.chrome.com/docs/extensions/reference/api/offscreen)
  govern the first context boundary; actual Brave behavior still needs testing.
- [Mozilla incompatibilities](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Chrome_incompatibilities)
  and [screen-capture API](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia)
  inform the Firefox proof, without asserting a ready-made capture path.
- [Apple Safari web extensions](https://developer.apple.com/documentation/safariservices/safari-web-extensions)
  and [Safari extension distribution](https://developer.apple.com/safari/extensions/)
  inform Safari's proof/package review. No Xcode installation, account enrollment,
  fee or native helper is authorized by planning.

Port proofs record feasible supported behavior or concrete blockers. Support labels
require actual browser/version/OS evidence. An unsupported port never justifies
security bypass, unapproved permanent all-site access or a universal-compatibility claim.

## Decision gates and owner input checklist

| Gate | What the owner supplies or decides | When needed |
| --- | --- | --- |
| M0 / architecture | Accept audit separately from proposed ADR and first code story | Before dependent implementation |
| Viewing examples | Tournament links/timestamps and difficult-card examples | Pilot scope/catalog selection |
| First card pool | Initial event/format or representative subset; expand from measured misses | Before freezing the initial bank |
| Footage rights | Source/owner evidence for retention, extraction, annotation, training and publication separately | Before the corresponding data operation |
| Local acquisition | External work root and explicit dependency/model/bulk/image/video budgets | Before each selected acquisition story |
| Training route | Sufficient baseline or diagnosed component improvement; compatible initialization and long-run recovery | After baseline evidence, before training |
| Operating point | Development-measured precision/coverage/latency/memory tradeoff | Before final-test access |
| Port UX | Accept any necessary Firefox/Safari capture-consent or permission differences | After proof, before port implementation |
| Publication | Original-code license, per-artifact/channel approval, real monitored contact and signing/account/cost decisions | Before distributing the respective beta/public artifacts |
| Wider testing | Voluntary tester/hardware access for intended desktop browser/OS combinations | Before advertising those combinations |

Do not ask the owner to supply facts discoverable in the repository or pinned source.
Footage/checkpoint absence is documented as missing evidence, not replaced by invented
permissions, samples, measurements or exact recovery. No provider contact is implicit.

## Decisions already supplied by the owner

On 2026-10-20 the owner selected tabletop tournament viewing as primary, digital
gameplay as secondary, early synthetic capture proof, and major desktop-browser
expansion after the first Chromium implementation. These are current product/sequence
directions, not acceptance of M0, ADR 0004 or application implementation authorization.
The board and cards preserve those separate review boundaries.
