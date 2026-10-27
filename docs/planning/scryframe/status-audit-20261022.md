# Scryframe evidence/status audit — 2026-10-22

This is a **dated evidence snapshot**, not another tracker. The [board](kanban.md)
is the sole authority for mutable state, priority, size and dependencies. All 90
board records are listed exactly once below. Future functionality is not marked
implemented. Owner-accepted history is preserved; this audit grants no new acceptance.

## Where the product actually is

We have a synthetic Chrome/Brave capture/geometry proof, real Scryfall metadata,
a pinned isolated inference environment, private 64-entry English reference bank,
exploratory permissioned Ghent inference/evaluation and an owned synthetic UX demo.
**We do not yet have a browser extension that recognizes real Magic cards.**
No model has been fine-tuned; no usable training checkpoint/MPS training path is
verified. No locked final evaluation or public-release readiness is established.

The metadata pool (21,692 identities) and embedded bank (64 entries) are different.
The original 500 metadata cap was explicitly removed. Roughly 500 recognition
references is now a reasonable proposed next pilot-bank target, not current output
or an automatic guarantee of 500 distinct cards/artworks being covered. English
only; Japanese image work remains deferred. No mass download is part of this audit.

## Exact Done audit

Of **16 Done records**:

- **1 is partial relative to its original user-facing outcome: SCF-071.** Its
  accepted fail-closed proof prevents self-recognition by disabling selection for
  the session. Usable previews while recognition continues are still missing.
- **3 others have explicit native failure-flow verification gaps: SCF-067,
  SCF-072 and SCF-074.** These refer partly to the same unavailable denial/revocation
  and independent stream/device-failure flows; do not count them as three distinct
  reproduced runtime bugs. Automated tests and ordinary cleanup observations exist.
- **12 are complete for their accepted bounded scope.** Several are decisions,
  fixtures or metadata work, not product features. SCF-075 is in this group because
  the owner revised it to uncapped Modern metadata selection; its 64-entry downstream
  bank is not evidence that SCF-075 silently stopped at 64 cards.

Thus **4 Done records carry an explicit partial-outcome or native-verification
qualification**, but only **1** represents a known partially implemented user-facing
outcome. Do not say either “all Done features are finished” or “four features are
broken.” Full details for all sixteen follow. Earlier broad lock-related recheck
warnings were followed by the native SCF-074 completion run; current specific skips
remain. No accepted record was silently reopened or converted into a passing test.

## Snapshot counts and reconciliation

| Board state | Records | Meaning in this audit |
| --- | ---: | --- |
| Done | 16 | Owner-accepted bounded scope; qualifications below. |
| In Review | 8 | Delivery awaits owner acceptance; limits are explicit. |
| In Progress | 4 | Full acceptance not met. |
| Backlog | 62 | Future scope; some preparatory evidence explicitly noted. |

Ready for Discussion / Ready for Approval / On Hold / Blocked each have zero records.
SCF-077 returned from In Review to In Progress because promised decode/limit fixtures
are missing. Counts are therefore 4 In Progress and 8 In Review, rather than the
previous 3 and 9. No Done transition or additional owner acceptance occurred.
Stale “Not executed” summaries for delivered SCF-011/075/076/012 are corrected in
E03; append-only historical results remain identifiable. Broad product phrases such
as “curate representative recordings” must not turn one-group pilot evidence into
representative accuracy.

## Every Done record

