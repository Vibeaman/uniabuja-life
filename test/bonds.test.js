import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newState,perform,actionStatus} from '../src/game.js';
import {addRel,daysToBirthday,askOut,canAsk,socialActions,socialDay,dateAction} from '../src/social.js';
import {partyAction} from '../src/campus-life3.js';
import {bondAction,relationshipStatus} from '../src/bonds.js';
import {lifeClick,lifeApp} from '../src/phone-life.js';

function fresh() {
  const s = newState('Daisy');
  s.money=20000;
  addRel(s,'Ada',95,'Student');
  addRel(s,'Tolu',65,'Roommate');
  return s;
}
const act=(s,op,n='Ada',roll=0)=>bondAction(s,s.day+':'+op+':'+n,()=>roll);
const html=s=>lifeApp('friends',s,x=>x);
test('a crush stays private and an admirer note does not create a partner',()=>{
  const s=fresh();
  act(s,'crush');
  for(let i=0;i<7 && act(s,'note').kind!=='good';i++) s.day++;
  assert.equal(s.rel.Ada.noteDay,s.day);
  assert.equal(s.crush,'Ada');
  assert.ok(!s.partner);
  assert.equal(act(s,'note').kind,'warn');
  assert.match(html(s),/It was me/);
  assert.equal(relationshipStatus(s),'Single');
});
test('rejections, breakups and second chances use the same rules on campus and phone',()=>{
  const s=fresh();
  const ask=socialActions(s,{name:'Ada',title:'Student'}).find(a=>a.label.includes('Ask'));
  act(s,'ask','Ada',1);
  assert.equal(actionStatus(s,ask).ok,false);
  assert.equal(askOut(s,'Ada',()=>0).kind,'warn');
  s.day++;
  perform(s,{...ask,run:st=>askOut(st,'Ada',()=>0)},()=>{},{clock:false});
  assert.equal(s.partner,'Ada');
  assert.equal(act(s,'ask','Tolu').kind,'warn');
  assert.match(html(s),/Confirm breakup/);
  act(s,'end');
  assert.ok(!canAsk(s,'Ada'));
  s.day++;
  assert.match(html(s),/Ask to get back together/);
  act(s,'ask');
  assert.equal(s.partner,'Ada');
});
test('one paid gift per person per day, no stale payments or overdrafts',()=>{
  const s=fresh();
  const send=()=>lifeClick({dataset:{life:'bond:1:puff:Ada'}},s);
  s.money=499; assert.ok(!send().cost);
  s.money=500; assert.equal(send().cost,500);
  s.money=500; assert.ok(!send().cost);
  s.day++; assert.ok(!send().cost);
  assert.equal(s.money,500);
  assert.equal(s.rel.Ada.pts,99);
});
test('jealousy, argument and repair affect dates, with no repeat penalties',()=>{
  const s=fresh();
  act(s,'ask');
  act(s,'flowers','Tolu');
  const date=dateAction(s,'SUG');
  assert.equal(actionStatus(s,date).ok,false);
  act(s,'argue'); act(s,'argue');
  assert.equal(s.rel.Ada.pts,99);
  act(s,'sorry'); act(s,'sorry');
  assert.ok(actionStatus(s,date).ok);
  s.day+=3; socialDay(s,()=>{});
  assert.equal(s.rel.Ada.conflict,'distance');
  act(s,'listen');
  assert.equal(relationshipStatus(s),'Dating Ada');
});
test('surprise party uses the room, correct birthday, payment and time window',()=>{
  const s=fresh();
  assert.equal(act(s,'party').kind,'warn');
  s.day+=daysToBirthday('Ada',s.day);
  act(s,'wish');act(s,'wish');
  assert.equal(s.rel.Ada.pts,100);
  assert.equal(act(s,'party').kind,'good');
  assert.equal(act(s,'party').kind,'warn');
  assert.equal(s.money,10000); assert.equal(s.tx.length,1);
  assert.equal(partyAction(s),null);
  s.minutes=1080; s.here=s.residence;
  const a=partyAction(s);
  assert.match(a.label,/Surprise Ada/);
  perform(s,a,()=>{},{clock:false});
  assert.equal(s.party.done,true);
  assert.equal(actionStatus(s,a).ok,false);
  assert.equal(partyAction(s),null);
});
test('NPC romance does not answer for players or staff, and display names are escaped',()=>{
  const s=fresh(); s.rel.Ada.playerId='42';
  addRel(s,'<staff>',90,'Lecturer');
  assert.equal(act(s,'ask').kind,'warn');
  assert.equal(act(s,'ask','<staff>').kind,'warn');
  assert.doesNotMatch(html(s),/<staff>|:Ada"/);
  assert.match(html(s),/&lt;staff&gt;/);
});
