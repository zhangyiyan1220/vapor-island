import * as THREE from 'three';
import { createRenderer, updateRendererQuality } from './core/renderer.js';
import { createScene, updateSceneFog } from './core/scene.js';
import { createCamera } from './core/camera.js';
import { createLights } from './core/lights.js';
import { createPostFX } from './core/postfx.js';
import { registerUpdate, tick } from './core/animation.js';
import { setupInteraction } from './core/interaction.js';
import { createNavigation } from './core/navigation.js';
import { M, updateMaterialQuality } from './core/materials.js';
import { initPerformance, getSettings, updateFpsTracking, getQuality, setQuality, isAutoMode, setAutoMode, getAverageFps, QUALITY_LEVELS } from './core/performance.js';
import { createSocialManager } from './core/social.js';

import { terrainHeight } from './world/terrain.js';
import { createTerrain } from './world/terrain.js';
import { createIslandBase } from './world/island.js';
import { createBridges } from './world/bridges.js';
import { createCloudSea } from './world/cloud-sea.js';
import { createSky } from './world/sky.js';
import { createRoads, MAIN_ROAD_CURVE } from './world/roads.js';
import { ISLANDS, ISLAND_BY_ID, BRIDGES } from './world/world-config.js';
import { createInteriorManager } from './world/interiors.js';
import { LAYOUT, SCATTER } from './world/layout.js';
import { DISTRICTS, CHESTS, SHARDS, PORTALS, scatterForIsland } from './world/world-layout.js';

import { createPinkBuilding } from './assets/building-pink.js';
import { createGlassTower } from './assets/building-tower.js';
import { createDomeBuilding } from './assets/building-dome.js';
import { createHouse } from './assets/building-house.js';
import { createStarTower } from './assets/star-tower.js';
import { createCRT } from './assets/crt-tv.js';
import { createRetroComputer } from './assets/retro-computer.js';
import { createRobot } from './assets/robot.js';
import { createCar } from './assets/car.js';
import { createBillboard } from './assets/billboard.js';
import { createNeonSign } from './assets/neon-sign.js';
import { createNeonHeart } from './assets/neon-heart.js';
import { createRainbow } from './assets/rainbow.js';
import { createStreetlight } from './assets/streetlight.js';
import { createPalmTree } from './assets/palm-tree.js';
import { createBush } from './assets/bush.js';
import { createFlower } from './assets/flower.js';
import { createGrassTuft } from './assets/grass-tuft.js';
import { createBatchedGrass, createBatchedFlowers, createBatchedBushes } from './core/instanced-vegetation.js';
import { createSearchlight } from './assets/searchlight.js';
import { createCloud } from './assets/cloud.js';
import { createPlayerCharacter } from './assets/player-character.js';
import { createTreasureChest } from './assets/treasure-chest.js';
import { createStardustShard } from './assets/stardust-shard.js';
import { createPortal } from './assets/portal.js';
import { createLandmark } from './assets/landmark.js';

import { createProgression } from './game/progression.js';
import { createHUD } from './ui/hud.js';

// 初始化性能系统
initPerformance();
const perf = getSettings();

const canvas = document.getElementById('world');
const renderer = createRenderer(canvas);
const scene = createScene();
const { camera, controls } = createCamera(canvas);
const lights = createLights(scene);
const { composer, resize } = createPostFX(renderer, scene, camera);

const focusables = [];
const colliders = [];
const veggies = [];
const islandContent = new Map(ISLANDS.map((isl) => [isl.id, new THREE.Group()]));
for (const g of islandContent.values()) scene.add(g);
function nearestIslandId(x, z) {
  let best = ISLANDS[0], bd = Infinity;
  for (const isl of ISLANDS) {
    const d = (x - isl.x) ** 2 + (z - isl.z) ** 2;
    if (d < bd) { bd = d; best = isl; }
  }
  return best.id;
}
let progression;
const interiors = createInteriorManager(scene, {
  onRoomCreated: (entry) => progression && progression.applySavedToEntities([entry.chestEntity, ...entry.shardEntities])
});

const chestEntities = CHESTS.map((c) => ({
  ...c,
  object: place(createTreasureChest({ tint: c.tint, glow: c.glow }), c.x, c.z, { rot: Math.random() * Math.PI * 2 })
}));
const shardEntities = SHARDS.map((s, i) => ({
  id: `shard-${i}`,
  x: s.x, z: s.z,
  object: place(createStardustShard({ color: s.color, scale: 0.9 + (i % 3) * 0.1 }), s.x, s.z)
}));

