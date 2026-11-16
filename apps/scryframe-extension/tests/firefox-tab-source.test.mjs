import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {runInNewContext} from 'node:vm';
const code=await build({entryPoints:['src/firefox-tab-source.ts'],bundle:true,write:false,format:'cjs',platform:'browser'});
const sample={x:100,y:100,left:0,top:0,width:640,height:360,videoWidth:640,videoHeight:360,viewportWidth:1000,viewportHeight:700};
function fixture(change){
 let tabId=1,doc='doc',queries=0,captures=0;
 const b=Buffer.alloc(33);b.set([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]);b.writeUInt32BE(1000,16);b.writeUInt32BE(700,20);
 const module={exports:{}};
 runInNewContext(code.outputFiles[0].text,{module,exports:module.exports,Uint8Array,DataView,atob,Date,
  chrome:{tabs:{query:async()=>{queries++;return [{id:tabId,windowId:2,url:'https://video.invalid/'}];}},scripting:{executeScript:async()=>[{documentId:doc,result:{width:1000,height:700}}]}},
  browser:{tabs:{captureVisibleTab:async(windowId,options)=>{captures++;assert.equal(windowId,2);assert.equal(options.format,'png');assert.ok(options.scale<=1);if(change==='tab')tabId=3;if(change==='document')doc='new';return change==='invalid'?'data:image/png;base64,bad':'data:image/png;base64,'+b.toString('base64');}}},
 });
 return {run:()=>module.exports.captureTabFrame(1,2,'doc',sample),wrong:()=>module.exports.captureTabFrame(3,2,'doc',sample),get captures(){return captures;},get queries(){return queries;}};
}
test('Firefox fallback binds pre/post active tab and document and preserves tab provenance',async()=>{
 const good=fixture();const frame=await good.run();assert.equal(frame.source,'tab');assert.equal(frame.width,1000);assert.equal(good.queries,2);
 const wrong=fixture();assert.equal(await wrong.wrong(),null);assert.equal(wrong.captures,0);
 for(const change of ['tab','document','invalid'])assert.equal(await fixture(change).run(),null);
});
