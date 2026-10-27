# ADR 0004: Scryframe ownership and local recognition pipeline

- Status: Accepted — owner approved on 2026-10-20
- Date: 2026-10-20
- Preserves: ADRs 0001 and 0003; no change to Agon/Pythia/Lyceum ownership

The owner selected tabletop tournament broadcasts as primary, digital gameplay as
secondary, early synthetic capture proof and later major desktop-browser ports on
2026-10-20. This updates product/sequence direction; the ADR was subsequently accepted as recorded above.
The backlog expansion request did not accept M0 or authorize application work.
On 2026-10-20 the owner explicitly accepted M0 and this ADR and authorized
SCF-010, SCF-066, SCF-067 and SCF-068. Acquisition, training and publication
remain outside that bounded batch.

## Context

Scryframe is an independent video card-recognition companion, not an Agon playing
agent. CardVision supplies a reusable research pipeline and browser runtime;
Kenbunshoku supplies a site-specific extension reference. Their ML environment is
heavier than the Strixia workspace and their data/model rights need separate review.

## Decision

Keep canonical requirements in `products/scryframe/`, planning in
`docs/planning/scryframe/` and executable setup guidance in `docs/runbooks/scryframe/`.
Create `packages/python/strixia_scryframe/` only with M1a's real metadata normalizer
and export CLI. It owns Scryfall snapshots, identities, validation, provenance and
CardVision projections, with a standard `src/` layout and Python 3.12 baseline.
The first-class top-level product follows Pythia/Lyceum precedent; it is not an
Agon game under the generic `products/<domain>/<product>` example.

Create `apps/scryframe-extension/` only with its first runnable MV3 slice. TypeScript
owns browser capture, lifecycle, coordinate transforms, local runtime integration,
preview, cache and packaging. It operates without API/web services. Core and Agon
must not depend on Scryframe; the extension consumes versioned exports rather than
Python imports or database access.

Use a separate pinned CardVision checkout/environment outside the workspace. Reuse
its catalog, synthetic generator, labeler, training/evaluation/export commands and
browser pipeline. Adapt selected Kenbunshoku concepts with retained notices later;
do not fork its entire application or widen its host list. No vendoring in M0.
Choose one tested browser-runtime revision for M4; Kenbunshoku's vendor pin and
current CardVision main differ, so compatibility is an explicit gate.

Leave Core and the Champions worker unchanged. Core run records may fit later
small evaluation summaries, but its artifact writer materializes bytes and writes
`game-<index>.json`; it does not fit streaming bulk files or model checkpoints.
Use workload-owned versioned files as existing research conventions permit. Revisit
Core only after a concrete consumer demonstrates the need; create no parallel
tracking service. Lyceum later reads real producer metadata.

## Capture and research gates

Primary capture is user-activated tabCapture consumed in an extension-owned offscreen
document. A dedicated worker runs bundled ONNX Runtime Web; an isolated content
script handles authorized pointer/preview UI. Do not reuse a privileged page
postMessage frame bridge on arbitrary sites. Cross-origin iframe pointer access,
overlay contamination and Brave behavior remain unverified.

Run a small generated-video capture/coordinate/security proof before training,
independently of models and Magic assets. The initial Chrome/Brave implementation
does not establish Edge/Firefox/Safari support. Later ports must prove their own
capture/context/permission and packaging paths, reusing compatible recognition code
without creating a general framework ahead of a real second implementation. Mobile
remains deferred; browser/version/OS support claims require actual test evidence.

Experiment A uses unchanged released models and a Magic bank; B trains only after
baseline evidence and initialization/MPS gates; C tests geometry only if justified.
ONNX-only releases cannot be passed as PyTorch training initialization. Keep new
weights/banks private until per-artifact publication review.

## Alternatives and consequences

A full upstream fork would import irrelevant site, branding, assets and permission
choices. Rebuilding recognition would discard proven tools before measurement.
Adding training dependencies to the shared uv lock would couple unrelated workloads.
A new backend or generic experiment platform has no first-release consumer.

This proposal keeps integration small but requires explicit data-export compatibility,
two reproducible environments and browser capture/geometry evidence. The owner accepted this ADR and authorized SCF-010 separately from data acquisition,
training and distribution.
See the [audit/plan](../planning/scryframe/README.md) and
[board](../planning/scryframe/kanban.md).
