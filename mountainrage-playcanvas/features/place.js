// Put things on the mountain by trail distance (w) and offset from centre (d).
import { app, group } from '../kit.js';
import { toWorld, heightAt, headingDeg } from '../world.js';

export function prop(w, d, lift = 0, from) {
  const [x, z] = toWorld(w, d);
  const e = group(app.root, [x, heightAt(x, z, from) + lift, z]);
  e.setLocalEulerAngles(0, headingDeg(w), 0);
  return e;
}
