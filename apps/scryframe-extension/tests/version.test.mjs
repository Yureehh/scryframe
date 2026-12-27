import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {sourceStamp} from '../source-stamp.mjs';
const json=async path=>JSON.parse(await readFile(path,'utf8'));
test('package.json is the only version source and dist matches the current source',async()=>{
  const pkg=await json('package.json'),built=await json('dist/manifest.json');
  assert.equal(built.version,pkg.version);
  assert.equal((await json('static/manifest.json')).version,'0.0.0','the static manifest must not carry a real version');
  assert.doesNotMatch(await readFile('build-private.mjs','utf8'),/manifest\.version\s*=/);
  assert.equal((await json('dist/build-stamp.json')).source,await sourceStamp());
});
