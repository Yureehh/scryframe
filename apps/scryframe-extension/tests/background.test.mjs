import {test} from 'node:test';
import assert from 'node:assert/strict';
let click, removed, updated, incoming, activated, panelClosed;
let present = false;
let state = {tabId:null, session:null,documentId:null,sequence:0,ended:null,phase:'stopped',videoTracks:0,audioTracks:0,width:1000,height:700,geometryReady:false,geometryGeneration:0};
const badges = new Map(), titles = new Map(), pointerStops = [];
const forwarded = [];
let captures = 0;
const recognitionControls=[];
const hoverResets=[];
let delayPointerStatus = false;
let holdNextStatus = false;
let releaseStatus;
globalThis.chrome = {
  runtime:{id:'owned',ContextType:{OFFSCREEN_DOCUMENT:'OFFSCREEN_DOCUMENT'},
    getContexts:async () => present ? [{}] : [], getURL:path => `chrome-extension://owned/${path}`,
    onConnect:{addListener:()=>{}},onMessage:{addListener:fn => incoming = fn},
    sendMessage:async m => {
      if(m.type==='recognition-control'){recognitionControls.push(m);return m.paused;}
      if (m.type === 'recognition-status') return {recognition:{kind:'idle',card:null},validForMs:0,recognitionPaused:false};
      if (m.type === 'runtime-status') return {phase:'disabled',releaseId:null,detector:null,recognizer:null,references:0};
      if (m.type === 'status') {
        const snapshot = {...state};
        if (holdNextStatus) { holdNextStatus = false; return await new Promise(resolve => releaseStatus = () => resolve(snapshot)); }
        return snapshot;
      }
      if (m.type === 'start') { state = {...state,tabId:m.tabId,phase:'ready',geometryReady:true,geometryGeneration:0,videoTracks:1,sequence:0,ended:null,session:m.session,documentId:m.documentId}; return {...state}; }
      if (m.type === 'pause' || m.type === 'resume') { state.phase = m.type === 'pause' ? 'paused' : 'ready'; state.geometryReady = false; return {...state}; }
      if (m.type === 'stop') { state = {...state,tabId:null,phase:'stopped',videoTracks:0,session:null,documentId:null,geometryReady:false,sequence:0,geometryGeneration:0}; return {...state}; }
      if (m.type === 'pointer') { forwarded.push(m); state.sequence = m.sequence; holdNextStatus = delayPointerStatus; return {point:null,session:m.session,documentId:m.documentId,sequence:m.sequence,frameGeneration:12,geometryGeneration:m.geometryGeneration}; }
      if (m.type === 'geometry') { state.geometryGeneration = m.geometryGeneration; state.geometryReady = true; return {ready:true,geometryGeneration:m.geometryGeneration}; }
    }},
  offscreen:{Reason:{USER_MEDIA:'USER_MEDIA'}, createDocument:async () => {present = true;}, closeDocument:async () => {present = false;}},
  sidePanel:{open:async()=>{},onClosed:{addListener:fn=>panelClosed=fn}},
  tabCapture:{getMediaStreamId:async () => {captures++; return 'token';}},
  scripting:{executeScript:async () => [{documentId:'document-1',result:{width:1000,height:700}}]},
  action:{onClicked:{addListener:fn => click = fn},setBadgeText:async m => badges.set(m.tabId,m.text),setTitle:async m => titles.set(m.tabId,m.title)},
  tabs:{get:async id=>({id,windowId:1}),query:async () => [{id:1}],onActivated:{addListener:fn => activated = fn},onRemoved:{addListener:fn => removed = fn},onUpdated:{addListener:fn => updated = fn},sendMessage:async (id,m,options) => { if (m.type === 'stop-pointer') pointerStops.push(id);if(m.type==='reset-hover')hoverResets.push({id,message:m,options}); }},
};
await import('../dist/background.js');
async function drain() { for (let i = 0; i < 30; i++) await new Promise(resolve => setImmediate(resolve)); }
const tab = {id:1,windowId:1,url:'http://127.0.0.1:8765/'};
test('action starts selected tab and repeat action stops pointer and capture', async () => {
  click(tab); await drain();
  assert.equal(badges.get(1),'ON'); assert.equal(state.tabId,1); assert.equal(captures,1);
  click(tab); await drain();
  assert.equal(present,false); assert.equal(badges.get(1),''); assert.equal(pointerStops.at(-1),1);
});
test('restricted page fails visibly without requesting a capture', async () => {
  const before = captures;
  for(const url of ['chrome://settings/','brave://settings/','about:blank','file:///fixture.html']){
    click({id:2,url}); await drain();
    assert.equal(badges.get(2),''); assert.match(titles.get(2),/Not available on this page.*video tab/);
    assert.equal(captures,before); assert.equal(present,false);
  }
});
test('stream ending clears the old tab badge and pointer listener', async () => {
  click(tab); await drain();
  state = {...state,phase:'stopped',tabId:null,videoTracks:0,geometryReady:false,session:null,documentId:null,ended:{tabId:1,session:state.session}};
  incoming({target:'background',type:'ended',tabId:1,session:state.ended.session},{id:'owned',url:'chrome-extension://owned/offscreen.html'});
  await drain();
  assert.equal(present,false); assert.equal(badges.get(1),''); assert.equal(pointerStops.at(-1),1);
});
test('stale ended and content-context control messages cannot stop a newer session', async () => {
  click(tab); await drain();
  incoming({target:'background',type:'ended',tabId:9,session:'old-session'},{id:'owned',url:'chrome-extension://owned/offscreen.html'});
  incoming({target:'background',type:'ended',tabId:1,session:state.session},{id:'owned',tab:{id:1},frameId:0});
  incoming({target:'background',type:'start',tabId:2},{id:'owned',tab:{id:1},frameId:0});
  await drain(); assert.equal(present,true); assert.equal(state.tabId,1); assert.equal(badges.get(1),'ON');
});
// A real navigation replaces the top document; the background notices through its script probe.
async function navigateAway(event){const original=chrome.scripting.executeScript;chrome.scripting.executeScript=async()=>[{documentId:'document-2',result:0}];try{event();await drain();}finally{chrome.scripting.executeScript=original;}}
test('unrelated navigation does not stop capture; a new document in the selected tab does', async () => {
  updated(999,{status:'loading'}); await drain(); assert.equal(present,true);
  updated(1,{status:'loading'}); await drain(); assert.equal(present,true,'history.pushState keeps the document, so the session survives');
  updated(1,{status:'complete'}); await drain(); assert.equal(present,true);
  await navigateAway(()=>updated(1,{status:'loading'})); assert.equal(present,false); assert.equal(badges.get(1),'');
});
test('tab closure stops its capture', async () => {
  click(tab); await drain(); removed(1); await drain(); assert.equal(present,false); assert.equal(badges.get(1),'');
});
test('an in-player sample that cannot map reports geometry failure, not outside video', async () => {
  click(tab); await drain();
  incoming({target:'background',type:'pointer',geometryGeneration:0,session:state.session,sequence:1,sample:{x:300,y:250,viewportWidth:1000,viewportHeight:700,left:100,top:100,width:640,height:360,videoWidth:640,videoHeight:360}}, {id:'owned',tab:{id:1},documentId:'document-1',url:tab.url,frameId:0});
  await drain();
  assert.match(titles.get(1),/waiting for the video/);
  click(tab); await drain();
});
test('rejects a hover from an old document or capture session before forwarding it', async () => {
  click(tab); await drain();
  const before = forwarded.length;
  incoming({target:'background',type:'pointer',geometryGeneration:0,session:state.session,sequence:1,sample:null},{id:'owned',tab:{id:1},documentId:'old-document',url:tab.url,frameId:0});
  incoming({target:'background',type:'pointer',geometryGeneration:0,session:'old-session',sequence:1,sample:null},{id:'owned',tab:{id:1},documentId:'document-1',url:tab.url,frameId:0});
  await drain(); assert.equal(forwarded.length,before);
  click(tab); await drain();
});
test('a delayed ready snapshot cannot overwrite the stopped action title', async () => {
  click(tab); await drain();
  delayPointerStatus = true;
  incoming({target:'background',type:'pointer',geometryGeneration:0,session:state.session,sequence:1,sample:null},{id:'owned',tab:{id:1},documentId:'document-1',url:tab.url,frameId:0});
  await drain();
  assert.equal(typeof releaseStatus,'function');
  click(tab); await drain();
  assert.equal(present,false);
  assert.match(titles.get(1),/stopped/);
  releaseStatus(); await drain();
  assert.match(titles.get(1),/stopped/);
  delayPointerStatus = false;
});
test('a delayed hover cannot overwrite the stream-ended action title', async () => {
  click(tab); await drain();
  delayPointerStatus = true;
  incoming({target:'background',type:'pointer',geometryGeneration:0,session:state.session,sequence:1,sample:null},{id:'owned',tab:{id:1},documentId:'document-1',url:tab.url,frameId:0});
  await drain();
  state = {...state,phase:'stopped',tabId:null,videoTracks:0,geometryReady:false,session:null,documentId:null,ended:{tabId:1,session:state.session}};
  incoming({target:'background',type:'ended',tabId:1,session:state.ended.session},{id:'owned',url:'chrome-extension://owned/offscreen.html'});
  await drain();
  assert.equal(present,false);
  assert.match(titles.get(1),/stream ended/);
  releaseStatus(); await drain();
  assert.match(titles.get(1),/stream ended/);
  delayPointerStatus = false;
});
test('authorizes geometry updates and acknowledges matching fresh geometry', async () => {
  click(tab); await drain();
  let result;
  incoming({target:'background',type:'geometry',session:state.session,geometryGeneration:1,viewport:{width:1200,height:800}}, {id:'owned',tab:{id:1},documentId:'document-1',url:tab.url,frameId:0}, value => result = value);
  await drain();
  assert.equal(result.ready,true);
  assert.equal(state.geometryGeneration,1);
  assert.match(titles.get(1),/move over a card/);
  click(tab); await drain();
});

