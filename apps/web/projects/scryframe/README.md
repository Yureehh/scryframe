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

## Demonstration

`demo.webm` (preferred), `demo.mp4` (fallback) and `demo-poster.jpg` sit beside
`index.html`: a 20-second highlights cut of a real Scryframe 1.1.0 recording on
Lega Pauper Italia's Paupergeddon Winter 2026 broadcast (CC BY), credited in the
video and on the page. Playback uses only the standard video controls.
If neither video file loads, the page shows the source link instead.

Font and icon provenance remain in the extension's existing asset inventories.
Original page material is outside the three Apache-licensed code subtrees; refer
to the product rights inventory rather than applying a repository-wide license.
