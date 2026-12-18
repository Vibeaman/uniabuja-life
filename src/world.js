import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDesign } from './buildings.js';

export const ROADS_Z = [35, -10, -55];
const CROSS_HALF = 92;

const HOSTEL_BLURB = 'Sleep, cook and gist with your roommates. Water and light are not guaranteed.';
const FAC_BLURB = 'Lectures run 08:00–16:00. Every 5th day is test day: write it here between 09:00 and 15:00.';

export const LOCATIONS = [
  { id: 'gate', name: 'Main Gate', actions: 'gate', x: 0, z: 95, w: 18, d: 3, h: 7, door: [0, -1], kind: 'gate', roof: 0x15803d,
    blurb: 'Main gate of the permanent site on Airport Road. It was renamed Yakubu Gowon University in 2024, but everyone still says UniAbuja. POS stands by day, suya mallams at night.' },
  { id: 'keke', name: 'Campus Keke Park', actions: 'keke', x: 18, z: 85, w: 10, d: 8, h: 4, door: [-1, 0], kind: 'shed', roof: 0x222222,
    blurb: 'Catch a keke here. For more rides to town, go through the Main Gate to the Outside Keke Park.' },
  { id: 'outside-park', name: 'Outside Keke Park', actions: 'outside-park', x: 18, z: 102, w: 10, d: 8, h: 4, door: [-1, 0], kind: 'shed', roof: 0xd97706,
    blurb: 'Just outside the Main Gate. Catch a keke or okada to Giri, Iddo or Gwagwalada.' },
  { id: 'health', name: 'Health Centre', actions: 'health', x: 90, z: -80, w: 14, d: 10, h: 6, door: [0, 1], color: '#f4f8fb', roof: 0xc62828,
    blurb: 'Feeling run down? The nurses will patch you up.' },
  { id: 'cafeteria', name: 'Cafeteria', actions: 'cafeteria', x: 65, z: 55, w: 18, d: 12, h: 6, door: [0, -1], color: '#fff3d6', roof: 0xe07a1f,
    blurb: 'Jollof, amala, rice and beans, puff-puff and plenty gist. Open 07:00–21:00.' },
  { id: 'sug', name: 'SUG Building', actions: 'sug', x: 28, z: 55, w: 18, d: 12, h: 8, door: [0, -1], color: '#e3f0fb', roof: 0x2e7d32,
    blurb: 'Students\' Union Government. Meetings, games and side hustles.' },
  { id: 'education', name: 'Faculty of Education', actions: 'faculty', x: 47, z: -80, w: 20, d: 14, h: 9, door: [0, 1], color: '#fef9e7', roof: 0x00838f, blurb: FAC_BLURB },
  { id: 'envsci', name: 'Faculty of Environmental Sciences', actions: 'faculty', x: 65, z: 15, w: 20, d: 14, h: 9, door: [0, 1], color: '#f1f8e9', roof: 0x558b2f, blurb: FAC_BLURB },
  { id: 'senate', name: 'Senate Building', actions: 'senate', x: -28, z: 15, w: 22, d: 14, h: 14, door: [0, 1], color: '#efe4cf', roof: 0x7a5a45, kind: 'senate',
    blurb: 'University administration. Check your results, register courses or find a work-study job.' },
  { id: 'library', name: 'University Library', actions: 'library', x: 28, z: 15, w: 22, d: 14, h: 12, door: [0, 1], color: '#e7ddd5', roof: 0x5d4037,
    blurb: 'The main library on the permanent site. Quiet (mostly). Study here to prepare for tests. Open 08:00–22:00.' },
  { id: 'science', name: 'Faculty of Science', actions: 'faculty', x: 28, z: -30, w: 20, d: 14, h: 10, door: [0, 1], color: '#fff3e0', roof: 0x1565c0, blurb: FAC_BLURB },
  { id: 'engineering', name: 'Faculty of Engineering', actions: 'faculty', x: 65, z: -30, w: 20, d: 14, h: 10, door: [0, 1], color: '#eceff1', roof: 0x37474f, blurb: FAC_BLURB },
  { id: 'mgmt', name: 'Faculty of Management Sciences', actions: 'faculty', x: -65, z: 15, w: 20, d: 14, h: 10, door: [0, 1], color: '#e8eaf6', roof: 0x283593, blurb: FAC_BLURB },
  { id: 'law', name: 'Faculty of Law', actions: 'faculty', x: -65, z: -30, w: 20, d: 14, h: 10, door: [0, 1], color: '#fdecea', roof: 0x8e0000, blurb: FAC_BLURB },
  { id: 'socsci', name: 'Faculty of Social Sciences', actions: 'faculty', x: -28, z: -30, w: 20, d: 14, h: 10, door: [0, 1], color: '#eef6ee', roof: 0x6a1b9a, blurb: FAC_BLURB },
  { id: 'arts', name: 'Faculty of Arts', actions: 'faculty', x: 20, z: -80, w: 20, d: 14, h: 10, door: [0, 1], color: '#fce4ec', roof: 0xad1457, blurb: FAC_BLURB },
  { id: 'hostel-og', name: 'Old Girls Hostel', actions: 'hostel', x: -22, z: -80, w: 16, d: 14, h: 12, door: [0, 1], color: '#f8e1e7', roof: 0x6d4c41, blurb: HOSTEL_BLURB },
  { id: 'hostel-ng', name: 'New Girls Hostel', actions: 'hostel', x: -80, z: -80, w: 16, d: 14, h: 12, door: [0, 1], color: '#fbe9f0', roof: 0x8d6e63, blurb: HOSTEL_BLURB },
  { id: 'hostel-ob', name: 'Old Boys Hostel', actions: 'hostel', x: -62, z: -80, w: 16, d: 14, h: 12, door: [0, 1], color: '#f0e0c0', roof: 0x4e342e, blurb: HOSTEL_BLURB },
  { id: 'hostel-int', name: 'International Hostel', actions: 'hostel', x: -44, z: -80, w: 16, d: 14, h: 12, door: [0, 1], color: '#e3f2fd', roof: 0x1e3a8a, blurb: HOSTEL_BLURB },
  { id: 'hostel-pg', name: 'Postgraduate Hostel', actions: 'hostel', x: -90, z: 58, w: 16, d: 14, h: 12, door: [0, -1], color: '#ede7f6', roof: 0x4a148c, blurb: HOSTEL_BLURB },
  { id: 'market', name: 'Adelabu Market', actions: 'market', x: -93, z: 15, w: 20, d: 28, h: 4, door: [0, 1], kind: 'market', roof: 0x9ca3af,
    blurb: 'The campus market by Mohammed Maccido Road. Foodstuff, provisions, toiletries, data, ankara and plenty haggling. Open 06:40–23:30.' },
  { id: 'mosque', name: 'Central Mosque', actions: 'mosque', x: -98, z: -80, w: 14, d: 14, h: 6, door: [0, 1], kind: 'mosque', color: '#f8fafc', roof: 0x15803d,
    blurb: 'The campus Central Mosque. Daily prayers, Jumu\'ah on Fridays and a Qur\'an study circle in the evenings.' },
  { id: 'sports', name: 'Sports Complex', actions: 'sports', x: -46, z: 66, w: 40, d: 26, h: 3, door: [0, -1], kind: 'field', roof: 0x2e7d32,
    blurb: 'Football, jogging and inter-faculty matches.' },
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

export function buildWorld(scene) {
  const out = { boxes: [], circles: [], buildings: [], locations: LOCATIONS, rings: [], labels: [], lampMat: null, paths: [], roads: { z: ROADS_Z, half: CROSS_HALF } };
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
  scene.add(mesh(groundGeo, new THREE.MeshStandardMaterial({ map: grass, roughness: 1, vertexColors: true }), 0, 0, 0, { cast: false }));

  // Red laterite earth along the roads, the colour of Abuja's roadsides.
  const earth = canvasTex(128, 128, (g) => {
    g.fillStyle = '#b8683f'; g.fillRect(0, 0, 128, 128);
    const r = rng(11);
    for (let i = 0; i < 700; i++) { g.fillStyle = r() > 0.5 ? 'rgba(120,52,24,0.35)' : 'rgba(230,160,110,0.3)'; g.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2); }
  });
  const earthM = new THREE.MeshStandardMaterial({ map: earth, roughness: 1 });
  const worldUV = (geo, k) => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * k, p.getZ(i) * k); return geo; };
  const addVerge = (cx, cz, len, alongX, width) => {
    const geo = new THREE.PlaneGeometry(alongX ? len : width + 3.2, alongX ? width + 3.2 : len);
    geo.rotateX(-Math.PI / 2);
    geo.translate(cx, 0, cz);
    scene.add(mesh(worldUV(geo, 0.25), earthM, 0, 0.014, 0, { cast: false }));
  };

  const roadCanvas = (g) => {
    g.fillStyle = '#3d4046'; g.fillRect(0, 0, 64, 128);
    const r = rng(5);
    for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.07)'; g.fillRect(r() * 64, r() * 128, 1, 1); }
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(14, 0, 8, 128); g.fillRect(42, 0, 8, 128); // tyre tracks
    g.fillStyle = '#f2c14e'; g.fillRect(30, 8, 4, 52);
    g.fillStyle = '#e5e7eb'; g.fillRect(3, 0, 2, 128); g.fillRect(59, 0, 2, 128);
  };
  const addRoad = (cx, cz, len, alongX, y, width = 8) => {
    const geo = new THREE.PlaneGeometry(width, len);
    geo.rotateX(-Math.PI / 2);
    if (alongX) geo.rotateY(Math.PI / 2);
    const t = canvasTex(64, 128, roadCanvas);
    t.repeat.set(1, len / 8);
    scene.add(mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }), cx, y, cz, { cast: false }));
  };
  addRoad(0, 1.5, 203, false, 0.02);
  for (const rz of ROADS_Z) addRoad(0, rz, CROSS_HALF * 2, true, 0.03);
  addRoad(0, 103, 260, true, 0.03);
  addVerge(0, 1.5, 203, false, 8);
  for (const rz of ROADS_Z) addVerge(0, rz, CROSS_HALF * 2, true, 8);
  addVerge(0, 103, 260, true, 8);
  const airport = makeLabel('Airport Road', { size: 44, scale: 1.4 });
  airport.position.set(30, 3, 103);
  scene.add(airport);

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
  const pathM = new THREE.MeshStandardMaterial({ map: paving, roughness: 0.95 });
  const pathRects = [];
  for (const L of LOCATIONS) {
    const [dx, dz] = L.door;
    L.doorPoint = { x: L.x + dx * (L.w / 2 + 2.5), z: L.z + dz * (L.d / 2 + 2.5) };
    const dp = L.doorPoint;
    if (Math.abs(dp.x) < 4.5 || dx !== 0) L.roadPoint = { x: 0, z: dp.z };
    else L.roadPoint = { x: dp.x, z: ROADS_Z.reduce((a, b) => (Math.abs(b - dp.z) < Math.abs(a - dp.z) ? b : a)) };
    if (L.kind !== 'gate') {
      const faceX = L.x + dx * (L.w / 2), faceZ = L.z + dz * (L.d / 2);
      let rect;
      if (dz) rect = { minX: dp.x - 1.5, maxX: dp.x + 1.5, minZ: Math.min(faceZ, L.roadPoint.z), maxZ: Math.max(faceZ, L.roadPoint.z) };
      else rect = { minX: Math.min(faceX, 0), maxX: Math.max(faceX, 0), minZ: dp.z - 1.5, maxZ: dp.z + 1.5 };
      const geo = new THREE.PlaneGeometry(rect.maxX - rect.minX, rect.maxZ - rect.minZ);
      geo.rotateX(-Math.PI / 2);
      geo.translate((rect.minX + rect.maxX) / 2, 0, (rect.minZ + rect.maxZ) / 2);
      scene.add(mesh(worldUV(geo, 0.4), pathM, 0, 0.016, 0, { cast: false }));
      noTree.push(pad(rect, 1.5));
      pathRects.push(pad(rect, 0.8));
      out.paths.push(rect);
    }

    let top;
    const building = new THREE.Group(); building.userData.location = L;
    if (L.kind === 'gate') { addGate(scene, L, out); top = L.h + 2; }
    else if (L.kind === 'mosque') { addMosque(scene, L, out); top = L.h + 9; }
    else if (L.kind === 'market') { addMarket(scene, L, out); top = L.h + 3; }
    else if (L.kind === 'field') { addField(scene, L, out); top = 5; }
    else if (L.kind === 'shed') { addShed(scene, L, out); top = L.h + 0.5; }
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
  const walls = [
    { minX: -110, maxX: -9, minZ: 94.5, maxZ: 95.5 }, { minX: 9, maxX: 110, minZ: 94.5, maxZ: 95.5 },
    { minX: -110.5, maxX: -109.5, minZ: -110, maxZ: 95 }, { minX: 109.5, maxX: 110.5, minZ: -110, maxZ: 95 },
    { minX: -110, maxX: 110, minZ: -110.5, maxZ: -109.5 },
  ];
  for (const b of walls) {
    scene.add(mesh(new THREE.BoxGeometry(b.maxX - b.minX, 2.4, b.maxZ - b.minZ), wallM, (b.minX + b.maxX) / 2, 1.2, (b.minZ + b.maxZ) / 2));
    out.boxes.push(b);
  }

  const flagTex = canvasTex(96, 48, (g) => {
    g.fillStyle = '#008751'; g.fillRect(0, 0, 96, 48);
    g.fillStyle = '#fff'; g.fillRect(32, 0, 32, 48);
  }, false);
  scene.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 9, 8), std(0xcbd5e1), -12, 4.5, 27));
  const flag = mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide }), -10.65, 8.2, 27);
  scene.add(flag);
  out.circles.push({ x: -12, z: 27, r: 0.3 });
  noTree.push({ minX: -15, maxX: -9, minZ: 24, maxZ: 30 });

  const lampPos = [];
  for (let z = -95; z <= 90; z += 18) if (!ROADS_Z.some((rz) => Math.abs(z - rz) < 6)) lampPos.push([5.5, z], [-5.5, z]);
  for (const rz of ROADS_Z) for (let x = -85; x <= 85; x += 18) if (Math.abs(x) > 8) lampPos.push([x, rz - 5.5]);
  const poleGeo = new THREE.CylinderGeometry(0.08, 0.1, 4.6, 6);
  poleGeo.translate(0, 2.3, 0);
  const bulbGeo = new THREE.SphereGeometry(0.32, 10, 8);
  bulbGeo.translate(0, 4.7, 0);
  out.lampMat = new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffd27a, emissiveIntensity: 0 });
  const poles = new THREE.InstancedMesh(poleGeo, std(0x4b5563), lampPos.length);
  const bulbs = new THREE.InstancedMesh(bulbGeo, out.lampMat, lampPos.length);
  const m4 = new THREE.Matrix4();
  lampPos.forEach(([x, z], i) => {
    m4.makeTranslation(x, 0, z);
    poles.setMatrixAt(i, m4);
    bulbs.setMatrixAt(i, m4);
    out.circles.push({ x, z, r: 0.15 });
  });
  poles.castShadow = true;
  scene.add(poles, bulbs);

  const inRect = (x, z, b) => x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ;
  const treeOk = (x, z) => {
    if (Math.abs(x) < 7 && z > -104) return false;
    if (ROADS_Z.some((rz) => Math.abs(z - rz) < 7 && Math.abs(x) < CROSS_HALF + 4)) return false;
    if (z > 91 || z < -106 || Math.abs(x) > 106) return false;
    if (Math.abs(x) < 10 && z > 76) return false;
    return !noTree.some((b) => inRect(x, z, b));
  };
  // Palm trees line the main avenue.
  const palms = [];
  for (let z = -100; z <= 88; z += 10) for (const x of [-9.5, 9.5]) if (treeOk(x, z)) palms.push([x, z]);
  const trees = [];
  const r = rng(7);
  for (let tries = 0; tries < 2000 && trees.length < 260; tries++) {
    const x = -106 + r() * 212, z = -106 + r() * 197;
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

  // Bougainvillea and hedges around the buildings (kept clear of doors and walkways).
  const bushes = [];
  const bushOk = (x, z) => !pathRects.some((b) => inRect(x, z, b)) && !LOCATIONS.some((L) => Math.hypot(x - L.doorPoint.x, z - L.doorPoint.z) < 3.2 || inRect(x, z, pad({ minX: L.x - L.w / 2, maxX: L.x + L.w / 2, minZ: L.z - L.d / 2, maxZ: L.z + L.d / 2 }, 0.6)))
    && !(Math.abs(x) < 5.5) && !ROADS_Z.some((rz) => Math.abs(z - rz) < 5.5) && Math.abs(z - 103) > 5.5;
  for (const L of LOCATIONS) {
    if (L.kind === 'field' || L.kind === 'gate') continue;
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
