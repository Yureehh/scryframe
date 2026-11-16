import {test} from 'node:test';
import assert from 'node:assert/strict';
import {focusedFaces} from '../dist/focus.js';
const cards=[{id:'left',aabb:{x:0,y:0,width:40,height:80}},{id:'right',aabb:{x:50,y:0,width:40,height:80}}];
test('focus recognizes only the requested face, leaving the input detections intact',()=>{
 assert.deepEqual(focusedFaces(cards,{x:70,y:20}).map(c=>c.id),['right']);
 assert.equal(cards.length,2);
 assert.equal(focusedFaces(cards,undefined),cards);
 assert.deepEqual(focusedFaces(cards,{x:45,y:20}),[]);
});
test('focus abstains when a second raw face covers the pointer',()=>{
 const overlap=[...cards,{id:'occluded',aabb:{x:60,y:10,width:20,height:30}}];
 assert.deepEqual(focusedFaces(overlap,{x:70,y:20}),[]);
});
