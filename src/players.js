// Talking to real players: the list of chats, one conversation, and sending cash.
import { statusText } from './away-sims.js';
export const QUICK = [500, 1000, 5000, 10000], SEND_MIN = 100, SEND_MAX = 50000, SEND_DAY = 100000;
const KEEP = 60, PEOPLE = 40;
const cash = (n) => '₦' + n.toLocaleString('en-NG');
export const WHY = { uncertain:'Delivery unconfirmed. Check your chat before sending again.', unavailable:'This player is unavailable.', away: 'They are not online right now, so this was not delivered.', slow: 'You are sending too fast. Wait a moment.', strangers: 'You have messaged many new people. Take a short break.', lost: 'Not sent. You are not connected right now.', empty: 'Write something first.' };

// Cache the latest lines per username. Older local-only conversations are never uploaded.
export function createInbox(storage, now = Date.now) {
  let me = null, all = Object.create(null);
  const key = () => 'uniabuja:dm:' + me;
  const keep = () => { try { storage.setItem(key(), JSON.stringify(all)); } catch { /* full or blocked: this visit only */ } };
  const last = (c) => c.log.at(-1)?.at || 0;
  return {
    use(name) { if (!name || name === me) return; me = name; try { all = JSON.parse(storage.getItem(key())) || {}; } catch { all = {}; } all = Object.assign(Object.create(null), typeof all==='object' && !Array.isArray(all) ? all : {}); },
    get name() { return me; },
    merge(row) {
      const log=all[row.who]?.log;
      const old=log?.find(m=>(row.id && m.id===row.id) ||
        (row.ticket && Boolean(m.mine)===Boolean(row.mine) && m.ticket===row.ticket));
      if (old?.id || (old && !row.id)) return false;
      if (log?.length>=KEEP && row.at<log[0].at) return false;
      if (old) {
        Object.assign(old,{id:row.id,at:row.at,text:row.text});
        delete old.failed;
        delete old.pending;
        log.sort((a,b)=>a.at-b.at);
        keep();
      } else this.add(row.who,row.text,row.mine,'',{id:row.id,at:row.at,ticket:row.ticket});
      return !old;
    },
    add(who, text, mine, failed = '', extra={}) {
      const c = all[who] ||= { log: [], unread: 0 }, line = { text: String(text), mine: mine ? 1 : 0, at: now(), ...extra, ...(failed ? { failed } : {}) };
      c.log.push(line); if (extra.id) c.log.sort((a,b)=>a.at-b.at); c.log.splice(0, c.log.length - KEEP); if (!mine) c.unread=Math.min(KEEP,c.unread+1);
      for (const old of Object.entries(all).sort((a, b) => last(b[1]) - last(a[1])).slice(PEOPLE)) delete all[old[0]];
      keep(); return line;
    },
    save: keep,
    log: (who) => all[who]?.log || [],
    read(who) { if (all[who]?.unread) { all[who].unread = 0; keep(); } },
    drop(who) { delete all[who]; keep(); },
    people: () => Object.entries(all).sort((a, b) => last(b[1]) - last(a[1])).map(([name, c]) => ({ name, unread: c.unread, text: c.log.at(-1)?.text || '', at: last(c) })),
    get unread() { return Object.values(all).reduce((n, c) => n + (c.unread || 0), 0); },
  };
}
export const forgetChats = (storage) => { for (let i = storage.length - 1; i >= 0; i--) { const k = storage.key(i); if (k?.startsWith('uniabuja:dm:')) storage.removeItem(k); } };

// ---------- Cash ----------
// The cash leaves your student first and the send is remembered, so a dropped network can neither lose it nor send it twice.
export function startSend(s, to, amount, ticket) {
  if (s.sending) return 'Your last payment is still going through. Try again in a moment.';
  if (!Number.isInteger(amount) || amount < SEND_MIN || amount > SEND_MAX) return `Send between ${cash(SEND_MIN)} and ${cash(SEND_MAX)}.`;
  if (amount > s.money) return `You only have ${cash(Math.floor(s.money))}.`;
  s.money -= amount; s.sending = { to, amount, ticket };
  return '';
}
const REFUSED = { daily_limit: `You can send ${cash(SEND_DAY)} a day, or ₦10,000 in your first three days. Try again tomorrow.`, unknown_player: 'No player has that username any more.', not_enough: 'The bank could not see that much money in your account yet. Wait a minute and try again.', they_are_full: 'They have received a lot today. Try again tomorrow.', register_first: 'Choose a username first.' };
// Answers { state: 'none' | 'sent' | 'waiting' | 'refused', to, amount, msg }.
export async function finishSend(current, call) {
  const s = current(), p = s?.sending;
  if (!p) return { state: 'none' };
  let state = 'sent', msg = '';
  try { await call({ username: p.to, amount: p.amount, ticket: p.ticket }); }
  catch (e) {
    // Only a clear no from the database gives the cash back. Anything else may have gone through, so ask again later.
    if (e?.status !== 400 && e?.status !== 404) return { state: 'waiting', ...p };
    state = 'refused'; msg = REFUSED[e.code] || 'That could not be sent.';
  }
  if (s.sending?.ticket !== p.ticket) return { state: 'none' };
  delete s.sending;
  if (state === 'refused') s.money += p.amount;
  return { state, msg, to: p.to, amount: p.amount };
}

