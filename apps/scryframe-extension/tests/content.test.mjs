import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const script = await readFile(new URL('../dist/content.js',import.meta.url),'utf8');
async function exercise(overrides = {}, bindingSender = {id:'owned',url:'chrome-extension://owned/background.js'}) {
  let sample;
  let incoming;
  const messages = [];
  let now=1000;let timerId=0;const timers=new Map();
  const advance=async milliseconds=>{const end=now+milliseconds;while(true){const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;now=next[1].at;timers.delete(next[0]);next[1].fn();await new Promise(resolve=>setImmediate(resolve));}now=end;await new Promise(resolve=>setImmediate(resolve));};
  const listeners = new Map();
  class Video {
    addEventListener(name,fn){listeners.set(name,fn);}
    removeEventListener(name){listeners.delete(name);}
    videoWidth = 640; videoHeight = 360; parentElement = null;readyState=2;seeking=false;
    getBoundingClientRect() { return {left:0,top:0,width:640,height:360}; }
  }
  class Frame {}
  const video = new Video();
  const overlays = [];
  const style = {transform:'none',objectFit:'contain',objectPosition:'50% 50%',borderLeftWidth:'0px',borderTopWidth:'0px',borderRightWidth:'0px',borderBottomWidth:'0px',paddingLeft:'0px',paddingTop:'0px',paddingRight:'0px',paddingBottom:'0px',...overrides};
  const environment = {
    document:{dispatchEvent:() => {},addEventListener:(name,fn) => listeners.set(name,fn),removeEventListener:name => listeners.delete(name),elementsFromPoint:() => [video],activeElement:null,
      documentElement:{append:element => {overlays.push(element); element.attached = true;}},
      createElement:() => ({style:{},setAttribute() {},attachShadow(){return {append(){}};},showPopover(){this.shown=true;},remove() {this.attached = false;}})},
    chrome:{runtime:{id:'owned',getURL:path => 'chrome-extension://owned/'+path,sendMessage:async value => {messages.push(value); if (value.type === 'pointer') sample = value.sample; return {ready:true};},onMessage:{addListener:fn => incoming = fn,removeListener:() => {}}}},
    ResizeObserver:class {observe() {} disconnect() {}}, MutationObserver:class {observe() {} disconnect() {}},
    window:{addEventListener:(name,fn) => listeners.set(name,fn),removeEventListener:name => listeners.delete(name)}, visualViewport:null,
    setInterval:()=>1,clearInterval:()=>{},setTimeout:(fn,delay)=>{const id=++timerId;timers.set(id,{fn,at:now+delay});return id;}, clearTimeout:id=>timers.delete(id), HTMLVideoElement:Video, HTMLIFrameElement:Frame, Event, performance:{now:() => now}, getComputedStyle:() => style, innerWidth:1000, innerHeight:700, devicePixelRatio:2,
  };
  runInNewContext(script,environment);
  if (bindingSender) incoming({type:'bind-pointer',session:'session-1'},bindingSender);
  listeners.get('pointermove')({clientX:200,clientY:150});
  await new Promise(resolve => setImmediate(resolve));
  await advance(350);
  return {sample,messages,listeners,incoming,environment,overlays,advance};
}
test('plain top-frame video reports pointer and intrinsic dimensions', async () => {
  assert.equal((await exercise()).sample.videoWidth,640);
});
test('does not report before worker binding or accept a content-context binding', async () => {
  assert.equal((await exercise({},null)).sample,undefined);
  assert.equal((await exercise({},{id:'owned',tab:{id:1}})).sample,undefined);
  assert.equal((await exercise({},{id:'other'})).sample,undefined);
});
for (const property of ['paddingRight','paddingBottom','paddingLeft','paddingTop','borderRightWidth','borderBottomWidth']) {
  test(`rejects unsupported ${property}`, async () => assert.equal((await exercise({[property]:'100px'})).sample,null));
}
test('scroll invalidates and re-samples a stationary pointer with a new geometry generation', async () => {
  const context = await exercise();
  const before = context.messages.at(-1).geometryGeneration;
  context.listeners.get('scroll')();
  assert.equal(context.messages.at(-1).type,'geometry');
  assert.equal(context.messages.at(-1).geometryGeneration,before+1);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(context.messages.at(-1).type,'pointer');
  assert.equal(context.messages.at(-1).geometryGeneration,before+1);
  context.incoming({type:'stop-pointer'},{id:'owned',url:'chrome-extension://owned/background.js'});
  assert.equal(context.listeners.has('scroll'),false);
  assert.equal(context.listeners.has('resize'),false);
});
test('identity transforms preserve mapping while translated players stay unsupported', async () => {
  const context = await exercise({transform:'matrix(1, 0, 0, 1, 0, 0)'});
  assert.equal(context.sample.x,200);
  assert.equal((await exercise({transform:'matrix(1,0,0,1,1,0)'})).sample,null);
  assert.equal((await exercise({transform:'matrix(2,0,0,2,0,0)'})).sample,null);
});
test('transformed players produce an explicit unsupported reason', async () => {
  const context = await exercise({transform:'matrix(0,1,-1,0,0,0)'});
  assert.equal(context.sample,null);
  assert.equal(context.messages.at(-1).reason,'unsupported');
});

