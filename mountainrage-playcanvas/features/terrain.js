import * as pc from 'playcanvas';
import { app, rgb, mat, meshEntity } from '../kit.js';
import { splatMaterial } from './splat.js';
import { centreX, surfaceAt, finishAt } from '../world.js';

const SIDE = [0, 0.6, 1.2, 1.8, 2.4, 3, 3.6, 4.4, 5.4, 7, 9, 12, 16, 21, 28, 37, 49, 66, 92];
const COLS = [...SIDE.slice(1).reverse().map((d) => -d), ...SIDE];
const CHUNK = 100;
const noise = (a, b) => {
  const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

export function terrain({ ground, textures }) {
  const colour = Object.fromEntries(Object.entries(ground).map(([k, v]) => [k, rgb(v)]));
  const material = textures ? splatMaterial() : mat('#ffffff', { diffuseVertexColor: true, gloss: 0.05 });
  const n = COLS.length;
  const c = new pc.Color();

  for (let from = -20; from < finishAt + 80; from += CHUNK) {
    const pos = [], col = [], idx = [];
    for (let r = 0; r <= CHUNK; r++)
      for (const d of COLS) {
        const w = from + r, x = centreX(w) + d, z = -w;
        const s = surfaceAt(x, z);
        pos.push(x, s.y, z);
        if (textures) {
          const patchy = s.snow * (0.75 + 0.5 * noise(w >> 1, d >> 1));
          col.push(...[s.floor, s.gold * 0.8, patchy, s.trail].map((v) => Math.max(0, Math.min(255, v * 255))));
          continue;
        }
        c.copy(colour.base);
        c.lerp(c, colour.forest, s.floor);
        c.lerp(c, colour.meadow, s.gold * 0.6);
        c.lerp(c, colour.rock, Math.max(0, noise(w >> 2, d >> 1) - 0.6) * s.rock);
        c.lerp(c, colour.snow, s.snow);
        c.lerp(c, colour.trail, s.trail * 0.85);
        const shade = 0.93 + noise(w, d) * 0.12;
        col.push(...[c.r, c.g, c.b].map((v) => Math.min(255, v * shade * 255)), 255);
      }
    for (let r = 0; r < CHUNK; r++)
      for (let k = 0; k < n - 1; k++) {
        const a = r * n + k, b = a + 1, e = a + n, f = e + 1;
        idx.push(a, b, e, b, f, e);
      }
    const mesh = new pc.Mesh(app.graphicsDevice);
    mesh.setPositions(pos);
    mesh.setNormals(pc.calculateNormals(pos, idx));
    mesh.setColors32(new Uint8Array(col));
    mesh.setIndices(idx);
    mesh.update();
    meshEntity(mesh, material);
  }
}
