# Two-reference development comparison — 2026-10-23

SCF-088 evidence, not calibrated release acceptance. The owner approved one English
reference each for Blood Moon and Urza's Saga, including a bounded single-faced
Saga opt-in. The browser still uses its original 64-reference bank.

## Work performed

Predeclared six six-second Ghent development windows centered at 600, 3000, 4200,
6600, 8400 and 9600 seconds. Acquired section-only temporary clips under existing
64 MiB/file, 90-second/extraction and 2 GiB free-reserve limits; deleted clips after
extracting 72 frames at 2 Hz. Manually reviewed seven card-pointer trajectories
and four simultaneous negative-pointer trajectories on the cutaway. Identity
labels and readability were frozen before new inference. Owner annotations and
the reserved second recording remain untouched.

Truth uses Oracle ID plus face index, encoded through upstream `printingOf`
groups. No exact printing is asserted. Front-face catalog entries are resolved
using source face metadata rather than requiring every row's name to equal its
parent card name. Some Ugin's Labyrinth title text appears French; English reference
selection does not imply English-only gameplay or proven language coverage.

The source-title follow-up reviewed the six earlier name findings. Eight additional
uncertain crops were inspected without adding scoring identities; unresolved truth
remains unresolved. Temporary review crops/contact sheets were deleted with hashes
and recipes retained. This is reference-assisted development annotation after earlier
baseline exposure, not blind test evidence.

## Measured results

Unmodified CardVision commit `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`, released
ONNX models and acceptance configuration (similarity 0.62, margin 0.05, rotation
retry enabled) were reused. No training occurred.

| Point outcomes | Preserved 64 bank | Separate 66 bank |
| --- | ---: | ---: |
| Correct named card | 23 | 38 |
| Missing reference | 60 | 0 |
| Abstained | 1 | 45 |
| No raw detection at target | 0 | 1 |
| Wrong displayed card | 0 | 0 |
| Suppressed on negative target | 48 | 48 |

There are 84 positive point events, including 75 readable and nine uncertain due
to partial hand occlusion. On the readable subset, correct coverage rises from
20/75 to 35/75 (26.7% to 46.7%). Across all positive events it rises from 23/84 to
38/84 (27.4% to 45.2%). These are repeated samples of three identities in one
recording group, not independent trials or general accuracy estimates.

Blood Moon contributes 12 new correct events. Urza's Saga contributes three;
44 Saga events abstain and one lacks a raw detection at the pointer. Ugin's
Labyrinth remains 23 correct and one abstained. Paired upstream comparison found
no observed regressions on these targets. Point-local coverage is not box recall.

The stored chosen-orientation evidence ranks Saga first on 31 of its 47 detected
targets. Other top matches include Eldrazi Temple (nine) and Orim's Chant (four);
all incorrect top matches abstain. Thus forcing acceptance risks converting safe
unknowns into wrong cards. These scores do not establish whether crop quality,
rotation selection or artwork mismatch causes the remaining failures.

Replay through the extension's actual all-raw-hit ambiguity guard preserves these
38 correct displays with zero wrong displays on the sampled points. This does not
validate all stacks or browser timing. A stricter post-acceptance similarity filter
of 0.75 leaves 31 correct displays, 0.85 leaves 16, and 0.90 leaves ten; tested
margin filters 0.05/0.10/0.15 do not change these counts. This is **not** a complete
upstream threshold sweep: changing upstream acceptance can change rotation retry.

Python CPU frame time for the candidate run: median 114.85 ms, nearest-rank p95
159.7 ms, range 48.8–180.7 ms. Process wall time was 11.22 seconds; maximum resident
set was 321,454,080 bytes. Workspace tests ran concurrently, so these are diagnostic
measurements, not an isolated speed comparison or browser hover-latency result.

## Inputs, cleanup and reproducibility

All private artifacts are under `/Users/yureeh/scryframe-research/`:

- `calibration-evidence-20261023/`: predeclared plan, acquisition receipts, frame
  hashes, manual truth protocol, validated labels, commands/logs, paired comparison,
  raw evidence, accounting, guard replay, resource log and cleanup receipts.
- `calibration-two-references-20261023/`: selection and reference provenance.
  Two images totaled 234,607 bytes, below the approved 6 MiB total limit. Both
  originals were hash-checked and deleted after verified bank construction.
- `calibration-66-bank-verified-20261023/`: separate 66 × 128 bank and provenance.
  Its first 64 rows equal the baseline exactly. Distribution remains unapproved.

Bank SHA-256:

```text
64: ea6f8661f0f1e3d2015075570ed18015d84343fc548056eb4f67ca40be4e3339
66: e174a86bbe97de18cbbf2a3b6705783ed5927460a8ba98b2c2e173dd9973e4b0
```

Preparation initially rejected a front-face/parent-name mismatch; the corrected
mapping preserves Oracle and face semantics. Upstream label validation then required
reachability fields and short attribute values, so a new validated manifest was
written, retaining the draft. An initial bank generation failed on a dangling
identity group before inference; a separate verified generation retains all group
nodes. No failed output was silently substituted for the successful result.

## Decision and remaining work

Keep thresholds unchanged for private experimentation. This sample provides no
evidence that stricter filtering improves correctness; it removes correct displays.
Do not lower thresholds to force the Saga cases through. Diagnose their selected
crops, orientations and reference-art mismatch before choosing another reference
or training. The 66 bank is an experimental comparison, not an installed upgrade.

SCF-088 stays open: one group, three identities and six seconds of negative video
cannot establish the provisional 95% precision objective or freeze useful release
coverage/latency/false-tooltip limits. Four negative pointers share that same six
seconds; do not report them as 24 independent seconds. Sampling at 2 Hz cannot
measure between-sample false tooltips. Additional verified identities, difficult
negatives, full retry-aware threshold comparison and browser interaction evidence
are still needed. SCF-100's safe outlines and spatial reliability remain unfinished.

Verification: root locked sync, Ruff check/format, strict mypy and pytest passed:
433 passed, ten skipped. Skips are Pillow-dependent decoder cases in the lightweight
workspace. The focused reference tests passed (14 passed, ten skipped). No new
browser permissions, remote executable code, publication or reserved-source access.
