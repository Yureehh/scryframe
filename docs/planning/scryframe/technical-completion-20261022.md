# Scryframe technical completion — 2026-10-22

This supersedes the earlier same-day [status audit](status-audit-20261022.md),
which remains a historical snapshot. The [board](kanban.md) alone owns current state.
The owner explicitly requested verification/closure of the review queue and the four
active technical stories, fixing concrete gaps before experimental browser models.
Closure below uses that conditional acceptance; it does not approve publication.

## Capture and preview

The former page-overlay shortcut and session-long safety latch were removed. A
browser-owned side panel keeps the table unobstructed and places preview content
outside the captured tab. No page overlay is drawn by this build. This is the
chosen preview boundary, not a claim that future in-page detection outlines are
capture-safe. Their contamination handling remains part of SCF-100.

A compact panel shows local capture state, an explicit notice that recognition is
not connected yet, a Stop control and collapsed diagnostics. It contains no fake
card prediction, settings maze, remote content or privileged page bridge. Closing
it stops capture. Toolbar Stop still works if the panel API fails. The additional
`sidePanel` permission opens browser-owned UI; it grants no website or filesystem
access. The declared minimum is Chrome 142 for `sidePanel.onClosed`; feature checks
reject unsupported implementations. This is an API requirement, not a tested-floor
claim. See [official sidePanel documentation](https://developer.chrome.com/docs/extensions/reference/api/sidePanel).

Native local-fixture checks used Chrome 154.0.8037.100 and Brave 1.97.59 /
Chromium 155.0.8059.85 on arm64 macOS 26.7.1. Both opened the panel, captured one
video / zero audio tracks, showed geometry ready and stopped sharing when the
panel closed. Chrome Stop, close, restart and Stop again were observed. Brave
also mapped the known red fixture point to video (80,160), capture (124,480).
Latest capture dimensions: Chrome 1084×794, Brave 1011×848, excluding browser UI.
Earlier zoom/fullscreen/iframe/worker-recovery evidence remains in validation.md;
it was not silently rerun by these narrower panel checks.

Chrome reproduced a real opening-transition bug: the stream started at 1453×802
while the panel reduced the viewport to 1084×794, leaving hover geometry unavailable.
The content script now remeasures on session binding; the native recheck reached
1084×794 with geometry ready. Unsupported geometry still abstains.

Independent review found two more lifecycle races, both reproduced before repair:
old same-window tab-panel close events could stop a newer tab, and closing during
pending startup waited for its media reply/15-second timeout. Exact panel path,
optional tab ID, window and session checks now scope closure; matching startup is
cancelled immediately. UI regression tests also reproduce and prevent a delayed
pre-Stop status response from restoring an obsolete On state. Failed Stop keeps
an actionable error instead of silently clearing it.

## Activation/lifecycle disposition

Capture activation means obtaining a transient video-only tab stream after an
explicit toolbar gesture, consuming it in the extension offscreen document and
showing truthful state. It is not a model feature or a grant of general PC access.

SCF-067/072/074 native denial/revocation/device-failure cells are **not applicable
on the tested exposed browser flows**, not passes. The old request to keep trying
unavailable native controls is retired for this bounded proof. Automated rejection,
track-end, timeout, cleanup-failure and stale-session tests remain regression gates.
A newly available browser control or a real bug should reopen a specific test;
these unavailable controls do not indefinitely block local model integration.
Navigation, tab closure, inactive-tab pause/return, worker recovery and explicit
Stop have actual earlier evidence; panel close/startup now add focused coverage.
No DRM bypass, universal website support or independent hardware-failure test is claimed.

## Reviewed deliveries

The private review receipt is
`/Users/yureeh/scryframe-research/pending-review-verification-20261022-4bf5e7a0.json`
(SHA-256 `dedc28e650c03a4f11706c00c446dc96b14f29fa4dcf8aa2a2ffa7d59b562b8e`).

| Story | Verified bounded completion | Explicit remaining product limitation |
| --- | --- | --- |
| SCF-061 | 90 unique linked story records, valid dependency targets, acyclic board | A backlog is not implementation |
| SCF-012 | Actual strict pinned consumer, 124,257 entries / 21,692 identities; malformed/root/chain controls | Not browser recognition |
| SCF-136 | Historical EN/JA full128 metadata export reproduced byte-for-byte | Active references English-only; no Japanese artwork/support claim |
| SCF-085 | Four released model assets and four notices match hashes | Inference ONNX, no trainable checkpoint or publication approval |
| SCF-080 | Original attestations plus retained-frame addendum, 15 Ghent frames checked | Private retention/annotation only; no inferred training/distribution rights |
| SCF-079 | 64 finite normalized 128D bank rows; earlier 60/62 unchanged | Small diagnostic bank, not the future ~500-card target |
| SCF-081 | Completed bounded exploratory Ghent curation and source metadata | One exposed group; representative multi-event release corpus remains future work |
| SCF-138 | Five fixture assets / two evidence images match; nine state tests pass | Supplied fictional detections, not automatic recognition |
| SCF-077 | Full decoder validation, dimension/pixel/format limits and safe failure cleanup | Only approved minor image batches; no mass acquisition |
| SCF-082 | Frozen reviewed point/quad/exposed-surface bundle; import/export roundtrips | Many identities explicitly unknown; not exhaustive boundary truth |
| SCF-084 | Group-aware outcome/slice/localization/resource tools exercised with fixtures | Single-group uncertainty unavailable correctly; final split uncreated |
| SCF-086 | Unchanged models rerun three times with identical 106-point outcomes | Exploratory transfer, not 95% accuracy or final test |
| SCF-040 | Aggregate synthetic capture/geometry/security proof, with scoped unsupported cases | No live browser inference or all-website promise |

The historical SCF-071 partial implementation is superseded by the side-panel
boundary. **No currently Done story is knowingly missing its bounded technical
scope after these repairs.** Broader product requirements in the right column
remain separate work, not secretly passing results. Older partial-status notes
remain dated historical evidence and are superseded by this record.

## Development route and research honesty

The owner asked to avoid excessive testing before integration. SCF-084 tooling and
SCF-086 execution therefore use the explicitly frozen development-only cohort,
with SCF-082 as their annotation prerequisite. SCF-083 is still required before
training/final evaluation and remains unimplemented; it is not a dependency waiver
for release claims. This explicit route separates an executable technical tool
from independent train/dev/test certification instead of leaving both indefinitely
open or falsely creating a final test. Full criteria freezing/calibration in
SCF-088 still precedes final-test access.

See [evaluation completion](evaluation-completion-20261022.md) for exact source
manifests, three CPU runs, outcome slices and recovered validation failure. Of 19
displayed identities, six are verified correct, one is verified wrong on a nonface,
and twelve have unknown truth. All six clear outlined face targets were detected
in the tiny polygon diagnostic; this is not whole-table recall. No overall precision
is inferred. Current artwork originals/derived reference crops were deleted after
verified work; provenance and private embeddings remain.

## Security boundary and checks

No permanent hosts, external messaging entry, page-world bridge, remote scripts,
network connections, nativeMessaging, history/cookie access, audio, frame storage or
upload are present. The CSP allows only bundled scripts/styles and local media;
`connect-src 'none'` blocks extension network requests. Content messages are bounded
geometry only, with exact frame/document/session/sequence checks. Panel messages
are exact-origin read/status or session-bound Stop; they cannot choose URLs, start
capture, read pixels or execute commands. Third-party metadata is not rendered as
HTML. No software can be honestly described as cybersecurity-proof; new runtime
or network capabilities require their own focused boundary checks.

Actual verification:

- Locked workspace sync passed; Ruff check/format passed (247 formatted files);
  strict mypy passed (113 sources).
- Root pytest: **425 passed, 10 skipped**. The skips are actual image-decoder tests
  because Pillow is intentionally absent from the lightweight workspace.
- Those decoder tests ran in the isolated research interpreter: **23 passed**,
  including truncated images and decompression/size limits.
- Strict TypeScript build and extension tests: **75 passed** after the new race fixes.
  Native start/close observations preceded the last tab/path/startup/UI race guards;
  those guards have red/green automated evidence. A final native reload attempt was
  interrupted by an owner browser change; capture was confirmed off, not assumed
  to pass a repeat. The test-only port 8890 server was stopped; owner labeler retained.
- Pinned grouped-statistics/hover fixtures: 30 passed; accounting fixtures: 5 passed.
- Initial regression failures were reproduced, fixed and rerun. A first panel test
  run hung waiting for the old unvalidated Stop path; it was interrupted, bounded
  with a test timeout, and the fixed UI passes both tests.

No commit/push, public build, training, artwork download or second-recording access
was performed in this technical completion increment. Private release-manifest
preparation and byte-identical rebuild are recorded in [SCF-099 preparation](browser-runtime-next.md); it is not browser runtime delivery.

## Next bounded work

SCF-099: reuse the pinned upstream browser loader, first with the private coherent
64-row set; verify local artifact hashes/contracts, once-per-session initialization,
WASM operation/fallback and disposal before connecting hover. Keep executable
JS/WASM bundled and private artifacts outside Git. This is the immediate path to
real browser models, not another general framework. SCF-100 then connects fresh
captured player frames and the all-raw-hit overlap guard; ambiguous stacks abstain.

Automatic geometric front-surface recovery is still an offline feasibility probe
using known candidates. Browser inference/candidate selection do not exist yet, and
13 reviewed regions do not calibrate automatic acceptance. It must not silently
become a confident live prediction. Start with the verified baseline/ambiguity
safeguard; only promote geometry after runtime parity and false-match checks.
