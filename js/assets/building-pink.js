import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, roundedBox, cyl, sphere, tube } from '../core/geometry.js';
import { mulberry32 } from '../core/textures.js';
import { createNeonSign } from './neon-sign.js';
import { getSettings } from '../core/performance.js';

const FLOOR_HEIGHT = 3.15;

function addWindow(parent, x, y, z, rotY, lit, rand) {
  // 简化版窗户：只用一个平面+发光材质，性能大幅提升
  const perf = getSettings();

  if (perf.pixelRatio <= 1.1) {
    // 低画质：单个平面窗户
    const windowMesh = mesh(
      new THREE.PlaneGeometry(1.2, 1.5),
      lit ? (rand() > 0.55 ? M.emissiveWarm : M.windowGlass) : M.glassDark,
      { x, y, z }
    );
    windowMesh.rotation.y = rotY;
    windowMesh.castShadow = false;
    windowMesh.receiveShadow = false;
    parent.add(windowMesh);
  } else {
    // 中高画质：保留简化的窗框+玻璃
    const holder = new THREE.Group();
    holder.position.set(x, y, z);
    holder.rotation.y = rotY;

    // 窗框（简化）
    const frame = mesh(new THREE.BoxGeometry(1.34, 1.68, 0.12), M.plum, { cast: false, receive: false });
    holder.add(frame);

    // 玻璃
    const glass = mesh(
      new THREE.PlaneGeometry(1.1, 1.44),
      lit ? (rand() > 0.55 ? M.emissiveWarm : M.windowGlass) : M.glassDark,
      { z: 0.07 }
    );
    glass.castShadow = false;
    glass.receiveShadow = false;
    holder.add(glass);

    // 窗台（简化为一个 box）
    const sill = mesh(new THREE.BoxGeometry(1.5, 0.14, 0.36), M.cream, { y: -0.9, z: 0.08, cast: false, receive: false });
    holder.add(sill);

    parent.add(holder);
  }
}

