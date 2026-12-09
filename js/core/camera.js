import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createCamera(canvas) {
  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.5, 1400);
  camera.position.set(94, 62, 120);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 14, -6);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.7;
  controls.screenSpacePanning = true;
  controls.minDistance = 18;
  controls.maxDistance = 280;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.update();

  return { camera, controls };
}
