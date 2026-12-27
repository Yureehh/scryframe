import {outlinePacket,projectOutlines,type OutlinePacket} from './outlines.js';
export class OutlineView {
  private host:HTMLDivElement|null=null;
  private timer:ReturnType<typeof setTimeout>|undefined;
  private marks:{element:HTMLDivElement;left:number;top:number;width:number;height:number;selected?:boolean}[]=[];
  constructor(private readonly video:()=>HTMLVideoElement|null){}
  clear(){clearTimeout(this.timer);this.host?.remove();this.host=null;this.marks=[];}
  highlight(pointer:{clientX:number;clientY:number}|null){
    const hits=pointer?this.marks.filter(m=>pointer.clientX>=m.left && pointer.clientX<m.left+m.width && pointer.clientY>=m.top && pointer.clientY<m.top+m.height):[];
    for(const mark of this.marks){
      const selected=hits.length===1 && hits[0]===mark;
      if(mark.selected===selected)continue;
      mark.selected=selected;
      mark.element.style.border=selected?'2px solid rgba(245,248,255,.9)':'1px solid rgba(180,211,213,.62)';mark.element.style.boxShadow=selected?'0 0 0 1px rgba(0,0,0,.45)':'none';
    }
  }
  draw(value:unknown,pointer:{clientX:number;clientY:number}|null):boolean{
    this.clear();
    if(!outlinePacket(value))return false;
    const packet:OutlinePacket=value,video=this.video(),s=packet.sample,remaining=packet.expiresAt-Date.now();
    if(!video || remaining<=0 || remaining>2000 || video.seeking || video.readyState<2 || innerWidth!==s.viewportWidth || innerHeight!==s.viewportHeight || video.videoWidth!==s.videoWidth || video.videoHeight!==s.videoHeight)return false;
    const rect=video.getBoundingClientRect();
    if((['left','top','width','height'] as const).some(k=>Math.abs(rect[k]-s[k])>0.5))return false;
    if(!packet.boxes.length)return true;
    const host=document.createElement('div');this.host=host;
    host.setAttribute('data-scryframe-outline','');host.setAttribute('aria-hidden','true');host.setAttribute('popover','manual');
    host.style.cssText='all:initial!important;position:fixed!important;inset:0!important;margin:0!important;padding:0!important;border:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;background:transparent!important;pointer-events:none!important;overflow:hidden!important;';
    const shadow=host.attachShadow({mode:'closed'});
    for(const box of projectOutlines(packet.boxes,s)){
      const element=document.createElement('div');element.style.cssText=`position:absolute;box-sizing:border-box;pointer-events:none;border-radius:3px;left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;`;
      shadow.append(element);this.marks.push({element,...box});
    }
    document.documentElement.append(host);
    try{host.showPopover();}catch{this.clear();return false;}
    this.highlight(pointer);this.timer=setTimeout(()=>this.clear(),remaining);return true;
  }
}
