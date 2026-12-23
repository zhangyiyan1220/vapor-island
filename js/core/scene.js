import * as THREE from 'three';

export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#8f88b0');
  scene.fog = new THREE.FogExp2('#b6aecb', 0.00072);
  return scene;
}
