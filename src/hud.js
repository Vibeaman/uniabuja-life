// The slim top bar (LagosLife style): time · mood · a warning when a need is low · sound · money (+).
// Tap the bar to open your needs, CGPA and test badge.
import { DAY_NAMES, fmtTime, fmtMoney, gpa, isExamDay, powerOn, mood } from './game.js';

const $ = (id) => document.getElementById(id);
export const NEEDS = [['energy', 'Energy', '#facc15', '⚡'], ['hunger', 'Food', '#fb923c', '🍲'], ['social', 'Social', '#34d399', '💬'], ['hygiene', 'Hygiene', '#38bdf8', '🚿'], ['bladder', 'Bladder', '#c084fc', '🚻'], ['fun', 'Fun', '#f472b6', '🎉'], ['knowledge', 'Test prep', '#60a5fa', '📚']];
export function buildHud({ onSound, isMuted, onMoney, onOpen } = {}) {
  const top = $('topbar');
  const m = document.createElement('span'); m.id = 'mood'; top.insertBefore(m, $('money'));
  const alert = document.createElement('span'); alert.id = 'need-alert'; alert.className = 'hidden'; top.insertBefore(alert, $('money'));
  const sound = document.createElement('button'); sound.id = 'hud-sound'; sound.type = 'button';
  const paintSound = () => { const off = isMuted?.(); sound.textContent = off ? '🔇' : '🔊'; sound.setAttribute('aria-label', off ? 'Turn sound on' : 'Turn sound off'); };
  sound.onclick = (e) => { e.stopPropagation(); onSound?.(); paintSound(); };
  paintSound(); top.insertBefore(sound, $('money'));
  const plus = document.createElement('button'); plus.id = 'hud-plus'; plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', 'Open your OPay wallet');
  plus.onclick = (e) => { e.stopPropagation(); onMoney?.(); };
  $('money').after(plus);
  $('needs').innerHTML =
    NEEDS.map(([k, label, col, icon]) => `<div class="need" title="${label}"><span class="ic" aria-hidden="true">${icon}</span><span class="lbl">${label}</span><div class="bar"><div class="fill" id="f-${k}" style="background:${col}"></div></div><span class="val" id="v-${k}"></span></div>`).join('') +
    '<div id="gpa-row"><span id="gpa"></span><span id="power" class="hidden">🕯️ No light</span><span id="pantry"></span></div><div id="exam-badge" class="hidden"></div>';
  const hud = $('hud');
  hud.setAttribute('role', 'button'); hud.tabIndex = 0; hud.setAttribute('aria-label', 'Open your character: needs, feelings, goals and more');
  const toggle = () => (onOpen ? onOpen() : hud.classList.toggle('expanded'));
  hud.addEventListener('click', toggle);
  hud.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
}

export function renderHud(state) {
  if (!state) return;
  const h = state.minutes / 60, m = mood(state);
  $('clock').textContent = `${h >= 6 && h < 19 ? '☀️' : '🌙'} Day ${state.day} · ${DAY_NAMES[(state.day - 1) % 7]} ${fmtTime(state.minutes)}`;
  $('mood').textContent = `${m.emoji} ${m.label}`;
  $('mood').title = `Mood ${m.score}/100. A good mood helps you learn and do better in tests.`;
  $('money').textContent = fmtMoney(state.money);
  // The needs live behind a tap; the bar only warns about the lowest one when it gets low.
  const low = NEEDS.filter(([k]) => k !== 'knowledge' && state[k] < 25).sort((a, b) => state[a[0]] - state[b[0]])[0];
  const al = $('need-alert');
  if (low) { al.textContent = `${low[3]} ${low[1]} low`; al.classList.remove('hidden'); al.classList.toggle('crit', state[low[0]] < 12); }
  else al.classList.add('hidden');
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
