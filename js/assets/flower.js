import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, cyl, sphere } from '../core/geometry.js';

export function createFlower({ color = 'pink', scale = 1, seed = 0 } = {}) {
  const group = new THREE.Group();
  group.name = 'flower';
  const petalMaterial = color === 'cream' ? M.petalCream : M.petalPink;

  const stem = mesh(cyl(0.045 * scale, 0.07 * scale, 1.4 * scale, 10), M.leafDark, {
    y: 0.7 * scale
  });
  group.add(stem);

  for (const sign of [-1, 1]) {
    const leaf = mesh(sphere(0.34 * scale, 12, 8), M.leaf, {
      x: sign * 0.22 * scale,
      y: 0.52 * scale,
      z: 0
    });
    leaf.scale.set(1.3, 0.16, 0.72);
    leaf.rotation.z = sign * 0.38;
    group.add(leaf);
  }

  const center = mesh(sphere(0.18 * scale, 14, 10), M.emissiveYellow, { y: 1.45 * scale, cast: false });
  group.add(center);

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const petal = mesh(sphere(0.29 * scale, 14, 10), petalMaterial, {
      x: Math.cos(angle) * 0.3 * scale,
      y: 1.43 * scale,
      z: Math.sin(angle) * 0.3 * scale
    });
    petal.scale.set(1.15, 0.28, 0.78);
    petal.rotation.y = -angle;
    petal.rotation.z = -0.16;
    group.add(petal);
  }

  return group;
}
