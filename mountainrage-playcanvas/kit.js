// Small reusable pieces: materials, shapes, groups and instanced scatter.
import * as pc from 'playcanvas';

export const app = new pc.Application(document.getElementById('c'), {
  keyboard: new pc.Keyboard(window),
});
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
app.setCanvasResolution(pc.RESOLUTION_AUTO);
addEventListener('resize', () => app.resizeCanvas());
// phones have very dense screens; drawing every pixel is too slow
app.graphicsDevice.maxPixelRatio = Math.min(devicePixelRatio, 1.5);

// If frames stay slow, draw fewer pixels. It only steps down, so the picture never flickers.
let slow = 0, frames = 0;
app.on('update', (dt) => {
  if (dt > 0.25) return; // tab was hidden or loading
  slow += dt > 1 / 50 ? 1 : 0;
  if (++frames < 90) return;
  const ratio = app.graphicsDevice.maxPixelRatio;
  if (slow > 30 && ratio > 0.75) {
    app.graphicsDevice.maxPixelRatio = Math.max(0.75, ratio - 0.25);
    app.resizeCanvas();
  }
  slow = frames = 0;
});

const cache = new Map();
const textures = {};
const CUTOUT = ['bough']; // textures with see-through parts

export function loadTextures(files = {}) {
  return Promise.all(Object.entries(files).map(([name, file]) => new Promise((done, fail) => {
    const asset = new pc.Asset(name, 'texture', { url: `./assets/${file}.webp` }, { srgb: !file.endsWith('_n') });
    asset.ready(() => {
      textures[name] = asset.resource;
      asset.resource.anisotropy = 8;
      done();
    });
    asset.on('error', fail);
    app.assets.add(asset);
    app.assets.load(asset);
  })));
}
export const texture = (name) => textures[name];
export const rgb = (hex) => new pc.Color().fromString(hex);
// look: a colour ('#aabbcc') or a texture name ('@bark')
export function mat(look, extra) {
  const key = look + JSON.stringify(extra || {});
  if (!cache.has(key)) {
    const m = new pc.StandardMaterial();
    m.gloss = 0.15;
    if (look[0] === '@') {
      const name = look.slice(1);
      m.diffuseMap = textures[name];
      if (CUTOUT.includes(name)) {
        Object.assign(m, { opacityMap: textures[name], opacityMapChannel: 'a', alphaTest: 0.4, cull: pc.CULLFACE_NONE });
      }
    } else m.diffuse = rgb(look);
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
// Items are grouped into stretches of trail, so the graphics card skips the ones out of view.
const STRETCH = 60; // metres

export function scatter(shapeData, look, items) {
  if (!items.length) return;
  const device = app.graphicsDevice;
  const mesh = shapeData instanceof pc.Mesh ? shapeData : pc.Mesh.fromGeometry(device, shapeData);
  const stretches = new Map();
  for (const it of items) {
    const key = Math.floor(it.pos[2] / STRETCH);
    if (!stretches.has(key)) stretches.set(key, []);
    stretches.get(key).push(it);
  }
  for (const list of stretches.values()) instances(mesh, mat(look), list);
}

function instances(mesh, material, items) {
  const device = app.graphicsDevice;
  const data = new Float32Array(items.length * 16);
  const m = new pc.Mat4(), p = new pc.Vec3(), q = new pc.Quat(), s = new pc.Vec3();
  const min = new pc.Vec3(Infinity, Infinity, Infinity), max = new pc.Vec3(-Infinity, -Infinity, -Infinity);
  items.forEach((it, i) => {
    m.setTRS(p.set(...it.pos), q.setFromEulerAngles(0, it.yaw || 0, 0), s.set(...it.scale));
    data.set(m.data, i * 16);
    // a box that holds the item at any rotation
    const r = Math.hypot(...it.scale);
    min.set(Math.min(min.x, p.x - r), Math.min(min.y, p.y - r), Math.min(min.z, p.z - r));
    max.set(Math.max(max.x, p.x + r), Math.max(max.y, p.y + r), Math.max(max.z, p.z + r));
  });
  const vb = new pc.VertexBuffer(device, pc.VertexFormat.getDefaultInstancingFormat(device), items.length, { data });
  const instance = meshEntity(mesh, material).render.meshInstances[0];
  instance.setInstancing(vb, true);
  const box = new pc.BoundingBox();
  box.setMinMax(min, max);
  instance.setCustomAabb(box);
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
