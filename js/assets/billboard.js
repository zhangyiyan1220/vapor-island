import * as THREE from 'three';
import { M, SCREEN_MAPS, createScreenMaterial } from '../core/materials.js';
import { mesh, roundedBox, cyl, box, torus, sphere } from '../core/geometry.js';
import { registerUpdate } from '../core/animation.js';

export function createBillboard({ width = 9, height = 5, screen = 'city', poles = 2, seed = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'billboard';
  group.userData.focus = true;

  for (let i = 0; i < poles; i++) {
    const x = poles === 1 ? 0 : -width * 0.28 + i * width * 0.56;
    group.add(mesh(cyl(0.24, 0.32, 7.2, 16), M.metal, { x, y: 3.6, z: -0.3 }));
    group.add(mesh(cyl(0.44, 0.5, 0.3, 18), M.darkMetal, { x, y: 0.15, z: -0.3 }));
  }

  const frame = mesh(roundedBox(width + 0.7, height + 0.7, 0.5, 0.2, 4), M.plum, { y: 7.0 + height / 2 });
  group.add(frame);

  const inner = mesh(roundedBox(width + 0.1, height + 0.1, 0.12, 0.08, 3), M.emissiveCyan, {
    y: frame.position.y,
    z: 0.28,
    cast: false
  });
  group.add(inner);

  const screenMaterial = createScreenMaterial(SCREEN_MAPS[screen] || SCREEN_MAPS.city, 0.9);
  group.add(mesh(new THREE.PlaneGeometry(width, height), screenMaterial, {
    y: frame.position.y, z: 0.36, cast: false, receive: false
  }));

  const barCount = Math.round(width / 0.8);
  for (let i = 0; i < barCount; i++) {
    const x = -width / 2 + (i + 0.5) * (width / barCount);
    group.add(mesh(cyl(0.09, 0.09, 0.5, 10), M.metal, {
      x, y: frame.position.y + height / 2 + 0.42, z: 0.5, rx: Math.PI / 2
    }));
    group.add(mesh(sphere(0.13, 10, 8), M.emissiveWarm, {
      x, y: frame.position.y + height / 2 + 0.42, z: 0.78, cast: false
    }));
  }

  const glow = new THREE.PointLight('#6FE3FF', 1.8, 24, 2);
  glow.position.set(0, frame.position.y, 2.2);
  group.add(glow);

  registerUpdate((dt, elapsed) => {
    screenMaterial.uniforms.uTime.value = elapsed + seed;
    glow.intensity = 1.6 + Math.sin(elapsed * 1.7 + seed) * 0.22;
  }, 4);

  return group;
}
