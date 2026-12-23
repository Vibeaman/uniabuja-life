// Traffic for the off-campus streets: cars, taxis, buses, okadas and kekes that keep their lane,
// queue behind each other, stop at the bus stop and wait for people on the road. Pure (no DOM or 3D).
export const VEHICLES = {
  car: { len: 3.6, wide: 1.6, speed: 7.5 }, taxi: { len: 3.6, wide: 1.6, speed: 6.5, stops: true }, bus: { len: 4.6, wide: 1.8, speed: 5.6, stops: true },
  okada: { len: 1.7, wide: 0.7, speed: 5.2 }, keke: { len: 2.2, wide: 1.3, speed: 4, stops: true },
};
const GAP = 1.6, OFF = 24;

// lanes: [{ z, dir: 1 | -1, kinds: [...], stop?: x, slow?: speed multiplier }]
export function makeTraffic(lanes, width, rnd = Math.random) {
  const end = width / 2 + OFF, span = end * 2;
  const cars = lanes.flatMap((lane, li) => lane.kinds.map((kind, i) => ({
    ...VEHICLES[kind], kind, lane: li, z: lane.z, dir: lane.dir, x: -lane.dir * end + lane.dir * (i + 0.5) * span / lane.kinds.length,
    top: VEHICLES[kind].speed * (lane.slow || 1) * (0.85 + rnd() * 0.3), v: 0, hold: 0, called: false, waited: 0, honk: false,
  })));
  // Distance from the front bumper to something at x in front of this vehicle (Infinity when it is behind).
  const ahead = (c, x, half = 0) => { const d = (x - c.x) * c.dir - c.len / 2 - half; return d > -half - 0.3 && (x - c.x) * c.dir > 0 ? d : Infinity; };
  return {
    cars,
    update(dt, person = null) {
      for (const c of cars) {
        const lane = lanes[c.lane]; let room = Infinity, forPerson = false;
        for (const o of cars) if (o !== c && o.lane === c.lane) room = Math.min(room, ahead(c, o.x, o.len / 2));
        if (person && Math.abs(person.z - c.z) < c.wide / 2 + 0.45) { const d = ahead(c, person.x, 0.3); if (d < room) { room = d; forPerson = d < 5; } }
        // Taxis, buses and kekes pull up at the stop now and then to pick people.
        if (c.stops && lane.stop !== undefined && !c.called) {
          const d = (lane.stop - c.x) * c.dir;
          if (d <= 0.2 && d > -1.5) { c.called = true; if (rnd() < 0.6) c.hold = 2.5 + rnd() * 2.5; }
        }
        c.hold = Math.max(0, c.hold - dt);
        const want = c.hold > 0 ? 0 : Math.min(c.top, Math.max(0, (room - GAP) * 1.8));
        c.v += Math.max(-26 * dt, Math.min(4 * dt, want - c.v));
        // Never drive into whatever is ahead, even after a slow frame.
        const step = Math.min(Math.max(0, c.v * dt), Math.max(0, room - 0.5));
        c.x += step * c.dir;
        c.waited = forPerson && c.v < 0.4 ? c.waited + dt : 0;
        c.honk = c.waited > 1.2 && c.waited - dt <= 1.2;
        if (c.x * c.dir > end) {
          const start = -c.dir * end;
          if (cars.every((o) => o === c || o.lane !== c.lane || Math.abs(o.x - start) > 7)) Object.assign(c, { x: start, called: false, v: c.top, hold: 0 });
          else c.x = c.dir * end;
        }
      }
    },
    // The vehicle standing in the way of someone stepping to (x, z), if any.
    at: (x, z, pad = 0.25) => cars.find((c) => Math.abs(x - c.x) < c.len / 2 + pad && Math.abs(z - c.z) < c.wide / 2 + pad) || null,
  };
}

// People walking up and down: where someone is at time t, turning round at each end.
export function strollAt(s, t) {
  const L = s.x2 - s.x1, u = (((s.at + t * s.speed) % (2 * L)) + 2 * L) % (2 * L);
  return u < L ? { x: s.x1 + u, dir: 1 } : { x: s.x2 - (u - L), dir: -1 };
}
