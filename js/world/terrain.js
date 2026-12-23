import * as THREE from 'three';
import { M } from '../core/materials.js';
import { grassTexture } from '../core/textures.js';
import { ISLANDS, BRIDGES, bridgePoint, bridgeTangent } from './world-config.js';

export const ISLAND_RADIUS = 88;

/** v2 主岛原始高度公式：完全保留，保证主城资产零位移 */
function baseHeight(x, z) {
  const r = Math.hypot(x, z) / ISLAND_RADIUS;
  const inside = THREE.MathUtils.smoothstep(1 - r, 0, 0.34);
  let h = 7.8 + inside * 5.8;
  h += Math.sin(x * 0.055) * Math.cos(z * 0.048) * 2.0;
  h += Math.sin(x * 0.021 + z * 0.017) * 1.5;
  h += 1.6 * Math.exp(-(((x + 52) ** 2 + (z - 38) ** 2) / 900));
  h += 2.3 * Math.exp(-(((x - 48) ** 2 + (z + 12) ** 2) / 800));
  h -= 1.0 * Math.exp(-(((x - 4) ** 2 + (z - 2) ** 2) / 260));
  return h;
}

export function edgeRadius(angle) {
  return ISLAND_RADIUS * (
    1 +
    0.052 * Math.sin(angle * 5 + 1.2) +
    0.034 * Math.cos(angle * 8 - 0.7) +
    0.018 * Math.sin(angle * 13 + 0.4)
  );
}

export function islandEdgeRadius(isl, angle) {
  if (isl.id === 'central') return edgeRadius(angle);
  return isl.radius * (
    1 +
    0.048 * Math.sin(angle * 4 + isl.seed * 0.13) +
    0.028 * Math.cos(angle * 7 - isl.seed * 0.07) +
    0.014 * Math.sin(angle * 11 + isl.seed * 0.03)
  );
}

/** 外围主题岛的地表高度 */
function islandHeight(isl, lx, lz, t) {
  const inside = THREE.MathUtils.smoothstep(1 - t, 0, 0.32);
  let h = 7.8 + isl.yOffset + inside * 5.5;
  const s = isl.seed * 0.017;
  h += Math.sin(lx * 0.062 + s) * Math.cos(lz * 0.055 - s) * 1.9;
  h += Math.sin(lx * 0.024 + lz * 0.019 + s) * 1.3;

  if (isl.id === 'lagoon') {
    const lake = Math.hypot(lx + 8, lz - 6);
    h -= 4.6 * Math.exp(-((lake * lake) / 620));
  } else if (isl.id === 'ruins') {
    h += 2.6 * Math.exp(-(((lx + 16) ** 2 + (lz + 10) ** 2) / 700));
    h += 2.0 * Math.exp(-(((lx - 22) ** 2 + (lz - 18) ** 2) / 520));
  } else if (isl.id === 'garden') {
    h += 1.5 * Math.sin(lx * 0.09) * Math.sin(lz * 0.09);
  } else if (isl.id === 'harbor') {
    h = THREE.MathUtils.lerp(h, 10.6 + Math.sin(lx * 0.04) * 0.35, 0.55);
  } else if (isl.id === 'valley') {
    h += 1.8 * Math.sin(lz * 0.075 + lx * 0.02);
  } else if (isl.id === 'bazaar') {
    h += 1.2 * Math.cos(lx * 0.08) * Math.cos(lz * 0.07);
  }
  return h;
}

// 预计算桥梁端点高度，避免高度查询递归
for (const bridge of BRIDGES) {
  const a = ISLANDS.find((i) => i.id === bridge.from);
  const b = ISLANDS.find((i) => i.id === bridge.to);
  const sa = { x: bridge.start.x - a.x, z: bridge.start.z - a.z };
  const sb = { x: bridge.end.x - b.x, z: bridge.end.z - b.z };
  bridge.startHeight = a.id === 'central'
    ? baseHeight(a.x + sa.x, a.z + sa.z)
    : islandHeight(a, sa.x, sa.z, Math.hypot(sa.x, sa.z / 0.94) / a.radius);
  bridge.endHeight = b.id === 'central'
    ? baseHeight(b.x + sb.x, b.z + sb.z)
    : islandHeight(b, sb.x, sb.z, Math.hypot(sb.x, sb.z / 0.94) / b.radius);
}

/** 查询 (x,z) 是否位于某条桥上，返回桥面中心高度 */
export function bridgeHeightAt(x, z) {
  for (const bridge of BRIDGES) {
    const b = bridge.bounds;
    if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) continue;
    let bestD2 = Infinity;
    let bestT = 0;
    for (let i = 0; i < bridge.samples.length; i++) {
      const s = bridge.samples[i];
      const d2 = (x - s.x) ** 2 + (z - s.z) ** 2;
      if (d2 < bestD2) { bestD2 = d2; bestT = s.t; }
    }
    if (bestD2 <= (bridge.width * 0.5 + 1.2) ** 2) {
      const crown = Math.sin(bestT * Math.PI) * 2.2;
      return THREE.MathUtils.lerp(bridge.startHeight, bridge.endHeight, bestT) + crown;
    }
  }
  return null;
}

/** 全局高度场：主城岛内与 v2 完全一致，其余返回外岛或云桥高度 */
export function terrainHeight(x, z) {
  let best = -40;
  for (const isl of ISLANDS) {
    const lx = x - isl.x;
    const lz = z - isl.z;
    const t = Math.hypot(lx, lz / 0.94) / isl.radius;
    if (t > 1.0) continue;
    const h = isl.id === 'central'
      ? baseHeight(x, z)
      : islandHeight(isl, lx, lz, t);
    if (h > best) best = h;
  }
  const bridgeH = bridgeHeightAt(x, z);
  if (bridgeH !== null && bridgeH > best) best = bridgeH;
  return best;
}

