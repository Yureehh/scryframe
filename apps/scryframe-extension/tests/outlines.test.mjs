import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detectionOutlines,outlineBoxes,outlinePacket,projectOutlines} from '../dist/outlines.js';
import {OutlineView} from '../dist/outline-view.js';
const sample={x:100,y:100,left:0,top:0,width:640,height:360,videoWidth:640,videoHeight:360,viewportWidth:1000,viewportHeight:700};
const face=(box,score=1)=>({className:'face',box,score,face:null});
test('all visible face detections survive Unknown recognition; backs are excluded and bounds clipped',()=>{
  const boxes=detectionOutlines([face([-20,0,84,180]),face([320,180,640,360]),{className:'back',box:[0,0,20,20],face:null}],640,360);
  assert.deepEqual(boxes,[[0,0,.1,.5],[.5,.5,.5,.5]]);assert.equal(outlineBoxes(boxes),true);
  assert.throws(()=>detectionOutlines(Array.from({length:129},()=>face([0,0,10,10])),640,360));
  assert.throws(()=>detectionOutlines([face([NaN,0,10,10])],640,360));
});
test('hostile outline arrays, envelopes and nonfinite coordinates cannot reach DOM rendering',()=>{
  for(const boxes of [[[0,0,0,1]],[[0,0,1,NaN]],[[.9,0,.2,1]],[[0,0,1,1,'html']],Array.from({length:129},()=>[0,0,1,1])])assert.equal(outlineBoxes(boxes),false);
  const packet={session:'a',geometryGeneration:0,sequence:1,sample,boxes:[[0,0,1,1]],expiresAt:1000};assert.equal(outlinePacket(packet),true);
  for(const patch of [{session:''},{geometryGeneration:-1},{sequence:Infinity},{expiresAt:NaN},{sample:{...sample,url:'https://untrusted.invalid'}},{sample:{...sample,width:1e9}},{html:'<script>'}])assert.equal(outlinePacket({...packet,...patch}),false);
});
test('normalized video boxes map to CSS pixels for contain, cover and viewport clipping',()=>{
  assert.deepEqual(projectOutlines([[0,0,1,1]],{...sample,left:100,top:100,width:800,height:600}),[{left:100,top:175,width:800,height:450}]);
  assert.deepEqual(projectOutlines([[0,0,1,1]],{...sample,width:640,height:480,fit:'cover'}),[{left:0,top:0,width:640,height:480}]);
  assert.deepEqual(projectOutlines([[0,0,1,1]],{...sample,left:-100,top:-50}),[{left:0,top:0,width:540,height:310}]);
  // Source pixels and device pixel ratio never multiply CSS box positions.
  assert.deepEqual(projectOutlines([[.5,.5,.25,.25]],sample),[{left:320,top:180,width:160,height:90}]);
});
function viewFixture(){
  const nodes=[],timers=[];const video={readyState:2,seeking:false,videoWidth:640,videoHeight:360,getBoundingClientRect:()=>({left:0,top:0,width:640,height:360})};
  globalThis.innerWidth=1000;globalThis.innerHeight=700;
  globalThis.document={documentElement:{append(n){n.attached=true;}},createElement(){const node={style:{},attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v;},attachShadow(){return {append:child=>this.children.push(child)};},showPopover(){this.shown=true;},remove(){this.attached=false;}};nodes.push(node);return node;}};
  const view=new OutlineView(()=>video);
  return {view,video,nodes,packet:{session:'a',geometryGeneration:0,sequence:1,sample,boxes:[[.1,.1,.3,.4],[.3,.1,.3,.4]],expiresAt:Date.now()+1000}};
}
test('unobtrusive top-layer outlines highlight only a unique surface and reject stale/changed video',()=>{
  const {view,video,nodes,packet}=viewFixture();
  try{
    assert.equal(view.draw(packet,{clientX:70,clientY:50}),true);const host=nodes[0];
    assert.equal(host.shown,true);assert.equal(host.attrs['aria-hidden'],'true');assert.match(host.style.cssText,/pointer-events:none/);
    assert.match(host.children[0].style.border,/2px/);assert.match(host.children[1].style.border,/1px/);
    view.highlight({clientX:200,clientY:50});assert.ok(host.children.every(m=>m.style.border.startsWith('1px')));
    view.clear();assert.equal(host.attached,false);
    assert.equal(view.draw({...packet,expiresAt:Date.now()-1},null),false);
    video.seeking=true;assert.equal(view.draw(packet,null),false);video.seeking=false;
    video.getBoundingClientRect=()=>({left:20,top:0,width:640,height:360});assert.equal(view.draw(packet,null),false);
  }finally{view.clear();delete globalThis.document;}
});


test('outline reliability uses detector score independently of accepted identity',()=>{
 const box=[0,0,64,36];
 assert.deepEqual(detectionOutlines([face(box,.69),face(box,.70)],640,360),[[0,0,.1,.1]]);
 assert.deepEqual(detectionOutlines([{...face(box,.4),face:{accepted:true,kept:true,cardId:'known'}}],640,360),[]);
 for(const score of [undefined,NaN,-1,1.1])assert.throws(()=>detectionOutlines([{...face(box),score}],640,360));
});

test('pointer motion within one surface avoids style writes and still clears an ambiguous highlight',()=>{
 const {view,nodes,packet}=viewFixture();
 try{
  view.draw(packet,{clientX:70,clientY:50});
  let writes=0;
  for(const mark of nodes[0].children)mark.style=new Proxy(mark.style,{set(target,key,value){writes++;target[key]=value;return true;}});
  for(let x=71;x<100;x++)view.highlight({clientX:x,clientY:50});
  assert.equal(writes,0);
  view.highlight({clientX:200,clientY:50});
  assert.ok(nodes[0].children.every(mark=>mark.style.border.startsWith('1px')));
  assert.equal(writes,2);
  view.highlight(null);assert.equal(writes,2);
 }finally{view.clear();delete globalThis.document;}
});
