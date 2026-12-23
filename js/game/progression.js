import { ISLANDS } from '../world/world-config.js';

/**
 * 大世界探索进度系统：宝箱、星尘、区域发现、传送门、任务链、localStorage 存档与 Web Audio 音效。
 * 所有玩法数据由外部注入的实体数组驱动，渲染与逻辑解耦。
 */

const SAVE_KEY = 'cream-island-stardust-v3';

export const QUESTS = [
  {
    id: 'first-stardust',
    title: '初见星尘',
    desc: '收集 10 颗星尘水晶',
    progress: (s) => Math.min(s.shardsCollected, 10),
    target: 10
  },
  {
    id: 'treasure-hunt',
    title: '寻宝启程',
    desc: '开启 3 个奶油宝箱',
    progress: (s) => Math.min(s.chests.size, 3),
    target: 3
  },
  {
    id: 'cloud-wanderer',
    title: '云海漫游',
    desc: '发现 4 座浮空岛',
    progress: (s) => Math.min(s.discovered.size, 4),
    target: 4
  },
  {
    id: 'stardust-era',
    title: '星尘纪元',
    desc: '开启 12 个宝箱并点亮全部 7 座传送门',
    progress: (s) => Math.min(s.chests.size, 12) + Math.min(s.portals.size, 7),
    target: 19
  }
];

/** 轻量 Web Audio 合成器：五声音阶风铃，无外部音频资源 */
function createAudio() {
  let ctx = null;
  let muted = false;
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, delay = 0, dur = 0.28, gain = 0.06, type = 'sine') {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const amp = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp);
    amp.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    unlock() { ensure(); },
    get muted() { return muted; },
    set muted(v) { muted = !!v; },
    shard(n = 0) {
      tone(SCALE[n % SCALE.length], 0, 0.24, 0.045);
      tone(SCALE[(n + 2) % SCALE.length] * 2, 0.05, 0.18, 0.02);
    },
    chest() {
      [0, 2, 4, 5].forEach((i, k) => tone(SCALE[i], k * 0.07, 0.42, 0.055, 'triangle'));
      tone(1046.5, 0.28, 0.55, 0.035);
    },
    portal() {
      tone(392, 0, 0.5, 0.05, 'sine');
      tone(587.33, 0.08, 0.55, 0.04, 'sine');
      tone(783.99, 0.16, 0.65, 0.035, 'sine');
    },
    discover() {
      [0, 2, 4, 6].forEach((i, k) => tone(SCALE[i], k * 0.09, 0.4, 0.04));
    },
    quest() {
      [0, 2, 4, 5, 6].forEach((i, k) => tone(SCALE[i] * 1.5, k * 0.085, 0.5, 0.045, 'triangle'));
    },
    jump() { tone(330, 0, 0.12, 0.022, 'sine'); },
    teleport() {
      tone(261.63, 0, 0.35, 0.04, 'triangle');
      tone(523.25, 0.12, 0.45, 0.04, 'sine');
      tone(1046.5, 0.24, 0.5, 0.03, 'sine');
    }
  };
}

