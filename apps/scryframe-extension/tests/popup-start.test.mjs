import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {runInNewContext} from 'node:vm';
import {webcrypto} from 'node:crypto';
import {popupMessage,popupTicket,fromPopup} from '../dist/popup-protocol.js';
const names=['release.json','detector.onnx','recognizer.onnx','bank.json','bank.identity-groups.json','catalog.json','card-details.json'];
const runtimeFormats=Object.fromEntries(['modern','standard','pioneer','pauper','legacy','vintage','commander','historic','premodern','duel'].map(format=>[format,{releaseId:'0123456789abcdef',assetRoot:`assets/${format}`,files:Object.fromEntries(names.map(name=>[`assets/${format}/${name}`,{bytes:2,sha256:'0'.repeat(64)}]))}]));
const compiled=await build({entryPoints:['src/background.ts'],bundle:true,write:false,format:'iife',platform:'browser',plugins:[{
 name:'private-formats',setup(b){b.onResolve({filter:/runtime-config\.js$/},()=>({path:'config',namespace:'fixture'}));b.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:`export const runtimeFormats=globalThis.fixtureFormats; export const runtimeConfig=runtimeFormats.modern;`,loader:'js'}));},
}]});
const drain=async()=>{for(let i=0;i<12;i++)await new Promise(resolve=>setImmediate(resolve));};
function harness(registry=runtimeFormats,{panelVisible=true,panelWindow=1,panelPath="panel.html",contextWindow=panelWindow,emitOpening=true,captureFails=false}={}){
 let connected,incoming,activeListener,updateListener,panelClosed,panelOpened,present=false,now=1000,doc='document-1',hold=false,releaseStream;
 let tab={id:1,windowId:1,url:'http://127.0.0.1/owned'};
 let state={phase:'stopped',tabId:null,session:null,documentId:null,sequence:0,geometryGeneration:0,geometryReady:false,width:1000,height:700,ended:null,videoTracks:0,audioTracks:0};
 const starts=[],warnings=[];let captures=0;
 const event=()=>({addListener(){}});
 const chrome={runtime:{id:'owned',getURL:path=>`chrome-extension://owned/${path}`,ContextType:{OFFSCREEN_DOCUMENT:'offscreen',SIDE_PANEL:'side-panel'},getContexts:async filter=>filter.contextTypes.includes('side-panel')?(panelVisible?[{contextType:'side-panel',windowId:contextWindow,documentUrl:`chrome-extension://owned/${panelPath}`}]:[]):present?[{}]:[],onConnect:{addListener:fn=>connected=fn},onMessage:{addListener:fn=>incoming=fn},sendMessage:async m=>{
   if(m.type==='start'){starts.push(m);state={...state,phase:'ready',tabId:m.tabId,session:m.session,documentId:m.documentId,geometryReady:true,videoTracks:1};}
   if(m.type==='stop')state={...state,phase:'stopped',tabId:null,session:null,documentId:null,geometryReady:false,videoTracks:0};
   return {...state};
 }},tabs:{query:async()=>[{...tab}],get:async()=>({...tab}),sendMessage:async()=>null,onActivated:{addListener:fn=>activeListener=fn},onUpdated:{addListener:fn=>updateListener=fn},onRemoved:event()},
 scripting:{executeScript:async()=>[{documentId:doc,result:{width:1000,height:700}}]},
 action:{onClicked:event(),setBadgeText:async()=>{},setTitle:async()=>{}},
 sidePanel:{onOpened:{addListener:fn=>panelOpened=fn},onClosed:{addListener:fn=>panelClosed=fn}},offscreen:{Reason:{USER_MEDIA:'USER_MEDIA'},createDocument:async()=>{present=true;},closeDocument:async()=>{present=false;}},
 tabCapture:{getMediaStreamId:async()=>{captures++;if(captureFails)throw new Error('https://private.invalid/stream-token');if(hold)return await new Promise(resolve=>releaseStream=()=>{hold=false;resolve('stream');});return 'stream';}}};
 const context={fixtureFormats:registry,chrome,crypto:webcrypto,performance,AbortController,setTimeout,clearTimeout,console:{...console,warn:(...args)=>warnings.push(args)},Date:class extends Date{static now(){return now;}}};
 runInNewContext(compiled.outputFiles[0].text,context);
 if(panelVisible && emitOpening)panelOpened?.({path:panelPath,windowId:panelWindow});
 const sender={id:'owned',url:'chrome-extension://owned/popup.html'};
 const message=async(value,from=sender)=>{let answer;incoming(value,from,result=>{answer=result;});await drain();return answer;};
 const connectPanel=(windowId,{sender={id:'owned',url:'chrome-extension://owned/panel.html'},name='scryframe-preview',packet={windowId}}={})=>{
  let onMessage,onDisconnect,disconnected=false;
  const port={name,sender,onMessage:{addListener:fn=>onMessage=fn},onDisconnect:{addListener:fn=>onDisconnect=fn},disconnect(){if(disconnected)return;disconnected=true;onDisconnect?.();}};
  connected?.(port);if(!disconnected)onMessage?.(packet);
  return {disconnect:()=>port.disconnect(),get disconnected(){return disconnected;}};
 };
 return {message,warnings,connectPanel,get present(){return present;},request:value=>new Promise(resolve=>incoming(value,sender,resolve)),openPanel(){panelVisible=true;panelOpened?.({path:panelPath,windowId:panelWindow});},starts,get captures(){return captures;},switchTab(id){tab={...tab,id};activeListener({tabId:id});},navigate(){doc='document-2';updateListener(tab.id,{status:'loading'});},expire(){now+=60001;},setDoc(value){doc=value;},holdCapture(){hold=true;},releaseCapture(){releaseStream();},closePanel(windowId=1){panelClosed({path:'panel.html',windowId,tabId:1});}};
}
test('popup preparation captures nothing; chosen format starts once in the bound document',async()=>{
 const h=harness();await drain();
 const ticket=await h.message({target:'background',type:'popup-prepare'});
 assert.equal(popupTicket(ticket),true);assert.equal(h.captures,0);
 assert.deepEqual(Array.from(ticket.formats),['modern','standard','pioneer','pauper','legacy','vintage','commander','historic','premodern','duel']);
 assert.equal((await h.message({target:'background',type:'popup-start',nonce:ticket.nonce,format:'standard'})).ok,true);
 assert.equal(h.captures,1);assert.equal(h.starts[0].format,'standard');assert.equal(h.starts[0].documentId,'document-1');
 assert.equal((await h.message({target:'background',type:'popup-start',nonce:ticket.nonce,format:'standard'})).ok,false);
 assert.equal(h.captures,1);
});
test('changed tab, navigation, changed document and expired ticket cannot start capture',async()=>{
 for(const change of [h=>h.switchTab(2),h=>h.navigate(),h=>h.setDoc('changed-without-event'),h=>h.expire()]){
  const h=harness();await drain();const ticket=await h.message({target:'background',type:'popup-prepare'});
  change(h);await drain();
  const result=await h.message({target:'background',type:'popup-start',nonce:ticket.nonce,format:'pioneer'});
  assert.equal(result.ok,false);assert.equal(h.captures,0);
 }
});
test('page senders and malformed or unsupported format messages have no authority',async()=>{
 const h=harness();await drain();
 assert.equal(await h.message({target:'background',type:'popup-prepare'},{id:'owned',tab:{id:1},url:'http://127.0.0.1/'}),undefined);
 assert.equal(h.captures,0);
 for(const value of [null,[],{target:'background',type:'popup-prepare',extra:true},{target:'background',type:'popup-start',nonce:'0'.repeat(36),format:'unknown'},{target:'background',type:'popup-start',nonce:'0'.repeat(36),format:'modern',tabId:5}])assert.equal(popupMessage(value),false);
 globalThis.chrome={runtime:{id:'owned',getURL:path=>`chrome-extension://owned/${path}`}};
 assert.equal(fromPopup({id:'other',url:'chrome-extension://owned/popup.html'}),false);
 const valid={nonce:'0'.repeat(36),tabId:1,windowId:1,documentId:'document-1',expires:60000,formats:['modern']};
 assert.equal(popupTicket(valid),true);
 for(const invalid of [{formats:['modern','modern']},{windowId:-1},{documentId:''},{documentId:'x'.repeat(129)},{expires:Infinity},{expires:0},{extra:true}])assert.equal(popupTicket({...valid,...invalid}),false);
});


