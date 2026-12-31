// What counts as doing something. The daily hustles, the wants and the seasons all ask here, so one deed
// means the same thing everywhere, and a new action only has to be named sensibly (or have the right effects) to count.
const act = (e) => e.type === 'action', says = (e, re) => re.test(e.label || '');
export const wentToClass = (e) => act(e) && !!(e.lecture || e.gst || says(e, /attend.*lecture/i));
export const ate = (e) => act(e) && e.fx?.hunger > 0;
export const studied = (e) => act(e) && !wentToClass(e) && (e.fx?.knowledge > 0 || e.read || e.study || says(e, /\bread\b/i));
export const printed = (e) => act(e) && says(e, /print|photocop/i);
export const bathed = (e) => act(e) && !!(e.bath || says(e, /bath\b/i));
export const cooked = (e) => act(e) && says(e, /cook/i);
export const playedSport = (e) => act(e) && !says(e, /watch/i) && ((e.here === 'sports' && e.fx?.energy < 0) || says(e, /football|gym\b|jog|workout/i));
// Time spent with people for fun: not work, not a class.
export const hungOut = (e) => act(e) && !e.earn && !wentToClass(e) && (says(e, /hang ?out|gist|date with/i) || (e.fx?.social >= 7 && !(e.fx?.knowledge > 1)));
export const partied = (e) => e.type === 'party' || (act(e) && says(e, /\bparty\b|jam\b|rag day|dance floor|dinner night/i));
// Money from work. It is read from the money log, so shifts, gigs, favours, office pay and business payouts all count,
// and pay you lose by leaving early is taken off again. Returns what came in since the last time it was asked.
export function newPay(s) {
  const seen = s.paySeen; s.paySeen = s.txId || 0;
  if (seen === undefined || seen > s.paySeen) return 0;
  return (s.tx || []).filter((t) => t.id > seen && t.day === s.day && t.cat === 'hustle' && !/^(hustle:|sold)/i.test(t.label)).reduce((n, t) => n + t.amt, 0);
}
