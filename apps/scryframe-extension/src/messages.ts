import {isFormat,type Format} from './popup-protocol.js';
import {isSample, isViewport, type PointerSample} from "./geometry.js";
import {videoSourceFrame,type VideoSourceFrame} from './video-source.js';
import {isFirefoxBuild} from './browser-platform.js';
import type {TabSourceFrame} from './firefox-tab-source.js';

type Viewport = {width:number; height:number};
type Binding = {session:string; documentId:string};
type Geometry = {geometryGeneration:number; viewport:Viewport};
type Pointer = {geometryGeneration:number; sequence:number; sample:PointerSample | null};
export type OffscreenMessage =
  | {target:"offscreen";type:"outline-control";session:string;enabled:boolean}
  | {target:"offscreen";type:"outline-failure";session:string}
  | {target:"offscreen"; type:"status" | "runtime-status" | "recognition-status" | "outline-status" | "stop" | "pause" | "resume"}
  | {target:"offscreen"; type:"recognition-control"; session:string; paused:boolean}
  | ({target:"offscreen"; type:"start";format?:Format; streamId:string; tabId:number; viewport:Viewport} & Binding)
  | ({target:"offscreen"; type:"geometry"} & Binding & Geometry)
  | ({target:"offscreen"; type:"pointer";source?:'tab'|'video';still?:true} & Binding & Pointer)
  | ({target:'offscreen';type:'video-frame';sequence:number;geometryGeneration:number;frame:VideoSourceFrame|TabSourceFrame|null;sample:PointerSample} & Binding);
export type ContentMessage =
  | ({target:"background"; type:"geometry"; session:string} & Geometry)
  | ({target:"background"; type:"pointer"; session:string; reason?:"outside" | "unsupported" | "embedded" | "unavailable"; still?:true} & Pointer);
