import * as THREE from 'three';
import { createInteriorRoom } from '../assets/interior-room.js';
import { createEntranceMarker } from '../assets/entrance-marker.js';
import { terrainHeight, isWalkable } from './terrain.js';

/**
 * 建筑内部探索管理器：
 * 每座可进入建筑拥有独立精细内景；内景在进入时按需构建并缓存，
 * 安放在远离主世界的内部区域（y = -420），通过门口交互无缝切换地面与碰撞空间。
 */
export function createInteriorManager(scene, { onRoomCreated = () => {} } = {}) {
  const entries = [];
  const SLOT_X = 1600;
  const SLOT_STEP = 90;
  const SLOT_Y = -420;
  let active = null;

  function makePlaceholder() {
    const g = new THREE.Group();
    g.userData.open = () => true;
    g.userData.setOpenedImmediate = () => {};
    g.userData.collect = () => true;
    g.userData.update = () => {};
    return g;
  }

  function ensureRoom(entry) {
    if (entry.room) return entry.room;
    const room = createInteriorRoom({
      id: entry.id, name: entry.name, accent: entry.accent,
      style: entry.style, seed: entry.seed
    });
    room.group.position.set(entry.origin.x, entry.origin.y, entry.origin.z);
    room.group.visible = false;
    scene.add(room.group);
    entry.room = room;

    entry.chestEntity.object = room.chest;
    entry.shardEntities.forEach((s, i) => { s.object = room.shards[i]; });
    onRoomCreated(entry);
    return room;
  }

  function register({ id, name, building, localDoor, rot = 0, accent = '#FF6FD8', style = 'house', seed = 1, label = 'OPEN' }) {
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    const bx = building.position.x;
    const bz = building.position.z;
    const doorX = bx + localDoor.x * cos + localDoor.z * sin;
    const doorZ = bz - localDoor.x * sin + localDoor.z * cos;

    // 门口可见标识
    const marker = createEntranceMarker({ accent, label, width: localDoor.width || 3.2 });
    marker.position.set(doorX, terrainHeight(doorX, doorZ), doorZ);
    marker.rotation.y = rot;
    scene.add(marker);

    const origin = { x: SLOT_X + entries.length * SLOT_STEP, y: SLOT_Y, z: 0 };
    const W = 20, D = 18;
    const worldBounds = {
      minX: origin.x - W / 2 + 1.1,
      maxX: origin.x + W / 2 - 1.1,
      minZ: origin.z - D / 2 + 1.1,
      maxZ: origin.z + D / 2 - 1.1
    };
    const worldColliders = [
      { minX: origin.x - W / 2, maxX: origin.x - W / 2 + 1.3, minZ: origin.z - 1.6, maxZ: origin.z + 5.2, yMax: origin.y + 6 },
      { minX: origin.x + 3.4, maxX: origin.x + 6.4, minZ: origin.z + 0.9, maxZ: origin.z + 5.9, yMax: origin.y + 6 },
      { minX: origin.x - 0.4, maxX: origin.x + 2.4, minZ: origin.z + 1.0, maxZ: origin.z + 3.8, yMax: origin.y + 6 },
      { minX: origin.x - 3.9, maxX: origin.x + 1.5, minZ: origin.z - 7.4, maxZ: origin.z - 5.2, yMax: origin.y + 6 },
      { minX: origin.x + 6.7, maxX: origin.x + 8.1, minZ: origin.z - 6.1, maxZ: origin.z - 4.7, yMax: origin.y + 6 },
      { minX: origin.x + 5.0, maxX: origin.x + 7.8, minZ: origin.z - 3.8, maxZ: origin.z + 1.9, yMax: origin.y + 6 }
    ];

    const chestEntity = {
      id: `interior-chest-${id}`,
      island: 'interior',
      x: origin.x - 6.6,
      z: origin.z + 5.8,
      tint: 'cream', glow: accent, reward: 14,
      object: makePlaceholder()
    };
    const shardEntities = [0, 1, 2].map((i) => ({
      id: `interior-shard-${id}-${i}`,
      x: origin.x - 5.2 + i * 1.6,
      z: origin.z - 2.4 + (i % 2) * 1.8,
      object: makePlaceholder()
    }));

    const entry = {
      id, name, rot, accent, style, seed,
      door: { x: doorX, z: doorZ },
      outside: { x: doorX + Math.sin(rot) * 3.2, z: doorZ + Math.cos(rot) * 3.2, yaw: rot + Math.PI },
      origin, room: null, worldBounds, worldColliders,
      chestEntity, shardEntities
    };
    entries.push(entry);
    return entry;
  }

  function activeEntryAt(x, z) {
    if (!active) return null;
    const b = active.worldBounds;
    if (x >= b.minX - 1 && x <= b.maxX + 1 && z >= b.minZ - 1 && z <= b.maxZ + 1) return active;
    return null;
  }

  function groundHeight(x, z) {
    if (activeEntryAt(x, z)) return active.origin.y;
    return terrainHeight(x, z);
  }

  function walkable(x, z) {
    if (activeEntryAt(x, z)) return true;
    return !active && isWalkable(x, z);
  }

  function colliders() {
    return active ? active.worldColliders : [];
  }

  function enter(id) {
    const entry = entries.find((e) => e.id === id);
    if (!entry) return null;
    if (active && active.room) active.room.group.visible = false;
    active = entry;
    const room = ensureRoom(entry);
    room.group.visible = true;
    const p = room.group.userData.enterPosition;
    return { x: entry.origin.x + p.x, z: entry.origin.z + p.z, yaw: Math.PI };
  }

  function exit() {
    if (!active) return null;
    if (active.room) active.room.group.visible = false;
    const out = active.outside;
    active = null;
    return { ...out };
  }

  function nearestDoor(x, z) {
    if (active) {
      const p = active.room.group.userData.exitPosition;
      const ex = active.origin.x + p.x;
      const ez = active.origin.z + p.z;
      if (Math.hypot(x - ex, z - ez) < 5.0) {
        return { kind: 'exit', name: active.name, entry: active };
      }
      return null;
    }
    let best = null;
    let bestD = 6.0;
    for (const e of entries) {
      const d = Math.hypot(x - e.door.x, z - e.door.z);
      if (d < bestD) { bestD = d; best = e; }
    }
    return best ? { kind: 'enter', name: best.name, entry: best } : null;
  }

  return {
    register,
    enter,
    exit,
    nearestDoor,
    groundHeight,
    walkable,
    colliders,
    get active() { return active; },
    get entries() { return entries; }
  };
}
