import test from 'node:test';
import assert from 'node:assert/strict';
import { DREAMS, DREAM_REWARD, checkDream, dreamProgress, setDream } from '../src/career.js';
import { newState } from '../src/game.js';
import { lifeApp, lifeClick } from '../src/phone-life.js';
import { scorecard } from '../src/graduation.js';
import { resultData } from '../src/result-slip.js';
import { FURNITURE } from '../src/rooms.js';

const records = (n, value) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, value]));
const accomplished = {
  firstclass: { grades: Array(6).fill({ points: 5 }) },
  distinction: { grades: Array(5).fill({ points: 5 }) },
  attendance: { sem: { 1: { lectures: 18 }, 2: { lectures: 12 } } },
  study: { sem: { 1: { studyMins: 1200 } } },
  deadlines: { assign: records(4, { submitted: true }) },
  certified: { courses: records(3, { passed: true }) },
  ...Object.fromEntries(['tech', 'writing', 'fitness', 'business', 'cooking', 'creative'].map(k => [k, { skills: { [k]: 500 } }])),
  versatile: { skills: { tech: 170, fitness: 170, writing: 170, business: 170 } },
  rich: { money: 20000000 },
  mogul: { biz: { charging: {}, pos: {}, food: {} } },
  boss: { topJobLevel: 4 },
  saver: { savings: 100000 },
  shifts: { job: { allShifts: 12 } },
  president: { sug: { wasPresident: true } },
  celeb: { rel: records(8, { pts: 30 }) },
  office: { sug: { history: [{ won: true }] } },
  circle: { rel: records(4, { pts: 60 }) },
  love: { partner: 'Ada', rel: { Ada: { pts: 100 } } },
  helper: { sem: { 1: { jobs: 15 } } },
  sleuth: { cases: { solved: ['pot', 'scam', 'gen', 'phone'] } },
  games: { gameStats: { won: 10 } },
  collector: { album: { cards: records(15, { n: 1 }) } },
  explorer: { sem: { 1: { places: records(12, 20) } } },
  influence: { clout: 80 },
  decor: { rooms: { giri: { owned: FURNITURE.filter(f => f.price > 0).slice(0, 6).map(f => f.id) } } },
};

test('Me offers each dream once, including on an older save', () => {
  const s = newState('Ada');
  const html = lifeApp('me', s, () => '');
  const choices = [...html.matchAll(/data-life="dream:(\w+)"/g)].map(m => m[1]);
  assert.equal(choices.length, 30);
  assert.deepEqual(choices, DREAMS.map(d => d.id));
  assert.deepEqual(choices.sort(), Object.keys(accomplished).sort());
});

for (const { id, name } of DREAMS) test(name + ' tracks progress and rewards only once', () => {
  const s = newState('Ada');
  assert.equal(lifeClick({ dataset: { life: 'dream:' + id } }, s).kind, 'good');
  assert.equal(s.dream, id);
  assert.ok(dreamProgress(s).pct < 1);
  assert.equal(checkDream(s), null);
  Object.assign(s, accomplished[id]);
  const before = s.money;
  assert.equal(dreamProgress(s).pct, 1);
  assert.ok(checkDream(s));
  assert.equal(s.money, before + DREAM_REWARD);
  const restored = JSON.parse(JSON.stringify(s));
  assert.equal(checkDream(restored), null);
  assert.equal(setDream(restored, 'firstclass').ok, false);
});

test('exploration ignores repeat visits and progress survives a switch', () => {
  const s = newState('Ada');
  s.sem = { 1: { places: records(6, 15) }, 2: { places: records(6, 20) } };
  setDream(s, 'study');
  setDream(s, 'explorer');
  assert.equal(dreamProgress(s).pct, 0.5);
});

test('spending savings after achievement keeps full credit on results and at graduation', () => {
  const s = { ...newState('Ada'), dream: 'saver', savings: 100000 };
  checkDream(s);
  s.savings = 0;
  assert.equal(resultData(s).dream.pct, 100);
  assert.equal(scorecard(s).parts.dream, 25);
  assert.doesNotMatch(lifeApp('me', s, () => ''), /data-life="dream:/);
});
