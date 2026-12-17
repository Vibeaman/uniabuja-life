// Students walking between campus buildings outside.
import { makeCharacter, animateWalk, applyCharacterAppearance } from './character.js';
import { makeLabel } from './world.js';
import { MALE_NAMES, FEMALE_NAMES } from './talk.js';
import { lookFor } from './wardrobe.js';

// Eight men and eight women walk around campus, each with a name that matches.
const NPC_PEOPLE = Array.from({ length: 16 }, (_, i) => (i % 2 ? { name: FEMALE_NAMES[(i - 1) / 2], gender: 'female' } : { name: MALE_NAMES[i / 2], gender: 'male' }));
const SHIRTS = ['#c0392b', '#2980b9', '#8e44ad', '#f39c12', '#16a085', '#d35400', '#2c3e50', '#e84393', '#00b894', '#fdcb6e', '#6c5ce7', '#e17055'];
// A mix of builds, heights and hairstyles so the campus looks like real people.
const BUILDS = ['average', 'slim', 'athletic', 'curvy', 'plus', 'average', 'slim'];
const HEIGHT_MIX = ['average', 'tall', 'short', 'average', 'tall'];
const HAIRS = ['short', 'braids', 'afro', 'locs', 'fade', 'boxbraids', 'puff', 'cornrows', 'twists', 'ponytail', 'bun', 'bald', 'bantu', 'long', 'bob'];
// Varied clothes: everyday wear for most, native and formal wear for some.
const TOPS = ['tee', 'polo', 'shirt', 'hoodie', 'jersey', 'blouse', 'sweatshirt', 'singlet', 'jacket', 'tee'];
const BOTTOMS = ['jeans', 'joggers', 'trousers', 'sweatpants', 'shorts', 'skirt', 'jeans', 'longskirt'];
const FULLS = ['none', 'none', 'none', 'senator', 'none', 'gown', 'none', 'agbada', 'none', 'iro', 'none', 'buba', 'none', 'suit', 'jalabiya', 'none', 'abaya'];
const PAL = ['black', 'white', 'navy', 'royal', 'green', 'red', 'maroon', 'mustard', 'orange', 'pink', 'purple', 'grey', 'olive', 'sky', 'cream', 'khaki', 'denim', 'brown'];
export const npcClothes = (i) => ({
  top: TOPS[i % TOPS.length], bottom: BOTTOMS[(i * 3) % BOTTOMS.length], full: FULLS[(i * 5) % FULLS.length],
  topColor: PAL[(i * 7) % PAL.length], bottomColor: ['denim', 'black', 'grey', 'navy', 'khaki', 'olive'][i % 6], fullColor: PAL[(i * 11) % PAL.length],
  pattern: ['plain', 'plain', 'ankara', 'plain', 'adire', 'plain', 'asooke'][(i * 3) % 7],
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
const MALE_SWAP = { blouse: 'shirt', skirt: 'trousers', longskirt: 'trousers', gown: 'senator', iro: 'buba', abaya: 'jalabiya', heels: 'loafers', handbag: 'sling' };
const FEMALE_SWAP = { agbada: 'gown', senator: 'iro', jalabiya: 'abaya', singlet: 'blouse' };
export function npcLook(gender, i) {
  let r = (i * 2654435761 + 12345) >>> 0;
  const rnd = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296);
  const base = lookFor(gender, rnd), c = { ...npcClothes(i) }, swap = gender === 'female' ? FEMALE_SWAP : MALE_SWAP;
  for (const k of ['top', 'bottom', 'full', 'shoes', 'bag']) if (swap[c[k]]) c[k] = swap[c[k]];
  return { ...base, ...c };
}

export function createCampusNpcs(scene, world, nav = null) {
  return NPC_PEOPLE.map(({ name, gender }, i) => {
  const mesh = makeCharacter();
  applyCharacterAppearance(mesh, npcLook(gender, i));
  const label = makeLabel(name, { size: 40, scale: 0.4, depthTest: true });
  label.position.y = 2.7;
  mesh.add(label);
  const loc = world.locations[i % world.locations.length];
  mesh.position.set(loc.doorPoint.x, 0, loc.doorPoint.z);
  scene.add(mesh);
  return { name, gender, mesh, label, loc, route: [], idx: 0, wait: Math.random() * 3, pause: 0, inside: false, off: (Math.random() - 0.5) * 4, phase: 0, chatCooldown: 0, speed: 2 + Math.random() * 0.8, world, nav };
  });
}

export function lerpAngle(a, b, t) {
  const d = ((((b - a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
  return a + d * t;
}

function planRoute(n) {
  const world = n.world, from = n.loc;
  let to = from;
  while (to === from) to = world.locations[Math.floor(Math.random() * world.locations.length)];
  // Walk along open paths around buildings, the same way the player is routed.
  const path = n.nav?.route(n.mesh.position, to.doorPoint);
  if (n.nav && !path) { n.wait = 2 + Math.random() * 3; return; }
  if (path) n.route = path.map((p) => ({ x: p.x, z: p.z }));
  else { const o = n.off, fr = from.roadPoint, tr = to.roadPoint; n.route = [{ x: fr.x + o, z: fr.z + o }, { x: o, z: fr.z + o }, { x: o, z: tr.z + o }, { x: tr.x + o, z: tr.z + o }, { ...to.doorPoint }]; }
  n.idx = 0;
  n.loc = to;
}

export function updateNpc(n, dt, player, camera) {
  if (n.chatCooldown > 0) n.chatCooldown -= dt;
  n.label.visible = n.mesh.position.distanceTo(player.position) < 18 && n.mesh.position.distanceTo(camera.position) > 6;
  if (n.pause > 0) { n.pause -= dt; animateWalk(n.mesh, n.phase, 0); return; }
  if (n.wait > 0) {
    n.wait -= dt;
    animateWalk(n.mesh, n.phase, 0);
    if (n.wait <= 0) {
      if (n.inside) { n.inside = false; n.mesh.visible = true; }
      planRoute(n);
    }
    return;
  }
  const t = n.route[n.idx];
  if (!t) { n.wait = 1; return; }
  const p = n.mesh.position;
  const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz);
  if (d < 0.2) {
    n.idx++;
    if (n.idx >= n.route.length) {
      if (Math.random() < 0.5) { n.inside = true; n.mesh.visible = false; n.wait = 6 + Math.random() * 14; }
      else n.wait = 1 + Math.random() * 4;
    }
    return;
  }
  const step = Math.min(d, n.speed * dt);
  p.x += (dx / d) * step;
  p.z += (dz / d) * step;
  n.mesh.rotation.y = lerpAngle(n.mesh.rotation.y, Math.atan2(dx, dz), 0.15);
  n.phase += dt * n.speed * 3.2;
  animateWalk(n.mesh, n.phase, 1);
}
