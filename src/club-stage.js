// What makes a club a club: the floor that lights up, the moving beams, the big screen, the bottle and
// Dorime parades, money in the air, and the buildings seen from the street.
// Colours fade from one to the next and nothing flashes faster than twice a second.
import * as THREE from 'three';
import { animateWalk } from './character.js';
import { CLUBS, DORIME, SHOUTS, clubOpen } from './clubs.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const glowText = (g, text, x, y, colour, blur = 26) => { g.shadowColor = colour; g.shadowBlur = blur; g.fillStyle = colour; g.fillText(text, x, y); g.shadowBlur = blur / 3; g.fillStyle = '#fff'; g.fillText(text, x, y); g.shadowBlur = 0; };
const fit = (g, text, px, wide, weight = 900) => { g.font = `${weight} ${px}px system-ui, sans-serif`; const w = g.measureText(text).width; if (w > wide) g.font = `${weight} ${Math.floor(px * wide / w)}px system-ui, sans-serif`; };
function canvasPlane(own, w, h, pw, ph) {
  const c = document.createElement('canvas'); c.width = pw; c.height = ph;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; own.texs.push(t);
  const m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), geo = new THREE.PlaneGeometry(w, h); own.mats.push(m); own.geos.push(geo);
  return { mesh: new THREE.Mesh(geo, m), g: c.getContext('2d'), c, t, m };
}
const beamMat = (own, colour, opacity) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { colour: { value: new THREE.Color(colour) }, power: { value: opacity } },
  vertexShader: 'varying float k; void main(){ k = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 colour; uniform float power; varying float k; void main(){ gl_FragColor = vec4(colour * power * k * k, 1.0); }' }); own.mats.push(m); return m; };

// How people dress for the night.
const HER = [{ full: 'jumpsuit', fullColor: 'mustard' }, { full: 'gown', fullColor: 'red' }, { full: 'mermaid', fullColor: 'purple' }, { full: 'jumpsuit', fullColor: 'white' }];
const HIM = [{ full: 'none', top: 'shirt', topColor: 'white', bottom: 'jeans', bottomColor: 'black' }, { full: 'suit', fullColor: 'maroon' }, { full: 'none', top: 'polo', topColor: 'mustard', bottom: 'jeans', bottomColor: 'denim' }, { full: 'senator', fullColor: 'white' }];
export const PARADE = [{ gender: 'male', full: 'agbada', fullColor: 'mustard' }, { gender: 'female', full: 'jumpsuit', fullColor: 'mustard' }, { gender: 'male', full: 'agbada', fullColor: 'white' }, { gender: 'female', full: 'ballgown', fullColor: 'mustard' }, { gender: 'male', full: 'agbada', fullColor: 'mustard' }, { gender: 'female', full: 'ballgown', fullColor: 'white' }, { gender: 'male', full: 'agbada', fullColor: 'white' }];
const PLAIN = { pattern: 'plain', hat: 'none', bag: 'none' };
export function partyLook(role, gender, i) {
  if (role === 'bouncer') return { ...PLAIN, gender: 'male', full: 'suit', fullColor: 'black', hair: 'short', height: 'towering' };
  if (role === 'dj') return { ...PLAIN, full: 'none', top: 'shirt', topColor: 'mustard', bottom: 'jeans', hat: 'cap' };
  if (role === 'hostess') return { ...PLAIN, gender: 'female', full: 'gown', fullColor: 'mustard' };
  if (role === 'bartender') return { ...PLAIN, full: 'none', top: 'shirt', topColor: 'white', bottom: 'trousers', bottomColor: 'black' };
  return { ...PLAIN, ...(gender === 'female' ? HER : HIM)[i % 4] };
}

