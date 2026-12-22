import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildItem, mat } from './interior-furniture.js';
import { makeCharacter, applyCharacterAppearance } from './character.js';
import { npcLook } from './campus-npcs.js';
import { animate } from './interior-life.js';
import { desks, classmates, studentSeat } from './lecture-seats.js';

// Batch the seated audience by outfit. Four draw calls regardless of attendance.
function audience(group, own, variant) {
  // Simple seated silhouettes for distant students. No face rigs or animation
  // loops per seat. Use the full articulated model for the student and lecturer.
  const skin = ['#663822','#9a5130','#472916','#ba7450'][variant];
  const shirt = ['#d8e6f2','#98404b','#26665c','#df9439'][variant];
  const trousers = '#202942', hair = '#211915';
  const parts = [];
  function part(shape,color,x,y,z,rx=0) {
    const g = shape.toNonIndexed();
    shape.dispose();
    g.rotateX(rx); g.translate(x,y,z);
    const tint = new THREE.Color(color);
    const attr = new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3),3);
    for (let i=0; i<attr.count; i++) tint.toArray(attr.array,i*3);
    g.setAttribute('color',attr);
    parts.push(g);
  }
  const oval = (x,y,z) => new THREE.SphereGeometry(1,8,5).scale(x,y,z);
  const limb = (r,h) => new THREE.CylinderGeometry(r,r*.83,h,6);
  part(oval(.2,.26,.105),shirt,0,.793,-.026,.04);
  part(oval(.107,.136,.11),skin,0,1.139,-.056);
  part(oval(.115,.083,.115),hair,0,1.218,-.046);
  if (variant % 2) part(oval(.083,.08,.08),hair,0,1.29,.033);
  for (const side of [-1,1]) {
    part(limb(.07,.32),trousers,side*.09,.566,-.13,Math.PI/2);
    part(limb(.06,.46),trousers,side*.09,.302,-.283);
    part(oval(.068,.052,.123),hair,side*.09,.099,-.33);
    part(limb(.053,.227),shirt,side*.176,.868,-.097,.55);
    part(limb(.043,.22),skin,side*.176,.851,-.265,1.93);
    part(oval(.04,.035,.063),skin,side*.176,.888,-.38);
  }
  const geometry = mergeGeometries(parts);
  parts.forEach(g => g.dispose());
  own.geos.push(geometry);
  const places = classmates.filter((_, i) => i % 4 === variant);
  const mesh = new THREE.InstancedMesh(geometry, mat('#ffffff', {vertexColors:true}), places.length);
  places.forEach(({x,z}, i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x,0,z)));
  mesh.computeBoundingSphere();
  group.add(mesh);
  return mesh;
}

// Loaded only when the player actually takes a class. Keep the building and its
// navigation unchanged so stopping returns the player to the same entrance.
export function lectureRoom({ scene, box, mergeStatic, own, scale, textSprite }) {
  const group = new THREE.Group(), shell = new THREE.Group();
  scene.add(group); group.add(shell);
  function add(o,x,y,z,yaw = 0) {
    o.position.set(x,y,z); o.rotation.y = yaw; shell.add(o);
  }
  add(box(11.6,.08,15,'#dbb68b'),0,0,0);
  add(box(11.6,3.5,.12,'#e6efe8'),0,1.75,-7.45);
  add(box(11.6,.24,.14,'#006557'),0,3.36,-7.38);
  add(box(11.6,.45,.14,'#196c60'),0,.25,-7.38);
  add(buildItem('board'),0,.04,-7.32);
  add(buildItem('screen'),3.15,.04,-7.32);
  add(buildItem('lectern'),2.35,.04,-5.9);
  add(buildItem('plant'),-4.5,.04,-6.9);
  desks.forEach(({x,z}, i) => add(buildItem('deskrow', i),x,.04,z,Math.PI));
  mergeStatic(shell, own);
  const crowd = [0,1,2,3].map(i => audience(group,own,i));
  const ch = makeCharacter();
  applyCharacterAppearance(ch,npcLook('female',13));
  ch.scale.setScalar(scale); ch.position.set(0,.04,-6.45);
  group.add(ch);
  const lecturer = { ch, x:0, z:-6.45, rot:0, phase:0, pose:'stand', act:'lecture' };
  const label = textSprite('LECTURER', { h:.24, bg:'rgba(0,65,58,.94)' });
  group.add(label);
  const {x,z} = studentSeat;
  return {
    group, fixture: ['lecture-seat',x,z,180],
    update(n,t,dt) {
      crowd.forEach((mesh,i) => { mesh.count = Math.max(0,Math.ceil((n-i)/4)); });
      animate(lecturer,t,dt);
      // Pace within the board, keeping clear of the lectern and the side wall.
      ch.position.x = (lecturer.off || 0) * .58;
      label.position.set(ch.position.x,2.02,ch.position.z);
    },
    frame(camera, yaw, distance, pitch) {
      // Vertical FOV is fixed, so portrait view needs a little more distance.
      // Preserve the player's relative zoom and orbit controls.
      distance *= Math.max(1, .62 / camera.aspect);
      const r = distance * Math.cos(pitch);
      camera.position.set(x-Math.sin(yaw)*r,1.15+distance*Math.sin(pitch),z-Math.cos(yaw)*r);
      camera.lookAt(-.25,1,z-.8);
    },
    dispose() { crowd.forEach(mesh => mesh.dispose()); }
  };
}
