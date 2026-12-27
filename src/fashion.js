// The newer clothes. Each entry draws what a garment adds to the body that clothes.js has already
// coloured in: collars, open fronts, skirts, wide sleeves. `k` is the kit clothes.js passes in.
import * as THREE from 'three';
import { fabricTexture } from './fabric.js';
import { flared, girth, sculpt, shell, skirt, torsoZ } from './figure.js';
import { cloth } from './surface-detail.js';

const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
const SIDES = [['L', -1], ['R', 1]];
const form = (name, rings, seg = 18) => once(name, () => sculpt(rings, seg));
const BELL = () => form('bell', [[-.31, .135, .15], [-.2, .108, .12], [-.08, .083, .092], [.02, .078, .084], [.05, .05, .055]]);
const ROBE_ARM = () => form('robearm', [[-.54, .2, .23], [-.34, .155, .18], [-.12, .1, .118], [.02, .084, .092], [.06, .05, .055]]);

// ---------- Pieces used by many garments ----------
const pieces = (k) => {
  const { put, lay, F, M, A, P, N, box, sphere, tube, torus } = k;
  // Limb geometry a little looser than the body's own.
  const loose = (part, geo, m, f) => { for (const [s] of SIDES) { const g = P.acc[part + s]; put(g, geo, m, 0, 0, 0, f / g.scale.x, 1, f / g.scale.z); } };
  const body = {
    loose,
    over: (m, y0, y1, lift, puff) => put(P.frontG, shell(F, y0, y1, lift, puff), m, 0, 0, 0),
    drop: (m, from, to, r, curve, pleats) => put(P.frontG, flared(F, from, to, r, curve, pleats), m, 0, 0, 0),
    slim: (m, from, to, hem) => put(P.frontG, from > .97 ? flared(F, from, to, hem, .5) : skirt(F, from, to, hem), m, 0, 0, 0),
    front: (m, y0, y1, w, lift = .005) => lay([[0, y1], [0, y0]], w, m, lift),
    lapels: (m, low, wide = .046, lift = .009) => { for (const s of [-1, 1]) lay([[s * .088, 1.615], [s * .075, 1.5], [s * .014, low]], wide, m, lift); },
    crew: () => { put(N, torus(.078, .01), M.trim, 0, 1.635, .005).rotation.x = Math.PI / 2; },
    band: (m = A.shirtM) => put(N, tube(.075, .08, .05, false), m, 0, 1.65, 0),
    points: (m) => { for (const s of [-1, 1]) { const c = put(N, box(.07, .02, .06), m, s * .045, 1.64, .055); c.rotation.z = s * .5; c.rotation.x = -.3; } },
    buttons: (m, ys, x = 0, r = .009) => { for (const y of ys) put(P.frontG, sphere(r), m, x, y, torsoZ(F, x, y) + .012, 1, 1, .6); },
    cuffs: (m = M.trim) => { for (const [s] of SIDES) put(P.acc['elbow' + s], tube(.045, .042, .04, false), m, 0, -.25, 0); },
    belt: (m, y, h = .035) => body.over(m, y - h / 2, y + h / 2, .02),
    pocket: (m, x, y, w = .06, h = .055) => lay([[x, y + h / 2], [x, y - h / 2]], w, m, .011),
    bow: (m, y, size = 1) => { const z = torsoZ(F, 0, y) + .02; for (const s of [-1, 1]) put(P.frontG, sphere(.02), m, s * .026 * size, y, z, 1.3 * size, .85 * size, .5); put(P.frontG, sphere(.011), m, 0, y, z + .004); },
    tie: (m) => lay([[0, 1.615], [0, 1.4]], .032, m, .009),
    stripes: (m) => { for (const [s, n] of SIDES) { put(P.acc['shoulder' + s], box(.01, .3, .022), m, n * .073, -.13, 0); put(P.acc['elbow' + s], box(.01, .22, .02), m, n * .053, -.12, 0); } },
    legStripes: (m) => { for (const [s, n] of SIDES) for (const [pv, y, h] of [['hip', -.25, .44], ['knee', -.22, .38]]) put(P.acc[pv + s], box(.012, h, .02), m, n * (pv === 'hip' ? .088 : .064), y, 0).rotation.z = pv === 'hip' ? n * .055 : n * .035; },
    // Bare skin where a top stops: shoulders above it, or the waist below it.
    skinAbove: (y) => body.over(A.skinM, y, 1.634, .0035),
    skinBelow: (y0, y1) => body.over(A.skinM, y0, y1, .0035),
    straps: (m, y) => { for (const s of [-1, 1]) lay([[s * .078, 1.605], [s * .09, y]], .017, m, .008); },
    hem: (y, m = M.trim, r = .01) => body.over(m, y, y + .018, r),
    // Open coat: an inside panel shows between the two edges.
    open: (inside, edge, w, y0, y1) => { body.front(inside, y0, y1, w, .006); for (const s of [-1, 1]) lay([[s * .06, y1], [s * (w / 2 + .004), y1 - .12], [s * (w / 2 + .004), y0]], .02, edge, .013); },
  };
  return body;
};

