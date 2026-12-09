import * as THREE from 'three';
import { createRenderer } from './core/renderer.js';
import { createScene } from './core/scene.js';
import { createCamera } from './core/camera.js';
import { createLights } from './core/lights.js';
import { createPostFX } from './core/postfx.js';
import { registerUpdate, tick } from './core/animation.js';
import { setupInteraction } from './core/interaction.js';
import { createFirstPerson } from './core/first-person.js';
import { M } from './core/materials.js';
import { terrainHeight } from './world/terrain.js';
import { createTerrain } from './world/terrain.js';
import { createIslandBase } from './world/island.js';
import { createSky } from './world/sky.js';
import { createRoads, MAIN_ROAD_CURVE } from './world/roads.js';
import { LAYOUT, SCATTER } from './world/layout.js';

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
import { createSearchlight } from './assets/searchlight.js';

const canvas = document.getElementById('world');
const renderer = createRenderer(canvas);
const scene = createScene();
const { camera, controls } = createCamera(canvas);
createLights(scene);
const { composer, resize } = createPostFX(renderer, scene, camera);

const focusables = [];
const colliders = [];

function addBoxCollider(object) {
  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(object);
  const w = box.max.x - box.min.x;
  const d = box.max.z - box.min.z;
  if (!isFinite(w) || !isFinite(d) || w > 60 || d > 60) return;
  colliders.push({ minX: box.min.x, maxX: box.max.x, minZ: box.min.z, maxZ: box.max.z });
}

function place(object, x, z, { y = 0, rot = 0, collide = false } = {}) {
  object.position.set(x, terrainHeight(x, z) + y, z);
  object.rotation.y = rot;
  scene.add(object);
  if (object.userData.focus) focusables.push(object);
  if (collide) addBoxCollider(object);
  return object;
}

scene.add(createSky());
scene.add(createIslandBase());
scene.add(createTerrain());
scene.add(createRoads());

const facadeMap = { A: M.facadeA, B: M.facadeB, C: M.facadeC };

