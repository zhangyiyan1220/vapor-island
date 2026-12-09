import * as THREE from 'three';
import { M, neonMaterial } from '../core/materials.js';
import { mesh, roundedBox, cyl, sphere, torus, starShape } from '../core/geometry.js';
import { registerUpdate } from '../core/animation.js';

export function createStarTower({ height = 34, starColor = '#FFE9A8' } = {}) {
  const group = new THREE.Group();
  group.name = 'star-tower';
  group.userData.focus = true;

  const base = mesh(roundedBox(9, 1.2, 9, 0.3, 4), M.tileCream, { y: 0.6 });
  group.add(base);

  const shaft = mesh(cyl(1.5, 3.9, height, 40), M.tileMint, { y: height / 2 + 1.2 });
  group.add(shaft);

  for (let i = 0; i < 6; i++) {
    const t = i / 6;
    const y = 1.2 + t * height;
    const radius = 3.9 - t * 2.4 + 0.2;
    group.add(mesh(torus(radius, 0.16, 10, 48), M.creamWarm, { y, rx: Math.PI / 2 }));
  }

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const r = 3.6;
    const window = mesh(roundedBox(0.7, 1.5, 0.12, 0.2, 3), M.emissiveWarm, {
      x: Math.cos(angle) * r,
      y: height * (0.25 + (i % 3) * 0.14),
      z: Math.sin(angle) * r,
      ry: -angle,
      cast: false
    });
    group.add(window);
  }

  const deck = mesh(cyl(4.4, 3.2, 3.2, 40), M.glassDark, { y: height + 2.6 });
  group.add(deck);
  const deckRing = mesh(torus(4.3, 0.22, 12, 56), M.brass, { y: height + 4.1, rx: Math.PI / 2 });
  group.add(deckRing);

  const spire = mesh(cyl(0.2, 0.5, 10, 16), M.metal, { y: height + 9 });
  group.add(spire);

  const starGeometry = new THREE.ExtrudeGeometry(starShape(3.4, 1.5, 5), {
    depth: 0.65,
    bevelEnabled: true,
    bevelThickness: 0.2,
    bevelSize: 0.2,
    bevelSegments: 4,
    curveSegments: 4
  });
  starGeometry.center();
  const star = mesh(starGeometry, neonMaterial(starColor, 1.5), {
    y: height + 15.4,
    cast: false,
    receive: false
  });
  group.add(star);

  const halo = mesh(torus(3.9, 0.09, 8, 64), neonMaterial('#FF6FD8', 1.7), {
    y: height + 15.4,
    rx: Math.PI / 2,
    cast: false
  });
  group.add(halo);

  const starLight = new THREE.PointLight(starColor, 2.2, 36, 2);
  starLight.position.set(0, height + 15.4, 0);
  group.add(starLight);

  registerUpdate((dt, elapsed) => {
    star.rotation.z = Math.sin(elapsed * 0.45) * 0.08;
    halo.rotation.y += dt * 0.35;
    starLight.intensity = 2.0 + Math.sin(elapsed * 1.8) * 0.35;
  }, 7);

  return group;
}
