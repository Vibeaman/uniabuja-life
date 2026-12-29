// One 3D design per campus building, based on how UniAbuja's buildings are described:
// the courtyard Senate with sun-shading fins, the glass-fronted library, the Faculty of Law's
// portico and Lady Justice statue, hostel blocks with open corridors, louvre windows, water
// tanks and laundry, the clinic with its hipped roof and ambulance, and so on.
// Stylized game models, not surveyed buildings. Every design faces +z (its door) and is rotated
// to the real door direction; meshes are merged per material so each building stays cheap.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const FLOOR = 3.5, BAY = 3;

// ---------- textures and materials ----------
const texCache = new Map(), matCache = new Map();
function canvasTex(key, w, h, draw, repeat = true) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texCache.set(key, t);
  return t;
}
const col = (c) => new THREE.Color(c);
export function mat(color, o = {}) {
  const key = `${new THREE.Color(color).getHexString()}|${JSON.stringify(o)}`;
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o }));
  return matCache.get(key);
}
const shade = (hex, k) => { const c = col(hex); c.multiplyScalar(k); return `#${c.getHexString()}`; };

// One tile = one bay (3 m) by one floor (3.5 m). The corners stay plain wall colour so roofs
// and floors (mapped to a corner) read as solid.
// Only the glass lights up at night, brighter near the ceiling bulb.
const lit = (key, panes) => canvasTex(key + ':lit', 128, 128, (g, W, H) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  for (const [x0, y0, x1, y1] of panes) { const s = g.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, '#fff'); s.addColorStop(1, '#8a8a8a'); g.fillStyle = s; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect((x0 + x1) / 2 - 1.5, y0, 3, y1 - y0); }
});
function facade(style, wall, glass = '#2d4756', extra = {}) {
  const key = `f:${style}:${wall}:${glass}:${JSON.stringify(extra)}`;
  if (matCache.has(key)) return matCache.get(key);
  const panes = style === 'ribbon' ? [[0, 34, 128, 88]] : style === 'glass' ? [[6, 6, 122, 104]] : [];
  const t = canvasTex(key, 128, 128, (g, W, H) => {
    g.fillStyle = wall; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(0, H - 6, W, 6); // floor line
    const win = (x0, y0, x1, y1) => {
      panes.push([x0, y0, x1, y1]);
      g.fillStyle = shade(wall, 0.72); g.fillRect(x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 7);
      g.fillStyle = glass; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x0, y0, (x1 - x0) * 0.3, y1 - y0);
    };
    if (style === 'punched') win(34, 30, 94, 92);
    if (style === 'louvre' || style === 'hostel') {
      win(30, 32, 98, 94);
      g.strokeStyle = 'rgba(220,230,235,0.55)'; g.lineWidth = 2;
      for (let y = 38; y < 92; y += 7) { g.beginPath(); g.moveTo(30, y); g.lineTo(98, y); g.stroke(); }
      if (style === 'hostel') { g.strokeStyle = '#3a3a3a'; g.lineWidth = 2; for (let x = 36; x < 98; x += 10) { g.beginPath(); g.moveTo(x, 32); g.lineTo(x, 94); g.stroke(); } g.beginPath(); g.moveTo(30, 62); g.lineTo(98, 62); g.stroke(); }
    }
    if (style === 'ribbon') {
      g.fillStyle = glass; g.fillRect(0, 34, W, 54);
      g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(0, 34, W, 14);
      g.fillStyle = shade(wall, 0.85); for (let x = 0; x <= W; x += 32) g.fillRect(x - 2, 34, 4, 54);
    }
    if (style === 'glass') {
      g.fillStyle = glass; g.fillRect(6, 6, W - 12, H - 30);
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(6, 6, (W - 12) * 0.35, H - 30);
      g.fillStyle = wall; g.fillRect(W / 2 - 2, 6, 4, H - 30); g.fillRect(6, H / 2 - 14, W - 12, 3);
    }
    if (style === 'fins') {
      win(36, 30, 92, 96);
      g.fillStyle = shade(wall, 1.06); g.fillRect(0, 0, 16, H); g.fillRect(W - 16, 0, 16, H);
      g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(16, 0, 6, H); g.fillRect(W - 22, 0, 6, H);
    }
    if (style === 'brick') {
      for (let y = 0; y < H; y += 8) for (let x = (y / 8) % 2 ? -8 : 0; x < W; x += 16) { g.fillStyle = (x + y) % 3 ? '#a4523a' : '#b5634a'; g.fillRect(x + 1, y + 1, 14, 6); }
      g.fillStyle = wall; g.fillRect(0, 0, 8, 8);
      win(36, 32, 92, 94);
    }
    g.fillStyle = wall; g.fillRect(0, 0, 6, 6); // plain corner for roofs and floors
  });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, ...(panes.length ? { emissive: col('#ffd28a'), emissiveIntensity: 0, emissiveMap: lit(key, panes) } : {}) });
  if (panes.length) m.userData.glow = extra.glow ? 0.9 : 0.6;
  matCache.set(key, m);
  return m;
}

// ---------- geometry helpers ----------
function facadeUV(geo, w, h, d) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const f = Math.floor(i / 4);
    if (f === 2 || f === 3) { uv.setXY(i, 0.02, 0.98); continue; }
    const span = f < 2 ? d : w;
    uv.setXY(i, uv.getX(i) * span / BAY, uv.getY(i) * h / FLOOR);
  }
  return geo;
}
function gableGeo(w, d, rise) {
  const s = new THREE.Shape();
  s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, rise); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  g.rotateY(Math.PI / 2); g.translate(-w / 2, 0, 0);
  return g;
}
function hipGeo(w, d, rise) {
  const g = new THREE.ConeGeometry(Math.SQRT1_2, rise, 4, 1);
  g.rotateY(Math.PI / 4); g.scale(w, 1, d); g.translate(0, rise / 2, 0);
  return g;
}

