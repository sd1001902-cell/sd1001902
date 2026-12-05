// ============ 吞山海 · 山海图画法 ============
// 整张地图画成一幅古本《山海图》：宣纸底、五方淡彩、墨线勾的青绿山、鱼鳞水纹、没去过的地方盖着祥云。
// 五方直接写成《五藏山经》：东山经、南山经、西山经、北山经、中山经。
'use strict';
var PAINT = (function () {
  const TT = 48, FT = 32;                 // 地图每格 48 像素；云每格 40 像素
  const INK = '#2b2118', PAPER = [233, 222, 194];
  // 五方淡彩（东青、南赤、西白、北玄、中黄）
  const ZW = { 木: [128, 172, 128], 火: [214, 140, 108], 金: [238, 234, 224], 水: [120, 142, 166], 土: [210, 174, 106] };
  // 山：[顶色, 腰色]
  const MT = { 木: ['#2c6450', '#78a27a'], 火: ['#8e3622', '#cf8a5a'], 金: ['#6e737c', '#cfcfca'], 水: ['#2a4c6a', '#7f9eb2'], 土: ['#7e5a2a', '#c8a468'] };
  const JING = { 木: '东山经', 火: '南山经', 金: '西山经', 水: '北山经', 土: '中山经' };
  const DIRV = { 金: [-1, 0], 木: [1, 0], 水: [0, -1], 火: [0, 1], 土: [0, 0] };
  const hsh = (x, y, k) => { const v = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  function vnoise(x, y, k) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, s = t => t * t * (3 - 2 * t);
    const a = hsh(xi, yi, k), b = hsh(xi + 1, yi, k), c = hsh(xi, yi + 1, k), d = hsh(xi + 1, yi + 1, k);
    return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf);
  }
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  let grainT = null;
  // 纸纹：细碎的斑点和纤维，铺成图案
  function grain() {
    if (grainT) return grainT;
    const c = mk(160, 160), x = c.getContext('2d');
    for (let i = 0; i < 900; i++) { const a = Math.random() * 0.07; x.fillStyle = Math.random() < 0.5 ? `rgba(110,80,40,${a})` : `rgba(255,250,235,${a * 1.4})`; x.fillRect(Math.random() * 160, Math.random() * 160, 1 + Math.random() * 2, 1 + Math.random() * 2); }
    x.strokeStyle = 'rgba(120,90,50,.07)'; x.lineWidth = 0.8;
    for (let i = 0; i < 40; i++) { const px = Math.random() * 160, py = Math.random() * 160, a = Math.random() * 6.28, l = 4 + Math.random() * 12; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * 0.5 + 2, py + Math.sin(a) * l * 0.5 - 2, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
    return (grainT = c);
  }
  // 一座山：两笔墨线勾出山形，顶上石青石绿往下淡开，再补几笔皴
  function mountain(x, cx, base, w, h, z, k, tall) {
    const [top, mid] = MT[z], L = cx - w / 2, Rr = cx + w / 2, ax = cx + (k - 0.5) * w * 0.25, ay = base - h;
    const g = x.createLinearGradient(0, ay, 0, base); g.addColorStop(0, top); g.addColorStop(0.5, mid); g.addColorStop(1, 'rgba(233,222,194,.95)');
    x.beginPath(); x.moveTo(L, base);
    x.quadraticCurveTo(L + w * 0.22, base - h * 0.62, ax, ay);
    x.quadraticCurveTo(Rr - w * 0.24, base - h * 0.5, Rr, base);
    x.closePath(); x.fillStyle = g; x.fill();
    x.strokeStyle = INK; x.lineWidth = tall ? 2.6 : 2.2; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(L, base); x.quadraticCurveTo(L + w * 0.22, base - h * 0.62, ax, ay); x.quadraticCurveTo(Rr - w * 0.24, base - h * 0.5, Rr, base); x.stroke();
    // 皴：山腰几笔短线
    x.lineWidth = 1.3; x.strokeStyle = 'rgba(43,33,24,.55)';
    for (let i = 0; i < 3; i++) {
      const t = 0.3 + i * 0.2, px = ax + (L + w * 0.3 - ax) * t + (hsh(cx, i, 7) - 0.5) * 6, py = ay + (base - ay) * t;
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 6, py + 5, px + 9 + hsh(cx, i, 8) * 6, py + 12); x.stroke();
    }
    if (z === '金' || (z === '水' && k > 0.5)) {   // 雪顶 / 白石
      x.fillStyle = 'rgba(250,248,240,.9)'; x.beginPath(); x.moveTo(ax - w * 0.12, ay + h * 0.18); x.lineTo(ax, ay + 1); x.lineTo(ax + w * 0.13, ay + h * 0.2); x.quadraticCurveTo(ax, ay + h * 0.12, ax - w * 0.12, ay + h * 0.18); x.fill();
    }
  }
  // 墨松：树干一笔，三层松针
  function pine(x, cx, base, s) {
    x.strokeStyle = INK; x.lineWidth = 2; x.lineCap = 'round';
    x.beginPath(); x.moveTo(cx, base); x.lineTo(cx + 1, base - s * 0.95); x.stroke();
    for (let i = 0; i < 3; i++) {
      const y = base - s * (0.35 + i * 0.25), w = s * (0.5 - i * 0.11);
      x.fillStyle = i === 2 ? '#3f6a4a' : '#2f5a40';
      x.beginPath(); x.moveTo(cx - w, y + 3); x.quadraticCurveTo(cx, y - s * 0.16, cx + w, y + 3); x.quadraticCurveTo(cx, y - 2, cx - w, y + 3); x.fill();
      x.strokeStyle = 'rgba(30,24,18,.7)'; x.lineWidth = 1.2; x.stroke();
    }
  }
  // 祥云：三团云头，各带一圈旋
  function cloud(x, cx, cy, s, line, fill) {
    const lobes = [[-0.55, 0.12, 0.42], [0, -0.12, 0.55], [0.58, 0.1, 0.4]];
    x.fillStyle = fill; x.strokeStyle = line; x.lineWidth = Math.max(1.2, s * 0.05);
    for (const [dx, dy, r] of lobes) { x.beginPath(); x.arc(cx + dx * s, cy + dy * s, r * s, 0, 6.283); x.fill(); x.stroke(); }
    x.fillStyle = fill; x.beginPath(); x.ellipse(cx, cy + s * 0.22, s * 0.95, s * 0.26, 0, 0, 6.283); x.fill();
    x.beginPath(); x.moveTo(cx - s * 1.05, cy + s * 0.42); x.lineTo(cx + s * 1.0, cy + s * 0.42); x.stroke();
    for (const [dx, dy, r] of lobes) { x.beginPath(); x.arc(cx + dx * s, cy + dy * s, r * s * 0.5, 3.4, 3.4 + 4.6); x.stroke(); }
  }

  // ---------- 整张地 ----------
  function terrain(G) {
    const S = G.S, n = S.n, c = mk(n * TT, n * TT), x = c.getContext('2d');
    const zc = (px, py) => G.zoneAt(Math.max(0, Math.min(n - 1, px)), Math.max(0, Math.min(n - 1, py)));
    // 1. 纸 + 五方淡彩：低分辨率算颜色，放大时自然晕开
    const q = 4, wc = mk(n * q, n * q), wx = wc.getContext('2d'), im = wx.createImageData(n * q, n * q), D = im.data;
    const samp = [[0, 0], [1.8, 0], [-1.8, 0], [0, 1.8], [0, -1.8], [1.3, 1.3], [-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3]];
    for (let py = 0; py < n * q; py++) for (let px = 0; px < n * q; px++) {
      const wx0 = (px + 0.5) / q, wy0 = (py + 0.5) / q;
      let r = 0, g = 0, b = 0;
      for (const [dx, dy] of samp) { const cc = ZW[zc(wx0 + dx, wy0 + dy)]; r += cc[0]; g += cc[1]; b += cc[2]; }
      r /= samp.length; g /= samp.length; b /= samp.length;
      const a = 0.26 + vnoise(wx0 * 0.35, wy0 * 0.35, 4) * 0.26, st = vnoise(wx0 * 0.12, wy0 * 0.12, 11) > 0.72 ? 0.06 : 0;
      const i = (py * n * q + px) * 4;
      D[i] = (PAPER[0] * (1 - a) + r * a) * (1 - st); D[i + 1] = (PAPER[1] * (1 - a) + g * a) * (1 - st); D[i + 2] = (PAPER[2] * (1 - a) + b * a) * (1 - st * 1.6); D[i + 3] = 255;
    }
    wx.putImageData(im, 0, 0);
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(wc, 0, 0, n * TT, n * TT);
    x.fillStyle = x.createPattern(grain(), 'repeat'); x.fillRect(0, 0, n * TT, n * TT);
    // 2. 地上的小笔触：苔点、草、碎石、芦苇
    x.lineCap = 'round';
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) {
      if (G.tile(tx, ty) !== G.T_FLOOR) continue;
      const z = G.zoneAt(tx, ty), X = tx * TT, Y = ty * TT;
      for (let i = 0; i < 2; i++) {
        const hq = hsh(tx, ty, 30 + i); if (hq > 0.55) continue;
        const px = X + 6 + hsh(tx, ty, 10 + i) * (TT - 12), py = Y + 8 + hsh(tx, ty, 20 + i) * (TT - 14);
        if (z === '木' || z === '土') {   // 三笔草
          x.strokeStyle = z === '木' ? 'rgba(40,74,44,.55)' : 'rgba(110,80,30,.5)'; x.lineWidth = 1.3;
          x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px - 2, py - 4, px - 4, py - 8); x.moveTo(px, py); x.lineTo(px + 0.5, py - 9); x.moveTo(px, py); x.quadraticCurveTo(px + 2, py - 4, px + 5, py - 7); x.stroke();
        } else if (z === '火') {
          x.fillStyle = 'rgba(150,60,30,.45)'; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px - 3, py - 6, px, py - 11); x.quadraticCurveTo(px + 4, py - 5, px, py); x.fill();
        } else if (z === '金') {
          x.strokeStyle = 'rgba(60,56,52,.5)'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(px, py, 4 + hq * 4, 2.6 + hq * 2, 0, 0, 6.283); x.stroke();
        } else {
          x.strokeStyle = 'rgba(40,60,80,.5)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 1, py - 10); x.moveTo(px + 3, py); x.lineTo(px + 4, py - 8); x.stroke();
        }
        if (hq < 0.18) { x.fillStyle = 'rgba(30,24,18,.55)'; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(px + 8 + k * 3, py - 2 + (k % 2) * 3, 1.3, 0, 6.283); x.fill(); } }
      }
    }
    // 3. 五藏山经：在每一方写一行大字，淡墨
    const ok = typeof document === 'undefined' || !document.fonts || document.fonts.check('400 40px "Ma Shan Zheng"');
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
    const cc = (n - 1) / 2, fs = Math.max(TT * 1.3, n * TT * 0.055);
    x.font = `400 ${fs}px "Ma Shan Zheng","Noto Serif SC",serif`;
    for (const el in JING) {
      const [dx, dy] = DIRV[el], r = el === '土' ? 0 : n * 0.3, lx = (cc + dx * r + (el === '土' ? -n * 0.12 : 0.5)) * TT, ly = (cc + dy * r + (el === '土' ? -n * 0.02 : 0)) * TT;
      x.fillStyle = 'rgba(43,33,24,.16)';
      const t = JING[el]; for (let i = 0; i < 3; i++) x.fillText(t[i], lx, ly + (i - 1) * fs * 1.02);
      x.fillStyle = 'rgba(178,52,30,.22)'; x.fillRect(lx - fs * 0.22, ly + fs * 1.65, fs * 0.44, fs * 0.44);
    }
    x.restore();
    // 4. 水：先描一圈墨边，再铺石青，水里画鱼鳞水纹
    const water = [], spring = [];
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) { const t = G.tile(tx, ty); if (t === G.T_WATER || t === G.T_DEEP) water.push([tx, ty]); else if (t === G.T_SPRING) spring.push([tx, ty]); }
    const blob = (ctx2, pad) => { ctx2.beginPath(); for (const [tx, ty] of water) { const X = tx * TT + TT / 2, Y = ty * TT + TT / 2; ctx2.moveTo(X + TT * 0.7 + pad, Y); ctx2.arc(X, Y, TT * 0.7 + pad, 0, 6.283); } ctx2.fill(); };
    if (water.length) {
      x.fillStyle = 'rgba(43,33,24,.85)'; blob(x, 2.5);
      const w2 = mk(n * TT, n * TT), y2 = w2.getContext('2d');
      y2.fillStyle = '#a3c0c8'; blob(y2, 0);
      y2.globalCompositeOperation = 'source-atop';
      const deep = S.stage === 5; y2.fillStyle = deep ? 'rgba(40,70,100,.45)' : 'rgba(60,100,130,.18)'; y2.fillRect(0, 0, n * TT, n * TT);
      y2.strokeStyle = deep ? 'rgba(20,40,64,.42)' : 'rgba(34,66,92,.3)'; y2.lineWidth = 1.2; y2.lineCap = 'round';
      const sx = TT * 0.42, sy = TT * 0.24;
      for (let r = 0, yy = sy; yy < n * TT + sy; yy += sy, r++) for (let xx = (r % 2) * sx / 2; xx < n * TT + sx; xx += sx) {
        y2.beginPath(); y2.arc(xx, yy, sx * 0.48, Math.PI * 1.05, Math.PI * 1.95); y2.stroke();
        y2.beginPath(); y2.arc(xx, yy, sx * 0.26, Math.PI * 1.15, Math.PI * 1.85); y2.stroke();
      }
      y2.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < water.length / 2; i++) { const [tx, ty] = water[(i * 7) % water.length]; y2.fillRect(tx * TT + 8 + hsh(tx, ty, 61) * 20, ty * TT + 10 + hsh(tx, ty, 62) * 20, 10, 2); }
      x.drawImage(w2, 0, 0);
      for (const [tx, ty] of water) if (G.tile(tx, ty) === G.T_DEEP) { x.fillStyle = 'rgba(20,44,70,.32)'; x.fillRect(tx * TT, ty * TT, TT, TT); }
    }
    // 灵泉：一汪碧水，金边，冒光
    for (const [tx, ty] of spring) {
      const X = tx * TT + TT / 2, Y = ty * TT + TT / 2 + 3;
      x.fillStyle = INK; x.beginPath(); x.ellipse(X, Y, TT * 0.44, TT * 0.3, 0, 0, 6.283); x.fill();
      const g = x.createRadialGradient(X, Y - 2, 2, X, Y, TT * 0.42); g.addColorStop(0, '#d8fff4'); g.addColorStop(0.5, '#6fd0bc'); g.addColorStop(1, '#2f8a86');
      x.fillStyle = g; x.beginPath(); x.ellipse(X, Y, TT * 0.4, TT * 0.26, 0, 0, 6.283); x.fill();
      x.strokeStyle = '#d8b45a'; x.lineWidth = 2; x.stroke();
      x.strokeStyle = 'rgba(255,240,180,.8)'; x.lineWidth = 1.4; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(X + i * 8, Y - 8); x.lineTo(X + i * 11, Y - 20 - (i ? 0 : 5)); x.stroke(); }
    }
    // 5. 旧巢
    if (S.stage > 1 && S.nest) {
      const X = S.nest.x * TT + TT / 2, Y = S.nest.y * TT + TT / 2, co = ART.get('cocoon');
      x.fillStyle = 'rgba(43,33,24,.25)'; x.beginPath(); x.ellipse(X, Y + TT * 0.32, TT * 0.4, TT * 0.12, 0, 0, 6.283); x.fill();
      x.strokeStyle = 'rgba(178,52,30,.6)'; x.lineWidth = 2; x.setLineDash([5, 4]); x.beginPath(); x.ellipse(X, Y + TT * 0.1, TT * 0.62, TT * 0.42, 0, 0, 6.283); x.stroke(); x.setLineDash([]);
      if (co) { x.imageSmoothingEnabled = false; x.drawImage(co, X - TT * 0.32, Y - TT * 0.45, TT * 0.64, TT * 0.8); x.imageSmoothingEnabled = true; }
    }
    // 6. 山：从上往下一座座叠，前面的压住后面的；东边一部分画成松林
    const walls = [];
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) if (G.tile(tx, ty) === G.T_WALL) walls.push([tx, ty]);
    for (const [tx, ty] of walls) {
      const z = G.zoneAt(tx, ty), edge = Math.min(tx, ty, n - 1 - tx, n - 1 - ty) === 0, k = hsh(tx, ty, 90), X = tx * TT, Y = ty * TT;
      if (!edge && z === '木' && k < 0.45) { pine(x, X + TT * 0.3, Y + TT * 0.95, TT * 0.9); pine(x, X + TT * 0.72, Y + TT * 0.92, TT * 0.75); continue; }
      const h = TT * (edge ? 1.1 + k * 0.3 : 0.9 + k * 0.3), w = TT * (1.02 + hsh(tx, ty, 91) * 0.14);
      x.fillStyle = 'rgba(43,33,24,.16)'; x.beginPath(); x.ellipse(X + TT / 2, Y + TT * 0.94, w * 0.5, TT * 0.12, 0, 0, 6.283); x.fill();
      mountain(x, X + TT / 2, Y + TT * 0.97, w, h, z, k, edge);
    }
    return c;
  }

  // ---------- 云：没去过的地方盖着祥云 ----------
  let cloudTex = null, cloudN = 0, fogLayer = null, mask = null;
  function clouds(n) {
    if (cloudTex && cloudN === n) return cloudTex;
    cloudN = n; cloudTex = mk(n * FT, n * FT); const x = cloudTex.getContext('2d');
    x.fillStyle = '#ebe1c8'; x.fillRect(0, 0, n * FT, n * FT);
    x.fillStyle = x.createPattern(grain(), 'repeat'); x.fillRect(0, 0, n * FT, n * FT);
    let s0 = n * 977; const r = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
    const cnt = Math.round(n * n * 0.42);
    for (let i = 0; i < cnt; i++) cloud(x, r() * n * FT, r() * n * FT, FT * (0.45 + r() * 0.5), 'rgba(110,128,146,.75)', '#f3ecda');
    return cloudTex;
  }
  // 每 0.2 秒更新一次：看得见的地方掀开，去过的地方蒙一层淡云。只重画你身边那一块（别处的云不会变）
  let lastN = 0, needFull = 1;
  const resetFog = () => { needFull = 1; };
  function fog(G, sight) {
    const S = G.S, n = S.n, P = S.P, full = !mask || mask.width !== n || lastN !== n || needFull;
    if (full) { mask = mk(n, n); fogLayer = mk(n * FT, n * FT); lastN = n; needFull = 0; }
    const r = Math.ceil(sight + 3), x0 = full ? 0 : Math.max(0, Math.floor(P.x) - r), y0 = full ? 0 : Math.max(0, Math.floor(P.y) - r);
    const x1 = full ? n : Math.min(n, Math.floor(P.x) + r + 1), y1 = full ? n : Math.min(n, Math.floor(P.y) + r + 1), w = x1 - x0, h = y1 - y0;
    if (w <= 0 || h <= 0) return fogLayer;
    const mx = mask.getContext('2d'), d = mx.createImageData(w, h);
    for (let ty = y0; ty < y1; ty++) for (let tx = x0; tx < x1; tx++) {
      const i = ((ty - y0) * w + (tx - x0)) * 4, seen = S.seen[ty * n + tx], dd = Math.hypot(tx + 0.5 - P.x, ty + 0.5 - P.y);
      d.data[i] = d.data[i + 1] = d.data[i + 2] = 255;
      d.data[i + 3] = !seen ? 255 : dd <= sight - 0.6 ? 0 : dd <= sight + 0.4 ? 60 : 120;
    }
    mx.putImageData(d, x0, y0);
    // 重画这一块：多画一格边，让放大时的过渡接得上
    const bx0 = Math.max(0, x0 - 1), by0 = Math.max(0, y0 - 1), bx1 = Math.min(n, x1 + 1), by1 = Math.min(n, y1 + 1);
    const fx = fogLayer.getContext('2d'), X = bx0 * FT, Y = by0 * FT, Wd = (bx1 - bx0) * FT, Hd = (by1 - by0) * FT;
    fx.save(); fx.beginPath(); fx.rect(X, Y, Wd, Hd); fx.clip();
    fx.globalCompositeOperation = 'copy'; fx.drawImage(clouds(n), X, Y, Wd, Hd, X, Y, Wd, Hd);
    fx.globalCompositeOperation = 'destination-in'; fx.imageSmoothingEnabled = true; fx.drawImage(mask, 0, 0, n, n, 0, 0, n * FT, n * FT);
    fx.restore();
    return fogLayer;
  }

  // ---------- 战斗的背景：竖着的一幅山水小景 ----------
  function battleBg(BW, BH, dpr, z, stage) {
    const c = mk(Math.round(BW * dpr), Math.round(BH * dpr)), x = c.getContext('2d'); x.scale(dpr, dpr);
    const zw = ZW[z], mixc = a => `rgb(${PAPER[0] * (1 - a) + zw[0] * a | 0},${PAPER[1] * (1 - a) + zw[1] * a | 0},${PAPER[2] * (1 - a) + zw[2] * a | 0})`;
    const g = x.createLinearGradient(0, 0, 0, BH); g.addColorStop(0, mixc(0.1)); g.addColorStop(0.45, mixc(0.25)); g.addColorStop(1, mixc(0.45));
    x.fillStyle = g; x.fillRect(0, 0, BW, BH);
    x.fillStyle = x.createPattern(grain(), 'repeat'); x.fillRect(0, 0, BW, BH);
    // 远山两层：淡的在后，深的在前
    let s = 7 + stage * 13; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    x.globalAlpha = 0.45; for (let i = 0; i < 5; i++) mountain(x, BW * (i / 4) + (r() - 0.5) * 30, BH * 0.3, BW * 0.42, BH * (0.12 + r() * 0.08), z, r(), false);
    x.globalAlpha = 1; for (let i = 0; i < 3; i++) mountain(x, BW * (0.12 + i * 0.38) + (r() - 0.5) * 30, BH * 0.36, BW * 0.5, BH * (0.13 + r() * 0.07), z, r(), true);
    // 一道雾
    const mg = x.createLinearGradient(0, BH * 0.3, 0, BH * 0.42); mg.addColorStop(0, 'rgba(240,232,212,0)'); mg.addColorStop(0.5, 'rgba(240,232,212,.85)'); mg.addColorStop(1, 'rgba(240,232,212,0)');
    x.fillStyle = mg; x.fillRect(0, BH * 0.28, BW, BH * 0.16);
    cloud(x, BW * 0.18, BH * 0.1, 16, 'rgba(110,128,146,.6)', 'rgba(246,240,226,.9)'); cloud(x, BW * 0.8, BH * 0.16, 13, 'rgba(110,128,146,.6)', 'rgba(246,240,226,.9)');
    // 地上的笔触
    x.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const py = BH * 0.44 + Math.pow(r(), 0.8) * BH * 0.56, px = r() * BW, k = 0.6 + py / BH;
      x.strokeStyle = 'rgba(43,33,24,.32)'; x.lineWidth = 1.2 * k;
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px - 2 * k, py - 4 * k, px - 4 * k, py - 8 * k); x.moveTo(px, py); x.lineTo(px + 0.5, py - 9 * k); x.moveTo(px, py); x.quadraticCurveTo(px + 2 * k, py - 4 * k, px + 5 * k, py - 7 * k); x.stroke();
    }
    if (z === '木') { pine(x, 26, BH * 0.62, 56); pine(x, BW - 30, BH * 0.7, 64); }
    // 四边压暗一点，像旧纸
    const vg = x.createRadialGradient(BW / 2, BH * 0.55, BH * 0.25, BW / 2, BH * 0.55, BH * 0.85); vg.addColorStop(0, 'rgba(90,60,30,0)'); vg.addColorStop(1, 'rgba(90,60,30,.35)'); x.fillStyle = vg; x.fillRect(0, 0, BW, BH);
    return c;
  }

  // ---------- 标题页：一幅山海图——宣纸、朱日、祥云、青绿远山（五只上古凶兽站在山头上）、鱼鳞海，近处荷叶上一条小虫 ----------
  function paper(x, W, H, tone) {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, tone ? '#f0e7d0' : '#efe5cc'); g.addColorStop(0.55, '#e7d9b8'); g.addColorStop(1, '#d8c69d');
    x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = x.createPattern(grain(), 'repeat'); x.fillRect(0, 0, W, H);
    const vg = x.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.35, W / 2, H * 0.5, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(90,60,30,0)'); vg.addColorStop(1, 'rgba(90,60,30,.28)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  }
  function waves(x, X0, Y0, W, H, col) {
    x.save(); x.beginPath(); x.rect(X0, Y0, W, H); x.clip();
    x.strokeStyle = col; x.lineWidth = 1.2; x.lineCap = 'round';
    const sx = 22, sy = 12;
    for (let r = 0, yy = Y0 + sy; yy < Y0 + H + sy; yy += sy, r++) for (let xx = X0 + (r % 2) * sx / 2; xx < X0 + W + sx; xx += sx) {
      x.beginPath(); x.arc(xx, yy, sx * 0.48, Math.PI * 1.05, Math.PI * 1.95); x.stroke();
      x.beginPath(); x.arc(xx, yy, sx * 0.26, Math.PI * 1.15, Math.PI * 1.85); x.stroke();
    }
    x.restore();
  }
  function title(W, H, dpr) {
    const c = mk(Math.round(W * dpr), Math.round(H * dpr)), x = c.getContext('2d'); x.scale(dpr, dpr);
    paper(x, W, H);
    let s = 17; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    // 朱日
    const sr = Math.min(W, H) * 0.075; x.fillStyle = 'rgba(178,52,30,.86)'; x.beginPath(); x.arc(W * 0.76, H * 0.25, sr, 0, 6.283); x.fill();
    x.strokeStyle = 'rgba(178,52,30,.35)'; x.lineWidth = 1.5; x.beginPath(); x.arc(W * 0.76, H * 0.25, sr * 1.35, 0, 6.283); x.stroke();
    // 祥云
    cloud(x, W * 0.16, H * 0.21, 15, 'rgba(110,128,146,.7)', 'rgba(246,240,226,.95)'); cloud(x, W * 0.58, H * 0.17, 12, 'rgba(110,128,146,.7)', 'rgba(246,240,226,.95)'); cloud(x, W * 0.9, H * 0.33, 11, 'rgba(110,128,146,.7)', 'rgba(246,240,226,.95)');
    // 远山：五方五色，一座一座；山头上站着五只上古凶兽的墨影
    const zs = ['水', '木', '土', '火', '金'], beasts = ['xiangliu32', 'kui32', 'taotie32', 'dijiang32', 'xingtian32'], base = H * 0.55;
    x.globalAlpha = 0.5; for (let i = 0; i < 7; i++) mountain(x, W * (i / 6) + (r() - 0.5) * 20, base - H * 0.04, W * 0.34, H * (0.1 + r() * 0.06), zs[i % 5], r(), false);
    x.globalAlpha = 1;
    for (let i = 0; i < 5; i++) {
      const cx = W * (0.1 + i * 0.2), h = H * (0.15 + (i === 2 ? 0.05 : r() * 0.04)), k = 0.45 + r() * 0.1;
      mountain(x, cx, base, W * 0.3, h, zs[i], k, true);
      const sz = Math.min(W * 0.13, 56) * (i === 2 ? 1.2 : 1), cv = typeof ART !== 'undefined' && ART.get(beasts[i], null, { sil: [43, 33, 24], flip: i < 2 });
      if (cv) { x.globalAlpha = 0.82; x.imageSmoothingEnabled = false; x.drawImage(cv, cx + (k - 0.5) * W * 0.3 * 0.25 - sz / 2, base - h - sz * 0.86, sz, sz); x.imageSmoothingEnabled = true; x.globalAlpha = 1; }
    }
    // 山脚一道雾
    const mg = x.createLinearGradient(0, base - H * 0.05, 0, base + H * 0.06); mg.addColorStop(0, 'rgba(240,232,212,0)'); mg.addColorStop(0.5, 'rgba(242,235,216,.92)'); mg.addColorStop(1, 'rgba(240,232,212,0)');
    x.fillStyle = mg; x.fillRect(0, base - H * 0.05, W, H * 0.11);
    // 近山两座、松
    mountain(x, W * 0.02, H * 0.72, W * 0.5, H * 0.16, '木', 0.6, true); pine(x, W * 0.08, H * 0.7, 34); pine(x, W * 0.17, H * 0.71, 26);
    mountain(x, W * 1.0, H * 0.74, W * 0.44, H * 0.13, '水', 0.3, true);
    // 海：鱼鳞水纹
    const sea = H * 0.7; x.fillStyle = 'rgba(163,192,200,.85)'; x.fillRect(0, sea, W, H - sea);
    x.fillStyle = 'rgba(43,33,24,.75)'; x.fillRect(0, sea - 1.5, W, 2);
    waves(x, 0, sea, W, H - sea, 'rgba(34,66,92,.32)');
    // 近处：一片荷叶，叶上一条小虫
    const lx = W * 0.34, ly = H * 0.86, lw = W * 0.3;
    x.fillStyle = 'rgba(43,33,24,.2)'; x.beginPath(); x.ellipse(lx, ly + 8, lw * 1.02, 16, -0.05, 0, 6.283); x.fill();
    x.fillStyle = '#5f8f5a'; x.beginPath(); x.ellipse(lx, ly, lw, 18, -0.05, 0.25, 6.03); x.lineTo(lx, ly); x.closePath(); x.fill();
    x.strokeStyle = INK; x.lineWidth = 1.8; x.stroke();
    x.strokeStyle = 'rgba(43,33,24,.45)'; x.lineWidth = 1; for (let i = 0; i < 7; i++) { const a = 0.4 + i * 0.8; x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx + Math.cos(a) * lw * 0.95, ly + Math.sin(a) * 17); x.stroke(); }
    const worm = typeof ART !== 'undefined' && ART.get('sh_chong'); if (worm) { x.imageSmoothingEnabled = false; x.drawImage(worm, lx - 6, ly - 46, 48, 48); x.imageSmoothingEnabled = true; }
    // 水草
    x.strokeStyle = 'rgba(43,60,44,.6)'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { const gx = W * (0.6 + r() * 0.38), gh = 14 + r() * 22; x.beginPath(); x.moveTo(gx, H); x.quadraticCurveTo(gx - 6, H - gh * 0.5, gx + 2, H - gh); x.stroke(); }
    return c;
  }

  return { TT, FT, INK, terrain, fog, resetFog, battleBg, cloud, JING, title, paper, mountain, pine, waves, grain };
})();
