import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {runInNewContext} from 'node:vm';

const config={releaseId:'0123456789abcdef',files:Object.fromEntries(['release.json','detector.onnx','recognizer.onnx','bank.json','bank.identity-groups.json','catalog.json','card-details.json'].map(n=>[`assets/${n}`,{bytes:2,sha256:'0'.repeat(64)}]))};
const compiled=await build({entryPoints:['src/offscreen.ts'],bundle:true,write:false,format:'iife',platform:'browser',define:{'import.meta.url':JSON.stringify('chrome-extension://owned/offscreen.js')},plugins:[{
  name:'local-config',setup(b){b.onResolve({filter:/runtime-config\.js$/},()=>({path:'config',namespace:'fixture'}));b.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:`export const runtimeConfig=${JSON.stringify(config)}; export const runtimeFormats={modern:runtimeConfig,standard:{...runtimeConfig,assetRoot:"assets/standard",files:Object.fromEntries(Object.entries(runtimeConfig.files).map(([path,pin])=>[path.replace("assets/","assets/standard/"),pin]))}};`,loader:'js'}));},
}]});
const drain=async()=>{for(let i=0;i<5;i++)await new Promise(resolve=>setImmediate(resolve));};
const card={id:'card:0',name:'Owned fixture',manaCost:'',typeLine:'Land',oracleText:'',artist:'',imageUrl:null,pageUrl:null};
function fixture({decode}={}){
  let listener,ended,now=1000,stamp=0,closed=0,clones=0,stops=0;
  const workers=[];
  class Frame {constructor(bitmap){this.displayWidth=bitmap?.width??1000;this.displayHeight=bitmap?.height??700;}timestamp=++stamp;close(){if(!this.closed){this.closed=true;closed++;}}clone(){return new Frame();}}
  class Worker {
    messages=[];terminated=false;
    constructor(){workers.push(this);}
    postMessage(m){this.messages.push(m);if(m.type==='initialize')queueMicrotask(()=>this.emit({phase:'ready',releaseId:config.releaseId,detector:'wasm',recognizer:'wasm',references:1}));if(m.type==='dispose')queueMicrotask(()=>this.emit({type:'disposed'}));}
    emit(data){this.onmessage?.({data});}
    terminate(){this.terminated=true;}
  }
  const track={clone(){clones++;return {stop(){stops++;}};},stop(){},applyConstraints:async()=>{},set onended(fn){ended=fn;}};
  const media={getTracks:()=>[track],getVideoTracks:()=>[track],getAudioTracks:()=>[]};
  const video={videoWidth:1000,videoHeight:700,play:async()=>{},pause(){},srcObject:null};
  const context={Worker,VideoFrame:Frame,URL,Blob,atob,Date:{now:()=>now},createImageBitmap:decode??(async()=>({width:640,height:360,close(){}})),queueMicrotask,AbortController,setTimeout,clearTimeout,performance:{now:()=>now},
    document:{querySelector:()=>video},navigator:{mediaDevices:{getUserMedia:async()=>media}},
    chrome:{runtime:{id:'owned',getURL:p=>'chrome-extension://owned/'+p,onMessage:{addListener:fn=>listener=fn},sendMessage:async()=>{}}},
    MediaStreamTrackProcessor:class {readable={getReader:()=>({read:async()=>({value:new Frame(),done:false}),cancel:async()=>{}})};},
  };
  runInNewContext(compiled.outputFiles[0].text,context);
  const send=data=>new Promise(resolve=>listener({target:'offscreen',...data},{id:'owned',url:'chrome-extension://owned/background.js'},resolve));
  const start=async(session='a')=>{await send({type:'start',tabId:1,streamId:'local',session,documentId:'doc',viewport:{width:1000,height:700}});await drain();};
  const pointer=async(session='a')=>{await send({type:'pointer',session,documentId:'doc',sequence:1,geometryGeneration:0,sample:{x:100,y:100,left:0,top:0,width:640,height:360,videoWidth:640,videoHeight:360,viewportWidth:1000,viewportHeight:700}});await drain();return workers.at(-1).messages.findLast(m=>m.type==='analyze');};
  return {send,start,pointer,workers,ended:()=>ended(),advance:ms=>{now+=ms;},counts:()=>({closed,clones,stops,created:stamp}),video};
}

