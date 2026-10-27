# Scryframe local capture foundation

## Current status — 2026-10-27

Private recognition 1.0.0 is verified and installed in Chrome/Brave on macOS.
It bundles the pinned original models and Modern/Standard/Pioneer banks, shows
full Scryfall previews and direct-source-only outlines, with deliberate hover,
pin, pause and Stop. False outlines/overlap misses and intermittent recognition
remain documented limitations. [Delivery and evidence](../../docs/planning/scryframe/v10-private-closure-20261027.md).

The normal `npm run build` intentionally produces a model-free capture proof;
`build-private.mjs --formats` assembles the recognition build from verified external
inputs. Neither command downloads artwork or grants public distribution rights.
No Firefox/Safari production build, Windows native verification or store publication
is claimed. Sections below retain implementation history; current status is above.


The MV3 capture/geometry proof works on the owned local fixture in Chrome and
Brave. The private external build now connects captured video to local detection,
recognition and safe card details. It is experimental and uncalibrated; the normal
`dist` remains model-free. See [live delivery](../../docs/planning/scryframe/live-recognition-20261022.md).
See [runtime delivery](../../docs/planning/scryframe/runtime-delivery-20261022.md).
See the [current completion record](../../docs/planning/scryframe/technical-completion-20261022.md)
for tested versions, repaired races, actual checks and explicit limits.

```bash
npm --prefix apps/scryframe-extension ci --ignore-scripts
npm --prefix apps/scryframe-extension test
```

Dependencies are pinned: ORT Web 1.29.0 is used by the private runtime build;
esbuild 0.28.2 bundles the selected external upstream sources. No Python ML
dependency is added to the workspace. Load ignored
`apps/scryframe-extension/dist` as an unpacked extension through browser controls.
No upstream key/ID, artwork, model or bank is bundled in that normal build.

The manifest and toolbar use the owner-approved five-dot icon at 16/32/48/128 px.
Asset provenance and resize commands are in [icons/README.md](static/icons/README.md).
After rebuilding, reload the unpacked extension to refresh its browser icon.
The browser-owned side-panel header uses that logo and the name Scryframe; the
extension content does not repeat the branding. Restricted browser pages leave the
toolbar badge clear with an explanatory hover title; genuine capture/cleanup
failures use `!`. The panel uses compact controls and an image-first preview.
Experimental/privacy information stays in the installation documentation and
extension description; no model/backend diagnostics or duplicated card-text block
appears in the viewing interface.

1. Serve the [owned video fixture](../../scripts/scryframe/capture_fixture/README.md).
2. Click Scryframe on its HTTP(S) tab. A browser-owned side panel opens; capture
   starts with one video track and zero audio tracks. The normal build has no
   recognition artifacts; the private build recognizes with unchanged thresholds.
3. Move over the top-frame video; the toolbar title reports mapped coordinates.
   Preview UI stays outside the captured tab and never blocks the table.
4. Stop using the panel button, close the panel, or click the toolbar action again.
   Navigation, tab closure and stream ending also clean up. Changing tabs pauses
   hover while capture remains live; returning requires refreshed geometry.

`activeTab` and `scripting` provide temporary isolated top-frame geometry access;
`tabCapture` and `offscreen` own the transient video stream; `sidePanel` provides
browser-owned preview UI. No storage, permanent hosts, native messaging, page-world
bridge, external messages, audio or frame persistence exist.
The normal-build CSP blocks network connections. The private-build CSP permits
self-origin assets/bundled WASM and automatic accepted-card image bytes from
`https://cards.scryfall.io`. No remote executable code is permitted. Content cannot choose URLs,
start capture or read pixels. Panel messages expose bounded validated card metadata/state and Stop, never pixels.

The declared minimum Chrome version is **142** for the panel-close event, not a
claim that every version since 142 was tested. Actual native checks used Chrome
154.0.8037.100 and Brave 1.97.59 / Chromium 155.0.8059.85 on macOS 26.7.1.
Unavailable denial/revocation/device-failure controls are N/A native tests, never
passes; automated rejection/track-end/timeout tests remain mandatory.

The service worker authorizes activation; the offscreen document consumes the
stream and a one-frame TrackProcessor clone. Every VideoFrame closes. Size is
bounded to 8192 per axis and 16,777,216 pixels. Missing APIs or timeouts fail closed.
Geometry binds actual frame dimensions/timestamps to the current document/session,
sequence and geometry generation. Session binding remeasures after side-panel
resize, avoiding the reproduced initial Chrome dimension mismatch.

Supported geometry: untransformed, borderless/unpadded top-frame video, centered
contain/cover and aspect-preserving fill. Letterbox bars, unsupported transforms,
aspect mismatches and inaccessible iframe interiors abstain. Same/cross-origin
embedded hover is explicitly unsupported. No broad-host workaround is requested.
The private route rejects results older than two seconds and binds them to current
session/document/geometry/pointer state. This does not establish all-site support.

The old Alt+Shift+O page-overlay probe/session-long selection lock was removed.
No page overlay is drawn now. Future detection outlines still need a capture-safe
rendering policy under SCF-100; the panel alone does not prove outlines safe.

