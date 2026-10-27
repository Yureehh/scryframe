import {build} from 'esbuild';
import {readFile,writeFile,mkdir,copyFile,cp,readdir,realpath,open} from 'node:fs/promises';
import {resolve,join,relative,isAbsolute} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {isRuntimeConfig,assetNames,assetByteLimits} from './dist/runtime-protocol.js';
const pin='b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc';
const [sourceArg,assetsArg,outputArg,mode]=process.argv.slice(2);
if(!sourceArg || !assetsArg || !outputArg || (mode!==undefined && mode!=='--formats') || process.argv.length!==(mode?6:5))throw new Error('Usage: node build-private.mjs UPSTREAM ARTIFACTS NEW_EXTERNAL_OUTPUT [--formats]');
const upstream=await realpath(sourceArg),assets=await realpath(assetsArg),repo=resolve('../..');
const output=join(await realpath(resolve(outputArg,'..')),resolve(outputArg).split('/').at(-1));
function inside(root,path){const rel=relative(root,path);return !rel || (!rel.startsWith('..') && !isAbsolute(rel));}
if(inside(repo,output) || inside(upstream,output) || inside(assets,output))throw new Error('Private output must be a fresh external directory');
if(execFileSync('git',['rev-parse','HEAD'],{cwd:upstream,encoding:'utf8'}).trim()!==pin || execFileSync('git',['status','--porcelain','--untracked-files=no'],{cwd:upstream,encoding:'utf8'}).trim())throw new Error('Upstream must be clean at the audited commit');
const hash=b=>createHash('sha256').update(b).digest('hex');
const variants=[];
for(const format of mode?['modern','standard','pioneer']:[null]){
 const source=format?join(assets,format):assets;
 const assetRoot=format?`assets/${format}`:'assets';
 const data=new Map();
 for(const name of assetNames){
  const file=await realpath(join(source,name));if(!inside(source,file))throw new Error('Asset escapes its root');
  const handle=await open(file,'r');
  try {
   const info=await handle.stat(),maximum=assetByteLimits[name];
   if(!info.isFile() || info.size<=0 || info.size>maximum)throw new Error('Invalid runtime asset size');
   const bytes=Buffer.alloc(info.size+1);let size=0;
   while(size<bytes.length){const next=await handle.read(bytes,size,bytes.length-size,size);if(!next.bytesRead)break;size+=next.bytesRead;}
   if(size!==info.size)throw new Error('Runtime asset changed while packaging');
   data.set(name,bytes.subarray(0,size));
  } finally {await handle.close();}
 }
 const release=JSON.parse(data.get('release.json'));
 const config={releaseId:release.id,...(format?{assetRoot}:{}),files:Object.fromEntries([...data].map(([name,bytes])=>[`${assetRoot}/${name}`,{bytes:bytes.length,sha256:hash(bytes)}]))};
 if(!isRuntimeConfig(config))throw new Error('Invalid or oversized private artifact set');
 for(const block of [release.detector,release.recognizer,release.bank,release.identity?.groups,release.catalog]){
  const ref=config.files[`${assetRoot}/${block?.path}`];
  if(!ref || ref.bytes!==block.bytes || ref.sha256!==block.sha256)throw new Error('Release/file seal mismatch');
 }
 if(variants.length && ['detector','recognizer'].some(key=>release[key].sha256!==variants[0].release[key].sha256))throw new Error('Format family must share verified models');
 variants.push({format,source,assetRoot,data,release,config});
}
const {release,config}=variants[0];
const runtimeFormats=mode?Object.fromEntries(variants.map(v=>[v.format,v.config])):undefined;
const catalogDates=mode?await Promise.all(variants.map(async v=>{
 const handle=await open(join(v.source,'preparation.json'),'r');
 const bytes=Buffer.alloc(65537);let size=0;
 try{
  if(!(await handle.stat()).isFile())throw new Error('Invalid format provenance file');
  while(size<bytes.length){const next=await handle.read(bytes,size,bytes.length-size,size);if(!next.bytesRead)break;size+=next.bytesRead;}
 }finally{await handle.close();}
 if(size>65536)throw new Error('Format provenance too large');
 const text=bytes.subarray(0,size).toString('utf8');
 const info=JSON.parse(text),date=info.catalogDate??null;
 if(info.format!==v.format || (date!==null && (typeof date!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10)!==date)))throw new Error('Invalid format catalog date');
 return date;
})):[];
if(new Set(catalogDates).size>1)throw new Error('Format family must share a catalog snapshot');
const runtimeCatalogDate=catalogDates[0]??null;
await mkdir(output);await mkdir(join(output,'assets'));await mkdir(join(output,'legal'));
for(const name of ['manifest.json','offscreen.html','panel.html','panel.css','popup.html','popup.css','fonts.css'])await copyFile(join('dist',name),join(output,name));
await cp('dist/fonts',join(output,'fonts'),{recursive:true});
await cp('dist/icons',join(output,'icons'),{recursive:true});
for(const name of await readdir('src'))if(name.endsWith('.ts') && !name.endsWith('.d.ts'))await copyFile(join('dist',name.replace(/\.ts$/,'.js')),join(output,name.replace(/\.ts$/,'.js')));
const bundled=await build({entryPoints:['src/inference-worker.ts'],outfile:join(output,'inference-worker.js'),bundle:true,format:'esm',platform:'browser',target:'chrome142',minify:true,legalComments:'linked',metafile:true,nodePaths:[resolve('node_modules')],plugins:[{name:'cardvision-entry',setup(b){b.onResolve({filter:/^cardvision-browser$/},()=>({path:'entry',namespace:'cardvision-entry'}));b.onLoad({filter:/.*/,namespace:'cardvision-entry'},()=>({contents:`export {loadRelease} from ${JSON.stringify(join(upstream,'browser/src/load.ts'))}; export {resolveHover} from ${JSON.stringify(join(upstream,'browser/src/hover-layer.ts'))}; export {analysisSize} from ${JSON.stringify(join(upstream,'browser/src/capture.ts'))};`,resolveDir:upstream,loader:'js'}));}}]});
for(const variant of variants){
 await mkdir(join(output,variant.assetRoot),{recursive:true});
 for(const [name,bytes] of variant.data)await writeFile(join(output,variant.assetRoot,name),bytes,{flag:'wx'});
}
await writeFile(join(output,'runtime-config.js'),`export const runtimeConfig=${JSON.stringify(config)};\nexport const runtimeCatalogDate=${JSON.stringify(runtimeCatalogDate)};\nexport const runtimeFormats=${JSON.stringify(runtimeFormats??{modern:config})};\n`);
const manifest=JSON.parse(await readFile(join(output,'manifest.json')));
manifest.name='Scryframe';
manifest.version='1.0.0';
if(mode){manifest.action.default_popup='popup.html';manifest.action.default_title='Open Scryframe';}
manifest.description='Recognize Magic cards in gameplay videos locally. Card previews load from Scryfall.';
manifest.content_security_policy.extension_pages="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' blob:; media-src 'self' blob:; object-src 'none'; connect-src 'self' https://cards.scryfall.io; frame-src 'none'; base-uri 'none'; form-action 'none'";
await writeFile(join(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
for(const suffix of ['.mjs','.wasm','.jsep.mjs','.jsep.wasm']){
 const name=`ort-wasm-simd-threaded${suffix}`;
 await copyFile(join('node_modules/onnxruntime-web/dist',name),join(output,name));
}
for(const name of ['LICENSE','NOTICE'])await copyFile(join(upstream,name),join(output,'legal',`cardvision-${name}.txt`));
for(const name of await readdir('legal'))await copyFile(join('legal',name),join(output,'legal',name));
for(const name of ['LICENSE','NOTICE','PROVENANCE.md','TRADEMARK.md'])await copyFile(join(variants[0].source,name),join(output,'legal',`models-${name}`));
const inputs=Object.keys(bundled.metafile.inputs);
const files=[];
async function seal(dir=''){
 for(const entry of await readdir(join(output,dir),{withFileTypes:true})){
  const path=join(dir,entry.name);
  if(entry.isDirectory()){await seal(path);continue;}
  if(!entry.isFile())throw new Error('Unexpected non-file in private output');
  const bytes=await readFile(join(output,path));files.push({path,bytes:bytes.length,sha256:hash(bytes)});
 }
}
await seal();
await writeFile(join(output,'private-build.json'),JSON.stringify({upstream:pin,releaseId:release.id,assets:config.files,...(runtimeFormats?{formats:runtimeFormats}:{}),dependencies:JSON.parse(await readFile('package-lock.json')),inputs,files,distributionApproved:false},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({output,releaseId:release.id,bundledInputs:inputs.length,distributionApproved:false}));
