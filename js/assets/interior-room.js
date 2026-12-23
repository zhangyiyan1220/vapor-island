import * as THREE from 'three';
import { M, neonMaterial } from '../core/materials.js';
import { mesh, roundedBox, sphere, cyl, box } from '../core/geometry.js';
import { createTreasureChest } from './treasure-chest.js';
import { createStardustShard } from './stardust-shard.js';
import { createNeonSign } from './neon-sign.js';
import { mulberry32 } from '../core/textures.js';
import { getSettings } from '../core/performance.js';

/**
 * 简化版室内场景 - 大幅减少 mesh 数量，确保流畅进入
 */

function wallpaperTexture(accent) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFF3EC';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(232, 189, 197, 0.32)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 128; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 128); ctx.stroke();
  }
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.14;
  for (let y = 16; y < 128; y += 32) {
    for (let x = 16; x < 128; x += 32) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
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
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#E5D2C4';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#F5E8DD' : '#E0CEC0';
      ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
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
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#29305C');
  grad.addColorStop(0.55, '#9A6C9E');
  grad.addColorStop(0.85, '#FFB79E');
  grad.addColorStop(1, '#FFE7C8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  const rand = mulberry32(7788);
  for (let i = 0; i < 16; i++) {
    const x = i * 16 + rand() * 6;
    const h = 20 + rand() * 60;
    const w = 10 + rand() * 12;
    ctx.fillStyle = i % 3 === 0 ? '#4B4258' : '#5E4E6C';
    ctx.fillRect(x, 128 - h, w, h);
    ctx.fillStyle = rand() > 0.5 ? '#FFE9A8' : '#6FE3FF';
    for (let wy = 128 - h + 6; wy < 124; wy += 10) {
      for (let wx = x + 2; wx < x + w - 2; wx += 5) {
        if (rand() > 0.5) ctx.fillRect(wx, wy, 2, 3);
      }
    }
  }
  ctx.fillStyle = '#FFF0E4';
  ctx.beginPath(); ctx.arc(205, 32, 16, 0, Math.PI * 2); ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function addCollider(list, minX, maxX, minZ, maxZ) {
  list.push({ minX, maxX, minZ, maxZ });
}

// 缓存纹理，避免每个房间重复生成
let cachedWallPaper = null;
let cachedFloorTex = null;
let cachedSkyline = null;
let cachedAccent = null;

function getWallpaper(accent) {
  if (cachedWallPaper && cachedAccent === accent) return cachedWallPaper;
  cachedWallPaper = wallpaperTexture(accent);
  cachedAccent = accent;
  return cachedWallPaper;
}

function getFloorTex() {
  if (cachedFloorTex) return cachedFloorTex;
  cachedFloorTex = floorTexture();
  return cachedFloorTex;
}

function getSkyline() {
  if (cachedSkyline) return cachedSkyline;
  cachedSkyline = skylineTexture();
  return cachedSkyline;
}

export function createInteriorRoom({ id, name = '房间', accent = '#FF6FD8', style = 'house', seed = 1 } = {}) {
  const perf = getSettings();
  const group = new THREE.Group();
  group.name = `interior-${id}`;
  const colliders = [];
  const rand = mulberry32(seed + 313);

  const W = 20;
  const D = 18;
  const H = 8.4;

  const wallPaperMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF', map: getWallpaper(accent), roughness: 0.95
  });
  const floorMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: getFloorTex(), roughness: 0.82 });
  const creamWallMat = new THREE.MeshStandardMaterial({ color: '#FFF4EC', roughness: 0.92 });

  // 地板
  const floor = mesh(box(W, 0.5, D), floorMat, { y: -0.25 });
  floor.receiveShadow = false;
  floor.castShadow = false;
  group.add(floor);

  // 地毯（简化为一个 box）
  const rugColor = style === 'shop' ? M.mint : M.tilePink;
  const rug = mesh(box(8.6, 0.08, 6.4), rugColor, { y: 0.04, z: 0.4 });
  rug.castShadow = false;
  rug.receiveShadow = false;
  group.add(rug);

  // 墙壁（合并为更少的 mesh）
  const wallDefs = [
    { x: 0, z: D / 2, w: W, ry: 0 },
    { x: -W / 2, z: 0, w: D, ry: Math.PI / 2 },
    { x: W / 2, z: 0, w: D, ry: -Math.PI / 2 },
    { x: 0, z: -D / 2, w: W, ry: 0 }
  ];
  for (const w of wallDefs) {
    const panel = mesh(box(w.w, H, 0.36), wallPaperMat, { x: w.x, y: H / 2, z: w.z, ry: w.ry });
    panel.castShadow = false;
    panel.receiveShadow = false;
    group.add(panel);
    // 护墙板
    const wainscot = mesh(box(w.w, 1.7, 0.46), creamWallMat, { x: w.x, y: 0.85, z: w.z, ry: w.ry });
    wainscot.castShadow = false;
    wainscot.receiveShadow = false;
    group.add(wainscot);
  }

  // 天花
  const ceiling = mesh(box(W, 0.3, D), creamWallMat, { y: H + 0.15 });
  ceiling.castShadow = false;
  ceiling.receiveShadow = false;
  group.add(ceiling);

  // 后墙大窗户（简化）
  const viewMat = new THREE.MeshBasicMaterial({ map: getSkyline() });
  const view = mesh(new THREE.PlaneGeometry(9.2, 4.6), viewMat, { y: 4.6, z: D / 2 - 0.22, cast: false });
  view.rotation.y = Math.PI;
  group.add(view);
  const windowFrame = mesh(new THREE.TorusGeometry(4.85, 0.18, 6, 24, Math.PI), M.wood, { y: 4.6, z: D / 2 - 0.25 });
  windowFrame.scale.set(1, 0.95, 1);
  windowFrame.castShadow = false;
  group.add(windowFrame);
  const sill = mesh(box(9.8, 0.26, 0.6), M.cream, { y: 2.25, z: D / 2 - 0.34 });
  sill.castShadow = false;
  group.add(sill);

  // 吊灯（极简版 - 只有灯泡发光）
  const pendant = new THREE.Group();
  pendant.position.set(0, H - 0.5, 0.4);
  group.add(pendant);
  const bulb = mesh(sphere(0.35, 10, 8), M.emissiveWarm, { y: -1.8, cast: false });
  pendant.add(bulb);
  // 简化的灯罩
  const shade = mesh(new THREE.ConeGeometry(1.1, 0.7, 12, 1, true), M.cream, { y: -1.5 });
  shade.material = shade.material.clone();
  shade.material.side = THREE.DoubleSide;
  shade.castShadow = false;
  pendant.add(shade);

  // 书架（大幅简化 - 用书脊纹理平面代替 44 本书）
  const shelf = new THREE.Group();
  shelf.position.set(-W / 2 + 0.55, 0, 1.8);
  group.add(shelf);
  // 书架框架
  const frame = mesh(box(0.85, 5.2, 6.4), M.wood, { y: 2.6 });
  frame.castShadow = false;
  shelf.add(frame);
  // 书架面板（用纹理模拟书籍）
  const bookCanvas = document.createElement('canvas');
  bookCanvas.width = 256; bookCanvas.height = 256;
  const bctx = bookCanvas.getContext('2d');
  bctx.fillStyle = '#FFF0E4';
  bctx.fillRect(0, 0, 256, 256);
  const bookColors = ['#FF6FD8', '#6FE3FF', '#FFE9A8', '#E8BDC5', '#BFD8D0', '#4B4245'];
  for (let row = 0; row < 4; row++) {
    const y = row * 64 + 8;
    for (let b = 0; b < 11; b++) {
      const bw = 12 + (b * 7) % 10;
      const bh = 40 + (row * 13) % 16;
      bctx.fillStyle = bookColors[(b + row) % bookColors.length];
      bctx.fillRect(b * 22 + 4, y + (52 - bh) / 2, bw - 2, bh);
    }
  }
  const bookTex = new THREE.CanvasTexture(bookCanvas);
  bookTex.colorSpace = THREE.SRGBColorSpace;
  const bookMat = new THREE.MeshStandardMaterial({ map: bookTex, roughness: 0.8 });
  const bookPanel = mesh(new THREE.PlaneGeometry(6.1, 4.5), bookMat, { x: 0.43, y: 2.6, z: 0 });
  bookPanel.castShadow = false;
  shelf.add(bookPanel);
  // 层板（简化为3条）
  for (let row = 1; row < 4; row++) {
    const plank = mesh(box(0.98, 0.12, 6.1), M.creamWarm, { y: 1.1 + row * 1.12 });
    plank.castShadow = false;
    shelf.add(plank);
  }
  addCollider(colliders, -W / 2, -W / 2 + 1.3, -1.6, 5.2);

  // 沙发（简化版本 - 减少部件）
  const sofa = new THREE.Group();
  sofa.position.set(4.6, 0, 3.4);
  sofa.rotation.y = -Math.PI / 2;
  group.add(sofa);
  const seat = mesh(box(4.6, 0.85, 1.7), M.strawberry, { y: 0.75 });
  seat.castShadow = false;
  sofa.add(seat);
  const back = mesh(box(4.6, 1.5, 0.42), M.strawberryDeep, { y: 1.55, z: 0.68 });
  back.castShadow = false;
  sofa.add(back);
  // 简化扶手 - 2个
  for (const side of [-1, 1]) {
    const arm = mesh(box(0.48, 1.25, 1.8), M.strawberry, { x: side * 2.1, y: 1.1 });
    arm.castShadow = false;
    sofa.add(arm);
    const cushion = mesh(box(0.72, 0.6, 0.26), side < 0 ? M.mint : M.cream, {
      x: side * 1.25, y: 1.45, z: 0.36
    });
    cushion.castShadow = false;
    sofa.add(cushion);
  }
  addCollider(colliders, 3.4, 6.4, 0.9, 5.9);

  // 咖啡桌（简化）
  const table = new THREE.Group();
  table.position.set(1.0, 0, 2.4);
  group.add(table);
  const top = mesh(cyl(1.35, 1.35, 0.16, 12), M.wood, { y: 0.96 });
  top.castShadow = false;
  table.add(top);
  const stem = mesh(cyl(0.16, 0.22, 0.9, 8), M.brass, { y: 0.48 });
  stem.castShadow = false;
  table.add(stem);
  const foot = mesh(cyl(0.72, 0.82, 0.12, 10), M.brass, { y: 0.06 });
  foot.castShadow = false;
  table.add(foot);
  addCollider(colliders, -0.4, 2.4, 1.0, 3.8);

  // 电视柜（简化电视 - 用平面代替 CRT）
  const tvStand = mesh(box(5.2, 1.15, 1.9), M.wood, { x: -1.2, y: 0.58, z: -6.3 });
  tvStand.castShadow = false;
  group.add(tvStand);
  // 简化电视：一个框 + 发光屏幕
  const tvFrame = mesh(box(3.6, 2.6, 0.4), M.creamWarm, { x: -1.2, y: 1.65, z: -6.3 });
  tvFrame.castShadow = false;
  group.add(tvFrame);
  const tvScreen = mesh(new THREE.PlaneGeometry(3.2, 2.2), M.emissiveCyan, {
    x: -1.2, y: 1.65, z: -6.09, cast: false
  });
  group.add(tvScreen);
  addCollider(colliders, -3.9, 1.5, -7.4, -5.2);

  // 盆栽（简化 - 3片叶子）
  const pot = mesh(cyl(0.58, 0.44, 0.86, 10), M.tilePink, { x: 7.4, y: 0.43, z: -5.4 });
  pot.castShadow = false;
  group.add(pot);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leaf = mesh(sphere(0.5, 8, 6), M.mint, {
      x: 7.4 + Math.cos(a) * 0.45, y: 1.6 + i * 0.3, z: -5.4 + Math.sin(a) * 0.45
    });
    leaf.scale.set(0.55, 1.4, 0.35);
    leaf.rotation.z = Math.cos(a) * 0.5;
    leaf.castShadow = false;
    group.add(leaf);
  }
  addCollider(colliders, 6.7, 8.1, -6.1, -4.7);

  // 楼梯（简化 - 用斜面代替8级台阶）
  const stairGroup = new THREE.Group();
  stairGroup.position.set(6.4, 0, -0.8);
  group.add(stairGroup);
  // 简化为一个倾斜的 box
  const stairBody = mesh(box(2.4, 2.8, 4.2), M.wood, { y: 1.4, z: 0.3 });
  stairBody.castShadow = false;
  stairGroup.add(stairBody);
  addCollider(colliders, 5.0, 7.8, -3.8, 1.9);

  // 墙面霓虹装饰
  const wallSign = createNeonSign({ text: name.slice(0, 4).toUpperCase() || 'HOME', color: accent, width: 5.2, height: 1.5, flicker: false });
  wallSign.position.set(0, 5.8, D / 2 - 0.45);
  wallSign.rotation.y = Math.PI;
  group.add(wallSign);

  // 出口拱门（简化）
  const exitFrame = mesh(box(3.6, 4.4, 0.34), M.plum, { x: 0, y: 2.2, z: -D / 2 + 0.22 });
  exitFrame.castShadow = false;
  group.add(exitFrame);
  const exitPortal = mesh(box(2.7, 3.7, 0.16), new THREE.MeshBasicMaterial({
    color: accent, transparent: true, opacity: 0.26
  }), { x: 0, y: 1.95, z: -D / 2 + 0.42, cast: false });
  group.add(exitPortal);
  const exitSign = createNeonSign({ text: 'EXIT', color: '#FFE9A8', width: 2.8, height: 0.9, flicker: false });
  exitSign.position.set(0, 5.0, -D / 2 + 0.45);
  group.add(exitSign);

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