for(const interrupt of ['stop','pause','geometry','end'])test(`in-flight recognition cannot survive ${interrupt}`,async()=>{
  const f=fixture();await f.start();const request=await f.pointer();assert.ok(request);
  const old=f.workers[0];
  if(interrupt==='end')f.ended();
  else if(interrupt==='geometry')await f.send({type:'geometry',session:'a',documentId:'doc',geometryGeneration:1,viewport:{width:1000,height:700}});
  else await f.send({type:interrupt});
  old.emit({type:'analysis',id:request.id,prediction:{kind:'match',card},boxes:[[0.1,0.1,0.2,0.3]]});await drain();
  assert.equal((await f.send({type:'recognition-status'})).recognition.kind,'idle');
  await f.send({type:'stop'});await drain();assert.equal(old.terminated,true);
  const {clones,stops,created,closed}=f.counts();assert.equal(clones,stops);assert.equal(closed,created);assert.equal(f.video.srcObject,null);
});

test('a restarted session ignores old worker replies and accepts only its own fresh result',async()=>{
  const f=fixture();await f.start();const oldRequest=await f.pointer();const old=f.workers[0];
  await f.send({type:'stop'});await f.start('b');const request=await f.pointer('b');
  old.emit({type:'analysis',id:oldRequest.id,prediction:{kind:'match',card},boxes:[[0.1,0.1,0.2,0.3]]});await drain();
  assert.notEqual((await f.send({type:'recognition-status'})).recognition.kind,'match');
  f.workers[1].emit({type:'analysis',id:request.id,prediction:{kind:'match',card},boxes:[[0.1,0.1,0.2,0.3]]});await drain();
  assert.equal((await f.send({type:'recognition-status'})).recognition.kind,'match');
  f.advance(2001);assert.equal((await f.send({type:'recognition-status'})).recognition.kind,'idle');
  await f.send({type:'stop'});
});

test('a result which consumes its entire age budget is never displayed',async()=>{
  const f=fixture();await f.start();const request=await f.pointer();f.advance(2001);
  f.workers[0].emit({type:'analysis',id:request.id,prediction:{kind:'match',card},boxes:[[0.1,0.1,0.2,0.3]]});await drain();
  assert.equal((await f.send({type:'recognition-status'})).recognition.kind,'idle');await f.send({type:'stop'});
});

test('manual recognition pause rejects old work, survives tab pause/resume and resets on Stop',async()=>{
  const f=fixture();await f.start();const request=await f.pointer();
  assert.equal(await f.send({type:'recognition-control',session:'wrong',paused:true}),null);
  assert.equal((await f.send({type:'recognition-status'})).recognitionPaused,false);
  await f.send({type:'recognition-control',session:'a',paused:true});
  f.workers[0].emit({type:'analysis',id:request.id,prediction:{kind:'match',card},boxes:[[0.1,0.1,0.2,0.3]]});await drain();
  assert.equal((await f.send({type:'recognition-status'})).recognition.kind,'idle');
  await f.send({type:'pause'});await f.send({type:'resume'});
  assert.equal((await f.send({type:'recognition-status'})).recognitionPaused,true);
  await f.send({type:'recognition-control',session:'a',paused:false});
  assert.equal((await f.send({type:'recognition-status'})).recognitionPaused,false);
  await f.send({type:'stop'});assert.equal((await f.send({type:'recognition-status'})).recognitionPaused,false);
});