test('stop cancels a pending start without waiting for its media reply', async () => {
  const original = chrome.runtime.sendMessage;
  let release;
  chrome.runtime.sendMessage = async m => m.type === 'start' ? new Promise(resolve => release = () => resolve({...state,phase:'ready'})) : original(m);
  click(tab); await drain();
  assert.equal(typeof release,'function');
  click(tab); await drain();
  assert.equal(present,false);
  assert.match(titles.get(1),/stopped|cancelled/);
  release(); await drain();
  assert.equal(present,false);
  assert.notEqual(badges.get(1),'ON');
  chrome.runtime.sendMessage = original;
});

test('inactive capture pauses hover and returning tab requests fresh geometry', async () => {
  click(tab); await drain();
  activated({tabId:2}); await drain();
  assert.equal(state.phase,'paused');
  assert.match(titles.get(1),/inactive.*remains live/);
  const before = forwarded.length;
  incoming({target:'background',type:'pointer',geometryGeneration:0,session:state.session,sequence:1,sample:null},{id:'owned',tab:{id:1},url:tab.url,documentId:'document-1',frameId:0});
  await drain(); assert.equal(forwarded.length,before);
  activated({tabId:1}); await drain();
  assert.equal(state.phase,'ready');
  assert.match(titles.get(1),/resumed/);
  click(tab); await drain();
});
test('worker wake reconciles surviving offscreen capture without requesting a new stream', async () => {
  click(tab); await drain();
  const before = captures;
  await import('../dist/background.js?wake-proof'); await drain();
  assert.equal(captures,before);
  assert.equal(state.phase,'ready');
  assert.match(titles.get(1),/resumed/);
  click(tab); await drain();
});
test('malformed and wrong-role pointers never reach the capture context', async () => {
  click(tab); await drain();
  const before = forwarded.length;
  const message = {target:'background',type:'pointer',geometryGeneration:0,session:state.session,sequence:1,sample:null};
  const sender = {id:'owned',tab:{id:1},url:tab.url,documentId:'document-1',frameId:0};
  incoming({...message,sequence:NaN},sender);
  incoming({...message,streamId:'unexpected'},sender);
  incoming(message,{...sender,frameId:1});
  incoming(message,{...sender,id:'other'});
  await drain(); assert.equal(forwarded.length,before);
  click(tab); await drain();
});

