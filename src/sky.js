// Sky colour, sun and street lamps through the day.
import * as THREE from 'three';
import { clamp } from './game.js';

const SKY = [[0, '#0b1026'], [5, '#0b1026'], [6.3, '#f4a261'], [8, '#8ecae6'], [17, '#8ecae6'], [18.6, '#f28c5b'], [20, '#0b1026'], [24, '#0b1026']].map(([h, c]) => [h, new THREE.Color(c)]);
const skyCol = new THREE.Color();
const sunDir = new THREE.Vector3();
const HAZE = new THREE.Color('#f3e7cf'), DUST = new THREE.Color('#dcc9a3'), horizon = new THREE.Color(), top = new THREE.Color();
const day0 = (h) => clamp(Math.sin(((h - 6) / 12) * Math.PI) * 1.6, 0, 1);
let dome = null;
function makeDome(scene) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(480, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 horizon; varying vec3 vP; void main(){ float k = pow(clamp(vP.y, 0.0, 1.0), 0.55); gl_FragColor = vec4(mix(horizon, top, k), 1.0);\n#include <colorspace_fragment>\n}',
  }));
  m.renderOrder = -1; m.frustumCulled = false;
  scene.add(m);
  return m;
}
const POOL = .5;
// A soft ball of light around every lamp head, so a lit road can be seen from far away. One draw.
function streetHalos(heads) {
  const size = 64, pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const r = Math.min(1, Math.hypot(x + .5 - size/2, y + .5 - size/2) / (size/2)), a = (1 - r) ** 2.4;
    pixels.set([255, 236, 190, Math.round(255 * a)], 4 * (y * size + x));
  }
  const map = new THREE.DataTexture(pixels, size, size); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(heads.flat(), 3));
  const halos = new THREE.Points(geometry, new THREE.PointsMaterial({ map, size: 4.2, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
  halos.frustumCulled = false; return halos;
}
// NEPA does not switch off politely. How much of the light is left, `ms` after it went or came back.
const OUT = [1, .15, .9, .3, .05, .6, 0], BACK = [.7, 0, .5, .1, 1, .6, 1];
export const flicker = (on, ms) => { const steps = on ? BACK : OUT, i = Math.floor(ms / 130); return steps[Math.min(i, steps.length - 1)]; };
// A single transparent draw for the whole campus, with no per-lamp shadow passes.
function streetLightPools(targets) {
  const size = 64, pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const r = Math.hypot(x + .5 - size/2, y + .5 - size/2) / (size/2);
    const alpha = Math.max(0, 1 - r*r) ** 3;
    pixels.set([255,255,255,Math.round(255 * alpha)], 4 * (y * size + x));
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  const material = new THREE.MeshBasicMaterial({
    map: texture, color: 0xffc26b, opacity: POOL, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false,
  });
  const plane = new THREE.PlaneGeometry(17,17).rotateX(-Math.PI/2);
  const pools = new THREE.InstancedMesh(plane,material,targets.length);
  const matrix = new THREE.Matrix4();
  // Road junctions sit at y=.14. Keep the glow just above them to avoid flicker.
  targets.forEach(([x,z],i) => pools.setMatrixAt(i,matrix.makeTranslation(x,.145,z)));
  pools.renderOrder = -1;
  return pools;
}

const across = new THREE.Vector3(), along = new THREE.Vector3(), still = new THREE.Vector3();
export function updateLighting({ scene, hemi, sun, world, rain, dust = 0 }, h, focus, power = true, now = null) {
  for (let i = 0; i < SKY.length - 1; i++) {
    const [h0, c0] = SKY[i], [h1, c1] = SKY[i + 1];
    if (h >= h0 && h <= h1) { skyCol.copy(c0).lerp(c1, (h - h0) / (h1 - h0)); break; }
  }
  if (rain) skyCol.lerp(overcast, .76);
  if (dust) skyCol.lerp(DUST, .5 * dust * day0(h));
  // A sky dome: deeper colour overhead, hazy horizon that the fog melts into.
  dome ??= makeDome(scene);
  horizon.copy(skyCol).lerp(HAZE, day0(h) * 0.45);
  top.copy(skyCol).multiplyScalar(day0(h) > 0.5 ? 0.78 : 0.9);
  dome.material.uniforms.top.value.copy(top);
  dome.material.uniforms.horizon.value.copy(horizon);
  dome.position.copy(focus);
  scene.background = horizon;
  scene.fog.color.copy(horizon);
  // The sun moves in small steps, so shadow edges hold still in between.
  const t = ((Math.round(h * 30) / 30 - 6) / 12) * Math.PI, el = Math.sin(t);
  const day = clamp(el * 1.6, 0, 1);
  hemi.intensity = 0.50 + 0.50 * day;
  if (el > 0) {
    sun.intensity = 2.2 * clamp(el * 1.5, 0, 1);
    sun.color.set(el < 0.25 ? 0xffc38a : 0xffffff);
    sunDir.set(Math.cos(t), Math.max(el, 0.15), 0.45).normalize();
  } else {
    sun.intensity = 0.3;
    sun.color.set(0x8fa8ff);
    sunDir.set(0.3, 1, 0.5).normalize();
  }
  if (rain) sun.intensity *= .36;
  if (dust) sun.intensity *= 1 - .2 * dust;
  // Move the shadow map in whole pixels; otherwise every shadow edge crawls as you walk.
  const texel = (sun.shadow.camera.right - sun.shadow.camera.left) / sun.shadow.mapSize.width;
  across.set(0, 1, 0).cross(sunDir).normalize(); along.crossVectors(sunDir, across);
  still.copy(focus);
  for (const side of [across, along]) { const at = focus.dot(side); still.addScaledVector(side, Math.round(at / texel) * texel - at); }
  sun.position.copy(still).addScaledVector(sunDir, 110);
  sun.target.position.copy(still);
  // Street lamps light up at night, unless NEPA has taken light.
  const dusk = 1 - THREE.MathUtils.smoothstep(day, .05, .3);
  const grid = (world.grid ??= { on: power, at: -1e9 });
  if (grid.on !== power) { grid.on = power; grid.at = now ?? -1e9; }
  const mains = flicker(power, now === null ? 1e9 : now - grid.at), glow = mains * dusk;
  world.lampMat.emissiveIntensity = 3 * glow;
  if (glow && !world.lampPools && world.lampTargets?.length) {
    world.lampPools = streetLightPools(world.lampTargets);
    scene.add(world.lampPools);
  }
  if (world.lampPools) {
    world.lampPools.visible = glow > 0;
    world.lampPools.material.opacity = POOL * glow;
  }
  if (world.lampHeads?.length) {
    if (!world.halos) { world.halos = streetHalos(world.lampHeads); scene.add(world.halos); }
    world.halos.visible = glow > 0; world.halos.material.opacity = .85 * glow;
    // Two real lights stand under the two nearest lamps, so people and cars are lit as they pass.
    if (!world.lampLights) { world.lampLights = [0, 1].map(() => new THREE.PointLight(0xffd08a, 0, 17, 1.5)); scene.add(...world.lampLights); }
    if (glow) {
      const near = world.lampHeads.map((p) => [(p[0] - focus.x) ** 2 + (p[2] - focus.z) ** 2, p]).sort((a, b) => a[0] - b[0]);
      // A light fades as its lamp falls behind, so it never jumps.
      const edge = Math.sqrt(near[2]?.[0] ?? 900);
      world.lampLights.forEach((L, i) => { const n = near[i]; if (!n) return; L.position.set(n[1][0], n[1][1] - .4, n[1][2]); L.intensity = 55 * glow * clamp((edge - Math.sqrt(n[0])) / 5, 0, 1); });
    } else for (const L of world.lampLights) L.intensity = 0;
  }
  // Lit windows and the Senate's coloured uplights.
  for (const m of world.nightMats || []) m.emissiveIntensity = m.userData.glow * glow;
}

const overcast = new THREE.Color('#748797');
export function createRain(scene) {
  const points = new Float32Array(420 * 6);
  const geometry = new THREE.BufferGeometry();
  const attr = new THREE.BufferAttribute(points, 3);
  geometry.setAttribute('position', attr);
  const drops = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({
    color: 0xe3f4ff, transparent: true, opacity: .52, depthWrite: false,
  }));
  drops.visible = false;
  drops.frustumCulled = false;
  scene.add(drops);
  return (dt, focus, raining) => {
    drops.visible = raining;
    if (!raining) return;
    drops.position.set(focus.x, 0, focus.z);
    for (let i = 0; i < points.length; i += 6) {
      if (points[i+1] <= 0) {
        points[i] = Math.random() * 30 - 15;
        points[i+1] = 10 + Math.random() * 9;
        points[i+2] = Math.random() * 30 - 15;
      }
      points[i] += dt * 2;
      points[i+1] -= dt * 16;
      points[i+3] = points[i] - .07;
      points[i+4] = points[i+1] + .55;
      points[i+5] = points[i+2];
    }
    attr.needsUpdate = true;
  };
}