test('an idempotent resume request does not discard an in-flight current result',async()=>{
  const f=fixture();await f.start();const request=await f.pointer();
  await f.send({type:'recognition-control',session:'a',paused:false});
  f.workers[0].emit({type:'analysis',id:request.id,prediction:{kind:'match',card},boxes:[[0.1,0.1,0.2,0.3]]});await drain();
  assert.equal((await f.send({type:'recognition-status'})).recognition.kind,'match');await f.send({type:'stop'});
});

const directSample={x:100,y:100,left:0,top:0,width:640,height:360,videoWidth:640,videoHeight:360,viewportWidth:1000,viewportHeight:700};
const header=Buffer.alloc(33);Buffer.from([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]).copy(header);header.writeUInt32BE(640,16);header.writeUInt32BE(360,20);
const directFrame={source:'video',png:'data:image/png;base64,'+header.toString('base64'),width:640,height:360,videoTime:12,capturedAt:1000};
const directPointer={type:'pointer',source:'video',session:'a',documentId:'doc',sequence:1,geometryGeneration:0,sample:directSample};
const deliver=(f,changes={})=>f.send({type:'video-frame',session:'a',documentId:'doc',sequence:1,geometryGeneration:0,sample:directSample,frame:directFrame,...changes});
test('direct video uses the same worker with full-source ROI and source coordinates',async()=>{
  const f=fixture();await f.start();assert.equal((await f.send(directPointer)).requestFrame,true);
  assert.equal(f.workers[0].messages.some(m=>m.type==='analyze'),false);
  const pending=deliver(f);await drain();const request=f.workers[0].messages.find(m=>m.type==='analyze');
  assert.ok(request);assert.deepEqual(JSON.parse(JSON.stringify(request.roi)),{left:0,top:0,width:640,height:360});
  assert.deepEqual(JSON.parse(JSON.stringify(request.point)),{x:100,y:100});
  f.workers[0].emit({type:'analysis',id:request.id,prediction:{kind:'match',card},boxes:[[0.1,0.1,0.2,0.3]]});await pending;
  assert.equal((await f.send({type:'status'})).source,'video');
  assert.equal((await f.send({type:'recognition-status'})).recognition.kind,'match');
  assert.equal((await f.send({...directPointer,sequence:2})).requestFrame,false);
  f.advance(500);assert.equal((await f.send({...directPointer,sequence:3})).requestFrame,true);
  await f.send({type:'stop'});const {closed,created}=f.counts();assert.equal(closed,created);
});
for(const interrupt of ['stop','pause','geometry','pointer','recognition-pause'])test(`direct decode cannot publish after ${interrupt}`,async()=>{
  let release,bitmapClosed=0;const f=fixture({decode:()=>new Promise(resolve=>release=()=>resolve({width:640,height:360,close(){bitmapClosed++;}}))});
  await f.start();await f.send(directPointer);const pending=deliver(f);await drain();
  if(interrupt==='pointer')await f.send({...directPointer,sequence:2,sample:null});
  else if(interrupt==='recognition-pause')await f.send({type:'recognition-control',session:'a',paused:true});
  else if(interrupt==='geometry')await f.send({type:'geometry',session:'a',documentId:'doc',geometryGeneration:1,viewport:{width:1000,height:700}});
  else await f.send({type:interrupt});
  release();await pending;
  assert.equal(f.workers[0].messages.some(m=>m.type==='analyze'),false);assert.equal(bitmapClosed,1);
  assert.equal((await f.send({type:'recognition-status'})).recognition.kind,'idle');await f.send({type:'stop'});
});
test('direct decoding checks actual dimensions and clears timed-out processing',async()=>{
  const wrong=fixture({decode:async()=>({width:641,height:360,close(){}})});await wrong.start();await wrong.send(directPointer);await deliver(wrong);
  assert.equal(wrong.workers[0].messages.some(m=>m.type==='analyze'),false);
  assert.equal((await wrong.send({type:'recognition-status'})).recognition.kind,'failed');await wrong.send({type:'stop'});
  let release;const slow=fixture({decode:()=>new Promise(resolve=>release=()=>resolve({width:640,height:360,close(){}}))});
  await slow.start();await slow.send(directPointer);const pending=deliver(slow);await drain();slow.advance(2001);assert.equal((await slow.send({type:'recognition-status'})).recognition.kind,'idle');release();await pending;
  assert.equal(slow.workers[0].messages.some(m=>m.type==='analyze'),false);
  assert.equal((await slow.send({type:'recognition-status'})).recognition.kind,'idle');await slow.send({type:'stop'});
});
test('only current bound direct frames run; unreadable sources use tab fallback',async()=>{
  const f=fixture();await f.start();await f.send(directPointer);
  for(const changes of [{session:'old'},{documentId:'old'},{sequence:2},{geometryGeneration:1},{frame:{...directFrame,capturedAt:0}}]){
    if(changes.frame)f.advance(1100);
    await deliver(f,changes);
  }
  assert.equal(f.workers[0].messages.some(m=>m.type==='analyze'),false);
  const pending=deliver(f,{frame:null});await drain();const request=f.workers[0].messages.find(m=>m.type==='analyze');assert.ok(request);
  f.workers[0].emit({type:'analysis',id:request.id,prediction:{kind:'match',card},boxes:[[0.1,0.1,0.2,0.3]]});await pending;
  assert.equal((await f.send({type:'status'})).source,'tab');await f.send({type:'stop'});
});