let enterableSeq = 0;
function registerEnterable({ name, building, localDoor, rot = 0, accent = '#FF6FD8', style = 'house', label = 'OPEN' }) {
  const id = `b${enterableSeq++}`;
  const entry = interiors.register({
    id, name, building, localDoor, rot, accent, style, label,
    seed: 700 + enterableSeq * 37
  });
  chestEntities.push(entry.chestEntity);
  shardEntities.push(...entry.shardEntities);
}

function addBoxCollider(object) {
  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(object);
  const w = box.max.x - box.min.x;
  const d = box.max.z - box.min.z;
  if (!isFinite(w) || !isFinite(d) || w > 65 || d > 65) return;
  colliders.push({
    minX: box.min.x, maxX: box.max.x,
    minZ: box.min.z, maxZ: box.max.z,
    yMax: box.max.y
  });
}

function place(object, x, z, { y = 0, rot = 0, collide = false, veggie = false } = {}) {
  object.position.set(x, terrainHeight(x, z) + y, z);
  object.rotation.y = rot;
  islandContent.get(nearestIslandId(x, z)).add(object);
  if (object.userData.focus) focusables.push(object);
  if (collide) addBoxCollider(object);
  if (veggie) { veggies.push({ object, x, z }); object.traverse((c) => { if (c.isMesh) c.castShadow = false; }); }
  return object;
}

// ---------------- 世界基础 ----------------
scene.add(createSky());
scene.add(createCloudSea());
scene.add(createIslandBase());
scene.add(createTerrain());
scene.add(createBridges());
scene.add(createRoads());

const facadeMap = { A: M.facadeA, B: M.facadeB, C: M.facadeC };

