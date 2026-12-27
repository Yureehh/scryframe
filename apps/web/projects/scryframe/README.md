# Scryframe static product page

Owner-approved SCF-060 increment, 17 November 2026. A dependency-free HTML/CSS
page with a small optional-media loader. This is a local presentation, not a
deployed Strixia website or a running Lyceum dashboard.

From the repository root:

```sh
python3 -m http.server 8174 --bind 127.0.0.1
```

Open <http://127.0.0.1:8174/apps/web/projects/scryframe/>. Serve the repository
root: diagrams, font, logo and evidence links reuse existing files rather than
duplicating assets. Do not expose the development server publicly. A future
Strixia deployment must preserve or remap these reviewed relative asset links.

The two Bento diagrams link to their editable draw.io sources and switch previews
with the system theme. Their baseline version and the 1.0.2 recovery addition are
stated alongside them. Research links lead to actual producer reports in Lyceum;
there is no new database, experiment tracker or extension dependency.

## Optional local demonstration

Media stays outside Git under
`/Users/yureeh/scryframe-research/final-batch-20261117/`:

- `scryframe-full-procedure-v3-10s.webm` → `demo.webm` (preferred browser-preview format).
- `scryframe-full-procedure-v3-10s.mp4` → `demo.mp4` (fallback).
- `full-procedure-v3-poster.jpg` → `demo-poster.jpg`.

Link or copy these files beside `index.html` for local preview. These exact names
are ignored. Playback uses only the standard video controls, with no extra button.
Without both video files, the page shows the source link instead.

The ten-second demonstration keeps permissioned tabletop footage moving in a
loop while showing real captures of the extension icon, Pauper selection, Start,
initialization and Cryogen Relic preview. The actions were exercised in Chrome;
the sidebar and popup captures are composited over that same tournament clip.
Cursor motion is an editorial annotation. Initialization waits are cut, so this
is an **edited walkthrough**, not a continuous screencast or a latency benchmark.
The private build includes the lossless PNG optimization; the public store binary
was not modified. No card preview or recognition result was fabricated.

The earlier twelve-second illustrative teaser remains preserved externally.
Review and authorization of the final artifact/channel precede public upload.

Font and icon provenance remain in the extension's existing asset inventories.
Original page material is outside the three Apache-licensed code subtrees; refer
to the product rights inventory rather than applying a repository-wide license.

Cosmetic revision: new captures omit the QA target button; a dark editorial cursor
with a white edge improves visibility. Only the demo is changed, not system or
extension cursor settings. Receipt: `ui-demo-clean-provenance.json`.

Current recipe and capture timeline: `full-procedure-20261118/`. Current provenance:
`full-procedure-provenance.json`. The earlier three-state demos are superseded.