test('startup timeout closes the capture context and reports failure', async () => {
  const original = chrome.runtime.sendMessage;
  const originalTimer = globalThis.setTimeout;
  chrome.runtime.sendMessage = async m => m.type === 'start' ? new Promise(() => {}) : original(m);
  globalThis.setTimeout = (fn, delay, ...args) => originalTimer(fn, delay === 15000 ? 0 : delay, ...args);
  try {
    click(tab);
    await new Promise(resolve => originalTimer(resolve,20)); await drain();
    assert.equal(present,false);
    assert.equal(badges.get(1),'!');
    assert.match(titles.get(1),/timed out/);
  } finally { chrome.runtime.sendMessage = original; globalThis.setTimeout = originalTimer; }
});
test('switching target cancels old startup and late completion cannot stop the replacement', async () => {
  const original = chrome.runtime.sendMessage;
  let release;
  let first = true;
  chrome.runtime.sendMessage = async m => {
    if (m.type === 'start' && first) { first = false; return new Promise(resolve => release = () => resolve({error:'old capture cancelled'})); }
    return original(m);
  };
  try {
    click(tab); await drain();
    click({id:2,url:tab.url}); await drain();
    assert.equal(state.tabId,2); assert.equal(badges.get(2),'ON');
    release(); await drain();
    assert.equal(state.tabId,2); assert.equal(present,true);
    click({id:2,url:tab.url}); await drain(); assert.equal(present,false);
  } finally { chrome.runtime.sendMessage = original; }
});

