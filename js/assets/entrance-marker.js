import * as THREE from 'three';
import { M, neonMaterial } from '../core/materials.js';
import { mesh, roundedBox, sphere, cyl, torus } from '../core/geometry.js';
import { createNeonSign } from './neon-sign.js';

/**
 * 建筑入口标识：奶油拱框、霓虹灯牌、迎宾地垫与黄铜壁灯。
 * 让玩家一眼识别可进入的建筑，局部正面朝 +Z，地面 y = 0。
 */
export function createEntranceMarker({ accent = '#FF6FD8', label = 'OPEN', width = 3.2 } = {}) {
  const g = new THREE.Group();
  g.name = 'entrance-marker';
  const glow = neonMaterial(accent, 1.25);

  // 迎宾地垫
  const mat = mesh(roundedBox(width + 0.8, 0.08, 1.8, 0.16, 3), M.tilePlum, { y: 0.04, z: 0.85 });
  g.add(mat);
  const matTrim = mesh(roundedBox(width + 0.45, 0.04, 1.45, 0.12, 3), M.cream, { y: 0.09, z: 0.85, cast: false });
  g.add(matTrim);

  // 门框拱柱
  for (const side of [-1, 1]) {
    const post = mesh(roundedBox(0.34, 4.1, 0.36, 0.1, 3), M.cream, {
      x: side * (width / 2 + 0.2), y: 2.05, z: 0.2
    });
    g.add(post);
    const strip = mesh(roundedBox(0.08, 3.7, 0.08, 0.03, 2), glow, {
      x: side * (width / 2 + 0.2), y: 2.05, z: 0.4, cast: false
    });
    g.add(strip);
    const lantern = mesh(sphere(0.22, 12, 10), M.emissiveWarm, {
      x: side * (width / 2 + 0.2), y: 4.3, z: 0.2, cast: false
    });
    g.add(lantern);
  }
  const arch = mesh(torus(width / 2 + 0.2, 0.16, 10, 32, Math.PI), M.cream, { y: 4.1, z: 0.2 });
  g.add(arch);
  const archGlow = mesh(torus(width / 2 + 0.05, 0.055, 8, 32, Math.PI), glow, { y: 4.1, z: 0.36, cast: false });
  g.add(archGlow);

  const sign = createNeonSign({ text: label, color: accent, width: Math.min(width, 3.0), height: 0.85, flicker: false });
  sign.position.set(0, 5.15, 0.3);
  g.add(sign);

  return g;
}
