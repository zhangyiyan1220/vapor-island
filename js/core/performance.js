// 性能质量配置系统 - 支持低/中/高三档画质，以及自动检测降级
const QUALITY_PRESETS = {
  low: {
    name: '流畅优先',
    pixelRatio: 1,
    antialias: false,
    shadowMap: 'basic',
    shadowMapSize: 1024,
    shadowEnabled: true,
    physicallyCorrectLights: false,
    toneMapping: 'linear',
    bloomEnabled: true,
    bloomResolution: 0.25,
    bloomStrength: 0.3,
    fogDensity: 0.0006,
    cloudCount: 24,
    fireflyCount: 0.4,
    veggieCullDistance: 100,
    islandCullDistance: 120,
    glassPhysical: false,
    softShadows: false
  },
  medium: {
    name: '平衡画质',
    pixelRatio: Math.min(window.devicePixelRatio || 1, 1.25),
    antialias: true,
    shadowMap: 'pcf',
    shadowMapSize: 1536,
    shadowEnabled: true,
    physicallyCorrectLights: false,
    toneMapping: 'aces',
    bloomEnabled: true,
    bloomResolution: 0.4,
    bloomStrength: 0.38,
    fogDensity: 0.00072,
    cloudCount: 36,
    fireflyCount: 0.7,
    veggieCullDistance: 140,
    islandCullDistance: 165,
    glassPhysical: false,
    softShadows: true
  },
  high: {
    name: '精美画质',
    pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5),
    antialias: true,
    shadowMap: 'pcfsoft',
    shadowMapSize: 2048,
    shadowEnabled: true,
    physicallyCorrectLights: true,
    toneMapping: 'aces',
    bloomEnabled: true,
    bloomResolution: 0.5,
    bloomStrength: 0.42,
    fogDensity: 0.00072,
    cloudCount: 48,
    fireflyCount: 1.0,
    veggieCullDistance: 180,
    islandCullDistance: 200,
    glassPhysical: true,
    softShadows: true
  }
};

let currentQuality = 'medium';
let settings = { ...QUALITY_PRESETS.medium };
let autoMode = true;
let fpsHistory = [];
let frameCount = 0;
let lastFpsCheck = 0;
let downgradeCount = 0;
let upgradeCount = 0;

function detectInitialQuality() {
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const memory = (navigator.deviceMemory || 4);
  const cores = (navigator.hardwareConcurrency || 4);
  const pixelRatio = window.devicePixelRatio || 1;

  if (isMobile || memory <= 2 || cores <= 2) {
    return 'low';
  }
  if (memory >= 8 && cores >= 8 && pixelRatio <= 1.5) {
    return 'high';
  }
  return 'medium';
}

export function initPerformance() {
  const saved = localStorage.getItem('vapor-quality');
  if (saved && QUALITY_PRESETS[saved]) {
    currentQuality = saved;
    autoMode = false;
  } else {
    currentQuality = detectInitialQuality();
    autoMode = true;
  }
  settings = { ...QUALITY_PRESETS[currentQuality] };
  return currentQuality;
}

export function getQuality() {
  return currentQuality;
}

export function getSettings() {
  return settings;
}

export function isAutoMode() {
  return autoMode;
}

export function setQuality(level) {
  if (!QUALITY_PRESETS[level]) return false;
  currentQuality = level;
  settings = { ...QUALITY_PRESETS[level] };
  autoMode = false;
  localStorage.setItem('vapor-quality', level);
  return true;
}

export function setAutoMode(enabled) {
  autoMode = enabled;
  if (enabled) {
    const detected = detectInitialQuality();
    currentQuality = detected;
    settings = { ...QUALITY_PRESETS[detected] };
    localStorage.removeItem('vapor-quality');
  }
}

// FPS 自适应降级
const FPS_CHECK_INTERVAL = 5; // 每 5 秒检查一次
const FPS_LOW_THRESHOLD = 25; // 低于此值考虑降级
const FPS_HIGH_THRESHOLD = 55; // 高于此值考虑升级
const MAX_DOWNGRADE_STEPS = 2;
const MAX_UPGRADE_STEPS = 2;

export function updateFpsTracking(dt) {
  frameCount++;
  const now = performance.now() / 1000;

  if (now - lastFpsCheck >= FPS_CHECK_INTERVAL) {
    const fps = frameCount / (now - lastFpsCheck);
    fpsHistory.push(fps);
    if (fpsHistory.length > 6) fpsHistory.shift();
    frameCount = 0;
    lastFpsCheck = now;

    if (autoMode && fpsHistory.length >= 3) {
      const avgFps = fpsHistory.reduce((a, b) => a + b, 0) / fpsHistory.length;

      if (avgFps < FPS_LOW_THRESHOLD && downgradeCount < MAX_DOWNGRADE_STEPS) {
        const levels = ['high', 'medium', 'low'];
        const currentIndex = levels.indexOf(currentQuality);
        if (currentIndex < levels.length - 1) {
          currentQuality = levels[currentIndex + 1];
          settings = { ...QUALITY_PRESETS[currentQuality] };
          downgradeCount++;
          upgradeCount = 0;
          fpsHistory = [];
          return { changed: true, newQuality: currentQuality, reason: 'downgrade', fps: avgFps };
        }
      } else if (avgFps > FPS_HIGH_THRESHOLD && upgradeCount < MAX_UPGRADE_STEPS) {
        const levels = ['high', 'medium', 'low'];
        const currentIndex = levels.indexOf(currentQuality);
        if (currentIndex > 0 && downgradeCount > 0) {
          currentQuality = levels[currentIndex - 1];
          settings = { ...QUALITY_PRESETS[currentQuality] };
          upgradeCount++;
          downgradeCount--;
          fpsHistory = [];
          return { changed: true, newQuality: currentQuality, reason: 'upgrade', fps: avgFps };
        }
      }
    }
  }
  return { changed: false };
}

export function getAverageFps() {
  if (fpsHistory.length === 0) return 60;
  return fpsHistory.reduce((a, b) => a + b, 0) / fpsHistory.length;
}

// WebGL Context 丢失恢复
let contextLost = false;
let contextRecoveryCallbacks = [];

export function onContextLost(callback) {
  contextRecoveryCallbacks.push(callback);
}

export function triggerContextRecovery() {
  if (!contextLost) return;
  contextLost = false;
  for (const cb of contextRecoveryCallbacks) {
    try { cb(); } catch (e) { console.warn('Context recovery callback failed:', e); }
  }
}

export function setContextLost(lost) {
  contextLost = lost;
}

export function isContextLost() {
  return contextLost;
}

export const QUALITY_LEVELS = ['low', 'medium', 'high'];
export { QUALITY_PRESETS };