test('a delayed initial geometry snapshot cannot overwrite stopped status', async () => {
  click(tab); await drain();
  holdNextStatus = true;
  incoming({target:'background',type:'geometry',session:state.session,geometryGeneration:1,viewport:{width:1200,height:800}}, {id:'owned',tab:{id:1},documentId:'document-1',url:tab.url,frameId:0}, () => {});
  await drain();
  click(tab); await drain();
  assert.equal(present,false);
  releaseStatus(); await drain();
  assert.match(titles.get(1),/stopped/);
});
test('failed stop messaging still closes the offscreen context and clears active UI', async () => {
  click(tab); await drain();
  const original = chrome.runtime.sendMessage;
  chrome.runtime.sendMessage = async m => { if (m.type === 'stop') throw new Error('context disconnected'); return original(m); };
  try {
    await navigateAway(()=>updated(1,{status:'loading'}));
    assert.equal(present,false);
    assert.equal(badges.get(1),'');
    assert.match(titles.get(1),/stopped/);
  } finally { chrome.runtime.sendMessage = original; }
});

test('cancelled startup cannot claim stopped when context closure fails', async () => {
  const originalSend = chrome.runtime.sendMessage, originalClose = chrome.offscreen.closeDocument;
  let release;
  chrome.runtime.sendMessage = async m => {
    if (m.type === 'start') { const result = await originalSend(m); return new Promise(resolve => release = () => resolve(result)); }
    if (m.type === 'stop') throw new Error('stop disconnected');
    return originalSend(m);
  };
  chrome.offscreen.closeDocument = async () => { throw new Error('close failed'); };
  try {
    click(tab); await drain(); click(tab); await drain();
    assert.equal(present,true);
    assert.equal(badges.get(1),'!');
    assert.match(titles.get(1),/could not confirm capture stopped/);
    release(); await drain();
    assert.equal(badges.get(1),'!');
  } finally {
    chrome.runtime.sendMessage = originalSend; chrome.offscreen.closeDocument = originalClose;
    click(tab); await drain();
  }
});

test('iframe and unavailable pointer states explain the top-frame limitation', async () => {
  click(tab); await drain();
  let sequence = 0;
  for (const [reason,title,notice] of [['embedded',/embedded from another site/,'embedded'],['unsupported',/player isn’t supported/,'unsupported'],['unavailable',/move over the video/,undefined]]) {
    incoming({target:'background',type:'pointer',session:state.session,sequence:++sequence,geometryGeneration:0,sample:null,reason}, {id:'owned',tab:{id:1},url:tab.url,documentId:'document-1',frameId:0});
    await drain(); assert.match(titles.get(1),title);
    let panel;incoming({target:'background',type:'panel-read'},{id:'owned',url:'chrome-extension://owned/panel.html'},value=>panel=value);
    await drain(); assert.equal(panel.notice,notice,'the panel is told why the video cannot be read');
  }
  click(tab); await drain();
});


