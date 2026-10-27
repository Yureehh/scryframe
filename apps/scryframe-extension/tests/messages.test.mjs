import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contentMessage, offscreenMessage, endedMessage, fromContent, fromOffscreen, fromWorker, captureStatus, pointReply} from '../dist/messages.js';
globalThis.chrome = {runtime:{id:'owned',getURL:path => 'chrome-extension://owned/'+path}};
const binding = {session:'session-1',documentId:'document-1'};
const pointer = {target:'background',type:'pointer',session:binding.session,sequence:1,geometryGeneration:0,sample:null};
test('context roles require exact extension URLs and top-frame document identity', () => {
  assert.equal(fromWorker({id:'owned',url:chrome.runtime.getURL('background.js')}),true);
  assert.equal(fromOffscreen({id:'owned',url:chrome.runtime.getURL('offscreen.html')}),true);
  for (const sender of [{id:'other'}, {id:'owned'}, {id:'owned',url:chrome.runtime.getURL('offscreen.html')}, {id:'owned',tab:{id:1},url:chrome.runtime.getURL('background.js')}]) assert.equal(fromWorker(sender),false);
  const content = {id:'owned',tab:{id:1},frameId:0,documentId:'doc',url:'https://example.invalid/video'};
  assert.equal(fromContent(content),true);
  for (const change of [{id:'other'}, {frameId:1}, {documentId:''}, {url:'chrome://settings/'}, {tab:{id:-1}}]) assert.equal(fromContent({...content,...change}),false);
});
test('bounded protocol rejects malformed numbers, unknown fields and privileged content requests', () => {
  assert.equal(contentMessage(pointer),true);
  for (const change of [{session:''}, {session:'x'.repeat(129)}, {sequence:NaN}, {sequence:-1}, {geometryGeneration:Infinity}, {url:'https://example.invalid'}, {streamId:'secret'}, {type:'start'}, {sample:[]}]) assert.equal(contentMessage({...pointer,...change}),false);
  const start = {target:'offscreen',type:'start',...binding,tabId:1,streamId:'token',viewport:{width:1000,height:700}};
  assert.equal(offscreenMessage(start),true);
  for (const change of [{streamId:'x'.repeat(2049)}, {viewport:{width:8192,height:8192}}, {viewport:{width:1000,height:700,url:'leak'}}, {tabId:1.5}, {modelUrl:'https://example.invalid'}]) assert.equal(offscreenMessage({...start,...change}),false);
  assert.equal(offscreenMessage({target:'offscreen',type:'stop',session:'unexpected'}),false);
  assert.equal(endedMessage({target:'background',type:'ended',tabId:1,session:'session-1'}),true);
  assert.equal(endedMessage({target:'background',type:'ended',tabId:1}),false);
});
test('oversized or nonfinite pointer geometry is rejected before forwarding', () => {
  const sample = {x:300,y:250,viewportWidth:1000,viewportHeight:700,left:100,top:100,width:640,height:360,videoWidth:640,videoHeight:360};
  assert.equal(contentMessage({...pointer,sample}),true);
  for (const change of [{x:1000}, {y:-1}, {width:0}, {videoWidth:1e9}, {left:Infinity}, {fit:'invalid'}, {url:'https://example.invalid'}]) assert.equal(contentMessage({...pointer,sample:{...sample,...change}}),false);
});
test('result shapes do not accept arbitrary display content or absent bindings', () => {
  const result = {...binding,sequence:1,geometryGeneration:0,frameGeneration:12,point:{videoX:20,videoY:30,captureX:40,captureY:50}};
  assert.equal(pointReply(result),true);
  for (const change of [{documentId:undefined}, {point:{videoX:NaN}}, {point:{videoX:-1,videoY:30,captureX:40,captureY:50}}, {html:'<script>'}]) assert.equal(pointReply({...result,...change}),false);
  assert.equal(captureStatus({phase:'ready',tabId:1}),false);
});

test('embedded capability messages cannot carry pixels or privileged URLs', () => {
  const pointer={target:'background',type:'pointer',session:'session-1',geometryGeneration:1,sequence:1,sample:null};
  for (const reason of ['embedded','unavailable']) {
    assert.equal(contentMessage({...pointer,reason}),true);
    assert.equal(contentMessage({...pointer,reason,pixels:'private'}),false);
    assert.equal(contentMessage({...pointer,reason,url:'https://example.invalid'}),false);
  }
});

test('retired page overlay controls cannot latch capture into a blocked session', () => {
  assert.equal(contentMessage({target:'background',type:'overlay-block',session:'session-1',geometryGeneration:1}),false);
  assert.equal(offscreenMessage({target:'offscreen',type:'overlay-block',session:'session-1',documentId:'document-1',geometryGeneration:1}),false);
});
