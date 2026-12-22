// Local characters only. The roster and calendar come from the current save.
import { daysToBirthday, admirer, addRel, relList, askOut, breakUp, canDate, canAsk, FRIEND_PTS, CLOSE_PTS } from './social.js';
import { PARTIES, planParty } from './campus-life3.js';
const gifts = [
  ['puff','🍩 Puff-puff',500,4],
  ['notebook','📓 Personalised notebook',1500,8],
  ['flowers','💐 Flowers',3000,12]
];
const birthday = PARTIES.find(p => p.id === 'birthday');
const price = n => '₦' + n.toLocaleString('en-NG');
const ok = msg => ({kind:'good',msg});
const warn = msg => ({kind:'warn',msg});
const stale = () => warn('That choice has changed. Check Friends again.');

export function bondAction(s, command, rng = Math.random) {
  const [day,op,name] = command.split(/:([^:]+):(.*)/s);
  if (+day !== s.day || !s.rel || !Object.hasOwn(s.rel,name)) return stale();
  const r = s.rel[name];
  if (r.playerId) return stale();
  const partner = name === s.partner;
  if (op === 'note' && admirer(s,name,r)) {
    r.noteDay = s.day;
    return ok(name + ' wrote the note. You can keep things friendly or ask them out when you’re close.');
  }
  if (op === 'crush' && !s.partner && canDate(r) && r.pts >= 10) {
    s.crush = s.crush === name ? null : name;
    return ok(s.crush ? 'Only you can see your crush on ' + name + '.' : 'Crush cleared.');
  }
  if (op === 'ask') return askOut(s,name,rng);
  if (op === 'end' && partner) return warn(breakUp(s).msg);
  if (partner && r.conflict) {
    if (op === 'listen' || op === 'sorry') {
      const points = r.argued === s.day ? 0 : 2;
      delete r.conflict;
      addRel(s,name,points);
      return ok(name + ' accepted your apology. You can go on dates again.');
    }
    if (op === 'argue' && r.argued !== s.day) {
      r.argued = s.day;
      addRel(s,name,-6);
      return warn('The argument hurt both of you. Come back when you’re ready to apologise.');
    }
  }
  const today = daysToBirthday(name,s.day) === 0;
  if (op === 'wish' && today && r.wished !== s.day) {
    r.wished = s.day;
    addRel(s,name,5);
    return ok(name + ' saved your birthday message. “You remembered!”');
  }
  if (op === 'party' && today && (partner || r.pts >= FRIEND_PTS) && s.minutes < 1380 && r.partyDay !== s.day) {
    const others = relList(s).filter(p => !p.playerId && p.name !== name && p.pts >= FRIEND_PTS);
    const res = planParty(s,'birthday',[name,...others.map(p=>p.name)]);
    if (res.kind !== 'good') return res;
    s.party.surprise = name;
    r.partyDay = s.day;
    return ok('Surprise booked for ' + name + '! Start it in your room from 5 pm today.');
  }
  const gift = gifts.find(g=>g[0] === op);
  if (!gift || r.giftDay === s.day || r.pts < 10 && !partner) return stale();
  const [,label,cost,points] = gift;
  if (s.money < cost) return warn('You need ' + price(cost) + ' for this gift.');
  s.money -= cost;
  r.giftDay = s.day;
  addRel(s,name,points);
  // Only a romantic gesture for another peer can trigger jealousy.
  const other = s.partner && s.rel[s.partner];
  const jealous = op === 'flowers' && !partner && other && !other.playerId && canDate(r) && !other.conflict && other.flowerDay !== s.day;
  if (jealous) {
    other.conflict = 'flowers';
    other.flowerDay = s.day;
  }
  // The standard phone payment handler writes one ledger entry.
  return { ...ok(label + ' delivered to ' + name + '.' + (jealous ? ' ' + s.partner + ' wants to talk.' : '')), cost, label:'Gift for ' + name };
}

export function relationshipStatus(s) {
  if (!s.partner) return 'Single';
  return (s.rel?.[s.partner]?.conflict ? 'Talking things through with ' : 'Dating ') + s.partner;
}

