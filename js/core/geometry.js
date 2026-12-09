import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function roundedBox(w, h, d, radius = 0.18, segments = 4) {
  return new RoundedBoxGeometry(w, h, d, segments, Math.min(radius, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
}

export function box(w, h, d) {
  return new THREE.BoxGeometry(w, h, d);
}

export function cyl(radiusTop, radiusBottom, height, segments = 24, openEnded = false) {
  return new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments, 1, openEnded);
}

export function sphere(radius, widthSegments = 24, heightSegments = 16) {
  return new THREE.SphereGeometry(radius, widthSegments, heightSegments);
}

export function torus(radius, tube, radialSegments = 12, tubularSegments = 48, arc = Math.PI * 2) {
  return new THREE.TorusGeometry(radius, tube, radialSegments, tubularSegments, arc);
}

export function lathe(profile, segments = 48) {
  const points = profile.map((p) => new THREE.Vector2(p[0], p[1]));
  return new THREE.LatheGeometry(points, segments);
}

export function tube(points, radius, tubularSegments = 64, radialSegments = 10, closed = false) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => (p.isVector3 ? p : new THREE.Vector3(p[0], p[1], p[2]))),
    closed,
    'catmullrom',
    0.5
  );
  return { geometry: new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, closed), curve };
}

export function mesh(geometry, material, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, cast = true, receive = true } = {}) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.rotation.set(rx, ry, rz);
  object.castShadow = cast;
  object.receiveShadow = receive;
  return object;
}

export function shadowize(root, cast = true, receive = true) {
  root.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
  return root;
}

export function starShape(outer = 1, inner = 0.46, points = 5) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function heartShape(scale = 1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.62 * scale);
  shape.bezierCurveTo(-1.16 * scale, 0.32 * scale, -0.62 * scale, 1.22 * scale, 0, 0.64 * scale);
  shape.bezierCurveTo(0.62 * scale, 1.22 * scale, 1.16 * scale, 0.32 * scale, 0, -0.62 * scale);
  return shape;
}

export function leafGeometry(length = 2.4, width = 0.55, bend = 0.75) {
  const geometry = new THREE.PlaneGeometry(length, width, 12, 2);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const t = (x + length / 2) / length;
    const taper = Math.sin(Math.PI * t) * 0.88 + 0.12;
    position.setY(i, y * taper);
    position.setZ(i, Math.sin(t * Math.PI) * bend - t * t * bend * 0.35);
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

export function cylinderBetween(a, b, radius, material, segments = 12) {
  const start = a.isVector3 ? a : new THREE.Vector3(...a);
  const end = b.isVector3 ? b : new THREE.Vector3(...b);
  const delta = new THREE.Vector3().subVectors(end, start);
  const length = delta.length();
  const object = mesh(cyl(radius, radius, length, segments), material);
  object.position.copy(start).add(end).multiplyScalar(0.5);
  object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  return object;
}

export function frameFromPoints(points, radius, material, segments = 8) {
  const { geometry } = tube(points, radius, Math.max(24, points.length * 8), segments, true);
  return mesh(geometry, material);
}
