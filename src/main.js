import { fingerDown, tapSlop } from './fingers.js';
import { readTier, tierCard } from './tiers.js';
import { pickCards } from './one-card.js';
import { trayCount, trayHtml } from './tray.js';
import { arrivalNote, ask } from './move-home.js';
import { createCloud, newStudentId, EVERY } from './cloud-save.js';
import { expressionForMood, setExpression } from './face.js';

import { portraits as FACES, presetButtons, paintPresets, wearing } from './face-presets.js';
import { viewBlocks, clearYaw } from './clear-view.js';
import { STEPS, MONTHS, daysIn, birthdayFrom, birthdayText, celebrateBirthday, createSteps } from './signup.js';
import { createLudo } from './ludo-online.js';
import './ludo-online.css';
import { CAMPUS_URL, createCrowd, setHeart, createLive, PHRASES, showAct } from './campus-live.js';
import { createAround, createAway, statusText } from './away-sims.js';
import { collectGift, giftsFor } from './gifts.js';
import { aboutStudent, PING_EVERY } from './ping.js';
import { alertsPage, createPhoneAlerts, GO, mayAsk, notNow } from './push.js';
import { createShop, shopPage, THANKS } from './shop.js';
import { richApp, worthOf } from './rich-list.js';
import { accountCall, accountId, accountToken, accountRequired, connectIntro, mountWallet, signedIn, signOut, walletEntry, walletReady } from './player-wallet.js';
import { nowDoing, AWAY_ENOUGH } from './returning.js';
import { housingApp, housingAction } from './housing.js';
import { GIFTS as LOVE_GIFTS, SPOTS as LOVE_SPOTS, WHY_LOVE, applyLove, createLove, half, loveApp, payGift, wentOut } from './love.js';
import { SPIN_FUEL, buyACar, carsApp, garage, myCar, respray, rideCode, sellCar, steer, tripDone, useCar } from './cars.js';
import { CAR_SCALE, makeCar } from './car-models.js';
import { drawCar } from './car-view.js';
import { createBank } from './bank.js';
import { openDecor, settleHome } from './decor-ui.js';
import { homeOpts, tidy } from './decor.js';
import { BEDS, WHY_HOME, applyHome, createHome, guestOf, homeApp, household, myHome, sharedRoom } from './roommates.js';
import { INSPECT_FEE, agentApp, houseById, houseName, houseType, hostelQuote, isOffCampus, moveQuote, quoteLines, settleHouse, startHouse, takeHostel, takeHouse } from './houses.js';
import { syncPerks } from './perks.js';
import './class-office.css';
import { appArt, phoneHeader, storyShelf } from './phone-design.js';
import './phone-design.css';
import { roomLesson, lecturerFor } from './lecture-seats.js';
import { actionCost, RESIDENTS_ONLY } from './game.js';
import { familyAction, familyApp, memoryApp, syncBook } from './home-life.js';
import './home-life.css';
import { activity, following, toggleFollow, toggleFavourite, wallpaper, wallpapers, recordAlert, readAlerts, unreadAlerts } from './pocket.js';
import './compat.js';
import { campusDay, openVenue } from './campus-day.js';
import { createRain } from './sky.js';
import { CLIMATES, climateNow, climateOn } from './climate.js';
import { routineKind } from './routines.js';
import '@fontsource-variable/bricolage-grotesque';
import * as THREE from 'three';
import { createNavigator } from './navigation.js';
import { interiorTypes } from './interior-types.js';
import * as audio from './audio.js';
import { talkActions, lineFor, markDone, seededName, MALE_NAMES, FEMALE_NAMES } from './talk.js';
import { semesterOf, wrapped, recordAction, recordFriend, recordRide } from './life.js';
import { placeLines } from './place-lines.js';
import { extraActions, certBonus, trackSeason, partyLive, seasonNow, seasonState, caseState, caseById, nextClue, placeName } from './campus-life3.js';
import { casesApp, casesClick, coursesApp, coursesClick, healthApp, healthClick, eventsApp, eventsClick } from './phone-campus3.js';
import { gamesHome, gameClick, startGame as startHostelGame, aiStep, checkOver, gameOn } from './hostel-games.js';
import { contacts } from './phone-social.js';
import { routeSeconds, startRealtime, migrateRealtime, realAbs, gameAbs, catchUp, awayText, taskSecs, actionSecs, actionDuration, TASK_STATS, taskDelta, stopTaskEarly } from './realtime.js';
import { npcLook } from './campus-npcs.js';
import { studentBy, isStudent } from './students.js';
import { inside as studentsInside } from './student-life.js';
import { crewAt, arrive as walkedIn } from './night-out.js';
import { PAGE, follow, isLong, outline } from './bubbles.js';
import { HELLOS, greetStranger } from './greet.js';
import { studentLife } from './student-meet.js';
import { tonight, musicNow, through, noiseAct, NOISE_ACTS, partying } from './noise.js';
import { homeLooks } from './visits.js';
import { yabText, pickYabs, YAB_WHY } from './yabs.js';
import { waterOn, waterNow, dry as noWater, buckets, crowdAt, hasYard, jumpLine, answerJump } from './water.js';
import { mailbox } from './mail.js';
import { CLOSED, CLUBS, NO_DRIVING, SHOUTS, clubIn, clubOpen, doorFee, isVip, payDoor, showInfo, spentTonight, tipsy } from './clubs.js';
import { touchActions } from './touch.js';
import { barHtml, swipeToReply } from './replies.js';
import './replies.css';
import { createInbox, finishSend, forgetChats, linesHtml, startSend, threadView, WHY } from './players.js';
import { createTalk, commentsView, crewHead, emptyRoom, feedView, foundList, groupTabs, groupView, linesView, makeForm, membersView, peopleList, roomOf, searchBar, sides, signInCard, threadScreen, whyText } from './campus-chat.js';
import { openChat, COMPOSE, gistPosted, gistShowing, letter, writeCharacterMessage, ico, iconSrc, chatsApp, chatsClick, resetChat, unreadChats, gramApp, gramClick, addGramPost, gistApp, gistClick, walletTop, walletClick, albumApp, albumClick, ladderApp, genderFor, lookSeed } from './phone-social.js';
import { dropCard, albumOf, ladderOf } from './collect.js';
import { showPlaceCard, setupScreenTools, showWrapped, showImage } from './screens.js';
import { buildWorld, makeLabel, makeKeke, capLabel } from './world.js';
import { createCampusNpcs, campusTraffic, lerpAngle, LINES } from './campus-npcs.js';
import { createStreetKekes, CURB_RANGE } from './street-kekes.js';
import { drawMinimap as paintMinimap, mapColor, shortName, MAP_FONT } from './minimap.js';
import { updateLighting as paintSky } from './sky.js';
import { buildHud, renderHud as paintHud } from './hud.js';
import { makeCharacter, animateWalk, applyCharacterAppearance, poseSit } from './character.js';
import { OUTFITS, HAIRSTYLES, SKIN_TONES, buildsFor, feetOf, HEIGHTS, FACE_FEATURES, ensureWardrobe, changeAppearance, toggleBag, outfitById, normaliseAppearance, GENDERS, HOSTEL_GENDER, residenceAllowed, matchingHostel, isVisitor, lookFor, looksFemale, featureShown, isVeil } from './wardrobe.js';
import { drawAvatarPreview, portraitURL } from './preview.js';
import { shop, shopHtml, paintShop, trialLook, tryOn, tryHtml, colourKey } from './fashion-shop.js';
import { ROOM_CATEGORIES, FURNITURE, WALL_COLOURS, ROOM_LAYOUTS, ensureRoom, decorateRoom, furnitureById, styleCost } from './rooms.js';
import { drawRoomPreview } from './room-view.js';
import { ACTIONS, newState, advance, perform, actionStatus, powerOn, mood, isExamDay, gpa, fmtMoney, fmtTime, fmtDur, DAY_NAMES, clamp, dynamicActions } from './game.js';
import { BACKGROUNDS, backgroundOf, rollBackground, applyBackground, economyDay, feeBill, sessionOf, sessionStart, FEE_WINDOW, okadaRoute, rideQuote, RIDE_MODES, carName, CAR, feesPaid, feesBlocked, campusKekeQuote, WALK_SPEED, KEKE_SPEED } from './economy.js';
import { TRAITS, DREAMS, DREAM_GROUPS, setTraits, setDream, careerById, checkDream, SKILLS, skillLevel, dreamProgress, jobTitle } from './career.js';
import { socialActions, addRel, relList, friendsCount, relOf, stageOf } from './social.js';
import { LIFE_APPS, lifeApp, lifeClick, feesHtml } from './phone-life.js';
import { MAMA, mamaStatus, mamaNote, callOut, gateCheck, recordTurnBack, begMama, sneakIn, SNEAK_MINS, hairOffence, sweetMood, MAMA_HELLO, MAMA_PASS_PTS, mamaActs, mamaDo } from './gate.js';
import { ROLES } from './talk.js';
import { logTx as ledgerLog } from './ledger.js';
import { CAMPUS_APPS, campusApp, campusClick, gistHeader, gearHtml } from './phone-campus.js';
import { chatBetween, levelOf, semOf } from './academics.js';
import { CHARACTERS, characterName, characterOptions, roommateEvent } from './quests.js';
import { scorecard } from './graduation.js';
import { pickPlan } from './autopilot.js';
import { resultData, resultSlipImage, shareText } from './result-slip.js';
import { NO_PHONE_NEEDED, ensureBattery, phoneDead, phonePercent, tickBattery, offlineBattery, batteryWarning, canUseBank, usePowerBank, askPowerBank, askedToday, powerActions, deadPhone, batteryLow } from './battery.js';
import { indoorPower } from './indoor-power.js';
import { cloutTier } from './festivals.js';
import { STORIES, storyById, storyStep, resolveAt, storyActions, storyAdvance } from './stories.js';
import { CHOW, CHOW_FEE, chowAction, GIGS, todaysGigs, gistFeed, matricNo, degreeClass } from './apps.js';
import { FACULTIES, courseByCode, enrolIn, facultyOf, AREAS, CAMPUS_FARE, CAMPUS_RIDE_MINS, WEEKDAYS, timetable } from './campus.js';
import { FENCE, ROAD_SEGS, roadRoute, keepRight, nearestRoad } from './world.js';
import { ensureDay, track, level, missionDef, STREAK_REWARDS, BONUS, CATS, MILESTONES, swapHustle, checkIn, chestReady, openChest, tomorrowReward } from './missions.js';
import { newPay } from './deeds.js';
import { ensureWants, trackWants, wantDef, minsLeft, swapWant, WANT_XP, WANT_CLOUT } from './wants.js';
import { feelings, addFeeling } from './feelings.js';
import { FEARS, NEED as FEAR_DAYS, beaten, fearOptions, fearsNow, meetFear, progress as fearProgress, scene as fearScene, seen as fearSeen, stirs, takeFear, wear } from './fears.js';

const $ = (id) => document.getElementById(id);
const SAVE_KEY = 'uniabuja-life-v1';
const isTouch = matchMedia('(pointer: coarse)').matches;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function bootStage(step, label) {
  $('boot-progress').value = step;
  $('boot-stage').textContent = label;
}
bootStage(2, 'Building the campus…');
// The size of the area the game is drawn in, in CSS pixels.
const measureView = () => { const a = $('app'); return { w: a.clientWidth || window.innerWidth, h: a.clientHeight || window.innerHeight }; };
const view = measureView();
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.5 : 2));
renderer.setSize(view.w, view.h);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
$('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x8ecae6, 90, 240);
const camera = new THREE.PerspectiveCamera(60, view.w / view.h, 0.1, 600);

const hemi = new THREE.HemisphereLight(0xdfefff, 0x4a5a2a, 0.9);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.castShadow = true;
sun.shadow.mapSize.set(isTouch ? 1024 : 2048, isTouch ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 260 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);

const world = buildWorld(scene);
// Clip only the overlap of the four sides and the foreground half-space.
// This also clears overhanging entrances where raising the camera cannot help.
const sightPlanes = Array.from({ length: 6 }, () => new THREE.Plane());
sightPlanes[5].normal.set(0, -1, 0);
sightPlanes[5].constant = 0.35; // Leave turf, paving and steps intact.
renderer.localClippingEnabled = true;
for (const group of world.foreground) group.traverse(obj => {
  if (!obj.isMesh) return;
  for (const mat of Array.isArray(obj.material) ? obj.material : [obj.material]) {
    mat.clippingPlanes = sightPlanes;
    mat.clipIntersection = true;
  }
});
function updateSightPlanes(planes, eye, target, enabled) {
  const back = planes[4];
  if (!enabled) {
    back.normal.set(0, 1, 0);
    back.constant = 100000;
    return;
  }
  const toward = back.normal.subVectors(target, eye).normalize();
  back.constant = -toward.dot(target) + 0.12;
  const right = planes[0].normal.set(-toward.z, 0, toward.x).normalize();
  const up = planes[2].normal.crossVectors(right, toward);
  planes[1].normal.copy(right).negate();
  planes[3].normal.copy(up).negate();
  for (let i = 0; i < 4; i++) {
    const plane = planes[i];
    plane.constant = -plane.normal.dot(target) - (i < 2 ? 1.5 : 2.1);
  }
}
function inCutaway(point, planes) {
  return planes.every(plane => plane.distanceToPoint(point) < 0);
}
const GATE_AT = world.locations.find((l) => l.id === 'gate');
// Recurring campus characters standing near buildings: your HOD, the handout plug and the
// campus photographer. Tap them (or press E) for favours and quests.
function makeFigure(appearance, name, bg) {
  const g = new THREE.Group(), ch = makeCharacter();
  applyCharacterAppearance(ch, normaliseAppearance(appearance));
  g.add(ch);
  const label = makeLabel(name, { size: 40, scale: 0.45, depthTest: true, bg }); label.position.y = 2.75; g.add(label);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(g);
  return { g, ch, label };
}
const PROPS = {
  plug: (g) => { const t = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.6), new THREE.MeshStandardMaterial({ color: 0x8b5a2b })); t.position.set(0.9, 0.75, 0.3); g.add(t); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05 + i * 0.02, 0.3), new THREE.MeshStandardMaterial({ color: [0xf8fafc, 0xfef3c7, 0xe0f2fe, 0xfce7f3][i] })); p.position.set(0.55 + i * 0.24, 0.8, 0.3); g.add(p); } const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.08), t.material); l.position.set(0.9, 0.37, 0.3); g.add(l); },
  photo: (g) => { const m = new THREE.MeshStandardMaterial({ color: 0x111827 }); for (const a of [0, 2.1, 4.2]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 5), m); leg.position.set(0.8 + Math.sin(a) * 0.18, 0.72, 0.5 + Math.cos(a) * 0.18); leg.rotation.set(Math.cos(a) * 0.15, 0, -Math.sin(a) * 0.15); g.add(leg); } const cam = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.18), m); cam.position.set(0.8, 1.5, 0.5); g.add(cam); const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 10), m); lens.rotation.x = Math.PI / 2; lens.position.set(0.8, 1.5, 0.66); g.add(lens); },
};
const crew = Object.entries(CHARACTERS).map(([id, C]) => {
  const f = makeFigure(C.look, C.title, id === 'hod' ? 'rgba(30,58,138,0.85)' : id === 'plug' ? 'rgba(17,24,39,0.85)' : 'rgba(180,83,9,0.85)');
  PROPS[id]?.(f.g);
  return { id, name: C.title, mesh: f.g, ch: f.ch, label: f.label, chatCooldown: 0, pause: 0, charId: id, hours: { hod: [9, 15, true], plug: [9, 19, false], photo: [10, 20, false] }[id] };
});
// Stand each character beside a building's entrance (to the side of the path, facing out).
function placeCrew() {
  const where = { hod: state?.faculty || 'science', plug: 'library', photo: 'sug' };
  for (const c of crew) {
    const L = world.locations.find((x) => x.id === where[c.charId]); if (!L) continue;
    const [dx, dz] = L.door, side = c.charId === 'plug' ? -3.6 : 3.6, p = L.doorPoint;
    c.mesh.position.set(p.x + (dz ? side : 0), 0, p.z + (dx ? side : 0));
    c.mesh.rotation.y = Math.atan2(dx, dz);
    c.circle ??= { x: 0, z: 0, r: 0.6 };
    c.circle.x = c.mesh.position.x; c.circle.z = c.mesh.position.z;
    if (!world.circles.includes(c.circle)) world.circles.push(c.circle);
  }
}
const crewHere = (c) => { if (!state) return true; const h = state.minutes / 60, wd = (state.day - 1) % 7 < 5; return h >= c.hours[0] && h < c.hours[1] && (!c.hours[2] || wd); };

// Mama Gate on her red plastic chair under an umbrella, just inside the Main Gate.
const mama = (() => {
  const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: 0xc0262d, roughness: 0.6 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.85), red); seat.position.y = 0.72; g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.08), red); back.position.set(0, 1.1, -0.42); g.add(back);
  for (const [x, z] of [[-0.38, -0.36], [0.38, -0.36], [-0.38, 0.36], [0.38, 0.36]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.72, 6), red); l.position.set(x, 0.36, z); g.add(l); }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.9, 6), new THREE.MeshStandardMaterial({ color: 0xd1d5db })); pole.position.set(0.75, 1.45, -0.2); g.add(pole);
  // A big red and yellow umbrella that can be seen from down the road.
  const canopyGeo = new THREE.ConeGeometry(2.5, 0.8, 12, 1, true).toNonIndexed(), tint = [], stripe = [new THREE.Color(0xc81e1e), new THREE.Color(0xfacc15)];
  for (let i = 0; i < canopyGeo.attributes.position.count; i++) { const c = stripe[Math.floor(i / 6) % 2]; tint.push(c.r, c.g, c.b); }
  canopyGeo.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3)); canopyGeo.computeVertexNormals();
  const canopy = new THREE.Mesh(canopyGeo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true })); canopy.position.set(0.75, 3.1, -0.2); g.add(canopy);
  // Her signboard, readable from both sides of the gate.
  const signCv = document.createElement('canvas'); signCv.width = 512; signCv.height = 320;
  { const x = signCv.getContext('2d'); x.fillStyle = '#7f1d1d'; x.fillRect(0, 0, 512, 320); x.strokeStyle = '#facc15'; x.lineWidth = 14; x.strokeRect(12, 12, 488, 296); x.textAlign = 'center'; x.fillStyle = '#facc15'; x.font = '800 84px system-ui, sans-serif'; x.fillText('STOP!', 256, 104); x.fillStyle = '#fff'; x.font = '800 66px system-ui, sans-serif'; x.fillText('HAIR CHECK', 256, 190, 460); x.font = '700 44px system-ui, sans-serif'; x.fillText('Mama Gate is watching', 256, 262, 460); }
  const signTex = new THREE.CanvasTexture(signCv); signTex.colorSpace = THREE.SRGBColorSpace; signTex.anisotropy = 4;
  const face = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.7 }), rim = new THREE.MeshStandardMaterial({ color: 0x7f1d1d });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 1.85), [face, face, rim, rim, rim, rim]); sign.position.set(1.7, 1.45, -1.75); g.add(sign);
  for (const z of [-2.5, -1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6), rim); l.position.set(1.7, 0.6, z); g.add(l); }
  const wood = new THREE.MeshStandardMaterial({ color: 0x8b5a2b });
  const table = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.5), wood); table.position.set(-0.85, 0.7, 0.2); g.add(table);
  for (const [x, z] of [[-1.12, 0.02], [-0.58, 0.02], [-1.12, 0.38], [-0.58, 0.38]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 5), wood); l.position.set(x, 0.35, z); g.add(l); }
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.24), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 })); book.position.set(-0.85, 0.76, 0.2); g.add(book); // the register of offenders
  const cane = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 5), new THREE.MeshStandardMaterial({ color: 0x5b3a1e })); cane.position.set(0.5, 0.68, 0.38); cane.rotation.z = 0.35; g.add(cane);
  const ch = makeCharacter();
  applyCharacterAppearance(ch, normaliseAppearance(MAMA.appearance));
  ch.position.set(0, poseSit(ch), 0.05);
  g.add(ch);
  const label = makeLabel('👀 ' + MAMA.name, { size: 56, scale: 0.8, depthTest: true, bg: 'rgba(153,27,27,0.95)' }); label.position.set(0, 4.3, 0); g.add(label);
  const gone = makeLabel(MAMA.name + ' is not here', { size: 40, scale: 0.4, depthTest: true, bg: 'rgba(71,85,105,0.85)' }); gone.position.y = 1.95; gone.visible = false; g.add(gone);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.position.set(GATE_AT.x - 7.4, 0, GATE_AT.z - 3.6); g.rotation.y = Math.PI / 2; // facing the road, watching who comes in
  scene.add(g);
  world.circles.push({ x: GATE_AT.x - 7.4, z: GATE_AT.z - 3.6, r: 1 }, { x: GATE_AT.x - 7.2, z: GATE_AT.z - 2.7, r: 0.5 },
    ...[-2.5, -1.75, -1].map((z) => ({ x: GATE_AT.x - 7.4 + z, z: GATE_AT.z - 3.6 - 1.7, r: 0.3 })));
  return { name: MAMA.name, mesh: g, ch, label, gone, chatCooldown: 0, pause: 0, isMama: true, hears: 0, calls: 0, aboard: false };
})();
// Both manual movement and automatic paths must be able to reach every waypoint.
const walkBounds = { minX: FENCE.minX + 1.5, maxX: FENCE.maxX - 1.5, minZ: FENCE.minZ + 1.5, maxZ: FENCE.maxZ + 22 };
const navigator = createNavigator(world.boxes, world.circles, { bounds: walkBounds });
const departureNavigator = createNavigator(world.boxes, world.circles, { radius: 0.44, bounds: walkBounds });
const raycaster = new THREE.Raycaster(), tapPoint = new THREE.Vector2();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const groundHit = new THREE.Vector3();
let travelRoute = [], travelLoc = null, travelPerson = null;
// Conversation sightlines ignore the person's own collision circle.
const conversationSight = createNavigator(world.boxes, [], { radius: 0, step: 128 });
const routeLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xfde047, depthWrite: false, transparent: true, opacity: 0.85 }));
routeLine.renderOrder = 5; routeLine.visible = false; scene.add(routeLine);
const destinationRing = new THREE.Mesh(new THREE.RingGeometry(0.7, 1.1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfde047, depthTest: false, side: THREE.DoubleSide }));
destinationRing.visible = false; scene.add(destinationRing);

const player = makeCharacter({ shirt: '#15803d', pants: '#1f2937', bag: '#f8fafc' });
player.position.set(GATE_AT.x - 2, 0, GATE_AT.z - 12);
player.rotation.y = Math.PI;
scene.add(player);
let playerLabel = null;

bootStage(3, 'Getting students ready…');
const npcs = createCampusNpcs(scene, world, navigator);
const campusPeople = [...npcs, mama, ...crew];
const moveTraffic = campusTraffic(scene, npcs);
// Kekes cruising the roads, for flagging down from the roadside.
const streetKekes = createStreetKekes(scene, world.locations.filter((L) => L.doorPoint.z < FENCE.maxZ - 2 && !['gate', 'keke'].includes(L.id)));
let hailedKeke = null;
const rainEffect = createRain(scene);
let cachedDay, dayKey, phoneDay, familyDay, groupDay;
function campusNow() {
  const key = [state.day, state.minutes, state.deptCode, state.faculty, state.strike, state.attended].join('/');
  if (key !== dayKey) { cachedDay = campusDay(state); dayKey = key; }
  return cachedDay;
}

// ---------- input ----------
const keys = new Set();
const ABOVE_DISTANCE = 25;
const cam = { yaw: 0, pitch: 1.05, dist: ABOVE_DISTANCE, aerial: true, free: false };
// Free camera: fly around campus while your character stays where it is.
const freeTarget = new THREE.Vector3();
const zoomLimits = () => (mapMode ? [55, 240] : cam.free ? [6, 130] : cam.aerial ? [14, 85] : [4, 24]);
let mapMode = null;
function setFreeCam(on) {
  if (on === cam.free) return;
  cam.free = on;
  if (on) { freeTarget.copy(player.position); toast(isTouch ? 'Free camera: use the joystick to fly, drag to turn, + and − to zoom. Tap 🎥 again to come back.' : 'Free camera: WASD or arrows to fly, Shift for faster, drag to turn, scroll to zoom. Press C or 🎥 to come back.'); }
  else { cam.dist = clamp(cam.dist, ...zoomLimits()); updateCamera(); }
  const b = $('freecam-btn'); b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); b.textContent = on ? '🎥 Back to me' : '🎥 Free camera';
}
const joy = { x: 0, y: 0, id: null };
let drag = null;

addEventListener('keydown', (e) => {
  // A search or chat field owns its keystrokes, never the game shortcuts.
  if (e.target.closest?.('input, textarea, select, [contenteditable]')) {
    if (!state && e.target.id === 'name' && e.code === 'Enter') { e.preventDefault(); signup.next(); }
    return;
  }
  if (e.code === 'KeyP' && state) { togglePhone(); return; }
  if (e.code === 'KeyM' && state) { e.preventDefault(); toggleMap(); return; }
  if (e.code === 'Escape' && (tripOpen() || mapMode)) { if (tripOpen()) closeTrip(); else exitMap(); return; }
  if (e.code === 'Escape' && phoneApp) { closePhone(); return; }
  if (phoneApp && !/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(e.code)) return;
  keys.add(e.code);
  if (!state) return;
  if (e.code === 'KeyC' && !panelOpen && !busy && !mapMode) { setFreeCam(!cam.free); return; }
  if (e.code === 'KeyE' && !cam.free) tryInteract();
  if (e.code === 'Escape' && !dismissChoices()) closePanel();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

// Touch screens get a clean screen like LagosLife: tap the ground to walk, drag to look around,
// pinch to zoom. The camera buttons, joystick and photo buttons are hidden (photo and sound live in the Me app).
const touchUI = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
document.body.classList.toggle('touch', touchUI);
const cv = renderer.domElement;
// Two fingers pinch to zoom (phones); one finger drags the camera or taps to walk.
const touches = new Map(); let pinch = null;
const pinchDist = () => { const [a, b] = [...touches.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
cv.addEventListener('pointerdown', (e) => { if (fingerDown(touches, e) < 2) pinch = null; if (touches.size === 2) { pinch = { d: pinchDist(), dist: cam.dist }; drag = null; } });
cv.addEventListener('pointermove', (e) => {
  if (!touches.has(e.pointerId)) return;
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && touches.size === 2) cam.dist = clamp(pinch.dist * pinch.d / Math.max(20, pinchDist()), ...zoomLimits());
});
const liftTouch = (e) => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; };
cv.addEventListener('pointerup', liftTouch); cv.addEventListener('pointercancel', liftTouch);
cv.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: false };
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (pinch) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < tapSlop(e)) return;
  drag.moved = true;
  if (mapMode) { panMap(e.clientX - drag.x, e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY; return; }
  cam.yaw -= (e.clientX - drag.x) * 0.006; camTouched = performance.now();
  cam.pitch = clamp(cam.pitch + (e.clientY - drag.y) * 0.004, cam.free ? 0.12 : cam.aerial ? 0.7 : 0.08, cam.free ? 1.5 : 1.4);
  drag.x = e.clientX; drag.y = e.clientY;
});
const endDrag = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const tap = !drag.moved && !pinch && e.type === 'pointerup' && !riding?.wheel; drag = null; // at the wheel, a stray tap does nothing
  if (tap && mapMode) return mapTap(e);
  if (tap && state && !panelOpen && !phoneApp && !busy && !state.away && !cam.free) {
    tapPoint.set(e.clientX / view.w * 2 - 1, 1 - e.clientY / view.h * 2);
    raycaster.setFromCamera(tapPoint, camera);
    const hit = raycaster.intersectObjects(world.buildings, true).find(h => !inCutaway(h.point, sightPlanes));
    const kekeHit = raycaster.intersectObjects(streetKekes.kekes.filter((k) => k.mesh.visible).map((k) => k.mesh), true)[0];
    if (kekeHit && (!hit || kekeHit.distance < hit.distance)) return flagKeke();
    const person = tappedPerson(raycaster, [...campusPeople, ...realPeople()], hit?.distance);
    if (person) return approachPerson(person);
    if (hit) { let obj = hit.object; while (obj && !obj.userData.location) obj = obj.parent; if (obj) { walkTo(obj.userData.location.doorPoint, obj.userData.location); return; } }
    if (raycaster.ray.intersectPlane(groundPlane, groundHit)) walkTo({ x: groundHit.x, z: groundHit.z });
  }
};
cv.addEventListener('pointerup', endDrag);
cv.addEventListener('pointercancel', endDrag);
cv.addEventListener('wheel', (e) => { cam.dist = clamp(cam.dist + e.deltaY * 0.02, ...zoomLimits()); }, { passive: true });

function openGameMap() { mapTab = 'campus'; openPhone('map'); }
$('map-btn').onclick = () => toggleMap();
$('minimap').onclick = openGameMap;
$('minimap').setAttribute('aria-label', 'Open gameplay map');
$('minimap').setAttribute('role', 'button'); $('minimap').tabIndex = 0;
$('minimap').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') openGameMap(); };
$('camera-btn').onclick = () => {
  setFreeCam(false);
  cam.aerial = !cam.aerial; cam.pitch = cam.aerial ? 1.05 : 0.38; cam.dist = cam.aerial ? ABOVE_DISTANCE : 10;
  $('camera-btn').textContent = cam.aerial ? 'Aerial view' : 'Follow view'; $('camera-btn').setAttribute('aria-pressed', String(cam.aerial)); updateCamera(true);
};
for (const [id, delta] of [['zoom-in', -6], ['zoom-out', 6]]) $(id).onclick = () => { cam.dist = clamp(cam.dist + delta, ...zoomLimits()); };
{
  const b = document.createElement('button'); b.id = 'freecam-btn'; b.textContent = '🎥 Free camera'; b.setAttribute('aria-pressed', 'false');
  b.title = 'Look around campus without moving (C)';
  b.onclick = () => setFreeCam(!cam.free);
  $('camera-btn').after(b);
}

// ---------- Auto mode ----------
// Like a Sims character: when a need runs low, your student walks to the best place and fixes it.
// It is always on. Moving yourself, tapping somewhere or opening a building takes over for a short while.
let autoPlan = null, autoPause = 0, autoNext = 0, autoWalking = false, autoOpened = false, autoBusy = false;
function pauseAuto(ms = 15000) { if (state) { autoPause = Math.max(autoPause, performance.now() + ms); if (autoPlan) { autoPlan = null; } } }
function autoPlaces() {
  if (state.away) return [{ id: state.away, key: 'area-' + state.away, dist: 0 }];
  return world.locations.filter((L) => ACTIONS[L.actions]).map((L) => ({ id: L.id, key: L.actions, L, dist: Math.hypot(player.position.x - L.doorPoint.x, player.position.z - L.doorPoint.z) }));
}
function autoTick(now) {
  if (!state || now < autoNext || state.venue) return; // a night out is yours to run
  autoNext = now + 1200;
  if (autoBusy || busy || collapsing || taskActive() || now < autoPause || document.getElementById('npc-dialog') || document.querySelector('.gate-stop, #gate-stop')) return;
  if (travelRoute.length) return; // on the way somewhere (auto or your own trip)
  if (moving) return;
  const homeArea = AREAS.some((x) => x.id === state.residence) ? state.residence : null;
  let plan = pickPlan(state, autoPlaces(), { homeArea });
  if (!plan) return;
  if (plan.rideHome) {
    const K = locById('keke');
    plan = { ...plan, place: { id: 'keke', key: 'keke', L: K, dist: Math.hypot(player.position.x - K.doorPoint.x, player.position.z - K.doorPoint.z) }, action: { label: 'Keke home', ride: homeArea, mode: 'keke' } };
  }
  // A building you opened yourself: only act there, never drag you away.
  if (panelOpen && !state.away && !autoOpened && plan.place.id !== panelLoc?.id) return;
  if (state.away || plan.place.dist < 4 || (panelOpen && panelLoc?.id === plan.place.id)) { autoDo(plan); return; }
  autoPlan = plan;
  if (panelOpen) { autoOpened = false; closePanel(); }
  autoWalking = true; walkTo(plan.place.L.doorPoint, plan.place.L); autoWalking = false;
  if (!travelRoute.length) { autoPlan = null; autoPause = now + 20000; return; }
  $('travel-status').textContent = `🤖 ${plan.why}. Walking to ${plan.place.L.name} to ${plan.verb}`;
}
async function autoDo(plan) {
  autoPlan = null; autoBusy = true;
  try { await autoRun(plan); } finally { autoBusy = false; autoNext = performance.now() + 2500; }
}
async function autoRun(plan) {
  if (!state || busy) return;
  if (plan.action.ride) {
    toast(`🤖 ${plan.why}. Catching a keke home to sleep.`);
    return rideKeke(plan.action.ride, plan.action.mode, { automatic: true });
  }
  const L = plan.place.L;
  if (L && !(panelOpen && panelLoc?.id === L.id)) { openPanel(L); autoOpened = true; await sleep(700); }
  // Inside a building, walk to the right room first (the toilets, the kitchen, your bed).
  if (L && hasInterior(L)) {
    for (let i = 0; i < 25 && !interior; i++) await sleep(100);
    if (!interior || panelLoc !== L) return;
  }
  if (!state || busy) return;
  if (!state.away) state.here = plan.place.id;
  if (!actionStatus(state, plan.action).ok) return;
  toast(`🤖 ${plan.why}: ${plan.action.label}.`);
  await doAction(plan.action, true);
}
$('stop-travel').onclick = () => { pauseAuto(); stopTravel(); };
$('dock-me').onclick = () => { if (!busy) openCharSheet(); };
$('dock-home').onclick = () => goHomeSheet();
$('dock-buy').onclick = () => { if (busy) return; if (homeView && interior && !guestOf(state)) return startDecor(); openPhone('room'); setDock('buy'); $('room-shop')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
$('dock-map').onclick = () => toggleMap();
$('dock-phone').onclick = () => phoneApp === 'home' ? closePhone() : openPhone('home');
function setDock(id) {
  // At home the middle button decorates the room in 3D; elsewhere it is not needed.
  { const buy = $('dock-buy'), show = homeView && !!state && !guestOf(state) && !state.inspect; if (buy.hidden === show) buy.hidden = !show; }
  if (!id && homeView) id = 'home';
  $('dock-map').setAttribute('aria-pressed', String(id === 'map'));
  $('dock-phone').setAttribute('aria-expanded', String(Boolean(phoneApp)));
  for (const key of ['home', 'buy', 'map', 'phone']) { const b = $(`dock-${key}`); b.classList.toggle('selected', key === id); if (key === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
}
function stopTravel() {
  if (travelPerson) { travelPerson.pause = 0; travelPerson = null; }
  guideTo(null);
  if (riding?.car) leaveCar(); else if (riding) { player.remove(riding.mesh); if (riding.street) streetKekes.release(riding.street, player.position); riding = null; }
  travelRoute = []; travelLoc = null; routeLine.visible = destinationRing.visible = false; $('travel').classList.add('hidden');
}
// ---------- Getting around campus: walk or take a campus keke (no okada inside school) ----------
let riding = null;
function routeLength(from, to) {
  const r = navigator.route(from, to); if (!r) return null;
  let d = 0, prev = from; for (const p of r) { d += Math.hypot(p.x - prev.x, p.z - prev.z); prev = p; }
  return d;
}
function planCampusRide(from, to, speedOnRoad = KEKE_SPEED) {
  const road = roadRoute(from, to);
  if (!road || road.length < 2) return null;
  const drive = keepRight(road);
  const first = drive[0], last = drive.at(-1);
  const approach = navigator.route(from, first), finish = navigator.route(last, to);
  if (!approach || !finish) return null;
  // Reject a blocked bend before taking payment. Walking colliders also apply while riding.
  for (let i = 1; i < drive.length; i++) {
    if (!departureNavigator.clear(drive[i - 1], drive[i])) return null;
  }
  const points = [...approach, ...drive.slice(1), ...finish];
  points[approach.length - 1].pickup = true;
  points[approach.length + drive.length - 2].dropoff = true;
  let prev = from, onboard = false, seconds = 0;
  for (const point of points) {
    const speed = onboard ? speedOnRoad : exhausted ? 3 : WALK_SPEED;
    seconds += Math.hypot(point.x - prev.x, point.z - prev.z) / speed;
    if (point.pickup) onboard = true;
    if (point.dropoff) onboard = false;
    prev = point;
  }
  return { points, seconds };
}
function rideOption(metres, L) {
  const quote = campusKekeQuote(state, metres);
  if (!quote.ok) return quote;
  const ride = planCampusRide(player.position, L.doorPoint);
  return ride ? { ...quote, seconds: ride.seconds } : { ok: false, reason: 'No road connection. Walk instead.' };
}
function driveOption(L) {
  const c = myCar(state); if (!c) return null;
  const ride = planCampusRide(player.position, L.doorPoint, c.top), fare = spinFuel(c);
  return ride ? { ok: state.money >= fare, reason: 'Not enough money for fuel.', fare, seconds: ride.seconds } : { ok: false, reason: 'No road connection. Walk instead.' };
}
function chooseTrip(L) { return openTrip(L); }
function chooseTripDialog(L) {
  if (!state || busy) return;
  if (state.away) return toast('Take a keke back to campus first.', 'warn');
  closePhone();
  const metres = routeLength(player.position, L.doorPoint);
  if (metres === null) return walkTo(L.doorPoint, L);
  if (metres < 8) return walkTo(L.doorPoint, L);
  const q = rideOption(metres, L);
  showDialog({
    title: `Go to ${L.name}`, sub: `About ${Math.round(metres)} m away`, accent: '#0b5a35',
    line: q.ok ? (q.scarce ? 'Fuel scarcity: keke drivers have added to their fare.' : 'Walk, or flag down a campus keke. No okada inside school.') : 'Walk there, or flag down a campus keke. No okada inside school.',
    closeLabel: 'Cancel', closeSmall: 'Stay here',
    options: [
      { label: '🚶 Walk', small: `Free · about ${secsTxt(metres / (exhausted ? 3 : WALK_SPEED))}`, run: () => { walkTo(L.doorPoint, L); return {}; } },
      { label: `🛺 Keke${q.fare ? ` · ₦${q.fare}` : ''}`, small: q.ok ? `About ${secsTxt(q.seconds)}` : q.reason, disabled: !q.ok, run: () => { walkTo(L.doorPoint, L, { keke: q.fare }); return {}; } },
    ],
  });
}
// ---------- Your own car on campus ----------
const parked = new THREE.Group(); parked.visible = false; scene.add(parked);
let parkedSig = '', carRoom = null, triedPark = '', wheelAt = -1e9, waitFor = 0, hornAt = 0, carPick = null, carPaint = null, carAngle = 0.65;
const spinFuel = (c) => Math.round(SPIN_FUEL * c.fuel / 50) * 50;
const carFits = (p) => (carRoom ??= createNavigator(world.boxes, world.circles, { radius: 0.95, step: 8, bounds: walkBounds })).free(p);
function payFuel(c) { const n = spinFuel(c); state.money -= n; logTx('Fuel', -n, 'transport'); wheelAt = performance.now(); audio.sfx.spend(); renderHud(); save(); }
// The roadside nearest to `p` where a car fits, clear of every door.
function roadside(p) {
  let best = null, score = Infinity;
  for (const [a, b] of ROAD_SEGS) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
    for (let t = 2; t < len - 1; t += 2) for (const side of [-1, 1]) {
      const at = { x: a[0] + ux * t - uz * 3.1 * side, z: a[1] + uz * t + ux * 3.1 * side }, d = Math.hypot(at.x - p.x, at.z - p.z);
      if (d >= score || d > 60 || !carFits(at) || !carFits({ x: at.x + ux * 1.6, z: at.z + uz * 1.6 }) || !carFits({ x: at.x - ux * 1.6, z: at.z - uz * 1.6 }) || world.locations.some((L) => Math.hypot(L.doorPoint.x - at.x, L.doorPoint.z - at.z) < 5)) continue;
      best = { ...at, r: Math.atan2(ux * -side, uz * -side) }; score = d;
    }
  }
  return best;
}
function bringCar(p = player.position) { state.carPark = roadside(p); paintParked(); return !!state.carPark; }
// Draws the car where you left it. Someone who lives in a hostel keeps it outside.
function paintParked() {
  const c = state && !state.away ? myCar(state) : null, home = c && locById(state.residence);
  if (c && !state.carPark && home && triedPark !== c.id + home.id) { triedPark = c.id + home.id; state.carPark = roadside(home.doorPoint); }
  const at = c && !riding?.car ? state.carPark : null, sig = c ? c.id + c.paint : '';
  parked.visible = !!at; if (!at) return;
  if (sig !== parkedSig) { parked.clear(); parked.add(makeCar(c.id, c.paint, CAR_SCALE)); parkedSig = sig; }
  parked.position.set(at.x, 0, at.z); parked.rotation.y = at.r;
}
// You are inside the car, so only the car is drawn.
function sitIn() { riding.shown = player.children.filter((o) => o !== riding.mesh && o.visible); for (const o of riding.shown) o.visible = false; }
function leaveCar() {
  const R = riding; for (const o of R.shown || []) o.visible = true; player.remove(R.mesh);
  if (R.onboard) state.carPark = R.wheel ? { x: R.wheel.x, z: R.wheel.z, r: R.wheel.r } : roadside(player.position) || state.carPark;
  riding = null; paintParked();
}
const wheelBar = Object.assign(document.createElement('div'), { id: 'drive-bar', className: 'hidden', innerHTML: '<button data-wheel="horn">📣 Horn</button><button data-wheel="out">🅿️ Get out</button>' });
document.body.append(wheelBar);
wheelBar.onclick = (e) => { const b = e.target.closest('button'); if (b?.dataset.wheel === 'horn') audio.sfx.horn(); if (b?.dataset.wheel === 'out') getOut(); };
function takeWheel() {
  const c = myCar(state); if (!c || riding || busy || panelOpen || !state.carPark) return;
  if (tipsy(state)) return toast(NO_DRIVING, 'warn');
  if (taskActive() && occupied()) return taskNag();
  if (performance.now() - wheelAt > 600000) { if (state.money < spinFuel(c)) return toast(`You need ${fmtMoney(spinFuel(c))} for fuel.`, 'warn'); payFuel(c); }
  pauseAuto(); stopTravel();
  const at = state.carPark; riding = { mesh: makeCar(c.id, c.paint, CAR_SCALE), car: c, onboard: true, from: { x: at.x, z: at.z }, wheel: { x: at.x, z: at.z, r: at.r, v: 0 } };
  player.add(riding.mesh); sitIn(); player.position.set(at.x, 0, at.z); player.rotation.y = at.r; cam.yaw = at.r + Math.PI; camTouched = -1e9; paintParked(); updateNearby(); paintHail(true);
  wheelBar.classList.remove('hidden'); document.body.classList.add('driving'); audio.sfx.door?.(); toast(isTouch ? 'Push the joystick to drive. Pull back to reverse.' : 'Drive with W A S D or the arrow keys.', 'good');
}
function getOut(quiet = false) {
  if (!riding?.wheel) return; const w = { ...riding.wheel }, from = riding.from; leaveCar();
  if (from && Math.hypot(w.x - from.x, w.z - from.z) > 40) rode(); // a real trip, not just sitting in it
  // Step out on the driver's side, or wherever there is room.
  for (const a of [Math.PI / 2, -Math.PI / 2, Math.PI, 0]) { const p = { x: w.x + Math.sin(w.r + a) * 1.9, z: w.z + Math.cos(w.r + a) * 1.9 }; if (navigator.free(p)) { player.position.set(p.x, 0, p.z); break; } }
  if (!quiet) save(); updateNearby();
}
function endWheel() { if (!wheelBar.classList.contains('hidden') && !riding?.wheel) { wheelBar.classList.add('hidden'); document.body.classList.remove('driving'); } }
setInterval(() => { if (state && !riding) paintParked(); }, 1000);
// Anybody standing or driving just in front of the car.
function inFront(w) {
  const x = w.x + Math.sin(w.r) * 4.2, z = w.z + Math.cos(w.r) * 4.2, near = (p, far) => p && Math.hypot(p.x - x, p.z - z) < far;
  return campusPeople.some((n) => n.mesh.visible && !n.aboard && near(n.mesh.position, 1.9)) || streetKekes.kekes.some((k) => near(k.pos, 2.4)) || [...live.peers.values()].some((p) => live.place === 'campus' && near(p.trail.at(-1), p.ride ? 2.6 : 1.9));
}
function driveOn(dt, mx, mz) {
  const w = riding.wheel, ahead = inFront(w); waitFor = ahead ? waitFor + dt : 0;
  if (ahead && w.v > 2 && performance.now() - hornAt > 2500) { hornAt = performance.now(); audio.sfx.horn(); }
  // People move out of the way; if they do not, you can still creep past.
  const hit = steer(w, { x: mx, z: mz }, dt, { top: waitFor > 2.5 ? 2 : riding.car.top, free: carFits, road: nearestRoad(w.x, w.z).dist < 5.5, wait: ahead && waitFor <= 2.5 });
  if (hit) audio.sfx.step?.('hard');
  moving = Math.abs(w.v) > 0.3; isRunning = false;
  player.position.set(w.x, 0, w.z); player.rotation.y = w.r; Object.assign(state.carPark, { x: w.x, z: w.z, r: w.r });
  if (!drag && !cam.free && w.v > 1.5 && performance.now() - camTouched > 1500) cam.yaw = lerpAngle(cam.yaw, w.r + Math.PI, 1 - 0.2 ** dt);
}
function carClick(what) {
  const [op, id] = what.split(':');
  if (op === 'show') { carPick = id; carPaint = null; renderPhone(); $('phone-screen').scrollTop = 0; return; }
  if (op === 'paint') { carPaint = id; const y = $('phone-screen').scrollTop; renderPhone(); $('phone-screen').scrollTop = y; return; }
  if (op === 'here') { closePhone(); return toast(bringCar() ? 'Your car is parked by the road nearest to you.' : 'There is no road near here.', 'good'); }
  if (riding?.car) return toast('Get out of the car first.', 'warn');
  if (op === 'buy' || op === 'sell') {
    const c = { buy: () => buyACar(state, id, carPaint || 'silver'), sell: () => sellCar(state, id) }[op];
    return showDialog({ title: op === 'buy' ? 'Buy this car?' : 'Sell this car?', sub: 'Cars', accent: '#1d4ed8', line: op === 'buy' ? 'You pay in cash today.' : 'The dealer pays 70% of the price.', closeLabel: 'Cancel', closeSmall: 'Change nothing',
      options: [{ label: op === 'buy' ? 'Yes, buy it' : 'Yes, sell it', small: 'It happens now', run: () => { carDone(c(), op); return {}; } }] });
  }
  if (op === 'use') carDone(useCar(state, id), op);
  if (op === 'spray') carDone(respray(state, id, carPaint), op);
}
function carDone(r, op) {
  if (!r.ok) return toast(r.msg, 'warn');
  if (r.cost) { logTx(op === 'buy' ? `Bought a ${r.label}` : r.label, -r.cost, 'other'); audio.sfx.spend(); } if (r.earn) logTx(`Sold your ${r.label}`, r.earn, 'other');
  if (op === 'sell' && !state.car) state.carPark = null;
  if (op === 'buy') { carPaint = null; if (!state.away && !panelOpen) bringCar(); rewardDream(); }
  if (op === 'spray') carPaint = null;
  toast(r.msg, 'good'); bankIt(); paintParked(); renderHud(); save(); cloud.push(); if (phoneApp === 'cars') renderPhone();
}
// ---------- Flagging a keke from the roadside ----------
const hailBtn = Object.assign(document.createElement('button'), { id: 'hail-btn', className: 'hidden' });
document.body.append(hailBtn);
const kekesRunning = () => state && state.minutes >= 390 && state.minutes < 1260;
function flagKeke() {
  if (!state || busy || state.away || riding) return;
  if (hailedKeke?.state === 'waiting') return openWhereTo();
  if (hailedKeke) return toast('A keke is already coming for you. Wait by the road.');
  if (!kekesRunning()) return toast('No kekes now (they run 6:30 AM – 9 PM).', 'warn');
  if (nearestRoad(player.position.x, player.position.z).dist > CURB_RANGE) return toast('Stand by the road to flag a keke.', 'warn');
  stopTravel();
  const r = streetKekes.hail(player.position);
  if (r.status === 'full') { audio.sfx.tap?.(); return toast('🙅🏾 That keke is full. It can\'t take any more passengers. Flag the next one.', 'warn'); }
  if (r.status === 'none') return toast('No free keke on the road right now. Try again soon.', 'warn');
  hailedKeke = r.keke;
  if (r.status === 'passing') { toast('🛺 A keke is coming down the road…'); return paintHail(true); }
  toast(r.metres < 20 ? '🛺 The keke is pulling over for you.' : '🛺 A keke saw you waving. Wait by the road.', 'good');
  paintHail(true);
}
hailBtn.onclick = flagKeke;
let hailSig = '';
function paintHail(force = false) {
  const p = player.position;
  const canHail = state && !busy && !panelOpen && !phoneApp && !mapMode && !state.away && !riding && !travelRoute.length && kekesRunning();
  const mode = !canHail ? '' : hailedKeke?.state === 'waiting' ? 'waiting' : hailedKeke ? 'coming' : nearestRoad(p.x, p.z).dist <= CURB_RANGE ? 'hail' : '';
  if (mode === hailSig && !force) return;
  hailSig = mode;
  hailBtn.classList.toggle('hidden', !mode);
  hailBtn.disabled = mode === 'coming';
  hailBtn.textContent = { hail: '✋ Flag a keke', coming: '🛺 Keke coming…', waiting: '🛺 Tell the driver where' }[mode] || '';
}
function updateStreetKekes(dt, day) {
  const { arrived, refused } = streetKekes.update(dt, kekesRunning() || !!hailedKeke);
  for (const k of streetKekes.kekes) if (k.shout.visible) capLabel(k.shout, camera);
  if (hailedKeke) {
    const k = hailedKeke, far = Math.hypot(k.pos.x - player.position.x, k.pos.z - player.position.z);
    if (refused === k) { hailedKeke = null; toast('🙅🏾 That keke is full. It can\'t take any more passengers. Flag the next one.', 'warn'); }
    else if (k.state === 'drive') { hailedKeke = null; toast('The keke driver got tired of waiting and drove off.', 'warn'); }
    else if (k.state === 'waiting' && far > 14) { streetKekes.dismiss(k); hailedKeke = null; toast('You walked away, so the keke drove off.'); }
    else if (arrived === k) { toast('🛺 Keke don reach! Tell the driver where you\'re going.', 'good'); if (!busy && !panelOpen) openWhereTo(); }
  }
  paintHail();
}
// ---------- Map mode (LagosLife style) ----------
// The Map tab zooms the real 3D campus out into an overview with big name boards. Drag to pan,
// pinch or scroll to zoom, tap a building to open the travel sheet, and pick how to get there.
let mapNames = false;
const youPin = makeLabel('📍 You', { size: 64, scale: 4.5, bg: 'rgba(11,90,53,0.95)' }); youPin.visible = false; scene.add(youPin);
const mapChips = document.createElement('div'); mapChips.id = 'map-chips'; mapChips.className = 'hidden';
mapChips.innerHTML = '<button data-mm="where">🔍 Where to?</button><button data-mm="off">📍 UniAbuja <span aria-hidden="true">▾</span></button><button data-mm="names" aria-pressed="false">🏷 Names</button><button data-mm="me">🎯 Me</button><button data-mm="close" aria-label="Close the map">✕</button>';
document.body.append(mapChips);
mapChips.onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.mm === 'off') openOffCampus();
  if (b.dataset.mm === 'where') openWhereTo();
  if (b.dataset.mm === 'names') { mapNames = !mapNames; b.setAttribute('aria-pressed', String(mapNames)); }
  if (b.dataset.mm === 'me') freeTarget.set(player.position.x, 0, player.position.z);
  if (b.dataset.mm === 'close') exitMap();
};
function toggleMap() { if (mapMode) exitMap(); else enterMap(); }
function enterMap() {
  if (!state || busy) return;
  if (state.away) return openOffCampus();
  if (panelOpen) closePanel();
  closePhone(); showPlaceCard(null);
  mapMode = { yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist, free: cam.free, target: freeTarget.clone() };
  cam.free = true; cam.yaw = 0; cam.pitch = 1.12; cam.dist = 190;
  freeTarget.set(clamp(player.position.x * 0.4, -50, 50), 0, clamp(player.position.z * 0.4 + 4, -50, 50));
  document.body.classList.add('map-mode'); mapChips.classList.remove('hidden'); youPin.visible = true;
  setDock('map');
}
function exitMap() {
  if (!mapMode) return;
  closeTrip();
  for (const pin of activityPins.values()) pin.visible = false;
  Object.assign(cam, { yaw: mapMode.yaw, pitch: mapMode.pitch, dist: mapMode.dist, free: mapMode.free });
  freeTarget.copy(mapMode.target); mapMode = null;
  scene.fog.near = 90; scene.fog.far = 240;
  document.body.classList.remove('map-mode'); mapChips.classList.add('hidden'); youPin.visible = false;
  setDock(null);
  updateCamera(true);
}
function panMap(dx, dy) {
  // The ground moves with your finger: right = (cos yaw, −sin yaw), forward = (−sin yaw, −cos yaw).
  const k = cam.dist / Math.max(320, view.h) * 1.25, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw);
  freeTarget.x = clamp(freeTarget.x - (c * dx + s * dy) * k, FENCE.minX, FENCE.maxX);
  freeTarget.z = clamp(freeTarget.z + (s * dx - c * dy) * k, FENCE.minZ, FENCE.maxZ);
}
function mapTap(e) {
  tapPoint.set(e.clientX / view.w * 2 - 1, 1 - e.clientY / view.h * 2);
  raycaster.setFromCamera(tapPoint, camera);
  const hit = raycaster.intersectObjects(world.buildings, true)[0];
  let L = null;
  if (hit) { let o = hit.object; while (o && !o.userData.location) o = o.parent; L = o?.userData.location || null; }
  if (!L && raycaster.ray.intersectPlane(groundPlane, groundHit)) {
    let best = 14;
    for (const x of world.locations) { const d = Math.max(Math.abs(groundHit.x - x.x) - x.w / 2, Math.abs(groundHit.z - x.z) - x.d / 2, 0); if (d < best) { best = d; L = x; } }
  }
  if (L) openTrip(L);
}

// ---------- Travel sheet ----------
const tripEl = document.createElement('div'); tripEl.id = 'trip-sheet'; tripEl.className = 'hidden'; tripEl.setAttribute('role', 'dialog'); tripEl.setAttribute('aria-modal', 'false');
document.body.append(tripEl);
const tripOpen = () => !tripEl.classList.contains('hidden');
const tripPin = makeLabel('📍 Selected', { size: 48, scale: 3, bg: '#09413b' });
tripPin.visible = false;
scene.add(tripPin);
const activityPins = new Map();
function updateActivityPins() {
  for (const pin of activityPins.values()) pin.visible = false;
  if (!mapMode || !state || !mapNames || !tripEl.classList.contains('hidden')) return;
  const day = campusNow();
  for (const L of world.locations) {
    const title = activityAt(L.id, day);
    if (!title) continue;
    let pin = activityPins.get(title);
    if (!pin) {
      pin = makeLabel(title, { size: 44, scale: 3.2, bg: '#115845' });
      activityPins.set(title, pin); scene.add(pin);
    }
    pin.position.set(L.doorPoint.x, 4, L.doorPoint.z);
    pin.visible = true;
  }
}
function closeTrip() { tripPin.visible = classPin.visible = false; tripEl.classList.add('hidden'); tripEl.innerHTML = ''; }
// rows: [{ id, icon, name, mins, price, ok, note, go }]
// Real travel time: the game clock is real, and you walk 4.5 m and ride a keke 11 m each second.
function displayedSeconds(s) {
  return s < 60 ? Math.max(5, Math.round(s / 5) * 5) : Math.round(s / 60) * 60;
}
function secsTxt(s) {
  const seconds = displayedSeconds(s);
  return seconds < 60 ? `${seconds} seconds` : `${seconds / 60} min`;
}
function quickestTrip(usable) {
  if (usable.length < 2) return null;
  const times = usable.map(r => r.seconds == null ? r.mins * 60 : displayedSeconds(r.seconds));
  const best = Math.min(...times);
  return times.indexOf(best) === times.lastIndexOf(best) ? usable[times.indexOf(best)] : null;
}
function showTrip({ icon, title, sub, blurb, rows, here = null, place, choosingArea = false }) {
  const usable = rows.filter((r) => r.ok);
  const quickest = choosingArea ? null : quickestTrip(usable);
  let pick = usable[0] || null;
  const paint = () => {
    tripEl.innerHTML = `<div class="ts-grip" aria-hidden="true"></div>
      <header><span class="ts-icon" aria-hidden="true">${icon}</span><div><h2 id="ts-title">${esc(title)}</h2><p>${esc(sub)}</p></div>${place ? starButton(place) : ''}<button class="ts-x" data-ts="close" aria-label="Close">✕</button></header>
      ${blurb ? `<p class="ts-blurb">${esc(blurb)}</p>` : ''}
      ${here ? `<button class="ts-go" data-ts="here">${esc(here.label)}</button>` : `<div class="ts-rows" role="radiogroup" aria-labelledby="ts-title">${rows.map((r, i) => `<button class="ts-row${r === pick ? ' on' : ''}" role="radio" aria-checked="${r === pick}" data-i="${i}" ${r.ok ? '' : 'disabled'}>
        <span class="ts-ri" aria-hidden="true">${r.icon}</span><span class="ts-rn"><b>${esc(r.name)}</b><small>${r.ok ? `${r.estimate || (r.seconds != null ? secsTxt(r.seconds) : r.mins + ' min')}${r === quickest ? ' · Quickest' : ''}` : esc(r.note || 'Not available')}</small></span><em>${esc(r.price)}</em></button>`).join('')}</div>
      <button class="ts-go" data-ts="go" ${pick ? '' : 'disabled'}>${pick ? choosingArea ? 'Next ›' : `Go · ${esc(pick.price)}` : 'No way to get there now'}</button>`}`;
    tripEl.setAttribute('aria-labelledby', 'ts-title');
  };
  tripEl.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (place && b.dataset.star) {
      toggleFavourite(state, place.id); save(); paint();
      tripEl.querySelector('[data-star]').focus(); return;
    }
    if (b.dataset.ts === 'close') return closeTrip();
    if (b.dataset.ts === 'here') { closeTrip(); exitMap(); return here.go(); }
    if (b.dataset.ts === 'go' && pick) { const r = pick; closeTrip(); exitMap(); return r.go(); }
    if (b.dataset.i !== undefined) { pick = rows[+b.dataset.i]; paint(); tripEl.querySelector('.ts-go')?.focus(); }
  };
  paint();
  for (const pin of activityPins.values()) pin.visible = false;
  tripEl.classList.remove('hidden');
  tripEl.querySelector('.ts-row.on, .ts-go, .ts-x')?.focus({ preventScroll: true });
}
const classPin = makeLabel('🎓 Class here', { size: 52, scale: 4, bg: 'rgba(5,83,78,.98)' });
classPin.visible = false;
scene.add(classPin);
function classTrip(id) {
  const L = locById(id);
  if (!L || busy) return;
  if (state.away) return openOffCampus();
  if (panelOpen && panelLoc === L) return closePhone();
  if (!mapMode) enterMap();
  freeTarget.set(L.doorPoint.x, 0, L.doorPoint.z + 13);
  cam.dist = 84;
  updateCamera(true);
  classPin.position.set(L.doorPoint.x, 6, L.doorPoint.z);
  openTrip(L);
  tripPin.visible = false;
  classPin.visible = true;
}
function openTrip(L) {
  classPin.visible = false;
  if (!state || busy) return;
  if (state.away) return toast('Take a keke back to campus first.', 'warn');
  closePhone();
  if (mapMode) {
    tripPin.position.set(L.doorPoint.x, 6, L.doorPoint.z);
    tripPin.visible = true;
    freeTarget.set(L.doorPoint.x, 0, L.doorPoint.z + cam.dist * .16);
  }
  const icon = PLACE_ICON[interiorType(L)] || '📍';
  const metres = routeLength(player.position, L.doorPoint);
  const near = metres !== null && metres < 3.2;
  const sub = `${(L.id === 'gate' ? mamaNote(state) : activity(L.id, campusNow())) || (L.id === state.residence ? 'Your home' : L.id === 'outside-park' ? 'Outside the Main Gate' : 'UniAbuja main campus')}${metres !== null ? ` · ${Math.round(metres)} m` : ''}`;
  if (near) return showTrip({ icon, title: L.name, sub, blurb: L.blurb, place: L, rows: [], here: { label: 'You are here · Go inside', go: () => tryInteract() } });
  if (metres === null) return showTrip({ icon, title: L.name, sub, blurb: L.blurb, place: L, rows: [{ icon: '🚶', name: 'Walk', estimate: 'Check route', price: 'Free', ok: true, go: () => walkTo(L.doorPoint, L) }] });
  const q = rideOption(metres, L), car = driveOption(L);
  if (hailedKeke?.state === 'waiting') return showTrip({ icon, title: L.name, sub: sub + ' · the keke is waiting', blurb: L.blurb, place: L, rows: [
    { icon: '🛺', name: 'Hop on this keke', seconds: q.seconds, price: q.fare ? `₦${q.fare}` : '—', ok: q.ok, note: q.reason, go: () => walkTo(L.doorPoint, L, { keke: q.fare }) },
  ] });
  showTrip({ icon, title: L.name, sub, blurb: L.blurb, place: L, rows: [
    { icon: '🚶', name: 'Walk', seconds: metres / (exhausted ? 3 : WALK_SPEED), price: 'Free', ok: true, go: () => walkTo(L.doorPoint, L) },
    { icon: '🛺', name: 'Campus keke', seconds: q.seconds, price: q.fare ? `₦${q.fare}` : '—', ok: q.ok, note: q.reason, go: () => walkTo(L.doorPoint, L, { keke: q.fare }) },
    ...(car ? [{ icon: '🚗', name: 'Drive', seconds: car.seconds, price: car.fare ? `₦${car.fare} fuel` : '—', ok: car.ok, note: car.reason, go: () => walkTo(L.doorPoint, L, { car: true }) }] : []),
  ] });
}
// Off campus: Giri, Iddo, Gwagwalada (and back to campus when you are out).
function openOffCampus() {
  if (!state || busy) return;
  const here = state.away && AREAS.find((x) => x.id === state.away);
  const dests = here ? [{ id: 'keke', name: 'Back to campus', icon: '🎓', blurb: `Back through the Main Gate. ${mamaNote(state)}.` }] : AREAS.map((A) => ({ id: A.id, name: A.name, icon: A.id === state.residence ? '🏠' : '🏘️', blurb: A.blurb }));
  if (dests.length === 1) return openAreaTrip(dests[0]);
  showTrip({ icon: '📍', title: 'Off campus', sub: 'Pick where you are going', blurb: '', choosingArea: true, rows: dests.map((d) => ({ icon: d.icon, name: d.name + (d.id === state.residence ? ' (home)' : ''), mins: AREAS.find((x) => x.id === d.id)?.mins || 0, price: 'Choose ›', ok: true, go: () => openAreaTrip(d) })) });
}
function openAreaTrip(d) {
  const rows = availableRides().map((m) => {
    const outsideReturn = state.away && m.id === 'okada';
    const dest = outsideReturn ? 'outside-park' : d.id;
    const q = tripQuote(dest, m.id);
    return { icon: m.icon, name: m.name + (outsideReturn ? ' to Outside Keke Park' : '') + (q.rush ? ' · rush hour' : '') + (q.scarce ? ' · fuel scarcity' : ''), mins: q.mins || 0, price: q.ok ? (q.fare ? fmtMoney(q.fare) : 'Free') : '—', ok: !!q.ok && state.money >= (q.fare || 0), note: q.ok ? `You need ${fmtMoney(q.fare)}` : q.reason, go: () => rideKeke(dest, m.id) };
  });
  const tr = ACTIONS[`area-${state.away}`]?.find((a) => a.mode === 'foot');
  if (state.away && tr) rows.push({ icon: '🚶', name: 'Trek back', mins: tr.mins, price: 'Free', ok: actionStatus(state, tr).ok, note: actionStatus(state, tr).reason, go: () => doAction(tr) });
  showTrip({ icon: d.icon, title: d.name, sub: state.away ? 'From ' + AREAS.find((x) => x.id === state.away).name : atOutsidePark() ? 'From Outside Keke Park' : 'For more rides, visit Outside Keke Park', blurb: d.blurb, rows });
}

// One tap from anywhere: how do you want to get home?
function goHomeSheet() {
  if (!state || busy) return;
  if (occupied()) return taskNag();
  const L = locById(state.residence), A = AREAS.find((x) => x.id === state.residence), inside = panelOpen && panelLoc?.id === state.residence && !state.inspect;
  if (inside) { closePhone(); dismissChoices(); return showHome(); }
  closePhone(); dismissChoices();
  const rows = [], place = A ? `${houseName(state)}, ${A.name}` : L.name;
  if (L && !state.away) {
    const metres = routeLength(player.position, L.doorPoint);
    if (metres !== null && metres < 3.2) return showTrip({ icon: '🏠', title: 'Go home', sub: place, blurb: '', rows: [], here: { label: 'You are here · Go inside', go: () => { arrive = 'home'; openPanel(L); } } });
    const q = metres === null ? null : rideOption(metres, L);
    rows.push({ icon: '🚶', name: 'Walk', ...(metres === null ? { estimate: 'Check route' } : { seconds: metres / (exhausted ? 3 : WALK_SPEED) }), price: 'Free', ok: true, go: () => { walkTo(L.doorPoint, L); homeBound = true; } });
    const drive = metres === null ? null : driveOption(L);
    if (drive) rows.push({ icon: '🚗', name: 'Drive', seconds: drive.seconds, price: drive.fare ? `₦${drive.fare} fuel` : '—', ok: drive.ok, note: drive.reason, go: () => { walkTo(L.doorPoint, L, { car: true }); homeBound = true; } });
    if (q) rows.push({ icon: '🛺', name: 'Campus keke', seconds: q.seconds, price: q.fare ? `₦${q.fare}` : '—', ok: q.ok, note: q.reason, go: () => { walkTo(L.doorPoint, L, { keke: q.fare }); homeBound = true; } });
  }
  const dest = state.residence, modes = [...(L && !state.away ? [] : [['keke', '🛺', 'Keke']]), ...((L && !state.away) || !myCar(state) ? [] : [['car', '🚗', 'Drive']]), ...(L && !state.away ? [] : [...(!state.away && atOutsidePark() ? [['okada', '🏍️', 'Okada']] : []), ['foot', '🚶', 'Walk']])];
  for (const [mode, icon, name] of modes) {
    const q = tripQuote(dest, mode), rich = state.money >= (q.fare || 0);
    rows.push({ icon, name, mins: q.mins || 0, price: q.ok ? (q.fare ? fmtMoney(q.fare) : 'Free') : '—', ok: !!q.ok && rich, note: q.ok ? `You need ${fmtMoney(q.fare)}` : mode === 'foot' ? 'Too far to walk in the dark' : q.reason, go: () => rideKeke(dest, mode, { home: true }) });
  }
  showTrip({ icon: '🏠', title: 'Go home', sub: place, blurb: L && state.away ? `Through the Main Gate. ${mamaNote(state)}.` : '', rows });
}

function tappedPerson(ray, people, wallDistance = Infinity) {
  const visible = people.filter(n => n.mesh.visible && !n.aboard);
  const roots = new Map(visible.map(n => [n.mesh,n]));
  for (const hit of ray.intersectObjects([...roots.keys()], true)) {
    if (hit.distance >= wallDistance) break;
    for (let o = hit.object; o && o.visible; o = o.parent) {
      if (roots.has(o)) return roots.get(o);
    }
  }
  return null;
}

function canGreet(n, from) {
  const pos = n.mesh.position;
  return n.mesh.visible && !n.aboard &&
    Math.hypot(from.x-pos.x, from.z-pos.z) < (n.isMama || n.charId ? 2.8 : 2.6) &&
    conversationSight.clear(from, pos);
}

function greetingRoute(from, n) {
  const pos = n.mesh.position;
  const bearing = Math.atan2(from.z-pos.z, from.x-pos.x);
  for (const radius of [1.65, 2.2]) {
    for (const step of [0,1,-1,2,-2,3,-3,4]) {
      const angle = bearing + step * Math.PI / 4;
      const spot = { x: pos.x + radius*Math.cos(angle), z: pos.z + radius*Math.sin(angle) };
      if (!navigator.free(spot) || !canGreet(n,spot)) continue;
      const route = navigator.route(from,spot);
      if (route?.length) return route;
    }
  }
  return null;
}

function updateOutdoorChat(elapsed) {
  // Mama Gate is stationary and doesn't run the student traffic update.
  mama.chatCooldown = Math.max(0, mama.chatCooldown - elapsed);
  if (travelPerson && (!travelPerson.mesh.visible || travelPerson.aboard)) {
    const name = travelPerson.name;
    stopTravel();
    toast(`${name} has moved on.`, 'warn');
  }
}

// She follows you with her eyes, and calls out when you come near. She only turns people back when
// they ride in from town: students who are already on campus just hear about their hair.
function mamaWatches(dt) {
  mama.hears = Math.max(0, mama.hears - dt);
  if (mama.speech && (mama.speechFor -= dt) <= 0) { mama.mesh.remove(mama.speech); mama.speech.material.map.dispose(); mama.speech.material.dispose(); mama.speech = null; mama.label.visible = !mama.aboard; }
  if (mama.speech) capLabel(mama.speech, camera, .62);
  if (mama.aboard || interior || state.away) return;
  capLabel(mama.label, camera, .42);
  const p = mama.mesh.position, dx = player.position.x - p.x, dz = player.position.z - p.z, far = Math.hypot(dx, dz);
  const want = far < 16 ? clamp(Math.atan2(Math.sin(Math.atan2(dx, dz) - mama.mesh.rotation.y), Math.cos(Math.atan2(dx, dz) - mama.mesh.rotation.y)), -1, 1) : 0;
  mama.ch.rotation.y += (want - mama.ch.rotation.y) * Math.min(1, dt * 4);
  if (far > 11 || mama.hears || mama.speech || panelOpen || phoneApp || busy) return;
  const said = callOut(state, mama.calls++);
  mama.hears = 50; mama.speechFor = 6;
  mama.speech = makeLabel(said.text, { size: 44, scale: .52, depthTest: false, bg: said.cross ? 'rgba(185,28,28,.97)' : 'rgba(255,255,255,.97)', color: said.cross ? '#fff' : '#3b1206' });
  mama.speech.position.set(0, 3, 0); mama.speech.renderOrder = 12; mama.mesh.add(mama.speech); mama.label.visible = false;
  if (said.cross) audio.sfx.whistle();
}
// She looked at you on the way in from town, and let you pass.
function showMamaPass(line) {
  document.getElementById('mama-pass')?.remove();
  const el = document.createElement('button'); el.id = 'mama-pass'; el.type = 'button';
  el.innerHTML = `<span id="mama-photo" aria-hidden="true"></span><span><b>Mama Gate let you in</b><small>${esc(line)}</small></span>`;
  el.setAttribute('role', 'status'); el.onclick = () => el.remove();
  document.body.append(el);
  drawAvatarPreview($('mama-photo'), normaliseAppearance(MAMA.appearance), 0.25, 'face', { h: 64, bg: 0xf3dcb4 });
  setTimeout(() => el.remove(), 6500);
}
const activityAt = (id, day) => activity(id, day) || (id === 'gate' && state && mamaStatus(state).here ? '👀 Mama Gate on duty' : '');

function approachPerson(n) {
  if (n.real) return meetPlayer(n.real);
  if (riding) return toast('Finish your ride before chatting.', 'warn');
  if (occupied()) return taskNag();
  if (n.chatCooldown > 0) return toast(`${n.name} is busy right now. Try again later.`, 'warn');
  if (!canGreet(n,player.position)) return walkTo(n.mesh.position, null, { meet:n });
  pauseAuto();
  stopTravel();
  chat(n);
}

function walkTo(destination, L = null, { keke = 0, meet = null, car = false } = {}) {
  if (!state || busy) return;
  if (occupied()) return taskNag();
  if (!autoWalking) {
    if (mapMode) exitMap();
    pauseAuto();
  }
  if (state.away) return toast('Take a keke back to campus first.', 'warn');
  if (panelOpen) closePanel();
  // A footprint tap always targets the entrance rather than the blocked room.
  if (!meet && !L) L = world.locations.find(l => !['field', 'gate', 'shed'].includes(l.kind) && Math.abs(destination.x - l.x) <= l.w / 2 && Math.abs(destination.z - l.z) <= l.d / 2);
  if (L) destination = L.doorPoint;
  let departure = player.position, prefix = [];
  // Manual walking can leave the avatar touching a wall (0.45 clearance).
  // Step out safely before joining the wider automatic-routing clearance.
  if (!navigator.free(departure) && departureNavigator.free(departure)) {
    outer: for (const distance of [0.4, 0.8, 1.2, 1.6]) for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8, p = { x: departure.x + Math.cos(angle) * distance, z: departure.z + Math.sin(angle) * distance };
      if (navigator.free(p) && departureNavigator.clear(departure, p)) { departure = p; prefix = [p]; break outer; }
    }
  }
  let planned = meet ? greetingRoute(departure, meet) : navigator.route(departure, destination);
  if (meet) {
    if (!planned) return toast(`Can't reach ${meet.name} from here.`, 'warn');
    destination = planned.at(-1);
  }
  // A campus keke drives on the roads: walk to the nearest road, ride, then walk the last bit to the door.
  if (keke && L && planned) {
    // The player can keep moving while the travel sheet is open.
    const current = campusKekeQuote(state, routeLength(departure, destination));
    if (!current.ok || current.fare !== keke) return toast(current.reason || 'Fare changed. Choose your trip again.', 'warn');
    const ride = planCampusRide(departure, destination);
    if (!ride) return toast('No road connection. Choose Walk instead.', 'warn');
    planned = ride.points;
  }
  const c = car && L && planned ? myCar(state) : null;
  if (car && L && planned) {
    const ride = c && planCampusRide(departure, destination, c.top); if (!ride) return toast('No road connection. Choose Walk instead.', 'warn');
    if (state.money < spinFuel(c)) return toast('Not enough money for fuel.', 'warn');
    planned = ride.points;
  }
  const route = planned && [...prefix, ...planned];
  if (!route) return toast('That spot is blocked or outside campus. Tap an open path or a building entrance.', 'warn');
  stopTravel(); travelRoute = route; travelLoc = L;
  if (meet) { travelPerson = meet; meet.pause = Infinity; }
  keys.clear(); joy.x = joy.y = 0; stick.style.transform = '';
  routeLine.geometry.dispose(); routeLine.geometry = new THREE.BufferGeometry().setFromPoints([player.position, ...route].map(p => new THREE.Vector3(p.x, 0.12, p.z)));
  destinationRing.visible = true; destinationRing.position.set(destination.x, 0.15, destination.z);
  $('travel-status').textContent = meet ? `Walking over to ${meet.name}` : L ? `Walking to ${L.name}` : 'Walking to tapped spot'; $('travel').classList.remove('hidden');
  if (keke && L) {
    state.money -= keke; logTx(`Campus keke to ${L.name}`, -keke, 'transport');
    riding = { mesh: makeKeke(), onboard: false };
    if (hailedKeke?.state === 'waiting') { streetKekes.board(hailedKeke); riding.street = hailedKeke; hailedKeke = null; }
    audio.sfx.spend(); renderHud(); save();
    $('travel-status').textContent = `Walking to pickup · ${L.name}`;
  }
  if (c) {
    payFuel(c); riding = { mesh: makeCar(c.id, c.paint, CAR_SCALE), car: c, onboard: false }; paintParked();
    $('travel-status').textContent = `Walking to your car · ${L.name}`;
  }
  if (!autoWalking) closePhone();
  guideTo(L);
  updateGuide();
}

const jEl = $('joystick'), stick = $('stick');
function moveJoy(e) {
  const r = jEl.getBoundingClientRect();
  let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const max = r.width / 2 - 10, d = Math.hypot(dx, dy);
  if (d > max) { dx *= max / d; dy *= max / d; }
  stick.style.transform = `translate(${dx}px, ${dy}px)`;
  joy.x = dx / max; joy.y = -dy / max;
}
jEl.addEventListener('pointerdown', (e) => { joy.id = e.pointerId; jEl.setPointerCapture(e.pointerId); moveJoy(e); });
jEl.addEventListener('pointermove', (e) => { if (e.pointerId === joy.id) moveJoy(e); });
const endJoy = (e) => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; stick.style.transform = ''; } };
jEl.addEventListener('pointerup', endJoy);
jEl.addEventListener('pointercancel', endJoy);
$('interact-btn').addEventListener('click', () => tryInteract());
$('prompt').addEventListener('click', () => tryInteract());
$('panel-close').addEventListener('click', () => closePanel());

// ---------- game state ----------
let state = null;
let panelOpen = false, panelLoc = null, busy = false, collapsing = false;
let moving = false, isRunning = false, walkPhase = 0;
let nearby = null, promptKey = '';
const warned = { hunger: false, energy: false, hygiene: false, bladder: false };

// A toast is a passing word on screen. Only news worth coming back to is kept under the bell: what `notify` says,
// and anything that opens an app.
function toast(msg, kind = '', app = '', keep = !!app) {
  if (state && keep) recordAlert(state, `Day ${state.day} ${fmtTime(state.minutes)}`, msg, kind, app);
  const el = document.createElement('div');
  el.className = `toast pill ${kind}`;
  el.setAttribute('role', 'status');
  const dot = document.createElement('i'); dot.setAttribute('aria-hidden', 'true');
  const span = document.createElement('span'); span.textContent = msg;
  const x = document.createElement('button'); x.className = 'pill-x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Dismiss'); x.onclick = () => el.remove();
  el.append(dot, span, x);
  $('toasts').appendChild(el);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 5000);
}
const notify = (msg, kind) => toast(msg, kind, '', true);

function fade(on, text = '') {
  $('fade-text').textContent = text;
  $('fade').classList.toggle('on', on);
}

function rewardDream() {
  const message = checkDream(state);
  if (message) notify(message, 'good');
}

// Your student also lives in your player account.
const cloud = createCloud({ call: (params, options) => accountCall('campus_save_v1', params, options), player: () => (accountRequired() ? accountId() : null),
  storage: { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v), removeItem: (k) => localStorage.removeItem(k) }, ask, reload: () => location.reload(), changed: () => paintCloud() });
function paintCloud() { const el = $('intro-cloud'); if (el) el.textContent = signedIn() && !state ? cloud.line() : ''; }
// Every sign-out button in the game comes here, and ends on the start screen.
function askSignOut() {
  closePhone();
  const wait = (on) => { $('fade-text').textContent = on ? 'Signing out…' : ''; $('fade').classList.toggle('on', on); };
  // A slow network must not hold anyone here: this browser is signed out first, and keeps its copy.
  const go = () => Promise.race([signOut(), sleep(3000)]).finally(() => location.reload());
  showDialog({ title: 'Sign out?', sub: 'Your player account', accent: '#0f766e', line: `${state.name} is waiting for you whenever you sign in again, on this phone or another.`, closeLabel: 'Stay signed in', closeSmall: 'Keep playing',
    options: [
      { label: 'Sign out', small: 'Keep a copy on this phone', run: () => { save(); wait(true); Promise.race([cloud.push(), sleep(6000)]).finally(go); return {}; } },
      { label: 'Sign out and clear this phone', small: 'Best for a phone you share', run: () => { save(); wait(true); cloud.leave().catch(() => false).then((ok) => { if (ok) { forgetChats(localStorage); return go(); } wait(false); toast('Could not reach your account, so nothing was removed. Check your connection and try again.', 'bad'); }); return {}; } },
    ] });
}
setInterval(() => { if (state && !document.hidden) cloud.push(); }, EVERY);
document.addEventListener('visibilitychange', () => { if (!state) return; if (document.hidden) { save(); cloud.hide(); } else cloud.show(); });
addEventListener('pagehide', () => { if (state) { save(); cloud.hide(); } });
function save() {
  if (!state || cloud.frozen) return;
  const priorIncome = state.memoryBook?.earned;
  const memories = syncBook(state, false, busy);
  const perks = busy ? [] : syncPerks(state, !document.hidden && gameAbs(state) === realAbs(state));
  if (perks.length) toast('🏆 ' + perks.join(' · ') + ' unlocked!', 'good', 'memories');
  for (const title of memories) toast('📖 Memory Book · ' + title, 'good', 'memories');
  if (phoneApp === 'memories' && (perks.length || memories.length || priorIncome !== state.memoryBook.earned)) {
    const expanded = document.querySelector('.perk-list')?.open;
    renderPhone();
    const list = document.querySelector('.perk-list');
    if (expanded && list) list.open = true;
  }
  localStorage.setItem(SAVE_KEY, JSON.stringify({ state, pos: [player.position.x, player.position.z], rot: player.rotation.y, at: Date.now() }));
}

function resolve(p) {
  const r = 0.45;
  for (const b of world.boxes) {
    if (p.x > b.minX - r && p.x < b.maxX + r && p.z > b.minZ - r && p.z < b.maxZ + r) {
      const dx1 = p.x - (b.minX - r), dx2 = b.maxX + r - p.x, dz1 = p.z - (b.minZ - r), dz2 = b.maxZ + r - p.z;
      const m = Math.min(dx1, dx2, dz1, dz2);
      if (m === dx1) p.x = b.minX - r; else if (m === dx2) p.x = b.maxX + r; else if (m === dz1) p.z = b.minZ - r; else p.z = b.maxZ + r;
    }
  }
  for (const c of world.circles) {
    const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), min = c.r + r;
    if (d < min && d > 1e-4) { p.x = c.x + (dx / d) * min; p.z = c.z + (dz / d) * min; }
  }
  p.x = clamp(p.x, walkBounds.minX, walkBounds.maxX);
  p.z = clamp(p.z, walkBounds.minZ, walkBounds.maxZ); // across Airport Road to the outside keke park
}

// ---- Real-time tasks: an action keeps you busy for a few real minutes. The clock never jumps.
const taskEl = Object.assign(document.createElement('div'), { id: 'task-pill', className: 'hidden' });
taskEl.setAttribute('role', 'status');
document.body.appendChild(taskEl);
let taskNagAt = 0;
const taskActive = () => !!(state?.task && state.task.until > Date.now());
const fmtLeft = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s}s`; };
const realDur = (mins) => { const s = taskSecs(mins); return s >= 60 ? `${Math.round(s / 60)} min` : `${s}s`; };
function startTask(label, secs, { sleep = false, icon = '⏳', done = '', delta = null, paidWork = false, attendedBefore, act } = {}) {
  if (secs < 5) return;
  const until = Math.max(state.task?.until || 0, Date.now()) + secs * 1000;
  state.task = { label, icon, until, start: until - secs * 1000, sleep, done, paidWork, ...(act ? { act, place: state.here } : {}), ...(delta ? { delta } : {}), ...(attendedBefore !== undefined ? { attendedBefore } : {}) };
  paintTask(); save();
}
// Stop the current action early: keep the share of the benefit for the time spent.
function cancelTask() {
  if (!taskActive()) return false;
  if (state.task.idle) { state.task = null; interior?.stopAction?.(); pauseAuto(60000); paintTask(); renderPanel(true); save(); return true; }
  const paidWork = state.task.paidWork;
  const r = stopTaskEarly(state);
  if (!r) return false;
  // You chose to stop: the auto-pilot leaves you alone for a few minutes instead of restarting it.
  pauseAuto(180000);
  if (r.money) logTx(`${r.label} (stopped early)`, r.money, paidWork ? 'hustle' : null);
  interior?.stopAction?.();
  paintTask(); renderHud(); renderPanel(true); save();
  toast(`Stopped ${r.label}. You kept ${r.kept}% of the benefit${r.money ? `, and ${fmtMoney(-r.money)} of the pay` : ''}${r.missed ? '. You left too early for it to count as attended.' : '.'}`, 'warn');
  return true;
}
function paintTask() {
  if (!state?.task) { taskEl.classList.add('hidden'); return; }
  if (!taskActive()) {
    const T = state.task; state.task = null; taskEl.classList.add('hidden');
    if (T.done) toast(T.done, 'good');
    return save();
  }
  const left = state.task.until - Date.now();
  // Align to countdown boundaries even when the 3D scene renders slowly.
  nextTaskPaint = state.task.until - Math.max(0, Math.ceil(left / 1000) - 1) * 1000;
  const txt = `${state.task.icon} ${state.task.label}`;
  if (!taskEl.firstChild) {
    taskEl.innerHTML = '<span class="tp-txt"></span><span class="tp-time"></span><button class="tp-stop" type="button">Stop</button>';
    taskEl.querySelector('.tp-stop').onclick = (e) => { e.stopPropagation(); cancelTask(); };
  }
  const span = taskEl.querySelector('.tp-txt');
  taskEl.querySelector('.tp-time').textContent = state.task.idle ? '' : `${fmtLeft(left)} left`;
  taskEl.querySelector('.tp-stop').textContent = state.task.idle ? 'Take over' : 'Stop';
  if (span.textContent !== txt) { span.textContent = txt; taskEl.querySelector('.tp-stop').setAttribute('aria-label', state.task.idle ? `Take over from ${state.task.label}` : `Stop ${state.task.label} early`); }
  taskEl.classList.remove('hidden');
}
// Busy with something you chose. A scene set while you were away makes way instead.
function occupied() {
  if (!taskActive()) return false;
  if (state.task.idle) { cancelTask(); return false; }
  return true;
}
function taskNag() {
  if (performance.now() < taskNagAt) return;
  taskNagAt = performance.now() + 3500;
  toast(`You are busy: ${state.task.label} (${fmtLeft(state.task.until - Date.now())} left). Tap Stop to end it early.`, 'warn');
}
// Things that used to skip the clock now just keep you busy for a short real time.
function spend(mins, label, opts) { if (mins >= 15) startTask(label, taskSecs(mins), opts); }

function updatePlayer(dt, routeDt = dt) {
  let ix = 0, iy = 0;
  if (!panelOpen && !busy) {
    if (keys.has('KeyW') || keys.has('ArrowUp')) iy += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) iy -= 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
    ix += joy.x; iy += joy.y;
    if (taskActive() && (ix || iy)) { taskNag(); ix = iy = 0; }
  }
  const len = Math.hypot(ix, iy);
  if (len > 1) { ix /= len; iy /= len; }
  const fast = keys.has('ShiftLeft') || keys.has('ShiftRight') || Math.hypot(joy.x, joy.y) > 0.92;
  isRunning = !cam.free && fast;
  if (exhausted) isRunning = false;
  const footSpeed = exhausted ? 3 : isRunning ? 8.5 : 4.5;
  // Tilt the head, keeping garment details and necklaces on the torso.
  const head = player.userData.appearanceParts?.head;
  if (head) head.rotation.x += ((exhausted ? .25 : 0) - head.rotation.x) * .1;
  if (!cam.free && len > 0.05) { pauseAuto(); if (travelRoute.length) { stopTravel(); } }
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
  let mx = fx * iy - fz * ix, mz = fz * iy + fx * ix;
  if (cam.free) {
    // Fly the camera instead of walking. Speed grows with height so it feels the same zoomed out.
    const fly = (fast ? 2.6 : 1.2) * Math.max(10, cam.dist) * dt;
    freeTarget.x = clamp(freeTarget.x + mx * fly, -135, 135);
    freeTarget.z = clamp(freeTarget.z + mz * fly, -135, 135);
    mx = mz = 0; ix = iy = 0;
  }
  const pos = player.position;
  let walked = 0;
  moving = false;
  if (riding?.wheel) return driveOn(dt, mx, mz);
  // Use actual movement after collisions for turning, footsteps and stamina.
  function move(x, z, seconds) {
    const oldX = pos.x, oldZ = pos.z;
    pos.x = x; pos.z = z;
    resolve(pos);
    const dx = pos.x - oldX, dz = pos.z - oldZ;
    const distance = Math.hypot(dx, dz);
    if (distance < 1e-8) return;
    moving = true;
    if (!riding?.onboard) walked += distance;
    player.rotation.y = lerpAngle(player.rotation.y, Math.atan2(dx, dz), 1 - 0.8 ** (60 * seconds));
  }

  // Keep the student's route active while browsing. Carry time across bends and
  // switch speed at the exact pickup and drop-off points, even within one frame.
  if (travelRoute.length && !panelOpen && !busy) {
    let remaining = routeDt;
    while (travelRoute.length && remaining > 0) {
      const target = travelRoute[0], dx = target.x - pos.x, dz = target.z - pos.z;
      const distance = Math.hypot(dx, dz);
      const speed = riding?.onboard ? riding.car?.top || KEKE_SPEED : footSpeed;
      const step = speed * remaining;
      if (distance > step + 1e-8) {
        move(pos.x + dx / distance * step, pos.z + dz / distance * step, remaining);
        break;
      }
      const elapsed = distance / speed;
      move(target.x, target.z, elapsed);
      if (Math.hypot(pos.x - target.x, pos.z - target.z) > 1e-6) break;
      remaining -= elapsed;
      travelRoute.shift();
      if (riding && target.pickup) {
        riding.onboard = true; player.add(riding.mesh); if (riding.car) sitIn();
        $('travel-status').textContent = `${riding.car ? '🚗 Driving' : '🛺 Riding'} to ${travelLoc.name}`;
      }
      if (riding && target.dropoff) {
        if (riding.car) { const done = riding; leaveCar(); riding = null; void done; rode(); $('travel-status').textContent = `Walking to ${travelLoc.name}`; continue; }
        riding.onboard = false; player.remove(riding.mesh); if (!riding.counted) { riding.counted = true; rode(); }
        $('travel-status').textContent = `Walking to ${travelLoc.name}`;
      }
    }
    if (!travelRoute.length) {
      const L = travelLoc, person = travelPerson;
      if (riding && !riding.counted) rode();
      stopTravel();
      if (person) chat(person);
      else if (autoPlan && L && autoPlan.place.L === L) { const p = autoPlan; autoBusy = true; setTimeout(() => autoDo(p), 250); }
      save();
    }
  } else if (Math.hypot(mx, mz) > 0.01) {
    move(pos.x + mx * footSpeed * dt, pos.z + mz * footSpeed * dt, dt);
  }
  isRunning = isRunning && walked > 0;
  if (riding?.onboard) {
    animateWalk(player, walkPhase, 0);
    riding.mesh.position.y = Math.sin(performance.now() / 60) * 0.02;
  } else if (walked > 0) {
    const prevStep = Math.floor(walkPhase / Math.PI);
    walkPhase += walked * 2.2;
    if (Math.floor(walkPhase / Math.PI) !== prevStep) audio.sfx.step('soft');
    animateWalk(player, walkPhase, Math.min(1, walked / (footSpeed * dt || 1)));
  } else animateWalk(player, walkPhase, 0);
}

function updateNearby() {
  nearby = null;
  if (!panelOpen && !busy) {
    const p = player.position;
    for (const L of world.locations) if (Math.hypot(p.x - L.doorPoint.x, p.z - L.doorPoint.z) < 3.2) { nearby = { type: 'loc', loc: L, key: L.id }; break; }
    if (!nearby && !riding && parked.visible && Math.hypot(p.x - parked.position.x, p.z - parked.position.z) < 3.4) nearby = { type: 'car', key: 'my-car' };
    if (!nearby && !riding && !travelPerson) {
      let best = Infinity;
      for (const n of [...campusPeople, ...realPeople()]) {
        if (!canGreet(n,p)) continue;
        const score = n.mesh.position.distanceTo(p) - (n.call ? 9 : 0) + (n.chatCooldown > 0 ? 3 : n.real ? -1 : 0);
        if (score < best) {
          best = score;
          nearby = { type: 'npc', npc: n, key: (n.charId || n.name) + (n.call ? ':call' : '') };
        }
      }
    }
  }
  const key = nearby ? nearby.key : '';
  if (key === promptKey) return;
  promptKey = key;
  if (!nearby) { $('prompt').classList.add('hidden'); $('interact-btn').classList.add('hidden'); return; }
  const text = nearby.type === 'car' ? `Drive ${carName(state).replace(/^Your/, 'your')}` : nearby.type === 'loc' ? `Enter ${nearby.loc.name}` : nearby.npc.call ? `${nearby.npc.name} wants to talk` : `${nearby.npc.real ? 'Say hi to' : 'Chat with'} ${nearby.npc.name}`;
  $('prompt').innerHTML = isTouch ? text : `<kbd>E</kbd>${text}`;
  $('prompt').classList.remove('hidden');
  if (isTouch) { $('interact-btn').textContent = nearby.type === 'car' ? '🚗 Drive' : nearby.type === 'loc' ? 'Enter' : nearby.npc.call ? '💬 Talk' : 'Chat'; $('interact-btn').classList.remove('hidden'); }
}

// ---------- place card ----------
const PLACE_ROLE = { hostel: 'porter', faculty: 'lecturer', library: 'librarian', cafeteria: 'cook', health: 'nurse', senate: 'clerk', sug: 'leader', sports: 'coach', gate: 'security', keke: 'driver', lodge: 'neighbour', kayzees: 'hostess', tozy: 'hostess', harmattan: 'hostess', market: 'seller', ict: 'clerk', halls: 'lecturer', press: 'clerk', snooker: 'seller', minimart: 'seller', cyber: 'clerk', privatehostel: 'porter', square: 'student', mosque: 'imam' };
const PLACE_ICON = { hostel: '🛏️', faculty: '🎓', library: '📚', cafeteria: '🍛', health: '🏥', senate: '🏛️', sug: '📣', sports: '⚽', gate: '🚧', keke: '🛺', lodge: '🏠', kayzees: '👑', tozy: '⭐', harmattan: '🔥', market: '🛒', mosque: '🕌', ict: '💻', halls: '🏫', press: '📖', snooker: '🎱', minimart: '🏪', cyber: '🖨️', privatehostel: '🏢', square: '🏟️' };
const greetings = new Map();
function greeting(L) {
  const k = `${L.id}:${state.day}`;
  if (!greetings.has(k)) greetings.set(k, { speaker: seededName(`${L.id}:greeter`), line: lineFor(PLACE_ROLE[interiorType(L)] || 'student') });
  return greetings.get(k);
}
function placeInfo(L, mode) {
  const g = greeting(L), home = L.id === state.residence, buttons = [];
  if (mode === 'near') buttons.push({ label: 'Enter', primary: true, onClick: () => tryInteract() });
  if (!home) buttons.push({ label: '🏠 Go home', onClick: goHome });
  buttons.push({ label: '📍 Go to…', onClick: goTo });
  return { mode, icon: PLACE_ICON[interiorType(L)] || '📍', name: L.name, sub: home ? 'Your home' : state.away || L.id === 'outside-park' ? 'Outside campus' : 'UniAbuja main campus', speaker: g.speaker, line: g.line, lines: placeLines(interiorType(L), Math.floor((state.minutes ?? 720) / 60) % 24), buttons };
}
function updatePlaceCard() {
  if (!state || phoneApp || busy || collapsing) return showPlaceCard(null);
  if (panelOpen && panelLoc && hasInterior(panelLoc)) return showPlaceCard(placeInfo(panelLoc, 'inside'));
  if (!panelOpen && nearby?.type === 'loc') return showPlaceCard(placeInfo(nearby.loc, 'near'));
  showPlaceCard(null);
}
function goHome() {
  if (busy) return;
  const home = locById(state.residence), A = AREAS.find((x) => x.id === state.residence);
  if (state.away) { if (state.away === state.residence) return toast('You are already home.'); return rideKeke('keke'); }
  if (panelOpen) closePanel();
  if (panelOpen) return;
  const dest = home || locById('keke');
  walkTo(dest.doorPoint, dest);
  if (!home) toast(`Walk to the Keke Park and take a keke home to ${A?.name || 'your lodge'}.`);
}
function goTo() {
  if (busy) return;
  if (state.away) return openOffCampus();
  if (panelOpen) closePanel();
  enterMap();
}

function tryInteract() {
  if (busy) return;
  if (panelOpen) { closePanel(); return; }
  if (!nearby) return;
  if (nearby.type === 'car') return takeWheel();
  if (riding?.wheel) getOut(true);
  if (nearby.type === 'loc') openPanel(nearby.loc);
  else approachPerson(nearby.npc);
}

// Mama Gate on her chair. Being good to her is how you get a pass one day.
function mamaTalk(n) {
  let r = null; const first = MAMA_HELLO[Math.floor(state.minutes / 60) % MAMA_HELLO.length], fear = state.fears?.now?.gate;
  showDialog({ near: nearBody(() => mama.ch), title: 'Mama Gate', sub: relOf(state, MAMA.name).pts >= MAMA_PASS_PTS ? 'She lets you pass now' : `${relOf(state, MAMA.name).pts} of ${MAMA_PASS_PTS} to a free pass`, line: first, onClose: () => { n.chatCooldown = 5; },
    options: () => mamaActs(state).map((o) => ({ label: o.label, small: o.small, disabled: o.off, run: () => {
      r = mamaDo(state, o.id); if (r.cost) logTx('Water for Mama Gate', -r.cost, 'food');
      trackAll({ type: 'chat' }); drop('mamagate'); const up = r.pts ? addRel(state, MAMA.name, r.pts, MAMA.title) : null; if (up && r.pts > 0) toast(up + ' She might let you pass one day.', 'good');
      if (o.id === 'greet' && fear && !beaten(state, 'gate')) { const f = meetFear(state, 'gate', 'face'); if (f) { if (f.won) audio.sfx.cheer(); return { keep: true, msg: `${f.msg}  (${f.note})` }; } }
      return { keep: true, msg: r.say + (r.note ? `  (${r.note})` : ''), kind: r.kind };
    } })) });
}
function chat(n) {
  if (!canGreet(n,player.position)) return toast(`${n.name} has moved on.`, 'warn');
  player.rotation.y = Math.atan2(n.mesh.position.x-player.position.x,n.mesh.position.z-player.position.z);
  if (n.chatCooldown > 0) { toast(`${n.name} is busy right now. Try again later.`, 'warn'); return; }
  if (n.charId) return openCharacter(n);
  if (isStudent(n.name)) return students.meet(n.name, { npc: n });
  if (n.isMama) return mamaTalk(n);
  n.pause = 1e6;
  n.mesh.lookAt(player.position.x, 0, player.position.z);
  let said = false;
  const power = () => ((phoneDead(state) || batteryLow(state)) && !askedToday(state, n.name) ? [{ label: '🔋 Ask for a power bank', small: phoneDead(state) ? 'Your phone is off' : `Your phone is at ${phonePercent(state)}%`, run: () => {
    markDone(state, `power:${n.name}`); const got = askPowerBank(state, n.name); paintBattery(); return { ...got, keep: true };
  } }] : []);
  const hello = (kind) => {
    said = true; const r = greetStranger(state, kind, n.line || LINES[Math.floor(Math.random() * LINES.length)]);
    trackAll({ type: 'chat' }); recordFriend(state, n.name); const up = addRel(state, n.name, r.pts, 'Student'); if (up && r.pts > 0) toast(up, 'good');
    return { keep: true, msg: `${r.say}  (${r.note})`, kind: r.kind };
  };
  showDialog({ near: nearBody(() => n.mesh), title: n.name, sub: `Student · ${stageOf(relOf(state, n.name).pts)}`, line: said ? '' : '…Yes?', onClose: () => { n.pause = .4; n.chatCooldown = said ? 40 : 4; },
    options: () => [...(said ? [] : HELLOS.map((h) => ({ label: h.label, run: () => hello(h.id) }))), ...power(), ...(said ? [{ label: 'Bye 👋', run: () => ({}) }] : [])] });
}

const FX_NAMES = { energy: 'Energy', hunger: 'Food', social: 'Social', knowledge: 'Test prep', hygiene: 'Hygiene', bladder: 'Bladder', fun: 'Fun' };
function describe(a) {
  if (a.open) return a.open === 'wardrobe' ? '👕 Opens your wardrobe' : '💇🏾 Opens your looks';
  const parts = [`⏱ ${actionDuration(a, state)}`];
  if (a.cost) parts.push(`−${fmtMoney(actionCost(state, a))}`);
  if (a.earn) parts.push(`+${fmtMoney(a.earn)}`);
  for (const [k, v] of Object.entries(a.fx || {})) parts.push(`${v > 0 ? '+' : '−'}${Math.abs(v)} ${FX_NAMES[k]}`);
  if (a.pantry > 0) parts.push(`+${a.pantry} noodles`);
  if (a.pantry < 0) parts.push(`uses 1 noodle pack (have ${state.pantry})`);
  return parts.join(' · ');
}

let homeView = false, homeBound = false; // only your own home on the screen (my-home.js); on the way to it
let panelSig = '', interior = null, station = null, mountToken = 0;
// Which 3D interior a place uses: off-campus areas share the lodge compound.
const interiorType = (L) => L?.id && CLUBS[L.id] ? L.id : L?.id === 'outside-park' ? 'keke' : (L?.actions?.startsWith('area-') ? 'lodge' : L?.actions);
const hasInterior = (L) => interiorTypes.has(interiorType(L));
// The interior code is loaded the first time you walk into a building, not at start-up.
let interiorsModule = null;
const loadInteriors = () => (interiorsModule ??= import('./interiors.js').catch(error=>{ interiorsModule=null; throw error; }));
const SOUND = { sfx: audio.sfx, isMuted: audio.isMuted, setMuted: (m) => { audio.setMuted(m); renderSoundBtn(); } };
// The tap that opens a menu must not also press the choice that appears under your finger.
let menuAt = 0;
$('panel-actions').addEventListener('click', (e) => { if (Date.now() - menuAt < 380) { e.stopPropagation(); e.preventDefault(); } }, true);
const choiceIcons = { sit: '🪑', look: '👀', drink: '🥤', pray: '🤲🏾', bath: '🚿', toilet: '🚽', sleep: '🌙', cook: '🍳', eat: '🍲', exercise: '⚽', dance: '🎵', phone: '📱', study: '📚', talk: '💬', interact: '✨' };

function setAllActions(open) {
  $('panel').classList.toggle('show-actions', open);
  $('panel-interior').querySelector('.interior-actions-btn')?.setAttribute('aria-expanded', String(open));
}
function dismissChoices() {
  if (!interior) return false;
  if (interior.hideRooms()) return true;
  if (!station && !$('panel').classList.contains('show-actions')) return false;
  station = null;
  setAllActions(false);
  renderPanel(true);
  return true;
}

function appendGreeting(box, line) {
  if (!line) return;
  const quote = document.createElement('p');
  quote.className = 'npc-greeting';
  quote.setAttribute('role', 'status');
  quote.textContent = `“${line}”`;
  box.append(quote);
}

// Is there light for the TV, the fan and the fridge where you are standing?
const touchLight = () => (panelLoc && CLUBS[panelLoc.id] ? true : indoorPower(state, powerOn(state), state.here === state.residence).power);
// Everything you could do in this place; `at` is the thing or spot you picked, if any.
function actionsHere(at) {
  const L = panelLoc, extra = at?.touch ? touchActions(state, at.touch, touchLight) : at?.extra || [];
  return { extra, list: [...extra, ...extraActions(state, L.actions), ...storyActions(state, L.id), ...dynamicActions(state, L.actions), ...ACTIONS[L.actions]].filter((a) => !a.show || a.show(state)) };
}
const belongs = (at, a, extra) => extra.includes(a) || !(extra.length && !at.touch) && new RegExp(at.pattern, 'i').test(a.label);
const seatsNote = (a) => { const { seats, code } = roomLesson(state, campusNow().session, panelLoc.id, a.gst); return lecturerFor(code).name + ' · ' + seats.free + ' of 100 seats left · '; };
// You tapped a thing: its choices float round it. Picking one is the same as picking it from the list.
function thingBubbles(s) {
  const { extra, list } = actionsHere(s), mine = list.filter((a) => belongs(s, a, extra)).map((a) => [a, actionStatus(state, a)]).filter(([, st]) => st.ok || st.reason !== "You don't live here" && st.reason !== RESIDENTS_ONLY).sort((x, y) => y[1].ok - x[1].ok || extra.includes(x[0]) - extra.includes(y[0]));
  const none = !mine.length, room = interior;
  showDialog({ near: nearThing(s), thing: true, title: s.label, sub: '', line: none ? 'Nothing to do here right now.' : s.line || '', onClose: () => {}, options: mine.map(([a, st]) => ({ label: a.label.replace(/ \([^)]*\)$/, ''), small: st.ok ? (a.lecture || a.gst ? seatsNote(a) : '') + brief(a) : st.reason, disabled: !st.ok,
    run: () => { setTimeout(() => { if (interior !== room || busy) return; station = s; Promise.resolve(doAction(a)).finally(() => { if (station === s) { station = null; renderPanel(true); } }); }, 0); return {}; } })) });
}
// The price and the main thing you get, short enough for a bubble.
const brief = (a) => { const d = describe(a); if (a.open) return ''; const p = d.split(' · ').slice(1); return [p.find((x) => x.startsWith('−₦')), p.find((x) => /^\+/.test(x))].filter(Boolean).join(' · '); };
function renderPanel(force = false) {
  if (!panelOpen) return;
  const L = panelLoc;
  const { extra, list } = actionsHere(station);
  const statuses = list.map((a) => actionStatus(state, a));
  const sig = Math.floor(state.minutes) + '|' + statuses.map((s) => s.ok + (s.reason || '')).join('|') + state.pantry + (state.story ? state.story.id + state.story.step : '');
  if (!force && sig === panelSig) return;
  panelSig = sig;
  $('panel-title').textContent = L.name;
  $('panel-sub').textContent = L.blurb;
  const box = $('panel-actions');
  box.innerHTML = '';
  $('panel').classList.toggle('at-station', !!station);
  if (interior) {
    const head = document.createElement('div'); head.className = 'actions-head';
    const title = document.createElement('b'); title.textContent = station ? station.label : homeView ? 'At home' : `${L.name} · all actions`;
    const close = document.createElement('button'); close.className = 'actions-close'; close.textContent = '✕'; close.setAttribute('aria-label', 'Close actions');
    close.onclick = () => { dismissChoices(); $('panel-interior').querySelector('.interior-actions-btn')?.focus({ preventScroll: true }); };
    head.append(title, close); box.append(head);
    appendGreeting(box, station?.line);
  }
  list.forEach((a, i) => {
    if (homeView && !station && !a.keep && interior?.elsewhere(a.label)) return; // only what you can do at home
    if (station && !belongs(station, a, extra)) return;
    const st = statuses[i];
    const b = document.createElement('button');
    b.className = 'action' + (a.storyOpt !== undefined ? ' story' : '');
    b.disabled = !st.ok;
    if (a.lecture) b.dataset.lecture = 'true';
    const strong = document.createElement('b');
    strong.textContent = a.label;
    const small = document.createElement('small');
    small.textContent = st.ok ? describe(a) : st.reason;
    if (st.ok && (a.lecture || a.gst)) small.textContent = seatsNote(a) + small.textContent;
    if (interior) {
      const icon = document.createElement('span');
      icon.className = 'choice-icon'; icon.setAttribute('aria-hidden', 'true');
      icon.textContent = a.storyOpt !== undefined ? '💭' : choiceIcons[routineKind(a)] || (a.touch ? '👋🏾' : '✨');
      b.append(icon);
    }
    b.append(strong, small);
    b.onclick = () => doAction(a);
    // Actions you can never do here (another student's room) are left out. On touch screens,
    // keep lecture directions visible for early arrivals alongside available activities.
    if (!st.ok && (st.reason === "You don't live here" || st.reason === RESIDENTS_ONLY || (touchUI && !station && !a.lecture && !a.keep))) b.classList.add('hidden');
    box.appendChild(b);
  });
  if (station && !box.querySelector('.action:not(.hidden)')) {
    const note = document.createElement('p');
    note.textContent = 'No actions available here right now.';
    box.appendChild(note);
  }
  if (isVisitor(L.id, state.gender) && !station && box.querySelector('.actions-head')) {
    const note = document.createElement('p'); note.className = 'visitor-note';
    note.textContent = state.gender === 'female' ? 'Boys’ hostel. You can stay in the lobby, but the rooms are for residents only.' : 'Girls’ hostel. You can stay in the lobby, but the rooms are for residents only.';
    box.querySelector('.actions-head').after(note);
  }
  if (L.id === state.residence && !station) {
    const b = document.createElement('button');
    b.className = 'action room-action'; b.textContent = 'Decorate my room';
    b.onclick = () => openPhone('room'); box.appendChild(b);
  }
}

function openPanel(L) {
  autoOpened = false;
  if (mapMode) exitMap();
  setFreeCam(false);
  stopTravel(); station = null;
  closeInterior();
  state.here = L.id;
  $('panel-close').classList.toggle('hidden', !!state.away);
  panelOpen = true;
  panelLoc = L;
  renderPanel(true);
  $('panel').classList.remove('hidden');
  setDock(null);
  $('panel-close').textContent = hasInterior(L) ? 'Exit to campus' : 'Leave';
  if (hasInterior(L)) {
    // Inside a building: the 3D interior fills the whole screen.
    const type = interiorType(L), token = ++mountToken, home = L.id === state.residence && state.inspect?.area !== L.id;
    const house = type === 'lodge' ? state.inspect?.area === L.id ? state.inspect.type : home ? houseType(state) : null : null, at = arrive === null && homeBound && home ? 'home' : arrive; arrive = null; homeBound = false;
    // Your home comes up by itself, without the street or the rest of the hostel round it.
    homeView = at === 'home' && (!!house || type === 'hostel' && home && !isVisitor(L.id, state.gender));
    document.body.classList.toggle('my-home', homeView); setDock(null);
    document.body.classList.add('inside'); $('panel').classList.add('interior-mode');
    $('panel-interior').innerHTML = '<p class="interior-loading">Opening the door…</p>';
    audio.sfx.door(); audio.ambience(audio.BED_FOR[type] || (CLUBS[type] ? 'busy' : undefined));
    if (!home) drop(type === 'lodge' ? null : type);
    loadInteriors().then(({ mountInterior }) => {
      if (token !== mountToken || !panelOpen || panelLoc !== L) return;
      const mineToo = home && !guestOf(state) && ['lodge', 'hostel'].includes(type), said = mineToo ? settleHome(state, house ? household(state, homes.view) : null) : '';
      if (said) toast(said, 'good', 'room');
      interior = mountInterior($('panel-interior'), type, {
        present: CLUBS[L.id] ? crewAt(state, L.id) : studentsInside(L.id, type === 'faculty' ? 'faculty' : L.actions, { day: state.day, minute: state.minutes, gender: HOSTEL_GENDER[L.id] || null }), yard: yardFor(L), lives: HOSTEL_GENDER[L.id] || null, party: home && type === 'hostel' ? tonight(state) : null, alone: homeView, onDecorate: mineToo && homeView ? startDecor : null, onHome: mineToo && !homeView && type === 'hostel' ? () => { if (busy) return; if (occupied()) return taskNag(); showHome(); } : null,
        live, others:crowdInside, place:CLUBS[L.id]?'in:'+L.id:state.away?'away:'+state.away:'in:'+L.id, onPlayer:meetPlayer,
        vip: CLUBS[L.id] ? isVip(state, L.id) : true, playerName: inbox.name ? '@' + inbox.name : state.name.split(' ')[0],
        onExit: homeView ? stepOut : CLUBS[L.id] ? () => leaveClub() : state.away ? null : closePanel, onStopAction: () => cancelTask(), appearance: state.appearance, gender: state.gender, wallColor: L.color, fullscreen: true,
        room: home ? (guestOf(state) ? sharedRoom(state) : ensureRoom(state)) : null, household: home && house ? household(state, homes.view) : null, car: home && house && !state.carPark ? myCar(state) : null, area: type === 'lodge' ? L.id : null, house, arrive: at, visitor: isVisitor(L.id, state.gender), sound: SOUND, guests: home && partyLive(state) ? state.party.guests : [], lines: placeLines(type, Math.floor(state.minutes / 60) % 24),
        env: () => {
          const day = campusNow();
          // A club has its own big generator.
          if (CLUBS[L.id]) return { minutes: state.minutes, power: true, generator: !powerOn(state), lamp: false, open: clubOpen(state.minutes) };
          return { ...indoorPower(state, powerOn(state), home), party: home && !!musicNow(state, powerOn(state)), football: day.football, practice: day.practice, rain: day.rain,
            open: openVenue(L.id, day.minute), lesson: roomLesson(state, day.session, L.id, type === 'faculty' || type === 'halls') };
        },
        onStation: (s) => { if (!panelOpen || busy) return; pauseAuto(); interior.hideRooms(); setAllActions(false); station = null; audio.sfx.done?.(); thingBubbles(s); },
        onRooms: dismissChoices,
        onActions: () => {
          const open = !$('panel').classList.contains('show-actions');
          interior.hideRooms();
          station = null;
          setAllActions(open);
          renderPanel(true);
          $('panel-actions').scrollTop = 0;
        },
        onEvent: (ev) => { if (ev.type === 'goal') drop('goal', { sure: true }); },
        talkingTo: id => station?.npcId === id || bubbleWith === id,
        onLeaveTalk: () => { if (station?.npcId && !busy) dismissChoices(); },
        onTalk: (npc) => {
          if (!panelOpen || busy) return;
          interior.hideRooms(); setAllActions(false);
          const line = lineFor(npc.role);
          drop(npc.role);
          // Choices round the person. Each one is a normal action, done with them.
          const choicesFor = (list) => {
            station = null; bubbleWith = npc.id;
            showDialog({ near: nearBody(() => interior?.find(npc.id)), title: npc.name, sub: npc.title, line, onClose: () => {}, options: list.map((a) => { const st = actionStatus(state, a);
              return { label: a.label, small: st.ok ? describe(a).replace(/^⏱ [^·]*(· )?/, '') : st.reason.replace(/^Get to know .* first \((.*)\)$/, '🔒 $1').replace(/^Become close friends.*$/, '🔒 Close friend'), disabled: !st.ok, run: () => { setTimeout(() => { const at = station = { npcId: npc.id, label: npc.name, pattern: '(?!)', extra: list }; Promise.resolve(doAction(a)).finally(() => { if (station === at) { station = null; renderPanel(true); } }); }, 0); return {}; } }; }) });
          };
          bubbleWith = npc.id;
          if (isStudent(npc.name)) return students.meet(npc.name, { more: () => { if (interior && panelOpen && !busy) choicesFor(socialActions(state, npc)); } });
          choicesFor([...powerActions(state, npc), ...talkActions(npc, line), ...socialActions(state, npc)]);
        },
      });
      renderPanel(true);
      if (isVisitor(L.id, state.gender)) toast(`Porter: "${state.gender === 'female' ? 'Boys' : 'Girls'}' hostel. Visitors stop here in the lobby o!"`, 'info');
    }).catch(() => { $('panel-interior').innerHTML = '<p class="interior-loading">Could not load the inside of this building. Check your connection and try again.</p>'; });
  }
  promptKey = '__';
}
// Out of your home: to your gate on the street, or into the corridor of the hostel. And back in.
function stepOut() {
  if (!homeView || !panelLoc) return;
  const L = panelLoc, at = interior?.outside || 'gate';
  if (state.away) return openArea(state.away, 'gate');
  arrive = at === 'gate' ? null : at; openPanel(L);
}
function showHome() {
  if (homeView) return interior?.recentre();
  if (state.away) return openArea(state.away, 'home');
  arrive = 'home'; openPanel(panelLoc);
}
// Something that is done on the street or elsewhere in the hostel: go out first, then do it.
async function outFor(label) {
  if (!homeView || !interior?.elsewhere(label)) return;
  const L = panelLoc; stepOut();
  for (let i = 0; i < 100 && !(interior && !homeView); i++) await sleep(100);
  return panelLoc?.id === L.id;
}
function closeInterior() {
  homeView = false; document.body.classList.remove('my-home');
  mountToken++;
  endDecor(); interior?.dispose(); interior = null;
  $('panel-interior').replaceChildren();
  if (state && !state.away) audio.ambience('campus');
  document.body.classList.remove('inside');
  $('panel').classList.remove('interior-mode', 'show-actions', 'at-station');
}
function closePanel() {
  if (busy || state?.away) return;
  panelOpen = false;
  setDock(null);
  closeInterior(); station = null;
  $('panel').classList.add('hidden');
}

// The yard behind a hostel that fetches water: whether the taps upstairs are dry, and how many people are in line.
function yardFor(L) {
  if (!hasYard(L.id) || isVisitor(L.id, state.gender)) return null;
  const w = waterOn(L.id, (state.epochDay || 0) + state.day - 1); return { ...w, crowd: w.empty ? 2 : crowdAt(state.minutes, w.dry) };
}
// Somebody tries to fetch before you.
function lineJumper() {
  const known = studentsInside(state.residence, 'hostel', { day: state.day, minute: 1300, gender: state.gender }), name = known[Math.floor(Math.random() * known.length)], m = studentBy(name);
  return new Promise((done) => { let said = false; showDialog({ title: name || 'Somebody', sub: 'Is jumping the line', appearance: m?.look, cls: 'talk', accent: '#7a4a1e', line: jumpLine(Math.floor(Math.random() * 9)), closeLabel: 'Say nothing', closeSmall: '', onClose: () => { if (!said) { said = true; done(); } },
    options: [['talk', '“Go to the back!”', 'The line may support you'], ['let', 'Let them go', '+3 Social'], ['yab', '😂 Yab them', '']].map(([id, label, small]) => ({ label, small, run: () => answerJump(state, id, name) })) }); });
}
async function doAction(a, automatic = false) {
  if (busy) return;
  if (occupied()) return taskNag();
  if (a.sleep && !a._roomieDone && actionStatus(state, a).ok) {
    if (!automatic && !state.gear?.earplugs && atHomeNow() && musicNow(state, powerOn(state))) return noiseDialog(() => doAction({ ...a, _roomieDone: true }, automatic));
    const ev = atHomeNow() && tonight(state) ? null : roommateEvent(state);
    if (ev) addFeeling(state, 'roommate', '🔊', 'Noisy roommate', 'Music at midnight. Who does that?', -4, 6);
    if (ev) return showDialog({ title: ev.who, sub: state.away ? 'Your neighbour' : 'Your roommate', line: ev.line, accent: '#7c3aed', options: ev.options, onClose: () => doAction({ ...a, _roomieDone: true }, automatic) });
  }
  const dread = !automatic && !a._brave && fearOf(a); if (dread && stirs(state, dread) && actionStatus(state, a).ok) return fearCard(dread, () => doAction({ ...a, _brave: true }));
  if (a.ask === 'shout' && !a.stage && actionStatus(state, a).ok) return askShout(a);
  if (homeView && !a.emote && !a.touch && interior?.elsewhere(a.label) && actionStatus(state, a).ok) { busy = true; let out = false; try { out = await outFor(a.label); } finally { busy = false; } if (!out) return; }
  const room = interior;
  const target = automatic || a.gig ? null : station;
  if (target?.npcId && !room?.canConverse(target.npcId)) {
    dismissChoices();
    return toast('Move closer and tap them again to talk.', 'warn');
  }
  if (room && !a.emote && !target?.npcId && actionStatus(state, a).ok) {
    busy = true;
    station = null;
    setAllActions(false); $('panel').classList.remove('at-station');
    let arrived;
    try { arrived = await room.walkToAction(a, target); }
    finally { busy = false; }
    if (!arrived || interior !== room || taskActive()) return;
  }
  // The line at the taps: you stand in it until your bucket is full.
  if (a.fetch && room) {
    busy = true; let got = false; try { if (!automatic && Math.random() < .25) await lineJumper(); got = await room.fetchWater(); } finally { busy = false; }
    if (!got || interior !== room) return;
  }
  if (a.touch && a.open) { interior?.stopAction?.(); return openPhone(a.open); }
  if (a.ride) return rideKeke(a.ride, a.mode);
  if (a.venue) return clubDoor(a.venue);
  const before = state.money, txBefore = state.txId || 0, t0 = state.day * 1440 + state.minutes, here = state.here;
  busy = true;
  // Gestures play out in the room instead of behind the fade screen.
  const gesture = !!(a.emote && interior && actionStatus(state, a).ok);
  if (gesture) {
    // Clear the choices so both characters and the reply are visible.
    interior.emote?.(a.emote, station?.npcId, a.sayLine);
    station = null;
    setAllActions(false);
    $('panel').classList.remove('at-station');
    await sleep(1300);
  }
  else if (!room) { fade(true, `${a.label}…`); await sleep(850); }
  const snap = Object.fromEntries([...TASK_STATS, 'money'].map((k) => [k, state[k]])), attendedBefore = state.attended;
  const res = perform(state, a, notify, { clock: false });
  if (state.money !== before) {
    // Pay and payouts that were logged on their own (shift pay, 18:00 payouts) are not counted twice.
    const logged = (state.tx || []).filter((e) => e.id > txBefore).reduce((s, e) => s + e.amt, 0);
    const net = state.money - before - logged;
    logTx(a.label, net, net > 0 && (a.earn || a.gig) ? 'hustle' : null);
    audio.sfx[state.money > before ? 'coin' : 'spend']();
  }
  if (res.kind === 'bad') audio.sfx.bad(); else audio.sfx.done();
  renderHud();
  renderPanel(true);
  if (!room) { await sleep(200); fade(false); }
  toast(res.msg, res.kind);
  busy = false;
  void t0;
  if (!res.fail && a.pass) { save(); return openClub(a.club, interior?.spot); } // the rope opens
  if (!res.fail) {
    if (a.stage) clubShow(a);
    const bonus = (a.gig || a.earn) ? certBonus(state, a.label, state.money - before) : 0;
    if (bonus) { state.money += bonus; logTx('Certificate bonus', bonus, 'hustle'); toast(`🎓 Your certificate earned you an extra ${fmtMoney(bonus)}.`, 'good'); }
    if (a.party) setTimeout(() => trackAll({ type: 'party' }), 0);
    startTask(a.label.replace(/\s*\(.*\)$/, ''), actionSecs(a, state), { act: room ? a.label : undefined, sleep: !!a.sleep, icon: a.sleep ? '😴' : a.lecture ? '📚' : '⏳', done: a.sleep ? 'You woke up. Good morning!' : '', delta: taskDelta(snap, state), paidWork: state.tx.some(t => t.id > txBefore && t.cat === 'hustle' && t.amt > 0), attendedBefore: a.lecture ? attendedBefore ?? null : undefined });
    if (room && !gesture && state.task) {
      station = null;
      setAllActions(false); $('panel').classList.remove('at-station');
      const lesson = (a.lecture || a.gst) && roomLesson(state, campusNow().session, state.here, a.gst);
      room.performAction(a, state.task.until, lesson);
    }
    trackAll({ type: 'action', ...a, here });
    afterFear(a);
    if (a.onceId) markDone(state, a.onceId);
    if (a.chat) trackAll({ type: 'chat' });
    if (a.buys) trackAll({ type: 'buy', id: a.buys });
    if (a.friend) { recordFriend(state, a.friend); const up = addRel(state, a.friend, 5); if (up) toast(up, 'good'); }
    if (a.restyle) applyCharacterAppearance(player, state.appearance);
    recordAction(state, a, state.money - before, panelLoc?.name);
    rewardDream();
    if (a.storyOpt !== undefined) { applyRewards(storyAdvance(state, a.storyOpt)); renderPanel(true); }
  }
  save();
}

async function collapse() {
  stopTravel(); closeInterior();
  collapsing = busy = true;
  panelOpen = false;
  $('panel').classList.add('hidden');
  fade(true, 'You collapsed from exhaustion…');
  await sleep(1500);
  const H = world.locations.find((l) => l.id === 'health');
  player.position.set(H.doorPoint.x + 1.5, 0, H.doorPoint.z);
  state.energy = 40;
  setTimeout(() => startTask('Recovering at the Health Centre', 90, { sleep: true, icon: '🏥', done: 'You feel a bit better. Eat and sleep properly!' }), 0);
  const fee = Math.min(state.money, 1000);
  state.money -= fee;
  fade(false);
  notify(`You woke up at the Health Centre. Treatment cost ${fmtMoney(fee)}. Get some proper sleep!`, 'bad');
  collapsing = busy = false;
  save();
}

function checkVitals() {
  if (state.energy <= 0 && !collapsing) { collapse(); return; }
  if (state.hunger <= 0 && !warned.hunger) { warned.hunger = true; toast("You're starving! Go and eat something.", 'bad'); }
  if (state.hunger > 10) warned.hunger = false;
  if (state.energy < 15 && !warned.energy) { warned.energy = true; toast("You're exhausted. Head to the hostel and sleep.", 'warn'); }
  if (state.energy > 25) warned.energy = false;
  if (state.bladder < 20 && !warned.bladder) { warned.bladder = true; toast('You need to ease yourself. Find a toilet fast!', 'warn'); }
  if (state.bladder > 30) warned.bladder = false;
  if (state.hygiene < 20 && !warned.hygiene) { warned.hygiene = true; toast('People are holding their nose around you. Go and bath!', 'warn'); }
  if (state.hygiene > 30) warned.hygiene = false;
}

// ---------- HUD ----------
buildHud({ onSound: () => { audio.setMuted(!audio.isMuted()); renderSoundBtn?.(); }, isMuted: () => audio.isMuted(), onMoney: () => openPhone('wallet'), onOpen: () => openCharSheet() });
function renderHud() {
  paintHud(state);
  const alerts = unreadAlerts(state);
  const unread = chatsWaiting() + alerts, dock = realWaiting() + (state.chatUnread || 0); // the bell counts alerts; the phone counts messages
  const bell = $('alert-count');
  if (bell) bell.textContent = alerts || '';
  if (phoneApp === 'messages' && (lastAlert !== state.inbox[0] || lastChats !== unread - alerts)) renderPhone();
  const count = dock > 99 ? '99+' : dock ? String(dock) : '';
  const badge = $('dock-unread');
  if (badge.textContent !== count) {
    badge.textContent = count;
    $('dock-phone').setAttribute('aria-label', count ? `Phone, ${count} unread` : 'Phone');
  }
  const status = $('dock-me');
  const portraitKey = 'me:' + JSON.stringify(state.appearance);
  if (status.dataset.look !== portraitKey) {
    status.dataset.look = portraitKey;
    const url = portraitURL(portraitKey, state.appearance);
    if (url) {
      const portrait = new Image();
      portrait.alt = ''; portrait.src = url;
      status.replaceChildren(portrait);
    }
  }
  const currentMood = mood(state);
  const expression = expressionForMood(currentMood.label, taskActive() && state.task.sleep);
  setExpression(player, expression);
  interior?.setExpression?.(expression);
  const moodScore = currentMood.score;
  const title = `My character · Mood ${moodScore}/100 · ${lowestNeed(state)}`;
  if (status.title !== title) {
    status.dataset.score = String(moodScore);
    status.style.setProperty('--mood', moodScore + '%');
    status.title = title;
    status.setAttribute('aria-label', status.title + ' · View needs');
  }
  if (bigSheetOn?.kind === 'where') bigSheetOn.paint(true);
  if (bigSheetOn?.kind === 'char' && (charTab === 'needs' || charTab === 'feel')) bigSheetOn.paint(true);
}

const mm = $('minimap'), mctx = mm.getContext('2d');
function drawMinimap() { try { paintMinimap(mm, mctx, world, npcs, player); } catch (e) { console.warn('minimap', e); } }

// ---------- lighting ----------
const dustNow = () => CLIMATES[state ? climateNow(state) : climateOn(Date.now() / 864e5)].dust;
function updateLighting(h) {
  // Match the phone map's daylight exposure without changing the simulation clock.
  paintSky({ scene, hemi, sun, world, rain: !mapMode && state && campusNow().rain, dust: mapMode ? 0 : dustNow() },
    mapMode ? 11 : h, player.position, state ? powerOn(state) : true, Date.now());
}

const camTarget = new THREE.Vector3(), camDesired = new THREE.Vector3();
// When a building comes between the camera and your character, swing round to a clear side.
// Your own steering and camera moves come first.
const sightBlocks = viewBlocks(world.locations);
let camTouched = -1e9, sightTimer = 0, swingTo = null, wasInside = false;
function clearTheView(dt) {
  if (!state || cam.free || mapMode || state.away || riding?.wheel) { swingTo = null; return; }
  const steering = Math.hypot(joy.x, joy.y) > 0.05 || ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].some((k) => keys.has(k));
  const out = wasInside && !interior; wasInside = !!interior;
  if (interior || drag || steering || performance.now() - camTouched < 4000) { swingTo = null; return; }
  if (out) { cam.yaw = clearYaw(player.position, cam.yaw, cam.pitch, cam.dist, sightBlocks); swingTo = null; return; }
  if ((sightTimer -= dt) <= 0) {
    sightTimer = 0.35;
    if (swingTo === null) { const to = clearYaw(player.position, cam.yaw, cam.pitch, cam.dist, sightBlocks); if (to !== cam.yaw) swingTo = to; }
  }
  if (swingTo === null) return;
  cam.yaw += (swingTo - cam.yaw) * (1 - 0.94 ** (60 * dt));
  if (Math.abs(swingTo - cam.yaw) < 0.02) swingTo = null;
}
const camOffset = new THREE.Vector3();
function updateCamera(snap = false, dt = 1 / 60) {
  camTarget.copy(cam.free ? freeTarget : player.position).y += 1.7;
  const cp = Math.cos(cam.pitch), reach = cam.dist + (riding?.wheel && !cam.free ? 4.5 : 0);
  camDesired.set(camTarget.x + Math.sin(cam.yaw) * cp * reach, camTarget.y + Math.sin(cam.pitch) * reach, camTarget.z + Math.cos(cam.yaw) * cp * reach);
  // Ease the angle and distance only. Trailing behind the player shook the whole view when frames were uneven.
  camDesired.sub(camTarget);
  if (snap) camOffset.copy(camDesired); else camOffset.lerp(camDesired, 1 - 0.8 ** (60 * dt));
  camera.position.copy(camTarget).add(camOffset);
  // A nearer near-plane than needed wastes depth precision, and far-off walls start to flicker.
  const near = clamp(camOffset.length() * .06, .1, 3);
  if (Math.abs(near - camera.near) > camera.near * .05) { camera.near = near; camera.updateProjectionMatrix(); }
  camera.lookAt(camTarget);
  updateSightPlanes(sightPlanes, camera.position, camTarget, !!state && !cam.free);
}

// ---------- start ----------
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const p2 = (n) => String(n).padStart(2, '0');
const locById = (id) => world.locations.find((L) => L.id === id);

function migrate(s) {
  s.faculty ??= 'science'; s.dept ??= 'Computer Science'; s.deptCode ??= 'CSC'; enrolIn(s, s.deptCode);
  ensureBattery(s);
  if (!locById(s.residence) && !AREAS.some((A) => A.id === s.residence)) s.residence = 'hostel-ob';
  if (s.inspect && (s.away !== s.inspect.area || !houseById(s.inspect.type))) delete s.inspect;
  s.inbox ??= []; s.tx ??= []; s.away ??= null; s.hygiene ??= 80; s.bladder ??= 80; s.savings ??= 0; s.fun ??= 70;
  // Preserve the saved choice. Only legacy saves need a one-time choice at setup.
  if (!s.gender && HOSTEL_GENDER[s.residence]) s.gender = HOSTEL_GENDER[s.residence];
  // Saves from before gender was picked on the ID card took it from the hostel, so a girl who chose Old
  // Boys became "male". Trust a look that is clearly a girl's, once.
  if (!s.genderChecked) { if (s.gender === 'male' && looksFemale(s.appearance)) s.gender = 'female'; s.genderChecked = true; }
  // Nobody lives in a hostel for the other gender: move them to the matching hostel.
  if (s.gender && HOSTEL_GENDER[s.residence] && !residenceAllowed(s.residence, s.gender)) {
    const to = matchingHostel(s.residence), from = locById(s.residence)?.name || 'your hostel';
    s.residence = to;
    recordAlert(s, `Day ${s.day}`, `🛏️ Hostel corrected: you were listed in ${from}, but it is for ${s.gender === 'female' ? 'boys' : 'girls'}. Your bed space is now in ${locById(to)?.name}.`, 'info');
  }
  // Saves from before school fees: an average family whose parents already paid this session.
  if (!s.background) {
    s.background = 'regular';
    const n = sessionOf(s.day);
    s.fees ??= { session: n, ...feeBill(s), paid: true, payer: 'parents', paidDay: s.day, deadline: sessionStart(n) + FEE_WINDOW - 1 };
  }
  ensureWardrobe(s);
  if (s.gender) s.appearance.gender = s.gender;
  if (settleHouse(s)) recordAlert(s, `Day ${s.day}`, '🏠 Your lodge is now a self-contain: your own room, toilet and kitchenette, at the same rent. Open House Agent on your phone to see bigger houses.', 'good');
  ensureRoom(s);
}

function logTx(label, amt, cat) { ledgerLog(state, label, amt, cat); }

let arrive = null;
// ---------- Decorating your home ----------
let decorBar = null;
function startDecor() {
  if (decorBar) return;
  if (!interior || busy || taskActive() || !atOwnHome() || guestOf(state)) return toast('Finish what you are doing first.', 'warn');
  dismissChoices(); if (phoneApp) closePhone();
  decorBar = openDecor({ state, room3d: interior, household: isOffCampus(state) ? household(state, homes.view) : null, esc, money: fmtMoney, toast,
    paid: (label, n) => { logTx(label, n, 'other'); audio.sfx.spend(); if (n < 0) trackAll({ type: 'buy', id: label }); rewardDream(); renderHud(); save(); },
    onClose: (quiet) => { decorBar = null; save(); if (quiet) return; cloud.push(); homes.sync(true); renderPanel(true); } });
}
const endDecor = () => decorBar?.close(true);
function openArea(id, at = null) {
  const A = AREAS.find((x) => x.id === id);
  if (state.venue && at === null && clubIn(id)?.id === state.venue && clubOpen(state.minutes)) return openClub(state.venue);
  delete state.venue;
  arrive = at;
  player.visible = false;
  openPanel({ id: A.id, name: A.name, blurb: A.blurb + (state.residence === A.id ? ` Your ${houseName(state)} is here.` : ''), actions: 'area-' + A.id });
}

// ---------- Night clubs ----------
// You stay in the town (state.away) and state.venue says which club you are inside.
function openClub(id, at = null) {
  const C = CLUBS[id]; state.venue = id; arrive = at; player.visible = false;
  openPanel({ id, name: C.name, blurb: C.blurb, actions: id, color: C.wall });
  const here = walkedIn(state, id); if (here) setTimeout(() => state.venue === id && toast(here.msg, 'good'), 2500);
}
function leaveClub(msg = '') {
  const area = state.away; delete state.venue; openArea(area, 'club'); if (msg) toast(msg, 'info'); save();
}
const naira = (n) => '₦' + n.toLocaleString('en-NG');
function clubDoor(id) {
  if (!clubOpen(state.minutes)) return toast(CLOSED, 'warn');
  const C = CLUBS[id], enter = (vip) => { const r = payDoor(state, id, vip); if (!r.ok) return { keep: true, msg: r.msg, kind: 'bad' }; setTimeout(() => { save(); trackAll({ type: 'club', id }); openClub(id); }, 0); return { msg: vip ? `Welcome to ${C.name}. The VIP rope is open for you.` : `Welcome to ${C.name}!`, kind: 'good' }; };
  const fee = doorFee(state, id), vipFee = doorFee(state, id, true), can = (n) => state.money >= n;
  showDialog({ title: C.name, sub: 'Bouncer at the door', accent: '#6d28d9', appearance: { gender: 'male', full: 'suit', topColor: 'black', skin: 'dark', hair: 'short' }, line: fee ? 'Good evening. Eighteen and above. Regular or VIP?' : isVip(state, id) ? 'Welcome back, boss. Go straight in.' : 'I remember you. Go in.', closeLabel: 'Not tonight', closeSmall: 'Stay outside',
    options: [{ label: fee ? 'Regular entry' : 'Go in', small: fee ? `${naira(fee)} for the night` : 'You already paid tonight', disabled: !can(fee), run: () => enter(false) },
      ...(isVip(state, id) ? [] : [{ label: 'VIP entry', small: `${naira(vipFee)} · the roped lounge, big sofas and platters`, disabled: !can(vipFee), run: () => enter(true) }])] });
}
function askShout(a) {
  showDialog({ title: 'DJ booth', sub: naira(a.cost), accent: '#6d28d9', line: 'What should I tell them?', closeLabel: 'Leave it', closeSmall: 'Pay nothing',
    options: SHOUTS.map((t, i) => ({ label: `“${inbox.name ? '@' + inbox.name : state.name.split(' ')[0]} ${t}”`, small: '', run: () => { setTimeout(() => doAction({ ...a, stage: ['shout', i] }), 0); return {}; } })) });
}
// Your moment, on your own screen and for the real players in the club with you.
function clubShow(a) { const [kind, n] = a.stage; interior?.show(kind, { ...showInfo(a.club, kind, n), mine: true }); live.club(kind, n); if (kind !== 'song') audio.sfx.cheer(); }
function seeClub(m) {
  if (!interior?.club || !state.venue) return; const p = [...live.peers.values()].find((x) => x.name === m.from), at = p?.trail.at(-1);
  if (at) interior.show(m.kind, { ...showInfo(state.venue, m.kind, m.n), who: '@' + m.from, at: { x: at.x, z: at.z } });
}
// Lights on at four in the morning: everybody out, once you finish what you are doing.
// ---------- The neighbour's music ----------
const atHomeNow = () => !!interior && panelOpen && (state.away || panelLoc?.id) === state.residence;
let heardNoise = '';
function nextDoor() {
  const m = atHomeNow() && musicNow(state, powerOn(state)); if (!m) return audio.clubMusic(null);
  const at = interior.spot, hostel = panelLoc?.actions === 'hostel', hall = hostel && !homeView && at.floor === 1, door = Math.hypot(at.x - 8.75, at.z - 1.5);
  const h = through({ inside: partying(state) || hall && at.x > 4.5 && at.z > 1.5, corridor: hall && at.z <= 1.5 && at.z >= -2 ? door : null, floor: hostel ? at.floor : 1 }, m.level);
  audio.clubMusic(m.style, h.level * (taskActive() && state.task.sleep ? .5 : 1), h.cut);
  if (heardNoise !== m.night + '' && !busy && !document.getElementById('npc-dialog')) { heardNoise = m.night + ''; toast(`🔊 ${m.who} just started playing music. Open the list at the top to do something.`, 'warn'); }
}
function noiseDialog(after) {
  const m = musicNow(state, powerOn(state)); if (!m) return after?.();
  const look = studentBy(m.who)?.look;
  showDialog({ title: m.who, sub: 'Playing music next door', appearance: look, cls: 'talk', accent: '#7c3aed', line: `It’s ${fmtTime(state.minutes)} and the wall is shaking. What will you do?`, closeLabel: after ? 'Try to sleep like that' : 'Leave it', closeSmall: '', onClose: after,
    options: NOISE_ACTS(state, HOSTEL_GENDER[state.residence]).filter((o) => !o.off).map((o) => ({ label: o.label, small: o.small, run: () => { const r = noiseAct(state, o.id); if (r?.joined) audio.sfx.cheer(); nextDoor(); return r; } })) });
}
// ---------- Fears (fears.js) ----------
const fearOf = (a) => (a.test ? 'test' : a.bath ? 'lizard' : a.lecture || a.gst ? 'crowd' : null);
const newFear = (msg) => { if (!msg) return; setTimeout(() => { audio.sfx.heart(); toast(msg, 'warn'); }, 2600); save(); };
// It shows its face. `then` is what you were about to do; it goes on only if you face it.
function fearCard(id, then = null) {
  const F = FEARS[id], beatenDays = () => `${FEAR_DAYS - Math.min(FEAR_DAYS, state.fears.now[id].left)} of ${FEAR_DAYS} days beaten`; let r = null; audio.sfx.heart();
  showDialog({ title: `${F.icon} ${F.name}`, sub: beatenDays(), cls: 'talk fear', accent: '#5b21b6', line: fearScene(state, id), closeLabel: 'Not now', closeSmall: '', onClose: () => { if (r && !r.ran) then?.(); },
    options: () => (r ? [] : fearOptions(state, id).map((o) => ({ label: o.label, small: o.small, run: () => { r = meetFear(state, id, o.id); if (r.won) audio.sfx.cheer(); document.getElementById('npc-dialog')?.classList.toggle('calm', !r.ran); setTimeout(() => { const el = document.getElementById('npc-dialog'); if (!el) return; el.querySelector('.gate-head p').textContent = r.won ? 'Beaten for good' : beatenDays(); el.querySelector('[data-i=close]').firstChild.textContent = r.ran ? 'Leave it' : 'Continue'; }, 0); return { msg: `${r.msg}  (${r.note})`, kind: r.kind === 'bad' ? 'bad' : '', keep: true }; } }))) });
}
function afterFear(a) {
  if (a.test) { const p = state.grades.at(-1)?.points ?? 5; if (p < 2) newFear(takeFear(state, 'test', p ? .5 : 1)); }
  if (a.lecture || a.gst) { if (beaten(state, 'crowd')) state.social = clamp(state.social + 3, 0, 100); else newFear(takeFear(state, 'crowd', 1 / 14)); }
  if (a.bath) { if (beaten(state, 'lizard')) state.fun = clamp((state.fun ?? 60) + 4, 0, 100); else newFear(takeFear(state, 'lizard', 1 / 10)); }
}
// The ones that find you by themselves: the dark, Mama Gate and your balance.
const inTheDark = () => { const h = state.minutes / 60; if (!atHomeNow() || h >= 6 && h < 19) return false; const p = indoorPower(state, powerOn(state), true); return !p.power && !p.lamp; };
const byMama = () => !interior && !state.away && !mama.aboard && Math.hypot(player.position.x - mama.mesh.position.x, player.position.z - mama.mesh.position.z) < 10;
function fearTick() {
  if (busy || riding || mapMode || phoneApp || taskActive() || document.hidden || !trayEl.hidden || !state.coachDone && state.day < 3 || document.querySelector('#npc-dialog, #gate-stop, #knock')) return;
  const dark = inTheDark(); if (dark) newFear(wear(state, 'dark', 3)); if (state.money < 300) newFear(takeFear(state, 'broke'));
  for (const [id, here] of [['dark', () => inTheDark()], ['gate', byMama], ['broke', () => state.money < 2000]]) if (stirs(state, id) && here()) { fearSeen(state, id); knockCard(FEARS[id].name, () => fearCard(id), FEARS[id].icon, () => !!state.fears?.now?.[id]); return; }
}
// Somebody at the door: a small card you can answer or leave. It goes away by itself.
function knockCard(text, run, icon = '🚪', ok = null) {
  const door = icon === '🚪', heard = () => (door ? audio.sfx.knock() : audio.sfx.message?.()); document.getElementById('knock')?.remove(); heard();
  const el = Object.assign(document.createElement('button'), { id: 'knock', type: 'button' }); el.setAttribute('role', 'status'); el.innerHTML = `<i aria-hidden="true">${icon}</i><span><b>${esc(text)}</b><small>${ok ? 'Tap to face it' : 'Tap to answer'}</small></span>`;
  const again = setTimeout(() => { if (el.isConnected) heard(); }, 7000), off = setTimeout(() => el.remove(), 26000);
  el.onclick = () => { clearTimeout(again); clearTimeout(off); el.remove(); if (!busy && !taskActive() && (ok ? ok() : door ? atHomeNow() : state.venue)) run(); };
  document.body.append(el);
}
function clubTick() {
  const C = state.venue && CLUBS[state.venue], town = !C && state.away && interior?.plan?.clubAt, song = C && interior?.club?.showing === 'dorime' ? 'dorime' : C?.music;
  if (C && clubOpen(state.minutes)) audio.clubMusic(song, 1);
  else if (town && clubOpen(state.minutes)) { const s = interior.spot, d = Math.hypot(s.x - town.door.x, s.z - town.door.z); audio.clubMusic(CLUBS[town.id].music, Math.max(0, 1 - d / 26) * .8, true); }
  else nextDoor();
  if (C && !clubOpen(state.minutes) && !busy && !taskActive() && interior) { const n = spentTonight(state); leaveClub(`It is past 4 AM. ${C.name} has closed.${n ? ` You spent ${naira(n)} tonight.` : ''}`); }
}

const RIDE_VERB = { keke: 'Keke', okada: 'Okada', bus: 'School bus', car: 'Drive', foot: 'Trek' };
function arriveOnCampus(L) {
  state.away = null; delete state.venue;
  player.visible = true;
  panelOpen = false;
  $('panel').classList.add('hidden');
  player.position.set(L.doorPoint.x, 0, L.doorPoint.z);
  paintParked(); updateCamera(true);
}

// A dialogue box for campus characters and events: a portrait, what they say, and choices.
// Each option's run() returns { msg, kind, mins } and may keep the box open with keep: true.
// The person on the screen, for the bubbles round them. `find` gives their 3D body, or null once they are gone.
const headAt = new THREE.Vector3(), feetAt = new THREE.Vector3();
function nearBody(find) {
  let undo = null;
  return {
    where() {
      const b = find(); if (!b || !b.visible) return null;
      const cam = interior ? interior.view.cam : camera, R = interior ? interior.view.rect : canvas3d(); b.getWorldPosition(feetAt); headAt.copy(feetAt); headAt.y += 2.05 * b.scale.y;
      headAt.project(cam); feetAt.project(cam); if (headAt.z > 1) return null;
      return { x: R.left + (headAt.x + 1) / 2 * R.width, top: R.top + (1 - headAt.y) / 2 * R.height, bottom: R.top + (1 - feetAt.y) / 2 * R.height };
    },
    on() { const b = find(); if (b) undo = outline(b, '#ffffff', .032); }, off() { undo?.(); undo = null; },
  };
}
// The same for a bed, a counter or a spot on the floor.
function nearThing(s) {
  let undo = null; const room = interior;
  return {
    where() {
      const p = interior === room && room.spot3(s); if (!p) return null; const { cam, rect: R } = room.view; headAt.set(p.x, p.high, p.z).project(cam); feetAt.set(p.x, p.low, p.z).project(cam); if (headAt.z > 1) return null;
      return { x: R.left + (headAt.x + feetAt.x + 2) / 4 * R.width, top: R.top + (1 - headAt.y) / 2 * R.height, bottom: R.top + (1 - feetAt.y) / 2 * R.height };
    },
    on() { undo = room.glow(s); }, off() { undo?.(); undo = null; },
  };
}
const canvas3d = () => renderer.domElement.getBoundingClientRect();
const nearPlayer = (name) => nearBody(() => (interior ? interior.find(name) : [...crowd.bodies.values()].find((b) => b.name === name)?.mesh));
// “+75 Energy” in a bubble is “+75 ⚡”.
const TINY = { Energy: '⚡', Food: '🍲', Fun: '🎉', Social: '💬', Hygiene: '🧼', Bladder: '🚽', 'Test prep': '📚' };
const tiny = (t) => t.replace(/([+−]\d*) ?(Energy|Food|Fun|Social|Hygiene|Bladder|Test prep)\b/g, (_, n, k) => (n === '+' ? '' : n + ' ') + TINY[k]).replace(/^🔒 /, '🔒 ');
let talkFrom = 0, bubbleWith = null; // who inside a building is standing still for you
function showBubbles({ title, sub, line, options, onClose, near, thing = false }) {
  const el = document.createElement('div'), born = Date.now(); el.id = 'npc-dialog'; el.className = 'bubbles'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'dlg-title');
  let stop = null, seen = { x: innerWidth / 2, top: innerHeight * .4, bottom: innerHeight * .56 }, page = 0, opts = [], shown = '';
  const gone = new MutationObserver(() => { if (!el.isConnected) { gone.disconnect(); stop?.(); near.off(); removeEventListener('keydown', esc_); if (!document.querySelector('#npc-dialog.bubbles')) { bubbleWith = null; document.body.classList.remove('choosing'); back(); } } });
  const close = () => { el.remove(); renderHud(); renderPanel(true); save(); onClose?.(); };
  const esc_ = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  // Outside, the camera comes closer while you talk and goes back after.
  const far = !interior && !cam.free && !mapMode ? (talkFrom ||= cam.dist) : 0, closer = Math.min(far, 10.5);
  const where = () => { if (far) cam.dist += (closer - cam.dist) * .14; return (seen = near.where() || seen); };
  const back = () => { if (document.querySelector('#npc-dialog.bubbles')) return; if (far && !interior && !mapMode && !cam.free && Math.abs(cam.dist - far) > .1) { cam.dist += (far - cam.dist) * .16; requestAnimationFrame(back); } else talkFrom = 0; };
  document.body.classList.add('choosing');
  const paint = (said, kind = '') => {
    opts = (typeof options === 'function' ? options() : options).filter((o) => o.label); const key = opts.map((o) => o.label).join('|'); if (key !== shown) { page = 0; shown = key; }
    const long = isLong(opts.map((o) => o.label), thing ? 44 : undefined), per = long ? PAGE.stack : PAGE.sides, pages = opts.length > per + 1 ? Math.ceil(opts.length / per) : 1, from = pages > 1 ? page * per : 0, list = opts.slice(from, pages > 1 ? from + per : undefined);
    el.innerHTML = `<div class="bub-say ${thing ? 'thing' : ''}"><h2 id="dlg-title">${esc(title)}</h2>${sub ? `<p class="bub-sub">${esc(sub.split('\n')[0])}</p>` : ''}${said ? `<p class="bub-line ${kind}" role="status">${esc(said)}</p>` : ''}<button type="button" data-i="close" aria-label="Close">✕</button></div>
      <div class="bub-ring ${long ? 'long' : ''}">${list.map((o, i) => `<button type="button" style="--i:${i}" data-i="${from + i}" ${o.disabled ? 'disabled' : ''}>${esc(o.label)}<small${o.label.length + tiny(o.small || '').length < 20 ? ' class="in"' : ''}>${esc(tiny(o.small || ''))}</small></button>`).join('')}${pages > 1 ? `<button type="button" class="more" style="--i:${list.length}" data-i="more">${page < pages - 1 ? 'More choices…' : '‹ First choices'}</button>` : ''}</div>`;
    stop?.(); stop = follow(el, where, { long });
    el.querySelector('.bub-ring button:not(:disabled)')?.focus({ preventScroll: true });
  };
  el.onclick = (e) => {
    if (Date.now() - born < 300) return; // the tap that opened it
    const b = e.target.closest('button[data-i]'); if (!b) return e.target.closest('.bub-say') ? undefined : close(); if (b.disabled) return;
    if (b.dataset.i === 'close') return close();
    if (b.dataset.i === 'more') { const n = Math.ceil(opts.length / (el.querySelector('.bub-ring.long') ? PAGE.stack : PAGE.sides)); page = (page + 1) % n; return paint(el.querySelector('.bub-line')?.textContent || ''); }
    const r = choose(opts[Number(b.dataset.i)]);
    if (r.keep) return paint(r.msg, r.kind === 'bad' ? 'bad' : '');
    close(); if (r.msg) toast(r.msg, r.kind);
  };
  document.body.append(el); gone.observe(document.body, { childList: true }); addEventListener('keydown', esc_); near.on(); paint(line);
}
// What pressing a choice does to your money and time, in a card or in a bubble.
function choose(o) {
  const before = state.money, txBefore = state.txId || 0, r = o.run() || {};
  if (r.mins) spend(r.mins, o.label);
  const logged = (state.tx || []).filter((x) => x.id > txBefore).reduce((a, x) => a + x.amt, 0);
  if (state.money !== before + logged) logTx(o.label, state.money - before - logged);
  if (state.money !== before) audio.sfx[state.money > before ? 'coin' : 'spend']();
  rewardDream(); return r;
}
function showDialog({ title, sub, appearance, line, options, accent = '#1e3a8a', onClose, closeLabel = 'Leave', closeSmall = 'Walk away', cls = '', near = null, thing = false }) {
  document.getElementById('npc-dialog')?.remove();
  if (near) return showBubbles({ title, sub, line, options, onClose, near, thing });
  const el = document.createElement('div'); el.id = 'npc-dialog'; el.className = cls;
  const close = () => { el.remove(); renderHud(); renderPanel(true); save(); onClose?.(); };
  const paint = (said, kind = '') => {
    const opts = typeof options === 'function' ? options() : options;
    el.innerHTML = `<div class="gate-card dlg-card" role="dialog" aria-modal="true" aria-labelledby="dlg-title" style="border-top-color:${accent}">
      <div class="gate-head">${appearance ? '<div id="dlg-photo" aria-hidden="true"></div>' : ''}<div><h2 id="dlg-title" style="color:${accent}">${esc(title)}</h2><p>${esc(sub || '')}</p></div></div>
      <blockquote class="gate-line ${kind}">${esc(said)}</blockquote>
      <div class="gate-opts">${opts.map((o, i) => `<button data-i="${i}" ${o.half ? 'class="half"' : ''} ${o.disabled ? 'disabled' : ''}>${esc(o.label)}<small>${esc(o.small || '')}</small></button>`).join('')}<button data-i="close">${esc(closeLabel)}<small>${esc(closeSmall)}</small></button></div></div>`;
    if (appearance) drawAvatarPreview($('dlg-photo'), normaliseAppearance(appearance), 0.25, 'face', { h: 96, bg: 0xe0e7ff });
    el.querySelector('.gate-opts button[data-i]:not([data-i="close"]):not(:disabled)')?.classList.add('primary');
    el.querySelector('.gate-opts').onclick = (e) => {
      const b = e.target.closest('button[data-i]'); if (!b || b.disabled) return;
      if (b.dataset.i === 'close') return close();
      const r = choose(opts[Number(b.dataset.i)]);
      if (r.keep) return paint(r.msg, r.kind === 'bad' ? 'bad' : '');
      close(); if (r.msg) toast(r.msg, r.kind);
    };
    el.querySelector('button[data-i]')?.focus();
  };
  document.body.append(el);
  paint(line);
}
// The twenty students you know: they remember you, walk up to you and text you (student-meet.js).
const students = studentLife({
  state: () => state, npcs, at: () => player.position, dialog: showDialog, toast,
  changed: () => { renderHud(); save(); if (phoneApp === 'chats') renderPhone(); },
  met: (name) => { stopTravel(); trackAll({ type: 'chat' }); recordFriend(state, name); rewardDream(); },
  outside: () => !interior && !panelOpen && !state.away && !mapMode && !riding && !busy,
  talking: () => !!document.getElementById('npc-dialog'),
  free: () => !busy && !riding && !mapMode && !taskActive() && !phoneApp && !document.hidden && trayEl.hidden && !document.querySelector('#npc-dialog, #gate-stop') && (state.coachDone || state.day > 2),
  // Your own room or house on the screen: what kind, how it looks, and a way to bring somebody in.
  home: () => (homeView && interior && atHomeNow() ? { kind: HOSTEL_GENDER[state.residence] || state.residence.startsWith('hostel') ? 'hostel' : 'house', token: mountToken, looks: homeLooks(guestOf(state) ? sharedRoom(state) : ensureRoom(state), state.house?.type), visitor: (n) => interior?.visitor(n) } : null),
  knock: knockCard,
  // The club you are in, and moving your body there.
  near: (name, npc) => nearBody(() => (npc ? npc.mesh : interior?.find('known:' + name) || interior?.find('visitor:' + name) || null)),
  club: () => (interior && panelOpen && CLUBS[state?.venue] ? state.venue : null),
  dance: (name) => { if (!busy) interior?.emote('dance', 'known:' + name, '', 7); }, cheer: () => audio.sfx.cheer(), lost: () => newFear(takeFear(state, 'crowd', .5)),
  battle: () => clubShow({ club: state.venue, stage: ['battle', 0] }),
  phoneOff: () => phoneDead(state),
  lowPhone: () => (phoneDead(state) ? 'Your phone is off' : batteryLow(state) ? `Your phone is at ${phonePercent(state)}%` : ''),
  powerBank: (name) => { if (askedToday(state, name)) return { msg: 'You already asked me today. It is still charging.' }; markDone(state, `power:${name}`); const got = askPowerBank(state, name); paintBattery(); return got; },
  texted: (name, line) => { audio.sfx.message?.(); toastTo('chats', `💬 ${name}: “${line}”`, 'info'); const el = $('toasts').lastElementChild; el?.addEventListener('click', () => { if (phoneApp !== 'chats') return; chatSide = 'game'; openChat(name); renderPhone(); }); },
});
function openCharacter(c) {
  const C = CHARACTERS[c.charId], name = characterName(c.charId, state);
  showDialog({ title: name, sub: `${C.title}${c.charId === 'hod' ? ` · ${state.dept}` : ''}`, appearance: C.look, line: C.lines[Math.floor(Math.random() * C.lines.length)],
    accent: c.charId === 'hod' ? '#1e3a8a' : c.charId === 'plug' ? '#111827' : '#b45309', near: c.mesh ? nearBody(() => c.mesh) : null, options: () => characterOptions(c.charId, state) });
}
// Statement of Result for a semester (the current one by default), ready to save or share.
async function showResultSlip(sem, onClose) {
  const d = resultData(state, sem);
  try { await document.fonts?.load('800 40px "Bricolage Grotesque"'); } catch { /* use the fallback font */ }
  showImage(await resultSlipImage(d), d.done ? `Semester ${d.sem} result is out!` : `Semester ${d.sem} result (so far)`, `uniabuja-life-result-sem${d.sem}.png`, { text: shareText(d), links: true, tall: true, onClose });
}
// The final scorecard (projected until you graduate).
function showScorecard() {
  const sc = scorecard(state);
  document.getElementById('npc-dialog')?.remove();
  const el = document.createElement('div'); el.id = 'npc-dialog';
  const part = (k, n, max) => `<div class="sc-part"><span>${k}</span><i><b style="width:${Math.round((n / max) * 100)}%"></b></i><em>${n}/${max}</em></div>`;
  el.innerHTML = `<div class="gate-card sc-card" role="dialog" aria-modal="true" aria-labelledby="sc-title">
    <small class="sc-kicker">${sc.graduated ? `Graduated on Day ${sc.graduated}` : `Projected scorecard · ${sc.level} Level`}</small>
    <h2 id="sc-title">${esc(sc.name)}</h2><p class="sc-dept">${esc(sc.dept)} · CGPA ${sc.cgpa ? sc.cgpa.toFixed(2) : '—'} · ${esc(sc.degree)}</p>
    <div class="sc-grade"><b>${sc.grade}</b><span>${sc.total}/100</span></div>
    <p class="sc-head ${sc.dreamDone ? 'win' : ''}">${sc.dream ? sc.dream.icon + ' ' : ''}${esc(sc.headline)}</p>
    ${part('Academics', sc.parts.academics, 40)}${part('Your dream', sc.parts.dream, 25)}${part('Social & clout', sc.parts.social, 15)}${part('Money', sc.parts.money, 10)}${part('Clean record', sc.parts.record, 10)}
    <p class="sc-titles">${sc.titles.length ? sc.titles.map((x) => `<span>🏅 ${esc(x)}</span>`).join('') : '<span>No titles yet. Keep going!</span>'}</p>
    <p class="gate-tip">Clout: ${esc(sc.clout)}${sc.carryovers ? ` · ${sc.carryovers} carryover(s) open: clear them or you cannot graduate` : ''}. You graduate after 400 level (Day 225) with no carryovers.</p>
    <div class="gate-opts"><button data-slip="1">📄 Statement of Result<small>Save or share your result slip</small></button><button data-close="1">Close</button></div></div>`;
  el.querySelector('[data-close]').onclick = () => el.remove();
  el.querySelector('[data-slip]').onclick = () => { el.remove(); showResultSlip(); };
  document.body.append(el);
  el.querySelector('[data-close]').focus();
}

// Stopped by Mama Gate: beg, wait for her break, sneak through the back fence, or go back to town.
function showGateStop(check, into, from) {
  if (!beaten(state, 'gate')) addFeeling(state, 'gate', '🧕', 'Mama Gate wahala', 'She stopped you at the gate in front of everybody.', -5, 4);
  newFear(wear(state, 'gate', 2));
  document.getElementById('gate-stop')?.remove();
  const el = document.createElement('div'); el.id = 'gate-stop';
  const close = () => { el.remove(); renderHud(); save(); };
  const enter = (L, msg) => { close(); arriveOnCampus(L); toast(msg, 'good'); };
  const paint = (line, kind = '') => {
    const st = mamaStatus(state), h = state.minutes / 60, dow = (state.day - 1) % 7;
    const waitTo = h < 12.5 ? 12.5 : dow === 4 ? 14 : 16, waitMins = Math.max(10, Math.round((waitTo - h) * 60));
    const caught = state.gate?.caughtDay === state.day;
    el.innerHTML = `<div class="gate-card" role="dialog" aria-modal="true" aria-labelledby="gate-title">
      <div class="gate-head"><div id="gate-photo" aria-hidden="true"></div><div><h2 id="gate-title">Mama Gate stopped you</h2><p>${MAMA.fullName}, ${MAMA.age}. ${MAMA.title} at the Main Gate.</p></div></div>
      <blockquote class="gate-line ${kind}">${line}</blockquote>
      <div class="gate-opts">
        <button data-g="beg">🙏 Beg her<small>"Abeg ma, I have lectures!" · 10 min · she rarely agrees</small></button>
        ${st.here ? `<button data-g="wait">⏳ Wait for ${waitTo === 12.5 ? 'her lunch break' : 'her to go home'}<small>Until ${waitTo === 12.5 ? '12:30' : `${waitTo}:00`} · about ${realDur(waitMins)} at the gate</small></button>` : ''}
        <button data-g="sneak" ${caught ? 'disabled' : ''}>🧗 Sneak in through the back fence<small>${caught ? 'Security is watching the fence now' : `${SNEAK_MINS} min · dusty · security may catch you`}</small></button>
        <button data-g="back">🚌 Go back to ${from.name}<small>${fmtMoney(from.fare)} · find a barber or salon there</small></button>
      </div>
      <p class="gate-tip">${state.gender === 'female' ? 'For girls she allows braids, cornrows, twists and afros, but she stops dada, freeform and dyed hair.' : 'She stops afro, dada, freeform, braids, cornrows, twists and dyed hair.'} Ways round her: cut or tie your hair, try a cap (she catches about half), come during her lunch break or after she goes home, or get close to her: talk to her when you look "decent".</p>
    </div>`;
    drawAvatarPreview($('gate-photo'), normaliseAppearance(MAMA.appearance), 0.25, 'face', { h: 96, bg: 0xf3dcb4 });
    el.querySelector('.gate-opts').onclick = (e) => {
      const b = e.target.closest('button[data-g]'); if (!b || b.disabled) return;
      const g = b.dataset.g;
      if (g === 'beg') {
        const r = begMama(state);
        if (r.pass) return enter(into, r.msg);
        return paint(r.msg, 'bad');
      }
      if (g === 'wait') {
        spend(waitMins, 'Waiting at the gate', { icon: '⏳' });
        return enter(into, `You waited ${fmtDur(waitMins)} under the gate tree. The chair is empty now. You walk in.`);
      }
      if (g === 'sneak') {
        spend(SNEAK_MINS, 'Sneaking around the fence', { icon: '🤫' });
        state.hygiene = clamp(state.hygiene - 15, 0, 100); state.energy = clamp(state.energy - 6, 0, 100);
        const r = sneakIn(state);
        if (r.pass) return enter(locById(state.faculty) || into, r.msg);
        newFear(takeFear(state, 'gate')); state.gate.caughtDay = state.day; spend(20, 'Being lectured by Mama Gate', { icon: '😬' });
        return paint(r.msg, 'bad');
      }
      if (g === 'back') {
        if (state.money < from.fare) return paint(`You do not even have ${fmtMoney(from.fare)} for transport. Mama Gate shakes her head.`, 'bad');
        close();
        state.money -= from.fare; logTx(`Back to ${from.name}`, -from.fare);
        openArea(from.id);
        toast(`Back in ${from.name}. The barbing salon and hair salon are here.`, 'warn');
      }
    };
    el.querySelector('button[data-g]')?.focus();
  };
  document.body.append(el);
  paint(`"${check.msg.replace(/^"|"$/g, '')}"`);
}
let rideMode = 'keke', renderedRideOrigin = null;
const rideOrigin = () => state.away || (atOutsidePark() ? 'outside-park' : 'campus');
function atOutsidePark() {
  const door = locById('outside-park').doorPoint;
  return !state.away && Math.hypot(player.position.x - door.x, player.position.z - door.z) < 3.2;
}
function availableRides() {
  return RIDE_MODES.filter(m => m.id === 'car' ? !!myCar(state) : m.id !== 'okada' || state.away || atOutsidePark());
}
// Fare and time for a trip by keke, okada, bus or your own car.
function tripQuote(dest, mode = 'keke') {
  const A = AREAS.find((x) => x.id === dest), from = state.away && AREAS.find((x) => x.id === state.away);
  // From one town straight home to another: past the campus gate without stopping.
  const across = A && from, fare = across ? Math.round((A.fare + from.fare) * 0.8 / 50) * 50 : A ? A.fare : from ? from.fare : CAMPUS_FARE, mins = across ? A.mins + from.mins : A ? A.mins : from ? from.mins : CAMPUS_RIDE_MINS;
  return rideQuote(state, mode, { fare, mins, offCampus: mode === 'okada' ? okadaRoute(state.away, atOutsidePark(), dest, AREAS) : !!(A || from), area: (A || from)?.id });
}
async function rideKeke(dest, mode = 'keke', { automatic = false, home = false } = {}) {
  if (busy) return;
  const A = AREAS.find((x) => x.id === dest), L = locById(dest);
  const from = state.away && AREAS.find((x) => x.id === state.away);
  if (A && from && dest !== state.residence) return toast('Go back to campus first.', 'warn');
  if (A && from && A.id === from.id) return toast('You are already here.');
  if (mode === 'car' && tipsy(state)) return toast(NO_DRIVING, 'warn');
  const q = tripQuote(dest, mode);
  if (!q.ok) return toast(q.reason, 'warn');
  const { fare, mins } = q, schoolBus = mode === 'bus';
  const verb = schoolBus ? 'School bus' : RIDE_VERB[mode] || 'Keke';
  const name = (A || L).name;
  if (state.money < fare) return toast(`Not enough money for the ${mode === 'car' ? 'fuel' : verb.toLowerCase()} (${fmtMoney(fare)})`, 'bad');
  if (!automatic) closePhone();
  stopTravel(); closeInterior();
  busy = true;
  fade(true, `${verb} to ${name}… ${fmtMoney(fare)}${mode === 'car' ? ' fuel' : ''}`);
  await sleep(1100);
  void mins;
  state.money -= fare;
  if (fare) logTx(`${verb} to ${name}${mode === 'car' ? ' (fuel)' : ''}`, -fare);
  if (mode === 'foot') { state.energy = clamp(state.energy - 15, 0, 100); state.hygiene = clamp(state.hygiene - 12, 0, 100); notify('Your legs are paining you, but you made it. Sapa is real.', 'warn'); }
  if (mode === 'okada' && Math.random() < 0.25) { state.hygiene = clamp(state.hygiene - 5, 0, 100); state.fun = clamp((state.fun ?? 70) + 5, 0, 100); notify('The okada man was flying! You held on tight. Dust everywhere, but it was fun.', 'warn'); }
  busy = false;
  if (mode === 'car') { const said = tripDone(state); if (said) toast(said, 'warn'); state.carPark = null; triedPark = ''; }
  if (A) {
    state.away = A.id; delete state.inspect;
    openArea(A.id, home || A.id === state.residence ? 'home' : null);
    drop(A.id, { rnd: Math.random() * 0.5 });
    trackAll({ type: 'area', id: A.id });
  } else {
    // Coming in from town: Mama Gate inspects everyone at the Main Gate. Buses stop at the gate.
    const into = mode === 'bus' && from ? locById('gate') : L;
    if (from) {
      const g = gateCheck(state);
      if (!g.pass) {
        recordTurnBack(state); audio.sfx.whistle(); renderHud(); fade(false); save();
        trackAll({ type: 'ride' }); recordRide(state);
        return showGateStop(g, into, from);
      }
      if (g.msg) { const seen = mamaStatus(state).here; setTimeout(() => (seen ? showMamaPass(g.msg) : toast(`At the gate: ${g.msg}`, 'good')), 1200); }
    }
    delete state.inspect; arriveOnCampus(into);
    if (mode === 'car') bringCar();
  }
  renderHud();
  fade(false);
  if (schoolBus && !A) toast('The school bus dropped you at the Main Gate.', 'good');
  trackAll({ type: 'ride' });
  recordRide(state);
  save();
}

const guideArrow = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.3, 12).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfacc15, fog: false, depthTest: false }));
const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 40, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.5, depthWrite: false, fog: false, side: THREE.DoubleSide }));
guideArrow.visible = beacon.visible = false;
guideArrow.renderOrder = 10;
scene.add(guideArrow, beacon);
let guide = null, guideText = '';
function guideTo(L) {
  guide = L;
  guideArrow.visible = !!L; beacon.visible = false; // no tall light beam, just the arrow and the ring
  $('guide').classList.toggle('hidden', !L);
  if (L) beacon.position.set(L.doorPoint.x, 20, L.doorPoint.z);
}
function updateGuide() {
  if (!travelRoute.length) return;
  // No line on the ground and no distance readout: only the arrow that points to the next turn.
  const pos = player.position;
  let metres = 0, previous = pos, next = null;
  for (const point of travelRoute) {
    const distance = Math.hypot(point.x - previous.x, point.z - previous.z);
    if (!next && distance > 1e-6) next = point;
    metres += distance;
    previous = point;
  }
  routeLine.visible = false;
  if (guide) {
    const text = `To ${guide.name}`;
    if (text !== guideText) $('guide').textContent = guideText = text;
  }
  guideArrow.visible = !!next && metres >= 1;
  if (!guideArrow.visible) return;
  const dx = next.x - pos.x, dz = next.z - pos.z;
  const scale = 0.6 / Math.hypot(dx, dz);
  guideArrow.position.set(pos.x + dx * scale, 3.5, pos.z + dz * scale);
  guideArrow.rotation.y = Math.atan2(dx, dz);
}

const NEWS_VERSION = 'v79';
const WHATS_NEW = [
  ['🎯 Tasks count properly now', 'Photocopying finishes the print task, texting a friend counts as checking on them, and shifts, favours and business money count towards your hustle money. Hanging out, buying furniture and driving yourself count too. Thank you to the player who told us!'],
  ['🛏️ Tap anything', 'Beds, chairs, the TV, the cooker, the cafeteria counter: tap one and what you can do floats around it. Mama Gate has choices too. Greet her, buy her water, and one day she may let you pass.'],
  ['💭 Tap a person', 'What you can do now floats around them in little bubbles, for students and real players. First time meeting somebody? Pick a friendly, funny or rude hello. They may remember it.'],
  ['😨 Fears', 'Bad days can leave your student afraid of something: tests, the dark, Mama Gate, speaking in class, sapa, even a lizard. Face it on three days and it ends for good, with something small you keep for life. See them under Feelings.'],
  ['🪩 Night out with the students', 'They text you to come to the club, and wait for you if you say yes. Inside, dance with them, buy them a Chapman or battle them on the floor. Somebody will also bring wahala.'],
  ['🌫️ Harmattan, heat and rain', 'The campus now follows the real calendar: dusty harmattan from November to February, the hot months, then the rains from May.'],
  ['🎭 A new way to start', 'New students now begin as a shadow at the school gate. Answer 6 questions and the game finds out who you are: your character, your dream and your look.'],
  ['😂 Yab real players', 'Tap a player near you and choose Yab them. Pick a ready-made line, everybody nearby sees it, and they can laugh or yab you back. Not in the mood? Turn yabs off under ••• and Players.'],
  ['🔊 Hostel life', 'Some nights your neighbour plays loud music and you hear it through the wall. Beg, shout, report or join them. Students also knock on your door now: open, say you are busy, or pretend to be asleep.'],
  ['🪣 Water days in the hostels', 'Two days a week there is no water upstairs in the Old and New hostels. Carry your bucket to the yard, join the line at the tank and fetch. One bucket is one bath. International and PG hostels always have water.'],
  ['🔔 Phone notifications', 'Hear when a friend messages you, sends you money or asks you out, and when it is your turn in Ludo. Two a day at most. Turn them on under •••, Notifications.'],
  ['🧑🏾‍🤝‍🧑🏽 Meet the 20 students', 'Chidi, Amaka, Tunde and the others each have their own character. They walk up to you, text you, borrow money and remember what you did. Tap one to gist, yab or ask a favour.'],
  ['🏠 Your home, by itself', 'Tap Home and see your whole house or hostel room on the screen. Tap Outside to go out.'],
  ['🎨 Paint your walls, lay your floors', 'Tap Decorate, then Walls or Floors. 14 colours and 12 floors, from tiles to black marble. Style one room or every room.'],
  ['⌄ One list at the top', 'Your chest, missions, tests, alerts and messages are all behind the arrow at the top, so the campus stays clear.'],
  ['📱 More room to see', 'On phones the buttons are smaller. Inside a building everything is in one row: you, Rooms, Actions, Exit and your phone.'],
  ['🧹 A cleaner screen', 'One card at a time, the most important first. Tap “more” to see the rest. Buy now shows when you are at home, and is under ••• everywhere else.'],
  ['🏟️ Bigger Sports Complex', 'A full pitch with five-a-side, a longer running track, three stands, more changing room and floodlights at night.'],
  ['💸 Send more money with Tiers', 'The longer you stay and play, the more you can send: up to ₦2 million a day at Tier 4. Open UniBank on your phone to see your Tier.'],
  ['✉️ Sign up with email', 'No Google account? Create a game account with your email and a password. Forgot it? We email you a code to choose a new one.'],
  ['🛋️ Touch your furniture', 'Tap anything in a room to use it. Sit on the sofa, lie on your bed, flip through TV channels, stand in front of the fan, open your wardrobe and more. It works in hostels, lodges and clubs.'],
  ['🎒 Take off your bag', 'Tap your face at the bottom of the screen, then Take off your bag. Tap again to carry it.'],
  ['🪩 Night clubs are open', 'Kayzees Lounge in Iddo, Tozy Hotel in Gwagwalada and Club Harmattan in Giri. Doors open from 8 PM to 4 AM. Dance, order a bottle, do Dorime, spray money and have the DJ call your name. Real players in the club see it too.'],
  ['💡 Street lights', 'The roads on campus are properly lit at night now. When NEPA takes light, everything goes dark.'],
  ['↩️ Reply to a message', 'In any chat with real players, swipe a message to the right to reply to it, or tap it and choose Reply. Your answer shows the message it belongs to.'],
  ['🎓 All faculties and departments', 'The game now has the university’s 16 faculties and 100 departments. Was yours missing? Open Student Portal on your phone and tap Change my department.'],
  ['🎲 Ludo with real players', 'Play Ludo online with 2 to 4 students. Open Hostel Games on your phone, start a table and invite friends, or join an open one. Free to play, and the server rolls the dice so it is fair.'],
  ['🎲 Really playing', 'Activities now happen for real: sit at the Ludo board, move chess pieces, play Whot, table tennis, snooker and FIFA with other students, join the five-a-side, gist in a circle and more. New: chess and Whot in the hostel, chess and draughts at the SUG.'],
  ['🧕🏾 New hijabs', 'Redesigned to fall and fold like real cloth. Choose Wrapped, Over the shoulder, Pull-on or a long Khimar, each in its own colour. Phone → Wardrobe → Extras, or Face & Hair.'],
  ['🛏️ Bigger, easier hostels', 'Every campus hostel is more than twice the size. Inside any building, tap a room’s name to go there, My room to go straight to your bed, and the green Go outside button to leave.'],
  ['🫡 Course reps get paid', 'Win the class election and the faculty pays you for each day you post an update: ₦1,500 for Course Rep, ₦1,000 for Assistant, and a bonus every fifth update. Open Class Group, then Course rep.'],
  ['🔔 A quieter bell', 'Your alerts now keep only real news: money, tests, messages and invitations. No more alerts for reaching a place or changing your phone’s colour.'],
  ['👥 Your own groups', 'Open Chats and tap New group. Name it, invite your friends by username, and chat. Only the people in it can read it.'],
  ['🔎 Find any player', 'Search a username in Chats and message them. Real people and game characters now have their own sides.'],
  ['💬 Real group chat', 'Class Group is now a real chat. Talk to everybody in All campus, or to students in your own department. Your course rep’s messages are in their own tab.'],
  ['📰 Real Campus Gist', 'Write your own gist, like other people’s and comment on them. Tap ••• on anything to report it or block the person.'],
  ['🚗 Cars', 'Five cars to buy, from a tokunbo Golf to a G-Wagon, in eight colours. Walk up to your parked car and drive it round campus yourself. Everybody can see what you drive.'],
  ['🛋️ Decorate your home', 'Go home and tap Decorate. Drag anything to move it, turn it, store it or sell it, and shop for sofas, rugs, a TV, an AC, a game console and more. Your things come with you when you move house.'],
  ['❤️ Dating', 'For players 18 and older. Open the Dating app to switch it on, ask someone out, go on dates and send gifts. You can end it or switch it off at any time.'],
  ['🏠 Real roommates', 'Have a house off campus? Invite a real player to move in from the Housing app, or ask to move in with a friend. Everybody gets their own bed, and you can see each other at home.'],
  ['🔑 House hunting', 'Open House Agent on your phone. Inspect and rent a face-me-I-face-you, self-contain, mini flat, 2-bedroom flat or duplex in Giri, Iddo and Gwagwalada. Hostel students can move out too, and your furniture moves with you.'],
  ['🏠 Go home in one tap', 'Tap Home at the bottom, then walk, take a keke or drive.'],
  ['👀 Mama Gate sees you', 'Look for the red and yellow umbrella and the hair check sign at the Main Gate. She watches you pass, and calls out if she does not like your hair. The map shows when she is on duty.'],
  ['🟢 Active or away', 'When players leave, their students stay on campus for up to 3 days, living their own day. A grey “away” tag means nobody is playing them right now. Leave a message and they get it when they return. Chats and Campus Ballers show who is active.'],
  ['💬 Talk to real players', 'Tap a student with a blue @username to wave, say hi, message them or send them cash. Your chats are on your phone, under Players.'],
  ['👑 Campus Ballers', 'See the richest real students on campus and where you stand. Open Ballers on your phone. You can take yourself off it there.'],
  ['👥 Real players on campus', 'Other students now walk around with you. Look for a blue @username. See who is online, or hide yourself, under ••• and Players.'],
  ['☁️ Your student is in your account', 'Sign in with Google and your student is saved to your account every minute. Change phones, sign in, and carry on where you stopped.'],
  ['👋🏾 Come back to a living student', 'When you return, your student is in the middle of something: asleep, in class, eating, studying or gisting. Tap “Take over” to play.'],
  ['🚪 Sign out', 'It’s now on the start screen, and under the ••• button while you play.'],
  ['📱 Steadier campus', 'The game now fills your whole phone screen, and buildings, roads and shadows stay still as you move around.'],
  ['🛍️ A real clothes shop', 'Over 100 pieces: street wear, office wear, native, modest, party and sport. Open Wardrobe on your phone, try anything on, then buy it once and keep it. Go to the boutique in town for 25% off.'],
  ['🚪 Hostel lobbies', 'Boys can visit the girls’ hostels and girls can visit the boys’ hostels, but the porter stops visitors at the lobby.'],
  ['🧍🏾 Bodies that look like bodies', 'Six builds for men and six for women, each with its own shape, plus five heights you can actually see. Hands have fingers now too.'],
  ['🙂 28 new base faces', 'Fourteen for men and fourteen for women, with more face shapes, noses, eyes, lips, skin tones and hairstyles. You pick from pictures of your own student.'],
  ['🪫 Your phone can die', 'The battery runs down, and faster while you use it. At 0% you lose chats, OPay, Rides and every other app until you charge it at home, at Adelabu, or with a power bank. You can also beg somebody for theirs.'],
  ['🚕 Off-campus towns are alive', 'A main road with cars, green taxis and buses, okadas and kekes on the streets, and people walking everywhere. Drivers wait for you to cross.'],
  ['🛍️ More shops in town', 'Phone shop, supermarket, boutique, bookshop, chemist, cyber café, bakery, laundry, filling station, mechanic, betting shop, POS stand and a motor park for day trips.'],
  ['🏘️ Real streets off campus', 'Giri, Iddo and Gwagwalada now have streets to walk: game centres, salons, mama put, a market, a lounge, a football field, a farm and more. Your lodge opens onto the street.'],
  ['💼 Work off campus', 'Wash kekes, serve at the mama put, sell for a trader or wait tables. Each job pays once a day.'],
  ['🏠 Eight campus hostels', 'New Boys Hostel is open, and the International and Postgraduate hostels now have separate blocks for boys and girls.'],
  ['🚶🏾 Walk anywhere indoors', 'Tap the floor in any building to walk to that spot. Tap furniture or people when you want to do something.'],
  ['🪪 A proper sign-up', 'New players create their account first, then their student, one step at a time. Add your birthday and campus will celebrate it with you.'],
  ['🧑🏾‍🎨 Student studio', 'New students are designed in 3D before day one: body, face, hair, outfit and extras. Turn them around, zoom to the face, or tap Shuffle for ideas.'],
  ['🎒 A playable first day', 'Orientation now walks you through campus and guides you to the right lecture venue, even when a class moves.'],
  ['👩🏾‍🏫 Real lecture halls', 'Every lecturer has a name and each hall seats 100, so come early. If you leave your seat, the class carries on without you.'],
  ['☎️ Family', 'Call home once a day, reply to news from home, and ask for support when you are broke. Open Family on your phone.'],
  ['📖 Memory Book', 'Eight big moments of your student life are saved with the day and your mood. Seven achievements inside give rewards that last.'],
  ['💞 Friends and crushes', 'Send gifts, celebrate birthdays, follow a crush and make up after a quarrel, all in Friends.'],
  ['🏘️ Housing', 'Your roommate has something new for you to decide each day. Off campus, a housemate you get on with can split the light bill.'],
  ['🗳️ Run for Course Rep', 'Stand for Course Rep or Assistant in Class Group. Give your speech at your faculty and win 51 of 100 votes.'],
  ['💸 Player accounts', 'Create an account under Online, choose your @username and send game money to other players from OPay. You now stay signed in when you reload.'],
  ['🕌 Pray inside the mosque', 'Walk into the Central Mosque: shoes at the door, ablution taps, the prayer hall facing the mihrab and the women\'s section behind the lattice. Pray with the congregation behind the imam.'],
  ['✋ Flag a keke', 'Stand by any road and tap “Flag a keke” (or tap a passing keke). A keke with a free seat pulls over and asks where you are going. If it is full, the driver waves you off: flag the next one.'],
  ['🌗 Cream and dark phone', 'The phone and every sheet now use the cream look of the dock. Prefer dark? Tap 🌙 at the top of your phone.'],
  ['✨ Wants in one place', 'Your three wants now sit together in one small button. Tap it to see them all.'],
  ['🏟️ Convocation Square', 'The paved square with covered grandstands in front of the University Press. Matriculation now happens here, the graduating set convocates here at the end of each session, and there are Saturday night shows.'],
  ['⏹️ Stop an action', 'Tap Stop on the timer to end sleep, a bath, a class or a shift early. You keep the share you earned for the time spent. Leaving a building stops it too.'],
  ['🔍 Zoom inside buildings on phones', 'The ＋ / − and Above buttons are back inside buildings, and you can zoom out further.'],
  ['🛰️ Real campus map', 'The whole campus was rebuilt from Google Maps satellite views. Roads now curve like Mohammed Maccido Road, from the gate down to the roundabout by the Senate, and every building sits in its real spot.'],
  ['🏫 New places to visit', 'Faculties of Agriculture, Veterinary Medicine and Health Sciences, the ICT Centre (CBT practice), TETFund Lecture Halls, University Press, the University Medical Centre and the Clinic by the mosque.'],
  ['🎱 New hangouts', 'Cue & Play Spot for snooker and football on the big screen, Freshfoods247 & Mini Mart, PEACE ICT Centre for browsing and computer classes, and Adem Baba private hostel.'],
  ['⭐ Saved places', 'Tap the star on a trip to find that building at the top of Where to?. Live map labels show lectures, football and more.'],
  ['🎯 Follow a hustle', 'Tap the target on campus, pick Follow and watch your reward and progress as you play. Tap the tracked goal for directions.'],
  ['🔔 Your phone', 'Check Alerts for campus updates or use Wallpaper to choose your colours.'],
  ['🛒 Adelabu Market plaza', 'Walk inside Adelabu Market: phone repairs, jewellery, perfumes, a cyber café, toilets, a buka restaurant, a provision shop and the mai shai corner for indomie and egg.'],
  ['🗺️ Campus laid out like the real UniAbuja', 'Buildings now sit where they are on the real main campus: the sports field just inside the gate, the Senate at the heart, faculties around it, and the hostels and Medical Centre at the far end.'],
  ['🕌 Central Mosque', 'The campus mosque is here: daily prayer, Jumu\'ah on Fridays and an evening Qur\'an study circle. In Gwagwalada you can attend Sunday service and midweek fellowship at the Chapel of Love on the mini campus.'],
  ['🧕🏾 Muslim clothing', 'New in Wardrobe and Style: hijab, khimar (long hijab), hula cap, jalabiya (long kaftan) and abaya. The hijab matches your outfit colour, and you will see them around campus too.'],
  ['🏛️ The real UniAbuja look', 'The Main Gate now has its red-brick arches, white spire and crest, plus the famous white sign wall. The Senate Building is white with its green pyramid-roofed entrance.'],
  ['🧱 Solid buildings', 'Nobody walks through buildings any more: not you, not the students around campus.'],
  ['🎥 Inside view like real life', 'Inside buildings the camera now follows close behind you, with full walls and a clean screen. Tap "Rooms" for the room list, "Actions" for everything you can do, or "Above" for the old view.'],
  ['📱 Cleaner phone screen', 'On phones the extra camera buttons are gone. Switch views from the ⋯ menu.'],
  ['🎲 Hostel Games', 'Play Ayo, Whot!, Ludo and Draughts against your roommates and coursemates, for fun or a small stake.'],
  ['🕵🏾 Campus Mysteries', 'Six cases to crack, from leaked exam questions to Mama Put\'s missing pot. Find the clues, name the culprit, climb from Rookie to Inspector.'],
  ['🎓 Short courses', 'Evening classes at the Library: coding, design, photography, beauty and catering. Pass the quiz and related gigs pay 25% more.'],
  ['🦟 You can fall sick', 'Poor hygiene, food or sleep can give you malaria or typhoid. Get drugs from the chemist or see the nurse before it gets worse.'],
  ['🎄 Campus Seasons', 'Christmas on Campus is live! Do 7 steps before it ends for a big prize and a legendary album card.'],
  ['🎉 Throw a party', 'Plan a birthday, link-up or movie night in Events, invite friends, and they show up in your hostel in the evening.'],
  ['🕰️ Real time', 'The game clock is now real Lagos time, and the days match the real calendar. Lectures happen at their real hours.'],
  ['⏳ Actions take real minutes', 'A bath takes about 2 minutes, a lecture about 12, sleep about 15. A pill shows how long is left. The clock never jumps.'],
  ['🛌 Life goes on while you are away', 'Close the game and your character keeps living: sleeps at night, eats, bathes and goes to lectures. You get a summary when you come back.'],
  ['🚶 No more walking through walls', 'Students around campus now walk the paths around buildings, and the yellow route line is gone.'],
  ['📱 A brand-new phone', 'Glossy 3D app icons, an Abuja skyline with Zuma Rock, and your favourite apps right under the clock. Red dots show unread chats and new cards.'],
  ['💬 Chats', 'Your family, course rep and friends message you through the day. See where they are right now, reply, and tap “Go there” to meet them.'],
  ['📸 UniGram & Campus Gist', 'Post photos of where you are and watch the likes roll in. Gist is now like X: For you, Trending, Saved, likes and your own posts.'],
  ['👛 Wallet documents', 'OPay now holds your Student ID, admission letter, hostel allocation and more. Missing ones show how to get them. Tap 👁 to hide your balance.'],
  ['🪜 Campus Ladder', 'Climb from Fresher to Graduate on a winding road, one rung at a time.'],
  ['🃏 Campus Album', '29 collectible cards drop as you play: buildings, people and campus moments. Finish a set for cash.'],
];
const APPS = [['missions', 'Missions', '#ef4444'], ['stories', 'Stories', '#f59e0b'], ['map', 'Map', '#22c55e'], ['timetable', 'Timetable', '#3b82f6'], ['keke', 'Rides', '#facc15'], ['chow', 'Chow', '#f43f5e'], ['hustle', 'Hustle', '#84cc16'], ['bank', 'Bank', '#0ea5e9'], ['wallet', 'Wallet', '#a855f7'], ['gist', 'Gist', '#ec4899'], ['portal', 'Portal', '#6366f1'], ['messages', 'Alerts', '#f97316'], ['online', 'Online', '#14b8a6'], ['wrapped', 'Wrapped', '#d946ef'], ['news', "What's new", '#0d9488']];
const APP_ICONS = { room: '🛏️', wardrobe: '👕', missions: '🎯', stories: '📖', map: '🗺️', timetable: '🗓️', keke: '🛺', chow: '🍲', hustle: '💼', bank: '🏦', wallet: '👛', gist: '💬', portal: '🎓', messages: '✉️', online: '🌐', wrapped: '🎁', news: '✨', style: '💇' };
APPS.splice(4, 0, ...LIFE_APPS.map(([id, n, c]) => [id, n, c]));
for (const [id, n, c, icon] of CAMPUS_APPS) { const i = APPS.findIndex((a) => a[0] === id); if (i >= 0) APPS[i] = [id, n, c]; else APPS.splice(1, 0, [id, n, c]); APP_ICONS[id] = icon; }
APP_ICONS.gist = '📰';
for (const [id, , , icon] of LIFE_APPS) APP_ICONS[id] = icon;
APPS.unshift(['style', 'Face & Hair', '#f472b6']);
APPS.unshift(['wardrobe', 'Wardrobe', '#a78bfa']);
APPS.unshift(['room', 'My Room', '#f59e0b'], ['agent', 'House Agent', '#0f766e'], ['house', 'Housing', '#087868']);
APPS.unshift(['family', 'Family', '#2dd4bf'], ['memories', 'Memory Book', '#fbbf24']);
APPS.push(['crown', 'Ballers', '#f6b800'], ['chats', 'Chats', '#a78bfa'], ['unigram', 'UniGram', '#f472b6'], ['ladder', 'Ladder', '#f59e0b'], ['album', 'Album', '#22c55e'], ['games', 'Games', '#818cf8'], ['cases', 'Mysteries', '#0ea5e9'], ['courses', 'Courses', '#eab308'], ['health', 'Health', '#ef4444'], ['events', 'Events', '#ec4899']);
// The first page shows the apps you use most, under the clock. The rest follow on the next pages.
const FAV_APPS = ['chats', 'whatsapp', 'wallet', 'unigram', 'gist', 'games', 'cases', 'events'];
let avatarRotation = 0, wardrobeTab = 'mine';
const APPS_PER_PAGE = 16, NEW_APPS = ['agent', 'crown', 'house', 'family', 'memories', 'games', 'cases', 'courses', 'events', 'health'];
let phonePage = 0;
// Phone home: keep the page you were on, light up the dots as you swipe, search apps as you type.
function wirePhoneHome() {
  const pages = $('ph-pages'); if (!pages) return;
  const dots = [...document.querySelectorAll('.ph-dots button')];
  const w = () => pages.clientWidth || 1;
  pages.scrollLeft = phonePage * w();
  pages.onscroll = () => { const i = Math.round(pages.scrollLeft / w()); if (i !== phonePage) { phonePage = i; dots.forEach((d, j) => { d.classList.toggle('on', j === i); d.setAttribute('aria-selected', String(j === i)); }); } };
  for (const d of dots) d.onclick = () => pages.scrollTo({ left: +d.dataset.page * w(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  pages.onwheel = (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && !e.target.closest('.ph-lock')) { e.preventDefault(); pages.scrollBy({ left: e.deltaY > 0 ? w() : -w(), behavior: 'smooth' }); } };
  const q = $('ph-search'), res = $('ph-results');
  q.oninput = () => {
    const v = q.value.trim().toLowerCase();
    res.hidden = !v;
    if (!v) return res.replaceChildren();
    const hits = [...pages.querySelectorAll('.ph-apps .ph-app, .ph-favs .ph-app')].filter((b) => b.dataset.name.includes(v));
    res.innerHTML = hits.length ? `<div class="ph-grid">${hits.map((b) => b.outerHTML).join('')}</div>` : '<p class="ph-sub">No app with that name.</p>';
  };
}
// ---------- House agent ----------
let agentArea = null;
function agentClick(cmd) {
  const [op, area, type] = cmd.split(':');
  if (busy) return;
  if (occupied()) return taskNag();
  if (op === 'leave') return leaveInspection();
  if (guestOf(state) && op !== 'look') return toast(`You live with @${guestOf(state)}. Move out first, in the Housing app.`, 'warn');
  if (op === 'look') return inspectHouse(area, type);
  const H = houseById(type), buy = op === 'buy', q = op === 'hostel' ? hostelQuote(state, area) : moveQuote(state, area, type, buy);
  if (!q) return renderPhone();
  const place = op === 'hostel' ? locById(area).name : `${H.name}, ${AREAS.find((x) => x.id === area).name}`, owned = state.house?.owned, mates = homes.view?.mates.length || 0;
  const lines = op === 'hostel' ? [['Bed space for a session', q.amount], ['Your caution deposit', -q.back], ['Your old house, sold', -q.sale]].filter(([, n]) => n) : quoteLines(q);
  const sum = lines.map(([k, n]) => `${k}: ${n < 0 ? '−' : ''}${fmtMoney(Math.abs(n))}`).join(' · ');
  closePhone();
  showDialog({ title: buy ? `Buy the ${H.name}?` : 'Move house?', sub: place, accent: '#0f766e', line: `${sum}. ${q.total < 0 ? `You get ${fmtMoney(-q.total)} back` : `Total today: ${fmtMoney(q.total)}`}.${owned ? ' Your own house will be sold.' : ''}${mates && op === 'hostel' ? ' Your roommates will go back to their own places.' : mates > (BEDS[type] || 0) ? ` It only has room for ${BEDS[type]} roommate${BEDS[type] === 1 ? '' : 's'}, so the last to join will have to leave.` : ''}`, closeLabel: 'Not now', closeSmall: 'Stay where you are',
    options: [{ label: buy ? `Buy it for ${fmtMoney(q.total)}` : 'Yes, move my things', small: state.money < q.total ? `You have ${fmtMoney(state.money)}` : 'Your furniture goes with you', run: () => {
      const r = op === 'hostel' ? takeHostel(state, area) : takeHouse(state, area, type, buy);
      if (!r.ok) return { keep: true, msg: r.msg, kind: 'bad' };
      setTimeout(() => movedIn(area), 50);
      return { msg: r.msg, kind: 'good' };
    } }] });
}
function movedIn(area) {
  delete state.inspect;
  audio.sfx.spend(); rewardDream(); renderHud(); save(); homes.sync(true);
  if (state.away === area) return openArea(area, 'home');
  if (state.away) openArea(state.away); // the place you were standing in may just have changed hands
  toast('🏠 Tap Home below to go to your new place.', 'good');
}
async function inspectHouse(area, type) {
  if (state.inspect?.area === area && state.inspect.type === type) return closePhone();
  if (state.money < INSPECT_FEE) return toast(`The agent wants ${fmtMoney(INSPECT_FEE)} before he shows you anything.`, 'bad');
  const back = state.inspect?.back || state.away || 'campus';
  closePhone(); stopTravel(); busy = true;
  fade(true, `The agent is taking you to ${AREAS.find((x) => x.id === area).name}…`);
  await sleep(1100);
  busy = false;
  state.money -= INSPECT_FEE; logTx('House inspection', -INSPECT_FEE, 'bills');
  state.inspect = { area, type, back }; state.away = area;
  closeInterior(); openArea(area, 'home');
  fade(false); renderHud(); save();
  toast('🔑 Look round every room. Open House Agent on your phone to take it or leave.', 'good');
}
function leaveInspection() {
  const back = state.inspect?.back; delete state.inspect;
  closePhone(); closeInterior();
  if (back && back !== 'campus') { state.away = back; openArea(back, back === state.residence ? 'home' : null); } else arriveOnCampus(locById('keke'));
  renderHud(); save();
}
let roomCategory = 'bed', roomAngle = Math.PI / 4;
function atOwnHome() {
  if (!state) return false;
  if (state.away) return state.away === state.residence;
  const home = locById(state.residence);
  return !!home && Math.hypot(player.position.x - home.doorPoint.x, player.position.z - home.doorPoint.z) < 3.2;
}
// The geographic map data is large, so it loads only when that tab is first opened.
let geoMap = null, geoLoading = null;
function loadGeo() { geoLoading ??= import('./geography.js').then((m) => { geoMap = m; if (phoneApp === 'map' && mapTab === 'geographic') renderPhone(); }); return geoLoading; }
let lastMapKey = '', phoneApp = null, mapTab = 'campus', geoView = 'region', geoPlace = 'main', renderedPhoneKey = '';
// ---------- A phone that can die ----------
const townCharger = () => state.away && (ACTIONS[`area-${state.away}`] || []).find((a) => /charge your phone/i.test(a.label));
const phoneOn = () => !phoneDead(state);
const batteryNote = Object.assign(document.createElement('div'), { id: 'phone-battery-note', hidden: true });
batteryNote.setAttribute('role', 'status');
batteryNote.append(document.createElement('span'), Object.assign(document.createElement('button'), { type: 'button', textContent: 'Use power bank', onclick: () => deadPhoneChoice('bank') }));
$('phone-screen').before(batteryNote);
function paintBattery() {
  const b = $('dock-phone'), dead = phoneDead(state), pct = phonePercent(state), show = dead ? 'Off' : batteryLow(state) ? `${pct}%` : '';
  if ((b.dataset.battery || '') !== show) { if (show) b.dataset.battery = show; else delete b.dataset.battery; }
  b.classList.toggle('phone-off', dead);
  // Whatever killed or revived it, the open phone always shows the right screen.
  if (phoneApp && !NO_PHONE_NEEDED.includes(phoneApp) && $('phone').classList.contains('phone-dead') !== dead) renderPhone();
  // Inside the open phone: the live percentage, and a strip that stays while the battery is low.
  const chip = document.querySelector('.ph-battery');
  if (chip && chip.nextElementSibling.textContent !== `${pct}%`) {
    chip.nextElementSibling.textContent = `${pct}%`; chip.querySelector('i').style.width = `${pct}%`;
    chip.classList.toggle('low', pct <= 15); chip.setAttribute('aria-label', `Phone battery ${pct}%`);
  }
  const low = !dead && batteryLow(state) && !!phoneApp, note = low ? `Phone at ${pct}%. At 0% you lose every app.` : '';
  batteryNote.hidden = !low;
  if (low && batteryNote.firstChild.textContent !== note) batteryNote.firstChild.textContent = note;
  batteryNote.lastChild.hidden = !canUseBank(state);
}
// The 20% card waits until you are free, so an action or another card never swallows it.
let batteryCard = false;
function showBatteryCard() {
  if (!batteryCard || busy || taskActive() || document.getElementById('npc-dialog')) return;
  batteryCard = false;
  if (phoneDead(state) || !batteryLow(state)) return;
  showDialog({ title: 'Your phone is low', sub: `${phonePercent(state)}% battery left`, accent: '#b45309', closeLabel: 'Okay', closeSmall: 'I will charge it',
    line: 'If it reaches 0% it goes off. You lose chats, OPay, Rides, food orders and your timetable until you charge it at home, at Adelabu or with a power bank. Using the phone drains it faster.',
    options: [
      ...(canUseBank(state) ? [{ label: '🔋 Use my power bank', small: `${Math.round(state.pbCharge)}% left in it`, run: () => { const u = usePowerBank(state); paintBattery(); return { msg: u.msg, kind: 'good' }; } }] : []),
      { label: '🏠 Go home and charge', small: 'Free when there is light', run: () => { closePhone(); setTimeout(goHome, 0); return {}; } },
    ] });
}
function warnBattery() {
  const w = batteryWarning(state); if (!w) return;
  if (w === 'dead') {
    audio.sfx.powerOff(); toast('🪫 Your phone is off. Tap Phone to see how to bring it back.', 'bad');
    if (phoneApp) renderPhone();
  } else if (w === 'verylow') toast(`🪫 Phone at ${phonePercent(state)}%. It goes off soon: no chats, OPay or Rides until you charge it.`, 'bad');
  else {
    batteryCard = true; showBatteryCard();
    if (batteryCard) toast(`🔋 Phone at ${phonePercent(state)}%. If it dies you lose every app until you charge it.`, 'warn');
  }
}
function askNearby() {
  closePhone();
  if (interior) return interior.talkNearest();
  if (panelOpen || state.away) return toast('Nobody is close enough to ask.', 'warn');
  const at = (n) => Math.hypot(n.mesh.position.x - player.position.x, n.mesh.position.z - player.position.z);
  const near = npcs.filter((n) => n.mesh.visible && !n.aboard && !(n.chatCooldown > 0) && !askedToday(state, n.name)).sort((a, b) => at(a) - at(b))[0];
  if (!near || at(near) > 60) return toast('Nobody is around right now. Try inside a building.', 'warn');
  approachPerson(near);
}
function deadPhoneChoice(id) {
  if (id === 'bank') { const u = usePowerBank(state); toast(u.msg, u.ok ? 'good' : 'bad'); if (u.ok) audio.sfx.powerOn(); paintBattery(); save(); return renderPhone(); }
  if (occupied()) return taskNag();
  if (id === 'ask') return askNearby();
  closePhone();
  if (id === 'home') return goHome();
  if (id === 'market') return panelOpen && panelLoc?.id === 'market' ? doAction(ACTIONS.market.find((x) => /charge your phone/.test(x.label))) : chooseTrip(locById('market'));
  if (id === 'town') return doAction(townCharger());
  if (id === 'plug') return doAction(ACTIONS[state.away ? `area-${state.away}` : 'hostel'].find((a) => /^Plug in/.test(a.label)));
}
function togglePhone() { phoneApp ? closePhone() : openPhone(); }
// Light or dark phone. Your choice is saved with the game.
const themeBtn = Object.assign(document.createElement('button'), { id: 'phone-theme', type: 'button' });
$('phone-close').before(themeBtn);
function paintPhoneTheme() {
  const light = state?.phoneTheme !== 'dark';  // cream unless you chose dark
  $('phone').classList.toggle('ph-light', light);
  themeBtn.textContent = light ? '🌙' : '☀️';
  themeBtn.setAttribute('aria-label', light ? 'Switch the phone to dark mode' : 'Switch the phone to light mode');
  themeBtn.title = light ? 'Dark mode' : 'Light mode';
}
themeBtn.onclick = () => {
  if (!state) return;
  state.phoneTheme = state.phoneTheme === 'dark' ? 'light' : 'dark';
  paintPhoneTheme(); save();
};
function openPhone(app = 'home') {
  if (!state || busy) return;
  dismissChoices();
  if (mapMode) exitMap();
  phoneApp = app;
  if (app === 'players' && !talkTo) { phoneApp = app = 'chats'; chatSide = 'real'; }
  if (app === 'whatsapp' && roomFrom !== 'chats' && groupTab.startsWith('g:')) groupTab = 'all';
  if (app === 'bank') syncTier();
  if ((app === 'wallet' || app === 'shop') && accountRequired() && signedIn()) moneyShop.load();
  if (app==='players' || app==='chats') syncMail();
  setDock(app === 'room' ? 'home' : app === 'map' ? 'map' : 'phone');
  const phone = $('phone');
  if (phone.inert) { phone.getAnimations().forEach(a => a.cancel()); phone.inert = false; }
  phone.classList.remove('hidden');
  document.body.classList.add('phone-open');
  $('phone').classList.toggle('app-home', app === 'home');
  paintPhoneTheme();
  renderPhone();
  paintBattery();
  $('phone-screen').scrollTop = 0;
}
let disconnectChat;
function closePhone() {
  if (live.why === 'username') live.retryNow(); // they may have just chosen one
  disconnectChat?.();
  disconnectChat = null;
  const phone = $('phone');
  if (phoneApp && phone.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    phone.inert = true;
    const fade = phone.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 42px', opacity: 0 }],
      { duration: 140, easing: 'ease-in', fill: 'forwards' });
    fade.onfinish = () => { if (!phoneApp) phone.classList.add('hidden'); fade.cancel(); };
  } else phone.classList.add('hidden');
  lastMapKey = '';
  phoneApp = null;
  document.body.classList.remove('phone-open');
  setDock(null);
}
const faceOptions = FACE_FEATURES.filter(f => !['tattoo','necklace','wrist'].includes(f.key));
const accessoryOptions = ['necklace','wrist','glasses','earrings','hat','hijabStyle','hijabColor'].map(key => FACE_FEATURES.find(f => f.key === key));
const mirror = `<div class="fitting-mirror">
  <div id="avatar-preview" class="custom-preview"></div>
  <button data-turn="-1" aria-label="Turn character left">↶</button>
  <button data-turn="1" aria-label="Turn character right">↷</button>
</div>`;
const featureButtons = (a, key, opts) => opts.map((o) => `<button data-feature="${key}" data-value="${o.id}" class="${a[key] === o.id ? 'on' : ''}" aria-pressed="${a[key] === o.id}">${o.color ? `<i class="skin-swatch" style="background:${o.color}"></i>` : ''}${o.name}</button>`).join('');

// Bring the mirror to the top so the clothes below it have room.
function toClothes() {
  const scr = $('phone-screen'), glass = scr.querySelector('.fitting-mirror');
  if (glass) { scr.scrollTop = 0; scr.scrollTop = glass.getBoundingClientRect().top - scr.getBoundingClientRect().top - 6; }
  paintShop(scr, state.appearance);
}
function drawFitting() {
  const preview = $('avatar-preview');
  const focus = phoneApp === 'style' ? 'face' : wardrobeTab === 'extras' ? 'accessories' : 'body';
  drawAvatarPreview(preview, phoneApp === 'wardrobe' ? trialLook(state) : state.appearance, avatarRotation, focus, { h: preview.clientHeight, transparent: true });
}

let lastAlert, lastChats, renderedAlerts = [];
function renderPhone() {
  // Background rewards can repaint the phone while a player is typing or reviewing a transfer.
  if (disconnectChat && phoneApp === renderedPhoneKey) {
    $('phone-time').textContent = fmtTime(state.minutes);
    return;
  }
  const off = phoneDead(state) && !NO_PHONE_NEEDED.includes(phoneApp);
  $('phone').classList.toggle('phone-dead', off);
  if (off) {
    disconnectChat?.(); disconnectChat = null; renderedPhoneKey = 'off';
    $('phone').classList.remove('app-home'); $('phone-time').textContent = '';
    const home = atOwnHome() || (panelOpen && panelLoc?.id === state.residence);
    $('phone-screen').innerHTML = deadPhone(state, { home, light: home && indoorPower(state, powerOn(state), true).power, town: townCharger() });
    return;
  }
  if (NEW_APPS.includes(phoneApp) && !(state.appsSeen || []).includes(phoneApp)) (state.appsSeen ??= []).push(phoneApp);
  if (phoneApp === 'ludo' && ludo.on) return ludo.linked();
  disconnectChat?.();
  disconnectChat = null;
  $('phone').dataset.wall = wallpaper(state);
  $('phone').classList.toggle('app-home', phoneApp === 'home');
  const scr = $('phone-screen');
  const head = phoneHeader(scr, phoneApp === 'account' ? 'online' : phoneApp === 'money' ? 'wallet' : phoneApp, iconSrc);
  const fac = facultyOf(state).name;
  $('phone-time').textContent = fmtTime(state.minutes);
  let h = '';
  if (phoneApp === 'home') {
    // A real phone: page 1 is the lock screen (big clock, search, news, Wrapped); swipe for pages of app icons.
    const hour = state.minutes / 60, light = powerOn(state), m = mood(state), bat = phonePercent(state);
    const place = state.away ? AREAS.find((x) => x.id === state.away)?.name : 'UniAbuja';
    const sem = semesterOf(state.day);
    phoneDay = campusNow();
    const { next } = phoneDay;
    const seen = state.appsSeen || [];
    const badge = { family: seen.includes('family') && state.family?.answered !== state.day ? 1 : 0, messages: unreadAlerts(state), whatsapp: (state.chatUnread || 0) + talk.unread().all + talk.unread().dept, gist: talk.unread().gist, chats: unreadChats(state) + inbox.unread + talk.unread().groups + talk.unread().asks, album: albumOf(state).last && state.albumSeen !== albumOf(state).last ? 1 : 0 };
    const icon = ([id, n, c]) => `<button class="ph-app" data-app="${id}" data-name="${esc(n.toLowerCase())}"><i aria-hidden="true" style="--app-color:${c}"><img src="${iconSrc(appArt(id))}" alt="" draggable="false" onerror="this.replaceWith(document.createTextNode('${APP_ICONS[id] || '📱'}'))"></i>${NEW_APPS.includes(id) && !seen.includes(id) && !badge[id] ? '<em class="ph-new">NEW</em>' : ''}<span>${esc(n)}</span>${badge[id] ? `<b class="ph-badge">${Math.min(99, badge[id])}</b>` : ''}</button>`;
    const favs = FAV_APPS.map((id) => APPS.find((a) => a[0] === id)).filter(Boolean), rest = APPS.filter((a) => !FAV_APPS.includes(a[0]));
    const pages = [];
    for (let i = 0; i < rest.length; i += APPS_PER_PAGE) pages.push(rest.slice(i, i + APPS_PER_PAGE));
    h = `<div class="ph-pages" id="ph-pages">` +
      `<section class="ph-page ph-lock" aria-label="Home"><div class="ph-status"><span>UniNet 4G</span>
      <button class="pocket-tool" data-app="messages" aria-label="Notifications">🔔 Alerts <b id="alert-count">${unreadAlerts(state) || ''}</b></button>
      <button class="pocket-tool" data-app="wallpaper">Wallpaper</button><span class="ph-battery ${bat <= 15 ? 'low' : ''}" aria-label="Phone battery ${bat}%"><i style="width:${bat}%"></i></span><span>${bat}%</span></div>` +
      `<div class="ph-clock">${fmtTime(state.minutes)}</div><div class="ph-date">${DAY_NAMES[(state.day - 1) % 7]} · Day ${state.day} · ${esc(place)}</div>` +
      `<div class="ph-pills"><span>${campusNow().rain ? '🌧️ Rain' : hour >= 6 && hour < 19 ? `${CLIMATES[climateNow(state)].icon} ${CLIMATES[climateNow(state)].name}` : '🌙 Night mode'}</span><span>${light ? '💡 Light dey' : '🕯️ No light'}</span><button data-app="news" class="${state.newsSeen === NEWS_VERSION ? '' : 'has-new'}">✨ What's new</button></div>` +
      `<label class="ph-search"><span aria-hidden="true">🔍</span><input id="ph-search" type="search" placeholder="Search apps" autocomplete="off" aria-label="Search apps"></label><div class="ph-results" id="ph-results" hidden></div>` +

      (next && next.until <= 90 ?
        `<button class="ph-wrap" data-app="timetable"><small>${next.moved ? 'VENUE CHANGED' : 'LECTURE REMINDER'} · ${p2(next.start)}:00</small><b>${esc(next.code)} · ${esc(next.place)}</b><span>Check timetable &amp; route ›</span></button>` :
        `<button class="ph-wrap" data-app="wrapped"><small>SEMESTER ${sem} WRAPPED</small><b>${state.day % 28 === 0 || state.day > sem * 28 - 3 ? 'Your semester is almost done.' : 'See your semester so far.'}</b><span>Open my Wrapped ›</span></button>`) +
      `<div class="ph-grid ph-favs">${favs.map(icon).join('')}</div><p class="ph-swipe" aria-hidden="true">Swipe for more apps ›</p></section>` +
      pages.map((pg, i) => `<section class="ph-page ph-apps" aria-label="Apps, page ${i + 1}"><div class="ph-grid">${pg.map(icon).join('')}</div></section>`).join('') +
      `</div><div class="ph-dots" role="tablist" aria-label="Phone pages">${[0, ...pages.map((_, i) => i + 1)].map((i) => `<button role="tab" data-page="${i}" aria-label="${i ? `Apps page ${i}` : 'Home'}" ${i === phonePage ? 'aria-selected="true" class="on"' : ''}></button>`).join('')}</div>`;
  } else if (phoneApp === 'wrapped') {
    const cur = semesterOf(state.day), w = wrapped(state, cur);
    h = head('Wrapped') + `<p class="ph-sub">Semester ${cur} · Days ${w.from}–${w.to}. A shareable summary of your semester. It opens by itself when a semester ends.</p>` +
      `<div class="ph-bal">${w.title}<small>Your semester title so far</small></div>` +
      [['Lectures attended', w.lectures], ['Hours studied', w.studyHours], ['Money earned', fmtMoney(w.earned)], ['Money spent', fmtMoney(w.spent)], ['Favourite food spot', w.favFood || '—'], ['Best gist partner', w.bestFriend || '—'], ['Keke rides', w.rides]]
        .map(([k, v]) => `<div class="ph-row"><span>${k}</span><b>${esc(v)}</b></div>`).join('') +
      `<button class="ph-row ph-btn" data-wrapped="${cur}"><span>Open my Wrapped card</span><b>›</b></button>` +
      Array.from({ length: cur - 1 }, (_, i) => cur - 1 - i).map((n) => `<button class="ph-row ph-btn" data-wrapped="${n}"><span>Semester ${n} Wrapped</span><b>›</b></button>`).join('');
  } else if (phoneApp === 'news') {
    state.newsSeen = NEWS_VERSION;
    const row = ([t, d]) => `<div class="ph-row ph-news-item"><span><b>${t}</b><small>${d}</small></span></div>`;
    h = head("What's new") + WHATS_NEW.slice(0, 6).map(row).join('') + `<details class="ph-older"><summary>Older updates</summary>${WHATS_NEW.slice(6).map(row).join('')}</details>`;
  } else if (phoneApp === 'cars') {
    h = carsApp(state, esc, head, { pick: carPick, paint: carPaint, drive: !!state.car && !state.away && !riding });
  } else if (phoneApp === 'agent') {
    h = agentApp(state, head, esc, { area: agentArea ?? (isOffCampus(state) ? state.residence : 'giri'), areas: AREAS, inspecting: state.inspect, hostels: world.locations.filter((L) => L.actions === 'hostel' && residenceAllowed(L.id, state.gender)) });
  } else if (phoneApp === 'house') {
    h = head('Housing') + houseApps(housingApp(state, esc, panelOpen ? panelLoc?.id : null), homeApp(state, esc, { view: homes.view, off: homes.off, canUse: accountRequired() && signedIn(), names: Object.fromEntries(AREAS.map((a) => [a.id, a.name])), people: knownPlayers() }));
  } else if (phoneApp === 'room') {
    const host = guestOf(state), room = host ? sharedRoom(state) : ensureRoom(state), home = atOwnHome() && !host, L = locById(state.residence), A = AREAS.find((x) => x.id === state.residence);
    const name = L?.name || `${houseName(state) || 'Lodge'}, ${A?.name || ''}`;
    const disabled = home ? '' : 'disabled';
    h = head('My Room') + '<button class="ph-row ph-btn" data-app="house">🏘️ Housing &amp; roommates →</button>' + `<p class="ph-sub">${esc(name)} · Your own corner of campus life</p><div id="room-preview" class="custom-preview"></div>` +
      '<div class="ph-chips"><button data-room-turn="-1" aria-label="View room from left">↶ View</button><button data-room-turn="1" aria-label="View room from right">View ↷</button></div>' +
      `<p class="ph-sub room-status">${home ? 'You are home. Pick furniture for each spot and try a layout.' : host ? `This is @${esc(host)}’s house, so they choose the furniture.` : 'Viewing only. Go to your own hostel or lodge to buy, place or decorate.'} </p>` + (home && interior ? '<button class="ph-row ph-btn" data-decorate><span>🛋️ Decorate your home<small>Move, turn, store, buy and sell anything</small></span><b>›</b></button>' : '') +
      (home ? '' : L ? `<button class="ph-row ph-btn" data-guide="${L.id}"><span>Directions home</span><b>›</b></button>` : state.away ? '<button class="ph-row ph-btn" data-ride="keke"><span>Keke back to campus first</span><b>›</b></button>' : `<button class="ph-row ph-btn" data-ride="${state.residence}"><span>Keke home to ${esc(A?.name || '')}</span><b>${fmtMoney(A?.fare || 0)}</b></button>`) +
      '<h3 class="ph-section">Wall colour · free</h3><div class="ph-chips">' +
      WALL_COLOURS.map((w) => `<button data-room-wall="${w.id}" class="${room.wall === w.id ? 'on' : ''}" aria-pressed="${room.wall === w.id}" ${disabled}><i class="skin-swatch" style="background:${w.color}"></i>${w.name}${styleCost(room, 'w', w.id) ? ` · ${fmtMoney(w.price)}` : ''}</button>`).join('') +
      '</div><h3 class="ph-section">Layout · free</h3><div class="ph-chips">' +
      ROOM_LAYOUTS.map((l) => `<button data-room-layout="${l.id}" class="${room.layout === l.id ? 'on' : ''}" aria-pressed="${room.layout === l.id}" ${disabled}>${l.name}</button>`).join('') +
      '</div><h3 id="room-shop" class="ph-section">Furniture shop & storage</h3><div class="ph-chips room-tabs">' +
      ROOM_CATEGORIES.map(([id, label]) => `<button data-room-tab="${id}" class="${roomCategory === id ? 'on' : ''}" aria-pressed="${roomCategory === id}">${label}</button>`).join('') + '</div>' +
      FURNITURE.filter((f) => f.kind === roomCategory).map((f) => {
        const owned = room.owned.includes(f.id), placed = room.equipped[f.kind] === f.id;
        return `<button class="ph-row ph-btn ${placed ? 'selected' : ''}" data-room-furniture="${f.id}" ${!home || placed || (!owned && state.money < f.price) ? 'disabled' : ''}><span>${f.name}<small>${placed ? 'Placed' : owned ? 'Owned · place for free' : 'Buy & place · keep forever'}</small></span><b>${placed ? 'On' : owned ? 'Place' : fmtMoney(f.price)}</b></button>`;
      }).join('') +
      `<button class="ph-row ph-btn" data-room-store="${roomCategory}" ${!home || !room.equipped[roomCategory] ? 'disabled' : ''}><span>Store current item<small>Keep it in storage; no cash refund.</small></span><b>↗</b></button><p class="ph-sub">Your design saves automatically. It is saved with your student.</p>` + gearHtml(state);
  } else if (phoneApp === 'wardrobe') {
    ensureWardrobe(state);
    const a = state.appearance, sec = (t) => `<h3 class="ph-section">${t}</h3>`;
    const tabs = [['shop', 'Shop'], ['mine', 'My clothes'], ['extras', 'Accessories'], ['body', 'Body & art']];
    if (wardrobeTab !== 'shop') shop.trial = null;
    h = head('Wardrobe') + (wardrobeTab === 'shop' ? mirror.replace(/<\/div>$/, tryHtml(state, fmtMoney) + '</div>').replace('class="fitting-mirror"', 'class="fitting-mirror in-shop"') : mirror) +
      `<button class="ph-row ph-btn" data-bag-swap="1"><span>🎒 ${bagLabel()}<small>More bags are in the Shop, under Bags</small></span><b>${a.bag === 'none' ? 'Off' : 'On'}</b></button><div class="ph-tabs wardrobe-tabs">${tabs.map(([id, n]) => `<button data-wtab="${id}" class="${wardrobeTab === id ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    if (wardrobeTab === 'shop' || wardrobeTab === 'mine') {
      h += shopHtml(state, wardrobeTab, fmtMoney);
    } else if (wardrobeTab === 'extras') {
      h += '<p class="ph-sub">Accessories are free and save automatically.</p>' + accessoryOptions.filter(f => featureShown(f.key, a))
        .map(f => sec(f.label + ' · free') + '<div class="ph-chips">' + featureButtons(a,f.key,f.options) + '</div>').join('');
    } else {
      const tattoo = FACE_FEATURES.find((f) => f.key === 'tattoo');
      h += '<button class="ph-row ph-btn" data-app="style"><span>💇 Face & Hair<small>Hairstyles, hair colour, eyes, nose, lips, beard, facial marks, glasses, earrings, headwear</small></span><b>›</b></button>' +
        sec('Skin tone · free') + '<div class="ph-chips">' +
        SKIN_TONES.map((o) => `<button data-skin="${o.id}" class="${a.skin === o.id ? 'on' : ''}" aria-pressed="${a.skin === o.id}"><i class="skin-swatch" style="background:${o.color}"></i>${o.name}</button>`).join('') + '</div>' +
        sec('Body type · free') + '<div class="ph-chips">' + buildsFor(state.gender).map((o) => `<button data-body="${o.id}" class="${a.body === o.id ? 'on' : ''}" aria-pressed="${a.body === o.id}">${o.name}</button>`).join('') + '</div>' +
        sec('Height · free') + '<div class="ph-chips">' + HEIGHTS.map((o) => `<button data-height="${o.id}" class="${a.height === o.id ? 'on' : ''}" aria-pressed="${a.height === o.id}">${o.name} · ${feetOf(state.gender, o.id)}</button>`).join('') + '</div>' +
        sec('Tattoo · free') + '<div class="ph-chips">' + tattoo.options.map((o) => `<button data-feature="tattoo" data-value="${o.id}" class="${a.tattoo === o.id ? 'on' : ''}" aria-pressed="${a.tattoo === o.id}">${o.name}</button>`).join('') + '</div>' +
        '<p class="ph-sub">Tattoos show on bare skin, so wear short sleeves or a singlet to show them off.</p>';
    }
  } else if (phoneApp === 'style') {
    ensureWardrobe(state);
    const a = state.appearance;
    const chips = (key, opts) => featureButtons(a, key, opts);
    h = head('Face & Hair') + mirror +
      '<div class="ph-chips"><button data-style-random="1">🎲 Surprise me</button><button data-style-reset="1">Reset</button></div>' +
      '<p class="ph-sub">Everything here is free and saves automatically.</p>' +
      `<h3 class="ph-section">Faces</h3><div class="face-strip">${presetButtons(state.gender, a)}</div>` +
      `<h3 class="ph-section">Hairstyle</h3><div class="ph-chips">${chips('hair', HAIRSTYLES)}</div>` +
      faceOptions.filter((f) => featureShown(f.key, a)).map((f) => `<h3 class="ph-section">${f.label}</h3><div class="ph-chips">${chips(f.key, f.options)}</div>`).join('');
  } else if (phoneApp === 'timetable') {
    const today = (state.day - 1) % 7;
    phoneDay = campusNow();
    h = head('Timetable') + `<p class="ph-sub">${esc(state.dept)} · 100 Level</p>
      <div class="campus-today"><strong>Today · ${esc(phoneDay.headline)}</strong>
      ${phoneDay.lessons.map(l => `<button data-class="${l.venue}" ${l.status ? 'disabled' : ''}>
        <b>${p2(l.start)}:00 · ${esc(l.code)}</b><span>${l.status || 'View route ›'}</span>
        <small>${l.moved ? 'Moved to ' : ''}${esc(l.place)} · ${lecturerFor(l.code).name}${!l.status && l.until <= 15 ? ' · ' + l.seats.free + '/100 seats left' : ''}</small></button>`).join('') || '<p>No lectures this weekend.</p>'}
      </div><p class="ph-sub timetable-note">100 seats per class. Doors open 15 minutes early and close when full or after 30 minutes.</p>` +
      timetable(state.deptCode).map((d, i) => i === today ? '' : `<div class="ph-row"><b>${WEEKDAYS[i]}</b><span>${d.map(l => `${p2(l.start)}:00 ${esc(l.code)}<small>${lecturerFor(l.code).name}</small>`).join('')}</span></div>`).join('');
  } else if (phoneApp === 'keke') {
    const from = state.away && AREAS.find((A) => A.id === state.away);
    renderedRideOrigin = rideOrigin();
    const modes = availableRides();
    if (!modes.some(m => m.id === rideMode)) rideMode = 'keke';
    const dests = [...(from ? [] : AREAS.map((A) => ({ id: A.id, name: `${A.name} (off campus)`, fare: A.fare }))),
      ...world.locations.filter((L) => rideMode === 'okada' ? okadaRoute(state.away, atOutsidePark(), L.id, AREAS) : L.kind !== 'gate').map((L) => ({ id: L.id, name: L.name, fare: from ? from.fare : CAMPUS_FARE }))];
    const M = modes.find((x) => x.id === rideMode);
    h = head('Rides') + `<div class="ph-tabs">${modes.map((x) => `<button data-ride-mode="${x.id}" class="${x.id === rideMode ? 'on' : ''}" aria-pressed="${x.id === rideMode}">${x.icon} ${x.name}</button>`).join('')}</div>` +
      `<p class="ph-sub">${M.blurb} ${rideMode === 'okada' ? '' : from ? `You're in ${from.name}. Where on campus should we drop you?` : 'Pick a destination.'}</p>` +
      (rideMode === 'car' ? `<button class="ph-row ph-btn" data-app="cars"><span>🚗 ${state.car ? `You drive ${esc(carName(state))}` : 'Buy a car'}<small>${state.car ? 'Garage, colours and other cars' : 'Drive anywhere and pay only for fuel'}</small></span><b>›</b></button>` : '') +
      dests.map((d) => { const q = tripQuote(d.id, rideMode); return `<button class="ph-row ph-btn" data-ride="${d.id}" data-mode="${rideMode}" ${q.ok ? '' : 'disabled'}><span>${esc(d.name)}<small>${q.ok ? `${q.mins} min${q.fuel ? ' · fuel' : ''}` : esc(q.reason)}</small></span><b>${q.ok ? fmtMoney(q.fare) : '—'}</b></button>`; }).join('') +
      (myCar(state) ? '' : '<button class="ph-row ph-btn" data-app="cars"><span>🚗 Want to drive?<small>Buy your own car first</small></span><b>›</b></button>') +
      '<p class="ph-sub">Prices and times are game estimates.</p>';
  } else if (phoneApp === 'wallet') {
    const R = locById(state.residence), A = AREAS.find((x) => x.id === state.residence);
    h = head('OPay') + walletEntry() + (moneyShop.open ? '<button type="button" class="wl-add" data-app="shop">+ Add money</button>' : '') + walletTop(state, { residenceName: R?.name || `${houseName(state) || 'Lodge'}, ${A?.name || ''}`, isHostel: R?.actions === 'hostel', matric: matricNo(state) }) + campusApp('wallet', state, head);
  } else if (phoneApp === 'whatsapp') {
    groupDay = state.day;
    const tab = groupNow();
    if (tab === 'rep') state.chatUnread = 0;
    if (tab.startsWith('g:')) h = crewHead(esc, crewName(tab), crewOpen) + (crewOpen ? membersView({ esc, crew: crewOpen, friends: inbox.people().map((p) => p.name).filter((n) => !isBlocked(n)), draft: drafts.ask }) : groupView({ esc, tab, lines: talk.lines(tab), menu: talkMenu, draft: drafts[tab], canUse: canTalk(), off: talk.off }));
    else h = head('Class Group') + groupTabs(tab, esc(state.deptCode), talk.unread(), state.chatUnread || 0) +
      (tab === 'rep' ? campusApp(phoneApp, state, () => '') : groupView({ esc, tab, deptName: state.dept, lines: talk.lines(roomOf(tab, state.deptCode)), menu: talkMenu, draft: drafts[tab], canUse: canTalk(), off: talk.off }));
  } else if (phoneApp === 'wallet-old') {
    h = head('Wallet') + `<div class="ph-bal">${fmtMoney(state.money)}<small>${backgroundOf(state).allowance ? `${esc(backgroundOf(state).from)}: +${fmtMoney(backgroundOf(state).allowance)} every 7 days` : 'No allowance. Hustle, jobs, businesses and NELFUND upkeep.'}</small></div>` +
      (state.tx.length ? state.tx.map((t) => `<div class="ph-row"><span>${esc(t.label)}<small>${t.t}</small></span><b class="${t.amt < 0 ? 'neg' : 'pos'}">${t.amt < 0 ? '−' : '+'}${fmtMoney(Math.abs(t.amt))}</b></div>`).join('') : '<p class="ph-sub">No transactions yet.</p>');
  } else if (phoneApp === 'messages') {
    renderedAlerts = state.inbox.slice();
    lastAlert = renderedAlerts[0];
    const unread = unreadAlerts(state);
    const chatCount = unreadChats(state), group = state.chatUnread || 0;
    lastChats = chatsWaiting();
    h = head('Notifications') + `<div class="alert-tools"><b>${unread} unread alerts</b>
      <button data-read-all="1" ${unread ? '' : 'disabled'}>Mark alerts read</button></div>` +
      (phoneAlerts.state === 'none' ? '' : `<button class="ph-row ph-btn" data-app="phonealerts"><span>Phone notifications<small>Hear about messages and money when the game is closed</small></span><b>${phoneAlerts.state === 'on' ? 'On' : 'Off'} ›</b></button>`) +
      (group ? `<button class="ph-row ph-btn" data-app="whatsapp" data-rep>💬 Course rep · ${group} new ›</button>` : '') +
      (chatCount ? `<button class="ph-row ph-btn" data-app="chats">📨 Chats · ${chatCount} new ›</button>` : '') +
      (state.inbox.map((m,i) => `<button class="alert-item" data-alert="${i}" aria-label="${m.unread ? 'Unread · ' : ''}${esc(m.msg)}">
        <i>${m.app === 'wallet' ? '₦' : m.app === 'whatsapp' ? '💬' : m.kind === 'warn' ? '!' : m.kind === 'good' ? '✓' : '•'}</i>
        <span>${esc(m.msg)}<small>${esc(m.t)}${m.app === 'wallet' ? ' · Wallet ›' : m.app === 'whatsapp' ? ' · Class group ›' : ''}</small></span>
        ${m.unread ? '<b aria-hidden="true"></b>' : ''}</button>`).join('') || '<p class="ph-sub">No alerts yet.</p>');
  } else if (phoneApp === 'shop') {
    h = shopPage(moneyShop, head);
  } else if (phoneApp === 'phonealerts') {
    h = alertsPage(phoneAlerts, head);
  } else if (phoneApp === 'wallpaper') {
    h = head('Wallpaper') + `<p class="ph-sub">Choose your phone background.</p><div class="wall-grid">` +
      Object.entries(wallpapers).map(([key, title]) => `<button data-wall="${key}" aria-pressed="${key === wallpaper(state)}">
      <span>${title}${key === wallpaper(state) ? ' ✓' : ''}</span></button>`).join('') + '</div>';
  } else if (phoneApp === 'missions') {
    const L = level(state.rep), lit = ((state.streak - 1) % 7) + 1;
    const bar = (f) => `<div class="ph-bar-p"><i style="width:${Math.round(Math.min(1, f) * 100)}%"></i></div>`;
    h = head('Missions') + `<div class="ph-bal">Lv ${L.idx} · ${L.name}<small>${state.rep} Rep${L.next ? ` · ${L.next - state.rep} to next level` : ' · max level'}</small>${bar(L.pct)}</div>` +
      `<p class="ph-sub">Check-in streak: ${state.streak} day${state.streak === 1 ? '' : 's'}. Come back every day.</p>` +
      `<div class="ph-streak">${STREAK_REWARDS.map((m, i) => `<span class="${i < lit ? 'on' : ''}">D${i + 1}<small>₦${m >= 1000 ? m / 1000 + 'k' : m}</small></span>`).join('')}</div>` +
      `<p class="ph-sub"><b>Today's missions</b> · new ones every day</p>` +
      state.ms.list.map((m) => {
        const d = missionDef(m.id);
        const prog = d.unit === '₦' ? `${fmtMoney(m.prog)}/${fmtMoney(d.goal)}` : d.unit === 'm' ? `${m.prog}/${d.goal} min` : `${m.prog}/${d.goal}`;
        return `<div class="ph-mission ${m.done ? 'done' : ''}"><div><b>${d.label}</b><small>${d.desc}</small>${bar(m.prog / d.goal)}${followButton(m)}</div><span>${m.done ? 'Done' : prog}<small>+${fmtMoney(d.money)} · +${d.rep} Rep</small></span></div>`;
      }).join('') +
      `<p class="ph-sub">Finish all three: +${fmtMoney(BONUS.money)} · +${BONUS.rep} Rep${state.ms.bonus ? ' (claimed)' : ''}</p>`;
  } else if (phoneApp === 'stories') {
    let cur = '<p class="ph-sub">Your choices shape what happens next. Play one story at a time.</p>';
    const st = storyStep(state);
    if (st) {
      const S = storyById(state.story.id), at = resolveAt(state, st.at), L = locById(at), A = AREAS.find((x) => x.id === at);
      cur = `<div class="ph-card"><b>${esc(S.title)}</b><small>Step ${state.story.step + 1} of ${S.steps.length}</small><small>${esc(st.hint)}</small></div>` +
        (L ? `<button class="ph-row ph-btn" data-guide="${L.id}"><span>Get directions to ${esc(L.name)}</span><b>›</b></button>` : `<p class="ph-sub">Take a keke to ${esc(A?.name || '')}.</p>`) +
        '<button class="ph-row ph-btn" data-story="quit"><span>Abandon this story</span><b>✕</b></button>';
    }
    h = head('Campus Stories') + cur + storyShelf(STORIES, state, iconSrc, esc);
  } else if (phoneApp === 'chow') {
    h = head('Chow') + `<p class="ph-sub">Food delivered to you anywhere on campus or at your lodge. Delivery fee ${fmtMoney(CHOW_FEE)}, about 40 minutes.</p>` +
      CHOW.map((c, i) => {
        const a = chowAction(i), st = actionStatus(state, a);
        return `<button class="ph-row ph-btn" data-chow="${i}" ${st.ok ? '' : 'disabled'}><span>${esc(c[0])}<small>${st.ok ? `+${c[2]} Food` : esc(st.reason)}</small></span><b>${fmtMoney(actionCost(state, a))}</b></button>`;
      }).join('');
  } else if (phoneApp === 'hustle') {
    h = head('Hustle') + '<p class="ph-sub">Today\'s gigs. Each one can be done once a day, from anywhere.</p>' +
      todaysGigs(state).map((g) => {
        const st = actionStatus(state, g);
        return `<button class="ph-row ph-btn" data-gig="${g.id}" ${st.ok ? '' : 'disabled'}><span>${esc(g.label)}<small>${st.ok ? (g.mins >= 60 ? g.mins / 60 + 'h' : g.mins + 'm') : esc(st.reason)}</small></span><b class="pos">+${fmtMoney(g.earn)}</b></button>`;
      }).join('');
  } else if (phoneApp === 'bank') {
    h = head('UniBank') + `<div class="ph-bal">${fmtMoney(state.money)}<small>Current account</small></div><div class="ph-bal sm">${fmtMoney(state.savings)}<small>Savings · earns 1% every day</small></div>` +
      `<div class="ph-chips">${[['dep:1000', 'Save ₦1k'], ['dep:5000', 'Save ₦5k'], ['wd:1000', 'Withdraw ₦1k'], ['wd:all', 'Withdraw all']].map(([k, n]) => `<button data-bank="${k}">${n}</button>`).join('')}</div>` +
      (myTier && tierFor === accountId() ? tierCard(myTier) : '') +
      '<button class="ph-row ph-btn" data-bank="ask"><span>Ask home for money<small>Once every 3 days. No promises.</small></span><b>›</b></button>';
  } else if (phoneApp === 'gist') {
    h = talk.thread && canTalk() ? threadScreen({ esc, face: letter, talk, menu: talkMenu, saved: new Set(state.gistSaved || []), draft: drafts.comment })
      : gistApp(state, head, gistFeed(state), gistHeader(state).replace(/<h3 class="ph-section">Latest gist<\/h3>$/, ''), state.name, powerOn(state), talk.off || !accountRequired() ? null : { posts: talk.feed, menu: talkMenu, draft: drafts.gist, card: canTalk() ? '' : signInCard('Post and comment with real students') });
  } else if (phoneApp === 'love') {
    h = loveApp(state, esc, head, { view: love.view, off: love.off, canUse: accountRequired() && signedIn() && !!inbox.name });
  } else if (phoneApp === 'players') {
    h = playersHtml(head);
  } else if (phoneApp === 'chats') {
    h = chatsHtml(head);
  } else if (phoneApp === 'games') {
    const people = contacts(state).filter((c) => !c.family).map((c) => c.name);
    h = gamesHome(state, head, people.length ? people : ['Your roommate'], ico);
  } else if (phoneApp === 'ludo') {
    h = ludo.html();
  } else if (phoneApp === 'cases') {
    h = casesApp(state, head, locForKey);
  } else if (phoneApp === 'courses') {
    h = coursesApp(state, head, locForKey('library'));
  } else if (phoneApp === 'health') {
    h = healthApp(state, head, locForKey('health'));
  } else if (phoneApp === 'events') {
    h = eventsApp(state, head, contacts(state).filter((c) => !c.family && !c.rep).map((c) => c.name), locById(state.residence) ? state.residence : null);
  } else if (phoneApp === 'unigram') {
    h = gramApp(state, head, state.name, powerOn(state));
  } else if (phoneApp === 'family') {
    familyDay = state.day;
    h = head('Family') + familyApp(state, esc);
  } else if (phoneApp === 'memories') {
    h = head('Memory Book') + memoryApp(state, esc);
  } else if (phoneApp === 'album') {
    h = albumApp(state, head);
  } else if (phoneApp === 'crown') {
    h = richApp(state, head, esc, { signedIn: accountRequired() && signedIn(), board: richBoard, failed: richFailed, status: statusOf });
    if (Date.now() - richAt > 30000) loadRich();
  } else if (phoneApp === 'ladder') {
    h = ladderApp(state, head, state.name);
  } else if (phoneApp === 'portal') {
    const g = gpa(state), res = (locById(state.residence) || AREAS.find((A) => A.id === state.residence))?.name || '';
    h = head('Student Portal') + `<div class="ph-card"><b>${esc(state.name)}</b><small>${matricNo(state)}</small><small>${esc(state.dept)} · ${fac} · ${levelOf(state.day)} Level</small><small>Residence: ${esc(res)}</small></div>` + courseChange() +
      `<div class="ph-row"><span>Course registration</span><b class="${state.registered ? 'pos' : 'neg'}">${state.registered ? 'Registered' : 'Pending'}</b></div>` +
      (state.registered ? '' : '<p class="ph-sub">Go to the Senate Building to sort out your course registration.</p>') +
      `<div class="ph-bal">${g === null ? '—' : g.toFixed(2)}<small>CGPA / 5.00 · ${g === null ? 'No results yet' : degreeClass(g)}</small></div>` +
      (state.grades.length ? state.grades.map((r) => `<div class="ph-row"><span>Test · Day ${r.day}</span><b>${r.score}% · ${r.grade}</b></div>`).join('') : '<p class="ph-sub">No results yet. Tests hold every 5th day at your faculty.</p>') + feesHtml(state);
  } else if ((phoneApp === 'money' || phoneApp === 'account') && walletReady) {
    h = head(phoneApp === 'money' ? 'OPay · Send' : 'Player account') + '<section class="home-life pay-players"></section>';
  } else if (phoneApp === 'online') {
    h = head('Online') + walletEntry(true) + `<button class="ph-row ph-btn" data-app="players">Chats · Message, wave and send cash ›</button><p class="ph-sub">Real players on campus have a blue @username. Tap them to say hi.</p><div class="ph-bal">${live.online ?? '—'}<small>${live.joined ? 'online now' : 'Not connected to other players'}</small></div>`;
  } else if (LIFE_APPS.some(([id]) => id === phoneApp)) {
    state._muted = audio.isMuted();
    h = lifeApp(phoneApp, state, head);
  } else if (phoneApp === 'map') {
    h = head('Map') + `<div class="ph-tabs"><button data-tab="campus" class="${mapTab === 'campus' ? 'on' : ''}">Walk here</button><button data-tab="geographic" class="${mapTab === 'geographic' ? 'on' : ''}">Geographic map</button></div>` +
      (mapTab === 'campus'
        ? '<canvas id="ph-map" width="600" height="492" aria-label="Tap the gameplay map to walk to a spot or building entrance"></canvas><p class="ph-sub">Tap a building to walk to its entrance, or tap an open spot. Yellow = entrances. Red = you. Names that do not fit show when you tap the building. Laid out from the real campus on satellite maps, squeezed a little to fit.</p><div id="map-destinations"></div>'
        : geoMap ? geoMap.mapPanel(geoView, geoPlace, state, AREAS) : (loadGeo(), '<p class="ph-sub">Loading the geographic map…</p>'));
  }
  if ((phoneApp === 'style' || phoneApp === 'wardrobe' && wardrobeTab === 'extras') && state.appearance.hat !== 'none') {
    const wrap = isVeil(state.appearance.hat);
    const note = wrap ? 'Hair, earrings and necklaces stay saved under this covering.' : 'Hair stays saved under your headwear.';
    h = h.replace('<p class="ph-sub">', '<p class="ph-sub">' + note + ' ');
  }
  scr.innerHTML = h;
  if (phoneApp === 'style') paintPresets(scr);
  if ((phoneApp === 'money' || phoneApp === 'account') && walletReady) disconnectChat = mountWallet(scr,esc,undefined,save,{reopen:true,opay:phoneApp === 'money',finish:closePhone,leave:askSignOut});
  if (phoneApp === 'players') disconnectChat = mountPlayers(scr);
  paintAnswer();
  if (phoneApp === 'ludo') { ludo.painted(); disconnectChat = () => ludo.shut(); }
  if (phoneApp === 'whatsapp' && roomFrom === 'chats' && !groupTab.startsWith('g:')) { const back = scr.querySelector('.ph-back'); if (back) back.dataset.app = 'chats'; }
  if (phoneApp === 'whatsapp' && groupNow() !== 'rep' && !crewOpen) { const key = groupNow(); if (key !== shownRoom) requestAnimationFrame(() => { scr.scrollTop = scr.scrollHeight; }); shownRoom = key; } else shownRoom = '';
  const compose = scr.querySelector('#npc-compose');
  if (compose) {
    compose.onsubmit = e => {
      e.preventDefault();
      if (!writeCharacterMessage(state, compose.querySelector('input').value)) return;
      save();
      renderPhone();
      scr.querySelector('#npc-compose input')?.focus();
    };
    scr.scrollTop = scr.scrollHeight;
  }
  if (phoneApp === 'home') wirePhoneHome();
  fillPortraits(scr);
  if (phoneApp === 'wallet' && $('doc-photo')) drawAvatarPreview($('doc-photo'), state.appearance, 0, 'id', { h: 92, bg: 0xdbeafe });
  if (phoneApp === 'ladder') { const here = scr.querySelector('.ld-node.here'); if (here && renderedPhoneKey !== 'ladder') setTimeout(() => here.scrollIntoView({ block: 'center' }), 30); }
  const renderKey = phoneApp + (phoneApp === 'map' ? ':' + mapTab : '');
  if (renderKey !== renderedPhoneKey) scr.scrollTop = 0;
  renderedPhoneKey = renderKey;
  if (phoneApp === 'wardrobe' || phoneApp === 'style') drawFitting();
  if (phoneApp === 'wardrobe') paintShop(scr, state.appearance);
  if (phoneApp === 'cars') drawCar($('car-preview'), carAngle);
  if (phoneApp === 'room') drawRoomPreview($('room-preview'), guestOf(state) ? sharedRoom(state) : ensureRoom(state), roomAngle);
  if (phoneApp === 'map' && mapTab === 'campus') drawPhoneMap(renderKey !== lastMapKey), lastMapKey = renderKey;
  if (phoneApp === 'map' && mapTab === 'campus') {
    phoneDay = campusNow();
    const places = [...world.locations].sort((a,b) => Number(!!state.favourites?.includes(b.id)) - Number(!!state.favourites?.includes(a.id)));
    $('map-destinations').innerHTML = places.map(L => `<div class="place-pair"><button class="ph-row ph-btn" data-walk="${L.id}"><span>${esc(L.name)}<small>${esc(activityAt(L.id, campusNow()) || 'Walk or take a keke')}</small></span></button>${starButton(L)}</div>`).join('');
  }
}
// Every game event feeds the daily hustles, the wants, and a few feelings.
// Face photos in the phone: rendered once per person and cached.
function fillPortraits(root) {
  for (const img of root.querySelectorAll('img[data-portrait]')) {
    const n = img.dataset.portrait, me = n === state.name;
    const url = me ? portraitURL(`me:${JSON.stringify(state.appearance)}`, state.appearance) : portraitURL(n, studentBy(n)?.look || npcLook(genderFor(n), lookSeed(n)));
    if (url) img.src = url; else img.replaceWith(Object.assign(document.createElement('span'), { className: img.className + ' pinit', textContent: n[0] || '?' }));
  }
}
// UniGram: snap the current view, shrink it, and post it.
function snapScene() { if (interior) return interior.snapshot(); renderer.render(scene, camera); return renderer.domElement.toDataURL('image/jpeg', 0.92); }
function postToGram() {
  closePhone();
  setTimeout(() => {
    const shot = snapScene(); if (!shot) return toast('Could not take a photo here.', 'bad');
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'), w = 480, h = Math.round(w * Math.min(1.25, img.height / img.width)); c.width = w; c.height = h;
      const g = c.getContext('2d'), sh = img.width * (h / w); g.drawImage(img, 0, (img.height - sh) / 2, img.width, sh, 0, 0, w, h);
      const place = (panelOpen && panelLoc?.name) || AREAS.find((A) => A.id === state.away)?.name || 'UniAbuja';
      const r = addGramPost(state, c.toDataURL('image/jpeg', 0.72), place);
      rewardDream();
      toast(r.msg, r.ok ? 'good' : 'bad'); renderHud(); save(); if (r.ok) trackAll({ type: 'gram' });
      if (r.ok) { audio.sfx.waPop?.(); setTimeout(() => openPhone('unigram'), 700); }
    };
    img.src = shot;
  }, 350);
}
// Album cards drop as you play. Shows a toast for a new card.
function drop(id, opts) {
  if (!state) return;
  const r = dropCard(state, id, opts); if (!r) return;
  rewardDream();
  if (r.reward) logTx(`Album set complete`, r.reward);
  if (r.isNew) { notify(r.msg, 'good'); audio.sfx.coin?.(); if (phoneApp === 'home') renderPhone(); save(); }
}
// ---------- Changing department (Student Portal) ----------
let moveTo = null;
// Someone whose department has been taken off the list can always move.
const movedThisTerm = () => !courseByCode(state.deptCode)?.retired && state.courseMoved?.sem === semOf(state.day);
function courseChange() {
  const c = courseByCode(state.deptCode);
  if (movedThisTerm()) return '<p class="ph-sub">You changed your department this semester. You can change it again next semester.</p>';
  if (!moveTo) return `<button class="ph-row ph-btn" data-course="open"><span>Change my department<small>${c?.retired ? `${esc(c.name)} is no longer on the list. Pick your real department` : 'If yours was missing before, you can pick it now'}</small></span><b>›</b></button>`;
  const code = moveTo.code, picked = courseByCode(code);
  return `<div class="course-pick"><b>Change my department</b><label><span>Faculty</span><select data-course-faculty>${facultyOptions(moveTo.faculty)}</select></label><label><span>Department</span><select data-course-code>${courseOptions(moveTo.faculty, code)}</select></label><p>${picked && code !== state.deptCode ? `Your lectures will hold at the ${esc(locById(picked.site)?.name || '')} building.` : 'You keep your money, CGPA, friends and room.'}</p><div class="cp-two"><button data-course="close">Cancel</button><button class="cp-go" data-course="save" ${picked && code !== state.deptCode ? '' : 'disabled'}>Change</button></div></div>`;
}
$('phone-screen').addEventListener('change', (e) => {
  if (e.target.matches('[data-course-faculty]')) { const L = FACULTIES[e.target.value].depts; moveTo = { faculty: e.target.value, code: L.length === 1 ? L[0][1] : '' }; repaintPortal(); }
  if (e.target.matches('[data-course-code]')) { moveTo.code = e.target.value; repaintPortal(); }
});
function repaintPortal() { if (phoneApp !== 'portal') return; const y = $('phone-screen').scrollTop; renderPhone(); $('phone-screen').scrollTop = y; }
$('phone-screen').addEventListener('click', (e) => {
  const b = e.target.closest('[data-course]'); if (!b || b.disabled) return;
  if (b.dataset.course === 'open') { const c = courseByCode(state.deptCode); moveTo = { faculty: c?.faculty || 'physical', code: c?.retired ? '' : state.deptCode }; return repaintPortal(); }
  if (b.dataset.course === 'close') { moveTo = null; return repaintPortal(); }
  if (occupied()) return taskNag();
  const to = courseByCode(moveTo?.code); if (!to || to.retired || movedThisTerm()) return;
  const office = state.classElection?.won && state.classElection.sem === semOf(state.day);
  showDialog({ title: `Move to ${to.name}?`, sub: FACULTIES[to.faculty].name, accent: '#0f766e', line: `You get a new timetable, class group and department chat. You can do this once each semester.${office ? ' You will also give up your class office.' : ''}`, closeLabel: 'Cancel', closeSmall: 'Stay where you are',
    options: [{ label: 'Yes, change it', small: 'It happens now', run: () => {
      moveTo = null; state.classElection = null; enrolIn(state, to.code); state.courseMoved = { sem: semOf(state.day) };
      talk.sync(true); renderHud(); renderPanel(true); save(); cloud.push(); repaintPortal(); toast(`🎓 Welcome to ${to.name}! Your new timetable is ready.`, 'good'); return {};
    } }] });
});
// The building id for an action key, e.g. 'library' -> its location id. Faculty means your own faculty.
function locForKey(key) { if (key === 'faculty') return state.faculty; if (key === 'hostel') return locById(state.residence)?.actions === 'hostel' ? state.residence : world.locations.find((L) => L.actions === 'hostel')?.id; return world.locations.find((L) => L.actions === key)?.id; }
// Hostel games: let the computer player move with a short pause, then settle the result.
let gameTimer = 0;
function runGame() {
  clearTimeout(gameTimer);
  const done = checkOver(state);
  if (done) {
    rewardDream(); toast(done.msg, done.kind);
    if (done.net) logTx(`${done.game} vs ${done.opp}`, done.net);
    audio.sfx[done.won ? 'coin' : 'bad']?.();
    renderHud(); save(); trackAll({ type: 'game', won: done.won });
    if (phoneApp === 'games') renderPhone();
    return;
  }
  const G = gameOn();
  if (G && !G.st.over && G.st.turn === 1) gameTimer = setTimeout(() => {
    if (gameOn() !== G) return;
    aiStep(state);
    if (phoneApp === 'games') renderPhone();
    runGame();
  }, G.id === 'ludo' ? 650 : 850);
}
// ---- Live quest card: what to do next, pinned at the top with a Go button.
const questEl = Object.assign(document.createElement('div'), { id: 'quest-card', className: 'hidden' });
document.body.appendChild(questEl);
let questHideUntil = 0, questSig = '';
function currentQuest() {
  const K = caseState(state), C = caseById(K.active), i = nextClue(state);
  if (C && i >= 0) return { icon: '🕵🏾', title: C.title, sub: `Clue ${i + 1}/${C.clues.length}: search ${placeName(C.clues[i][0])}`, kind: 'case', go: locForKey(C.clues[i][0]) };
  if (C) return { icon: '🕵🏾', title: C.title, sub: 'All clues found. Name the culprit.', kind: 'case', app: 'cases' };
  if (state.sick) return { icon: '🤒', title: `You have ${state.sick.kind}`, sub: 'See the nurse or order drugs', kind: 'sick', go: locForKey('health') };
  if (partyLive(state)) return { icon: '🎉', title: 'Your guests are arriving', sub: 'Go to your room and start the party', kind: 'party', go: state.residence };
  const { S, st } = seasonState(state);
  if (!st.done) return { icon: S.icon, title: S.name, sub: `Step ${st.step + 1}/${S.steps.length}: ${S.steps[st.step][0]}`, kind: 'season', app: 'events' };
  return null;
}
function paintQuest() {
  if (!state || phoneApp || interior || mapMode || performance.now() < questHideUntil) { questEl.classList.add('hidden'); return; }
  const q = currentQuest(); if (!q) { questEl.classList.add('hidden'); return; }
  const sig = JSON.stringify(q); if (sig !== questSig) {
    questSig = sig; questEl.dataset.kind = q.kind;
    questEl.innerHTML = `<span class="qc-ico" aria-hidden="true">${q.icon}</span><span class="qc-txt"><b></b><small></small></span><button class="qc-go">Go</button><button class="qc-x" aria-label="Hide for now">✕</button>`;
    questEl.querySelector('b').textContent = q.title; questEl.querySelector('small').textContent = q.sub;
    questEl.querySelector('.qc-go').onclick = () => { if (q.app) openPhone(q.app); else if (q.go) { const L = locById(q.go); if (L) chooseTrip(L); else openPhone('map'); } };
    questEl.querySelector('.qc-x').onclick = () => { questHideUntil = performance.now() + 20 * 60e3; questEl.classList.add('hidden'); };
  }
  // On narrower screens the card joins the left column of pills so nothing overlaps.
  const stack = document.getElementById('left-stack'), small = true;
  if (small && stack && questEl.parentElement !== stack) stack.prepend(questEl);
  if (!small && questEl.parentElement !== document.body) document.body.appendChild(questEl);
  questEl.classList.toggle('in-stack', small);
  questEl.classList.remove('hidden');
}
setInterval(paintQuest, 1500);
addEventListener('resize', paintQuest);
function trackAll(e) {
  if (!state) return;
  { const r = trackSeason(state, e); if (r) { notify(r.msg, r.kind); if (r.card) drop(r.card, { sure: true }); renderHud(); } }
  if (e.type === 'action' && (e.lecture || /lecture/i.test(e.label || ''))) drop('first-lecture', { sure: true });
  if (e.type === 'action' && /rag day|matric|old school|faculty week|party|jam|club/i.test(e.label || '')) drop('owambe', { sure: true });
  if (e.type === 'ride') drop('first-keke', { sure: true });
  if (friendsCount(state) >= 1) drop('first-friend', { sure: true });
  if (feesPaid(state)) drop('fees-paid', { sure: true });
  if ((state.grades || []).some((g) => /^A/.test(g.grade || ''))) drop('a-grade', { sure: true });
  if (e.type === 'action') {
    if (e.here === 'cafeteria' && (e.fx?.hunger || 0) > 0 && (e.cost || 0) > 0) addFeeling(state, 'fresh-food', '🍛', 'Fresh food', 'Hot jollof straight from the pot.', 4, 3);
    if (/rag day|matric|old school|faculty week|party|jam|club/i.test(e.label || '')) addFeeling(state, 'vibes', '🎉', 'Owambe vibes', 'That was a proper enjoyment.', 6, 5);
  }
  applyRewards([...track(state, e), ...trackWants(state, e)]);
  if (e.type !== 'pay') countPay();
}
// Pay reaches your money in many ways (shifts, favours, payouts), so it is counted from the money log.
function countPay() { const amt = newPay(state); if (amt) trackAll({ type: 'pay', amt }); }
function rode() { trackAll({ type: 'ride' }); recordRide(state); }
function applyRewards(list) {
  for (const r of list) { if (r.money) logTx(r.label, r.money); notify(r.msg, 'good'); }
  if (list.length) { renderHud(); renderMissionChip(); if (phoneApp) renderPhone(); save(); }
}
// ---------- Daily loops (LagosLife style): pills top-left, Hustles, Streak & level ----------
const dailyEl = Object.assign(document.createElement('div'), { id: 'daily-pills' });
function followHustle(id) {
  toggleFollow(state, id);
  renderMissionChip();
  if (phoneApp === 'missions') renderPhone();
  if (bigSheetOn?.kind === 'hustles') bigSheetOn.paint();
  save();
}
function followButton(m) {
  return m.done ? '' : `<button class="follow-btn" data-follow="${m.id}" aria-pressed="${following(state) === m}">${following(state) === m ? '✓ Following' : '+ Follow'}</button>`;
}
function renderMissionChip() {
  if (!state?.ms) return;
  if (!dailyEl.parentNode && typeof leftStack !== 'undefined') leftStack.prepend(dailyEl);
  const done = state.ms.list.filter((m) => m.done).length, L = level(state.rep), st = state.checkin?.count || 0;
  const chest = chestReady(state);
  const focus = following(state), def = focus && missionDef(focus.id);
  const sig = `${state.day}|${focus?.id}|${focus?.prog}|${done}|${L.idx}|${st}|${chest}|${Math.round(L.pct * 20)}`;
  if (dailyEl.dataset.sig === sig) return;
  dailyEl.dataset.sig = sig;
  const deg = Math.round(L.pct * 360);
  dailyEl.innerHTML = `<div class="dp-row" data-kind="hustles"><button class="pill dp" data-daily="hustles" aria-label="Today's hustles, ${done} of 3 done"><i aria-hidden="true">🎯</i><b>${done}/3</b><span class="hustle-dots" aria-hidden="true">${state.ms.list.map(m => `<span class="${m.done ? 'filled' : ''}"></span>`).join('')}</span></button>` +
    `<button class="pill dp dp-level" data-daily="streak" aria-label="Level ${L.idx}, ${st}-day streak"><span class="dp-ring" style="--deg:${deg}deg;--tier:${L.color}"><b>${L.idx}</b></span><b>🔥 ${st}</b></button></div>` +
    (focus ? `<button class="pill follow-pill" data-kind="follow" data-daily="focus"><span>${def.icon}</span><span><b>${esc(def.label)}</b>
      <small>${def.unit === '₦' ? fmtMoney(focus.prog) : focus.prog} / ${def.unit === '₦' ? fmtMoney(def.goal) : def.goal}${def.unit === 'm' ? ' min' : ''} · +${fmtMoney(def.money)} · +${def.rep} Rep</small>
      <progress value="${focus.prog}" max="${def.goal}"></progress></span>›</button>` : '') +
    (chest ? `<div class="pill nudge" data-kind="chest"><i aria-hidden="true">✨</i><span>Daily chest</span><button class="pill-go" data-daily="chest">Collect</button></div>` : '');
}
dailyEl.onclick = (e) => {
  const b = e.target.closest('[data-daily]'); if (!b) return;
  if (b.dataset.daily === 'focus' && following(state)) return goHustle(following(state));
  if (b.dataset.daily === 'hustles') openHustles();
  if (b.dataset.daily === 'streak') openStreak();
  if (b.dataset.daily === 'chest') { const r = openChest(state); applyRewards([r]); audio.sfx.bankAlert?.(); renderMissionChip(); }
};
// A tall dark sheet for Hustles, Streak, the character sheet and Where to?.
const bigSheet = Object.assign(document.createElement('div'), { id: 'big-sheet', className: 'hidden' });
bigSheet.setAttribute('role', 'dialog'); document.body.append(bigSheet);
let bigSheetOn = null;
function openBigSheet(kind, paint) {
  bigSheetOn = { kind, paint };
  closeTrip(); showPlaceCard(null);
  paint(); bigSheet.classList.remove('hidden');
  bigSheet.querySelector('.bs-x')?.focus({ preventScroll: true });
}
function closeBigSheet() { bigSheet.classList.add('hidden'); bigSheet.innerHTML = ''; bigSheetOn = null; }
const bsHead = (title, sub) => `<div class="ts-grip" aria-hidden="true"></div><header class="bs-head"><div><h2 id="bs-title">${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="bs-x" data-bs="close" aria-label="Close">✕</button></header>`;
bigSheet.setAttribute('aria-labelledby', 'bs-title');
const goPlace = (where) => {
  closeBigSheet();
  const id = where === 'home' ? state.residence : where === 'faculty' ? state.faculty : where;
  const L = locById(id);
  if (L) return openTrip(L);
  if (AREAS.some((a) => a.id === id)) return openAreaTrip({ id, name: AREAS.find((a) => a.id === id).name, icon: '🏠', blurb: '' });
};
function openHustles() {
  ensureDay(state);
  const paint = () => {
    const ms = state.ms, done = ms.list.filter((m) => m.done).length, st = state.checkin?.count || 0;
    const h = 24 - state.minutes / 60;
    bigSheet.innerHTML = bsHead('Hustles', `New hustles in ${Math.floor(h)}h ${Math.round((h % 1) * 60)}m (game time)`) +
      `<div class="bs-card bs-streak"><span class="bs-fire" aria-hidden="true">🔥</span><div><b>${st}-day streak</b><small>Daily chest, streak rewards and levels</small></div><button class="bs-link" data-bs="streak">Open</button></div>` +
      `<div class="bs-card bs-today"><span class="bs-count">${done}/3</span><div><b>Today's Hustles</b><small>Do all 3 for the daily bonus · +${fmtMoney(BONUS.money)} and +${BONUS.rep} XP${ms.bonus ? ' ✓' : ''}</small></div><span aria-hidden="true">🎁</span></div>` +
      ms.list.map((m, i) => {
        const d = missionDef(m.id), [tag, col] = CATS[d.cat];
        const prog = d.unit === '₦' ? `${fmtMoney(m.prog)} / ${fmtMoney(d.goal)}` : d.unit === 'm' ? `${m.prog} / ${d.goal} min` : `${m.prog} / ${d.goal}`;
        const go = m.done ? '<span class="bs-done">✓ Done</span>' : `<button class="bs-go" data-bs="go" data-i="${i}">Go</button>`;
        return `<div class="bs-card bs-hustle ${m.done ? 'done' : ''}"><span class="bs-ic" aria-hidden="true">${d.icon}</span><div class="bs-main"><small class="bs-tag" style="color:${col}">${tag}</small><b>${esc(d.label)}</b><small>${esc(d.desc)} · ${prog}</small>` +
          `${followButton(m)}<details><summary>How?</summary><p>${esc(d.how)}</p></details><div class="bs-chips"><span class="bs-money">+${fmtMoney(d.money)}</span><span class="bs-xp">+${d.rep} XP</span></div></div>` +
          `<div class="bs-side">${!m.done && !ms.swapped ? `<button class="bs-swap" data-bs="swap" data-i="${i}" aria-label="Swap this hustle">↻</button>` : ''}${go}</div></div>`;
      }).join('') +
      `<p class="bs-note">${ms.swapped ? 'You used today\'s free swap.' : '1 free swap today: tap ↻ on a hustle.'}</p>`;
  };
  openBigSheet('hustles', paint);
}
function openStreak() {
  const paint = () => {
    const L = level(state.rep), c = state.checkin || { count: 0, freezes: 1, best: 0 }, lit = ((Math.max(1, c.count) - 1) % 7) + 1;
    bigSheet.innerHTML = bsHead('Streak & level', 'Come back every day to keep your streak') +
      `<div class="bs-card bs-level"><span class="dp-ring big" style="--deg:${Math.round(L.pct * 360)}deg;--tier:${L.color}"><small>LEVEL</small><b>${L.idx}</b></span><div class="bs-main"><span class="bs-tier" style="background:${L.color}">${L.tier.toUpperCase()}</span><b>${esc(L.name)}</b>` +
      `<div class="bs-bar"><i style="width:${Math.round(L.pct * 100)}%"></i></div><small>${state.rep} XP${L.next ? ` · ${L.next - state.rep} to Level ${L.idx + 1}` : ' · max level'}</small></div></div>` +
      `<div class="bs-card bs-col"><div class="bs-row"><b>🔥 ${c.count}-day streak</b><span class="bs-freeze">❄️ ${c.freezes} freeze${c.freezes === 1 ? '' : 's'}</span></div>` +
      `<small>Checked in today ✓ · Tomorrow: ${fmtMoney(tomorrowReward(state))} + 20 XP</small>` +
      `<div class="bs-week">${STREAK_REWARDS.map((m, i) => `<span class="${i < lit ? 'on' : ''}">D${i + 1}<small>₦${m >= 1000 ? m / 1000 + 'k' : m}</small></span>`).join('')}</div>` +
      `<div class="bs-miles">${MILESTONES.map(([d, b, n]) => `<span class="${c.best >= d ? 'on' : ''}"><b>${d >= 365 ? '👑' : d >= 100 ? '💯' : d >= 30 ? '🏅' : '🔥'}</b>${d} days<small>${n}</small></span>`).join('')}</div>` +
      `<small>Best streak: ${c.best} day${c.best === 1 ? '' : 's'}. Miss a day and a freeze saves you; earn freezes at milestones.</small></div>` +
      `<div class="bs-card"><span class="bs-ic" aria-hidden="true">✨</span><div class="bs-main"><b>Daily chest</b><small>${chestReady(state) ? 'Tap to open: money, food or XP' : 'Opened today. Come back tomorrow.'}</small></div>${chestReady(state) ? '<button class="bs-go" data-bs="chest">Open</button>' : '<span class="bs-done">✓</span>'}</div>`;
  };
  openBigSheet('streak', paint);
}
function goHustle(m) {
  const d = missionDef(m.id);
  if (d.id === 'keke') { closeBigSheet(); return state.away ? openOffCampus() : openWhereTo(); }
  if (d.id === 'lecture') {
    closeBigSheet();
    const next = campusNow().next;
    return next ? classTrip(next.venue) : state.minutes < 15.5 * 60 && !(state.strike > 0) ? goPlace('faculty') : openPhone('timetable'); // GST holds there every day till 4
  }
  if (d.where) return goPlace(d.where);
  closeBigSheet();
  return openPhone({ earn: 'hustle', gear: 'room', friend: 'friends' }[d.id] || 'missions');
}
bigSheet.onclick = (e) => {
  const follow = e.target.closest('[data-follow]');
  if (follow) return followHustle(follow.dataset.follow);
  const star = e.target.closest('[data-star]');
  if (star) {
    toggleFavourite(state, star.dataset.star);
    save(); bigSheetOn.paint();
    bigSheet.querySelector('[data-star="' + star.dataset.star + '"]')?.focus();
    return;
  }
  const b = e.target.closest('button[data-bs]'); if (!b) return;
  const k = b.dataset.bs, i = +b.dataset.i;
  if (k === 'close') return closeBigSheet();
  if (k === 'streak') return openStreak();
  if (k === 'chest') { applyRewards([openChest(state)]); renderMissionChip(); return bigSheetOn?.paint(); }
  if (k === 'bag') { swapBag(); return bigSheetOn?.paint(true); }
  if (k === 'swap') { const r = swapHustle(state, i); toast(r.msg, r.ok ? 'good' : 'warn'); save(); renderMissionChip(); return bigSheetOn?.paint(); }
  if (k === 'go') return goHustle(state.ms.list[i]);
  if (k === 'tab') {
    charTab = b.dataset.tab;
    bigSheetOn?.paint();
    bigSheet.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
    return;
  }
  if (k === 'trip') { const id = b.dataset.id; closeBigSheet(); if (state.away && id === 'keke') return openOffCampus(); if (mapMode && !locById(id)) exitMap(); return locById(id) ? openTrip(locById(id)) : openAreaTrip(AREAS_DEST(id)); }
};
bigSheet.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeBigSheet(); } });
const AREAS_DEST = (id) => { const A = AREAS.find((x) => x.id === id); return { id, name: A?.name || 'Campus', icon: id === state.residence ? '🏠' : '🏘️', blurb: A?.blurb || '' }; };

// ---------- Character sheet (tap the top bar) ----------
let charTab = 'needs';
function needValue(s, key) {
  return Math.max(0, Math.min(100, s[key] ?? (key === 'fun' ? 70 : 0)));
}
function lowestNeed(s) {
  const [key, label] = NEED_ROWS.filter(([k]) => k !== 'knowledge')
    .reduce((a, b) => needValue(s, b[0]) < needValue(s, a[0]) ? b : a);
  return `Lowest need · ${label} ${Math.round(needValue(s, key))}%`;
}
// One tap to drop your bag or pick it up again.
function swapBag() {
  const r = toggleBag(state); if (!r.ok) return toast(r.msg, 'bad');
  applyCharacterAppearance(player, state.appearance); renderHud(); if (phoneApp) renderPhone(); save(); toast(r.on ? 'You are carrying your bag.' : 'Bag off.', 'good');
}
const bagLabel = () => ((state.appearance?.bag ?? 'none') === 'none' ? 'Carry a bag' : 'Take off your bag');
function openCharSheet() {
  charTab = 'needs';
  let lastBody, lastSummary;
  const paint = (refresh = false) => {
    const m = mood(state), tabs = [['needs', 'Needs'], ['feel', 'Feelings'], ['goals', 'Goals'], ['skills', 'Skills'], ['people', 'People'], ['career', 'Career']];
    let body = '';
    if (charTab === 'needs') {
      const reason = feelings(state).reduce((best, f) => !best || Math.abs(f.score) > Math.abs(best.score) ? f : best, null);
      body = `<div class="cs-summary"><strong>${lowestNeed(state)}</strong>${reason ? `<small>${esc(reason.icon)} ${esc(reason.name)} · ${esc(reason.line)}</small>` : ''}</div>` +
        NEED_ROWS.map(([k, label, col, icon]) => { const v = Math.round(needValue(state, k)); return `<div class="cs-need"><span aria-hidden="true">${icon}</span><b>${label}</b><span class="cs-val">${v}%</span><div class="bs-bar"><i style="width:${v}%;background:${col}"></i></div></div>`; }).join('') +
        `<p class="bs-note">CGPA ${gpa(state) === null ? '—' : gpa(state).toFixed(2)} · Noodles ${state.pantry || 0} · ${powerOn(state) ? '💡 Light dey' : '🕯️ No light'}</p>` +
        `<button class="bs-card cs-bag" data-bs="bag"><span class="bs-ic" aria-hidden="true">🎒</span><span class="bs-main"><b>${bagLabel()}</b></span></button>`;
    } else if (charTab === 'feel') {
      const list = feelings(state), brave = Object.keys(state.fears?.won || {}).filter((id) => FEARS[id]);
      body = `<p class="bs-note">Mood ${m.score}/100: ${m.emoji} ${m.label}. These are the reasons.</p>` + (list.length ? list.map((f) => `<div class="bs-card cs-feel"><span class="bs-ic" aria-hidden="true">${f.icon}</span><div class="bs-main"><b>${esc(f.name)}</b><small>${esc(f.line)}</small></div><em class="${f.score >= 0 ? 'pos' : 'neg'}">${f.score >= 0 ? '+' : '−'}${Math.abs(f.score)}</em></div>`).join('') : '<p class="bs-note">Nothing special. A normal day on campus.</p>');
      const scared = fearsNow(state);
      if (scared.length || brave.length) body += `<p class="bs-sec">Fears</p>` + scared.map((id) => { const F = FEARS[id], n = state.fears.now[id].left; return `<div class="bs-card"><span class="bs-ic" aria-hidden="true">${F.icon}</span><div class="bs-main"><b>${esc(F.name)}</b><small>${esc(F.hint)} Face it on ${n} more ${n === 1 ? 'day' : 'days'}.</small><div class="bs-bar"><i style="width:${Math.round(fearProgress(state, id) * 100)}%;background:#8b5cf6"></i></div></div></div>`; }).join('') +
        brave.map((id) => `<div class="bs-card"><span class="bs-ic" aria-hidden="true">💪🏾</span><div class="bs-main"><b>${esc(FEARS[id].won)}</b><small>${esc(FEARS[id].perk)}</small></div></div>`).join('');
    } else if (charTab === 'goals') {
      const D = DREAMS.find((d) => d.id === state.dream), p = D ? dreamProgress(state) : null;
      body = `<div class="bs-card"><span class="bs-ic" aria-hidden="true">${D?.icon || '🌠'}</span><div class="bs-main"><b>${D ? esc(D.name) : 'No dream yet'}</b><small>${p ? esc(p.text) : 'Pick a dream in the Me app'}</small>${p ? `<div class="bs-bar"><i style="width:${Math.round(p.pct * 100)}%"></i></div>` : ''}</div></div>` +
        `<p class="bs-sec">Wants right now</p>` + ensureWants(state).map((w) => { const d = wantDef(w.id), l = minsLeft(state, w); return `<div class="bs-card"><span class="bs-ic" aria-hidden="true">${d.icon}</span><div class="bs-main"><b>${esc(d.title)}</b><small>${esc(d.desc)} · ${Math.floor(l / 60)}h ${l % 60}m left</small></div></div>`; }).join('') +
        `<p class="bs-sec">Today's hustles</p>` + state.ms.list.map((x) => { const d = missionDef(x.id); return `<div class="bs-card"><span class="bs-ic" aria-hidden="true">${d.icon}</span><div class="bs-main"><b>${esc(d.label)}</b><small>${x.done ? '✓ Done' : esc(d.desc)}</small></div></div>`; }).join('');
    } else if (charTab === 'skills') {
      body = SKILLS.map((k) => { const l = skillLevel(state, k.id); return `<div class="cs-need"><span aria-hidden="true">${k.icon}</span><b>${k.name}</b><span class="cs-val">Lv ${l}</span><div class="bs-bar"><i style="width:${l * 10}%"></i></div></div>`; }).join('');
    } else if (charTab === 'people') {
      const rl = relList(state);
      body = rl.length ? rl.slice(0, 20).map((r) => `<div class="bs-card"><span class="bs-ic" aria-hidden="true">${/Dating/.test(r.stage) ? '❤️' : '🙂'}</span><div class="bs-main"><b>${esc(r.name)}</b><small>${esc(r.stage)}</small><div class="bs-bar"><i style="width:${Math.min(100, r.pts)}%"></i></div></div></div>`).join('') : '<p class="bs-note">No friends yet. Walk up to students and gist.</p>';
    } else {
      const L = level(state.rep);
      body = [['🎓', 'Studies', `${state.dept} · ${facultyOf(state).name}`], ['🏅', 'Level', `Level ${L.idx} · ${L.name} (${L.tier})`], ['👔', 'Job', state.job ? jobTitle(state) : 'None yet (Jobs app)'], ['🏪', 'Businesses', `${Object.keys(state.biz || {}).length || 'None yet'}`], ['🌟', 'Clout', `${Math.round(state.clout || 0)}`], ['💰', 'Money', fmtMoney(state.money)]]
        .map(([i, k, v]) => `<div class="bs-card"><span class="bs-ic" aria-hidden="true">${i}</span><div class="bs-main"><b>${k}</b><small>${esc(v)}</small></div></div>`).join('');
    }
    const summary = `${m.emoji} ${m.label} · ${m.score}/100 · ${state.away ? 'Off campus' : 'UniAbuja'}`;
    if (refresh) {
      // Preserve the selected tab, keyboard focus and scroll position during live updates.
      if (lastSummary !== summary) bigSheet.querySelector('.bs-head p').textContent = lastSummary = summary;
      if (lastBody !== body) bigSheet.querySelector('.cs-content').innerHTML = lastBody = body;
      return;
    }
    lastBody = body; lastSummary = summary;
    bigSheet.innerHTML = bsHead(esc(state.name), summary) +
      `<div class="cs-tabs" role="tablist">${tabs.map(([id, n]) => `<button role="tab" data-bs="tab" data-tab="${id}" aria-selected="${charTab === id}" class="${charTab === id ? 'on' : ''}">${n}</button>`).join('')}</div><div class="cs-content">${body}</div>`;
    bigSheet.scrollTop = 0;
  };
  openBigSheet('char', paint);
}
const NEED_ROWS = [['hunger', 'Hunger', '#fb923c', '🍲'], ['energy', 'Energy', '#facc15', '⚡'], ['fun', 'Fun', '#f472b6', '🎉'], ['social', 'Social', '#34d399', '💬'], ['hygiene', 'Hygiene', '#38bdf8', '🚿'], ['bladder', 'Bladder', '#c084fc', '🚻'], ['knowledge', 'Test prep', '#60a5fa', '📚']];

// ---------- Wants: three round buttons bottom-left ----------
const wantsEl = Object.assign(document.createElement('div'), { id: 'wants' });
document.body.append(wantsEl);
let wantOpen = false;
// The three wants sit together in one small capsule; tap it to see all three.
function paintWants() {
  if (!state) return;
  const list = ensureWants(state);
  const sig = list.map((w) => w.id).join() + wantOpen + (wantOpen ? list.map((w) => Math.floor(minsLeft(state, w) / 5)).join() : '');
  if (wantsEl.dataset.sig === sig) return;
  wantsEl.dataset.sig = sig;
  const card = wantOpen ? `<div class="want-card" role="dialog" aria-label="Your wants"><button class="pill-x want-x" data-want="close" aria-label="Close">✕</button><small class="bs-tag" style="color:#f6b800">WANTS · +${WANT_XP} XP · +${WANT_CLOUT} clout each</small>` +
    list.map((w, i) => { const d = wantDef(w.id), l = minsLeft(state, w); return `<div class="want-item"><span class="want-ic" aria-hidden="true">${d.icon}</span><div class="want-text"><b>${esc(d.title)}</b><p>${esc(d.desc)}</p><small><span class="want-vibe">${d.vibe}</span> ${Math.floor(l / 60)}h ${l % 60}m left</small></div><button class="want-swap" data-want="swap" data-i="${i}" aria-label="Swap ${esc(d.title)} for another want">↻</button></div>`; }).join('') + '</div>' : '';
  wantsEl.innerHTML = card + `<button class="want-stack ${wantOpen ? 'on' : ''}" data-want="toggle" aria-expanded="${wantOpen}" aria-label="Wants: ${list.map((w) => esc(wantDef(w.id).title)).join(', ')}">${list.map((w) => `<span aria-hidden="true">${wantDef(w.id).icon}</span>`).join('')}</button>`;
}
wantsEl.onclick = (e) => {
  const b = e.target.closest('[data-want]'); if (!b) return;
  const k = b.dataset.want;
  if (k === 'close') wantOpen = false;
  else if (k === 'swap') { const d = swapWant(state, +b.dataset.i); toast(`New want: ${d.title}`); save(); }
  else wantOpen = !wantOpen;
  wantsEl.dataset.sig = ''; paintWants();
};

// ---------- Where to? (search every place) ----------
const OPEN_HOURS = { library: [8, 22], cafeteria: [7, 21], senate: [8, 16], sug: [8, 22], sports: [6, 20], health: [0, 24], clinic: [0, 24],
  ict: [8, 18], tetfund: [7, 22], press: [9, 17], cue: [10, 24], minimart: [7, 23], cyber: [8, 21] };
const hoursOf = (L) => OPEN_HOURS[L.id] || (L.actions === 'faculty' ? [7, 19] : null);
function starButton(L) {
  const fav = state.favourites?.includes(L.id);
  return `<button class="place-star" data-star="${L.id}" aria-label="${fav ? 'Remove' : 'Save'} ${esc(L.name)} ${fav ? 'from' : 'to'} favourites" aria-pressed="${!!fav}">${fav ? '★' : '☆'}</button>`;
}
function openWhereTo(query = '') {
  const distances = new Map();
  let origin = null;
  function distanceTo(L) {
    const { x, z } = player.position;
    if (!origin || Math.hypot(x - origin.x, z - origin.z) > 2) {
      distances.clear();
      origin = { x, z };
    }
    if (!distances.has(L.id)) distances.set(L.id, routeLength(player.position, L.doorPoint));
    return distances.get(L.id);
  }
  let lastUpdate, lastResults;
  const paint = (live = false) => {
    const key = [state.day, Math.floor(state.minutes), state.money, exhausted, state.away].join('/');
    if (live === true && lastUpdate === key) return;
    lastUpdate = key;
    const day = campusNow();
    const q = (bigSheet.querySelector('#wt-q')?.value ?? query).trim().toLowerCase(), h = state.minutes / 60;
    const rows = world.locations.filter((L) => !q || L.name.toLowerCase().includes(q)).map((L) => {
      const m = state.away ? null : distanceTo(L), hrs = hoursOf(L);
      const closed = day.session?.venue !== L.id &&
        (!openVenue(L.id, state.minutes) || hrs && !(h >= hrs[0] && h < hrs[1]));
      const k = m !== null ? campusKekeQuote(state, m) : null;
      const sub = L.id === 'outside-park' ? 'Outside the Main Gate · rides to town' : closed ? `🔒 Closed now · opens ${L.id === 'market' ? '06:40' : p2(hrs[0]) + ':00'}` : m === null ? 'Check route' : m < 3.2 ? 'You are here' : `${secsTxt(m / (exhausted ? 3 : WALK_SPEED))} walk${k?.ok ? ` · keke ₦${k.fare}` : ''}`;
      const live = activity(L.id, day);
      return { L, m: m ?? 999, sub: (live ? esc(live) + ' · ' : '') + sub, closed, saved: state.favourites?.includes(L.id) };
    }).sort((a, b) => a.m - b.m);
    const saved = rows.filter(r => r.saved);
    const near = rows.filter(r => !r.saved && r.m < 70), far = rows.filter(r => !r.saved && r.m >= 70);
    const areas = AREAS.filter((A) => !q || A.name.toLowerCase().includes(q) || 'off campus'.includes(q));
    const row = (r) => `<div class="place-pair"><button class="ts-row" data-bs="trip" data-id="${r.L.id}"><span class="ts-ri" aria-hidden="true">${PLACE_ICON[interiorType(r.L)] || '📍'}</span><span class="ts-rn"><b>${esc(r.L.name)}</b><small>${r.sub}</small></span></button>${starButton(r.L)}</div>`;
    if (!bigSheet.querySelector('#wt-results')) {
      bigSheet.innerHTML = bsHead('Where to?', hailedKeke?.state === 'waiting' ? '🛺 The keke is waiting. Where are you going?' : 'Pick a place, then walk or take a keke') +
      `<label class="ph-search wt-search"><span aria-hidden="true">🔍</span><input id="wt-q" type="search" placeholder="Search a place on campus or off campus" value="${esc(query)}" autocomplete="off" aria-label="Search places"></label><div id="wt-results"></div>`;
      bigSheet.querySelector('#wt-q').oninput = paint;
    }
    const html =
      (state.away ? '' : (saved.length ? `<p class="bs-sec">★ Favourites</p><div class="ts-rows">${saved.map(row).join('')}</div>` : '') + (near.length ? `<p class="bs-sec">Near you</p><div class="ts-rows">${near.map(row).join('')}</div>` : '') + (far.length ? `<p class="bs-sec">Across campus</p><div class="ts-rows">${far.map(row).join('')}</div>` : '')) +
      (areas.length ? `<p class="bs-sec">Off campus</p><div class="ts-rows">${(state.away ? [{ id: 'keke', name: 'Back to campus' }] : areas).map((A) => `<button class="ts-row" data-bs="trip" data-id="${A.id}"><span class="ts-ri" aria-hidden="true">${A.id === state.residence ? '🏠' : A.id === 'keke' ? '🎓' : '🏘️'}</span><span class="ts-rn"><b>${esc(A.name)}</b><small>${A.id === 'keke' ? 'Okada stops outside the Main Gate' : `Keke ${fmtMoney(A.fare)} · about ${A.mins} min`}</small></span><em>›</em></button>`).join('')}</div>` : '');
    if (lastResults === html) return;
    lastResults = html;
    const results = bigSheet.querySelector('#wt-results');
    const scroll = bigSheet.scrollTop;
    const active = results.contains(document.activeElement) ? document.activeElement.dataset : null;
    results.innerHTML = html || '<p class="bs-sec" role="status">No places found. Try another name.</p>';
    if (active?.star || active?.id) {
      const attr = active.star ? 'star' : 'id';
      results.querySelector(`[data-${attr}="${CSS.escape(active[attr])}"]`)?.focus({ preventScroll: true });
    }
    bigSheet.scrollTop = scroll;
  };
  openBigSheet('where', paint);
}

// ---------- ⋯ quick menu ----------
const moreBtn = Object.assign(document.createElement('button'), { id: 'more-btn', textContent: '⋯' });
moreBtn.setAttribute('aria-label', 'More options'); moreBtn.setAttribute('aria-expanded', 'false');
const moreMenu = Object.assign(document.createElement('div'), { id: 'more-menu', className: 'hidden' });
document.body.append(moreBtn, moreMenu);
function paintMore() {
  const { next } = campusNow();
  const atHome = homeView && interior, view = atHome ? (interior.closeUp ? 'close' : 'above') : cam.free ? 'free' : cam.aerial ? 'above' : 'close';
  moreMenu.innerHTML = `<button data-more="where"><span aria-hidden="true">📍</span><b>Where to?</b><small>Search every place</small></button>` +
    `<button data-more="radio"><span aria-hidden="true">📻</span><b>Radio</b><small>${state.radio ? 'UniAbuja FM (lo-fi) · on' : 'Off · tap to play lo-fi'}</small></button>` +
    `<button data-more="sound"><span aria-hidden="true">${audio.isMuted() ? '🔇' : '🔊'}</span><b>Sound</b><small>${audio.isMuted() ? 'Off' : 'On'}</small></button>` +
    `<button data-more="room"><span aria-hidden="true">🛏️</span><b>Your room</b><small>Furniture and gear</small></button>` +
    `<div class="mm-info"><span aria-hidden="true">🗓️</span><b>Next class</b><small>${next ? `${next.code} at ${p2(next.start)}:00` : 'No more classes today'}</small></div>` +
    `<p class="bs-sec">View</p><div class="mm-views">${[['above', atHome ? '🏠' : '🏙️', 'Above'], ['close', '👤', 'Close'], ...(atHome ? [] : [['free', '🎥', 'Free look']])].map(([id, i, n]) => `<button data-more="view" data-v="${id}" class="${view === id ? 'on' : ''}" aria-pressed="${view === id}"><span aria-hidden="true">${i}</span>${n}</button>`).join('')}</div>` +
    `<button data-more="photo"><span aria-hidden="true">📸</span><b>Take a photo</b><small>Snap and share</small></button>` +
    (phoneAlerts.state === 'none' ? '' : `<button data-more="alerts"><span aria-hidden="true">🔔</span><b>Notifications</b><small>${phoneAlerts.state === 'on' ? 'On for this phone' : 'Off'}</small></button>`) +
    (live.ready ? `<button data-more="players"><span aria-hidden="true">👥</span><b>Players</b><small>${liveLine()}</small></button>` : '') +
    (accountRequired() ? signedIn() ? `<button data-more="signout"><span aria-hidden="true">🚪</span><b>Sign out</b><small>${cloud.line()}</small></button>` : `<button data-more="signin"><span aria-hidden="true">👤</span><b>Sign in</b><small>Keep your student on any phone</small></button>` : '');
}
function toggleMore(on = moreMenu.classList.contains('hidden')) {
  if (on && state) paintMore();
  moreMenu.classList.toggle('hidden', !on); moreBtn.setAttribute('aria-expanded', String(on));
  if (on) moreMenu.querySelector('button')?.focus({ preventScroll: true });
}
moreBtn.onclick = () => toggleMore();
moreMenu.onclick = (e) => {
  const b = e.target.closest('[data-more]'); if (!b || !state) return;
  const k = b.dataset.more;
  if (k === 'where') { toggleMore(false); return openWhereTo(); }
  if (k === 'radio') { state.radio = !state.radio; toast(state.radio ? '📻 UniAbuja FM: soft lo-fi beats on.' : '📻 Radio off.'); save(); }
  if (k === 'sound') { audio.setMuted(!audio.isMuted()); renderSoundBtn?.(); }
  if (k === 'room') { toggleMore(false); return openPhone('room'); }
  if (k === 'alerts') { toggleMore(false); return openPhone('phonealerts'); }
  if (k === 'players') { toggleMore(false); return askPlayers(); }
  if (k === 'signin') { toggleMore(false); return openPhone('account'); }
  if (k === 'signout') {
    toggleMore(false);
    return askSignOut();
  }
  if (k === 'photo') { toggleMore(false); return setTimeout(() => screenTools.photo(), 200); }
  if (k === 'view') {
    const v = b.dataset.v;
    if (homeView) { interior?.setCloseUp(v === 'close'); return toggleMore(false); }
    if (mapMode) exitMap();
    if (v === 'free') setFreeCam(true);
    else { setFreeCam(false); cam.aerial = v === 'above'; cam.pitch = cam.aerial ? 1.05 : 0.38; cam.dist = cam.aerial ? ABOVE_DISTANCE : 10; updateCamera(true); }
  }
  paintMore();
};
addEventListener('pointerdown', (e) => { if (!moreMenu.classList.contains('hidden') && !e.target.closest('#more-menu, #more-btn')) toggleMore(false); });
const MAP_R = 112;
// The phone Map is a real 3D snapshot of the campus from a tilted bird's-eye camera, with
// labels, your position and your route drawn on top. Taps are raycast through the same camera.
const MAP_ASPECT = 0.82; // height / width of the phone map
const mapCam = new THREE.OrthographicCamera(-138, 138, 138 * MAP_ASPECT, -138 * MAP_ASPECT, 1, 900);
{ const p = 0.86, c = new THREE.Vector3(0, 0, -1); mapCam.position.set(c.x, Math.sin(p) * 400, c.z + Math.cos(p) * 400); mapCam.lookAt(c); mapCam.updateMatrixWorld(); }
let mapShot = null;
function shootMap() {
  // Render once into a square corner of the main canvas, copy it, then draw the normal frame again.
  const pr = renderer.getPixelRatio(), css = Math.floor(Math.min(view.w, view.h / MAP_ASPECT, 760)), cssH = Math.floor(css * MAP_ASPECT), px = Math.floor(css * pr), pxH = Math.floor(cssH * pr);
  const hidden = [...world.labels, ...npcs.map((n) => n.label), mama.label, mama.gone, playerLabel, guideArrow, beacon].filter((o) => o && o.visible);
  hidden.forEach((o) => { o.visible = false; });
  const fog = [scene.fog.near, scene.fog.far], sc = (({ left, right, top, bottom, far }) => ({ left, right, top, bottom, far }))(sun.shadow.camera), sunPos = sun.position.clone(), tgt = sun.target.position.clone();
  scene.fog.near = 1e4; scene.fog.far = 2e4;
  updateLighting(11);
  Object.assign(sun.shadow.camera, { left: -140, right: 140, top: 140, bottom: -140, far: 500 }); sun.shadow.camera.updateProjectionMatrix();
  sun.position.set(60, 160, 80); sun.target.position.set(0, 0, -6); sun.target.updateMatrixWorld();
  renderer.setScissorTest(true); renderer.setViewport(0, 0, css, cssH); renderer.setScissor(0, 0, css, cssH);
  const previousCut = sightPlanes[4].constant;
  sightPlanes[4].constant = 100000;
  renderer.render(scene, mapCam);
  sightPlanes[4].constant = previousCut;
  const c = document.createElement('canvas'); c.width = px; c.height = pxH;
  c.getContext('2d').drawImage(renderer.domElement, 0, renderer.domElement.height - pxH, px, pxH, 0, 0, px, pxH);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, view.w, view.h);
  Object.assign(sun.shadow.camera, sc); sun.shadow.camera.updateProjectionMatrix(); sun.position.copy(sunPos); sun.target.position.copy(tgt);
  scene.fog.near = fog[0]; scene.fog.far = fog[1];
  hidden.forEach((o) => { o.visible = true; });
  updateLighting(state ? state.minutes / 60 : 9.5);
  renderer.render(scene, camera);
  mapShot = c;
}
const mapProj = new THREE.Vector3();
function toMap(x, y, z, W, H) { mapProj.set(x, y, z).project(mapCam); return [(mapProj.x + 1) / 2 * W, (1 - mapProj.y) / 2 * H]; }
// Which place names the phone map tries first when space is short.
const MAP_LANDMARKS = ['gate', 'senate', 'library', 'market', 'cafeteria', 'sug', 'sports', 'convocation', 'health', 'mosque', 'keke', 'hostel-og', 'hostel-ng', 'hostel-ob', 'hostel-int', 'hostel-pg', 'hostel-nb', 'hostel-ig', 'hostel-pgg'];
function mapLabelOrder() {
  const rank = (L) => (L === guide || L === travelLoc ? -3 : L.id === state?.residence ? -2 : L.id === state?.faculty ? -1 : MAP_LANDMARKS.includes(L.id) ? MAP_LANDMARKS.indexOf(L.id) : 100);
  return [...world.locations].sort((a, b) => rank(a) - rank(b));
}
function drawPhoneMap(fresh = false) {
  const c = $('ph-map');
  if (!c) return;
  if (fresh || !mapShot) shootMap();
  const g = c.getContext('2d'), W = c.width, H = c.height;
  g.drawImage(mapShot, 0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  // Names that fit: your destination, your home and the big landmarks first; any name that would overlap
  // one already drawn is left off (tap the building to see it).
  const placed = [];
  for (const L of mapLabelOrder()) {
    const [x, y] = toMap(L.x, (L.top || L.h) + 1.5, L.z, W, H), name = shortName(L.name), hi = guide === L || travelLoc === L;
    g.font = `700 ${hi ? 21 : 17}px ${MAP_FONT}`;
    const w = g.measureText(name).width + 8, h = hi ? 24 : 20;
    const hits = (box) => placed.some((b) => box[0] < b[2] && b[0] < box[2] && box[1] < b[3] && b[1] < box[3]);
    // Try the spot above the building, then nudged up or down a little, before leaving the name off.
    const dy = [0, -h * 0.9, h * 0.9].find((o) => hi || !hits([x - w / 2, y + o - h / 2, x + w / 2, y + o + h / 2]));
    if (dy === undefined) continue;
    placed.push([x - w / 2, y + dy - h / 2, x + w / 2, y + dy + h / 2]);
    g.strokeStyle = hi ? '#7c5a00' : 'rgba(8,30,18,0.9)'; g.lineWidth = 5; g.strokeText(name, x, y + dy);
    g.fillStyle = hi ? '#fde047' : '#fff'; g.fillText(name, x, y + dy);
  }
  const [px, py] = toMap(player.position.x, 0.2, player.position.z, W, H), [hx, hy] = toMap(player.position.x, 5, player.position.z, W, H);
  g.strokeStyle = '#ef4444'; g.lineWidth = 3; g.beginPath(); g.moveTo(px, py); g.lineTo(hx, hy); g.stroke();
  g.fillStyle = 'rgba(239,68,68,0.3)'; g.beginPath(); g.ellipse(px, py, 14, 8, 0, 0, 7); g.fill();
  g.fillStyle = '#ef4444'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(hx, hy, 9, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.font = `800 11px ${MAP_FONT}`; g.fillText('You', hx, hy - 17);
  c.onclick = (e) => {
    if (state.away) return toast('Take a keke back to campus first.', 'warn');
    const r = c.getBoundingClientRect();
    tapPoint.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    raycaster.setFromCamera(tapPoint, mapCam);
    const hit = raycaster.intersectObjects(world.buildings, true)[0];
    if (hit) { let o = hit.object; while (o && !o.userData.location) o = o.parent; if (o) return chooseTrip(o.userData.location); }
    if (raycaster.ray.intersectPlane(groundPlane, groundHit)) {
      const L = world.locations.find((l) => Math.abs(groundHit.x - l.x) < l.w / 2 + 3 && Math.abs(groundHit.z - l.z) < l.d / 2 + 3);
      if (L) return chooseTrip(L);
      walkTo({ x: clamp(groundHit.x, FENCE.minX + 2, FENCE.maxX - 2), z: clamp(groundHit.z, FENCE.minZ + 2, FENCE.maxZ - 2) });
    }
  };
}
$('phone-screen').addEventListener('change', (e) => {
  const sel = e.target.closest('select'); if (!sel || !state) return;
  if (sel.matches('[data-hg-opp]')) state.gameOpp = sel.value;
  if (sel.matches('[data-hg-stake]')) state.gameStake = Number(sel.value);
  save();
});
$('phone-screen').addEventListener('click', (e) => {
  if (e.target.closest('.pay-players, #npc-compose, [data-pl], [data-player], [data-pay], [data-write], [data-find]')) return;
  const marker = e.target.closest('g[data-geo-place]');
  if (marker && !busy) { geoPlace = marker.dataset.geoPlace; renderPhone(); return; }
  const b = e.target.closest('button');
  if (!b) return;
  if (b.disabled || busy) return;
  if (b.dataset.talk) return talkClick(b.dataset.talk);
  if ('rep' in b.dataset) groupTab = 'rep';
  if (b.dataset.dead) return deadPhoneChoice(b.dataset.dead);
  if (b.dataset.gear && phoneDead(state)) return toast('Your phone is off, so you cannot order. Buy it at a shop, or charge first.', 'warn');
  if ('decorate' in b.dataset) return startDecor();
  if (b.dataset.love) { const [op, x] = b.dataset.love.split(':'); return loveAct(op, x); }
  if (b.dataset.home) { const [op, name] = b.dataset.home.split(':'); return homeAct(op, name); }
  if (b.dataset.agentArea) { agentArea = b.dataset.agentArea; return renderPhone(); }
  if (b.dataset.agent) return agentClick(b.dataset.agent);
  if (b.dataset.carDo) return carClick(b.dataset.carDo);
  if (phoneApp === 'house' && b.dataset.house) {
    if (occupied()) return taskNag();
    const msg = housingAction(state, b.dataset.house, panelOpen ? panelLoc?.id : null);
    if (msg) { rewardDream(); renderHud(); renderPanel(true); save(); }
    renderPhone();
    toast(msg || 'Things changed. Check the updated choices.', msg ? 'good' : 'warn');
    return;
  }
  if (phoneApp === 'family' && b.dataset.family) {
    if (familyAction(state, b.dataset.family)) { renderHud(); save(); }
    renderPhone();
    $('phone-screen').scrollTop = 0;
    return;
  }
  if (b.dataset.star) {
    toggleFavourite(state, b.dataset.star); save(); renderPhone();
    $('map-destinations').querySelector('[data-star="' + b.dataset.star + '"]')?.focus();
    return;
  }
  if (b.dataset.shop) return void moneyShop.buy(b.dataset.shop);
  if (b.dataset.push) return void ({ start: phoneAlerts.turnOn, stop: phoneAlerts.turnOff }[b.dataset.push] || (() => phoneAlerts.choose(b.dataset.push)))();
  if (b.dataset.wall && Object.hasOwn(wallpapers, b.dataset.wall)) {
    state.wallpaper = b.dataset.wall; save(); phonePage = 0; return openPhone();
  }
  if (b.dataset.alert || b.dataset.readAll) {
    const alert = renderedAlerts[b.dataset.alert];
    if (b.dataset.readAll) readAlerts(state);
    else if (alert) alert.unread = false;
    if (alert?.app === 'whatsapp') groupTab = 'rep';
    if (['wallet', 'whatsapp'].includes(alert?.app)) phoneApp = alert.app;
    renderPhone(); renderHud(); save(); return;
  }
  if (b.dataset.follow) return followHustle(b.dataset.follow);
  if (b.dataset.class) return classTrip(b.dataset.class);
  if (b.dataset.office && phoneApp !== 'whatsapp') return;
  if (b.dataset.office && occupied()) return taskNag();
  const cr = campusClick(b, state);
  if (cr && b.dataset.gear && cr.kind === 'good') setTimeout(() => trackAll({ type: 'buy', id: b.dataset.gear }), 0);
  if (cr) { renderHud(); renderPhone(); renderPanel(true); save(); if (cr.msg) toast(cr.msg, cr.kind === 'quiet' ? undefined : cr.kind); if (!b.dataset.office && cr.kind === 'good' && !cr.msg?.includes('already')) audio.sfx.coin?.(); return; }
  const sr = chatsClick(b, state, locForKey) || gramClick(b, state) || gistClick(b, state) || walletClick(b, state) || albumClick(b) ||
    (phoneApp === 'cases' && casesClick(b, state)) || (phoneApp === 'courses' && coursesClick(b, state)) || (phoneApp === 'health' && healthClick(b, state)) || (phoneApp === 'events' && eventsClick(b, state)) || (phoneApp === 'games' && gameClick(b, state));
  if (sr) {
    if (sr.start) { const r = startHostelGame(state, sr.start, state.money); if (r.msg) toast(r.msg, r.kind === 'quiet' ? undefined : r.kind); renderHud(); }
    if (sr.event) setTimeout(() => trackAll(sr.event), 0);
    if (phoneApp === 'games') runGame();
    if (sr.rel) { const m = addRel(state, sr.rel, 2); if (m) notify(m, 'good'); }
    if (sr.social) state.social = clamp((state.social ?? 60) + sr.social, 0, 100);
    rewardDream();
    if (sr.gramPost) return postToGram();
    renderPhone(); save();
    if (sr.scrollTo) $('phone-screen').querySelector(sr.scrollTo)?.scrollIntoView({ behavior: 'smooth' });
    if (sr.msg) toast(sr.msg, sr.kind === 'quiet' ? undefined : sr.kind);
    if (sr.talked || sr.rel) { trackAll({ type: 'chat' }); trackAll({ type: 'text' }); renderHud(); }
    return;
  }
  if (b.dataset.app) { if (b.dataset.app === 'chats') { resetChat(); making = false; findText = ''; } if (b.dataset.app === 'whatsapp') { roomFrom = ''; if (groupTab.startsWith('g:')) groupTab = 'all'; } if (b.dataset.app === 'players') talkTo = null; phoneApp = b.dataset.app; if (phoneApp === 'players') { phoneApp = 'chats'; chatSide = 'real'; } renderPhone(); }
  else if (b.dataset.newsDismiss) { state.newsSeen = NEWS_VERSION; renderPhone(); }
  else if (b.dataset.wrapped) showWrapped(wrapped(state, Number(b.dataset.wrapped)), state.name);
  else if (b.dataset.roomTab) { roomCategory = b.dataset.roomTab; renderPhone(); }
  else if (b.dataset.roomTurn) {
    roomAngle = clamp(roomAngle + Number(b.dataset.roomTurn) * Math.PI / 8, 0.12, Math.PI / 2 - 0.12);
    drawRoomPreview($('room-preview'), guestOf(state) ? sharedRoom(state) : ensureRoom(state), roomAngle);
  }
  else if (b.dataset.roomFurniture || b.dataset.roomStore || b.dataset.roomWall || b.dataset.roomLayout) {
    const op = b.dataset.roomFurniture ? 'furniture' : b.dataset.roomStore ? 'store' : b.dataset.roomWall ? 'wall' : 'layout';
    const id = b.dataset['room' + op[0].toUpperCase() + op.slice(1)];
    const res = decorateRoom(state, op, id, atOwnHome() && !guestOf(state));
    if (!res.ok) return toast(res.msg, 'bad');
    rewardDream();
    if (res.cost) { logTx(`Room: ${res.label || furnitureById(id).name}`, -res.cost); trackAll({ type: 'buy', id }); }
    renderHud(); renderPhone(); renderPanel(true); save();
    if (res.changed) { tidy(ensureRoom(state), homeOpts(state, isOffCampus(state) ? household(state, homes.view) : null)); toast(res.msg, 'good'); interior?.setRoom?.(ensureRoom(state)); homes.sync(true); }
  }
  else if (b.dataset.bagSwap) swapBag();
  else if (b.dataset.outfit || b.dataset.hair || b.dataset.skin || b.dataset.body || b.dataset.height) {
    const category = ['outfit', 'hair', 'skin', 'body', 'height'].find((k) => b.dataset[k]);
    const id = b.dataset[category], noBag = state.appearance.bag === 'none', res = changeAppearance(state, category, id);
    if (!res.ok) return toast(res.msg, 'bad');
    if (category === 'outfit' && noBag) changeAppearance(state, 'bag', 'none'); // a set never puts a bag back on you
    if (res.cost) logTx(`Outfit: ${outfitById(id).name}`, -res.cost);
    applyCharacterAppearance(player, state.appearance);
    renderHud(); renderPhone(); renderPanel(true); save();
    if (res.changed) toast(res.msg, 'good');
  }
  else if (b.dataset.turn) { avatarRotation += Number(b.dataset.turn) * Math.PI / 4; drawFitting(); }
  else if (b.dataset.wtab) { wardrobeTab = b.dataset.wtab; renderPhone(); toClothes(); }
  else if (b.dataset.shopSlot) { shop.slot = b.dataset.shopSlot; renderPhone(); toClothes(); }
  else if (b.dataset.shopStyle) { shop.style = b.dataset.shopStyle; renderPhone(); toClothes(); }
  else if (b.dataset.shopOthers) { shop.others = !shop.others; renderPhone(); }
  else if (b.dataset.shopUntry) { shop.trial = null; renderPhone(); }
  else if (b.dataset.shopTry) { tryOn(state, b.dataset.shopTry, b.dataset.value); renderPhone(); }
  else if (b.dataset.shopBuy) {
    const slot = b.dataset.shopBuy, colour = shop.trial?.colour, res = changeAppearance(state, slot, b.dataset.value);
    if (!res.ok) return toast(res.msg, 'bad');
    if (colour) changeAppearance(state, colourKey(state.appearance, slot), colour);
    shop.trial = null;
    if (res.cost) { logTx(`Clothes: ${res.item.name}`, -res.cost); audio.sfx.spend(); }
    applyCharacterAppearance(player, state.appearance);
    renderHud(); renderPhone(); save(); toast(res.msg, 'good');
  }
  else if (b.dataset.itemColor && shop.trial && wardrobeTab === 'shop' && phoneApp === 'wardrobe') { shop.trial.colour = b.dataset.value; renderPhone(); }
  else if (b.dataset.item || b.dataset.itemColor) {
    const res = changeAppearance(state, b.dataset.item || b.dataset.itemColor, b.dataset.value);
    if (!res.ok) return toast(res.msg, 'bad');
    if (res.cost) { logTx(`Wardrobe: ${res.item.name}`, -res.cost); audio.sfx.spend(); }
    applyCharacterAppearance(player, state.appearance);
    renderHud(); renderPhone(); save();
    if (res.cost) toast(res.msg, 'good');
  }
  else if (b.dataset.feature || b.dataset.styleRandom || b.dataset.styleReset || b.dataset.portrait) {
    // Face & Hair: one feature, a random look, or back to the defaults. All free.
    const pick = (list) => list[Math.floor(Math.random() * list.length)].id;
    const changes = b.dataset.portrait ? Object.entries(FACES[b.dataset.portrait]) : b.dataset.feature ? [[b.dataset.feature, b.dataset.value]]
      : b.dataset.styleRandom ? [['hair', pick(HAIRSTYLES)], ...faceOptions.map((f) => [f.key, (f.key === 'beard' && state.gender === 'female') || Math.random() < 0.6 && /^(glasses|hat|beard|earrings)$/.test(f.key) ? 'none' : pick(f.key === 'hat' && state.gender !== 'female' ? f.options.filter((o) => !isVeil(o.id) && o.id !== 'gele') : f.options)])]
      : [['hair', 'short'], ...faceOptions.map((f) => [f.key, f.def])];
    for (const [k, v] of changes) changeAppearance(state, k, v);
    applyCharacterAppearance(player, state.appearance);
    renderHud(); renderPhone(); save();
  }
  else if (b.dataset.rideMode) { rideMode = b.dataset.rideMode; renderPhone(); }
  else if (b.dataset.ride) rideKeke(b.dataset.ride, b.dataset.mode || 'keke');
  else if (b.dataset.life) {
    const r = lifeClick(b, state);
    if (!r) return;
    if (r.scorecard) return showScorecard();
    if (r.slip) return showResultSlip();
    if (r.photo) { closePhone(); setTimeout(() => screenTools.photo(), 350); return; }
    if (r.sound) { audio.setMuted(!audio.isMuted()); renderSoundBtn(); renderPhone(); return; }
    if (r.guide) { const L = world.locations.find((x) => x.actions === r.guide && (r.guide !== 'faculty' || x.id === state.faculty)) || world.locations.find((x) => x.actions === r.guide); if (L) { closePhone(); walkTo(L.doorPoint, L); } return; }
    if (r.kind === 'good' && b.dataset.life.startsWith('text:')) trackAll({ type: 'text' });
    if (r.cost) { logTx(r.label || 'Payment', -r.cost); audio.sfx.spend(); }
    if (r.gain) { logTx(r.label || 'Sale', r.gain); audio.sfx.coin(); }
    rewardDream();
    renderHud(); renderPhone(); renderPanel(true); save();
    if (r.msg) toast(r.msg, r.kind === 'quiet' ? undefined : r.kind);
  }
  else if (b.dataset.chow) { closePhone(); doAction(chowAction(+b.dataset.chow)); }
  else if (b.dataset.gig) { closePhone(); doAction(GIGS.find((g) => g.id === b.dataset.gig)); }
  else if (b.dataset.bank) bank(b.dataset.bank);
  else if (b.dataset.guide || b.dataset.walk) { const L = locById(b.dataset.guide || b.dataset.walk); if (L) chooseTrip(L); }
  else if (b.dataset.story) {
    if (b.dataset.story === 'quit') { state.story = null; toast('Story abandoned.', 'warn'); }
    else { const S = storyById(b.dataset.story); state.story = { id: S.id, step: 0 }; toast(`Story started: ${S.title}. ${S.steps[0].hint}`, 'good'); }
    renderPhone(); $('phone-screen').scrollTop = 0; renderPanel(true); save();
  }
  else if (b.dataset.tab) { mapTab = b.dataset.tab; renderPhone(); }
  else if (b.dataset.geoView) {
    geoView = b.dataset.geoView;
    const defaultPlace = {region:'main',main:'main',giri:'giri',iddo:'iddo',gwagwalada:'mini'};
    geoPlace = defaultPlace[geoView]; renderPhone();
  }
  else if (b.dataset.geoPlace) { geoPlace = b.dataset.geoPlace; renderPhone(); }
});
function bank(k) {
  const [op, v] = k.split(':');
  if (op === 'dep') {
    const amt = Math.min(+v, state.money);
    if (amt <= 0) return toast('No money to save.', 'bad');
    state.money -= amt; state.savings += amt; logTx('Moved to savings', -amt);
  } else if (op === 'wd') {
    const amt = v === 'all' ? state.savings : Math.min(+v, state.savings);
    if (amt <= 0) return toast('Your savings are empty.', 'bad');
    state.savings -= amt; state.money += amt; logTx('From savings', amt);
  } else if (op === 'ask') {
    if (state.lastAsk && state.day - state.lastAsk < 3) return toast('You just asked. Wait a few days before begging again.', 'warn');
    state.lastAsk = state.day;
    if (Math.random() < 0.55) {
      const amt = 1000 * (2 + Math.floor(Math.random() * 4));
      state.money += amt; logTx('Money from home', amt);
      notify(`Mum sent ${fmtMoney(amt)}. "Spend it wisely o!"`, 'good');
    } else notify('Dad replied: "Did you not just collect allowance? Manage."', 'warn');
  }
  rewardDream();
  renderHud(); renderPhone(); save();
}
$('phone-close').onclick = closePhone;
$('phone-btn').onclick = togglePhone;

// ---------- Real players ----------
const crowd = createCrowd(scene,1,isTouch ? 8 : 16), greeted = new Set();
let greetedAt = '';
const herePlace = () => interior?.presence?.().place || (state.venue ? 'in:' + state.venue : state.away ? 'away:' + state.away : panelOpen && panelLoc ? 'in:' + panelLoc.id : 'campus');
const live = createLive({ url: CAMPUS_URL, token: accountToken, changed: paintOnline,
  heard: hearPlayer, blocked: () => state?.blocked || [], takesYabs: () => !state?.noYabs,
  self: () => {
    if (!state || document.hidden) return null;
    const at=interior?.presence?.() || {x:player.position.x,z:player.position.z,r:player.rotation.y,ride:riding?.onboard ? riding.car ? rideCode(riding.car) : 1 : 0,place:herePlace()};
    return {...at,hidden:!!(state.unseen || at.hidden),look:state.appearance};
  } });
// ---------- Phone notifications ----------
// ---------- The money shop ----------
const moneyShop = createShop({ call: (p) => accountCall('campus_shop_v1', p), send: (m) => live.shop(m),
  leave: (to) => { save(); Promise.race([Promise.resolve(cloud.push()).catch(() => {}), new Promise((r) => setTimeout(r, 2500))]).then(() => location.assign(to)); },
  changed: () => { if (phoneApp === 'shop' || phoneApp === 'wallet') { const y = $('phone-screen').scrollTop; renderPhone(); $('phone-screen').scrollTop = y; } } });
{ const u = new URL(location.href), ref = u.searchParams.get('paid'); if (ref !== null) { moneyShop.returned(ref); for (const k of ['paid', 'trxref', 'reference']) u.searchParams.delete(k); history.replaceState(null, '', u); } }
setInterval(() => { if (state && moneyShop.coming && live.joined) moneyShop.check(); }, 5000);
function hearShop(m) {
  const r = moneyShop.hear(m);
  if (r === 'paid') { moneyShop.load(true); toast('✅ Payment received. Thank you!', 'good'); giftOpen = false; lookForGifts(); }
  if (r === 'slow') toast('Your payment has not reached us yet. If you paid, the money will come by itself.', 'info');
}
const phoneAlerts = createPhoneAlerts({ call: (p) => accountCall('campus_push_v1', p), key: () => (accountRequired() && signedIn() && live.name ? live.push : ''), who: accountId,
  changed: () => { if (phoneApp === 'phonealerts') { const y = $('phone-screen').scrollTop; renderPhone(); $('phone-screen').scrollTop = y; } } });
const opened = Date.now(); let noteGo = '', askAlerts = false;
{ // Opened from a notification: go to what it was about once the game is running.
  const url = new URL(location.href), go = url.searchParams.get('go');
  if (go !== null) { if (GO.test(go)) noteGo = go; url.searchParams.delete('go'); history.replaceState(null, '', url); }
}
window.navigator.serviceWorker?.addEventListener('message', (e) => { if (GO.test(e.data?.go || '')) { noteGo = e.data.go; goThere(); } });
function goThere() {
  if (!noteGo || !state || busy || panelOpen && document.querySelector('dialog[open]')) return;
  const [app, name] = noteGo.split(':'); noteGo = '';
  if (name) openThread(name); else { if (app === 'chats') { resetChat(); chatSide = 'real'; } openPhone(app); }
}
setInterval(() => {
  if (!state || document.hidden) return;
  goThere(); phoneAlerts.match();
  if (!askAlerts && live.joined && state.coachDone) askAlerts = mayAsk(localStorage, phoneAlerts.state, (Date.now() - opened) / 60000);
}, 2500);
document.addEventListener('visibilitychange', () => live.away(document.hidden));
// ---------- Ludo with real players ----------
const ludo = createLudo({ root: $('phone-screen'), live, esc, signedIn: () => accountRequired() && signedIn() && live.why !== 'username', showing: () => phoneApp === 'ludo' && phoneOn(), open: () => { if (phoneApp !== 'ludo') openPhone('ludo'); },
  people: () => knownPlayers().sort((a, b) => Number(!!statusOf(b)?.on) - Number(!!statusOf(a)?.on)), online: (n) => !!statusOf(n)?.on,
  toast: (msg, kind, go) => (go ? toastTo('ludo', msg, kind) : toast(msg, kind)),
  sfx: { roll: () => audio.sfx.step(), step: () => audio.sfx.click(), hit: () => audio.sfx.bad(), home: () => audio.sfx.coin(), turn: () => audio.sfx.waPop(), join: () => audio.sfx.waPop(), ask: () => audio.sfx.waPop() },
  won: (yes, others) => {
    const W = state.gameStats ??= { won: 0, lost: 0 }; W[yes ? 'won' : 'lost']++; state.fun = Math.min(100, state.fun + (yes ? 14 : 8)); state.social = Math.min(100, state.social + 8);
    audio.sfx[yes ? 'coin' : 'done'](); if (yes) toast(others.length ? `🏆 You beat ${others.map((n) => '@' + n).join(' and ')} at Ludo!` : '🏆 Everyone else left, so you win the Ludo game.', 'good'); rewardDream(); renderHud(); save(); trackAll({ type: 'game', won: yes });
  },
  invited: (from, yes, no) => {
    if (phoneApp || document.getElementById('npc-dialog')) return toastTo('ludo', `🎲 @${from} wants to play Ludo with you. Tap to answer.`, 'good');
    showDialog({ title: '@' + from, sub: 'A real player', accent: '#1d4ed8', line: '🎲 Come and play Ludo with me!', closeLabel: 'Later', closeSmall: 'Answer from Hostel Games', options: [{ label: 'Join the table', small: 'Free to play, no money', run: () => { setTimeout(yes); return {}; } }, { label: 'Not now', small: 'Tell them you are busy', run: () => { no(); return {}; } }] });
  },
  ask: (line) => new Promise((done) => showDialog({ title: 'Leave the game?', sub: 'Ludo', accent: '#b45309', line, closeLabel: 'Keep playing', closeSmall: 'Stay at the table', options: [{ label: 'Leave', small: 'You lose this game', run: () => { done(true); return {}; } }] })) });
// ---------- Roommates: real players in one house ----------
const homes = createHome({ call: (params) => accountCall('campus_home_v1', params), changed: homeChanged,
  self: () => (state && accountRequired() && signedIn() && inbox.name && !cloud.frozen ? { id: accountId(), home: myHome(state) } : null) });
const knownPlayers = () => [...new Set([...[...live.peers.values()].map((p) => p.name), ...inbox.people().map((p) => p.name)])].filter((n) => !isBlocked(n));
function homeChanged(view, old) {
  const was = state.residence, r = applyHome(state, view), atHome = state.away && [was, state.residence].includes(state.away) && panelOpen && !state.inspect;
  const people = (v) => JSON.stringify([v?.home?.id, (v?.mates || []).map((m) => [m.name, m.slot]), v?.home?.mine ? 0 : v?.home?.room]);
  if (r) {
    toast(r.moved === 'in' ? `🏠 You moved in with @${r.host}. Tap Home to go there.` : r.moved === 'with' ? `🏠 @${r.host} moved house, and you moved too.` : `🏠 You no longer live with @${r.host}. You are back in your own place.`, r.moved === 'out' ? 'warn' : 'good', 'house');
    save(); cloud.push(); renderHud();
  } else if (old) for (const m of view.mates) if (!old.mates.some((x) => x.name === m.name)) toast(`🏠 @${m.name} moved in with you!`, 'good', 'house');
  for (const a of view.asks) if (!old?.asks.some((x) => x.name === a.name)) toastTo('house', `🏠 @${a.name} ${a.kind === 'invited' ? 'wants you to move in' : 'wants to live with you'}. Tap to answer.`, 'good');
  // Beds and people changed while you are standing in the house: draw it again.
  if (atHome && !busy && !decorBar && !taskActive() && (r || (old && people(old) !== people(view)))) openArea(state.away, state.away === state.residence ? homeView ? 'home' : 'gate' : null);
  if (phoneApp === 'house' && !$('phone-screen').contains(document.activeElement?.closest?.('input'))) { const y = $('phone-screen').scrollTop; renderPhone(); $('phone-screen').scrollTop = y; }
}
// An invitation waiting for an answer comes first in the app.
const houseApps = (housing, real) => (homes.view?.asks.length ? real + housing : housing + real);
function toastTo(app, msg, kind) { toast(msg, kind, app); const el = $('toasts').lastElementChild; el.style.cursor = 'pointer'; el.addEventListener('click', (e) => { if (!e.target.closest('button')) { el.remove(); openPhone(app); } }); }
$('phone-screen').addEventListener('submit', (e) => {
  const f = e.target.closest('[data-home-form],[data-love-form]'); if (!f) return;
  e.preventDefault();
  const name = f.querySelector('input').value.trim().replace(/^@/, '').toLowerCase();
  if (!/^[a-z][a-z0-9_]{2,19}$/.test(name)) return toast('Usernames have 3 to 20 letters, numbers or underscores.', 'warn');
  if (name === inbox.name) return toast('That is you.', 'warn');
  document.activeElement?.blur(); f.dataset.homeForm ? sendHome(f.dataset.homeForm, name) : sendLove('ask', name);
});
async function homeAct(op, name) {
  if (op === 'leave' || op === 'remove') return showDialog({ title: op === 'leave' ? 'Move out?' : `Ask @${name} to leave?`, sub: 'Roommates', accent: '#0f766e', line: op === 'leave' ? 'You will go back to your own place.' : 'They will go back to their own place. You can invite them again later.', closeLabel: 'Cancel', closeSmall: 'Change nothing',
    options: [{ label: op === 'leave' ? 'Move out' : 'Yes, ask them to leave', small: 'It happens now', run: () => { sendHome(op, name); return {}; } }] });
  return sendHome(op, name);
}
async function sendHome(op, name) {
  if (homes.off) return toast('Roommates are not open yet. Try again later.', 'warn');
  const r = await homes.act(op, name);
  if (r.why) return toast(WHY_HOME[r.why] || WHY_HOME.lost, 'warn');
  if ((op === 'invite' || op === 'ask') && homes.view?.sent.some((x) => x.name === name)) toast(op === 'invite' ? `Invitation sent to @${name}.` : `You asked to move in with @${name}.`, 'good');
}
function roommateCard(name) {
  if (!homes.view || homes.off) return null;
  if (homes.view.mates.some((m) => m.name === name)) return { label: '🏠 Your roommate', small: 'Open Housing', run: () => { setTimeout(() => openPhone('house')); return {}; } };
  if (guestOf(state)) return null;
  const mine = isOffCampus(state);
  return { label: mine ? '🏠 Ask them to move in with you' : '🏠 Ask to move in with them', small: mine ? 'They get their own bed in your house' : 'If they have a house off campus', run: () => { sendHome(mine ? 'invite' : 'ask', name); return {}; } };
}
setInterval(() => { if (state && !document.hidden) { homes.sync(); love.sync(); talk.sync(); } }, 5000);
// ---------- Dating: real players, 18 and older ----------
const love = createLove({ call: (params) => accountCall('campus_love_v1', params), changed: loveChanged,
  self: () => (state && accountRequired() && signedIn() && inbox.name && !cloud.frozen ? { id: accountId(), seen: state.loveSeen || null } : null) });
function loveChanged(view, old) {
  const news = applyLove(state, view);
  for (const n of news) { if (n.pay?.cost) logTx(n.pay.label, -n.pay.cost, 'fun'); toastTo('love', n.msg, n.kind); }
  for (const n of view.asks) if (!old?.asks.includes(n)) toastTo('love', `💌 @${n} wants to date you. Tap to answer.`, 'good');
  if (view.with?.date && !view.with.date.mine && view.with.date.spot !== old?.with?.date?.spot) toastTo('love', `💌 @${view.with.name} wants to take you out. Tap to answer.`, 'good');
  if (news.length) { save(); cloud.push(); renderHud(); }
  if (phoneApp === 'love' && !$('phone-screen').contains(document.activeElement?.closest?.('input'))) { const y = $('phone-screen').scrollTop; renderPhone(); $('phone-screen').scrollTop = y; }
}
// ---------- Group chat and Campus Gist: what real players say to everyone ----------
const canTalk = () => accountRequired() && signedIn() && !!inbox.name;
const talk = createTalk({ call: (params) => accountCall('campus_talk_v1', params), changed: talkChanged,
  self: () => (state && canTalk() && !cloud.frozen ? { id: accountId(), dept: state.deptCode, state } : null) });
const drafts = {};
let groupTab = 'all', chatSide = 'real', roomFrom = '', crewOpen = null, making = false, findText = '', findTimer = 0, found = null, talkMenu = null, shownRoom = '', posting = false, talkAt = 0;
const groupNow = () => (talk.off || !accountRequired() ? 'rep' : groupTab);
const realWaiting = () => { const u = talk.unread(); return inbox.unread + u.dept + u.gist + u.groups + u.asks; };
const chatsWaiting = () => (state.chatUnread || 0) + unreadChats(state) + realWaiting();
const crewName = (tab) => talk.groups.find((g) => 'g:' + g.id === tab)?.name || crewOpen?.name || 'Group', crewId = () => Number(groupTab.slice(2));
// Chats: real people on one side, the game's own characters on the other.
const realList = () => (findText.length > 1 ? foundList(esc, findText, found) : peopleList({ esc, talk, dept: state.deptCode, deptName: state.dept, people: inbox.people().filter((p) => !isBlocked(p.name)), near: [...live.peers.values()].map((p) => p.name).filter((n) => !isBlocked(n)), on: (n) => statusOf(n)?.on }));
function chatsHtml(head) {
  const u = talk.unread(), top = accountRequired() ? sides(chatSide, inbox.unread + u.all + u.dept + u.groups + u.asks, unreadChats(state) + (state.chatUnread || 0)) : '';
  if (chatSide === 'game' || !accountRequired()) return chatsApp(state, head, top + `<button class="ph-row ph-btn" data-app="whatsapp" data-rep><span>📋 Course rep’s messages<small>Tests, venues, dues and your checklist</small></span>${state.chatUnread ? `<em class="ph-count">${Math.min(99, state.chatUnread)}</em>` : '<b>›</b>'}</button>`);
  if (!canTalk()) return head('Chats') + top + signInCard('Chat with real students');
  if (making) return head('New group') + makeForm(esc, drafts.make || '');
  return head('Chats') + top + searchBar(esc, findText) + `<div data-chat-list>${realList()}</div><p class="ph-sub">${esc(liveLine())}. Keep phone numbers, addresses and passwords to yourself.</p>`;
}
// Only the list is redrawn, so a search being typed is never lost.
function paintChats() { if (phoneApp !== 'chats' || chatSide !== 'real' || making || !state) return; const list = $('phone-screen').querySelector('[data-chat-list]'); if (list) { const now = realList(); if (list.innerHTML !== now) list.innerHTML = now; } }
$('phone-screen').addEventListener('input', (e) => {
  if (!e.target.matches('[data-chat-find]')) { if (e.target.id === 'crew-name') drafts.make = e.target.value; return; }
  const q = findText = e.target.value.trim().replace(/^@/, '').toLowerCase(); found = null; clearTimeout(findTimer); paintChats();
  if (q.length > 1) findTimer = setTimeout(async () => { const r = await talk.find(q); if (q === findText) { found = r; paintChats(); } }, 350);
});
$('phone-screen').addEventListener('submit', async (e) => {
  const f = e.target.closest('[data-crew-form]'); if (!f) return;
  e.preventDefault(); const field = f.querySelector('input'), text = field.value.trim(), kind = f.dataset.crewForm, note = (t) => { const n = $('phone-screen').querySelector('[data-talk-note]'); if (n) n.textContent = t; };
  if (!text || posting) return;
  if (kind === 'ask') return inviteTo(text);
  posting = true; let r; try { r = await talk.crew(kind, kind === 'make' ? { name: text } : { name: text, group: crewId() }); } finally { posting = false; }
  if (r.why) return kind === 'make' ? note(whyText(r)) : toast(whyText(r), 'warn');
  if (kind === 'rename') { crewOpen = r; toast('Group name changed.', 'good'); return renderPhone(); }
  making = false; drafts.make = ''; openRoom('g:' + r.id); openCrew();
});
function openRoom(tab) { groupTab = tab; roomFrom = 'chats'; crewOpen = null; talkMenu = null; shownRoom = ''; findText = ''; if (phoneApp) { phoneApp = 'whatsapp'; renderPhone(); $('phone-screen').scrollTop = 0; } else openPhone('whatsapp'); askTalk(); }
async function openCrew() { const id = crewId(); crewOpen = { name: crewName(groupTab) }; renderPhone(); const r = await talk.crew('members', { group: id }); if (crewId() !== id || !crewOpen) return; if (r.why) { crewOpen = null; toast(whyText(r), 'warn'); } else crewOpen = r; if (phoneApp === 'whatsapp') renderPhone(); }
async function inviteTo(name) {
  name = name.replace(/^@/, '').toLowerCase(); if (!/^[a-z][a-z0-9_]{2,19}$/.test(name)) return toast('Usernames have 3 to 20 letters, numbers or underscores.', 'warn');
  const r = await talk.crew('ask', { group: crewId(), username: name }); if (r.why) return toast(whyText(r), 'warn');
  crewOpen = r; toast(`Invitation sent to @${name}.`, 'good'); if (phoneApp === 'whatsapp') renderPhone();
}
const atBottom = (el) => el.scrollHeight - el.scrollTop - el.clientHeight < 90;
function talkChanged(what, more) {
  if (what === 'news') {
    const g = talk.unread().gist, d = talk.unread().dept;
    if (phoneOn() && g > (more?.gist?.n || 0) && phoneApp !== 'gist') toastTo('gist', g > 1 ? `💬 ${g} new comments on your gists. Tap to read.` : '💬 Someone commented on your gist. Tap to read.', '');
    if (phoneOn() && d && !more?.dept && !(phoneApp === 'whatsapp' && groupTab === 'dept')) toastTo('whatsapp', `💬 New messages from real students in ${state.deptCode}. Tap to read.`, '');
    const asks = talk.asks.filter((a) => !(more?.asks || []).some((x) => x.id === a.id)); if (more && phoneOn()) for (const a of asks.slice(0, 2)) toastTo('chats', `👥 @${a.who} invited you to the group “${a.name}”. Tap to answer.`, 'good');
    if (more && phoneOn() && phoneApp !== 'chats') for (const x of talk.groups) if (x.n && !(more.groups || []).find((o) => o.id === x.id)?.n && !(phoneApp === 'whatsapp' && groupTab === 'g:' + x.id)) toastTo('chats', `💬 New messages in “${x.name}”. Tap to read.`, '');
    if (phoneApp === 'home') renderPhone(); else paintChats();
    return renderHud();
  }
  if (what === 'failed' && more && more === groupTab) { groupTab = 'all'; crewOpen = null; toast('You are not in that group any more.', 'warn'); talk.sync(true); if (phoneApp === 'whatsapp') { phoneApp = 'chats'; return renderPhone(); } return; }
  if (phoneOn() && !(phoneApp === 'whatsapp' && crewOpen)) paintTalk(what === 'room');
}
// Redraws only the messages, so nothing you are typing is lost.
function paintTalk(isNew = false) {
  const scr = $('phone-screen'), log = scr.querySelector('.ct-log');
  if (phoneApp === 'whatsapp' && groupNow() !== 'rep') {
    if (!log) return renderPhone();
    const low = atBottom(scr) || shownRoom !== groupNow() || log.querySelector('[role="status"]');
    log.innerHTML = linesView(esc, talk.lines(roomOf(groupTab, state.deptCode)), talkMenu, emptyRoom(groupTab));
    if (low && !talkMenu) scr.scrollTop = scr.scrollHeight;
  } else if (phoneApp === 'gist' && talk.thread) {
    if (!log) return renderPhone();
    if (talk.thread.gone) return renderPhone();
    const box = scr.querySelector('[data-talk-post]'), y = scr.scrollTop, holder = document.createElement('div');
    holder.innerHTML = threadScreen({ esc, face: letter, talk, menu: talkMenu, saved: new Set(state.gistSaved || []), draft: '' });
    box.innerHTML = holder.querySelector('[data-talk-post]').innerHTML; log.innerHTML = commentsView(esc, talk.thread, talkMenu); scr.scrollTop = y;
  } else if (phoneApp === 'gist' && gistShowing() !== 'write') {
    const feed = scr.querySelector('[data-talk-feed]'), y = scr.scrollTop;
    if (feed && gistShowing() === 'foryou') feed.innerHTML = feedView(esc, letter, talk.feed, { menu: talkMenu, saved: new Set(state.gistSaved || []) }); else renderPhone();
    scr.scrollTop = y;
  }
}
function askTalk() {
  if (!state || document.hidden || !phoneOn() || !canTalk() || talk.off) return;
  talkAt = Date.now();
  if (phoneApp === 'chats') { if (chatSide === 'real') talk.sync(true); }
  else if (phoneApp === 'whatsapp' && groupNow() !== 'rep') talk.room(roomOf(groupTab, state.deptCode));
  else if (phoneApp === 'gist') talk.thread ? talk.loadThread() : talk.loadFeed();
}
let talkPage = '';
setInterval(() => {
  const page = phoneApp === 'chats' ? 'c' : phoneApp === 'whatsapp' ? 'w' + groupTab : phoneApp === 'gist' ? 'g' + (talk.thread?.id || '') : '';
  if (page !== talkPage) { if (!page) { talkMenu = null; talk.open(0); } talkPage = page; if (page) return askTalk(); }
  if (page && Date.now() - talkAt > (page[0] === 'w' ? 4000 : 12000)) askTalk();
}, 700);
// The choices under the last message must not hide behind the box you type in.
const showTools = () => $('phone-screen').querySelector('.ct-tools')?.scrollIntoView({ block: 'nearest' });
async function talkClick(what) {
  const [op, a, b] = what.split(':'), id = Number(a);
  if (op === 'side') { chatSide = a; making = false; findText = ''; resetChat(); renderPhone(); $('phone-screen').scrollTop = 0; return askTalk(); }
  if (op === 'chats') { making = false; crewOpen = null; phoneApp = 'chats'; chatSide = 'real'; renderPhone(); return askTalk(); }
  if (op === 'make') { making = true; renderPhone(); return $('crew-name')?.focus(); }
  if (op === 'room') return openRoom(a.replace('g-', 'g:'));
  if (op === 'inside') { if (id) return openCrew(); crewOpen = null; shownRoom = ''; renderPhone(); return askTalk(); }
  if (op === 'join' || op === 'refuse') { const r = await talk.crew(op, { group: id }); if (r.why) { toast(whyText(r), 'warn'); return talk.sync(true); } return op === 'join' ? openRoom('g:' + r.id) : paintChats(); }
  if (op === 'ask') return inviteTo(a);
  if (op === 'remove' || op === 'leave') {
    const out = op === 'leave';
    return showDialog({ title: out ? 'Leave this group?' : `Remove @${a}?`, sub: crewName(groupTab), accent: '#672459', line: out ? 'You will not see its messages any more. Someone in the group can invite you again after a week.' : 'They will not see its messages any more.', closeLabel: 'Cancel', closeSmall: 'Change nothing',
      options: [{ label: out ? 'Leave the group' : 'Yes, remove them', small: 'It happens now', run: () => { talk.crew(op, { group: crewId(), username: a }).then((r) => { if (r.why) return toast(whyText(r), 'warn'); if (out) { groupTab = 'all'; crewOpen = null; chatSide = 'real'; openPhone('chats'); toast('You left the group.', 'good'); } else { crewOpen = r; openPhone('whatsapp'); } }); return {}; } }] });
  }
  if (op === 'tab') { groupTab = a; talkMenu = null; talk.open(0); renderPhone(); return askTalk(); }
  if (op === 'menu') { talkMenu = id && talkMenu?.id !== id ? { id } : null; paintTalk(); return showTools(); }
  if (op === 'why') { talkMenu = { id, report: true }; paintTalk(); return showTools(); }
  if (op === 'starter') { const t = $('gx-text'); t.value = drafts.gist = COMPOSE[id]; return t.focus(); }
  if (op === 'open') { talkMenu = null; talk.open(id); renderPhone(); $('phone-screen').scrollTop = 0; return; }
  if (op === 'like' || op === 'unlike') { const r = talk.like(id, op === 'like'); paintTalk(); if ((await r).why) { toast(whyText(await r), 'warn'); askTalk(); } return; }
  if (op === 'block') { setBlocked(a, true); toast(`@${a} is blocked. You will not see each other’s messages.`, 'good'); return paintTalk(); }
  if (op === 'delete' || op === 'report') {
    const r = await talk.act(op, id, op === 'report' ? { reason: b } : {}); talkMenu = null;
    toast(r.why ? whyText(r) : op === 'delete' ? 'Deleted.' : 'Thank you. The game’s owner will look at it.', r.why ? 'warn' : 'good');
    if (op === 'delete' && !r.why && talk.thread?.id === id) { talk.open(0); return renderPhone(); }
    return paintTalk();
  }
}
$('phone-screen').addEventListener('input', (e) => { const f = e.target.closest('[data-talk-form]'); if (!f) return; drafts[f.dataset.talkForm] = e.target.value; const n = $('phone-screen').querySelector('[data-talk-note]'); if (n?.textContent) n.textContent = ''; });
$('phone-screen').addEventListener('submit', async (e) => {
  const f = e.target.closest('[data-talk-form]'); if (!f) return;
  e.preventDefault(); if (posting) return;
  const key = f.dataset.talkForm, field = f.querySelector('input,textarea'), text = field.value.trim(), note = (t) => { const n = $('phone-screen').querySelector('[data-talk-note]'); if (n) n.textContent = t; };
  if (!text) return;
  // The same words keep the same ticket until they arrive, so trying again never posts twice.
  const re = answering(), same = `${key}${re?.id || ''}${text}`;
  if (drafts.sent?.key !== same) drafts.sent = { key: same, ticket: crypto.randomUUID() };
  const room = key === 'gist' || key === 'comment' ? 'gist' : roomOf(key, state.deptCode), go = f.querySelector('button:not([type="button"])');
  posting = true; go.disabled = true; note('');
  let r; try { r = await talk.post(room, text, drafts.sent.ticket, key === 'comment' ? talk.thread?.id : null, re?.id || null); } finally { posting = false; go.disabled = false; }
  if (r.why) return note(whyText(r));
  drafts.sent = null; drafts[key] = ''; field.value = ''; talkMenu = null; if (answering()?.id === re?.id) setAnswer(null);
  if (key === 'gist') { const first = gistPosted(state); save(); renderHud(); toast(`Posted. Everybody can see it.${first ? ' +1 Clout' : ''}`, 'good'); if (phoneApp === 'gist') { renderPhone(); $('phone-screen').scrollTop = 0; } }
  else if ($('phone-screen').contains(field)) field.focus();
  audio.sfx.waPop?.(); state.social = clamp((state.social ?? 60) + 1, 0, 100);
  await new Promise((d) => setTimeout(d, 60)); askTalk();
  if (key === 'comment') setTimeout(() => { const s = $('phone-screen'); if (phoneApp === 'gist' && talk.thread) s.scrollTop = s.scrollHeight; }, 900);
});
const lovePay = (p) => { if (p.cost) logTx(p.label, -p.cost, 'fun'); audio.sfx.spend(); renderHud(); save(); cloud.push(); };
async function loveAct(op, x) {
  const sure = { end: ['End the relationship?', 'They will be told.', 'End it'], close: ['Switch dating off?', love.view?.with ? 'This also ends your relationship.' : 'Nobody will be able to ask you out.', 'Switch it off'] }[op];
  if (sure) return showDialog({ title: sure[0], sub: 'Dating', accent: '#e11d48', line: sure[1], closeLabel: 'Cancel', closeSmall: 'Change nothing', options: [{ label: sure[2], small: 'It happens now', run: () => { sendLove(op); return {}; } }] });
  return sendLove(op, x);
}
let loving = false;
async function sendLove(op, x) {
  if (love.off) return toast('Dating is not open yet. Try again later.', 'warn');
  if (loving) return;
  if ((op === 'ask' || op === 'accept') && state.partner) return toast(`You are dating ${state.partner}. End that first, in Friends.`, 'warn');
  const price = op === 'gift' ? LOVE_GIFTS.find((g) => g[0] === x)[3] : op === 'date' ? half(x) : op === 'go' ? half(love.view.with.date.spot) : 0, spot = love.view?.with?.date?.spot, who = love.view?.with?.name;
  if (price > state.money) return toast(`You need ${fmtMoney(price)} for this.`, 'warn');
  loving = true;
  let r; try { r = await love.act(op, ['gift', 'date', 'open'].includes(op) ? { item: x } : x ? { username: x } : {}); } finally { loving = false; }
  if (r.why) return toast(WHY_LOVE[r.why] || WHY_LOVE.lost, 'warn');
  if (op === 'gift') { lovePay(payGift(state, x)); toast(`Your gift is on its way to @${who}.`, 'good'); }
  else if (op === 'go') { lovePay(wentOut(state, spot, who)); const g = LOVE_SPOTS.find((p) => p[0] === spot); toast(`${g[1]} You and @${who} went out: ${g[2]}.`, 'good'); }
  else if (op === 'date') toast(`You asked @${who} on a date.`, 'good');
  else if (op === 'accept') { toast(`❤️ You and @${x} are dating now!`, 'good'); }
  else if (op === 'ask' && r.with?.name === x) toast(`❤️ @${x} had asked you too. You are dating now!`, 'good');
  else if (op === 'ask') toast(`You asked @${x} out. Wait for their answer.`, 'good');
}
setHeart(() => love.view?.with?.name);
// Adds "dating @someone" under a player's name, for people who use dating themselves.
function showTaken(name) {
  if (love.off || love.view?.me !== 'open') return;
  love.act('look', { username: name }).then((r) => { const p = document.querySelector('#npc-dialog .gate-head p, #npc-dialog .bub-sub'); if (r.look?.with && p && document.getElementById('dlg-title')?.textContent === '@' + name) p.textContent += ` · ❤️ dating @${r.look.with}`; });
}
// Only adults who switched dating on see anything about it on another player's card.
function loveCard(name) {
  const v = love.view; if (love.off || v?.me !== 'open') return null;
  if (v.with?.name === name) return { label: '❤️ Dates and gifts', small: `You are dating @${name}`, run: () => { setTimeout(() => openPhone('love')); return {}; } };
  if (v.with) return null;
  if (v.asks.includes(name)) return { label: '💌 They want to date you', small: 'Open Dating to answer', run: () => { setTimeout(() => openPhone('love')); return {}; } };
  return { label: '❤️ Ask them out', small: 'Only if they have dating switched on', run: () => { sendLove('ask', name); return {}; } };
}
// ---------- Students whose players are away ----------
const away = createAway({ door: (id) => locById(id)?.doorPoint || null, clear: (a, b) => navigator.clear(a, b), route: (a, b) => navigator.route(a, b),
  road: ({ x, z }) => nearestRoad(x, z).dist < 4.5 });
const around = createAround({ call: (params, options) => accountCall('campus_around_v1', params, options), away, changed: paintStatus,
  self: () => {
    if (!state || !accountRequired() || !signedIn()) return null;
    const look = {}; for (const [k, v] of Object.entries(state.appearance || {})) if (typeof v === 'string') look[k] = v;
    return { id: accountId(), unseen: !!state.unseen, card: { home: state.residence, faculty: state.faculty, dept: state.deptCode, look } };
  },
  names: () => [...new Set([talkTo, ...(phoneApp === 'crown' ? richBoard?.top || [] : []).map((p) => p.username), ...inbox.people().map((p) => p.name), ...[...live.peers.values()].map((p) => p.name)])].filter((n) => /^[a-z][a-z0-9_]{2,19}$/.test(n || '')) });
const statusOf = (name) => ([...live.peers.values()].some((p) => p.name === name) ? { on: true, ago: 0 } : isBlocked(name) ? null : around.of(name));
const notAway = (name) => name === inbox.name || name === live.name || isBlocked(name) || [...live.peers.values()].some((p) => p.name === name);
const together = { place: '', peers: new Map() };
function gather(place, real) {
  together.place = place; together.peers.clear();
  if (real) for (const [id, p] of live.peers) together.peers.set(id, p);
  for (const p of away.peers.values()) together.peers.set(p.id, p);
  return together;
}
function crowdOutside() { if (state.away) away.clear(); else away.update(player.position, notAway); return gather('campus', live.place === 'campus'); }
function crowdInside(place, open, now) {
  if (place.startsWith('h:')) { away.atHome(homes.view?.mates || [], open, notAway, now); return gather(place, live.place === place); }
  const id = /^in:([a-z0-9-]+)(?::f0)?$/.exec(place)?.[1];
  if (id && open.length) away.inside(id, open, notAway, now); else away.clear();
  return gather(place, live.place === place);
}
function paintStatus() {
  const scr = $('phone-screen'), line = scr.querySelector('[data-status]');
  if (phoneApp === 'players' && talkTo && line) { const s = statusOf(talkTo); line.textContent = statusText(s); line.classList.toggle('on', !!s?.on); }
  else if (phoneApp === 'crown') { const y = scr.scrollTop; renderPhone(); scr.scrollTop = y; }
  else paintChats();
}
// Somebody who was beside you has gone: their student takes over shortly after.
let beside = new Set(), leftTimer = 0, leftAt = 0;
function noticeLeavers() {
  const now = new Set([...live.peers.values()].map((p) => p.name)), gone = [...beside].some((n) => !now.has(n));
  beside = now;
  if (!gone || leftTimer || Date.now() - leftAt < 60000) return;
  leftTimer = setTimeout(() => { leftTimer = 0; leftAt = Date.now(); around.sync('list'); }, 2500);
}
let asked = '';
setInterval(() => {
  if (!state || document.hidden) return;
  // Opening a chat or a list asks again at once, so what it says is fresh.
  if (phoneApp === 'house' && asked !== 'house') homes.sync(true);
  if (phoneApp === 'love' && asked !== 'love') love.sync(true);
  const page = phoneApp === 'house' || phoneApp === 'love' ? phoneApp : phoneApp === 'players' || phoneApp === 'chats' ? 'players:' + (phoneApp === 'players' && talkTo || '') : phoneApp === 'crown' && richBoard ? 'crown' : '';
  const fresh = page && page !== asked; asked = page;
  around.sync(fresh);
}, 1500);
document.addEventListener('visibilitychange', () => { if (!state) return; if (document.hidden) around.leave(); else around.sync(true); });
addEventListener('pagehide', () => { if (state) around.leave(); });
function liveLine() {
  if (live.joined) return state.unseen ? 'You are hidden from others' : live.online > 1 ? `${live.online} online now` : 'Only you right now';
  return !signedIn() ? 'Sign in to see other players' : live.why === 'username' ? 'Choose a username to join them' : live.why === 'elsewhere' ? 'You are playing on another device' : 'Playing alone for now. Trying to connect';
}
function paintOnline() {
  if (!state) return;
  if (live.name && live.joined && live.name!==inbox.name) { inbox.use(live.name); syncMail(); }
  paintChats();
  $('online').textContent = live.joined ? `${live.online} online` : 'Single-player mode';
  $('online').classList.toggle('off', !live.joined);
  noticeLeavers(); ludo.linked();
  // Inside a building or off campus you hear who else is there.
  const place = herePlace();
  if (place !== greetedAt) { greetedAt = place; greeted.clear(); }
  if (place === 'campus' || !live.joined || live.place !== place) return;
  const fresh = [...live.peers.values()].filter((p) => !greeted.has(p.name));
  for (const p of fresh) greeted.add(p.name);
  if (fresh.length) toast(`👥 Also here: ${fresh.slice(0, 4).map((p) => '@' + p.name).join(', ')}${fresh.length > 4 ? ` and ${fresh.length - 4} more` : ''}`);
}
function askPlayers() {
  if (!signedIn() || live.why === 'username') return openPhone('account');
  if (!live.joined) live.retryNow();
  const near = [...live.peers.values()].map((p) => '@' + p.name);
  showDialog({ title: 'Players', sub: liveLine(), accent: '#1d4ed8', line: near.length ? `Near you: ${near.slice(0, 8).join(', ')}${near.length > 8 ? ` and ${near.length - 8} more` : ''}` : 'Nobody is near you right now. Real players have a blue @username over their head.', closeLabel: 'Close', closeSmall: 'Back to campus',
    options: [{ label: '💬 Messages', small: inbox.unread ? `${inbox.unread} unread` : 'Chat with real players', run: () => { setTimeout(() => { talkTo = null; openPhone('players'); }); return {}; } }, state.unseen
      ? { label: 'Show me to others', small: 'They see your username, clothes and where you are', run: () => { state.unseen = false; save(); syncMail(true); around.sync(true); toast('Other players can see you now.', 'good'); return {}; } }
      : { label: 'Hide me', small: 'Also hides your student and when you were last on while you are away', run: () => { state.unseen = true; save(); syncMail(true); around.sync(true); toast('You are hidden from other players.'); return {}; } },
      { label: state.noYabs ? '😂 Turn yabs on' : 'Turn yabs off', small: state.noYabs ? 'Players can yab you with ready-made lines' : 'Nobody can yab you', run: () => setYabs(!!state.noYabs) }] });
}
// ---------- Campus Ballers (rich list) ----------
let richBoard = null, richFailed = false, richAt = 0;
// Sends what your student is worth and brings back the list. `show` changes whether you are on it.
async function loadRich(show = null) {
  if (!state || !accountRequired() || !signedIn() || cloud.frozen) return;
  richAt = Date.now();
  await vault.settle();
  try { richBoard = await accountCall('campus_rich_v1', { operation: 'report', net_worth: worthOf(state), show_me: show }); richFailed = false; } catch { richFailed = true; }
  if (phoneApp === 'crown') { const y = $('phone-screen').scrollTop; renderPhone(); $('phone-screen').scrollTop = y; }
}
$('phone-screen').addEventListener('click', (e) => { const b = e.target.closest('[data-rich]'); if (b) { b.disabled = true; loadRich({ show: true, hide: false }[b.dataset.rich] ?? null); } });
setInterval(() => { if (state && !document.hidden) loadRich(); }, 300000);
// ---------- Still here ----------
let pingAt = 0;
function stillHere() {
  if (!state || document.hidden || !accountRequired() || !signedIn() || Date.now() - pingAt < PING_EVERY - 5000) return;
  pingAt = Date.now();
  const place = state.away ? AREAS.find((a) => a.id === state.away)?.name || 'Off campus' : panelOpen && panelLoc ? panelLoc.name : 'On campus';
  accountCall('campus_ping_v1', { about: aboutStudent(state, { faculty: facultyOf(state).name, level: levelOf(state.day || 1), place }) }).catch(() => {}); // offline, or not set up yet
}
setInterval(stillHere, 15000);
// ---------- Gifts ----------
let giftOpen = false;
const giftCall = (params) => accountCall('campus_gifts_v1', params);
async function lookForGifts() {
  if (!state || giftOpen || busy || document.hidden || !accountRequired() || !signedIn() || cloud.frozen) return;
  let list; try { list = await giftCall({ operation: 'list', student_id: state.sid }); } catch { return; } // offline, or not set up yet
  const gift = state && giftsFor(state, list).find((g) => !g.from || !isBlocked(g.from)), who = gift?.from && gift.player ? '@' + gift.from : '', bought = !who && gift?.note === THANKS;
  if (!gift || giftOpen || busy || phoneApp || document.getElementById('npc-dialog')) return;
  giftOpen = true;
  const later = () => { giftOpen = false; };
  showDialog({ title: who ? '💸 Cash for you' : bought ? '✅ Payment received' : '🎁 A gift for you', sub: who ? `From ${who}` : bought ? 'Your game money is here' : 'From UniAbuja Life', accent: '#b45309', line: `${fmtMoney(gift.amount)} to spend on anything you like.${gift.note ? ` “${gift.note}”` : ''}`, closeLabel: 'Later', closeSmall: 'It will wait for you',
    options: [{ label: `Collect ${fmtMoney(gift.amount)}`, small: 'Goes into your spending cash', run: () => {
      collectGift(gift, giftCall, () => state, (n) => { state.money += n; logTx(who ? `From ${who}` : bought ? 'Added with Paystack' : 'Gift from UniAbuja Life', n, 'gift'); }).then((n) => {
        if (n) { save(); cloud.push(); renderHud(); audio.sfx.bankAlert(); toast(`${bought ? '✅' : '🎁'} ${fmtMoney(n)} added to your cash. Enjoy!`, 'good'); }
      }, () => toast('The network dropped. Your money is safe and will come up again.', 'warn')).finally(() => { later(); setTimeout(lookForGifts, 2000); });
      return {};
    } }] });
  setTimeout(later, 600000); // after “Later”, leave them alone for ten minutes
}
setInterval(lookForGifts, 60000);
// ---------- Meeting real players ----------
const realPeople = () => [...crowd.bodies.values()].filter((b) => b.mesh.visible && b.name).map((b) => ({ mesh: b.mesh, name: '@' + b.name, real: b.name, away: b.away, chatCooldown: 0 }));
const isBlocked = (name) => !!state.blocked?.includes(name);
const HEARD = { lol: '@ is laughing 😂', wave: '👋 @ waved at you', hi: '@ says hi', howfar: '@ says: How far?', morning: '@ says good morning', class: '@ says: Let’s go to class', welldone: '@ says well done', bye: '@ says: See you later' };
function playerToast(msg, name) { toast(msg); const el = $('toasts').lastElementChild; el.style.cursor = 'pointer'; el.addEventListener('click', (e) => { if (!e.target.closest('button')) { el.remove(); openThread(name); } }); }
function hearPlayer(m) {
  if (m.t==='mail') return syncMail();
  if (m.t === 'pay' || m.t === 'paid') return hearShop(m);
  if (!state || isBlocked(m.from)) return;
  if (/^ludo/.test(m.t)) return ludo.hear(m);
  if (m.t === 'club') return seeClub(m);
  if (m.t === 'yab-back') return yabSent(m);
  if (m.t === 'hey' && m.kind === 'yab') return yabbed(m.from, m.n);
  if (m.t === 'hey') return m.kind === 'cash' ? lookForGifts() : HEARD[m.kind] && playerToast(HEARD[m.kind].replace('@', '@' + m.from) + (/[?!]$/.test(HEARD[m.kind]) ? ' ' : '. ') + 'Tap to reply.', m.from);
  if (m.ticket) {
    if (!inbox.merge({who:m.from,text:m.text,ticket:m.ticket,at:Date.now(),mine:false})) return;
  } else inbox.add(m.from,m.text,false);
  const open = readingThread()===m.from;
  if (open) { inbox.read(m.from); paintLines(); } else if (phoneOn()) paintChats();
  if (phoneOn()) audio.sfx.waPop();
  if (!open && phoneOn() && !document.hidden) playerToast(`💬 @${m.from} sent you a message. Tap to read.`, m.from);
  renderHud();
}
function greet(kind, name) {
  if (state.unseen) return 'You are hidden. Show yourself first, under ••• and Players.';
  if (!live.act(kind, name)) return WHY.lost;
  myAct = { kind, at: performance.now() }; // your own student does it too
  return '';
}
let myAct = null;
// ---------- Yabbing real players ----------
// Ready-made lines only (yabs.js). The server keeps count, so nobody can be yabbed again and again without answering.
let yabTurn = 0;
function yabSent(m) {
  if (m.why) return toast(`@${m.to}: ${YAB_WHY[m.why] || YAB_WHY.lost}`, 'warn');
  myAct = { kind: 'yab', n: m.n, at: performance.now() }; state.fun = clamp((state.fun ?? 60) + 2, 0, 100); renderHud(); toast(`You yabbed @${m.to}: “${yabText(m.n)}”`);
}
function yabDialog(name) {
  const send = (n) => { if (state.unseen) return { msg: YAB_WHY.hidden, kind: 'warn' }; if (!live.yab(name, n)) return { msg: YAB_WHY.lost, kind: 'warn' }; return {}; };
  showDialog({ near: nearPlayer(name), title: 'Yab @' + name, sub: 'Everyone nearby sees it', cls: 'talk', accent: '#1d4ed8', line: 'Pick one. Keep it friendly, they can yab you back.', closeLabel: 'Leave it', closeSmall: '',
    options: () => [...pickYabs(yabTurn, new Date().getMinutes()).map((n) => ({ label: `“${yabText(n)}”`, run: () => send(n) })), { label: '🔄 Other ones', run: () => { yabTurn++; return { keep: true, msg: 'What about these?' }; } }] });
}
function setYabs(on) { state.noYabs = !on; live.yabsOn(on); save(); document.getElementById('yabbed')?.remove(); toast(on ? 'Players can yab you again.' : 'Yabs are off. Turn them on under ••• and Players.', 'good'); return {}; }
// Somebody yabbed you: laugh, yab back, or leave it.
function yabbed(from, n) {
  const line = yabText(n); if (!line || state.noYabs || isBlocked(from)) return;
  document.getElementById('yabbed')?.remove(); if (document.hidden) return;
  const el = Object.assign(document.createElement('section'), { id: 'yabbed' }); el.setAttribute('role', 'status');
  el.innerHTML = `<p><b>@${esc(from)}</b> “${esc(line)}”</p><div><button data-y="lol">😂 Laugh</button><button data-y="back">Yab back</button><button data-y="off">Stop yabs</button><button data-y="x" aria-label="Close">✕</button></div>`;
  const off = setTimeout(() => el.remove(), 18000);
  el.onclick = (e) => {
    const y = e.target.closest('[data-y]')?.dataset.y; if (!y) return; clearTimeout(off); el.remove();
    if (y === 'lol') { const no = greet('lol', from); if (no) return toast(no, 'warn'); state.fun = clamp((state.fun ?? 60) + 3, 0, 100); renderHud(); toast('You laughed. +3 Fun', 'good'); }
    if (y === 'back') { if (busy || occupied()) return taskNag(); yabDialog(from); }
    if (y === 'off') setYabs(false);
  };
  document.body.append(el); audio.sfx.talk?.();
}
const mySelf = {};
// Their player is away. A wave would go unseen, but a message or cash waits for them.
function meetAway(name) {
  const p = away.people.find((x) => x.name === name), s = around.of(name) || (p && { on: false, ago: p.ago });
  showDialog({ near: nearPlayer(name), title: '@' + name, sub: `Away · ${statusText(s && { ...s, on: false })}`, accent: '#475569', line: 'Their player is not here right now, so this student is living their own day. Leave a message and they will get it when they come back.', closeLabel: 'Close', closeSmall: 'Keep walking',
    options: [
      { label: '💬 Leave a message', small: 'It waits for them', run: () => { setTimeout(() => openThread(name)); return {}; } },
      { label: '₦ Send cash', small: 'They collect it when they return', run: () => { setTimeout(() => openThread(name, true)); return {}; } },
      ...[roommateCard(name), loveCard(name)].filter(Boolean),
      { label: 'Block or report', small: 'If they are bothering you', run: () => { setTimeout(() => keepSafe(name)); return {}; } },
    ] });
  showTaken(name);
}
// The card you get by tapping a real player.
function meetPlayer(name) {
  if (occupied()) return taskNag();
  pauseAuto(); stopTravel();
  if (!live.peers.size || ![...live.peers.values()].some((p) => p.name === name)) { if (away.people.some((p) => p.name === name)) return meetAway(name); }
  let more = false;
  const say = (kind) => { const no = greet(kind, name); if (!no && !askedToday(state, `real:${name}`)) { markDone(state, `power:real:${name}`); trackAll({ type: 'chat' }); } return no ? { keep: true, msg: no, kind: 'bad' } : { msg: kind === 'wave' ? `You waved at @${name}.` : `You said “${PHRASES[kind]}”` }; };
  showDialog({ near: nearPlayer(name), title: '@' + name, sub: 'A real player', cls: 'talk', accent: '#1d4ed8', line: 'What would you like to do?', closeLabel: 'Close', closeSmall: 'Keep walking',
    options: () => (more ? Object.entries(PHRASES).map(([k, t]) => ({ label: t, small: 'Everyone nearby sees it', run: () => say(k) })) : [
      { half: true, label: '👋 Wave', run: () => say('wave') },
      { half: true, label: '🗣️ Say hi', run: () => { more = true; return { keep: true, msg: 'Pick what to say.' }; } },
      ...(live.canYab ? [{ half: true, label: '😂 Yab them', run: () => { setTimeout(() => yabDialog(name)); return {}; } }] : []),
      { half: true, label: '💬 Message', run: () => { setTimeout(() => openThread(name)); return {}; } },
      { half: true, label: '🎲 Play Ludo', run: () => { setTimeout(() => { openPhone('ludo'); ludo.invite(name); }); return {}; } },
      { half: true, label: '₦ Send cash', run: () => { setTimeout(() => openThread(name, true)); return {}; } },
      ...[roommateCard(name), loveCard(name)].filter(Boolean),
      { label: 'Block or report', small: 'If they are bothering you', run: () => { setTimeout(() => keepSafe(name)); return {}; } },
    ]) });
  showTaken(name);
}
function setBlocked(name, on) {
  state.blocked = [...(state.blocked || []).filter((n) => n !== name), ...(on ? [name] : [])].slice(-200);
  live.reblock(); save(); syncMail(true); homes.sync(true); if (love.view?.me === 'open') love.sync(true);
  talkMenu = null; Promise.resolve(syncMail(true)).then(() => { talk.forget(); talk.sync(true); askTalk(); });
}
function keepSafe(name) {
  let reporting = false;
  const report = (reason) => {
    const messages = inbox.log(name).slice(-20).map((m) => `${m.mine ? 'Me' : '@' + name}: ${m.text}`).join('\n');
    setBlocked(name, true);
    accountCall('campus_report_v1', { username: name, reason, messages }).then(() => toast(`Thank you. @${name} has been reported and blocked.`, 'good'), () => toast(`@${name} is blocked, but the report did not go through. Try reporting again later.`, 'warn'));
    talkTo = null; if (phoneApp === 'players') paintPlayers();
    return {};
  };
  showDialog({ title: 'Block or report', sub: '@' + name, accent: '#b91c1c', line: 'Blocking hides you from each other, and they cannot message you. They are not told.', closeLabel: 'Cancel', closeSmall: 'Change nothing',
    options: () => (reporting ? [['harassment', 'Insults or harassment'], ['sexual', 'Sexual messages'], ['scam', 'Scam or asking for real money'], ['other', 'Something else']].map(([k, t]) => ({ label: t, small: 'Reports and blocks them', run: () => report(k) })) : [
      { label: `Block @${name}`, small: 'You can unblock them later', run: () => { setBlocked(name, true); talkTo = null; if (phoneApp === 'players') paintPlayers(); toast(`@${name} is blocked.`); return {}; } },
      { label: 'Report and block', small: 'Sends your last 20 messages with them to the game’s owner', run: () => { reporting = true; return { keep: true, msg: 'What happened?' }; } },
    ]) });
}
// ---------- Messages with real players ----------
const inbox = createInbox(localStorage);
let talkTo = null, paying = false;
const readingThread=()=>!document.hidden && phoneOn() && phoneApp==='players' &&
  talkTo && $('phone-screen').querySelector('.pl-log') ? talkTo : null;
const mail=mailbox({
  call: ({reply_to,operation,...params})=>reply_to ? accountCall('campus_reply_v1',{...params,reply_to}) : accountCall('campus_mail_v1',{operation,...params}),
  player:()=>state && signedIn() && accountRequired() ? accountId() : null,
  inbox, prefs:()=>({blocked_names:state.blocked||[],invisible:!!state.unseen}),
  apply(data) {
    if (JSON.stringify(data.blocked)!==JSON.stringify(state.blocked||[])) {
      const wasBlocked=talkTo && isBlocked(talkTo);
      state.blocked=data.blocked;
      live.reblock();
      if (phoneApp==='players' && talkTo && wasBlocked!==isBlocked(talkTo)) paintPlayers();
    }
    state.unseen=data.hidden;
  },
  received(lines) {
    const reading=readingThread();
    if (reading) { inbox.read(talkTo); paintLines(); }
    else if (phoneOn()) paintChats();
    const last=lines.filter(m=>m.who!==reading).at(-1);
    if(last && phoneOn()) {
      audio.sfx.waPop();
      playerToast('💬 New messages from @'+last.who+'. Tap to read.',last.who);
    }
    renderHud();
  },
  notify:(to,row)=>live.deliver(to,row),
  legacy:(to,text)=>live.write(to,text),
});
function syncMail(settings=false) {
  if (!state || (!settings && document.hidden) || !CAMPUS_URL) return;
  return mail.sync(settings);
}
// The socket is the fast path. Catch missed deliveries more often during
// conversations, and stop polling in the background.
let mailCheck=0;
setInterval(()=>{
  if (!state || document.hidden || !signedIn()) return;
  const interval=(phoneApp==='players' || phoneApp==='chats') && phoneOn() ? 4000 : live.joined ? 30000 : 10000;
  if (Date.now()-mailCheck>=interval) { mailCheck=Date.now(); syncMail(); }
},2000);
window.addEventListener('online',()=>syncMail());
document.addEventListener('visibilitychange',()=>{
  if (document.hidden || !state) return;
  const thread=readingThread();
  if (thread) { inbox.read(thread); paintLines(); }
  syncMail();
});
function openThread(name, pay = false) { talkTo = name; pickedLine = ''; paying = pay; disconnectChat?.(); disconnectChat = null; if (phoneApp === 'players') renderPhone(); else openPhone('players'); }
const paintPlayers = () => { disconnectChat?.(); disconnectChat = null; if (phoneApp === 'players' && !talkTo) { phoneApp = 'chats'; chatSide = 'real'; } renderPhone(); };
function playersHtml(head) {
  if (talkTo) { if (phoneOn() && !document.hidden) inbox.read(talkTo); return threadView({ esc, name: talkTo, blocked: isBlocked(talkTo), paying, tier: myTier, status: statusOf(talkTo) }); }
  return head('Chats');
}
function paintLines() { const log = $('phone-screen').querySelector('.pl-log'); if (log) { log.innerHTML = linesHtml(esc, inbox.log(talkTo), talkTo, pickedLine); (pickedLine ? log.querySelector('.rp-pick') : log.lastElementChild)?.scrollIntoView({ block: 'nearest' }); } }
// ---------- Replying to one message ----------
// Which message you are answering, and in which chat. It waits there while you look around.
let answer = null, pickedLine = '';
const chatNow = () => (phoneApp === 'players' && talkTo ? '@' + talkTo : phoneApp === 'whatsapp' && groupNow() !== 'rep' ? roomOf(groupTab, state.deptCode) : phoneApp === 'gist' && talk.thread ? 'gist:' + talk.thread.id : '');
const linesNow = () => (phoneApp === 'players' ? inbox.log(talkTo) : phoneApp === 'gist' ? talk.thread?.comments : talk.lines(roomOf(groupTab, state.deptCode))) || [];
const answering = () => (answer && answer.chat === chatNow() ? answer : null);
function paintAnswer() { const el = $('phone-screen').querySelector('[data-reply-bar]'); if (el) el.innerHTML = barHtml(esc, answering()); }
function setAnswer(a) { answer = a; paintAnswer(); }
function replyTo(id) {
  const m = linesNow().find((x) => String(x.id) === String(id)), chat = chatNow(); if (!m || !chat) return;
  setAnswer({ chat, id: m.id, text: m.text.slice(0, 90), mine: !!m.mine, who: m.mine ? 'yourself' : '@' + (m.who || talkTo) });
  if (pickedLine) { pickedLine = ''; paintLines(); } if (talkMenu) { talkMenu = null; paintTalk(); }
  $('phone-screen').querySelector('[data-write] input, [data-talk-form] input')?.focus();
}
swipeToReply($('phone-screen'), replyTo);
$('phone-screen').addEventListener('click', (e) => {
  const b = e.target.closest('[data-reply]'), q = e.target.closest('[data-jump]');
  if (b) { const v = b.dataset.reply; if (v === '0') return setAnswer(null); if (v === 'off') { pickedLine = ''; return paintLines(); } return replyTo(v); }
  if (q) { const to = $('phone-screen').querySelector(`[data-line="${CSS.escape(q.dataset.jump)}"]`); if (!to) return toast('That message is further back.'); to.scrollIntoView({ block: 'center', behavior: 'smooth' }); to.classList.remove('rp-flash'); void to.offsetWidth; return to.classList.add('rp-flash'); }
  if (e.target.closest('button, a, input')) return;
  // Tapping a message opens its choices, with Reply first.
  const line = e.target.closest('.pl-log .bub[data-line], .ct-bub'); if (!line || String(getSelection() || '')) return;
  const id = line.closest('[data-line]').dataset.line;
  if (phoneApp === 'players') { pickedLine = pickedLine === id ? '' : id; paintLines(); } else talkClick('menu:' + id);
});
$('phone-screen').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches?.('.pl-log .bub[data-line]')) { e.preventDefault(); replyTo(e.target.dataset.line); } });
function mountPlayers(scr) {
  const note = (t) => { const n = scr.querySelector('[data-note]'); if (n) n.textContent = t; };
  paintLines();
  const write = scr.querySelector('[data-write]'), pay = scr.querySelector('[data-pay]'), find = scr.querySelector('[data-find]');
  if (find) find.onsubmit = (e) => { e.preventDefault(); const n = find.querySelector('input').value.trim().replace(/^@/, '').toLowerCase(); if (!/^[a-z][a-z0-9_]{2,19}$/.test(n)) return toast('Usernames have 3 to 20 letters, numbers or underscores.', 'warn'); if (n === inbox.name) return toast('That is you.', 'warn'); openThread(n); };
  if (write) write.onsubmit = async (e) => {
    e.preventDefault();
    const field = write.querySelector('input'), text = field.value.trim(), to = talkTo; if (!text) return;
    field.value = ''; note('');
    const ticket=crypto.randomUUID();
    if (!inbox.name || isBlocked(to)) { field.value=text; return note('Wait for your account to connect before sending.'); }
    const re = answering(); setAnswer(null); pickedLine = '';
    const line = inbox.add(to,text,true,'',{ticket,pending:true,...(re&&{re:{id:re.id,text:re.text,mine:re.mine}})}); paintLines();
    const why = await mail.send(to,text,ticket,re?.id||null);
    if (!why) trackAll({ type: 'text' });
    delete line.pending;
    inbox.save();
    if (talkTo===to) paintLines();
    if (why && !line.id) { line.failed = why; inbox.save(); if (talkTo === to) { paintLines(); if ($('phone-screen').contains(write)) note(WHY[why] || WHY.lost); } }
  };
  if (pay) {
    const field = pay.querySelector('input');
    pay.onclick = (e) => { const b = e.target.closest('[data-amount]'); if (b) field.value = b.dataset.amount; };
    pay.onsubmit = (e) => {
      e.preventDefault(); const to = talkTo, no = startSend(state, to, Number(field.value), crypto.randomUUID(), myTier);
      if (no) return note(no);
      paying = false; save(); renderHud(); paintPlayers(); sendCash();
    };
  }
  return () => {};
}
// ---------- The bank: the server's own count of your money ----------
const vault = createBank({ call: (p) => accountCall('campus_bank_v1', p), current: () => (state && accountRequired() && signedIn() && !cloud.frozen ? state : null),
  changed: (taken) => { logTx('Held for checking', -taken, 'other'); save(); cloud.push(); renderHud(); notify(`${fmtMoney(taken)} was held because we could not see where it came from. If you earned it, tell us and we will give it back.`, 'warn'); } });
setInterval(() => { if (state && !document.hidden) bankIt(); }, 30000);
// Other players see your car only once the bank agrees you own it, so tell the campus when that may have changed.
let carsTold = '';
async function bankIt() { await vault.settle(); if (!state || !live.joined) return; const mine = accountId() + JSON.stringify(garage(state).map((c) => c.id)); if (mine !== carsTold && await live.cars()) carsTold = mine; }
// Your Tier: how much you can send and receive today. Asked when you open the bank or the pay form, and after a payment.
let myTier = null, tierFor = null, tierBusy = false;
async function syncTier() {
  if (!state || !accountRequired() || !signedIn() || tierBusy) return;
  const who = accountId(); if (tierFor !== who) { myTier = null; tierFor = who; }
  tierBusy = true; let got = null;
  try { got = readTier(await accountCall('campus_tier_v1', {})); } catch { /* keep the last answer */ } finally { tierBusy = false; }
  if (!got || accountId() !== who || JSON.stringify(got) === JSON.stringify(myTier)) return;
  myTier = got;
  if (!phoneOn()) return;
  if (phoneApp === 'bank') renderPhone();
  else if (phoneApp === 'players' && talkTo && paying && !$('phone-screen').querySelector('[data-pay] input')?.value) paintPlayers();
}
let sendingCash = false;
async function sendCash() {
  if (!state?.sending || sendingCash || !signedIn()) return;
  sendingCash = true;
  await vault.settle(); // the server must know about your latest money before it can move it
  const r = await finishSend(() => state, (p) => accountCall('campus_send_v1', p)).finally(() => { sendingCash = false; });
  if (r.state === 'waiting') return toast('The network is slow. Your cash will go through when it is back.', 'warn');
  if (r.state !== 'none') syncTier();
  if (r.state === 'refused') { save(); renderHud(); return toast(`${r.msg} Your ${fmtMoney(r.amount)} is back in your cash.`, 'warn'); }
  if (r.state !== 'sent') return;
  logTx(`Sent to @${r.to}`, -r.amount, 'gift'); save(); cloud.push(); renderHud();
  inbox.add(r.to, `You sent ${fmtMoney(r.amount)}`, true); live.act('cash', r.to);
  if (phoneApp === 'players' && talkTo === r.to) paintLines();
  audio.sfx.spend(); toast(`💸 ${fmtMoney(r.amount)} sent to @${r.to}.`, 'good');
}
setInterval(sendCash, 45000);
$('phone-screen').addEventListener('click', (e) => {
  if (phoneApp === 'players' && e.target.closest('.ph-back') && talkTo) { e.stopPropagation(); talkTo = null; paying = false; return paintPlayers(); }
  const who = e.target.closest('[data-player]'), b = e.target.closest('[data-pl]');
  if (who) return openThread(who.dataset.player);
  if (!b) return;
  if (b.dataset.pl === 'wave') { const no = greet('wave', talkTo), n = $('phone-screen').querySelector('[data-note]'); if (n) n.textContent = no || (([...live.peers.values()].some((p) => p.name === talkTo)) ? 'You waved.' : 'You waved, but they are not near you.'); }
  if (b.dataset.pl === 'ludo') { const n = talkTo; openPhone('ludo'); ludo.invite(n); }
  if (b.dataset.pl === 'pay') { paying = !paying; paintPlayers(); if (paying) syncTier(); }
  if (b.dataset.pl === 'safety') { const n = talkTo; closePhone(); keepSafe(n); }
  if (b.dataset.pl === 'unblock') { setBlocked(talkTo, false); paintPlayers(); }
}, true);
let offCampus = 0;
document.addEventListener('visibilitychange', () => {
  clearTimeout(offCampus);
  if (document.hidden) offCampus = setTimeout(() => live.close(), 15000);
  else if (state && live.why !== 'elsewhere') live.open();
});
setInterval(() => { if (state) live.dressed(); }, 2000);

function birthdayCheck() {
  const wish = celebrateBirthday(state);
  if (wish) { notify(wish, 'good'); save(); }
}
function startGame(s, pos, rot, fresh = false) {
  state = s;
  if (fresh || !state.sid) state.sid = newStudentId();
  migrate(state);
  // Men and women have different bodies, so the look carries the gender too.
  if (state.gender) state.appearance.gender = state.gender;
  Object.defineProperty(state, 'gender', { value: state.gender, enumerable: true, writable: false, configurable: false });
  // Real time: new games start now; older saves move to today's weekday and catch up.
  if (!state.realtime) {
    if (state.day === 1 && state.minutes === 420 && !(state.tx || []).length) startRealtime(state);
    else migrateRealtime(state);
  }
  if (!state.memoryBook) syncBook(state, !fresh);
  // Left for a while, or in the middle of something: they are found doing it, not standing outside.
  pauseAuto(6000); // settle in before looking after needs
  const wasIdle = !!state.task?.idle, left = realAbs(state) - gameAbs(state);
  if (wasIdle) state.task = null;
  if (!fresh && left <= 30 && (left >= AWAY_ENOUGH || wasIdle || state.task?.place)) setTimeout(settleIn, 700);
  if (state.task) setTimeout(paintTask, 0);
  placeCrew();
  setTimeout(() => { applyRewards(checkIn(state)); ensureWants(state); renderMissionChip(); paintWants(); }, 1500);
  setTimeout(birthdayCheck, 2500);
  applyCharacterAppearance(player, state.appearance);
  player.position.set(pos[0], 0, pos[1]);
  // Older saves may have you standing inside a building that is now solid: step out to the nearest door.
  if (world.boxes.some((b) => pos[0] > b.minX && pos[0] < b.maxX && pos[1] > b.minZ && pos[1] < b.maxZ)) {
    const L = world.locations.reduce((a, l) => (Math.hypot(l.doorPoint.x - pos[0], l.doorPoint.z - pos[1]) < Math.hypot(a.doorPoint.x - pos[0], a.doorPoint.z - pos[1]) ? l : a));
    player.position.set(L.doorPoint.x, 0, L.doorPoint.z);
  }
  player.rotation.y = rot;
  cam.yaw = rot - Math.PI;
  cam.pitch = 1.05;
  cam.yaw = clearYaw(player.position, cam.yaw, cam.pitch, cam.dist, sightBlocks);
  cam.dist = ABOVE_DISTANCE;
  cam.aerial = true;
  stopTravel();
  if (playerLabel) player.remove(playerLabel);
  playerLabel = makeLabel(state.name, { size: 40, scale: 0.45, depthTest: true, bg: 'rgba(21,128,61,0.8)' });
  playerLabel.position.y = 2.75;
  player.add(playerLabel);
  $('intro').classList.add('hidden');
  $('hud').classList.remove('hidden');
  $('minimap').classList.remove('hidden');
  $('navigation-controls').classList.remove('hidden');
  $('mobile-dock').classList.remove('hidden');
  if (isTouch) jEl.classList.remove('hidden');
  document.activeElement?.blur();
  updateCamera(true);
  renderHud();
  $('phone-btn').classList.remove('hidden');
  $('online').classList.remove('hidden');
  audio.ambience('campus');
  screenTools.show(true);
  // Avoid a speculative download over a slow or metered mobile connection.
  const net=navigator.connection;
  if (!net?.saveData && !/2g|3g/.test(net?.effectiveType || '')) {
    setTimeout(()=>loadInteriors().catch(()=>{}),4000);
  }
  paintOnline();
  live.retryNow();
  syncMail(); setTimeout(() => { homes.sync(true); love.sync(true); bankIt(); }, 5000);
  if (state.inbox) state.inbox = state.inbox.filter((m) => !/^(Arrived at |You arrived at |🌙 Phone in|☀️ Phone in|Parked\. Your car)/.test(m.msg)); // old clutter under the bell
  setTimeout(lookForGifts, 6000);
  setTimeout(() => loadRich(), 9000);
  setTimeout(sendCash, 5000);
  player.visible = !state.away;
  if (state.away) openArea(state.away, state.away === state.residence ? 'home' : null);
  toast(`Welcome to UniAbuja, ${state.name}!`, 'good');
  if (!state.coachDone && state.day <= 2) setTimeout(() => coachStep(state.coach || 0), 900);
  else if (state.day <= 2) {
    setTimeout(() => toast('Tap a spot to walk there automatically. Open Map for any destination. At a yellow entrance, tap Enter to explore inside.'), 1200);
    setTimeout(() => toast('Your first test is on Day 5. Study at the library and attend lectures!'), 2600);
  }
  if (!state.fees) setTimeout(() => { economyDay(state, notify); renderHud(); save(); }, 3800);
  if (courseByCode(state.deptCode)?.retired) setTimeout(() => toastTo('portal', `🎓 ${state.dept} is no longer on the department list. Tap to pick your real department.`, 'warn'), 2500);
  if (!state.traits || !state.dream) setTimeout(() => toast('New: pick your two personality traits and a dream in the Me app on your phone.', 'warn'), 5000);

}

// ---------- Nudge pills (LagosLife style) ----------
// Small "what's next" pills under the top bar: your next class, a test, fees, class-group news.
// Each has one action button and a ✕ that hides it for the rest of the day.
const leftStack = Object.assign(document.createElement('div'), { id: 'left-stack' });
const nudgesEl = Object.assign(document.createElement('div'), { id: 'nudges' });
document.body.append(leftStack); leftStack.append(nudgesEl, $('toasts'));
// One card at a time, and only what cannot wait. The rest is in the drop-down at the top. See one-card.js and tray.js.
let cardsSig = '';
function fitStack() {
  const cards = [[$('toasts').lastElementChild, 'toast'], [questEl.parentElement === leftStack && !questEl.classList.contains('hidden') ? questEl : null, questEl.dataset.kind],
    ...[...nudgesEl.children, ...dailyEl.children].map((el) => [el, el.dataset.kind])].filter(([el]) => el).map(([el, kind]) => ({ el, kind }));
  const { show } = pickCards(cards, { learning: !!state && !state.coachDone && state.day <= 2 }), sig = cards.map((c) => c.kind + show.includes(c)).join();
  for (const { el } of cards) { const wait = !show.some((c) => c.el === el); if (el.classList.contains('waiting') !== wait) el.classList.toggle('waiting', wait); }
  if (sig !== cardsSig) { cardsSig = sig; paintTray(); }
}
const trayBtn = Object.assign(document.createElement('button'), { id: 'tray-btn', type: 'button', innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg><b></b>' });
const trayEl = Object.assign(document.createElement('section'), { id: 'tray', hidden: true }); trayEl.setAttribute('aria-label', 'What is waiting for you');
trayBtn.setAttribute('aria-expanded', 'false'); trayBtn.setAttribute('aria-controls', 'tray'); $('topbar').insertBefore(trayBtn, $('hud-sound') || $('money')); document.body.append(trayEl);
let trayRuns = {}, traySig = '';
function trayRows() {
  if (!state) return [];
  const rows = [], q = currentQuest(), add = (key, run, row) => { trayRuns[key] = run; rows.push({ key, ...row }); };
  trayRuns = {};
  if (q) add('quest', () => { if (q.app) openPhone(q.app); else if (q.go) { const L = locById(q.go); if (L) chooseTrip(L); else openPhone('map'); } }, { icon: q.icon, title: q.title, sub: q.sub, label: 'Go' });
  for (const n of nudgeList()) add('n:' + n.key, n.run, { icon: n.icon, title: n.text, label: n.label });
  if (state.ms) {
    const done = state.ms.list.filter((m) => m.done).length, focus = following(state), def = focus && missionDef(focus.id), L = level(state.rep), st = state.checkin?.count || 0;
    if (chestReady(state)) add('chest', () => { const r = openChest(state); applyRewards([r]); audio.sfx.bankAlert?.(); renderMissionChip(); }, { icon: '🎁', title: 'Daily chest', sub: 'Ready to open', label: 'Collect' });
    if (focus && !focus.done) add('focus', () => goHustle(following(state)), { icon: def.icon, title: def.label, sub: `${def.unit === '₦' ? fmtMoney(focus.prog) : focus.prog} of ${def.unit === '₦' ? fmtMoney(def.goal) : def.goal}${def.unit === 'm' ? ' min' : ''} · +${fmtMoney(def.money)}`, label: 'Go', quiet: true });
    add('hustles', openHustles, { icon: '🎯', title: `Today's missions ${done}/3`, sub: done === 3 ? 'All done. New ones tomorrow.' : missionDef(state.ms.list.find((m) => !m.done)?.id)?.label, quiet: true });
    add('streak', openStreak, { icon: '🔥', title: `${st}-day streak`, sub: `Level ${L.idx} · ${L.name}`, quiet: true });
  }
  // Who is on right now, by name when you know them or they are beside you.
  if (live.ready) {
    const on = live.joined && !state.unseen ? [...new Set([...[...live.peers.values()].map((p) => p.name), ...knownPlayers().filter((n) => statusOf(n)?.on)])].filter((n) => !isBlocked(n)) : [];
    add('players', askPlayers, { icon: '👥', title: live.joined && live.online > 1 ? `${live.online} players online` : 'Players online', sub: on.length ? on.slice(0, 3).map((n) => '@' + n).join(', ') + (on.length > 3 ? ` and ${on.length - 3} more` : '') : live.joined && live.online > 1 && !state.unseen ? 'See who is near you' : liveLine(), quiet: true });
  }
  const alerts = unreadAlerts(state), chats = chatsWaiting();
  add('alerts', () => openPhone('messages'), { icon: '🔔', title: alerts ? `${alerts} new alert${alerts === 1 ? '' : 's'}` : 'Alerts', sub: alerts ? 'What happened lately' : 'Nothing new', n: alerts });
  add('chats', () => openPhone('chats'), { icon: '💬', title: chats ? `${chats} new message${chats === 1 ? '' : 's'}` : 'Messages', sub: chats ? 'Tap to read' : 'Nothing new', n: chats });
  return rows;
}
function paintTray(force = false) {
  const rows = trayRows(), n = trayCount(rows), badge = trayBtn.lastElementChild, text = n > 99 ? '99+' : n ? String(n) : '';
  if (badge.textContent !== text) badge.textContent = text;
  trayBtn.setAttribute('aria-label', n ? `What is waiting for you, ${n}` : 'What is waiting for you');
  if (trayEl.hidden) return;
  const sig = JSON.stringify(rows) + Math.floor(state.minutes); if (!force && sig === traySig) return; traySig = sig;
  const y = trayEl.scrollTop, where = state.away ? AREAS.find((a) => a.id === state.away)?.name : 'Main Campus';
  trayEl.innerHTML = trayHtml(esc, rows, { time: fmtTime(state.minutes), line: `${DAY_NAMES[(state.day - 1) % 7]} · Day ${state.day} · ${where}` }); trayEl.scrollTop = y;
}
function openTray(on) { if (on && !state) return; trayEl.hidden = !on; trayBtn.setAttribute('aria-expanded', String(on)); if (on) { if (phoneApp) closePhone(); dismissChoices(); toggleMore(false); paintTray(true); } }
trayBtn.onclick = (e) => { e.stopPropagation(); openTray(trayEl.hidden); };
trayEl.onclick = (e) => { const b = e.target.closest('[data-tray]'); if (!b) return; const key = b.dataset.tray, run = trayRuns[key]; if (key === 'chest') { run?.(); return paintTray(true); } openTray(false); if (key === 'close') trayBtn.focus(); else run?.(); };
addEventListener('pointerdown', (e) => { if (!trayEl.hidden && !e.target.closest('#tray, #tray-btn')) openTray(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !trayEl.hidden) { openTray(false); trayBtn.focus(); } });
new MutationObserver(() => requestAnimationFrame(fitStack)).observe(leftStack, { childList: true, subtree: true });
addEventListener('resize', fitStack);
setInterval(() => { fitStack(); paintTray(); }, 1000);
let nudgeSig = '';
// Straight to the taps when you are in your hostel; otherwise, the way home first.
function fetchTrip() {
  if (panelOpen && panelLoc?.id === state.residence) return void doAction(ACTIONS.hostel.find((a) => (waterNow(state).empty ? /mai ruwa/ : /^Fetch a bucket/).test(a.label)));
  const L = locById(state.residence); if (L) chooseTrip(L);
}
function nudgeList() {
  if (!state || state.away && false) return [];
  const out = [], h = state.minutes / 60;
  const fac = locById(state.faculty);
  if (courseByCode(state.deptCode)?.retired) out.push({ key: 'dept', icon: '🎓', text: `${state.dept} is no longer on the list. Pick your department`, label: 'Choose', run: () => openPhone('portal') });
  if (isExamDay(state) && !state.examDone && h < 15) out.push({ key: 'test', icon: '📝', text: 'Test today at your faculty (09:00–15:00)', label: 'Go', run: () => fac && openTrip(fac) });
  if (atHomeNow() && musicNow(state, powerOn(state))) out.push({ key: 'noise', icon: '🔊', text: 'Loud music next door', label: 'Do something', run: () => noiseDialog() });
  if (!state.away && hasYard(state.residence) && noWater(state) && !buckets(state) && (state.hygiene ?? 80) < 70 && h >= 5 && h < 22) out.push({ key: 'water', icon: '🪣', text: waterNow(state).empty ? 'No water, and the tank has finished' : 'No water upstairs today', label: 'Fetch', run: fetchTrip });
  const { next } = campusNow();
  if (next && next.until <= 90) out.push({ key: `class-${next.start}`, icon: '🎓',
    text: `${next.code} · ${next.until <= 0 ? 'Lock by ' + p2(next.start) + ':30' : p2(next.start) + ':00'} · ${next.moved ? 'Moved to ' : ''}${next.place}`,
    label: 'Map', run: () => classTrip(next.venue) });
  if ((state.day + 1) % 5 === 0 && h >= 12) out.push({ key: 'test-tomorrow', icon: '📚', text: 'Test tomorrow. Study tonight', label: 'Library', run: () => { const L = locById('library'); if (L) openTrip(L); } });
  if (state.fees && !feesPaid(state) && (feesBlocked(state) || state.fees.payer === 'self')) out.push({ key: 'fees', icon: '💸', text: feesBlocked(state) ? 'School fees unpaid: you can\'t write tests' : 'Your school fees are due', label: 'Pay', run: () => openPhone('portal') });
  if ((state.chatUnread || 0) > 0) out.push({ key: 'chat', icon: '💬', text: `${state.chatUnread} new from your course rep`, label: 'Open', run: () => { groupTab = 'rep'; openPhone('whatsapp'); } });
  if (askAlerts && ['off', 'iphone'].includes(phoneAlerts.state)) out.push({ key: 'push', icon: '🔔', text: 'Hear when friends message you', label: 'See how', run: () => { askAlerts = false; notNow(localStorage); openPhone('phonealerts'); }, shut: () => { askAlerts = false; notNow(localStorage); } });
  const hidden = state.nudgeHidden || {};
  return out.filter((n) => hidden[n.key] !== state.day);
}
function paintNudges() {
  const list = (state && !busy && !phoneApp && !mapMode && !document.body.classList.contains('inside')) ? nudgeList() : [];
  const sig = list.map((n) => n.key + n.text).join('|');
  if (sig === nudgeSig) return;
  nudgeSig = sig;
  nudgesEl.replaceChildren(...list.map((n) => {
    const el = document.createElement('div'); el.className = 'pill nudge'; el.dataset.kind = n.key;
    el.innerHTML = `<i aria-hidden="true">${n.icon}</i><span>${esc(n.text)}</span><button class="pill-go">${esc(n.label)}</button><button class="pill-x" aria-label="Hide for today">✕</button>`;
    el.querySelector('.pill-go').onclick = () => n.run();
    el.querySelector('.pill-x').onclick = () => { n.shut?.(); state.nudgeHidden = { ...(state.nudgeHidden || {}), [n.key]: state.day }; nudgeSig = ''; paintNudges(); save(); };
    return el;
  }));
}

// ---------- Day 1 coach marks ----------
// A few tips that point at the real buttons: the first lecture, the phone, the door, then done.
const coachEl = Object.assign(document.createElement('div'), { id: 'coach', className: 'hidden' });
const coachRing = Object.assign(document.createElement('div'), { id: 'coach-ring', className: 'hidden', ariaHidden: 'true' });
document.body.append(coachRing, coachEl);
let coachTarget = null, coachWait = null;
const visible = sel => [...document.querySelectorAll(sel)].find(el => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < view.h && r.right > 0 && r.left < view.w;
});
const coachVenue = () => campusNow().next?.venue || state.faculty;
const COACH = [
  { target: '#hud', text: () => {
      const lesson = campusNow().next;
      return lesson ? `${lesson.code} at ${fmtTime(lesson.start * 60)} · ${lesson.place}. ${lesson.moved ? 'Your class has moved! ' : ''}Let’s get you a seat.`
        : `No more lectures today. Let’s explore ${facultyOf(state).name} and find your way around.`;
    },
    button: 'Show me the way', act: () => { const L = locById(coachVenue()); if (L) walkTo(L.doorPoint, L); } },
  { target: '#dock-phone, #phone-btn', text: () => 'Your phone is your campus guide. Open Timetable for room changes and check the class group for gist.', button: 'Got it', wait: 'faculty' },
  { target: isTouch ? '#interact-btn' : '#prompt', text: () => isTouch ? 'You made it! Tap Enter, then open Actions to find your lecture.' : 'You made it! Press E to enter, then open Actions to find your lecture.', wait: 'lecture' },
  { target: null, text: () => 'First lecture done! Your first test is on Day 5. Fancy a study session at the library or a plate of jollof?', button: 'Explore campus' },
];
function coachStep(i) {
  if (!state || state.coachDone) return endCoach();
  state.coach = i; save();
  const C = COACH[i]; if (!C) return endCoach(true);
  coachWait = null;
  coachEl.innerHTML = `<small>${['First stop','Pocket guide','At the door','First lecture'][i]} · ${i + 1} / ${COACH.length}</small><p>${esc(C.text())}</p><div>${C.button ? `<button class="primary" data-coach="next">${C.button}</button>` : ''}<button data-coach="skip">Skip tips</button></div>`;
  coachEl.classList.remove('hidden'); coachEl.setAttribute('role', 'status');
  coachTarget = C.target;
  placeCoach();
  coachEl.querySelector('[data-coach="next"]')?.addEventListener('click', () => { C.act?.(); if (C.wait) { coachWait = C.wait; coachEl.classList.add('hidden'); coachRing.classList.add('hidden'); } else coachStep(i + 1); });
  coachEl.querySelector('[data-coach="skip"]').onclick = () => endCoach(true);
  if (!C.button && C.wait) coachWait = C.wait;
}
function endCoach(done) {
  coachEl.classList.add('hidden'); coachRing.classList.add('hidden'); coachTarget = null; coachWait = null;
  if (done && state) { state.coachDone = true; save(); }
}
function placeCoach() {
  if (coachEl.classList.contains('hidden') && coachRing.classList.contains('hidden')) return;
  const el = coachTarget && visible(coachTarget);
  if (!el) { coachRing.classList.add('hidden'); coachEl.style.maxHeight = ''; coachEl.style.left = '50%'; coachEl.style.top = '42%'; coachEl.style.transform = 'translate(-50%, -50%)'; coachEl.dataset.side = ''; return; }
  const r = el.getBoundingClientRect(), pad = 6;
  Object.assign(coachRing.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
  if (!coachEl.classList.contains('hidden')) coachRing.classList.remove('hidden');
  const w = Math.min(340, view.w - 24);
  coachEl.style.width = w + 'px';
  const spaceBelow = view.h - r.bottom - 28, spaceAbove = r.top - 28;
  const below = spaceBelow >= coachEl.offsetHeight || spaceBelow > spaceAbove;
  coachEl.style.maxHeight = Math.max(96, below ? spaceBelow : spaceAbove) + 'px';
  const left = Math.max(12, Math.min(view.w - w - 12, r.left + r.width / 2 - w / 2));
  Object.assign(coachEl.style, { width: w + 'px', left: left + 'px', transform: 'none', top: (below ? r.bottom + 16 : Math.max(12, r.top - 16 - coachEl.offsetHeight)) + 'px' });
  coachEl.dataset.side = below ? 'below' : 'above';
}
// Called from the HUD tick: moves the tips along when the player reaches the goals.
function coachTick() {
  if (!state || state.coachDone) return;
  // Opening the phone answers the phone tip; any other screen on top hides the tips for now.
  if (state.coach === 1 && phoneApp && !coachEl.classList.contains('hidden')) { coachWait = 'faculty'; coachEl.classList.add('hidden'); coachRing.classList.add('hidden'); }
  const covered = !!(phoneApp || document.querySelector('.share-modal, #npc-dialog, #gate-stop, #reveal'));
  document.body.classList.toggle('coach-covered', covered);
  if (coachWait && String(state.attended || '').startsWith(state.day + '-')) {
    if (state.task?.attendedBefore !== undefined) {
      coachEl.classList.add('hidden'); coachRing.classList.add('hidden');
    } else coachStep(3);
  } else if (coachWait === 'faculty' && (nearby?.key === coachVenue() || (panelOpen && panelLoc?.id === coachVenue()))) {
    coachStep(2);
  } else if (coachWait === 'lecture') {
    if (panelOpen ? panelLoc?.id !== coachVenue() : nearby?.key !== coachVenue()) {
      coachWait = 'faculty';
      coachEl.classList.add('hidden');
      coachRing.classList.add('hidden');
      return;
    }
    const selector = '#panel-actions [data-lecture]:not(.hidden)';
    const lecture = panelOpen && visible(selector);
    const text = !panelOpen ? COACH[2].text() : lecture
      ? (lecture.disabled ? lecture.querySelector('small').textContent : 'There’s your class! Tap Attend your lecture and stay until it finishes.')
      : 'Open Actions to see your lecture and check the seats.';
    coachTarget = !panelOpen ? COACH[2].target : lecture ? selector : '.interior-actions-btn';
    const tip = coachEl.querySelector('p');
    if (tip.textContent !== text) tip.textContent = text;
    coachEl.classList.remove('hidden');
  }
  placeCoach();
}

// Photo mode and clean screen.
const screenTools = setupScreenTools({
  snapshot: () => snapScene(),
  caption: () => `${state.name} · Day ${state.day}, ${fmtTime(state.minutes)} · ${panelOpen && panelLoc ? panelLoc.name : 'UniAbuja campus'}`,
});

// Sound: browsers allow audio only after a tap, so unlock on the first one.
addEventListener('pointerdown', audio.unlock); addEventListener('keydown', audio.unlock);
document.addEventListener('click', (e) => { if (e.target.closest('button')) audio.sfx.click(); });
const soundBtn = document.createElement('button'); soundBtn.id = 'sound-btn';
function renderSoundBtn() { soundBtn.textContent = audio.isMuted() ? '🔇' : '🔊'; soundBtn.setAttribute('aria-label', audio.isMuted() ? 'Turn sound on' : 'Turn sound off'); }
soundBtn.onclick = () => { audio.setMuted(!audio.isMuted()); renderSoundBtn(); };
renderSoundBtn(); $('navigation-controls').append(soundBtn);

const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
// Saves from before accounts kept students get their id here, before the game or the account reads them.
if (saved?.state && !saved.state.sid) { saved.state.sid = newStudentId(); localStorage.setItem(SAVE_KEY, JSON.stringify(saved)); }
const cloudReady = accountRequired() && signedIn() && !/[?&#](code|error|id_token|signed)=/.test(location.href) ? cloud.start() : Promise.resolve('signed-out');
if (saved?.state) {
  $('continue').textContent = `Continue as ${saved.state.name} · Day ${saved.state.day}`;
  $('continue').classList.remove('hidden');
  const arrived = arrivalNote();
  if (arrived) { const p = document.createElement('p'); p.className = 'move-card'; p.setAttribute('role', 'status'); p.textContent = arrived; $('continue').parentElement.before(p); }
  const legacy = !saved.state.gender && !HOSTEL_GENDER[saved.state.residence];
  // An old save without a gender picks one beside its Continue button.
  const legacyGender = legacy && document.createElement('select');
  if (legacyGender) {
    legacyGender.className = 'intro-legacy';
    legacyGender.setAttribute('aria-label', 'Gender of ' + saved.state.name + ', permanent');
    legacyGender.append(new Option(saved.state.name + ' is male', 'male'), new Option(saved.state.name + ' is female', 'female'));
    $('continue').before(legacyGender);
  }
  $('continue').onclick = async () => {
    // Give the account a moment to say whether another phone has newer progress.
    $('continue').disabled = true;
    const found = await Promise.race([cloudReady, sleep(5000)]);
    $('continue').disabled = false;
    if (cloud.frozen || found === 'restored') return;
    if (legacy && !saved.state.gender) saved.state.gender = legacyGender.value;
    startGame(saved.state, saved.pos, saved.rot);
    save();
  };
}
function facultyOptions(now = '') { return Object.entries(FACULTIES).map(([id, f]) => `<option value="${id}"${id === now ? ' selected' : ''}>${f.name.replace('Faculty of ', '')}</option>`).join(''); }
function courseOptions(id, now = '') { const L = FACULTIES[id].depts; return (L.length > 1 ? '<option value="">Choose your department</option>' : '') + L.map(([n, c]) => `<option value="${c}"${c === now ? ' selected' : ''}>${n}</option>`).join(''); }
const facSel = $('faculty'), deptSel = $('dept'), resSel = $('residence');
facSel.innerHTML = '<option value="">Choose your faculty</option>' + facultyOptions();
const fillDepts = () => { deptSel.disabled = !facSel.value; deptSel.innerHTML = facSel.value ? courseOptions(facSel.value) : '<option value="">Choose your faculty first</option>'; };
facSel.onchange = () => { fillDepts(); signup.refresh(); };
deptSel.onchange = () => signup.refresh();
fillDepts();
// Gender on the ID card: it limits the hostel list (girls' hostels and Old Boys) and sets the starting look.
let introGender = 'male';
function fillResidences() {
  const keep = resSel.value;
  resSel.innerHTML = '<optgroup label="On campus">' + world.locations.filter((L) => L.actions === 'hostel' && residenceAllowed(L.id, introGender)).map((L) => `<option value="${L.id}">${L.name}</option>`).join('') +
    '</optgroup><optgroup label="Off campus (keke daily)">' + AREAS.map((A) => `<option value="${A.id}">Lodge in ${A.name}</option>`).join('') + '</optgroup>';
  if ([...resSel.options].some((o) => o.value === keep)) resSel.value = keep;
}
fillResidences();
$('gender').onclick = (e) => {
  const b = e.target.closest('button[data-gender]'); if (!b || b.dataset.gender === introGender) return;
  introGender = b.dataset.gender;
  for (const x of $('gender').querySelectorAll('button')) x.setAttribute('aria-checked', String(x.dataset.gender === introGender));
  fillResidences(); if (!lookReady) shuffleLook(); rollName();
};
// Personality traits (pick two) and a dream on the start screen.
const introTraits = [];
const paintTraits = () => {
  $('traits').innerHTML = TRAITS.map((x) => `<button type="button" data-trait="${x.id}" class="${introTraits.includes(x.id) ? 'on' : ''}" aria-pressed="${introTraits.includes(x.id)}" title="${x.blurb}">${x.icon} ${x.name}</button>`).join('');
};
$('traits').onclick = (e) => {
  const b = e.target.closest('button[data-trait]'); if (!b) return;
  const i = introTraits.indexOf(b.dataset.trait);
  if (i >= 0) introTraits.splice(i, 1); else { introTraits.push(b.dataset.trait); if (introTraits.length > 2) introTraits.shift(); }
  paintTraits(); signup.refresh();
};
paintTraits();
const dreamSelect = $('dream');
for (const [label, dreams] of Object.entries(DREAM_GROUPS)) {
  const group = document.createElement('optgroup');
  group.label = label;
  for (const d of dreams) group.append(new Option(d.icon + ' ' + d.name, d.id));
  dreamSelect.append(group);
}
const dreamHint = document.createElement('small');
dreamHint.id = 'dream-hint';
dreamHint.setAttribute('aria-live', 'polite');
dreamSelect.setAttribute('aria-describedby', dreamHint.id);
dreamSelect.after(dreamHint);
function describeDream() {
  dreamHint.textContent = DREAMS.find(d => d.id === dreamSelect.value)?.blurb || '';
}
dreamSelect.addEventListener('change', describeDream);
describeDream();

// The ID card on the start screen fills in as you type, with a photo of your character.
let introLook = normaliseAppearance({});
const pick = (list) => list[Math.floor(Math.random() * list.length)].id;
function shuffleLook() {
  introLook = lookFor(introGender);
  drawIdPhoto();
}
function drawIdPhoto() {
  if ($('intro').classList.contains('hidden') || $('intro-form').hidden || $('student-studio')) return;
  if (signup.step === 2) drawAvatarPreview($('look-photo'), introLook, 0.25, 'body', { h: $('look-photo').clientHeight, transparent: true });
  if (signup.step === 5) drawAvatarPreview($('id-photo'), introLook, 0.35, 'id', { h: 156, bg: 0xcfe3ea });
}
function updateIdCard() { $('id-matric').textContent = matricNo({ name: $('name').value.trim() || 'Fresher', deptCode: deptSel.value }); }
// A random Nigerian first name to match the gender, until you type your own.
function rollName() {
  if ($('name').dataset.typed) return;
  const list = introGender === 'female' ? FEMALE_NAMES : MALE_NAMES;
  let n; do n = list[Math.floor(Math.random() * list.length)]; while (n === $('name').value);
  $('name').value = n; updateIdCard();
}
let lookReady = false, told = null; // told: who the story at the gate says you are
async function editStudent() {
  if (state || $('student-studio')) return;
  let openStudio;
  try { ({openStudio}=(await Promise.all([import('./student-studio.js'), import('./student-studio.css')]))[0]); }
  catch { return toast('Could not load the studio. Check your connection and try again.'); }
  if (state || $('student-studio') || $('intro-form').hidden || signup.step!==2) return;
  openStudio({
    initial:{name:$('name').value.trim() || 'Fresher',gender:introGender,look:introLook},
    preview:drawAvatarPreview,restore:drawIdPhoto,
    apply:({name,gender,look})=>{
      const changedGender = gender !== introGender;
      introLook=look;
      lookReady=true;
      introGender=gender;
      $('name').value=name;
      $('name').dataset.typed='1';
      for(const button of $('gender').querySelectorAll('button')) button.setAttribute('aria-checked',String(button.dataset.gender===gender));
      fillResidences();
      updateIdCard();
      showFaces();
    }
  });
}
$('studio-open').onclick=()=>editStudent();
$('id-shuffle').onclick=()=>{ lookReady=true; shuffleLook(); markFaces(); };
// Ready-made faces for the chosen gender, under the character.
function markFaces() { for (const b of $('look-faces').children) b.setAttribute('aria-pressed', String(wearing(introLook, b.dataset.portrait))); }
let facesFor = '';
function showFaces() {
  if (facesFor !== introGender) { facesFor = introGender; $('look-faces').innerHTML = presetButtons(introGender, introLook); paintPresets($('look-faces')); }
  markFaces();
}
$('look-faces').onclick = (e) => {
  const b = e.target.closest('[data-portrait]'); if (!b) return;
  lookReady = true;
  introLook = normaliseAppearance({ ...introLook, ...FACES[b.dataset.portrait] });
  drawIdPhoto(); markFaces();
};

// Birthday: day and month only.
const birthDay = $('birth-day'), birthMonth = $('birth-month');
birthMonth.append(new Option('Month', ''), ...MONTHS.map((m, i) => new Option(m, i + 1)));
function fillDays() {
  const keep = birthDay.value, n = birthMonth.value ? daysIn(+birthMonth.value) : 31;
  birthDay.replaceChildren(new Option('Day', ''), ...Array.from({ length: n }, (_, i) => new Option(i + 1, i + 1)));
  if (+keep <= n) birthDay.value = keep;
}
fillDays();
birthMonth.onchange = () => { fillDays(); signup.refresh(); };
birthDay.onchange = () => signup.refresh();
const introBirthday = () => birthdayFrom(birthDay.value, birthMonth.value);

// Account first, then these steps one at a time.
const signup = createSteps($('intro-form'), {
  check: (step) => {
    if (step === 1 && !$('name').value.trim()) return 'Type your name to continue';
    if (step === 1 && !introBirthday() && (birthDay.value || birthMonth.value)) return 'Finish your birthday';
    if (step === 3 && !facSel.value) return 'Choose your faculty';
    if (step === 3 && !deptSel.value) return 'Choose your department';
    if (step === 4 && introTraits.length < 2) return introTraits.length ? 'Pick one more trait' : 'Pick two traits to continue';
    return '';
  },
  enter: (step) => {
    drawIdPhoto();
    if (step === 2) showFaces();
    if (step !== STEPS.length - 1) return;
    updateIdCard();
    const rows = [['Name', $('name').value.trim()], ['Faculty', FACULTIES[facSel.value].name], ['Department', deptSel.selectedOptions[0].text], ['Lives at', resSel.selectedOptions[0].text], ['Birthday', birthdayText(introBirthday())], ['Known as', introTraits.map((id) => TRAITS.find((x) => x.id === id).name).join(' & ')]];
    $('id-details').innerHTML = rows.filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  },
  leave: () => { told = null; showSteps(false); },
  skips: () => (told ? (told.edit ? [4] : [2, 4]) : []),
});
// The story at the gate comes first (story-start.js). What it found out fills in the look and the personality.
let skipStory = false, telling = false;
async function tellStory() {
  if (telling) return; telling = true; mama.label.visible = false;
  let openStory; try { ({ openStory } = await import('./story-start.js')); } catch { telling = false; skipStory = true; return showSteps(true); } // no network for it: the plain steps
  const was = player.position.clone(), gate = locById('gate')?.doorPoint; if (gate) player.position.set(gate.x, 0, gate.z); player.visible = false; document.body.classList.add('telling');
  const end = () => { telling = false; mama.label.visible = !mama.speech; player.position.copy(was); player.visible = true; document.body.classList.remove('telling'); };
  openStory({ esc, icon: (k) => ico(k), draw: drawAvatarPreview, sound: () => audio.sfx.done(), skip: () => { end(); skipStory = true; showSteps(true); }, leave: () => { end(); $('intro-begin').focus(); },
    done: (r) => {
      end(); told = r; introGender = r.gender; introLook = r.look; lookReady = true;
      for (const x of $('gender').querySelectorAll('button')) x.setAttribute('aria-checked', String(x.dataset.gender === r.gender));
      introTraits.splice(0, introTraits.length, ...r.traits); paintTraits(); dreamSelect.value = r.dream; describeDream();
      fillResidences(); rollName(); showSteps(true);
    } });
}
function showSteps(on) {
  if (on && !told && !skipStory) return tellStory();
  skipStory = false; $('gender').closest('.sg-field').style.display = told ? 'none' : '';
  $('intro').classList.toggle('signing', on);
  $('intro-form').hidden = !on;
  if (on) signup.show(1); else $('intro-begin').focus();
}
$('name').addEventListener('input', () => { if ($('name').value.trim()) $('name').dataset.typed = '1'; else delete $('name').dataset.typed; updateIdCard(); signup.refresh(); });
deptSel.addEventListener('change', updateIdCard);
facSel.addEventListener('change', updateIdCard);
updateIdCard();
shuffleLook();
rollName();
addEventListener('resize', drawIdPhoto);

// The birth lottery: shown once, no reroll.
function showReveal(s, go) {
  const B = backgroundOf(s), bill = feeBill(s);
  const what = `${fmtMoney(bill.total)} a session${bill.accommodation ? `, including ${fmtMoney(bill.accommodation)} hostel accommodation` : ''}`;
  const fees = { parents: `School fees: ${what}. ${B.id === 'bigman' ? 'Daddy pays them.' : 'Your parents pay them.'}`, scholarship: `School fees: ${what}. Your scholarship pays them while your CGPA stays at 3.50+.`,
    self: `School fees: ${what}. You must pay within 14 days, or apply for NELFUND (in the NELFUND app) to pay them for you.` }[B.fees];
  const el = document.createElement('div'); el.id = 'reveal';
  el.innerHTML = `<div class="reveal-card glass" role="dialog" aria-modal="true" aria-labelledby="reveal-title"><small>YOUR STORY STARTS AS…</small><div class="reveal-icon" aria-hidden="true">${B.icon}</div>` +
    `<h2 id="reveal-title">${B.name}</h2><p>${B.blurb}</p><ul><li>Start with <b>${fmtMoney(s.money)}</b></li><li>${B.perk}</li><li>${fees}</li>` +
    `<li>Traits: ${s.traits.map((id) => TRAITS.find((x) => x.id === id)).map((x) => `${x.icon} ${x.name}`).join(' & ')}</li></ul><p class="hint">No rerolls. This is your life now!</p><button id="reveal-go">Start my story</button></div>`;
  document.body.append(el);
  $('reveal-go').focus();
  $('reveal-go').onclick = () => { el.remove(); go(); save(); };
}

$('start').onclick = () => {
  if (state || $('intro-form').hidden || $('reveal') || $('student-studio')) return;
  if (saved?.state && !confirm('Starting a new student will replace ' + saved.state.name + ' on this device. Start a new life?')) return;
  const code = deptSel.value, course = courseByCode(code), res = resSel.value; if (!course) return;
  const s = newState(($('name').value.trim() || 'Fresher').slice(0, 16), { faculty: course.site, dept: course.name, deptCode: code, residence: res });
  s.gender = introGender; s.genderChecked = true;
  if (introBirthday()) s.birthday = introBirthday();
  applyBackground(s, rollBackground());
  const picks = [...introTraits];
  while (picks.length < 2) { const x = TRAITS[Math.floor(Math.random() * TRAITS.length)].id; if (!picks.includes(x)) picks.push(x); }
  setTraits(s, picks); setDream(s, $('dream').value);
  s.appearance = { ...introLook, gender: introGender };
  const home = locById(res);
  if (!home) { s.away = res; startHouse(s); }
  const p = (home || locById('keke')).doorPoint;
  showReveal(s, () => { startGame(s, [p.x, p.z], Math.PI, true); save(); });
};

// Safari can report the wrong window size after a zoom, a rotation or when its toolbar moves, and does
// not always say so. Measure the area the game really covers, on every hint and once a second.
function fitView() {
  const { w, h } = measureView();
  if (w === view.w && h === view.h) return;
  view.w = w; view.h = h;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  paintQuest(); fitStack();
}
// The strips behind Safari's bars take the page colour: match the sky, and never plain black.
let pageTint = '';
function tintPage() { const c = scene.background?.isColor ? '#' + scene.background.getHexString() : ''; if (c && c !== pageTint) document.body.style.backgroundColor = pageTint = c; }
new ResizeObserver(fitView).observe($('app'));
for (const [on, ev] of [[window, 'resize'], [window, 'orientationchange'], [window, 'pageshow'], [window.visualViewport, 'resize']]) on?.addEventListener(ev, fitView);
setInterval(fitView, 1000);

const timer = new THREE.Timer();
let resumed = false;
document.addEventListener('visibilitychange', () => { resumed = true; });
let hudTimer = 0, saveTimer = 0, introSpin = 0, lastPower = null, lastAbs = null;

// ---------- Screen and sound "juice" ----------
// Blackout: when NEPA takes light at night the screen goes dark except for your phone torch,
// a cone of light ahead of you (wider with a rechargeable lamp or generator at home).
let exhausted = false, beatTimer = 0, brokeHintDay = 0;
const blackoutEl = Object.assign(document.createElement('div'), { id: 'blackout', ariaHidden: 'true' });
const tiredEl = Object.assign(document.createElement('div'), { id: 'tired-fx', ariaHidden: 'true' });
document.body.append(blackoutEl, tiredEl);
const projV = new THREE.Vector3();
function darkNow() {
  if (!state || powerOn(state)) return 0;
  const h = state.minutes / 60;
  if (h >= 6.5 && h < 18.5) return 0;
  const atHome = (state.away && state.away === state.residence) || (panelOpen && panelLoc?.id === state.residence);
  if (atHome && (state.genUntil || 0) > state.day * 1440 + state.minutes) return 0;
  const lamp = atHome && state.gear?.lamp && (state.lampCharge || 0) > 0;
  return lamp ? 0.55 : 0.86;
}
function paintBlackout() {
  // Interiors have their own 3D lighting. Keep the torch mask on the campus canvas.
  const dark = interior || mapMode ? 0 : darkNow();
  blackoutEl.classList.toggle('on', dark > 0);
  if (!dark) return;
  const W = view.w, H = view.h;
  let x = W / 2, y = H * 0.55, fx = 0, fy = -1;
  if (!interior && !state.away) {
    projV.set(player.position.x, 1, player.position.z).project(camera);
    x = (projV.x + 1) / 2 * view.w; y = (1 - projV.y) / 2 * view.h;
    const ahead = new THREE.Vector3(player.position.x + Math.sin(player.rotation.y) * 4, 1, player.position.z + Math.cos(player.rotation.y) * 4).project(camera);
    const ax = (ahead.x + 1) / 2 * view.w - x, ay = (1 - ahead.y) / 2 * view.h - y, d = Math.hypot(ax, ay) || 1;
    fx = ax / d; fy = ay / d;
  }
  const r = Math.min(W, H), cx = x + fx * r * 0.12, cy = y + fy * r * 0.12;
  blackoutEl.style.background = `radial-gradient(ellipse ${Math.round(r * 0.26)}px ${Math.round(r * 0.2)}px at ${cx}px ${cy}px, rgba(255,240,200,0.06) 0%, rgba(255,240,200,0.03) 45%, rgba(3,6,16,${dark}) 100%), radial-gradient(circle at ${x}px ${y}px, rgba(255,235,180,0.05) 0, rgba(3,6,16,0) ${Math.round(r * 0.09)}px)`;
}
// Tired: a slow pulse and heartbeat when energy drops into the danger zone; walking slows down.
// Ambient layers follow where you are: engines near the parks, chatter by the bukka, lo-fi in your room.
function juiceTick() {
  if (!state) return;
  const was = exhausted;
  exhausted = state.energy < 15;
  tiredEl.classList.toggle('on', exhausted);
  if (exhausted && !was) toast('😵 You are exhausted. You walk slowly and can\'t run. Sleep or nap soon, or you will collapse.', 'bad');
  if (exhausted && ++beatTimer % 6 === 0) audio.sfx.heartbeat();
  if ((state.money || 0) < 1000 && brokeHintDay !== state.day && !busy) {
    brokeHintDay = state.day;
    toast('😩 Sapa! Under ₦1,000. Call home from OPay, borrow from your roommate at home, or do a quick gig.', 'warn');
  }
  const mix = { engine: 0, crowd: 0, lofi: 0 };
  const near = (id, range) => { const L = locById(id); return L ? Math.max(0, 1 - Math.hypot(player.position.x - L.doorPoint.x, player.position.z - L.doorPoint.z) / range) : 0; };
  if (state.away) mix.engine = 0.5;
  else if (interior && panelLoc) {
    if (panelLoc.id === state.residence) mix.lofi = 1;
    if (panelLoc.id === 'cafeteria' && openVenue('cafeteria', state.minutes)) mix.crowd = 0.8;
  } else {
    mix.engine = Math.max(near('keke', 32), near('gate', 28) * 0.8);
    mix.crowd = Math.max(openVenue('cafeteria', state.minutes) ? near('cafeteria', 30) : 0, campusNow().night ? 0 : near('sug', 24) * 0.6, campusNow().football ? near('sports', 26) * 0.5 : 0);
  }
  clubTick(); if (state.venue) mix.engine = 0;
  if (state.radio && !state.venue) mix.lofi = Math.max(mix.lofi, 0.6);
  audio.setLayers(mix);
}
updateCamera(true);
let nextTaskPaint = 0;
// Put the student back in the middle of things: whatever you left them doing, or what they would be up to now.
let settling = false;
async function settleIn() {
  if (!state || settling || busy || collapsing || travelRoute.length || mapMode || document.getElementById('npc-dialog')) return;
  if (!state.coachDone && state.day <= 2) return; // the first-day tour needs them outside
  const T = taskActive() && !state.task.idle ? state.task : null;
  if (T && !T.place) return;
  if (state.venue && !T) return;
  const own = locById(state.residence)?.actions === 'hostel' ? { id: state.residence, key: 'hostel' } : state.away === state.residence ? { id: state.away, key: 'area-' + state.away } : null;
  const key = T && (state.venue ? state.venue : state.away ? 'area-' + state.away : locById(T.place)?.actions);
  const doing = T ? { id: T.place, action: [...dynamicActions(state, key), ...(ACTIONS[key] || [])].find((a) => a.label === T.act) } : nowDoing(state, own);
  if (!doing?.action) return;
  const L = state.away ? panelLoc : locById(doing.id);
  if (!L || (!state.away && !hasInterior(L))) return;
  settling = true; pauseAuto(20000);
  try {
    if (!state.away && !(panelOpen && panelLoc?.id === L.id)) {
      if (panelOpen) closePanel();
      if (panelOpen) return;
      player.position.set(L.doorPoint.x, 0, L.doorPoint.z);
      openPanel(L);
    }
    for (let i = 0; i < 100 && !interior; i++) await sleep(100);
    if (!interior || panelLoc !== L || busy || (!T && taskActive() && !state.task.idle)) return;
    if (homeView && interior.elsewhere(doing.action.label) && !await outFor(doing.action.label)) return;
    if (!await interior.walkToAction(doing.action, null, true)) return;
    const lesson = doing.action.lecture ? roomLesson(state, campusNow().session, state.here) : undefined;
    if (doing.action.lecture && !lesson) return;
    if (!T) {
      const now = Date.now();
      state.task = { label: doing.text[0].toUpperCase() + doing.text.slice(1), icon: doing.icon, start: now, until: now + 300000, sleep: !!doing.sleep, idle: true };
      toast(`${state.name} is ${doing.text}. Tap “Take over” when you’re ready.`, 'good');
    }
    paintTask();
    interior.performAction(doing.action, state.task.until, lesson, !T);
    save();
  } finally { settling = false; }
}
function awayCatchUp(gap) {
  const r = catchUp(state, gap, notify);
  offlineBattery(state, gap); lastAbs = null;
  if (gap >= 60) notify(awayText(r), 'good');
  renderHud(); renderPanel(true); save();
  if (travelRoute.length) stopTravel(); // a walk from before you left
  pauseAuto(6000);
  setTimeout(settleIn, 300);
}
function loop() {
  requestAnimationFrame(loop);
  timer.update();
  const elapsed = timer.getDelta(), dt = Math.min(elapsed, 0.1);
  const routeDt = routeSeconds(elapsed, resumed || document.hidden);
  resumed = false;
  if (state && state.realtime && !collapsing) {
    // The game clock is real Lagos time. A long gap means the tab was closed or hidden.
    const gap = realAbs(state) - gameAbs(state);
    if (gap > 30) awayCatchUp(gap);
    else if (gap >= 1) advance(state, gap, { running: isRunning && moving, sleeping: !!(taskActive() && state.task.sleep) }, notify);
    if (state.task && Date.now() >= nextTaskPaint) paintTask();
  }
  if (state && !busy) {
    updatePlayer(dt, routeDt);
    updateNearby();
    updateGuide();
    checkVitals();
  } else if (!state) {
    introSpin += dt * 0.05;
    cam.yaw = Math.PI + Math.sin(introSpin) * 0.6;
    cam.pitch = 0.32;
    cam.dist = 26;
  }
  if (state) {
    const day = campusNow();
    if (!interior) moveTraffic(dt, player, camera, day);
    updateStreetKekes(dt, day); endWheel();
    updateOutdoorChat(elapsed);
    students.update(elapsed);
    mamaWatches(elapsed);
    live.tell();
    if (!interior) showAct(mySelf, player, myAct, performance.now(), camera);
    if (!interior) crowd.update(crowdOutside(), elapsed, camera, player.position, !state.away); else crowd.update(live, elapsed, camera, player.position, false);
    if (!interior) rainEffect(dt, player.position, day.rain && !mapMode && !state.away);
    if ((phoneApp === 'timetable' || phoneApp === 'map' && mapTab === 'campus') && phoneDay !== day) renderPhone();
    if (phoneApp === 'home' && phoneDay !== day) {
      const change = phoneDay?.next?.start !== day.next?.start || phoneDay?.rain !== day.rain ||
        (phoneDay?.next?.until <= 90) !== (day.next?.until <= 90);
      phoneDay = day;
      if (change && document.activeElement?.id !== 'ph-search') renderPhone();
      const clock = document.querySelector('.ph-clock');
      if (clock) clock.textContent = fmtTime(state.minutes);
    }
  }
  const pulse = 1 + Math.sin(performance.now() * 0.004) * 0.08;
  for (const r of world.rings) r.scale.setScalar(pulse);
  if (tripPin.visible) tripPin.position.y = 6 + (pulse - 1) * 8;
  if (classPin.visible) classPin.position.y = 6 + (pulse - 1) * 8;
  if (mapMode) { youPin.position.set(player.position.x, 9, player.position.z); youPin.scale.copy(youPin.userData.base ??= youPin.scale.clone()).multiplyScalar(clamp(cam.dist / 110, 0.8, 2.2)); }
  if (playerLabel) capLabel(playerLabel, camera, 0.24);
  for (const l of world.labels) {
    const d = camera.position.distanceTo(l.position);
    l.scale.copy(l.userData.base).multiplyScalar(mapMode ? clamp(d / 150, 0.55, 1.5) : clamp(d / 45, 0.3, 1) * (cam.aerial ? 0.6 : 1));
    l.visible = !telling && (!mapMode || mapNames);
    if (!mapMode) { const wide = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect * 0.7; if (l.scale.x > wide) l.scale.multiplyScalar(wide / l.scale.x); }
  }
  updateLighting(state ? state.minutes / 60 : 9.5);
  if (mapMode) { scene.fog.near = 400; scene.fog.far = 900; } // a crisp overview, no haze
  clearTheView(dt);
  updateCamera(false, dt);
  hudTimer += dt;
  if (hudTimer > 0.25 && state) {
    hudTimer = 0; tintPage(); updateActivityPins(); renderHud(); renderPanel(); if (mm.offsetWidth) drawMinimap();
    if (phoneApp === 'whatsapp' && groupNow() === 'rep' && groupDay !== state.day) renderPhone();
    if (phoneApp === 'family' && familyDay !== state.day) renderPhone();
    juiceTick(); coachTick(); paintNudges();
    autoTick(performance.now());
    // Off duty, her chair, umbrella and sign stay where they are.
    mama.aboard = !mamaStatus(state).here;
    mama.ch.visible = !mama.aboard; mama.gone.visible = mama.aboard; mama.label.visible = !mama.aboard && !mama.speech;
    for (const c of crew) c.mesh.visible = crewHere(c);
    if (state.graduated && !state.gradShown) { state.gradShown = true; save(); showScorecard(); }
    // Credit alerts and class group messages arrive like real phone notifications.
    if (phoneOn() && (state.txId || 0) > (state.alertSeen ?? state.txId ?? 0)) {
      const fresh = (state.tx || []).filter((e) => e.id > (state.alertSeen || 0) && e.amt > 0).slice(0, 2);
      for (const e of fresh) toast(`🔔 OPay · Credit alert: +${fmtMoney(e.amt)} · ${e.label}`, 'good', 'wallet');
      if (fresh.length) audio.sfx.bankAlert();
      state.alertSeen = state.txId;
    }
    state.alertSeen ??= state.txId || 0;
    const chatNow = state.day * 1440 + state.minutes;
    if (state.chatAbs == null || chatNow - state.chatAbs > 3 * 1440) state.chatAbs = chatNow - 1;
    if (chatNow > state.chatAbs) {
      const msgs = chatBetween(state, state.chatAbs, chatNow);
      state.chatAbs = chatNow;
      if (msgs.length) {
        state.chat = [...(state.chat || []), ...msgs].slice(-80);
        if (phoneApp === 'whatsapp' && groupNow() === 'rep') renderPhone();
        else state.chatUnread = (state.chatUnread || 0) + msgs.filter((m) => m.rep).length;
        if (phoneOn()) audio.sfx.waPop();
        if (phoneOn()) for (const m of msgs.filter((x) => x.rep).slice(-2)) toast(`💬 ${state.deptCode} class group · ${m.from}: ${m.text}`, m.kind === 'cancel' || m.kind === 'venue' ? 'warn' : '', 'whatsapp');
      }
    }
    updatePlaceCard();
    const nowAbs = state.day * 1440 + state.minutes;
    if (lastAbs !== null && nowAbs > lastAbs) {
      const home = panelOpen ? panelLoc?.id === state.residence : atOwnHome();
      const charging = home && indoorPower(state, powerOn(state), true).power;
      const wasOff = phoneDead(state);
      tickBattery(state, nowAbs - lastAbs, charging, !!phoneApp && !NO_PHONE_NEEDED.includes(phoneApp));
      warnBattery();
      if (wasOff && phoneOn()) { audio.sfx.powerOn(); toast(`📱 Your phone is back on at ${phonePercent(state)}%.`, 'good'); if (phoneApp) renderPhone(); }
    }
    paintBattery(); showBatteryCard();
    lastAbs = nowAbs;
    // A new semester: show the Wrapped card for the one that just ended.
    const sem = semesterOf(state.day);
    state.wrapSeen ??= sem;
    if (sem > state.wrapSeen && !busy) { state.wrapSeen = sem; showResultSlip(sem - 1, () => showWrapped(wrapped(state, sem - 1), state.name)); }
    const power = powerOn(state);
    if (lastPower !== null && power !== lastPower) {
      const night = state.minutes >= 20 * 60 || state.minutes < 6 * 60;
      if (power) { audio.sfx.nepaBack(); toast('UP NEPA! 💡 Light don come back!', 'good'); }
      else { audio.sfx.nepaOut(); drop('blackout', { sure: true }); toast(night ? 'NEPA has taken light! 🔦 Phone torch on. Charge your lamp next time.' : 'NEPA took light! No power for a few hours.', 'warn'); }
    }
    lastPower = power;
    applyRewards(ensureDay(state)); countPay();
    birthdayCheck();
    ensureWants(state);
    renderMissionChip(); paintWants(); fearTick();
    // Crossing the gate with Rides open must not leave stale destinations or fares.
    if (phoneApp === 'keke' && renderedRideOrigin !== rideOrigin()) renderPhone();
    if (phoneApp) { $('phone-time').textContent = fmtTime(state.minutes); if (phoneApp === 'map' && mapTab === 'campus') drawPhoneMap(); }
  }
  saveTimer += dt;
  if (saveTimer > 5) { saveTimer = 0; save(); }
  paintBlackout();
  if (!interior) renderer.render(scene, camera); // the campus is hidden behind a full-screen interior
}
loop();
bootStage(4, 'Campus ready');
requestAnimationFrame(() => $('campus-boot')?.remove());

if (import.meta.env.DEV) window.__dbg = { students, chat, meet: meetPlayer, talk, vault, openPanel, takeWheel, getOut, parked, bringCar, get riding() { return riding; }, joy, startDecor, love, sendLove, homes, sendHome, live, goHomeSheet, agentClick, openArea, get interior() { return interior; }, rideKeke, mama, mamaLook: MAMA.appearance, away, around, openPhone, openThread, player, world, camera, cam, npcs, navigator, walkTo, doAction, ACTIONS, streetKekes, flagKeke, get hailed() { return hailedKeke; }, get state() { return state; }, get route() { return travelRoute; } };

// A new student takes the place of the one here, so say so first.
const beginNew = () => (saved?.state ? ask('Start a new student?', `${saved.state.name} · Day ${saved.state.day} will be replaced when your new student moves in.`, [[`Keep ${saved.state.name}`], ['Start a new student', () => showSteps(true)]]) : showSteps(true));
const paintBegin = (signedIn) => { $('intro-begin').textContent = saved?.state ? 'Start a new student' : signedIn ? 'Create my student' : 'Play the game'; };
if (saved?.state) $('intro-begin').classList.add('second');
paintBegin(true);
$('intro-begin').onclick = connectIntro($('intro-account'),$('account-dialog'),esc,beginNew,paintBegin,async()=>['restored','asking'].includes(await cloud.start()));
