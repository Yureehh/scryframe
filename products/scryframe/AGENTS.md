# Scryframe product instructions

Read this product’s README, `docs/planning/scryframe/README.md`, the board and
selected epic card. The board alone owns status, priority, size and dependencies;
only owner acceptance moves In Review to Done. Accepted ADR 0004 and repository
boundaries remain in force. Keep increments small and tied to actual evidence.

## Product and evidence

- Tabletop broadcasts, MTGO and Endstep are the focus. Arena and Safari are
  excluded; Firefox distribution is postponed. On 17 November the owner resumed
  SCF-114/060/149, approved a dependency-free static product page and confirmed
  public promotional permission for the supplied Paupergeddon video. Do not restart
  deferred browser profiling while the owner uses Brave. Consult the board before
  resuming any of these branches; an overarching goal does not erase a deferral.
- Chrome/Brave are the released route. Keep browser/OS/build evidence separate;
  Opera has documentary evidence only. Unrun cells and owner reports without
  versions must stay explicit. Never claim universal player support.
- Preserve the original CardVision inference baseline and artifact provenance.
  The completed Magic pilot was rejected; it did not replace the original models.
  Further training is suspended, needs a diagnosed failure and a separately
  scoped data/runtime budget, and stays outside the shared Python environment.
- Use English printing references. Other-language footage may occur but has no
  recognition guarantee; Japanese references remain deferred. Preserve Oracle,
  face, printing, illustration and physical-surface distinctions.
- Keep one full-card preview, stable hover, pin/unpin, pause/Stop and freshness.
  Unknown is valid. Do not infer hidden cards, dice values or stacking order from
  identity confidence. Do not hardcode identities, events or camera positions to
  improve a benchmark. Similarity is not a probability of correctness.
- A functional beta is not quantified accuracy. Preserve unknown/disputed truth,
  compare fixed development workloads and keep the reserved historical recording
  unopened unless separately authorized. Preserve owner annotations and immutable
  generations; model suggestions cannot become ground truth. The two PTMSH links
  belong to one event group, not two independent sources.

## Data, publication and rights

- Keep footage, extracted frames, reference images, models, banks and private
  research under the external research root, not Git. Preserve permissions,
  URLs, hashes, source revisions and recipes. Viewing access is not dataset or
  redistribution permission; private annotation permission is not training rights.
- New acquisitions require an accepted manifest and explicit finite byte/time/
  disk limits. Reuse existing downloaders/builders and approved snapshots rather
  than adding parallel pipelines. Delete reference originals and derived images
  after their work is verified; do not delete labels, provenance, model controls,
  reserved footage or installed builds as incidental cleanup.
- No gameplay uploads, telemetry, accounts, backend, page-world privileged bridge
  or broad-host shortcut. Scryfall preview requests have privacy disclosures;
  do not promise zero network. No DRM/CORS bypass or implicit external contact.
- Keep model/bank/catalog/preprocessing/threshold pins compatible as a complete
  generation. Preserve rollback; a manifest or passing test is not distribution
  approval. Only publish the exact artifact/channel explicitly approved; prior
  store authorization or reauthentication does not authorize another upload.
- Scoped Apache-2.0 applies to original code in the three approved code subtrees;
  it is not the suite license or a grant over artwork, models, fonts or marks.
  Preserve upstream LICENSE/NOTICE, credits and third-party rights. Original
  documentation/branding rights remain with Yureeh subject to the documented
  exceptions. Follow LICENSES.md, PRIVACY.md and release-decisions.md.
- Do not commit, push or publish implicitly. Preserve truthful AI/model/icon
  provenance and the required unofficial-content notice; no deceptive claims.

Runtime details and diagrams: `docs/architecture/scryframe/README.md`.
Publication/build evidence: `docs/planning/scryframe/release-finalization-20261112.md`;
private recovery and update/rollback: the linked 13/16 November reports.
Historical approvals, budgets and superseded instructions are preserved verbatim
in `docs/planning/scryframe/instruction-history-20261116.md`; consult them only
for the selected scope, not as current task-state instructions.