export function createProgression({ chests, shards, portals, interactHooks = [], onEvent = () => {} }) {
  const audio = createAudio();
  const state = {
    shardsCollected: 0,
    collectedShards: new Set(),
    chests: new Set(),
    discovered: new Set(['central']),
    portals: new Set(),
    completedQuests: new Set()
  };

  let lastSave = 0;
  let activeQuestIndex = 0;
  let prompt = null;

  function applySavedToEntities(items) {
    for (const item of items) {
      if (state.chests.has(item.id) && item.object.userData.setOpenedImmediate) {
        item.object.userData.setOpenedImmediate();
      }
      if (state.collectedShards.has(item.id)) {
        item.object.visible = false;
        if (item.object.userData.collect) item.object.userData.collect();
      }
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      state.shardsCollected = Number(data.shardsCollected) || 0;
      state.collectedShards = new Set(data.collectedShards || []);
      state.chests = new Set(data.chests || []);
      state.discovered = new Set(['central', ...(data.discovered || [])]);
      state.portals = new Set(data.portals || []);
      state.completedQuests = new Set(data.completedQuests || []);
      activeQuestIndex = Number(data.activeQuestIndex) || 0;

      applySavedToEntities(chests);
      applySavedToEntities(shards);
      for (const item of portals) {
        if (state.portals.has(item.island)) item.object.userData.setLit(true);
      }
    } catch { /* 存档损坏时静默重置 */ }
  }

  function save(force = false) {
    const now = performance.now();
    if (!force && now - lastSave < 1200) return;
    lastSave = now;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        shardsCollected: state.shardsCollected,
        collectedShards: [...state.collectedShards],
        chests: [...state.chests],
        discovered: [...state.discovered],
        portals: [...state.portals],
        completedQuests: [...state.completedQuests],
        activeQuestIndex
      }));
    } catch { /* 隐私模式下忽略 */ }
  }

  function checkQuests() {
    while (activeQuestIndex < QUESTS.length) {
      const q = QUESTS[activeQuestIndex];
      if (q.progress(state) < q.target) break;
      state.completedQuests.add(q.id);
      activeQuestIndex++;
      audio.quest();
      onEvent('quest', { quest: q });
      save(true);
    }
  }

  function discoverIsland(isl) {
    if (state.discovered.has(isl.id)) return;
    state.discovered.add(isl.id);
    audio.discover();
    onEvent('discover', { island: isl });
    checkQuests();
    save(true);
  }

  function nearestInteractable(x, z) {
    for (const hook of interactHooks) {
      const hit = hook(x, z);
      if (hit) return { kind: 'hook', ...hit };
    }
    let best = null;
    let bestD = Infinity;
    // 宝箱
    for (const item of chests) {
      if (state.chests.has(item.id)) continue;
      const d = Math.hypot(x - item.x, z - item.z);
      if (d < 6.2 && d < bestD) { bestD = d; best = { kind: 'chest', item, d }; }
    }
    // 传送门
    for (const item of portals) {
      const d = Math.hypot(x - item.x, z - item.z);
      if (d < 7.5 && d < bestD) { bestD = d; best = { kind: 'portal', item, d }; }
    }
    // 星尘水晶（提示用，自动拾取）
    for (const item of shards) {
      if (state.collectedShards.has(item.id)) continue;
      const d = Math.hypot(x - item.x, z - item.z);
      if (d < 8 && d < bestD) { bestD = d; best = { kind: 'shard', item, d }; }
    }
    return best;
  }

  function interact() {
    audio.unlock();
    const target = nearestInteractable(playerX, playerZ);
    if (!target) return null;

    if (target.kind === 'hook') {
      target.action();
      return { kind: 'hook' };
    }

    if (target.kind === 'chest') {
      const item = target.item;
      if (!item.object.userData.open()) return null;
      state.chests.add(item.id);
      state.shardsCollected += item.reward || 8;
      audio.chest();
      onEvent('chest', { chest: item, reward: item.reward || 8 });
      checkQuests();
      save(true);
      return { kind: 'chest', reward: item.reward || 8 };
    }

    const portal = target.item;
    const newlyLit = !state.portals.has(portal.island);
    if (newlyLit) {
      state.portals.add(portal.island);
      portal.object.userData.setLit(true);
      audio.portal();
      onEvent('portal', { portal });
      checkQuests();
      save(true);
    }
    onEvent('teleportMenu', { portal, newlyLit });
    return { kind: 'portal', newlyLit };
  }

  let playerX = 0;
  let playerZ = 0;

  function update(dt, pos) {
    playerX = pos.x;
    playerZ = pos.z;

    // 星尘自动拾取
    for (const item of shards) {
      if (state.collectedShards.has(item.id)) continue;
      const dx = pos.x - item.x;
      const dz = pos.z - item.z;
      if (dx * dx + dz * dz > 11.5) continue;
      if (!item.object.userData.collect()) continue;
      state.collectedShards.add(item.id);
      state.shardsCollected++;
      audio.shard(state.shardsCollected);
      onEvent('shard', { shard: item, total: state.shardsCollected });
      checkQuests();
      save();
    }

    // 区域发现
    for (const isl of ISLANDS) {
      if (state.discovered.has(isl.id)) continue;
      const d = Math.hypot(pos.x - isl.x, (pos.z - isl.z) / 0.94);
      if (d < isl.radius * 0.96) discoverIsland(isl);
    }

    // 交互提示
    const near = nearestInteractable(pos.x, pos.z);
    if (near) {
      prompt = near.kind === 'hook'
        ? { key: 'E', text: near.text }
        : near.kind === 'chest'
          ? { key: 'E', text: '开启宝箱 ◈' }
          : near.kind === 'shard'
            ? { key: '', text: '✦ 星尘水晶' }
            : { key: 'E', text: state.portals.has(near.item.island) ? `传送 · ${near.item.name}` : `点亮传送门 · ${near.item.name}` };
    } else {
      prompt = null;
    }
  }

  function snapshot() {
    const current = activeQuestIndex < QUESTS.length ? QUESTS[activeQuestIndex] : null;
    return {
      shards: state.shardsCollected,
      shardCount: state.collectedShards.size,
      chests: state.chests.size,
      chestTotal: chests.length,
      discovered: state.discovered.size,
      islandTotal: ISLANDS.length,
      portals: state.portals.size,
      portalTotal: portals.length,
      quest: current ? {
        title: current.title,
        desc: current.desc,
        progress: current.progress(state),
        target: current.target
      } : null,
      completedQuests: state.completedQuests.size,
      questTotal: QUESTS.length,
      discoveredSet: state.discovered,
      portalSet: state.portals,
      chestSet: state.chests,
      prompt
    };
  }

  load();
  checkQuests();

  return {
    update,
    interact,
    snapshot,
    audio,
    save,
    applySavedToEntities,
    discoverIsland,
    get nearest() { return nearestInteractable(playerX, playerZ); }
  };
}
