# SCF-099 — local runtime delivery, 2026-10-22

[Board](kanban.md#scf-099) owns current state. The authorized bounded increment is
implemented and ready for owner review. It initializes the unchanged real models
and coherent bank in the private extension; it does **not** yet analyze captured
video frames or show predicted cards. SCF-100 owns that connection.

## Delivered boundary

- Reuse CardVision browser `loadRelease` and its dependency closure directly from
  clean commit `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`. No full upstream fork,
  source rewrite, geometric acceptance change or architecture replacement.
- Pin ORT Web 1.29.0 and esbuild 0.28.2 in the extension lockfile. ORT stays out of
  the Python workspace. Ordinary `npm ci --ignore-scripts` succeeds.
- Keep the normal `dist` capture build model-free. `build-private.mjs` creates a
  fresh **external** package from the audited checkout and reviewed local inputs.
  Models, bank and private build never enter Git. The CLI refuses an existing
  output, escaping asset symlinks, dirty/wrong upstream revision, oversized files
  and mismatched release seals. Local input size is capped before allocation.
- A dedicated extension worker owns the upstream loaded release and model sessions.
  The upstream detector and embedder both run real warm-up forwards before Ready.
  A session retains one worker; repeated initialization for the same live session
  reuses it. Stop requests disposal, then terminates; a 500ms deadline also terminates
  an unresponsive worker. Old replies/cleanup cannot revive or terminate a replacement.
- Fetch only six exact extension-local artifact URLs, with credential omission,
  redirect refusal, deadlines, bounded streaming reads and SHA-256 checks. The
  pinned release document is also hashed; upstream checks its self ID, runtime
  version, model/bank/preprocessing/groups/catalog agreement. No card-art URL is fetched.
- Panel state exposes only validated runtime phase, release ID, actual backends and
  reference count. It cannot choose URLs, models or files, execute code or start
  capture. Status text uses textContent and never presents similarity as probability.

Private CSP permits **self-only** connections, self-only workers and WASM compilation.
It permits no Internet hosts, remote executable scripts, blob script workers,
page-world bridge or native messaging. Capture permissions are unchanged. The normal
capture build retains `connect-src 'none'`. This change does not claim that software
is cybersecurity-proof or that a complete public-release network/privacy audit ran.

## Native evidence

Chrome **154.0.8037.100** and Brave **1.97.59 / Chromium 155.0.8059.85**, both arm64,
were read from their actual version pages. Local Mac and owned fixture
`http://127.0.0.1:8890/`; no Magic footage/art was needed or captured for these checks.

| Check | Actual result |
| --- | --- |
| Original real detector + recognizer + bank, Chrome | Ready; WebGPU / WebGPU; 64 references |
| Same set, Brave | Ready; WebGPU / WebGPU; 64 references |
| WebAssembly-only derived release, Chrome | Ready; WebAssembly / WebAssembly; 64 references |
| Same WebAssembly-only release, Brave | Ready; WebAssembly / WebAssembly; 64 references |
| Chrome Stop / fresh-session restart | Capture off / models inactive, then models ready again |
| Brave Stop | Sharing ended; capture off / models inactive |
| Corrupt bank with unchanged pins, Chrome | Models unavailable; never Ready; capture remains explicitly stoppable |
| Panel-close cleanup with initialized models | Chrome and Brave sharing ended |
| Final restored original set, Chrome | WebGPU / WebGPU ready again; closing panel stopped capture |

These show initialization and warm-up, not tabletop predictions, accuracy, hover
latency, memory stability or universal site/browser compatibility. Status polling and
source/tests establish session reuse; no model was reloaded for each status request.
WASM-only execution is directly tested. A supplementary GPU-unavailable simulation
inside the owned test worker was interrupted by an owner browser change before
activation; it is **unrun**, not an automatic-fallback native pass. The upstream
provider-attempt/fallback code is retained unchanged; no browser GPU/security settings
were changed. The simulation was removed and the original worker/full inventory
restored. No capture was left running.

## Reproduced native close defect

Chrome emitted `{"path":"/panel.html","windowId":...}`; the prior guard accepted
only `panel.html`, so closing the panel left capture alive. The toolbar Stop still
worked. A temporary diagnostic listener in Scryframe's own worker established the
actual event shape; no webpage code or private pixels were read. Reload removed
that listener. A new regression failed before repair. Both exact path forms are
now accepted while other paths/tab/window/session mismatches are still rejected.
The repaired native close check ended sharing, including after real model startup.
The earlier technical-completion close claim did not cover this newly discovered
root-relative path case; this record corrects and supersedes that qualification.

## Private artifacts and reproduction

- Initial/native-tested package:
  `/Users/yureeh/scryframe-research/browser-extension-runtime-20261022`.
- Fresh final reproducible package:
  `/Users/yureeh/scryframe-research/browser-extension-runtime-final-20261022`.
- Evidence/controlled variants:
  `/Users/yureeh/scryframe-research/browser-runtime-qa-20261022`.
- Original coherent release `ebf9277e1a5194ee`; original release SHA-256
  `1b25be48ef932a8d505585b45378cb74472e9f3dc073a74bcc39925faa88711b`.
- WASM-only derived release `6754fe5aadf13c4e` changed provider configuration, not
  models/bank/thresholds. Its exact upstream build command/settings are in QA.
- `private-build.json` records source pin, exact dependency lock, bundled source
  inputs and **36 output-file hashes/sizes**. Final installed test package matches
  all 36 final output hashes. The only code change after model probes was clearing
  a stale model-ready caption on panel connection error; UI tests cover that boundary.
- Corruption/provider-simulation changes were confined to the disposable package.
  Bank, original release, config and worker were restored and hashes rechecked.
  Baseline inputs and owner footage/labels remained untouched.

From the extension directory, with fresh output path:

```bash
npm ci --ignore-scripts
npm test
node build-private.mjs \
  /Users/yureeh/scryframe-research/cardvision \
  /Users/yureeh/scryframe-research/browser-baseline-set-20261022 \
  /Users/yureeh/scryframe-research/NEW-private-extension-directory
```

Load that external directory as unpacked in the intended browser; reload after
intentional test-copy changes. Existing outputs are refused. It is a private test
artifact, not an approved distributable. No reference-art collections are packaged.

## Checks and review

- Locked uv sync, Ruff check, format check (248 files), strict mypy (113 sources)
  passed. Root pytest: **425 passed, 10 skipped**. The skips remain decoder tests
  isolated from the lightweight workspace and were already run externally in the
  preceding technical increment; no Python runtime code changed here.
- Clean locked npm install: 26 packages added, audit reported zero vulnerabilities
  at execution time. Strict TypeScript/build and **82 extension tests passed**.
- Owned 130-byte ONNX graph runs real ORT WASM in ordinary CI: `[1,-2,0,3.5]` maps
  to `[2,-4,0,7]`. It contains no trained weights or copyrighted media.
- Actual pinned release consumer: valid set accepted; corrupt bank, ORT-version
  mismatch and a re-sealed/self-ID-updated bank with wrong recognizer identity
  rejected. This tests compatibility beyond merely rejecting a bad file hash.
- Packaging: sparse oversized detector refused before output creation, existing
  package refused without modification, all 36 recorded output hashes verified.
- Regression tests cover worker reuse, late results, failure/timeouts, 500ms
  unacknowledged disposal and replacement-session survival, local URL/size/hash
  boundaries, UI freshness and the observed `/panel.html` event.
- Independent local manual review checked worker cancellation/security/packaging.
  It found the pre-allocation size gap, now fixed and verified, and recommended
  the missing-disposal-ack regression, now added and passing. No required-fix
  finding remains. A manual simplification scan retained the small boundaries and
  proof tests; no speculative caching or generic worker framework was introduced.

Code review: skipped (ce-code-review unavailable). The dedicated skill returned a
failed receipt because its diff workflow excludes untracked source without staging;
this checkout's Scryframe files remain untracked and review was read-only. The
supplemental independent manual review and parent's boundary scan were completed;
no completed dedicated-review receipt is claimed. Failed receipt:
`/tmp/compound-engineering-501/scf099-_0cm2pao/review.json`.

Recovered operational failures: an initial build-script write used an incorrect
relative path; it was corrected. Native picker actions raced their UI transitions;
actual load was verified afterward. New worker tests initially failed because the
implementation did not exist. The native close-path regression failed before its
patch (and caused one following test's shared-state failure); the final suite passes.
No failed/unrun check is counted as passing.

## Attribution and limits

CardVision is Raymond Yang / JuicyKaraageTCG's Apache-2.0 implementation. Its source
LICENSE/NOTICE and model-specific LICENSE/NOTICE/PROVENANCE/TRADEMARK files are
retained in private builds; original source is bundled without modification.
Scryframe adapters/package boundaries are original local code; no repository-wide
license has been assigned. ORT Web declares MIT in its exact package/banner; the
published [versioned license](https://github.com/microsoft/onnxruntime/blob/v1.29.0/LICENSE)
and [third-party notices](https://github.com/microsoft/onnxruntime/blob/v1.29.0/ThirdPartyNotices.txt)
are retained separately because the npm package omitted those full files. esbuild's
linked legal comments are kept. Public component/artwork/model/bank distribution
review remains mandatory; preserving notices is not distribution authorization.

No new training, reference-image download, footage access, root infrastructure,
commit/push or publication. The bank remains 64 rows / 71 catalog entries, not the
larger coverage target. SCF-100 still needs live player frames, fresh results and
raw-overlap abstention; geometric stack recovery remains offline feasibility only.
