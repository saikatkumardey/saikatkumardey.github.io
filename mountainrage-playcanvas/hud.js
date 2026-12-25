import { finishAt, zoneName } from './world.js';

const $ = (id) => document.getElementById(id);

export function drawHud(s, theme, note) {
  const km = Math.round(Math.hypot(s.vx, s.vz) * 3.6);
  const clock = `${Math.floor(s.t / 60)}:${(s.t % 60).toFixed(1).padStart(4, '0')}`;
  $('left').textContent = `${'♥'.repeat(Math.max(0, s.lives))}\n${km} km/h`;
  $('mid').textContent = `${clock}\n${zoneName(s.w)} · ${Math.round(Math.min(1, s.w / finishAt) * 100)}%`;
  $('right').textContent = `${s.score} style`;
  $('msg').textContent =
    s.w >= finishAt ? `${theme.end}. You made it.\nPress R or ↻ to ride again`
    : s.lives <= 0 ? 'Out of lives\nPress R or ↻ to retry'
    : note;
}

// Frames per second, averaged over half a second. Top right, under the score.
const meter = document.body.appendChild(document.createElement('div'));
meter.style.cssText = 'position:fixed;right:16px;top:40px;pointer-events:none';
let count = 0, since = performance.now();
requestAnimationFrame(function tick(now) {
  count++;
  if (now - since >= 500) {
    meter.textContent = `${Math.round((count * 1000) / (now - since))} FPS`;
    count = 0;
    since = now;
  }
  requestAnimationFrame(tick);
});
