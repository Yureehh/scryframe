# Scryfall ingestion and catalog specification

SCF-010 now implements the fixture-only local adapter. U2 adds live acquisition;
U3 verifies the actual CardVision consumer. See [plan](README.md) and [board](kanban.md).

## Current source contract

Discover `https://api.scryfall.com/bulk-data`, select `type=default_cards`, record the
whole manifest entry and retrieve its `jsonl_download_uri`. The source is gzip JSONL,
one card object per line. Do not implement the retired JSON-array `download_uri`
contract. `default_cards` retains English printings and fallback-language entries;
filter language explicitly. `oracle_cards` loses printing/art coverage.

The metadata-only manifest fetched 2026-10-20 advertised `default_cards` at
79,822,349 compressed bytes; this is a dated observation, not a budget guarantee.
No bulk file was fetched. Report current size and available disk before an approved
download. Current behavior is supported by the
[bulk docs](https://scryfall.com/docs/api/bulk-data) and
[July 2026 migration](https://scryfall.com/blog/two-new-ways-to-sync-scryfall-data-236).

Python requests identify `User-Agent: Scryframe/<adapter-version>` and an accurate
Accept header for each resource (JSON for API, supported file types for downloads).
Do not spoof a browser or invent a contact URL. Follow the
[API rules](https://scryfall.com/docs/api) and [current rate limits](https://scryfall.com/docs/api/rate-limits).
Keep sequential API requests at least 100ms apart; no per-card mass requests.

## Versioned identity schema

Keep source card objects in the immutable raw snapshot. Normalized schema v1 has
printings and an ordered `faces` collection, so supporting more layouts later does
not require adding a new entity type. New schema versions remain explicit.

| Entity / field group | Semantics |
| --- | --- |
| Printing | Scryfall UUID `id`, optional card-level `oracle_id`, name, set, collector number, language, layout, Scryfall URI |
| Face | Local `(printing_id, face_index)` key; source order and face name; optional source face Oracle/illustration IDs; never invent a Scryfall face UUID |
| Underlying identity | Source Oracle identity when present; use face-level Oracle where supplied; otherwise parent Oracle plus face index within this snapshot |
| Artwork | Optional illustration UUID at correct card/face scope; retain printing/face association; not proof all surrounding card pixels are identical |
| Imagery | Source `image_uris` map, image status, high-resolution flag if present, `image_updated_at`, artist/artist IDs and credit-related source metadata |
| Display metadata | Mana cost, type line, Oracle text and face information, with source absence preserved |
| Provenance | Source snapshot/hash, adapter/schema/config versions, selected/excluded status and reason; raw source retained separately |

For a card without `card_faces`, synthesize one local face at index 0 using its
card-level fields. Preserve absent, null and explicit values in source provenance;
the normalized schema documents which optional fields become null. Missing Oracle
does not license name-based merging: retain an independent printing-face identity
and flag the missing identity. A face-index key is snapshot-scoped; do not promise
stable face identity across a future layout/order change without reconciliation.

Reject malformed required fields and conflicting duplicate printing IDs. Identical
duplicates may be deduplicated with an explicit count. A valid unusual layout,
missing image or unsupported language is an exclusion, not a parse error.

Initial recognition selection: explicit versioned printing-ID allowlist, `lang=en`,
`layout=normal`, one face, no token/emblem/art-series/promo substitute, and reviewed
usable imagery. The owner removed the 500-entry metadata cap. The current image
pilot is a separate approved minor batch (maximum 256), sourced from published
Modern lists with one representative English printing per supported card. This
limits acquisition, not the full metadata catalog. Japanese images are deferred.
Metadata may retain excluded faces; exclusion reasons remain queryable. Neither
fixtures nor this small batch establish tabletop representativeness.

## Determinism, publication and refresh

```mermaid
flowchart TB
  M[Discover and record bulk manifest] --> D[Stage bounded compressed download]
  D --> V[Verify size hash gzip and JSONL]
  V --> N[Normalize faces and selection]
  N --> P[Stage sidecar catalog exclusions and manifest]
  P --> I[Publish one immutable generation]
  I --> R[Atomically replace optional current pointer]
```

Sort printings by UUID and faces by source index; canonical UTF-8 JSON serialization
uses fixed separators/key order, newline convention and rejects nonfinite numbers.
Canonical catalog identity depends on normalized content/schema/selection. Raw
snapshot identity depends on exact source bytes. Reordering source lines can keep
catalog bytes stable while changing source hash. Keep retrieval time/headers/run ID
in acquisition metadata, never in deterministic catalog content.

Stage on the destination filesystem and verify every file before publishing the
generation as a single complete unit. New immutable destinations require exclusive,
no-clobber creation/publication, including concurrent-writer tests. Only a mutable
`current` pointer may be atomically replaced. A failed generation leaves the previous
one intact. Reserve outputs without check-then-write races. Flush file/directory
state as appropriate; do not claim crash durability without failure testing.

Manifest records bulk ID/type/update URI and timestamp, compressed SHA-256/bytes,
schema/adapter/source commit and dirty state, selection/hash, export full hashes,
counts, exclusions and source-to-catalog identity. Local SHA-256 establishes content
identity; it is not a publisher signature. HTTPS, declared size, gzip CRC/end marker
and successful bounded parsing are independent checks.

Cache discovery and complete snapshots at least 24 hours. Normally refresh metadata
weekly or after set releases. Use ETag/Last-Modified only when supplied and cache is
verified. A 304 without matching local bytes cannot be treated as success. Rebuild
selection on a new snapshot, record additions/removals/metadata/image changes and
keep prior versions; new sets never enter a frozen evaluation bank silently.

Resumable processing initially means reuse verified complete compressed snapshots
and restart normalization deterministically. Optional byte-range download resume
requires a strong unchanged validator, valid 206 and Content-Range; otherwise restart.
Never resume inside gzip at an arbitrary decompressed offset. Old/incomplete staging
is never interpreted as a published catalog.

## Transport and failure policy

Before U2 freeze tested limits for compressed/decompressed bytes, line length,
records, disk reserve, connect/read/total timeout and attempts; choose them from
the manifest and 8 GiB machine budget. Inject clock/sleep in tests so CI never waits
real backoff intervals. Proposed baseline: sequential transport, at most four total
attempts, 1/2/4-second transient backoff, 10-second connect and 60-second inactivity
timeouts, with a separately bounded overall deadline. Record chosen numeric byte/
disk limits in config; do not let gzip expansion or JSON lines allocate unbounded memory.

Honor Retry-After seconds or HTTP date. On 429 wait at least the documented 30 seconds
and any longer Retry-After; if deadline/budget cannot accommodate it, stop with a
retryable error rather than shortening the delay. Retry only transient network/5xx/429
failures; authentication, schema and integrity failures require action. Preserve
explicit diagnostics without secrets or private source URLs.

Require HTTPS, validate redirect destinations against reviewed Scryfall API/data
origins, reject private/local destinations in live transport, bound redirects, verify
certificate validation stays enabled. Offline test transport uses an explicit local
fixture boundary, not a production arbitrary-URL fetch option.

## CardVision projection

Emit only supported keys: `game`, `locale`, `identity`, `cards`, and optional declared
facets/kinds. Each card has `id`, `name`, `art` and optional `kind`, `printingOf`,
`token`, `facets`. Keep rich Scryfall metadata in a hashed sidecar. IDs can use UUID
plus face suffix under the upstream 64-character limit.

Use `identity=printing`, where the upstream field means grouping through a root,
not demanding exact-printing accuracy. For each supported Oracle-face group choose
a deterministic included anchor (lexicographically smallest selected printing-face
ID); its `printingOf=null`, all related entries point directly to it. No chains or
absent roots. Persist the mapping in the generation; changing selection can change
anchors and requires a new catalog/bank generation. Missing Oracle remains unmerged.

The recognizer can report an underlying card even when exact print/art is ambiguous.
Evaluate card, face, illustration and exact printing separately. For visually
indistinguishable printings label a permitted-equivalence set or score exact-printing
as not assessable, not an arbitrary wrong/right choice. Missing-catalog ground truth
is distinct from an in-catalog model error; runtime Unknown cannot prove which.

## Reference images — separate from U1/U2

Use provided URLs; never construct filename extensions or legacy paths. Preserve
all keys, use current full-card WebP `display`/`grid` for UI and internal preprocessing
appropriate to model input. The [October 2026 migration](https://scryfall.com/blog/new-webp-images-jpeg-deprecations-237)
deprecates several JPEG variants and PNG hotlinking from January 1, 2027. Do not
design the extension around deprecated image keys. See [image docs](https://scryfall.com/docs/api/images).

Internal preprocessing stores permission-reviewed originals by full hash and records
decoder, color transform, resize/crop and derived hash. URLs/image timestamps control
staleness, not just file suffixes. Check HTTPS redirects, status/MIME/magic/decode,
compressed bytes, decoded dimensions and unavailable/placeholder imagery. Bound cache
and fail explicitly on unsupported formats. `art:null` is allowed by CardVision.

Public display uses a separate full-card source and aspect-preserving rendering,
retains artist/copyright and does not watermark, distort or obscure credits. No
automatic redistribution of the internal reference collection. Image fetching,
cache creation and any distribution need their own approved operation and provenance.

## Implemented fixture boundary

Run `scryframe-catalog` as documented in the
[package README](../../../packages/python/strixia_scryframe/README.md). The generation
is published through exclusive creation of a relative directory symlink to a complete
adjacent hidden generation. Preserve both in backups. Existing destinations are
never replaced, including concurrent writers, empty directories and dangling links.
No current-pointer refresh, live transport or crash-durability claim is implemented.
Raw source bytes are retained and hashed; optional normalized metadata becomes null;
empty mana cost and Oracle text remain valid strings. Unknown image keys survive.
Metadata for unique source cards remains in memory, so this fixture increment does
not establish bulk-scale memory behavior. Per-line input is bounded at 1 MiB.


## SCF-011 implemented acquisition boundary

The [package bulk command](../../../packages/python/strixia_scryframe/README.md#bounded-bulk-metadata-acquisition-scf-011)
now implements bounded HTTPS gzip/JSONL acquisition, immutable publication, ETag
conditional discovery and verified complete-cache reuse. Default manifest cache age
is 24 hours; explicit --refresh rechecks conditionally. Limits are documented beside
the command. Catalog selection/normalization remains a separate operation; running
the full memory-retaining fixture adapter over a bulk snapshot is not a validated
bulk-scale export. There is no automatic image acquisition, byte-range resume,
mutable current pointer or crash-durability claim.
