import {mkdir,copyFile,writeFile,rm,realpath} from 'node:fs/promises';
import {resolve,relative,isAbsolute,sep,dirname,basename,join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {build} from 'esbuild';
import {proofManifest} from '../direct-video/manifest.mjs';
if(process.argv.length!==3)throw Error('Pass a fresh external proof directory');
const output=join(await realpath(dirname(resolve(process.argv[2]))),basename(resolve(process.argv[2]))),rel=relative(await realpath('../..'),output);
if(!rel || (!isAbsolute(rel) && rel!=='..' && !rel.startsWith('..'+sep)))throw Error('Keep proof output outside the repository');
await mkdir(output);
try{
 const check=spawnSync(process.execPath,['node_modules/typescript/lib/tsc.js','-p','proofs/firefox-runtime/tsconfig.json'],{stdio:'inherit'});
 if(check.status!==0)throw Error('Strict proof compilation failed');
 await build({entryPoints:['proofs/firefox-runtime/background.ts','proofs/firefox-runtime/worker.ts'],outdir:output,bundle:true,format:'esm',platform:'browser',target:'firefox140',legalComments:'linked'});
 for(const name of ['sidebar.html','sidebar.js'])await copyFile(`proofs/firefox-runtime/${name}`,`${output}/${name}`);
 await copyFile('tests/fixtures/double-float32.onnx',`${output}/double-float32.onnx`);
 for(const name of ['ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm'])await copyFile(`node_modules/onnxruntime-web/dist/${name}`,`${output}/${name}`);
 await copyFile('legal/onnxruntime-1.29.0-LICENSE.txt',`${output}/onnxruntime-LICENSE.txt`);
 await copyFile('legal/onnxruntime-1.29.0-ThirdPartyNotices.txt',`${output}/onnxruntime-ThirdPartyNotices.txt`);
 const manifest=proofManifest('firefox');
 manifest.name='Scryframe Firefox runtime proof';
 manifest.browser_specific_settings.gecko.id='scryframe-runtime-proof@strixia.local';
 manifest.sidebar_action={default_title:'Scryframe runtime proof',default_panel:'sidebar.html'};
 manifest.action.default_title='Run owned runtime proof';
 manifest.content_security_policy.extension_pages="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; connect-src 'self'; object-src 'none'";
 await writeFile(`${output}/manifest.json`,JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
}catch(error){await rm(output,{recursive:true,force:true});throw error;}
