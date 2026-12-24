// Decorative set pieces listed by the theme.
import { spawn } from '../kit.js';
import { prop } from './place.js';

export function landmarks(theme) {
  for (const { parts, at } of theme.landmarks) for (const w of at) spawn(prop(w, 0), parts);
}
