import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, roundedBox, cyl, sphere, torus, lathe } from '../core/geometry.js';

export function createDomeBuilding({ radius = 7, height = 16, seed = 1, tint = 'mint', signText = '24H' } = {}) {
  const group = new THREE.Group();
  group.name = 'building-dome';
  group.userData.focus = true;

  const shell = tint === 'pink' ? M.tilePink : M.tileMint;
  const domeMaterial = tint === 'pink' ? M.strawberry : M.mint;

  const base = mesh(roundedBox(radius * 2 + 1.4, 0.8, radius * 2 + 1.4, 0.24, 4), M.tileCream, { y: 0.4 });
  group.add(base);

  const cylinder = mesh(cyl(radius, radius, height, 48), shell, { y: height / 2 + 0.8 });
  group.add(cylinder);

  for (let band = 0; band <= 2; band++) {
    const ring = mesh(torus(radius + 0.14, 0.24, 12, 64), M.plum, {
      y: 0.8 + (band * height) / 2,
      rx: Math.PI / 2
    });
    group.add(ring);
  }

  const profile = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const r = radius * Math.cos(t * Math.PI / 2) * 1.02;
    const y = Math.sin(t * Math.PI / 2) * radius * 0.82;
    profile.push([r, y]);
  }
  const dome = mesh(lathe(profile, 64), domeMaterial, { y: height + 0.8 });
  group.add(dome);

  const domeRibs = 10;
  for (let i = 0; i < domeRibs; i++) {
    const angle = (i / domeRibs) * Math.PI * 2;
    const points = [];
    for (let j = 0; j <= 12; j++) {
      const t = j / 12;
      const r = radius * Math.cos(t * Math.PI / 2) * 1.03;
      points.push(new THREE.Vector3(
        Math.cos(angle) * r,
        height + 0.8 + Math.sin(t * Math.PI / 2) * radius * 0.82,
        Math.sin(angle) * r
      ));
    }
    const rib = mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 32, 0.075, 6, false),
      M.creamWarm
    );
    group.add(rib);
  }

  const finialBase = mesh(cyl(0.9, 1.15, 0.8, 24), M.brass, { y: height + radius * 0.82 + 1.0 });
  group.add(finialBase);
  const finial = mesh(sphere(0.7, 20, 14), M.emissiveWarm, {
    y: height + radius * 0.82 + 1.9,
    cast: false
  });
  group.add(finial);

  const portholeCount = 10;
  for (let i = 0; i < portholeCount; i++) {
    const angle = (i / portholeCount) * Math.PI * 2;
    const y = 0.8 + height * (0.38 + (i % 2) * 0.22);
    const frame = mesh(torus(0.92, 0.15, 10, 28), M.chrome, {
      x: Math.cos(angle) * (radius + 0.08),
      y,
      z: Math.sin(angle) * (radius + 0.08),
      ry: -angle
    });
    group.add(frame);
    const glass = mesh(cyl(0.82, 0.82, 0.1, 28), M.emissiveWarm, {
      x: Math.cos(angle) * (radius + 0.13),
      y,
      z: Math.sin(angle) * (radius + 0.13),
      rz: Math.PI / 2,
      ry: -angle,
      cast: false
    });
    group.add(glass);
  }

  const door = mesh(roundedBox(2.6, 3.6, 0.3, 0.5, 5), M.plum, {
    y: 1.8 + 0.8,
    z: radius + 0.2
  });
  group.add(door);
  const doorGlass = mesh(roundedBox(1.9, 2.5, 0.1, 0.42, 5), M.emissiveCyan, {
    y: 2.0 + 0.8,
    z: radius + 0.38,
    cast: false
  });
  group.add(doorGlass);

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    group.add(mesh(sphere(0.34, 14, 10), i % 2 ? M.petalPink : M.petalCream, {
      x: Math.cos(angle) * (radius + 1.6),
      y: 0.9,
      z: Math.sin(angle) * (radius + 1.6)
    }).rotateX(0));
  }

  return group;
}
