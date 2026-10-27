import {test} from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {RuntimeHost} from '../dist/runtime-host.js';
import {isRuntimeConfig, runtimeState} from '../dist/runtime-protocol.js';
import {pinnedFetch} from '../dist/runtime-assets.js';
const filenames=['release.json','detector.onnx','recognizer.onnx','bank.json','bank.identity-groups.json','catalog.json','card-details.json'];
const config={releaseId:'0123456789abcdef',files:Object.fromEntries(filenames.map(n=>[`assets/${n}`,{bytes:2,sha256:'0'.repeat(64)}]))};
const ready={phase:'ready',releaseId:config.releaseId,detector:'wasm',recognizer:'wasm',references:64};
class FakeWorker {
  messages=[]; terminated=false;
  postMessage(m){this.messages.push(m);if(m.type==='dispose')queueMicrotask(()=>this.onmessage?.({data:{type:'disposed'}}));}
  terminate(){this.terminated=true;}
  emit(data){this.onmessage?.({data});}
}
test('one initialization per session; Stop disposes and a late result cannot resurrect it',async()=>{
  const workers=[];const host=new RuntimeHost(config,()=>{const w=new FakeWorker();workers.push(w);return w;});
  host.start('a');host.start('a');assert.equal(workers.length,1);assert.equal(host.state.phase,'loading');
  workers[0].emit(ready);assert.deepEqual(host.state,ready);
  await host.stop();assert.equal(workers[0].terminated,true);assert.equal(host.state.phase,'disabled');
  workers[0].emit(ready);assert.equal(host.state.phase,'disabled');
  host.start('b');assert.equal(workers.length,2);await host.stop();
});
test('bad worker reply and initialization timeout release the worker instead of claiming ready',async()=>{
  const w=new FakeWorker();const host=new RuntimeHost(config,()=>w,5);
  host.start('a');w.emit({...ready,releaseId:'ffffffffffffffff'});
  assert.equal(host.state.phase,'failed');assert.equal(w.terminated,true);
  const timeoutWorker=new FakeWorker();const timed=new RuntimeHost(config,()=>timeoutWorker,5);
  timed.start('b');await new Promise(resolve=>setTimeout(resolve,15));
  assert.equal(timed.state.phase,'failed');assert.equal(timeoutWorker.terminated,true);
  await host.stop();await timed.stop();
});
test('unresponsive disposal is bounded and cannot terminate a replacement session',{timeout:1500},async()=>{
  const old=new FakeWorker(),replacement=new FakeWorker();old.postMessage=()=>{};
  const workers=[old,replacement];const host=new RuntimeHost(config,()=>workers.shift());
  host.start('a');const stopping=host.stop();host.start('b');replacement.emit(ready);
  await stopping;assert.equal(old.terminated,true);assert.equal(replacement.terminated,false);
  assert.deepEqual(host.state,ready);await host.stop();
});
test('disabled normal build creates no worker; invalid config/state cannot add fetch authority',()=>{
  const host=new RuntimeHost(null,()=>{throw new Error('unexpected worker');});host.start('a');assert.equal(host.state.phase,'disabled');
  assert.equal(isRuntimeConfig(config),true);assert.equal(runtimeState(ready),true);
  for(const patch of [{files:{...config.files,'https://example.com/model':{bytes:2,sha256:'0'.repeat(64)}}},{releaseId:'../escape'},{files:{...config.files,'assets/bank.json':{bytes:Infinity,sha256:'0'.repeat(64)}}}])assert.equal(isRuntimeConfig({...config,...patch}),false);
  assert.equal(runtimeState({...ready,url:'https://example.com'}),false);
  assert.equal(runtimeState({...ready,detector:'cuda'}),false);
});
test('asset loader checks exact local allowlist, streamed byte bound and hash',async()=>{
  const bytes=new TextEncoder().encode('{}');const hash=Buffer.from(await webcrypto.subtle.digest('SHA-256',bytes)).toString('hex');
  const cfg={...config,files:{...config.files,'assets/release.json':{bytes:2,sha256:hash}}};let calls=0;
  const fetcher=async()=>{calls++;return new Response(bytes);};
  const load=pinnedFetch(cfg,'chrome-extension://owned/',fetcher);
  assert.equal(new TextDecoder().decode(await (await load('chrome-extension://owned/assets/release.json')).arrayBuffer()),'{}');
  for(const url of ['https://example.com/assets/release.json','chrome-extension://other/assets/release.json','chrome-extension://owned/assets/release.json?x=1','chrome-extension://owned/assets/unknown.onnx'])await assert.rejects(()=>load(url));
  assert.equal(calls,1);
  await assert.rejects(()=>pinnedFetch(cfg,'chrome-extension://owned/',async()=>new Response('too long'))('chrome-extension://owned/assets/release.json'),/size/);
  await assert.rejects(()=>pinnedFetch(cfg,'chrome-extension://owned/',async()=>new Response('[]'))('chrome-extension://owned/assets/release.json'),/hash/);
});

