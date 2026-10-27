# Ghent development sample and annotation handoff

## Current handoff

The owner subsequently instructed the assistant to take over labeling and continue.
Original owner labels and their checkpoint remain preserved. Assistant label generations
are separate; the original center-mode browser tab/server remain available. The
completed increment now includes 51 manually targeted hover points, a blind second
visual/name-reading pass, an unchanged-model exploratory probe and a controlled
60-to-62-card bank comparison. See the findings below. Earlier handoff notes describe
the initial workflow; they do not require the owner to finish labels personally.

## Executed scope — 2026-10-22

The owner authorized the next bounded research step and confirmed that they are
personally annotating the local labeler. Do not overwrite/reset their labels or
stop the running tool while they work. Earlier In Review stories are not silently
accepted by this continuation.

`sample_tabletop_pilot.py` reused clean CardVision commit
b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc, its `download_video` section downloader
and timestamp-aware `VideoReader`. Installed only pinned yt-dlp 2026.8.19 into the
external Python 3.10.17 inference environment; no shared workspace dependency added.
The updated freeze is external `inference-with-downloader-freeze-20261022.txt`.

Three fixed Ghent development timestamps (1800, 4800, 7800 seconds) were selected
before inspecting frames, spanning the VOD. Each fetch requested only the six-second
surrounding segment. Temporary clips were deleted after reading the frame. Extraction
finished in 18.15 seconds with three 1920 × 1080 PNG frames. This is an exploratory
sample, not a statistically representative cohort. Short cuts can differ by a frame
from whole-video decoding; saved pixels and hashes are the evaluation inputs.

The script requires section support (no whole-video fallback), clean upstream pin,
a fresh generation path, 2 GiB disk reserve plus 256 MiB working allowance, at most
64 MiB per output file via the macOS/Unix resource limit and a 90-second deadline
per child process. A failure stops the batch without retries; failed private staging
is removed. Timeout kills the child process group, including FFmpeg. Only fixed
approved video/times are accepted. Failure diagnostics redact signed HTTP URLs.
No cookies, browser-account access, DRM bypass or persistent clips are used.

External generation:
`/Users/yureeh/scryframe-research/ghent-development-sample-20261022`.
Its sampling-provenance.json and frozen extraction-source.py retain actual source,
source revision, file hashes, timestamps and request sections. The source copy is
from the executed version; later surgical improvements add exclusive PNG creation,
redacted failure diagnostics and BrokenPipe-safe progress output. They do not change
successful frame decoding. No second footage download was performed to test those
non-pixel changes.

| Time | Observed condition | Limits |
| --- | --- | --- |
| 1800s | Overhead tabletop, many rotated/overlapping cards, tokens/alternate art, broadcast card previews and chat overlay | Tiny or covered faces may be unnameable; mostly covered strips are not separate census centers |
| 4800s | Another overhead match, fewer table cards, sleeves and hand occlusion, large broadcast previews | Living End-side cards are largely outside the two-archetype pilot; do not guess identities |
| 7800s | Player camera close-up, sleeved cards in hand, no readable tabletop faces | Useful unsupported/readability condition; card backs are not necessarily an empty frame |

These are three frames of one event/recording group. The September league source
2862619311 remains an untouched held-out candidate, not a validated final-test
partition. Event metadata is consistent with a separate event, but no visual overlap
audit or locked split is complete. No frame-count-based confidence claims.

## Open the annotation tool

A loopback-only server is running at <http://127.0.0.1:8097/>. Its current mode is
`center`, role `development`, with no art previews or model prefill. The owner is
using its actual upstream UI; preserve all saved work. To restart only after that
server has been intentionally stopped:

```bash
SCF_RESEARCH=/Users/yureeh/scryframe-research
uv run --no-project --python "$SCF_RESEARCH/cardvision/.venv/bin/python" python "$SCF_RESEARCH/cardvision/labeler/serve.py" --mode center --role development --sample "$SCF_RESEARCH/ghent-development-sample-20261022/sample.json" --catalog "$SCF_RESEARCH/modern-english-minor-catalog-20261022/cardvision.json" --labels-dir "$SCF_RESEARCH/ghent-development-labels-20261022" --port 8097
```

Click the center of each face-up card; Shift-click each face-down card. Do not mark
mostly covered strips as separate centers. Follow the upstream on-screen protocol;
uncertainty is not a license to invent a card or a hidden center. The census records
positions, not final identities. Confirming centers does not finish the naming pass.

After the owner finishes, review the center census and add identities using upstream
`verify --all-blind`, without model proposals. Readability must be judged from the
crop before any name suggestion. Use Unknown for unnameable cards; exact printing
or artwork certainty is separate. The bank has only 60 cards and excludes even
Urza’s Saga and Sink into Stupor. A readable identity outside it is an explicit
catalog miss, not an incorrect ground-truth guess or a detector failure.

`center` labels support hover outcome/coverage evaluation. They are not exhaustive
bounding boxes and cannot establish detector precision/recall at an IoU threshold.
A separate box/quad pass is needed for detector metrics, and seeded random/background
points are needed for meaningful off-card tooltip behavior. Do not label partial
centers as exhaustive negative/background frames.

## Export and evaluation gate

The reviewed point manifest and exploratory model runs are now present (see below).
They do not satisfy the final evaluation gate. Saved frames must stay paired with
their reviewed label version before any further inference. Do not export or rename the owner's active files automatically.
Use upstream export/validate/evaluate commands, preserving raw labels and export
hashes; source role `extra` is the upstream export default, not a train/test decision.
Preserve one explicit development group and keep held-out data out of calibration.

Upstream `cardvision evaluate` already provides hover/crop/detector reports and
recording-group bootstrap statistics. Its tests for hover, events, stats, CLI and
detector passed: 117 tests in 6.16s. These are synthetic software checks, not Magic
results. Unknown/unlabeled faces are counted outside scored rates, and rows whose
truth is absent from the runtime catalog can be skipped. Therefore the eventual
Scryframe report must also count unsupported/catalog-missing truth explicitly,
retain coverage denominators and distinguish no detection from acceptance abstention.
Do not silently inherit a filtered denominator or call similarity a probability.

With one evaluated recording group, group-aware confidence intervals are unavailable;
additional independent groups are needed for reliability claims. Freeze thresholds
from development evidence before inspecting a final test. Do not invent separate
training/development/test diversity from these three correlated frames.

