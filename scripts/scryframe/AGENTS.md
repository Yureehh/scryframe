SCF-142 accepted 2026-10-25; SCF-143 now authorized against the hashed complete
Modern inventory/proposal: 60,176 English visual references, ceiling 61,000,
8 GiB image bytes/3 MiB each,16 GiB temporary,8 GiB disk reserve,48h cumulative.
Reuse existing downloader/builder and original model; bounded profiling/connection
reuse is authorized to avoid needless serial delays. Honor CDN failures/Retry-After,
count failed-attempt bytes, validate origin/decoding, resumable verified batches,
complete generation checks and image cleanup. No model training or publication.
These current limits supersede the historical pilot acquisition caps below.

# Scryframe local utilities

Read `products/scryframe/AGENTS.md` and the selected story. Utilities are small
orchestration/fixture entrypoints; domain catalog code belongs in its Python package.
Use owned synthetic shapes, never Magic imagery. Outputs stay outside Git. Bind
fixture servers to loopback only. No models, upstream vendoring or downloads here.

SCF-012's catalog contract checker runs with the pinned external interpreter.
SCF-085 is now authorized to orchestrate bounded pinned model acquisition and
CPU contract smokes into the external research root; model binaries/notices/provenance
stay there, never in this source tree. No training, original-game bank reuse or
publication is implied.

SCF-077 now authorizes acquire_reference_batch.py: at most 256 English references,
3 MiB per image, reviewed Scryfall image origin, 2 GiB free reserve, external-only
storage. Use an explicit sourced name list and one reproducible printing per card;
never label that printing choice as measured popularity. Delete image bytes after
verified bank work and retain the provenance manifest. No artwork in Git.

SCF-079 authorizes build_reference_bank.py to call the pinned upstream full128
builder on that verified local English batch. It must verify source/model/image
hashes and consumer round trips; no remote images, architectural replacement,
training or publication. Keep model/catalog/bank provenance external and remove
completed reference image files only after verified work, retaining manifests.

Owner approval on 2026-10-23 permits the bounded Blood Moon/Urza's Saga comparison:
two English images, at most 3 MiB each/6 MiB total. `--allow-single-faced-sagas`
explicitly admits single-faced Saga candidates; default normal-layout selection and
multiface exclusion remain unchanged. Preserve the original 64 bank and delete
downloaded images after verified comparison preparation. No mass acquisition.

SCF-081 authorizes sample_tabletop_pilot.py to reuse CardVision's downloader/reader
for three fixed permissioned Ghent development timestamps; short temporary clips,
64 MiB per file, 90 seconds per extraction, no whole-video fallback, external-only
frames/provenance. No fake annotation rows or predictions. Preserve the owner's
active label set and its loopback server; no model suggestions during blind labeling.

The owner continued after the first verified hit and authorized broadening the
Ghent development sample. sample_tabletop_pilot.py now accepts 1–12 distinct explicit
timestamps within the fixed permitted VOD, preserving the old default three. The
expanded batch uses preselected 600/1200/2400/3000/3600/4200/5400/6000/6600/8400/
9000/9600 seconds. Keep the same section-only, deadline/file-size/disk-reserve
limits; no second-source access, training or publication is implied.

SCF-138 authorizes interaction_fixture: owned synthetic browser interaction scenes,
standard-library exclusive provisioning, focused Node state tests and a root pytest
launcher. No extension APIs, model/artifact loads, media/metadata downloads or changes
to the existing capture proof. Serve only generated copies on loopback. Supplied
instances/acceptance are fixture inputs, not CV or automatic occlusion recovery.

Owner acceptance on 2026-10-24 closes SCF-139 and authorizes SCF-140: frozen
500 English identities, 128 MiB total images, 3 MiB/image, 2 GiB free reserve.
Reuse the existing acquisition/builder; exact frozen printing matches, explicit
single-faced Saga opt-in, provenance and verified image cleanup are required.
No training, installation, distribution or reserved-source access is implied.

The 2026-10-24 approved training pilot permits training_preflight.py to orchestrate
pinned upstream encoder/loss/optimizer/export checks using owned tensors in the
external training venv, never workspace Torch dependencies. freeze_training_split.py
freezes exactly 450/25/25 disjoint Oracle/face identities from the accepted 500-card
manifest. The scoped Apache-2.0 patch under patches/ adds epoch-boundary recovery
and excludes held-out artwork from training occluders; apply only in a separate
external source worktree and retain its legal notices. Original inference checkout
and installed browser model remain unchanged. All pilot caps/cleanup/review gates
in training-pilot-plan-20261024 remain applicable.
