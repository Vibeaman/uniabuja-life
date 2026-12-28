// Keeps your student in your player account, so you can play on any phone. The browser copy is always
// written first and stays playable offline; the account copy follows. Each account save has a number:
// a device may only replace the save it last saw, so an old phone can never wipe out newer progress.
import { deflateSync, inflateSync, strFromU8, strToU8 } from 'three/examples/jsm/libs/fflate.module.js';
import { readSave, toBytes, toText } from './move-home.js';

const SAVE = 'uniabuja-life-v1', META = 'uniabuja:cloud', SPARE = 'uniabuja-life-v1:before-cloud';
export function savedWhen(value) {
  const date = new Date(value);
  if (!value || !Number.isFinite(date.getTime())) return 'Time unknown';
  return date.toLocaleString('en-NG', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit' });
}
export const EVERY = 60000;
export const packSave = (raw) => toText(deflateSync(strToU8(raw), { level: 9 }));
export function unpackSave(body) { try { const raw = strFromU8(inflateSync(toBytes(body), { out: new Uint8Array(8e6) })); return readSave(raw) ? raw : null; } catch { return null; } }
export const labelOf = (save) => `${save.state.name.slice(0, 40)} · Day ${save.state.day}`;
export const newStudentId = () => crypto.randomUUID();

// call(params, { leaving }) → the database function. player() → account id or null. ask(title, text, choices).
export function createCloud({ call, player, storage, ask, reload, changed = () => {}, now = Date.now }) {
  let state = 'idle', savedAt = 0, frozen = false, running = null, asking = false, cleanAtHide = false;
  const set = (s) => { state = s; changed(s); };
  const read = (k) => { try { return JSON.parse(storage.getItem(k) || 'null'); } catch { return null; } };
  const meta = () => { const m = read(META); return m && m.owner === player() ? m : null; };
  const note = (revision, save) => { storage.setItem(META, JSON.stringify({ owner: player(), revision, sid: save.state.sid, at: save.at || 0 })); savedAt = now(); };
  // The student in this browser. Older saves get an id here, so copies of the same student are recognised.
  function local() {
    const raw = storage.getItem(SAVE), save = readSave(raw);
    if (!save) return null;
    if (save.state.sid) return { raw, save };
    save.state.sid = newStudentId();
    const next = JSON.stringify(save); storage.setItem(SAVE, next);
    return { raw: next, save };
  }
  const clean = (L, m) => !!m && m.sid === L.save.state.sid && m.at === (L.save.at || 0);

  async function store(L, base, options) {
    const r = await call({ operation: 'store', base_revision: base, save_body: packSave(L.raw), save_label: labelOf(L.save), student_id: L.save.state.sid }, options);
    if (r.conflict) return r;
    note(r.revision, L.save); set('saved');
    return null;
  }
  // Swap in the account's student. Whatever was here is kept as a spare.
  async function take(expected) {
    const owner=player();
    const r = await call({ operation: 'load' }), raw = r.body && unpackSave(r.body);
    if (!raw || player()!==owner) throw Error('unreadable');
    if (expected && r.revision!==expected.revision) return start();
    const here = storage.getItem(SAVE);
    frozen = true; // the running game must not write its old student back on the way out
    if (here) storage.setItem(SPARE, here);
    storage.setItem(SAVE, raw); note(r.revision, readSave(raw));
    reload();
    return 'restored';
  }
  function choose(L, cloud) {
    if (asking) return Promise.resolve('asking');
    asking = true;
    set('choosing');
    const owner = player();
    const chooseAgain = done => {
      asking = false;
      if (player() !== owner) { set('offline'); done('offline'); return; }
      start().then(done);
    };
    const same = L.save.state.sid === cloud.student;
    return new Promise((done) => ask(same ? 'You also played on another device' : 'Which student is yours?',
      same ? 'Both copies changed. Choose which progress to keep on both devices. Times are shown in your local time.' : 'These are different students. Choose which one to keep on this device and in your account.', [
        [`${cloud.label} · in your account\n${savedWhen(cloud.saved_at)}`, () => {
          if (player() !== owner || local()?.save.state.sid !== L.save.state.sid) return chooseAgain(done);
          asking = false; take(cloud).then(done, () => { frozen = false; set('offline'); done('offline'); }); }],
        [`${labelOf(L.save)} · This device\n${savedWhen(L.save.at)}`, () => {
          const l = local();
          if (player() !== owner || l?.save.state.sid !== L.save.state.sid) return chooseAgain(done);
          asking = false; store(l, cloud.revision).then((again) => done(again ? choose(l, again) : 'kept'), () => { set('offline'); done('offline'); }); }],
      ]));
  }
  // On opening the game: bring this browser and the account together.
  async function start() {
    if (!player()) return 'signed-out';
    set('checking');
    try {
      const cloud = await call({ operation: 'look' }), L = local(), m = meta();
      if (!cloud.revision) {
        if (!L) { set('idle'); return 'none'; }
        const other = read(META); // someone else's student was last kept from this browser
        if (other && other.owner !== player() && other.sid === L.save.state.sid) { set('idle'); return 'not-yours'; }
        const c = await store(L, 0); return c ? choose(L, c) : 'kept';
      }
      if (!L) return await take();
      if (m && m.revision === cloud.revision) { // nobody else has saved since we did
        if (clean(L, m)) { set('saved'); savedAt = Date.parse(cloud.saved_at) || now(); return 'same'; }
        const c = await store(L, m.revision); return c ? choose(L, c) : 'kept';
      }
      if (clean(L, m)) return await take(); // only the account has moved on
      return choose(L, cloud);
    } catch (e) { set(e?.missing ? 'idle' : 'offline'); return 'offline'; }
  }
  // While playing. Sends the newest browser copy if it has changed.
  function push(options = {}) {
    if (frozen || asking || !player()) return Promise.resolve('off');
    if (running) return running;
    const L = local(), m = meta();
    if (!L) return Promise.resolve('none');
    if (clean(L, m)) return Promise.resolve('same');
    running = (async () => {
      try {
        if (!m) return await start();
        const c = await store(L, m.revision, options); return c ? options.leaving ? 'conflict' : choose(L, c) : 'saved';
      } catch (e) { set(e?.missing ? 'idle' : 'offline'); return 'offline'; }
    })().finally(() => { running = null; });
    return running;
  }
  return {
    start, push,
    get frozen() { return frozen; },
    get state() { return player() ? state : 'signed-out'; },
    get savedAt() { return savedAt; },
    async hide() { cleanAtHide = false; const r = await push({ leaving: true }); cleanAtHide = r === 'saved' || r === 'same'; return r; },
    // Back from another app or device: if only the account moved on, follow it.
    async show() {
      const m = meta(); if (!cleanAtHide || !m || frozen || asking) return 'off';
      cleanAtHide = false;
      try { const c = await call({ operation: 'look' }); return c.revision > m.revision ? await take() : 'same'; } catch { return 'offline'; }
    },
    // Remove this browser's copy, only once the account certainly has it.
    async leave() {
      await running; const r = await push(), L = local();
      if (!L || !clean(L, meta()) || !['saved', 'same', 'kept'].includes(r)) return false;
      frozen = true; for (const k of [SAVE, META, SPARE]) storage.removeItem(k);
      return true;
    },
    line() {
      const s = player() ? state : 'signed-out', ago = Math.floor((now() - savedAt) / 60000);
      return { 'signed-out': 'Sign in to keep your student on any phone', checking: 'Checking your account…', choosing: 'Choose which save to keep', offline: 'Not saved to your account yet. Will try again', idle: 'Saved in this browser',
        saved: `Saved to your account${ago < 1 ? '' : ago < 60 ? ` · ${ago} min ago` : ''}` }[s];
    },
  };
}
