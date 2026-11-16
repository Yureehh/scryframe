import {test} from 'node:test';
import assert from 'node:assert/strict';
import {localWindows,localTarget,projectLocalBox,unrotateBox,refinesSurface,tiltedWindows,tiltedPoint,tiltedQuad,refinesTiltedSurface} from '../dist/local-recovery.js';
test('local windows are bounded, deterministic and centered without game coordinates',()=>{
 assert.deepEqual(localWindows(1000,600,{x:500,y:300}),[{left:250,top:225,width:500,height:150},{left:375,top:225,width:250,height:150}]);
 for(const point of [{x:0,y:0},{x:1000,y:600}])for(const r of localWindows(1000,600,point)){
  assert.ok(r.left>=0 && r.top>=0 && r.left+r.width<=1000 && r.top+r.height<=600);
 }
});
test('a boundary-truncated target cannot become a confident local selection',()=>{
 const r={left:250,top:150,width:500,height:300},frame={width:1000,height:600};
 const box={className:'face',box:[0,10,300,200]};
 assert.equal(localTarget([box],{x:100,y:100},r,frame),'clipped');
 assert.equal(localTarget([{...box,box:[20,10,300,200]}],{x:100,y:100},r,frame),'selected');
 assert.equal(localTarget([box,box],{x:100,y:100},r,frame),'ambiguous');
 assert.equal(localTarget([box],{x:400,y:100},r,frame),'none');
 assert.equal(localTarget([box],{x:100,y:100},{...r,left:0},frame),'selected');
});
test('local outlines map back into the full source coordinate space',()=>{
 assert.deepEqual(projectLocalBox([.2,.1,.4,.5],{left:250,top:150,width:500,height:300},{width:1000,height:600}),[.35,.3,.2,.25]);
});

test('rotated refinement stays on its original surface and cannot absorb a neighbor',()=>{
 const original=[.3,.5,.1,.2],candidate=[.28,.5,.15,.2];
 assert.ok(refinesSurface(original,candidate,[]));
 assert.equal(refinesSurface(original,[.1,.5,.4,.2],[]),false);
 assert.equal(refinesSurface(original,candidate,[[.41,.5,.1,.2]]),false);
 const turned=unrotateBox([.5,.57,.2,.15]);
 turned.forEach((v,i)=>assert.ok(Math.abs(v-candidate[i])<1e-9));
});

test('tilt proposals use card geometry, stay bounded and skip upright or truncated shapes',()=>{
  assert.deepEqual(tiltedWindows([.2,.2,63/1000,88/600],{width:1000,height:600}),[]);
  assert.deepEqual(tiltedWindows([.2,.2,.1,.8],{width:1000,height:600}),[]);
  for(const original of [[.2,.2,.16,.2],[0,0,.1,.15],[.9,.85,.1,.15]]){
    const views=tiltedWindows(original,{width:1000,height:600});
    assert.equal(views.length,2);assert.equal(views[0].angle,-views[1].angle);
    for(const v of views)assert.ok(v.region.left>=0 && v.region.top>=0 && v.region.left+v.region.width<=1000 && v.region.top+v.region.height<=600);
  }
});
test('tilted pixel coordinates roundtrip and padded-edge detections are rejected',()=>{
  const source={width:1000,height:600};
  for(const view of tiltedWindows([.3,.3,.15,.2],source)){
    const point={x:view.region.left+view.region.width/2,y:view.region.top+view.region.height/2};
    const turned=tiltedPoint(point,view);
    const quad=tiltedQuad([turned.x-10,turned.y-20,20,40],view,source);
    assert.equal(quad.length,4);
    assert.ok(Math.abs(quad.reduce((s,p)=>s+p.x,0)/4-point.x/source.width)<1e-10);
    assert.ok(Math.abs(quad.reduce((s,p)=>s+p.y,0)/4-point.y/source.height)<1e-10);
    assert.equal(tiltedQuad([0,0,10,10],view,source),null);
  }
});
test('tilted refinement uses the actual quadrilateral and never increases neighbor overlap',()=>{
  const original=[0,0,1,1],diamond=[{x:.5,y:0},{x:1,y:.5},{x:.5,y:1},{x:0,y:.5}];
  assert.ok(refinesTiltedSurface(original,diamond,[[0,0,.2,.2]]));
  const quad=[{x:.1,y:0},{x:1.1,y:0},{x:1.1,y:1},{x:.1,y:1}];
  assert.equal(refinesTiltedSurface(original,quad,[[1,0,.2,1]]),false);
  assert.equal(refinesTiltedSurface(original,diamond.map(p=>({x:p.x+2,y:p.y})),[]),false);
  assert.equal(refinesTiltedSurface(original,[],[]),false);
});
