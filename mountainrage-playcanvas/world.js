// The only file that talks to the simulation. Everything else uses these readable names.
// The mountain is picked once, when the page loads: ?m=fuji
import * as sim from './sim.js';

export const level = sim.hi;
export const finishAt = sim.ys;
export const cameraView = sim.Ls.camera.views[sim.Ls.camera.start];

export const heightAt = (x, z, from) => sim.Lt(x, z, from);
export const toWorld = (w, d) => sim.ut(w, d); // [x, z]
export const centreX = (w) => sim.Fi(w);
export const headingDeg = (w) => (-sim.Zt(w) * 180) / Math.PI;

export function surfaceAt(x, z) {
  const y = sim.Lt(x, z);
  return { y, trail: sim.Nn.trail, ...sim.ti(sim.Nn.w) };
}

export const obstacles = () => [...sim.As.flat(), ...(sim.As.far || []).flat()];
export const logs = sim.Ds;
export const gaps = sim.Cn;
export const zoneName = (w) => sim.di.reduce((name, z) => (w >= z[0] ? z[1] : name), sim.di[0][1]);

export function createRun(at = 4) {
  const state = sim.og(6);
  sim.Z0(state, at);
  return state;
}
export const respawn = (state) => sim.Z0(state);
export const stepRun = (state, dt, input) => sim.Eh(state, dt, input);
export const autopilot = (state, memory, dt) => sim.j0(state, memory, dt);