// ---------- Screens ----------
const when = (at) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
export function playersView({ esc, head, inbox, near, line, ready, canUse, status = () => null }) {
  let h = head('Players') + `<p class="ph-sub">${esc(line)}</p>`;
  if (!canUse) return h + `<button class="ph-row ph-btn" data-app="account"><span>${ready ? 'Sign in and choose a username' : 'Player account'}</span><b>›</b></button>`;
  const row = (name, text, unread = 0) => `<button class="pl-row" data-player="${esc(name)}"><span class="pl-dot${status(name)?.on ? ' on' : ''}" aria-hidden="true">${esc(name[0].toUpperCase())}</span><span><b>@${esc(name)}</b><small>${esc(text)}</small>${status(name) ? `<small class="pl-on">${statusText(status(name))}</small>` : ''}</span>${unread ? `<em class="ph-count">${unread}</em>` : '<i>›</i>'}</button>`;
  const people = inbox.people(), known = new Set(people.map((p) => p.name)), others = near.filter((n) => !known.has(n));
  if (others.length) h += '<h3 class="ph-section">Near you</h3>' + others.map((n) => row(n, 'Say hello')).join('');
  h += '<h3 class="ph-section">Chats</h3>' + (people.length ? people.map((p) => row(p.name, p.text, p.unread)).join('') : '<p class="ph-sub">No chats yet. Find a real player on campus, or open Campus Ballers, and tap their name.</p>');
  return h + '<form class="message-form" data-find><input aria-label="Player username" placeholder="Find @username" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="21" required><button>Open</button></form><p class="ph-sub">Real people. Keep phone numbers, addresses and passwords to yourself. You can block or report anyone from their chat.</p>';
}
export function threadView({ esc, name, blocked, paying, status = null }) {
  const n = esc(name);
  if (blocked) return `<div class="ph-head"><button class="ph-back" data-app="players" aria-label="Back to Players">‹</button><b>@${n}</b></div><p class="ph-sub">You blocked @${n}. You cannot see or message each other.</p><button class="ph-row ph-btn" data-pl="unblock"><span>Unblock</span><b>›</b></button>`;
  return `<div class="ph-head"><button class="ph-back" data-app="players" aria-label="Back to Players">‹</button><b>@${n}</b></div><p class="pl-status${status?.on ? ' on' : ''}" data-status>${statusText(status)}</p>` +
    `<div class="ph-chips pl-do"><button data-pl="wave">👋 Wave</button><button data-pl="pay" aria-expanded="${!!paying}">₦ Send cash</button><button data-pl="safety">Block or report</button></div>` +
    (paying ? `<form class="pl-pay" data-pay><b>Send spending cash to @${n}</b><div class="ph-chips">${QUICK.map((q) => `<button type="button" data-amount="${q}">${cash(q)}</button>`).join('')}</div><label>Amount<input inputmode="numeric" pattern="[0-9]*" maxlength="5" placeholder="${SEND_MIN} to ${SEND_MAX.toLocaleString('en-NG')}" required></label><button class="pl-go">Send cash</button><small>It leaves your cash now and cannot be taken back.</small></form>` : '') +
    '<small class="ph-sub">New chats can sync across devices for 30 days. Keep personal details private.</small>' +
    '<div class="player-log pl-log" role="log" aria-label="Messages"></div><p class="ph-sub" data-note role="status"></p>' +
    '<form class="message-form" data-write><input aria-label="Message" placeholder="Write a message…" autocomplete="off" maxlength="200" enterkeyhint="send" required><button>Send</button></form>';
}
export const linesHtml = (esc, log, name) => (log.length ? log.map((m) => `<div class="bub ${m.mine ? 'me' : 'them'}${m.failed ? ' lost' : ''}">${esc(m.text)}<small>${when(m.at)}${m.failed==='uncertain' ? ' · Unconfirmed' : m.failed ? ' · Not delivered' : m.pending ? ' · Sending…' : ''}</small></div>`).join('') : `<p class="ph-sub">Say hello to @${esc(name)}.</p>`);
