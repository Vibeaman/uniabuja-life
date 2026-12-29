// Tap somebody and what you can do floats around them: what they say over their head, your choices as little
// bubbles on both sides, and a white line round the person you picked.
import * as THREE from 'three';

// ---------- The white line ----------
// People: every part of the body once more, a little bigger, inside out.
export function outline(body, colour = '#ffffff', size = .028) {
  const mat = new THREE.MeshBasicMaterial({ color: colour, side: THREE.BackSide, toneMapped: false, fog: false });
  mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${size.toFixed(3)};`); };
  const parts = [], made = [];
  body.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && o.visible && o.geometry?.attributes.normal && !(o.material?.transparent && o.material.opacity < .5)) parts.push(o); });
  for (const o of parts) { const m = new THREE.Mesh(o.geometry, mat); m.raycast = () => {}; m.userData.outline = true; m.frustumCulled = o.frustumCulled; o.add(m); made.push([o, m]); }
  return () => { for (const [o, m] of made) o.remove(m); mat.dispose(); };
}
// Things: one clean line round the whole shape, however many parts it has. The shape is stamped first (you do
// not see it), then a slightly bigger one is drawn only where there is no stamp. Needs a stencil buffer.
// Furniture is made of blocks round their own middle, so growing from there keeps the corners.
export function silhouette(shape, colour = '#ffffff', size = .05) {
  const base = { side: THREE.DoubleSide, toneMapped: false, fog: false, depthTest: false, depthWrite: false, stencilWrite: true, stencilRef: 1 };
  const stamp = new THREE.MeshBasicMaterial({ ...base, colorWrite: false, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }), line = new THREE.MeshBasicMaterial({ ...base, color: colour, stencilFunc: THREE.NotEqualStencilFunc });
  line.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + clamp(position * 60., -1., 1.) * ${size.toFixed(3)};`); };
  const parts = []; shape.traverse((o) => { if (o.isMesh) parts.push(o); });
  for (const o of parts) { o.material = stamp; o.renderOrder = 50; o.castShadow = o.receiveShadow = false; const m = new THREE.Mesh(o.geometry, line); m.renderOrder = 51; m.raycast = o.raycast = () => {}; o.add(m); }
  return () => { stamp.dispose(); line.dispose(); };
}

// ---------- Where everything goes ----------
// `at` is the person on the screen { x, top, bottom }; `say` the size of the speech bubble; `pills` their sizes.
// Two columns with a gap for the person when they fit; one stack under them when the words are long.
export const PAGE = { sides: 6, stack: 5 };
export const isLong = (labels, most = 27) => labels.some((t) => t.length > most);
export function place({ at, say, pills, W, H, long, top = 64, foot = 16, edge = 8, gap = 10 }) {
  const cl = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v)), x = cl(at.x, 40, W - 40), tall = cl(at.bottom - at.top, 50, H * .36), spots = [], rows = [];
  const wide = Math.max(0, ...pills.map((p) => p.w)), hole = cl(tall * .26, 26, 58), sides = !long && pills.length > 1 && wide * 2 + edge * 2 + 14 <= W;
  if (sides) for (let i = 0; i < pills.length; i += 2) rows.push(Math.max(pills[i].h, pills[i + 1]?.h || 0)); else for (const p of pills) rows.push(p.h);
  const total = rows.reduce((a, h) => a + h + gap, -gap), room = H - foot;
  // The speech goes over the head, and gives way when there is no space above.
  const sayY = cl(at.top - 14 - say.h, top, room - total - gap - say.h), under = sayY + say.h + gap, feet = at.top + tall + 8;
  const mid = cl(x, edge + wide + 7, W - edge - wide - 7), flank = (i) => { const L = pills[i], R = pills[i + 1]; return !!R && x - hole - L.w >= edge && x + hole + R.w <= W - edge; };
  // Beside the person where a pair fits on both sides of them; the rest of the ring closes below their feet.
  const lay = (y, around) => {
    const out = [], half = (rows.length - 1) / 2; let beside = 0;
    for (let i = 0, r = 0; i < pills.length; i += 2, r++) {
      const L = pills[i], R = pills[i + 1], by = around && y < feet && flank(i); if (around && y < feet && !by) y = feet;
      if (!R) { out.push({ x: cl(x - L.w / 2, edge, W - edge - L.w), y }); y += rows[r] + gap; break; }
      // The middle of the ring is the widest part, like bubbles round a circle.
      const bow = Math.max(0, half + .5 - Math.abs(r - half)) * 9, wing = by || flank(i) && y < feet + 60 ? hole * (by ? 1 : .6) : 7, c = by || x - 7 - bow - L.w >= edge && x + 7 + bow + R.w <= W - edge ? x : mid;
      out.push({ x: cl(c - wing - bow - L.w, edge, W), y: y + (rows[r] - L.h) / 2 }, { x: cl(c + wing + bow, edge, W - edge - R.w), y: y + (rows[r] - R.h) / 2 }); y += rows[r] + gap; beside += by;
    }
    return { out, end: y - gap, beside };
  };
  let beside = 0;
  if (sides) {
    let L = lay(Math.max(under, at.top + tall * .12), true); if (L.end > room) L = lay(under, true); if (L.end > room) L = lay(Math.max(under, Math.min(feet, room - total)), false);
    spots.push(...L.out); beside = L.beside;
  } else { let y = cl(feet, under, Math.max(under, room - total)); for (const [i, p] of pills.entries()) { spots.push({ x: cl(x - p.w / 2, edge, W - edge - p.w), y }); y += rows[i] + gap; } }
  const sx = cl(x - say.w / 2, edge, W - edge - say.w); return { say: { x: sx, y: sayY, tail: cl(x - sx, 24, say.w - 24) }, spots, sides, beside };
}

// ---------- On the screen ----------
// `el` holds .bub-say and .bub-ring; `where()` is the person now, or null once they are gone.
export function follow(el, where, { long }) {
  const say = el.querySelector('.bub-say'), pills = [...el.querySelectorAll('.bub-ring button')]; let last = '', at = where(), raf = 0;
  const box = (n) => ({ w: n.offsetWidth, h: n.offsetHeight });
  function put() {
    const now = where(); if (now) at = now; if (!at) return;
    const W = innerWidth, H = innerHeight, key = [Math.round(at.x), Math.round(at.top), Math.round(at.bottom), W, H].join();
    if (key === last) return; last = key;
    const p = place({ at, say: box(say), pills: pills.map(box), W, H, long });
    say.style.transform = `translate(${p.say.x}px, ${p.say.y}px)`; say.style.setProperty('--tail', p.say.tail + 'px');
    p.spots.forEach((s, i) => { pills[i].style.left = s.x + 'px'; pills[i].style.top = s.y + 'px'; });
  }
  const run = () => { if (!el.isConnected) return; put(); raf = requestAnimationFrame(run); };
  put(); run(); return () => cancelAnimationFrame(raf);
}
