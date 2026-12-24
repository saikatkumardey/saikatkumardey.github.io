import * as pc from 'playcanvas';
import { app, rgb } from './kit.js';

export function createLighting({ ambient, sky, fog, sun }) {
  app.scene.ambientLight = rgb(ambient);
  app.scene.fog.type = pc.FOG_LINEAR;
  app.scene.fog.color = rgb(sky);
  app.scene.fog.start = fog.start;
  app.scene.fog.end = fog.end;

  const light = new pc.Entity();
  light.addComponent('light', {
    type: 'directional', color: rgb(sun.color), intensity: sun.intensity, castShadows: true,
    shadowDistance: 60, shadowResolution: matchMedia('(pointer: coarse)').matches ? 1024 : 2048, shadowBias: 0.3, normalOffsetBias: 0.06,
  });
  light.setLocalEulerAngles(...sun.angle);
  app.root.addChild(light);
  return light;
}
