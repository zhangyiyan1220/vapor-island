import * as THREE from 'three';
import { M, neonMaterial } from '../core/materials.js';
import { mesh, roundedBox, sphere, cyl, torus, lathe, box } from '../core/geometry.js';
import { createNeonHeart } from './neon-heart.js';
import { createCRT } from './crt-tv.js';
import { createCloud } from './cloud.js';

function bazaarLandmark() {
  const g = new THREE.Group();
  g.name = 'landmark-bazaar';
  const base = mesh(cyl(9, 10, 1.4, 40), M.tilePink, { y: 0.7 });
  g.add(base);
  const tower = mesh(roundedBox(9, 30, 9, 1.6, 6), M.tilePink, { y: 16.4 });
  g.add(tower);
  for (let i = 0; i < 6; i++) {
    const y = 4 + i * 4.4;
    const band = mesh(roundedBox(9.6, 0.5, 9.6, 0.16, 3), i % 2 ? M.emissivePink : M.emissiveCyan, {
      y, cast: false
    });
    g.add(band);
    const windowBand = mesh(roundedBox(9.3, 1.3, 9.3, 0.2, 3), M.windowGlass, { y: y + 1.2 });
    g.add(windowBand);
  }
  const crown = mesh(lathe([[0, 0], [5.4, 0], [4.8, 3.2], [2.4, 6.4], [0, 7.8]], 40), M.cream, { y: 31.4 });
  g.add(crown);
  const heart = createNeonHeart({ size: 6.5, color: '#FF6FD8' });
  heart.position.set(0, 42, 0);
  g.add(heart);
  const antenna = mesh(cyl(0.18, 0.3, 9, 12), M.brass, { y: 47 });
  g.add(antenna);
  const beacon = mesh(sphere(0.7, 14, 10), M.emissiveWarm, { y: 52, cast: false });
  g.add(beacon);
  g.userData.update = (dt, elapsed) => {
    heart.position.y = 42 + Math.sin(elapsed * 1.3) * 0.7;
    heart.rotation.y += dt * 0.25;
    beacon.scale.setScalar(1 + Math.sin(elapsed * 4) * 0.18);
  };
  return g;
}

function lagoonLandmark() {
  const g = new THREE.Group();
  g.name = 'landmark-lagoon';
  const base = mesh(cyl(10, 11, 1.2, 40), M.tileCream, { y: 0.6 });
  g.add(base);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const col = mesh(cyl(0.55, 0.65, 11, 14), M.cream, {
      x: Math.cos(a) * 7.6, y: 6.5, z: Math.sin(a) * 7.6
    });
    g.add(col);
    const cap = mesh(sphere(0.62, 12, 8), M.emissiveCyan, {
      x: Math.cos(a) * 7.6, y: 12.1, z: Math.sin(a) * 7.6, cast: false
    });
    g.add(cap);
  }
  const dome = mesh(lathe([[0, 0], [8.2, 0], [7.8, 3], [6, 8], [3, 12.5], [0, 14.5]], 48), M.glass, {
    y: 11.6
  });
  g.add(dome);
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(3.4, 0), neonMaterial('#6FE3FF', 1.25));
  crystal.position.y = 31;
  crystal.scale.set(0.7, 1.6, 0.7);
  g.add(crystal);
  const ring = mesh(torus(5.2, 0.16, 10, 48), M.brass, { y: 31, rx: 0.55 });
  g.add(ring);
  const ring2 = mesh(torus(4.1, 0.09, 8, 40), M.emissiveCyan, { y: 31, rx: -0.7, rz: 0.4, cast: false });
  g.add(ring2);
  g.userData.update = (dt, elapsed) => {
    crystal.rotation.y += dt * 0.7;
    crystal.position.y = 31 + Math.sin(elapsed * 1.4) * 0.9;
    ring.rotation.y += dt * 0.35;
    ring2.rotation.y -= dt * 0.5;
  };
  return g;
}

