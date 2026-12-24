// Every object shape, as data. A part is [shape, colour, position, size, rotation].
// Build one with spawn(parent, parts) from kit.js.
const RED = '#d63a22';
const FLAG = ['#2c6fd1', '#ffffff', '#d13b2c', '#2f9e53', '#f2c230'];

export const torii = [
  ['cylinder', RED, [-3.6, 2.6, 0], [0.42, 5.8, 0.42]],
  ['cylinder', RED, [3.6, 2.6, 0], [0.42, 5.8, 0.42]],
  ['box', RED, [0, 4.3, 0], [8.4, 0.32, 0.26]],
  ['box', RED, [0, 5.35, 0], [9.2, 0.42, 0.5]],
  ['box', '#1c1c1c', [0, 5.68, 0], [9.8, 0.24, 0.6]],
];

export const flags = [
  ['box', '#5a4636', [-4, 2.2, 0], [0.14, 4.4, 0.14]],
  ['box', '#5a4636', [4, 2.2, 0], [0.14, 4.4, 0.14]],
  ...Array.from({ length: 15 }, (_, i) => ['box', FLAG[i % 5], [-3.7 + i * 0.53, 4, 0], [0.4, 0.45, 0.04]]),
];

export const signPost = [['box', '#3a2c22', [0, 0.6, 0], [0.14, 1.2, 0.14]]];

export const bridgeSlice = (half, deck, rail) => [
  ['box', deck, [0, 0, 0], [half * 2, 0.16, 0.62]],
  ...[-half, half].flatMap((x) => [
    ['box', rail, [x, 0.55, 0], [0.12, 1.1, 0.12]],
    ['box', rail, [x, 1.1, 0], [0.09, 0.09, 0.75]],
  ]),
];

// Parts of the bike that have no mesh of their own.
export const wheels = [[0, 0.372, -0.66], [0, 0.372, 0.45]];

export const bikeExtras = [
  ['cylinder', '#1a1a1a', [-0.06, 0.62, -0.58], [0.04, 0.56, 0.04], [25, 0, 0]],
  ['cylinder', '#1a1a1a', [0.06, 0.62, -0.58], [0.04, 0.56, 0.04], [25, 0, 0]],
  ['cylinder', '#141414', [0, 0.97, -0.46], [0.032, 0.68, 0.032], [0, 0, 90]],
];

// Where the rider's joints go. Knees and elbows are worked out from these.
export const stance = {
  hip: [0, 1.0, 0.22], waist: [0, 1.11, 0.1], neck: [0, 1.29, -0.19], head: [0, 1.43, -0.27],
  hL: [-0.095, 0.98, 0.22], hR: [0.095, 0.98, 0.22],
  ftL: [-0.15, 0.47, 0.09], ftR: [0.15, 0.47, 0.01],
  shL: [-0.185, 1.25, -0.14], shR: [0.185, 1.25, -0.14],
  haL: [-0.3, 1.0, -0.45], haR: [0.3, 1.0, -0.45],
};
