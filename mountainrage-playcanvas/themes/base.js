// Default config for a mountain. A theme overrides only what differs.
import { torii, flags } from '../prefabs.js';

export const base = {
  end: 'the finish',
  sky: '#b9c3d4',
  ambient: '#8d97ad',
  sun: { color: '#fff0dc', intensity: 1.3, angle: [45, 35, 0] },
  fog: { start: 70, end: 320 },
  ground: {
    base: '#5b463d', forest: '#3d4a2c', meadow: '#8f8a45',
    rock: '#6f6a68', snow: '#e9edf3', trail: '#6b4a35',
  },
  // How each obstacle type from the simulation is drawn. "size" scales with the obstacle.
  obstacles: {
    tree: {
      size: (o) => Math.max(5, o.h > 3 ? o.h : o.r * 14),
      layers: [
        { geometry: 'cylinder', colour: '#4a3426', lift: 0.2, scale: [0.07, 0.45, 0.07] },
        { geometry: 'cone', colour: '#27432c', lift: 0.45, scale: [0.42, 0.55, 0.42] },
        { geometry: 'cone', colour: '#27432c', lift: 0.72, scale: [0.3, 0.5, 0.3] },
      ],
    },
    rock: {
      size: (o) => o.r,
      layers: [{ geometry: 'rock', colour: '#4d3a33', lift: 0.3, scale: [2.3, 1.5, 1.9] }],
    },
  },
  log: '#6e4a2c',
  bridge: { deck: '#8a5a34', rail: '#c0281c' },
  signs: { y: ['#f2c230', '#1c1c1c'], g: ['#1f6b46', '#ffffff'], s: ['#8b8b88', '#111111'] },
  landmarks: [], // { parts, at: [distances down the trail] }
};

export const landmark = { torii, flags };

// Objects merge key by key. Arrays and values replace.
const merge = (a, b) =>
  Object.fromEntries(
    Object.keys({ ...a, ...b }).map((k) => {
      const v = b[k];
      return [k, v === undefined ? a[k] : v?.constructor === Object && a[k] ? merge(a[k], v) : v];
    }),
  );
export const theme = (overrides) => merge(base, overrides);
