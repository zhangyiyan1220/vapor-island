import * as THREE from 'three';

/** 第一人称相机模式：鼠标拖拽环视 + 指针锁模式 */
export function createFirstPerson({ camera, canvas, player }) {
  const SENSITIVITY = 0.0025;
  const DRAG_SENSITIVITY = 0.004;
  const PITCH_LIMIT = Math.PI * 0.46;
  let yaw = 0;
  let pitch = -0.04;
  let locked = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  function requestLock() {
    if (!locked && canvas.requestPointerLock) {
      try {
        const r = canvas.requestPointerLock();
        if (r && typeof r.catch === 'function') r.catch(() => {});
      } catch (e) {}
    }
  }

  function isActive() {
    return document.body.classList.contains('fp-mode');
  }

  // 鼠标按下拖拽
  canvas.addEventListener('pointerdown', (e) => {
    if (!isActive()) return;
    if (e.target && e.target.tagName === 'BUTTON') return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    e.preventDefault();
  });
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('pointercancel', () => { dragging = false; });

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

  // 鼠标移动
  document.addEventListener('mousemove', (e) => {
    if (!isActive()) return;
    let dx = 0;
    let dy = 0;
    if (locked) {
      dx = e.movementX || 0;
      dy = e.movementY || 0;
      yaw -= dx * SENSITIVITY;
      pitch = THREE.MathUtils.clamp(pitch - dy * SENSITIVITY, -PITCH_LIMIT, PITCH_LIMIT);
    } else if (dragging) {
      dx = e.clientX - lastX;
      dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        yaw -= dx * DRAG_SENSITIVITY;
        pitch = THREE.MathUtils.clamp(pitch - dy * DRAG_SENSITIVITY, -PITCH_LIMIT, PITCH_LIMIT);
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
      pitch = THREE.MathUtils.clamp(touchStartPitch - dy * DRAG_SENSITIVITY, -PITCH_LIMIT, PITCH_LIMIT);
    }
  }, { passive: true });

  function update() {
    camera.position.set(player.position.x, player.eyeY, player.position.z);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
  }

  return {
    update,
    requestLock,
    get yaw() { return yaw; },
    set yaw(v) { yaw = v; },
    get pitch() { return pitch; },
    set pitch(v) { pitch = v; },
    get locked() { return locked; }
  };
}
