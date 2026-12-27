type StoredFile={path:string;bytes:number;sha256:string;parts?:number};
export type SharedStorage={files:Record<string,StoredFile>;banks:Record<string,StoredFile>;pool:StoredFile};
// ponytail: files over Mozilla's 5 MB per-file parse limit are stored as plain byte parts; the whole is still sealed by one hash.
export async function readStoredFile(file:StoredFile,root:string,fetcher:typeof fetch,limit:number):Promise<Uint8Array<ArrayBuffer>>{
  if(!/^shared\/[a-f0-9]{64}\.(json|bin)$/.test(file.path) || !/^[a-f0-9]{64}$/.test(file.sha256) || !Number.isSafeInteger(file.bytes) || file.bytes<=0 || file.bytes>limit || (file.parts!==undefined && (!Number.isSafeInteger(file.parts) || file.parts<2 || file.parts>64)))throw Error('Invalid shared asset pin');
  const bytes=new Uint8Array(file.bytes);let size=0;
  for(const path of file.parts?Array.from({length:file.parts},(_,i)=>`${file.path}.${i}.part`):[file.path]){
    const response=await fetcher(new URL(path,root).href,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
    if(!response.ok || !response.body)throw Error('Shared asset unavailable');
    const reader=response.body.getReader();
    try{
      for(;;){const {value,done}=await reader.read();if(done)break;if(size+value.byteLength>bytes.length)throw Error('Shared asset size mismatch');bytes.set(value,size);size+=value.byteLength;}
    }finally{await reader.cancel().catch(()=>{});}
  }
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(size!==file.bytes || digest!==file.sha256)throw Error('Shared asset seal mismatch');
  return bytes;
}
export function sharedAssetReader(storage:SharedStorage,root:string,fetcher:typeof fetch){
  let pool:Promise<string[]>|null=null;
  return async(path:string,maximum:number):Promise<Uint8Array<ArrayBuffer>>=>{
    const ordinary=storage.files[path];
    if(ordinary)return readStoredFile(ordinary,root,fetcher,maximum);
    const recipe=storage.banks[path];if(!recipe)throw Error('Unapproved shared asset');
    const value:unknown=JSON.parse(new TextDecoder().decode(await readStoredFile(recipe,root,fetcher,2*1024*1024)));
    if(!value || typeof value!=='object' || Array.isArray(value))throw Error('Invalid bank recipe');
    const r=value as Record<string,unknown>;
    if(Object.keys(r).sort().join(',')!=='head,indices,pretty,tail' || typeof r.pretty!=='boolean' || typeof r.head!=='string' || typeof r.tail!=='string' || r.head.length+r.tail.length>65536 || !Array.isArray(r.indices) || r.indices.length>100000 || !r.indices.every(i=>Number.isSafeInteger(i) && i>=0))throw Error('Invalid bank recipe');
    if(!pool)pool=(async()=>{
      const rows:unknown=JSON.parse(new TextDecoder().decode(await readStoredFile(storage.pool,root,fetcher,64*1024*1024)));
      if(!Array.isArray(rows) || rows.length>100000 || !rows.every(row=>typeof row==='string' && row.length<=4096))throw Error('Invalid shared bank rows');
      return rows as string[];
    })();
    const rows=await pool,parts=[r.head];let size=r.head.length+r.tail.length;
    for(const index of r.indices){const row=rows[index as number];if(row===undefined)throw Error('Invalid shared bank index');const text=r.pretty?'  '+JSON.stringify(JSON.parse(row),null,1).replaceAll('\n','\n  '):row;size+=text.length+(parts.length>1?(r.pretty?2:1):0);if(size>maximum)throw Error('Reconstructed bank too large');parts.push(text);}
    const bytes=new TextEncoder().encode(parts[0]+parts.slice(1).join(r.pretty?',\n':',')+r.tail);
    if(bytes.length>maximum)throw Error('Reconstructed bank too large');
    return bytes;
  };
}
