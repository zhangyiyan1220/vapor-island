import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, sphere } from '../core/geometry.js';
import { mulberry32 } from '../core/textures.js';

export function createBush({ scale = 1, seed = 1, flowers = true } = {}) {
  const group = new THREE.Group();
  group.name = 'bush';
  const rand = mulberry32(seed);
  const count = 8 + Math.floor(rand() * 5);

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + rand() * 0.4;
    const spread = (0.3 + rand() * 0.9) * scale;
    const radius = (0.55 + rand() * 0.75) * scale;
    const blob = mesh(sphere(radius, 18, 12), i % 3 === 0 ? M.leafMint : (i % 2 ? M.leaf : M.leafDark), {
      x: Math.cos(angle) * spread * 1.6,
      y: radius * 0.72 + rand() * 0.3 * scale,
      z: Math.sin(angle) * spread * 1.6
    });
    blob.scale.set(1.12, 0.86, 1.05);
    group.add(blob);
  }

  if (flowers) {
    for (let i = 0; i < 5; i++) {
      const angle = rand() * Math.PI * 2;
      const petal = mesh(sphere(0.15 * scale, 10, 8), i % 2 ? M.petalPink : M.petalCream, {
        x: Math.cos(angle) * 1.1 * scale,
        y: (0.9 + rand() * 0.5) * scale,
        z: Math.sin(angle) * 1.1 * scale,
        cast: false
      });
      petal.scale.set(1, 0.5, 1);
      group.add(petal);
    }
  }

  return group;
}
