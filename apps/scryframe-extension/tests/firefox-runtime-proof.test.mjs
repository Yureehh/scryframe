import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {webcrypto} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {buildSync} from 'esbuild';
const code=buildSync({entryPoints:[fileURLToPath(new URL('../proofs/firefox-runtime/background.ts',import.meta.url))],bundle:true,format:'cjs',write:false}).outputFiles[0].text;
const fixture='http://127.0.0.1:8128/';
const side={id:'proof',url:'moz-extension://proof/sidebar.html'};
function harness({waitPointer=false}={}){
 const listeners={},workers=[],calls=[],timers=new Map();let opened=0,nextTimer=0,finish,finishPointer;
 const injection=new Promise(resolve=>{finish=resolve;}),pointer=new Promise(resolve=>{finishPointer=resolve;});
 class Worker{
  messages=[];terminated=false;
  constructor(){workers.push(this);}
  postMessage(message){this.messages.push(message);}
  terminate(){this.terminated=true;}
  emit(value){this.onmessage?.({data:value});}
 }
 const event=name=>({addListener:fn=>{listeners[name]=fn;}});
 runInNewContext(code,{
  chrome:{runtime:{id:'proof',getURL:p=>`moz-extension://proof/${p}`,onMessage:event('message')},
   action:{onClicked:event('action')},tabs:{onRemoved:event('removed'),onUpdated:event('updated')},
   scripting:{executeScript:async options=>{calls.push(options);return calls.length===1?[{documentId:'doc'}]:options.func.name==='probePointer'?(waitPointer?pointer:[{result:{x:.5,y:.5,pixelX:160,pixelY:90}}]):injection;}}},
  browser:{sidebarAction:{open:async()=>{opened++;}}},Worker,crypto:webcrypto,
  setTimeout:fn=>{const id=++nextTimer;timers.set(id,fn);return id;},clearTimeout:id=>timers.delete(id),
  atob,Uint8Array,DataView,
 });
 const status=()=>{let value;listeners.message({type:'status'},side,r=>{value=r;});return value;};
 const stop=()=>listeners.message({type:'stop'},side,()=>{});
 return {listeners,workers,calls,timers,finish,finishPointer,status,stop,opened:()=>opened};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function frame(token,sequence=1){
 const bytes=Buffer.alloc(33);bytes.set([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]);
 bytes.writeUInt32BE(320,16);bytes.writeUInt32BE(180,20);
 return {type:'proof-frame',token,sequence,png:'data:image/png;base64,'+bytes.toString('base64')};
}
const sender={id:'proof',url:fixture,tab:{id:3},documentId:'doc',frameId:0};
async function start(h){h.listeners.action({id:3,url:fixture});await tick();return h.workers[0];}
test('Firefox proof creates no capture or worker outside its owned fixture',async()=>{
 const h=harness();h.listeners.action({id:3,url:'https://example.invalid/'});await tick();
 assert.equal(h.opened(),0);assert.equal(h.workers.length,0);assert.equal(h.status().phase,'idle');
});
test('only the exact sidebar can stop the proof; Stop during initialization terminates the worker',async()=>{
 const h=harness(),worker=await start(h);
 h.listeners.message({type:'stop'},{...side,tab:{id:3}},()=>{});
 h.listeners.message({type:'stop'},{...side,url:'moz-extension://proof/other.html'},()=>{});
 h.listeners.message({type:'stop',extra:true},side,()=>{});
 assert.equal(worker.terminated,false);assert.equal(h.status().phase,'starting');
 h.stop();worker.emit({ready:true});await tick();
 assert.equal(worker.terminated,true);assert.equal(h.status().phase,'stopped');assert.equal(h.timers.size,0);
 assert.equal(h.calls.length,1);
});
test('authenticated frames reach the worker once in order and completion frees it',async()=>{
 const h=harness(),worker=await start(h);worker.emit({ready:true});await tick();
 const token=h.calls[2].args[0];
 assert.equal(h.listeners.message(frame(token),{...sender,documentId:'stale'},()=>assert.fail()),undefined);
 let first,second;
 assert.equal(h.listeners.message(frame(token),sender,r=>{first=r;}),true);
 assert.equal(h.listeners.message(frame(token,2),sender,()=>assert.fail()),undefined);
 worker.emit({hash:'a'.repeat(64),tensorVerified:true});await tick();
 assert.equal(first.accepted,true);assert.equal(first.samePixels,false);
 h.listeners.message(frame(token,2),sender,r=>{second=r;});
 worker.emit({hash:'a'.repeat(64),tensorVerified:true});await tick();
 assert.equal(second.samePixels,true);assert.equal(h.status().frames,2);
 h.finish([{result:{sameSourcePixelsThroughExtensionWorker:true,crossOriginPixelReadBlocked:true}}]);await tick();
 assert.equal(h.status().phase,'complete');assert.equal(h.status().workerTerminated,true);
 assert.equal(worker.terminated,true);assert.equal(h.timers.size,0);
});
test('Stop while a frame is processing rejects the late result',async()=>{
 const h=harness(),worker=await start(h);worker.emit({ready:true});await tick();
 let result;h.listeners.message(frame(h.calls[2].args[0]),sender,r=>{result=r;});
 h.stop();worker.emit({hash:'a'.repeat(64),tensorVerified:true});await tick();
 assert.equal(result.accepted,false);assert.equal(h.status().phase,'stopped');assert.equal(worker.terminated,true);
});
test('navigation and bounded initialization failure never leave a live worker',async()=>{
 for(const mode of ['navigation','timeout','worker-error']){
  const h=harness(),worker=await start(h);
  if(mode==='navigation')h.listeners.updated(3,{status:'loading'});
  if(mode==='timeout')[...h.timers.values()][0]();
  if(mode==='worker-error')worker.onerror();
  await tick();worker.emit({ready:true});await tick();
  assert.equal(worker.terminated,true,mode);
  assert.equal(h.status().phase,mode==='navigation'?'stopped':'failed',mode);
 }
});
test('Firefox proof manifest keeps a self-only WASM runtime and no permanent hosts',()=>{
 const scratch=mkdtempSync(join(tmpdir(),'scryframe-firefox-runtime-')),output=join(scratch,'proof');
 try{
  const builder=fileURLToPath(new URL('../proofs/firefox-runtime/build.mjs',import.meta.url));
  const options={cwd:fileURLToPath(new URL('..',import.meta.url)),stdio:'pipe'};
  execFileSync(process.execPath,[builder,output],options);
  const original=readFileSync(join(output,'manifest.json'),'utf8'),manifest=JSON.parse(original);
  assert.deepEqual(manifest.permissions,['activeTab','scripting']);assert.equal(manifest.host_permissions,undefined);
  assert.equal(manifest.background.service_worker,undefined);assert.deepEqual(manifest.background.scripts,['background.js']);
  assert.equal(manifest.sidebar_action.default_panel,'sidebar.html');
  assert.match(manifest.content_security_policy.extension_pages,/worker-src 'self'/);
  assert.match(manifest.content_security_policy.extension_pages,/connect-src 'self'/);
  assert.equal(readFileSync(join(output,'double-float32.onnx')).length,130);
  assert.throws(()=>execFileSync(process.execPath,[builder,output],options));
  assert.equal(readFileSync(join(output,'manifest.json'),'utf8'),original);
 }finally{rmSync(scratch,{recursive:true,force:true});}
});


test('Stop while the native pointer proof waits prevents late input from starting frame processing',async()=>{
 const h=harness({waitPointer:true}),worker=await start(h);worker.emit({ready:true});await tick();
 assert.equal(h.status().phase,'awaiting-pointer');assert.equal(h.calls.length,2);
 h.stop();h.finishPointer([{result:{x:.5,y:.5,pixelX:160,pixelY:90}}]);await tick();
 assert.equal(h.status().phase,'stopped');assert.equal(worker.terminated,true);assert.equal(h.calls.length,2);
});


test('owned pointer probe ignores synthetic/outside points and releases listeners after a trusted point',async()=>{
 const pointerCode=buildSync({entryPoints:[fileURLToPath(new URL('../proofs/firefox-runtime/pointer.ts',import.meta.url))],bundle:true,format:'cjs',write:false}).outputFiles[0].text;
 const handlers=new Map(),timers=new Map(),pointerModule={exports:{}};
 const video={videoWidth:320,videoHeight:180,getBoundingClientRect:()=>({left:40,top:20,width:640,height:360}),addEventListener:(name,fn)=>handlers.set(name,fn),removeEventListener:name=>handlers.delete(name)};
 runInNewContext(pointerCode,{module:pointerModule,location:{href:fixture},document:{querySelector:()=>video},window:{addEventListener:(name,fn)=>handlers.set(name,fn),removeEventListener:name=>handlers.delete(name)},setTimeout:fn=>{timers.set(1,fn);return 1;},clearTimeout:id=>timers.delete(id)});
 const result=pointerModule.exports.probePointer();
 handlers.get('pointerdown')({isTrusted:false,clientX:360,clientY:200});assert.equal(handlers.has('pointerdown'),true);
 handlers.get('pointerdown')({isTrusted:true,clientX:0,clientY:0});assert.equal(handlers.has('pointerdown'),true);
 handlers.get('pointerdown')({isTrusted:true,clientX:360,clientY:200});
 assert.deepEqual(JSON.parse(JSON.stringify(await result)),{x:.5,y:.5,pixelX:160,pixelY:90});
 assert.equal(handlers.size,0);assert.equal(timers.size,0);
});
