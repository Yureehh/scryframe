# Image-first preview and player geometry — 2026-10-23

## Delivered interface

The owner requested an image-first interface. Full Scryfall art loads automatically
for each accepted preview; the Scryfall link sits beneath it. The repeated Oracle,
mana/type text block, visible capture/local-device slogans, runtime diagnostics,
large footer buttons and repeated privacy copy were removed. The approved logo
remains. Pin/unpin, dismiss, pause/resume and Stop are compact labeled icon buttons;
keyboard focus remains visible. Escape closes About first, then dismisses a preview.
Pinned/expired reading holds retain a small reference label so they cannot appear live.

About retains the experimental/uncalibrated warning and explains automatic image
networking and that Pause keeps capture running. Accessible status text remains
hidden visually. Failure/loading/unsupported states still communicate actionable
problems. The historical click-to-load policy is superseded by the owner's explicit
request; card art is never replaced with invented text. An unavailable image shows
an error/retry and Scryfall link instead. No public-release approval is implied.

Image requests retain the existing exact HTTPS Scryfall origin/path checks,
no credentials/referrer/redirect/cache, 15-second deadline, 3 MiB streamed limit,
image-format/dimension checks, request cancellation and Blob URL revocation.
Repeated reports of the same card do not re-fetch it. Invalid geometry cannot
initiate an image request; a late response cannot restore a stopped preview.

## Actual checks

- Strict TypeScript, build and extension tests: **125 passed**, zero failures.
  Log: `/tmp/scryframe-image-first-tests.log`.
- Locked uv sync, Ruff lint/format, strict mypy and full workspace tests passed:
  **432 passed, 10 skipped**, 322.53 seconds. Log: `/tmp/scryframe-image-root.log`.
- Native Chrome automatically displayed the full Ugin’s Labyrinth image with its
  printed credits on the retained Ghent local-video fixture. Compact pin worked;
  keyboard traversal reached unpin, dismiss and the Scryfall link. This uses an
  existing scripted pointer and is not an accuracy measurement or human-hover test.
- Native Twitch capture on permissioned Ghent development VOD 2897999610 started,
  but initially rejected hover geometry. Read-only DevTools inspection found its
  persistent-player ancestor has `transform: scale(1)`, computed as
  `matrix(1, 0, 0, 1, 0, 0)`. The old guard rejected every non-none transform.
  The minimal correction accepts this identity only; actual scale, translation,
  rotation and other transforms remain rejected. Regression tests cover identity,
  translation, scale and rotation. Native Twitch then reported mapped video/capture
  coordinates and processing state without the unsupported-geometry result.
  This is a geometry correction, not proof of recognized-card accuracy on Twitch.
- Final private package reload completed in Chrome and Brave. A complete native
  Brave image/control replay was not completed: the foreground returned to an
  unrelated owner tab during navigation, so testing stopped rather than operating
  its controls. Earlier Brave core-control evidence remains historical evidence.
- The older Chrome capture-only action was briefly activated instead of the private
  action; it was stopped before starting the intended build. Both were stopped
  after the check. No audio, frame saving or uploads were introduced.
- An initial edit command used repository-relative paths from the extension cwd
  and failed with FileNotFoundError before editing. Retried with cwd-relative paths.
- Code review: skipped (ce-code-review unavailable). Focused local review found and
  repaired the invalid-geometry automatic-fetch race; it is regression-tested.

Current private output: `/Users/yureeh/scryframe-research/browser-extension-image-twitch-20261023`,
installed at the existing `browser-extension-runtime-20261022` path. Inputs remain
release `ebf9277e1a5194ee`, 64 references, unchanged models/bank/thresholds and upstream
pin. Normal build remains model-free. No new footage/reference acquisition,
training, permissions, remote code, staging, commit or publication.

## Remaining active stories

- **SCF-088:** unchanged decision evidence still has seven verified readable
  physical targets, 34 physical unknown-truth targets, 12 displayed unknown-truth
  predictions and one development recording group. Video-time false-tooltip rate
  is unavailable. This cannot support defensible threshold calibration. Obtain
  additional independently verified development truth before changing thresholds;
  keep the second reserved recording unopened.
