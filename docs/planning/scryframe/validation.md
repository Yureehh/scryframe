# M0 validation record

2026-10-20. Documentation-only delivery; no Scryframe runtime, model, dataset,
training or browser compatibility result is asserted. Owner accepted M0/ADR 0004 after this historical audit; see the runtime batch below.

## Evidence inspected

- Strixia HEAD `57225ce671b4ad29b3da943ae0476dce14433c18`; existing source/tests and
  root/scoped instructions, architecture, conventions, workspace and CI.
- Pinned upstream source/doc/license text, GitHub release metadata, HF model card/
  release metadata, Scryfall's small current bulk manifest and official policies.
- Hardware/installed workspace tool versions and MPS availability only; no actual
  CardVision operation, dependency installation, full checkout or binary acquisition.

## Executed checks

| Check | Actual result |
| --- | --- |
| `uv sync --locked --all-packages --extra learning` | Passed; 53 packages resolved, 32 audited; no new Scryframe dependencies |
| `uv run --locked --all-packages ruff check .` | Passed |
| `uv run --locked --all-packages ruff format --check .` | Passed; 197 files already formatted |
| `uv run --locked --all-packages mypy` | Passed; 93 source files |
| `uv run --locked --all-packages pytest` | Passed; 345 tests in 242.05 seconds |
| `git diff --check` | Passed |
| Relative Markdown file/heading-anchor validation | Passed across 13 new Scryframe documents |

Proposed unit commands in other documents are not evidence of executed checks.
Browser matrix remains entirely unrun. External training environment, model hashes
against actual binaries, trainable initialization, MPS training/export, complete
dependency SBOM and publication rights are explicitly unresolved.

## Document review

Seven same-session reviewer lenses completed: coherence, feasibility, scope,
security, design, product and adversarial. Two independently found the same setup
recipe inconsistency. One correction removed the competing unconstrained build-tool
recipe and linked the canonical Mac runbook with its missing-lock gate. No other
actionable finding remained. External-provider CLI review was not run under the
local-research constraint; no cross-model corroboration is claimed.

The confidence pass found no remaining section needing further research after the
source audit and flow review. The substantive unresolved choices are the explicit
owner/milestone gates in the plan, not assumptions that implementation has passed.

Pre-existing four Pokémon planning modifications are outside this delivery and must
remain unchanged. No commit, push, merge, license assignment or publication authorized.

## Backlog expansion validation

2026-10-20. SCF-061 delivers the separately authorized planning expansion. The original
M0 evidence above remains historical; the request does not accept M0 or ADR 0004.
No package, extension, model, dataset, runtime compatibility or research metric is
delivered by this documentation-only task.

Delivered: 87 records across ten epic files, preserving the original 12 IDs and adding
SCF-061–135. The board owns mutable state/priority/size/dependency IDs; epic cards own
scope, three-step implementation/review increments, inputs, acceptance/failure behavior,
verification, learning, risks and delivery evidence. Roadmap/research/learning guides
and aligned product/ADR/browser/setup/instruction/navigation documents preserve the
owner's tabletop-first, early-capture and major-desktop-browser directions.

### Executed backlog checks

| Check | Result for this delivery |
| --- | --- |
| Board/card ID uniqueness and original-ID preservation | Passed; 87 records, 12 original IDs and 75 new IDs |
| Local Markdown targets/anchors and required story fields/step counts | Passed across 29 checked documents; each card has three steps |
| Dependency existence, cycle checks and selected model/port route invariants | Passed, including all named branches in the conservative graph |
| Approval states, Proposed ADR and protected tracked-file fingerprints | Passed; unrelated tracked work and branch unchanged |
| `uv sync --locked --all-packages --extra learning` | Passed; 53 packages resolved, 32 audited |
| `uv run --locked --all-packages ruff check .` | Passed |
| `uv run --locked --all-packages ruff format --check .` | Passed; 211 files already formatted |
| `uv run --locked --all-packages mypy` | Passed; 93 source files |
| `uv run --locked --all-packages pytest` | Passed; 345 tests in 239.16 seconds |
| `git diff --check` | Passed |

The first documentation integrity pass identified a missing target for this new
validation-section link. This section was then added; the rerun passed all local
link/anchor and graph checks. No production fix or download was involved.

### Remaining gates

No Scryframe implementation or browser/model/data experiment ran. Training remains
conditional on measured failures and initialization/device/recovery proof. Firefox,
Safari and other OS combinations remain untested; publication rights, original-code
licensing, source permissions and real contact/account decisions remain separate
story gates. The board's conditional routes do not mark unrun branches implemented.
SCF-061 is delivered for owner review after the checks above; accepting it remains
independent of M0/ADR or subsequent application authorization. No commit, push or
publication occurred. No tracked runtime source, package metadata, lockfile or CI
configuration changed; protected tracked-file hashes and branch were checked against
the pre-task snapshot, including the four existing Pokémon planning modifications.


## First runtime batch

Delivery checked 2026-10-21. Owner explicitly accepted M0/ADR 0004 and authorized
SCF-010/066/067/068. No dataset/model acquisition, training, Git publication or
license assignment is part of this batch. Canonical mutable states remain in the board.

### Actual results

| Check | Observed result |
| --- | --- |
| Fixture adapter tests | 24 passed; parsing, identities/exclusions, duplicate conflict, valid empty text, ordering, no-clobber concurrent publication and real installed CLI |
| Extension `npm test` | Initially 22 passed after fresh `npm ci --ignore-scripts`; see the subsequent Chrome investigation below for current results |
| Root locked sync | Passed; new workspace member only, no new Python runtime dependency |
| Root Ruff / format | Passed; 223 Python files formatted |
| Root mypy | Passed; 99 source files |
| Root pytest | 369 passed in 255.43 seconds; focused adapter tests rerun after producer checksum metadata addition |
| Package wheel/sdist | Built under `/tmp/scryframe-010-build-reviewed/` |
| Video reproduction | Two independently generated WebM files compared byte-for-byte; one video track, 640×360, 10 fps, 8 seconds, no audio |
| Known decoded frame positions | Red target pixel checked at 0 s and 4 s independently of the generator's expected metadata |
| Fixture browser controls | 0/4-second seeking, resizing and fullscreen exercised in in-app browser; controlled second-origin frame loaded; native Chrome loaded the page |
| Actual extension capture / hover | Initially blocked by transient-menu automation; subsequently verified on the owned Chrome fixture as recorded below |
| Brave / website matrix | Unrun; separately scoped acceptance remains open |
| Git / artifacts | No commit/push/publication; generated media/build outputs remain outside Git or ignored |

The first test run failed with `ModuleNotFoundError: strixia_scryframe` before package
creation. Focused regressions reproduced rejected valid empty mana/Oracle strings,
unsupported asymmetric padding/borders being accepted, and lost tab identity on
stream ending. Those cases pass after fixes. Stream ending also removes the content
listener; unit tests do not substitute for the separate live browser checks.

Publication uses an exclusively created relative symlink to a complete adjacent
hidden generation on macOS/Linux. This prevents replacement races, including existing
empty directories/dangling links; moving a generation requires preserving its target.
Raw source hashes differ after line reordering while catalog hashes remain stable.
Producer version and source-file checksum bind exports to this adapter; they are not
publisher signatures or a trained-model provenance report. No crash-durability,
bulk-scale memory, strict external parser, ML accuracy or browser-compatibility claim.

Reproduce through package/fixture/extension READMEs. CI now has a separate locked
Node build/test job; it has not run on GitHub. External fixtures, models, video frames
and artwork are not required by normal CI.


### Review limits

An independent correctness/security read reproduced the empty-text parsing and
asymmetric video-box defects; those were fixed and independently rerun (24 adapter
and initially 16 extension tests passed). A host/tool reset interrupted the full
review workflow before its remaining collection/report stages, so no completed
full-review approval is claimed. Partial receipt was preserved at
`/var/folders/4n/khp0jn313qs50vr1_5jvms0w0000gn/T/scryframe-review-nyoy9a27/review.json`.
The host added six background-boundary tests covering action toggle, restricted
pages, stream-ended cleanup, stale/content-origin control messages, navigation and
tab closure; the fresh locked Node run now passes all 22. These tests use fake APIs.
At that point native capture/hover and the full independent review remained open.
The subsequent browser investigation below supersedes the native-check limitation;
it does not constitute a completed full security/release review.

Synthetic video SHA-256 on the measured local encoder:
`b19a80c59495f9fef14892c57519389e64712fe47f001a246728dc87eacf6ea2`.
Wheel/sdist build and an isolated installation/import smoke both passed for
strixia-scryframe 0.1.0. The workspace lock diff adds only that member; no CV runtime
packages were added. The documentation check passed 87 unique board/card IDs,
valid links, existing dependencies, acyclic conservative/selected-branch routes and
preserved fingerprints for the pre-existing Pokémon planning changes.

Cleanup: the local unpacked Scryframe test instance was disabled in Chrome (observed
Off state) so no capture can remain active. No other extension setting was changed
during cleanup. The generated files and build are retained for reproduction.


### Owner acceptance of completed fixture stories

2026-10-21: the owner authorized moving the two delivered fixture stories to Done
if their recorded work was complete. SCF-010's catalog/CLI/installation checks and
SCF-066's reproducible media/player evidence were inspected against their cards;
the board now records both as Done. No fresh runtime test or browser pass is claimed
by this status-only change. SCF-067/068 retain their native-verification gate.
SCF-061 was not included in this two-story acceptance.

### Chrome capture sizing and hover investigation

2026-10-21, Chrome **154.0.8037.100**, macOS **26.6.2**. Local owned fixture
served from ignored `storage/scryframe/capture-proof-001/` on loopback ports
8765/8766. The fixture now displays its independently observed pointer coordinates,
video rectangle and viewport; this reports input evidence, not recognition results.

