import { ISLANDS, BRIDGES, bridgePoint } from './world-config.js';
import { mulberry32 } from '../core/textures.js';

/**
 * 外围六岛的精细资产分布、宝箱、星尘与传送门落点。
 * 建筑坐标为相对岛中心的局部坐标，组装时统一转换为世界坐标。
 */

export const DISTRICTS = {
  bazaar: {
    pink: [
      { lx: -28, lz: -22, w: 14, d: 12, floors: 6, sign: 'C2P', color: '#FF6FD8', seed: 1001 },
      { lx: 26, lz: -24, w: 13, d: 11, floors: 5, sign: 'ラーメン', color: '#FFE9A8', seed: 1002 },
      { lx: -30, lz: 14, w: 12, d: 10, floors: 4, sign: '24H', color: '#6FE3FF', seed: 1003 },
      { lx: 28, lz: 16, w: 14, d: 12, floors: 7, sign: 'LOVE', color: '#FF6FD8', seed: 1004 }
    ],
    signs: [
      { lx: -14, lz: -34, y: 6, text: 'LINE', color: '#6FE3FF', w: 9, h: 2.7, rot: 0.2 },
      { lx: 14, lz: -34, y: 6, text: 'OPEN', color: '#FFE9A8', w: 8.5, h: 2.6, rot: -0.2 },
      { lx: -38, lz: -4, y: 7, text: '24H', color: '#FF6FD8', w: 7.6, h: 2.6, rot: 1.2 },
      { lx: 38, lz: -4, y: 7, text: 'TV', color: '#6FE3FF', w: 6.5, h: 2.5, rot: -1.2 },
      { lx: -18, lz: 32, y: 5, text: 'ネオン', color: '#FFE9A8', w: 9.4, h: 2.8, rot: 0.3 },
      { lx: 18, lz: 32, y: 5, text: 'C2P', color: '#FF6FD8', w: 9, h: 2.8, rot: -0.3 }
    ],
    billboards: [
      { lx: -20, lz: -12, w: 9, h: 5, screen: 'synth', rot: 0.4 },
      { lx: 20, lz: -10, w: 10, h: 5.5, screen: 'city', rot: -0.4 }
    ],
    crts: [
      { lx: -40, lz: 32, w: 9, h: 7.2, d: 6, screen: 'face', rot: 0.5, body: 'strawberry' },
      { lx: 40, lz: 32, w: 8, h: 6.4, d: 5.5, screen: 'synth', rot: -0.5, body: 'cream' }
    ],
    robots: [{ lx: -10, lz: 18, scale: 1.6, body: 'strawberry', rot: 0.3 }],
    hearts: [{ lx: 0, lz: -42, size: 5 }],
    palms: [[-48, -28, 11, 0.1], [48, -28, 11, -0.1], [-50, 24, 10, 0.12], [50, 24, 10, -0.12]],
    lamps: [[-16, -22], [16, -22], [-16, 22], [16, 22]]
  },

  lagoon: {
    domes: [
      { lx: -32, lz: -26, r: 7, h: 14, tint: 'mint', sign: '24H' },
      { lx: 34, lz: -22, r: 8, h: 17, tint: 'mint', sign: 'OPEN' },
      { lx: 0, lz: 40, r: 7.5, h: 15, tint: 'pink', sign: 'LOVE' }
    ],
    houses: [
      { lx: -42, lz: 14, roof: 'mint', rot: 0.3 },
      { lx: 42, lz: 18, roof: 'pink', rot: -0.3 }
    ],
    signs: [
      { lx: -36, lz: 4, y: 6, text: 'MINT', color: '#6FE3FF', w: 9, h: 2.7, rot: 1.1 },
      { lx: 36, lz: 4, y: 6, text: '24H', color: '#FFE9A8', w: 7.6, h: 2.6, rot: -1.1 }
    ],
    billboards: [{ lx: -20, lz: 44, w: 9, h: 5, screen: 'city', rot: 0.3 }],
    palms: [
      [-46, -34, 12, 0.1], [46, -34, 12, -0.1], [-52, -8, 11, 0.12], [52, -8, 11, -0.12],
      [-44, 34, 11, 0.08], [44, 34, 11, -0.08], [-18, -46, 10, 0.1], [18, -46, 10, -0.1]
    ],
    lamps: [[-20, -20], [20, -20], [-20, 34], [20, 34]]
  },

  ruins: {
    stars: [
      { lx: -34, lz: -20, h: 32, color: '#FFE9A8' },
      { lx: 34, lz: -20, h: 28, color: '#FF6FD8' },
      { lx: -30, lz: 30, h: 30, color: '#6FE3FF' }
    ],
    towers: [
      { lx: 36, lz: 30, w: 14, d: 14, floors: 12, facade: 'B', crown: 'stepped', accent: '#FFE9A8', rot: 0.2 }
    ],
    arches: [
      { lx: -16, lz: -26, r: 6, rot: 0.3 },
      { lx: 18, lz: -26, r: 6, rot: -0.3 },
      { lx: -46, lz: 6, r: 5, rot: 1.1 },
      { lx: 46, lz: 6, r: 5, rot: -1.1 }
    ],
    hearts: [{ lx: 0, lz: -44, size: 4.5, color: '#FFE9A8' }],
    palms: [[-52, -28, 10, 0.1], [52, -28, 10, -0.1], [-48, 38, 11, 0.12], [48, 38, 11, -0.12]],
    lamps: [[-22, 8], [22, 8], [-22, -8], [22, -8]]
  },

  garden: {
    houses: [
      { lx: -28, lz: -24, roof: 'pink', rot: 0.4 },
      { lx: 28, lz: -24, roof: 'mint', rot: -0.4 },
      { lx: -30, lz: 28, roof: 'pink', rot: -0.2 }
    ],
    domes: [
      { lx: 32, lz: 28, r: 7, h: 15, tint: 'mint', sign: 'LOVE' }
    ],
    rainbows: [
      { lx: -20, lz: -36, radius: 15, rot: 0.2 },
      { lx: 24, lz: 36, radius: 13, rot: -0.3 }
    ],
    clouds: [
      { lx: -36, lz: 10, scale: 3.2 },
      { lx: 36, lz: 10, scale: 2.8 },
      { lx: 0, lz: -42, scale: 3.4 }
    ],
    robots: [{ lx: 14, lz: 22, scale: 1.5, body: 'mint', rot: -0.5 }],
    hearts: [{ lx: -14, lz: 12, size: 4.5 }],
    palms: [[-44, -30, 10, 0.1], [44, -30, 10, -0.1], [-46, 26, 11, 0.1], [46, 26, 11, -0.1]],
    lamps: [[-16, -14], [16, -14], [-16, 16], [16, 16]]
  },

  harbor: {
    towers: [
      { lx: -40, lz: 18, w: 15, d: 15, floors: 14, facade: 'A', crown: 'spire', accent: '#6FE3FF', rot: 0.1 },
      { lx: 40, lz: 18, w: 15, d: 15, floors: 12, facade: 'C', crown: 'stepped', accent: '#FF6FD8', rot: -0.1 }
    ],
    billboards: [
      { lx: -22, lz: -26, w: 10, h: 5.5, screen: 'synth', rot: 0.25 },
      { lx: 22, lz: -26, w: 10, h: 5.5, screen: 'city', rot: -0.25 },
      { lx: 0, lz: 44, w: 12, h: 6, screen: 'synth', rot: 0 }
    ],
    signs: [
      { lx: -44, lz: -14, y: 6, text: 'PORT', color: '#6FE3FF', w: 10, h: 2.8, rot: 1.3 },
      { lx: 44, lz: -14, y: 6, text: '24H', color: '#FF6FD8', w: 7.6, h: 2.6, rot: -1.3 }
    ],
    boats: [
      { lx: -18, lz: -48, rot: 0.3, color: 'pink' },
      { lx: 18, lz: -48, rot: -0.3, color: 'mint' }
    ],
    palms: [[-52, -26, 11, 0.1], [52, -26, 11, -0.1], [-52, 36, 12, 0.1], [52, 36, 12, -0.1]],
    lamps: [[-22, 2], [22, 2], [-22, -20], [22, -20]]
  },

  valley: {
    crts: [
      { lx: -30, lz: -18, w: 11, h: 9, d: 7.5, screen: 'synth', rot: 0.35, body: 'cream' },
      { lx: 30, lz: -18, w: 11, h: 9, d: 7.5, screen: 'face', rot: -0.35, body: 'strawberry' },
      { lx: -30, lz: 22, w: 8.5, h: 6.8, d: 6, screen: 'city', rot: 0.6, body: 'strawberry' },
      { lx: 30, lz: 22, w: 8.5, h: 6.8, d: 6, screen: 'synth', rot: -0.6, body: 'cream' }
    ],
    computers: [
      { lx: -12, lz: 18, scale: 1.5, rot: 0.2 },
      { lx: 12, lz: 18, scale: 1.5, rot: -0.2 }
    ],
    robots: [
      { lx: -16, lz: -24, scale: 1.6, body: 'mint', rot: 0.4 },
      { lx: 16, lz: -24, scale: 1.6, body: 'strawberry', rot: -0.4 }
    ],
    pink: [
      { lx: -42, lz: 2, w: 11, d: 10, floors: 4, sign: 'TV', color: '#FFE9A8', seed: 2001 },
      { lx: 42, lz: 2, w: 11, d: 10, floors: 4, sign: 'C2P', color: '#6FE3FF', seed: 2002 }
    ],
    palms: [[-44, -34, 10, 0.1], [44, -34, 10, -0.1], [-44, 34, 10, 0.1], [44, 34, 10, -0.1]],
    lamps: [[-14, -10], [14, -10], [-14, 12], [14, 12]]
  }
};

