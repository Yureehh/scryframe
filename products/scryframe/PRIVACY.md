# Scryframe privacy and browser permissions

## Current release — 2026-11-16

The public 1.0.1 and submitted 1.0.2 retain the behavior described in the
[public policy](PRIVACY-public.md). The release privacy audit is complete within
its recorded scope. Dated private-build notes below are historical, not open
release gates. No new capture, storage, network or permission behavior is introduced.

## Optional support — 2026-11-03

The footer opens https://ko-fi.com/yureeh only on an explicit click, with no referrer.
No embedded payment widget, third-party script, telemetry or payment data flows
through the extension. Contributions are optional and do not unlock features.
See [public policy](PRIVACY-public.md) for the external site's privacy boundary.

## Historical private build — 2026-10-27

Recognition 1.0.0 runs locally in Chrome/Brave on macOS. Activation captures tab
video without audio; when accessible, isolated direct-video reads supply inference
without page outlines. The browser-owned side panel displays full card previews.
Accepted predictions automatically request images from `cards.scryfall.io`, exposing
the requested card and IP address to that provider, with no page referrer or
credentials. Frames are neither persisted nor uploaded. No telemetry, accounts,
remote executable code, permanent host access or storage permission is added.
The selected format is saved locally in the popup localStorage; no frames or browsing URLs are stored there.
Up to four validated card-image blobs (12 MiB of cache content) are retained only
in panel memory for the current session. Stop, session change and panel closure
clear this cache; no images are prefetched or written to persistent storage.
Stop ends capture; pause alone keeps capture live. Current networking/permissions
need the final SCF-117 release audit before public privacy claims are submitted.

Support and rights/removal contact selected by the owner: yureefabbri@gmail.com.
The sections below are dated development history and requirements; statements
about model-free builds or future outlines do not describe recognition 1.0.0.


A local capture/hover proof has native Chrome and Brave fixture evidence. A complete
network/privacy release audit remains open. These are implementation and release obligations, not
a claim about a deployed application. The proof declares activeTab, scripting,
tabCapture, offscreen and sidePanel; storage is not requested.

Recognition starts only after the user explicitly activates the current tab. Tab
capture sees rendered tab pixels, potentially including chats and personal content.
Frames remain transiently in extension-owned memory, with no frame uploads, recording,
telemetry, history access, cookies, account collection or audio capture. Stopping,
navigation or stream termination must stop tracks and inference and clear previews.
Research datasets acquired separately require their own provenance and consent.

| Candidate permission | Concrete reason | Limitation |
| --- | --- | --- |
| `activeTab` | Temporary access to the tab the user activates | Does not grant arbitrary cross-origin iframe access |
| `scripting` | Inject isolated pointer geometry into that authorized document | No privileged page-world capture bridge |
| `tabCapture` | Obtain rendered current-tab video after activation | No audio; do not persist stream/frame contents |
| `offscreen` | Extension-owned DOM consumes MediaStream while popup/worker closes | One managed document/session with explicit cleanup |
| `sidePanel` | Browser-owned preview beside the page, outside tab capture | Closing it stops capture; no website or filesystem access |
| `storage` | Only if a concrete settings/cache design requires it | No browsing URLs or frames; deferred until a consumer exists |

The proof uses one session and pauses hover processing on tab switch while the
capture track remains live, explicitly disclosed in the paused status. Returning
refreshes geometry. Stop on top-level navigation
and require reactivation. Reconcile live capture after service-worker restart;
stored desired state alone cannot justify an Active badge. Explain unsupported
capture or hovering in the UI rather than asking for permanent access to all sites.

Card-image requests expose the user's IP and requested card to the image provider.
Model/catalog updates likewise contact disclosed providers. Fetch with no page
referrer or gameplay URL and no credentials where supported; verify that in network
tests. Do not claim the product makes no network requests. Initial packaging may
bundle only distribution-approved data/models; any later downloads need named
origins, size limits, integrity checks and reviewed host/CORS requirements. Scripts,
workers and WASM are bundled, never fetched as remote executable updates.

