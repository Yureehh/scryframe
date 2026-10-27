# SCF-103 — initialization recovery checks

This increment exercises the existing private runtime boundary; it does not connect
captured frames to inference. No production recovery patch was needed: the scoped
cases passed the existing worker/host/pinned-loader behavior. Six focused automated
tests were added, bringing extension tests to 88.

## Automated evidence

- The actual compiled worker is bundled with an owned loader fixture. Tests cover
  one initialization, returned backend reporting, load rejection, release-ID
  mismatch/disposal and disposal during a delayed load with no late Ready.
- Host tests cover worker-constructor/script/model failures, explicit restart,
  no hidden retry loop, Stop during loading and stale completion after replacement.
- Asset tests add missing-file, transport rejection and short-body failures,
  checking credentials omitted, redirects refused and a deadline signal present.
  Existing streamed-size, hash, incompatible-config and disposal-timeout tests remain.
- The owned tiny ONNX graph still executes with real ORT Web WASM in ordinary CI.

Loader fixtures do not prove WebGPU fallback; the native evidence below does.
Initialization failures and timeouts terminate the session worker. Explicit Stop
requests disposal and terminates after the bounded 500 ms fallback if necessary.
Model failure is distinct from capture state: capture may remain explicitly on,
with models unavailable and Stop usable; no model-ready claim is displayed.

## Native checks actually performed

Chrome 154.0.8037.100 and Brave 1.97.59 / Chromium 155.0.8059.85, arm64 macOS
26.7.1, existing unpacked private extension ID
`annaojgggfkammmiekkklffpjkgjnadi`, owned synthetic local video fixture.

| Scenario | Actual result |
| --- | --- |
| Chrome, WebGPU unavailable in owned worker | Real detector and recognizer warm up on WASM; panel reports both backends and 64 references |
| Brave, same unavailable-WebGPU probe | Same real WASM initialization and truthful backend reporting |
| Chrome, detector file temporarily missing | Models unavailable; no model Ready; Stop ends capture and reports runtime inactive |
| Chrome, local fetch delayed six seconds | Stop remains usable during startup/loading; later observation remains capture off/runtime inactive |
| Restored normal build | Test injections removed and model restored; all 40 packaged file hashes verified; browser extension reloads attempted afterward |

The unavailable-GPU probe shadows `navigator.gpu` only inside the owned private
compute worker. The release still requests WebGPU then WASM. This demonstrates
actual automatic fallback, unlike the earlier WASM-only release check. Browser
security/GPU settings, models, bank and release settings were not changed.

Existing SCF-099 corrupt-bank and incompatible model/bank evidence remains valid;
it was not silently repeated here. Worker-script failure, total provider failure,
transport rejection and memory-like worker errors use deterministic tests, not a
claim of physically exhausting browser memory. Cold/warm initialization timings,
live inference latency and long-session memory remain unmeasured by this increment.

## Restoration, icon and limitations

Private evidence root:
`/Users/yureeh/scryframe-research/balanced-batch-20261022/runtime-native`.
It contains native AX snapshots, original-worker hash/backup and
`restoration-and-icon-build.json`. No captured video pixels were saved.
The old unavailable-GPU probe was previously unrun; this report supplies the new
actual result rather than rewriting its history.

The rebuilt private generation is
`/Users/yureeh/scryframe-research/browser-extension-balanced-20261022`, release
`ebf9277e1a5194ee`. Its reviewed files were copied to the existing installed private
path without changing extension identity or permissions. Chrome visibly shows the
approved icon in its toolbar/details. Brave still displays a cached S placeholder
in details after reload attempts; its visual icon refresh is unverified, despite
the verified packaged assets. No pin preference was changed.

Native automation encountered stale accessibility IDs and an owner tab change.
Fresh state was read before continuing; the owner then agreed to leave Brave
untouched. No capture of an unrelated tab was started. Captures are stopped and
the temporary fixture server is stopped after verification. No new permissions,
remote scripts, telemetry, uploads, training, publication or live hover integration.
