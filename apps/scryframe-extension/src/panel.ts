import {runtimeFormats} from './runtime-config.js';
import {loadCardImage} from './card-image.js';
import {panelState, type PanelState} from './panel-protocol.js';
import type {CardDetails} from './recognition.js';
import {closePreview} from './browser-platform.js';
const heading=document.querySelector<HTMLElement>('#heading')!;
const status=document.querySelector<HTMLElement>('#status')!;
const description=document.querySelector<HTMLElement>('#description')!;
const stop=document.querySelector<HTMLButtonElement>('#stop')!;
const pause=document.querySelector<HTMLButtonElement>('#pause')!;
const outlines=document.querySelector<HTMLButtonElement>('#outlines')!;
let outlinesEnabled=false;
let recognitionPaused=false;
let session:string|null=null;
let pending=false;
let stopping=false;
let revision=0;
const preview=document.querySelector<HTMLElement>('#preview')!;
const image=document.querySelector<HTMLImageElement>('#card-image')!;
const imageButton=document.querySelector<HTMLButtonElement>('#load-image')!;
const imageStatus=document.querySelector<HTMLElement>('#image-status')!;
const link=document.querySelector<HTMLAnchorElement>('#card-link')!;
const flip=document.querySelector<HTMLButtonElement>('#flip')!;
let displayedCard:CardDetails|null=null;
let flipped=false;
let cardKey='';
let pinned=false;
let dismissedKey='';
let displayedName='';
const pin=document.querySelector<HTMLButtonElement>('#pin')!;
const close=document.querySelector<HTMLButtonElement>('#close')!;
let hovering=false;
let focused=false;
const isReading=()=>hovering || focused;
let cardSession:string|null=null;
for(const surface of [preview,pin]){
  surface.addEventListener('pointerenter',()=>{hovering=true;});
  surface.addEventListener('pointerleave',()=>{hovering=false;});
  surface.addEventListener('focusin',()=>{focused=true;});
  surface.addEventListener('focusout',event=>{focused=[preview,pin].some(element=>element.contains(event.relatedTarget as Node|null));});
}
let selectedImage:string|null=null;
let imageUrl:string|null=null;
// Session-only: four validated images, at most 12 MiB; never persisted or prefetched.
const imageCache=new Map<string,Blob>();
let imageAbort=new AbortController();
let imageDownload:{url:string;session:string|null;controller:AbortController;promise:Promise<Blob>}|null=null;
function cancelImageDownload(){imageDownload?.controller.abort();imageDownload=null;}
let expiry:ReturnType<typeof setTimeout>|undefined;
function clearPreview(){
  if(!cardKey && !selectedImage && !imageUrl)return;
  clearTimeout(expiry);cardKey='';cardSession=null;pinned=false;displayedName='';pin.disabled=true;pin.title='Pin card';pin.setAttribute('aria-label','Pin card');pin.setAttribute('aria-pressed','false');hovering=false;focused=false;selectedImage=null;imageAbort.abort();imageAbort=new AbortController();
  displayedCard=null;flipped=false;flip.hidden=true;
  if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl=null;
  heading.hidden=false;description.hidden=false;image.hidden=true;image.removeAttribute('src');preview.hidden=true;link.hidden=true;link.removeAttribute('href');
}
function dismissPreview(){
  if(!cardKey)return;
  dismissedKey=cardKey;clearPreview();heading.textContent='Preview dismissed.';stop.focus();
}

