import * as THREE from 'three';

export function createLights(scene) {
  const hemi = new THREE.HemisphereLight('#a9c6ff', '#f0c9a8', 0.78);
  hemi.position.set(0, 120, 0);
  scene.add(hemi);

  const ambient = new THREE.AmbientLight('#ffd9d0', 0.14);
  scene.add(ambient);

  const sunset = new THREE.DirectionalLight('#ffc9a0', 1.72);
  sunset.position.set(-92, 104, 58);
  sunset.castShadow = true;
  sunset.shadow.mapSize.set(4096, 4096);
  sunset.shadow.camera.left = -125;
  sunset.shadow.camera.right = 125;
  sunset.shadow.camera.top = 125;
  sunset.shadow.camera.bottom = -125;
  sunset.shadow.camera.near = 1;
  sunset.shadow.camera.far = 420;
  sunset.shadow.bias = -0.0004;
  sunset.shadow.normalBias = 0.022;
  sunset.shadow.radius = 2.2;
  scene.add(sunset);
  scene.add(sunset.target);
  sunset.target.position.set(0, 6, 0);

  const fill = new THREE.DirectionalLight('#8fb8ff', 0.3);
  fill.position.set(74, 52, -78);
  scene.add(fill);

  const rim = new THREE.DirectionalLight('#ff9ed2', 0.18);
  rim.position.set(20, 34, 96);
  scene.add(rim);

  return { hemi, ambient, sunset, fill, rim };
}
