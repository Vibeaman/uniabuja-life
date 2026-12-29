// Talking to real players: the list of chats, one conversation, and sending cash.
import { statusText } from './away-sims.js';
import { quoteHtml } from './replies.js';
import { leftToSend, tierLine } from './tiers.js';
export const SEND_MIN = 100, SEND_MAX = 50000; // the most at once until the server tells us your Tier
// Quick amounts that fit what you can still send.
export const quickAmounts = (tier) => { const top = tier ? leftToSend(tier) : SEND_MAX, all = [500, 1000, 5000, 10000, 50000, 100000, 500000, 1000000, 2000000].filter((n) => n <= top); return tier ? all.slice(-4) : all.slice(0, 4); };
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
        Object.assign(old,{id:row.id,at:row.at,text:row.text}); if (row.re) old.re=row.re; else delete old.re;
        delete old.failed;
        delete old.pending;
        log.sort((a,b)=>a.at-b.at);
        keep();
      } else this.add(row.who,row.text,row.mine,'',{id:row.id,at:row.at,ticket:row.ticket,...(row.re&&{re:row.re})});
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
export function startSend(s, to, amount, ticket, tier = null) {
  const most = tier ? leftToSend(tier) : SEND_MAX;
  if (s.sending) return 'Your last payment is still going through. Try again in a moment.';
  if (tier && most < SEND_MIN) return `You have sent your ${cash(tier.send)} for today. Try again tomorrow.`;
  if (!Number.isInteger(amount) || amount < SEND_MIN || amount > most) return `Send between ${cash(SEND_MIN)} and ${cash(most)}.`;
  if (amount > s.money) return `You only have ${cash(Math.floor(s.money))}.`;
  s.money -= amount; s.sending = { to, amount, ticket };
  return '';
}
const REFUSED = { daily_limit: 'That is more than your Tier can send in 24 hours. Open UniBank to see your limit.', unknown_player: 'No player has that username any more.', not_enough: 'The bank could not see that much money in your account yet. Wait a minute and try again.', they_are_full: 'That is more than their Tier can receive in 24 hours. Send less, or try tomorrow.', register_first: 'Choose a username first.' };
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
export function threadView({ esc, name, blocked, paying, status = null, tier = null }) {
  const n = esc(name);
  if (blocked) return `<div class="ph-head"><button class="ph-back" data-app="players" aria-label="Back to Chats">‹</button><b>@${n}</b></div><p class="ph-sub">You blocked @${n}. You cannot see or message each other.</p><button class="ph-row ph-btn" data-pl="unblock"><span>Unblock</span><b>›</b></button>`;
  return `<div class="ph-head"><button class="ph-back" data-app="players" aria-label="Back to Chats">‹</button><b>@${n}</b></div><p class="pl-status${status?.on ? ' on' : ''}" data-status>${statusText(status)}</p>` +
    `<div class="ph-chips pl-do"><button data-pl="wave">👋 Wave</button><button data-pl="ludo">🎲 Ludo</button><button data-pl="pay" aria-expanded="${!!paying}">₦ Send cash</button><button data-pl="safety">Block or report</button></div>` +
    (paying ? `<form class="pl-pay" data-pay><b>Send spending cash to @${n}</b><div class="ph-chips">${quickAmounts(tier).map((q) => `<button type="button" data-amount="${q}">${cash(q)}</button>`).join('')}</div><label>Amount<input inputmode="numeric" pattern="[0-9]*" maxlength="7" placeholder="${SEND_MIN} to ${(tier ? leftToSend(tier) : SEND_MAX).toLocaleString('en-NG')}" required></label><button class="pl-go">Send cash</button>${tier ? `<small>${tierLine(tier)}</small>` : ''}<small>It leaves your cash now and cannot be taken back.</small></form>` : '') +
    '<small class="ph-sub">New chats can sync across devices for 30 days. Keep personal details private.</small>' +
    '<div class="player-log pl-log" role="log" aria-label="Messages"></div><p class="ph-sub" data-note role="status"></p>' +
    '<form class="message-form rp-form" data-write><div data-reply-bar></div><input aria-label="Message" placeholder="Write a message…" autocomplete="off" maxlength="200" enterkeyhint="send" required><button>Send</button></form>';
}
export const linesHtml = (esc, log, name, picked = '') => (log.length ? log.map((m) => `<div class="bub ${m.mine ? 'me' : 'them'}${m.failed ? ' lost' : ''}"${m.id ? ` data-line="${esc(m.id)}" tabindex="0"` : ''}>${quoteHtml(esc, m.re, name)}${esc(m.text)}<small>${when(m.at)}${m.failed==='uncertain' ? ' · Unconfirmed' : m.failed ? ' · Not delivered' : m.pending ? ' · Sending…' : ''}</small></div>${m.id && picked === m.id ? `<div class="ct-tools rp-pick ${m.mine ? 'me' : ''}"><button data-reply="${esc(m.id)}">↩ Reply</button><button data-reply="off">Cancel</button></div>` : ''}`).join('') : `<p class="ph-sub">Say hello to @${esc(name)}.</p>`);
