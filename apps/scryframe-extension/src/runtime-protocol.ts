export type Backend='webgpu'|'wasm';
export type RuntimeState={phase:'disabled'|'loading'|'ready'|'failed';releaseId:string|null;detector:Backend|null;recognizer:Backend|null;references:number};
export type RuntimeConfig={releaseId:string;assetRoot?:'assets/modern'|'assets/standard'|'assets/pioneer';files:Record<string,{bytes:number;sha256:string}>};
export const disabledRuntime=():RuntimeState=>({phase:'disabled',releaseId:null,detector:null,recognizer:null,references:0});
export const assetNames=['release.json','detector.onnx','recognizer.onnx','bank.json','bank.identity-groups.json','catalog.json','card-details.json'] as const;
export const assetByteLimits={
  'release.json':1024*1024,'detector.onnx':16*1024*1024,'recognizer.onnx':16*1024*1024,
  'bank.json':32*1024*1024,'bank.identity-groups.json':8*1024*1024,
  'catalog.json':8*1024*1024,'card-details.json':36*1024*1024,
};
function record(v:unknown):v is Record<string,unknown>{return !!v && typeof v==='object' && !Array.isArray(v);}
export function isRuntimeConfig(v:unknown):v is RuntimeConfig {
  if(!record(v) || Object.keys(v).length!==('assetRoot' in v?3:2) || ('assetRoot' in v && !['assets/modern','assets/standard','assets/pioneer'].includes(v.assetRoot as string)) || typeof v.releaseId!=='string' || !/^[a-f0-9]{16}$/.test(v.releaseId) || !record(v.files) || Object.keys(v.files).length!==assetNames.length)return false;
  let total=0;
  for(const name of assetNames){
    const f=v.files[`${v.assetRoot??'assets'}/${name}`];
    if(!record(f) || Object.keys(f).length!==2 || typeof f.bytes!=='number' || !Number.isSafeInteger(f.bytes) || f.bytes<=0 || f.bytes>assetByteLimits[name] || typeof f.sha256!=='string' || !/^[a-f0-9]{64}$/.test(f.sha256))return false;
    total+=f.bytes;
  }
  return total<=80*1024*1024;
}
export function runtimeState(v:unknown):v is RuntimeState {
  if(!record(v) || Object.keys(v).length!==5 || !['disabled','loading','ready','failed'].includes(v.phase as string))return false;
  const id=typeof v.releaseId==='string' && /^[a-f0-9]{16}$/.test(v.releaseId);
  const backend=(b:unknown)=>b==='wasm' || b==='webgpu';
  if(v.phase==='ready')return id && backend(v.detector) && backend(v.recognizer) && typeof v.references==='number' && Number.isSafeInteger(v.references) && v.references>0 && v.references<=100000;
  return (v.phase==='disabled'?v.releaseId===null:id) && v.detector===null && v.recognizer===null && v.references===0;
}
