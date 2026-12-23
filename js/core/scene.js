import * as THREE from 'three';
import { getSettings } from './performance.js';

export function createScene() {
  const perf = getSettings();
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#8f88b0');
  scene.fog = new THREE.FogExp2('#b6aecb', perf.fogDensity);
  return scene;
}

export function updateSceneFog(scene) {
  const perf = getSettings();
  if (scene.fog) {
    scene.fog.density = perf.fogDensity;
  }
}
