import {isViewport,type PointerSample} from './geometry.js';
import {videoSourceFrame,type VideoSourceFrame} from './video-source.js';
export type TabSourceFrame=Omit<VideoSourceFrame,'source'>&{source:'tab'};
declare const browser:{tabs:{captureVisibleTab(windowId:number,options:{format:'png';scale:number}):Promise<string>}};
export async function captureTabFrame(tabId:number,windowId:number,documentId:string,sample:PointerSample):Promise<TabSourceFrame|null>{
  async function stillBound(){
    const [tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true});
    if(tab?.id!==tabId || tab.windowId!==windowId || !tab.url || !/^https?:\/\//.test(tab.url))return false;
    const [current]=await chrome.scripting.executeScript({target:{tabId,documentIds:[documentId]},world:'ISOLATED',func:()=>({width:innerWidth,height:innerHeight})});
    return current?.documentId===documentId && isViewport(current.result) && current.result.width===sample.viewportWidth && current.result.height===sample.viewportHeight;
  }
  try{
    if(!isViewport({width:sample.viewportWidth,height:sample.viewportHeight}) || !(await stillBound()))return null;
    const capturedAt=Date.now();
    const png=await browser.tabs.captureVisibleTab(windowId,{format:'png',scale:Math.min(1,1918/sample.viewportWidth,1078/sample.viewportHeight)});
    if(typeof png!=='string' || png.length>12*1024*1024 || !png.startsWith('data:image/png;base64,') || !(await stillBound()))return null;
    const header=Uint8Array.from(atob(png.slice(22,66)),c=>c.charCodeAt(0));
    if(header.byteLength<24)return null;
    const view=new DataView(header.buffer),width=view.getUint32(16),height=view.getUint32(20);
    if(Math.abs(width/height/(sample.viewportWidth/sample.viewportHeight)-1)>.02)return null;
    const frame={source:'video' as const,png,width,height,videoTime:sample.videoTime??0,capturedAt};
    return videoSourceFrame(frame)?{...frame,source:'tab'}:null;
  }catch{return null;}
}
