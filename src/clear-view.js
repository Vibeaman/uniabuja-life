// Keeps buildings from standing between the camera and your character.
const HOLLOW = new Set(['gate', 'shed', 'field', 'square']);
export const viewBlocks = locations => locations.filter(L => !HOLLOW.has(L.kind))
  .map(L => ({ minX: L.x - L.w / 2 - .4, maxX: L.x + L.w / 2 + .4, minZ: L.z - L.d / 2 - .4, maxZ: L.z + L.d / 2 + .4, h: L.h + 2 }));

// Is a roof or wall on the line from the character to a camera at this angle?
export function blockedAt(p, yaw, pitch, dist, blocks) {
  const c = Math.cos(pitch) * dist, dx = Math.sin(yaw) * c, dz = Math.cos(yaw) * c, dy = Math.sin(pitch) * dist;
  for (let i = 1; i <= 24; i++) {
    const t = i / 24, x = p.x + dx * t, z = p.z + dz * t, y = 1.7 + dy * t;
    if (blocks.some(b => y < b.h && x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ)) return true;
  }
  return false;
}
// The nearest angle with a clear view (with a little room to spare), or the same one if none is.
export function clearYaw(p, yaw, pitch, dist, blocks) {
  const free = a => [-.16, 0, .16].every(d => !blockedAt(p, a + d, pitch, dist, blocks));
  if (!blockedAt(p, yaw, pitch, dist, blocks)) return yaw;
  for (let step = .15; step <= Math.PI + .01; step += .15) for (const s of [1, -1]) if (free(yaw + s * step)) return yaw + s * step;
  return yaw;
}
