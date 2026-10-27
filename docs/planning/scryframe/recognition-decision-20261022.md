# SCF-087 — recognition improvement decision

## Recommendation

Keep the unchanged detector/recognizer route for private browser integration. Apply
the existing conservative all-raw-hit overlap guard before automatic hover selection.
Do not train, lower thresholds or expand the bank indiscriminately. This is a
reviewable recommendation, not acceptance of production accuracy or authorization
to bypass SCF-088.

## Evidence and attribution

The frozen 64-reference development workload has 106 point events across 12 Ghent
frames. Model, bank, acceptance-file and frame hashes were checked against the
frozen inputs; detector/recognizer/bank hashes also match the browser release.
Private machine-readable evidence and input hashes are in
`/Users/yureeh/scryframe-research/balanced-batch-20261022/recognition-decision.json`.
The [evaluation report](evaluation-completion-20261022.md) gives the original commands.

| Cause | Actual evidence | Consequence |
| --- | --- | --- |
| Reference coverage | Five missing-bank points, all broadcast decklist graphics | Do not present these as five tabletop recognition failures; choose future additions from verified physical misses |
| Detector/localization | Six clear face outlines detected in a two-frame diagnostic; two unmatched face proposals on packaging | No general recall estimate; detector training is not yet justified |
| Wrong instance | Two wrong-neighbor selections in twelve stack points; score ordering also fails | Use ambiguity instead of a confident rear-card identity |
| Recognition/crop/acceptance | One named readable tabletop target abstained despite a covering raw box | Crop, artwork and embedding failure are not yet separated; no evidence to pick a training component |
| False display | One displayed identity on a nonface | Preserve this negative in every comparison; do not hide it by excluding cutaways |
| Unknown truth | Twelve of nineteen displayed identities remain unverified; 34 physical-face points have unknown identity | No overall precision claim or defensible threshold calibration |

The full accounting is six correct, two abstained, five catalog gaps, 35 unknown
identities, 57 suppressed nonfaces and one shown nonface. The second abstention is
a broadcast preview, not a second physical-card failure. There is one development
recording group; group confidence intervals remain unavailable.

## Smallest comparison to carry into SCF-100

Compare unchanged upstream selection with the already compiled guard on the same
106 point outcomes plus twelve stack positions. Use every raw face-hit index
before recognition filtering/NMS. Predeclare success: both reproduced wrong-neighbor
displays become ambiguity, both previously correct stack selections stay selected,
and any lost correct selections or extra ambiguity are reported across the full
cohort. Do not call additional abstention improved recall.

Existing offline stack evidence gives six ambiguous, two correct and four
no-selection states, versus two wrong, two correct and eight no-selections before
the guard. This is post-hoc development evidence, not browser recovery. Duplicate
boxes/false positives can unnecessarily suppress a valid match. Preserve those
costs and keep unknown as an honest result.

Geometric fitting remains conditional: known-reference probes can fit two fronts,
but implausible fits also have high inlier counts. Do not integrate an inlier-only
rule or claim general stacked-card recovery.

## Next evidence and acceptance

Keep thresholds unchanged (similarity 0.62, margin 0.05, detector 0.3). Before
SCF-088, prioritize independent verification of the twelve unknown displayed names,
then more readable physical positives and negative viewing intervals. Preserve
uncertain truth instead of forcing names. One group cannot support representative
cross-recording accuracy, and selected points cannot estimate false tooltips per
video minute.

The future roughly 500-reference bank needs a sourced Modern selection, verified
physical misses and explicit acquisition budget. This decision acquires no new
images, changes no models/settings/bank and opens no reserved footage. Owner review
accepts the technical route separately from calibration, training and publication.
