// Students whose players have gone. They carry on with an ordinary day where everyone can see them. Nothing
// is sent about where they are: the day is worked out from the username and Lagos time, so every phone
// puts the same student in the same place.
import { timetable } from './campus.js';
import { follow } from './campus-live.js';

export const NEAR = 90, SHOWN = 12;
const LAGOS = 3600000, STROLL = 45, SETTLE = 300, WALK = 2.4, AMBLE = 1.2;
const hash = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
const dice = (seed) => { let r = hash(seed); return () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296); };
const one = (list, k) => list[Math.floor(k * list.length)];

// The day as a list of { at (minute), id (place), how }. how: home, class, in (inside) or out (in front of it).
export function dayPlan({ name, card = {} }, day) {
  const r = dice(name + ':' + day), weekday = ((day + 3) % 7 + 7) % 7, out = [];
  const offCampus = !String(card.home).startsWith('hostel-'), home = offCampus ? 'keke' : card.home;
  const wake = Math.round((weekday > 4 ? 480 : offCampus ? 440 : 385) + r() * 65), bed = Math.round(offCampus ? 1080 + r() * 80 : 1225 + r() * 80);
  const classes = weekday > 4 || !card.dept ? [] : timetable(card.dept)[weekday].map((l) => l.start * 60 - 8);
  const add = (at, id, how) => out.push({ at, id, how });
  add(0, home, 'home');
  let t = wake;
  add(t, one(['cafeteria', 'cafeteria', 'market'], r()), r() < .5 ? 'in' : 'out');
  t += 20 + Math.round(r() * 15);
  while (t < bed) {
    const next = classes.find((c) => c + 35 > t);
    if (next !== undefined && next - t < 12) { add(Math.max(t, next), card.faculty || 'science', 'class'); t = next + 60; continue; }
    const places = t >= 720 && t < 840 ? ['cafeteria', 'market', 'minimart', 'cafeteria'] : t >= 960 && t < 1110 ? ['sports', 'sports', 'sug', 'convocation', 'cue']
      : t >= 1110 ? ['cafeteria', 'market', 'sug', 'cue', home] : ['library', 'sug', 'convocation', 'market', 'ict', 'senate', card.faculty || 'sug'];
    const id = one(places, r()), stay = 22 + Math.round(r() * 38);
    add(t, id, id === home || r() < .72 ? 'out' : 'in');
    t = next === undefined ? t + stay : Math.min(t + stay, next);
  }
  add(Math.max(bed, out.at(-1).at + 12), home, 'home');
  return out;
}