// A small builder bound to one building: local coords, +z is the front.
function kit(g) {
  const add = (geo, m, x = 0, y = 0, z = 0, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  return {
    add,
    box: (w, h, d, m, x, y, z, ry) => add(new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, ry),
    block: (w, h, d, m, x, y, z) => add(facadeUV(new THREE.BoxGeometry(w, h, d), w, h, d), m, x, y + h / 2, z),
    cyl: (r1, r2, h, m, x, y, z, seg = 12) => add(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y + h / 2, z),
    drum: (r, h, m, x, y, z, seg = 20) => { const geo = new THREE.CylinderGeometry(r, r, h, seg, 1, true), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * r / BAY, uv.getY(i) * h / FLOOR); return add(geo, m, x, y + h / 2, z); },
    slab: (w, d, m, x, y, z, t = 0.35) => add(new THREE.BoxGeometry(w, t, d), m, x, y + t / 2, z),
    hip: (w, d, rise, m, x, y, z) => add(hipGeo(w, d, rise), m, x, y, z),
    gable: (w, d, rise, m, x, y, z) => add(gableGeo(w, d, rise), m, x, y, z),
  };
}

// ---------- shared props ----------
const STEEL = '#6b7280', TANK = '#1f2937', WHITE = '#f8fafc';
function tank(k, x, y, z, color = TANK) {
  for (const [a, b] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) k.box(0.08, 1.4, 0.08, mat(STEEL), x + a, y, z + b);
  k.slab(1.4, 1.4, mat(STEEL), x, y + 1.4, z, 0.1);
  k.cyl(0.62, 0.62, 1.5, mat(color, { roughness: 0.5 }), x, y + 1.5, z, 14);
  k.cyl(0.25, 0.25, 0.15, mat(color, { roughness: 0.5 }), x, y + 3, z, 10);
}
const ac = (k, x, y, z) => { k.box(0.9, 0.6, 0.5, mat('#e5e7eb'), x, y, z); k.box(0.5, 0.5, 0.05, mat('#9ca3af'), x - 0.1, y + 0.05, z + 0.26); };
function parapet(k, w, d, y, m, x = 0, z = 0) {
  k.slab(w + 0.4, d + 0.4, m, x, y, z, 0.3);
  k.box(w + 0.4, 0.6, 0.2, m, x, y + 0.3, z + d / 2 + 0.1); k.box(w + 0.4, 0.6, 0.2, m, x, y + 0.3, z - d / 2 - 0.1);
  k.box(0.2, 0.6, d + 0.4, m, x + w / 2 + 0.1, y + 0.3, z); k.box(0.2, 0.6, d + 0.4, m, x - w / 2 - 0.1, y + 0.3, z);
}
function entrance(k, w, d, h, front, opts = {}) {
  const z = d / 2;
  k.box(opts.door || 2.6, opts.doorH || 3, 0.2, mat('#1c2a33', { roughness: 0.3 }), 0, 0, z + 0.02); // glass doors
  k.box(0.08, opts.doorH || 3, 0.24, mat(STEEL), 0, 0, z + 0.04);
  for (let i = 0; i < 3; i++) k.box((opts.door || 2.6) + 2 - i * 0.4, 0.15, 1.2 - i * 0.3, mat('#d6d3d1'), 0, i * 0.15, z + 0.7 - i * 0.15);
  if (opts.canopy !== false) k.slab(opts.canopyW || 5, opts.canopyD || 2.4, front, 0, (opts.doorH || 3) + 0.4, z + (opts.canopyD || 2.4) / 2, 0.3);
}
function signTex(text, bg, fg, w = 512, h = 96, font = 64) {
  return canvasTex(`s:${text}:${bg}:${fg}`, w, h, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `800 ${font}px system-ui, sans-serif`;
    let f = font; while (g.measureText(text).width > W - 24 && f > 14) { f -= 2; g.font = `800 ${f}px system-ui, sans-serif`; }
    g.fillText(text, W / 2, H / 2 + 2);
  }, false);
}
function sign(k, text, w, h, x, y, z, bg = '#0b5a35', fg = '#fff') {
  const t = signTex(text, bg, fg);
  const m = mat('#ffffff', { map: t, roughness: 0.6 });
  k.box(w, h, 0.12, m, x, y, z);
}
const flagTex = (a, b) => canvasTex(`flag:${a}${b}`, 96, 48, (g) => { g.fillStyle = a; g.fillRect(0, 0, 96, 48); g.fillStyle = b; g.fillRect(32, 0, 32, 48); }, false);
function flagpole(k, x, z, colors = ['#008751', '#ffffff']) {
  k.cyl(0.06, 0.08, 7, mat('#cbd5e1'), x, 0, z, 8);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), mat('#ffffff', { map: flagTex(...colors), side: THREE.DoubleSide }));
  f.position.set(x + 0.95, 6.4, z); k.add(f.geometry, f.material, f.position.x, f.position.y, f.position.z);
}
function laundry(k, w, y, z) {
  const cloths = ['#e11d48', '#2563eb', '#f59e0b', '#16a34a', '#f8fafc', '#7c3aed'];
  k.box(w, 0.03, 0.03, mat('#d1d5db'), 0, y + 1.6, z);
  for (let x = -w / 2 + 0.6, i = 0; x < w / 2 - 0.4; x += 0.75 + ((i * 37) % 5) * 0.12, i++) {
    if ((i * 7) % 5 === 0) continue;
    k.box(0.55, 0.7 + (i % 3) * 0.15, 0.03, mat(cloths[i % cloths.length]), x, y + 0.85 - (i % 3) * 0.15, z);
  }
}
function railing(k, w, y, z, m) {
  k.box(w, 0.08, 0.08, m, 0, y + 1, z);
  for (let x = -w / 2; x <= w / 2 + 0.01; x += 0.6) k.box(0.05, 1, 0.05, m, x, y, z);
}

// ---------- designs ----------
const D = {};

