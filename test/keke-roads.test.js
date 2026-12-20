import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCATIONS, roadRoute, keepRight, nearestRoad, ROAD_HALF } from '../src/world.js';

const spot = (id) => { const L = LOCATIONS.find((l) => l.id === id); const [dx, dz] = L.door; return { x: L.x + dx * (L.w / 2 + 2.5), z: L.z + dz * (L.d / 2 + 2.5) }; };

test('the campus keke stays on the roads between every pair of places', () => {
  const ids = LOCATIONS.filter((l) => l.id !== 'outside-park').map((l) => l.id);
  for (const a of ids) for (const b of ids) {
    if (a === b) continue;
    const r = keepRight(roadRoute(spot(a), spot(b)));
    assert.ok(r && r.length >= 1, `${a} -> ${b}`);
    for (let i = 1; i < r.length; i++) for (let t = 0; t <= 1; t += 0.1) {
      const x = r[i - 1].x + (r[i].x - r[i - 1].x) * t, z = r[i - 1].z + (r[i].z - r[i - 1].z) * t;
      assert.ok(nearestRoad(x, z).dist < ROAD_HALF - 0.5, `${a} -> ${b} leaves the road at ${x.toFixed(1)},${z.toFixed(1)}`);
    }
  }
});
