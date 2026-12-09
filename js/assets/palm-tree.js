import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, cyl, sphere, leafGeometry, tube } from '../core/geometry.js';
import { mulberry32 } from '../core/textures.js';

export function createPalmTree({ height = 11, seed = 1, lean = 0.12 } = {}) {
  const group = new THREE.Group();
  group.name = 'palm-tree';
  const rand = mulberry32(seed);

  const trunkPoints = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    trunkPoints.push(new THREE.Vector3(
      Math.sin(t * 1.9 + seed) * lean * 4 * t,
      t * height,
      Math.cos(t * 1.4 + seed * 0.7) * lean * 2.4 * t
    ));
  }
  const trunk = mesh(tube(trunkPoints, 0.42, 60, 14).geometry, M.wood);
  group.add(trunk);

  for (let i = 1; i < 15; i++) {
    const t = i / 15;
    const p = trunkPoints[Math.min(10, Math.floor(t * 10))];
    const ring = mesh(new THREE.TorusGeometry(0.42 - t * 0.12, 0.055, 8, 20), M.wood, {
      x: p.x, y: p.y, z: p.z, rx: Math.PI / 2
    });
    group.add(ring);
  }

  const crown = trunkPoints[10];
  const collar = mesh(sphere(0.72, 20, 14), M.leafDark, { x: crown.x, y: crown.y, z: crown.z });
  collar.scale.set(1.4, 0.7, 1.4);
  group.add(collar);

  const fronds = 11;
  for (let i = 0; i < fronds; i++) {
    const angle = (i / fronds) * Math.PI * 2 + rand() * 0.12;
    const length = 3.6 + rand() * 1.8;
    const frond = new THREE.Group();
    frond.position.set(crown.x, crown.y + 0.1, crown.z);
    frond.rotation.y = angle;
    frond.rotation.z = -0.42 - rand() * 0.28;

    const blade = mesh(leafGeometry(length, 0.92, 0.9), i % 3 === 0 ? M.leafMint : (i % 2 ? M.leaf : M.leafDark), {
      x: length / 2,
      cast: true
    });
    frond.add(blade);

    const midrib = mesh(cyl(0.035, 0.06, length, 8), M.leafDark, {
      x: length / 2,
      rx: Math.PI / 2,
      cast: false
    });
    frond.add(midrib);
    group.add(frond);
  }

  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const coconut = mesh(sphere(0.34, 14, 10), M.wood, {
      x: crown.x + Math.cos(angle) * 0.55,
      y: crown.y - 0.42,
      z: crown.z + Math.sin(angle) * 0.55
    });
    group.add(coconut);
  }

  return group;
}