function ruinsLandmark() {
  const g = new THREE.Group();
  g.name = 'landmark-ruins';
  for (let i = 0; i < 3; i++) {
    const step = mesh(cyl(11 - i * 2.4, 11.6 - i * 2.4, 1.1, 8), i % 2 ? M.tileCream : M.tilePlum, {
      y: 0.55 + i * 1.1, ry: Math.PI / 8
    });
    g.add(step);
  }
  const obelisk = mesh(roundedBox(4.4, 34, 4.4, 0.5, 4), M.tileCream, { y: 20.3 });
  g.add(obelisk);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(3.1, 8, 4), M.brass);
  tip.position.y = 41.3;
  tip.rotation.y = Math.PI / 4;
  g.add(tip);
  for (let i = 0; i < 4; i++) {
    const y = 8 + i * 7;
    const glyph = mesh(roundedBox(4.7, 0.55, 4.7, 0.1, 2), M.emissiveWarm, { y, cast: false });
    g.add(glyph);
  }
  const halos = [];
  for (let i = 0; i < 3; i++) {
    const h = mesh(torus(6.5 + i * 1.9, 0.12, 8, 48), i === 1 ? M.emissivePink : M.emissiveWarm, {
      y: 26 + i * 3.5, rx: 1.2 - i * 0.25, cast: false
    });
    halos.push(h);
    g.add(h);
  }
  const star = mesh(sphere(1.2, 16, 12), M.emissiveWarm, { y: 47, cast: false });
  g.add(star);
  g.userData.update = (dt, elapsed) => {
    halos.forEach((h, i) => { h.rotation.z += dt * (0.3 + i * 0.18) * (i % 2 ? -1 : 1); });
    star.position.y = 47 + Math.sin(elapsed * 1.5) * 0.8;
    star.scale.setScalar(1 + Math.sin(elapsed * 3) * 0.12);
  };
  return g;
}

function gardenLandmark() {
  const g = new THREE.Group();
  g.name = 'landmark-garden';
  const base = mesh(cyl(9, 10, 1.2, 32), M.tileCream, { y: 0.6 });
  g.add(base);
  for (const side of [-1, 1]) {
    const leg = mesh(roundedBox(1.1, 18, 1.1, 0.35, 4), M.cream, {
      x: side * 6.5, y: 9.6, rz: -side * 0.24
    });
    g.add(leg);
  }
  const wheel = new THREE.Group();
  wheel.position.set(0, 19, 0);
  g.add(wheel);
  const rim = mesh(torus(10.5, 0.36, 10, 64), M.brass, {});
  wheel.add(rim);
  const rimGlow = mesh(torus(9.9, 0.1, 8, 64), M.emissivePink, { z: -0.35, cast: false });
  wheel.add(rimGlow);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const spoke = mesh(cyl(0.12, 0.12, 20.4, 8), M.cream, {
      rz: a + Math.PI / 2, cast: false
    });
    wheel.add(spoke);
    const cabin = mesh(roundedBox(1.8, 1.5, 1.6, 0.5, 4), i % 2 ? M.tileMint : M.tilePink, {
      x: Math.cos(a) * 10.5, y: Math.sin(a) * 10.5, z: -0.4
    });
    wheel.add(cabin);
    const window = mesh(roundedBox(1.3, 0.7, 0.08, 0.2, 3), M.windowGlass, {
      x: Math.cos(a) * 10.5, y: Math.sin(a) * 10.5, z: -1.24, cast: false
    });
    wheel.add(window);
  }
  const hub = mesh(cyl(1.4, 1.4, 1.6, 24), M.brass, { rz: Math.PI / 2 });
  wheel.add(hub);
  const cloud = createCloud({ scale: 3.5, puffs: 7, seed: 88, tint: 'cream' });
  cloud.position.set(0, 32, 0);
  g.add(cloud);
  g.userData.update = (dt, elapsed) => {
    wheel.rotation.z += dt * 0.16;
    cloud.position.y = 32 + Math.sin(elapsed * 0.8) * 0.6;
  };
  return g;
}

