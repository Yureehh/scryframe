import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,mkdir,writeFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {webcrypto} from 'node:crypto';
import {sharePackage} from '../shared-package.mjs';
import {sharedAssetReader} from '../dist/shared-storage.js';
globalThis.crypto??=webcrypto;
test('shared storage reconstructs ordered banks byte for byte and shares identical models',async()=>{
 const root=await mkdtemp(join(tmpdir(),'scryframe-shared-'));
 try{
  const a={cardId:'a',vec:'one'},b={cardId:'b',vec:'two'};
  const variants=['modern','pauper'].map((format,i)=>({assetRoot:`assets/${format}`,data:new Map([
   ['bank.json',Buffer.from(JSON.stringify({entries:i?[b,a,a]:[a,b],tau:.7},null,i?1:undefined)+'\n')],
   ['detector.onnx',Buffer.from('identical')],['catalog.json',Buffer.alloc(9*1024*1024+7,format)],['release.json',Buffer.from(JSON.stringify({id:format}))],
  ])}));
  for(const v of variants){await mkdir(join(root,v.assetRoot),{recursive:true});for(const [name,bytes] of v.data)await writeFile(join(root,v.assetRoot,name),bytes);}
  const result=await sharePackage(root,variants);assert.equal(result.rows,2);
  const code=await readFile(join(root,'runtime-storage.js'),'utf8');
  const storage=JSON.parse(code.slice(code.indexOf('=')+1).trim().slice(0,-1));
  assert.equal(storage.files['assets/modern/detector.onnx'].path,storage.files['assets/pauper/detector.onnx'].path);
  const packed=storage.files['assets/modern/catalog.json'];assert.ok(packed.gzip.bytes<packed.bytes/100);
  await assert.rejects(readFile(join(root,packed.path)),/ENOENT/);
  const cut=structuredClone(storage);cut.files['assets/modern/catalog.json'].bytes-=1;
  const swapped=structuredClone(storage);swapped.files['assets/modern/catalog.json'].gzip.sha256='0'.repeat(64);
  let fetches=0;
  const fetcher=async url=>{fetches++;assert.equal(new URL(url).origin,'https://extension.invalid');return new Response(await readFile(join(root,new URL(url).pathname)));};
  const load=sharedAssetReader(storage,'https://extension.invalid/',fetcher);
  for(const v of variants)for(const [name,bytes] of v.data){assert.deepEqual(Buffer.from(await load(`${v.assetRoot}/${name}`,bytes.length)),bytes);await assert.rejects(readFile(join(root,v.assetRoot,name)),/ENOENT/);}
  const before=fetches;await assert.rejects(()=>load('https://evil.invalid/bank.json',10000),/Unapproved/);assert.equal(fetches,before);
  await assert.rejects(()=>load('assets/modern/bank.json',5));
  await assert.rejects(()=>sharedAssetReader(cut,'https://extension.invalid/',fetcher)('assets/modern/catalog.json',1e8),/size mismatch/);
  await assert.rejects(()=>sharedAssetReader(swapped,'https://extension.invalid/',fetcher)('assets/modern/catalog.json',1e8),/seal/);
  const bad=structuredClone(storage);bad.pool.sha256='0'.repeat(64);
  await assert.rejects(()=>sharedAssetReader(bad,'https://extension.invalid/',fetcher)('assets/modern/bank.json',10000),/seal/);
  const outside=structuredClone(storage);outside.files['assets/modern/detector.onnx'].path='https://evil.invalid/model';
  await assert.rejects(()=>sharedAssetReader(outside,'https://extension.invalid/',()=>assert.fail())('assets/modern/detector.onnx',10000),/pin/);
 }finally{await rm(root,{recursive:true,force:true});}
});
