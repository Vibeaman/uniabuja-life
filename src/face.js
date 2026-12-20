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
      lip: m('#5b2a2a'), coral: m('#f04a30'), gold: m('#ffcb63', { metalness: 0.28, roughness: 0.25 }), frame: m('#111827', { roughness: 0.4 }),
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
  const key = ['faceShape', 'eyes', 'eyeColor', 'brows', 'nose', 'lips', 'beard', 'glasses', 'earrings', 'hat', 'hair', 'marks', 'topColor', 'bagColor', 'full', 'fullColor', 'bag'].map((k) => a[k]).join('|');
  if (p.faceKey === key) return;
  p.faceKey = key; p.faceG.clear(); p.hatG.clear();
  const M = mats(p), add = adder(p.faceG), hat = adder(p.hatG);
  const fs = FACE_SHAPES[a.faceShape] || FACE_SHAPES.oval;
  p.headMesh.scale.set(fs[0], fs[1], fs[2]); p.jaw.scale.set(fs[3], 0.66, 0.85);
  const veil = a.hat === 'hijab' || a.hat === 'khimar';
  const covered = veil || a.hat === 'gele';
  // Eyes: white, coloured iris and pupil.
  const e = EYES[a.eyes] || EYES.round;
  M.iris.color.set(featureOption('eyeColor', a.eyeColor)?.color || '#2b1608');
  for (const s of [-1, 1]) {
    const x = s * .061;
    const eye = add(sphere(.029), M.white, x, .027, .155, e[0], e[1] * .69, .43);
    eye.rotation.y = s * .36;
    add(sphere(.016), M.iris, x, .027, .166, 1, Math.min(1,e[1]*1.06), .39);
    add(sphere(.009), M.pupil, x, .027, .172, 1, Math.min(1,e[1]*1.4), .28);
    add(sphere(.0036), M.white, x-.004, .032, .175);
    const lid = add(torus(.029,.0028,Math.PI),p.hairM,x,.027,.162,e[0],e[1]*.7,1);
    lid.rotation.y = s*.36;
    const b = BROWS[a.brows] || BROWS.natural;
    const brow = add(sphere(.5), p.hairM, x, .071 + b[2]*.02, .149, b[0], b[1], .014);
    brow.rotation.y = s * .4;
    brow.rotation.z = s * b[2];
  }
  // Nose.
  const n = NOSES[a.nose] || NOSES.medium;
  add(sphere(n[0]), p.skinM, 0, -0.015 - (n[2] - 1) * 0.02, 0.165, 0.9 * n[1], n[2], 1.1);
  if (a.nose === 'wide') for (const s of [-1, 1]) add(sphere(0.014), p.skinM, s * 0.026, -0.03, 0.158);
  // Lips.
  M.lip.color.set(a.lips === 'red' ? '#b91c1c' : a.lips === 'nude' ? '#8b5a4a' : '#5b2a2a');
  M.lip.roughness = a.lips === 'nude' || a.lips === 'red' ? 0.25 : 0.6;
  if (a.lips === 'smile') { const sm = add(torus(0.03, 0.007, Math.PI), M.lip, 0, -0.07, 0.15); sm.rotation.z = Math.PI; }
  else if (a.lips === 'natural') add(sphere(.036), M.lip, 0, -.083, .15, 1, .18, .22);
  else { add(sphere(.037), M.lip, 0, -.082, .15, 1, .24, .24); add(sphere(0.04), M.lip, 0, -0.097, 0.143, 0.95, 0.36, 0.42); }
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
  // Frames run from the bridge to the temples, above the ears.
  if (a.glasses !== 'none') {
    const lens = a.glasses === 'shades' ? M.lens : M.clear;
    const round = a.glasses === 'round' || a.glasses === 'gold';
    const frame = a.glasses === 'gold' ? M.gold : M.frame;
    for (const s of [-1,1]) {
      const x = s*.061;
      if (round) add(torus(.044,.004),frame,x,.027,.186,1,.9,1);
      else {
        for (const t of [-1,1]) {
          add(box(.09,.007,.008),frame,x,.027+t*.036,.186);
          add(box(.007,.072,.008),frame,x+t*.043,.027,.186);
        }
      }
      if (round) add(cyl(.043,.043,.004,24),lens,x,.027,.185,1,1,.9).rotation.x = Math.PI/2;
      else add(box(.084,.068,.004),lens,x,.027,.185);
      const temple = geo('temple'+s, () => {
        const path = new THREE.CatmullRomCurve3([
          new THREE.Vector3(s*.1,.042,.186), new THREE.Vector3(s*.12,.044,.177),
          new THREE.Vector3(s*.154,.04,.11), new THREE.Vector3(s*.17,.027,.018),
        ]);
        return new THREE.TubeGeometry(path,10,.004,6,false);
      });
      add(temple,frame,0,0,0);
    }
    add(box(.04,.008,.008),frame,0,.04,.186);
  }
  if (!veil) for (const s of [-1,1]) {
    const x = s*.172;
    if (a.earrings !== 'none') add(sphere(.012), M.gold, x, -.041, .016);
    if (a.earrings === 'hoops') add(torus(.031,.005), M.gold, x, -.07, .016).rotation.y = s*.55;
    if (a.earrings === 'drops' || a.earrings === 'coral') {
      add(cyl(.004,.004,.04), M.gold, x, -.064,.016);
      add(sphere(.017),a.earrings === 'coral' ? M.coral : M.white2,x,-.092,.016,1,1.32,1);
    }
  }
  M.hat.color.copy(p.bagM.color);
  if (a.hat === 'cap') {
    hat(cap(.5,.19),M.hat,0,.092,-.012,1,.75,1.04);
    hat(sphere(.14),M.hat,0,.1,.173,1,.066,.83).rotation.x = .055;
    hat(sphere(.013),M.hat,0,.242,-.012);
  }
  if (a.hat === 'beanie') {
    hat(cap(.5,.19),M.hat,0,.093,-.012,1,1.02,1.04);
    hat(cyl(.194,.196,.05,28), M.hat,0,.114,-.012,1,1,1.04);
    hat(sphere(.036), M.white2,0,.303,-.012);
  }
  if (a.hat === 'bucket') {
    hat(cyl(.16,.19,.144,28),M.hat,0,.19,-.012,1,1,1.04);
    hat(cyl(.19,.256,.045,32),M.hat,0,.101,-.012);
    hat(cyl(.188,.191,.018,28),M.hulaBand,0,.132,-.012,1,1,1.04);
  }
  if (a.hat === 'kufi') { hat(cyl(0.164, 0.18, 0.125, 24), M.white2, 0, 0.16, -0.01); hat(cyl(0.165, 0.165, 0.01, 24), M.white2, 0, 0.223, -0.01); }
  if (a.hat === 'gele') {
    // Aso-oke patterned fabric in the browser; a plain colour where there is no canvas (tests).
    const tex = typeof document === 'undefined' ? null : fabricTexture('asooke');
    M.gele.map = tex; M.gele.color.set(tex ? '#ffffff' : '#9f1239'); M.gele.needsUpdate = true;
    hat(sphere(0.2, 20, 14), M.gele, 0, 0.16, -0.035, 1.12, 0.64, 1.05);
    for (const [r, x, y] of [[-0.45, -0.1, 0.25], [0, 0, 0.29], [0.45, 0.1, 0.25], [0, 0, 0.2]]) { const f = hat(sphere(0.15, 16, 10), M.gele, x, y, -0.06, 0.95, 0.4, 0.22); f.rotation.z = r; }
  }
  if (veil) {
    // Matches the outfit colour. The face stays open; the cloth wraps the head, under the chin and over the shoulders.
    M.hijab.color.set(colourOf(a.full && a.full !== 'none' ? a.fullColor : a.topColor) || '#1e293b');
    const open = .91, wrap = geo('veil', () => new THREE.SphereGeometry(.205,28,18, Math.PI/2+open, Math.PI*2-open*2,0,2.3));
    hat(cap(.32,.205), M.hijab, 0,.013,-.012,1.02,1.12,1.04);
    hat(wrap, M.hijab, 0, 0.025, -0.012, 1.02, 1.08, 1.04);
    hat(sphere(.17), M.hijab, 0,-.135,-.022,1.02,.45,1);
    // The drape follows the neck, rolls over the shoulders and falls straight: no stiff cone.
    // A hijab stops at the top of the chest; a khimar falls further, like a short cape.
    const long = a.hat === 'khimar';
    const drape = geo(long ? 'khimar' : 'hijabDrape', () => {
      const pts = [[.17, 0], [.19, -.06], [.235, -.12], [.29, -.165], [.33, -.2], [.345, -.25]].concat(long ? [[.35, -.42], [.34, -.56]] : [[.335, -.31]]);
      const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 32);
      g.scale(1, 1, .82); // flatter front to back, like a body
      return g;
    });
    hat(drape, M.hijab, 0, -.16, -0.012, 1, 1, 1);
  }
  if (a.hat === 'hula') {
    // Hausa embroidered cap: tall and round, with gold bands.
    M.hijab.color.set(colourOf(a.full && a.full !== 'none' ? a.fullColor : a.topColor) || '#f5f5f4');
    hat(cyl(0.162, 0.168, 0.15, 20), M.hijab, 0, 0.165, -0.01);
    for (const y of [0.11, 0.165, 0.22]) hat(cyl(0.165, 0.165, 0.012, 20), M.hulaBand, 0, y, -0.01, 1.01, 1, 1.01);
    hat(cyl(0.162, 0.162, 0.01, 20), M.hijab, 0, 0.24, -0.01);
  }
  // Keep the selected cut intact. Caps tuck the crown, wraps cover the lengths too.
  p.hairGroup.visible = !covered;
  for (const part of p.hairGroup.children) {
    part.visible = a.hat === 'none' || part.name === 'length';
    if (part.name === 'length') {
      // Gather long styles above the bag instead of passing through its straps.
      part.scale.y = a.bag === 'backpack' && ['long','boxbraids','braids','freeform','locs'].includes(a.hair) ? .62 : 1;
    }
  }
  if (a.hat !== 'none' && !covered && a.hair !== 'bald') {
    hat(cap(.54,.18),p.hairM,0,.003,-.015,1,1.04,1.02).rotation.x = -.72;
    hat(cyl(.166,.173,.025,24),p.hairM,0,.094,-.01,1,1,1.02);
  }
}

