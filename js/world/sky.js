import * as THREE from 'three';
import { M } from '../core/materials.js';
import { mesh, box } from '../core/geometry.js';
import { crescentTexture, mulberry32 } from '../core/textures.js';
import { createCloud } from '../assets/cloud.js';
import { registerUpdate } from '../core/animation.js';
import { getSettings } from '../core/performance.js';

export function createSky() {
  const perf = getSettings();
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
      uBottom: { value: new THREE.Color('#C99AB0') },
      uTime: { value: 0 }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision mediump float;
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uBottom;
      uniform float uTime;
      varying vec3 vDir;
      void main() {
        float h = vDir.y * 0.5 + 0.5;
        vec3 col = mix(uHorizon, uMid, smoothstep(0.46, 0.56, h));
        col = mix(col, uTop, smoothstep(0.55, 0.86, h));
        col = mix(uBottom, col, smoothstep(0.34, 0.45, h));
        float sun = pow(max(dot(vDir, normalize(vec3(-0.66, 0.07, 0.48))), 0.0), 20.0);
        col += vec3(1.0, 0.52, 0.33) * sun * 0.85;

        // 极光带
        float auroraBand = smoothstep(0.56, 0.68, h) * (1.0 - smoothstep(0.72, 0.86, h));
        float wave = sin(vDir.x * 9.0 + uTime * 0.16) * 0.045 + sin(vDir.z * 13.0 - uTime * 0.11) * 0.03;
        float ribbon = exp(-pow((h - 0.67 - wave) * 26.0, 2.0));
        float curtain = 0.55 + 0.45 * sin(vDir.x * 34.0 + vDir.z * 22.0 + uTime * 0.35);
        col += mix(vec3(0.20, 0.72, 0.78), vec3(0.92, 0.40, 0.78), 0.5 + 0.5 * sin(vDir.x * 6.0))
               * ribbon * curtain * auroraBand * 0.32;

        float band = sin(vDir.y * 58.0 + sin(vDir.x * 11.0) * 1.7) * 0.5 + 0.5;
        col += vec3(0.055, 0.028, 0.06) * band * smoothstep(0.46, 0.62, h);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  // 减少天球分段数
  const domeSeg = perf.pixelRatio <= 1 ? 32 : 48;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1600, domeSeg, Math.floor(domeSeg * 0.6)), skyMaterial);
  dome.frustumCulled = false;
  group.add(dome);

  const rand = mulberry32(77);
  const starPositions = [];
  const starColors = [];
  // 根据画质减少星星数量
  const starCount = Math.floor(1100 * (perf.pixelRatio <= 1 ? 0.5 : 0.8));
  for (let i = 0; i < starCount; i++) {
    const theta = rand() * Math.PI * 2;
    const y = 0.04 + rand() * 0.95;
    const r = Math.sqrt(1 - y * y);
    const radius = 1380 + rand() * 120;
    starPositions.push(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius);
    const warm = rand();
    starColors.push(0.75 + rand() * 0.25, 0.78 + rand() * 0.2, warm > 0.7 ? 0.95 : 0.82);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  starGeometry.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
    size: 1.8,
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
  moon.position.set(380, 560, -1420);
  moon.scale.set(320, 320, 1);
  group.add(moon);

  // 减少流星数量
  const meteorCount = perf.pixelRatio <= 1 ? 4 : 7;
  const meteors = [];
  for (let i = 0; i < meteorCount; i++) {
    const trail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.9, 26, 6),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#FFE9A8' : '#6FE3FF',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      })
    );
    trail.userData = {
      phase: rand() * 12,
      speed: 0.5 + rand() * 0.6,
      angle: rand() * Math.PI * 2,
      height: 380 + rand() * 420
    };
    meteors.push(trail);
    group.add(trail);
  }

  // 减少远处城市建筑数量
  const cityCount = Math.floor(180 * (perf.pixelRatio <= 1 ? 0.5 : 0.7));
  const cityGroup = new THREE.Group();
  cityGroup.name = 'distant-city';
  for (let i = 0; i < cityCount; i++) {
    const angle = (i / cityCount) * Math.PI * 2 + rand() * 0.03;
    const radius = 640 + rand() * 220;
    const height = 16 + rand() * 46;
    const width = 10 + rand() * 22;
    const building = mesh(box(width, height, width * (0.7 + rand() * 0.5)), M.plum, {
      x: Math.cos(angle) * radius,
      y: -14 + height / 2,
      z: Math.sin(angle) * radius,
      ry: rand() * Math.PI,
      cast: false,
      receive: false
    });
    cityGroup.add(building);
    if (rand() > 0.45) {
      const beacon = mesh(new THREE.SphereGeometry(1.1, 8, 6), M.emissivePink, {
        x: building.position.x,
        y: building.position.y + height / 2 + 1.2,
        z: building.position.z,
        cast: false,
        receive: false
      });
      cityGroup.add(beacon);
    }
  }
  group.add(cityGroup);

  // 减少天空漂浮云朵数量
  const skyCloudCount = Math.floor(42 * (perf.pixelRatio <= 1 ? 0.4 : 0.7));
  const driftingClouds = new THREE.Group();
  driftingClouds.name = 'sky-clouds';
  for (let i = 0; i < skyCloudCount; i++) {
    const cloud = createCloud({
      scale: 2.2 + rand() * 4.4,
      puffs: 4 + Math.floor(rand() * 4),
      seed: 300 + i,
      tint: i % 5 === 0 ? 'pink' : 'cream'
    });
    const angle = rand() * Math.PI * 2;
    const radius = 120 + rand() * 620;
    cloud.position.set(Math.cos(angle) * radius, 110 + rand() * 150, Math.sin(angle) * radius);
    cloud.userData.driftSpeed = 0.4 + rand() * 0.8;
    cloud.userData.driftPhase = rand() * Math.PI * 2;
    driftingClouds.add(cloud);
  }
  group.add(driftingClouds);

  registerUpdate((dt, elapsed) => {
    skyMaterial.uniforms.uTime.value = elapsed;
    stars.material.opacity = 0.8 + Math.sin(elapsed * 0.7) * 0.08;
    for (const cloud of driftingClouds.children) {
      cloud.position.x += cloud.userData.driftSpeed * dt;
      cloud.position.y += Math.sin(elapsed * 0.32 + cloud.userData.driftPhase) * dt * 0.22;
      if (cloud.position.x > 760) cloud.position.x = -760;
    }
    for (const m of meteors) {
      const cycle = (elapsed * m.userData.speed + m.userData.phase) % 9;
      const active = cycle < 1.1;
      m.material.opacity = active ? Math.sin((cycle / 1.1) * Math.PI) * 0.75 : 0;
      if (active) {
        const p = cycle / 1.1;
        const a = m.userData.angle;
        m.position.set(
          Math.cos(a) * 700 + p * 180,
          m.userData.height - p * 120,
          Math.sin(a) * 700 + p * 90
        );
        m.rotation.set(0, 0, -0.65);
      }
    }
  }, -10);

  return group;
}
