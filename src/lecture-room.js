import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildItem, mat } from './interior-furniture.js';
import { makeCharacter, applyCharacterAppearance } from './character.js';
import { npcLook } from './campus-npcs.js';
import { animate } from './interior-life.js';
import { desks, classmates, studentSeat, lecturerFor } from './lecture-seats.js';

// Batch the seated audience by outfit. Four draw calls regardless of attendance.
function studentGeometry(own, variant) {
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
  return geometry;
}
function audience(group, own, variant, layout = [...classmates,studentSeat]) {
  // The lobby and the close-up share one set of geometry per building.
  own.students ??= [];
  const geometry = own.students[variant] ??= studentGeometry(own,variant);
  const places = layout.filter((_, i) => i % 4 === variant);
  const mesh = new THREE.InstancedMesh(geometry, mat('#ffffff', {vertexColors:true}), places.length);
  mesh.raycast = () => {}; // Taps pass through background students to the desks.
  places.forEach(({x,z,yaw=0}, i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeRotationY(yaw).setPosition(x,0,z)));
  mesh.computeBoundingSphere();
  group.add(mesh);
  return mesh;
}

// The building cutaway has fewer benches than the full classroom. Mirror the
// same occupancy ratio without covering interactive classmates or the aisle.
export function lobbyClass(floor, view, own) {
  const rows = floor.items.filter(([kind]) => kind === 'deskrow');
  const students = view.people.filter(p => p.pose === 'sit' && p.x < 0);
  const places = [];
  for (const dx of [-.8,1.6,-1.6,.8,0]) {
    for (const [,cx,cz,angle] of rows) {
      const yaw = (angle-180)*Math.PI/180;
      const x = cx + dx*Math.cos(yaw) + .22*Math.sin(yaw);
      const z = cz - dx*Math.sin(yaw) + .22*Math.cos(yaw);
      if (students.every(p=>Math.hypot(x-p.x,z-p.z)>.53)) places.push({x,z,yaw});
    }
  }
  const extras = [0,1,2,3].map(i => audience(view.g,own,i,places));
  let last;
  return {
    show(occupied) {
      const n = Math.max(0,Math.round(occupied * rows.length * 5 / 100) - students.length);
      if (n === last) return;
      last = n;
      extras.forEach((mesh,i) => {
        mesh.count = Math.min(mesh.instanceMatrix.count, Math.max(0,Math.ceil((n-i)/4)));
        mesh.visible = mesh.count > 0;
      });
    },
    dispose() { extras.forEach(mesh => mesh.dispose()); }
  };
}

// Loaded only when the player actually takes a class. Keep the building and its
// navigation separate from the aisle until the player returns to the lobby.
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

  ch.scale.setScalar(scale); ch.position.set(0,.04,-6.45);
  group.add(ch);
  const lecturer = { ch, x:0, z:-6.45, rot:0, phase:0, pose:'stand', act:'lecture' };
  let label, instructor, lastCount = -1;
  function teach(code) {
    const next = lecturerFor(code);
    if (next === instructor) return;
    instructor = next;
    applyCharacterAppearance(ch,npcLook(next.gender,next.look));
    if (label) {
      group.remove(label);
      label.material?.map?.dispose();
      label.material?.dispose();
    }
    label = textSprite(next.short, { h:.24, bg:'rgba(0,65,58,.94)' });
    group.add(label);
  }
  teach();
  const {x,z} = studentSeat;
  return {
    group, teach, fixture: ['lecture-seat',x,z,180],
    update(n,t,dt) {
      if (n !== lastCount) {
        crowd.forEach((mesh,i) => { mesh.count = Math.max(0,Math.ceil((n-i)/4)); });
        lastCount = n;
      }
      animate(lecturer,t,dt);
      // Pace within the board, keeping clear of the lectern and the side wall.
      ch.position.x = (lecturer.off || 0) * .58;
      label.position.set(ch.position.x,2.02,ch.position.z);
    },
    frame(camera, yaw, distance, pitch, aisle) {
      // Vertical FOV is fixed, so portrait view needs a little more distance.
      // Preserve the player's relative zoom and orbit controls.
      distance *= Math.max(1, .62 / camera.aspect);
      const px = aisle?.x ?? x, pz = aisle?.z ?? z;
      const blend = Math.min(1,(pz-z)/4);
      // Gradually lower the camera toward the board as the student walks back.
      pitch = Math.max(.08,pitch - (camera.aspect < .8 ? .3 : .14)*blend);
      const r = distance * Math.cos(pitch);
      camera.position.set(px-Math.sin(yaw)*r,1.15+distance*Math.sin(pitch),pz-Math.cos(yaw)*r);
      camera.lookAt(px*.24,1,pz-.8-1.5*blend);
    },
    dispose() { crowd.forEach(mesh => mesh.dispose()); }
  };
}
