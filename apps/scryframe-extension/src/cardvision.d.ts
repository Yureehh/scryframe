// Narrow build boundary; implementations are bundled from the pinned upstream checkout.
declare module 'cardvision-browser' {
  export interface FrameAnalysis {frame:{width:number;height:number};boxes:{score:number;box:number[];className:string;face:{accepted:boolean;kept:boolean;cardId:string|null}|null}[];hover:{cards:unknown[]}}
  export interface LoadedRelease {
    release:{id:string;bank:{entryCount:number};runtime:{analysisWidth:{min:number;max:number}}};
    backend:{detector:'webgpu'|'wasm';recognizer:'webgpu'|'wasm'};
    pipeline:{reset():void;analyze(frame:ImageData,videoTime?:number,point?:{x:number;y:number}):Promise<FrameAnalysis>};
    dispose():Promise<void>;
  }
  export function loadRelease(url:string,options:{wasmPaths:string;deps:{fetchFn:(url:string)=>Promise<{ok:boolean;status:number;arrayBuffer():Promise<ArrayBuffer>}>}}):Promise<LoadedRelease>;
  export function resolveHover(cards:unknown[],point:{x:number;y:number},stage:{width:number;height:number}):{boxIndex:number|null};
  export function analysisSize(width:number,height:number,range:{min:number;max:number}):{width:number;height:number};
}
