// Bike and rider, posed from the simulation state.
import { app, group, spawn } from './kit.js';
import { bike, human } from './prefabs.js';

export function createRider() {
  const root = group(app.root), body = group(root, [0, 0.55, 0]);
  const frame = spawn(group(body, [0, -0.55, 0]), bike);
  const man = spawn(group(frame), human);
  const deg = 180 / Math.PI;

  return {
    update(s, steer) {
      root.setLocalPosition(s.x, s.y, s.z);
      root.setLocalEulerAngles(0, -s.yaw * deg - (s.air ? s.whip * 35 : 0), 0);
      body.setLocalEulerAngles(
        s.air ? s.flip * deg : Math.atan(s.slope) * deg,
        0,
        -steer * Math.min(1, s.sp / 15) * 25,
      );
      man.setLocalPosition(0, -s.comp * 0.25, 0);
    },
  };
}
