import {test} from 'node:test';
import assert from 'node:assert/strict';
import {guardHoverSelection} from '../dist/hover-selection.js';

test('an accepted rear box cannot win when another raw face also contains the pointer', () => {
  // The second box can fail recognition or be removed by recognition NMS.
  assert.deepEqual(guardHoverSelection([2,5],2),{kind:'ambiguous',indices:[2,5]});
  assert.deepEqual(guardHoverSelection([5,2],2),{kind:'ambiguous',indices:[5,2]});
});
test('preserves single-hit upstream acceptance and never promotes an unaccepted identity', () => {
  assert.deepEqual(guardHoverSelection([2],2),{kind:'selected',index:2});
  assert.deepEqual(guardHoverSelection([2],null),{kind:'none'});
  assert.deepEqual(guardHoverSelection([],null),{kind:'none'});
  assert.deepEqual(guardHoverSelection([],2),{kind:'none'});
  assert.deepEqual(guardHoverSelection([5],2),{kind:'none'});
});
test('keeps unresolved instances even when neither has an accepted identity', () => {
  assert.deepEqual(guardHoverSelection([2,5],null),{kind:'ambiguous',indices:[2,5]});
});
test('deduplicates repeated indices but never merges distinct instances by identity', () => {
  const hits=Object.freeze([2,2]);
  assert.deepEqual(guardHoverSelection(hits,2),{kind:'selected',index:2});
  assert.deepEqual(guardHoverSelection([2,5,2],2),{kind:'ambiguous',indices:[2,5]});
  assert.deepEqual(hits,[2,2]);
});
test('rejects invalid proposal indices rather than admitting an arbitrary selection', () => {
  for (const value of [-1,0.5,NaN,Infinity,Number.MAX_SAFE_INTEGER+1]) {
    assert.throws(()=>guardHoverSelection([value],null),TypeError);
    assert.throws(()=>guardHoverSelection([],value),TypeError);
  }
});
