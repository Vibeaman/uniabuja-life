import { setExpression } from './face.js';
import * as THREE from 'three';
import { makeCharacter, applyCharacterAppearance, animateEmote, resetEmote } from './character.js';

// One reusable renderer, on demand; previews do not add another animation loop.
let renderer, avatarScene, avatar, avatarCamera;
export function renderPreview(container, scene, camera, { h = 190, bg = 0x0b1220, transparent = false } = {}) {
  if (!container) return;
  renderer ??= new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(Math.max(80, container.clientWidth), h);
  renderer.setClearColor(bg, transparent ? 0 : 1);
  renderer.domElement.setAttribute('aria-label', '3D preview');
  if (container.firstChild !== renderer.domElement || container.childNodes.length > 1) container.replaceChildren(renderer.domElement);
  renderer.render(scene, camera);
}
export function drawAvatarPreview(container, appearance, rotation = 0, focus = 'body', opts = {}) {
  if (!avatarScene) {
    avatarScene = new THREE.Scene();
    avatarScene.add(new THREE.HemisphereLight(0xffffff, 0xada09a, 1.95));
    const light = new THREE.DirectionalLight(0xfff0df, 2.3);
    light.position.set(3, 4, 4); avatarScene.add(light);
    const rim = new THREE.DirectionalLight(0xffe3bc, 2.1);
    rim.position.set(-3, 3, -4); avatarScene.add(rim);
    avatar = makeCharacter(); avatarScene.add(avatar);
    avatarCamera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
    avatarCamera.position.set(0, 1.4, 4.7); avatarCamera.lookAt(0, 1.2, 0);
  }
  applyCharacterAppearance(avatar, appearance);
  setExpression(avatar,opts.expression);
  avatar.rotation.y = rotation;
  resetEmote(avatar);
  // Rest the weight on one foot in the fitting mirror.
  const { armL, armR, legL, legR } = avatar.userData.limbs;
  armL.rotation.x = .075; armR.rotation.x = .14;
  avatar.userData.joints.elbowR.rotation.x = -.38;
  legL.rotation.z = -.044; legR.rotation.z = .022; legL.rotation.y = -.19; legR.rotation.y = .1;
  if (opts.wave != null) animateEmote(avatar, 'wave', opts.wave);
  // Body view shows the whole character; face view is a close-up of the head.
  const h = avatar.userData.body?.rig.scale.y || 1;
  const aspect = Math.max(80, container.clientWidth) / (opts.h || 190);
  if (focus === 'face') {
    const wide = appearance.hair === 'afro' || appearance.hat === 'gele';
    const distance = Math.max(wide ? 1.06 : .89, (wide ? .74 : .56) / aspect);
    avatarCamera.position.set(0, 1.85*h, distance*h);
    avatarCamera.lookAt(0, (wide ? 1.89 : 1.825)*h, 0);
  }
  else if (focus === 'id') { avatarCamera.position.set(0, 1.86 * h, 1.61*h); avatarCamera.lookAt(0, 1.74 * h, 0); } // passport photo
  else if (focus === 'accessories') {
    avatarCamera.position.set(0,1.54*h,2.07*h); avatarCamera.lookAt(0,1.48*h,0);
  } else { avatarCamera.position.set(0, 1.28, 4); avatarCamera.lookAt(0, 1.17, 0); }
  avatarCamera.aspect = aspect;
  avatarCamera.updateProjectionMatrix();
  renderPreview(container, avatarScene, avatarCamera, opts);
}

// Face photos for chats, posts and the ladder: rendered once per person, then cached as images.
let pRenderer, pScene, pChar, pCam;
const portraits = new Map();
export function portraitURL(key, appearance, size = 112) {
  if (portraits.has(key)) return portraits.get(key);
  try {
    if (!pRenderer) {
      pRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      pRenderer.setPixelRatio(1); pRenderer.setSize(size, size); pRenderer.setClearColor(0x000000, 0);
      pScene = new THREE.Scene();
      pScene.add(new THREE.HemisphereLight(0xffffff, 0x64748b, 2.6));
      const l = new THREE.DirectionalLight(0xffffff, 2.2); l.position.set(2, 3, 5); pScene.add(l);
      pChar = makeCharacter(); pScene.add(pChar);
      pCam = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
    }
    if (pRenderer.domElement.width !== size || pRenderer.domElement.height !== size) pRenderer.setSize(size, size);
    applyCharacterAppearance(pChar, appearance);
    const h = pChar.userData.body?.rig.scale.y || 1;
    pCam.position.set(0.14, 1.88 * h, 1.24); pCam.lookAt(0, 1.81 * h, 0);
    pRenderer.render(pScene, pCam);
    const url = pRenderer.domElement.toDataURL('image/png');
    portraits.set(key, url);
    return url;
  } catch { return ''; }
}
// Small pictures of one choice on the player's own student: 'body' shows the whole figure, the rest
// zoom in on the part being chosen.
const THUMB = { veil: [[.3, 1.72, 2.5], [0, 1.6, 0], 19], top: [[.35, 1.36, 2.6], [0, 1.27, 0], 23], legs: [[.4, .72, 3.2], [0, .62, 0], 24], feet: [[.75, .42, 1.15], [0, .1, .05], 25], bag: [[0, 1.05, 3.6], [0, 1.02, 0], 26], body: [[0, 1.1, 5.4], [0, .98, 0], 24], head: [[.1, 1.9, 1.5], [0, 1.87, 0], 22], face: [[.05, 1.82, 1.2], [0, 1.8, 0], 17], eyes: [[0, 1.84, .95], [0, 1.835, 0], 12], mouth: [[.06, 1.77, .95], [0, 1.765, 0], 12], nose: [[.32, 1.8, .9], [0, 1.795, .1], 11], ears: [[.55, 1.82, 1], [.03, 1.8, 0], 15] };
let thumbCam;
export function optionThumb(look, view = 'head', w = 120, h = 120, turn = 0) {
  if (!portraitURL('thumb-warm', look, 112)) return '';
  forgetPortrait('thumb-warm');
  const [at, to, fov] = THUMB[view] || THUMB.head;
  thumbCam ??= new THREE.PerspectiveCamera(30, 1, .1, 20);
  applyCharacterAppearance(pChar, view === 'body' ? look : { ...look, height: 'average' });
  // Aim at this student's own head: women and men stand at different heights.
  const k = pChar.userData.body.rig.scale.y, up = view === 'body' ? 1 : k;
  thumbCam.position.set(at[0], at[1] * up, at[2]); thumbCam.lookAt(to[0], to[1] * up, to[2]);
  thumbCam.fov = fov; thumbCam.aspect = w / h; thumbCam.updateProjectionMatrix();
  pChar.rotation.y = turn;
  pRenderer.setSize(w, h); pRenderer.render(pScene, thumbCam);
  pChar.rotation.y = 0;
  return pRenderer.domElement.toDataURL('image/png');
}
// Where a height (in world units) falls in the full-body preview, as a fraction from the top.
export function bodyLine(y) {
  const pitch = Math.atan2(1.17 - 1.28, 4), a = Math.atan2(y - 1.28, 4) - pitch;
  return .5 - Math.tan(a) / Math.tan(19 * Math.PI / 180) / 2;
}
export const forgetPortrait = (key) => portraits.delete(key);
