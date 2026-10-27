import {Interaction} from './state.mjs';
import {cards,scenes} from './scenes.mjs';
const state=new Interaction();
const board=document.querySelector('#board'), panel=document.querySelector('#preview');
const selector=document.querySelector('#scene'), status=document.querySelector('#status');
let protectedRect=null, hideTimer, lastView='', timers=new Set();
for (const [id,scene] of Object.entries(scenes)) {
  const option=document.createElement('option'); option.value=id;option.textContent=scene.title;selector.append(option);
}
selector.value=state.scene;
function button(text,key,action) {
  const element=document.createElement('button');element.type='button';element.textContent=text;element.dataset.focusKey=key;
  element.addEventListener('click',()=>{action();render();});return element;
}
function node(tag,text,className) {
  const element=document.createElement(tag);element.textContent=text;if(className)element.className=className;return element;
}
function place() {
  const margin=12, gap=16, bounds=board.getBoundingClientRect();
  const selected=state.selected();
  const targets=selected ? [selected] : state.target?.hits ?? [];
  if (targets.length) {
    const left=Math.min(...targets.map(b=>b.rect[0])), right=Math.max(...targets.map(b=>b.rect[0]+b.rect[2]));
    protectedRect={left:bounds.left+left/640*bounds.width,right:bounds.left+right/640*bounds.width};
  }
  const target=protectedRect ?? {left:bounds.left+bounds.width/2,right:bounds.left+bounds.width/2};
  const leftSpace=target.left-margin-gap, rightSpace=innerWidth-target.right-margin-gap;
  const available=Math.max(leftSpace,rightSpace);
  const docked=available<220;
  panel.classList.toggle('docked',docked);
  if (docked) {
    panel.style.position='static';panel.style.width='100%';panel.style.maxHeight='none';return;
  }
  const width=Math.min(300,available), top=Math.max(margin,bounds.top+margin);
  panel.style.position='fixed';panel.style.width=width+'px';
  panel.style.left=(leftSpace>=rightSpace ? margin : innerWidth-margin-width)+'px';
  panel.style.top=top+'px';
  panel.style.maxHeight=Math.max(80,Math.min(innerHeight-margin,bounds.bottom-margin)-top)+'px';
}
function render() {
  const view=state.view(), signature=JSON.stringify(view);
  const chosen=state.pinned ? null : state.selected()?.id;
  for (const outline of board.querySelectorAll('.outline')) {
    outline.hidden=!state.active || state.paused || !state.outlines;
    outline.classList.toggle('selected',outline.dataset.instance===chosen);
  }
  document.querySelector('#outline').textContent=state.outlines?'Outlines on':'Outlines off';
  document.querySelector('#outline').setAttribute('aria-pressed',String(state.outlines));
  document.querySelector('#pause').textContent=state.paused?'Resume':'Pause';
  document.querySelector('#pause').disabled=!state.active;
  document.querySelector('#stop').textContent=state.active?'Stop':'Start';
  if (signature===lastView) return;
  lastView=signature;
  const focused=panel.contains(document.activeElement);
  const focusKey=focused ? document.activeElement.dataset.focusKey : null;
  panel.replaceChildren();panel.hidden=view.kind==='empty';
  if (panel.hidden) {state.interacting=false;protectedRect=null;return;}
  if (view.kind==='details') {
    const card=cards[view.detail.id];
    panel.append(node('p',view.pinned ? (view.changed?'Pinned reference · scene changed':'Pinned reference') : (view.detail.manual?'Manual selection':'Supplied accepted match'),'badge'),node('h2',card.name));
    const swatch=node('div','','swatch '+card.color);swatch.setAttribute('aria-hidden','true');
    panel.append(swatch,node('p',card.type),node('p',card.text));
    const actions=node('div','','actions');
    actions.append(button(view.pinned?'Unpin':'Pin','pin',()=>state.togglePin()));
    if (!view.pinned) actions.append(button('Change selection','change',()=>state.resetChoice()));
    actions.append(button('Dismiss','dismiss',()=>{state.dismiss();status.textContent='Preview dismissed.';}));
    panel.append(actions);
  } else {
    panel.append(node('p','Synthetic selection','badge'),node('h2',view.kind==='instances'?'Which card?':view.kind==='candidates'?'Possible matches':'Card not identified'));
    if (view.kind==='instances') {
      panel.append(node('p','The boxes overlap. Choose a card instance; no stacking order is assumed.'));
      for (const item of view.options) {
        const choice=button(`${item.id}: ${item.name}`,'instance-'+item.id,()=>state.chooseInstance(item.id));choice.className='choice';panel.append(choice);
      }
      panel.append(button('None of these','none',()=>state.dismiss()));
    } else {
      if (view.kind==='candidates') for (const id of view.options) {
        const choice=button(cards[id].name,'identity-'+id,()=>state.chooseIdentity(id));choice.className='choice';panel.append(choice);
      }
      else panel.append(node('p','No card identity is asserted. A detection is not an identification.'));
      if (view.kind==='candidates') panel.append(button('None of these / Unknown','none',()=>state.reject()));
      panel.append(button('Try choices again','reset',()=>state.resetChoice()));
    }
    panel.append(button('Dismiss','dismiss',()=>state.dismiss()));
  }
  place();
  if (focused) {
    const next=[...panel.querySelectorAll('button')].find(b=>b.dataset.focusKey===focusKey);
    (next ?? panel).focus({preventScroll:true});
  }
}
function paintBoard() {
  board.replaceChildren();
  const scene=scenes[state.scene];document.querySelector('#scene-note').textContent=scene.note;
  scene.surfaces.forEach((surface,index)=>{
    const card=cards[surface.accepted ?? surface.candidates[0]];
    const element=button('',surface.id,()=>{
      const r=surface.rect; state.hover(r[0]+r[2]/2,r[1]+r[3]/2);render();
      panel.querySelector('button')?.focus({preventScroll:true});
    });
    element.className='card '+(card?.color ?? 'sand');
    element.setAttribute('aria-label',`Inspect ${surface.id} synthetic card`);
    element.append(node('strong',card?.name ?? 'Unknown'),node('span','FICTIONAL · '+surface.id));
    position(element,surface.rect);element.style.zIndex=String(index+1);
    board.append(element);
  });
  for (const box of scene.boxes) {
    const outline=node('div','','outline');outline.dataset.instance=box.id;position(outline,box.rect);board.append(outline);
  }
  lastView='';render();
}
function position(element,rect) {
  element.style.left=rect[0]/640*100+'%';element.style.top=rect[1]/360*100+'%';
  element.style.width=rect[2]/640*100+'%';element.style.height=rect[3]/360*100+'%';
}
board.addEventListener('pointerenter',()=>{
  clearTimeout(hideTimer);
  if (!state.pinned) {
    if (panel.contains(document.activeElement)) document.activeElement.blur();
    state.interacting=false;
  }
});
board.addEventListener('pointermove',event=>{
  clearTimeout(hideTimer);const rect=board.getBoundingClientRect();
  state.hover((event.clientX-rect.left)/rect.width*640,(event.clientY-rect.top)/rect.height*360);render();
});
function scheduleLeave() {clearTimeout(hideTimer);if(panel.classList.contains('docked'))return;hideTimer=setTimeout(()=>{if(!board.matches(':hover') && !panel.matches(':hover')) {state.leave();render();}},220);}
board.addEventListener('pointerleave',scheduleLeave);
panel.addEventListener('pointerenter',()=>{clearTimeout(hideTimer);state.interacting=true;});
panel.addEventListener('pointerleave',()=>{state.interacting=panel.contains(document.activeElement);scheduleLeave();});
panel.addEventListener('focusin',()=>{clearTimeout(hideTimer);state.interacting=true;});
panel.addEventListener('focusout',()=>queueMicrotask(()=>{state.interacting=panel.matches(':hover') || panel.contains(document.activeElement);if(!state.interacting)scheduleLeave();}));
selector.addEventListener('change',()=>{state.changeScene(selector.value);paintBoard();status.textContent='Scene changed; live selections invalidated.';});
document.querySelector('#cut').addEventListener('click',()=>{state.changeScene(state.scene);paintBoard();status.textContent='Camera cut / seek: live results invalidated.';});
function toggleOutlines(){state.outlines=!state.outlines;render();}
function pause(){state.togglePause();render();status.textContent=state.paused?'Paused.':'Ready.';}
function stop(){state.active?state.stop():state.start();render();status.textContent=state.active?'Ready.':'Stopped; previews and selections cleared.';}
document.querySelector('#outline').addEventListener('click',toggleOutlines);
document.querySelector('#pause').addEventListener('click',pause);
document.querySelector('#stop').addEventListener('click',stop);
document.querySelector('#late').addEventListener('click',()=>{
  const token=state.token();status.textContent='Supplied result queued for the current target.';
  const timer=setTimeout(()=>{timers.delete(timer);const accepted=state.receive(token,['tide','ember']);render();status.textContent=accepted?'Supplied result applied.':'Ignored stale, absent or interaction-locked result.';},1000);
  timers.add(timer);
});
document.addEventListener('keydown',event=>{
  if (event.repeat || event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
  if (event.key==='Escape' && (state.active || state.pinned)) {state.dismiss();render();return;}
  if (!state.active || !event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return;
  const action={KeyH:toggleOutlines,KeyP:pause,KeyS:stop}[event.code];
  if (action) {event.preventDefault();action();}
});
addEventListener('resize',()=>{if(!panel.hidden)place();});
addEventListener('pagehide',()=>{state.stop();clearTimeout(hideTimer);for(const timer of timers)clearTimeout(timer);timers.clear();});
paintBoard();
