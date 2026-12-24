// Draws what the simulation can hit, using theme.obstacles.
import * as pc from 'playcanvas';
import { scatter, spawn } from '../kit.js';
import { obstacles, logs } from '../world.js';
import { prop } from './place.js';

const GEOMETRY = {
  cylinder: () => new pc.CylinderGeometry({ radius: 0.5, height: 1, capSegments: 6 }),
  cone: () => new pc.ConeGeometry({ baseRadius: 0.5, height: 1, capSegments: 7 }),
  rock: () => new pc.SphereGeometry({ radius: 0.5, latitudeBands: 4, longitudeBands: 6 }),
};

export function hazards(theme) {
  const all = obstacles();
  for (const [type, { size, layers }] of Object.entries(theme.obstacles)) {
    const list = all.filter((o) => o.t === type);
    for (const { geometry, colour, lift, scale } of layers)
      scatter(GEOMETRY[geometry](), colour, list.map((o, i) => {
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
