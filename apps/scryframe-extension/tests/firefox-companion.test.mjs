import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {runInNewContext} from 'node:vm';
import {webcrypto} from 'node:crypto';
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const files=['release.json','detector.onnx','recognizer.onnx','bank.json','bank.identity-groups.json','catalog.json','card-details.json'];
const config={releaseId:'0123456789abcdef',files:Object.fromEntries(files.map(name=>[`assets/${name}`,{bytes:2,sha256:'0'.repeat(64)}]))};
const bundle=await build({entryPoints:['src/offscreen.ts'],bundle:true,write:false,format:'iife',platform:'browser',define:{__SCRYFRAME_FIREFOX__:'true','import.meta.url':'"moz-extension://owned/offscreen.js"'},plugins:[{
 name:'private-fixture',setup(b){b.onResolve({filter:/runtime-config\.js$/},()=>({path:'config',namespace:'fixture'}));b.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:'export const runtimeConfig=globalThis.fixtureConfig;export const runtimeFormats={modern:runtimeConfig};',loader:'js'}));},
}]});
function fixture(connect){
 let listener,portListener,nextId=0;const workers=[],replies=new Map();
 const port={onMessage:{addListener:fn=>portListener=fn},onDisconnect:{addListener(){}},postMessage:m=>{if(m.id)replies.get(m.id)?.(m.result);},disconnect(){}};
 class Worker{
  terminated=false;pending=null;
  constructor(){workers.push(this);}
  postMessage(m){
   if(m.type==='initialize')queueMicrotask(()=>this.onmessage({data:{phase:'ready',releaseId:config.releaseId,detector:'wasm',recognizer:'wasm',references:2}}));
   if(m.type==='analyze')this.pending=m;
   if(m.type==='dispose')queueMicrotask(()=>this.onmessage({data:{type:'disposed'}}));
  }
  terminate(){this.terminated=true;}
 }
 const context={fixtureConfig:config,Worker,URL,crypto:webcrypto,performance,AbortController,setTimeout,clearTimeout,queueMicrotask,atob,Uint8Array,DataView,Blob,
  navigator:{mediaDevices:{getUserMedia:()=>assert.fail('Firefox must not use Chromium capture')}},
  document:{querySelector:()=>({srcObject:null,pause(){}})},
  createImageBitmap:async blob=>{const view=new DataView(await blob.arrayBuffer());return {width:view.getUint32(16),height:view.getUint32(20),close(){}};},
  VideoFrame:class{constructor(bitmap){this.displayWidth=bitmap.width;this.displayHeight=bitmap.height;}close(){}},
  chrome:{runtime:{id:'owned',getURL:p=>'moz-extension://owned/'+p,onMessage:{addListener:fn=>listener=fn},connect:connect??(()=>port)},windows:{getCurrent:async()=>({id:1})}},
 };
 runInNewContext(bundle.outputFiles[0].text,context);
 const sender={id:'owned',url:'moz-extension://owned/background.html'};
 function send(m){return new Promise(resolve=>{const id=++nextId;replies.set(id,resolve);portListener({id,message:{target:'offscreen',...m}});});}
 return {send,workers,listener,sender};
}
const binding={session:'session-1',documentId:'doc-1'};
const sample={x:200,y:150,left:0,top:0,width:640,height:360,videoWidth:640,videoHeight:360,viewportWidth:1000,viewportHeight:700};
function frame(width=640,height=360,source='video'){const b=Buffer.alloc(33);b.set([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]);b.writeUInt32BE(width,16);b.writeUInt32BE(height,20);return {source,png:'data:image/png;base64,'+b.toString('base64'),width,height,videoTime:1,capturedAt:Date.now()};}
test('Firefox direct companion preserves binding, Stop, source failure and truthful zero-track state',async()=>{
 const h=fixture();assert.equal(h.listener,undefined,'Firefox must not listen for broadcast capture messages');
 const start=()=>h.send({type:'start',...binding,tabId:1,streamId:'direct-video',viewport:{width:1000,height:700}});
 const state=await start();await tick();assert.equal(state.phase,'ready');assert.equal(state.source,'video');assert.equal(state.videoTracks,0);
 const point=await h.send({type:'pointer',...binding,geometryGeneration:0,sequence:1,sample,source:'video'});assert.equal(point.requestFrame,true);assert.equal(point.point.videoX,200);
 const pending=h.send({type:'video-frame',...binding,geometryGeneration:0,sequence:1,sample,frame:frame()});await tick();assert.ok(h.workers[0].pending);
 const stop=await h.send({type:'stop'});await pending;assert.equal(stop.phase,'stopped');assert.equal(h.workers[0].terminated,true);
 h.workers[0].onmessage?.({data:{type:'analysis',id:1,prediction:{kind:'unknown',card:null},boxes:[]}});
 assert.equal((await h.send({type:'recognition-status'})).recognition.kind,'idle');
 await start();await tick();await h.send({type:'pointer',...binding,geometryGeneration:0,sequence:1,sample,source:'video'});
 await h.send({type:'video-frame',...binding,geometryGeneration:0,sequence:1,sample,frame:null});
 const failed=await h.send({type:'status'});assert.equal(failed.outlineFault,true);assert.equal((await h.send({type:'recognition-status'})).recognitionPaused,true);
 await h.send({type:'stop'});
});

