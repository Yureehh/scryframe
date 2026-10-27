import {detectionOutlines} from './outlines.js';
import {loadRelease,analysisSize,resolveHover,type LoadedRelease} from 'cardvision-browser';
import {cardDetails,selectPrediction,type CardDetails} from './recognition.js';
import {isRuntimeConfig,disabledRuntime,type RuntimeConfig} from './runtime-protocol.js';
import {pinnedFetch} from './runtime-assets.js';
const scope=globalThis as unknown as {onmessage:((event:MessageEvent)=>void)|null;postMessage:(value:unknown)=>void;location:Location};
let loaded:LoadedRelease|null=null;
let opening:Promise<void>|null=null;
let disposed=false;
let analysis:Promise<void>|null=null;
let cards=new Map<string,CardDetails>();
scope.onmessage=event=>{
  const m=event.data as Record<string,unknown>|null;
  if(!m || typeof m!=='object' || Array.isArray(m))return;
  if(m.type==='analyze'){
    const frame=m.frame;
    if(!(frame instanceof VideoFrame))return;
    if(disposed || analysis || !loaded){frame.close();return;}
    const roi=m.roi as Record<string,unknown>|null,point=m.point as Record<string,unknown>|null;
    if(Object.keys(m).length!==6 || !Number.isSafeInteger(m.id) || typeof m.id!=='number' || m.id<1 || !roi || !point ||
      !['left','top','width','height'].every(k=>typeof roi[k]==='number' && Number.isFinite(roi[k])) ||
      !['x','y'].every(k=>typeof point[k]==='number' && Number.isFinite(point[k])) ||
      typeof m.videoTime!=='number' || !Number.isFinite(m.videoTime) || m.videoTime<0){frame.close();return;}
    const r=roi as {left:number;top:number;width:number;height:number};
    const p=point as {x:number;y:number};
    if(r.left<0 || r.top<0 || r.width<=0 || r.height<=0 || r.left+r.width>frame.displayWidth+1 || r.top+r.height>frame.displayHeight+1 || p.x<0 || p.y<0 || p.x>r.width || p.y>r.height){frame.close();return;}
    const current=loaded;
    analysis=(async()=>{
      try {
        const size=analysisSize(r.width,r.height,current.release.runtime.analysisWidth);
        if(size.width*size.height>16777216)throw new Error('Analysis frame too large');
        const canvas=new OffscreenCanvas(size.width,size.height),ctx=canvas.getContext('2d');
        if(!ctx)throw new Error('Analysis canvas unavailable');
        ctx.drawImage(frame,r.left,r.top,r.width,r.height,0,0,size.width,size.height);
        frame.close();
        current.pipeline.reset();
        const result=await current.pipeline.analyze(ctx.getImageData(0,0,size.width,size.height),m.videoTime as number);
        const pointer={x:p.x*size.width/r.width,y:p.y*size.height/r.height};
        const automatic=resolveHover(result.hover.cards,pointer,result.frame).boxIndex;
        const prediction=selectPrediction(result.boxes,automatic,pointer,cards);
        if(!disposed)scope.postMessage({type:'analysis',id:m.id,prediction,boxes:detectionOutlines(result.boxes,result.frame.width,result.frame.height)});
      }catch {if(!disposed)scope.postMessage({type:'analysis',id:m.id,prediction:{kind:'failed',card:null},boxes:[]});}
      finally{frame.close();analysis=null;}
    })();return;
  }
  if(m.type==='dispose' && Object.keys(m).length===1){
    disposed=true;
    void (async()=>{try{await opening;await analysis;await loaded?.dispose();}finally{loaded=null;scope.postMessage({type:'disposed'});}})();return;
  }
  if(m.type!=='initialize' || Object.keys(m).length!==2 || opening || disposed || !isRuntimeConfig(m.config))return;
  const config:RuntimeConfig=m.config;
  opening=(async()=>{
    try {
      const root=new URL('./',scope.location.href).href;
      const assetRoot=config.assetRoot??'assets';
      const value=await loadRelease(new URL(`${assetRoot}/release.json`,root).href,{wasmPaths:root,deps:{fetchFn:pinnedFetch(config,root)}});
      if(value.release.id!==config.releaseId){await value.dispose();throw new Error('Runtime release mismatch');}
      try {
        const response=await pinnedFetch(config,root)(new URL(`${assetRoot}/card-details.json`,root).href);
        const data:unknown=JSON.parse(new TextDecoder().decode(await response.arrayBuffer()));
        if(!Array.isArray(data) || data.length>100000 || !data.every(cardDetails))throw new Error('Invalid local card details');
        cards=new Map(data.map(c=>[c.id,c]));
        if(cards.size!==data.length)throw new Error('Duplicate local card details');
      }catch(error){await value.dispose();throw error;}
      if(disposed){await value.dispose();return;}
      loaded=value;
      scope.postMessage({phase:'ready',releaseId:value.release.id,...value.backend,references:value.release.bank.entryCount});
    } catch(error){
      console.error('Scryframe local model initialization failed',error);
      if(!disposed)scope.postMessage({...disabledRuntime(),phase:'failed',releaseId:config.releaseId});
    }
  })();
};
