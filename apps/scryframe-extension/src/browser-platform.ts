declare const __SCRYFRAME_FIREFOX__: boolean;
export const isFirefoxBuild=typeof __SCRYFRAME_FIREFOX__!=='undefined' && __SCRYFRAME_FIREFOX__;
declare const browser:{sidebarAction:{open():Promise<void>;close():Promise<void>}};
let directContext=false;
const runtimePorts=new Map<number,chrome.runtime.Port>();
let owner:chrome.runtime.Port|null=null;
let serial=0;
const pending=new Map<number,{port:chrome.runtime.Port;resolve:(value:unknown)=>void;reject:(error:Error)=>void;timer:ReturnType<typeof setTimeout>}>();
export function capturePortReady(windowId:number):boolean{return runtimePorts.has(windowId);}
export function registerCapturePort(port:chrome.runtime.Port,onLost:()=>void):boolean{
  if(!isFirefoxBuild || port.name!=='scryframe-runtime')return false;
  if(port.sender?.id!==chrome.runtime.id || port.sender.tab || port.sender.url!==chrome.runtime.getURL('panel.html')){port.disconnect();return true;}
  let windowId:number|undefined;
  port.onMessage.addListener((value:unknown)=>{
    if(!value || typeof value!=='object' || Array.isArray(value)){port.disconnect();return;}
    const m=value as Record<string,unknown>;
    if(windowId===undefined){
      if(Object.keys(m).length!==1 || !Number.isSafeInteger(m.windowId) || (m.windowId as number)<0 || runtimePorts.has(m.windowId as number)){port.disconnect();return;}
      windowId=m.windowId as number;runtimePorts.set(windowId,port);return;
    }
    if(Object.keys(m).sort().join(',')!=='id,result' || !Number.isSafeInteger(m.id)){port.disconnect();return;}
    const request=pending.get(m.id as number);
    if(request?.port!==port)return;
    pending.delete(m.id as number);clearTimeout(request.timer);request.resolve(m.result);
  });
  port.onDisconnect.addListener(()=>{
    if(windowId!==undefined && runtimePorts.get(windowId)===port)runtimePorts.delete(windowId);
    for(const [id,request] of pending)if(request.port===port){pending.delete(id);clearTimeout(request.timer);request.reject(Error('Preview runtime disconnected'));}
    if(owner===port){owner=null;onLost();}
  });
  return true;
}
export function captureMessage(message:Record<string,unknown>):Promise<unknown>{
  if(!isFirefoxBuild)return chrome.runtime.sendMessage(message);
  const port=owner;if(!port || pending.size>=16)return Promise.reject(Error('Preview runtime unavailable'));
  return new Promise((resolve,reject)=>{
    const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error('Preview runtime timeout'));},15000);
    pending.set(id,{port,resolve,reject,timer});
    try{port.postMessage({id,message});}catch{pending.delete(id);clearTimeout(timer);reject(Error('Preview runtime disconnected'));}
  });
}
export async function captureContextExists():Promise<boolean>{
  if(isFirefoxBuild)return directContext;
  return (await chrome.runtime.getContexts({contextTypes:[chrome.runtime.ContextType.OFFSCREEN_DOCUMENT]})).length>0;
}
export async function createCaptureContext(windowId?:number){
  if(isFirefoxBuild){
    owner=windowId===undefined?null:runtimePorts.get(windowId)??null;
    const status:unknown=await captureMessage({target:'offscreen',type:'runtime-status'});
    if(!status || typeof status!=='object' || !('phase' in status))throw Error('Preview runtime unavailable');
    directContext=true;return;
  }
  await chrome.offscreen.createDocument({url:'offscreen.html',reasons:[chrome.offscreen.Reason.USER_MEDIA],justification:'Transient local video-only tab capture; no recording or upload'});
}
export async function closeCaptureContext(forceDisconnect=false){
  if(isFirefoxBuild){
    if(forceDisconnect)owner?.disconnect();
    for(const [id,request] of pending)if(request.port===owner){pending.delete(id);clearTimeout(request.timer);request.reject(Error('Capture context stopped'));}
    directContext=false;owner=null;return;
  }
  await chrome.offscreen.closeDocument();
}
export function openPreview(tabId:number):Promise<void>{
  if(isFirefoxBuild)return browser.sidebarAction.open();
  return chrome.sidePanel.open({tabId});
}
export function closePreview(windowId:number):Promise<void>{
  if(isFirefoxBuild)return browser.sidebarAction.close();
  return chrome.sidePanel.close({windowId});
}
