// Kekes cruising the campus roads. Stand by a road and flag one down: if it has a free seat it
// pulls over beside you, if it is full the driver waves you off and drives past.
import { makeKeke, makeLabel, roadRoute, keepRight, nearestRoad } from './world.js';
import { makeCharacter, poseSit } from './character.js';

export const KEKE_SEATS = 3;          // the back bench of a keke napep
export const HAIL_RANGE = 45;         // a keke this close sees you wave
export const CURB_RANGE = 7;          // how near a road you must stand to flag one
export const WAIT_SECS = 30;          // how long a driver waits for you to choose
const SPEED = 8, SEATS = [[-0.36, -0.46], [0, -0.46], [0.36, -0.46]];
const SHIRTS = ['#1d4ed8', '#b91c1c', '#7c3aed', '#0f766e', '#ea580c', '#334155'];

// Which keke answers a wave. Kekes that just refused you are skipped so the next one can come.
// Returns { keke, full } or null when nothing is running.
export function pickHail(kekes, p, now) {
  const free = kekes.filter((k) => k.state === 'drive' && !(k.refusedAt > now - 10));
  const dist = (k) => Math.hypot(k.pos.x - p.x, k.pos.z - p.z);
  const near = free.filter((k) => dist(k) <= HAIL_RANGE).sort((a, b) => dist(a) - dist(b))[0];
  if (near) return { keke: near, full: near.passengers >= KEKE_SEATS };
  // Nothing close: the nearest keke with a seat drives over. If every keke is packed, the nearest
  // one still comes past, and the driver waves you off.
  const any = free.filter((k) => k.passengers < KEKE_SEATS).sort((a, b) => dist(a) - dist(b))[0]
    || free.sort((a, b) => dist(a) - dist(b))[0];
  return any ? { keke: any, full: any.passengers >= KEKE_SEATS, far: true } : null;
}

