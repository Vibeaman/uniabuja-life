import * as THREE from 'three';
import { normaliseAppearance, SKIN_TONES, featureOption } from './wardrobe.js';
import { setFace, setHair } from './face.js';
import { setClothes } from './clothes.js';

export { setHair, setFace };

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

const FACE_DEFAULTS = normaliseAppearance({});
export function makeCharacter({ shirt = '#2e7d32', pants = '#263238', skin = '#8d5524', hair = '#1b1b1b', bag = '#c62828', body = 'average', height = 'average', hairStyle = 'short', face = {}, clothes = {} } = {}) {
  const g = new THREE.Group(), rig = new THREE.Group(); g.add(rig);
  const mat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...extra });
  const shirtM = mat(shirt), skinM = mat(skin, { roughness: 0.6 }), pantsM = mat(pants), hairM = mat(hair, { roughness: 0.9 }), bagM = mat(bag);
  const add = (parent, geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
  };

  // Body.
  const hips = add(rig, sphere(0.2), pantsM, 0, 1.02, 0, 1.0, 0.55, 0.72);
  const torso = add(rig, torsoGeo, shirtM, 0, 0.98, 0, 1, 1, 0.68);
  const neck = add(rig, cyl(0.068, 0.078, 0.14), skinM, 0, 1.68, 0);      // neck
  const upperG = new THREE.Group(), lowerG = new THREE.Group(); rig.add(upperG, lowerG); // clothes on the torso / below the waist
  // Head and face.
  const head = new THREE.Group(); head.position.set(0, 1.85, 0); head.scale.setScalar(0.92); rig.add(head); // about 1:5.5 head-to-body, less chibi
  const headMesh = add(head, sphere(0.17), skinM, 0, 0, 0, 0.95, 1.12, 1.0);
  const jaw = add(head, sphere(0.12), skinM, 0, -0.1, 0.012, 0.92, 0.66, 0.85);  // jaw and chin
  for (const s of [-1, 1]) add(head, sphere(0.04), skinM, s * 0.162, -0.01, -0.005, 0.6, 1, 0.9);   // ears
  const faceG = new THREE.Group(), hatG = new THREE.Group(), hairGroup = new THREE.Group(); head.add(faceG, hatG, hairGroup);
  // Backpack with straps.
  const bagG = new THREE.Group(); rig.add(bagG);

  // Limbs on pivots: arms at the shoulders, legs at the hips, with elbow and knee joints.
  const armParts = [], legParts = [], parts = { shoulders: [], upperArms: [], forearms: [], hands: [], thighs: [], shins: [], acc: {} };
  const pivot = (parent, x, y, z = 0) => { const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p); return p; };
  const accOn = (pv, name) => { const a = new THREE.Group(); pv.add(a); parts.acc[name] = a; };
  const arm = (s) => {
    const sh = pivot(rig, s * 0.235, 1.53); sh.rotation.z = s * 0.07;
    const side = s < 0 ? 'L' : 'R';
    parts.shoulders.push(add(sh, sphere(0.072), shirtM, 0, 0, 0));
    parts.upperArms.push(add(sh, capsule(0.068, 0.2), shirtM, 0, -0.17, 0));
    const el = pivot(sh, 0, -0.33); el.rotation.x = -0.18;
    parts.forearms.push(add(el, capsule(0.055, 0.2), skinM, 0, -0.14, 0));
    parts.hands.push(add(el, sphere(0.06), skinM, 0, -0.32, 0.01, 0.85, 1.15, 0.7));
    armParts.push(parts.shoulders.at(-1), parts.upperArms.at(-1), parts.forearms.at(-1));
    accOn(sh, 'shoulder' + side); accOn(el, 'elbow' + side);
    return [sh, el];
  };
  const leg = (s) => {
    const hip = pivot(rig, s * 0.105, 1.0);
    const side = s < 0 ? 'L' : 'R';
    parts.thighs.push(add(hip, capsule(0.095, 0.3), pantsM, 0, -0.25, 0));
    const kn = pivot(hip, 0, -0.5);
    parts.shins.push(add(kn, capsule(0.08, 0.32), pantsM, 0, -0.24, 0));
    legParts.push(parts.thighs.at(-1), parts.shins.at(-1));
    accOn(hip, 'hip' + side); accOn(kn, 'knee' + side);
    return [hip, kn];
  };
  const [armL, elbowL] = arm(-1), [armR, elbowR] = arm(1), [legL, kneeL] = leg(-1), [legR, kneeR] = leg(1);

  g.userData.limbs = { armL, armR, legL, legR };
  g.userData.joints = { elbowL, elbowR, kneeL, kneeR };
  g.userData.appearanceParts = { shirtM, skinM, pantsM, hairM, bagM, hairGroup, hairId: null, head, headMesh, jaw, faceG, hatG, faceKey: null };
  g.userData.body = { rig, torso, hips, bagG, armParts, legParts, upperG, lowerG, id: null, height: null };
  g.userData.parts = { ...parts, neck, torso, hips, upperG, lowerG, bagG, rig };
  setBody(g, body, height);
  // Clothes: NPCs pass plain hex colours; players' clothes come from their saved appearance.
  setClothes(g, { ...FACE_DEFAULTS, topColor: shirt, bottomColor: pants, bagColor: bag, fullColor: shirt, shoeColor: '#1f1f1f', ...clothes });
  setHair(g, hairStyle);
  setFace(g, { ...FACE_DEFAULTS, ...face, hair: hairStyle });
  if (face.hairColor) hairM.color.set(featureOption('hairColor', face.hairColor)?.color || hair);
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
  b.upperG.scale.set(B.torso[0], 1, B.torso[1]); b.lowerG.scale.set(B.hips, 1, Math.max(1, B.torso[1] * 0.95));
  for (const m of b.armParts) m.scale.set(B.arm, m.scale.y, B.arm);
  for (const m of b.legParts) m.scale.set(B.leg, m.scale.y, B.leg);
  armL.position.x = -B.shoulder; armR.position.x = B.shoulder; legL.position.x = -B.hip; legR.position.x = B.hip;
}