No raw frames, reference artwork, labels, models or banks are published by these
commands. Reference originals from the previous bank job remain deleted. Retain the
permissioned gameplay frames only for the active private evaluation; remove them if
permission is withdrawn or that work no longer needs them.


## Assistant-labeled probe and findings

After "label yourself", the assistant preserved the user's original set plus
`ghent-owner-labels-checkpoint-20261022`, and created separate annotation candidates.
The final candidate is `ghent-blind-named-labels-20261022/labels.manifest.jsonl`.
It is a **manually targeted point set**, not an exhaustive census or detection-box
set: 51 points over the three frames, 27 face targets (five named, 22 identity-unknown),
eight backs and 16 off-card points. Four named points are large broadcast previews;
only one is a named physical tabletop card. Do not pool these as tabletop accuracy.

A separate assistant inspected the original frames without model output and caught
two points located on dice. The owner then explicitly chose underlying-card hover
semantics. Those points therefore retain pixel-surface `die-on-card` metadata and
unknown underlying identities; they are not ordinary off-card false positives.
Original surface-based annotations and reports remain as superseded audit records.
No prediction was copied into ground truth.

A separate blind printed-name pass inspected 23 ordinary 3× gameplay crops without
model outputs. Hedge Maze was readable on the physical table. Cat Warrior (two
points) and Elemental were readable token labels, but those names do not uniquely
resolve a token's Oracle identity/stats/abilities. They remain identity-unknown and
unsupported, with printed text retained separately. The other 19 crop names could
not be read confidently. This is independent **assistant** review, not a human
benchmark-validation claim. Temporary crops were deleted after this pass; the
original three permissioned frames and crop geometry remain for audit.

The validator first refused frame symlinks under the text-only manifest directory;
frames were moved to a separate sibling FrameStore directory. It later rejected
spaces in a machine-readable `printed_label` attribute; compact tags fixed the
attributes, preserving original text in the sidecar. Final validation passed all
three rows against the 63-entry truth catalog. The truth catalog includes unsupported
truth without adding embeddings for it. Printing IDs are identity anchors, not
claims about the printing/art actually visible. Seasoned Pyromancer's supplementary
printing anchor was checked against the same source Oracle ID before remapping.

### Diagnose before training

The original unchanged-model probe produced no shown name at the four readable
broadcast previews. Raw evidence separates the causes:

| Preview | Original-bank finding | Interpretation |
| --- | --- | --- |
| Seasoned Pyromancer | Missing from 60-card bank | Catalog gap; chat covers the preview |
| Sink into Stupor | Missing; modal double-faced layout deferred | Explicit unsupported scope, not a trained-model failure |
| Haywire Mite | Correct top candidate, similarity 0.614823, below tau 0.62 | Acceptance abstention; do not lower threshold for one example |
| Ancient Stirrings | No raw detected box covers the point | Miss at this preview, not a measured global detector recall |

These internal similarities are not calibrated probabilities. The model also showed
names on unknown physical faces, which cannot be counted as correct or incorrect.
The die-over-card proposal is likewise unverifiable without a known underlying
identity. Original raw scorer output called that an off-card error before the owner
settled hover semantics; it is not evidence of a background hallucination.

### Two-card supplement, unchanged model

The smallest tested improvement was two English references, Hedge Maze and Seasoned
Pyromancer, acquired by the same bounded reference utility. Their source names came
from readable footage labels, not from predictions. Total new bytes: 184,788.
The existing catalog adapter and real consumer checker passed both entries.

Upstream `cardvision build-bank --base` embedded only those two new references and
kept all 60 original rows byte-identical. The old deleted originals were not fetched
again: the private local build catalog listed those entries without art, which the
upstream base-extension contract explicitly keeps. Old art-version hashes remain in
the copied rows. New row image hashes, decoded finite unit vectors and 62 × 128 shape
were checked. Supplement bank SHA-256:
b390ab72b78e28ee3d29c2d6a30a088003734fd6f16a5b465c9dc5b0e58d04e6.
Original bank SHA-256 stays unchanged. No source architecture, model weights,
thresholds, rotations, preprocessing or browser behavior changed.

The paired comparison used the same final labels, frames and 63-entry truth catalog
for both banks. Its only changed displayed name across the 51 selected positions
was **Hedge Maze at 4800s/P002: nothing → correct Hedge Maze**. It is the one readable
physical-table card in this small sample. All four broadcast preview points still
abstained. Unknown faces remain unscored for identity. No precision/reliability claim
can be made from this evidence, and no group confidence interval exists for one
recording group. A 20% aggregate rate in the upstream raw report mixes four previews
with one physical card and must not be advertised as tabletop accuracy.

Outputs: `ghent-bank-comparison-20261022/`, `ghent-pilot-findings-20261022.json`,
`ghent-verified-hedge-maze-20261022.png`, and bank/reference/annotation manifests.
Both supplementary image files were deleted after checks and comparison, retaining
URLs, bytes/hashes, credits and cleanup records. No Japanese images, bulk artwork
refresh, training or publication occurred. The second recording remains untouched.

Next: broaden reviewed tabletop labels and acquire enough permitted independent
recording groups; finalize exact scored-hover/unknown/catalog-missing accounting,
then freeze useful coverage/latency/error criteria before a locked evaluation.
A token/DFC expansion or threshold change is a separate scoped decision. This pilot
does not yet justify fine-tuning; first identify reproducible supported-domain
errors on readable physical cards with adequate reference coverage.


## Repeat the paired probe without reacquiring artwork

The following uses only retained model/bank/label/frame artifacts; it downloads
nothing. Run from the Strixia root with the pinned external interpreter. The `repro`
output path must not already exist. Retain the original comparison as the baseline.

