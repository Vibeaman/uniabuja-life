// The game is moving from its first address to its own domain. Browsers keep saves separately for each
// address, so a player carries theirs across: the old address packs it into the link it opens, and the
// new one unpacks it. Nothing is sent to a server, sign-ins are never included, and the old save stays.
import { deflateSync, inflateSync, strFromU8, strToU8 } from 'three/examples/jsm/libs/fflate.module.js';

export const OLD_HOME = 'https://uniabuja-life.vercel.app', NEW_HOME = 'https://uniabujalife.xyz';
// The addresses where accounts, transfers and Google sign-in work.
export const LIVE = [OLD_HOME, NEW_HOME];
const SAVE = 'uniabuja-life-v1', PHOTOS = 'uniabuja-life-gram', SOUND = 'uniabuja-sound', MOVED = 'uniabuja-moved', META = 'uniabuja:cloud', SPARE = 'uniabuja-life-v1:before-move';
const LONGEST = 60000; // characters a link can safely hold in every phone browser

export const toText = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, ''); };
export const toBytes = (text) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
const zip = (o) => toText(deflateSync(strToU8(JSON.stringify(o)), { level: 9 }));

export function readSave(raw) {
  try {
    const save = JSON.parse(raw), s = save?.state;
    return typeof s?.name === 'string' && Number.isFinite(s.day) && Number.isFinite(s.money) ? save : null;
  } catch { return null; }
}
function readMeta(raw) {
  try { const m = typeof raw === 'string' ? JSON.parse(raw) : raw; return /^[\w-]{1,64}$/.test(m.owner) && /^[\w-]{8,64}$/.test(m.sid) && Number.isInteger(m.revision) && Number.isFinite(m.at) ? { owner: m.owner, revision: m.revision, sid: m.sid, at: m.at } : null; } catch { return null; }
}
// Returns the packed save, and how many UniGram photos were too big to fit.
export function pack(storage) {
  const save = storage.getItem(SAVE);
  if (!readSave(save)) return null;
  let photos = [];
  try { photos = Object.entries(JSON.parse(storage.getItem(PHOTOS) || '{}')); } catch { /* leave them */ }
  // Which account copy this is, so the account knows it is the same student after the move. Not a sign-in.
  const base = { v: 1, save, sound: storage.getItem(SOUND), cloud: readMeta(storage.getItem(META)) }, kept = {};
  let packed = zip({ ...base, photos: kept }), left = photos.length;
  for (const [id, img] of photos.reverse()) { // newest first
    const more = zip({ ...base, photos: { ...kept, [id]: img } });
    if (more.length > LONGEST) break;
    kept[id] = img; packed = more; left--;
  }
  return packed.length > LONGEST * 5 ? null : { packed, left };
}
export function unpack(text) {
  try {
    const zipped = toBytes(text), out = new Uint8Array(8e6), bytes = inflateSync(zipped, { out });
    const box = JSON.parse(strFromU8(bytes));
    if (box.v !== 1 || !readSave(box.save)) return null;
    const photos = Object.fromEntries(Object.entries(box.photos || {}).filter(([, img]) => typeof img === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(img)).slice(0, 12));
    return { save: box.save, photos, cloud: readMeta(box.cloud), sound: ['on', 'off'].includes(box.sound) ? box.sound : null };
  } catch { return null; }
}
export function unload(box, storage) {
  const here = storage.getItem(SAVE);
  if (here) storage.setItem(SPARE, here); // the one being replaced, just in case
  storage.setItem(SAVE, box.save);
  if (box.cloud) storage.setItem(META, JSON.stringify(box.cloud));
  if (box.sound) storage.setItem(SOUND, box.sound);
  try { if (Object.keys(box.photos).length) storage.setItem(PHOTOS, JSON.stringify(box.photos)); } catch { /* full: the student matters more */ }
}
// Only a link opened from the old address counts. Anyone can write a link; nobody else can send this page there.
export const fromOldHome = (referrer) => { try { return new URL(referrer).origin === OLD_HOME; } catch { return false; } };

