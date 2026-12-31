import * as THREE from 'three';
import { QUALITY_LABELS } from './data.js';

let maxAniso = 4;
export function setMaxAnisotropy(val) {
  maxAniso = Math.max(1, Math.min(val || 4, 8));
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finishTex(canvas, { repeatX = 1, repeatY = 1, srgb = true, wrap = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = maxAniso;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (wrap) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function seeded(seed) {
  let s = (seed * 9301 + 49297) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createCobbleTextures() {
  const size = 512;
  const col = makeCanvas(size, size);
  const bmp = makeCanvas(size, size);
  const cc = col.getContext('2d');
  const bc = bmp.getContext('2d');
  const rng = seeded(101);

  cc.fillStyle = '#7d6e5d';
  cc.fillRect(0, 0, size, size);
  bc.fillStyle = '#202020';
  bc.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 6;
  const rh = size / rows;
  const cw = size / cols;
  const tones = ['#c8b79f', '#bfb09a', '#d0c0a8', '#b5a38b', '#c4b49c', '#a99984'];

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let k = -1; k <= cols; k++) {
      const x = k * cw + off + 4;
      const y = r * rh + 4;
      const w = cw - 8;
      const h = rh - 8;
      const shade = tones[Math.floor(rng() * tones.length)];

      // Stone color with subtle bevel highlight
      const g = cc.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, shade);
      g.addColorStop(1, '#9d8d78');
      cc.fillStyle = g;
      rr(cc, x, y, w, h, 12);
      cc.fill();

      // Subtle mineral speckles
      cc.fillStyle = `rgba(60, 46, 30, ${0.06 + rng() * 0.08})`;
      for (let d = 0; d < 12; d++) {
        cc.fillRect(x + 6 + rng() * (w - 12), y + 6 + rng() * (h - 12), 2 + rng() * 3, 2);
      }

      // Bump height
      const bv = Math.round(165 + rng() * 55);
      const bg = bc.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, Math.max(w, h) * 0.65);
      bg.addColorStop(0, `rgb(${bv},${bv},${bv})`);
      bg.addColorStop(1, 'rgb(95,95,95)');
      bc.fillStyle = bg;
      rr(bc, x, y, w, h, 12);
      bc.fill();
    }
  }
  return {
    map: finishTex(col, { srgb: true }),
    bumpMap: finishTex(bmp, { srgb: false })
  };
}

export function createWoodTextures(baseHex = '#9c6230', darkHex = '#5d3414', seed = 21) {
  const size = 512;
  const col = makeCanvas(size, size);
  const bmp = makeCanvas(size, size);
  const cc = col.getContext('2d');
  const bc = bmp.getContext('2d');
  const rng = seeded(seed);

  cc.fillStyle = baseHex;
  cc.fillRect(0, 0, size, size);
  bc.fillStyle = '#909090';
  bc.fillRect(0, 0, size, size);

  const planks = 6;
  const ph = size / planks;
  for (let p = 0; p < planks; p++) {
    const y = p * ph;
    const toneShift = (rng() - 0.5) * 0.14;
    cc.fillStyle = toneShift > 0 ? `rgba(255,230,190,${toneShift})` : `rgba(30,15,5,${-toneShift})`;
    cc.fillRect(0, y, size, ph);

    // Grain lines
    for (let i = 0; i < 36; i++) {
      const gy = y + rng() * ph;
      cc.strokeStyle = i % 3 === 0 ? `rgba(60,28,10,${0.12 + rng() * 0.15})` : `rgba(255,222,180,${0.05 + rng() * 0.08})`;
      cc.lineWidth = 1 + rng() * 2;
      cc.beginPath();
      cc.moveTo(0, gy);
      cc.bezierCurveTo(size * 0.3, gy + (rng() - 0.5) * 10, size * 0.7, gy + (rng() - 0.5) * 10, size, gy);
      cc.stroke();

      bc.strokeStyle = i % 2 === 0 ? 'rgba(60,60,60,0.35)' : 'rgba(200,200,200,0.22)';
      bc.lineWidth = 1 + rng() * 1.5;
      bc.beginPath();
      bc.moveTo(0, gy);
      bc.lineTo(size, gy + (rng() - 0.5) * 4);
      bc.stroke();
    }
    // Plank seam
    cc.fillStyle = darkHex;
    cc.fillRect(0, y, size, 4);
    bc.fillStyle = '#181818';
    bc.fillRect(0, y, size, 5);

    // Subtle knot
    if (rng() > 0.45) {
      const kx = 60 + rng() * (size - 120);
      const ky = y + 18 + rng() * (ph - 36);
      cc.fillStyle = 'rgba(65,30,10,0.35)';
      cc.beginPath();
      cc.ellipse(kx, ky, 14, 7, 0.1, 0, Math.PI * 2);
      cc.fill();
    }
  }
  return {
    map: finishTex(col, { srgb: true }),
    bumpMap: finishTex(bmp, { srgb: false })
  };
}

