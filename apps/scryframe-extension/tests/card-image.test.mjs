import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadCardImage} from '../dist/card-image.js';
test('image requests are explicit, bounded and omit browsing credentials/referrer',async()=>{
  const signal=new AbortController().signal;let calls=0;
  const fetcher=async(url,options)=>{calls++;assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'no-referrer');assert.equal(options.redirect,'error');assert.equal(options.cache,'no-store');return new Response(new Uint8Array([1,2,3]),{headers:{'content-type':'image/webp'}});};
  assert.equal((await loadCardImage('https://cards.scryfall.io/display/front/fictional.webp',signal,fetcher)).size,3);
  for(const url of ['https://evil.invalid/a.jpg','https://cards.scryfall.io/art_crop/front/a.jpg','https://user@cards.scryfall.io/normal/a.jpg'])await assert.rejects(()=>loadCardImage(url,signal,fetcher));
  assert.equal(calls,1);
  for(const [bytes,mime] of [[new Uint8Array(3*1024*1024+1),'image/png'],['<svg/>','image/svg+xml'],['','image/webp']])await assert.rejects(()=>loadCardImage('https://cards.scryfall.io/normal/front/a.jpg',signal,async()=>new Response(bytes,{headers:{'content-type':mime}})));
});
