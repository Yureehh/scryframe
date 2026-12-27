import {writeFile,mkdir,unlink} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
// Reconstruct exact original bank bytes: no quantization or changed release pins.
export async function sharePackage(output,variants){
  const storage={files:{},banks:{},pool:null},rows=[],ids=new Map(),written=new Set();
  await mkdir(join(output,'shared'));
  const partBytes=4*1024*1024; // Mozilla's linter refuses text files over 5 MB
  async function store(bytes,extension){
    const sha256=hash(bytes),path=`shared/${sha256}.${extension}`,parts=extension==='json' && bytes.length>partBytes?Math.ceil(bytes.length/partBytes):0;
    if(!written.has(path)){
      if(parts)for(let i=0;i<parts;i++)await writeFile(join(output,`${path}.${i}.part`),bytes.subarray(i*partBytes,(i+1)*partBytes),{flag:'wx'});
      else await writeFile(join(output,path),bytes,{flag:'wx'});
      written.add(path);
    }
    return {path,bytes:bytes.length,sha256,...(parts?{parts}:{})};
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
