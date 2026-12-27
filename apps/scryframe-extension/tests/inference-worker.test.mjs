import {createHash} from 'node:crypto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {runInNewContext} from 'node:vm';

// Exercise the real worker lifecycle; model initialization itself belongs to upstream.
const bundled=await build({entryPoints:['src/inference-worker.ts'],bundle:true,write:false,format:'iife',platform:'browser',plugins:[{
  name:'owned-loader-fixture',setup(b){
    b.onResolve({filter:/^cardvision-browser$/},()=>({path:'loader',namespace:'owned-fixture'}));
    b.onLoad({filter:/.*/,namespace:'owned-fixture'},()=>({contents:'export const loadRelease=(...args)=>globalThis.fixtureLoad(...args); export const analysisSize=(w,h)=>({width:w,height:h}); export const resolveHover=()=>({boxIndex:0});',loader:'js'}));
  },
}]});
const config={releaseId:'0123456789abcdef',files:Object.fromEntries(['release.json','detector.onnx','recognizer.onnx','bank.json','bank.identity-groups.json','catalog.json','card-details.json'].map(n=>[`assets/${n}`,{bytes:2,sha256:'0'.repeat(64)}]))};
config.files['assets/card-details.json']={bytes:2,sha256:createHash('sha256').update('[]').digest('hex')};
const flush=async()=>{for(let i=0;i<3;i++)await new Promise(resolve=>setImmediate(resolve));};
function worker(load,extra={}){
  const messages=[];const context={fixtureLoad:load,postMessage:m=>messages.push(m),location:{href:'chrome-extension://owned/inference-worker.js'},URL,fetch:async()=>new Response('[]'),TextDecoder,performance,crypto:{subtle:{digest:async(_,bytes)=>new Uint8Array(createHash('sha256').update(bytes).digest()).buffer}},AbortSignal,console:{error(){}},...extra};
  runInNewContext(bundled.outputFiles[0].text,context);
  return {messages,send:data=>context.onmessage({data})};
}
function release(dispose=async()=>{}){
  return {release:{id:config.releaseId,bank:{entryCount:64}},backend:{detector:'wasm',recognizer:'wasm'},dispose};
}
test('worker loads once, reports the actual fallback backend and releases it',async()=>{
  let loads=0,disposals=0;
  const w=worker(async(url,options)=>{
    loads++;assert.equal(url,'chrome-extension://owned/assets/release.json');
    assert.equal(options.wasmPaths,'chrome-extension://owned/');
    assert.equal(typeof options.deps.fetchFn,'function');return release(async()=>{disposals++;});
  });
  w.send({type:'initialize',config});w.send({type:'initialize',config});await flush();
  assert.equal(loads,1);assert.deepEqual(JSON.parse(JSON.stringify(w.messages)),[{phase:'ready',releaseId:config.releaseId,detector:'wasm',recognizer:'wasm',references:64}]);
  w.send({type:'dispose'});await flush();assert.equal(disposals,1);assert.equal(w.messages.at(-1).type,'disposed');
});
test('worker failures publish no Ready and no retry; release mismatch disposes models',async()=>{
  for(const load of [async()=>{throw new Error('providers failed');},async()=>({...release(),release:{id:'wrong',bank:{entryCount:64}}})]){
    let attempts=0;const w=worker(async(...args)=>{attempts++;return load(...args);});
    w.send({type:'initialize',config});await flush();
    assert.equal(w.messages[0].phase,'failed');assert.equal(w.messages[0].references,0);
    w.send({type:'initialize',config});await flush();assert.equal(attempts,1);
  }
  let disposed=0;const w=worker(async()=>({...release(async()=>{disposed++;}),release:{id:'wrong'}}));
  w.send({type:'initialize',config});await flush();assert.equal(disposed,1);
});
test('disposal during loading suppresses late Ready and releases the completed load',async()=>{
  let finish,disposed=0;const w=worker(()=>new Promise(resolve=>{finish=resolve;}));
  w.send({type:'initialize',config});w.send({type:'dispose'});
  finish(release(async()=>{disposed++;}));await flush();
  assert.equal(disposed,1);assert.deepEqual(w.messages.map(m=>m.type),['disposed']);
  w.send({type:'initialize',config});await flush();assert.equal(w.messages.length,1);
});

