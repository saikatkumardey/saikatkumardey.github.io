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
