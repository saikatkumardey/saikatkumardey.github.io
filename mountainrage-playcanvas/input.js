// Keyboard plus on-screen buttons for touch screens. Both feed the same controls.
import * as pc from 'playcanvas';
import { app } from './kit.js';

export const isTouch = matchMedia('(pointer: coarse)').matches;
const held = {};

export function setupTouch(onRestart) {
  if (!isTouch) return;
  document.body.classList.add('touch');
  for (const button of document.querySelectorAll('[data-key]')) {
    const key = button.dataset.key, fingers = new Set();
    const update = () => {
      held[key] = fingers.size > 0;
      button.classList.toggle('on', held[key]);
    };
    button.addEventListener('pointerdown', (e) => {
      button.setPointerCapture(e.pointerId);
      fingers.add(e.pointerId);
      update();
      if (key === 'restart') onRestart();
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      button.addEventListener(type, (e) => (fingers.delete(e.pointerId), update()));
  }
}

export function readInput() {
  const down = (name, ...keys) => !!held[name] || keys.some((c) => app.keyboard.isPressed(c));
  return {
    steer: (down('right', pc.KEY_D, pc.KEY_RIGHT) ? 1 : 0) - (down('left', pc.KEY_A, pc.KEY_LEFT) ? 1 : 0),
    pedal: down('pedal', pc.KEY_W, pc.KEY_UP),
    brake: down('brake', pc.KEY_S, pc.KEY_DOWN),
    jump: down('jump', pc.KEY_SPACE),
  };
}
