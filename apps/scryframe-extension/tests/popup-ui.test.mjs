import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {runInNewContext} from 'node:vm';
const compiled=await build({entryPoints:['src/popup.ts'],bundle:true,write:false,format:'iife',platform:'browser'});
const drain=async()=>{for(let i=0;i<5;i++)await new Promise(resolve=>setImmediate(resolve));};
function fixture({supported=['modern','standard','pioneer'],previous='standard',success=true,prepare=true,storage=true,panelCompletes=true,panelThrows=false,panelRejects=false}={}){
 const order=[];let click,closed=0;
 const select={value:'modern',disabled:true,options:['modern','standard','pioneer'].map(value=>({value,disabled:false}))};
 const button={disabled:true,addEventListener:(_,fn)=>click=fn},message={textContent:''};
 const context={document:{querySelector:selector=>({'#format':select,'#start':button,'#message':message}[selector])},window:{close(){closed++;}},localStorage:{getItem:()=>{if(!storage)throw new Error('blocked');return previous;},setItem:(key,value)=>{if(!storage)throw new Error('blocked');order.push(['save',key,value]);}},
 chrome:{sidePanel:{open:options=>{order.push(['panel',options.tabId]);if(panelThrows)throw new Error('Preview unavailable');return panelRejects?Promise.reject(new Error('Preview unavailable')):panelCompletes?Promise.resolve():new Promise(()=>{});}},runtime:{sendMessage:async m=>{
 order.push([m.type,m.format]);
 return m.type==='popup-prepare'?(prepare?{nonce:'0'.repeat(36),tabId:9,formats:supported}:null):{ok:success};
 }}}};
 runInNewContext(compiled.outputFiles[0].text,context);
 return {select,button,message,order,click:()=>click(),get closed(){return closed;}};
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
