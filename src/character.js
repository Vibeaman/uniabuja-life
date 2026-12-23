import { complexion } from './surface-detail.js';
import { headForm } from './portrait-mesh.js';
import * as THREE from 'three';
import { normaliseAppearance, SKIN_TONES, featureOption } from './wardrobe.js';
import { setFace, setHair } from './face.js';
import { figure, torsos } from './figure.js';
import { setClothes } from './clothes.js';

export { setHair, setFace };

// Rounded, human-proportioned characters (about 2.1 units tall, facing +z).
// Arms bend at the elbow and legs at the knee, so walking and sitting look natural.
const geoCache = new Map();
const cached = (key, make) => { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); };
const sphere = (r) => cached(`s${r}`, () => new THREE.SphereGeometry(r, 18, 14));
const cyl = (rt, rb, h) => cached(`y${rt},${rb},${h}`, () => new THREE.CylinderGeometry(rt, rb, h, 12));
// Body types: widths of torso/hips and thickness of arms and legs; heights scale the whole body.
const BODIES = {
  slim: { torso: [0.86, 0.86], hips: 0.86, leg: 0.82, arm: 0.84, shoulder: 0.197, hip: 0.094 },
  average: { torso: [1, 1], hips: 1, leg: 1, arm: 1, shoulder: 0.22, hip: 0.105 },
  athletic: { torso: [1.2, 1.06], hips: 1.0, leg: 1.09, arm: 1.19, shoulder: 0.252, hip: 0.108 },
  curvy: { torso: [1.0, 1.08], hips: 1.23, leg: 1.14, arm: 1.02, shoulder: 0.21, hip: 0.118 },
  plus: { torso: [1.3, 1.38], hips: 1.32, leg: 1.34, arm: 1.28, shoulder: 0.278, hip: 0.14 },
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
  const hips = add(rig, sphere(0.2), pantsM, 0, 1.004, 0, 1.0, 0.55, 0.72);
  const torso = add(rig, torsos.average, shirtM, 0, 0.98, 0, 1, 1, 0.68);
  const neck = add(rig, cyl(0.061, 0.076, 0.145), skinM, 0, 1.67, 0);      // neck
  const upperG = new THREE.Group(), lowerG = new THREE.Group(); rig.add(upperG, lowerG); // clothes on the torso / below the waist
  // Head and face.
  const head = new THREE.Group(); head.position.set(0, 1.81, 0.01); head.scale.setScalar(0.765); rig.add(head);
  const facialSkin = mat(skin,{map:complexion(),roughness:.65});
  facialSkin.color=skinM.color;
  const headMesh = add(head,headForm(),facialSkin,0,0,0);
  for (const s of [-1,1]) {
    const ear=add(head,sphere(.04),skinM,s*.154,-.01,-.006,.52,1.18,.64);
    ear.rotation.z=-s*.21;
  }
  const faceG = new THREE.Group(), hatG = new THREE.Group(), hairGroup = new THREE.Group(); head.add(faceG, hatG, hairGroup);
  // Backpack with straps.
  const bagG = new THREE.Group(); rig.add(bagG);

  // Limbs on pivots: arms at the shoulders, legs at the hips, with elbow and knee joints.
  const armParts = [], legParts = [], parts = { upperArms: [], forearms: [], hands: [], thighs: [], shins: [], acc: {} };
  const pivot = (parent, x, y, z = 0) => { const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p); return p; };
  const accOn = (pv, name) => { const a = new THREE.Group(); pv.add(a); parts.acc[name] = a; };
  const arm = (s) => {
    const sh = pivot(rig, s * 0.235, 1.512); sh.rotation.z = s * 0.07;
    const side = s < 0 ? 'L' : 'R';
    parts.upperArms.push(add(sh, figure.arm, shirtM, 0, 0, 0));
    const el = pivot(sh, 0, -0.33); el.rotation.x = -0.18;
    parts.forearms.push(add(el, figure.forearm, skinM, 0, 0, 0));
    parts.hands.push(add(el, figure.palm, skinM, 0, -0.285, 0));
    const thumb = add(el, sphere(0.019), skinM, -s * 0.026, -0.321, 0.042, 0.7, 1.78, 0.73);
    thumb.rotation.x = -0.52;
    armParts.push(parts.upperArms.at(-1), parts.forearms.at(-1));
    accOn(sh, 'shoulder' + side); accOn(el, 'elbow' + side);
    return [sh, el];
  };
  const leg = (s) => {
    const hip = pivot(rig, s * 0.105, 1.0);
    const side = s < 0 ? 'L' : 'R';
    parts.thighs.push(add(hip, figure.thigh, pantsM, 0, 0, 0));
    const kn = pivot(hip, 0, -0.5);
    parts.shins.push(add(kn, figure.calf, pantsM, 0, 0, 0));
    legParts.push(parts.thighs.at(-1), parts.shins.at(-1));
    accOn(hip, 'hip' + side); accOn(kn, 'knee' + side);
    return [hip, kn];
  };
  const [armL, elbowL] = arm(-1), [armR, elbowR] = arm(1), [legL, kneeL] = leg(-1), [legR, kneeR] = leg(1);

  g.userData.limbs = { armL, armR, legL, legR };
  g.userData.joints = { elbowL, elbowR, kneeL, kneeR };
  g.userData.appearanceParts = { shirtM, skinM, pantsM, hairM, bagM, hairGroup, hairId: null, head, headMesh, faceG, hatG, faceKey: null };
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
  // Keep joint heights and the outfit layers together, including the backpack.
  const h = HEIGHT[heightId] || 1;
  b.rig.scale.set(h * .92, h, h * .92);
  b.torso.geometry = torsos[bodyId] || torsos.average;
  b.torso.scale.set(B.torso[0], 1, B.torso[1]);
  b.hips.scale.set(B.hips, 0.52, 0.67 * Math.max(1, B.torso[1] * 0.95));
  b.bagG.position.z = -(B.torso[1] - 1) * 0.15;
  b.upperG.scale.set(B.torso[0], 1, B.torso[1]); b.lowerG.scale.set(B.hips, 1, Math.max(1, B.torso[1] * 0.95));
  for (const m of b.armParts) m.scale.set(B.arm, m.scale.y, B.arm);
  for (const m of b.legParts) m.scale.set(B.leg, m.scale.y, B.leg);
  b.restAngle = B.hips > 1 ? 0.145 : 0.112;
  armL.rotation.z = -b.restAngle; armR.rotation.z = b.restAngle;
  for (const side of ['L','R']) {
    const foot = ch.userData.parts.acc['knee' + side];
    const size = Math.max(.96, 1 + (B.leg - 1) * .52);
    foot.scale.set(size,1,size);
    for (const name of ['elbow','shoulder']) ch.userData.parts.acc[name + side].scale.set(B.arm,1,B.arm);
  }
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
  setClothes(ch, a);
  setFace(ch, a);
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
  armR.rotation.z = ch.userData.body.restAngle; armL.rotation.z = -armR.rotation.z;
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

