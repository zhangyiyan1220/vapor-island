import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { getSettings } from './performance.js';

export function createPostFX(renderer, scene, camera) {
  const perf = getSettings();

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  let bloom = null;
  if (perf.bloomEnabled) {
    bloom = new UnrealBloomPass(
      new THREE.Vector2(
        Math.round(window.innerWidth * perf.bloomResolution),
        Math.round(window.innerHeight * perf.bloomResolution)
      ),
      perf.bloomStrength,
      0.4,
      0.84
    );
    composer.addPass(bloom);
  }

  composer.addPass(new OutputPass());

  function resize(width, height) {
    composer.setSize(width, height);
    if (bloom) {
      const perf = getSettings();
      bloom.setSize(
        Math.round(width * perf.bloomResolution),
        Math.round(height * perf.bloomResolution)
      );
    }
  }

  function updateQuality() {
    // 重新创建 bloom pass（用于动态质量切换）
    const perf = getSettings();

    // 移除旧的 bloom 和 output pass
    const passes = composer.passes;
    for (let i = passes.length - 1; i >= 0; i--) {
      if (passes[i] instanceof UnrealBloomPass || passes[i] instanceof OutputPass) {
        composer.removePass(passes[i]);
      }
    }

    bloom = null;
    if (perf.bloomEnabled) {
      bloom = new UnrealBloomPass(
        new THREE.Vector2(
          Math.round(window.innerWidth * perf.bloomResolution),
          Math.round(window.innerHeight * perf.bloomResolution)
        ),
        perf.bloomStrength,
        0.4,
        0.84
      );
      composer.addPass(bloom);
    }
    composer.addPass(new OutputPass());
  }

  return { composer, bloom, resize, updateQuality };
}