for (const item of LAYOUT.pinkBuildings) {
  place(createPinkBuilding({
    width: item.w,
    depth: item.d,
    floors: item.floors,
    seed: item.seed,
    signText: item.sign,
    signColor: item.color
  }), item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
}

for (const item of LAYOUT.towers) {
  place(createGlassTower({
    width: item.w,
    depth: item.d,
    floors: item.floors,
    facade: facadeMap[item.facade],
    crown: item.crown,
    accent: item.accent
  }), item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
}

for (const item of LAYOUT.domes) {
  place(createDomeBuilding({ radius: item.r, height: item.h, tint: item.tint, signText: item.sign }), item.pos[0], item.pos[1], { collide: true });
}

for (const item of LAYOUT.houses) {
  place(createHouse({ roofColor: item.roof }), item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
}

for (const item of LAYOUT.starTowers) {
  place(createStarTower({ height: item.h, starColor: item.color }), item.pos[0], item.pos[1], { collide: true });
}

for (const item of LAYOUT.crts) {
  place(createCRT({
    width: item.w,
    height: item.h,
    depth: item.d,
    screen: item.screen,
    bodyColor: item.body === 'strawberry' ? M.strawberry : M.creamWarm
  }), item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
}

for (const item of LAYOUT.computers) {
  place(createRetroComputer({ scale: item.scale }), item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
}

for (const item of LAYOUT.robots) {
  place(createRobot({ scale: item.scale, bodyColor: item.body === 'strawberry' ? M.strawberry : M.mint }), item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
}

for (const item of LAYOUT.billboards) {
  place(createBillboard({ width: item.w, height: item.h, screen: item.screen }), item.pos[0], item.pos[1], { rot: item.rot || 0, collide: true });
}

for (const item of LAYOUT.neonSigns) {
  place(createNeonSign({ text: item.text, color: item.color, width: item.w, height: item.h, flicker: true }), item.pos[0], item.pos[1], { y: item.y, rot: item.rot || 0 });
}

const heart = createNeonHeart({ size: LAYOUT.heart.size });
place(heart, LAYOUT.heart.pos[0], LAYOUT.heart.pos[1], { y: LAYOUT.heart.y });

const rainbow = createRainbow({ radius: LAYOUT.rainbow.radius });
place(rainbow, LAYOUT.rainbow.pos[0], LAYOUT.rainbow.pos[1], { rot: LAYOUT.rainbow.rot });

for (const item of LAYOUT.searchlights) {
  place(createSearchlight({ color: '#FFE9A8', height: 92 }), item.pos[0], item.pos[1], { y: item.offset });
}

for (const [x, z, height, lean] of LAYOUT.palmTrees) {
  place(createPalmTree({ height, lean, seed: Math.floor(x * 13 + z * 7 + 500) }), x, z);
  colliders.push({ x, z, r: 1.2 });
}

for (const [x, z, rand] of SCATTER.bushes) {
  place(createBush({ scale: 0.8 + rand * 0.8, seed: Math.floor(rand * 10000) }), x, z);
}
for (const [x, z, rand] of SCATTER.flowers) {
  place(createFlower({ color: rand > 0.5 ? 'pink' : 'cream', scale: 0.7 + rand * 0.7 }), x, z);
}
for (const [x, z, rand] of SCATTER.grass) {
  place(createGrassTuft({ seed: Math.floor(rand * 10000), scale: 0.7 + rand * 0.8 }), x, z);
}
for (const [x, z] of SCATTER.streetlights) {
  place(createStreetlight(), x, z);
}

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
for (let i = 0; i < 360; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 12 + Math.random() * 76;
  fireflyPositions.push(
    Math.cos(angle) * radius,
    terrainHeight(Math.cos(angle) * radius, Math.sin(angle) * radius) + 1 + Math.random() * 13,
    Math.sin(angle) * radius
  );
  const warm = Math.random();
  fireflyColors.push(1, 0.62 + warm * 0.3, 0.4 + warm * 0.5);
}
const fireflyGeometry = new THREE.BufferGeometry();
fireflyGeometry.setAttribute('position', new THREE.Float32BufferAttribute(fireflyPositions, 3));
fireflyGeometry.setAttribute('color', new THREE.Float32BufferAttribute(fireflyColors, 3));
const fireflies = new THREE.Points(fireflyGeometry, new THREE.PointsMaterial({
  size: 0.42,
  vertexColors: true,
  transparent: true,
  opacity: 0.8,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  sizeAttenuation: true
}));
scene.add(fireflies);
registerUpdate((dt, elapsed) => {
  fireflies.rotation.y += dt * 0.012;
  fireflies.material.opacity = 0.62 + Math.sin(elapsed * 1.4) * 0.16;
}, 8);

const modeBtn = document.getElementById('mode-toggle');
const hintEl = document.getElementById('hint');
const lockHint = document.getElementById('lock-hint');
let hintTimer = null;

function showHint(text) {
  hintEl.textContent = text;
  hintEl.classList.add('visible');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => hintEl.classList.remove('visible'), 7000);
}

function syncHUD(state) {
  document.body.classList.toggle('fp-mode', state.active);
  lockHint.classList.toggle('visible', state.active && !state.locked);
  modeBtn.textContent = state.active ? '全景视角' : '第一人称';
  showHint(state.active
    ? (state.locked
      ? 'WASD 行走 · 鼠标环视 · Shift 奔跑 · 空格跳跃 · V 返回全景'
      : '点击画面锁定视角 · WASD 行走 · V 返回全景')
    : '拖拽旋转 · 滚轮缩放 · 点击聚焦 · 按 V 进入第一人称');
}

const orbitNav = setupInteraction(camera, controls, canvas, focusables);
const firstPerson = createFirstPerson({
  camera,
  canvas,
  controls,
  terrainHeight,
  getColliders: () => colliders,
  onStateChange: (state) => {
    orbitNav.setEnabled(!state.active);
    syncHUD(state);
  }
});

modeBtn.addEventListener('click', () => firstPerson.toggle());
window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyV') {
    event.preventDefault();
    firstPerson.toggle();
  }
  if (event.code === 'Escape' && firstPerson.active) firstPerson.disable();
});

window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  resize(width, height);
});

canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  tick(dt, clock.elapsedTime);
  composer.render();
}
window.__world = { scene, camera, renderer, composer, controls, firstPerson, orbitNav, colliders };

animate();