test('a named format cannot borrow another pool or silently use Modern',async()=>{
 const h=harness({modern:runtimeFormats.modern,standard:runtimeFormats.pioneer});await drain();
 const ticket=await h.message({target:'background',type:'popup-prepare'});
 assert.deepEqual(Array.from(ticket.formats),['modern']);
 const result=await h.message({target:'background',type:'popup-start',nonce:ticket.nonce,format:'standard'});
 assert.equal(result.ok,false);assert.equal(h.captures,0);
});


test('closing the panel during startup cancels queued popup starts rather than resurrecting capture',async()=>{
 const h=harness();await drain();
 const first=await h.message({target:'background',type:'popup-prepare'});
 h.holdCapture();
 await h.message({target:'background',type:'popup-start',nonce:first.nonce,format:'modern'});
 assert.equal(h.captures,1);
 const second=await h.message({target:'background',type:'popup-prepare'});
 await h.message({target:'background',type:'popup-start',nonce:second.nonce,format:'standard'});
 h.closePanel();h.releaseCapture();await drain();await drain();
 assert.equal(h.captures,1);assert.equal(h.starts.length,0);
});


for(const options of [{panelVisible:false},{panelWindow:2},{panelPath:'popup.html'}])test(`capture waits for the exact preview context: ${JSON.stringify(options)}`,async()=>{
 const h=harness(runtimeFormats,options);await drain();const ticket=await h.message({target:'background',type:'popup-prepare'});
 const result=await h.request({target:'background',type:'popup-start',nonce:ticket.nonce,format:'standard'});
 assert.equal(result.ok,false);assert.equal(h.captures,0);
});

