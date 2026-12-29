import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDesign, unstick } from './buildings.js';

// The campus is laid out from Google Maps satellite views of the permanent site, turned so the main
// gate on Airport Road is at the top (+z) and you look south-west into campus. Distances are squeezed a
// little so the long gate road and the far corners fit. Roads are polylines of [x, z] points.
const SPOTS = {
  'gate': { x: 20.6, z: 96, w: 18, d: 3, door: [0, -1] },
  'keke': { x: 5.5, z: 70.7, w: 10, d: 8, door: [1, 0] },
  // Outside the fence, across Airport Road from the gate.
  'outside-park': { x: 36, z: 114, w: 10, d: 8, door: [0, -1] },
  'health': { x: 92.9, z: -92.7, w: 14, d: 10, door: [-1, 0] },
  'cafeteria': { x: 3.5, z: -68.0, w: 14, d: 11, door: [0, -1] },
  'sug': { x: 23.4, z: -13.5, w: 16, d: 11, door: [-1, 0] },
  'education': { x: -22.5, z: -30.6, w: 16, d: 12, door: [1, 0] },
  'envsci': { x: 116.0, z: -64.5, w: 16, d: 12, door: [-1, 0] },
  'senate': { x: 27.8, z: 1.2, w: 20, d: 13, door: [0, 1] },
  'library': { x: -9.6, z: 3.5, w: 18, d: 13, door: [1, 0] },
  'science': { x: 44.3, z: -13.3, w: 16, d: 12, door: [0, 1] },
  'engineering': { x: 41.2, z: -75.1, w: 18, d: 12, door: [0, 1] },
  'mgmt': { x: -31.6, z: 15.5, w: 16, d: 12, door: [0, 1] },
  'law': { x: -47.0, z: -27.3, w: 16, d: 12, door: [0, -1] },
  'socsci': { x: -52.3, z: 20.6, w: 16, d: 12, door: [0, 1] },
  'arts': { x: -29.5, z: -10.4, w: 16, d: 12, door: [1, 0] },
  'agric': { x: 74.8, z: -10.3, w: 16, d: 12, door: [0, 1] },
  'vet': { x: 64.7, z: -50.3, w: 16, d: 12, door: [0, -1] },
  'healthsci': { x: 61.4, z: -81.0, w: 16, d: 12, door: [0, -1] },
  'hostel-og': { x: -13.7, z: -93.0, w: 16, d: 12, door: [0, 1] },
  'hostel-ng': { x: -74.9, z: -98.0, w: 16, d: 12, door: [1, 0] },
  'hostel-ob': { x: -38.3, z: -98.0, w: 14, d: 12, door: [-1, 0] },
  'hostel-int': { x: -81.7, z: -70.4, w: 14, d: 12, door: [0, 1] },
  'hostel-pg': { x: -74.3, z: 58.1, w: 14, d: 12, door: [0, -1] },
  'hostel-nb': { x: -24, z: -59, w: 14, d: 12, door: [0, -1] },
  'hostel-ig': { x: -73, z: -44, w: 14, d: 12, door: [0, -1] },
  'hostel-pgg': { x: -91, z: 59, w: 14, d: 12, door: [0, -1] },
  'market': { x: 39.5, z: -33.8, w: 16, d: 20, door: [-1, 0] },
  'mosque': { x: -100.5, z: -76.3, w: 14, d: 14, door: [0, 1] },
  'sports': { x: -35.6, z: 59.9, w: 40, d: 26, door: [0, -1] },
  'ict': { x: 11.5, z: -52.6, w: 14, d: 10, door: [0, 1] },
  'tetfund': { x: 21.0, z: -68.0, w: 16, d: 12, door: [0, 1] },
  'press': { x: 67.1, z: 20.9, w: 12, d: 9, door: [0, -1] },
  // The paved Convocation Square, with its covered grandstands, in front of the University Press.
  'convocation': { x: 42, z: 42, w: 36, d: 24, door: [0, -1] },
  'clinic': { x: -114.0, z: -28.0, w: 12, d: 9, door: [0, -1] },
  'cue': { x: -44.5, z: -79.5, w: 10, d: 8, door: [0, 1] },
  'minimart': { x: -102.5, z: -6.3, w: 10, d: 8, door: [0, -1] },
  'cyber': { x: -88.2, z: 4.3, w: 10, d: 8, door: [1, 0] },
  'adem': { x: -117.0, z: 36.0, w: 14, d: 12, door: [0, 1] },
};
export const ROADS = {
  gate: [[20.6, 104], [20.6, 96.6], [17.1, 83.2], [18.1, 57.6], [18.1, 42.4], [13.5, 24.6]],
  east: [[13.5, 24.6], [-16.5, 26.8], [-63.6, 38.8], [-98.2, 47.3], [-124, 55.2]],
  nw: [[13.5, 24.6], [51.3, 11.5], [94.3, 0.1], [124, -8.6]],
  west: [[104.7, -3.0], [79.5, -59.3], [73.5, -96.9]],
  south: [[73.5, -96.9], [35.9, -91.0], [-2.6, -80.4], [-30.6, -71.2], [-55.1, -63.0], [-92.6, -52.4], [-101.1, -61.3]],
  spine: [[13.5, 24.6], [10.2, 2.1], [5.2, -20.7], [-1.7, -45.5], [-15.6, -76.1]],
  eastsouth: [[-63.6, 38.8], [-73.0, 10.0], [-83.9, -18.7], [-92.6, -52.4]],
  ng: [[-55.1, -63.0], [-63.3, -89.8]],
  clinic: [[-101.1, -61.3], [-109.4, -40.0]],
  cross: [[5.2, -20.7], [31.0, -54.4], [77.9, -69.2]],
};

