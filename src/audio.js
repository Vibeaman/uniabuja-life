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
  click() { tone(880, 0.05, { vol: 0.05 }); },
  door() { tone(140, 0.35, { type: 'sawtooth', vol: 0.05, to: 90 }); burst(0.12, { freq: 180, vol: 0.25, at: 0.3, type: 'lowpass' }); },
  coin() { tone(988, 0.09, { type: 'square', vol: 0.05 }); tone(1319, 0.2, { type: 'square', vol: 0.05, at: 0.08 }); },
  spend() { tone(660, 0.09, { type: 'triangle', vol: 0.08 }); tone(440, 0.16, { type: 'triangle', vol: 0.08, at: 0.08 }); },
  done() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, { vol: 0.07, at: i * 0.07 })); },
  bad() { tone(196, 0.25, { type: 'sawtooth', vol: 0.05 }); },
  talk() { for (let i = 0; i < 4; i++) tone(220 + Math.random() * 180, 0.07, { type: 'triangle', vol: 0.05, at: i * 0.08 }); },
  powerOff() { tone(220, 0.5, { type: 'sawtooth', vol: 0.06, to: 55 }); },
  powerOn() { tone(110, 0.4, { type: 'square', vol: 0.03, to: 440 }); },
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
