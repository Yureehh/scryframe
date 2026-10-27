# Scryframe bounded annotation and evaluation completion — 2026-10-22

The owner asked to finish the current technical stories before rushing ahead with
browser models. This increment closes concrete resource/reporting/review gaps for
the existing bounded pilot. It does not require production-scale accuracy before
an experimental browser integration and does not claim that accuracy exists.
The canonical board remains the authority for state and acceptance; no board or
previous source labels were edited by this unit.

## Delivered inputs and annotation review

Private generation:
`/Users/yureeh/scryframe-research/evaluation-foundation-20261022`.

- Frozen 12-frame / 106-point development manifest, 64-entry bank, catalog and
  acceptance settings, with full hashes and frame/source paths in `frozen-inputs.json`.
- Explicit development-only partition descriptor in `partition-policy.json`:
  Ghent is already development-exposed; train/final-test manifests do not exist.
  Recording 2862619311 remains an unopened historical-Modern candidate, not a
  falsely certified independent final test.
- `annotation-bundle.json` binds the point manifest, two-frame polygon manifest
  (six clear face quads, one back and twelve ignore regions), pre-existing three
  overlap-pair exposed-surface plan, source review and semantic roundtrip checks.
- Actual pinned manifest validation and semantic read/write/read roundtrips pass
  for both formats. Unknown identities and approximate hidden extents remain explicit.
- A separate assistant source-review pass checked an occluding die over a card,
  front/rear repeated lands, legible Forest despite model abstention, an unresolved
  rotated card and the six-face polygon overlay. This was not a blind human
  agreement study; no model candidate became truth or new identity was inferred.
  The temporary gameplay contact sheet was deleted after review.

This is a bounded annotation package, not an exhaustive whole-board corpus.
Fanned/touching/partly hidden regions that lack reliable boundaries remain explicitly
uncertain/ignored; positive all-instance recovery is a later runtime evaluation,
not something this annotation delivery silently asserts. Exact printing/artwork
are not scored where pixels do not establish them. Owner originals remain identical
to `ghent-owner-labels-checkpoint-20261022`.

## Actual unchanged-model outcomes

Three new full CPU hover runs reproduced **all 106 point events exactly** compared
with the previous 64-bank run. Models, bank, preprocessing and thresholds stayed
unchanged; upstream checkout is clean at
`b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`.

| Slice | Actual point accounting |
| --- | --- |
| All 106 points | 6 correct, 2 abstained, 5 catalog gaps, 35 unknown identities, 57 suppressed nonfaces, 1 shown on a nonface |
| Physical tabletop, 73 points | 6 correct, 1 abstained, 34 unknown identities, 32 suppressed nonfaces |
| All displayed identities | 19 total: 6 verified correct, 1 verified incorrect nonface display, 12 unverifiable |

`bounded-evaluation-report.json` adds source, readability, annotation-origin and
selected-proposal-size slices. Proposal size is clearly labeled as model-derived,
not ground-truth size. Missing selected proposals stay in their own bin. Exact
printing/artwork, video-time false-tooltip frequency and cross-recording
representative accuracy remain unscored with explicit reasons. The report does not
turn the seven verified displayed outcomes into overall precision while twelve
other displayed identities have unknown truth.

## Localization and quality evidence

A newly validated two-frame detector run uses the same coherent 64-bank configuration.
At the unchanged 0.3 detector operating point, all six clear face targets and the
one back are found; two unmatched face proposals occur in the interview negative
scene. Ignored areas remain neutral, not true negatives or proof of all-card recall.

For the six manually outlined face targets, all short sides are in the 64–127 px
bin. Mean box IoU is **0.8887**; mean polygon IoU is **0.8881**. The marker-obscured
example is separately reported (box IoU 0.7883, polygon IoU 0.7824); the five other
reviewed clear outlines are separate. No small/large-card or broad image-quality
coverage is implied merely by having a slicing implementation.