export function createAwningTexture(c1, c2, stripes = 8) {
  const cv = makeCanvas(512, 512);
  const c = cv.getContext('2d');
  const sw = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    c.fillStyle = i % 2 === 0 ? c1 : c2;
    c.fillRect(i * sw, 0, sw + 1, 512);
  }
  // Fine canvas cloth weave
  c.fillStyle = 'rgba(0,0,0,0.045)';
  for (let y = 0; y < 512; y += 6) c.fillRect(0, y, 512, 2);
  for (let x = 0; x < 512; x += 6) c.fillRect(x, 0, 2, 512);
  return finishTex(cv, { srgb: true });
}

export function createCheckeredTexture(c1, c2, cells = 8) {
  const cv = makeCanvas(256, 256);
  const c = cv.getContext('2d');
  const s = 256 / cells;
  for (let r = 0; r < cells; r++) {
    for (let k = 0; k < cells; k++) {
      c.fillStyle = (r + k) % 2 === 0 ? c1 : c2;
      c.fillRect(k * s, r * s, s, s);
    }
  }
  c.fillStyle = 'rgba(255,255,255,0.12)';
  for (let i = 0; i < 256; i += 16) c.fillRect(0, i, 256, 2);
  return finishTex(cv, { srgb: true });
}

export function createWickerTextures() {
  const size = 256;
  const col = makeCanvas(size, size);
  const bmp = makeCanvas(size, size);
  const cc = col.getContext('2d');
  const bc = bmp.getContext('2d');

  cc.fillStyle = '#703d14';
  cc.fillRect(0, 0, size, size);
  bc.fillStyle = '#252525';
  bc.fillRect(0, 0, size, size);

  const step = 32;
  for (let r = 0; r < size / step; r++) {
    for (let k = 0; k < size / step; k++) {
      const x = k * step;
      const y = r * step;
      const horiz = (r + k) % 2 === 0;
      const g = horiz
        ? cc.createLinearGradient(x, y, x, y + step)
        : cc.createLinearGradient(x, y, x + step, y);
      g.addColorStop(0, '#8f521e');
      g.addColorStop(0.5, '#e2aa54');
      g.addColorStop(1, '#7a4216');
      cc.fillStyle = g;
      if (horiz) rr(cc, x + 1, y + 3, step - 2, step - 6, 6);
      else rr(cc, x + 3, y + 1, step - 6, step - 2, 6);
      cc.fill();

      const bg = horiz
        ? bc.createLinearGradient(x, y, x, y + step)
        : bc.createLinearGradient(x, y, x + step, y);
      bg.addColorStop(0, '#404040');
      bg.addColorStop(0.5, '#f0f0f0');
      bg.addColorStop(1, '#404040');
      bc.fillStyle = bg;
      if (horiz) rr(bc, x + 1, y + 3, step - 2, step - 6, 6);
      else rr(bc, x + 3, y + 1, step - 6, step - 2, 6);
      bc.fill();
    }
  }
  return {
    map: finishTex(col, { srgb: true, repeatX: 2.5, repeatY: 1.5 }),
    bumpMap: finishTex(bmp, { srgb: false, repeatX: 2.5, repeatY: 1.5 })
  };
}

