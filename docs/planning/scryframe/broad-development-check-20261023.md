# Whole-workload check and overfitting controls — 2026-10-23

The owner requested continued progress without overfitting to individual cards.
The two-reference probe isolated a catalog-coverage failure; it did not establish
general model quality. Suspend further Saga-specific improvement work. No training,
threshold changes, extra reference downloads or browser deployment in this check.

## Predeclared comparison

Used **all 106 existing annotated points across all 12 retained development
frames**, including card backs, tabletop backgrounds, cutaways, broadcast decklists
and preview images. No frame or point was omitted based on candidate predictions.
The plan and label hashes were written before inference. The models and acceptance
settings are unchanged; only the preserved 64 bank and separate 66 bank differ.

A new manifest maps original printing IDs through the existing Oracle/face groups
and adds exactly the six previously source-verified name findings. Coordinates,
point kinds and readability flags are unchanged. It contains 48 face points,
40 not-card points and 18 card backs. Nineteen face points have named truth across
13 distinct identities: 13 tabletop points, five decklist points and one preview
point. Twenty-nine identities remain unknown, including 28 tabletop faces. Original
owner and frozen manifests remain untouched. This is previously exposed development
data from one recording, not a new independent test set.

## Results

| Upstream point outcomes | Original 64 | Candidate 66 |
| --- | ---: | ---: |
| Correct named identity | 8 | 10 |
| Missing reference | 9 | 5 |
| Abstained | 2 | 4 |
| Unknown truth, displayed or suppressed | 29 | 29 |
| Suppressed on labeled nonface | 57 | 57 |
| Shown on labeled nonface | 1 | 1 |

Only four point outcomes changed: two catalog gaps become correct (Blood Moon and
Saga), and two Saga gaps become abstentions. Previously correct predictions remain
correct. Five missing-reference outcomes belong to broadcast decklist images,
reported separately from tabletop play. Ten displayed predictions remain
unverifiable in each upstream run; they are not counted as correct.

Replay through the extension's actual overlap ambiguity guard reduces correct
displays from eight to seven for the original bank and ten to nine for the
candidate. Both runs suppress four ambiguous points, retain nine displays with
unknown truth, and show one card on a labeled negative. There are zero observed
regressions among previously correct guarded displays. Rounded evidence replay is
not actual browser timing or full stack validation.

The labeled negative is 3600s/S003, near the bottom-right edge of the broadcast's
Kozilek's Command image and the overlaid commentator inset. Source-frame review
shows that this is a card-image/inset boundary: the existing `not-card` label is
questionable. Retain the original scored failure and flag it for separate label
adjudication; do not silently relabel it to agree with the prediction or treat it
as a confirmed background false positive. This reveals annotation uncertainty,
not evidence for a card-specific detector rule.

No general precision estimate is justified while displayed truth is unresolved.
The narrower temporal pilot's zero wrong displays must not conceal the broader
workload's unresolved displays and labeled-negative failure. Do not combine these
overlapping datasets as independent observations or estimate false tooltips per
minute from isolated points.

## Working rules from here

1. Freeze sample selection before looking at new predictions; retain all selected
   frames and report unknown/unreadable truth rather than dropping difficult cases.
2. Use event/format coverage to choose future catalog expansion, not just whichever
   cards currently fail. No more single-card reference acquisition in this increment.
3. Evaluate every proposed general change against the complete frozen workload and
   temporal pilot, with tabletop, broadcast graphics and negatives reported apart.
   Identity/size/occlusion breakdowns diagnose causes; they do not justify separate
   hardcoded rules or thresholds for a card, frame, camera or timestamp.
4. Broaden verified development truth and resolve annotation boundaries before
   tuning acceptance. Unknown predictions never become annotation truth. Any
   post-prediction adjudication must be explicit and versioned, retaining old scores.
5. Keep unchanged models, bank and thresholds as the control. Fine-tune only after
   broader evidence identifies a recurring component failure. More repeated frames
   of one identity do not create identity or source diversity.
6. Keep the reserved recording unopened. Freeze model/bank/config and supported
   domain before authorized final evaluation. One development group cannot certify
   generalization, regardless of its point count.

Next recognition work is broad annotation quality/coverage, not more Saga tuning.
SCF-100's capture-safe outlines remain a separate spatial/browser task. Neither
SCF-088 nor SCF-100 is closed by these results.

## Reproduction and verification

Private generation:
`/Users/yureeh/scryframe-research/broad-development-comparison-20261023/`.
Contains the predeclared plan, immutable labels/truth changes, validation receipt,
both upstream commands/logs/evidence/reports, accounting and actual-guard replay.
The upstream pin remains `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`.
Use its `commands.json` with fresh exclusive output paths. `replay.mjs` imports the
compiled extension guard; record its hash alongside input hashes when repeating.
No new media or references were acquired. No browser/model/bank upgrade occurred.

Verification checked unchanged source labels/bank hashes, clean upstream pin,
all 106 preserved coordinates/kinds/readability flags and 90 unique board IDs.
Focused accounting tests: five passed. `git diff --check` passed. Full root checks
were not repeated for this research/documentation increment; no owned production
code changed. The preceding increment passed root sync/lint/format/mypy and
433 tests with ten skips. No final accuracy, continuous-time or browser check is
claimed by this run.