export const FENCE = { minX: -126, maxX: 126, minZ: -106, maxZ: 96 };
export const AIRPORT_Z = 104;
export const ROAD_HALF = 4;
// Every road as straight segments, for drawing and for distance checks.
export const ROAD_SEGS = Object.values(ROADS).flatMap((pts) => pts.slice(1).map((b, i) => [pts[i], b]));
export function closestOnSeg(x, z, [a, b]) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = l2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)) : 0;
  return { x: a[0] + t * dx, z: a[1] + t * dz };
}
export function nearestRoad(x, z, segs = ROAD_SEGS) {
  let best = null, dist = Infinity;
  for (const s of segs) { const q = closestOnSeg(x, z, s), d = Math.hypot(q.x - x, q.z - z); if (d < dist) { dist = d; best = q; } }
  return { ...best, dist };
}
// ---------- Driving on the roads (campus keke) ----------
// The road network as a graph: bends and junctions are nodes. A road that ends partway along another
// road joins it there.
const ROAD_GRAPH = (() => {
  let segs = ROAD_SEGS.map(([a, b]) => [a, b]);
  for (const e of Object.values(ROADS).flatMap((p) => [p[0], p[p.length - 1]])) {
    const next = [];
    for (const [a, b] of segs) {
      const q = closestOnSeg(e[0], e[1], [a, b]);
      const inside = Math.hypot(q.x - a[0], q.z - a[1]) > 0.8 && Math.hypot(q.x - b[0], q.z - b[1]) > 0.8;
      if (inside && Math.hypot(q.x - e[0], q.z - e[1]) < 1) next.push([a, [q.x, q.z]], [[q.x, q.z], b]); else next.push([a, b]);
    }
    segs = next;
  }
  const nodes = [];
  const idOf = ([x, z]) => { let i = nodes.findIndex(([nx, nz]) => Math.hypot(nx - x, nz - z) < 1); if (i < 0) { nodes.push([x, z]); i = nodes.length - 1; } return i; };
  return { nodes, edges: segs.map((s) => ({ a: idOf(s[0]), b: idOf(s[1]), s })) };
})();
// Points along the roads from the road nearest `from` to the road nearest `to`.
export function roadRoute(from, to) {
  const { nodes, edges } = ROAD_GRAPH;
  const snap = (p) => edges.reduce((best, e) => { const q = closestOnSeg(p.x, p.z, e.s), d = Math.hypot(q.x - p.x, q.z - p.z); return !best || d < best.d ? { q, d, e } : best; }, null);
  const A = snap(from), B = snap(to), S = nodes.length, T = S + 1;
  const pos = (i) => (i === S ? [A.q.x, A.q.z] : i === T ? [B.q.x, B.q.z] : nodes[i]);
  const adj = Array.from({ length: S + 2 }, () => []);
  const link = (i, j) => { const [x1, z1] = pos(i), [x2, z2] = pos(j), w = Math.hypot(x2 - x1, z2 - z1); adj[i].push([j, w]); adj[j].push([i, w]); };
  for (const e of edges) link(e.a, e.b);
  link(S, A.e.a); link(S, A.e.b); link(T, B.e.a); link(T, B.e.b);
  if (A.e === B.e) link(S, T);
  const dist = new Array(S + 2).fill(Infinity), prev = new Array(S + 2).fill(-1), done = new Array(S + 2).fill(false);
  dist[S] = 0;
  for (;;) {
    let u = -1; for (let i = 0; i < dist.length; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || dist[u] === Infinity || u === T) break;
    done[u] = true;
    for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
  }
  if (dist[T] === Infinity) return null;
  const out = []; for (let i = T; i >= 0; i = prev[i]) { const [x, z] = pos(i); out.unshift({ x, z }); if (i === S) break; }
  return out.filter((p, i) => !i || Math.hypot(p.x - out[i - 1].x, p.z - out[i - 1].z) > 0.05);
}
// Shift a road route into the right-hand lane (Nigeria drives on the right).
export function keepRight(pts, lane = 1.8) {
  if (pts.length < 2) return pts;
  const dir = (a, b) => { const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
  return pts.map((p, i) => {
    const [ax, az] = dir(pts[Math.max(0, i - 1)], pts[Math.max(1, i)]), [bx, bz] = dir(pts[Math.min(i, pts.length - 2)], pts[Math.min(i + 1, pts.length - 1)]);
    let rx = -(az + bz), rz = ax + bx; const l = Math.hypot(rx, rz) || 1; rx /= l; rz /= l;
    const cos = Math.max(0.5, rx * -az + rz * ax); // keep the lane width at bends
    return { ...p, x: p.x + (rx * lane) / cos, z: p.z + (rz * lane) / cos };
  });
}
export const roadDist = (x, z) => Math.min(nearestRoad(x, z).dist, Math.abs(z - AIRPORT_Z));
const at = (id) => SPOTS[id];

const HOSTEL_BLURB = 'Sleep, cook and gist with your roommates. Water and light are not guaranteed.';
const FAC_BLURB = 'Lectures run 08:00–16:00. Every 5th day is test day: write it here between 09:00 and 15:00.';

export const LOCATIONS = [
  { id: 'gate', ...at('gate'), name: 'Main Gate', actions: 'gate', h: 7, kind: 'gate', roof: 0x15803d,
    blurb: 'Main gate of the permanent site on Airport Road. It was renamed Yakubu Gowon University in 2024, but everyone still says UniAbuja. POS stands by day, suya mallams at night.' },
  { id: 'keke', ...at('keke'), name: 'Campus Keke Park', actions: 'keke', h: 4, kind: 'shed', roof: 0x222222,
    blurb: 'Catch a keke here. For more rides to town, go through the Main Gate to the Outside Keke Park.' },
  { id: 'outside-park', ...at('outside-park'), name: 'Outside Keke Park', actions: 'outside-park', h: 4, kind: 'shed', roof: 0xd97706,
    blurb: 'Just outside the Main Gate, across Airport Road. Catch a keke or okada to Giri, Iddo or Gwagwalada.' },
  { id: 'health', ...at('health'), name: 'University Medical Centre', actions: 'health', h: 6, color: '#f4f8fb', roof: 0xc62828,
    blurb: 'The main campus medical centre. Feeling run down? The nurses will patch you up.' },
  { id: 'cafeteria', ...at('cafeteria'), name: 'Cafeteria', actions: 'cafeteria', h: 6, color: '#fff3d6', roof: 0xe07a1f,
    blurb: 'Jollof, amala, rice and beans, puff-puff and plenty gist. Open 07:00–21:00.' },
  { id: 'sug', ...at('sug'), name: 'SUG Building', actions: 'sug', h: 8, color: '#e3f0fb', roof: 0x2e7d32,
    blurb: 'Students\' Union Government. Meetings, games and side hustles.' },
  { id: 'education', ...at('education'), name: 'Faculty of Education', actions: 'faculty', h: 9, color: '#fef9e7', roof: 0x00838f, blurb: FAC_BLURB },
  { id: 'envsci', ...at('envsci'), name: 'Faculty of Environmental Sciences', actions: 'faculty', h: 9, color: '#f1f8e9', roof: 0x558b2f, blurb: FAC_BLURB },
  { id: 'senate', ...at('senate'), name: 'Senate Building', actions: 'senate', h: 14, color: '#efe4cf', roof: 0x7a5a45, kind: 'senate',
    blurb: 'University administration. Check your results, register courses or find a work-study job.' },
  { id: 'library', ...at('library'), name: 'University Library', actions: 'library', h: 12, color: '#e7ddd5', roof: 0x5d4037,
    blurb: 'The main library on the permanent site. Quiet (mostly). Study here to prepare for tests. Open 08:00–22:00.' },
  { id: 'science', ...at('science'), name: 'Faculty of Science', actions: 'faculty', h: 10, color: '#fff3e0', roof: 0x1565c0, blurb: FAC_BLURB },
  { id: 'engineering', ...at('engineering'), name: 'Faculty of Engineering', actions: 'faculty', h: 10, color: '#eceff1', roof: 0x37474f, blurb: FAC_BLURB },
  { id: 'mgmt', ...at('mgmt'), name: 'Faculty of Management Sciences', actions: 'faculty', h: 10, color: '#e8eaf6', roof: 0x283593, blurb: FAC_BLURB },
  { id: 'law', ...at('law'), name: 'Faculty of Law', actions: 'faculty', h: 10, color: '#fdecea', roof: 0x8e0000, blurb: FAC_BLURB },
  { id: 'socsci', ...at('socsci'), name: 'Faculty of Social Sciences', actions: 'faculty', h: 10, color: '#eef6ee', roof: 0x6a1b9a, blurb: FAC_BLURB },
  { id: 'arts', ...at('arts'), name: 'Faculty of Arts', actions: 'faculty', h: 10, color: '#fce4ec', roof: 0xad1457, blurb: FAC_BLURB },
  { id: 'hostel-og', ...at('hostel-og'), name: 'Old Girls Hostel', actions: 'hostel', h: 12, color: '#f8e1e7', roof: 0x6d4c41, blurb: HOSTEL_BLURB },
  { id: 'hostel-ng', ...at('hostel-ng'), name: 'New Girls Hostel', actions: 'hostel', h: 12, color: '#fbe9f0', roof: 0x8d6e63, blurb: HOSTEL_BLURB },
  { id: 'hostel-ob', ...at('hostel-ob'), name: 'Old Boys Hostel', actions: 'hostel', h: 12, color: '#f0e0c0', roof: 0x4e342e, blurb: HOSTEL_BLURB },
  { id: 'hostel-int', ...at('hostel-int'), name: 'International Boys Hostel', actions: 'hostel', h: 12, color: '#e3f2fd', roof: 0x1e3a8a, blurb: HOSTEL_BLURB },
  { id: 'hostel-pg', ...at('hostel-pg'), name: 'Postgraduate Boys Hostel', actions: 'hostel', h: 12, color: '#ede7f6', roof: 0x4a148c, blurb: HOSTEL_BLURB },
  { id: 'hostel-nb', ...at('hostel-nb'), name: 'New Boys Hostel', actions: 'hostel', h: 12, color: '#e3f0e6', roof: 0x2e5d43, blurb: HOSTEL_BLURB },
  { id: 'hostel-ig', ...at('hostel-ig'), name: 'International Girls Hostel', actions: 'hostel', h: 12, color: '#fdeef4', roof: 0x7a2048, blurb: HOSTEL_BLURB },
  { id: 'hostel-pgg', ...at('hostel-pgg'), name: 'Postgraduate Girls Hostel', actions: 'hostel', h: 12, color: '#fbeaf3', roof: 0x86295e, blurb: HOSTEL_BLURB },
  { id: 'market', ...at('market'), name: 'Adelabu Market', actions: 'market', h: 4, kind: 'market', roof: 0x9ca3af,
    blurb: 'The campus market plaza in the heart of campus. Foodstuff, provisions, toiletries, data, ankara and plenty haggling. Open 06:40–23:30.' },
  { id: 'mosque', ...at('mosque'), name: 'Central Mosque', actions: 'mosque', h: 6, kind: 'mosque', color: '#f8fafc', roof: 0x15803d,
    blurb: 'The campus Central Mosque. Daily prayers, Jumu\'ah on Fridays and a Qur\'an study circle in the evenings.' },
  { id: 'sports', ...at('sports'), name: 'Sports Complex', actions: 'sports', h: 3, kind: 'field', roof: 0x2e7d32,
    blurb: 'Football, jogging and inter-faculty matches.' },
  { id: 'agric', ...at('agric'), name: 'Faculty of Agriculture', actions: 'faculty', h: 9, color: '#f1f8e0', roof: 0x689f38, blurb: FAC_BLURB },
  { id: 'vet', ...at('vet'), name: 'Faculty of Veterinary Medicine', actions: 'faculty', h: 9, color: '#eef7f6', roof: 0x00796b, blurb: FAC_BLURB },
  { id: 'healthsci', ...at('healthsci'), name: 'College of Health Sciences', actions: 'faculty', h: 10, color: '#f3f7fb', roof: 0x0277bd, blurb: FAC_BLURB },
  { id: 'convocation', ...at('convocation'), name: 'Convocation Square', actions: 'square', h: 6, kind: 'square', roof: 0x22c55e,
    blurb: 'The big paved square with covered grandstands and a raised stage where matriculation, convocation, shows and big parties happen.' },
  { id: 'ict', ...at('ict'), name: 'ICT Centre', actions: 'ict', h: 9, color: '#e8f1fb', roof: 0x0d47a1,
    blurb: 'The university ICT Centre: CBT exams, the portal help desk and free campus Wi-Fi when the network behaves.' },
  { id: 'tetfund', ...at('tetfund'), name: 'TETFund Lecture Halls', actions: 'halls', h: 9, color: '#f6f1e7', roof: 0x8d6e63,
    blurb: 'Big lecture theatres built with TETFund money. GST lectures, tutorials, and quiet reading when no class is on.' },
  { id: 'press', ...at('press'), name: 'University Press', actions: 'press', h: 7, color: '#fdf6ec', roof: 0x6d4c41,
    blurb: 'Textbooks, past questions, binding and printing. They sometimes need extra hands in the print room.' },
  { id: 'clinic', ...at('clinic'), name: 'Clinic', actions: 'health', h: 5, color: '#f4f8fb', roof: 0xc62828,
    blurb: 'A small clinic near the Central Mosque and the hostels. Quick check-ups and drugs.' },
  { id: 'cue', ...at('cue'), name: 'Cue & Play Spot', actions: 'snooker', h: 4, color: '#fff3e0', roof: 0x2e7d32,
    blurb: 'Snooker tables, cold drinks and football on the big screen. Loud on match nights.' },
  { id: 'minimart', ...at('minimart'), name: 'Freshfoods247 & Mini Mart', actions: 'minimart', h: 4, color: '#fffbea', roof: 0xf59e0b,
    blurb: 'Snacks, groceries and toiletries near the hostels. Open late.' },
  { id: 'cyber', ...at('cyber'), name: 'PEACE ICT Centre', actions: 'cyber', h: 4, color: '#eef2ff', roof: 0x3949ab,
    blurb: 'A private business centre: browsing, typing, printing and computer classes.' },
  { id: 'adem', ...at('adem'), name: 'Adem Baba Hostel', actions: 'privatehostel', h: 10, color: '#fdf2e9', roof: 0x795548,
    blurb: 'A private hostel by the campus edge. Pricier than the school hostels, with more light and less wahala.' },

];

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function makeLabel(text, { size = 48, color = '#fff', bg = 'rgba(0,0,0,0.55)', scale = 1, depthTest = false } = {}) {
  const font = `bold ${size}px system-ui, sans-serif`;
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = font;
  const w = Math.ceil(probe.measureText(text).width) + size;
  const h = Math.ceil(size * 1.6);
  const tex = canvasTex(w, h, (g) => {
    g.font = font;
    g.fillStyle = bg;
    g.beginPath(); g.roundRect(0, 0, w, h, h / 2); g.fill();
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 2);
  }, false);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest, transparent: true }));
  const k = (scale / size) * 0.9;
  s.scale.set(w * k, h * k, 1);
  s.renderOrder = 10;
  return s;
}

