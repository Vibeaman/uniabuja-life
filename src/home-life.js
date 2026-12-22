import { rewards } from './perks.js';
import { mood, fmtMoney, fmtTime } from './game.js';
import { FRIEND_PTS } from './social.js';
import { backgroundOf, bizById } from './economy.js';
import { callHome, SOS_AMOUNT, SOS_DAYS, BROKE } from './rescue.js';

const homes = {
  regular: [['Mum', 'Have you eaten? I kept some garri for you.'], ['Dad', 'How are lectures going? Tell me about your course.']],
  bigman: [['Mummy', 'Sunday lunch in Maitama felt quiet without you.'], ['Daddy', 'How is the car? Remember to check the oil.']],
  scholar: [['Aunty', 'Our scholar! How are you coping with the pressure?']],
  hustler: [['Uncle in Lagos', 'Lagos traffic held me up, but I always have time for you.']]
};
const news = [
  ['Your cousin got admission! She wants tips for her first week.', 'Offer to help', 'She’s already writing down your advice.'],
  ['The roof leaked last night. Everyone is safe, but the sitting room is soaked.', 'Check on everyone', 'We’ve got buckets out. Thanks for checking in.'],
  ['Grandma just sent a voice note singing your favourite song.', 'Sing it back', 'She’s played your reply three times!'],
  ['Your brother lost his first match as captain. He’s taking it hard.', 'Encourage him', 'He says he’ll try again tomorrow.'],
  ['The family group is planning a surprise birthday party.', 'Help plan it', 'You’re in charge of the playlist!'],
  ['Your cousin’s first customer just paid for a dress she made.', 'Celebrate with her', 'She wants to make your next outfit.'],
  ['The dog escaped again. A neighbour brought him home.', 'Ask how he is', 'He’s fine. He’s asleep under the table.']
];
const reasons = { food: 'Buy food first, please.', fees: 'Put this towards your fees. Check the balance on your portal.', upkeep: 'Make it last, my dear.' };
const clamp = n => Math.min(100, Math.max(0, n));
const bond = (f, i) => f.bonds?.[i] ?? 50;
const story = s => news[(s.day + backgroundOf(s).id.length) % news.length];

// The day in each command prevents a tap on yesterday's story answering today's.
export function familyAction(s, command) {
  const [day, action, key] = command.split(':');
  if (+day !== s.day) return false;
  const contacts = homes[backgroundOf(s).id], f = s.family ?? {};
  let reply;
  if (action === 'call' && /^[01]$/.test(key) && contacts[key]) {
    if (f.called?.[key] === s.day) return false;
    const [name, greeting] = contacts[key], score = bond(f, key);
    (f.called ??= {})[key] = s.day;
    (f.bonds ??= {})[key] = clamp(score + 5);
    s.social = clamp(s.social + (score >= 65 ? 8 : 5));
    reply = name + ' · ' + (score < 45 ? 'I thought you’d forgotten us. ' : score >= 65 ? 'My favourite caller! ' : '') + greeting;
  } else if (action === 'news' && ['kind', 'cold'].includes(key) && f.answered !== s.day) {
    const warm = key === 'kind';
    f.answered = s.day;
    f.response = key;
    f.bonds = contacts.map((_, i) => clamp(bond(f, i) + (warm ? 4 : -5)));
    reply = warm ? story(s)[2] : 'Okay. We’ll leave you to it.';
  } else if (action === 'request' && Object.hasOwn(reasons, key)) {
    const r = callHome(s);
    reply = contacts[0][0] + ' · ' + (r.ok ? fmtMoney(r.amt) + ' sent to OPay. ' + reasons[key] : r.msg);
  } else return false;
  f.last = { day: s.day, reply };
  s.family = f;
  return true;
}

export function familyApp(s, esc) {
  const bg = backgroundOf(s), f = s.family ?? {}, [headline, positive] = story(s);
  const button = (cmd, label, disabled = false) =>
    `<button data-family="${s.day}:${cmd}" ${disabled ? 'disabled' : ''}>${label}</button>`;
  const next = s.sosDay && s.sosDay + SOS_DAYS;
  return `<section class="home-life">
    <header>DAY ${s.day} · ${bg.name}<h2>Home line</h2>
    <div role="status">${f.last ? 'Day ' + esc(f.last.day) + ' · ' + esc(f.last.reply) : 'Call home to lift your social need and grow closer.'}</div></header>
    ${homes[bg.id].map(([name], i) => {
      const called = f.called?.[i] === s.day, score = bond(f, i);
      return `<article class="home-contact"><div><strong>${name}</strong>Bond · ${score}%<progress max="100" value="${score}"></progress></div>
        ${button('call:' + i, called ? 'Called today' : '☎ Call ' + name, called)}</article>`;
    }).join('')}
    <article><strong>News from home</strong><p>${headline}</p>
      ${f.answered === s.day ? (f.response === 'kind' ? 'You reached out · Bond +4' : 'You brushed them off · Bond −5') :
        `<div class="home-row">${button('news:kind', positive)}${button('news:cold', 'Brush it off')}</div>`}</article>
    <article><strong>Ask for support · ${fmtMoney(SOS_AMOUNT[bg.id])}</strong>
      <p>Shared with OPay’s emergency transfer. Once every ${SOS_DAYS} days below ${fmtMoney(BROKE)}. Fee support goes to your wallet.</p>
      ${next > s.day ? 'Next request on Day ' + next : `<div class="home-row">${Object.keys(reasons).map(k => button('request:' + k, k[0].toUpperCase() + k.slice(1))).join('')}</div>`}
    </article><button data-app="memories">📖 Memory Book →</button></section>`;
}

