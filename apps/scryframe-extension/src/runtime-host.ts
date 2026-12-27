import {outlineBoxes,type AnalysisResult} from './outlines.js';
import {prediction} from './recognition.js';
import {disabledRuntime,isRuntimeConfig,runtimeState,type RuntimeConfig,type RuntimeState} from './runtime-protocol.js';
export class RuntimeHost {
  state:RuntimeState=disabledRuntime();
  private worker:Worker|null=null;
  private session:string|null=null;
  private timer:ReturnType<typeof setTimeout>|undefined;
  constructor(private readonly config:RuntimeConfig|null,private readonly makeWorker=()=>new Worker(new URL('inference-worker.js',import.meta.url),{type:'module'}),private readonly timeoutMs=30000){}
  private request=0;
  private pending:{id:number;resolve:(result:AnalysisResult|null)=>void;timer:ReturnType<typeof setTimeout>}|null=null;
  private settle(result:AnalysisResult|null){
    const pending=this.pending;this.pending=null;
    if(pending){clearTimeout(pending.timer);pending.resolve(result);}
  }
  analyze(frame:VideoFrame,roi:{left:number;top:number;width:number;height:number},point:{x:number;y:number},videoTime:number):Promise<AnalysisResult|null>{
    const worker=this.worker;
    if(!worker || this.state.phase!=='ready' || this.pending){frame.close();return Promise.resolve(null);}
    const id=++this.request;
    return new Promise(resolve=>{
      const timer=setTimeout(()=>{if(this.worker===worker){worker.terminate();this.worker=null;this.state={...disabledRuntime(),phase:'failed',releaseId:this.config!.releaseId};}this.settle(null);},10000);
      this.pending={id,resolve,timer};
      try {worker.postMessage({type:'analyze',id,frame,roi,point,videoTime},[frame]);}
      catch {frame.close();worker.terminate();this.worker=null;this.state={...disabledRuntime(),phase:'failed',releaseId:this.config!.releaseId};this.settle(null);}
    });
  }
  start(session:string){
    if(this.session===session && this.worker)return;
    void this.stop();
    if(!this.config)return;
    if(!isRuntimeConfig(this.config))throw new Error('Invalid private runtime configuration');
    this.session=session;
    this.state={...disabledRuntime(),phase:'loading',releaseId:this.config.releaseId};
    try {
      const worker=this.makeWorker();this.worker=worker;
      const fail=()=>{
        if(this.worker!==worker)return;
        clearTimeout(this.timer);this.settle(null);worker.terminate();this.worker=null;
        this.state={...disabledRuntime(),phase:'failed',releaseId:this.config!.releaseId};
      };
      this.timer=setTimeout(fail,this.timeoutMs);
      worker.onerror=fail;
      worker.onmessage=event=>{
        if(this.worker!==worker)return;
        const value:unknown=event.data;
        const reply=value as {type?:unknown;id?:unknown;prediction?:unknown;boxes?:unknown}|null;
        if(reply?.type==='dropped'){if(this.pending && reply.id===this.pending.id)this.settle(null);return;}
        if(reply?.type==='analysis'){
          if(!this.pending || reply.id!==this.pending.id)return;
          if(Object.keys(reply).length!==4 || !prediction(reply.prediction) || !outlineBoxes(reply.boxes)){fail();return;}
          if(reply.prediction.kind==='failed'){fail();return;}
          this.settle({prediction:reply.prediction,boxes:reply.boxes});return;
        }
        if(!runtimeState(value) || value.releaseId!==this.config!.releaseId || (value.phase!=='ready' && value.phase!=='failed')){fail();return;}
        clearTimeout(this.timer);
        if(value.phase==='failed'){fail();return;}
        this.state=value;
      };
      worker.postMessage({type:'initialize',config:this.config});
    } catch {clearTimeout(this.timer);this.worker?.terminate();this.worker=null;this.state={...disabledRuntime(),phase:'failed',releaseId:this.config.releaseId};}
  }
  async stop():Promise<void>{
    clearTimeout(this.timer);this.settle(null);const worker=this.worker;
    this.worker=null;this.session=null;this.state=disabledRuntime();
    if(!worker)return;
    await new Promise<void>(resolve=>{
      const finish=()=>{clearTimeout(timer);worker.terminate();resolve();};
      const timer=setTimeout(finish,500);
      worker.onerror=finish;
      worker.onmessage=event=>{if(event.data?.type==='disposed')finish();};
      try {worker.postMessage({type:'dispose'});}catch {finish();}
    });
  }
}
