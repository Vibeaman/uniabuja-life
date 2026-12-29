// The Ludo tables of the campus server: who is sitting where, whose go it is, and what happens when
// someone goes quiet. Kept in memory only. No money is ever played for here.
import { randomInt, randomUUID } from 'node:crypto';
import { FACES, SEATS, bestMove, canMove, dropSeat, moveToken, newGame, rollDie, skipTurn } from './ludo-rules.mjs';

export const TIMES = { turn: 25000, away: 9000, show: 1300, auto: 650, lobby: 300000, over: 180000, first: 3000, tell: 4000 };
const MISSES = 5, TABLES = 200;

// players: username → { name, ws, talked, hidden … }. send(player, message). apart(a, b): one has blocked the other.
export function ludoTables({ players, send, apart, times = {}, roll = () => randomInt(1, 7), nudge = () => {} }) {
  const T = { ...TIMES, ...times }, tables = new Map(), at = new Map(), asked = new Map(); // at: username → table
  const seated = (t) => t.who.filter(Boolean), here = (n) => players.has(n);
  const view = (t) => ({ id: t.id, host: t.host, open: t.open, tokens: t.tokens, seq: t.seq, who: t.who.map((p) => p && { name: p.name, on: here(p.name) }), ...(t.game ? { game: { tok: t.game.tok, order: t.game.order, turn: t.game.turn, die: t.game.die, winner: t.game.winner }, last: t.last, round: t.rounds, left: Math.max(0, t.due - Date.now()), full: t.full } : {}) });
  const tell = (t, more) => { const m = { t: 'ludo', table: { ...view(t), ...more } }; for (const p of seated(t)) { const to = players.get(p.name); if (to) send(to, m); } };
  const say = (t, news) => { t.seq++; tell(t, { news }); lists(); };
  const allowed = (t, me) => !seated(t).some((p) => { const o = players.get(p.name); return o && apart(o, me); });
  const openTo = (me) => [...tables.values()].filter((t) => t.open && !t.game && seated(t).length < 4 && !at.has(me.name) && here(t.host) && allowed(t, me)).slice(0, 12).map((t) => ({ id: t.id, host: t.host, n: seated(t).length, tokens: t.tokens }));
  const watching = new Set(); // usernames with the list of tables on their screen
  let listing = 0;
  const lists = () => { if (listing || !watching.size) return; listing = setTimeout(() => { listing = 0; for (const n of watching) { const me = players.get(n); if (me) send(me, { t: 'ludo-open', tables: openTo(me) }); else watching.delete(n); } }, 250); listing.unref?.(); };
  const later = (t, ms, f) => { clearTimeout(t.timer); t.due = Date.now() + ms; t.timer = setTimeout(f, ms); t.timer.unref?.(); };
  const close = (t) => { clearTimeout(t.timer); tables.delete(t.id); for (const p of seated(t)) { if (at.get(p.name) === t) at.delete(p.name); const to = players.get(p.name); if (to) send(to, { t: 'ludo', table: null }); } lists(); };

  // It is the turn of someone whose phone is on something else: they are told once a game, unless they come straight back.
  const elsewhere = (n) => !players.get(n) || players.get(n).away === true;
  function call(t, name) {
    if (t.told.has(name) || !elsewhere(name)) return; t.told.add(name); const round = t.rounds;
    setTimeout(() => { if (at.get(name) !== t || t.rounds !== round || !t.game || t.game.winner !== null) return; if (!elsewhere(name)) return t.told.delete(name); nudge(name, seated(t).find((p) => p.name !== name)?.name || ''); }, T.tell).unref?.();
  }
  // Whose go it is, and how long they have. Someone who is away is played for sooner.
  function wait(t, extra = 0) {
    const g = t.game; t.hold = false; if (g.winner !== null) { return later(t, T.over, () => close(t)); }
    const p = t.who[g.turn], ms = here(p.name) && p.misses < 1 ? T.turn : T.away; t.full = ms; call(t, p.name);
    later(t, ms + extra, () => { p.misses++; if (p.misses >= MISSES) return leave(p.name, 'quiet'); if (!g.die) roller(t); else mover(t, bestMove(g)); });
  }
  function roller(t) {
    const g = t.game, n = roll(), who = g.turn, can = rollDie(g, n); t.last = { seat: who, die: n };
    if (g.sixes >= 3) t.last.three = true;
    t.hold = !can.length || g.sixes >= 3 || new Set(can.map((i) => g.tok[who][i])).size === 1; // nothing to choose
    if (!can.length || g.sixes >= 3) later(t, T.show, () => { skipTurn(g); t.last = { seat: who }; wait(t); say(t); });
    // Only one thing to do: it is done for them, after they have seen the die.
    else if (t.hold) later(t, T.show * .6 + T.auto * .4, () => mover(t, can[0]));
    else wait(t);
    say(t);
  }
  function mover(t, i) { const g = t.game, done = moveToken(g, i); if (!done) return false; t.last = { ...done, moved: true }; const steps = done.from < 0 ? 1 : done.to - done.from; wait(t, steps * 130 + (done.hit.length ? 400 : 0)); say(t); return true; }
  function begin(t) {
    const names = seated(t); t.who = [null, null, null, null];
    if (t.game) names.push(names.shift()); // someone else goes first next time
    SEATS[names.length].forEach((s, i) => { t.who[s] = { ...names[i], misses: 0 }; });
    t.game = newGame(SEATS[names.length], t.tokens); t.last = null; t.told.clear(); t.rounds++; wait(t, T.first); say(t, 'start');
  }
  function leave(name, why) {
    const t = at.get(name); if (!t) return; at.delete(name);
    const seat = t.who.findIndex((p) => p?.name === name); t.who[seat] = null;
    const to = players.get(name); if (to) send(to, { t: 'ludo', table: null, ...(why ? { why } : {}) });
    const rest = seated(t); if (!rest.length) return close(t);
    if (t.host === name) t.host = (rest.find((p) => here(p.name)) || rest[0]).name;
    if (t.game && t.game.winner === null) { const was = t.game.turn; dropSeat(t.game, seat); t.last = { seat }; if (t.game.winner !== null) t.last.gave = true; if (was === seat || t.game.winner !== null) wait(t); }
    else if (t.game && rest.length < 2) { t.game = null; idle(t); }
    say(t, 'left:' + name);
  }
  const idle = (t) => later(t, T.lobby, () => close(t));
  function sit(t, me) { at.set(me.name, t); watching.delete(me.name); t.who[t.who.findIndex((p) => !p)] = { name: me.name, misses: 0 }; }
  // The server is told what a player wants. Answers why not, or an empty string.
  function hear(me, m) {
    const t = at.get(me.name), g = t?.game, seat = t ? t.who.findIndex((p) => p?.name === me.name) : -1;
    switch (m.do) {
      case 'open': watching.add(me.name); send(me, { t: 'ludo-open', tables: openTo(me) }); return '';
      case 'shut': watching.delete(me.name); return '';
      case 'new': {
        if (t) { tell(t); return ''; } if (tables.size >= TABLES) return 'full';
        const n = { id: randomUUID().slice(0, 8), host: me.name, open: m.open !== false, tokens: m.tokens === 4 ? 4 : 2, who: [null, null, null, null], game: null, last: null, seq: 0, due: 0, rounds: 0, told: new Set() };
        tables.set(n.id, n); sit(n, me); idle(n); say(n); return ''; }
      case 'set': if (!t || g || t.host !== me.name) return 'no'; if (typeof m.open === 'boolean') t.open = m.open; if (m.tokens === 2 || m.tokens === 4) t.tokens = m.tokens; say(t); return '';
      case 'ask': {
        const to = players.get(typeof m.to === 'string' ? m.to : ''); if (!t || (g && g.winner === null)) return 'no';
        if (seated(t).length > 3) return 'full'; if (to === me) return 'no';
        if (!to || !allowed(t, to) || (to.hidden && !to.talked.has(me.name))) return 'away'; if (at.has(to.name)) return at.get(to.name) === t ? '' : 'busy';
        const key = me.name + '>' + to.name, now = Date.now(); if (now - (asked.get(key) || 0) < 15000) return 'asked'; if (asked.size > 2000) asked.clear(); asked.set(key, now);
        t.invited = (t.invited || new Set()).add(to.name); send(to, { t: 'ludo-ask', from: me.name, id: t.id }); return ''; }
      case 'join': {
        const n = tables.get(typeof m.id === 'string' ? m.id : ''); if (t) { if (t === n) { tell(t); return ''; } return 'seated'; }
        if (!n || !allowed(n, me) || !(n.open || n.invited?.has(me.name))) return 'gone'; if (n.game && n.game.winner === null) return 'started'; if (seated(n).length > 3) return 'full';
        if (n.game) { n.game = null; } sit(n, me); idle(n); say(n, 'joined:' + me.name); return ''; }
      case 'no': { const n = tables.get(typeof m.id === 'string' ? m.id : ''); if (n?.invited?.delete(me.name)) { const h = players.get(n.host); if (h) send(h, { t: 'ludo-no', from: me.name }); } return ''; }
      case 'start': if (!t || (g && g.winner === null)) return 'no'; if (!g && t.host !== me.name) return 'no'; if (seated(t).length < 2) return 'few'; begin(t); return '';
      case 'roll': if (!g || g.winner !== null || g.turn !== seat || g.die) return 'no'; t.who[seat].misses = 0; roller(t); return '';
      case 'move': if (!g || g.turn !== seat || !g.die || t.hold || !Number.isInteger(m.i) || !canMove(g).includes(m.i)) return 'no'; t.who[seat].misses = 0; return mover(t, m.i) ? '' : 'no';
      case 'face': if (t && FACES.includes(m.face)) for (const p of seated(t)) { const to = players.get(p.name); if (to) send(to, { t: 'ludo-face', seat, name: me.name, face: m.face }); } return '';
      case 'leave': leave(me.name); return '';
      default: return 'no';
    }
  }
  return { tables, hear, leave,
    // Someone's phone came back, or went away.
    back(me) { const t = at.get(me.name); if (t) { const p = t.who.find((x) => x?.name === me.name); p.misses = 0; say(t); } }, seated: (name) => at.has(name),
    gone(name) { watching.delete(name); const t = at.get(name); if (t) say(t); },
    close() { clearTimeout(listing); for (const t of tables.values()) clearTimeout(t.timer); tables.clear(); at.clear(); } };
}