// Tags are sized in metres, so one right beside the camera could cover the screen. Keeps a tag to
// at most `share` of the screen's width, whatever the distance.
export function capLabel(s, camera, share = 0.6) {
  const base = s.userData.capBase ??= s.scale.clone();
  s.getWorldPosition(capAt);
  const visible = 2 * capAt.distanceTo(camera.position) * Math.tan(camera.fov * Math.PI / 360) / camera.zoom * camera.aspect;
  s.scale.copy(base).multiplyScalar(Math.min(1, visible * share / base.x));
}
const capAt = new THREE.Vector3();

const wallCanvasCache = new Map();
function wallMaterials(color, w, d, h) {
  if (!wallCanvasCache.has(color)) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = color; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 2; r++) {
      g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(0, r * 128 + 120, 256, 8);
      for (let col = 0; col < 4; col++) {
        g.fillStyle = '#5b6b78'; g.fillRect(14 + col * 64, 26 + r * 128, 36, 64);
        g.fillStyle = '#2f3b46'; g.fillRect(18 + col * 64, 30 + r * 128, 28, 56);
        g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(18 + col * 64, 30 + r * 128, 10, 56);
      }
    }
    wallCanvasCache.set(color, c);
  }
  const mk = (len) => {
    const t = new THREE.CanvasTexture(wallCanvasCache.get(color));
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(Math.max(1, Math.round(len / 8)), Math.max(1, Math.round(h / 6)));
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  };
  const plain = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
  return [mk(d), mk(d), plain, plain, mk(w), mk(w)];
}

function mesh(geo, mat, x, y, z, { cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}

const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });

function addBuilding(scene, L, out) {
  const { x, z, w, d, h } = L;
  scene.add(mesh(new THREE.BoxGeometry(w, h, d), wallMaterials(L.color, w, d, h), x, h / 2, z));
  const roofM = std(L.roof, { roughness: 0.7 });
  scene.add(mesh(new THREE.BoxGeometry(w + 1.2, 0.7, d + 1.2), roofM, x, h + 0.35, z));
  const [dx, dz] = L.door;
  const fx = x + dx * (w / 2), fz = z + dz * (d / 2);
  scene.add(mesh(new THREE.BoxGeometry(dx ? 0.3 : 3, 3.4, dz ? 0.3 : 3), std(0x4e342e), fx + dx * 0.05, 1.7, fz + dz * 0.05));
  scene.add(mesh(new THREE.BoxGeometry(dx ? 1.8 : 4.6, 0.25, dz ? 1.8 : 4.6), roofM, fx + dx * 0.9, 3.9, fz + dz * 0.9));
  let top = h + 0.7;
  if (L.kind === 'senate') {
    scene.add(mesh(new THREE.BoxGeometry(8, 6, 8), wallMaterials(L.color, 8, 8, 6), x, h + 3.7, z));
    scene.add(mesh(new THREE.BoxGeometry(9, 0.6, 9), roofM, x, h + 7, z));
    top = h + 7.3;
    const colGeo = new THREE.CylinderGeometry(0.4, 0.45, 7, 10);
    for (let i = 0; i < 6; i++) {
      const cx = x - 7.5 + i * 3;
      if (Math.abs(cx - x) < 1.6) continue;
      scene.add(mesh(colGeo, std(0xf7f1e3), cx, 3.5, fz + 2.2));
    }
    scene.add(mesh(new THREE.BoxGeometry(18, 0.6, 3.4), roofM, x, 7.2, fz + 1.7));
    out.circles.push(...[0, 1, 2, 3, 4, 5].map((i) => ({ x: x - 7.5 + i * 3, z: fz + 2.2, r: 0.45 })).filter((c) => Math.abs(c.x - x) >= 1.6));
  }
  out.boxes.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  return top;
}