D.senate = (k, W, Dp, L) => {
  // Like the real Senate Building: white wings with long window bands and a green pyramid-roofed entrance pavilion.
  const wall = '#f3f2ee', green = mat('#15803d', { roughness: 0.55 }), white = mat('#fbfaf7'), trim = mat('#d6d3d1');
  const wings = facade('punched', wall, '#24414f');
  const wing = (W - 7) / 2;
  for (const s of [-1, 1]) { k.block(wing, 11, Dp, wings, s * (W / 2 - wing / 2), 0, 0); parapet(k, wing, Dp, 11, trim, s * (W / 2 - wing / 2)); }
  k.block(7, 13, Dp * 0.8, facade('punched', wall, '#1d3a47'), 0, 0, -Dp * 0.1);                   // taller centre block
  k.hip(7.6, Dp * 0.8 + 0.6, 2.4, green, 0, 13, -Dp * 0.1);                                         // green roof on top
  for (const s of [-1, 1]) k.box(0.5, 11, 0.5, white, s * 3.75, 0, Dp / 2 - 0.1);                 // white pilasters
  // The hexagonal entrance pavilion with columns and a green pyramid roof.
  const pz = Dp / 2 + 2.2;
  for (let a = 0; a < 6; a++) { const th = Math.PI / 6 + (a * Math.PI) / 3; k.cyl(0.22, 0.26, 4.2, white, Math.sin(th) * 3, 0, pz + Math.cos(th) * 3, 12); }
  k.cyl(3.6, 3.6, 0.45, white, 0, 4.2, pz, 6);
  k.cyl(0.25, 3.9, 2.6, green, 0, 4.65, pz, 6);
  k.slab(5.8, 5.8, trim, 0, 0, pz, 0.12);                                                           // paved floor
  sign(k, 'SENATE BUILDING', 4.6, 0.55, 0, 3.55, Dp / 2 + 0.08, '#f3f2ee', '#15803d');
  entrance(k, 7, Dp * 0.5, 11, trim, { canopy: false, door: 3, doorH: 3.4 });
  // Uplights along the base: the Senate glows at night.
  const glow = new THREE.MeshStandardMaterial({ color: '#f6b800', emissive: col('#22c55e'), emissiveIntensity: 0 });
  glow.userData.glow = 2.2;
  k.box(W - 0.4, 0.25, 0.3, glow, 0, 0, Dp / 2 + 0.25);
  // Name wall on the lawn, off to the side so the walkway stays open.
  k.box(8.4, 0.9, 0.4, mat('#d6d3d1'), -W / 2 + 4.6, 0, Dp / 2 + 5.4);
  sign(k, 'UNIVERSITY OF ABUJA · SENATE', 8, 0.7, -W / 2 + 4.6, 0.95, Dp / 2 + 5.62, '#0b5a35');
  return { top: 17.5, props: [] };
};
D.senateFlags = (k, W, Dp) => { flagpole(k, -7, Dp / 2 + 3.2); flagpole(k, 7, Dp / 2 + 3.2, ['#0b5a35', '#f6b800']); };

D.library = (k, W, Dp) => {
  // Glass front, solid flanks, a deep canopy and a round stair drum at the corner.
  const wall = '#e9e1d6', glass = facade('glass', '#cfd8dc', '#3b6b7a', { glow: true });
  k.block(W, 12, Dp, facade('ribbon', wall, '#35586a'), 0, 0, 0);
  k.block(W - 6, 9.5, 0.4, glass, 0, 0, Dp / 2 + 0.2);
  parapet(k, W, Dp, 12, mat('#5d4037'));
  k.slab(W - 2, 4.2, mat('#f5f5f4'), 0, 9.6, Dp / 2 + 2.1, 0.45);
  for (const x of [-(W / 2 - 2), W / 2 - 2]) k.cyl(0.22, 0.22, 9.6, mat('#e7e5e4'), x, 0, Dp / 2 + 3.9, 10);
  k.drum(2.4, 13.5, facade('ribbon', '#d7ccc8', '#35586a'), W / 2 - 1.5, 0, Dp / 2 - 1.5);
  k.cyl(2.6, 2.6, 0.4, mat('#5d4037'), W / 2 - 1.5, 13.5, Dp / 2 - 1.5, 20);
  sign(k, 'UNIVERSITY LIBRARY', 9, 1.2, -1, 10.6, Dp / 2 + 4.25, '#5d4037', '#fff');
  entrance(k, W, Dp, 12, mat('#5d4037'), { canopy: false, door: 3.2 });
  ac(k, -6, 12.3, -2); ac(k, -3, 12.3, -2); tank(k, 6, 12.3, -3, '#e5e7eb');
  return { top: 14.2, props: [{ x: -(W / 2 - 2), z: Dp / 2 + 3.9, r: 0.3 }, { x: W / 2 - 2, z: Dp / 2 + 3.9, r: 0.3 }] };
};

D.health = (k, W, Dp) => {
  // University Clinic: a single storey with a red hipped roof, red cross, ramp and ambulance.
  const wall = '#f4f8fb';
  k.block(W, 4.2, Dp, facade('louvre', wall, '#3c5a68'), 0, 0, 0);
  k.box(W + 0.05, 0.5, Dp + 0.05, mat('#c62828'), 0, 3.2, 0);
  k.hip(W + 1.6, Dp + 1.6, 2.6, mat('#b91c1c', { roughness: 0.6 }), 0, 4.2, 0);
  entrance(k, W, Dp, 4.2, mat('#e5e7eb'), { canopyW: 6, canopyD: 3, doorH: 2.8 });
  const cross = mat('#dc2626', { emissive: col('#dc2626'), emissiveIntensity: 0.3 });
  k.box(2.2, 0.6, 0.15, cross, -3.6, 2.5, Dp / 2 + 0.1); k.box(0.6, 2.2, 0.15, cross, -3.6, 1.7, Dp / 2 + 0.1);
  sign(k, 'UNIVERSITY CLINIC', 6, 0.8, 3, 3.6, Dp / 2 + 0.12, '#ffffff', '#b91c1c');
  // Ramp with a handrail.
  const ramp = k.box(1.4, 0.12, 4, mat('#d6d3d1'), 3.4, 0, Dp / 2 + 2); ramp.rotation.x = -0.06;
  k.box(0.06, 0.06, 4, mat(STEEL), 4.1, 0.9, Dp / 2 + 2);
  // Ambulance parked beside the clinic.
  const ax = -W / 2 + 1.6, az = Dp / 2 + 4.2, white = mat(WHITE);
  k.box(1.9, 1.9, 4.2, white, ax, 0.4, az); k.box(1.9, 0.3, 4.22, mat('#dc2626'), ax, 1.1, az);
  k.box(1.8, 0.8, 0.05, mat('#1c2a33'), ax, 1.5, az + 2.11);
  k.box(0.9, 0.18, 0.3, mat('#2563eb', { emissive: col('#2563eb'), emissiveIntensity: 0.6 }), ax, 2.3, az + 1.2);
  for (const [dx, dz] of [[-0.95, -1.4], [0.95, -1.4], [-0.95, 1.4], [0.95, 1.4]]) { const w = k.add(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12), mat('#111827'), ax + dx, 0.4, az + dz); w.rotation.z = Math.PI / 2; }
  return { top: 7.2, props: [{ x: ax, z: az - 1, r: 1.3 }, { x: ax, z: az + 1, r: 1.3 }] };
};

