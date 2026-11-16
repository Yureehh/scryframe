import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prediction,videoRegion,selectPrediction,MAX_RESULT_AGE_MS} from '../dist/recognition.js';
const card={id:'face-1',name:'Owned fictional card',manaCost:'{G}',typeLine:'Creature',oracleText:'Example',artist:'Example artist',imageUrl:'https://cards.scryfall.io/normal/front/a.jpg',pageUrl:'https://scryfall.com/card/abc'};
test('prediction validates bounded text and exact safe display origins',()=>{
  assert.equal(prediction({kind:'match',card}),true);
  assert.equal(prediction({kind:'match',card:{...card,bannedInFormat:true}}),true);
  assert.equal(prediction({kind:'match',card:{...card,restrictedInFormat:true}}),true);
  assert.equal(prediction({kind:'match',card:{...card,bannedInFormat:true,restrictedInFormat:true}}),false);
  for(const value of [false,'restricted',{},null])assert.equal(prediction({kind:'match',card:{...card,restrictedInFormat:value}}),false);
  for(const value of [false,'banned',{},null])assert.equal(prediction({kind:'match',card:{...card,bannedInFormat:value}}),false);
  for(const bad of [{...card,imageUrl:'https://evil.invalid/a.jpg'},{...card,pageUrl:'javascript:alert(1)'},{...card,name:'x'.repeat(501)},{...card,pageUrl:'https://user@scryfall.com/card/a'}])assert.equal(prediction({kind:'match',card:bad}),false);
  assert.equal(prediction({kind:'unknown',card}),false);
  assert.equal(prediction({kind:'idle',card:null,url:'https://evil.invalid'}),false);
  assert.equal(MAX_RESULT_AGE_MS,2000);
});
test('video region excludes letterbox and clips cover/viewport',()=>{
  const s={x:300,y:250,viewportWidth:1000,viewportHeight:700,left:100,top:100,width:640,height:480,videoWidth:640,videoHeight:360};
  assert.deepEqual(videoRegion(s),{left:100,top:160,width:640,height:360});
  assert.deepEqual(videoRegion({...s,fit:'cover',left:-100}),{left:0,top:100,width:540,height:480});
});
test('raw overlap blocks wrong-neighbor selection even when only the rear is accepted',()=>{
  const box=(x,id,accepted=true)=>({box:[x,0,100,150],className:'face',face:{accepted,kept:accepted,cardId:id}});
  const cards=new Map([[card.id,card]]);
  assert.deepEqual(selectPrediction([box(0,'missing',false),box(50,card.id)],1,{x:75,y:50},cards),{kind:'ambiguous',card:null});
  assert.deepEqual(selectPrediction([box(0,card.id)],0,{x:50,y:50},cards),{kind:'match',card});
  assert.deepEqual(selectPrediction([box(0,card.id,false)],null,{x:50,y:50},cards),{kind:'unknown',card:null});
});


test('multi-surface details retain a parent and validate the optional opposite face',()=>{
  const otherFace={name:'Fictional reverse',artist:'Second artist',imageUrl:'https://cards.scryfall.io/normal/back/a.jpg'};
  const multi={...card,parentId:'oracle:fictional',otherFace};
  assert.equal(prediction({kind:'match',card:multi}),true);
  assert.equal(prediction({kind:'match',card:{...card,parentId:'oracle:fictional'}}),true);
  for(const bad of [
    {...multi,parentId:''}, {...multi,otherFace:{...otherFace,imageUrl:'https://evil.invalid/a.jpg'}},
    {...multi,otherFace:{...otherFace,name:'x'.repeat(501)}},
    {...multi,otherFace:{...otherFace,html:'<script>'}},
    {...card,otherFace}, {...multi,extra:true},
  ])assert.equal(prediction({kind:'match',card:bad}),false);
  assert.equal(prediction({kind:'match',card:{...multi,otherFace:{...otherFace,imageUrl:null}}}),true);
});
