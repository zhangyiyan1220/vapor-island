import * as THREE from 'three';

/**
 * 大世界配置：七座浮空岛 + 12 条云桥。
 * 主城岛 (central) 的坐标、半径与地形公式与 v2 完全一致，保证原有资产零位移。
 */

export const ISLANDS = [
  {
    id: 'central', name: '奶油主城', subtitle: 'Cream Central',
    x: 0, z: 0, radius: 88, yOffset: 0, seed: 91,
    accent: '#FF6FD8', grass: '#CFE8DA',
    portal: { x: 12, z: 46 }, spawn: { x: 6, z: 48 }
  },
  {
    id: 'bazaar', name: '草莓夜市', subtitle: 'Strawberry Bazaar',
    x: -215, z: -135, radius: 68, yOffset: 2, seed: 211,
    accent: '#FF6FD8', grass: '#E9D6DC',
    portal: { x: -215, z: -112 }, landmark: { x: -215, z: -150 }
  },
  {
    id: 'lagoon', name: '薄荷湖畔', subtitle: 'Mint Lagoon',
    x: 210, z: -150, radius: 72, yOffset: -1, seed: 307,
    accent: '#6FE3FF', grass: '#BFDFD4',
    portal: { x: 210, z: -124 }, landmark: { x: 210, z: -168 }
  },
  {
    id: 'ruins', name: '星尘遗迹', subtitle: 'Stardust Ruins',
    x: -235, z: 155, radius: 70, yOffset: 4, seed: 419,
    accent: '#FFE9A8', grass: '#D4CBE2',
    portal: { x: -235, z: 178 }, landmark: { x: -235, z: 140 }
  },
  {
    id: 'garden', name: '云朵花园', subtitle: 'Cloud Garden',
    x: 220, z: 165, radius: 66, yOffset: 1, seed: 523,
    accent: '#FFC2D6', grass: '#CFE9CE',
    portal: { x: 220, z: 188 }, landmark: { x: 220, z: 148 }
  },
  {
    id: 'harbor', name: '霓虹港湾', subtitle: 'Neon Harbor',
    x: 0, z: -270, radius: 74, yOffset: -2, seed: 631,
    accent: '#6FE3FF', grass: '#C6DCE4',
    portal: { x: 0, z: -244 }, landmark: { x: 0, z: -292 }
  },
  {
    id: 'valley', name: '复古电视谷', subtitle: 'CRT Valley',
    x: 0, z: 270, radius: 64, yOffset: 3, seed: 733,
    accent: '#FFD98A', grass: '#E4D8D6',
    portal: { x: 0, z: 294 }, landmark: { x: 0, z: 252 }
  }
];

export const ISLAND_BY_ID = Object.fromEntries(ISLANDS.map((i) => [i.id, i]));

const BRIDGE_PAIRS = [
  ['central', 'bazaar', 12, 14],
  ['central', 'lagoon', 12, -14],
  ['central', 'ruins', 12, 16],
  ['central', 'garden', 12, -16],
  ['central', 'harbor', 13, 20],
  ['central', 'valley', 13, -20],
  ['bazaar', 'ruins', 11, -18],
  ['lagoon', 'garden', 11, 18],
  ['bazaar', 'harbor', 11, 16],
  ['lagoon', 'harbor', 11, -16],
  ['ruins', 'valley', 11, -16],
  ['garden', 'valley', 11, 16]
];

export const BRIDGES = BRIDGE_PAIRS.map(([from, to, width, arc], index) => {
  const a = ISLAND_BY_ID[from];
  const b = ISLAND_BY_ID[to];
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const dist = Math.hypot(dx, dz);
  const ux = dx / dist;
  const uz = dz / dist;
  const px = -uz;
  const pz = ux;

  const start = {
    x: a.x + ux * a.radius * 0.86,
    z: a.z + uz * a.radius * 0.86
  };
  const end = {
    x: b.x - ux * b.radius * 0.86,
    z: b.z - uz * b.radius * 0.86
  };
  const control = {
    x: (start.x + end.x) * 0.5 + px * arc,
    z: (start.z + end.z) * 0.5 + pz * arc
  };

  // 预采样中心线，供高度查询与网格生成共用
  const samples = [];
  const count = 64;
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const mt = 1 - t;
    samples.push({
      t,
      x: mt * mt * start.x + 2 * mt * t * control.x + t * t * end.x,
      z: mt * mt * start.z + 2 * mt * t * control.z + t * t * end.z
    });
  }

  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const s of samples) {
    minX = Math.min(minX, s.x); maxX = Math.max(maxX, s.x);
    minZ = Math.min(minZ, s.z); maxZ = Math.max(maxZ, s.z);
  }

  return {
    id: `bridge-${index}`,
    from, to, width, arc,
    start, control, end, samples,
    bounds: { minX: minX - width, maxX: maxX + width, minZ: minZ - width, maxZ: maxZ + width },
    accent: index % 2 === 0 ? '#FF6FD8' : '#6FE3FF'
  };
});

export function bridgePoint(bridge, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * bridge.start.x + 2 * mt * t * bridge.control.x + t * t * bridge.end.x,
    z: mt * mt * bridge.start.z + 2 * mt * t * bridge.control.z + t * t * bridge.end.z
  };
}

export function bridgeTangent(bridge, t) {
  const mt = 1 - t;
  return {
    x: 2 * mt * (bridge.control.x - bridge.start.x) + 2 * t * (bridge.end.x - bridge.control.x),
    z: 2 * mt * (bridge.control.z - bridge.start.z) + 2 * t * (bridge.end.z - bridge.control.z)
  };
}

export function islandAt(x, z) {
  for (const isl of ISLANDS) {
    const d = Math.hypot(x - isl.x, (z - isl.z) / 0.94);
    if (d <= isl.radius * 1.02) return isl;
  }
  return null;
}

export function nearestIsland(x, z) {
  let best = ISLANDS[0];
  let bestDist = Infinity;
  for (const isl of ISLANDS) {
    const d = Math.hypot(x - isl.x, z - isl.z);
    if (d < bestDist) { bestDist = d; best = isl; }
  }
  return best;
}

export const WORLD_BOUNDS = { minX: -340, maxX: 335, minZ: -380, maxZ: 370 };
