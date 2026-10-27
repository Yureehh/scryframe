# Broader source labels and real threshold comparison

SCF-088 development delivery, 2026-10-23. Models, banks, browser installation and
acceptance defaults remain unchanged. No training or additional reference downloads.

## Source review, including a withdrawn label

Reviewed every remaining unknown identity in the frozen 106-point workload: 29
targets across the existing 12 frames. Used original source pixels, contact sheets
and simple rotation/nearest-neighbor scaling. No learned enhancement or model name
was used as annotation truth. Exact printings remain unknown; coordinates, point
kinds and original readability flags are unchanged.

Seven additional point identities are source-supported:

| Frame / point | Canonical name | Source evidence |
| --- | --- | --- |
| 600 / M003 | Mountain | Old-frame basic land title/art and red mana text |
| 1200 / M006 | Kozilek's Command | French title, command art and modal rules layout |
| 2400 / M003 | Plains | Basic land title/art and white mana text |
| 3000 / M003 | Plains | Same visible basic face and white mana text |
| 6600 / M003 | Birds of Paradise | French title, bird art, flying/mana text and 0/1 |
| 8400 / M002 | Forest | French title and tree mana symbol |
| 9600 / M004 | Forest | Same basic face; partial hand occlusion retained |

An initial eighth label, Walking Ballista at 1200/S003, was too confident. A model
contradiction prompted source re-review; the title/art do not establish that name
sufficiently. It is restored to **Unknown**, not replaced by the model's Haywire
Mite suggestion. The intermediate evaluation is explicitly marked `INVALIDATED`.
No verified wrong-identity result follows from that discarded label. Retain the
draft and its invalidation rather than silently replacing history.

The verified generation has **26 named face points across 17 identities**, with
22 of 48 face identities still unknown. Twenty named points are tabletop faces;
five are decklist images and one a broadcast preview. Many new names retain their
original `readable=no` flag: manual source inspection does not redefine deployment
readability or expand the readable-card accuracy denominator. Existing owner labels
remain untouched. This is post-baseline development review from one recording.

Temporary source crops/contact sheets (33 PNGs) were hash-recorded and deleted;
source frames and crop/rotation recipes remain private. New Oracle IDs were resolved
from the hash-verified frozen bulk source, with no name-based identity merging or
reference-image acquisition.

## Full-workload comparison after corrected labels

Actual upstream inference and the actual compiled extension ambiguity guard were
run on the same 106 points. Original 64 bank versus the separate 66 bank:

| Outcome | 64 | 66 |
| --- | ---: | ---: |
| Upstream verified correct displays | 11 | 13 |
| Guarded verified correct displays | 9 | 11 |
| Guarded displays with unknown truth | 7 | 7 |
| Guarded shown-on-labeled-negative | 1 | 1 |
| Guarded ambiguous points suppressed | 4 | 4 |

No previously correct guarded display regressed. The labeled negative remains the
disputed broadcast-card/inset boundary at 3600/S003; its original failure is retained
pending independent adjudication. Unknown displayed identities stay unresolved.
There is no general precision estimate or production readiness claim.

## Real retry-aware threshold grid

Predeclared a global grid of similarity thresholds 0.62/0.70/0.75 and margins
0.05/0.10 on the full workload, with the same 66 bank and unchanged model pair.
Every arm reruns upstream inference including its rotation-retry decisions. This
supersedes filter-only replay as evidence for these six settings; it does not
invalidate the earlier replay's explicitly narrower purpose.

| Similarity | Margin | Guarded correct | Shown, unknown truth | Shown, labeled negative | Ambiguous, suppressed |
| --- | --- | ---: | ---: | ---: | ---: |
| 0.62 | 0.05 | 11 | 7 | 1 | 4 |
| 0.62 | 0.10 | 11 | 7 | 1 | 4 |
| 0.70 | 0.05 | 10 | 6 | 0 | 4 |
| 0.70 | 0.10 | 10 | 6 | 0 | 4 |
| 0.75 | 0.05 | 10 | 6 | 0 | 4 |
| 0.75 | 0.10 | 10 | 6 | 0 | 4 |

Stricter settings remove a correct display as well as the disputed negative and an
unknown display. Do not choose them merely to eliminate that one boundary case.
Six unknown displays remain even at stricter settings, so zero labeled negatives
does not establish high precision. No card-specific settings or installed default
changes follow. Source groups remain one; correlated points are not independent
trials. Sampling does not establish browser tooltip frequency per minute.

SCF-088 remains open for broader verified displayed truth, independent-group
evaluation and owner-reviewed operating criteria. The independent SCF-100
[source-isolation proof](outline-source-proof-20261023.md) now includes the explicitly
owner-approved separate extension experiment. Production integration remains future
work; it is not permission to enable outlines on the current tab-capture path.

## Reproduction and checks

Private artifacts under `/Users/yureeh/scryframe-research/`:

- `broad-truth-review-20261023/`: all-target plan, source recipes, original findings,
  corrected `verified-findings.json`, source ID mapping and image cleanup receipt.
- `broad-reviewed-evaluation-20261023/`: invalidated intermediate report; do not use.
- `broad-reviewed-verified-evaluation-20261023/`: authoritative labels/catalog,
  pinned commands/logs, both raw evidence/accounting reports, guard replay and
  verification receipt.
- `broad-threshold-grid-20261023/`: predeclared grid, six configs, exact upstream
  commands, raw evidence/accounting and `guard-grid.json`.

Use retained commands with fresh exclusive output paths. All upstream runs use
CardVision `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`. Focused accounting tests:
five passed. Actual hover ambiguity-guard tests: five passed. Source labels,
coordinates/kinds/readability and unique board IDs were verified. No production
code changed; full root checks were not repeated for this research/documentation
increment. Prior full checks remain recorded in the preceding delivery.
