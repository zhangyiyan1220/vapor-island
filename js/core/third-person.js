import * as THREE from 'three';

/** 第三人称肩后跟随相机：鼠标拖拽环视、滚轮调距、地形与建筑避障 */
export function createThirdPerson({ camera, canvas, player, getColliders, terrainHeight }) {
  const SENSITIVITY = 0.004; // 提高灵敏度
  const DRAG_SENSITIVITY = 0.006; // 拖拽模式更高灵敏度
  const target = new THREE.Vector3();
  const desired = new THREE.Vector3();
  const smooth = new THREE.Vector3();
  let initialized = false;

  let yaw = 0;
  let pitch = 0.24;
  let distance = 11.5;
  let locked = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let dragButton = 0;

  function requestLock() {
    if (!locked && canvas.requestPointerLock) {
      try {
        const r = canvas.requestPointerLock();
        if (r && typeof r.catch === 'function') r.catch(() => {});
      } catch (e) { /* 不支持指针锁时静默失败 */ }
    }
  }

  // 鼠标按下开始拖拽（左键或右键）
  function onPointerDown(e) {
    if (!isActive()) return;
    // 忽略 HUD 按钮上的点击
    if (e.target && e.target.tagName === 'BUTTON') return;
    dragging = true;
    dragButton = e.button;
    lastX = e.clientX;
    lastY = e.clientY;
    e.preventDefault();
  }

  function onPointerUp() {
    dragging = false;
  }

  function isActive() {
    return document.body.classList.contains('tp-mode');
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  // 双击锁定指针
  let clickCount = 0;
  let clickTimer = null;
  canvas.addEventListener('click', (e) => {
    if (!isActive()) return;
    if (e.target && e.target.tagName === 'BUTTON') return;
    clickCount++;
    if (clickTimer) clearTimeout(clickTimer);
    clickTimer = setTimeout(() => { clickCount = 0; }, 300);
    if (clickCount >= 2) {
      clickCount = 0;
      requestLock();
    }
  });

  document.addEventListener('pointerlockchange', () => {
    locked = document.pointerLockElement === canvas;
  });

  // 鼠标移动 - 支持指针锁和拖拽两种模式
  document.addEventListener('mousemove', (e) => {
    if (!isActive()) return;
    let dx = 0;
    let dy = 0;
    if (locked) {
      dx = e.movementX || 0;
      dy = e.movementY || 0;
      yaw -= dx * SENSITIVITY;
      pitch = THREE.MathUtils.clamp(pitch + dy * SENSITIVITY, -0.22, 1.05);
    } else if (dragging) {
      dx = e.clientX - lastX;
      dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        yaw -= dx * DRAG_SENSITIVITY;
        pitch = THREE.MathUtils.clamp(pitch + dy * DRAG_SENSITIVITY, -0.22, 1.05);
      }
    }
  });

  // 触摸支持
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartYaw = 0;
  let touchStartPitch = 0;
  canvas.addEventListener('touchstart', (e) => {
    if (!isActive()) return;
    if (e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStartYaw = yaw;
      touchStartPitch = pitch;
    }
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (!isActive()) return;
    if (e.touches.length === 1) {
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;
      yaw = touchStartYaw - dx * DRAG_SENSITIVITY;
      pitch = THREE.MathUtils.clamp(touchStartPitch + dy * DRAG_SENSITIVITY, -0.22, 1.05);
    }
  }, { passive: true });

  canvas.addEventListener('wheel', (e) => {
    if (!isActive()) return;
    e.preventDefault();
    distance = THREE.MathUtils.clamp(distance + e.deltaY * 0.012, 5.5, 24);
  }, { passive: false });

  function safeDistance(from, dir, maxDist) {
    const steps = 8; // 减少步数提高性能
    for (let i = 1; i <= steps; i++) {
      const t = (i / steps) * maxDist;
      const x = from.x + dir.x * t;
      const y = from.y + dir.y * t;
      const z = from.z + dir.z * t;
      if (y < terrainHeight(x, z) + 1.1) return Math.max(3, t - 1.2);
      let hit = false;
      for (const box of getColliders()) {
        if (box.r !== undefined) {
          if ((x - box.x) ** 2 + (z - box.z) ** 2 < box.r * box.r && y < box.yMax) { hit = true; break; }
        } else if (
          x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ && y < box.yMax
        ) {
          hit = true; break;
        }
      }
      if (hit) return Math.max(3, t - 0.8);
    }
    return maxDist;
  }

  function update(dt) {
    target.set(player.position.x, player.position.y + 2.35, player.position.z);
    const horiz = Math.cos(pitch) * distance;
    const dir = new THREE.Vector3(
      Math.sin(yaw) * horiz,
      Math.sin(pitch) * distance + 1.1,
      Math.cos(yaw) * horiz
    );
    const len = dir.length();
    dir.normalize();
    const dist = safeDistance(target, dir, len);
    desired.copy(target).addScaledVector(dir, dist);

    if (!initialized) {
      smooth.copy(desired);
      initialized = true;
    } else {
      smooth.lerp(desired, 1 - Math.exp(-dt * 11));
    }
    camera.position.copy(smooth);
    camera.lookAt(target);
  }

  return {
    update,
    requestLock,
    reset() { initialized = false; },
    get yaw() { return yaw; },
    set yaw(v) { yaw = v; },
    get pitch() { return pitch; },
    set pitch(v) { pitch = v; },
    get distance() { return distance; },
    set distance(v) { distance = v; },
    get locked() { return locked; }
  };
}