class Frame {
  displayWidth=640;displayHeight=360;closed=false;
  close(){this.closed=true;}
}
class Canvas {
  constructor(width,height){this.width=width;this.height=height;}
  getContext(){return {drawImage(){},translate(){},rotate(){},getImageData:()=>({width:this.width,height:this.height})};}
}
test('real worker crops a transient frame, analyzes once and suppresses a late result after disposal',async()=>{
  let finish,disposals=0,resets=0,calls=0;
  const value={...release(async()=>{disposals++;}),release:{...release().release,runtime:{analysisWidth:720}},pipeline:{reset(){resets++;},analyze:async()=>{calls++;return new Promise(resolve=>{finish=resolve;});}}};
  const w=worker(async()=>value,{VideoFrame:Frame,OffscreenCanvas:Canvas});
  w.send({type:'initialize',config});await flush();
  const frame=new Frame();
  w.send({type:'analyze',id:1,frame,roi:{left:0,top:0,width:640,height:360},point:{x:10,y:20},videoTime:1});
  assert.equal(frame.closed,true);assert.equal(calls,1);assert.equal(resets,1);
  const busy=new Frame();w.send({type:'analyze',id:2,frame:busy});assert.equal(busy.closed,true);
  w.send({type:'dispose'});await flush();assert.equal(disposals,0);
  finish({boxes:[],hover:{cards:[]},frame:{width:640,height:360}});await flush();
  assert.equal(disposals,1);assert.equal(w.messages.some(m=>m.type==='analysis'),false);
  assert.equal(w.messages.at(-1).type,'disposed');
});
test('invalid frame bounds are closed without entering upstream inference',async()=>{
  const w=worker(async()=>release(),{VideoFrame:Frame});
  w.send({type:'initialize',config});await flush();
  const frame=new Frame();
  w.send({type:'analyze',id:1,frame,roi:{left:600,top:0,width:100,height:100},point:{x:1,y:1},videoTime:0});
  assert.equal(frame.closed,true);assert.equal(JSON.stringify(w.messages.at(-1)),'{"type":"dropped","id":1}');
});
test('valid completed analysis returns Unknown when no card contains the pointer',async()=>{
  const value={...release(),release:{...release().release,runtime:{analysisWidth:720}},pipeline:{reset(){},analyze:async()=>({boxes:[],hover:{cards:[]},frame:{width:640,height:360}})}};
  const w=worker(async()=>value,{VideoFrame:Frame,OffscreenCanvas:Canvas});
  w.send({type:'initialize',config});await flush();
  const frame=new Frame();w.send({type:'analyze',id:1,frame,roi:{left:0,top:0,width:640,height:360},point:{x:10,y:20},videoTime:0});await flush();
  assert.equal(frame.closed,true);assert.equal(w.messages.at(-1).prediction.kind,'unknown');
});

