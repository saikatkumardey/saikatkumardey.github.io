// Draws what the simulation can hit, using theme.obstacles.
import { scatter, spawn } from '../kit.js';
import { obstacles, logs } from '../world.js';
import { prop } from './place.js';
import { MESHES } from './meshes.js';

export function hazards(theme) {
  const all = obstacles();
  for (const [type, { size, layers }] of Object.entries(theme.obstacles)) {
    const list = all.filter((o) => o.t === type);
    for (const { geometry, colour, lift, scale } of layers)
      scatter(MESHES[geometry](), colour, list.map((o, i) => {
        const s = size(o);
        return { pos: [o.x, o.y + s * lift, o.z], yaw: i * 47, scale: scale.map((v) => v * s) };
      }));
  }
  for (const log of logs) {
    const width = log.d1 - log.d0;
    spawn(prop(log.w, (log.d0 + log.d1) / 2, log.r * 0.6),
      [['cylinder', theme.log, [0, 0, 0], [log.r * 2, width, log.r * 2], [0, 0, 90]]]);
  }
}
