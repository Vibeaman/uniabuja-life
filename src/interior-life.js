// Life inside buildings: what each person is doing (eating, reading, cheering, jogging, playing
// football, queueing, lecturing...) and the extra people that make a venue feel busy.
// People are rows [x, z, rotDeg, pose, role, act?, kit?]. `act` drives the animation each frame.
import * as THREE from 'three';
import { animateWalk } from './character.js';
import { SPORTS } from './interior-plans.js';

// What someone does by default, from the building, their pose and their role.
export function defaultAct(type, pose, role, i) {
  if (pose === 'walk' || pose === 'lie') return pose;
  if (pose === 'sit') {
    if (type === 'cafeteria') return 'eat';
    if (type === 'library') return 'read';
    if (type === 'faculty' || type === 'senate') return role === 'lecturer' ? 'idle' : 'write';
    if (type === 'sports') return 'cheer';
    if (type === 'hostel' || type === 'lodge') return i % 2 ? 'phone' : 'chat';
    return i % 3 === 0 ? 'phone' : 'idle';
  }
  if (role === 'cook') return 'cook';
  if (role === 'lecturer') return 'lecture';
  if (role === 'coach') return 'coach';
  if (['seller', 'clerk', 'librarian', 'nurse', 'porter', 'security', 'driver'].includes(role)) return 'idle';
  return i % 3 === 0 ? 'phone' : i % 3 === 1 ? 'chat' : 'idle';
}

const KIT = (topColor) => ({ top: 'jersey', topColor, bottom: 'shorts', bottomColor: topColor === 'white' ? 'navy' : 'black', full: 'none', bag: 'none', shoes: 'sneakers', shoeColor: 'black', hat: 'none', glasses: 'none' });
// Extra people for each venue's scene (added to the plan's own people).
export function extraPeople(type) {
  if (type === 'sports') return [
    // Five-a-side: four a side, and the two goalkeepers in the plan.
    [-12.5, 1.0, 90, 'stand', 'student', 'play', KIT('red')], [-12.0, 8.0, 90, 'stand', 'student', 'play', KIT('red')], [-8.0, 4.0, 90, 'stand', 'student', 'play', KIT('red')], [-6.6, 9.6, 90, 'stand', 'student', 'play', KIT('red')],
    [2.4, 1.2, 270, 'stand', 'student', 'play', KIT('white')], [2.0, 8.2, 270, 'stand', 'student', 'play', KIT('white')], [-2.2, 4.8, 270, 'stand', 'student', 'play', KIT('white')], [-3.6, -0.6, 270, 'stand', 'student', 'play', KIT('white')],
    // Joggers on the track.
    [-14.0, -8.5, 90, 'stand', 'student', 'jog'], [2.0, -8.5, 90, 'stand', 'student', 'jog'], [-5.0, -11.4, 90, 'stand', 'student', 'jog'],
    // Fans on the three stands, cheering, one row behind another.
    ...[[-.6, -1.6], [0, -.4], [.6, .6], [-.6, 3.0], [-.6, 4.4], [.6, 3.6], [.6, 6.2], [-.6, 9.0], [0, 10.4], [.6, 11.6]].map(([row, z]) => [SPORTS.standX + row, z, 270, 'sit', 'student', 'cheer']),
  ];
  if (type === 'cafeteria') return [
    // A queue at the food counter and someone walking a tray to the tables.
    [-4.4, -0.6, 180, 'stand', 'student', 'queue'], [-4.4, 0.1, 180, 'stand', 'student', 'queue'], [-4.4, 0.8, 180, 'stand', 'student', 'queue'],
    [-0.2, 2.9, 90, 'walk', 'student', 'walk'], [5.9, 3.0, 0, 'stand', 'student', 'chat'],
  ];
  if (type === 'library') return [[6.0, 0.5, 0, 'walk', 'student', 'walk'], [-1.5, 4.2, 90, 'stand', 'student', 'phone']];
  if (type === 'hostel') return [[2.6, 3.4, 270, 'stand', 'student', 'chat'], [1.6, 3.4, 90, 'stand', 'student', 'chat']];
  if (type === 'faculty') return [[6.2, -0.6, 90, 'walk', 'student', 'walk']];
  return [];
}

