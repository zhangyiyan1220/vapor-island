function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const LAYOUT = {
  camera: { position: [94, 62, 120], target: [0, 14, -6] },

  pinkBuildings: [
    { pos: [-20, 30], w: 14, d: 12, floors: 5, sign: 'C2P', color: '#FF6FD8', seed: 101 },
    { pos: [17, 27], w: 13, d: 11, floors: 6, sign: 'LINE', color: '#6FE3FF', seed: 102 },
    { pos: [-23, 9], w: 12, d: 10, floors: 5, sign: 'ラーメン', color: '#FFE9A8', seed: 103 },
    { pos: [20, 5], w: 14, d: 12, floors: 7, sign: '24H', color: '#FF6FD8', seed: 104 },
    { pos: [-18, -10], w: 13, d: 11, floors: 6, sign: 'NEON', color: '#6FE3FF', seed: 105 },
    { pos: [22, -15], w: 12, d: 10, floors: 5, sign: 'CITY', color: '#FFE9A8', seed: 106 },
    { pos: [-36, 22], w: 11, d: 10, floors: 4, sign: 'TV', color: '#FF6FD8', seed: 107 },
    { pos: [33, 31], w: 12, d: 10, floors: 4, sign: 'LOVE', color: '#6FE3FF', seed: 108 }
  ],

  towers: [
    { pos: [-52, -52], w: 17, d: 16, floors: 15, facade: 'A', crown: 'spire', accent: '#6FE3FF', rot: 0.1 },
    { pos: [-30, -64], w: 16, d: 15, floors: 18, facade: 'B', crown: 'stepped', accent: '#FF6FD8', rot: -0.08 },
    { pos: [-8, -58], w: 15, d: 15, floors: 14, facade: 'C', crown: 'flat', accent: '#FFE9A8', rot: 0.04 },
    { pos: [14, -68], w: 18, d: 17, floors: 19, facade: 'A', crown: 'spire', accent: '#6FE3FF', rot: -0.05 },
    { pos: [38, -56], w: 16, d: 16, floors: 16, facade: 'B', crown: 'spire', accent: '#FF6FD8', rot: 0.12 },
    { pos: [58, -44], w: 14, d: 14, floors: 13, facade: 'C', crown: 'stepped', accent: '#FFE9A8', rot: -0.12 },
    { pos: [0, -80], w: 17, d: 16, floors: 20, facade: 'A', crown: 'spire', accent: '#6FE3FF', rot: 0.02 }
  ],

  domes: [
    { pos: [44, 34], r: 8, h: 16, tint: 'mint', sign: '24H' },
    { pos: [60, 12], r: 7, h: 14, tint: 'mint', sign: 'OPEN' },
    { pos: [42, -12], r: 8, h: 18, tint: 'pink', sign: 'LOVE' },
    { pos: [64, -30], r: 7, h: 15, tint: 'mint', sign: 'C2P' }
  ],

  houses: [
    { pos: [-52, 40], roof: 'pink', rot: 0.3 },
    { pos: [-63, 20], roof: 'mint', rot: -0.2 },
    { pos: [-48, 0], roof: 'pink', rot: 0.15 },
    { pos: [-64, -18], roof: 'mint', rot: -0.35 },
    { pos: [-40, 30], roof: 'pink', rot: 0.5 }
  ],

  starTowers: [
    { pos: [-46, -38], h: 34, color: '#FFE9A8' },
    { pos: [48, -34], h: 30, color: '#FF6FD8' }
  ],

  crts: [
    { pos: [-27, 62], w: 15, h: 12, d: 10, screen: 'synth', rot: 0.42 },
    { pos: [30, 50], w: 8.5, h: 6.8, d: 6, screen: 'face', rot: -0.3, body: 'strawberry' }
  ],

  computers: [{ pos: [11, 66], scale: 1.45, rot: -0.18 }],

  robots: [
    { pos: [-3, 52], scale: 1.55, rot: -0.4, body: 'mint' },
    { pos: [66, 40], scale: 1.5, rot: 0.6, body: 'strawberry' }
  ],

  cars: [
    { t: 0.12, color: '#9FC6DE', dir: 1, speed: 0.017 },
    { t: 0.48, color: '#E8BDC5', dir: -1, speed: 0.013 },
    { t: 0.78, color: '#FFD98A', dir: 1, speed: 0.02 }
  ],

  billboards: [
    { pos: [-30, 18], w: 9, h: 5, screen: 'city', rot: 0.5 },
    { pos: [27, 8], w: 10, h: 5.5, screen: 'synth', rot: -0.4 },
    { pos: [-38, -6], w: 8, h: 4.6, screen: 'synth', rot: 0.7 },
    { pos: [31, -24], w: 9, h: 5, screen: 'city', rot: -0.6 }
  ],

  neonSigns: [
    { pos: [-12, 42], y: 7, text: 'TAER', color: '#FF6FD8', w: 10, h: 2.8, rot: 0.2 },
    { pos: [12, 43], y: 6, text: '24H', color: '#6FE3FF', w: 7.6, h: 2.6, rot: -0.2 },
    { pos: [35, -4], y: 8, text: 'LINE', color: '#FF6FD8', w: 9.5, h: 2.8, rot: -0.5 },
    { pos: [-34, -18], y: 7, text: 'OPEN', color: '#FFE9A8', w: 8.6, h: 2.6, rot: 0.5 },
    { pos: [6, 26], y: 5, text: 'ネオン', color: '#6FE3FF', w: 9.4, h: 2.8, rot: 0 },
    { pos: [-44, 56], y: 5, text: 'C2P', color: '#FF6FD8', w: 9, h: 2.8, rot: 0.35 },
    { pos: [40, 62], y: 5, text: 'LOVE', color: '#6FE3FF', w: 10, h: 2.8, rot: -0.35 },
    { pos: [-4, 72], y: 4.5, text: 'スーパー', color: '#FFE9A8', w: 11, h: 3, rot: 0 }
  ],

  heart: { pos: [36, 30], y: 12, size: 5 },
  rainbow: { pos: [50, 20], radius: 19, rot: -0.2 },

  searchlights: [
    { pos: [-30, -64], offset: 67 },
    { pos: [14, -68], offset: 70 },
    { pos: [38, -56], offset: 60 }
  ],

  palmTrees: [
    [-56, 44, 11, 0.12], [-68, 30, 12, -0.1], [-44, 16, 10, 0.14], [-70, 2, 11, 0.08],
    [-54, -24, 12, -0.12], [-34, 44, 10, 0.1], [-28, -30, 11, 0.09],
    [38, 44, 12, 0.11], [50, 32, 11, -0.09], [70, 22, 12, 0.12], [46, 2, 10, -0.1],
    [72, -12, 11, 0.08], [58, -38, 12, -0.12], [34, -32, 10, 0.1],
    [26, 52, 11, 0.13], [-10, 62, 10, -0.08]
  ]
};

function makeScatter(seed, count, minR, maxR, avoidRoad = true) {
  const rand = rng(seed);
  const points = [];
  let attempts = 0;
  while (points.length < count && attempts < count * 20) {
    attempts++;
    const angle = rand() * Math.PI * 2;
    const radius = minR + rand() * (maxR - minR);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius * 0.94;
    if (avoidRoad) {
      const onMainRoad = Math.abs(z - 34 - Math.sin(x * 0.08) * 12) < 6 && Math.abs(x) < 18;
      const onCross = Math.abs(x - 4) < 6 && z > -30 && z < 20;
      if (onMainRoad || onCross) continue;
    }
    points.push([x, z, rand()]);
  }
  return points;
}

export const SCATTER = {
  bushes: makeScatter(201, 26, 18, 84),
  flowers: makeScatter(202, 64, 16, 82),
  grass: makeScatter(203, 110, 12, 86),
  streetlights: makeScatter(204, 12, 20, 78)
};
