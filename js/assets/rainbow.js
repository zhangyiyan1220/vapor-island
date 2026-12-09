import * as THREE from 'three';
import { mesh, torus } from '../core/geometry.js';
import { createCloud } from './cloud.js';

const COLORS = ['#FF8FA8', '#FFB38A', '#FFE9A8', '#BFD8D0', '#A8C8F0', '#C9B8DC', '#E8BDC5'];

export function createRainbow({ radius = 19, thickness = 0.62 } = {}) {
  const group = new THREE.Group();
  group.name = 'rainbow';
  group.userData.focus = true;

  for (let i = 0; i < COLORS.length; i++) {
    const material = new THREE.MeshBasicMaterial({
      color: COLORS[i],
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const arc = mesh(torus(radius - i * (thickness + 0.16), thickness, 10, 128, Math.PI), material, {
      y: 1.2,
      ry: 0.16,
      cast: false,
      receive: false
    });
    group.add(arc);
  }

  for (const sign of [-1, 1]) {
    const cloud = createCloud({ scale: 1.5, puffs: 7, seed: sign > 0 ? 61 : 62 });
    cloud.position.set(sign * (radius - 1), 1.6, 0);
    group.add(cloud);
  }

  return group;
}