export function isWalkable(x, z) {
  return terrainHeight(x, z) > -20;
}

const grassMaterials = {};
for (const isl of ISLANDS) {
  grassMaterials[isl.id] = new THREE.MeshStandardMaterial({
    color: isl.grass,
    map: grassTexture(),
    roughness: 0.96,
    metalness: 0,
    side: THREE.DoubleSide
  });
}

function buildIslandSurface(isl) {
  const rings = isl.id === 'central' ? 72 : 52;
  const segments = isl.id === 'central' ? 192 : 136;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let ring = 0; ring <= rings; ring++) {
    const t = ring / rings;
    for (let s = 0; s < segments; s++) {
      const angle = (s / segments) * Math.PI * 2;
      const radius = islandEdgeRadius(isl, angle) * t;
      const lx = Math.cos(angle) * radius;
      const lz = Math.sin(angle) * radius * 0.94;
      const x = isl.x + lx;
      const z = isl.z + lz;
      const y = isl.id === 'central'
        ? baseHeight(x, z)
        : islandHeight(isl, lx, lz, t);
      positions.push(x, y, z);
      uvs.push(x / (ISLAND_RADIUS * 2) + 0.5, z / (ISLAND_RADIUS * 2) + 0.5);
    }
  }

  for (let ring = 0; ring < rings; ring++) {
    for (let s = 0; s < segments; s++) {
      const next = (s + 1) % segments;
      const a = ring * segments + s;
      const b = ring * segments + next;
      const c = (ring + 1) * segments + s;
      const d = (ring + 1) * segments + next;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const group = new THREE.Group();
  group.name = `terrain-${isl.id}`;
  const top = new THREE.Mesh(geometry, grassMaterials[isl.id]);
  top.receiveShadow = true;
  top.castShadow = false;
  group.add(top);

  const lipPositions = [];
  const lipUvs = [];
  const lipIndices = [];
  for (let s = 0; s < segments; s++) {
    const angle = (s / segments) * Math.PI * 2;
    const radius = islandEdgeRadius(isl, angle);
    const lx = Math.cos(angle) * radius;
    const lz = Math.sin(angle) * radius * 0.94;
    const x = isl.x + lx;
    const z = isl.z + lz;
    const y = isl.id === 'central'
      ? baseHeight(x, z)
      : islandHeight(isl, lx, lz, 1);
    lipPositions.push(x, y, z, isl.x + lx * 0.985, y - 2.6, isl.z + lz * 0.985);
    lipUvs.push(s / segments, 1, s / segments, 0);
  }
  for (let s = 0; s < segments; s++) {
    const next = (s + 1) % segments;
    const a = s * 2;
    const b = a + 1;
    const c = next * 2;
    const d = c + 1;
    lipIndices.push(a, c, b, b, c, d);
  }
  const lipGeometry = new THREE.BufferGeometry();
  lipGeometry.setAttribute('position', new THREE.Float32BufferAttribute(lipPositions, 3));
  lipGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(lipUvs, 2));
  lipGeometry.setIndex(lipIndices);
  lipGeometry.computeVertexNormals();
  const lip = new THREE.Mesh(lipGeometry, M.creamShade);
  lip.castShadow = true;
  lip.receiveShadow = true;
  group.add(lip);

  return group;
}

function buildBridgeSurface(bridge) {
  const group = new THREE.Group();
  group.name = bridge.id;
  const steps = 64;
  const across = 6;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = bridgePoint(bridge, t);
    const tan = bridgeTangent(bridge, t);
    const len = Math.hypot(tan.x, tan.z) || 1;
    const px = -tan.z / len;
    const pz = tan.x / len;
    const baseY = THREE.MathUtils.lerp(bridge.startHeight, bridge.endHeight, t) + Math.sin(t * Math.PI) * 2.2;

    for (let j = 0; j <= across; j++) {
      const u = j / across - 0.5;
      const offset = u * bridge.width;
      const crown = (1 - 4 * u * u) * 0.32;
      positions.push(p.x + px * offset, baseY + crown, p.z + pz * offset);
      uvs.push(t * 18, (u + 0.5) * 2);
    }
  }
  const row = across + 1;
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < across; j++) {
      const a = i * row + j;
      const b = a + 1;
      const c = (i + 1) * row + j;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const deck = new THREE.Mesh(geometry, M.roadTile);
  deck.receiveShadow = true;
  group.add(deck);

  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const p = bridgePoint(bridge, t);
    const baseY = THREE.MathUtils.lerp(bridge.startHeight, bridge.endHeight, t) + Math.sin(t * Math.PI) * 2.2;
    const underside = new THREE.Mesh(
      new THREE.SphereGeometry(bridge.width * 0.62, 18, 12),
      i % 3 === 0 ? M.cloudShade : M.cream
    );
    underside.position.set(p.x, baseY - 2.6, p.z);
    underside.scale.set(1.05, 0.38, 1.05);
    underside.receiveShadow = true;
    group.add(underside);
  }

  return group;
}

export function createTerrain() {
  const group = new THREE.Group();
  group.name = 'terrain';
  for (const isl of ISLANDS) group.add(buildIslandSurface(isl));
  for (const bridge of BRIDGES) group.add(buildBridgeSurface(bridge));
  return group;
}
