// Phone notifications on this phone: asking, turning them on and off, and choosing what to hear about.
// public/push-sw.js shows them. The limits (two a day, none at night) are kept by the database.
import { OLD_HOME } from './move-home.js';

export const KINDS = [['msg', 'Messages', 'When a player writes to you'], ['cash', 'Money', 'When someone sends you cash'], ['love', 'Dating', 'When someone asks you out'], ['ludo', 'Ludo', 'When it is your turn and you have left the game']];
export const GO = /^(chats(:[a-z][a-z0-9_]{2,19})?|love|ludo)$/;
const KEY = 'uniabuja:push', DAY = 864e5;
const kept = (box) => { try { return JSON.parse(box?.getItem(KEY)) || {}; } catch { return {}; } };
const keep = (box, v) => { try { box?.setItem(KEY, JSON.stringify(v)); } catch { /* storage blocked */ } };

const APPLE = (n) => /iPhone|iPad|iPod/.test(n.userAgent || '') || (/Mac/.test(n.platform || '') && n.maxTouchPoints > 1);
// Pages opened inside Instagram, Snapchat and the like can never show notifications.
const INSIDE = /Instagram|FBAN|FBAV|Snapchat|TikTok|musical_ly|BytedanceWebview|WhatsApp/i;
// 'on', 'off', 'blocked' (they said no to the phone), 'iphone' (add it to the Home Screen first), 'inside' another app, or 'none'.
export function phoneState(w = globalThis, on = false) {
  const n = w.navigator || {};
  if (w.location?.origin === OLD_HOME) return 'none';
  if (INSIDE.test(n.userAgent || '')) return 'inside';
  if (!('serviceWorker' in n) || !('PushManager' in w) || !('Notification' in w)) return APPLE(n) && !n.standalone ? 'iphone' : 'none';
  if (w.Notification.permission === 'denied') return 'blocked';
  return on && w.Notification.permission === 'granted' ? 'on' : 'off';
}
// Asked once they have had some fun: never on their first day here, and at most twice, two weeks apart.
export function mayAsk(box, state, minutes, now = Date.now()) {
  const m = kept(box), today = Math.floor(now / DAY);
  if (!m.first) { keep(box, { ...m, first: today }); return false; }
  return (state === 'off' || state === 'iphone') && !m.done && today > m.first && minutes >= 5 && (m.no || 0) < 2 && now - (m.noAt || 0) > 14 * DAY;
}
export const notNow = (box, now = Date.now()) => { const m = kept(box); keep(box, { ...m, no: (m.no || 0) + 1, noAt: now }); };
export const settled = (box) => keep(box, { ...kept(box), done: true });

