# Safe-outline source proof and proposed next increment

SCF-100 feasibility evidence, 2026-10-23. No installed extension behavior changed.

## Initial page-only result

An owned synthetic MP4 shows two overlapping rectangles. A magenta DOM outline is
rendered over it. Copying the paused video source into a canvas before and after
rendering the outline produces identical complete RGBA buffers. The source copy
does not contain the DOM outline. A second loopback origin serves the same video
without CORS permission; canvas pixel access correctly throws `SecurityError`.

Executed in the Codex in-app browser, **not** the Chrome/Brave extension. No
tab-capture exclusion, commercial-player compatibility, performance improvement or
safe production transport is established. The current tab-capture path still sees
page overlays, so this proof does not authorize enabling outlines there.

The first proof used a fixed expected color at a compressed video edge and failed
because decoded chroma differed beyond its tolerance. Its receipt is retained. The
corrected proof compares the entire paused-source buffer before/after the overlay;
it does not relax the assertion to accept contamination.

Private artifacts: `/Users/yureeh/scryframe-research/outline-source-proof-20261023/`:
`fixture.mp4`, `index.html`, `serve.py`, `attempt-1.json`, `result.json`, `proof.jpg`.
The temporary tab and both loopback fixture servers were closed. No Magic artwork,
permissions, extension pixel bridge or remote requests were involved.

## Recommended bounded extension proof — requires owner architecture decision

Bring forward a limited part of SCF-114 solely to evaluate outline isolation for
SCF-100. It remains an experiment, not an unconditional second production capture
path or a waiver of SCF-114's comparative performance requirements.

1. Use owned same-origin/cross-origin video fixtures in Chrome and Brave. Preserve
   the installed build; create a separate private proof generation.
2. Read an accessible HTML5 video's pixels in an isolated content script after
   explicit activation. Send only bounded, validated frame data to extension-owned
   inference contexts, binding every result to tab, document, session and geometry.
   No page `postMessage` bridge, page-provided destination, remote executable code,
   broader host grants, audio, persistence or uploads. Specify/test transport limits
   before accepting frames; reject stale, oversized and unexpected-sender inputs.
3. Prove source frames exclude the outline and geometry still identifies the same
   exposed surface through resize/zoom. Keep overlap ambiguity conservative.
4. Compare source-read/transport cost and memory with current capture on the same
   fixture. Do not promote a transport that causes unbounded queues or stale UI.
5. On taint, DRM, inaccessible iframe/player or geometry failure, stop the direct
   path cleanly and retain existing supported tab-capture recognition **without
   page outlines**. Do not bypass cross-origin controls or claim universal outlines.
6. Review the security/lifecycle and actual Chrome/Brave evidence before deciding
   production integration or enabling an outline visibility control.

This changes a deliberate boundary: the current scoped instructions say
“isolated top-frame content scripts report bounded geometry only.” They also
forbid a page-world privileged pixel bridge; that prohibition remains. The new
isolated extension-only pixel path therefore needs owner approval before code
changes. The fallback's lack of outlines must remain truthful in UX; no timed
hide/show trick is proposed for tab capture.

Approval would cover this bounded proof and its necessary focused tests, not
production deployment, broad permission changes or source-data publication.

Owner explicitly approved this bounded extension proof on 2026-10-23. Its source
and outputs must remain separate from the installed recognition build; broader
production integration remains subject to the measured result and review.

## Extension proof actually implemented and exercised

Source is separate under `apps/scryframe-extension/proofs/direct-video/`; normal
extension builds do not include it. A fresh external build uses only `activeTab`
and `scripting`, with self-only scripts and no worker network access. It runs only
on the exact owned loopback fixture URL after an action click. No live-site capture
or production content-script change is included.

The worker binds the activated tab and exact top-frame document before injecting
the self-contained isolated proof. Messages require the extension sender, tab,
document, origin, session and next sequence, with no extra fields. A single frame
may decode at a time. PNG transport is limited to 65,536 decoded bytes and 320×180
pixels; PNG header dimensions are checked before browser decoding, then decoded
dimensions checked again. The worker hashes all decoded RGBA pixels, compares
before/after-outline frames and closes the bitmaps. Navigation/closure/replacement
invalidates the session. No page message bridge or persisted frame is introduced.

| Native browser check | Same decoded source pixels before/after outline | Cross-origin pixel access blocked |
| --- | --- | --- |
| Chrome | Passed | Passed |
| Brave | Passed | Passed |

Installed application metadata at execution: Chrome 154.0.8037.100 and Brave
155.1.97.59. Running engine versions were not separately queried. Native receipts
are `chrome-result.json` / `brave-result.json` and screenshots in the external proof
build. First/second source encode + transport + decode durations were Chrome
75.3/6.3 ms and Brave 84.4/7.6 ms. These are two tiny paused-fixture transmissions
per browser under concurrent workspace tests, **not** a throughput benchmark,
general hover latency or evidence of improvement over tab capture.

Brave's first fixture load hit the bounded media deadline while its tab was not
left active. Reloading the owned fixture in the foreground completed the page and
extension checks. Its extension-popup AX control was also unstable; the proof was
temporarily pinned through its own settings, then unpinned afterward. A user tab
switch interrupted testing; interaction stopped until the owner confirmed Brave
could be left untouched. No proof was run on the unrelated user page.

Both temporary proof installations are now **disabled and unpinned**, with no
active views. The owned fixture/result tabs and both loopback servers were closed.
The installed recognizer and old disabled capture-proof installation were preserved.

Strict proof compilation passed. The two new trust-boundary tests cover wrong
sender/tab/document/origin, stale token, out-of-order/replayed/concurrent frames,
extra fields, malformed/oversized PNGs and hostile dimensions. All 129 extension
tests passed. The initial test loader assumed a TypeScript API unavailable in the
installed version; it now uses the actual compiler in an exclusively created
temporary output, and cleans that directory. Root locked sync, Ruff check/format,
mypy and pytest passed: 433 passed, ten skipped.

This completes the bounded source-isolation/validated-transport slice. **SCF-100
remains unfinished**: actual inference integration, general-player eligibility,
geometry/zoom/fullscreen surface selection, matched tab/direct performance/memory,
runtime fallback/cleanup and safe outline transport/rendering still require their
own verified increment. SCF-114's full optimization story is not accepted or closed.