| ID / accepted story | Evidence and exact remaining limitation |
| --- | --- |
| [SCF-000: Review the M0 audit and engineering foundation](epics/e01.md#scf-000) | Complete review: inspected repository/upstream A–H audit; owner accepted M0. Legal/training unknowns were recorded, not resolved by M0. |
| [SCF-062: Review independent Scryframe ownership and isolation](epics/e01.md#scf-062) | Complete decision: ADR 0004 accepted; lightweight adapter, external CV environment, standalone extension. No new backend/Core generalization. |
| [SCF-063: Freeze the first supported tabletop viewing conditions](epics/e01.md#scf-063) | Complete scope decision: tabletop-first, readable English single-face defaults; Modern subsequently selected. This defines targets, not achieved accuracy. |
| [SCF-010: Normalize authored Scryfall JSONL and export metadata](epics/e03.md#scf-010) | Complete fixture-only normalizer/export: identities, exclusions, deterministic hashes and exclusive outputs. Full128 reference preference was corrected later in SCF-012/136; old art-only generations are historical, not current embedding inputs. |
| [SCF-066: Create a deterministic synthetic video-player fixture](epics/e02.md#scf-066) | Complete owned fixture: reproducible video/player/embeds, target coordinates and no audio. It is synthetic, not evidence of ML skill. |
| [SCF-067: Activate video-only Chromium tab capture](epics/e02.md#scf-067) | Implemented/accepted capture; native verification gap: independent permission-denial/revocation flow was unavailable. Actual video-only start/stop/restricted-page behavior observed; rejection tests are automated, not native denial evidence. |
| [SCF-068: Bind hover coordinates to the gameplay surface](epics/e02.md#scf-068) | Complete bounded top-frame mapping: CSS/capture/video coordinates and stale-binding rejection. Arbitrary iframe interiors and async inference binding are outside this proof. |
| [SCF-069: Keep mapping correct through zoom fullscreen and resize](epics/e02.md#scf-069) | Complete supported geometry proof: zoom/fullscreen/resize/contain/cover; unsupported transforms fail visibly. Earlier lock-related final recheck was later followed by native completion; do not keep presenting that blanket gap as current. Arbitrary monitor/OS geometry is unvalidated. |
| [SCF-070: Validate extension messages and keep pixels private](epics/e02.md#scf-070) | Complete bounded trust validation: role/sender/document/session/size guards, private pixels, CSP/permissions. Release-grade security/privacy certification is a separate future gate. |
| [SCF-072: Reconcile capture lifecycle and release resources](epics/e02.md#scf-072) | Implemented/accepted lifecycle; native verification gap: independent stream/device failure and permission-revocation paths were not observed natively. Navigation/tab closure/worker recovery were observed; injected track-ended/race tests are separate evidence. No ML worker/resources exist yet. |
| [SCF-071: Prevent extension overlays entering recognition samples](epics/e02.md#scf-071) | PARTIAL ORIGINAL USER-FACING OUTCOME: accepted session-wide abstention safety proof. Showing the synthetic preview disables selection until Stop; hiding it does not resume recognition. Masking/compositor-safe sampling beneath usable previews is not implemented. |
| [SCF-073: Expose embedded-player hover limitations honestly](epics/e02.md#scf-073) | Complete limitation-reporting scope: top-frame state clears at same/cross-origin embeds and explicitly reports unsupported hover. Generic iframe recognition remains unsupported, not a hidden passing test. |
| [SCF-074: Verify the synthetic capture proof in Chrome and Brave](epics/e02.md#scf-074) | Accepted bounded Chrome/Brave matrix WITH SKIPS: independent native denial/revocation and device/stream-failure flows unavailable. Very short Brave viewport and rotation are unsupported; delayed-reply cases are Node-only. Local proof/privacy observations are not general site, browser or release certification. |
| [SCF-011: Acquire and refresh bounded Scryfall bulk snapshots](epics/e03.md#scf-011) | Complete bounded bulk transport: real 119,115-record snapshot, verified cache, retry/integrity/publication checks. Interrupted downloads restart; byte-range resume is explicitly unsupported. No artwork/footage acquisition is implied. |
| [SCF-075: Select the initial tournament-relevant catalog](epics/e03.md#scf-075) | Complete OWNER-REVISED METADATA scope: 77,073 eligible English Modern printings / 21,692 identities, no 500-row cap. Not historical footage coverage or a recognition bank. Full128 image-choice correction is in SCF-012/136; older frozen projections must not be used for embedding. |
| [SCF-076: Prepare the isolated pinned inference environment](epics/e03.md#scf-076) | Complete isolated pinned inference environment: Python 3.10.17, clean CardVision pin, lock/freeze/provenance, toy wiring and video decode. No PyTorch/YOLOX training/MPS validation implied. |

## Every In Review record

| ID / story | Delivery and missing work |
| --- | --- |
| [SCF-061: Deliver the full tabletop-first story backlog](epics/e01.md#scf-061) | Delivered ten-epic working backlog and integrity checks; awaits owner acceptance. Later audit reconciles status/evidence drift; no implementation approval follows from backlog acceptance. |
| [SCF-012: Verify the strict CardVision catalog consumer](epics/e03.md#scf-012) | Actual strict pinned parser and identity-root/sidecar checks delivered, including full catalog. Awaits owner acceptance; parser compatibility is not model accuracy. |
| [SCF-136: Extend Modern references to English/Japanese with full-card preprocessing](epics/e03.md#scf-136) | English/Japanese metadata + full-card projection delivered for review. Current policy is English-only; Japanese reference/image work is deferred. Dormant metadata is not Japanese recognition support. |
| [SCF-085: Verify and acquire unchanged baseline model artifacts](epics/e04.md#scf-085) | Unchanged ONNX model bytes/contracts/notices verified; CPU smoke finite. Awaits acceptance; no trainable checkpoint, training rights or browser performance proven. |
| [SCF-080: Record gameplay footage permissions and provenance](epics/e04.md#scf-080) | Two owner retention/annotation attestations and source metadata recorded. Ready for that bounded provenance review, not legal clearance for training/publication or frozen independence. |
| [SCF-079: Build and version a Magic reference bank](epics/e03.md#scf-079) | Repeatable 60-entry builder and additive 62/64 banks with identity groups/hashes delivered. Ready for bounded bank review; not roughly 500 references, broad art coverage or browser-bank performance. |
| [SCF-081: Curate representative tabletop recording groups](epics/e04.md#scf-081) | Reviewable bounded pilot: 15 sampled Ghent frames across generations, sampling rationale/source hashes and explicit limitations. Second recording unopened; independent multi-event representativeness/splits NOT established. Accept only the exploratory pilot scope, not a complete evaluation dataset. |
| [SCF-138: Prove overlap choices and preview controls in an owned fixture](epics/e06.md#scf-138) | Owned synthetic interaction fixture: overlap chooser, candidates/Unknown, stable preview, pin/unpin, freshness and controls; Node + in-app walkthrough evidence. Awaits owner review. No ML/capture integration, native Chrome/Brave UI or screen-reader certification. |

## Every In Progress record

| ID / story | Delivery and missing work |
| --- | --- |
| [SCF-077: Acquire authorized reference images safely](epics/e03.md#scf-077) | PARTIAL VALIDATION: real bounded English acquisition/hash/decode checks + cleanup delivered; existing tests cover origin/redirect/transport/selection only. Promised malformed-image, decoded-format and dimension-limit fixtures remain. Returned from In Review to In Progress by this audit; no data/rights approval changed. |
| [SCF-082: Annotate tabletop cards and uncertain identities](epics/e04.md#scf-082) | PARTIAL: separate assistant label generations preserve owner originals. Current expanded manifest has 106 points, with 34 physical identities still unknown. No exhaustive box/quad dataset or representative independent source coverage. |
| [SCF-084: Implement grouped recognition evaluation and outcome accounting](epics/e04.md#scf-084) | PARTIAL: stdlib all-point accounting exists with tests; grouped split freeze SCF-083, sufficient named cohorts and group-aware inference remain unmet. Exploratory preparation does not pass that dependency. |
| [SCF-086: Run unchanged models on real tabletop frames](epics/e04.md#scf-086) | PARTIAL: real unchanged-model runs, 60/62/64 comparisons, detection/stack/geometry probes exist. No locked split, representative precision/coverage or full resource benchmark. No production-readiness or fine-tuning decision. |

## Every Backlog record

These remain future full stories even where a bounded diagnostic or supplied-data
fixture already exists. Parents are review records, not extra implementations.

### E01

| ID / story | Actual status / remaining scope |
| --- | --- |
| [SCF-064: Resolve trainable checkpoint availability and rights](epics/e01.md#scf-064) | M0 established that published artifacts are inference-only. Dedicated trainable initialization availability/rights decision remains unfinished; no author contact authorized. |
| [SCF-065: Map desktop browser capture and packaging feasibility](epics/e01.md#scf-065) | Initial architecture contains portability facts; dedicated current browser capture/package feasibility story and per-browser evidence are not complete. |

### E02

| ID / story | Actual status / remaining scope |
| --- | --- |
| [SCF-040: Complete the capture geometry and security proof](epics/e02.md#scf-040) | Child proof evidence exists, but aggregate review/acceptance is not performed. Preserve overlay safety limitations and native skips; this parent is not automatically Done. |

### E03

| ID / story | Actual status / remaining scope |
| --- | --- |
| [SCF-078: Refresh references without silently changing frozen catalogs](epics/e03.md#scf-078) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |

### E04

| ID / story | Actual status / remaining scope |
| --- | --- |
| [SCF-020: Complete the unchanged tabletop recognition baseline](epics/e04.md#scf-020) | Exploratory runs exist; formal baseline completion still needs annotation/splits, adequate named physical coverage, operating-point decision and evaluation evidence. |
| [SCF-083: Freeze recording-group splits and prevent leakage](epics/e04.md#scf-083) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-087: Choose the smallest evidence-based recognition improvement](epics/e04.md#scf-087) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-088: Calibrate development thresholds and freeze release criteria](epics/e04.md#scf-088) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |

### E05

| ID / story | Actual status / remaining scope |
| --- | --- |
| [SCF-030: Complete Mac CPU MPS and checkpoint export preflight](epics/e05.md#scf-030) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-031: Complete bounded Magic training and comparison](epics/e05.md#scf-031) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-089: Approve trainable initialization and experiment lineage](epics/e05.md#scf-089) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-090: Lock the separate Mac training environment](epics/e05.md#scf-090) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-091: Prove a CPU training step and checkpoint export](epics/e05.md#scf-091) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-092: Validate MPS operations and compare measured CPU cost](epics/e05.md#scf-092) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-093: Adapt upstream synthetic scenes to tabletop conditions](epics/e05.md#scf-093) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-094: Prove checkpoint recovery before long training](epics/e05.md#scf-094) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-095: Fine-tune the recognizer when retrieval errors justify it](epics/e05.md#scf-095) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-096: Fine-tune the detector when localization errors justify it](epics/e05.md#scf-096) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-097: Export selected candidates and rebuild compatible banks](epics/e05.md#scf-097) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-098: Compare the frozen candidate to the unchanged baseline](epics/e05.md#scf-098) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |

### E06

| ID / story | Actual status / remaining scope |
| --- | --- |
| [SCF-041: Complete the tabletop recognition extension MVP](epics/e06.md#scf-041) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-099: Load a coherent local ONNX runtime and artifact set](epics/e06.md#scf-099) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-100: Select the hovered detection and abstain on uncertainty](epics/e06.md#scf-100) | PARTIAL PREPARATION ONLY: pure compiled TypeScript overlap guard executed on real-model outputs; no live inference/capture integration or automatic general surface recovery. Story dependencies and full acceptance remain open. |
| [SCF-101: Render safe full-card details and Scryfall links](epics/e06.md#scf-101) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-102: Support stable pinned previews and accessible quick controls](epics/e06.md#scf-102) | PARTIAL PREPARATION ONLY: supplied-data pinning/stability/freshness controls in SCF-138 fixture. Real recognition preview/lifecycle integration and accessibility validation remain future. |
| [SCF-137: Offer uncertain candidates and explicit manual selection](epics/e06.md#scf-137) | PARTIAL PREPARATION ONLY: synthetic instance/identity chooser + explicit Unknown/manual state. Real detector candidate UI and freshness integration remain future. |
| [SCF-103: Recover initialization network and backend failures](epics/e06.md#scf-103) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-104: Integrate recognition with capture session cleanup](epics/e06.md#scf-104) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-105: Test tabletop recognition across live and recorded players](epics/e06.md#scf-105) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-106: Explain unsupported and unknown conditions in the product](epics/e06.md#scf-106) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |

### E07

| ID / story | Actual status / remaining scope |
| --- | --- |
| [SCF-107: Expand the catalog and handle new sets from measured misses](epics/e07.md#scf-107) | Two-card bank supplements are exploratory preparation. Measured broader catalog/art expansion, new-set update workflow and browser costs remain future; roughly 500 is a proposed pilot-bank target, not delivered coverage. |
| [SCF-108: Validate digital gameplay as a separate secondary domain](epics/e07.md#scf-108) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-109: Evaluate common additional card faces and layouts](epics/e07.md#scf-109) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-110: Profile browser inference and bank loading costs](epics/e07.md#scf-110) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-111: Verify stable long sessions and repeated activation](epics/e07.md#scf-111) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-112: Update and roll back model catalog and bank as one set](epics/e07.md#scf-112) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-113: Evaluate geometric verification only for residual errors](epics/e07.md#scf-113) | PARTIAL PREPARATION ONLY: ORB surface feasibility and 13-region fixed development control panel ran under explicit bug-investigation authorization. No calibrated candidate-discovery/general geometry runtime or full story dependency waiver. |
| [SCF-114: Evaluate direct-video capture as a measured optimization](epics/e07.md#scf-114) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |

### E08

| ID / story | Actual status / remaining scope |
| --- | --- |
| [SCF-050: Complete measured Chromium beta preparation](epics/e08.md#scf-050) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-051: Authorize each artifact and public release channel](epics/e08.md#scf-051) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-115: Produce a reproducible unpacked extension archive](epics/e08.md#scf-115) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-116: Complete attribution notices and artifact rights inventory](epics/e08.md#scf-116) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-117: Audit extension privacy permissions and trust boundaries](epics/e08.md#scf-117) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-118: Run the Chromium website and failure regression matrix](epics/e08.md#scf-118) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-119: Prepare installation support and takedown procedures](epics/e08.md#scf-119) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-120: Conduct a bounded tabletop viewer beta](epics/e08.md#scf-120) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-121: Run the locked end-to-end tabletop release evaluation](epics/e08.md#scf-121) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-122: Publish only the approved Chromium release artifacts](epics/e08.md#scf-122) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-123: Maintain releases and respond to defects or rights requests](epics/e08.md#scf-123) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |

### E09

| ID / story | Actual status / remaining scope |
| --- | --- |
| [SCF-124: Verify Edge using the existing Chromium implementation](epics/e09.md#scf-124) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-125: Prove Firefox capture and inference context feasibility](epics/e09.md#scf-125) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-126: Port the companion to proven Firefox boundaries](epics/e09.md#scf-126) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-127: Validate Firefox packaging and tabletop behavior](epics/e09.md#scf-127) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-128: Prove Safari capture runtime and packaging feasibility](epics/e09.md#scf-128) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-129: Port and package the proven Safari companion](epics/e09.md#scf-129) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-130: Validate Safari tabletop behavior and distribution requirements](epics/e09.md#scf-130) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-131: Certify advertised desktop browser and OS combinations](epics/e09.md#scf-131) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-132: Release each additional desktop port after separate review](epics/e09.md#scf-132) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |

### E10

| ID / story | Actual status / remaining scope |
| --- | --- |
| [SCF-060: Complete real Strixia and Lyceum presentation](epics/e10.md#scf-060) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-133: Present the real Scryframe product and releases](epics/e10.md#scf-133) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-134: Expose actual Scryframe experiment evidence in Lyceum](epics/e10.md#scf-134) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |
| [SCF-135: Verify the extension stays independent of Strixia services](epics/e10.md#scf-135) | Not delivered for its full story scope. See the epic card for implementation steps, dependencies, acceptance and verification. No implementation or owner acceptance is claimed. |

## Latest geometry result — scope and decision

The owner authorized the expanded development check after the overlap safeguard.
The frozen panel contains three overlap pairs, seven previously source/reference-reviewed physical
point targets and three visually checked noncard regions, with eight references
used for every region. These are 13 regions / 34 correlated point positions from
one existing development recording, **not 34 independent test examples**.

- Qualified front surfaces in two of three overlap pairs: Sacred Foundry and Ugin's
  Labyrinth. Each includes two front points and excludes two rear controls; projected
  quads have about 0.91/0.90 IoU with the manually outlined front polygons. This is
  approximate static geometry, not perfect boundaries or temporal validation.
- Seven known physical targets: six correct geometric matches, one abstained
  (Forest), zero wrong identities in this small fixed eight-reference panel.
- Three negative regions (packaging, interview face, trophy/plants): zero qualified
  fits across 24 candidate-region checks; all 15 checked positions abstain.
- Twelve fits reached eight inliers but failed the upstream convex/area plausibility
  rule, including wrong-card and noncard fits. Inlier count alone is unsafe.
- Third overlap pair remains unresolved. Unknown rear identities stay unknown; no
  model proposal was promoted to annotation truth. Candidate discovery and broad
  art coverage were not tested; geometric matching against eight supplied references
  is not automatic retrieval over the full Modern pool.

Evidence is private in `/Users/yureeh/scryframe-research/ghent-geometry-validation-20261022`
(plan, exact script/settings, results and verified findings). Eight acquired English
references (778,647 bytes total) and the temporary review contact sheet were deleted.
Provenance/checksums remain. Models, 64-entry bank, thresholds, owner labels and
browser runtime are unchanged; second recording stays unopened. No training,
publication, upstream modifications or runtime geometry integration occurred.

## Ordered next work

1. Complete SCF-077's missing acquisition/decode fixtures, then return it for review.
2. Review the delivered bounded stories individually; especially make SCF-071's
   proof-only scope and SCF-081's single-group pilot limits explicit before acceptance.
3. Improve physical truth/art coverage; define a sourced roughly-500-reference pilot
   selection and separately bounded acquisition, keeping model/bank versions frozen.
4. Turn the geometry lead into a reproducible candidate-discovery + fit-validity
   comparison against the conservative guard; include unknown cards, wrong art,
   duplicate/repeated instances, true overlapping projected surfaces and transition
   frames. Measure complete-stage latency, not matching time alone.
5. Resolve dataset/source independence and recording-group split protocol before
   final-test access. Calibrate supported-domain acceptance only on development data.
6. Review the aggregate capture proof, then integrate coherent local artifacts and
   inference with real candidate UX, freshness, overlay-safe continuing capture and
   cleanup. Only then claim a recognition-enabled browser MVP.
7. Run the actual Chrome/Brave tabletop and failure matrix, long-session/performance
   checks, rights/privacy/release gates. Fine-tuning remains conditional on evidence
   and a verified trainable initialization; other browsers/Strixia presentation follow.

No new full-story implementation or publication is authorized by this proposed order.
The current continuation authorized geometry validation and this status reconciliation.

## Checks for this audit

Locked uv sync, Ruff check/format (243 files) and strict mypy (113 sources) passed.
Full root pytest: **423 passed in 248.57s**, with a fresh unique `--basetemp` to avoid
an existing generated-output name collision. All 90 audit rows/IDs, story links,
dependency targets, acyclic graph and relative audit links were verified. No new
native browser test or repository runtime code change occurred. Private delivery
validation also checks reference cleanup, owner-label preservation and clean pin.
