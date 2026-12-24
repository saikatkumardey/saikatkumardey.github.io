// Ground material that blends six textures. Vertex colour carries the weights:
// r = forest, g = meadow, b = snow, a = trail. Rock shows on steep slopes.
import * as pc from 'playcanvas';
import { texture } from '../kit.js';

const albedo = `
uniform sampler2D tBase, tForest, tMeadow, tRock, tSnow, tTrail;
void getAlbedo() {
  vec2 uv = vPositionW.xz * 0.22;
  vec3 c = texture2D(tBase, uv).rgb;
  c = mix(c, texture2D(tForest, uv).rgb, vVertexColor.r);
  c = mix(c, texture2D(tMeadow, uv).rgb, vVertexColor.g);
  float snow = vVertexColor.b;
  float steep = smoothstep(0.2, 0.45, 1.0 - normalize(vNormalW).y);
  c = mix(c, texture2D(tRock, uv * 0.6).rgb, steep * (1.0 - snow * 0.7));
  c = mix(c, texture2D(tSnow, uv * 0.7).rgb, snow);
  // ragged trail edge: the dirt texture nudges where the trail stops
  float ragged = (texture2D(tTrail, uv * 0.3).r - 0.04) * 6.0;
  float trail = smoothstep(0.55, 0.8, vVertexColor.a + ragged * vVertexColor.a * (1.0 - vVertexColor.a));
  c = mix(c, texture2D(tTrail, uv * 1.4).rgb * 1.5, trail * 0.92);
  // large soft patches hide the texture repeat
  c *= 0.9 + 0.2 * texture2D(tBase, uv * 0.09).r * 3.0;
  dAlbedo = c;
}`;

const normal = `
uniform sampler2D tSnowN, tDirtN;
void getNormal() {
  vec2 uv = vPositionW.xz * 0.22;
  vec2 snow = texture2D(tSnowN, uv * 0.7).xy * 2.0 - 1.0;
  vec2 dirt = texture2D(tDirtN, uv * 1.4).xy * 2.0 - 1.0;
  vec2 n = mix(dirt, snow, vVertexColor.b * (1.0 - vVertexColor.a));
  dNormalW = normalize(dVertexNormalW + vec3(n.x, 0.0, -n.y) * 0.55);
}`;

export function splatMaterial() {
  const m = new pc.StandardMaterial();
  m.diffuseVertexColor = true;
  m.gloss = 0.1;
  const chunks = m.getShaderChunks(pc.SHADERLANGUAGE_GLSL);
  chunks.set('diffusePS', albedo);
  chunks.set('normalMapPS', normal);
  m.shaderChunksVersion = '2.8';
  for (const [uniform, name] of Object.entries({
    tBase: 'ash', tForest: 'forest', tMeadow: 'meadow', tRock: 'cliff', tSnow: 'snow', tTrail: 'trail',
    tSnowN: 'snowNormal', tDirtN: 'dirtNormal',
  })) m.setParameter(uniform, texture(name));
  m.update();
  return m;
}
