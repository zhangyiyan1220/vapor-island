import * as THREE from 'three';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function textureFromCanvas(size, draw, repeatX = 1, repeatY = 1, srgb = true) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function tileTexture({ base = '#E8BDC5', grout = '#C99AA8', cols = 6, rows = 6, seed = 1, size = 512 } = {}) {
  return textureFromCanvas(size, (ctx, s) => {
    const rand = mulberry32(seed);
    ctx.fillStyle = grout;
    ctx.fillRect(0, 0, s, s);
    const cw = s / cols;
    const ch = s / rows;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const shift = (rand() - 0.5) * 12;
        ctx.fillStyle = base;
        ctx.globalAlpha = 0.82 + rand() * 0.18;
        roundRect(ctx, x * cw + 2.5, y * ch + 2.5, cw - 5, ch - 5, 4);
        ctx.fill();
        ctx.globalAlpha = 0.08;
        ctx.fillStyle = shift > 0 ? '#ffffff' : '#4B4245';
        ctx.fillRect(x * cw + 3, y * ch + 3, cw - 6, ch - 6);
      }
    }
    ctx.globalAlpha = 0.045;
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = rand() > 0.5 ? '#ffffff' : '#4B4245';
      ctx.fillRect(rand() * s, rand() * s, 1.6, 1.6);
    }
    ctx.globalAlpha = 1;
  });
}

export function facadeTextures({ cols = 12, rows = 20, seed = 1, base = '#4B5A72', size = 512 } = {}) {
  const rand = mulberry32(seed);
  const windows = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      windows.push({
        x, y,
        on: rand() > 0.28,
        warm: rand() > 0.42,
        bright: 0.55 + rand() * 0.45
      });
    }
  }

  const map = textureFromCanvas(size, (ctx, s) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);
    ctx.globalAlpha = 0.12;
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = rand() > 0.5 ? '#ffffff' : '#000000';
      ctx.fillRect(rand() * s, rand() * s, 2, 2);
    }
    ctx.globalAlpha = 1;
    const cw = s / cols;
    const ch = s / rows;
    for (const w of windows) {
      ctx.fillStyle = w.on ? (w.warm ? '#FFE2AE' : '#BFE8FF') : '#243043';
      ctx.globalAlpha = w.on ? 0.94 : 0.75;
      ctx.fillRect(w.x * cw + cw * 0.16, w.y * ch + ch * 0.18, cw * 0.68, ch * 0.58);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#2E3446';
    ctx.lineWidth = 2;
    for (let x = 0; x <= cols; x++) {
      ctx.beginPath(); ctx.moveTo(x * cw, 0); ctx.lineTo(x * cw, s); ctx.stroke();
    }
    for (let y = 0; y <= rows; y++) {
      ctx.beginPath(); ctx.moveTo(0, y * ch); ctx.lineTo(s, y * ch); ctx.stroke();
    }
  });

  const emissive = textureFromCanvas(size, (ctx, s) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, s, s);
    const cw = s / cols;
    const ch = s / rows;
    for (const w of windows) {
      if (!w.on) continue;
      ctx.fillStyle = w.warm ? '#FFD98A' : '#9FE3FF';
      ctx.globalAlpha = w.bright;
      ctx.fillRect(w.x * cw + cw * 0.16, w.y * ch + ch * 0.18, cw * 0.68, ch * 0.58);
    }
    ctx.globalAlpha = 1;
  });

  return { map, emissive };
}

export function asphaltTexture(seed = 4) {
  return textureFromCanvas(512, (ctx, s) => {
    const rand = mulberry32(seed);
    ctx.fillStyle = '#9E9DA8';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 9000; i++) {
      ctx.globalAlpha = 0.04 + rand() * 0.08;
      ctx.fillStyle = rand() > 0.5 ? '#ffffff' : '#4B4245';
      ctx.fillRect(rand() * s, rand() * s, 2 + rand() * 2, 2 + rand() * 2);
    }
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = '#6E6E78';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath(); ctx.moveTo(0, i * s / 4); ctx.lineTo(s, i * s / 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i * s / 4, 0); ctx.lineTo(i * s / 4, s); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, 1, 1);
}

