import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeCharacter } from '../src/character.js';
import { ACTIONS } from '../src/game.js';
import { makeRoutine } from '../src/routines.js';
import { planFor, buildNav, entryPoint, landing } from '../src/interior-plans.js';
import { chessMoves, chessStart, createScene, planScene, sceneFor, reach, neutral } from '../src/scenes.js';

test('games, sport, gist and jobs each get their own scene; prayer, sleep and shopping do not', () => {
  for (const [label, act] of [['Play Ludo with roommates', 'ludo'], ['Play chess with a friend', 'chess'], ['Play Whot with roommates', 'whot'], ['Play table tennis', 'tennis'], ['Play a frame of snooker', 'pool'], ['Play FIFA at the game centre', 'console'], ['Play a match on your Game console', 'console'],
    ['Play football', 'football'], ['Watch football at the viewing centre', 'watch'], ['Gist with roommates', 'gist'], ['Hang out with friends', 'gist'], ['Group study', 'studygroup'], ['Jog round the track', 'jog'], ['Train at the gym', 'gym'], ['Vote in SUG elections', 'vote']]) assert.equal(sceneFor(label), act, label);
  for (const label of ['Pray (Salah)', "Jumu'ah prayer", "Join the Qur'an study circle", 'Sleep', 'Take a bath', 'Use the toilet', 'Jollof rice & chicken', 'Attend your lecture', 'Study alone', 'Watch Nollywood on your phone', 'Bus stop: sit and watch the road', 'Shawarma & Chapman at a Gwags spot', 'Buy groceries (4 meals)', 'Sunday service at the Chapel of Love (mini campus)']) assert.equal(sceneFor(label), null, label);
});
test('the chess game only ever moves the right side’s own men, onto free or enemy squares', () => {
  const at = chessStart(); assert.equal(Object.keys(at).length, 32);
  chessMoves().forEach((m, ply) => { for (const [a, b] of m) { assert.equal(at[a]?.[1], ply % 2, `${ply} ${a}`); assert.notEqual(at[b]?.[1], ply % 2, `${ply} ${b}`); at[b] = at[a]; delete at[a]; } });
});
const TOWN = (area) => ({ area });
const where = [...['hostel', 'cafeteria', 'library', 'sug', 'sports', 'snooker', 'square', 'privatehostel', 'market', 'mosque', 'ict', 'cyber', 'gate', 'halls', 'senate', 'press'].map((t) => [t, {}, ACTIONS[t]]), ...['giri', 'iddo', 'gwagwalada'].map((a) => ['lodge', TOWN(a), ACTIONS['area-' + a]])];
test('every scene finds a place you can walk to, and runs with everybody’s limbs in order', () => {
  let ran = 0;
  for (const [type, opts, actions] of where) { const plan = planFor(type, opts), navs = plan.floors.map((_, i) => buildNav(plan, i));
    for (const { label } of actions) { const act = sceneFor(label); if (!act) continue;
      let floor = 0, station = null; plan.floors.forEach((f, i) => { const s = f.stations.find((x) => x.pattern && new RegExp(x.pattern, 'i').test(label)); if (s && !station) { station = s; floor = i; } }); if (!station) continue;
      const nav = navs[floor], L = planScene(act, { floor: plan.floors[floor], nav, from: { x: station.at[0], z: station.at[1] }, station }); assert.ok(L, `${type} ${label}`);
      assert.ok(nav.path(floor ? landing(plan) : entryPoint(plan), L.approach), `${type} ${label} approach`);
      const parent = new THREE.Group(), me = makeCharacter(); me.scale.setScalar(.72); parent.add(me); me.position.set(L.approach.x, .04, L.approach.z);
      const S = createScene(L, { parent, scale: .72, makePerson: () => makeCharacter({ gender: 'female' }) }), before = parent.children.length;
      for (let t = 0; t < 34; t += .37) { S.update(t, .1, me); parent.updateMatrixWorld(true); for (const ch of [me, ...S.people]) { const h = ch.userData.parts.hands[1].getWorldPosition(new THREE.Vector3()); assert.ok(Number.isFinite(h.x + h.y + h.z), `${label} ${t}`); assert.ok(h.y > -.05, `${label} hand under the floor`); } }
      S.dispose(); assert.equal(parent.children.length, before - 1, label); ran++;
    } }
  assert.ok(ran > 45, String(ran));
});
test('a hand really gets to what it reaches for', () => {
  const ch = makeCharacter(); ch.scale.setScalar(.72); ch.updateMatrixWorld(true);
  for (const p of [[-.1, 1.0, .35], [.2, .95, .3], [.25, 1.2, .2], [.1, .8, .3]]) { neutral(ch); reach(ch, 'R', ...p); ch.updateMatrixWorld(true); const h = ch.userData.joints.elbowR.localToWorld(new THREE.Vector3(0, -.375, 0)); assert.ok(h.distanceTo(new THREE.Vector3(...p)) < .03, p + ' ' + h.toArray().map((x) => x.toFixed(2))); }
});
test('when the activity ends you are back as you were, and the props are gone', () => {
  const scene = new THREE.Group(), me = makeCharacter(), M = new THREE.MeshBasicMaterial(); me.scale.setScalar(.72); scene.add(me);
  const r = makeRoutine(me, (w, h, d) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M)), plan = planFor('hostel'), L = planScene('ludo', { floor: plan.floors[0], nav: buildNav(plan, 0), from: { x: -7.4, z: 5.4 } });
  const limbs = me.userData.limbs, was = limbs.armL.rotation.z, n = scene.children.length; me.position.set(L.approach.x, .04, L.approach.z);
  r.start('scene', Date.now() + 9000, null, createScene(L, { parent: scene, scale: .72, makePerson: () => makeCharacter() })); assert.ok(r.active()); assert.equal(scene.children.length, n + 1);
  assert.ok(r.update(Date.now() + 3000)); assert.ok(limbs.legL.rotation.x < -1.2, 'sitting'); assert.ok(r.focus().sit);
  r.finish(); assert.equal(scene.children.length, n); assert.equal(limbs.legL.rotation.x, 0); assert.equal(limbs.armL.rotation.z, was); assert.equal(r.focus(), null);
});
