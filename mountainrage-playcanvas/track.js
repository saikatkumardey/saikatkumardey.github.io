// A mountain is a list of features drawn with one theme. Add or remove features here.
import { terrain } from './features/terrain.js';
import { bridges } from './features/bridges.js';
import { hazards } from './features/obstacles.js';
import { signs } from './features/signs.js';
import { landmarks } from './features/landmarks.js';
import { sky } from './features/sky.js';

const FEATURES = [sky, terrain, bridges, hazards, signs, landmarks];

export const buildTrack = (theme) => FEATURES.forEach((feature) => feature(theme));