[Browser proof runbook](../../docs/runbooks/scryframe/browser-proof.md) and
[historical validation](../../docs/planning/scryframe/validation.md) retain earlier
zoom/fullscreen/iframe/worker recovery evidence. Node mocks verify logic and
boundaries; native browser observations establish actual API behavior.

## Overlap-selection guard

`src/hover-selection.ts` is a pure Scryframe guard around an upstream hover choice.
Pass the indices of **all raw face proposals containing the pointer**, before
recognition filtering/recognition-dependent NMS, plus the upstream selected index.
A single matching hit preserves that selection; multiple distinct hits return
`ambiguous` with candidate indices and no automatic selection. It does not accept
an identity, choose by similarity/area, merge repeated-card instances or recover
occlusion order. Recognition acceptance and session freshness remain separate gates.

The compiled guard actually ran on real-model diagnostic output: both reproduced
wrong-neighbor popups were withheld, while the two correct stack selections stayed.
On a separate 106-point development cohort it also withheld one correct Sacred
Foundry preview and one prediction with unknown truth. Duplicate/false detector
boxes can over-abstain; detector NMS/misses can hide ambiguities. These tradeoffs
require further work, not a claim of solved automatic stack boundaries.

Its immediate consumer is the private recorded-model diagnostic described in the
[tabletop runbook](../../docs/runbooks/scryframe/tabletop-pilot.md#overlap-selection-safeguard--2026-10-22).
The normal capture proof does **not** run ML. The private build now applies this
guard to live frame analysis. Multiple raw face hits abstain; no automatic stack
order or manual instance-choice UI is supplied. Full SCF-100/137 remains unfinished.

## Private model initialization

```bash
cd apps/scryframe-extension
npm ci --ignore-scripts
npm test
node build-private.mjs \
  /Users/yureeh/scryframe-research/cardvision \
  /Users/yureeh/scryframe-research/browser-live-inputs-20261022 \
  /Users/yureeh/scryframe-research/NEW-private-extension-directory
```

The upstream checkout must be clean at the audited commit. Output must be a new
external directory; existing output is refused. Load that directory as unpacked.
The panel reports loading/ready/failure and actual backends; Stop/close disposes
models. Private artifacts and notices stay outside Git and are not approved for
publication. Normal CI runs the owned tiny ONNX graph without real models or art.
The seven hashed inputs now include `card-details.json`; the live delivery record
specifies its schema, source provenance and regeneration recipe. The six original
release artifacts/models/bank are unchanged. Pinning is implemented. Full outlines, calibration
and general website validation remain open.


## Preview controls continuation

The private build adds session-only pin/unpin, Escape/dismiss and recognition
pause/resume. Pinning preserves a labeled reference, never live geometry. Manual
recognition pause leaves tab capture running and says so; Stop terminates capture
and clears both pinned and live state. These preferences are not stored or sent
to a server. The full image scrolls independently of one compact header row: pin, pause/resume,
Stop, close. Buttons have native title tooltips and accessible labels. Close waits
for confirmed Stop before closing the browser-owned panel. Its outer browser header
cannot be removed; the private extension is now named simply Scryframe.
See [implementation, checks and remaining native work](../../docs/planning/scryframe/controls-lifecycle-20261023.md).

See [image-first UI and Twitch geometry correction](../../docs/planning/scryframe/image-first-20261023.md) for the current interface, automatic image policy and verification limits.

If an old gray S icon remains, check for the obsolete capture-only extension as
well as the private recognition build. The prototypes have different extension
IDs; disable the obsolete prototype rather than treating it as an icon-cache fix
for the current build. Reload and pin only the intended installation.


## Direct video increment A — 2026-10-23

The private build first attempts a background-injected `ISOLATED` video read in
the current bound document. Content messages remain geometry-only. Bounded PNGs
feed the same offscreen document, inference worker, original models/64-bank and
acceptance thresholds. A tainted/unreadable source latches tab-capture fallback
for that session/document/geometry; no outlines are drawn in this increment.

One frame at a time, at most two acquisitions per second, 1920×1080 proportional
limit, 8 MiB image/12 MiB message bounds, header/decoded dimensions checked, and
two-second capture-age expiry. The tab stream remains live for geometry and
fallback; direct capture is not yet a measured resource optimization.
See [actual delivery and native checks](../../docs/planning/scryframe/direct-video-runtime-20261023.md).


## Direct-source outlines — initial SCF-100 increment

The private worker now returns bounded normalized face boxes alongside recognition.
A compact header toggle controls a noninteractive, fresh page outline layer,
including Unknown faces. The layer is rendered only for direct video pixels.
After any exposed outlines, losing direct access pauses recognition and requires
a new activation; tab pixels cannot silently include extension decorations.
A session latch in offscreen also covers service-worker state loss.

Actual initial Chrome evidence, precise limits and outstanding Brave/geometry/
continuity/stack checks are in [the delivery record](../../docs/planning/scryframe/outlines-runtime-20261023.md).
This is not full SCF-100 acceptance, full-card recall or automatic stacking order.


A failed panel status read now clears the prediction while preserving Stop for a
previously known session; valid status restores the controls. Initial connection
failure still uses the toolbar. Native outline geometry cases and remaining
limitations are recorded in [the geometry follow-up](../../docs/planning/scryframe/outlines-geometry-20261023.md).
