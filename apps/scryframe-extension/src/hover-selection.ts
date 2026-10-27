export type HoverSelection =
  | {kind:'none'}
  | {kind:'selected'; index:number}
  | {kind:'ambiguous'; indices:readonly number[]};

// Pass hit indices from ALL face proposals, before recognition filtering or its NMS.
// Box size, identity and confidence do not establish visible occlusion order.
export function guardHoverSelection(rawHits:readonly number[], automaticIndex:number|null):HoverSelection {
  const validIndex = (index:number):boolean => Number.isSafeInteger(index) && index>=0;
  if (!rawHits.every(validIndex) || (automaticIndex!==null && !validIndex(automaticIndex))) {
    throw new TypeError('Hover indices must be nonnegative safe integers');
  }
  const indices = [...new Set(rawHits)];
  if (indices.length>1) return {kind:'ambiguous',indices};
  if (automaticIndex!==null && indices[0]===automaticIndex) return {kind:'selected',index:automaticIndex};
  return {kind:'none'};
}
