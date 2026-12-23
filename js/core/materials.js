import * as THREE from 'three';
import { getSettings } from './performance.js';
import {
  tileTexture,
  facadeTextures,
  asphaltTexture,
  woodTexture,
  grassTexture,
  screenTexture
} from './textures.js';

const facadeA = facadeTextures({ cols: 14, rows: 26, seed: 21, base: '#425470' });
const facadeB = facadeTextures({ cols: 10, rows: 20, seed: 37, base: '#5A5272' });
const facadeC = facadeTextures({ cols: 16, rows: 30, seed: 53, base: '#3A4F68' });

const screenSynth = screenTexture('synthwave', 2);
const screenCity = screenTexture('city', 5);
const screenFace = screenTexture('face', 8);

function facadeMaterial(textures, roughness = 0.22, metalness = 0.32) {
  return new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map: textures.map,
    emissive: '#ffffff',
    emissiveMap: textures.emissive,
    emissiveIntensity: 0.72,
    roughness,
    metalness
  });
}

function createGlassMaterial() {
  const perf = getSettings();
  if (perf.glassPhysical) {
    return new THREE.MeshPhysicalMaterial({
      color: '#BFE4F0', roughness: 0.07, metalness: 0.08,
      transmission: 0.55, thickness: 1.6, ior: 1.46,
      clearcoat: 0.7, clearcoatRoughness: 0.08,
      transparent: true, opacity: 0.94, side: THREE.DoubleSide
    });
  }
  // 低/中画质使用标准材质模拟玻璃效果，性能更好
  return new THREE.MeshStandardMaterial({
    color: '#BFE4F0', roughness: 0.15, metalness: 0.3,
    transparent: true, opacity: 0.85, side: THREE.DoubleSide,
    envMapIntensity: 1.2
  });
}

function createGlassDarkMaterial() {
  const perf = getSettings();
  if (perf.glassPhysical) {
    return new THREE.MeshPhysicalMaterial({
      color: '#3B4C63', roughness: 0.12, metalness: 0.22,
      transmission: 0.18, thickness: 1.0, ior: 1.5,
      clearcoat: 0.85, clearcoatRoughness: 0.06
    });
  }
  // 低/中画质使用标准材质
  return new THREE.MeshStandardMaterial({
    color: '#3B4C63', roughness: 0.2, metalness: 0.35,
    transparent: true, opacity: 0.92
  });
}