export function createClub(scene, plan, { own, scale, makePerson, nav, name = 'Guest', reduce = calm() }) {
  const C = CLUBS[plan.club], N = C.neon.map((c) => new THREE.Color(c)), root = new THREE.Group(); scene.add(root);
  const basic = (color, extra = {}) => { const m = new THREE.MeshBasicMaterial({ color, toneMapped: false, ...extra }); own.mats.push(m); return m; };
  const put = (geo, m, x, y, z, to = root) => { own.geos.push(geo); const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); to.add(o); return o; };
  // ---- the dance floor: one draw for every tile ----
  const cols = 10, rows = 13, tileGeo = new THREE.BoxGeometry(.95, .02, .95), tileMat = basic('#ffffff'), tiles = new THREE.InstancedMesh(tileGeo, tileMat, cols * rows), M = new THREE.Matrix4(), K = new THREE.Color(); own.geos.push(tileGeo);
  for (let i = 0; i < cols * rows; i++) { tiles.setMatrixAt(i, M.makeTranslation(-4.5 + i % cols, .048, -6.5 + Math.floor(i / cols))); tiles.setColorAt(i, K.set('#000')); } root.add(tiles);
  // ---- neon along the walls, the bar and the stage ----
  const strips = N.map((c) => basic(c)), strip = (w, d, x, y, z, n) => put(new THREE.BoxGeometry(w, .07, d), strips[n], x, y, z);
  strip(25.6, .05, 0, 2.45, -9.88, 0); strip(.05, 19.6, -12.88, 2.45, 0, 2); strip(.05, 19.6, 12.88, 2.45, 0, 0); strip(10.6, .05, -7.6, 2.2, 5.88, 1); strip(10.6, .05, 7.6, 2.2, 5.88, 1);
  strip(.05, 6.9, -10.17, .95, -3, 0); strip(.05, 6.9, -10.17, .18, -3, 0); strip(10, .06, 0, .1, -7.02, 1); strip(.06, 8, 4.9, .96, -5.9, 1); strip(8, .06, 9, .96, .1, 1);
  // ---- beams from a rig over the floor ----
  const steel = basic('#1f2430'); for (const z of [-5, 1.5]) put(new THREE.BoxGeometry(10.4, .07, .07), steel, 0, 6.3, z);
  const cone = new THREE.ConeGeometry(1.0, 6.6, 18, 1, true).translate(0, -3.3, 0); own.geos.push(cone);
  const beams = [-4.2, -1.4, 1.4, 4.2].flatMap((x, i) => [-5, 1.5].map((z, j) => { const m = beamMat(own, C.neon[(i + j) % 3], .34), o = new THREE.Mesh(cone, m); o.position.set(x, 6.3, z); o.renderOrder = 5; root.add(o); return { o, m, i: i * 2 + j }; }));
  const ball = put(new THREE.IcosahedronGeometry(.42, 2), new THREE.MeshStandardMaterial({ color: '#dfe6ee', metalness: .9, roughness: .15, flatShading: true, emissive: '#8892a6', emissiveIntensity: .5 }), 0, 5.2, -1.6); own.mats.push(ball.material);
  const lights = N.map((c) => { const L = new THREE.PointLight(c, 20, 13, 1.25); L.position.y = 3; root.add(L); return L; }), vip = new THREE.PointLight('#ffcf87', 9, 9, 1.2); vip.position.set(9.4, 2.4, -5); root.add(vip);
  // ---- the screen behind the DJ ----
  const S = canvasPlane(own, 8.4, 3.15, 640, 240); S.mesh.position.set(0, 2.55, -9.84); root.add(S.mesh);
  const board = new Map(); let banner = null, song = 0, drawn = -1, hype = 0;
  const TITLES = ['Midnight in Gwags', 'Airport Road', 'Carryover Riddim', 'Soft Life Anthem', 'Harmattan Breeze'];
  function drawScreen(t) {
    const { g, c } = S, W = c.width, H = c.height, bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#07040f'); bg.addColorStop(1, '#1a0b2e'); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (banner && t < banner.until) {
      g.fillStyle = banner.gold ? 'rgba(250,204,21,.16)' : 'rgba(255,255,255,.06)'; g.fillRect(0, 0, W, H);
      fit(g, banner.top, 40, W - 60, 800); g.fillStyle = '#fde68a'; g.fillText(banner.top, W / 2, 48);
      fit(g, banner.name, 92, W - 60); glowText(g, banner.name, W / 2, 122, banner.gold ? '#facc15' : C.neon[0]);
      fit(g, banner.text, 34, W - 50, 700); g.fillStyle = '#fff'; g.fillText(banner.text, W / 2, 198);
    } else {
      for (let i = 0; i < 32; i++) { const h = 14 + 62 * Math.abs(Math.sin(t * (2.1 + (i % 5) * .5) + i * 1.7)) * (.5 + .5 * Math.sin(i / 32 * Math.PI)); g.fillStyle = C.neon[Math.floor(i / 11) % 3]; g.fillRect(8 + i * 19.6, H - h, 14, h); }
      const big = [...board].sort((a, b) => b[1] - a[1]).slice(0, 3);
      if (big.length && Math.floor(t / 9) % 2) { g.font = '800 26px system-ui, sans-serif'; g.fillStyle = '#fde68a'; g.fillText('BIG SPENDERS TONIGHT', W / 2, 30); big.forEach(([who, n], i) => { fit(g, `${i + 1}. ${who}  ₦${n.toLocaleString('en-NG')}`, 32, W - 60, 800); g.fillStyle = '#fff'; g.fillText(`${i + 1}. ${who}  ₦${n.toLocaleString('en-NG')}`, W / 2, 72 + i * 38); }); }
      else { fit(g, C.sign, 96, W - 80); glowText(g, C.sign, W / 2, 84, C.neon[0]); g.font = '700 26px system-ui, sans-serif'; g.fillStyle = '#fff'; g.fillText(`Now playing: ${TITLES[song % TITLES.length]}`, W / 2, 152); }
    }
    S.t.needsUpdate = true;
  }
  // ---- money and confetti ----
  const MOST = 180, noteGeo = new THREE.PlaneGeometry(.17, .085), noteMat = basic('#ffffff', { side: THREE.DoubleSide }), notes = new THREE.InstancedMesh(noteGeo, noteMat, MOST), bits = [], Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1); own.geos.push(noteGeo);
  notes.count = 0; notes.frustumCulled = false; for (let i = 0; i < MOST; i++) notes.setColorAt(i, K.set('#ffffff')); root.add(notes);
  const NAIRA = ['#5fae7a', '#7fb7c9', '#c79a63'];
  function toss(x, z, n, confetti = false, y = 1.5) {
    for (let i = 0; i < n; i++) { if (bits.length >= MOST) bits.shift(); const a = Math.random() * Math.PI * 2, r = Math.random() * 1.5; bits.push({ x, y, z, vx: Math.cos(a) * r, vy: 2.2 + Math.random() * 2.2, vz: Math.sin(a) * r, s: Math.random() * 6, life: 7, c: confetti ? C.neon[i % 3] : NAIRA[i % 3], wait: Math.random() * (confetti ? .3 : 2.6) }); }
  }
  function dropNotes(dt) {
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; if (b.wait > 0) { b.wait -= dt; continue; } b.life -= dt; if (b.life <= 0) { bits.splice(i, 1); continue; }
      if (b.y > .075) { b.vy = Math.max(-.9, b.vy - 7 * dt); b.y = Math.max(.075, b.y + b.vy * dt); b.x += b.vx * dt; b.z += b.vz * dt; b.s += dt * 5; } }
    let n = 0; for (const b of bits) if (b.wait <= 0) { const flat = b.y <= .076; Q.setFromEuler(E.set(flat ? Math.PI / 2 : b.s, flat ? 0 : b.s * .7, flat ? b.s : 0)); M.compose(P.set(b.x, b.y, b.z), Q, ONE); notes.setMatrixAt(n, M); notes.setColorAt(n++, K.set(b.c)); }
    if (n || notes.count) { notes.count = n; notes.instanceMatrix.needsUpdate = notes.instanceColor.needsUpdate = true; }
  }
  // ---- parades: hostesses with sparklers walk from the bar to the table ----
  const sparkGeo = new THREE.BufferGeometry(); own.geos.push(sparkGeo); { const a = []; for (let i = 0; i < 26; i++) { const u = Math.random() * 6.28, r = Math.random() * .2; a.push(Math.cos(u) * r, Math.random() * .42, Math.sin(u) * r); } sparkGeo.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
  const sparkMat = new THREE.PointsMaterial({ color: '#ffe9a8', size: .07, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }); own.mats.push(sparkMat);
  const bottleMat = new THREE.MeshStandardMaterial({ color: '#14532d', roughness: .2, emissive: '#facc15', emissiveIntensity: .35 }), bottleGeo = new THREE.CylinderGeometry(.045, .055, .3, 10); own.mats.push(bottleMat); own.geos.push(bottleGeo);
  let show = null;
  function endShow() { if (!show) return; for (const w of show.walkers) { root.remove(w.ch); for (const m of Object.values(w.ch.userData.appearanceParts || {})) if (m instanceof THREE.Material) m.dispose(); } show = null; }
  function parade(kind, who, to, t, label, size) {
    endShow(); const from = { x: -8.6, z: 1.2 }, path = nav.path(from, to, true) || []; let len = 0, prev = from; const legs = path.map((p) => { const d = Math.hypot(p.x - prev.x, p.z - prev.z), leg = { a: prev, b: p, d, at: len }; len += d; prev = p; return leg; }).filter((l) => l.d > .01);
    const speed = Math.max(1.5, len / 8), walkers = Array.from({ length: size }, (_, i) => {
      const ch = makePerson({ ...PLAIN, ...(kind === 'dorime' ? PARADE[i % PARADE.length] : PARADE[1]) }, i + 31);
      ch.scale.setScalar(scale); root.add(ch); const b = new THREE.Mesh(bottleGeo, bottleMat), sp = new THREE.Points(sparkGeo, sparkMat); b.position.set(0, 2.32, .18); sp.position.set(0, 2.5, .18); ch.add(b, sp);
      return { ch, sp, i };
    });
    // The board always turns to face you, so the name never reads backwards.
    const sign = canvasPlane(own, 1.9, .62, 384, 126), g = sign.g, face = new THREE.SpriteMaterial({ map: sign.t, toneMapped: false }), board3 = new THREE.Sprite(face); own.mats.push(face); board3.scale.set(2.3, .76, 1); board3.position.set(0, 3.1, .1); g.fillStyle = '#0b0714'; g.fillRect(0, 0, 384, 126); g.strokeStyle = '#facc15'; g.lineWidth = 8; g.strokeRect(6, 6, 372, 114); g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, who, 62, 340); glowText(g, who, 192, 50, '#facc15'); fit(g, label, 28, 340, 700); g.fillStyle = '#fff'; g.fillText(label, 192, 98); sign.t.needsUpdate = true;
    walkers[0].sp.visible = false; walkers[0].ch.children.at(-2).visible = false; walkers[0].ch.add(board3);
    show = { kind, walkers, legs, len, speed, start: t, until: t + (kind === 'dorime' ? 24 : 16), to };
  }
  function runShow(t, dt) {
    if (!show) return; if (t > show.until) return endShow();
    for (const w of show.walkers) {
      const s = (t - show.start) * show.speed - w.i * .95, arms = w.ch.userData.limbs, j = w.ch.userData.joints; w.ch.visible = s > 0;
      const l = show.legs.find((q) => s >= q.at && s < q.at + q.d);
      if (s > 0 && l) { const k = (s - l.at) / l.d; w.ch.position.set(l.a.x + (l.b.x - l.a.x) * k, .04, l.a.z + (l.b.z - l.a.z) * k); w.ch.rotation.y = Math.atan2(l.b.x - l.a.x, l.b.z - l.a.z); animateWalk(w.ch, s * 4.2, .8); }
      else if (s > 0) { const n = show.walkers.length, a = w.i / n * Math.PI * 2 + (t - show.start) * .35, r = 1.25; let x = show.to.x + Math.sin(a) * r, z = show.to.z + Math.cos(a) * r; if (!nav.walkable({ x, z })) { x = w.ch.position.x; z = w.ch.position.z; } const k = Math.min(1, dt * 2.4); w.ch.position.x += (x - w.ch.position.x) * k; w.ch.position.z += (z - w.ch.position.z) * k; w.ch.position.y = .04 + Math.abs(Math.sin(t * 5.5 + w.i)) * .05; w.ch.rotation.y = Math.atan2(show.to.x - w.ch.position.x, show.to.z - w.ch.position.z); animateWalk(w.ch, t * 5.5, .35); }
      arms.armL.rotation.set(-2.95, 0, -.16); arms.armR.rotation.set(-2.95, 0, .16); j.elbowL.rotation.x = j.elbowR.rotation.x = -.2;
      w.sp.rotation.y = t * 7 + w.i; w.sp.scale.y = .8 + .35 * Math.sin(t * 13 + w.i);
    }
  }
  let dim = 0, tossing = 0, lastBar = -1;
  const api = {
    root, get hype() { return hype; }, get showing() { return show?.kind || null; }, get notes() { return bits.length; }, get says() { return banner && banner.name + ' ' + banner.text; },
    // kind: 'bottle' | 'dorime' | 'spray' | 'shout' | 'song' | 'battle'. at: where it happens.
    play(kind, { who = name, at, n = 0, text = '', cost = 0, mine = false }, t) {
      if (cost) board.set(who, (board.get(who) || 0) + cost);
      const say = (top, words, secs, gold = false) => { banner = { top, name: who, text: words, until: t + secs, gold }; drawn = -1; };
      if (kind === 'dorime') { parade('dorime', who, at, t, DORIME[n][0].toUpperCase(), 5 + n); say(`✨ ${DORIME[n][0].toUpperCase()} ✨`, 'Make way for the bottle!', 24, true); hype = 1; toss(at.x, at.z, 60, true, 2.4); }
      if (kind === 'bottle') { parade('bottle', who, at, t, text.slice(0, 26), 3); say('🍾 BOTTLE SERVICE', text, 14, true); hype = .7; }
      if (kind === 'spray') { toss(at.x, at.z, 40 + n * 55); say('💸 SPRAYING', 'Respect the big spender!', 9, true); hype = .8; if (mine) tossing = t + 6; }
      if (kind === 'shout') { say('🎤 SHOUT OUT', SHOUTS[n] || SHOUTS[0], 14); hype = 1; toss(at.x, at.z, 50, true, 2.4); }
      if (kind === 'song') { song++; say('🎶 REQUESTED BY', TITLES[song % TITLES.length], 8); hype = .6; }
      if (kind === 'battle') { say('🔥 DANCE BATTLE', 'Clear the floor!', 12); hype = 1; }
    },
    // Your own arm throws the notes while you are spraying.
    pose(player, t) { if (t > tossing) return false; const L = player.userData.limbs, J = player.userData.joints, k = Math.max(0, Math.sin(t * 9)); L.armR.rotation.set(-1.9 - .9 * k, 0, .1); J.elbowR.rotation.x = -.9 * (1 - k); L.armL.rotation.set(-1.1, 0, -.1); J.elbowL.rotation.x = -.9; return true; },
    light({ hemi, sun, lantern }) { hemi.intensity = 1.5 - .7 * dim; hemi.color.set('#d9ceff'); hemi.groundColor.set('#4a2f6b'); sun.intensity = .5 - .3 * dim; sun.color.set('#cdb8ff'); lantern.intensity = 5; scene.background.set('#07050d'); },
    update(t, dt) {
      const beat = t * 1.87, slow = reduce ? .25 : 1, target = show?.kind === 'dorime' ? 1 : 0; dim += (target - dim) * Math.min(1, dt * 1.6); hype = Math.max(0, hype - dt * .06);
      const bar = Math.floor(t * 4 * slow); // the floor changes four times a second, fading between colours
      if (bar !== lastBar) {
        lastBar = bar; const mode = Math.floor(t / 12) % 4;
        for (let i = 0; i < cols * rows; i++) { const x = i % cols, y = Math.floor(i / cols), u = mode === 0 ? x + y : mode === 1 ? Math.hypot(x - 4.5, y - 6) * 1.4 : mode === 2 ? ((x + y) % 2) * 3 : y * 1.2, w = .5 + .5 * Math.sin(u * .8 - t * 2.2 * slow), c = N[Math.floor(u * .5 + t * .4 * slow) % 3 | 0] || N[0];
          K.copy(c).multiplyScalar((.06 + .5 * w * w) * (1 - .75 * dim)); if (dim > .3) K.lerp(GOLD, .35 * dim * w); tiles.setColorAt(i, K); }
        tiles.instanceColor.needsUpdate = true;
      }
      for (const b of beams) { b.o.rotation.set(Math.sin(t * .8 * slow + b.i * .9) * .5, 0, Math.cos(t * .66 * slow + b.i * 1.3) * .55); b.m.uniforms.colour.value.copy(N[(b.i + Math.floor(t / 3.2)) % 3]).lerp(GOLD, dim); b.m.uniforms.power.value = (.3 + .16 * hype) * (1 - .35 * dim); }
      lights.forEach((L, i) => { const a = t * .5 * slow + i * 2.09; L.position.x = Math.sin(a) * 4; L.position.z = -1 + Math.cos(a) * 4.5; L.color.copy(N[i]).lerp(GOLD, dim); L.intensity = (15 + 6 * Math.sin(beat * Math.PI) * (reduce ? 0 : .6) + 8 * hype) * (1 - .55 * dim); });
      strips.forEach((m, i) => m.color.copy(N[i]).multiplyScalar((.75 + .25 * Math.sin(t * 1.6 + i)) * (1 - .5 * dim)));
      ball.rotation.y = t * .4;
      const f = Math.floor(t * 8); if (f !== drawn) { drawn = f; drawScreen(t); }
      runShow(t, dt); dropNotes(dt);
    },
    dispose() { endShow(); tiles.dispose(); notes.dispose(); },
  };
  return api;
}
const GOLD = new THREE.Color('#ffb52e');