- **SCF-100:** live inference and this geometry repair are delivered. Safe outlines
  and general stack-boundary recovery remain open. Chrome Element Capture excludes
  occluding sibling overlays, but its documented self-capture requirement and
  rejection with cloned tracks do not match our offscreen other-tab capture with
  cloned processing tracks. This incompatibility is an inference from the current
  implementation and [Chrome's documentation](https://developer.chrome.com/docs/web-platform/element-capture).
  It cannot justify enabling contaminating overlays or silently replacing capture.
- **SCF-102:** stable previews, pinning, dismissal, compact controls and keyboard
  navigation exist. Formal assistive-technology assessment, final Brave image-first
  replay and controls for future safe outlines remain unfinished. Do not mark the
  entire story Done based on this visual increment.

Board states remain unchanged. Owner annotations are preserved; no reserved pixels
were inspected. Downloaded artwork cleanup policy remains in force; runtime images
are transient and revoked on replacement/Stop.

## Owner follow-up: one toolbar

The owner removed About and requested one toolbar. Pin is first, followed by
pause/resume, Stop and close. Each has a native title tooltip and an accessible
label; the pause tooltip explicitly says capture stays on. Pin still holds the
single displayed card, including while its header button is focused. Escape can
still dismiss a card without ending capture. The X now applies to the entire
companion: it first requires confirmed Stop, then calls the existing sidePanel
API for the current browser window. Failed Stop leaves the panel open; failed
browser close leaves a retryable instruction. No new permission or message type.

The outer bar is browser-owned and cannot be hidden through the extension DOM.
Renaming the private manifest to Scryframe removes the private-model-preview suffix;
the internal layout has no second control row or information button. Experimental,
network and pause semantics remain in install/privacy documentation and the
extension description. Public distribution remains unapproved.

Verification: **127 extension tests passed**, strict TypeScript/build passed.
New regressions cover ordered controls, stop-before-close, failed Stop/close and
retaining a reference while focusing the moved pin button. An obsolete About
expectation failed on the first run and was replaced with the requested contract.
Native Chrome displayed full Ugin’s Labyrinth art and its link with one header row;
pin, pause and close were exercised. Close removed the panel and the toolbar
reported stopped. The fixture reuses the retained Ghent development frame and
scripted pointer, not independent recognition evidence. Brave reload was attempted
but its displayed details retained the old title; the final native Brave replay
is not claimed complete. Source output is
`/Users/yureeh/scryframe-research/browser-extension-single-toolbar-final-20261023`,
installed at the existing private runtime directory. No model/bank/threshold changes.

A packaging-description edit initially used the wrong cwd-relative path and failed
before editing; it was corrected and a fresh immutable output was built.
Log: `/tmp/scryframe-toolbar-tests.log`. Existing story states and remaining gates are unchanged.

Locked sync, Ruff lint/format and strict mypy passed. Full workspace pytest returned
**431 passed, 10 skipped, 1 failed**, 577.86 seconds. The unchanged Pokémon test
`test_evaluation_uses_saved_actor_and_resumes_pending` returned `budget_exhausted`
instead of `completed` on its resumed training run (test_training_runner.py:416).
It has a wall-clock budget; stderr reports an active collector being terminated.
No Pokémon source or deadline was changed. The unchanged single-test retry **passed in 37.58 seconds**
(`/tmp/scryframe-toolbar-retry.log`). This supports a timing-sensitive failure;
the original full run is still not described as passing.
Log: `/tmp/scryframe-toolbar-root.log`.

## Single branding and obsolete-icon diagnosis

The browser-owned header has no hide/blank-title option in the current Chrome
[sidePanel API](https://developer.chrome.com/docs/extensions/reference/api/sidePanel)
or [Chromium schema](https://chromium.googlesource.com/chromium/src/+/main/chrome/common/extensions/api/side_panel.idl).
It supplies the extension identity; omitting icons yields a placeholder. Instead
we removed the inner logo/title, shrank the controls-only header and retained the
single browser-owned Scryframe title. No blank-name/transparent-icon workaround,
browser UI modification or switch to a contaminating webpage overlay.

The gray S came from an obsolete separate capture-proof installation:
`pcfnecpoicnepnnbmddjkaljpmjjfdkl`, loaded from the normal workspace dist. This was
installed alongside private recognition `annaojgggfkammmiekkklffpjkgjnadi` in both
Chrome and Brave. Both old installations were stopped and disabled, with files
preserved. The current private build was reloaded; Brave's previously unpinned
recognition action was pinned. Its old loaded manifest title refreshed after
keyboard activation of Reload. This supersedes the prior unverified-Brave-refresh
note. No permission was added and no browser restart/profile/cache deletion used.

Final source generation: `browser-extension-single-brand-20261023`, installed in
the existing private runtime folder. **127 extension tests passed**, TypeScript and
build passed; `git diff --check` passed. Only UI markup/style and its matching test
changed in this increment; root Python checks were not repeated. The previous
full root run and successful isolated timeout retry remain recorded above.

Native Chrome shows one brand header, the compact controls, automatic full Ugin's
Labyrinth image and Scryfall link. Native Brave, verified against the correct private
extension ID, displayed the same full card. Pin toggled to Unpin/Pinned reference;
Tab reached Pause, Space changed it to Resume with capture-still-on status; Tab
through Stop/close reached the Scryfall link; Escape dismissed the preview and
focused Stop; Stop-and-close removed the panel and toolbar reported stopped.
The earlier Brave probe opened the wrong legacy capture-proof action; it was
stopped before disabling that duplicate and rerunning the correct build. Two
native actions were interrupted by window-change protection; latest state was
re-read before continuing. No unrelated page controls were operated.

The owner explicitly approved moving future outline visibility controls into
SCF-100. This removes that dependency from SCF-102 without dropping the feature.
See [the closure plan](closure-plan-20261023.md). Native VoiceOver speech validation
is separately pending; AX names/roles/focus evidence is not a claim of that test.

### VoiceOver check and accepted SCF-102 closure

The owner authorized a brief native VoiceOver check and subsequently confirmed:
“Yes, the announcement was clear” when asked whether Unpin card/its state was
announced meaningfully. Native System Settings showed VoiceOver off before the
check, on during it, and off again afterward. The pin control was exercised.
Automation could not retrieve spoken/caption output; the audible result is
owner-confirmed evidence, not a tool speech transcript. The attempted modifier
name `control` was rejected; the supported `ctrl` spelling was used. Direct
VoiceOver app observation timed out. VoiceOver Utility preferences were inspected
but unchanged; caption display was already enabled. Capture was stopped/closed.
On resumption the prior QA-server command session no longer existed; no owner
labeler process was stopped. No full assistive-technology/browser certification.

Under the owner's earlier conditional instruction to close fully verified work,
SCF-102 is now Done for its private controls scope. The separately approved move
of future outline visibility controls into SCF-100 preserves that unfinished work.
SCF-088 and SCF-100 remain In Progress; no thresholds or research truth changed.
