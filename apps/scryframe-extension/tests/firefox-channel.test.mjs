import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {runInNewContext} from 'node:vm';
const code=await build({entryPoints:['src/browser-platform.ts'],bundle:true,write:false,format:'cjs',platform:'browser',define:{__SCRYFRAME_FIREFOX__:'true'}});
function fixture(){
 const module={exports:{}};
 runInNewContext(code.outputFiles[0].text,{module,exports:module.exports,Error,Map,setTimeout,clearTimeout,chrome:{runtime:{id:'owned',getURL:p=>'moz-extension://owned/'+p,sendMessage:()=>assert.fail('No broadcast RPC in Firefox')}}});
 return module.exports;
}
function port(windowId,{url='moz-extension://owned/panel.html'}={}){
 let receive,closed;const sent=[];
 const p={name:'scryframe-runtime',sender:{id:'owned',url},onMessage:{addListener:fn=>receive=fn},onDisconnect:{addListener:fn=>closed=fn},disconnect:()=>closed?.(),postMessage:packet=>{sent.push(packet);}};
 return {p,sent,bind(){receive({windowId});},reply(packet,result){receive({id:packet.id,result});},disconnect(){closed?.();}};
}
test('only the owning sidebar receives capture RPC; another window cannot answer it',async()=>{
 const api=fixture(),one=port(1),two=port(2),bad=port(3,{url:'https://untrusted.invalid/'});let lost=0;
 assert.equal(api.registerCapturePort(bad.p,()=>lost++),true);assert.equal(api.capturePortReady(3),false);
 api.registerCapturePort(one.p,()=>lost++);one.bind();api.registerCapturePort(two.p,()=>lost++);two.bind();
 const opening=api.createCaptureContext(1);assert.equal(one.sent.length,1);assert.equal(two.sent.length,0);
 two.reply(one.sent[0],{phase:'ready'});one.reply(one.sent[0],{phase:'disabled'});await opening;
 const request=api.captureMessage({target:'offscreen',type:'status'});assert.equal(two.sent.length,0);
 one.reply(one.sent[1],{session:'one'});assert.equal((await request).session,'one');
 const pending=api.captureMessage({target:'offscreen',type:'outline-status'});one.disconnect();await assert.rejects(pending,/disconnected/);assert.equal(lost,1);
 await api.closeCaptureContext();assert.equal(await api.captureContextExists(),false);
 await assert.rejects(api.captureMessage({target:'offscreen',type:'start'}),/unavailable/);
});
