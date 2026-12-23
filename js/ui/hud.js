import { ISLANDS, BRIDGES } from '../world/world-config.js';
import { nearestIsland } from '../world/world-config.js';

/**
 * 游戏 HUD：星尘/宝箱/区域计数、任务链、交互提示、实时小地图、传送菜单与提示条。
 * 全部 DOM 由本模块创建，index.html 仅保留挂载根节点。
 */
export function createHUD(root, { onMode, onTeleport, onToggleAudio }) {
  root.innerHTML = `
    <div class="hud-top-left">
      <div class="hud-brand"><span class="hud-brand-dot"></span>奶油云岛 <em>星尘纪元</em></div>
      <div class="hud-stats">
        <div class="hud-stat"><span class="hud-stat-icon">✦</span><span class="hud-stat-label">星尘</span><b id="hud-shards">0</b></div>
        <div class="hud-stat"><span class="hud-stat-icon">◈</span><span class="hud-stat-label">宝箱</span><b id="hud-chests">0/28</b></div>
        <div class="hud-stat"><span class="hud-stat-icon">◎</span><span class="hud-stat-label">区域</span><b id="hud-islands">1/7</b></div>
        <div class="hud-stat"><span class="hud-stat-icon">✧</span><span class="hud-stat-label">门</span><b id="hud-portals">0/7</b></div>
      </div>
      <div class="hud-quest" id="hud-quest">
        <div class="hud-quest-head"><span class="hud-quest-tag">任务</span><span id="hud-quest-title">初见星尘</span></div>
        <div class="hud-quest-desc" id="hud-quest-desc">收集 10 颗星尘水晶</div>
        <div class="hud-quest-bar"><i id="hud-quest-fill"></i></div>
      </div>
    </div>

    <div class="hud-top-right">
      <div class="hud-mode-group">
        <button data-mode="third" type="button">第三人称</button>
        <button data-mode="first" type="button">第一人称</button>
        <button data-mode="orbit" type="button">全景</button>
      </div>
      <div class="hud-mini-group">
        <button id="hud-quality" type="button" title="画质设置">⚙</button>
        <button id="hud-audio" type="button" title="音效开关">♪</button>
        <button id="hud-visible" type="button" title="隐藏界面 (H)">◐</button>
      </div>
    </div>

    <div class="hud-toast-wrap" id="hud-toasts"></div>
    <div id="hud-crosshair" aria-hidden="true"></div>
    <div id="hud-lock-hint" aria-hidden="true">点击画面锁定视角</div>

    <div class="hud-interact" id="hud-interact"><kbd>E</kbd><span></span></div>

    <div class="hud-bottom-left">
      <div class="hud-region" id="hud-region">奶油主城</div>
      <div class="hud-keys">WASD 移动 · Shift 奔跑 · Space 跳跃 · E 交互 · V 视角 · H 界面</div>
    </div>

    <div class="hud-map-box">
      <canvas id="hud-map" width="184" height="184"></canvas>
      <div class="hud-map-label" id="hud-map-label">奶油主城</div>
    </div>

    <div class="hud-modal" id="hud-teleport" aria-hidden="true">
      <div class="hud-modal-card">
        <div class="hud-modal-title">星尘传送门 <span>选择已点亮的目的地</span></div>
        <div class="hud-modal-list" id="hud-teleport-list"></div>
        <button class="hud-modal-close" id="hud-teleport-close" type="button">关闭 (Esc)</button>
      </div>
    </div>
  `;

  const $ = (id) => root.querySelector('#' + id);
  const shardsEl = $('hud-shards');
  const chestsEl = $('hud-chests');
  const islandsEl = $('hud-islands');
  const portalsEl = $('hud-portals');
  const questTitle = $('hud-quest-title');
  const questDesc = $('hud-quest-desc');
  const questFill = $('hud-quest-fill');
  const questBox = $('hud-quest');
  const interactEl = $('hud-interact');
  const regionEl = $('hud-region');
  const mapLabel = $('hud-map-label');
  const mapCanvas = $('hud-map');
  const mapCtx = mapCanvas.getContext('2d');
  const toastWrap = $('hud-toasts');
  const lockHint = $('hud-lock-hint');
  const modal = $('hud-teleport');
  const modalList = $('hud-teleport-list');
  const audioBtn = $('hud-audio');
  const qualityBtn = $('hud-quality');
  const modeBtns = [...root.querySelectorAll('[data-mode]')];

  let currentMode = 'third';
  let hudVisible = true;
  let lastState = null;
  let mapAccum = 0;

  // 画质等级和名称
  const qualityLevels = ['low', 'medium', 'high'];
  const qualityNames = { low: '流畅', medium: '平衡', high: '精美' };
  const qualityIcons = { low: '▣', medium: '▦', high: '▩' };

  function updateQualityButton() {
    if (!window.__quality) return;
    const q = window.__quality.get();
    const isAuto = window.__quality.isAuto();
    qualityBtn.textContent = isAuto ? 'A' : qualityIcons[q];
    qualityBtn.title = isAuto
      ? `画质：自动（当前${qualityNames[q]}）· 点击切换手动`
      : `画质：${qualityNames[q]} · 点击切换`;
  }

  modeBtns.forEach((btn) => btn.addEventListener('click', () => onMode(btn.dataset.mode)));
  audioBtn.addEventListener('click', () => {
    const muted = onToggleAudio();
    audioBtn.textContent = muted ? '♪̸' : '♪';
    audioBtn.classList.toggle('off', muted);
  });
  qualityBtn.addEventListener('click', () => {
    if (!window.__quality) return;
    const current = window.__quality.get();
    const isAuto = window.__quality.isAuto();

    if (isAuto) {
      // 从自动切换到手动，从当前等级开始
      window.__quality.setAuto(false);
      showToast(`已切换为手动 · ${qualityNames[current]}画质`, 'special');
    } else {
      const idx = qualityLevels.indexOf(current);
      const nextIdx = (idx + 1) % qualityLevels.length;
      const next = qualityLevels[nextIdx];
      window.__quality.set(next);
      showToast(`画质 · ${qualityNames[next]}模式`, 'special');
      // 回到最高档后再点切换到自动
      if (nextIdx === qualityLevels.length - 1) {
        setTimeout(() => {
          // 不自动切，用户可长按或双击切换自动
        }, 0);
      }
    }
    updateQualityButton();
  });
  root.querySelector('#hud-visible').addEventListener('click', () => toggleVisible());
  root.querySelector('#hud-teleport-close').addEventListener('click', () => closeTeleport());

  function toggleVisible() {
    hudVisible = !hudVisible;
    root.classList.toggle('hud-hidden', !hudVisible);
  }

  function showToast(text, kind = 'normal') {
    const el = document.createElement('div');
    el.className = `hud-toast ${kind}`;
    el.textContent = text;
    toastWrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 420);
    }, 2800);
    while (toastWrap.children.length > 4) toastWrap.firstChild.remove();
  }

  function setMode(mode) {
    currentMode = mode;
    modeBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.mode === mode));
    root.classList.toggle('first-mode', mode === 'first');
    root.classList.toggle('orbit-ui', mode === 'orbit');
    if (mode !== 'first') lockHint.classList.remove('visible');
    updateQualityButton();
  }

  function setLockHint(visible) {
    lockHint.classList.toggle('visible', visible && currentMode === 'first');
  }

  function openTeleport(portals, currentIsland) {
    modalList.innerHTML = '';
    for (const isl of ISLANDS) {
      const available = portals.has(isl.id) || isl.id === currentIsland;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hud-teleport-item' + (available ? '' : ' locked') + (isl.id === currentIsland ? ' current' : '');
      btn.innerHTML = `<span class="dot" style="background:${isl.accent}"></span><span class="name">${isl.name}</span><span class="sub">${available ? (isl.id === currentIsland ? '当前' : '已点亮') : '未点亮'}</span>`;
      if (available) {
        btn.addEventListener('click', () => {
          closeTeleport();
          onTeleport(isl.id);
        });
      }
      modalList.appendChild(btn);
    }
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    if (document.pointerLockElement) document.exitPointerLock();
  }

  function closeTeleport() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function drawMap(state, pos, yaw) {
    const W = mapCanvas.width;
    const H = mapCanvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const scale = 0.235;
    mapCtx.clearRect(0, 0, W, H);

    // 云桥
    mapCtx.strokeStyle = 'rgba(255, 245, 240, 0.62)';
    mapCtx.lineWidth = 3;
    for (const b of BRIDGES) {
      mapCtx.beginPath();
      mapCtx.moveTo(cx + b.start.x * scale, cy + b.start.z * scale);
      mapCtx.quadraticCurveTo(cx + b.control.x * scale, cy + b.control.z * scale, cx + b.end.x * scale, cy + b.end.z * scale);
      mapCtx.stroke();
    }

    // 岛屿
    for (const isl of ISLANDS) {
      const x = cx + isl.x * scale;
      const y = cy + isl.z * scale;
      const r = isl.radius * scale;
      const known = state.discoveredSet.has(isl.id);
      mapCtx.beginPath();
      mapCtx.ellipse(x, y, r, r * 0.94, 0, 0, Math.PI * 2);
      mapCtx.fillStyle = known ? 'rgba(255, 245, 240, 0.34)' : 'rgba(255, 245, 240, 0.12)';
      mapCtx.fill();
      mapCtx.strokeStyle = known ? isl.accent : 'rgba(255,255,255,0.25)';
      mapCtx.lineWidth = known ? 1.6 : 1;
      mapCtx.stroke();

      // 传送门标记
      if (state.portalSet.has(isl.id)) {
        mapCtx.beginPath();
        mapCtx.arc(cx + isl.portal.x * scale, cy + isl.portal.z * scale, 3.4, 0, Math.PI * 2);
        mapCtx.fillStyle = isl.accent;
        mapCtx.fill();
      }
      if (known) {
        mapCtx.font = '9px system-ui, sans-serif';
        mapCtx.textAlign = 'center';
        mapCtx.fillStyle = 'rgba(75, 66, 69, 0.85)';
        mapCtx.fillText(isl.name.slice(0, 2), x, y + 3);
      }
    }

    // 玩家箭头
    const px = cx + pos.x * scale;
    const py = cy + pos.z * scale;
    mapCtx.save();
    mapCtx.translate(px, py);
    mapCtx.rotate(-yaw);
    mapCtx.beginPath();
    mapCtx.moveTo(0, -7);
    mapCtx.lineTo(5, 5);
    mapCtx.lineTo(0, 2.5);
    mapCtx.lineTo(-5, 5);
    mapCtx.closePath();
    mapCtx.fillStyle = '#FF6FD8';
    mapCtx.strokeStyle = '#FFF5F0';
    mapCtx.lineWidth = 1.5;
    mapCtx.fill();
    mapCtx.stroke();
    mapCtx.restore();
  }

  function update(dt, state, pos, yaw, regionOverride = null) {
    lastState = state;
    shardsEl.textContent = String(state.shards);
    chestsEl.textContent = `${state.chests}/${state.chestTotal}`;
    islandsEl.textContent = `${state.discovered}/${state.islandTotal}`;
    portalsEl.textContent = `${state.portals}/${state.portalTotal}`;

    if (state.quest) {
      questBox.classList.remove('done');
      questTitle.textContent = state.quest.title;
      questDesc.textContent = state.quest.desc;
      questFill.style.width = `${Math.min(100, (state.quest.progress / state.quest.target) * 100)}%`;
    } else {
      questBox.classList.add('done');
      questTitle.textContent = '星尘纪元 · 已完成';
      questDesc.textContent = '全部探索任务达成，云海任你漫游';
      questFill.style.width = '100%';
    }

    if (state.prompt) {
      interactEl.classList.add('visible');
      interactEl.querySelector('span').textContent = state.prompt.text;
    } else {
      interactEl.classList.remove('visible');
    }

    const region = regionOverride || nearestIsland(pos.x, pos.z).name;
    regionEl.textContent = region;
    mapLabel.textContent = region;

    mapAccum += dt;
    if (mapAccum > 0.05) {
      mapAccum = 0;
      drawMap(state, pos, yaw);
    }
  }

  return {
    update,
    setMode,
    setLockHint,
    showToast,
    openTeleport,
    closeTeleport,
    toggleVisible,
    get teleportOpen() { return modal.classList.contains('open'); },
    get visible() { return hudVisible; },
    get state() { return lastState; }
  };
}
