// A painted sky dome that stays centred on the camera.
import * as pc from 'playcanvas';
import { app, meshEntity, texture } from '../kit.js';

// skyMap: repeat = copies around, horizon = image height (0 bottom, 1 top) at eye level,
// span = degrees covered by the image height.
// Below the image, bounce inside its lowest strip so the cloud sea carries on.
const imageHeight = (v) => (v >= 0.005 ? Math.min(v, 0.995) : 0.005 + Math.abs(((-v + 0.15) % 0.3) - 0.15));

export function sky({ textures, skyBrightness = 1, skyMap = { repeat: 1, horizon: 0.25, span: 34 } }) {
  if (!textures?.sky) return;
  const pos = [], uv = [], idx = [], COLS = 48, ROWS = 44, R = 350;
  for (let r = 0; r <= ROWS; r++)
    for (let k = 0; k <= COLS; k++) {
      const deg = -20 + (r / ROWS) * 110, up = (deg * Math.PI) / 180, around = (k / COLS) * Math.PI * 2;
      pos.push(R * Math.cos(up) * Math.sin(around), R * Math.sin(up), R * Math.cos(up) * Math.cos(around));
      uv.push((k / COLS) * skyMap.repeat, 1 - imageHeight(skyMap.horizon + deg / skyMap.span));
    }
  for (let r = 0; r < ROWS; r++)
    for (let k = 0; k < COLS; k++) {
      const a = r * (COLS + 1) + k, b = a + COLS + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const mesh = new pc.Mesh(app.graphicsDevice);
  mesh.setPositions(pos);
  mesh.setUvs(0, uv);
  mesh.setIndices(idx);
  mesh.update();

  const m = new pc.StandardMaterial();
  m.diffuse = new pc.Color(0, 0, 0);
  m.emissive = new pc.Color(1, 1, 1);
  m.emissiveMap = texture('sky');
  m.emissiveIntensity = skyBrightness;
  Object.assign(m, { useLighting: false, useFog: false, cull: pc.CULLFACE_NONE, depthWrite: false });
  m.update();
  const dome = meshEntity(mesh, m);
  dome.render.castShadows = false;
  const camera = app.root.findComponent('camera').entity;
  app.on('update', () => dome.setPosition(camera.getPosition()));
}