test('the final pointer position is eventually reported when movement is throttled', async () => {
  const context = await exercise();
  context.listeners.get('pointermove')({clientX:250,clientY:160});
  context.listeners.get('pointermove')({clientX:300,clientY:170});
  await context.advance(350);
  assert.equal(context.messages.at(-1).sample.x,300);
  assert.equal(context.messages.at(-1).sample.y,170);
});

test('viewport changes clear pre-zoom CSS coordinates until a new pointer event', async () => {
  const context = await exercise();
  context.environment.innerWidth = 800;
  context.listeners.get('resize')();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(context.messages.at(-1).type,'geometry');

  context.listeners.get('pointermove')({clientX:160,clientY:120});
  await context.advance(350);
  assert.equal(context.messages.at(-1).type,'pointer');
  assert.equal(context.messages.at(-1).sample.viewportWidth,800);
});

test('iframe entry, document exit and frame focus clear stale top-frame video selection', async () => {
  const context = await exercise();
  const frame = new context.environment.HTMLIFrameElement();
  context.environment.document.elementsFromPoint = () => [frame];

  context.listeners.get('pointermove')({clientX:200,clientY:150});
  assert.equal(context.messages.at(-1).reason,'embedded');
  assert.equal(context.messages.at(-1).sample,null);
  context.listeners.get('pointerout')({relatedTarget:frame,target:{}});
  assert.equal(context.messages.at(-1).reason,'embedded');
  context.listeners.get('pointerout')({relatedTarget:null,target:{}});
  assert.equal(context.messages.at(-1).reason,'unavailable');
  context.environment.document.activeElement = frame;
  context.listeners.get('blur')();
  assert.equal(context.messages.at(-1).reason,'embedded');
  context.incoming({type:'stop-pointer'},{id:'owned',url:'chrome-extension://owned/background.js'});
  assert.equal(context.listeners.has('pointerout'),false);
  assert.equal(context.listeners.has('blur'),false);
});

test('preview UI never mounts in the captured page or installs a page overlay shortcut', async () => {
  const context = await exercise();
  assert.equal(context.listeners.has('keydown'),false);
  assert.equal(context.overlays.length,0);
  assert.equal(context.messages.some(m=>m.type==='overlay-block'),false);
});

test('binding remeasures geometry after browser panel layout changes before injection',async()=>{
  const context=await exercise();
  assert.equal(context.messages[0].type,'geometry');
  assert.equal(context.messages[0].geometryGeneration,1);
  assert.equal(context.messages[0].viewport.width,1000);
});

test('playback resuming invalidates stale selection and requests fresh geometry once per event',async()=>{
  const c=await exercise();const count=c.messages.filter(m=>m.type==='geometry').length;
  c.listeners.get('playing')();
  assert.equal(c.messages.at(-2).sample,null);
  assert.equal(c.messages.at(-1).type,'geometry');
  assert.equal(c.messages.filter(m=>m.type==='geometry').length,count+1);
  c.incoming({type:'stop-pointer'},{id:'owned',url:'chrome-extension://owned/background.js'});
  assert.equal(c.listeners.has('playing'),false);
});