// ground: { door(id) → { x, z } or null, clear(a, b), route(a, b) → points or null, road(p) → standing in traffic }
export function createAway(ground, clock = Date.now) {
  let people = [], tickAt = 0;
  const peers = new Map(), days = new Map();
  const door = (id) => ground.door(id) || ground.door('sug');
  function dayOf(p, day) {
    let d = days.get(p.name);
    if (!d || d.day !== day || d.card !== p.card) days.set(p.name, d = { day, card: p.card, plan: dayPlan(p, day), trips: [] });
    return d;
  }
  // A few open spots in front of a place, off the road and with nothing between them.
  function spots(p, d, i) {
    const b = d.plan[i];
    if (b.spots) return b.spots;
    const o = door(b.id), r = dice(`${p.name}:${d.day}:${i}`), list = [];
    for (let k = 0; k < 24 && list.length < 4; k++) { const a = r() * Math.PI * 2, far = 4 + r() * 6, q = { x: o.x + Math.cos(a) * far, z: o.z + Math.sin(a) * far }; if (ground.clear(o, q) && !ground.road?.(q) && list.every((w) => ground.clear(w, q))) list.push(q); }
    return (b.spots = list);
  }
  const between = (a, b, went) => { const L = Math.hypot(b.x - a.x, b.z - a.z), k = L ? Math.min(1, went / L) : 1; return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, r: Math.atan2(b.x - a.x, b.z - a.z), moving: k < 1 }; };
  // Strolling between those spots. Everyone has arrived well before SETTLE, and waits at the first spot.
  function stroll(p, d, i, s) {
    const list = spots(p, d, i), seed = `${p.name}${d.day}:${i}:`;
    if (!list.length) return { ...door(d.plan[i].id), r: 0 };
    const spot = (k) => (k < 0 ? list[0] : list[hash(seed + k) % list.length]), k = Math.floor((s - SETTLE) / STROLL);
    const a = spot(k - 1), b = spot(k), at = ground.clear(a, b) ? between(a, b, (s - SETTLE - k * STROLL) * AMBLE) : { ...b, r: 0 };
    return at.moving ? at : { ...at, r: (hash(seed + 'r' + Math.max(-1, k)) % 628) / 100 };
  }
  function trip(p, d, i, may) {
    if (d.trips[i] !== undefined) return d.trips[i];
    if (!may()) return undefined;
    const before = d.plan[i - 1], b = d.plan[i];
    const from = before.how === 'out' ? stroll(p, d, i - 1, (b.at - before.at) * 60) : door(before.id), to = b.how === 'out' ? stroll(p, d, i, 0) : door(b.id);
    const path = ground.route(from, to);
    if (!path) return (d.trips[i] = null);
    const points = [{ x: from.x, z: from.z }, ...path];
    let takes = 0;
    for (let k = 1; k < points.length; k++) takes += Math.hypot(points[k].x - points[k - 1].x, points[k].z - points[k - 1].z) / WALK;
    return (d.trips[i] = { points, takes });
  }
  // Where a student is now: { x, z, r } outdoors, { inside, how } in a building, or null while still being worked out.
  function whereIs(p, ms = clock(), may = () => true) {
    const lagos = ms + LAGOS, day = Math.floor(lagos / 86400000), minute = lagos / 60000 - day * 1440, d = dayOf(p, day);
    let i = d.plan.length - 1;
    while (i && d.plan[i].at > minute) i--;
    const b = d.plan[i], t = i ? trip(p, d, i, may) : null, spent = (minute - b.at) * 60;
    if (t === undefined) return null;
    if (t && spent < t.takes) {
      let left = spent * WALK;
      for (let k = 1; k < t.points.length; k++) {
        const L = Math.hypot(t.points[k].x - t.points[k - 1].x, t.points[k].z - t.points[k - 1].z);
        if (left < L) return between(t.points[k - 1], t.points[k], left);
        left -= L;
      }
    }
    return b.how === 'out' ? stroll(p, d, i, spent) : { inside: b.id, how: b.how, stop: i };
  }
  const show = (p, at, t) => {
    let q = peers.get(p.name);
    if (!q) peers.set(p.name, q = { id: 'away:' + p.name, name: p.name, away: true, trail: [] });
    if (q.card !== p.card) { q.card = p.card; q.look = p.card.look || {}; q.worn = (q.worn || 0) + 1; }
    follow(q.trail, { t, x: at.x, z: at.z, r: at.r });
  };
  const only = (shown) => { for (const n of peers.keys()) if (!shown.has(n)) peers.delete(n); };
  return {
    peers, whereIs,
    get people() { return people; },
    set(list) {
      // Keep the same card while nothing changed, so nobody is dressed again for no reason.
      const old = new Map(people.map((p) => [p.name, p]));
      people = list.map((p) => { const o = old.get(p.name); return o && JSON.stringify(o.card) === JSON.stringify(p.card) ? { ...p, card: o.card } : p; });
      for (const n of days.keys()) if (!people.some((p) => p.name === n)) days.delete(n);
    },
    // Outdoors: those near you, five times a second. `skip(name)` leaves out anyone really here, or blocked.
    update(you, skip, now = performance.now()) {
      if (now - tickAt < 200) return;
      tickAt = now;
      let routes = 1; const near = [], ms = clock();
      for (const p of people) {
        if (skip(p.name)) continue;
        const at = whereIs(p, ms, () => routes-- > 0);
        if (!at || at.inside) continue;
        const far = Math.hypot(at.x - you.x, at.z - you.z);
        if (far < NEAR) near.push([far, p, at]);
      }
      near.sort((a, b) => a[0] - b[0]).length = Math.min(near.length, SHOWN);
      only(new Set(near.map(([, p]) => p.name)));
      for (const [, p, at] of near) show(p, at, now);
    },
    // In a building: each stands at one of its open spots. People asleep at home or in class are not shown.
    inside(id, open, skip, now = performance.now()) {
      if (now - tickAt < 200) return;
      tickAt = now;
      let routes = 2; const here = [], ms = clock();
      for (const p of open.length ? people : []) { if (skip(p.name)) continue; const at = whereIs(p, ms, () => routes-- > 0); if (at?.inside === id && at.how === 'in' && here.length < 6) here.push([p, at.stop]); }
      only(new Set(here.map(([p]) => p.name)));
      const used = new Set();
      for (const [p, stop] of here) {
        let k = hash(`${p.name}:${stop}:in`) % open.length, tries = 0;
        while (used.has(k) && tries++ < open.length) k = (k + 1) % open.length;
        used.add(k); show(p, { ...open[k], r: (hash(p.name + stop) % 628) / 100 }, now);
      }
    },
    // Roommates whose players are away, at home before school and in the evening.
    atHome(mates, open, skip, now = performance.now()) {
      if (now - tickAt < 200) return;
      tickAt = now;
      const ms = clock(), hour = ((ms + LAGOS) / 3600000) % 24, here = open.length && hour >= 6 && hour < 23 ? mates.filter((p) => !skip(p.name) && whereIs(p, ms, () => false)?.how === 'home') : [];
      only(new Set(here.map((p) => p.name)));
      const used = new Set();
      for (const p of here) { let k = hash(`${p.name}:${Math.floor(hour)}:home`) % open.length, tries = 0; while (used.has(k) && tries++ < open.length) k = (k + 1) % open.length; used.add(k); show(p, { ...open[k], r: (hash(p.name) % 628) / 100 }, now); }
    },
    clear() { peers.clear(); tickAt = 0; },
  };
}