export const M = {
  cream: new THREE.MeshStandardMaterial({ color: '#FFF5F0', roughness: 0.82, metalness: 0.0 }),
  creamWarm: new THREE.MeshStandardMaterial({ color: '#FFEADF', roughness: 0.78, metalness: 0.0 }),
  creamShade: new THREE.MeshStandardMaterial({ color: '#EEDCD8', roughness: 0.86, metalness: 0.0 }),
  plum: new THREE.MeshStandardMaterial({ color: '#4B4245', roughness: 0.64, metalness: 0.05 }),
  plumSoft: new THREE.MeshStandardMaterial({ color: '#6B5A5F', roughness: 0.7, metalness: 0.03 }),
  strawberry: new THREE.MeshStandardMaterial({ color: '#E8BDC5', roughness: 0.72, metalness: 0.0 }),
  strawberryDeep: new THREE.MeshStandardMaterial({ color: '#C88FA2', roughness: 0.68, metalness: 0.0 }),
  mint: new THREE.MeshStandardMaterial({ color: '#BFD8D0', roughness: 0.76, metalness: 0.0 }),
  mintDeep: new THREE.MeshStandardMaterial({ color: '#8FB9A4', roughness: 0.8, metalness: 0.0 }),
  lavender: new THREE.MeshStandardMaterial({ color: '#C9B8DC', roughness: 0.74, metalness: 0.0 }),
  skyBlue: new THREE.MeshStandardMaterial({ color: '#9FC6DE', roughness: 0.74, metalness: 0.0 }),

  metal: new THREE.MeshStandardMaterial({ color: '#C7CCD6', roughness: 0.24, metalness: 0.9 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#EAF0F8', roughness: 0.08, metalness: 1.0 }),
  brass: new THREE.MeshStandardMaterial({ color: '#D9B57E', roughness: 0.3, metalness: 0.82 }),
  darkMetal: new THREE.MeshStandardMaterial({ color: '#5C5A63', roughness: 0.36, metalness: 0.72 }),

  glass: null, // 延迟创建
  glassDark: null, // 延迟创建
  windowGlass: new THREE.MeshStandardMaterial({
    color: '#4C6B86', roughness: 0.12, metalness: 0.35,
    emissive: '#FFD98A', emissiveIntensity: 0.55
  }),

  wood: new THREE.MeshStandardMaterial({ color: '#ffffff', map: woodTexture(), roughness: 0.8, metalness: 0 }),
  asphalt: new THREE.MeshStandardMaterial({ color: '#ffffff', map: asphaltTexture(), roughness: 0.92, metalness: 0 }),
  grass: new THREE.MeshStandardMaterial({ color: '#CFE8DA', map: grassTexture(), roughness: 0.96, metalness: 0, side: THREE.DoubleSide }),

  tilePink: new THREE.MeshStandardMaterial({ color: '#ffffff', map: tileTexture({ base: '#E8BDC5', grout: '#C99AA8', cols: 8, rows: 8, seed: 12 }), roughness: 0.58, metalness: 0.02 }),
  tileMint: new THREE.MeshStandardMaterial({ color: '#ffffff', map: tileTexture({ base: '#BFD8D0', grout: '#94B7AA', cols: 8, rows: 8, seed: 15 }), roughness: 0.6, metalness: 0.02 }),
  tileCream: new THREE.MeshStandardMaterial({ color: '#ffffff', map: tileTexture({ base: '#FFF5F0', grout: '#DDCBC6', cols: 8, rows: 8, seed: 18 }), roughness: 0.62, metalness: 0.02 }),
  tilePlum: new THREE.MeshStandardMaterial({ color: '#ffffff', map: tileTexture({ base: '#6B5A5F', grout: '#453C40', cols: 8, rows: 8, seed: 24 }), roughness: 0.6, metalness: 0.04 }),
  roadTile: new THREE.MeshStandardMaterial({ color: '#ffffff', map: tileTexture({ base: '#E8E2DE', grout: '#BDB6B2', cols: 5, rows: 5, seed: 31 }), roughness: 0.9, metalness: 0, side: THREE.DoubleSide }),

  facadeA: facadeMaterial(facadeA),
  facadeB: facadeMaterial(facadeB),
  facadeC: facadeMaterial(facadeC),

  petalPink: new THREE.MeshStandardMaterial({ color: '#FFC2D6', roughness: 0.45, metalness: 0, side: THREE.DoubleSide, transparent: true, opacity: 0.94, emissive: '#FF6FD8', emissiveIntensity: 0.12 }),
  petalCream: new THREE.MeshStandardMaterial({ color: '#FFF0E4', roughness: 0.46, metalness: 0, side: THREE.DoubleSide, transparent: true, opacity: 0.95, emissive: '#FFD98A', emissiveIntensity: 0.1 }),
  leaf: new THREE.MeshStandardMaterial({ color: '#84AE8E', roughness: 0.78, metalness: 0, side: THREE.DoubleSide }),
  leafDark: new THREE.MeshStandardMaterial({ color: '#5F8C72', roughness: 0.82, metalness: 0, side: THREE.DoubleSide }),
  leafMint: new THREE.MeshStandardMaterial({ color: '#A8CBB2', roughness: 0.76, metalness: 0, side: THREE.DoubleSide }),

  emissiveWarm: new THREE.MeshStandardMaterial({ color: '#FFD98A', emissive: '#FFD98A', emissiveIntensity: 1.5, roughness: 0.4 }),
  emissivePink: new THREE.MeshStandardMaterial({ color: '#FF6FD8', emissive: '#FF6FD8', emissiveIntensity: 1.8, roughness: 0.3 }),
  emissiveCyan: new THREE.MeshStandardMaterial({ color: '#6FE3FF', emissive: '#6FE3FF', emissiveIntensity: 1.7, roughness: 0.3 }),
  emissiveYellow: new THREE.MeshStandardMaterial({ color: '#FFE9A8', emissive: '#FFE9A8', emissiveIntensity: 1.4, roughness: 0.4 }),
  screenDark: new THREE.MeshStandardMaterial({ color: '#16182A', roughness: 0.3, metalness: 0.12 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#37343A', roughness: 0.92, metalness: 0.02 }),
  cloud: new THREE.MeshStandardMaterial({ color: '#FFF7F2', roughness: 0.95, metalness: 0, transparent: true, opacity: 0.96 }),
  cloudShade: new THREE.MeshStandardMaterial({ color: '#F1DCE2', roughness: 0.95, metalness: 0, transparent: true, opacity: 0.9 })
};

// 延迟初始化玻璃材质
M.glass = createGlassMaterial();
M.glassDark = createGlassDarkMaterial();

export const SCREEN_MAPS = { synth: screenSynth, city: screenCity, face: screenFace };

export function neonMaterial(color, intensity = 1.6) {
  return new THREE.MeshBasicMaterial({
    color: new THREE.Color(color).multiplyScalar(intensity),
    toneMapped: false
  });
}

export function createScreenMaterial(map, speed = 1) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: map },
      uTime: { value: 0 },
      uSpeed: { value: speed }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision mediump float;
      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uSpeed;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv;
        uv.x += sin(uv.y * 78.0 + uTime * 2.6 * uSpeed) * 0.0018;
        vec3 c = texture2D(uMap, uv).rgb;
        float scan = 0.9 + 0.1 * sin(uv.y * 520.0);
        float flick = 0.97 + 0.03 * sin(uTime * 17.0 * uSpeed);
        c *= scan * flick;
        float vig = smoothstep(1.25, 0.35, length(uv - 0.5) * 1.9);
        c *= mix(0.7, 1.0, vig);
        gl_FragColor = vec4(c, 1.0);
      }
    `
  });
}

// 更新材质质量（用于动态切换）
export function updateMaterialQuality() {
  const newGlass = createGlassMaterial();
  const newGlassDark = createGlassDarkMaterial();

  // 复制新材质属性到现有材质（保持引用不变）
  if (M.glass && M.glass.isMaterial) {
    M.glass.copy(newGlass);
  } else {
    M.glass = newGlass;
  }
  if (M.glassDark && M.glassDark.isMaterial) {
    M.glassDark.copy(newGlassDark);
  } else {
    M.glassDark = newGlassDark;
  }
}
