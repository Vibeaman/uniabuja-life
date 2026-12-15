// The needs panel in the top-left corner: clock, money, needs bars, CGPA and test badge.
import { DAY_NAMES, fmtTime, fmtMoney, gpa, isExamDay, powerOn } from './game.js';

const $ = (id) => document.getElementById(id);
export const NEEDS = [['energy', 'Energy', '#facc15'], ['hunger', 'Food', '#fb923c'], ['social', 'Social', '#34d399'], ['hygiene', 'Hygiene', '#38bdf8'], ['bladder', 'Bladder', '#c084fc'], ['knowledge', 'Test prep', '#60a5fa']];
export function buildHud() {
  $('needs').innerHTML =
  NEEDS.map(([k, label, col]) => `<div class="need"><span class="dot" style="background:${col}"></span><span class="lbl">${label}</span><div class="bar"><div class="fill" id="f-${k}" style="background:${col}"></div></div><span class="val" id="v-${k}"></span></div>`).join('') +
  '<div id="gpa-row"><span id="gpa"></span><span id="power" class="hidden">🕯️ No light</span><span id="pantry"></span></div><div id="exam-badge" class="hidden"></div>';
}

export function renderHud(state) {
  if (!state) return;
  $('clock').textContent = `Day ${state.day} · ${DAY_NAMES[(state.day - 1) % 7]} ${fmtTime(state.minutes)}`;
  $('money').textContent = fmtMoney(state.money);
  for (const [k] of NEEDS) {
    const v = Math.round(state[k]);
    $(`f-${k}`).style.width = `${v}%`;
    $(`v-${k}`).textContent = v;
  }
  const g = gpa(state);
  $('gpa').textContent = `CGPA ${g === null ? '—' : g.toFixed(2)}`;
  $('pantry').textContent = `Noodles: ${state.pantry}`;
  $('power').classList.toggle('hidden', powerOn(state));
  const badge = $('exam-badge');
  if (isExamDay(state) && !state.examDone) { badge.textContent = 'TEST DAY · any faculty 09:00–15:00'; badge.classList.remove('hidden'); }
  else if ((state.day + 1) % 5 === 0) { badge.textContent = 'Test tomorrow'; badge.style.background = '#b45309'; badge.classList.remove('hidden'); }
  else badge.classList.add('hidden');
  if (isExamDay(state)) badge.style.background = '#e63946';
}
