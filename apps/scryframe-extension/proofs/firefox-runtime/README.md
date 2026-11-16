# Firefox runtime feasibility proof

SCF-125 only: isolated source reads reuse the existing direct-video proof and
its exact tab/document/origin/sequence checks. A dedicated worker decodes the
two synthetic frames and runs the owned 130-byte `Add(x,x)` ONNX fixture on four
pixel channels with bundled ONNX Runtime Web 1.29.0/WASM. The extension sidebar
shows the result and exposes Stop; completion, navigation and Stop terminate
the worker. No trained model, Magic bank, gameplay data or remote executable.

From the extension directory:

```sh
node proofs/firefox-runtime/build.mjs /Users/yureeh/scryframe-research/firefox-runtime-NEW
node --test tests/firefox-runtime-proof.test.mjs
```

Load the fresh external directory temporarily in Firefox via `about:debugging`,
open the paused synthetic fixture at `http://127.0.0.1:8128/`, then click the
extension action, then click the synthetic video when the sidebar says
`awaiting-pointer`. The proof records the trusted pointer in CSS-normalized and
source-pixel coordinates before processing frames. The pointer listener expires
after 20 seconds or navigation; Stop terminates the worker immediately and a late
click cannot resume it. The fixture server and cross-origin rejection setup are the
ones described in `../direct-video/README.md`.

Expected: sidebar, two accepted frames, tensor output verification, pixel hashes
unchanged by DOM outlines, foreign-video pixel read rejected and worker stopped.
Also exercise Stop while awaiting the pointer, then click and confirm no frames
are processed; restart and navigate away during that wait. Deterministic tests
also cover Stop during initialization/frame processing. Native execution is
required before claiming Firefox feasibility; Node tests alone do not establish
it. Unsupported generic/cross-origin capture must fail honestly. This proof does
not implement Firefox recognition, player compatibility or public packaging.

Disable/remove the temporary extension and close the test browser afterward.
Keep the everyday Chrome/Brave build unchanged. Browser-native evidence belongs
outside Git and status remains on the Scryframe board.
