import test from 'node:test';
import assert from 'node:assert/strict';
import { leaseQuote, moveHouse, homeAction, listings } from '../src/lettings.js';
import { OFF_CAMPUS, HOMES, upkeepDay, sessionRent } from '../src/upkeep.js';
import { ensureRoom, decorateRoom, roomForView, ROOM_LAYOUTS, FURNITURE } from '../src/rooms.js';
import { entryPoint, buildNav, planFor } from '../src/interior-plans.js';
import { CARS, buyCar, garage, netWorth, rideQuote } from '../src/economy.js';
import { ACTIONS, newState } from '../src/game.js';

test('switch towns, upgrade in place, retain gear, furniture and correct renewals', () => {
  const s = newState('Mo',{residence:'iddo'});
  s.money = 200000; s.gear = {fridge:true};
  decorateRoom(s,'furniture','ochresofa',true);
  upkeepDay(s,()=>{},'regular');
  assert.match(leaseQuote(s,'iddo','flat').reason,/OPay/);
  s.nepaBill.paid = true;
  const start = s.money;
  for (const [area,type,cost] of [['iddo','studio',31000],['giri','flat',47500]]) {
    assert.equal(leaseQuote(s,area,type).cost,cost);
    assert.ok(moveHouse(s,area,type,cost));
    assert.ok(!moveHouse(s,area,type,cost));
    assert.equal(ensureRoom(s).equipped.lounge,'ochresofa');
    assert.ok(s.gear.fridge);
  }
  assert.equal(s.money,start-78500);
  s.day = 57; upkeepDay(s,()=>{},'scholar');
  assert.equal(s.rent.amount,115000);
  assert.equal(s.nepaBill.amount,3500);
});
test('no stale, unknown or unaffordable lease can spend money',()=>{
  const s = newState('Mo');
  const q = leaseQuote(s,'giri','yard');
  const before = JSON.stringify(s);
  assert.equal(moveHouse(s,'giri','yard',q.cost),false);
  assert.equal(moveHouse(s,'giri','no',0),false);
  assert.equal(JSON.stringify(s),before);
  s.money = 100000; s.day++;
  assert.equal(moveHouse(s,'giri','yard',q.cost),false);
  assert.match(listings(s,'iddo','flat'),/Movers/);
  assert.equal(sessionRent('iddo','yard'),40000);
});
test('the neighbour queue only affects shared toilets at peak hours',()=>{
  const s = {residence:'giri',here:'giri',minutes:420};
  const wc = ACTIONS['area-giri'].find(a=>a.label.includes('toilet at your lodge'));
  assert.equal(homeAction(s,wc).seconds,20);
  assert.equal(homeAction({...s,minutes:600},wc).seconds,8);
  assert.equal(homeAction({...s,homeType:'studio'},wc).seconds,8);
  assert.equal(wc.seconds,8);
});
test('all town layouts with gear have working paths to the bed, bathroom, kitchen and street',()=>{
  for (const area of OFF_CAMPUS) for (const h of HOMES) for (const layout of ROOM_LAYOUTS) {
    const s = { residence:area,homeType:h.id,gear:{fridge:true,hotplate:true,gas:true,solarfan:true},money:1e6 };
    for (const item of FURNITURE) decorateRoom(s,'furniture',item.id,true);
    decorateRoom(s,'layout',layout.id,true);
    const plan = planFor('lodge',{area,room:roomForView(s,true)}), floor=plan.floors[0], nav=buildNav(plan,0);
    const start = entryPoint(plan);
    assert.ok(nav.walkable(start));
    assert.ok(floor.items.some(i=>i[0]==='fridge' && i[5]==='own'));
    assert.ok(!floor.items.some(i=>i[0]==='bunk' && i[5]==='own'));
    for (const id of ['bath','bed','cook','read','keke']) {
      const [x,z] = floor.stations.find(st=>st.id===id).at;
      assert.ok(nav.path(start,{x,z}),[area,h.id,layout.id,id].join(' '));
    }
    assert.equal(floor.rooms.some(r=>r.name==='Your sitting room'),h.id==='flat');
  }
});
test('keep the family car, switch without paying twice and quote active fuel',()=>{
  const s={car:'camry',day:1,money:500000,minutes:720};
  assert.ok(buyCar(s,'micra').ok);
  assert.equal(netWorth(s),374000);
  assert.equal(rideQuote(s,'car',{offCampus:true,mins:20}).fare,250);
  assert.equal(buyCar(s,'camry').cost,0);
  assert.equal(garage(s).length,2);
  assert.equal(s.money,80000);
  assert.equal(buyCar(s,'rx').ok,false);
  assert.equal(buyCar({money:1e7},'camry').ok,false);
  assert.equal(CARS.length,5);
});