// Stand tiers in the sports complex: seat height by distance from the pitch.
export const onStands = (x) => x > SPORTS.standX - 1;
export const standSeat = (x) => (x < SPORTS.standX - .3 ? 0.36 : x < SPORTS.standX + .3 ? 0.76 : 1.16);

const ease = (x) => Math.max(0, Math.sin(x));
// Per-frame animation. p: { ch, act, x, z, rot, phase, ... }, t seconds, dt step, hype 0..1 (crowd excitement).
export function animate(p, t, dt, hype = 0) {
  const ch = p.ch, L = ch.userData.limbs, J = ch.userData.joints, head = ch.userData.appearanceParts?.head;
  if (!L) return;
  const ph = p.phase || 0, base = p.pose === 'sit' ? -0.35 : 0;
  const setArms = (l, r, el = p.pose === 'sit' ? -0.9 : -0.15, er = el) => { L.armL.rotation.x = l; L.armR.rotation.x = r; if (J) { J.elbowL.rotation.x = el; J.elbowR.rotation.x = er; } };
  const nod = (x) => { if (head) head.rotation.x = x; };
  switch (p.act) {
    case 'eat': { const k = ease(t * 1.6 + ph); setArms(base, -0.9 - 0.7 * k, -0.9, -1.4 - 0.6 * k); nod(0.15 + 0.1 * k); break; }
    case 'read': { setArms(-0.9, -0.9 - (Math.sin(t * 0.25 + ph) > 0.97 ? 0.5 : 0), -1.2, -1.2); nod(0.4 + Math.sin(t * 0.6 + ph) * 0.05); break; }
    case 'write': { setArms(-0.8, -0.85 + Math.sin(t * 9 + ph) * 0.05, -1.1, -1.2); nod(0.35 + Math.sin(t * 0.5 + ph) * 0.08); break; }
    case 'phone': { setArms(base, -1.3, p.pose === 'sit' ? -0.9 : -0.2, -1.5); nod(0.45); if (p.pose !== 'sit') ch.rotation.y = p.rot * Math.PI / 180 + Math.sin(t * 0.3 + ph) * 0.2; break; }
    case 'chat': {
      const k = Math.sin(t * 2.2 + ph);
      setArms(base + (k > 0.3 ? -0.4 * k : 0), base - 0.2 - 0.5 * ease(t * 1.7 + ph * 2), p.pose === 'sit' ? -0.9 : -0.6, p.pose === 'sit' ? -1.0 : -0.9);
      if (head) { head.rotation.y = Math.sin(t * 0.8 + ph) * 0.35; head.rotation.x = Math.sin(t * 1.3 + ph) * 0.06; }
      break;
    }
    case 'cook': { setArms(-0.9, -1.0 + Math.sin(t * 5 + ph) * 0.25, -0.6, -0.5); L.armR.rotation.z = Math.cos(t * 5 + ph) * 0.2; nod(0.25); break; }
    case 'cheer': {
      const up = hype > 0 ? hype : ease(t * 0.9 + ph) > 0.92 ? 1 : 0;
      setArms(base - 2.6 * up, base - 2.6 * up, p.pose === 'sit' ? -0.9 * (1 - up) : -0.2, p.pose === 'sit' ? -0.9 * (1 - up) : -0.2);
      L.armL.rotation.z = -0.3 * up; L.armR.rotation.z = 0.3 * up;
      ch.position.y = (p.baseY ?? ch.position.y) + (up ? Math.abs(Math.sin(t * 10 + ph)) * 0.08 : 0);
      if (head) head.rotation.x = -0.1 * up;
      break;
    }
    case 'spin': { setArms(-1.0 + Math.sin(t * 4 + ph) * 0.12, Math.sin(t * 0.5) > 0.7 ? -2.7 : -1.0 + Math.cos(t * 6) * 0.12, -0.7, -0.6); nod(0.12 + Math.abs(Math.sin(t * 5.5)) * 0.2); break; }
    case 'dance': {
      // Four ways of dancing, all on the same beat.
      const b = t * 5.9 + (ph % 1) * 0.6, way = Math.floor(ph / 1.7) % 4, s = Math.sin(b), up = Math.abs(s), slow = Math.sin(b / 2);
      const lift = ch.userData.stride ?? 1, leg = (l, r) => { L.legL.rotation.x = l * lift; L.legR.rotation.x = r * lift; if (J) { J.kneeL.rotation.x = Math.max(0, -l) * 1.8 * lift + 0.1; J.kneeR.rotation.x = Math.max(0, -r) * 1.8 * lift + 0.1; } };
      if (way === 0) { setArms(-0.9 - 0.5 * s, -0.9 + 0.5 * s, -1.2, -1.2); leg(-0.35 * Math.max(0, s), -0.35 * Math.max(0, -s)); }
      else if (way === 1) { setArms(-2.5 + 0.3 * s, -2.5 - 0.3 * s, -0.6, -0.6); leg(-0.18 * up, -0.18 * up); }
      else if (way === 2) { setArms(-0.4 + 0.4 * slow, -2.6 + 0.25 * s, -0.9, -0.4); leg(0.22 * slow, -0.22 * slow); }
      else { setArms(-1.3 + 0.25 * s, -1.3 + 0.25 * s, -1.0 - 0.5 * up, -1.0 - 0.5 * up); leg(-0.3 * Math.max(0, slow), -0.3 * Math.max(0, -slow)); }
      ch.position.y = (p.baseY ?? 0.04) + up * 0.05; ch.rotation.y = p.rot * Math.PI / 180 + slow * 0.35; nod(0.05 + up * 0.12);
      break;
    }
    case 'coach': { const k = Math.sin(t * 0.7 + ph) > 0.8; setArms(0, k ? -1.5 : 0, -0.1, k ? -0.1 : -0.2); ch.rotation.y = p.rot * Math.PI / 180 + Math.sin(t * 0.4 + ph) * 0.6; break; }
    case 'queue': {
      // Shuffle forward a little, then back to the end of the line.
      const cyc = ((t * 0.18 + ph * 0.1) % 1);
      ch.position.z = p.z - Math.min(cyc, 0.15) * 2;
      setArms(0, Math.sin(t * 0.5 + ph) * 0.1); nod(0.05);
      break;
    }
    case 'lecture': {
      // Pace in front of the class, stop to point at the board.
      const cyc = (t * 0.25 + ph) % (Math.PI * 2), walking = Math.sin(cyc) > -0.4;
      const a = p.rot * Math.PI / 180, side = a + Math.PI / 2, off = Math.sin(t * 0.25 * (walking ? 1 : 0) + ph) * 1.4;
      if (walking) { p.off = (p.off ?? 0) + dt * 0.6 * (p.dir ?? 1); if (Math.abs(p.off) > 1.4) p.dir = -(p.dir ?? 1); ch.position.x = p.x + Math.sin(side) * p.off; ch.position.z = p.z + Math.cos(side) * p.off; ch.rotation.y = side + ((p.dir ?? 1) > 0 ? 0 : Math.PI); animateWalk(ch, t * 6, 0.7); }
      else { ch.rotation.y = a + Math.PI; animateWalk(ch, 0, 0); setArms(0, -1.7, -0.1, -0.1); }
      void off;
      break;
    }
    case 'jog': {
      // Laps round the running track (SPORTS.track).
      const { x: cx, z: cz, rx, rz } = SPORTS.track; p.u = (p.u ?? (ph * 0.37) % 1) + dt * 0.26 / rx;
      const u = (p.u % 1) * Math.PI * 2;
      const nx = cx + Math.cos(u) * rx, nz = cz + Math.sin(u) * rz;
      ch.rotation.y = Math.atan2(nx - ch.position.x, nz - ch.position.z);
      ch.position.x = nx; ch.position.z = nz; animateWalk(ch, t * 14 + ph, 1);
      break;
    }
    case 'idle': default: {
      if (p.pose === 'stand') { ch.rotation.y = p.rot * Math.PI / 180 + Math.sin(t * 0.7 + ph) * 0.25; setArms(Math.sin(t * 0.9 + ph) * 0.05, -Math.sin(t * 0.9 + ph) * 0.05); }
      if (head) head.rotation.y = Math.sin(t * 0.5 + ph * 3) * 0.3;
    }
  }
}