/** 宝箱落点：主城 4 个 + 每外岛 4 个 = 28 个 */
const CHEST_OFFSETS = {
  central: [[-64, 58], [66, 52], [-68, -54], [66, -48]],
  bazaar: [[-48, -40], [48, -38], [-46, 42], [46, 42]],
  lagoon: [[-50, -46], [52, -44], [-50, 44], [50, 44]],
  ruins: [[-50, -42], [50, -42], [-48, 44], [48, 44]],
  garden: [[-46, -38], [46, -38], [-46, 42], [46, 42]],
  harbor: [[-52, -40], [52, -40], [-50, 44], [50, 44]],
  valley: [[-44, -38], [44, -38], [-42, 40], [42, 40]]
};

export const CHESTS = [];
for (const isl of ISLANDS) {
  const offsets = CHEST_OFFSETS[isl.id] || [];
  offsets.forEach(([lx, lz], i) => {
    CHESTS.push({
      id: `chest-${isl.id}-${i}`,
      island: isl.id,
      x: isl.x + lx,
      z: isl.z + lz,
      tint: i % 3 === 0 ? 'pink' : i % 3 === 1 ? 'mint' : 'cream',
      glow: i % 2 === 0 ? '#FFE9A8' : '#6FE3FF',
      reward: 8 + i * 2
    });
  });
}

