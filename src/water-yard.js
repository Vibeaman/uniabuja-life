// The lines at the taps in the hostel yard: everybody has a bucket, the front one fills it and walks off,
// and somebody else joins the back. You stand in the same line. interiors.js gives the people and draws the frame.
import * as THREE from 'three';
import { animateWalk } from './character.js';
import { TAPS } from './hostel-yard.js';

const GAP = .95, FILL = 1.0, MINE = 1.2, SPEED = 1.9;
export function waterYard({ group, people, scale = 1, own }) {
  const tub = new THREE.CylinderGeometry(.17, .13, .3, 12, 1, true), water = new THREE.CircleGeometry(.155, 12), stream = new THREE.CylinderGeometry(.018, .024, .62, 6), handle = new THREE.TorusGeometry(.165, .009, 5, 14, Math.PI);
  const blue = new THREE.MeshStandardMaterial({ color: '#7dd3fc', emissive: '#38bdf8', emissiveIntensity: .25 }); own.geos.push(tub, water, stream, handle); own.mats.push(blue);
  const colours = ['#2563eb', '#dc2626', '#16a34a', '#eab308', '#db2777'].map((color) => { const m = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide }); own.mats.push(m); return m; });
  const makeBucket = (i) => { const g = new THREE.Group(), t = new THREE.Mesh(tub, colours[i % colours.length]), w = new THREE.Mesh(water, blue); w.rotation.x = -Math.PI / 2; const h = new THREE.Mesh(handle, colours[i % colours.length]); h.position.y = .15; h.rotation.y = Math.PI / 2; g.add(t, w, h); g.userData.water = w; t.castShadow = true; group.add(g); return g; };
  const level = (b, k) => { const w = b.userData.water; w.visible = k > .02; w.position.y = -.13 + .25 * k; w.scale.setScalar(.8 + .2 * k); };
  const lines = TAPS.filter((t) => !t.broken).map((t) => { const run = new THREE.Mesh(stream, blue); run.position.set(t.x, .55, t.z + .3); run.visible = false; group.add(run); return { x: t.x, front: t.z + .72, q: [], fill: 0, run }; });
  people.forEach((P, i) => { const L = lines[i % lines.length], a = { P, ch: P.ch, bucket: makeBucket(i), x: L.x, z: L.front + L.q.length * GAP, phase: i, full: 0 }; L.q.push(a); });
  let mine = null;
  // Walks towards a point; says whether it is there. A body turns the way it goes.
  function step(a, x, z, dt, speed = SPEED) {
    const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz), s = Math.min(d, speed * dt); if (d < .02) return true;
    a.x += dx / d * s; a.z += dz / d * s; a.phase += s * 5; a.ch.rotation.y = Math.atan2(dx, dz); a.walking = true; return s >= d;
  }
  function place(a) {
    if (a.me) a.me.x = a.x, a.me.z = a.z;
    a.ch.position.set(a.x, .04, a.z); animateWalk(a.ch, a.phase, a.walking ? 1 : 0);
    const r = a.ch.rotation.y, side = .27 * scale; // carried at the side, put down while waiting
    const under = a.filling; a.bucket.position.set(under ? a.at : a.x + Math.cos(r) * side, a.walking ? .42 : .19, under ? a.under : a.z - Math.sin(r) * side); a.bucket.rotation.y = r; level(a.bucket, a.full);
    a.bucket.visible = a.ch.visible;
  }
  function update(dt, talking) {
    for (const L of lines) {
      if (L.q.some((a) => a.P && talking?.(a.P))) { L.run.visible = false; for (const a of L.q) { a.walking = false; if (!talking(a.P)) place(a); } continue; }
      let turn = 0; const front = L.q.find((a) => !a.leaving);
      for (const a of [...L.q]) {
        a.walking = false;
        if (a.leaving) {
          const to = a.leaving[0]; if (step(a, to[0], to[1], dt)) a.leaving.shift();
          if (!a.leaving.length) { a.leaving = null; a.full = 0; L.q.splice(L.q.indexOf(a), 1); L.q.push(a); }
          place(a); continue;
        }
        const there = step(a, L.x, L.front + turn++ * GAP, dt, a.me ? 2.8 : SPEED);
        if (there) a.ch.rotation.y = Math.PI;
        if (a === front) {
          a.filling = there; a.at = L.x; a.under = L.front - .42; L.run.visible = there;
          if (there) { a.full = Math.min(1, a.full + dt / (a.me ? MINE : FILL)); if (a.full >= 1) { a.filling = false; L.run.visible = false; if (a.me) { L.q.splice(L.q.indexOf(a), 1); mine = { ...a, line: null }; a.done(true); place(a); mine = a; continue; } a.leaving = [[L.x + .52, L.front + .3], [L.x + .52, L.front + Math.max(1, L.q.length - 1) * GAP + .5]]; } }
        }
        place(a);
      }
      if (!front) L.run.visible = false;
    }
  }
  return {
    update, get waiting() { return lines.reduce((n, L) => n + L.q.length, 0); },
    // Join the shortest line. Resolves true when your bucket is full, false if you were taken away.
    join(me, ch) {
      if (mine) { group.remove(mine.bucket); mine = null; }
      const L = [...lines].sort((a, b) => a.q.length - b.q.length || Math.abs(a.x - me.x) - Math.abs(b.x - me.x))[0], ahead = L.q.filter((a) => !a.leaving).length;
      return { ahead, done: new Promise((done) => { L.q.splice(L.q.findLastIndex((a) => !a.leaving) + 1, 0, { me, ch, bucket: makeBucket(0), x: me.x, z: me.z, phase: 0, full: 0, done }); }) };
    },
    get busy() { return lines.some((L) => L.q.some((a) => a.me)); },
    // Your full bucket stays in your hand while you walk about here.
    carry(me, ch, moving) { if (!mine) return; mine.x = me.x; mine.z = me.z; const r = ch.rotation.y; mine.bucket.position.set(me.x + Math.cos(r) * .3, moving ? .42 : .19, me.z - Math.sin(r) * .3); },
    drop() { if (mine) { group.remove(mine.bucket); mine = null; } for (const L of lines) for (const a of [...L.q]) if (a.me) { L.q.splice(L.q.indexOf(a), 1); group.remove(a.bucket); a.done(false); } },
  };
}
