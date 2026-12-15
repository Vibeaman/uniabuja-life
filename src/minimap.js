// The campus map, drawn as an illustrated plan: grass with dry patches, red-earth verges,
// roads, paved walkways, trees and buildings with shadows. Used by the corner minimap and the
// phone Map. The still parts are painted once and cached; only people and routes are redrawn.
import * as THREE from 'three';

export const mapColor = (L) => (L.kind === 'gate' ? '#f8fafc' : `#${new THREE.Color(L.roof).getHexString()}`);
export const MAP_FONT = "'Bricolage Grotesque Variable', system-ui, sans-serif";

const cache = new Map();
// Repaint labels once the game font has loaded.
if (typeof document !== 'undefined') document.fonts?.ready.then(() => cache.clear());
function base(W, H, X, Z, world, labels) {
  const key = `${W}x${H}:${labels}`;
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const sx = X(1) - X(0), sz = Z(1) - Z(0);
  const rect = (x0, z0, x1, z1) => g.fillRect(X(x0), Z(z0), X(x1) - X(x0), Z(z1) - Z(z0));
  // Ground: the same soft green and dry patches as the 3D campus.
  const step = Math.max(3, Math.round(W / 110));
  for (let py = 0; py < H; py += step) for (let px = 0; px < W; px += step) {
    const x = (px - X(0)) / sx, z = (py - Z(0)) / sz;
    const n = Math.sin(x * 0.045 + Math.sin(z * 0.03) * 2) * 0.5 + Math.sin(z * 0.06 - x * 0.02) * 0.35 + Math.sin((x + z) * 0.11) * 0.15;
    const k = Math.max(-1, Math.min(1, (n - 0.25) * 1.4));
    const col = k > 0 ? [110 + 70 * k, 158 + 22 * k, 74 + 40 * k] : [110 + 14 * k, 158 + 20 * k, 74 + 6 * k];
    g.fillStyle = `rgb(${col.map(Math.round).join(',')})`; g.fillRect(px, py, step, step);
  }
  // Campus wall.
  g.fillStyle = '#efe4c8';
  rect(-110.5, 94.5, -9, 95.5); rect(9, 94.5, 110.5, 95.5); rect(-110.5, -110.5, -109.5, 95.5); rect(109.5, -110.5, 110.5, 95.5); rect(-110.5, -110.5, 110.5, -109.5);
  // Roads with red-earth verges.
  const { z: RZ, half } = world.roads;
  const roads = [[-4, -100, 4, 103], ...RZ.map((rz) => [-half, rz - 4, half, rz + 4]), [-130, 99, 130, 107]];
  g.fillStyle = '#b8683f'; for (const [a, b, c2, d] of roads) { const v = (a === -4 && c2 === 4) ? [a - 1.6, b, c2 + 1.6, d] : [a, b - 1.6, c2, d + 1.6]; rect(...v); }
  g.fillStyle = '#3d4046'; for (const r of roads) rect(...r);
  if (sx > 1.2) {
    g.strokeStyle = '#f2c14e'; g.lineWidth = Math.max(1, sx * 0.4); g.setLineDash([sx * 4, sx * 4]);
    g.beginPath(); g.moveTo(X(0), Z(-100)); g.lineTo(X(0), Z(99)); for (const rz of RZ) { g.moveTo(X(-half), Z(rz)); g.lineTo(X(-4), Z(rz)); g.moveTo(X(4), Z(rz)); g.lineTo(X(half), Z(rz)); } g.moveTo(X(-130), Z(103)); g.lineTo(X(130), Z(103)); g.stroke();
    g.setLineDash([]);
  }
  // Walkways.
  g.fillStyle = '#d2c1ae'; for (const p of world.paths || []) rect(p.minX, p.minZ, p.maxX, p.maxZ);
  // Trees.
  for (const t of world.trees || []) {
    const r = Math.max(1.4, sx * (t.palm ? 1.2 : 1.8));
    g.fillStyle = 'rgba(20,50,20,0.25)'; g.beginPath(); g.ellipse(X(t.x) + r * 0.35, Z(t.z) + r * 0.45, r, r * (sz / sx), 0, 0, 7); g.fill();
    g.fillStyle = t.palm ? '#4b9a3b' : '#3f7d2c'; g.beginPath(); g.ellipse(X(t.x), Z(t.z), r, r * (sz / sx), 0, 0, 7); g.fill();
    if (r > 2.5) { g.fillStyle = 'rgba(190,230,140,0.35)'; g.beginPath(); g.ellipse(X(t.x) - r * 0.3, Z(t.z) - r * 0.3, r * 0.45, r * 0.45 * (sz / sx), 0, 0, 7); g.fill(); }
  }
  // Buildings: a shadow, the roof colour and a light edge.
  const rr = Math.max(1, sx * 1.2);
  for (const L of world.locations) {
    const x0 = X(L.x - L.w / 2), z0 = Z(L.z - L.d / 2), w = Math.max(2, L.w * sx), d = Math.max(2, L.d * sz);
    if (L.kind === 'field') {
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3f8f3a' : '#4fa647'; g.fillRect(x0 + (i * w) / 8, z0, w / 8 + 0.5, d); }
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1; g.strokeRect(x0 + 1.5, z0 + 1.5, w - 3, d - 3);
      continue;
    }
    g.fillStyle = 'rgba(10,30,15,0.32)'; g.beginPath(); g.roundRect(x0 + rr * 1.2, z0 + rr * 1.6, w, d, rr); g.fill();
    g.fillStyle = mapColor(L); g.beginPath(); g.roundRect(x0, z0, w, d, rr); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = Math.max(1, rr * 0.5); g.beginPath(); g.roundRect(x0 + 0.5, z0 + 0.5, w - 1, d - 1, rr); g.stroke();
  }
  if (labels) {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const L of world.locations) {
      const name = shortName(L.name), fs = Math.round(Math.max(11, Math.min(18, sx * 7.5)));
      g.font = `700 ${fs}px ${MAP_FONT}`;
      g.strokeStyle = 'rgba(8,30,18,0.9)'; g.lineWidth = 5; g.strokeText(name, X(L.x), Z(L.z));
      g.fillStyle = '#fff'; g.fillText(name, X(L.x), Z(L.z));
    }
  }
  cache.set(key, c);
  return c;
}
export const shortName = (n) => n.replace('Faculty of ', '').replace(' Hostel', '').replace('Old Girls', 'OG').replace('New Girls', 'NG').replace('Old Boys', 'OB').replace('International', 'Intl').replace('Postgraduate', 'PG').replace('Environmental Sciences', 'Env. Sci.').replace('Management Sciences', 'Mgt. Sci.').replace('University ', '').replace('Social Sciences', 'Soc. Sci.').replace(' Building', '').replace('Sports Complex', 'Sports').replace('Health Centre', 'Health');