/** 星尘水晶：桥上沿路 + 各岛散布 */
export const SHARDS = [];
const shardRand = mulberry32(20261223);
BRIDGES.forEach((bridge, bi) => {
  for (const t of [0.16, 0.36, 0.56, 0.76]) {
    const p = bridgePoint(bridge, t);
    SHARDS.push({
      x: p.x + (shardRand() - 0.5) * 3,
      z: p.z + (shardRand() - 0.5) * 3,
      color: bi % 2 === 0 ? '#FFE9A8' : '#6FE3FF'
    });
  }
});
for (const isl of ISLANDS) {
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 + shardRand() * 0.5;
    const radius = isl.radius * (0.28 + shardRand() * 0.56);
    SHARDS.push({
      x: isl.x + Math.cos(angle) * radius,
      z: isl.z + Math.sin(angle) * radius * 0.94,
      color: i % 3 === 0 ? '#FF6FD8' : i % 3 === 1 ? '#6FE3FF' : '#FFE9A8'
    });
  }
}

export const PORTALS = ISLANDS.map((isl) => ({
  island: isl.id,
  name: isl.name,
  x: isl.portal.x,
  z: isl.portal.z,
  color: isl.accent
}));

/** 植被散点（确定性） */
export function scatterForIsland(isl) {
  const rand = mulberry32(isl.seed + 5000);
  const out = { bushes: [], flowers: [], grass: [] };
  const count = isl.id === 'central' ? 0 : 1;
  if (!count) return out;
  for (let i = 0; i < 14; i++) {
    const a = rand() * Math.PI * 2;
    const r = isl.radius * (0.28 + rand() * 0.62);
    out.bushes.push([isl.x + Math.cos(a) * r, isl.z + Math.sin(a) * r * 0.94, rand()]);
  }
  for (let i = 0; i < 36; i++) {
    const a = rand() * Math.PI * 2;
    const r = isl.radius * (0.2 + rand() * 0.72);
    out.flowers.push([isl.x + Math.cos(a) * r, isl.z + Math.sin(a) * r * 0.94, rand()]);
  }
  for (let i = 0; i < 44; i++) {
    const a = rand() * Math.PI * 2;
    const r = isl.radius * (0.18 + rand() * 0.76);
    out.grass.push([isl.x + Math.cos(a) * r, isl.z + Math.sin(a) * r * 0.94, rand()]);
  }
  return out;
}
