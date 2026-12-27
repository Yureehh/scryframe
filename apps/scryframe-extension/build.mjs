import {build} from 'esbuild';
import {copyFile, cp, mkdir, readFile, writeFile} from 'node:fs/promises';
import {sourceStamp} from './source-stamp.mjs';
await mkdir('dist', {recursive:true});
for (const name of ['offscreen.html', 'panel.html', 'panel.css', 'popup.html', 'popup.css', 'fonts.css']) await copyFile(`static/${name}`, `dist/${name}`);
await cp('static/fonts','dist/fonts',{recursive:true});
await mkdir('dist/legal', {recursive:true});
await copyFile('legal/scryframe-CREDITS.txt', 'dist/legal/scryframe-CREDITS.txt');
await mkdir('dist/icons', {recursive:true});
for (const size of [16, 32, 48, 128]) await copyFile(`static/icons/icon-${size}.png`, `dist/icons/icon-${size}.png`);

await build({entryPoints:['src/content.ts'],outfile:'dist/content.js',bundle:true,format:'iife',platform:'browser',target:'chrome142'});

// package.json is the only place the version is written.
const manifest=JSON.parse(await readFile('static/manifest.json','utf8'));
manifest.version=JSON.parse(await readFile('package.json','utf8')).version;
await writeFile('dist/manifest.json',JSON.stringify(manifest,null,2)+'\n');
await writeFile('dist/build-stamp.json',JSON.stringify({source:await sourceStamp()})+'\n');