test('a late preview can start, but closing its window cancels before any capture',async()=>{
 for(const closeWindow of [null,1,2]){
  const h=harness(runtimeFormats,{panelVisible:false});await drain();const ticket=await h.message({target:'background',type:'popup-prepare'});
  const result=h.request({target:'background',type:'popup-start',nonce:ticket.nonce,format:'standard'});await drain();
  assert.equal(h.captures,0);if(closeWindow!==null)h.closePanel(closeWindow);h.openPanel();
  assert.equal((await result).ok,closeWindow!==1);assert.equal(h.captures,closeWindow===1?0:1);
 }
});


test('a windowless side-panel context requires the browser opening event for the target window',async()=>{
 for(const panelWindow of [1,2]){
  const h=harness(runtimeFormats,{panelWindow,contextWindow:-1});await drain();
  const ticket=await h.message({target:'background',type:'popup-prepare'});
  const result=await h.request({target:'background',type:'popup-start',nonce:ticket.nonce,format:'standard'});
  assert.equal(result.ok,panelWindow===1);assert.equal(h.captures,panelWindow===1?1:0);
 }
});


test('a windowless preview without a browser opening event has no capture authority',async()=>{
 const h=harness(runtimeFormats,{contextWindow:-1,emitOpening:false});await drain();
 const ticket=await h.message({target:'background',type:'popup-prepare'});
 const result=await h.request({target:'background',type:'popup-start',nonce:ticket.nonce,format:'modern'});
 assert.equal(result.ok,false);assert.equal(h.captures,0);
});


test('a missing authorized preview leaves a fixed diagnostic without browsing data',async()=>{
 const h=harness(runtimeFormats,{panelVisible:false});await drain();
 const ticket=await h.message({target:'background',type:'popup-prepare'});
 const result=await h.request({target:'background',type:'popup-start',nonce:ticket.nonce,format:'modern'});
 assert.equal(result.ok,false);assert.equal(h.captures,0);
 assert.deepEqual(h.warnings,[['Scryframe start failed: authorized preview unavailable']]);
});


test('capture startup errors log their stage without copying the browser error',async()=>{
 const h=harness(runtimeFormats,{captureFails:true});await drain();
 const ticket=await h.message({target:'background',type:'popup-prepare'});
 const result=await h.request({target:'background',type:'popup-start',nonce:ticket.nonce,format:'modern'});
 assert.equal(result.ok,false);assert.equal(h.captures,1);assert.equal(h.starts.length,0);
 assert.deepEqual(h.warnings,[['Scryframe start failed: capture initialization']]);
});


test('Pauper starts only with its complete pinned runtime configuration',async()=>{
 const h=harness();await drain();const ticket=await h.message({target:'background',type:'popup-prepare'});
 assert.equal((await h.message({target:'background',type:'popup-start',nonce:ticket.nonce,format:'pauper'})).ok,true);
 assert.equal(h.starts[0].format,'pauper');
 const missing=harness({modern:runtimeFormats.modern});await drain();const only=await missing.message({target:'background',type:'popup-prepare'});
 assert.deepEqual(Array.from(only.formats),['modern']);
 assert.equal((await missing.message({target:'background',type:'popup-start',nonce:only.nonce,format:'pauper'})).ok,false);
 assert.equal(missing.captures,0);
});