D.cafeteria = (k, W, Dp) => {
  // A long single storey with a shady verandah on poles and a corrugated gable roof.
  const wall = '#fff1d0';
  k.block(W, 4.4, Dp, facade('louvre', wall, '#5b4636'), 0, 0, -1);
  const roof = mat('#c2410c', { roughness: 0.6 });
  k.gable(W + 1, Dp + 4, 2.6, roof, 0, 4.4, 0.4);
  for (let x = -W / 2 + 1; x <= W / 2 - 1; x += 4) if (Math.abs(x) > 1.6) k.cyl(0.12, 0.12, 4.4, mat('#78350f'), x, 0, Dp / 2 + 1.6, 8);
  k.slab(W, 2.6, mat('#d6c7a8'), 0, 0, Dp / 2 + 0.3, 0.12);
  sign(k, 'CAFETERIA · Jollof · Amala · Rice & Beans', 10, 1, 0, 3.4, Dp / 2 - 0.92, '#c2410c', '#fff7ed');
  // Picnic tables on the verandah, away from the door.
  const props = [];
  for (const x of [-6.5, -3.8, 3.8, 6.5]) {
    k.box(1.6, 0.08, 0.9, mat('#a16207'), x, 0.75, Dp / 2 + 0.6); k.box(0.1, 0.75, 0.6, mat('#78350f'), x, 0, Dp / 2 + 0.6);
    k.box(1.6, 0.06, 0.3, mat('#a16207'), x, 0.45, Dp / 2 + 1.25);
    k.cyl(0.04, 0.04, 2.3, mat('#e5e7eb'), x, 0.8, Dp / 2 + 0.6, 6); k.add(new THREE.ConeGeometry(1.1, 0.5, 8), mat(x < 0 ? '#facc15' : '#16a34a'), x, 3.2, Dp / 2 + 0.6);
  }
  tank(k, -W / 2 + 1.5, 0, -Dp / 2 - 1.6);
  return { top: 7.4, props };
};

D.sug = (k, W, Dp) => {
  // Students' Union: two storeys in green and white, a balcony, campaign banners and a notice board.
  const wall = '#e8f3ec';
  k.block(W, 7.4, Dp, facade('punched', wall, '#26453b'), 0, 0, 0);
  parapet(k, W, Dp, 7.4, mat('#15803d'));
  k.slab(W - 4, 2, mat('#f8fafc'), 0, 3.5, Dp / 2 + 1, 0.3);
  railing(k, W - 4, 3.8, Dp / 2 + 1.95, mat('#15803d'));
  sign(k, "STUDENTS' UNION GOVERNMENT", 11, 1.1, 0, 6, Dp / 2 + 0.08, '#15803d', '#ffffff');
  const banners = ['#f43f5e', '#f59e0b', '#2563eb', '#8b5cf6', '#22c55e', '#ef4444'];
  banners.forEach((c, i) => k.box(0.9, 2.4, 0.05, mat(c), -W / 2 + 0.9 + i * 0.05 + (i < 3 ? i * 1.15 : 8.6 + i * 1.15), 0.8, Dp / 2 + 0.06));
  k.box(3, 1.6, 0.1, mat('#78350f'), -W / 2 - 0.08, 0.9, 2, Math.PI / 2);
  entrance(k, W, Dp, 7.4, mat('#15803d'), { canopy: false });
  ac(k, -5, 7.7, -2); ac(k, 5, 7.7, -2); tank(k, 0, 7.7, -3);
  return { top: 11, props: [] };
};

