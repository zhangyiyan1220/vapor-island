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
  sunset.shadow.mapSize.set(2048, 2048);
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

  // 阴影相机跟随焦点，保证大世界任何位置都有 4096 高精度阴影
  function follow(x, z) {
    sunset.position.set(x - 92, 104, z + 58);
    sunset.target.position.set(x, 6, z);
    sunset.target.updateMatrixWorld();
    fill.position.set(x + 74, 52, z - 78);
    rim.position.set(x + 20, 34, z + 96);
  }

  return { hemi, ambient, sunset, fill, rim, follow };
}
