import * as THREE from 'three';
import { M, neonMaterial } from '../core/materials.js';
import { mesh, roundedBox, sphere, cyl, torus, box, starShape } from '../core/geometry.js';

/**
 * 主控形象「小奶油」— 蒸汽波探险家。
 * 每个部件独立网格，不合并；通过肩/髋 pivot 驱动行走、奔跑、跳跃与待机动画。
 * 角色面朝 -Z，脚底位于 y = 0，眼高约 2.7。
 */
export function createPlayerCharacter() {
  const root = new THREE.Group();
  root.name = 'player-character';
  root.userData.headHeight = 2.72;

  const jacket = new THREE.MeshStandardMaterial({ color: '#E8BDC5', roughness: 0.66, metalness: 0 });
  const shorts = new THREE.MeshStandardMaterial({ color: '#6B5A5F', roughness: 0.74, metalness: 0.02 });
  const skin = new THREE.MeshStandardMaterial({ color: '#FFF0E4', roughness: 0.68, metalness: 0 });
  const scarf = new THREE.MeshStandardMaterial({ color: '#FFF7F2', roughness: 0.84, metalness: 0 });
  const visor = new THREE.MeshPhysicalMaterial({
    color: '#6FE3FF', roughness: 0.08, metalness: 0.2,
    emissive: '#2B8EA8', emissiveIntensity: 0.65,
    clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.9
  });

  // 身体与围巾
  const body = new THREE.Group();
  body.name = 'body';
  root.add(body);

  const torso = mesh(roundedBox(1.08, 1.14, 0.74, 0.28, 5), jacket, { y: 1.78 });
  body.add(torso);

  const zipper = mesh(roundedBox(0.06, 0.92, 0.06, 0.02, 2), M.brass, { y: 1.78, z: -0.39, cast: false });
  body.add(zipper);

  for (const side of [-1, 1]) {
    const pocket = mesh(roundedBox(0.28, 0.24, 0.08, 0.05, 3), M.creamWarm, {
      x: side * 0.31, y: 1.48, z: -0.38, cast: false
    });
    body.add(pocket);
  }

  const hem = mesh(roundedBox(1.14, 0.16, 0.8, 0.07, 3), M.cream, { y: 1.24 });
  body.add(hem);

  const collar = mesh(torus(0.42, 0.15, 10, 28), scarf, { y: 2.34 });
  collar.rotation.x = Math.PI / 2;
  collar.scale.set(1.05, 1.0, 0.85);
  body.add(collar);

  const scarfTail = mesh(roundedBox(0.26, 0.68, 0.1, 0.05, 3), scarf, {
    x: 0.24, y: 2.02, z: -0.43, rz: 0.14
  });
  body.add(scarfTail);

  // 双肩包（背面 +Z）
  const backpack = mesh(roundedBox(0.84, 0.92, 0.44, 0.2, 4), M.mint, { y: 1.8, z: 0.54 });
  body.add(backpack);
  const packFlap = mesh(roundedBox(0.88, 0.34, 0.48, 0.14, 4), M.cream, { y: 2.12, z: 0.56 });
  body.add(packFlap);
  const packBuckle = mesh(roundedBox(0.18, 0.16, 0.08, 0.04, 2), M.brass, { y: 1.96, z: 0.8, cast: false });
  body.add(packBuckle);
  for (const side of [-1, 1]) {
    const strap = mesh(roundedBox(0.14, 0.86, 0.1, 0.04, 2), M.creamShade, {
      x: side * 0.36, y: 1.82, z: 0.34
    });
    body.add(strap);
  }

  // 头部与护目镜
  const head = new THREE.Group();
  head.name = 'head';
  head.position.set(0, 2.34, 0);
  body.add(head);

  const skull = mesh(sphere(0.46, 28, 20), skin, { y: 0.38 });
  skull.scale.set(1, 1.03, 0.96);
  head.add(skull);

  const hair = mesh(sphere(0.48, 28, 20), M.strawberryDeep, { y: 0.48, z: 0.04 });
  hair.scale.set(1.02, 0.82, 1.02);
  head.add(hair);

  const bang = mesh(roundedBox(0.76, 0.2, 0.24, 0.1, 4), M.strawberryDeep, { y: 0.58, z: -0.34, rx: 0.18 });
  head.add(bang);

  const goggleFrame = mesh(roundedBox(0.84, 0.32, 0.18, 0.12, 4), M.plum, { y: 0.42, z: -0.4 });
  head.add(goggleFrame);

  const lens = mesh(roundedBox(0.7, 0.22, 0.09, 0.08, 4), visor, { y: 0.42, z: -0.48, cast: false });
  head.add(lens);

  for (const side of [-1, 1]) {
    const blush = mesh(sphere(0.075, 10, 8), M.petalPink, {
      x: side * 0.28, y: 0.24, z: -0.38, cast: false
    });
    blush.scale.set(1, 0.55, 0.4);
    head.add(blush);
  }

  // 头顶星尘天线
  const antenna = mesh(cyl(0.025, 0.035, 0.34, 8), M.brass, { x: 0.2, y: 0.96, z: 0.06, rz: -0.16 });
  head.add(antenna);
  const starGeom = new THREE.ExtrudeGeometry(starShape(0.14, 0.065, 5), {
    depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2
  });
  const star = mesh(starGeom, neonMaterial('#FFE9A8', 1.35), { x: 0.25, y: 1.17, z: 0.06, cast: false });
  head.add(star);

  // 手臂（肩部 pivot）
  const arms = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.68, 2.22, 0);
    body.add(pivot);
    const sleeve = mesh(roundedBox(0.3, 0.72, 0.32, 0.13, 4), jacket, { y: -0.34 });
    pivot.add(sleeve);
    const cuff = mesh(roundedBox(0.32, 0.12, 0.34, 0.05, 3), M.cream, { y: -0.68 });
    pivot.add(cuff);
    const hand = mesh(sphere(0.15, 14, 10), skin, { y: -0.82 });
    pivot.add(hand);
    arms.push(pivot);
  }

  // 腿部（髋部 pivot）
  const legs = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.27, 1.18, 0);
    root.add(pivot);
    const thigh = mesh(roundedBox(0.38, 0.5, 0.42, 0.14, 4), shorts, { y: -0.22 });
    pivot.add(thigh);
    const calf = mesh(roundedBox(0.3, 0.4, 0.32, 0.12, 4), skin, { y: -0.62 });
    pivot.add(calf);
    const boot = mesh(roundedBox(0.38, 0.34, 0.56, 0.13, 4), M.cream, { y: -0.92, z: -0.08 });
    pivot.add(boot);
    const sole = mesh(roundedBox(0.4, 0.1, 0.58, 0.04, 2), M.plum, { y: -1.1, z: -0.08, cast: false });
    pivot.add(sole);
    legs.push(pivot);
  }

  let phase = 0;
  let idle = 0;

  root.userData.animate = function animate(dt, { speed = 0, grounded = true, run = false } = {}) {
    idle += dt;
    const moving = speed > 0.4 && grounded;
    phase += dt * (run ? 13 : 9.5) * Math.min(speed / (run ? 12 : 9), 1.4);
    const swing = moving ? (run ? 0.85 : 0.55) : 0;
    const blend = moving ? 1 : 0;

    for (let i = 0; i < 2; i++) {
      const dir = i === 0 ? 1 : -1;
      const targetLeg = moving ? Math.sin(phase) * swing * dir : 0;
      const targetArm = moving ? -Math.sin(phase) * swing * 0.85 * dir : Math.sin(idle * 1.4 + i) * 0.04;
      legs[i].rotation.x += (targetLeg - legs[i].rotation.x) * Math.min(1, dt * 14);
      arms[i].rotation.x += (targetArm - arms[i].rotation.x) * Math.min(1, dt * 14);
      arms[i].rotation.z += ((i === 0 ? 0.06 : -0.06) - arms[i].rotation.z) * Math.min(1, dt * 10);
    }

    if (!grounded) {
      legs[0].rotation.x = -0.35;
      legs[1].rotation.x = 0.28;
      arms[0].rotation.x = -0.95;
      arms[1].rotation.x = -0.95;
    }

    const bob = moving
      ? Math.abs(Math.sin(phase)) * (run ? 0.11 : 0.07)
      : Math.sin(idle * 1.7) * 0.028;
    body.position.y = bob;
    body.rotation.z = moving ? Math.sin(phase) * 0.035 : 0;
    head.rotation.y = Math.sin(idle * 0.55) * 0.08 * (1 - blend);
    star.rotation.y += dt * 1.2;
  };

  return root;
}
