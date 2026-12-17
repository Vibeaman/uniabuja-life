// Phone screens for Campus Mysteries, Courses (certificates), Health and Events (parties).
import { fmtMoney } from './game.js';
import { CASES, caseState, caseById, nextClue, openCase, accuse, detectiveRank, RANKS, suspectsOf, placeName, COURSES, courseState, enrol, takeQuiz, LESSONS, LESSON_FEE, ILLS, cure, PARTIES, planParty, PARTY_HOURS, partyLive, seasonNow, seasonState } from './campus-life3.js';
import { ico, face } from './phone-social.js';

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const KEY_FOR = { faculty: null, library: 'library', cafeteria: 'cafeteria', sports: 'sports', senate: 'senate', health: 'health', sug: 'sug', hostel: null, gate: 'gate', keke: 'keke' };

// ---------- Mysteries ----------
let caseView = null;
export function casesApp(s, head, locFor) {
  const S = caseState(s), rank = detectiveRank(s), nextRank = RANKS.find(([n]) => n > S.solved.length);
  if (caseView) {
    const C = caseById(caseView), active = S.active === C.id, n = nextClue(s);
    let h = `<div class="ph-head"><button class="ph-back" data-case-view="" aria-label="Back">‹</button><b>Case file</b></div><div class="cs-hero">${ico(C.icon)}<div><b>${esc(C.title)}</b><small>${esc(C.where)} · reward ${fmtMoney(C.reward)} · +${C.xp} XP</small></div></div><p class="cs-intro">${esc(C.intro)}</p>`;
    if (S.solved.includes(C.id)) return h + `<p class="cs-done">✅ Solved. ${esc(C.solved)}</p>`;
    if (!active) return h + `<button class="ph-row ph-btn cs-open" data-case-open="${C.id}"><span>🕵🏾 Take this case<small>${S.active ? 'This replaces your current case' : `${C.clues.length} clues to find around campus`}</small></span><b>›</b></button>`;
    h += `<h3 class="ph-section">Clues · ${S.found.length}/${C.clues.length}</h3>` + C.clues.map(([at, txt], i) => S.found.includes(i)
      ? `<div class="cs-clue found">🔍 <span>${esc(txt)}</span></div>`
      : `<div class="cs-clue">${i === n ? '📍' : '🔒'} <span>${i === n ? `Search ${placeName(at)} (Look for clues)` : 'Find the clue before this one first'}</span>${i === n && locFor(at) ? `<button data-guide="${locFor(at)}">Go</button>` : ''}</div>`).join('');
    const ready = S.found.length >= C.clues.length;
    h += `<h3 class="ph-section">Suspects</h3>` + suspectsOf(s, C).map((x) => `<div class="cs-sus">${face(x.name, 'sm')}<span><b>${esc(x.name)}</b><small>${esc(x.blurb)}</small></span><button data-case-accuse="${x.i}" ${ready ? '' : 'disabled'}>Accuse</button></div>`).join('') +
      (ready ? '<p class="ph-sub">You have every clue. Choose carefully: a wrong guess lets the case go cold until tomorrow.</p>' : '<p class="ph-sub">Find all the clues before you accuse anybody.</p>');
    return h;
  }
  return head('Mysteries') + `<div class="cs-rank">${ico('cases')}<div><small>Campus detective</small><b>${rank}</b><span>${S.solved.length} solved${nextRank ? ` · ${nextRank[0] - S.solved.length} more to ${nextRank[1]}` : ''}</span></div></div>` +
    CASES.map((C) => { const st = S.solved.includes(C.id) ? '✅ Solved' : S.active === C.id ? `🔍 In progress · ${S.found.length}/${C.clues.length} clues` : S.cold[C.id] >= s.day ? '🧊 Cold until tomorrow' : `${C.clues.length} clues`;
      return `<button class="cs-card ${S.active === C.id ? 'on' : ''}" data-case-view="${C.id}">${ico(C.icon)}<span><b>${esc(C.title)}</b><small>${esc(C.where)} · ${fmtMoney(C.reward)} · ${st}</small></span><b>›</b></button>`; }).join('');
}
export function casesClick(b, s) {
  if (b.dataset.caseView !== undefined) { caseView = b.dataset.caseView || null; return { kind: 'quiet' }; }
  if (b.dataset.caseOpen) return { ...openCase(s, b.dataset.caseOpen) };
  if (b.dataset.caseAccuse) { const r = accuse(s, +b.dataset.caseAccuse); return r ? { ...r, event: r.solved ? { type: 'case', id: r.solved } : null } : null; }
  return null;
}

