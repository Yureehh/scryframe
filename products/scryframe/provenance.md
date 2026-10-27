# Model, dataset and publication records

Current status (2026-10-27): verified private model/bank/catalog generations and
development evaluation artifacts exist outside Git. The installed 1.0.0 uses the
unchanged original CardVision models, not a trained Magic replacement.
[Delivery](../../docs/planning/scryframe/v10-private-closure-20261027.md) and
[release gate](../../docs/planning/scryframe/store-1.0.0-readiness-20261027.md)
link actual evidence. Requirements below remain the per-artifact publication gate.


Historical M0 status: no Scryframe dataset, reference bank, trained checkpoint or export existed.
The upstream candidates and rights gaps are in [LICENSES.md](LICENSES.md). The
following fields define the required reports once real artifacts exist.

## Model provenance report

Record model/release ID, source URL/revision, component license and notices,
initialization architecture/checkpoint/hash, training-data and split IDs, permission
review, training/export code commits including dirty-tree patch/hash, full config,
seed, system/dependency versions, device, timestamps/duration, peak memory,
warnings/failures, checkpoint hash, export tools/opset/hash, parity results,
reference-bank/catalog hashes and evaluation report. Distinguish measured results
from upstream claims and unrun checks.

Upstream ONNX is an inference baseline, not a PyTorch trainer checkpoint. If a
trainable checkpoint cannot be obtained with suitable rights, M3 must propose a
new initialization and compare it to the unchanged M2 baseline; it must not claim
to have fine-tuned the same released weights. Existing CardVision checkpoint
initialization does not establish exact optimizer/RNG resume.

## Dataset provenance report

Record dataset/snapshot ID, source URL or private recording ID, owner/permission
evidence and scope (processing/storage/training/publication), source hashes,
acquisition date, retention/deletion rules, recording-group ID, digital/physical
source, privacy review, annotator/tool/code version, uncertain labels, face/printing/
illustration mapping, preprocessing/augmentation config and derived hashes.
Store recordings/frames/images outside Git. Metadata for real private sources must
also stay private; public reports use permission-reviewed group IDs.

Freeze train/development/final-test recording groups before model comparison.
Detect duplicates across recordings and synthetic sources; separate correlated
frames. Calibrate thresholds only on development data. Report detector misses,
wrong identity, wrong face, abstention and out-of-catalog ground truth separately.
The runtime cannot reliably infer whether an unknown is outside the catalog.

## Publication checklist

- [ ] Approve original Scryframe source licensing separately from upstream notices.
- [ ] Verify each code/asset/checkpoint/bank/data dependency's actual license and hash.
- [ ] Retain license/NOTICE/copyright texts and document modifications.
- [ ] Resolve reference-image, initialization and footage rights for the intended use.
- [ ] Review Magic-derived weights and embeddings independently of source code.
- [ ] Confirm exact Wizards notice, visible unofficial status and Scryfall attribution/link.
- [ ] Verify displayed images retain full credits and current supported image formats.
- [ ] Establish monitored contact and takedown handling.
- [ ] Review actual permission manifest, CSP, network trace and privacy/store claims.
- [ ] Bind build/source/dependency/upstream/model/bank/catalog versions and hashes.
- [ ] Attach real evaluation, uncertainty, supported browsers and known failures.
- [ ] Owner explicitly approves each distributed artifact and release channel.

An unchecked item blocks the corresponding publication; it does not prevent the
fixture-only M1a implementation. Do not bundle artwork, footage, weights or banks
merely because a package build succeeds.


## Reference languages and retention — owner decision, 2026-10-21

Future card-reference image acquisition is restricted to English and Japanese.
Keep English canonical display metadata while preserving each reference's actual
language, printing, face and artwork identity. Do not assume another-language card
will be recognized from an English reference; evaluate language transfer separately.
The delivered Modern selection remains English-only; Japanese references require a
new, explicitly recorded language-aware source/selection revision, not mutation of
existing snapshots. The current default_cards source does not provide complete
Japanese printings. Bulk manifest discovery confirmed an all_cards source for all
languages, but no such file has been downloaded or its budget approved.

Downloaded reference originals and derived image copies are temporary. Delete them
when the relevant experiment/training/bank work is finished and its outputs verified.
Retain acquisition URLs, byte hashes, identity/language mappings, transformation
configs and deletion records; those records do not replace the exact image bytes
or guarantee that future downloads will reproduce them. Publication rights for
embeddings/checkpoints remain independent. No reference-image collection is shipped
or retained indefinitely by default. Gameplay recordings have their own permission
and retention policy. No real card-reference images have been downloaded yet.
