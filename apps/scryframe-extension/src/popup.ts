import {isFormat,popupTicket,type PopupTicket} from './popup-protocol.js';
import {runtimeCatalogDate} from './runtime-config.js';
const select=document.querySelector<HTMLSelectElement>('#format')!;
const start=document.querySelector<HTMLButtonElement>('#start')!;
const message=document.querySelector<HTMLElement>('#message')!;
if(runtimeCatalogDate)document.querySelector<HTMLElement>('#catalog-info')!.textContent=`Catalog · ${runtimeCatalogDate}`;
let ticket:PopupTicket|null=null;
function fail(text:string){ticket=null;start.disabled=true;select.disabled=true;message.textContent=text;}
void chrome.runtime.sendMessage({target:'background',type:'popup-prepare'}).then((value:unknown)=>{
 if(!popupTicket(value)){fail('Open a video page to use Scryframe.');return;}
 ticket=value;
 for(const option of select.options)option.disabled=!value.formats.includes(option.value as PopupTicket['formats'][number]);
 let previous:string|null=null;
 try{previous=localStorage.getItem('format');}catch{/* Preferences are optional. */}
 select.value=isFormat(previous) && value.formats.includes(previous)?previous:value.formats[0]!;
 select.disabled=false;start.disabled=false;
},()=>fail('Scryframe is unavailable. Please reopen it.'));
start.addEventListener('click',()=>{
 const target=ticket,format=select.value;
 if(!target || !isFormat(format) || !target.formats.includes(format) || start.disabled)return;
 start.disabled=true;select.disabled=true;message.textContent='';
 // Opening the side panel can destroy this popup before its promise settles.
 try{localStorage.setItem('format',format);}catch{/* Preferences are optional. */}
 let opening:Promise<void>;
 try{opening=chrome.sidePanel.open({tabId:target.tabId});}
 catch{fail('Preview unavailable. Please try again.');return;}
 void opening.catch(()=>fail('Preview unavailable. Please try again.'));
 // The background verifies the panel exists; this request must survive popup teardown.
 void chrome.runtime.sendMessage({target:'background',type:'popup-start',nonce:target.nonce,format}).then((result:unknown)=>{
   if(!result || typeof result!=='object' || Object.keys(result).length!==1 || (result as {ok?:unknown}).ok!==true){fail('Page changed or capture unavailable. Reopen Scryframe to try again.');return;}
   window.close();
 }).catch(()=>fail('Could not start. Reopen Scryframe to try again.'));
});
