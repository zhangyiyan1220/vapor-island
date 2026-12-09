import * as THREE from 'three';
import { M } from '../core/materials.js';

export const ISLAND_RADIUS = 88;

export function terrainHeight(x, z) {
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

export function createTerrain() {
  const group = new THREE.Group();
  group.name = 'terrain';

  const rings = 72;
  const segments = 192;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let ring = 0; ring <= rings; ring++) {
    const t = ring / rings;
    for (let s = 0; s < segments; s++) {
      const angle = (s / segments) * Math.PI * 2;
      const radius = edgeRadius(angle) * t;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius * 0.94;
      const y = terrainHeight(x, z);
      positions.push(x, y, z);
      uvs.push((x / ISLAND_RADIUS + 1) / 2, (z / ISLAND_RADIUS + 1) / 2);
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

  const top = new THREE.Mesh(geometry, M.grass);
  top.receiveShadow = true;
  top.castShadow = false;
  group.add(top);

  const lipPositions = [];
  const lipUvs = [];
  const lipIndices = [];
  for (let s = 0; s < segments; s++) {
    const angle = (s / segments) * Math.PI * 2;
    const radius = edgeRadius(angle);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius * 0.94;
    const y = terrainHeight(x, z);
    lipPositions.push(x, y, z, x * 0.985, y - 2.6, z * 0.985);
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
