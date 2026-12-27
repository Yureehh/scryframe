export const formats=['modern','standard','pioneer','pauper','legacy','vintage','commander','historic','premodern','duel'] as const;
export type Format=typeof formats[number];
export function isFormat(value:unknown):value is Format{return formats.includes(value as Format);}
export type PopupMessage={target:'background';type:'popup-prepare'}|{target:'background';type:'popup-stop'}|{target:'background';type:'popup-start';nonce:string;format:Format};
export type PopupTicket={nonce:string;tabId:number;windowId:number;documentId:string;expires:number;formats:Format[];running?:true};
// Sent instead of a ticket when Scryframe is on but this page cannot be started on.
export function popupRunning(value:unknown):value is {running:true}{return !!value && typeof value==='object' && Object.keys(value).length===1 && (value as {running?:unknown}).running===true;}
export function fromPopup(sender:chrome.runtime.MessageSender){return sender.id===chrome.runtime.id && !sender.tab && sender.url===chrome.runtime.getURL('popup.html');}
export function popupMessage(value:unknown):value is PopupMessage{
 if(!value || typeof value!=='object' || Array.isArray(value))return false;
 const m=value as Record<string,unknown>;
 if(m.target!=='background')return false;
 if(m.type==='popup-prepare' || m.type==='popup-stop')return Object.keys(m).length===2;
 return m.type==='popup-start' && Object.keys(m).length===4 && typeof m.nonce==='string' && /^[a-f0-9-]{36}$/.test(m.nonce) && isFormat(m.format);
}
export function popupTicket(value:unknown):value is PopupTicket{
 if(!value || typeof value!=='object' || Array.isArray(value))return false;
 const m=value as Record<string,unknown>;
 return Object.keys(m).length===(m.running===undefined?6:7) && (m.running===undefined || m.running===true) && typeof m.nonce==='string' && /^[a-f0-9-]{36}$/.test(m.nonce) && typeof m.tabId==='number' && Number.isSafeInteger(m.tabId) && m.tabId>=0 && typeof m.windowId==='number' && Number.isSafeInteger(m.windowId) && m.windowId>=0 && typeof m.documentId==='string' && m.documentId.length>0 && m.documentId.length<=128 && typeof m.expires==='number' && Number.isSafeInteger(m.expires) && m.expires>0 && Array.isArray(m.formats) && m.formats.length>0 && m.formats.length<=formats.length && m.formats.every(isFormat) && new Set(m.formats).size===m.formats.length;
}
