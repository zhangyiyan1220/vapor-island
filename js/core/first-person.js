import * as THREE from 'three';
import { registerUpdate } from './animation.js';
import { edgeRadius } from '../world/terrain.js';

/**
 * 第一人称行走控制器。
 * 与轨道视角完全解耦：启用时接管相机，停用时把相机交还给 OrbitControls。
 */
export function createFirstPerson({ camera, canvas, controls, terrainHeight, getColliders, onStateChange }) {
  const EYE_HEIGHT = 2.7;
  const PLAYER_RADIUS = 1.7;
  const WALK_SPEED = 15;
  const RUN_SPEED = 31;
  const GRAVITY = 42;
  const JUMP_SPEED = 14;
  const MOUSE_SENSITIVITY = 0.0021;
  const PITCH_LIMIT = Math.PI * 0.48;
  const SPAWN = { x: 6, z: 48, yaw: 0 };

  const keys = new Set();
  const velocity = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const wish = new THREE.Vector3();

  let active = false;
  let locked = false;
  let yaw = SPAWN.yaw;
  let pitch = -0.04;
  let feetY = 0;
  let verticalVelocity = 0;
  let onGround = true;
  let bobPhase = 0;
  let bobAmount = 0;
  let savedPosition = new THREE.Vector3();
  let savedTarget = new THREE.Vector3();

  const notify = (state) => {
    if (onStateChange) onStateChange(state);
  };

  function groundAt(x, z) {
    return terrainHeight(x, z);
  }

  function blocked(x, z) {
    // 岛屿边界：地形在 z 方向有 0.94 的缩放
    const angle = Math.atan2(z / 0.94, x);
    const limit = edgeRadius(angle) - 2.4;
    if (Math.hypot(x, z / 0.94) > limit) return true;

    for (const box of getColliders()) {
      if (box.r !== undefined) {
        const dx = x - box.x;
        const dz = z - box.z;
        const rr = box.r + PLAYER_RADIUS;
        if (dx * dx + dz * dz < rr * rr) return true;
      } else if (
        x > box.minX - PLAYER_RADIUS && x < box.maxX + PLAYER_RADIUS &&
        z > box.minZ - PLAYER_RADIUS && z < box.maxZ + PLAYER_RADIUS
      ) {
        return true;
      }
    }
    return false;
  }

  function spawn() {
    yaw = SPAWN.yaw;
    pitch = -0.04;
    feetY = groundAt(SPAWN.x, SPAWN.z);
    verticalVelocity = 0;
    onGround = true;
    bobPhase = 0;
    velocity.set(0, 0, 0);
    camera.position.set(SPAWN.x, feetY + EYE_HEIGHT, SPAWN.z);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
  }

  function requestLock() {
    if (active && !locked && canvas.requestPointerLock) {
      const result = canvas.requestPointerLock();
      if (result && typeof result.catch === 'function') result.catch(() => {});
    }
  }

  function enable() {
    if (active) return;
    savedPosition.copy(camera.position);
    savedTarget.copy(controls.target);
    active = true;
    controls.enabled = false;
    keys.clear();
    spawn();
    notify({ active: true, locked: false });
    requestLock();
  }

  function disable() {
    if (!active) return;
    active = false;
    keys.clear();
    velocity.set(0, 0, 0);
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    camera.position.copy(savedPosition);
    controls.target.copy(savedTarget);
    controls.enabled = true;
    controls.update();
    notify({ active: false, locked: false });
  }

  function toggle() {
    if (active) disable();
    else enable();
  }

  canvas.addEventListener('click', () => {
    if (active) requestLock();
  });

  document.addEventListener('pointerlockchange', () => {
    locked = document.pointerLockElement === canvas;
    if (active) notify({ active: true, locked });
  });

  document.addEventListener('mousemove', (event) => {
    if (!active || !locked) return;
    yaw -= event.movementX * MOUSE_SENSITIVITY;
    pitch -= event.movementY * MOUSE_SENSITIVITY;
    pitch = THREE.MathUtils.clamp(pitch, -PITCH_LIMIT, PITCH_LIMIT);
  });

  window.addEventListener('keydown', (event) => {
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (!active) return;
    keys.add(event.code);
    if (event.code === 'Space') {
      event.preventDefault();
      if (onGround) {
        verticalVelocity = JUMP_SPEED;
        onGround = false;
      }
    }
  });

  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());

  registerUpdate((dt) => {
    if (!active) return;

    forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    right.set(Math.cos(yaw), 0, -Math.sin(yaw));
    wish.set(0, 0, 0);

    if (keys.has('KeyW') || keys.has('ArrowUp')) wish.add(forward);
    if (keys.has('KeyS') || keys.has('ArrowDown')) wish.sub(forward);
    if (keys.has('KeyD') || keys.has('ArrowRight')) wish.add(right);
    if (keys.has('KeyA') || keys.has('ArrowLeft')) wish.sub(right);

    if (wish.lengthSq() > 0) wish.normalize();
    const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? RUN_SPEED : WALK_SPEED;
    const smoothing = 1 - Math.exp(-dt * 13);
    velocity.x += (wish.x * speed - velocity.x) * smoothing;
    velocity.z += (wish.z * speed - velocity.z) * smoothing;

    // 分轴碰撞：撞墙时沿墙滑动
    let x = camera.position.x + velocity.x * dt;
    let z = camera.position.z;
    if (blocked(x, z)) {
      x = camera.position.x;
      velocity.x = 0;
    }
    if (blocked(x, z + velocity.z * dt)) {
      z = camera.position.z;
      velocity.z = 0;
    } else {
      z += velocity.z * dt;
    }

    const ground = groundAt(x, z);
    verticalVelocity -= GRAVITY * dt;
    feetY += verticalVelocity * dt;
    if (feetY <= ground) {
      feetY = ground;
      verticalVelocity = 0;
      onGround = true;
    }

    const planarSpeed = Math.hypot(velocity.x, velocity.z);
    const moving = onGround && planarSpeed > 0.5;
    bobAmount += ((moving ? Math.min(planarSpeed / WALK_SPEED, 1.8) : 0) - bobAmount) * smoothing;
    bobPhase += dt * planarSpeed * 0.42;

    const bob = Math.sin(bobPhase * 2) * 0.075 * bobAmount;
    const roll = Math.cos(bobPhase) * 0.006 * bobAmount;
    camera.position.set(x, feetY + EYE_HEIGHT + bob, z);
    camera.rotation.set(pitch, yaw, roll, 'YXZ');
  }, 90);

  return {
    enable,
    disable,
    toggle,
    get active() { return active; },
    get locked() { return locked; },
    get position() { return camera.position; },
    get yaw() { return yaw; },
    teleport(x, z, newYaw = yaw) {
      if (!active) return;
      if (blocked(x, z)) return;
      yaw = newYaw;
      feetY = groundAt(x, z);
      verticalVelocity = 0;
      camera.position.set(x, feetY + EYE_HEIGHT, z);
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
    }
  };
}
