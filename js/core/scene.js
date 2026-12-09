import * as THREE from 'three';

export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#8f88b0');
  scene.fog = new THREE.FogExp2('#a7a6c4', 0.0018);
  return scene;
}
