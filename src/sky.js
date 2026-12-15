// Sky colour, sun and street lamps through the day.
import * as THREE from 'three';
import { clamp } from './game.js';

const SKY = [[0, '#0b1026'], [5, '#0b1026'], [6.3, '#f4a261'], [8, '#8ecae6'], [17, '#8ecae6'], [18.6, '#f28c5b'], [20, '#0b1026'], [24, '#0b1026']].map(([h, c]) => [h, new THREE.Color(c)]);
const skyCol = new THREE.Color();
const sunDir = new THREE.Vector3();
export function updateLighting({ scene, hemi, sun, world }, h, focus, power = true) {
  for (let i = 0; i < SKY.length - 1; i++) {
    const [h0, c0] = SKY[i], [h1, c1] = SKY[i + 1];
    if (h >= h0 && h <= h1) { skyCol.copy(c0).lerp(c1, (h - h0) / (h1 - h0)); break; }
  }
  scene.background = skyCol;
  scene.fog.color.copy(skyCol);
  const t = ((h - 6) / 12) * Math.PI, el = Math.sin(t);
  const day = clamp(el * 1.6, 0, 1);
  hemi.intensity = 0.35 + 0.65 * day;
  if (el > 0) {
    sun.intensity = 2.2 * clamp(el * 1.5, 0, 1);
    sun.color.set(el < 0.25 ? 0xffc38a : 0xffffff);
    sunDir.set(Math.cos(t), Math.max(el, 0.15), 0.45).normalize();
  } else {
    sun.intensity = 0.3;
    sun.color.set(0x8fa8ff);
    sunDir.set(0.3, 1, 0.5).normalize();
  }
  sun.position.copy(focus).addScaledVector(sunDir, 110);
  sun.target.position.copy(focus);
  // Street lamps light up at night, unless NEPA has taken light.
  world.lampMat.emissiveIntensity = day < 0.3 && power ? 3 : 0;
}