export const lastSeen = (s) => (s < 3600 ? `${Math.max(1, Math.round(s / 60))} min ago` : s < 86400 ? `${Math.round(s / 3600)}h ago` : `${Math.round(s / 86400)} day${Math.round(s / 86400) === 1 ? '' : 's'} ago`);
export const statusText = (s) => (!s ? '' : s.on ? 'Active now' : 'Last seen ' + lastSeen(s.ago));

// Once a minute: says you are here, and brings back who is active and whose students are on their own.
export function createAround({ call, self, names, away, changed = () => {}, now = Date.now }) {
  let status = {}, at = 0, listAt = 0, off = false, busy = false, gone = false, owner = null;
  return {
    get off() { return off; },
    of(name) { const s = status[name]; return s ? { on: s.on, ago: s.ago + Math.max(0, now() - at) / 1000 } : null; },
    async sync(force = false) {
      const me = self();
      if (!me || off || busy || (!force && now() - at < 55000)) return;
      if (owner !== me.id) { owner = me.id; status = {}; away.set([]); listAt = 0; }
      busy = true; gone = false;
      const want = force === 'list' || now() - listAt > 240000;
      try {
        const r = await call({ operation: 'here', card: me.card, unseen: me.unseen, names: names().slice(0, 150), want_away: want });
        if (self()?.id !== me.id) return;
        at = now(); status = r.status || {};
        if (want) { listAt = at; away.set(r.away || []); }
        changed();
      } catch (e) { if (e?.missing) off = true; else at = now() - 40000; } finally { busy = false; }
    },
    leave() { if (gone) return; gone = true; if (!off && self()) call({ operation: 'leave' }, { leaving: true }).catch(() => {}); at = 0; },
    clear() { status = {}; owner = null; away.set([]); },
  };
}
