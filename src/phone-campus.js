// Phone apps for campus survival: OPay (alerts and spending), the department WhatsApp group,
// the Gist blog with Clout, and the Gear & bills section of My Room. Returns HTML strings and
// handles their buttons; main.js calls these.
import { fmtMoney } from './game.js';
import { dailyTotals, spendByCat, CAT_NAMES } from './ledger.js';
import { notices, VENUE_NAMES, currentAssignment, hasHandouts, handoutTotal, buyHandouts, payDues, openCarryovers, CARRYOVER_FEE, semOf, isFacultyWeek, FACULTY_WEEK, levelOf } from './academics.js';
import { timetable } from './campus.js';
import { electionPanel, classChoice } from './class-office.js';
import { cloutTier, cloutRank, upcoming, fuelScarce, PRESIDENT_CLOUT } from './festivals.js';
import { GEAR, hasGear, buyGear, offCampus, potMeals, payRent, payNepa, nepaCutOff, rentLocked } from './upkeep.js';
import { backgroundOf } from './economy.js';
import { canCallHome, callHome, SOS_AMOUNT, SOS_FROM, SOS_DAYS, BROKE } from './rescue.js';

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const row = (k, v, cls = '') => `<div class="ph-row"><span>${k}</span><b class="${cls}">${v}</b></div>`;
const sec = (t) => `<h3 class="ph-section">${t}</h3>`;
const p2 = (n) => String(n).padStart(2, '0');
const hm = (m) => `${p2(Math.floor(m / 60))}:${p2(m % 60)}`;
let opayTab = 'all';

export const CAMPUS_APPS = [['whatsapp', 'Class Group', '#25d366', '💬'], ['wallet', 'OPay', '#1dcf9f', '💚'], ['love', 'Dating', '#e11d48', '❤️'], ['cars', 'Cars', '#2563eb', '🚗']];

// ---------- OPay ----------
function opay(s, head) {
  const days = dailyTotals(s, 7), max = Math.max(1, ...days.map((d) => d.spent)), today = days[days.length - 1] || { spent: 0, got: 0 };
  const bg = backgroundOf(s);
  // The balance card and documents come from walletTop (phone-social.js); this is the rest.
  let h = `<p class="ph-sub op-today">Today: −${fmtMoney(today.spent)} spent · +${fmtMoney(today.got)} received. ${bg.allowance ? `${esc(bg.from)} ${/parents$/.test(bg.from) ? 'send' : 'sends'} ${fmtMoney(bg.allowance)} every 7 days.` : 'No family allowance. Hustle, jobs, businesses and NELFUND upkeep.'}</p>`;
  void head;
  if ((s.money || 0) < BROKE) {
    const who = SOS_FROM[s.background] || 'your family', amt = SOS_AMOUNT[s.background] || 2000;
    h += canCallHome(s)
      ? `<button class="ph-row ph-btn op-sos" data-opay-sos="1"><span>📞 Call ${esc(who)} for urgent money<small>Sapa emergency · once a week · ${fmtMoney(amt)}</small></span><b>Call</b></button>`
      : `<p class="ph-sub">📞 You already called home this week (next call on Day ${s.sosDay + SOS_DAYS}). Borrow from your roommate at home, or do a quick gig.</p>`;
  }
  if (s.debt > 0) h += `<p class="ph-sub">🤝 You owe your roommate ${fmtMoney(s.debt)}. It is paid back automatically when you have enough.</p>`;
  h += sec('Spending, last 7 days') + `<div class="op-bars" role="img" aria-label="Daily spending for the last 7 days">${days.map((d) => `<div><i style="height:${Math.round((d.spent / max) * 100)}%"></i><small>D${d.day}</small><em>${d.spent >= 1000 ? Math.round(d.spent / 1000) + 'k' : d.spent}</em></div>`).join('')}</div>`;
  const cats = spendByCat(s, 7);
  if (cats.length) h += `<div class="op-cats">${cats.slice(0, 5).map(([c, v]) => `<span>${CAT_NAMES[c] || c} <b>${fmtMoney(v)}</b></span>`).join('')}</div>`;
  if (offCampus(s)) {
    h += sec('Pay bills');
    if (s.rent) h += `<button class="ph-row ph-btn" data-bill="rent" ${s.rent.paid || s.money < s.rent.amount ? 'disabled' : ''}><span>🏠 Lodge rent · session ${s.rent.session}<small>${s.rent.paid ? `Paid${s.rent.by ? ' by your parents' : ''}` : rentLocked(s) ? 'Overdue: you are locked out!' : `Due by Day ${s.rent.due}`}</small></span><b>${s.rent.paid ? '✓' : fmtMoney(s.rent.amount)}</b></button>`;
    if (s.nepaBill) h += `<button class="ph-row ph-btn" data-bill="nepa" ${s.nepaBill.paid || s.money < s.nepaBill.amount ? 'disabled' : ''}><span>💡 NEPA electricity bill<small>${s.nepaBill.paid ? 'Paid' : nepaCutOff(s) ? 'Disconnected! Pay to get light back' : `Due by Day ${s.nepaBill.due}`}</small></span><b>${s.nepaBill.paid ? '✓' : fmtMoney(s.nepaBill.amount)}</b></button>`;
  }
  h += `<h3 class="ph-section" id="op-history">Alerts</h3>` + `<div class="ph-tabs">${[['all', 'All'], ['in', 'Credits'], ['out', 'Debits']].map(([k, n]) => `<button data-opay-tab="${k}" class="${opayTab === k ? 'on' : ''}" aria-pressed="${opayTab === k}">${n}</button>`).join('')}</div>`;
  const list = (s.tx || []).filter((t) => (opayTab === 'in' ? t.amt > 0 : opayTab === 'out' ? t.amt < 0 : true)).slice(0, 40);
  h += list.length ? list.map((t) => `<div class="op-alert ${t.amt > 0 ? 'in' : 'out'}"><i aria-hidden="true">${t.amt > 0 ? '↓' : '↑'}</i><span><b>${t.amt > 0 ? 'Credit alert' : 'Debit alert'}</b><small>${esc(t.label)} · ${t.t}</small></span><em>${t.amt > 0 ? '+' : '−'}${fmtMoney(Math.abs(t.amt))}</em></div>`).join('') : '<p class="ph-sub">No transactions yet.</p>';
  return h;
}

