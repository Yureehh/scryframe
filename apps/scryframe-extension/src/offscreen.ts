import type {OutlinePacket} from './outlines.js';
import {idlePrediction,MAX_RESULT_AGE_MS,videoRegion,type Prediction} from './recognition.js';
import type {PointerSample} from './geometry.js';
import {formatRuntime} from './format-runtime.js';
import {RuntimeHost} from "./runtime-host.js";
import {runtimeConfig} from "./runtime-config.js";
import {isSample, mapPointer} from "./geometry.js";
import {decodeVideoPng,type VideoSourceFrame} from './video-source.js';
import {isFirefoxBuild} from './browser-platform.js';
import type {TabSourceFrame} from './firefox-tab-source.js';

import {fromWorker, offscreenMessage} from "./messages.js";

let inference = new RuntimeHost(runtimeConfig);
const video = document.querySelector("video")!;
let stream: MediaStream | null = null;
let tabId: number | null = null;
let phase: "stopped" | "starting" | "ready" | "paused" = "stopped";
let ended: {tabId:number; session:string} | null = null;
let generation = 0;
let session: string | null = null;
let documentId: string | null = null;
let sequence = 0;
let geometryGeneration = 0;
let geometryReady = false;
let minimumTimestamp = -Infinity;
let frame: {width:number; height:number; timestamp:number} | null = null;
let directViewport={width:0,height:0};
let geometryAbort = new AbortController();
let geometryQueue = Promise.resolve();
let recognition:Prediction=idlePrediction();
let expires=0;
let pointerGeneration=0;
let lastPointer='';
let analyzing=false;
let recognitionPaused=false;
let source:'tab'|'video'='tab';
let outlinesEnabled=true;
let outlineFault=false;
let outlines:OutlinePacket|null=null;
let outlineExposed=false;
let lastAnalysisAt=-Infinity;
// Video time of the frame the current answer was read from; a paused video at that time still shows it.
let resultTime=-1;
function canAnalyze(){return !recognitionPaused && !analyzing && inference.state.phase==='ready' && phase==='ready' && geometryReady && performance.now()-lastAnalysisAt>=500;}
function blockOutlinedSource(){outlineFault=true;outlinesEnabled=false;recognitionPaused=true;outlines=null;clearRecognition();}
function clearRecognition(){recognition=idlePrediction();expires=0;resultTime=-1;pointerGeneration++;lastPointer='';}
async function recognize(sample:PointerSample,direct?:VideoSourceFrame|TabSourceFrame){
  if(!canAnalyze() || (!stream && !isFirefoxBuild) || (isFirefoxBuild && !direct) || outlineFault)return;
  const age=direct?Date.now()-direct.capturedAt:0;
  if(age<0 || age>=MAX_RESULT_AGE_MS)return;
  analyzing=true;lastAnalysisAt=performance.now();
  const token=generation,epoch=geometryGeneration,pointToken=pointerGeneration,media=stream;
  const started=performance.now()-age;
  let snapshot:VideoFrame|undefined;
  let bitmap:ImageBitmap|undefined;
  try {
    if(recognition.kind==='idle'){recognition={kind:'processing',card:null};expires=started+MAX_RESULT_AGE_MS;}
    if(direct){
      const bytes=decodeVideoPng(direct.png);
      bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
      if(bitmap.width!==direct.width || bitmap.height!==direct.height)throw new Error('Decoded source dimensions differ');
      snapshot=new VideoFrame(bitmap,{timestamp:0});
    }else if(media)await freshFrame(media,{width:sample.viewportWidth,height:sample.viewportHeight},geometryAbort.signal,current=>{snapshot=current.clone();});
    if(!snapshot)return;
    if(token!==generation || epoch!==geometryGeneration || pointToken!==pointerGeneration || phase!=='ready'){snapshot.close();return;}
    const roi=direct?{left:0,top:0,width:direct.width,height:direct.height}:videoRegion(sample);
    const mapped=direct?mapPointer(sample,frame!.width,frame!.height):null;
    if(direct && !mapped)return;
    let point=direct?{x:mapped!.videoX*direct.width/sample.videoWidth,y:mapped!.videoY*direct.height/sample.videoHeight}:{x:sample.x-roi.left,y:sample.y-roi.top};
    if(direct?.source==='tab'){
      const region=videoRegion(sample),sx=direct.width/sample.viewportWidth,sy=direct.height/sample.viewportHeight;
      Object.assign(roi,{left:region.left*sx,top:region.top*sy,width:region.width*sx,height:region.height*sy});
      point={x:(sample.x-region.left)*sx,y:(sample.y-region.top)*sy};
    }
    if(performance.now()-started>=MAX_RESULT_AGE_MS)return;
    source=direct?.source??'tab';
    const result=await inference.analyze(snapshot,roi,point,direct?.videoTime??sample.videoTime??0);
    if(token!==generation || epoch!==geometryGeneration || phase!=='ready')return;
    if(direct?.source==='video' && result && outlinesEnabled && !recognitionPaused && session && performance.now()-started<MAX_RESULT_AGE_MS)outlines={session,geometryGeneration:epoch,sequence,sample,boxes:result.boxes,expiresAt:direct.capturedAt+MAX_RESULT_AGE_MS};
    if(pointToken!==pointerGeneration)return;
    recognition=!result?{kind:'failed',card:null}:performance.now()-started<MAX_RESULT_AGE_MS?result.prediction:idlePrediction();
    expires=started+MAX_RESULT_AGE_MS;resultTime=direct?.videoTime??sample.videoTime??-1;
  }catch {if(token===generation && epoch===geometryGeneration){outlines=null;if(direct && outlineExposed)blockOutlinedSource();else if(pointToken===pointerGeneration)recognition={kind:'failed',card:null};}}
  finally{bitmap?.close();snapshot?.close();if(token===generation){analyzing=false;if(pointToken===pointerGeneration && recognition.kind==='processing')recognition=idlePrediction();}}
}
function invalidateGeometry(next: number) {
  outlines=null;
  clearRecognition();
  geometryAbort.abort(); geometryAbort = new AbortController();
  if (frame) minimumTimestamp = frame.timestamp;
  geometryGeneration = next; geometryReady = false; frame = null;
}
async function freshFrame(media: MediaStream, viewport: {width:number; height:number}, signal: AbortSignal, capture?: (frame:VideoFrame)=>void) {
  const Processor = (globalThis as unknown as {MediaStreamTrackProcessor?: new (options:{track:MediaStreamTrack; maxBufferSize:number}) => {readable:ReadableStream<VideoFrame>}}).MediaStreamTrackProcessor;
  if (!Processor) throw new Error("Fresh track frames unavailable");
  const track = media.getVideoTracks()[0]!.clone();
  let reader: ReadableStreamDefaultReader<VideoFrame> | undefined;
  let failure = "Capture frame stream ended";
  let observed = "no frames";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cancel = () => { failure = "Geometry cancelled"; void reader?.cancel().catch(() => {}); };
  try {
    reader = new Processor({track, maxBufferSize:1}).readable.getReader();
    signal.addEventListener("abort", cancel, {once:true});
    timer = setTimeout(() => { failure = `No matching fresh capture frame: ${observed}`; void reader?.cancel().catch(() => {}); }, 3000);
    while (!signal.aborted) {
      const next = await reader.read();
      if (next.done) break;
      const current = next.value;
      observed = `${current.displayWidth}×${current.displayHeight}, timestamp ${current.timestamp}`;
      try {
        if (signal.aborted) break;
        if (current.timestamp > minimumTimestamp && current.displayWidth === viewport.width && current.displayHeight === viewport.height) {
          capture?.(current);
          return {width:current.displayWidth, height:current.displayHeight, timestamp:current.timestamp};
        }
      } finally { current.close(); }
    }
    throw new Error(failure);
  } finally {
    clearTimeout(timer); signal.removeEventListener("abort", cancel);
    void reader?.cancel().catch(() => {}); track.stop();
  }
}
async function configure(media: MediaStream, viewport: {width:number; height:number}, token: number, epoch: number, signal = geometryAbort.signal) {
  const current = () => !signal.aborted && (phase === "starting" || phase === "ready") && token === generation && epoch === geometryGeneration && stream === media;
  if (!current()) return false;
  // Chrome's default tab stream may letterbox the page into a screen-sized frame.
  await media.getVideoTracks()[0]!.applyConstraints({width:{exact:viewport.width}, height:{exact:viewport.height}, aspectRatio:{exact:viewport.width / viewport.height}});
  if (!current()) return false;
  await video.play();
  if (!current()) return false;
  const next = await freshFrame(media, viewport, signal);
  if (!current()) return false;
  frame = next; geometryReady = true;
  return true;
}
function stop() {
  generation++; ended = null;recognitionPaused=false;source='tab';outlinesEnabled=true;outlineFault=false;outlines=null;outlineExposed=false;lastAnalysisAt=-Infinity;analyzing=false;
  invalidateGeometry(0); minimumTimestamp = -Infinity; geometryQueue = Promise.resolve();
  for (const track of stream?.getTracks() ?? []) track.stop();
  stream = null; video.srcObject = null; tabId = null; phase = "stopped";
  session = null; documentId = null; sequence = 0;
  return inference.stop();
}
function status() { return {tabId, phase, ended, session, documentId, sequence, geometryGeneration, geometryReady,source,outlinesEnabled,outlineFault, videoTracks:stream?.getVideoTracks().length ?? 0, audioTracks:stream?.getAudioTracks().length ?? 0, width:isFirefoxBuild?directViewport.width:video.videoWidth, height:isFirefoxBuild?directViewport.height:video.videoHeight}; }
function receive(message: unknown, sender:chrome.runtime.MessageSender, reply:(value:unknown)=>void) {
  if (!fromWorker(sender) || !offscreenMessage(message)) return;
  const m = message;
  if (m.type === "status") { reply(status()); return; }
  if (m.type === "runtime-status") { reply(inference.state); return; }
  if(m.type==='outline-status'){const packet=outlinesEnabled && !recognitionPaused && !outlineFault && source==='video' && outlines && outlines.expiresAt>Date.now()?outlines:null;if(packet)outlineExposed=true;reply(packet);return;}
  if(m.type==='outline-control'){
    if(m.session!==session || outlineFault){reply(null);return;}
    outlinesEnabled=m.enabled;outlines=null;reply(status());return;
  }
  if(m.type==='outline-failure'){
    if(m.session!==session){reply(null);return;}
    blockOutlinedSource();reply(status());return;
  }
  if(m.type==='recognition-control'){
    if(m.session!==session || outlineFault){reply(null);return;}
    if(m.paused)outlines=null;
    if(recognitionPaused!==m.paused){recognitionPaused=m.paused;clearRecognition();}reply(recognitionPaused);return;
  }
  if (m.type === "recognition-status") {
    const validForMs=Math.max(0,Math.ceil(expires-performance.now()));
    reply({recognition:validForMs>0 || recognition.kind==='failed'?recognition:idlePrediction(),validForMs:Math.min(MAX_RESULT_AGE_MS,validForMs),recognitionPaused});return;
  }
  if (m.type === "stop") { void stop().then(() => reply(status())); return true; }
  if (m.type === "pause" || m.type === "resume") {
    if (m.type === "pause" && phase === "ready") {
      phase = "paused"; invalidateGeometry(geometryGeneration); video.pause();
    } else if (m.type === "resume" && phase === "paused") phase = "ready";
    reply(status()); return;
  }
  if (m.type === "geometry") {
    if (phase !== "ready" || m.session !== session || m.documentId !== documentId || typeof m.geometryGeneration !== "number" || !Number.isSafeInteger(m.geometryGeneration) || m.geometryGeneration <= geometryGeneration || (!stream && !isFirefoxBuild)) { reply({ready:false}); return; }
    const epoch = m.geometryGeneration, viewport = m.viewport, media = stream, token = generation;
    invalidateGeometry(epoch);
    if(isFirefoxBuild){directViewport=viewport;frame={...viewport,timestamp:epoch};geometryReady=true;reply({ready:true,geometryGeneration:epoch});return;}
    const signal = geometryAbort.signal;
    geometryQueue = geometryQueue.then(async () => {
      try { reply({ready:media!==null && await configure(media, viewport, token, epoch, signal), geometryGeneration:epoch}); }
      catch { reply({ready:false, geometryGeneration:epoch}); }
    });
    return true;
  }
  if(m.type==='video-frame'){
    if(m.session!==session || m.documentId!==documentId || m.geometryGeneration!==geometryGeneration || m.sequence!==sequence || !isSample(m.sample)){reply(null);return;}
    if(m.frame===null){outlinesEnabled=false;outlines=null;if(outlineExposed || isFirefoxBuild){blockOutlinedSource();reply({source});return;}}
    if(m.frame?.source==='tab'){
      if(outlineExposed){blockOutlinedSource();reply({source});return;}
      outlinesEnabled=false;outlines=null;
    }
    void recognize(m.sample,m.frame??undefined).then(()=>reply({source}),()=>reply(null));return true;
  }
  if (m.type === "pointer") {
    if (phase !== "ready" || !geometryReady || !frame || m.geometryGeneration !== geometryGeneration || m.session !== session || m.documentId !== documentId || typeof m.sequence !== "number" || !Number.isSafeInteger(m.sequence) || m.sequence <= sequence) { reply({point:null}); return; }
    sequence = m.sequence;
    const frameGeneration = frame.timestamp;
    const point = isSample(m.sample) ? mapPointer(m.sample, frame.width, frame.height) : null;
    const key=point && isSample(m.sample)?JSON.stringify([m.sample.x,m.sample.y,m.sample.left,m.sample.top,m.sample.width,m.sample.height,m.sample.fit]):'';
    if(key!==lastPointer){clearRecognition();lastPointer=key;}
    // Same pointer, same paused frame, answer still valid: renew it instead of analysing the frame again.
    const held=m.still===true && !!point && isSample(m.sample) && ['match','unknown','ambiguous'].includes(recognition.kind) && expires>performance.now() && resultTime===(m.sample.videoTime??0);
    if(held){expires=performance.now()+MAX_RESULT_AGE_MS;if(outlines && outlines.expiresAt>Date.now())outlines.expiresAt=Date.now()+MAX_RESULT_AGE_MS;}
    else if(point && isSample(m.sample)){if(m.source!=='video')void recognize(m.sample);}
    else clearRecognition();
    reply({point, session, documentId, sequence, frameGeneration, geometryGeneration,requestFrame:!held && !!point && (m.source==='video' || isFirefoxBuild) && canAnalyze()}); return;
  }
  if (m.type !== "start") return;
  const selected=m.format===undefined?runtimeConfig:formatRuntime(m.format);
  if(m.format!==undefined && !selected){reply({error:'Selected format unavailable'});return;}
  const viewport = m.viewport;
  stop();
  inference=new RuntimeHost(selected??null);
  phase = "starting"; tabId = m.tabId as number;
  session = m.session; documentId = m.documentId;
  if(isFirefoxBuild){
    directViewport=viewport;frame={...viewport,timestamp:0};geometryReady=true;source='video';
    phase='ready';inference.start(m.session);reply(status());return;
  }
  const token = generation;
  const videoConstraints = {mandatory:{chromeMediaSource:"tab", chromeMediaSourceId:m.streamId}} as unknown as MediaTrackConstraints;
  void navigator.mediaDevices.getUserMedia({audio:false, video:videoConstraints}).then(async media => {
    if (token !== generation) { media.getTracks().forEach(track => track.stop()); reply({error:"Capture cancelled"}); return; }
    stream = media;
    if (media.getAudioTracks().length !== 0) throw new Error("Unexpected audio track");
    for (const track of media.getVideoTracks()) track.onended = () => {
      if (token !== generation) return;
      const finished = {tabId:m.tabId, session:m.session};
      const cleanup = stop(); ended = finished; void cleanup.then(() => chrome.runtime.sendMessage({target:"background", type:"ended", ...finished})).catch(() => {});
    };
    video.srcObject = media;
    if (!(await configure(media, viewport, token, 0))) { reply({error:"Capture cancelled"}); return; }
    phase = "ready"; inference.start(m.session); reply(status());
  }).catch((error:unknown) => {
    if (token === generation) stop();
    reply({error:error instanceof Error && (error.message.startsWith("No matching fresh capture frame:") || error.message === "Fresh track frames unavailable") ? `${error.message}; capture stopped` : "Video capture unavailable or denied"});
  });
  return true;
}
if(!isFirefoxBuild)chrome.runtime.onMessage.addListener(receive);
else{
  const port=chrome.runtime.connect({name:'scryframe-runtime'});
  port.onDisconnect.addListener(()=>{void stop();});
  port.onMessage.addListener((value:unknown)=>{
    if(!value || typeof value!=='object' || Array.isArray(value))return;
    const packet=value as Record<string,unknown>;
    if(Object.keys(packet).sort().join(',')!=='id,message' || !Number.isSafeInteger(packet.id) || (packet.id as number)<1)return;
    receive(packet.message,{id:chrome.runtime.id,url:chrome.runtime.getURL('background.html')},result=>{
      try{port.postMessage({id:packet.id,result});}catch{void stop();}
    });
  });
  void chrome.windows.getCurrent().then(current=>{
    if(current.id===undefined)throw Error('Preview window unavailable');
    port.postMessage({windowId:current.id});
  }).catch(()=>{port.disconnect();void stop();});
}