// ---------- On the new address ----------
const who = (raw) => { const s = readSave(raw).state; return `${s.name} · Day ${s.day}`; };
export function ask(title, text, choices) {
  const box = document.createElement('dialog'); box.className = 'move-box';
  const h = document.createElement('h2'), p = document.createElement('p'); h.textContent = title; p.textContent = text; box.append(h, p);
  for (const [label, run] of choices) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = () => { box.close(); box.remove(); run?.(); }; box.append(b); }
  document.body.append(box); box.showModal();
  box.onclose = () => { if (box.isConnected) box.showModal(); }; // Escape is not an answer
}
function arrive() {
  const m = /^#move=([\w-]+)$/.exec(location.hash);
  if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  const box = unpack(m[1]);
  if (!fromOldHome(document.referrer)) return ask('That link can’t move a student', 'Open uniabuja-life.vercel.app in the browser you normally play in and tap “Move” there. Your student is still safe on it.', [['Okay']]);
  if (!box) return ask('Your student didn’t arrive', 'The link was cut short. Go back to the old address and try again. Your student is still safe there.', [['Go back', () => location.assign(OLD_HOME)], ['Stay here']]);
  try {
    const here = localStorage.getItem(SAVE);
    if (here && here !== box.save && readSave(here)) {
      return ask('Which student should stay?', 'There is already a student on this address. Only one can be kept.', [
        [`Bring over ${who(box.save)}`, () => { unload(box, localStorage); location.reload(); }], [`Keep ${who(here)}, already here`]]);
    }
    unload(box, localStorage);
    welcome = who(box.save);
  } catch { ask('This browser is blocking saves', 'Turn off private browsing and try again. Your student is still safe on the old address.', [['Okay']]); }
}
let welcome = '';

// ---------- On the old address ----------
async function offer() {
  let ready = false;
  try { const r = await fetch(NEW_HOME + '/home.json', { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(10000) }); const j = r.ok && await r.json(); ready = j?.game === 'uniabuja-life' && j.open === true; } catch { /* not ready yet */ }
  const doors = document.querySelector('.intro-doors');
  if (!ready || !doors) return;
  const raw = localStorage.getItem(SAVE), mine = readSave(raw), card = document.createElement('section'); card.className = 'move-card';
  const moved = localStorage.getItem(MOVED);
  const b = document.createElement('b'), p = document.createElement('p'), go = document.createElement('button'); go.type = 'button';
  b.textContent = 'We have a new home: uniabujalife.xyz';
  const start = () => { // pack again on the tap, so nothing played since is missed
    const box = pack(localStorage);
    if (!box) { p.textContent = 'This save is too big to move by link. Keep playing here for now.'; return; }
    if (box.left && !go.dataset.sure) { go.dataset.sure = '1'; p.textContent = `Your student, money, clothes and progress will move. ${box.left} UniGram photo${box.left > 1 ? 's are' : ' is'} too big and will stay here.`; go.textContent = 'Move anyway'; return; }
    localStorage.setItem(MOVED, '1');
    location.assign(NEW_HOME + '/#move=' + box.packed);
  };
  if (mine && !moved) { p.textContent = 'Take your student with you. Everything you own moves too, and a copy stays here. Then sign in there with the same Google account.'; go.textContent = `Move ${mine.state.name} · Day ${mine.state.day}`; go.onclick = start; }
  else { p.textContent = mine ? 'You have already moved your student. Carry on over there.' : 'Start your student there. It’s the same game.'; go.textContent = 'Open uniabujalife.xyz'; go.onclick = () => location.assign(NEW_HOME); }
  card.append(b, p, go);
  if (mine && moved) { const again = document.createElement('button'); again.type = 'button'; again.className = 'quiet'; again.textContent = 'Move this student again'; again.onclick = () => { again.remove(); start(); go.onclick = start; }; card.append(again); }
  doors.before(card);
}

if (typeof document !== 'undefined' && typeof location !== 'undefined') {
  if (location.hostname === 'www.uniabujalife.xyz') location.replace(NEW_HOME + location.pathname + location.search + location.hash);
  else if (location.origin === NEW_HOME) arrive();
  else if (location.origin === OLD_HOME) offer();
}
// Said once the game is ready to show it.
export const arrivalNote = () => { const n = welcome; welcome = ''; return n && `${n} has moved in. Sign in with the same Google account to keep them saved on any phone.`; };
