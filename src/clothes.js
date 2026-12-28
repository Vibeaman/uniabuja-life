import { cloth } from './surface-detail.js';
// Clothes, shoes, bags and tattoos drawn on a character. Coordinates follow character.js:
// the body faces +z, the torso runs from y 0.98 to 1.645, hips at 1.0, knees 0.5 below the hips.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { colourOf, itemOf } from './wardrobe.js';
import { figure, physique, lap, skirt, strip, strap, torsoZ } from './figure.js';
import { fabricTexture } from './fabric.js';
import { TOPS, BOTTOMS, FULLS, SHOES, BAGS, pieces } from './fashion.js';

const cache = new Map();
const geo = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
const rounded = (w,h,d,r) => geo('rounded'+[w,h,d,r], () => new RoundedBoxGeometry(w,h,d,2,r));
const box = (x, y, z) => geo(`b${x},${y},${z}`, () => new THREE.BoxGeometry(x, y, z));
const sphere = (r) => geo(`s${r}`, () => new THREE.SphereGeometry(r, 16, 12));
const capsule = (r, l) => geo(`c${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 5, 12));
const tube = (rt, rb, h, open = true) => geo(`t${rt},${rb},${h},${open}`, () => new THREE.CylinderGeometry(rt, rb, h, 22, 1, open));
const torus = (r, t, arc = Math.PI * 2) => geo(`o${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 8, 26, arc));
const hasDom = typeof document !== 'undefined';
const col = (c) => (typeof c === 'string' && c.startsWith('#') ? c : colourOf(c));
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

// A simple tribal-style tattoo drawn once on a transparent canvas.
let tattooTex = null;
function tattoo() {
  if (tattooTex || !hasDom) return tattooTex;
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
  g.strokeStyle = 'rgba(15,15,25,0.9)'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { g.beginPath(); const y = 16 + i * 30; g.moveTo(4, y); g.bezierCurveTo(40, y - 22, 88, y + 22, 124, y); g.stroke(); }
  for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(20 + i * 18, 64, 5, 0, 7); g.stroke(); }
  tattooTex = new THREE.CanvasTexture(c); tattooTex.colorSpace = THREE.SRGBColorSpace; tattooTex.wrapS = THREE.RepeatWrapping;
  return tattooTex;
}

function mats(ch) {
  const p = ch.userData.appearanceParts;
  if (!p.clothMats) {
    const m = (c, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...e });
    p.clothMats = {
      shoe: m('#1f1f1f'), sole: m('#efefef'), dark: m('#1b1b1b'), white: m('#f8fafc'), gold: m('#e3b035', { metalness: 0.28, roughness: 0.34 }),
      trim: m('#ffffff'), band: m('#333333'), tie: m('#7f1d1d'), ink: m('#ffffff', { transparent: true, alphaTest: 0.25, roughness: 0.6, depthWrite: false }),
      strap: m('#2b2f36'), coral: m('#ee4929'), dial: m('#112c43'),
      zip: m('#c3c8cf', { metalness: .6, roughness: .35 }), satin: m('#17171c', { roughness: .28 }), stitch: m('#d9b36a'), pen: m('#1d4ed8'), tan: m('#a87945'), inner: m('#5b8fc7'),
      legTrim: m('#333333'), weave: m('#dc2626'), wrap: m('#333333', { side: THREE.DoubleSide }),
      brass: m('#ffcb67', { metalness: .24, roughness: .28 }),
      // Two-sided copies of the top and bottom fabric for open garments (skirts, robes, wide sleeves).
      shirtD: m('#ffffff', { side: THREE.DoubleSide }), pantsD: m('#ffffff', { side: THREE.DoubleSide }),
    };
  }
  return p.clothMats;
}

