import test from 'node:test';
import assert from 'node:assert/strict';
import { FACULTIES } from '../src/campus.js';
import { newState, dynamicActions, perform, actionStatus } from '../src/game.js';
import { chatFor, classTeam, classTerm, GRADUATION_DAY } from '../src/academics.js';
import { classChoice, speechAction, titles } from '../src/class-office.js';
import { campusApp, campusClick } from '../src/phone-campus.js';
import { contacts } from '../src/phone-social.js';
import { lifeApp } from '../src/phone-life.js';

const choose = (s,id,roll=0) => classChoice(s,s.day+':'+id,()=>roll);
function addFriends(s) {
  s.rel = {Tola:{pts:40},Kemi:{pts:60},Ali:{pts:30}};
}
const screen = s => campusApp('whatsapp',s,t=>t);
function campaign(s,id) {
  assert.equal(choose(s,id).kind,'good');
  choose(s,'pledge'); choose(s,'poll');
  s.here = s.faculty;
  const speech = dynamicActions(s,'faculty').find(a=>a.label.includes('campaign speech'));
  assert.ok(speech);
  perform(s,speech,()=>{},{clock:false});
  assert.ok(!actionStatus(s,speech).ok);
  assert.ok(!speechAction(s));
}
test('both offices across every department, separate from SUG, survive a reload',()=>{
  for(const [faculty,f] of Object.entries(FACULTIES)) for(const [dept,deptCode] of f.depts) {
    for(const role of ['assistant','rep']) {
      const s = newState('Daisy',{faculty,dept,deptCode});
      campaign(s,role);
      assert.equal(choose(s,'vote').kind,'good');
      const copy=JSON.parse(JSON.stringify(s));
      assert.equal(classTeam(copy)[role],'Daisy');
      assert.equal(classTeam(copy).role,role);
      assert.notEqual(classTeam(copy).contact,'Daisy');
      assert.ok(screen(copy).includes(titles[role]));
      assert.equal(copy.sug,undefined);
      assert.equal(copy.money,5000);
      assert.equal(choose(copy,'vote').kind,'warn');
    }
  }
});
test('course rep shares one notice daily and the assistant handles automatic messages',()=>{
  const s=newState('Ada');
  s.day=4;campaign(s,'rep');choose(s,'vote');
  const team=classTeam(s);
  assert.equal(contacts(s).find(c=>c.rep).name,team.assistant);
  assert.match(lifeApp('me',s,x=>x),/Class office.*Course Rep/);
  assert.ok(chatFor(s).some(m=>m.rep && m.office===titles.assistant && m.from===team.assistant));
  assert.equal(campusClick({dataset:{office:'4:schedule'}},s).kind,'good');
  assert.equal(s.chat.at(-1).office,titles.rep);
  const before=JSON.stringify(s);
  assert.equal(choose(s,'feedback').kind,'warn');
  assert.equal(JSON.stringify(s),before);
  s.day++;
  assert.equal(choose(s,'feedback').kind,'good');
  assert.equal(s.classElection.count,2);
});
test('assistant can remind the class about an actual assignment but cannot post as rep',()=>{
  const s=newState('<Daisy>');s.day=4;
  campaign(s,'assistant');choose(s,'vote');
  assert.equal(choose(s,'schedule').kind,'warn');
  assert.equal(choose(s,'deadline').kind,'good');
  assert.match(s.chat.at(-1).text,/Day 9/);
  assert.equal(s.chat.at(-1).office,titles.assistant);
  assert.doesNotMatch(screen(s),/<Daisy>/);
  assert.equal(contacts(s).find(c=>c.rep).name,classTeam(s).rep);
});
test('rejected, stale or duplicate campaign actions cannot stack support or restart a ballot',()=>{
  const s=newState('Tomi');
  choose(s,'rep');
  assert.equal(choose(s,'assistant').kind,'warn');
  assert.equal(choose(s,'vote').kind,'warn');
  choose(s,'pledge');
  assert.equal(choose(s,'pledge').kind,'warn');
  s.here='law';assert.equal(speechAction(s),null);
  assert.equal(choose(s,'vote').kind,'warn');
  assert.equal(classTerm(s).votes,undefined);
  choose(s,'poll');
  addFriends(s);
  assert.equal(choose(s,'vote').kind,'warn');
  assert.equal(classTerm(s).votes,47);
  assert.equal(choose(s,'assistant').kind,'warn');
  s.day=29;
  assert.equal(classChoice(s,'1:rep').kind,'warn');
  assert.equal(choose(s,'assistant').kind,'good');
});
test('won term expires on semester change or graduation even during offline catch-up',()=>{
  const s=newState('Nneka');
  campaign(s,'rep');choose(s,'vote');
  s.day=28;assert.ok(classTerm(s).won);
  s.day=29;assert.equal(classTerm(s),null);
  assert.equal(choose(s,'schedule').kind,'warn');
  s.day=GRADUATION_DAY;
  assert.equal(choose(s,'assistant').kind,'warn');
  assert.doesNotMatch(screen(s),/Run for/);
});
