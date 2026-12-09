import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, roundedBox, cyl, sphere, tube } from '../core/geometry.js';
import { mulberry32 } from '../core/textures.js';
import { createNeonSign } from './neon-sign.js';

const FLOOR_HEIGHT = 3.15;

function addWindow(parent, x, y, z, rotY, lit, rand) {
  const holder = new THREE.Group();
  holder.position.set(x, y, z);
  holder.rotation.y = rotY;

  const frame = mesh(roundedBox(1.34, 1.68, 0.18, 0.09, 3), M.plum);
  holder.add(frame);

  const glass = mesh(
    roundedBox(1.1, 1.44, 0.1, 0.05, 3),
    lit ? (rand() > 0.62 ? M.emissiveWarm : M.windowGlass) : M.glassDark
  );
  glass.position.z = 0.1;
  holder.add(glass);

  if (lit && rand() > 0.55) {
    const blind = mesh(roundedBox(1.02, 0.2, 0.04, 0.03, 2), M.creamWarm, { y: 0.42, z: 0.16, cast: false });
    holder.add(blind);
  }

  const sill = mesh(roundedBox(1.5, 0.14, 0.36, 0.06, 3), M.cream, { y: -0.9, z: 0.08 });
  holder.add(sill);
  parent.add(holder);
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
  const group = new THREE.Group();
  group.name = 'building-pink';
  group.userData.focus = true;
  const rand = mulberry32(seed);
  const totalHeight = floors * FLOOR_HEIGHT;

  const foundation = mesh(roundedBox(width + 1.2, 0.8, depth + 1.2, 0.24, 4), M.tilePlum, { y: 0.4 });
  group.add(foundation);

  const body = mesh(roundedBox(width, totalHeight, depth, 0.36, 5), bodyMaterial, {
    y: 0.8 + totalHeight / 2
  });
  group.add(body);

  for (let i = 0; i <= floors; i++) {
    const y = 0.8 + i * FLOOR_HEIGHT;
    const slab = mesh(roundedBox(width + 0.44, 0.24, depth + 0.44, 0.1, 3), i === 0 ? M.cream : M.plumSoft, { y });
    group.add(slab);
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pillar = mesh(roundedBox(0.52, totalHeight + 0.4, 0.52, 0.2, 4), M.plum, {
        x: sx * (width / 2 - 0.2),
        y: 0.8 + totalHeight / 2,
        z: sz * (depth / 2 - 0.2)
      });
      group.add(pillar);
    }
  }

  const frontCount = Math.max(2, Math.floor((width - 1.6) / 1.85));
  const sideCount = Math.max(2, Math.floor((depth - 1.6) / 1.85));

  for (let floor = 0; floor < floors; floor++) {
    const y = 0.8 + floor * FLOOR_HEIGHT + FLOOR_HEIGHT * 0.55;
    for (let i = 0; i < frontCount; i++) {
      const x = -width / 2 + 1.15 + (i * (width - 2.3)) / Math.max(1, frontCount - 1);
      addWindow(group, x, y, depth / 2 + 0.08, 0, rand() > 0.32, rand);
      addWindow(group, x, y, -depth / 2 - 0.08, Math.PI, rand() > 0.38, rand);
    }
    for (let i = 0; i < sideCount; i++) {
      const z = -depth / 2 + 1.15 + (i * (depth - 2.3)) / Math.max(1, sideCount - 1);
      addWindow(group, -width / 2 - 0.08, y, z, -Math.PI / 2, rand() > 0.5, rand);
      addWindow(group, width / 2 + 0.08, y, z, Math.PI / 2, rand() > 0.5, rand);
    }
  }

  const door = mesh(roundedBox(2.1, 2.7, 0.24, 0.14, 4), M.plum, {
    x: -width * 0.24,
    y: 2.15,
    z: depth / 2 + 0.14
  });
  group.add(door);
  const doorGlass = mesh(roundedBox(1.55, 1.9, 0.08, 0.06, 3), M.emissiveWarm, {
    x: door.position.x,
    y: 2.25,
    z: depth / 2 + 0.3,
    cast: false
  });
  group.add(doorGlass);
  const handle = mesh(sphere(0.11, 12, 8), M.brass, {
    x: door.position.x + 0.7,
    y: 1.9,
    z: depth / 2 + 0.36
  });
  group.add(handle);

  const awningCount = Math.max(6, frontCount * 2);
  for (let i = 0; i < awningCount; i++) {
    const stripeWidth = (width + 0.8) / awningCount;
    const stripe = mesh(
      roundedBox(stripeWidth - 0.02, 0.14, 1.5, 0.06, 3),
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

  for (let floor = 1; floor < floors; floor += 2) {
    const balcony = new THREE.Group();
    balcony.position.set(width * 0.2, 0.8 + floor * FLOOR_HEIGHT + 0.2, depth / 2 + 0.2);
    const deck = mesh(roundedBox(3.4, 0.18, 1.5, 0.08, 3), M.cream, { z: 0.6 });
    balcony.add(deck);
    for (let i = 0; i < 7; i++) {
      const bar = mesh(cyl(0.045, 0.045, 0.9, 8), M.metal, {
        x: -1.5 + i * 0.5,
        y: 0.55,
        z: 1.3
      });
      balcony.add(bar);
    }
    const rail = mesh(roundedBox(3.4, 0.1, 0.1, 0.04, 2), M.metal, { y: 1.0, z: 1.3 });
    balcony.add(rail);
    group.add(balcony);
  }

  const parapet = new THREE.Group();
  parapet.position.y = 0.8 + totalHeight;
  for (const sx of [-1, 1]) {
    parapet.add(mesh(roundedBox(width + 0.4, 0.9, 0.36, 0.12, 3), M.plum, {
      x: 0, y: 0.45, z: sx * (depth / 2 + 0.1)
    }));
    parapet.add(mesh(roundedBox(0.36, 0.9, depth + 0.4, 0.12, 3), M.plum, {
      x: sx * (width / 2 + 0.1), y: 0.45, z: 0
    }));
  }
  group.add(parapet);

  const tank = mesh(cyl(1.05, 1.05, 1.8, 24), M.metal, {
    x: -width * 0.24, y: 0.8 + totalHeight + 1.5, z: -depth * 0.2
  });
  group.add(tank);
  const tankTop = mesh(sphere(1.05, 20, 12), M.metal, { x: tank.position.x, y: tank.position.y + 0.9, z: tank.position.z });
  tankTop.scale.y = 0.5;
  group.add(tankTop);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      group.add(mesh(cyl(0.09, 0.09, 0.65, 8), M.darkMetal, {
        x: tank.position.x + sx * 0.7,
        y: 0.8 + totalHeight + 0.55,
        z: tank.position.z + sz * 0.7
      }));
    }
  }

  const hvac = mesh(roundedBox(2.1, 1.2, 1.5, 0.12, 3), M.darkMetal, {
    x: width * 0.2, y: 0.8 + totalHeight + 0.6, z: depth * 0.18
  });
  group.add(hvac);
  for (let i = 0; i < 5; i++) {
    group.add(mesh(roundedBox(1.7, 0.07, 0.06, 0.02, 2), M.metal, {
      x: hvac.position.x, y: hvac.position.y - 0.35 + i * 0.18, z: hvac.position.z + 0.77, cast: false
    }));
  }

  const mast = mesh(cyl(0.09, 0.14, 6.5, 12), M.metal, {
    x: width * 0.32, y: 0.8 + totalHeight + 3.5, z: -depth * 0.28
  });
  group.add(mast);
  for (let i = 0; i < 3; i++) {
    group.add(mesh(cyl(0.04, 0.04, 2 - i * 0.3, 8), M.metal, {
      x: mast.position.x, y: mast.position.y + 1.2 + i * 1.1, z: mast.position.z, rz: Math.PI / 2, ry: i * 0.7
    }));
  }
  const beacon = mesh(sphere(0.22, 12, 8), M.emissivePink, {
    x: mast.position.x, y: 0.8 + totalHeight + 6.9, z: mast.position.z, cast: false
  });
  group.add(beacon);

  const sign = createNeonSign({
    text: signText,
    color: signColor,
    width: Math.min(width * 0.92, 10.5),
    height: 2.35,
    flicker: rand() > 0.6
  });
  sign.position.set(0, 0.8 + totalHeight + 1.6, depth / 2 + 0.32);
  group.add(sign);

  const pipes = mesh(tube([
    new THREE.Vector3(-width / 2 + 0.8, 1.6, depth / 2 + 0.6),
    new THREE.Vector3(-width / 2 + 0.8, 4.4, depth / 2 + 0.6),
    new THREE.Vector3(-width / 2 + 2.4, 4.6, depth / 2 + 0.6)
  ], 0.11, 32, 8).geometry, M.metal);
  group.add(pipes);

  const sideWords = ['OPEN', 'NEON', 'TV', '24H', 'ラーメン'];
  const sideColors = ['#FF6FD8', '#6FE3FF', '#FFE9A8'];
  for (let i = 0; i < 2; i++) {
    const sideSign = createNeonSign({
      text: sideWords[(seed + i) % sideWords.length],
      color: sideColors[(seed + i) % sideColors.length],
      width: 3.6,
      height: 1.5,
      light: false
    });
    sideSign.rotation.y = i === 0 ? Math.PI / 2 : -Math.PI / 2;
    sideSign.position.set(
      i === 0 ? width / 2 + 0.36 : -width / 2 - 0.36,
      0.8 + (i + 2) * FLOOR_HEIGHT + 0.6,
      0
    );
    group.add(sideSign);
  }

  const frontSign = createNeonSign({
    text: sideWords[(seed + 3) % sideWords.length],
    color: sideColors[(seed + 2) % sideColors.length],
    width: 4.4,
    height: 1.7,
    light: false
  });
  frontSign.position.set(-width * 0.26, 0.8 + 2 * FLOOR_HEIGHT + 1.1, depth / 2 + 0.42);
  group.add(frontSign);

  return group;
}
