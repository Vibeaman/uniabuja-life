// Faces, hairstyles and headwear for characters. Everything is built relative to the
// centre of the head (head sphere radius 0.17, stretched 0.95 x 1.12 x 1.0, facing +z).
import * as THREE from 'three';
import { featureOption, colourOf } from './wardrobe.js';
import { fabricTexture } from './fabric.js';

const cache = new Map();
const geo = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
const sphere = (r, w = 16, h = 12) => geo(`s${r},${w}`, () => new THREE.SphereGeometry(r, w, h));
const box = (x, y, z) => geo(`b${x},${y},${z}`, () => new THREE.BoxGeometry(x, y, z));
const cyl = (a, b, h, n = 10, open = false, t0 = 0, tl = Math.PI * 2) => geo(`c${a},${b},${h},${n},${open},${t0},${tl}`, () => new THREE.CylinderGeometry(a, b, h, n, 1, open, t0, tl));
const torus = (r, t, arc = Math.PI * 2) => geo(`t${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 8, 24, arc));
const cap = (low, r = 0.182) => geo(`cap${low},${r}`, () => new THREE.SphereGeometry(r, 22, 12, 0, Math.PI * 2, 0, Math.PI * low));

const FACE_SHAPES = { oval: [0.95, 1.12, 1.0, 0.92], round: [1.03, 1.04, 1.0, 1.0], long: [0.9, 1.22, 0.98, 0.86], square: [0.98, 1.1, 1.0, 1.12] };
const EYES = { round: [1.1, 0.85], almond: [1.32, 0.6], narrow: [1.38, 0.42], big: [1.32, 1.08] };
const BROWS = { thin: [0.058, 0.008, 0], natural: [0.065, 0.014, 0], bold: [0.075, 0.024, 0], arched: [0.066, 0.013, 0.3] };
const NOSES = { small: [0.024, 0.85, 1], medium: [0.03, 0.95, 1], wide: [0.031, 1.45, 0.95], long: [0.028, 0.9, 1.45] };

const mats = (p) => {
  if (!p.faceMats) {
    const m = (c, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...e });
    p.faceMats = {
      white: m('#f8fafc', { roughness: 0.3 }), iris: m('#2b1608', { roughness: 0.25 }), pupil: m('#050505', { roughness: 0.2 }),
      lip: m('#5b2a2a'), gold: m('#d4a017', { metalness: 0.8, roughness: 0.25 }), frame: m('#111827', { roughness: 0.4 }),
      lens: m('#0f172a', { transparent: true, opacity: 0.82, roughness: 0.1 }), clear: m('#e0f2fe', { transparent: true, opacity: 0.18, roughness: 0.05 }),
      stubble: m('#1b1b1b', { transparent: true, opacity: 0.45 }), mark: m('#2a1408', { transparent: true, opacity: 0.6 }), hat: m('#1d4ed8'), gele: m('#ffffff', { roughness: 0.7, side: THREE.DoubleSide }), white2: m('#f5f5f4'), hijab: m('#1e293b', { roughness: 0.85, side: THREE.DoubleSide }), hulaBand: m('#c9a227', { roughness: 0.5 }),
    };
  }
  return p.faceMats;
};
function adder(group) {
  return (g, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; group.add(o); return o; };
}

// Eyes, brows, nose, lips, facial hair, glasses, earrings, headwear and face shape.
export function setFace(ch, a) {
  const p = ch.userData.appearanceParts; if (!p?.faceG) return;
  const key = ['faceShape', 'eyes', 'eyeColor', 'brows', 'nose', 'lips', 'beard', 'glasses', 'earrings', 'hat', 'hair', 'marks'].map((k) => a[k]).join('|');
  if (p.faceKey === key) return;
  p.faceKey = key; p.faceG.clear(); p.hatG.clear();
  const M = mats(p), add = adder(p.faceG), hat = adder(p.hatG);
  const fs = FACE_SHAPES[a.faceShape] || FACE_SHAPES.oval;
  p.headMesh.scale.set(fs[0], fs[1], fs[2]); p.jaw.scale.set(fs[3], 0.66, 0.85);
  // Eyes: white, coloured iris and pupil.
  const e = EYES[a.eyes] || EYES.round;
  M.iris.color.set(featureOption('eyeColor', a.eyeColor)?.color || '#2b1608');
  for (const s of [-1, 1]) {
    add(sphere(0.03), M.white, s * 0.058, 0.03, 0.142, e[0], e[1] * 0.8, 0.5);
    add(sphere(0.018), M.iris, s * 0.058, 0.03, 0.152, 1, Math.min(1, e[1] * 1.15), 0.6);
    add(sphere(0.009), M.pupil, s * 0.058, 0.03, 0.161, 1, Math.min(1, e[1] * 1.15), 0.6);
    const b = BROWS[a.brows] || BROWS.natural, brow = add(box(b[0], b[1], 0.018), p.hairM, s * 0.06, 0.078 + b[2] * 0.02, 0.148);
    brow.rotation.z = -s * b[2];
  }
  // Nose.
  const n = NOSES[a.nose] || NOSES.medium;
  add(sphere(n[0]), p.skinM, 0, -0.015 - (n[2] - 1) * 0.02, 0.165, 0.9 * n[1], n[2], 1.1);
  if (a.nose === 'wide') for (const s of [-1, 1]) add(sphere(0.014), p.skinM, s * 0.026, -0.03, 0.158);
  // Lips.
  M.lip.color.set(a.lips === 'red' ? '#b91c1c' : a.lips === 'nude' ? '#8b5a4a' : '#5b2a2a');
  M.lip.roughness = a.lips === 'nude' || a.lips === 'red' ? 0.25 : 0.6;
  if (a.lips === 'smile') { const sm = add(torus(0.03, 0.007, Math.PI), M.lip, 0, -0.07, 0.15); sm.rotation.z = Math.PI; }
  else if (a.lips === 'natural') add(box(0.07, 0.016, 0.012), M.lip, 0, -0.088, 0.152);
  else { add(box(0.074, 0.018, 0.014), M.lip, 0, -0.082, 0.152); add(sphere(0.04), M.lip, 0, -0.097, 0.143, 0.95, 0.36, 0.42); }
  // Facial hair (same colour as the hair).
  if (a.beard === 'moustache' || a.beard === 'goatee' || a.beard === 'beard') add(box(0.09, 0.018, 0.02), p.hairM, 0, -0.058, 0.155);
  if (a.beard === 'goatee') add(sphere(0.035), p.hairM, 0, -0.14, 0.12, 1, 1.25, 0.8);
  if (a.beard === 'beard') add(sphere(0.13, 20, 14), p.hairM, 0, -0.105, 0.02, 0.98 * fs[3] / 0.92, 0.72, 0.92);
  if (a.beard === 'stubble') add(sphere(0.125, 20, 14), M.stubble, 0, -0.1, 0.018, 0.96 * fs[3] / 0.92, 0.7, 0.92);
  // Facial marks on the cheeks (Pele, Abaja and Gombo are traditional Yoruba styles).
  if (a.marks && a.marks !== 'none') for (const s of [-1, 1]) {
    const cheek = (x, y, len, rz) => { const m = add(box(len, 0.006, 0.006), M.mark, s * x, y, 0.13); m.rotation.y = s * 0.62; m.rotation.z = s * rz; return m; };
    if (a.marks === 'pele') for (let i = 0; i < 3; i++) cheek(0.1, -0.025 - i * 0.017, 0.04, 0);
    if (a.marks === 'abaja') for (let i = 0; i < 4; i++) cheek(0.098, -0.015 - i * 0.015, 0.06, 0);
    if (a.marks === 'gombo') for (let i = 0; i < 5; i++) cheek(0.1, -0.04, 0.05, -0.7 + i * 0.35);
    if (a.marks === 'beauty' && s === 1) add(sphere(0.007), M.pupil, 0.085, -0.06, 0.14);
  }
  // Glasses.
  if (a.glasses !== 'none') {
    const lens = a.glasses === 'shades' ? M.lens : M.clear;
    for (const s of [-1, 1]) {
      if (a.glasses === 'round') add(torus(0.034, 0.005), M.frame, s * 0.058, 0.03, 0.17);
      else { add(box(0.075, 0.008, 0.008), M.frame, s * 0.058, 0.063, 0.17); add(box(0.075, 0.008, 0.008), M.frame, s * 0.058, -0.004, 0.17); for (const t of [-1, 1]) add(box(0.008, 0.066, 0.008), M.frame, s * 0.058 + t * 0.037, 0.03, 0.17); }
      add(a.glasses === 'round' ? cyl(0.032, 0.032, 0.004, 16) : box(0.072, 0.062, 0.004), lens, s * 0.058, 0.03, 0.169).rotation.x = a.glasses === 'round' ? Math.PI / 2 : 0;
      add(box(0.006, 0.006, 0.17), M.frame, s * 0.157, 0.04, 0.085);
    }
    add(box(0.03, 0.006, 0.006), M.frame, 0, 0.04, 0.172);
  }
  // Earrings.
  for (const s of [-1, 1]) {
    if (a.earrings === 'studs') add(sphere(0.012), M.gold, s * 0.168, -0.045, 0.0);
    if (a.earrings === 'hoops') add(torus(0.022, 0.0045), M.gold, s * 0.168, -0.07, 0.0).rotation.y = Math.PI / 2;
  }
  // Headwear. Bulky hairstyles are tucked under hats.
  M.hat.color.copy(p.bagM.color);
  if (a.hat === 'cap') { hat(cap(0.5, 0.19), M.hat, 0, 0.035, -0.005, 1.0, 0.85, 1.05); hat(box(0.2, 0.012, 0.15), M.hat, 0, 0.045, 0.2).rotation.x = -0.12; hat(sphere(0.012), M.hat, 0, 0.2, 0); }
  if (a.hat === 'beanie') { hat(cap(0.56, 0.195), M.hat, 0, 0.025, -0.005, 1.0, 1.05, 1.02); const rim = hat(torus(0.183, 0.022), M.hat, 0, 0.0, -0.005, 1.0, 1.0, 1.05); rim.rotation.x = Math.PI / 2; hat(sphere(0.035), M.white2, 0, 0.235, -0.01); }
  if (a.hat === 'kufi') { hat(cyl(0.158, 0.165, 0.1, 18), M.white2, 0, 0.15, -0.01); hat(cyl(0.158, 0.158, 0.01, 18), M.white2, 0, 0.2, -0.01); }
  if (a.hat === 'gele') {
    // Aso-oke patterned fabric in the browser; a plain colour where there is no canvas (tests).
    const tex = typeof document === 'undefined' ? null : fabricTexture('asooke');
    M.gele.map = tex; M.gele.color.set(tex ? '#ffffff' : '#9f1239'); M.gele.needsUpdate = true;
    hat(sphere(0.2, 20, 14), M.gele, 0, 0.1, -0.03, 1.12, 0.72, 1.05);
    for (const [r, x, y] of [[-0.45, -0.1, 0.25], [0, 0, 0.29], [0.45, 0.1, 0.25], [0, 0, 0.2]]) { const f = hat(sphere(0.15, 16, 10), M.gele, x, y, -0.06, 0.95, 0.4, 0.22); f.rotation.z = r; }
  }
  if (a.hat === 'hijab' || a.hat === 'khimar') {
    // Matches the outfit colour. The face stays open; the cloth wraps the head, under the chin and over the shoulders.
    M.hijab.color.set(colourOf(a.full && a.full !== 'none' ? a.fullColor : a.topColor) || '#1e293b');
    const open = 0.95, wrap = new THREE.SphereGeometry(0.205, 28, 18, Math.PI / 2 + open, Math.PI * 2 - open * 2, 0, 2.3);
    hat(wrap, M.hijab, 0, 0.025, -0.012, 1.02, 1.08, 1.04);
    const long = a.hat === 'khimar';
    hat(new THREE.CylinderGeometry(0.165, long ? 0.42 : 0.3, long ? 0.62 : 0.3, 26, 1, true), M.hijab, 0, long ? -0.4 : -0.24, -0.01, 1, 1, 0.9);
  }
  if (a.hat === 'hula') {
    // Hausa embroidered cap: tall and round, with gold bands.
    M.hijab.color.set(colourOf(a.full && a.full !== 'none' ? a.fullColor : a.topColor) || '#f5f5f4');
    hat(cyl(0.162, 0.168, 0.15, 20), M.hijab, 0, 0.165, -0.01);
    for (const y of [0.11, 0.165, 0.22]) hat(cyl(0.165, 0.165, 0.012, 20), M.hulaBand, 0, y, -0.01, 1.01, 1, 1.01);
    hat(cyl(0.162, 0.162, 0.01, 20), M.hijab, 0, 0.24, -0.01);
  }
  const bulky = ['afro', 'puff', 'bun', 'bantu', 'twists', 'fade', 'cornrows', 'short'];
  p.hairGroup.visible = a.hat === 'hijab' || a.hat === 'khimar' ? false : a.hat === 'none' || !bulky.includes(a.hair) || false;
}

// Hairstyles.
export function setHair(ch, hairId) {
  const p = ch.userData.appearanceParts;
  if (p.hairId === hairId) return;
  p.hairId = hairId; p.hairGroup.clear(); p.hairM.side = THREE.DoubleSide;
  const add = adder(p.hairGroup), H = p.hairM;
  const lowCap = () => { add(cap(0.36), H, 0, 0.012, -0.012, 0.97, 1.12, 1.02).rotation.x = -0.35; };
  // Covers the top and back of the head, with the hairline above the brows.
  const fullCap = (s = 1) => { const m = add(cap(0.52), H, 0, 0.012, -0.02, 0.99 * s, 1.13 * s, 1.03 * s); m.rotation.x = -0.32; return m; };
  switch (hairId) {
    case 'bald': break;
    case 'fade': lowCap(); add(sphere(0.15, 18, 12), H, 0, 0.17, -0.02, 0.95, 1.15, 0.95); break;
    case 'afro': add(geo('afro', () => new THREE.IcosahedronGeometry(0.27, 2)), H, 0, 0.12, -0.06, 1, 0.8, 0.95); break;
    case 'puff': fullCap(); add(geo('puffball', () => new THREE.IcosahedronGeometry(0.12, 2)), H, 0, 0.24, -0.06); break;
    case 'bun': fullCap(); add(sphere(0.085), H, 0, 0.2, -0.12); break;
    case 'cornrows': {
      fullCap(0.99);
      for (let i = -3; i <= 3; i++) { const row = new THREE.Group(); row.rotation.x = -0.45; row.position.x = i * 0.034; p.hairGroup.add(row); const t = new THREE.Mesh(torus(0.178, 0.011, Math.PI * 0.85), H); t.rotation.y = -Math.PI / 2; t.scale.set(1, 1.1, 1); row.add(t); }
      break;
    }
    // Braids hang from the sides and back (angles 0..π put them behind the ears, never over the face).
    case 'braids': fullCap(); for (let i = 0; i < 9; i++) { const ang = Math.PI * (0.04 + i * 0.115); add(geo('strand', () => new THREE.CylinderGeometry(0.022, 0.016, 0.42, 6)), H, Math.cos(ang) * 0.16, -0.17, Math.sin(ang) * -0.16 - 0.02).rotation.x = -0.15; } break;
    case 'boxbraids': fullCap(); for (let i = 0; i < 15; i++) { const ang = Math.PI * (0.02 + i * 0.0686); add(geo('long', () => new THREE.CylinderGeometry(0.02, 0.016, 0.62, 6)), H, Math.cos(ang) * 0.165, -0.27, Math.sin(ang) * -0.165 - 0.03).rotation.x = -0.12; } break;
    case 'locs': fullCap(1.02); for (let i = 0; i < 20; i++) { const ang = (i / 20) * Math.PI * 2; if (Math.sin(ang) > -0.05) continue; /* only behind the ears: strands never hang over the face */ const m = add(geo('loc', () => new THREE.CylinderGeometry(0.03, 0.024, 0.36, 6)), H, Math.cos(ang) * 0.17, -0.1, Math.sin(ang) * 0.17 - 0.03); m.rotation.z = Math.cos(ang) * 0.25; m.rotation.x = -Math.sin(ang) * 0.25; } break;
    case 'freeform': fullCap(1.04); for (let i = 0; i < 22; i++) { const ang = i * 2.39996, r = 0.12 + (i % 4) * 0.018; if (Math.sin(ang) > -0.05) continue; /* nothing in front of the face */ const len = 0.16 + ((i * 37) % 11) / 30; const m = add(geo('ff' + (i % 5), () => new THREE.CylinderGeometry(0.034, 0.02, 0.2 + (i % 5) * 0.07, 5)), H, Math.cos(ang) * r, -0.02 - len * 0.4 + (i % 3) * 0.02, Math.sin(ang) * r - 0.02); m.rotation.z = Math.cos(ang) * (0.2 + (i % 3) * 0.1); m.rotation.x = -Math.sin(ang) * (0.2 + (i % 4) * 0.07); m.rotation.y = i; } break;
    case 'twists': fullCap(); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.03 + (i % 5) * 0.022, x = Math.cos(a) * r, z = Math.sin(a) * r - 0.03; const m = add(geo('twist', () => new THREE.CylinderGeometry(0.018, 0.024, 0.1, 6)), H, x, 0.2 - r * 0.6, z); m.rotation.z = -x * 4; m.rotation.x = z * 4; } break;
    case 'bantu': fullCap(); for (const [x, z] of [[0, 0.05], [-0.09, 0], [0.09, 0], [-0.06, -0.1], [0.06, -0.1], [0, -0.04]]) add(sphere(0.045), H, x, 0.17 + (z > 0 ? 0 : 0.02), z, 1, 0.85, 1); break;
    case 'ponytail': { fullCap(); add(sphere(0.03), p.bagM, 0, 0.08, -0.18); const tail = add(geo('tail', () => new THREE.CapsuleGeometry(0.05, 0.28, 4, 10)), H, 0, -0.08, -0.22); tail.rotation.x = 0.25; break; }
    case 'long': fullCap(1.02); add(cyl(0.19, 0.22, 0.5, 20, true, Math.PI * 0.32, Math.PI * 1.36), H, 0, -0.17, -0.01); break;
    case 'bob': fullCap(1.02); add(cyl(0.19, 0.205, 0.22, 20, true, Math.PI * 0.28, Math.PI * 1.44), H, 0, -0.04, -0.01); add(box(0.2, 0.05, 0.05), H, 0, 0.13, 0.15); break;
    default: lowCap();
  }
  p.faceKey = null; // re-check whether a hat hides this style
}
