import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, box } from '../core/geometry.js';
import { crescentTexture, mulberry32 } from '../core/textures.js';
import { createCloud } from '../assets/cloud.js';
import { registerUpdate } from '../core/animation.js';

export function createSky() {
  const group = new THREE.Group();
  group.name = 'sky';

  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop: { value: new THREE.Color('#141B44') },
      uMid: { value: new THREE.Color('#6E6FA8') },
      uHorizon: { value: new THREE.Color('#FF9E7A') },
      uBottom: { value: new THREE.Color('#C99AB0') }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uBottom;
      varying vec3 vDir;
      void main() {
        float h = vDir.y * 0.5 + 0.5;
        vec3 col = mix(uHorizon, uMid, smoothstep(0.46, 0.56, h));
        col = mix(col, uTop, smoothstep(0.55, 0.86, h));
        col = mix(uBottom, col, smoothstep(0.34, 0.45, h));
        float sun = pow(max(dot(vDir, normalize(vec3(-0.66, 0.07, 0.48))), 0.0), 20.0);
        col += vec3(1.0, 0.52, 0.33) * sun * 0.85;
        float band = sin(vDir.y * 58.0 + sin(vDir.x * 11.0) * 1.7) * 0.5 + 0.5;
        col += vec3(0.055, 0.028, 0.06) * band * smoothstep(0.46, 0.62, h);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(620, 64, 40), skyMaterial);
  dome.frustumCulled = false;
  group.add(dome);

  const rand = mulberry32(77);
  const starPositions = [];
  const starColors = [];
  for (let i = 0; i < 1100; i++) {
    const theta = rand() * Math.PI * 2;
    const y = 0.04 + rand() * 0.95;
    const r = Math.sqrt(1 - y * y);
    const radius = 540 + rand() * 40;
    starPositions.push(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius);
    const warm = rand();
    starColors.push(0.75 + rand() * 0.25, 0.78 + rand() * 0.2, warm > 0.7 ? 0.95 : 0.82);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  starGeometry.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
    size: 2.4,
    sizeAttenuation: false,
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false
  }));
  group.add(stars);

  const moon = new THREE.Sprite(new THREE.SpriteMaterial({
    map: crescentTexture(),
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    opacity: 0.95
  }));
  moon.position.set(126, 196, -486);
  moon.scale.set(112, 112, 1);
  group.add(moon);

  const cityGroup = new THREE.Group();
  cityGroup.name = 'distant-city';
  for (let i = 0; i < 110; i++) {
    const angle = (i / 110) * Math.PI * 2 + rand() * 0.04;
    const radius = 250 + rand() * 80;
    const height = 6 + rand() * 19;
    const width = 5 + rand() * 10;
    const building = mesh(box(width, height, width * (0.7 + rand() * 0.5)), M.plum, {
      x: Math.cos(angle) * radius,
      y: -8 + height / 2,
      z: Math.sin(angle) * radius,
      ry: rand() * Math.PI
    });
    cityGroup.add(building);
    if (rand() > 0.45) {
      const beacon = mesh(new THREE.SphereGeometry(0.55, 8, 6), M.emissivePink, {
        x: building.position.x,
        y: building.position.y + height / 2 + 0.6,
        z: building.position.z,
        cast: false,
        receive: false
      });
      cityGroup.add(beacon);
    }
  }
  group.add(cityGroup);

  const driftingClouds = new THREE.Group();
  driftingClouds.name = 'sky-clouds';
  for (let i = 0; i < 16; i++) {
    const cloud = createCloud({
      scale: 1.4 + rand() * 2.6,
      puffs: 6 + Math.floor(rand() * 5),
      seed: 300 + i,
      tint: i % 5 === 0 ? 'pink' : 'cream'
    });
    const angle = rand() * Math.PI * 2;
    const radius = 150 + rand() * 300;
    cloud.position.set(Math.cos(angle) * radius, 85 + rand() * 95, Math.sin(angle) * radius);
    cloud.userData.driftSpeed = 0.35 + rand() * 0.55;
    cloud.userData.driftPhase = rand() * Math.PI * 2;
    driftingClouds.add(cloud);
  }
  group.add(driftingClouds);

  registerUpdate((dt, elapsed) => {
    stars.material.opacity = 0.8 + Math.sin(elapsed * 0.7) * 0.08;
    for (const cloud of driftingClouds.children) {
      cloud.position.x += cloud.userData.driftSpeed * dt;
      cloud.position.y += Math.sin(elapsed * 0.32 + cloud.userData.driftPhase) * dt * 0.22;
      if (cloud.position.x > 480) cloud.position.x = -480;
    }
  }, -10);

  return group;
}
