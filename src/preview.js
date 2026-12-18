import * as THREE from 'three';
import { makeCharacter, applyCharacterAppearance } from './character.js';

// One reusable renderer, on demand; previews do not add another animation loop.
let renderer, avatarScene, avatar, avatarCamera;
export function renderPreview(container, scene, camera, { h = 190, bg = 0x0b1220 } = {}) {
  if (!container) return;
  renderer ??= new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(Math.max(80, container.clientWidth), h);
  renderer.setClearColor(bg, 1);
  renderer.domElement.setAttribute('aria-label', '3D preview');
  container.replaceChildren(renderer.domElement);
  renderer.render(scene, camera);
}
export function drawAvatarPreview(container, appearance, rotation = 0, focus = 'body', opts = {}) {
  if (!avatarScene) {
    avatarScene = new THREE.Scene();
    avatarScene.add(new THREE.HemisphereLight(0xffffff, 0x64748b, 2.5));
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(3, 4, 5); avatarScene.add(light);
    avatar = makeCharacter(); avatarScene.add(avatar);
    avatarCamera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
    avatarCamera.position.set(0, 1.4, 4.7); avatarCamera.lookAt(0, 1.2, 0);
  }
  applyCharacterAppearance(avatar, appearance);
  avatar.rotation.y = rotation;
  // Body view shows the whole character; face view is a close-up of the head.
  const h = avatar.userData.body?.rig.scale.y || 1;
  if (focus === 'face') { avatarCamera.position.set(0, 1.98 * h, 1.35); avatarCamera.lookAt(0, 1.9 * h, 0); }
  else if (focus === 'id') { avatarCamera.position.set(0, 1.86 * h, 2.05); avatarCamera.lookAt(0, 1.74 * h, 0); } // passport photo
  else { avatarCamera.position.set(0, 1.4, 4.7); avatarCamera.lookAt(0, 1.2, 0); }
  avatarCamera.aspect = Math.max(80, container.clientWidth) / (opts.h || 190);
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
    applyCharacterAppearance(pChar, appearance);
    const h = pChar.userData.body?.rig.scale.y || 1;
    pCam.position.set(0.14, 1.88 * h, 1.24); pCam.lookAt(0, 1.84 * h, 0);
    pRenderer.render(pScene, pCam);
    const url = pRenderer.domElement.toDataURL('image/png');
    portraits.set(key, url);
    return url;
  } catch { return ''; }
}
export const forgetPortrait = (key) => portraits.delete(key);
