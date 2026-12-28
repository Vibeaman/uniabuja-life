// The car turning on its stand in the Cars app.
import * as THREE from 'three';
import { makeCar } from './car-models.js';
import { renderPreview } from './preview.js';
let scene, car, camera;
export function drawCar(box, angle = 0.65) {
  if (!box) return;
  if (!scene) {
    scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight(0xffffff, 0x9bb3a8, 1.9));
    const l = new THREE.DirectionalLight(0xffffff, 2.6); l.position.set(5, 8, 6); scene.add(l);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3, 0.12, 40), new THREE.MeshStandardMaterial({ color: '#d9ebe2', roughness: 0.9 })); stand.position.y = -0.07; scene.add(stand);
  }
  if (car) scene.remove(car); // its parts are shared with the campus, so nothing is thrown away
  car = makeCar(box.dataset.car, box.dataset.paint); car.rotation.y = angle; scene.add(car);
  camera = new THREE.PerspectiveCamera(30, Math.max(120, box.clientWidth) / 190, 0.1, 50); camera.position.set(0, 2.6, 9); camera.lookAt(0, 0.65, 0);
  renderPreview(box, scene, camera, { bg: 0xeef7f1 });
}