export function createPinkBuilding({
  width = 13,
  depth = 11,
  floors = 5,
  seed = 1,
  signText = 'C2P',
  signColor = '#FF6FD8',
  bodyMaterial = M.tilePink
} = {}) {
  const perf = getSettings();
  const group = new THREE.Group();
  group.name = 'building-pink';
  group.userData.focus = true;
  const rand = mulberry32(seed);
  const totalHeight = floors * FLOOR_HEIGHT;

  // 基础
  const foundation = mesh(roundedBox(width + 1.2, 0.8, depth + 1.2, 0.24, 3), M.tilePlum, { y: 0.4 });
  group.add(foundation);

  const body = mesh(roundedBox(width, totalHeight, depth, 0.36, 4), bodyMaterial, {
    y: 0.8 + totalHeight / 2
  });
  group.add(body);

  // 楼板（减少数量）
  const slabStep = perf.pixelRatio <= 1.1 ? 2 : 1;
  for (let i = 0; i <= floors; i += slabStep) {
    const y = 0.8 + i * FLOOR_HEIGHT;
    const slab = mesh(roundedBox(width + 0.44, 0.24, depth + 0.44, 0.1, 2), i === 0 ? M.cream : M.plumSoft, { y });
    group.add(slab);
  }

  // 角柱
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pillar = mesh(roundedBox(0.52, totalHeight + 0.4, 0.52, 0.2, 3), M.plum, {
        x: sx * (width / 2 - 0.2),
        y: 0.8 + totalHeight / 2,
        z: sz * (depth / 2 - 0.2)
      });
      group.add(pillar);
    }
  }

  // 窗户 - 减少密度
  const frontCount = Math.max(2, Math.floor((width - 1.6) / 2.2));
  const sideCount = Math.max(2, Math.floor((depth - 1.6) / 2.2));
  const windowFloorStep = perf.pixelRatio <= 1.1 ? 2 : 1; // 低画质隔层有窗

  for (let floor = 0; floor < floors; floor += windowFloorStep) {
    const y = 0.8 + floor * FLOOR_HEIGHT + FLOOR_HEIGHT * 0.55;
    for (let i = 0; i < frontCount; i++) {
      const x = -width / 2 + 1.15 + (i * (width - 2.3)) / Math.max(1, frontCount - 1);
      addWindow(group, x, y, depth / 2 + 0.08, 0, rand() > 0.35, rand);
      addWindow(group, x, y, -depth / 2 - 0.08, Math.PI, rand() > 0.4, rand);
    }
    for (let i = 0; i < sideCount; i++) {
      const z = -depth / 2 + 1.15 + (i * (depth - 2.3)) / Math.max(1, sideCount - 1);
      addWindow(group, -width / 2 - 0.08, y, z, -Math.PI / 2, rand() > 0.55, rand);
      addWindow(group, width / 2 + 0.08, y, z, Math.PI / 2, rand() > 0.55, rand);
    }
  }

  // 门
  const door = mesh(roundedBox(2.1, 2.7, 0.24, 0.14, 3), M.plum, {
    x: -width * 0.24,
    y: 2.15,
    z: depth / 2 + 0.14
  });
  group.add(door);
  const doorGlass = mesh(roundedBox(1.55, 1.9, 0.08, 0.06, 2), M.emissiveWarm, {
    x: door.position.x,
    y: 2.25,
    z: depth / 2 + 0.3,
    cast: false
  });
  group.add(doorGlass);
  const handle = mesh(sphere(0.11, 8, 6), M.brass, {
    x: door.position.x + 0.7,
    y: 1.9,
    z: depth / 2 + 0.36
  });
  group.add(handle);

  // 遮阳篷（减少条纹数）
  const awningCount = Math.max(4, Math.floor(frontCount * 1.2));
  for (let i = 0; i < awningCount; i++) {
    const stripeWidth = (width + 0.8) / awningCount;
    const stripe = mesh(
      roundedBox(stripeWidth - 0.02, 0.14, 1.5, 0.06, 2),
      i % 2 === 0 ? M.strawberry : M.creamWarm,
      {
        x: -(width + 0.8) / 2 + stripeWidth * (i + 0.5),
        y: 3.72,
        z: depth / 2 + 0.78,
        rx: -0.16
      }
    );
    group.add(stripe);
  }

  // 阳台（减少数量）
  const balconyStep = perf.pixelRatio <= 1.1 ? 3 : 2;
  for (let floor = 1; floor < floors; floor += balconyStep) {
    const balcony = new THREE.Group();
    balcony.position.set(width * 0.2, 0.8 + floor * FLOOR_HEIGHT + 0.2, depth / 2 + 0.2);
    const deck = mesh(roundedBox(3.4, 0.18, 1.5, 0.08, 2), M.cream, { z: 0.6 });
    balcony.add(deck);
    // 栏杆（简化为2根）
    for (let i = 0; i < 3; i++) {
      const bar = mesh(cyl(0.045, 0.045, 0.9, 6), M.metal, {
        x: -1.5 + i * 1.5,
        y: 0.55,
        z: 1.3
      });
      balcony.add(bar);
    }
    const rail = mesh(roundedBox(3.4, 0.1, 0.1, 0.04, 2), M.metal, { y: 1.0, z: 1.3 });
    balcony.add(rail);
    group.add(balcony);
  }

  // 女儿墙
  const parapet = new THREE.Group();
  parapet.position.y = 0.8 + totalHeight;
  for (const sx of [-1, 1]) {
    parapet.add(mesh(roundedBox(width + 0.4, 0.9, 0.36, 0.12, 2), M.plum, {
      x: 0, y: 0.45, z: sx * (depth / 2 + 0.1)
    }));
    parapet.add(mesh(roundedBox(0.36, 0.9, depth + 0.4, 0.12, 2), M.plum, {
      x: sx * (width / 2 + 0.1), y: 0.45, z: 0
    }));
  }
  group.add(parapet);

  // 屋顶设备（简化）
  const tank = mesh(cyl(1.05, 1.05, 1.8, 16), M.metal, {
    x: -width * 0.24, y: 0.8 + totalHeight + 1.5, z: -depth * 0.2
  });
  group.add(tank);
  const tankTop = mesh(sphere(1.05, 12, 8), M.metal, { x: tank.position.x, y: tank.position.y + 0.9, z: tank.position.z });
  tankTop.scale.y = 0.5;
  group.add(tankTop);

  const hvac = mesh(roundedBox(2.1, 1.2, 1.5, 0.12, 2), M.darkMetal, {
    x: width * 0.2, y: 0.8 + totalHeight + 0.6, z: depth * 0.18
  });
  group.add(hvac);

  const mast = mesh(cyl(0.09, 0.14, 6.5, 8), M.metal, {
    x: width * 0.32, y: 0.8 + totalHeight + 3.5, z: -depth * 0.28
  });
  group.add(mast);
  const beacon = mesh(sphere(0.22, 8, 6), M.emissivePink, {
    x: mast.position.x, y: 0.8 + totalHeight + 6.9, z: mast.position.z, cast: false
  });
  group.add(beacon);

  // 招牌
  const sign = createNeonSign({
    text: signText,
    color: signColor,
    width: Math.min(width * 0.92, 10.5),
    height: 2.35,
    flicker: rand() > 0.6
  });
  sign.position.set(0, 0.8 + totalHeight + 1.6, depth / 2 + 0.32);
  group.add(sign);

  // 侧面招牌（减少到1个）
  const sideWords = ['OPEN', 'NEON', '24H'];
  const sideColors = ['#FF6FD8', '#6FE3FF', '#FFE9A8'];
  const sideSign = createNeonSign({
    text: sideWords[seed % sideWords.length],
    color: sideColors[seed % sideColors.length],
    width: 3.6,
    height: 1.5,
    light: false
  });
  sideSign.rotation.y = Math.PI / 2;
  sideSign.position.set(width / 2 + 0.36, 0.8 + 2 * FLOOR_HEIGHT + 0.6, 0);
  group.add(sideSign);

  return group;
}
