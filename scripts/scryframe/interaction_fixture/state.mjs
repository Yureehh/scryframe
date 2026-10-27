import {cards, scenes} from './scenes.mjs';
const contains = (r,x,y) => x>=r[0] && y>=r[1] && x<=r[0]+r[2] && y<=r[1]+r[3];

// Supplied fixture instances are known. This is not a detector or occlusion solver.
export class Interaction {
  constructor() {
    this.scene='overlap'; this.epoch=0; this.revision=0; this.active=true;
    this.paused=false; this.outlines=true; this.target=null; this.pinned=null;
    this.instance=null; this.choice=null; this.rejected=false; this.interacting=false;
  }
  clearTarget() {
    this.target=null; this.instance=null; this.choice=null; this.rejected=false;
    this.interacting=false; this.revision++;
  }
  changeScene(name) {
    if (!Object.hasOwn(scenes,name)) throw new Error('Unknown fixture scene');
    this.scene=name; this.epoch++; this.clearTarget();
  }
  hover(x,y) {
    if (!this.active || this.paused || this.pinned || this.interacting) return;
    const hits = [...new Map(scenes[this.scene].boxes.filter(b=>contains(b.rect,x,y)).map(b=>[b.id,b])).values()];
    const key=hits.map(b=>b.id).sort().join(',');
    if (key===(this.target?.key ?? '')) return;
    this.clearTarget();
    if (hits.length) this.target={key,hits};
  }
  leave() { if (!this.pinned && !this.interacting) this.clearTarget(); }
  chooseInstance(id) {
    if (!this.target?.hits.some(b=>b.id===id)) return false;
    this.instance=id; this.choice=null; this.rejected=false; this.revision++; return true;
  }
  selected() {
    if (!this.target) return null;
    return this.instance ? this.target.hits.find(b=>b.id===this.instance) : this.target.hits.length===1 ? this.target.hits[0] : null;
  }
  alternatives(box=this.selected()) {
    return box ? [...new Set(box.candidates)].filter(id=>Object.hasOwn(cards,id)).slice(0,3) : [];
  }
  chooseIdentity(id) {
    if (!this.alternatives().includes(id)) return false;
    this.choice=id; this.rejected=false; this.revision++; return true;
  }
  reject() {
    if (!this.selected()) return;
    this.choice=null; this.rejected=true; this.revision++;
  }
  resetChoice() {
    this.instance=null; this.choice=null; this.rejected=false; this.revision++;
  }
  details() {
    const box=this.selected();
    const id=this.rejected ? null : this.choice ?? box?.accepted;
    return id && Object.hasOwn(cards,id) ? {id,instance:box.id,manual:Boolean(this.choice || this.instance)} : null;
  }
  togglePin() {
    if (this.pinned) {this.pinned=null;this.clearTarget();return;}
    const details=this.details();
    if (details) {this.pinned={...details,scene:this.scene,epoch:this.epoch};this.clearTarget();}
  }
  dismiss() {this.pinned=null;this.clearTarget();}
  togglePause() { if (this.active) {this.paused=!this.paused;this.epoch++;this.clearTarget();} }
  stop() {this.active=false;this.paused=false;this.epoch++;this.dismiss();}
  start() {this.active=true;this.paused=false;this.epoch++;this.dismiss();}
  token() {return {epoch:this.epoch,revision:this.revision,key:this.target?.key};}
  receive(token,candidates) {
    if (!this.active || this.paused || this.pinned || this.interacting || !this.target || token.epoch!==this.epoch || token.revision!==this.revision || token.key!==this.target.key) return false;
    if (!Array.isArray(candidates) || candidates.some(id=>!Object.hasOwn(cards,id))) return false;
    // Keep this supplied update local to the target; never mutate scene constants.
    this.target={...this.target,hits:this.target.hits.map(b=>({...b,candidates:[...candidates]}))};
    this.revision++;return true;
  }
  view() {
    const box=this.selected(), detail=this.pinned ?? this.details();
    if (detail) return {kind:'details',detail,pinned:Boolean(this.pinned),changed:Boolean(this.pinned && this.pinned.epoch!==this.epoch)};
    if (!this.target || !this.active || this.paused) return {kind:'empty'};
    if (!box) return {kind:'instances',options:this.target.hits.map(b=>({id:b.id,name:cards[b.accepted]?.name ?? 'Unidentified card'}))};
    const options=this.rejected ? [] : this.alternatives(box);
    return {kind:options.length ? 'candidates' : 'unknown',options,instance:box.id};
  }
}
