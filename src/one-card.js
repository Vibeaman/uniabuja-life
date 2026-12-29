// The top of the screen shows one card at a time, and only when it cannot wait: a message, a class, a test,
// being sick. Everything else is in the drop-down (tray.js). Lower numbers matter more.
export const RANK = { toast: 0, dept: 1, test: 1, class: 1, sick: 2, party: 2, water: 3, noise: 3, case: 3, follow: 3, fees: 4, 'test-tomorrow': 4, chat: 5, chest: 6, push: 7, season: 8, hustles: 9 };
export const rankOf = (kind = '') => RANK[kind] ?? RANK[kind.split('-')[0]] ?? 5;
// From this rank down a card never takes the screen by itself; it is in the drop-down.
export const QUIET = 3;
// cards: [{ kind }] that could be shown. Answers the ones to show and how many are waiting.
// A new student who is still being shown round only sees messages and their class.
export function pickCards(cards, { all = false, learning = false } = {}) {
  const usable = learning ? cards.filter((c) => rankOf(c.kind) <= 1) : cards;
  if (all) return { show: usable, waiting: 0 };
  const best = usable.reduce((a, b) => (!a || rankOf(b.kind) < rankOf(a.kind) ? b : a), null), show = best && rankOf(best.kind) < QUIET ? [best] : [];
  // A message comes and goes by itself, so it does not count as something waiting.
  return { show, waiting: usable.filter((c) => !show.includes(c) && c.kind !== 'toast').length };
}
