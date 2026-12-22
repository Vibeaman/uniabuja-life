import test from 'node:test';
import assert from 'node:assert/strict';
import { syncPerks, rewards } from '../src/perks.js';
import { newState, ACTIONS, advance, actionCost, actionStatus, perform } from '../src/game.js';
import { actionDuration, actionSecs } from '../src/realtime.js';
import { addRel } from '../src/social.js';
import { addSkill } from '../src/career.js';
import { businessPayout } from '../src/economy.js';
import { addClout } from '../src/festivals.js';
import { syncBook } from '../src/home-life.js';

test('old saves earn verified perks once and keep them through later losses', () => {
  const s = { day: 5, grades: [{grade:'A'}], rel: {a:{pts:30},b:{pts:32},c:{pts:70}},
    clout: 40, skills: {tech:100}, biz: {pos:{total:10000}}, memoryBook: {earned:25000} };
  assert.equal(syncPerks(s).length,6);
  const copy = JSON.parse(JSON.stringify(s));
  copy.rel = {}; copy.clout = 0; copy.biz = {};
  assert.deepEqual(syncPerks(copy),[]);
  assert.match(rewards(copy), /6 \/ 7/);
  assert.equal(copy.traits,undefined);
});

test('pending pay and early stop refunds cannot unlock Street Smart', () => {
  const s = newState('Ada');
  s.tx = [{id:1,cat:'hustle',amt:26000}];
  s.task = {delta:{money:26000}};
  syncBook(s); syncPerks(s);
  assert.ok(!s.perks?.market);
  s.task = null;
  s.tx.unshift({id:2,cat:'hustle',amt:-13000});
  syncBook(s); syncPerks(s);
  assert.ok(!s.perks?.market);
});

test('market quote, affordability and debit agree even with street trait', () => {
  const s = {...newState('Ada'), perks:{market:1}, traits:['street'], minutes:720, money:2754};
  const a = ACTIONS.market[0];
  assert.equal(actionCost(s,a),2754);
  assert.equal(actionStatus(s,a).ok,true);
  perform(s,a,()=>{}, {clock:false});
  assert.equal(s.money,0);
  assert.equal(a.cost,3600);
  assert.equal(actionCost(s,{cost:100,haggle:true}),85);
});

test('study preview matches timer and leaves lectures alone', () => {
  const s = {perks:{book:1}};
  assert.equal(actionSecs(ACTIONS.library[0],s),540);
  assert.equal(actionDuration(ACTIONS.library[0],s),'9 min');
  assert.equal(actionSecs({lecture:true,mins:120},s),720);
});

test('morning check-ins count once per live day, energy once per dawn', () => {
  const s = newState('Ada');
  syncPerks(s);
  assert.ok(!s.earlyDays);
  for (s.day=1;s.day<=3;s.day++) { syncPerks(s,true); syncPerks(s,true); }
  assert.equal(s.perks.morning,3);
  s.minutes=359; s.energy=50;
  advance(s,1,{sleeping:true}); advance(s,1,{sleeping:true});
  assert.equal(s.energy,60);
});

test('positive gains stack with traits, losses stay unchanged', () => {
  const s = {...newState('Ada'),traits:['butterfly'],perks:{friends:1,skill:1,fame:1,profit:1},biz:{pos:{total:0}}};
  addRel(s,'Tolu',10); addRel(s,'Tolu',-2);
  assert.equal(s.rel.Tolu.pts,13);
  addSkill(s,'tech',10); assert.equal(s.skills.tech,12);
  assert.equal(s.clout,3); // friendship milestone
  addClout(s,3); addClout(s,-1); assert.equal(s.clout,6);
  assert.equal(businessPayout(s,{},()=>0.5).total,2640);
});
