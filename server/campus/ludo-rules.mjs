// Ludo between real players. These rules are read by the game and by the server; the server alone rolls the
// dice and keeps the board, so nobody can choose their own numbers or move for someone else.
// Seats 0 to 3 are red, green, blue and yellow. A token is at -1 in its corner, 0 to 50 on the track,
// 51 to 55 in its own lane, and 56 when it is home.
export const HOME = 56, SAFE = [0, 8, 13, 21, 26, 34, 39, 47], SEATS = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };
export const onTrack = (seat, pos) => (pos >= 0 && pos <= 50 ? (pos + seat * 13) % 52 : -1);
export const newGame = (seats, tokens = 2) => ({ tok: Object.fromEntries(seats.map((s) => [s, Array(tokens).fill(-1)])), order: [...seats], turn: seats[0], die: 0, sixes: 0, winner: null });
export const canMove = (g) => (g.die && g.winner === null ? g.tok[g.turn].flatMap((p, i) => (p < 0 ? g.die === 6 : p < HOME && p + g.die <= HOME) ? [i] : []) : []);
const pass = (g) => { const i = g.order.indexOf(g.turn); g.turn = g.order[(i + 1) % g.order.length]; g.die = 0; g.sixes = 0; };
export function rollDie(g, n) { g.die = n; g.sixes = n === 6 ? g.sixes + 1 : 0; return canMove(g); }
// The turn moves on when nothing can be played, or after a third six in a row.
export const skipTurn = (g) => { if (g.die === 6 && g.sixes < 3) g.die = 0; else pass(g); };
export function moveToken(g, i) {
  if (!canMove(g).includes(i)) return null;
  const seat = g.turn, mine = g.tok[seat], from = mine[i], to = from < 0 ? 0 : from + g.die, spot = onTrack(seat, to), hit = [];
  mine[i] = to;
  if (spot >= 0 && !SAFE.includes(spot)) for (const s of g.order) if (s !== seat) g.tok[s].forEach((p, k) => { if (onTrack(s, p) === spot) { g.tok[s][k] = -1; hit.push([s, k]); } });
  const done = { seat, i, from, to, hit, die: g.die };
  if (mine.every((p) => p === HOME)) { g.winner = seat; g.die = 0; } else if ((g.die === 6 && g.sixes < 3) || hit.length || to === HOME) g.die = 0; else pass(g);
  return done;
}
// What a sensible player would do, for someone who has gone quiet.
export function bestMove(g) {
  const seat = g.turn, value = (i) => { const p = g.tok[seat][i], to = p < 0 ? 0 : p + g.die, spot = onTrack(seat, to); return (to === HOME ? 60 : 0) + (spot >= 0 && !SAFE.includes(spot) && g.order.some((s) => s !== seat && g.tok[s].some((q) => onTrack(s, q) === spot)) ? 50 : 0) + (p < 0 ? 30 : 0) + (SAFE.includes(spot) ? 10 : 0) + to / 10; };
  return canMove(g).sort((a, b) => value(b) - value(a))[0];
}
export function dropSeat(g, seat) { if (g.turn === seat && g.order.length > 1) pass(g); g.order = g.order.filter((s) => s !== seat); delete g.tok[seat]; if (g.order.length === 1 && g.winner === null) g.winner = g.order[0]; }
export const FACES = ['😂', '🔥', '😭', '👏', '😤', '🙏', '⏰', '🎉'];
