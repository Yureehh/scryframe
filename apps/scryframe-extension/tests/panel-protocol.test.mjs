import {test} from 'node:test';
import assert from 'node:assert/strict';
const runtime={phase:'disabled',releaseId:null,detector:null,recognizer:null,references:0};
import {fromPanel,panelMessage,panelState} from '../dist/panel-protocol.js';
globalThis.chrome={runtime:{id:'owned',getURL:path=>'chrome-extension://owned/'+path}};
test('only the exact extension-owned panel can request its controls or state',()=>{
  const own={id:'owned',url:chrome.runtime.getURL('panel.html')};
  assert.equal(fromPanel(own),true);
  for (const sender of [{...own,id:'other'},{...own,tab:{id:1}},{...own,url:'https://example.invalid/panel.html'},{...own,url:own.url+'?x'},{...own,url:chrome.runtime.getURL('content.js')},{}]) assert.equal(fromPanel(sender),false);
});
test('panel protocol exposes only read and session-bound stop, never capture or fetch',()=>{
  assert.equal(panelMessage({target:'background',type:'panel-read'}),true);
  assert.equal(panelMessage({target:'background',type:'panel-stop',session:'s1'}),true);
  for (const m of [null,[],{target:'background',type:'panel-stop',session:''},{target:'background',type:'panel-stop',session:'x'.repeat(129)},{target:'background',type:'panel-read',url:'https://example.invalid'},{target:'background',type:'start'},{target:'background',type:'panel-stop',session:'s1',tabId:1}]) assert.equal(panelMessage(m),false);
});
test('panel refuses oversized, extra and inconsistent state without rendering it',()=>{
  const ready={phase:'ready',session:'s1',geometryReady:true,width:1000,height:700,runtime,recognition:{kind:'idle',card:null},validForMs:0,recognitionPaused:false};
  assert.equal(panelState(ready),true);
  assert.equal(panelState({phase:'stopped',session:null,geometryReady:false,width:0,height:0,runtime,recognition:{kind:'idle',card:null},validForMs:0,recognitionPaused:false}),true);
  for (const s of [{...ready,width:Infinity},{...ready,width:32769},{...ready,session:null},{...ready,phase:'paused'},{...ready,phase:'stopped'},{...ready,url:'https://example.invalid'},null]) assert.equal(panelState(s),false);
});

test('pause commands are session bound and cannot expand capture authority',()=>{
  assert.equal(panelMessage({target:'background',type:'panel-pause',session:'a',paused:true}),true);
  for(const m of [{session:'',paused:true},{session:'a',paused:'yes'},{session:'a',paused:true,url:'https://example.invalid'}])assert.equal(panelMessage({target:'background',type:'panel-pause',...m}),false);
});

test('paused recognition cannot publish an old matched card in the same snapshot',()=>{
  const state={phase:'ready',session:'s1',geometryReady:true,width:1000,height:700,runtime,recognitionPaused:true,validForMs:1000,recognition:{kind:'match',card:{id:'a',name:'Card',manaCost:'',typeLine:'',oracleText:'',artist:'',imageUrl:null,pageUrl:null}}};
  assert.equal(panelState(state),false);
});
