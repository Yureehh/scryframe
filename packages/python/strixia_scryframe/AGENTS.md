# Scryframe Python adapter

Read `products/scryframe/AGENTS.md`, the selected story and ingestion specification.
Python 3.12, src layout, strict mypy and the repository’s Ruff/pytest conventions.
Keep the adapter lightweight: no Torch, ONNX toolchain, image/video processing or
training dependencies in the shared workspace. Heavy CV work stays external.

- Preserve Oracle, printing, physical surface, logical face, illustration, meld
  relations and related tokens. Never merge by name or silently discard missing
  metadata. Keep deterministic exports and existing consumers/pilot contracts.
- New generations must not overwrite files, directories or symlinks, including
  concurrent writers. Keep immutable hashes/provenance and explicit error reports.
- Bulk metadata transport uses reviewed Scryfall HTTPS origins and bounded I/O.
  It does not grant image acquisition, training or publication permission.
- Evidence accounting consumes pinned upstream point-evidence JSON. Distinguish
  missing references, detection, hover selection, acceptance and unknown truth;
  reject mismatched bank/group/coordinate/point coverage. Do not reimplement
  model execution or claim precision from unknown labels.
- Partition freezing may hash reserved files without decoding pixels. Preserve
  recording/event groups, reject duplicate/source leakage, and do not certify
  empty training/final-test partitions as ready. Preserve owner annotation files.
- Metagame selection uses frozen source hashes and deterministic event/player
  deduplication. The original 450/50 pilot is historical, not a cap or automatic
  selection policy for complete-format banks.
- Tests use fictional metadata, example.invalid URLs and loopback HTTP fixtures.
  Node fixture checks belong to root discovery through the existing test launcher;
  no new runtime service is justified. Training/recovery tests with Torch remain
  in the separate pinned environment.
- The scoped LICENSE covers original adapter code; it does not assign a suite-wide
  license or rights to third-party data, models or images. See product LICENSES.md.

Prior bounded adapter approvals and their historical limitations are preserved in
`docs/planning/scryframe/instruction-history-20261116.md`. The board owns current
state; archive text is not permission to restart completed acquisition or training.
