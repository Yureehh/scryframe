import {test} from 'node:test';
import assert from 'node:assert/strict';
const runtime={phase:'disabled',releaseId:null,detector:null,recognizer:null,references:0};
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {panelState} from '../dist/panel-protocol.js';
const source=(await readFile(new URL('../dist/panel.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
const ready={phase:'ready',session:'session-1',geometryReady:true,width:1000,height:700,runtime,recognition:{kind:'idle',card:null},validForMs:0,recognitionPaused:false};
const stopped={phase:'stopped',session:null,geometryReady:false,width:0,height:0,runtime,recognition:{kind:'idle',card:null},validForMs:0,recognitionPaused:false};
async function fixture(loader=async()=>{throw new Error('not requested');}) {
  const elements=new Map();let poll;const replies=[];const events={};const revoked=[];
  const context={runtimeFormats:{modern:{releaseId:"1111111111111111"},standard:{releaseId:"2222222222222222"},pioneer:{releaseId:"3333333333333333"}},panelState,URL:{createObjectURL:()=> 'blob:owned',revokeObjectURL:url=>revoked.push(url)},AbortController,setTimeout,clearTimeout,loadCardImage:loader,document:{body:{dataset:{}},querySelector:id=>{
    if(!elements.has(id)) elements.set(id,{textContent:'',hidden:['#preview','#card-image','#card-link','#load-image','#pause'].includes(id),disabled:false,decode:async()=>{},naturalWidth:640,naturalHeight:890,contains:()=>false,focus(){this.focused=true;},setAttribute(name,value){this[name]=value;},removeAttribute(name){delete this[name];},addEventListener:(type,fn)=>elements.get(id)[type]=fn});
    return elements.get(id);
  }},chrome:{runtime:{sendMessage:m=>new Promise((resolve,reject)=>replies.push({m,resolve,reject}))},windows:{getCurrent:async()=>({id:7})},sidePanel:{close:async options=>{context.closed=options;}}},
  setInterval:(fn,ms)=>{context.pollMs=ms;poll=fn;return 1;},clearInterval:()=>{},window:{addEventListener:(name,fn)=>events[name]=fn}};
  vm.runInNewContext(source,context);
  replies.shift().resolve(ready);await drain();
  return {elements,replies,poll,context,events,revoked};
}
async function drain(){for(let i=0;i<5;i++) await new Promise(resolve=>setImmediate(resolve));}
test('Stop cannot be overwritten by an older pending status response',async()=>{
  const f=await fixture();f.poll();const old=f.replies.shift();
  const stop=f.elements.get('#stop').click();
  assert.equal(f.replies[0].m.type,'panel-stop');
  f.replies.shift().resolve(stopped);await stop;
  old.resolve(ready);await drain();
  assert.equal(f.elements.get('#status').textContent,'Capture off');
  assert.equal(f.elements.get('#stop').disabled,true);
});
test('failed Stop remains actionable with an honest error instead of clearing it',{timeout:1000},async()=>{
  const f=await fixture();const stop=f.elements.get('#stop').click();
  f.replies.shift().resolve(null);await stop;
  assert.match(f.elements.get('#description').textContent,/Could not confirm Stop/);
  assert.equal(f.elements.get('#stop').disabled,false);
});
test('active panel describes capture honestly without duplicating browser branding',async()=>{
  const f=await fixture();
  assert.equal(f.elements.get('#heading').textContent,'Capture is ready.');
  assert.match(f.elements.get('#description').textContent,/not connected in this capture-only build/);
  const html=await readFile(new URL('../dist/panel.html',import.meta.url),'utf8');
  assert.doesNotMatch(html,/<img class="mark"|<span>Scryframe<\/span>/);
  assert.doesNotMatch(html,/id="about"|preview-controls/);
  assert.ok(html.indexOf('id="pin"')<html.indexOf('id="pause"'));
  assert.ok(html.indexOf('id="pause"')<html.indexOf('id="stop"'));
  assert.ok(html.indexOf('id="stop"')<html.indexOf('id="close"'));
  assert.doesNotMatch(html,/id="runtime"|id="diagnostics"|id="card-text"|On your device/);
  assert.match(html,/id="stop"[^>]*aria-label="Stop capture"/);
});

const card={id:'a',name:'<img src=x onerror=alert(1)>',manaCost:'{G}',typeLine:'Creature',oracleText:'Safe plain text',artist:'Artist',imageUrl:null,pageUrl:'https://scryfall.com/card/set/1/name'};
const match={...ready,runtime:{phase:'ready',releaseId:'0123456789abcdef',detector:'wasm',recognizer:'wasm',references:64},recognition:{kind:'match',card},validForMs:1000};
test('preview renders metadata as text, holds only an explicitly stale reference while reading, and clears on Stop',async()=>{
  const f=await fixture();f.poll();f.replies.shift().resolve(match);await drain();
  assert.equal(f.elements.get('#heading').textContent,card.name);
  assert.equal(f.elements.get('#preview').hidden,false);
  assert.equal(f.elements.get('#card-link').href,card.pageUrl);
  f.elements.get('#preview').pointerenter();
  f.poll();f.replies.shift().resolve({...match,recognition:{kind:'idle',card:null},validForMs:0});await drain();
  assert.match(f.elements.get('#mode').textContent,/no longer live/);
  assert.equal(f.elements.get('#preview').hidden,false);
  const stop=f.elements.get('#stop').click();f.replies.shift().resolve(stopped);await stop;
  assert.equal(f.elements.get('#preview').hidden,true);
  assert.equal(f.elements.get('#card-link').href,undefined);
});
test('leaving the preview or changing sessions removes the old reference',async()=>{
  const f=await fixture();f.poll();f.replies.shift().resolve(match);await drain();
  f.elements.get('#preview').pointerenter();
  f.poll();f.replies.shift().resolve({...match,session:'new-session',recognition:{kind:'idle',card:null},validForMs:0});await drain();
  assert.equal(f.elements.get('#preview').hidden,true);
});

test('keyboard focus keeps a labeled reference usable until blur, but never across Stop',async()=>{
  const f=await fixture();f.poll();f.replies.shift().resolve(match);await drain();
  f.elements.get('#preview').focusin();
  f.poll();f.replies.shift().resolve({...match,recognition:{kind:'idle',card:null},validForMs:0});await drain();
  assert.equal(f.elements.get('#preview').hidden,false);
  assert.match(f.elements.get('#mode').textContent,/no longer live/);
  f.elements.get('#preview').focusout({relatedTarget:null});
  f.poll();f.replies.shift().resolve({...match,recognition:{kind:'idle',card:null},validForMs:0});await drain();
  assert.equal(f.elements.get('#preview').hidden,true);
});

test('geometry waiting cannot leave a usable-looking live prediction',async()=>{
  const f=await fixture();f.poll();f.replies.shift().resolve({...match,geometryReady:false});await drain();
  assert.equal(f.elements.get('#preview').hidden,true);
  assert.equal(f.elements.get('#heading').textContent,'Waiting for the video.');
  assert.match(f.elements.get('#description').textContent,/Play the video/);
});

test('pin retains a labeled reference through new predictions, seeks and tab pause but clears on navigation',async()=>{
  const f=await fixture();f.poll();f.replies.shift().resolve(match);await drain();
  f.elements.get('#pin').click();assert.equal(f.elements.get('#pin')['aria-pressed'],'true');
  f.poll();f.replies.shift().resolve({...match,geometryReady:false,recognition:{kind:'idle',card:null},validForMs:0});await drain();
  assert.equal(f.elements.get('#preview').hidden,false);assert.match(f.elements.get('#mode').textContent,/Pinned reference/);
  f.poll();f.replies.shift().resolve({...match,phase:'paused',geometryReady:false,recognition:{kind:'idle',card:null},validForMs:0});await drain();
  assert.equal(f.elements.get('#preview').hidden,false);
  f.poll();f.replies.shift().resolve({...match,session:'different'});await drain();
  assert.equal(f.elements.get('#pin')['aria-pressed'],'false');
});
test('Escape dismisses without stopping capture or reopening on the same result',async()=>{
  const f=await fixture();f.poll();f.replies.shift().resolve(match);await drain();
  let prevented=false;f.events.keydown({key:'Escape',preventDefault(){prevented=true;}});
  assert.equal(prevented,true);assert.equal(f.elements.get('#preview').hidden,true);assert.equal(f.elements.get('#stop').focused,true);
  f.poll();f.replies.shift().resolve(match);await drain();assert.equal(f.elements.get('#preview').hidden,true);
  f.poll();f.replies.shift().resolve({...match,recognition:{kind:'idle',card:null},validForMs:0});await drain();
  f.poll();f.replies.shift().resolve(match);await drain();assert.equal(f.elements.get('#preview').hidden,false);
});
test('unpin refreshes current state instead of converting a stale reference into a live observation',async()=>{
  const f=await fixture();f.poll();f.replies.shift().resolve(match);await drain();
  f.elements.get('#pin').click();f.elements.get('#pin').click();
  assert.equal(f.elements.get('#preview').hidden,true);
  f.replies.shift().resolve({...match,recognition:{kind:'idle',card:null},validForMs:0});await drain();
  assert.equal(f.elements.get('#preview').hidden,true);
});
test('reading controls holds the original card while a different prediction arrives',async()=>{
  const f=await fixture();f.poll();f.replies.shift().resolve(match);await drain();f.elements.get('#preview').focusin();
  f.poll();f.replies.shift().resolve({...match,recognition:{kind:'match',card:{...card,id:'other',name:'Next card'}}});await drain();
  assert.equal(f.elements.get('#heading').textContent,card.name);assert.match(f.elements.get('#mode').textContent,/no longer live/);
});

test('recognition pause is explicit about the still-running capture and Stop outranks a late pause reply',async()=>{
  const f=await fixture();f.poll();f.replies.shift().resolve(match);await drain();
  const pausing=f.elements.get('#pause').click();const request=f.replies.shift();
  assert.equal(request.m.type,'panel-pause');assert.equal(request.m.paused,true);
  request.resolve({...match,recognitionPaused:true,recognition:{kind:'idle',card:null},validForMs:0});await pausing;
  assert.match(f.elements.get('#status').textContent,/capture still on/);assert.equal(f.elements.get('#pause')['aria-label'],'Resume recognition');
  const resuming=f.elements.get('#pause').click();const late=f.replies.shift();
  const stopping=f.elements.get('#stop').click();f.replies.shift().resolve(stopped);await stopping;
  late.resolve(match);await resuming;assert.equal(f.elements.get('#status').textContent,'Capture off');
});

test('unpin ignores a status read started before the user unpinned',async()=>{
  const f=await fixture();f.poll();f.replies.shift().resolve(match);await drain();f.elements.get('#pin').click();
  f.poll();const old=f.replies.shift();f.elements.get('#pin').click();
  old.resolve(match);await drain();assert.equal(f.elements.get('#preview').hidden,true);
  f.poll();f.replies.shift().resolve({...match,recognition:{kind:'idle',card:null},validForMs:0});await drain();
  assert.equal(f.elements.get('#preview').hidden,true);
});

test('accepted cards automatically load a full image once and show no parallel text fields',async()=>{
  let calls=0;const f=await fixture(async()=>{calls++;return new Blob(['fixture']);});
  const state={...match,recognition:{kind:'match',card:{...card,imageUrl:'https://cards.scryfall.io/normal/front/a/b/card.jpg'}}};
  f.poll();f.replies.shift().resolve(state);await drain();
  assert.equal(calls,1);assert.equal(f.elements.get('#card-image').hidden,false);
  assert.equal(f.elements.get('#heading').hidden,true);assert.equal(f.elements.has('#card-text'),false);
  f.poll();f.replies.shift().resolve(state);await drain();assert.equal(calls,1);
  const stop=f.elements.get('#stop').click();f.replies.shift().resolve(stopped);await stop;
  assert.deepEqual(f.revoked,['blob:owned']);
});
test('late automatic image download cannot restore an image after Stop',async()=>{
  let finish,signal;const f=await fixture((url,s)=>{signal=s;return new Promise(resolve=>finish=resolve);});
  f.poll();f.replies.shift().resolve({...match,recognition:{kind:'match',card:{...card,imageUrl:'https://cards.scryfall.io/normal/front/a/b/card.jpg'}}});await drain();
  const stop=f.elements.get('#stop').click();f.replies.shift().resolve(stopped);await stop;
  assert.equal(signal.aborted,true);finish(new Blob(['late']));await drain();
  assert.equal(f.elements.get('#card-image').hidden,true);assert.equal(f.elements.get('#preview').hidden,true);
});

test('invalid geometry cannot trigger an automatic network image request',async()=>{
  let calls=0;const f=await fixture(async()=>{calls++;return new Blob(['image']);});
  f.poll();f.replies.shift().resolve({...match,geometryReady:false,recognition:{kind:'match',card:{...card,imageUrl:'https://cards.scryfall.io/normal/front/a/b/card.jpg'}}});await drain();
  assert.equal(calls,0);assert.equal(f.elements.get('#preview').hidden,true);
});

test('close stops the session before closing the browser panel',async()=>{
  const f=await fixture();
  const closing=f.elements.get('#close').click();
  assert.equal(f.context.closed,undefined);
  assert.equal(f.replies[0].m.type,'panel-stop');
  f.replies.shift().resolve(stopped);await closing;
  assert.equal(f.context.closed.windowId,7);
});
test('failed Stop keeps the panel open and a failed browser close remains actionable',async()=>{
  const f=await fixture();const closing=f.elements.get('#close').click();
  f.replies.shift().reject(new Error('failed'));await closing;
  assert.equal(f.context.closed,undefined);assert.equal(f.elements.get('#close').disabled,false);
  const retry=f.elements.get('#close').click();f.replies.shift().resolve(stopped);
  f.context.chrome.sidePanel.close=async()=>{throw new Error('unavailable');};await retry;
  assert.equal(f.elements.get('#heading').textContent,'Could not close the panel.');
  assert.equal(f.elements.get('#close').disabled,false);
});
test('header pin focus retains the reference while choosing to pin it',async()=>{
  const f=await fixture();f.poll();f.replies.shift().resolve(match);await drain();
  f.elements.get('#pin').focusin();
  f.poll();f.replies.shift().resolve({...match,recognition:{kind:'idle',card:null},validForMs:0});await drain();
  assert.equal(f.elements.get('#preview').hidden,false);
  f.elements.get('#pin').click();assert.equal(f.elements.get('#pin')['aria-pressed'],'true');
});

test('outline control has a tooltip, session binding and truthful unrecoverable-source state',async()=>{
  const f=await fixture();const state={...match,outlines:{enabled:true,available:true,failed:false}};
  f.poll();f.replies.shift().resolve(state);await drain();const control=f.elements.get('#outlines');assert.equal(control['aria-pressed'],'true');assert.equal(control.title,'Hide card outlines');
  const changing=control.click();assert.equal(f.replies[0].m.type,'panel-outlines');assert.equal(f.replies[0].m.session,match.session);assert.equal(f.replies[0].m.enabled,false);
  f.replies.shift().resolve({...state,outlines:{enabled:false,available:true,failed:false}});await changing;assert.equal(control.title,'Show card outlines');
  f.poll();f.replies.shift().resolve({...state,recognitionPaused:true,recognition:{kind:'idle',card:null},validForMs:0,outlines:{enabled:false,available:false,failed:true}});await drain();
  assert.equal(control.disabled,true);assert.equal(f.elements.get('#pause').disabled,true);assert.equal(f.elements.get('#stop').disabled,false);assert.match(f.elements.get('#description').textContent,/Stop and start/);
});


test('a failed status read clears predictions but preserves session-specific Stop and close',async()=>{
  const f=await fixture();f.poll();f.replies.shift().resolve(match);await drain();
  f.poll();f.replies.shift().resolve(null);await drain();
  assert.equal(f.elements.get('#preview').hidden,true);
  assert.equal(f.elements.get('#stop').disabled,false);
  assert.equal(f.elements.get('#pause').disabled,true);
  assert.equal(f.elements.get('#outlines').disabled,true);
  assert.equal(f.context.document.body.dataset.phase,'failed');
  const closing=f.elements.get('#close').click();
  assert.equal(f.context.closed,undefined);
  assert.equal(f.replies[0].m.type,'panel-stop');
  assert.equal(f.replies[0].m.session,match.session);
  f.replies.shift().resolve(stopped);await closing;
  assert.equal(f.context.closed.windowId,7);
});

test('a subsequent valid status restores controls after a transient read failure',async()=>{
  const f=await fixture();f.poll();f.replies.shift().reject(new Error('channel interrupted'));await drain();
  f.poll();f.replies.shift().resolve({...match,outlines:{enabled:true,available:true,failed:false}});await drain();
  assert.equal(f.context.document.body.dataset.phase,'ready');
  assert.equal(f.elements.get('#stop').disabled,false);
  assert.equal(f.elements.get('#pause').disabled,false);
  assert.equal(f.elements.get('#outlines').disabled,false);
  assert.equal(f.elements.get('#preview').hidden,false);
  f.events.pagehide();
});


test('image download survives an expired observation but only a fresh match can display it',async()=>{
  let calls=0,finish,downloadSignal;
  const f=await fixture((url,signal)=>{calls++;downloadSignal=signal;return new Promise(resolve=>finish=resolve);});
  const state={...match,recognition:{kind:'match',card:{...card,imageUrl:'https://cards.scryfall.io/normal/front/a/b/card.jpg'}}};
  f.poll();f.replies.shift().resolve(state);await drain();assert.equal(calls,1);
  f.poll();f.replies.shift().resolve({...state,recognition:{kind:'idle',card:null},validForMs:0});await drain();
  assert.equal(f.elements.get('#preview').hidden,true);assert.equal(downloadSignal.aborted,false);
  finish(new Blob(['complete image']));await drain();
  assert.equal(f.elements.get('#preview').hidden,true);assert.equal(f.elements.get('#card-image').hidden,true);
  f.poll();f.replies.shift().resolve(state);await drain();
  assert.equal(calls,1);assert.equal(f.elements.get('#card-image').hidden,false);
  const stop=f.elements.get('#stop').click();f.replies.shift().resolve(stopped);await stop;
  assert.equal(downloadSignal.aborted,true);assert.equal(f.elements.get('#preview').hidden,true);
  f.poll();f.replies.shift().resolve({...state,session:'next-session'});await drain();assert.equal(calls,2);
  const previousSignal=downloadSignal,previousFinish=finish;
  f.poll();f.replies.shift().resolve({...state,session:'next-session',recognition:{kind:'match',card:{...state.recognition.card,id:'other',imageUrl:'https://cards.scryfall.io/normal/front/a/b/other.jpg'}}});await drain();
  assert.equal(calls,3);assert.equal(previousSignal.aborted,true);
  previousFinish(new Blob(['wrong old image']));await drain();assert.equal(f.elements.get('#card-image').hidden,true);
  f.events.pagehide();assert.equal(downloadSignal.aborted,true);
});


test('failed image download is retryable instead of retaining a rejected cached promise',async()=>{
  let calls=0;const f=await fixture(async()=>{if(++calls===1)throw new Error('temporary network failure');return new Blob(['image']);});
  const state={...match,recognition:{kind:'match',card:{...card,imageUrl:'https://cards.scryfall.io/normal/front/a/b/card.jpg'}}};
  f.poll();f.replies.shift().resolve(state);await drain();
  assert.equal(f.elements.get('#image-status').textContent,'Image unavailable.');
  assert.equal(f.elements.get('#load-image').disabled,false);
  await f.elements.get('#load-image').click();await drain();
  assert.equal(calls,2);assert.equal(f.elements.get('#card-image').hidden,false);
  f.events.pagehide();
});


test('double-faced preview opens the observed side, flips while pinned, and resets on a different card',async()=>{
  const urls=[];const f=await fixture(async url=>{urls.push(url);return new Blob(['image']);});
  const front='https://cards.scryfall.io/normal/front/fictional.jpg';
  const back='https://cards.scryfall.io/normal/back/fictional.jpg';
  const multi={...card,name:'Fictional back',imageUrl:back,parentId:'oracle:fictional',otherFace:{name:'Fictional front',artist:'Artist',imageUrl:front}};
  const state={...match,recognition:{kind:'match',card:multi}};
  f.poll();f.replies.shift().resolve(state);await drain();
  assert.equal(f.elements.get('#card-image').alt,'Full card: Fictional back');
  assert.equal(f.elements.get('#flip').hidden,false);
  f.elements.get('#pin').click();f.elements.get('#flip').click();await drain();
  assert.equal(f.elements.get('#card-image').alt,'Full card: Fictional front');
  assert.equal(f.elements.get('#pin')['aria-pressed'],'true');
  assert.deepEqual(urls,[back,front]);
  f.poll();f.replies.shift().resolve(state);await drain();
  assert.equal(f.elements.get('#card-image').alt,'Full card: Fictional front');
  f.elements.get('#pin').click();f.replies.shift().resolve({...match,recognition:{kind:'match',card:{...card,imageUrl:front}}});await drain();
  assert.equal(f.elements.get('#flip').hidden,true);
  assert.equal(f.elements.get('#card-image').alt,`Full card: ${card.name}`);
  f.events.pagehide();
});
for(const [format,releaseId] of [['Modern','1111111111111111'],['Standard','2222222222222222'],['Pioneer','3333333333333333']])test(`ban notice names ${format}, stays pinned and clears with Stop`,async()=>{
 const f=await fixture();
 const activeRuntime={phase:'ready',releaseId,detector:'webgpu',recognizer:'webgpu',references:500};
 f.poll();f.replies.shift().resolve({...match,runtime:activeRuntime,recognition:{kind:'match',card:{...card,bannedInFormat:true}}});await drain();
 assert.equal(f.elements.get('#format-status').hidden,false);
 assert.equal(f.elements.get('#format-status').textContent,`Banned in ${format}`);
 f.elements.get('#pin').click();f.poll();f.replies.shift().resolve({...ready,runtime:activeRuntime});await drain();
 assert.equal(f.elements.get('#format-status').hidden,false);
 assert.equal(f.elements.get('#format-status').textContent,`Banned in ${format}`);
 const stop=f.elements.get('#stop').click();f.replies.shift().resolve(stopped);await stop;
 assert.equal(f.elements.get('#format-status').hidden,true);
});

test('switching a physical face cancels its pending image and Stop rejects late results',async()=>{
  const loads=[];const f=await fixture((url,signal)=>new Promise(resolve=>loads.push({url,signal,resolve})));
  const multi={...card,imageUrl:'https://cards.scryfall.io/normal/front/fictional.jpg',parentId:'oracle:fictional',otherFace:{name:'Other face',artist:'Artist',imageUrl:'https://cards.scryfall.io/normal/back/fictional.jpg'}};
  f.poll();f.replies.shift().resolve({...match,recognition:{kind:'match',card:multi}});await drain();
  f.elements.get('#flip').click();await drain();assert.equal(loads[0].signal.aborted,true);
  loads[0].resolve(new Blob(['old']));await drain();assert.equal(f.elements.get('#card-image').hidden,true);
  const stop=f.elements.get('#stop').click();f.replies.shift().resolve(stopped);await stop;
  loads[1].resolve(new Blob(['late']));await drain();
  assert.equal(f.elements.get('#preview').hidden,true);assert.equal(f.elements.get('#flip').hidden,true);
});

test('a known reverse face without an image clears the front and reports the missing image',async()=>{
  let calls=0;const f=await fixture(async()=>{calls++;return new Blob(['front']);});
  const multi={...card,imageUrl:'https://cards.scryfall.io/normal/front/fictional.jpg',parentId:'oracle:fictional',otherFace:{name:'Known reverse',artist:'Artist',imageUrl:null}};
  f.poll();f.replies.shift().resolve({...match,recognition:{kind:'match',card:multi}});await drain();
  f.elements.get('#flip').click();await drain();
  assert.equal(f.elements.get('#card-image').hidden,true);
  assert.equal(f.elements.get('#card-image').src,undefined);
  assert.equal(f.elements.get('#image-status').textContent,'Image unavailable.');
  assert.equal(calls,1);assert.equal(f.elements.get('#flip')['aria-label'],`Show ${card.name}`);
  f.events.pagehide();
});


test('preview polling does not add a second full hover delay',async()=>{
 const f=await fixture();assert.ok(f.context.pollMs>=100 && f.context.pollMs<=250);f.events.pagehide();
});
test('loading and failed models never invite hovering as though recognition were ready',async()=>{
 for(const phase of ['loading','failed']){
  const f=await fixture();f.poll();f.replies.shift().resolve({...ready,runtime:{...runtime,phase,releaseId:'1111111111111111'}});await drain();
  assert.match(f.elements.get('#heading').textContent,phase==='loading'?/Preparing recognition/:/Couldn.t start recognition/);
  assert.equal(f.elements.get('#stop').disabled,false);f.events.pagehide();
 }
});
