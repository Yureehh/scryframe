# CardVision — private training patch

`cardvision-epoch-recovery.patch` applies only to upstream
`b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`. It adds complete epoch-boundary
recovery (encoder, ArcFace head, optimizer/scheduler, memory bank, RNG, selection
and curve), restricted checkpoint loading and exact config/data/source/device binding.
It also prevents unseen reference images from becoming training occluders.

This is modified Apache-2.0 CardVision code by Raymond Yang / JuicyKaraageTCG.
The original license, NOTICE, data provenance and trademark files are retained in
`legal/`; no license is assigned to Strixia's original code. No artwork or weights
are included. Private research use does not establish redistribution rights.

Apply in a **new external checkout**, keeping the existing inference checkout clean:

```sh
git -C /Users/yureeh/scryframe-research/cardvision worktree add --detach /Users/yureeh/scryframe-research/cardvision-training-source-20261024 b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc
git -C /Users/yureeh/scryframe-research/cardvision-training-source-20261024 apply --check /Users/yureeh/dev/oracle_suite/scripts/scryframe/patches/cardvision-epoch-recovery.patch
git -C /Users/yureeh/scryframe-research/cardvision-training-source-20261024 apply /Users/yureeh/dev/oracle_suite/scripts/scryframe/patches/cardvision-epoch-recovery.patch
```

Those paths already hold the executed checkout on this Mac: do not recreate or
apply twice. Run the installed training interpreter with `PYTHONPATH` pointing
to the patched source. `train-recognizer --resume FILE` requires the original
config/data/source/runtime/device and a **new output directory**. Only `workers=0` and completed
epoch boundaries are supported. The executed proof/pilot use two Torch CPU threads;
keep that setting on recovery (`OMP_NUM_THREADS=2`, or the same explicit wrapper).
A partial epoch is discarded on restart.
A changed schedule/config needs a new experiment, not a claimed exact resume.

The added `test_scryframe_recovery.py` executes the upstream trainer on owned toy
cards on CPU and MPS. It compares resumed and uninterrupted parameters, optimizer,
RNG, scheduler, memory bank, loss and selection; it rejects changed schedules and
snapshot overwrite, and checks unseen occluder exclusion. Heavy tests run in the
external environment, never by adding Torch to the Strixia workspace.

See [executed foundation](../../../docs/planning/scryframe/training-foundation-20261024.md)
for exact commands, hashes, evidence and current limitations.
