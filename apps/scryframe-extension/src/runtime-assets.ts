import type {RuntimeConfig} from './runtime-protocol.js';
export function pinnedFetch(config:RuntimeConfig,root:string,fetcher:typeof fetch=fetch) {
  const allowed=new Map(Object.entries(config.files).map(([path,pin])=>[new URL(path,root).href,pin]));
  return async(url:string)=>{
    const pin=allowed.get(url);
    if(!pin)throw new Error('Unapproved runtime asset');
    const response=await fetcher(url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
    if(!response.ok || !response.body)throw new Error('Runtime asset unavailable');
    const reader=response.body.getReader();const bytes=new Uint8Array(pin.bytes);let size=0;
    try {
      while(true){
        const {done,value}=await reader.read();if(done)break;
        size+=value.byteLength;if(size>pin.bytes)throw new Error('Runtime asset size mismatch');
        bytes.set(value,size-value.byteLength);
      }
    } finally {await reader.cancel().catch(()=>{});}
    if(size!==pin.bytes)throw new Error('Runtime asset size mismatch');
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
    if(hash!==pin.sha256)throw new Error('Runtime asset hash mismatch');
    return {ok:true,status:200,arrayBuffer:async()=>bytes.buffer};
  };
}
