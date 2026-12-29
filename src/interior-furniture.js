import * as THREE from 'three';
import { THING_MODELS } from './decor-models.js';
import { makeCar } from './car-models.js';

// Low-poly furniture for the building interiors. Each builder returns a group centred
// on its footprint, standing on y = 0 and facing +z. Geometries and materials are cached
// for the whole session because every interior reuses them.
const geos = new Map(), mats = new Map();
const boxGeo = (w, h, d) => { const k = `b${w},${h},${d}`; if (!geos.has(k)) geos.set(k, new THREE.BoxGeometry(w, h, d)); return geos.get(k); };
const cylGeo = (rt, rb, h, s = 12) => { const k = `c${rt},${rb},${h},${s}`; if (!geos.has(k)) geos.set(k, new THREE.CylinderGeometry(rt, rb, h, s)); return geos.get(k); };
const sphGeo = (r) => { const k = `s${r}`; if (!geos.has(k)) geos.set(k, new THREE.SphereGeometry(r, 10, 8)); return geos.get(k); };
export function mat(color, extra = {}) {
  const k = color + JSON.stringify(extra);
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra }));
  return mats.get(k);
}
const GLASS = { transparent: true, opacity: 0.35, roughness: 0.1 };

const WOOD = '#8b5a2b', LIGHTWOOD = '#c89a62', DARKWOOD = '#5b3a1e', METAL = '#9aa5ad', WHITE = '#f1f1ec', STEEL = '#c9d0d4', BLACK = '#202426';
const BOOKS = ['#b91c1c', '#1d4ed8', '#15803d', '#a16207', '#7c3aed', '#0f766e', '#be185d', '#334155', '#ea580c', '#f8fafc'];
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function kit(g) {
  const add = (geo, color, x, y, z, extra, shadow = true) => { const m = new THREE.Mesh(geo, mat(color, extra)); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };
  return {
    box: (w, h, d, x, y, z, c, e) => add(boxGeo(w, h, d), c, x, y, z, e),
    cyl: (r, h, x, y, z, c, rb = r, s, e) => add(cylGeo(r, rb, h, s), c, x, y, z, e),
    ball: (r, x, y, z, c, e) => add(sphGeo(r), c, x, y, z, e),
  };
}
function legs(k, w, d, h, c = METAL, t = 0.05) { for (const x of [-w / 2 + t, w / 2 - t]) for (const z of [-d / 2 + t, d / 2 - t]) k.box(t, h, t, x, h / 2, z, c); }
function chairAt(k, x, z, facing = 0, c = '#2f5d8a', frame = METAL) {
  // facing: 0 = sitter looks towards +z, so the backrest is on the -z side.
  const s = facing === 0 ? 1 : -1;
  k.box(0.42, 0.05, 0.42, x, 0.45, z, c);
  k.box(0.42, 0.42, 0.05, x, 0.7, z - 0.19 * s, c);
  for (const dx of [-0.17, 0.17]) for (const dz of [-0.17, 0.17]) k.box(0.035, 0.45, 0.035, x + dx, 0.225, z + dz, frame);
}
function bookRow(k, x0, width, y, z, depth = 0.22, maxH = 0.3) {
  let x = x0;
  while (x < x0 + width - 0.05) {
    const w = 0.04 + rnd() * 0.05, h = maxH * (0.65 + rnd() * 0.35);
    if (rnd() > 0.08) k.box(w, h, depth, x + w / 2, y + h / 2, z, BOOKS[Math.floor(rnd() * BOOKS.length)]);
    x += w + 0.008;
  }
}
function bookcase(k, w, d, z = 0, shelves = 5, colour = WOOD, faces = [1]) {
  const h = 2.0;
  k.box(w, 0.05, d, 0, h, z, colour); k.box(0.05, h, d, -w / 2, h / 2, z, colour); k.box(0.05, h, d, w / 2, h / 2, z, colour);
  if (faces.length === 1) k.box(w, h, 0.03, 0, h / 2, z - d / 2 + 0.015, DARKWOOD);
  else k.box(w, h, 0.03, 0, h / 2, z, DARKWOOD);
  for (let i = 0; i < shelves; i++) {
    const y = 0.05 + i * (h / shelves);
    k.box(w, 0.04, d, 0, y, z, colour);
    for (const f of faces) bookRow(k, -w / 2 + 0.05, w - 0.1, y + 0.02, z + f * (faces.length === 1 ? 0.02 : d / 4), faces.length === 1 ? d * 0.75 : d * 0.4, h / shelves - 0.08);
  }
}
function person(k, x, z) { k.cyl(0.03, 0.02, x, 0.01, z, BLACK); }

// A car body, nose towards +z: `c` paint, `stripe` for taxis.
function carBody(k, c, stripe) {
  k.box(1.6, 0.5, 3.6, 0, 0.55, 0, c); k.box(1.42, 0.5, 1.9, 0, 1.03, -0.2, c); k.box(1.46, 0.36, 1.6, 0, 1.05, -0.2, '#1f2f3a'); k.box(1.2, 0.36, 1.94, 0, 1.05, -0.2, '#1f2f3a'); k.box(1.4, 0.06, 1.7, 0, 1.3, -0.2, c);
  if (stripe) { k.box(1.62, 0.12, 3.62, 0, 0.6, 0, stripe); k.box(0.5, 0.16, 0.22, 0, 1.41, -0.2, '#facc15'); }
  for (const x of [-0.72, 0.72]) for (const z of [-1.1, 1.1]) { const w = k.cyl(0.32, 0.22, x, 0.32, z, BLACK, 0.32, 14); w.rotation.z = Math.PI / 2; }
  for (const x of [-0.55, 0.55]) { k.box(0.3, 0.14, 0.03, x, 0.62, 1.81, '#fffbe0', { emissive: '#fff3b0', emissiveIntensity: 0.7 }); k.box(0.3, 0.14, 0.03, x, 0.62, -1.81, '#b91c1c'); }
  k.box(0.6, 0.14, 0.02, 0, 0.45, 1.81, WHITE);
}
function busBody(k, c, stripe) {
  k.box(1.8, 1.5, 4.6, 0, 1.1, 0, c); k.box(1.83, 0.5, 3.8, 0, 1.4, -0.15, '#1f2f3a'); k.box(1.5, 0.6, 0.03, 0, 1.38, 2.3, '#1f2f3a'); k.box(1.84, 0.16, 4.62, 0, 0.8, 0, stripe);
  k.box(1.3, 0.25, 2.2, 0, 1.98, -0.4, '#8b5a2b');
  for (const x of [-0.8, 0.8]) for (const z of [-1.5, 1.5]) { const w = k.cyl(0.36, 0.24, x, 0.36, z, BLACK, 0.36, 14); w.rotation.z = Math.PI / 2; }
  for (const x of [-0.65, 0.65]) k.box(0.28, 0.16, 0.03, x, 0.7, 2.31, '#fffbe0', { emissive: '#fff3b0', emissiveIntensity: 0.7 });
}
const PAINTS = ['#b91c1c', '#1e40af', '#d4d4d8', '#111827', '#78716c', '#f5f5f4', '#0f766e'];

