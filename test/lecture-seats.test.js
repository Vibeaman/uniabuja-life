import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { newState, ACTIONS, actionStatus, perform } from '../src/game.js';
import { FACULTIES } from '../src/campus.js';
import { campusDay } from '../src/campus-day.js';
import { lectureStatus } from '../src/academics.js';
import { roomLesson, seatsFor, seats, classmates, studentSeat } from '../src/lecture-seats.js';
import { lectureRoom } from '../src/lecture-room.js';
import { makeCharacter } from '../src/character.js';
import { makeRoutine } from '../src/routines.js';
import { planFor, entryPoint, buildNav } from '../src/interior-plans.js';

test('all departments admit late arrivals only while seats and time remain', () => {
  let full = 0, late = 0;
  for (const f of Object.values(FACULTIES)) for (const [,deptCode] of f.depts) { const faculty = f.site;
    const s = { ...newState('Daisy'), faculty, deptCode };
    for (const l of campusDay(s).lessons.filter(l => !l.status)) {
      s.here = l.venue;
      let last = 0;
      for (let m=-15;m<=30;m++) {
        s.minutes = l.start*60+m;
        const a = seatsFor(s,l);
        assert.ok(a.occupied>=last && a.occupied + a.free === 100);
        last = a.occupied;
        assert.equal(lectureStatus(s,s.here).ok,!a.full);
        if (m<=0) assert.ok(a.free);
        if (m>0 && a.free) late++;
        if (a.full) {
          full++;
          assert.ok(seatsFor(JSON.parse(JSON.stringify(s)),l).full);
          const before = s.knowledge;
          const r = perform(s,ACTIONS.faculty.find(a=>a.lecture),()=>{},{clock:false,force:true});
          assert.ok(r.fail);
          assert.match(r.msg,/100\/100/);
          assert.equal(s.knowledge,before);
          assert.equal(s.attended,undefined);
        }
      }
    }
  }
  assert.ok(full && late);
});

const box = (w,h,d,color) => new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color}));
test('a reachable entrance and 100 distinct places, with a moving lecturer and one reserved player seat', () => {
  const plan = planFor('faculty'), nav = buildNav(plan,0);
  assert.ok(nav.path(entryPoint(plan),{x:.85,z:3}));
  assert.equal(new Set(seats.map(p=>[p.x,p.z].join())).size,100);
  assert.equal(classmates.length,99);
  assert.ok(!classmates.includes(studentSeat));
  const room = lectureRoom({scene:new THREE.Scene(),box,mergeStatic:()=>{},own:{geos:[]},scale:.72,textSprite:()=>new THREE.Group()});
  const actors = room.group.children.filter(o=>o.isInstancedMesh);
  const teacher = room.group.children.find(o=>o.userData.limbs);
  const x = teacher.position.x;
  for (const n of [0,45,76,99]) {
    room.update(n,1,.1);
    assert.equal(actors.reduce((sum,o)=>sum+o.count,0),n);
  }
  assert.notEqual(teacher.position.x,x);
  assert.ok(teacher.position.z < studentSeat.z);
  for (const [width,height] of [[320,740],[360,640],[375,812],[430,932],[894,566],[1366,768]]) {
    const camera = new THREE.PerspectiveCamera(55,width/height,.05,90);
    room.frame(camera,Math.PI+.24,4.6,.62);
    camera.updateMatrixWorld(true);
    function inFrame(x,y,z) {
      const point = new THREE.Vector3(x,y,z).project(camera);
      assert.ok(Math.abs(point.x)<.97 && Math.abs(point.y)<.75, width+'px '+point.toArray());
    }
    inFrame(studentSeat.x-.25,1.28,studentSeat.z);
    inFrame(studentSeat.x,.9,studentSeat.z-.42);
    for (let i=0; i<450; i++) {
      room.update(99,i/10,.1);
      for (const side of [-1,1]) inFrame(teacher.position.x+side*.35,1.55,teacher.position.z);
    }
  }
  room.dispose();
});

test('Daisy faces the board seated at the desk, takes notes and restores her bag on stop', () => {
  for (const height of ['short','average','tall']) {
    const p=makeCharacter({height}), r=makeRoutine(p,box);
    p.scale.setScalar(.72);
    p.position.set(studentSeat.x,.04,studentSeat.z);
    p.userData.body.bagG.visible=true;
    const now=Date.now();
    r.start('study',now+15000,['lecture-seat',studentSeat.x,studentSeat.z,180]);
    r.update(now+1000);
    assert.ok(Math.cos(p.rotation.y)<-.99);
    assert.equal(p.userData.joints.kneeR.rotation.x,Math.PI/2);
    assert.equal(p.userData.body.bagG.visible,false);
    const book=p.userData.body.rig.children.find(g=>g.children.some(o=>o.geometry?.parameters?.width===.018));
    assert.ok(book.visible && book.getWorldPosition(new THREE.Vector3()).y>.82);
    r.finish();
    assert.ok(!book.visible && p.userData.body.bagG.visible);
  }
});

test('GST admission and the physical door use the same local class even when a course moved', () => {
  const s = { ...newState('Daisy'), day:9, here:'healthsci', minutes:9*60+51 };
  const gst = ACTIONS.faculty.find(a=>a.gst);
  const room = () => roomLesson(s,campusDay(s).session,s.here,true);
  assert.equal(room().status,'Class full');
  assert.match(actionStatus(s,gst).reason,/100\/100/);
  s.minutes = 10*60;
  assert.ok(room().seats.free && actionStatus(s,gst).ok);
  const other = {venue:'science',status:'Class full',seats:{full:true}};
  assert.equal(roomLesson(s,other,s.here,true).code,'GST');
  assert.equal(roomLesson(s,other,'science',true),other);
  assert.equal(roomLesson(s,other,'library',false),null);
  s.strike = 1;
  assert.equal(room(),null);
  assert.ok(!actionStatus(s,gst).ok);
});
