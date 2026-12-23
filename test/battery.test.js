import test from 'node:test';
import assert from 'node:assert/strict';
import { newState, ACTIONS, actionStatus, perform } from '../src/game.js';
import { ensureBattery, tickBattery, offlineBattery, phoneDead, batteryWarning, usePowerBank, askPowerBank, powerActions, deadPhone, askedToday, askChance } from '../src/battery.js';
import { markDone } from '../src/talk.js';
import { relOf } from '../src/social.js';
const fresh = (o = {}) => { const s = newState('Ada', { gender: 'female', residence: 'giri' }); Object.assign(s, { day: 9, minutes: 720, money: 20000 }, o); ensureBattery(s); if (o.battery !== undefined) s.battery = o.battery; return s; };

test('the battery runs down, faster in use, dies at zero and boots again at 5%', () => {
  const s = fresh({ battery: 100 });
  tickBattery(s, 60, false); const idle = 100 - s.battery; s.battery = 100; tickBattery(s, 60, false, true); const used = 100 - s.battery;
  assert.ok(idle > 5 && idle < 15); assert.ok(used > 50);
  assert.equal(phoneDead(s), false); assert.equal(tickBattery(s, 999, false), 0); assert.equal(phoneDead(s), true);
  tickBattery(s, 2, true); assert.equal(phoneDead(s), true, 'needs a little charge before it boots');
  tickBattery(s, 5, true); assert.equal(phoneDead(s), false);
  assert.equal(tickBattery(s, 600, true), 100);
});
test('each warning shows once per discharge and again after charging', () => {
  const s = fresh({ battery: 100 }), seen = [];
  for (let i = 0; i < 1200; i++) { tickBattery(s, 1, false); const w = batteryWarning(s); if (w) seen.push(w); }
  assert.deepEqual(seen, ['low', 'verylow', 'dead']);
  tickBattery(s, 200, true); assert.equal(batteryWarning(s), null);
  for (let i = 0; i < 1200; i++) { tickBattery(s, 1, false); const w = batteryWarning(s); if (w) seen.push(w); }
  assert.equal(seen.length, 6);
});
test('old saves and closing the game never bring you back to a surprise dead phone', () => {
  const old = newState('A'); old.battery = 1; ensureBattery(old); assert.ok(old.battery >= 60);
  const s = fresh({ battery: 30 }); offlineBattery(s, 170); assert.equal(phoneDead(s), false); assert.ok(s.battery > 0);
  const d = fresh({ battery: 0 }); tickBattery(d, 1, false); offlineBattery(d, 20); assert.equal(phoneDead(d), true, 'closing the game for a moment is not a charger');
  offlineBattery(d, 400); assert.equal(phoneDead(d), false);
});
test('a power bank revives a dead phone until it is empty too', () => {
  const s = fresh({ battery: 1 }); tickBattery(s, 60, false); assert.equal(usePowerBank(s).ok, false);
  s.gear = { powerbank: true }; s.pbCharge = 100;
  assert.equal(usePowerBank(s).ok, true); assert.equal(phoneDead(s), false); assert.equal(Math.round(s.battery), 60); assert.equal(s.pbCharge, 60);
  s.battery = 0; usePowerBank(s); s.battery = 0; usePowerBank(s); assert.equal(s.pbCharge, 0); assert.equal(usePowerBank(s).ok, false);
});
test('people can lend you one: friends more often, each person once a day', () => {
  const s = fresh({ battery: 0 }); tickBattery(s, 1, false);
  assert.equal(askPowerBank(s, 'Tunde', () => 0.99).ok, false); assert.equal(phoneDead(s), true);
  assert.equal(askPowerBank(s, 'Tunde', () => 0.1).ok, true); assert.equal(phoneDead(s), false);
  relOf(s, 'Aisha').pts = 40; assert.ok(askChance(s, 'Aisha') > askChance(s, 'Tunde'));
  s.battery = 10; const [a] = powerActions(s, { id: 'x:1', name: 'Tunde' }); assert.equal(actionStatus(s, a).ok, true);
  markDone(s, a.onceId); assert.equal(askedToday(s, 'x:1'), true); assert.equal(actionStatus(s, a).ok, false);
  s.battery = 80; assert.equal(powerActions(s, { id: 'x:2', name: 'Musa' }).length, 0);
});
test('every way to charge works: market, snooker, phone shop, cyber café, home and roommate', () => {
  const kill = (s) => { s.battery = 0; tickBattery(s, 1, false); assert.equal(phoneDead(s), true); };
  for (const [key, re, min] of [['market', /charge your phone/, 720], ['privatehostel', /Charge your phone/, 1140], ['area-giri', /Phone shop: charge/, 720], ['area-iddo', /Cyber café: charge/, 720], ['area-gwagwalada', /Phone shop: charge/, 720]]) {
    const s = fresh({ minutes: min, here: 'giri', gear: { powerbank: true }, pbCharge: 0 }); kill(s);
    const a = ACTIONS[key].find((x) => re.test(x.label)); assert.equal(actionStatus(s, a).ok, true, `${key} ${actionStatus(s, a).reason}`);
    perform(s, a, () => {}, { clock: false }); assert.equal(phoneDead(s), false, key); assert.equal(s.battery, 100); assert.equal(s.pbCharge, 100);
  }
  const s = fresh({ here: 'giri', away: 'giri', genUntil: 1e9 }); kill(s);
  const plug = ACTIONS['area-giri'].find((a) => /^Plug in/.test(a.label)); assert.equal(actionStatus(s, plug).ok, true); perform(s, plug, () => {}, { clock: false }); assert.equal(phoneDead(s), false);
  kill(s); const mate = ACTIONS['area-giri'].find((a) => /roommate's power bank/.test(a.label)); perform(s, mate, () => {}, { clock: false }); assert.equal(phoneDead(s), false);
  s.battery = 5; assert.equal(actionStatus(s, mate).ok, false, 'once a day');
});
test('the switched-off screen offers only what is possible', () => {
  const s = fresh({ battery: 0 }), none = { light: false, home: false, town: false };
  assert.ok(!deadPhone(s, none).includes('data-dead="bank"')); assert.ok(deadPhone(s, none).includes('data-dead="market"'));
  s.gear = { powerbank: true }; s.pbCharge = 0; assert.match(deadPhone(s, none), /data-dead="bank" disabled/); s.pbCharge = 50; assert.ok(!/data-dead="bank" disabled/.test(deadPhone(s, none)));
  assert.match(deadPhone(s, { ...none, home: true }), /data-dead="plug" disabled/);
  s.away = 'giri'; assert.ok(deadPhone(s, { ...none, town: { cost: 100, hours: [8, 22] } }).includes('data-dead="town"'));
});
test('a borrowed or partial charge re-arms every warning it climbs over', () => {
  const drain = (s) => { const seen = []; for (let i = 0; i < 1500; i++) { tickBattery(s, 1, false); const w = batteryWarning(s); if (w) seen.push(w); } return seen; };
  const s = fresh({ battery: 40 }); assert.deepEqual(drain(s), ['low', 'verylow', 'dead']);
  assert.equal(askPowerBank(s, 'Tunde', () => 0.1).ok, true); assert.equal(Math.round(s.battery), 30); assert.deepEqual(drain(s), ['low', 'verylow', 'dead'], 'after a stranger lends 30%');
  tickBattery(s, 13, true); assert.ok(s.battery > 12 && s.battery < 20); assert.equal(batteryWarning(s), null); assert.deepEqual(drain(s), ['verylow', 'dead'], 'unplugged at 15%');
  tickBattery(s, 5, true); assert.equal(phoneDead(s), false); assert.deepEqual(drain(s), ['dead'], 'unplugged as it boots');
});
test('the warning comes as soon as the phone shows 20%', () => {
  const s = fresh({ battery: 20.6 }); assert.equal(batteryWarning(s), null); s.battery = 20.4; assert.equal(tickBattery(s, 0, false), 20); assert.equal(batteryWarning(s), 'low');
});
