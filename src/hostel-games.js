// Hostel Games: Ayo, Whot!, Ludo and Draughts against a roommate or coursemate (a computer player).
// Rules live in small pure functions so they can be tested; the phone app draws the boards.
const pickR = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------- Ayo (Oware abapa) ----------
// Pits 0-5 are yours (left to right), 6-11 the opponent's. Seeds move counter-clockwise (index up).
export function ayoNew() { return { pits: Array(12).fill(4), store: [0, 0], turn: 0, over: false }; }
const sideOf = (i) => (i < 6 ? 0 : 1);
export const ayoMoves = (g, p = g.turn) => [0, 1, 2, 3, 4, 5].map((i) => i + p * 6).filter((i) => g.pits[i] > 0);
export function ayoPlay(g, i) {
  const p = g.turn; if (sideOf(i) !== p || !g.pits[i]) return { ok: false };
  let seeds = g.pits[i], at = i; g.pits[i] = 0;
  while (seeds) { at = (at + 1) % 12; if (at === i) continue; g.pits[at]++; seeds--; }
  let got = 0;
  while (sideOf(at) !== p && (g.pits[at] === 2 || g.pits[at] === 3)) { got += g.pits[at]; g.pits[at] = 0; at = (at + 11) % 12; }
  g.store[p] += got; g.turn = 1 - p;
  if (g.store[0] > 24 || g.store[1] > 24 || !ayoMoves(g).length) {
    // Whoever can still move keeps the seeds left on their side.
    for (let k = 0; k < 12; k++) { g.store[sideOf(k)] += g.pits[k]; g.pits[k] = 0; }
    g.over = true; g.winner = g.store[0] === g.store[1] ? -1 : g.store[0] > g.store[1] ? 0 : 1;
  }
  return { ok: true, got };
}
const clone = (o) => JSON.parse(JSON.stringify(o));
export function ayoAI(g) {
  let best = null, bestV = -1e9;
  for (const m of ayoMoves(g)) {
    const a = clone(g), r = ayoPlay(a, m); let reply = 0;
    if (!a.over) for (const o of ayoMoves(a)) { const b = clone(a); reply = Math.max(reply, ayoPlay(b, o).got); }
    const v = r.got * 1.2 - reply + Math.random() * 0.3;
    if (v > bestV) { bestV = v; best = m; }
  }
  return best;
}

// ---------- Whot! ----------
const SHAPES = { circle: ['●', [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14]], triangle: ['▲', [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14]], cross: ['✚', [1, 2, 3, 5, 7, 10, 11, 13, 14]], square: ['■', [1, 2, 3, 5, 7, 10, 11, 13, 14]], star: ['★', [1, 2, 3, 4, 5, 7, 8]] };
export const SHAPE_ICON = Object.fromEntries(Object.entries(SHAPES).map(([k, [i]]) => [k, i]));
export function whotDeck() { const d = []; for (const [sh, [, nums]] of Object.entries(SHAPES)) for (const n of nums) d.push({ sh, n }); for (let i = 0; i < 5; i++) d.push({ sh: 'whot', n: 20 }); return d; }
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function whotNew() {
  const d = shuffle(whotDeck()); const hands = [d.splice(0, 5), d.splice(0, 5)];
  let top = d.shift(); while (top.sh === 'whot' || [1, 2, 8, 14].includes(top.n)) { d.push(top); top = d.shift(); }
  return { hands, market: d, pile: [top], call: null, turn: 0, over: false, log: '' };
}
export const whotCanPlay = (g, c) => { const t = g.pile[g.pile.length - 1]; return c.sh === 'whot' || (g.call ? c.sh === g.call : c.sh === t.sh || c.n === t.n); };
const draw = (g, p, n) => { for (let i = 0; i < n; i++) { if (!g.market.length) return whotEnd(g); g.hands[p].push(g.market.shift()); } };
function whotEnd(g) {
  if (g.over) return; const tot = (h) => h.reduce((a, c) => a + c.n, 0);
  g.over = true; const a = tot(g.hands[0]), b = tot(g.hands[1]); g.winner = a === b ? -1 : a < b ? 0 : 1;
  g.log = `Market finished! Card count: you ${a}, them ${b}.`;
}
// Plays hand card k for the current player. `call` is the shape asked for with a Whot (20) card.
export function whotPlay(g, k, call) {
  const p = g.turn, c = g.hands[p][k]; if (!c || g.over || !whotCanPlay(g, c)) return { ok: false };
  g.hands[p].splice(k, 1); g.pile.push(c); g.call = c.sh === 'whot' ? call || 'circle' : null;
  const o = 1 - p; let again = false;
  if (c.n === 1 || c.n === 8) { again = true; g.log = c.n === 1 ? 'Hold on! Play again.' : 'Suspension! Play again.'; }
  else if (c.n === 2) { draw(g, o, 2); again = true; g.log = 'Pick two!'; }
  else if (c.n === 14) { draw(g, o, 1); again = true; g.log = 'General market!'; }
  else g.log = c.sh === 'whot' ? `Whot! I need ${g.call}.` : '';
  if (!g.hands[p].length) { g.over = true; g.winner = p; g.log = p ? 'Check up! They finished their cards.' : 'Check up! You finished your cards.'; return { ok: true }; }
  if (!g.over && !again) g.turn = o;
  return { ok: true };
}
export function whotMarket(g) { if (g.over) return; draw(g, g.turn, 1); g.log = g.turn ? 'They went to market.' : 'You went to market.'; if (!g.over) g.turn = 1 - g.turn; }
export function whotAI(g) {
  const h = g.hands[1], ok = h.map((c, i) => [c, i]).filter(([c]) => whotCanPlay(g, c));
  if (!ok.length) return { market: true };
  const special = ok.find(([c]) => [2, 14, 1, 8].includes(c.n) && c.sh !== 'whot');
  const normal = ok.filter(([c]) => c.sh !== 'whot').sort((a, b) => h.filter((x) => x.sh === b[0].sh).length - h.filter((x) => x.sh === a[0].sh).length)[0];
  const pick = special || normal || ok[0];
  const counts = {}; for (const c of h) if (c.sh !== 'whot') counts[c.sh] = (counts[c.sh] || 0) + 1;
  return { k: pick[1], call: Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'circle' };
}