test('only current extension-bound outlines mount; geometry and Stop remove them',async()=>{
  const c=await exercise();const pointer=c.messages.at(-1);
  const packet={session:'session-1',geometryGeneration:pointer.geometryGeneration,sequence:pointer.sequence,sample:pointer.sample,boxes:[[.1,.1,.2,.3]],expiresAt:Date.now()+1500};
  const sender={id:'owned',url:'chrome-extension://owned/background.js'};
  c.incoming({type:'draw-outlines',packet},{id:'other'},()=>{});assert.equal(c.overlays.length,0);
  c.incoming({type:'draw-outlines',packet:{...packet,session:'old'}},sender,()=>{});assert.equal(c.overlays.length,0);
  let response;c.incoming({type:'draw-outlines',packet},sender,value=>response=value);
  assert.equal(response.drawn,true);assert.equal(c.overlays.at(-1).attached,true);assert.equal(c.overlays.at(-1).shown,true);
  c.listeners.get('scroll')();assert.equal(c.overlays.at(-1).attached,false);
  c.incoming({type:'draw-outlines',packet},sender,()=>{});assert.equal(c.overlays.length,1);
  await new Promise(resolve=>setImmediate(resolve));
  const next=c.messages.at(-1);c.incoming({type:'draw-outlines',packet:{...packet,geometryGeneration:next.geometryGeneration,sequence:next.sequence}},sender,()=>{});
  assert.equal(c.overlays.at(-1).attached,true);
  c.incoming({type:'stop-pointer'},sender);assert.equal(c.overlays.at(-1).attached,false);
});

test('deliberate hover waits 350ms, tolerates 6px jitter and is not restarted by repeated pointer reports',async()=>{
 const c=await exercise();
 c.listeners.get('pointermove')({clientX:400,clientY:200});
 assert.equal(c.messages.at(-1).sample,null);
 await c.advance(200);
 c.listeners.get('pointermove')({clientX:406,clientY:200});
 await c.advance(149);
 assert.equal(c.messages.filter(m=>m.type==='pointer' && m.sample?.x>=400).length,0);
 await c.advance(1);
 assert.equal(c.messages.at(-1).sample.x,406);
 assert.equal(c.listeners.has('click'),false);
 assert.equal(c.listeners.has('pointerdown'),false);
});

test('movement beyond the anchor restarts hover and geometry invalidation requires a fresh dwell',async()=>{
 const c=await exercise();
 c.listeners.get('pointermove')({clientX:400,clientY:200});await c.advance(300);
 c.listeners.get('pointermove')({clientX:407,clientY:200});await c.advance(349);
 assert.equal(c.messages.at(-1).sample,null);
 await c.advance(1);assert.equal(c.messages.at(-1).sample.x,407);
 c.listeners.get('seeking')();await c.advance(349);
 assert.equal(c.messages.filter(m=>m.type==='pointer').at(-1).sample,null);
 await c.advance(1);assert.equal(c.messages.at(-1).sample.x,407);
});

for(const reason of ['pointerleave','stop'])test(`pending hover cannot publish after ${reason}`,async()=>{
 const c=await exercise();c.listeners.get('pointermove')({clientX:400,clientY:200});
 if(reason==='stop')c.incoming({type:'stop-pointer'},{id:'owned',url:'chrome-extension://owned/background.js'});
 else c.listeners.get('pointerleave')();
 const count=c.messages.length;await c.advance(1000);
 assert.equal(c.messages.length,count);
});


test('pause or resume resets dwell only for the authenticated current session',async()=>{
 const c=await exercise();const sender={id:'owned',url:'chrome-extension://owned/background.js'};
 const before=c.messages.length;
 c.incoming({type:'reset-hover',session:'old'},sender);
 c.incoming({type:'reset-hover',session:'session-1'},{...sender,tab:{id:1}});
 assert.equal(c.messages.length,before);
 c.incoming({type:'reset-hover',session:'session-1'},sender);
 assert.equal(c.messages.at(-1).sample,null);
 await c.advance(349);assert.equal(c.messages.at(-1).sample,null);
 await c.advance(1);assert.equal(c.messages.at(-1).sample.x,200);
});