const backgroundCode=await build({entryPoints:['src/background.ts'],bundle:true,write:false,format:'iife',platform:'browser',define:{__SCRYFRAME_FIREFOX__:'true'},plugins:[{
 name:'private-fixture',setup(b){b.onResolve({filter:/runtime-config\.js$/},()=>({path:'config',namespace:'fixture'}));b.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:'export const runtimeConfig=globalThis.fixtureConfig;export const runtimeFormats={modern:runtimeConfig};',loader:'js'}));},
}]});
async function backgroundFixture({closeDuringBinding=false}={}){
 let connect,incoming,activate,corruptStatus=false;const titles=[],packets=[],ports=[];
 const tab={id:1,windowId:1,url:'https://video.invalid/'};
 const event=()=>({addListener(){}});
 function pair(name,windowId){
  let dead=false;const messages=[[],[]],disconnects=[[],[]];
  const peers=[0,1].map(i=>({name,sender:{id:'owned',url:'moz-extension://owned/panel.html'},
   onMessage:{addListener:fn=>messages[i].push(fn)},onDisconnect:{addListener:fn=>disconnects[i].push(fn)},
   postMessage(value){
    if(dead)throw Error('disconnected');
    if(i===0 && corruptStatus && value.message?.type==='status'){corruptStatus=false;queueMicrotask(()=>messages[0].forEach(fn=>fn({id:value.id,result:null})));return;}
    queueMicrotask(()=>{if(!dead)messages[1-i].forEach(fn=>fn(value));});
   },disconnect(){if(dead)return;dead=true;for(const handlers of disconnects)for(const fn of handlers)fn();},
  }));
  connect(peers[0]);if(name==='scryframe-preview')peers[1].postMessage({windowId});ports.push({name,port:peers[1]});return peers[1];
 }
 const context={fixtureConfig:config,crypto:webcrypto,performance,AbortController,setTimeout,clearTimeout,console,
  chrome:{runtime:{id:'owned',getURL:p=>'moz-extension://owned/'+p,onConnect:{addListener:fn=>connect=fn},onMessage:{addListener:fn=>incoming=fn},sendMessage:()=>assert.fail('No broadcast capture')},
   tabs:{query:async()=>[tab],get:async()=>tab,onActivated:{addListener:fn=>activate=fn},onRemoved:event(),onUpdated:event(),sendMessage:async(id,m)=>{packets.push(m);return {cleared:true};}},
   scripting:{executeScript:async options=>{if(options.files && closeDuringBinding)ports.find(p=>p.name==='scryframe-runtime').port.disconnect();return [{documentId:'doc',result:{width:1000,height:700}}];}},
   action:{onClicked:event(),setBadgeText:async()=>{},setTitle:async value=>titles.push(value.title)},
  },
 };
 runInNewContext(backgroundCode.outputFiles[0].text,context);
 pair('scryframe-preview',1);const companion=fixture(()=>pair('scryframe-runtime',1));
 for(let i=0;i<10;i++)await tick();
 async function message(value,panel=false){let answer;incoming({target:'background',...value},{id:'owned',url:`moz-extension://owned/${panel?'panel':'popup'}.html`},v=>{answer=v;});for(let i=0;i<30;i++)await tick();return answer;}
 async function start(){const ticket=await message({type:'popup-prepare'});return message({type:'popup-start',nonce:ticket.nonce,format:'modern'});}
 return {message,start,workers:companion.workers,titles,packets,activate:async tabId=>{activate({tabId});for(let i=0;i<30;i++)await tick();},disconnect:()=>ports.find(p=>p.name==='scryframe-runtime').port.disconnect(),corrupt(){corruptStatus=true;}};
}
test('Firefox tab switching pauses then resumes the same runtime and keeps Stop usable',async()=>{
 const h=await backgroundFixture();assert.equal((await h.start()).ok,true);
 const before=await h.message({type:'panel-read'},true);
 await h.activate(2);assert.equal((await h.message({type:'panel-read'},true)).phase,'paused');
 await h.activate(1);const resumed=await h.message({type:'panel-read'},true);
 assert.equal(resumed.phase,'ready');assert.equal(resumed.session,before.session);assert.equal(h.workers.length,1);assert.equal(h.workers[0].terminated,false);
 assert.ok(h.packets.some(m=>m.type==='refresh-pointer'));
 assert.equal((await h.message({type:'panel-stop',session:resumed.session},true)).phase,'stopped');assert.equal(h.workers[0].terminated,true);
});
test('Firefox background stops actual companion after invalid status and owner-port-only disconnect',async()=>{
 for(const failure of ['status','port','early']){
  const h=await backgroundFixture({closeDuringBinding:failure==='early'});
  const started=await h.start();assert.equal(started.ok,failure!=='early');assert.equal(h.workers.length,1);
  if(failure==='status'){const state=await h.message({type:'panel-read'},true);h.corrupt();await h.message({type:'panel-stop',session:state.session},true);}
  if(failure==='port')h.disconnect();
  for(let i=0;i<30;i++)await tick();
  assert.equal(h.workers[0].terminated,true,failure);
  assert.ok(h.packets.some(m=>m.type==='stop-pointer'),failure+' releases content binding');
  assert.equal((await h.message({type:'panel-read'},true)).phase,'stopped');
 }
});

test('Firefox tab fallback crops only the video region and never publishes outlines',async()=>{
 const h=fixture();await h.send({type:'start',...binding,tabId:1,streamId:'direct-video',viewport:{width:1000,height:700}});await tick();
 const point=await h.send({type:'pointer',...binding,geometryGeneration:0,sequence:1,sample,source:'tab'});assert.equal(point.requestFrame,true);
 const pending=h.send({type:'video-frame',...binding,geometryGeneration:0,sequence:1,sample,frame:frame(1000,700,'tab')});await tick();
 const worker=h.workers[0],m=worker.pending;assert.ok(m);
 assert.deepEqual(JSON.parse(JSON.stringify(m.roi)),{left:0,top:0,width:640,height:360});
 worker.onmessage({data:{type:'analysis',id:m.id,prediction:{kind:'unknown',card:null},boxes:[]}});await pending;
 const state=await h.send({type:'status'});assert.equal(state.source,'tab');assert.equal(state.outlinesEnabled,false);
 assert.equal(await h.send({type:'outline-status'}),null);await h.send({type:'stop'});
});
