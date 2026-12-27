// End-of-semester "Statement of Result": an official-looking slip, clearly marked as a game,
// drawn on a 1080×1920 canvas (the shape of a WhatsApp status or TikTok) for sharing.
import { SEMESTER_DAYS, semesterOf } from './life.js';
import { matricNo } from './apps.js';
import { netWorth } from './economy.js';
import { openCarryovers, levelOf } from './academics.js';
import { DREAMS, dreamProgress } from './career.js';
import { cloutTier } from './festivals.js';
import { FACULTIES } from './campus.js';

// Shared results carry the address you are playing on.
export const GAME_URL = globalThis.location?.hostname === 'uniabujalife.xyz' ? 'uniabujalife.xyz' : 'uniabuja-life.vercel.app';
const money = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
const avg = (list) => (list.length ? list.reduce((a, g) => a + g.points, 0) / list.length : null);
export function degreeClass(g) {
  if (g === null) return 'No results yet';
  if (g >= 4.5) return 'First Class';
  if (g >= 3.5) return 'Second Class Upper';
  if (g >= 2.4) return 'Second Class Lower';
  if (g >= 1.5) return 'Third Class';
  if (g >= 1.0) return 'Pass';
  return 'Probation';
}

// Everything the slip shows, for semester `sem` (default: the one in progress).
export function resultData(s, sem = semesterOf(s.day)) {
  const from = (sem - 1) * SEMESTER_DAYS + 1, to = sem * SEMESTER_DAYS;
  const tests = (s.grades || []).filter((g) => g.day >= from && g.day <= to);
  const all = (s.grades || []).filter((g) => g.day <= to);
  const gpa = avg(tests), cgpa = avg(all);
  const dream = DREAMS.find((d) => d.id === s.dream) || null, prog = dream ? dreamProgress(s) : null;
  const carry = openCarryovers(s).map((c) => c.code);
  return {
    name: s.name || 'Student', matric: matricNo(s), dept: s.dept, faculty: FACULTIES[s.faculty]?.name || s.faculty,
    level: levelOf(Math.min(s.day, to)), sem, session: Math.ceil(sem / 2), half: sem % 2 ? 'First' : 'Second', from, to, done: s.day > to,
    tests: tests.map((g, i) => ({ code: `TEST ${i + 1}`, day: g.day, score: g.score, grade: g.grade, points: g.points })),
    gpa, cgpa, standing: degreeClass(cgpa), worth: netWorth(s), carry,
    dream: dream && { name: dream.name, icon: dream.icon, done: !!(s.dreamDone || prog?.done), pct: Math.round((prog?.pct || 0) * 100) },
    clout: cloutTier(s.clout || 0),
  };
}

function wrapText(g, text, x, y, maxW, lh) {
  const words = String(text).split(' '); let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; } else line = t; }
  if (line) g.fillText(line, x, y);
  return y + lh;
}