function harborLandmark() {
  const g = new THREE.Group();
  g.name = 'landmark-harbor';
  const base = mesh(cyl(7.5, 8.5, 2.2, 32), M.tileCream, { y: 1.1 });
  g.add(base);
  for (let i = 0; i < 8; i++) {
    const seg = mesh(cyl(4.6 - i * 0.22, 4.85 - i * 0.22, 4.0, 32), i % 2 ? M.tileCream : M.strawberry, {
      y: 4.2 + i * 4.0
    });
    g.add(seg);
  }
  const gallery = mesh(cyl(4.2, 4.2, 3.4, 32), M.glass, { y: 37 });
  g.add(gallery);
  const galleryTop = mesh(cyl(5.2, 4.4, 1.2, 32), M.brass, { y: 39.4 });
  g.add(galleryTop);
  const roof = mesh(lathe([[0, 0], [4.4, 0], [3.2, 2.6], [0, 4.5]], 32), M.cream, { y: 40 });
  g.add(roof);
  const lantern = mesh(sphere(1.1, 16, 12), M.emissiveWarm, { y: 37, cast: false });
  g.add(lantern);
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(6.5, 48, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#FFE9A8', transparent: true, opacity: 0.15,
      side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
    })
  );
  const beamPivot = new THREE.Group();
  beamPivot.position.y = 37;
  beam.position.set(0, 0, -24);
  beam.rotation.x = -Math.PI / 2;
  beamPivot.add(beam);
  g.add(beamPivot);
  const ring = mesh(torus(6.2, 0.14, 8, 48), M.emissiveCyan, { y: 4.4, rx: Math.PI / 2, cast: false });
  g.add(ring);
  g.userData.update = (dt, elapsed) => {
    beamPivot.rotation.y = elapsed * 0.45;
    lantern.scale.setScalar(1 + Math.sin(elapsed * 3.5) * 0.1);
  };
  return g;
}

function valleyLandmark() {
  const g = new THREE.Group();
  g.name = 'landmark-valley';
  const base = mesh(cyl(9, 10, 1.4, 32), M.tileCream, { y: 0.7 });
  g.add(base);
  const shelves = [0, 9.5, 19, 26.5];
  const sizes = [1.9, 1.6, 1.3, 1.0];
  const screens = ['synth', 'face', 'city', 'synth'];
  for (let i = 0; i < shelves.length; i++) {
    const tv = createCRT({
      width: 13 * sizes[i],
      height: 9.2 * sizes[i],
      depth: 8 * sizes[i],
      screen: screens[i],
      bodyColor: i % 2 ? M.strawberry : M.creamWarm
    });
    tv.position.y = 1.4 + shelves[i];
    tv.rotation.y = (i % 2 ? 0.12 : -0.1);
    g.add(tv);
  }
  const mast = mesh(cyl(0.22, 0.36, 12, 12), M.brass, { y: 40 });
  g.add(mast);
  for (let i = 0; i < 3; i++) {
    const ring = mesh(torus(1.6 + i * 0.7, 0.07, 8, 28), M.emissiveCyan, {
      y: 37 + i * 3, rx: Math.PI / 2, cast: false
    });
    g.add(ring);
  }
  const topStar = mesh(sphere(0.8, 14, 10), M.emissivePink, { y: 46.4, cast: false });
  g.add(topStar);
  g.userData.update = (dt, elapsed) => {
    topStar.scale.setScalar(1 + Math.sin(elapsed * 3.2) * 0.16);
    g.rotation.y = Math.sin(elapsed * 0.18) * 0.04;
  };
  return g;
}

const BUILDERS = {
  bazaar: bazaarLandmark,
  lagoon: lagoonLandmark,
  ruins: ruinsLandmark,
  garden: gardenLandmark,
  harbor: harborLandmark,
  valley: valleyLandmark
};

export function createLandmark(id) {
  const build = BUILDERS[id];
  if (!build) return null;
  const group = build();
  group.userData.landmarkId = id;
  return group;
}
