import {fromPopup,popupMessage,formats,type Format} from './popup-protocol.js';
import {formatRuntime} from './format-runtime.js';
import {outlinePacket} from './outlines.js';
import {disabledRuntime,runtimeState} from "./runtime-protocol.js";
import {idlePrediction,recognitionStatus} from './recognition.js';
import {fromPanel, panelMessage, type PanelState} from "./panel-protocol.js";
import {isSample, isViewport} from "./geometry.js";
import {captureVideoSource,videoSourceFrame} from './video-source.js';
import {captureTabFrame} from './firefox-tab-source.js';
import {isFirefoxBuild,captureContextExists,createCaptureContext,closeCaptureContext,openPreview,captureMessage,registerCapturePort,capturePortReady} from './browser-platform.js';

import {captureStatus, contentMessage, endedMessage, fromContent, fromOffscreen, pointReply, geometryReply, type Status} from "./messages.js";
let captureRevision=0;
type PopupTarget={nonce:string;tabId:number;windowId:number;documentId:string;expires:number;revision:number};
let popupTarget:PopupTarget|null=null;
let pendingPopupTarget:PopupTarget|null=null;
const openPreviewWindows=new Map<number,number|undefined>();
const previewPorts=new Map<number,chrome.runtime.Port>();
let capturePreview:chrome.runtime.Port|null=null;
let queue = Promise.resolve();
let lifecycleGeneration = 0;
let directRequest:{pointerKey:string}|null=null;
let nextDirectAt=0;
let unavailableDirect='';
let outlineSession:string|null=null;
let lastCaptureState:Status|null=null;
let starting: {tabId:number; windowId:number|undefined; controller:AbortController} | null = null;
function awaitStart(message: Record<string, unknown>, signal: AbortSignal) {
  return new Promise<unknown>((resolve, reject) => {
    const finish = (error: Error | null, result?: unknown) => {
      clearTimeout(timer); signal.removeEventListener("abort", cancel);
      if (error) reject(error); else resolve(result);
    };
    const cancel = () => finish(new Error("Capture cancelled"));
    const timer = setTimeout(() => finish(new Error("Capture startup timed out")), 15000);
    signal.addEventListener("abort", cancel, {once:true});
    if (signal.aborted) { cancel(); return; }
    void offscreen(message).then(result => finish(null, result), () => finish(new Error("Capture context unavailable")));
  });
}
async function existing(): Promise<boolean> {
  return captureContextExists();
}
async function offscreen(message: Record<string, unknown>) {
  return await captureMessage({target:"offscreen", ...message});
}
async function readStatus(): Promise<Status> {
  const result: unknown = await offscreen({type:"status"});
  if (!captureStatus(result)) {
    await closeCaptureContext(true);
    throw new Error("Invalid capture state; capture closed");
  }
  lastCaptureState=result;
  return result;
}
async function clearOutlines(state:Status){
  if(state.tabId===null || !state.documentId || !state.session)return;
  const result:unknown=await chrome.tabs.sendMessage(state.tabId,{type:'clear-outlines',session:state.session},{documentId:state.documentId}).catch(()=>null);
  if(result && typeof result==='object' && (result as {cleared?:unknown}).cleared===true && outlineSession===state.session)outlineSession=null;
}
async function publishOutlines(state:Status){
  if(state.phase!=='ready' || state.source!=='video' || !state.outlinesEnabled || state.outlineFault || state.tabId===null || !state.documentId)return;
  const generation=lifecycleGeneration;
  const packet:unknown=await offscreen({type:'outline-status'});
  if(packet===null){await clearOutlines(state);return;}
  if(!outlinePacket(packet) || packet.session!==state.session || packet.geometryGeneration!==state.geometryGeneration || packet.expiresAt<=Date.now())return;
  const current=await readStatus();
  if(generation!==lifecycleGeneration || current.session!==packet.session || current.geometryGeneration!==packet.geometryGeneration || !current.outlinesEnabled || current.outlineFault)return;
  outlineSession=packet.session;
  await chrome.tabs.sendMessage(state.tabId,{type:'draw-outlines',packet},{documentId:state.documentId}).catch(()=>{});
}
async function sourceFailed(state:Status){
  await offscreen({type:'outline-failure',session:state.session});
  await clearOutlines(state);
}
async function badge(tabId: number, text: string, title: string) {
  lastTitle='';
  await Promise.all([chrome.action.setBadgeText({tabId, text}), chrome.action.setTitle({tabId, title:`Scryframe: ${title}`})]);
}
async function stop() {
  captureRevision++;
  lifecycleGeneration++;
  capturePreview=null;
  const present=await existing();
  if (!present && !lastCaptureState) return;
  let state: Status | null = lastCaptureState;
  let runtimeStopped=!present;
  try {
    if(present){
      try{state=await readStatus();}catch{/* Stop must not depend on a successful status read. */}
      const stopped=await offscreen({type:"stop"});
      runtimeStopped=captureStatus(stopped) && stopped.phase==='stopped';
    }
  } finally {
    if(state)await clearOutlines(state).catch(()=>{});
    let closed = false;
    try {
      await closeCaptureContext(!runtimeStopped).catch(async error => {
        if (await existing()) throw error;
      });
      closed = true;
    } finally {
      if (state?.tabId !== null && state?.tabId !== undefined) {
        await chrome.tabs.sendMessage(state.tabId, {type:"stop-pointer"}, {frameId:0}).catch(() => {});
        await badge(state.tabId, closed ? "" : "!", closed ? "stopped — click to start" : "could not confirm capture stopped").catch(() => {});
      }
      lastCaptureState=null;
    }
  }
}
async function toggle(tab: chrome.tabs.Tab,format?:Format,expectedDocument?:string,previewPort?:chrome.runtime.Port) {
  if (tab.id === undefined) return;
  const unavailablePage = !tab.url || !/^https?:\/\//.test(tab.url);
  const controller = new AbortController();
  starting = {tabId:tab.id, windowId:tab.windowId, controller};
  const check = () => { if (controller.signal.aborted) throw new Error("Capture cancelled"); };
  try {
    if (await existing()) {
      const current = await readStatus();
      await stop();
      if (current.tabId === tab.id && !format) return;
    }
    if(previewPort){
      if(tab.windowId===undefined || previewPorts.get(tab.windowId)!==previewPort)throw new Error('Preview disconnected');
      capturePreview=previewPort;
    }
    check();
    if (unavailablePage) throw new Error("Not available on this page. Open a video tab to use Scryframe.");
    await badge(tab.id, "…", "starting local video-only capture");
    const [measurement] = await chrome.scripting.executeScript({target:{tabId:tab.id, frameIds:[0]}, func:() => ({width:innerWidth, height:innerHeight})});
    check();
    const viewport: unknown = measurement?.result;
    if (!isViewport(viewport) || !measurement?.documentId) throw new Error("This viewport cannot be captured by the bounded capture proof");
    const documentId = measurement.documentId;
    if(expectedDocument && expectedDocument!==documentId)throw new Error("Capture target changed");
    const session = crypto.randomUUID();
    await createCaptureContext(tab.windowId);
    check();
    const streamId = isFirefoxBuild?'direct-video':await chrome.tabCapture.getMediaStreamId({targetTabId:tab.id});
    const result: unknown = await awaitStart({type:"start", streamId, tabId:tab.id, viewport, session, documentId,...(format?{format}:{})}, controller.signal);
    check();
    if (!captureStatus(result) || result.phase !== "ready" || result.session !== session || result.documentId !== documentId || result.tabId !== tab.id) {
      throw new Error("Capture did not become ready");
    }
    lastCaptureState=result;
    await chrome.scripting.executeScript({target:{tabId:tab.id, documentIds:[documentId]}, files:["content.js"]});
    check();
    await chrome.tabs.sendMessage(tab.id, {type:"bind-pointer", session}, {documentId});
    check();
    await badge(tab.id, "ON", `local capture ready (${result.width}×${result.height}; ${result.videoTracks} video, ${result.audioTracks} audio) — click again to stop`);
    return true;
  } catch (error) {
    if (!unavailablePage && !controller.signal.aborted) console.warn("Scryframe start failed: capture initialization");
    let cleanupFailed = false;
    try { await stop(); } catch { cleanupFailed = true; }
    let message = "Could not start capture. Open a video page and try again.";
    if (unavailablePage) message = "Not available on this page. Open a video tab to use Scryframe.";
    else if (error instanceof Error && error.message === "Capture startup timed out") message = "Capture timed out. Please try again.";
    if (controller.signal.aborted) message = "stopped — capture cancelled";
    if (cleanupFailed) await badge(tab.id, "!", "could not confirm capture stopped — retry Stop");
    else await badge(tab.id, controller.signal.aborted || unavailablePage ? "" : "!", message);
    return false;
  } finally { if (starting?.controller === controller) starting = null; }
}
async function reconcile(activeTabId: number | undefined) {
  if (!(await existing())) return;
  const state = await readStatus();
  if (state.phase === "starting" || state.phase === "stopped" || state.tabId === null) { await stop(); return; }
  lifecycleGeneration++;
  const active = state.tabId === activeTabId;
  const result: unknown = await offscreen({type:active ? "resume" : "pause"});
  if(!active)await clearOutlines(state);
  if (!captureStatus(result)) { await stop(); return; }
  if (active) {
    await chrome.tabs.sendMessage(state.tabId, {type:"refresh-pointer"}, {documentId:state.documentId!});
    await badge(state.tabId, "ON", "capture resumed — move over a supported video");
  } else {
    await badge(state.tabId, "Ⅱ", "paused while captured tab is inactive; capture remains live — click to stop");
  }
}
chrome.tabs.onActivated.addListener(({tabId}) => {
  if(popupTarget?.tabId!==tabId)popupTarget=null;
  queue = queue.then(() => reconcile(tabId)).catch(() => stop().catch(() => {}));
});
queue = (async () => {
  const [active] = await chrome.tabs.query({active:true, lastFocusedWindow:true});
  await reconcile(active?.id);
})().catch(() => stop().catch(() => {}));
chrome.action.onClicked.addListener(tab => {
  if (starting) {
    const sameTab = starting.tabId === tab.id;
    starting.controller.abort();
    if (sameTab) return;
  }
  if (tab.id===undefined) return;
  if (!tab.url || !/^https?:\/\//.test(tab.url)) {
    queue=queue.then(async()=>{await toggle(tab);}).catch(()=>{});return;
  }
  // Invoke while the toolbar user gesture is live, before queued/async capture work.
  let panelReady:Promise<boolean>;
  try {panelReady=isFirefoxBuild || chrome.sidePanel?.onClosed ? openPreview(tab.id).then(()=>true,()=>false) : Promise.resolve(false);}
  catch {panelReady=Promise.resolve(false);}
  queue=queue.then(async()=>{
    if (await existing()) {
      const current=await readStatus();
      // Stop must work even if the preview API or its UI has failed.
      if (current.tabId===tab.id) {await stop();return;}
    }
    if (!(await panelReady)) {
      await stop();
      await badge(tab.id!,"!","Preview panel unavailable — capture not started");return;
    }
    await toggle(tab,undefined,undefined,isFirefoxBuild && tab.windowId!==undefined?previewPorts.get(tab.windowId):undefined);
  }).catch(()=>{});
});
chrome.runtime.onConnect.addListener(port=>{
  if(registerCapturePort(port,()=>{
    captureRevision++;lifecycleGeneration++;starting?.controller.abort();
    queue=queue.then(()=>stop()).catch(()=>{});
  }))return;
  if(port.name!=='scryframe-preview' || !port.sender || !fromPanel(port.sender)){port.disconnect();return;}
  let windowId:number|undefined;
  port.onMessage.addListener((message:unknown)=>{
    if(windowId!==undefined)return;
    if(!message || typeof message!=='object' || Array.isArray(message) || Object.keys(message).length!==1 || !('windowId' in message) || !Number.isSafeInteger(message.windowId) || (message.windowId as number)<0 || previewPorts.has(message.windowId as number)){port.disconnect();return;}
    windowId=message.windowId as number;previewPorts.set(windowId,port);
  });
  port.onDisconnect.addListener(()=>{
    if(windowId===undefined || previewPorts.get(windowId)!==port)return;
    previewPorts.delete(windowId);
    if(pendingPopupTarget?.windowId===windowId)captureRevision++;
    if(starting?.windowId===windowId)starting.controller.abort();
    if(capturePreview!==port)return;
    capturePreview=null;
    queue=queue.then(()=>stop()).catch(()=>{});
  });
});
chrome.sidePanel?.onOpened?.addListener(info=>{
  if(info.path==="panel.html" || info.path==="/panel.html")openPreviewWindows.set(info.windowId,info.tabId);
});
chrome.sidePanel?.onClosed?.addListener(info=>{
  if (info.path!=="panel.html" && info.path!=="/panel.html") return;
  openPreviewWindows.delete(info.windowId);
  if(pendingPopupTarget?.windowId===info.windowId && (info.tabId===undefined || info.tabId===pendingPopupTarget.tabId))captureRevision++;
  if (starting && starting.windowId===info.windowId && (info.tabId===undefined || info.tabId===starting.tabId)) starting.controller.abort();
  queue=queue.then(async()=>{
    if (!(await existing())) return;
    const state=await readStatus();
    if (state.tabId===null || (info.tabId!==undefined && info.tabId!==state.tabId)) return;
    const captured=await chrome.tabs.get(state.tabId);
    if (captured.windowId!==info.windowId || !(await existing())) return;
    const current=await readStatus();
    if (current.session===state.session && current.tabId===state.tabId) await stop();
  }).catch(()=>stop().catch(()=>{}));
});
chrome.tabs.onRemoved.addListener(id => {
  if(popupTarget?.tabId===id)popupTarget=null;
  if (starting?.tabId === id) starting.controller.abort();
  queue = queue.then(async () => { if (await existing()) { const state = await readStatus(); if (state.tabId === id) await stop(); } }).catch(() => {});
});
chrome.tabs.onUpdated.addListener((id, change) => {
  if(change.status==="loading" && popupTarget?.tabId===id)popupTarget=null;
  if (change.status === "loading" && starting?.tabId === id) starting.controller.abort();
  if (change.status === "loading" || change.status === "complete") queue = queue.then(async () => {
    if (!(await existing())) return;
    const state = await readStatus();
    if (state.tabId !== id) return;
    // history.pushState also reports "loading" (YouTube does it for every next video). Only a new document
    // ends the session; a probe that fails or takes over a second counts as a new document.
    const probe = chrome.scripting.executeScript({target:{tabId:id,frameIds:[0]},func:()=>0}).then(([top])=>top?.documentId,()=>undefined);
    const current = await Promise.race([probe,new Promise<undefined>(resolve=>setTimeout(resolve,1000))]);
    if (!current || current !== state.documentId) await stop();
  }).catch(() => {});
});
// Why the video under the pointer cannot be read, for the panel to explain.
let lastTitle='';
let pointerNotice:{session:string;reason:'unsupported'|'embedded'}|null=null;
async function previewState():Promise<PanelState> {
  if (!(await existing())) return {phase:"stopped",session:null,geometryReady:false,width:0,height:0,runtime:disabledRuntime(),recognition:idlePrediction(),validForMs:0,recognitionPaused:false,outlines:{enabled:false,available:false,failed:false}};
  const epoch=lifecycleGeneration;
  const state=await readStatus();
  const runtime:unknown=await offscreen({type:"runtime-status"});
  if (!runtimeState(runtime)) throw new Error("Invalid runtime status");
  const result:unknown=await offscreen({type:'recognition-status'});
  if(!recognitionStatus(result))throw new Error('Invalid recognition status');
  const current=await readStatus();
  if(epoch!==lifecycleGeneration || current.session!==state.session || current.geometryGeneration!==state.geometryGeneration)throw new Error('Preview changed');
  return {phase:current.phase,session:current.session,geometryReady:current.geometryReady,width:current.width,height:current.height,runtime,...result,outlines:{enabled:current.outlinesEnabled??false,available:current.source==='video' && runtime.phase==='ready' && !current.outlineFault,failed:current.outlineFault??false},...(pointerNotice && pointerNotice.session===current.session && current.phase==='ready'?{notice:pointerNotice.reason}:{})};
}
async function popupPanelReady(target:PopupTarget):Promise<boolean>{
  for(let attempt=0;attempt<20;attempt++){
    if(target.revision!==captureRevision || target.expires<=Date.now())return false;
    if(isFirefoxBuild){
      if(previewPorts.has(target.windowId) && capturePortReady(target.windowId))return true;
      await new Promise(resolve=>setTimeout(resolve,50));continue;
    }
    const contexts=await chrome.runtime.getContexts({contextTypes:[chrome.runtime.ContextType.SIDE_PANEL]});
    if(target.revision!==captureRevision)return false;
    // Edge omits window IDs/events; the exact panel can attest its own window over a live port.
    const openedHere=openPreviewWindows.has(target.windowId) && (openPreviewWindows.get(target.windowId)===undefined || openPreviewWindows.get(target.windowId)===target.tabId);
    if(contexts.some(context=>context.contextType===chrome.runtime.ContextType.SIDE_PANEL && (context.windowId===target.windowId || (context.windowId===-1 && (openedHere || previewPorts.has(target.windowId)))) && context.documentUrl===chrome.runtime.getURL('panel.html')))return true;
    await new Promise(resolve=>setTimeout(resolve,50));
  }
  return false;
}
chrome.runtime.onMessage.addListener((message:unknown, sender, reply) => {
  if(fromPopup(sender) && popupMessage(message)){
    if(message.type==='popup-prepare'){
      popupTarget=null;
      void (async()=>{
        const supported=formats.filter(format=>formatRuntime(format)!==null);
        // The popup shows "on" and a Stop button whichever tab it is opened on.
        const none=await existing()?{running:true as const}:null;
        const [tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true});
        if(!supported.length || !tab || tab.id===undefined || tab.windowId===undefined || !tab.url || !/^https?:\/\//.test(tab.url)){reply(none);return;}
        const [measurement]=await chrome.scripting.executeScript({target:{tabId:tab.id,frameIds:[0]},func:()=>({width:innerWidth,height:innerHeight})});
        if(!measurement?.documentId || !isViewport(measurement.result)){reply(none);return;}
        const [current]=await chrome.tabs.query({active:true,lastFocusedWindow:true});
        if(current?.id!==tab.id || current.windowId!==tab.windowId){reply(none);return;}
        const target={nonce:crypto.randomUUID(),tabId:tab.id,windowId:tab.windowId,documentId:measurement.documentId,expires:Date.now()+60000,revision:captureRevision};
        popupTarget=target;
        reply({nonce:target.nonce,tabId:target.tabId,windowId:target.windowId,documentId:target.documentId,expires:target.expires,formats:supported,...none});
      })().catch(()=>reply(null));return true;
    }
    if(message.type==='popup-stop'){
      popupTarget=null;starting?.controller.abort();
      queue=queue.then(stop).then(()=>reply({ok:true}),()=>reply({ok:false}));return true;
    }
    const target=popupTarget;popupTarget=null;
    if(!target || target.nonce!==message.nonce || target.revision!==captureRevision || target.expires<=Date.now() || !formatRuntime(message.format)){reply({ok:false});return;}
    queue=queue.then(async()=>{
      if(target.revision!==captureRevision || target.expires<=Date.now()){reply({ok:false});return;}
      pendingPopupTarget=target;
      try{
        if(!(await popupPanelReady(target))){console.warn('Scryframe start failed: authorized preview unavailable');reply({ok:false});return;}
        const [tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true});
        if(target.revision!==captureRevision || !tab || tab.id!==target.tabId || tab.windowId!==target.windowId){reply({ok:false});return;}
        reply({ok:(await toggle(tab,message.format,target.documentId,previewPorts.get(target.windowId)))===true});
      }finally{if(pendingPopupTarget===target)pendingPopupTarget=null;}
    }).catch(()=>reply({ok:false}));return true;
  }

  if (fromPanel(sender) && panelMessage(message)) {
    if (message.type==="panel-read") {
      void previewState().then(reply,()=>reply(null)); return true;
    }
    if(message.type==='panel-outlines'){
      queue=queue.then(async()=>{
        if(!(await existing())){reply(null);return;}
        const state=await readStatus();if(state.session!==message.session){reply(null);return;}
        await offscreen({type:'outline-control',session:message.session,enabled:message.enabled});
        if(!message.enabled)await clearOutlines(state);
        reply(await previewState());
      }).catch(()=>reply(null));return true;
    }
    if(message.type==='panel-pause'){
      queue=queue.then(async()=>{
        if(!(await existing())){reply(null);return;}
        const state=await readStatus();
        if(state.session!==message.session){reply(null);return;}
        await offscreen({type:'recognition-control',session:message.session,paused:message.paused});
        if(state.tabId!==null && state.documentId)await chrome.tabs.sendMessage(state.tabId,{type:'reset-hover',session:state.session,paused:message.paused},{documentId:state.documentId}).catch(()=>{});
        if(message.paused)await clearOutlines(state);
        reply(await previewState());
      }).catch(()=>reply(null));return true;
    }
    const expected=message.session;
    void (async()=>{
      if (!(await existing())) {reply(await previewState());return;}
      const state=await readStatus();
      if (state.session!==expected) {reply(null);return;}
      if (starting?.tabId===state.tabId) starting.controller.abort();
      queue=queue.then(async()=>{
        if (await existing()) {
          const current=await readStatus();
          if (current.session===expected) await stop();
        }
      });
      await queue;
      reply(await previewState());
    })().catch(()=>reply(null));
    return true;
  }
  if (fromOffscreen(sender) && endedMessage(message)) {
    const m = message;
    queue = queue.then(async () => {
      if (!(await existing())) return;
      const current = await readStatus();
      // A late ended event must not tear down a newer active capture.
      if (current.phase !== "stopped" || current.ended?.session !== m.session || current.ended.tabId !== m.tabId) return;
      lifecycleGeneration++;
      await chrome.tabs.sendMessage(m.tabId, {type:"stop-pointer"}, {frameId:0}).catch(() => {});
      await badge(m.tabId, "", "stream ended — click to start again").catch(() => {});
      await closeCaptureContext();
    }).catch(() => {}); return;
  }
  if (!fromContent(sender) || !contentMessage(message)) return;
  const m = message;
  const sourceTab = sender.tab!.id!;
  if (m.type === "geometry") lifecycleGeneration++;
  const generation = lifecycleGeneration;
  void (async () => {
    if (!(await existing())) return;
    const state = await readStatus();
    if (generation !== lifecycleGeneration) { if (m.type === "geometry") reply({ready:false}); return; }
    if (state.tabId !== sourceTab || state.phase !== "ready" || sender.documentId !== state.documentId || m.session !== state.session) return;
    if (m.type === "geometry") {
      if (!isViewport(m.viewport) || typeof m.geometryGeneration !== "number" || !Number.isSafeInteger(m.geometryGeneration) || m.geometryGeneration <= state.geometryGeneration) { reply({ready:false}); return; }
      await chrome.action.setTitle({tabId:sourceTab, title:"Scryframe is on — adjusting to the video"});
      const result: unknown = await offscreen({type:"geometry", viewport:m.viewport, geometryGeneration:m.geometryGeneration, session:m.session, documentId:sender.documentId});
      const ready = geometryReply(result, m.geometryGeneration) && result.ready;
      const current = await readStatus();
      if (generation !== lifecycleGeneration || current.session !== m.session || current.geometryGeneration !== m.geometryGeneration) { reply({ready:false}); return; }
      await chrome.action.setTitle({tabId:sourceTab, title:ready ? "Scryframe is on — move over a card" : "Scryframe is on — waiting for the video"});
      reply({ready:ready}); return;
    }
    pointerNotice=m.sample===null && (m.reason==='unsupported' || m.reason==='embedded')?{session:m.session,reason:m.reason}:null;
    if (!state.geometryReady || m.geometryGeneration !== state.geometryGeneration) return;
    const pointerKey=isSample(m.sample)?JSON.stringify([m.session,sender.documentId,m.geometryGeneration,
      m.sample.x,m.sample.y,m.sample.viewportWidth,m.sample.viewportHeight,m.sample.left,m.sample.top,
      m.sample.width,m.sample.height,m.sample.videoWidth,m.sample.videoHeight,m.sample.fit??'contain']):'';
    // Stationary refreshes must not invalidate the acquisition they are waiting for.
    if(pointerKey && directRequest?.pointerKey===pointerKey)return;
    const directKey=JSON.stringify([m.session,sender.documentId,m.geometryGeneration]);
    const source=unavailableDirect===directKey?'tab':'video';
    const response: unknown = await offscreen({type:"pointer",source, sample:m.sample, session:m.session, documentId:sender.documentId, sequence:m.sequence, geometryGeneration:m.geometryGeneration,...(m.still?{still:true as const}:{})});
    if (!pointReply(response) || response.session !== state.session || response.documentId !== sender.documentId || response.sequence !== m.sequence || response.geometryGeneration !== m.geometryGeneration) return;
    const current = await readStatus();
    if (generation !== lifecycleGeneration || current.phase !== "ready" || current.session !== state.session || current.documentId !== sender.documentId || current.sequence !== response.sequence || !current.geometryReady || current.geometryGeneration !== response.geometryGeneration) return;
    const p = response.point;
    if(p && response.requestFrame && isSample(m.sample) && !directRequest && performance.now()>=nextDirectAt){
      const request={pointerKey};directRequest=request;nextDirectAt=performance.now()+500;
      try{
        const capturedTab=isFirefoxBuild?await chrome.tabs.get(sourceTab):null;
        const [capture]=isFirefoxBuild && source==='tab'?[]:await chrome.scripting.executeScript({target:{tabId:sourceTab,documentIds:[sender.documentId!]},world:'ISOLATED',func:captureVideoSource,args:[m.sample]});
        if(generation!==lifecycleGeneration)return;
        const latest=await readStatus();
        if(latest.phase!=='ready' || latest.session!==m.session || latest.documentId!==sender.documentId || latest.geometryGeneration!==m.geometryGeneration || latest.sequence!==m.sequence)return;
        const value:unknown=capture?.documentId===sender.documentId?capture.result:null;
        const frame=videoSourceFrame(value)?value:null;
        let tabFrame=null;
        if(!frame && isFirefoxBuild && outlineSession!==m.session && capturedTab?.windowId!==undefined){
          tabFrame=await captureTabFrame(sourceTab,capturedTab.windowId,sender.documentId!,m.sample);
          if(tabFrame)unavailableDirect=directKey;
        }
        if(generation!==lifecycleGeneration)return;
        if(isFirefoxBuild){
          const active=await readStatus();
          if(active.session!==m.session || active.documentId!==sender.documentId || active.geometryGeneration!==m.geometryGeneration || active.sequence!==m.sequence)return;
        }
        const input=frame??tabFrame;
        if(!input){unavailableDirect=directKey;if(outlineSession===m.session){await sourceFailed(latest);return;}}
        await offscreen({type:'video-frame',session:m.session,documentId:sender.documentId,sequence:m.sequence,geometryGeneration:m.geometryGeneration,sample:m.sample,frame:input});
        // Tell open panels at once; their own polling stays as the fallback.
        for(const port of previewPorts.values())try{port.postMessage({type:'changed'});}catch{/* a closing panel */}
        const analyzed=await readStatus();
        if(analyzed.outlineFault)await clearOutlines(analyzed);else await publishOutlines(analyzed);
      }catch{
        if(generation===lifecycleGeneration){
          unavailableDirect=directKey;
          const failed=await readStatus();
          if(failed.session===m.session && outlineSession===m.session){await sourceFailed(failed);return;}
          await offscreen({type:'video-frame',session:m.session,documentId:sender.documentId,sequence:m.sequence,geometryGeneration:m.geometryGeneration,sample:m.sample,frame:null}).catch(()=>{});
          const after=await readStatus();if(after.outlineFault)await clearOutlines(after);
        }
      }finally{if(directRequest===request)directRequest=null;}
      return;
    }
    let title = "move over the video";
    if (m.reason === "unsupported") title = "this video player isn’t supported";
    if (m.reason === "embedded") title = "videos embedded from another site aren’t supported";
    if (p) title = "looking at the video";
    else if (isSample(m.sample)) title = "waiting for the video";
    title=`Scryframe is on — ${title}`;
    // The tooltip changes a few times a session, not on every pointer message.
    if(title!==lastTitle){lastTitle=title;await chrome.action.setTitle({tabId:sourceTab, title});}
  })().catch(() => { if (m.type === "geometry") reply({ready:false}); });
  if (m.type === "geometry") return true;
});
