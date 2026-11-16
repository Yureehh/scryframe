type Candidate={aabb:{x:number;y:number;width:number;height:number}};
export function focusedFaces<T extends Candidate>(faces:T[],point:{x:number;y:number}|undefined):T[]{
  if(!point)return faces;
  const hits=faces.filter(({aabb:b})=>point.x>=b.x && point.x<=b.x+b.width && point.y>=b.y && point.y<=b.y+b.height);
  return hits.length===1?hits:[];
}
