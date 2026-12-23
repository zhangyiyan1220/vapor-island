import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, sphere, shadowize } from '../core/geometry.js';
import { mulberry32 } from '../core/textures.js';
import { ISLANDS } from './world-config.js';
import { islandEdgeRadius } from './terrain.js';

function buildIslandBase(isl) {
  const group = new THREE.Group();
  group.name = `island-base-${isl.id}`;
  const rand = mulberry32(isl.seed);
  const s = isl.radius / 88;
  const oy = isl.yOffset;

  const core = mesh(sphere(78 * s, 64, 40), M.cream, { x: isl.x, y: -14 * s + oy, z: isl.z });
  core.scale.set(1.1, 0.12, 1.03);
  group.add(core);

  const lower = mesh(sphere(60 * s, 48, 32), M.creamShade, { x: isl.x, y: -22 * s + oy, z: isl.z });
  lower.scale.set(1.15, 0.16, 1.06);
  group.add(lower);

  const tip = mesh(sphere(28 * s, 40, 28), M.cream, { x: isl.x, y: -31 * s + oy, z: isl.z });
  tip.scale.set(1.25, 0.62, 1.12);
  group.add(tip);

  const lobeCount = isl.id === 'central' ? 30 : 18;
  for (let i = 0; i < lobeCount; i++) {
    const angle = (i / lobeCount) * Math.PI * 2 + rand() * 0.16;
    const radius = islandEdgeRadius(isl, angle) * (0.86 + rand() * 0.18);
    const size = (8 + rand() * 10) * s;
    const lobe = mesh(sphere(size, 28, 18), i % 5 === 0 ? M.cloudShade : M.cream, {
      x: isl.x + Math.cos(angle) * radius,
      y: (-11 - rand() * 13) * s + oy,
      z: isl.z + Math.sin(angle) * radius * 0.94
    });
    lobe.scale.set(1.1 + rand() * 0.3, 0.42 + rand() * 0.18, 1.05 + rand() * 0.25);
    group.add(lobe);
  }

  const puffCount = isl.id === 'central' ? 22 : 14;
  for (let i = 0; i < puffCount; i++) {
    const angle = (i / puffCount) * Math.PI * 2 + rand() * 0.3;
    const radius = islandEdgeRadius(isl, angle) * (0.98 + rand() * 0.03);
    const size = (1.8 + rand() * 2.2) * s;
    const puff = mesh(sphere(size, 20, 14), i % 4 === 0 ? M.cloudShade : M.cream, {
      x: isl.x + Math.cos(angle) * radius,
      y: 7.2 + rand() * 1.2 + oy,
      z: isl.z + Math.sin(angle) * radius * 0.94
    });
    puff.scale.set(1.3, 0.42, 1.1);
    group.add(puff);
  }

  shadowize(group, false, false);
  return group;
}

export function createIslandBase() {
  const group = new THREE.Group();
  group.name = 'island-base';
  for (const isl of ISLANDS) group.add(buildIslandBase(isl));
  return group;
}
