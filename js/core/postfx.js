import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function createPostFX(renderer, scene, camera) {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloom = new UnrealBloomPass(
    new THREE.Vector2(Math.round(window.innerWidth * 0.5), Math.round(window.innerHeight * 0.5)),
    0.42,
    0.4,
    0.84
  );
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function resize(width, height) {
    composer.setSize(width, height);
    bloom.setSize(Math.round(width * 0.5), Math.round(height * 0.5));
  }

  return { composer, bloom, resize };
}
