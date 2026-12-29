// Synthesised sound effects and background ambience (Web Audio, no audio files to load).
// Browsers only allow sound after the first tap or key press, so everything waits for that.
const KEY = 'uniabuja-sound';
let ctx = null, master = null, noise = null, muted = false, wanted = null, current = null;
try { muted = localStorage.getItem(KEY) === 'off'; } catch { /* storage may be blocked */ }

function ready() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.7; master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function unlock() { if (ready() && wanted && !current) ambience(wanted); }
export const isMuted = () => muted;
export function setMuted(m) {
  muted = m; try { localStorage.setItem(KEY, m ? 'off' : 'on'); } catch { /* ignore */ }
  if (master) master.gain.setTargetAtTime(m ? 0 : 0.7, ctx.currentTime, 0.05);
}

function tone(freq, dur, { type = 'sine', vol = 0.15, at = 0, to = null } = {}) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function burst(dur, { freq = 1000, q = 1, vol = 0.2, at = 0, type = 'bandpass' } = {}) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + at, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master); src.start(t, Math.random()); src.stop(t + dur + 0.02);
}

let lastStep = 0;
export const sfx = {
  step(surface = 'hard') {
    if (!ctx || performance.now() - lastStep < 120) return; lastStep = performance.now();
    if (surface === 'soft') burst(0.07, { freq: 500, q: 0.8, vol: 0.12, type: 'lowpass' });
    else burst(0.05, { freq: 1500 + Math.random() * 500, q: 1.5, vol: 0.14 });
  },
  // A short double "peep peep" from a car or keke.
  horn() { for (const at of [0, 0.22]) { tone(415, 0.14, { type: 'square', vol: 0.035, at }); tone(523, 0.14, { type: 'square', vol: 0.03, at }); } },
  click() { tone(880, 0.05, { vol: 0.05 }); },
  door() { tone(140, 0.35, { type: 'sawtooth', vol: 0.05, to: 90 }); burst(0.12, { freq: 180, vol: 0.25, at: 0.3, type: 'lowpass' }); },
  coin() { tone(988, 0.09, { type: 'square', vol: 0.05 }); tone(1319, 0.2, { type: 'square', vol: 0.05, at: 0.08 }); },
  spend() { tone(660, 0.09, { type: 'triangle', vol: 0.08 }); tone(440, 0.16, { type: 'triangle', vol: 0.08, at: 0.08 }); },
  done() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, { vol: 0.07, at: i * 0.07 })); },
  bad() { tone(196, 0.25, { type: 'sawtooth', vol: 0.05 }); },
  talk() { for (let i = 0; i < 4; i++) tone(220 + Math.random() * 180, 0.07, { type: 'triangle', vol: 0.05, at: i * 0.08 }); },
  powerOff() { tone(220, 0.5, { type: 'sawtooth', vol: 0.06, to: 55 }); },
  powerOn() { tone(110, 0.4, { type: 'square', vol: 0.03, to: 440 }); },
  // OPay-style credit alert: two bright bell dings with a shimmer.
  bankAlert() {
    for (const [f, at] of [[1568, 0], [2093, 0.13]]) { tone(f, 0.5, { vol: 0.09, at }); tone(f * 2.01, 0.25, { vol: 0.025, at }); tone(f * 3, 0.12, { type: 'triangle', vol: 0.012, at }); }
  },
  // WhatsApp-style message pop.
  whistle() { for (const at of [0, 0.24]) { tone(2350, 0.18, { type: 'square', vol: 0.05, at, to: 2650 }); tone(2480, 0.18, { type: 'triangle', vol: 0.09, at, to: 2300 }); } },
  waPop() { tone(380, 0.07, { vol: 0.12, to: 1150 }); tone(1500, 0.05, { vol: 0.03, at: 0.05 }); },
  // Your heart, when you are afraid.
  heart() { for (const at of [0, .85, 1.7]) { tone(62, .16, { vol: .3, at, to: 42 }); tone(54, .2, { vol: .22, at: at + .24, to: 36 }); } },
  // NEPA takes light: a heavy electrical buzz, a crackle and the hum dying away.
  nepaOut() {
    if (!ctx || muted) return;
    tone(100, 1.1, { type: 'sawtooth', vol: 0.09, to: 38 }); tone(50, 1.3, { type: 'square', vol: 0.05, to: 25 });
    for (let i = 0; i < 6; i++) burst(0.05, { freq: 3000 + Math.random() * 3000, q: 2, vol: 0.12, at: Math.random() * 0.5 });
    burst(0.35, { freq: 120, vol: 0.3, at: 0.9, type: 'lowpass' });
  },
  // "UP NEPA!": the light comes back and the whole hostel shouts.
  nepaBack() { tone(110, 0.4, { type: 'square', vol: 0.03, to: 440 }); burst(1.2, { freq: 900, q: 0.7, vol: 0.14, at: 0.15 }); burst(0.9, { freq: 1500, q: 0.9, vol: 0.06, at: 0.35 }); },
  // A goal: the referee's whistle and the crowd roars.
  knock() { for (const at of [0, .19, .38]) { tone(190, .09, { type: 'triangle', vol: .3, at, to: 90 }); burst(.05, { freq: 420, vol: .35, at, type: 'lowpass' }); } },
  cheer() { tone(2600, 0.25, { type: 'square', vol: 0.04 }); tone(2400, 0.2, { type: 'square', vol: 0.04, at: 0.3 }); burst(1.6, { freq: 800, q: 0.6, vol: 0.22, at: 0.1 }); burst(1.2, { freq: 1400, q: 0.8, vol: 0.1, at: 0.4 }); },
  // Low energy: a slow heartbeat.
  heartbeat() { tone(62, 0.12, { vol: 0.16, to: 45 }); tone(58, 0.14, { vol: 0.11, at: 0.24, to: 42 }); },
};

