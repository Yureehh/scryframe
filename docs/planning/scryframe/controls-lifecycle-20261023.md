# Preview controls and recognition lifecycle — 2026-10-23

## Scope and status

The owner requested a final double-check, conditional closure of verified work,
and the next bounded stories. SCF-101 passed the repeated 103-test check and is
Done. SCF-104 is now complete under that conditional acceptance. SCF-102 has real
preview/control implementation but remains open for remaining native checks.
SCF-100 outlines/general stack recovery and SCF-088 calibration remain open.
The board alone owns current state/counts.

No model/threshold/bank changes, downloads, reserved footage access, training,
new permissions, external contact, Git staging/commits or publication.

## Implemented controls

- Pin holds the current card as “Pinned reference · not live”. New targets,
  seeks/geometry changes and tab pause cannot turn it into a continuing live claim.
  Session replacement, Stop/navigation or explicit dismissal clears it.
- Unpin clears the reference and uses a current result. Its revision invalidates
  a poll started before unpin; the regular next poll refreshes current state.
- Escape and Dismiss hide the current preview, focus Stop, and do not stop video.
  The same continuously reported card does not immediately reopen it. Leaving
  that result and returning permits a new preview.
- Pointer/focus reading holds prevent replacing the card while its controls are
  being read. After expiry/different target it is explicitly reference-only.
- Pause recognition is a session-bound command from the exact extension panel;
  page/content messages cannot use it. It stops scheduling/invalidates outstanding
  recognition but leaves capture on and models loaded. The UI explicitly says
  “Recognition paused · capture still on”. Resume is explicit; tab pause/resume
  cannot override manual recognition pause. Stop clears pause state as well.
- Recognition, remaining age and manual pause arrive in one validated offscreen
  snapshot. Paused state cannot contain a non-idle prediction. Repeated same-value
  controls do not discard current work. Late pause replies cannot outrank Stop.
- Panel live-status text only changes when its value changes, avoiding repeated
  identical role=status updates. Native VoiceOver behavior is not certified.
- The details area scrolls; the header and Pause/Stop footer stay visible. This
  fixes the native screenshot in which long Oracle text pushed Stop below the fold.
  Final native Chrome 150% page-zoom/layout and default-scale Brave core controls
  were subsequently verified below.

## Lifecycle evidence

New `tests/recognition-lifecycle.test.mjs` bundles the real offscreen source and
RuntimeHost. Only the owned runtime config, capture frames/tracks and Worker replies
are fixtures; it does not claim real inference accuracy. Stop, tab pause, geometry
change and stream ending interrupt pending analysis. Late matches remain idle;
old workers cannot affect replacement sessions. Fresh replacement results work;
results older than two seconds never display. Fixture-created frame count equals
closed count, cloned track count equals stopped count, workers terminate and the
video detaches on Stop. Existing background tests cover wake reconciliation,
tab close, navigation, sender binding and startup cancellation.

Native Chrome ran repeated real-model sessions and Stop/restart on the private
Ghent local-video fixture. Pin then leaving the scripted target retained an
explicit reference; unpin removed it. Manual pause visibly disclosed ongoing
capture. An attempted resume did not establish a native pass (the footer was
below the fold); the toolbar still stopped capture successfully. Do not count it
as working native resume. Automated resume/Stop races pass; final footer build
must be checked in Chrome/Brave. No long-session memory-soak claim follows.

Private QA/evidence:
`/Users/yureeh/scryframe-research/browser-controls-qa-20261022`, including
chrome-pinned-after-exit.txt and chrome-paused.txt. The fixture reuses the existing
retained Ghent 2400s frame and a disclosed scripted pointer; it is not a new dataset
or human-hover/accuracy study. No reference images were acquired.

Current source generation: `browser-extension-controls-footer-20261023`, installed
at `browser-extension-runtime-20261022`. Earlier package backup is
`browser-extension-before-controls-20261022`. Original release `ebf9277e1a5194ee`,
64 references, source pin/ORT/model/bank settings unchanged. `private-build.json`
seals actual output files and retains distributionApproved=false.

## Checks and corrections

- `npm --prefix apps/scryframe-extension test`: strict TypeScript/build and
  **120 passed**, zero failures. Logs: /tmp/scryframe-followup-tests.log.
