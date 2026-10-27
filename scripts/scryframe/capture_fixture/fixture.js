"use strict";
const video = document.querySelector("video");
const player = document.querySelector("#player");
const readout = document.querySelector("#readout");
if (new URLSearchParams(location.search).has("embedded")) document.querySelector("#embed").remove();
function show() {
  const frame = Math.min(79, Math.floor(video.currentTime * 10));
  readout.textContent = `Time ${video.currentTime.toFixed(2)} s · frame ${frame} · red x=${40 + 4 * frame} · video ${video.videoWidth}×${video.videoHeight}`;
}
function seek(time) { video.pause(); video.currentTime = time; }
document.querySelector("#start").addEventListener("click", () => seek(0));
document.querySelector("#middle").addEventListener("click", () => seek(4));
document.querySelector("#resize").addEventListener("click", () => player.classList.toggle("small"));
document.querySelector("#fullscreen").addEventListener("click", () => player.requestFullscreen().catch(error => { readout.textContent = error.message; }));
for (const event of ["loadedmetadata", "timeupdate", "seeked"]) video.addEventListener(event, show);

// A complete local blob makes seeking independent of HTTP Range support.
let fixtureUrl;
fetch("fixture.webm").then(response => { if (!response.ok) throw new Error("Fixture video unavailable"); return response.blob(); }).then(blob => { fixtureUrl = URL.createObjectURL(blob); video.src = fixtureUrl; }).catch(error => { readout.textContent = error.message; });
addEventListener("pagehide", () => { if (fixtureUrl) URL.revokeObjectURL(fixtureUrl); });

// Independent visible input evidence for native browser automation.
document.addEventListener("pointermove", event => {
  const bounds = video.getBoundingClientRect();
  document.querySelector("#pointer").textContent = `Pointer CSS (${event.clientX}, ${event.clientY}); video rectangle (${bounds.left}, ${bounds.top}, ${bounds.width}, ${bounds.height}); viewport ${innerWidth}×${innerHeight}`;
}, {passive:true});

// SCF-069 cases: centered letterboxing/cropping and an explicitly unsupported transform.
const geometryModes = ["normal", "letterbox", "crop", "transform"];
let geometryMode = 0;
document.querySelector("#geometry").addEventListener("click", event => {
  player.classList.remove(...geometryModes);
  geometryMode = (geometryMode + 1) % geometryModes.length;
  player.classList.add(geometryModes[geometryMode]);
  event.target.textContent = "Geometry: " + geometryModes[geometryMode];
});