```bash
SCF_RESEARCH=/Users/yureeh/scryframe-research
uv run --no-project --python "$SCF_RESEARCH/cardvision/.venv/bin/python" cardvision validate-manifest "$SCF_RESEARCH/ghent-blind-named-labels-20261022/labels.manifest.jsonl" --catalog "$SCF_RESEARCH/ghent-blind-named-labels-20261022/truth-catalog.json"
uv run --no-project --python "$SCF_RESEARCH/cardvision/.venv/bin/python" cardvision evaluate compare --manifest "$SCF_RESEARCH/ghent-blind-named-labels-20261022/labels.manifest.jsonl" --frames "$SCF_RESEARCH/ghent-manual-point-frames-20261022" --detector "$SCF_RESEARCH/baseline-models-v010-20261022/detector.onnx" --recognizer "$SCF_RESEARCH/baseline-models-v010-20261022/recognizer.onnx" --bank "$SCF_RESEARCH/modern-english-minor-bank-20261022/bank.json" --other-bank "$SCF_RESEARCH/ghent-supplement-bank-20261022/bank.json" --catalog "$SCF_RESEARCH/ghent-blind-named-labels-20261022/truth-catalog.json" --accept "$SCF_RESEARCH/baseline-models-v010-20261022/accept.json" --role extra --bootstrap 1000 --seed 0 --out "$SCF_RESEARCH/ghent-bank-comparison-repro"
```

The original extraction command was:

```bash
uv run --no-project --python "$SCF_RESEARCH/cardvision/.venv/bin/python" python scripts/scryframe/sample_tabletop_pilot.py --output "$SCF_RESEARCH/ghent-development-sample-20261022"
```

Its existing output is deliberately not replaceable. Re-extracting needs a fresh
output path and an active bounded acquisition permission; do not rerun to replace
the saved labeled pixels. Raw manual labels, sidecars and source frame hashes are
the inputs to reproduce this probe, not undocumented local edits or model proposals.

## Expanded development sample and honest point accounting — 2026-10-22

The next bounded batch sampled 12 predeclared Ghent timestamps:
600/1200/2400/3000/3600/4200/5400/6000/6600/8400/9000/9600 seconds. The same
pinned downloader extracted only six-second sections, in 71.35 seconds total;
temporary clips were removed. `sample_tabletop_pilot.py --times` accepts 1–12
unique seconds within this fixed permitted VOD, preserving its original default,
file/deadline limits and disk reserve. It does not expand source permissions.
Nine frames show overhead tabletop; the others show an interview, a decklist
graphic and a player closeup. None is a locked-test frame.

External artifacts under `/Users/yureeh/scryframe-research`:

- `ghent-expanded-development-20261022`: frames and actual extraction provenance.
- `ghent-expanded-label-preparation-20261022`: seeded-point rule, blind annotation
  candidates, source-preserving assembly script and original flagged transcription.
- `ghent-expanded-labels-20261022`: validated manifest, truth catalog, point notes
  and hashes. A flagged decklist title was set unknown before inference.
- `ghent-expanded-point-frames-20261022`: upstream FrameStore symlinks, outside the
  text-only manifest directory.
- `ghent-expanded-baseline-run-20261022` and
  `ghent-expanded-baseline-evidence-20261022.jsonl`: actual unchanged-model run.
- `ghent-expanded-hover-accounting-20261022.json` and
  `ghent-expanded-findings-20261022.json`: complete counts and review limitations.

The 106 points comprise 48 content-independent upstream-seeded positions and 58
manually selected positions. There are 48 faces, 18 backs and 40 noncard positions.
Eight face identities were named before inference: two physical cards, one preview
and five decklist images. Forty face identities remain unknown. Printed-title
legibility is recorded separately from the product's ability to recognize artwork;
unknown annotation is not proof the model cannot recognize a card.

The standard-library `scryframe-account-hover` joins every point to pinned upstream
hover evidence and refuses bank-hash, group, coordinate, truth or coverage mismatches.
It preserves the origin and slice of each point and does not implement another
model runner or statistical engine. Fictional tests cover known outcomes, identity
aliases, incomplete evidence, duplicate rows, recording-group leakage and exclusive
output creation. Pixel/annotation binding remains the dataset provenance's job.

| Expanded-sample outcome | Points |
| --- | ---: |
| Named truth absent from bank | 6 |
| Named truth in bank, abstained | 2 |
| Face identity unknown | 40 |
| No prediction on back/noncard | 57 |
| Prediction shown on noncard | 1 |

Sixteen names were shown: fifteen on unknown faces and one on a noncard boundary.
The latter is 3600s/S003, at the top edge of the commentator inset: an accepted
neighboring broadcast-preview box emits Kozilek's Command there. A private crop
was inspected, hashed and deleted. This is a point-hover error under the current
protocol, not an estimate of false tooltips per minute. No name on a known face
was accepted in this expanded sample. Physical-only outcomes are one missing
Guide of Souls reference, one abstention on Forest, 39 unknown faces and 32
suppressed backs/noncards. The five other catalog gaps belong to the decklist
slice; Grafdigger's Cage abstained in the preview slice.

Seeded positions: 39 suppressed, 5 unknown, 2 catalog gaps, 1 abstention, 1 noncard
show. Manual positions: 18 suppressed, 35 unknown, 4 catalog gaps, 1 abstention.
Do not pool these as an unbiased accuracy denominator. In particular, upstream's
aggregate `wrong of shown` excludes fifteen unknown displayed identities here;
neither that rate nor the earlier single verified Hedge Maze hit establishes
supported-domain precision. The adapter deliberately leaves precision and group
interval null. All 15 sampled frames still belong to one recording group.

Reproduce with fresh output names; never overwrite existing generations:

```bash
SCF_RESEARCH=/Users/yureeh/scryframe-research
"$SCF_RESEARCH/cardvision/.venv/bin/cardvision" validate-manifest "$SCF_RESEARCH/ghent-expanded-labels-20261022/labels.manifest.jsonl" --catalog "$SCF_RESEARCH/ghent-expanded-labels-20261022/truth-catalog.json"
"$SCF_RESEARCH/cardvision/.venv/bin/cardvision" evaluate hover --manifest "$SCF_RESEARCH/ghent-expanded-labels-20261022/labels.manifest.jsonl" --frames "$SCF_RESEARCH/ghent-expanded-point-frames-20261022" --detector "$SCF_RESEARCH/baseline-models-v010-20261022/detector.onnx" --recognizer "$SCF_RESEARCH/baseline-models-v010-20261022/recognizer.onnx" --bank "$SCF_RESEARCH/ghent-supplement-bank-20261022/bank.json" --catalog "$SCF_RESEARCH/ghent-expanded-labels-20261022/truth-catalog.json" --accept "$SCF_RESEARCH/baseline-models-v010-20261022/accept.json" --role extra --bootstrap 1000 --seed 0 --out "$SCF_RESEARCH/ghent-expanded-baseline-repro" --evidence "$SCF_RESEARCH/ghent-expanded-baseline-repro.jsonl"
uv run --locked --all-packages scryframe-account-hover "$SCF_RESEARCH/ghent-expanded-labels-20261022/labels.manifest.jsonl" "$SCF_RESEARCH/ghent-expanded-baseline-repro.jsonl" "$SCF_RESEARCH/ghent-supplement-bank-20261022/bank.json" --output "$SCF_RESEARCH/ghent-expanded-accounting-repro.json"
```