function addGate(scene, L, out) {
  // Like the real main gate: red-brick arches over the two lanes, white trim, and a tall white spire with the crest in the middle.
  const brick = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#b4532a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e7d8c6';
    for (let y = 0; y < h; y += 16) { g.fillRect(0, y, w, 2); for (let x = (y / 16) % 2 ? 0 : 16; x < w; x += 32) g.fillRect(x, y, 2, 16); }
  });
  brick.repeat.set(3, 2);
  const brickM = new THREE.MeshStandardMaterial({ map: brick, roughness: 0.9 }), whiteM = std(0xf8fafc), greenM = std(0x15803d);
  for (const s of [-1, 1]) {
    // Pillars: an outer brick pier and an inner white one next to the spire.
    scene.add(mesh(new THREE.BoxGeometry(2, L.h, 2), brickM, s * 8, L.h / 2, L.z));
    scene.add(mesh(new THREE.BoxGeometry(2.4, 0.5, 2.4), whiteM, s * 8, L.h + 0.25, L.z));
    out.boxes.push({ minX: s * 8 - 1, maxX: s * 8 + 1, minZ: L.z - 1, maxZ: L.z + 1 });
    scene.add(mesh(new THREE.BoxGeometry(1, L.h - 1.2, 1.2), whiteM, s * 2.2, (L.h - 1.2) / 2, L.z));
    // Brick lintel over the lane with a white cap.
    scene.add(mesh(new THREE.BoxGeometry(6.8, 1.6, 1.8), brickM, s * 5.1, L.h - 0.8, L.z));
    scene.add(mesh(new THREE.BoxGeometry(7.2, 0.3, 2.1), whiteM, s * 5.1, L.h + 0.1, L.z));
  }
  // The white spire in the median, with the green crest near the top.
  scene.add(mesh(new THREE.BoxGeometry(2.6, 1.2, 2.6), whiteM, 0, 0.6, L.z));
  scene.add(mesh(new THREE.CylinderGeometry(0.55, 1.05, 15, 4), whiteM, 0, 8.7, L.z));
  scene.add(mesh(new THREE.ConeGeometry(0.6, 1.6, 4), whiteM, 0, 17, L.z));
  out.boxes.push({ minX: -1.3, maxX: 1.3, minZ: L.z - 1.3, maxZ: L.z + 1.3 });
  const crest = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#f8fafc'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#15803d'; g.beginPath(); g.arc(w / 2, h / 2, 118, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f8fafc'; g.beginPath(); g.arc(w / 2, h / 2, 82, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#15803d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 64px system-ui, sans-serif'; g.fillText('UA', w / 2, h / 2 + 4);
  }, false);
  const crestM = new THREE.MeshStandardMaterial({ map: crest, roughness: 0.6 });
  for (const s of [-1, 1]) { const c = mesh(new THREE.CircleGeometry(0.95, 32), crestM, 0, 12.6, L.z + s * 0.79); c.rotation.y = s < 0 ? Math.PI : 0; scene.add(c); }
  // Name boards on the lintels, facing the road both ways.
  const sign = canvasTex(1024, 160, (g, w, h) => {
    g.fillStyle = '#f8fafc'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#15803d'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 70px system-ui, sans-serif'; g.fillText('UNIVERSITY OF ABUJA', w / 2, 62);
    g.font = 'bold 30px system-ui, sans-serif'; g.fillText('YAKUBU GOWON UNIVERSITY', w / 2, 122);
  }, false);
  const signM = new THREE.MeshStandardMaterial({ map: sign, roughness: 0.6 });
  for (const s of [-1, 1]) for (const f of [-1, 1]) { const b = mesh(new THREE.PlaneGeometry(6.2, 1), signM, s * 5.1, L.h - 0.8, L.z + f * 0.91); b.rotation.y = f < 0 ? Math.PI : 0; scene.add(b); }
  // The white sign wall with the crest on the lawn beside the road, like the famous entrance photo.
  const wallSign = canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#15803d'; g.beginPath(); g.arc(120, h / 2, 92, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f4f4f2'; g.beginPath(); g.arc(120, h / 2, 62, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#15803d'; g.font = 'bold 48px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('UA', 120, h / 2 + 2);
    g.fillStyle = '#374151'; g.textAlign = 'left'; g.font = 'bold 84px system-ui, sans-serif'; g.fillText('UNIVERSITY OF ABUJA', 240, 108);
    g.font = 'bold 46px system-ui, sans-serif'; g.fillText('ABUJA', 520, 190);
  }, false);
  const wx = 15.5, wz = L.z - 6;
  scene.add(mesh(new THREE.BoxGeometry(9, 2.4, 0.8), [brickM, brickM, whiteM, whiteM, new THREE.MeshStandardMaterial({ map: wallSign, roughness: 0.7 }), whiteM], wx, 1.2, wz));
  scene.add(mesh(new THREE.BoxGeometry(9.4, 0.25, 1), greenM, wx, 2.5, wz));
  out.boxes.push({ minX: wx - 4.5, maxX: wx + 4.5, minZ: wz - 0.4, maxZ: wz + 0.4 });
}

function addMarket(scene, L, out) {
  // A two-storey plaza of small shops with bright signboards, and an arch over the entrance.
  const { x, z, w, d, h } = L, dz = L.door?.[1] || 1, front = z + dz * d / 2;
  scene.add(mesh(new THREE.BoxGeometry(w, h + 2, d), wallMaterials('#fff7e6', w, d, h + 2), x, (h + 2) / 2, z));
  scene.add(mesh(new THREE.BoxGeometry(w + 0.8, 0.4, d + 0.8), std(0x9ca3af, { roughness: 0.6 }), x, h + 2.2, z));
  const SHOPS = [['PHONE REPAIRS', '#1d4ed8'], ['MAI SHAI', '#ea580c'], ['BUKA', '#16a34a'], ['PERFUMES', '#7c3aed'], ['CYBER CAFÉ', '#0891b2'], ['JEWELLERY', '#ca8a04'], ['PROVISIONS', '#dc2626'], ['TOILETS', '#475569']];
  const boards = (list, sideX, sideZ, along, ry) => list.forEach(([txt, bg], i) => {
    const tex = canvasTex(256, 64, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = 'bold 30px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2 + 1); }, false);
    const o = (i - (list.length - 1) / 2) * along;
    const b = mesh(new THREE.PlaneGeometry(along * 0.92, 0.9), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), sideX(o), h - 0.4, sideZ(o)); b.rotation.y = ry; scene.add(b);
  });
  // Signboards along the front (either side of the entrance) and along both long sides.
  boards(SHOPS.slice(0, 2), (o) => x + (o < 0 ? -1 : 1) * (Math.abs(o) + 4), () => front + dz * 0.03, 5, dz > 0 ? 0 : Math.PI);
  boards(SHOPS.slice(2, 5), () => x - w / 2 - 0.03, (o) => z + o, 7, -Math.PI / 2);
  boards(SHOPS.slice(5, 8), () => x + w / 2 + 0.03, (o) => z + o, 7, Math.PI / 2);
  // Entrance arch with the plaza name.
  const sign = canvasTex(512, 96, (g, W, H) => { g.fillStyle = '#15803d'; g.fillRect(0, 0, W, H); g.fillStyle = '#fef3c7'; g.font = 'bold 54px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ADELABU MARKET', W / 2, H / 2 + 2); }, false);
  const signM = new THREE.MeshStandardMaterial({ map: sign, roughness: 0.6 }), white = std(0xf8fafc);
  for (const s of [-1, 1]) scene.add(mesh(new THREE.BoxGeometry(0.6, h + 3, 0.6), white, x + s * 2.6, (h + 3) / 2, front + dz * 0.5));
  scene.add(mesh(new THREE.BoxGeometry(6.4, 1.3, 0.4), [white, white, white, white, signM, signM], x, h + 3.2, front + dz * 0.5));
  scene.add(mesh(new THREE.BoxGeometry(3.6, 3.2, 0.2), std(0x334155), x, 1.6, front + dz * 0.02));
  out.boxes.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
}

function addMosque(scene, L, out) {
  // White prayer hall with a green dome and two minarets, like the campus Central Mosque.
  const { x, z, w, d, h } = L, white = std(0xf8fafc), green = std(0x15803d, { roughness: 0.5 }), gold = std(0xd4a017, { metalness: 0.4, roughness: 0.4 });
  scene.add(mesh(new THREE.BoxGeometry(w, h, d), wallMaterials('#f8fafc', w, d, h), x, h / 2, z));
  scene.add(mesh(new THREE.BoxGeometry(w + 0.6, 0.5, d + 0.6), white, x, h + 0.25, z));
  const dome = mesh(new THREE.SphereGeometry(w * 0.32, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), green, x, h + 0.5, z);
  scene.add(dome); scene.add(mesh(new THREE.CylinderGeometry(w * 0.33, w * 0.33, 1, 24), white, x, h + 0.5, z));
  scene.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), gold, x, h + 0.5 + w * 0.32 + 0.8, z));
  scene.add(mesh(new THREE.TorusGeometry(0.35, 0.07, 8, 16, Math.PI * 1.5), gold, x, h + 0.5 + w * 0.32 + 1.7, z));
  for (const s of [-1, 1]) {
    const mx = x + s * (w / 2 - 0.2), mz = z + d / 2 - 0.2;
    scene.add(mesh(new THREE.CylinderGeometry(0.55, 0.7, h + 8, 12), white, mx, (h + 8) / 2, mz));
    scene.add(mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.35, 12), white, mx, h + 5.5, mz));
    scene.add(mesh(new THREE.ConeGeometry(0.62, 1.8, 12), green, mx, h + 8.9, mz));
    out.boxes.push({ minX: mx - 0.7, maxX: mx + 0.7, minZ: mz - 0.7, maxZ: mz + 0.7 });
  }
  // Arched entrance in green.
  scene.add(mesh(new THREE.BoxGeometry(3.4, 3.8, 0.3), green, x, 1.9, z + d / 2 + 0.05));
  out.boxes.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
}

