// Every naira in or out, with the day and time, for the OPay app and its credit alerts.
// Pure (no DOM). Keeps the last 200 entries; ids keep counting so alerts are never repeated.
export const TX_KEEP = 200;
const hhmm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
export function logTx(s, label, amt, cat = null) {
  if (!amt) return null;
  s.tx ??= [];
  s.txId = (s.txId || 0) + 1;
  const e = { id: s.txId, t: `Day ${s.day} ${hhmm(s.minutes || 0)}`, day: s.day, label, amt: Math.round(amt), cat: cat || guessCat(label, amt) };
  s.tx.unshift(e);
  if (s.tx.length > TX_KEEP) s.tx.length = TX_KEEP;
  return e;
}
export function guessCat(label = '', amt = 0) {
  const l = label.toLowerCase();
  if (amt > 0) {
    if (/allowance|stipend|sent|home/.test(l)) return 'family';
    if (/nelfund/.test(l)) return 'loan';
    if (/shift|gig|tutor|pos|work|job|payout|business|sug/.test(l)) return 'hustle';
    return 'in';
  }
  if (/rice|jollof|amala|suya|shawarma|chow|food|puff|garri|bread|noodle|market|foodstuff|mama put|snack|meal/.test(l)) return 'food';
  if (/keke|okada|bus|drive|fuel|ride|back to/.test(l)) return 'transport';
  if (/fee|handout|print|assignment|carryover|form/.test(l)) return 'school';
  if (/rent|nepa|generator|gas|bill/.test(l)) return 'bills';
  return 'other';
}
export const CAT_NAMES = { family: 'Family', loan: 'NELFUND', hustle: 'Hustle & jobs', in: 'Other income', food: 'Food', transport: 'Transport', school: 'School', bills: 'Bills', other: 'Other' };
// Spending and income per day for the last n days.
export function dailyTotals(s, n = 7) {
  const out = [];
  for (let d = Math.max(1, s.day - n + 1); d <= s.day; d++) {
    const list = (s.tx || []).filter((e) => e.day === d);
    out.push({ day: d, spent: -list.filter((e) => e.amt < 0).reduce((a, e) => a + e.amt, 0), got: list.filter((e) => e.amt > 0).reduce((a, e) => a + e.amt, 0) });
  }
  return out;
}
export function spendByCat(s, days = 7) {
  const from = s.day - days + 1, by = {};
  for (const e of s.tx || []) if (e.amt < 0 && (e.day ?? s.day) >= from) by[e.cat || 'other'] = (by[e.cat || 'other'] || 0) - e.amt;
  return Object.entries(by).sort((a, b) => b[1] - a[1]);
}