test('sealed physical-face details survive worker selection; an unsafe reverse URL prevents Ready',async()=>{
  const card={id:'fictional:1',name:'Observed back',manaCost:'',typeLine:'Creature',oracleText:'',artist:'Owned artist',imageUrl:'https://cards.scryfall.io/normal/back/owned.webp',pageUrl:'https://scryfall.com/card/owned/1',parentId:'oracle:fictional',otherFace:{name:'Front',artist:'Owned artist',imageUrl:'https://cards.scryfall.io/normal/front/owned.webp'}};
  for(const unsafe of [false,true]){
    const row=unsafe?{...card,otherFace:{...card.otherFace,imageUrl:'https://evil.invalid/owned.webp'}}:card;
    const bytes=JSON.stringify([row]);
    const sealed={...config,files:{...config.files,'assets/card-details.json':{bytes:Buffer.byteLength(bytes),sha256:createHash('sha256').update(bytes).digest('hex')}}};
    let disposed=0;
    const value={...release(async()=>{disposed++;}),release:{...release().release,runtime:{analysisWidth:720}},pipeline:{reset(){},analyze:async()=>({boxes:[{score:.9,box:[0,0,100,100],className:'face',face:{accepted:true,kept:true,cardId:card.id}}],hover:{cards:[]},frame:{width:640,height:360}})}};
    const w=worker(async()=>value,{VideoFrame:Frame,OffscreenCanvas:Canvas,fetch:async()=>new Response(bytes)});
    w.send({type:'initialize',config:sealed});await flush();
    if(unsafe){assert.equal(w.messages[0].phase,'failed');assert.equal(disposed,1);continue;}
    assert.equal(w.messages[0].phase,'ready');
    w.send({type:'analyze',id:1,frame:new Frame(),roi:{left:0,top:0,width:640,height:360},point:{x:10,y:20},videoTime:0});await flush();
    const result=JSON.parse(JSON.stringify(w.messages.at(-1).prediction));
    assert.deepEqual(result,{kind:'match',card});
    w.send({type:'dispose'});await flush();assert.equal(disposed,1);
  }
});

test('worker loads the selected format release and details without a Modern fallback',async()=>{
  for(const format of ['modern','standard','pioneer','pauper','legacy','vintage','commander','historic','premodern','duel']){
    const assetRoot=`assets/${format}`;
    const scoped={releaseId:config.releaseId,assetRoot,files:Object.fromEntries(Object.entries(config.files).map(([path,pin])=>[path.replace('assets/',`${assetRoot}/`),pin]))};
    let loads=0;
    const w=worker(async url=>{
      assert.equal(url,`chrome-extension://owned/${assetRoot}/release.json`);
      loads++;return release();
    });
    w.send({type:'initialize',config:scoped});await flush();
    assert.equal(loads,1);assert.equal(w.messages.at(-1).phase,'ready');
    w.send({type:'dispose'});await flush();
  }
});

test('local recovery finds a missing face, preserves coordinates and uses the sealed identity',async()=>{
  const card={id:'owned:local',name:'Local fixture',manaCost:'',typeLine:'',oracleText:'',artist:'',imageUrl:null,pageUrl:null};
  const bytes=JSON.stringify([card]);
  const sealed={...config,files:{...config.files,'assets/card-details.json':{bytes:Buffer.byteLength(bytes),sha256:createHash('sha256').update(bytes).digest('hex')}}};
  let calls=0;
  const value={...release(),release:{...release().release,runtime:{analysisWidth:720}},pipeline:{reset(){},analyze:async frame=>{
    calls++;
    return {boxes:calls===1?[]:[{score:.9,box:[0,0,40,60],className:'face',face:{accepted:true,kept:true,cardId:card.id}}],hover:{cards:[]},frame:{width:frame.width,height:frame.height}};
  }}};
  const w=worker(async()=>value,{VideoFrame:Frame,OffscreenCanvas:Canvas,fetch:async()=>new Response(bytes)});
  w.send({type:'initialize',config:sealed});await flush();
  w.send({type:'analyze',id:1,frame:new Frame(),roi:{left:0,top:0,width:640,height:360},point:{x:10,y:20},videoTime:0});await flush();
  assert.equal(calls,2);assert.equal(w.messages.at(-1).prediction.card.name,card.name);
  assert.deepEqual(Array.from(w.messages.at(-1).boxes[0]),[0,0,40/640,60/360]);
});
test('existing ambiguous faces never trigger local zoom to select a convenient identity',async()=>{
  let calls=0;
  const value={...release(),release:{...release().release,runtime:{analysisWidth:720}},pipeline:{reset(){},analyze:async()=>{
    calls++;return {boxes:[0,1].map(()=>({score:.9,box:[0,0,100,100],className:'face',face:null})),hover:{cards:[]},frame:{width:640,height:360}};
  }}};
  const w=worker(async()=>value,{VideoFrame:Frame,OffscreenCanvas:Canvas});
  w.send({type:'initialize',config});await flush();
  w.send({type:'analyze',id:1,frame:new Frame(),roi:{left:0,top:0,width:640,height:360},point:{x:10,y:20},videoTime:0});await flush();
  assert.equal(calls,1);assert.equal(w.messages.at(-1).prediction.kind,'ambiguous');
});
test('empty local passes are bounded and a spent freshness budget starts no extra analysis',async()=>{
  for(const expired of [false,true]){
    let calls=0,clock=0;
    const value={...release(),release:{...release().release,runtime:{analysisWidth:720}},pipeline:{reset(){},analyze:async frame=>{
      calls++;if(expired)clock=2001;
      return {boxes:[],hover:{cards:[]},frame:{width:frame.width,height:frame.height}};
    }}};
    const w=worker(async()=>value,{VideoFrame:Frame,OffscreenCanvas:Canvas,performance:{now:()=>clock}});
    w.send({type:'initialize',config});await flush();
    w.send({type:'analyze',id:1,frame:new Frame(),roi:{left:0,top:0,width:640,height:360},point:{x:10,y:20},videoTime:0});await flush();
    assert.equal(calls,expired?1:3);assert.equal(w.messages.at(-1).prediction.kind,'unknown');
  }
});