function addField(scene, L, out) {
  const { x, z, w, d } = L;
  const pitch = canvasTex(800, 520, (g, W, H) => {
    for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#3f8f3a' : '#4a9e43'; g.fillRect((i * W) / 10, 0, W / 10, H); }
    g.strokeStyle = '#fff'; g.lineWidth = 6;
    g.strokeRect(30, 30, W - 60, H - 60);
    g.beginPath(); g.moveTo(W / 2, 30); g.lineTo(W / 2, H - 30); g.stroke();
    g.beginPath(); g.arc(W / 2, H / 2, 70, 0, Math.PI * 2); g.stroke();
    g.strokeRect(30, H / 2 - 110, 110, 220); g.strokeRect(W - 140, H / 2 - 110, 110, 220);
  }, false);
  const geo = new THREE.PlaneGeometry(w, d);
  geo.rotateX(-Math.PI / 2);
  scene.add(mesh(geo, new THREE.MeshStandardMaterial({ map: pitch, roughness: 1 }), x, 0.035, z, { cast: false }));
  const white = std(0xffffff);
  for (const sx of [-1, 1]) {
    const gx = x + sx * (w / 2 - 1.2);
    for (const oz of [-2.4, 2.4]) scene.add(mesh(new THREE.BoxGeometry(0.15, 2.4, 0.15), white, gx, 1.2, z + oz));
    scene.add(mesh(new THREE.BoxGeometry(0.15, 0.15, 4.95), white, gx, 2.4, z));
  }
  // The stands sit on the side away from the entrance.
  const dz = L.door?.[1] || 1, sz = z - dz * (d / 2 + 2.5);
  for (let i = 0; i < 3; i++) scene.add(mesh(new THREE.BoxGeometry(w, 1, 1.2), std(i % 2 ? 0x15803d : 0xe5e7eb), x, 0.5 + i, sz + dz * (-1.9 + i * 0.9)));
  out.boxes.push(dz > 0 ? { minX: x - w / 2, maxX: x + w / 2, minZ: sz - 2.5, maxZ: sz + 0.4 } : { minX: x - w / 2, maxX: x + w / 2, minZ: sz - 0.4, maxZ: sz + 2.5 });
}

export function makeKeke() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(1.3, 1.1, 2.2), std(0xfacc15), 0, 0.9, 0));
  g.add(mesh(new THREE.BoxGeometry(1.4, 0.12, 2.1), std(0x111111), 0, 2.05, 0));
  for (const [px, pz] of [[-0.6, -1], [0.6, -1], [-0.6, 1], [0.6, 1]]) g.add(mesh(new THREE.BoxGeometry(0.08, 0.6, 0.08), std(0x111111), px, 1.7, pz));
  const wheel = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12);
  wheel.rotateZ(Math.PI / 2);
  for (const [px, pz] of [[0, 1.0], [-0.65, -0.7], [0.65, -0.7]]) g.add(mesh(wheel, std(0x1f1f1f), px, 0.3, pz));
  return g;
}

function addShed(scene, L, out) {
  const { x, z, w, d, h } = L;
  scene.add(mesh(new THREE.BoxGeometry(w + 1, 0.3, d + 1), std(L.roof), x, h, z));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) scene.add(mesh(new THREE.BoxGeometry(0.25, h, 0.25), std(0x9ca3af), x + sx * w / 2, h / 2, z + sz * d / 2));
  for (let i = 0; i < 3; i++) {
    const k = makeKeke();
    k.position.set(x + 2.5, 0, z - 2.6 + i * 2.6);
    k.rotation.y = Math.PI / 2;
    scene.add(k);
    out.circles.push({ x: x + 2.5, z: z - 2.6 + i * 2.6, r: 1.2 });
  }
}

function addSquare(scene, L, out) {
  // Convocation Square, from photos of the real one: a paved plaza of interlocking bricks with a few
  // patches of grass, long covered grandstands (green and white seats on concrete steps, under metal roofs
  // on grey steel columns) along the back and both sides, a raised white stage in front of the main stand,
  // and lawns with trees, red-shrub planters and lamp posts at the open front. Built facing +z.
  const { x, z, w, d } = L, back = z - d / 2, front = z + d / 2;
  const concrete = std(0xd6d3cd), steel = std(0x6b7280), roofM = std(0x9ca3af), fascia = std(0x15803d);
  // The plaza.
  const pav = canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = '#cfc6b4'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 16) for (let xx = (y / 16) % 2 ? -16 : 0; xx < W; xx += 32) { g.fillStyle = ((xx >> 5) + (y >> 4)) % 3 ? '#d8cfbd' : '#c4baa6'; g.fillRect(xx + 1, y + 1, 30, 14); }
  });
  pav.wrapS = pav.wrapT = THREE.RepeatWrapping; pav.repeat.set((w - 2) / 4, (d - 4) / 4);
  const plaza = new THREE.PlaneGeometry(w - 2, d - 4); plaza.rotateX(-Math.PI / 2);
  scene.add(mesh(plaza, new THREE.MeshStandardMaterial({ map: pav, roughness: 0.95 }), x, 0.045, z - 1, { cast: false }));
  for (const [gx, gz, gw, gd] of [[-5, 2, 3.5, 1.6], [6, 4, 2.6, 1.2], [-9, 6, 2, 1.1], [9, -1, 2.2, 1.4]]) {
    const patch = new THREE.CircleGeometry(1, 14); patch.rotateX(-Math.PI / 2); patch.scale(gw, 1, gd);
    scene.add(mesh(patch, std(0x6aa84f), x + gx, 0.05, z + gz, { cast: false }));
  }
  // Seats: rows of green seats with white blocks, drawn on the top of each step.
  const seatTex = canvasTex(256, 32, (g, W) => {
    g.fillStyle = '#9ca3af'; g.fillRect(0, 0, W, 32);
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 8 < 2 ? '#f8fafc' : '#15803d'; g.fillRect(i * 16 + 2, 4, 12, 22); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(i * 16 + 2, 22, 12, 4); }
  });
  // A covered stand of `rows` steps, `len` long, facing into the plaza along +local z; rotated into place.
  const stand = (cx, cz, len, rot, rows = 5, stairs = [0]) => {
    const grp = new THREE.Group(); grp.position.set(cx, 0, cz); grp.rotation.y = rot; scene.add(grp);
    const depth = rows * 0.9;
    for (let r = 0; r < rows; r++) {
      const h = 0.45 + r * 0.45, zz = depth / 2 - 0.45 - r * 0.9;
      grp.add(mesh(new THREE.BoxGeometry(len, h, 0.9), concrete, 0, h / 2, zz));
      const tex = seatTex.clone(); tex.needsUpdate = true; tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(len / 4, 1);
      grp.add(mesh(new THREE.BoxGeometry(len, 0.18, 0.55), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), 0, h + 0.09, zz - 0.1));
    }
    for (const sx of stairs) for (let r = 0; r < rows; r++) grp.add(mesh(new THREE.BoxGeometry(1.1, 0.47 + r * 0.45, 0.9), std(0xe7e5e4), sx, (0.47 + r * 0.45) / 2, depth / 2 - 0.45 - r * 0.9));
    const roofH = 0.45 * rows + 3.4;
    for (let k = 0; k <= Math.round(len / 4.5); k++) {
      const px = -len / 2 + (k * len) / Math.round(len / 4.5);
      grp.add(mesh(new THREE.BoxGeometry(0.22, roofH, 0.22), steel, px, roofH / 2, depth / 2 + 0.6));
      grp.add(mesh(new THREE.BoxGeometry(0.22, roofH + 0.6, 0.22), steel, px, (roofH + 0.6) / 2, -depth / 2));
    }
    const roof = mesh(new THREE.BoxGeometry(len + 0.8, 0.14, depth + 2), roofM, 0, roofH + 0.35, 0.3); roof.rotation.x = -0.09; grp.add(roof);
    grp.add(mesh(new THREE.BoxGeometry(len + 0.8, 0.45, 0.12), fascia, 0, roofH + 0.25, depth / 2 + 1.3));
    // Collision: the steps and the back row of columns.
    const c = Math.round(Math.cos(rot)), s = Math.round(Math.sin(rot)), hx = Math.abs(c) * len / 2 + Math.abs(s) * depth / 2, hz = Math.abs(s) * len / 2 + Math.abs(c) * depth / 2;
    out.boxes.push({ minX: cx - hx, maxX: cx + hx, minZ: cz - hz, maxZ: cz + hz });
    return roofH;
  };
  const mainLen = w * 0.62, sideLen = d * 0.62;
  const roofH = stand(x, back + 2.6, mainLen, 0, 6, [-mainLen / 4, mainLen / 4]);
  stand(x - w / 2 + 2.4, z - 2.5, sideLen, Math.PI / 2, 4, [0]);
  stand(x + w / 2 - 2.4, z - 2.5, sideLen, -Math.PI / 2, 4, [0]);
  // Name on the main stand's roof edge.
  const sign = canvasTex(1024, 96, (g, W, H) => { g.fillStyle = '#15803d'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; const txt = 'UNIVERSITY OF ABUJA · CONVOCATION SQUARE'; let fs = 40; do { g.font = `bold ${fs}px system-ui, sans-serif`; fs -= 2; } while (g.measureText(txt).width > W - 24 && fs > 12); g.fillText(txt, W / 2, H / 2 + 2); });
  scene.add(mesh(new THREE.PlaneGeometry(12, 1.3), new THREE.MeshStandardMaterial({ map: sign, roughness: 0.6 }), x, roofH + 0.95, back + 2.6 + 3.0 + 0.66));
  // Raised white stage with steps, in front of the main stand.
  const sz = back + 8.4;
  scene.add(mesh(new THREE.BoxGeometry(7, 0.9, 4.4), std(0xf1f5f9), x, 0.45, sz));
  for (let i = 0; i < 3; i++) scene.add(mesh(new THREE.BoxGeometry(2.4, 0.3 * (i + 1), 0.5), std(0xe2e8f0), x, 0.15 * (i + 1), sz + 2.2 + 1.25 - i * 0.5));
  out.boxes.push({ minX: x - 3.5, maxX: x + 3.5, minZ: sz - 2.2, maxZ: sz + 2.2 });
  // Front lawns: trees, low concrete planters with red shrubs, lamp posts.
  const gateLamp = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xffd27a, emissiveIntensity: 0 }); gateLamp.userData.glow = 3; (out.nightMats ??= new Set()).add(gateLamp);
  const shrub = std(0xb91c1c), leaf = std(0x2f7d32), trunk = std(0x5b3a1e);
  for (const s of [-1, 1]) {
    const px = x + s * (w / 2 - 5.5), pz = front - 2.2;
    scene.add(mesh(new THREE.BoxGeometry(6, 0.55, 1.6), concrete, px, 0.27, pz));
    for (let k = -2; k <= 2; k++) scene.add(mesh(new THREE.SphereGeometry(0.42, 8, 6), k % 2 ? shrub : leaf, px + k * 1.1, 0.75, pz));
    out.boxes.push({ minX: px - 3, maxX: px + 3, minZ: pz - 0.8, maxZ: pz + 0.8 });
    const tx = x + s * (w / 2 - 1.5), tz = front - 1.2;
    scene.add(mesh(new THREE.CylinderGeometry(0.18, 0.25, 2.6, 7), trunk, tx, 1.3, tz));
    const crown = mesh(new THREE.SphereGeometry(1.9, 9, 7), leaf, tx, 3.4, tz); crown.scale.y = 0.6; scene.add(crown);
    out.circles.push({ x: tx, z: tz, r: 0.4 });
    for (const lz of [z - 4, z + 4]) {
      const lx = x + s * 7.5;
      scene.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.5, 6), steel, lx, 2.75, lz));
      scene.add(mesh(new THREE.BoxGeometry(0.9, 0.2, 0.35), gateLamp, lx, 5.55, lz));
      out.circles.push({ x: lx, z: lz, r: 0.2 });
    }
  }
}

