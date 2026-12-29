import { openVenue, studentStops } from './campus-day.js';
// Students walking between campus buildings outside.
import { makeCharacter, animateWalk, poseSit, applyCharacterAppearance } from './character.js';
import { makeLabel, makeKeke, roadRoute, keepRight } from './world.js';
import { STUDENTS } from './students.js';
import { lookFor } from './wardrobe.js';

// The twenty students (students.js) walk around campus: a man and a woman in each pair.
const SHIRTS = ['#c0392b', '#2980b9', '#8e44ad', '#f39c12', '#16a085', '#d35400', '#2c3e50', '#e84393', '#00b894', '#fdcb6e', '#6c5ce7', '#e17055'];
// A mix of builds, heights and hairstyles so the campus looks like real people.
const BUILDS = ['average', 'slim', 'athletic', 'curvy', 'plus', 'average', 'slim'];
const HEIGHT_MIX = ['average', 'tall', 'short', 'average', 'tall'];
const HAIRS = ['short', 'braids', 'afro', 'locs', 'fade', 'boxbraids', 'puff', 'cornrows', 'twists', 'ponytail', 'bun', 'bald', 'bantu', 'long', 'bob'];
// Varied clothes: everyday wear for most, native and formal wear for some.
const TOPS = ['tee', 'polo', 'shirt', 'hoodie', 'jersey', 'blouse', 'sweatshirt', 'singlet', 'jacket', 'tee', 'denimjacket', 'overshirt', 'varsity', 'peplum', 'dashiki', 'cardigan', 'blazer', 'turtleneck', 'tunic'];
const BOTTOMS = ['jeans', 'joggers', 'trousers', 'sweatpants', 'shorts', 'skirt', 'jeans', 'longskirt', 'cargo', 'palazzo', 'baggy', 'pleated', 'suittrousers'];
const FULLS = ['none', 'none', 'none', 'senator', 'none', 'gown', 'none', 'agbada', 'none', 'iro', 'none', 'buba', 'none', 'suit', 'jalabiya', 'none', 'abaya', 'none', 'isiagu', 'none', 'daydress', 'none', 'jumpsuit', 'none', 'boubou', 'none', 'dungarees'];
const PAL = ['black', 'white', 'navy', 'royal', 'green', 'red', 'maroon', 'mustard', 'orange', 'pink', 'purple', 'grey', 'olive', 'sky', 'cream', 'khaki', 'denim', 'brown'];
export const npcClothes = (i) => ({
  top: TOPS[i % TOPS.length], bottom: BOTTOMS[(i * 3) % BOTTOMS.length], full: FULLS[(i * 5) % FULLS.length],
  topColor: PAL[(i * 7) % PAL.length], bottomColor: ['denim', 'black', 'grey', 'navy', 'khaki', 'olive'][i % 6], fullColor: PAL[(i * 11) % PAL.length],
  pattern: ['plain', 'plain', 'ankara', 'plain', 'adire', 'plain', 'asooke', 'plain', 'check', 'plain', 'floral'][(i * 3) % 11],
  shoes: ['sneakers', 'slides', 'sandals', 'loafers', 'boots', 'heels', 'sneakers'][i % 7], shoeColor: ['white', 'black', 'brown', 'red', 'navy'][(i * 2) % 5],
  bag: ['backpack', 'none', 'sling', 'tote', 'laptop', 'handbag', 'backpack'][(i * 5) % 7], bagColor: PAL[(i * 13 + 3) % PAL.length],
  tattoo: ['none', 'none', 'none', 'forearm', 'none', 'wrist', 'none', 'neck'][i % 8],
});
export const npcFace = (i) => ({
  marks: ['none', 'none', 'none', 'none', 'pele', 'none', 'none', 'abaja', 'none', 'beauty'][i % 10],
  beard: ['none', 'none', 'beard', 'none', 'moustache', 'goatee', 'none', 'stubble'][i % 8], glasses: ['none', 'none', 'round', 'none', 'square', 'none', 'none', 'shades', 'none'][i % 9],
  earrings: ['none', 'studs', 'none', 'hoops'][i % 4], hat: ['none', 'none', 'none', 'cap', 'none', 'none', 'gele', 'none', 'kufi', 'none', 'beanie'][i % 11],
  eyes: ['round', 'almond', 'big', 'narrow'][i % 4], nose: ['medium', 'wide', 'small', 'long'][(i * 3) % 4], lips: ['natural', 'full', 'smile', 'natural', 'red'][i % 5], faceShape: ['oval', 'round', 'long', 'square'][(i * 5) % 4],
  brows: ['natural', 'bold', 'thin', 'arched'][(i * 7) % 4], hairColor: ['black', 'black', 'darkbrown', 'black', 'auburn', 'black', 'burgundy', 'black', 'blonde'][i % 9],
});
const SKINS = ['#8d5524', '#6b3e1f', '#a0672f', '#5a3418', '#c68642'];
export const LINES = [
  'Mama Gate turned back three guys with dada this morning. One of them was crying.',
  'If you have braids, enter school before 7 or during her lunch break. Thank me later.',
  'The Gwags school bus was so full this morning, I stood the whole way.',
  'Keke from Iddo dropped me at the gate and Mama Gate was already looking at my hair.',
  'Giri people, Mama Gate is waiting for you at the gate o!',
  'Somebody said Mama Gate has been at that gate since before the gate was built.',
  'Have you seen the new timetable?', 'Abeg, do you have the past questions?', 'The cafeteria jollof is on point today.',
  'NEPA took light in our block again.', 'Are you going for the SUG meeting?', 'This lecturer no dey play with attendance o.',
  "Let's do group study at the library later.", 'Keke fare to Gwagwalada don increase again!', 'Test is coming and I never read anything.',
  'Football at the sports complex by 5pm?', 'Omo, sapa has finished me this week.', 'Who get carryover for GST? Na me o.',
  'How far? Wetin dey happen for your department?', 'Our course rep don post another dues for the group chat.',
  'No water for hostel again. I don tire.', 'You be JJC? Freshers dey always lost for this campus.',
  'ASUU fit strike again this session, e no go surprise me.', 'Make we go chop for cafeteria, I dey hungry die.',
  'Departmental week dinner na this Friday, you don get outfit?', 'Keke guys don increase fare to Gwagwalada again.',
];

