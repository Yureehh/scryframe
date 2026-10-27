import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as ort from 'onnxruntime-web/wasm';
test('bundled-version WASM executes an owned tiny graph with real tensor values',async()=>{
  ort.env.wasm.numThreads=1;
  const bytes=await readFile(new URL('./fixtures/double-float32.onnx',import.meta.url));
  const session=await ort.InferenceSession.create(bytes,{executionProviders:['wasm']});
  try {
    const result=await session.run({x:new ort.Tensor('float32',Float32Array.from([1,-2,0,3.5]),[1,4])});
    assert.deepEqual([...result.y.data],[2,-4,0,7]);assert.deepEqual(result.y.dims,[1,4]);
  } finally {await session.release();}
});