export function createStuccoTexture(baseHex = '#f2dcc1', seed = 77) {
  const cv = makeCanvas(256, 256);
  const c = cv.getContext('2d');
  const rng = seeded(seed);
  c.fillStyle = baseHex;
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const a = 0.02 + rng() * 0.05;
    c.fillStyle = rng() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(110,70,35,${a})`;
    c.beginPath();
    c.arc(rng() * 256, rng() * 256, 2 + rng() * 6, 0, Math.PI * 2);
    c.fill();
  }
  return finishTex(cv, { srgb: true, repeatX: 2, repeatY: 2 });
}

export function createProduceSkinTexture(id, quality) {
  const cv = makeCanvas(256, 256);
  const c = cv.getContext('2d');
  const rng = seeded(id.length * 91 + quality * 13);

  const satMod = quality === 5 ? 1 : quality === 4 ? 0.92 : quality === 3 ? 0.72 : quality === 2 ? 0.5 : 0.34;
  const mix = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    const R = (n >> 16) & 255, G = (n >> 8) & 255, B = n & 255;
    const lum = 0.299 * R + 0.587 * G + 0.114 * B;
    const dk = quality === 1 ? 0.78 : quality === 2 ? 0.9 : 1;
    return `rgb(${Math.round((lum * 0.85 + 22 + (R - lum * 0.85 - 22) * satMod) * dk)},${Math.round((lum * 0.78 + 14 + (G - lum * 0.78 - 14) * satMod) * dk)},${Math.round((lum * 0.65 + (B - lum * 0.65) * satMod) * dk)})`;
  };

  if (id === 'domates') {
    c.fillStyle = mix('#dc2626');
    c.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 51) {
      const g = c.createLinearGradient(x, 0, x + 51, 0);
      g.addColorStop(0, 'rgba(90,0,0,0.18)');
      g.addColorStop(0.5, 'rgba(255,140,120,0.18)');
      g.addColorStop(1, 'rgba(90,0,0,0.18)');
      c.fillStyle = g;
      c.fillRect(x, 0, 51, 256);
    }
  } else if (id === 'cilek') {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, mix('#be123c'));
    g.addColorStop(0.45, mix('#e11d48'));
    g.addColorStop(1, mix('#fb7185'));
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    // Golden achenes / seeds
    for (let y = 24; y < 240; y += 26) {
      for (let x = (y % 52 === 0 ? 18 : 8); x < 256; x += 26) {
        c.fillStyle = 'rgba(90,10,20,0.4)';
        c.beginPath(); c.ellipse(x, y + 2, 3.2, 4.5, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = mix('#fde047');
        c.beginPath(); c.ellipse(x, y, 2.4, 3.8, 0, 0, Math.PI * 2); c.fill();
      }
    }
  } else if (id === 'biber') {
    c.fillStyle = mix('#16a34a');
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = rng() > 0.5 ? 'rgba(134,239,172,0.16)' : 'rgba(20,83,45,0.18)';
      c.fillRect(rng() * 256, 0, 4 + rng() * 14, 256);
    }
  } else if (id === 'muz') {
    const g = c.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, mix('#65a30d'));
    g.addColorStop(0.12, mix('#facc15'));
    g.addColorStop(0.88, mix('#fde047'));
    g.addColorStop(1, mix('#5c3a21'));
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    if (quality <= 3) {
      const cnt = quality === 1 ? 36 : quality === 2 ? 18 : 7;
      for (let i = 0; i < cnt; i++) {
        c.fillStyle = `rgba(58, 34, 14, ${quality === 1 ? 0.8 : 0.48})`;
        c.beginPath(); c.ellipse(rng() * 256, rng() * 256, 5 + rng() * 10, 3 + rng() * 6, rng(), 0, Math.PI * 2); c.fill();
      }
    }
  } else if (id === 'elma') {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, mix('#dc2626'));
    g.addColorStop(0.65, mix('#b91c1c'));
    g.addColorStop(1, mix('#facc15'));
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 42; i++) {
      c.fillStyle = rng() > 0.5 ? 'rgba(254,240,138,0.18)' : 'rgba(127,29,29,0.22)';
      c.fillRect(rng() * 256, 0, 3 + rng() * 8, 256);
    }
  } else if (id === 'patlican') {
    const g = c.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, mix('#2e1065'));
    g.addColorStop(0.5, mix('#581c87'));
    g.addColorStop(1, mix('#2e1065'));
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  } else if (id === 'uzum') {
    c.fillStyle = mix('#84cc16');
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 30; i++) {
      c.fillStyle = 'rgba(236,252,203,0.16)';
      c.beginPath(); c.arc(rng() * 256, rng() * 256, 6 + rng() * 14, 0, Math.PI * 2); c.fill();
    }
  } else {
    c.fillStyle = mix('#f97316');
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 180; i++) {
      c.fillStyle = 'rgba(154,52,18,0.22)';
      c.beginPath(); c.arc(rng() * 256, rng() * 256, 1.5 + rng() * 1.5, 0, Math.PI * 2); c.fill();
    }
  }

  // Heavy dark bruise splotches for 1–2★ quality
  if (quality <= 2) {
    const cnt = quality === 1 ? 14 : 6;
    for (let i = 0; i < cnt; i++) {
      const bx = rng() * 256, by = rng() * 256, br = 12 + rng() * 26;
      const bg = c.createRadialGradient(bx, by, 2, bx, by, br);
      bg.addColorStop(0, quality === 1 ? 'rgba(38,22,12,0.86)' : 'rgba(65,38,18,0.52)');
      bg.addColorStop(1, 'rgba(65,38,18,0)');
      c.fillStyle = bg;
      c.beginPath(); c.arc(bx, by, br, 0, Math.PI * 2); c.fill();
    }
  }
  return finishTex(cv, { srgb: true });
}

export function createVendorFaceTexture(v) {
  const cv = makeCanvas(256, 256);
  const c = cv.getContext('2d');
  c.fillStyle = v.skin;
  c.fillRect(0, 0, 256, 256);

  // Rosy cheeks (front center is u = 0.5 -> x = 128)
  c.fillStyle = v.blush;
  c.globalAlpha = 0.34;
  c.beginPath(); c.ellipse(98, 142, 18, 11, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(158, 142, 18, 11, 0, 0, Math.PI * 2); c.fill();
  c.globalAlpha = 1;

  // Eyes
  for (const ex of [104, 152]) {
    c.fillStyle = '#ffffff';
    c.strokeStyle = 'rgba(58,35,21,0.55)';
    c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(ex, 116, 12, 10, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = v.iris;
    c.beginPath(); c.arc(ex, 116, 6.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#111827';
    c.beginPath(); c.arc(ex, 116, 3.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(ex - 2.6, 113, 2.3, 0, Math.PI * 2); c.fill();

    // Eyebrows
    c.strokeStyle = v.hair === '#e5e7eb' ? '#6b7280' : v.hair;
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(ex - 13, 98);
    c.quadraticCurveTo(ex, 92, ex + 13, 98);
    c.stroke();
  }

  // Warm smile
  c.strokeStyle = '#7c2d12';
  c.lineWidth = 4.5;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(128, v.mustache ? 156 : 148, 18, 0.16 * Math.PI, 0.84 * Math.PI);
  c.stroke();

  return finishTex(cv, { srgb: true, wrap: false });
}

export function createYazmaTexture(baseCol, dotCol) {
  const cv = makeCanvas(256, 256);
  const c = cv.getContext('2d');
  c.fillStyle = baseCol;
  c.fillRect(0, 0, 256, 256);
  c.fillStyle = dotCol;
  for (let y = 16; y < 256; y += 32) {
    for (let x = (y % 64 === 16 ? 16 : 0); x < 256; x += 32) {
      c.beginPath(); c.arc(x, y, 4.2, 0, Math.PI * 2); c.fill();
    }
  }
  return finishTex(cv, { srgb: true });
}

export function createStallSignTexture(stallNumber, vendorName, badgeCol) {
  const cv = makeCanvas(512, 128);
  const c = cv.getContext('2d');
  c.fillStyle = '#fffdf7';
  rr(c, 4, 4, 504, 120, 22);
  c.fill();
  c.strokeStyle = badgeCol;
  c.lineWidth = 10;
  rr(c, 9, 9, 494, 110, 18);
  c.stroke();

  // Corner brass rivets
  c.fillStyle = '#94a3b8';
  for (const [rx, ry] of [[28, 28], [484, 28], [28, 100], [484, 100]]) {
    c.beginPath(); c.arc(rx, ry, 5, 0, Math.PI * 2); c.fill();
  }

  // Stall # badge
  c.fillStyle = badgeCol;
  rr(c, 32, 28, 86, 72, 14);
  c.fill();
  c.fillStyle = '#ffffff';
  c.font = '900 40px system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(`#${stallNumber}`, 75, 65);

  // Vendor Name
  c.fillStyle = '#1e1b18';
  c.font = '900 46px system-ui, sans-serif';
  c.textAlign = 'left';
  c.fillText(vendorName, 138, 66);

  return finishTex(cv, { srgb: true, wrap: false });
}