**Problem and cause.** The owner physically hovered the red target. The fixture
reported CSS pointer `(595.953125, 473.22265625)`, video rectangle
`(235, 280.4375, 800, 450)` and viewport `1470×742`. The extension correctly
rejected mapping because Chrome's unconstrained stream was `2940×1912`, with one
video and zero audio tracks. The prior status text incorrectly described every
mapping rejection as an outside-player hover; it now distinguishes geometry failure.

Native DevTools inspection of the extension-owned offscreen stream reported the
same dimensions and `resizeMode: crop-and-scale`. A transient in-memory canvas scan
of the synthetic frame found red bounds `[1361,1026,1558,1323]` and cyan bounds
`[1721,1176,1893,1423]`. Compared with the known video rectangles, these demonstrate
approximately 214 pixels of vertical capture padding. No captured image was saved,
uploaded or sent to the webpage. A live track-constraints probe requested `1470×742`;
after a fresh rendered frame, the capture became `1470×742` and red bounds became
`[681,406,778,554]`, consistent with the displayed zero-padding geometry at frame 79.
Track settings can change before the video element receives a fresh frame; settings
alone were therefore not treated as proof.

**Fix.** The service worker measures the authorized top-frame viewport and records
its browser-supplied document ID. The offscreen consumer applies exact viewport
width/height/aspect constraints before playback. Invalid bounded sizes or failed
constraints fail visibly and release tracks. The aspect-mismatch guard stays.
This initial proof captures at CSS-pixel resolution; inference resolution remains a
future measured choice. Do not infer that this fixes arbitrary fullscreen, zoom,
monitor changes or dynamic viewport changes; SCF-069 owns those cases.

The pointer reporter is bound only to that document and a new capture-session
token. The offscreen context rejects old sessions/documents and non-increasing event
sequences; the background rechecks the authoritative session and latest sequence
before updating UI. Mapped results include the playback frame counter, not a fabricated
timestamp. There is no inference/pixel-sampling transaction yet; a decoded-frame
counter does not establish freshness of future asynchronous inference results.

| Actual Chrome check | Result |
| --- | --- |
| Pinned action activation | Starts a stream for the selected local fixture; `1470×742`, one video / zero audio |
| Fixed red target at 0 s | Native pointer `(295,398)`, video rectangle `(235,280.4375,480,270)` maps to video `(80,157)`, capture `(295,398)`, playback frame counter 326; inside red bounds `x=40–120,y=100–220` |
| Earlier 800-pixel player check | Paused red target maps to video `(84,184)`, capture `(340,43)` with partially scrolled rectangle `(235,-186.5625,800,450)` |
| Static page distractor | Pointer `(280,198)` reports outside the supported video; no video point accepted |
| Stop and subsequent restart | Sharing indicator disappears on stop; fresh action starts a new viewport-sized stream |
| Hard refresh of captured tab | Sharing indicator disappears and action reports stopped |
| Restricted `chrome://extensions` page | ERR badge and explicit normal-HTTP(S)-tab error; no offscreen view remains |
| Denied media / constraint failure | Fake-media regression tests only; no live permission-denial result claimed |
| Brave, external websites, fullscreen/zoom and overlay timing | Unrun; later scoped stories remain open |

Chrome's transient extensions menu was unreliable under native automation; pinning
the action resolved the activation-test obstacle. Accessibility clicks did not
reliably produce pointer movement; owner input established the original reproduction,
and native drags subsequently produced visible fixture and extension coordinate
readouts. A layout change interrupted one later attempt; the controlled paused
target was restored before the recorded successful regression.

**Checks and review.** The constraint regression failed first because constraints
were absent and failures still claimed Ready; both now pass. Session/frame/sequence
checks were likewise added before their implementation. Current focused Node suite:
28 passing tests with strict TypeScript build, including bounded capture allocation
and late constraint failure after session replacement. Locked workspace sync, Ruff lint,
Ruff formatting (223 files) and strict mypy (99 sources) passed again. Root pytest
passed all 369 tests in 281.43 seconds. Backlog integrity passed 87 unique IDs,
matching story/card links, valid dependency targets and an acyclic conservative
dependency graph. Scoped review outcomes are recorded after completion below. The previous full
review was interrupted; no completed full-review receipt or public-release readiness
is inferred from this debugging pass. No commit, push, dataset download or training.

Final browser cleanup observed the fixture's stopped action title and no sharing
indicator; both loopback fixture-server processes exited cleanly. The extension
remains installed and enabled, with its action pinned for reproducible future checks.
Generated fixture/build files remain ignored and can be reused; restart the fixture
servers before reloading the page. Other extensions were left unchanged.

### Scoped post-fix review

The `ce-debug` post-fix path selected targeted manual review because the current
branch contains unrelated Pokémon work and the Scryframe implementation is untracked;
a default branch-wide review would inspect the wrong scope. `ce-simplify-code` was
limited to the four extension runtime files and their protected regression tests.
Three dispatched reuse/quality/efficiency reviewers did not return an outcome within
the allotted collection time and were explicitly interrupted. No independent finding
or approval is attributed to those workers; none remains running. The remaining
persona passes and the failed passes were completed inline using their read rubrics.
This is a manual substitution, not a completed independent/full-review receipt.

The scoped pass removed one redundant cross-message point variable (the value is
used only in its immediate reply) and two task-history/narration comments. No tests,
trust-boundary checks or errors were removed. No behavior-equivalent helper was
found to replace the viewport validation. Repeated live-context/status queries were
retained because this proof uses them to reconcile session ownership; no speculative
hot-path optimization was applied without profiling. All 28 extension tests and the
strict TypeScript build passed again after those behavior-preserving edits.

Remaining review work: a fresh independent security/correctness pass before broader
hardening or release. SCF-070/072 still own comprehensive role/message validation,
startup timeout/cancellation, worker suspension and control/UI races; this first
proof does not claim those acceptance criteria. SCF-069 owns dynamic viewport sizing
and same-frame inference geometry. Brave/site/overlay/iframe matrices remain unrun.
SCF-067/068 are delivered for owner review with these limits; only the owner may
accept them as Done. SCF-010/066 retain their earlier owner acceptance.

### Final hover cleanup regression and owner acceptance

2026-10-21: a targeted follow-up reproduced a delayed offscreen Ready snapshot
overwriting the stopped action title after Stop completed. A lifecycle-generation
check now discards that late UI update after explicit stop or stream-ended cleanup,
without queueing Stop behind the pending hover. Two deferred-response regressions
cover explicit stop and stream ending. The strict TypeScript build and all **30**
extension tests passed; they passed again during the acceptance check. This result
supersedes the earlier 28-test count. These are fake-API race tests, not a fresh live
browser result. The prior 369-test root run remains the recorded full-workspace run;
the follow-up changed only TypeScript, its Node tests and documentation.

The owner then explicitly authorized moving SCF-067/068 to Done if their bounded
delivery was complete. Their cards, source, Chrome evidence and current 30-test run
were checked; both are now accepted in the board. Broader lifecycle/security,
dynamic geometry, Brave/site compatibility and recognition are separate work.
The next proposed batch is documented in the roadmap; planning alone does not
authorize implementing those stories. SCF-061's separate review remains unchanged.

## Geometry, message and lifecycle batch — 2026-10-21

Owner authorization: SCF-069 → SCF-070 → SCF-072. This is the synthetic
capture proof only. No inference, Magic assets, external footage, additional
permissions, backend or model downloads were introduced.

### SCF-069: measured geometry

Chrome 154.0.8037.100, macOS 26.6.2; one local display. The fixture video remains
640×360. Coordinates below are observed video/capture coordinates from the extension
action, cross-checked against the fixture's independent CSS pointer/rectangle text.
Screenshots were used transiently for UI inspection; gameplay frames were not saved.

| Actual case | Captured viewport | Observed intrinsic point | Evidence / limit |
| --- | --- | --- | --- |
| 100%, 800 CSS-pixel player, paused frame 0 | 1470×798 | (80,159) | CSS point (335,479), known red bounds contain point |
| 125%, same player | 1176×638 | (80,160) | CSS point (188,479); old result clears during zoom |
| 150%, same player | 980×532 | (79,152) | CSS point (123,469); new pointer required |
| 100%, 480 CSS-pixel player after scroll | 1470×798 | (80,158) | CSS point (295,399), no capture restart |
| Fullscreen, paused frame 0 | 1227×798 | (94,140) | Owner moved pointer over red; CSS/capture point (180,323), frame timestamp 4223512100 |
| Fullscreen exit | 1470×798 | Cleared until fresh geometry | Action explicitly reported geometry ready after exit |
| Native window resize | 1320×698 | (80,159) | CSS point (260,479), rectangle (160,280.4375,800,450); window restored afterward |
| Centered contain in 800×300 element | 1470×798 | (80,160) | CSS point (435,414); hover in left black bar at (265,409) abstained |
| Centered cover in 800×300 element | 1470×798 | (80,179) | CSS point (335,429), including vertical crop offset |
| Rotated player (3 degrees) | 1470×798 | None | Explicit unsupported-player-geometry action state |

Native drag automation sometimes toggled playback; the crop/letterbox observations
prove coordinate mapping, not recognition of a particular moving rectangle. Only
the rows explicitly described as paused frame 0 establish that known red target.
Multi-monitor movement, other display scaling, pinch zoom, custom transforms,
other browsers and external websites remain unverified or explicitly unsupported.

Geometry invalidates on scroll, viewport/player resizing, fullscreen and observed
style/class changes. Geometry/session/document/sequence generations fence replies.
Old CSS coordinates are discarded after viewport/DPR changes; a trailing throttle
reports the final pointer position instead of silently dropping it.