// ---------- Ludo (two players) ----------
// The 52 track cells as [col, row] on a 15x15 board, starting at the red (your) start square.
export const LUDO_PATH = [[1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0], [7, 0], [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [14, 6], [14, 7], [14, 8], [13, 8], [12, 8], [11, 8], [10, 8], [9, 8], [8, 9], [8, 10], [8, 11], [8, 12], [8, 13], [8, 14], [7, 14], [6, 14], [6, 13], [6, 12], [6, 11], [6, 10], [6, 9], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8], [0, 7], [0, 6]];
const START = [0, 26], HOME_COL = [[[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]], [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]]], SAFE = [0, 8, 13, 21, 26, 34, 39, 47];
export const LUDO_END = 56; // 0-50 on the track, 51-55 home column, 56 home
export function ludoNew() { return { tok: [[-1, -1, -1, -1], [-1, -1, -1, -1]], turn: 0, die: 0, rolled: false, over: false, log: 'Roll a 6 to bring a token out.' }; }
export const ludoAbs = (p, pos) => (pos >= 0 && pos <= 50 ? (pos + START[p]) % 52 : -1);
export function ludoCell(p, pos) { if (pos < 0 || pos >= LUDO_END) return null; if (pos <= 50) return LUDO_PATH[ludoAbs(p, pos)]; return HOME_COL[p][pos - 51]; }
export const ludoMovable = (g, p = g.turn) => g.tok[p].map((pos, i) => i).filter((i) => { const pos = g.tok[p][i]; return pos < 0 ? g.die === 6 : pos < LUDO_END && pos + g.die <= LUDO_END; });
export function ludoRoll(g, n = 1 + Math.floor(Math.random() * 6)) { g.die = n; g.rolled = true; if (!ludoMovable(g).length) { g.log = `${g.turn ? 'They' : 'You'} rolled ${n}. No move.`; g.rolled = false; if (n !== 6) g.turn = 1 - g.turn; } return n; }
export function ludoMove(g, i) {
  const p = g.turn; if (!g.rolled || !ludoMovable(g).includes(i)) return { ok: false };
  const was = g.tok[p][i]; g.tok[p][i] = was < 0 ? 0 : was + g.die;
  let cap = false; const a = ludoAbs(p, g.tok[p][i]);
  if (a >= 0 && !SAFE.includes(a)) g.tok[1 - p].forEach((q, j) => { if (ludoAbs(1 - p, q) === a) { g.tok[1 - p][j] = -1; cap = true; } });
  g.log = cap ? (p ? 'They knocked your token back home!' : 'You knocked their token back home!') : g.tok[p][i] === LUDO_END ? 'A token got home!' : '';
  if (g.tok[p].every((x) => x === LUDO_END)) { g.over = true; g.winner = p; }
  g.rolled = false; if (!g.over && g.die !== 6 && !cap) g.turn = 1 - p;
  return { ok: true, cap };
}
export function ludoAI(g) {
  const ms = ludoMovable(g); if (!ms.length) return null;
  const score = (i) => { const t = clone(g); const r = ludoMove(t, i); const pos = t.tok[1][i]; return (r.cap ? 50 : 0) + (pos === LUDO_END ? 40 : 0) + (g.tok[1][i] < 0 ? 25 : 0) + (SAFE.includes(ludoAbs(1, pos)) ? 8 : 0) + pos * 0.2 + Math.random(); };
  return ms.sort((a, b) => score(b) - score(a))[0];
}