// Faculties --------------------------------------------------------------
function verandahBlock(k, W, Dp, wall, roofC, floors = 2) {
  // Classic Nigerian classroom block: open corridor on the front of every floor.
  const h = floors * FLOOR;
  k.block(W, h, Dp - 2.4, facade('louvre', wall, '#3e5560'), 0, 0, -1.2);
  for (let f = 1; f < floors; f++) { k.slab(W, 2.4, mat('#e7e5e4'), 0, f * FLOOR - 0.3, Dp / 2 - 1.2); railing(k, W, f * FLOOR, Dp / 2 - 0.05, mat(roofC)); }
  for (let x = -W / 2; x <= W / 2 + 0.01; x += 4) k.box(0.4, h, 0.4, mat('#f5f5f4'), x, 0, Dp / 2 - 0.2);
  k.hip(W + 1.6, Dp + 1.6, 2.8, mat(roofC, { roughness: 0.6 }), 0, h, 0);
  return h + 2.8;
}
D.education = (k, W, Dp, L) => {
  const top = verandahBlock(k, W, Dp, '#fdf6e3', '#00838f', 2);
  sign(k, 'FACULTY OF EDUCATION', 8, 0.9, 0, 2.3, Dp / 2 - 0.15, '#00838f');
  k.box(3, 1.8, 0.12, mat('#1f2937'), -6, 0.9, Dp / 2 + 1.2); k.box(0.1, 0.9, 0.1, mat(STEEL), -7.4, 0, Dp / 2 + 1.2); k.box(0.1, 0.9, 0.1, mat(STEEL), -4.6, 0, Dp / 2 + 1.2); // notice board
  return { top: top + 0.4, props: [{ x: -6, z: Dp / 2 + 1.2, r: 1.6 }] };
};
D.envsci = (k, W, Dp) => {
  // Architecture and environmental design: exposed brick, a slanted canopy and a roof garden.
  k.block(W, 10.5, Dp, facade('brick', '#c98b6b', '#2f4f4f'), 0, 0, 0);
  parapet(k, W, Dp, 10.5, mat('#5b3a29'));
  for (let x = -W / 2 + 2; x < W / 2 - 1; x += 2.6) k.box(1.8, 0.7, 1.8, mat('#4d7c0f'), x, 10.8, -2 + ((x * 3) % 2));
  const c = k.box(9, 0.3, 4.4, mat('#f5f5f4'), 0, 4, Dp / 2 + 2); c.rotation.x = 0.18;
  for (const x of [-4, 4]) { const p = k.box(0.25, 4.6, 0.25, mat('#57534e'), x, 0, Dp / 2 + 3.8); p.rotation.z = x > 0 ? -0.12 : 0.12; }
  sign(k, 'FACULTY OF ENVIRONMENTAL SCIENCES', 10, 0.9, 0, 6.4, Dp / 2 + 0.08, '#5b3a29');
  entrance(k, W, Dp, 10.5, mat('#5b3a29'), { canopy: false });
  return { top: 11.6, props: [{ x: -4, z: Dp / 2 + 3.8, r: 0.3 }, { x: 4, z: Dp / 2 + 3.8, r: 0.3 }] };
};
D.science = (k, W, Dp) => {
  // Labs: punched windows, fume stacks on the roof and a small observatory dome.
  k.block(W, 10.5, Dp, facade('punched', '#fff3e0', '#2b4a63'), 0, 0, 0);
  parapet(k, W, Dp, 10.5, mat('#1565c0'));
  for (const [x, z] of [[-7, -3], [-5, -3], [-3, -3], [5, 2]]) k.cyl(0.25, 0.25, 2.4, mat('#9ca3af'), x, 10.8, z, 10);
  k.cyl(2.4, 2.4, 1.2, mat('#e5e7eb'), 5, 10.8, -2.5, 20);
  const dome = k.add(new THREE.SphereGeometry(2.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#cbd5e1', { metalness: 0.4, roughness: 0.4 }), 5, 12, -2.5);
  k.box(0.6, 1.6, 0.1, mat('#1e293b'), 5, 12.6, -0.2);
  sign(k, 'FACULTY OF SCIENCE', 8, 0.9, 0, 7.2, Dp / 2 + 0.08, '#1565c0');
  entrance(k, W, Dp, 10.5, mat('#1565c0'));
  tank(k, -7.5, 10.8, 3);
  return { top: 14.6, props: [] };
};
D.engineering = (k, W, Dp) => {
  // A teaching block plus a workshop hall with a saw-tooth roof and a chimney.
  const bw = W * 0.55, ww = W - bw;
  k.block(bw, 10.5, Dp, facade('ribbon', '#eceff1', '#37474f'), -W / 2 + bw / 2, 0, 0);
  parapet(k, bw, Dp, 10.5, mat('#37474f'));
  const wx = W / 2 - ww / 2;
  k.block(ww, 5.2, Dp, facade('ribbon', '#cfd8dc', '#455a64'), wx, 0, 0);
  for (let i = 0; i < 4; i++) {
    const z = -Dp / 2 + (i + 0.5) * (Dp / 4), s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(Dp / 4, 0); s.lineTo(Dp / 4, 1.8); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: ww, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(wx - ww / 2, 5.2, z - Dp / 8);
    k.add(g, mat('#78909c', { roughness: 0.5 }));
  }
  k.box(3.2, 3.4, 0.2, mat('#f59e0b'), wx, 0, Dp / 2 + 0.05); // roller door
  for (let y = 0.3; y < 3.4; y += 0.35) k.box(3.2, 0.05, 0.22, mat('#d97706'), wx, y, Dp / 2 + 0.06);
  k.cyl(0.4, 0.5, 9, mat('#b45309'), wx + ww / 2 - 1, 0, -Dp / 2 + 1.2, 12);
  sign(k, 'FACULTY OF ENGINEERING', 7, 0.9, -W / 2 + bw / 2, 7.2, Dp / 2 + 0.08, '#37474f');
  k.box(2.4, 3, 0.2, mat('#1c2a33', { roughness: 0.3 }), -W / 2 + bw / 2 + 0.5, 0, Dp / 2 + 0.02);
  for (let i = 0; i < 3; i++) k.box(4.4 - i * 0.4, 0.15, 1.2 - i * 0.3, mat('#d6d3d1'), 0, i * 0.15, Dp / 2 + 0.7 - i * 0.15);
  return { top: 11.5, props: [] };
};
D.mgmt = (k, W, Dp) => {
  // Management Sciences: a modern blue-glass box in a white frame.
  k.block(W, 10.5, Dp, facade('glass', '#f8fafc', '#2b4c7e', { glow: true }), 0, 0, 0);
  for (let x = -W / 2; x <= W / 2 + 0.01; x += W / 5) k.box(0.5, 11, 0.5, mat('#f8fafc'), x, 0, Dp / 2 + 0.1);
  for (let y = 3.5; y < 11; y += 3.5) k.box(W + 0.5, 0.35, 0.5, mat('#f8fafc'), 0, y - 0.2, Dp / 2 + 0.1);
  parapet(k, W, Dp, 10.5, mat('#283593'));
  for (const [x, z] of [[-6, -2], [-3.5, -2], [-1, -2], [5, 1]]) ac(k, x, 10.8, z);
  sign(k, 'FACULTY OF MANAGEMENT SCIENCES', 9.5, 0.9, 0, 10.9, Dp / 2 + 0.3, '#283593');
  entrance(k, W, Dp, 10.5, mat('#283593'));
  return { top: 12.4, props: [] };
};
D.law = (k, W, Dp) => {
  // Law: a classical portico with a pediment, columns, steps and Lady Justice in front.
  const wall = '#f6ece4', red = mat('#7f1d1d');
  k.block(W, 9.5, Dp - 2, facade('punched', wall, '#3b2f2f'), 0, 0, -1);
  parapet(k, W, Dp - 2, 9.5, red, 0, -1);
  for (const x of [-4.2, -1.4, 1.4, 4.2]) k.cyl(0.38, 0.45, 7.6, mat('#fafaf9'), x, 0.6, Dp / 2 - 0.6, 16);
  for (let i = 0; i < 4; i++) k.box(11 - i * 0.6, 0.15, 3 - i * 0.5, mat('#e7e5e4'), 0, i * 0.15, Dp / 2 - 0.6 + i * 0.25);
  k.box(10.4, 0.7, 2.4, mat('#fafaf9'), 0, 8.2, Dp / 2 - 0.6);
  const ped = k.gable(2.4, 10.4, 1.8, mat('#fafaf9'), 0, 8.9, Dp / 2 - 0.6); ped.rotation.y = Math.PI / 2;
  sign(k, 'FACULTY OF LAW', 6, 0.7, 0, 8.25, Dp / 2 + 0.62, '#7f1d1d', '#fef3c7');
  k.box(2.4, 3.2, 0.2, mat('#3f2a1d'), 0, 0.6, Dp / 2 - 1.98);
  // Lady Justice on a plinth: blindfolded, scales raised, sword lowered.
  const sx = -7, sz = Dp / 2 + 3.2, bronze = mat('#b08d57', { metalness: 0.6, roughness: 0.35 });
  k.box(1.6, 1.6, 1.6, mat('#d6d3d1'), sx, 0, sz);
  k.add(new THREE.ConeGeometry(0.55, 1.6, 12), bronze, sx, 2.4, sz);
  k.cyl(0.24, 0.3, 0.8, bronze, sx, 3.1, sz, 10);
  k.add(new THREE.SphereGeometry(0.2, 12, 10), bronze, sx, 4.1, sz);
  k.box(0.42, 0.08, 0.42, mat('#1f2937'), sx, 4.08, sz);
  const arm = k.box(0.1, 0.8, 0.1, bronze, sx + 0.32, 3.5, sz); arm.rotation.z = -0.5;
  k.box(1, 0.05, 0.05, bronze, sx + 0.62, 4.2, sz);
  for (const d of [-0.45, 0.45]) { k.box(0.02, 0.4, 0.02, bronze, sx + 0.62 + d, 3.82, sz); k.cyl(0.18, 0.12, 0.05, bronze, sx + 0.62 + d, 3.78, sz, 10); }
  const sword = k.box(0.06, 1.1, 0.04, mat('#e5e7eb', { metalness: 0.8, roughness: 0.2 }), sx - 0.36, 2.2, sz); sword.rotation.z = 0.15;
  return { top: 11.4, props: [{ x: sx, z: sz, r: 1.2 }] };
};
D.socsci = (k, W, Dp) => {
  // Social Sciences: two blocks joined by a glass bridge over the entrance.
  const bw = (W - 5) / 2, wall = '#eef6ee', f = facade('ribbon', wall, '#3f3a5a');
  k.block(bw, 10.5, Dp, f, -W / 2 + bw / 2, 0, 0); k.block(bw, 10.5, Dp, f, W / 2 - bw / 2, 0, 0);
  for (const s of [-1, 1]) parapet(k, bw, Dp, 10.5, mat('#6a1b9a'), s * (W / 2 - bw / 2));
  k.block(5, 3.5, 3, facade('glass', '#e9d5ff', '#4c3a6e', { glow: true }), 0, 4, Dp / 2 - 1.5);
  k.block(5, 3.5, 3, facade('glass', '#e9d5ff', '#4c3a6e', { glow: true }), 0, 7.5, Dp / 2 - 1.5);
  k.slab(5.2, 3.2, mat('#6a1b9a'), 0, 11, Dp / 2 - 1.5, 0.3);
  k.block(5, 4, Dp - 3, facade('punched', wall, '#3f3a5a'), 0, 0, -1.5);
  sign(k, 'FACULTY OF SOCIAL SCIENCES', 8, 0.8, -W / 2 + bw / 2 + 0.4, 9.3, Dp / 2 + 0.08, '#6a1b9a');
  entrance(k, W, Dp - 3, 4, mat('#6a1b9a'), { canopy: false, door: 2.4 });
  return { top: 11.8, props: [] };
};
D.arts = (k, W, Dp) => {
  // Arts: a big colourful mural, a rounded theatre wing and an abstract sculpture.
  k.block(W - 6, 10.5, Dp, facade('punched', '#fce7ef', '#4a2c3a'), -3, 0, 0);
  parapet(k, W - 6, Dp, 10.5, mat('#ad1457'));
  k.drum(4.4, 7, facade('ribbon', '#f8d7e3', '#4a2c3a'), W / 2 - 4.4, 0, 0, 24).scale.z = Dp / 8.8;
  k.cyl(4.7, 4.7, 0.4, mat('#ad1457'), W / 2 - 4.4, 7, 0, 24).scale.z = Dp / 9.4;
  const mural = canvasTex('mural', 512, 256, (g, w, h) => {
    const cs = ['#f97316', '#0ea5e9', '#a855f7', '#22c55e', '#facc15', '#e11d48', '#14b8a6'];
    g.fillStyle = '#1f2937'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { g.fillStyle = cs[i % cs.length]; g.beginPath(); g.arc((i * 97) % w, (i * 53) % h, 18 + (i % 5) * 14, 0, 7); g.fill(); }
    g.strokeStyle = '#fff7ed'; g.lineWidth = 6; for (let x = -h; x < w; x += 46) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); }
    g.fillStyle = '#fff7ed'; g.font = '800 48px system-ui'; g.textAlign = 'center'; g.fillText('FACULTY OF ARTS', w / 2, h - 28);
  }, false);
  k.box(9, 4.5, 0.12, mat('#ffffff', { map: mural }), -3, 4.5, Dp / 2 + 0.08);
  entrance(k, W - 6, Dp, 10.5, mat('#ad1457'), { door: 2.6 });
  const s = k.add(new THREE.TorusKnotGeometry(0.7, 0.22, 64, 10), mat('#f59e0b', { metalness: 0.5, roughness: 0.3 }), W / 2 - 3, 2.6, Dp / 2 + 3);
  k.box(1.4, 1.2, 1.4, mat('#e7e5e4'), W / 2 - 3, 0, Dp / 2 + 3);
  return { top: 11.6, props: [{ x: W / 2 - 3, z: Dp / 2 + 3, r: 1 }] };
};

