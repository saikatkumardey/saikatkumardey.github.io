import { shape, spawn, textPanel } from '../kit.js';
import { level } from '../world.js';
import { signPost } from '../prefabs.js';
import { prop } from './place.js';

export function signs({ signs: styles }) {
  for (const [w, d, style, ...lines] of level.signs) {
    const g = spawn(prop(w, d), signPost);
    const board = shape(g, 'box', '#ffffff', [0, 1.75, 0], [2.4, 1.2, 0.08]);
    board.render.meshInstances[0].material = textPanel(lines, ...(styles[style] || styles.y));
  }
}