// ---------- The building on the street ----------
// Its lights run on the club's own generator, so it keeps shining when NEPA takes light.
export function createFront(id, own) {
  const C = CLUBS[id], g = new THREE.Group(), W = 18, D = 9.4, F = D / 2, lit = [], movers = [];
  const std = (color, extra = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: .7, ...extra }); own.mats.push(m); return m; };
  const neon = (color, power = 1) => { const m = new THREE.MeshBasicMaterial({ color, toneMapped: false }); own.mats.push(m); lit.push({ m, c: new THREE.Color(color), power, i: lit.length }); return m; };
  const box = (w, h, d, x, y, z, m) => { const geo = new THREE.BoxGeometry(w, h, d); own.geos.push(geo); const o = new THREE.Mesh(geo, m); o.position.set(x, y + h / 2, z); o.castShadow = h > 1; o.receiveShadow = true; g.add(o); return o; };
  const cyl = (r, h, x, y, z, m, r2 = r, n = 20) => { const geo = new THREE.CylinderGeometry(r, r2, h, n); own.geos.push(geo); const o = new THREE.Mesh(geo, m); o.position.set(x, y + h / 2, z); g.add(o); return o; };
  const signs = [];
  const sign = (w, h, x, y, z, draw, pw = 512) => { const S = canvasPlane(own, w, h, pw, Math.round(pw * h / w)); S.mesh.position.set(x, y, z); S.m.transparent = true; S.m.depthWrite = false; draw(S.g, S.c.width, S.c.height); S.t.needsUpdate = true; g.add(S.mesh); signs.push(S.m); return S; };
  const word = (text, colour, k = .74) => (c, w, h) => { c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, text, h * k, w * .9); glowText(c, text, w / 2, h / 2, colour, h * .22); };
  const gold = std('#c9a24a', { metalness: .6, roughness: .35 }), glass = std('#111827', { roughness: .15, emissive: C.neon[1], emissiveIntensity: .1 });
  // The way in: gold frame, dark glass doors, a canopy, a red carpet and ropes.
  const door = (wall) => { box(4.4, 3.3, .3, 0, 0, F + .1, gold); box(3.6, 2.9, .34, 0, 0, F + .12, glass); box(.08, 2.9, .4, 0, 0, F + .13, gold); box(5.6, .28, 2.2, 0, 3.35, F + 1.1, wall); box(5.7, .08, .08, 0, 3.4, F + 2.2, neon(C.neon[1])); const c = box(2.2, .03, 6.6, 0, .045, F + 3.4, std('#9f1239')); c.castShadow = false; for (const x of [-1.35, 1.35]) for (const z of [1.2, 2.8, 4.4]) { cyl(.05, .95, x, 0, F + z, gold, .09); if (z < 4) box(.05, .05, 1.6, x, .75, F + z + .8, std('#7f1d1d')); } };
  let top = 8;
  if (id === 'kayzees') {
    const wall = std('#22143d'), panel = std('#2f1c55'); box(W, 7.2, D, 0, 0, 0, wall); box(W * .62, 2, D * .7, 0, 7.2, -.6, panel); box(W + .4, .35, D + .4, 0, 7.2, 0, std('#140b26'));
    for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 1) box(.14, 6.2, .1, -8 + i * 2, .5, F + .06, neon(C.neon[i % 3], .9));
    box(W + .1, .1, .1, 0, 6.9, F + .08, neon(C.neon[0])); door(panel); sign(9, 2, 0, 5.6, F + .3, word('KAYZEES', C.neon[0])); sign(4.4, .9, 0, 4.25, F + .3, word('LOUNGE', C.neon[1])); sign(1.5, 1.5, 0, 8.2, F * .6, word('👑', C.neon[1], .8), 128); top = 9.4;
  } else if (id === 'tozy') {
    const wall = std('#eee7da'), trim = std('#c9b48a'); const c = canvasPlane(own, 1, 1, 256, 256), G = c.g; c.mesh.geometry.dispose();
    G.fillStyle = '#000'; G.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) { G.fillStyle = (x * 7 + y * 5) % 5 < 3 ? '#ffd58a' : '#1b2536'; G.fillRect(x * 42 + 9, y * 64 + 14, 26, 38); }
    c.t.needsUpdate = true; const rooms = std('#d9cfbd', { emissive: '#ffffff', emissiveMap: c.t, emissiveIntensity: .9 });
    box(W, 4.4, D, 0, 0, 0, wall); box(W - 2.4, 9.6, D - 1.6, 0, 4.4, -.6, wall); box(W - 3.4, 8.8, .1, 0, 4.8, F - 1.36, rooms); for (let i = 1; i < 4; i++) box(W - 2.2, .16, .5, 0, 4.4 + i * 2.35, F - 1.3, trim); box(W - 2, .4, D - 1.2, 0, 14, -.6, trim); box(W + .3, .3, D + .3, 0, 4.4, 0, trim);
    for (const x of [-7.6, -5.2, 5.2, 7.6]) { cyl(.32, 4.2, x, 0, F + .5, wall); box(1.7, 2.4, .1, x > 0 ? x - 1.2 : x + 1.2, .9, F + .06, glass); }
    box(W, .1, .1, 0, 4.25, F + .2, neon(C.neon[0])); door(trim); sign(8.4, 1.9, 0, 5.75, F + .3, word('TOZY HOTEL', C.neon[0], .8)); sign(4.6, .7, 0, 4.0, F + 2.3, word('★ ★ ★ ★ ★', '#facc15', .8)); sign(5.2, 1.3, 0, 13.2, F - 1.2, word('TOZY', '#facc15')); top = 14.6;
  } else {
    const wall = std('#a65a35', { roughness: .95 }), dark = std('#7c3f22', { roughness: .95 }); box(W, 5.4, D, 0, 0, 0, wall); for (const [x, r, h] of [[-6.4, 2.5, 7.6], [6.4, 2.5, 7.6]]) { cyl(r, h, x, 0, F - 1.6, dark, r * 1.12, 24); const geo = new THREE.SphereGeometry(r, 24, 12, 0, 6.3, 0, 1.57); own.geos.push(geo); const o = new THREE.Mesh(geo, wall); o.position.set(x, h, F - 1.6); g.add(o); for (let k = 0; k < 5; k++) box(.42, .7, .12, x + (k - 2) * .8, 5.6, F + r - 1.6 + .15 - Math.abs(k - 2) * .28, neon('#ffb45e', .8)); }
    for (let i = 0; i < 12; i++) box(.7, .7, D, -7.7 + i * 1.4, 5.4, 0, dark); door(dark); sign(9, 1.7, 0, 5.0, F + .5, word('HARMATTAN', C.neon[0])); sign(2.8, .8, 0, 3.98, F + 2.3, word('CLUB', C.neon[1], .85));
    for (const x of [-4.4, 4.4]) { cyl(.5, .7, x, 0, F + 1.6, dark, .3); const geo = new THREE.ConeGeometry(.34, .9, 9); own.geos.push(geo); const f = new THREE.Mesh(geo, neon('#ff8a2a', 1.2)); f.position.set(x, 1.1, F + 1.6); g.add(f); movers.push((t) => { f.scale.set(1 + Math.sin(t * 9 + x) * .12, 1 + Math.sin(t * 7 + x) * .22, 1); }); } top = 9.6;
  }
  // Two beams sweep the sky, and a light washes the forecourt.
  const cone = new THREE.ConeGeometry(1.7, 17, 20, 1, true).rotateX(Math.PI).translate(0, 8.5, 0); own.geos.push(cone);
  const sky = [-1, 1].map((s) => { const m = beamMat(own, C.neon[s > 0 ? 0 : 1], .22), o = new THREE.Mesh(cone, m); o.position.set(s * 6.4, top, -1.5); g.add(o); return { o, m, s }; });
  const wash = new THREE.PointLight(C.neon[0], 0, 16, 1.2); wash.position.set(0, 4.4, F + 7); g.add(wash);
  g.userData.update = (t, dark, minutes) => {
    const open = clubOpen(minutes), on = open ? 1 : dark > .3 ? .35 : .12, slow = calm() ? .3 : 1;
    for (const l of lit) l.m.color.copy(l.c).multiplyScalar(on * l.power * (open ? .82 + .18 * Math.sin(t * 2 * slow + l.i * .7) : 1));
    for (const m of signs) m.color.setScalar(open ? 1 : dark > .3 ? .6 : .85);
    glass.emissiveIntensity = open ? .09 + .04 * Math.sin(t * 2.4 * slow) : .03; wash.intensity = open ? 16 * Math.max(.3, dark) : 0; wash.color.set(C.neon[0]).lerp(new THREE.Color(C.neon[2]), .5 + .5 * Math.sin(t * .7));
    for (const b of sky) { b.o.visible = open && dark > .3; b.o.rotation.set(.18 * Math.sin(t * .4), 0, b.s * (.28 + .3 * Math.sin(t * .33 + b.s))); }
    for (const f of movers) f(t);
  };
  return g;
}