// Builds a structure whose builder assumes its door faces `design`, then turns it to face L.door and
// moves it to L. The builder gets a local copy of L at the origin.
function placed(scene, L, out, build, design = [0, 1]) {
  const q = (((Math.round((Math.atan2(L.door[0], L.door[1]) - Math.atan2(design[0], design[1])) / (Math.PI / 2))) % 4) + 4) % 4, swap = q % 2 === 1;
  const local = { ...L, x: 0, z: 0, w: swap ? L.d : L.w, d: swap ? L.w : L.d, door: design };
  const g = new THREE.Group(), o = { boxes: [], circles: [] };
  const r = build(g, local, o);
  g.position.set(L.x, 0, L.z); g.rotation.y = (q * Math.PI) / 2; scene.add(g);
  out.foreground.push(g);
  unstick(g.children.filter((o) => o.isMesh && !o.isInstancedMesh));
  const c = Math.round(Math.cos(g.rotation.y)), s = Math.round(Math.sin(g.rotation.y));
  const tp = (x, z) => [L.x + x * c + z * s, L.z - x * s + z * c];
  for (const b of o.boxes) { const [x1, z1] = tp(b.minX, b.minZ), [x2, z2] = tp(b.maxX, b.maxZ); out.boxes.push({ minX: Math.min(x1, x2), maxX: Math.max(x1, x2), minZ: Math.min(z1, z2), maxZ: Math.max(z1, z2) }); }
  for (const p of o.circles) { const [x, z] = tp(p.x, p.z); out.circles.push({ x, z, r: p.r }); }
  return r;
}

