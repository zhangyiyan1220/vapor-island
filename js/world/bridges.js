import * as THREE from 'three';
import { M, neonMaterial } from '../core/materials.js';
import { mesh, sphere, cyl, tube } from '../core/geometry.js';
import { BRIDGES, bridgePoint, bridgeTangent } from './world-config.js';
import { createStreetlight } from '../assets/streetlight.js';

function bridgeFrame(bridge, t) {
  const p = bridgePoint(bridge, t);
  const tan = bridgeTangent(bridge, t);
  const len = Math.hypot(tan.x, tan.z) || 1;
  const y = THREE.MathUtils.lerp(bridge.startHeight, bridge.endHeight, t) + Math.sin(t * Math.PI) * 2.2;
  return { x: p.x, z: p.z, y, px: -tan.z / len, pz: tan.x / len, tx: tan.x / len, tz: tan.z / len };
}

export function createBridges() {
  const group = new THREE.Group();
  group.name = 'bridges';

  for (const bridge of BRIDGES) {
    const railGroup = new THREE.Group();
    railGroup.name = `bridge-decor-${bridge.id}`;
    const half = bridge.width * 0.48;
    const span = Math.hypot(bridge.end.x - bridge.start.x, bridge.end.z - bridge.start.z);
    const postCount = Math.max(8, Math.round(span / 9));
    const steps = 14;

    for (const side of [-1, 1]) {
      const railPoints = [];
      for (let i = 0; i <= steps; i++) {
        const t = 0.04 + (i / steps) * 0.92;
        const f = bridgeFrame(bridge, t);
        railPoints.push(new THREE.Vector3(
          f.x + f.px * half * side,
          f.y + 1.25,
          f.z + f.pz * half * side
        ));
      }
      const rail = mesh(tube(railPoints, 0.13, 64, 8).geometry, M.brass);
      railGroup.add(rail);

      for (let i = 0; i <= postCount; i++) {
        const t = 0.04 + (i / postCount) * 0.92;
        const f = bridgeFrame(bridge, t);
        const x = f.x + f.px * half * side;
        const z = f.z + f.pz * half * side;
        const post = mesh(cyl(0.14, 0.18, 1.3, 10), M.cream, { x, y: f.y + 0.65, z });
        railGroup.add(post);
        const cap = mesh(sphere(0.22, 12, 8), i % 2 === 0 ? M.brass : M.emissiveWarm, {
          x, y: f.y + 1.36, z, cast: false
        });
        railGroup.add(cap);
      }
    }

    // 桥面两侧的霓虹引导灯带
    const glowColor = bridge.accent === '#FF6FD8' ? M.emissivePink : M.emissiveCyan;
    for (const side of [-1, 1]) {
      const points = [];
      for (let i = 0; i <= steps; i++) {
        const t = 0.04 + (i / steps) * 0.92;
        const f = bridgeFrame(bridge, t);
        points.push(new THREE.Vector3(
          f.x + f.px * (half - 0.35) * side,
          f.y + 0.18,
          f.z + f.pz * (half - 0.35) * side
        ));
      }
      railGroup.add(mesh(tube(points, 0.065, 64, 6).geometry, glowColor, { cast: false }));
    }

    // 桥上路灯
    for (let i = 1; i <= 2; i++) {
      const t = i / 3;
      const f = bridgeFrame(bridge, t);
      const side = i % 2 === 0 ? 1 : -1;
      const lamp = createStreetlight();
      lamp.position.set(f.x + f.px * (half + 0.3) * side, f.y, f.z + f.pz * (half + 0.3) * side);
      lamp.rotation.y = Math.atan2(f.tx, f.tz);
      railGroup.add(lamp);
    }

    // 霓虹彩灯串
    const bulbs = [];
    for (let i = 0; i <= 16; i++) {
      const t = 0.06 + (i / 16) * 0.88;
      const f = bridgeFrame(bridge, t);
      const sag = Math.sin((i / 16) * Math.PI) * 0.65;
      bulbs.push(new THREE.Vector3(f.x, f.y + 3.3 - sag, f.z));
    }
    railGroup.add(mesh(tube(bulbs, 0.035, 48, 5).geometry, M.darkMetal, { cast: false }));
    for (let i = 0; i < bulbs.length; i += 2) {
      const bulb = mesh(sphere(0.18, 8, 6), i % 4 === 0 ? M.emissiveWarm : glowColor, {
        x: bulbs[i].x, y: bulbs[i].y - 0.16, z: bulbs[i].z, cast: false
      });
      railGroup.add(bulb);
    }

    group.add(railGroup);
  }

  return group;
}
