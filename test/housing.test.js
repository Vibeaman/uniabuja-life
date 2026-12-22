import test from 'node:test';
import assert from 'node:assert/strict';
import { newState } from '../src/game.js';
import { housemate, housingAction, housingApp } from '../src/housing.js';
import { roommateEvent } from '../src/quests.js';
import { upkeepDay, payNepa, nepaCutOff } from '../src/upkeep.js';
import { addRel } from '../src/social.js';

test('same named roommate in the phone, save and night event', () => {
  const s = {...newState('Daisy'), gender:'female', minutes:1380};
  const mate = housemate(s);
  assert.deepEqual(housemate(JSON.parse(JSON.stringify(s))), mate);
  assert.equal(roommateEvent(s,()=>0).who,mate.name);
  assert.match(housingApp(s,String,s.residence),new RegExp(mate.name));
});

test('stale location, stale day and second choice never grant rewards', () => {
  const s = newState('Daisy');
  s.here = s.residence;
  assert.equal(housingAction(s,'1:water',null),undefined);
  assert.equal(housingAction(s,'1:water','library'),undefined);
  assert.equal(housingAction(s,'2:share',s.residence),undefined);
  assert.ok(housingAction(s,'1:water',s.residence));
  assert.equal(s.energy,79);
  const copy = JSON.parse(JSON.stringify(s));
  assert.equal(housingAction(copy,'1:queue',s.residence),undefined);
  assert.deepEqual(copy,s);
});

test('all five days offer a free option and respect food and rent locks', () => {
  const s = {...newState('Daisy'),residence:'giri',pantry:0,day:9,rent:{due:1,paid:false}};
  assert.equal(housingAction(s,'9:quiet','giri'),undefined);
  s.rent.paid = true; s.day = 10;
  for (const id of ['queue','label','sort','quiet','judge']) {
    s.day++;
    if (s.day===12) assert.equal(housingAction(s,'12:share','giri'),undefined);
    assert.ok(housingAction(s,s.day+':'+id,'giri'));
  }
  assert.equal(s.pantry,0);
});

test('one contribution per electricity bill, with no free cash or early reconnection', () => {
  const s = newState('Daisy',{residence:'giri'});
  upkeepDay(s,()=>{},'scholar');
  s.day = 9;
  const split = () => housingAction(s,'9:split:1');
  assert.equal(split(),undefined);
  addRel(s,housemate(s).name,10);
  assert.ok(split());
  assert.equal(s.money,5000);
  assert.ok(nepaCutOff(s));
  assert.equal(split(),undefined);
  assert.equal(s.nepaBill.amount,1750);
  assert.equal(payNepa(s).cost,1750);
  assert.equal(s.money,3250);
  assert.equal(s.tx[0].amt,-1750);
  assert.ok(!nepaCutOff(s));
  s.day = 29;
  upkeepDay(s,()=>{},'scholar');
  assert.equal(housingAction(s,'29:split:1'),undefined);
  assert.equal(s.nepaBill.amount,3500);
  assert.ok(housingAction(s,'29:split:2'));
});
