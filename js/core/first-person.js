import * as THREE from 'three';

/** 第一人称相机模式：与第三人称共享玩家物理位置，Pointer Lock 环视 */
export function createFirstPerson({ camera, canvas, player }) {
  const SENSITIVITY = 0.0021;
  const PITCH_LIMIT = Math.PI * 0.46;
  let yaw = 0;
  let pitch = -0.04;
  let locked = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  function requestLock() {
    if (!locked && canvas.requestPointerLock) {
      const r = canvas.requestPointerLock();
      if (r && typeof r.catch === 'function') r.catch(() => {});
    }
  }

  canvas.addEventListener('click', () => {
    if (document.body.classList.contains('fp-mode')) requestLock();
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (!document.body.classList.contains('fp-mode')) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  document.addEventListener('pointerlockchange', () => {
    locked = document.pointerLockElement === canvas;
  });

  document.addEventListener('mousemove', (e) => {
    if (!document.body.classList.contains('fp-mode')) return;
    let dx = 0;
    let dy = 0;
    if (locked) {
      dx = e.movementX;
      dy = e.movementY;
    } else if (dragging) {
      dx = e.clientX - lastX;
      dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
    } else return;
    yaw -= dx * SENSITIVITY;
    pitch = THREE.MathUtils.clamp(pitch - dy * SENSITIVITY, -PITCH_LIMIT, PITCH_LIMIT);
  });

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
