import type {AnalysisBox} from './recognition.js';
import type {OutlineBox} from './outlines.js';
type Size={width:number;height:number};
type Point={x:number;y:number};
export type LocalWindow=Size & {left:number;top:number};
export function localWindows(width:number,height:number,point:Point):LocalWindow[]{
  // Keep horizontal context without the long vertical stacks that can hide a face.
  return [.5,.25].map(scale=>{
    const w=Math.max(1,Math.floor(width*scale)),h=Math.max(1,Math.floor(height*.25));
    return {left:Math.max(0,Math.min(width-w,Math.floor(point.x-w/2))),top:Math.max(0,Math.min(height-h,Math.floor(point.y-h/2))),width:w,height:h};
  });
}
export function faceHits<T extends Pick<AnalysisBox,'box'|'className'>>(boxes:readonly T[],point:Point):T[]{
  return boxes.filter(b=>b.className==='face' && point.x>=b.box[0]! && point.x<=b.box[0]!+b.box[2]! && point.y>=b.box[1]! && point.y<=b.box[1]!+b.box[3]!);
}
export function localTarget(boxes:readonly Pick<AnalysisBox,'box'|'className'>[],point:Point,region:LocalWindow,source:Size){
  const hits=faceHits(boxes,point);
  if(hits.length>1)return 'ambiguous';
  if(!hits.length)return 'none';
  const [x,y,w,h]=hits[0]!.box as [number,number,number,number];
  if((region.left>0 && x<=1) || (region.top>0 && y<=1) || (region.left+region.width<source.width && x+w>=region.width-1) || (region.top+region.height<source.height && y+h>=region.height-1))return 'clipped';
  return 'selected';
}
export function projectLocalBox([x,y,w,h]:OutlineBox,region:LocalWindow,source:Size):OutlineBox{
  return [(region.left+x*region.width)/source.width,(region.top+y*region.height)/source.height,w*region.width/source.width,h*region.height/source.height];
}

export function normalizedBox(box:readonly number[],size:Size):OutlineBox{
  return [box[0]!/size.width,box[1]!/size.height,box[2]!/size.width,box[3]!/size.height];
}
export function unrotateBox([x,y,w,h]:OutlineBox):OutlineBox{
  return [Math.max(0,1-y-h),x,h,w];
}
function intersectionArea(a:OutlineBox,b:OutlineBox):number{
  return Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));
}
export function refinesSurface(original:OutlineBox,revised:OutlineBox,neighbors:OutlineBox[]):boolean{
  const intersection=intersectionArea(original,revised);
  return intersection/(original[2]*original[3]+revised[2]*revised[3]-intersection)>=.5 && neighbors.every(box=>intersectionArea(revised,box)===0);
}

type TiltedWindow={region:LocalWindow;angle:number;width:number;height:number};
export function tiltedWindows(original:OutlineBox,source:Size):TiltedWindow[]{
  const w=original[2]*source.width,h=original[3]*source.height,ratio=Math.min(w/h,h/w),aspect=63/88;
  if(!Number.isFinite(ratio) || ratio<=aspect)return [];
  const angle=Math.atan((ratio-aspect)/(1-ratio*aspect));
  if(angle<Math.PI/90)return [];
  const width=Math.max(1,Math.floor(source.width/2)),height=Math.max(1,Math.floor(source.height/2));
  const region={width,height,left:Math.max(0,Math.min(source.width-width,Math.floor((original[0]+original[2]/2)*source.width-width/2))),top:Math.max(0,Math.min(source.height-height,Math.floor((original[1]+original[3]/2)*source.height-height/2)))};
  // A full card's aspect proposes two tilts; neither is evidence of its identity or stacking order.
  return [-angle,angle].map(angle=>({region,angle,width:Math.ceil(width*Math.cos(angle)+height*Math.abs(Math.sin(angle))),height:Math.ceil(height*Math.cos(angle)+width*Math.abs(Math.sin(angle)))}));
}
export function tiltedPoint(point:Point,view:TiltedWindow):Point{
  const {region,angle,width,height}=view,x=point.x-region.left-region.width/2,y=point.y-region.top-region.height/2;
  return {x:width/2+x*Math.cos(angle)-y*Math.sin(angle),y:height/2+x*Math.sin(angle)+y*Math.cos(angle)};
}
export function tiltedQuad(box:readonly number[],view:TiltedWindow,source:Size):Point[]|null{
  const {region,angle,width,height}=view,[x,y,w,h]=box as [number,number,number,number];
  const points=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([px,py])=>{
    const a=px!-width/2,b=py!-height/2;
    return {x:region.width/2+a*Math.cos(angle)+b*Math.sin(angle),y:region.height/2-a*Math.sin(angle)+b*Math.cos(angle)};
  });
  if(points.some(p=>!Number.isFinite(p.x+p.y) || p.x<0 || p.y<0 || p.x>region.width || p.y>region.height))return null;
  return points.map(p=>({x:(p.x+region.left)/source.width,y:(p.y+region.top)/source.height}));
}
function polygonArea(points:Point[]):number{
  return Math.abs(points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length]!;return sum+p.x*q.y-p.y*q.x;},0))/2;
}
function clippedArea(points:Point[],box:OutlineBox):number{
  let clipped=points;
  for(const [axis,limit,sign] of [['x',box[0],1],['x',box[0]+box[2],-1],['y',box[1],1],['y',box[1]+box[3],-1]] as const){
    const next:Point[]=[];
    for(let i=0;i<clipped.length;i++){
      const a=clipped[i]!,b=clipped[(i+1)%clipped.length]!,insideA=(a[axis]-limit)*sign>=0,insideB=(b[axis]-limit)*sign>=0;
      if(insideA)next.push(a);
      if(insideA!==insideB){const t=(limit-a[axis])/(b[axis]-a[axis]);next.push({x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)});}
    }
    clipped=next;
  }
  return polygonArea(clipped);
}
export function refinesTiltedSurface(original:OutlineBox,quad:Point[],neighbors:OutlineBox[]):boolean{
  if(quad.length!==4 || quad.some(p=>!Number.isFinite(p.x+p.y)))return false;
  const intersection=clippedArea(quad,original),union=original[2]*original[3]+polygonArea(quad)-intersection;
  return union>0 && intersection/union>=.5 && neighbors.every(box=>clippedArea(quad,box)<=intersectionArea(original,box)+1e-10);
}
