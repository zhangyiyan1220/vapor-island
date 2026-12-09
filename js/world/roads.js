import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, tube, roundedBox, cyl } from '../core/geometry.js';
import { terrainHeight } from './terrain.js';

const mainPoints2D = [
  [6, 74], [2, 54], [-8, 34], [4, 14], [-2, -6], [10, -26], [0, -48]
];
const westPoints2D = [[4, 14], [-18, 18], [-40, 12], [-58, 22]];
const eastPoints2D = [[4, 14], [24, 18], [44, 8], [62, 22]];

function lifted(points, offset = 0.14) {
  return points.map(([x, z]) => new THREE.Vector3(x, terrainHeight(x, z) + offset, z));
}

export const MAIN_ROAD_CURVE = new THREE.CatmullRomCurve3(lifted(mainPoints2D), false, 'catmullrom', 0.5);

function buildRibbon(curve, width, samples = 260) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const up = new THREE.Vector3(0, 1, 0);
  const point = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  let travelled = 0;
  let previous = curve.getPointAt(0);

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    curve.getPointAt(t, point);
    curve.getTangentAt(t, tangent).normalize();
    side.crossVectors(tangent, up).normalize().multiplyScalar(width / 2);
    travelled += point.distanceTo(previous);
    previous = point.clone();

    positions.push(point.x + side.x, point.y, point.z + side.z);
    positions.push(point.x - side.x, point.y, point.z - side.z);
    uvs.push(0, travelled / 7, 1, travelled / 7);

    if (i < samples) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addCurb(group, curve, width, samples = 220) {
  const up = new THREE.Vector3(0, 1, 0);
  for (const sign of [1, -1]) {
    const points = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const p = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t).normalize();
      const side = new THREE.Vector3().crossVectors(tangent, up).normalize().multiplyScalar((width / 2 + 0.32) * sign);
      points.push(new THREE.Vector3(p.x + side.x, p.y + 0.16, p.z + side.z));
    }
    const { geometry } = tube(points, 0.34, samples, 10, false);
    group.add(mesh(geometry, M.cream));
  }
}

function addCenterMarks(group, curve, count = 26) {
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const side = new THREE.Vector3().crossVectors(tangent, up).normalize();
    const mark = mesh(roundedBox(0.24, 0.06, 2.4, 0.06, 3), M.creamWarm, {
      x: p.x,
      y: p.y + 0.09,
      z: p.z,
      ry: Math.atan2(side.x, side.z) + Math.PI / 2,
      cast: false
    });
    group.add(mark);
  }
}

function addRoad(group, points2D, width) {
  const curve = new THREE.CatmullRomCurve3(lifted(points2D), false, 'catmullrom', 0.5);
  const surface = new THREE.Mesh(buildRibbon(curve, width), M.roadTile);
  surface.receiveShadow = true;
  surface.castShadow = false;
  group.add(surface);
  addCurb(group, curve, width);
  addCenterMarks(group, curve, Math.round(curve.getLength() / 5));
  return curve;
}

export function createRoads() {
  const group = new THREE.Group();
  group.name = 'roads';

  addRoad(group, mainPoints2D, 6.2);
  addRoad(group, westPoints2D, 4.2);
  addRoad(group, eastPoints2D, 4.2);

  for (const [x, z] of [[6, 74], [-8, 34], [4, 14], [-2, -6], [10, -26]]) {
    const y = terrainHeight(x, z);
    const manhole = mesh(cyl(1.1, 1.1, 0.08, 32), M.darkMetal, { x, y: y + 0.12, z, cast: false });
    group.add(manhole);
    const inner = mesh(cyl(0.86, 0.86, 0.1, 32), M.metal, { x, y: y + 0.17, z, cast: false });
    group.add(inner);
  }

  return group;
}
