import {FIXTURE,frameBytes,type Session} from './protocol.js';
import {runProof} from './probe.js';
let active:Session|null=null;
let generation=0;
chrome.runtime.onMessage.addListener((message:unknown,sender,reply)=>{
  const state=active,bytes=frameBytes(message,sender,chrome.runtime.id,state);
  if(!state || !bytes)return;
  state.busy=true;
  void (async()=>{
    let bitmap:ImageBitmap|undefined;
    try{
      bitmap=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}));
      if(bitmap.width!==320 || bitmap.height!==180)throw Error('Decoded dimensions differ');
      const canvas=new OffscreenCanvas(320,180),ctx=canvas.getContext('2d')!;ctx.drawImage(bitmap,0,0);
      const rgba=ctx.getImageData(0,0,320,180).data;
      const digest=await crypto.subtle.digest('SHA-256',rgba);
      if(active!==state)throw Error('Stale session');
      const hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
      state.sequence++;const samePixels=state.sequence===2 && state.hash===hash;state.hash=hash;
      reply({accepted:true,samePixels});
    }catch{reply({accepted:false});}
    finally{bitmap?.close();state.busy=false;}
  })();return true;
});
chrome.action.onClicked.addListener(tab=>{
  if(tab.id===undefined || tab.url!==FIXTURE)return;
  const tabId=tab.id,epoch=++generation;active=null;
  void (async()=>{
    const binding=await chrome.scripting.executeScript({target:{tabId},world:'ISOLATED',func:()=>true});
    if(epoch!==generation)return;
    const documentId=binding[0]?.documentId;if(!documentId)throw Error('No document binding');
    const state:Session={token:crypto.randomUUID(),tabId,documentId,sequence:0,busy:false};active=state;
    try{
      const result=await chrome.scripting.executeScript({target:{tabId,documentIds:[documentId]},world:'ISOLATED',func:runProof,args:[state.token]});
      if(active!==state)throw Error('Session ended');
      const report=result[0]?.result;
      await chrome.tabs.create({url:chrome.runtime.getURL('result.html')+'?report='+encodeURIComponent(JSON.stringify(report))});
    }finally{if(active===state)active=null;}
  })().catch(async error=>{if(epoch!==generation)return;active=null;await chrome.tabs.create({url:chrome.runtime.getURL('result.html')+'?report='+encodeURIComponent(JSON.stringify({failed:error instanceof Error?error.message:'Proof failed'}))});});
});
chrome.tabs.onRemoved.addListener(tabId=>{if(active?.tabId===tabId)active=null;});
chrome.tabs.onUpdated.addListener((tabId,change)=>{if(active?.tabId===tabId && change.status==='loading')active=null;});
