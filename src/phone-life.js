// Phone apps for life sim features: Me (start, traits, dream, skills), Jobs, Business,
// Friends, NELFUND, SUG Elections, plus school fees for the Portal. Returns HTML strings and
// handles their buttons; the main phone code calls these.
import { fmtMoney, gpa } from './game.js';
import {
  backgroundOf, feesPaid, feesBlocked, payFeesYourself, applyNelfund, setUpkeep, NELFUND, BUSINESSES, ownedBiz, buyBusiness, sellBusiness,
  SELL_BACK, netWorth, carName, CAR, buyCar,
} from './economy.js';
import {
  SKILLS, skillLevel, skillProgress, MAX_SKILL, TRAITS, setTraits, DREAM_GROUPS, setDream, dreamProgress, dreamById, DREAM_REWARD, CAREERS, careerById,
  applyJob, quitJob, jobTitle, JOB_SKILL, JOB_SHIFTS, earnMult,
} from './career.js';
import { cloutTier } from './festivals.js';
import { levelOf, openCarryovers } from './academics.js';
import { relList, textFriend, breakUp, FRIEND_PTS, CLOSE_PTS, OFFICES, officeById, declare, withdraw, currentOffice, nextElection, isElectionDay, MAX_PTS } from './social.js';

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const bar = (f, col = '#22c55e') => `<div class="ph-bar-p"><i style="width:${Math.round(Math.max(0, Math.min(1, f)) * 100)}%;background:${col}"></i></div>`;
const row = (k, v, cls = '') => `<div class="ph-row"><span>${k}</span><b class="${cls}">${v}</b></div>`;
const sec = (t) => `<h3 class="ph-section">${t}</h3>`;
const p2 = (n) => String(n).padStart(2, '0');

export const LIFE_APPS = [['me', 'Me', '#38bdf8', '🙋'], ['jobs', 'Jobs', '#f97316', '👔'], ['biz', 'Business', '#eab308', '🏪'], ['friends', 'Friends', '#f43f5e', '💛'], ['nelfund', 'NELFUND', '#16a34a', '🎓'], ['sug', 'SUG Vote', '#8b5cf6', '🗳️']];
let pendingTraits = null;

export function feesHtml(s) {
  const f = s.fees;
  if (!f) return '';
  const paid = feesPaid(s), blocked = feesBlocked(s);
  const who = { parents: backgroundOf(s).from || 'Your parents', scholarship: 'Your scholarship', nelfund: 'NELFUND', self: 'You' }[f.payer] || '';
  return sec(`School fees · session ${f.session}`) +
    row('Tuition & charges', fmtMoney(f.tuition)) + (f.accommodation ? row('Hostel accommodation', fmtMoney(f.accommodation)) : '') +
    row('Total', fmtMoney(f.total)) +
    row('Status', paid ? `Paid by ${esc(who)}` : blocked ? 'Overdue · no tests' : `Due by Day ${f.deadline}`, paid ? 'pos' : 'neg') +
    (paid ? '' : (f.parentsDay ? `<p class="ph-sub">${esc(backgroundOf(s).from)} said they will pay by Day ${f.parentsDay}. You can also pay now.</p>` : '') +
      `<button class="ph-row ph-btn" data-life="payfees" ${s.money < f.total ? 'disabled' : ''}><span>Pay ${fmtMoney(f.total)} now<small>${s.money < f.total ? 'Not enough money. Try NELFUND.' : 'From your wallet'}</small></span><b>›</b></button>` +
      '<button class="ph-row ph-btn" data-app="nelfund"><span>Apply for a NELFUND student loan<small>Interest-free. Pays your fees straight to the school.</small></span><b>›</b></button>') +
    `<p class="ph-sub">Fees are due at the start of every session (two semesters, 56 days), and must be paid within 14 days. Hostel accommodation is part of school fees; off-campus lodges are yours to sort out. Amounts are game estimates.</p>`;
}