// ---------------- 主城岛（v2 资产完整保留） ----------------
for (const item of LAYOUT.pinkBuildings) {
  const b = place(createPinkBuilding({
    width: item.w, depth: item.d, floors: item.floors, seed: item.seed,
    signText: item.sign, signColor: item.color
  }), item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
  registerEnterable({
    name: `${item.sign} 商楼`, building: b, rot: item.rot || 0,
    accent: item.color, style: 'shop', label: 'OPEN',
    localDoor: { x: -item.w * 0.24, z: item.d / 2 + 0.8, width: 2.8 }
  });
}
for (const item of LAYOUT.towers) {
  const b = place(createGlassTower({
    width: item.w, depth: item.d, floors: item.floors,
    facade: facadeMap[item.facade], crown: item.crown, accent: item.accent
  }), item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
  registerEnterable({
    name: '玻璃大厦', building: b, rot: item.rot || 0,
    accent: item.accent, style: 'shop', label: 'LOBBY',
    localDoor: { x: 0, z: item.d / 2 + 3.6, width: 3.8 }
  });
}
for (const item of LAYOUT.domes) {
  const b = place(createDomeBuilding({ radius: item.r, height: item.h, tint: item.tint, signText: item.sign }),
    item.pos[0], item.pos[1], { collide: true });
  registerEnterable({
    name: `${item.sign} 圆顶屋`, building: b,
    accent: item.tint === 'pink' ? '#FF6FD8' : '#6FE3FF', style: 'house', label: 'OPEN',
    localDoor: { x: 0, z: item.r + 0.9, width: 3.0 }
  });
}
for (const item of LAYOUT.houses) {
  const b = place(createHouse({ roofColor: item.roof }), item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
  registerEnterable({
    name: '奶油小屋', building: b, rot: item.rot || 0,
    accent: item.roof === 'pink' ? '#FF6FD8' : '#6FE3FF', style: 'house', label: 'HOME',
    localDoor: { x: -9 * 0.16, z: 8 / 2 + 0.8, width: 2.5 }
  });
}
for (const item of LAYOUT.starTowers) {
  place(createStarTower({ height: item.h, starColor: item.color }), item.pos[0], item.pos[1], { collide: true });
}
for (const item of LAYOUT.crts) {
  place(createCRT({
    width: item.w, height: item.h, depth: item.d, screen: item.screen,
    bodyColor: item.body === 'strawberry' ? M.strawberry : M.creamWarm
  }), item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
}
for (const item of LAYOUT.computers) {
  place(createRetroComputer({ scale: item.scale }), item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
}
for (const item of LAYOUT.robots) {
  place(createRobot({ scale: item.scale, bodyColor: item.body === 'strawberry' ? M.strawberry : M.mint }),
    item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
}
for (const item of LAYOUT.billboards) {
  place(createBillboard({ width: item.w, height: item.h, screen: item.screen }),
    item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
}
for (const item of LAYOUT.neonSigns) {
  place(createNeonSign({ text: item.text, color: item.color, width: item.w, height: item.h, flicker: true }),
    item.pos[0], item.pos[1], { y: item.y, rot: item.rot || 0 });
}
place(createNeonHeart({ size: LAYOUT.heart.size }), LAYOUT.heart.pos[0], LAYOUT.heart.pos[1], { y: LAYOUT.heart.y });
place(createRainbow({ radius: LAYOUT.rainbow.radius }), LAYOUT.rainbow.pos[0], LAYOUT.rainbow.pos[1], { rot: LAYOUT.rainbow.rot });
for (const item of LAYOUT.searchlights) {
  place(createSearchlight({ color: '#FFE9A8', height: 92 }), item.pos[0], item.pos[1], { y: item.offset });
}
for (const [x, z, height, lean] of LAYOUT.palmTrees) {
  place(createPalmTree({ height, lean, seed: Math.floor(x * 13 + z * 7 + 500) }), x, z);
  colliders.push({ x, z, r: 1.2, yMax: 30 });
}
// 主城岛批量植被（InstancedMesh 大幅减少 draw call）
const centralBushes = createBatchedBushes(SCATTER.bushes);
islandContent.get('central').add(centralBushes);
veggies.push({ object: centralBushes, x: 0, z: 0 });

const centralFlowers = createBatchedFlowers(SCATTER.flowers);
islandContent.get('central').add(centralFlowers);
veggies.push({ object: centralFlowers, x: 0, z: 0 });

const centralGrass = createBatchedGrass(SCATTER.grass);
islandContent.get('central').add(centralGrass);
veggies.push({ object: centralGrass, x: 0, z: 0 });

for (const [x, z] of SCATTER.streetlights) {
  place(createStreetlight(), x, z);
}

// ---------------- 外围六岛精细资产 ----------------
for (const isl of ISLANDS) {
  if (isl.id === 'central') continue;
  const d = DISTRICTS[isl.id] || {};
  const wx = (lx) => isl.x + lx;
  const wz = (lz) => isl.z + lz;

  for (const item of d.pink || []) {
    const b = place(createPinkBuilding({
      width: item.w, depth: item.d, floors: item.floors, seed: item.seed,
      signText: item.sign, signColor: item.color
    }), wx(item.lx), wz(item.lz), { collide: true });
    registerEnterable({
      name: `${isl.name} · ${item.sign}`, building: b,
      accent: item.color, style: 'shop', label: 'OPEN',
      localDoor: { x: -item.w * 0.24, z: item.d / 2 + 0.8, width: 2.8 }
    });
  }
  for (const item of d.towers || []) {
    const b = place(createGlassTower({
      width: item.w, depth: item.d, floors: item.floors,
      facade: facadeMap[item.facade], crown: item.crown, accent: item.accent
    }), wx(item.lx), wz(item.lz), { collide: true });
    registerEnterable({
      name: `${isl.name} 大厦`, building: b,
      accent: item.accent, style: 'shop', label: 'LOBBY',
      localDoor: { x: 0, z: item.d / 2 + 3.6, width: 3.8 }
    });
  }
  for (const item of d.domes || []) {
    const b = place(createDomeBuilding({ radius: item.r, height: item.h, tint: item.tint, signText: item.sign }),
      wx(item.lx), wz(item.lz), { collide: true });
    registerEnterable({
      name: `${item.sign} 圆顶屋`, building: b,
      accent: item.tint === 'pink' ? '#FF6FD8' : '#6FE3FF', style: 'house', label: 'OPEN',
      localDoor: { x: 0, z: item.r + 0.9, width: 3.0 }
    });
  }
  for (const item of d.houses || []) {
    const b = place(createHouse({ roofColor: item.roof }), wx(item.lx), wz(item.lz), { rot: item.rot || 0, collide: true });
    registerEnterable({
      name: `${isl.name} 小屋`, building: b, rot: item.rot || 0,
      accent: item.roof === 'pink' ? '#FF6FD8' : '#6FE3FF', style: 'house', label: 'HOME',
      localDoor: { x: -9 * 0.16, z: 8 / 2 + 0.8, width: 2.5 }
    });
  }
  for (const item of d.stars || []) {
    place(createStarTower({ height: item.h, starColor: item.color }), wx(item.lx), wz(item.lz), { collide: true });
  }
  for (const item of d.signs || []) {
    place(createNeonSign({ text: item.text, color: item.color, width: item.w, height: item.h, flicker: true }),
      wx(item.lx), wz(item.lz), { y: item.y, rot: item.rot || 0 });
  }
  for (const item of d.billboards || []) {
    place(createBillboard({ width: item.w, height: item.h, screen: item.screen }),
      wx(item.lx), wz(item.lz), { rot: item.rot || 0, collide: true });
  }
  for (const item of d.crts || []) {
    place(createCRT({
      width: item.w, height: item.h, depth: item.d, screen: item.screen,
      bodyColor: item.body === 'strawberry' ? M.strawberry : M.creamWarm
    }), wx(item.lx), wz(item.lz), { rot: item.rot || 0, collide: true });
  }
  for (const item of d.computers || []) {
    place(createRetroComputer({ scale: item.scale }), wx(item.lx), wz(item.lz), { rot: item.rot || 0, collide: true });
  }
  for (const item of d.robots || []) {
    place(createRobot({ scale: item.scale, bodyColor: item.body === 'strawberry' ? M.strawberry : M.mint }),
      wx(item.lx), wz(item.lz), { rot: item.rot || 0, collide: true });
  }
  for (const item of d.hearts || []) {
    place(createNeonHeart({ size: item.size, color: item.color || '#FF6FD8' }), wx(item.lx), wz(item.lz));
  }
  for (const item of d.rainbows || []) {
    place(createRainbow({ radius: item.radius }), wx(item.lx), wz(item.lz), { rot: item.rot || 0 });
  }
  for (const item of d.clouds || []) {
    place(createCloud({ scale: item.scale, puffs: 7, seed: Math.floor(wx(item.lx)) }), wx(item.lx), wz(item.lz));
  }
  for (const [lx, lz, h, lean] of d.palms || []) {
    place(createPalmTree({ height: h, lean, seed: Math.floor(wx(lx) * 11 + wz(lz)) }), wx(lx), wz(lz));
    colliders.push({ x: wx(lx), z: wz(lz), r: 1.2, yMax: 30 });
  }
  for (const [lx, lz] of d.lamps || []) {
    place(createStreetlight(), wx(lx), wz(lz));
  }
  for (const arch of d.arches || []) {
    const a = place(createTorusArch(arch.r), wx(arch.lx), wz(arch.lz), { rot: arch.rot || 0 });
    a.userData.update = undefined;
  }
  for (const boat of d.boats || []) {
    place(createDockBoat(boat.color), wx(boat.lx), wz(boat.lz), { rot: boat.rot || 0 });
  }

  const scatter = scatterForIsland(isl);
  // 外围岛屿批量植被（InstancedMesh）
  const islBushes = createBatchedBushes(scatter.bushes);
  islandContent.get(isl.id).add(islBushes);
  veggies.push({ object: islBushes, x: isl.x, z: isl.z });

  const islFlowers = createBatchedFlowers(scatter.flowers);
  islandContent.get(isl.id).add(islFlowers);
  veggies.push({ object: islFlowers, x: isl.x, z: isl.z });

  const islGrass = createBatchedGrass(scatter.grass);
  islandContent.get(isl.id).add(islGrass);
  veggies.push({ object: islGrass, x: isl.x, z: isl.z });

  // 区域主题地标
  const landmark = createLandmark(isl.id);
  if (landmark && isl.landmark) {
    place(landmark, isl.landmark.x, isl.landmark.z, { collide: true });
  }
}

/** 星尘遗迹的奶油拱门（独立网格） */
function createTorusArch(radius) {
  const g = new THREE.Group();
  g.name = 'ruin-arch';
  const arc = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.52, 12, 36, Math.PI),
    M.creamWarm
  );
  arc.position.y = 0.4;
  arc.castShadow = true;
  arc.receiveShadow = true;
  g.add(arc);
  for (const side of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.75, 2.2, 12), M.tileCream);
    pillar.position.set(side * radius, 1.1, 0);
    pillar.castShadow = true;
    g.add(pillar);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), M.emissiveWarm);
    cap.position.set(side * radius, 2.4, 0);
    g.add(cap);
  }
  return g;
}

/** 港湾停泊小船 */
function createDockBoat(tint = 'pink') {
  const g = new THREE.Group();
  g.name = 'dock-boat';
  const hull = new THREE.Mesh(
    new THREE.CapsuleGeometry(1.1, 4.2, 8, 16),
    tint === 'mint' ? M.mint : M.strawberry
  );
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(1, 1, 0.62);
  hull.position.y = 0.7;
  hull.castShadow = true;
  g.add(hull);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.24, 1.7), M.wood);
  deck.position.y = 1.15;
  g.add(deck);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.4, 8), M.brass);
  mast.position.y = 3.6;
  g.add(mast);
  const sail = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.4, 3), M.cream);
  sail.position.set(0.2, 4.2, 0);
  sail.rotation.y = Math.PI / 2;
  g.add(sail);
  return g;
}