The first attempted readiness gate used requestVideoFrameCallback, but the actual
offscreen context emitted no callbacks and correctly timed out. Recovery uses a
feature-detected Chromium Window MediaStreamTrackProcessor, a cloned video track
and one-frame buffer. Every read frame is closed and each clone is stopped.
Acceptance requires exact requested dimensions and a timestamp newer than the last
accepted geometry frame. Startup accepts one matching frame because paused video
may not produce a second advancing frame. No matching frame within three seconds
fails closed. Geometry failure remains stoppable; startup failure stops capture.

This Window implementation is browser-specific: the
[W3C processing draft](https://www.w3.org/TR/mediacapture-transform/) does not
establish universal Window exposure. Actual Chrome evidence is required; API
availability and behavior in Brave remain unverified. The timestamp identifies the
geometry-readiness frame, not the pixels of future asynchronous inference. A later
recognition consumer must bind its own sampled frame and result.

### SCF-070: trust boundary evidence

A small shared protocol validator is consumed by background/offscreen contexts.
It bounds tokens, sequences, dimensions, coordinates and complete allowed key sets.
Sender roles require the exact extension background/offscreen URL, or an owned
top-frame content context with a browser document ID and HTTP(S) source. Content
cannot supply stream IDs, capture commands, fetch/model URLs or HTML. Point replies
and capture status are validated before display; ended notifications bind to the
authoritative ended session. The isolated classic content script validates its
small worker-only bind/stop/refresh controls locally without exposing a module to
the page.

After enabling these strict checks, actual Chrome started a 1470×798 stream with
one video and zero audio tracks; hover returned video (80,159), capture (335,479).
This verifies actual worker/offscreen/content sender compatibility on this browser.
Malformed/wrong-role/oversized/stale cases use fake browser boundary tests.
Manifest inspection confirms unchanged permissions, no external messaging,
web-accessible resources, persistent hosts or remote executable code. CSP still
blocks extension network connections. Source inspection shows no frame persistence,
upload, MediaRecorder or page postMessage bridge. This is not a packet-trace privacy
audit or a public security certification; the complete release audit remains E08.

### SCF-072: lifecycle evidence

The regression test first reproduced Stop waiting indefinitely for a pending media
start reply. Startup now has an abortable wait and a 15-second deadline; closing the
offscreen document releases pending work. Tests prove cancel, timeout, target switch,
late media/constraint completion, track end, navigation and closure. Late completions
cannot reactivate or stop a replacement session. Timeout tests accelerate the timer;
these are behavior checks, not latency measurements.

Changing tabs pauses hover processing and offscreen video playback; the capture
track remains live and the paused action explicitly says so. Returning requests
fresh geometry and a new pointer. Actual Chrome tab switching and return succeeded.
The stream is stopped only by explicit Stop, navigation/closure, stream end or error.
No nonexistent inference worker/bitmap lifecycle is claimed.

In Chrome's serviceworker-internals UI, only Scryframe's worker was stopped. Its
Running Status changed to STOPPED while offscreen.html remained a client. Returning
to the fixture woke it, reconciled the surviving stream and refreshed geometry.
A fresh pointer returned video (80,159), capture (335,479), frame 4856031300.
Stop then removed the sharing indicator; extension details listed only the service
worker, with no offscreen view. The temporary diagnostics tab was closed.

Permission denial/revocation and pending-media cancellation are deterministic fake
media evidence, not live browser permission-denial/revocation observations.
Brave, external sites, cross-origin pointer access and overlay exclusion remain
separate stories. Closing the stream uses no audio and saves no frames.

### Checks and review

Strict TypeScript build and 49 Node boundary tests passed at this checkpoint.
Workspace sync, Ruff check, Ruff format check (223 files) and strict mypy
(99 source files) passed. Full pytest and focused independent review are in
progress; their terminal outcomes will be appended before delivery.

Focused independent review covered all five ce-simplify-code personas (reuse,
quality, efficiency, test value and comments) across three report-only reviewers.
It reproduced three defects missed by the existing suite: queued geometry could
play/become ready after pause; a delayed initial status could overwrite stopped UI;
a rejected stop message could prevent document closure. Added regression tests
failed before fixes and passed afterward. Follow-up review reproduced one additional
false-stopped cancellation status when both stop messaging and closure fail.
That regression likewise failed before the fix and now passes. Quality and resource
reviewers reinspected the fixes and reported no remaining scoped findings.

Applied behavior-preserving review changes: reuse 0; quality 0; efficiency 1
(remove duplicate initial fixture video load); tests 0 removed/rewritten; comments 1
removed; one pre-existing comment removal was skipped to preserve scope. Three initial correctness fixes plus the follow-up cleanup-status fix are
recorded separately from simplification. The protected null-pointer pause test stays
intact; an additional previously mappable-pointer case removes its false-confidence
gap. Kept the comment explaining Chrome's external letterboxing behavior. Layered
safety validation was deliberately retained. No speculative performance optimization
or full release-level security approval is implied.

After the race fixes, native Chrome was reloaded with the rebuilt extension:
1470×798, one video/zero audio, hover (80,159) at capture (335,479), frame 5288959600.
Reloading the target page then removed sharing and showed stopped. This validates
normal activation/hover/navigation after the fixes; injected failures remain Node
boundary evidence. No unrelated Pokémon changes were edited.

Final evidence index: local ignored
`storage/scryframe/scf069-070-072-build-1792598467888074000.json`,
SHA-256 `8882f0f82970588c5f8c8e92f0c1c186f9a94431f1d43ff5204e465720f8ae81`.
It records source/static/build/test hashes, without captured pixels.
Final build hashes:

| Artifact | SHA-256 |
| --- | --- |
| background.js | a94237ab1299389a7670559e75897d7a505ee877b536be8b36cabeef81cffd1c |
| offscreen.js | cc7832e926766a8a54036b5eefb4beea8919e8c8101544d2746501427fb0c5ce |
| content.js | f7b24a04bde0d9ebe4423d796f2f3d0282482be9f207c1ad2a0ac4a3e5e8bf5b |
| messages.js | 4b7dfca4516fb5b33a902002e9651e8cd24d54d602cfc7b53d66f2f780488284 |

A final native start/stop rerun after the cleanup-error status fix could not run:
the Mac locked and automatic unlock failed. Recovery is a manual Mac unlock, reload
the unpacked extension, and repeat start/stop on the local fixture. No unlock was
attempted through other mechanisms. The last observed live capture was stopped;
the final error-reporting change is covered by its red/green fault-injection test.
All 54 Node tests passed after that fix. The board retains 87 unique IDs, complete
story/board links, valid dependency targets and an acyclic graph. SCF-069/070/072
are In Review, with no owner acceptance inferred.

## Overlay and embedded-player batch — 2026-10-21

The owner explicitly accepted SCF-069/070/072 despite the documented unrun final
native recheck, and authorized SCF-071/073/074. Acceptance is recorded as an owner
decision; no unrun test has been changed to a pass.

Implemented a conservative SCF-071 abstention proof: a trusted Alt+Shift+O event
requests an owned document/session-bound exclusion before an extension-generated
card-shaped DOM preview is drawn around the last pointer. Offscreen invalidates
pending geometry and latches selection off for the whole capture session.
Background fences late pointer results before acknowledging display. Escape or
the shortcut can remove the preview, but neither resumes selection. Stop removes
the DOM and closes the stream. No pixels are persisted, uploaded or sent to the
page. There is no model/accepted identity or pixel-mask implementation; real
preview/inference integration must replace or refine this conservative policy
before it is a usable recognition workflow. Hiding alone is never accepted as
proof of compositor/capture cleanliness; cross-session cleanliness is unverified.

SCF-073 now clears selection on received iframe/document boundaries and iframe focus
and describes embedded hover as unsupported. Same-origin iframe interiors are
deliberately unsupported too, preserving the existing top-frame-only implementation.
The fixture includes both origin cases; embedded pages remove their entire embed
section to prevent recursion. Boundary/focus signals are additional fail-closed
inputs, not evidence that every actual browser emits them in all iframe transitions.
No iframe injection, security bypass or broader host permission is introduced.

[MDN pointerout semantics](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerout_event)
and [relatedTarget semantics](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/relatedTarget)
inform the event handling. They do not prove the native iframe behavior, which must
be observed separately in each browser.

Strict TypeScript build and 64 Node tests passed: pending/denied/late overlay
acknowledgments, untrusted keys, old sessions/documents, stale pointer replies,
cancellation of pending frame gates, abstention after dismissal, iframe clearing
and explicit capability reasons are fake-browser/media boundary evidence.
Workspace sync, Ruff check, Ruff format check (223 files) and strict mypy
(99 sources) passed. Full pytest passed: 369 tests in 227.62 seconds. Git diff whitespace checks passed.

SCF-074 has a [complete procedure and current-build matrix](../../runbooks/scryframe/browser-proof.md).
Every native cell is Unrun because the owner cannot unlock the Mac now.
No UI attempt or lock workaround was made this batch. Application bundle metadata
read from local Info.plist files shows Chrome 154.0.8037.100 and Brave 155.1.97.59;
those values establish installation only. Chrome history for the earlier build
does not establish support for the current overlay/iframe build. No browser was
installed, account/contact action performed, model/artwork acquired or publication
attempted. SCF-071/073 still need native evidence; SCF-074 cannot complete while
its real browser matrix is unrun.

Final local evidence manifest: `storage/scryframe/scf071-073-074-build-1792603707528628000.json`,
SHA-256 `de924f5b63ecee5f6839ea063941f773862ae6e769088d76c1101f52cc9602fc`. It records source/static/build/test/runbook hashes
for the uncommitted local proof, with no captured pixels or model data.
Board validation still passes: 87 unique records, reciprocal story links,
valid dependency targets and no dependency cycle. The new batch remains in
progress pending actual browser evidence. No old acceptance was converted
into a claim that an unrun test passed.

## Native resumption after Mac unlock — 2026-10-21

The original missing final Chrome activation/hover/stop check now passes on the
current overlay/iframe build. Strict TypeScript and all 64 Node tests passed again.
No implementation source or permission change was needed for these observations.

Actual runtime pages report Chrome 154.0.8037.100 (arm64) and Brave 1.97.59 /
Chromium 155.0.8059.85 (arm64), on macOS 26.7.1, build 25G241. Earlier OS 26.6.2
records are historical, not the current machine version. One local display only.

The fresh owned fixture is `storage/scryframe/native-proof-20261021`.
Its generated video SHA-256 is
`b19a80c59495f9fef14892c57519389e64712fe47f001a246728dc87eacf6ea2`;
source and model-free fixture generation remain reproducible under FFmpeg 7.1.3.

| Current-build observation | Chrome | Brave |
| --- | --- | --- |
| Explicit local activation | 1470×798, one video/zero audio | 1429×848, one video/zero audio |
| Hover mapping | Video (80,159), capture (335,479), timestamp 15090504300 | Video (80,160), capture (314,480), timestamp 15198396400 |
| Synthetic preview | Exclusion acknowledged before visible preview | Same |
| Escape dismissal | Preview removed; selection remains disabled | Same |
| Stop | Sharing ends, stopped title | Same; offscreen view absent in extension details |
| Same-origin iframe interior | Unsupported-hover title; embedded fixture receives its own pointer | Same |
| Cross-origin iframe interior | Unsupported-hover title; embedded fixture receives its own pointer | Same |
| Tab switch / return | Not rerun in this interval | Existing capture reconciles, fresh geometry ready |
| 125% zoom | Not rerun in this interval | 1143×678; video (80,157), capture (171,476) |
| 150% zoom | Not rerun in this interval | 952×565; video (79,158), capture (123,477) |
| Player width 480 | Not rerun in this interval | Video (79,159), capture (274,400) |
| Centered contain, 800×300 | Not rerun in this interval | Video (73,161), capture (409,415); left bar abstains |
| Centered cover, 800×300 | Not rerun in this interval | Video (80,180), capture (314,430) |
| Rotated player | Not rerun in this interval | Explicit unsupported geometry after layout settles |
| Fullscreen | Not rerun in this interval | 1303×848; video (396,158), capture (806,380); exit clears old geometry |
| Overlay fullscreen transition | Not rerun in this interval | Selection remains latched off; Stop removes preview |
| Restricted browser page | Not rerun in this interval | Explicit cannot-capture error, without workaround |
| Navigation refresh | Not rerun in this interval | Sharing ends and stopped title |
| Offscreen Network panel | Not observed in this interval | Empty, recording enabled, during one hover/overlay interval |

Native drag actions sometimes toggle video playback. These are geometry/interaction
observations, not synchronous pixel/recognition benchmarks. Brave fullscreen hovered
the ended-video red target; the drag restarted playback afterward. Its point lies
within the known final-frame red bounds. No Magic/model accuracy is claimed.

Brave's zoom sequence includes 133% and 140%; the 150% observation above was only
recorded after the UI explicitly showed 150%. Zoom was restored to 100%.
An edge-drag attempt did not resize Brave's native window; that case remains unrun,
not passed. A folder-picker setValue call failed despite its accessible settable
label; native paste/Return recovered, and the extension was verified in its Details
view. No unrelated extension or protection setting was modified.

Offscreen Network observation covered only the existing offscreen context during
the stated interval. It does not cover worker traffic, startup, persistence, every
browser path or a release privacy audit. The inspector was closed and stopping
capture removed offscreen.html from Brave's extension views.

During concurrent desktop use, the active Brave tab changed before a toolbar
activation, causing the automation to start capture on an unrelated tab. Scryframe
was immediately reloaded through its own extension Details page; sharing and the
offscreen view disappeared. No frames were saved/uploaded. This was an automation
targeting error, not evidence that the extension captured without an action gesture.
Further activation must verify both the local fixture URL and expected sharing
state immediately before clicking; abort on a changed tab. The owner was asked
to leave test browsers untouched briefly. Do not include unrelated page URLs or
content in persisted evidence.

Current build hashes:
- background.js: `0d1c72da7ec0de69e4e9a9f158a6cef06c8304f060520da92ff479db7969a102`
- content.js: `37103dfc52cc5fb44efca582cec36e93a4e49a12f514a38d16e75d6540e1369d`
- offscreen.js: `d6e1b04e7b45b42cca0a588734c31e9177aecbbcc2001e23c346d7e346c71eb8`

Remaining current-build regression cells stay unrun until observed. No wholesale
Chrome/Brave compatibility, persistence audit or public-release readiness is inferred.


### Guarded lifecycle follow-up — 2026-10-21

After the owner explicitly left both browsers untouched, automation checked the
active fixture URL and expected action state before each start. No further
unrelated-tab activation occurred. Same builds, fixture and runtime versions as above.

- Chrome: started 1470×798 with one video/zero audio. Stopped only Scryframe's
  worker through serviceworker-internals: its entry visibly became STOPPED while
  its offscreen client remained. Returning to the shared fixture reported
  “geometry ready — move over a supported video”, reconciling the existing stream.
- Brave: repeated the same targeted worker-stop procedure; STOPPED and the
  existing offscreen client were observed. Returning to the shared fixture also
  reported geometry ready, without starting a second capture.
- Both: closed the captured synthetic fixture tab. Sharing ended and each
  extension Details page listed only its service worker, with no offscreen view.
  These exercise captured-tab closure, not every possible media-track failure.
- Chrome: the native window zoom action changed capture height from 798 to 802;
  a fresh hover mapped video (80,159) to capture (335,479), frame 21237937200,
  with viewport 1470×802. This is a small actual window resize, not a broad
  arbitrary-size or multimonitor test. The original window size was restored.
- Chrome: fullscreen invalidated the old point; a fresh hover mapped video
  (395,158) to capture (762,359), frame 21249858700, at 1233×802. Escape cleared
  geometry, and fixture refresh ended sharing and reported stopped.
- Chrome: activating its own version page reported “This page cannot be captured;
  use a normal HTTP(S) video tab”. No protected-page workaround was attempted.

Both browsers finish without capture/offscreen documents. Remaining unrun cells
include the complete worker/startup network and persistence audit, actual supported
permission denial/revocation, independent track failure, Brave native window resize,
and Chrome's current-build zoom/contain/cover/transform regression. SCF-074 remains
open for those cases; the original lock-blocked start/hover/stop test is verified.


### SCF-074 completion run — 2026-10-21

Owner accepted SCF-071/073 and requested completion/closure of SCF-074 before
moving to SCF-011/075/076. Native CUA only; no CDP, page-world code or extra
browser automation stack. Same fixture/build and runtime versions recorded above.

Chrome current-build additional geometry:

| Condition | Observed result |
| --- | --- |
| 125% (actual toolbar label) | capture 1176×641; CSS (580,483.2), rect (88,279.4375,800,450); video (394,163), capture (580,483), frame 21465850300 |
| 150% (actual toolbar label) | capture 980×534; CSS (483.3333,402.6667), rect (24,279.7708,800,450); video (367,98), capture (483,403), frame 21482540700 |
| Narrow player after scrolling back to top | capture 1470×802; rect (235,280.4375,480,270), CSS (335,399); video (133,158), frame 21861427000 |
| Centered contain | rect (235,280.4375,800,300), CSS (435,414); video (80,160), frame 21517017600 |
| Contain left bar | CSS (247.5,414) abstains with geometry unavailable |
| Centered cover | same rect, CSS (335,429); video (80,179), frame 21526103100 |
| Rotation | Explicit unsupported player geometry |
| Overlay then fullscreen | Selection remains session-latched off; Stop removes preview/sharing |

These points verify the CSS/source transform, not the moving red target's identity.
Native dragging changes playback. Early narrow-player attempts scrolled the player
above the viewport when AX clicked its controls; they correctly abstained and were
repeated after returning to page top. Zoom was restored to 100%.

Brave native window resize actually produced 695×848 through Window > Move &
Resize > Left, with fixture rect (24,280.4375,647,363.9375). Toolbar collapse hid
the action title, so that run alone does not prove the extension's mapped point.
Window > Move & Resize > Top then produced 1429×387: stale geometry cleared,
“geometry unavailable — capture remains stoppable” appeared. Restoring the original
1429×848 recovered video (348,223), capture (650,560), frame 21786070000.
Very short native viewports are therefore a documented unsupported condition,
not a successful mapping claim. Original window placement was restored.
The UI driver temporarily remained in a native Window menu; keyboard Escape and
coordinate clicks did not dismiss it and screenshot became unavailable. Its exposed
Cancel accessibility action recovered native operation. No lock bypass occurred.

Privacy evidence:

- Chrome and Brave: own worker Network recording enabled before a new fixture
  activation, Keep log enabled, empty text filter, All request types. Start, hover,
  synthetic preview, Escape and Stop left an empty request table in each browser.
- Chrome: own offscreen Network recording/All/empty filter also remained empty
  during hover/preview/dismissal. Brave's equivalent observation is recorded above.
- Both: own extension origin Storage usage showed 23,693 bytes, attributed entirely
  to installed Service workers. Local storage, IndexedDB, Cache storage and Extension
  storage each explicitly reported no store detected. Chrome's offscreen Session
  storage category showed no origin/key rows. Nothing was cleared or exported.
- Source and emitted JS inspection found no fetch/XHR/socket/beacon or persistent
  store call. Manifest has no storage permission and connect-src is none. This
  supplements native observations; it is not a claim that one inspector captured
  all browser-process traffic or every bootstrap import. Packaged module imports
  and the fixture page's loopback video requests are expected local activity.

Explicit skips: no independent permission denial/revocation dialog was exposed by
this tabCapture flow; clicking sharing indicators did not expose an actionable
browser stop control. Those native cases are skipped for lack of an available flow,
with focused automated rejection/track-ended tests as separate evidence. Captured-tab
closure, navigation and worker stop/recovery were actually exercised in both browsers.
Independent OS/device failure, every browser/OS/site combination and release-grade
privacy certification are outside this synthetic proof. No skipped case is called a
native pass. Both test captures are stopped and both test inspectors were closed.

SCF-074 satisfies its bounded synthetic proof acceptance with these supported paths,
explicit unsupported conditions and skips. Owner instruction authorizes closure
after verification. This does not mark aggregate SCF-040, recognition or a public
release complete.


### Recognition-input batch — SCF-011/075/076

Owner authorized this batch after closing the synthetic browser proof. External root
`/Users/yureeh/scryframe-research` was new; preflight recorded arm64, 8 GiB RAM,
macOS 26.7.1 and 86 GiB free disk. Strixia's CV dependencies remain unchanged.

SCF-011: `scryframe-bulk --output /Users/yureeh/scryframe-research/bulk-20261021`
completed against the real API. Exact source: default_cards updated
2026-10-21T21:06:00.423+00:00, 79,952,977 compressed bytes, 649,720,685
expanded bytes and 119,115 records. SHA-256 compressed:
`6234f40e594d015312d997e443cd465ed518dee157e6211091b6a3d72bfa7c70`;
expanded: `66eee0010ecb6fe85cf9a23fff15e0bef3e0acaf3dddf8e504adc3063fa97f17`.
`scryframe-bulk --cache .../bulk-20261021 --output .../bulk-20261021-verified`
verified cached bytes and produced the same hashes without repeating acquisition.
The latter record includes current Git commit 57225ce671b4ad29b3da943ae0476dce14433c18,
dirty-working-tree=true, adapter version/source hash and limits. Later changes only
harden invalid-input handling; each immutable run retains its actual source hash.
No reference image, released model or gameplay footage was fetched.

SCF-075: the owner selected Modern only and explicitly lifted the proposed cap.
`scryframe-select-modern .../bulk-20261021-verified/source.jsonl --output
.../modern-selection-20261021` selected 77,073 eligible English normal single-face
printings, representing 21,692 source Oracle identities/fallback printing identities.
Selection hash: `5724d6d63093815e893bfc947b18dbfad4b7e96d62925cdeff8fef1ba63a1f58`.
No printing/art alternatives were silently merged. Exclusions include 37,372
not-Modern-legal records and separately counted language/layout/face/image reasons;
reason counts overlap and must not be summed as independent records.

The first real selection failed explicitly on an empty artist string in a valid
Modern-legal source printing. The raw source was preserved; the adapter now accepts
and preserves empty artist metadata, with a fictional regression test. No credit
is invented and public image-credit requirements remain unchanged. Failed selection
published nothing; rerunning the same fresh destination succeeded.

`/usr/bin/time -l uv run --locked --all-packages scryframe-catalog
.../modern-selection-20261021/source.jsonl --selection
.../modern-selection-20261021/selection.json --output .../modern-catalog-20261021`
completed: 77,073 printings selected, no duplicates, catalog SHA-256
`5f976c24aa22e2b11d15d567be7fad2ef43ea5ceaa5162541d8d2c87e58aa302`;
CardVision projection SHA-256
`08e363052a1940682689c023c2fd39a0c75d9bcb6da2d71d0f1e28f536f8934d`.
One local measurement: 19.56 seconds elapsed and 1,700,577,280 bytes maximum RSS
(~1.58 GiB). This characterizes this metadata export, not model/browser performance.
The existing normalizer retains input records in memory; no constant-memory claim.
The actual external CardVision parser check remains SCF-012, not implied by the
projection filename. Current legality is not historical Ghent coverage or accuracy.

SCF-076: pinned external checkout b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc,
clean source, CPython 3.10.17. Exact upstream lock installed unchanged; setuptools
80.9.0 added explicitly for a nonisolated --no-deps editable build. CLI reports
cardvision 0.1.0. The upstream owned toy command completed one frame/six faces/three
named; its detector returns fixed boxes, so this proves wiring only. OpenCV decoded
the owned synthetic WebM to (360,640,3). External freeze/provenance reports retain
versions, source state, hashes, toy file checksums and available ORT providers.
An external license inventory records declared metadata and supplied license-file
hashes for all 29 installed distributions, without approving redistribution.
No PyTorch/YOLOX or released model initialization was installed.


Batch checks: uv sync --locked --all-packages --extra learning passed; root Ruff
check/format and strict mypy passed (103 source files). Extension strict build and
64 Node tests passed. Final package tests pass (54 including cache metadata errors,
real-source empty-artist regression and Modern selection). Full workspace regression passed: 398 tests in 260.11 seconds. The final focused
54-test package run includes the last malformed-cache regression added after full
collection. Installed bulk/Modern CLI help commands passed. Export hashes, unique
IDs and identity roots were independently checked. All 87 board IDs, links and
dependency targets validate and the graph is acyclic. No Git publication was performed.


### Ordered recognition batch — 2026-10-22

Owner accepted SCF-011/075/076 and authorized steps 1–5: real catalog consumer,
English/Japanese selection, baseline model verification, approved references/bank,
then permissioned tabletop evaluation. No training/publication is implicit.
Owner approved all_cards limits (512 MiB compressed, 6 GiB expanded, 2 GiB free
reserve) and attested permission to retain/annotate Twitch VOD 2897999610 for the
private baseline. This attestation is not independently verified or a redistribution
or model-training permission grant.

SCF-012: the clean pinned external CardVision consumer accepted the existing
77,073-entry English projection and its 21,692 printing-root identities. The authored
fixture also passed (four entries, three identities). Actual parser rejection checks
passed for unknown keys, absent roots and printing chains; same-name unmerged
identities, null art and new-selection anchors were checked. Evidence is external
`catalog-contract-20261022.json`, generated by the committed-source candidate
`scripts/scryframe/check_catalog_contract.py` using the external Python 3.10.17.
Parser source SHA-256: 238866d364ebaef82f70e1f4a67aca8030fcb7c94bfde4158d76305c4ba0aa09.

A preprocessing compatibility issue was then found: the old projection preferred
Scryfall art/art_crop (artwork only), but the actual release requires whole-card
full128. The adapter now selects whole-card display/normal/large/png/grid sources,
excludes art-only maps and has a regression test. The contract checker additionally
rejects art-only source references. Old exports remain immutable and must not be
used as full128 reference inputs. Fresh corrected exports must pass the checker
before a bank is built; mere parser acceptance was not semantic compatibility.

SCF-136 all_cards acquisition completed at the explicitly approved limits:
400,964,211 compressed bytes, 2,977,742,954 expanded bytes, 546,678 records.
Compressed SHA-256: bf71c10bdac61ce60751a5018a89ce3e41596a2f126e1ee95434930bf8f4fd6f;
expanded SHA-256: 412be1d5daa8567db77d02471083d2e1b72f9f52a5905d0f7a18a151d9d95ee7.
External immutable snapshot: `/Users/yureeh/scryframe-research/all-cards-20261022`.
Selection contains 124,257 English/Japanese Modern-legal normal single-face printings
across 21,692 underlying identities; no foreign-language art bytes downloaded.
Selection hash: baa1799d2bbc3d8e08b42a60eff9aa0f287f22faad0d1d48904fcb4b460df705.
All other languages remain excluded from selected references. The source snapshot
retains its original metadata across languages for audit; image scope stays en/ja.


Corrected SCF-012/136 export completed: 124,257 entries, 77,073 en and 47,184 ja,
with 21,692 grouped identities. Whole-card projection SHA-256:
2aef3d8be3619ea9c0676a8a69b9b260ac1567d4dc2095df3e155c032c5c5e6f.
Sidecar SHA-256: 9e1167cbafd1b897a7614aae604983a3d2b71f753167ffbd094a4f9181451139.
External generation: modern-en-ja-catalog-20261022. Local export measurement:
31.66 seconds elapsed, 2,309,292,032 bytes maximum RSS. The updated actual consumer
checker passed, including full-card image choice and all identity/hash round trips;
external evidence catalog-contract-en-ja-20261022.json records a ~0.59s parser-only
load, not full export time or any recognition/browser benchmark.


Latest owner adjustment: English-only references now; Japanese metadata stays
frozen and unused, Japanese image acquisition deferred. Minor batch (up to 256)
authorized before any mass acquisition. The active Modern selector now defaults to
English only (policy v3); a regression verifies exclusion of Japanese and French.

SCF-085 verified release 201478a00d6ef6ba from pinned CardVision v0.1.0.
External generation baseline-models-v010-20261022 contains actual binaries,
release/accept metadata, retained source notices and model-provenance.json.
Detector SHA-256: dd9dc32b74756d83316bf8347784f09fad69d6f54c55384c1d093cb312727185.
Recognizer SHA-256: a65ee03103893c39f8a0bbde9b3d18b8540130205df7883c4467b2673c47fd3b.
Actual model bytes agree with the fixed release manifest; ONNX checks passed.
CPU zero tensors produced finite detector [1,5040,7] and normalized recognizer
[1,128] outputs. Synthetic one-forward times (~0.022s and ~0.003s) are contract
smokes, not gameplay latency or accuracy benchmarks. Original full128 and acceptance
(tau .62, delta .05, rotation retry) are preserved. These are inference artifacts,
not trainer checkpoints. Private use does not clear inherited data/weight rights for
publication; One Piece was not substituted for the primary Riftbound baseline.

SCF-080 preparation: owner supplied https://www.twitch.tv/videos/2862619311 and
attested permission to retain/annotate it as another Modern source. External
footage-permissions-20261022.json records separate candidate groups, scope, unknown
training permission and no redistribution grant for both VODs. Ghent is the
development candidate; the second source is a held-out candidate only. Confirm
recording/event independence, overlap and source properties before freezing splits.
No footage bytes/annotations or tabletop metrics have been produced yet. The web
reader could not access the new Twitch URL (internal accessibility error), so event,
duration and video properties are not invented. No security bypass attempted.


SCF-077/079 bounded English pilot: published Broodscale/Azorius lists yielded 62
names and 60 supported printings; Urza's Saga and Sink into Stupor were explicitly
excluded by the current layout policy. The fixture-backed acquisition utility
checks origin/redirects, MIME, bytes, image decoding/dimensions, retries and disk.
Actual images: 6,269,342 bytes in 70.58 seconds. All current English image URLs came
from frozen source metadata; no Japanese or mass download was run.
Normalized catalog SHA-256: b833b2157402420a78674e73331b2295c4e513a095fc4505d632f3e00d2a0293.
Projection SHA-256: 0d082690306c816668e45b2128fd998bf2e66bc5aec7097ed998ed371ec2572f.
Actual pinned catalog checker passed 60 cards / 60 identities.

Private bank modern-english-minor-bank-20261022: 60 rows × 128 dimensions, 27,580
JSON bytes, unchanged recognizer/full128 and upstream 16 views. CPU build 5.88s;
independent repeat 6.25s produced identical bank/group bytes. Bank SHA-256:
54da0f508f7af0697819b573ea0991f6b11a6088fe6a68edaa9903db0de5266d.
Decode/IDs/finiteness/norms and all image hash round trips passed; upstream suspect
lists empty. First absolute-path runtime catalog was rejected by the actual parser;
relative local image paths fixed it, and failed staging was cleaned. No matching
or tabletop accuracy is inferred. Full commands and limitations:
[reference pilot runbook](../../runbooks/scryframe/reference-pilot.md).
All 60 images were then deleted (6,269,342 bytes), retaining manifests/hashes/credits
and private bank outputs. External cleanup.json confirms no image files remain.

A pinned yt-dlp 2026.8.19 metadata-only check succeeded where the web reader lacked
Twitch page content. Ghent: RC GHENT DAY 2, 2026-10-11, 10,050s. Second VOD: Prima
Tappa LEGA MODERN 2015, 2026-09-01, 19,090s. Both from Pentolebicchieri_. Safe source
summaries are external; signed URLs removed. No footage bytes were downloaded.
Dates/titles support distinct-event candidates, but overlap checks and grouped split
freeze remain unrun. No final-test or generalization claim is made.


Final checks for this increment: uv sync --locked --all-packages --extra learning
passed. Root Ruff check and format check passed (234 files); strict mypy passed
(108 source files). Full workspace pytest passed: 409 tests in 241.98s. Four later
MIME/oversize/empty-response/redirect regressions are included in the final focused
Scryframe run (68 passed in 10.57s); they were added after full collection and do
not alter production behavior. git diff --check passed. All 88 board IDs are unique,
story anchors and dependency targets exist, and the graph remains acyclic.
No browser code changed or new browser tests claimed in this recognition increment.
SCF-012/136/085/077/079/080 are for owner review; no owner acceptance is inferred.
No footage extraction/annotation, threshold calibration, training, commit/push or
publication occurred. Next authorized research step remains bounded development
frame sampling with the real upstream annotation/outcome tools and separate groups.


### Permissioned development sampling — 2026-10-22

The owner authorized next steps; earlier In Review states remain unaccepted.
SCF-081 delivered a bounded exploratory group sample with sample_tabletop_pilot.py,
reusing actual clean pinned CardVision download_video and VideoReader. Three Ghent
frames at 1800/4800/7800s were acquired in 18.15s; 1080p shape and timestamps checked.
External sample and frozen executed source: ghent-development-sample-20261022.
Short surrounding clips were deleted; three permissioned PNG frames retained for
active private evaluation. No full recordings or second-source frames acquired.
Two overhead tabletop views and one player close-up were visually inspected. The
other source remains a held-out candidate; no independent split is declared frozen.

The owner confirmed they are actively labeling at 127.0.0.1:8097; preserve their
external ghent-development-labels-20261022 files and running server. No model output
or image previews were shown in center mode. SCF-082 remains unfinished: names,
readability, review and final export are not yet established. No guessed annotations
or invented Magic metrics were written. See the new tabletop-pilot runbook.

Read and reused actual upstream evaluate hover/events/stats/CLI/detector modules.
Their synthetic tests passed: 117 tests in 6.16s. No parallel scoring/bootstrap
implementation was added. Upstream excludes unknown/unreadable events from scored
rates and may skip missing-catalog labels; Scryframe must retain unsupported-truth
counts and honest coverage in its later evaluation adapter. Center-only labels do
not provide exhaustive detection IoU metrics or off-card false-positive evidence.


#### Assistant takeover and first controlled recognition evidence

Owner then instructed "label yourself" and "go on". The assistant preserved the
original label set and a separate ghent-owner-labels-checkpoint-20261022 snapshot,
then prepared independent point-label generations. No owner label files overwritten.
51 manually targeted hover positions, not an exhaustive box/census annotation:
27 card-face targets, eight backs, 16 off-card positions. A separate blind visual
review identified two die-surface points; owner explicitly selected underlying-card
hover semantics, leaving underlying identities unknown. Original surface-scored
reports are historical, not definitive false-positive evidence.

A separate blind printed-name pass inspected 23 gameplay crops without model
predictions. Hedge Maze was readable; two Cat Warrior and one Elemental labels did
not uniquely identify token Oracle identities and remain unsupported/unknown. The
remaining 19 names were unreadable. Final truth has five named points (four broadcast
previews and one physical tabletop card), plus 22 unknown face targets. Temporary
23 crops deleted after reading; original three permissioned frames remain for the
active private evaluation. These are assistant-reviewed annotations, not independently
human-validated benchmark labels. Known printing IDs are catalog anchors only.

The actual upstream validator rejected symlinks/pixels beneath the manifest text
folder; the FrameStore was moved outside it. It rejected a spaced machine-readable
token tag; tags became slugs, with original text retained in a sidecar. Final
three-row validation passed. Final annotations: ghent-blind-named-labels-20261022.
No guess or model prediction was copied into the ground truth.

Unchanged-model raw evidence diagnosed four missed preview positions: Seasoned
Pyromancer absent from the 60-card bank; Sink into Stupor outside its layout scope;
Haywire Mite correctly top-ranked but similarity .614823 below unchanged tau .62;
Ancient Stirrings had no raw detected box over its point. These are not global
recognizer accuracy/detector recall measurements. No threshold was lowered.

A two-card English supplement (Hedge Maze / Seasoned Pyromancer) acquired only
184,788 new image bytes, with current URLs, source metadata, hashes and credits.
Actual catalog parser checks passed. Pinned upstream build-bank --base embedded two
new rows, retaining all 60 prior rows byte-identically without reacquiring deleted
originals. 62 × 128 consumer decode/finiteness/unit-norm and new image-hash checks
passed. Model hashes, full128, rotations and accept thresholds unchanged. Supplement
bank SHA-256: b390ab72b78e28ee3d29c2d6a30a088003734fd6f16a5b465c9dc5b0e58d04e6.
Both new reference images were deleted after bank checks and paired comparison.
No Japanese references, token/DFC embeddings, training or publication were added.

Actual upstream compare ran the two banks on identical final labels, truth catalog,
frames and model settings. Only one displayed prediction changed among the 51 points:
Hedge Maze at 4800s/P002 changed from nothing to the correct Hedge Maze. This is one
verified physical-tabletop hit without fine-tuning, not representative accuracy.
All four preview positions still abstained; unknown-face shown names remain
unverifiable. The report's aggregate 1/5 mixes previews and a single physical card;
it must not be presented as tabletop accuracy or displayed-prediction precision.
One recording group gives no group-bootstrap interval. The second recording remains
untouched; no locked test or split freeze occurred.

Evidence: external ghent-bank-comparison-20261022 (paired JSON/report/events),
ghent-pilot-findings-20261022.json, ghent-verified-hedge-maze-20261022.png,
reference/supplement provenance and cleanup records. Exact commands/limitations and
next gates are in the tabletop-pilot runbook. SCF-081 is for review; SCF-082/084/086
remain in progress for broader labels, real outcome accounting and evaluation gates.

Checks: actual upstream hover/events/stats/CLI/detector synthetic tests 117 passed.
Root uv sync passed; Ruff check/format and strict mypy passed (110 source files).
Focused Scryframe tests: 70 passed in 10.80s, including timeout/interruption cleanup
of private clips/staging without modifying existing owner data. Final full workspace
regression: 415 passed in 246.88s. Earlier full run 413 passed before the two cleanup
regressions. No browser extension code changed; no browser compatibility revalidation
claimed. No commit, push, license assignment, training or publication performed.

## Expanded Ghent labels and all-point accounting — 2026-10-22

Actual sampling: twelve predeclared timestamps, 71.35s total, 1920×1080, short
clips deleted. Blind labels: 106 points (48 seeded / 58 manual), 48 faces / 18
backs / 40 noncards. Pinned upstream validation passed for all twelve rows;
expanded model inference ran only after labels were frozen. Original owner labels
remain byte-identical to checkpoint; the second VOD remains uninspected.

Unchanged 62-bank model run: 6 named catalog gaps, 2 named abstentions, 40 unknown
faces, 57 suppressed backs/noncards and 1 shown name on an overlay boundary.
Sixteen names shown, fifteen unverifiable. The one noncard case was inspected at
3600s/S003; temporary crop hash retained and crop deleted. Two named physical
cards alone cannot establish accuracy. Graphic/preview slices and seeded/manual
origins remain separate. No thresholds changed, images reacquired or training run.
No latency/memory result or group confidence interval is inferred.

A lightweight standard-library CLI now joins actual upstream evidence to all point
labels and preserves unknown displayed truth. It refuses mismatched bank hashes,
coordinates/groups/truth/coverage and duplicate rows, including one recording
assigned fake independent groups. It creates outputs exclusively. No separate
statistics engine, model runtime or CV dependencies were added to Strixia.

External input/output SHA-256:

| Artifact | SHA-256 |
| --- | --- |
| Expanded labels.manifest.jsonl | 4ccd12eac0ca04f18b132ced310f80eef837e49e0f84265ee8df2c5623539e6b |
| Expanded truth-catalog.json | 0ca65feb25d333b31c220d775c56aee9aeda1f70225bee841690b0e0d7e2ba8a |
| Expanded upstream evidence JSONL | e09e3bae2f6dfbf7c0d4314004223eeeedfe27b18bb3f6d7393b16235a8a0cd0 |
| Expanded accounting JSON | b70e4369fda19d745cce81b80d5698c09050802849785bd16cc533181923086e |

Exact external locations, commands, counts and unresolved evaluation gates are in
[the pilot runbook](../../runbooks/scryframe/tabletop-pilot.md#expanded-development-sample-and-honest-point-accounting--2026-10-22).
Focused Scryframe suite: 76 passed in 10.66s; final accounting suite after preserving
point origin: 5 passed in 0.16s. Locked sync passed. Ruff check and format passed
(239 files); strict mypy passed (112 source files). No browser code changed or new
browser compatibility result claimed. Story acceptance remains with the owner.
Full locked workspace regression completed: **421 passed in 247.31s**. Final
focused accounting rerun includes origin preservation. Initial format check found
one long provenance-hash expression; the owning file was formatted, and the final
repository-wide format check passed. No test failures remain in this delivery.

## Follow-up reference-assisted truth audit — 2026-10-22

Actual upstream validation passed (12 rows); unchanged model inference and
`scryframe-account-hover` ran successfully on the final reference-reviewed labels.
Every raw face result and displayed prediction was checked identical to the prior
expanded evidence. Five physical identities were resolved; two erroneous draft
names were corrected and one unverified name withdrawn. The invalidated draft is
excluded from model-failure claims. Two existing bank rows were reproduced exactly
using reacquired images matching their original SHA-256 hashes. Six English images
(583,365 bytes total) and ten temporary crops were verified then deleted; no bank
update occurred. Owner label bytes remain unchanged. Second-VOD frames uninspected.

| Final artifact | SHA-256 |
| --- | --- |
| Reference-reviewed labels.manifest.jsonl | d9f96ac989479748a15c497ff0fb1ba9ec1c434ec84cd16c38add43e68a72ce2 |
| Reference-reviewed truth-catalog.json | b0e30eec6fcdf6529f7d54998442ddc8a1173f64acabdc92627328f01e0d2e8f |
| Reference-reviewed upstream evidence JSONL | cec71ffe63cf0f08a04f753ff0001878ef483d0294ad6ff29a0400635c8f4f53 |
| Reference-reviewed accounting JSON | 61639970fb4f9c8e179110c69c36875d99b611cb3dcafc3aeaf3db1a15fe8fb7 |

Final expanded display accounting: 16 shown, 3 correct, 1 on noncard overlay border,
12 unverifiable. Physical-only named targets: 3 correct, 3 catalog gaps, 1 abstention;
34 other physical faces unknown. Post-prediction reference-assisted development
review cannot establish representative precision. No new implementation changed;
full root checks were not repeated for this private annotation/documentation-only
increment. The previous implementation regression remains 421 passed. The owner
confirmed second-VOD historical-through-2015 scope; preserve separate domain and
explicit catalog-gap accounting. See the pilot runbook for full provenance/limits.

## Scoped detector polygon check — 2026-10-22

New external `ghent-detector-diagnostic-20261022` validated with the actual upstream
CLI (one row), then processed by `evaluate detector`. Six manually outlined clear
face targets and one back target matched at the unchanged 0.3 threshold. Eleven
ignore regions exclude unresolved/cropped/hand cards and broadcast panels; sixteen
face detections were neutral there. Zero counted false faces outside those regions
is not whole-frame/video false-positive evidence. No group interval, all-card
recall, calibrated operating point or training decision is established.

Actual result fields/counts, source/manifest/result hashes and owner-file identity
were checked by the external `verified-findings.json`. Manual polygon overlay was
visually inspected. Commands and annotation limits are in the pilot runbook.
No repository runtime code changed, so root checks were not rerun for this
annotation/documentation-only increment. Prior implementation regression: 421 passed.

The detector diagnostic was extended with the existing 4200s interview negative.
Final v2 manifest validation passed (two rows); actual detector evaluation reports
two false face detections on main-view packaging and two neutral detections in the
ignored webcam inset. Existing pinned hover evidence confirms all four identities
abstained. This exposes an outline-specific UX failure despite no accepted popup.
`verified-negative-findings.json` checks these facts and final hashes. Initial custom
`physical/nonplay` tag failed validation; its emitted result is invalidated and
superseded by supported `physical` plus a scene attribute in a fresh generation.
No thresholds changed; no video-wide false-positive rate is claimed. SCF-100 now
includes this observed acceptance risk; runtime implementation remains unexecuted.

## Stacked-card instance selection diagnostic — 2026-10-22

Actual pinned inference and hover hit testing ran on three source-visible overlap
pairs, twelve positions, two existing Ghent frames. Manual surface overlays were
inspected and every pointer position checked against its expected visible polygon.
Baseline accepted-nms: two correct approximate instance associations, two wrong
neighbors, eight no-selections. Detector-score diagnostic: ten correct approximate
associations and the same two wrong neighbors. Raw detections separately cover both
instances; eight abstentions must not be counted as eight undetected cards.

The real regression is selecting rear detection 2 / Emrakul while the pointer is
visibly on front Ugin's Labyrinth at 3600s/(1260,570) and (1260,580). Artifact result
SHA-256: 4391a9931904240ca3e74047d9da8a479faedef261e8f20a7baa97616db86781,
external `ghent-stack-hover-diagnostic-20261022`. Clean upstream pin, actual model/
bank/source hashes, visible surfaces and unchanged owner-label bytes verified.
No runtime fix, model training, browser result or temporal flicker validation is
claimed. No code changed in Strixia; prior 421-test regression was not rerun for
this private diagnostic/documentation increment. Second recording remains unopened.

## SCF-138 — synthetic overlap/preview UX slice — 2026-10-22

The owner explicitly approved the bounded synthetic slice. Source is now at
`scripts/scryframe/interaction_fixture/`: state/scene modules, safe DOM rendering,
HTML/CSS, exclusive provisioning and nine Node state tests. Two package pytest tests
run those checks in normal CI and verify only intended assets are copied, existing
outputs remain unchanged, and failed generations clean only their own directory.
No dependency, Core, live extension, model, bank or capture safeguard changed.

Behavior: separate instance/identity choice, at most three plausible identity
alternatives plus Unknown, explicit manual selection/reset, stable preview entry,
pin/unpin, marked pinned references after cuts, live freshness invalidation, late
result rejection, outline visibility, Escape, pause and stop. Missing and false
supplied proposals are visible failure scenes, not hidden passing results.

Actual Codex in-app browser walkthrough (engine version not exposed) checked:

- Overlap chooser and front manual selection, including moving from preview back
  to the rear card without retaining the previous target.
- Repeated identities remain separate instance choices.
- Three alternatives, Tab/Enter alternative selection and None of these / Unknown.
- Pin and simulated cut: reference remains explicitly marked Scene changed while
  live outlines/selection are cleared.
- Escape, outline Alt+Shift+H, pause/resume and stop/start.
- Queued supplied result followed by cut: old result rejected, no revived preview.
- Selected-card/player-control placement and visible actions at the tested window;
  final tab reported no script warnings/errors.

The first walkthrough found a preview overlapping card/toolbar space; placement
was changed to use available side space and dock below when no readable side fits.
A follow-up fixed returning from an interaction-locked preview to a new board target.
The scene label was made explicit after a label locator failed; final label selection
worked. These are actual recovered failures, not missing tests silently called passed.

Final copied assets: `/tmp/scryframe-interaction-20261022-04`, loopback server on
<http://127.0.0.1:8880/> at delivery. Earlier test copies are superseded. Source/
asset hashes and screenshots are external in
`/Users/yureeh/scryframe-research/interaction-fixture-evidence-20261022`.
Final screenshots: `final-overlap.png` and `final-pinned-reference.png`.

Checks executed: locked uv sync passed; Ruff check and format passed (242 files),
strict mypy passed (113 source files); full root pytest **423 passed in 245.10s**.
Nine Node behavior checks passed through root CI launcher. Focused checks were
rerun after final edits. No native Chrome/Brave integration, ML accuracy, fully
automatic visible-stack selection, screen-reader audit or narrow docking matrix is
claimed. The live extension's overlay exclusion remains in place. This fixture is
for owner review; other runtime stories/dependencies remain unfinished. No commit,
push, training, artwork acquisition, license assignment or publication occurred.

Final follow-up checks: Ruff check passed, format passed for 243 files; strict mypy
passed for 113 source files; focused pytest passed (2 in 0.35s, including nine Node
state checks). Initial Ruff flagged a generator used to construct a set, corrected
to a set comprehension. An added failure-cleanup assertion initially assigned an
attribute directly on an importlib ModuleType, rejected by strict mypy; pytest's
monkeypatch now supplies the missing-asset case and restores it after the test.
Both checks passed afterward. All 90 board IDs/story links/dependency targets and
acyclic dependencies were checked. Final copied asset hashes match source; only
the delivered localhost:8880 server remains from this slice. External evidence.json
records the generation, hashes, actual checks, screenshots and unverified limits.

## Paired 62/64-bank catalog-gap validation — 2026-10-22

Actual upstream manifest validation and `check-refresh` passed. All 62 baseline rows
are byte-identical; 64 candidate vectors are finite/unit-normalized, 128-dimensional.
Pinned clean upstream/model hashes, unchanged manifest/thresholds and shared catalog
were checked. Two full hover runs plus both accounting joins completed. The baseline
reproduces all previous point events. Candidate: exactly three catalog-gap-to-correct
changes, 103 unchanged point events; physical slice six correct, one abstained,
34 unknown face identities, 32 suppressed nonfaces. No representative precision,
exact-printing accuracy or stack-bug fix is claimed.

Evidence: external `ghent-gap-bank-20261022/{verification.json,comparison-summary.json}`
and paired reports/evidence/accounting. Candidate bank SHA-256
`ea6f8661f0f1e3d2015075570ed18015d84343fc548056eb4f67ca40be4e3339`.
Two acquired English images totaling 195,210 bytes were deleted after checks, with
no image derivatives created. Owner labels remain checkpoint-identical. No code
changed, so root tests were not rerun for this research/docs increment; the prior
423-pass result is retained separately. No native browser test, training, second
recording inspection, commit or publication occurred. Story states are unchanged.

## Wrong-neighbor debugging and bounded safeguard — 2026-10-22

**Problem/root cause:** Fresh real inference reproduced two wrong-neighbor popups.
Pinned CardVision's recognition filtering/NMS (`evaluate/hover.py:100`), smaller-box
hover order (`:125`) and first-containing-box selection (`:222`) can select a rear
card on the exposed front surface. Ranking by detector score failed previously too.
The pin is clean and the isolated process does not import dirty Strixia work.

**Fix scope:** New owned `apps/scryframe-extension/src/hover-selection.ts` plus its
five Node behavior checks. All raw face-hit indices participate; multiple hits
return explicit ambiguity. No upstream contract/tests were rewritten, no runtime
vendoring or capture behavior changed. Existing extension tests did not own ML
selection because capture is still a geometry-only proof.

**Actual proof:** Pre-change no-wrong-neighbor assertion failed at both recorded
front points. Fresh stack inference plus the actual compiled selector now yields
two correct / six ambiguous / four no-selection; neither wrong popup remains in
that diagnostic. Across the retained 106-point 64-bank evidence, four positions
become ambiguous, withholding one correct Sacred Foundry and one unknown-truth
identity. This is a safeguard with coverage cost, not automatic stack recovery.
Final rebuilt module reproduced all 118 recorded selector results identically.

**Geometry feasibility:** Upstream-default ORB/homography found the front Ugin
surface with 47 inliers; both failing front points are inside and rear controls
outside. Emrakul had six inliers and a degenerate quad. These are known-candidate,
one-region post-hoc development results, not a calibrated runtime rule. Both new
references (189,470 bytes) and temporary reviewed crop were deleted with provenance.

**Checks actually run:** strict TypeScript build and 69 extension Node tests passed;
locked uv sync, Ruff check/format (243 files) and strict mypy (113 sources) passed.
Full root pytest: **422 passed, one failed in 238.21s**. Failure was Pokémon's
`test_real_cli_and_exclusive_output`, whose generated destination already existed
(`runner-cli-pytest-0-test_real_cli_and_exclusive_ou0`). It failed at exclusive mkdir,
not recognition. The existing output was preserved; targeted rerun with a fresh
unique `--basetemp` **passed in 8.10s**. This is not reported as a clean full-suite
invocation. No unrelated test code was changed.

**Quality:** Fix-owned files only; targeted manual code review due to unrelated
branch work, no additional findings. One small pure helper needed no extraction or
refactor. No commit/push/publication per owner instructions. Confidence is high in
the bounded guard's tested behavior, exploratory for geometry generalization.

Private evidence root: `ghent-hover-guard-20261022`, including actual reproduction,
compiled-module input/output, checksums, `verification.json`, `final-selector-check.json`,
geometry probe/point assertions and `delivery-checks.json`. Owner labels remain
checkpoint-identical; upstream pin remains clean; second recording is unopened.
Full automatic surface recovery, live model/chooser integration, temporal/browser
checks and calibrated acceptance remain unfinished. No board story moved to Done.

## Expanded geometry validation and complete status audit — 2026-10-22

Executed the owner-approved next diagnostic with a plan frozen before acquisition:
13 regions / 34 correlated points, three overlap pairs, seven named physical targets,
three noncard regions, and the same eight English reference candidates per region.
Pinned default ORB/RANSAC and the actual upstream convex/area plausibility check
were reused. Front surfaces were recovered for Sacred Foundry and Ugin in two
pairs, each including both front points and excluding both rear controls; the third
pair remained unresolved. Six of seven named points matched correctly; Forest
abstained. Zero qualified fits across 24 negative candidate-region checks, and all
15 negative positions abstained. Twelve high-inlier implausible fits were rejected.
This is not representative precision, automatic candidate discovery or a runtime fix.

Private `ghent-geometry-validation-20261022` retains the frozen plan, exact script,
results, visual-review/point assertions, hashes and `delivery-validation.json`.
Eight reference originals (778,647 bytes) and the temporary review contact sheet
were deleted; provenance and cleanup checks remain. Owner original labels remain
checkpoint-identical, upstream clean, second recording unopened. No model/bank/
threshold/runtime change, training, publication or new dependency installation.

The [dated full audit](status-audit-20261022.md) lists all 90 records exactly once.
Board counts: 16 Done / 8 In Review / 4 In Progress / 62 Backlog. Done qualifications:
SCF-071 is an accepted safety proof with an unfinished usable-preview outcome;
SCF-067/072/074 retain native failure-flow verification skips. The other 12 are
complete for their accepted bounded scope, not all finished product capabilities.
SCF-075 is the owner-revised uncapped metadata route, not a 500-reference bank.
SCF-077 returned to In Progress because promised malformed-image/decoded-format/
dimension-limit fixtures are absent. No Done history or owner acceptance changed.
Stale E03 summaries were corrected; partial prework in SCF-100/102/113/137 remains
explicit rather than being promoted to full-story delivery.

Actual checks: locked all-package/learning uv sync passed; Ruff check passed;
format check passed (243 files); strict mypy passed (113 sources); full root pytest
**423 passed in 248.57s**, using a unique fresh `--basetemp` to avoid the previously
observed generated-output name collision. All 90 audit rows/IDs, board-to-card
links, dependency targets, acyclic graph and audit links passed validation. No
repository runtime code changed in this increment; no new native browser test.

Documentation-edit recovery: an initial placeholder replacement stopped on SCF-137,
which already had a custom delivery paragraph rather than the expected generic
text. That attempted batch wrote nothing. After reading the existing paragraph,
the scoped update preserved it and corrected only the matching stale summaries.

## Technical completion and side-panel repair — 2026-10-22

See [the current completion record](technical-completion-20261022.md) for actual
native checks, red/green lifecycle/UI regressions, reviewed delivery receipts and
root checks. It supersedes earlier pending/partial notes for the bounded technical
stories, while retaining all previous observations as history. No browser ML or
release accuracy claim follows. The new preview lives outside the captured tab;
the former page-overlay shortcut and session-long latch are removed.

## Private browser runtime — 2026-10-22

[SCF-099 delivery](runtime-delivery-20261022.md) records actual Chrome/Brave
WebGPU and WebAssembly real-model initialization, corrupt/coherently-incompatible
artifact rejection, worker lifecycle tests and the native `/panel.html` close-path
repair. This supersedes prior no-browser-model status; live hovered-frame
recognition remains unimplemented. No tabletop-accuracy or publication claim.


## Private experimental live route — 2026-10-22

[Full bounded delivery](live-recognition-20261022.md): actual Chrome/Brave local
video inference and requested full-card images, conservative overlap abstention,
safe text/link/image loading and generation/age cleanup. Strict TypeScript/build
and 103 extension tests passed; locked uv sync, Ruff lint/format, strict mypy and
root suite passed (432 passed, 10 skipped) after resolving an unrelated reused
Pokémon test-output collision with a unique basetemp. All 90 IDs/story links and
dependency targets verified, graph acyclic. SCF-101 is reviewable; SCF-100/088
remain unfinished. No new story was accepted as Done.

The final delivery build was reloaded in Chrome and again displayed Ugin’s
Labyrinth (chrome-delivery-build.txt). Brave was restored to that same final build
after its earlier native route/image/navigation checks. Both capture sessions
were stopped; owned private-video test tabs closed and the loopback QA server
stopped. The paused-start geometry observation and bounded playback-event repair
remain documented limitations, not a universal recovery claim.


## Controls and lifecycle — 2026-10-23

[Delivery](controls-lifecycle-20261023.md): 120 extension tests passed; locked
sync, Ruff check/format and strict mypy passed; root pytest 432 passed, 10 skipped.
Actual final Chrome/Brave checks verified pinned reference state, manual pause/
resume and Escape. Chrome checked fixed Stop visibility at 150% page zoom and
playback-triggered geometry recovery. Brave navigation cleared pinned UI/capture.
Test tabs and loopback server stopped; no new permissions/downloads/publication.
SCF-101/104 are closed under the owner's conditional acceptance. SCF-102 retains
outline-control/accessibility scope; SCF-100/088 remain unfinished.
