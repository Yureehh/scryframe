import type {PointerSample} from './geometry.js';
export type VideoSourceFrame={source:'video';png:string;width:number;height:number;videoTime:number;capturedAt:number};

// The message envelope is validated before decoding; avoid an iterator callback per byte.
export function decodeVideoPng(png:string):Uint8Array<ArrayBuffer> {
  const raw=atob(png.slice(22)),bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  return bytes;
}

// executeScript serializes this function: do not reference module values inside it.
export function captureVideoSource(sample:PointerSample):VideoSourceFrame|null {
  let canvas:HTMLCanvasElement|undefined;
  try{
    if(innerWidth!==sample.viewportWidth || innerHeight!==sample.viewportHeight)return null;
    const elements=document.elementsFromPoint(sample.x,sample.y);
    if(elements.some(element=>element instanceof HTMLIFrameElement))return null;
    const video=elements.find(element=>element instanceof HTMLVideoElement);
    if(!(video instanceof HTMLVideoElement) || video.seeking || video.readyState<2 || video.videoWidth!==sample.videoWidth || video.videoHeight!==sample.videoHeight)return null;
    const rect=video.getBoundingClientRect(),style=getComputedStyle(video);
    if(typeof visualViewport!=='undefined' && visualViewport && (visualViewport.scale!==1 || visualViewport.offsetLeft!==0 || visualViewport.offsetTop!==0))return null;
    if(!['contain','cover','fill'].includes(style.objectFit) || (style.objectFit==='fill' && Math.abs(rect.width/rect.height/(video.videoWidth/video.videoHeight)-1)>0.01) || [style.borderLeftWidth,style.borderTopWidth,style.borderRightWidth,style.borderBottomWidth,style.paddingLeft,style.paddingTop,style.paddingRight,style.paddingBottom].some(value=>parseFloat(value)!==0))return null;
    if((['left','top','width','height'] as const).some(key=>Math.abs(rect[key]-sample[key])>0.5) || style.objectPosition!=='50% 50%' || (style.objectFit==='cover'?'cover':'contain')!==(sample.fit??'contain'))return null;
    for(let element:Element|null=video;element;element=element.parentElement){
      const transform=getComputedStyle(element).transform;
      if(transform!=='none' && transform.replace(/\s/g,'')!=='matrix(1,0,0,1,0,0)')return null;
    }
    const scale=Math.min(1,1920/video.videoWidth,1080/video.videoHeight);
    const width=Math.max(1,Math.floor(video.videoWidth*scale)),height=Math.max(1,Math.floor(video.videoHeight*scale));
    canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d');if(!ctx)return null;
    const capturedAt=Date.now();ctx.drawImage(video,0,0,width,height);
    const png=canvas.toDataURL('image/png');
    if(png.length>12*1024*1024)return null;
    return {source:'video',png,width,height,videoTime:video.currentTime,capturedAt};
  }catch{return null;}finally{if(canvas)canvas.width=0;}
}

export function videoSourceFrame(value:unknown):value is VideoSourceFrame {
  if(!value || typeof value!=='object' || Array.isArray(value))return false;
  const f=value as Record<string,unknown>;
  if(Object.keys(f).sort().join(',')!=='capturedAt,height,png,source,videoTime,width' || f.source!=='video' || typeof f.png!=='string' || f.png.length>12*1024*1024 || !f.png.startsWith('data:image/png;base64,') || !Number.isInteger(f.width) || !Number.isInteger(f.height) || (f.width as number)<1 || (f.width as number)>1920 || (f.height as number)<1 || (f.height as number)>1080 || typeof f.videoTime!=='number' || !Number.isFinite(f.videoTime) || f.videoTime<0 || typeof f.capturedAt!=='number' || !Number.isSafeInteger(f.capturedAt) || f.capturedAt<0)return false;
  const data=f.png.slice(22),bytes=data.length*3/4-(data.endsWith('==')?2:data.endsWith('=')?1:0);
  if(data.length%4 || bytes<33 || bytes>8*1024*1024 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data))return false;
  try{
    const header=Uint8Array.from(atob(data.slice(0,44)),c=>c.charCodeAt(0));
    if(![137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82].every((n,i)=>header[i]===n))return false;
    const view=new DataView(header.buffer);return view.getUint32(16)===f.width && view.getUint32(20)===f.height;
  }catch{return false;}
}