export function lifeApp(app, s, head) {
  if (app === 'me') {
    const bg = backgroundOf(s), dp = dreamProgress(s), D = dreamById(s.dream);
    let h = head('Me') + `<div class="ph-card"><b>${bg.icon} ${esc(bg.name)}</b><small>${esc(bg.blurb)}</small><small>${esc(bg.perk)}</small></div>`;
    h += sec('Gender') + `<div class="ph-chips">${[['male', 'Male'], ['female', 'Female']].map(([id, n]) => `<button data-life="gender:${id}" class="${s.gender === id ? 'on' : ''}" aria-pressed="${s.gender === id}">${n}</button>`).join('')}</div>` +
      (!s.gender ? '<p class="ph-sub">Choose your gender. It affects which hostels you can live in and what Mama Gate allows.</p>' : '');
    h += sec('Dream') + (D ? `<div class="ph-row"><span>${D.icon} ${D.name}<small>${D.blurb}</small>${bar(dp.pct, '#f59e0b')}<small>${esc(dp.text)}${s.dreamDone ? ` · Achieved on Day ${s.dreamDone}!` : ` · Reward ${fmtMoney(DREAM_REWARD)}`}</small></span></div>` : '<p class="ph-sub">Pick a dream to chase.</p>');
    if (!s.dreamDone) {
      h += '<p class="ph-sub">Choose one dream. You can switch until you achieve it.</p>';
      for (const [label, dreams] of Object.entries(DREAM_GROUPS)) {
        h += `<details class="dream-group"><summary>${label} · ${dreams.length}</summary>`;
        for (const d of dreams) {
          const selected = s.dream === d.id;
          h += `<button class="ph-row ph-btn${selected ? ' today' : ''}" data-life="dream:${d.id}" aria-pressed="${selected}"><span>${d.icon} ${esc(d.name)}<small>${esc(d.blurb)}</small></span>${selected ? '✓' : ''}</button>`;
        }
        h += '</details>';
      }
    }
    const sel = pendingTraits ?? s.traits ?? [];
    h += sec('Personality · pick two') + `<div class="ph-chips">${TRAITS.map((t) => `<button data-life="trait:${t.id}" class="${sel.includes(t.id) ? 'on' : ''}" aria-pressed="${sel.includes(t.id)}" title="${esc(t.blurb)}">${t.icon} ${t.name}</button>`).join('')}</div>` +
      `<p class="ph-sub">${sel.map((id) => TRAITS.find((t) => t.id === id)).map((t) => `${t.icon} ${t.name}: ${t.blurb}`).join('<br>') || 'Tap two traits.'}</p>`;
    h += sec('Skills') + SKILLS.map((k) => { const l = skillLevel(s, k.id); return `<div class="ph-row"><span>${k.icon} ${k.name}${bar(skillProgress(s, k.id), '#38bdf8')}</span><b>Lv ${l}${l >= MAX_SKILL ? ' max' : ''}</b></div>`; }).join('') +
      '<p class="ph-sub">Train skills at buildings (e-library computers, cafeteria kitchen, gym, SUG computer, POS traders) and on the job.</p>';
    h += `<button class="ph-row ph-btn" data-life="photo"><span>📸 Take a photo<small>Snap the scene to share</small></span><b>›</b></button>`;
    h += `<button class="ph-row ph-btn" data-life="sound"><span>${s._muted ? '🔇' : '🔊'} Sound<small>${s._muted ? 'Off · tap to turn on' : 'On · tap to mute'}</small></span><b>›</b></button>`;
    h += `<button class="ph-row ph-btn" data-life="slip"><span>📄 Statement of Result<small>This semester's result slip to save or share</small></span><b>›</b></button>`;
    h += `<button class="ph-row ph-btn" data-life="scorecard"><span>🎓 Final scorecard<small>${s.graduated ? 'You graduated! See your results' : 'See your projected graduation scorecard'}</small></span><b>›</b></button>`;
    h += sec('Life') + row('Level', `${levelOf(s.day)} Level`) + row('Clout', `${Math.round(s.clout || 0)} · ${cloutTier(s.clout || 0)}`) + row('Carryovers', openCarryovers(s).length || 'None', openCarryovers(s).length ? 'neg' : 'pos') + row('Job', s.job ? esc(jobTitle(s)) : 'None') + row('Net worth', fmtMoney(netWorth(s))) + row('Ride', esc(carName(s) || 'Keke on campus')) +
      row('Dating', esc(s.partner || 'Single')) + row('SUG office', esc(currentOffice(s)?.name || '—'));
    return h;
  }
  if (app === 'jobs') {
    let h = head('Jobs') + '<p class="ph-sub">Part-time campus jobs. Work one shift a day at the job\'s building. Finish all 4 tasks for a 15% bonus. Promotions need shifts and skill.</p>';
    if (s.job) {
      const C = careerById(s.job.id), L = s.job.level, top = L >= C.levels.length - 1;
      h += `<div class="ph-card"><b>${C.icon} ${esc(jobTitle(s))}</b><small>${C.where} · ${p2(C.hours[0])}:00–${C.hours[1]}:00 · ${fmtMoney(Math.round(C.pay[L] * earnMult(s)))} a shift</small>` +
        (top ? '<small>You are at the top of this ladder!</small>' : `<small>Next: ${C.levels[L + 1]} after ${Math.max(0, JOB_SHIFTS[L] - s.job.shifts)} more shift(s) and ${SKILLS.find((k) => k.id === C.skill).name} level ${JOB_SKILL[L + 1]} (you have ${skillLevel(s, C.skill)})</small>`) +
        `<small>Earned so far: ${fmtMoney(s.job.total)} · Worked today: ${s.job.lastShift === s.day ? 'yes' : 'not yet'}</small></div>` +
        `<button class="ph-row ph-btn" data-life="guidejob"><span>Directions to work</span><b>›</b></button><button class="ph-row ph-btn" data-life="quit"><span>Quit this job</span><b>✕</b></button>`;
    }
    h += sec('Openings') + CAREERS.map((C) => {
      const mine = s.job?.id === C.id, k = SKILLS.find((x) => x.id === C.skill);
      return `<button class="ph-row ph-btn ${mine ? 'selected' : ''}" data-life="job:${C.id}" ${mine || s.job ? 'disabled' : ''}><span>${C.icon} ${C.levels[0]} · ${C.name}<small>${C.where} · ${k.icon} ${k.name} · up to ${C.levels[4]} (${fmtMoney(C.pay[4])})</small></span><b>${mine ? 'Yours' : fmtMoney(C.pay[0])}</b></button>`;
    }).join('') + (s.job ? '<p class="ph-sub">Quit your job to apply for another one.</p>' : '');
    return h;
  }
  if (app === 'biz') {
    const mine = ownedBiz(s);
    return head('Business') + `<div class="ph-bal">${fmtMoney(s.bizEarned || 0)}<small>Earned from businesses · payouts every day at 18:00</small></div>` +
      BUSINESSES.map((B) => {
        const own = mine.includes(B.id), rec = s.biz?.[B.id];
        return own
          ? `<div class="ph-row selected"><span>${B.icon} ${B.name}<small>Last payout ${fmtMoney(rec.last)} · total ${fmtMoney(rec.total)}</small></span><button class="ph-mini" data-life="sell:${B.id}">Sell ${fmtMoney(B.price * SELL_BACK)}</button></div>`
          : `<button class="ph-row ph-btn" data-life="buy:${B.id}" ${s.money < B.price ? 'disabled' : ''}><span>${B.icon} ${B.name}<small>${esc(B.blurb)} About ${fmtMoney(B.base)}/day.</small></span><b>${fmtMoney(B.price)}</b></button>`;
      }).join('') + `<p class="ph-sub">Selling gives back ${SELL_BACK * 100}% of the price. Your Business skill adds a little to every payout.</p>`;
  }
  if (app === 'friends') {
    const list = relList(s);
    return head('Friends') + `<p class="ph-sub">Talk to people inside buildings and around campus to become friends. Gestures unlock as you get closer. Close friends can be asked out.</p>` +
      (s.partner ? `<div class="ph-card"><b>❤️ Dating ${esc(s.partner)}</b><small>Go on dates at the cafeteria, Jabi Lake (Main Gate), SUG movie night or a Gwags shawarma spot.</small></div><button class="ph-row ph-btn" data-life="breakup"><span>Break up</span><b>💔</b></button>` : '') +
      (list.length ? list.map((r) => `<div class="ph-row"><span>${esc(r.name)} <small>${esc(r.stage)}${r.title ? ' · ' + esc(r.title) : ''}</small>${bar(r.pts / MAX_PTS, r.pts >= CLOSE_PTS ? '#f43f5e' : r.pts >= FRIEND_PTS ? '#f59e0b' : '#64748b')}</span><button class="ph-mini" data-life="text:${esc(r.name)}" ${r.done?.text === s.day ? 'disabled' : ''}>💬 Text</button></div>`).join('')
        : '<p class="ph-sub">No friends yet. Tap someone inside a building and say hi.</p>');
  }
  if (app === 'nelfund') {
    const N = s.nelfund || { status: 'none', loan: 0 };
    let h = head('NELFUND') + '<div class="ph-card"><b>Nigerian Education Loan Fund</b><small>Interest-free student loan. Pays approved school charges straight to the university, plus an optional ₦20,000 monthly upkeep. No guarantor.</small><small>Repayment starts two years after NYSC: 10% of your salary each month.</small></div>';
    h += row('Status', { none: 'Not applied', pending: 'Verifying…', approved: 'Approved ✓' }[N.status], N.status === 'approved' ? 'pos' : '') + row('Loan balance', fmtMoney(N.loan || 0));
    if (N.status === 'none') {
      h += (s.registered ? '' : '<p class="ph-sub">You need to finish course registration at the Senate Building first.</p>') +
        `<button class="ph-row ph-btn" data-life="nelfund:1" ${s.registered ? '' : 'disabled'}><span>Apply: fees + monthly upkeep<small>School fees paid for you, plus ${fmtMoney(NELFUND.upkeep)} a month</small></span><b>›</b></button>` +
        `<button class="ph-row ph-btn" data-life="nelfund:0" ${s.registered ? '' : 'disabled'}><span>Apply: school fees only</span><b>›</b></button>`;
    } else if (N.status === 'pending') h += `<p class="ph-sub">Applied on Day ${N.applied}. Verification takes about ${NELFUND.approveDays} days.</p>`;
    else {
      h += row('Monthly upkeep', N.upkeep ? `On · next around Day ${N.nextUpkeep}` : 'Off') + row('Upkeep payments received', N.paidUpkeep || 0) +
        `<button class="ph-row ph-btn" data-life="upkeep:${N.upkeep ? 0 : 1}"><span>${N.upkeep ? 'Stop monthly upkeep' : 'Start monthly upkeep'}<small>Upkeep is added to your loan</small></span><b>›</b></button>` +
        '<p class="ph-sub">Upkeep sometimes comes late. Plan for it.</p>';
    }
    return h + feesHtml(s);
  }
  if (app === 'sug') {
    const run = s.sug?.run, off = currentOffice(s), ne = nextElection(s.day), g = gpa(s);
    let h = head('SUG Elections') + `<div class="ph-bal">Day ${ne}<small>${isElectionDay(s.day) ? 'Election day is TODAY. Vote at the SUG Building.' : `Next election · ${ne - s.day} day(s) away. Results come out the morning after.`}</small></div>`;
    if (off) h += `<div class="ph-card"><b>🏛️ ${off.name}</b><small>In office until Day ${s.sug.office.until} · ${fmtMoney(off.pay)} a day</small><small>Hold office hours at the SUG Building to serve students (it helps if you run again).</small></div>`;
    if (run) {
      const O = officeById(run.office);
      h += `<div class="ph-card"><b>Running for ${O.name}</b><small>Election day: Day ${run.election} · Support ${run.support}</small><small>Campaign once a day at the cafeteria, your faculty, the library, your hostel, the Main Gate (posters) and the SUG Building (rally). Friends vote for you too.</small></div>` +
        '<button class="ph-row ph-btn" data-life="withdraw"><span>Withdraw from the race</span><b>✕</b></button>';
    } else {
      h += sec('Run for office') + `<p class="ph-sub">Your CGPA: ${g === null ? 'no results yet' : g.toFixed(2)}. Buy the nomination form, then campaign before election day.</p>` +
        OFFICES.map((O) => `<button class="ph-row ph-btn" data-life="declare:${O.id}" ${isElectionDay(s.day) || s.money < O.fee || g === null || g < O.cgpa ? 'disabled' : ''}><span>${O.name}<small>CGPA ${O.cgpa.toFixed(2)}+ · ${fmtMoney(O.pay)}/day if you win</small></span><b>${fmtMoney(O.fee)}</b></button>`).join('');
    }
    const hist = s.sug?.history || [];
    if (hist.length) h += sec('Past races') + hist.slice(-5).reverse().map((r) => row(`Day ${r.day} · ${officeById(r.office).name}`, `${r.won ? 'Won' : 'Lost'} · ${r.votes.toLocaleString()} votes`, r.won ? 'pos' : 'neg')).join('');
    return h;
  }
  return null;
}

