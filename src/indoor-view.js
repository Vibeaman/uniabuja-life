import { WALL, wallPieces } from './interior-plans.js';
import { generatorOn, homePower, hasGear } from './upkeep.js';

// wallPieces already contains the perimeter, including the solid upper floors.
// Keep the actual entrance open to the sightline just like the interior doorways.
export function cameraWalls(plan, innerHeight, outerHeight) {
  const pad = WALL / 2 + .12;
  return plan.floors.map((floor, i) => wallPieces(floor, i ? null : plan.entrance)
    .filter(p => !p.door)
    .map(p => ({
      x1: Math.min(p.x1,p.x2) - pad, x2: Math.max(p.x1,p.x2) + pad,
      z1: Math.min(p.z1,p.z2) - pad, z2: Math.max(p.z1,p.z2) + pad,
      height: p.h || (p.outer ? outerHeight : innerHeight),
    })));
}

// Raise the sightline over nearby walls instead of zooming into the student.
// Intersect the horizontal camera ray with each wall's footprint. Keep the
// requested orbit radius, even during a drag or a change of floor.
export function clearPitch(walls, x, z, yaw, pitch, distance) {
  const dx = -Math.sin(yaw) || 1e-9, dz = -Math.cos(yaw) || 1e-9;
  const limit = distance * Math.cos(pitch);
  for (const wall of walls) {
    const a = (wall.x1-x)/dx, b = (wall.x2-x)/dx;
    const c = (wall.z1-z)/dz, d = (wall.z2-z)/dz;
    const start = Math.max(0, Math.min(a,b), Math.min(c,d));
    const end = Math.min(limit, Math.max(a,b), Math.max(c,d));
    if (start > end) continue;
    // Clear the wall from waist height, leaving room for the camera near plane.
    pitch = Math.max(pitch, Math.atan2(wall.height + .12 - .68, Math.max(.05,start)));
  }
  return pitch;
}

export function indoorPower(state, grid, home) {
  const mains = home ? homePower(state,grid) : grid;
  const generator = !mains && home && generatorOn(state);
  const power = mains || generator;
  const lamp = !power && home && hasGear(state,'lamp') && state.lampCharge > 0;
  return { minutes: state.minutes, power, generator, lamp };
}

// Return the pitch for the next frame. Lift immediately for clearance and
// ease back to the chosen angle when the player walks out into open space.
export function positionFollowCamera(camera, target, walls, yaw, pitch, distance, previous, dt) {
  const required = clearPitch(walls, target.x, target.z, yaw, pitch, distance);
  const angle = Math.max(required, previous - dt * 1.65);
  const horizontal = Math.cos(angle) * distance;
  camera.position.set(
    target.x - Math.sin(yaw) * horizontal,
    target.y + Math.sin(angle) * distance,
    target.z - Math.cos(yaw) * horizontal,
  );
  camera.lookAt(target);
  return angle;
}