// ---------- Tops ----------
export const TOPS = {
  longsleeve(k, b) { b.crew(); b.cuffs(); },
  croptop(k, b) { b.crew(); b.skinBelow(1.05, 1.235); b.over(k.A.pantsM, .985, 1.06, .005); b.hem(1.228); },
  camisole(k, b) { b.skinAbove(1.505); b.straps(k.A.shirtM, 1.5); },
  offshoulder(k, b) { b.skinAbove(1.5); b.over(k.A.shirtM, 1.445, 1.515, .02); for (const [s] of SIDES) k.put(k.P.acc['shoulder' + s], k.tube(.1, .085, .13), k.M.shirtD, 0, -.11, 0); },
  peplum(k, b) { b.crew(); b.belt(k.M.trim, 1.235, .03); b.drop(k.M.shirtD, 1.24, .9, .31, .8); },
  wraptop(k, b) { k.lay([[.08, 1.6], [.03, 1.45], [-.1, 1.26]], .024, k.M.trim, .009); k.lay([[-.08, 1.6], [-.03, 1.5]], .024, k.M.trim, .008); b.belt(k.M.trim, 1.235, .045); b.bow(k.M.trim, 1.235, 1.4); },
  bubatop(k, b) { b.crew(); b.drop(k.M.shirtD, 1.3, .9, .23); for (const [s] of SIDES) k.put(k.P.acc['elbow' + s], BELL(), k.M.shirtD, 0, .02, 0, .8, .85, .8); },
  turtleneck(k, b) { k.put(k.N, k.tube(.072, .078, .085, false), k.A.shirtM, 0, 1.672, 0); b.cuffs(); },
  tunic(k, b) { b.band(); b.front(k.M.trim, 1.36, 1.62, .034, .007); b.buttons(k.M.white, [1.56, 1.48, 1.4]); b.slim(k.M.shirtD, 1.12, .58, .25); b.cuffs(); },
  dashiki(k, b) { b.slim(k.M.shirtD, 1.1, .82, .24); for (const [s] of SIDES) k.put(k.P.acc['shoulder' + s], BELL(), k.M.shirtD, 0, 0, 0); embroidery(k, b); },
  kaftantop(k, b) { b.band(); b.slim(k.M.shirtD, 1.1, .72, .22); b.front(k.M.trim, 1.34, 1.62, .03, .007); b.buttons(k.M.gold, [1.57, 1.49, 1.41]); b.pocket(k.M.trim, .1, 1.44); },
  basketball(k, b) { b.crew(); k.number(); for (const s of [-1, 1]) k.lay([[s * k.F.waist * .82, 1.36], [s * k.F.waist * .82, 1.04]], .035, k.M.trim, .008); b.hem(1.0); },
  tracktop(k, b) { k.put(k.N, k.tube(.078, .083, .06, false), k.A.shirtM, 0, 1.655, 0); b.front(k.M.white, 1.03, 1.62, .012, .008); b.stripes(k.M.white); b.over(k.M.trim, .99, 1.03, .012); b.cuffs(); },
  overshirt(k, b) { b.open(k.M.white, k.M.trim, .13, 1.0, 1.61); b.points(k.A.shirtM); b.slim(k.M.shirtD, 1.08, .88, .22); b.pocket(k.M.trim, .125, 1.45, .055, .06); b.cuffs(); },
  cardigan(k, b) { b.open(k.M.white, k.M.trim, .09, 1.0, 1.6); b.buttons(k.M.brass, [1.36, 1.26, 1.16, 1.06], .052); b.over(k.M.trim, .985, 1.03, .013); b.cuffs(); },
  waistcoat(k, b) { const { M, P } = k; for (const m of [...P.upperArms, ...P.forearms]) m.material = M.white; b.points(M.white); b.over(M.white, 1.555, 1.63, .004); k.lay([[0, 1.61], [0, 1.42]], .1, M.white, .006); b.tie(M.tie); b.lapels(M.trim, 1.38, .035, .011); b.buttons(M.dark, [1.34, 1.26, 1.18, 1.1]); for (const s of [-1, 1]) b.pocket(M.trim, s * .09, 1.14, .055, .012); b.cuffs(M.white); },
  blazer(k, b) { const { M } = k; k.lay([[0, 1.62], [0, 1.36]], .11, M.white, .004); b.lapels(M.trim, 1.33); b.slim(M.shirtD, 1.1, .85, .2); b.buttons(M.dark, [1.29, 1.2]); b.pocket(M.trim, -.105, 1.46, .05, .012); for (const s of [-1, 1]) b.pocket(M.trim, s * .1, 1.1, .07, .014); b.cuffs(M.white); },
  labcoat(k, b) { const { M } = k; M.inner.color.set('#5b8fc7'); k.lay([[0, 1.62], [0, 1.36]], .1, M.inner, .004); b.lapels(M.trim, 1.32, .04); b.slim(M.shirtD, 1.1, .52, .25); b.buttons(M.dark, [1.28, 1.18, 1.08], .012, .007); b.pocket(M.trim, .105, 1.44, .055, .01); k.lay([[.115, 1.48], [.115, 1.43]], .009, M.pen, .014); for (const s of [-1, 1]) b.pocket(M.trim, s * .11, 1.08, .08, .012); },
  denimjacket(k, b) { const { M } = k; b.open(M.white, M.trim, .1, 1.05, 1.6); b.points(k.A.shirtM); for (const s of [-1, 1]) { b.pocket(M.trim, s * .115, 1.46, .062, .05); b.buttons(M.brass, [1.478], s * .115, .007); k.lay([[s * .1, 1.42], [s * .085, 1.06]], .006, M.stitch, .009); } b.over(M.trim, 1.0, 1.05, .013); b.cuffs(); },
  varsity(k, b) { const { M, P } = k; for (const m of [...P.upperArms, ...P.forearms]) m.material = M.white; k.put(k.N, k.torus(.082, .018), M.trim, 0, 1.64, .005).rotation.x = Math.PI / 2; b.front(M.white, 1.03, 1.6, .014, .008); b.buttons(M.white, [1.54, 1.42, 1.3, 1.18, 1.07], .016); k.lay([[-.115, 1.49], [-.115, 1.405]], .02, M.gold, .01); k.lay([[-.115, 1.415], [-.075, 1.415]], .02, M.gold, .011); b.over(M.trim, .985, 1.035, .013); b.cuffs(); },
  puffer(k, b) { const { M, A, F } = k; b.over(A.shirtM, 1.0, 1.6, .014, .026); b.loose('shoulder', F.arm, A.shirtM, 1.32); b.loose('elbow', F.forearm, A.shirtM, 1.3); k.put(k.N, k.tube(.095, .1, .085, false), A.shirtM, 0, 1.655, 0); for (const [s] of SIDES) for (const y of [-.07, -.17, -.27]) k.put(k.P.acc['shoulder' + s], k.torus(.074, .012), A.shirtM, 0, y, 0).rotation.x = Math.PI / 2; b.front(M.band, 1.02, 1.6, .012, .044); },
  satinshirt(k, b) { k.A.shirtM.roughness = .3; k.A.shirtM.map = k.a.pattern === 'plain' ? null : k.A.shirtM.map; b.points(k.A.shirtM); k.lay([[0, 1.63], [0, 1.53]], .05, k.A.skinM, .005); b.buttons(k.M.gold, [1.48, 1.38, 1.28, 1.18, 1.08]); b.cuffs(); },
  velvet(k, b) { const { M } = k; k.A.shirtM.roughness = 1; k.lay([[0, 1.62], [0, 1.33]], .11, M.white, .004); b.buttons(M.dark, [1.5, 1.42], 0, .007); b.lapels(M.satin, 1.31, .05); b.bow(M.satin, 1.6, 1.15); b.slim(M.shirtD, 1.1, .84, .2); b.buttons(M.gold, [1.27, 1.18]); b.pocket(M.gold, -.11, 1.46, .04, .018); b.cuffs(M.white); },
  leather(k, b) { const { M, A } = k; A.shirtM.map = null; A.shirtM.roughness = .36; M.trim.color.multiplyScalar(1.25); b.open(M.white, M.zip, .09, 1.05, 1.58); b.lapels(M.trim, 1.38, .055, .016); b.over(M.trim, 1.0, 1.045, .014); k.lay([[.13, 1.44], [.07, 1.33]], .01, M.zip, .012); for (const [s] of SIDES) k.put(k.P.acc['elbow' + s], k.tube(.046, .043, .03, false), M.trim, 0, -.25, 0); },
};
function embroidery(k, b) { // gold neck work of a dashiki, boubou or babban riga
  const { lay, M } = k;
  for (const s of [-1, 1]) { lay([[s * .085, 1.61], [s * .075, 1.5], [0, 1.4]], .022, M.gold, .012); lay([[s * .125, 1.585], [s * .11, 1.47], [0, 1.33]], .01, M.gold, .012); }
  lay([[0, 1.61], [0, 1.41]], .012, M.gold, .013);
}