// ---------- Draughts (8x8) ----------
// Board: 64 cells, values: 0 empty, 1 your man, 2 your king, -1 their man, -2 their king. You start at the bottom.
export function drNew() { const b = Array(64).fill(0); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) { if (r < 3) b[r * 8 + c] = -1; if (r > 4) b[r * 8 + c] = 1; } return { b, turn: 0, over: false, sel: null, chain: null, log: '' }; }
const own = (v, p) => (p === 0 ? v > 0 : v < 0);
const dirsOf = (v) => (Math.abs(v) === 2 ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : v > 0 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]);
function jumpsFrom(b, i, p) { const r = Math.floor(i / 8), c = i % 8, v = b[i], out = []; for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { if (Math.abs(v) !== 2 && !dirsOf(v).some(([a, d]) => a === dr && d === dc)) continue; const r1 = r + dr, c1 = c + dc, r2 = r + 2 * dr, c2 = c + 2 * dc; if (r2 < 0 || r2 > 7 || c2 < 0 || c2 > 7) continue; const m = b[r1 * 8 + c1]; if (m && !own(m, p) && !b[r2 * 8 + c2]) out.push({ from: i, to: r2 * 8 + c2, cap: r1 * 8 + c1 }); } return out; }
function stepsFrom(b, i) { const r = Math.floor(i / 8), c = i % 8, out = []; for (const [dr, dc] of dirsOf(b[i])) { const r1 = r + dr, c1 = c + dc; if (r1 < 0 || r1 > 7 || c1 < 0 || c1 > 7) continue; if (!b[r1 * 8 + c1]) out.push({ from: i, to: r1 * 8 + c1 }); } return out; }
// Legal moves for the current player. Captures are compulsory; a capture chain must continue with the same piece.
export function drMoves(g) {
  const p = g.turn;
  if (g.chain != null) return jumpsFrom(g.b, g.chain, p);
  const jumps = [], steps = [];
  g.b.forEach((v, i) => { if (own(v, p)) { jumps.push(...jumpsFrom(g.b, i, p)); steps.push(...stepsFrom(g.b, i)); } });
  return jumps.length ? jumps : steps;
}
export function drPlay(g, m) {
  const legal = drMoves(g).find((x) => x.from === m.from && x.to === m.to); if (!legal || g.over) return { ok: false };
  const p = g.turn; const man = Math.abs(g.b[m.from]) === 1; g.b[m.to] = g.b[m.from]; g.b[m.from] = 0;
  g.quiet = legal.cap != null || man ? 0 : (g.quiet || 0) + 1;
  const row = Math.floor(m.to / 8); let crowned = false;
  if (g.b[m.to] === 1 && row === 0) { g.b[m.to] = 2; crowned = true; } if (g.b[m.to] === -1 && row === 7) { g.b[m.to] = -2; crowned = true; }
  if (legal.cap != null) { g.b[legal.cap] = 0; if (!crowned && jumpsFrom(g.b, m.to, p).length) { g.chain = m.to; g.log = 'Keep jumping!'; return { ok: true, more: true }; } }
  g.chain = null; g.turn = 1 - p; g.log = crowned ? 'Crowned! That piece is now a king.' : '';
  if (!drMoves(g).length) { g.over = true; g.winner = p; }
  else if (g.quiet >= 50) { // 50 king moves with no capture: whoever has more pieces wins
    const mine = g.b.filter((v) => v > 0).length, theirs = g.b.filter((v) => v < 0).length;
    g.over = true; g.winner = mine === theirs ? -1 : mine > theirs ? 0 : 1; g.log = 'No captures for 50 moves. Game over.';
  }
  return { ok: true };
}
export function drAI(g) {
  const ms = drMoves(g); if (!ms.length) return null;
  const danger = (m) => { const t = clone(g); t.b[m.to] = t.b[m.from]; t.b[m.from] = 0; if (m.cap != null) t.b[m.cap] = 0; return t.b.some((v, i) => v > 0 && jumpsFrom(t.b, i, 0).some((j) => j.cap === m.to)); };
  const sc = (m) => (m.cap != null ? 10 : 0) + (danger(m) ? -6 : 0) + (Math.floor(m.to / 8) === 7 ? 4 : 0) + Math.random();
  return ms.sort((a, b) => sc(b) - sc(a))[0];
}

