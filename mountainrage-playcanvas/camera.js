import * as pc from 'playcanvas';
import { app, rgb } from './kit.js';
import { heightAt, cameraView as view } from './world.js';

export function createCamera(theme) {
  const entity = new pc.Entity();
  entity.addComponent('camera', {
    clearColor: rgb(theme.sky), farClip: 400, fov: 62, toneMapping: pc.TONEMAP_NEUTRAL,
  });
  app.root.addChild(entity);
  const eye = new pc.Vec3(), want = new pc.Vec3();

  return {
    eye,
    follow(s, blend) {
      const fx = Math.sin(s.yaw), fz = -Math.cos(s.yaw);
      const bx = s.x - fx * 5.6 * view.back, bz = s.z - fz * 5.6 * view.back;
      // stay above the slope behind the rider
      want.set(bx, Math.max(s.y + 2.2 * view.up, heightAt(bx, bz) + 3.5), bz);
      eye.lerp(eye, want, blend);
      entity.setPosition(eye);
      // on an upright phone, keep the view wide enough to see the trail edges
      const upright = innerHeight > innerWidth;
      entity.camera.horizontalFov = upright;
      entity.camera.fov = upright ? 58 : 62;
      const ax = s.x + fx * view.ahead, az = s.z + fz * view.ahead;
      entity.lookAt(ax, Math.min(s.y + 0.6, heightAt(ax, az) + 1.5) + view.aim, az);
    },
  };
}
