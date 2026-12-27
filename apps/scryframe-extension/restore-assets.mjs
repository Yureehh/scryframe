// Rebuild the per-format artifact folders that build-private.mjs reads, from an unpacked Firefox package.
// Every file is read through the shipped reader, so it is checked against its sealed SHA-256.
// Usage: npm run build && node restore-assets.mjs UNPACKED_FIREFOX_PACKAGE NEW_ARTIFACTS_DIR
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {join,resolve,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
import {sharedAssetReader} from './dist/shared-storage.js';
const [pkgArg,outArg]=process.argv.slice(2);
if(!pkgArg || !outArg)throw new Error('Usage: node restore-assets.mjs UNPACKED_FIREFOX_PACKAGE NEW_ARTIFACTS_DIR');
const pkg=resolve(pkgArg),out=resolve(outArg);
const {runtimeStorage}=await import(pathToFileURL(join(pkg,'runtime-storage.js')));
const {runtimeFormats}=await import(pathToFileURL(join(pkg,'runtime-config.js')));
const read=sharedAssetReader(runtimeStorage,'https://package.invalid/',async url=>new Response(await readFile(join(pkg,decodeURIComponent(new URL(url).pathname)))));
await mkdir(out); // fails if it exists: never write into an existing folder
let count=0;
for(const [format,config] of Object.entries(runtimeFormats)){
  const dir=join(out,format);await mkdir(dir);
  for(const [path,pin] of Object.entries(config.files)){await writeFile(join(dir,basename(path)),await read(path,pin.bytes),{flag:'wx'});count++;}
  for(const name of ['LICENSE','NOTICE','PROVENANCE.md','TRADEMARK.md'])await copyFile(join(pkg,'legal',`models-${name}`),join(dir,name));
  // ponytail: the snapshot date is only cross-checked between formats by the builder; it is not part of the package
  await writeFile(join(dir,'preparation.json'),JSON.stringify({format})+'\n');
}
console.log(`restored ${count} files for ${Object.keys(runtimeFormats).length} formats into ${out}`);
