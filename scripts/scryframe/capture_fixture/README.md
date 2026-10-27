# Synthetic local-video fixture (SCF-066)

Requires an already installed FFmpeg with `libvpx-vp9`. No Python dependencies or
Magic assets. Tested generation used FFmpeg 7.1.3 on the local Mac. Installing or
upgrading FFmpeg is not performed by the generator.

```bash
uv run --locked --all-packages python scripts/scryframe/capture_fixture/generate.py \
  --output /tmp/scryframe-fixture-001
uv run --locked --all-packages python -m http.server 8765 --bind 127.0.0.1 \
  --directory /tmp/scryframe-fixture-001
# In another terminal, for the controlled cross-origin iframe:
uv run --locked --all-packages python -m http.server 8766 --bind 127.0.0.1 \
  --directory /tmp/scryframe-fixture-001
```

Open `http://127.0.0.1:8765/`. Pause at 0 s/4 s, resize, enter/leave fullscreen,
and compare expected source-video coordinates with the readout. The Geometry button
cycles normal, centered letterbox, centered crop and an unsupported 3-degree rotation
for SCF-069. Return it to normal before testing other cases. The outline outside
the video is a deliberate distractor. The fixture includes same-origin and cross-origin iframes. The cross-origin one
uses the same files on a different port; embedded pages remove their entire embed
section, so neither type recurses. Stop both servers with
Ctrl-C when finished. Serve only the generated fixture directory, never the repo.

The pointer readout independently displays received CSS coordinates, the current
video rectangle and viewport. It does not invoke extension APIs. Use it to distinguish
missing native pointer events from extension mapping failures; compare the paused
target bounds with the extension action title. See the separate
[Chrome capture/hover evidence](../../../docs/planning/scryframe/validation.md#chrome-capture-sizing-and-hover-investigation).

Output contains a video-only lossless WebM (640×360, 10 fps, 80 frames, eight seconds),
HTML/CSS/JS and `expected.json` with dimensions, frame formula, encoder version and
video SHA-256. Each fresh run must use a nonexistent output directory. Failed runs
clean only the directory that attempt created. Generated media stays outside Git.

For frame index `f=0..79`, red occupies `[40+4f,120+4f) × [100,220)`; cyan occupies
`[500,570) × [160,260)`. No detector or model produces these positions. A complete
local Blob makes seeking work with the standard server's lack of Range support.
Video bytes are reproducible for the measured pinned encoder/settings, not promised
identical across arbitrary FFmpeg versions. Source and encoder provenance are separate.

Manual evidence: source frames at 0 s/4 s decoded and checked; two independently
created videos compared byte-for-byte; seek/resize/fullscreen exercised in the in-app
browser, and the page loaded in native Chrome. This establishes fixture behavior,
not native extension capture or browser compatibility.

Overlay/iframe/browser checks follow the [dedicated runbook](../../../docs/runbooks/scryframe/browser-proof.md).