// ---------- Trousers and skirts ----------
const wideLeg = (k, m, hipR, kneeR, hemR) => { for (const [s] of SIDES) {
  k.put(k.P.acc['hip' + s], form('wl' + hipR + kneeR, [[-.52, kneeR, kneeR * 1.05], [-.3, (hipR + kneeR) / 2, (hipR + kneeR) / 2 * 1.08], [-.1, hipR, hipR * 1.1], [.03, hipR * .88, hipR * .95]]), m, 0, 0, 0);
  const hipK = k.P.acc['hip' + s].scale.x / k.P.acc['knee' + s].scale.x;
  k.put(k.P.acc['knee' + s], form('wk' + kneeR + hemR, [[-.45, hemR, hemR * 1.05], [-.44, hemR, hemR * 1.05], [-.2, (kneeR + hemR) / 2, (kneeR + hemR) / 2 * 1.05], [.02, kneeR, kneeR * 1.05], [.07, kneeR * .8, kneeR * .85]]), m, 0, 0, 0, hipK, 1, hipK);
} };
export const BOTTOMS = {
  leggings() {},
  jorts(k) { for (const [s] of SIDES) k.put(k.P.acc['hip' + s], form('jh', [[-.47, .088, .098], [-.42, .092, .102], [-.2, .106, .118], [.02, .095, .1]]), k.M.pantsD, 0, 0, 0); },
  cargo(k) { wideLeg(k, k.M.pantsD, .104, .092, .082); for (const [s, n] of SIDES) { k.put(k.P.acc['hip' + s], k.rounded(.035, .14, .12, .01), k.M.legTrim, n * .1, -.36, .01); k.put(k.P.acc['hip' + s], k.box(.042, .03, .126), k.M.pantsD, n * .1, -.3, .01); } },
  ripped(k) { for (const [s, n] of SIDES) { for (const [y, w] of [[-.31, .05], [-.2, .036]]) k.put(k.P.acc['hip' + s], k.rounded(w, .035, .02, .008), k.A.skinM, n * .008, y, y < -.25 ? .092 : .108); k.put(k.P.acc['knee' + s], k.rounded(.056, .05, .02, .008), k.A.skinM, 0, .0, .071); k.put(k.P.acc['knee' + s], k.box(.05, .003, .004), k.M.white, 0, .004, .083); } },
  baggy(k) { wideLeg(k, k.M.pantsD, .114, .11, .112); },
  flare(k) { wideLeg(k, k.M.pantsD, .1, .078, .135); },
  palazzo(k) { wideLeg(k, k.M.pantsD, .118, .13, .168); },
  suittrousers(k) { for (const [s] of SIDES) { k.put(k.P.acc['hip' + s], k.box(.004, .42, .006), k.M.legTrim, 0, -.27, .098); k.put(k.P.acc['knee' + s], k.box(.004, .38, .006), k.M.legTrim, 0, -.22, .068); } },
  pleated(k, b) { b.drop(k.M.pantsD, 1.14, .56, .31, .7, 22); b.belt(k.M.legTrim, 1.13, .03); },
  denimskirt(k, b) { b.slim(k.M.pantsD, 1.12, .64, .2); b.belt(k.M.legTrim, 1.11, .028); },
  pencil(k, b) { b.slim(k.M.pantsD, 1.16, .5, .19); },
  maxi(k, b) { b.drop(k.M.pantsD, 1.15, .08, .37, .85); b.belt(k.M.legTrim, 1.145, .03); },
  wrapper(k, b) { b.slim(k.M.pantsD, 1.16, .1, .25); b.belt(k.M.pantsD, 1.13, .07);  },
};