- Locked uv sync, Ruff lint/format and strict mypy passed; full workspace pytest
  with a unique basetemp: **432 passed, 10 skipped**, 272.00 seconds.
  Logs: /tmp/scryframe-controls-root.log. These intentional decoder skips retain
  lightweight workspace isolation; no Python ML environment expansion.
- Initial lifecycle fixture lacked import.meta.url and queueMicrotask in its VM;
  fixture setup was corrected, without changing production behavior to satisfy it.
- The panel schema's explicit inventory test initially expected eight fields;
  updated to nine for the reviewed pause flag. The first failure left shared test
  capture state live, causing a second cascading assertion; both pass afterward.
- Code-quality review caught pre-unpin pending-poll revival and non-atomic pause
  reads. Revision invalidation and one validated offscreen snapshot repair them;
  focused tests pass. Same-value pause requests are idempotent.
- Reuse/efficiency/comment reviews found no further required changes after these
  corrections. Test reviewer reported 54 focused tests passed, then its terminal
  turn failed on an account usage limit; direct 120-test results above are the
  authoritative check. No proof tests were deleted or weakened.
- Code review: skipped (ce-code-review unavailable). Untracked scope, no authorized
  staging/publication and no applicable local formal review connector. Focused
  source reviews do not imply a formal PR review.

## Next bounded work

1. Finish SCF-102: final-build native Chrome/Brave pin, leave, unpin, Escape,
   pause/resume, Stop while pinned/paused, navigation clearing, keyboard/link
   access and enlarged-panel layout. Record actual results and any unavailable
   checks. Outline toggling waits for a safe SCF-100 outline implementation.
2. Prepare SCF-105 player matrix with exact browser/build, local fixture, permitted
   Ghent player, seek/play/pause/fullscreen, tab switch and unsupported iframe
   cases. It remains unfinished until its dependencies and actual player results
   exist; no universal support claim or second-VOD inspection.
3. Return to SCF-100 capture-safe outlines and SCF-088 verified development truth.
   Do not solve overlay contamination by weakening page-message/origin boundaries.
   A material capture/outline architecture change needs owner discussion; develop
   the concrete proposal before implementation. No training is justified yet.


## Final native continuation — 2026-10-23

The owner confirmed leaving Chrome/Brave untouched after the automation reported
focus changes. Final installed build is `browser-extension-controls-footer-20261023`.
Native results supersede the pending core-control observations above:

| Check | Chrome | Brave |
| --- | --- | --- |
| Real-model card details | Ugin’s Labyrinth displayed | Ugin’s Labyrinth displayed |
| Pin and explicitly non-live reference | Passed | Passed |
| Pointer exit while pinned | Earlier native reference hold passed | Passed on final build |
| Unpin clears old reference | Passed | Automated only in this final pass |
| Recognition pause/resume | Passed through visible fixed footer | Passed |
| Escape dismisses, focuses Stop | Passed | Passed |
| Long details keep Stop visible | Screenshot inspected, passed | Same final CSS loaded; no separate zoom screenshot |
| Enlarged page | 110%, 125%, 150%; capture remapped, footer visible; restored 100% | Not rerun |
| Playback recovers waiting geometry | Actual waiting → Play → card details | Not forced |
| Stop/navigation clears capture | Footer Stop passed | Navigation while pinned cleared both |

Chrome native extension Inspect views after Stop listed service worker and panel,
with no offscreen document. This supports actual capture/inference disposal; no
long-session memory claim. Both private video tabs were closed and the QA server
on 127.0.0.1:8891 was stopped. Other tabs and the owner labeler were preserved.
Installed package's 43 file seals and unchanged permissions/host grants verified.
Evidence includes chrome-zoom150.txt, chrome-escape-resume.txt,
chrome-final-stopped.txt, brave-pinned.txt, brave-resume-escape.txt and
brave-navigation-cleared.txt in the external QA folder. Native AX element IDs
occasionally expired during a live update; refreshing the tree before retry fixed
the automation issue. No failed click is counted as a pass. Early keyboard zoom
attempts had no observable effect; the browser's own menu established actual zoom.

SCF-102 remains open for its remaining outline-control dependency and full
assistive-technology/keyboard-link assessment; the implemented pin/pause/dismiss
slice is functional. No VoiceOver or complete browser accessibility claim.
[Next player-check preparation](player-checks.md) records the exact remaining
website cells without inflating local evidence into site support.
