// A practice day. Choices here never overwrite a student or advance the clock.
const plans = [
  ['friends','Meet people','Social butterfly','After class, head to the cafeteria. Check Chats and send a friend your first hello.'],
  ['ball','Play football','Pitch regular','After class, visit the Sports Complex. Look out for five-a-side in the afternoon.'],
  ['books','Ace my courses','Bookworm','After class, find the library on your map and put in a study session.']
];
const icon = name => `<img src="/icons/${name}.webp" width="34" height="34" alt="">`;
const scene = `<svg class="tour-sky" viewBox="0 0 320 99" aria-hidden="true">
  <rect width="320" height="99" fill="#ffdfa3"/><circle cx="246" cy="37" r="25" fill="#fff7ce"/>
  <path d="M0 68Q57 2 136 63T320 42V99H0" fill="#86b598"/>
  <path d="M0 68Q90 42 183 62T320 54V99H0" fill="#3b9378"/>
  <path d="M114 99L155 66H171L222 99" fill="#f4bc78"/>
  <path d="M79 74V25H241V74H218V44H102V74" fill="#fffcdd"/>
  <path d="M73 21H247V45H73Z" fill="#12544c"/>
  <text x="160" y="37" fill="#fff6d1" font-size="12" font-weight="900" letter-spacing="2" text-anchor="middle">UNIABUJA</text>
  <path d="M86 45V75M234 45V75M42 32V79M282 28V77" stroke="#633d30" stroke-width="6"/>
  <path d="M42 33Q19 9 10 36Q24 30 42 33Q20 34 28 56Q34 42 42 33Q60 35 63 51Q69 27 42 33Q49 17 67 21Q53 5 42 33M282 29Q255 5 248 31Q268 21 282 29Q258 30 262 49Q273 33 282 29Q300 37 304 49Q313 26 282 29Q288 11 309 19Q295 1 282 29" fill="#13604a"/>
  <path d="M0 78Q44 62 140 80L111 99H0M320 73Q280 64 189 78L225 99H320" fill="#156650"/>
  <path d="M160 80V86M161 91V99" stroke="#fff1c6" stroke-width="4"/>
</svg>`;
export function campusTour(username,finishLabel) {
  let step=0, plan=0, hint='';
  const choice=(action,art,text)=>`<button type="button" data-do="${action}">${icon(art)}${text}</button>`;
  function view() {
    const [, ,badge,tip]=plans[plan];
    const steps=[
      `${scene}<strong>Welcome, @${username}!</strong>
       <p>First day at UniAbuja! What are you most excited about?</p>
       <div class="tour-grid">${plans.map(([art,label],i)=>choice('plan'+i,art,label)).join('')}</div>`,
      `<strong>Where’s my lecture?</strong>
       <p>Your class group is buzzing. It’s 7:45 and nobody agrees on the venue. Which app do you check?</p>
       <div class="tour-grid">${choice('stories','camera','Stories')}${choice('schedule','timetable','Timetable')}${choice('food','plate','Food')}</div>`,
      `<strong>Beat the rush</strong>
       <div class="tour-ticket">${icon('timetable')}<div><b>8:00 AM · Practice class</b><br>Venue changed to TETFund</div></div>
       <p>Class has moved! Tap the right stop on this practice map.</p>
       <div class="tour-grid tour-route">${choice('faculty','books','Faculty')}${choice('cafe','rice','Café')}${choice('hall','classical','TETFund')}</div>`,
      `<div class="tour-prize">${icon('medal')}<b>${badge}</b><small>@${username}</small></div>
       <strong>You got a seat!</strong><p>On campus, tap the ground to walk. At your venue, go inside and choose Attend your lecture. Arrive early before all 100 seats fill up.</p>
       <div class="tour-ticket">${icon(plans[plan][0])}<div>${tip}</div></div>
       <button type="button" data-do="finish">${finishLabel} →</button>`
    ];
    return `<article class="campus-welcome campus-tour" aria-live="polite">
      <div class="tour-track"><span>${['FIRST DAY','PHONE CHECK','CAMPUS MAP','TOUR COMPLETE'][step]}</span><span>${step+1} / 4</span></div>
      <div class="tour-meter" aria-hidden="true">${steps.map((_,i)=>`<i class="${i<=step?'lit':''}"></i>`).join('')}</div>
      ${steps[step]}
      ${hint?`<p class="tour-hint">${hint}</p>`:''}
      <div class="tour-nav">${step?'<button type="button" class="quiet" data-do="back">← Back</button>':''}
      ${step<3?'<button type="button" class="quiet" data-do="finish">Skip tour</button>':''}</div>
    </article>`;
  }
  function choose(action) {
    hint='';
    if (action==='back' && step) step--;
    else if (!step && /^plan[012]$/.test(action)) { plan=Number(action.at(-1)); step++; }
    else if (step===1 && action==='schedule') step++;
    else if (step===2 && action==='hall') step++;
    else if (step===1 && action==='stories') hint='Plenty of gist, no venue. Try your timetable.';
    else if (step===1 && action==='food') hint='Breakfast can wait a minute. Which app lists your classes?';
    else if (step===2 && action==='faculty') hint='The room is empty! Check the new venue on your timetable.';
    else if (step===2 && action==='cafe') hint='That jollof smells good. Save it for after class and head to TETFund.';
    return view();
  }
  return {view,choose};
}
