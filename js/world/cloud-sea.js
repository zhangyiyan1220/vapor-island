import * as THREE from 'three';
import { M } from '../core/materials.js';
import { shadowize } from '../core/geometry.js';
import { mulberry32 } from '../core/textures.js';
import { createCloud } from '../assets/cloud.js';
import { registerUpdate } from '../core/animation.js';
import { getSettings } from '../core/performance.js';

function cloudSeaTexture() {
  const size = 256; // 从 512 降低到 256，节省内存
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(8842);

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#F6E4E8');
  grad.addColorStop(0.5, '#FFF4EF');
  grad.addColorStop(1, '#EAD9E4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 100; i++) { // 从 160 减少到 100
    const x = rand() * size;
    const y = rand() * size;
    const r = 24 + rand() * 90;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const bright = rand() > 0.4;
    g.addColorStop(0, bright ? 'rgba(255,252,250,0.55)' : 'rgba(232,206,216,0.36)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5, 5);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createCloudSea() {
  const perf = getSettings();
  const group = new THREE.Group();
  group.name = 'cloud-sea';

  const seaMat = new THREE.MeshStandardMaterial({
    color: '#FFF6F2',
    map: cloudSeaTexture(),
    roughness: 0.98,
    metalness: 0,
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
    side: THREE.DoubleSide
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800, 1, 1), seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -28;
  sea.receiveShadow = false;
  group.add(sea);

  const rand = mulberry32(9123);
  const driftClouds = new THREE.Group();
  driftClouds.name = 'cloud-sea-puffs';
  const cloudCount = perf.cloudCount;

  for (let i = 0; i < cloudCount; i++) {
    const x = (rand() - 0.5) * 1100;
    const z = (rand() - 0.5) * 1100;
    const cloud = createCloud({
      scale: 3.2 + rand() * 5.6,
      puffs: 3 + Math.floor(rand() * 3),
      seed: 1200 + i,
      tint: i % 6 === 0 ? 'pink' : 'cream'
    });
    cloud.position.set(x, -24 + rand() * 8, z);
    cloud.scale.multiplyScalar(0.8 + rand() * 0.7);
    cloud.userData.drift = 0.25 + rand() * 0.6;
    cloud.userData.phase = rand() * Math.PI * 2;
    driftClouds.add(cloud);
  }
  shadowize(driftClouds, false, false);
  group.add(driftClouds);

  registerUpdate((dt, elapsed) => {
    for (const cloud of driftClouds.children) {
      cloud.position.x += cloud.userData.drift * dt;
      cloud.position.y += Math.sin(elapsed * 0.25 + cloud.userData.phase) * dt * 0.12;
      if (cloud.position.x > 560) cloud.position.x = -560;
    }
  }, -9);

  return group;
}