// Places added from the satellite map: a plain block with a name sign over the entrance.
function namedBlock(label, wall, trim, { h = 9, windows = 'ribbon', canopy = true, tanks = 1, signW = 0 } = {}) {
  return (k, W, Dp) => {
    k.block(W, h, Dp, facade(windows, wall, '#3a4a55'), 0, 0, 0);
    parapet(k, W, Dp, h, mat(trim));
    const sw = signW || Math.min(W - 1.5, 1 + label.length * 0.38);
    sign(k, label, sw, h < 6 ? 0.9 : 0.85, 0, h < 6 ? h - 0.75 : Math.min(h - 1.6, 6.2), Dp / 2 + 0.08, trim, '#ffffff');
    entrance(k, W, Dp, h, mat(trim), { canopy, doorH: Math.min(3, h - 1) });
    for (let i = 0; i < tanks; i++) tank(k, -W / 2 + 1.6 + i * 2.2, h + 0.3, -Dp / 4, i % 2 ? '#1f2937' : TANK);
    return { top: h + (tanks ? 2.2 : 0.6), props: [] };
  };
}
D.agric = namedBlock('FACULTY OF AGRICULTURE', '#f1f8e0', '#558b2f');
D.vet = namedBlock('FACULTY OF VETERINARY MEDICINE', '#eef7f6', '#00796b', { windows: 'punched' });
D.healthsci = namedBlock('COLLEGE OF HEALTH SCIENCES', '#f3f7fb', '#0277bd', { h: 10 });
D.ict = namedBlock('ICT CENTRE', '#e8f1fb', '#0d47a1', { windows: 'ribbon', signW: 6 });
D.tetfund = namedBlock('TETFUND LECTURE HALLS', '#f6f1e7', '#8d6e63', { windows: 'louvre', tanks: 2 });
D.press = namedBlock('UNIVERSITY PRESS', '#fdf6ec', '#6d4c41', { h: 7, windows: 'punched' });
D.clinic = namedBlock('CLINIC', '#f4f8fb', '#c62828', { h: 5, windows: 'punched', signW: 4 });
D.cue = namedBlock('CUE & PLAY SPOT', '#fff3e0', '#2e7d32', { h: 4, windows: 'punched', tanks: 0, canopy: false, signW: 7 });
D.minimart = namedBlock('FRESHFOODS247 MINI MART', '#fffbea', '#d97706', { h: 4, windows: 'punched', tanks: 0, canopy: false, signW: 8.5 });
D.cyber = namedBlock('PEACE ICT CENTRE', '#eef2ff', '#3949ab', { h: 4, windows: 'punched', tanks: 0, canopy: false, signW: 7 });
D.adem = namedBlock('ADEM BABA HOSTEL', '#fdf2e9', '#795548', { h: 10, windows: 'hostel', tanks: 3 });