export type EndedMessage = {target:"background"; type:"ended"; tabId:number; session:string};
export type Status = {
  tabId:number | null; phase:"stopped" | "starting" | "ready" | "paused";
  session:string | null; documentId:string | null; sequence:number;
  geometryGeneration:number; geometryReady:boolean; videoTracks:number; audioTracks:number;
  width:number; height:number; ended:{tabId:number; session:string} | null;
  source?:'tab'|'video';outlinesEnabled?:boolean;outlineFault?:boolean;
};
export type PointReply = Binding & {point:{videoX:number; videoY:number; captureX:number; captureY:number} | null; sequence:number; frameGeneration:number; geometryGeneration:number;requestFrame?:boolean};
function record(value: unknown): value is Record<string, unknown> { return value !== null && typeof value === "object" && !Array.isArray(value); }
function keys(value: Record<string, unknown>, allowed: string[]) { return Object.keys(value).every(key => allowed.includes(key)); }
function token(value: unknown, maximum = 128): value is string { return typeof value === "string" && value.length > 0 && value.length <= maximum; }
function integer(value: unknown, minimum = 0, maximum = Number.MAX_SAFE_INTEGER): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value >= minimum && value <= maximum; }
function viewport(value: unknown): value is Viewport { return isViewport(value) && keys(value, ["width", "height"]); }
function sample(value: unknown): value is PointerSample | null {
  if (value === null) return true;
  if (!isSample(value) || !keys(value as unknown as Record<string, unknown>, ["x", "y", "viewportWidth", "viewportHeight", "left", "top", "width", "height", "videoWidth", "videoHeight", "fit", "videoTime"])) return false;
  return isViewport({width:value.viewportWidth, height:value.viewportHeight}) &&
    value.x >= 0 && value.y >= 0 && value.x < value.viewportWidth && value.y < value.viewportHeight &&
    Math.abs(value.left) <= 1000000 && Math.abs(value.top) <= 1000000 &&
    [value.width, value.height, value.videoWidth, value.videoHeight].every(n => n > 0 && n <= 32768);
}
export function fromWorker(sender: chrome.runtime.MessageSender) {
  return sender.id === chrome.runtime.id && !sender.tab && sender.url === chrome.runtime.getURL(isFirefoxBuild?'background.html':'background.js');
}
export function fromOffscreen(sender: chrome.runtime.MessageSender) {
  return sender.id === chrome.runtime.id && !sender.tab && sender.url === chrome.runtime.getURL("offscreen.html");
}
export function fromContent(sender: chrome.runtime.MessageSender) {
  return sender.id === chrome.runtime.id && integer(sender.tab?.id, 0, 2147483647) && sender.frameId === 0 && token(sender.documentId) && typeof sender.url === "string" && /^https?:\/\//.test(sender.url);
}
export function contentMessage(value: unknown): value is ContentMessage {
  if (!record(value) || value.target !== "background" || !token(value.session) || !integer(value.geometryGeneration)) return false;
  if (value.type === "geometry") return viewport(value.viewport) && keys(value, ["target", "type", "session", "geometryGeneration", "viewport"]);
  if (value.sample !== null && value.reason !== undefined && value.reason !== "outside") return false;
  return value.type === "pointer" && integer(value.sequence, 1) && sample(value.sample) && (value.reason === undefined || value.reason === "outside" || value.reason === "unsupported" || value.reason === "embedded" || value.reason === "unavailable") && keys(value, ["target", "type", "session", "geometryGeneration", "sequence", "sample", "reason", "still"]) && (value.still === undefined || (value.still === true && value.sample !== null));
}
export function offscreenMessage(value: unknown): value is OffscreenMessage {
  if (!record(value) || value.target !== "offscreen") return false;
  if(value.type==="outline-control")return keys(value,["target","type","session","enabled"]) && token(value.session) && typeof value.enabled==="boolean";
  if(value.type==="outline-failure")return keys(value,["target","type","session"]) && token(value.session);
  if(value.type==="recognition-control")return keys(value,["target","type","session","paused"]) && token(value.session) && typeof value.paused==="boolean";
  if (value.type === "status" || value.type === "runtime-status" || value.type === "recognition-status" || value.type === "outline-status" || value.type === "stop" || value.type === "pause" || value.type === "resume") return keys(value, ["target", "type"]);
  if (!token(value.session) || !token(value.documentId)) return false;
  if(value.type==='video-frame')return integer(value.sequence,1) && integer(value.geometryGeneration) && value.sample!==null && sample(value.sample) && (value.frame===null || videoSourceFrame(value.frame) || (isFirefoxBuild && record(value.frame) && value.frame.source==='tab' && videoSourceFrame({...value.frame,source:'video'}))) && keys(value,['target','type','session','documentId','sequence','geometryGeneration','sample','frame']);
  if (value.type === "start") return (value.format===undefined || isFormat(value.format)) && token(value.streamId, 2048) && integer(value.tabId, 0, 2147483647) && viewport(value.viewport) && keys(value, ["target", "type", "session", "documentId", "streamId", "tabId", "viewport","format"]);
  if (value.type === "geometry") return integer(value.geometryGeneration, 1) && viewport(value.viewport) && keys(value, ["target", "type", "session", "documentId", "geometryGeneration", "viewport"]);
  return value.type === "pointer" && (value.source===undefined || value.source==='tab' || value.source==='video') && integer(value.geometryGeneration) && integer(value.sequence, 1) && sample(value.sample) && keys(value, ["target", "type", "session", "documentId", "geometryGeneration", "sequence", "sample","source", "still"]) && (value.still === undefined || (value.still === true && value.sample !== null));
}
export function endedMessage(value: unknown): value is EndedMessage {
  return record(value) && value.target === "background" && value.type === "ended" && token(value.session) && integer(value.tabId, 0, 2147483647) && keys(value, ["target", "type", "session", "tabId"]);
}
export function captureStatus(value: unknown): value is Status {
  if (!record(value) || !["stopped", "starting", "ready", "paused"].includes(value.phase as string)) return false;
  if (value.phase === "stopped") {
    if (value.tabId !== null || value.session !== null || value.documentId !== null || value.videoTracks !== 0 || value.geometryReady !== false) return false;
  } else if (!integer(value.tabId, 0, 2147483647) || !token(value.session) || !token(value.documentId) || value.ended !== null) return false;
  if ((value.phase === "ready" || value.phase === "paused") && (!(value.videoTracks===1 || (isFirefoxBuild && (value.source==='video' || value.source==='tab') && value.videoTracks===0)) || !integer(value.width, 1, 32768) || !integer(value.height, 1, 32768))) return false;
  if (value.phase === "paused" && value.geometryReady !== false) return false;
  return (value.tabId === null || integer(value.tabId, 0, 2147483647)) && (value.session === null || token(value.session)) &&
    (value.documentId === null || token(value.documentId)) && integer(value.sequence) && integer(value.geometryGeneration) && typeof value.geometryReady === "boolean" &&
    integer(value.videoTracks, 0, 1) && value.audioTracks === 0 && integer(value.width, 0, 32768) && integer(value.height, 0, 32768) &&
    (value.ended === null || (record(value.ended) && integer(value.ended.tabId, 0, 2147483647) && token(value.ended.session) && keys(value.ended, ["tabId", "session"]))) &&
    (value.outlinesEnabled===undefined || typeof value.outlinesEnabled==='boolean') && (value.outlineFault===undefined || typeof value.outlineFault==='boolean') && (value.source===undefined || value.source==='tab' || value.source==='video') && keys(value, ["tabId", "phase", "session", "documentId", "sequence", "geometryGeneration", "geometryReady", "videoTracks", "audioTracks", "width", "height", "ended","source","outlinesEnabled","outlineFault"]);
}
export function pointReply(value: unknown): value is PointReply {
  if (!record(value) || !token(value.session) || !token(value.documentId) || !integer(value.sequence, 1) || !integer(value.geometryGeneration) || !integer(value.frameGeneration)) return false;
  const point = value.point;
  const validPoint = point === null || (record(point) &&
    ["videoX", "videoY", "captureX", "captureY"].every(key => {
      const coordinate = point[key];
      return typeof coordinate === "number" && Number.isFinite(coordinate) && coordinate >= 0 && coordinate <= 32768;
    }) && keys(point, ["videoX", "videoY", "captureX", "captureY"]));
  return validPoint && (value.requestFrame===undefined || typeof value.requestFrame==='boolean') && keys(value, ["point", "session", "documentId", "sequence", "frameGeneration", "geometryGeneration","requestFrame"]);
}

export function geometryReply(value: unknown, generation: number): value is {ready:boolean; geometryGeneration:number} {
  return record(value) && typeof value.ready === "boolean" && value.geometryGeneration === generation && keys(value, ["ready", "geometryGeneration"]);
}
