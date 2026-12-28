// Hijabs. Two pieces of cloth, as they are worn: a hood that moves with the head and frames the face,
// and a drape that leaves the jaw, covers the neck and falls over the shoulders and chest of this
// person's own build. Colour, pins and which one is worn are chosen in wardrobe.js.
import * as THREE from 'three';
import { girth, torsoZ } from './figure.js';

const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;

// A sheet of points, `wrap` when its last column joins its first.
function sheet(rows, cols, at, wrap = true) {
  const pos = [], idx = [], n = wrap ? cols : cols + 1;
  for (let i = 0; i <= rows; i++) for (let j = 0; j < n; j++) pos.push(...at(i / rows, j / cols));
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ---------- Round the face (measured from the middle of the head) ----------
// The edge of the cloth: across the top of the forehead, down past the cheeks and under the chin.
const edge = (a, k = 1) => {
  const c = Math.cos(a), s = Math.sin(a);
  return [.139 * k * s * (1 - .1 * Math.max(0, -c)), c > 0 ? -.012 + .142 * k * c : -.012 + .182 * k * c, c > 0 ? .086 + .058 * c ** 1.3 : .086 + .012 * c];
};
export const hood = (style) => once('hood' + style, () => {
  const smooth = style === 'pullon' || style === 'khimar';
  return sheet(20, 48, (t, u) => {
    const a = u * TAU, s = Math.sin(a), c = Math.cos(a), E = edge(a), from = 1.02;
    const b = mix(from, Math.PI, t), r = Math.sin(b);
    // Fuller at the back, where the hair is gathered.
    const shell = [.193 * r * s, .002 + (c > 0 ? .236 : .212) * r * c, -.022 + (b > Math.PI / 2 ? .2 : .202) * Math.cos(b)];
    // Layers of the wrap run round the face and gather towards one side.
    const pleat = smooth ? 0 : .0042 * Math.sin(TAU * (t * 6.5 + .55 * Math.sin(a - .5))) * ease(t * 6) * ease((.72 - t) * 3);
    const k = ease(t * 4.2 + .02), n = [r * s, r * c, Math.cos(b)];
    const p = [0, 1, 2].map((i) => mix(E[i], shell[i], k) + n[i] * pleat);
    // Always clear of the forehead and crown, whatever the shape of the face.
    if (p[1] > .05) { const e = (Math.abs(p[0] / .172) ** 2.3 + (p[1] / .227) ** 2.3 + Math.abs(p[2] / .188) ** 2.3) ** (1 / 2.3); if (e < 1) return p.map((q) => q * mix(1, 1 / e, ease(t * 13))); }
    return p;
  });
});
// The turned edge that sits against the face.
export const hem = () => once('hem', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => new THREE.Vector3(...edge(i / 40 * TAU))), true), 80, .0062, 6, true));
// The under-cap showing along the hairline.
export const underCap = () => once('undercap', () => sheet(3, 24, (t, u) => {
  const a = (u - .5) * 2.5, E = edge(a), side = 1 - ease((Math.abs(a) - .7) / .55), k = 1 - .1 * t * side;
  return [E[0] * k, -.012 + (E[1] + .012) * k, E[2] + .012 * t * side - .001];
}, false));