test('starting the next frame cannot extend the previous card freshness',async()=>{
  const f=fixture();await f.start();await f.send(directPointer);let pending=deliver(f);await drain();
  let request=f.workers[0].messages.findLast(m=>m.type==='analyze');
  f.workers[0].emit({type:'analysis',id:request.id,prediction:{kind:'match',card},boxes:[[0.1,0.1,0.2,0.3]]});await pending;
  f.advance(1500);await f.send({...directPointer,sequence:2});pending=deliver(f,{sequence:2,frame:{...directFrame,capturedAt:2500}});await drain();
  assert.equal((await f.send({type:'recognition-status'})).validForMs,500);
  f.advance(501);assert.equal((await f.send({type:'recognition-status'})).recognition.kind,'idle');
  request=f.workers[0].messages.findLast(m=>m.type==='analyze');
  f.workers[0].emit({type:'analysis',id:request.id,prediction:{kind:'match',card},boxes:[[0.1,0.1,0.2,0.3]]});await pending;
  assert.equal((await f.send({type:'recognition-status'})).recognition.kind,'match');await f.send({type:'stop'});
});

test('fresh direct outlines include Unknown faces and expire or clear with controls/geometry',async()=>{
  const f=fixture();await f.start();await f.send(directPointer);const pending=deliver(f);await drain();
  const request=f.workers[0].messages.findLast(m=>m.type==='analyze');
  f.workers[0].emit({type:'analysis',id:request.id,prediction:{kind:'unknown',card:null},boxes:[[.1,.1,.2,.3]]});await pending;
  const packet=await f.send({type:'outline-status'});assert.equal(packet.session,'a');assert.equal(packet.boxes.length,1);assert.equal(packet.expiresAt,3000);
  await f.send({type:'recognition-control',session:'a',paused:true});assert.equal(await f.send({type:'outline-status'}),null);
  await f.send({type:'recognition-control',session:'a',paused:false});await f.send({type:'outline-control',session:'a',enabled:false});
  assert.equal((await f.send({type:'status'})).outlinesEnabled,false);assert.equal(await f.send({type:'outline-status'}),null);
  await f.send({type:'stop'});
});
test('source loss after exposing outlines cannot analyze tab pixels or resume without reactivation',async()=>{
  const f=fixture();await f.start();await f.send(directPointer);const pending=deliver(f);await drain();
  const request=f.workers[0].messages.findLast(m=>m.type==='analyze');
  f.workers[0].emit({type:'analysis',id:request.id,prediction:{kind:'match',card},boxes:[[.1,.1,.2,.3]]});await pending;
  assert.ok(await f.send({type:'outline-status'}));f.advance(500);await f.send({...directPointer,sequence:2});
  const before=f.workers[0].messages.filter(m=>m.type==='analyze').length;
  await deliver(f,{sequence:2,frame:null});const state=await f.send({type:'status'});
  assert.equal(state.outlineFault,true);assert.equal(state.outlinesEnabled,false);
  assert.equal((await f.send({type:'recognition-status'})).recognitionPaused,true);
  assert.equal(await f.send({type:'recognition-control',session:'a',paused:false}),null);
  await f.send({...directPointer,source:'tab',sequence:3});assert.equal(f.workers[0].messages.filter(m=>m.type==='analyze').length,before);
  assert.equal(await f.send({type:'outline-status'}),null);
  await f.send({type:'stop'});await f.start('b');assert.equal((await f.send({type:'status'})).outlineFault,false);await f.send({type:'stop'});
});