test('panel gets only bounded state; webpage cannot read state or invoke stop',async()=>{
  click(tab);await drain();
  const panel={id:'owned',url:'chrome-extension://owned/panel.html'};
  let response;
  incoming({target:'background',type:'panel-read'},panel,value=>response=value);
  await drain();
  assert.deepEqual(Object.keys(response).sort(),['geometryReady','height','phase','session','width','runtime','recognition','recognitionPaused','validForMs','outlines'].sort());
  assert.equal(response.phase,'ready');
  const content={id:'owned',url:tab.url,tab:{id:1},frameId:0,documentId:'document-1'};
  let leaked=false;
  incoming({target:'background',type:'panel-read'},content,()=>leaked=true);
  incoming({target:'background',type:'panel-stop',session:state.session},content,()=>leaked=true);
  await drain();assert.equal(leaked,false);assert.equal(present,true);
  incoming({target:'background',type:'panel-stop',session:'old-session'},panel,value=>response=value);
  await drain();assert.equal(response,null);assert.equal(present,true);
  incoming({target:'background',type:'panel-stop',session:state.session},panel,value=>response=value);
  await drain();assert.equal(response.phase,'stopped');assert.equal(present,false);
});
test('preview API failure never starts capture and cannot prevent toolbar Stop',async()=>{
  const original=chrome.sidePanel.open;
  click(tab);await drain();assert.equal(present,true);
  chrome.sidePanel.open=async()=>{throw new Error('panel unavailable');};
  click(tab);await drain();assert.equal(present,false);assert.equal(badges.get(1),'');
  const before=captures;
  click(tab);await drain();assert.equal(present,false);assert.equal(captures,before);assert.match(titles.get(1),/Preview panel unavailable/);
  chrome.sidePanel.open=()=>{throw new Error('synchronous API failure');};
  click(tab);await drain();assert.equal(captures,before);assert.equal(present,false);
  chrome.sidePanel.open=original;
});

test('closing the companion panel stops capture only in its own window',async()=>{
  click(tab);await drain();assert.equal(present,true);
  panelClosed({windowId:2,path:'panel.html'});await drain();assert.equal(present,true);
  panelClosed({windowId:1,path:'panel.html'});await drain();assert.equal(present,false);assert.equal(badges.get(1),'');
});
test('native Chrome closes with a root-relative panel path',async()=>{
  click(tab);await drain();assert.equal(present,true);
  panelClosed({windowId:1,path:'/panel.html'});await drain();assert.equal(present,false);
});
test('a closed panel from another tab or resource cannot stop the current capture',async()=>{
  click(tab);await drain();assert.equal(present,true);
  panelClosed({windowId:1,tabId:2,path:'panel.html'});await drain();assert.equal(present,true);
  panelClosed({windowId:1,tabId:1,path:'other.html'});await drain();assert.equal(present,true);
  panelClosed({windowId:1,tabId:1,path:'panel.html'});await drain();assert.equal(present,false);
});
test('closing the panel cancels pending media startup without waiting for its reply',async()=>{
  const original=chrome.runtime.sendMessage;
  let release;
  chrome.runtime.sendMessage=async m=>{
    if(m.type==='start') {const result=await original(m);return new Promise(resolve=>release=()=>resolve(result));}
    return original(m);
  };
  try {
    click(tab);await drain();assert.equal(present,true);
    panelClosed({windowId:2,path:'panel.html'});await drain();assert.equal(present,true);
    panelClosed({windowId:1,path:'panel.html'});await drain();assert.equal(present,false);
    release();await drain();assert.equal(present,false);assert.equal(badges.get(1),'');
  } finally {chrome.runtime.sendMessage=original;release?.();await drain();}
});

test('only an exact panel with the current session can pause recognition',async()=>{
  click(tab);await drain();const before=recognitionControls.length;
  const panel={id:'owned',url:'chrome-extension://owned/panel.html'};
  const command={target:'background',type:'panel-pause',session:state.session,paused:true};
  incoming(command,{id:'owned',url:tab.url,tab:{id:1},frameId:0,documentId:'document-1'},()=>{throw new Error('Page control accepted');});
  incoming({...command,session:'old'},panel,()=>{});await drain();assert.equal(recognitionControls.length,before);
  incoming(command,panel,()=>{});await drain();assert.equal(recognitionControls.length,before+1);assert.equal(recognitionControls.at(-1).session,state.session);
  assert.deepEqual(hoverResets.at(-1),{id:1,message:{type:'reset-hover',session:state.session,paused:true},options:{documentId:'document-1'}});
  incoming({...command,paused:false},panel,()=>{});await drain();
  assert.equal(hoverResets.at(-1).message.paused,false);
  click(tab);await drain();
});