// ---------- Over the shoulders (measured from the feet) ----------
const CUT = {
  wrapped: { front: 1.3, side: 1.41, back: 1.36, ease: .018 },
  drape: { front: 1.33, side: 1.42, back: 1.36, ease: .018 },
  pullon: { front: 1.2, side: 1.3, back: 1.24, ease: .026 },
  khimar: { front: 1.05, side: 1.2, back: 1.1, ease: .036 },
};
// Smooth line through a few points.
const through = (P, t) => {
  const f = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), u = f - i, at = (k) => P[Math.max(0, Math.min(P.length - 1, k))];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3));
};
const clothAt = (F, style, headScale, lift) => {
  const C = lift < .044 ? CUT[style] : { ...CUT[style], side: Math.max(1.41, CUT[style].side) }, s = headScale, off = .02 + lift, full = style === 'pullon' || style === 'khimar', long = style === 'khimar';
  const arm = F.sx + .078 * F.delt * .94;               // outside of the shoulder
  const body = (y, more = 0) => { const [w, d, z] = girth(F, y); return [w + off + more, z + d + off + more, z - d - off - more]; };
  // Rings from the jaw to the hem: [height at the front, side and back, half-width, front, back].
  const mid = (k) => [mix(1.47, C.front, k), mix(1.52, C.side, k), mix(1.48, C.back, k)];
  const ring = (y, w, zf, zb) => [...y, w, zf, zb];
  const J = [1.81 - .181 * s, 1.81 - .02 * s, 1.81 - .07 * s];
  const chest = (k) => { const y = mid(k), f = body(y[0]), b = body(y[2]), bust = Math.max(f[1], body(1.42)[1] - .004); return ring(y, arm + .014 + C.ease * k * 1.2, k ? bust + C.ease * k * .6 : f[1], b[2] - C.ease * k * .6); };
  const R = [
    ring(J, .192 * s, .01 + .07 * s, .01 - .212 * s),
    ring([1.63, 1.685, 1.672], .164, .01 + .108 * s, -.16),
    ring([1.565, 1.6, 1.58], Math.max(.2, F.shoulder + .014), Math.max(body(1.565)[1] + .004, .105), body(1.58)[2] - .012),
    chest(0), chest(.5), chest(1),
  ];
  return (v, u) => {
    const f = u * TAU, sn = Math.sin(f), cs = Math.cos(f), q = through(R, v);
    const side = sn * sn, y0 = cs >= 0 ? q[0] : q[2];
    let y = mix(y0, q[1], side ** (v < .2 ? 1.25 : 1)), x = q[3] * Math.sign(sn) * Math.abs(sn) ** .9, z = (cs >= 0 ? q[4] : -q[5]) * Math.sign(cs) * Math.abs(cs) ** .9;
    if (cs < 0) z = -Math.abs(z);
    // Never inside the chest, the back or the tops of the arms.
    if (y < 1.645) { const [w, d, c] = girth(F, y), e = Math.hypot(x / (w + off), (z - c) / (d + off)); if (e < 1 && e > .01) { x /= e; z = c + (z - c) / e; } }
    const ax = Math.sign(x || 1) * F.sx, need = .084 * F.delt + .012 + lift * .5, dx = x - ax, dy = y > 1.5 ? y - 1.5 : 0, dist = Math.hypot(dx, dy, z);
    if (Math.abs(x) > F.sx * .8 && dist < need) { const m = need / Math.max(.02, dist); x = ax + dx * m; z *= m; if (dy) y = 1.5 + dy * m; }
    // Folds.
    const out = Math.hypot(x, z) || 1, front = ease((cs + .25) / .8);
    let fold = 0;
    if (!full) {
      // Swags from one side of the jaw to the other, lowest in the middle.
      const w = v * 5.2 + .95 * (1 - cs) + .28 * sn, wave = Math.sin(TAU * w);
      fold = .0085 * (wave + .28 * Math.sin(TAU * 2 * w + .8)) * front * (1 - .75 * side ** 3) * ease(v * 7) * ease((1.04 - v) * 5);
      fold += .006 * Math.sin(f * 9 + 1) * (1 - front) * ease((v - .25) * 2);
    } else {
      fold = (long ? .0125 : .009) * (Math.sin(f * 11 + .6 * Math.sin(f * 2)) + .4 * Math.sin(f * 17 + 2)) * ease((v - .3) * 1.7);
      fold += .004 * Math.sin(TAU * (v * 6 + .7 * (1 - cs))) * front * ease(v * 6) * ease((.42 - v) * 6);
    }
    return [x + x / out * fold, y + (full ? 0 : fold * .35), z + z / out * fold];
  };
};
export const drapeOver = (F, style, headScale, lift = 0) => once(['drape', F.key, style, headScale.toFixed(3), lift].join(),
  () => sheet(style === 'khimar' ? 30 : 24, 64, clothAt(F, style, headScale, lift)));
// The long end of a scarf: it lies on the drape from the side of the neck, then hangs down the front.
export const scarfEnd = (F, headScale, lift = 0) => once(['end', F.key, headScale.toFixed(3), lift].join(), () => {
  const on = clothAt(F, 'drape', headScale, lift), leaves = .62;
  return sheet(32, 18, (v, u) => {
    const k = u * 2 - 1, d = ease(v * 1.6), wave = Math.cos(k * Math.PI * 2.3 + v * 1.2) * mix(.004, .009, d) + .011 * (1 - k ** 6);
    const p = on(mix(.13, .97, Math.min(1, v / leaves)), .07 + .012 * d + k * mix(.026, .05, d)), out = Math.hypot(p[0], p[2]);
    const fall = Math.max(0, (v - leaves) / (1 - leaves));
    return [p[0] * (1 + wave / out) - .02 * fall, p[1] - (.23 - .035 * k) * fall, p[2] * (1 + wave / out) - .025 * fall];
  }, false);
});
export const VEIL_LIFT = (a) => (a.full && a.full !== 'none' ? ({ agbada: .045, babbanriga: .055, boubou: .055, farasha: .055, jilbab: .045 })[a.full] || .004 : a.top === 'puffer' ? .042 : ['hoodie', 'jacket'].includes(a.top) ? .014 : .003);
