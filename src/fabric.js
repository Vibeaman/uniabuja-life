import * as THREE from 'three';

const textures = new Map();
// Original procedural motifs inspired by these fabrics, not scanned textiles.
// These are printed on cloth of the garment's own colour; the others have fixed colours.
const seeded = (n) => () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
// Each motif is also drawn across the edges so the cloth repeats without a seam.
const wrap = (g, size, x, y, draw) => { for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) { g.save(); g.translate(x + dx, y + dy); draw(); g.restore(); } };
const blob = (g, r, rnd) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, k = r * (.7 + rnd() * .5); g.lineTo(Math.cos(a) * k, Math.sin(a) * k); } g.closePath(); g.fill(); };
const MOTIFS = {
  stripes(g) { g.fillStyle = 'rgba(20,20,30,.72)'; for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 13); },
  check(g) { g.fillStyle = 'rgba(15,15,25,.42)'; for (let i = 0; i < 256; i += 32) { g.fillRect(i, 0, 14, 256); g.fillRect(0, i, 256, 14); } g.fillStyle = 'rgba(15,15,25,.35)'; for (let i = 22; i < 256; i += 32) { g.fillRect(i, 0, 2, 256); g.fillRect(0, i, 256, 2); } },
  polka(g) { g.fillStyle = 'rgba(15,15,25,.62)'; for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { g.beginPath(); g.ellipse(x * 32 + (y % 2) * 16, y * 32 + 16, 5, 7, 0, 0, 7); g.fill(); } },
  floral(g) { const r = seeded(7); for (let i = 0; i < 26; i++) wrap(g, 256, r() * 256, r() * 256, () => { const c = i % 3; g.fillStyle = ['rgba(120,10,50,.75)', 'rgba(255,205,90,.95)', 'rgba(255,255,255,.95)'][c]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(Math.cos(k * 1.257) * 8, Math.sin(k * 1.257) * 10, 6.5, 0, 7); g.fill(); } g.fillStyle = c === 1 ? '#7c2d12' : '#f6c945'; g.beginPath(); g.arc(0, 0, 4.5, 0, 7); g.fill(); }); },
  tiedye(g) { for (let r = 180; r > 0; r -= 12) { g.fillStyle = ['rgba(255,255,255,.85)', 'rgba(255,170,60,.5)', 'rgba(70,40,190,.5)', 'rgba(20,150,170,.45)'][(r / 12) % 4]; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * Math.PI / 20, k = r * (1 + .1 * Math.sin(a * 7 + r)); g.lineTo(128 + Math.cos(a) * k, 128 + Math.sin(a) * k); } g.fill(); } },
  camo(g) { const r = seeded(21); for (const c of ['rgba(20,25,10,.55)', 'rgba(255,240,190,.4)', 'rgba(60,40,15,.5)']) { g.fillStyle = c; for (let i = 0; i < 13; i++) wrap(g, 256, r() * 256, r() * 256, () => { const q = seeded(i * 77 + 5); g.scale(1.5, .8); blob(g, 21, q); }); } },
  leopard(g) { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) wrap(g, 256, x * 32 + (y % 2) * 16 + ((x * 7 + y * 5) % 5) - 2, y * 32 + 16, () => { g.fillStyle = 'rgba(110,60,15,.6)'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,12,5,.9)'; g.lineWidth = 5; for (const a of [0, 2.2, 4.3]) { g.beginPath(); g.arc(0, 0, 9, a + x, a + x + 1.4); g.stroke(); } }); },
  lace(g) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,.95)'; g.fillStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.5; for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) { g.beginPath(); g.arc(x + 16, y + 16, 14, 0, 7); g.stroke(); for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + 16 + Math.cos(k * 1.047) * 7, y + 16 + Math.sin(k * 1.047) * 7, 3, 3, 0, 0, 7); g.fill(); } } },
  kampala(g) { const r = seeded(3); for (let i = 0; i < 9; i++) wrap(g, 256, r() * 256, r() * 256, () => { for (let k = 34; k > 3; k -= 8) { g.strokeStyle = (k / 2) % 2 ? 'rgba(255,255,255,.9)' : 'rgba(20,15,60,.7)'; g.lineWidth = 4; g.beginPath(); for (let j = 0; j <= 24; j++) { const a = j * Math.PI / 12, q = k * (1 + .13 * Math.sin(a * 8)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); } }); },
  // The gold lion heads of isiagu cloth, simplified.
  lion(g) { for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) wrap(g, 256, x * 42.67 + (y % 2) * 21.3, y * 42.67 + 21, () => { g.scale(.56, .66); g.fillStyle = '#e9b93a'; for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(Math.cos(k * .628) * 13, Math.sin(k * .628) * 15, 6, 0, 7); g.fill(); } g.fillStyle = '#ffdf80'; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill(); g.fillStyle = '#4a2505'; for (const s of [-4, 4]) { g.beginPath(); g.arc(s, -2, 2, 0, 7); g.fill(); } g.fillRect(-3, 4, 6, 2.5); }); },
  ghana(g) { for (const [c, o] of [['rgba(200,30,40,.8)', 0], ['rgba(30,60,170,.75)', 18]]) { g.fillStyle = c; for (let i = o; i < 256; i += 42) { g.fillRect(i, 0, 9, 256); g.fillRect(0, i, 256, 9); } } },
  kente(g) { const C = ['#d4a017', '#166534', '#b91c1c', '#111827']; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = C[(x + y) % 4]; g.fillRect(x * 32, y * 32, 32, 32); g.fillStyle = C[(x + y + 1) % 4]; if ((x + y) % 2) for (let k = 3; k < 32; k += 10) g.fillRect(x * 32, y * 32 + k, 32, 5); else { g.fillRect(x * 32 + 9, y * 32 + 9, 14, 14); } } },
};
export function fabricTexture(pattern, base = '#ffffff') {
  if (!pattern) return null;
  const key = MOTIFS[pattern] ? pattern + base : pattern;
  if (textures.has(key)) return textures.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d');
  if (MOTIFS[pattern]) {
    canvas.width = canvas.height = 256; g.fillStyle = base; g.fillRect(0, 0, 256, 256); MOTIFS[pattern](g);
  } else if (pattern === 'ankara') {
    g.fillStyle = '#e87924'; g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 32) for (let x = 0; x < 128; x += 32) {
      g.fillStyle = '#312e81'; g.beginPath(); g.moveTo(x + 16, y + 2); g.lineTo(x + 30, y + 16); g.lineTo(x + 16, y + 30); g.lineTo(x + 2, y + 16); g.closePath(); g.fill();
      g.fillStyle = '#fde68a'; g.beginPath(); g.arc(x + 16, y + 16, 5, 0, Math.PI * 2); g.fill();
    }
  } else if (pattern === 'adire') {
    g.fillStyle = '#312e81'; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#bfdbfe'; g.lineWidth = 3;
    for (let y = 16; y < 128; y += 32) for (let x = 16; x < 128; x += 32) {
      g.beginPath(); g.arc(x, y, 10, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.stroke();
    }
  } else {
    g.fillStyle = '#9f1239'; g.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 16) {
      g.fillStyle = '#fbbf24'; g.fillRect(x, 0, 4, 128);
      g.fillStyle = '#fef3c7'; g.fillRect(x + 6, 0, 2, 128);
    }
    g.fillStyle = 'rgba(255,255,255,.16)';
    for (let y = 0; y < 128; y += 8) g.fillRect(0, y, 128, 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  textures.set(key, texture);
  return texture;
}