The owner's original labels remain byte-identical to their checkpoint. The second
VOD remains unopened. No reference images were acquired; previously completed
reference batches remain deleted. Thresholds/models/bank were unchanged. No
training, browser throughput, peak memory, exhaustive detector recall or independent
confidence interval was measured. The next useful work is stronger independent
physical-card truth, then recording-group split review and development calibration;
more unnamed hover positions alone will not settle model quality.

## Reference-assisted identity review and annotation correction — 2026-10-22

A follow-up review rotated existing source crops by exact quarter turns and enlarged
pixels with nearest-neighbor display, without learned enhancement. A provisional
six-name reading was frozen externally before its rerun. Two proposed Glaring
Fleshraker names were wrong: the physical artwork is Ugin's Labyrinth. A proposed
Inspiring Vantage identity could not be established and was returned to unknown.
The intermediate `ghent-rotated-reviewed-labels-20261022` now has an explicit
`INVALIDATED.json`; its two apparent recognition errors must not be cited as model
failures. This exposed an annotation error, not a model improvement.

The check reacquired only six English reference images (583,365 bytes total):
Glaring Fleshraker, Ugin's Labyrinth, Basking Broodscale, Guide of Souls, Inspiring
Vantage and Sacred Foundry. The first two matched the original acquisition hashes;
reembedding with the pinned upstream 16-view builder reproduced their existing bank
vector bytes exactly. No ID/vector mapping fault was found for those two rows.
That does not certify every bank row. Artwork comparison supported five additional
physical identities: Guide of Souls at 1200/M004, Basking Broodscale at 1200/M005,
Ugin's Labyrinth at 2400/M005 and 3600/M005, and Sacred Foundry at 3600/M002.
The uncertain land at 3600/M001 and other unreadable titles remain unknown.

Final immutable follow-up artifacts under the external research root:

- `ghent-reference-reviewed-labels-20261022`: manifest, truth catalog and explicit
  reference-assisted provenance, rejected proposals and per-reference image hashes.
- `ghent-reference-reviewed-baseline-run-20261022` and
  `ghent-reference-reviewed-evidence-20261022.jsonl`: actual unchanged rerun.
- `ghent-reference-reviewed-accounting-20261022.json`: all-point accounting.
- `ghent-rotated-truth-review-20261022`: assembly/audit scripts, crop index,
  reference-row reproduction and verified findings.
- `ghent-two-reference-audit-20261022` / `ghent-four-reference-review-20261022`:
  acquisition/source manifests and cleanup evidence; image bytes deleted.

All six reference images and ten temporary rotated gameplay crops were deleted
only after the checks. The original frames and all historical label revisions remain
private and preserved; owner labels are still checkpoint-identical. No bank, model,
threshold or preprocessing changed. An actual comparison confirmed every raw face
result and shown prediction identical to the original expanded run across all 12
frames. The changed scores come solely from better labels.

The final expanded accounting now has 3 correct named faces, 8 named catalog gaps,
2 named abstentions, 35 unknown faces, 57 suppressed nonfaces and 1 shown name on
an overlay boundary. Of 16 displayed names, 3 are verified correct, 1 is on that
noncard boundary and 12 remain unverifiable. In the physical-only slice, the seven
named targets comprise 3 correct predictions, 3 catalog gaps (Guide of Souls twice,
Sacred Foundry once) and 1 Forest abstention. The other 34 physical face targets
remain unknown. Basking Broodscale is the verified underlying card beneath a die,
matching the owner's hover policy.

This is explicitly **post-baseline reference-assisted development review**, not
independent blind evaluation. Neither 3/4 among verifiable displayed outcomes nor
3/7 among named physical targets is supported-domain precision/coverage. Original
blind manifests remain distinct; no final-test, confidence or training conclusion
is claimed. Preliminary title readings now require source/reference verification
before being promoted into a trusted evaluation cohort.

Owner clarification: VOD 2862619311 is a historical Modern subset through 2015,
not a misleading title. It is usable permissioned recognition material and should
be reported separately from current-Modern broadcasts. Do not assume the current
Modern-legal metadata filter or 62-entry bank covers every historical card; a known
identity absent from the bank remains a catalog gap. No frames from this second
recording were inspected in this follow-up. Its split remains unfrozen, including
same-channel/recording independence review.

To reproduce the final run, use the previous section's unchanged model/bank/accept
arguments, replacing the manifest/catalog generation with
`ghent-reference-reviewed-labels-20261022` and choosing fresh output paths. The
frozen `verified-findings.json` records actual hashes. No new repository code was
needed for this review; the existing upstream validator/evaluator and accounting
CLI were used successfully.

## First scoped detector-only polygon diagnostic — 2026-10-22

Owner UX clarification requires outlines for reliably detected face-up cards even
when identity is unknown. The existing hover points cannot measure how many cards
were missed. A separate, manually drawn polygon generation now exists externally:
`ghent-detector-diagnostic-20261022`, using the existing 3600s Ghent frame. It has
six clear face outlines, one blue sleeve/deck-back silhouette and eleven explicit
ignore regions. The source pixels and polygon overlay were visually checked;
identities are unknown and were not copied from recognizer outputs.

This generation uses upstream `exhaustive-boxes` **only outside its explicit ignore
regions**. Broadcast panels, unresolved stacks, hand-occluded and edge-cropped cards
are ignored rather than falsely labeled background. The ignored regions are real
product coverage gaps. The full-frame detector still runs on original pixels;
no crops/resizing shortcuts or threshold changes were introduced. Annotation is
single-annotator development work after prior hover experiments, not blind or
independently reviewed benchmark truth.

