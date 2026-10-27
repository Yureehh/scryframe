# Chromium MV3 design and desktop portability gates

Design dated 2026-10-20; capture/preview boundary updated 2026-10-22.
The browser-owned side panel supersedes the old page-preview/latch design; see
[verified completion](technical-completion-20261022.md).

Original design context: The first SCF-067/068 capture/hover code now builds and
has unit coverage and actual Chrome local-fixture capture/hover evidence. Wider
browser/site compatibility remains unverified. Primary
source findings and limitations are in [upstream audit](upstream-audit.md) and
[policy/capture audit](policy-and-capture-audit.md). See the
[privacy/permission contract](../../../products/scryframe/PRIVACY.md).

This concrete MV3/offscreen design applies first to Chrome/Brave. The owner selected
an early synthetic capture proof independent of models/training. That first slice
tests capture/coordinates/cleanup with generated video and does not need a model-loading
state; the full recognition lifecycle below applies when real inference is integrated.
Primary evaluation is tabletop tournament footage; digital support is secondary.

The full desktop scope includes Edge verification and separate Firefox/Safari proof,
port and release stories in [E09](epics/e09.md). Do not assume those browsers provide
the same offscreen/tabCapture contexts or packaging. Keep only the narrow shared
frame/coordinate and recognition contracts until a tested second consumer warrants
reuse. Each advertised browser/version/OS cell needs actual evidence; mobile stays
deferred. See the [portability research](research.md#browser-portability-and-capture).

## Contexts and capture boundary

One active session targets the explicitly activated tab. The service worker handles
browser APIs/action, authorization and session routing. Create bundled offscreen
HTML with `USER_MEDIA`, obtain `tabCapture.getMediaStreamId` after activation, and
consume promptly in that extension origin with video enabled and audio false.
Never hand a stream ID to a webpage consumer. Chrome documents this cross-context
flow since 116. The current panel-close lifecycle requires declared Chrome 142;
actual tested versions remain separate evidence. Version numbers alone do not
establish compatibility.

The offscreen document owns tracks, video and processing surface; a bundled dedicated
worker owns ONNX sessions and matching. The isolated content script owns pointer
events/geometry in an authorized document. Browser-owned side-panel UI owns
preview display; the page receives no privileged capture controls, fetch capability,
model file paths or raw bitmaps. Offscreen documents expose only runtime extension
APIs; route tab APIs through the service worker.

```mermaid
sequenceDiagram
  participant U as User action
  participant S as Service worker
  participant O as Offscreen document
  participant W as Compute worker
  participant C as Isolated content UI
  U->>S: Activate current tab
  S->>O: Create and authorize session
  S->>O: Single-use stream ID
  O->>O: Consume video-only stream
  S->>C: Bind current document and geometry
  C->>S: Validated pointer/session information
  S->>O: Authorized pointer request
  O->>W: Ephemeral frame and transform
  W->>O: Candidate or abstention with generation IDs
  O->>S: Current resolved result
  S->>C: Safe preview data
```

Keep a narrow frame-plus-coordinate-transform boundary, implemented first for tab
capture only. Add direct accessible-video capture only after measuring its benefit;
cross-origin taint, transformed elements, embedded players and failures need separate
tests. No generic capture plugin framework.

## Security and permissions

Current proof: `activeTab`, `scripting`, `tabCapture`, `offscreen`, `sidePanel`; `storage` only
when settings/cache requires it. No history/cookies/audio/broad permanent hosts.
Model/image origin access is a separate CORS/permission review, not supplied by
activeTab. Do not copy Kenbunshoku's YouTube/Twitch host list, key, ID, One Piece CDN,
settings endpoint, icons, website-specific gates or complete vendored tree.

Use runtime messaging and private worker ports with strict discriminated schemas,
bounded numeric/string/array fields, extension sender ID, activated tab/frame/document
and session role checks. Content scripts remain less trusted: accept bounded pointer
coordinates only, not page-specified card identities, release URLs or fetch targets.
Ignore unexpected roles and stale generations. A secret marker alone is not sender
authentication. No external messaging or page postMessage pixel channel.

Kenbunshoku explicitly permits pages to observe/spoof messages to its embedded frames.
Its source/origin checks are useful within its site-specific assumptions; widening
them to arbitrary websites is unsafe. Keep compute/model/pixel surfaces out of
web-accessible resources. Shadow DOM improves style isolation, not trust isolation.

Bundle JavaScript, worker and matching-version ORT WASM; inspect emitted bundles for
remote imports/eval. Configure extension CSP for self and required WASM execution,
never remote scripts or ordinary unsafe-eval. Use a dedicated worker rather than
ORT's Blob proxy (WebGPU/CSP constraints). Start with tested single-thread WASM;
threading requires demonstrated isolation. WebGPU operator support/parity is a gate.
Cache initialized models, detect backend failure, dispose failed sessions and retry
WASM visibly. Bound downloaded data/model/image sizes and verify full model/bank/
catalog hashes and compatibility before allocation. No remote executable updates.

## Lifecycle and cleanup

```mermaid
stateDiagram-v2
  [*] --> Disabled
  Disabled --> Starting: explicit activation
  Starting --> LoadingModel: capture confirmed
  LoadingModel --> Ready: compatible artifacts loaded
  Ready --> Processing: current frame and pointer
  Processing --> Ready: prediction or abstention
  Ready --> Paused: inactive tab
  Processing --> Paused: inactive tab
  Paused --> Ready: tab active and session valid
  Starting --> Failed: capture unavailable
  LoadingModel --> Failed: model/backend failure
  Processing --> Failed: unrecoverable failure
  Failed --> Stopping: release resources
  Starting --> Stopping: cancelled
  LoadingModel --> Stopping: cancelled
  Ready --> Stopping: stop or navigation
  Processing --> Stopping: stop or navigation
  Paused --> Stopping: stop or navigation
  Stopping --> Disabled: cleanup complete
```

Every live state also stops on tab closure, track ending or authorization loss.
Repeated activation must not create duplicate offscreen documents/tracks/workers.
Activating a different tab stops the previous session. Clear preview/badge when
capture ends, even if a model request is in flight. Starting/loading cancellation
must dispose resources that arrive after cancellation.

Stop on top-level navigation (including detected same-document route changes as a
conservative first policy), invalidate the document binding and require reactivation.
Tab capture can otherwise outlive navigation while activeTab's origin access expires.
Handle fullscreen/resizing separately through geometry invalidation. On service-worker
wake, query authoritative live offscreen state and current tab/document; never restore
an Active badge from persisted desired state. If reconciliation fails, close capture.

Cleanup stops all tracks and scheduling loops, closes ImageBitmaps/ports, disposes
ONNX sessions and workers, dismisses UI and closes unused offscreen document. Memory
pressure pauses/fails honestly; do not loop reloads without bounds.

## Pointer mapping and overlay feedback

Use capture frame dimensions, current CSS/visual viewport dimensions/offset/scale,
detector preprocessing transform and timestamps. Do not assume CSS coordinate times
devicePixelRatio equals captured pixels. Rendered tab transforms already include
video CSS cropping/letterboxing; direct-video mode needs its own object-fit/element
transform. Test scrolling, zoom, resizing, fullscreen, monitor scaling and rotations.

Every request/result carries session, document, frame and geometry generations.
Discard results after any mismatch, pointer exit, excessive age or capture discontinuity.
Bounds must map back through preprocessing to the same frame that was sampled.
Use upstream freshness/selection concepts, with calibrated temporal stability if needed.

Parent listeners do not reliably receive pointer motion inside cross-origin iframes.
Captured pixels alone do not fix that. Default to an explicit unavailable-hover state
there until a tested least-privilege approach exists. Optional per-embed origin grants
would be a later owner decision, never a silent `<all_urls>` change.

Preview content lives in browser-owned side-panel UI, outside captured tab pixels.
It does not cover the table or require hiding/showing around every inference.
Closing the panel cancels startup/stops capture; closing another tab/window's panel
must not stop a newer session. The old session-long overlay latch is removed.
The current build draws no in-page outlines. Future detection outlines can still
contaminate capture and need a separately measured exclusion/masking policy under
SCF-100; do not treat this panel decision as proof for arbitrary DOM overlays.

## Recognition and preview

Frame → detect → pointer candidate → normalized crop → embedding → identity-aware
nearest neighbor → tau/margin acceptance → current preview. Keep unknown state explicit;
never display similarity as a correctness probability. Version bank/model/catalog and
threshold config together; stale cache never silently pairs a new model with an old bank.

Recognition candidates must lie within the currently bound gameplay video/player
surface, even though capture contains the whole tab. Do not recognize static card
images elsewhere in the page. Derive the surface from an accessible video or tested
player adapter; if a custom/embedded surface cannot be identified or mapped reliably,
report that capability as unsupported until a bounded interaction is reviewed.
Test a static card outside the player to ensure it never produces a tooltip.

Preview name, full image, mana/type/Oracle text when available, face details and
Scryfall link. Use textContent/safe DOM APIs, allowlisted HTTPS image/link origins,
keyboard dismissal, readable focus and screen-reader status without hover spam.
Preserve full-card credits and aspect ratio. Show loading/error/unknown without
fabricated metadata; network image failures must not crash recognition.

## Browser and automated evidence matrix

Use generated shapes/test graphs and local deterministic video for CI. Keep model,
dataset and website-network tests explicit. At implementation time pin the browser
automation harness and Chromium binary in the owning extension lock/build metadata.
Use a harness supporting unpacked MV3 and a real user gesture; mocks alone cannot
prove tabCapture. Brave still requires testing its actual binary.

| Case | Required evidence | M0 result |
| --- | --- | --- |
| Chrome local HTML5 | Install, activate, capture/pointer mapping, preview/stop/restart | Unrun |
| Brave local HTML5 | Same actual API/worker/backend behavior and version record | Unrun |
| YouTube live/recorded | Both browsers, lifecycle/fullscreen/source behavior | Unrun |
| Twitch live/recorded | Both browsers, no site-specific privilege assumptions | Unrun |
| Third-party custom video | Successful rendered capture and authorized hover | Unrun |
| Cross-origin embedded player | Pixel capture and pointer availability separately | Unrun |
| Zoom/fullscreen/resize/display scale | Transform accuracy and stale-result rejection | Unrun |
| Protected/restricted page | Honest unsupported state, no workaround | Unrun |
| Worker suspension/navigation/tab close/track end | No false Active UI or resource leak | Unrun |
| WebGPU failure/WASM fallback/memory pressure | Safe errors, bounded memory and real timings | Unrun |

Unit tests cover geometry, messages, states, compatibility, abstention and safe preview.
Integration tests cover actual installed activation, stream lifetime, hover/link,
failure/cleanup, overlays and network behavior. Record cold/warm initialization,
capture/detect/embed/search/UI latency, throughput, peak/steady memory, backend,
card count/bank bytes and browser/OS/hardware versions. No numeric performance claim
or browser support label is justified until those tests run.

## Implemented synthetic proof, 2026-10-21

The M0 matrix above is historical, not the current test report. The extension now
has measured Chrome fixture geometry/capture/start-stop evidence and strict
role-specific message validation. Geometry uses a bounded raw-frame readiness gate;
it is not a sampled-pixel inference transaction. Inactive tabs pause processing
while capture remains live; startup cancellation, cleanup failures and worker wake
are explicit. See [current evidence and unrun cells](validation.md#geometry-message-and-lifecycle-batch--2026-10-21).
No recognition, overlay exclusion, embedded-player support or Brave validation is
inferred. There is still no independent Strixia service dependency.

## Runtime implementation checkpoint — 2026-10-22

SCF-099 now uses the pinned upstream loader in a dedicated extension worker, with
an exact local file allowlist and bounded hash/compatibility checks. Private builds
bundle ORT JS/WASM and reviewed models outside Git; the model-free fixture build
remains available. Both actual Chrome/Brave WebGPU and WebAssembly initialization
were observed. The worker receives initialization data only; no captured player
frame is forwarded until SCF-100. Preview panel status reports this distinction.
The normal CSP blocks connections; private CSP permits self-only assets/workers and
WASM compilation. No Internet hosts, native messaging or page-world bridge added.
Chrome's observed close event uses `/panel.html`; both that and `panel.html` are
accepted exactly, with existing tab/window/session checks retained.
[Delivery evidence](runtime-delivery-20261022.md) supersedes earlier runtime absence
claims while preserving all site, geometry, accuracy and release gates.
