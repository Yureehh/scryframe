import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdtemp,mkdir,writeFile,readFile,rm,access,realpath,readdir,copyFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const app=resolve('.'),repo=resolve('../..'),hash=b=>createHash('sha256').update(b).digest('hex');
async function fixture(){
 const root=await realpath(await mkdtemp(join(tmpdir(),'scf-package-'))),upstream=join(root,'upstream'),assets=join(root,'assets');
 await mkdir(upstream);await mkdir(assets);
 const names=['detector.onnx','recognizer.onnx','bank.json','bank.identity-groups.json','catalog.json','card-details.json'];
 for(const name of names)await writeFile(join(assets,name),'[]');
 const block=path=>({path,bytes:2,sha256:hash('[]')});
 await writeFile(join(assets,'release.json'),JSON.stringify({id:'0123456789abcdef',detector:block(names[0]),recognizer:block(names[1]),bank:block(names[2]),identity:{groups:block(names[3])},catalog:block(names[4])}));
 for(const name of ['LICENSE','NOTICE','PROVENANCE.md','TRADEMARK.md']){await writeFile(join(assets,name),'Owned fixture notice\n');await writeFile(join(upstream,name),'Owned fixture notice\n');}
 const script=join(root,'build.mjs');
 await build({entryPoints:[join(app,'build-private.mjs')],outfile:script,bundle:true,platform:'node',format:'esm',packages:'external',plugins:[{name:'owned-packaging-boundaries',setup(b){
  b.onResolve({filter:/^node:child_process$/},args=>args.namespace==='owned'?{path:args.path,external:true}:{path:args.path,namespace:'owned'});
  b.onLoad({filter:/child_process/,namespace:'owned'},()=>({contents:`import {execFileSync as real} from 'node:child_process'; export const execFileSync=(cmd,args,options)=>options?.cwd===${JSON.stringify(upstream)}?(args.includes('HEAD')?'b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc\\n':''):real(cmd,args,options);`,loader:'js'}));
  b.onResolve({filter:/^node:fs\/promises$/},args=>args.namespace==='owned'?{path:args.path,external:true}:{path:args.path,namespace:'owned'});
  b.onLoad({filter:/fs\/promises/,namespace:'owned'},()=>({contents:`export * from 'node:fs/promises';import {copyFile as real} from 'node:fs/promises';export const copyFile=(from,to,...rest)=>real(process.env.SCF_TEST_COPY_FAILURE==='1'&&from.endsWith('manifest.json')?from+'.missing':from,to,...rest);`,loader:'js'}));
  b.onResolve({filter:/^esbuild$/},()=>({path:'bundler',namespace:'owned'}));
  b.onLoad({filter:/bundler/,namespace:'owned'},()=>({contents:`import {writeFile} from 'node:fs/promises';export async function build(options){await writeFile(options.outfile,'// owned fixture worker\\n');return {metafile:{inputs:{'src/inference-worker.ts':{}}}};}`,loader:'js'}));
 }}]});
 return {root,upstream,assets,run(output,fail=false,formats=false){return spawnSync(process.execPath,[script,upstream,assets,output,...(formats?['--formats']:[])],{cwd:app,encoding:'utf8',env:{...process.env,SCF_TEST_COPY_FAILURE:fail?'1':'0'}});},async clean(){await rm(root,{recursive:true,force:true});}};
}
const exists=path=>access(path).then(()=>true,()=>false);
test('failed CLI packaging removes only its own incomplete destination',async()=>{
 const f=await fixture();try{
  const output=join(f.root,'candidate'),result=f.run(output,true);
  assert.notEqual(result.status,0);assert.match(result.stderr,/ENOENT/);
  assert.equal(await exists(output),false,'a failed build must leave no partial package');
 }finally{await f.clean();}
});
test('CLI refuses a directory inside the repo even when its name starts with two dots',async()=>{
 const f=await fixture(),parent=await mkdtemp(join(repo,'..scf-test-'));try{
  const output=join(parent,'candidate'),result=f.run(output);
  assert.notEqual(result.status,0);assert.match(result.stderr,/external directory/);
  assert.equal(await exists(output),false);
 }finally{await rm(parent,{recursive:true,force:true});await f.clean();}
});
test('CLI preserves an occupied destination and seals source provenance on success',async()=>{
 const f=await fixture();try{
  const output=join(f.root,'candidate');await mkdir(output);await writeFile(join(output,'owner.txt'),'keep');
  assert.notEqual(f.run(output).status,0);assert.equal(await readFile(join(output,'owner.txt'),'utf8'),'keep');
  const fresh=join(f.root,'fresh'),result=f.run(fresh);assert.equal(result.status,0,result.stderr);
  const receipt=JSON.parse(await readFile(join(fresh,'private-build.json'),'utf8'));
  assert.match(receipt.source?.commit??'',/^[a-f0-9]{40}$/);assert.equal(typeof receipt.source.dirty,'boolean');
  const own=receipt.source.files.find(f=>f.path==='apps/scryframe-extension/build-private.mjs');
  assert.equal(own.sha256,hash(await readFile(join(app,'build-private.mjs'))));
  for(const file of receipt.files)assert.equal(hash(await readFile(join(fresh,file.path))),file.sha256);
  assert.equal(receipt.distributionApproved,false);
 }finally{await f.clean();}
});

