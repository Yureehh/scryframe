import {writeFile,mkdir,unlink} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
// Reconstruct exact original bank bytes: no quantization or changed release pins.
export async function sharePackage(output,variants){
  const storage={files:{},banks:{},pool:null},rows=[],ids=new Map(),written=new Set();
  await mkdir(join(output,'shared'));
  // Mozilla caps the unpacked package at 250 MiB (and its linter refuses text files over 5 MB): large JSON travels gzip-compressed.
  const gzipFrom=1024*1024;
  async function store(bytes,extension){
    const sha256=hash(bytes),path=`shared/${sha256}.${extension}`,packed=extension==='json' && bytes.length>gzipFrom?gzipSync(bytes,{level:9}):null;
    if(!written.has(path)){await writeFile(join(output,packed?`${path}.gz`:path),packed??bytes,{flag:'wx'});written.add(path);}
    return {path,bytes:bytes.length,sha256,...(packed?{gzip:{bytes:packed.length,sha256:hash(packed)}}:{})};
  }
  for(const variant of variants)for(const [name,bytes] of variant.data){
    const path=`${variant.assetRoot}/${name}`;
    if(name!=='bank.json'){storage.files[path]=await store(bytes,name.endsWith('.json')?'json':'bin');continue;}
    const text=bytes.toString('utf8'),bank=JSON.parse(text);
    if(!Array.isArray(bank.entries) || bank.entries.length>100000)throw Error('Invalid shared bank input');
    const marker=/"entries"\s*:\s*\[/.exec(text);
    if(!marker)throw Error('Unsupported bank serialization');
    const start=marker.index+marker[0].length-1,end=text.indexOf(']',start),pretty=text[start+1]==='\n';
    const head=text.slice(0,start+1)+(pretty?'\n':''),tail=(pretty?'\n ':'')+text.slice(end);
    const indices=bank.entries.map(row=>{
      const content=JSON.stringify(row);
      if(!ids.has(content)){ids.set(content,rows.length);rows.push(content);}
      return ids.get(content);
    });
    const render=row=>pretty?'  '+JSON.stringify(JSON.parse(row),null,1).replaceAll('\n','\n  '):row;
    if(Buffer.compare(Buffer.from(head+indices.map(i=>render(rows[i])).join(pretty?',\n':',')+tail),bytes)!==0)throw Error('Shared bank roundtrip differs');
    storage.banks[path]=await store(Buffer.from(JSON.stringify({head,tail,indices,pretty})),'json');
  }
  storage.pool=await store(Buffer.from(JSON.stringify(rows)),'json');
  if(storage.pool.bytes>64*1024*1024)throw Error('Shared bank pool too large');
  for(const variant of variants)for(const name of variant.data.keys())await unlink(join(output,variant.assetRoot,name));
  await writeFile(join(output,'runtime-storage.js'),`export const runtimeStorage=${JSON.stringify(storage)};\n`);
  return {rows:rows.length,files:written.size,poolBytes:storage.pool.bytes};
}
