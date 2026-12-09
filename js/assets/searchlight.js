import * as THREE from 'three';
import { M, neonMaterial } from '../core/materials.js';
import { mesh, sphere, cyl } from '../core/geometry.js';
import { registerUpdate } from '../core/animation.js';

export function createSearchlight({ color = '#FFE9A8', height = 96, radius = 9 } = {}) {
  const group = new THREE.Group();
  group.name = 'searchlight';

  const housing = mesh(cyl(1.8, 2.2, 2.4, 24), M.darkMetal, { y: -0.7 });
  group.add(housing);
  const ring = mesh(new THREE.TorusGeometry(1.8, 0.22, 10, 32), M.chrome, { y: 0.5, rx: Math.PI / 2 });
  group.add(ring);
  const lamp = mesh(sphere(1.35, 20, 14), neonMaterial(color, 2.2), { y: 0.45, cast: false, receive: false });
  group.add(lamp);

  const coneGeometry = new THREE.ConeGeometry(radius, height, 40, 1, true);
  coneGeometry.rotateX(Math.PI);
  coneGeometry.translate(0, height / 2, 0);

  const coneMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uHeight: { value: height }
    },
    vertexShader: `
      uniform float uHeight;
      varying float vY;
      void main() {
        vY = position.y / uHeight;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uTime;
      varying float vY;
      void main() {
        float edge = smoothstep(0.0, 0.16, vY) * (1.0 - smoothstep(0.52, 1.0, vY));
        float flick = 0.86 + 0.14 * sin(uTime * 2.1);
        gl_FragColor = vec4(uColor, edge * 0.17 * flick);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    fog: false
  });

  const cone = new THREE.Mesh(coneGeometry, coneMaterial);
  cone.frustumCulled = false;
  group.add(cone);

  group.rotation.z = 0.16;

  const phase = Math.random() * Math.PI * 2;
  registerUpdate((dt, elapsed) => {
    group.rotation.y += dt * 0.26;
    coneMaterial.uniforms.uTime.value = elapsed + phase;
  }, 5);

  return group;
}
