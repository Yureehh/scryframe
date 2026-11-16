// Serialized by executeScript; only the owned fixture may participate.
export async function probePointer(){
 const video=document.querySelector<HTMLVideoElement>('#video');
 if(location.href!=='http://127.0.0.1:8128/' || !video || video.videoWidth!==320 || video.videoHeight!==180)throw Error('Owned fixture required');
 return await new Promise<{x:number;y:number;pixelX:number;pixelY:number}>((resolve,reject)=>{
  const cleanup=()=>{clearTimeout(timer);video.removeEventListener('pointerdown',point);window.removeEventListener('pagehide',cancel);};
  const cancel=()=>{cleanup();reject(Error('Fixture left'));};
  const point=(event:PointerEvent)=>{
   if(!event.isTrusted)return;
   const rect=video.getBoundingClientRect(),x=(event.clientX-rect.left)/rect.width,y=(event.clientY-rect.top)/rect.height;
   if(!Number.isFinite(x) || !Number.isFinite(y) || x<0 || x>1 || y<0 || y>1)return;
   cleanup();resolve({x,y,pixelX:x*320,pixelY:y*180});
  };
  const timer=setTimeout(()=>{cleanup();reject(Error('Pointer proof deadline'));},20000);
  video.addEventListener('pointerdown',point);window.addEventListener('pagehide',cancel,{once:true});
 });
}
