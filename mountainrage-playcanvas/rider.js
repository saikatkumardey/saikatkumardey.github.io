// Bike and rider from the original meshes, moved as one by the simulation state.
import * as pc from 'playcanvas';
import { app, group, mat, meshEntity, spawn } from './kit.js';
import { gear, rider, reach } from './model.js';
import { bikeExtras, stance, wheels } from './prefabs.js';

function add(parent, mesh, material, pos = [0, 0, 0]) {
  const e = meshEntity(mesh, material);
  parent.addChild(e);
  e.setLocalPosition(...pos);
  return e;
}

function joints() {
  const j = Object.fromEntries(Object.entries(stance).map(([k, v]) => [k, new pc.Vec3(...v)]));
  for (const [s, x] of [['L', -1], ['R', 1]]) {
    j[`kn${s}`] = reach(j[`h${s}`], j[`ft${s}`], 0.43, 0.43, new pc.Vec3(x * 0.15, 0, -1));
    j[`el${s}`] = reach(j[`sh${s}`], j[`ha${s}`], 0.3, 0.27, new pc.Vec3(x, -0.3, 0.4));
  }
  return j;
}

function numberPlate() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#e1d9cc';
  g.font = 'italic 900 110px "Arial Narrow", Impact, sans-serif';
  g.textAlign = 'center';
  g.fillText('27', 62, 102);
  const tex = new pc.Texture(app.graphicsDevice);
  tex.setSource(c);
  const m = new pc.StandardMaterial();
  Object.assign(m, { diffuseMap: tex, opacityMap: tex, opacityMapChannel: 'a', alphaTest: 0.5 });
  m.update();
  return m;
}

export function createRider() {
  const root = group(app.root), body = group(root, [0, 0.55, 0]);
  const bike = group(body, [0, -0.55, 0]), man = group(bike);
  const paint = mat('#ffffff', { diffuseVertexColor: true, gloss: 0.3 });

  for (const name of ['frame', 'rear']) add(bike, gear(name), paint);
  const tyre = pc.Mesh.fromGeometry(app.graphicsDevice, new pc.TorusGeometry({ ringRadius: 0.335, tubeRadius: 0.037, segments: 32, sides: 8 }));
  for (const pos of wheels) add(bike, tyre, mat('#141414'), pos).setLocalEulerAngles(0, 0, 90);
  spawn(bike, bikeExtras);

  const j = joints(), { mesh, bones } = rider(j);
  add(man, mesh, paint);
  for (const [s, mirror] of [['L', true], ['R', false]]) {
    add(man, gear('shoe', mirror), paint, j[`ft${s}`].toArray());
    // white cuff and red back on the gloves
    add(man, gear('glove', mirror, (y, z) => (z > 0.052 ? [0.86, 0.83, 0.78] : y > 0.03 && z > 0.012 ? [0.8, 0.01, 0.11] : null)),
      paint, j[`ha${s}`].toArray());
  }
  for (const name of ['helmet', 'goggles', 'lens']) add(man, gear(name), paint, j.head.toArray());

  const number = add(man, pc.Mesh.fromGeometry(app.graphicsDevice, new pc.PlaneGeometry({ halfExtents: new pc.Vec2(0.11, 0.1) })), numberPlate());
  const back = bones.chest.clone().mul(new pc.Mat4().setTRS(new pc.Vec3(0, 1.27, 0.135), new pc.Quat().setFromEulerAngles(90, 0, 0), pc.Vec3.ONE));
  number.setLocalPosition(back.getTranslation());
  number.setLocalRotation(new pc.Quat().setFromMat4(back));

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
      man.setLocalPosition(0, -s.comp * 0.12, 0);
    },
  };
}
