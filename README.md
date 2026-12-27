# Scryframe

Scryframe is a free browser extension that names Magic: The Gathering cards while
you watch gameplay video. Point at a card in a tabletop broadcast, MTGO or Endstep
video and the side panel shows the full card. Recognition runs on your device; no
video frames are uploaded. Card images and text come from Scryfall.

[![Scryframe showing Faerie Seer beside a tournament video](apps/web/projects/scryframe/demo-poster.jpg)](apps/web/projects/scryframe/demo.mp4)

*20-second demo (click the picture). Footage: [Lega Pauper Italia, Paupergeddon Winter 2026](https://www.youtube.com/watch?v=mize99wP0LA&t=11312s) (CC BY). Card recognition: [TabletopCV](https://tabletop.cv).*

- Chrome Web Store: <https://chromewebstore.google.com/detail/scryframe/mlmogdcgfhbhanmnhimogapcipponohj>
- Current version: see [CHANGELOG.md](CHANGELOG.md)

## Layout

| Path | What it is |
|---|---|
| `apps/scryframe-extension/` | The extension (TypeScript, esbuild, onnxruntime-web) |
| `apps/web/projects/scryframe/` | The public web page |
| `packages/python/strixia_scryframe/` | Python tooling for card data and evaluation |
| `scripts/scryframe/` | Data preparation and maintenance scripts |
| `products/scryframe/` | Product notes, privacy, licences, creator kit |
| `docs/` | Planning notes and runbooks (historical) |

## Build and test

```bash
cd apps/scryframe-extension
npm ci
npm run build   # capture-only development build in dist/
npm test
```

The store build bundles the recognition models and card data, which are not in
this repository:

```bash
npm run build
node build-private.mjs UPSTREAM_CHECKOUT ARTIFACTS_DIR OUTPUT_DIR --formats
```

`OUTPUT_DIR` must be outside the repository. The version comes from
`apps/scryframe-extension/package.json` and nowhere else. `build-private.mjs`
refuses to run if `dist/` does not match the current source.

Python tooling:

```bash
uv sync --locked --all-packages
uv run pytest
```

## Licence

Scryframe's own program source, tests and build configuration are licensed under
Apache License 2.0. Each code directory carries its own `LICENSE` and `NOTICE`
(`apps/scryframe-extension/`, `packages/python/strixia_scryframe/`,
`scripts/scryframe/`), and those notices say exactly what is covered.
Documentation and the Scryframe visual identity are not under that licence and
remain rights reserved. Recognition models, card data, card images and fonts
keep their own terms; the models and card data are not in this repository.

## Credits

Scryframe is built on [TabletopCV](https://tabletop.cv) (formerly RiftSight
Vision; source at <https://github.com/ryangswe/tabletopcv>) by Raymond Yang /
JuicyKaraageTCG, which provides the detection and recognition models and the
browser toolkit. Kenbunshoku was an implementation reference. Card data and
images come from Scryfall. See [products/scryframe/LICENSES.md](products/scryframe/LICENSES.md)
for the full rights inventory; none of these projects endorses Scryframe.

Scryframe is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC
