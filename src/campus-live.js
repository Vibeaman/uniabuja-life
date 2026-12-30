// Real players on campus. Talks to server/campus and draws the others near you. With no server, no
// connection or no sign-in the game simply carries on by itself.
import { yabText } from './yabs.js';
import { makeCharacter, animateEmote, animateWalk, applyCharacterAppearance, resetEmote } from './character.js';
import { makeKeke, makeLabel, capLabel } from './world.js';
import { readRide } from './cars.js';
import { CAR_SCALE, makeCar } from './car-models.js';
import { normaliseAppearance } from './wardrobe.js';
import { LIVE } from './move-home.js';

// The campus server. It only answers the live addresses, so previews and local builds are single-player
// unless VITE_CAMPUS_URL points somewhere else.
export const CAMPUS_SERVER = 'wss://uniabuja-life-campus-production.up.railway.app';
export const campusUrl = (env, origin) => env?.VITE_CAMPUS_URL || (env?.PROD && LIVE.includes(origin) ? CAMPUS_SERVER : '');
export const CAMPUS_URL = campusUrl(import.meta.env, globalThis.location?.origin);
const NAMES = 5, NAMES_WITHIN = 24; // name tags for the closest few, so a crowd stays readable
const LATE = 320; // others are shown a moment behind, so movement stays smooth between updates
const turn = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

// Where a player is at a moment, from the updates either side of it.
export function placeAt(trail, t) {
  let i = trail.length - 1;
  while (i > 0 && trail[i].t > t) i--;
  const a = trail[i], b = trail[i + 1];
  if (!b || t <= a.t) return { x: a.x, z: a.z, r: a.r };
  const k = Math.min(1, (t - a.t) / (b.t - a.t));
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, r: turn(a.r, b.r, k) };
}
export function follow(trail, at) {
  const last = trail.at(-1);
  if (last && Math.hypot(at.x - last.x, at.z - last.z) > 25) trail.length = 0; // a keke trip or a door: do not slide across campus
  else if (last && at.t - last.t > 450) trail.push({ ...last, t: at.t - 220 }); // was standing still until just now
  trail.push(at);
  if (trail.length > 12) trail.splice(0, trail.length - 12);
}

// token() → sign-in token. self() → { x, z, r, ride, place, hidden, look } or null when there is nobody to show.
export function createLive({ url, token, self, changed = () => {}, heard = () => {}, blocked = () => [], takesYabs = () => true, Socket = globalThis.WebSocket, now = () => performance.now(), later = setTimeout, patience = 8000 }) {
  const peers = new Map();
  let fastMail=false, pushKey='', tables=false, yabs=false, seated=false, joins=0, place = '', ws = null, joined = false, online = null, name = null, wait = 2000, stopped = !url, why = '', opening = false, retry = 0, sentAt = 0, sentKey = '', sentLook = '';
  const lookOf = (s) => { const look = {}; for (const [k, v] of Object.entries(normaliseAppearance(s.look))) if (typeof v === 'string') look[k] = v; return look; };
  const waiting = new Map(); let letter = 0;
  const clear = () => { for (const f of waiting.values()) f('lost'); waiting.clear(); peers.clear(); joined = false; online = null; changed(); };
  async function open() {
    const s = self();
    if (stopped || ws || opening || !s) return;
    opening = true;
    let t; try { t = await token(); } catch { /* offline or signed out */ } finally { opening = false; }
    if (!t || stopped || ws) return again();
    const w = ws = new Socket(url);
    // On a weak network a connection can hang without failing. Drop it and try a fresh one.
    const slow = later(() => { if (w !== ws || joined) return; ws = null; clear(); wait = Math.min(wait, 4000); again(); try { w.close(); } catch { /* never opened */ } }, patience);
    w.onopen = () => { const look = lookOf(self() || s); sentLook = JSON.stringify(look); w.send(JSON.stringify({ t: 'join', token: t, look, ...(takesYabs() ? {} : { yabs: false }) })); };
    w.onmessage = (e) => { if (w === ws) hear(JSON.parse(e.data)); };
    w.onclose = (e) => {
      clearTimeout(slow);
      if (w !== ws) return;
      ws = null; clear();
      why = { 4004: 'username', 4009: 'elsewhere', 4003: 'signin' }[e.code] || '';
      if (why === 'elsewhere' || why === 'username') { stopped = true; return changed(); } // nothing to gain by trying again
      again();
    };
  }
  function again() { if (stopped || retry) return; retry = later(() => { retry = 0; open(); }, wait * (.7 + Math.random() * .6)); wait = Math.min(60000, wait * 1.8); }
  function hear(m) {
    if (m.t === 'in') { fastMail=!!m.fastMail; pushKey=typeof m.push==='string' ? m.push : ''; tables=!!m.ludo; yabs=!!m.yabs; seated=!!m.seated; joins++; joined = true; name = m.name; wait = 2000; why = ''; sentKey = ''; online = m.online; ws.send(JSON.stringify({ t: 'block', names: blocked() })); return changed(); }
    if (m.t === 'dm-back') { waiting.get(m.n)?.(m.why); return waiting.delete(m.n); }
    if (m.t === 'mail' || m.t === 'dm' || m.t === 'hey' || m.t === 'club' || m.t === 'yab-back' || m.t === 'pay' || m.t === 'paid' || /^ludo/.test(m.t)) return heard(m);
    if (m.t === 'act') { const p = peers.get(m.id); if (p) p.act = { kind: m.kind, n: m.n, at: now() }; return; }
    if (m.place && place!==m.place) { peers.clear(); place=m.place; }
    const t = now();
    for (const id of m.gone || []) peers.delete(id);
    for (const w of m.who || []) { const p = peers.get(w.id) || { id: w.id, trail: [] }; peers.set(w.id, Object.assign(p, { name: w.name, look: w.look, worn: (p.worn || 0) + 1 })); }
    for (const [id, x, z, r, ride] of m.at || []) { const p = peers.get(id); if (p) { follow(p.trail, { t, x, z, r }); p.ride = Number(ride) || 0; } }
    if (m.online && m.online !== online) { online = m.online; changed(); }

    if (m.who || m.gone) changed();
  }
  return {
    peers, open,
    // Called every frame; says where you are at most five times a second, and only when it changed.
    tell() {
      const t = now(), s = joined && t - sentAt >= 200 ? self() : null;
      if (!s) return;
      sentAt = t;
      const at = { t: 'at', x: +s.x.toFixed(2), z: +s.z.toFixed(2), r: +(s.r % (Math.PI * 2)).toFixed(2), ride: Number(s.ride) || 0, place: s.place, hidden: !!s.hidden }, key = JSON.stringify(at);
      if (key !== sentKey) { sentKey = key; ws.send(key); }
    },
    dressed() { const s = self(); if (!joined || !s) return; const look = lookOf(s), key = JSON.stringify(look); if (key !== sentLook) { sentLook = key; ws.send(JSON.stringify({ t: 'look', look })); } },
    act(kind, to) { if (joined) ws.send(JSON.stringify({ t: 'act', kind, to })); return joined; },
    // A ready-made yab by its number. The answer comes back as 'yab-back'.
    yab(to, n) { if (!joined || !yabs || ws?.readyState !== 1) return false; ws.send(JSON.stringify({ t: 'yab', to, n })); return true; },
    yabsOn(on) { if (joined && ws?.readyState === 1) ws.send(JSON.stringify({ t: 'yabs', on })); },
    get canYab() { return joined && yabs; },
    club(kind, n) { if (joined && ws?.readyState === 1) ws.send(JSON.stringify({ t: 'club', kind, n })); },
    // Sits, rolls and moves at a Ludo table (server/campus/ludo.mjs). The answer comes back through `heard`.
    ludo(what, more = {}) { if (!joined || !tables || ws?.readyState !== 1) return false; ws.send(JSON.stringify({ t: 'ludo', do: what, ...more })); return true; },
    // Whether the game is on screen, so a Ludo turn can reach you elsewhere. And the key for phone notifications.
    away(on) { if (joined && ws?.readyState === 1) ws.send(JSON.stringify({ t: 'away', on })); },
    get push() { return pushKey; },
    // The money shop's questions (src/shop.js).
    shop(m) { if (!joined || ws?.readyState !== 1) return false; ws.send(JSON.stringify(m)); return true; },
    // Which visit to the server this is, and whether a table was still being kept for you.
    get visit() { return joins; }, get seated() { return seated; },
    get tables() { return joined && tables; },
    // Answers '' once the server has passed it on, or why not.
    deliver(to,row) {
      if (!joined || ws?.readyState!==1) return;
      ws.send(JSON.stringify(fastMail ? {t:'dm',to,text:row.text,ticket:row.ticket} : {t:'act',kind:'mail',to}));
    },
    write(to, text) {
      if (!joined) return Promise.resolve('lost');
      return new Promise((done) => { const n = ++letter; waiting.set(n, done); ws.send(JSON.stringify({ t: 'dm', to, text, n })); later(() => { if (waiting.delete(n)) done('lost'); }, 10000); });
    },
    reblock() { if (joined) ws.send(JSON.stringify({ t: 'block', names: blocked() })); },
    close() { const w = ws; ws = null; clear(); if (retry) { clearTimeout(retry); retry = 0; } w?.close(); },
    // Asks the server to look again at which cars are yours, with a fresh sign-in.
    async cars() { const w = ws; if (!joined) return false; let t; try { t = await token(); } catch { return false; } if (!t || w !== ws || !joined) return false; w.send(JSON.stringify({ t: 'cars', token: t })); return true; },
    get joined() { return joined; }, get online() { return online; }, get why() { return why; }, get name() { return name; }, get place() { return place; }, get ready() { return !!url; },
    retryNow() { if (!url) return; stopped = false; wait = 2000; if (retry) { clearTimeout(retry); retry = 0; } open(); },
  };
}

export const PHRASES = { lol: '😂😂😂', hi: 'Hi! 👋', howfar: 'How far? 😄', morning: 'Good morning! ☀️', class: 'Let’s go to class 📚', welldone: 'Well done! 👏', bye: 'See you later! ✌️' };
export const ACT_FOR = 4500;
// Shows a wave or a phrase on a body: `b` keeps the bubble and pose, `a` is { kind, at }.
export function showAct(b, mesh, a, now, camera) {
  const t = a ? now - a.at : Infinity;
  if (b.saying !== a) {
    if (b.bubble) { mesh.remove(b.bubble); b.bubble.material.map.dispose(); b.bubble.material.dispose(); b.bubble = null; }
    b.saying = a;
    const says = a && (a.kind === 'wave' ? '👋' : a.kind === 'yab' ? yabText(a.n) : PHRASES[a.kind]);
    if (says && t < ACT_FOR) { b.bubble = makeLabel(says, { size: 40, scale: .44, depthTest: true, bg: 'rgba(255,255,255,.96)', color: '#0f3d2e' }); b.bubble.position.y = 3.15; mesh.add(b.bubble); }
  }
  if (b.bubble) { b.bubble.visible = t < ACT_FOR; if (camera) capLabel(b.bubble, camera, a?.kind === 'yab' ? .66 : .4); }
  const posing = t < 3200 && a.kind !== 'yab';
  if (posing) animateEmote(mesh, 'wave', t / 1000); else if (b.posing) resetEmote(mesh);
  b.posing = posing;
}

// Draws the players around you. Bodies are reused as people come and go.
// `household`: the secret id shared by people who live together. Inside their house they see each other, but
// nobody else does, and never in a bathroom.
export function indoorPresence(place, floor, rooms, position, rotation, privateScene=false, household=null) {
  const {x,z}=position, inside=rooms.filter(({rect:[x1,z1,x2,z2]})=>x>=x1 && x<=x2 && z>=z1 && z<=z2);
  const wash=/toilet|bath|shower|changing|ablution/i, closed=/bedroom|^room (?:\d+|[ab])$|your room|neighbour.s room|tenant.s room|ward\b/i;
  if (household && !privateScene && inside.some(room=>room.plot) && !inside.some(room=>wash.test(room.name))) return {place:'h:'+household+':f'+floor,x,z,r:rotation};
  const concealed=privateScene || inside.some(room=>room.own || room.plot || wash.test(room.name) || closed.test(room.name));
  // Never transmit a private location, even to the presence service.
  if (concealed) return {place:'private',hidden:true,x:0,z:0,r:0};
  return {place:place+':f'+floor,x,z,r:rotation};
}

// The player you are dating has a heart by their name.
let heart = () => null;
export const setHeart = (f) => { heart = f; };
export function createCrowd(scene, scale=1, max=16) {
  const bodies = new Map(), spare = [];
  let lastPlace;
  const undress = (b) => { b.mesh.visible = false; showAct(b, b.mesh, null, 0); if (b.label) { b.mesh.remove(b.label); b.label.material.map.dispose(); b.label.material.dispose(); b.label = null; } };
  return {
    bodies,
    update(live, dt, camera, you, show, now = performance.now()) {
      if (lastPlace!==live.place) {
        for (const b of bodies.values()) { undress(b); spare.push(b); }
        bodies.clear();
        lastPlace=live.place;
      }
      let visible=live.peers;
      if (show && visible.size>max) {
        const distance=p=>{const at=p.trail.at(-1);return at?Math.hypot(at.x-you.x,at.z-you.z)+(p.away?1000:0):Infinity;}; // people who are really here come first
        visible=new Map([...visible].sort((a,b)=>distance(a[1])-distance(b[1])).slice(0,max));
      }
      for (const [id, b] of bodies) if (!show || !visible.has(id)) { undress(b); bodies.delete(id); spare.push(b); }
      if (!show) return;
      let fresh = 1; // dressing someone takes a moment: one new person a frame
      for (const p of visible.values()) {
        if (!p.trail.length) continue;
        let b = bodies.get(p.id);
        if (!b || b.worn !== p.worn) {
          if (!fresh) { if (!b) continue; } else {
            fresh--;
            if (!b) { b = spare.pop(); if (!b) { b = { mesh: makeCharacter(), phase: 0 }; b.mesh.scale.setScalar(scale); scene.add(b.mesh); } bodies.set(p.id, b); b.last = null; b.pace = 0; }
            applyCharacterAppearance(b.mesh, p.look); b.worn = p.worn; b.mesh.visible = true;
            if (!b.label) { b.heart = p.name === heart(); b.label = makeLabel((p.name === heart() ? '❤️ ' : p.away ? '' : '🟢 ') + '@' + p.name + (p.away ? ' · away' : ''), { size: 40, scale: .34, depthTest: true, bg: p.away ? 'rgba(71,85,105,.88)' : 'rgba(29,78,216,.88)' }); b.label.position.y = 2.6; b.mesh.add(b.label); }
          }
        }
        if (b.label && b.heart !== (p.name === heart())) { b.mesh.remove(b.label); b.label.material.map.dispose(); b.label.material.dispose(); b.label = null; b.worn = null; } // dressed again next time, with or without the heart
        const at = placeAt(p.trail, now - LATE), m = b.mesh; b.name = p.name; b.away = !!p.away; m.userData.liveName=p.name;
        const speed = b.last && dt > 0 ? Math.min(12, Math.hypot(at.x - b.last.x, at.z - b.last.z) / dt) : 0;
        b.last = at; b.pace += (speed - b.pace) * Math.min(1, dt * 8);
        m.position.x = at.x; m.position.z = at.z; m.rotation.y = at.r;
        if (p.ride === 1 && !b.keke) { b.keke = makeKeke(); m.add(b.keke); }
        if (b.keke) b.keke.visible = p.ride === 1;
        // Driving: you see their car, not the driver standing in it.
        const code = p.ride >= 2 ? p.ride : 0;
        if ((b.drives || 0) !== code) {
          if (b.car) { m.remove(b.car); b.car = null; }
          const c = readRide(code); if (c) { b.car = makeCar(c.id, c.paint, CAR_SCALE); m.add(b.car); }
          for (const o of m.children) if (o !== b.car && o !== b.label && o !== b.bubble && o !== b.keke) o.visible = !code;
          b.drives = code;
        }
        b.phase += dt * (2 + b.pace * 1.9);
        animateWalk(m, b.phase, p.ride || b.pace < .15 ? 0 : Math.min(1, b.pace / 4 + .35));
        showAct(b, m, p.act, now, camera);
        b.far = Math.hypot(at.x - you.x, at.z - you.z);
      }
      [...bodies.values()].sort((a, b) => a.far - b.far).forEach((b, i) => { if (!b.label) return; b.label.visible = i < NAMES && b.far < NAMES_WITHIN; if (b.label.visible) capLabel(b.label, camera, .17); });
    },
  };
}