// ---------- The Games app ----------
export const GAMES = [
  { id: 'ayo', name: 'Ayo Olopon', blurb: 'Sow the seeds, capture 2s and 3s. First past 24 wins.', icon: 'tree' },
  { id: 'whot', name: 'Whot!', blurb: 'Match the shape or number. Pick two, hold on, check up!', icon: 'ticket' },
  { id: 'ludo', name: 'Ludo', blurb: 'Roll a 6 to come out, race all four home.', icon: 'games' },
  { id: 'draughts', name: 'Draughts', blurb: 'Captures are compulsory. Jump, jump, crown!', icon: 'crown' },
];
export const STAKES = [0, 200, 500, 1000];
let G = null; // the game in progress: { id, st, opp, stake }
export const gameOn = () => G;
export function gamesHome(s, head, people, ico) {
  if (G) return gameBoard(s, ico);
  const W = s.gameStats ??= { won: 0, lost: 0 };
  const opp = s.gameOpp && people.includes(s.gameOpp) ? s.gameOpp : people[0], stake = s.gameStake ?? 200;
  s.gameOpp = opp; // the game starts against whoever is shown as picked
  return head('Hostel Games') + `<p class="ph-sub">Play against people you know. Won ${W.won} · lost ${W.lost}</p>` +
    `<button class="hg-game hg-real" data-app="ludo">${ico('games')}<span><b>Ludo with real players</b><small>2 to 4 students online. Free, with fair dice.</small></span><em>Open</em></button>` +
    `<div class="hg-pick"><label>Opponent<select data-hg-opp>${people.map((n) => `<option ${n === opp ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` +
    `<label>Stake<select data-hg-stake>${STAKES.map((n) => `<option value="${n}" ${n === stake ? 'selected' : ''}>${n ? `₦${n.toLocaleString('en-NG')}` : 'For fun'}</option>`).join('')}</select></label></div>` +
    GAMES.map((g) => `<button class="hg-game" data-hg-start="${g.id}">${ico(g.icon)}<span><b>${g.name}</b><small>${g.blurb}</small></span><em>Play</em></button>`).join('');
}
export function startGame(s, id, money) {
  const stake = s.gameStake ?? 200;
  if (stake > money) return { msg: `You need ₦${stake.toLocaleString('en-NG')} to stake.`, kind: 'bad' };
  const st = id === 'ayo' ? ayoNew() : id === 'whot' ? whotNew() : id === 'ludo' ? ludoNew() : drNew();
  G = { id, st, opp: s.gameOpp || 'Roommate', stake };
  if (stake) { s.money -= stake; }
  return { msg: stake ? `₦${stake.toLocaleString('en-NG')} on the table. Good luck!` : '', kind: 'quiet' };
}
// Called when a game ends. Returns the result message, pays out, and clears the game.
function finish(s) {
  const W = s.gameStats ??= { won: 0, lost: 0 }, w = G.st.winner, pot = G.stake * 2, name = GAMES.find((x) => x.id === G.id).name;
  let msg, kind;
  if (w === 0) { W.won++; s.money += pot; msg = `You beat ${G.opp} at ${name}!${pot ? ` +₦${pot.toLocaleString('en-NG')}` : ''}`; kind = 'good'; }
  else if (w === 1) { W.lost++; msg = `${G.opp} won this round of ${name}.${G.stake ? ` You lost ₦${G.stake.toLocaleString('en-NG')}.` : ''} Rematch?`; kind = 'bad'; }
  else { s.money += G.stake; msg = `It's a draw. Your stake is back.`; kind = 'warn'; }
  const res = { msg, kind, won: w === 0, net: w === 0 ? G.stake : w === 1 ? -G.stake : 0, game: name, opp: G.opp };
  G.done = res;
  return res;
}
export const quitGame = () => { G = null; };
// The computer player's turn. Returns true while it still has moves to make.
export function aiStep(s) {
  if (!G || G.st.over || G.st.turn !== 1) return false;
  const g = G.st;
  if (G.id === 'ayo') ayoPlay(g, ayoAI(g));
  else if (G.id === 'whot') { const m = whotAI(g); if (m.market) whotMarket(g); else whotPlay(g, m.k, m.call); }
  else if (G.id === 'ludo') { if (!g.rolled) ludoRoll(g); else { const i = ludoAI(g); if (i != null) ludoMove(g, i); } }
  else { const m = drAI(g); if (m) drPlay(g, m); else { g.over = true; g.winner = 0; } }
  return true;
}
export function gameClick(b, s) {
  if (!G) {
    if (b.dataset.hgStart) return { start: b.dataset.hgStart };
    return null;
  }
  const g = G.st;
  if (b.dataset.hgQuit) { const forfeit = !g.over && G.stake; G = null; return { msg: forfeit ? 'You walked away and lost your stake.' : '', kind: 'warn', quit: true }; }
  if (b.dataset.hgAgain) { const id = G.id; G = null; return { start: id }; }
  if (g.over || g.turn !== 0) return { kind: 'quiet' };
  if (G.id === 'ayo' && b.dataset.pit) ayoPlay(g, +b.dataset.pit);
  else if (G.id === 'whot') {
    if (b.dataset.market) whotMarket(g);
    else if (b.dataset.card) { const c = g.hands[0][+b.dataset.card]; if (c?.sh === 'whot') { G.pendingWhot = +b.dataset.card; return { kind: 'quiet' }; } whotPlay(g, +b.dataset.card); }
    else if (b.dataset.call && G.pendingWhot != null) { whotPlay(g, G.pendingWhot, b.dataset.call); G.pendingWhot = null; }
  } else if (G.id === 'ludo') {
    if (b.dataset.roll && !g.rolled) ludoRoll(g);
    else if (b.dataset.tok != null && b.dataset.tok !== undefined && g.rolled) ludoMove(g, +b.dataset.tok);
  } else if (G.id === 'draughts' && b.dataset.sq) {
    const i = +b.dataset.sq;
    if (own(g.b[i], 0) && g.chain == null) g.sel = i;
    else if (g.sel != null) { const r = drPlay(g, { from: g.sel, to: i }); if (r.ok) g.sel = r.more ? i : null; }
  }
  return { kind: 'quiet' };
}
export function checkOver(s) { return G && G.st.over && !G.done ? finish(s) : null; }

function gameBoard(s, ico) {
  const g = G.st, name = GAMES.find((x) => x.id === G.id).name, mine = g.turn === 0 && !g.over;
  let h = `<div class="ph-head"><button class="ph-back" data-hg-quit="1" aria-label="Leave game">‹</button><b>${name}</b><small class="hg-vs">vs ${esc(G.opp)}${G.stake ? ` · ₦${G.stake.toLocaleString('en-NG')}` : ''}</small></div>`;
  h += `<p class="hg-status ${mine ? 'you' : ''}">${g.over ? (G.done?.msg || '') : mine ? 'Your turn' : `${esc(G.opp)} is thinking…`}${g.log ? ` · ${esc(g.log)}` : ''}</p>`;
  if (G.id === 'ayo') {
    const pit = (i) => `<button class="ayo-pit ${i < 6 ? 'mine' : ''}" data-pit="${i}" ${i < 6 && mine && g.pits[i] ? '' : 'disabled'} aria-label="Pit with ${g.pits[i]} seeds"><span class="seeds">${'•'.repeat(Math.min(g.pits[i], 12))}</span><b>${g.pits[i]}</b></button>`;
    h += `<div class="ayo"><div class="ayo-store">${esc(G.opp)}<b>${g.store[1]}</b></div><div class="ayo-row">${[11, 10, 9, 8, 7, 6].map(pit).join('')}</div><div class="ayo-row">${[0, 1, 2, 3, 4, 5].map(pit).join('')}</div><div class="ayo-store you">You<b>${g.store[0]}</b></div></div>`;
  } else if (G.id === 'whot') {
    const card = (c, i, play) => `<button class="whot-card ${c.sh}" ${play ? `data-card="${i}"` : 'disabled'} ${play && !whotCanPlay(g, c) ? 'disabled' : ''}><b>${c.n}</b><span>${c.sh === 'whot' ? 'WHOT' : SHAPE_ICON[c.sh]}</span></button>`;
    const top = g.pile[g.pile.length - 1];
    h += `<div class="whot-opp">${esc(G.opp)}: ${g.hands[1].length} cards</div><div class="whot-mid"><button class="whot-card back" data-market="1" ${mine ? '' : 'disabled'}><b>${g.market.length}</b><span>Market</span></button>${card(top, 0, false)}${g.call ? `<div class="whot-call">Need: ${SHAPE_ICON[g.call]} ${g.call}</div>` : ''}</div>`;
    if (G.pendingWhot != null) h += `<div class="whot-calls">Call a shape: ${Object.keys(SHAPE_ICON).map((k) => `<button data-call="${k}">${SHAPE_ICON[k]} ${k}</button>`).join('')}</div>`;
    h += `<div class="whot-hand">${g.hands[0].map((c, i) => card(c, i, mine)).join('')}</div>`;
  } else if (G.id === 'ludo') {
    const cells = {}; g.tok.forEach((T, p) => T.forEach((pos, i) => { const c = ludoCell(p, pos); if (c) (cells[c.join()] ??= []).push([p, i]); }));
    const mv = mine && g.rolled ? ludoMovable(g) : [];
    let grid = '';
    for (let r = 0; r < 15; r++) for (let c = 0; c < 15; c++) {
      const k = [c, r].join(), on = cells[k] || [], track = LUDO_PATH.some(([x, y]) => x === c && y === r), hc = HOME_COL[0].some(([x, y]) => x === c && y === r) ? 'h0' : HOME_COL[1].some(([x, y]) => x === c && y === r) ? 'h1' : '';
      const zone = !track && !hc ? (r < 6 && c < 6 ? 'z0' : r > 8 && c > 8 ? 'z1' : r < 6 && c > 8 ? 'zg' : r > 8 && c < 6 ? 'zb' : r >= 6 && r <= 8 && c >= 6 && c <= 8 ? 'zc' : '') : '';
      const safe = track && SAFE.includes(LUDO_PATH.findIndex(([x, y]) => x === c && y === r)) ? 'safe' : '';
      grid += `<i class="${track ? 't' : ''} ${hc} ${zone} ${safe}">${on.map(([p, i]) => `<button class="lt p${p} ${p === 0 && mv.includes(i) ? 'can' : ''}" data-tok="${p === 0 ? i : ''}" ${p === 0 && mv.includes(i) ? '' : 'disabled'} aria-label="${p ? 'Their' : 'Your'} token"></button>`).join('')}</i>`;
    }
    const base = (p) => g.tok[p].map((pos, i) => (pos < 0 ? `<button class="lt p${p} ${p === 0 && mv.includes(i) ? 'can' : ''}" data-tok="${p === 0 ? i : ''}" ${p === 0 && mv.includes(i) ? '' : 'disabled'} aria-label="${p ? 'Their' : 'Your'} token at base"></button>` : '')).join('');
    h += `<div class="ludo-wrap"><div class="ludo">${grid}<div class="lbase b0">${base(0)}</div><div class="lbase b1">${base(1)}</div></div></div>` +
      `<div class="ludo-bar"><span class="die">${['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][g.die] || '🎲'}</span><button data-roll="1" ${mine && !g.rolled ? '' : 'disabled'}>Roll</button><small>Home: you ${g.tok[0].filter((x) => x === LUDO_END).length}/4 · them ${g.tok[1].filter((x) => x === LUDO_END).length}/4</small></div>`;
  } else {
    const mv = mine ? drMoves(g) : [], targets = g.sel != null ? mv.filter((m) => m.from === g.sel).map((m) => m.to) : [];
    h += `<div class="dr">${g.b.map((v, i) => { const dark = (Math.floor(i / 8) + i) % 2; return `<button class="${dark ? 'd' : 'l'} ${g.sel === i ? 'sel' : ''} ${targets.includes(i) ? 'tgt' : ''} ${mv.some((m) => m.from === i) ? 'can' : ''}" data-sq="${i}" ${dark && mine ? '' : 'disabled'} aria-label="Square ${i}">${v ? `<span class="pc ${v > 0 ? 'me' : 'them'} ${Math.abs(v) === 2 ? 'king' : ''}"></span>` : ''}</button>`; }).join('')}</div>`;
  }
  if (g.over) h += `<div class="hg-end"><button data-hg-again="1">Play again</button><button data-hg-quit="1">Back to games</button></div>`;
  return h;
}
void pickR;
