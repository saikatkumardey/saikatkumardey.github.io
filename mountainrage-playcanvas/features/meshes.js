// Shared unit-size meshes for scattered objects.
import * as pc from 'playcanvas';
import { app } from '../kit.js';

function build(positions, uvs, indices, normals) {
  const mesh = new pc.Mesh(app.graphicsDevice);
  mesh.setPositions(positions);
  mesh.setUvs(0, uvs);
  mesh.setNormals(normals || pc.calculateNormals(positions, indices));
  mesh.setIndices(indices);
  mesh.update();
  return mesh;
}

// A ball with dents. The same point always moves the same way, so there are no cracks.
function lumpyRock() {
  const g = new pc.SphereGeometry({ radius: 0.5, latitudeBands: 7, longitudeBands: 9 });
  const p = g.positions.slice();
  for (let i = 0; i < p.length; i += 3) {
    const [x, y, z] = [p[i], p[i + 1], p[i + 2]];
    const k = 1 + 0.28 * Math.sin(x * 11 + y * 7) * Math.sin(z * 9 - y * 13) + 0.12 * Math.sin(x * 23 + z * 19);
    p[i] *= k; p[i + 1] *= k; p[i + 2] *= k;
  }
  return build(p, g.uvs, g.indices);
}

// A conifer made of drooping needle cards. Height 1, width 1, centred.
function boughs(tiers = 7, around = 5) {
  const pos = [], uv = [], nor = [], idx = [];
  for (let t = 0; t < tiers; t++) {
    const y = -0.4 + (t / tiers) * 0.85, reach = 0.55 * (1 - t / (tiers + 1));
    for (let k = 0; k < around; k++) {
      const a = ((k + t * 0.4) / around) * Math.PI * 2;
      const fx = Math.cos(a), fz = Math.sin(a), sx = -fz * reach * 0.45, sz = fx * reach * 0.45;
      const tipY = y - reach * 0.25, base = pos.length / 3;
      pos.push(-sx * 0.3, y + 0.09, -sz * 0.3, sx * 0.3, y + 0.09, sz * 0.3,
        fx * reach + sx, tipY, fz * reach + sz, fx * reach - sx, tipY, fz * reach - sz);
      uv.push(0.07, 0.1, 0.07, 0.9, 1, 0.9, 1, 0.1);
      for (let v = 0; v < 4; v++) nor.push(fx * 0.6, 0.8, fz * 0.6);
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
  return build(pos, uv, idx, nor);
}

export const MESHES = {
  cylinder: () => new pc.CylinderGeometry({ radius: 0.5, height: 1, capSegments: 6, heightSegments: 1 }),
  cone: () => new pc.ConeGeometry({ baseRadius: 0.5, height: 1, capSegments: 7, heightSegments: 1 }),
  rock: lumpyRock,
  boughs,
};