// ---------- Full outfits ----------
const neckline = (k, b, y) => { b.skinAbove(y); b.straps(k.A.shirtM, y); };
const wideSleeves = (k) => { for (const [s] of SIDES) { const g = k.P.acc['shoulder' + s]; k.put(g, ROBE_ARM(), k.M.shirtD, 0, 0, 0, Math.max(1, .95 / g.scale.x), 1, Math.max(1, .95 / g.scale.z)); } };
export const FULLS = {
  kaftan(k, b) { b.band(); b.slim(k.M.shirtD, 1.1, .56, .22); b.front(k.M.trim, 1.4, 1.62, .02, .007); },
  daydress(k, b) { b.crew(); b.drop(k.M.shirtD, 1.24, .54, .27); b.belt(k.M.trim, 1.235, .025); },
  sundress(k, b) { neckline(k, b, 1.5); b.drop(k.M.shirtD, 1.24, .52, .34); b.hem(1.49, k.M.trim, .008); },
  skater(k, b) { b.crew(); b.drop(k.M.shirtD, 1.24, .64, .36, .7); b.belt(k.M.dark, 1.235, .035); },
  bodycon(k, b) { neckline(k, b, 1.52); b.slim(k.M.shirtD, 1.1, .55, .18); },
  shirtdress(k, b) { b.points(k.M.trim); b.buttons(k.M.white, [1.56, 1.46, 1.36, 1.14]); b.drop(k.M.shirtD, 1.24, .5, .25); b.belt(k.M.tan, 1.235, .04); b.cuffs(); },
  wrapdress(k, b) { TOPS.wraptop(k, b); b.drop(k.M.shirtD, 1.24, .46, .29); },
  maxidress(k, b) { b.crew(); b.drop(k.M.shirtD, 1.26, .07, .36, .9); b.belt(k.M.gold, 1.24, .022); b.cuffs(); },
  jumpsuit(k, b) { k.lay([[.085, 1.61], [0, 1.44]], .022, k.M.trim, .008); k.lay([[-.085, 1.61], [0, 1.44]], .022, k.M.trim, .008); b.belt(k.M.gold, 1.235, .03); wideLeg(k, k.M.pantsD, .108, .1, .125); },
  mermaid(k, b) { b.skinAbove(1.53); b.over(k.A.shirtM, 1.5, 1.54, .012); for (const [s] of SIDES) k.put(k.P.acc['shoulder' + s], k.sphere(.1), k.A.shirtM, 0, -.06, 0, 1, 1.05, 1); b.slim(k.M.shirtD, 1.16, .5, .17); k.put(k.P.frontG, form('tail' + k.F.key, [[.04, .4, .4], [.06, .4, .4], [.2, .31, .3], [.36, Math.max(k.F.hip * 1.1, k.F.hx + .125 * k.F.thigh), .19 * Math.max(1, k.F.thigh)], [.54, Math.max(k.F.hip * 1.07, k.F.hx + .12 * k.F.thigh), Math.max(k.F.seat * 1.16, .132 * k.F.thigh)]], 32), k.M.shirtD, 0, 0, 0); b.belt(k.M.gold, 1.235, .025); },
  ballgown(k, b) { b.skinAbove(1.5); b.hem(1.49, k.M.gold, .009); b.drop(k.M.shirtD, 1.24, .05, .58, .62); b.belt(k.M.gold, 1.24, .035); b.bow(k.M.gold, 1.24, 1.5); },
  skirtsuit(k, b) { TOPS.blazer(k, b); b.slim(k.M.shirtD, 1.08, .5, .19); },
  threepiece(k, b) { const { M } = k; k.lay([[0, 1.62], [0, 1.44]], .1, M.white, .004); b.tie(M.tie); b.front(M.trim, 1.12, 1.44, .09, .006); b.buttons(M.dark, [1.4, 1.32, 1.24, 1.16], 0, .007); b.lapels(M.trim, 1.3); b.slim(M.shirtD, 1.1, .83, .2); k.lay([[.02, 1.26], [.1, 1.2]], .006, M.gold, .016); b.pocket(M.white, -.105, 1.465, .04, .02); b.cuffs(M.white); },
  tuxedo(k, b) { const { M } = k; k.lay([[0, 1.62], [0, 1.3]], .11, M.white, .004); b.buttons(M.dark, [1.5, 1.42, 1.34], 0, .007); b.lapels(M.satin, 1.28, .05); b.bow(M.satin, 1.6, 1.15); b.slim(M.shirtD, 1.1, .83, .2); b.pocket(M.white, -.11, 1.46, .04, .02); b.cuffs(M.white); b.legStripes(M.satin); },
  owambe(k, b) { b.band(); b.slim(k.M.shirtD, 1.1, .54, .23); k.lay([[0, 1.62], [0, 1.3]], .075, k.M.trim, .007); b.buttons(k.M.gold, [1.57, 1.48, 1.39], 0, .012); b.cuffs(k.M.gold); },
  scrubs(k, b) { for (const s of [-1, 1]) k.lay([[s * .085, 1.61], [0, 1.47]], .02, k.M.trim, .008); b.slim(k.M.shirtD, 1.08, .88, .22); b.pocket(k.M.trim, .1, 1.43, .06, .06); k.lay([[.11, 1.47], [.11, 1.42]], .009, k.M.pen, .014); },
  dungarees(k, b) { const { M, P, A } = k; for (const m of P.upperArms) m.material = M.white; b.over(M.white, 1.27, 1.63, .004); k.put(k.N, k.torus(.078, .01), M.white, 0, 1.635, .005).rotation.x = Math.PI / 2; b.over(A.shirtM, 1.2, 1.28, .009); k.lay([[0, 1.46], [0, 1.24]], k.F.chest * 1.1, A.shirtM, .012); for (const s of [-1, 1]) { k.lay([[s * .085, 1.605], [s * k.F.chest * .46, 1.45]], .03, A.shirtM, .015); b.buttons(M.brass, [1.44], s * k.F.chest * .46, .013); } b.pocket(M.trim, 0, 1.37, .09, .07); },
  tracksuit(k, b) { TOPS.tracktop(k, b); b.legStripes(k.M.white); },
  footballkit(k, b) { b.crew(); k.number(); b.stripes(k.M.white); for (const [s] of SIDES) { const g = k.P.acc['knee' + s], q = Math.max(1, k.F.calf) / g.scale.x; k.put(g, form('sock', [[-.46, .05, .058], [-.4, .049, .057], [-.33, .054, .065, -.004], [-.25, .067, .081, -.012], [-.185, .074, .089, -.015], [-.12, .075, .088, -.01], [-.115, .062, .07, -.01]]), k.M.trim, 0, 0, 0, q, 1, q); k.put(g, form('sockband', [[-.15, .078, .092, -.012], [-.118, .078, .092, -.01]]), k.M.white, 0, 0, 0, q, 1, q); } BOTTOMS.jorts(k); },
  twopiece(k, b) { b.points(k.A.shirtM); b.buttons(k.M.white, [1.55, 1.45, 1.35, 1.25, 1.15]); b.slim(k.M.shirtD, 1.08, .88, .23); BOTTOMS.jorts(k); },
  isiagu(k, b) { b.band(); b.slim(k.M.shirtD, 1.1, .74, .22); b.front(k.M.dark, 1.3, 1.62, .03, .007); b.buttons(k.M.gold, [1.58, 1.5, 1.42, 1.34], 0, .013); k.lay([[.01, 1.42], [.08, 1.38], [.12, 1.45]], .007, k.M.gold, .012); },
  etibo(k, b) { b.band(); b.slim(k.M.shirtD, 1.1, .6, .24); b.buttons(k.M.gold, [1.59, 1.5, 1.41], 0, .015); k.lay([[0, 1.5], [.07, 1.42], [.11, 1.46]], .007, k.M.gold, .01); b.pocket(k.M.trim, -.1, 1.42, .06, .012); b.slim(k.M.wrap, .615, .1, .24); },
  babbanriga(k, b) { b.drop(k.M.shirtD, 1.5, .22, .46, .8); wideSleeves(k); embroidery(k, b); },
  thobe(k, b) { b.band(); b.slim(k.M.shirtD, 1.14, .09, .23); b.buttons(k.M.white, [1.57, 1.49, 1.41]); b.front(k.M.trim, 1.38, 1.62, .022, .006); b.pocket(k.M.trim, .1, 1.45, .055, .05); b.cuffs(k.A.shirtM); },
  oleku(k, b) { TOPS.bubatop(k, b); b.slim(k.M.shirtD, 1.0, .52, .23); },
  boubou(k, b) { b.drop(k.M.shirtD, 1.5, .08, .44, .75); wideSleeves(k); embroidery(k, b); },
  george(k, b) { b.crew(); for (const [s] of SIDES) k.put(k.P.acc['shoulder' + s], k.sphere(.105), k.A.shirtM, 0, -.04, 0, 1, .9, 1); b.slim(k.M.wrap, 1.18, .09, .25); b.slim(k.M.shirtD, 1.2, .72, .25); b.over(k.M.gold, 1.19, 1.21, .014); for (const y of [.735, .11]) { const o = k.put(k.P.frontG, skirt(k.F, y + .02, y, .262), k.M.gold, 0, 0, 0); o.scale.set(1.02, 1, 1.02); } },
  openabaya(k, b) { b.crew(); b.drop(k.M.shirtD, 1.3, .07, .36); wideSleeves(k); k.lay([[0, 1.61], [0, 1.2]], .1, k.M.wrap, .014); for (const s of [-1, 1]) k.lay([[s * .056, 1.61], [s * .056, 1.2]], .014, k.M.gold, .018); robePanel(k, .36); },
  farasha(k, b) { b.drop(k.M.shirtD, 1.5, .07, .45, .75); wideSleeves(k); b.belt(k.M.gold, 1.24, .02); for (const s of [-1, 1]) k.lay([[s * .085, 1.61], [0, 1.45]], .02, k.M.gold, .014); k.lay([[0, 1.46], [0, 1.05]], .012, k.M.gold, .014); },
  jilbab(k, b) { b.drop(k.M.shirtD, 1.3, .07, .38); b.drop(k.M.shirtD, 1.58, .78, .36, .6); for (const [s] of SIDES) k.put(k.P.acc['shoulder' + s], BELL(), k.M.shirtD, 0, 0, 0, 1.05, 1.1, 1.05); b.band(); },
};
// The front of an open robe below the waist: what is worn inside, edged in gold.
function robePanel(k, r) {
  const g = once('robe' + k.F.key + r, () => { const pos = [], idx = []; const S = flared(k.F, 1.3, .07, r).attributes.position, seg = 33;
    for (let i = 0; i < 17; i++) for (const j of [15, 16, 17]) { const q = i * seg + j; pos.push(Math.sign(j - 16) * .052 * -1, S.getY(q), S.getZ(q) + .012); const n = pos.length / 3 - 1; if (i && j > 15) idx.push(n - 4, n - 1, n - 3, n - 3, n - 1, n); }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(pos.filter((_, i) => i % 3 < 2), 2)); o.setIndex(idx); o.computeVertexNormals(); return o; });
  k.put(k.P.frontG, g, k.M.wrap, 0, 0, 0);
}

