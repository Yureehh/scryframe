import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {runInNewContext} from 'node:vm';
const compiled=await build({entryPoints:['src/popup.ts'],bundle:true,write:false,format:'iife',platform:'browser'});
const drain=async()=>{for(let i=0;i<5;i++)await new Promise(resolve=>setImmediate(resolve));};
function fixture({supported=['modern','standard','pioneer','pauper','legacy','vintage','commander','historic','premodern','duel'],previous='standard',success=true,prepare=true,storage=true,panelCompletes=true,panelThrows=false,panelRejects=false}={}){
 const order=[];let click,closed=0,now=1000,nextTimer=0,changedTicket={};const timers=new Map(),events={};
 const select={value:'modern',disabled:true,options:['modern','standard','pioneer','pauper','legacy','vintage','commander','historic','premodern','duel'].map(value=>({value,disabled:false}))};
 const button={disabled:true,addEventListener:(_,fn)=>click=fn},message={textContent:''};
 const context={document:{querySelector:selector=>({'#format':select,'#start':button,'#message':message}[selector])},Date:class extends Date{static now(){return now;}},setTimeout:(fn,delay)=>{timers.set(++nextTimer,{fn,due:now+delay});return nextTimer;},clearTimeout:id=>timers.delete(id),window:{close(){closed++;},addEventListener:(type,fn)=>events[type]=fn},localStorage:{getItem:()=>{if(!storage)throw new Error('blocked');return previous;},setItem:(key,value)=>{if(!storage)throw new Error('blocked');order.push(['save',key,value]);}},
 chrome:{sidePanel:{open:options=>{order.push(['panel',options.tabId]);if(panelThrows)throw new Error('Preview unavailable');return panelRejects?Promise.reject(new Error('Preview unavailable')):panelCompletes?Promise.resolve():new Promise(()=>{});}},runtime:{sendMessage:async m=>{
 order.push([m.type,m.format]);
 return m.type==='popup-prepare'?(prepare?{nonce:'0'.repeat(36),tabId:9,windowId:1,documentId:'document-1',expires:now+60000,formats:supported,...changedTicket}:null):{ok:success};
 }}}};
 runInNewContext(compiled.outputFiles[0].text,context);
 return {select,button,message,order,click:()=>click(),get closed(){return closed;},changeTicket(value){changedTicket=value;},hide(){events.pagehide?.();},get timers(){return timers.size;},async advance(ms,{run=true}={}){now+=ms;if(run){for(const [id,timer] of [...timers])if(timer.due<=now){timers.delete(id);timer.fn();}await drain();}}};
}
test('popup waits for Start and opens the panel before requesting its chosen pool',async()=>{
 const f=fixture();await drain();
 assert.equal(f.select.value,'standard');assert.equal(f.button.disabled,false);
 assert.deepEqual(f.order,[['popup-prepare',undefined]]);
 f.click();f.click();await drain();
 assert.deepEqual(f.order,[['popup-prepare',undefined],['save','format','standard'],['panel',9],['popup-start','standard']]);
 assert.equal(f.closed,1);
});
test('capture request survives a side-panel opening that never returns to the popup',async()=>{
 const f=fixture({panelCompletes:false});await drain();f.select.value='pioneer';f.click();await drain();
 assert.deepEqual(f.order,[['popup-prepare',undefined],['save','format','pioneer'],['panel',9],['popup-start','pioneer']]);
 assert.equal(f.closed,1);
});
test('unsupported preferences and blocked storage do not prevent an available format',async()=>{
 for(const storage of [true,false]){
  const f=fixture({supported:['modern'],previous:'vintage',storage});await drain();
  assert.equal(f.select.value,'modern');assert.equal(f.select.options[1].disabled,true);
  f.click();await drain();assert.equal(f.closed,1);
 }
});
test('unavailable page and rejected startup stay truthful without retrying capture',async()=>{
 const unavailable=fixture({prepare:false});await drain();
 assert.equal(unavailable.button.disabled,true);assert.match(unavailable.message.textContent,/video page/);
 const rejected=fixture({success:false});await drain();rejected.click();await drain();
 assert.equal(rejected.closed,0);assert.equal(rejected.button.disabled,true);
 assert.match(rejected.message.textContent,/Reopen Scryframe/);
 assert.equal(rejected.order.filter(row=>row[0]==='popup-start').length,1);
});


