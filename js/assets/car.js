import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, roundedBox, cyl, sphere, torus } from '../core/geometry.js';

export function createCar({ color = '#9FC6DE', scale = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'car';
  group.userData.focus = true;
  group.scale.setScalar(scale);

  const paint = new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, metalness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.1 });

  const chassis = mesh(roundedBox(5.4, 1.05, 2.5, 0.46, 6), paint, { y: 1.35 });
  group.add(chassis);

  const lower = mesh(roundedBox(5.0, 0.5, 2.3, 0.24, 5), M.plumSoft, { y: 0.86 });
  group.add(lower);

  const cabin = mesh(roundedBox(2.9, 1.25, 2.15, 0.55, 6), M.glassDark, { x: -0.15, y: 2.3 });
  group.add(cabin);
  const roof = mesh(roundedBox(2.55, 0.22, 2.0, 0.1, 4), paint, { x: -0.15, y: 2.98 });
  group.add(roof);

  for (const sx of [-1, 1]) {
    const pillar = mesh(roundedBox(0.12, 1.2, 0.14, 0.05, 3), M.chrome, {
      x: sx * 1.2 - 0.15, y: 2.3, z: 1.06
    });
    group.add(pillar);
  }

  for (const sx of [-1, 1]) {
    const mirror = mesh(roundedBox(0.45, 0.24, 0.28, 0.1, 3), paint, {
      x: 1.0, y: 2.18, z: sx * 1.35
    });
    group.add(mirror);
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const wheel = new THREE.Group();
      wheel.position.set(sx * 1.72, 0.82, sz * 1.25);
      const tire = mesh(cyl(0.78, 0.78, 0.42, 30), M.rubber, { rx: Math.PI / 2 });
      wheel.add(tire);
      const rim = mesh(cyl(0.48, 0.48, 0.46, 26), M.chrome, { rx: Math.PI / 2 });
      wheel.add(rim);
      const hub = mesh(cyl(0.2, 0.2, 0.5, 18), M.plum, { rx: Math.PI / 2 });
      wheel.add(hub);
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        wheel.add(mesh(roundedBox(0.09, 0.38, 0.09, 0.03, 2), M.metal, {
          y: Math.cos(angle) * 0.29,
          z: Math.sin(angle) * 0.29,
          rx: Math.PI / 2,
          cast: false
        }));
      }
      group.add(wheel);
    }
  }

  for (const sz of [1, -1]) {
    group.add(mesh(roundedBox(5.0, 0.16, 0.3, 0.08, 3), M.chrome, {
      y: 0.82, z: sz * 1.35
    }));
  }

  for (const sx of [-1, 1]) {
    const lamp = mesh(sphere(0.34, 18, 12), M.emissiveWarm, {
      x: 2.68, y: 1.5, z: sx * 0.82, cast: false
    });
    lamp.scale.set(0.5, 1, 1);
    group.add(lamp);
    const tail = mesh(roundedBox(0.14, 0.34, 0.62, 0.08, 3), M.emissivePink, {
      x: -2.72, y: 1.55, z: sx * 0.82, cast: false
    });
    group.add(tail);
  }

  const light = new THREE.PointLight('#FFE9A8', 0.9, 12, 2);
  light.position.set(3.2, 1.5, 0);
  group.add(light);

  return group;
}
