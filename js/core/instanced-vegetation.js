import * as THREE from 'three';
import { M } from './materials.js';
import { mulberry32 } from './textures.js';
import { getSettings } from './performance.js';
import { terrainHeight } from '../world/terrain.js';

/**
 * 创建批量草丛（InstancedMesh）
 * 大幅减少 draw call：从每丛 6-10 个 mesh 变为 2 个 InstancedMesh
 * @param {Array} scatterData - [[x, z, rand], ...]
 * @param {number} baseScale - 基础缩放
 * @returns {THREE.Group}
 */
export function createBatchedGrass(scatterData, baseScale = 1) {
  const group = new THREE.Group();
  group.name = 'batched-grass';

  if (!scatterData || scatterData.length === 0) return group;

  // 简化草叶几何体（极低分段）
  const bladeGeom = new THREE.CylinderGeometry(0.008, 0.06, 1, 4);
  bladeGeom.translate(0, 0.5, 0);

  // 估算总草叶数（每丛约5片）
  const totalBlades = scatterData.length * 5;
  const perColorCount = Math.ceil(totalBlades / 2);

  const leafIM = new THREE.InstancedMesh(bladeGeom, M.leaf, perColorCount);
  leafIM.castShadow = false;
  leafIM.receiveShadow = false;
  group.add(leafIM);

  const mintIM = new THREE.InstancedMesh(bladeGeom, M.leafMint, perColorCount);
  mintIM.castShadow = false;
  mintIM.receiveShadow = false;
  group.add(mintIM);

  const dummy = new THREE.Object3D();
  let leafCount = 0;
  let mintCount = 0;

  for (let i = 0; i < scatterData.length; i++) {
    const [x, z, r] = scatterData[i];
    const y = terrainHeight(x, z);
    const scale = (0.7 + r * 0.8) * baseScale;
    const tuftRand = mulberry32(Math.floor(r * 100000));
    const bladeCount = 4 + Math.floor(tuftRand() * 4); // 4-7片

    for (let j = 0; j < bladeCount; j++) {
      const angle = tuftRand() * Math.PI * 2;
      const spread = tuftRand() * 0.3 * scale;
      const height = (0.55 + tuftRand() * 0.7) * scale;

      dummy.position.set(
        x + Math.cos(angle) * spread,
        y,
        z + Math.sin(angle) * spread
      );
      dummy.scale.set(scale, height, scale);
      dummy.rotation.x = (tuftRand() - 0.5) * 0.4;
      dummy.rotation.z = (tuftRand() - 0.5) * 0.4;
      dummy.rotation.y = angle;
      dummy.updateMatrix();

      if (j % 2 === 0) {
        if (leafCount < perColorCount) {
          leafIM.setMatrixAt(leafCount, dummy.matrix);
          leafCount++;
        }
      } else {
        if (mintCount < perColorCount) {
          mintIM.setMatrixAt(mintCount, dummy.matrix);
          mintCount++;
        }
      }
    }
  }

  leafIM.count = leafCount;
  leafIM.instanceMatrix.needsUpdate = true;
  mintIM.count = mintCount;
  mintIM.instanceMatrix.needsUpdate = true;

  return group;
}

/**
 * 创建批量花朵（InstancedMesh）
 * 每朵花从 9 个 mesh 减少为 3 个 InstancedMesh
 * @param {Array} scatterData - [[x, z, rand], ...]
 * @param {number} baseScale - 基础缩放
 * @returns {THREE.Group}
 */
