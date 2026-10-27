# Balanced batch delivery — 2026-10-22

The owner approved closing SCF-099 and implementing SCF-087/103/083. The
[board](kanban.md) records SCF-099 acceptance and keeps all three new deliveries
In Review pending owner acceptance. No future functionality is marked implemented.

## Delivered

- [SCF-087 decision](recognition-decision-20261022.md): verified baseline hashes,
  separated reference gaps/instance errors/abstention/unknown truth and chose the
  smallest conservative overlap comparison. Training remains unselected.
- [SCF-103 recovery](runtime-recovery-20261022.md): actual Chrome/Brave automatic
  WASM fallback, Chrome missing-model/Stop-during-loading checks and six new worker/
  host/asset tests. Existing production recovery code passed without a patch.
- [SCF-083 partitions](partition-delivery-20261022.md): standard-library adapter,
  seven proof tests and reproducible private manifests for 15 exposed Ghent frames,
  with the historical source reserved and final-test readiness explicitly false.
- Approved icon assets retained in normal/private builds. Forty private-build
  output hashes match the existing installed path; temporary missing-file and
  worker overrides were restored. Chrome shows the icon; Brave's cached placeholder
  means its visual refresh is not yet verified.

## Actual verification

- Locked workspace sync passed. Root Ruff check/format passed; strict mypy passed
  on 115 sources.
- Scryframe package tests: **87 passed, 10 skipped**. Decoder tests skip because
  Pillow remains outside the lightweight workspace; decoder implementation did
  not change in this batch.
- Strict TypeScript/build and extension tests: **88 passed**, including the owned
  real ORT WASM graph. Worker fixture tests characterize loader lifecycle; native
  real-model checks independently establish fallback.
- Partition proof tests: **7 passed**. Initial missing-module collection failure
  preceded implementation; the implemented adapter then passed.
- Original and reproduced partition outputs match byte-for-byte. A third generation
  from the final adapter, including permission-hash verification, matches too.
- Board validation: 90 unique linked IDs, valid dependency targets and no cycles;
  snapshot counts are 30 Done / 3 In Review / 57 Backlog, none In Progress.
- Owner-label checkpoint equality passed for all three source files. No reserved
  pixels/labels/results were opened. Temporary fixture port 8890 is no longer
  listening. `git diff --check` passed.
- Full root pytest: **432 passed, 10 skipped in 289.88 s**. The earlier
  redirected run was interrupted across a user continuation; its partial log is
  retained and is not represented as a pass. The final run log is
  `balanced-batch-20261022/root-pytest-final.log`.

## Review and limits

Code review: skipped (ce-code-review unavailable). Its scope rules exclude
untracked files unless staged; all scoped batch source/tests remain untracked,
staging was not authorized, and unrelated tracked work is not a valid substitute.
The failed scoped attempt and limitation are recorded in private
`balanced-batch-20261022/code-review-attempt.json`. No completed dedicated review
receipt is claimed.

Supplemental read-only reuse, test-value and comment reviews completed. Quality
and efficiency reviews were completed inline after old dispatch handles became
unavailable across the continuation. No substantive required fix remained; two
comment-only suggestions were skipped to preserve the protected proof-test files.
The final manual scan checked source/hash bindings, group leakage, exclusive
output creation, actual worker lifecycle and unchanged capture permissions.

The immediate research gap is twelve unverified displayed identities and 34
unknown physical-face point labels, with only one exposed recording group and no
video-time false-tooltip measurement. SCF-088 must report those gaps rather than
invent calibrated thresholds or treat correlated frames as independent samples.
SCF-100 still needs its accepted prerequisites; this batch adds no frame-processing
protocol, detection outline layer or live card preview.

Cold/warm browser initialization timings and long-session memory were not measured.
Shared-uploader and perceptual duplication review remain open; empty train/test
files do not establish independent evaluation. Existing models, 64-reference bank
and acceptance settings remain unchanged. No new artwork/footage download, training,
new dependency, permission expansion, Git commit/push, license choice or publication.

## Subsequent owner-requested panel polish

The owner asked to remove the ugly ERR badge and use the logo in the panel.
Restricted browser pages now leave the badge clear with a friendly explanatory
toolbar title; genuine failures use `!`, including unconfirmed Stop. Timeout text
remains specific. The panel header uses the approved packaged icon, active copy
states what capture currently does, and runtime/backend details are collapsed under
Diagnostics. No capture authority, message schema or browser permission changed.

Strict TypeScript/build and all **89 extension tests passed**. The two new expected
assertions failed before implementation. An intermediate wording change failed the
existing timeout assertion; the friendly timeout explanation was restored and the
full extension suite then passed. One helper initially used root-relative paths
from the extension directory and failed with FileNotFoundError; rerunning it from
the repository root applied the intended source changes. No failed attempt is
represented as passing verification.

Native Chrome verified the restricted-page title, displayed the logo/new panel
copy with Diagnostics collapsed, and stopped capture afterward. The private build
has 40 verified output files at the existing installed path, with backups/evidence
in `/Users/yureeh/scryframe-research/panel-polish-20261022`. Its source generation is
`browser-extension-panel-final-20261022`. No Brave native recheck or full Python
suite rerun is claimed for this extension-only follow-up; the earlier 432/10 root
result remains the batch result before these TypeScript/HTML/CSS changes.