export function applyCharacterAppearance(ch, input) {
  const a = normaliseAppearance(input);
  const p = ch.userData.appearanceParts;
  if (!p) return;
  p.skinM.color.set(SKIN_TONES.find((t) => t.id === a.skin).color);
  if (ch.userData.body && (ch.userData.body.id !== a.body || ch.userData.body.height !== a.height)) setBody(ch, a.body, a.height);
  p.hairM.color.set(featureOption('hairColor', a.hairColor)?.color || '#141414');
  setHair(ch, a.hair);
  setFace(ch, a);
  setClothes(ch, a);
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

// Gestures: wave, high five, hug, dance and so on. `t` is seconds since the gesture began.
// Uses the same limb pivots as walking; call resetEmote when it ends.
export function animateEmote(ch, kind, t) {
  const { armL, armR, legL, legR } = ch.userData.limbs, j = ch.userData.joints, rig = ch.userData.body?.rig;
  const k = Math.min(1, t * 4), sw = Math.sin(t * 10);
  legL.rotation.x = legR.rotation.x = 0;
  if (kind === 'wave' || kind === 'compliment') {
    armR.rotation.x = -2.7 * k; armR.rotation.z = 0.25 + sw * 0.35 * k; armL.rotation.x = 0;
    if (j) j.elbowR.rotation.x = -0.5 * k;
  } else if (kind === 'highfive') {
    armR.rotation.x = -2.9 * k; armR.rotation.z = 0.1; armL.rotation.x = 0;
    if (j) j.elbowR.rotation.x = 0;
  } else if (kind === 'hug') {
    armL.rotation.x = armR.rotation.x = -1.35 * k; armL.rotation.z = -0.5 * k; armR.rotation.z = 0.5 * k;
    if (j) j.elbowL.rotation.x = j.elbowR.rotation.x = -0.9 * k;
  } else if (kind === 'treat') {
    armR.rotation.x = -1.3 * k; armL.rotation.x = 0; if (j) j.elbowR.rotation.x = -0.4 * k;
  } else { // dance
    armL.rotation.x = -2.4 + Math.sin(t * 9) * 0.6; armR.rotation.x = -2.4 - Math.sin(t * 9) * 0.6;
    armL.rotation.z = -0.4; armR.rotation.z = 0.4;
    legL.rotation.x = Math.max(0, Math.sin(t * 9)) * 0.5; legR.rotation.x = Math.max(0, -Math.sin(t * 9)) * 0.5;
    if (j) { j.kneeL.rotation.x = legL.rotation.x * 1.4; j.kneeR.rotation.x = legR.rotation.x * 1.4; j.elbowL.rotation.x = j.elbowR.rotation.x = -0.7; }
    if (rig) rig.position.y = Math.abs(Math.sin(t * 9)) * 0.06;
  }
}
export function resetEmote(ch) {
  const { armL, armR } = ch.userData.limbs, rig = ch.userData.body?.rig;
  armL.rotation.z = armR.rotation.z = 0;
  if (rig) rig.position.y = 0;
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