export function setClothes(ch, a) {
  const P = ch.userData.parts, A = ch.userData.appearanceParts; if (!P) return;
  const key = ['top', 'topColor', 'bottom', 'bottomColor', 'full', 'fullColor', 'pattern', 'shoes', 'shoeColor', 'bag', 'bagColor', 'tattoo', 'necklace', 'wrist', 'hat', 'body', 'hair', 'gender'].map((k) => a[k]).join('|');
  if (A.clothesKey === key) return;
  A.clothesKey = key;
  const M = mats(ch);
  const F = ch.userData.body.fit || physique(a.gender, a.body);
  for (const g of [P.upperG, P.lowerG, P.frontG, P.neckG, P.bagG, ...Object.values(P.acc)]) g.clear();
  const put = (parent, g, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; parent.add(o); return o; };

  // Something lying on the front of the body, following its shape.
  const lay = (points, width, m, lift = .006) => put(P.frontG, strip(F, points, width, lift), m, 0, 0, 0);
  const N = P.neckG;
  const full = a.full && a.full !== 'none' ? a.full : null;
  const top = full ? null : itemOf('top', a.top) || itemOf('top', 'tee');
  const cut = full ? itemOf('full', full) : null, extra = cut?.legs;
  const cloths = a.pattern && a.pattern !== 'plain' ? a.pattern : cut?.fabric, topHex = col(full ? a.fullColor : a.topColor);
  const tex = cloths && hasDom ? fabricTexture(cloths, topHex) : null;
  // Top / outfit fabric.
    A.shirtM.roughness = .75; A.shirtM.color.set(tex ? '#ffffff' : topHex); A.shirtM.map = tex || cloth(['denimjacket'].includes(top?.id) || full === 'dungarees' ? 'denim' : 'cotton'); A.shirtM.needsUpdate = true;
  const PRINT_TRIM = { ankara: '#312e81', adire: '#1e1b5e', asooke: '#6d0d2c', kente: '#166534' };
  M.trim.color.set(PRINT_TRIM[cloths] || shade(topHex, 0.72));
  const syncD = () => { for (const [d, src] of [[M.shirtD, A.shirtM], [M.pantsD, A.pantsM]]) { d.color.copy(src.color); d.map = src.map; d.needsUpdate = true; } };
  // Sleeves: what shows skin.
  const sleeves = full ? cut?.sleeves || { agbada: 'long', senator: 'long', buba: 'long', suit: 'long', iro: 'short', gown: 'short', jalabiya: 'long', abaya: 'long' }[full] : top.sleeves;
  P.upperArms.forEach((m) => { m.material = sleeves === 'none' ? A.skinM : A.shirtM; });
  P.forearms.forEach((m) => { m.material = sleeves === 'long' ? A.shirtM : A.skinM; });
  // Bottoms.
  const matching = full && (['senator', 'buba', 'suit', 'agbada'].includes(full) || ['match', 'shorts'].includes(extra));
  const bottom = full ? (extra === 'shorts' ? 'shorts' : matching || extra === 'plain' ? 'trousers' : extra === 'bare' ? 'bare' : 'longskirt') : a.bottom;
  const pantsHex = matching || extra === 'bare' ? topHex : extra === 'plain' ? '#1b1b1f' : col(a.bottomColor);
  const print = matching ? full !== 'suit' && tex : !full && itemOf('bottom', bottom)?.print && tex && fabricTexture(cloths, pantsHex);
  // A floor-length hem allows only a short step. A full stride would push the legs out through the cloth.
  ch.userData.stride = bottom === 'maxi' || (bottom === 'longskirt' && ['gown', 'abaya'].includes(full)) ? .3 : ['longskirt', 'wrapper', 'pencil'].includes(bottom) ? .13 : ['skirt', 'denimskirt'].includes(bottom) ? .25 : bottom === 'pleated' ? .5 : 1;
  const skins = ['skirt', 'bare', 'pleated', 'denimskirt', 'pencil', 'maxi', 'wrapper', 'longskirt'].includes(bottom);
  M.legTrim.color.set(shade(pantsHex, .7));
  A.pantsM.color.set(print ? '#ffffff' : pantsHex); A.pantsM.map = print ? tex : cloth(['jeans', 'jorts', 'ripped', 'baggy', 'denimskirt'].includes(bottom) || full === 'dungarees' ? 'denim' : 'cotton'); A.pantsM.needsUpdate = true;
  const bare = (m) => { m.material = A.skinM; };
  P.thighs.forEach((m) => { m.material = A.pantsM; m.visible = true; }); P.shins.forEach((m) => { m.material = A.pantsM; m.visible = true; });
  if (bottom === 'shorts' || bottom === 'jorts') P.shins.forEach(bare);
  if (skins) { P.thighs.forEach(bare); P.shins.forEach(bare); }
  syncD();
  const skirtM = full ? M.shirtD : M.pantsD;
  if (bottom === 'skirt') put(P.frontG, skirt(F, 1.06, .62, .25), skirtM, 0, 0, 0);
  if (bottom === 'longskirt') {
    P.thighs.forEach(bare); P.shins.forEach(bare);
    put(P.frontG, skirt(F, full === 'gown' ? 1.2 : full ? 1.14 : 1.08, .07, full === 'gown' ? .36 : full === 'abaya' ? .32 : .25), skirtM, 0, 0, 0);
    if (full === 'iro') put(P.frontG, tube(1, 1, 1, false), A.shirtM, 0, 1.13, 0, F.hip * .9, .07, F.seat * .98).rotation.z = 0.1;   // tied wrapper fold
  }
  if (bottom === 'joggers' || bottom === 'sweatpants') for (const s of ['L', 'R']) {
    put(P.acc['knee' + s], tube(0.085, 0.08, 0.06, false), M.trim, 0, -0.42, 0);               // ankle cuffs
    if (bottom === 'joggers') { M.white.color.set('#f8fafc'); for (const [pv, y, h] of [['hip', -0.25, 0.48], ['knee', -0.2, 0.4]]) put(P.acc[pv + s], box(0.012, h, 0.02), M.white, (s === 'L' ? -1 : 1) * 0.093, y, 0); }
  }
  if (bottom === 'sweatpants') { put(P.lowerG, tube(0.2, 0.2, 0.06, false), M.trim, 0, 1.08, 0, 1, 1, 0.72); for (const x of [-0.03, 0.03]) put(P.lowerG, box(0.008, 0.08, 0.008), M.white, x, 1.03, 0.15); }

  // The newer clothes draw themselves (fashion.js).
  const kit = { put, lay, a, F, M, A, P, N: P.neckG, U: P.upperG, B: P.bagG, box, sphere, capsule, tube, torus, rounded,
    number: () => { if (hasDom) put(P.frontG, strip(F, [[0, 1.47], [0, 1.25]], .2, .005, true), numberMat(ch), 0, 0, 0); },
    front: (m, y0) => lay([[0, 1.1], [0, y0]], .008, m, .012),
    shoulderStrap: (x, w, m) => put(P.frontG, strap(F, x, w), m, 0, 0, 0) };
  const pcs = pieces(kit);
  const laid = hasDom && { etibo: ['check', '#8f2433'], george: ['lace', shade(topHex, .8)] }[full];
  M.wrap.color.set(laid ? '#ffffff' : '#e9dcc3'); M.wrap.map = laid ? fabricTexture(...laid) : cloth('cotton'); M.wrap.needsUpdate = true;
  if (!full) BOTTOMS[bottom]?.(kit, pcs);
  (full ? FULLS[full] : TOPS[top.id])?.(kit, pcs);

  // Upper-body details.
  const U = P.upperG;
  const collar = () => { for (const s of [-1, 1]) { const c = put(N, box(0.07, 0.02, 0.06), M.trim, s * 0.045, 1.64, 0.055); c.rotation.z = s * 0.5; c.rotation.x = -0.3; } };
  const buttons = (n, lift = 0.004) => { for (let i = 0; i < n; i++) put(P.frontG, sphere(0.009), M.white, 0, 1.57 - i * 0.1, torsoZ(F, 0, 1.57 - i * 0.1) + lift, 1, 1, .6); };
  const cuffs = (m = M.trim) => { for (const s of ['L', 'R']) put(P.acc['elbow' + s], tube(0.045, 0.042, 0.04, false), m, 0, -0.25, 0); };
  if (!full) {
    if (top.id === 'tee' || top.id === 'jersey') put(N, torus(0.078, 0.01), M.trim, 0, 1.635, 0.005).rotation.x = Math.PI / 2;
    if (['tee','polo','jersey'].includes(top.id)) {
      for (const side of ['L','R']) {
        const hem=put(P.acc['shoulder'+side],tube(.057,.056,.018,false),M.trim,0,-.259,0);
        hem.scale.z=1.09;
      }
    }
    if (top.id === 'polo') { collar(); buttons(2); }
    if (top.id === 'shirt') { collar(); buttons(5); cuffs(); }
    if (top.id === 'jersey' && hasDom) put(P.frontG, strip(F, [[0, 1.47], [0, 1.25]], .2, .005, true), numberMat(ch), 0, 0, 0);
    if (top.id === 'blouse') for (const s of ['L', 'R']) put(P.acc['shoulder' + s], sphere(0.1), A.shirtM, 0, -0.03, 0, 1, 0.85, 1);
    if (top.id === 'sweatshirt' || top.id === 'hoodie' || top.id === 'jacket') { put(P.lowerG, tube(0.206, 0.208, 0.052, false), M.trim, 0, 1.006, 0, 1, 1, 0.77); cuffs(); }
    if (top.id === 'hoodie') {
      const folded = ['long','boxbraids','braids','locs','freeform','ponytail','curly','fulani','bob'].includes(a.hair) || ['hijab','khimar'].includes(a.hat);
      if (!folded) put(U, sphere(0.13), A.shirtM, 0, 1.66, -0.12, 1.15, 0.8, 0.8);
      else put(U, torus(.102,.023), M.trim, 0,1.613,-.018).rotation.x = Math.PI/2;
      lay([[0, 1.22], [0, 1.09]], F.waist * 1.25, M.trim, .008);
      for (const x of [-0.035, 0.035]) lay([[x, 1.58], [x, 1.45]], .008, M.white, .009);
    }
    if (top.id === 'jacket') { put(N, torus(0.085, 0.022), M.trim, 0, 1.64, 0.005).rotation.x = Math.PI / 2; lay([[0, 1.6], [0, 1.02]], .012, M.band); }
  }
  // Full outfits.
  if (full === 'senator' || full === 'buba') {
    put(P.frontG, skirt(F, 1.1, full === 'senator' ? .52 : .76, .22), M.shirtD, 0, 0, 0);
    put(N, tube(0.075, 0.08, 0.05, false), A.shirtM, 0, 1.65, 0);                              // mandarin collar
    if (full === 'senator') lay([[0.07, 1.57], [0.07, 1.12]], .03, M.gold);              // embroidery
  }
  if (full === 'agbada') {
    const robe = put(U, tube(0.24, 0.5, 1.05), M.shirtD, 0, 1.08, 0, 1, 1, 0.62);
    robe.castShadow = true;
    lay([[0, 1.58], [0, 1.33]], .17, M.gold, .03);                                          // embroidered chest
    for (const s of ['L', 'R']) put(P.acc['shoulder' + s], tube(0.08, 0.22, 0.46), M.shirtD, 0, -0.24, 0);   // wide sleeves
  }
  if (full === 'gown') put(P.frontG, tube(1, 1, 1, false), M.gold, 0, F.woman ? 1.24 : 1.21, 0, F.waist * 1.035, .045, F.belly * 1.06 + F.paunch * .5);         // waist band
  if (full === 'jalabiya') {                                                                         // ankle-length kaftan
    put(N, tube(0.075, 0.08, 0.05, false), A.shirtM, 0, 1.65, 0);                              // round collar
    lay([[0, 1.62], [0, 1.3]], .035, M.trim);                                        // embroidered placket
    for (const s of ['L', 'R']) put(P.acc['elbow' + s], tube(0.065, 0.07, 0.05, false), A.shirtM, 0, -0.25, 0);
  }
  if (full === 'abaya') {                                                                            // flowing robe, wide sleeves
    put(N, torus(0.08, 0.012), M.trim, 0, 1.635, 0.005).rotation.x = Math.PI / 2;
    for (const s of ['L', 'R']) {
      const watch = s === 'L' && a.wrist && a.wrist !== 'none';
      put(P.acc['elbow' + s], tube(.06,.1,watch ? .08 : .12,false), A.shirtM,0,watch ? -.17 : -.22,0);
    }
    lay([[0, 1.61], [0, 1.05]], .02, M.trim);                                          // front trim
  }
  if (full === 'iro') put(N, torus(0.078, 0.01), M.trim, 0, 1.635, 0.005).rotation.x = Math.PI / 2;
  if (full === 'suit') {
    A.shirtM.map = null; A.shirtM.color.set(topHex);
    lay([[0, 1.625], [0, 1.4]], .1, M.white, .003); lay([[0, 1.615], [0, 1.42]], .032, M.tie, .007);
    for (const s of [-1, 1]) lay([[s * 0.085, 1.615], [s * 0.066, 1.5], [s * 0.012, 1.36]], .045, M.trim, .008);
    syncD(); put(P.frontG, skirt(F, 1.1, .83, .2), M.shirtD, 0, 0, 0); for (const y of [1.31, 1.22]) put(P.frontG, sphere(.01), M.dark, 0, y, torsoZ(F, 0, y) + .004); cuffs(M.white);
  }

  // Shoes, attached to the knees so they swing with the legs (ankle at y -0.47).
  const shoeHex = col(a.shoeColor);
  M.shoe.color.set(shoeHex); M.sole.color.set(a.shoes === 'sneakers' ? '#f4f4f2' : '#2b2b2b');
  for (const s of ['L', 'R']) {
    const K = P.acc['knee' + s];
    const foot = () => put(K, figure.foot, A.skinM, 0, .012, 0);
    // A heel tips the foot forward: the toes stay down and the heel rises.
    const arch = (m, g, up = .3) => { const c = Math.cos(up), n = Math.sin(up), o = put(K, g, m, 0, -.5 + .5 * c + .13 * n, .13 + .5 * n - .13 * c); o.rotation.x = up; return o; };
    const over = (z, m = M.shoe, y = -.488, turn = 0) => { const o = put(K, torus(.054, .012, Math.PI), m, 0, y, z); o.rotation.y = turn; return o; };
    SHOES[a.shoes]?.(kit, K, foot, { figure, arch, over });
    if (a.shoes === 'sneakers') {
      put(K,figure.trainer,M.shoe,0,0,0);
      put(K,figure.sole,M.sole,0,0,0);
      for (let i=0; i<3; i++) put(K,box(.069,.007,.01),M.trim,0,-.396-i*.009,.074+i*.023).rotation.x = .38;
    }
    if (a.shoes === 'loafers') { put(K, capsule(0.062, 0.14), M.shoe, 0, -0.46, 0.05, 1, 0.85, 1).rotation.x = Math.PI / 2; put(K, box(0.12, 0.02, 0.28), M.sole, 0, -0.495, 0.05); }
    if (a.shoes === 'boots') { put(K, capsule(0.072, 0.15), M.shoe, 0, -0.455, 0.05).rotation.x = Math.PI / 2; put(K, tube(0.085, 0.085, 0.16, false), M.shoe, 0, -0.38, 0); put(K, box(0.13, 0.03, 0.3), M.sole, 0, -0.49, 0.05); }
    if (a.shoes === 'slides' || a.shoes === 'sandals') {
      foot(); put(K, box(0.12, 0.02, 0.28), M.sole, 0, -0.505, 0.05);
      for (const z of a.shoes === 'slides' ? [.07, .088, .106] : [.1]) over(z);
      if (a.shoes === 'sandals') { over(.03, M.shoe, -.468); put(K, torus(.05, .008), M.shoe, 0, -.42, -.004).rotation.x = Math.PI / 2; }
    }
    if (a.shoes === 'heels') { arch(A.skinM, figure.foot); arch(M.shoe, figure.pump); put(K, tube(.013, .007, .075, false), M.shoe, 0, -.468, -.066); }
  }

  // Bags.
  const bagHex = col(a.bagColor); A.bagM.color.set(bagHex); M.strap.color.set(shade(bagHex, 0.6));
  const B = P.bagG;
  BAGS[a.bag]?.(kit);
  if (a.bag === 'backpack') {
    put(B,rounded(.32,.38,.14,.05),A.bagM,0,1.3,-.205);
    put(B,rounded(.28,.15,.08,.03),A.bagM,0,1.21,-.278);
    put(B,box(.218,.012,.01),M.strap,0,1.244,-.318);
    put(B,box(.015,.04,.01),M.brass,-.088,1.229,-.326);
    for (const s of [-1, 1]) put(P.frontG, strap(F, F.shoulder * .56 * s, .034), A.bagM, 0, 0, 0);
  }
  if (a.bag === 'sling') { put(P.frontG, box(0.18, 0.12, 0.06), A.bagM, F.hip * .5, 1.08, torsoZ(F, F.hip * .5, 1.08) + .035).rotation.y = .3; lay([[-F.shoulder * .52, 1.595], [0, 1.36], [F.hip * .55, 1.1]], .026, M.strap, .009); }
  if (a.bag === 'tote') { put(B, box(0.07, 0.3, 0.28), A.bagM, -F.sx - .09, 1.12, -.02); put(B, box(0.02, 0.3, 0.02), M.strap, -F.sx - .05, 1.38, 0.02); }
  if (a.bag === 'laptop') { put(B, box(0.06, 0.26, 0.36), A.bagM, F.hip + .1, 0.93, -.03); lay([[-F.shoulder * .52, 1.595], [0, 1.34], [F.hip * .9, 1.05]], .026, M.strap, .009); }
  if (a.bag === 'handbag') { put(P.acc.elbowR, box(0.16, 0.12, 0.07), A.bagM, 0, -0.44, 0.02); put(P.acc.elbowR, torus(0.045, 0.008, Math.PI), M.strap, 0, -0.38, 0.02); }

  // A chain sits on the shirt, under a head covering. The front of an
  // agbada falls further forward than a fitted top.
  if (a.necklace && a.necklace !== 'none' && !['hijab','khimar'].includes(a.hat)) {
    const beads = a.necklace === 'coral';
    const end = beads ? 1.488 : 1.408;
    const over = full === 'agbada' ? .034 : top?.id === 'puffer' ? .05 : ['babbanriga', 'boubou', 'farasha', 'jilbab'].includes(full) ? .03 : .014, on = (x,y) => new THREE.Vector3(x,y,torsoZ(F,x,y)+over), z = torsoZ(F,0,end)+over;
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-.078*F.neck,1.632,-.04), new THREE.Vector3(-.088*F.neck,1.63,.045), on(-.088,1.575), on(-.062,end+.044),
      on(0,end), on(.062,end+.044), on(.088,1.575), new THREE.Vector3(.088*F.neck,1.63,.045), new THREE.Vector3(.078*F.neck,1.632,-.04),
    ]);
    const chain = geo('chain'+end+':'+over+F.key, () => new THREE.TubeGeometry(path,32,.006,7,false));
    put(P.frontG,chain,M.brass,0,0,0);
    if (beads) {
      for (let i=0; i<=20; i++) {
        const pos = path.getPointAt(i/20);
        put(P.frontG,sphere(.017),i%5 ? M.coral : M.brass,pos.x,pos.y,pos.z);
      }
    }
    if (a.necklace === 'coin') {
      put(P.frontG,torus(.01,.004),M.brass,0,end-.009,z);
      put(P.frontG,tube(.032,.032,.011,false),M.brass,0,end-.046,z).rotation.x = Math.PI/2;
      put(P.frontG,sphere(.014),M.coral,0,end-.046,z+.007,1,1,.5);
    }
  }
  // Opposite arm to the wrist tattoo. The elbow mount inherits arm width.
  const wrist = P.acc.elbowL;
  if (a.wrist === 'sport' || a.wrist === 'gold') {
    const sport = a.wrist === 'sport', metal = sport ? M.dark : M.brass;
    put(wrist,tube(.05,.048,.039,false),metal,0,-.263,0);
    put(wrist,sport ? box(.06,.063,.018) : tube(.035,.035,.018,false),metal,-.014,-.263,.047)
      .rotation.set(sport ? 0 : Math.PI/2,-.3,0,'YXZ');
    put(wrist,sport ? box(.048,.05,.008) : tube(.027,.027,.008,false),M.dial,-.017,-.263,.058)
      .rotation.set(sport ? 0 : Math.PI/2,-.3,0,'YXZ');
    put(wrist,box(.005,.022,.004),M.white,-.019,-.254,.064);
    put(wrist,box(.016,.005,.004),M.white,-.012,-.263,.067);
  }
  if (a.wrist === 'bangles' || a.wrist === 'beads') {
    for (let i=0; i<3; i++) {
      put(wrist,torus(.049,.008),a.wrist === 'bangles' || i===1 ? M.brass : M.coral,0,-.274+i*.021,0).rotation.x = Math.PI/2;
    }
    if (a.wrist === 'beads') for (let i=0; i<12; i++) {
      const angle = i*Math.PI/6;
      put(wrist,sphere(.012),i%3 ? M.coral : M.white,.05*Math.cos(angle),-.253,.05*Math.sin(angle));
    }
  }

  // Tattoos show only on bare skin.
  if (a.tattoo && a.tattoo !== 'none' && hasDom) {
    M.ink.map = tattoo(); M.ink.needsUpdate = true;
    for (const s of ['L', 'R']) {
      if (s === 'L' && a.tattoo !== 'sleeve') continue;
      const E = P.acc['elbow' + s];
      if (sleeves !== 'long' && a.tattoo === 'wrist') put(E, tube(0.044, 0.041, 0.05), M.ink, 0, -0.24, 0);
      if (sleeves !== 'long' && (a.tattoo === 'forearm' || a.tattoo === 'sleeve')) put(E, F.forearm, M.ink, 0, 0, 0, 1.014 / E.scale.x, 1, 1.014 / E.scale.x);
      if (sleeves === 'none' && a.tattoo === 'sleeve') put(P.acc['shoulder' + s], F.arm, M.ink, 0, 0, 0, 1.014 / F.bicep, 1, 1.014 / F.bicep);
    }
    if (a.tattoo === 'neck') put(N, tube(0.066, 0.075, 0.1), M.ink, 0, 1.69, 0);
  }
  seatSkirts(ch, F, put);
}

