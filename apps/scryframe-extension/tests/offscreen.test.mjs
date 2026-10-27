import {test} from 'node:test';
import assert from 'node:assert/strict';

let listener;
let ended;
let stopped = 0;
let requested;
let notification;
let applied;
let constraintFailure = false;
let manualFrames = null;
let cloned = 0, clonesStopped = 0, closedFrames = 0;
function makeFrame(width,height,timestamp) { return {displayWidth:width,displayHeight:height,timestamp,close:() => closedFrames++}; }
globalThis.MediaStreamTrackProcessor = class {
  readable = {getReader:() => ({
    read:() => manualFrames ? new Promise(resolve => manualFrames.push(resolve)) : Promise.resolve({value:makeFrame(video.videoWidth,video.videoHeight,12),done:false}),
    cancel:async () => { for (const resolve of manualFrames ?? []) resolve({done:true}); if (manualFrames) manualFrames.length = 0; },
  })};
};
const media = {getTracks:() => [track],getVideoTracks:() => [track],getAudioTracks:() => []};
const track = {clone:() => { cloned++; return {stop:() => clonesStopped++}; },stop:() => stopped++, applyConstraints:async constraints => { applied = constraints; video.videoWidth = constraints.width.exact; video.videoHeight = constraints.height.exact; if (constraintFailure) throw new Error('unsupported dimensions'); }, set onended(value) { ended = value; }};
const video = {videoWidth:1000,videoHeight:700,srcObject:null,pause:() => {},play:async () => {} };
globalThis.document = {querySelector:() => video};
globalThis.chrome = {runtime:{id:'owned',getURL:path => 'chrome-extension://owned/'+path,onMessage:{addListener:fn => listener = fn},sendMessage:async message => { notification = message; }}};
Object.defineProperty(globalThis,'navigator',{value:{mediaDevices:{getUserMedia:async constraints => { requested = constraints; return media; }}},configurable:true});
await import('../dist/offscreen.js');
const sender = {id:'owned',url:'chrome-extension://owned/background.js'};
function message(data, from = sender) {
  let defaults = {};
  if (data.type === 'start') defaults = {viewport:{width:1000,height:700},session:'session-1',documentId:'document-1'};
  if (data.type === 'pointer') defaults = {geometryGeneration:0,session:'session-1',documentId:'document-1',sequence:1};
  if (data.type === 'geometry') defaults = {viewport:{width:1000,height:700},session:'session-1',documentId:'document-1'};
  return new Promise(resolve => listener({target:'offscreen',...defaults,...data},from,resolve));
}
test('ignores webpage/content-context start messages', () => {
  let responded = false;
  listener({target:'offscreen',type:'start',tabId:1,streamId:'secret'},{id:'owned',tab:{id:1}},() => responded = true);
  listener({target:'offscreen',type:'start',tabId:1,streamId:'secret'},{id:'other'},() => responded = true);
  assert.equal(responded,false);
  assert.equal(video.srcObject,null);
});
test('requests video only, maps pointer and releases tracks on stop', async () => {
  const state = await message({type:'start',tabId:1,streamId:'stream-token'});
  assert.equal(state.phase,'ready');
  assert.equal(state.videoTracks,1);
  assert.equal(state.audioTracks,0);
  assert.equal(requested.audio,false);
  assert.equal(requested.video.mandatory.chromeMediaSourceId,'stream-token');
  assert.deepEqual(applied,{width:{exact:1000},height:{exact:700},aspectRatio:{exact:1000/700}});
  const sample = {x:300,y:250,viewportWidth:1000,viewportHeight:700,left:100,top:100,width:640,height:360,videoWidth:640,videoHeight:360};
  const {point,frameGeneration} = await message({type:'pointer',sample});
  assert.equal(point.videoX,200);
  assert.equal(frameGeneration,12);
  assert.equal((await message({type:'pointer',sample})).point,null);
  assert.equal((await message({type:'pointer',sample,sequence:2,session:'old-session'})).point,null);
  assert.equal((await message({type:'pointer',sample,sequence:2,documentId:'old-document'})).point,null);
  const after = await message({type:'stop'});
  assert.equal(after.phase,'stopped');
  assert.equal(after.videoTracks,0);
  assert.equal(video.srcObject,null);
  assert.equal(stopped,1);
});
test('track ending clears active state', async () => {
  await message({type:'start',tabId:2,streamId:'token'});
  ended();
  const state = await message({type:'status'});
  assert.equal(state.phase,'stopped');
  assert.equal(state.tabId,null);
  assert.equal(notification.tabId,2);
});
test('viewport constraint failure releases the stream instead of claiming ready', async () => {
  constraintFailure = true;
  const before = stopped;
  const state = await message({type:'start',tabId:3,streamId:'bad-size'});
  assert.match(state.error,/unavailable or denied/);
  assert.equal(stopped,before+1);
  assert.equal((await message({type:'status'})).phase,'stopped');
  constraintFailure = false;
});
test('late constraint failure cannot stop a replacement session', async () => {
  let rejectOld;
  const original = track.applyConstraints;
  track.applyConstraints = () => new Promise((_,reject) => rejectOld = reject);
  const pending = message({type:'start',tabId:3,streamId:'old'});
  await new Promise(resolve => setImmediate(resolve));
  await message({type:'stop'});
  track.applyConstraints = original;
  const replacement = await message({type:'start',tabId:4,streamId:'new',session:'session-2'});
  assert.equal(replacement.phase,'ready');
  rejectOld(new Error('old constraint failed'));
  await pending;
  assert.equal((await message({type:'status'})).session,'session-2');
  assert.equal((await message({type:'status'})).phase,'ready');
  await message({type:'stop'});
});
test('capture rejection leaves no ready or live stream', async () => {
  navigator.mediaDevices.getUserMedia = async () => { throw new Error('permission denied'); };
  const state = await message({type:'start',tabId:3,streamId:'denied'});
  assert.match(state.error,/unavailable or denied/);
  assert.equal((await message({type:'status'})).phase,'stopped');
});
test('stop during pending initialization stops the late stream', async () => {
  let release;
  navigator.mediaDevices.getUserMedia = () => new Promise(resolve => release = resolve);
  const pending = message({type:'start',tabId:4,streamId:'late'});
  await message({type:'stop'});
  const before = stopped;
  release(media);
  assert.equal((await pending).error,'Capture cancelled');
  assert.equal(stopped,before + 1);
  assert.equal((await message({type:'status'})).tabId,null);
});
test('geometry waits for matching fresh frame metadata and rejects previous generations', async () => {
  navigator.mediaDevices.getUserMedia = async () => media;
  await message({type:'start',tabId:1,streamId:'geometry'});
  manualFrames = [];
  const beforeClosed = closedFrames;
  try {
    const pending = message({type:'geometry',geometryGeneration:1,viewport:{width:1200,height:800}});
    await new Promise(resolve => setImmediate(resolve));
    assert.equal((await message({type:'status'})).geometryReady,false);
    const sample = {x:300,y:250,viewportWidth:1200,viewportHeight:800,left:100,top:100,width:640,height:360,videoWidth:640,videoHeight:360};
    assert.equal((await message({type:'pointer',geometryGeneration:1,sample})).point,null);
    manualFrames.shift()({value:makeFrame(1200,800,12),done:false});
    await new Promise(resolve => setImmediate(resolve));
    assert.equal((await message({type:'status'})).geometryReady,false);
    manualFrames.shift()({value:makeFrame(1000,700,13),done:false});
    await new Promise(resolve => setImmediate(resolve));
    assert.equal((await message({type:'status'})).geometryReady,false);
    manualFrames.shift()({value:makeFrame(1200,800,14),done:false});
    assert.equal((await pending).ready,true);
    assert.equal((await message({type:'pointer',geometryGeneration:0,sample})).point,null);
    const mapped = await message({type:'pointer',geometryGeneration:1,sample});
    assert.equal(mapped.point.videoX,200);
    assert.equal(mapped.frameGeneration,14);
    const cancelled = message({type:'geometry',geometryGeneration:2,viewport:{width:1200,height:800}});
    await new Promise(resolve => setImmediate(resolve));
    await message({type:'stop'});
    assert.equal((await cancelled).ready,false);
    assert.equal((await message({type:'status'})).geometryReady,false);
    assert.equal(cloned,clonesStopped);
    assert.equal(closedFrames,beforeClosed+3);
  } finally { manualFrames = null; }
});

