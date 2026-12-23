import * as THREE from 'three';
import { M, neonMaterial } from '../core/materials.js';
import { mesh, sphere, torus, cyl } from '../core/geometry.js';

/** 星尘水晶：八面体发光晶体 + 旋转光环，靠近自动拾取 */
export function createStardustShard({ color = '#FFE9A8', scale = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'stardust-shard';
  group.scale.setScalar(scale);

  const coreMat = neonMaterial(color, 1.35);
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), coreMat);
  crystal.position.y = 1.45;
  crystal.scale.set(0.72, 1.25, 0.72);
  group.add(crystal);

  const inner = mesh(new THREE.OctahedronGeometry(0.22, 0), M.cream, {
    y: 1.45, cast: false
  });
  inner.scale.set(0.7, 1.3, 0.7);
  group.add(inner);

  const ring = mesh(torus(0.66, 0.03, 8, 32), M.brass, {
    y: 1.45, rx: 0.55, cast: false
  });
  group.add(ring);

  const ring2 = mesh(torus(0.52, 0.022, 8, 32), coreMat, {
    y: 1.45, rx: -0.7, rz: 0.5, cast: false
  });
  group.add(ring2);

  const glow = mesh(sphere(0.72, 12, 10), coreMat, { y: 1.45, cast: false });
  glow.material = coreMat.clone();
  glow.material.transparent = true;
  glow.material.opacity = 0.14;
  glow.scale.set(1, 1.25, 1);
  group.add(glow);

  const shadow = mesh(cyl(0.42, 0.42, 0.02, 16), M.emissiveWarm, {
    y: 0.04, cast: false
  });
  shadow.material = shadow.material.clone();
  shadow.material.transparent = true;
  shadow.material.opacity = 0.35;
  group.add(shadow);

  const phase = Math.random() * Math.PI * 2;
  let collected = false;
  let collectT = 0;

  group.userData.collect = function collect() {
    if (collected) return false;
    collected = true;
    return true;
  };
  Object.defineProperty(group.userData, 'collected', { get: () => collected });
  group.userData.update = function update(dt, elapsed) {
    if (collected) {
      collectT = Math.min(1, collectT + dt * 3.6);
      const s = Math.max(0.001, scale * (1 - collectT));
      group.scale.setScalar(s);
      group.position.y += dt * 3.5;
      if (collectT >= 1) group.visible = false;
      return;
    }
    crystal.rotation.y += dt * 1.5;
    inner.rotation.y -= dt * 1.2;
    ring.rotation.z += dt * 0.9;
    ring2.rotation.y += dt * 1.4;
    crystal.position.y = 1.45 + Math.sin(elapsed * 2.3 + phase) * 0.16;
    inner.position.y = crystal.position.y;
    ring.position.y = crystal.position.y;
    ring2.position.y = crystal.position.y;
    glow.position.y = crystal.position.y;
  };

  return group;
}
