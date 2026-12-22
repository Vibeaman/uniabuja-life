import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeCharacter } from '../src/character.js';
import { ACTIONS, newState } from '../src/game.js';
import { lifeApp, lifeClick } from '../src/phone-life.js';
import { planFor, buildNav, entryPoint, landing } from '../src/interior-plans.js';
import { makeRoutine, fixtureFor, roomStation, routineKind } from '../src/routines.js';

for (const gender of ['male','female']) test('Me cannot change a saved ' + gender + ' student', () => {
  const s = JSON.parse(JSON.stringify({ ...newState('Student'), gender }));
  assert.doesNotMatch(lifeApp('me', s, () => ''), /data-life="gender:/);
  assert.equal(lifeClick({ dataset: { life: 'gender:' + (gender === 'female' ? 'male' : 'female') } }, s), null);
  assert.equal(s.gender, gender);
});

test('bathroom taps isolate bathroom actions, including both fixtures upstairs', () => {
  const plan = planFor('hostel');
  const at = (i, x, z) => roomStation(plan.floors[i], { x,z });
  assert.equal(at(0,-6,-3).id, 'toilet');
  assert.equal(at(0,0,-3).id, 'shower');
  assert.equal(at(0,6,2).id, 'cook');
  assert.equal(at(0,1,-1), null);
  const bath = at(1,0,-3);
  const choices = ACTIONS.hostel.filter(a => new RegExp(bath.pattern, 'i').test(a.label));
  assert.deepEqual(choices.map(routineKind), ['bath','bath','toilet']);
  assert.equal(fixtureFor(plan.floors[1], bath, 'bath')[0], 'shower');
  assert.equal(fixtureFor(plan.floors[1], bath, 'toilet')[0], 'wc');
  const floor = plan.floors[0];
  const wc = floor.items.find(i => i[0] === 'wc');
  assert.equal(fixtureFor(floor, { ...at(0,-6,-3), fixture: wc }, 'toilet'), wc);
});

test('hostel and lodge bedrooms have reachable beds and desks', () => {
  for (const type of ['hostel','lodge']) for (const layout of ['cosy','study','open']) {
    const plan = planFor(type, { room: { layout, equipped: { bed: 'bedframe', desk: 'starterdesk', seat: 'plasticchair' } } });
    const i = plan.floors.length - 1, floor = plan.floors[i], nav = buildNav(plan, i);
    for (const [id,kind,item] of [['bed','sleep','own:bedframe'], ['read','study','own:plasticchair']]) {
      const st = floor.stations.find(x => x.id === id);
      assert.equal(fixtureFor(floor,st,kind)[0],item);
      assert.ok(nav.path(i ? landing() : entryPoint(plan), { x: st.at[0], z: st.at[1] }));
    }
  }
});

const box = (w,h,d,color) => new THREE.Mesh(new THREE.BoxGeometry(w,h,d), new THREE.MeshBasicMaterial({ color }));
for (const kind of ['bath','toilet','sleep','study','cook','eat','exercise','dance','phone','talk','interact']) {
  test(kind + ' moves the character, applies privacy as needed and resets', () => {
    const player = makeCharacter();
    player.scale.setScalar(0.72);
    const animation = makeRoutine(player, box);
    const screen = player.children.find(c => c.isSprite);
    const rig = player.userData.body.rig;
    const fixture = { sleep: ['own:mattress',1,2,90], bath: ['shower',1,2,0], toilet: ['wc',1,2,0], study: ['own:plasticchair',1,2,0] }[kind];
    const now = Date.now();
    animation.start(kind, now + 10000, fixture);
    const sample = ms => {
      player.position.set(0,0.04,0);
      assert.ok(animation.update(now + ms));
      player.updateMatrixWorld(true);
      const values = [];
      rig.traverse(obj => values.push(...obj.matrixWorld.elements));
      assert.ok(values.every(Number.isFinite));
      return values;
    };
    assert.notDeepEqual(sample(1000),sample(1440));
    assert.equal(screen.visible, ['bath','toilet'].includes(kind));
    if (screen.visible) assert.equal(screen.material.depthTest,false);
    if (kind === 'sleep') assert.equal(rig.rotation.x,-Math.PI/2);
    assert.equal(animation.update(now + 10001), false);
    assert.equal(screen.visible,false);
    assert.equal(rig.rotation.x,0);
    assert.equal(rig.position.y,0);
  });
}

test('students approach from the side, sit facing the desk and recover their bag', () => {
  for (const type of ['hostel','lodge']) for (const layout of ['cosy','study','open']) {
    for (const seat of ['plasticchair','armchair']) {
      const plan = planFor(type, { room: { layout, equipped: { bed: 'bedframe', desk: 'studydesk', seat } } });
      const i = plan.floors.length - 1, floor = plan.floors[i], nav = buildNav(plan,i);
      const st = floor.stations.find(s => s.id === 'read');
      const chair = fixtureFor(floor,st,'study'), desk = floor.items.find(it => it[0] === 'own:studydesk');
      const [x,z] = st.at, approach = { x,z };
      assert.ok(nav.walkable(approach),type + layout);
      assert.equal(nav.walkable({x:chair[1],z:chair[2]}),false);
      assert.deepEqual(nav.path(i ? landing() : entryPoint(plan),approach).at(-1),approach);
      const player = makeCharacter(), { rig,bagG } = player.userData.body;
      player.scale.setScalar(.72);
      bagG.visible = true;
      const yaw = Math.atan2(chair[1]-x,chair[2]-z);
      player.rotation.y = yaw;
      const animation = makeRoutine(player,box);
      const now = Date.now();
      animation.start('study',now + 10000,chair);
      const sample = ms => { player.position.set(x,.04,z); animation.update(now + ms); };
      sample(320);
      const bend = player.userData.joints.kneeL.rotation.x;
      assert.ok(bend > 0 && bend < Math.PI/2);
      sample(1000);
      assert.equal(bagG.visible,false);
      const forward = new THREE.Vector3(0,0,1).applyEuler(player.rotation);
      assert.ok(forward.dot(new THREE.Vector3(desk[1]-chair[1],0,desk[2]-chair[2]).normalize()) > .99);
      assert.ok(Math.abs(forward.x*(x-chair[1])+forward.z*(z-chair[2])) < .001);
      assert.ok(Math.abs((rig.position.y + rig.scale.y)*player.scale.y - .64) < .001);
      if (seat === 'armchair') animation.finish();
      else { sample(9800); assert.ok(player.userData.joints.kneeL.rotation.x < bend); sample(10001); }
      assert.equal(player.rotation.y,yaw);
      assert.equal(bagG.visible,true);
      assert.equal(rig.position.y,0);
    }
  }
});
