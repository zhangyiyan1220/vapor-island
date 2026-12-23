import * as THREE from 'three';
import { getSettings, setContextLost, triggerContextRecovery, onContextLost } from './performance.js';

export function createRenderer(canvas) {
  const perf = getSettings();

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: perf.antialias,
    alpha: false,
    powerPreference: 'high-performance',
    stencil: false,
    preserveDrawingBuffer: false
  });

  renderer.setPixelRatio(perf.pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // 色调映射
  if (perf.toneMapping === 'aces') {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
  } else {
    renderer.toneMapping = THREE.LinearToneMapping;
  }
  renderer.toneMappingExposure = 1.02;

  // 阴影
  renderer.shadowMap.enabled = perf.shadowEnabled;
  if (perf.shadowMap === 'pcfsoft') {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  } else if (perf.shadowMap === 'pcf') {
    renderer.shadowMap.type = THREE.PCFShadowMap;
  } else {
    renderer.shadowMap.type = THREE.BasicShadowMap;
  }

  renderer.physicallyCorrectLights = perf.physicallyCorrectLights;

  // WebGL Context 丢失处理
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    setContextLost(true);
    console.warn('WebGL Context Lost - 正在等待恢复...');
  });

  canvas.addEventListener('webglcontextrestored', () => {
    console.warn('WebGL Context Restored - 正在恢复渲染...');
    triggerContextRecovery();
  });

  return renderer;
}

export function updateRendererQuality(renderer) {
  const perf = getSettings();
  renderer.setPixelRatio(perf.pixelRatio);
  renderer.shadowMap.enabled = perf.shadowEnabled;

  if (perf.shadowMap === 'pcfsoft') {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  } else if (perf.shadowMap === 'pcf') {
    renderer.shadowMap.type = THREE.PCFShadowMap;
  } else {
    renderer.shadowMap.type = THREE.BasicShadowMap;
  }

  if (perf.toneMapping === 'aces') {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
  } else {
    renderer.toneMapping = THREE.LinearToneMapping;
  }

  renderer.physicallyCorrectLights = perf.physicallyCorrectLights;
  renderer.antialias = perf.antialias;
}
