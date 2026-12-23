import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, sphere, shadowize } from '../core/geometry.js';
import { mulberry32 } from '../core/textures.js';

export function createCloud({ scale = 1, puffs = 8, seed = 1, tint = 'cream' } = {}) {
  const group = new THREE.Group();
  group.name = 'cloud';
  const rand = mulberry32(seed);
  const material = tint === 'pink' ? M.cloudShade : M.cloud;
  const accent = tint === 'pink' ? M.cloud : M.cloudShade;

  for (let i = 0; i < puffs; i++) {
    const angle = (i / puffs) * Math.PI * 2 + rand() * 0.5;
    const spread = (0.35 + rand() * 0.85) * scale;
    const radius = (2.4 + rand() * 3.2) * scale;
    const puff = mesh(sphere(radius, 24, 16), i % 4 === 0 ? accent : material, {
      x: Math.cos(angle) * spread * 4,
      y: (rand() - 0.45) * 1.8 * scale,
      z: Math.sin(angle) * spread * 3.2
    });
    puff.scale.set(1.35, 0.62 + rand() * 0.16, 1.15);
    group.add(puff);
  }

  const core = mesh(sphere(4.6 * scale, 32, 20), material);
  core.scale.set(1.7, 0.58, 1.3);
  group.add(core);

  shadowize(group, false, false);
  return group;
}