// ---------- Courses ----------
let quiz = null; // { id, answers: [] }
export function coursesApp(s, head, libId) {
  const K = courseState(s);
  if (quiz) {
    const C = COURSES.find((c) => c.id === quiz.id);
    return `<div class="ph-head"><button class="ph-back" data-quiz-close="1" aria-label="Back">‹</button><b>${esc(C.name)} quiz</b></div><p class="ph-sub">5 questions. Get 3 right to earn your certificate.</p>` +
      C.quiz.map(([q, opts], i) => `<div class="qz"><b>${i + 1}. ${esc(q)}</b>${opts.map((o, j) => `<button data-quiz-a="${i}:${j}" class="${quiz.answers[i] === j ? 'on' : ''}" aria-pressed="${quiz.answers[i] === j}">${esc(o)}</button>`).join('')}</div>`).join('') +
      `<button class="ph-row ph-btn" data-quiz-submit="1" ${quiz.answers.filter((x) => x != null).length === 5 ? '' : 'disabled'}><span>Submit answers</span><b>›</b></button>`;
  }
  const cur = COURSES.find((c) => c.id === K.current);
  let h = head('Courses') + `<div class="co-hero">${ico('courses')}<div><b>Short courses at the Library</b><span>Evening classes, 4pm to 9pm. ${LESSONS} lessons of 45 minutes, ${fmtMoney(LESSON_FEE)} each, two a day. Pass the quiz for a certificate: related gigs then pay 25% more.</span></div></div>`;
  if (cur && !K[cur.id].passed) {
    const n = K[cur.id].lessons;
    h += `<div class="co-cur"><small>Your course</small><b>${esc(cur.name)}</b><i class="al-bar"><i style="width:${(n / LESSONS) * 100}%"></i></i><span>${n}/${LESSONS} lessons</span>` +
      (n >= LESSONS ? `<button data-quiz-open="${cur.id}">Take the quiz</button>` : libId ? `<button data-guide="${libId}">📍 Go to the Library</button>` : '') + '</div>';
  }
  h += '<h3 class="ph-section">All courses</h3>' + COURSES.map((c) => { const k = K[c.id];
    return `<button class="co-row" data-course-enrol="${c.id}" ${k?.passed || K.current === c.id ? 'disabled' : ''}>${ico(c.icon)}<span><b>${esc(c.name)}</b><small>${k?.passed ? `🎓 ${esc(c.cert)}` : K.current === c.id ? 'Enrolled' : k?.lessons ? `${k.lessons}/${LESSONS} lessons · tap to continue` : `${LESSONS} lessons · ${fmtMoney(LESSON_FEE * LESSONS)} in total`}</small></span></button>`; }).join('');
  return h;
}
export function coursesClick(b, s) {
  if (b.dataset.courseEnrol) return enrol(s, b.dataset.courseEnrol);
  if (b.dataset.quizOpen) { quiz = { id: b.dataset.quizOpen, answers: [] }; return { kind: 'quiet' }; }
  if (b.dataset.quizClose) { quiz = null; return { kind: 'quiet' }; }
  if (b.dataset.quizA) { const [i, j] = b.dataset.quizA.split(':').map(Number); quiz.answers[i] = j; return { kind: 'quiet' }; }
  if (b.dataset.quizSubmit && quiz) { const r = takeQuiz(s, quiz.id, quiz.answers); quiz = null; return r; }
  return null;
}

// ---------- Health ----------
export function healthApp(s, head, healthId) {
  const ill = s.sick && ILLS[s.sick.kind];
  let h = head('Health');
  h += ill ? `<div class="hl-hero sick"><span>${ill.icon}</span><div><b>${ill.name} · ${s.sick.stage}</b><small>${s.sick.stage === 'serious' ? 'Go to the Health Centre now. If you leave it, you could collapse.' : 'Treat it today, or it gets serious after a day.'}</small></div></div>`
    : `<div class="hl-hero"><span>💪🏾</span><div><b>You're healthy</b><small>Keep eating, sleeping and bathing and you will stay that way. Low hygiene, food or sleep can give you malaria or typhoid.</small></div></div>`;
  h += `<button class="ph-row ph-btn" data-health-chemist="1" ${ill && s.sick.stage === 'mild' ? '' : 'disabled'}><span>💊 Order drugs from the chemist<small>For mild illness · delivered to your room · ₦1,200</small></span><b>›</b></button>` +
    (healthId ? `<button class="ph-row ph-btn" data-guide="${healthId}"><span>🏥 Go to the Health Centre<small>The nurse treats anything · ₦1,500 mild, ₦4,000 serious</small></span><b>›</b></button>` : '');
  h += `<h3 class="ph-section">Right now</h3><div class="hl-stats">${[['Energy', s.energy], ['Food', s.hunger], ['Hygiene', s.hygiene ?? 80], ['Sleep risk', 100 - s.energy]].slice(0, 3).map(([k, v]) => `<div><small>${k}</small><b>${Math.round(v)}</b><i class="al-bar"><i style="width:${Math.round(v)}%"></i></i></div>`).join('')}</div>`;
  return h;
}
export function healthClick(b, s) { if (b.dataset.healthChemist) return cure(s, 'chemist'); return null; }

