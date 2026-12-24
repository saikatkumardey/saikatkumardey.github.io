import { spawn } from '../kit.js';
import { gaps } from '../world.js';
import { bridgeSlice } from '../prefabs.js';
import { prop } from './place.js';

export function bridges({ bridge }) {
  for (const gap of gaps) {
    const d = gap.bridge ? 0 : 3.1, half = gap.bridge ? 1.3 : 0.95;
    const reach = gap.wid / 2 + 2.4;
    for (let w = gap.w - reach; w < gap.w + reach; w += 0.7)
      // 1e4: take the deck height, not the ravine floor
      spawn(prop(w, d, -0.1, 1e4), bridgeSlice(half, bridge.deck, bridge.rail));
  }
}
