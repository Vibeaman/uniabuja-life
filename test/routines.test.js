import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeCharacter } from '../src/character.js';
import { ACTIONS, newState } from '../src/game.js';
import { lifeApp, lifeClick } from '../src/phone-life.js';
import { planFor, buildNav, entryPoint, landing } from '../src/interior-plans.js';
import { extraPeople } from "../src/interior-life.js";
import { diningSeat, makeRoutine, fixtureFor, roomStation, routineKind } from '../src/routines.js';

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

test('nap camera keeps head and feet in frame across bed rotations and restores zoom', async () => {
  const { cameraWalls, positionFollowCamera } = await import('../src/indoor-view.js');
  const player = makeCharacter(), animation = makeRoutine(player,box);
  player.scale.setScalar(.72);
  for (const layout of ['cosy','open']) for (const bed of ['mattress','bedframe']) {
    const plan = planFor('hostel',{room:{layout,equipped:{bed}}});
    const floor = plan.floors[1], walls = cameraWalls(plan,2.3,2.7)[1];
    const fixture = fixtureFor(floor,floor.stations.find(s => s.id === 'bed'),'sleep');
    player.position.set(0,.04,0);
    animation.start('sleep',Date.now()+30000,fixture);
    animation.update(Date.now()+1000);
    player.updateMatrixWorld(true);
    const head = player.userData.appearanceParts.head.getWorldPosition(new THREE.Vector3());
    for (const aspect of [320/850,375/812,16/9]) {
      const camera = new THREE.PerspectiveCamera(55,aspect,.05,90);
      const target = new THREE.Vector3(player.position.x,.94,player.position.z);
      const distance = animation.frameBed(target,2.2,camera);
      assert.ok(Math.abs(target.x-fixture[1]) < 1e-6 && Math.abs(target.z-fixture[2]) < 1e-6);
      for (let yaw = 0; yaw < Math.PI*2; yaw += Math.PI/8) {
        positionFollowCamera(camera,target,walls,yaw,.78,distance,.78,.1);
        camera.updateMatrixWorld();
        for (const point of [head,player.position]) {
          const p = point.clone().project(camera);
          assert.ok(Math.abs(p.x)<.95 && Math.abs(p.y)<.8,JSON.stringify({layout,bed,aspect,yaw,p}));
        }
      }
    }
    animation.finish();
    const target = new THREE.Vector3(1,.94,1);
    assert.equal(animation.frameBed(target,2.2,null),2.2);
    assert.deepEqual(target.toArray(),[1,.94,1]);
  }
});

test('common room phone and gist use a reachable free cushion and leave other activities alone', () => {
  const plan = planFor('hostel'), floor = plan.floors[0], nav = buildNav(plan,0);
  const st = floor.stations.find(s => s.id === 'gist');
  assert.equal(fixtureFor(floor,st,'dance'),null);
  for (const label of ['Watch Nollywood on your phone','Gist with roommates']) {
    const kind = routineKind(ACTIONS.hostel.find(a => a.label === label));
    const seat = fixtureFor(floor,st,kind);
    assert.equal(seat[0],'sofa');
    const aisle = {x:seat[1]+.55,z:seat[2]-.72};
    assert.ok(nav.walkable(aisle));
    assert.deepEqual(nav.path(entryPoint(plan),aisle).at(-1),aisle);
    const player = makeCharacter(), animation = makeRoutine(player,box);
    player.scale.setScalar(.72);
    player.position.set(aisle.x,.04,aisle.z);
    player.userData.body.bagG.visible = true;
    animation.start(kind,Date.now()+10000,seat);
    animation.update(Date.now()+1000);
    assert.ok(floor.people.every(([x,z]) => Math.hypot(player.position.x-x,player.position.z-z) > .65));
    assert.equal(player.userData.joints.kneeL.rotation.x,Math.PI/2);
    assert.equal(player.userData.body.bagG.visible,false);
    animation.finish();
    assert.equal(player.userData.body.bagG.visible,true);
    assert.equal(player.userData.joints.kneeL.rotation.x,0);
  }
});

test('every cafeteria table offers meals and routes to a free chair outside the queue', () => {
  const plan = planFor('cafeteria'), floor = plan.floors[0], nav = buildNav(plan,0), start = entryPoint(plan);
  const people = [...floor.people,...extraPeople('cafeteria')];
  const occupied = (x,z) => people.some(([a,b]) => Math.hypot(x-a,z-b)<.6);
  const dine = floor.stations.find(s => s.id === 'dine');
  const meals = ACTIONS.cafeteria.filter(a => routineKind(a) === 'eat');
  assert.ok(meals.length >= 4);
  for (const meal of meals) assert.match(meal.label,new RegExp(dine.pattern,'i'));
  const tables = floor.items.filter(i => i[0] === 'dtable');
  assert.equal(tables.length,12);
  for (const fixture of tables) {
    const seat = diningSeat(floor,{...dine,fixture},start,nav,occupied);
    const [,x,z,yaw] = seat.fixture;
    assert.equal(occupied(x,z),false);
    assert.equal(occupied(seat.approach.x,seat.approach.z),false);
    assert.deepEqual(nav.path(start,seat.approach).at(-1),seat.approach);
    assert.equal(yaw,z > seat.table[2] ? 180 : 0);
    const full = [-.75,.75].every(dz => occupied(fixture[1],fixture[2]+dz));
    assert.equal(seat.table === fixture,!full);
  }
  assert.equal(diningSeat(floor,dine,start,nav,()=>true),undefined);
});

test('hostel meals use the table, cooking has a clear stove spot, and lodge kitchens still work', () => {
  const plan = planFor('hostel'), floor = plan.floors[0], nav = buildNav(plan,0);
  const kitchen = floor.stations.find(s => s.id === 'cook');
  const [x,z] = kitchen.at;
  const occupied = (x,z) => floor.people.some(([a,b]) => Math.hypot(x-a,z-b)<.6);
  assert.equal(occupied(x,z),false);
  assert.deepEqual(nav.path(entryPoint(plan),{x,z}).at(-1),{x,z});
  const seat = diningSeat(floor,kitchen,entryPoint(plan),nav,occupied);
  assert.equal(seat.table[4],'cook');
  assert.ok(Math.hypot(x-seat.fixture[1],z-seat.fixture[2])>1);
  const lodge = planFor('lodge');
  assert.equal(diningSeat(lodge.floors[0],kitchen,entryPoint(lodge),buildNav(lodge,0),occupied),undefined);
  for (const height of ['short','average','tall']) {
    const player = makeCharacter({height}), animation = makeRoutine(player,box);
    player.scale.setScalar(.72);
    player.position.set(seat.approach.x,.04,seat.approach.z);
    const {bagG,rig} = player.userData.body;
    bagG.visible = true;
    animation.start('eat',Date.now()+15000,seat.fixture);
    animation.update(Date.now()+1000);
    assert.equal(player.userData.joints.kneeL.rotation.x,Math.PI/2);
    assert.equal(bagG.visible,false);
    const plate = rig.children.find(g => g.visible && g.children.some(o => o.geometry?.parameters?.height === .08 && o.geometry?.parameters?.width === .42));
    assert.ok(Math.abs(plate.getWorldPosition(new THREE.Vector3()).y-.91)<.001);
    animation.finish();
    assert.equal(plate.visible,false);
    assert.equal(player.userData.joints.kneeL.rotation.x,0);
    assert.equal(bagG.visible,true);
  }
});
