import * as pc from 'playcanvas';
import { app } from './kit.js';

export function readInput() {
  const down = (...keys) => keys.some((c) => app.keyboard.isPressed(c));
  return {
    steer: (down(pc.KEY_D, pc.KEY_RIGHT) ? 1 : 0) - (down(pc.KEY_A, pc.KEY_LEFT) ? 1 : 0),
    pedal: down(pc.KEY_W, pc.KEY_UP),
    brake: down(pc.KEY_S, pc.KEY_DOWN),
    jump: down(pc.KEY_SPACE),
  };
}
