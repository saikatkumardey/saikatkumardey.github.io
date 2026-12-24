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

  function restart() {
    run = createRun(startAt);
    steer = wait = noteFor = 0;
    camera.follow(run, 1);
  }

  function step() {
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
    rider.update(run, steer);
    camera.follow(run, 1 - Math.exp(-8 * dt));
    sun.setPosition(camera.eye);
    drawHud(run, theme, noteFor > 0 ? note : '');
  });
  app.start();
  globalThis.game = { get state() { return run; } };
}