// ---------------- 云桥路灯与霓虹灯串 ----------------
for (const bridge of BRIDGES) {
  [0.25, 0.5, 0.75].forEach((t, k) => {
    const p = bridge.samples[Math.round(t * (bridge.samples.length - 1))];
    const len = Math.hypot(bridge.control.x - bridge.start.x, bridge.control.z - bridge.start.z) || 1;
    const px = -(bridge.control.z - bridge.start.z) / len;
    const pz = (bridge.control.x - bridge.start.x) / len;
    const half = bridge.width * 0.5 - 0.7;
    const side = k % 2 ? 1 : -1;
    const lx = p.x + px * half * side;
    const lz = p.z + pz * half * side;
    place(createStreetlight({ height: 6.2 }), lx, lz, { y: terrainHeight(p.x, p.z) - terrainHeight(lx, lz) });
  });
}

// ---------------- 玩法实体 ----------------
const portalEntities = PORTALS.map((p) => ({
  ...p,
  object: place(createPortal({ color: p.color, label: p.name }), p.x, p.z)
}));

// ---------------- 车流与萤火粒子 ----------------
const carStates = LAYOUT.cars.map((item) => {
  const car = createCar({ color: item.color });
  scene.add(car);
  return { car, t: item.t, dir: item.dir, speed: item.speed };
});
registerUpdate((dt) => {
  for (const state of carStates) {
    state.t = (state.t + dt * state.speed * state.dir + 1) % 1;
    const point = MAIN_ROAD_CURVE.getPointAt(state.t);
    const tangent = MAIN_ROAD_CURVE.getTangentAt(state.t).normalize();
    state.car.position.set(point.x, point.y + 0.2, point.z);
    state.car.rotation.y = Math.atan2(-tangent.z, tangent.x) + (state.dir < 0 ? Math.PI : 0);
  }
}, 3);