const milestones = {
  campus: ['🎒', 'First day on campus', 'Start your campus story.'],
  friend: ['🤝', 'First friend', 'Get to know a classmate.'],
  love: ['❤️', 'First relationship', 'Start dating someone.'],
  test: ['📝', 'First failed test', 'Record your first F.'],
  income: ['💵', 'First ₦100,000 earned', 'Earn from jobs, gigs and businesses.'],
  business: ['🏪', 'Open for business', 'Start your own business.'],
  president: ['🗳️', 'SUG President', 'Win the presidential election.'],
  graduate: ['🎓', 'Graduation', 'Complete your degree.']
};

// Count work income once even as OPay rotates old transactions out of the save.
export function syncBook(s, recovering = false, actionPending = false) {
  const book = s.memoryBook ??= { entries: [], earned: 0, lastTx: 0 };
  const added = [];
  for (const tx of s.tx || []) {
    if (tx.id <= book.lastTx) break;
    if (tx.cat === 'hustle' || (recovering && tx.amt < 0 && tx.label?.endsWith('(stopped early)'))) book.earned += tx.amt;
  }
  book.lastTx = s.tx?.[0]?.id ?? book.lastTx;
  book.earned = Math.max(0, book.earned);
  const seen = new Set(book.entries.map(e => e.id));
  function record(id, detail, day) {
    if (seen.has(id)) return;
    const feeling = recovering ? null : mood(s);
    book.entries.push({ id, detail, day: day ?? (recovering ? null : s.day),
      time: recovering ? null : fmtTime(s.minutes), feeling: feeling && feeling.emoji + ' ' + feeling.label });
    added.push(milestones[id][1]);
  }
  record('campus', 'A new chapter at UniAbuja.');
  if (!seen.has('friend')) {
    const friend = Object.keys(s.rel || {}).find(name => s.rel[name].pts >= FRIEND_PTS);
    if (friend) record('friend', recovering ? 'You made a friend on campus.' : 'You and ' + friend + ' became friends.');
  }
  if (s.partner) record('love', recovering ? 'You found love on campus.' : 'You started dating ' + s.partner + '.');
  if (!seen.has('test')) {
    const fail = s.grades?.find(g => g.grade === 'F');
    if (fail) record('test', 'Score: ' + fail.score + '%. There’s still room for a comeback.', fail.day);
  }
  if (!actionPending && book.earned >= 100000 && !(s.task?.delta?.money > 0)) record('income', 'Your work paid off. Six figures earned!');
  if (s.biz && !seen.has('business')) {
    const first = Object.keys(s.biz).filter(bizById).sort((a,b) => s.biz[a].since - s.biz[b].since)[0];
    if (first) record('business', 'You opened ' + bizById(first).name + '.', s.biz[first].since);
  }
  const win = s.sug?.history?.find(h => h.won && h.office === 'president');
  if (win || s.sug?.wasPresident) record('president', 'Campus voted you into office.', win?.day);
  if (s.graduated) record('graduate', 'You earned your degree!', s.graduated);
  return added;
}

export function memoryApp(s, esc) {
  const { entries, earned } = s.memoryBook;
  const pending = Object.keys(milestones).filter(id => !entries.some(e => e.id === id));
  return `<section class="home-life book"><header>UNIABUJA · ${entries.length} / ${Object.keys(milestones).length} MEMORIES
    <h2>${esc(s.name)}’s story</h2>Work income tracked · ${fmtMoney(earned)}</header>
    ${rewards(s)}
    ${[...entries].reverse().map(e => {
      const [icon, title] = milestones[e.id];
      return `<article><small>${e.day ? 'Day ' + esc(e.day) + ' · ' : ''}${e.time ? esc(e.time) : 'Recovered from save'}</small>
        <strong>${icon} ${title}</strong><p>${esc(e.detail)}</p>${esc(e.feeling || 'Mood unrecorded')}</article>`;
    }).join('')}
    ${pending.length ? '<article><strong>Pages still to write</strong>' + pending.map(id => '<p>' + milestones[id][0] + ' ' + milestones[id][2] + '</p>').join('') + '</article>' : ''}
    <button data-app="family">☎ Call home →</button></section>`;
}