export function createPriceTagTexture(price, obscured = false) {
  const cv = makeCanvas(256, 160);
  const c = cv.getContext('2d');
  if (obscured) {
    c.fillStyle = '#475569';
    rr(c, 6, 6, 244, 148, 18);
    c.fill();
    c.strokeStyle = '#e2e8f0';
    c.lineWidth = 8;
    c.stroke();
    c.fillStyle = '#fef3c7';
    c.font = '900 72px system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('? ₺', 128, 82);
  } else {
    // Corrugated kraft cardboard
    const g = c.createLinearGradient(0, 0, 0, 160);
    g.addColorStop(0, '#fef08a');
    g.addColorStop(1, '#fcd34d');
    c.fillStyle = g;
    rr(c, 6, 6, 244, 148, 12);
    c.fill();
    c.strokeStyle = '#92400e';
    c.lineWidth = 9;
    c.stroke();
    // Subtle corner tape
    c.fillStyle = 'rgba(255,255,255,0.62)';
    c.fillRect(92, 0, 72, 22);
    // Bold red felt-tip price
    c.fillStyle = '#b91c1c';
    c.font = '900 74px system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(`${price} ₺`, 128, 72);
    c.fillStyle = '#78350f';
    c.font = '800 30px system-ui, sans-serif';
    c.fillText('/ kg', 128, 126);
  }
  return finishTex(cv, { srgb: true, wrap: false });
}