export function resultSlipCanvas(d) {
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), F = (w, px) => `${w} ${px}px "Bricolage Grotesque", system-ui, sans-serif`;
  // Paper with a green frame, a guilloche-like pattern and a game watermark.
  g.fillStyle = '#0b5a35'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fbf6e9'; g.beginPath(); g.roundRect(40, 40, W - 80, H - 80, 26); g.fill();
  g.save(); g.beginPath(); g.roundRect(40, 40, W - 80, H - 80, 26); g.clip();
  g.strokeStyle = 'rgba(11,90,53,0.06)'; g.lineWidth = 2;
  for (let i = 0; i < 60; i++) { g.beginPath(); for (let x = 0; x <= W; x += 20) { const y = 520 + i * 26 + Math.sin(x / 70 + i) * 14; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.translate(W / 2, H / 2 + 120); g.rotate(-0.5); g.fillStyle = 'rgba(11,90,53,0.06)'; g.font = F(900, 120); g.textAlign = 'center';
  g.fillText('GAME RESULT', 0, 0); g.font = F(800, 48); g.fillText('NOT AN OFFICIAL DOCUMENT', 0, 70); g.restore();
  g.textAlign = 'left';
  // Header: game crest (an open book over a green shield) and title.
  g.fillStyle = '#0b5a35'; g.beginPath(); g.moveTo(110, 95); g.lineTo(210, 95); g.lineTo(210, 175); g.quadraticCurveTo(160, 230, 110, 175); g.closePath(); g.fill();
  g.fillStyle = '#f6b800'; g.beginPath(); g.moveTo(125, 130); g.quadraticCurveTo(145, 118, 160, 132); g.quadraticCurveTo(175, 118, 195, 130); g.lineTo(195, 165); g.quadraticCurveTo(175, 155, 160, 168); g.quadraticCurveTo(145, 155, 125, 165); g.closePath(); g.fill();
  g.fillStyle = '#0b5a35'; g.font = F(800, 50); g.fillText('UNIABUJA LIFE', 240, 140);
  g.fillStyle = '#6b4a33'; g.font = F(600, 28); g.fillText('The University of Abuja campus life game', 240, 182);
  g.fillStyle = '#2a1206'; g.font = F(800, 64); g.fillText('Statement of Result', 100, 320);
  g.fillStyle = '#6b4a33'; g.font = F(600, 30);
  g.fillText(`${d.half} Semester · Session ${d.session} · Days ${d.from}–${d.to}${d.done ? '' : ' (in progress)'}`, 100, 368);
  g.fillStyle = '#0b5a35'; g.fillRect(100, 398, W - 200, 5);
  // Student details.
  const rows = [['Name', d.name], ['Matric No.', d.matric], ['Department', d.dept], ['Faculty', d.faculty], ['Level', `${d.level} Level`]];
  rows.forEach(([k, v], i) => {
    const y = 466 + i * 58;
    g.fillStyle = '#6b4a33'; g.font = F(600, 28); g.fillText(k, 100, y);
    g.fillStyle = '#2a1206'; g.font = F(700, 34); g.fillText(String(v).length > 34 ? String(v).slice(0, 33) + '…' : v, 360, y);
  });
  // Results table.
  let y = 790;
  g.fillStyle = '#0b5a35'; g.beginPath(); g.roundRect(100, y, W - 200, 62, 12); g.fill();
  g.fillStyle = '#fff'; g.font = F(700, 27); [['Assessment', 124], ['Day', 450], ['Score', 590], ['Grade', 735], ['Points', 862]].forEach(([t, x]) => g.fillText(t, x, y + 41));
  y += 62;
  const list = d.tests.length ? d.tests.slice(0, 8) : [{ code: 'No tests written yet', day: '—', score: '—', grade: '—', points: '—' }];
  list.forEach((r, i) => {
    g.fillStyle = i % 2 ? 'rgba(11,90,53,0.05)' : 'rgba(255,255,255,0.6)'; g.fillRect(100, y, W - 200, 58);
    g.fillStyle = r.grade === 'F' ? '#b91c1c' : '#2a1206'; g.font = F(600, 30);
    g.fillText(r.code, 124, y + 39); g.fillText(String(r.day), 450, y + 39); g.fillText(r.score === '—' ? '—' : r.score + '%', 590, y + 39);
    g.font = F(800, 30); g.fillText(r.grade, 750, y + 39); g.font = F(600, 30); g.fillText(String(r.points), 885, y + 39);
    y += 58;
  });
  // Summary boxes.
  y += 34;
  const box = (x, w, label, value, color = '#2a1206') => {
    g.fillStyle = '#fff'; g.strokeStyle = 'rgba(11,90,53,0.35)'; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, w, 150, 18); g.fill(); g.stroke();
    g.fillStyle = '#6b4a33'; g.font = F(600, 26); g.fillText(label, x + 24, y + 44);
    g.fillStyle = color; const v = String(value); g.font = F(800, v.length > 12 ? 38 : 56); g.fillText(v, x + 24, y + 112);
  };
  const third = (W - 200 - 40) / 3;
  box(100, third, 'Semester GPA', d.gpa === null ? '—' : d.gpa.toFixed(2));
  box(100 + third + 20, third, 'CGPA', d.cgpa === null ? '—' : d.cgpa.toFixed(2), '#0b5a35');
  box(100 + (third + 20) * 2, third, 'Net worth', money(d.worth));
  y += 214;
  g.fillStyle = '#2a1206'; g.font = F(700, 36); g.fillText(`Standing: ${d.standing}`, 100, y); y += 58;
  g.font = F(600, 32); g.fillStyle = d.carry.length ? '#b91c1c' : '#15803d';
  y = wrapText(g, d.carry.length ? `Carryovers: ${d.carry.join(', ')}` : 'Carryovers: None 🎉', 100, y, W - 200, 44);
  g.fillStyle = '#2a1206';
  if (d.dream) {
    g.font = F(700, 32);
    y = wrapText(g, `Dream: ${d.dream.icon} ${d.dream.name} · ${d.dream.done ? 'ACHIEVED ✅' : `${d.dream.pct}% there`}`, 100, y, W - 200, 44);
  }
  g.font = F(600, 30); g.fillStyle = '#6b4a33'; g.fillText(`Clout: ${d.clout}`, 100, y); y += 40;
  // Stamp and signature, both obviously part of the game, just under the results.
  const sy = Math.min(1560, Math.max(y + 130, 1380));
  g.save(); g.translate(820, sy); g.rotate(-0.18); g.strokeStyle = d.carry.length ? 'rgba(185,28,28,0.75)' : 'rgba(21,128,61,0.8)'; g.lineWidth = 6;
  g.beginPath(); g.arc(0, 0, 105, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(0, 0, 88, 0, Math.PI * 2); g.stroke();
  g.fillStyle = g.strokeStyle; g.textAlign = 'center'; g.font = F(800, d.carry.length ? 24 : 26); g.fillText(d.carry.length ? 'CARRYOVER' : d.cgpa === null ? 'FRESHER' : d.cgpa >= 4.5 ? 'FIRST CLASS' : d.cgpa >= 1 ? 'PASSED' : 'PROBATION', 0, 10);
  g.font = F(700, 14); g.fillText('UNIABUJA LIFE · GAME', 0, 44); g.restore();
  g.strokeStyle = '#2a1206'; g.lineWidth = 3; g.beginPath(); g.moveTo(110, sy + 30); g.bezierCurveTo(170, sy - 30, 200, sy + 60, 260, sy); g.bezierCurveTo(300, sy - 40, 320, sy + 40, 380, sy + 10); g.stroke();
  g.fillStyle = '#6b4a33'; g.font = F(600, 24); g.fillText('Registrar (in-game)', 110, sy + 70);
  // A big, friendly challenge in the empty space for status viewers.
  g.fillStyle = '#0b5a35'; g.font = F(900, 54); g.textAlign = 'center';
  g.fillText(d.cgpa === null ? 'Fresher on campus 🎒' : `CGPA ${d.cgpa.toFixed(2)} · ${d.standing}`, W / 2, Math.min(1720, sy + 200)); g.textAlign = 'left';
  // Footer: where to play.
  g.fillStyle = '#0b5a35'; g.beginPath(); g.roundRect(80, 1752, W - 160, 112, 20); g.fill();
  g.fillStyle = '#fff'; g.font = F(800, 30); g.textAlign = 'center'; g.fillText('Can you beat my CGPA? Play free:', W / 2, 1800); g.fillStyle = '#f6b800'; g.font = F(800, 30); g.fillText(GAME_URL, W / 2, 1840);
  return c;
}
export const resultSlipImage = (d) => new Promise((ok) => resultSlipCanvas(d).toBlob(ok, 'image/png'));
export function shareText(d) {
  const cg = d.cgpa === null ? 'no results yet' : `CGPA ${d.cgpa.toFixed(2)} (${d.standing})`;
  return `My UniAbuja Life result: ${cg}, net worth ${money(d.worth)}${d.dream?.done ? `, dream achieved: ${d.dream.name}` : ''} 🎓 Can you beat me? https://${GAME_URL}`;
}
