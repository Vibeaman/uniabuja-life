// The first thing you say to somebody: friendly, funny or rude. How it lands depends on who they are. Pure.
import { studentBy } from './students.js';
import { mark } from './student-life.js';

export const HELLOS = [{ id: 'friendly', label: '👋 Friendly hello' }, { id: 'funny', label: '😂 Funny hello' }, { id: 'rude', label: '😒 Rude hello' }];
export const INTROS = [{ id: 'friendly', label: '👋 Friendly intro' }, { id: 'funny', label: '😂 Funny intro' }, { id: 'rude', label: '😒 Rude intro' }];
const clamp = (v) => Math.max(0, Math.min(100, v));
const add = (s, k, n) => { s[k] = clamp((s[k] ?? 60) + n); };
const pick = (a, rng) => a[Math.floor(rng() * a.length)];
const WARM = ['How far! You good?', 'Hey! I like your energy.', 'Good to see somebody smiling today.'];
const LAUGH = ['HAHA! Where did you get that one?', 'You’re not serious 😂 I’m stealing that.', 'My lecturer needs to hear this joke.'];
const FLAT = ['…Is that the end of the joke?', 'I’ll laugh later. I promise.', 'Okay. Bye.'];
const SHARP = ['Who raised you?', 'And good morning to you too. Wow.', 'I was having a nice day.'];
// Anybody on campus. `line` is what they were going to say. Returns { say, note, pts } (pts goes to the friendship).
export function greetStranger(s, kind, line, rng = Math.random) {
  if (kind === 'friendly') { add(s, 'social', 6); return { say: line || pick(WARM, rng), note: '+6 Social', pts: 3 }; }
  if (kind === 'funny') {
    if (rng() < .65) { add(s, 'social', 6); add(s, 'fun', 5); return { say: pick(LAUGH, rng), note: '+6 Social, +5 Fun', pts: 4 }; }
    add(s, 'fun', 2); return { say: pick(FLAT, rng), note: '+2 Fun', pts: 0, kind: 'bad' };
  }
  add(s, 'fun', 3); add(s, 'social', -4); return { say: pick(SHARP, rng), note: '+3 Fun, −4 Social', pts: -4, kind: 'bad' };
}
// One of the twenty, the very first time. They remember a rude start.
export function firstHello(s, name, kind) {
  const m = studentBy(name), t = m.temper;
  if (kind === 'friendly') { add(s, 'social', 6); return { say: `Nice to meet you! ${m.hi[0]}`, up: mark(s, name, null, 5), note: '+6 Social' }; }
  if (kind === 'funny') {
    const n = { laugh: 8, hurt: 3, bite: -2 }[t]; add(s, 'fun', 5); if (t === 'laugh') add(s, 'social', 6);
    return { say: { laugh: 'HAHAHA! Who are you?! Sit down, we are friends now.', hurt: '…That was funny. I’m laughing inside.', bite: 'Do I look like I’m laughing?' }[t], up: mark(s, name, t === 'laugh' ? 'laughed' : null, n), note: t === 'laugh' ? '+6 Social, +5 Fun' : '+5 Fun', kind: t === 'bite' ? 'bad' : '' };
  }
  add(s, 'fun', 3); return { say: { laugh: 'Ah! Small person with big mouth. I like you… small.', hurt: 'Oh. …Okay.', bite: 'Say that again. Slowly. Let me hear you well.' }[t], up: mark(s, name, t === 'laugh' ? 'laughed' : 'hurt', { laugh: 1, hurt: -7, bite: -9 }[t]), note: '+3 Fun', kind: t === 'laugh' ? '' : 'bad' };
}