test('complete Modern assets fit finite per-file and aggregate limits',()=>{
  const measured=[2654,3701029,4015458,27200018,5432045,7529948,30618449];
  const complete={...config,files:Object.fromEntries(filenames.map((name,i)=>[`assets/${name}`,{bytes:measured[i],sha256:'0'.repeat(64)}]))};
  assert.equal(isRuntimeConfig(complete),true);
  const faces={...complete,files:{...complete.files,'assets/card-details.json':{bytes:34310741,sha256:'0'.repeat(64)}}};
  assert.equal(isRuntimeConfig(faces),true);
  const limits=[1,16,16,32,8,8,36].map(n=>n*1024*1024);
  for(const [i,name] of filenames.entries()){
    const atLimit={...config,files:{...config.files,[`assets/${name}`]:{bytes:limits[i],sha256:'0'.repeat(64)}}};
    assert.equal(isRuntimeConfig(atLimit),true,name);
    assert.equal(isRuntimeConfig({...atLimit,files:{...atLimit.files,[`assets/${name}`]:{bytes:limits[i]+1,sha256:'0'.repeat(64)}}}),false,name);
  }
  const bytes=[1,2*1024*1024,2*1024*1024,32*1024*1024-1,4*1024*1024,8*1024*1024,32*1024*1024];
  const aggregate={...config,files:Object.fromEntries(filenames.map((name,i)=>[`assets/${name}`,{bytes:bytes[i],sha256:'0'.repeat(64)}]))};
  assert.equal(isRuntimeConfig(aggregate),true);
  aggregate.files['assets/bank.json'].bytes++;
  assert.equal(isRuntimeConfig(aggregate),false);
});

test('constructor, script and model failures remain recoverable without a retry loop',async()=>{
  let attempts=0;const workers=[];
  const host=new RuntimeHost(config,()=>{
    attempts++;if(attempts===1)throw new Error('worker unavailable');
    const w=new FakeWorker();workers.push(w);return w;
  });
  host.start('a');assert.equal(host.state.phase,'failed');assert.equal(attempts,1);
  host.start('b');workers[0].onerror();assert.equal(host.state.phase,'failed');assert.equal(workers[0].terminated,true);
  host.start('c');workers[1].emit({...ready,phase:'failed',detector:null,recognizer:null,references:0});
  assert.equal(host.state.phase,'failed');assert.equal(workers[1].terminated,true);
  host.start('d');workers[2].emit(ready);assert.deepEqual(host.state,ready);
  await host.stop();assert.equal(workers[2].terminated,true);assert.equal(attempts,4);
});

test('Stop during model loading cannot publish a late success into a restarted session',async()=>{
  const old=new FakeWorker(),next=new FakeWorker();const queue=[old,next];
  const host=new RuntimeHost(config,()=>queue.shift());
  host.start('a');const late=old.onmessage;const stopping=host.stop();
  host.start('b');late({data:ready});assert.equal(host.state.phase,'loading');
  next.emit(ready);await stopping;assert.deepEqual(host.state,ready);
  assert.equal(old.terminated,true);assert.equal(next.terminated,false);await host.stop();
});

