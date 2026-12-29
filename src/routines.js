import * as THREE from 'three';
import { animateEmote, animateWalk, poseSit, posePrayer } from './character.js';

// The station a room's name label leads to: the closest one inside that room, never across a wall.
// Taps on the floor do not use this; they simply walk there.
export function roomStation(floor, { x, z }) {
  const room = floor.rooms.find(({ rect: [a,b,c,d] }) => x >= a && x <= c && z >= b && z <= d);
  // Open spaces (corridors, yards, pitches, the plaza) are for walking around freely.
  if (!room || room.small || /corridor|passage|stairs|yard|track|pitch|plaza|lawn|square|street|alley/i.test(room.name)) return null;
  const [a,b,c,d] = room.rect;
  const distance = s => Math.hypot(s.at[0] - x, s.at[1] - z);
  return floor.stations.filter(({ at: [u,v] }) => u >= a && u <= c && v >= b && v <= d)
    .sort((l,r) => distance(l) - distance(r))[0] || null;
}

export function routineKind(a) {
  const l = a.label || '';
  if (a.touch) return a.pose === 'lie' ? 'sleep' : a.pose; // see touch.js
  if (a.bath || /\b(bath|shower)\b/i.test(l)) return 'bath';
  if (/\btoilet\b/i.test(l)) return 'toilet';
  if (/\bpray|salah|jumu'ah/i.test(l)) return 'pray';
  if (a.sleep || /\b(nap|sleep|doze)\b/i.test(l)) return 'sleep';
  if (/\bcook|catering/i.test(l)) return 'cook';
  if (a.fx?.hunger > 0 || /\b(eat|snack)\b/i.test(l)) return 'eat';
  if (/gym|football|\bjog|workout/i.test(l)) return 'exercise';
  if (/dance|jam session|party|club night/i.test(l)) return 'dance';
  if (/phone|nollywood/i.test(l)) return 'phone';
  if (a.read || a.test || a.lecture || /study|\bread|exam|writing|coding|lecture|assignment|write/i.test(l)) return 'study';
  if (/gist|chat|talk|hang out|friends|visit/i.test(l)) return 'talk';
  return 'interact';
}

// Each dining table has two chairs. Walk up alongside one, never through the table.
export function diningSeat(floor, station, start, nav, occupied) {
  const tables = floor.items.filter(i => i[0] === 'dtable' && (i[4] === 'dine' || i[4] === 'cook'));
  const choices = [];
  for (const table of tables) for (const side of [-1,1]) {
    const x = table[1], z = table[2] + side * .75;
    if (occupied(x,z)) continue;
    for (const dx of [-.95,.95]) {
      const approach = { x: x + dx, z };
      if (!nav.walkable(approach) || occupied(approach.x,z)) continue;
      choices.push({ table, approach, fixture: ['dining-seat',x,z,side < 0 ? 0 : 180],
        distance: Math.hypot(approach.x-start.x,z-start.z) });
    }
  }
  choices.sort((a,b) => Number(b.table === station.fixture) - Number(a.table === station.fixture) || a.distance-b.distance);
  // A path can end on a nearby grid square when a table blocks the final step.
  return choices.find(({ approach }) => {
    const end = nav.path(start,approach)?.at(-1);
    return end && end.x === approach.x && end.z === approach.z;
  });
}

export function fixtureFor(floor, station, kind) {
  if (!station) return null;
  const objects = floor.items.filter(i => i[4] === station.id);
  // In the club's VIP lounge you sit on the big sofa at the back.
  if (station.id === 'vip') { const s = objects.find(i => i[0] === 'vipsofa' && !i[3]); if (s) return ['sofa', s[1] + .55, s[2] + .04, 0]; }
  // One roommate uses the armchair, leaving the cushion nearest the door free.
  if (station.id === 'gist' && (kind === 'phone' || kind === 'talk')) {
    const sofa = objects.find(i => i[0] === 'sofa');
    if (sofa) return ['sofa', sofa[1] + .45, sofa[2] - .08, sofa[3]];
  }
  const wanted = { bath: /^shower$/, toilet: /^(wc|booth)$/, sleep: /^(own:|hbed|bed|bunk)/, study: /^own:(plasticchair|armchair)/, pray: /^mat$/ };
  const matches = objects.filter(i => wanted[kind]?.test(i[0]));
  if (matches.includes(station.fixture)) return station.fixture;
  const distance = i => Math.hypot(i[1] - station.at[0], i[2] - station.at[1]);
  return matches.sort((a,b) => distance(a) - distance(b))[0] || null;
}

// All props live with the interior. A fully clothed avatar stays behind an opaque
// camera-facing mosaic, including in the map view and exported snapshots.
export function makeRoutine(player, box) {
  const { rig, bagG } = player.userData.body;
  const { armL, armR, legL, legR } = player.userData.limbs;
  const { elbowL, elbowR, kneeL, kneeR } = player.userData.joints;
  const head = player.userData.appearanceParts.head;
  const joints = [armL, armR, legL, legR, elbowL, elbowR, kneeL, kneeR, head, rig];
  const props = {};
  for (const name of ['study','eat','cook','phone']) {
    props[name] = new THREE.Group(); props[name].visible = false; rig.add(props[name]);
  }
  function part(group, size, pos, color) {
    const mesh = box(...size, color);
    mesh.position.set(...pos); group.add(mesh); return mesh;
  }
  for (const side of [-1,1]) {
    const page = new THREE.Group(); props.study.add(page); page.rotation.z = side * 0.16;
    part(page, [0.27,0.045,0.36], [side*0.135,0,0], '#226958');
    part(page, [0.25,0.025,0.34], [side*0.13,0.03,0], '#fff5d8');
    for (let i=0;i<5;i++) part(page,[0.16,0.003,0.009],[side*0.13,0.044,0.1-i*0.045],'#727984');
  }
  props.study.rotation.x = -0.5;
  const pen = part(props.study,[.018,.22,.018],[.12,.15,.03],'#183c87');
  pen.rotation.z = -.32; pen.visible = false;
  for (const name of ['cook','eat']) {
    const pot = name === 'cook';
    part(props[name], [0.42,pot ? 0.24 : 0.08,0.33], [0,0,0], pot ? '#455564' : '#f4f3ed');
    part(props[name], [0.36,0.06,0.28], [0,pot ? 0.12 : 0.05,0], '#e59336');
  }
  const spoon = part(props.cook, [0.035,0.42,0.035], [0,0.29,0], '#a96b35');
  part(props.phone,[0.17,0.3,0.03],[0,0,0],'#172133');
  part(props.phone,[0.14,0.25,0.01],[0,0,-0.016],'#6dcff4');
  const colors = new Uint8Array(8*10*4);
  for (let i=0;i<80;i++) {
    const n = ((i*73 + i*i*19) % 97);
    colors.set([47+n,103+n,113+n,255], i*4);
  }
  const texture = new THREE.DataTexture(colors,8,10);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter; texture.needsUpdate = true;
  const screen = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false, depthWrite: false }));
  screen.visible = false; screen.renderOrder = 10000;
  screen.scale.set(2.15,2.35,1); player.add(screen);
  let current = null, lastPixelFrame = -1;
  function finish() {
    if (!current) return;
    current.scene?.dispose();
    joints.forEach((joint,i) => joint.rotation.copy(current.rotations[i]));
    rig.position.copy(current.position); bagG.visible = current.bag;
    player.rotation.y = current.yaw;
    screen.visible = false;
    for (const g of Object.values(props)) g.visible = false;
    current = null;
  }
  // `scene` (scenes.js) moves the whole body, its props and the friends taking part.
  function start(kind, until, fixture, scene) {
    finish();
    current = { kind, until, fixture, started: Date.now(), yaw: player.rotation.y,
      rotations: joints.map(j => j.rotation.clone()), position: rig.position.clone(), bag: bagG.visible };
    if (scene) { current.scene = scene; current.last = Date.now(); if (scene.layout.sit) bagG.visible = false; return; }
    if (props[kind]) props[kind].visible = true;
    if (['bath','sleep','toilet','pray'].includes(kind) || (kind === 'study' && fixture) || ['sofa','dining-seat','seat'].includes(fixture?.[0])) bagG.visible = false;
  }
  function update(now) {
    if (!current || now >= current.until) { finish(); return false; }
    if (current.scene) {
      const t = Math.max(0, (now - current.started) / 1000), dt = Math.min(.1, Math.max(0, (now - current.last) / 1000)); current.last = now;
      const from = player.position.clone(); current.scene.update(t, dt, player);
      player.position.lerpVectors(from, player.position.clone(), THREE.MathUtils.smoothstep(Math.min(t, (current.until - now) / 1000), 0, .6));
      return true;
    }
    const { kind, fixture: f } = current;
    const t = Math.max(0, (now - current.started)/1000), wave = Math.sin(t*3), breath = Math.sin(t*1.7);
    const h = rig.scale.y, scale = player.scale.y * h;
    const origin = player.position.clone();
    for (const j of joints.slice(0,8)) j.rotation.set(0,0,0);
    rig.position.y = 0.009*breath;
    const lecture = f?.[0] === 'lecture-seat';
    const seat = f?.[0] === 'seat', sofa = f?.[0] === 'sofa' || seat, dining = f?.[0] === 'dining-seat';
    if (f) {
      player.position.x = f[1]; player.position.z = f[2]; player.rotation.y = (f[3] || 0)*Math.PI/180;
    }
    if (sofa || dining) poseSit(player);
    if (kind === 'bath' || kind === 'toilet') {
      const sitting = kind === 'toilet';
      if (sitting) { poseSit(player); rig.position.y = 0.46/player.scale.y - h; head.rotation.x = 0.16+0.04*breath; }
      else {
        armL.rotation.x = -1.9+0.55*wave; armR.rotation.x = -1.9-0.55*wave;
        elbowL.rotation.x = elbowR.rotation.x = -1.5;
        rig.rotation.y = 0.2*wave;
      }
      // Refresh at a low rate so the bath reads as running water even under cover.
      const frame = Math.floor(t * (sitting ? 2 : 7));
      if (lastPixelFrame !== frame) {
        for (let i = 0; i < 80; i++) {
          const n = ((i * 73 + (i - 8 * frame) ** 2 * 19) % 97);
          colors.set([47 + n, 103 + n, 113 + n, 255], i * 4);
        }
        texture.needsUpdate = true;
        lastPixelFrame = frame;
      }
      if (f?.[0] === 'wc') { player.position.x += 0.05; player.position.z -= 0.25; }
      screen.visible = true;
      screen.position.y = sitting ? 0.78 : 1.04;
    } else if (kind === 'sleep' && f) {
      // Centre the hips on the mattress, with the head towards its pillow.
      const yaw = player.rotation.y;
      player.position.x += Math.sin(yaw)*scale; player.position.z += Math.cos(yaw)*scale;
      player.position.y += (f[0] === 'own:mattress' ? 0.30 : 0.64) + 0.15;
      rig.rotation.x = -Math.PI/2;
      armL.rotation.x = -0.35; elbowL.rotation.x = -1.8;
      head.rotation.y = 0.24; kneeR.rotation.x = 0.28; legR.rotation.x = -0.18;
    } else if (kind === 'sleep') {
      poseSit(player); head.rotation.x = 0.52 + 0.04*breath;
      rig.position.y = -0.33;
    } else if (kind === 'study' || kind === 'phone') {
      if (f && !sofa) { poseSit(player); if (!lecture) player.rotation.y += Math.PI; }
      armL.rotation.x = armR.rotation.x = -0.65;
      elbowL.rotation.x = -1.52; elbowR.rotation.x = -1.43 + 0.12*wave;
      const writing = lecture && Math.sin(t*.88) > -.35;
      head.rotation.x = lecture && !writing ? .04 : .31;
      head.rotation.y = .12*breath;
      pen.visible = writing;
      props.study.rotation.x = lecture ? -.04 : -.5;
      if (writing) {
        pen.position.x = .12 + .065*Math.sin(t*5);
        pen.position.z = .03 + .04*Math.sin(t*2);
        elbowR.rotation.x += .09*Math.sin(t*10);
      }
      props[kind].position.set(0,kind === 'study' ? 1.4 : 1.55,0.46);
    } else if (kind === 'cook' || kind === 'eat') {
      const bite = (1+Math.sin(t*2.7))/2;
      props[kind].position.set(-0.08,1.24,0.48);
      armL.rotation.x = -0.65; elbowL.rotation.x = -1.1;
      armR.rotation.x = -0.92; armR.rotation.z = -0.38;
      if (kind === 'cook') {
        spoon.position.x = 0.1*wave; spoon.position.z = 0.08*Math.cos(t*3);
        spoon.rotation.z = -0.32; elbowR.rotation.x = -0.92+0.25*wave;
      } else { elbowR.rotation.x = -0.95-1.45*bite; armR.rotation.x -= 0.34*bite; head.rotation.x = 0.18*bite; }
    } else if (kind === 'sit') {
      // Hands on the thighs, looking around the room.
      armL.rotation.x = armR.rotation.x = -.62; elbowL.rotation.x = elbowR.rotation.x = -.55;
      head.rotation.y = .5*Math.sin(t*.45); head.rotation.x = .05*breath;
    } else if (kind === 'look') {
      armL.rotation.x = -.35; elbowL.rotation.x = -1.7; armL.rotation.z = -.12; // hand on the hip
      armR.rotation.x = -.08*wave; head.rotation.x = .1*Math.sin(t*.8); head.rotation.y = .22*Math.sin(t*.6);
    } else if (kind === 'drink') {
      const sip = (1+Math.sin(t*1.8))/2; armR.rotation.x = -.9-.35*sip; elbowR.rotation.x = -1.2-.95*sip; armR.rotation.z = -.2; head.rotation.x = -.22*sip;
    } else if (kind === 'exercise') {
      animateWalk(player,t*9,1); rig.position.y = 0.08*Math.abs(Math.sin(t*9));
      elbowL.rotation.x = elbowR.rotation.x = -1.4;
    } else if (kind === 'dance') animateEmote(player,'dance',t);
    else if (kind === 'pray') { posePrayer(player, t); if (f) player.rotation.y = (f[3] || 0) * Math.PI / 180; }
    else {
      armR.rotation.x = -0.7 - 0.38*wave; elbowR.rotation.x = -0.86;
      armL.rotation.x = -0.3; elbowL.rotation.x = -0.5+0.3*breath;
      head.rotation.x = 0.08*breath;
      if (kind === 'talk') armR.rotation.z = 0.35+0.24*wave;
    }
    if (f) {
      const blend = THREE.MathUtils.smoothstep(Math.min(t, (current.until - now) / 1000), 0, 0.65);
      player.position.lerp(origin, 1 - blend);
      if (kind === 'sleep') {
        rig.rotation.x *= blend;
        current.blend = blend;
      }
      if (kind === 'study' || sofa || dining) {
        // Turn toward the seat before lowering onto the seat. Reverse on completion.
        const turn = THREE.MathUtils.smoothstep(blend, 0, .75);
        const sit = THREE.MathUtils.smoothstep(blend, .25, 1);
        const delta = player.rotation.y - current.yaw;
        player.rotation.y = current.yaw + Math.atan2(Math.sin(delta), Math.cos(delta)) * turn;
        const seatedHip = ((seat ? f[4] : dining || lecture ? 0.475 : sofa ? 0.55 : 0.57) + 0.07) / player.scale.y; // Cushion top plus hip clearance.
        rig.position.y = THREE.MathUtils.lerp(current.position.y, seatedHip - h, sit);
        if (lecture) {
          props.study.position.set(0, (.86/player.scale.y - rig.position.y)/h, .42/player.scale.y);
        }
        if (dining && kind === 'eat') {
          // Keep the plate above the tabletop regardless of student height.
          props.eat.position.y = THREE.MathUtils.lerp(1.24, (0.87 / player.scale.y - rig.position.y) / h, sit);
        }
        for (const joint of [legL,legR,kneeL,kneeR]) joint.rotation.x *= sit;
      }
    }
    return true;
  }
  function frameBed(target, distance, camera) {
    if (current?.kind !== 'sleep' || !current.fixture || !current.blend) return distance;
    // The lying rig pivots at the feet. Undo its horizontal offset for the camera.
    const offset = player.scale.y * rig.scale.y * current.blend;
    target.x -= Math.sin(player.rotation.y) * offset;
    target.z -= Math.cos(player.rotation.y) * offset;
    // Keep the full mattress in a portrait view even when the user had zoomed in.
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const fit = 1.2 / (Math.tan(halfFov) * Math.min(1, camera.aspect));
    return THREE.MathUtils.lerp(distance, Math.max(distance, fit), current.blend);
  }
  // What the camera should look at during a scene: between you and the board, ball or friends.
  function focus() { const L = current?.scene?.layout; if (!L || L.track || L.match) return null; if (L.x === undefined) return { x: player.position.x, z: player.position.z, sit: false };
    return { x: (player.position.x + L.x) / 2, z: (player.position.z + L.z) / 2, sit: L.sit }; }
  return { start, update, finish, focus, frameBed, active: () => !!current && Date.now() < current.until };
}