const B = {
  car(k) { carBody(k, PAINTS[Math.floor(rnd() * PAINTS.length)]); },
  parkedcar(k) { carBody(k, PAINTS[Math.floor(rnd() * PAINTS.length)]); },
  // Abuja's green taxis with the white stripe.
  taxi(k) { carBody(k, '#15803d', WHITE); },
  bus(k) { busBody(k, rnd() > 0.5 ? WHITE : '#e7b416', '#15803d'); },
  parkedbus(k) { busBody(k, rnd() > 0.5 ? WHITE : '#e7b416', '#1d4ed8'); },
  okada(k) {
    k.box(0.22, 0.3, 0.9, 0, 0.6, 0, '#b91c1c'); k.box(0.28, 0.1, 0.8, 0, 0.8, -0.25, BLACK); k.box(0.7, 0.04, 0.04, 0, 1.05, 0.5, METAL); k.box(0.06, 0.6, 0.06, 0, 0.75, 0.55, METAL);
    for (const z of [-0.6, 0.65]) { const w = k.cyl(0.3, 0.1, 0, 0.3, z, BLACK, 0.3, 14); w.rotation.z = Math.PI / 2; }
    k.ball(0.09, 0, 0.92, 0.66, '#fffbe0', { emissive: '#fff3b0', emissiveIntensity: 0.7 });
    // The rider.
    const shirt = PAINTS[Math.floor(rnd() * PAINTS.length)];
    k.box(0.36, 0.5, 0.24, 0, 1.12, -0.12, shirt); k.ball(0.14, 0, 1.52, -0.1, '#5c3a1e'); k.ball(0.17, 0, 1.58, -0.12, '#f59e0b');
    for (const x of [-0.24, 0.24]) { k.box(0.09, 0.09, 0.62, x, 1.18, 0.2, shirt); k.box(0.13, 0.14, 0.5, x * 0.8, 0.84, 0.1, '#1f2937'); k.box(0.12, 0.5, 0.12, x * 0.8, 0.58, 0.32, '#1f2937'); }
  },
  pump(k) { k.box(0.8, 0.15, 0.6, 0, 0.08, 0, '#e5e7eb'); k.box(0.6, 1.4, 0.4, 0, 0.85, 0, '#dc2626'); k.box(0.45, 0.35, 0.02, 0, 1.25, 0.21, '#e0f2fe', { emissive: '#7dd3fc', emissiveIntensity: 0.4 }); k.box(0.62, 0.2, 0.42, 0, 1.6, 0, WHITE); k.cyl(0.03, 0.8, 0.36, 0.8, 0, BLACK); },
  tyres(k) { for (const [x, z, n] of [[-0.25, -0.25, 4], [0.3, 0.2, 3], [-0.3, 0.32, 2]]) for (let i = 0; i < n; i++) { k.cyl(0.3, 0.18, x, 0.1 + i * 0.2, z, BLACK, 0.3, 14); k.cyl(0.15, 0.19, x, 0.1 + i * 0.2, z, METAL, 0.15, 10); } },
rope(k) { for (const x of [-0.72, 0.72]) { k.box(0.24, 0.04, 0.24, x, 0.02, 0, METAL); k.box(0.06, 0.92, 0.06, x, 0.48, 0, '#d4a017'); k.box(0.1, 0.08, 0.1, x, 0.96, 0, '#d4a017'); } for (const [x, y] of [[-0.55, 0.8], [-0.33, 0.7], [-0.11, 0.65], [0.11, 0.65], [0.33, 0.7], [0.55, 0.8]]) k.box(0.25, 0.06, 0.06, x, y, 0, '#b91c1c'); k.box(0.52, 0.26, 0.03, 0, 0.62, 0.05, '#fff7e0'); k.box(0.4, 0.05, 0.035, 0, 0.67, 0.052, '#b91c1c'); k.box(0.3, 0.035, 0.035, 0, 0.58, 0.052, '#104756'); },
    clothesrail(k) { for (const x of [-0.95, 0.95]) { k.box(0.05, 1.6, 0.05, x, 0.8, 0, METAL); k.box(0.05, 0.05, 0.6, x, 0.03, 0, METAL); } k.box(1.95, 0.04, 0.04, 0, 1.6, 0, METAL); for (let x = -0.8; x < 0.85; x += 0.16) k.box(0.09, 0.7 + rnd() * 0.3, 0.42, x, 1.15, 0, BOOKS[Math.floor(rnd() * BOOKS.length)]); },
  streetlight(k) { k.cyl(0.05, 3.4, 0, 1.7, 0, METAL, 0.08); k.box(0.06, 0.06, 0.9, 0, 3.4, 0.4, METAL); k.box(0.2, 0.07, 0.4, 0, 3.36, 0.8, '#fff7d6', { emissive: '#ffe9a8', emissiveIntensity: 0.9 }); },
  bunk(k) {
    const c = '#4b5563';
    for (const x of [-0.47, 0.47]) for (const z of [-0.97, 0.97]) k.box(0.06, 1.9, 0.06, x, 0.95, z, c);
    for (const y of [0.35, 1.35]) { k.box(1.0, 0.06, 2.0, 0, y, 0, c); k.box(0.94, 0.18, 1.9, 0, y + 0.12, 0, '#f3efe6'); }
    k.box(0.94, 0.05, 1.2, 0, 0.56, 0.3, '#1e3a8a'); k.box(0.94, 0.05, 1.2, 0, 1.56, 0.3, '#9d174d');
    k.box(0.5, 0.1, 0.3, 0, 0.6, -0.72, WHITE); k.box(0.5, 0.1, 0.3, 0, 1.6, -0.72, WHITE);
    for (const y of [1.6, 1.85]) k.box(1.0, 0.04, 0.04, 0, y, -0.97, c);
    for (const y of [0.55, 0.85, 1.15]) k.box(0.04, 0.04, 0.4, 0.5, y, 0.6, c);
    k.box(0.04, 1.3, 0.04, 0.5, 0.95, 0.4, c); k.box(0.04, 1.3, 0.04, 0.5, 0.95, 0.8, c);
  },
  bed(k) { k.box(1.0, 0.35, 2.0, 0, 0.2, 0, WOOD); k.box(0.94, 0.16, 1.9, 0, 0.45, 0, WHITE); k.box(0.94, 0.05, 1.2, 0, 0.55, 0.3, '#2563eb'); k.box(0.5, 0.1, 0.3, 0, 0.58, -0.72, WHITE); k.box(1.0, 0.8, 0.06, 0, 0.4, -0.97, DARKWOOD); },
  hbed(k) {
    k.box(0.95, 0.08, 1.95, 0, 0.6, 0, '#cbd5e1'); legs(k, 0.95, 1.95, 0.6, '#94a3b8');
    k.box(0.9, 0.12, 1.85, 0, 0.7, 0, WHITE); k.box(0.9, 0.04, 1.1, 0, 0.78, 0.35, '#7dd3fc'); k.box(0.45, 0.1, 0.28, 0, 0.8, -0.7, WHITE);
    k.box(0.95, 0.5, 0.05, 0, 0.9, -0.97, '#94a3b8'); k.box(0.04, 0.25, 1.2, 0.48, 0.85, 0.1, '#94a3b8');
    k.cyl(0.02, 1.8, -0.62, 0.9, -0.8, '#94a3b8'); k.box(0.12, 0.2, 0.06, -0.62, 1.7, -0.8, '#e0f2fe', GLASS);
  },
  wardrobe(k) { k.box(1.0, 2.0, 0.6, 0, 1.0, 0, LIGHTWOOD); k.box(0.02, 1.9, 0.01, 0, 1.0, 0.305, DARKWOOD); for (const x of [-0.06, 0.06]) k.box(0.03, 0.18, 0.03, x, 1.05, 0.32, STEEL); },
  locker(k) { k.box(0.5, 1.8, 0.5, 0, 0.9, 0, '#64748b'); for (let y = 1.4; y < 1.7; y += 0.08) k.box(0.3, 0.02, 0.01, 0, y, 0.255, '#334155'); k.box(0.04, 0.12, 0.03, 0.17, 0.95, 0.26, STEEL); },
  readtable(k) {
    k.box(1.2, 0.05, 0.7, 0, 0.75, 0, LIGHTWOOD); legs(k, 1.2, 0.7, 0.75, DARKWOOD);
    k.cyl(0.08, 0.02, 0.42, 0.78, -0.2, BLACK); k.cyl(0.015, 0.35, 0.42, 0.95, -0.2, BLACK); k.cyl(0.04, 0.12, 0.38, 1.12, -0.12, '#facc15', 0.12, 12, { emissive: '#fde68a', emissiveIntensity: 0.5 });
    k.box(0.22, 0.12, 0.3, -0.4, 0.84, -0.15, '#1d4ed8'); k.box(0.22, 0.05, 0.3, -0.4, 0.93, -0.15, '#b91c1c'); k.box(0.36, 0.015, 0.26, -0.05, 0.785, 0.12, WHITE);
  },
  chair(k) { chairAt(k, 0, 0, 0); },
  sofa(k) { const c = '#8b1e2d'; k.box(2.0, 0.4, 0.9, 0, 0.25, 0, c); k.box(2.0, 0.55, 0.22, 0, 0.62, -0.34, c); for (const x of [-0.92, 0.92]) k.box(0.18, 0.55, 0.9, x, 0.4, 0, c); for (const x of [-0.45, 0.45]) k.box(0.82, 0.1, 0.62, x, 0.5, 0.08, '#a3263a'); },
  armchair(k) { const c = '#355e3b'; k.box(0.9, 0.4, 0.9, 0, 0.25, 0, c); k.box(0.9, 0.55, 0.2, 0, 0.62, -0.35, c); for (const x of [-0.38, 0.38]) k.box(0.14, 0.5, 0.9, x, 0.4, 0, c); },
  coffeetable(k) { k.box(1.2, 0.05, 0.6, 0, 0.42, 0, DARKWOOD); legs(k, 1.2, 0.6, 0.42, DARKWOOD); k.cyl(0.05, 0.1, 0.2, 0.5, 0, '#e11d48'); k.box(0.3, 0.02, 0.2, -0.3, 0.455, 0.05, '#fbbf24'); },
  tv(k) { k.box(1.6, 0.5, 0.45, 0, 0.25, 0, DARKWOOD); k.box(1.3, 0.75, 0.06, 0, 0.95, -0.05, BLACK); k.box(1.22, 0.67, 0.01, 0, 0.95, -0.015, '#1e40af', { emissive: '#1d4ed8', emissiveIntensity: 0.6 }); k.box(0.3, 0.05, 0.2, 0, 0.52, -0.05, BLACK); },
  rug(k) { k.box(2.4, 0.02, 1.6, 0, 0.011, 0, '#b45309'); k.box(2.1, 0.021, 1.3, 0, 0.012, 0, '#f59e0b'); k.box(1.6, 0.022, 0.8, 0, 0.013, 0, '#7c2d12'); },
  counter(k) {
    k.box(2.0, 1.0, 0.7, 0, 0.5, 0, '#1f6f5b'); k.box(2.1, 0.06, 0.8, 0, 1.03, 0, LIGHTWOOD); k.box(2.0, 0.12, 0.02, 0, 0.75, 0.36, '#facc15');
    k.box(0.4, 0.28, 0.04, -0.5, 1.2, -0.1, BLACK); k.box(0.36, 0.24, 0.01, -0.5, 1.2, -0.075, '#93c5fd', { emissive: '#60a5fa', emissiveIntensity: 0.4 }); k.box(0.3, 0.1, 0.2, 0.5, 1.11, 0, '#e5e7eb');
  },
  kcounter(k) {
    k.box(3.0, 0.85, 0.65, 0, 0.425, 0, '#e7e5e4'); k.box(3.0, 0.05, 0.7, 0, 0.875, 0, '#57534e');
    for (let x = -1.2; x <= 1.21; x += 0.6) k.box(0.55, 0.7, 0.01, x, 0.42, 0.33, '#d6d3d1');
    for (const x of [-0.9, -0.3]) { k.box(0.5, 0.06, 0.45, x, 0.93, 0, BLACK); k.cyl(0.14, 0.18, x, 1.05, 0, '#9ca3af', 0.13); }
    k.cyl(0.11, 0.12, 0.3, 1.02, 0.05, '#b91c1c'); k.box(0.5, 0.2, 0.4, 0.9, 1.0, -0.05, '#64748b'); k.box(0.6, 0.02, 0.35, 0.95, 0.91, 0.05, LIGHTWOOD);
  },
  fridge(k) { k.box(0.8, 1.8, 0.7, 0, 0.9, 0, '#f8fafc'); k.box(0.78, 0.02, 0.01, 0, 1.25, 0.355, '#cbd5e1'); k.box(0.04, 0.4, 0.04, 0.3, 1.5, 0.37, '#94a3b8'); k.box(0.04, 0.3, 0.04, 0.3, 0.9, 0.37, '#94a3b8'); },
  drinks(k) {
    k.box(0.8, 1.9, 0.7, 0, 0.95, 0, '#b91c1c'); k.box(0.62, 1.4, 0.02, 0, 1.0, 0.35, '#e0f2fe', GLASS);
    for (let y = 0.45; y < 1.6; y += 0.35) for (let x = -0.24; x <= 0.25; x += 0.12) k.cyl(0.035, 0.22, x, y, 0.15, ['#16a34a', '#ea580c', '#7c2d12', '#facc15'][Math.floor(rnd() * 4)]);
    k.box(0.8, 0.25, 0.04, 0, 1.78, 0.34, WHITE);
  },
  sink(k) { k.box(1.2, 0.85, 0.5, 0, 0.425, 0, '#d6d3d1'); k.box(1.2, 0.04, 0.55, 0, 0.87, 0, '#78716c'); k.box(0.5, 0.06, 0.34, 0, 0.87, 0, STEEL); k.cyl(0.02, 0.25, 0, 1.0, -0.18, STEEL); },
  wc(k) {
    const p = '#7dd3fc'; k.box(0.05, 1.9, 1.3, -0.53, 0.95, 0, p); k.box(0.05, 1.9, 1.3, 0.53, 0.95, 0, p); k.box(0.7, 1.7, 0.04, -0.18, 1.0, 0.63, '#0ea5e9');
    k.cyl(0.18, 0.4, 0.05, 0.2, -0.25, WHITE, 0.14); k.box(0.38, 0.05, 0.45, 0.05, 0.42, -0.25, WHITE); k.box(0.4, 0.35, 0.18, 0.05, 0.6, -0.55, WHITE);
  },
  shower(k) {
    k.box(1.05, 0.05, 1.05, 0, 0.025, 0, '#e2e8f0'); k.box(0.05, 2.0, 1.1, -0.53, 1.0, 0, '#cbd5e1'); k.box(0.05, 2.0, 1.1, 0.53, 1.0, 0, '#cbd5e1');
    k.cyl(0.015, 1.8, 0, 1.0, -0.48, STEEL); k.cyl(0.08, 0.04, 0, 1.9, -0.4, STEEL, 0.05); k.box(0.9, 1.6, 0.02, 0.05, 1.1, 0.53, '#f472b6', { transparent: true, opacity: 0.75 });
    k.cyl(0.14, 0.3, 0.25, 0.15, 0.2, '#f59e0b', 0.12);
  },
  basins(k) {
    k.box(2.0, 0.08, 0.5, 0, 0.85, 0, '#e5e7eb'); for (const x of [-0.85, 0.85]) k.box(0.06, 0.85, 0.45, x, 0.42, 0, '#9ca3af');
    for (const x of [-0.5, 0.5]) { k.box(0.42, 0.08, 0.32, x, 0.9, 0.02, WHITE); k.cyl(0.02, 0.2, x, 1.0, -0.17, STEEL); k.box(0.6, 0.7, 0.02, x, 1.55, -0.24, '#dbeafe', { metalness: 0.5, roughness: 0.15 }); }
  },
  // ---------- The water yard ----------
  watertank(k) {
    for (const x of [-1.8, 0, 1.8]) for (const z of [-1.1, 1.1]) k.box(0.16, 2.6, 0.16, x, 1.3, z, '#64748b');
    k.box(4.2, 0.12, 2.8, 0, 2.62, 0, '#475569'); for (const z of [-1.1, 1.1]) { k.box(3.6, 0.08, 0.08, 0, 1.2, z, '#64748b'); }
    for (const x of [-1.05, 1.05]) { k.cyl(1.0, 1.9, x, 3.63, 0, '#111827', 1.0, 20); for (const y of [3.0, 3.5, 4.0]) k.cyl(1.03, 0.06, x, y, 0, '#1f2937', 1.03, 20); k.cyl(0.35, 0.16, x, 4.66, 0, '#1f2937', 0.45, 14); }
    k.cyl(0.06, 2.6, 0, 1.3, 1.35, '#94a3b8');
  },
  tap(k) { k.box(0.5, 0.95, 0.22, 0, 0.475, -0.02, '#d6d3d1'); k.box(0.56, 0.05, 0.28, 0, 0.97, -0.02, '#78716c'); k.cyl(0.025, 0.2, 0, 0.92, 0.16, '#facc15'); k.box(0.05, 0.05, 0.22, 0, 0.84, 0.2, '#facc15'); k.box(0.14, 0.03, 0.03, 0, 1.03, 0.16, '#b91c1c'); },
  tapoff(k) { k.box(0.5, 0.95, 0.22, 0, 0.475, -0.02, '#d6d3d1'); k.box(0.56, 0.05, 0.28, 0, 0.97, -0.02, '#78716c'); k.cyl(0.025, 0.16, 0, 0.9, 0.14, '#57534e'); k.box(0.42, 0.24, 0.02, 0, 0.62, 0.11, '#fde047'); k.box(0.3, 0.03, 0.01, 0, 0.66, 0.125, '#7f1d1d'); k.box(0.24, 0.03, 0.01, 0, 0.58, 0.125, '#7f1d1d'); },
  drain(k) { k.box(12, 0.02, 0.3, 0, 0.055, 0, '#44403c'); k.box(11.8, 0.022, 0.16, 0, 0.058, 0, '#6b8793', { roughness: 0.15 }); },
  clothesline(k) {
    for (const x of [-2.4, 2.4]) k.cyl(0.05, 2.0, x, 1.0, 0, '#6b4423'); k.box(4.8, 0.015, 0.015, 0, 1.92, 0, '#e5e7eb');
    ['#dc2626', '#f8fafc', '#2563eb', '#facc15', '#16a34a', '#f472b6'].forEach((c, i) => k.box(0.5, i % 2 ? 0.75 : 0.55, 0.03, -1.9 + i * 0.76, 1.92 - (i % 2 ? 0.375 : 0.275), 0, c));
  },
  ruwacart(k) {
    k.box(0.9, 0.08, 1.7, 0, 0.55, 0, '#7c5a3a'); for (const x of [-0.5, 0.5]) k.box(0.08, 0.6, 0.6, x, 0.3, 0.1, '#1f2937');
    for (const [x, z] of [[-0.22, -0.55], [0.22, -0.55], [-0.22, -0.1], [0.22, -0.1], [-0.22, 0.35], [0.22, 0.35]]) { k.box(0.34, 0.46, 0.34, x, 0.83, z, '#facc15'); k.box(0.1, 0.06, 0.1, x, 1.09, z, '#1d4ed8'); }
  },
  bucket(k) { k.cyl(0.16, 0.32, 0, 0.16, 0, '#2563eb', 0.13); k.cyl(0.15, 0.02, 0, 0.31, 0, '#1e3a8a'); },
  notice(k) {
    k.box(1.6, 1.0, 0.04, 0, 1.5, 0, '#a16207'); k.box(1.5, 0.9, 0.02, 0, 1.5, 0.02, '#d6b07a');
    for (let i = 0; i < 7; i++) k.box(0.22 + rnd() * 0.1, 0.28, 0.01, -0.6 + i * 0.2, 1.3 + (i % 2) * 0.35, 0.035, ['#fef9c3', WHITE, '#fecaca', '#bbf7d0'][i % 4]);
  },
  bench(k) { k.box(1.6, 0.06, 0.45, 0, 0.45, 0, LIGHTWOOD); k.box(1.6, 0.3, 0.05, 0, 0.75, -0.2, LIGHTWOOD); legs(k, 1.5, 0.4, 0.45, METAL); },
  water(k) { k.box(0.38, 1.0, 0.38, 0, 0.5, 0, WHITE); k.cyl(0.15, 0.42, 0, 1.22, 0, '#7dd3fc', 0.15, 12, GLASS); k.box(0.06, 0.06, 0.06, -0.08, 0.8, 0.2, '#ef4444'); k.box(0.06, 0.06, 0.06, 0.08, 0.8, 0.2, '#3b82f6'); },
  plant(k) { k.cyl(0.2, 0.4, 0, 0.2, 0, '#9a3412', 0.15); k.ball(0.28, 0, 0.62, 0, '#15803d'); k.ball(0.2, 0.12, 0.85, 0.05, '#16a34a'); k.ball(0.18, -0.12, 0.8, -0.05, '#166534'); },
  shelf(k) { bookcase(k, 2.4, 0.45); },
  // ---------- Central Mosque ----------
  // Prayer mat, its arch at the +z end (placed at 180° so worshippers face the mihrab).
  mat(k) {
    k.box(0.72, 0.015, 1.25, 0, 0.008, 0, '#7f1d1d', undefined); k.box(0.6, 0.017, 1.1, 0, 0.009, 0, '#b91c1c');
    k.box(0.46, 0.019, 0.42, 0, 0.01, 0.28, '#14532d'); k.box(0.3, 0.02, 0.12, 0, 0.011, 0.5, '#14532d');
    k.box(0.5, 0.019, 0.03, 0, 0.01, -0.3, '#facc15'); k.box(0.5, 0.019, 0.03, 0, 0.01, -0.42, '#facc15');
  },
  // The niche in the qibla wall, facing +z.
  mihrab(k) {
    const TILE = '#0f766e', GOLD = '#d4a017';
    k.box(2.0, 2.9, 0.12, 0, 1.45, 0, '#f5f0e6'); k.box(1.7, 2.6, 0.06, 0, 1.35, 0.08, TILE);
    k.box(1.1, 1.9, 0.05, 0, 1.0, 0.12, '#134e4a');
    for (let i = 0; i < 5; i++) { const w = 1.1 - i * 0.22; k.box(w, 0.14, 0.05, 0, 2.0 + i * 0.12, 0.12, '#134e4a'); }
    for (const x of [-0.6, 0.6]) k.box(0.08, 2.0, 0.08, x, 1.0, 0.15, GOLD);
    for (let i = 0; i < 5; i++) { const w = 1.28 - i * 0.24; k.box(w, 0.05, 0.08, 0, 2.06 + i * 0.12, 0.15, GOLD); }
    k.box(1.3, 0.06, 0.09, 0, 0.03, 0.15, GOLD);
    k.box(0.06, 0.24, 0.02, 0, 2.62, 0.13, GOLD); k.ball(0.05, 0, 2.78, 0.13, GOLD);
  },
  // Stepped pulpit for the Friday sermon; the imam climbs from +z.
  minbar(k) {
    const W = '#7c4a21', T = '#a0682f';
    for (let i = 0; i < 4; i++) k.box(0.8, 0.28 * (i + 1), 0.4, 0, 0.14 * (i + 1), 0.6 - i * 0.4, i === 3 ? T : W);
    for (const x of [-0.42, 0.42]) { k.box(0.06, 0.9, 1.6, x, 0.85, 0, W); k.box(0.07, 0.06, 1.65, x, 1.32, 0, T); }
    for (const x of [-0.42, 0.42]) k.box(0.06, 1.0, 0.06, x, 1.6, -0.62, W);
    k.box(0.92, 0.08, 0.5, 0, 2.12, -0.55, '#166534'); k.ball(0.08, 0, 2.25, -0.55, '#d4a017');
  },
  // Ablution row: a low ledge with taps and stools; the user sits on the +z side.
  wudu(k) {
    k.box(2.4, 0.5, 0.25, 0, 0.25, -0.28, '#cbd5e1'); k.box(2.4, 1.1, 0.06, 0, 0.85, -0.37, '#e2e8f0');
    k.box(2.4, 0.06, 0.3, 0, 0.5, -0.24, '#94a3b8');
    for (const x of [-0.9, -0.3, 0.3, 0.9]) {
      k.cyl(0.02, 0.22, x, 0.95, -0.28, STEEL); k.box(0.04, 0.04, 0.12, x, 1.05, -0.24, STEEL);
      k.cyl(0.11, 0.26, x, 0.13, 0.22, '#1d4ed8', 0.13); k.cyl(0.13, 0.02, x, 0.27, 0.22, '#1e40af');
    }
  },
  shoerack(k) {
    k.box(1.4, 0.05, 0.35, 0, 0.88, 0, LIGHTWOOD); for (const y of [0.05, 0.45]) k.box(1.4, 0.04, 0.35, 0, y, 0, LIGHTWOOD);
    for (const x of [-0.68, 0.68]) k.box(0.04, 0.9, 0.35, x, 0.45, 0, WOOD);
    const SHOES = ['#111827', '#78350f', '#f8fafc', '#1d4ed8', '#7c2d12', '#b45309'];
    for (let i = 0; i < 8; i++) k.box(0.13, 0.07, 0.26, -0.5 + (i % 4) * 0.33 + (i > 3 ? 0.08 : 0), i > 3 ? 0.51 : 0.11, 0, SHOES[i % SHOES.length]);
  },
  // Wooden lattice screen between the men's rows and the women's section.
  lattice(k) {
    k.box(2.2, 0.08, 0.1, 0, 0.04, 0, DARKWOOD); k.box(2.2, 0.08, 0.1, 0, 1.86, 0, DARKWOOD);
    for (let x = -1.05; x <= 1.06; x += 0.21) k.box(0.04, 1.8, 0.05, x, 0.95, 0, WOOD);
    for (let y = 0.3; y < 1.8; y += 0.25) k.box(2.15, 0.04, 0.05, 0, y, 0, WOOD);
  },
  shelf2(k) { bookcase(k, 2.4, 0.8, 0, 5, WOOD, [1, -1]); },
  longtable(k) {
    k.box(3.0, 0.06, 1.1, 0, 0.75, 0, LIGHTWOOD); for (const x of [-1.35, 1.35]) k.box(0.08, 0.75, 0.9, x, 0.375, 0, DARKWOOD);
    for (const x of [-1.0, 0, 1.0]) { chairAt(k, x, 0.8, 1, '#7c2d12', DARKWOOD); chairAt(k, x, -0.8, 0, '#7c2d12', DARKWOOD); k.box(0.3, 0.02, 0.22, x - 0.1, 0.79, 0.3, WHITE); k.box(0.2, 0.06, 0.28, x + 0.2, 0.81, -0.3, BOOKS[Math.floor(rnd() * 9)]); }
    for (const x of [-0.5, 0.5]) { k.cyl(0.015, 0.4, x, 0.98, 0, '#166534'); k.cyl(0.03, 0.12, x, 1.2, 0, '#22c55e', 0.12, 12, { emissive: '#bbf7d0', emissiveIntensity: 0.4 }); }
  },
  carrel(k) {
    k.box(1.0, 0.05, 0.6, 0, 0.75, -0.3, LIGHTWOOD); for (const x of [-0.48, 0.48]) k.box(0.04, 1.25, 0.65, x, 0.62, -0.3, '#64748b'); k.box(1.0, 0.5, 0.04, 0, 1.0, -0.6, '#64748b');
    k.box(0.25, 0.15, 0.3, 0.25, 0.85, -0.42, BOOKS[Math.floor(rnd() * 9)]); k.box(0.35, 0.015, 0.25, -0.1, 0.785, -0.2, WHITE); k.cyl(0.05, 0.1, -0.35, 1.15, -0.5, '#facc15', 0.1, 12, { emissive: '#fde68a', emissiveIntensity: 0.6 });
    chairAt(k, 0, 0.25, 1, '#1e40af');
  },
  pcdesk(k) {
    // Rotation 0: the user sits on the -z side looking towards +z.
    k.box(1.2, 0.05, 0.65, 0, 0.75, 0.25, '#e5e7eb'); legs(k, 1.2, 0.6, 0.75, METAL);
    k.box(0.55, 0.36, 0.04, 0, 1.08, 0.42, BLACK); k.box(0.5, 0.31, 0.01, 0, 1.08, 0.395, '#38bdf8', { emissive: '#0284c7', emissiveIntensity: 0.6 }); k.box(0.1, 0.15, 0.08, 0, 0.85, 0.45, BLACK);
    k.box(0.45, 0.02, 0.15, 0, 0.785, 0.15, '#334155'); k.box(0.2, 0.42, 0.42, 0.45, 0.21, 0.3, BLACK);
    chairAt(k, 0, -0.3, 0, '#111827');
  },
  copier(k) { k.box(0.9, 0.9, 0.7, 0, 0.45, 0, '#e5e7eb'); k.box(0.9, 0.12, 0.7, 0, 0.96, 0, '#9ca3af'); k.box(0.3, 0.04, 0.4, 0.55, 0.7, 0, WHITE); k.box(0.2, 0.08, 0.1, -0.25, 1.05, 0.25, '#1e293b'); k.box(0.1, 0.03, 0.06, -0.25, 1.1, 0.25, '#22c55e', { emissive: '#22c55e' }); },
  deskrow(k) {
    k.box(4.0, 0.05, 0.4, 0, 0.75, 0.2, LIGHTWOOD); k.box(4.0, 0.45, 0.04, 0, 0.5, 0.4, DARKWOOD);
    k.box(4.0, 0.05, 0.35, 0, 0.45, -0.22, LIGHTWOOD); k.box(4.0, 0.4, 0.04, 0, 0.7, -0.4, LIGHTWOOD);
    for (const x of [-1.95, 0, 1.95]) { k.box(0.06, 0.75, 0.8, x, 0.375, 0, METAL); }
    for (let x = -1.6; x <= 1.6; x += 0.8) if (rnd() > 0.3) k.box(0.28, 0.01, 0.2, x, 0.78, 0.2, WHITE);
  },
  lectern(k) { k.box(0.55, 1.1, 0.5, 0, 0.55, 0, DARKWOOD); k.box(0.6, 0.05, 0.55, 0, 1.15, 0.02, WOOD); k.cyl(0.01, 0.3, 0.15, 1.3, 0.1, BLACK); k.box(0.3, 0.02, 0.22, -0.05, 1.18, 0.05, WHITE); },
  board(k) {
    k.box(3.0, 1.2, 0.05, 0, 1.5, 0, '#94a3b8'); k.box(2.9, 1.1, 0.02, 0, 1.5, 0.03, WHITE);
    for (let i = 0; i < 5; i++) k.box(0.6 + rnd() * 1.4, 0.04, 0.01, -0.8 + rnd() * 0.3, 1.85 - i * 0.18, 0.045, i === 0 ? '#1d4ed8' : '#334155');
    k.box(2.6, 0.04, 0.08, 0, 0.92, 0.06, '#94a3b8');
  },
  screen(k) { k.box(2.4, 1.5, 0.03, 0, 1.55, 0, WHITE, { emissive: '#e0f2fe', emissiveIntensity: 0.25 }); k.box(2.5, 0.08, 0.08, 0, 2.33, 0, BLACK); k.box(1.0, 0.04, 0.01, 0, 1.9, 0.02, '#1d4ed8'); k.box(1.6, 0.6, 0.01, 0, 1.45, 0.02, '#bae6fd'); },
  odesk(k) {
    // Rotation 0: the worker sits on the -z side and faces +z.
    k.box(1.6, 0.06, 0.8, 0, 0.76, 0.2, DARKWOOD); k.box(0.05, 0.75, 0.75, -0.77, 0.375, 0.2, DARKWOOD); k.box(0.45, 0.75, 0.75, 0.55, 0.375, 0.2, DARKWOOD); k.box(1.5, 0.5, 0.03, 0, 0.45, 0.58, WOOD);
    k.box(0.5, 0.32, 0.04, -0.3, 1.0, 0.4, BLACK); k.box(0.46, 0.28, 0.01, -0.3, 1.0, 0.375, '#60a5fa', { emissive: '#2563eb', emissiveIntensity: 0.4 });
    k.box(0.3, 0.08, 0.22, 0.4, 0.83, 0.15, WHITE); k.box(0.28, 0.04, 0.2, 0.42, 0.89, 0.15, '#fde68a'); k.cyl(0.04, 0.1, 0.1, 0.84, 0.35, '#e11d48');
    k.box(0.55, 0.08, 0.55, 0, 0.5, -0.3, BLACK); k.box(0.55, 0.65, 0.08, 0, 0.85, -0.58, BLACK); k.cyl(0.03, 0.45, 0, 0.23, -0.3, METAL);
  },
  filing(k) { k.box(0.6, 1.3, 0.5, 0, 0.65, 0, '#6b7280'); for (const y of [0.3, 0.7, 1.1]) { k.box(0.56, 0.01, 0.01, 0, y + 0.18, 0.255, '#374151'); k.box(0.16, 0.03, 0.03, 0, y, 0.265, STEEL); } },
  dtable(k) {
    k.cyl(0.6, 0.05, 0, 0.75, 0, '#f5f5f4', 0.6, 20); k.cyl(0.06, 0.72, 0, 0.36, 0, METAL); k.cyl(0.3, 0.03, 0, 0.015, 0, METAL);
    for (const [x, z, f] of [[0, 0.75, 1], [0, -0.75, 0]]) chairAt(k, x, z, f, '#ea580c');
    for (const [x, z] of [[0.2, 0.25], [-0.2, -0.25]]) { k.cyl(0.13, 0.02, x, 0.78, z, WHITE, 0.1); k.cyl(0.09, 0.03, x, 0.8, z, rnd() > 0.5 ? '#ea580c' : '#ca8a04', 0.07); }
    k.cyl(0.035, 0.18, 0.3, 0.86, -0.1, '#7c2d12');
  },
  serve(k) {
    k.box(4.0, 0.9, 0.8, 0, 0.45, 0, STEEL); k.box(4.0, 0.05, 0.85, 0, 0.92, 0, '#6b7280');
    const food = ['#ea580c', '#fafaf9', '#78350f', '#facc15', '#422006', '#166534', '#dc2626'];
    for (let i = 0; i < 7; i++) { k.box(0.5, 0.1, 0.4, -1.65 + i * 0.55, 0.98, -0.05, '#9ca3af'); k.box(0.46, 0.05, 0.36, -1.65 + i * 0.55, 1.02, -0.05, food[i]); }
    k.box(4.0, 0.04, 0.4, 0, 1.45, 0.15, '#e0f2fe', GLASS); for (const x of [-1.95, 1.95]) k.box(0.04, 0.55, 0.04, x, 1.2, 0.15, STEEL);
    k.box(4.0, 0.04, 0.3, 0, 0.7, 0.55, STEEL);
  },
  stove(k) { k.box(1.6, 0.6, 0.9, 0, 0.3, 0, '#3f3f46'); for (const x of [-0.4, 0.4]) { k.cyl(0.36, 0.5, x, 0.85, 0, '#71717a', 0.34, 16); k.cyl(0.36, 0.02, x, 1.1, 0, '#ea580c', 0.36, 16); } },
  prep(k) { k.box(2.0, 0.05, 0.8, 0, 0.9, 0, STEEL); legs(k, 2.0, 0.8, 0.9, STEEL); k.box(2.0, 0.03, 0.7, 0, 0.3, 0, STEEL); for (const x of [-0.6, 0, 0.6]) k.cyl(0.15, 0.12, x, 0.98, 0, ['#16a34a', '#dc2626', '#f97316'][Math.floor(rnd() * 3)], 0.12); },
  stage(k) {
    // Raised white concrete stage with a lectern and steps down to the plaza.
    k.box(5.0, 0.6, 1.6, 0, 0.3, -0.2, '#f1f5f9'); k.box(1.6, 0.3, 0.4, 0, 0.15, 0.8, '#e2e8f0');
    k.box(0.6, 0.9, 0.4, 0, 1.05, -0.4, '#7c4a1e');
  },
  snooker(k) {
    k.box(3.0, 0.2, 1.6, 0, 0.72, 0, '#5b3a1e'); k.box(2.7, 0.04, 1.3, 0, 0.83, 0, '#15803d'); legs(k, 2.6, 1.2, 0.62, '#3f2a14');
    for (const x of [-1.35, 0, 1.35]) for (const z of [-0.66, 0.66]) k.cyl(0.05, 0.006, x, 0.852, z, BLACK); // pockets; scenes.js puts the balls on
  },
  tabletennis(k) { k.box(2.7, 0.06, 1.5, 0, 0.76, 0, '#166534'); k.box(2.7, 0.065, 0.02, 0, 0.765, 0, WHITE); k.box(0.02, 0.15, 1.6, 0, 0.85, 0, '#e5e7eb', { transparent: true, opacity: 0.7 }); legs(k, 2.3, 1.2, 0.76, BLACK); },
  conftable(k) {
    k.box(4.4, 0.07, 1.2, 0, 0.76, 0, DARKWOOD); for (const x of [-1.8, 1.8]) k.box(0.1, 0.74, 0.8, x, 0.37, 0, DARKWOOD);
    for (let x = -1.6; x <= 1.61; x += 0.8) { chairAt(k, x, 0.85, 1, BLACK, BLACK); chairAt(k, x, -0.85, 0, BLACK, BLACK); k.box(0.25, 0.01, 0.2, x, 0.8, 0.35, WHITE); k.cyl(0.03, 0.12, x + 0.2, 0.86, -0.35, '#7dd3fc', 0.03, 8, GLASS); }
    k.box(0.4, 0.15, 0.2, 0, 0.87, 0, '#14532d');
  },
  ballot(k) { k.box(0.6, 0.7, 0.6, 0, 0.35, 0, '#334155'); k.box(0.5, 0.45, 0.5, 0, 0.93, 0, '#e0f2fe', GLASS); k.box(0.2, 0.01, 0.03, 0, 1.16, 0, BLACK); for (let i = 0; i < 6; i++) k.box(0.12, 0.01, 0.08, -0.15 + rnd() * 0.3, 0.72 + i * 0.02, -0.15 + rnd() * 0.3, WHITE); },
  couch(k) { k.box(0.7, 0.65, 1.9, 0, 0.33, 0, '#475569'); k.box(0.65, 0.12, 1.85, 0, 0.71, 0, '#0f766e'); k.box(0.65, 0.2, 0.5, 0, 0.82, -0.65, '#0f766e'); k.box(0.6, 0.01, 1.3, 0, 0.775, 0.25, WHITE); },
  curtain(k) { k.box(0.04, 0.04, 1.8, 0, 2.0, 0, METAL); k.box(0.03, 1.6, 1.7, 0, 1.15, 0, '#99f6e4', { transparent: true, opacity: 0.85 }); },
  medshelf(k) {
    k.box(2.0, 1.9, 0.45, 0, 0.95, 0, WHITE); k.box(1.9, 1.8, 0.02, 0, 0.95, 0.2, '#e0f2fe', GLASS);
    for (let y = 0.3; y < 1.8; y += 0.38) { k.box(1.9, 0.03, 0.42, 0, y - 0.1, 0, '#cbd5e1'); for (let x = -0.85; x < 0.9; x += 0.17) k.box(0.12, 0.12 + rnd() * 0.12, 0.15, x, y, 0.05, ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', WHITE][Math.floor(rnd() * 5)]); }
    k.box(0.3, 0.3, 0.02, 0.7, 1.75, 0.22, '#16a34a'); k.box(0.1, 0.24, 0.02, 0.7, 1.75, 0.23, WHITE); k.box(0.24, 0.1, 0.02, 0.7, 1.75, 0.23, WHITE);
  },
  seats(k) { for (let i = 0; i < 4; i++) chairAt(k, -0.9 + i * 0.6, 0, 0, '#0369a1'); k.box(2.4, 0.04, 0.04, 0, 0.2, 0, METAL); },
  podium(k) { k.box(1.2, 0.2, 0.8, 0, 0.1, 0, DARKWOOD); k.box(0.6, 1.1, 0.45, 0, 0.75, 0.05, '#166534'); k.box(0.55, 0.15, 0.1, 0, 0.95, 0.3, '#facc15'); k.cyl(0.01, 0.3, 0.12, 1.45, 0.1, BLACK); k.ball(0.04, 0.12, 1.62, 0.12, BLACK); },
  flag(k) { k.cyl(0.03, 2.3, 0, 1.15, 0, '#d4d4d8'); k.cyl(0.15, 0.06, 0, 0.03, 0, '#3f3f46'); for (const [x, c] of [[0.12, '#15803d'], [0.32, WHITE], [0.52, '#15803d']]) k.box(0.2, 0.42, 0.01, x, 1.98, 0, c); k.ball(0.05, 0, 2.33, 0, '#facc15'); },
  gametable(k) { k.box(0.8, 0.05, 0.8, 0, 0.7, 0, LIGHTWOOD); k.cyl(0.05, 0.7, 0, 0.35, 0, METAL); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) k.box(0.1, 0.005, 0.1, -0.15 + i * 0.1, 0.728, -0.15 + j * 0.1, BLACK); for (const z of [-0.45, 0.45]) k.cyl(0.15, 0.45, 0, 0.225, z, '#7c2d12'); },
  turnstile(k) { for (const x of [-0.35, 0.35]) k.box(0.1, 0.95, 0.4, x, 0.475, 0, STEEL); k.box(0.6, 0.03, 0.03, 0, 0.85, 0.1, STEEL); },
  cylinder(k) { k.cyl(0.17, 0.55, 0, 0.3, 0, '#16a34a'); k.cyl(0.06, 0.1, 0, 0.62, 0, '#a3a3a3'); },
  studio(k) {
    k.box(2.0, 0.06, 0.8, 0, 0.76, -0.1, BLACK); legs(k, 2.0, 0.8, 0.76, METAL); k.box(1.0, 0.1, 0.4, 0, 0.84, -0.2, '#334155');
    for (let i = 0; i < 8; i++) k.box(0.03, 0.02, 0.12, -0.4 + i * 0.11, 0.9, -0.2, i % 3 ? '#e5e7eb' : '#ef4444');
    for (const x of [-0.6, 0.6]) { k.cyl(0.01, 0.4, x, 1.0, 0.1, BLACK); k.cyl(0.04, 0.12, x, 1.25, 0.1, '#475569'); chairAt(k, x, 0.55, 1, BLACK, BLACK); }
    k.box(0.5, 0.3, 0.04, 0, 1.1, -0.45, BLACK); k.box(0.3, 0.12, 0.02, 0, 1.6, -0.48, '#dc2626', { emissive: '#dc2626', emissiveIntensity: 0.8 });
  },
  generator(k) { k.box(0.9, 0.5, 0.6, 0, 0.35, 0, '#b91c1c'); k.box(0.96, 0.05, 0.66, 0, 0.64, 0, BLACK); k.box(0.3, 0.3, 0.02, 0.2, 0.36, 0.31, '#facc15'); k.cyl(0.12, 0.3, -0.25, 0.4, 0.2, STEEL); for (const x of [-0.35, 0.35]) k.box(0.1, 0.1, 0.6, x, 0.05, 0, BLACK); },
  blockpile(k) { for (let y = 0; y < 4; y++) for (let x = 0; x < 4 - (y === 3 ? 2 : 0); x++) for (const z of [-0.25, 0.25]) k.box(0.42, 0.2, 0.46, -0.66 + x * 0.44, 0.12 + y * 0.22, z, (x + y) % 2 ? '#a8a29e' : '#b8b2ab'); },
  kerosene(k) {
    k.box(1.2, 0.05, 0.6, 0, 0.7, 0, LIGHTWOOD); legs(k, 1.2, 0.6, 0.7, DARKWOOD);
    k.cyl(0.16, 0.14, -0.25, 0.79, 0, '#1d4ed8'); k.cyl(0.13, 0.05, -0.25, 0.9, 0, '#27272a'); k.cyl(0.17, 0.2, -0.25, 1.03, 0, '#a1a1aa', 0.15);
    k.cyl(0.12, 0.18, 0.3, 0.82, 0.05, '#dc2626', 0.1); k.box(0.25, 0.3, 0.18, 0.35, 0.87, -0.15, '#eab308');
  },
  drum(k) { k.cyl(0.33, 0.9, 0, 0.45, 0, '#1d4ed8', 0.33, 16); for (const y of [0.2, 0.7]) k.cyl(0.335, 0.04, 0, y, 0, '#1e3a8a', 0.335, 16); k.cyl(0.3, 0.02, 0, 0.91, 0, '#38bdf8'); },
  stall(k) {
    // Mama put: food pots on a table under an umbrella, seller behind (+z side is the back).
    k.box(2.4, 0.05, 1.0, 0, 0.8, 0, LIGHTWOOD); legs(k, 2.3, 0.9, 0.8, DARKWOOD); k.box(2.4, 0.7, 0.03, 0, 0.45, -0.5, '#b45309');
    for (const [x, c] of [[-0.8, '#ea580c'], [-0.25, '#fef3c7'], [0.3, '#7c2d12'], [0.85, '#166534']]) { k.cyl(0.24, 0.3, x, 0.98, 0.1, '#71717a', 0.2); k.cyl(0.22, 0.02, x, 1.13, 0.1, c); }
    k.box(0.25, 0.04, 0.3, -0.6, 0.84, -0.3, WHITE); k.box(0.25, 0.04, 0.3, 0.6, 0.84, -0.3, WHITE);
    k.cyl(0.03, 2.3, 0, 1.15, 0.3, METAL); k.cyl(1.25, 0.25, 0, 2.35, 0.3, '#dc2626', 0.05, 8); k.cyl(0.9, 0.26, 0, 2.36, 0.3, '#facc15', 0.05, 8);
    k.box(0.5, 0.3, 0.02, 0, 0.6, -0.52, WHITE);
  },
  kiosk(k) {
    k.box(2.4, 2.2, 1.4, 0, 1.1, 0, '#0e7490'); k.box(1.8, 0.8, 0.05, 0, 1.4, -0.7, '#0f172a'); k.box(2.0, 0.06, 0.3, 0, 1.0, -0.82, LIGHTWOOD);
    for (let i = 0; i < 6; i++) k.box(0.2, 0.25, 0.15, -0.7 + i * 0.28, 1.2, -0.6, BOOKS[i]);
    k.box(2.4, 0.35, 0.05, 0, 2.05, -0.72, '#facc15'); k.box(1.4, 0.12, 0.01, 0, 2.05, -0.75, '#b91c1c'); k.box(2.6, 0.06, 1.0, 0, 2.25, -0.9, '#334155');
  },
  mstall(k) {
    k.box(2.2, 0.05, 1.1, 0, 0.75, 0, LIGHTWOOD); legs(k, 2.1, 1.0, 0.75, DARKWOOD);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const c = ['#dc2626', '#16a34a', '#f59e0b', '#7c2d12', '#facc15'][(i + j) % 5]; for (let m = 0; m < 3; m++) k.ball(0.07, -0.85 + i * 0.42 + (m - 1) * 0.07, 0.84 + (m === 1 ? 0.06 : 0), -0.2 + j * 0.4, c); }
    k.box(0.4, 0.3, 0.3, 0.9, 0.95, 0.35, '#a16207');
    for (const x of [-1.05, 1.05]) k.box(0.05, 1.5, 0.05, x, 1.5, 0.5, DARKWOOD); k.box(2.3, 0.04, 1.3, 0, 2.25, 0.1, '#1d4ed8');
  },
  booth(k) { k.box(1.2, 2.2, 1.2, 0, 1.1, 0, '#0f766e'); k.box(0.7, 1.9, 0.03, 0, 1.0, 0.6, '#134e4a'); k.box(0.7, 0.25, 0.02, 0, 2.0, 0.62, WHITE); k.box(0.06, 0.06, 0.04, 0.25, 1.0, 0.63, '#facc15'); k.box(0.5, 0.15, 0.02, 0, 1.6, 0.63, '#ef4444'); },
  keke(k) {
    // Tricycle taxi (keke napep), nose towards +z.
    const y = '#facc15', g = '#15803d';
    k.box(1.2, 0.35, 1.7, 0, 0.45, -0.15, y); k.box(1.2, 0.08, 1.8, 0, 1.75, -0.15, g); k.box(1.0, 0.6, 0.4, 0, 0.85, 0.85, y); k.box(0.9, 0.5, 0.03, 0, 1.3, 0.75, '#bae6fd', GLASS);
    for (const x of [-0.58, 0.58]) { k.box(0.05, 1.1, 0.05, x, 1.2, 0.6, BLACK); k.box(0.05, 1.1, 0.05, x, 1.2, -0.95, BLACK); }
    k.box(1.0, 0.45, 0.6, 0, 0.85, -0.6, '#1f2937'); k.box(1.0, 0.1, 0.6, 0, 0.65, -0.6, '#7f1d1d');
    for (const [x, z] of [[-0.55, -0.7], [0.55, -0.7], [0, 1.0]]) { const w = k.cyl(0.22, 0.12, x, 0.22, z, BLACK, 0.22, 14); w.rotation.z = Math.PI / 2; }
    k.box(0.5, 0.04, 0.04, 0, 1.05, 1.0, METAL);
  },
  tree(k) { k.cyl(0.14, 1.6, 0, 0.8, 0, '#6b4423', 0.2); k.ball(0.75, 0, 2.1, 0, '#2f7d32'); k.ball(0.55, 0.35, 2.55, 0.1, '#3f9142'); k.ball(0.5, -0.35, 2.45, -0.1, '#276b2a'); },
  goal(k) { for (const x of [-1.25, 1.25]) k.box(0.08, 1.4, 0.08, x, 0.7, 0.4, WHITE); k.box(2.58, 0.08, 0.08, 0, 1.4, 0.4, WHITE); k.box(2.5, 1.35, 0.02, 0, 0.68, -0.4, '#e5e7eb', { transparent: true, opacity: 0.45 }); for (const x of [-1.25, 1.25]) k.box(0.02, 1.35, 0.8, x, 0.68, 0, '#e5e7eb', { transparent: true, opacity: 0.45 }); },
  stands(k) {
    for (let i = 0; i < 3; i++) { k.box(5.0, 0.3 + i * 0.4, 0.6, 0, (0.3 + i * 0.4) / 2, 0.6 - i * 0.6, '#9ca3af'); for (let x = -2.2; x <= 2.21; x += 0.55) k.box(0.42, 0.06, 0.35, x, 0.33 + i * 0.4, 0.6 - i * 0.6, ['#15803d', '#facc15', WHITE][i]); }
    k.box(5.0, 0.08, 0.05, 0, 1.6, -0.9, METAL); for (let x = -2.4; x <= 2.41; x += 1.2) k.box(0.05, 1.6, 0.05, x, 0.8, -0.9, METAL);
  },
  ball(k) { k.ball(0.12, 0, 0.12, 0, WHITE); k.box(0.06, 0.06, 0.06, 0.05, 0.2, 0.06, BLACK); },
  cone(k) { k.cyl(0.02, 0.35, 0, 0.18, 0, '#f97316', 0.13); k.box(0.3, 0.03, 0.3, 0, 0.015, 0, '#f97316'); },
  barrier(k) { k.box(3.0, 0.1, 0.1, 0, 1.0, 0, '#dc2626'); for (let x = -1.2; x <= 1.21; x += 0.6) k.box(0.3, 0.105, 0.105, x, 1.0, 0, WHITE); },
  gatepost(k) { k.box(0.6, 1.2, 0.6, 0, 0.6, 0, '#e7e5e4'); k.box(0.3, 0.3, 0.3, 0, 1.35, 0, '#15803d'); },
  suya(k) {
    k.box(1.6, 0.6, 0.6, 0, 0.3, 0, '#3f3f46'); k.box(1.4, 0.05, 0.5, 0, 0.62, 0, '#ea580c', { emissive: '#ea580c', emissiveIntensity: 0.7 });
    for (let x = -0.55; x <= 0.56; x += 0.18) k.box(0.05, 0.05, 0.55, x, 0.7, 0, '#7c2d12');
    k.box(0.8, 0.04, 0.4, 0, 0.62, 0.55, LIGHTWOOD); k.box(0.5, 0.03, 0.2, 0, 0.66, 0.55, WHITE); k.box(0.15, 0.8, 0.15, 0.7, 0.9, -0.1, '#a8a29e', { transparent: true, opacity: 0.35 });
  },
  pos(k) {
    k.box(1.4, 0.05, 0.8, 0, 0.75, 0, '#1d4ed8'); legs(k, 1.3, 0.7, 0.75, METAL); k.box(0.2, 0.06, 0.3, -0.3, 0.8, 0, BLACK); k.box(0.16, 0.01, 0.1, -0.3, 0.835, -0.05, '#22c55e', { emissive: '#22c55e' });
    k.box(0.3, 0.2, 0.25, 0.35, 0.87, 0, '#fafafa'); k.cyl(0.03, 2.1, 0.55, 1.05, 0.3, METAL); k.cyl(1.0, 0.2, 0.55, 2.1, 0.3, '#16a34a', 0.05, 8); k.box(1.2, 0.3, 0.02, 0, 0.45, -0.4, '#facc15');
  },
  fan(k) { k.cyl(0.15, 0.05, 0, 0.03, 0, BLACK); k.cyl(0.02, 1.0, 0, 0.5, 0, METAL); for (let i = 0; i < 3; i++) { const b = k.box(0.08, 0.02, 0.32, 0, 1.05, 0, '#38bdf8'); b.rotation.y = i * 2.09; b.translateZ(0.16); } k.cyl(0.08, 0.1, 0, 1.05, 0, METAL); },
  banner(k) { k.box(2.4, 0.9, 0.03, 0, 1.75, 0, '#166534'); k.box(2.2, 0.12, 0.01, 0, 1.95, 0.02, '#facc15'); k.box(1.6, 0.08, 0.01, 0, 1.7, 0.02, WHITE); k.box(1.2, 0.08, 0.01, 0, 1.52, 0.02, WHITE); },
  stairs(k) {
    // Rises towards -z from the corridor up to the next floor.
    const n = 12, run = 3.6 / n, rise = 2.8 / n;
    for (let i = 0; i < n; i++) k.box(1.6, rise * (i + 1), run, 0, rise * (i + 1) / 2, 1.8 - run * (i + 0.5), i % 2 ? '#a8a29e' : '#d6d3d1');
    for (const x of [-0.85, 0.85]) { const r = k.box(0.05, 0.05, 3.9, x, 1.9, -0.05, DARKWOOD); r.rotation.x = Math.atan2(2.8, 3.6); for (let i = 0; i < 6; i++) k.box(0.04, 0.9, 0.04, x, 0.45 + i * 0.47, 1.6 - i * 0.65, METAL); }
    k.box(0.5, 0.25, 0.02, 0, 0.6, 1.85, '#15803d'); k.box(0.12, 0.12, 0.01, 0, 0.6, 1.865, WHITE);
  },
  stairsdown(k) {
    const n = 8, run = 3.6 / n;
    // A stairwell opening: steps drawn darker as they drop away towards the back.
    k.box(1.8, 0.03, 3.6, 0, 0.03, 0, '#44403c');
    for (let i = 0; i < n; i++) { const c = new THREE.Color('#d6d3d1').lerp(new THREE.Color('#57534e'), i / n); k.box(1.6, 0.02, run * 0.85, 0, 0.055, 1.8 - run * (i + 0.5), '#' + c.getHexString()); }
    for (const x of [-0.9, 0.9]) { k.box(0.05, 0.05, 3.6, x, 0.95, 0, DARKWOOD); for (let i = 0; i < 5; i++) k.box(0.04, 0.95, 0.04, x, 0.475, -1.7 + i * 0.85, METAL); }
    k.box(1.8, 0.05, 0.05, 0, 0.95, -1.78, DARKWOOD);
    k.box(0.5, 0.25, 0.02, 0, 0.6, 1.85, '#15803d'); k.box(0.12, 0.12, 0.01, 0, 0.6, 1.865, WHITE);
  },
};

