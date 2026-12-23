import * as THREE from 'three';

/** 第三人称肩后跟随相机：Pointer Lock 环视、滚轮调距、地形与建筑避障 */
export function createThirdPerson({ camera, canvas, player, getColliders, terrainHeight }) {
  const SENSITIVITY = 0.0022;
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

  function requestLock() {
    if (!locked && canvas.requestPointerLock) {
      const r = canvas.requestPointerLock();
      if (r && typeof r.catch === 'function') r.catch(() => {});
    }
  }

  canvas.addEventListener('click', () => {
    if (document.body.classList.contains('tp-mode')) requestLock();
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (!document.body.classList.contains('tp-mode')) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  document.addEventListener('pointerlockchange', () => {
    locked = document.pointerLockElement === canvas;
  });

  document.addEventListener('mousemove', (e) => {
    if (!document.body.classList.contains('tp-mode')) return;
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
    pitch = THREE.MathUtils.clamp(pitch + dy * SENSITIVITY, -0.22, 1.05);
  });

  canvas.addEventListener('wheel', (e) => {
    if (!document.body.classList.contains('tp-mode')) return;
    e.preventDefault();
    distance = THREE.MathUtils.clamp(distance + e.deltaY * 0.012, 5.5, 24);
  }, { passive: false });

  function safeDistance(from, dir, maxDist) {
    const steps = 12;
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