export function createBatchedFlowers(scatterData, baseScale = 1) {
  const group = new THREE.Group();
  group.name = 'batched-flowers';

  if (!scatterData || scatterData.length === 0) return group;

  // 简化花茎
  const stemGeom = new THREE.CylinderGeometry(0.04, 0.06, 1.4, 5);
  stemGeom.translate(0, 0.7, 0);

  // 简化花头（用一个球体代替6个花瓣）
  const headGeom = new THREE.SphereGeometry(0.32, 8, 6);

  const total = scatterData.length;

  const stemIM = new THREE.InstancedMesh(stemGeom, M.leafDark, total);
  stemIM.castShadow = false;
  stemIM.receiveShadow = false;
  group.add(stemIM);

  const pinkIM = new THREE.InstancedMesh(headGeom, M.petalPink, total);
  pinkIM.castShadow = false;
  pinkIM.receiveShadow = false;
  group.add(pinkIM);

  const creamIM = new THREE.InstancedMesh(headGeom, M.petalCream, total);
  creamIM.castShadow = false;
  creamIM.receiveShadow = false;
  group.add(creamIM);

  const dummy = new THREE.Object3D();
  let pinkCount = 0;
  let creamCount = 0;

  for (let i = 0; i < total; i++) {
    const [x, z, r] = scatterData[i];
    const y = terrainHeight(x, z);
    const scale = (0.7 + r * 0.7) * baseScale;
    const isPink = r > 0.5;

    // 花茎
    dummy.position.set(x, y, z);
    dummy.scale.set(scale, scale, scale);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    stemIM.setMatrixAt(i, dummy.matrix);

    // 花头
    dummy.position.set(x, y + 1.4 * scale, z);
    dummy.scale.set(scale * 1.3, scale * 0.55, scale * 1.3);
    dummy.updateMatrix();

    if (isPink) {
      pinkIM.setMatrixAt(pinkCount, dummy.matrix);
      pinkCount++;
    } else {
      creamIM.setMatrixAt(creamCount, dummy.matrix);
      creamCount++;
    }
  }

  stemIM.instanceMatrix.needsUpdate = true;
  pinkIM.count = pinkCount;
  pinkIM.instanceMatrix.needsUpdate = true;
  creamIM.count = creamCount;
  creamIM.instanceMatrix.needsUpdate = true;

  return group;
}

/**
 * 创建批量灌木（InstancedMesh）
 * 每丛灌木从 ~13 个 mesh 减少为 3 个 InstancedMesh
 * @param {Array} scatterData - [[x, z, rand], ...]
 * @param {number} baseScale - 基础缩放
 * @returns {THREE.Group}
 */
export function createBatchedBushes(scatterData, baseScale = 1) {
  const group = new THREE.Group();
  group.name = 'batched-bushes';

  if (!scatterData || scatterData.length === 0) return group;

  // 简化灌木球
  const bushGeom = new THREE.SphereGeometry(1, 10, 8);

  const totalBalls = scatterData.length * 3; // 每丛3个球
  const perColor = Math.ceil(totalBalls / 3);

  const leafIM = new THREE.InstancedMesh(bushGeom, M.leaf, perColor);
  leafIM.castShadow = false;
  leafIM.receiveShadow = false;
  group.add(leafIM);

  const mintIM = new THREE.InstancedMesh(bushGeom, M.leafMint, perColor);
  mintIM.castShadow = false;
  mintIM.receiveShadow = false;
  group.add(mintIM);

  const darkIM = new THREE.InstancedMesh(bushGeom, M.leafDark, perColor);
  darkIM.castShadow = false;
  darkIM.receiveShadow = false;
  group.add(darkIM);

  const dummy = new THREE.Object3D();
  const meshes = [leafIM, mintIM, darkIM];
  const counts = [0, 0, 0];

  for (let i = 0; i < scatterData.length; i++) {
    const [x, z, r] = scatterData[i];
    const y = terrainHeight(x, z);
    const scale = (0.8 + r * 0.8) * baseScale;
    const bushRand = mulberry32(Math.floor(r * 100000));

    // 3个球体模拟一丛灌木
    for (let j = 0; j < 3; j++) {
      const angle = (j / 3) * Math.PI * 2 + bushRand() * 0.5;
      const spread = (0.3 + bushRand() * 0.6) * scale;
      const radius = (0.7 + bushRand() * 0.5) * scale;

      dummy.position.set(
        x + Math.cos(angle) * spread,
        y + radius * 0.6 + bushRand() * 0.2 * scale,
        z + Math.sin(angle) * spread
      );
      dummy.scale.set(radius * 1.1, radius * 0.75, radius * 1.0);
      dummy.rotation.y = bushRand() * Math.PI;
      dummy.updateMatrix();

      const idx = j % 3;
      if (counts[idx] < perColor) {
        meshes[idx].setMatrixAt(counts[idx], dummy.matrix);
        counts[idx]++;
      }
    }
  }

  for (let i = 0; i < 3; i++) {
    meshes[i].count = counts[i];
    meshes[i].instanceMatrix.needsUpdate = true;
  }

  return group;
}
