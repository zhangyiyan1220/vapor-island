import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, cyl } from '../core/geometry.js';
import { mulberry32 } from '../core/textures.js';

export function createGrassTuft({ seed = 1, scale = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'grass-tuft';
  const rand = mulberry32(seed);
  const count = 6 + Math.floor(rand() * 5);

  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const spread = rand() * 0.34 * scale;
    const height = (0.55 + rand() * 0.7) * scale;
    const blade = mesh(cyl(0.006, 0.055 * scale, height, 6), i % 2 ? M.leaf : M.leafMint, {
      x: Math.cos(angle) * spread,
      y: height / 2,
      z: Math.sin(angle) * spread,
      rx: (rand() - 0.5) * 0.5,
      rz: (rand() - 0.5) * 0.5,
      cast: false
    });
    group.add(blade);
  }

  return group;
}