export function createStreetKekes(scene, stops, { count = 3, rand = Math.random } = {}) {
  const kekes = [];
  const randomStop = (k) => stops[Math.floor(rand() * stops.length)];
  function setPassengers(k, n) {
    k.passengers = Math.max(0, Math.min(KEKE_SEATS, n));
    k.riders.forEach((r, i) => { r.visible = i < k.passengers; });
  }
  function driveTo(k, target, then = 'drive') {
    const road = roadRoute(k.pos, target);
    k.route = road && road.length > 1 ? keepRight(road) : [{ ...target }];
    k.state = then; k.wait = 0;
  }
  function wander(k) {
    // A new trip: people get down, others get on. About one keke in three is packed.
    setPassengers(k, rand() < 0.35 ? KEKE_SEATS : Math.floor(rand() * KEKE_SEATS));
    driveTo(k, randomStop(k).doorPoint);
  }
  for (let i = 0; i < count; i++) {
    const mesh = makeKeke();
    mesh.add(Object.assign(makeCharacter({ shirt: '#065f46' }), { name: 'driver' }));
    const driver = mesh.getObjectByName('driver');
    driver.scale.setScalar(0.72); driver.position.set(0, 0.79 + poseSit(driver) * 0.72, 0.44);
    const riders = SEATS.map(([x, z], j) => {
      const r = makeCharacter({ shirt: SHIRTS[(i * 3 + j) % SHIRTS.length] });
      r.scale.setScalar(0.72); r.position.set(x, 0.79 + poseSit(r) * 0.72, z);
      mesh.add(r); return r;
    });
    const shout = makeLabel('🙅🏾 E don full o!', { size: 40, scale: 0.5, bg: 'rgba(185,28,28,0.92)' });
    shout.position.y = 2.9; shout.visible = false; mesh.add(shout);
    const start = stops[(i * 7) % stops.length].doorPoint, road = nearestRoad(start.x, start.z);
    const k = { id: i, mesh, riders, shout, shoutT: 0, pos: mesh.position, route: [], state: 'drive', wait: 0, passengers: 0, refusedAt: -1e9 };
    mesh.position.set(road.x, 0, road.z);
    mesh.userData.streetKeke = k;
    scene.add(mesh); kekes.push(k);
    wander(k);
  }

  let clock = 0;
  function refuse(k) { k.refusedAt = clock; k.shout.visible = true; k.shoutT = 3.5; }
  function step(k, dt) {
    const t = k.route[0]; if (!t) return true;
    const dx = t.x - k.pos.x, dz = t.z - k.pos.z, d = Math.hypot(dx, dz), s = Math.min(d, dt * SPEED);
    if (d > 0.01) {
      const want = Math.atan2(dx, dz); let a = want - k.mesh.rotation.y;
      a = Math.atan2(Math.sin(a), Math.cos(a));
      k.mesh.rotation.y += a * (1 - 0.78 ** (60 * dt));
      k.pos.x += (dx / d) * s; k.pos.z += (dz / d) * s;
    }
    if (s >= d) k.route.shift();
    return !k.route.length;
  }

  return {
    kekes,
    // running: kekes are out (06:30–21:00). Returns a keke that has just pulled over for you, if any.
    // Returns { arrived, refused }: a keke that pulled over for you, or a full one that came past.
    update(dt, running) {
      clock += dt;
      let arrived = null, refused = null;
      for (const k of kekes) {
        if (k.shoutT > 0 && (k.shoutT -= dt) <= 0) k.shout.visible = false;
        if (k.state === 'gone') { k.mesh.visible = false; continue; }
        k.mesh.visible = running || k.state !== 'drive';
        if (!k.mesh.visible) continue;
        k.mesh.position.y = Math.sin(clock * 18 + k.id) * 0.015;
        if (k.state === 'waiting') { if ((k.wait -= dt) <= 0) { k.state = 'drive'; wander(k); k.leftYou = true; } continue; }
        if (k.wait > 0) { k.wait -= dt; continue; }
        if (step(k, dt)) {
          if (k.state === 'called') { k.state = 'waiting'; k.wait = WAIT_SECS; arrived = k; }
          else if (k.state === 'passing') { refuse(k); refused = k; driveTo(k, randomStop(k).doorPoint); }
          else { k.wait = 2 + rand() * 4; wander(k); }
        }
      }
      return { arrived, refused };
    },
    // Wave from where you stand. { status: 'coming' | 'full' | 'none', keke }
    hail(p) {
      const pick = pickHail(kekes, p, clock);
      if (!pick) return { status: 'none' };
      const { keke: k, full, far } = pick;
      if (full && !far) { refuse(k); return { status: 'full', keke: k }; }
      // Pull over in the lane on your side of the road, just beside you.
      const curb = nearestRoad(p.x, p.z), back = roadRoute(k.pos, curb);
      const lane = back && back.length > 1 ? keepRight(back) : null;
      driveTo(k, curb, full ? 'passing' : 'called');
      if (lane) { const end = lane.at(-1); k.route = [...lane.slice(0, -1), { x: end.x, z: end.z }]; }
      return { status: full ? 'passing' : 'coming', keke: k, metres: Math.hypot(k.pos.x - p.x, k.pos.z - p.z) };
    },
    // The waiting keke drives off (you walked away or said no).
    dismiss(k) { if (k && ['waiting', 'called', 'passing'].includes(k.state)) { k.state = 'drive'; wander(k); } },
    // You climbed in: the player's own ride takes over until you get down.
    board(k) { k.state = 'gone'; k.mesh.visible = false; },
    // You got down at `p`: the keke is right there and drives on.
    release(k, p) {
      const r = nearestRoad(p.x, p.z);
      k.pos.set(r.x, 0, r.z); k.state = 'drive'; k.wait = 1.5; wander(k);
    },
    waiting: () => kekes.find((k) => k.state === 'waiting' || k.state === 'called' || k.state === 'passing') || null,
  };
}