test('Stop during local recovery suppresses the local result and starts no further window',async()=>{
  let calls=0,finish,disposed=0;
  const value={...release(async()=>{disposed++;}),release:{...release().release,runtime:{analysisWidth:720}},pipeline:{reset(){},analyze:async frame=>{
    calls++;
    if(calls===1)return {boxes:[],hover:{cards:[]},frame:{width:frame.width,height:frame.height}};
    return new Promise(resolve=>{finish=resolve;});
  }}};
  const w=worker(async()=>value,{VideoFrame:Frame,OffscreenCanvas:Canvas});
  w.send({type:'initialize',config});await flush();
  w.send({type:'analyze',id:1,frame:new Frame(),roi:{left:0,top:0,width:640,height:360},point:{x:10,y:20},videoTime:0});await flush();
  assert.equal(calls,2);w.send({type:'dispose'});
  finish({boxes:[],hover:{cards:[]},frame:{width:320,height:180}});await flush();
  assert.equal(calls,2);assert.equal(disposed,1);
  assert.equal(w.messages.some(m=>m.type==='analysis'),false);
  assert.equal(w.messages.at(-1).type,'disposed');
});

test('a single rejected crop retries detection on a rotated frame without changing identity thresholds',async()=>{
  const card={id:'owned:rotated',name:'Rotated fixture',manaCost:'',typeLine:'',oracleText:'',artist:'',imageUrl:null,pageUrl:null};
  const bytes=JSON.stringify([card]);
  const sealed={...config,files:{...config.files,'assets/card-details.json':{bytes:Buffer.byteLength(bytes),sha256:createHash('sha256').update(bytes).digest('hex')}}};
  for(const mode of ['match','ambiguous','different-surface','expired','stop']){
    let calls=0,clock=0,finish;const inputs=[];
    const value={...release(),release:{...release().release,runtime:{analysisWidth:720}},pipeline:{reset(){},analyze:async(frame,time,point)=>{
      inputs.push({width:frame.width,height:frame.height,point});calls++;
      const box=calls===1?[300,180,140,100]:mode==='different-surface'?[180,150,100,300]:[180,200,100,140];
      const face={accepted:calls>1,kept:calls>1,cardId:calls>1?card.id:null};
      const result={boxes:[{score:.9,box,className:'face',face}],hover:{cards:[]},frame:{width:frame.width,height:frame.height}};
      if(calls===1 && mode==='expired')clock=2001;
      if(calls>1 && mode==='ambiguous')result.boxes.push({...result.boxes[0]});
      if(calls>1 && mode==='stop')return new Promise(resolve=>{finish=()=>resolve(result);});
      return result;
    }}};
    const w=worker(async()=>value,{VideoFrame:Frame,OffscreenCanvas:Canvas,fetch:async()=>new Response(bytes),performance:{now:()=>clock}});
    w.send({type:'initialize',config:sealed});await flush();
    w.send({type:'analyze',id:1,frame:new Frame(),roi:{left:0,top:0,width:640,height:360},point:{x:400,y:220},videoTime:0});await flush();
    assert.equal(calls,mode==='expired'?1:2,mode);
    if(mode==='expired'){assert.equal(w.messages.at(-1).prediction.kind,'unknown');continue;}
    assert.deepEqual(JSON.parse(JSON.stringify(inputs[1])),{width:360,height:640,point:{x:220,y:240}});
    if(mode==='stop'){
      w.send({type:'dispose'});finish();await flush();
      assert.equal(w.messages.some(m=>m.type==='analysis'),false);assert.equal(w.messages.at(-1).type,'disposed');continue;
    }
    const message=w.messages.at(-1);
    if(mode==='match'){
      assert.equal(message.prediction.card.name,card.name);
      assert.equal(message.boxes.length,1);
      const expected=[300/640,180/360,140/640,100/360];
      message.boxes[0].forEach((v,i)=>assert.ok(Math.abs(v-expected[i])<1e-9));
    }else assert.equal(message.prediction.kind,'unknown',mode);
  }
});

