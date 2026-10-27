import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isSample, isViewport, mapPointer} from '../dist/geometry.js';
const sample = {x:300,y:250,viewportWidth:1000,viewportHeight:700,left:100,top:100,width:640,height:360,videoWidth:640,videoHeight:360};
test('bounds capture allocation and rejects invalid viewport measurements', () => {
  assert.equal(isViewport({width:1470,height:742}),true);
  for (const value of [null,{}, {width:Infinity,height:742}, {width:1470.5,height:742}, {width:0,height:742}, {width:8193,height:1}, {width:8192,height:8192}]) assert.equal(isViewport(value),false);
});
test('maps viewport pixels separately from original video pixels', () => {
  assert.deepEqual(mapPointer(sample,2000,1400),{captureX:600,captureY:500,videoX:200,videoY:150});
});
test('excludes letterboxing and outside-player distractors', () => {
  assert.equal(mapPointer({...sample,x:20},1000,700),null);
  assert.equal(mapPointer({...sample, height:600, y:150},1000,700),null);
  assert.deepEqual(mapPointer({...sample,height:600,y:370},1000,700),{captureX:300,captureY:370,videoX:200,videoY:150});
});
test('rejects unusable dimensions, stale aspect ratios and nonfinite values', () => {
  assert.equal(mapPointer({...sample,videoWidth:0},1000,700),null);
  assert.equal(mapPointer(sample,700,1000),null);
  assert.equal(mapPointer({...sample,x:1200},1000,700),null);
  assert.equal(isSample({...sample,x:NaN}),false);
  assert.equal(isSample({...sample,width:'640'}),false);
  assert.equal(isSample(null),false);
});
test('capture proof manifest has no permanent hosts or external execution', async () => {
  const {readFile} = await import('node:fs/promises');
  const manifest = JSON.parse(await readFile(new URL('../dist/manifest.json',import.meta.url)));
  assert.deepEqual(manifest.permissions,['activeTab','scripting','tabCapture','offscreen','sidePanel']);
  assert.equal(manifest.host_permissions,undefined);
  assert.equal(manifest.externally_connectable,undefined);
  assert.match(manifest.content_security_policy.extension_pages,/connect-src 'none'/);
});
test('cover maps the visible central crop and excludes positions outside the element', () => {
  const cropped = {...sample,width:320,height:360,fit:'cover'};
  assert.deepEqual(mapPointer(cropped,1000,700),{captureX:300,captureY:250,videoX:360,videoY:150});
  assert.equal(mapPointer({...cropped,x:50},1000,700),null);
  assert.equal(isSample({...cropped,fit:'invented'}),false);
});
