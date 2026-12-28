// Low-poly cars of our own design, in metres, nose towards +z, wheels on y = 0. One mesh per material.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { carById, paintOf } from './cars.js';

const mats = new Map();
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o })); return mats.get(k); };
// Side views as [z, y] points. `cab` is the glass; its 2nd and 3rd points are the ends of the roof.
const BODIES = {
  hatch: { w: 1.7, wheel: 0.31, axles: [-1.2, 1.25], body: [[-1.9, 0.3], [-1.98, 0.7], [-1.9, 1.0], [0.95, 0.98], [1.78, 0.82], [1.95, 0.6], [1.95, 0.3]], cab: [[-1.86, 0.98], [-1.5, 1.45], [0.1, 1.5], [1.0, 0.96]] },
  saloon: { w: 1.76, wheel: 0.32, axles: [-1.35, 1.35], body: [[-2.15, 0.32], [-2.22, 0.72], [-2.12, 0.98], [-1.3, 1.02], [0.95, 0.98], [2.0, 0.8], [2.2, 0.58], [2.2, 0.32]], cab: [[-1.65, 1.0], [-0.95, 1.42], [0.2, 1.46], [1.12, 0.96]] },
  crossover: { w: 1.88, wheel: 0.38, axles: [-1.4, 1.42], body: [[-2.2, 0.42], [-2.3, 0.85], [-2.18, 1.14], [1.0, 1.12], [2.05, 0.98], [2.28, 0.72], [2.28, 0.42]], cab: [[-2.12, 1.12], [-1.55, 1.6], [0.25, 1.66], [1.2, 1.1]], rails: true },
  box: { w: 1.9, wheel: 0.42, axles: [-1.35, 1.35], body: [[-2.1, 0.5], [-2.1, 1.22], [0.85, 1.22], [2.02, 1.2], [2.08, 1.1], [2.08, 0.5]], cab: [[-2.06, 1.2], [-2.0, 1.92], [0.62, 1.94], [0.86, 1.2]], boxy: true },
};
const cache = new Map();
function build(body, long) {
  const key = body + !!long; if (cache.has(key)) return cache.get(key);
  const B = BODIES[body], k = long ? 1.07 : 1, parts = new Map(), W = B.w, sc = (p) => [p[0] * k, p[1]], bodyP = B.body.map(sc), cab = B.cab.map(sc), nose = bodyP.at(-1)[0], tail = bodyP[0][0], floor = bodyP[0][1];
  const add = (slot, geo, x = 0, y = 0, z = 0) => { const g = (geo.index ? geo.toNonIndexed() : geo).translate(x, y, z); (parts.get(slot) || parts.set(slot, []).get(slot)).push(g); };
  const box = (slot, w, h, d, x, y, z, rx = 0) => add(slot, new THREE.BoxGeometry(w, h, d).rotateX(rx), x, y, z);
  const slab = (slot, pts, w, bevel = 0) => { const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))); add(slot, new THREE.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }).translate(0, 0, bevel).rotateY(-Math.PI / 2), w / 2, 0, 0); };
  slab('paint', bodyP, W, B.boxy ? 0.03 : 0.07); slab('glass', cab, W - 0.24);
  // Roof and pillars.
  const [c0, c1, c2, c3] = cab, stick = ([z1, y1], [z2, y2], t) => { const len = Math.hypot(z2 - z1, y2 - y1), a = -Math.atan2(y2 - y1, z2 - z1); for (const x of [-1, 1]) box('paint', 0.07, t, len, x * (W / 2 - 0.13), (y1 + y2) / 2, (z1 + z2) / 2, a); };
  box('paint', W - 0.2, 0.06, c2[0] - c1[0] + 0.1, 0, (c1[1] + c2[1]) / 2 + 0.02, (c1[0] + c2[0]) / 2, -Math.atan2(c2[1] - c1[1], c2[0] - c1[0]));
  stick(c0, c1, 0.14); stick(c3, c2, 0.08); const mid = (c1[0] + c2[0]) / 2 + 0.05; for (const x of [-1, 1]) box('paint', 0.05, c1[1] - c0[1], 0.1, x * (W / 2 - 0.125), (c0[1] + c1[1]) / 2, mid);
  // Doors, handles, mirrors, bumpers.
  for (const x of [-1, 1]) {
    for (const z of [mid, c3[0] - 0.12, c1[0] + (B.boxy ? 0.55 : 0.15)]) box('dark', 0.012, c0[1] - floor - 0.16, 0.018, x * (W / 2 + 0.004), (c0[1] + floor) / 2 + 0.04, z);
    for (const z of [mid - 0.2, mid + 0.75]) box('chrome', 0.03, 0.035, 0.16, x * (W / 2 + 0.015), c0[1] - 0.14, z);
    box('paint', 0.16, 0.12, 0.09, x * (W / 2 + 0.03), c3[1] + 0.13, c3[0] - 0.22); box('dark', 0.04, 0.09, c3[0] - c0[0], x * (W / 2 + 0.005), floor + 0.05, (c0[0] + c3[0]) / 2);
    if (B.rails) box('chrome', 0.04, 0.05, c2[0] - c1[0], x * (W / 2 - 0.2), c1[1] + 0.1, (c1[0] + c2[0]) / 2);
  }
  box('dark', W - 0.1, 0.2, 0.12, 0, floor + 0.11, nose + 0.02); box('dark', W - 0.1, 0.2, 0.12, 0, floor + 0.11, tail - 0.02);
  const fy = B.boxy ? 0.98 : (floor + bodyP.at(-3)[1]) / 2 + 0.06, face = B.boxy ? nose + 0.02 : nose + 0.012;
  if (B.boxy) { box('dark', 0.9, 0.3, 0.04, 0, 0.98, face); for (const y of [0.9, 0.98, 1.06]) box('chrome', 0.84, 0.025, 0.05, 0, y, face); } else { box('dark', W * 0.5, 0.13, 0.05, 0, fy, face); box('chrome', W * 0.5, 0.02, 0.06, 0, fy + 0.07, face); }
  for (const x of [-1, 1]) {
    if (B.boxy) { add('light', new THREE.CylinderGeometry(0.13, 0.13, 0.05, 14).rotateX(Math.PI / 2), x * 0.68, 0.98, face); box('amber', 0.16, 0.07, 0.2, x * 0.74, 1.26, nose - 0.35); }
    else box('light', 0.36, 0.13, 0.08, x * (W / 2 - 0.25), fy + 0.02, face - 0.01);
    box('red', B.boxy ? 0.14 : 0.3, B.boxy ? 0.24 : 0.14, 0.05, x * (W / 2 - (B.boxy ? 0.12 : 0.22)), B.boxy ? 0.86 : c0[1] - 0.2, tail - (B.boxy ? 0.01 : 0.055));
  }
  box('plate', 0.46, 0.13, 0.02, 0, floor + 0.13, nose + 0.09); box('plate', 0.46, 0.13, 0.02, 0, B.boxy ? floor + 0.13 : floor + 0.33, tail - 0.085);
  if (B.boxy) { add('dark', new THREE.CylinderGeometry(0.36, 0.36, 0.2, 18).rotateX(Math.PI / 2), 0.1, 1.05, tail - 0.12); add('chrome', new THREE.CylinderGeometry(0.2, 0.2, 0.22, 14).rotateX(Math.PI / 2), 0.1, 1.05, tail - 0.12); for (const x of [-1, 1]) box('dark', 0.1, 0.05, 2.0, x * (W / 2 + 0.05), 0.5, 0); }
  for (const z of B.axles) for (const x of [-1, 1]) {
    const cx = x * (W / 2 - 0.09);
    if (B.boxy) box('dark', 0.14, 0.07, 1.02, x * (W / 2 + 0.03), 0.9, z * k); else add('dark', new THREE.CylinderGeometry(B.wheel + 0.06, B.wheel + 0.06, 0.03, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), x * (W / 2 - 0.008), B.wheel, z * k);
    add('tyre', new THREE.CylinderGeometry(B.wheel, B.wheel, 0.22, 18).rotateZ(Math.PI / 2), cx, B.wheel, z * k); add('chrome', new THREE.CylinderGeometry(B.wheel * 0.62, B.wheel * 0.62, 0.235, 12).rotateZ(Math.PI / 2), cx, B.wheel, z * k); add('dark', new THREE.CylinderGeometry(B.wheel * 0.18, B.wheel * 0.18, 0.25, 8).rotateZ(Math.PI / 2), cx, B.wheel, z * k);
    for (let i = 0; i < 5; i++) add('dark', new THREE.BoxGeometry(0.242, B.wheel * 0.3, 0.035).translate(0, B.wheel * 0.42, 0).rotateX(i * Math.PI * 0.4 + 0.6), cx, B.wheel, z * k);
  }
  const out = [...parts].map(([slot, list]) => [slot, mergeGeometries(list, false)]);
  for (const [slot, g] of out) if (!g) throw new Error('car part ' + slot);
  cache.set(key, out); return out;
}
const LOOK = { glass: ['#16242e', { roughness: 0.15, metalness: 0.3 }], dark: ['#1a1d21', {}], chrome: ['#c3c9ce', { roughness: 0.3, metalness: 0.4 }], tyre: ['#17181a', { roughness: 0.95 }], light: ['#fffbe3', { emissive: '#fff1b0', emissiveIntensity: 0.7 }], red: ['#b81d24', { emissive: '#7f1015', emissiveIntensity: 0.5 }], amber: ['#f59e0b', {}], plate: ['#f8fafc', {}] };
export function makeCar(id, paint = 'silver', scale = 1) {
  const c = carById(id) || carById('corolla'), g = new THREE.Group();
  for (const [slot, geo] of build(c.body, c.long)) { const m = new THREE.Mesh(geo, slot === 'paint' ? mat(paintOf(paint)[2], { roughness: 0.32, metalness: 0.15 }) : mat(...LOOK[slot])); m.castShadow = m.receiveShadow = true; g.add(m); }
  g.scale.setScalar(scale); g.userData.shared = true; return g;
}
export const CAR_SCALE = 1.2; // next to a student on campus
export const CAR_BODIES = Object.keys(BODIES);