test('direct acquisition is document-bound, single-flight and rejects a late stopped frame',async()=>{
  const originalSend=chrome.runtime.sendMessage,originalScript=chrome.scripting.executeScript;
  let release,reads=0;const frames=[];
  chrome.runtime.sendMessage=async m=>{
    if(m.type==='pointer'){
      await originalSend(m);
      return {point:{videoX:100,videoY:100,captureX:100,captureY:100},session:m.session,documentId:m.documentId,sequence:m.sequence,frameGeneration:12,geometryGeneration:m.geometryGeneration,requestFrame:true};
    }
    if(m.type==='video-frame'){frames.push(m);return {source:'tab'};}
    return originalSend(m);
  };
  chrome.scripting.executeScript=async options=>{
    if(!options.args)return originalScript(options);
    reads++;assert.deepEqual(options.target,{tabId:1,documentIds:['document-1']});assert.equal(options.world,'ISOLATED');
    return await new Promise(resolve=>release=()=>resolve([{documentId:'document-1',result:null}]));
  };
  const sample={x:100,y:100,viewportWidth:1000,viewportHeight:700,left:0,top:0,width:640,height:360,videoWidth:640,videoHeight:360};
  const sender={id:'owned',tab:{id:1},url:tab.url,documentId:'document-1',frameId:0};
  try{
    click(tab);await drain();
    const pointer=sequence=>incoming({target:'background',type:'pointer',session:state.session,sequence,geometryGeneration:0,sample},sender);
    pointer(1);await drain();assert.equal(reads,1);
    pointer(2);await drain();assert.equal(reads,1);
    click(tab);await drain();release();await drain();assert.equal(frames.length,0);assert.equal(present,false);
  }finally{chrome.runtime.sendMessage=originalSend;chrome.scripting.executeScript=originalScript;release?.();}
});
test('unreadable direct source falls back and is not retried until geometry changes',async()=>{
  const originalSend=chrome.runtime.sendMessage,originalScript=chrome.scripting.executeScript;
  let reads=0;const frames=[];
  chrome.runtime.sendMessage=async m=>{
    if(m.type==='pointer'){
      await originalSend(m);
      return {point:{videoX:100,videoY:100,captureX:100,captureY:100},session:m.session,documentId:m.documentId,sequence:m.sequence,frameGeneration:12,geometryGeneration:m.geometryGeneration,requestFrame:m.source==='video'};
    }
    if(m.type==='video-frame'){frames.push(m);return {source:'tab'};}
    return originalSend(m);
  };
  chrome.scripting.executeScript=async options=>{if(!options.args)return originalScript(options);reads++;return [{documentId:'wrong-document',result:{}}];};
  const sample={x:100,y:100,viewportWidth:1000,viewportHeight:700,left:0,top:0,width:640,height:360,videoWidth:640,videoHeight:360};
  const sender={id:'owned',tab:{id:1},url:tab.url,documentId:'document-1',frameId:0};
  try{
    await new Promise(resolve=>setTimeout(resolve,510));
    click(tab);await drain();
    const pointer=sequence=>incoming({target:'background',type:'pointer',session:state.session,sequence,geometryGeneration:0,sample},sender);
    pointer(1);await drain();assert.equal(reads,1);assert.equal(frames.length,1);assert.equal(frames[0].frame,null);
    pointer(2);await drain();assert.equal(forwarded.at(-1).source,'tab');assert.equal(reads,1);
    click(tab);await drain();
  }finally{chrome.runtime.sendMessage=originalSend;chrome.scripting.executeScript=originalScript;}
});

