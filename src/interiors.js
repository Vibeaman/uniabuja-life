import { fingerDown, tapSlop } from './fingers.js';
import { createCrowd, indoorPresence } from './campus-live.js';
import { silhouette } from './bubbles.js';
import { setExpression as setPlayerExpression } from './face.js';
import { lectureRoom, lobbyClass } from './lecture-room.js';
import { fullMessage, lecturerFor, studentSeat, aislePath } from './lecture-seats.js';
// 3D cutaway interiors. Stylized game rooms, not surveyed university interiors.
import { routeSeconds } from './realtime.js';
import * as THREE from 'three';
import { cameraWalls, positionFollowCamera } from './indoor-view.js';
import { createScene, kitFor, planScene, sceneFor, TABLE_GAMES } from './scenes.js';
import { roomStation, diningSeat, makeRoutine, fixtureFor, routineKind } from './routines.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { isYours, PLANS, INTERIORS, W as PLAN_W, D as PLAN_D, WALL, footprint, wallPieces, buildNav, entryPoint, landing, interiorStations, planFor, doorsOf, nextRooms } from './interior-plans.js';
import { fitHome } from './my-home.js';
import { buildItem, mat, setScreens } from './interior-furniture.js';
import { model as roomModel } from './room-view.js';
import { canStyle, floorById, floorIn, furnitureById, styleKey, wallIn, WALL_COLOURS as PAINTS } from './rooms.js';
import { NO, clash, snap } from './decor.js';
import { thingById } from './decor-catalog.js';
import { beside, pose, touchMenu, touchable } from './touch.js';
import { createClub, createFront, partyLook } from './club-stage.js';
import { CLUBS, clubOpen } from './clubs.js';
import { backgroundName, roleOf, ROLES, genderOf } from './talk.js';
import { studentBy } from './students.js';
import { makeLabel } from './world.js';
import { waterYard } from './water-yard.js';
import { TAPS, BACK, YARD_Z } from './hostel-yard.js';
import { MAMA } from './gate.js';
import { normaliseAppearance } from './wardrobe.js';
import { makeCharacter, applyCharacterAppearance, animateWalk, poseSit, posePrayer, animateEmote, resetEmote } from './character.js';
import { npcLook } from './campus-npcs.js';
import { genderFor, lookSeed } from './phone-social.js';
import { makeTraffic, strollAt } from './town-traffic.js';
import { defaultAct, extraPeople, onStands, standSeat, animate as animatePerson, football } from './interior-life.js';

export { INTERIORS, interiorStations };

const WALL_COLOURS = { lodge: '#d8cbb3', sports: '#d4d4d8', gate: '#e5e7eb', keke: '#e5e7eb', hostel: '#2f6e55', faculty: '#cfdde8', library: '#e3d5bd', cafeteria: '#f0d39a', health: '#d9eef3', senate: '#e7dcc6', sug: '#cfe5cd' };
const INNER_H = 2.3, OUTER_H = 2.7, LOW_H = 0.45, SCALE = 0.72;
const SHIRTS = ['#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed', '#0891b2', '#db2777', '#f8fafc', '#65a30d', '#ea580c'];
const SKINS = ['#8d5524', '#5c3a1e', '#a0672f', '#6f4422', '#c68642'];

// ---------- procedural floor textures (cached for the session) ----------
const texCache = new Map();
function floorTexture(kind) {
  if (texCache.has(kind)) return texCache.get(kind);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const fill = (col) => { g.fillStyle = col; g.fillRect(0, 0, 128, 128); };
  if (kind === 'pavers') {
    // Interlocking paving bricks, like the Convocation Square plaza.
    fill('#cfc6b4');
    for (let y = 0; y < 128; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < 128; x += 32) {
      g.fillStyle = ['#d8cfbd', '#c7bda9', '#d2c8b5'][(x + y) % 3 === 0 ? 0 : (x / 32 + y / 16) % 2 ? 1 : 2]; g.fillRect(x + 1, y + 1, 30, 14);
    }
    g.fillStyle = 'rgba(90,120,60,0.35)'; for (let i = 0; i < 18; i++) g.fillRect((i * 53) % 128, (i * 29) % 128, 2, 2);
  } else if (kind === 'checker') { fill('#f2f2ee'); g.fillStyle = '#1b1d22'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }
  else if (kind === 'prayer') {
    // Green prayer carpet with a row line (saff) every metre.
    fill('#1f6b46'); g.fillStyle = '#185a3a'; for (let x = 0; x < 128; x += 16) g.fillRect(x, 0, 8, 128);
    g.fillStyle = '#e9c46a'; g.fillRect(0, 0, 128, 4); g.fillStyle = '#2b8a5c'; g.fillRect(0, 4, 128, 3);
  }
  else if (kind === 'tile' || kind === 'blue') {
    fill(kind === 'blue' ? '#b9d4e3' : '#e4e0d8'); g.strokeStyle = kind === 'blue' ? '#8fb3c7' : '#c9c3b8'; g.lineWidth = 3;
    for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); }
  } else if (kind === 'clubdark' || kind === 'clubwood') {
    fill(kind === 'clubdark' ? '#0d0a14' : '#2a1a2e'); g.fillStyle = kind === 'clubdark' ? '#15101f' : '#33203a'; for (let y = 0; y < 128; y += 32) for (let x = (y / 32) % 2 ? 32 : 0; x < 128; x += 64) g.fillRect(x, y, 32, 32);
  } else if (kind === 'wood') {
    fill('#b07a45');
    for (let y = 0; y < 128; y += 16) { g.fillStyle = (y / 16) % 2 ? '#a36d3b' : '#ba8550'; g.fillRect(0, y, 128, 15); g.fillStyle = '#7b4f27'; g.fillRect(((y * 37) % 128), y, 2, 15); g.fillRect(0, y + 15, 128, 1); }
  } else if (kind === 'marble' || kind === 'blackmarble') {
    const dark = kind === 'blackmarble'; fill(dark ? '#17181c' : '#f4f3f0'); let s = 23; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 9; i++) { g.strokeStyle = dark ? `rgba(201,174,112,${.15 + r() * .35})` : `rgba(120,128,140,${.12 + r() * .25})`; g.lineWidth = .6 + r() * 1.6; g.beginPath(); let x = r() * 128, y = 0; g.moveTo(x, y); while (y < 128) { x += (r() - .42) * 26; y += 10 + r() * 16; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = dark ? '#2b2c33' : '#dcdad4'; g.lineWidth = 1.5; for (const i of [0, 64, 128]) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); }
  } else if (kind === 'terrazzo') {
    fill('#d8d2c6'); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 260; i++) { g.fillStyle = ['#a8a090', '#8d8676', '#f4f1ea', '#b9a98f', '#6e6a62'][Math.floor(r() * 5)]; g.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 3); }
  } else if (kind === 'carpet' || kind === 'red') {
    fill(kind === 'red' ? '#8f1d2c' : '#3d5a80'); let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.06})`; g.fillRect(r() * 128, r() * 128, 1, 1); }
  } else if (kind === 'cement' || kind === 'asphalt' || kind === 'dirt') {
    fill({ cement: '#b9b4ab', asphalt: '#4b5057', dirt: '#c8a979' }[kind]); let s = kind.length; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${kind === 'asphalt' ? '255,255,255' : '60,40,20'},${r() * 0.12})`; g.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2); }
    if (kind === 'asphalt') { g.fillStyle = '#f8fafc'; g.fillRect(0, 0, 3, 128); }
  } else if (kind === 'road') {
    // One tile spans the whole width of a street: kerbs, worn tarmac and a dashed centre line.
    fill('#4b5057'); let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.1})`; g.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1); }
    g.fillStyle = '#c9c1b1'; g.fillRect(0, 0, 128, 16); g.fillRect(0, 112, 128, 16); g.fillStyle = '#8d8676'; g.fillRect(0, 16, 128, 3); g.fillRect(0, 109, 128, 3);
    g.fillStyle = '#f8fafc'; g.fillRect(20, 62, 70, 4);
  } else if (kind === 'highway') {
    // Drawn from the shops (top) to the far verge: walkway, two lanes, sandy verge.
    fill('#3f444b'); let s = 17; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.08})`; g.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1); }
    g.fillStyle = '#c9c1b1'; g.fillRect(0, 0, 128, 25); g.fillStyle = '#8d8676'; g.fillRect(0, 24, 128, 3); for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 1, 24);
    g.fillStyle = '#c8a979'; g.fillRect(0, 107, 128, 21);
    g.fillStyle = '#f8fafc'; g.fillRect(0, 29, 128, 1.5); g.fillRect(0, 103, 128, 1.5); g.fillStyle = '#facc15'; g.fillRect(16, 65, 64, 2);
  } else if (kind === 'pitchgrass') {
    fill('#6fa55a'); let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.8 ? 'rgba(190,150,95,.5)' : 'rgba(30,70,20,.2)'; g.fillRect(r() * 128, r() * 128, 2, 2 + r() * 3); }
  } else if (kind === 'track') {
    fill('#b4442f'); g.fillStyle = '#f5f5f4'; for (let y = 0; y < 128; y += 32) g.fillRect(0, y, 128, 2);
  } else if (kind === 'pitch') {
    // Drawn once for the whole pitch (no repeat): mown stripes and markings.
    c.width = 960; c.height = 680; g.scale(2, 2);
    for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#4f9d43' : '#5aad4c'; g.fillRect(i * 40, 0, 40, 340); }
    g.strokeStyle = '#f8fafc'; g.lineWidth = 4; g.strokeRect(14, 14, 452, 312); g.beginPath(); g.moveTo(240, 14); g.lineTo(240, 326); g.stroke();
    g.beginPath(); g.arc(240, 170, 46, 0, 7); g.stroke(); g.strokeRect(14, 100, 60, 140); g.strokeRect(406, 100, 60, 140);
  } else fill('#ccc');
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = kind === 'pitch' ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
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
    shared = new THREE.WebGLRenderer({ stencil: true, antialias: true });
    shared.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.5 : 2));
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