// Doors, the highlighted building, your route, other people and you.
export function paintMap(g, W, H, X, Z, world, { labels = false, highlight = null, route = [], npcs = [], player }) {
  g.drawImage(base(W, H, X, Z, world, labels), 0, 0);
  const sx = X(1) - X(0), dr = Math.max(1.6, sx * 0.9);
  if (highlight) {
    const L = highlight;
    g.strokeStyle = '#fde047'; g.lineWidth = Math.max(2, sx); g.beginPath();
    g.roundRect(X(L.x - L.w / 2) - 2, Z(L.z - L.d / 2) - 2, L.w * sx + 4, (Z(L.z + L.d / 2) - Z(L.z - L.d / 2)) + 4, 3); g.stroke();
  }
  for (const L of world.locations) {
    g.fillStyle = '#fff'; g.beginPath(); g.arc(X(L.doorPoint.x), Z(L.doorPoint.z), dr + 1, 0, 7); g.fill();
    g.fillStyle = '#f5b700'; g.beginPath(); g.arc(X(L.doorPoint.x), Z(L.doorPoint.z), dr, 0, 7); g.fill();
  }
  if (route.length && player) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(253,224,71,0.35)'; g.lineWidth = Math.max(6, sx * 3);
    const line = () => { g.beginPath(); g.moveTo(X(player.position.x), Z(player.position.z)); for (const p of route) g.lineTo(X(p.x), Z(p.z)); g.stroke(); };
    line(); g.strokeStyle = '#fde047'; g.lineWidth = Math.max(2, sx); g.setLineDash([sx * 2.5, sx * 2]); line(); g.setLineDash([]);
  }
  for (const n of npcs) if (n.mesh.visible) { g.fillStyle = '#fff'; g.beginPath(); g.arc(X(n.mesh.position.x), Z(n.mesh.position.z), Math.max(1.2, sx * 0.55), 0, 7); g.fill(); }
  if (player) {
    const px = X(player.position.x), pz = Z(player.position.z), k = Math.max(1, sx * 0.9);
    g.fillStyle = 'rgba(239,68,68,0.25)'; g.beginPath(); g.arc(px, pz, 9 * k, 0, 7); g.fill();
    g.save(); g.translate(px, pz); g.rotate(-player.rotation.y);
    g.fillStyle = '#ef4444'; g.strokeStyle = '#fff'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, 7 * k); g.lineTo(-5 * k, -5 * k); g.lineTo(0, -2.5 * k); g.lineTo(5 * k, -5 * k); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
}

export function drawMinimap(mm, mctx, world, npcs, player) {
  const W = mm.width, S = W / 226, O = 113;
  paintMap(mctx, W, W, (x) => (x + O) * S, (z) => (z + O) * S, world, { npcs, player });
}
