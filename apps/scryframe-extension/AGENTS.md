# Scryframe extension instructions

Read `products/scryframe/AGENTS.md`, the selected story and
`docs/architecture/scryframe/README.md` before changes. Strict TypeScript, MV3
for Chromium; keep the normal synthetic/model-free build distinct from private
packaging. Real assets and builds stay outside Git.

## Runtime boundaries

- Reuse pinned CardVision and ONNX Runtime Web, including WebGPU/WASM fallback;
  do not rewrite upstream inference or silently change model/bank/threshold pins.
  The accepted baseline is tau 0.70, margin 0.05. A contoured box is not an identity.
- Start requires an explicit extension gesture and current-tab authorization.
  Validate messages, sender context, tab/document/session/generation/sequence and
  bounds. No page-world privileged bridge, remote executable code, frame upload,
  audio capture, persistent frame storage or broader host-permission shortcut.
- Isolated scripts provide geometry and the authorized direct-video read path;
  Chromium offscreen owns capture/decoding and a worker owns inference. Firefox’s
  private runtime belongs to its sidebar with an authenticated per-window port,
  not a broadcast RPC. Do not accidentally activate or advertise the postponed port.
- Keep one analysis in flight, bounded acquisition/transport and two-second result
  freshness from acquisition. Stop, navigation, source/geometry changes and stale
  sessions must invalidate pending results and release session-specific resources.
  Stop during loading cannot resurrect Ready or an old preview.
- Outlines are direct-video-only. If that source fails after outlines appear,
  remove them and pause; a fresh activation may use tab capture without outlines.
  Never silently feed overlays into inference or bypass CORS/DRM restrictions.
- Ambiguous exposed surfaces may abstain. An accepted identity, confidence or box
  size cannot establish stacking order. Do not infer fully hidden card contents
  or implement dice interpretation. Recovery stays sequential, bounded and subject
  to the same target, freshness and Stop guards as the original pipeline.

## UI, assets and checks

- One image-first preview with Scryfall link. Keep compact accessible controls,
  meaningful tooltips, keyboard dismissal, pin/unpin, pause/resume and Stop/close.
  Pause leaves capture on; close must Stop. Keep privacy/experimental limitations
  in the appropriate documentation, not a permanent diagnostic panel.
- Accepted previews may fetch reviewed Scryfall image URLs with origin, credential,
  referrer, timeout and size restrictions. Preserve artist/copyright information.
  No unsanitized metadata HTML or page-provided fetch authority.
- Verify exact local asset paths, byte bounds, hashes and compatible release IDs.
  Never reuse stale banks across model upgrades or reuse upstream extension keys.
  Keep distribution notices and the approved five-dot icon.
- Run `npm test` for strict build and extension tests. Cover hostile/oversized
  messages, stale results, overlaps, worker/source failures and cleanup where
  affected. Simulated tests are not native browser/OS evidence; do not report
  a successful drag as a natural-hover latency measurement.
- Before replacing installed artifacts, verify the reviewed set, retain rollback
  and follow `docs/runbooks/scryframe/review-archive.md`. Native QA installations
  must not remain capturing or competing with the selected daily build.

Consult the board and dated receipts for the active private/public artifacts.
Full pre-consolidation text is preserved in
`docs/planning/scryframe/instruction-history-20261116.md`; it is history, not current
instructions. Acceptance of code or a private candidate is not public-store approval.
