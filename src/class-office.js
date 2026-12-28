import { classTerm, classTeam, semOf, SEM_DAYS, GRADUATION_DAY, notices, currentAssignment, VENUE_NAMES } from './academics.js';
import { timetable } from './campus.js';
import { friendsCount } from './social.js';
import { addClout } from './festivals.js';
import { logTx } from './ledger.js';

export const titles = { rep: 'Course Rep', assistant: 'Assistant Course Rep' };
// Paid by the faculty for work done: something for each day's update, and a bonus for every fifth one.
export const PAY = { rep: [1500, 5000], assistant: [1000, 3000] }, BONUS_EVERY = 5;
const naira = n => '₦' + n.toLocaleString('en-NG');
const enrolled = s => !s.graduated && s.day < GRADUATION_DAY;
const local = s => !!s.faculty && s.here === s.faculty;
const support = (s,c) => (c.role === 'rep' ? 20 : 25) + Math.min(12,friendsCount(s)*3)
  + (c.pledge ? 14 : 0) + (c.poll ? 8 : 0) + (c.speech ? 20 : 0);
const success = msg => ({ kind:'good', msg });
const locked = () => ({ kind:'warn', msg:'That choice is no longer available. Check Class Group.' });
const post = (s,text,office='') => {
  const item = {from:s.name, text, office, rep:!!office, day:s.day, min:Math.floor(s.minutes), kind:'leadership'};
  s.chat = [...(s.chat || []),item].slice(-80);
};

function duties(s,role) {
  const a = currentAssignment(s);
  if (role === 'assistant') return [
    ['notes','Organise shared notes','Please bring your missing topics to our class study group. I’ll collect and share the notes.'],
    a && s.day <= a.due
      ? ['deadline','Remind classmates about submission',`Remember to print your ${a.course} assignment and submit at the faculty office by Day ${a.due}.`]
      : ['revision','Arrange revision pairs','Who needs a reading partner? Send your toughest topic and I’ll pair us up.']
  ];
  const n = notices(s);
  const schedule = s.strike > 0 ? 'Lectures are suspended during the strike.' :
    (timetable(s.deptCode)[(s.day-1)%7] || []).map(l => {
      const venue = n.cancelled.includes(l.start) ? 'cancelled' : VENUE_NAMES[n.moved[l.start] || s.faculty] || 'our faculty';
      return `${l.code} · ${String(l.start).padStart(2,'0')}:00 · ${venue}`;
    }).join(' / ') || 'No lectures scheduled today. Enjoy the break!';
  return [['schedule','Share today’s timetable',schedule],
    ['feedback','Collect questions for lecturers','Drop your questions about lectures and assessments here. I’ll raise them at the faculty office.']];
}

export function classChoice(s,command,rng=Math.random) {
  const [day,op] = command.split(':');
  if (+day !== s.day || !enrolled(s)) return locked();
  let c = classTerm(s);
  if (!c && Object.hasOwn(titles,op)) {
    s.classElection = { sem:semOf(s.day), dept:s.dept, faculty:s.faculty, role:op };
    return success('You’re running for ' + titles[op] + '. Share your pledge in Class Group.');
  }
  if (!c) return locked();
  const title = titles[c.role];
  if (c.won) {
    const duty = duties(s,c.role).find(d => d[0] === op);
    if (!duty || c.served === s.day) return locked();
    c.served = s.day;
    c.count = (c.count || 0) + 1;
    post(s,duty[2],title);
    s.social = Math.min(100,(s.social||0)+4);
    addClout(s,2);
    const [daily, bonus] = PAY[c.role], full = c.count % BONUS_EVERY === 0, pay = daily + (full ? bonus : 0);
    s.money += pay; c.paid = (c.paid || 0) + pay; logTx(s, title + ' pay' + (full ? ' and bonus' : ''), pay, 'hustle');
    return success(`Posted in Class Group. The faculty paid you ${naira(daily)}${full ? ` and a ${naira(bonus)} bonus` : ''}. +4 social · +2 clout`);
  }
  if (c.votes != null) return locked();
  if (op === 'pledge' && !c.pledge) {
    c.pledge=true;
    post(s,'I’m running for '+title+'. '+(c.role==='rep'?'I’ll keep you updated on venue changes and take your questions to lecturers.':'I’ll organise shared notes and remind everyone about deadlines.'));
    return success('Your classmates have read your pledge.');
  }
  if (op === 'poll' && c.pledge && !c.poll) {
    c.poll=true;
    post(s,'What needs fixing first in our class? Let me know before the vote.');
    return success('Your classmates want clearer deadlines and lecture updates.');
  }
  if (op !== 'vote' || !c.pledge || support(s,c)+4<51) return locked();
  c.votes = support(s,c) + Math.floor(rng()*9)-4;
  c.won = c.votes >= 51;
  const result = `${title} · ${c.votes}–${100-c.votes}. ${c.won?'You won! Your duties are in Class Group.':'The incumbent stays. Try again next semester.'}`;
  if (c.won) addClout(s,5);
  return {msg:result,kind:c.won?'good':'warn'};
}