// ---------- Department WhatsApp group ----------
function whatsapp(s, head) {
  const n = notices(s), lecs = timetable(s.deptCode)[(s.day - 1) % 7] || [], a = currentAssignment(s);
  let h = head(`${s.deptCode} ${levelOf(s.day)}L · Class Group`);
  const pins = [];
  for (const st of n.cancelled) pins.push(`❌ ${lecs.find((l) => l.start === st)?.code || ''} ${p2(st)}:00 cancelled today`);
  for (const [st, v] of Object.entries(n.moved)) pins.push(`📍 ${lecs.find((l) => l.start === Number(st))?.code || ''} ${p2(st)}:00 moved to ${VENUE_NAMES[v]}`);
  if (fuelScarce(s)) pins.push('⛽ Fuel scarcity: transport fares are up');
  if (isFacultyWeek(s.day)) pins.push(`🎉 ${FACULTY_WEEK[s.faculty]?.name} is on at the faculty`);
  if (pins.length) h += `<div class="wa-pin">${pins.map((p) => `<div>${esc(p)}</div>`).join('')}</div>`;
  h += electionPanel(s,esc) + sec('Your checklist') +
    `<button class="ph-row ph-btn" data-wa="handouts" ${hasHandouts(s) ? 'disabled' : ''}><span>📚 Handouts this semester<small>${hasHandouts(s) ? `Bought${s.handouts.plug ? ' (photocopy from the plug)' : ''}` : 'Pay the department. Without them: −12 on tests'}</small></span><b>${hasHandouts(s) ? '✓' : fmtMoney(handoutTotal(s))}</b></button>` +
    row('📝 Assignment', !a ? 'None yet' : a.submitted ? 'Submitted ✓' : s.day > a.due ? 'Missed ✗' : a.printed ? `Printed · submit by Day ${a.due}` : `Print & submit by Day ${a.due}`, a?.submitted ? 'pos' : a && s.day > a.due ? 'neg' : '') +
    row('🔁 Carryovers', openCarryovers(s).length ? `${openCarryovers(s).length} open · ${fmtMoney(CARRYOVER_FEE)} each at the Senate` : 'None', openCarryovers(s).length ? 'neg' : 'pos') +
    `<button class="ph-row ph-btn" data-wa="dues" ${s.duesPaid === semOf(s.day) ? 'disabled' : ''}><span>💰 Class dues<small>${s.duesPaid === semOf(s.day) ? 'Paid this semester' : 'For the departmental dinner'}</small></span><b>${s.duesPaid === semOf(s.day) ? '✓' : '₦500'}</b></button>`;
  const msgs = (s.chat || []).slice(-40).reverse();
  h += sec('From your course rep and classmates in the game') + (msgs.length ? `<div class="wa-chat">${msgs.map((m) => `<div class="wa-msg ${m.rep ? 'rep' : ''}"><b>${esc(m.from)}${m.rep ? ' · ' + esc(m.office || 'Course rep') : ''}</b><p>${esc(m.text)}</p><small>Day ${m.day} · ${hm(m.min)}</small></div>`).join('')}</div>` : '<p class="ph-sub">No messages yet. They arrive through the day.</p>');
  return h;
}