export function mountInterior(host, type, { alone = false, present = [], yard = null, lives = null, party = null, onHome = null, live, others, place, onPlayer, onStation, onExit, onStopAction, onActions, onDecorate, onRooms, onTalk, talkingTo, onLeaveTalk, onEvent, arrive = null, lines = [], guests = [], appearance, gender = null, wallColor, fullscreen = false, room = null, area = null, house = null, household = null, car = null, vip = true, visitor = false, env = null, playerName = '',  sound = null } = {}) {
  let plan = planFor(type, { yard, vip, room, area, visitor, house, household, car, alone });
  host.replaceChildren();
  if (!plan) return { dispose() {} };
  const W = plan.w || PLAN_W, D = plan.d || PLAN_D, big = W > PLAN_W, frame = plan.alone ? plan.frame : null, fcx = frame ? (frame[0] + frame[2]) / 2 : 0, fcz = frame ? (frame[1] + frame[3]) / 2 : 0;
  // Floors you can go up and down to: a hostel room by itself has none.
  const levels = plan.floors.filter((f) => f.rooms.length).length;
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
  const zoomIn = document.createElement('button'); zoomIn.className = 'iz'; zoomIn.textContent = '＋'; zoomIn.setAttribute('aria-label', 'Zoom in');
  const zoomOut = document.createElement('button'); zoomOut.className = 'iz'; zoomOut.textContent = '−'; zoomOut.setAttribute('aria-label', 'Zoom out');
  const turn = document.createElement('button'); turn.className = 'interior-turn'; turn.textContent = '⟳'; turn.setAttribute('aria-label', 'Turn the building');
  const topView = document.createElement('button'); topView.textContent = 'Top'; topView.setAttribute('aria-label', 'Toggle top-down view');
  const viewBtn = document.createElement('button'); viewBtn.className = 'interior-view'; viewBtn.textContent = '👤 Inside'; viewBtn.setAttribute('aria-label', 'Switch to the close-up camera behind you');
  hud.append(floorTag, viewBtn, zoomIn, zoomOut, turn, topView);
  if (onDecorate) { const b = document.createElement('button'); b.className = 'interior-view interior-decorate'; b.textContent = '🛋️ Decorate'; b.setAttribute('aria-label', 'Decorate your home'); b.onclick = () => onDecorate(); viewBtn.after(b); }
  if (onHome) { const b = document.createElement('button'); b.className = 'interior-view interior-home'; b.textContent = '🛏️ My room'; b.setAttribute('aria-label', 'See just your room'); b.onclick = () => onHome(); viewBtn.after(b); }
  if (sound) {
    const mute = document.createElement('button'), show = () => { mute.textContent = sound.isMuted() ? '🔇' : '🔊'; mute.setAttribute('aria-label', sound.isMuted() ? 'Turn sound on' : 'Turn sound off'); };
    mute.className = 'interior-mute'; mute.onclick = () => { sound.setMuted(!sound.isMuted()); show(); }; show(); hud.append(mute);
  }
  // At home by yourself: one button for the other floor, and the rest is in the ⋯ menu.
  const upBtn = document.createElement('button'); upBtn.className = 'interior-up';
  if (frame && levels > 1) { upBtn.onclick = () => { if (occupied()) { status.textContent = 'Finish your current action first.'; return; } const to = me.floor ? 0 : 1; if (pending) cancelApproach(); me.path = []; me.after = null; selected = null; hideRooms(); onRooms?.(); setFloor(to); status.textContent = `${plan.floors[to].name || 'Downstairs'}.`; }; hud.insertBefore(upBtn, turn); }
  stage.append(canvas, hud);
  const status = document.createElement('p'); status.className = 'interior-note'; status.setAttribute('aria-live', 'polite'); status.textContent = arrive === 'home' ? (plan.home ? frame ? 'Home. Tap anything to use it.' : 'You are home.' : 'Look round every room, then open House Agent.') : plan.town ? `You're in ${plan.town}. Walk down the street and look around.` : plan.visitor ? 'Visitors can stay in the lobby. Tap Go outside to leave.' : fullscreen && !plan.outdoor ? 'Tap a room’s name to go there. Tap Go outside to leave.' : 'You came in through the front door.';
  const floorsBar = document.createElement('div'); floorsBar.className = 'interior-stations interior-floors';
  const controls = document.createElement('div'); controls.className = 'interior-stations';
  let rooms, shortNames = null, hush = null, hideRooms = () => false;
  if (fullscreen) {
    // Full-screen mode: the 3D view fills the host and the controls float over it.
    stage.classList.add('full');
    const side = document.createElement('div'); side.className = 'interior-side';
    const corner = document.createElement('div'); corner.className = 'interior-corner';
    side.append(floorsBar, controls);
    status.classList.add('interior-status');
    stage.append(side, corner, status);
    // The room list is tucked behind a small "Rooms" button so the room stays in view (like LagosLife).
    {
      side.classList.add('tucked');
      rooms = document.createElement('button'); rooms.className = 'interior-rooms-btn'; rooms.textContent = plan.town ? '🗺 Places' : '🗺 Rooms';
      const header = document.createElement('div'); header.className = 'actions-head';
      const title = document.createElement('b'); title.textContent = 'Where to?';
      const close = document.createElement('button'); close.className = 'actions-close';
      close.textContent = '✕'; close.setAttribute('aria-label', 'Close rooms');
      header.append(title, close); side.prepend(header);
      side.id = 'room-choices';
      rooms.setAttribute('aria-controls', side.id);
      rooms.setAttribute('aria-expanded', 'false');
      hideRooms = () => {
        if (side.classList.contains('tucked')) return false;
        side.classList.add('tucked');
        rooms.setAttribute('aria-expanded', 'false');
        return true;
      };
      close.onclick = () => { hideRooms(); rooms.focus({ preventScroll: true }); };
      rooms.onclick = () => {
        if (me.aisle) return returnToBuilding();
        if (hideRooms()) return;
        onRooms?.();
        side.classList.remove('tucked');
        side.scrollTop = 0;
        rooms.setAttribute('aria-expanded', 'true');
      };
      controls.addEventListener('click', (e) => { if (e.target.closest('button')) hideRooms(); });
      corner.append(rooms);
    }
    host.append(stage);
    host._corner = corner;
    // Phones show the picture and one short word (compact.css). The full text stays for bigger screens.
    const SHORT = { 'Go outside': 'Exit', 'Leave class': 'Leave' }, tell = () => { for (const b of stage.querySelectorAll('.interior-corner button, .interior-view')) { const [icon, ...rest] = b.textContent.split(' '), word = rest.join(' '), short = SHORT[word] || word; if (b.dataset.short !== short) { b.dataset.icon = icon; b.dataset.short = short; } } };
    shortNames = new MutationObserver(tell); shortNames.observe(corner, { childList: true, characterData: true, subtree: true }); shortNames.observe(hud, { childList: true, characterData: true, subtree: true });
  } else host.append(note, stage, status, floorsBar, controls);

  // ---------- scene ----------
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#cfe6f1');
  const camera = new THREE.OrthographicCamera(-10, 10, 6, -6, 0.1, 200);
  // Close-up "Inside" camera: follows behind your character at head height.
  const pcam = new THREE.PerspectiveCamera(55, 1.6, 0.05, 90);
  let inside = false;
  const activeCam = () => (inside ? pcam : camera);
  const hemi = new THREE.HemisphereLight('#ffffff', '#6d8f5f', 1.5); scene.add(hemi);
  const DAY = new THREE.Color('#cfe6f1'), NIGHT = new THREE.Color('#0d1a2c');
  const sun = new THREE.DirectionalLight('#fff6e5', 1.9); sun.position.set(9, 20, 12); sun.castShadow = !plan.club; // coloured club light casts no sun shadows, which also keeps phones fast
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 }); sun.shadow.bias = -0.0008;
  scene.add(sun, sun.target);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(frame ? Math.hypot(frame[2] - frame[0], frame[3] - frame[1]) * 0.72 : plan.yard ? 32 : big ? W * 0.85 : 19, 48), mat(plan.club ? '#15101f' : '#86b86f')); own.geos.push(ground.geometry);
  ground.rotation.x = -Math.PI / 2; ground.position.set(fcx, -0.06, fcz); ground.receiveShadow = true; scene.add(ground);
  const paveTex = PAVING().clone(); paveTex.repeat.set((W + 3) / 2, (D + 3) / 2); paveTex.needsUpdate = true; own.texs.push(paveTex);
  const paveMat = new THREE.MeshStandardMaterial({ map: paveTex, color: '#c9b9a2', roughness: 0.9 }); own.mats.push(paveMat);
  const pave = frame ? box(frame[2] - frame[0] + 1.6, 0.1, frame[3] - frame[1] + 1.6, paveMat) : box(W + 3, 0.1, D + 3, paveMat); pave.position.set(fcx, -0.05, fcz); pave.castShadow = false; scene.add(pave);
  if (!frame || plan.gate) { const walk = box(1.8, 0.1, frame ? 3 : 5, paveMat); walk.position.set(frame ? plan.gate.x : plan.entrance, -0.04, frame ? frame[3] + 1.8 : D / 2 + 3.5); walk.castShadow = false; scene.add(walk); }
  // A home by itself keeps the grass round it clear, so nothing stands in front of it.
  if (!frame) for (const [x, z] of plan.yard ? [[-11.5, 8.5], [11.5, 8.5]] : [[-11.5, 8.5], [11.5, 8.5], [-12.5, -6], [12.5, -5], [-6, -9.5], [7, -9.8]]) {
    const t = new THREE.Group(); const k = box(0.3, 1.4, 0.3, '#6b4423'); k.position.y = 0.7; t.add(k);
    for (const [dx, dy, r] of [[0, 2.0, 1.0], [0.4, 2.5, 0.7], [-0.4, 2.4, 0.75]]) { const geo = new THREE.SphereGeometry(r, 10, 8); own.geos.push(geo); const b = new THREE.Mesh(geo, mat('#2f7d32')); b.position.set(dx, dy, 0); b.castShadow = true; t.add(b); }
    t.position.set(x * W / PLAN_W, 0, z * D / PLAN_D); scene.add(t);
  }
  const mat3 = new THREE.Group();
  const doormat = box(1.6, 0.03, 0.9, '#166534'); doormat.position.set(frame ? (plan.gate || plan.start).x : plan.entrance, 0.02, frame ? frame[3] + 0.6 : D / 2 + 0.6); doormat.userData.exit = true; mat3.add(doormat);
  const exitTag = textSprite('EXIT ↓', { bg: 'rgba(22,101,52,.92)', h: 0.45 }); exitTag.position.set(doormat.position.x, 1.1, doormat.position.z + 0.1); mat3.add(exitTag);
  scene.add(mat3);
  // The way out, seen from inside. The close-up view has no other sign of it.
  const wayOut = textSprite('🚪 WAY OUT', { bg: '#15803d', h: 0.42 }); wayOut.position.set(plan.entrance, 1.95, D / 2 - 0.1); wayOut.userData.exit = true; wayOut.visible = false; if (onExit && !plan.outdoor && !frame) scene.add(wayOut);
  // A name over every doorway, readable from both sides. Tap it to go in.
  const showDoors = !plan.town && !plan.outdoor && !frame;
  const doorSigns = showDoors ? plan.floors.flatMap((f, fi) => doorsOf(f).flatMap((d) => d.sides.map((room, k) => {
    const s = textSprite(room.name.replace(/ · yours$/, ' (yours)'), { bg: room.own ? '#a16207' : '#0f5b4d', h: 0.36 }); s.position.set(d.x, 1.95, d.z); s.visible = false; s.userData.goRoom = { room, floor: fi }; s.userData.from = d.sides[1 - k]; scene.add(s); return s;
  }))) : [];

  const innerColour = plan.club ? CLUBS[type].wall : WALL_COLOURS[type] || '#d6d3cc';
  const outerColour = plan.club ? innerColour : plan.outdoor ? '#cfc6b8' : wallColor || '#efe7da';
  const OUT_H = plan.outdoor ? 1.5 : plan.club ? 4.4 : OUTER_H;
  const capMat = mat('#3a3f44');
  const boxGeo1 = new THREE.BoxGeometry(1, 1, 1); own.geos.push(boxGeo1);
  const PROXY = new THREE.MeshBasicMaterial({ visible: false }); own.mats.push(PROXY);

  const ringGeo = new THREE.RingGeometry(0.28, 0.4, 24); own.geos.push(ringGeo);
  const bulbGeo = new THREE.SphereGeometry(0.12, 10, 8); own.geos.push(bulbGeo);
  const bulbOff = new THREE.MeshBasicMaterial({ color: '#6b6458' }), bulbOn = new THREE.MeshBasicMaterial({ color: '#fff3c4' }); own.mats.push(bulbOff, bulbOn);
  function addMarker(g, markers, s) {
    const m = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({ color: '#22c55e', transparent: true, opacity: 0.85, side: THREE.DoubleSide }); own.mats.push(ringMat);
    const ring = new THREE.Mesh(ringGeo, ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; m.add(ring);
    const pin = textSprite('●', { bg: 'rgba(0,0,0,0)', fg: '#22c55e', h: 0.35, size: 40 }); pin.position.y = 2.4; m.add(pin);
    m.position.set(s.at[0], 0.04, s.at[1]); m.userData.station = s.id; m.userData.marker = { ring, ringMat, pin };
    g.add(m); markers.set(s.id, m);
  }
  // Exterior sides are grouped so the ones facing the camera can drop to a low cutaway.
  const sides = { front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0] };
  const sideOf = (p) => (p.z1 === p.z2 ? (p.z1 > fcz ? 'front' : 'back') : (p.x1 > fcx ? 'right' : 'left'));

  const boards = [];
  const floors = plan.floors.map((floor, fi) => {
    const g = new THREE.Group(); g.visible = fi === 0;
    const full = {}, low = {}, st = new THREE.Group(), headers = new THREE.Group(); g.add(st, headers);
    for (const k of Object.keys(sides)) { full[k] = new THREE.Group(); low[k] = new THREE.Group(); g.add(full[k], low[k]); }
    // Room floors.
    for (const room of floor.rooms) {
      const [x1, z1, x2, z2] = room.rect, w = x2 - x1, d = z2 - z1;
      const t = floorTexture(room.floor).clone(); t.needsUpdate = true; own.texs.push(t);
      if (room.floor === 'road' || room.floor === 'highway') t.repeat.set(w / 4, 1);
      else if (room.floor !== 'pitch') t.repeat.set(room.floor === 'checker' ? w / 1.2 : w / 2, room.floor === 'checker' ? d / 1.2 : d / 2);
      const m = new THREE.MeshStandardMaterial({ map: t, roughness: room.floor === 'checker' || room.floor === 'blue' ? 0.45 : 0.85 }); own.mats.push(m);
      const slab = box(w, 0.08, d, m); slab.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2); slab.castShadow = false; slab.userData.floorSlab = true; st.add(slab);
      if (!room.small) { const label = textSprite(room.name, { h: plan.town ? 0.75 : frame ? 0.62 : big ? 0.5 : 0.38 }); label.position.set((x1 + x2) / 2, INNER_H + 0.55, (z1 + z2) / 2 + (d > 6 ? 0 : -0.2)); label.userData.label = true; label.userData.station = roomStation(floor, label.position)?.id; g.add(label); }
    }
    for (const { rect: [x1, z1, x2, z2], floor: kind } of floor.outside || []) {
      const t = floorTexture(kind).clone(); t.needsUpdate = true; t.repeat.set((x2 - x1) / 4, 1); own.texs.push(t);
      const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); own.mats.push(m);
      const slab = box(x2 - x1, 0.08, z2 - z1, m); slab.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2); slab.castShadow = false; st.add(slab);
    }
    // Houses on the edge of town.
    if (floor.traffic) for (const [z, h0, n] of [[-D / 2 - 4, 2.6, 9], [D / 2 + 5, 2, 8]]) for (let i = 0; i < n; i++) {
      const w = 4 + (i * 5) % 3, h = h0 + (z < 0 ? (i * 7) % 3 * 0.9 : 0), hx = (i + 0.5) * (W + 20) / n - W / 2 - 10;
      const b = box(w, h, 3.4, ['#e8dcc6', '#d9c7a8', '#c9d6cf', '#e5c9a5'][i % 4]); b.position.set(hx, h / 2, z); st.add(b);
      const roof = box(w + 0.5, 0.18, 3.9, ['#8b3a2b', '#475569', '#7c5a3a'][i % 3]); roof.position.set(hx, h + 0.09, z); st.add(roof);
      for (const dx of [-w / 4, w / 4]) { const pane = box(0.7, 0.7, 3.46, '#33434f'); pane.position.set(hx + dx, h * 0.6, z); st.add(pane); }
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
        if (p.door) { if (!plan.outdoor) mk(OUT_H - 2.15, headers, outerColour, 2.15); } else {
          mk(OUT_H, full[side], outerColour); mk(LOW_H, low[side], outerColour);
          for (let s = 1.2; !plan.outdoor && !plan.club && s < len - 0.8; s += 3) {
            const pane = box(horiz ? 1.1 : WALL + 0.04, 0.8, horiz ? WALL + 0.04 : 1.1, '#9fd3ea', { transparent: true, opacity: 0.6, roughness: 0.1 });
            const at = (horiz ? Math.min(p.x1, p.x2) : Math.min(p.z1, p.z2)) + s + 0.55;
            pane.position.set(horiz ? at : cx, 1.55, horiz ? cz : at); pane.castShadow = false; full[side].add(pane);
            const sill = box(horiz ? 1.2 : WALL + 0.1, 0.06, horiz ? WALL + 0.1 : 1.2, '#f8fafc'); sill.position.set(pane.position.x, 1.12, pane.position.z); full[side].add(sill);
          }
        }
      } else if (p.door && p.h) {
        // gap in a low fence: nothing to draw
      } else if (p.door) {
        mk(INNER_H - 2.05, headers, innerColour, 2.05);
        const leaf = box(0.06, 2.0, Math.min(0.85, len - 0.15), '#6b3f1d'); const hinge = horiz ? Math.min(p.x1, p.x2) + 0.05 : Math.min(p.z1, p.z2) + 0.05;
        if (horiz) { leaf.rotation.y = 0; leaf.position.set(hinge, 1.0, cz + 0.42); } else { leaf.rotation.y = Math.PI / 2; leaf.position.set(cx + 0.42, 1.0, hinge); }
        st.add(leaf);
      } else mk(p.h || INNER_H, st, plan.club ? (p.h ? '#3b1f63' : innerColour) : p.h ? '#e5e7eb' : innerColour);
    }
    // Signboards over the shops on a street.
    for (const [text, x, z, w, front, posts] of floor.signs || []) {
      const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * 0.62 / w);
      const d = c.getContext('2d'); d.fillStyle = '#0f5b4d'; d.fillRect(0, 0, c.width, c.height);
      d.strokeStyle = '#f6c945'; d.lineWidth = 6; d.strokeRect(5, 5, c.width - 10, c.height - 10);
      let px = c.height * 0.56; d.font = `700 ${px}px system-ui, sans-serif`;
      const wide = d.measureText(text).width; if (wide > 460) { px *= 460 / wide; d.font = `700 ${px}px system-ui, sans-serif`; }
      d.fillStyle = '#fffaf0'; d.textAlign = 'center'; d.textBaseline = 'middle'; d.fillText(text, 256, c.height / 2 + 2);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; own.texs.push(tex);
      const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.18 }); own.mats.push(face);
      const board = box(w, 0.62, 0.08, face), y = posts ? 2.45 : 2.2; board.position.set(x, y, z + (front ? -0.16 : 0.16)); g.add(board); boards.push(board);
      if (posts) for (const side of [-1, 1]) { const post = box(0.1, y, 0.1, '#6b4423'); post.position.set(x + side * (w / 2 - 0.1), y / 2, z); st.add(post); }
    }
    // Furniture. `things` are the ones you can touch, each with the space it fills (see touch.js).
    const things = [];
    floor.items.forEach((it, i) => {
      if (it[5] === 'own') return; // the player's room is built separately so it can change
      const [kind, x, z, rot = 0, sid] = it;
      const o = buildItem(kind, i + fi * 100); o.position.set(x, 0.04, z); o.rotation.y = rot * Math.PI / 180;
      st.add(o); if (touchable(kind)) things.push({ it, box: new THREE.Box3().setFromObject(o).expandByScalar(.07) });
      if (sid) {
        // Invisible tap target: the furniture itself is merged into static batches below.
        const f = footprint(it), hgt = kind.startsWith('stairs') ? 1.4 : kind === 'rug' || kind === 'cone' || kind === 'ball' ? 0.3 : 1.1;
        const hit = new THREE.Mesh(boxGeo1, PROXY); hit.scale.set(f.x2 - f.x1, hgt, f.z2 - f.z1); hit.position.set(x, hgt / 2, z);
        if (sid === 'stairs') hit.userData.stairs = true; else { hit.userData.station = sid; hit.userData.fixture = it; }
        g.add(hit);
      }
    });
    // Station markers.
    const markers = new Map();
    for (const s of floor.stations) addMarker(g, markers, s);
    // People.
    // Party guests dance and gist in the hostel lobby or the lodge yard.
    const GUEST_SPOTS = type === 'lodge' ? [[2.0, 2.0], [3.2, 2.8], [1.4, 3.6], [4.2, 1.6], [2.6, 4.4], [3.8, 4.0]] : [[-1.0, 3.0], [0.6, 2.4], [1.8, 3.6], [-0.4, 4.6], [1.0, 4.9], [-1.8, 2.0]];
    const [gx, gz] = plan.shift || [0, 0];
    const guestRows = fi === 0 && (type === 'hostel' || type === 'lodge') ? guests.slice(0, 6).map((n, k) => [GUEST_SPOTS[k][0] + gx, GUEST_SPOTS[k][1] + gz, (k * 67) % 360, 'stand', 'student', k % 2 ? 'cheer' : 'chat', npcLook(genderFor(n), lookSeed(n))]) : [];
    const rows = [...(floor.people || []), ...(fi === 0 ? extraPeople(type) : []), ...guestRows, ...(floor.strollers || []).map((w) => [strollAt(w, 0).x, w.z, 90, 'stand', 'student', 'stroll'])];
    const firstStroller = rows.length - (floor.strollers || []).length;
    // The lines at the taps. The yard is not drawn from a home by itself.
    const inLine = plan.yard && !fi && !frame ? yard.crowd || 0 : 0, lineFrom = rows.length;
    for (let i = 0; i < inLine; i++) rows.push([TAPS[i % 5].x, -17 + Math.floor(i / 5), 180, 'stand', 'student', 'queue']);
    // Next door plays music at night: the one who plays it and their friends, dancing in Room 103.
    if (party && fi === 1 && type === 'hostel' && !frame) for (const [i, [x, z, rot]] of [[10.0, 6.6, 220], [6.9, 5.2, 60], [9.8, 4.6, 300], [8.0, 3.6, 10]].entries()) rows.push([x, z, rot, 'stand', 'student', 'dance', { party: true, name: i ? null : party.who }]);
    // A change of venue uses the existing hall, reading room or Senate lobby.
    const visitors = rows.length;
    if (!fi && type === 'sug') rows.push([-7.5, 0, 90, 'stand', 'lecturer']);
    if (!fi && type === 'library') rows.push([-3, 0, 270, 'stand', 'lecturer']);
    if (!fi && type === 'senate') rows.push([1.9, 1.2, 180, 'stand', 'lecturer', 'idle'],
      [1.8, 3, 180, 'stand'], [.6, 3, 180, 'stand'], [-.6, 3, 180, 'stand']);
    // Some of the students you know are here too. They take the place of somebody in the background.
    const known = fi ? [] : [...present], res = own;
    const person = ([x, z, rot, pose, role, act, kit], i, own) => {
      const n = (i * 7 + fi * 3 + type.length) % SHIRTS.length;
      const { gender: kitGender, party: dancer, name: called, ...look } = kit || {};
      const id = own || `${type}:${area || ''}:${fi}:${i}`, gender = role === 'mamagate' || role === 'hostess' ? 'female' : role === 'bouncer' ? 'male' : kitGender || (lives && type === 'hostel' && (!role || role === 'student') ? lives : genderOf(id)); // only its own students live in a hostel
      const plain = !own && !kit && pose !== 'pray' && pose !== 'kneel' && pose !== 'lie' && act !== 'stroll' && (!role || role === 'student' || role === 'clubber') && type !== 'lodge', at = plain ? known.findIndex((k) => studentBy(k)?.gender === gender) : -1, me20 = called ? studentBy(called) : at >= 0 ? studentBy(known.splice(at, 1)[0]) : null;
      const ch = makeCharacter();
      applyCharacterAppearance(ch, me20 ? me20.look : { ...npcLook(gender, act === 'queue' ? lookSeed(id) : n * 2 + i + fi * 5 + type.length * 7), ...(['clubber', 'bouncer', 'dj', 'hostess', 'bartender'].includes(role) ? partyLook(role, gender, i) : {}), ...look });
      if (pose === 'pray' || pose === 'kneel') posePrayer(ch, pose === 'pray' ? 0 : null);
      ch.scale.setScalar(SCALE); ch.position.set(x, 0.04, z); ch.rotation.y = rot * Math.PI / 180;
      if (pose === 'sit') ch.position.y = 0.04 + poseSit(ch) * SCALE;
      // Fans sit on the stand tiers, not on chair height.
      if (pose === 'sit' && type === 'sports' && onStands(x)) ch.position.y += standSeat(x) - 0.537;
      if (pose === 'lie') { ch.rotation.set(-Math.PI / 2, 0, 0); ch.position.set(x, 0.92, z + 0.72); }
      const r = roleOf(role || (type === 'lodge' ? 'neighbour' : 'student'));
      if (r === 'mamagate') { applyCharacterAppearance(ch, normaliseAppearance(MAMA.appearance)); if (pose === 'sit') ch.position.y = 0.04 + poseSit(ch) * SCALE; }
      ch.userData.npc = { id: me20 ? 'known:' + me20.name : id, gender, name: r === 'mamagate' ? MAMA.name : me20?.name || backgroundName(id, gender), role: r, title: ROLES[r].title, floor: fi, index: i };
      // Somebody you may know has their name over them, as they do outside.
      if (me20) { const tag = makeLabel(me20.name, { size: 40, scale: .34, depthTest: true, bg: 'rgba(122,74,30,.9)' }); tag.position.y = 2.75; ch.add(tag); res.mats.push(tag.material); res.texs.push(tag.material.map); }
      g.add(ch);
      return { ch, x, z, rot, pose, visitor: !own && i >= visitors, stroll: floor.strollers?.[i - firstStroller], phase: i * 1.7, npc: ch.userData.npc, act: act || defaultAct(type, pose, role, i), baseY: ch.position.y, look: kit, dancer };
    };
    // Someone at a computer sits on its chair, facing the screen.
    for (const r of rows) if (r[3] === 'sit') { const d = floor.items.find((i) => i[0] === 'pcdesk' && Math.hypot(i[1] - r[0], i[2] - r[1]) < .75); if (d) { const a = (d[3] || 0) * Math.PI / 180; r[0] = d[1] - Math.sin(a) * .3; r[1] = d[2] - Math.cos(a) * .3; r[2] = d[3] || 0; r[5] ??= 'write'; } }
    const people = rows.map((r, i) => person([...r], i)), nav = buildNav(plan, fi);
    const taps = plan.yard && !fi && !frame ? waterYard({ group: g, people: people.slice(lineFrom, lineFrom + inLine), scale: SCALE, own }) : null;
    mergeStatic(st, own); mergeStatic(headers, own); for (const k of Object.keys(sides)) { mergeStatic(full[k], own); mergeStatic(low[k], own); }
    freezeStatic(g);
    for (const p of people) p.ch.traverse((c) => { c.matrixAutoUpdate = true; });
    // A live five-a-side match on the sports complex pitch.
    // Games already going on when you walk in: Ludo in the common room, chess, table tennis, snooker.
    const live = []; let tables = 0, cues = 0;
    for (const it of floor.items) {
      const act = it[0] === 'gametable' ? (type === 'hostel' ? 'ludo' : ['chess', 'draughts', 'ayo'][tables++ % 3]) : it[0] === 'tabletennis' ? 'tennis' : it[0] === 'snooker' ? 'pool' : null;
      const L = act && planScene(act, { floor, nav, from: { x: it[1], z: it[2] }, item: it, alone: true }); if (!L) continue;
      const seats = L.seats; L.seats = act === 'pool' && cues++ > 1 ? [] : act === 'ludo' ? seats.slice(0, -1) : seats;
      const cast = L.seats.map((s, k) => {
        let p = people.find((q) => !q.staged && !q.stroll && q.role !== 'seller' && ['sit', 'stand'].includes(q.pose) && Math.hypot(q.x - s.x, q.z - s.z) < 1.3);
        if (!p) { p = person([s.x, s.z, s.rot * 180 / Math.PI, L.sit ? 'sit' : 'stand', 'student'], people.length + k * 5, `${type}:${area || ''}:${fi}:${act}${it[1]},${it[2]}:${k}`); people.push(p); }
        p.staged = true; p.act = 'scene'; p.x = s.x; p.z = s.z; p.rot = s.rot * 180 / Math.PI; return p;
      });
      const S = createScene(L, { parent: g, scale: SCALE, makePerson: (k) => cast[k].ch }); for (const s of seats.slice(L.seats.length)) if (s.stool) S.stool(s);
      live.push({ S, cast, it, act, from: Math.random() * 40 });
    }
    const players = people.filter((p) => p.act === 'play');
    const match = players.length >= 2 ? football(g, players, SCALE) : null;
    for (const m of markers.values()) m.traverse((c) => { c.matrixAutoUpdate = true; });
    // Ceiling lights for each room: dark at night and during power cuts.
    // A street has more rooms than lights, so its lights move to the places nearest to you.
    const spots = big ? [...floor.rooms.filter((r) => !r.small && r.lamp !== false).map(({ rect: [x1, z1, x2, z2] }) => ({ x: (x1 + x2) / 2, y: 2.15, z: (z1 + z2) / 2 })),
      ...floor.items.filter((i) => i[0] === 'streetlight').map((i) => ({ x: i[1], y: 3.2, z: i[2] + 0.8 }))] : null;
    // Cars, buses, okadas and kekes.
    const traffic = floor.traffic ? makeTraffic(floor.traffic, W) : null;
    const vehicles = traffic ? traffic.cars.map((c, i) => { const v = new THREE.Group(); v.add(buildItem(c.kind, i + 3)); mergeStatic(v, own); v.rotation.y = c.dir * Math.PI / 2; v.position.set(c.x, 0.04, c.z); g.add(v); return v; }) : [];
    const lamps = floor.rooms.filter((r) => !r.small && r.lamp !== false).slice(0, 7).map((r) => {
      const [x1, z1, x2, z2] = r.rect, light = new THREE.PointLight('#ffd59a', 0, 9, 1.4);
      light.position.set((x1 + x2) / 2, 2.15, (z1 + z2) / 2); g.add(light);
      const bulb = new THREE.Mesh(bulbGeo, bulbOff); bulb.position.copy(light.position); g.add(bulb);
      return { light, bulb };
    });
    const ownG = new THREE.Group(); g.add(ownG);
    scene.add(g);
    return { g, full, low, things, ownThings: [], headers, markers, people, lamps, spots, traffic, vehicles, ownG, match, live, nav, taps };
  });

  // ---------- the player's own room (rebuilt when they redecorate) ----------
  function buildOwn(fi) {
    const F = floors[fi], f = plan.floors[fi], ownRoom = f.rooms.find((r) => r.own);
    if (F.ownRes) { for (const o of F.ownRes.objs) o.parent?.remove(o); F.ownRes.geos.forEach((x) => x.dispose()); F.ownRes.mats.forEach((x) => x.dispose()); }
    const res = F.ownRes = { objs: [], geos: [], mats: [] }; F.pieces = new Map(); F.ownThings = [];
    const put = (o, parent = F.ownG) => { parent.add(o); res.objs.push(o); };
    f.items.forEach((it, i) => {
      if (it[5] !== 'own') return;
      const [kind, x, z, rot = 0, sid] = it;
      let o;
      if (kind.startsWith('own:') || kind.startsWith('art:')) {
        o = roomModel(furnitureById(kind.slice(4)));
        if (kind.startsWith('art:')) { const flat = o; for (const c of flat.children) c.position.z += 2.41; } // drawn against its wall
        o.traverse((c) => { if (c.isMesh) { c.castShadow = c.receiveShadow = true; res.geos.push(c.geometry); for (const m of [].concat(c.material)) res.mats.push(m); } });
      } else { o = buildItem(kind, i + fi * 100); if (o.children.length > 6) mergeStatic(o, res); }
      const y = 0.04 + (thingById(kind.slice(2))?.y || 0);
      o.position.set(x, y, z); o.rotation.y = rot * Math.PI / 180; put(o);
      if (it[6]) F.pieces.set(it[6], { o, it, y });
      if (touchable(kind)) F.ownThings.push({ it, box: new THREE.Box3().setFromObject(o).expandByScalar(.07) });
      if (sid) {
        const fp = footprint(it), hgt = 1.1, hit = new THREE.Mesh(boxGeo1, PROXY);
        hit.scale.set(Math.max(0.4, fp.x2 - fp.x1), hgt, Math.max(0.4, fp.z2 - fp.z1)); hit.position.set(x, hgt / 2, z); hit.userData.station = sid; hit.userData.fixture = it; put(hit);
      }
    });
    // Every room of your home in the walls and floor you chose for it (Decorate, Walls or Floors).
    const pieces = room ? wallPieces(f, fi === 0 ? plan.entrance : null) : [], off = WALL / 2 + 0.012;
    for (const q of room ? f.rooms.filter(canStyle) : []) {
      const [x1, z1, x2, z2] = q.rect, key = styleKey(q, fi), floor = floorById(floorIn(room, key)), paint = PAINTS.find((w) => w.id === wallIn(room, key)) || (q === ownRoom ? PAINTS[0] : null);
      if (floor?.kind) {
        const t = floorTexture(floor.kind).clone(), size = { checker: 1.2, marble: 3, blackmarble: 3 }[floor.kind] || 2; t.repeat.set((x2 - x1) / size, (z2 - z1) / size); t.needsUpdate = true;
        const fm = new THREE.MeshStandardMaterial({ map: t, color: floor.tint, roughness: /marble|checker/.test(floor.kind) ? .32 : .8 }), geo = new THREE.BoxGeometry(x2 - x1 - WALL, .012, z2 - z1 - WALL); res.mats.push(fm); res.geos.push(geo, t);
        const slab = new THREE.Mesh(geo, fm); slab.position.set((x1 + x2) / 2, .046, (z1 + z2) / 2); slab.receiveShadow = true; slab.userData.floorSlab = true; put(slab);
      }
      if (!paint) continue;
      const pm = new THREE.MeshStandardMaterial({ color: paint.color, roughness: 0.95 }); res.mats.push(pm);
      const panel = (len, h, horiz, x, z, parent) => { const geo = new THREE.BoxGeometry(horiz ? len : 0.02, h, horiz ? 0.02 : len); res.geos.push(geo); const m = new THREE.Mesh(geo, pm); m.position.set(x, h / 2 + 0.04, z); m.receiveShadow = true; put(m, parent); };
      for (const p of pieces) {
        if (p.door) continue;
        const horiz = p.z1 === p.z2;
        const [a, b] = horiz ? [Math.max(Math.min(p.x1, p.x2), x1), Math.min(Math.max(p.x1, p.x2), x2)] : [Math.max(Math.min(p.z1, p.z2), z1), Math.min(Math.max(p.z1, p.z2), z2)];
        const edge = horiz ? (p.z1 === z1 ? 1 : p.z1 === z2 ? -1 : 0) : (p.x1 === x1 ? 1 : p.x1 === x2 ? -1 : 0);
        if (!edge || b - a < 0.05) continue;
        const mid = (a + b) / 2, at = (horiz ? p.z1 : p.x1) + edge * off, X = horiz ? mid : at, Z = horiz ? at : mid;
        if (p.outer) { const side = sideOf(p); panel(b - a, OUT_H - 0.05, horiz, X, Z, F.full[side]); panel(b - a, LOW_H - 0.05, horiz, X, Z, F.low[side]); }
        else panel(b - a, (p.h || INNER_H) - 0.05, horiz, X, Z, F.ownG);
      }
    }
    for (const st of f.stations.filter((x) => x.own)) {
      if (!F.markers.has(st.id)) { addMarker(F.g, F.markers, st); const m = F.markers.get(st.id); m.userData.thing = !!st.thing; m.userData.marker.pin.visible = !inside; }
      F.markers.get(st.id).position.set(st.at[0], 0.04, st.at[1]);
    }
    // Markers whose spot has moved to another floor, or whose machine was put away.
    for (const [id, m] of F.markers) m.visible = !deco && f.stations.some((x) => x.id === id);
  }
  let deco = null; // decorating: see below
  const movable = (fi) => plan.floors[fi].rooms.some((r) => r.own) || plan.floors[fi].items.some((i) => i[5] === 'own') || !!room && plan.floors[fi].rooms.some(canStyle);
  floors.forEach((F, fi) => { if (movable(fi)) buildOwn(fi); });

  // Player avatar.
  const player = makeCharacter({ shirt: appearance?.shirt || '#15803d' });
  if (appearance) applyCharacterAppearance(player, appearance);
  const peers=live && createCrowd(scene,SCALE,8);
  const presence=()=>indoorPresence(place,me.floor,plan.floors[me.floor].rooms,player.position,player.rotation.y,!!attendingClass,household?.id);
  // Open floor in the shared rooms downstairs, where students whose players are away can stand.
  // The same inside a shared house, for roommates whose players are away.
  let houseFloor=null;
  function houseSpots() {
    if (houseFloor) return houseFloor;
    houseFloor=[];
    const {rooms}=plan.floors[0], {nav}=floors[0], from=entryPoint(plan);
    for (const {rect:[x1,z1,x2,z2],plot,name} of rooms) if (plot && /your|parlour|room/i.test(name) && !/^(room|next|corner)/i.test(name)) for (let x=x1+.8;x<x2-.6;x+=.9) for (let z=z1+.8;z<z2-.6;z+=.9)
      if (/^h:/.test(indoorPresence(place,0,rooms,{x,z},0,false,household?.id).place) && [[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]].every(([a,b])=>nav.walkable({x:x+a,z:z+b})) && nav.path(from,{x,z})) houseFloor.push({x,z});
    return houseFloor;
  }
  let openFloor=null;
  function openSpots() {
    if (openFloor) return openFloor;
    openFloor=[];
    const {rooms}=plan.floors[0], {nav}=floors[0];
    for (let x=-W/2+1;x<W/2-1;x+=1.3) for (let z=-D/2+1;z<D/2-1;z+=1.3) {
      if (Math.hypot(x-plan.entrance,z-D/2)<2.5 || !nav.walkable({x,z}) || ![[.4,0],[-.4,0],[0,.4],[0,-.4]].every(([a,b])=>nav.walkable({x:x+a,z:z+b}))) continue;
      if (!indoorPresence(place,0,rooms,{x,z},0).hidden) openFloor.push({x,z});
    }
    return openFloor;
  }
  player.scale.setScalar(SCALE); scene.add(player);
  const youTag = textSprite('You', { bg: 'rgba(22,101,52,.92)', h: 0.32 }); youTag.position.y = 2.25 / SCALE; youTag.scale.multiplyScalar(1 / SCALE); player.add(youTag);
  const lantern = new THREE.PointLight('#ffb54d', 0, 7, 1.3); scene.add(lantern);
  // Clubs: the lights and shows inside, or the building at the end of a town's street.
  const club = plan.club ? createClub(scene, plan, { own, scale: SCALE, nav: floors[0].nav, name: playerName,
    makePerson: (kit, i) => { const ch = makeCharacter(); applyCharacterAppearance(ch, { ...npcLook(kit.gender, i * 7), ...kit }); return ch; } }) : null;
  const palace = plan.clubAt ? createFront(plan.clubAt.id, own) : null;
  if (palace) { palace.position.set(plan.clubAt.x, 0.04, plan.clubAt.z); scene.add(palace); }
  let dusk = 0, minuteNow = 720;
  const start = frame && arrive?.x === undefined ? entryPoint(plan) : arrive === 'gate' && plan.gate ? { x: plan.gate.x, z: plan.gate.z + 1.7 } : arrive === 'home' && plan.gate ? plan.gate : arrive === 'club' && plan.clubAt ? plan.clubAt.door : arrive?.x !== undefined ? arrive : entryPoint(plan);
  const me = { x: start.x, z: start.z, floor: 0, path: [], phase: 0, after: null, pace: big && !frame ? 3.9 : 2.6 };
  player.position.set(me.x, 0.04, me.z); player.rotation.y = arrive === 'gate' && !frame ? 0 : Math.PI; // out of the gate, facing the street

  // ---------- camera ----------
  let az = 0.6, elev = 0.95, zoom = 1, top = false;
  // Tall phone screens: turn the building a little and zoom in so it fills more of the screen.
  if (fullscreen && innerWidth / innerHeight < 0.8) { az = 1.0; zoom = 1.15; }
  if (frame) { az = innerWidth / innerHeight < 0.8 ? 1.12 : 0.6; zoom = 1; }
  function placeCamera() {
    if (deco) return decoCamera();
    const e = top ? 1.45 : elev, r = 40;
    camera.position.set(Math.sin(az) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(az) * Math.cos(e) * r);
    // A street is too long to fit, so the view from above follows you along it.
    const w = canvas.clientWidth || 400, h = canvas.clientHeight || 260, aspect = w / h;
    if (frame) {
      // The whole home, in the middle of what the buttons leave free. Zoomed in, it follows you.
      const halfW = fitHome(frame, az, e, aspect) / zoom, k = Math.max(0, Math.min(1, (zoom - 1.15) / 0.6)), up = h > w ? 0.05 * halfW / aspect : 0;
      const x = fcx + (me.x - fcx) * k + Math.sin(az) * up, z = fcz + (me.z - fcz) * k + Math.cos(az) * up;
      camera.position.x += x; camera.position.z += z; camera.lookAt(x, 0.6, z);
      camera.left = -halfW; camera.right = halfW; camera.top = halfW / aspect; camera.bottom = -halfW / aspect;
    } else {
    if (big) { camera.position.x += me.x; camera.position.z += me.z; camera.lookAt(me.x, 0.6, me.z); } else camera.lookAt(0, 0.6, 0);
    const halfW = Math.max(11.8, 8.6 * aspect) / zoom;
    camera.left = -halfW; camera.right = halfW; camera.top = halfW / aspect; camera.bottom = -halfW / aspect;
    }
    camera.updateProjectionMatrix();
    pcam.aspect = aspect; pcam.updateProjectionMatrix();
    // Drop exterior walls that face the camera so the rooms stay visible (followCamera handles the entrance in close-up).
    const vx = Math.sin(az), vz = Math.cos(az);
    for (const f of floors) for (const [k, [nx, nz]] of Object.entries(sides)) {
      const facing = !inside && (top || nx * vx + nz * vz > 0.25);
      f.full[k].visible = !facing; f.low[k].visible = facing;
    }
  }
  // Decorating: straight down over one of your rooms, with space left at the bottom for the shop.
  function decoCamera() {
    const w = canvas.clientWidth || 400, h = canvas.clientHeight || 260, aspect = w / h, top = Math.min(118, h * 0.2), free = Math.max(140, h - deco.space - top), halfW = Math.max(3.55, 3.7 * w / free) / deco.zoom, halfH = halfW / aspect, e = deco.tilt ? 0.98 : 1.33, dz = ((deco.space - top) / h) * halfH;
    camera.position.set(deco.x, Math.sin(e) * 40, deco.z + dz + Math.cos(e) * 40); camera.lookAt(deco.x, 0, deco.z + dz);
    camera.left = -halfW; camera.right = halfW; camera.top = halfH; camera.bottom = -halfH; camera.updateProjectionMatrix();
    for (const f of floors) for (const k of Object.keys(sides)) { f.full[k].visible = false; f.low[k].visible = true; }
  }
  function resize() {
    const w = Math.max(240, stage.clientWidth || host.clientWidth || 400);
    const h = fullscreen ? Math.max(240, stage.clientHeight || innerHeight) : Math.round(Math.min(Math.max(w * 0.68, 250), innerHeight * 0.55));
    renderer.setSize(w, h, true); placeCamera();
  }
  const ro = new ResizeObserver(resize); ro.observe(stage);

  // ---------- movement ----------
  const stationsOf = (pl) => pl.floors.flatMap((f, floor) => f.stations.map((x) => ({ ...x, floor, floorName: f.name, approach: { x: x.at[0], z: x.at[1] } })));
  // Facilities such as toilets can share an ID across different floors.
  let stations = stationsOf(plan);
  const stationAt = (id, floor = me.floor) => stations.find(s => s.id === id && s.floor === floor);
  let selected = null, pending = null, wide = null;
  const routine = makeRoutine(player, box);
  // ---------- Activities with other people and props (scenes.js) ----------
  // Works out where an activity will happen. A free table is taken first; otherwise you join one in use.
  function stageFor(label, target, from) {
    const act = sceneFor(label); if (!act) return null;
    const fi = target ? target.floor : me.floor, floor = plan.floors[fi], F = floors[fi], within = (p) => floor.rooms.find((r) => p.x >= r.rect[0] && p.x <= r.rect[2] && p.z >= r.rect[1] && p.z <= r.rect[3]), room = within(from);
    const mine = F.live.filter((a) => within({ x: a.it[1], z: a.it[2] }) === room && (a.act === act || TABLE_GAMES[act] && TABLE_GAMES[a.act])), game = mine.find((a) => !a.cast.length) || mine.find((a) => a.act === act) || mine[0];
    const busy = (x, z, r = .6) => F.people.some((p) => p.ch.visible && !game?.cast.includes(p) && Math.hypot(p.ch.position.x - x, p.ch.position.z - z) < r);
    const layout = planScene(act, { floor, nav: F.nav, from, station: target, item: game?.it, busy, match: F.match?.ball.visible ? F.match : null });
    return layout && { layout, game };
  }
  function perform({ layout, game }, action, until) {
    const F = floors[me.floor], act = layout.act, hidden = [];
    // Joining a game that is on: the same people play on, with you in one of the seats.
    if (game) { game.S.group.visible = false; hidden.push(() => { game.S.group.visible = true; }); }
    const names = [], S = createScene(layout, { parent: F.g, scale: SCALE, makePerson: (k) => {
      const known = game?.cast.filter((_, i) => i !== layout.mine)[k > layout.mine && layout.mine >= 0 ? k - 1 : k]?.npc, id = known?.id || `${type}:${area || ''}:friend:${act}:${layout.mine === 0 ? k : k + 5}`, g = known?.gender || (type === 'hostel' && gender && !visitor ? gender : genderOf(id)), ch = makeCharacter();
      applyCharacterAppearance(ch, known ? game.cast.find((p) => p.npc === known).ch.userData.look || npcLook(g, lookSeed(id)) : { ...npcLook(g, lookSeed(id)), ...kitFor(act) }); names.push(known?.name || backgroundName(id, g)); return ch;
    } });
    const end = S.dispose; S.dispose = () => { end(); hidden.forEach((f) => f()); };
    routine.start('scene', until, null, S);
    // Something done with your hands is seen from the front.
    if (layout.approach && layout.x === undefined && !layout.match && !layout.track) { zoomed = false; camYaw = player.rotation.y + 2.25; }
    const seat = layout.seats[layout.mine]; if (seat?.rot != null && (layout.sit || act === 'tennis' || act === 'pool' || act === 'dance' || act === 'football')) { zoomed = false; 
      // Look from somewhere inside the room, so no wall stands in the way.
      const base = act === 'tennis' ? 1.25 : layout.sit ? .62 : .5, open = (y) => F.nav.clear(layout, { x: layout.x - Math.sin(seat.rot + y) * 2.8, z: layout.z - Math.cos(seat.rot + y) * 2.8 });
      camYaw = seat.rot + (layout.sit ? base : [base, -base, 1.4, -1.4, 2.4, -2.4, Math.PI].find(open) ?? base); }
    const two = names.map((n) => n.split(' ')[0]), who = two.length > 1 ? `${two.slice(0, -1).join(', ')} and ${two.at(-1)}` : two[0];
    status.textContent = who ? `${action.label.replace(/ with (your )?(roommates|friends|a friend).*$/i, '')} · with ${who}` : action.label;
  }
  // Goes up to one piece of furniture and remembers how to use it.
  function walkToThing(action, from) {
    if (disposed || routine.active()) return Promise.resolve(false);
    const it = from?.thing, F = floors[me.floor]; if (!it || from.floor !== me.floor) return Promise.resolve(false);
    held.clear(); cancelApproach();
    const spot = beside(F.nav, it, me); if (!spot) { status.textContent = 'You cannot reach that from here.'; return Promise.resolve(false); }
    const seat = pose(it, action, spot, (x, z) => F.people.some((p) => p.ch.visible && Math.hypot(p.ch.position.x - x, p.ch.position.z - z) < .5));
    if (seat === undefined) { status.textContent = 'Somebody is sitting there already.'; return Promise.resolve(false); }
    selected = { id: 'touch', floor: me.floor, touching: true, seat: { fixture: seat } };
    return new Promise((resolve) => {
      pending = resolve;
      walkTo(spot, me.floor, () => { player.rotation.y = faceToward({ floor: me.floor }, it); pending = null; resolve(true); }, 'Walking there…', true);
    });
  }
  function cancelApproach() {
    if (pending) { pending(false); pending = null; }
  }
  // Let the cancelled doAction await release its busy flag before opening another menu.
  function redirectApproach(next) {
    me.path = []; me.after = null; selected = null;
    cancelApproach();
    status.textContent = 'Walk cancelled.';
    queueMicrotask(() => { if (!disposed) next(); });
  }
  // Something you did not start yourself gives way as soon as you want to do something else.
  let yields = false;
  function occupied() {
    if (!routine.active()) return false;
    if (!yields) return true;
    yields = false; onStopAction?.();
    return routine.active();
  }
  function setFloor(fi) {
    me.floor = fi;
    floors.forEach((f, i) => { f.g.visible = i === fi; });
    const L = landing(plan); if (levels > 1) { me.x = L.x; me.z = L.z; }
    upBtn.innerHTML = `<i aria-hidden="true">${fi ? '⬇️' : '⬆️'}</i>${fi ? 'Down' : 'Up'}`; upBtn.setAttribute('aria-label', fi ? 'Go downstairs' : 'Go upstairs');
    floorTag.textContent = plan.floors[fi].name; mat3.visible = fi === 0 && !!onExit && (!frame || !!plan.gate); envT = 0;
    for (const b of floorsBar.children) b.classList.toggle('active', +b.dataset.floor === fi);
  }
  const STOP = 'Porter: “Visitors stop at the lobby. I will call your friend down.”';
  function walkTo(target, floor, after, label, continuing = false, near = false) {
    if (occupied()) { status.textContent = 'Finish your current action first.'; return; }
    if (!continuing) { onLeaveTalk?.(); cancelApproach(); }
    me.path = [];
    me.after = null;
    if (floor !== me.floor) {
      const p = floors[me.floor].nav.path(me, landing(plan));
      if (!p) { status.textContent = 'You cannot reach the stairs from here.'; return cancelApproach(); }
      me.path = p; status.textContent = `Heading for the stairs to the ${plan.floors[floor].name.toLowerCase()}…`;
      me.after = () => { setFloor(floor); status.textContent = `${plan.floors[floor].name}.`; walkTo(target, floor, after, label, true); };
      if (!p.length) { const next = me.after; me.after = null; next(); }
      return;
    }
    if (!target) { after?.(); return; }
    const p = floors[me.floor].nav.path(me, target, near);
    if (!p) { status.textContent = plan.visitor ? STOP : 'Something is in the way. Try another spot.'; return cancelApproach(); }
    me.path = p; me.after = after || null;
    if (!p.length) { me.after = null; after?.(); return; }
    if (label) status.textContent = label;
  }
  function goStation(s, fixture) {
    if (pending) return redirectApproach(() => goStation(s, fixture));
    if (occupied()) { status.textContent = 'Finish your current action first.'; return; }
    // The women's section is for sisters; brothers pray in the main hall (and the other way round).
    const own = s.for && gender && s.for !== gender ? stations.find((x) => x.pattern === s.pattern && x.for === gender) : null;
    if (own) { status.textContent = s.for === 'female' ? "That's the women's section. Brothers pray in the main hall." : 'Sisters pray in the women\'s section.'; s = own; fixture = undefined; }
    s = { ...stationAt(s.id, s.floor), fixture };
    me.path = []; me.after = null; held.clear();
    selected = s;
    for (const f of floors) for (const [id, m] of f.markers) m.userData.marker.ringMat.color.set(id === s.id ? '#facc15' : '#22c55e');
    status.textContent = `${s.label} · choose an action`;
    onStation?.(s);
  }
  function faceToward(s, fixture) {
    const f = plan.floors[s.floor], it = fixture || f.items.find((i) => i[4] === s.id && i[0] !== 'rug');
    if (!it) return player.rotation.y;
    const r = footprint(it), cx = Math.max(r.x1, Math.min(me.x, r.x2)), cz = Math.max(r.z1, Math.min(me.z, r.z2));
    return Math.atan2(cx - me.x, cz - me.z);
  }
  function exitBuilding() {
    if (pending) return redirectApproach(exitBuilding);
    if (attendingClass && !me.aisle) {
      if (routine.active()) onStopAction?.();
      else leaveClass();
      return;
    }
    if (me.aisle) returnToBuilding();
    // Leaving in the middle of an action (sleep, bath, class) stops it first, with partial reward.
    if (routine.active()) { onStopAction?.(); routine.finish(); }
    if (!onExit) { status.textContent = 'Take the keke back to campus when you want to leave.'; const k = stations.find((x) => /keke/i.test(x.pattern)); if (k) goStation(k); return; }
    hideRooms();
    if (frame) return onExit(); // one tap and you are out
    if (me.floor !== 0) return walkTo(null, 0, exitBuilding);
    walkTo(entryPoint(plan), 0, () => onExit?.(), 'Walking to the front door…');
  }

  // ---------- controls ----------
  if (levels > 1) plan.floors.forEach((f, fi) => {
    const b = document.createElement('button'); b.textContent = `${fi ? '⬆' : '⬇'} ${f.name}`; b.dataset.floor = fi;
    b.onclick = () => {
      hideRooms();
      if (fi === me.floor) return;
      selected = null;
      walkTo(null, fi, null);
    };
    floorsBar.append(b);
  });
  for (const s of stations) {
    const b = document.createElement('button'); b.textContent = levels > 1 && s.floor ? `${s.label} · ${plan.floors[s.floor].name.replace(' floor', '')}` : s.label;
    b.onclick = () => goStation(s); controls.append(b);
  }
  let talkNearest = () => {};
  if (onTalk) {
    const talk = document.createElement('button'); talk.textContent = '💬 Talk to someone';
    talk.onclick = talkNearest = () => {
      const near = floors[me.floor].people.filter((p) => p.ch.visible && !p.arrival && p.pose !== 'lie').map((p) => [Math.hypot(p.ch.position.x - me.x, p.ch.position.z - me.z) - (studentBy(p.npc.name) ? 6 : 0), p]).sort((a, b) => a[0] - b[0])[0]?.[1];
      if (near) talkTo(near.npc); else status.textContent = 'Nobody else is on this floor right now.';
    };
    controls.prepend(talk);
  }
  // Where you are, and every room you can step into from here, as big buttons. Nobody should have to guess.
  const near = document.createElement('div'); near.className = 'interior-near'; near.setAttribute('role', 'group'); near.setAttribute('aria-label', 'Rooms next to you');
  if (fullscreen && showDoors) { const guide = document.createElement('div'); guide.className = 'interior-guide'; guide.append(status, near); stage.append(guide);
    // On a phone the rooms next to you open the Rooms list instead of covering the floor.
    if (matchMedia('(max-width: 640px) and (orientation: portrait)').matches) controls.before(near); }
  // What just happened is worth a few seconds, not a permanent place on the screen.
  if (fullscreen) { let quiet = 0; const say = () => { clearTimeout(quiet); status.classList.remove('said'); quiet = setTimeout(() => status.classList.add('said'), 4500); }; hush = new MutationObserver(say); hush.observe(status, { childList: true, characterData: true, subtree: true }); say(); }
  // A sign between the camera and you would only cover you.
  const ahead = (s) => !inside || Math.hypot(s.position.x - pcam.position.x, s.position.z - pcam.position.z) > Math.hypot(me.x - pcam.position.x, me.z - pcam.position.z) + 0.2;
  let nearKey = '', whereNow = ''; const small = matchMedia('(max-width: 640px) and (orientation: portrait)').matches;
  function goRoom(room, floor) {
    if (occupied()) { status.textContent = 'Finish your current action first.'; return; }
    if (pending) return redirectApproach(() => goRoom(room, floor));
    hideRooms(); onRooms?.(); selected = null; held.clear();
    const [x1, z1, x2, z2] = room.rect, name = room.name.replace(/ · yours$/, '');
    walkTo({ x: (x1 + x2) / 2, z: (z1 + z2) / 2 }, floor, () => { status.textContent = `${room.own ? 'Your room' : name}.`; }, `Going to ${room.own ? 'your room' : name}…`, false, true);
  }
  function nearby() {
    const busy = !!deco || !!attendingClass || !!me.aisle, { here, rooms } = nextRooms(plan.floors[me.floor], me);
    for (const s of doorSigns) s.visible = !busy && s.userData.goRoom.floor === me.floor && s.userData.from === here && ahead(s);
    wayOut.visible = inside && !busy && me.floor === 0 && ahead(wayOut);
    const key = busy ? 'busy' : `${me.floor}:${here?.name}`; if (key === nearKey) return; nearKey = key;
    near.replaceChildren(); near.hidden = busy; if (busy) return;
    const add = (text, run, cls = '') => { const b = document.createElement('button'); b.textContent = text; if (cls) b.className = cls; b.onclick = run; near.append(b); };
    whereNow = showDoors && here ? `📍 ${here.name.replace(/ · yours$/, ' (yours)')} · ` : ''; floorTag.textContent = small && whereNow ? whereNow.replace(' · ', '') : whereNow + plan.floors[me.floor].name;
    if (plan.visitor) return;
    const mineAt = plan.home ? plan.floors.findIndex((f) => f.rooms.some((r) => r.own)) : -1, mine = plan.floors[mineAt]?.rooms.find((r) => r.own);
    if (mine && here !== mine) add('🛏️ My room', () => (onHome ? onHome() : goRoom(mine, mineAt)), 'mine');
    if (levels > 1) add(me.floor ? '⬇ Downstairs' : '⬆ Upstairs', () => { if (pending) return redirectApproach(() => walkTo(null, me.floor ? 0 : 1, null)); hideRooms(); onRooms?.(); selected = null; walkTo(null, me.floor ? 0 : 1, null); });
    for (const { room } of rooms) if (room !== mine && room.name !== 'Stairs') add(room.name, () => goRoom(room, me.floor));
  }
  const exit = document.createElement('button'); exit.textContent = 'Exit to campus'; exit.onclick = exitBuilding;
  if (!onExit) { /* off campus: the keke is the way out */ } else if (fullscreen) {
    exit.className = frame ? 'interior-out' : 'interior-exit'; exit.textContent = frame ? '🚪 Outside' : '🚪 Go outside'; host._corner.append(exit);
  } else controls.append(exit);
  if (fullscreen && onActions) {
    const act = document.createElement('button'); act.className = 'interior-actions-btn';
    act.textContent = '✦ Actions'; act.onclick = () => pending ? redirectApproach(onActions) : onActions();
    act.setAttribute('aria-controls', 'panel-actions');
    act.setAttribute('aria-expanded', 'false');
    host._corner.append(act);
  }
  // How far you can zoom out behind your student; walls still push the camera in.
  const MAX_DIST = 11;
  let camYaw = 0, camDist = 4.6, camPitch = 0.62;
  function setInside(on) {
    inside = on; viewBtn.textContent = on ? '🏠 Above' : '👤 Inside'; viewBtn.classList.toggle('active', on);
    viewBtn.setAttribute('aria-label', on ? 'Switch back to the view from above' : 'Switch to the close-up camera behind you');
    topView.disabled = on; camYaw = attendingClass ? Math.PI + .24 : player.rotation.y; youTag.visible = !on; exitTag.visible = !on;
    for (const F of floors) for (const m of F.markers.values()) m.userData.marker.pin.visible = !on;
    for (const F of floors) F.headers.visible = !on;
    for (const F of floors) F.g.traverse((o) => { if (o.userData.label) o.visible = !on; });
    stage.classList.toggle('closeup', on); placeCamera();
  }
  viewBtn.onclick = () => setInside(!inside);
  zoomIn.onclick = () => { if (inside) { zoomed = true; camDist = Math.max(2.2, camDist - 0.7); } else zoom = Math.min(2.6, zoom * 1.25); placeCamera(); };
  zoomOut.onclick = () => { if (inside) camDist = Math.min(MAX_DIST, camDist + 0.7); else zoom = Math.max(0.8, zoom / 1.25); placeCamera(); };
  turn.onclick = () => { if (inside) camYaw += Math.PI / 2; else az += Math.PI / 2; placeCamera(); };
  topView.onclick = () => { top = !top; topView.classList.toggle('active', top); placeCamera(); };
  canvas.onwheel = (e) => {
    e.preventDefault();
    if (deco) { deco.zoom = Math.max(0.6, Math.min(2.2, deco.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1))); return placeCamera(); }
    if (inside) { zoomed = true; camDist = Math.max(2.2, Math.min(MAX_DIST, camDist * (e.deltaY < 0 ? 0.9 : 1.1))); }
    else zoom = Math.max(0.8, Math.min(2.6, zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1)));
    placeCamera();
  };
  // Keyboard walking (WASD / arrows), relative to the camera.
  const held = new Set();
  const onKey = (e) => {
    if (e.type === 'keydown' && e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const k = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }[e.code];
    if (!k || deco) return;
    if (e.type === 'keydown') {
      if (occupied()) return;
      onLeaveTalk?.(); cancelApproach(); held.add(k); me.path = []; me.after = null; e.preventDefault();
    } else held.delete(k);
  };
  const releaseKeys = () => held.clear();
  addEventListener('blur', releaseKeys);
  addEventListener('keydown', onKey); addEventListener('keyup', onKey);
  const headV = new THREE.Vector3();
  const wallRects = cameraWalls(plan, INNER_H, OUT_H);
  let orbitPitch = camPitch;
  let zoomed = false; // you zoomed yourself during a game
  // Arriving in front of a club, the camera drops and steps back so you see the whole building.
  let outFront = false, before = null, lift = 0;
  function admire(dt, walking) {
    const near = Math.abs(me.x - palace.position.x) < 9 && me.z < 3.4 && me.z > -8;
    if (near !== outFront) { outFront = near; if (near) before = [camDist, camPitch]; else if (before && !zoomed) [camDist, camPitch] = before; }
    const k = Math.min(1, dt * 2); lift += ((near && !zoomed ? 1.7 : 0) - lift) * k;
    if (!near || zoomed || down || pinch) return;
    camDist += (MAX_DIST - camDist) * k; camPitch += (.17 - camPitch) * k; if (!walking) camYaw = lerpAngle(camYaw, Math.PI, k);
  }
  function followCamera(dt, walking) {
    if (palace) admire(dt, walking);
    if (walking && !down && !pinch) camYaw = lerpAngle(camYaw, player.rotation.y, Math.min(1, dt * 3));
    headV.set(player.position.x, .94 + lift, player.position.z);
    const focus = routine.focus(); if (focus) headV.set(focus.x, focus.sit ? .8 : .9, focus.z);
    const distance = routine.frameBed(headV, focus ? Math.min(camDist, zoomed ? 9 : focus.sit ? 2.5 : 3.4) : camDist, pcam);
    orbitPitch = positionFollowCamera(pcam, headV, wallRects[me.floor], camYaw, camPitch, distance, orbitPitch, dt);
    // Looking in through the front door, cut away the foreground facade so the
    // door frame doesn't fill the sides of the screen on portrait phones.
    const front = floors[0], cutaway = me.floor === 0 && pcam.position.z > D / 2;
    front.full.front.visible = !cutaway;
    front.low.front.visible = cutaway;
  }
  const lerpAngle = (a, b, k) => a + ((((b - a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * k;

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null, dragged = false;
  // Two fingers pinch to zoom; one finger drags to turn or taps to walk.
  const fingers = new Map(); let pinch = null;
  const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  canvas.onpointerdown = (e) => {
    if (deco) return decoDown(e);
    if (fingerDown(fingers, e) < 2) pinch = null;
    if (fingers.size === 2) { pinch = { d: spread(), zoom, camDist }; down = null; dragged = true; return; }
    down = { x: e.clientX, y: e.clientY, az, yaw: camYaw, pitch: camPitch }; dragged = false; canvas.setPointerCapture?.(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (deco) return decoMove(e);
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && fingers.size === 2) {
      const k = spread() / pinch.d;
      if (inside) { zoomed = true; camDist = Math.max(2.2, Math.min(MAX_DIST, pinch.camDist / k)); } else zoom = Math.max(0.8, Math.min(2.6, pinch.zoom * k));
      placeCamera(); return;
    }
    if (!down) { hover(e); return; }
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > tapSlop(e)) dragged = true;
    if (!dragged) return;
    if (inside) { camYaw = down.yaw - dx * 0.008; camPitch = Math.max(0.05, Math.min(1.1, down.pitch + dy * 0.005)); }
    else { az = down.az - dx * 0.008; placeCamera(); }
  };
  canvas.onpointerup = (e) => { if (deco) return decoUp(e); fingers.delete(e.pointerId); if (fingers.size < 2) pinch = null; const was = down; down = null; if (was && !dragged) pick(e); };
  canvas.onpointercancel = (e) => { if (deco) return decoUp(e, true); fingers.delete(e.pointerId); pinch = null; down = null; };
  function cast(e) {
    const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, activeCam());
    // The aisle is a plane. Avoid raycasting every student and desk on touch.
    if (attendingClass) return [];
    const objs = [floors[me.floor].g, me.floor === 0 ? mat3 : null, ground, pave, wayOut, ...doorSigns].filter(Boolean);
    if (peers) for (const b of peers.bodies.values()) objs.push(b.mesh);
    return ray.intersectObjects(objs, true).filter((h) => !(h.object instanceof THREE.Sprite && !h.object.userData.station && !h.object.parent?.userData.station && !h.object.parent?.userData.liveName && !h.object.userData.exit && !h.object.userData.goRoom) && visibleChain(h.object));
  }
  const visibleChain = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const tagOf = (o) => { for (let p = o; p; p = p.parent) { if (p.userData.goRoom || p.userData.liveName || p.userData.npc || p.userData.station || p.userData.stairs || p.userData.exit || p.userData.floorSlab) return p.userData; } return {}; };
  function firstUseful(hits) {
    for (const x of hits) { const tg = tagOf(x.object); if (tg.goRoom || tg.liveName || tg.npc || tg.station || tg.stairs || tg.exit || tg.floorSlab) return x; }
    return hits[0];
  }
  // ---------- decorating: drag your things around with a finger ----------
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.04), hitAt = new THREE.Vector3();
  const pad = new THREE.Mesh(boxGeo1, new THREE.MeshBasicMaterial({ color: '#22c55e', transparent: true, opacity: 0.4, depthTest: false })); own.mats.push(pad.material); pad.renderOrder = 8; pad.visible = false; scene.add(pad);
  function floorPoint(e) { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(floorPlane, hitAt) ? { x: hitAt.x, z: hitAt.z } : null; }
  function showPad(it, why = null) {
    const f = footprint(it); pad.visible = true; pad.scale.set(Math.max(0.25, f.x2 - f.x1) + 0.1, 0.02, Math.max(0.25, f.z2 - f.z1) + 0.1); pad.position.set((f.x1 + f.x2) / 2, 0.08, (f.z1 + f.z2) / 2); pad.material.color.set(why ? '#ef4444' : '#22c55e');
  }
  function select(ref) { const p = ref && floors[me.floor].pieces?.get(ref); deco.sel = p ? ref : null; if (p) showPad(p.it); else pad.visible = false; deco.api.onSelect(deco.sel); status.textContent = p ? 'Drag it to move it.' : 'Drag any item to move it. Drag the floor to look around.'; }
  function pieceAt(p) {
    let best = null, area = Infinity;
    for (const [ref, { it }] of floors[me.floor].pieces || []) { const f = footprint(it), g = 0.12, a = (f.x2 - f.x1) * (f.z2 - f.z1) + (f.blocks || ref === deco.sel ? 0 : 1); if (p.x > f.x1 - g && p.x < f.x2 + g && p.z > f.z1 - g && p.z < f.z2 + g && a < area) { best = ref; area = a; } }
    return best;
  }
  function decoDown(e) {
    if (e.isPrimary) { fingers.clear(); pinch = null; }
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture?.(e.pointerId);
    if (fingers.size === 2) { if (deco.drag?.ref) letGo(); deco.drag = null; pinch = { d: spread(), zoom: deco.zoom }; return; }
    const p = floorPoint(e); if (!p) return;
    const ref = pieceAt(p), it = ref && floors[me.floor].pieces.get(ref).it;
    if (ref !== deco.sel) select(ref);
    deco.drag = { ref, p, x: deco.x, z: deco.z, sx: e.clientX, sy: e.clientY, dx: it ? it[1] - p.x : 0, dz: it ? it[2] - p.z : 0, moved: false };
  }
  function decoMove(e) {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && fingers.size >= 2) { deco.zoom = Math.max(0.6, Math.min(2.2, pinch.zoom * spread() / pinch.d)); return placeCamera(); }
    const d = deco.drag; if (!d || !fingers.has(e.pointerId)) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
    d.moved = true;
    if (!d.ref) { const k = (camera.right - camera.left) / (canvas.clientWidth || 400); deco.x = Math.max(-W / 2, Math.min(W / 2, d.x - (e.clientX - d.sx) * k)); deco.z = Math.max(-D / 2, Math.min(D / 2, d.z - (e.clientY - d.sy) * k)); return placeCamera(); }
    const p = floorPoint(e); if (p) slide(d.ref, p.x + d.dx, p.z + d.dz);
  }
  // Shows an item at a new spot without keeping it yet.
  function slide(ref, x, z, r = null) {
    const P = floors[me.floor].pieces.get(ref); if (!P) return;
    const s = snap(plan, me.floor, P.it[0], x, z, r ?? (deco.at?.ref === ref ? deco.at.r : P.it[3] || 0)), why = clash(plan, me.floor, ref, P.it[0], s.x, s.z, s.r);
    P.o.position.set(s.x, P.y + 0.06, s.z); P.o.rotation.y = s.r * Math.PI / 180;
    deco.at = { ref, ...s }; showPad([P.it[0], s.x, s.z, s.r], why); status.textContent = why ? NO[why] : 'Let go to put it down.'; return why;
  }
  // Keeps the new spot, or puts the item back and says why.
  function letGo() {
    const at = deco.at; deco.at = null; if (!at) return;
    const P = floors[me.floor].pieces.get(at.ref), why = clash(plan, me.floor, at.ref, P.it[0], at.x, at.z, at.r) || deco.api.onMove(at.ref, [me.floor, at.x, at.z, at.r]);
    if (why) { P.o.position.set(P.it[1], P.y, P.it[2]); P.o.rotation.y = (P.it[3] || 0) * Math.PI / 180; showPad(P.it); status.textContent = NO[why] || why; sound?.sfx?.bad?.(); } else { status.textContent = 'Done. Drag another one, or tap Finish.'; }
    return why;
  }
  function decoUp(e, cancelled = false) {
    fingers.delete(e.pointerId); if (fingers.size < 2) pinch = null;
    const d = deco.drag; if (fingers.size) return; deco.drag = null;
    if (d?.ref && d.moved) { if (cancelled) deco.at = null; letGo(); if (cancelled && deco.sel) refreshOwn(); }
  }
  const labels = (on) => { for (const F of floors) F.g.traverse((o) => { if (o.userData.label) o.visible = on; }); };
  function refreshOwn() { floors.forEach((F, fi) => { if (movable(fi) || F.ownRes) { F.nav = buildNav(plan, fi); buildOwn(fi); } }); if (deco) { const p = floors[me.floor].pieces?.get(deco.sel); if (p) showPad(p.it); else { deco.sel = null; pad.visible = false; } } }
  function lookAtRoom(rect) { deco.x = (rect[0] + rect[2]) / 2; deco.z = (rect[1] + rect[3]) / 2; placeCamera(); }
  function decorate(api) {
    if (api && !deco) {
      if (pending || routine.active()) return false;
      const fi = plan.floors.findIndex((f) => f.rooms.some((r) => r.own)), rect = plan.floors[fi].rooms.find((r) => r.own).rect;
      deco = { api, sel: null, drag: null, at: null, zoom: 1, space: 0, x: 0, z: 0, was: { inside, floor: me.floor, x: me.x, z: me.z } };
      me.path = []; me.after = null; held.clear(); fingers.clear(); down = pinch = null; hideRooms();
      if (inside) setInside(false);
      if (fi !== me.floor) setFloor(fi);
      stage.classList.add('decorating'); player.visible = false; labels(false); floors.forEach((F) => F.markers.forEach((m) => { m.visible = false; })); envT = 0; lookAtRoom(rect);
      status.textContent = 'Drag any item to move it. Drag the floor to look around.';
    } else if (!api && deco) {
      const was = deco.was; deco = null; pad.visible = false; stage.classList.remove('decorating'); player.visible = true; labels(true); fingers.clear(); pinch = null;
      if (was.floor !== me.floor) setFloor(was.floor);
      me.x = was.x; me.z = was.z; stepClear(); refreshOwn(); setInside(was.inside); envT = 0; status.textContent = 'Your home looks good.';
    }
    return true;
  }
  // If something now stands where you were, you take a step to the side.
  function stepClear() {
    const nav = floors[me.floor].nav; if (nav.walkable(me)) return;
    for (let r = 0.3; r < 5; r += 0.3) for (let a = 0; a < 12; a++) { const p = { x: me.x + Math.sin(a * Math.PI / 6) * r, z: me.z + Math.cos(a * Math.PI / 6) * r }; if (nav.walkable(p) && nav.path(me.floor ? landing(plan) : plan.gate || entryPoint(plan), p)) { me.x = p.x; me.z = p.z; return; } }
  }
  function hover(e) { const h = firstUseful(cast(e)); const t = h && tagOf(h.object); canvas.style.cursor = t && (t.goRoom || t.liveName || t.npc || t.station || t.stairs || t.exit) ? 'pointer' : 'default'; }
  function pick(e) {
    if (occupied()) { status.textContent = 'You are busy. Tap Stop to move.'; return; }
    const hits = cast(e);
    if (me.aisle) {
      const point = ray.ray.intersectPlane(aislePlane,new THREE.Vector3());
      if (point) me.aisle.path = aislePath(me.aisle,point.z);
      return;
    }
    if (!hits.length) return;
    const h = firstUseful(hits), t = tagOf(h.object);
    if (t.liveName) {
      const name=t.liveName;
      if (pending || me.path.length) return redirectApproach(()=>onPlayer?.(name));
      return onPlayer?.(name);
    }
    if (t.exit) return exitBuilding();
    if (t.goRoom && plan.visitor) { status.textContent = STOP; return; }
    if (t.goRoom) return goRoom(t.goRoom.room, t.goRoom.floor);
    if (t.npc) return talkTo(t.npc);
    // The first thing your finger lands on, not something behind it.
    if (!plan.visitor || !t.stairs) { const real = hits.find((x) => x.object.material?.visible !== false) || hits[0], it = thingAt(real.point) || (t.fixture && touchable(t.fixture[0]) ? t.fixture : null); if (it) return touch(it); }
    if (t.station && stationAt(t.station)) return goStation(stationAt(t.station), t.fixture);
    if (t.stairs && plan.visitor) { status.textContent = STOP; return; }
    if (t.stairs) {
      const to = me.floor === 0 ? 1 : 0; selected = null;
      walkTo(landing(plan), me.floor, () => { setFloor(to); status.textContent = `You took the stairs to the ${plan.floors[to].name.toLowerCase()}.`; }, 'Walking to the stairs…');
      return;
    }
    const p = { x: h.point.x, z: h.point.z };
    if (frame && (p.x < frame[0] || p.x > frame[2] || p.z < frame[1] || p.z > frame[3])) { status.textContent = 'Tap “Outside” to go out.'; return; }
    if (me.floor === 0 && Math.abs(p.x - plan.entrance) < 1.2 && p.z > D / 2 - 0.2) return exitBuilding();
    if (Math.abs(p.x) > W / 2 || p.z > D / 2 || p.z < (plan.yard && me.floor === 0 ? YARD_Z : -D / 2)) { status.textContent = plan.town ? 'That is outside town. Take a ride from the keke rank to leave.' : 'Tap “Go outside” to leave.'; return; }
    // The floor is always for walking. Furniture, people and room names start activities.
    selected = null; walkTo(p, me.floor, () => { status.textContent = roomAt(p) || 'Here.'; }, `Walking to ${roomAt(p) || 'that spot'}…`, false, true);
  }
  // ---------- touching the furniture ----------
  function thingAt(p) {
    let best = null, size = Infinity; const F = floors[me.floor];
    for (const { it, box: b } of [...F.things, ...F.ownThings]) if (b.containsPoint(p)) { const v = (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z); if (v < size) { size = v; best = it; } }
    return best;
  }
  function touch(it) {
    if (pending) return redirectApproach(() => touch(it));
    const room = plan.floors[me.floor].rooms.find((r) => it[1] >= r.rect[0] && it[1] <= r.rect[2] && it[2] >= r.rect[1] && it[2] <= r.rect[3]);
    const own = /^(own|art|x|g):/.test(it[0]) || it[5] === 'own' || !!(plan.home && room && isYours(room)) || (it[0] === 'bed' && !!plan.club), menu = touchMenu(it, { own }), s = it[4] && stationAt(it[4]);
    if (!menu) return;
    me.path = []; me.after = null; held.clear(); selected = null; status.textContent = `${menu.name} · choose an action`;
    // What the spot already offered (the sofa's gist, the kitchen's cooking) stays in the list.
    onStation?.({ id: s?.id || 'touch', floor: me.floor, label: `${menu.icon} ${menu.name}`, pattern: [menu.real, s?.pattern].filter(Boolean).join('|') || '(?!)', touch: menu.acts, fixture: it, thing: it });
  }
  function talkTo(npc) {
    if (occupied()) return;
    const P = floors[me.floor].people.find((x) => x.npc === npc); if (!P || !P.ch.visible) return;
    if (P.arrival) { status.textContent = 'Let them get to their seat first.'; return; }
    if (P.pose === 'pray') { status.textContent = `${npc.name} is praying. Greet them after the prayer.`; return; }
    const pos = P.ch.position, nav = floors[me.floor].nav;
    const route = nav.conversationPath(me, pos);
    if (!route) { status.textContent = `Can't get close enough to ${npc.name}. Try someone else.`; return; }
    if (pending) return redirectApproach(() => talkTo(npc));
    onLeaveTalk?.(); selected = null;
    const greet = () => {
      if (!P.ch.visible || P.arrival || !nav.canTalk(me, pos)) {
        status.textContent = `${npc.name} moved away. Tap them again to catch up.`;
        return;
      }
      player.rotation.y = Math.atan2(pos.x - me.x, pos.z - me.z);
      sound?.sfx?.talk(); status.textContent = `Talking to ${npc.name}, ${npc.title.toLowerCase()}.`; onTalk?.(npc);
    };
    held.clear();
    me.path = route;
    greet.person = P;
    me.after = route.length ? greet : null;
    if (route.length) status.textContent = `Walking over to ${npc.name}…`;
    else greet();
  }
  function canConverse(id) {
    const floor = floors[me.floor];
    const p = floor.people.find(person => person.npc.id === id);
    return !!(p?.ch.visible && !p.arrival && floor.nav.canTalk(me, p.ch.position));
  }

  // Hold the walking phase so people resume from the same spot after a chat.
  const attendingStroll = (p) => me.after?.person === p || talkingTo?.(p.npc.id) || gesture?.P === p;
  let lampAt = 0;
  function attending(p, dt) {
    const approaching = me.after?.person === p;
    const chatting = talkingTo?.(p.npc.id);
    const responding = gesture?.P === p;
    if (!approaching && !chatting && !responding) return false;
    if (p.pose !== 'walk' && p.act !== 'jog' && p.pose !== 'stand') return false;
    if (approaching && p.pose === 'stand' && p.act !== 'jog') return false;
    const { position, rotation } = p.ch;
    const yaw = Math.atan2(me.x - position.x, me.z - position.z);
    rotation.y = lerpAngle(rotation.y, yaw, Math.min(1, dt * 9));
    if (!responding) animateWalk(p.ch, 0, 0);
    return true;
  }
  // Gestures with the person you are talking to: you both wave, hug, dance…
  let gesture = null;
  function emote(kind, id, reply, secs = 2.2) {
    let P = null;
    for (const F of floors) for (const Q of F.people) if (Q.npc.id === id) P = Q;
    if (P) player.rotation.y = Math.atan2(P.ch.position.x - me.x, P.ch.position.z - me.z);
    endGesture();
    if (P && reply) status.textContent = `${P.npc.name}: “${reply}”`;
    gesture = { kind, P: P?.pose === 'stand' || P?.pose === 'walk' ? P : null, start: t, until: t + secs };
  }
  function endGesture() {
    if (!gesture) return;
    resetEmote(player);
    const ch = gesture.P?.ch;
    if (ch) { resetEmote(ch); const { armL, armR, legL, legR } = ch.userData.limbs; armL.rotation.x = armR.rotation.x = legL.rotation.x = legR.rotation.x = 0; }
    gesture = null;
  }
  const roomAt = (p) => plan.floors[me.floor].rooms.find((r) => p.x >= r.rect[0] && p.x <= r.rect[2] && p.z >= r.rect[1] && p.z <= r.rect[3])?.name;

  // ---------- day, night and power cuts ----------
  let envT = 0, stepT = 0, lastPower = null;
  const SOFT = new Set(['carpet', 'red', 'dirt', 'pitch', 'track']);
  const surfaceAt = (p) => plan.floors[me.floor].rooms.find((r) => p.x >= r.rect[0] && p.x <= r.rect[2] && p.z >= r.rect[1] && p.z <= r.rect[3])?.floor;
  const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const aislePlane = new THREE.Plane(new THREE.Vector3(0,1,0),-.04);
  let currentLesson, quiet = false, hall, attendingClass;
  function leaveClass() {
    if (!attendingClass || me.aisle) return;
    routine.finish();
    wasPerforming = false;
    held.clear(); hideRooms(); onRooms?.();
    me.aisle = { ...studentSeat, path:aislePath(studentSeat) };
    exit.textContent = '🚪 Go outside';
    if (rooms) rooms.textContent = '🚪 Lobby';
    status.textContent = 'Class continues. Tap along the aisle or choose Lobby.';
    envT = 0;
  }
  function returnToBuilding() {
    if (!me.aisle) return;
    held.clear();
    me.aisle = null;
    if (rooms) rooms.textContent = '🗺 Rooms';
    status.textContent = 'Back in the building.';
    camYaw = attendingClass.yaw;
    attendingClass = null;
    hall.group.visible = false;
    floors[me.floor].g.visible = true;
    mat3.visible = me.floor === 0 && !!onExit;
    player.position.set(me.x,.04,me.z);
    envT = 0;
  }
  let audienceView;
  function syncInstructor(lesson) {
    if (lesson && (type === 'faculty' || type === 'halls')) {
      audienceView ??= lobbyClass(plan.floors[0], floors[0], own);
    }
    audienceView?.show(lesson?.seats.occupied ?? 0);
    if (!lesson) return;
    const teacher = lecturerFor(lesson.code);
    for (const p of floors[0].people) {
      if (p.npc.role !== 'lecturer' || p.pose !== 'stand' || p.teacher === teacher) continue;
      if (!p.visitor && (p.x >= 0 || !['faculty','halls'].includes(type))) continue;
      p.teacher = teacher;
      p.npc.name = teacher.name;
      p.npc.gender = teacher.gender;
      applyCharacterAppearance(p.ch,npcLook(teacher.gender,teacher.look));
      if (p.nameTag) {
        p.ch.remove(p.nameTag);
        p.nameTag.material.map.dispose();
        p.nameTag.material.dispose();
      }
      p.nameTag = textSprite(teacher.short,{h:.32,bg:'rgba(0,65,58,.94)'});
      p.nameTag.position.y = 2.74;
      p.ch.add(p.nameTag);
    }
  }
  function scheduleRoom(e) {
    const lesson = e.lesson, key = lesson?.start;
    // Keep a small study group between lectures without inventing a class.
    const study = type === 'faculty' && !lesson && e.minutes >= 420 && e.minutes < 1140;
    const practiceOnly = type === 'sports' && !e.football && e.practice;
    quiet = (e.open === false && !lesson) || (type === 'sports' && !e.football && !practiceOnly);
    for (const f of floors) {
      if (f.match) f.match.ball.visible = !quiet && !practiceOnly;
      let order = 0, readers = 0;
      for (const p of f.people) {
        const hall = f === floors[0] && (p.visitor || type === 'faculty' && p.x < 0 ||
          ['library', 'sug'].includes(type) && p.x < 0 && p.pose === 'sit');
        const inClass = hall && lesson;
        const training = p.act === 'coach' || p.act === 'jog';
        const reading = study && hall && !p.visitor && p.pose === 'sit' && ++readers <= 2;
        p.ch.visible = !!inClass || (!quiet && (!practiceOnly || training) && !p.visitor && (!hall || type !== 'faculty' || reading));
        if (!inClass && p.arrival && !p.guest) settle(p);
        if (inClass && currentLesson !== key && lesson.until >= -15 && !p.reading) {
          const path = f.nav.path(start, p);
          if (path?.length) {
            p.arrival = { path, delay: order++ * 1.05 };
            p.ch.position.set(start.x, .04, start.z);
          }
        }
        p.reading = !!reading;
        if (p.dancer) p.ch.visible = !p.culled && !!e.party;
        if (p.act === 'clubline') p.ch.visible = !p.culled && clubOpen(e.minutes);
        if (p.arrival?.delay > 0) p.ch.visible = false;
      }
    }
    if (currentLesson != null && !lesson) status.textContent = 'Class has ended.';
    if (key !== currentLesson && lesson && !lesson.seats?.full) status.textContent = `🎓 ${lesson.code} · ${lesson.place}`;
    currentLesson = key;
  }
  function settle(p) {
    p.ch.position.set(p.x, p.baseY, p.z);
    p.ch.rotation.y = p.rot * Math.PI / 180;
    if (p.pose === 'sit') poseSit(p.ch);
    p.arrival = null;
  }
  function fileIn(p, dt) {
    const a = p.arrival;
    a.delay -= dt;
    if (a.delay > 0) return;
    p.ch.visible = true;
    const pos = p.ch.position, target = a.path[0];
    const dx = target.x - pos.x, dz = target.z - pos.z;
    const d = Math.hypot(dx, dz), step = Math.min(d, 1.65 * dt);
    if (d) {
      pos.x += dx * step / d; pos.z += dz * step / d;
      p.ch.rotation.y = Math.atan2(dx, dz);
      p.phase += step * 5;
      animateWalk(p.ch, p.phase, 1);
    }
    if (step === d) a.path.shift();
    if (!a.path.length) settle(p);
  }
  const f0 = floors[0]; let partyOn = false;
  function applyEnv() {
    const e = env ? env() : { minutes: 720, power: true }; partyOn = !!e.party;
    // The course keeps running independently of this player's activity.
    if (me.aisle && (e.lesson?.code !== attendingClass.lesson.code ||
        e.lesson?.start !== attendingClass.lesson.start)) returnToBuilding();
    if (!attendingClass) {
      syncInstructor(e.lesson);
      scheduleRoom(e);
    }
    const closed = type === 'faculty' && ['Class full','Doors locked'].includes(e.lesson?.status);
    me.doorMessage = e.lesson?.seats?.full ? fullMessage : 'Doors locked. Wait outside or choose another activity.';
    if (!attendingClass && closed && !me.doorClosed) status.textContent = me.doorMessage;
    me.doorClosed = !!closed;

    const h = (e.minutes / 60) % 24, day = smooth(5.5, 7, h) * (1 - smooth(18, 19.5, h)), dark = 1 - day;
    hemi.intensity = deco ? 1.5 : .46 + 1.04 * day; sun.intensity = 0.08 + 1.82 * day; sun.color.set(day > 0.6 ? '#fff6e5' : '#ffb27a');
    scene.background.copy(NIGHT).lerp(DAY, day); dusk = dark; minuteNow = e.minutes;
    const lit = e.power ? dark : 0;
    floors.forEach((F, i) => F.lamps.forEach((L) => { L.light.intensity = i === me.floor ? lit * 3.4 : 0; L.bulb.material = lit > 0.25 ? bulbOn : bulbOff; L.bulb.visible = dark > 0.3; }));
    // Use scene lighting only indoors. A second screen-space mask also covered the controls.
    lantern.intensity = e.power ? (big ? 1.7 * dark : 0) : (e.lamp ? 4.2 : 1.85) * dark;
    setScreens(e.power, dark);
    if (lastPower !== null && lastPower !== e.power) {
      if (!routine.active() && !me.path.length) {
        status.textContent = e.generator ? 'Generator running.' : e.power ? 'Light don come back!' : 'Lights and fans are off.';
      }
      sound?.sfx?.[e.power ? 'powerOn' : 'powerOff']();
      if (e.power && !e.generator && type === 'hostel') { sound?.sfx?.cheer?.(); status.textContent = 'The whole hostel: “UP NEPA!!!”'; }
    }
    lastPower = e.power;
    const source = e.generator ? 'Generator' : e.power ? '' : e.lamp && dark > .3 ? 'Lamp' : 'No light';
    if (attendingClass) {
      const lesson = attendingClass.lesson;
      if (e.lesson?.code === lesson.code && e.lesson.start === lesson.start) {
        attendingClass.occupied = e.lesson.seats.occupied;
      }
      const count = Math.min(100,attendingClass.occupied + (me.aisle ? 0 : 1));
      const text = count + '/100 seats';
      if (floorTag.textContent !== text) floorTag.textContent = text;
      return;
    }
    floorTag.textContent = small && whereNow ? whereNow.replace(' · ', '') : whereNow + plan.floors[me.floor].name + (source ? ' · ' + source : '');
  }

  // ---------- loop ----------
  let wasPerforming = false;
  let raf, last = performance.now(), disposed = false, t = 0;
  let hype = 0; const score = [0, 0];
  // When nothing else is being said, the note line tells you what is going on in here.
  let lineAt = 0, lineN = 0, lastNote = status.textContent;
  function advancePath(actor, budget, model) {
    let distance = 0;
    while (actor.path.length && budget > 0) {
      const next = actor.path[0], dx = next.x - actor.x, dz = next.z - actor.z;
      const d = Math.hypot(dx, dz), step = Math.min(d, budget);
      if (d > 0) model.rotation.y = Math.atan2(dx, dz);
      if (step === d) { actor.x = next.x; actor.z = next.z; actor.path.shift(); }
      else { actor.x += dx * step / d; actor.z += dz * step / d; }
      budget -= step;
      distance += step;
    }
    return distance;
  }
  function walkFeedback(distance) {
    if (!distance) return animateWalk(player, me.phase, 0);
    const elapsed = distance / 2.6;
    me.phase += elapsed * 11;
    animateWalk(player, me.phase, 1);
    stepT -= elapsed;
    if (stepT <= 0) { stepT = 0.34; sound?.sfx?.step(SOFT.has(surfaceAt(me)) ? 'soft' : 'hard'); }
  }
  function roomNote() {
    if (type === 'faculty') {
      const room = roomAt(me);
      if (room === 'Lecture hall') {
        const reading = floors[me.floor].people.some(p => p.reading && p.ch.visible);
        return reading ? 'Students are studying between lectures.' : 'No lecture here right now.';
      }
      if (room === 'Lobby') return 'Faculty lobby · Tap Rooms to find your way.';
      return room || 'Faculty corridor';
    }
    if (type === 'sports' && !floors[me.floor].match?.ball.visible) return 'Track practice · Five-a-side runs 16:00–18:30 in dry weather.';
    return lines[lineN++ % lines.length];
  }
  // Wait for a passing car instead of walking into its side.
  let held4car = 0;
  function carInTheWay(dt, dx, dz) {
    const F = floors[me.floor], len = Math.hypot(dx, dz); if (!F.traffic || !len) return false;
    const x = me.x + dx / len * 0.45, z = me.z + dz / len * 0.45;
    if (held4car > 2.5 || F.traffic.at(me.x, me.z, 0.1) || !F.traffic.at(x, z)) { held4car = Math.max(0, held4car - dt * 2); return false; }
    held4car += dt; return true;
  }
  let interrupted = false;
  const interruptWalk = () => { interrupted = true; };
  document.addEventListener('visibilitychange', interruptWalk);
  function blocked(x) { return me.doorClosed && me.floor === 0 && me.x >= 0 && x < 0; }
  function followPath(elapsed, interrupted) {
    const before = { x:me.x, z:me.z };
    const distance = advancePath(me, routeSeconds(elapsed, interrupted) * (me.pace || 2.6), player);
    if (me.doorClosed && me.floor === 0 && before.x >= 0 && me.x < 0) {
      Object.assign(me,before); me.path = []; me.after = null; cancelApproach();
      status.textContent = me.doorMessage;
      return;
    }
    walkFeedback(distance);
    if (!me.path.length) { const arrive = me.after; me.after = null; arrive?.(); }
  }
  function tick(now) {
    if (disposed) return;
    const elapsed = Math.max(0, (now - last) / 1000);
    const dt = Math.min(elapsed, 0.12); last = now; t += dt;
    const paused = interrupted || document.hidden;
    interrupted = false;
    envT -= dt; if (envT <= 0) { envT = 0.5; applyEnv(); }
    const wasActing = routine.active();
    if (!wasActing && attendingClass) leaveClass();
    if (wasActing || f0.taps?.busy) held.clear();
    else if (me.aisle) {
      const aisle = me.aisle;
      if (held.size) {
        const direction = Number(held.has('b')) - Number(held.has('f'));
        if (direction) aisle.path = aislePath(aisle,aisle.z + direction*dt*2.6);
      }
      const distance = advancePath(aisle,routeSeconds(elapsed,paused)*2.6,player);
      walkFeedback(distance);
      if (!aisle.path.length) player.rotation.y = lerpAngle(player.rotation.y,Math.PI,Math.min(1,dt*6));
    } else if (me.path.length && carInTheWay(dt, me.path[0].x - me.x, me.path[0].z - me.z)) {
      animateWalk(player, me.phase, 0);
    } else if (me.path.length) {
      // Only a validated path may cross several corners in one slow frame.
      followPath(elapsed, paused);
      if (disposed) return; // Reaching the front door can destroy this scene.
    } else if (held.size) {
      // Keyboard walking relative to the camera, sliding along walls and furniture.
      const yaw = inside ? camYaw : Math.atan2(-Math.sin(az), -Math.cos(az));
      const fwd = (held.has('f') ? 1 : 0) - (held.has('b') ? 1 : 0), side = (held.has('r') ? 1 : 0) - (held.has('l') ? 1 : 0);
      let mx = Math.sin(yaw) * fwd - Math.cos(yaw) * side, mz = Math.cos(yaw) * fwd + Math.sin(yaw) * side;
      const len = Math.hypot(mx, mz);
      const x = me.x, z = me.z;
      if (len > 0) {
        mx /= len; mz /= len; const step = dt * (me.pace || 2.6), nav = floors[me.floor].nav;
        if (blocked(x + mx * step)) { mx = 0; status.textContent = me.doorMessage; }
        if (carInTheWay(dt, mx, mz)) { /* wait for it to pass */ }
        else if (nav.walkable({ x: x + mx * step, z: z + mz * step })) { me.x += mx * step; me.z += mz * step; }
        else if (mx && nav.walkable({ x: x + mx * step, z })) me.x += mx * step;
        else if (mz && nav.walkable({ x, z: z + mz * step })) me.z += mz * step;
      }
      // Walking out through the front door with the keyboard takes you outside, like any door.
      if (onExit && !plan.outdoor && me.floor === 0 && me.z > z && me.z > D / 2 - 0.4 && Math.abs(me.x - plan.entrance) < 0.8) { held.clear(); return onExit(); }
      const distance = Math.hypot(me.x - x, me.z - z);
      if (distance > 0) player.rotation.y = Math.atan2(me.x - x, me.z - z);
      walkFeedback(distance);
    } else if (gesture) {
      if (t > gesture.until) endGesture();
      else { animateEmote(player, gesture.kind, t - gesture.start); if (gesture.P) animateEmote(gesture.P.ch, gesture.kind === 'treat' ? 'wave' : gesture.kind, t - gesture.start); }
    } else if (!f0.taps?.busy) animateWalk(player, me.phase, 0);
    if (gesture && (me.path.length || held.size)) endGesture();
    if (f0.taps && me.floor === 0) { const T = f0.taps; T.update(dt, (p) => p && attendingStroll(p)); T.carry(me, player, me.path.length > 0 || held.size > 0); }
    player.position.set(me.x, 0.04, me.z);
    if (attendingClass) {
      const position = me.aisle || studentSeat;
      player.position.set(position.x,.04,position.z);
    }
    nearby();
    const acting = routine.update(Date.now());
    if (club) { club.light({ hemi, sun, lantern }); club.update(t, dt); club.pose(player, t); hype = Math.max(hype, club.hype); }
    if (palace) { palace.visible = Math.abs(palace.position.x - me.x) < 60; if (palace.visible) palace.userData.update(t, dusk, minuteNow); }
    if (attendingClass && !acting) leaveClass();
    if (acting) lineAt = t;
    else if (wasPerforming) status.textContent = 'Done. Tap a place to choose your next action.';
    wasPerforming = acting;
    // Keyboard steering is already camera-relative. Following a strafe would spin the view.
    if (attendingClass) {
      const max = me.aisle && me.aisle.z > studentSeat.z + .7 ? 100 : 99;
      hall.update(Math.min(max,attendingClass.occupied),t,dt);
      if (inside) hall.frame(pcam,camYaw,camDist,camPitch,me.aisle);
    } else if (inside) followCamera(dt, me.path.length > 0);
    lantern.position.set(player.position.x, 2.38, player.position.z);
    if (big) {
      if (!inside) placeCamera();
      // A signboard between the camera and you would cover the screen.
      const reach = pcam.position.distanceTo(player.position) + 0.5;
      for (const b of boards) b.visible = !inside || pcam.position.distanceTo(b.position) > reach;
      // Keep the shadows sharp around you instead of stretching them over the whole street.
      const sx = Math.round(me.x), sz = Math.round(me.z);
      if (sun.target.position.x !== sx || sun.target.position.z !== sz) { sun.target.position.set(sx, 0, sz); sun.position.set(sx + 9, 20, sz + 12); }
    }
    if (peers) {
      const at=presence();
      const crowd=others ? others(at.place,!at.hidden && /^h:/.test(at.place) ? me.floor===0 ? houseSpots() : [] : me.floor===0 ? openSpots() : [],now) : live;
      peers.update(crowd,dt,activeCam(),player.position,!at.hidden && crowd.place===at.place,now);
    }
    youTag.visible = !inside && !acting;
    if (attendingClass) {
      // No second crowd update or marker animation behind the live hall.
      renderer.render(scene,activeCam());
      raf = requestAnimationFrame(tick);
      return;
    }
    const f = floors[me.floor];
    if (f.match?.ball.visible) {
      const goal = f.match.update(dt, t);
      if (goal) { hype = 2.5; score[goal === 'red' ? 0 : 1]++; status.textContent = `GOAL! ⚽ The ${goal} team scores. Red ${score[0]} – ${score[1]} White`; sound?.sfx?.cheer?.(); onEvent?.({ type: 'goal', team: goal, score: [...score] }); }
    }
    hype = Math.max(0, hype - dt);
    if (status.textContent !== lastNote) { lastNote = status.textContent; lineAt = t; }
    if (!deco && !me.path.length && !acting && !quiet && !currentLesson && lines.length && t - lineAt > 9) { status.textContent = lastNote = roomNote(); lineAt = t; }
    if (f.traffic) {
      f.traffic.update(dt, me);
      f.traffic.cars.forEach((c, i) => {
        const V = f.vehicles[i], ex = pcam.position.x - me.x, ez = pcam.position.z - me.z, el = ex * ex + ez * ez || 1;
        V.position.x = c.x;
        // Leave out a car passing between you and the camera, and cars far down the road.
        const u = ((c.x - me.x) * ex + (c.z - me.z) * ez) / el, off = Math.hypot(c.x - me.x - ex * u, c.z - me.z - ez * u);
        V.visible = Math.abs(c.x - me.x) < 34 && !(inside && u > 0.12 && u < 1.5 && off < c.len / 2 + 0.7);
        if (c.honk) { sound?.sfx?.horn?.(); if (!acting) status.textContent = c.kind === 'okada' || c.kind === 'keke' ? 'Peep peep! “Abeg commot for road!”' : 'Peep! A driver is waiting for you to cross.'; }
      });
      if (t > lampAt) {
        lampAt = t + 0.5;
        const near = [...f.spots].sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z));
        f.lamps.forEach((L, i) => { if (near[i]) { L.light.position.set(near[i].x, near[i].y, near[i].z); L.bulb.position.copy(L.light.position); } });
      }
    }
    for (const a of f.live) if (a.S.group.visible && Math.hypot(a.it[1] - me.x, a.it[2] - me.z) < 14) { const on = !a.cast.length || a.cast.every((p) => p.ch.visible); if (on) a.S.update(t + a.from, dt); }
    for (const p of f.people) {
      if (p.stroll && !attendingStroll(p)) { const at = strollAt(p.stroll, t - (p.lost || 0)); p.ch.position.set(at.x, 0.04, p.z); p.ch.rotation.y = at.dir * Math.PI / 2; }
      // People far down the street are not drawn, which keeps phones fast.
      if (big) {
        const away = Math.hypot(p.ch.position.x - me.x, p.ch.position.z - me.z), shade = away < 5;
        if (p.shade !== shade) { p.shade = shade; p.ch.traverse((o) => { if (o.isMesh) { o.userData.cast ??= o.castShadow; o.castShadow = shade && o.userData.cast; } }); }
        if (away > (inside ? 12 : 17)) { if (p.ch.visible) { p.ch.visible = false; p.culled = true; } continue; }
        if (p.culled) { p.culled = false; p.ch.visible = p.dancer ? !!partyOn : p.act !== 'clubline' || clubOpen(minuteNow); }
      }
      if (p.stroll) { if (attending(p, dt)) p.lost = (p.lost || 0) + dt; else animateWalk(p.ch, (t + p.phase) * 8, 0.85); continue; }
      if (p.arrival) { fileIn(p, dt); continue; }
      if (p.staged) continue; // moved by the game they are playing
      if (p.act === 'queue') { attending(p, dt); continue; } // moved by the line they are in
      if (!p.ch.visible || p.act === 'play') continue;
      if (attending(p, dt)) continue;
      // Everyone praying follows the same clock, so the rows move together behind the imam.
      if (p.pose === 'pray' || p.pose === 'kneel') { posePrayer(p.ch, p.pose === 'pray' ? t : null); continue; }
      if (p.pose !== 'walk' && p.pose !== 'lie') { animatePerson(p, t, dt, Math.min(1, hype)); continue; }
      if (p.pose === 'walk') {
        p.phase += dt; const s = Math.sin(p.phase * 0.6) * 1.8, dir = Math.cos(p.phase * 0.6) >= 0 ? 1 : -1;
        const a = p.rot * Math.PI / 180; p.ch.position.set(p.x + Math.sin(a) * s, 0.04, p.z + Math.cos(a) * s); p.ch.rotation.y = a + (dir > 0 ? 0 : Math.PI);
        animateWalk(p.ch, p.phase * 9, 1);
      } else if (p.pose === 'stand') { p.ch.rotation.y = p.rot * Math.PI / 180 + Math.sin(t * 0.7 + p.phase) * 0.25; }
    }
    for (const m of f.markers.values()) { const k = m.userData.marker; k.pin.position.y = 2.4 + Math.sin(t * 3) * 0.08; k.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.08); }
    renderer.render(scene, activeCam());
    raf = requestAnimationFrame(tick);
  }
  setFloor(start.floor ?? plan.homeFloor ?? 0); me.x = start.x; me.z = start.z;
  // Tall phone screens: a little further back and higher, so you see more of the room around you.
  if (fullscreen && innerWidth / innerHeight < 0.8) { camDist = 5.4; camPitch = 0.78; }
  resize(); if (fullscreen) setInside(!frame); raf = requestAnimationFrame(tick);

  return {
    // Where a thing is on the screen right now (tests tap it there).
    thingOnScreen(kind) { const T = [...floors[me.floor].ownThings, ...floors[me.floor].things].find((x) => x.it[0] === kind); if (!T) return null; const v = T.box.getCenter(new THREE.Vector3()).project(activeCam()), r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; },
    alone: !!frame, outside: plan.outside || 'gate', get closeUp() { return inside; }, setCloseUp(on) { if (on !== inside) setInside(on); },
    // Is this done somewhere else in the building or street, not in this home?
    elsewhere(label) { if (!frame) return false; const does = (x) => x.pattern && new RegExp(x.pattern, 'i').test(label); return !stations.some(does) && (wide ??= interiorStations(type, { yard, vip, room, area, visitor, house, household, car })).some(does); },
    recentre() { if (inside) setInside(false); zoom = 1; top = false; placeCamera(); },
    // Where a thing or a spot stands, and a white line round its shape, for the bubbles.
    spot3(s) {
      if (s.floor !== undefined && s.floor !== me.floor) return null; const it = s.thing || s.fixture;
      if (!it) return s.at ? { x: s.at[0], z: s.at[1], low: .04, high: 1.1 } : null;
      const T = [...floors[me.floor].ownThings, ...floors[me.floor].things].find((x) => x.it === it); return { x: it[1], z: it[2], low: .04, high: Math.min(2.3, T ? T.box.max.y : 1.1) };
    },
    glow(s) {
      const it = s.thing || s.fixture; if (!it || deco) return null; let o; try { o = buildItem(it[0], Math.max(0, plan.floors[me.floor].items.indexOf(it)) + me.floor * 100); } catch { return null; }
      const geos = new Set(); o.traverse((c) => { if (c.isMesh) geos.add(c.geometry); });
      o.position.set(it[1], .04 + (thingById(it[0].slice(2))?.y || 0), it[2]); o.rotation.y = (it[3] || 0) * Math.PI / 180; scene.add(o); const undo = silhouette(o, '#ffffff', frame ? .075 : .045);
      return () => { undo(); scene.remove(o); for (const g of geos) if (g !== boxGeo1) g.dispose(); };
    },
    // Somebody in here by id, or a real player by name, for the bubbles round them.
    find: (key) => floors[me.floor].people.find((p) => p.npc.id === key && p.ch.visible)?.ch || [...(peers?.bodies?.values() || [])].find((b) => b.name === key && b.mesh.visible)?.mesh || null,
    get view() { return { cam: activeCam(), rect: canvas.getBoundingClientRect() }; },
    presence, canConverse, emote, club, get spot() { return { x: me.x, z: me.z, floor: me.floor }; },
    // A show in the club: yours, or another player's beside where they stand.
    show(kind, info) {
      club?.play(kind, { ...info, at: info.at || { x: me.x, z: me.z } }, t);
      // Step back so your parade, your name board and the crowd fit on the screen.
      if (club && info.mine && inside && kind !== 'song') { zoomed = true; camDist = Math.max(camDist, kind === 'dorime' || kind === 'bottle' ? 8.4 : 7); camPitch = Math.min(camPitch, .52); }
    }, hideRooms, decorate, get plan() { return plan; },
    select: (ref) => { if (deco) select(ref); },
    // Turns the chosen item a quarter turn, sliding it a little if it needs the space.
    turnItem() {
      const P = deco?.sel && floors[me.floor].pieces.get(deco.sel); if (!P) return;
      const [kind, x, z, r = 0] = P.it, next = (r + 90) % 360; let why = 'taken';
      for (const [dx, dz] of [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]) { const s = snap(plan, me.floor, kind, x + dx, z + dz, next); why = clash(plan, me.floor, deco.sel, kind, s.x, s.z, s.r) || deco.api.onMove(deco.sel, [me.floor, s.x, s.z, s.r]); if (!why) break; }
      status.textContent = why ? `It cannot turn here. ${NO[why] || ''}` : 'Turned.'; return why;
    },
    screenOf(x, z) { const v = new THREE.Vector3(x, 0.04, z).project(activeCam()), r = canvas.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; },
    // Choosing walls: seen from a slant, or there would be no walls to see.
    decoTilt(on) { if (deco && !!deco.tilt !== on) { deco.tilt = on; placeCamera(); } },
    decoSpace(px) { if (deco && deco.space !== px) { deco.space = px; placeCamera(); } },
    decoView: () => deco && { floor: me.floor, x: deco.x, z: deco.z }, showRoom(fi, rect) { if (!deco) return; if (fi !== me.floor) { select(null); setFloor(fi); player.visible = false; } lookAtRoom(rect); }, talkNearest: () => talkNearest(), known: () => floors[me.floor].people.map((p) => p.npc.name).filter((n) => studentBy(n)),
    setExpression: expression => setPlayerExpression(player, expression),
    // The selected object wins over other rooms offering the same action.
    walkToAction(action, preferred, instantly = false) {
      if (me.aisle) returnToBuilding();
      const label = action.label;
      const fits = (x) => !x.for || !gender || x.for === gender;
      if (action.touch) return walkToThing(action, preferred);
      let target = stationAt(preferred?.id, preferred?.floor) || stations.find(x => x.pattern && fits(x) && new RegExp(x.pattern, 'i').test(label));
      // Brothers pray in the main hall, sisters in the women's section, whichever spot was selected.
      if (target && !fits(target)) { target = stations.find((x) => x.pattern === target.pattern && fits(x)) || target; preferred = null; }
      if (!target && preferred?.thing) return walkToThing(action, preferred);
      if (!target) { selected = null; return Promise.resolve(true); }
      if (disposed || routine.active()) return Promise.resolve(false);
      const staged = action.lecture || action.gst ? null : stageFor(label, target, target.approach);
      held.clear(); cancelApproach();
      selected = { ...target, fixture: preferred?.fixture, staged };
      const floor = plan.floors[target.floor], kind = routineKind(action);
      const dining = !staged && (kind === 'eat' && ['food','snack','cook','dine'].includes(target.id) ||
        kind === 'talk' && target.id === 'dine');
      const F = floors[target.floor];
      if (dining) {
        selected.seat = diningSeat(floor, selected, me.floor === target.floor ? me : landing(plan), F.nav,
          (x,z) => F.people.some(p => p.ch.visible && Math.hypot(p.ch.position.x-x,p.ch.position.z-z) < .6));
      }
      const item = staged ? null : selected.seat?.fixture || fixtureFor(floor, selected, kind);
      let approach = staged?.layout.approach || selected.seat?.approach || target.approach;
      if ((action.lecture || action.gst) && type === 'faculty') approach = {x:.85,z:3};
      if (item?.[0] === 'sofa') {
        // Approach from the aisle between the door and the coffee table.
        const aisle = { x: item[1] + .55, z: item[2] - .72 };
        if (floors[target.floor].nav.walkable(aisle)) approach = aisle;
      }
      if (item && ['wc','shower'].includes(item[0])) {
        const front = { x: item[1], z: item[2] + 1.15 };
        if (floors[target.floor].nav.walkable(front)) approach = front;
      }
      // Coming back to the game: they are already there.
      if (instantly) {
        if (target.floor !== me.floor) setFloor(target.floor);
        me.path = []; me.after = null; me.x = approach.x; me.z = approach.z;
        player.rotation.y = selected.seat ? Math.atan2(item[1]-me.x,item[2]-me.z) : faceToward(target, item);
        return Promise.resolve(true);
      }
      return new Promise(resolve => {
        pending = resolve;
        walkTo(approach, target.floor, () => {
          player.rotation.y = selected.seat ? Math.atan2(item[1]-me.x,item[2]-me.z) : faceToward(target, item);
          pending = null; resolve(true);
        }, selected.seat ? 'Walking to a free seat…' : `Walking to ${target.label}…`, true);
      });
    },
    stopAction() {
      if (attendingClass) return leaveClass();
      wasPerforming = false; routine.finish(); status.textContent = 'Stopped.';
    },
    // Somebody comes in through your door and stands with you. Gives a way to send them out again.
    visitor(name) {
      const m = studentBy(name), F = floors[me.floor], door = plan.start; if (!m || !frame || disposed) return null;
      const spots = Array.from({ length: 16 }, (_, i) => ({ x: me.x + Math.cos(i * .785) * (i < 8 ? 1.3 : 2), z: me.z + Math.sin(i * .785) * (i < 8 ? 1.3 : 2) })).filter((q) => q.x > frame[0] && q.x < frame[2] && q.z > frame[1] && q.z < frame[3] && F.nav.walkable(q) && F.nav.canTalk(me, q));
      const to = spots[0] || door, ch = makeCharacter(); applyCharacterAppearance(ch, m.look); ch.scale.setScalar(SCALE); ch.position.set(door.x, .04, door.z); F.g.add(ch);
      const tag = makeLabel(name, { size: 40, scale: .34, depthTest: true, bg: 'rgba(122,74,30,.9)' }); tag.position.y = 2.75; ch.add(tag); own.mats.push(tag.material); own.texs.push(tag.material.map);
      const P = { guest: true, ch, x: to.x, z: to.z, rot: Math.atan2(me.x - to.x, me.z - to.z) * 180 / Math.PI, pose: 'stand', act: 'chat', phase: 2, baseY: .04, npc: { id: 'visitor:' + name, name, gender: m.gender, role: 'student', title: 'Visitor', floor: me.floor, index: 99 } };
      const walk = F.nav.path(door, to) || [to]; P.arrival = { path: walk.length ? walk : [to], delay: 0 }; F.people.push(P); sound?.sfx?.door?.();
      const gone = () => { const i = F.people.indexOf(P); if (i >= 0) F.people.splice(i, 1); ch.removeFromParent(); };
      return { get here() { return !P.arrival; }, leave() { if (disposed || !F.people.includes(P)) return; P.x = door.x; P.z = door.z; P.arrival = { path: F.nav.path(ch.position, door) || [door], delay: 0 }; setTimeout(() => { if (!disposed) { sound?.sfx?.door?.(); gone(); } }, 3200); } };
    },
    // Join the shortest line at the taps and wait your turn. Says false if you left before your bucket was full.
    async fetchWater(jumped) {
      const T = f0.taps; if (!T || disposed || me.floor !== 0) return true;
      held.clear(); cancelApproach(); endGesture();
      const { ahead, done } = T.join(me, player); status.textContent = ahead ? `${ahead} ${ahead === 1 ? 'person' : 'people'} in front of you.` : 'Your turn!';
      const ok = await done; if (ok && !disposed) { sound?.sfx?.done?.(); status.textContent = 'Bucket full!'; jumped?.(); }
      return ok;
    },
    performAction(action, until, lesson, idle = false) {
      if (disposed) return;
      yields = idle && !lesson;
      held.clear(); me.path = []; me.after = null; endGesture();
      const kind = routineKind(action), staged = action.lecture || action.gst || action.touch ? null : selected?.staged || stageFor(action.label, null, { x: me.x, z: me.z });
      const fixture = action.touch ? selected?.seat?.fixture || null : selected?.seat?.fixture || fixtureFor(plan.floors[me.floor], selected, kind);
      if (action.lecture || action.gst) {
        hall ??= lectureRoom({scene,box,mergeStatic,own,scale:SCALE,textSprite});
        hall.teach(lesson.code);
        attendingClass = { lesson, occupied:lesson.seats.occupied, yaw:camYaw };
        exit.textContent = '🚪 Leave class';
        hideRooms();
        floors[me.floor].g.visible = false; mat3.visible = false;
        hall.group.visible = true; camYaw = Math.PI + .24; envT = 0;
        routine.start('study', until, hall.fixture);
        status.textContent = lecturerFor(lesson.code).name + ' · ' + lesson.code;
        return;
      }
      if (staged) return perform(staged, action, until);
      routine.start(kind, until, fixture);
      status.textContent = action.label;
    },
    // Photo mode: draw a fresh frame and copy it straight away (WebGL clears it after compositing).
    snapshot() { renderer.render(scene, activeCam()); return canvas.toDataURL('image/jpeg', 0.92); },
    setRoom(next) {
      room = next; plan = planFor(type, { yard, room, area, house, household, car, alone }); houseFloor = null;
      refreshOwn(); stations = stationsOf(plan); if (!deco) stepClear();
    },
    dispose() {
      cancelApproach(); routine.finish(); f0.taps?.drop();
      hall?.dispose(); audienceView?.dispose(); club?.dispose();
      shortNames?.disconnect(); hush?.disconnect(); disposed = true; cancelAnimationFrame(raf); ro.disconnect();
      document.removeEventListener('visibilitychange', interruptWalk);
      removeEventListener('blur', releaseKeys);
      removeEventListener('keydown', onKey); removeEventListener('keyup', onKey);
      canvas.onpointerdown = canvas.onpointermove = canvas.onpointerup = canvas.onpointercancel = canvas.onwheel = null;
      scene.traverse((o) => {
        if (o instanceof THREE.Sprite) { o.material.map?.dispose(); o.material.dispose(); }
        if (o.userData.appearanceParts) for (const m of Object.values(o.userData.appearanceParts)) if (m instanceof THREE.Material) m.dispose();
      });
      own.geos.forEach((g) => g.dispose()); own.mats.forEach((m) => m.dispose()); own.texs.forEach((x) => x.dispose());
      for (const F of floors) if (F.ownRes) { F.ownRes.geos.forEach((x) => x.dispose()); F.ownRes.mats.forEach((x) => x.dispose()); }
      renderer.renderLists.dispose();
      host.replaceChildren();
    },
  };
}