// ---------- Events (parties) and the season ----------
let partyPick = null; // { type, guests: Set }
export function eventsApp(s, head, friends, homeId) {
  const S = seasonNow(), { st } = seasonState(s);
  const days = Math.floor(S.endsIn / 864e5), hrs = Math.floor((S.endsIn % 864e5) / 36e5);
  let h = head('Events') + `<div class="ev-season"><span class="ev-ico">${S.icon}</span><div><small>Campus Season · ends in ${days}d ${hrs}h</small><b>${S.name}</b><span>${st.done ? 'Complete! Prize claimed ✓' : `Step ${st.step + 1} of ${S.steps.length}: ${esc(S.steps[st.step][0])}${S.steps[st.step][2] > 1 ? ` (${st.n}/${S.steps[st.step][2]})` : ''}`}</span>` +
    `<ol class="ev-steps">${S.steps.map((x, i) => `<li class="${i < st.step || st.done ? 'done' : i === st.step ? 'now' : ''}">${esc(x[0])}</li>`).join('')}</ol><small>Prize: ${fmtMoney(S.prize)}, 200 XP, 8 Clout and a legendary album card</small></div></div>`;
  const P = s.party && !s.party.done && s.party.day >= s.day ? s.party : null;
  if (P) {
    const T = PARTIES.find((x) => x.id === P.type);
    h += `<div class="ev-party">${T.icon}<div><b>${T.name} · ${P.day === s.day ? 'tonight' : 'tomorrow'} from 5pm</b><small>Guests: ${esc(P.guests.join(', '))}</small><small>${partyLive(s) ? 'Your guests are arriving! Go to your room and start the party.' : 'Be in your room from 5pm. Your guests will come.'}</small></div>${homeId ? `<button data-guide="${homeId}">Go</button>` : ''}</div>`;
    return h;
  }
  if (!partyPick) return h + '<h3 class="ph-section">Throw a party</h3>' + PARTIES.map((x) => `<button class="ev-type" data-party-type="${x.id}"><span class="ev-ico">${x.icon}</span><span><b>${x.name}</b><small>${fmtMoney(x.cost)} · up to ${x.max} guests · +${x.clout}+ Clout</small></span><b>›</b></button>`).join('') +
    `<p class="ph-sub">Parties happen in your room from ${PARTY_HOURS[0]}:00. Invite friends you have made around campus.</p>`;
  const T = PARTIES.find((x) => x.id === partyPick.type);
  h += `<div class="ph-head"><button class="ph-back" data-party-type="" aria-label="Back">‹</button><b>${T.icon} ${T.name}</b></div><p class="ph-sub">Pick up to ${T.max} guests · ${partyPick.guests.size} picked</p>`;
  h += friends.length ? friends.map((n) => `<button class="ev-guest ${partyPick.guests.has(n) ? 'on' : ''}" data-party-guest="${esc(n)}" aria-pressed="${partyPick.guests.has(n)}">${face(n, 'sm')}<span>${esc(n)}</span><b>${partyPick.guests.has(n) ? '✓' : '+'}</b></button>`).join('')
    : '<p class="ph-sub">You do not know anybody yet. Talk to people around campus first.</p>';
  h += `<button class="ph-row ph-btn ev-go" data-party-plan="1" ${partyPick.guests.size ? '' : 'disabled'}><span>Send invites · ${fmtMoney(T.cost)}<small>Drinks, food and a speaker</small></span><b>›</b></button>`;
  return h;
}
export function eventsClick(b, s) {
  if (b.dataset.partyType !== undefined) { partyPick = b.dataset.partyType ? { type: b.dataset.partyType, guests: new Set() } : null; return { kind: 'quiet' }; }
  if (b.dataset.partyGuest && partyPick) { const g = partyPick.guests, n = b.dataset.partyGuest, max = PARTIES.find((x) => x.id === partyPick.type).max; g.has(n) ? g.delete(n) : g.size < max && g.add(n); return { kind: 'quiet' }; }
  if (b.dataset.partyPlan && partyPick) { const r = planParty(s, partyPick.type, [...partyPick.guests]); if (r?.kind === 'good') partyPick = null; return r; }
  return null;
}
void KEY_FOR;