test('format selection binds worker initialization and Stop prevents a previous pool leaking into restart',async()=>{
 const f=fixture();
 const start={type:'start',tabId:1,streamId:'local',session:'a',documentId:'doc',viewport:{width:1000,height:700}};
 await f.send({...start,format:'standard'});await drain();
 assert.equal(f.workers[0].messages[0].config.assetRoot,'assets/standard');
 assert.equal(Object.keys(f.workers[0].messages[0].config.files).every(path=>path.startsWith('assets/standard/')),true);
 await f.send({type:'stop'});await drain();
 assert.equal(f.workers[0].terminated,true);
 await f.start('b');
 assert.equal(f.workers[1].messages[0].config.assetRoot,undefined);
 await f.send({type:'stop'});
 const unavailable=await f.send({...start,format:'pioneer'});
 assert.match(unavailable.error,/format unavailable/);
 assert.equal(f.video.srcObject,null);
 assert.equal(f.workers.length,2);
});
test('a paused video keeps its answer without analysing the same frame again, and only while heartbeats arrive',async()=>{
  const f=fixture();await f.start();
  const sample={x:100,y:100,left:0,top:0,width:640,height:360,videoWidth:640,videoHeight:360,viewportWidth:1000,viewportHeight:700,videoTime:12.5};
  const point=async(sequence,extra={},s=sample)=>{await f.send({type:'pointer',session:'a',documentId:'doc',sequence,geometryGeneration:0,sample:s,...extra});await drain();};
  const analyses=()=>f.workers[0].messages.filter(m=>m.type==='analyze').length;
  await point(1,{still:true});assert.equal(analyses(),1);
  f.workers[0].emit({type:'analysis',id:f.workers[0].messages.findLast(m=>m.type==='analyze').id,prediction:{kind:'match',card},boxes:[]});await drain();
  for(let sequence=2;sequence<6;sequence++){f.advance(1000);await point(sequence,{still:true});}
  assert.equal(analyses(),1,'the paused frame is read once');
  assert.equal((await f.send({type:'recognition-status'})).recognition.kind,'match','four seconds later the answer is still shown');
  f.advance(1000);await point(6);
  assert.equal(analyses(),2,'a playing video is analysed again');
  f.workers[0].emit({type:'analysis',id:f.workers[0].messages.findLast(m=>m.type==='analyze').id,prediction:{kind:'match',card},boxes:[]});await drain();
  f.advance(1000);await point(7,{still:true},{...sample,videoTime:13});
  assert.equal(analyses(),3,'a different paused frame is analysed again');
  f.workers[0].emit({type:'analysis',id:f.workers[0].messages.findLast(m=>m.type==='analyze').id,prediction:{kind:'match',card},boxes:[]});await drain();
  f.advance(2001);assert.equal((await f.send({type:'recognition-status'})).recognition.kind,'idle','without heartbeats the answer still expires');
  await f.send({type:'stop'});
});
