import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newState, perform } from '../src/game.js';
import { CASES, openCase, extraActions, accuse, caseState, detectiveRank, COURSES, enrol, lessonAction, takeQuiz, certBonus, sickDay, cure, sickCap, seasonNow, trackSeason, planParty, partyAction, partyLive } from '../src/campus-life3.js';
import * as H from '../src/hostel-games.js';

const fresh = () => { const s = newState({ name: 'Ada Obi' }); s.money = 50000; return s; };

test('a mystery: clues are found in order at the right buildings, then the right accusation pays', () => {
  const s = fresh(), C = CASES.find((c) => c.id === 'pot');
  assert.equal(openCase(s, 'pot').kind, 'good');
  assert.equal(extraActions(s, 'library').length, 0);
  for (const [at] of C.clues) { const a = extraActions(s, at).find((x) => x.label.startsWith('🔍')); assert.ok(a, at); perform(s, a, () => {}, { clock: false, force: true }); }
  const before = s.money, r = accuse(s, C.culprit);
  assert.equal(r.kind, 'good'); assert.equal(s.money, before + C.reward);
  assert.ok(caseState(s).solved.includes('pot')); assert.equal(detectiveRank(s), 'Rookie');
});
test('a wrong accusation makes the case go cold until tomorrow', () => {
  const s = fresh(), C = CASES[0]; openCase(s, C.id); caseState(s).found = C.clues.map((_, i) => i);
  assert.equal(accuse(s, (C.culprit + 1) % 3).kind, 'bad');
  assert.equal(openCase(s, C.id).kind, 'warn');
  s.day++; assert.equal(openCase(s, C.id).kind, 'good');
});
test('courses: five lessons, two a day, then a quiz for a certificate that boosts matching gigs', () => {
  const s = fresh(); enrol(s, 'coding'); s.here = 'library';
  for (let d = 0; d < 3; d++) { for (let k = 0; k < 2; k++) { const L = lessonAction(s); if (L) perform(s, L, () => {}, { clock: false, force: true }); } s.day++; }
  assert.equal(s.courses.coding.lessons, 5); assert.equal(lessonAction(s), null);
  assert.equal(takeQuiz(s, 'coding', [1, 1, 1, 1, 1]).kind, 'bad');
  assert.equal(takeQuiz(s, 'coding', [0, 0, 0, 0, 0]).kind, 'warn'); // one try a day
  s.day++; assert.equal(takeQuiz(s, 'coding', COURSES[0].quiz.map((q) => q[2])).kind, 'good');
  assert.equal(certBonus(s, 'Fix a laptop for a lecturer', 4000), 1000);
  assert.equal(certBonus(s, 'Sell pure water', 4000), 0);
});
test('sickness: poor care makes you ill, it worsens untreated, and treatment cures it', () => {
  const s = fresh(); s.hygiene = 10; s.hunger = 10;
  sickDay(s, () => {}, () => 0.01, 0);
  assert.equal(s.sick.kind, 'typhoid'); assert.equal(sickCap(s), 65);
  s.day += 1; sickDay(s); assert.equal(s.sick.stage, 'serious');
  assert.equal(cure(s, 'chemist').kind, 'bad');
  assert.equal(cure(s, 'nurse').kind, 'good'); assert.equal(s.sick, null);
  sickDay(s, () => {}, () => 0); assert.equal(s.sick, null); // a few days of immunity after treatment
});
test('seasons follow the real calendar and steps complete in order', () => {
  assert.equal(seasonNow(Date.UTC(2026, 11, 17)).id, 'xmas');
  assert.equal(seasonNow(Date.UTC(2027, 0, 20)).id, 'harmattan');
  assert.equal(seasonNow(Date.UTC(2027, 4, 2)).id, 'grind');
  const s = fresh(), T = Date.UTC(2026, 11, 17);
  assert.equal(trackSeason(s, { type: 'gram' }, T), null); // step 1 is eating first
  assert.ok(trackSeason(s, { type: 'action', label: 'Jollof rice', fx: { hunger: 50 } }, T));
  assert.equal(s.season.step, 1);
});
test('parties: plan, guests come in the evening, start it in your room', () => {
  const s = fresh(); s.minutes = 10 * 60;
  assert.equal(planParty(s, 'linkup', []).kind, 'warn');
  assert.equal(planParty(s, 'linkup', ['Chidi', 'Aisha']).kind, 'good');
  assert.equal(partyLive(s), false); s.minutes = 18 * 60; assert.equal(partyLive(s), true);
  const a = partyAction(s); assert.ok(a.party);
  perform(s, a, () => {}, { clock: false, force: true }); assert.ok(s.party.done);
});
test('hostel games: every game reaches an end and pays the winner', () => {
  for (let n = 0; n < 40; n++) {
    const g = H.drNew(); let t = 0; while (!g.over && t++ < 3000) { const m = g.turn ? H.drAI(g) : H.drMoves(g)[0]; if (!m) break; H.drPlay(g, m); }
    assert.ok(g.over || !H.drMoves(g).length);
    const a = H.ayoNew(); t = 0; while (!a.over && t++ < 500) H.ayoPlay(a, a.turn ? H.ayoAI(a) : H.ayoMoves(a)[0]); assert.ok(a.over);
    const w = H.whotNew(); t = 0; while (!w.over && t++ < 500) { if (w.turn) { const m = H.whotAI(w); m.market ? H.whotMarket(w) : H.whotPlay(w, m.k, m.call); } else { const k = w.hands[0].findIndex((c) => H.whotCanPlay(w, c)); k < 0 ? H.whotMarket(w) : H.whotPlay(w, k, 'star'); } } assert.ok(w.over);
  }
  const s = fresh(); s.gameStake = 500; s.gameOpp = 'Chidi';
  H.startGame(s, 'ayo', s.money); assert.equal(s.money, 49500);
  const G = H.gameOn(); G.st.over = true; G.st.winner = 0;
  assert.equal(H.checkOver(s).won, true); assert.equal(s.money, 50500);
  H.quitGame();
});
