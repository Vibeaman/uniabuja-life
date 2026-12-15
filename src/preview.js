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
