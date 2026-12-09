import * as THREE from 'three';
import { M, SCREEN_MAPS, createScreenMaterial } from '../core/materials.js';
import { mesh, roundedBox, cyl, sphere, torus } from '../core/geometry.js';
import { registerUpdate } from '../core/animation.js';

export function createCRT({
  width = 10,
  height = 8,
  depth = 7,
  screen = 'synth',
  bodyColor = M.creamWarm,
  speed = 1
} = {}) {
  const group = new THREE.Group();
  group.name = 'crt-tv';
  group.userData.focus = true;

  const shell = mesh(roundedBox(width, height, depth, 1.05, 6), bodyColor, { y: height / 2 + 0.3 });
  group.add(shell);

  const rear = mesh(roundedBox(width * 0.74, height * 0.76, depth * 0.26, 0.7, 5), bodyColor, {
    y: height / 2 + 0.3,
    z: -depth * 0.52
  });
  group.add(rear);

  for (let i = 0; i < 9; i++) {
    group.add(mesh(roundedBox(width * 0.42, 0.08, 0.06, 0.03, 2), M.creamShade, {
      y: height * 0.22 + i * 0.28,
      z: -depth * 0.66,
      cast: false
    }));
  }

  const bezel = mesh(roundedBox(width * 0.83, height * 0.76, 0.5, 0.62, 6), M.plum, {
    y: height * 0.55,
    z: depth / 2 + 0.06
  });
  group.add(bezel);

  const screenMaterial = createScreenMaterial(SCREEN_MAPS[screen] || SCREEN_MAPS.synth, speed);
  const screenMesh = mesh(
    new THREE.PlaneGeometry(width * 0.68, height * 0.58, 16, 12),
    screenMaterial,
    { x: -width * 0.035, y: height * 0.56, z: depth / 2 + 0.34, cast: false, receive: false }
  );
  group.add(screenMesh);

  const gloss = mesh(
    new THREE.PlaneGeometry(width * 0.68, height * 0.58),
    new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.055,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    }),
    { x: -width * 0.035, y: height * 0.56, z: depth / 2 + 0.36, cast: false }
  );
  group.add(gloss);

  const knobX = width * 0.36;
  for (let i = 0; i < 2; i++) {
    const knob = mesh(cyl(0.62, 0.68, 0.36, 28), M.metal, {
      x: knobX,
      y: height * (0.72 - i * 0.3),
      z: depth / 2 + 0.24,
      rx: Math.PI / 2
    });
    group.add(knob);
    const cap = mesh(cyl(0.42, 0.42, 0.4, 24), M.plum, {
      x: knobX,
      y: knob.position.y,
      z: depth / 2 + 0.44,
      rx: Math.PI / 2
    });
    group.add(cap);
    const notch = mesh(roundedBox(0.08, 0.42, 0.06, 0.02, 2), M.cream, {
      x: knobX,
      y: cap.position.y + 0.16,
      z: depth / 2 + 0.66,
      cast: false
    });
    group.add(notch);
  }

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 4; col++) {
      const dot = mesh(sphere(0.075, 8, 6), M.plum, {
        x: knobX - 0.55 + col * 0.36,
        y: height * 0.36 + row * 0.23,
        z: depth / 2 + 0.3,
        cast: false
      });
      dot.scale.set(1, 1, 0.5);
      group.add(dot);
    }
  }

  const brand = mesh(roundedBox(width * 0.18, 0.24, 0.08, 0.08, 3), M.brass, {
    x: -width * 0.32, y: height * 0.25, z: depth / 2 + 0.32, cast: false
  });
  group.add(brand);

  const antennaBase = mesh(cyl(0.3, 0.36, 0.4, 18), M.metal, { x: -width * 0.26, y: height + 0.5, z: -depth * 0.1 });
  group.add(antennaBase);
  for (const sign of [-1, 1]) {
    const rod = mesh(cyl(0.045, 0.075, 4.6, 10), M.metal, {
      x: antennaBase.position.x + sign * 0.8,
      y: height + 2.8,
      z: antennaBase.position.z,
      rz: sign * 0.42
    });
    group.add(rod);
    group.add(mesh(sphere(0.12, 10, 8), M.emissivePink, {
      x: rod.position.x + sign * 0.92,
      y: height + 4.9,
      z: rod.position.z,
      cast: false
    }));
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      group.add(mesh(roundedBox(1.1, 0.42, 1.1, 0.16, 3), M.plum, {
        x: sx * (width / 2 - 1.0),
        y: 0.21,
        z: sz * (depth / 2 - 1.0)
      }));
    }
  }

  const glow = new THREE.PointLight('#6FE3FF', 1.5, 20, 2);
  glow.position.set(0, height * 0.56, depth / 2 + 2);
  group.add(glow);

  registerUpdate((dt, elapsed) => {
    screenMaterial.uniforms.uTime.value = elapsed;
    glow.intensity = 1.4 + Math.sin(elapsed * 3.1) * 0.12;
  }, 4);

  return group;
}
