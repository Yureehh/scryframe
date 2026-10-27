import {cardImageUrl} from './recognition.js';
export async function loadCardImage(url:string,signal:AbortSignal,fetcher:typeof fetch=fetch):Promise<Blob>{
  if(!cardImageUrl(url))throw new Error('Unsupported card image');
  const response=await fetcher(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]),credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store'});
  const mime=response.headers.get('content-type')?.split(';')[0];
  if(!response.ok || !response.body || !mime || !['image/jpeg','image/png','image/webp'].includes(mime))throw new Error('Card image unavailable');
  const maximum=3*1024*1024,reader=response.body.getReader(),chunks:Uint8Array<ArrayBuffer>[]=[];let size=0;
  try {
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>maximum)throw new Error('Card image too large');chunks.push(new Uint8Array(value));}
  }finally{await reader.cancel().catch(()=>{});}
  if(!size)throw new Error('Empty card image');
  return new Blob(chunks,{type:mime});
}
