// A shadow is standing at the school gate. Six questions decide who it is, then it steps into the light as your
// student. The questions and the scoring are in story-quiz.js; main.js takes the answer into the sign-up.
import './story-start.css';
import { STORY, QUESTIONS, whoAreYou, introduce, dressFor } from './story-quiz.js';

export function openStory({ esc, icon, draw, sound = () => {}, done, skip, leave }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = Object.assign(document.createElement('section'), { id: 'story' }); el.setAttribute('aria-label', 'Start your story');
  el.innerHTML = '<header><button type="button" data-s="back" aria-label="Back">‹</button><div class="st-bar" role="progressbar" aria-valuemin="0" aria-label="Your story"><i></i></div><button type="button" data-s="skip">Skip</button></header><div class="st-scene"><div class="st-light" aria-hidden="true"></div><div class="st-figure" aria-hidden="true"></div></div><div class="st-card" aria-live="polite"></div>';
  document.body.append(el);
  const card = el.querySelector('.st-card'), figure = el.querySelector('.st-figure'), bar = el.querySelector('.st-bar i');
  const picks = [], shown = STORY.map((v) => Math.floor(Math.random() * v.length)); let at = -1, gender = '', me = null, look = null, modest = false, waving = 0, seed = 0;
  // The same seed is the same person, so changing the clothes never changes the face.
  const dress = () => { let n = seed; look = dressFor(gender, me.traits, () => { n = (n * 1664525 + 1013904223) % 4294967296; return n / 4294967296; }, modest); };
  const another = () => { seed = Math.floor(Math.random() * 4294967296); dress(); };
  const shade = dressFor('male', ['neat', 'neat'], () => .4);
  const paint = (wave) => { if (el.isConnected) draw(figure, look || shade, look ? .12 : 0, 'body', { h: Math.max(150, figure.clientHeight), transparent: true, wave }); };
  const fresh = () => paint();
  addEventListener('resize', fresh);
  function close() { cancelAnimationFrame(waving); removeEventListener('resize', fresh); el.remove(); }
  function wave() { cancelAnimationFrame(waving); if (calm) return paint(); const t0 = performance.now(); let last = 0; const go = (now) => { const t = (now - t0) / 1000; if (!el.isConnected || t > 2.8) return paint(); if (now - last > 33) { last = now; paint(t); } waving = requestAnimationFrame(go); }; waving = requestAnimationFrame(go); }
  const button = (key, text, small = '', cls = '') => `<button type="button" class="${cls}" data-s="${key}"><span>${text}</span>${small ? `<small>${esc(small)}</small>` : ''}</button>`;
  function show() {
    const part = Math.max(0, Math.min(1, at < 0 ? 0 : (at + (at > QUESTIONS ? 1 : 0)) / (QUESTIONS + 1))); bar.style.width = part * 100 + '%'; bar.parentElement.setAttribute('aria-valuemax', QUESTIONS + 1); bar.parentElement.setAttribute('aria-valuenow', Math.max(0, at));
    el.classList.toggle('lit', at > QUESTIONS); el.classList.toggle('asking', at >= 0 && at < QUESTIONS); el.querySelector('header [data-s="skip"]').hidden = at > QUESTIONS;
    if (at < 0) card.innerHTML = `<h2 tabindex="-1">A new student is standing at the gate.</h2><p>Nobody knows who they are yet. Answer ${QUESTIONS} questions and we’ll find out together.</p>${button('go', 'Start the story', '', 'main')}${button('skip', 'I’ll choose everything myself', '', 'quiet')}`;
    else if (at < QUESTIONS) { const [pic, q, answers] = STORY[at][shown[at]]; card.innerHTML = `<div class="st-q">${icon(pic)}<h2 tabindex="-1">${esc(q)}</h2></div><div class="st-answers">${answers.map(([a], i) => button('a' + i, esc(a), '', picks[at]?.[0] === shown[at] && picks[at][1] === i ? 'chosen' : '')).join('')}</div><footer><span>${at + 1} of ${QUESTIONS}</span><button type="button" data-s="new">🔄 New question</button></footer>`; }
    else if (at === QUESTIONS) card.innerHTML = `<h2 tabindex="-1">Something is moving in the light…</h2><p>Is your student male or female? This can’t be changed later.</p><div class="st-two">${button('male', 'Male')}${button('female', 'Female')}</div>`;
    else { const who = introduce(me); card.innerHTML = `<small class="st-kick">So this is you</small><h2 tabindex="-1">${esc(who.title)}</h2><p>${esc(who.line)}<br><b>${esc(who.dream)}</b></p><div class="st-two">${button('look', '🎲 Another look')}${button('modest', gender === 'female' ? `🧕 Hijab: ${modest ? 'on' : 'off'}` : `🤍 Kaftan & kufi: ${modest ? 'on' : 'off'}`)}</div>${button('yes', 'That’s me!', '', 'main')}${button('edit', 'Change the details', '', 'quiet')}`; }
    card.querySelector('h2')?.focus({ preventScroll: true }); card.scrollTop = 0;
    requestAnimationFrame(fresh); // the card's height decides how much room the figure has
  }
  function reveal() { me = whoAreYou(picks); another(); at = QUESTIONS + 1; show(); setTimeout(wave, 60); sound(); }
  el.onclick = (e) => {
    const s = e.target.closest('[data-s]')?.dataset.s; if (!s) return;
    if (s === 'skip') { close(); return skip(); }
    if (s === 'back') { if (at < 0) { close(); return leave(); } if (at > QUESTIONS) { look = null; } at--; return show(); }
    if (s === 'go') { at = 0; return show(); }
    if (s === 'new') { shown[at] = (shown[at] + 1) % STORY[at].length; return show(); }
    if (/^a\d$/.test(s)) { picks[at] = [shown[at], +s[1]]; at++; return show(); }
    if (s === 'male' || s === 'female') { if (s !== gender) modest = false; gender = s; return reveal(); }
    if (s === 'look') { another(); return wave(); }
    if (s === 'modest') { modest = !modest; dress(); show(); return void setTimeout(wave, 60); }
    if (s === 'yes' || s === 'edit') { close(); done({ gender, look, ...me, edit: s === 'edit' }); }
  };
  show(); requestAnimationFrame(fresh);
  return { close };
}
