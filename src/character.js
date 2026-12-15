import * as THREE from 'three';
import { normaliseAppearance, outfitById, SKIN_TONES } from './wardrobe.js';
import { fabricTexture } from './fabric.js';

// Rounded, human-proportioned characters (about 2.1 units tall, facing +z).
// Arms bend at the elbow and legs at the knee, so walking and sitting look natural.
const geoCache = new Map();
const cached = (key, make) => { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); };
const capsule = (r, len) => cached(`c${r},${len}`, () => new THREE.CapsuleGeometry(r, len, 6, 12));
const sphere = (r) => cached(`s${r}`, () => new THREE.SphereGeometry(r, 18, 14));
const box = (w, h, d) => cached(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const cyl = (rt, rb, h) => cached(`y${rt},${rb},${h}`, () => new THREE.CylinderGeometry(rt, rb, h, 12));
// Torso: a smooth lathe from the hips up to the shoulders, flattened front to back.
const torsoGeo = cached('torso', () => new THREE.LatheGeometry([
  [0.001, 0], [0.17, 0.0], [0.185, 0.07], [0.165, 0.2], [0.175, 0.32], [0.215, 0.44], [0.235, 0.52], [0.225, 0.58], [0.17, 0.63], [0.07, 0.66], [0.001, 0.665],
].map(([x, y]) => new THREE.Vector2(x, y)), 20));
const torsoCurvyGeo = cached('torsoCurvy', () => new THREE.LatheGeometry([
  [0.001, 0], [0.2, 0.0], [0.215, 0.07], [0.15, 0.22], [0.16, 0.32], [0.215, 0.43], [0.235, 0.5], [0.215, 0.57], [0.165, 0.63], [0.07, 0.66], [0.001, 0.665],
].map(([x, y]) => new THREE.Vector2(x, y)), 20));
// Body types: widths of torso/hips and thickness of arms and legs; heights scale the whole body.
const BODIES = {
  slim: { torso: [0.86, 0.86], hips: 0.86, leg: 0.82, arm: 0.84, shoulder: 0.212, hip: 0.094 },
  average: { torso: [1, 1], hips: 1, leg: 1, arm: 1, shoulder: 0.235, hip: 0.105 },
  athletic: { torso: [1.2, 1.06], hips: 1.0, leg: 1.12, arm: 1.32, shoulder: 0.27, hip: 0.108 },
  curvy: { torso: [1.0, 1.08], hips: 1.32, leg: 1.2, arm: 1.02, shoulder: 0.228, hip: 0.128, curvy: true },
  plus: { torso: [1.3, 1.38], hips: 1.32, leg: 1.34, arm: 1.28, shoulder: 0.275, hip: 0.132 },
};
const HEIGHT = { short: 0.92, average: 1, tall: 1.08 };
// Hair cap: the top of a sphere that sits just over the head.
const capGeo = (low) => cached(`cap${low}`, () => new THREE.SphereGeometry(0.182, 20, 12, 0, Math.PI * 2, 0, Math.PI * low));
const afroGeo = cached('afro', () => new THREE.IcosahedronGeometry(0.27, 2));
const strandGeo = cached('strand', () => new THREE.CylinderGeometry(0.022, 0.016, 0.42, 6));
const locGeo = cached('loc', () => new THREE.CylinderGeometry(0.03, 0.024, 0.36, 6));

export function makeCharacter({ shirt = '#2e7d32', pants = '#263238', skin = '#8d5524', hair = '#1b1b1b', bag = '#c62828', body = 'average', height = 'average', hairStyle = 'short' } = {}) {
  const g = new THREE.Group(), rig = new THREE.Group(); g.add(rig);
  const mat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...extra });
  const shirtM = mat(shirt), skinM = mat(skin, { roughness: 0.6 }), pantsM = mat(pants), hairM = mat(hair, { roughness: 0.9 }), bagM = mat(bag);
  const darkM = mat('#151515'), whiteM = mat('#f8fafc', { roughness: 0.3 }), shoeM = mat('#1f1f1f'), soleM = mat('#e5e5e5'), lipM = mat('#5b2a2a');
  const add = (parent, geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
  };

  // Body.
  const hips = add(rig, sphere(0.2), pantsM, 0, 1.02, 0, 1.0, 0.55, 0.72);
  const torso = add(rig, torsoGeo, shirtM, 0, 0.98, 0, 1, 1, 0.68);
  add(rig, cyl(0.068, 0.078, 0.14), skinM, 0, 1.68, 0);                    // neck
  // Head and face.
  const head = new THREE.Group(); head.position.set(0, 1.87, 0); head.scale.setScalar(1.12); rig.add(head);
  add(head, sphere(0.17), skinM, 0, 0, 0, 0.95, 1.12, 1.0);
  add(head, sphere(0.12), skinM, 0, -0.1, 0.012, 0.92, 0.66, 0.85);       // jaw and chin
  for (const s of [-1, 1]) {
    add(head, sphere(0.04), skinM, s * 0.162, -0.01, -0.005, 0.6, 1, 0.9);   // ears
    add(head, sphere(0.03), whiteM, s * 0.058, 0.03, 0.142, 1.1, 0.8, 0.5);  // eyes
    add(head, sphere(0.017), darkM, s * 0.058, 0.03, 0.156);                 // pupils
    add(head, box(0.065, 0.014, 0.02), hairM, s * 0.06, 0.078, 0.148);       // brows
  }
  add(head, sphere(0.03), skinM, 0, -0.015, 0.165, 0.9, 1.0, 1.1);           // nose
  add(head, box(0.07, 0.016, 0.012), lipM, 0, -0.088, 0.152);              // mouth
  const hairGroup = new THREE.Group(); head.add(hairGroup);
  add(hairGroup, capGeo(0.36), hairM, 0, 0.012, -0.012, 0.97, 1.12, 1.02).rotation.x = -0.35;
  // Backpack with straps.
  const bagG = new THREE.Group(); rig.add(bagG);
  add(bagG, box(0.32, 0.38, 0.13), bagM, 0, 1.3, -0.205);
  add(bagG, box(0.3, 0.1, 0.12), bagM, 0, 1.17, -0.25);
  for (const s of [-1, 1]) add(bagG, box(0.03, 0.12, 0.05), bagM, s * 0.12, 1.53, -0.12);   // straps over the shoulders

  // Limbs on pivots: arms at the shoulders, legs at the hips, with elbow and knee joints.
  const armParts = [], legParts = [];
  const pivot = (parent, x, y, z = 0) => { const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p); return p; };
  const arm = (s) => {
    const sh = pivot(rig, s * 0.235, 1.53); sh.rotation.z = s * 0.07;
    armParts.push(add(sh, sphere(0.072), shirtM, 0, 0, 0));          // shoulder
    armParts.push(add(sh, capsule(0.068, 0.2), shirtM, 0, -0.17, 0)); // upper arm (sleeve)
    const el = pivot(sh, 0, -0.33); el.rotation.x = -0.18;
    armParts.push(add(el, capsule(0.055, 0.2), skinM, 0, -0.14, 0)); // forearm
    add(el, sphere(0.06), skinM, 0, -0.32, 0.01, 0.85, 1.15, 0.7);   // hand
    return [sh, el];
  };
  const leg = (s) => {
    const hip = pivot(rig, s * 0.105, 1.0);
    legParts.push(add(hip, capsule(0.095, 0.3), pantsM, 0, -0.25, 0)); // thigh
    const kn = pivot(hip, 0, -0.5);
    legParts.push(add(kn, capsule(0.08, 0.32), pantsM, 0, -0.24, 0));  // shin
    add(kn, capsule(0.07, 0.15), shoeM, 0, -0.455, 0.05).rotation.x = Math.PI / 2; // shoe
    add(kn, box(0.13, 0.025, 0.3), soleM, 0, -0.49, 0.05);
    return [hip, kn];
  };
  const [armL, elbowL] = arm(-1), [armR, elbowR] = arm(1), [legL, kneeL] = leg(-1), [legR, kneeR] = leg(1);

  g.userData.limbs = { armL, armR, legL, legR };
  g.userData.joints = { elbowL, elbowR, kneeL, kneeR };
  g.userData.appearanceParts = { shirtM, skinM, pantsM, hairM, bagM, hairGroup, hairId: 'short' };
  g.userData.body = { rig, torso, hips, bagG, armParts, legParts, id: null, height: null };
  setBody(g, body, height);
  if (hairStyle !== 'short') setHair(g, hairStyle);
  return g;
}

