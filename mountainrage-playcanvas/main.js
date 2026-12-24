// Wires the pieces together and runs the loop.
import * as pc from 'playcanvas';
import { app } from './kit.js';
import { buildTrack } from './track.js';
import { createRider } from './rider.js';
import { createCamera } from './camera.js';
import { createLighting } from './lighting.js';
import { readInput, setupTouch } from './input.js';
import { drawHud } from './hud.js';
import { finishAt, createRun, respawn, stepRun, autopilot } from './world.js';

const STEP = 1 / 60;
// Physics runs at 60 Hz. Drawing blends the last two steps, so 120 Hz screens get 120 distinct frames.
const SMOOTH = ['x', 'y', 'z', 'yaw', 'flip', 'whip', 'slope', 'comp'];
const query = new URLSearchParams(location.search);
const bot = query.has('bot');
const startAt = Number(query.get('at')) || undefined; // metres down the trail

export function start(theme) {
  const sun = createLighting(theme);
  const camera = createCamera(theme);
  const rider = createRider();
  buildTrack(theme);

  const memory = {};
  let run, steer, wait, note, noteFor, carry = 0;
  let before, beforeSteer;
  const view = {};

  function snapshot() {
    before = { ...run };
    beforeSteer = steer;
  }

  // the state to draw, a fraction t of the way from the previous step to the current one
  function blend(t) {
    Object.assign(view, run);
    for (const k of SMOOTH) {
      const d = run[k] - before[k];
      // a big jump is a respawn or an angle reset, not motion
      if (Math.abs(d) < 3) view[k] = before[k] + d * t;
    }
    return view;
  }

  function restart() {
    run = createRun(startAt);
    steer = wait = noteFor = 0;
    snapshot();
    camera.follow(run, 1);
  }

  function step() {
    snapshot();
    if (run.w >= finishAt) return;
    if (run.mode === 'crash') {
      wait += STEP;
      if (wait > 1.6 && run.lives > 0) (respawn(run), (wait = 0));
      return;
    }
    const input = bot ? autopilot(run, memory, STEP) : readInput();
    steer += (input.steer - steer) * 0.15;
    stepRun(run, STEP, input);
    for (const e of run.ev.splice(0)) {
      if (e.t === 'trick') (note = `${e.name} +${e.pts}`), (noteFor = 1.6);
      if (e.t === 'crash') (note = `Crashed: ${e.cause}`), (noteFor = 1.6);
    }
  }

  restart();
  setupTouch(restart);
  app.keyboard.on('keydown', (e) => e.key === pc.KEY_R && restart());
  app.on('update', (dt) => {
    carry += Math.min(dt, 0.1);
    for (; carry >= STEP; carry -= STEP) step();
    noteFor -= dt;
    const t = carry / STEP, shown = blend(t);
    rider.update(shown, beforeSteer + (steer - beforeSteer) * t);
    camera.follow(shown, 1 - Math.exp(-8 * dt));
    sun.setPosition(camera.eye);
    drawHud(run, theme, noteFor > 0 ? note : '');
  });
  app.start();
  globalThis.game = { get state() { return run; } };
}
