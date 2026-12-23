// The campus map, drawn as an illustrated plan: grass with dry patches, red-earth verges,
// roads, paved walkways, trees and buildings with shadows. Used by the corner minimap and the
// phone Map. The still parts are painted once and cached; only people and routes are redrawn.
import * as THREE from 'three';

export const mapColor = (L) => (L.kind === 'gate' ? '#f8fafc' : `#${new THREE.Color(L.roof).getHexString()}`);
const shadeHex = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return `#${c.getHexString()}`; };
// The whole campus fits in a square this wide, centred here.
export const MAP_SPAN = 264, MAP_CENTRE = { x: 0, z: -5 };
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
  const F = world.fence, gx = world.locations.find((l) => l.id === 'gate')?.x ?? 0;
  g.fillStyle = '#efe4c8';
  rect(F.minX - 0.5, F.maxZ - 0.5, gx - 9, F.maxZ + 0.5); rect(gx + 9, F.maxZ - 0.5, F.maxX + 0.5, F.maxZ + 0.5);
  rect(F.minX - 0.5, F.minZ - 0.5, F.minX + 0.5, F.maxZ + 0.5); rect(F.maxX - 0.5, F.minZ - 0.5, F.maxX + 0.5, F.maxZ + 0.5); rect(F.minX - 0.5, F.minZ - 0.5, F.maxX + 0.5, F.minZ + 0.5);
  // Roads with red-earth verges: polylines with round joints.
  const lines = [...Object.values(world.roads), [[-200, 104], [200, 104]]];
  const stroke = (w, col) => { g.strokeStyle = col; g.lineWidth = w * sx; g.lineCap = 'round'; g.lineJoin = 'round'; for (const pts of lines) { g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke(); } };
  stroke(11.2, '#b8683f'); stroke(8, '#3d4046');
  if (sx > 1.2) { g.setLineDash([sx * 4, sx * 4]); g.lineWidth = Math.max(1, sx * 0.4); g.strokeStyle = '#f2c14e'; for (const pts of lines) { g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke(); } g.setLineDash([]); }
  // Walkways.
  g.strokeStyle = '#d2c1ae'; g.lineCap = 'butt';
  for (const p of world.paths || []) { g.lineWidth = (p.w || 3) * sx; g.beginPath(); g.moveTo(X(p.a.x), Z(p.a.z)); g.lineTo(X(p.b.x), Z(p.b.z)); g.stroke(); }
  // Trees: a shadow on the ground and a raised crown.
  const lift = (h) => h * Math.max(0.5, sx * 0.55); // how far up a height of h metres is drawn
  for (const t of world.trees || []) {
    const r = Math.max(1.4, sx * (t.palm ? 1.2 : 1.8)), x0 = X(t.x), z0 = Z(t.z), up = lift(t.palm ? 5 : 3.5);
    g.fillStyle = 'rgba(20,50,20,0.28)'; g.beginPath(); g.ellipse(x0 + r * 0.5, z0 + r * 0.2, r * 1.05, r * 0.75, 0, 0, 7); g.fill();
    if (sx > 1.2) { g.strokeStyle = '#6b4a2b'; g.lineWidth = Math.max(1, sx * 0.35); g.beginPath(); g.moveTo(x0, z0); g.lineTo(x0, z0 - up); g.stroke(); }
    g.fillStyle = t.palm ? '#3f8f32' : '#356f27'; g.beginPath(); g.arc(x0, z0 - up, r, 0, 7); g.fill();
    g.fillStyle = t.palm ? '#5fb04a' : '#4f8f34'; g.beginPath(); g.arc(x0 - r * 0.2, z0 - up - r * 0.2, r * 0.72, 0, 7); g.fill();
  }
  // Buildings as raised blocks: shadow, front wall with windows, side wall and roof.
  // Drawn back to front so nearer buildings overlap the ones behind.
  const order = [...world.locations].sort((a, b) => a.z - b.z);
  for (const L of order) {
    const x0 = X(L.x - L.w / 2), x1 = X(L.x + L.w / 2), zt = Z(L.z - L.d / 2), zb = Z(L.z + L.d / 2);
    if (L.kind === 'field' || L.kind === 'square') {
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3f8f3a' : '#4fa647'; g.fillRect(x0 + (i * (x1 - x0)) / 8, zt, (x1 - x0) / 8 + 0.5, zb - zt); }
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1; g.strokeRect(x0 + 1.5, zt + 1.5, x1 - x0 - 3, zb - zt - 3);
      const st = lift(3); g.fillStyle = '#15803d'; g.fillRect(x0, zt - st, x1 - x0, st); g.fillStyle = '#e5e7eb'; g.fillRect(x0, zt - st * 0.5, x1 - x0, st * 0.18);
      continue;
    }
    const h = lift(L.kind === 'gate' ? 4 : L.top || L.h), side = h * 0.35;
    const roof = mapColor(L), wall = L.kind === 'gate' ? '#e2e8f0' : L.color || '#e5e7eb';
    // Shadow falls to the south-east.
    g.fillStyle = 'rgba(10,30,15,0.28)';
    g.beginPath(); g.moveTo(x0, zb); g.lineTo(x1, zb); g.lineTo(x1 + h * 0.6, zb + h * 0.25); g.lineTo(x1 + h * 0.6, zt + h * 0.25); g.lineTo(x1, zt); g.closePath(); g.fill();
    // East side wall.
    g.fillStyle = shadeHex(wall, 0.72);
    g.beginPath(); g.moveTo(x1, zb); g.lineTo(x1, zt); g.lineTo(x1 + side, zt - h); g.lineTo(x1 + side, zb - h); g.closePath(); g.fill();
    // Front (south) wall with rows of windows.
    g.fillStyle = shadeHex(wall, 0.92);
    g.beginPath(); g.moveTo(x0, zb); g.lineTo(x1, zb); g.lineTo(x1 + side, zb - h); g.lineTo(x0 + side, zb - h); g.closePath(); g.fill();
    if (h > 6 && L.kind !== 'gate') {
      const floors = Math.max(1, Math.round((L.top || L.h) / 3.5) - 1), fw = x1 - x0;
      g.fillStyle = 'rgba(40,60,75,0.65)';
      for (let f = 0; f < floors; f++) {
        const y = zb - (h * (f + 0.55)) / (floors + 0.6), off = side * ((zb - y) / h);
        for (let wx = x0 + fw * 0.08; wx < x1 - fw * 0.06; wx += Math.max(4, fw / 9)) g.fillRect(wx + off, y - h * 0.12 / (floors * 0.5 + 0.5), Math.max(1.5, fw / 22), Math.max(1.5, h * 0.22 / (floors + 1)));
      }
    }
    // Roof with a light edge.
    g.fillStyle = roof;
    g.beginPath(); g.roundRect(x0 + side, zt - h, x1 - x0, zb - zt, Math.max(1, sx)); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = Math.max(1, sx * 0.5);
    g.beginPath(); g.roundRect(x0 + side + 0.5, zt - h + 0.5, x1 - x0 - 1, zb - zt - 1, Math.max(1, sx)); g.stroke();
    L._mapLift = { h, side };
  }
  if (labels) {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const L of world.locations) {
      const name = shortName(L.name), fs = Math.round(Math.max(11, Math.min(18, sx * 7.5)));
      g.font = `700 ${fs}px ${MAP_FONT}`;
      const up = L._mapLift ? L._mapLift.h + Math.max(8, sx * 3) : 0, lx = X(L.x) + (L._mapLift?.side || 0);
      g.strokeStyle = 'rgba(8,30,18,0.9)'; g.lineWidth = 5; g.strokeText(name, lx, Z(L.z - L.d / 2) - up + Math.max(8, sx * 3) + 2);
      g.fillStyle = '#fff'; g.fillText(name, lx, Z(L.z - L.d / 2) - up + Math.max(8, sx * 3) + 2);
    }
  }
  cache.set(key, c);
  return c;
}
const SHORT = { 'Freshfoods247 & Mini Mart': 'Mini Mart', 'PEACE ICT Centre': 'PEACE ICT', 'TETFund Lecture Halls': 'TETFund', 'Faculty of Veterinary Medicine': 'Vet Med',
  'Faculty of Health Sciences': 'Health Sci.', 'Cue & Play Spot': 'Cue & Play', 'Convocation Square': 'Convocation Sq.', 'Campus Keke Park': 'Keke Park', 'Outside Keke Park': 'Outside Park',
  'Central Mosque': 'Mosque', 'University Medical Centre': 'Medical Centre', 'Adem Baba Hostel': 'Adem Baba' };
