# SCF-083 — development partitions and unopened reservation

The approved batch explicitly allows an unresolved independence gap rather than a
fabricated final test. The delivered utility freezes the actual exposed workload
and reserved-source metadata; it does not certify a complete train/dev/test corpus.

## Actual private outputs

Root: `/Users/yureeh/scryframe-research/balanced-batch-20261022`.

- `partition-inputs.json` pins both source summaries, permission records and two
  existing development workloads. No new source metadata request was needed.
- `partitions/development.jsonl` contains all 15 retained Ghent frame annotations
  (157 point labels), preserving source labels and the exploratory `extra` role.
- `partitions/reserved.jsonl` contains only the historical Modern recording's
  source metadata and domain; no frames, labels or predictions were opened.
- `partitions/train.jsonl` and `partitions/final-test.jsonl` are empty. They are
  explicit unassigned partitions, not usable training/evaluation sets.
- `partitions/partitions.json` binds inputs, frame hashes, group assignments,
  output checksums, shared uploader, access rules and `final_test_ready: false`.
- A second fresh generation, `partitions-reproduced`, matched every output byte.

All existing Ghent material belongs to `ghent-2897999610`, development only. The
second recording stays `modern-2862619311`, reserved historical Modern through
2015. Both have the same uploader. Different titles/dates suggest separate events
but do not prove absence of reused footage or independent viewing conditions.
No representative current-Modern final test exists yet.

## Validation and access rules

`strixia_scryframe.partitions.freeze_partitions` consumes pinned metadata, workload
manifests and exposed frame hashes. It refuses repeated source IDs/groups,
cross-group exact frame duplicates, hash changes, annotation/frame mismatches,
reserved-source exposure and attempted promotion to a test partition. Output
directory creation is exclusive; an existing generation is never overwritten.
JSON returned for parsing is the same streamed byte sequence that was hashed.

Seven deterministic fictional-fixture tests pass, including byte-identical repeat
generation and no-clobber behavior. The first test run failed because the new
module did not exist; the implemented module then passed all seven.

Exact hashes do not establish perceptual near-duplicate absence. Reserved pixels
remain unopened, so cross-recording near-duplicate/content independence is
**unverified**, not passed. Before any final-test access: accept the development
operating criteria, establish a suitable independent source/domain and record a
separate split-review decision. Inspecting a reserved candidate for tuning would
make it development material; never silently relabel it as a locked test afterward.

Permission attestations cover private retention/annotation. Training and
redistribution remain unauthorized. No frames/images were downloaded or decoded,
labels changed, model run, training started or publication performed in this story.
The [runbook](../../runbooks/scryframe/partitions.md) supplies reproduction commands.
