# SCF-099 — private browser runtime increment

**Delivery:** [Implemented and verified, 2026-10-22](runtime-delivery-20261022.md).
The original plan/preparation below remains historical; the board owns state.

The owner authorized proceeding after the technical cleanup. This is the next
single active story, not completion of live recognition. The immediate consumer is
the existing extension-owned capture session; no new backend or tracker is needed.

## Prepared artifact set

The pinned CardVision `build-release` command succeeded on the already approved
local detector/recognizer, coherent 64-row Magic bank, identity groups, catalog and
unchanged acceptance settings. Private generation:
`/Users/yureeh/scryframe-research/browser-baseline-set-20261022`.

Release ID `ebf9277e1a5194ee`, release-file SHA-256
`1b25be48ef932a8d505585b45378cb74472e9f3dc073a74bcc39925faa88711b`.
`preparation.json` records all source paths, actual sizes/hashes and exact successful
command. LICENSE/NOTICE/PROVENANCE/TRADEMARK files were preserved. No download,
artwork, reference image, training or publication occurred. The 7.8 MB model pair
was copied locally; baseline originals remain unchanged. This is an upstream
compatibility manifest, not a public release or initialized browser runtime.

Reproduce in a fresh external generation: copy those exact verified input files
with exclusive output creation, then run:

```bash
research_root=/Users/yureeh/scryframe-research
artifact_root="$research_root/browser-baseline-set-20261022"
"$research_root/cardvision/.venv/bin/python" -m cardvision build-release \
  --detector "$artifact_root/detector.onnx" \
  --recognizer "$artifact_root/recognizer.onnx" \
  --bank "$artifact_root/bank.json" \
  --catalog "$artifact_root/catalog.json" \
  --accept "$artifact_root/accept.json" \
  --out "$artifact_root/reproduced-release.json"
```

Every input stays inside the release directory. Existing output is refused. Do not
use `--overwrite`; the release path does not change its content identity. Compare
the rebuilt document byte-for-byte; keep publication approval false. An actual
second build to `reproduced-release.json` passed byte-for-byte equality, recorded
in `reproduction.json`; that output now exists and must not be overwritten.

## Implementation boundary and order

1. Reuse selected browser loader/pipeline sources from clean CardVision commit
   `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`; inspect its actual release contract,
   retain Apache source notices and document any adapter changes. Do not fork the
   full extension or rewrite its recognizer.
2. Pin ORT Web 1.29.0 to match the upstream release contract, audit the selected
   distribution files/notices and bundle executable JS/worker/WASM. Keep the real
   private artifact package separate from the normal fixture build and Git.
3. Restrict model/bank loading to fixed extension-owned paths, bounded actual
   byte counts, hashes and coherent contracts. Add corruption/version mismatch
   tests; never accept page-provided model URLs or use a remote script fallback.
4. Initialize in an extension-owned compute worker once per session, run a small
   real model operation, record WASM/backend behavior in Chrome/Brave and dispose
   resources on Stop, failure and cancellation. Test late completion after Stop.
5. Only then connect captured player frames under SCF-100. Preserve document,
   session, frame and geometry freshness plus the all-raw-hit overlap guard.

The normal capture-build CSP deliberately blocks fetch/WASM model initialization. This story must
review the narrow changes actually needed for bundled local bytes (`connect-src
'self'`, WASM compile permission and worker sources as required by the chosen ORT
bundle), without Internet hosts, blob script workarounds or remote executable code.
Do not weaken security merely because a default upstream demo assumes a web page.

## Definition of done

Actual Chrome/Brave session initializes the coherent local set, reuses it across
requests, reports the real backend, rejects corrupt/incompatible assets and frees
models/worker on every tested stop/failure path. Deterministic small graph fixtures
cover ordinary CI without copyrighted media; private real-artifact evidence covers
actual model execution. No similarity score becomes a correctness probability.

The current set has 64 reference rows. The larger pilot target remains future
catalog-coverage work; no 500-card support claim follows. Full stack geometric
recovery, camera-change stability and card preview details are later integration
work, not hidden inside initialization.