test('local asset failures stay local and bound with no hidden retry',async()=>{
  for(const fetcher of [async()=>new Response(null,{status:404}),async()=>{throw new TypeError('network failure');},async()=>new Response('{')]){
    let calls=0;
    await assert.rejects(()=>pinnedFetch(config,'chrome-extension://owned/',async(url,options)=>{
      calls++;assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');
      assert.equal(options.referrerPolicy,'no-referrer');assert.ok(options.signal instanceof AbortSignal);
      return fetcher();
    })('chrome-extension://owned/assets/release.json'));
    assert.equal(calls,1);
  }
});

test('analysis is bounded to one frame, validates replies and Stop resolves pending work',async()=>{
  const w=new FakeWorker(),host=new RuntimeHost(config,()=>w);host.start('analysis');w.emit(ready);
  let closed=0;const frame=()=>({close:()=>closed++});const roi={left:0,top:0,width:100,height:100},point={x:50,y:50};
  const first=host.analyze(frame(),roi,point,0);
  assert.equal(await host.analyze(frame(),roi,point,0),null);assert.equal(closed,1);
  const request=w.messages.at(-1);assert.equal(request.type,'analyze');
  w.emit({type:'analysis',id:request.id,prediction:{kind:'unknown',card:null},boxes:[]});
  assert.deepEqual(await first,{prediction:{kind:'unknown',card:null},boxes:[]});
  const pending=host.analyze(frame(),roi,point,0);await host.stop();assert.equal(await pending,null);assert.equal(w.terminated,true);
});

test('analysis failure terminates the worker until an explicit session restart',async()=>{
  const w=new FakeWorker(),host=new RuntimeHost(config,()=>w);host.start('analysis');w.emit(ready);
  const result=host.analyze({close(){}},{left:0,top:0,width:100,height:100},{x:50,y:50},0);
  w.emit({type:'analysis',id:w.messages.at(-1).id,prediction:{kind:'failed',card:null},boxes:[]});
  assert.equal(await result,null);assert.equal(host.state.phase,'failed');assert.equal(w.terminated,true);
  await host.stop();
});

test('a worker cannot attach unbounded or executable outline data to an accepted prediction',async()=>{
  for(const boxes of [[[0,0,1,Infinity]],[[0,0,1,1,'<script>']],Array.from({length:129},()=>[0,0,1,1])]){
    const w=new FakeWorker(),host=new RuntimeHost(config,()=>w);host.start('bounded');w.emit(ready);
    const result=host.analyze({close(){}},{left:0,top:0,width:100,height:100},{x:50,y:50},0);
    w.emit({type:'analysis',id:w.messages.at(-1).id,prediction:{kind:'unknown',card:null},boxes});
    assert.equal(await result,null);assert.equal(w.terminated,true);await host.stop();
  }
});

test('format asset roots stay local, exact and cannot mix pool paths',()=>{
  for(const format of ['modern','standard','pioneer']){
    const assetRoot=`assets/${format}`;
    const scoped={releaseId:config.releaseId,assetRoot,files:Object.fromEntries(filenames.map(name=>[`${assetRoot}/${name}`,{bytes:2,sha256:'0'.repeat(64)}]))};
    assert.equal(isRuntimeConfig(scoped),true);
    assert.equal(isRuntimeConfig({...scoped,assetRoot:'assets/modern/../standard'}),false);
    assert.equal(isRuntimeConfig({...scoped,assetRoot:'https://example.com'}),false);
    assert.equal(isRuntimeConfig({...scoped,assetRoot:'assets/vintage'}),false);
    assert.equal(isRuntimeConfig({...scoped,files:config.files}),false);
    assert.equal(isRuntimeConfig({...scoped,extra:true}),false);
  }
});
