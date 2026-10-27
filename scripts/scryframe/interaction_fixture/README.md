# Scryframe synthetic interaction fixture

Approved bounded UX preparation (SCF-138). This is a local browser demo with owned
rectangles, fictional card text and supplied detections. It performs no recognition,
card/image downloads, extension capture, training or telemetry. It does not resolve
visible stacking order automatically or prove a production overlap fix.

## Run

From the repository root, create a fresh external output directory:

```bash
uv run --locked --all-packages python scripts/scryframe/interaction_fixture/provision.py --output /tmp/scryframe-interaction-001
uv run --locked --all-packages python -m http.server 8879 --bind 127.0.0.1 --directory /tmp/scryframe-interaction-001
```

Open <http://127.0.0.1:8879/>. If that port is occupied, stop your old fixture server
or explicitly choose another local port. Stop the server with Ctrl-C when finished.
Serve only the generated directory. Provisioning refuses existing paths, records
asset SHA-256 hashes and removes only a failed attempt's newly created output.
No FFmpeg, npm install, assets or additional Python dependencies are needed.

## Review flow

1. In Overlapping cards, hover the shared area near the front card's lower edge.
   A "Which card?" chooser preserves both instances. Choose front or rear; details
   say Manual selection. The source regression is represented by supplied box geometry.
2. In Two copies, one identity, both choices retain distinct instance IDs despite
   sharing a card name. Duplicate supplied box is a different case: fixture metadata
   explicitly says the boxes belong to one instance; this is not automatic deduplication.
3. In Uncertain identity, inspect the card and choose an alternative using Tab/Enter.
   At most three plausible identities are listed. None of these / Unknown and reset
   remain available. Unknown and Empty scenes do not invent card identities.
4. Enter/read the preview without closing it; Pin/Unpin and Change selection are
   explicit. A simulated cut/seek clears live choices/outlines; a pinned reference
   remains visibly marked Scene changed. Stop/navigation clears both.
5. Queue a delayed result, then cut, move targets, pause or stop. The old result is
   rejected. Focus/pointer interaction locks candidates against supplied updates.
6. Toggle outlines, pause/resume and stop/start. Escape dismisses; Alt+Shift+H/P/S
   control outlines/pause/stop while active and outside editable controls. Cards and
   choices are keyboard accessible. The preview avoids the selected card/player
   controls where side space fits, scrolling internally as needed; otherwise it
   docks below the player. Narrow dock behavior has no native-browser matrix yet.
7. Inspect Missing rear detection and False supplied detection. Missing detections
   remain missing; false proposals can create unnecessary ambiguity. These expose
   costs rather than hiding difficult cases to claim success.

## Checks

```bash
node --test scripts/scryframe/interaction_fixture/state.test.mjs
uv run --locked --all-packages pytest packages/python/strixia_scryframe/tests/test_interaction_fixture.py
```

The Python test launcher runs the nine Node state checks in normal root CI (Node
26 is already provisioned there), plus output integrity/overwrite/failure cleanup.
A real Codex in-app browser walkthrough verified shared-area choice, same-identity
instances, keyboard alternative choice, Unknown rejection, pin-after-cut labeling,
Escape, outline shortcut, pause/stop and delayed-result rejection. Preview placement
was corrected after the first walkthrough. No browser script warnings/errors were
reported in the final tab. This is not a Chrome/Brave extension compatibility test,
formal screen-reader audit or native mobile support claim.

The production capture proof remains untouched. Its existing overlay exclusion
still disables selection for the session when the synthetic test overlay appears.
Live recognition integration requires a separately verified overlay-safe strategy,
accepted artifacts, permission/message boundaries and browser tests. SCF-100/102/137
are not completed by this fixture. No license, commit or publication is implied.
