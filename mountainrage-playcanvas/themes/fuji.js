import { base, theme, landmark } from './base.js';

const { tree, rock } = base.obstacles;

// Files in ../assets/, without ".webp". Names ending _n are normal maps.
const textures = {
  snow: 'snow_a', ash: 'f_stone_a', trail: 'f_dirt_a', forest: 'floor_a', meadow: 'meadow_a',
  cliff: 'f_rock_a', snowNormal: 'snow_n', dirtNormal: 'dirt_n', sky: 'f_ridge',
  bark: 'bark_a', bough: 'bough', stone: 'f_stone_a', wood: 'wood_a',
};

export default theme({
  end: 'Lake Kawaguchiko',
  textures,
  sky: '#c3bfcb',
  skyBrightness: 1.5,
  ambient: '#8b93aa',
  sun: { intensity: 1.7 },
  obstacles: {
    tree: {
      size: tree.size,
      layers: [
        { geometry: 'cylinder', colour: '@bark', lift: 0.3, scale: [0.06, 0.65, 0.06] },
        { geometry: 'boughs', colour: '@bough', lift: 0.62, scale: [0.55, 0.8, 0.55] },
      ],
    },
    rock: { size: rock.size, layers: [{ ...rock.layers[0], colour: '@stone' }] },
  },
  log: '@bark',
  bridge: { deck: '@wood' },
  landmarks: [{ parts: landmark.torii, at: [14, 892, 904, 916, 928, 940] }],
});
