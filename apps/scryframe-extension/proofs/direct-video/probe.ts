// Serialized by executeScript: keep the injected function self-contained.
export async function runProof(token:string){
  const video=document.querySelector<HTMLVideoElement>('#video');
  const outline=document.querySelector<HTMLElement>('.outline');
  if(location.href!=='http://127.0.0.1:8128/' || !video || !outline || video.videoWidth!==320 || video.videoHeight!==180 || !video.paused)throw Error('Owned paused fixture required');
  const previous=outline.style.visibility,canvas=document.createElement('canvas');canvas.width=320;canvas.height=180;
  const ctx=canvas.getContext('2d')!;
  const times:number[]=[];let clean=false;
  try{
    for(const sequence of [1,2]){
      outline.style.visibility=sequence===1?'hidden':'visible';
      await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
      const start=performance.now();ctx.drawImage(video,0,0);
      const png=canvas.toDataURL('image/png');if(png.length>90_000)throw Error('Frame exceeds proof cap');
      const reply:unknown=await Promise.race([chrome.runtime.sendMessage({type:'proof-frame',token,sequence,png}),new Promise((_,reject)=>setTimeout(()=>reject(Error('Transport deadline')),5000))]);
      if(!reply || typeof reply!=='object' || !('accepted' in reply) || reply.accepted!==true)throw Error('Frame rejected');
      clean='samePixels' in reply && reply.samePixels===true;times.push(performance.now()-start);
    }
  }finally{outline.style.visibility=previous;canvas.width=0;}
  const foreign=document.createElement('video');foreign.muted=true;foreign.preload='auto';foreign.src='http://127.0.0.1:8129/fixture.mp4';
  const taint=document.createElement('canvas');taint.width=320;taint.height=180;let blocked=false;
  try{
    await new Promise<void>((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Media deadline')),5000);foreign.onloadeddata=()=>{clearTimeout(timer);resolve();};foreign.onerror=()=>{clearTimeout(timer);reject(Error('Media failed'));};});
    const foreignCtx=taint.getContext('2d')!;
    try{foreignCtx.drawImage(foreign,0,0);foreignCtx.getImageData(0,0,1,1);}catch(error){if(!(error instanceof DOMException) || error.name!=='SecurityError')throw error;blocked=true;}
  }finally{foreign.removeAttribute('src');foreign.load();taint.width=0;}
  return {sameSourcePixelsThroughExtensionWorker:clean,crossOriginPixelReadBlocked:blocked,sourceEncodeTransportDecodeMs:times,scope:'Owned 320×180 fixture only; no production inference integration or tab-capture exclusion'};
}
