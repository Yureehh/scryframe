import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Interaction} from './state.mjs';

test('overlap regression asks for an instance instead of picking the smaller rear box',()=>{
  const s=new Interaction();s.hover(320,170);
  assert.equal(s.view().kind,'instances');assert.equal(s.details(),null);
  assert.equal(s.chooseInstance('front'),true);
  assert.equal(s.details().id,'arbor');assert.equal(s.details().manual,true);
  s.hover(320,170);assert.equal(s.details().id,'arbor');
  s.hover(240,225);assert.equal(s.details().id,'ember');assert.equal(s.details().manual,false);
});
test('same identity retains separate instances; explicit duplicate IDs do not create a false choice',()=>{
  const s=new Interaction();s.changeScene('repeated');s.hover(320,170);
  assert.deepEqual(s.view().options.map(o=>o.id).sort(),['front','rear']);
  s.chooseInstance('rear');assert.equal(s.details().instance,'rear');
  s.changeScene('duplicate');s.hover(280,150);assert.equal(s.view().kind,'details');
});
test('candidate limit, manual correction, rejection and reset do not force a match',()=>{
  const s=new Interaction();s.changeScene('uncertain');s.hover(280,150);
  assert.equal(s.view().kind,'candidates');assert.equal(s.view().options.length,3);
  assert.equal(s.chooseIdentity('stone'),false);assert.equal(s.chooseIdentity('tide'),true);
  assert.deepEqual(s.details(),{id:'tide',instance:'single',manual:true});
  s.reject();assert.equal(s.view().kind,'unknown');assert.equal(s.details(),null);
  s.hover(280,150);assert.equal(s.view().kind,'unknown');
  s.resetChoice();assert.equal(s.view().kind,'candidates');
  s.changeScene('unknown');s.hover(280,150);assert.equal(s.view().kind,'unknown');
});
test('missing proposals do not invent rear cards; false proposals expose guard ambiguity cost',()=>{
  const s=new Interaction();s.changeScene('missing');s.hover(240,225);assert.equal(s.view().kind,'empty');
  s.changeScene('false');s.hover(300,150);assert.equal(s.view().kind,'instances');
  s.chooseInstance('artifact');assert.equal(s.view().kind,'unknown');
});
test('interaction locks stable options against pointer and supplied inference updates',()=>{
  const s=new Interaction();s.changeScene('uncertain');s.hover(280,150);const token=s.token();
  s.interacting=true;s.hover(0,0);s.leave();
  assert.equal(s.receive(token,['tide']),false);assert.equal(s.view().options[0],'arbor');
  s.interacting=false;assert.equal(s.receive(token,['tide']),true);assert.deepEqual(s.view().options,['tide']);
});
test('manual selection invalidates an earlier result even on the same target',()=>{
  const s=new Interaction();s.changeScene('uncertain');s.hover(280,150);const token=s.token();
  s.chooseIdentity('ember');assert.equal(s.receive(token,['tide']),false);assert.equal(s.details().id,'ember');
});
test('late results cannot revive cut, moved, paused or stopped targets',()=>{
  for (const action of [s=>s.changeScene(s.scene),s=>s.hover(0,0),s=>s.togglePause(),s=>s.stop()]) {
    const s=new Interaction();s.changeScene('uncertain');s.hover(280,150);const token=s.token();
    action(s);assert.equal(s.receive(token,['tide']),false);assert.equal(s.target,null);
  }
});
test('pin is a marked reference after cuts, without live target or leaking choices on unpin',()=>{
  const s=new Interaction();s.changeScene('clear');s.hover(280,150);s.togglePin();
  assert.equal(s.view().pinned,true);assert.equal(s.target,null);
  s.changeScene('empty');assert.equal(s.view().changed,true);assert.equal(s.view().detail.id,'arbor');
  s.togglePin();assert.equal(s.view().kind,'empty');
  s.changeScene('clear');s.hover(280,150);s.togglePin();s.stop();
  assert.equal(s.pinned,null);assert.equal(s.view().kind,'empty');s.start();assert.equal(s.target,null);
});
test('invalid scenes and supplied metadata are rejected; constants remain unchanged',()=>{
  const s=new Interaction();assert.throws(()=>s.changeScene('not-a-scene'));
  s.changeScene('uncertain');s.hover(280,150);assert.equal(s.receive(s.token(),['<script>']),false);
  assert.equal(s.receive(s.token(),['tide']),true);s.changeScene('uncertain');s.hover(280,150);
  assert.equal(s.view().options[0],'arbor');
});
