import * as THREE from 'three';
import { M, neonMaterial } from '../core/materials.js';
import { mesh, roundedBox, tube, cyl } from '../core/geometry.js';
import { neonTextTexture } from '../core/textures.js';
import { registerUpdate } from '../core/animation.js';

export function createNeonSign({
  text = 'NEON',
  color = '#FF6FD8',
  width = 7,
  height = 2.2,
  frame = true,
  light = true,
  flicker = false
} = {}) {
  const group = new THREE.Group();
  group.name = 'neon-sign';

  if (frame) {
    const back = mesh(roundedBox(width + 0.42, height + 0.42, 0.28, 0.14, 4), M.plum, { z: -0.12 });
    group.add(back);

    const w = width / 2 + 0.1;
    const h = height / 2 + 0.1;
    const outline = [
      new THREE.Vector3(-w, -h, 0.08),
      new THREE.Vector3(w, -h, 0.08),
      new THREE.Vector3(w, h, 0.08),
      new THREE.Vector3(-w, h, 0.08)
    ];
    const border = mesh(tube(outline, 0.075, 80, 8, true).geometry, neonMaterial(color, 2.1), { cast: false, receive: false });
    group.add(border);
  }

  const panelMaterial = new THREE.MeshBasicMaterial({
    map: neonTextTexture(text, color),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    side: THREE.DoubleSide
  });
  const panel = mesh(new THREE.PlaneGeometry(width, height), panelMaterial, { z: 0.14, cast: false, receive: false });
  group.add(panel);

  if (light) {
    const point = new THREE.PointLight(color, 1.9, 17, 2);
    point.position.set(0, 0, 1.4);
    group.add(point);
    group.userData.neonLight = point;
  }

  group.userData.neonPanel = panelMaterial;

  if (flicker) {
    const phase = Math.random() * 12;
    registerUpdate((dt, elapsed) => {
      const t = elapsed + phase;
      const pulse = Math.sin(t * 2.3) > 0.94 ? 0.45 : 1;
      panelMaterial.opacity = pulse;
      if (group.userData.neonLight) group.userData.neonLight.intensity = 1.9 * pulse;
    }, 6);
  }

  return group;
}
