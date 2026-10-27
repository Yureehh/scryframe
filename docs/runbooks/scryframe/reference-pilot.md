# Private English reference pilot — 2026-10-22

This is a bounded preparation experiment, not tabletop accuracy or a browser model
release. Read the product instructions and current board first. No training or
publication is authorized. Japanese images and mass reference acquisition are deferred.

## Inputs and measured result

The owner approved a minor batch of commonly played Modern cards. The first two
embedded decklists in [Wizards’ Modern report](https://www.magic.gg/news/metagame-mentor-modern-developments-at-five-2026-fall-regional-championships)
provide 62 distinct names: Ghent champion Broodscale and LA champion Azorius Chant.
This is an explicit two-archetype pilot, not the whole Ghent field or a statistical
sample of printing popularity. Raw deck counts and source hash are in the external
`modern-minor-batch-input-20261022.json`. Each list was checked to total 75 cards.

Selection joins names to the existing Modern snapshot, rejects ambiguous Oracle IDs,
and selects one ordinary early English paper printing per supported card using
promo/full-art/textless/frame-effect flags, release date, then printing UUID. It
retains the chosen Oracle/printing/illustration identities; it does not merge by
name. Urza’s Saga (saga) and Sink into Stupor (multi-face) are explicitly excluded
by the present layout policy, leaving 60 cards. Important tabletop coverage remains
missing, including alternative arts and all other cards outside this pilot.

Acquisition: 6,269,342 bytes across 60 images in 70.58 seconds, sequentially. Only
current Scryfall `normal` full-card URLs were fetched; this is an internal reference
choice separate from public image display. MIME, decoding, dimensions, URL/redirect
origin, hashes, byte bounds and free-disk reserve were checked. Maximum 256 images,
3 MiB each, at least 125 ms between requests, 2 GiB disk reserve, three attempts,
20-second request timeout. Unsupported Retry-After values stop for operator retry;
there is no mass job, silent fallback or automatic resumption of a partial batch.

CardVision pin b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc built the bank on CPU
using the unchanged recognizer/full128 and its original 16 deterministic views.
60 × 128-dimensional fp16 rows, 27,580-byte JSON bank; first build 5.88 seconds,
repeat 6.25 seconds with byte-identical bank and group documents. Decode, finiteness,
unit norms, IDs and image-hash round trips passed. Upstream suspect checks reported
no shared images, placeholders or nearly identical cross-identity rows. These are
reference preparation measurements, not recognition precision or hover latency.
Bank SHA-256: 54da0f508f7af0697819b573ea0991f6b11a6088fe6a68edaa9903db0de5266d.

After those checks all 60 image files were deleted under the owner’s retention
instruction. `cleanup.json` records deletion; URLs, credits, SHA-256, acquisition
source, normalized metadata and bank provenance remain. No derived image files were
persisted by bank construction. Banks and model binaries remain private outside Git.

## Reproduction commands

Run from the Strixia root, using the already pinned external interpreter. Each output
must be fresh. This example uses new `repro` names and will acquire the small batch
again: apply only while the owner’s bounded acquisition approval remains in scope.
Verify returned image hashes against the prior reference manifest before treating a
reacquisition as the same experiment. A changed Scryfall image requires a new generation.

```bash
SCF_RESEARCH=/Users/yureeh/scryframe-research
uv run --no-project --python "$SCF_RESEARCH/cardvision/.venv/bin/python" python scripts/scryframe/acquire_reference_batch.py "$SCF_RESEARCH/modern-selection-20261021/source.jsonl" "$SCF_RESEARCH/modern-minor-batch-input-20261022.json" --output "$SCF_RESEARCH/reference-repro"
uv run --locked --all-packages scryframe-catalog "$SCF_RESEARCH/reference-repro/source.jsonl" --selection "$SCF_RESEARCH/reference-repro/selection.json" --output "$SCF_RESEARCH/catalog-repro"
uv run --no-project --python "$SCF_RESEARCH/cardvision/.venv/bin/python" python scripts/scryframe/check_catalog_contract.py "$SCF_RESEARCH/catalog-repro" --output "$SCF_RESEARCH/contract-repro.json"
uv run --no-project --python "$SCF_RESEARCH/cardvision/.venv/bin/python" python scripts/scryframe/build_reference_bank.py "$SCF_RESEARCH/reference-repro" "$SCF_RESEARCH/catalog-repro" "$SCF_RESEARCH/baseline-models-v010-20261022" --output "$SCF_RESEARCH/bank-repro"
```

The bank wrapper verifies the actual recognizer hash and clean upstream pin, validates
local image hashes and rewrites only its private runtime catalog to relative image
paths. The first attempt used absolute paths and the upstream parser correctly
rejected them; the fix was relative paths beneath the validated local image directory.
Failed staging output was removed, then both corrected builds passed. It never uses
the upstream downloader or remote art URLs during embedding. A repeated output path
is refused; a missing/changed image fails closed. After verified work, delete only
that batch’s image files and write a cleanup record retaining the manifest.

## Next: real recordings

External `footage-permissions-20261022.json` records owner attestations for retain/
annotate scope, separate from unknown training rights and unapproved redistribution.
Metadata was obtained without video downloads using ephemeral Python 3.12 with
`yt-dlp==2026.8.19 --ignore-config --no-playlist --skip-download --dump-single-json`.
No cookies, credentials or browser impersonation were used. Signed media URLs were
not retained; only safe source summaries remain.

- Ghent 2897999610: RC GHENT DAY 2, uploaded 2026-10-11; 10,050 seconds.
- Modern 2862619311: Prima Tappa LEGA MODERN 2015, uploaded 2026-09-01;
  19,090 seconds. Do not infer a historical format restriction from its title alone.

These titles/dates support distinct-event candidates, not yet independently inspected
camera feeds. Same uploader does not force the same group; duplicated footage does.
Verify overlap before freezing recording groups. Next bounded step: inspect/sample
Ghent development footage, annotate readable/unknown boxes without guessing, retain
an independent source for held-out comparison, then evaluate the unchanged bank.
Do not tune thresholds on the held-out source or call a 60-card reference test
representative tabletop accuracy. Full recordings are hours long; prefer bounded
segments using upstream fetch/annotation tools, without bypassing access restrictions.

## Approved Modern-500 generation — SCF-140

The owner accepted SCF-139 on 2026-10-24 and authorized exactly its 500 frozen
English printing choices. The existing downloader now supports 500 references,
requiring the frozen manifest above 256; input bulk/name/printing/image hashes
and identities must agree before network access. Limits: 128 MiB image bytes total,
3 MiB/image, 2 GiB free reserve. These are acquisition limits, not release rights.
The manifest remains immutable; owner acceptance is recorded separately on the board.
The external Python 3.10 environment uses streaming SHA-256 rather than the
Python 3.11-only `hashlib.file_digest`. Root code remains Python 3.12.

```bash
SCF_RESEARCH=/Users/yureeh/scryframe-research
uv run --no-project --python "$SCF_RESEARCH/cardvision/.venv/bin/python" python scripts/scryframe/acquire_reference_batch.py "$SCF_RESEARCH/bulk-20261021-verified/source.jsonl" "$SCF_RESEARCH/modern500-selection-20261023/names.json" --selection-manifest "$SCF_RESEARCH/modern500-selection-20261023/selection-manifest.json" --allow-single-faced-sagas --output "$SCF_RESEARCH/modern500-references-20261024"
uv run --locked --all-packages scryframe-catalog "$SCF_RESEARCH/modern500-references-20261024/source.jsonl" --selection "$SCF_RESEARCH/modern500-selection-20261023/selection.json" --allow-single-faced-sagas --output "$SCF_RESEARCH/modern500-catalog-20261024"
uv run --no-project --python "$SCF_RESEARCH/cardvision/.venv/bin/python" python scripts/scryframe/check_catalog_contract.py "$SCF_RESEARCH/modern500-catalog-20261024" --output "$SCF_RESEARCH/modern500-contract-20261024.json"
uv run --no-project --python "$SCF_RESEARCH/cardvision/.venv/bin/python" python scripts/scryframe/build_reference_bank.py "$SCF_RESEARCH/modern500-references-20261024" "$SCF_RESEARCH/modern500-catalog-20261024" "$SCF_RESEARCH/baseline-models-v010-20261022" --output "$SCF_RESEARCH/modern500-bank-20261024"
```

These exact outputs are exclusive; reproduction requires fresh generation paths
and renewed acquisition within the approved scope, never overwriting retained work.
After verified bank/image round trips, delete only this generation's original and
derived images and retain cleanup evidence, URLs, hashes and the recipe. SCF-141
separately owns paired evaluation and private browser installation; the 64 bank
stays unchanged. No training or reserved-source access belongs to this operation.

## Complete Modern generation — SCF-143

The accepted inventory/proposal/approval/opening budget are external under
`/Users/yureeh/scryframe-research`. Keep the 64/66/500 controls unchanged.
Run metadata projection with the workspace Python:

```bash
uv run --locked --all-packages python -m strixia_scryframe.complete_projection \
  /Users/yureeh/scryframe-research/modern-complete-inventory-20261025-reviewed \
  --output /Users/yureeh/scryframe-research/NEW-complete-projection
```

Acquire with the pinned external interpreter (Pillow remains outside the workspace):

```bash
/Users/yureeh/scryframe-research/cardvision/.venv/bin/python \
  scripts/scryframe/acquire_reference_batch.py \
  --inventory /Users/yureeh/scryframe-research/modern-complete-inventory-20261025-reviewed \
  --approval /Users/yureeh/scryframe-research/modern-complete-owner-approval-20261025.json \
  --opening-budget /Users/yureeh/scryframe-research/modern-complete-budget-opening-20261025.json \
  --workdir /Users/yureeh/scryframe-research/NEW-complete-acquisition-work \
  --output /Users/yureeh/scryframe-research/NEW-complete-references \
  --until-complete
```

For resume use the same hashed inputs/workspace and add `--resume`; do not start a
second writer. `--max-new 64` runs a small slice without publication. The complete
mode caps slices at512, transfers at four, cumulative image bytes/time at the owner
approval and each process slice at ten minutes. Failed/abandoned requests stay
charged. A SIGALRM/abrupt termination leaves a resumable reserved checkpoint; no
partial output is advertised complete. Inspect the recorded cause before retrying
an HTTP/decoder/source/budget failure. Never increase a cap or reset charges.

Bank construction (after complete references exist):

```bash
/Users/yureeh/scryframe-research/cardvision/.venv/bin/python \
  scripts/scryframe/build_reference_bank.py \
  /Users/yureeh/scryframe-research/modern-complete-references-20261025 \
  /Users/yureeh/scryframe-research/modern-complete-projection-20261025-v2 \
  /Users/yureeh/scryframe-research/baseline-models-v010-20261022 \
  --complete-approval /Users/yureeh/scryframe-research/modern-complete-owner-approval-20261025.json \
  --opening-budget /Users/yureeh/scryframe-research/modern-complete-budget-opening-20261025.json \
  --base /Users/yureeh/scryframe-research/modern500-bank-20261024/bank.json \
  --output /Users/yureeh/scryframe-research/NEW-complete-bank
```

The build uses the original recognizer/full128/16 views, CPU provider and a shared
cumulative clock. One build reserves at most three hours from the remaining approved
time. Failure leaves the input images available; rebuild starts from local inputs,
not a claim of resuming an unfinished embedding pass. No missing images are skipped.
After exact coverage/finite vectors/art-version/identity checks pass, inspect the
provenance and remove artwork from both published references and acquisition-work
images, including owned temporary subdirectories. Retain manifests/hashes/recipes,
never delete gameplay/labels or original control banks. Do not install or publish
this generation until the comparison/release gates are satisfied.

The 2026-10-25 generation completed and its two image directories are now empty;
see [actual result and cleanup](../../planning/scryframe/complete-modern-transfer-20261025.md#banco-completo-verificato-e-pulizia).
Keep this historical generation immutable. Its retained manifests/checkpoint are
provenance, not permission to download deleted images again through resume.