export function createQualityBadgeTexture(quality) {
  const cv = makeCanvas(256, 112);
  const c = cv.getContext('2d');
  c.fillStyle = quality >= 4 ? '#166534' : quality === 3 ? '#92400e' : '#991b1b';
  rr(c, 4, 4, 248, 104, 18);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.85)';
  c.lineWidth = 6;
  c.stroke();

  c.fillStyle = '#fde047';
  c.font = 'bold 34px system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('★'.repeat(quality) + '☆'.repeat(5 - quality), 128, 40);

  c.fillStyle = '#ffffff';
  c.font = '800 28px system-ui, sans-serif';
  c.fillText(QUALITY_LABELS[quality], 128, 82);
  return finishTex(cv, { srgb: true, wrap: false });
}

export function createProducePlaqueTexture(name) {
  const cv = makeCanvas(384, 96);
  const c = cv.getContext('2d');
  c.fillStyle = '#fef3c7';
  rr(c, 4, 4, 376, 88, 14);
  c.fill();
  c.strokeStyle = '#78350f';
  c.lineWidth = 8;
  c.stroke();
  c.fillStyle = '#78350f';
  c.font = '900 44px system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(name.toUpperCase(), 192, 50);
  return finishTex(cv, { srgb: true, wrap: false });
}

