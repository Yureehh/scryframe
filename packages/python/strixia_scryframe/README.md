# strixia-scryframe

The dependency-free Python 3.12 package provides local normalization (SCF-010),
bounded Scryfall bulk acquisition (SCF-011) and Modern metadata selection (SCF-075).
It does not fetch images, run recognition or prove the upstream CardVision parser
gate (SCF-012). All bundled test metadata is fictional.

From the repository root:

```bash
uv sync --locked --all-packages --extra learning
uv run --locked --all-packages scryframe-catalog \
  packages/python/strixia_scryframe/tests/fixtures/cards.jsonl \
  --selection packages/python/strixia_scryframe/tests/fixtures/selection.json \
  --output /tmp/scryframe-fictional-catalog-001
uv run --locked --all-packages pytest packages/python/strixia_scryframe/tests
```

Use a **fresh output path** each time. The output is an exclusively created relative
symlink to an adjacent `.scf-generation-*` directory containing `source.jsonl`,
`catalog.json`, `cardvision.json` and `manifest.json`. Publication is atomic on the
target macOS/Linux filesystems; no crash-durability claim is made. Keep the link and
its target together when moving/backing up; remove both only when intentionally
retiring a generation. Failed/concurrent-losing attempts remove only their own stage.
Existing files, empty directories and dangling links are never replaced.

The selection file is a nonempty array of canonical printing UUIDs, all present in
the source. Source lines are UTF-8 JSON objects, bounded at 1 MiB each. Input is read
line by line, but unique card metadata is retained in memory for sorting and exact
duplicate validation: this fixture implementation is not a bulk-scale memory claim.
It rejects blank lines, duplicate JSON keys, malformed identities and conflicting
printing IDs. Equal duplicates are counted. Raw bytes retain absent/null distinctions;
normalized optional fields become null. URLs are retained, never fetched.

Selected English normal single-face entries with usable image keys enter the strict
catalog projection. `--allow-single-faced-sagas` also admits single-faced Sagas
for the approved Modern-500 generation; the default remains normal-only and
multiface cards remain excluded. Other valid entries retain exclusion reasons.
Unknown image-map keys are preserved; no URL or extension is constructed. Missing
Oracle identities never merge by name. Selected Oracle-face groups point directly
to their smallest included printing-face ID. Exact-printing/artwork accuracy is a
separate question from underlying identity.

Producer version/source-file checksum identify the adapter used.
Catalog/selection hashes identify deterministic content; raw source hashes identify
exact source bytes and can differ when line order changes. These are integrity
identifiers, not signatures or rights grants. No repository-wide license is assigned.
See the [ingestion contract](../../../docs/planning/scryframe/ingestion.md) and
[license inventory](../../../products/scryframe/LICENSES.md).


## Bounded bulk metadata acquisition (SCF-011)

```sh
uv run --locked --all-packages scryframe-bulk --output /Users/yureeh/scryframe-research/bulk-NEW
# Reuse verified bytes; metadata is cached for 24 hours:
uv run --locked --all-packages scryframe-bulk --cache /Users/yureeh/scryframe-research/bulk-OLD --output /Users/yureeh/scryframe-research/bulk-NEXT
# Explicit conditional manifest refresh (ETag when supplied): add --refresh.
```

Each output must be fresh. The complete generation is published through an
exclusive relative symlink to its adjacent hidden staging directory, like the local
catalog export. Preserve both in backups. Failure removes only that attempt's
staging directory; prior snapshots remain unchanged. No mutable current pointer or
byte-range resume is implemented. Verified complete cache bytes can be reused;
interrupted downloads restart. Do not invoke routine acquisition more than daily.

Default limits: 128 MiB compressed, 2 GiB decompressed, 1 MiB per JSONL line,
one million records, 2 GiB free-disk reserve beyond the maximum snapshot allocation,
20-second socket timeout, 30-minute total deadline and at most four requests per
resource. Requests are sequential, at least 100ms apart. HTTP 429 waits at least
30 seconds and respects longer Retry-After (seconds/date), subject to the deadline.
Transient connection/5xx and body timeout failures retry; schema/integrity failures
stop. The API/data HTTPS origin allowlist applies to redirects too. TLS validation
remains enabled. Local tests substitute only the transport boundary.

`source.jsonl.gz`, bounded validated `source.jsonl` and `snapshot.json` retain source
metadata, exact SHA-256 hashes, limits, timestamps and adapter-source hash. Hashes
establish byte identity, not publisher signatures. Source JSONL is streamed; this
acquisition does not load the full card collection into memory. The existing catalog
normalizer still retains all input objects and has no bulk-scale memory claim.
No image URL is fetched by this command. Keep these outputs outside Git.


## Modern pilot selection (SCF-075)

The owner selected Modern only and removed the earlier proposed 500-entry cap.

```sh
uv run --locked --all-packages scryframe-select-modern /Users/yureeh/scryframe-research/bulk-SNAPSHOT/source.jsonl --output /Users/yureeh/scryframe-research/modern-NEW
uv run --locked --all-packages scryframe-catalog /Users/yureeh/scryframe-research/modern-NEW/source.jsonl --selection /Users/yureeh/scryframe-research/modern-NEW/selection.json --output /Users/yureeh/scryframe-research/catalog-NEW
```

The first command streams a local snapshot, selecting Modern-legal English normal
single-face printings with usable reference metadata. It publishes the selected raw
records, sorted printing IDs, full source/selection hashes, policy and exclusions
through a no-clobber generation symlink. All printing/art variants remain distinct.
This is current-snapshot legality, not a historical tournament decklist or measured
footage coverage. It fetches no reference images. The second command uses the existing
normalizer; its bulk-scale resources must be measured before claiming suitability.
The complete browser bank and image-download budget are later decisions, based on
measured model/browser behavior. Standard/Pioneer are not silently added to this pilot.