// A skirt hangs straight down, so on a chair the legs would come out through the front of it. While its
// wearer sits it is swapped for the same cloth laid over the lap. Checked as each picture is drawn,
// because many different poses sit people down and stand them up.
export const isSeated = (ch) => { const l = ch.userData.limbs.legL.rotation.x, k = ch.userData.joints.kneeL.rotation.x; return l < -1 && l > -2 && k > .9 && k < 2.1; };
function seatSkirts(ch, F, put) {
  const g = ch.userData.parts.frontG, hung = g.children.filter((o) => o.geometry?.userData.hem < .72);
  ch.userData.skirts = hung; ch.userData.lap = null;
  if (!hung.length) return;
  const low = hung.reduce((a, o) => (o.geometry.userData.hem < a.geometry.userData.hem ? o : a));
  const cover = ch.userData.lap = put(g, lap(F, low.geometry.userData.hem), low.material, 0, 0, 0);
  cover.visible = false;
  const swap = () => { const sit = isSeated(ch); if (cover.visible === sit) return; cover.visible = sit; for (const o of hung) o.visible = !sit; };
  ch.userData.seatSkirt = swap;
  if (!ch.userData.seatHook) { ch.userData.seatHook = 1; const up = ch.updateMatrixWorld.bind(ch); ch.updateMatrixWorld = (f) => { if (ch.userData.lap) ch.userData.seatSkirt(); up(f); }; }
}

// Football jersey number on the back.
let numberTex = null;
function numberMat(ch) {
  const M = ch.userData.appearanceParts.clothMats;
  if (!M.number) {
    if (!numberTex) {
      const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
      g.fillStyle = '#ffffff'; g.font = '900 96px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10', 64, 70);
      numberTex = new THREE.CanvasTexture(c); numberTex.colorSpace = THREE.SRGBColorSpace;
    }
    M.number = new THREE.MeshStandardMaterial({ map: numberTex, transparent: true, alphaTest: 0.3 });
  }
  return M.number;
}
