# Private experimental live recognition — 2026-10-22

## Authorized scope and result

After the Italian explanation, the owner explicitly approved using the unchanged
thresholds for a private experimental browser route before SCF-088 calibration.
SCF-100 now connects real captured video to the pinned detector/recognizer and
conservative raw-hit overlap selection. SCF-101 adds validated card details and
optional full-card images. This is a local-video integration delivery, not a
release, representative accuracy result or completed SCF-100 outline/stack scope.

The normal model-free `dist` remains capture-only. No training, reserved-source
inspection, new reference acquisition, browser permissions, accounts, publication
or Git operations were introduced. Original owner annotations remain untouched.

## Data flow and safety

- Isolated content reports top-frame video geometry, pointer and video time only.
- Offscreen capture obtains a fresh bounded transient frame, crops the visible
  video ROI and transfers one VideoFrame to the dedicated worker. No frame upload
  or persistence; every frame and temporary cloned track is closed/stopped.
- Original upstream analysis sizing, detector, crop, embedding, nearest-neighbor
  and thresholds remain unchanged: detector 0.3, similarity 0.62, margin 0.05.
  Pipeline tracking resets per analyzed frame; no long-term tracking claim.
- All raw face hits precede recognition/NMS selection. Multiple hits yield
  ambiguity, never guessed front/rear order. Missing identity/details yield Unknown.
- Capture/session/document/geometry/pointer generations reject late work; live
  results expire two seconds after frame acquisition begins. One analysis at a
  time, ten-second worker timeout, explicit restart after failure, bounded Stop.
- Side-panel text uses `textContent`; reviewed HTTPS links use noreferrer/noopener.
  Images require an explicit click: only Scryfall image host/full-card paths,
  credentials omitted, no referrer/redirect/cache, 15 seconds, 3 MiB streamed cap,
  JPEG/PNG/WebP, decoded side <=4096. No SVG/HTML injection or remote scripts.
- Full images preserve aspect and printed credits. Image requests expose card/IP
  to Scryfall; no gameplay URL/pixels accompany them. Requests abort and Blob URLs
  revoke on card/session replacement, Stop and pagehide.
- Hover/focus inside the preview may hold an explicitly labeled reference after
  live expiry so its controls remain usable. This is not pinning or a live target;
  Stop/session changes clear it. Keyboard focus is supported.

## Inputs and reproducibility

CardVision source remains `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`, ORT Web
1.29.0, unchanged release `ebf9277e1a5194ee`, bank 64 references. Build selects 37
upstream/owned bundle inputs and retains original legal notices. Executables/WASM
stay local; private CSP adds only image-byte connections to cards.scryfall.io and
Blob images, with no new host permission.

Inputs: `/Users/yureeh/scryframe-research/browser-live-inputs-20261022`.
The original six release files are unchanged. Seventh input `card-details.json`
has SHA-256 `7ef4f84260956170494584c45a36a661d00169c609240d9e4d45f4609d86ce10`.
Its 64 rows come only from existing retained raw English Scryfall JSONL, with paths
and hashes in `details-provenance.json`; no API/image acquisition was needed.
The release catalog includes additional metadata-only entries; the sidecar follows
bank entries, not every catalog entry.

Regeneration recipe (no network): read sources in provenance order into a mapping
by printing ID; walk unique `bank.entries[].cardId` in first occurrence order;
resolve printing by removing final `:0`; project `id`, `name`, `mana_cost`→`manaCost`,
`type_line`→`typeLine`, `oracle_text`→`oracleText`, `artist`, API-provided
`image_uris.display` or `normal`→`imageUrl`, `scryfall_uri`→`pageUrl`. Missing text
is empty. Serialize `json.dumps(rows, sort_keys=True, separators=(',', ':')) + '\n'`
with default ASCII escaping. Verify the above digest before packaging. All actual
rows satisfy the owned metadata validator. Model/bank distribution stays private.

```bash
npm --prefix apps/scryframe-extension test
cd apps/scryframe-extension
node build-private.mjs \
  /Users/yureeh/scryframe-research/cardvision \
  /Users/yureeh/scryframe-research/browser-live-inputs-20261022 \
  /Users/yureeh/scryframe-research/NEW-private-extension-directory
```