const bytes = (t) => Uint8Array.from(atob(t.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
const same = (sub, key) => { const k = sub.options?.applicationServerKey; if (!k) return true; const a = new Uint8Array(k), b = bytes(key); return a.length === b.length && a.every((x, i) => x === b[i]); };
const card = (sub) => { const j = sub.toJSON(); return { endpoint: j.endpoint, p256dh: (j.keys?.p256dh || '').replace(/=+$/, ''), auth: (j.keys?.auth || '').replace(/=+$/, '') }; };
const current = async (w) => (await (await w.navigator?.serviceWorker?.getRegistration?.('/'))?.pushManager?.getSubscription?.()) || null;
// Signing out: this phone stops hearing about that player at once, even with no connection to us.
export async function dropPhone(w = globalThis) { try { await (await current(w))?.unsubscribe(); } catch { /* nothing to drop */ } }

// call(operation, more) asks the database; key() is the public key the campus server gave us, '' when it sends none.
export function createPhoneAlerts({ call, key, who = () => null, w = globalThis, box = globalThis.localStorage, changed = () => {} }) {
  let on = false, off = [], busy = false, note = '', matched = '';
  const tell = async (operation, more = {}) => { const r = await call({ operation, ...more }); off = Array.isArray(r?.off) ? r.off : []; return r; };
  const attempt = async (f) => { if (busy) return; busy = true; note = ''; changed(); try { await f(); } catch (e) { note = e.say || 'That did not work. Check your connection and try again.'; } busy = false; changed(); };
  async function join(sub, reg) {
    if (sub && !same(sub, key())) { await sub.unsubscribe(); sub = null; }
    sub ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key()) });
    await tell('on', { device: card(sub) }); on = true; settled(box);
  }
  return {
    get state() { return key() ? phoneState(w, on) : 'none'; }, get off() { return off; }, get busy() { return busy; }, get note() { return note; },
    // Once per visit and player: this phone now belongs to whoever is signed in.
    async match() {
      const now = key() && who(); if (!now || matched === now || phoneState(w) === 'none') return; matched = now;
      try { const reg = await w.navigator.serviceWorker?.getRegistration('/'), sub = await reg?.pushManager.getSubscription(); if (sub && w.Notification.permission === 'granted') { await join(sub, reg); changed(); } } catch { matched = ''; }
    },
    // The phone only shows its question while their tap is still fresh, so it comes first.
    turnOn: () => attempt(async () => {
      if (await w.Notification.requestPermission() !== 'granted') { note = w.Notification.permission === 'denied' ? '' : 'Your phone needs you to tap Allow.'; return; }
      const reg = await w.navigator.serviceWorker.register('/push-sw.js', { scope: '/' }); await w.navigator.serviceWorker.ready;
      await join(await reg.pushManager.getSubscription(), reg);
    }),
    turnOff: () => attempt(async () => { const sub = await current(w); on = false; if (sub) { const device = card(sub); await sub.unsubscribe(); await tell('off', { device }).catch(() => {}); } }),
    choose: (kind) => attempt(async () => { await tell('kinds', { off_kinds: off.includes(kind) ? off.filter((k) => k !== kind) : [...off, kind] }); }),
  };
}

const steps = (list) => `<ol class="pa-steps">${list.map((t) => `<li>${t}</li>`).join('')}</ol>`;
export function alertsPage(p, head) {
  const s = p.state, off = p.busy ? 'disabled' : '', body = {
    on: () => `<p class="ph-sub"><b>On for this phone.</b> Choose what you want to hear about.</p>` +
      KINDS.map(([k, name, when]) => { const yes = !p.off.includes(k); return `<button class="ph-row ph-btn pa-row" role="switch" aria-checked="${yes}" data-push="${k}" ${off}><span>${name}<small>${when}</small></span><b>${yes ? 'On' : 'Off'}</b></button>`; }).join('') +
      `<button class="ph-row ph-btn" data-push="stop" ${off}><span>Turn off on this phone</span></button>`,
    off: () => `<p class="ph-sub">Hear when a player messages you, sends you money or asks you out, and when it is your turn in Ludo.</p><button class="pa-go" data-push="start" ${off}>${p.busy ? 'One moment…' : 'Turn on notifications'}</button>`,
    blocked: () => '<p class="ph-sub"><b>Your phone is blocking them.</b> Open your phone’s settings, find this game or your browser under Notifications, and allow them. Then come back here.</p>',
    iphone: () => '<p class="ph-sub">On an iPhone the game must be on your Home Screen first. It needs iOS 16.4 or newer.</p>' + steps(['In Safari, tap the Share button (the square with an arrow).', 'Choose <b>Add to Home Screen</b>, then <b>Add</b>.', 'Open UniAbuja Life from your Home Screen and sign in. Your student will be there.', 'Tap ••• and Notifications, and turn them on.']),
    inside: () => '<p class="ph-sub">You opened the game inside another app, and those cannot show notifications. Open <b>uniabujalife.xyz</b> in Safari or Chrome, then come back here.</p>',
    none: () => '<p class="ph-sub">Notifications are not available here right now.</p>',
  }[s]();
  return head('Notifications') + `<section class="pa">${body}<p class="pa-note" role="status">${p.note}</p>${s === 'on' || s === 'off' || s === 'iphone' ? '<p class="ph-sub">Two a day at most. None between 10 at night and 7 in the morning, unless you are in the middle of a Ludo game. We never show what a message says.</p>' : ''}</section>`;
}
