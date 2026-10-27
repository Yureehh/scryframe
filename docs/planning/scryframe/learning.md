# Scryframe learning guide

Read only the relevant section when selecting a [story](kanban.md). Concepts support
implementation/research discussion; they are not additional tasks or evidence of
completed experiments. [Research](research.md) owns source-backed decisions.

## E01 — Reuse, inference and trainable state

An ONNX file describes a computation usable for inference. A training checkpoint
must match the trainer architecture/parameters; an exact interrupted-run resume also
needs optimizer, schedule, RNG and data/progress state. Having a baseline inference
model saves work without proving that its original training can be continued.
Architecture and artifact licenses are different questions from artwork/data rights.

## E02 — Capture, coordinates and trust

Tab capture provides rendered pixels; pointer events arrive in CSS coordinates.
Frame dimensions, preprocessing, viewport/zoom and session generations connect them.
Multiplying by devicePixelRatio alone is insufficient. A content script sees webpage
data and is a narrower trust boundary than an extension-owned compute context.
An iframe may be visible in captured pixels without exposing its internal pointer.
The extension's own preview can also appear in its next frame unless tested handling
prevents that feedback. Synthetic shapes let us isolate these failures before ML.

## E03 — Catalog identities and reference matching

The underlying card, face, printing and illustration are not interchangeable IDs.
An image embedding is a vector representation compared to reference vectors, not a
classifier requiring one learned output class per printing. A new card/reference
bank may therefore work without training, but its actual accuracy must be tested.
Deterministic canonical exports and byte hashes let us identify which exact inputs
produced a bank; they do not themselves establish permission or publisher authenticity.

## E04 — Evaluation, abstention and leakage

Detection asks where a card is; recognition asks which reference identity fits its
crop. A missed box, wrong match and deliberate abstention are different outcomes.
High precision among shown results can conceal nearly zero coverage, so both matter.
Similarity is not a calibrated probability. Neighboring frames are correlated; split
by recording groups and compute uncertainty at a defensible independent unit.
Tabletop camera/sleeve/glare/size conditions require real footage evaluation, not
only clean card images. Do not tune from the locked final-test set.

## E05 — Transfer learning, devices and export

Fine-tuning adapts a compatible initialization to permitted task data. Synthetic
augmentation helps only if its transformations match the observed deployment errors.
CPU/MPS availability flags do not prove forward/backward/optimizer/export support.
Use identical small workloads and declared numerical tolerances before comparing
throughput/memory. Export parity asks whether the deployed ONNX path preserves the
checkpoint's relevant outputs and acceptance decisions. A new recognizer needs a
compatible rebuilt reference bank, even if its vector dimension is unchanged.

## E06 — Asynchronous browser interaction

Capture, model loading, pointer motion, navigation and inference can finish out of
order. Session/document/frame/geometry identity prevents a late answer from appearing
over another video or tab. Stop must invalidate pending work and release resources.
Safe text rendering, full-card credits, focus and dismissal are part of useful UI,
not optional polish after recognition works. Loading/error/unknown are distinct states.

## E07 — Profiling, updates and conditional improvements

Measure cold initialization separately from warm hover latency, and separate capture,
detection, embedding, lookup and rendering costs. A faster model is not necessarily
a faster or more accurate companion. New sets and image scans require versioned
catalog/bank refresh; incompatible updates must not become active halfway through.
Geometry and direct-video capture each add costs and failure paths. They earn their
place through fixed paired comparisons, not through presumed sophistication.

## E08 — Beta evidence and distribution

Technical readiness means a build and behavior were verified. Publication also needs
rights/notices, privacy claims matching observed requests, the correct extension
identity and explicit authorization. A beta cannot silently collect footage or become
telemetry. Reproducibility needs documented source/dependency/data inputs; identical
build claims require an actual rebuild comparison. A required unofficial notice does
not by itself grant model/artwork distribution rights.

## E09 — Desktop browser portability

WebExtensions share many concepts but not every capture API, background context or
manifest behavior. A port starts with proof of the necessary user interaction, then
reuses compatible code and isolates actual differences. Browser support and OS support
are separate evidence dimensions. A successful Mac Chrome test proves neither Brave
nor Windows/Linux behavior; a converted Safari package alone proves no gameplay UX.

## E10 — Producer evidence and presentation

The research workload owns its source/data/model/config/evaluation records. Lyceum
should read those facts rather than create another tracker or generate placeholder
results. Public views must preserve provenance while withholding private frames and
unapproved artifacts. Recognition remains local and usable without a Strixia account,
website or server.
