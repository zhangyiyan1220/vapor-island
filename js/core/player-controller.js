import * as THREE from 'three';
import { isWalkable } from '../world/terrain.js';

/**
 * 玩家物理与移动控制器：第三人称与第一人称共用同一套位置、重力、碰撞与动画状态。
 */
export function createPlayerController({ character, getColliders, spawn, isWalkableFn = isWalkable }) {
  const EYE_HEIGHT = 2.7;
  const PLAYER_RADIUS = 1.65;
  const WALK_SPEED = 15;
  const RUN_SPEED = 30;
  const GRAVITY = 42;
  const JUMP_SPEED = 14;

  const position = new THREE.Vector3();
  const velocity = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const wish = new THREE.Vector3();
  const keys = new Set();

  let feetY = 0;
  let vy = 0;
  let grounded = true;
  let yaw = 0;
  let bobPhase = 0;
  let requestJump = false;

  function blocked(x, z) {
    if (!isWalkableFn(x, z)) return true;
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

  function teleport(x, z, newYaw = yaw, groundFn) {
    if (blocked(x, z)) return false;
    position.x = x;
    position.z = z;
    feetY = groundFn(x, z);
    vy = 0;
    grounded = true;
    yaw = newYaw;
    velocity.set(0, 0, 0);
    return true;
  }

  function update(dt, camYaw, groundFn) {
    forward.set(-Math.sin(camYaw), 0, -Math.cos(camYaw));
    right.set(Math.cos(camYaw), 0, -Math.sin(camYaw));
    wish.set(0, 0, 0);

    if (keys.has('KeyW') || keys.has('ArrowUp')) wish.add(forward);
    if (keys.has('KeyS') || keys.has('ArrowDown')) wish.sub(forward);
    if (keys.has('KeyD') || keys.has('ArrowRight')) wish.add(right);
    if (keys.has('KeyA') || keys.has('ArrowLeft')) wish.sub(right);
    if (wish.lengthSq() > 0) wish.normalize();

    const run = keys.has('ShiftLeft') || keys.has('ShiftRight');
    const speed = run ? RUN_SPEED : WALK_SPEED;
    const smoothing = 1 - Math.exp(-dt * 13);
    velocity.x += (wish.x * speed - velocity.x) * smoothing;
    velocity.z += (wish.z * speed - velocity.z) * smoothing;

    let x = position.x + velocity.x * dt;
    let z = position.z;
    if (blocked(x, z)) {
      x = position.x;
      velocity.x = 0;
    }
    if (blocked(x, z + velocity.z * dt)) {
      z = position.z;
      velocity.z = 0;
    } else {
      z += velocity.z * dt;
    }
    position.x = x;
    position.z = z;

    const ground = groundFn(x, z);
    if (requestJump && grounded) {
      vy = JUMP_SPEED;
      grounded = false;
    }
    requestJump = false;
    vy -= GRAVITY * dt;
    feetY += vy * dt;
    if (feetY <= ground) {
      feetY = ground;
      vy = 0;
      grounded = true;
    }

    const planarSpeed = Math.hypot(velocity.x, velocity.z);
    if (planarSpeed > 0.6) {
      const targetYaw = Math.atan2(-velocity.x, -velocity.z);
      let diff = targetYaw - yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      yaw += diff * Math.min(1, dt * 12);
      bobPhase += dt * planarSpeed * 0.42;
    }

    const bob = grounded && planarSpeed > 0.5 ? Math.sin(bobPhase * 2) * 0.04 : 0;
    position.y = feetY + bob;

    if (character) {
      character.position.set(position.x, feetY, position.z);
      character.rotation.y = yaw;
      character.userData.animate(dt, { speed: planarSpeed, grounded, run });
    }

    return { speed: planarSpeed, grounded, run };
  }

  function init(groundFn) {
    feetY = groundFn(spawn.x, spawn.z);
    position.set(spawn.x, feetY, spawn.z);
    yaw = spawn.yaw || 0;
    if (character) {
      character.position.set(position.x, feetY, position.z);
      character.rotation.y = yaw;
    }
  }

  return {
    position,
    keys,
    update,
    init,
    teleport,
    jump() { requestJump = true; },
    get eyeY() { return feetY + EYE_HEIGHT; },
    get yaw() { return yaw; },
    get grounded() { return grounded; },
    setYaw(v) { yaw = v; }
  };
}
