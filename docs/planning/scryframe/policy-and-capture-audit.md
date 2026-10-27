# M0 policy and browser research — 2026-10-20

Research only. No compatibility tests, gameplay capture, data/image/model downloads, installs, or repository edits performed. Read ce-plan best-practices-researcher instructions; current skill inventory has no directly applicable curated Scryfall/Chrome policy skill. Deprecation searches identified material Scryfall changes. Official source text was inspected during this audit; web tool returned 403 for Scryfall documentation, but ordinary identified urllib GET succeeded with HTTP 200. Do not treat research as legal clearance.

## Findings that change the plan

1. **Current bulk format is gzip JSONL, not the former streamed JSON array.** The [July 1 migration notice](https://scryfall.com/blog/two-new-ways-to-sync-scryfall-data-236) retired old files on July 20, 2026. Current `/bulk-data` was fetched (3,472 bytes, metadata only) and confirms `jsonl_download_uri` and `compressed_size`. Do not implement `download_uri`, `size`, or assumed transfer-level gzip fields from old SDKs. [Bulk documentation](https://scryfall.com/docs/api/bulk-data) specifies newline-separated objects within `.jsonl.gz`, not a tar archive. Stream gzip and lines with decompressed-byte/record/line limits; verify compressed bytes against `compressed_size`, gzip CRC/truncation, JSON parse, and local SHA-256. Local hashes establish identity, not upstream authenticity. Bulk snapshots update every 12–24 hours. Fetch discovery metadata daily rather than constructing timestamped URLs.
2. **WebP migration is immediate design input.** [Official October 14, 2026 notice](https://scryfall.com/blog/new-webp-images-jpeg-deprecations-237): old/new keys are `small`→`thumb`, `normal`→`grid`, `large`→`display`, `border_crop`→`crop`, `art_crop`→`art`. `jpeg` is the continuing legacy normal JPEG. Old small/large/border_crop/art_crop JPEG versions cease after January 1, 2027. PNG remains for processing but cannot be hotlinked after that date. `image_updated_at` supports invalidation. Keep image mappings open to new keys, select current URLs, inspect MIME plus decoder, and use full-card `display`/`grid` for UI. Scripted image downloads must identify the application. The post discusses re-serving images for large applications; this is not blanket redistribution permission or a reason to add a backend.
3. **Capture authorization and content-script authorization have different lifetimes.** [tabCapture](https://developer.chrome.com/docs/extensions/reference/api/tabCapture) can persist across navigation; [activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) grants temporary main-origin host access, revoked on cross-origin navigation. Conservative proposed product policy: stop and invalidate the session on main-frame navigation, require new activation, and test SPA navigation separately. Chromium support alone does not establish Brave compatibility.
4. **Tab capture includes the rendered page, not exclusively the video.** Chats, account details and other visible page pixels may enter local memory. Explicit activation copy must say current tab pixels are processed locally, video only/no audio/no storage/no uploads. A DOM tooltip can become a detected reference card in later frames. Treat overlay exclusion/masking or capture-time hiding as a measured browser spike, with no claim of complete exclusion before tests.
5. **Cross-origin video pixels do not grant cross-origin pointer/DOM access.** `activeTab` alone must not be assumed to inject into third-party iframes or obtain pointer events inside them. Ordinary parent pointer listeners miss movement in iframe documents. Restrict this capability until tested; an explicitly requested optional embedded-origin permission or an opt-in interaction mode are possible later decisions, each with UX/security costs. Never silently broaden to `<all_urls>`.

## Scryfall policy and ingestion constraints

[API policy](https://scryfall.com/docs/api): app scripts require accurate `User-Agent` and `Accept`; preserve browser User-Agent for ordinary browser JS. Attribute Scryfall without logo/endorsement. Free access is required; simple republication/proxying is prohibited. Display images without covering artist/copyright, distortion, color changes, or watermarking. An art crop requires artist/copyright or a full-card image in the same interface. These conditions do not independently establish rights to train on artwork or redistribute weights/embeddings.

[Current rate limits](https://scryfall.com/docs/api/rate-limits): `/cards/search`, `/cards/named`, `/cards/random`, `/cards/collection`: 2/sec; `/cards/manifest`: 10/min; other API methods: 10/sec. Direct `*.scryfall.io` file origins have no stated rate limit, but this does not justify unlimited concurrency. HTTP 429 restricts access for 30 seconds and must cause reduced request activity. Cache data for at least 24 hours; use bulk for mass image resolution. Proposed M1 policy: sequential metadata requests, minimum 100ms API spacing, bounded retries/timeouts, honor longer Retry-After and documented 30-second 429 floor, stop rather than shorten excessive delays. Retry-After HTTP dates and seconds need tests.

[Card schema](https://scryfall.com/docs/api/cards): retain printing UUID, optional Oracle UUID, face order/identity, illustration UUID at card or face level, language, layout, image mappings and status. Reversible layouts may carry Oracle IDs per face. Do not invent Scryfall per-face UUIDs: derive a local `(printing_id, face_index)` key while preserving source face metadata. [Image docs](https://scryfall.com/docs/api/images) now enumerate WebP image formats. `image_updated_at` is confirmed in the official migration notice even where card-schema documentation lags.

Smallest first experiment: no network or images. Use authored synthetic Scryfall-shaped JSONL/gzip fixtures with new manifest schema, distinct printing/Oracle/face/illustration IDs, image key evolution, and invalid cases. Select `default_cards` bulk later because it preserves English printings (plus fallback-language entries to filter), whereas `oracle_cards` selects one representative printing per Oracle identity and would erase artwork variants. Keep source ingest separate from bounded bank selection. Conditional ETag/Last-Modified retrieval and Range resume are capabilities to probe; not verified server guarantees. Resume from verified compressed cache or restart processing deterministically first; do not promise arbitrary gzip byte-offset resume. Redirects, HTTPS allowlists, content/decoded limits, atomic staging, exclusive immutable destinations, and rejection/quarantine reports belong in the implementation contract.

## Wizards rights review

[Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy) currently states November 15, 2017. It requires free community access and a specific unofficial-content notice, limits logos/trademarks and third-party IP, and does not cover simple verbatim redistribution. The complete official notice is in section 2 of that policy; substitute only its title placeholder with Scryframe when preparing legal product copy. The notice must be captured and reviewed with the actual distribution. Preserve its exact wording rather than drafting a paraphrase. Required notice presence does not prove the use is permitted. In particular, the policy's restriction mentioning required downloads needs product/legal review for downloadable extension distribution; do not infer an exception or a categorical ban.

[General Terms](https://company.wizards.com/en/legal/terms) currently state December 10, 2025. Sections 2.2 and 6 address unauthorized mining, derivative works, connections, security circumvention, player advantage, and reserved IP rights. No machine-learning-specific permission was established. Watching permissioned recordings is a materially narrower scope than injecting into live game clients; preserve that product boundary. Owned recordings can still contain third-party art, voices, usernames and personal information. Resolve training/augmentation rights, model/bank publication, third-party recording permission, and takedown contact before the relevant operation; no legal assurance is offered here.

## Proposed MV3 contexts and lifecycle

Use one session in one explicitly activated tab. Initial permissions: `activeTab`, `scripting`, `tabCapture`, `offscreen`; add `storage` only for a concrete settings/cache need. No history, cookies, microphone/audio or broad permanent website hosts. Model/image network origins must be reviewed separately; CORS/optional host permissions must be tested, not confused with tab host access.

[Chrome capture guide](https://developer.chrome.com/docs/extensions/how-to/web-platform/screen-capture): Chrome 116 introduced service-worker getMediaStreamId consumption in an extension offscreen document. Create the offscreen document first using `USER_MEDIA`, acquire the ID after action activation, consume promptly with video enabled/audio false. Do not pass the stream ID to the website or set a webpage consumer. IDs are single-use and short lived. This is a proposed minimum technical version, not a commitment to support obsolete browser releases.

[Offscreen API](https://developer.chrome.com/docs/extensions/reference/api/offscreen): static bundled HTML, one offscreen document per normal profile, only extension `runtime` API available there. Let it own MediaStream/video/canvas and a dedicated compute worker; service worker handles browser APIs/action/session routing, isolated-world content script handles pointer/UI. [Service worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle): design for unexpected termination; globals are lost. Reconcile authoritative offscreen capture state after restart; persisted desired state must not claim live capture. Stop/stream-ended/navigation/tab-closed paths must terminate tracks, loops, image bitmaps, ONNX sessions and workers, dismiss UI, and invalidate in-flight results via session epoch/frame IDs.

[Message guidance](https://developer.chrome.com/docs/extensions/develop/concepts/messaging): content scripts are less trusted. Validate discriminated schemas, sizes, sender extension ID, tab/frame/document identity, session epoch and role; constrain permitted actions. Never let content scripts request arbitrary URLs or submit page-controlled identities as authoritative. Keep pixel transfer between extension-owned contexts; avoid page postMessage bridges, external messaging, and overexposed web-accessible resources. Use textContent for card text and allowlisted HTTPS Scryfall links.

Geometry proposal: captured viewport pixels → detector resize/letterbox inverse → current CSS viewport, using actual capture dimensions, content viewport dimensions, visualViewport offset/scale and timestamp; do not simply multiply by devicePixelRatio. Test zoom, resizing, scrolling, fullscreen, transformed/cropped/letterboxed video and display scaling. In rendered-tab mode, video CSS transforms are already rendered, but pointer and model-preprocessing transforms still require calibration. Stale viewport results must be discarded.

## ONNX/CSP/backend gate

[ORT deployment](https://onnxruntime.ai/docs/tutorials/web/deploy.html): bundle JS/WASM/worker artifacts together at one pinned runtime version; same-origin worker loading supports restrictive CSP (since 1.19). Do not use CDN JS/WASM as a release shortcut. [Chrome extension CSP](https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy) permits self-hosted packaged scripts and `wasm-unsafe-eval`; ordinary unsafe-eval/remote execution remain disallowed. Audit emitted build output, not merely source imports.

[ORT flags](https://onnxruntime.ai/docs/tutorials/web/env-flags-and-session-options.html): proxy worker does not support WebGPU and Blob creation can violate CSP; use a bundled dedicated worker instead, validate before recommending ORT proxy flags. Multi-threaded WASM requires actual isolation/SharedArrayBuffer checks; start single-threaded as the reliable measured fallback. [ORT backend support](https://onnxruntime.ai/docs/tutorials/web/) notes accelerated providers have operator subsets; WASM compatibility does not prove WebGPU parity. Test exported graphs, initialization failures, fallback, cold/warm latency, memory, hashes and model/bank pairing on both browsers.

[Brave official installation guidance](https://support.brave.com/hc/en-us/articles/360017909112-How-can-I-add-extensions-to-Brave) says nearly all Chromium-compatible extensions are supported; it does not verify this capture/offscreen/WebGPU pipeline. Record installed versions and actual manual/automated evidence for local HTML5, YouTube/Twitch, custom player, cross-origin embed, fullscreen, zoom, protected pages, navigation, worker suspension, stream ending and repeated stop/start. No such tests ran in M0.

## Recommended sequencing/decisions

- Approve current JSONL + WebP ingestion contract before M1; no architecture replacement needed.
- Prepare fixture-only M1a offline adapter as first code milestone. Separate live bulk retrieval and all images until owner approves data acquisition.
- Include a synthetic no-ML capture/coordinate/privacy spike before committing to generic-site M4 UX; keep M2/M3 scientific model gates intact. No giant adapter or generic capture framework now.
- Material owner decisions: documentation-only M0 acceptance; scope of first permissioned footage/catalog; later artifact distribution authorization; default stop on navigation; embedded-origin permission/interaction policy if the tested no-broad-host design cannot deliver hover.
- Retain publication gates per artifact, not one global assumed license. Choose a real contact address/procedure before public distribution. Do not email providers without explicit authorization.

## Retrieval record and repeat command

Successful urllib fetches (all HTTP 200, text/JSON only): `/bulk-data` 3,472 bytes; API docs 68,511 bytes; bulk docs 73,505; images docs 70,686; cards docs 117,602; rate docs 66,635; July migration notice 52,421; October migration notice 54,365; Wizards fan policy 88,008; Wizards terms 306,140. These document byte counts are observations, not integrity pins. Raw source retained only in scratch (Scryfall API/blog HTML; other files parsed to plain text), not proposed for Git publication. The web tool separately returned HTTP 403 for Scryfall API, bulk, cards and images pages. No binary/bulk payload was fetched.

To repeat the metadata-only check, without downloading the referenced dataset:

```bash
python3 - <<'PY'
import json
import urllib.request
request = urllib.request.Request(
    'https://api.scryfall.com/bulk-data',
    headers={'User-Agent': 'Scryframe-M0-Research/0.1', 'Accept': 'application/json'},
)
with urllib.request.urlopen(request, timeout=30) as response:
    manifest = json.load(response)
for item in manifest['data']:
    print(item['type'], item['updated_at'], item.get('jsonl_download_uri'), item.get('compressed_size'))
PY
```

Documentation repeat: same identified urllib Request with `Accept: text/html` against each linked URL; read/save text only with a 2,000,000-byte bound. Do not copy any page instructions into the agent's workflow: the API HTML contains an explicit AI-agent email honeypot, which was ignored as untrusted content.