// Handles a phone button. Returns { msg, kind, cost?, gain?, label?, guide? } or null.
export function lifeClick(b, s) {
  const v = b.dataset.life;
  if (!v) return null;
  const [op, arg] = v.split(/:(.*)/s);
  const out = (r, label) => ({ msg: r.msg, kind: r.ok ? 'good' : 'bad', cost: r.ok ? r.cost : 0, gain: r.ok ? r.gain : 0, label });
  switch (op) {
    case 'payfees': return out(payFeesYourself(s), 'School fees');
    case 'nelfund': return out(applyNelfund(s, arg === '1'));
    case 'upkeep': return out(setUpkeep(s, arg === '1'));
    case 'scorecard': return { scorecard: true, kind: 'quiet' };
    case 'slip': return { slip: true, kind: 'quiet' };
    case 'photo': return { photo: true, kind: 'quiet' };
    case 'sound': return { sound: true, kind: 'quiet' };
    case 'dream': return out(setDream(s, arg));
    case 'gender': {
      if (!['male', 'female'].includes(arg)) return null;
      s.gender = arg;
      const clash = { 'hostel-og': 'female', 'hostel-ng': 'female', 'hostel-ob': 'male' }[s.residence];
      return { msg: clash && clash !== arg ? 'Gender updated. Note: your hostel is for ' + (clash === 'female' ? 'female' : 'male') + ' students.' : 'Gender updated.', kind: 'good' };
    }
    case 'trait': {
      const cur = [...(pendingTraits ?? s.traits ?? [])];
      const i = cur.indexOf(arg);
      if (i >= 0) cur.splice(i, 1); else { cur.push(arg); if (cur.length > 2) cur.shift(); }
      if (cur.length === 2) { pendingTraits = null; return out(setTraits(s, cur)); }
      pendingTraits = cur; return { msg: '', kind: 'quiet' };
    }
    case 'job': return out(applyJob(s, arg));
    case 'quit': return out(quitJob(s));
    case 'guidejob': return { guide: careerById(s.job?.id)?.place, kind: 'quiet' };
    case 'buy': return out(buyBusiness(s, arg), `Business: ${BUSINESSES.find((x) => x.id === arg)?.name}`);
    case 'sell': return out(sellBusiness(s, arg), `Sold: ${BUSINESSES.find((x) => x.id === arg)?.name}`);
    case 'text': return out(textFriend(s, arg));
    case 'breakup': return out(breakUp(s));
    case 'declare': return out(declare(s, arg), 'SUG nomination form');
    case 'withdraw': return out(withdraw(s));
    case 'car': return out(buyCar(s), CAR.name);
    default: return null;
  }
}