Actual `validate-manifest` passed. Pinned upstream `evaluate detector` ran at the
unchanged operating threshold 0.3. It matched six of six annotated face targets at
upright-box IoU >=0.5, and the one back target. There were zero counted false face
detections **outside ignored regions**, but sixteen face detections were neutral
inside those regions. Therefore this cannot establish whole-video false-outline
behavior or all-card recall. One frame/group gives no grouped confidence interval.
Do not promote the perfect small-cohort AP/recall in the upstream report into a
product accuracy claim or use its threshold sweep as accepted calibration.

Artifacts: `labels/labels.manifest.jsonl`, `annotation-provenance.json`,
`manual-label-review.png`, `result/evaluate-detector.json` / `.md`, and
`verified-findings.json`. The latter records checked counts/hashes and the next gate.
The review overlay remains private annotation evidence, not a redistributed asset.
No new footage/reference images, model changes or training were needed.

Reproduce using a fresh output directory:

```bash
SCF_RESEARCH=/Users/yureeh/scryframe-research
"$SCF_RESEARCH/cardvision/.venv/bin/cardvision" validate-manifest "$SCF_RESEARCH/ghent-detector-diagnostic-20261022/labels/labels.manifest.jsonl" --catalog "$SCF_RESEARCH/ghent-reference-reviewed-labels-20261022/truth-catalog.json"
"$SCF_RESEARCH/cardvision/.venv/bin/cardvision" evaluate detector --manifest "$SCF_RESEARCH/ghent-detector-diagnostic-20261022/labels/labels.manifest.jsonl" --frames "$SCF_RESEARCH/ghent-expanded-point-frames-20261022" --detector "$SCF_RESEARCH/baseline-models-v010-20261022/detector.onnx" --recognizer "$SCF_RESEARCH/baseline-models-v010-20261022/recognizer.onnx" --bank "$SCF_RESEARCH/ghent-supplement-bank-20261022/bank.json" --catalog "$SCF_RESEARCH/ghent-reference-reviewed-labels-20261022/truth-catalog.json" --accept "$SCF_RESEARCH/baseline-models-v010-20261022/accept.json" --role extra --bootstrap 1000 --seed 0 --out "$SCF_RESEARCH/ghent-detector-diagnostic-repro"
```

Next expand reviewed polygons to overlap/cutoff cases and negative scenes, explicitly
counting exclusions. Detector recall/false outlines and identity precision/abstention
are separate gates; neither requires automatic dice-value/type interpretation.
The second recording remains unopened and owner label bytes remain unchanged.

### Negative interview check: raw outlines versus accepted identities

The same diagnostic now includes the existing 4200s interview frame, with no
individual tabletop cards in its main view. Packaged products are background; the
small bottom-right webcam inset is ignored because framed wall art is unresolved.
This is not a whole-frame negative claim. Final manifest:
`labels-with-negative-v2/labels.manifest.jsonl`; result: `result-with-negative-v2`.

At unchanged threshold 0.3, upstream counts **two false face detections in the main
interview view** and two neutral face detections in the excluded inset. Existing
same-model/bank hover evidence confirms all four recognition attempts abstained.
The two main-view boxes cover packaged products, around (1166,679,152,143) and
(1470,0,313,195), in source pixels. Hence no accepted card popup is not evidence of
clean detection outlines. Keep reliably detected but unidentified cards visible;
evaluate false-outline/context policies independently rather than hiding all unknowns.
No threshold, scene gating model or region-selection feature was implemented.

The initial custom `physical/nonplay` source tag failed the upstream validator,
which lists physical, physical/phone, physical/tournament and physical/webcam.
The evaluator nevertheless emitted a result; that invalid generation is explicitly
marked `INVALIDATED.json` and excluded. A fresh v2 manifest uses `physical` with an
`interview-negative` scene attribute. Its actual validation passed before the final
run. `verified-negative-findings.json` checks final result counts, recognition
abstention and hashes. Do not use the first failed-validation result.

For reproduction, replace the previous section's manifest with the final v2 path
and select a fresh output directory. The two-frame cohort still shares one recording
group, has ignored regions and cannot establish video-time false-outline frequency
or representative recall. No new downloads, code dependencies or model changes.

## Required crowded-board boundary cases — not yet validated

The owner specifically requested stack-boundary tests. Extend SCF-082 annotations
and SCF-100 hover verification with:

- Fanned/stacked lands with broad versus thin exposed portions; distinguish boundary
  visibility from identity readability. Fully hidden cards are not inferred.
- Adjacent touching cards and mixed tapped/untapped rotations; detect merges,
  duplicate outlines and missed visible instances.
- Repeated identical lands/artwork: correct identity alone cannot prove correct
  instance selection or outline placement.
- Pointer paths across exposed edges: the preview/highlight must select the visible
  card under the pointer, without wrong-neighbor selection or identity flicker.
- Overlapping axis-aligned boxes: containment in two boxes alone does not establish
  which card surface is visible. Ambiguous targets abstain rather than fabricate.

Retain visible-surface/occlusion annotation provenance and quantify boundary/hover
errors independently from recognition. Existing ignored stack regions in the first
polygon diagnostic do not satisfy these cases; no passing result is claimed here.

## Actual stacked-card hover diagnostic — 2026-10-22

`ghent-stack-hover-diagnostic-20261022` now records three overlapping pairs from
existing Ghent frames at 1200s and 3600s: a left land stack, a right card overlap,
and a land pair on the crowded board. The manual plan traces exposed surfaces and
specifies twelve pointer positions before the new path analysis. An overlay of the
manual surfaces/points was visually checked. Source-pixel point-in-polygon checks
confirm every position lies only in its expected exposed surface. Rear-card full
extents are estimates for exploratory box association, not exact hidden-corner truth.
No hidden card or new card identity was inferred.

The external `run.py` calls actual pinned CardVision inference and `HoverLayer`
with the unchanged detector/recognizer/bank/accept rule. Its default `accepted-nms`
hover selection yields two extent-associated correct selections, **two wrong-neighbor
selections**, and eight no-selections. The eight no-selections are recognition-gated,
not proof the cards were merged or undetected: raw proposals separately match both
instances in all three pairs. These counts are a tiny diagnostic, not accuracy.

The concrete wrong-neighbor case is the 3600s right pair. At (1260,570) and
(1260,580), the visible front surface is the previously reference-verified Ugin's
Labyrinth. Both face boxes contain the pointer, but the baseline selects the rear
box (detection index 2) and emits Emrakul. At (1260,610)/(1260,625), the pointer
is actually on that rear card and the same box is selected. The retained smaller
rear box is placed above the front box by the upstream rule; neither size nor
similarity establishes visible occlusion order. This is a hover-selection failure,
not evidence that Ugin's Labyrinth needs recognition fine-tuning at these points.

