import * as ort from 'onnxruntime-web/wasm';
const scope=self as unknown as {onmessage:((event:MessageEvent)=>void)|null;postMessage:(value:unknown)=>void};
let session:ort.InferenceSession|null=null;
let busy=false;
const hash=async(bytes:Uint8Array|Uint8ClampedArray)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(bytes))),v=>v.toString(16).padStart(2,'0')).join('');
scope.onmessage=event=>{
 const m=event.data as unknown;
 if(busy || !m || typeof m!=='object' || !('type' in m))return;
 busy=true;
 void (async()=>{
  try{
   if(m.type==='initialize' && Object.keys(m).length===1 && !session){
    ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
    ort.env.wasm.wasmPaths=new URL('./',import.meta.url).href;
    const response=await fetch(new URL('double-float32.onnx',import.meta.url));
    const bytes=new Uint8Array(await response.arrayBuffer());
    if(!response.ok || bytes.length!==130 || await hash(bytes)!=='36d14300e95cff82e48a3c7fe6089d660497b495edbc062adb155dab0bd200ac')throw Error('Unverified graph');
    session=await ort.InferenceSession.create(bytes,{executionProviders:['wasm']});
    scope.postMessage({ready:true});return;
   }
   if(m.type!=='frame' || Object.keys(m).length!==2 || !('bytes' in m) || !(m.bytes instanceof Uint8Array) || m.bytes.length>65_536 || !session)throw Error('Invalid frame');
   const bitmap=await createImageBitmap(new Blob([new Uint8Array(m.bytes)],{type:'image/png'}));
   try{
    if(bitmap.width!==320 || bitmap.height!==180)throw Error('Decoded dimensions differ');
    const canvas=new OffscreenCanvas(320,180),ctx=canvas.getContext('2d')!;ctx.drawImage(bitmap,0,0);
    const rgba=ctx.getImageData(0,0,320,180).data;
    const input=Float32Array.from(rgba.slice(0,4),v=>v/255);
    const result=await session.run({x:new ort.Tensor('float32',input,[1,4])});
    const data=result.y?.data;
    if(!(data instanceof Float32Array) || data.length!==4 || !data.every((v,i)=>Number.isFinite(v) && Math.abs(v-2*input[i]!)<1e-6))throw Error('Tensor output differs');
    scope.postMessage({hash:await hash(rgba),tensorVerified:true});
   }finally{bitmap.close();}
  }catch{scope.postMessage({error:'Local proof failed'});}
  finally{busy=false;}
 })();
};