// Night club furniture. The dance floor and the building outside are drawn by club-stage.js.
const LED = (c, n = 1.4) => ({ emissive: c, emissiveIntensity: n });
Object.assign(B, {
  clubfront() {}, dancefloor() {},
  clubbar(k) { k.box(7, 1.0, 0.62, 0, 0.5, 0.05, '#1c1326'); k.box(7, 0.07, 0.8, 0, 1.04, 0, '#0b0910', { roughness: 0.15 }); for (let i = 0; i < 7; i++) k.box(0.82, 0.62, 0.03, -3 + i, 0.5, 0.37, '#35214f'); for (const x of [-2.6, -0.9, 1.4, 2.8]) { k.cyl(0.035, 0.12, x, 1.14, 0.12, '#fbcfe8', 0.025); k.cyl(0.04, 0.26, x + 0.3, 1.2, -0.1, '#7f1d1d'); } },
  bottlewall(k) { k.box(7, 2.2, 0.08, 0, 1.1, -0.14, '#140e1f'); for (let y = 0; y < 4; y++) { k.box(6.8, 0.04, 0.32, 0, 0.62 + y * 0.42, 0, '#2a1b3f'); k.box(6.8, 0.02, 0.02, 0, 0.6 + y * 0.42, 0.16, '#f0abfc', LED('#e879f9', 1.1)); for (let i = 0; i < 22; i++) k.cyl(0.045, 0.27, -3.2 + i * 0.305, 0.78 + y * 0.42, 0, ['#14532d', '#7f1d1d', '#ca8a04', '#e2e8f0', '#1e3a8a', '#9a3412'][(i * 5 + y * 3) % 6], 0.05, 8, { roughness: 0.2 }); } },
  barstool(k) { k.cyl(0.19, 0.08, 0, 0.74, 0, '#7f1d3f'); k.cyl(0.03, 0.7, 0, 0.36, 0, STEEL); k.cyl(0.18, 0.03, 0, 0.02, 0, STEEL); },
  djbooth(k) { k.box(2.6, 1.05, 0.8, 0, 0.52, 0, '#0f0b18'); k.box(2.4, 0.8, 0.02, 0, 0.5, 0.41, '#c084fc', LED('#a855f7', 0.9)); k.box(2.0, 0.06, 0.5, 0, 1.09, 0, '#1f2937'); for (const x of [-0.62, 0.62]) { k.cyl(0.21, 0.03, x, 1.14, 0, '#0b0b0f', 0.21, 20); k.cyl(0.05, 0.035, x, 1.145, 0, '#facc15'); } for (let i = 0; i < 5; i++) k.box(0.05, 0.03, 0.05, -0.2 + i * 0.1, 1.13, 0.1, '#22d3ee', LED('#22d3ee')); },
  speaker(k) { k.box(1.0, 2.3, 0.75, 0, 1.15, 0, '#0c0c10'); for (const [y, r] of [[0.55, 0.36], [1.32, 0.36], [1.95, 0.18]]) { const c = k.cyl(r, 0.04, 0, y, 0.38, '#27272a', r, 20); c.rotation.x = Math.PI / 2; const d = k.cyl(r * 0.4, 0.06, 0, y, 0.39, '#52525b', r * 0.4, 16); d.rotation.x = Math.PI / 2; } },
  hightable(k) { k.cyl(0.34, 0.05, 0, 1.02, 0, '#0b0910', 0.34, 20); k.cyl(0.04, 1.0, 0, 0.5, 0, STEEL); k.cyl(0.24, 0.03, 0, 0.02, 0, STEEL); k.cyl(0.035, 0.13, 0.12, 1.11, 0.05, '#fb7185', 0.025); k.cyl(0.035, 0.13, -0.1, 1.11, -0.08, '#fde68a', 0.025); k.cyl(0.05, 0.08, 0, 1.08, 0.14, '#fbbf24', 0.05, 10, LED('#fbbf24')); },
  vipsofa(k) { const c = '#4c1d95', d = '#6d28d9'; k.box(2.6, 0.42, 1.0, 0, 0.24, 0, c); k.box(2.6, 0.72, 0.24, 0, 0.72, -0.38, c); for (const x of [-1.2, 1.2]) k.box(0.2, 0.62, 1.0, x, 0.42, 0, c); for (const x of [-0.72, 0, 0.72]) k.box(0.68, 0.1, 0.66, x, 0.5, 0.1, d); k.box(2.6, 0.03, 0.03, 0, 0.05, 0.5, '#f0abfc', LED('#e879f9', 1.2)); for (let i = 0; i < 5; i++) k.ball(0.03, -1 + i * 0.5, 0.82, -0.25, '#fcd34d'); },
  viptable(k) { k.box(1.4, 0.06, 0.7, 0, 0.44, 0, '#0b0910', { roughness: 0.15 }); k.box(1.2, 0.38, 0.5, 0, 0.21, 0, '#c9a24a'); k.cyl(0.15, 0.24, 0.35, 0.59, 0, '#cbd5e1', 0.12); k.cyl(0.045, 0.32, 0.35, 0.78, 0, '#14532d', 0.055); for (const x of [-0.45, -0.2, 0]) k.cyl(0.035, 0.14, x, 0.54, 0.1, '#fde68a', 0.02); },
  photowall(k) { k.box(2.6, 2.1, 0.06, 0, 1.05, 0, '#111827'); for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) k.box(0.36, 0.34, 0.01, -1.05 + x * 0.42, 0.3 + y * 0.4, 0.04, (x + y) % 2 ? '#c9a24a' : '#7c3aed'); for (const x of [-1.3, 1.3]) k.box(0.05, 2.1, 0.05, x, 1.05, 0.05, '#fff7ed', LED('#fff1d6', 1.6)); },
  spraymat(k) { k.box(2.0, 0.02, 0.8, 0, 0.02, 0, '#c9a24a'); },
  ropepost(k) { for (const x of [-0.6, 0.6]) { k.cyl(0.05, 0.95, x, 0.48, 0, '#c9a24a'); k.cyl(0.13, 0.04, x, 0.02, 0, '#c9a24a'); k.ball(0.07, x, 0.98, 0, '#e7c66b'); } k.box(1.2, 0.06, 0.06, 0, 0.78, 0, '#7f1d1d'); },
  firebowl(k) { k.cyl(0.55, 0.3, 0, 0.16, 0, '#57534e', 0.4); k.cyl(0.46, 0.06, 0, 0.32, 0, '#ea580c', 0.46, 16, { emissive: '#ea580c', emissiveIntensity: 1.8 }); for (const [x, z, h] of [[0, 0, 0.6], [0.16, 0.1, 0.4], [-0.15, 0.08, 0.44]]) k.cyl(0.01, h, x, 0.34 + h / 2, z, '#fb923c', 0.13, 8, { emissive: '#ea580c', emissiveIntensity: 2.2 }); },
  palmpot(k) { k.cyl(0.32, 0.5, 0, 0.25, 0, '#c9a24a', 0.22); k.cyl(0.07, 1.7, 0, 1.3, 0, '#7c5a3a', 0.1); for (let i = 0; i < 7; i++) { const a = i * 0.9, l = k.box(0.95, 0.03, 0.2, Math.sin(a) * 0.42, 2.15, Math.cos(a) * 0.42, i % 2 ? '#166534' : '#15803d'); l.rotation.set(0, a - Math.PI / 2, 0.32); } k.cyl(0.05, 0.04, 0.2, 0.52, 0.2, '#fde68a', 0.05, 8, LED('#fbbf24')); },
});
Object.assign(B, THING_MODELS);
// Power cuts: screens, lamps and machines go dark; fire (the suya grill) keeps glowing.
export function setScreens(on, dark = 1) {
  for (const m of mats.values()) {
    if (m.emissive.getHexString() === 'ffe9a8') { m.emissiveIntensity = on ? 2.6 * dark : 0; continue; } // street lamps: only after dark
    if (m.emissive.getHex() === 0 || m.emissive.getHexString() === 'ea580c') continue;
    m.userData.base ??= m.emissiveIntensity;
    m.emissiveIntensity = on ? m.userData.base : 0;
  }
}
export function buildItem(kind, index = 0) {
  if (kind.startsWith('car:')) return makeCar(kind.split(':')[1], kind.split(':')[2], 0.92);
  const g = new THREE.Group();
  seed = 1 + index * 7919 + kind.length * 31;
  (B[kind] || B.plant)(kit(g));
  return g;
}
export const FURNITURE_KINDS = Object.keys(B);
