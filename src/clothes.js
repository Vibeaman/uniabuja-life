// Clothes, shoes, bags and tattoos drawn on a character. Coordinates follow character.js:
// the body faces +z, the torso runs from y 0.98 to 1.645, hips at 1.0, knees 0.5 below the hips.
import * as THREE from 'three';
import { colourOf, itemOf } from './wardrobe.js';
import { fabricTexture } from './fabric.js';

const cache = new Map();
const geo = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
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
      shoe: m('#1f1f1f'), sole: m('#efefef'), dark: m('#1b1b1b'), white: m('#f8fafc'), gold: m('#d4a017', { metalness: 0.7, roughness: 0.3 }),
      trim: m('#ffffff'), band: m('#333333'), tie: m('#7f1d1d'), ink: m('#ffffff', { transparent: true, alphaTest: 0.25, roughness: 0.6, depthWrite: false }),
      strap: m('#2b2f36'),
      // Two-sided copies of the top and bottom fabric for open garments (skirts, robes, wide sleeves).
      shirtD: m('#ffffff', { side: THREE.DoubleSide }), pantsD: m('#ffffff', { side: THREE.DoubleSide }),
    };
  }
  return p.clothMats;
}

export function setClothes(ch, a) {
  const P = ch.userData.parts, A = ch.userData.appearanceParts; if (!P) return;
  const key = ['top', 'topColor', 'bottom', 'bottomColor', 'full', 'fullColor', 'pattern', 'shoes', 'shoeColor', 'bag', 'bagColor', 'tattoo'].map((k) => a[k]).join('|');
  if (A.clothesKey === key) return;
  A.clothesKey = key;
  const M = mats(ch);
  for (const g of [P.upperG, P.lowerG, P.bagG, ...Object.values(P.acc)]) g.clear();
  const put = (parent, g, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; parent.add(o); return o; };

  const full = a.full && a.full !== 'none' ? a.full : null;
  const top = full ? null : itemOf('top', a.top) || itemOf('top', 'tee');
  const tex = a.pattern && a.pattern !== 'plain' && hasDom ? fabricTexture(a.pattern) : null;
  const topHex = col(full ? a.fullColor : a.topColor);
  // Top / outfit fabric.
  A.shirtM.color.set(tex ? '#ffffff' : topHex); A.shirtM.map = tex; A.shirtM.needsUpdate = true;
  M.trim.color.set(shade(topHex, 0.72));
  const syncD = () => { for (const [d, src] of [[M.shirtD, A.shirtM], [M.pantsD, A.pantsM]]) { d.color.copy(src.color); d.map = src.map; d.needsUpdate = true; } };
  // Sleeves: what shows skin.
  const sleeves = full ? { agbada: 'long', senator: 'long', buba: 'long', suit: 'long', iro: 'short', gown: 'short', jalabiya: 'long', abaya: 'long' }[full] : top.sleeves;
  P.shoulders.forEach((m) => { m.material = sleeves === 'none' ? A.skinM : A.shirtM; });
  P.upperArms.forEach((m) => { m.material = sleeves === 'none' ? A.skinM : A.shirtM; });
  P.forearms.forEach((m) => { m.material = sleeves === 'long' ? A.shirtM : A.skinM; });
  // Bottoms.
  const matching = full && ['senator', 'buba', 'suit', 'agbada'].includes(full);
  const bottom = full ? (matching ? 'trousers' : 'longskirt') : a.bottom;
  const pantsHex = matching ? topHex : col(a.bottomColor);
  A.pantsM.color.set(matching && tex && full !== 'suit' ? '#ffffff' : pantsHex); A.pantsM.map = matching && full !== 'suit' ? tex : null; A.pantsM.needsUpdate = true;
  const bare = (m) => { m.material = A.skinM; };
  P.thighs.forEach((m) => { m.material = A.pantsM; m.visible = true; }); P.shins.forEach((m) => { m.material = A.pantsM; m.visible = true; });
  if (bottom === 'shorts') P.shins.forEach(bare);
  if (bottom === 'skirt') { P.thighs.forEach(bare); P.shins.forEach(bare); }
  syncD();
  const skirtM = full ? M.shirtD : M.pantsD;
  if (bottom === 'skirt') put(P.lowerG, tube(0.19, 0.27, 0.42), skirtM, 0, 0.82, 0, 1, 1, 0.8);
  if (bottom === 'longskirt') {
    P.thighs.forEach(bare); P.shins.forEach(bare);
    put(P.lowerG, tube(0.19, full === 'gown' ? 0.36 : full === 'abaya' ? 0.33 : 0.27, 0.95), skirtM, 0, 0.55, 0, 1, 1, 0.82);
    if (full === 'iro') put(P.lowerG, box(0.4, 0.07, 0.3), A.shirtM, 0, 0.98, 0, 1, 1, 1).rotation.z = 0.15;   // tied wrapper fold
  }
  if (bottom === 'joggers' || bottom === 'sweatpants') for (const s of ['L', 'R']) {
    put(P.acc['knee' + s], tube(0.085, 0.08, 0.06, false), M.trim, 0, -0.42, 0);               // ankle cuffs
    if (bottom === 'joggers') { M.white.color.set('#f8fafc'); for (const [pv, y, h] of [['hip', -0.25, 0.48], ['knee', -0.2, 0.4]]) put(P.acc[pv + s], box(0.012, h, 0.02), M.white, (s === 'L' ? -1 : 1) * 0.093, y, 0); }
  }
  if (bottom === 'sweatpants') { put(P.lowerG, tube(0.2, 0.2, 0.06, false), M.trim, 0, 1.08, 0, 1, 1, 0.72); for (const x of [-0.03, 0.03]) put(P.lowerG, box(0.008, 0.08, 0.008), M.white, x, 1.03, 0.15); }
  if (bottom === 'jeans' && !full) for (const x of [-0.1, 0.1]) put(P.lowerG, box(0.07, 0.006, 0.006), M.trim, x, 1.1, 0.152, 1, 1, 1);

  // Upper-body details.
  const U = P.upperG;
  const collar = () => { for (const s of [-1, 1]) { const c = put(U, box(0.07, 0.02, 0.06), M.trim, s * 0.045, 1.64, 0.06); c.rotation.z = s * 0.5; c.rotation.x = -0.3; } };
  const buttons = (n, z = 0.158) => { for (let i = 0; i < n; i++) put(U, sphere(0.009), M.white, 0, 1.58 - i * 0.1, z); };
  const cuffs = (m = M.trim) => { for (const s of ['L', 'R']) put(P.acc['elbow' + s], tube(0.06, 0.06, 0.04, false), m, 0, -0.25, 0); };
  if (!full) {
    if (top.id === 'tee' || top.id === 'jersey') put(U, torus(0.078, 0.01), M.trim, 0, 1.635, 0.015).rotation.x = Math.PI / 2;
    if (top.id === 'polo') { collar(); buttons(2); }
    if (top.id === 'shirt') { collar(); buttons(5); cuffs(); }
    if (top.id === 'jersey' && hasDom) put(U, numberPlate(), numberMat(ch), 0, 1.36, -0.163).rotation.y = Math.PI;
    if (top.id === 'blouse') for (const s of ['L', 'R']) put(P.acc['shoulder' + s], sphere(0.1), A.shirtM, 0, -0.03, 0, 1, 0.85, 1);
    if (top.id === 'sweatshirt' || top.id === 'hoodie' || top.id === 'jacket') { put(U, tube(0.19, 0.19, 0.06, false), M.trim, 0, 1.01, 0, 1, 1, 0.72); cuffs(); }
    if (top.id === 'hoodie') {
      put(U, sphere(0.13), A.shirtM, 0, 1.66, -0.12, 1.15, 0.8, 0.8);
      put(U, box(0.22, 0.12, 0.03), M.trim, 0, 1.15, 0.155);
      for (const x of [-0.035, 0.035]) put(U, box(0.008, 0.12, 0.008), M.white, x, 1.56, 0.165);
    }
    if (top.id === 'jacket') { put(U, torus(0.085, 0.022), M.trim, 0, 1.64, 0.01).rotation.x = Math.PI / 2; put(U, box(0.012, 0.6, 0.01), M.band, 0, 1.32, 0.16); }
  }
  // Full outfits.
  if (full === 'senator' || full === 'buba') {
    put(P.lowerG, tube(0.2, full === 'senator' ? 0.24 : 0.22, full === 'senator' ? 0.5 : 0.24), M.shirtD, 0, full === 'senator' ? 0.76 : 0.88, 0, 1, 1, 0.8);
    put(U, tube(0.075, 0.08, 0.05, false), A.shirtM, 0, 1.65, 0.01);                              // mandarin collar
    if (full === 'senator') put(U, box(0.03, 0.5, 0.008), M.gold, 0.07, 1.38, 0.16);              // embroidery
  }
  if (full === 'agbada') {
    const robe = put(U, tube(0.24, 0.5, 1.05), M.shirtD, 0, 1.08, 0, 1, 1, 0.62);
    robe.castShadow = true;
    put(U, box(0.18, 0.25, 0.01), M.gold, 0, 1.45, 0.17);                                          // embroidered chest
    for (const s of ['L', 'R']) put(P.acc['shoulder' + s], tube(0.08, 0.22, 0.46), M.shirtD, 0, -0.24, 0);   // wide sleeves
  }
  if (full === 'gown') put(U, tube(0.2, 0.2, 0.05, false), M.gold, 0, 1.03, 0, 1, 1, 0.72);         // waist band
  if (full === 'jalabiya') {                                                                         // ankle-length kaftan
    put(U, tube(0.075, 0.08, 0.05, false), A.shirtM, 0, 1.65, 0.01);                              // round collar
    put(U, box(0.035, 0.34, 0.008), M.trim, 0, 1.47, 0.16);                                        // embroidered placket
    for (const s of ['L', 'R']) put(P.acc['elbow' + s], tube(0.065, 0.07, 0.05, false), A.shirtM, 0, -0.25, 0);
  }
  if (full === 'abaya') {                                                                            // flowing robe, wide sleeves
    put(U, torus(0.08, 0.012), M.trim, 0, 1.635, 0.015).rotation.x = Math.PI / 2;
    for (const s of ['L', 'R']) put(P.acc['elbow' + s], tube(0.06, 0.1, 0.12, false), A.shirtM, 0, -0.22, 0);
    put(U, box(0.02, 0.5, 0.008), M.trim, 0, 1.38, 0.16);                                          // front trim
  }
  if (full === 'iro') put(U, torus(0.078, 0.01), M.trim, 0, 1.635, 0.015).rotation.x = Math.PI / 2;
  if (full === 'suit') {
    A.shirtM.map = null; A.shirtM.color.set(topHex);
    put(U, box(0.1, 0.24, 0.01), M.white, 0, 1.53, 0.158); put(U, box(0.035, 0.22, 0.012), M.tie, 0, 1.51, 0.165);
    for (const s of [-1, 1]) { const l = put(U, box(0.05, 0.3, 0.012), M.trim, s * 0.07, 1.5, 0.16); l.rotation.z = s * 0.3; }
    syncD(); put(P.lowerG, tube(0.2, 0.215, 0.2), M.shirtD, 0, 0.93, 0, 1, 1, 0.76); buttons(2, 0.162); cuffs(M.white);
  }

  // Shoes, attached to the knees so they swing with the legs (ankle at y -0.47).
  const shoeHex = col(a.shoeColor);
  M.shoe.color.set(shoeHex); M.sole.color.set(a.shoes === 'sneakers' ? '#f4f4f2' : '#2b2b2b');
  for (const s of ['L', 'R']) {
    const K = P.acc['knee' + s];
    const foot = () => put(K, box(0.1, 0.05, 0.24), A.skinM, 0, -0.48, 0.05);
    if (a.shoes === 'sneakers') { put(K, capsule(0.07, 0.15), M.shoe, 0, -0.455, 0.05).rotation.x = Math.PI / 2; put(K, box(0.13, 0.03, 0.3), M.sole, 0, -0.49, 0.05); put(K, box(0.05, 0.008, 0.1), M.white, 0, -0.39, 0.1); }
    if (a.shoes === 'loafers') { put(K, capsule(0.062, 0.14), M.shoe, 0, -0.46, 0.05, 1, 0.85, 1).rotation.x = Math.PI / 2; put(K, box(0.12, 0.02, 0.28), M.sole, 0, -0.495, 0.05); }
    if (a.shoes === 'boots') { put(K, capsule(0.072, 0.15), M.shoe, 0, -0.455, 0.05).rotation.x = Math.PI / 2; put(K, tube(0.085, 0.085, 0.16, false), M.shoe, 0, -0.38, 0); put(K, box(0.13, 0.03, 0.3), M.sole, 0, -0.49, 0.05); }
    if (a.shoes === 'slides' || a.shoes === 'sandals') {
      foot(); put(K, box(0.12, 0.02, 0.28), M.sole, 0, -0.505, 0.05);
      put(K, box(0.12, 0.035, 0.07), M.shoe, 0, -0.47, 0.09);
      if (a.shoes === 'sandals') { put(K, box(0.12, 0.03, 0.03), M.shoe, 0, -0.45, -0.04); put(K, box(0.02, 0.06, 0.02), M.shoe, 0.05, -0.45, -0.02); }
    }
    if (a.shoes === 'heels') { put(K, capsule(0.055, 0.15), M.shoe, 0, -0.46, 0.06, 1, 0.8, 1).rotation.x = Math.PI / 2; put(K, box(0.03, 0.06, 0.03), M.shoe, 0, -0.5, -0.06); }
  }

  // Bags.
  const bagHex = col(a.bagColor); A.bagM.color.set(bagHex); M.strap.color.set(shade(bagHex, 0.6));
  const B = P.bagG;
  if (a.bag === 'backpack') {
    put(B, box(0.32, 0.38, 0.13), A.bagM, 0, 1.3, -0.205); put(B, box(0.3, 0.1, 0.12), A.bagM, 0, 1.17, -0.25);
    for (const s of [-1, 1]) put(B, box(0.03, 0.12, 0.05), A.bagM, s * 0.12, 1.53, -0.12);
  }
  if (a.bag === 'sling') { put(B, box(0.18, 0.12, 0.06), A.bagM, 0.11, 1.08, 0.17); const st = put(B, box(0.025, 0.72, 0.01), M.strap, 0, 1.33, 0.165); st.rotation.z = 0.62; }
  if (a.bag === 'tote') { put(B, box(0.07, 0.3, 0.28), A.bagM, -0.3, 1.12, 0); put(B, box(0.02, 0.3, 0.02), M.strap, -0.27, 1.38, 0.04); }
  if (a.bag === 'laptop') { put(B, box(0.06, 0.26, 0.36), A.bagM, 0.3, 1.0, 0); const st = put(B, box(0.025, 0.8, 0.01), M.strap, 0, 1.3, 0.165); st.rotation.z = -0.62; }
  if (a.bag === 'handbag') { put(P.acc.elbowR, box(0.16, 0.12, 0.07), A.bagM, 0, -0.44, 0.02); put(P.acc.elbowR, torus(0.045, 0.008, Math.PI), M.strap, 0, -0.38, 0.02); }

  // Tattoos show only on bare skin.
  if (a.tattoo && a.tattoo !== 'none' && hasDom) {
    M.ink.map = tattoo(); M.ink.needsUpdate = true;
    for (const s of ['L', 'R']) {
      if (s === 'L' && a.tattoo !== 'sleeve') continue;
      const E = P.acc['elbow' + s];
      if (sleeves !== 'long' && a.tattoo === 'wrist') put(E, tube(0.058, 0.058, 0.05), M.ink, 0, -0.24, 0);
      if (sleeves !== 'long' && (a.tattoo === 'forearm' || a.tattoo === 'sleeve')) put(E, capsule(0.058, 0.18), M.ink, 0, -0.14, 0);
      if (sleeves === 'none' && a.tattoo === 'sleeve') put(P.acc['shoulder' + s], capsule(0.071, 0.18), M.ink, 0, -0.17, 0);
    }
    if (a.tattoo === 'neck') put(P.upperG, tube(0.071, 0.081, 0.1), M.ink, 0, 1.69, 0);
  }
}

// Football jersey number on the back.
let numberTex = null;
function numberPlate() { return box(0.22, 0.2, 0.005); }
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
