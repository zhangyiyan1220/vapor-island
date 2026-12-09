import * as THREE from 'three';
import { M, SCREEN_MAPS, createScreenMaterial } from '../core/materials.js';
import { mesh, roundedBox, cyl, sphere, torus } from '../core/geometry.js';
import { registerUpdate } from '../core/animation.js';

export function createRobot({ scale = 1, bodyColor = M.mint, face = 'face' } = {}) {
  const group = new THREE.Group();
  group.name = 'robot';
  group.userData.focus = true;
  group.scale.setScalar(scale);

  const shell = new THREE.Group();
  group.add(shell);

  const body = mesh(roundedBox(3.6, 3.8, 2.8, 0.8, 6), bodyColor, { y: 5.0 });
  shell.add(body);
  const belly = mesh(roundedBox(2.5, 2.2, 0.24, 0.5, 5), M.cream, { y: 4.9, z: 1.45 });
  shell.add(belly);

  const dial = mesh(cyl(0.72, 0.72, 0.2, 28), M.plum, { y: 5.25, z: 1.6, rx: Math.PI / 2 });
  shell.add(dial);
  const dialFace = mesh(cyl(0.56, 0.56, 0.22, 28), M.emissiveCyan, { y: 5.25, z: 1.73, rx: Math.PI / 2, cast: false });
  shell.add(dialFace);
  const needle = mesh(roundedBox(0.07, 0.7, 0.07, 0.03, 2), M.plum, { y: 5.25, z: 1.88, rz: -0.5, cast: false });
  shell.add(needle);
  for (let i = 0; i < 3; i++) {
    shell.add(mesh(sphere(0.16, 12, 8), i === 0 ? M.emissivePink : M.emissiveYellow, {
      x: -0.66 + i * 0.66, y: 4.15, z: 1.62, cast: false
    }));
  }

  const neck = mesh(cyl(0.62, 0.7, 0.6, 20), M.metal, { y: 7.2 });
  shell.add(neck);

  const head = new THREE.Group();
  head.position.y = 8.5;
  shell.add(head);

  const headShell = mesh(roundedBox(3.5, 2.9, 3.0, 0.78, 6), bodyColor, { y: 0 });
  head.add(headShell);
  const faceBezel = mesh(roundedBox(2.75, 2.0, 0.24, 0.45, 5), M.plum, { y: 0.05, z: 1.52 });
  head.add(faceBezel);

  const faceMaterial = createScreenMaterial(SCREEN_MAPS[face] || SCREEN_MAPS.face, 0.7);
  head.add(mesh(new THREE.PlaneGeometry(2.35, 1.65), faceMaterial, { y: 0.05, z: 1.68, cast: false, receive: false }));
  const faceGlow = new THREE.PointLight('#FF9ED2', 0.9, 12, 2);
  faceGlow.position.set(0, 0.05, 2.2);
  head.add(faceGlow);

  for (const sx of [-1, 1]) {
    const earBase = mesh(cyl(0.56, 0.6, 0.45, 22), M.metal, {
      x: sx * 1.85, y: 0.2, z: 0, rz: Math.PI / 2
    });
    head.add(earBase);
    const ear = mesh(sphere(0.52, 20, 14), M.strawberry, { x: sx * 2.14, y: 0.2, z: 0 });
    ear.scale.set(0.6, 1, 1);
    head.add(ear);
    const earRing = mesh(torus(0.42, 0.09, 8, 28), M.brass, {
      x: sx * 2.2, y: 0.2, z: 0, ry: Math.PI / 2
    });
    head.add(earRing);
  }

  const antenna = mesh(cyl(0.08, 0.12, 1.8, 12), M.metal, { y: 2.2 });
  head.add(antenna);
  const antennaBall = mesh(sphere(0.3, 18, 12), M.emissivePink, { y: 3.18, cast: false });
  head.add(antennaBall);

  for (const sx of [-1, 1]) {
    const shoulder = mesh(sphere(0.62, 18, 12), M.metal, { x: sx * 2.05, y: 6.3, z: 0 });
    shell.add(shoulder);
    const upperArm = mesh(roundedBox(0.8, 1.7, 0.85, 0.3, 4), bodyColor, { x: sx * 2.2, y: 5.3, z: 0, rz: sx * 0.14 });
    shell.add(upperArm);
    const elbow = mesh(sphere(0.46, 16, 12), M.metal, { x: sx * 2.32, y: 4.4, z: 0 });
    shell.add(elbow);
    const lowerArm = mesh(roundedBox(0.72, 1.5, 0.78, 0.28, 4), bodyColor, { x: sx * 2.4, y: 3.65, z: 0.1, rz: sx * 0.22 });
    shell.add(lowerArm);
    const hand = mesh(sphere(0.5, 18, 12), M.cream, { x: sx * 2.5, y: 2.85, z: 0.18 });
    shell.add(hand);
  }

  for (const sx of [-1, 1]) {
    const hip = mesh(sphere(0.62, 18, 12), M.metal, { x: sx * 1.0, y: 3.0, z: 0 });
    shell.add(hip);
    const thigh = mesh(roundedBox(1.05, 1.7, 1.1, 0.36, 4), bodyColor, { x: sx * 1.0, y: 2.1, z: 0 });
    shell.add(thigh);
    const knee = mesh(sphere(0.44, 16, 12), M.metal, { x: sx * 1.0, y: 1.2, z: 0 });
    shell.add(knee);
    const shin = mesh(roundedBox(1.0, 1.3, 1.05, 0.32, 4), bodyColor, { x: sx * 1.0, y: 0.6, z: 0 });
    shell.add(shin);
    const foot = mesh(roundedBox(1.45, 0.5, 2.0, 0.2, 4), M.plum, { x: sx * 1.0, y: 0.25, z: 0.4 });
    shell.add(foot);
    const tread = mesh(roundedBox(1.2, 0.12, 1.6, 0.06, 3), M.creamShade, { x: sx * 1.0, y: 0.06, z: 0.45, cast: false });
    shell.add(tread);
  }

  registerUpdate((dt, elapsed) => {
    faceMaterial.uniforms.uTime.value = elapsed;
    head.rotation.z = Math.sin(elapsed * 0.8) * 0.055;
    head.rotation.y = Math.sin(elapsed * 0.45) * 0.12;
    antennaBall.scale.setScalar(0.92 + Math.sin(elapsed * 2.6) * 0.1);
    shell.position.y = Math.sin(elapsed * 1.1) * 0.09;
  }, 4);

  return group;
}
