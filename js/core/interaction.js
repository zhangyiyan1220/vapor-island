import * as THREE from 'three';
import { registerUpdate } from './animation.js';

export function setupInteraction(camera, controls, canvas, focusables) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const keys = new Set();
  let downAt = null;
  let enabled = true;

  const focus = {
    active: false,
    t: 0,
    fromPos: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    fromTarget: new THREE.Vector3(),
    toTarget: new THREE.Vector3()
  };

  function findFocusRoot(object) {
    let node = object;
    while (node) {
      if (node.userData && node.userData.focus) return node;
      node = node.parent;
    }
    return null;
  }

  function beginFocus(root) {
    if (!enabled) return;
    const box = new THREE.Box3().setFromObject(root);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3()).length();
    const distance = THREE.MathUtils.clamp(size * 1.35, 20, 80);

    const direction = camera.position.clone().sub(controls.target).normalize();
    direction.y = Math.max(direction.y, 0.34);
    direction.normalize();

    focus.fromPos.copy(camera.position);
    focus.toPos.copy(center).addScaledVector(direction, distance);
    focus.fromTarget.copy(controls.target);
    focus.toTarget.copy(center);
    focus.t = 0;
    focus.active = true;
    controls.enabled = false;
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (!enabled) return;
    downAt = { x: event.clientX, y: event.clientY, time: performance.now() };
  });

  canvas.addEventListener('pointerup', (event) => {
    if (!enabled) return;
    if (!downAt) return;
    const moved = Math.hypot(event.clientX - downAt.x, event.clientY - downAt.y);
    const held = performance.now() - downAt.time;
    downAt = null;
    if (moved > 6 || held > 500) return;

    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(focusables, true);
    if (!hits.length) return;
    const root = findFocusRoot(hits[0].object);
    if (root) beginFocus(root);
  });

  window.addEventListener('keydown', (event) => {
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (!enabled) return;
    keys.add(event.code);
    if (event.code === 'Escape' && focus.active) {
      focus.active = false;
      controls.enabled = true;
    }
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());

  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const move = new THREE.Vector3();

  registerUpdate((dt) => {
    if (!enabled) return;
    if (focus.active) {
      focus.t = Math.min(1, focus.t + dt * 0.85);
      const e = 1 - Math.pow(1 - focus.t, 3);
      camera.position.lerpVectors(focus.fromPos, focus.toPos, e);
      controls.target.lerpVectors(focus.fromTarget, focus.toTarget, e);
      if (focus.t >= 1) {
        focus.active = false;
        controls.enabled = true;
      }
      controls.update();
      return;
    }

    if (!keys.size) {
      controls.update();
      return;
    }

    camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
    forward.normalize();
    right.crossVectors(forward, camera.up).normalize().negate();
    move.set(0, 0, 0);

    const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 46 : 22) * dt;
    if (keys.has('KeyW') || keys.has('ArrowUp')) move.addScaledVector(forward, speed);
    if (keys.has('KeyS') || keys.has('ArrowDown')) move.addScaledVector(forward, -speed);
    if (keys.has('KeyD') || keys.has('ArrowRight')) move.addScaledVector(right, speed);
    if (keys.has('KeyA') || keys.has('ArrowLeft')) move.addScaledVector(right, -speed);
    if (keys.has('KeyE') || keys.has('Space')) move.y += speed;
    if (keys.has('KeyQ')) move.y -= speed;

    camera.position.add(move);
    controls.target.add(move);
    controls.update();
  }, 100);

  function setEnabled(value) {
    enabled = value;
    keys.clear();
    downAt = null;
    if (!value) {
      focus.active = false;
    } else {
      controls.update();
    }
  }

  return { beginFocus, setEnabled };
}