pin.addEventListener('click',()=>{
  if(!cardKey)return;
  if(pinned){revision++;clearPreview();void refresh();return;}
  pinned=true;clearTimeout(expiry);pin.title='Unpin card';pin.setAttribute('aria-label','Unpin card');pin.setAttribute('aria-pressed','true');
  document.querySelector<HTMLElement>('#mode')!.textContent='Pinned';
});
window.addEventListener('keydown',event=>{
  if(event.key==='Escape' && cardKey){event.preventDefault();dismissPreview();}
});
async function loadImage(){
  if(!selectedImage || imageButton.disabled)return;
  const key=cardKey,url=selectedImage,signal=imageAbort.signal;
  imageButton.disabled=true;imageButton.hidden=true;imageStatus.textContent=displayedName;
  try {
    let blob=imageCache.get(url);
    if(!blob){
      if(!imageDownload || imageDownload.url!==url || imageDownload.session!==session){
        cancelImageDownload();const controller=new AbortController();
        imageDownload={url,session,controller,promise:loadCardImage(url,controller.signal)};
      }
      blob=await imageDownload.promise;
    }
    if(signal.aborted || key!==cardKey)return;
    imageUrl=URL.createObjectURL(blob);image.src=imageUrl;
    await image.decode();
    if(signal.aborted || key!==cardKey)return;
    if(image.naturalWidth>4096 || image.naturalHeight>4096)throw new Error('Image dimensions unsupported');
    imageCache.delete(url);imageCache.set(url,blob);
    if(imageCache.size>4)imageCache.delete(imageCache.keys().next().value!);
    image.hidden=false;imageStatus.textContent='';
  }catch {
    if(signal.aborted || key!==cardKey)return;
    if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl=null;image.hidden=true;image.removeAttribute('src');
    cancelImageDownload();imageStatus.textContent=`${displayedName} · image unavailable`;imageButton.disabled=false;imageButton.hidden=false;
  }
}
imageButton.addEventListener('click',()=>void loadImage());
function showFace(){
  if(!displayedCard)return;
  const face=flipped?displayedCard.otherFace:displayedCard;
  if(!face)return;
  imageAbort.abort();imageAbort=new AbortController();
  if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl=null;
  image.hidden=true;image.removeAttribute('src');
  selectedImage=face.imageUrl;displayedName=face.name;
  if(imageDownload && imageDownload.url!==selectedImage)cancelImageDownload();
  image.alt=`Full card: ${face.name}`;heading.textContent=face.name;
  flip.hidden=!displayedCard.otherFace;
  flip.title=`Show ${flipped?displayedCard.name:displayedCard.otherFace?.name}`;
  flip.setAttribute('aria-label',flip.title);
  imageButton.hidden=true;imageButton.disabled=false;
  imageStatus.textContent=selectedImage?'':`${face.name} · image unavailable`;
  if(selectedImage)void loadImage();
}
flip.addEventListener('click',()=>{
  if(!displayedCard?.otherFace)return;
  flipped=!flipped;showFace();
});
function render(result:PanelState) {
  if(result.session!==session || result.phase==='stopped'){cancelImageDownload();imageCache.clear();}
  session=result.session; stop.disabled=session===null;recognitionPaused=result.recognitionPaused;
  outlinesEnabled=result.outlines?.enabled??false;
  outlines.hidden=result.runtime.phase==='disabled' || session===null;outlines.disabled=!result.outlines?.available || !!result.outlines?.failed;
  outlines.title=outlinesEnabled?'Hide card outlines':'Show card outlines';outlines.setAttribute('aria-label',outlines.title);outlines.setAttribute('aria-pressed',String(outlinesEnabled));
  pause.hidden=result.runtime.phase==='disabled' || session===null;pause.disabled=result.outlines?.failed??false;pause.title=recognitionPaused?'Resume recognition':'Pause recognition';pause.setAttribute('aria-label',pause.title);pause.title=recognitionPaused?'Resume recognition':'Pause recognition (capture stays on)';pause.setAttribute('aria-pressed',String(recognitionPaused));document.body.dataset.paused=String(recognitionPaused);
  document.body.dataset.phase=result.phase;
  const active=result.phase==='ready';
  let statusText=active ? (recognitionPaused?'Recognition paused · capture still on':'Local capture on') : result.phase==='paused' ? 'Paused' : result.phase==='starting' ? 'Connecting' : 'Capture off';
  heading.textContent=active ? 'Move over a card.' : result.phase==='paused' ? 'Ready when you return.' : 'A closer look at every card.';
  description.textContent=active ? (result.runtime.phase==='disabled'?'Your tab is being captured locally. Card recognition is not connected in this capture-only build.':'Hover a face-up card in the video. Overlapping or uncertain cards may remain unidentified.') : result.phase==='paused' ? 'Selection pauses while you use another tab.' : 'Click Scryframe in the toolbar on a video tab to start.';
  document.querySelector<HTMLElement>('#mode')!.textContent='';
  const found=result.recognition;
  const previewBlocked=result.runtime.phase==='loading' || result.runtime.phase==='failed' || found.kind==='failed' || result.outlines?.failed;
  if(previewBlocked)clearPreview();
  const incomingKey=found.card?`${result.session}:${found.card.id}`:'';
  if(incomingKey!==dismissedKey)dismissedKey='';
  const sameSession=cardKey && cardSession===result.session;
  if(pinned && sameSession && (active || result.phase==='paused')){
    heading.textContent=displayedName;
    document.querySelector<HTMLElement>('#mode')!.textContent='Pinned';
  }else if(isReading() && active && sameSession && incomingKey!==cardKey){
    heading.textContent=displayedName;
    document.querySelector<HTMLElement>('#mode')!.textContent='Kept open while you read';
  }else if(!previewBlocked && active && result.geometryReady && found.kind==='match' && found.card && incomingKey!==dismissedKey){
    const card=found.card,key=`${result.session}:${card.id}`;
    if(cardKey!==key){clearPreview();cardKey=key;cardSession=result.session;displayedCard=card;showFace();}
    preview.hidden=false;pin.disabled=false;heading.textContent=displayedName;
    link.hidden=!card.pageUrl;if(card.pageUrl)link.href=card.pageUrl;
    clearTimeout(expiry);expiry=setTimeout(()=>{if(isReading()){document.querySelector<HTMLElement>('#mode')!.textContent='Kept open while you read';}else{clearPreview();heading.textContent='Move over a card.';}},result.validForMs);
  }else if(isReading() && active && cardKey && cardSession===result.session){
    document.querySelector<HTMLElement>('#mode')!.textContent='Kept open while you read';
  }else{
    clearPreview();
    if(active && result.runtime.phase!=='disabled')heading.textContent=({ambiguous:'Overlapping cards.',unknown:'Card not identified.',processing:'Looking at this card…',failed:'Recognition unavailable.',idle:'Move over a card.',match:'Move over a card.'})[found.kind];
  }
  if(active && !result.geometryReady && !pinned){clearPreview();heading.textContent='Waiting for the video.';description.textContent='Make sure a video is visible. If access does not return, stop and start Scryframe.';}
  if(active && preview.hidden && result.notice && !recognitionPaused){heading.textContent='This video can’t be read.';}
  if(recognitionPaused && preview.hidden)heading.textContent=result.outlines?.failed?'Restart Scryframe.':'Paused.';
  heading.hidden=!preview.hidden;description.hidden=!preview.hidden;
  const formatStatus=document.querySelector<HTMLElement>('#format-status')!;
  const format=Object.entries(runtimeFormats).find(([,config])=>config?.releaseId===result.runtime.releaseId)?.[0];
  const restriction=displayedCard?.bannedInFormat?'Banned':displayedCard?.restrictedInFormat?(format==='duel'?'Banned as commander':'Restricted'):null;
  formatStatus.hidden=!restriction || !format;
  formatStatus.textContent=restriction && format?`${restriction} in ${format==='duel'?'Duel Commander':format[0]!.toUpperCase()+format.slice(1)}`:'';
  if(session && preview.hidden && result.runtime.phase==='loading'){heading.textContent='Preparing recognition…';description.textContent='This takes a few seconds.';}
  else if(session && preview.hidden && result.runtime.phase==='failed'){heading.textContent='Couldn’t start recognition.';description.textContent='Stop and start Scryframe to try again.';}
  else if(!active && result.phase==='stopped'){heading.textContent='Ready when you are.';description.textContent='Start Scryframe from the toolbar on a video.';}
  else if(session && preview.hidden && result.outlines?.failed){heading.textContent='Scryframe lost the video.';description.textContent='Stop and start Scryframe again.';}
  else if(active && preview.hidden && result.notice && !recognitionPaused){description.textContent=result.notice==='embedded'?'It is embedded from another site. Open the video on its own page (YouTube or Twitch) and start Scryframe there.':'This player zooms, rotates or crops the video. Reset the zoom, or try the normal or theatre view.';}
  else if(active && preview.hidden && found.kind==='failed'){heading.textContent='Recognition unavailable.';description.textContent='Stop and start Scryframe to try again.';}
  else if(active && preview.hidden && result.geometryReady && result.runtime.phase==='ready'){description.textContent=recognitionPaused?'Resume to identify cards.':({ambiguous:'Move onto an exposed part of one card.',unknown:'Try another card or a clearer frame.',processing:'Keep the pointer still for a moment.',idle:'Hover a card in the video.',match:'Hover a card in the video.',failed:'Stop and start Scryframe to try again.'})[found.kind];}
  if(!preview.hidden && displayedName)statusText=displayedName;
  if(status.textContent!==statusText)status.textContent=statusText;
}
let failures=0;
async function refresh() {
  if (pending || stopping) return;
  pending=true;
  const readRevision=revision;
  try {
    const result:unknown=await chrome.runtime.sendMessage({target:'background',type:'panel-read'});
    if (readRevision!==revision) return;
    if (!panelState(result)) throw new Error('Preview connection unavailable');
    failures=0;render(result);
  } catch {
    if (readRevision!==revision) return;
    // One lost read while the background restarts is normal; only a run of them is worth showing.
    if(++failures<5)return;
    clearPreview();stop.disabled=session===null;pause.disabled=true;outlines.disabled=true;document.body.dataset.phase='failed';
    status.textContent='Connection unavailable';heading.hidden=false;description.hidden=false;heading.textContent='Connection unavailable.';
    description.textContent=session?'Scryframe isn’t responding. You can still stop it.':'Click the Scryframe toolbar button to start again.';
  } finally {pending=false;}
}
outlines.addEventListener('click',async()=>{
  if(!session || stopping || outlines.disabled)return;
  const controlRevision=++revision;outlines.disabled=true;
  try{
    const result:unknown=await chrome.runtime.sendMessage({target:'background',type:'panel-outlines',session,enabled:!outlinesEnabled});
    if(controlRevision!==revision)return;
    if(!panelState(result))throw new Error('Outline change not confirmed');render(result);
  }catch{if(controlRevision!==revision)return;description.textContent='Couldn’t change outlines. Try again.';outlines.disabled=false;}
});
pause.addEventListener('click',async()=>{
  if(!session || stopping || pause.disabled)return;
  const pauseRevision=++revision;pause.disabled=true;
  try {
    const result:unknown=await chrome.runtime.sendMessage({target:'background',type:'panel-pause',session,paused:!recognitionPaused});
    if(pauseRevision!==revision)return;
    if(!panelState(result))throw new Error('Pause not confirmed');
    render(result);
  }catch {if(pauseRevision!==revision)return;description.textContent='Couldn’t pause or resume. Try again.';pause.disabled=false;}
});
async function stopCapture():Promise<boolean>{
  if (stopping) return false;
  if (!session) return true;
  stopping=true; revision++; stop.disabled=true;cancelImageDownload();imageCache.clear();clearPreview();heading.textContent='Stopping…';description.textContent='';
  try {
    const result:unknown=await chrome.runtime.sendMessage({target:'background',type:'panel-stop',session});
    if (!panelState(result)) throw new Error('Stop not confirmed');
    if(result.phase!=='stopped')throw new Error('Stop not confirmed');
    render(result);return true;
  } catch {
    heading.textContent='Couldn’t stop.';description.hidden=false;
    description.textContent='Click the Scryframe toolbar button and choose Stop.';
    stop.disabled=session===null;return false;
  } finally {stopping=false;}
}
stop.addEventListener('click',()=>stopCapture());
close.addEventListener('click',async()=>{
  if(close.disabled)return;
  close.disabled=true;
  try{
    if(!await stopCapture())return;
    const current=await chrome.windows.getCurrent();
    if(current.id===undefined)throw new Error('Window unavailable');
    await closePreview(current.id);
  }catch{heading.hidden=false;description.hidden=false;heading.textContent='Could not close the panel.';description.textContent='Use the browser’s close button.';}
  finally{close.disabled=false;}
});
let previewPort:chrome.runtime.Port|null=null;
let hidden=false;
void chrome.windows.getCurrent().then(current=>{
  if(hidden || current.id===undefined || current.id<0)return;
  const port=chrome.runtime.connect({name:'scryframe-preview'});previewPort=port;
  port.onDisconnect.addListener(()=>{
    previewPort=null;
    // Fail closed if the background connection disappears while this preview is active.
    if(session)void chrome.runtime.sendMessage({target:'background',type:'panel-stop',session}).catch(()=>{});
  });
  port.onMessage.addListener(()=>void refresh());
  port.postMessage({windowId:current.id});
}).catch(()=>{});
void refresh();
// ponytail: 10 Hz polling kept, skipped while the panel is hidden. Push updates if it ever shows in a profile.
const timer=setInterval(()=>{if(!document.hidden)void refresh();},100);
window.addEventListener('pagehide',()=>{hidden=true;previewPort?.disconnect();clearInterval(timer);cancelImageDownload();imageCache.clear();clearPreview();},{once:true});
