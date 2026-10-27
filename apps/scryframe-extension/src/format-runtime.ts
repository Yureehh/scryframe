import {runtimeFormats} from './runtime-config.js';
import {isRuntimeConfig,type RuntimeConfig} from './runtime-protocol.js';
import type {Format} from './popup-protocol.js';
export function formatRuntime(format:Format):RuntimeConfig|null{
 const config=runtimeFormats[format];
 if(!isRuntimeConfig(config))return null;
 return config.assetRoot===`assets/${format}` || (format==='modern' && config.assetRoot===undefined)?config:null;
}
