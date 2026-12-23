import * as THREE from 'three';
import { M, neonMaterial, createScreenMaterial } from '../core/materials.js';
import { mesh, roundedBox, sphere, cyl, torus, box } from '../core/geometry.js';
import { createCRT } from './crt-tv.js';
import { createTreasureChest } from './treasure-chest.js';
import { createStardustShard } from './stardust-shard.js';
import { createNeonSign } from './neon-sign.js';
import { mulberry32 } from '../core/textures.js';

/**
 * 可探索建筑内景：奶油蒸汽波风格的精细房间。
 * 全部部件独立网格，不合并；房间局部坐标地面 y = 0，入口位于 z = -8.6，玩家面向 +Z。
 * 返回 { group, colliders, chest, shards }，colliders 为房间局部坐标的家具包围盒。
 */

function wallpaperTexture(accent) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFF3EC';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(232, 189, 197, 0.42)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 256; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
  }
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.16;
  for (let y = 16; y < 256; y += 32) {
    for (let x = 16; x < 256; x += 32) {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function floorTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#E8D6C8';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#F5E8DD' : '#E5D2C4';
      ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      ctx.strokeStyle = 'rgba(170, 140, 130, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x * 64 + 2.5, y * 64 + 2.5, 59, 59);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 4);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function skylineTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#29305C');
  grad.addColorStop(0.55, '#9A6C9E');
  grad.addColorStop(0.85, '#FFB79E');
  grad.addColorStop(1, '#FFE7C8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  const rand = mulberry32(7788);
  for (let i = 0; i < 24; i++) {
    const x = i * 22 + rand() * 8;
    const h = 40 + rand() * 115;
    const w = 14 + rand() * 16;
    ctx.fillStyle = i % 3 === 0 ? '#4B4258' : '#5E4E6C';
    ctx.fillRect(x, 256 - h, w, h);
    ctx.fillStyle = rand() > 0.5 ? '#FFE9A8' : '#6FE3FF';
    for (let wy = 256 - h + 8; wy < 250; wy += 11) {
      for (let wx = x + 3; wx < x + w - 3; wx += 6) {
        if (rand() > 0.45) ctx.fillRect(wx, wy, 3, 5);
      }
    }
  }
  ctx.fillStyle = '#FFF0E4';
  ctx.beginPath(); ctx.arc(410, 66, 28, 0, Math.PI * 2); ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function addCollider(list, minX, maxX, minZ, maxZ) {
  list.push({ minX, maxX, minZ, maxZ });
}

export function createInteriorRoom({ id, name = '房间', accent = '#FF6FD8', style = 'house', seed = 1 } = {}) {
  const group = new THREE.Group();
  group.name = `interior-${id}`;
  const colliders = [];
  const rand = mulberry32(seed + 313);

  const W = 20;
  const D = 18;
  const H = 8.4;
  const wallPaper = new THREE.MeshStandardMaterial({
    color: '#FFFFFF', map: wallpaperTexture(accent), roughness: 0.92
  });
  const floorMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: floorTexture(), roughness: 0.78 });
  const creamWall = new THREE.MeshStandardMaterial({ color: '#FFF4EC', roughness: 0.88 });

  // 地板（y=0 顶面）
  const floor = mesh(roundedBox(W, 0.5, D, 0.08, 3), floorMat, { y: -0.25 });
  floor.receiveShadow = true;
  group.add(floor);

  // 地毯
  const rug = mesh(roundedBox(8.6, 0.08, 6.4, 0.2, 3), style === 'shop' ? M.mint : M.tilePink, { y: 0.04, z: 0.4 });
  rug.receiveShadow = true;
  group.add(rug);
  const rugTrim = mesh(roundedBox(9.1, 0.04, 6.9, 0.15, 3), M.cream, { y: 0.02, z: 0.4, cast: false });
  group.add(rugTrim);

  // 墙与护墙板（不合并，独立网格）
  const wallDefs = [
    { x: 0, z: D / 2, w: W, ry: 0 },
    { x: -W / 2, z: 0, w: D, ry: Math.PI / 2 },
    { x: W / 2, z: 0, w: D, ry: -Math.PI / 2 },
    { x: -W / 2 + 3.3, z: -D / 2, w: W - 6.6, ry: 0 },
    { x: W / 2 - 3.3, z: -D / 2, w: W - 6.6, ry: 0 }
  ];
  for (const w of wallDefs) {
    const panel = mesh(box(w.w, H, 0.36), wallPaper, { x: w.x, y: H / 2, z: w.z, ry: w.ry });
    panel.receiveShadow = true;
    group.add(panel);
    const wainscot = mesh(box(w.w, 1.7, 0.46), creamWall, { x: w.x, y: 0.85, z: w.z, ry: w.ry });
    wainscot.receiveShadow = true;
    group.add(wainscot);
    const rail = mesh(roundedBox(w.w, 0.16, 0.56, 0.05, 3), M.wood, { x: w.x, y: 1.78, z: w.z, ry: w.ry });
    group.add(rail);
  }

  // 天花与横梁（不投阴影，让主光自然照亮室内）
  const ceiling = mesh(box(W, 0.3, D), creamWall, { y: H + 0.15 });
  ceiling.castShadow = false;
  group.add(ceiling);
  for (let i = -2; i <= 2; i++) {
    const beam = mesh(roundedBox(W, 0.34, 0.42, 0.08, 3), M.wood, { y: H - 0.1, z: i * 3.4 });
    beam.castShadow = false;
    group.add(beam);
  }

  // 后墙大拱窗 + 霓虹城市夜景
  const viewMat = new THREE.MeshBasicMaterial({ map: skylineTexture() });
  const view = mesh(new THREE.PlaneGeometry(9.2, 4.6), viewMat, { y: 4.6, z: D / 2 - 0.22, cast: false });
  view.rotation.y = Math.PI;
  group.add(view);
  const windowFrame = mesh(torus(4.85, 0.18, 10, 48, Math.PI), M.wood, { y: 4.6, z: D / 2 - 0.25 });
  windowFrame.scale.set(1, 0.95, 1);
  group.add(windowFrame);
  for (const x of [-4.6, 0, 4.6]) {
    const mullion = mesh(roundedBox(0.16, 4.6, 0.18, 0.04, 2), M.wood, { x, y: 4.6, z: D / 2 - 0.28 });
    group.add(mullion);
  }
  const sill = mesh(roundedBox(9.8, 0.26, 0.6, 0.08, 3), M.cream, { y: 2.25, z: D / 2 - 0.34 });
  group.add(sill);

  // 吊灯
  const pendant = new THREE.Group();
  pendant.position.set(0, H - 0.15, 0.4);
  group.add(pendant);
  const cord = mesh(cyl(0.035, 0.035, 1.7, 8), M.brass, { y: -0.85 });
  pendant.add(cord);
  const shade = mesh(new THREE.ConeGeometry(1.05, 0.72, 24, 1, true), M.cream, { y: -1.85 });
  shade.material = shade.material.clone();
  shade.material.side = THREE.DoubleSide;
  pendant.add(shade);
  const bulb = mesh(sphere(0.28, 14, 10), M.emissiveWarm, { y: -2.15, cast: false });
  pendant.add(bulb);
  const lampLight = new THREE.PointLight('#FFE6B8', 1.5, 26, 1.6);
  lampLight.position.set(0, -2.4, 0);
  pendant.add(lampLight);

  // 书架（左墙）
  const shelf = new THREE.Group();
  shelf.position.set(-W / 2 + 0.55, 0, 1.8);
  group.add(shelf);
  const frame = mesh(roundedBox(0.85, 5.2, 6.4, 0.12, 3), M.wood, { y: 2.6 });
  shelf.add(frame);
  for (let row = 0; row < 4; row++) {
    const y = 1.1 + row * 1.12;
    const plank = mesh(roundedBox(0.98, 0.12, 6.1, 0.03, 2), M.creamWarm, { y });
    shelf.add(plank);
    const bookColors = ['#FF6FD8', '#6FE3FF', '#FFE9A8', '#E8BDC5', '#BFD8D0', '#4B4245'];
    for (let b = 0; b < 11; b++) {
      const bw = 0.24 + rand() * 0.16;
      const bh = 0.62 + rand() * 0.28;
      const book = mesh(roundedBox(0.55, bh, bw, 0.03, 2), new THREE.MeshStandardMaterial({
        color: bookColors[(b + row) % bookColors.length], roughness: 0.75
      }), { x: 0.22, y: y + bh / 2 + 0.06, z: -2.7 + b * 0.52 });
      if (rand() > 0.78) book.rotation.x = 0.14;
      shelf.add(book);
    }
  }
  addCollider(colliders, -W / 2, -W / 2 + 1.3, -1.6, 5.2);

  // 沙发与抱枕
  const sofa = new THREE.Group();
  sofa.position.set(4.6, 0, 3.4);
  sofa.rotation.y = -Math.PI / 2;
  group.add(sofa);
  const seat = mesh(roundedBox(4.6, 0.85, 1.7, 0.28, 4), M.strawberry, { y: 0.75 });
  sofa.add(seat);
  const back = mesh(roundedBox(4.6, 1.5, 0.42, 0.2, 4), M.strawberryDeep, { y: 1.55, z: 0.68 });
  sofa.add(back);
  for (const side of [-1, 1]) {
    const arm = mesh(roundedBox(0.48, 1.25, 1.8, 0.22, 4), M.strawberry, { x: side * 2.1, y: 1.1 });
    sofa.add(arm);
    const cushion = mesh(roundedBox(0.72, 0.68, 0.26, 0.22, 4), side < 0 ? M.mint : M.cream, {
      x: side * 1.25, y: 1.45, z: 0.36, rz: side * 0.2
    });
    sofa.add(cushion);
  }
  for (const side of [-1, 1]) {
    const leg = mesh(cyl(0.11, 0.13, 0.4, 10), M.brass, { x: side * 1.9, y: 0.2, z: -0.6 });
    sofa.add(leg);
  }
  addCollider(colliders, 3.4, 6.4, 0.9, 5.9);

  // 咖啡桌与杯子
  const table = new THREE.Group();
  table.position.set(1.0, 0, 2.4);
  group.add(table);
  const top = mesh(cyl(1.35, 1.35, 0.16, 32), M.wood, { y: 0.96 });
  table.add(top);
  const stem = mesh(cyl(0.16, 0.22, 0.9, 14), M.brass, { y: 0.48 });
  table.add(stem);
  const foot = mesh(cyl(0.72, 0.82, 0.12, 24), M.brass, { y: 0.06 });
  table.add(foot);
  const mug = mesh(cyl(0.16, 0.14, 0.32, 14), M.cream, { x: 0.4, y: 1.2, z: -0.2 });
  table.add(mug);
  const magazine = mesh(roundedBox(0.72, 0.05, 0.94, 0.02, 2), M.tileMint, { x: -0.35, y: 1.07, z: 0.25, ry: 0.3 });
  table.add(magazine);
  addCollider(colliders, -0.4, 2.4, 1.0, 3.8);

  // 复古电视与电视柜
  const tvStand = mesh(roundedBox(5.2, 1.15, 1.9, 0.16, 4), M.wood, { x: -1.2, y: 0.58, z: -6.3 });
  group.add(tvStand);
  const tv = createCRT({ width: 4.4, height: 3.2, depth: 2.2, screen: style === 'shop' ? 'city' : 'synth', bodyColor: M.creamWarm });
  tv.position.set(-1.2, 1.15, -6.3);
  tv.scale.setScalar(0.78);
  group.add(tv);
  addCollider(colliders, -3.9, 1.5, -7.4, -5.2);

  // 盆栽
  const pot = mesh(cyl(0.58, 0.44, 0.86, 18), M.tilePink, { x: 7.4, y: 0.43, z: -5.4 });
  group.add(pot);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const leaf = mesh(sphere(0.42, 12, 8), M.mint, {
      x: 7.4 + Math.cos(a) * 0.52, y: 1.5 + (i % 3) * 0.35, z: -5.4 + Math.sin(a) * 0.52
    });
    leaf.scale.set(0.55, 1.4, 0.35);
    leaf.rotation.z = Math.cos(a) * 0.5;
    group.add(leaf);
  }
  addCollider(colliders, 6.7, 8.1, -6.1, -4.7);

  // 上楼楼梯（装饰性，带黄铜扶手）
  const stairGroup = new THREE.Group();
  stairGroup.position.set(6.4, 0, -0.8);
  group.add(stairGroup);
  for (let i = 0; i < 8; i++) {
    const step = mesh(roundedBox(2.4, 0.34, 0.62, 0.05, 3), M.wood, {
      x: 0, y: 0.17 + i * 0.42, z: 2.4 - i * 0.62
    });
    stairGroup.add(step);
  }
  const rail = mesh(roundedBox(0.12, 0.12, 6.4, 0.04, 2), M.brass, {
    x: -1.2, y: 3.0, z: 0.2, rx: -0.58
  });
  stairGroup.add(rail);
  addCollider(colliders, 5.0, 7.8, -3.8, 1.9);

  // 墙面霓虹装饰
  const wallSign = createNeonSign({ text: name.slice(0, 4).toUpperCase() || 'HOME', color: accent, width: 5.2, height: 1.5, flicker: false });
  wallSign.position.set(0, 5.8, D / 2 - 0.45);
  wallSign.rotation.y = Math.PI;
  group.add(wallSign);

  // 出口拱门与 EXIT 灯牌（位于后侧 z = -D/2，与玩家入口对齐）
  const exitGlow = neonMaterial(accent, 1.35);
  const exitFrame = mesh(roundedBox(3.6, 4.4, 0.34, 0.65, 6), M.plum, { x: 0, y: 2.2, z: -D / 2 + 0.22 });
  group.add(exitFrame);
  const exitPortal = mesh(roundedBox(2.7, 3.7, 0.16, 0.45, 6), new THREE.MeshBasicMaterial({
    color: accent, transparent: true, opacity: 0.26
  }), { x: 0, y: 1.95, z: -D / 2 + 0.42, cast: false });
  group.add(exitPortal);
  const exitSign = createNeonSign({ text: 'EXIT', color: '#FFE9A8', width: 2.8, height: 0.9, flicker: false });
  exitSign.position.set(0, 5.0, -D / 2 + 0.45);
  group.add(exitSign);
  const exitMat = mesh(roundedBox(4.2, 0.14, 1.4, 0.04, 2), exitGlow, { x: 0, y: 0.07, z: -D / 2 + 1.0, cast: false });
  group.add(exitMat);

  // 室内隐藏宝箱与星尘
  const chest = createTreasureChest({ tint: style === 'shop' ? 'mint' : 'pink', glow: accent });
  chest.position.set(-6.6, 0, 5.8);
  chest.rotation.y = 0.6;
  group.add(chest);
  const shards = [];
  for (let i = 0; i < 3; i++) {
    const s = createStardustShard({ color: i === 1 ? '#6FE3FF' : '#FFE9A8' });
    s.position.set(-5.2 + i * 1.6, 0, -2.4 + (i % 2) * 1.8);
    group.add(s);
    shards.push(s);
  }

  group.userData.roomBounds = { minX: -W / 2 + 1.1, maxX: W / 2 - 1.1, minZ: -D / 2 + 1.1, maxZ: D / 2 - 1.1 };
  group.userData.exitPosition = { x: 0, z: -D / 2 + 1.9 };
  group.userData.enterPosition = { x: 0, z: -D / 2 + 3.0 };

  return { group, colliders, chest, shards, accent };
}