// ---------- Gist blog extras: Clout and events ----------
export function gistHeader(s) {
  const { list, rank } = cloutRank(s), c = Math.round(s.clout || 0);
  return `<div class="gist-clout"><div><small>Your Clout</small><b>${c}</b><span>${cloutTier(c)} · #${rank} on campus</span></div><div class="gist-meter"><i style="width:${c}%"></i></div>` +
    `<small>Grow it at festivals, photoshoots, SUG wins, parties and friendships. Running for SUG President needs ${PRESIDENT_CLOUT}.</small></div>` +
    sec('Campus celebs') + list.slice(0, 6).map(([n, v, me], i) => `<div class="ph-row ${me ? 'selected' : ''}"><span>#${i + 1} ${esc(n)}</span><b>${v}</b></div>`).join('') +
    sec('Coming up') + (upcoming(s).map(([d, e]) => row(esc(e), esc(d))).join('') || '<p class="ph-sub">Nothing big this week.</p>') + sec('Latest gist');
}

// ---------- My Room: gear and bills ----------
export function gearHtml(s) {
  const status = { lamp: () => `Charge ${Math.round(s.lampCharge || 0)}%`, powerbank: () => `Charge ${Math.round(s.pbCharge || 0)}%`, gas: () => `${s.gasMeals || 0} meals left`, fridge: () => (potMeals(s) ? `${potMeals(s)} plates of stew inside` : 'Empty') };
  return sec('Gear · useful, not just decor') + '<p class="ph-sub">Read at night during power cuts, cook in your room, keep your phone alive.</p>' +
    GEAR.map((G) => {
      const own = hasGear(s, G.id);
      return `<button class="ph-row ph-btn ${own ? 'selected' : ''}" data-gear="${G.id}" ${own || s.money < G.price ? 'disabled' : ''}><span>${G.icon} ${G.name}<small>${own ? (status[G.id]?.() || 'Owned') : esc(G.blurb)}</small></span><b>${own ? '✓' : fmtMoney(G.price)}</b></button>`;
    }).join('');
}

export function campusApp(app, s, head) {
  if (app === 'wallet') return opay(s, head);
  if (app === 'whatsapp') return whatsapp(s, head);
  return null;
}

// Phone buttons for these apps. Returns { msg, kind, cost?, label? } or null.
export function campusClick(b, s) {
  if (b.dataset.office) return classChoice(s,b.dataset.office);
  if (b.dataset.opaySos) { const r = callHome(s); return { msg: (r.ok ? '📞 ' : '') + r.msg, kind: r.ok ? 'good' : 'bad', logged: true }; }
  if (b.dataset.opayTab) { opayTab = b.dataset.opayTab; return { kind: 'quiet' }; }
  const out = (r, label) => ({ msg: r.msg, kind: r.ok ? 'good' : 'bad', cost: 0, label, logged: true });
  if (b.dataset.bill === 'rent') return out(payRent(s));
  if (b.dataset.bill === 'nepa') return out(payNepa(s));
  if (b.dataset.gear) return out(buyGear(s, b.dataset.gear));
  if (b.dataset.wa === 'handouts') return out(buyHandouts(s));
  if (b.dataset.wa === 'dues') return out(payDues(s));
  return null;
}