export function woodTexture(seed = 7) {
  return textureFromCanvas(512, (ctx, s) => {
    const rand = mulberry32(seed);
    ctx.fillStyle = '#C79A76';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) {
      const y = rand() * s;
      ctx.strokeStyle = rand() > 0.5 ? '#8E6547' : '#E4BE9B';
      ctx.globalAlpha = 0.16 + rand() * 0.2;
      ctx.lineWidth = 1 + rand() * 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(s * 0.3, y + (rand() - 0.5) * 16, s * 0.7, y + (rand() - 0.5) * 16, s, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
}

export function grassTexture(seed = 11) {
  return textureFromCanvas(512, (ctx, s) => {
    const rand = mulberry32(seed);
    ctx.fillStyle = '#D2E9DC';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 5200; i++) {
      ctx.globalAlpha = 0.1 + rand() * 0.22;
      ctx.fillStyle = rand() > 0.5 ? '#8FB9A4' : '#DCEDE2';
      const x = rand() * s;
      const y = rand() * s;
      ctx.fillRect(x, y, 1 + rand() * 2.4, 3 + rand() * 7);
    }
    ctx.globalAlpha = 1;
  }, 12, 12);
}

export function neonTextTexture(text, color = '#FF6FD8', { width = 1024, height = 256, font = 116 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${font}px "Arial Rounded MT Bold", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`;
  ctx.shadowColor = color;
  ctx.shadowBlur = 46;
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.strokeText(text, width / 2, height / 2);
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(text, width / 2, height / 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function screenTexture(kind = 'synthwave', seed = 3) {
  return textureFromCanvas(512, (ctx, s) => {
    const rand = mulberry32(seed);
    if (kind === 'synthwave') {
      const sky = ctx.createLinearGradient(0, 0, 0, s);
      sky.addColorStop(0, '#2B1B58');
      sky.addColorStop(0.42, '#A03E8F');
      sky.addColorStop(0.66, '#FF8B9C');
      sky.addColorStop(1, '#1B1440');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#FFE6A6';
      ctx.beginPath();
      ctx.arc(s / 2, s * 0.43, s * 0.21, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#B0408D';
      for (let i = 0; i < 8; i++) {
        const y = s * 0.43 + i * 7;
        ctx.fillRect(s * 0.28, y, s * 0.44, 2 + i * 0.6);
      }
      ctx.strokeStyle = '#6FE3FF';
      ctx.lineWidth = 1.6;
      for (let i = -10; i <= 10; i++) {
        ctx.beginPath();
        ctx.moveTo(s / 2 + i * 12, s * 0.62);
        ctx.lineTo(s / 2 + i * 90, s);
        ctx.stroke();
      }
      for (let i = 0; i < 16; i++) {
        const y = s * 0.62 + Math.pow(i / 16, 2) * s * 0.38;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
      }
    } else if (kind === 'city') {
      ctx.fillStyle = '#1C2348';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#FF9E7A';
      ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.arc(s * 0.72, s * 0.36, s * 0.16, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      let x = 0;
      while (x < s) {
        const w = 18 + rand() * 44;
        const h = 90 + rand() * 250;
        ctx.fillStyle = '#11172F';
        ctx.fillRect(x, s - h, w, h);
        ctx.fillStyle = rand() > 0.5 ? '#FFD98A' : '#9FE3FF';
        for (let wy = s - h + 8; wy < s - 8; wy += 12) {
          for (let wx = x + 5; wx < x + w - 5; wx += 9) {
            if (rand() > 0.62) ctx.fillRect(wx, wy, 3, 4);
          }
        }
        x += w + 4;
      }
    } else {
      ctx.fillStyle = '#F7DCE6';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#FFF5F0';
      ctx.beginPath(); ctx.arc(s * 0.5, s * 0.52, s * 0.29, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4B4245';
      ctx.beginPath(); ctx.arc(s * 0.39, s * 0.46, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(s * 0.61, s * 0.46, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4B4245';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(s * 0.5, s * 0.56, s * 0.08, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.fillStyle = '#E8BDC5';
      ctx.beginPath(); ctx.arc(s * 0.29, s * 0.61, 24, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(s * 0.71, s * 0.61, 24, 0, Math.PI * 2); ctx.fill();
    }
  });
}

export function crescentTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  const glow = ctx.createRadialGradient(256, 256, 30, 256, 256, 250);
  glow.addColorStop(0, 'rgba(255,246,214,0.5)');
  glow.addColorStop(0.35, 'rgba(255,246,214,0.14)');
  glow.addColorStop(1, 'rgba(255,246,214,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#FFF6D8';
  ctx.beginPath(); ctx.arc(256, 256, 108, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(214, 222, 100, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
