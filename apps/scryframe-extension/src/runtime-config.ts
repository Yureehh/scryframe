import type {RuntimeConfig} from './runtime-protocol.js';
// Private packaging replaces this module with the reviewed artifact pins.
export const runtimeConfig:RuntimeConfig|null=null;
export const runtimeCatalogDate:string|null=null;

export const runtimeFormats:Partial<Record<import('./popup-protocol.js').Format,RuntimeConfig|null>>={modern:runtimeConfig};