const fireflyPositions = [];
const fireflyColors = [];
const fireflyMultiplier = perf.fireflyCount;
for (const isl of ISLANDS) {
  const n = Math.floor((isl.id === 'central' ? 320 : 120) * fireflyMultiplier);
  for (let i = 0; i < n; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 8 + Math.random() * isl.radius * 0.92;
    const x = isl.x + Math.cos(angle) * radius;
    const z = isl.z + Math.sin(angle) * radius * 0.94;
    fireflyPositions.push(x, terrainHeight(x, z) + 1 + Math.random() * 14, z);
    const warm = Math.random();
    fireflyColors.push(1, 0.6 + warm * 0.34, 0.4 + warm * 0.52);
  }
}
const fireflyGeometry = new THREE.BufferGeometry();
fireflyGeometry.setAttribute('position', new THREE.Float32BufferAttribute(fireflyPositions, 3));
fireflyGeometry.setAttribute('color', new THREE.Float32BufferAttribute(fireflyColors, 3));
const fireflies = new THREE.Points(fireflyGeometry, new THREE.PointsMaterial({
  size: 0.32, vertexColors: true, transparent: true, opacity: 0.78,
  depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
}));
scene.add(fireflies);
registerUpdate((dt, elapsed) => {
  fireflies.material.opacity = 0.6 + Math.sin(elapsed * 1.3) * 0.16;
}, 8);

