// Tiers: how much spending cash you can send and receive in 24 hours. The database decides; this only shows it.
// Keep the numbers the same as campus_bank.tiers() in supabase/migrations/202612290002_tiers.sql.
export const TIERS = [
  { tier: 1, days: 0, hours: 0, send: 10000, receive: 200000 },
  { tier: 2, days: 3, hours: 2, send: 100000, receive: 500000 },
  { tier: 3, days: 7, hours: 10, send: 500000, receive: 2000000 },
  { tier: 4, days: 30, hours: 40, send: 2000000, receive: 10000000 },
];
const money = (n) => '₦' + Math.max(0, Math.floor(n)).toLocaleString('en-NG');
const short = (n) => (n >= 1e6 ? `₦${n / 1e6}M` : `₦${n / 1e3}k`);
// What the server said, or null when it has not said anything useful.
export function readTier(r) {
  const n = (k) => Math.max(0, Number(r?.[k]) || 0);
  return TIERS[n('tier') - 1] && n('send') ? { tier: n('tier'), send: n('send'), receive: n('receive'), sent: n('sent'), received: n('received'), days: n('days'), hours: n('hours') } : null;
}
export const leftToSend = (t) => Math.max(0, t.send - t.sent);
export function nextTier(t) {
  const up = TIERS[t.tier]; if (!up) return null;
  const days = Math.max(0, up.days - t.days), hours = Math.max(0, Math.ceil(up.hours - t.hours)), one = (n, w) => `${n} more ${w}${n === 1 ? '' : 's'}`;
  return { ...up, need: [days && one(days, 'day'), hours && one(hours, 'hour') + ' of play'].filter(Boolean).join(' and ') || 'a moment' };
}
export function tierLine(t) { return `Tier ${t.tier} · ${money(leftToSend(t))} left to send today`; }
export function tierCard(t) {
  const up = nextTier(t), bar = up ? Math.round(100 * Math.min(1, t.days / up.days, t.hours / up.hours)) : 100;
  return `<section class="tier-card"><b>Tier ${t.tier}</b><p>Send <strong>${money(t.send)}</strong> and receive <strong>${money(t.receive)}</strong> in 24 hours.</p>` +
    `<small>Sent ${money(t.sent)} · Received ${money(t.received)}</small>` +
    (up ? `<span class="tier-bar" role="img" aria-label="${bar}% of the way to Tier ${up.tier}"><i style="width:${bar}%"></i></span><small>${up.need} to reach Tier ${up.tier}.</small>` : '<small>You are at the top Tier.</small>') +
    `<details><summary>See all Tiers</summary><table><tr><th>Tier</th><th>Needs</th><th>Send</th><th>Receive</th></tr>${TIERS.map((x) => `<tr${x.tier === t.tier ? ' class="now"' : ''}><td>${x.tier}</td><td>${x.days ? `${x.days} days, ${x.hours}h` : 'Sign up'}</td><td>${short(x.send)}</td><td>${short(x.receive)}</td></tr>`).join('')}</table><small>Days since you joined, and hours you have really played.</small></details></section>`;
}