// Salah, one rak'ah in a loop: standing (qiyam), bowing (ruku), standing, prostration (sujud),
// sitting on the heels (jalsa), prostration, then up again. `t` is seconds; everyone praying
// together passes the same clock, so a congregation moves as one behind the imam.
// With t === null the person stays seated on their heels (a study circle).
// Each key: [lean of the body, hip height (of standing), thigh, knee, arm, elbow, arm in-turn, seconds].
const SALAH = [
  [0, 1, 0, 0, -0.5, -1.45, 0.34, 5.0],                           // qiyam: hands folded on the chest
  [1.45, 1, -1.45, 0, -1.3, -0.1, 0.05, 3.0],                      // ruku: back flat, hands on the knees
  [0, 1, 0, 0, -0.1, -0.1, 0, 1.6],                                // standing up again
  [0.2, 0.52, -0.2, Math.PI / 2, -0.4, -0.3, 0, 0.7],             // down onto the knees
  [1.85, 0.5, -1.85, Math.PI / 2, -0.85, -0.2, 0.12, 3.0],        // sujud: forehead and palms on the floor
  [0, 0.25, -Math.PI / 2, 2.8, -0.45, -0.6, 0.05, 2.2],            // jalsa: sitting on the heels
  [1.85, 0.5, -1.85, Math.PI / 2, -0.85, -0.2, 0.12, 3.0],        // sujud again
  [0.2, 0.52, -0.2, Math.PI / 2, -0.4, -0.3, 0, 0.7],             // back up to the knees, then stand
];
const SALAH_LEN = SALAH.reduce((n, k) => n + k[7], 0);
const smooth = (x) => x * x * (3 - 2 * x);
export function posePrayer(ch, t) {
  let key = SALAH[5];
  if (t !== null) {
    let s = ((t % SALAH_LEN) + SALAH_LEN) % SALAH_LEN, i = 0;
    while (s > SALAH[i][7]) { s -= SALAH[i][7]; i++; }
    const a = SALAH[i], b = SALAH[(i + 1) % SALAH.length], move = Math.min(1, a[7] * 0.35);
    // Hold each position, then flow into the next during the last third of it.
    const w = smooth(Math.max(0, (s - (a[7] - move)) / move));
    key = a.map((v, k) => v + (b[k] - v) * w);
  }
  const [lean, hip, thigh, knee, arm, elbow, turn] = key;
  const { armL, armR, legL, legR } = ch.userData.limbs, j = ch.userData.joints, rig = ch.userData.body.rig;
  const h = rig.scale.y || 1;
  // Turn the body about the hips, and keep the hips where the legs put them.
  rig.rotation.set(lean, 0, 0);
  rig.position.set(0, hip * h - h * Math.cos(lean), -h * Math.sin(lean));
  ch.userData.body.bagG.visible = false;
  legL.rotation.set(thigh, 0, 0); legR.rotation.set(thigh, 0, 0);
  armL.rotation.set(arm, 0, -turn); armR.rotation.set(arm, 0, turn);
  if (j) { j.kneeL.rotation.x = j.kneeR.rotation.x = knee; j.elbowL.rotation.x = j.elbowR.rotation.x = elbow; }
  const head = ch.userData.appearanceParts?.head;
  if (head) head.rotation.x = lean > 1 ? 0.25 : 0.12;
}