// Hostels ----------------------------------------------------------------
function hostelBlock(k, W, Dp, { wall, trim, floors = 4, windows = 'hostel', wash = true, tanks = 3, acs = 0, newer = false }) {
  const h = floors * FLOOR, tm = mat(trim);
  k.block(W, h, Dp - 2.2, facade(windows, wall, '#3a4a55'), 0, 0, -1.1);
  for (let f = 1; f < floors; f++) { k.slab(W, 2.2, mat('#e7e5e4'), 0, f * FLOOR - 0.3, Dp / 2 - 1.1); railing(k, W, f * FLOOR, Dp / 2 - 0.05, tm); if (wash && f % 2 === 1) laundry(k, W - 1, f * FLOOR, Dp / 2 - 0.6); }
  for (let x = -W / 2; x <= W / 2 + 0.01; x += W / 4) k.box(0.4, h, 0.4, mat(newer ? '#ffffff' : '#ece6dc'), x, 0, Dp / 2 - 0.2);
  // Stair tower on the side.
  k.block(3, h + 1.5, 3, facade('louvre', shade(wall, 0.94), '#3a4a55'), W / 2 - 1.5, 0, -Dp / 2 + 1.5);
  parapet(k, W, Dp - 2.2, h, tm, 0, -1.1);
  for (let i = 0; i < tanks; i++) tank(k, -W / 2 + 2 + i * 2.2, h + 0.3, -1.5, i % 2 ? '#1f2937' : newer ? '#e5e7eb' : '#111827');
  for (let i = 0; i < acs; i++) ac(k, -W / 2 + 1.5 + i * 3.2, FLOOR * (1 + (i % (floors - 1))) - 1.2, Dp / 2 - 2.0);
  k.box(2.6, 3, 0.2, mat('#3f2a1d'), 0, 0, Dp / 2 - 2.18);
  return h + 3.4;
}
const HOSTELS = {
  'hostel-og': { wall: '#f3d6dd', trim: '#9d174d', label: 'OLD GIRLS HOSTEL' },
  'hostel-ng': { wall: '#fff4f6', trim: '#db2777', label: 'NEW GIRLS HOSTEL', windows: 'punched', wash: false, tanks: 2, newer: true, acs: 3 },
  'hostel-ob': { wall: '#ead8b6', trim: '#6b4226', label: 'OLD BOYS HOSTEL' },
  'hostel-int': { wall: '#e3eefb', trim: '#1e3a8a', label: 'INTERNATIONAL BOYS HOSTEL', windows: 'ribbon', wash: false, tanks: 2, newer: true, acs: 4 },
  'hostel-pg': { wall: '#ece7f6', trim: '#4a148c', label: 'POSTGRADUATE BOYS HOSTEL', windows: 'punched', wash: true, tanks: 2, acs: 5 },
  'hostel-nb': { wall: '#eef5ee', trim: '#166534', label: 'NEW BOYS HOSTEL', windows: 'punched', wash: false, tanks: 2, newer: true, acs: 3 },
  'hostel-ig': { wall: '#fdeef4', trim: '#9f1f56', label: 'INTERNATIONAL GIRLS HOSTEL', windows: 'ribbon', wash: false, tanks: 2, newer: true, acs: 4 },
  'hostel-pgg': { wall: '#f8eaf3', trim: '#86195f', label: 'POSTGRADUATE GIRLS HOSTEL', windows: 'punched', wash: true, tanks: 2, acs: 5 },
};
for (const [id, o] of Object.entries(HOSTELS)) {
  D[id] = (k, W, Dp) => {
    const top = hostelBlock(k, W, Dp, o);
    sign(k, o.label, 7, 0.75, 0, 3.15, Dp / 2 + 0.06, o.trim, '#ffffff');
    k.slab(4, 2.2, mat(o.trim), 0, 3.0, Dp / 2 + 0.9, 0.25);
    return { top, props: [] };
  };
}