test('pause abstains and resume waits for refreshed geometry', async () => {
  await message({type:'start',tabId:1,streamId:'pause'});
  assert.equal((await message({type:'pause'})).phase,'paused');
  assert.equal((await message({type:'pointer',sample:null})).point,null);
  assert.equal((await message({type:'resume'})).geometryReady,false);
  await message({type:'stop'});
});
test('wrong extension context cannot stop an active stream', async () => {
  await message({type:'start',tabId:1,streamId:'private'});
  for (const from of [{id:'owned',url:'chrome-extension://owned/content.js'}, {id:'owned',url:'chrome-extension://owned/offscreen.html'}, {id:'other',url:sender.url}]) {
    let responded = false;
    listener({target:'offscreen',type:'stop'},from,() => responded = true);
    assert.equal(responded,false);
  }
  assert.equal((await message({type:'status'})).phase,'ready');
  await message({type:'stop'});
});

test('queued geometry cannot restart video playback or become ready after pause', async () => {
  await message({type:'start',tabId:1,streamId:'queued'});
  const originalConstraints = track.applyConstraints, originalPlay = video.play;
  let release;
  let plays = 0;
  let first = true;
  track.applyConstraints = async constraints => {
    if (first) { first = false; await new Promise(resolve => release = resolve); }
    await originalConstraints(constraints);
  };
  video.play = async () => { plays++; };
  manualFrames = [];
  try {
    const one = message({type:'geometry',geometryGeneration:1,viewport:{width:1200,height:800}});
    await new Promise(resolve => setImmediate(resolve));
    const two = message({type:'geometry',geometryGeneration:2,viewport:{width:1200,height:800}});
    await message({type:'pause'});
    release(); await new Promise(resolve => setImmediate(resolve));
    if (manualFrames.length) manualFrames.shift()({value:makeFrame(1200,800,13),done:false});
    assert.equal((await one).ready,false);
    assert.equal((await two).ready,false);
    const paused = await message({type:'status'});
    assert.equal(paused.phase,'paused'); assert.equal(paused.geometryReady,false);
    assert.equal(plays,0);
  } finally { manualFrames = null; track.applyConstraints = originalConstraints; video.play = originalPlay; await message({type:'stop'}); }
});

test('pause rejects a previously mappable pointer while preserving the video track', async () => {
  await message({type:'start',tabId:1,streamId:'pause-pointer'});
  const sample = {x:300,y:250,viewportWidth:1000,viewportHeight:700,left:100,top:100,width:640,height:360,videoWidth:640,videoHeight:360};
  assert.equal((await message({type:'pointer',sample})).point.videoX,200);
  const paused = await message({type:'pause'});
  assert.equal(paused.videoTracks,1);
  assert.equal((await message({type:'pointer',sample,sequence:2})).point,null);
  await message({type:'stop'});
});
