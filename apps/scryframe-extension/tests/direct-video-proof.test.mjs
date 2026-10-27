import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const output=mkdtempSync(join(tmpdir(),'scryframe-source-proof-'));
let protocol;
try{
  execFileSync(process.execPath,[fileURLToPath(new URL('../node_modules/typescript/lib/tsc.js',import.meta.url)),'-p',fileURLToPath(new URL('../proofs/direct-video/tsconfig.json',import.meta.url)),'--outDir',output]);
  writeFileSync(join(output,'package.json'),JSON.stringify({type:'module'}));
  protocol=await import(pathToFileURL(join(output,'protocol.js')));
}finally{rmSync(output,{recursive:true,force:true});}
const {frameBytes,FIXTURE}=protocol;
const state={token:'owned',tabId:3,documentId:'doc',sequence:0,busy:false};
const sender={id:'proof',tab:{id:3},frameId:0,documentId:'doc',url:FIXTURE};
function frame(){
  const bytes=new Uint8Array(33);bytes.set([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]);
  new DataView(bytes.buffer).setUint32(16,320);new DataView(bytes.buffer).setUint32(20,180);
  return {type:'proof-frame',token:'owned',sequence:1,png:'data:image/png;base64,'+Buffer.from(bytes).toString('base64')};
}
test('proof frames require the exact activated extension/tab/document/origin and sequence',()=>{
  assert.equal(frameBytes(frame(),sender,'proof',state).length,33);
  for(const bad of [{id:'other'},{tab:{id:4}},{frameId:1},{documentId:'old'},{url:'https://example.invalid/'}])assert.equal(frameBytes(frame(),{...sender,...bad},'proof',state),null);
  for(const bad of [null,{...state,busy:true},{...state,token:'new'},{...state,sequence:1}])assert.equal(frameBytes(frame(),sender,'proof',bad),null);
  assert.equal(frameBytes({...frame(),sequence:2},sender,'proof',{...state,sequence:1}).length,33);
});
test('proof transport rejects extra fields, non-PNG, oversized and hostile decoded dimensions',()=>{
  for(const message of [null,[],{}, {...frame(),sequence:3},{...frame(),url:'https://example.invalid/'},{...frame(),png:'data:image/png;base64,???'},{...frame(),png:'x'.repeat(90_001)}])assert.equal(frameBytes(message,sender,'proof',state),null);
  for(const offset of [0,16,20]){
    const f=frame(),bytes=Buffer.from(f.png.slice(22),'base64');bytes[offset]=255;f.png='data:image/png;base64,'+bytes.toString('base64');
    assert.equal(frameBytes(f,sender,'proof',state),null);
  }
});


test('proof profiles use the browser background contract without Chromium capture permissions',async()=>{
 const {proofManifest}=await import('../proofs/direct-video/manifest.mjs');
 for(const browser of ['chromium','firefox','safari']){
  const manifest=proofManifest(browser);
  assert.deepEqual(manifest.permissions,['activeTab','scripting']);
  assert.equal(manifest.host_permissions,undefined);
  assert.match(manifest.content_security_policy.extension_pages,/connect-src 'none'/);
  if(browser==='chromium')assert.equal(manifest.background.service_worker,'background.js');
  else {assert.equal(manifest.background.service_worker,undefined);assert.deepEqual(manifest.background.scripts,['background.js']);}
 }
 assert.throws(()=>proofManifest('unknown'));
});
