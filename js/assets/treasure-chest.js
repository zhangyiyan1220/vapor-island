import * as THREE from 'three';
import { M, neonMaterial } from '../core/materials.js';
import { mesh, roundedBox, sphere, cyl, torus } from '../core/geometry.js';

/**
 * 精致宝箱：奶油木箱 + 黄铜包边 + 霓虹宝石锁扣 + 可开合盖子与奖励光效。
 * 每个部件独立网格，不合并。
 */
export function createTreasureChest({ tint = 'pink', glow = '#FFE9A8' } = {}) {
  const group = new THREE.Group();
  group.name = 'treasure-chest';
  const w = 2.6;
  const h = 1.22;
  const d = 1.9;
  const accent = tint === 'mint' ? M.tileMint : tint === 'cream' ? M.tileCream : M.tilePink;
  const glowMat = neonMaterial(glow, 1.5);

  // 箱体
  const base = mesh(roundedBox(w, h, d, 0.16, 4), M.wood, { y: h / 2 + 0.12 });
  group.add(base);

  const panel = mesh(roundedBox(w - 0.3, h - 0.28, 0.08, 0.06, 3), accent, {
    y: h / 2 + 0.12, z: -d / 2 - 0.02
  });
  group.add(panel);

  // 黄铜横箍与护角
  for (const x of [-w * 0.36, w * 0.36]) {
    const band = mesh(roundedBox(0.16, h + 0.06, d + 0.08, 0.04, 2), M.brass, { x, y: h / 2 + 0.12 });
    group.add(band);
    for (const z of [-d / 2 - 0.04, d / 2 + 0.04]) {
      for (const y of [0.24, h + 0.02]) {
        const rivet = mesh(sphere(0.065, 10, 8), M.chrome, { x, y, z, cast: false });
        group.add(rivet);
      }
    }
  }
  const footRail = mesh(roundedBox(w + 0.1, 0.16, d + 0.1, 0.06, 3), M.darkMetal, { y: 0.1 });
  group.add(footRail);

  // 盖子铰链组
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, h + 0.12, d / 2);
  group.add(lidPivot);

  const lid = mesh(roundedBox(w + 0.08, 0.56, d + 0.08, 0.24, 5), M.wood, {
    y: 0.28, z: -d / 2
  });
  lidPivot.add(lid);

  const lidPanel = mesh(roundedBox(w - 0.28, 0.12, d - 0.28, 0.06, 3), accent, {
    y: 0.58, z: -d / 2
  });
  lidPivot.add(lidPanel);

  for (const x of [-w * 0.36, w * 0.36]) {
    const strap = mesh(roundedBox(0.16, 0.62, d + 0.14, 0.05, 2), M.brass, {
      x, y: 0.28, z: -d / 2
    });
    lidPivot.add(strap);
  }

  const hinge = mesh(cyl(0.09, 0.09, w * 0.7, 12), M.brass, { y: 0.02, z: -0.02, rz: Math.PI / 2 });
  lidPivot.add(hinge);

  // 正面锁扣与发光宝石
  const lockPlate = mesh(roundedBox(0.46, 0.56, 0.12, 0.08, 3), M.brass, {
    y: h + 0.04, z: -d / 2 - 0.08
  });
  group.add(lockPlate);
  const gem = mesh(sphere(0.15, 14, 10), glowMat, {
    y: h + 0.04, z: -d / 2 - 0.16, cast: false
  });
  gem.scale.set(1, 1.2, 0.55);
  group.add(gem);

  // 内部星尘光
  const innerGlow = mesh(sphere(0.55, 16, 12), M.emissiveWarm, {
    y: h + 0.2, z: 0, cast: false
  });
  innerGlow.scale.set(1.4, 0.45, 1.0);
  innerGlow.visible = false;
  group.add(innerGlow);

  // 未开启时的悬浮指示环
  const halo = mesh(torus(1.35, 0.045, 8, 40), glowMat, {
    y: 0.08, cast: false
  });
  halo.rotation.x = Math.PI / 2;
  group.add(halo);

  let open = false;
  let openT = 0;
  let phase = Math.random() * Math.PI * 2;

  function openChest() {
    if (open) return false;
    open = true;
    innerGlow.visible = true;
    return true;
  }

  function setOpenedImmediate() {
    open = true;
    openT = 1;
    lidPivot.rotation.x = -1.65;
    innerGlow.visible = true;
    halo.visible = false;
  }

  group.userData.open = openChest;
  group.userData.setOpenedImmediate = setOpenedImmediate;
  Object.defineProperty(group.userData, 'isOpen', { get: () => open });
  group.userData.update = function update(dt, elapsed) {
    phase = elapsed;
    if (open && openT < 1) {
      openT = Math.min(1, openT + dt * 2.1);
      const e = 1 - Math.pow(1 - openT, 3);
      lidPivot.rotation.x = -e * 1.65;
      if (openT >= 1) halo.visible = false;
    }
    if (!open) {
      halo.scale.setScalar(1 + Math.sin(elapsed * 2.4 + phase) * 0.06);
      gem.scale.setScalar(1 + Math.sin(elapsed * 3.2 + phase) * 0.08);
    } else {
      innerGlow.scale.y = 0.45 + Math.sin(elapsed * 3) * 0.08;
    }
  };

  return group;
}
