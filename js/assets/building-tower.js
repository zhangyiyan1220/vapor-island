import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, roundedBox, cyl, sphere, box } from '../core/geometry.js';

const FLOOR_HEIGHT = 3.35;

export function createGlassTower({
  width = 17,
  depth = 16,
  floors = 22,
  seed = 1,
  facade = M.facadeA,
  crown = 'spire',
  accent = '#6FE3FF'
} = {}) {
  const group = new THREE.Group();
  group.name = 'building-tower';
  group.userData.focus = true;
  const totalHeight = floors * FLOOR_HEIGHT;

  const podium = mesh(roundedBox(width + 4.5, 6.2, depth + 4.5, 0.32, 4), M.tileCream, { y: 3.1 });
  group.add(podium);

  const body = mesh(roundedBox(width, totalHeight, depth, 0.22, 4), facade, {
    y: 6.2 + totalHeight / 2
  });
  group.add(body);

  const mullionCount = Math.max(4, Math.round(width / 2.2));
  for (let i = 0; i <= mullionCount; i++) {
    const x = -width / 2 + (i * width) / mullionCount;
    for (const z of [depth / 2 + 0.14, -depth / 2 - 0.14]) {
      group.add(mesh(box(0.16, totalHeight, 0.16), M.metal, {
        x, y: 6.2 + totalHeight / 2, z
      }));
    }
  }
  const sideMullionCount = Math.max(4, Math.round(depth / 2.2));
  for (let i = 0; i <= sideMullionCount; i++) {
    const z = -depth / 2 + (i * depth) / sideMullionCount;
    for (const x of [width / 2 + 0.14, -width / 2 - 0.14]) {
      group.add(mesh(box(0.16, totalHeight, 0.16), M.metal, {
        x, y: 6.2 + totalHeight / 2, z
      }));
    }
  }

  for (let floor = 4; floor < floors; floor += 4) {
    const y = 6.2 + floor * FLOOR_HEIGHT;
    group.add(mesh(roundedBox(width + 0.5, 0.34, depth + 0.5, 0.12, 3), M.cream, { y }));
  }

  for (const floor of [7, 14, 20]) {
    if (floor >= floors) continue;
    const y = 6.2 + floor * FLOOR_HEIGHT + 0.6;
    const bandMaterial = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 1.6,
      roughness: 0.3
    });
    for (const z of [depth / 2 + 0.2, -depth / 2 - 0.2]) {
      group.add(mesh(roundedBox(width + 0.6, 0.16, 0.16, 0.06, 2), bandMaterial, { y, z, cast: false }));
    }
    for (const x of [width / 2 + 0.2, -width / 2 - 0.2]) {
      group.add(mesh(roundedBox(0.16, 0.16, depth + 0.6, 0.06, 2), bandMaterial, { x, y, cast: false }));
    }
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      group.add(mesh(box(0.9, totalHeight + 0.6, 0.9), M.metal, {
        x: sx * (width / 2 - 0.3),
        y: 6.2 + totalHeight / 2,
        z: sz * (depth / 2 - 0.3)
      }));
    }
  }

  const entrance = mesh(roundedBox(5.2, 4.4, 0.3, 0.16, 4), M.glassDark, {
    y: 2.6,
    z: depth / 2 + 2.36
  });
  group.add(entrance);
  const canopy = mesh(roundedBox(7.4, 0.28, 2.2, 0.12, 3), M.cream, {
    y: 5.1,
    z: depth / 2 + 3.1
  });
  group.add(canopy);
  for (const sx of [-1, 1]) {
    group.add(mesh(cyl(0.13, 0.16, 5, 12), M.brass, {
      x: sx * 3.3, y: 2.5, z: depth / 2 + 3.9
    }));
  }

  const roofY = 6.2 + totalHeight;
  group.add(mesh(roundedBox(width + 0.8, 0.5, depth + 0.8, 0.16, 3), M.plum, { y: roofY + 0.25 }));

  if (crown === 'spire') {
    group.add(mesh(roundedBox(width * 0.62, 3.2, depth * 0.62, 0.2, 3), M.tileCream, { y: roofY + 1.9 }));
    group.add(mesh(cyl(0.42, 0.9, 12, 16), M.metal, { y: roofY + 9.2 }));
    for (let i = 0; i < 3; i++) {
      group.add(mesh(cyl(0.035, 0.035, 3.4 - i * 0.5, 8), M.metal, {
        y: roofY + 8.4 + i * 1.6, rz: Math.PI / 2, ry: i * 0.65
      }));
    }
    group.add(mesh(sphere(0.34, 14, 10), M.emissivePink, { y: roofY + 15.6, cast: false }));
  } else if (crown === 'stepped') {
    for (let i = 0; i < 3; i++) {
      group.add(mesh(roundedBox(width - i * 3.4, 2.4, depth - i * 3.4, 0.16, 3), M.tilePink, {
        y: roofY + 1.2 + i * 2.4
      }));
    }
    group.add(mesh(cyl(0.12, 0.2, 9, 10), M.metal, { y: roofY + 10 }));
    group.add(mesh(sphere(0.26, 12, 8), M.emissiveCyan, { y: roofY + 14.6, cast: false }));
  } else {
    for (let i = 0; i < 4; i++) {
      group.add(mesh(cyl(0.08, 0.14, 7 + i, 10), M.metal, {
        x: (i - 1.5) * 2.4, y: roofY + 4 + i * 0.5, z: (i % 2 ? 1 : -1) * 2
      }));
    }
    group.add(mesh(sphere(0.28, 12, 8), M.emissiveYellow, { y: roofY + 1, cast: false }));
  }

  const hvac = mesh(roundedBox(3.2, 1.5, 2.4, 0.14, 3), M.darkMetal, {
    x: -width * 0.2, y: roofY + 1.1, z: depth * 0.16
  });
  group.add(hvac);

  return group;
}
