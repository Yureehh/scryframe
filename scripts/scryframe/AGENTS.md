# Scryframe local utilities

Read `products/scryframe/AGENTS.md` and the selected story. Keep these tools small
orchestration entrypoints; catalog/evidence domain logic belongs in the Python
package. Reuse pinned upstream tools instead of a second training or inference
framework. Shared workspace dependencies must not grow with the CV environment.

- Fixtures use owned synthetic shapes and fictional metadata. Real permissioned
  footage/reference work uses explicit reviewed manifests and external outputs,
  never Magic artwork committed as test fixtures. Bind fixture servers to loopback.
- Keep source/model/catalog/image pins, deterministic selection and complete output
  validation. Reuse existing acquisition and bank builders. A deterministic printing
  is not measured artwork popularity. Existing pilot exports remain reproducible.
- Every new acquisition needs its own accepted manifest, limits and rights scope;
  old limits for a completed 256/500/complete-format lot are not reusable blanket
  permission. Honor timeout, bounded retry, Retry-After and disk limits, count
  failed-attempt costs, resume only verified inputs and publish outputs atomically.
- Use upstream full128 preprocessing/model contracts unless a separate experiment
  is authorized. Delete downloaded/derived reference images after verified work;
  retain hashes, URLs, identities and recipes. No implicit artwork redistribution.
- Sampling stays section-only with approved timestamps, file/time/disk caps and
  no whole-recording fallback. Preserve owner labels, immutable generations and
  reserved sources. Do not prefill blind annotation with model suggestions.
- Training orchestration and Torch run only in the external pinned environment;
  training is currently suspended. Preserve the completed pilot’s rejected outcome,
  identity split, recovery and export evidence. Do not restart it from an old approval.
- New outputs must be exclusive and external where required. Archive only sealed
  inputs, exclude private provenance/paths from distributed builds, and keep the
  whole compatible generation for rollback. Distribution approval is a separate gate.
- Use focused owning-package/Node tests and the root checks required by AGENTS.md
  for substantial changes. No new downloads or public browser test claims from
  synthetic fixtures, mocks or archive reproducibility alone.

Prior script budgets and approvals remain verbatim in
`docs/planning/scryframe/instruction-history-20261116.md`; selected plan/proposal
and board, not those dated examples, determine current work.
