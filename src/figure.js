import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Rings run from bottom to top, in joint-local coordinates. The depth and
// centre of each section can vary independently, e.g. for a calf or wrist.
export function sculpt(rings, segments = 16, power = 1) {
  const bend = v => Math.sign(v) * Math.abs(v) ** power;
  const vertices = [], uv = [], indices = [];
  rings.forEach(([y, width, depth, z = 0], i) => {
    for (let j = 0; j <= segments; j++) {
      const t = j * 2 * Math.PI / segments;
      vertices.push(width * bend(Math.sin(t)), y, z - depth * bend(Math.cos(t)));
      uv.push(j / segments, i / (rings.length - 1));
      if (!i || j === segments) continue;
      const a = i * (segments + 1) + j, b = a - segments - 1;
      indices.push(b, a, b + 1, b + 1, a, a + 1);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  // Smooth the fabric seam while keeping separate texture coordinates.
  const n = g.attributes.normal;
  for (let a = 0; a < n.count; a += segments + 1) {
    const b = a + segments;
    const v = new THREE.Vector3().fromBufferAttribute(n,a).add(new THREE.Vector3().fromBufferAttribute(n,b)).normalize();
    n.setXYZ(a,v.x,v.y,v.z); n.setXYZ(b,v.x,v.y,v.z);
  }
  return g;
}

// Shared across the player, portraits and campus crowd.
export const figure = {
  trainer: sculpt([
    [-.48,.068,.143,.05],[-.453,.069,.142,.05],[-.433,.067,.132,.045],
    [-.42,.065,.114,.03],[-.404,.063,.092,.01],[-.386,.06,.068,-.01],[-.38,0,0],
  ],20),
  sole: sculpt([
    [-.5,0,0,.05],[-.5,.067,.139,.05],[-.494,.073,.149,.05],[-.472,.073,.15,.05],[-.467,.067,.145,.05],[-.467,0,0,.05],
  ],20),
};

// Bare feet, flat and arched for a heel.
figure.foot = sculpt([[-.5,0,0,.05],[-.499,.04,.122,.05],[-.486,.046,.13,.052],[-.468,.044,.12,.046],[-.45,.04,.092,.026],[-.425,.037,.062,.004],[-.38,.036,.048,-.006],[-.37,0,0,0]],16);
figure.pump = sculpt([[-.504,0,0,.05],[-.503,.046,.13,.05],[-.486,.052,.139,.052],[-.464,.049,.128,.046],[-.458,.043,.118,.044]],18);
// ---------- Builds ----------
// Every build is its own body, not a stretched copy: half-widths of the torso from hips to shoulders,
// front-to-back depths, where the arms and legs join, and how thick each part of a limb is.
// Women have wider hips, a higher and smaller waist, narrower shoulders and slimmer arms and necks;
// men carry their width in the shoulders and chest.
const body = (hip, waist, chest, shoulder, depth, limbs, more = {}) => ({ hip, waist, chest, shoulder,
  seat: depth[0], belly: depth[1], rib: depth[2], sx: limbs[0], hx: limbs[1], delt: limbs[2], bicep: limbs[3], fore: limbs[4], thigh: limbs[5], calf: limbs[6], neck: limbs[7],
  bust: 0, pec: 0, paunch: 0, glute: 0, lats: 0.08, ...more });
export const PHYSIQUES = {
  male: {
    slim: body(.168, .146, .172, .198, [.124, .1, .118], [.2, .086, .8, .74, .8, .78, .8, .88]),
    average: body(.184, .168, .2, .226, [.142, .122, .142], [.224, .096, .98, .95, .98, .94, .96, 1], { pec: .006 }),
    athletic: body(.18, .154, .222, .25, [.146, .112, .152], [.252, .098, 1.24, 1.24, 1.12, 1.1, 1.12, 1.16], { pec: .018, lats: .13, glute: .008 }),
    muscular: body(.19, .168, .25, .276, [.156, .126, .17], [.28, .104, 1.42, 1.46, 1.28, 1.28, 1.26, 1.4], { pec: .028, lats: .19, glute: .012 }),
    stocky: body(.212, .212, .232, .25, [.162, .158, .168], [.256, .108, 1.2, 1.2, 1.18, 1.16, 1.14, 1.28], { paunch: .012, lats: .11 }),
    plus: body(.246, .266, .25, .258, [.19, .206, .186], [.27, .128, 1.26, 1.32, 1.2, 1.34, 1.2, 1.32], { paunch: .032, pec: .012, lats: .15 }),
  },
  female: {
    slim: body(.18, .132, .156, .18, [.128, .092, .106], [.181, .092, .68, .64, .7, .82, .8, .76], { bust: .014, glute: .01 }),
    average: body(.204, .147, .17, .192, [.146, .106, .116], [.193, .103, .76, .74, .77, .97, .9, .8], { bust: .024, glute: .016 }),
    athletic: body(.196, .141, .18, .212, [.144, .1, .12], [.213, .101, .94, .9, .86, 1.04, 1.02, .88], { bust: .018, glute: .018, lats: .1 }),
    curvy: body(.236, .157, .178, .196, [.164, .116, .124], [.199, .117, .82, .84, .82, 1.17, 1, .83], { bust: .034, glute: .03 }),
    hourglass: body(.226, .136, .186, .2, [.156, .1, .122], [.203, .112, .8, .78, .78, 1.09, .95, .81], { bust: .038, glute: .024 }),
    plus: body(.276, .234, .228, .226, [.204, .176, .168], [.236, .137, 1.16, 1.24, 1.06, 1.44, 1.2, 1], { bust: .044, glute: .026, paunch: .016 }),
  },
};
// Builds offered to one gender still work on the other (old saves and shared looks).
const NEAREST = { male: { curvy: 'stocky', hourglass: 'athletic' }, female: { muscular: 'athletic', stocky: 'plus' } };
export const buildFor = (gender, id) => {
  const g = gender === 'female' ? 'female' : 'male', set = PHYSIQUES[g];
  return { gender: g, id: set[id] ? id : NEAREST[g][id] || 'average' };
};

const mix = (a, b, t) => a + (b - a) * t;
// Torso rings, bottom to top: [height, half-width, half-depth, centre].
function torsoRings(b, woman) {
  const front = (y, w, back, extra) => [y, w, back + extra / 2, extra / 2];
  const waistY = woman ? .268 : .235;
  return [
    [0, 0, 0], [0, b.hip * .985, b.seat, -b.glute * .4], [.03, b.hip, b.seat, -b.glute * .5], [.085, b.hip * (woman ? .975 : .985), b.seat * .97, -b.glute * .35],
    front(.15, mix(b.hip, b.waist, woman ? .48 : .55), mix(b.seat, b.belly, .55), b.paunch * .8),
    front(.2, mix(b.hip, b.waist, woman ? .84 : .9), b.belly * 1.01, b.paunch), front(waistY, b.waist, b.belly, b.paunch * .9),
    front(waistY + .055, b.waist * 1.02, b.belly * 1.02, b.paunch * .5),
    front(.355, mix(b.waist, b.chest, .52), mix(b.belly, b.rib, .55), b.bust * .35 + b.pec * .1),
    front(.4, mix(b.waist, b.chest, .84), mix(b.belly, b.rib, .85), b.bust * .92 + b.pec * .5), front(.44, b.chest, b.rib, b.bust * 1.05 + b.pec),
    front(.478, b.chest * 1.02, b.rib * .985, b.bust * .8 + b.pec * 1.1), front(.515, mix(b.chest * 1.02, b.shoulder, .55), b.rib * .9, b.bust * .35 + b.pec * .75),
    front(.55, b.shoulder, b.rib * .77, b.pec * .3), [.583, b.shoulder * .94, .1 + b.pec * .3], [.612, b.shoulder * (.6 + .12 * Math.min(1.4, b.neck)), Math.max(.088, .098 * b.neck)],
    [.64, .1 * Math.max(.95, b.neck), .088 * Math.max(.92, b.neck)], [.657, .07 * b.neck, .07 * b.neck], [.658, 0, 0],
  ];
}
// Limb profiles for a standard build; each ring is scaled by the build's own muscle.
const ARM = [[-.378, 0, 0, 0], [-.36, .041, .043, 0], [-.324, .048, .053, 0], [-.27, .052, .058, .002], [-.205, .059, .068, .006], [-.15, .061, .07, .005],
  [-.105, .062, .068, 0], [-.05, .072, .078, 0], [-.005, .076, .08, 0], [.032, .066, .071, 0], [.056, .048, .052, 0], [.074, 0, 0, 0]];
const FORE = [[-.3, 0, 0, 0], [-.286, .023, .031, 0], [-.255, .028, .037, 0], [-.2, .035, .041, 0], [-.14, .043, .048, 0], [-.085, .05, .054, 0], [-.045, .052, .056, 0], [-.005, .049, .052, 0], [.025, .04, .041, 0], [.047, 0, 0, 0]];
const THIGH = [[-.56, 0, 0, 0], [-.545, .046, .053, 0], [-.516, .063, .07, 0], [-.48, .066, .076, .002], [-.42, .069, .08, .004], [-.34, .08, .092, .006], [-.25, .092, .104, .007], [-.16, .099, .11, .003],
  [-.08, .098, .105, -.002], [0, .086, .09, -.004], [.05, .077, .08, 0], [.085, 0, 0, 0]];
const CALF = [[-.47, 0, 0, 0], [-.446, .04, .046, 0], [-.4, .042, .05, 0], [-.33, .047, .057, -.004], [-.25, .06, .073, -.012], [-.185, .067, .081, -.015], [-.12, .067, .078, -.01], [-.06, .064, .072, 0], [0, .065, .075, .002], [.038, .048, .054, 0], [.057, 0, 0, 0]];
const scaled = (rings, k) => rings.map(([y, w, d, z]) => { const f = k(y); return [y, w * f, d * f, z * f]; });
const between = (y, stops) => { // piecewise-linear from [[y, value], …], highest first
  for (let i = 1; i < stops.length; i++) if (y >= stops[i][0]) return mix(stops[i][1], stops[i - 1][1], Math.min(1, (y - stops[i][0]) / (stops[i - 1][0] - stops[i][0])));
  return stops.at(-1)[1];
};

// ---------- Hands ----------
// A relaxed hand: broad palm, four fingers that curl a little more towards the little finger, and a
// thumb that sits across the front. The palm faces the body; `side` is -1 for left and 1 for right.
function digit(points, r, side) {
  const path = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(-side * x, y, z)));
  const tube = new THREE.TubeGeometry(path, 9, r, 8, false), pos = tube.attributes.position, c = new THREE.Vector3();
  // Taper towards the tip.
  for (let i = 0; i <= 9; i++) { path.getPointAt(i / 9, c); const k = 1.06 - .22 * (i / 9); for (let j = 0; j <= 8; j++) { const n = i * 9 + j; pos.setXYZ(n, mix(c.x, pos.getX(n), k), mix(c.y, pos.getY(n), k), mix(c.z, pos.getZ(n), k)); } }
  const tip = new THREE.SphereGeometry(r * .85, 8, 6).translate(path.points.at(-1).x, path.points.at(-1).y, path.points.at(-1).z);
  return [tube, tip];
}
function handGeometry(side) {
  const palm = sculpt([[-.104, 0, 0], [-.1, .012, .036, .002], [-.086, .0165, .0425, .002], [-.06, .0185, .044, .003], [-.032, .0195, .041, .003], [-.008, .0215, .036, .001], [.014, .0255, .0365], [.034, .0275, .0375], [.052, 0, 0]], 14, .86);
  const parts = [palm];
  [[-.0315, .072, .0092, .034], [-.0105, .088, .0102, .028], [.0115, .094, .0106, .024], [.033, .085, .0103, .02]].forEach(([z, len, r, curl]) => {
    parts.push(...digit([[0, -.084, z], [.001, -.098, z * 1.03], [curl * .22, -.098 - len * .42, z * 1.05], [curl * .62, -.098 - len * .75, z * 1.03], [curl * 1.15, -.098 - len * .98, z]], r, side));
  });
  parts.push(...digit([[.004, -.022, .024], [.011, -.045, .043], [.018, -.074, .054], [.024, -.1, .055], [.028, -.117, .05]], .0118, side));
  return mergeGeometries(parts.map((g) => { g.deleteAttribute('uv1'); return g; }));
}
const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
export const hand = (side) => once('hand' + side, () => handGeometry(side));

// Everything a character needs for a build. Shared by everyone with the same one.
// A skirt or the tail of a robe: fits the waist, clears the hips and thighs, then falls to the hem.
export function skirt(ph, from, to, hem, flat = .84) {
  return once(['skirt', ph.key, from, to, hem].join(), () => {
    const wide = Math.max(ph.hip * 1.05, ph.hx + .108 * ph.thigh), deep = Math.max(ph.seat * 1.1 + ph.glute * .4, .118 * ph.thigh), rings = [];
    const foot = Math.max(hem, wide * (to > .7 ? 1.02 : 1)), at = (y) => { // body width at a height
      if (y > 1.03) return [Math.max(...ph.rings.filter((q) => Math.abs(q[0] + .98 - y) < .035).map((q) => q[1]), ph.waist) * 1.025, Math.max(ph.belly * 1.06 + ph.paunch, .5 * (ph.belly + deep))];
      return null;
    };
    for (let i = 0; i <= 12; i++) {
      const y = to + (from - to) * i / 12, b = at(y), t = Math.max(0, Math.min(1, (.93 - y) / Math.max(.05, .93 - to)));
      const k = Math.max(0, Math.min(1, (1.03 - y) / .16));
      rings.push(b ? [y, b[0], b[1]] : [y, mix(ph.hip * 1.035, mix(wide, foot, t), k), mix(ph.seat * 1.04 + ph.glute * .3, mix(deep, Math.max(deep, foot * flat), t), k)]);
    }
    return hemmed(weave(sculpt(rings, 26), to), to);
  });
}
export function physique(gender, id) {
  const f = buildFor(gender, id), key = f.gender + ':' + f.id;
  return once(key, () => {
    const b = PHYSIQUES[f.gender][f.id], top = Math.min(b.thigh, (b.hip * .95 - b.hx) / .086, b.seat * .97 / .09), woman = f.gender === 'female', rings = torsoRings(b, woman), power = woman ? .96 : .86;
    return {
      key, ...b, woman, rings, power,
      torso: sculpt(rings, 28, power),
      arm: sculpt(scaled(ARM, (y) => between(y, [[.08, b.delt], [-.06, b.delt], [-.12, mix(b.delt, b.bicep, .6)], [-.19, b.bicep], [-.31, mix(b.bicep, b.fore, .75)], [-.4, b.fore]])), 18),
      forearm: sculpt(scaled(FORE, (y) => between(y, [[.05, b.fore], [-.12, b.fore], [-.3, mix(1, b.fore, .45) * (woman ? .93 : 1)]])), 16),
      legTop: sculpt(scaled(THIGH, (y) => between(y, [[.09, top], [0, top], [-.13, b.thigh], [-.3, b.thigh], [-.48, mix(1, b.thigh, .55)], [-.6, mix(1, b.thigh, .5)]])), 18),
      calfs: sculpt(scaled(CALF, (y) => between(y, [[.06, mix(1, b.thigh, .5) * .9], [0, mix(1, b.thigh, .5) * .93], [-.06, mix(b.calf, b.thigh, .3)], [-.19, b.calf], [-.44, mix(1, b.calf, .35) * (woman ? .92 : 1)]])), 18),
    };
  });
}
// The torso's own surface: how far forward (or back) the body is at a point, so buttons, straps and
// necklaces lie on it whatever the build. `y` is measured from the floor, like clothes.js.
export function torsoZ(ph, x, y, back = false) {
  const h = Math.min(.65, Math.max(.001, y - .98)), R = ph.rings;
  let i = 2; while (i < R.length - 2 && h > R[i][0]) i++;
  const a = R[i - 1], c = R[i], t = Math.min(1, Math.max(0, (h - a[0]) / (c[0] - a[0] || 1)));
  const w = mix(a[1], c[1], t), d = mix(a[2], c[2], t), z = mix(a[3] || 0, c[3] || 0, t);
  const sin = Math.min(.985, Math.abs(x) / w) ** (1 / ph.power), depth = d * Math.sqrt(1 - sin * sin) ** ph.power;
  return back ? z - depth : z + depth;
}
// A backpack strap: up the chest, over the shoulder and down to the bag.
export function strap(ph, x, width, low = 1.3, lift = .009) {
  return once(['strap', ph.key, x, width, low, lift].join(), () => {
    const n = 18, m = 4, pos = [], idx = [];
    const wide = (y) => { const h = y - .98, R = ph.rings; let i = 2; while (i < R.length - 2 && h > R[i][0]) i++; const a = R[i - 1], c = R[i]; return mix(a[1], c[1], Math.min(1, Math.max(0, (h - a[0]) / (c[0] - a[0] || 1)))); };
    const crest = (x) => { let y = 1.63; while (y > 1.4 && wide(y) * .96 < Math.abs(x)) y -= .002; return y; };
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const u = i / n * 2, back = u > 1, o = (j / m - .5) * width, X = x + o, top = crest(X), k = Math.sin((back ? 2 - u : u) * Math.PI / 2), y = low + (top - low) * k, bulge = lift * (1 - (2 * j / m - 1) ** 2 * .6);
      const zf = torsoZ(ph, X, y), zb = torsoZ(ph, X, y, true), mid = Math.max(0, 1 - Math.abs(u - 1) * 4);
      pos.push(X, y + bulge * (.4 + mid), mix(back ? zb - bulge : zf + bulge, (zf + zb) / 2, u === 1 ? 1 : 0));
      const q = i * (m + 1) + j; if (i && j) idx.push(q - m - 2, q - m - 1, q, q - m - 2, q, q - 1);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getZ(2 * (m + 1) + 2) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); g.computeVertexNormals(); }
    return g;
  });
}
const hemmed = (g, to) => { g.userData.hem = to; return g; };
// The same skirt when its wearer sits: over the lap, round the knees and down to the hem.
export function lap(ph, hem) {
  return once(['lap', ph.key, hem].join(), () => {
    const wide = ph.hx + .112 * ph.thigh + .014, deep = .118 * ph.thigh + .014, knee = .5, long = hem < .45;
    const over = sculpt([[-.1, 0, 0], [-.1, Math.max(wide, ph.hip * 1.03), deep * 1.02], [.06, Math.max(wide, ph.hip * 1.03), deep * 1.02], [.26, wide, deep * .96], [knee, wide * .97, deep * .82], [knee + .07, wide * .92, deep * .7], [knee + .1, wide * .8, deep * .45], [knee + .105, 0, 0]], 26, .8);
    over.rotateX(Math.PI / 2).translate(0, 1, 0);
    const parts = [over];
    if (long) parts.push(sculpt([[Math.max(.56, .5 + hem), wide * 1.02, .125, knee + .01], [.74, wide * .98, .118, knee], [.92, wide * .95, .108, knee], [1 + deep * .55, wide * .86, .09, knee], [1 + deep * .6, 0, 0, knee]], 26, .8));
    return weave(mergeGeometries(parts), .5);
  });
}
// Prints keep the same size on a long gown as on a shirt.
function weave(g, low) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) - low) / .66); return g; }
// Half-width, half-depth and centre of the torso at a height.
export function girth(ph, y) {
  const h = Math.min(.657, Math.max(.001, y - .98)), R = ph.rings; let i = 2; while (i < R.length - 2 && h > R[i][0]) i++;
  const a = R[i - 1], c = R[i], t = Math.min(1, Math.max(0, (h - a[0]) / (c[0] - a[0] || 1)));
  return [mix(a[1], c[1], t), mix(a[2], c[2], t), mix(a[3] || 0, c[3] || 0, t)];
}
// Cloth right round the torso between two heights, `lift` clear of the body. `puff` adds quilted rolls.
export function shell(ph, y0, y1, lift = .005, puff = 0) {
  return once(['shell', ph.key, y0, y1, lift, puff].join(), () => {
    const n = puff ? 30 : 12, rings = [];
    for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n, [w, d, z] = girth(ph, y), k = lift + puff * Math.abs(Math.sin(i / 5 * Math.PI)); rings.push([y, w + k, d + k, z]); }
    return sculpt(rings, 28, ph.power);
  });
}
// A full skirt that swings out from the hips (or waist) to `r` at the hem.
export function flared(ph, from, to, r, curve = 1, pleats = 0) {
  return once(['flared', ph.key, from, to, r, curve, pleats].join(), () => {
    const wide = Math.max(ph.hip * 1.06, ph.hx + .112 * ph.thigh), deep = Math.max(ph.seat * 1.12 + ph.glute * .4, .122 * ph.thigh), rings = [];
    for (let i = 0; i <= 16; i++) {
      const y = to + (from - to) * i / 16, t = Math.min(1, Math.max(0, (.96 - y) / (.96 - to)) ** curve);
      if (y > .96) { const [w, d, z] = girth(ph, y), k = Math.max(0, (1.08 - y) / .12); rings.push([y, mix(w + .012, Math.max(w + .012, wide), Math.min(1, k)), mix(d + .012, Math.max(d + .012, deep), Math.min(1, k)), z]); }
      else rings.push([y, mix(wide, Math.max(wide, r), t), mix(deep, Math.max(deep, r * .9), t)]);
    }
    const g = hemmed(weave(sculpt(rings, pleats ? pleats * 2 : 32), to), to);
    if (pleats) { // every other seam sits in, more towards the hem
      const p = g.attributes.position, seg = pleats * 2 + 1;
      for (let i = 0; i < p.count; i++) if (i % seg % 2) { const t = 1 - Math.floor(i / seg) / 16, f = 1 - .1 * Math.sqrt(t); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); }
      const flat = g.toNonIndexed(); flat.computeVertexNormals(); return hemmed(flat, to);
    }
    return g;
  });
}
// A strip of cloth lying on the torso along a path of [x, y] points.
export function strip(ph, points, width, lift = .006, back = false) {
  return once(['strip', ph.key, points, width, lift, back].join(), () => {
    const path = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0))), n = 14, m = width > .1 ? 8 : 2, pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const c = path.getPointAt(i / n), T = path.getTangentAt(i / n);
      for (let j = 0; j <= m; j++) {
        const o = (j / m - .5) * width, x = c.x - T.y * o, y = c.y + T.x * o, k = pos.length / 3;
        pos.push(x, y, torsoZ(ph, x, y, back) + (back ? -lift : lift)); uv.push(back ? 1 - j / m : j / m, 1 - i / n);
        if (i && j) idx.push(k - m - 2, k - m - 1, k, k - m - 2, k, k - 1);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    // Face outwards whichever way the path was drawn.
    if (g.attributes.normal.getZ(Math.floor(pos.length / 6)) * (back ? -1 : 1) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); g.computeVertexNormals(); }
    return g;
  });
}
