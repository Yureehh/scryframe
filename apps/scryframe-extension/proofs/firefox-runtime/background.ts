import {FIXTURE,frameBytes,type Session} from '../direct-video/protocol.js';
import {runProof} from '../direct-video/probe.js';
import {probePointer} from './pointer.js';
declare const browser:{sidebarAction:{open():Promise<void>}};
type ProofSession=Session & {worker:Worker;pending:((value:unknown)=>void)|null};
let active:ProofSession|null=null;
let report:Record<string,unknown>={phase:'idle',scope:'Owned synthetic video and tiny graph only'};
let generation=0;
function stop(phase='stopped'){
 generation++;
 const state=active;active=null;
 state?.worker.terminate();state?.pending?.({error:'Session stopped'});
 report={...report,phase,workerTerminated:true};
}
function request(state:ProofSession,message:unknown):Promise<unknown>{
 if(active!==state || state.pending)throw Error('Inactive or busy worker');
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{state.pending=null;reject(Error('Worker deadline'));},10_000);
  state.pending=value=>{clearTimeout(timer);state.pending=null;resolve(value);};
  state.worker.postMessage(message);
 });
}
chrome.runtime.onMessage.addListener((message:unknown,sender,reply)=>{
 if(sender.id===chrome.runtime.id && !sender.tab && sender.url===chrome.runtime.getURL('sidebar.html')){
  if(message && typeof message==='object' && Object.keys(message).length===1 && 'type' in message){
   if(message.type==='stop')stop();
   if(message.type==='stop' || message.type==='status'){reply(report);return;}
  }
  return;
 }
 const state=active,bytes=frameBytes(message,sender,chrome.runtime.id,state);
 if(!state || !bytes)return;
 state.busy=true;
 void (async()=>{
  try{
   const value=await request(state,{type:'frame',bytes});
   if(active!==state || !value || typeof value!=='object' || !('hash' in value) || typeof value.hash!=='string' || !('tensorVerified' in value) || value.tensorVerified!==true)throw Error('Worker frame failed');
   state.sequence++;
   const samePixels=state.sequence===2 && state.hash===value.hash;state.hash=value.hash;
   report={...report,tensorVerified:true,frames:state.sequence};
   reply({accepted:true,samePixels});
  }catch{reply({accepted:false});}
  finally{state.busy=false;}
 })();return true;
});
chrome.action.onClicked.addListener(tab=>{
 if(tab.id===undefined || tab.url!==FIXTURE)return;
 const sidebar=browser.sidebarAction.open();
 stop();const epoch=generation,tabId=tab.id;
 report={phase:'starting',scope:'Owned synthetic video and tiny graph only'};
 void (async()=>{
  await sidebar;
  const bindings=await chrome.scripting.executeScript({target:{tabId},world:'ISOLATED',func:()=>true});
  if(epoch!==generation)return;
  const documentId=bindings[0]?.documentId;if(!documentId)throw Error('Missing document binding');
  const worker=new Worker(chrome.runtime.getURL('worker.js'),{type:'module'});
  const state:ProofSession={token:crypto.randomUUID(),tabId,documentId,sequence:0,busy:false,worker,pending:null};active=state;
  worker.onmessage=e=>state.pending?.(e.data);
  worker.onerror=()=>state.pending?.({error:'Worker failed'});
  const loaded=await request(state,{type:'initialize'});
  if(active!==state)return;
  if(!loaded || typeof loaded!=='object' || !('ready' in loaded) || loaded.ready!==true)throw Error('ONNX initialization failed');
  report={...report,phase:'awaiting-pointer',backend:'wasm'};
  const pointer=await chrome.scripting.executeScript({target:{tabId,documentIds:[documentId]},world:'ISOLATED',func:probePointer});
  if(active!==state)return;
  report={...report,phase:'processing',pointer:pointer[0]?.result};
  const result=await chrome.scripting.executeScript({target:{tabId,documentIds:[documentId]},world:'ISOLATED',func:runProof,args:[state.token]});
  if(active!==state)return;
  report={...report,source:result[0]?.result};stop('complete');
 })().catch(error=>{if(epoch!==generation)return;report={...report,error:error instanceof Error?error.message:'Proof failed'};stop('failed');});
});
chrome.tabs.onRemoved.addListener(tabId=>{if(active?.tabId===tabId)stop();});
chrome.tabs.onUpdated.addListener((tabId,change)=>{if(active?.tabId===tabId && change.status==='loading')stop();});
