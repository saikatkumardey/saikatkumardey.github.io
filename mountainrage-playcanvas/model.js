// The rider and bike meshes from the original game, posed once into a riding stance.
import * as pc from 'playcanvas';
import { app } from './kit.js';

const V = (...a) => new pc.Vec3(...a);
const buffers = {};

export const loadModels = () => Promise.all(['rider', 'gear'].map(async (name) => {
  buffers[name] = await (await fetch(`./assets/${name}.bin`)).arrayBuffer();
}));

const header = (buf) => {
  const length = new DataView(buf).getUint32(0, true);
  return [JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, length))), 4 + length];
};
const linear = (byte) => (byte / 255) ** 2.2;

function toMesh(pos, nor, col, idx) {
  const mesh = new pc.Mesh(app.graphicsDevice);
  mesh.setPositions(pos);
  mesh.setNormals(nor);
  mesh.setColors32(new Uint8Array(col));
  mesh.setIndices(idx);
  mesh.update();
  return mesh;
}

// Helmet, goggles, shoes, gloves and frame: plain coloured meshes. mirror = left side.
export function gear(name, mirror = false, paint) {
  const [parts, start] = header(buffers.gear), p = parts[name], buf = buffers.gear;
  const pos = Array.from(new Int16Array(buf, start + p.p, p.v * 3), (v) => v / 32767);
  const nor = Array.from(new Int8Array(buf, start + p.n, p.v * 3), (v) => v / 127);
  const raw = new Uint8Array(buf, start + p.c, p.v * 3), col = [];
  for (let i = 0; i < p.v; i++) {
    const c = paint?.(pos[i * 3 + 1], pos[i * 3 + 2]) || [0, 1, 2].map((k) => linear(raw[i * 3 + k]));
    col.push(c[0] * 255, c[1] * 255, c[2] * 255, 255);
    if (mirror) (pos[i * 3] *= -1), (nor[i * 3] *= -1);
  }
  const idx = Array.from(new Uint16Array(buf.slice(start + p.i, start + p.i + p.t * 6)));
  if (mirror) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  return toMesh(pos, nor, col, idx);
}

// A bone frame at `from` pointing to `to`; `pole` fixes the roll.
function frame(from, to, pole) {
  const y = V().sub2(to, from).normalize();
  const x = V().sub2(pole, y.clone().mulScalar(pole.dot(y))).normalize();
  const z = V().cross(x, y);
  return new pc.Mat4().set([x.x, x.y, x.z, 0, y.x, y.y, y.z, 0, z.x, z.y, z.z, 0, from.x, from.y, from.z, 1]);
}
const bend = (a, b, c, fallback) => {
  const n = V().cross(V().sub2(b, a), V().sub2(c, b));
  return n.lengthSq() < 2e-5 ? fallback : n.normalize();
};

// Two-bone reach: where the knee or elbow goes, bending towards `toward`.
export function reach(root, end, a, b, toward) {
  const dir = V().sub2(end, root);
  const d = Math.min(dir.length(), (a + b) * 0.998);
  dir.normalize();
  const along = (a * a - b * b + d * d) / (2 * d), out = Math.sqrt(Math.max(0, a * a - along * along));
  const side = V().sub2(toward, dir.clone().mulScalar(toward.dot(dir))).normalize();
  return root.clone().add(dir.mulScalar(along)).add(side.mulScalar(out));
}

// joints: hip waist neck, and shL shR elL elR haL haR hL hR knL knR ftL ftR
export function rider(joints) {
  const buf = buffers.rider, [info, start] = header(buf), n = info.v;
  let at = start;
  const take = (Type, count) => {
    const view = new Type(buf, at, count);
    at += view.byteLength;
    return view;
  };
  const P = take(Int16Array, n * 3);
  at += (n * 6) % 4 ? 2 : 0;
  const N = take(Int8Array, n * 4), C = take(Uint8Array, n * 4);
  const BI = take(Uint8Array, n * 4), BW = take(Uint8Array, n * 4);
  const idx = Array.from(new Uint16Array(buf.slice(at, at + info.t * 6)));

  // one matrix per bone: posed frame * stretch * inverse rest frame
  const right = V().sub2(joints.shR, joints.shL).normalize(), left = right.clone().mulScalar(-1);
  const bones = info.names.map((name) => {
    const [a, b] = info.bones[name].map((p) => V(...p));
    const side = name.slice(-1), limb = name.slice(0, 2);
    let restPole = V(1, 0, 0), from, to, pole;
    if (name === 'pelvis') [from, to, pole] = [joints.hip, joints.waist, V().sub2(joints.hR, joints.hL)];
    else if (name === 'chest') [from, to, pole] = [joints.waist, joints.neck, right];
    else {
      const leg = limb === 'th' || limb === 'sh';
      const chain = leg
        ? [info.bones[`th${side}`][0], info.bones[`th${side}`][1], info.bones[`sh${side}`][1]]
        : [info.bones[`ua${side}`][0], info.bones[`ua${side}`][1], info.bones[`fa${side}`][1]];
      restPole = bend(...chain.map((p) => V(...p)), V(1, 0, 0));
      const keys = leg ? [`h${side}`, `kn${side}`, `ft${side}`] : [`sh${side}`, `el${side}`, `ha${side}`];
      const [j0, j1, j2] = keys.map((k) => joints[k]);
      pole = bend(j0, j1, j2, leg ? left : right);
      [from, to] = limb === 'th' || limb === 'ua' ? [j0, j1] : [j1, j2];
    }
    const stretch = new pc.Mat4().setScale(1, from.distance(to) / a.distance(b), 1);
    return frame(from, to, pole).mul(stretch).mul(frame(a, b, restPole).invert());
  });

  const pos = [], nor = [], col = [], p = V(), q = V(), r = V();
  for (let i = 0; i < n; i++) {
    const x = (P[i * 3] / 32767) * 2, y = (P[i * 3 + 1] / 32767) * 2, z = (P[i * 3 + 2] / 32767) * 2;
    const sum = V(), normal = V();
    for (let k = 0; k < 4; k++) {
      const w = BW[i * 4 + k] / 255;
      if (!w) continue;
      const m = bones[BI[i * 4 + k]];
      sum.add(m.transformPoint(p.set(x, y, z), q).mulScalar(w));
      normal.add(m.transformVector(p.set(N[i * 4] / 127, N[i * 4 + 1] / 127, N[i * 4 + 2] / 127), r).mulScalar(w));
    }
    normal.normalize();
    pos.push(sum.x, sum.y, sum.z);
    nor.push(normal.x, normal.y, normal.z);
    const shade = 0.4 + (0.6 * C[i * 4 + 3]) / 255;
    let c = [0, 1, 2].map((k) => linear(C[i * 4 + k]));
    // jersey chest stripes, placed on the unposed body
    const jersey = N[i * 4 + 3] / 40 < 0.4 && Math.abs(x) < 0.235 && y > 0.94, s = y + 0.1 * Math.abs(x);
    if (jersey && s > 1.124 && s < 1.162) c = [0.88, 0.85, 0.8];
    else if (jersey && s > 1.1 && s < 1.114) c = [0.004, 0.46, 0.38];
    col.push(...c.map((v) => v * shade * 255), 255);
  }
  return { mesh: toMesh(pos, nor, col, idx), bones: Object.fromEntries(info.names.map((k, i) => [k, bones[i]])) };
}
