# Fixture-only direct video proof

Owner-approved experiment for SCF-100. This is separate from the installed
recognizer and excluded from normal builds. It reads only the owned
`http://127.0.0.1:8128/` paused 320×180 fixture after an extension action click.
No Magic assets, models, persistent hosts, page bridge or uploads.

From `/Users/yureeh/dev/oracle_suite/apps/scryframe-extension`:

```bash
node proofs/direct-video/build.mjs /Users/yureeh/scryframe-research/direct-video-proof-NEW
node --test tests/direct-video-proof.test.mjs
```

The build requires a new external directory and fails rather than overwriting it.
Its manifest requests only `activeTab` and `scripting`. Load that directory unpacked
in the intended browser, open the owned fixture, then click **Run owned video-source
proof**. The extension-owned result page reports full source-buffer equality and
cross-origin pixel-access rejection. Disable/unpin the temporary proof afterward.
Do not replace the existing private recognizer or publish this test build.

The reproducible synthetic fixture/server, native receipts, actual browser results
and limitations are recorded in
[the source proof report](../../../../docs/planning/scryframe/outline-source-proof-20261023.md).
The proof does not implement general video eligibility, source-to-hover mapping,
actual ML integration, tab-capture exclusion or production fallback. Those remain
separate, explicitly unfinished acceptance gates.
