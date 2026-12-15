// The small corner map on campus.
import * as THREE from 'three';

export const mapColor = (L) => (L.kind === 'gate' ? '#f8fafc' : `#${new THREE.Color(L.roof).getHexString()}`);
export function drawMinimap(mm, mctx, world, npcs, player) {
  const W = mm.width, S = W / 226, O = 113;
  const X = (x) => (x + O) * S, Z = (z) => (z + O) * S;
  mctx.fillStyle = '#5d8a3a'; mctx.fillRect(0, 0, W, W);
  mctx.fillStyle = '#3a3d42';
  mctx.fillRect(X(-4), Z(-100), 8 * S, 203 * S);
  for (const rz of [35, -10, -55]) mctx.fillRect(X(-92), Z(rz - 4), 184 * S, 8 * S);
  mctx.fillRect(0, Z(99), W, 8 * S);
  for (const L of world.locations) {
    mctx.fillStyle = mapColor(L);
    mctx.fillRect(X(L.x - L.w / 2), Z(L.z - L.d / 2), Math.max(2, L.w * S), Math.max(2, L.d * S));
    mctx.fillStyle = '#facc15';
    mctx.fillRect(X(L.doorPoint.x) - 1.5, Z(L.doorPoint.z) - 1.5, 3, 3);
  }
  mctx.fillStyle = '#fff';
  for (const n of npcs) if (n.mesh.visible) mctx.fillRect(X(n.mesh.position.x) - 1, Z(n.mesh.position.z) - 1, 2.5, 2.5);
  mctx.save();
  mctx.translate(X(player.position.x), Z(player.position.z));
  mctx.rotate(-player.rotation.y);
  mctx.fillStyle = '#ef4444'; mctx.strokeStyle = '#fff'; mctx.lineWidth = 1.5;
  mctx.beginPath(); mctx.moveTo(0, 7); mctx.lineTo(-5, -5); mctx.lineTo(5, -5); mctx.closePath(); mctx.fill(); mctx.stroke();
  mctx.restore();
}