// ---------- Shoes ---------- (attached to the knee; the ground is at -.505)
export const SHOES = {
  canvas(k, K, foot, { figure }) { k.put(K, figure.trainer, k.M.shoe, 0, 0, 0, 1, .96, 1); k.put(K, figure.sole, k.M.white, 0, 0, 0); k.put(K, k.sphere(.052), k.M.white, 0, -.452, .15, 1.12, .55, .8); },
  hightops(k, K, foot, { figure }) { k.put(K, figure.trainer, k.M.shoe, 0, 0, 0); k.put(K, figure.sole, k.M.white, 0, 0, 0); k.put(K, k.tube(.072, .069, .13, false), k.M.shoe, 0, -.35, -.012); for (let i = 0; i < 5; i++) k.put(K, k.box(.06, .007, .01), k.M.white, 0, -.31 - i * .024, .062 + Math.max(0, i - 2) * .02).rotation.x = .3; k.put(K, k.box(.146, .02, .1), k.M.white, 0, -.44, -.01); },
  runners(k, K, foot, { figure }) { k.put(K, figure.trainer, k.M.shoe, 0, 0, 0); k.put(K, figure.sole, k.M.white, 0, 0, 0, 1.04, 1, 1.05); k.put(K, k.rounded(.15, .03, .13, .012), k.M.white, 0, -.482, -.045); for (const s of [-1, 1]) for (const z of [.03, .06, .09]) k.put(K, k.box(.004, .05, .012), k.M.white, s * .068, -.44, z).rotation.x = .5; },
  footballboots(k, K, foot, { figure }) { k.put(K, figure.trainer, k.M.shoe, 0, .008, 0, .95, 1, 1.02); k.put(K, k.rounded(.12, .016, .28, .007), k.M.dark, 0, -.476, .05); for (const s of [-1, 1]) for (const z of [-.05, .06, .14]) k.put(K, k.tube(.011, .009, .024, false), k.M.white, s * .036, -.494, z); k.put(K, k.box(.135, .012, .05), k.M.white, 0, -.44, .06).rotation.x = .5; },
  crocs(k, K, foot) { foot(); k.put(K, k.sphere(.075), k.M.shoe, 0, -.462, .11, .95, .58, 1.1); k.put(K, k.rounded(.145, .035, .29, .016), k.M.shoe, 0, -.488, .05); k.put(K, k.torus(.068, .009, Math.PI), k.M.shoe, 0, -.45, -.02).rotation.set(-1.9, 0, 0); for (const [x, z] of [[-.03, .12], [.03, .12], [0, .09], [0, .15]]) k.put(K, k.sphere(.008), k.M.dark, x, -.421, z); },
  leatherpalm(k, K, foot, { over }) { foot(); k.put(K, k.rounded(.13, .024, .3, .01), k.M.shoe, 0, -.496, .05); for (const s of [-1, 1]) over(.085, k.M.shoe, -.484, s * .55); k.put(K, k.sphere(.012), k.M.gold, 0, -.42, .088); },
  halfshoes(k, K, foot) { foot(); k.put(K, k.sphere(.068), k.M.shoe, 0, -.468, .11, .95, .62, 1.3); k.put(K, k.box(.122, .02, .3), k.M.sole, 0, -.496, .05); k.put(K, k.box(.05, .012, .02), k.M.gold, 0, -.43, .09).rotation.x = .3; },
  flats(k, K, foot, { figure }) { foot(); k.put(K, figure.pump, k.M.shoe, 0, .006, 0); k.put(K, k.sphere(.062), k.M.shoe, 0, -.474, .125, .84, .42, .9); k.put(K, k.sphere(.01), k.M.trim, 0, -.447, .11, 2, .8, .8); },
  brogues(k, K, foot, { figure }) { k.put(K, figure.trainer, k.M.shoe, 0, 0, 0, .92, .95, 1.05); k.put(K, k.box(.118, .018, .3), k.M.sole, 0, -.492, .055); k.put(K, k.box(.1, .03, .08), k.M.sole, 0, -.488, -.055); k.put(K, k.torus(.05, .0035, Math.PI), k.M.dark, 0, -.434, .118).rotation.set(1.9, 0, 0); for (let i = 0; i < 3; i++) k.put(K, k.box(.045, .005, .008), k.M.dark, 0, -.4 - i * .009, .062 + i * .02); },
  velvetslips(k, K, foot, { figure }) { foot(); k.put(K, figure.pump, k.M.shoe, 0, .004, 0, 1.05, 1.1, 1.02); k.put(K, k.sphere(.07), k.M.shoe, 0, -.47, .1, .84, .62, 1.25); k.put(K, k.box(.11, .012, .28), k.M.dark, 0, -.499, .05); k.put(K, k.sphere(.014), k.M.gold, 0, -.428, .115, 1.4, .5, 1); },
  wedges(k, K, foot, { figure, arch, over }) { arch(k.A.skinM, figure.foot, .17).position.y += .034; k.put(K, k.rounded(.11, .06, .27, .012), k.M.tan, 0, -.478, .035).rotation.x = .17; over(.105, k.M.shoe, -.455); k.put(K, k.torus(.05, .008), k.M.shoe, 0, -.4, -.004).rotation.x = Math.PI / 2; },
  platforms(k, K, foot, { figure, arch, over }) { arch(k.A.skinM, figure.foot, .24).position.y += .026; over(.11, k.M.shoe, -.47); k.put(K, k.rounded(.112, .035, .13, .01), k.M.shoe, 0, -.488, .125); k.put(K, k.rounded(.112, .02, .17, .008), k.M.shoe, 0, -.45, -.005).rotation.x = .32; k.put(K, k.box(.05, .085, .05), k.M.shoe, 0, -.464, -.07); k.put(K, k.torus(.05, .007), k.M.shoe, 0, -.39, -.004).rotation.x = Math.PI / 2; },
  ankleboots(k, K, foot, { figure }) { k.put(K, figure.trainer, k.M.shoe, 0, 0, 0, .98, 1, 1); k.put(K, k.tube(.074, .069, .14, false), k.M.shoe, 0, -.35, -.008); k.put(K, k.box(.152, .09, .035), k.M.dark, 0, -.35, -.01); k.put(K, k.box(.13, .024, .29), k.M.sole, 0, -.49, .05); },
  kneeboots(k, K, foot, { figure }) { k.put(K, figure.trainer, k.M.shoe, 0, 0, 0, .9, 1, .98); k.put(K, form('kboot', [[-.42, .062, .07], [-.34, .056, .064], [-.2, .076, .092, -.016], [-.09, .077, .09, -.01], [-.05, .08, .092, -.006], [-.045, .07, .08, -.006]]), k.M.shoe, 0, 0, 0); k.put(K, k.box(.045, .05, .05), k.M.shoe, 0, -.48, -.05); k.put(K, k.box(.1, .02, .17), k.M.sole, 0, -.494, .09); },
};