// Hairstyles.
export function setHair(ch, hairId) {
  const p = ch.userData.appearanceParts;
  if (p.hairId === hairId) return;
  p.hairId = hairId; p.hairGroup.clear(); p.hairM.side = THREE.DoubleSide;
  const add = adder(p.hairGroup), H = p.hairM;
  const lengths = new THREE.Group();
  lengths.name = 'length';
  const length = adder(lengths);
  const lowCap = () => { add(cap(0.36), H, 0, 0.012, -0.012, 0.97, 1.12, 1.02).rotation.x = -.18; };
  // Covers the top and back of the head, with the hairline above the brows.
  const fullCap = (s = 1) => { const m = add(cap(0.52), H, 0, 0.012, -0.02, 0.99 * s, 1.13 * s, 1.03 * s); m.rotation.x = -.67; return m; };
  switch (hairId) {
    case 'bald': break;
    case 'fade': lowCap(); add(sphere(0.15, 18, 12), H, 0, 0.17, -0.02, 0.95, 1.15, 0.95); break;
    case 'afro': add(geo('afro', () => {
      const g = new THREE.IcosahedronGeometry(.27, 9);
      const pos = g.attributes.position, v = new THREE.Vector3();
      for (let i=0;i<pos.count;i++) {
        v.fromBufferAttribute(pos,i);
        const curl = Math.sin(65*v.x+14*v.z) * Math.cos(72*v.y-39*v.z);
        v.multiplyScalar(1+.043*curl);
        pos.setXYZ(i,v.x,v.y,v.z);
      }
      g.computeVertexNormals();
      return g;
    }), H, 0, 0.18, -0.073, 1, 0.83, 0.92); break;
    case 'puff': fullCap(); add(geo('puffball', () => new THREE.IcosahedronGeometry(0.12, 2)), H, 0, 0.24, -0.06); break;
    case 'bun': fullCap(); add(sphere(0.085), H, 0, 0.2, -0.12); break;
    case 'cornrows': {
      fullCap(.985);
      for (let i=-3; i<=3; i++) {
        const row = geo('row'+i, () => {
          const points = [];
          for (let j=0; j<=20; j++) {
            const theta = .6 + j*.163;
            const x = i*(.036+.009*Math.sin(j*Math.PI/20));
            const r = Math.sqrt(1-(x/.183)**2);
            points.push(new THREE.Vector3(x,r*.21*Math.sin(theta),r*.184*Math.cos(theta)));
          }
          return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,.015,7,false);
        });
        add(row,H,0,0,0);
      }
      break;
    }
    // Braids hang from the sides and back (angles 0..π put them behind the ears, never over the face).
    case 'braids':
    case 'boxbraids':
    case 'locs':
    case 'freeform': {
      fullCap();
      const loc = hairId === 'locs' || hairId === 'freeform';
      const count = loc ? 11 : hairId === 'braids' ? 9 : 15;
      const drop = hairId === 'boxbraids' ? .57 : loc ? .31 : .39;
      for (let i=0; i<count; i++) {
        const angle = Math.PI * (.04 + .92*i/(count-1));
        const x = Math.cos(angle), back = Math.sin(angle);
        const tip = drop * (1 - (hairId === 'freeform' ? .43 : .09) * Math.abs(Math.sin(i*2)));
        const strand = geo(hairId+i, () => {
          const line = new THREE.CatmullRomCurve3([
            new THREE.Vector3(.148*x,.05,-.146*back-.023),
            new THREE.Vector3(.174*x,-.065,-.15*back-.046),
            new THREE.Vector3(.168*x,-tip*.62,-.167*back-.083),
            new THREE.Vector3(.151*x,-tip,-.19*back-.112),
          ]);
          return new THREE.TubeGeometry(line,10,loc ? .03 : .019,7,false);
        });
        length(strand,H,0,0,0);
      }
      break;
    }
    case 'twists': fullCap(); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.03 + (i % 5) * 0.022, x = Math.cos(a) * r, z = Math.sin(a) * r - 0.03; const m = add(geo('twist', () => new THREE.CylinderGeometry(0.018, 0.024, 0.1, 6)), H, x, 0.2 - r * 0.6, z); m.rotation.z = -x * 4; m.rotation.x = z * 4; } break;
    case 'bantu': fullCap(); for (const [x, z] of [[0, 0.05], [-0.09, 0], [0.09, 0], [-0.06, -0.1], [0.06, -0.1], [0, -0.04]]) add(sphere(0.045), H, x, 0.17 + (z > 0 ? 0 : 0.02), z, 1, 0.85, 1); break;
    case 'ponytail': { fullCap(); add(sphere(0.03), p.bagM, 0, 0.08, -0.18); const tail = length(geo('tail', () => new THREE.CapsuleGeometry(0.05, 0.28, 4, 10)), H, 0, -0.08, -0.22); tail.rotation.x = 0.25; break; }
    case 'long': fullCap(1.02); length(cyl(0.19, 0.22, 0.5, 20, true, Math.PI * 0.32, Math.PI * 1.36), H, 0, -.17, -.066).rotation.x = .31; break;
    case 'bob': fullCap(1.02); length(cyl(0.19, 0.205, 0.22, 20, true, Math.PI * 0.28, Math.PI * 1.44), H, 0, -.04, -.025); add(box(0.2, 0.05, 0.05), H, 0, 0.13, 0.15); break;
    default: lowCap();
  }
  if (lengths.children.length) p.hairGroup.add(lengths);
  p.faceKey = null; // re-check whether a hat hides this style
}
