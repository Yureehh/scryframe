import {isSample,isViewport,type PointerSample} from './geometry.js';
import type {AnalysisBox} from './recognition.js';
export const OUTLINE_MIN_SCORE=0.70;
export type OutlineBox=[number,number,number,number];
export type AnalysisResult={prediction:import('./recognition.js').Prediction;boxes:OutlineBox[]};
export type OutlinePacket={session:string;geometryGeneration:number;sequence:number;sample:PointerSample;boxes:OutlineBox[];expiresAt:number};
export function outlineBoxes(value:unknown):value is OutlineBox[]{
  return Array.isArray(value) && value.length<=128 && value.every(box=>Array.isArray(box) && box.length===4 && box.every(n=>typeof n==='number' && Number.isFinite(n) && n>=0 && n<=1) && box[2]>0 && box[3]>0 && box[0]+box[2]<=1.000001 && box[1]+box[3]<=1.000001);
}
export function detectionOutlines(boxes:readonly AnalysisBox[],width:number,height:number):OutlineBox[]{
  const faces=boxes.filter(b=>b.className==='face');
  if(faces.length>128 || !Number.isFinite(width) || !Number.isFinite(height) || width<=0 || height<=0)throw new Error('Unbounded detections');
  const result:OutlineBox[]=[];
  for(const {box,score} of faces){
    if(typeof score!=='number' || !Number.isFinite(score) || score<0 || score>1)throw new Error('Invalid detector confidence');
    if(score<OUTLINE_MIN_SCORE)continue;
    if(box.length!==4 || !box.every(Number.isFinite))throw new Error('Invalid detection');
    const x=Math.max(0,box[0]!),y=Math.max(0,box[1]!),right=Math.min(width,box[0]!+box[2]!),bottom=Math.min(height,box[1]!+box[3]!);
    if(right>x && bottom>y)result.push([x/width,y/height,(right-x)/width,(bottom-y)/height]);
  }
  return result;
}
export function outlinePacket(value:unknown):value is OutlinePacket{
  if(!value || typeof value!=='object' || Array.isArray(value))return false;
  const p=value as Record<string,unknown>,s=p.sample;
  return Object.keys(p).sort().join(',')==='boxes,expiresAt,geometryGeneration,sample,sequence,session' && typeof p.session==='string' && p.session.length>0 && p.session.length<=128 && typeof p.geometryGeneration==='number' && Number.isSafeInteger(p.geometryGeneration) && p.geometryGeneration>=0 && typeof p.sequence==='number' && Number.isSafeInteger(p.sequence) && p.sequence>0 && typeof p.expiresAt==='number' && Number.isSafeInteger(p.expiresAt) && p.expiresAt>=0 && outlineBoxes(p.boxes) && isSample(s) && isViewport({width:s.viewportWidth,height:s.viewportHeight}) && [s.width,s.height,s.videoWidth,s.videoHeight].every(n=>n>0 && n<=32768) && Object.keys(s).every(k=>['x','y','left','top','width','height','videoWidth','videoHeight','viewportWidth','viewportHeight','fit','videoTime'].includes(k));
}
export function projectOutlines(boxes:OutlineBox[],sample:PointerSample){
  const scale=sample.fit==='cover'?Math.max(sample.width/sample.videoWidth,sample.height/sample.videoHeight):Math.min(sample.width/sample.videoWidth,sample.height/sample.videoHeight);
  const width=sample.videoWidth*scale,height=sample.videoHeight*scale;
  const left=sample.left+(sample.width-width)/2,top=sample.top+(sample.height-height)/2;
  return boxes.flatMap(([x,y,w,h])=>{
    const l=Math.max(0,sample.left,left+x*width),t=Math.max(0,sample.top,top+y*height);
    const r=Math.min(sample.viewportWidth,sample.left+sample.width,left+(x+w)*width),b=Math.min(sample.viewportHeight,sample.top+sample.height,top+(y+h)*height);
    return r>l && b>t?[{left:l,top:t,width:r-l,height:b-t}]:[];
  });
}