test('Edge windowless panel starts only with its authenticated window-bound live port',async()=>{
 for(const windowId of [1,2]){
  const h=harness(runtimeFormats,{contextWindow:-1,emitOpening:false});await drain();
  const port=h.connectPanel(windowId);
  const ticket=await h.message({target:'background',type:'popup-prepare'});
  const result=await h.request({target:'background',type:'popup-start',nonce:ticket.nonce,format:'modern'});
  assert.equal(result.ok,windowId===1);assert.equal(h.captures,windowId===1?1:0);
  port.disconnect();await drain();assert.equal(h.present,false);
 }
});
test('untrusted ports and malformed window attestations cannot authorize capture',async()=>{
 const h=harness(runtimeFormats,{contextWindow:-1,emitOpening:false});await drain();
 for(const options of [
  {sender:{id:'owned',tab:{id:1},url:'chrome-extension://owned/panel.html'}},
  {sender:{id:'other',url:'chrome-extension://owned/panel.html'}},
  {sender:{id:'owned',url:'chrome-extension://owned/popup.html'}},
  {name:'unrelated'},{packet:{windowId:-1}},{packet:{windowId:1,extra:true}},
  {packet:{windowId:NaN}},{packet:{windowId:1.5}},
 ])assert.equal(h.connectPanel(1,options).disconnected,true);
 const ticket=await h.message({target:'background',type:'popup-prepare'});
 assert.equal((await h.request({target:'background',type:'popup-start',nonce:ticket.nonce,format:'modern'})).ok,false);
 assert.equal(h.captures,0);
});
test('port alone without a real side-panel context never authorizes capture',async()=>{
 const h=harness(runtimeFormats,{panelVisible:false,emitOpening:false});await drain();const port=h.connectPanel(1);
 const ticket=await h.message({target:'background',type:'popup-prepare'});
 assert.equal((await h.request({target:'background',type:'popup-start',nonce:ticket.nonce,format:'modern'})).ok,false);
 assert.equal(h.captures,0);port.disconnect();await drain();
});
test('Edge panel disconnect during media startup cancels before a late start can publish Ready',async()=>{
 const h=harness(runtimeFormats,{contextWindow:-1,emitOpening:false});await drain();const port=h.connectPanel(1);
 const ticket=await h.message({target:'background',type:'popup-prepare'});h.holdCapture();
 const result=h.request({target:'background',type:'popup-start',nonce:ticket.nonce,format:'modern'});await drain();
 assert.equal(h.captures,1);port.disconnect();h.releaseCapture();
 assert.equal((await result).ok,false);await drain();assert.equal(h.present,false);assert.equal(h.starts.length,0);
});


test('a duplicate panel port cannot replace or disconnect the active capture owner',async()=>{
 const h=harness(runtimeFormats,{contextWindow:-1,emitOpening:false});await drain();const owner=h.connectPanel(1);
 const ticket=await h.message({target:'background',type:'popup-prepare'});
 assert.equal((await h.request({target:'background',type:'popup-start',nonce:ticket.nonce,format:'modern'})).ok,true);
 const duplicate=h.connectPanel(1);assert.equal(duplicate.disconnected,true);await drain();assert.equal(h.present,true);
 owner.disconnect();await drain();assert.equal(h.present,false);
});
test('a running session is reported to the popup and popup Stop ends it',async()=>{
 const h=harness();await drain();
 const ticket=await h.message({target:'background',type:'popup-prepare'});
 assert.equal(ticket.running,undefined);
 assert.equal((await h.message({target:'background',type:'popup-start',nonce:ticket.nonce,format:'standard'})).ok,true);
 const again=await h.message({target:'background',type:'popup-prepare'});
 assert.equal(popupTicket(again),true);assert.equal(again.running,true);
 assert.equal((await h.message({target:'background',type:'popup-stop'})).ok,true);
 assert.equal(h.present,false);
 assert.equal((await h.message({target:'background',type:'popup-prepare'})).running,undefined);
 assert.equal((await h.message({target:'background',type:'popup-start',nonce:again.nonce,format:'standard'})).ok,false,'Stop also spends the prepared ticket');
});
