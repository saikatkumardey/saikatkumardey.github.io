// Small reusable pieces: materials, shapes, groups and instanced scatter.
import * as pc from 'playcanvas';

export const app = new pc.Application(document.getElementById('c'), {
  keyboard: new pc.Keyboard(window),
});
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
app.setCanvasResolution(pc.RESOLUTION_AUTO);
addEventListener('resize', () => app.resizeCanvas());

const cache = new Map();
export const rgb = (hex) => new pc.Color().fromString(hex);
export function mat(hex, extra) {
  const key = hex + JSON.stringify(extra || {});
  if (!cache.has(key)) {
    const m = new pc.StandardMaterial();
    m.diffuse = rgb(hex);
    m.gloss = 0.15;
    Object.assign(m, extra);
    m.update();
    cache.set(key, m);
  }
  return cache.get(key);
}

export function group(parent = app.root, pos = [0, 0, 0]) {
  const e = new pc.Entity();
  e.setLocalPosition(...pos);
  parent.addChild(e);
  return e;
}

export function shape(parent, type, hex, pos, scale, rot = [0, 0, 0]) {
  const e = group(parent, pos);
  e.addComponent('render', { type, material: mat(hex) });
  e.setLocalScale(...scale);
  e.setLocalEulerAngles(...rot);
  return e;
}

// parts: [[shape, colour, position, size, rotation]], see prefabs.js
export function spawn(parent, parts) {
  for (const part of parts) shape(parent, ...part);
  return parent;
}

export function meshEntity(mesh, material) {
  const e = group();
  e.addComponent('render', {
    meshInstances: [new pc.MeshInstance(mesh, material)],
  });
  return e;
}

// Draw one geometry many times. items: {pos:[x,y,z], yaw, scale:[x,y,z]}
export function scatter(geometry, hex, items) {
  if (!items.length) return;
  const device = app.graphicsDevice;
  const data = new Float32Array(items.length * 16);
  const m = new pc.Mat4(), p = new pc.Vec3(), q = new pc.Quat(), s = new pc.Vec3();
  items.forEach((it, i) => {
    m.setTRS(p.set(...it.pos), q.setFromEulerAngles(0, it.yaw || 0, 0), s.set(...it.scale));
    data.set(m.data, i * 16);
  });
  const vb = new pc.VertexBuffer(device, pc.VertexFormat.getDefaultInstancingFormat(device), items.length, { data });
  const e = meshEntity(pc.Mesh.fromGeometry(device, geometry), mat(hex));
  e.render.meshInstances[0].setInstancing(vb);
}

export function textPanel(lines, bg, fg) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold 54px system-ui, sans-serif';
  lines.forEach((t, i) => g.fillText(t, 256, 128 + (i - (lines.length - 1) / 2) * 70, 490));
  const tex = new pc.Texture(app.graphicsDevice, { mipmaps: true });
  tex.setSource(c);
  const m = new pc.StandardMaterial();
  m.diffuseMap = tex;
  m.update();
  return m;
}
