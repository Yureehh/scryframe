# Reproduce the bounded recording partition freeze

Run from the Strixia root. Requires only the locked lightweight workspace and the
already retained private inputs. It makes no network request and opens no reserved
footage. Use a new external output directory on every run.

```sh
uv run --locked --all-packages python - \
  /Users/yureeh/scryframe-research/balanced-batch-20261022/partition-inputs.json \
  /Users/yureeh/scryframe-research/NEW-partitions <<'PY'
from pathlib import Path
import sys
from strixia_scryframe.partitions import freeze_partitions

freeze_partitions(Path(sys.argv[1]), Path(sys.argv[2]))
PY

uv run --locked --all-packages pytest packages/python/strixia_scryframe/tests/test_partitions.py
```

The inventory lists recordings with group/video ID, domain, development/reserved
assignment and pinned source-metadata path/hash; workload descriptors pin a JSONL
annotation manifest and exposed frame paths/hashes. Permission records are pinned
and checked separately. All inputs stay local. Do not supply reserved labels or
frames: the adapter refuses them rather than promoting them into development.

Compare `partitions.json` and all four JSONL outputs with the delivered generation
for byte identity. The JSON report includes output hashes. File existence/hash
errors are input failures; fix provenance or choose the correct immutable source
instead of updating expected hashes merely to pass validation. If output already
exists, choose another name. Partial output from a failed write is not a valid
generation; preserve it for diagnosis and reproduce into a fresh destination.

`train.jsonl` and `final-test.jsonl` are deliberately empty, and the report explicitly
says the final test is not ready. Both recordings share an uploader; exact hashes
only cover existing exposed frames, and perceptual cross-recording duplicates are
unreviewed. This command cannot certify independence without inspecting reserved
content, and it does not authorize that inspection. See the
[delivery and access policy](../../planning/scryframe/partition-delivery-20261022.md).
