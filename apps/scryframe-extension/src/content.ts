import {OutlineView} from './outline-view.js';
import {outlinePacket} from './outlines.js';
import {fromWorker} from './messages.js';
// Isolated world only; geometry reports never accept page messages or forward URLs.
(() => {
  const world = globalThis as unknown as {scryframeCleanup?:()=>void};
  for(const old of document.querySelectorAll?.('[data-scryframe-outline]')??[])old.remove();
  world.scryframeCleanup?.();
  let last = 0;
  let hoverAnchor: {clientX:number;clientY:number} | null = null;
  let hoverSince = 0;
  let hoverTimer: ReturnType<typeof setTimeout> | undefined;
  let pointerTimer: ReturnType<typeof setTimeout> | undefined;
  let session: string | null = null;
  let sequence = 0;
  let geometryGeneration = 0;
  let pointer: {clientX:number; clientY:number} | null = null;
  let pointerViewport = {width:innerWidth, height:innerHeight, dpr:devicePixelRatio};
  let trackedVideo: HTMLVideoElement | null = null;
  let observedSize = "";
  const outlines=new OutlineView(()=>trackedVideo);
  const twitch=location.hostname==='www.twitch.tv' || location.hostname==='twitch.tv';
  const overlayStyles=new Map<HTMLIFrameElement,{value:string;priority:string}>();
  let overlayPriority=true;
  const overlayObserver=new MutationObserver(()=>syncOverlayPriority());
  function restoreOverlay(frame:HTMLIFrameElement,style:{value:string;priority:string}) {
    if(frame.style.getPropertyValue('pointer-events')==='none' && frame.style.getPropertyPriority('pointer-events')==='important'){
      if(style.value)frame.style.setProperty('pointer-events',style.value,style.priority);
      else frame.style.removeProperty('pointer-events');
    }
    overlayStyles.delete(frame);
  }
  function syncOverlayPriority() {
    const frames=new Set<HTMLIFrameElement>();
    if(twitch && session && overlayPriority){
      for(const frame of document.querySelectorAll<HTMLIFrameElement>('.extensions-video-overlay-size-container iframe.extension-view__iframe')){
        try{
          if(new URL(frame.src).origin==='https://supervisor.ext-twitch.tv' && frame.closest('.video-player')?.querySelector('video') instanceof HTMLVideoElement)frames.add(frame);
        }catch{/* Ignore frames without a valid supervisor origin. */}
      }
    }
    for(const [frame,style] of overlayStyles)if(!frames.has(frame))restoreOverlay(frame,style);
    for(const frame of frames){
      if(!overlayStyles.has(frame))overlayStyles.set(frame,{value:frame.style.getPropertyValue('pointer-events'),priority:frame.style.getPropertyPriority('pointer-events')});
      // Twitch's full-player overlay owns mouse events; retain its pixels, not its hit-test.
      frame.style.setProperty('pointer-events','none','important');
    }
  }
  function setOverlayPriority(enabled:boolean) {
    overlayPriority=enabled;overlayObserver.disconnect();syncOverlayPriority();
    if(twitch && session && enabled)overlayObserver.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src','class']});
  }
  let lastOutline=0;
  const refreshTimer=setInterval(()=>{if(pointer && session)report(pointer);},100);
  function mediaChanged(){send(null);invalidate();}
  function watchMedia(video:HTMLVideoElement,add:boolean){
    for(const event of ['seeking','seeked','emptied','loadedmetadata','playing']){
      if(add)video.addEventListener(event,mediaChanged);else video.removeEventListener(event,mediaChanged);
    }
  }
  function videoMoved() {
    const rect = trackedVideo?.getBoundingClientRect();
    const size = rect ? `${rect.left},${rect.top},${rect.width},${rect.height}` : "";
    if (size !== observedSize) { observedSize = size; invalidate(); }
  }
  const resizeObserver = new ResizeObserver(videoMoved);
  const mutationObserver = new MutationObserver(() => {if(pointer && session && report(pointer)===false)invalidate();});
  const contextGone=()=>{try{return !chrome.runtime?.id;}catch{return true;}};
  let lastSent='';
  let lastSentAt=0;
  const send = (sample: unknown, reason = "outside", keepOutlines = false, still = false) => {
    if(sample===null && !keepOutlines)outlines.clear();
    // Repeats carry no news: an unchanged "nothing here" is sent once; an unchanged hover (paused video)
    // once a second, which keeps the 2 s result alive at half the previous idle work.
    const key=sample===null?`null:${reason}`:JSON.stringify(sample)+still,now=performance.now();
    if(key===lastSent && (sample===null || now-lastSentAt<1000))return;
    lastSent=key;lastSentAt=now;
    try{if(session)void chrome.runtime.sendMessage({target:"background",type:"pointer",sample,reason,session,geometryGeneration,sequence:++sequence,...(still && sample!==null?{still:true}:{})}).catch(()=>{if(contextGone())cleanup();});}
    catch{cleanup();}
  };
  function restartHover() {
    clearTimeout(hoverTimer);hoverTimer=undefined;hoverAnchor=pointer;hoverSince=performance.now();
    if(pointer && session)hoverTimer=setTimeout(()=>{hoverTimer=undefined;if(pointer && session)report(pointer);},60);
  }
  function invalidate() {
    outlines.clear();lastSent='';
    if (!session) return;
    if (pointerViewport.width !== innerWidth || pointerViewport.height !== innerHeight || pointerViewport.dpr !== devicePixelRatio) pointer = null;
    restartHover();
    const token = ++geometryGeneration;
    void chrome.runtime.sendMessage({target:"background", type:"geometry", session, geometryGeneration:token, viewport:{width:innerWidth,height:innerHeight}}).then(result => {
      if (session && token === geometryGeneration && result?.ready && pointer) report(pointer);
    }).catch(() => {if(contextGone())cleanup();});
  }
  function move(event: PointerEvent) {
    pointer = {clientX:event.clientX, clientY:event.clientY};
    outlines.highlight(pointer);
    if(!hoverAnchor || Math.hypot(pointer.clientX-hoverAnchor.clientX,pointer.clientY-hoverAnchor.clientY)>6){
      restartHover();send(null,"outside",true);
    }
    pointerViewport = {width:innerWidth, height:innerHeight, dpr:devicePixelRatio};
    if (pointerTimer !== undefined) return;
    const delay = Math.max(0, 100 - (performance.now() - last));
    if (delay === 0) { last = performance.now(); report(pointer); return; }
    pointerTimer = setTimeout(() => {
      pointerTimer = undefined; last = performance.now();
      if (pointer) report(pointer);
    }, delay);
  }
  function report(event: {clientX:number; clientY:number}) {
    // Custom players keep their <video> in a shadow tree, where the document only sees the host element.
    // ponytail: open shadow roots only; a closed one cannot be looked into, so those players stay unsupported.
    const elements: Element[] = [], seen = new Set<Element>();
    const collect = (root: Document | ShadowRoot) => { for (const element of root.elementsFromPoint(event.clientX, event.clientY)) { if (seen.has(element)) continue; seen.add(element); if (element.shadowRoot) collect(element.shadowRoot); elements.push(element); } };
    collect(document);
    if (elements.some(element => element instanceof HTMLIFrameElement)) { send(null, "embedded"); return; }
    const video = elements.find(element => element instanceof HTMLVideoElement);
    if (!(video instanceof HTMLVideoElement)) { send(null); return; }
    if (video !== trackedVideo) {
      if(trackedVideo)watchMedia(trackedVideo,false);
      resizeObserver.disconnect(); mutationObserver.disconnect(); trackedVideo = video;watchMedia(video,true);
      const rect = video.getBoundingClientRect(); observedSize = `${rect.left},${rect.top},${rect.width},${rect.height}`;
      resizeObserver.observe(video);
      for (let element: Element | null = video; element; element = element.parentElement) mutationObserver.observe(element, {attributes:true, attributeFilter:["style", "class", "hidden"]});
      invalidate();return;
    }
    if(video.seeking || video.readyState<2){send(null);return;}
    if (visualViewport && (visualViewport.scale !== 1 || visualViewport.offsetLeft !== 0 || visualViewport.offsetTop !== 0)) { send(null, "unsupported"); return false; }
    for (let element: Element | null = video; element; element = element.parentElement) {
      const transform = getComputedStyle(element).transform;
      // Some players retain scale(1); its computed identity leaves coordinates unchanged.
      if (transform !== "none" && transform.replace(/\s/g, "") !== "matrix(1,0,0,1,0,0)") { send(null, "unsupported"); return false; }
    }
    const style = getComputedStyle(video);
    if (!["contain", "cover", "fill"].includes(style.objectFit) || style.objectPosition !== "50% 50%" || [style.borderLeftWidth, style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.paddingLeft, style.paddingTop, style.paddingRight, style.paddingBottom].some(value => parseFloat(value) !== 0)) { send(null, "unsupported"); return false; }
    const rect = video.getBoundingClientRect();
    const position=`${rect.left},${rect.top},${rect.width},${rect.height}`;
    if(position!==observedSize){observedSize=position;invalidate();return;}
    // fill is supported only when it preserves the source aspect ratio.
    if (style.objectFit === "fill" && Math.abs(rect.width / rect.height / (video.videoWidth / video.videoHeight) - 1) > 0.01) { send(null); return false; }
    if(!hoverAnchor || performance.now()-hoverSince<60){send(null);return;}
    send({x:event.clientX, y:event.clientY, viewportWidth:innerWidth, viewportHeight:innerHeight,
      left:rect.left, top:rect.top, width:rect.width, height:rect.height, videoWidth:video.videoWidth, videoHeight:video.videoHeight, videoTime:Number.isFinite(video.currentTime)?video.currentTime:0, fit:style.objectFit === "cover" ? "cover" : "contain"},
      // A paused video shows one frame: the offscreen side may keep its answer instead of reading it again.
      "outside", false, video.paused && !video.seeking);
  }
  function stop(message: unknown, sender: chrome.runtime.MessageSender,reply?:(value:unknown)=>void) {
    if (!fromWorker(sender) || message === null || typeof message !== "object") return;
    const m = message as {type?:unknown; session?:unknown;packet?:unknown;paused?:unknown};
    if(m.type==='clear-outlines' && Object.keys(m).length===2 && m.session===session){outlines.clear();reply?.({cleared:true});return;}
    if(m.type==='draw-outlines' && Object.keys(m).length===2 && outlinePacket(m.packet) && m.packet.session===session && m.packet.geometryGeneration===geometryGeneration && m.packet.sequence>=lastOutline && m.packet.sequence<=sequence){
      lastOutline=m.packet.sequence;reply?.({drawn:outlines.draw(m.packet,pointer)});return;
    }
    if(m.type==='reset-hover' && Object.keys(m).length===3 && typeof m.paused==='boolean' && m.session===session){setOverlayPriority(!m.paused);restartHover();send(null);outlines.highlight(null);return;}
    if (m.type === "refresh-pointer" && Object.keys(m).length === 1) { pointer = null; invalidate(); }
    if (m.type === "stop-pointer" && Object.keys(m).length === 1) cleanup();
    if (m.type === "bind-pointer" && typeof m.session === "string" && m.session.length > 0 && m.session.length <= 128 && Object.keys(m).length === 2 && session === null) {
      session = m.session;
      setOverlayPriority(true);
      // Opening browser UI can resize the tab before this listener is installed.
      invalidate();
    }
  }
  function clearPointer(reason: string) { pointer = null;hoverAnchor=null;clearTimeout(hoverTimer);hoverTimer=undefined;outlines.highlight(null); clearTimeout(pointerTimer); pointerTimer = undefined; send(null, reason); }
  function leave() { clearPointer("unavailable"); }
  function out(event: PointerEvent) {
    if (event.relatedTarget instanceof HTMLIFrameElement || event.target instanceof HTMLIFrameElement) clearPointer("embedded");
    else if (event.relatedTarget === null) clearPointer("unavailable");
  }
  function blur() { clearPointer(document.activeElement instanceof HTMLIFrameElement ? "embedded" : "unavailable"); }
  function cleanup() {
    outlines.clear();session = null;
    setOverlayPriority(false);
    clearTimeout(pointerTimer);clearTimeout(hoverTimer);clearInterval(refreshTimer);
    if(trackedVideo)watchMedia(trackedVideo,false);
    resizeObserver.disconnect(); mutationObserver.disconnect();
    window.removeEventListener("resize", invalidate);
    document.removeEventListener("scroll", videoMoved, true);
    document.removeEventListener("fullscreenchange", invalidate);
    visualViewport?.removeEventListener("resize", invalidate);
    visualViewport?.removeEventListener("scroll", invalidate);
    document.removeEventListener("pointermove", move);
    document.removeEventListener("pointerleave", leave);
    document.removeEventListener("pointerout", out, true);
    window.removeEventListener("blur", blur);
    window.removeEventListener("pagehide", cleanup);
    if(world.scryframeCleanup===cleanup)delete world.scryframeCleanup;
    chrome.runtime.onMessage.removeListener(stop);
  }
  world.scryframeCleanup=cleanup;
  document.addEventListener("pointermove", move, {passive:true});
  document.addEventListener("pointerleave", leave);
  document.addEventListener("pointerout", out, true);
  window.addEventListener("blur", blur);
  window.addEventListener("pagehide", cleanup);
  window.addEventListener("resize", invalidate);
  document.addEventListener("scroll", videoMoved, true);
  document.addEventListener("fullscreenchange", invalidate);
  visualViewport?.addEventListener("resize", invalidate);
  visualViewport?.addEventListener("scroll", invalidate);
  chrome.runtime.onMessage.addListener(stop);
})();