// Grass, earth, paving and road lie almost on each other. Tell the graphics card their order, so they
// never flicker from far away.
const under = (n) => ({ polygonOffset: true, polygonOffsetFactor: n, polygonOffsetUnits: n * 6 });
export function buildWorld(scene) {
  const out = { foreground: [], boxes: [], circles: [], buildings: [], locations: LOCATIONS, rings: [], labels: [], lampMat: null, paths: [], roads: ROADS, fence: FENCE };
  const noTree = [];
  const pad = (b, p) => ({ minX: b.minX - p, maxX: b.maxX + p, minZ: b.minZ - p, maxZ: b.maxZ + p });

  // Grass: fine blades in the texture, and big soft patches of greener and drier (harmattan)
  // ground painted into vertex colours so the tiling never shows.
  const grass = canvasTex(256, 256, (g) => {
    g.fillStyle = '#7dab4b'; g.fillRect(0, 0, 256, 256);
    const r = rng(3);
    for (let i = 0; i < 2600; i++) {
      const x = r() * 256, y = r() * 256, l = 2 + r() * 4;
      g.strokeStyle = r() > 0.55 ? `rgba(46,92,26,${0.15 + r() * 0.2})` : `rgba(214,230,140,${0.12 + r() * 0.18})`;
      g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 2, y - l); g.stroke();
    }
  });
  grass.repeat.set(60, 60);
  const groundGeo = new THREE.PlaneGeometry(500, 500, 125, 125);
  groundGeo.rotateX(-Math.PI / 2);
  {
    const pos = groundGeo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
    const lush = new THREE.Color('#f3f7ea'), dry = new THREE.Color('#f0d49a'), deep = new THREE.Color('#9fc283');
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const n = Math.sin(x * 0.045 + Math.sin(z * 0.03) * 2) * 0.5 + Math.sin(z * 0.06 - x * 0.02) * 0.35 + Math.sin((x + z) * 0.11) * 0.15;
      c.copy(lush).lerp(n > 0.25 ? dry : deep, Math.min(1, Math.abs(n - 0.25) * 1.4) * (n > 0.25 ? 0.75 : 0.9));
      col.set([c.r, c.g, c.b], i * 3);
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
  scene.add(mesh(groundGeo, new THREE.MeshStandardMaterial({ map: grass, roughness: 1, vertexColors: true, ...under(4) }), 0, 0, 0, { cast: false }));

  // Red laterite earth along the roads, the colour of Abuja's roadsides.
  const earth = canvasTex(128, 128, (g) => {
    g.fillStyle = '#b8683f'; g.fillRect(0, 0, 128, 128);
    const r = rng(11);
    for (let i = 0; i < 700; i++) { g.fillStyle = r() > 0.5 ? 'rgba(120,52,24,0.35)' : 'rgba(230,160,110,0.3)'; g.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2); }
  });
  const earthM = new THREE.MeshStandardMaterial({ map: earth, roughness: 1, ...under(3) });
  const worldUV = (geo, k) => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * k, p.getZ(i) * k); return geo; };
  const roadCanvas = (g) => {
    g.fillStyle = '#3d4046'; g.fillRect(0, 0, 64, 128);
    const r = rng(5);
    for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.07)'; g.fillRect(r() * 64, r() * 128, 1, 1); }
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(14, 0, 8, 128); g.fillRect(42, 0, 8, 128); // tyre tracks
    g.fillStyle = '#f2c14e'; g.fillRect(30, 8, 4, 52);
    g.fillStyle = '#e5e7eb'; g.fillRect(3, 0, 2, 128); g.fillRect(59, 0, 2, 128);
  };
  // Roads: one strip per straight piece, a round patch at each bend and junction, red earth underneath.
  const addSeg = ([ax, az], [bx, bz], y, width = ROAD_HALF * 2, mat = null) => {
    const len = Math.hypot(bx - ax, bz - az), geo = new THREE.PlaneGeometry(width, len);
    geo.rotateX(-Math.PI / 2); geo.rotateY(Math.atan2(bx - ax, bz - az)); geo.translate((ax + bx) / 2, 0, (az + bz) / 2);
    let m = mat;
    if (!m) { const tex = canvasTex(64, 128, roadCanvas); tex.repeat.set(1, len / 8); m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, ...under(1) }); }
    // Earth uses world-space texture coordinates, so overlapping strips at bends match exactly.
    scene.add(mesh(mat ? worldUV(geo, 0.25) : geo, m, 0, y, 0, { cast: false }));
  };
  const asphaltM = new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(64, 64, (g) => {
    g.fillStyle = '#3d4046'; g.fillRect(0, 0, 64, 64);
    const r = rng(5); for (let i = 0; i < 250; i++) { g.fillStyle = r() > 0.5 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.07)'; g.fillRect(r() * 64, r() * 64, 1, 1); }
  }) });
  const joint = (x, z, r, m, y) => { const geo = new THREE.CircleGeometry(r, 28); geo.rotateX(-Math.PI / 2); geo.translate(x, 0, z); scene.add(mesh(worldUV(geo, m === earthM ? 0.25 : 0.125), m, 0, y, 0, { cast: false })); };
  Object.values(ROADS).forEach((pts, ri) => {
    pts.slice(1).forEach((b, i) => { addSeg(pts[i], b, 0.01, ROAD_HALF * 2 + 3.2, earthM); addSeg(pts[i], b, 0.05 + ri * 0.008); });
    // A plain asphalt patch at every bend, junction and road end hides where the strips overlap.
    pts.forEach(([x, z]) => { joint(x, z, ROAD_HALF + 1.6, earthM, 0.01); joint(x, z, ROAD_HALF + 0.05, asphaltM, 0.14); });
  });
  addSeg([-260, AIRPORT_Z], [260, AIRPORT_Z], 0.01, 11.2, earthM);
  addSeg([-260, AIRPORT_Z], [260, AIRPORT_Z], 0.05);
  const airport = makeLabel('Airport Road', { size: 44, scale: 1.4 });
  airport.position.set(SPOTS.gate.x + 30, 3, AIRPORT_Z);
  scene.add(airport);
  const maccido = makeLabel('Mohammed Maccido Road', { size: 40, scale: 1.3 });
  maccido.position.set(18.1, 3, 50);
  scene.add(maccido);

  // Interlocking paving stones on the walkways.
  const paving = canvasTex(128, 128, (g) => {
    g.fillStyle = '#9b8f84'; g.fillRect(0, 0, 128, 128);
    const r = rng(9), tones = ['#c9b8a6', '#bfa996', '#d3c4b2', '#b79c8a', '#c4ad9a'];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) {
      const ox = (y % 2) * 16;
      g.fillStyle = tones[Math.floor(r() * tones.length)];
      g.fillRect(((x * 32 + ox) % 128) + 1, y * 16 + 1, 30, 14);
      if ((x * 32 + ox) % 128 > 96) g.fillRect(0, y * 16 + 1, ((x * 32 + ox) % 128) + 31 - 128, 14);
    }
  });
  const pathM = new THREE.MeshStandardMaterial({ map: paving, roughness: 0.95, ...under(2) });
  const pathSegs = []; // walkways as [a, b] segments, 3 m wide
  const addWalk = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az); if (len < 0.2) return;
    const geo = new THREE.PlaneGeometry(3, len + 1.5); geo.rotateX(-Math.PI / 2); geo.rotateY(Math.atan2(bx - ax, bz - az)); geo.translate((ax + bx) / 2, 0, (az + bz) / 2);
    scene.add(mesh(worldUV(geo, 0.4), pathM, 0, 0.035, 0, { cast: false }));
    pathSegs.push([[ax, az], [bx, bz]]); out.paths.push({ a: { x: ax, z: az }, b: { x: bx, z: bz }, w: 3 });
  };
  for (const L of LOCATIONS) {
    const [dx, dz] = L.door;
    L.doorPoint = { x: L.x + dx * (L.w / 2 + 2.5), z: L.z + dz * (L.d / 2 + 2.5) };
    const dp = L.doorPoint, rp = nearestRoad(dp.x, dp.z);
    // Stop the walkway at the road's edge.
    const k = rp.dist > ROAD_HALF ? (rp.dist - ROAD_HALF + 0.5) / rp.dist : 0;
    L.roadPoint = { x: rp.x, z: rp.z };
    if (L.kind !== 'gate') {
      addWalk(L.x + dx * (L.w / 2), L.z + dz * (L.d / 2), dp.x, dp.z);
      if (k > 0) addWalk(dp.x, dp.z, dp.x + (rp.x - dp.x) * k, dp.z + (rp.z - dp.z) * k);
    }

    let top;
    const building = new THREE.Group(); building.userData.location = L;
    if (L.kind === 'gate') { placed(scene, L, out, addGate, [0, -1]); top = L.h + 2; }
    else if (L.kind === 'mosque') { placed(scene, L, out, addMosque); top = L.h + 9; }
    else if (L.kind === 'market') { placed(scene, L, out, addMarket); top = L.h + 3; }
    else if (L.kind === 'field') { placed(scene, L, out, addField); top = 5; }
    else if (L.kind === 'square') { placed(scene, L, out, addSquare); top = 8; }
    else if (L.kind === 'shed') { placed(scene, L, out, addShed, [-1, 0]); top = L.h + 0.5; }
    else { top = buildDesign(building, L, out) ?? addBuilding(building, L, out); scene.add(building); out.buildings.push(building); }
    noTree.push(pad({ minX: L.x - L.w / 2, maxX: L.x + L.w / 2, minZ: L.z - L.d / 2, maxZ: L.z + L.d / 2 }, 4));

    const label = makeLabel(L.name, { size: 56, scale: 2, depthTest: true });
    L.top = top;
    label.position.set(L.x, top + 2.5, L.z);
    label.userData.base = label.scale.clone();
    out.labels.push(label);
    scene.add(label);

    const ringGeo = new THREE.RingGeometry(1.3, 1.8, 40);
    ringGeo.rotateX(-Math.PI / 2);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.85 }));
    ring.position.set(dp.x, 0.06, dp.z);
    scene.add(ring);
    out.rings.push(ring);
  }

  const wallM = std(0xe8dcc0);
  const F = FENCE, gx = SPOTS.gate.x;
  const walls = [
    { minX: F.minX, maxX: gx - 9, minZ: F.maxZ - 0.5, maxZ: F.maxZ + 0.5 }, { minX: gx + 9, maxX: F.maxX, minZ: F.maxZ - 0.5, maxZ: F.maxZ + 0.5 },
    { minX: F.minX - 0.5, maxX: F.minX + 0.5, minZ: F.minZ, maxZ: F.maxZ }, { minX: F.maxX - 0.5, maxX: F.maxX + 0.5, minZ: F.minZ, maxZ: F.maxZ },
    { minX: F.minX, maxX: F.maxX, minZ: F.minZ - 0.5, maxZ: F.minZ + 0.5 },
  ];
  for (const b of walls) {
    scene.add(mesh(new THREE.BoxGeometry(b.maxX - b.minX, 2.4, b.maxZ - b.minZ), wallM, (b.minX + b.maxX) / 2, 1.2, (b.minZ + b.maxZ) / 2));
    out.boxes.push(b);
  }

  const inRect = (x, z, b) => x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ;
  const pathDist = (x, z) => pathSegs.reduce((m, s) => { const q = closestOnSeg(x, z, s); return Math.min(m, Math.hypot(q.x - x, q.z - z)); }, Infinity);
  const inFence = (x, z, m) => x > F.minX + m && x < F.maxX - m && z > F.minZ + m && z < F.maxZ - m;
  // Street lights along every road, alternating sides, kept off junctions, walkways and buildings.
  const lampPos = [];
  out.lampTargets = []; out.lampHeads = [];
  const lampAim = [];
  for (const [a, b] of ROAD_SEGS) {
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), nx = -dz / len, nz = dx / len;
    for (let s = 7, i = 0; s < len - 5; s += 13, i++) for (const side of i % 2 ? [1, -1] : [-1, 1]) {
      const x = a[0] + (dx * s) / len + nx * 5.5 * side, z = a[1] + (dz * s) / len + nz * 5.5 * side;
      if (nearestRoad(x, z).dist < 5.2 || !inFence(x, z, 1.5) || pathDist(x, z) < 2.5 || noTree.some((r) => inRect(x, z, r)) || lampPos.some(([px, pz]) => Math.hypot(px - x, pz - z) < 8)) continue;
      lampPos.push([x, z]);
      // Aim the light partly onto the road rather than into the grass behind the pole.
      out.lampTargets.push([x - nx * side * 2.4, z - nz * side * 2.4]);
      out.lampHeads.push([x - nx * side * 1.5, 4.95, z - nz * side * 1.5]); lampAim.push(Math.atan2(-nx * side, -nz * side));
      break;
    }
  }
  const poleGeo = new THREE.CylinderGeometry(0.08, 0.1, 4.6, 6);
  poleGeo.translate(0, 2.3, 0);
  // An arm reaches over the road and carries a flat lamp.
  const armGeo = new THREE.CylinderGeometry(0.05, 0.07, 1.6, 6); armGeo.rotateX(Math.PI / 2 - 0.3); armGeo.translate(0, 4.8, 0.72);
  const bulbGeo = new THREE.BoxGeometry(0.42, 0.12, 0.85); bulbGeo.translate(0, 5.0, 1.55);
  out.lampMat = new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffd27a, emissiveIntensity: 0 });
  const poles = new THREE.InstancedMesh(mergeGeometries([poleGeo, armGeo]), std(0x4b5563), lampPos.length);
  const bulbs = new THREE.InstancedMesh(bulbGeo, out.lampMat, lampPos.length);
  const m4 = new THREE.Matrix4();
  lampPos.forEach(([x, z], i) => {
    m4.makeRotationY(lampAim[i]).setPosition(x, 0, z);
    poles.setMatrixAt(i, m4);
    bulbs.setMatrixAt(i, m4);
    out.circles.push({ x, z, r: 0.15 });
  });
  poles.castShadow = true;
  scene.add(poles, bulbs);

  const treeOk = (x, z) => {
    if (!inFence(x, z, 4) || roadDist(x, z) < 7 || pathDist(x, z) < 3) return false;
    if (Math.abs(x - gx) < 12 && z > F.maxZ - 18) return false;
    if (lampPos.some(([px, pz]) => Math.hypot(px - x, pz - z) < 1.5)) return false;
    return !noTree.some((b) => inRect(x, z, b));
  };
  // Palm trees line the gate avenue (Mohammed Maccido Road).
  const palms = [];
  ROADS.gate.slice(1).forEach((b, i) => {
    const a = ROADS.gate[i], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), nx = -dz / len, nz = dx / len;
    for (let s = 4; s < len; s += 10) for (const side of [-1, 1]) {
      const x = a[0] + (dx * s) / len + nx * 9.5 * side, z = a[1] + (dz * s) / len + nz * 9.5 * side;
      if (inFence(x, z, 3) && nearestRoad(x, z).dist > 8 && pathDist(x, z) > 2.5 && !noTree.some((r) => inRect(x, z, r)) && !palms.some(([px, pz]) => Math.hypot(px - x, pz - z) < 6)) palms.push([x, z]);
    }
  });
  const trees = [];
  const r = rng(7);
  for (let tries = 0; tries < 3600 && trees.length < 380; tries++) {
    const x = F.minX + 4 + r() * (F.maxX - F.minX - 8), z = F.minZ + 4 + r() * (F.maxZ - F.minZ - 8);
    if (treeOk(x, z) && !trees.some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 4)) trees.push([x, z]);
  }
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.32, 2.4, 6);
  trunkGeo.translate(0, 1.2, 0);
  const crownGeo = new THREE.IcosahedronGeometry(1.7, 0);
  crownGeo.translate(0, 3.4, 0);
  const trunks = new THREE.InstancedMesh(trunkGeo, std(0x6b4a2b), trees.length);
  const crowns = new THREE.InstancedMesh(crownGeo, new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9 }), trees.length);
  const greens = [0x3f7d2c, 0x4f8f34, 0x2f6b25, 0x5f9a3a, 0x6b8e23, 0x3c7a3a].map((c) => new THREE.Color(c));
  const flame = [new THREE.Color(0xe4572e), new THREE.Color(0xf08a24)]; // flame trees in bloom
  const q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  trees.forEach(([x, z], i) => {
    const k = 0.8 + r() * 0.6;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * Math.PI * 2);
    m4.compose(p.set(x, 0, z), q, s.set(k, k * (0.9 + r() * 0.3), k));
    trunks.setMatrixAt(i, m4);
    crowns.setMatrixAt(i, m4);
    crowns.setColorAt(i, i % 13 === 5 ? flame[i % 2] : greens[i % greens.length]);
    out.circles.push({ x, z, r: 0.45 * k });
  });
  trunks.castShadow = crowns.castShadow = true;
  scene.add(trunks, crowns);
  out.trees = trees.map(([x, z]) => ({ x, z })).concat(palms.map(([x, z]) => ({ x, z, palm: true })));

  // Palms: a slim leaning trunk and a crown of drooping fronds.
  const palmTrunk = new THREE.CylinderGeometry(0.16, 0.26, 6.2, 7);
  palmTrunk.translate(0, 3.1, 0);
  const frond = new THREE.BoxGeometry(0.5, 0.06, 2.6);
  frond.translate(0, 0, 1.3); frond.rotateX(0.38);
  const fronds = [];
  for (let k = 0; k < 8; k++) { const f = frond.clone(); f.rotateY((k / 8) * Math.PI * 2 + (k % 2) * 0.2); fronds.push(f); }
  const frondGeo = mergeGeometries(fronds);
  frondGeo.translate(0, 6.2, 0);
  const pT = new THREE.InstancedMesh(palmTrunk, std(0x8a6a4a), palms.length);
  const pF = new THREE.InstancedMesh(frondGeo, new THREE.MeshStandardMaterial({ color: 0x3f8a32, flatShading: true, roughness: 0.85 }), palms.length);
  palms.forEach(([x, z], i) => {
    const k = 0.9 + r() * 0.25;
    q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.12, r() * Math.PI * 2, (r() - 0.5) * 0.12));
    m4.compose(p.set(x, 0, z), q, s.set(k, k, k));
    pT.setMatrixAt(i, m4); pF.setMatrixAt(i, m4);
    out.circles.push({ x, z, r: 0.3 });
  });
  pT.castShadow = pF.castShadow = true;
  scene.add(pT, pF);
  out.foreground.push(...out.buildings, trunks, crowns, pT, pF);

  // Bougainvillea and hedges around the buildings (kept clear of doors and walkways).
  const bushes = [];
  const bushOk = (x, z) => pathDist(x, z) > 2.3 && !LOCATIONS.some((L) => Math.hypot(x - L.doorPoint.x, z - L.doorPoint.z) < 3.2 || inRect(x, z, pad({ minX: L.x - L.w / 2, maxX: L.x + L.w / 2, minZ: L.z - L.d / 2, maxZ: L.z + L.d / 2 }, 0.6)))
    && roadDist(x, z) > 5.5 && inFence(x, z, 1.5);
  for (const L of LOCATIONS) {
    if (L.kind === 'field' || L.kind === 'square' || L.kind === 'gate') continue;
    const n = Math.round((L.w + L.d) / 3.5);
    for (let k = 0; k < n * 3 && bushes.length < 400; k++) {
      const side = Math.floor(r() * 4), u = r() - 0.5, off = 1.2 + r() * 0.5;
      const x = side < 2 ? L.x + u * L.w : L.x + (side === 2 ? -1 : 1) * (L.w / 2 + off);
      const z = side < 2 ? L.z + (side === 0 ? -1 : 1) * (L.d / 2 + off) : L.z + u * L.d;
      if (bushOk(x, z) && !bushes.some((b) => Math.hypot(b[0] - x, b[1] - z) < 1.4)) bushes.push([x, z]);
    }
  }
  const bushGeo = new THREE.IcosahedronGeometry(0.75, 1);
  bushGeo.translate(0, 0.55, 0);
  const bush = new THREE.InstancedMesh(bushGeo, new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9 }), bushes.length);
  const bloom = [0xd6337f, 0xe0559a, 0xc2255c, 0xf08a24, 0x4a8a34, 0x3f7d2c, 0xb83280].map((c) => new THREE.Color(c));
  bushes.forEach(([x, z], i) => {
    const k = 0.7 + r() * 0.6;
    m4.compose(p.set(x, 0, z), q.identity(), s.set(k * (1 + r() * 0.4), k * 0.8, k));
    bush.setMatrixAt(i, m4); bush.setColorAt(i, bloom[Math.floor(r() * bloom.length)]);
    out.circles.push({ x, z, r: 0.55 * k });
  });
  bush.castShadow = true;
  scene.add(bush);

  // Granite hills on the horizon, like the rocks around Abuja.
  const rockGeo = new THREE.IcosahedronGeometry(1, 2);
  { const pa = rockGeo.attributes.position, rr = rng(21); for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); pa.setXYZ(i, pa.getX(i) * (1 + rr() * 0.12), Math.max(-0.2, y) * (1 + rr() * 0.1), pa.getZ(i) * (1 + rr() * 0.12)); } rockGeo.computeVertexNormals(); }
  const rockSpots = [[-190, -150, 34, 26], [-235, -40, 48, 34], [-205, 80, 30, 20], [200, -170, 40, 30], [245, -30, 36, 46], [215, 110, 44, 28], [-60, -235, 52, 30], [80, -225, 34, 24], [-120, 215, 38, 22], [130, 230, 46, 26]];
  const rocks = new THREE.InstancedMesh(rockGeo, new THREE.MeshStandardMaterial({ color: 0x9a8b7a, flatShading: true, roughness: 0.95, fog: true }), rockSpots.length);
  rockSpots.forEach(([x, z, w, h], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * 1.7); m4.compose(p.set(x, -3, z), q, s.set(w, h, w * 0.8)); rocks.setMatrixAt(i, m4); });
  scene.add(rocks);

  return out;
}