export function createStatusBadgeTexture(text, bg, fg) {
  const cv = makeCanvas(256, 72);
  const c = cv.getContext('2d');
  c.fillStyle = bg;
  rr(c, 4, 4, 248, 64, 18);
  c.fill();
  c.strokeStyle = '#ffffff';
  c.lineWidth = 5;
  c.stroke();
  c.fillStyle = fg;
  c.font = '900 32px system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, 128, 38);
  return finishTex(cv, { srgb: true, wrap: false });
}

export function createExitBannerTexture(text, bg) {
  const cv = makeCanvas(512, 128);
  const c = cv.getContext('2d');
  c.fillStyle = bg;
  rr(c, 6, 6, 500, 116, 18);
  c.fill();
  c.strokeStyle = '#ffffff';
  c.lineWidth = 8;
  c.stroke();
  c.fillStyle = '#ffffff';
  c.font = '900 48px system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, 256, 66);
  return finishTex(cv, { srgb: true, wrap: false });
}

export function drawNotepadCanvas(cv, listProduce, purchases) {
  const c = cv.getContext('2d');
  const w = cv.width, h = cv.height;
  c.clearRect(0, 0, w, h);

  // Cream lined notebook paper
  c.fillStyle = '#fffdf4';
  rr(c, 0, 0, w, h, 24);
  c.fill();

  // Red vertical margin line
  c.strokeStyle = 'rgba(220, 38, 38, 0.35)';
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(64, 88); c.lineTo(64, h - 24); c.stroke();

  // Title header
  c.fillStyle = '#78350f';
  c.font = '900 40px system-ui, sans-serif';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText('PAZAR LİSTESİ', 80, 62);

  c.strokeStyle = 'rgba(180, 83, 9, 0.3)';
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(24, 96); c.lineTo(w - 24, 96); c.stroke();

  const startY = 148;
  const rowH = Math.min(78, (h - 165) / Math.max(1, listProduce.length));

  listProduce.forEach((p, idx) => {
    const y = startY + idx * rowH;
    // Ruled blue line
    c.strokeStyle = 'rgba(59, 130, 246, 0.24)';
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(24, y + rowH * 0.44); c.lineTo(w - 24, y + rowH * 0.44); c.stroke();

    const bought = purchases[p.id];
    // Checkbox
    c.strokeStyle = bought ? '#059669' : '#64748b';
    c.lineWidth = 4;
    rr(c, 18, y - 18, 34, 34, 6);
    c.stroke();
    if (bought) {
      c.strokeStyle = '#059669';
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(25, y); c.lineTo(34, y + 10); c.lineTo(49, y - 11);
      c.stroke();
    }

    c.font = '800 32px system-ui, sans-serif';
    c.fillStyle = bought ? '#059669' : '#1f2937';
    c.textAlign = 'left';
    c.fillText(`${p.emoji} ${p.name}`, 78, y + 1);

    if (bought) {
      c.textAlign = 'right';
      c.font = '900 28px system-ui, sans-serif';
      c.fillText(`${bought.price}₺`, w - 26, y + 1);
    }
  });
}

export function createSkyTexture() {
  const cv = makeCanvas(64, 256);
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#4e9be6');
  g.addColorStop(0.32, '#8ac7f5');
  g.addColorStop(0.50, '#fde9c5');
  g.addColorStop(0.62, '#e8cfa6');
  g.addColorStop(1.0, '#b59a74');
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 256);
  return finishTex(cv, { srgb: true, wrap: false });
}
