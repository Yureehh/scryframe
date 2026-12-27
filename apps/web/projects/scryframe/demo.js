const demo = document.querySelector('#demo');
const fallback = document.querySelector('#demo-fallback');
let tryingMp4 = false;

demo.addEventListener('loadeddata', () => {
  demo.hidden = false;
  fallback.hidden = true;
});
demo.addEventListener('error', () => {
  if (!tryingMp4) {
    tryingMp4 = true;
    demo.src = 'demo.mp4?v=flow1';
    return;
  }
  demo.hidden = true;
  fallback.hidden = false;
});
// WebM renders in browser previews where H.264 loads but leaves the picture blank.
demo.src = 'demo.webm?v=flow1';