// ---------- Bags ----------
export const BAGS = {
  ghana(k) { const { put, P, M } = k, g = P.acc.elbowR; if (typeof document !== 'undefined') { M.weave.color.set('#ffffff'); M.weave.map ??= fabricTexture('ghana'); } put(g, k.rounded(.13, .24, .3, .02), M.weave, .0, -.52, .02); for (const x of [-.035, .035]) put(g, k.torus(.055, .007, Math.PI), M.white, x, -.4, .02).rotation.y = Math.PI / 2; },
  drawstring(k) { const { put, A, M, F, lay } = k; put(k.B, k.rounded(.27, .34, .07, .03), A.bagM, 0, 1.3, -.175); put(k.B, k.box(.2, .02, .06), M.strap, 0, 1.475, -.175); for (const s of [-1, 1]) k.shoulderStrap(F.shoulder * .52 * s, .012, M.strap); },
  minibag(k) { const { put, A, M, F } = k; put(k.B, k.rounded(.21, .23, .1, .04), A.bagM, 0, 1.36, -.185); put(k.B, k.rounded(.16, .09, .05, .02), A.bagM, 0, 1.31, -.24); put(k.B, k.sphere(.012), M.brass, 0, 1.345, -.268); for (const s of [-1, 1]) k.shoulderStrap(F.shoulder * .5 * s, .022, A.bagM); },
  waistbag(k) { const { P, M, A, F, put } = k; put(P.frontG, shell(F, 1.085, 1.115, .016), M.strap, 0, 0, 0); put(P.frontG, k.rounded(.17, .1, .07, .03), A.bagM, 0, 1.095, torsoZ(F, 0, 1.095) + .045); put(P.frontG, k.box(.12, .006, .006), M.brass, 0, 1.115, torsoZ(F, 0, 1.095) + .081); },
  clutch(k) { k.put(k.P.acc.elbowR, k.rounded(.05, .11, .19, .015), k.A.bagM, -.02, -.4, .03); k.put(k.P.acc.elbowR, k.sphere(.012), k.M.brass, -.05, -.385, .03); },
  duffel(k) { const { put, F, A, M, lay } = k, x = F.hip + .15; const b = put(k.B, k.capsule(.105, .27), A.bagM, x, .98, .06 - k.B.position.z); b.rotation.x = Math.PI / 2; for (const z of [-.08, .1]) put(k.B, k.torus(.108, .008), M.strap, x, .98, .05 + z - k.B.position.z); lay([[-F.shoulder * .52, 1.595], [0, 1.34], [F.hip * .9, 1.08]], .03, M.strap, .012); },
  briefcase(k) { const g = k.P.acc.elbowR; k.put(g, k.rounded(.085, .25, .36, .015), k.A.bagM, 0, -.5, .02); k.put(g, k.torus(.045, .009, Math.PI), k.M.strap, 0, -.375, .02).rotation.y = Math.PI / 2; for (const z of [-.08, .12]) k.put(g, k.box(.09, .025, .025), k.M.brass, 0, -.41, z); },
};

export { pieces, cloth, girth };
