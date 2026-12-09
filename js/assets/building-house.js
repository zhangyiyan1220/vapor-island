import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, roundedBox, cyl, sphere, box } from '../core/geometry.js';

export function createHouse({ width = 9, depth = 8, height = 5.4, roofColor = 'pink', seed = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'building-house';
  group.userData.focus = true;

  const foundation = mesh(roundedBox(width + 1.1, 0.6, depth + 1.1, 0.18, 4), M.tileCream, { y: 0.3 });
  group.add(foundation);

  const body = mesh(roundedBox(width, height, depth, 0.42, 5), M.creamWarm, { y: height / 2 + 0.6 });
  group.add(body);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      group.add(mesh(cyl(0.26, 0.3, height, 12), M.wood, {
        x: sx * (width / 2 - 0.16), y: height / 2 + 0.6, z: sz * (depth / 2 - 0.16)
      }));
    }
  }

  const roofShape = new THREE.Shape();
  roofShape.moveTo(-width / 2 - 0.9, 0);
  roofShape.lineTo(0, height * 0.56);
  roofShape.lineTo(width / 2 + 0.9, 0);
  roofShape.closePath();
  const roofGeometry = new THREE.ExtrudeGeometry(roofShape, {
    depth: depth + 1.6,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.16,
    bevelSegments: 3,
    steps: 1,
    curveSegments: 6
  });
  const roof = mesh(roofGeometry, roofColor === 'pink' ? M.strawberry : M.mintDeep, {
    y: height + 0.6,
    z: -(depth + 1.6) / 2
  });
  group.add(roof);

  for (const sx of [-1, 1]) {
    const edge = mesh(cyl(0.1, 0.1, width * 0.66, 10), M.cream, {
      x: sx * width * 0.25,
      y: height + 0.6 + height * 0.28,
      z: -(depth + 1.6) / 2,
      rz: sx * Math.atan2(height * 0.56, width / 2 + 0.9)
    });
    group.add(edge);
  }

  const chimney = mesh(roundedBox(1.2, 2.8, 1.2, 0.12, 3), M.tilePlum, {
    x: width * 0.27, y: height + 1.8, z: -depth * 0.16
  });
  group.add(chimney);
  const chimneyCap = mesh(roundedBox(1.5, 0.28, 1.5, 0.1, 3), M.cream, {
    x: chimney.position.x, y: chimney.position.y + 1.5, z: chimney.position.z
  });
  group.add(chimneyCap);

  const door = mesh(roundedBox(1.9, 3.2, 0.26, 0.62, 6), M.wood, {
    x: -width * 0.16, y: 2.2, z: depth / 2 + 0.16
  });
  group.add(door);
  const knob = mesh(sphere(0.1, 12, 8), M.brass, { x: door.position.x + 0.6, y: 2.1, z: depth / 2 + 0.34 });
  group.add(knob);

  const windows = [
    { x: width * 0.26, y: 2.7, z: depth / 2 + 0.16, ry: 0 },
    { x: -width / 2 - 0.16, y: 2.8, z: 0, ry: -Math.PI / 2 },
    { x: width / 2 + 0.16, y: 2.8, z: 0, ry: Math.PI / 2 },
    { x: 0, y: 2.8, z: -depth / 2 - 0.16, ry: Math.PI }
  ];
  for (const w of windows) {
    const frame = mesh(roundedBox(1.7, 1.9, 0.18, 0.28, 4), M.plum, { x: w.x, y: w.y, z: w.z, ry: w.ry });
    group.add(frame);
    const glass = mesh(roundedBox(1.35, 1.55, 0.08, 0.2, 4), M.emissiveWarm, {
      x: w.x + Math.sin(w.ry) * 0.1,
      y: w.y,
      z: w.z + Math.cos(w.ry) * 0.1,
      ry: w.ry,
      cast: false
    });
    group.add(glass);
    const cross = mesh(box(0.08, 1.55, 0.09), M.plum, {
      x: glass.position.x + Math.cos(w.ry) * 0.02,
      y: w.y,
      z: glass.position.z - Math.sin(w.ry) * 0.02,
      ry: w.ry
    });
    group.add(cross);
  }

  const porch = mesh(roundedBox(3.4, 0.22, 1.8, 0.1, 3), M.cream, { x: door.position.x, y: 0.62, z: depth / 2 + 0.9 });
  group.add(porch);
  for (const sx of [-1, 1]) {
    group.add(mesh(cyl(0.09, 0.11, 2.5, 10), M.wood, {
      x: door.position.x + sx * 1.5, y: 1.85, z: depth / 2 + 1.6
    }));
  }
  const porchLight = mesh(sphere(0.18, 12, 8), M.emissiveYellow, {
    x: door.position.x, y: 3.85, z: depth / 2 + 0.4, cast: false
  });
  group.add(porchLight);

  for (let i = 0; i < 8; i++) {
    const x = -width / 2 - 1.2 + i * ((width + 2.4) / 7);
    group.add(mesh(roundedBox(0.2, 1.3, 0.2, 0.06, 3), M.cream, { x, y: 1.25, z: depth / 2 + 3.2 }));
  }
  for (const y of [0.95, 1.55]) {
    group.add(mesh(roundedBox(width + 2.4, 0.12, 0.12, 0.05, 2), M.cream, { y, z: depth / 2 + 3.2 }));
  }

  return group;
}