The pinned upstream group-bootstrap implementation is reused. Its known-result
fixtures passed, including within-group correlation, single-group unavailability,
paired differences and identity-safe hover behavior. With one recording group,
confidence intervals correctly remain unavailable; events are not treated as
independent frames. Upstream exact-binomial outputs are retained in its reports
but are not adopted as valid independent-event confidence for this pilot.

## Repeated CPU resource workload

Fresh process/model sessions per run; upstream CPU provider with two intra-op
threads / one inter-op thread; auxiliary BLAS thread caps one. Twelve 1920×1080
frames, 106 points, seed zero and 1,000 grouped bootstrap draws per run.

| Run | Whole CLI wall time | Peak process RSS | Frame pipeline p50 | Frame pipeline p95 |
| --- | ---: | ---: | ---: | ---: |
| 1 | 2.295 s | 326,746,112 bytes | 136.10 ms | 215.46 ms |
| 2 | 2.181 s | 337,870,848 bytes | 136.55 ms | 219.21 ms |
| 3 | 2.184 s | 342,261,760 bytes | 135.60 ms | 214.73 ms |

Thirty-six frame executions reuse twelve unique frames; they are not thirty-six
independent examples. Whole-process time includes initialization, decoding,
inference and reporting. Frame timings cover `Pipeline.analyze` and exclude image
decoding/browser capture. RSS is Darwin `/usr/bin/time -l` peak bytes for each CLI
process. These are fresh sessions, not cold OS file caches or an isolated idle
machine benchmark. Concurrent desktop activity can affect timings. No browser,
WebGPU/WASM or final responsiveness claim is made.

`resource-repeats.json` retains exact commands, per-frame times, output hashes and
full configurations. `delivery-verification.json` hashes the scripts and reports.
Reproduction uses retained models/frames and fresh output destinations; no artwork
or other media needs to be downloaded. Current generation outputs are exclusive.

## Checks and recovered failure

- Actual pinned manifest validation: 12 point rows and 2 polygon rows passed.
- Both semantic import/export roundtrips passed.
- Pinned upstream statistics/hover fixtures: **30 passed in 0.16s**.
- Scryframe accounting fixtures: **5 passed in 0.12s**.
- Three measured CPU runs: identical outcomes for all 106 points.
- Owner-label/checkpoint equality and clean upstream pin verified afterward.

Initial polygon-manifest validation rejected the temporary `.png` source-review
sheet beside text manifests. The following evaluation had still run; its output
was explicitly invalidated. After the reviewed crop was deleted, both manifests
validated and evaluation was regenerated in `detector-run-validated`. Only that
validated detector result is authoritative. No failed command is represented as
having passed. No repository code, models, thresholds, source labels, second-source
pixels, dependencies or training state were changed.

## Exact closure assessment

- **SCF-082:** bounded annotation/review/import-export delivery is now reviewable
  using the combined point/quad/exposed-surface bundle. Unknowns are a legitimate
  output, not an automatic reason to demand an exhaustive corpus. Broader fanned/
  touching-card positive coverage and human agreement remain later evaluation needs.
- **SCF-084:** the technical evaluation/accounting delivery now has source/size/
  readability slices, scoped localization, known-result grouped-statistics fixtures,
  repeatable CPU timing/memory and explicit unavailable metrics. Group CI being null
  for one group is correct handling, not an unimplemented calculator. Full recording
  split certification in SCF-083 remains a separate prerequisite/route decision.
- **SCF-086:** the explicitly allowed exploratory-cohort execution is now frozen,
  repeated, resource-measured and reproducible. That bounded run can be reviewed
  without claiming production accuracy. Dependency acceptance and the decision on
  how the development-only route satisfies SCF-083/084 remain with the owner/root.

This unit recommends reviewing the bounded technical deliveries rather than keeping
them open solely for representative public-release accuracy, while retaining all
limits above. It does not silently rename a locked-test requirement to Done or
claim the final train/dev/test split exists. The release evaluation, calibration,
source diversity and model-training decisions remain separate explicit work.
