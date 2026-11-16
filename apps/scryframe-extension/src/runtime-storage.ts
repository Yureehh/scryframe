import type {SharedStorage} from './shared-storage.js';
// Only the Firefox packager supplies a sealed, local shared representation.
export const runtimeStorage:SharedStorage|null=null;
