// 3D cutaway interiors. Stylized game rooms, not surveyed university interiors.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PLANS, INTERIORS, W, D, WALL, footprint, wallPieces, buildNav, entryPoint, landing, interiorStations } from './interior-plans.js';
import { buildItem, mat } from './interior-furniture.js';
import { makeCharacter, applyCharacterAppearance, animateWalk } from './character.js';

export { INTERIORS, interiorStations };

const WALL_COLOURS = { hostel: '#2f6e55', faculty: '#cfdde8', library: '#e3d5bd', cafeteria: '#f0d39a', health: '#d9eef3', senate: '#e7dcc6', sug: '#cfe5cd' };
const INNER_H = 2.3, OUTER_H = 2.7, LOW_H = 0.45, SCALE = 0.72;
const SHIRTS = ['#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed', '#0891b2', '#db2777', '#f8fafc', '#65a30d', '#ea580c'];
const SKINS = ['#8d5524', '#5c3a1e', '#a0672f', '#6f4422', '#c68642'];

// ---------- procedural floor textures (cached for the session) ----------
const texCache = new Map();
function floorTexture(kind) {
  if (texCache.has(kind)) return texCache.get(kind);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const fill = (col) => { g.fillStyle = col; g.fillRect(0, 0, 128, 128); };
  if (kind === 'checker') { fill('#f2f2ee'); g.fillStyle = '#1b1d22'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }
  else if (kind === 'tile' || kind === 'blue') {
    fill(kind === 'blue' ? '#b9d4e3' : '#e4e0d8'); g.strokeStyle = kind === 'blue' ? '#8fb3c7' : '#c9c3b8'; g.lineWidth = 3;
    for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); }
  } else if (kind === 'wood') {
    fill('#b07a45');
    for (let y = 0; y < 128; y += 16) { g.fillStyle = (y / 16) % 2 ? '#a36d3b' : '#ba8550'; g.fillRect(0, y, 128, 15); g.fillStyle = '#7b4f27'; g.fillRect(((y * 37) % 128), y, 2, 15); g.fillRect(0, y + 15, 128, 1); }
  } else if (kind === 'terrazzo') {
    fill('#d8d2c6'); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 260; i++) { g.fillStyle = ['#a8a090', '#8d8676', '#f4f1ea', '#b9a98f', '#6e6a62'][Math.floor(r() * 5)]; g.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 3); }
  } else if (kind === 'carpet' || kind === 'red') {
    fill(kind === 'red' ? '#8f1d2c' : '#3d5a80'); let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.06})`; g.fillRect(r() * 128, r() * 128, 1, 1); }
  } else fill('#ccc');
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  texCache.set(kind, t);
  return t;
}
const PAVING = () => floorTexture('terrazzo');

function textSprite(text, { size = 34, bg = 'rgba(15,23,34,.78)', fg = '#fff', h = 0.42 } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  g.font = `700 ${size}px system-ui, sans-serif`;
  const w = Math.ceil(g.measureText(text).width) + 28; c.width = w; c.height = size + 20;
  g.font = `700 ${size}px system-ui, sans-serif`; g.fillStyle = bg;
  g.beginPath(); g.roundRect(0, 0, w, c.height, 12); g.fill();
  g.fillStyle = fg; g.textBaseline = 'middle'; g.fillText(text, 14, c.height / 2 + 1);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(h * w / c.height, h, 1); s.renderOrder = 10;
  return s;
}

// One WebGL context is reused for every interior visit.
let shared = null;
function getRenderer() {
  if (!shared) {
    shared = new THREE.WebGLRenderer({ antialias: true });
    shared.setPixelRatio(Math.min(devicePixelRatio, 2));
    shared.shadowMap.enabled = true; shared.shadowMap.type = THREE.PCFShadowMap;
    shared.toneMapping = THREE.ACESFilmicToneMapping;
    shared.domElement.id = 'interior-map';
  }
  return shared;
}

function freezeStatic(o) { o.traverse((c) => { c.updateMatrix(); c.matrixAutoUpdate = false; }); }
// Bake every mesh under `group` into one mesh per material, so a room full of books
// costs a handful of draw calls instead of thousands.
function mergeStatic(group, own) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const buckets = new Map();
  group.traverse((o) => {
    if (!o.isMesh) return;
    const key = o.material.uuid + (o.castShadow ? 's' : '');
    if (!buckets.has(key)) buckets.set(key, { material: o.material, cast: o.castShadow, tag: o.userData, geos: [] });
    const g = o.geometry.index ? o.geometry.clone() : o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    buckets.get(key).geos.push(g);
  });
  group.clear();
  for (const { material, cast, tag, geos } of buckets.values()) {
    const merged = mergeGeometries(geos.map((g) => (g.index ? g : g)), false);
    geos.forEach((g) => g.dispose());
    if (!merged) continue;
    own.geos.push(merged);
    const m = new THREE.Mesh(merged, material); m.castShadow = cast; m.receiveShadow = true;
    if (tag.floorSlab) m.userData.floorSlab = true;
    group.add(m);
  }
}

export function mountInterior(host, type, { onStation, onExit, onActions, appearance, wallColor, fullscreen = false } = {}) {
  const plan = PLANS[type];
  host.replaceChildren();
  if (!plan) return { dispose() {} };
  const own = { geos: [], mats: [], texs: [] };
  const box = (w, h, d, color, extra) => { const geo = new THREE.BoxGeometry(w, h, d); own.geos.push(geo); const m = new THREE.Mesh(geo, color instanceof THREE.Material ? color : mat(color, extra)); m.castShadow = m.receiveShadow = true; return m; };

  // ---------- DOM ----------
  const note = document.createElement('p'); note.className = 'interior-note';
  note.textContent = 'Tap furniture or a room to walk there. Drag to turn the building, scroll or use ＋/− to zoom.';
  const stage = document.createElement('div'); stage.className = 'interior-stage';
  const renderer = getRenderer(); const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', `${plan.name} interior, ${plan.floors.length} floor${plan.floors.length > 1 ? 's' : ''}`);
  const hud = document.createElement('div'); hud.className = 'interior-hud';
  const floorTag = document.createElement('span'); floorTag.className = 'interior-floor';
  const zoomIn = document.createElement('button'); zoomIn.textContent = '＋'; zoomIn.setAttribute('aria-label', 'Zoom in');
  const zoomOut = document.createElement('button'); zoomOut.textContent = '−'; zoomOut.setAttribute('aria-label', 'Zoom out');
  const turn = document.createElement('button'); turn.textContent = '⟳'; turn.setAttribute('aria-label', 'Turn the building');
  const topView = document.createElement('button'); topView.textContent = 'Top'; topView.setAttribute('aria-label', 'Toggle top-down view');
  hud.append(floorTag, zoomIn, zoomOut, turn, topView);
  stage.append(canvas, hud);
  const status = document.createElement('p'); status.className = 'interior-note'; status.setAttribute('aria-live', 'polite'); status.textContent = 'You came in through the front door.';
  const floorsBar = document.createElement('div'); floorsBar.className = 'interior-stations interior-floors';
  const controls = document.createElement('div'); controls.className = 'interior-stations';
  if (fullscreen) {
    // Full-screen mode: the 3D view fills the host and the controls float over it.
    stage.classList.add('full');
    const side = document.createElement('div'); side.className = 'interior-side';
    const corner = document.createElement('div'); corner.className = 'interior-corner';
    side.append(note, status, floorsBar, controls);
    stage.append(side, corner);
    host.append(stage);
    host._corner = corner;
  } else host.append(note, stage, status, floorsBar, controls);

  // ---------- scene ----------
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#cfe6f1');
  const camera = new THREE.OrthographicCamera(-10, 10, 6, -6, 0.1, 200);
  scene.add(new THREE.HemisphereLight('#ffffff', '#6d8f5f', 1.5));
  const sun = new THREE.DirectionalLight('#fff6e5', 1.9); sun.position.set(9, 20, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 }); sun.shadow.bias = -0.0008;
  scene.add(sun, sun.target);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(19, 48), mat('#86b86f')); own.geos.push(ground.geometry);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.06; ground.receiveShadow = true; scene.add(ground);
  const paveTex = PAVING().clone(); paveTex.repeat.set((W + 3) / 2, (D + 3) / 2); paveTex.needsUpdate = true; own.texs.push(paveTex);
  const paveMat = new THREE.MeshStandardMaterial({ map: paveTex, color: '#c9b9a2', roughness: 0.9 }); own.mats.push(paveMat);
  const pave = box(W + 3, 0.1, D + 3, paveMat); pave.position.y = -0.05; pave.castShadow = false; scene.add(pave);
  const walk = box(1.8, 0.1, 5, paveMat); walk.position.set(plan.entrance, -0.04, D / 2 + 3.5); walk.castShadow = false; scene.add(walk);
  for (const [x, z] of [[-11.5, 8.5], [11.5, 8.5], [-12.5, -6], [12.5, -5], [-6, -9.5], [7, -9.8]]) {
    const t = new THREE.Group(); const k = box(0.3, 1.4, 0.3, '#6b4423'); k.position.y = 0.7; t.add(k);
    for (const [dx, dy, r] of [[0, 2.0, 1.0], [0.4, 2.5, 0.7], [-0.4, 2.4, 0.75]]) { const geo = new THREE.SphereGeometry(r, 10, 8); own.geos.push(geo); const b = new THREE.Mesh(geo, mat('#2f7d32')); b.position.set(dx, dy, 0); b.castShadow = true; t.add(b); }
    t.position.set(x, 0, z); scene.add(t);
  }
  const mat3 = new THREE.Group();
  const doormat = box(1.6, 0.03, 0.9, '#166534'); doormat.position.set(plan.entrance, 0.02, D / 2 + 0.6); doormat.userData.exit = true; mat3.add(doormat);
  const exitTag = textSprite('EXIT ↓', { bg: 'rgba(22,101,52,.92)', h: 0.45 }); exitTag.position.set(plan.entrance, 1.1, D / 2 + 0.7); mat3.add(exitTag);
  scene.add(mat3);

  const innerColour = WALL_COLOURS[type] || '#d6d3cc';
  const outerColour = wallColor || '#efe7da';
  const capMat = mat('#3a3f44');
  const boxGeo1 = new THREE.BoxGeometry(1, 1, 1); own.geos.push(boxGeo1);
  const PROXY = new THREE.MeshBasicMaterial({ visible: false }); own.mats.push(PROXY);

  // Exterior sides are grouped so the ones facing the camera can drop to a low cutaway.
  const sides = { front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0] };
  const sideOf = (p) => (p.z1 === p.z2 ? (p.z1 > 0 ? 'front' : 'back') : (p.x1 > 0 ? 'right' : 'left'));

  const floors = plan.floors.map((floor, fi) => {
    const g = new THREE.Group(); g.visible = fi === 0;
    const full = {}, low = {}, st = new THREE.Group(); g.add(st);
    for (const k of Object.keys(sides)) { full[k] = new THREE.Group(); low[k] = new THREE.Group(); g.add(full[k], low[k]); }
    // Room floors.
    for (const room of floor.rooms) {
      const [x1, z1, x2, z2] = room.rect, w = x2 - x1, d = z2 - z1;
      const t = floorTexture(room.floor).clone(); t.repeat.set(room.floor === 'checker' ? w / 1.2 : w / 2, room.floor === 'checker' ? d / 1.2 : d / 2); t.needsUpdate = true; own.texs.push(t);
      const m = new THREE.MeshStandardMaterial({ map: t, roughness: room.floor === 'checker' || room.floor === 'blue' ? 0.45 : 0.85 }); own.mats.push(m);
      const slab = box(w, 0.08, d, m); slab.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2); slab.castShadow = false; slab.userData.floorSlab = true; st.add(slab);
      if (!room.small) { const label = textSprite(room.name, { h: 0.38 }); label.position.set((x1 + x2) / 2, INNER_H + 0.55, (z1 + z2) / 2 + (d > 6 ? 0 : -0.2)); label.userData.label = true; g.add(label); }
    }
    // Walls, door lintels and open door leaves.
    for (const p of wallPieces(floor, fi === 0 ? plan.entrance : null)) {
      const horiz = p.z1 === p.z2, len = horiz ? Math.abs(p.x2 - p.x1) : Math.abs(p.z2 - p.z1);
      const cx = (p.x1 + p.x2) / 2, cz = (p.z1 + p.z2) / 2;
      const mk = (h, parent, colour, y0 = 0) => {
        const wm = box(horiz ? len + (p.door ? 0 : WALL) : WALL, h, horiz ? WALL : len + (p.door ? 0 : WALL), colour);
        wm.position.set(cx, y0 + h / 2, cz); parent.add(wm);
        const cap = new THREE.Mesh(wm.geometry, capMat); cap.scale.set(1, 0.04 / h, 1); cap.position.set(cx, y0 + h + 0.02, cz); parent.add(cap);
        return wm;
      };
      if (p.outer) {
        const side = sideOf(p);
        if (p.door) { mk(OUTER_H - 2.15, full[side], outerColour, 2.15); } else {
          mk(OUTER_H, full[side], outerColour); mk(LOW_H, low[side], outerColour);
          for (let s = 1.2; s < len - 0.8; s += 3) {
            const pane = box(horiz ? 1.1 : WALL + 0.04, 0.8, horiz ? WALL + 0.04 : 1.1, '#9fd3ea', { transparent: true, opacity: 0.6, roughness: 0.1 });
            const at = (horiz ? Math.min(p.x1, p.x2) : Math.min(p.z1, p.z2)) + s + 0.55;
            pane.position.set(horiz ? at : cx, 1.55, horiz ? cz : at); pane.castShadow = false; full[side].add(pane);
            const sill = box(horiz ? 1.2 : WALL + 0.1, 0.06, horiz ? WALL + 0.1 : 1.2, '#f8fafc'); sill.position.set(pane.position.x, 1.12, pane.position.z); full[side].add(sill);
          }
        }
      } else if (p.door) {
        mk(INNER_H - 2.05, st, innerColour, 2.05);
        const leaf = box(0.06, 2.0, Math.min(0.85, len - 0.15), '#6b3f1d'); const hinge = horiz ? Math.min(p.x1, p.x2) + 0.05 : Math.min(p.z1, p.z2) + 0.05;
        if (horiz) { leaf.rotation.y = 0; leaf.position.set(hinge, 1.0, cz + 0.42); } else { leaf.rotation.y = Math.PI / 2; leaf.position.set(cx + 0.42, 1.0, hinge); }
        st.add(leaf);
      } else mk(INNER_H, st, innerColour);
    }
    // Furniture.
    floor.items.forEach((it, i) => {
      const [kind, x, z, rot = 0, sid] = it;
      const o = buildItem(kind, i + fi * 100); o.position.set(x, 0.04, z); o.rotation.y = rot * Math.PI / 180;
      st.add(o);
      if (sid) {
        // Invisible tap target: the furniture itself is merged into static batches below.
        const f = footprint(it), hgt = kind.startsWith('stairs') ? 1.4 : kind === 'rug' ? 0.05 : 1.1;
        const hit = new THREE.Mesh(boxGeo1, PROXY); hit.scale.set(f.x2 - f.x1, hgt, f.z2 - f.z1); hit.position.set(x, hgt / 2, z);
        if (sid === 'stairs') hit.userData.stairs = true; else hit.userData.station = sid;
        g.add(hit);
      }
    });
    // Station markers.
    const markers = new Map();
    for (const s of floor.stations) {
      const m = new THREE.Group();
      const ringGeo = new THREE.RingGeometry(0.28, 0.4, 24); own.geos.push(ringGeo);
      const ringMat = new THREE.MeshBasicMaterial({ color: '#22c55e', transparent: true, opacity: 0.85, side: THREE.DoubleSide }); own.mats.push(ringMat);
      const ring = new THREE.Mesh(ringGeo, ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; m.add(ring);
      const pin = textSprite('●', { bg: 'rgba(0,0,0,0)', fg: '#22c55e', h: 0.35, size: 40 }); pin.position.y = 2.4; m.add(pin);
      m.position.set(s.at[0], 0.04, s.at[1]); m.userData.station = s.id; m.userData.marker = { ring, ringMat, pin };
      g.add(m); markers.set(s.id, m);
    }
    // People.
    const people = (floor.people || []).map(([x, z, rot, pose], i) => {
      const n = (i * 7 + fi * 3 + type.length) % SHIRTS.length;
      const ch = makeCharacter({ shirt: SHIRTS[n], skin: SKINS[(i + fi) % SKINS.length], pants: i % 3 ? '#1e293b' : '#475569', bag: SHIRTS[(n + 4) % SHIRTS.length] });
      ch.scale.setScalar(SCALE); ch.position.set(x, 0.04, z); ch.rotation.y = rot * Math.PI / 180;
      const { legL, legR, armL, armR } = ch.userData.limbs;
      if (pose === 'sit') { legL.rotation.x = legR.rotation.x = -Math.PI / 2; armL.rotation.x = armR.rotation.x = -0.5; ch.position.y = -0.14; }
      if (pose === 'lie') { ch.rotation.set(-Math.PI / 2, 0, 0); ch.position.set(x, 0.86, z + 0.75); }
      g.add(ch);
      return { ch, x, z, rot, pose, phase: i * 1.7 };
    });
    mergeStatic(st, own); for (const k of Object.keys(sides)) { mergeStatic(full[k], own); mergeStatic(low[k], own); }
    freezeStatic(g);
    for (const p of people) p.ch.traverse((c) => { c.matrixAutoUpdate = true; });
    for (const m of markers.values()) m.traverse((c) => { c.matrixAutoUpdate = true; });
    scene.add(g);
    return { g, full, low, markers, people, nav: buildNav(plan, fi) };
  });

  // Player avatar.
  const player = makeCharacter({ shirt: appearance?.shirt || '#15803d' });
  if (appearance) applyCharacterAppearance(player, appearance);
  player.scale.setScalar(SCALE); scene.add(player);
  const youTag = textSprite('You', { bg: 'rgba(22,101,52,.92)', h: 0.32 }); youTag.position.y = 2.25 / SCALE; player.add(youTag);
  const start = entryPoint(plan);
  const me = { x: start.x, z: start.z, floor: 0, path: [], phase: 0, after: null };
  player.position.set(me.x, 0.04, me.z); player.rotation.y = Math.PI;

  // ---------- camera ----------
  let az = 0.6, elev = 0.95, zoom = 1, top = false;
  // Tall phone screens: turn the building a little and zoom in so it fills more of the screen.
  if (fullscreen && innerWidth / innerHeight < 0.8) { az = 1.0; zoom = 1.15; }
  function placeCamera() {
    const e = top ? 1.45 : elev, r = 40;
    camera.position.set(Math.sin(az) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(az) * Math.cos(e) * r);
    camera.lookAt(0, 0.6, 0);
    const w = canvas.clientWidth || 400, h = canvas.clientHeight || 260, aspect = w / h;
    const halfW = Math.max(11.8, 8.6 * aspect) / zoom;
    camera.left = -halfW; camera.right = halfW; camera.top = halfW / aspect; camera.bottom = -halfW / aspect;
    camera.updateProjectionMatrix();
    // Drop exterior walls that face the camera so the rooms stay visible.
    const vx = Math.sin(az), vz = Math.cos(az);
    for (const f of floors) for (const [k, [nx, nz]] of Object.entries(sides)) {
      const facing = top || nx * vx + nz * vz > 0.25;
      f.full[k].visible = !facing; f.low[k].visible = facing;
    }
  }
  function resize() {
    const w = Math.max(240, stage.clientWidth || host.clientWidth || 400);
    const h = fullscreen ? Math.max(240, stage.clientHeight || innerHeight) : Math.round(Math.min(Math.max(w * 0.68, 250), innerHeight * 0.55));
    renderer.setSize(w, h, true); placeCamera();
  }
  const ro = new ResizeObserver(resize); ro.observe(stage);

  // ---------- movement ----------
  const stationById = new Map(interiorStations(type).map((s) => [s.id, s]));
  let selected = null;
  function setFloor(fi) {
    me.floor = fi;
    floors.forEach((f, i) => { f.g.visible = i === fi; });
    const L = landing(); me.x = fi === 0 && plan.floors.length === 1 ? me.x : L.x; me.z = fi === 0 && plan.floors.length === 1 ? me.z : L.z;
    floorTag.textContent = plan.floors[fi].name; mat3.visible = fi === 0;
    for (const b of floorsBar.children) b.classList.toggle('active', +b.dataset.floor === fi);
  }
  function walkTo(target, floor, after, label) {
    me.after = null;
    if (floor !== me.floor) {
      const p = floors[me.floor].nav.path(me, landing());
      if (!p) { status.textContent = 'You cannot reach the stairs from here.'; return; }
      me.path = p; status.textContent = `Heading for the stairs to the ${plan.floors[floor].name.toLowerCase()}…`;
      me.after = () => { setFloor(floor); status.textContent = `${plan.floors[floor].name}.`; walkTo(target, floor, after, label); };
      return;
    }
    if (!target) { after?.(); return; }
    const p = floors[me.floor].nav.path(me, target);
    if (!p) { status.textContent = 'Something is in the way. Try another spot.'; return; }
    me.path = p; me.after = after || null;
    if (label) status.textContent = label;
  }
  function goStation(s) {
    selected = s;
    for (const f of floors) for (const [id, m] of f.markers) m.userData.marker.ringMat.color.set(id === s.id ? '#facc15' : '#22c55e');
    walkTo(s.approach, s.floor, () => {
      status.textContent = `${s.label} · choose an action below.`;
      player.rotation.y = faceToward(s);
      onStation?.(s);
    }, `Walking to ${s.label}…`);
  }
  function faceToward(s) {
    const f = plan.floors[s.floor], it = f.items.find((i) => i[4] === s.id && i[0] !== 'rug');
    if (!it) return player.rotation.y;
    const r = footprint(it), cx = Math.max(r.x1, Math.min(s.at[0], r.x2)), cz = Math.max(r.z1, Math.min(s.at[1], r.z2));
    return Math.atan2(cx - s.at[0], cz - s.at[1]);
  }
  function exitBuilding() {
    if (me.floor !== 0) { walkTo(null, 0, () => exitBuilding()); status.textContent = 'Heading downstairs to the exit…'; return; }
    walkTo(entryPoint(plan), 0, () => onExit?.(), 'Walking to the front door…');
  }

  // ---------- controls ----------
  if (plan.floors.length > 1) plan.floors.forEach((f, fi) => {
    const b = document.createElement('button'); b.textContent = `${fi ? '⬆' : '⬇'} ${f.name}`; b.dataset.floor = fi;
    b.onclick = () => { selected = null; walkTo(null, fi, null); }; floorsBar.append(b);
  });
  for (const s of stationById.values()) {
    const b = document.createElement('button'); b.textContent = plan.floors.length > 1 && s.floor ? `${s.label} · ${plan.floors[s.floor].name.replace(' floor', '')}` : s.label;
    b.onclick = () => goStation(s); controls.append(b);
  }
  const exit = document.createElement('button'); exit.textContent = 'Exit to campus'; exit.onclick = exitBuilding;
  if (fullscreen) {
    exit.className = 'interior-exit'; exit.textContent = '🚪 Exit to campus'; host._corner.append(exit);
    if (onActions) { const act = document.createElement('button'); act.className = 'interior-actions-btn'; act.textContent = '☰ Actions'; act.onclick = onActions; host._corner.append(act); }
  } else controls.append(exit);
  zoomIn.onclick = () => { zoom = Math.min(2.6, zoom * 1.25); placeCamera(); };
  zoomOut.onclick = () => { zoom = Math.max(0.8, zoom / 1.25); placeCamera(); };
  turn.onclick = () => { az += Math.PI / 2; placeCamera(); };
  topView.onclick = () => { top = !top; topView.classList.toggle('active', top); placeCamera(); };
  canvas.onwheel = (e) => { e.preventDefault(); zoom = Math.max(0.8, Math.min(2.6, zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1))); placeCamera(); };

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null, dragged = false;
  canvas.onpointerdown = (e) => { down = { x: e.clientX, y: e.clientY, az }; dragged = false; canvas.setPointerCapture?.(e.pointerId); };
  canvas.onpointermove = (e) => {
    if (!down) { hover(e); return; }
    const dx = e.clientX - down.x;
    if (Math.abs(dx) > 6 || Math.abs(e.clientY - down.y) > 6) dragged = true;
    if (dragged) { az = down.az - dx * 0.008; placeCamera(); }
  };
  canvas.onpointerup = (e) => { const was = down; down = null; if (was && !dragged) pick(e); };
  canvas.onpointercancel = () => { down = null; };
  function cast(e) {
    const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const objs = [floors[me.floor].g, me.floor === 0 ? mat3 : null, ground, pave].filter(Boolean);
    return ray.intersectObjects(objs, true).filter((h) => !(h.object instanceof THREE.Sprite && !h.object.parent?.userData.station) && visibleChain(h.object));
  }
  const visibleChain = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const tagOf = (o) => { for (let p = o; p; p = p.parent) { if (p.userData.station || p.userData.stairs || p.userData.exit || p.userData.floorSlab) return p.userData; } return {}; };
  function firstUseful(hits) {
    for (const x of hits) { const tg = tagOf(x.object); if (tg.station || tg.stairs || tg.exit || tg.floorSlab) return x; }
    return hits[0];
  }
  function hover(e) { const h = firstUseful(cast(e)); const t = h && tagOf(h.object); canvas.style.cursor = t && (t.station || t.stairs || t.exit) ? 'pointer' : 'default'; }
  function pick(e) {
    const hits = cast(e); if (!hits.length) return;
    const h = firstUseful(hits), t = tagOf(h.object);
    if (t.exit) return exitBuilding();
    if (t.station && stationById.has(t.station)) return goStation(stationById.get(t.station));
    if (t.stairs) {
      const to = me.floor === 0 ? 1 : 0; selected = null;
      walkTo(landing(), me.floor, () => { setFloor(to); status.textContent = `You took the stairs to the ${plan.floors[to].name.toLowerCase()}.`; }, 'Walking to the stairs…');
      return;
    }
    const p = { x: h.point.x, z: h.point.z };
    if (me.floor === 0 && Math.abs(p.x - plan.entrance) < 1.2 && p.z > D / 2 - 0.2) return exitBuilding();
    if (Math.abs(p.x) > W / 2 || Math.abs(p.z) > D / 2) { status.textContent = 'Use the front door or “Exit to campus” to leave.'; return; }
    selected = null; walkTo(p, me.floor, () => { status.textContent = roomAt(p) || 'Here.'; }, `Walking to ${roomAt(p) || 'that spot'}…`);
  }
  const roomAt = (p) => plan.floors[me.floor].rooms.find((r) => p.x >= r.rect[0] && p.x <= r.rect[2] && p.z >= r.rect[1] && p.z <= r.rect[3])?.name;

  // ---------- loop ----------
  let frame, last = performance.now(), disposed = false, t = 0;
  function tick(now) {
    if (disposed) return;
    const dt = Math.min((now - last) / 1000, 0.12); last = now; t += dt;
    if (me.path.length) {
      const nx = me.path[0], dx = nx.x - me.x, dz = nx.z - me.z, d = Math.hypot(dx, dz), step = Math.min(d, dt * 2.6);
      if (d < 0.03) { me.path.shift(); if (!me.path.length) { const a = me.after; me.after = null; a?.(); } }
      else { me.x += (dx / d) * step; me.z += (dz / d) * step; player.rotation.y = Math.atan2(dx, dz); }
      me.phase += dt * 11; animateWalk(player, me.phase, 1);
    } else animateWalk(player, me.phase, 0);
    player.position.set(me.x, 0.04, me.z);
    const f = floors[me.floor];
    for (const p of f.people) {
      if (p.pose === 'walk') {
        p.phase += dt; const s = Math.sin(p.phase * 0.6) * 1.8, dir = Math.cos(p.phase * 0.6) >= 0 ? 1 : -1;
        const a = p.rot * Math.PI / 180; p.ch.position.set(p.x + Math.sin(a) * s, 0.04, p.z + Math.cos(a) * s); p.ch.rotation.y = a + (dir > 0 ? 0 : Math.PI);
        animateWalk(p.ch, p.phase * 9, 1);
      } else if (p.pose === 'stand') { p.ch.rotation.y = p.rot * Math.PI / 180 + Math.sin(t * 0.7 + p.phase) * 0.25; }
    }
    for (const m of f.markers.values()) { const k = m.userData.marker; k.pin.position.y = 2.4 + Math.sin(t * 3) * 0.08; k.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.08); }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  }
  setFloor(0); me.x = start.x; me.z = start.z;
  resize(); frame = requestAnimationFrame(tick);

  return {
    dispose() {
      disposed = true; cancelAnimationFrame(frame); ro.disconnect();
      canvas.onpointerdown = canvas.onpointermove = canvas.onpointerup = canvas.onpointercancel = canvas.onwheel = null;
      scene.traverse((o) => {
        if (o instanceof THREE.Sprite) { o.material.map?.dispose(); o.material.dispose(); }
        if (o.userData.appearanceParts) for (const m of Object.values(o.userData.appearanceParts)) if (m instanceof THREE.Material) m.dispose();
      });
      own.geos.forEach((g) => g.dispose()); own.mats.forEach((m) => m.dispose()); own.texs.forEach((x) => x.dispose());
      renderer.renderLists.dispose();
      host.replaceChildren();
    },
  };
}
