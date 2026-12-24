import { theme, landmark } from './base.js';

export default theme({
  end: 'Yuksom',
  sky: '#9fc0e8',
  ground: { base: '#6a5a48', meadow: '#a89a45', forest: '#33482a' },
  landmarks: [{ parts: landmark.flags, at: [20, 180, 420] }],
});
