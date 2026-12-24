# Mountain Rage, PlayCanvas port

Run: `python3 -m http.server` in this folder, then open `http://localhost:8000/?m=fuji`.
Touch screens get on-screen buttons. Keys: A/D steer, W pedal, S brake, Space jump or flip, R restart. `&bot` rides by itself. `&at=900` starts 900 m down.

## Add a mountain

1. Copy `levels/fuji.js` to `levels/alps.js` and edit the track. Register it in `levels/index.js`.
2. Add `themes/alps.js`. Override only the colours and landmarks that differ.
3. Add `alps` to the list in `index.html`.

## Layout

| File | Job |
|---|---|
| `levels/` | Track data, one file per mountain |
| `themes/` | Look, textures and obstacle styles, one file per mountain |
| `assets/` | Textures copied from the live site |
| `prefabs.js` | Object shapes as data |
| `kit.js` | The reusable library: materials, spawn, scatter, signs |
| `features/` | Terrain, bridges, obstacles, signs, landmarks |
| `track.js` | List of features to build |
| `world.js` | Readable interface to the simulation |
| `sim.js` | Physics and terrain rules, extracted from the V10 build. Names are still minified |
