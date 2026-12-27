import {detectionOutlines} from './outlines.js';
import {loadRelease,analysisSize,resolveHover,type LoadedRelease} from 'cardvision-browser';
import {cardDetails,selectPrediction,MAX_RESULT_AGE_MS,type CardDetails} from './recognition.js';
import {faceHits,localWindows,localTarget,projectLocalBox,normalizedBox,unrotateBox,refinesSurface,tiltedWindows,tiltedPoint,tiltedQuad,refinesTiltedSurface} from './local-recovery.js';
import {isRuntimeConfig,disabledRuntime,type RuntimeConfig} from './runtime-protocol.js';
import {pinnedFetch} from './runtime-assets.js';
declare const __SCRYFRAME_FIREFOX__:boolean;
// ponytail: Firefox runs these models 2-3x faster on WebAssembly than on WebGPU (Firefox 162, macOS arm64, 40 hovers,
// 27 Dec 2026: median 139 ms against 410 ms, same names), so WebGPU is hidden and ONNX Runtime falls back to WebAssembly.
// Delete this line to measure again when Firefox's WebGPU matures.
if(typeof __SCRYFRAME_FIREFOX__!=='undefined' && __SCRYFRAME_FIREFOX__)Object.defineProperty(navigator,'gpu',{value:undefined,configurable:true});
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
    // A refused request is answered at once; silence used to cost the host a 10 s timeout and the whole runtime.
    const drop=()=>{if(frame instanceof VideoFrame)frame.close();if(!disposed && typeof m.id==='number')scope.postMessage({type:'dropped',id:m.id});};
    if(!(frame instanceof VideoFrame)){drop();return;}
    if(disposed || analysis || !loaded){drop();return;}
    const roi=m.roi as Record<string,unknown>|null,point=m.point as Record<string,unknown>|null;
    if(Object.keys(m).length!==6 || !Number.isSafeInteger(m.id) || typeof m.id!=='number' || m.id<1 || !roi || !point ||
      !['left','top','width','height'].every(k=>typeof roi[k]==='number' && Number.isFinite(roi[k])) ||
      !['x','y'].every(k=>typeof point[k]==='number' && Number.isFinite(point[k])) ||
      typeof m.videoTime!=='number' || !Number.isFinite(m.videoTime) || m.videoTime<0){drop();return;}
    const r=roi as {left:number;top:number;width:number;height:number};
    const p=point as {x:number;y:number};
    if(r.left<0 || r.top<0 || r.width<=0 || r.height<=0 || r.left+r.width>frame.displayWidth+1 || r.top+r.height>frame.displayHeight+1 || p.x<0 || p.y<0 || p.x>r.width || p.y>r.height){drop();return;}
    const current=loaded;
    analysis=(async()=>{
      try {
        const started=performance.now();
        if(Math.ceil(r.width)*Math.ceil(r.height)>16777216)throw new Error('Source frame too large');
        const source=new OffscreenCanvas(Math.ceil(r.width),Math.ceil(r.height)),sourceCtx=source.getContext('2d');
        if(!sourceCtx)throw new Error('Source canvas unavailable');
        sourceCtx.drawImage(frame,r.left,r.top,r.width,r.height,0,0,source.width,source.height);
        frame.close();
        const size=analysisSize(r.width,r.height,current.release.runtime.analysisWidth);
        if(size.width*size.height>16777216)throw new Error('Analysis frame too large');
        const canvas=new OffscreenCanvas(size.width,size.height),ctx=canvas.getContext('2d');
        if(!ctx)throw new Error('Analysis canvas unavailable');
        ctx.drawImage(source,0,0,source.width,source.height,0,0,size.width,size.height);
        current.pipeline.reset();
        const pointer={x:p.x*size.width/r.width,y:p.y*size.height/r.height};
        const result=await current.pipeline.analyze(ctx.getImageData(0,0,size.width,size.height),m.videoTime as number,pointer);
        const automatic=resolveHover(result.hover.cards,pointer,result.frame).boxIndex;
        let prediction=selectPrediction(result.boxes,automatic,pointer,cards);
        let boxes=detectionOutlines(result.boxes,result.frame.width,result.frame.height);
        const fullHits=faceHits(result.boxes,pointer);
        // Recover absent detections only; an identity score cannot resolve overlapping surfaces.
        if(!fullHits.length){
          const originalPoint={x:p.x*source.width/r.width,y:p.y*source.height/r.height};
          for(const region of localWindows(source.width,source.height,originalPoint)){
            if(disposed || performance.now()-started>=MAX_RESULT_AGE_MS)break;
            const local=new OffscreenCanvas(region.width,region.height),localCtx=local.getContext('2d');
            if(!localCtx)throw new Error('Local canvas unavailable');
            localCtx.drawImage(source,region.left,region.top,region.width,region.height,0,0,region.width,region.height);
            const target={x:originalPoint.x-region.left,y:originalPoint.y-region.top};
            current.pipeline.reset();
            const recovered=await current.pipeline.analyze(localCtx.getImageData(0,0,region.width,region.height),m.videoTime as number,target);
            const status=localTarget(recovered.boxes,target,region,source);
            if(status==='none' || status==='clipped')continue;
            prediction=selectPrediction(recovered.boxes,resolveHover(recovered.hover.cards,target,recovered.frame).boxIndex,target,cards);
            const hitBoxes=faceHits(recovered.boxes,target);
            const added=detectionOutlines(hitBoxes,recovered.frame.width,recovered.frame.height).map(box=>projectLocalBox(box,region,source));
            if(boxes.length+added.length<=128)boxes.push(...added);
            break;
          }
        }else if(fullHits.length===1 && fullHits[0]!.face && prediction.kind==='unknown' && !disposed && performance.now()-started<MAX_RESULT_AGE_MS){
          // Retry localization upright; rotating an already truncated crop cannot restore its missing pixels.
          const turned=new OffscreenCanvas(source.height,source.width),turnedCtx=turned.getContext('2d');
          if(!turnedCtx)throw new Error('Rotated canvas unavailable');
          turnedCtx.translate(0,source.width);turnedCtx.rotate(-Math.PI/2);turnedCtx.drawImage(source,0,0);
          const turnedSize=analysisSize(turned.width,turned.height,current.release.runtime.analysisWidth);
          if(turnedSize.width*turnedSize.height>16777216)throw new Error('Rotated analysis too large');
          const reduced=new OffscreenCanvas(turnedSize.width,turnedSize.height),reducedCtx=reduced.getContext('2d');
          if(!reducedCtx)throw new Error('Rotated analysis unavailable');
          reducedCtx.drawImage(turned,0,0,turned.width,turned.height,0,0,reduced.width,reduced.height);
          const target={x:p.y*source.height/r.height*reduced.width/turned.width,y:(source.width-p.x*source.width/r.width)*reduced.height/turned.height};
          current.pipeline.reset();
          const recovered=await current.pipeline.analyze(reducedCtx.getImageData(0,0,reduced.width,reduced.height),m.videoTime as number,target);
          const hits=faceHits(recovered.boxes,target);
          if(hits.length===1){
            const revised=selectPrediction(recovered.boxes,resolveHover(recovered.hover.cards,target,recovered.frame).boxIndex,target,cards);
            const otherBoxes=result.boxes.filter(box=>box!==fullHits[0]);
            const candidate=unrotateBox(normalizedBox(hits[0]!.box,recovered.frame));
            if(revised.kind==='match' && refinesSurface(normalizedBox(fullHits[0]!.box,result.frame),candidate,otherBoxes.map(box=>normalizedBox(box.box,result.frame)))){
              prediction=revised;
              boxes=detectionOutlines(otherBoxes,result.frame.width,result.frame.height);
              boxes.push(...detectionOutlines(hits,recovered.frame.width,recovered.frame.height).map(unrotateBox));
            }
          }
        }
        if(fullHits.length===1 && fullHits[0]!.face && prediction.kind==='unknown'){
          const original=normalizedBox(fullHits[0]!.box,result.frame);
          const neighbors=result.boxes.filter(box=>box!==fullHits[0]).map(box=>normalizedBox(box.box,result.frame));
          for(const view of tiltedWindows(original,source)){
            if(disposed || performance.now()-started>=MAX_RESULT_AGE_MS)break;
            if(view.width*view.height>16777216)throw new Error('Tilted analysis too large');
            const turned=new OffscreenCanvas(view.width,view.height),turnedCtx=turned.getContext('2d');
            if(!turnedCtx)throw new Error('Tilted canvas unavailable');
            const {region}=view;
            turnedCtx.translate(view.width/2,view.height/2);turnedCtx.rotate(view.angle);
            turnedCtx.drawImage(source,region.left,region.top,region.width,region.height,-region.width/2,-region.height/2,region.width,region.height);
            const target=tiltedPoint({x:p.x*source.width/r.width,y:p.y*source.height/r.height},view);
            if(target.x<0 || target.y<0 || target.x>view.width || target.y>view.height)continue;
            current.pipeline.reset();
            const recovered=await current.pipeline.analyze(turnedCtx.getImageData(0,0,view.width,view.height),m.videoTime as number,target);
            const hits=faceHits(recovered.boxes,target);
            if(hits.length!==1)continue;
            const revised=selectPrediction(recovered.boxes,resolveHover(recovered.hover.cards,target,recovered.frame).boxIndex,target,cards);
            const quad=tiltedQuad(hits[0]!.box,view,source);
            if(revised.kind==='match' && quad && refinesTiltedSurface(original,quad,neighbors)){prediction=revised;break;}
          }
        }
        if(!disposed)scope.postMessage({type:'analysis',id:m.id,prediction,boxes});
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
