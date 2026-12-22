import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import * as THREE from 'three';
import { lectureRoom, lobbyClass } from '../src/lecture-room.js';
import { lecturerFor, aislePath, studentSeat, rearDoor } from '../src/lecture-seats.js';
import { routeSeconds } from '../src/realtime.js';

const source = readFileSync(new URL('../src/interiors.js',import.meta.url),'utf8');
function handler(name,ctx) {
  const start=source.indexOf('  function '+name+'(');
  assert.notEqual(start,-1);
  return runInNewContext('('+source.slice(start,source.indexOf('\n  }',start)+4)+')',ctx);
}

test('lecturer names follow the course and changing courses reuses one label and teacher',()=>{
  const labels = [];
  const room=lectureRoom({scene:new THREE.Scene(),scale:.72,own:{geos:[]},mergeStatic:()=>{},
    box:()=>new THREE.Group(),textSprite:name=>{labels.push(name);return new THREE.Group();}});
  const teacher=room.group.children.find(o=>o.userData.limbs);
  const size=room.group.children.length;
  assert.equal(lecturerFor('GST'),lecturerFor('GST 111'));
  room.teach('GST 111');
  assert.equal(labels.length,1);
  for (const code of ['CSC 101','CSC 103','GST','CSC 101']) {
    room.teach(code);
    assert.equal(labels.at(-1),lecturerFor(code).short);
    assert.ok(lecturerFor(code).name.endsWith(labels.at(-1).split(' ')[1]));
    assert.ok(room.group.children.includes(teacher));
    assert.equal(room.group.children.length,size);
  }
  const crowd=room.group.children.filter(o=>o.isInstancedMesh);
  for (const n of [87,86,99,100]) {
    room.update(n,1,.08);
    assert.equal(crowd.reduce((a,m)=>a+m.count,0),n);
    assert.ok(crowd.every(m=>m.count<=m.instanceMatrix.count));
  }
  for (const [w,h] of [[320,740],[360,640],[375,812],[894,566]]) {
    const camera=new THREE.PerspectiveCamera(55,w/h,.05,90);
    for (let z=studentSeat.z;z<=rearDoor;z+=.2) {
      room.frame(camera,Math.PI+.24,w<h?5.4:4.6,w < h ? .78 : .62,{x:0,z});
      camera.updateMatrixWorld(true);
      for (const p of [new THREE.Vector3(0,1,z),new THREE.Vector3(.9,2.02,-6.45)]) {
        p.project(camera);
        assert.ok(Math.abs(p.x)<.92 && Math.abs(p.y)<.75,w+'px '+p.toArray());
      }
    }
  }
  room.dispose();
});

test('leaving the seat keeps the hall in view until Lobby is chosen, including on slow phones',()=>{
  for (const fps of [5,30,60]) {
    const me={x:.85,z:3,floor:0};
    const ctx={me,studentSeat,aislePath,attendingClass:{yaw:1},wasPerforming:true,held:new Set(),
      hideRooms(){},onRooms(){},routine:{finish(){}},exit:{},rooms:{},status:{},hall:{group:{visible:true}},
      floors:[{g:{visible:false}}],mat3:{},player:new THREE.Group(),onExit(){}};
    const leave=handler('leaveClass',ctx),advance=handler('advancePath',ctx);
    leave();
    const aisle=me.aisle;
    leave();
    assert.equal(me.aisle,aisle);
    assert.equal(aisle.x,studentSeat.x);
    assert.match(ctx.rooms.textContent,/Lobby/);
    assert.equal(ctx.hall.group.visible,true);
    assert.equal(ctx.floors[0].g.visible,false);
    for(let frame=0;frame<6*fps;frame++) {
      advance(aisle,2.6*routeSeconds(1/fps,false),ctx.player);
      if(frame===1) aisle.path=aislePath(aisle,50);
      assert.ok(aisle.x===0 || aisle.z===studentSeat.z);
    }
    assert.equal(aisle.z,rearDoor);
    assert.equal(ctx.hall.group.visible,true);
    handler('returnToBuilding',ctx)();
    assert.equal(ctx.hall.group.visible,false);
    assert.equal(me.aisle,null);
    assert.equal(ctx.floors[0].g.visible,true);
    assert.deepEqual(ctx.player.position.toArray(),[.85,.04,3]);
  }
});

import { PLANS } from '../src/interior-plans.js';

test('lobby cutaways mirror active occupancy without creating another crowd of rigs',()=>{
  for(const type of ['faculty','halls']) {
    const floor=PLANS[type].floors[0];
    const people=floor.people.map(([x,z,,pose])=>({x,z,pose}));
    const g=new THREE.Group(), own={geos:[]};
    const cutaway=lobbyClass(floor,{g,people},own);
    const visible=()=>g.children.reduce((n,m)=>n+m.count,0);
    cutaway.show(0);
    assert.equal(visible(),0);
    cutaway.show(50);
    const half=visible();
    assert.ok(half>0);
    cutaway.show(100);
    assert.ok(visible()>half);
    assert.ok(g.children.every(m=>m.isInstancedMesh && m.count<=m.instanceMatrix.count));
    assert.equal(g.children.length,4);
    cutaway.show(0);
    assert.equal(visible(),0);
    cutaway.dispose();
  }
});