The upstream `detector-score` alternative was checked diagnostically: it associates
ten positions with the expected instance but makes the **same two wrong-neighbor
selections**. It still emits no identity on the eight unaccepted positions. Merely
switching selection modes is therefore not a demonstrated fix, nor was any mode
changed in product/runtime code.

Actual artifacts include `plan.json`, `run.py`, `result.json`, manual surface review
images and `verified-findings.json`. The result retains raw boxes, IoU associations,
chosen detection indices and emitted IDs. Model/source hashes, clean upstream pin,
visible-surface checks and original owner-label equality were verified. The final
result SHA-256 is 4391a9931904240ca3e74047d9da8a479faedef261e8f20a7baa97616db86781.
No new media, reference images or second-recording access was needed.

Next bounded selection proposal: preserve separate card instances and treat a
credible multi-instance hit as ambiguous rather than silently picking by size/score.
Connect ambiguity to the owner's candidate/manual-choice UI while evaluating a
general visible-surface solution. Instance ambiguity and identity ambiguity are
different; identical-card instances can have the same details but different outline
placement. Do not call abstention or manual choice automatic boundary resolution.
This proposal is not a runtime fix, a new trained model or passed browser test.
Temporal flicker, exact transition boundaries, all crowded boards and thin strips
remain unvalidated. SCF-082/084/086 remain partial; runtime work follows its own gates.

### Offline ambiguity-guard comparison — not a runtime fix

The frozen twelve-position stack result was compared with a conservative diagnostic:
when multiple raw face boxes contain a point, withhold automatic selection and mark
instance ambiguity. Baseline outcomes were two correct, two wrong-neighbor and
eight no-selections. Counterfactual outcomes are six ambiguity states, four
no-selections and the same two correct rear selections. Both wrong popups become
ambiguity states; four positions previously unanswered also become ambiguous.
No new correct automatic front-card selection is created.

Actual external `compare-ambiguity-guard.py` verifies the baseline hash and writes
`ambiguity-guard-comparison.json`. It does not modify runtime, model, bank or
thresholds. Multiple raw boxes can be duplicates/false detections; NMS can also
hide a second card. These costs and missed ambiguities need evaluation before any
product guard. Manual choice is not automatic visible-surface recovery. A proposed
bounded synthetic UX fixture is recorded separately for owner review, not executed.

## Two confirmed catalog gaps: paired 62/64-bank probe — 2026-10-22

The bounded English supplement added Guide of Souls and Sacred Foundry to a fresh
private 64-entry candidate, preserving the 62-entry baseline and every original row
byte-identically. No training, model, preprocessing or acceptance threshold changed.
Upstream `check-refresh` passed: 62 shared rows, same order, identity groups only grew.
All 64 vectors are finite, 128-dimensional and unit-normalized within 0.000087.

Guide's acquired printing `76c3cad2-1e25-4abe-878d-9194de6fcc27:0` differs from the
truth anchor `298de33f-cb39-47c5-9579-54d91eb34414:0`. Actual bulk records verify
both Oracle IDs are `b304ac72-7f40-40de-b8d6-6392909b6029`; the new entry uses
`printingOf` to preserve that underlying identity. This is not exact-printing truth.
Sacred Foundry uses `168ef687-5797-4b45-b75b-393d8117cebd:0` in both. Both arms
use the same augmented catalog and the unchanged 106-point, 12-frame manifest.

| Physical tabletop point outcome | Original 62 | Candidate 64 |
| --- | ---: | ---: |
| Correct known identity | 3 | 6 |
| Known identity absent from bank | 3 | 0 |
| Abstained known identity | 1 | 1 |
| Unknown face identity | 34 | 34 |
| Suppressed nonface | 32 | 32 |

Only three of 106 point events changed: Guide at 1200s/M004 and 3600s/M003,
Sacred Foundry at 3600s/M002, all catalog-missing to correct. The other 103 are
unchanged, including the known overlay-boundary false display. The rerun baseline
reproduces every previous reviewed point event. Across all slices, five catalog
gaps and two abstentions remain; graphic/preview evidence is not tabletop accuracy.
No overall precision or representative coverage is inferred: 34 physical face
identities remain unknown, labels were reference-assisted after baseline inspection,
and all frames belong to one development recording. Stack selection remains unfixed.

Private generation: `/Users/yureeh/scryframe-research/ghent-gap-bank-20261022`.
`run-comparison.py` records exact evaluator/accounting commands and assertions;
`verification.json` retains model/bank/catalog/manifest hashes and commands;
`comparison-summary.json` retains every changed point and input/output checksums.
`identity-verification.json` retains the actual source identity mapping. Each arm
has per-face evidence, accounting, upstream report and execution log.

Candidate bank SHA-256:
`ea6f8661f0f1e3d2015075570ed18015d84343fc548056eb4f67ca40be4e3339`.
Catalog SHA-256:
`f934b928724c6877d4b8c078905f5f152581b60232ee1fd65919648bc7e6ca03`.
Base bank SHA-256 remains
`b390ab72b78e28ee3d29c2d6a30a088003734fd6f16a5b465c9dc5b0e58d04e6`.

Acquisition used the existing bounded script against the frozen Modern selection,
with the sourced two-name input `ghent-gap-reference-names-20261022.json`.
Both images (195,210 bytes total) were deleted after verified comparison; no image
derivatives were created. `ghent-gap-references-20261022/references.json` and
`cleanup.json` retain source URLs, identities, hashes and deletion evidence. Rebuilding
the bank requires explicitly reacquiring and verifying those exact source bytes;
rerunning inference only needs the retained bank/models/frames. Existing generation
paths are exclusive outputs: use fresh destinations when reproducing commands.
Owner original labels remain byte-identical to their checkpoint; upstream checkout
is clean at the pinned commit. Second recording remains unopened. No product runtime,
source-code change, full test-suite rerun, training or publication occurred.

## Overlap-selection safeguard — 2026-10-22