// A look for a non-player character that fits their gender, with varied clothes.
const MALE_SWAP = { blouse: 'shirt', skirt: 'trousers', longskirt: 'trousers', gown: 'senator', iro: 'buba', abaya: 'jalabiya', heels: 'loafers', handbag: 'sling', peplum: 'polo', palazzo: 'cargo', pleated: 'jorts', daydress: 'none', jumpsuit: 'tracksuit', boubou: 'kaftan' };
const FEMALE_SWAP = { agbada: 'gown', senator: 'iro', jalabiya: 'abaya', singlet: 'blouse', isiagu: 'george', kaftan: 'maxidress' };
export function npcLook(gender, i) {
  let r = (i * 2654435761 + 12345) >>> 0;
  const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296);
  const base = lookFor(gender, rnd), c = { ...npcClothes(i) }, swap = gender === 'female' ? FEMALE_SWAP : MALE_SWAP;
  for (const k of ['top', 'bottom', 'full', 'shoes', 'bag']) if (swap[c[k]]) c[k] = swap[c[k]];
  return { ...base, ...c };
}

export function createCampusNpcs(scene, world, nav) {
  const locations = new Map(world.locations.map(l => [l.id, l]));
  return STUDENTS.map(({ name, gender, look, home }, i) => {
    const mesh = makeCharacter(), pair = i >> 1;
    applyCharacterAppearance(mesh, look);
    const label = makeLabel(name, { size: 40, scale: 0.4, depthTest: true });
    label.position.y = 2.7;
    mesh.add(label);
    const loc = locations.get(pair === 7 ? 'keke' : home);
    const p = loc.doorPoint;
    mesh.position.set(p.x + (i % 2 ? .6 : -.6), 0, p.z);
    if (!nav.free(mesh.position)) mesh.position.set(p.x, 0, p.z);
    scene.add(mesh);
    return { name, gender, mesh, label, home, pair, i, locations, nav, loc,
      pause: 0, phase: 0, chatCooldown: 0, speed: 2.45 + pair * .07 };
  });
}