test('a synchronous preview failure never sends a capture request',async()=>{
 const f=fixture({panelThrows:true});await drain();f.click();await drain();
 assert.equal(f.order.some(row=>row[0]==='popup-start'),false);assert.equal(f.closed,0);
 assert.match(f.message.textContent,/Preview unavailable/);
});


test('a rejected preview opening stays recoverable without resending capture requests',async()=>{
 const f=fixture({panelRejects:true,success:false});await drain();f.click();await drain();
 assert.equal(f.order.filter(row=>row[0]==='popup-start').length,1);assert.equal(f.closed,0);
 assert.match(f.message.textContent,/unavailable|Reopen/);
});


test('an idle popup renews preparation without capture and preserves the selected format',async()=>{
 const f=fixture();await drain();f.select.value='pauper';
 await f.advance(21000);await f.advance(21000);await f.advance(21000);
 assert.equal(f.order.filter(row=>row[0]==='popup-prepare').length,4);
 assert.equal(f.order.some(row=>row[0]==='popup-start'),false);
 assert.equal(f.select.value,'pauper');assert.equal(f.button.disabled,false);
 f.click();await drain();assert.equal(f.closed,1);assert.equal(f.timers,0);
});
test('a delayed timer cannot send an expired ticket and requires a fresh Start gesture',async()=>{
 const f=fixture();await drain();await f.advance(60001,{run:false});f.click();await drain();
 assert.equal(f.order.some(row=>row[0]==='popup-start'),false);
 assert.equal(f.order.some(row=>row[0]==='panel'),false);
 assert.equal(f.button.disabled,false);f.click();await drain();assert.equal(f.closed,1);
});
test('renewal cannot silently change the authorized tab, window or document',async()=>{
 for(const changed of [{tabId:10},{windowId:2},{documentId:'document-2'}]){
  const f=fixture();await drain();f.changeTicket(changed);await f.advance(21000);f.click();await drain();
  assert.equal(f.button.disabled,true);assert.match(f.message.textContent,/Page changed/);
  assert.equal(f.order.some(row=>row[0]==='popup-start'),false);assert.equal(f.timers,0);
 }
});
test('closing the popup or a failed renewal stops preparation without retries',async()=>{
 const hidden=fixture();await drain();hidden.hide();await hidden.advance(60001);
 assert.equal(hidden.order.length,1);assert.equal(hidden.timers,0);
 const failed=fixture();await drain();failed.changeTicket({expires:0});await failed.advance(21000);await failed.advance(60001);
 assert.equal(failed.button.disabled,true);assert.equal(failed.order.length,2);assert.equal(failed.timers,0);
});


test('Start during renewal and a response after popup closure cannot start or re-enable capture',async()=>{
 const f=fixture();await drain();const renewal=f.advance(21000);f.click();await renewal;
 assert.equal(f.order.some(row=>row[0]==='popup-start'),false);assert.equal(f.button.disabled,false);
 const closing=f.advance(21000);f.hide();await closing;
 assert.equal(f.button.disabled,true);assert.equal(f.timers,0);
});
test('popup protocol accepts the running flag and the stop message, and nothing looser',async()=>{
 const {popupTicket,popupRunning,popupMessage}=await import('../dist/popup-protocol.js');
 const ticket={nonce:'0'.repeat(36),tabId:9,windowId:1,documentId:'d',expires:5,formats:['modern']};
 assert.equal(popupTicket({...ticket,running:true}),true);assert.equal(popupTicket({...ticket,running:false}),false);
 assert.equal(popupRunning({running:true}),true);assert.equal(popupRunning({running:true,extra:1}),false);
 assert.equal(popupMessage({target:'background',type:'popup-stop'}),true);assert.equal(popupMessage({target:'background',type:'popup-stop',tabId:1}),false);
});