// ---------------- 角色与三模式导航 ----------------
const character = createPlayerCharacter();
scene.add(character);
const spawn = { x: ISLAND_BY_ID.central.spawn.x, z: ISLAND_BY_ID.central.spawn.z, yaw: 0 };
const orbitNav = setupInteraction(camera, controls, canvas, focusables);
const navigation = createNavigation({
  camera, canvas, controls, orbitNav, character,
  terrainHeight: interiors.groundHeight,
  isWalkableFn: interiors.walkable,
  getColliders: () => interiors.active ? interiors.colliders() : colliders,
  spawn,
  onModeChange: (mode) => {
    hud.setMode(mode);
    if (mode === 'orbit') hud.showToast('全景轨道视角 · 拖拽旋转，点击聚焦');
  }
});

// ---------------- 玩法进度与 HUD ----------------
let hud;
const doorHooks = [(x, z) => {
  const door = interiors.nearestDoor(x, z);
  if (!door) return null;
  return {
    text: door.kind === 'enter' ? `进入 ${door.name}` : `离开 ${door.name}`,
    action: () => {
      const dest = door.kind === 'enter' ? interiors.enter(door.entry.id) : interiors.exit();
      if (!dest) return;
      navigation.teleport(dest.x, dest.z, dest.yaw);
      navigation.third.reset();
      progression.audio.portal();
      if (hud) hud.showToast(door.kind === 'enter' ? `进入 · ${door.name}` : `离开 · ${door.name}`, 'special');
    }
  };
}];

progression = createProgression({
  chests: chestEntities,
  shards: shardEntities,
  portals: portalEntities,
  interactHooks: doorHooks,
  onEvent: (type, data) => {
    if (!hud) return;
    if (type === 'quest') {
      hud.showToast(`任务完成 · ${data.quest.title}`, 'special');
    } else if (type === 'discover') {
      hud.showToast(`发现新区域 · ${data.island.name}`, 'special');
    } else if (type === 'chest') {
      hud.showToast(`开启宝箱 · 获得 ✦ ${data.reward} 星尘`, 'special');
    } else if (type === 'portal') {
      hud.showToast(`传送门已点亮 · ${data.portal.name}`, 'special');
    } else if (type === 'teleportMenu') {
      if (data.newlyLit) hud.showToast(`${data.portal.name} 传送门已点亮`, 'special');
      hud.openTeleport(progression.snapshot().portalSet, currentIslandId());
    }
  }
});

function currentIslandId() {
  let best = ISLANDS[0];
  let bestD = Infinity;
  for (const isl of ISLANDS) {
    const d = Math.hypot(navigation.player.position.x - isl.x, navigation.player.position.z - isl.z);
    if (d < bestD) { bestD = d; best = isl; }
  }
  return best.id;
}

hud = createHUD(document.getElementById('hud-root'), {
  onMode: (mode) => navigation.setMode(mode),
  onTeleport: (islandId) => {
    const isl = ISLAND_BY_ID[islandId];
    if (!isl) return;
    if (interiors.active) interiors.exit();
    let tx = isl.spawn ? isl.spawn.x : isl.portal.x;
    let tz = isl.spawn ? isl.spawn.z : isl.portal.z + 7;
    if (!navigation.teleport(tx, tz, 0)) {
      navigation.teleport(isl.portal.x, isl.portal.z + 10, 0);
    }
    if (navigation.mode === 'orbit') navigation.setMode('third');
    progression.audio.teleport();
    hud.showToast(`已传送至 · ${isl.name}`, 'special');
  },
  onToggleAudio: () => {
    progression.audio.muted = !progression.audio.muted;
    if (!progression.audio.muted) progression.audio.unlock();
    return progression.audio.muted;
  }
});
hud.setMode(navigation.mode);
hud.showToast('欢迎来到奶油云岛 · 星尘纪元', 'special');

