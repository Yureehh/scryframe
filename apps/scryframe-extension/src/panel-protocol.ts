import {runtimeState,type RuntimeState} from "./runtime-protocol.js";
import {recognitionStatus,type Prediction} from './recognition.js';
export type PanelState = {
  phase:'stopped'|'starting'|'ready'|'paused'; session:string|null;
  geometryReady:boolean; width:number; height:number; runtime:RuntimeState;
  recognition:Prediction;validForMs:number;recognitionPaused:boolean;outlines?:{enabled:boolean;available:boolean;failed:boolean};
  notice?:'unsupported'|'embedded';
};
export type PanelMessage = {target:'background';type:'panel-outlines';session:string;enabled:boolean} | {target:'background'; type:'panel-read'} |
  {target:'background'; type:'panel-stop'; session:string} |
  {target:'background'; type:'panel-pause'; session:string; paused:boolean};

export function fromPanel(sender:chrome.runtime.MessageSender):boolean {
  return sender.id===chrome.runtime.id && !sender.tab && sender.url===chrome.runtime.getURL('panel.html');
}
export function panelMessage(value:unknown):value is PanelMessage {
  if (!value || typeof value!=='object' || Array.isArray(value)) return false;
  const m=value as Record<string,unknown>;
  if (m.target!=='background') return false;
  if (m.type==='panel-read') return Object.keys(m).length===2;
  if(m.type==='panel-outlines')return Object.keys(m).length===4 && typeof m.enabled==='boolean' && typeof m.session==='string' && m.session.length>0 && m.session.length<=128;
  if(m.type==='panel-pause')return Object.keys(m).length===4 && typeof m.paused==='boolean' && typeof m.session==='string' && m.session.length>0 && m.session.length<=128;
  return m.type==='panel-stop' && Object.keys(m).length===3 && typeof m.session==='string' && m.session.length>0 && m.session.length<=128;
}
export function panelState(value:unknown):value is PanelState {
  if (!value || typeof value!=='object' || Array.isArray(value)) return false;
  const s=value as Record<string,unknown>;
  return Object.keys(s).length===(s.outlines===undefined?9:10)+Number(s.notice!==undefined) && (s.notice===undefined || ((s.notice==='unsupported' || s.notice==='embedded') && s.phase==='ready')) && (s.outlines===undefined || (!!s.outlines && typeof s.outlines==='object' && Object.keys(s.outlines).sort().join(',')==='available,enabled,failed' && Object.values(s.outlines).every(v=>typeof v==='boolean'))) && typeof s.recognitionPaused==='boolean' && recognitionStatus({recognition:s.recognition,validForMs:s.validForMs,recognitionPaused:s.recognitionPaused}) && (s.phase==='ready' || (s.recognition as Prediction).kind==='idle') && runtimeState(s.runtime) && ['stopped','starting','ready','paused'].includes(s.phase as string) &&
    (s.session===null || (typeof s.session==='string' && s.session.length>0 && s.session.length<=128)) &&
    typeof s.geometryReady==='boolean' && (s.phase!=='paused' || !s.geometryReady) && [s.width,s.height].every(v=>typeof v==='number' && Number.isSafeInteger(v) && v>=0 && v<=32768) &&
    (s.phase==='stopped' ? s.session===null && !s.geometryReady : s.session!==null);
}
