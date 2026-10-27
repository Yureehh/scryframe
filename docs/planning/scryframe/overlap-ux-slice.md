# Bounded synthetic UX slice: ambiguous overlap and usable previews

Prepared from actual source and stack-hover evidence on 2026-10-22. The owner
subsequently explicitly approved this synthetic slice. The fixture is now delivered
for review under SCF-138; this does not approve real recognition integration.
The board remains the sole owner of story states/dependencies. SCF-100/102/137
remain future integration stories; this slice would prepare and test their UX in
an owned fixture without accepting the unfinished ML baseline or releasing it.

## Evidence motivating the slice

The frozen stack diagnostic reproduces two wrong-neighbor popups at positions
visibly on front Ugin's Labyrinth. Both front and rear cards are detected. Choosing
by smaller box or detector score fails. An offline conservative ambiguity guard
on the same twelve positions produces six ambiguity states, four no-selections
and two correct rear selections. It suppresses the two wrong automatic popups;
it creates no new correct automatic front selection. The guard is a mitigation
candidate, not automatic recovery of visible stacking order.

The current extension `src/content.ts` owns only the capture/coordinate proof.
Its synthetic overlay triggers capture exclusion and disables further selection
for that session. It cannot be relabeled as a usable recognition preview. A live
preview needs a separately demonstrated overlay-safe capture strategy; this slice
must not weaken that safeguard or claim the overlay problem solved.

## Proposed deliverable

An interactive local fixture of owned overlapping rectangles and fictional cards,
with stable preview, candidate choice, pin/unpin, quick controls and seek/cut/stop
simulation. Its deterministic supplied detections are labeled synthetic. No ML
inference, Magic assets, new dependencies, page-world extension bridge or production
permission changes. Keep the existing capture fixture and extension unchanged.

Use a small sibling fixture under `scripts/scryframe/interaction_fixture/`, following
the current capture fixture's static HTML/CSS/JS pattern, with an immediate browser
consumer and focused interaction tests. No shared UI framework, generic runtime
interface or empty package. Serve a copied fixture-only directory on loopback;
never serve the repository or private research root.

## Ordered implementation and acceptance

1. Supply clear, overlapping, repeated-identity, unknown and empty scenes. Hover
   positions/expected states must be deterministic, including the source regression's
   geometry without source pixels. Preserve instance IDs separately from identity.
2. For multiple plausible overlapping instances, show a stable chooser rather than
   silently asserting the highest-score/smallest box. Support Unknown/None of these,
   manual selection/reset and at most three identity alternatives where meaningful.
3. Allow pointer entry into the preview and keyboard selection without flicker or
   focus trapping. Mark manual selections. Never present similarity as probability.
4. Pin/unpin an explicitly marked reference preview. Seek/cut invalidates live
   highlights and choices; a pinned reference is not claimed live. Stop/navigation
   clears both. Reject delayed results from prior scenes/targets.
5. Add quick hide-outline, pause, stop and Escape actions; avoid simulated player
   controls and use readable placement near viewport edges. Do not add dice detection.
6. Run deterministic interaction tests and a real-browser fixture walkthrough;
   retain actual results/screenshots and failures. No Chrome/Brave extension
   compatibility, ML accuracy, all-stack detection or production release claim.

Known failure cases must include duplicate boxes for one card, missing rear
proposals, false detections blocking a correct card, two physical copies sharing an
identity, changing candidates while the user interacts, late results after cuts,
and a manual choice leaking onto a different target. A guard may abstain too often;
record that cost rather than call the issue fixed by hiding every difficult card.

## Integration boundary and later gates

This fixture does not close SCF-099/100/102/137 or waive their board dependencies.
After UX review, real integration still needs an accepted model/bank route, trusted
messages and freshness generations, overlay-safe capture, resource cleanup and
actual Chrome/Brave evidence. Source detector/recognizer baseline, thresholds and
private bank remain unchanged. No training or release authorization is requested.

## Owner decision and delivery

The owner approved the bounded synthetic interaction slice in this chat. Source,
fixtures and tests now exist, with actual in-app browser evidence in validation.md.
SCF-138 tracks this independently reviewable preparation; the board owns its review
state. Live capture/recognition integration still needs its own accepted dependencies
and story authorization. No training, artifacts distribution or Git publication
was authorized. The production extension remains unchanged.
