# Scryframe research evidence

Lyceum currently has no running dashboard. This index consumes the existing
Scryframe reports rather than creating another experiment tracker or exposing
private frames, model banks or local filesystem paths to a public service.

| Question | Recorded evidence | What it does not establish |
| --- | --- | --- |
| Which models are used? | Original CardVision YOLOX-Nano detector and MobileNetV3-Small recognizer, 128-dimensional embeddings; [upstream and rights inventory](../scryframe/LICENSES.md) | Architecture reuse alone does not prove Magic accuracy. |
| How was the complete Modern bank evaluated? | [Complete-bank comparison](../../docs/planning/scryframe/complete-modern-comparison-20261025.md) | Exposed development frames are not an independent final test. |
| What do the additional formats contain? | [Six-format delivery](../../docs/planning/scryframe/remaining-formats-20261031.md) and [Pauper integration](../../docs/planning/scryframe/pauper-integration-20261031.md) | An identity in the bank is not guaranteed to be recognized in every language, artwork or video condition. |
| How current are the catalogs? | [12 November refresh](../../docs/planning/scryframe/release-finalization-20261112.md): all ten pools, 1,722 shared new inputs, per-pool release IDs and unchanged Modern development outcomes; 1.0.1 publication verified in the dashboard and public listing on 13 November | Public availability does not establish complete recognition or a final accuracy estimate. |
| Does the Firefox package preserve the reference data? | All 70 virtual files in the ten 1.0.1 pools reconstruct the expected hashes and pass the upstream semantic loader; [delivery](../../docs/planning/scryframe/release-finalization-20261112.md) | Offline validation does not establish native player compatibility, Mozilla signing or a public release. |
| Did geometric matching help? | [ORB/RANSAC experiment](../../docs/planning/scryframe/artwork-geometry-results-20261029.md) | CPU homography results do not establish browser parity or justify automatic adoption. |
| Was the geometry decision revisited? | [Frozen negative-query experiment](../../docs/planning/scryframe/geometric-release-review-20261112.md) | Correlated development queries are not an independent release-accuracy estimate; geometry remains outside the shipped runtime. |
| Was fine-tuning promoted? | [Owner's v1 baseline decision](../../docs/planning/scryframe/owner-review-v1-focus-20261025.md) | Completing a training experiment does not mean its weights replaced the original models. Further training is not currently scheduled. |
| What is validated for release? | [Functional first-beta gate](../../docs/planning/scryframe/release-functional-gate-20261102.md), [browser matrix](../scryframe/BROWSERS.md) | No public accuracy percentage, universal browser support or guarantee of complete recognition. |
| What costs were measured after release? | [17 November capture and lossless-decode comparison](../../docs/planning/scryframe/final-static-demo-performance-20261117.md): actual Chrome tabCapture/offscreen versus direct video, plus byte-identical PNG decoding | Fixture timings are not hover-to-image guarantees, Brave/Windows measurements or accuracy. |
| Did always comparing four orientations help? | Same report: 44 development points per arm, no outcome changes and higher median latency; experiment rejected | Existing unknowns and disputed labels remain; predictions do not become ground truth. |

The [product](../scryframe/README.md), [privacy policy](../scryframe/PRIVACY-public.md)
and [public release](https://chromewebstore.google.com/detail/scryframe/mlmogdcgfhbhanmnhimogapcipponohj)
are the viewer entry points. The extension performs recognition without Strixia
or Lyceum being reachable; these pages add explanation, not runtime dependencies.

The [local static product page](../../apps/web/projects/scryframe/README.md)
consumes these links and the two architecture diagrams. It is not deployed and
does not implement a shared Strixia router or Lyceum dashboard.

Future visual consumers should link the producer's configuration and source/model/
catalog/bank hashes, distinguish development from independent evaluation, and show
missing evidence explicitly. Do not turn the absence of a report into zero errors
or a synthetic chart.
