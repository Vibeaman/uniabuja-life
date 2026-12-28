import { coils, drape, earAt, expressions, headForm, sculptFeatures, scalp } from './portrait-mesh.js';
// Faces, hairstyles and headwear for characters. Everything is built relative to the
// centre of the head (head sphere radius 0.17, stretched 0.95 x 1.12 x 1.0, facing +z).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { featureOption, colourOf, veilColour } from './wardrobe.js';
import { drapeOver, hem, hood, scarfEnd, underCap, VEIL_LIFT } from './veil.js';
import { fabricTexture } from './fabric.js';

const cache = new Map();
const geo = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
const sphere = (r, w = 16, h = 12) => geo(`s${r},${w}`, () => new THREE.SphereGeometry(r, w, h));
const box = (x, y, z) => geo(`b${x},${y},${z}`, () => new THREE.BoxGeometry(x, y, z));
const cyl = (a, b, h, n = 10, open = false, t0 = 0, tl = Math.PI * 2) => geo(`c${a},${b},${h},${n},${open},${t0},${tl}`, () => new THREE.CylinderGeometry(a, b, h, n, 1, open, t0, tl));
const torus = (r, t, arc = Math.PI * 2) => geo(`t${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 8, 24, arc));
const cap = (low, r = 0.182) => geo(`cap${low},${r}`, () => new THREE.SphereGeometry(r, 22, 12, 0, Math.PI * 2, 0, Math.PI * low));

const mats = (p) => {
  if (!p.faceMats) {
    const m = (c, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...e });
    p.faceMats = {
      white: m('#efe6da', { roughness: 0.7 }), iris: m('#2b1608', { roughness: 0.55 }), rim: m('#0d0704', { roughness: 0.7 }), lipTop: m('#4b2222'), pupil: m('#050505', { roughness: 0.8 }), glint: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      lip: m('#5b2a2a'), coral: m('#f04a30'), gold: m('#ffcb63', { metalness: 0.28, roughness: 0.25 }), frame: m('#111827', { roughness: 0.4 }),
      lens: m('#0f172a', { transparent: true, opacity: 0.82, roughness: 0.1 }), clear: m('#e0f2fe', { transparent: true, opacity: 0.18, roughness: 0.05 }),
      stubble: m('#1b1b1b', { transparent: true, opacity: 0.45 }), mark: m('#371b14'), hat: m('#1d4ed8'), gele: m('#ffffff', { roughness: 0.7, side: THREE.DoubleSide }), white2: m('#f5f5f4'), hijab: m('#1e293b', { roughness: 0.85, side: THREE.DoubleSide }), under: m('#0f172a', { roughness: .9, side: THREE.DoubleSide }), hulaBand: m('#c9a227', { roughness: 0.5 }),
    };
  }
  return p.faceMats;
};
function adder(group) {
  return (g, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; group.add(o); return o; };
}

// Eyes, brows, nose, lips, facial hair, glasses, earrings, headwear and face shape.
export function expressionForMood(label, asleep=false) {
  if (asleep) return 'Asleep';
  if (['Happy','Very Happy'].includes(label)) return 'Smile';
  if (['Tired','Bored'].includes(label)) return 'Sleepy';
  if (['Stressed','Miserable','Lonely','Sapa','Uncomfortable','Pressed','Hungry'].includes(label)) return 'Worried';
  return 'Calm';
}

// Expressions belong to the model, never the saved wardrobe.
export function setExpression(ch, expression='Calm') {
  const p=ch?.userData?.appearanceParts;
  if (!p?.faceAppearance) return;
  const pose=Object.hasOwn(expressions,expression)?expression:'Calm';
  if ((p.expression || 'Calm')===pose) return;
  p.expression=pose;
  setFace(ch,p.faceAppearance);
}

export function setFace(ch, a) {
  const p = ch.userData.appearanceParts; if (!p?.faceG) return;
  const key = (p.expression || 'Calm') + '|' + ['gender', 'skin', 'faceShape', 'eyes', 'eyeColor', 'brows', 'nose', 'lips', 'beard', 'glasses', 'earrings', 'hat', 'hair', 'marks', 'topColor', 'bagColor', 'full', 'fullColor', 'bag', 'top', 'hijabStyle', 'hijabColor'].map((k) => a[k]).join('|') + '|' + ch.userData.body.fit.key + p.head.scale.x;
  if (p.faceKey === key) return;
  p.faceAppearance = a;
  p.faceKey = key; p.faceG.clear(); p.hatG.clear(); p.capeG.clear();
  const M = mats(p), add = adder(p.faceG), hat = adder(p.hatG);
  const shape = (a.gender === 'female' ? 'f-' : '') + (a.faceShape || 'oval');
  p.headMesh.geometry=headForm(shape,a.nose);
  p.ears?.forEach((ear,i)=>{ ear.position.x=(i?1:-1)*earAt(shape); ear.scale.set(.52,a.gender==='female'?1.05:1.18,.64); });
  const roots=p.hairGroup.getObjectByName('scalp');
  if(roots) roots.geometry=scalp(shape,roots.userData.volume);
  const veil = a.hat === 'hijab' || a.hat === 'khimar';
  const covered = veil || a.hat === 'gele';
  M.iris.color.set(featureOption('eyeColor', a.eyeColor)?.color || '#2b1608');
  if (a.lips==='red') M.lip.color.set('#a81f3c');
  else if (a.lips==='plum') M.lip.color.set('#6b1f3f');
  else M.lip.color.copy(p.skinM.color).lerp(new THREE.Color(a.lips==='nude'?'#cc8373':'#a4504c'),a.gender==='female'?.42:.3);
  M.lipTop.color.copy(M.lip.color).multiplyScalar(['red','plum'].includes(a.lips)?.9:.74);
  (p.foldM ??= new THREE.MeshStandardMaterial({ roughness: .8 })).color.copy(p.skinM.color).multiplyScalar(.6);
  M.lip.roughness = M.lipTop.roughness = ['nude','red','plum'].includes(a.lips) ? .32 : .6;
  sculptFeatures(p,a,M,add);
  // Facial marks on the cheeks (Pele, Abaja and Gombo are traditional Yoruba styles).
  if (a.marks && a.marks !== 'none') for (const s of [-1, 1]) {
    const cheek = (x, y, len, rz) => { const m = add(box(len, 0.005, 0.005), M.mark, s * x, y, 0.126); m.rotation.y = s * 0.62; m.rotation.z = s * rz; return m; };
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
    // The face stays open; the cloth frames it, covers the neck and falls over the shoulders.
    const style = a.hat === 'khimar' ? 'khimar' : a.hijabStyle || 'wrapped', F = ch.userData.body.fit, lift = VEIL_LIFT(a), s = p.head.scale.x;
    M.hijab.color.set(veilColour(a));
    M.under.color.copy(M.hijab.color).multiplyScalar(M.hijab.color.getHSL({}).l < .06 ? 2.6 : .55);
    p.headMesh.geometry.computeBoundingBox();
    const wide = Math.max(1, p.headMesh.geometry.boundingBox.max.x / .1525);   // fuller faces get a wider hood
    hat(hood(style), M.hijab, 0, 0, 0, wide); hat(hem(), M.hijab, 0, 0, 0, wide); hat(underCap(), M.under, 0, 0, 0, wide);
    const over = adder(p.capeG);
    over(drapeOver(F, style, s, lift), M.hijab, 0, 0, 0).name = 'drape';
    if (style === 'drape') over(scarfEnd(F, s, lift), M.hijab, 0, 0, 0);
    if (style === 'wrapped' || style === 'drape') hat(sphere(.0085), M.gold, .15 * wide, -.078, .083);   // pin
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
  ch.userData.parts.neckG.visible = ch.userData.parts.neck.visible = !veil; // collars and neck tattoos are under the cloth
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
export function setHair(ch, hairId, headShape = 'oval') {
  const p = ch.userData.appearanceParts;
  if (p.hairId === hairId && p.hairShape === headShape) return;
  p.hairId = hairId; p.hairShape = headShape; p.hairGroup.clear(); p.hairM.side = THREE.DoubleSide;
  const add = adder(p.hairGroup), H = p.hairM, M = mats(p);
  const lengths = new THREE.Group();
  lengths.name = 'length';
  const length = adder(lengths);
  function fullCap(volume=1) {
    const base=add(scalp(headShape,volume),H,0,0,0);
    base.name='scalp';
    base.userData.volume=volume;
  }
  switch (hairId) {
    case 'bald': break;
    case 'fade': fullCap(); add(geo('fade',()=>new THREE.LatheGeometry(
      [[.1,.08],[.148,.113],[.159,.172],[.151,.211],[.125,.224],[.064,.231],[0,.234]].map(([x,y])=>new THREE.Vector2(x,y)),26)),H,0,0,-.009,1,1,.99); break;
    case 'afro': fullCap(); add(coils(.25,10), H, 0, .165, -.055, 1.04, .88, .96); break;
    case 'puff': fullCap(); add(coils(.13,8), H, 0, .27, -.06, 1.08, .92, 1); add(torus(.06,.012), p.bagM, 0, .2, -.055).rotation.x = Math.PI/2; break;
    case 'puffs': fullCap(); for (const s of [-1,1]) { add(coils(.095,7), H, s*.135, .2, -.05); add(torus(.036,.009), p.bagM, s*.092, .165, -.045).rotation.set(1.2,0,s*.75); } break;
    case 'bun': fullCap(); add(coils(.085,6), H, 0, .235, -.07, 1, .9, 1); break;
    case 'taper': fullCap(); add(geo('taper',()=>mergeGeometries(Array.from({length:46},(_,i)=>{ const k=i*2.39996, r=.118*Math.sqrt((i+.5)/46); return coils(.026,1).clone().translate(Math.cos(k)*r,.2-r*r*2.9+(i%3)*.004,Math.sin(k)*r*1.08-.004); }))),H,0,0,0); break;
    case 'mohawk': fullCap(.6); add(geo('mohawk',()=>mergeGeometries(Array.from({length:11},(_,i)=>{ const k=.86+i*.17; return coils(.055,4).clone().translate((i%2-.5)*.012,.238*Math.sin(k),.165*Math.cos(k)-.012); }))),H,0,0,0); break;
    case 'dreadup': { fullCap(); add(geo('dreadup',()=>mergeGeometries(Array.from({length:14},(_,i)=>{ const k=i*Math.PI*2/14, x=Math.sin(k), z=Math.cos(k);
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(.125*x,.13,.125*z-.02),new THREE.Vector3(.09*x,.215,.09*z-.03),new THREE.Vector3(.035*x,.255,.035*z-.05),new THREE.Vector3(.075*x,.31+(i%3)*.018,.075*z-.06),new THREE.Vector3(.115*x,.275-(i%4)*.012,.115*z-.07)]),12,.017,6,false); }))),H,0,0,0);
      add(torus(.045,.013), p.bagM, 0, .25, -.045).rotation.x = Math.PI/2; break; }
    case 'curly': fullCap(1.02); length(drape(headShape,.17,.05,.02), H,0,0,0); break;
    case 'fulani':
    case 'cornrows': {
      fullCap(.985);
      if (hairId === 'fulani') for (const s of [-1,1]) for (let i=0;i<4;i++) {
        const k=-.5+.52*i, x=Math.cos(k), z=-Math.sin(k), end=i?-.26-.02*i:-.17, at=(r,y,d=0)=>new THREE.Vector3(s*x*r,y,z*(r+d)-.012);
        const line=new THREE.CatmullRomCurve3([at(.142,.09),at(.166,.015),at(.17,-.07,.008*i),at(.162,end*.75,.014*i),at(.156,end,.016*i)]);
        length(geo('fulani'+s+i,()=>new THREE.TubeGeometry(line,16,.0115,7,false)),H,0,0,0);
        for (const [u,m] of [[.78,M.gold],[.92,M.coral]]) { const q=line.getPointAt(u); length(sphere(.0165),m,q.x,q.y,q.z); }
      }
      for (let i=-3; i<=3; i++) {
        const row = geo('row'+i, () => {
          const points = [];
          for (let j=0; j<=20; j++) {
            const theta = .74 + j*.156;
            const x = i*(.036+.009*Math.sin(j*Math.PI/20));
            const r = Math.sqrt(1-(x/.183)**2);
            points.push(new THREE.Vector3(x*(1+.25*Math.max(0,Math.cos(theta))),r*.219*Math.sin(theta),r*.176*Math.cos(theta)-.006));
          }
          return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,.0125,7,false);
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
      length(geo('strands:'+hairId, () => mergeGeometries(Array.from({length:count}, (_, i) => {
        const angle = Math.PI * (.04 + .92*i/(count-1));
        const x = Math.cos(angle), back = Math.sin(angle);
        const tip = drop * (1 - (hairId === 'freeform' ? .43 : .09) * Math.abs(Math.sin(i*2)));
          const line = new THREE.CatmullRomCurve3([
            new THREE.Vector3(.148*x,.05,-.146*back-.023),
            new THREE.Vector3(.174*x,-.065,-.15*back-.046),
            new THREE.Vector3(.168*x,-tip*.62,-.167*back-.083),
            new THREE.Vector3(.151*x,-tip,-.19*back-.112),
          ]);
          return new THREE.TubeGeometry(line,10,loc ? .03 : .019,7,false);
      }))),H,0,0,0);
      break;
    }
    case 'twists': fullCap(); add(geo('twists',()=>mergeGeometries(Array.from({length:26},(_,i)=>{ const a=i*2.39996, r=.115*Math.sqrt((i+.4)/26), x=Math.cos(a)*r, z=Math.sin(a)*r*1.05-.008; return new THREE.CapsuleGeometry(.0165,.05,3,7).rotateZ(-x*7).rotateX(z*7).translate(x*1.12,.222-r*r*3.4,z*1.12); }))),H,0,0,0); break;
    case 'bantu': fullCap(); for (const [x, z] of [[0, 0.05], [-0.09, 0], [0.09, 0], [-0.06, -0.1], [0.06, -0.1], [0, -0.04]]) add(sphere(0.045), H, x, 0.17 + (z > 0 ? 0 : 0.02), z, 1, 0.85, 1); break;
    case 'ponytail': { fullCap(); add(torus(.036,.014), p.bagM, 0, .2, -.115).rotation.x = .9;
      length(geo('tail', () => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,.2,-.1],[.03,.255,-.17],[.09,.2,-.235],[.13,.06,-.235],[.135,-.09,-.2],[.12,-.21,-.17]].map(v=>new THREE.Vector3(...v))),26,.052,10,false);
        const P=g.attributes.position; for (let r=0;r<=26;r++) { const k=.55+.75*Math.sin(Math.PI*Math.min(1,r/26*.9+.08))-(r>22?(r-22)*.16:0); let cx=0,cy=0,cz=0; for (let q=0;q<10;q++) { cx+=P.getX(r*11+q)/10; cy+=P.getY(r*11+q)/10; cz+=P.getZ(r*11+q)/10; } for (let q=0;q<=10;q++) { const n=r*11+q; P.setXYZ(n,cx+(P.getX(n)-cx)*k,cy+(P.getY(n)-cy)*k,cz+(P.getZ(n)-cz)*k); } }
        g.computeVertexNormals(); return g; }), H, 0, 0, 0); break; }
    case 'long': fullCap(1.02); length(drape(headShape,.4,.032,0), H,0,0,0); break;
    case 'bob': fullCap(1.02); length(drape(headShape,.15,.04,0), H,0,0,0); break;
    default: fullCap();
  }
  if (lengths.children.length) p.hairGroup.add(lengths);
  p.faceKey = null; // re-check whether a hat hides this style
}