test('format packaging preserves three-pool inputs and includes only complete optional format assets',async()=>{
 const f=await fixture();try{
  const names=await readdir(f.assets);
  async function pool(format){const dir=join(f.assets,format);await mkdir(dir);for(const name of names)await copyFile(join(f.assets,name),join(dir,name));const release=JSON.parse(await readFile(join(dir,'release.json'),'utf8'));release.id=hash(Buffer.from(format)).slice(0,16);await writeFile(join(dir,'release.json'),JSON.stringify(release));await writeFile(join(dir,'preparation.json'),JSON.stringify({format,catalogDate:'2026-10-21'}));}
  for(const format of ['modern','standard','pioneer'])await pool(format);
  const three=join(f.root,'three'),initial=f.run(three,false,true);assert.equal(initial.status,0,initial.stderr);
  assert.deepEqual(Object.keys(JSON.parse(await readFile(join(three,'private-build.json'),'utf8')).formats),['modern','standard','pioneer']);
  await pool('pauper');
  const four=join(f.root,'four'),result=f.run(four,false,true);assert.equal(result.status,0,result.stderr);
  const receipt=JSON.parse(await readFile(join(four,'private-build.json'),'utf8'));
  assert.deepEqual(Object.keys(receipt.formats),['modern','standard','pioneer','pauper']);
  assert.equal(receipt.formats.pauper.assetRoot,'assets/pauper');
  for(const format of ['legacy','vintage','commander','historic','premodern','duel'])await pool(format);
  const ten=join(f.root,'ten'),expanded=f.run(ten,false,true);assert.equal(expanded.status,0,expanded.stderr);
  assert.deepEqual(Object.keys(JSON.parse(await readFile(join(ten,'private-build.json'),'utf8')).formats),['modern','standard','pioneer','pauper','legacy','vintage','commander','historic','premodern','duel']);
  const vintage=join(f.assets,'vintage','release.json'),original=await readFile(vintage,'utf8');
  const duplicate={...JSON.parse(original),id:JSON.parse(await readFile(join(f.assets,'legacy','release.json'),'utf8')).id};
  await writeFile(vintage,JSON.stringify(duplicate));
  const ambiguous=join(f.root,'ambiguous'),rejected=f.run(ambiguous,false,true);assert.notEqual(rejected.status,0);assert.match(rejected.stderr,/distinct IDs/);assert.equal(await exists(ambiguous),false);
  await writeFile(vintage,original);
  await rm(join(f.assets,'pauper','bank.json'));
  const broken=join(f.root,'broken'),failed=f.run(broken,false,true);assert.notEqual(failed.status,0);assert.equal(await exists(broken),false);
 }finally{await f.clean();}
});
