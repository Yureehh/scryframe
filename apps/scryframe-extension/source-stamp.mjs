import {createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
// One hash over everything dist/ is built from, so a stale dist can be refused.
export async function sourceStamp(){
  const files=['package.json','tsconfig.json',...(await readdir('src')).map(n=>`src/${n}`),...(await readdir('static',{recursive:true,withFileTypes:true})).filter(e=>e.isFile()).map(e=>`${e.parentPath}/${e.name}`)].sort();
  const hash=createHash('sha256');
  for(const file of files){hash.update(file);hash.update('\0');hash.update(await readFile(file));}
  return hash.digest('hex');
}