export function friendsApp(s,esc) {
  const priority = r => r.name === s.partner ? 3 : !daysToBirthday(r.name,s.day) ? 2 : r.name === s.crush || r.noteDay === s.day ? 1 : 0;
  const list = relList(s).filter(r=>!r.playerId).sort((a,b)=>priority(b)-priority(a));
  const button = (name,op,label,disabled=false) => `<button data-life="bond:${s.day}:${op}:${esc(name)}" ${disabled?'disabled':''}>${label}</button>`;
  const notes = list.filter(r=>admirer(s,r.name,r));
  const cards = list.map(r=>{
    const n = r.name, partner = s.partner === n, days = daysToBirthday(n,s.day);
    const btn = (op,label,disabled) => button(n,op,label,disabled);
    const romance = !s.partner && canDate(r) && r.pts >= 10;
    return `<article class="bond">
      <strong>${partner?'❤️ ':s.crush===n?'💗 ':''}${esc(n)}</strong>
      <small>${esc(r.stage)} · ${r.pts} pts${r.title?' · '+esc(r.title):''}</small>
      ${partner && r.conflict ? `<p>${r.conflict === 'flowers' ? '“I felt jealous when I heard about the flowers. Can we talk?”' : '“It’s been days since we spoke. Are we still okay?”'}</p>
        ${r.argued===s.day ? btn('sorry','Apologise for the argument') : btn('listen','Listen and apologise') + btn('argue','Argue instead · −6 pts')}` : ''}
      ${partner && !r.conflict ? '<p>Dates · cafeteria ₦2,500 or SUG movie night ₦1,500. Visit a venue and choose Date.</p>' : ''}
      ${r.noteDay===s.day ? '<p>💌 “It was me. I like you.”</p>' : ''}
      <p>🎂 ${days ? 'Birthday in '+days+' day'+(days===1?'':'s') : 'Birthday today!'}</p>
      ${!days && r.wished!==s.day ? btn('wish','Send birthday wishes') : ''}
      ${!days && (partner || r.pts>=FRIEND_PTS) && s.minutes<1380 && r.partyDay!==s.day ? btn('party','Book surprise party · '+price(birthday.cost),s.money<birthday.cost) : ''}
      ${r.partyDay===s.day && s.party?.surprise===n ? '<p>'+(s.party.done?'🎉 Surprise complete!':'Start the surprise at home from 5 pm today.')+'</p>' : ''}
      <button data-life="text:${esc(n)}" ${r.done?.text===s.day?'disabled':''}>${r.done?.text===s.day?'Text sent':'💬 Text'}</button>
      ${romance ? btn('crush',s.crush===n?'Clear private crush':'💗 Set private crush') +
        (r.pts<CLOSE_PTS ? '<small>Reach 60 points to ask them out.</small>' : btn('ask',canAsk(s,n)?(r.splitDay?'Ask to get back together':'Ask out'):'Give them until tomorrow',!canAsk(s,n))) : ''}
      ${r.giftDay===s.day ? '<p>Gift sent today ✓</p>' : r.pts>=10 || partner ? `<details><summary>🎁 Send a gift</summary>${gifts.map(([id,label,cost])=>btn(id,label+' · '+price(cost),s.money<cost)).join('')}${s.partner && !partner && canDate(r)?'<small>Flowers could make your partner jealous.</small>':''}</details>` : ''}
      ${partner ? `<details><summary>End relationship</summary><p>Breaking up costs 30 friendship points.</p>${btn('end','Confirm breakup')}</details>` : ''}
    </article>`;
  });
  return `<section class="home-life bonds"><header>CAMPUS LIFE · FRIENDS<h2>${esc(relationshipStatus(s))}</h2>
    ${s.crush && !s.partner ? '💗 Private crush · '+esc(s.crush) : 'Meet students around campus. Text them or spend time together to get closer.'}</header>
    ${notes.map(r=>`<article><strong>💌 Secret admirer</strong><p>“I keep saving you a seat in class.”</p>${button(r.name,'note','Reveal who wrote it')}</article>`).join('')}
    ${cards.join('') || '<article><strong>Start with a hello 👋</strong><p>Tap a student on campus or meet your roommate in Housing.</p><button data-app="house">Open Housing →</button></article>'}</section>`;
}
