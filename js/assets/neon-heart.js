import * as THREE from 'three';
import { neonMaterial } from '../core/materials.js';
import { mesh, heartShape } from '../core/geometry.js';
import { registerUpdate } from '../core/animation.js';

export function createNeonHeart({ size = 5, color = '#FF6FD8' } = {}) {
  const group = new THREE.Group();
  group.name = 'neon-heart';
  group.userData.focus = true;

  const shape = heartShape(1);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.22,
    bevelSegments: 5,
    curveSegments: 32
  });
  geometry.center();

  const body = mesh(geometry, neonMaterial(color, 1.7), { cast: false, receive: false });
  body.scale.setScalar(size);
  group.add(body);

  const points2D = shape.getPoints(96);
  const points = points2D.map((p) => new THREE.Vector3(p.x * size, p.y * size, 0.44 * size));
  const outline = mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.5), 256, 0.075 * size, 10, true),
    neonMaterial('#FFF0F6', 2.2),
    { cast: false, receive: false }
  );
  group.add(outline);

  const halo = new THREE.PointLight(color, 2.4, 34, 2);
  halo.position.z = 2;
  group.add(halo);

  registerUpdate((dt, elapsed) => {
    group.position.y += Math.sin(elapsed * 1.3) * dt * 0.22;
    group.rotation.z = Math.sin(elapsed * 0.9) * 0.055;
    halo.intensity = 2.1 + Math.sin(elapsed * 2.4) * 0.45;
  }, 6);

  return group;
}
