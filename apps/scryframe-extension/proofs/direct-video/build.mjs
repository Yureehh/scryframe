import {mkdir,copyFile,writeFile,rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve,relative,isAbsolute,sep} from 'node:path';
import {proofManifest} from './manifest.mjs';
if(process.argv.length!==3 && !(process.argv.length===5 && process.argv[3]==='--browser'))throw Error('Pass a new external output directory [--browser chromium|firefox|safari]');
const manifest=proofManifest(process.argv[4]);
const output=resolve(process.argv[2]);
const repository=resolve('../..');
const fromRepository=relative(repository,output);
if(!fromRepository || (!isAbsolute(fromRepository) && fromRepository!=='..' && !fromRepository.startsWith('..'+sep)))throw Error('Keep proof output outside the repository');
await mkdir(output);
try{
  const result=spawnSync(process.execPath,['./node_modules/typescript/lib/tsc.js','-p','proofs/direct-video/tsconfig.json','--outDir',output],{stdio:'inherit'});
  if(result.status!==0)throw Error('Strict proof compilation failed');
  await copyFile('proofs/direct-video/result.html',output+'/result.html');
  await writeFile(output+'/manifest.json',JSON.stringify(manifest,null,2),{flag:'wx'});
}catch(error){await rm(output,{recursive:true,force:true});throw error;}