// Background beds: hostel/cafeteria chatter, library hum, sports crowd, outdoor birds, generator.
const BEDS = {
  chatter: { freq: 450, q: 1.2, vol: 0.035, lfo: 0.3 },
  busy: { freq: 600, q: 0.9, vol: 0.06, lfo: 0.5, clink: true },
  quiet: { freq: 180, q: 0.5, vol: 0.012, lfo: 0.05 },
  crowd: { freq: 900, q: 0.6, vol: 0.06, lfo: 0.15 },
  outdoor: { freq: 2500, q: 0.4, vol: 0.006, lfo: 0.1, birds: true },
  street: { freq: 300, q: 0.5, vol: 0.03, lfo: 0.2, horn: true },
};
export const BED_FOR = { hostel: 'chatter', faculty: 'chatter', library: 'quiet', cafeteria: 'busy', health: 'quiet', senate: 'quiet', sug: 'chatter', sports: 'crowd', gate: 'street', keke: 'street', lodge: 'street', campus: 'outdoor' };

export function ambience(kind, { generator = false } = {}) {
  wanted = kind;
  if (!ctx) return;
  if (current) { const c = current; c.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3); setTimeout(() => { c.stop(); }, 1200); current = null; }
  const bed = BEDS[kind]; if (!bed) return;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), gain = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
  src.buffer = noise; src.loop = true; f.type = 'bandpass'; f.frequency.value = bed.freq; f.Q.value = bed.q;
  gain.gain.value = 0.0001; gain.gain.setTargetAtTime(bed.vol, ctx.currentTime, 0.6);
  lfo.frequency.value = bed.lfo; depth.gain.value = bed.vol * 0.6; lfo.connect(depth).connect(gain.gain);
  src.connect(f).connect(gain).connect(master); src.start(); lfo.start();
  let hum = null;
  if (generator) { hum = ctx.createOscillator(); const hg = ctx.createGain(), lp = ctx.createBiquadFilter(); hum.type = 'sawtooth'; hum.frequency.value = 52; lp.type = 'lowpass'; lp.frequency.value = 220; hg.gain.value = 0.025; hum.connect(lp).connect(hg).connect(gain); hum.start(); }
  const timer = setInterval(() => {
    if (muted || document.hidden) return;
    if (bed.clink && Math.random() < 0.5) tone(2200 + Math.random() * 1500, 0.08, { vol: 0.015 });
    if (bed.birds && Math.random() < 0.35) { const b = 2400 + Math.random() * 1600; tone(b, 0.09, { vol: 0.02, to: b * 1.3 }); tone(b * 1.1, 0.08, { vol: 0.015, at: 0.12, to: b * 0.9 }); }
    if (bed.horn && Math.random() < 0.08) tone(420, 0.25, { type: 'square', vol: 0.012 });
  }, 900);
  current = { gain, stop() { clearInterval(timer); try { src.stop(); lfo.stop(); hum?.stop(); } catch { /* already stopped */ } } };
}