// Five-a-side: a ball that rolls, gets kicked, and sometimes goes in. Players chase it.
// Returns { update(dt, t) → 'goal' | null, ball }.
export function football(g, players, scale) {
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }));
  ball.castShadow = true; g.add(ball);
  const { x1: X0, x2: X1, z1: Z0, z2: Z1 } = SPORTS.pitch, CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2, GOAL_Z = [CZ - 1.1, CZ + 1.1];
  const B = { x: CX, z: CZ, vx: 0, vz: 0, cool: 0 };
  const reset = () => Object.assign(B, { x: CX, z: CZ, vx: (Math.random() - 0.5) * 2, vz: (Math.random() - 0.5) * 2, cool: 0.6 });
  reset();
  players.forEach((p, i) => { p.team = i < players.length / 2 ? 0 : 1; p.home = { x: p.x, z: p.z }; });
  return {
    ball,
    // Someone can join a side for a while, and leave again.
    join: (p) => players.push(p), leave: (p) => { const i = players.indexOf(p); if (i >= 0) players.splice(i, 1); },
    update(dt, t) {
      let scored = null;
      B.x += B.vx * dt; B.z += B.vz * dt; B.vx *= Math.pow(0.55, dt); B.vz *= Math.pow(0.55, dt); B.cool -= dt;
      if (B.z < Z0 || B.z > Z1) { B.vz = -B.vz; B.z = Math.max(Z0, Math.min(Z1, B.z)); }
      const inMouth = B.z > GOAL_Z[0] && B.z < GOAL_Z[1];
      if (B.x < X0) { if (inMouth) scored = 'white'; else B.vx = Math.abs(B.vx); }
      if (B.x > X1) { if (inMouth) scored = 'red'; else B.vx = -Math.abs(B.vx); }
      if (scored) { reset(); return scored; }
      ball.position.set(B.x, 0.13, B.z); ball.rotation.x += B.vz * dt * 4; ball.rotation.z -= B.vx * dt * 4;
      // The nearest player on each team chases; the others hold their shape.
      for (const team of [0, 1]) {
        const mine = players.filter((p) => p.team === team);
        const chaser = mine.reduce((a, b) => (Math.hypot(b.ch.position.x - B.x, b.ch.position.z - B.z) < Math.hypot(a.ch.position.x - B.x, a.ch.position.z - B.z) ? b : a));
        for (const p of mine) {
          const tx = p === chaser ? B.x - (team ? -0.25 : 0.25) : (p.home.x * 0.6 + B.x * 0.4), tz = p === chaser ? B.z : (p.home.z * 0.7 + B.z * 0.3);
          const dx = tx - p.ch.position.x, dz = tz - p.ch.position.z, d = Math.hypot(dx, dz), speed = p === chaser ? 3.4 : 1.7;
          if (d > 0.08) { const s = Math.min(d, speed * dt); p.ch.position.x += dx / d * s; p.ch.position.z += dz / d * s; p.ch.rotation.y = Math.atan2(dx, dz); p.step = (p.step || 0) + dt * (p === chaser ? 15 : 8); animateWalk(p.ch, p.step, Math.min(1, d * 2)); }
          else { animateWalk(p.ch, p.step || 0, 0); p.ch.rotation.y = Math.atan2(B.x - p.ch.position.x, B.z - p.ch.position.z); }
          // Kick: send it towards the other goal with some spread.
          if (p === chaser && B.cool <= 0 && Math.hypot(p.ch.position.x - B.x, p.ch.position.z - B.z) < 0.38) {
            const gx = team ? X0 - 0.3 : X1 + 0.3, gz = CZ + (Math.random() - 0.5) * 4, dx2 = gx - B.x, dz2 = gz - B.z, d2 = Math.hypot(dx2, dz2);
            const power = 4.5 + Math.random() * 5; B.vx = dx2 / d2 * power; B.vz = dz2 / d2 * power + (Math.random() - 0.5) * 2; B.cool = 0.45;
          }
        }
      }
      void t; void scale;
      return null;
    },
  };
}
