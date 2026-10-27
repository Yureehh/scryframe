# Scryframe delivery roadmap

## Current route — 2026-10-27

Private Chromium 1.0.0 is delivered; the first public destination is a searchable
Chrome Web Store page, also installable by Brave users. Follow the
[release plan](release-plan-20261027.md) and [canonical board](kanban.md).
Eleven delivery stories remain for that release, not forty feature implementations.
Six records summarize scope/review and 23 remain conditional or post-v1.
The dated sequence below is historical and does not restart completed milestones.


Current execution order is the [owner-approved beta plan](implementation-plan-beta-20261025.md):
SCF-142 inventory → SCF-143 accepted acquisition → SCF-107 comparison/private build →
SCF-109 faces → SCF-144 format → SCF-137/100 hover/spatial v1 → SCF-088 freeze →
SCF-105/106/118 real browser/OS evidence → E08. Training is conditional; older
sequences below describe historical experiments and must not block this route.


Updated: 2026-10-21. The [board](kanban.md) alone owns task state and dependency IDs;
[epic cards](README.md#epic-map) own implementation steps and acceptance. This roadmap
explains execution order without creating another backlog or authorizing work.

## First decisions and independent tracks

Begin with owner review of the M0 evidence, proposed ADR and pilot viewing conditions
in E01. The owner accepted M0/ADR 0004, authorized SCF-010/066/067/068,
and then authorized the SCF-069/070/072 batch.
Tabletop Regional Championship/Pro Tour-style broadcasts are the primary domain;
digital gameplay is a separate secondary capability. Example links do not grant
permission to retain or train on the videos.

After foundation review, two tracks may advance independently through selected,
authorized stories. This is dependency ordering, not permission for parallel agents.

| Track | First useful increment | Next evidence | Gate |
| --- | --- | --- | --- |
| Browser, E02 | Generated local video and explicit video-only activation | Pointer mapping, message security, overlay handling, lifecycle, iframe limits | Actual Chrome **and** Brave synthetic capture results; no models or Magic assets |
| Catalog, E03 | Fixture-only normalizer/export CLI | Current bulk snapshots, identity mapping and real pinned parser | Reproducible selected catalog; live acquisition remains separately approved |
| Data/baseline, E04 | Permission and representative tabletop source inventory | Annotations, recording-group splits, verified models and Magic bank | Real unchanged-model tabletop evaluation, failure diagnosis and criteria freeze |
| Initialization research, E01 | Inspect released checkpoint metadata and rights | Trainable checkpoint or explicit alternative initialization decision | No assumption that released ONNX can initialize trainers; no author contact implicitly |
| Desktop research, E01/E09 | Official API/context and packaging review | Firefox/Safari synthetic proofs after the Chromium capture boundary is known | Demonstrated feasible UX before a real port or support claim |

SCF-010 remains the bounded fixture-only package candidate. The browser counterpart
is SCF-066 followed by SCF-067. Both were subsequently authorized in the first bounded runtime batch. The former SCF-040
M4 capture proof has been moved early by owner direction and does not depend on
M2/M3, real recordings, image rights or model weights.

## Next browser batch

Planning checkpoint, 2026-10-21. The owner accepted SCF-067/068 after review of
their Chrome fixture evidence and passing tests. Acceptance covers the delivered
capture/hover proof; it does not certify the whole capture epic or a public release.
The [board](kanban.md) remains the only source of mutable story state.

Recommend **SCF-069 → SCF-070 → SCF-072**, delivered and reviewed separately.
The owner authorized this exact batch on 2026-10-21. The initial proposal addressed
concrete gaps in the code before adding inference: startup uses one viewport measurement,
message validation is spread across contexts, and the control queue can wait on
capture initialization before processing a stop request. No models, artwork,
recordings, new browser permissions, backend or heavy Python dependencies are needed.

### SCF-069: stable geometry during viewing changes

Owned files: `apps/scryframe-extension/src/content.ts`, `geometry.ts`, `offscreen.ts`,
`background.ts`, their existing test files, and the synthetic fixture under
`scripts/scryframe/capture_fixture/` only where a new deterministic case needs it.
Update the owning README and story evidence with the result.

1. Invalidate the bound geometry immediately on scrolling, viewport/player resizing
   and fullscreen changes, including when the pointer stays stationary.
2. Version geometry messages and reject obsolete generations. When the viewport
   changes, renegotiate capture sizing and wait for evidence of a fresh matching
   capture frame before accepting another point. Do not infer frame readiness only
   from track settings; the earlier Chrome investigation disproved that shortcut.
3. Test centered letterboxing, cropping and transformed-player cases. Support a
   transform only when its mapping is demonstrated; report other cases explicitly
   unavailable. Do not relax the aspect guard to force a result.
4. Run the paused synthetic targets through Chrome page zoom at 100%, 125% and
   150%, both player widths, window resize, scrolling and fullscreen entry/exit.
   Record actual coordinates/errors and browser/display settings.

Done evidence: deterministic tests reject old generations and pre-resize frames;
actual supported cases keep selecting the intended target; unsupported cases
abstain; no old result remains visible during a transition. This story owns capture
geometry. Detector preprocessing and binding sampled pixels to future asynchronous
inference remain integration work once that consumer exists.

### SCF-070: explicit message and privacy boundaries

Owned files: the three extension context entrypoints, their existing tests and
manifest checks. A small shared validator file is justified only by actual shared
message consumers; no generic messaging framework.

1. Enumerate the messages each context may send/receive and validate their complete
   shape, bounded values and permitted role.
2. Check extension/context identity, tab/frame/document, session and sequence at
   each relevant boundary. Content messages cannot start capture or supply fetch
   URLs; stream IDs remain in extension-owned contexts.
3. Exercise spoofed, malformed, oversized, wrong-role and stale messages. Inspect
   the emitted manifest/CSP and network/storage paths and complete the outstanding
   independent scoped correctness/security review before wider rollout.

Done evidence: invalid messages cause no privileged effect or pixel disclosure;
valid start/hover/stop still work; no permanent hosts, remote code, frame storage or
frame uploads are introduced. Record review findings and resolutions explicitly.

### SCF-072: cancellation and resource lifetime

Owned files: `background.ts`, `offscreen.ts`, `content.ts` and their boundary tests;
update runtime documentation and manual evidence. Keep the existing single-session
architecture.

1. Make Stop cancel an initialization that has not completed; add a bounded startup
   failure path and ensure late media/constraint/play completions dispose their own
   resources without stopping a replacement session.
2. Test repeated clicks, switching target tabs, inactive-tab handling, navigation,
   closure, track ending and permission loss. Preserve the existing regression
   preventing delayed hover replies from overwriting stopped/ended titles.
3. Reconcile with actual offscreen state after a service-worker restart. Never
   reconstruct Active from desired state alone; invalidate obsolete document data.

Done evidence: deferred-promise tests prove cancellation without waiting for the
blocked startup operation; no duplicate tracks/session or false Active UI; actual
Chrome restart/navigation/stop checks show cleanup. Scope remains the capture proof,
not speculative model/worker resource implementations that do not exist yet.

Verification for each implemented story: `cd apps/scryframe-extension && npm test`,
the story-specific manual Chrome matrix, and the applicable root checks required by
`AGENTS.md`. These are planned checks, not new compatibility results. No Git
publication is authorized. Keep each delivered story for owner acceptance.

Owner acceptance update, 2026-10-21: SCF-069/070/072 were explicitly accepted
with the final native recheck still unrun. The owner then authorized SCF-071/073/074.
Code and deterministic checks for overlay safety/embedded limitations can proceed
while the Mac is locked; the actual browser matrix cannot. This does not certify
the earlier unrun recheck or any current Chrome/Brave overlay/iframe cell.
The board alone records current states; see the
[browser-proof runbook](../../runbooks/scryframe/browser-proof.md).

### Following this batch

Complete SCF-071 (overlay contamination) and SCF-073 (embedded-player limitations),
then SCF-074's integrated matrix in actual Chrome and Brave. Exploratory Brave runs
may happen sooner; certify the integrated proof only after its dependency evidence.

The recognition track then needs SCF-075's pilot event/format and viewing examples,
SCF-011's bounded bulk-ingestion design/acquisition budget, and SCF-076's isolated
pinned inference environment. Verify the current Scryfall wire format before adapting
it to the existing local JSONL normalizer; the normalizer's input is not proof of the
download format. Reference-image and footage permissions remain separate inputs.
Preserve the unchanged upstream-model baseline; decide whether to fine-tune from
measured tabletop failures and verified trainable initialization.

## Recognition decision and convergence

1. Prepare a bounded tournament-relevant English single-face catalog and authorized
   references; record exact source, images, recognizer and bank hashes.
2. Sample permissioned tabletop recordings and annotate readable, unreadable,
   occluded, unknown and out-of-catalog cases. Freeze recording groups before tuning.
3. Measure unchanged detector/recognizer behavior. Preserve original thresholds as
   a named arm; a development-calibrated operating point is a separate arm.
4. Attribute misses to catalog/reference coverage, detection/crop quality, retrieval
   or acceptance. Record the owner-reviewed route in SCF-087.
5. If the unchanged baseline is sufficient, proceed with it. Otherwise train only the
   failed component(s), after initialization, isolated setup and actual CPU/MPS gates.
6. Converge the proven capture path with the accepted compatible artifact set in E06.
   Runtime loading can use the verified baseline while a training branch is unselected.
7. Validate real tabletop interaction on supported sites. A digital demo, toy quickstart
   or reference-image accuracy cannot substitute for this gate.

Training is not a mandatory dependency of useful browser integration. SCF-031 is a
conditional aggregate; a skipped experiment is recorded as not needed under the
owner's route decision, never silently marked implemented/Done. The selected export
story requires only the component(s) actually trained. Geometry and direct-video
capture are likewise conditional comparative experiments, not mandatory release work.

## Evaluation and release progression

Use development recordings for failures, augmentation, model/threshold selection and
performance profiling. A separate exploratory held-out cohort may describe baseline
behavior, but must not be represented as the untouched final release cohort afterward.
The locked final-test split is inaccessible to tuning and model selection.

SCF-098, when training is selected, freezes and runs the paired ML comparison.
SCF-121 tests the frozen end-to-end browser release. If they reuse recording groups,
report that reuse and correlation; they are not independent replications. No model,
threshold, catalog selection or augmentation may be tuned from those final results.
After a failed final evaluation, return to development and reserve fresh independent
test evidence before a new release-readiness claim.

Freeze useful coverage, latency, false-tooltip and memory limits from development
measurements before final evaluation, alongside the provisional 95% precision among
displayed readable-card predictions. Report counts, source diversity and group-aware
uncertainty. A tiny pilot cannot establish production readiness or a stable interval.

| Stage | Evidence needed before advancing | Outcome |
| --- | --- | --- |
| M0 / E01 | Audit review and explicit architectural/pilot decisions | Known boundaries and individually approvable stories |
| Early capture / E02 | Generated local-player Chrome/Brave capture, coordinates and trust/lifecycle evidence | Feasible interaction; explicit unsupported surfaces |
| M1 / E03 | Deterministic catalog, validated consumer and reviewed source/reference lineage | Bounded usable Magic inputs |
| M2 / E04 | Real unchanged tabletop baseline and failure attribution | Baseline sufficient or targeted improvement decision |
| M3 / E05, conditional | Valid operations/checkpoints/export and measured comparison | Accepted candidate or explicit failed experiment |
| M4 / E06 | Supported tabletop hover, preview and start/stop on actual browser/site combinations | Usable local companion |
| M5 / E07–E08 | Measured costs, soak/security/privacy/legal/build/beta/final-evaluation evidence | Review-ready Chromium release; publication still separate |
| Desktop ports / E09 | Per-browser proof, actual regression results and packaging/rights review | Independently approved Edge/Firefox/Safari releases |
| M6 / E10 | Real releases/results and an actual shared web/Lyceum consumer | Truthful presentation with independent extension operation |

## Expansion and long-term maintenance

Initial release preparation does not wait for digital gameplay, extra layouts,
geometry, direct capture, Firefox/Safari or Strixia website work. Each has its own
bounded stories and evidence. Catalog expansion/new sets, compatible artifact updates
and rollback must preserve frozen experiments and prior releases.

Chrome and Brave are the first tested desktop browsers. Edge verifies the existing
Chromium implementation. Firefox and Safari first prove their own capture/context
and permission UX, then port compatible shared recognition/UI behavior. Do not build
a generic browser framework ahead of a real second implementation. Apple packaging,
signing/account and possible costs require their own approval. Mobile remains deferred.

Certify support per actual browser/version/OS cell. Mac development and training do
not establish Windows/Linux behavior. Untested or infeasible combinations stay visible
as unrun/unsupported; they do not prevent another tested port from proceeding.
Every browser/channel/artifact needs its own publication authorization.

Lyceum reads real producer metadata only when a consumer exists; it adds no new
training service. The product page follows real releases and the actual shared website.
No backend, account, paid compute, publication or provider contact is authorized by
this roadmap. No completion date or training duration is promised.

## Recognition inputs and the next gate

The owner accepted the overlay/iframe stories and requested verified closure of the
synthetic Chrome/Brave proof. Its results include explicit unsupported short windows
and unavailable native denial/revocation flows, not universal compatibility.

The next authorized batch produced bounded bulk snapshots, the owner-selected
uncapped Modern catalog and a pinned external inference environment. Its source,
selection/export hashes, actual resource measurements and toy-only limitations are
in [validation](validation.md#recognition-input-batch--scf-011075076). The board
remains authoritative for owner review and status.

After owner review, SCF-012 verifies the export with the actual pinned CardVision
consumer. Reference-image acquisition (SCF-077) and baseline model provenance
(SCF-085) need their selected-story and rights gates before a Magic bank is built.
SCF-080 establishes permissioned tabletop footage before retaining/annotating it.
The supplied Ghent VOD is a viewing example; no footage permission is inferred.

Measure the uncapped bank's quality/loading/search cost before browser distribution.
Fine-tuning remains conditional on measured failures; SCF-064 separately resolves
trainable checkpoint availability/rights without implicit upstream contact. No
publication, training or new website/backend is authorized by these local proofs.
