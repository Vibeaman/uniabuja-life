import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3 } from 'three';
import { cameraWalls, clearPitch, indoorPower, positionFollowCamera } from '../src/indoor-view.js';
import { PLANS, buildNav, entryPoint, landing } from '../src/interior-plans.js';
import { powerOn } from '../src/game.js';

const walls = cameraWalls(PLANS.hostel, 2.3, 2.7)[1];

test('the first-floor stairs, corridor and bedroom keep the requested zoom on a phone', () => {
  const bed = PLANS.hostel.floors[1].stations.find(s => s.id === 'bed');
  const path = buildNav(PLANS.hostel,1).path(landing(),{x:bed.at[0],z:bed.at[1]});
  assert.ok(path.length);
  const camera = new PerspectiveCamera(55,390/844,.05,90);
  const target = new Vector3();
  let pitch = .78;
  for (const {x,z} of [landing(),{x:7.184,z:-.992},...path]) {
    target.set(x,.94,z);
    for (const distance of [5.4,2.2,7]) for (const yaw of [0,.5,Math.PI/2,Math.PI,-Math.PI/2]) {
      pitch = positionFollowCamera(camera,target,walls,yaw,.78,distance,pitch,.08);
      assert.ok(Math.abs(camera.position.distanceTo(target)-distance)<1e-6);
      camera.updateMatrixWorld();
      for (const y of [.04,1.65]) {
        const p = new Vector3(x,y,z).project(camera);
        assert.ok(Math.abs(p.y)<1 && Math.abs(p.x)<1 && p.z<1);
      }
    }
  }
});

test('a wall raises the view, but an open doorway or a wall behind the camera does not', () => {
  const barrier = [{x1:-1,x2:1,z1:-1,z2:-.8,height:2.3}];
  const angle = clearPitch(barrier,0,0,0,.5,5);
  assert.ok(.68 + Math.tan(angle)*.8 > 2.3);
  assert.equal(clearPitch(barrier,0,0,Math.PI,.5,5),.5);
  assert.equal(clearPitch(barrier,0,8,0,.5,5),.5);
  assert.equal(clearPitch(walls,-6,1,0,.5,2.2),.5);
});

test('Friday 22:49 outage respects lamp charge, generator expiry and location', () => {
  const s = {day:5,minutes:1369,residence:'giri',gear:{lamp:true},lampCharge:0};
  const grid = powerOn(s);
  assert.equal(grid,false);
  const home = () => indoorPower(s,grid,true);
  assert.equal(home().power,false);
  assert.equal(home().lamp,false);
  s.lampCharge=5;
  assert.equal(home().lamp,true);
  s.genUntil=s.day*1440+s.minutes+1;
  assert.equal(home().power,true);
  assert.equal(home().lamp,false);
  assert.equal(indoorPower(s,grid,false).power,false);
  s.minutes++;
  assert.equal(home().power,false);
  assert.equal(home().lamp,true);
  assert.equal(indoorPower(s,true,true).power,true);
});

test('unpaid lodge electricity only affects the home', () => {
  const s = {day:5,minutes:1200,residence:'giri',nepaBill:{paid:false,due:4}};
  assert.equal(indoorPower(s,true,true).power,false);
  assert.equal(indoorPower(s,true,false).power,true);
});

test('every entrance frames the student at the chosen angle without opening solid walls', () => {
  for (const [name, plan] of Object.entries(PLANS)) {
    const [ground, upper] = cameraWalls(plan, 2.3, plan.outdoor ? 1.5 : 2.7);
    const { x, z } = entryPoint(plan);
    for (const [width, height, pitch, distance] of [[375,812,.78,5.4], [1280,720,.62,4.6]]) {
      const camera = new PerspectiveCamera(55,width/height,.05,90);
      const target = new Vector3(x,.94,z);
      const angle = positionFollowCamera(camera,target,ground,Math.PI,pitch,distance,pitch,.016);
      assert.equal(angle,pitch,name);
      camera.updateMatrixWorld();
      const head = new Vector3(x,1.7,z).project(camera);
      const feet = new Vector3(x,.04,z).project(camera);
      assert.ok(head.y < 1 && feet.y > -1 && head.y - feet.y > .38,name);
      for (const side of [-1,1]) {
        assert.ok(clearPitch(ground,x + side * 1.25,z,Math.PI,pitch,distance) > pitch,name);
      }
      if (upper) assert.ok(clearPitch(upper,x,z,Math.PI,pitch,distance) > pitch,name);
    }
  }
});
