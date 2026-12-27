import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {captureVideoSource,videoSourceFrame,decodeVideoPng} from '../dist/video-source.js';
import {contentMessage,offscreenMessage} from '../dist/messages.js';
function frame(width=640,height=360){
  const header=Buffer.alloc(33);Buffer.from([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]).copy(header);header.writeUInt32BE(width,16);header.writeUInt32BE(height,20);
  return {source:'video',png:'data:image/png;base64,'+header.toString('base64'),width,height,videoTime:12,capturedAt:1000};
}
const sample={x:100,y:100,left:0,top:0,width:640,height:360,videoWidth:640,videoHeight:360,viewportWidth:1000,viewportHeight:700};
test('video PNG decoding preserves every byte, padding and the maximum accepted image size',()=>{
  for(const length of [33,256,257,258,8*1024*1024]){
    const input=Buffer.alloc(length);for(let i=0;i<length;i++)input[i]=i%256;
    assert.deepEqual(decodeVideoPng('data:image/png;base64,'+input.toString('base64')),new Uint8Array(input));
  }
  assert.throws(()=>decodeVideoPng('data:image/png;base64,!!!'));
});
test('PNG envelope rejects oversized, malformed, mismatched and privileged inputs before decode',()=>{
  const valid=frame();assert.equal(videoSourceFrame(valid),true);
  for(const change of [{source:'tab'},{width:641},{height:0},{width:1921},{capturedAt:NaN},{capturedAt:-1},{videoTime:Infinity},{png:valid.png+'!'},{png:'data:image/jpeg;base64,'+valid.png.slice(22)},{png:'data:image/png;base64,'+Buffer.alloc(33).toString('base64')},{png:'data:image/png;base64,'+'A'.repeat(12*1024*1024)},{png:'data:image/png;base64,'+'A'.repeat(11184820)},{url:'https://page.invalid'}])assert.equal(videoSourceFrame({...valid,...change}),false);
  const m={target:'offscreen',type:'video-frame',session:'a',documentId:'doc',sequence:1,geometryGeneration:0,sample,frame:valid};
  assert.equal(offscreenMessage(m),true);assert.equal(offscreenMessage({...m,frame:null}),true);
  for(const change of [{sample:null},{sequence:0},{documentId:''},{frame:{...valid,html:'bad'}},{url:'https://page.invalid'}])assert.equal(offscreenMessage({...m,...change}),false);
  assert.equal(contentMessage({...m,target:'background'}),false);
});
function capture({width=640,height=360,tainted=false,style={},viewport={},rect={},iframe=false,seeking=false}={}){
  class Video{}class IFrame{}
  const video=Object.assign(new Video(),{readyState:2,seeking,videoWidth:width,videoHeight:height,currentTime:12,parentElement:null,getBoundingClientRect:()=>({left:0,top:0,width:640,height:360,...rect})});
  const canvas={width:0,height:0,getContext:()=>({drawImage(){if(tainted)throw new Error('SecurityError');}}),toDataURL:()=>frame(width,height).png};
  const context={innerWidth:1000,innerHeight:700,HTMLVideoElement:Video,HTMLIFrameElement:IFrame,visualViewport:{scale:1,offsetTop:0,offsetLeft:0,...viewport},Date:{now:()=>1000},
    getComputedStyle:()=>({objectFit:'contain',objectPosition:'50% 50%',transform:'none',...Object.fromEntries(['borderLeftWidth','borderTopWidth','borderRightWidth','borderBottomWidth','paddingLeft','paddingTop','paddingRight','paddingBottom'].map(k=>[k,'0px'])),...style}),
    document:{elementsFromPoint:()=>iframe?[new IFrame(),video]:[video],createElement:()=>canvas},sample:{...sample,videoWidth:width,videoHeight:height}};
  return {result:runInNewContext(`(${captureVideoSource.toString()})(sample)`,context),canvas};
}
test('isolated capture is self-contained, bounded and releases its drawing surface',()=>{
  const normal=capture();assert.equal(normal.result.source,'video');assert.equal(normal.result.width,640);assert.equal(normal.canvas.width,0);
  const large=capture({width:3840,height:2160});assert.equal(large.result.width,1920);assert.equal(large.result.height,1080);assert.equal(large.canvas.width,0);
});
test('capture refuses tainted, changed, iframe and unsupported visual geometry',()=>{
  for(const options of [{tainted:true},{seeking:true},{iframe:true},{rect:{left:10}},{style:{transform:'matrix(2,0,0,2,0,0)'}},{style:{objectFit:'none'}},{style:{objectPosition:'0% 0%'}},{style:{paddingLeft:'1px'}},{viewport:{scale:2}}]){
    const {result,canvas}=capture(options);assert.equal(result,null);assert.equal(canvas.width,0);
  }
});
