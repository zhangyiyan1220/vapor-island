import * as THREE from 'three';
import { registerUpdate } from './animation.js';
import { createPlayerController } from './player-controller.js';
import { createThirdPerson } from './third-person.js';
import { createFirstPerson } from './first-person.js';

/**
 * 三模式统一导航：第三人称（默认）/ 第一人称 / 全景轨道。
 * 第三人称和第一人称共享同一玩家物理状态，切换视角不跳位。
 */
export function createNavigation({
  camera, canvas, controls, orbitNav, character,
  terrainHeight, getColliders, spawn, isWalkableFn, onModeChange
}) {
  const player = createPlayerController({
    character,
    getColliders,
    spawn,
    isWalkableFn
  });
  player.init(terrainHeight);

  const third = createThirdPerson({ camera, canvas, player, getColliders, terrainHeight });
  const first = createFirstPerson({ camera, canvas, player });

  let mode = 'third';
  const savedPosition = new THREE.Vector3(94, 62, 120);
  const savedTarget = new THREE.Vector3(0, 14, -6);
  let savedOrbit = true;

  function setMode(next, { silent = false } = {}) {
    if (next === mode) return;
    const prev = mode;

    if (prev === 'orbit') {
      savedPosition.copy(camera.position);
      savedTarget.copy(controls.target);
      savedOrbit = true;
    } else if (next === 'orbit') {
      if (savedOrbit) {
        camera.position.copy(savedPosition);
        controls.target.copy(savedTarget);
      }
      controls.enabled = true;
      orbitNav.setEnabled(true);
      if (document.pointerLockElement === canvas) document.exitPointerLock();
    }

    if (next !== 'orbit') {
      controls.enabled = false;
      orbitNav.setEnabled(false);
      player.keys.clear();
      if (prev === 'third' && next === 'first') {
        first.yaw = third.yaw;
        first.pitch = -third.pitch * 0.35;
      } else if (prev === 'first' && next === 'third') {
        third.yaw = first.yaw;
        third.pitch = Math.max(-0.2, Math.min(0.8, -first.pitch * 0.35));
        third.reset();
      }
    }

    mode = next;
    document.body.classList.remove('tp-mode', 'fp-mode', 'orbit-mode');
    document.body.classList.add(`${mode}-mode`);
    if (!silent && onModeChange) onModeChange(mode);
  }

  function cycle() {
    setMode(mode === 'third' ? 'first' : mode === 'first' ? 'orbit' : 'third');
  }

  window.addEventListener('keydown', (event) => {
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (mode === 'orbit') return;

    if (event.code === 'KeyV') {
      event.preventDefault();
      cycle();
      return;
    }
    player.keys.add(event.code);
    if (event.code === 'Space') {
      event.preventDefault();
      player.jump();
    }
  });
  window.addEventListener('keyup', (event) => player.keys.delete(event.code));
  window.addEventListener('blur', () => player.keys.clear());

  registerUpdate((dt) => {
    if (mode === 'third' || mode === 'first') {
      const camYaw = mode === 'third' ? third.yaw : first.yaw;
      player.update(dt, camYaw, terrainHeight);
      if (mode === 'third') third.update(dt);
      else first.update(dt);
    } else {
      character.userData.animate(dt, { speed: 0, grounded: true });
    }
  }, 90);

  // 初始化第三人称相机
  third.yaw = spawn.yaw || 0;
  document.body.classList.add('tp-mode');
  third.update(0.016);

  return {
    player,
    third,
    first,
    setMode,
    cycle,
    get mode() { return mode; },
    teleport(x, z, yaw) {
      const ok = player.teleport(x, z, yaw, terrainHeight);
      third.reset();
      return ok;
    }
  };
}
