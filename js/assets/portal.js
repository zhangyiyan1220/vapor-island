import * as THREE from 'three';
import { M, neonMaterial } from '../core/materials.js';
import { mesh, roundedBox, sphere, cyl, torus, starShape } from '../core/geometry.js';
import { registerUpdate } from '../core/animation.js';

/** 区域传送门：奶油石拱 + 旋转星云旋涡 + 星形徽章 */
export function createPortal({ color = '#6FE3FF', label = '' } = {}) {
  const group = new THREE.Group();
  group.name = 'portal';
  const glow = neonMaterial(color, 1.4);

  // 圆形台阶基座
  const plinth = mesh(cyl(3.1, 3.35, 0.36, 36), M.cream, { y: 0.18 });
  group.add(plinth);
  const inlay = mesh(cyl(2.55, 2.55, 0.06, 36), M.tileMint, { y: 0.39, cast: false });
  group.add(inlay);
  const rim = mesh(torus(2.62, 0.07, 8, 48), M.brass, { y: 0.4, rx: Math.PI / 2, cast: false });
  group.add(rim);

  // 双柱
  for (const side of [-1, 1]) {
    const column = mesh(roundedBox(0.72, 4.6, 0.78, 0.2, 4), M.creamWarm, {
      x: side * 2.05, y: 2.65
    });
    group.add(column);
    for (const y of [1.0, 2.65, 4.35]) {
      const ring = mesh(roundedBox(0.84, 0.16, 0.9, 0.05, 2), M.brass, {
        x: side * 2.05, y
      });
      group.add(ring);
    }
    const lamp = mesh(sphere(0.2, 12, 10), glow, { x: side * 2.05, y: 5.12, cast: false });
    group.add(lamp);
  }

  // 拱顶
  const arch = mesh(torus(2.05, 0.28, 12, 48, Math.PI), M.cream, {
    y: 4.95, cast: true
  });
  group.add(arch);
  const archGlow = mesh(torus(1.78, 0.075, 8, 48, Math.PI), glow, {
    y: 4.95, z: -0.28, cast: false
  });
  group.add(archGlow);

  // 星形徽章
  const starGeom = new THREE.ExtrudeGeometry(starShape(0.46, 0.2, 5), {
    depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2
  });
  const badge = mesh(starGeom, M.brass, { y: 7.2, z: 0 });
  group.add(badge);
  const badgeCore = mesh(sphere(0.16, 12, 10), glow, { y: 7.2, z: -0.14, cast: false });
  group.add(badgeCore);

  // 旋涡门面
  const portalMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uActive: { value: 0.6 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uActive;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv - vec2(0.5, 0.35);
        float r = length(p * vec2(1.15, 1.0));
        float a = atan(p.y, p.x);
        float swirl = sin(a * 4.0 + r * 14.0 - uTime * 2.0) * 0.5 + 0.5;
        float rings = 0.5 + 0.5 * sin(r * 26.0 - uTime * 2.6);
        vec3 pink = vec3(1.0, 0.44, 0.85);
        vec3 col = mix(uColor, pink, swirl * 0.45);
        col += vec3(1.0, 0.92, 0.68) * pow(rings, 5.0) * 0.45;
        float mask = smoothstep(0.58, 0.34, r) * smoothstep(0.02, 0.14, vUv.y);
        float alpha = mask * (0.48 + 0.32 * uActive) * (0.82 + 0.18 * swirl);
        gl_FragColor = vec4(col, alpha);
      }
    `
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 5.2, 1, 1), portalMat);
  plane.position.set(0, 2.95, 0);
  group.add(plane);

  let lit = false;
  group.userData.setLit = function setLit(v) {
    lit = v;
    portalMat.uniforms.uActive.value = v ? 1.0 : 0.55;
  };
  Object.defineProperty(group.userData, 'isLit', { get: () => lit });
  group.userData.label = label;

  registerUpdate((dt, elapsed) => {
    portalMat.uniforms.uTime.value = elapsed;
    badge.rotation.y += dt * 0.7;
    badgeCore.scale.setScalar(1 + Math.sin(elapsed * 3) * 0.12);
  }, 6);

  return group;
}
