import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, sphere } from '../core/geometry.js';
import { mulberry32 } from '../core/textures.js';
import { ISLAND_RADIUS, edgeRadius } from './terrain.js';

export function createIslandBase() {
  const group = new THREE.Group();
  group.name = 'island-base';
  const rand = mulberry32(91);

  const core = mesh(sphere(78, 64, 40), M.cream, { y: -14 });
  core.scale.set(1.1, 0.12, 1.03);
  group.add(core);

  const lower = mesh(sphere(60, 48, 32), M.creamShade, { y: -22 });
  lower.scale.set(1.15, 0.16, 1.06);
  group.add(lower);

  const tip = mesh(sphere(28, 40, 28), M.cream, { y: -31 });
  tip.scale.set(1.25, 0.62, 1.12);
  group.add(tip);

  for (let i = 0; i < 34; i++) {
    const angle = (i / 34) * Math.PI * 2 + rand() * 0.16;
    const radius = edgeRadius(angle) * (0.86 + rand() * 0.18);
    const size = 8 + rand() * 10;
    const lobe = mesh(sphere(size, 28, 18), i % 5 === 0 ? M.cloudShade : M.cream, {
      x: Math.cos(angle) * radius,
      y: -11 - rand() * 13,
      z: Math.sin(angle) * radius * 0.94
    });
    lobe.scale.set(1.1 + rand() * 0.3, 0.42 + rand() * 0.18, 1.05 + rand() * 0.25);
    group.add(lobe);
  }

  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + rand() * 0.3;
    const radius = edgeRadius(angle) * (0.98 + rand() * 0.03);
    const size = 1.8 + rand() * 2.2;
    const puff = mesh(sphere(size, 20, 14), i % 4 === 0 ? M.cloudShade : M.cream, {
      x: Math.cos(angle) * radius,
      y: 7.2 + rand() * 1.2,
      z: Math.sin(angle) * radius * 0.94
    });
    puff.scale.set(1.3, 0.42, 1.1);
    group.add(puff);
  }

  return group;
}