// Change the build and height of a character.
export function setBody(ch, bodyId = 'average', heightId = 'average') {
  const b = ch.userData.body; if (!b) return;
  const B = BODIES[bodyId] || BODIES.average, { armL, armR, legL, legR } = ch.userData.limbs;
  b.id = bodyId; b.height = heightId;
  b.rig.scale.setScalar(HEIGHT[heightId] || 1);
  b.torso.geometry = B.curvy ? torsoCurvyGeo : torsoGeo;
  b.torso.scale.set(B.torso[0], 1, 0.68 * B.torso[1]);
  b.hips.scale.set(B.hips, 0.55, 0.72 * Math.max(1, B.torso[1] * 0.95));
  b.bagG.position.z = -(B.torso[1] - 1) * 0.15;
  for (const m of b.armParts) m.scale.set(B.arm, m.scale.y, B.arm);
  for (const m of b.legParts) m.scale.set(B.leg, m.scale.y, B.leg);
  armL.position.x = -B.shoulder; armR.position.x = B.shoulder; legL.position.x = -B.hip; legR.position.x = B.hip;
}

export function applyCharacterAppearance(ch, input) {
  const a = normaliseAppearance(input), outfit = outfitById(a.outfit);
  const p = ch.userData.appearanceParts;
  if (!p) return;
  const texture = fabricTexture(outfit.pattern);
  p.shirtM.color.set(texture ? '#ffffff' : outfit.shirt);
  p.shirtM.map = texture;
  p.shirtM.needsUpdate = true;
  p.pantsM.color.set(outfit.pants);
  p.bagM.color.set(outfit.bag);
  p.skinM.color.set(SKIN_TONES.find((t) => t.id === a.skin).color);
  if (ch.userData.body && (ch.userData.body.id !== a.body || ch.userData.body.height !== a.height)) setBody(ch, a.body, a.height);
  setHair(ch, a.hair);
}