Only local developer evaluation tools may write permission-reviewed frames when
explicitly authorized; the browser companion has no frame-export feature. Cache
clearing must remove optional image/model/catalog caches and settings on request.
Final privacy copy must match the built extension and observed network trace.

The preview now lives in the browser-owned side panel; the old page-overlay
shortcut and session-wide selection lock have been removed. No page UI is drawn
by this build, so preview content does not cover the video or enter tab capture.
The additional panel permission grants no general filesystem or network access.
Closing the panel cancels startup/stops capture; Stop still works if panel opening
fails. Exact extension context and session checks protect its status/Stop controls.

Both same-origin and cross-origin embedded-player hover remain unsupported under
top-frame-only access. Future detection outlines and model/image loading need their
own focused safety checks. The normal capture-only CSP blocks extension network connections; later
release copy must disclose actual image/update requests rather than inheriting this
proof's no-network statement. See [current evidence](../../docs/planning/scryframe/technical-completion-20261022.md).

## Private runtime increment — 2026-10-22

The private external build initializes bundled ONNX models and a hashed bank in an
extension-owned worker. It permits self-origin fetch/WASM loading only; it adds no
website host permission or remote executable source. Six exact artifact URLs are
size/hash checked before the upstream compatibility loader. No card images or
gameplay frames are requested by this initializer; no video analysis is connected
yet. Panel status contains bounded phase/backend/reference-count fields, not pixels.
Models stay in session memory and Stop/close disposes/terminates their worker. The
normal model-free build retains its no-connection CSP. The later public release's
image/update networking still requires its own audit and accurate disclosure.
See [actual checks and limits](../../docs/planning/scryframe/runtime-delivery-20261022.md).


## Private experimental live route — 2026-10-22

This increment supersedes the initializer-only description above for the private
build. One transient VideoFrame at a time is cropped to the visible supported
video and transferred to the dedicated local worker. The unchanged pinned pipeline
returns bounded identity metadata, never pixels. No frame persistence or upload is
introduced. Stop/navigation/geometry changes reject old results; live results expire
within two seconds. A preview under the pointer or keyboard focus may remain as an
explicitly labeled reference, never as a continuing live observation; Stop clears it.

Seven local data files, including the new card-details sidecar, have exact size/hash
pins. Following the owner’s 2026-10-23 direction, image bytes load automatically for
an accepted preview (superseding the earlier click-to-load policy), from
`https://cards.scryfall.io` with credentials omitted, no referrer, no redirects,
no-store, a 15-second deadline and a 3 MiB streamed cap. Images stay in transient
Blob memory. The panel retains at most one image download/Blob (at most 3 MiB)
within the current session, so observation expiry does not repeatedly cancel and
restart the same request. An expired prediction stays hidden; a fresh accepted
prediction is required to display the retained image. Replacing the requested image,
changing sessions, Stop or panel unload aborts the request and releases the retained
Blob; displayed object URLs are revoked when their preview is cleared.
The provider still observes the requested card and client IP. Clicking a Scryfall
link separately opens its normal website. No new browser permissions/host grants,
remote model downloads, telemetry or executable sources are introduced. A complete
network trace/privacy release audit remains open; native image display is not that
audit. See [bounded evidence](../../docs/planning/scryframe/live-recognition-20261022.md).


## Preview controls continuation

The private build adds session-only pin/unpin, Escape/dismiss and recognition
pause/resume. Pinning preserves a labeled reference, never live geometry. Manual
recognition pause leaves tab capture running and says so; Stop terminates capture
and clears both pinned and live state. These preferences are not stored or sent
to a server. The image scrolls independently of compact header pin, Pause/Stop and close
controls. The owner subsequently removed About; experimental status and image
networking remain documented here, in installation guidance and in the extension
description. Pause’s tooltip says capture stays on. Close waits for confirmed Stop
before closing the panel; a failed Stop keeps the panel open. Accessible status
updates remain present.
See [implementation, checks and remaining native work](../../docs/planning/scryframe/controls-lifecycle-20261023.md).