// ---------- surfaces that share a plane ----------
// Two painted faces in the same plane flicker as the camera moves. Find them (only where they can be
// seen) and let the smaller piece stand a few centimetres proud of the bigger one.
const A3 = [0, 1, 2], tri = A3.map(() => new THREE.Vector3()), nrm = new THREE.Vector3(), edge = new THREE.Vector3();
export function flatFaces(o) {
  o.updateMatrix();
  const p = o.geometry.attributes.position, ix = o.geometry.index, map = new Map();
  for (let i = 0, n = ix ? ix.count : p.count; i < n; i += 3) {
    for (const j of A3) tri[j].fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(o.matrix);
    nrm.subVectors(tri[1], tri[0]).cross(edge.subVectors(tri[2], tri[0])).normalize();
    const axis = A3.find((a) => Math.abs(nrm.getComponent(a)) > .9999); if (axis === undefined) continue;
    const side = Math.sign(nrm.getComponent(axis)), at = tri[0].getComponent(axis), key = `${axis}${side}${at.toFixed(3)}`, [u, v] = A3.filter((a) => a !== axis);
    let f = map.get(key); if (!f) map.set(key, f = { o, axis, side, at, u0: 1e9, u1: -1e9, v0: 1e9, v1: -1e9 });
    for (const q of tri) { const a = q.getComponent(u), b = q.getComponent(v); f.u0 = Math.min(f.u0, a); f.u1 = Math.max(f.u1, a); f.v0 = Math.min(f.v0, b); f.v1 = Math.max(f.v1, b); }
  }
  return [...map.values()];
}
export function sharedPlanes(pieces) {
  const buckets = new Map(), out = [];
  for (const o of pieces) for (const f of flatFaces(o)) { if (f.axis === 1 && f.side < 0) continue; const k = f.axis + '|' + f.side; if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(f); }
  const solids = pieces.filter((o) => o.geometry.type === 'BoxGeometry' && !o.rotation.x && !o.rotation.y && !o.rotation.z).map((o) => new THREE.Box3().setFromBufferAttribute(o.geometry.attributes.position).applyMatrix4(o.matrix));
  for (const list of buckets.values()) {
    list.sort((a, b) => a.at - b.at);
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length && list[j].at - list[i].at < .016; j++) {
      const a = list[i], b = list[j]; if (a.o === b.o || a.o.material === b.o.material) continue;
      const u0 = Math.max(a.u0, b.u0), u1 = Math.min(a.u1, b.u1), v0 = Math.max(a.v0, b.v0), v1 = Math.min(a.v1, b.v1);
      if (u1 - u0 < .02 || v1 - v0 < .02) continue;
      const [u, v] = A3.filter((x) => x !== a.axis), eye = new THREE.Vector3().setComponent(a.axis, (a.side > 0 ? b.at : a.at) + a.side * .02).setComponent(u, (u0 + u1) / 2).setComponent(v, (v0 + v1) / 2);
      if (solids.some((s) => s.containsPoint(eye))) continue; // covered by another wall
      out.push([a, b]);
    }
  }
  return out;
}
export function unstick(pieces) {
  for (let pass = 0; pass < 5; pass++) {
    const pairs = sharedPlanes(pieces); if (!pairs.length) return;
    const moved = new Set();
    for (const [a, b] of pairs) {
      const f = (a.u1 - a.u0) * (a.v1 - a.v0) <= (b.u1 - b.u0) * (b.v1 - b.v0) ? a : b, o = f.o, key = o.uuid + f.axis;
      if (moved.has(key)) continue; moved.add(key);
      const turned = o.rotation.x || o.rotation.y || o.rotation.z;
      o.geometry.computeBoundingBox();
      const b3 = o.geometry.boundingBox, size = (b3.max.getComponent(f.axis) - b3.min.getComponent(f.axis)) * o.scale.getComponent(f.axis);
      if (turned || f.axis === 1 || size < .02) o.position.setComponent(f.axis, o.position.getComponent(f.axis) + f.side * .035);
      else o.scale.setComponent(f.axis, o.scale.getComponent(f.axis) * (size + .07) / size);
    }
  }
}

// ---------- build one building ----------
function mergeByMaterial(g) {
  g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), groups = new Map(), drop = [];
  g.traverse((o) => {
    if (!o.isMesh || !o.visible) { if (o.isMesh) drop.push(o); return; }
    const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
    geo.clearGroups();
    if (!groups.has(o.material)) groups.set(o.material, []);
    groups.get(o.material).push(geo);
    drop.push(o);
  });
  for (const o of drop) o.removeFromParent();
  for (const [m, list] of groups) {
    const merged = new THREE.Mesh(mergeGeometries(list, false), m);
    merged.castShadow = merged.receiveShadow = true;
    g.add(merged);
  }
}

// Builds the building for L into group g. Returns the top height for its label, or null if
// there is no special design. Adds colliders for anything that sticks out in front.
export function buildDesign(g, L, out) {
  const design = D[L.id];
  if (!design) return null;
  const [dx, dz] = L.door;
  const W = dz ? L.w : L.d, Dp = dz ? L.d : L.w;
  g.position.set(L.x, 0, L.z);
  g.rotation.y = Math.atan2(dx, dz);
  const k = kit(g);
  const r = design(k, W, Dp, L);
  if (L.id === 'senate') D.senateFlags(k, W, Dp);
  unstick(g.children.filter((o) => o.isMesh));
  mergeByMaterial(g);
  const c = Math.cos(g.rotation.y), s = Math.sin(g.rotation.y);
  for (const p of r.props || []) out.circles.push({ x: L.x + p.x * c + p.z * s, z: L.z - p.x * s + p.z * c, r: p.r });
  if (L.id === 'senate') for (const x of [-7, 7]) { const z = Dp / 2 + 3.2; out.circles.push({ x: L.x + x * c + z * s, z: L.z - x * s + z * c, r: 0.2 }); }
  g.traverse((o) => { if (o.material?.userData?.glow) (out.nightMats ??= new Set()).add(o.material); });
  // Solid footprint, so nobody (you or the students walking around) passes through the walls.
  const foot = { minX: L.x - L.w / 2, maxX: L.x + L.w / 2, minZ: L.z - L.d / 2, maxZ: L.z + L.d / 2 };
  out.boxes.push(foot);
  return r.top;
}
// The separate pieces of a design, for checking that no two surfaces share a plane.
export function designPieces(L) {
  const g = new THREE.Group(), dz = L.door[1];
  D[L.id](kit(g), dz ? L.w : L.d, dz ? L.d : L.w, L);
  const pieces = g.children.filter((o) => o.isMesh);
  unstick(pieces);
  return pieces;
}
export const DESIGNED = Object.keys(D).filter((id) => id !== 'senateFlags');
