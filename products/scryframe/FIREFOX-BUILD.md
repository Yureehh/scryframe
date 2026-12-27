# Building the Firefox add-on from source

For Mozilla reviewers and anyone who wants to reproduce the package. The result is
identical, file for file, to the submitted package except `private-build.json`
(a build receipt that records the git commit it was built from).

## What is in the package

- Scryframe's own code: TypeScript in `apps/scryframe-extension/src`, compiled by
  `tsc` to one JavaScript file per source file, not minified.
- `content.js`: the same sources bundled by esbuild (not minified).
- `inference-worker.js`: esbuild bundle (minified) of `src/inference-worker.ts`, the
  browser runtime of TabletopCV (Apache-2.0, https://github.com/ryangswe/tabletopcv,
  commit `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`) and `onnxruntime-web` 1.29.0.
- `ort-wasm-simd-threaded.{mjs,wasm}`: copied unchanged from the `onnxruntime-web`
  1.29.0 npm package. Only the WebAssembly runtime is shipped; the worker is bundled
  against `onnxruntime-web/wasm`.
- `shared/`: the two ONNX models and the card data (reference vectors, catalogue,
  card text) for ten formats. These are data, not code. JSON files larger than 1 MiB
  are stored gzip-compressed as `<sha256>.json.gz`, where `<sha256>` is the hash of
  the unpacked file: addons.mozilla.org accepts at most 250 MiB of unpacked files,
  and the plain JSON is about 430 MB. `gunzip -k shared/*.gz` gives the JSON text.
  `runtime-storage.js` lists every file with the size and SHA-256 of both the stored
  and the unpacked form. The add-on checks the stored file, unpacks it in memory
  with the browser's own `DecompressionStream`, and checks the unpacked bytes, with
  a hard size cap, before use (`shared-storage.js`).
- No remote code: the only network requests are card images from
  `https://cards.scryfall.io` (see the content security policy in the manifest).

The models and card data are not in the source repository (size and licence
notices travel with them). The steps below take them from the submitted package
itself, verified by hash, so the build needs nothing that is not public.

## Requirements

macOS or Linux, Node.js 26.0.0 with npm 11.12.1, git, unzip. Built and verified on
macOS 26 (arm64). The `.gz` files are written by Node's zlib at level 9; another Node
version may compress to different bytes (the unpacked content, checked by hash, is the same).

## Steps

```bash
# 1. this source archive, as a git repository (the builder records the commit)
unzip scryframe-firefox-1.2.0-source.zip -d scryframe && cd scryframe
git init -q && git add -A && git -c user.name=build -c user.email=build@localhost commit -qm source

# 2. the pinned TabletopCV source
git clone https://github.com/ryangswe/tabletopcv ../tabletopcv
git -C ../tabletopcv checkout b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc

# 3. dependencies and compile
cd apps/scryframe-extension
npm ci
npm run build

# 4. models and card data, taken from the submitted package and verified by hash
unzip -q /path/to/scryframe-firefox-1.2.0.zip -d ../../../submitted
node --max-old-space-size=4096 restore-assets.mjs ../../../submitted ../../../artifacts

# 5. package
node build-private.mjs ../../../tabletopcv ../../../artifacts ../../../rebuilt --firefox

# 6. compare
diff -rq ../../../submitted ../../../rebuilt   # only private-build.json differs
```

`npm test` runs the unit tests (276).

## Build scripts

- `build.mjs`: copies static files and bundles the content script.
- `build-private.mjs`: verifies the inputs, bundles the worker, writes the manifest
  for Firefox (`--firefox`) and seals every file in `private-build.json`. It refuses
  to finish a Firefox package over 190 MB unpacked, which keeps it under Mozilla's
  limits (ZIP under 200 MB, under 250 MiB unpacked, no file over 100 MiB).
- `shared-package.mjs`: stores identical files once and gzips large JSON files.
- `restore-assets.mjs`: the reverse of `shared-package.mjs`, used in step 4.