export const shortName = (n) => SHORT[n] || n.replace('Faculty of ', '').replace(' Hostel', '').replace('Old Girls', 'OG').replace('New Girls', 'NG').replace('Old Boys', 'OB').replace('New Boys', 'NB').replace('International', 'Intl').replace('Postgraduate', 'PG').replace('Environmental Sciences', 'Env. Sci.').replace('Management Sciences', 'Mgt. Sci.').replace('University ', '').replace('Social Sciences', 'Soc. Sci.').replace(' Building', '').replace('Sports Complex', 'Sports').replace('Health Centre', 'Health');

// Doors, the highlighted building, your route, other people and you.
export function paintMap(g, W, H, X, Z, world, { labels = false, highlight = null, route = [], npcs = [], player }) {
  g.drawImage(base(W, H, X, Z, world, labels), 0, 0);
  const sx = X(1) - X(0), dr = Math.max(1.6, sx * 0.9);
  if (highlight) {
    const L = highlight;
    g.strokeStyle = '#fde047'; g.lineWidth = Math.max(2, sx); g.beginPath();
    const lf = L._mapLift || { h: 0, side: 0 };
    g.roundRect(X(L.x - L.w / 2) - 2 + lf.side, Z(L.z - L.d / 2) - 2 - lf.h, L.w * sx + 4, (Z(L.z + L.d / 2) - Z(L.z - L.d / 2)) + 4, 3); g.stroke();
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
  for (const n of npcs) if (!n.aboard && n.mesh.visible) { g.fillStyle = '#fff'; g.beginPath(); g.arc(X(n.mesh.position.x), Z(n.mesh.position.z), Math.max(1.2, sx * 0.55), 0, 7); g.fill(); }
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
  const W = mm.width, S = W / MAP_SPAN, O = MAP_SPAN / 2;
  paintMap(mctx, W, W, (x) => (x - MAP_CENTRE.x + O) * S, (z) => (z - MAP_CENTRE.z + O) * S, world, { npcs, player });
}