export function lerpAngle(a, b, t) {
  const d = ((((b - a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
  return a + d * t;
}

function plan(n, d) {
  let stops = studentStops(n.pair, d, n.home);
  const shelter = d.rain && !d.night;
  if (shelter) {
    const p = n.mesh.position;
    const dist = l => Math.hypot(p.x - l.doorPoint.x, p.z - l.doorPoint.z);
    const nearest = [...n.locations.values()].filter(l => ['faculty','hostel','sug','cafeteria','library','market','keke'].includes(l.actions) && openVenue(l.id, d.minute)).sort((a,b) => dist(a) - dist(b))[0];
    stops = [nearest.id];
  }
  n.stops = stops;
  n.leg = 0;
  n.wait = shelter || n.pair === 7 ? 0 : n.pair * .55;
  n.queue = null;
  n.route = null;
  n.served = false;
  n.slot = n.i - (d.session ? 6 : 0);
  n.shelter = shelter;
  if (shelter && !n.mesh.visible) n.wait = Infinity;
  if (d.night && (!n.started || !n.mesh.visible)) {
    const p = n.locations.get(n.home).doorPoint;
    n.mesh.position.set(p.x, 0, p.z);
    n.loc = n.locations.get(n.home);
    n.mesh.visible = false;
    n.wait = Infinity;
  }
  n.started = true;
}

function depart(n) {
  const id = n.stops[n.leg], to = n.locations.get(id);
  const target = { ...to.doorPoint };
  const queue = !n.shelter && (id === 'cafeteria' || id === 'keke');
  if (queue && id === 'keke') {
    // Queue on the park side of the road, just outside the entrance.
    target.z += n.i % 2 ? .65 : -.65;
  } else if (queue) {
    target.x += to.door[0] * n.slot * 1.05;
    target.z += to.door[1] * n.slot * 1.05;
  } else target.x += n.i % 2 ? .57 : -.57;
  const route = n.nav.route(n.mesh.position, target) || n.nav.route(n.mesh.position, to.doorPoint);
  if (!route) { n.wait = 4; return; }
  n.mesh.visible = true;
  n.route = route;
  n.loc = to;
  n.line = n.shelter ? 'Ah, this rain! Make we find cover.' : id === 'keke' ? 'One more passenger, we move!'
    : id === 'cafeteria' ? 'Hope they still have dodo.' : id === 'sports' ? 'Come play five-a-side with us!'
    : to.actions === 'faculty' ? 'Abeg, save me a seat.' : null;
}

// Someone who wants you walks up, stops in front of you and waits a little.
export const canCall = (n) => n.mesh.visible && !n.aboard && !n.queue && !n.call && !(n.pause > 0);
export function callOver(n, text, wait = 16) {
  const bubble = makeLabel(text, { size: 34, scale: .4, depthTest: true, bg: '#7a4a1e' });
  bubble.position.y = 2.9; n.label.visible = false; n.mesh.add(bubble); n.route = null; n.call = { bubble, wait, walk: 14, again: 0, near: false };
}
export function endCall(n) {
  if (!n.call) return;
  const { bubble } = n.call; n.mesh.remove(bubble); bubble.material.map.dispose(); bubble.material.dispose();
  n.call = null; n.route = null; n.wait = 1.2;
}
function comeOver(n, dt, player) {
  const c = n.call, p = n.mesh.position, far = Math.hypot(player.position.x - p.x, player.position.z - p.z);
  c.near = far < 2.3;
  if (c.near) { c.wait -= dt; c.path = null; n.mesh.rotation.y = lerpAngle(n.mesh.rotation.y, Math.atan2(player.position.x - p.x, player.position.z - p.z), 1 - .8 ** (60 * dt)); animateWalk(n.mesh, n.phase, 0); return; }
  c.walk -= dt; c.again -= dt;
  if (!c.path?.length || c.again <= 0) { c.again = 1.4; c.path = n.nav.route(p, player.position) || []; }
  if (!c.path.length) return animateWalk(n.mesh, n.phase, 0);
  const t = c.path[0], dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz), step = Math.min(d, 3.4 * dt);
  if (d) { p.x += dx / d * step; p.z += dz / d * step; n.mesh.rotation.y = lerpAngle(n.mesh.rotation.y, Math.atan2(dx, dz), 1 - .8 ** (60 * dt)); n.phase += step * 3.2; animateWalk(n.mesh, n.phase, 1); }
  if (step >= d) c.path.shift();
}

function updateNpc(n, dt, player, camera, day) {
  if (n.chatCooldown > 0) n.chatCooldown -= dt;
  if (n.aboard) return;
  if (n.call) { n.label.visible = false; return comeOver(n, dt, player); }
  n.label.visible = n.mesh.position.distanceTo(player.position) < 18 && n.mesh.position.distanceTo(camera.position) > 6;
  if (n.pause > 0) { n.pause -= dt; animateWalk(n.mesh, n.phase, 0); return; }
  if (day !== n.day) {
    n.day = day;
    const key = day.rain ? 'rain' : studentStops(n.pair, day, n.home).join('/');
    if (n.key !== key) { n.key = key; plan(n, day); }
  }
  if (n.wait > 0) {
    n.wait -= dt;
    animateWalk(n.mesh, n.phase, 0);
    if (n.wait <= 0 && n.queue === 'cafeteria') {
      n.queue = null;
      // Walk up to the counter instead of disappearing at the back of the line.
      n.route = n.nav.route(n.mesh.position, n.loc.doorPoint);
      n.served = true;
      if (!n.route) { n.mesh.visible = false; n.wait = 20; n.served = false; }
    }
    return;
  }
  if (!n.route) depart(n);
  if (!n.route) return;
  const t = n.route[0], p = n.mesh.position;
  const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz);
  const speed = n.speed * (n.shelter ? 1.85 : day.session && n.pair < 3 && !n.leg ? 1.32 : 1);
  const step = Math.min(d, speed * dt);
  if (d) {
    p.x += dx / d * step;
    p.z += dz / d * step;
    n.mesh.rotation.y = lerpAngle(n.mesh.rotation.y, Math.atan2(dx, dz), 1 - .8 ** (60 * dt));
    n.phase += step * 3.2;
    animateWalk(n.mesh, n.phase, 1);
  }
  if (step < d) return;
  n.route.shift();
  if (n.route.length) return;
  n.route = null;
  if (n.served) {
    n.mesh.visible = false;
    n.served = false;
    n.wait = 20;
    return;
  }
  n.leg = (n.leg + 1) % n.stops.length;
  if (n.stops.length > 1 && ['cafeteria','keke'].includes(n.loc.id)) {
    n.queue = n.loc.id;
    n.mesh.rotation.y = n.queue === 'keke' ? Math.PI / 2 : Math.atan2(-n.loc.door[0], -n.loc.door[1]);
    n.wait = n.queue === 'keke' ? Infinity : 6 + n.slot * 2;
  } else {
    n.mesh.visible = false;
    n.wait = n.stops.length === 1 ? Infinity : 16 + n.pair * 3;
  }
}

// Reuse a single nearby exchange so the camera never fills with speech bubbles.
function conversation(scene, students) {
  const lines = [
    ['You get the notes?', 'I go send am.'], ['Jollof or beans?', 'Jollof, abeg!'],
    ['You dey come pitch?', 'Save a spot for me!'], ['How far?', 'We dey manage!'],
  ].map(pair => pair.map(text => {
    const bubble = makeLabel(text, { size: 32, scale: .38, depthTest: true, bg: '#064e48' });
    bubble.visible = false;
    scene.add(bubble);
    return bubble;
  }));
  let time = 0, active, speech, bubble;
  return (dt, player, day) => {
    if (bubble) bubble.visible = false;
    time -= dt;
    if (time <= 0) {
      time = 1;
      if (day.rain || day.night) return;
      active = students.find(n => n.i % 2 === 0 && n.pair < 7 && n.route && n.mesh.visible &&
        n.mesh.position.distanceTo(player.position) < 12 && n.mesh.position.distanceTo(students[n.i + 1].mesh.position) < 2.8);
      if (!active) return;
      speech = lines[active.loc.id === 'cafeteria' ? 1 : active.loc.id === 'sports' ? 2 : active.loc.id === day.session?.venue ? 0 : 3];
      time = 19;
    }
    if (time < 15 || !active || day.rain || day.night) return;
    const turn = time < 17 ? 1 : 0, speaker = students[active.i + turn];
    if (!speaker.mesh.visible || speaker.mesh.position.distanceTo(player.position) > 15) return;
    bubble = speech[turn];
    bubble.position.copy(speaker.mesh.position);
    bubble.position.y += 3.45;
    bubble.visible = true;
  };
}

function seat(cab, mesh, x, z) {
  cab.add(mesh);
  mesh.scale.setScalar(.72);
  mesh.rotation.y = 0;
  mesh.position.set(x, .79 + poseSit(mesh) * .72, z);
}

// One shuttle on the central avenue. Only the two park regulars ride it.
// Its passengers use the same navigation grid as everyone else after alighting.
export function campusTraffic(scene, students) {
  const cab = makeKeke();
  const chat = conversation(scene, students);
  seat(cab, makeCharacter({ shirt: '#065f46', bag: '#063f38' }), 0, .44);
  scene.add(cab);
  // Return on the other side of the road. Turn across the lanes only at the stops.
  const locations = students[0].locations;
  const road = roadRoute(locations.get('keke').doorPoint, locations.get('science').doorPoint);
  const outbound = keepRight(road), inbound = keepRight([...road].reverse());
  const route = [inbound.at(-1), ...outbound, ...inbound.slice(0, -1)];
  const drop = outbound.length + 1;
  cab.position.set(route[0].x, 0, route[0].z);
  cab.rotation.y = Math.atan2(route[1].x - route[0].x, route[1].z - route[0].z);
  let stop = 0, wait = 10;
  return (dt, player, camera, day) => {
    for (const n of students) updateNpc(n, dt, player, camera, day);
    chat(dt, player, day);
    cab.visible = (day.minute >= 390 && day.minute < 1260) || students.some(n => n.aboard);
    if (!cab.visible) return;
    if (wait > 0) {
      wait -= dt;
      if (!stop && wait < 4) for (const n of students) {
        if (n.queue !== 'keke' || n.pause > 0 || wait > 3 - n.i % 2) continue;
        n.queue = null;
        n.aboard = true;
        n.label.visible = false;
        seat(cab, n.mesh, n.i % 2 ? .31 : -.31, -.46);
      }
      return;
    }
    const {x,z} = route[(stop + 1) % route.length], p = cab.position;
    const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx,dz), step = Math.min(d, dt * 8);
    if (d > 0) {
      cab.rotation.y = lerpAngle(cab.rotation.y, Math.atan2(dx,dz), 1 - .78 ** (60 * dt));
      p.x += dx / d * step; p.z += dz / d * step;
    }
    if (step < d) return;
    stop = (stop + 1) % route.length;
    wait = stop === 0 ? 10 : stop === drop ? 4 : 0;
    if (stop === drop) for (const n of students) if (n.aboard) {
      scene.add(n.mesh);
      n.mesh.scale.setScalar(1);
      const curb = { x, z: z - (n.i % 2 ? 2.5 : 1.3) };
      const landing = n.nav.free(curb) ? curb : route[drop];
      n.mesh.position.set(landing.x, 0, landing.z);
      n.aboard = false;
      n.mesh.visible = true;
      n.wait = .5;
    }
  };
}