test('a tilted rejected face gets bounded local realignment after the quarter-turn fails',async()=>{
  const card={id:'owned:tilted',name:'Tilted fixture',manaCost:'',typeLine:'',oracleText:'',artist:'',imageUrl:null,pageUrl:null};
  const bytes=JSON.stringify([card]);
  const sealed={...config,files:{...config.files,'assets/card-details.json':{bytes:Buffer.byteLength(bytes),sha256:createHash('sha256').update(bytes).digest('hex')}}};
  for(const mode of ['match','ambiguous','expired','stop','unknown']){
    let calls=0,clock=0,finish;
    const value={...release(),release:{...release().release,runtime:{analysisWidth:720}},pipeline:{reset(){},analyze:async(frame,time,point)=>{
      calls++;
      if(calls===2 && mode==='expired')clock=2001;
      const box=calls===1?[250,130,120,100]:[point.x-60,point.y-40,120,80];
      const face={accepted:calls>2 && mode!=='unknown',kept:true,cardId:card.id};
      const boxes=calls===2?[]:[{score:.9,box,className:'face',face}];
      if(calls>2 && mode==='ambiguous')boxes.push({...boxes[0]});
      const result={boxes,hover:{cards:[]},frame:{width:frame.width,height:frame.height}};
      if(calls>2 && mode==='stop')return new Promise(resolve=>{finish=()=>resolve(result);});
      return result;
    }}};
    const w=worker(async()=>value,{VideoFrame:Frame,OffscreenCanvas:Canvas,fetch:async()=>new Response(bytes),performance:{now:()=>clock}});
    w.send({type:'initialize',config:sealed});await flush();
    w.send({type:'analyze',id:1,frame:new Frame(),roi:{left:0,top:0,width:640,height:360},point:{x:310,y:180},videoTime:0});await flush();
    if(mode==='stop'){
      assert.equal(calls,3);w.send({type:'dispose'});finish();await flush();
      assert.equal(w.messages.some(m=>m.type==='analysis'),false);continue;
    }
    assert.equal(calls,mode==='expired'?2:mode==='match'?3:4,mode);
    assert.equal(w.messages.at(-1).prediction.kind,mode==='match'?'match':'unknown',mode);
    if(mode==='match')assert.equal(w.messages.at(-1).prediction.card.id,card.id);
  }
});