Final source generation: `browser-extension-live-delivery-20261022`, installed at
existing `browser-extension-runtime-20261022`. Original build backup is retained at
`browser-extension-runtime-before-live-20261022`. `private-build.json` seals actual
files, upstream revision, dependencies and inputs; distributionApproved=false.

## Actual browser evidence

Chrome 154.0.8037.100; Brave 1.97.59 / Chromium 155.0.8059.85; macOS 26.7.1 arm64.
Loopback-only QA input/evidence:
`/Users/yureeh/scryframe-research/browser-live-qa-20261022`.
An eight-second silent local video repeats the previously retained Ghent 2400s
frame. A clearly disclosed scripted pointer targets verified development point
M005. This is real tab capture and real model execution with scripted pointer input,
not independent test footage, a human-hover study or an accuracy benchmark.

Both browsers displayed Ugin’s Labyrinth, type, Oracle text, artist and Scryfall
link. Both loaded the requested full-card image successfully. Chrome Stop removed
preview and sharing; Brave top-level navigation cleared capture and preview.
Brave playback and Chrome playback retry retained the same prediction. Chrome
Diagnostics reported 64 references and WebGPU detector/recognizer.
AX evidence names include chrome-match.txt, chrome-image.txt, chrome-stopped.txt,
brave-match-playing.txt, brave-image.txt, brave-navigation-stopped.txt and
chrome-retry-playing.txt. Native screenshots inspected the actual preview layout;
no artwork screenshot is committed.

A repeated Chrome activation with the video paused left geometry unavailable;
Stop and replaying the video restored real prediction. This is retained as
chrome-final-geometry-wait.txt. The final source now reports waiting geometry
honestly and requests one new geometry measurement on the player's `playing`
event; it does not continuously retry. Automated playback-event/cleanup and panel
waiting-state tests cover the repair. This is not proof that every paused-player
startup is resolved.

## Checks, failures and review

- Strict TypeScript/build and **103 extension tests passed**. Real worker crop/
  close/disposal races, one-frame host bounds, overlap abstention, safe metadata,
  image transport limits, focus/hover expiry and waiting geometry are covered.
- Locked uv sync, Ruff lint/format, strict mypy passed. Full root suite rerun with
  a unique `--basetemp`: **432 passed, 10 skipped**, 302.98 seconds. Pillow decoder
  skips remain intentional in the lightweight workspace environment.
- Initial root run: 431 passed, 10 skipped, one unrelated Pokémon CLI failure due
  to an existing exclusive-output directory. No old data deleted; unique basetemp
  resolved the collision. Missing NumPy was a warning, not the failure cause.
- Initial npm invocation from repository root failed because package.json is in
  the extension subtree; corrected with `npm --prefix apps/scryframe-extension`.
- Metadata regeneration initially included catalog-only rows, then sorted IDs;
  neither reproduced bank membership/order. The corrected bank-order recipe is
  specified above. No invalid replacement was installed.
- Five focused simplify reviews: reuse, quality, efficiency, tests and comments.
  Shared image URL validation, direct heading lookup and avoiding empty-preview
  cleanup were applied; redundant preview identity reshaping was skipped to avoid
  unneeded state churn. No proof tests removed. Test reviewer ran 43 focused tests.
- Code review: skipped (ce-code-review unavailable). Relevant files are untracked,
  no staging/publication is authorized, and the available review connector only
  reads PR CI. Focused source reviews above do not substitute for a formal PR review.

## Story accounting and next work

SCF-101 is In Review for this approved experimental route; owner acceptance alone
closes it. SCF-100 remains In Progress: capture-safe outlines, representative
stack/edge behavior and general visible-surface recovery are unfinished. The raw
ambiguity guard deliberately withholds uncertain cards; it is not stack recovery.
SCF-088 remains In Progress with an explicit evidence gap: twelve displayed names
unverified, 34 physical targets unknown, one exposed recording group and no
continuous negative-time denominator. No threshold sweep or frozen release criteria
is claimed. Original 95% precision remains a target. SCF-102 pinning/stability and
SCF-137 candidate choice remain future work; reading hold is narrower.

Next bounded work: collect verified readable development positives and negative
intervals for calibration; validate the live route on actual permitted players;
design capture-safe outlines before drawing any in-page marks. No second-VOD
pixels, training or new artwork downloads are required by this delivery.
