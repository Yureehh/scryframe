import {build} from 'esbuild';
import {copyFile, cp, mkdir} from 'node:fs/promises';
await mkdir('dist', {recursive:true});
for (const name of ['manifest.json', 'offscreen.html', 'panel.html', 'panel.css', 'popup.html', 'popup.css', 'fonts.css']) await copyFile(`static/${name}`, `dist/${name}`);
await cp('static/fonts','dist/fonts',{recursive:true});
await mkdir('dist/legal', {recursive:true});
await copyFile('legal/scryframe-CREDITS.txt', 'dist/legal/scryframe-CREDITS.txt');
await mkdir('dist/icons', {recursive:true});
for (const size of [16, 32, 48, 128]) await copyFile(`static/icons/icon-${size}.png`, `dist/icons/icon-${size}.png`);

await build({entryPoints:['src/content.ts'],outfile:'dist/content.js',bundle:true,format:'iife',platform:'browser',target:'chrome142'});