One measured Modern export (2026-10-21): 77,073 selected printings, 19.56 seconds,
1,700,577,280 bytes maximum RSS. This is one local metadata workload, not a generic
scale guarantee or browser-bank benchmark. An empty source artist string is retained
as supplied rather than rejected or replaced with fabricated credit.

## Recording partitions (SCF-083)

`strixia_scryframe.partitions.freeze_partitions(inventory, output)` verifies pinned
source metadata, development annotations/frame bytes and permission metadata, then
writes a fresh hashed generation. It reserves unopened sources separately and
leaves training/final-test files empty, with readiness explicitly false. Exact
hashes do not prove perceptual independence. See the
[partition runbook](../../../docs/runbooks/scryframe/partitions.md) for the actual
private-input consumer, reproduction and access limits. No new dependency or CLI
entrypoint was added.


## Frozen Modern pilot selection (SCF-139)

`python -m strixia_scryframe.metagame BULK_JSONL SOURCES_JSON --output NEW_EXTERNAL_PATH`
reads frozen official MTGO JSON embedded in HTML without executing scripts, checks
source hashes/dates, deduplicates event/player lists and selects 450 identities by
deck presence plus 50 seeded variety identities. It preserves printing associations
and chooses one ordinary English normal/Saga reference per identity. No network,
image download, training or model execution occurs in this command.

`sources.json` pins `freeze_date`, `start_date` (30 or 90 preceding days), and each
HTML source's official URL, relative path, byte count and SHA-256. A conflicting
duplicate deck, changed source or insufficient supported pool fails explicitly.
The output is a fresh exclusive symlink generation containing the selection manifest,
name list and printing-ID selection. Keep its relative target with the link.
See [actual 500-card delivery](../../../docs/planning/scryframe/modern500-selection-20261023.md).

## Complete Modern metadata inventory (SCF-142)

```bash
uv run --locked --all-packages python -m strixia_scryframe.inventory BULK_JSONL --output NEW_EXTERNAL_PATH
# SCF-145 Pauper metadata only; Modern is still the default:
uv run --locked --all-packages python -m strixia_scryframe.inventory BULK_JSONL --format pauper --output NEW_PAUPER_EXTERNAL_PATH
```

This separate metadata-only consumer preserves the historical pilot interfaces.
It streams the local JSONL three times, verifying its SHA-256 across passes, resolves
legal+banned Modern parents and related physical tokens, and retains English paper
printing associations. Reversible printings use a shared face Oracle ID when present;
missing identity data never merges by name. Physical surfaces remain separate from
logical split/Adventure components. Meld relations preserve distinct parents.

The fresh exclusive symlink generation contains `identities.jsonl`, `references.jsonl`,
`deficits.jsonl` and `manifest.json` with source/recipe/implementation hashes.
Metadata visual signatures preserve art/frame, flavor text, promotional treatments
and face text; all printing aliases remain. They are candidate groups, not proof of
pixel equivalence. Set/collector marks are deliberately ignored for grouping.
`formats` is the union of eligible printing memberships; each printing retains its
own `legalities`. The identity-level `legalities` describes the deterministic
representative printing, not a guarantee about all editions or future format support.

Pauper, Legacy, Vintage, Commander, Historic, Premodern and Duel Commander (`duel`)
use distinct recipes without inheriting Modern's acquisition budget. Historic
includes English paper/Arena printings and preserves rebalanced Oracle identities;
the other selectors use English paper printings. Metadata export does not enable
a browser pool or download images. `formats --format pauper` (or another selector
listed above) explicitly freezes that verified projection; repeat `--format` for
multiple pools. Its default still exports the original three pools. Banned and
restricted parent IDs are separate; restriction semantics depend on the format.

`metadata_complete` means no unresolved metadata deficit, not verified image
availability, recognition accuracy or distribution rights. The acquisition proposal
is explicitly unapproved; running this command performs no network requests, image
decoding, inference or training. Review counts and limits before a separate acquisition.
Keep generation links together with their hidden relative targets.


## Complete CardVision projection (SCF-143)

```bash
uv run --locked --all-packages python -m strixia_scryframe.complete_projection INVENTORY --output NEW_EXTERNAL_PATH
```

Checks the frozen inventory hashes and exports `cardvision.json`,
`identity-bindings.json`, `parents.jsonl` and `projection.json`. CardVision IDs
remain `printing_id:physical_surface`, preserving upstream view-generation seeds
for the unchanged control references. Reference filenames retain their visual
signature digests. Explicit `printingOf` groups join only the same parent identity;
face names and observed surface remain available in the sidecar. Token cards have
an explicit token flag. No name-based grouping, network, image decode or inference.

The actual full projection is `modern-complete-projection-20261025-v2` outside Git;
the first digest-ID projection is superseded and must not be used for the bank.
The pinned upstream consumer has loaded all60,176 rows and verified23,376 distinct
identity groups, with all500 control IDs retained. This does not establish gameplay
accuracy or browser layout support.


### Private physical-face preview enrichment

`preview.attach_preview_faces(details, parents)` enriches verified browser details
with a logical `parentId`. Exactly two physical surfaces add an `otherFace` (name,
artist, current full-image URL); the observed face and existing fields stay intact.
Split/Adventure components share one image; meld parts/results retain distinct parents.
The immediate consumer is the private SCF-109 details recipe, outside Git. It does
not download images or change the model, bank, acceptance or installed extension.