test('published direct outlines bind the document; subsequent source loss pauses instead of tab fallback',async()=>{
  const originalSend=chrome.runtime.sendMessage,originalScript=chrome.scripting.executeScript,originalTabSend=chrome.tabs.sendMessage;
  const sent=[],frames=[];let fail=false;
  const sample={x:100,y:100,viewportWidth:1000,viewportHeight:700,left:0,top:0,width:640,height:360,videoWidth:640,videoHeight:360};
  const header=Buffer.alloc(33);Buffer.from([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]).copy(header);header.writeUInt32BE(640,16);header.writeUInt32BE(360,20);
  chrome.runtime.sendMessage=async m=>{
    if(m.type==='pointer'){
      await originalSend(m);return {point:{videoX:100,videoY:100,captureX:100,captureY:100},session:m.session,documentId:m.documentId,sequence:m.sequence,frameGeneration:12,geometryGeneration:m.geometryGeneration,requestFrame:true};
    }
    if(m.type==='video-frame'){frames.push(m);state.source='video';return {source:'video'};}
    if(m.type==='outline-status')return {session:state.session,sequence:state.sequence,geometryGeneration:state.geometryGeneration,sample,boxes:[[.1,.1,.2,.3]],expiresAt:Date.now()+1000};
    if(m.type==='outline-failure'){state.outlineFault=true;state.outlinesEnabled=false;sent.push(m);return {...state};}
    return originalSend(m);
  };
  chrome.scripting.executeScript=async options=>options.args?[{documentId:'document-1',result:fail?null:{source:'video',png:'data:image/png;base64,'+header.toString('base64'),width:640,height:360,videoTime:0,capturedAt:Date.now()}}]:originalScript(options);
  chrome.tabs.sendMessage=async(id,m,options)=>{sent.push({...m,options});return m.type==='clear-outlines'?{cleared:true}:originalTabSend(id,m,options);};
  const sender={id:'owned',tab:{id:1},url:tab.url,documentId:'document-1',frameId:0};
  try{
    await new Promise(resolve=>setTimeout(resolve,510));click(tab);await drain();state.outlinesEnabled=true;state.outlineFault=false;
    const pointer=sequence=>incoming({target:'background',type:'pointer',session:state.session,sequence,geometryGeneration:0,sample},sender);
    pointer(1);await drain();const draw=sent.find(m=>m.type==='draw-outlines');assert.ok(draw);assert.equal(draw.options.documentId,'document-1');assert.equal(frames.length,1);
    await new Promise(resolve=>setTimeout(resolve,510));fail=true;pointer(2);await drain();
    assert.equal(frames.length,1);assert.ok(sent.some(m=>m.type==='outline-failure'));assert.ok(sent.some(m=>m.type==='clear-outlines'));assert.equal(state.outlineFault,true);
    click(tab);await drain();
  }finally{chrome.runtime.sendMessage=originalSend;chrome.scripting.executeScript=originalScript;chrome.tabs.sendMessage=originalTabSend;}
});


test('unchanged pointer refresh cannot starve a direct acquisition already in flight',async()=>{
  const originalSend=chrome.runtime.sendMessage,originalScript=chrome.scripting.executeScript;
  let release,reads=0;const frames=[];
  chrome.runtime.sendMessage=async m=>{
    if(m.type==='pointer'){
      await originalSend(m);
      return {point:{videoX:100,videoY:100,captureX:100,captureY:100},session:m.session,documentId:m.documentId,sequence:m.sequence,frameGeneration:12,geometryGeneration:m.geometryGeneration,requestFrame:true};
    }
    if(m.type==='video-frame'){frames.push(m);return {source:'video'};}
    return originalSend(m);
  };
  const header=Buffer.alloc(33);Buffer.from([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]).copy(header);header.writeUInt32BE(640,16);header.writeUInt32BE(360,20);
  const frame={source:'video',png:'data:image/png;base64,'+header.toString('base64'),width:640,height:360,videoTime:12,capturedAt:Date.now()};
  chrome.scripting.executeScript=async options=>{
    if(!options.args)return originalScript(options);
    reads++;return new Promise(resolve=>release=()=>resolve([{documentId:'document-1',result:frame}]));
  };
  const sample={x:100,y:100,viewportWidth:1000,viewportHeight:700,left:0,top:0,width:640,height:360,videoWidth:640,videoHeight:360,videoTime:12};
  const sender={id:'owned',tab:{id:1},url:tab.url,documentId:'document-1',frameId:0};
  try{
    await new Promise(resolve=>setTimeout(resolve,510));click(tab);await drain();
    incoming({target:'background',type:'pointer',session:state.session,sequence:1,geometryGeneration:0,sample},sender);await drain();
    assert.equal(reads,1);
    incoming({target:'background',type:'pointer',session:state.session,sequence:2,geometryGeneration:0,sample:{...sample,videoTime:12.5}},sender);await drain();
    assert.equal(reads,1);
    release();await drain();
    assert.equal(frames.length,1);
    assert.equal(frames[0].sequence,1);assert.deepEqual(frames[0].sample,sample);
    await new Promise(resolve=>setTimeout(resolve,510));
    incoming({target:'background',type:'pointer',session:state.session,sequence:3,geometryGeneration:0,sample},sender);await drain();
    assert.equal(reads,2);
    incoming({target:'background',type:'pointer',session:state.session,sequence:4,geometryGeneration:0,sample:{...sample,x:200}},sender);await drain();
    release();await drain();assert.equal(frames.length,1);assert.equal(state.sequence,4);
  }finally{chrome.runtime.sendMessage=originalSend;chrome.scripting.executeScript=originalScript;release?.();click(tab);await drain();}
});
