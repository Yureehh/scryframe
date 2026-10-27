export const FIXTURE = 'http://127.0.0.1:8128/';
export type Session = {token:string;tabId:number;documentId:string;sequence:number;busy:boolean;hash?:string};
export function frameBytes(message:unknown,sender:chrome.runtime.MessageSender,extensionId:string,state:Session|null):Uint8Array|null {
  if(!state || state.busy || sender.id!==extensionId || sender.tab?.id!==state.tabId || sender.frameId!==0 || sender.documentId!==state.documentId || sender.url!==FIXTURE)return null;
  if(typeof message!=='object' || message===null || Array.isArray(message))return null;
  const m=message as Record<string,unknown>;
  if(Object.keys(m).sort().join(',')!=='png,sequence,token,type' || m.type!=='proof-frame' || m.token!==state.token || m.sequence!==state.sequence+1 || (m.sequence!==1 && m.sequence!==2))return null;
  if(typeof m.png!=='string' || !m.png.startsWith('data:image/png;base64,') || m.png.length>90_000)return null;
  let bytes:Uint8Array;
  try{bytes=Uint8Array.from(atob(m.png.slice(22)),c=>c.charCodeAt(0));}catch{return null;}
  if(bytes.length<33 || bytes.length>65_536)return null;
  const header=[137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82];
  if(!header.every((value,index)=>bytes[index]===value))return null;
  const view=new DataView(bytes.buffer);
  return view.getUint32(16)===320 && view.getUint32(20)===180?bytes:null;
}