Owner request: fix the real-recognition wrong-neighbor failure. A fresh actual
inference reproduction under the pinned clean upstream produced the same baseline:
12 stack positions, two correct instance associations, two wrong-neighbor displays,
eight recognition-gated no-selections. The explicit no-wrong-neighbor assertion
failed at 3600s/(1260,570) and (1260,580), before the change.

Root cause in pinned `cardvision/evaluate/hover.py`: `kept_after_nms` (lines 100–105)
filters by similarity threshold and suppresses boxes independently of physical
occlusion. `hover_order` (lines 125–127) ranks smaller boxes on top. `HoverLayer.at`
returns the first containing ranked box, so a rear card can win on the visible front
surface. No viewport/browser transform is involved in this source-pixel reproduction.
The separate upstream checkout remains clean; unrelated Strixia WIP is not imported
by the isolated model process and was not stashed or modified.

The owned TypeScript `apps/scryframe-extension/src/hover-selection.ts` adds a narrow
guard, not an upstream modification: all raw face-hit indices participate even if
recognition rejects them or recognition-dependent NMS suppresses them. Multiple
indices return an ambiguity result with no automatic selection. One hit preserves
only a matching upstream selection; zero hits or a mismatched index cannot select.
No identity is promoted, no box-size/score heuristic infers front order. Repeating
one index is deduplicated; separate indices remain distinct even for identical art.

Actual compiled TypeScript, not a parallel Python reimplementation, processed:

| Diagnostic | Before | After |
| --- | --- | --- |
| 12 stack positions | 2 correct, 2 wrong-neighbor, 8 no-selection | 2 correct, 6 ambiguous, 4 no-selection |
| 106 reviewed development positions, 64-entry bank | 19 displayed identities | 17 displayed identities; 4 positions ambiguous |

The two withheld wider-cohort displays are 3000s/M003 (unknown truth, previously
Plains) and 3600s/M002 (correct Sacred Foundry). Two other ambiguous points already
had no displayed identity. This is a measured coverage cost, not a free improvement.
The 17 `selected` guard states preserve upstream instance choices; one can still
lack an accepted identity. Counts above describe identity displays separately.
The guard creates no new correct automatic front selection. Raw false/duplicate
boxes may over-abstain; detector misses/NMS can conceal ambiguity. Known overlay
false display, temporal stability and untested crowded-board conditions remain.

Private reproducible evidence:
`/Users/yureeh/scryframe-research/ghent-hover-guard-20261022` contains `plan.json`,
`reproduce.py`, actual `result.json`, `check-selection.py`, `check-selection.mjs`,
`selection-input.json`, `selection-output.json` and `verification.json` with hashes.
The original baseline generation remains unchanged. The compiled guard was executed
on real model output; 106-point replay uses retained per-face evidence (rounded
box/coordinate JSON), not fresh inference for that cohort. Stack reproduction uses
fresh inference and full-precision upstream hit testing. No new media/images,
model/bank/threshold changes, training or second-recording access occurred.

Reproduce using fresh output paths (existing generation outputs are exclusive):

```bash
cd /Users/yureeh/dev/oracle_suite/apps/scryframe-extension
npm test
# Private scripts retain the exact pinned model/bank/source paths and hashes.
# Inspect them and change output destinations to fresh generations before rerunning.
/Users/yureeh/scryframe-research/cardvision/.venv/bin/python /Users/yureeh/scryframe-research/ghent-hover-guard-20261022/reproduce.py
/Users/yureeh/scryframe-research/cardvision/.venv/bin/python /Users/yureeh/scryframe-research/ghent-hover-guard-20261022/check-selection.py
```

This is a verified selection safeguard in diagnostic use, not a complete browser
recognition fix. Capture remains synthetic/geometry-only; a real inference runtime,
real candidate-choice UI and freshness integration are still future work. Keep the
automatic front-surface recovery bug open. Further geometry work must be evaluated
against this conservative control and its demonstrated coverage cost.

### Targeted geometric surface feasibility — same development case

After the guard demonstrated its coverage cost, a bounded two-reference probe reused
pinned CardVision's `geometric.features.extract`, ORB parameters and geometric defaults
with already installed OpenCV. No new dependency installation, feature-method sweep,
model/bank update or product threshold tuning occurred. Both known candidate images
were acquired within the bounded English policy. The diagnostic used one explicit
210-by-210 source-pixel patch, scaled to upstream's 320-pixel long side.

Ugin's Labyrinth produced 57 ratio-test matches and 47 homography inliers; its
projected four corners closely followed the source-visible front-card outline in
an actual visual review. Both failing front points lie inside that quad; both rear
control points lie outside. Emrakul produced 22 ratio matches but only six inliers,
below the upstream eight-inlier control, and a degenerate projected quadrilateral.
Do not treat that rear fit as a valid surface or turn an inlier count into a
probability. A full-card homography also cannot establish occlusion order when two
valid projected surfaces overlap.

External `geometry-probe.py/json` and `geometry-point-check.json` preserve exact
settings, image/source hashes, matches/inliers, projected corners and containment
assertions. This is post-hoc, known-candidate, single-region feasibility, not a
calibrated geometry-assisted resolver or general evaluation. It demonstrates a
plausible path to correcting these front selections rather than only abstaining.
Next evaluate candidate discovery, geometric fit validity/coverage, wrong-identity
controls, occlusion ambiguity and latency on more development scenes before any
runtime acceptance rule. Do not tune or open a final test for this probe.

Both reference files (189,470 bytes total) and the temporary reviewed gameplay crop
were deleted afterward. `ghent-hover-geometry-references-20261022/cleanup.json`
retains deletion/image checksums; no derived reference image was persisted. No
training or browser ML integration is implied. Source/compiled selector final
hashes and identical 118-point replay results are in `final-selector-check.json`.

## Expanded geometric control panel and status reconciliation — 2026-10-22

The next owner-approved probe froze a plan before acquisition/execution: three
existing overlap pairs, seven previously source/reference-reviewed physical points,
and three visually checked noncard regions (packaging, interview face, trophy/plants).
Every region was tested against the same eight English references: Guide of Souls,
Sacred Foundry, Forest, Ugin's Labyrinth, Basking Broodscale, Emrakul the Promised End,
Hedge Maze and Glaring Fleshraker. These are supplied candidates, not demonstrated
candidate retrieval from the 64-entry bank or whole Modern catalog.

