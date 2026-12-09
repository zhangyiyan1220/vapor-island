import * as THREE from 'three';
import { M, SCREEN_MAPS, createScreenMaterial } from '../core/materials.js';
import { mesh, roundedBox, cyl, sphere, torus, tube } from '../core/geometry.js';
import { registerUpdate } from '../core/animation.js';

export function createRetroComputer({ scale = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'retro-computer';
  group.userData.focus = true;
  group.scale.setScalar(scale);

  const desk = mesh(roundedBox(11, 0.6, 7, 0.24, 4), M.wood, { y: 3.2 });
  group.add(desk);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      group.add(mesh(cyl(0.22, 0.28, 3.2, 14), M.darkMetal, {
        x: sx * 4.9, y: 1.6, z: sz * 2.9
      }));
    }
  }

  const monitor = new THREE.Group();
  monitor.position.set(-1.8, 3.5, -1.3);
  const monitorShell = mesh(roundedBox(5.4, 4.6, 4.4, 0.55, 6), M.cream, { y: 2.3 });
  monitor.add(monitorShell);
  const monitorBezel = mesh(roundedBox(4.5, 3.5, 0.35, 0.38, 5), M.plum, { y: 2.55, z: 2.22 });
  monitor.add(monitorBezel);

  const monitorMaterial = createScreenMaterial(SCREEN_MAPS.synth, 0.8);
  monitor.add(mesh(new THREE.PlaneGeometry(3.8, 2.8), monitorMaterial, {
    y: 2.55, z: 2.42, cast: false, receive: false
  }));

  for (let i = 0; i < 3; i++) {
    monitor.add(mesh(cyl(0.22, 0.24, 0.2, 18), M.metal, {
      x: 1.85, y: 1.5 - i * 0.5, z: 2.32, rx: Math.PI / 2
    }));
  }
  group.add(monitor);

  const keyboard = new THREE.Group();
  keyboard.position.set(-1.5, 3.55, 1.9);
  keyboard.rotation.x = -0.06;
  const board = mesh(roundedBox(6.8, 0.34, 2.6, 0.14, 4), M.creamWarm);
  keyboard.add(board);
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 14; col++) {
      const key = mesh(
        roundedBox(0.38, 0.16, 0.38, 0.06, 3),
        row === 0 && col > 10 ? M.strawberry : (col % 7 === 0 ? M.mint : M.cream),
        { x: -3.05 + col * 0.47, y: 0.24, z: -0.94 + row * 0.47 }
      );
      keyboard.add(key);
    }
  }
  group.add(keyboard);

  const joystick = new THREE.Group();
  joystick.position.set(3.2, 3.5, 1.2);
  const joyBase = mesh(roundedBox(2.6, 0.6, 2.6, 0.3, 5), M.plum, { y: 0.3 });
  joystick.add(joyBase);
  const joyRing = mesh(torus(0.55, 0.1, 10, 32), M.metal, { y: 0.64, rx: Math.PI / 2 });
  joystick.add(joyRing);
  const stick = mesh(cyl(0.11, 0.16, 1.5, 14), M.metal, { y: 1.35 });
  joystick.add(stick);
  const ball = mesh(sphere(0.46, 22, 16), M.strawberryDeep, { y: 2.12 });
  joystick.add(ball);
  for (const [bx, bz, mat] of [[-0.72, -0.62, M.emissiveCyan], [0.72, -0.62, M.emissiveYellow], [0, 0.78, M.emissivePink]]) {
    joystick.add(mesh(cyl(0.24, 0.24, 0.16, 18), mat, { x: bx, y: 0.68, z: bz, cast: false }));
  }
  group.add(joystick);

  const cable = mesh(tube([
    new THREE.Vector3(-1.8, 3.6, -3.4),
    new THREE.Vector3(-1.8, 2.4, -4.0),
    new THREE.Vector3(0.4, 2.0, -3.6),
    new THREE.Vector3(3.2, 3.3, -0.2)
  ], 0.075, 64, 8).geometry, M.rubber);
  group.add(cable);

  const panelLight = new THREE.PointLight('#6FE3FF', 1.1, 14, 2);
  panelLight.position.set(-1.8, 6, 1.2);
  group.add(panelLight);

  registerUpdate((dt, elapsed) => {
    monitorMaterial.uniforms.uTime.value = elapsed;
    ball.position.x = Math.sin(elapsed * 0.7) * 0.12;
    ball.position.z = Math.cos(elapsed * 0.6) * 0.1;
  }, 4);

  return group;
}