export function setHair(ch, hairId) {
  const p = ch.userData.appearanceParts;
  const a = { hair: hairId };
  if (p.hairId === a.hair) return;
  p.hairId = a.hair;
  p.hairGroup.clear();
  const addHair = (geo, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(geo, p.hairM); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; p.hairGroup.add(m); return m;
  };
  // Coordinates are relative to the centre of the head.
  if (a.hair === 'afro') {
    addHair(afroGeo, 0, 0.12, -0.06, 1, 0.8, 0.95);
  } else if (a.hair === 'braids') {
    addHair(capGeo(0.5), 0, 0.012, -0.006, 0.99, 1.13, 1.03);
    for (let i = 0; i < 9; i++) {
      const ang = Math.PI * (0.62 + i * 0.095), x = Math.cos(ang) * 0.16, z = Math.sin(ang) * -0.16;
      addHair(strandGeo, x, -0.17, z - 0.02).rotation.x = -0.15;
    }
  } else if (a.hair === 'locs') {
    addHair(capGeo(0.5), 0, 0.02, -0.006, 1.02, 1.16, 1.05);
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      if (Math.sin(ang) > 0.55) continue; // keep the face clear
      const m = addHair(locGeo, Math.cos(ang) * 0.17, -0.1, Math.sin(ang) * 0.17 - 0.01);
      m.rotation.z = Math.cos(ang) * 0.25; m.rotation.x = -Math.sin(ang) * 0.25;
    }
  } else {
    addHair(capGeo(0.36), 0, 0.012, -0.012, 0.97, 1.12, 1.02).rotation.x = -0.35;
  }
}

// Swing arms and legs; knees and elbows bend with the stride.
export function animateWalk(ch, phase, amount) {
  const { armL, armR, legL, legR } = ch.userData.limbs, j = ch.userData.joints;
  const s = Math.sin(phase) * 0.6 * amount;
  const ease = (o, t) => { o.rotation.x += (t - o.rotation.x) * 0.3; };
  ease(legL, s); ease(legR, -s); ease(armL, -s * 0.9); ease(armR, s * 0.9);
  if (j) {
    ease(j.kneeL, Math.max(0, Math.sin(phase + 1.2)) * 0.9 * amount); ease(j.kneeR, Math.max(0, Math.sin(phase + 1.2 + Math.PI)) * 0.9 * amount);
    ease(j.elbowL, -0.18 - 0.35 * amount); ease(j.elbowR, -0.18 - 0.35 * amount);
  }
}

// Sitting pose: thighs forward, shins down, hands on the lap. Returns how far to lower
// the character (in its own units) so it sits on a chair seat.
export function poseSit(ch) {
  const h = ch.userData.body?.rig.scale.y || 1;
  const { armL, armR, legL, legR } = ch.userData.limbs, j = ch.userData.joints;
  legL.rotation.x = legR.rotation.x = -Math.PI / 2;
  armL.rotation.x = armR.rotation.x = -0.35;
  if (j) { j.kneeL.rotation.x = j.kneeR.rotation.x = Math.PI / 2; j.elbowL.rotation.x = j.elbowR.rotation.x = -0.9; }
  return 0.76 - h; // hips (at height h) down to seat level
}