export function speechAction(s) {
  const c = classTerm(s);
  if (!enrolled(s) || !local(s) || !c?.pledge || c.speech || c.votes != null) return null;
  return {
    label:'🎤 Give your '+titles[c.role]+' campaign speech', mins:10, seconds:12,
    cond: st => local(st) && classTerm(st) === c && !c.speech && c.votes == null && enrolled(st),
    condMsg: () => 'Your faculty campaign is no longer open.',
    run: st => {
      if (!local(st) || classTerm(st)!==c || c.speech || c.votes != null) return locked();
      c.speech=true;
      return success('Classmates heard your speech! Open Class Group to hold the vote.');
    }
  };
}

export function electionPanel(s,esc) {
  if (!enrolled(s)) return '';
  const c = classTerm(s), team = classTeam(s), end = semOf(s.day)*SEM_DAYS;
  const button = (op,label) => `<button data-office="${s.day}:${op}">${label}</button>`;
  let body;
  if (!c) {
    body = '<p>Stand for one post this semester. You need 51 of 100 simulated votes.</p>' +
      `<p>💰 The job pays for each day you post an update: ${naira(PAY.rep[0])} for Course Rep, ${naira(PAY.assistant[0])} for Assistant. Every ${BONUS_EVERY}th update adds a bonus of ${naira(PAY.rep[1])} or ${naira(PAY.assistant[1])}.</p>` +
      button('rep','Run for Course Rep') + button('assistant','Run for Assistant Course Rep');
  } else if (c.votes == null) {
    const estimate = support(s,c);
    body = `<strong>Running for ${titles[c.role]}</strong>
      <p>Projected votes · ${estimate-4}–${estimate+4} of 100. You need 51.</p>
      <progress aria-label="Estimated support" max="100" value="${estimate}"></progress>
      ${!c.pledge ? button('pledge','Post your campaign pledge') :
        (c.poll ? '<p>✓ Class survey complete</p>' : button('poll','Ask about class concerns')) +
        (c.speech ? '<p>✓ Faculty speech complete</p>' : `<p>🎤 At your faculty, tap Actions and give your campaign speech for 20 more votes.</p><button data-class="${esc(s.faculty)}">Go to my faculty →</button>`) +
        (estimate+4<51 ? '<p>Build more support to reach 51 votes.</p>' : '<details><summary>Hold the vote</summary><p>One ballot per semester. A tie favours the incumbent.</p>'+button('vote','Confirm final vote')+'</details>')}`;
  } else {
    body = `<strong>${titles[c.role]} · ${c.votes}–${100-c.votes}</strong>` +
      (!c.won ? '<p>The incumbent won. Nominations reopen on Day '+(end+1)+'.</p>' :
        `<p>You won! · ${c.count||0} duties completed${c.paid ? ` · ${naira(c.paid)} earned` : ''}</p><p>💰 Bonus of ${naira(PAY[c.role][1])} in ${BONUS_EVERY - (c.count||0) % BONUS_EVERY} more update${(c.count||0) % BONUS_EVERY === BONUS_EVERY - 1 ? '' : 's'}</p>` +
        (c.served === s.day ? '<p>✓ Posted today. Check back tomorrow.</p>' :
          `<p>One class update today · ${naira(PAY[c.role][0])}, +4 social and +2 clout</p>` +
          duties(s,c.role).map(([id,label,text])=>`<details><summary>${label}</summary><p>${esc(text)}</p>${button(id,'Post to Class Group')}</details>`).join('')));
  }
  return `<section class="home-life class-office"><header>CLASS LEADERSHIP · THROUGH DAY ${end}
    <h2>${esc(s.dept)}</h2>Course Rep · ${esc(team.rep)}<br>Assistant Course Rep · ${esc(team.assistant)}</header>
    <article>${body}</article></section>`;
}
