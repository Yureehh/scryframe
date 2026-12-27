import {isFormat,popupTicket,popupRunning,type PopupTicket} from './popup-protocol.js';
import {openPreview} from './browser-platform.js';
const select=document.querySelector<HTMLSelectElement>('#format')!;
const start=document.querySelector<HTMLButtonElement>('#start')!;
const message=document.querySelector<HTMLElement>('#message')!;
const stop=document.querySelector<HTMLButtonElement>('#stop');
function showRunning(running:boolean){if(!stop)return;stop.hidden=!running;start.textContent=running?'Restart with this format':'Start';if(running)message.textContent='Scryframe is on.';}
stop?.addEventListener('click',()=>{
 stop.disabled=true;clearTimeout(refresh);
 void chrome.runtime.sendMessage({target:'background',type:'popup-stop'}).then((result:unknown)=>{
  if((result as {ok?:unknown}|null)?.ok!==true)throw new Error('Stop not confirmed');
  window.close();
 }).catch(()=>{stop.disabled=false;message.textContent='Couldn’t stop. Try again, or close the Scryframe panel.';});
});
let ticket:PopupTicket|null=null;
let bound:PopupTicket|null=null,starting=false,hidden=false;
let refresh:ReturnType<typeof setTimeout>|undefined;
function fail(text:string){clearTimeout(refresh);ticket=null;start.disabled=true;select.disabled=true;message.textContent=text;}
function prepare(){
 clearTimeout(refresh);ticket=null;start.disabled=true;select.disabled=true;
 void chrome.runtime.sendMessage({target:'background',type:'popup-prepare'}).then((value:unknown)=>{
 if(starting || hidden)return;
 if(popupRunning(value)){fail('Scryframe is on in another tab. Open a video page to start it here.');showRunning(true);return;}
 if(!popupTicket(value)){fail('Open a video page to use Scryframe.');return;}
 showRunning(value.running===true);
 if(bound && (bound.tabId!==value.tabId || bound.windowId!==value.windowId || bound.documentId!==value.documentId)){fail('Page changed. Reopen Scryframe to try again.');return;}
 if(value.expires<=Date.now()){fail('Scryframe is unavailable. Please reopen it.');return;}
 ticket=value;
 for(const option of select.options)option.disabled=!value.formats.includes(option.value as PopupTicket['formats'][number]);
 if(!bound){
  let previous:string|null=null;
  try{previous=localStorage.getItem('format');}catch{/* Preferences are optional. */}
  select.value=isFormat(previous) && value.formats.includes(previous)?previous:value.formats[0]!;
  bound=value;
 }
 if(!isFormat(select.value) || !value.formats.includes(select.value)){fail('Format unavailable. Reopen Scryframe to try again.');return;}
 select.disabled=false;start.disabled=false;
 // Renew preparation only while the popup exists; capture still needs its Start gesture.
 refresh=setTimeout(prepare,Math.min(20000,value.expires-Date.now()));
 },()=>{if(!starting && !hidden)fail('Scryframe is unavailable. Please reopen it.');});
}
window.addEventListener('pagehide',()=>{hidden=true;clearTimeout(refresh);});
prepare();
start.addEventListener('click',()=>{
 const target=ticket,format=select.value;
 if(!target || !isFormat(format) || !target.formats.includes(format) || start.disabled)return;
 if(target.expires<=Date.now()){prepare();return;}
 starting=true;clearTimeout(refresh);
 start.disabled=true;select.disabled=true;message.textContent='';
 // Opening the side panel can destroy this popup before its promise settles.
 try{localStorage.setItem('format',format);}catch{/* Preferences are optional. */}
 let opening:Promise<void>;
 try{opening=openPreview(target.tabId);}
 catch{fail('Preview unavailable. Please try again.');return;}
 void opening.catch(()=>fail('Preview unavailable. Please try again.'));
 // The background verifies the panel exists; this request must survive popup teardown.
 void chrome.runtime.sendMessage({target:'background',type:'popup-start',nonce:target.nonce,format}).then((result:unknown)=>{
   if(!result || typeof result!=='object' || Object.keys(result).length!==1 || (result as {ok?:unknown}).ok!==true){fail('Page changed or capture unavailable. Reopen Scryframe to try again.');return;}
   window.close();
 }).catch(()=>fail('Could not start. Reopen Scryframe to try again.'));
});
