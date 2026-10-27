import {runtimeFormats} from './runtime-config.js';
import {loadCardImage} from './card-image.js';
import {panelState, type PanelState} from './panel-protocol.js';
import type {CardDetails} from './recognition.js';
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
  document.querySelector<HTMLElement>('#mode')!.textContent='Pinned reference';
});
window.addEventListener('keydown',event=>{
  if(event.key==='Escape' && cardKey){event.preventDefault();dismissPreview();}
});
async function loadImage(){
  if(!selectedImage || imageButton.disabled)return;
  const key=cardKey,url=selectedImage,signal=imageAbort.signal;
  imageButton.disabled=true;imageButton.hidden=true;imageStatus.textContent='Loading image…';
  try {
    if(!imageDownload || imageDownload.url!==url || imageDownload.session!==session){
      cancelImageDownload();const controller=new AbortController();
      imageDownload={url,session,controller,promise:loadCardImage(url,controller.signal)};
    }
    const blob=await imageDownload.promise;
    if(signal.aborted || key!==cardKey)return;
    imageUrl=URL.createObjectURL(blob);image.src=imageUrl;
    await image.decode();
    if(signal.aborted || key!==cardKey)return;
    if(image.naturalWidth>4096 || image.naturalHeight>4096)throw new Error('Image dimensions unsupported');
    image.hidden=false;imageStatus.textContent='';
  }catch {
    if(signal.aborted || key!==cardKey)return;
    if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl=null;image.hidden=true;image.removeAttribute('src');
    cancelImageDownload();imageStatus.textContent='Image unavailable.';imageButton.disabled=false;imageButton.hidden=false;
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
  imageStatus.textContent=selectedImage?'':'Image unavailable.';
  if(selectedImage)void loadImage();
}
flip.addEventListener('click',()=>{
  if(!displayedCard?.otherFace)return;
  flipped=!flipped;showFace();
});
function render(result:PanelState) {
  if(result.session!==session || result.phase==='stopped')cancelImageDownload();
  session=result.session; stop.disabled=session===null;recognitionPaused=result.recognitionPaused;
  outlinesEnabled=result.outlines?.enabled??false;
  outlines.hidden=result.runtime.phase==='disabled' || session===null;outlines.disabled=!result.outlines?.available || !!result.outlines?.failed;
  outlines.title=outlinesEnabled?'Hide card outlines':'Show card outlines';outlines.setAttribute('aria-label',outlines.title);outlines.setAttribute('aria-pressed',String(outlinesEnabled));
  pause.hidden=result.runtime.phase==='disabled' || session===null;pause.disabled=result.outlines?.failed??false;pause.title=recognitionPaused?'Resume recognition':'Pause recognition';pause.setAttribute('aria-label',pause.title);pause.title=recognitionPaused?'Resume recognition':'Pause recognition (capture stays on)';pause.setAttribute('aria-pressed',String(recognitionPaused));document.body.dataset.paused=String(recognitionPaused);
  document.body.dataset.phase=result.phase;
  const active=result.phase==='ready';
  const statusText=active ? (recognitionPaused?'Recognition paused · capture still on':'Local capture on') : result.phase==='paused' ? 'Paused' : result.phase==='starting' ? 'Connecting' : 'Capture off';
  if(status.textContent!==statusText)status.textContent=statusText;
  heading.textContent=active ? 'Capture is ready.' : result.phase==='paused' ? 'Ready when you return.' : 'A closer look at every card.';
  description.textContent=active ? (result.runtime.phase==='disabled'?'Your tab is being captured locally. Card recognition is not connected in this capture-only build.':'Hover a face-up card in the video. Overlapping or uncertain cards may remain unidentified.') : result.phase==='paused' ? 'Selection pauses while you use another tab.' : 'Click Scryframe in the toolbar on a video tab to start.';
  document.querySelector<HTMLElement>('#mode')!.textContent='';
  const found=result.recognition;
  const incomingKey=found.card?`${result.session}:${found.card.id}`:'';
  if(incomingKey!==dismissedKey)dismissedKey='';
  const sameSession=cardKey && cardSession===result.session;
  if(pinned && sameSession && (active || result.phase==='paused')){
    heading.textContent=displayedName;
    document.querySelector<HTMLElement>('#mode')!.textContent='Pinned reference';
  }else if(isReading() && active && sameSession && incomingKey!==cardKey){
    heading.textContent=displayedName;
    document.querySelector<HTMLElement>('#mode')!.textContent='Reference · no longer live';
  }else if(active && result.geometryReady && found.kind==='match' && found.card && incomingKey!==dismissedKey){
    const card=found.card,key=`${result.session}:${card.id}`;
    if(cardKey!==key){clearPreview();cardKey=key;cardSession=result.session;displayedCard=card;showFace();}
    preview.hidden=false;pin.disabled=false;heading.textContent=displayedName;
    link.hidden=!card.pageUrl;if(card.pageUrl)link.href=card.pageUrl;
    clearTimeout(expiry);expiry=setTimeout(()=>{if(isReading()){document.querySelector<HTMLElement>('#mode')!.textContent='Reference · no longer live';}else{clearPreview();heading.textContent='Move over a card.';}},result.validForMs);
  }else if(isReading() && active && cardKey && cardSession===result.session){
    document.querySelector<HTMLElement>('#mode')!.textContent='Reference · no longer live';
  }else{
    clearPreview();
    if(active && result.runtime.phase!=='disabled')heading.textContent=({ambiguous:'Overlapping cards.',unknown:'Card not identified.',processing:'Looking at this card…',failed:'Recognition unavailable.',idle:'Move over a card.',match:'Move over a card.'})[found.kind];
  }
  if(active && !result.geometryReady && !pinned){clearPreview();heading.textContent='Waiting for the video.';description.textContent='Play the video to refresh capture geometry. If it remains unavailable, stop and restart Scryframe.';}
  if(recognitionPaused && preview.hidden)heading.textContent=result.outlines?.failed?'Restart Scryframe.':'Paused.';
  heading.hidden=!preview.hidden;description.hidden=!preview.hidden;
  const formatStatus=document.querySelector<HTMLElement>('#format-status')!;
  const format=Object.entries(runtimeFormats).find(([,config])=>config?.releaseId===result.runtime.releaseId)?.[0];
  formatStatus.hidden=!displayedCard?.bannedInFormat || !format;
  formatStatus.textContent=displayedCard?.bannedInFormat && format?`Banned in ${format[0]!.toUpperCase()}${format.slice(1)}`:'';
  if(active && preview.hidden && result.runtime.phase==='loading'){heading.textContent='Preparing recognition…';description.textContent='This may take a moment the first time.';}
  else if(active && preview.hidden && result.runtime.phase==='failed'){heading.textContent='Couldn’t start recognition.';description.textContent='Stop and start Scryframe to try again.';}
  else if(!active && result.phase==='stopped'){heading.textContent='Ready when you are.';description.textContent='Start Scryframe from the toolbar on a video.';}
  else if(active && preview.hidden && result.geometryReady && result.runtime.phase==='ready'){description.textContent=result.outlines?.failed?'Video access changed. Stop and start Scryframe again.':recognitionPaused?'Resume to identify cards.':'Hover a card in the video.';}
}
async function refresh() {
  if (pending || stopping) return;
  pending=true;
  const readRevision=revision;
  try {
    const result:unknown=await chrome.runtime.sendMessage({target:'background',type:'panel-read'});
    if (readRevision!==revision) return;
    if (!panelState(result)) throw new Error('Preview connection unavailable');
    render(result);
  } catch {
    if (readRevision!==revision) return;
    clearPreview();stop.disabled=session===null;pause.disabled=true;outlines.disabled=true;document.body.dataset.phase='failed';
    status.textContent='Connection unavailable';heading.hidden=false;description.hidden=false;heading.textContent='Connection unavailable.';
    description.textContent=session?'Status unavailable. Stop remains available.':'Use the Scryframe toolbar button to stop or reconnect.';
  } finally {pending=false;}
}
outlines.addEventListener('click',async()=>{
  if(!session || stopping || outlines.disabled)return;
  const controlRevision=++revision;outlines.disabled=true;
  try{
    const result:unknown=await chrome.runtime.sendMessage({target:'background',type:'panel-outlines',session,enabled:!outlinesEnabled});
    if(controlRevision!==revision)return;
    if(!panelState(result))throw new Error('Outline change not confirmed');render(result);
  }catch{if(controlRevision!==revision)return;description.textContent='Could not change outlines. Stop remains available.';outlines.disabled=false;}
});
pause.addEventListener('click',async()=>{
  if(!session || stopping || pause.disabled)return;
  const pauseRevision=++revision;pause.disabled=true;
  try {
    const result:unknown=await chrome.runtime.sendMessage({target:'background',type:'panel-pause',session,paused:!recognitionPaused});
    if(pauseRevision!==revision)return;
    if(!panelState(result))throw new Error('Pause not confirmed');
    render(result);
  }catch {if(pauseRevision!==revision)return;description.textContent='Could not change recognition pause. Stop remains available.';pause.disabled=false;}
});
async function stopCapture():Promise<boolean>{
  if (stopping) return false;
  if (!session) return true;
  stopping=true; revision++; stop.disabled=true;cancelImageDownload();clearPreview();heading.textContent='Stopping…';description.textContent='';
  try {
    const result:unknown=await chrome.runtime.sendMessage({target:'background',type:'panel-stop',session});
    if (!panelState(result)) throw new Error('Stop not confirmed');
    if(result.phase!=='stopped')throw new Error('Stop not confirmed');
    render(result);return true;
  } catch {
    heading.textContent='Stop not confirmed.';description.hidden=false;
    description.textContent='Could not confirm Stop. Use the Scryframe toolbar button to retry.';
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
    await chrome.sidePanel.close({windowId:current.id});
  }catch{heading.hidden=false;description.hidden=false;heading.textContent='Could not close the panel.';description.textContent='Use the browser’s close button.';}
  finally{close.disabled=false;}
});
void refresh();
const timer=setInterval(()=>void refresh(),200);
window.addEventListener('pagehide',()=>{clearInterval(timer);cancelImageDownload();clearPreview();},{once:true});