window.addEventListener('keydown', (event) => {
  const tag = event.target && event.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (event.code === 'KeyE') {
    event.preventDefault();
    progression.interact();
  } else if (event.code === 'KeyH') {
    hud.toggleVisible();
  } else if (event.code === 'Escape') {
    if (hud.teleportOpen) {
      hud.closeTeleport();
    } else if (hud.socialOpen) {
      hud.closeSocial();
    }
  }
});

// ---------------- 每帧逻辑：玩法、灯光跟随、细节可见性 ----------------
registerUpdate((dt) => {
  const pos = navigation.player.position;
  progression.update(dt, pos);
  hud.update(
    dt, progression.snapshot(), pos,
    navigation.mode === 'third' ? navigation.third.yaw : navigation.first.yaw,
    interiors.active ? `${interiors.active.name} · 室内` : null
  );
  hud.setLockHint(
    navigation.mode === 'first' && !navigation.first.locked && !hud.anyModalOpen
  );

  const focusX = navigation.mode === 'orbit' ? controls.target.x : pos.x;
  const focusZ = navigation.mode === 'orbit' ? controls.target.z : pos.z;
  lights.follow(focusX, focusZ);
}, 95);

let veggieAccum = 0;
registerUpdate((dt) => {
  veggieAccum += dt;
  if (veggieAccum < 0.28) return;
  veggieAccum = 0;
  const px = navigation.player.position.x;
  const pz = navigation.player.position.z;
  const veggieDist = perf.veggieCullDistance;
  for (const v of veggies) {
    v.object.visible = (v.x - px) ** 2 + (v.z - pz) ** 2 < veggieDist * veggieDist;
  }
}, 96);

// ---------------- 按岛屿距离裁剪远处内容，保证大世界流畅 ----------------
let cullAccum = 0;
registerUpdate((dt) => {
  cullAccum += dt;
  if (cullAccum < 0.35) return;
  cullAccum = 0;
  const fx = navigation.mode === "orbit" ? controls.target.x : navigation.player.position.x;
  const fz = navigation.mode === "orbit" ? controls.target.z : navigation.player.position.z;
  const islandCullDist = perf.islandCullDistance;
  for (const isl of ISLANDS) {
    const d = Math.hypot(fx - isl.x, fz - isl.z);
    islandContent.get(isl.id).visible = d < isl.radius + islandCullDist;
  }
}, 97);

window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  resize(width, height);
});
canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());

// 应用质量切换
function applyQualityChange() {
  updateRendererQuality(renderer);
  updateMaterialQuality();
  updateSceneFog(scene);
  if (lights.updateQuality) lights.updateQuality();
  if (composer && composer.updateQuality) composer.updateQuality();
  // 更新裁剪距离
  perf.islandCullDistance = getSettings().islandCullDistance;
  perf.veggieCullDistance = getSettings().veggieCullDistance;
}

// 暴露画质切换 API 到 HUD
window.__quality = {
  get: getQuality,
  set: (level) => {
    if (setQuality(level)) {
      applyQualityChange();
      return true;
    }
    return false;
  },
  isAuto: isAutoMode,
  setAuto: (enabled) => {
    setAutoMode(enabled);
    applyQualityChange();
  },
  getFps: getAverageFps,
  levels: QUALITY_LEVELS
};

// 社交模块
const socialMgr = createSocialManager();
window.__social = socialMgr;

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  tick(dt, clock.elapsedTime);

  // FPS 追踪和自适应性能调整
  const fpsResult = updateFpsTracking(dt);
  if (fpsResult.changed) {
    applyQualityChange();
    if (hud && hud.showToast) {
      const qualityNames = { low: '流畅模式', medium: '平衡模式', high: '精美模式' };
      const msg = fpsResult.reason === 'downgrade'
        ? `性能优化 · 已切换至${qualityNames[fpsResult.newQuality]}`
        : `性能提升 · 已切换至${qualityNames[fpsResult.newQuality]}`;
      hud.showToast(msg, 'special');
    }
  }

  composer.render();
}
window.__world = {
  scene, camera, renderer, composer, controls,
  navigation, progression, hud, colliders, interiors,
  chests: chestEntities, shards: shardEntities, portals: portalEntities
};

// 初始化岛屿可见性（单次，不再重复）
for (const isl of ISLANDS) {
  const d = Math.hypot(spawn.x - isl.x, spawn.z - isl.z);
  islandContent.get(isl.id).visible = d < isl.radius + perf.islandCullDistance;
}
animate();
