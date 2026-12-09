import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, roundedBox, cyl, sphere, tube } from '../core/geometry.js';

export function createStreetlight({ height = 8.4 } = {}) {
  const group = new THREE.Group();
  group.name = 'streetlight';

  const base = mesh(cyl(0.62, 0.78, 0.5, 24), M.darkMetal, { y: 0.25 });
  group.add(base);
  const collar = mesh(cyl(0.42, 0.5, 0.3, 24), M.brass, { y: 0.62 });
  group.add(collar);

  const pole = mesh(cyl(0.2, 0.28, height, 24), M.metal, { y: height / 2 + 0.6 });
  group.add(pole);

  for (let i = 1; i <= 3; i++) {
    const ring = mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 24), M.brass, {
      y: 1.4 + i * 2.1,
      rx: Math.PI / 2
    });
    group.add(ring);
  }

  const armPoints = [
    new THREE.Vector3(0, height - 0.35, 0),
    new THREE.Vector3(0.18, height + 0.35, 0),
    new THREE.Vector3(0.9, height + 0.72, 0),
    new THREE.Vector3(1.8, height + 0.62, 0),
    new THREE.Vector3(2.35, height + 0.28, 0)
  ];
  const arm = mesh(tube(armPoints, 0.12, 48, 10).geometry, M.metal);
  group.add(arm);

  const head = mesh(roundedBox(1.25, 0.42, 0.82, 0.16, 4), M.darkMetal, {
    x: 2.4,
    y: height + 0.02,
    rz: -0.12
  });
  group.add(head);

  const lens = mesh(roundedBox(1.06, 0.1, 0.64, 0.05, 3), M.emissiveWarm, {
    x: 2.4,
    y: height - 0.2,
    rz: -0.12,
    cast: false
  });
  group.add(lens);

  const bulb = mesh(sphere(0.26, 16, 12), M.emissiveYellow, {
    x: 2.4,
    y: height - 0.22,
    cast: false,
    receive: false
  });
  group.add(bulb);

  const light = new THREE.PointLight('#FFD98A', 1.6, 20, 2);
  light.position.set(2.4, height - 0.5, 0);
  group.add(light);

  return group;
}
