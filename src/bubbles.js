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
export function place({ at, say, pills, W, H, long, top = 64, foot = 16, edge = 8, gap = 8 }) {
  const cl = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v)), x = cl(at.x, 34, W - 34), tall = cl(at.bottom - at.top, 40, H * .36), spots = [], rows = [];
  // Every bubble in the two columns is as wide as the widest, so the edges line up.
  const w = Math.max(0, ...pills.map((p) => p.w)), hole = cl(tall * .22, 22, 52), sides = !long && pills.length > 1 && w * 2 + edge * 2 + gap <= W;
  if (sides) for (let i = 0; i < pills.length; i += 2) rows.push(Math.max(pills[i].h, pills[i + 1]?.h || 0)); else for (const p of pills) rows.push(p.h);
  const total = rows.reduce((a, h) => a + h + gap, -gap), room = H - foot;
  // The speech goes over the head, and gives way when there is no space above.
  const sayY = cl(at.top - 11 - say.h, top, room - total - gap - say.h), under = sayY + say.h + gap, feet = at.top + tall + 6;
  // One column on each side of the person when both fit, or a small block right below them.
  const chest = Math.max(under, at.top + tall * .2), beside = sides && x - hole - w >= edge && x + hole + w <= W - edge && chest + total <= room, half = beside ? hole : gap / 2, mid = beside ? x : cl(x, edge + w + half, W - edge - w - half);
  let y = beside ? chest : cl(feet, under, Math.max(under, room - total));
  for (let i = 0, r = 0; i < pills.length; r++) {
    if (sides) {
      const alone = i === pills.length - 1, last = alone && (!beside || y >= feet);
      spots.push({ x: last ? mid - w / 2 : mid - half - w, y }); if (!alone) spots.push({ x: mid + half, y }); i += 2;
    } else { spots.push({ x: cl(x - pills[i].w / 2, edge, W - edge - pills[i].w), y }); i += 1; }
    y += rows[r] + gap;
  }
  const sx = cl(x - say.w / 2, edge, W - edge - say.w); return { say: { x: sx, y: sayY, tail: cl(x - sx, 18, say.w - 18) }, spots, sides, beside, w: sides ? w : 0 };
}

// ---------- On the screen ----------
// `el` holds .bub-say and .bub-ring; `where()` is the person now, or null once they are gone.
export function follow(el, where, { long }) {
  const say = el.querySelector('.bub-say'), pills = [...el.querySelectorAll('.bub-ring button')]; let last = '', at = where(), raf = 0;
  const box = (n) => ({ w: n.offsetWidth, h: n.offsetHeight }), sizes = pills.map((n) => ({ w: n.offsetWidth + 1, h: n.offsetHeight }));
  function put() {
    const now = where(); if (now) at = now; if (!at) return;
    const W = innerWidth, H = innerHeight, key = [Math.round(at.x), Math.round(at.top), Math.round(at.bottom), W, H].join();
    if (key === last) return; last = key;
    const p = place({ at, say: box(say), pills: sizes, W, H, long });
    say.style.transform = `translate(${p.say.x}px, ${p.say.y}px)`; say.style.setProperty('--tail', p.say.tail + 'px');
    p.spots.forEach((s, i) => { pills[i].style.left = s.x + 'px'; pills[i].style.top = s.y + 'px'; pills[i].style.width = p.w ? p.w + 'px' : ''; });
  }
  const run = () => { if (!el.isConnected) return; put(); raf = requestAnimationFrame(run); };
  put(); run(); return () => cancelAnimationFrame(raf);
}