Pinned CardVision ORB extraction, default ratio/RANSAC settings, and its actual
`GeometricStage._plausible` convex/area check were reused; no parameter sweep,
model/bank update, threshold promotion, dependency install or browser change.
Regions use existing point-hit detector boxes or pre-existing overlap extents with
12-pixel padding. There are 13 regions / 34 correlated points across four existing
Ghent frames. The second recording remains unopened. This is development evidence,
not an independent final-test set or 34 independent observations.

| Control | Actual result |
| --- | --- |
| Three overlap pairs | Front surface recovered for Sacred Foundry and Ugin; third pair unresolved |
| Seven known physical targets | Six correct geometric point matches, Forest abstained, zero wrong identities in the eight-reference panel |
| Three noncard regions / 24 candidate-region fits | Zero qualified fits; all 15 checked positions abstained |
| Fits with at least eight inliers but implausible geometry | Twelve rejected, including wrong-card and noncard fits |

Sacred's front quad has 17 inliers, Ugin's 48. Each contains both front pointer
positions and excludes both rear controls. IoU against manually outlined front
surfaces is approximately 0.908 and 0.904 respectively, with visually apparent
corner error; this is not exact boundary recovery. Front identities are linked to
pre-existing reviewed labels on the same surfaces, not inferred by copying the new
model candidate. Rear identities stay unknown. Seven named controls include the
die-over-Basking Broodscale target; no die detection was introduced.

The twelve rejected high-inlier fits demonstrate why the initial inlier-only lead
cannot be used as a runtime acceptance rule. A plausible homography alone is also
not proof of identity or occlusion order. Full-card quads can cover a hidden surface;
when two plausible quads overlap, keep ambiguity rather than inventing front order.
Wrong-art references, unknown cards, repeated instances, transition frames, candidate
discovery and complete-stage resource cost still require controlled evaluation.
Recorded matching-loop times exclude decoding/extraction and are not browser latency.
Do not replace the safer guard with this probe as though general recovery were solved.

External generation: `/Users/yureeh/scryframe-research/ghent-geometry-validation-20261022`:
`plan.json`, exact `run.py`, `result.json`, `verified-findings.json`. The result binds
plan/source/settings/pin; verification independently checks point/negative counts,
manual-front containment/IoU and owner-label equality. Pinned upstream stayed clean.
Eight reference files totaling 778,647 bytes and the temporary reviewed contact
sheet were deleted; source URLs, identity/hash manifests and cleanup evidence remain
in `ghent-geometry-validation-references-20261022`. No reference derivatives persisted.
Reproduction requires explicitly reacquiring/verifying those bytes and fresh output
paths; current generation outputs must not be overwritten.

The [full status audit](../../planning/scryframe/status-audit-20261022.md) lists all
90 board records and every accepted-scope limitation. SCF-077 returned to In Progress
because promised malformed-image/decode-limit fixtures are absent; no Done record
or owner acceptance was changed. Metadata selection, diagnostic bank, synthetic UI
and an actual recognition-enabled browser are explicitly distinguished.

## Temporal two-reference comparison — 2026-10-23

See [measured report](../../planning/scryframe/calibration-pilot-20261023.md) for
scope, source/identity semantics, failed preparations, limits and cleanup. The
new acquisition option `--allow-single-faced-sagas` is explicitly opt-in; it does
not change general catalog defaults or permit multi-faced cards. Owner approved
exactly Blood Moon/Urza's Saga for this comparison. Their downloaded images are
already deleted; rebuilding embeddings needs approved reacquisition and hash checks.

To reproduce inference on retained private frames with a **fresh output path**:

```bash
research_root=/Users/yureeh/scryframe-research
pilot_root="$research_root/calibration-evidence-20261023"
candidate_root="$research_root/calibration-66-bank-verified-20261023"
"$research_root/cardvision/.venv/bin/cardvision" evaluate hover \
  --manifest "$pilot_root/temporal-labels-validated.jsonl" \
  --frames "$pilot_root/frames" \
  --detector "$research_root/baseline-models-v010-20261022/detector.onnx" \
  --recognizer "$research_root/baseline-models-v010-20261022/recognizer.onnx" \
  --bank "$candidate_root/bank.json" \
  --catalog "$candidate_root/oracle-face-catalog.json" \
  --accept "$research_root/evaluation-foundation-20261022/accept.json" \
  --role extra --bootstrap 1000 --seed 0 \
  --out "$pilot_root/candidate-hover-reproduction-NEW" \
  --evidence "$pilot_root/candidate-evidence-reproduction-NEW.jsonl"
```

Use preserved 64 bank plus `pilot_root/oracle-face-catalog.json` for the baseline.
Use `scryframe-account-hover --help` for the owned accounting adapter; never treat
its point counts as full detection recall. `candidate-replay.mjs` imports the real
extension overlap guard and writes an exclusive report; it is a post-acceptance
filter replay, not counterfactual upstream threshold tuning. Retain the script,
compiled guard version and input hashes when repeating it. The research artifacts
include all exact preparation scripts/logs and failed drafts; do not overwrite them.

The paired candidate contains 66 entries and has not been installed in Chrome or
Brave. SCF-088 still requires broader verified truth and a retry-aware comparison;
the one-group sample cannot certify public-release precision or false-tooltip rate.

The subsequent [whole-workload check](../../planning/scryframe/broad-development-check-20261023.md)
uses all 12 existing frames and 106 points rather than further selecting the two
improved identities. Its private generation is
`/Users/yureeh/scryframe-research/broad-development-comparison-20261023/`.
`commands.json` contains both exact pinned upstream invocations; use fresh output
paths on reproduction. `replay.mjs` runs the real extension ambiguity guard, with
input/source hashes in `verification.json`. It retains unknown displayed truth and
the disputed negative at a broadcast-card/inset boundary. Do not retune thresholds
or relabel that boundary to match a prediction. No new reference/media download.

The subsequent [broad source-label and retry-aware grid delivery](../../planning/scryframe/broad-labels-thresholds-20261023.md)
uses `broad-reviewed-verified-evaluation-20261023` and
`broad-threshold-grid-20261023`. The earlier `broad-reviewed-evaluation-20261023`
is explicitly invalidated because one uncertain artifact name was withdrawn.
Use `verified-findings.json`, not the original first-pass eight-name findings, for
authoritative review. Seven additions are retained; original readability is unchanged.
Threshold configurations remain experiments, not installed defaults.