// ---------- Ambient layers ----------
// Extra loops mixed on top of the bed by distance: shuttle and keke engines near the parks,
// crowd chatter near the bukka, and soft Afro lo-fi beats in your own room.
const layers = {};
function makeEngine() {
  const g = ctx.createGain(); g.gain.value = 0;
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), ld = ctx.createGain();
  o.type = 'sawtooth'; o.frequency.value = 42; o2.type = 'square'; o2.frequency.value = 63; lp.type = 'lowpass'; lp.frequency.value = 260;
  lfo.frequency.value = 7; ld.gain.value = 4; lfo.connect(ld).connect(o.frequency);
  const og = ctx.createGain(); og.gain.value = 0.5; o2.connect(og);
  o.connect(lp); og.connect(lp); lp.connect(g).connect(master); o.start(); o2.start(); lfo.start();
  const timer = setInterval(() => { if (!muted && !document.hidden && g.gain.value > 0.003 && Math.random() < 0.12) tone(420 + Math.random() * 60, 0.22, { type: 'square', vol: g.gain.value * 0.5 }); }, 700);
  return { g, stop() { clearInterval(timer); o.stop(); o2.stop(); lfo.stop(); } };
}
function makeCrowd() {
  const g = ctx.createGain(); g.gain.value = 0;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), ld = ctx.createGain();
  src.buffer = noise; src.loop = true; f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 1.4;
  lfo.frequency.value = 0.7; ld.gain.value = 250; lfo.connect(ld).connect(f.frequency);
  src.connect(f).connect(g).connect(master); src.start(); lfo.start();
  // Voices: short formant blips, a laugh now and then, pots clanging at the bukka.
  const timer = setInterval(() => {
    if (muted || document.hidden || g.gain.value < 0.003) return;
    const v = g.gain.value;
    for (let i = 0; i < 3; i++) if (Math.random() < 0.6) tone(160 + Math.random() * 220, 0.08, { type: 'triangle', vol: v * 0.9, at: i * 0.11 });
    if (Math.random() < 0.15) for (let i = 0; i < 4; i++) tone(320 - i * 20, 0.07, { type: 'triangle', vol: v * 0.8, at: i * 0.09 });
    if (Math.random() < 0.12) tone(1800 + Math.random() * 900, 0.1, { vol: v * 0.5 });
  }, 600);
  return { g, stop() { clearInterval(timer); src.stop(); lfo.stop(); } };
}
// A tiny step sequencer: 82 BPM, swung hats, log-drum style bass, Rhodes-ish chords through a low-pass, vinyl crackle.
function makeLofi() {
  const g = ctx.createGain(); g.gain.value = 0;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; lp.connect(g).connect(master);
  const note = (freq, dur, at, { type = 'triangle', vol = 0.1, to = null } = {}) => {
    const o = ctx.createOscillator(), e = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(freq, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + dur);
    e.gain.setValueAtTime(0.0001, at); e.gain.exponentialRampToValueAtTime(vol, at + 0.015); e.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(e).connect(lp); o.start(at); o.stop(at + dur + 0.05);
  };
  const hit = (dur, freq, vol, at, type = 'highpass') => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain(); s.buffer = noise; f.type = type; f.frequency.value = freq; e.gain.setValueAtTime(vol, at); e.gain.exponentialRampToValueAtTime(0.0001, at + dur); s.connect(f).connect(e).connect(lp); s.start(at, Math.random()); s.stop(at + dur + 0.02); };
  const CHORDS = [[220, 261.6, 329.6, 392], [146.8, 174.6, 220, 261.6], [196, 246.9, 293.7, 349.2], [261.6, 329.6, 392, 493.9]]; // Am7 Dm7 G7 Cmaj7
  const step = 60 / 82 / 4; let next = ctx.currentTime + 0.1, n = 0;
  const timer = setInterval(() => {
    if (g.gain.value < 0.002 && g.gain.value !== 0) return;
    while (next < ctx.currentTime + 0.25) {
      const s = n % 16, bar = Math.floor(n / 16) % 4, at = next + (s % 2 ? step * 0.18 : 0);
      if (s === 0 || s === 7 || s === 10) note(55, 0.35, at, { type: 'sine', vol: 0.55, to: 40 }); // kick
      if (s === 4 || s === 12) hit(0.18, 1800, 0.25, at, 'bandpass'); // snare
      if (s % 2 === 0) hit(0.04, 7000, 0.06, at); // hats
      if (s === 3 || s === 11 || s === 14) note(CHORDS[bar][0] / 2, 0.3, at, { type: 'sine', vol: 0.3, to: CHORDS[bar][0] / 2.6 }); // log drum
      if (s === 0 || s === 8) for (const f of CHORDS[bar]) note(f, step * 7, at, { vol: 0.045 });
      if (Math.random() < 0.3) hit(0.01, 3000, 0.03, at + Math.random() * step); // vinyl crackle
      next += step; n++;
    }
  }, 90);
  return { g, stop() { clearInterval(timer); } };
}
// ---------- Club music ----------
// Four original grooves, made note by note: amapiano, afrobeats, highlife, and the slow choir for Dorime.
let clubBox = null;
function makeClub() {
  const g = ctx.createGain(), lp = ctx.createBiquadFilter(); g.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 9000; lp.connect(g).connect(master);
  const note = (freq, dur, at, { type = 'sine', vol = 0.1, to = null, attack = 0.008 } = {}) => { const o = ctx.createOscillator(), e = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(freq, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + Math.min(dur, 0.14)); e.gain.setValueAtTime(0.0001, at); e.gain.exponentialRampToValueAtTime(vol, at + attack); e.gain.exponentialRampToValueAtTime(0.0001, at + dur); o.connect(e).connect(lp); o.start(at); o.stop(at + dur + 0.05); };
  const hit = (dur, freq, vol, at, type = 'highpass') => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain(); s.buffer = noise; f.type = type; f.frequency.value = freq; e.gain.setValueAtTime(vol, at); e.gain.exponentialRampToValueAtTime(0.0001, at + dur); s.connect(f).connect(e).connect(lp); s.start(at, Math.random()); s.stop(at + dur + 0.02); };
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  const G = {
    amapiano: { bpm: 113, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [50, 53, 57, 60], [52, 55, 59, 62]], step(s, bar, C, at, d) { if (s % 4 === 0) note(120, 0.22, at, { vol: 0.5, to: 45 }); hit(0.045, 8000, s % 4 === 2 ? 0.12 : 0.05, at); if ([3, 6, 7, 10, 14].includes(s)) note(hz(C[0] - 24 + (s === 7 ? 3 : s === 14 ? -2 : 0)), 0.34, at, { type: 'triangle', vol: 0.55, to: hz(C[0] - 27) }); if (s === 4 || s === 12) hit(0.12, 1700, 0.16, at, 'bandpass'); if (s === 2 || s === 9) for (const n of C) note(hz(n), d * 3, at, { type: 'triangle', vol: 0.05 }); if (bar % 2 && [0, 3, 6, 11].includes(s)) note(hz(C[(s * 3) % 4] + 12), 0.2, at, { vol: 0.07 }); } },
    afrobeats: { bpm: 103, chords: [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]], step(s, bar, C, at, d) { if ([0, 3, 8, 11].includes(s)) note(110, 0.2, at, { vol: 0.5, to: 44 }); if ([3, 6, 12].includes(s)) hit(0.09, 2100, 0.2, at, 'bandpass'); if (s % 2 === 0) hit(0.035, 7500, 0.07, at); if ([0, 6, 10].includes(s)) note(hz(C[0] - 12), 0.3, at, { type: 'triangle', vol: 0.4 }); if ([2, 5, 8, 13].includes(s)) note(hz(C[(s + bar) % 4] + 12), 0.16, at, { type: 'square', vol: 0.028 }); if (s === 0) for (const n of C.slice(1)) note(hz(n), d * 12, at, { vol: 0.045, attack: 0.05 }); } },
    highlife: { bpm: 118, chords: [[53, 57, 60, 65], [58, 62, 65, 70], [48, 52, 55, 60], [53, 57, 60, 65]], step(s, bar, C, at) { if (s === 0 || s === 8 || s === 11) note(115, 0.18, at, { vol: 0.42, to: 48 }); if ([0, 3, 6, 10, 12].includes(s)) note(1900, 0.04, at, { type: 'square', vol: 0.03 }); hit(0.03, 7000, s % 2 ? 0.03 : 0.07, at); if (s % 2 === 0) note(hz(C[[0, 2, 1, 3, 2, 1, 3, 2][s / 2]] + 12), 0.2, at, { type: 'triangle', vol: 0.1 }); if ([0, 4, 7, 12].includes(s)) note(hz(C[s === 7 ? 2 : 0] - 12), 0.26, at, { type: 'triangle', vol: 0.38 }); } },
    dorime: { bpm: 72, chords: [[50, 57, 62, 65], [46, 53, 58, 62], [43, 55, 58, 62], [45, 52, 57, 61]], step(s, bar, C, at, d) { if (s === 0) { for (const n of C) for (const [k, v] of [[1, 0.05], [1.004, 0.04], [2, 0.018]]) note(hz(n) * k, d * 17, at, { type: 'sawtooth', vol: v * 0.55, attack: 0.35 }); note(70, 0.9, at, { vol: 0.6, to: 36 }); } if (s === 8 || s === 14) note(66, 0.5, at, { vol: 0.4, to: 38 }); const tune = [[74, 0, 3], [77, 4, 3], [76, 8, 6]], other = [[70, 0, 5], [69, 6, 2], [67, 8, 6]]; for (const [n, on, len] of bar % 2 ? other : tune) if (s === on) { note(hz(n), d * len, at, { type: 'triangle', vol: 0.12, attack: 0.08 }); note(hz(n - 12), d * len, at, { type: 'sine', vol: 0.12, attack: 0.08 }); } if (s === 12) note(hz(86), 1.6, at, { vol: 0.04 }); } },
  };
  let style = 'amapiano', next = ctx.currentTime + 0.1, n = 0;
  const timer = setInterval(() => {
    if (document.hidden) { next = ctx.currentTime + 0.1; return; } const S = G[style], d = 60 / S.bpm / 4; if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
    while (next < ctx.currentTime + 0.28) { const s = n % 16, bar = Math.floor(n / 16); S.step(s, bar, S.chords[bar % 4], next, d); next += d; n++; }
  }, 90);
  return { g, lp, play(k) { if (G[k] && k !== style) { style = k; n = 0; } }, stop() { clearInterval(timer); g.disconnect(); } };
}
// style: which groove, or null for silence. Outside the door only the bass comes through.
// `outside` can also be how clear it is, in hertz: a neighbour's music through a wall.
export function clubMusic(style, level = 1, outside = false) {
  if (!ctx) return;
  if (!style || level <= 0.01) { if (clubBox) { const b = clubBox; clubBox = null; b.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25); setTimeout(() => b.stop(), 1400); } return; }
  clubBox ??= makeClub(); clubBox.play(style); clubBox.g.gain.setTargetAtTime(level * 0.34, ctx.currentTime, 0.4); clubBox.lp.frequency.setTargetAtTime(typeof outside === 'number' ? outside : outside ? 260 : 9000, ctx.currentTime, 0.2);
}
const MAKERS = { engine: makeEngine, crowd: makeCrowd, lofi: makeLofi };
// mix: { engine: 0..1, crowd: 0..1, lofi: 0..1 }. Layers start lazily and stop when silent for a while.
export function setLayers(mix) {
  if (!ctx) return;
  const MAX = { engine: 0.035, crowd: 0.05, lofi: 0.06 };
  for (const name of Object.keys(MAKERS)) {
    const v = Math.max(0, Math.min(1, mix[name] || 0)) * MAX[name];
    let L = layers[name];
    if (!L && v > 0.001) L = layers[name] = MAKERS[name]();
    if (!L) continue;
    L.g.gain.setTargetAtTime(v, ctx.currentTime, 0.5);
    if (v <= 0.001) { L.idle = (L.idle || 0) + 1; if (L.idle > 40) { L.stop(); delete layers[name]; } } else L.idle = 0;
  }
}
