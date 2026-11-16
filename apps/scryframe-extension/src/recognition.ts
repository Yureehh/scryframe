import {guardHoverSelection} from './hover-selection.js';
import type {PointerSample} from './geometry.js';
export const MAX_RESULT_AGE_MS=2000;
export type CardFace={name:string;artist:string;imageUrl:string|null};
export type CardDetails={id:string;name:string;manaCost:string;typeLine:string;oracleText:string;artist:string;imageUrl:string|null;pageUrl:string|null;parentId?:string;otherFace?:CardFace;bannedInFormat?:true;restrictedInFormat?:true};
export type Prediction={kind:'idle'|'processing'|'unknown'|'ambiguous'|'match'|'failed';card:CardDetails|null};
export const idlePrediction=():Prediction=>({kind:'idle',card:null});
export function displayUrl(value:unknown,host:string):value is string {
  if(typeof value!=='string' || value.length>2048)return false;
  try {const u=new URL(value);return u.protocol==='https:' && u.hostname===host && !u.port && !u.username && !u.password;}catch{return false;}
}
export function cardImageUrl(value:unknown):value is string {
  return displayUrl(value,'cards.scryfall.io') && /\/(display|normal|large|png|small)\//.test(new URL(value).pathname);
}
export function cardDetails(value:unknown):value is CardDetails {
  if(!value || typeof value!=='object' || Array.isArray(value))return false;
  const c=value as Record<string,unknown>;
  if(c.bannedInFormat!==undefined && c.bannedInFormat!==true)return false;
  if(c.restrictedInFormat!==undefined && c.restrictedInFormat!==true || c.bannedInFormat && c.restrictedInFormat)return false;
  if(c.parentId!==undefined && (typeof c.parentId!=='string' || !c.parentId || c.parentId.length>500))return false;
  if(c.otherFace!==undefined){
    if(!c.parentId || !c.otherFace || typeof c.otherFace!=='object' || Array.isArray(c.otherFace))return false;
    const face=c.otherFace as Record<string,unknown>;
    if(Object.keys(face).sort().join(',')!=='artist,imageUrl,name' || typeof face.name!=='string' || !face.name || face.name.length>500 || typeof face.artist!=='string' || face.artist.length>500 || (face.imageUrl!==null && !cardImageUrl(face.imageUrl)))return false;
  }
  return Object.keys(c).length===8+Number(c.parentId!==undefined)+Number(c.otherFace!==undefined)+Number(c.bannedInFormat!==undefined)+Number(c.restrictedInFormat!==undefined) && ['id','name','manaCost','typeLine','oracleText','artist'].every(key=>typeof c[key]==='string' && c[key].length<=(key==='oracleText'?10000:500)) && !!c.id && !!c.name &&
    (c.imageUrl===null || cardImageUrl(c.imageUrl)) &&
    (c.pageUrl===null || (displayUrl(c.pageUrl,'scryfall.com') && new URL(c.pageUrl).pathname.startsWith('/card/')));
}
export function prediction(value:unknown):value is Prediction {
  if(!value || typeof value!=='object' || Array.isArray(value))return false;
  const p=value as Record<string,unknown>;
  return Object.keys(p).length===2 && ['idle','processing','unknown','ambiguous','match','failed'].includes(p.kind as string) && (p.kind==='match'?cardDetails(p.card):p.card===null);
}
export function recognitionStatus(value:unknown):value is {recognition:Prediction;validForMs:number;recognitionPaused:boolean} {
  if(!value || typeof value!=='object' || Array.isArray(value))return false;
  const r=value as Record<string,unknown>;
  return Object.keys(r).length===3 && typeof r.recognitionPaused==='boolean' && prediction(r.recognition) && (!r.recognitionPaused || r.recognition.kind==='idle') && typeof r.validForMs==='number' && Number.isInteger(r.validForMs) && r.validForMs>=0 && r.validForMs<=MAX_RESULT_AGE_MS && (r.recognition.kind!=='match' || r.validForMs>0);
}
export function videoRegion(s:PointerSample) {
  let left=s.left,top=s.top,width=s.width,height=s.height;
  if(s.fit!=='cover'){
    const scale=Math.min(width/s.videoWidth,height/s.videoHeight);
    const w=s.videoWidth*scale,h=s.videoHeight*scale;
    left+=(width-w)/2;top+=(height-h)/2;width=w;height=h;
  }
  const right=Math.min(s.viewportWidth,left+width),bottom=Math.min(s.viewportHeight,top+height);
  left=Math.max(0,left);top=Math.max(0,top);
  return {left,top,width:Math.max(0,right-left),height:Math.max(0,bottom-top)};
}
export type AnalysisBox={score?:number;box:readonly number[];className:string;face:{accepted:boolean;kept:boolean;cardId:string|null}|null};
export function selectPrediction(boxes:readonly AnalysisBox[],automatic:number|null,point:{x:number;y:number},cards:ReadonlyMap<string,CardDetails>):Prediction {
  const hits=boxes.flatMap((b,i)=>b.className==='face' && b.box.length===4 && point.x>=b.box[0]! && point.x<=b.box[0]!+b.box[2]! && point.y>=b.box[1]! && point.y<=b.box[1]!+b.box[3]!?[i]:[]);
  const selection=guardHoverSelection(hits,automatic);
  if(selection.kind==='ambiguous')return {kind:'ambiguous',card:null};
  if(selection.kind==='selected'){
    const face=boxes[selection.index]?.face;
    const card=face?.accepted && face.kept && face.cardId?cards.get(face.cardId):undefined;
    if(card)return {kind:'match',card};
  }
  return {kind:'unknown',card:null};
}
