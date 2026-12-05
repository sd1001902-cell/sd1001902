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
  // 每一蜕往纸上再罩一层颜色：草泽湿绿、山涧青灰、青山深绿、群山不罩（五方本色最分明）、山海是沙洲
  const STG = { 1: [150, 168, 112, 0.22], 2: [158, 174, 166, 0.16], 3: [112, 156, 100, 0.24], 4: [0, 0, 0, 0], 5: [228, 208, 160, 0.3] };
  const roundUnion = (x, cells, pad) => { x.beginPath(); for (const [tx, ty] of cells) { const X = tx * TT + TT / 2, Y = ty * TT + TT / 2, r = TT * 0.7 + pad; x.moveTo(X + r, Y); x.arc(X, Y, r, 0, 6.283); } };
  // 芦苇：一丛细秆，顶上一撮穗
  function reeds(x, X, Y, k) {
    x.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const px = X + 5 + hsh(k, i, 1) * (TT - 10), py = Y + TT * 0.55 + hsh(k, i, 2) * TT * 0.42, h = TT * (0.42 + hsh(k, i, 3) * 0.35), bend = (hsh(k, i, 4) - 0.5) * 8;
      x.strokeStyle = i % 3 ? 'rgba(70,92,48,.85)' : 'rgba(110,104,52,.85)'; x.lineWidth = 1.4;
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + bend * 0.3, py - h * 0.5, px + bend, py - h); x.stroke();
      if (i % 2 === 0) { x.fillStyle = 'rgba(132,96,52,.9)'; x.beginPath(); x.ellipse(px + bend, py - h - 3, 1.8, 4.5, bend * 0.04, 0, 6.283); x.fill(); }
      else { x.strokeStyle = 'rgba(70,100,52,.7)'; x.beginPath(); x.moveTo(px, py - h * 0.3); x.quadraticCurveTo(px + 7, py - h * 0.45, px + 10, py - h * 0.2); x.stroke(); }
    }
  }
  // 林子：两三团树冠，墨线勾边，亮面点一点
  function crowns(x, X, Y, k, big) {
    const cs = big ? [[0.5, 0.35, 0.62]] : [[0.18 + hsh(k, 1, 11) * 0.3, 0.3 + hsh(k, 2, 11) * 0.35, 0.3 + hsh(k, 3, 11) * 0.14], [0.55 + hsh(k, 4, 11) * 0.3, 0.35 + hsh(k, 5, 11) * 0.35, 0.3 + hsh(k, 6, 11) * 0.16]].concat(hsh(k, 7, 11) < 0.6 ? [[0.3 + hsh(k, 8, 11) * 0.4, 0.05 + hsh(k, 9, 11) * 0.25, 0.26 + hsh(k, 10, 11) * 0.12]] : []);
    for (const [ax, ay, r] of cs) {
      const cx = X + TT * ax + (hsh(k, ax * 9, 5) - 0.5) * 6, cy = Y + TT * ay, R = TT * r * (0.9 + hsh(k, ay * 9, 6) * 0.25);
      x.fillStyle = 'rgba(43,33,24,.18)'; x.beginPath(); x.ellipse(cx + 3, cy + R * 0.7, R * 0.9, R * 0.35, 0, 0, 6.283); x.fill();
      const g = x.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.1, cx, cy, R); g.addColorStop(0, big ? '#7fae68' : '#6f9e5a'); g.addColorStop(1, big ? '#2f5a36' : '#2f5634');
      x.fillStyle = g; x.beginPath();
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, rr = R * (0.8 + hsh(k, i, 7) * 0.25); x.arc(cx + Math.cos(a) * R * 0.35, cy + Math.sin(a) * R * 0.3, rr * 0.62, 0, 6.283); }
      x.fill(); x.strokeStyle = 'rgba(30,40,24,.75)'; x.lineWidth = 1.3; x.stroke();
      x.fillStyle = 'rgba(30,48,30,.5)'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(cx + (hsh(k, i, 8) - 0.5) * R, cy + (hsh(k, i, 9) - 0.3) * R * 0.6, 1.6, 0, 6.283); x.fill(); }
    }
    if (big) { x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(X + TT * 0.5, Y + TT * 0.98); x.lineTo(X + TT * 0.52, Y + TT * 0.6); x.stroke(); }
  }
  // 名山大川的插画
  function markArt(x, mk, z) {
    const X = mk.x * TT, Y = mk.y * TT;
    x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
    if (mk.k !== 'whirl' && mk.k !== 'bath') { x.translate(X, Y + TT * 0.4); x.scale(1.5, 1.5); x.translate(-X, -Y - TT * 0.4); }   // 名山画大一点
    const ink = (w, a) => { x.strokeStyle = `rgba(43,33,24,${a || 0.9})`; x.lineWidth = w; };
    if (mk.k === 'zhaoyao') {   // 招摇之山：一座山，山上迷穀开着四照的花，山脚一丛祝余
      mountain(x, X, Y - TT * 0.2, TT * 1.8, TT * 1.5, '火', 0.5, true);
      const fx = X + TT * 0.15, fy = Y - TT * 1.2; ink(2.4); x.beginPath(); x.moveTo(fx, fy + TT * 0.7); x.lineTo(fx, fy); x.stroke();
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, px = fx + Math.cos(a) * 12, py = fy - 4 + Math.sin(a) * 8; x.fillStyle = '#e8902a'; x.beginPath(); x.arc(px, py, 4, 0, 6.283); x.fill(); x.strokeStyle = 'rgba(255,220,120,.85)'; x.lineWidth = 1; for (let j = 0; j < 4; j++) { const b = j * 1.57; x.beginPath(); x.moveTo(px + Math.cos(b) * 5, py + Math.sin(b) * 5); x.lineTo(px + Math.cos(b) * 9, py + Math.sin(b) * 9); x.stroke(); } }
      x.strokeStyle = '#3e7a44'; x.lineWidth = 2; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(X - TT * 0.6 + i * 5, Y + TT * 0.5); x.lineTo(X - TT * 0.62 + i * 6, Y + TT * 0.15); x.stroke(); } x.fillStyle = '#5a8ad0'; x.beginPath(); x.arc(X - TT * 0.5, Y + TT * 0.12, 3, 0, 6.283); x.fill();
    } else if (mk.k === 'feast') {   // 青丘：一座青绿的小丘，上头一群灌灌
      mountain(x, X, Y + TT * 0.1, TT * 2.2, TT * 1.0, '木', 0.45, true);
      ink(1.8); for (let i = 0; i < 6; i++) { const bx = X - TT * 0.8 + i * TT * 0.32, by = Y - TT * 1.2 - (i % 2) * 8; x.beginPath(); x.moveTo(bx - 6, by); x.quadraticCurveTo(bx - 2, by - 5, bx, by); x.quadraticCurveTo(bx + 2, by - 5, bx + 6, by); x.stroke(); }
    } else if (mk.k === 'bath') {   // 汤谷：一池热汤冒白气，池边一棵扶桑，枝上挂着太阳
      ink(2); x.strokeStyle = 'rgba(255,255,255,.75)'; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(X + i * 12, Y - 4); x.bezierCurveTo(X + i * 12 - 6, Y - 14, X + i * 12 + 6, Y - 22, X + i * 12, Y - 32); x.stroke(); }
      const tx = X + TT * 1.4, ty = Y + TT * 0.6; ink(4); x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(tx - 6, ty - TT, tx + 2, ty - TT * 2); x.stroke();
      ink(2.2); for (let i = 0; i < 4; i++) { const by = ty - TT * (0.7 + i * 0.35), d = i % 2 ? 1 : -1; x.beginPath(); x.moveTo(tx, by); x.quadraticCurveTo(tx + d * 14, by - 8, tx + d * 26, by - 4); x.stroke(); x.fillStyle = '#c8401e'; x.beginPath(); x.arc(tx + d * 26, by - 6, 5.5, 0, 6.283); x.fill(); }
      x.fillStyle = '#d84a20'; x.beginPath(); x.arc(tx + 2, ty - TT * 2.15, 7, 0, 6.283); x.fill();
    } else if (mk.k === 'peace') {   // 丹穴之山：一座丹红的山，山腰一个洞，洞口站着凤皇
      mountain(x, X, Y - TT * 0.1, TT * 2.0, TT * 1.6, '火', 0.55, true);
      x.fillStyle = '#2b2118'; x.beginPath(); x.ellipse(X, Y - TT * 0.4, 9, 12, 0, Math.PI, 0); x.lineTo(X + 9, Y - TT * 0.25); x.lineTo(X - 9, Y - TT * 0.25); x.fill();
      const px = X + TT * 0.6, py = Y - TT * 0.95, cols = ['#c8401e', '#e8b02a', '#3a8a5a', '#2a5a9a', '#f4ecd8'];
      for (let i = 0; i < 5; i++) { x.strokeStyle = cols[i]; x.lineWidth = 2.4; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 16 + i * 3, py + 4 + i * 3, px + 28 + i * 2, py + 14 + i * 4); x.stroke(); }
      x.fillStyle = '#c8401e'; x.beginPath(); x.ellipse(px, py, 8, 6, -0.3, 0, 6.283); x.fill(); ink(1.4); x.stroke(); x.fillStyle = '#e8b02a'; x.beginPath(); x.moveTo(px - 8, py - 2); x.lineTo(px - 14, py); x.lineTo(px - 8, py + 1); x.fill(); x.fillStyle = '#c8401e'; x.beginPath(); x.moveTo(px - 4, py - 5); x.lineTo(px - 2, py - 12); x.lineTo(px + 1, py - 5); x.fill();
    } else if (mk.k === 'climb') {   // 建木：一根直上直下、百仞无枝的大树，顶上一蓬叶子，挂着黄果
      const top = Y - TT * 3.2; ink(5); x.beginPath(); x.moveTo(X, Y + TT * 0.4); x.lineTo(X + 2, top + TT * 0.4); x.stroke(); x.strokeStyle = '#7a5a3a'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(X, Y + TT * 0.35); x.lineTo(X + 2, top + TT * 0.45); x.stroke();
      crowns(x, X - TT * 0.5, top - TT * 0.3, 77, true);
      x.fillStyle = '#e8c02a'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(X - 14 + i * 7, top + 4 + (i % 2) * 6, 3.4, 0, 6.283); x.fill(); }
      x.fillStyle = '#5a3a7a'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(X - 10 + i * 8, top - 8 - (i % 2) * 5, 2.6, 0, 6.283); x.fill(); }
    } else if (mk.k === 'clock') {   // 钟山：一座黑山，山上盘着烛龙，一只竖着的红眼
      mountain(x, X, Y - TT * 0.1, TT * 2.0, TT * 1.7, '水', 0.5, true);
      x.strokeStyle = '#b8321e'; x.lineWidth = 6; x.beginPath(); x.moveTo(X - TT * 0.9, Y - TT * 0.3); x.bezierCurveTo(X - TT * 0.4, Y - TT * 1.4, X + TT * 0.6, Y - TT * 0.2, X + TT * 0.5, Y - TT * 1.3); x.stroke(); ink(1.4); x.stroke();
      x.fillStyle = '#e8d8b8'; x.beginPath(); x.ellipse(X + TT * 0.5, Y - TT * 1.42, 8, 7, 0, 0, 6.283); x.fill(); ink(1.4); x.stroke();
      x.fillStyle = '#c8201e'; x.beginPath(); x.ellipse(X + TT * 0.5, Y - TT * 1.42, 2.2, 5.5, 0, 0, 6.283); x.fill();
    } else if (mk.k === 'undying' && mk.id === 'kunlun') {   // 昆仑：城里一棵不死树，结着金果
      ink(3.5); x.beginPath(); x.moveTo(X, Y + TT * 0.35); x.lineTo(X, Y - TT * 0.4); x.stroke();
      crowns(x, X - TT * 0.5, Y - TT * 1.1, 91, true);
      x.fillStyle = '#f0c02a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(X - 16 + i * 6.5, Y - TT * 0.85 + (i % 2) * 7, 3.2, 0, 6.283); x.fill(); }
    } else if (mk.k === 'undying') {   // 蓬莱：海上仙山，一座小亭，一缕云
      mountain(x, X - TT * 0.3, Y + TT * 0.1, TT * 1.6, TT * 1.3, '木', 0.4, true);
      const px = X + TT * 0.6, py = Y + TT * 0.1; x.fillStyle = '#b8321e'; x.fillRect(px - 10, py - 18, 3, 16); x.fillRect(px + 7, py - 18, 3, 16);
      x.fillStyle = '#2b4a3a'; x.beginPath(); x.moveTo(px - 18, py - 18); x.quadraticCurveTo(px, py - 34, px + 18, py - 18); x.closePath(); x.fill(); ink(1.4); x.stroke();
      cloud(x, X - TT * 0.2, Y - TT * 1.6, 12, 'rgba(110,128,146,.7)', 'rgba(246,240,226,.95)');
    } else if (mk.k === 'eggs') {   // 沃之野：一片开花的草野，一个鸟窝，一滴甘露
      for (let i = 0; i < 14; i++) { const px = X + (hsh(i, 1, 3) - 0.5) * TT * 2.6, py = Y + (hsh(i, 2, 3) - 0.5) * TT * 1.8; x.fillStyle = ['#e86a8a', '#f0c02a', '#f4f0e0'][i % 3]; x.beginPath(); x.arc(px, py, 3, 0, 6.283); x.fill(); }
      x.strokeStyle = '#7a5a2a'; x.lineWidth = 2.4; x.beginPath(); x.ellipse(X, Y + 6, 16, 7, 0, 0, Math.PI); x.stroke(); for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(X - 14 + i * 7, Y + 4); x.lineTo(X - 8 + i * 7, Y + 11); x.stroke(); }
      x.fillStyle = '#8ad0e8'; x.beginPath(); x.moveTo(X + TT * 0.8, Y - TT * 0.6); x.quadraticCurveTo(X + TT * 0.8 + 8, Y - TT * 0.3, X + TT * 0.8, Y - TT * 0.25); x.quadraticCurveTo(X + TT * 0.8 - 8, Y - TT * 0.3, X + TT * 0.8, Y - TT * 0.6); x.fill(); ink(1.2); x.stroke();
    } else if (mk.k === 'whirl') {   // 大壑：海上一个大漩涡
      for (let i = 0; i < 4; i++) { x.strokeStyle = `rgba(20,40,64,${0.75 - i * 0.12})`; x.lineWidth = 3 - i * 0.5; x.beginPath(); for (let a = 0; a < 9.4; a += 0.2) { const r = 4 + a * (TT * 0.13) + i * 4; const px = X + Math.cos(a + i * 1.57) * r, py = Y + Math.sin(a + i * 1.57) * r * 0.7; if (a === 0) x.moveTo(px, py); else x.lineTo(px, py); } x.stroke(); }
      x.fillStyle = 'rgba(10,20,34,.85)'; x.beginPath(); x.ellipse(X, Y, 7, 5, 0, 0, 6.283); x.fill();
    }
    x.restore();
  }
  function markLabel(x, mk, name) {
    const X = mk.x * TT, Y = mk.y * TT + TT * 1.25, fs = 24;
    x.save(); x.font = `400 ${fs}px "Ma Shan Zheng","Noto Serif SC",serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    const w = x.measureText(name).width + 18;
    x.fillStyle = 'rgba(243,234,212,.95)'; x.fillRect(X - w / 2, Y - 14, w, 28); x.strokeStyle = 'rgba(43,33,24,.85)'; x.lineWidth = 1.5; x.strokeRect(X - w / 2 + 0.5, Y - 13.5, w - 1, 27);
    x.fillStyle = '#2b2118'; x.fillText(name, X, Y + 1);
    x.fillStyle = 'rgba(178,52,30,.9)'; x.fillRect(X + w / 2 - 4, Y - 18, 10, 10);
    x.restore();
  }
  function terrain(G) {
    const S = G.S, n = S.n, K = S.stage, c = mk(n * TT, n * TT), x = c.getContext('2d');
    const zc = (px, py) => G.zoneAt(Math.max(0, Math.min(n - 1, px)), Math.max(0, Math.min(n - 1, py)));
    const T = (tx, ty) => G.tile(tx, ty), D = (tx, ty) => S.deco[ty * n + tx] || 0;
    const cellsOf = f => { const out = []; for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) if (f(T(tx, ty), tx, ty)) out.push([tx, ty]); return out; };
    // 1. 纸 + 五方淡彩 + 这一蜕的底色：低分辨率算颜色，放大时自然晕开
    const q = 4, wc = mk(n * q, n * q), wx = wc.getContext('2d'), im = wx.createImageData(n * q, n * q), Dd = im.data, sg = STG[K];
    const samp = [[0, 0], [1.8, 0], [-1.8, 0], [0, 1.8], [0, -1.8], [1.3, 1.3], [-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3]];
    for (let py = 0; py < n * q; py++) for (let px = 0; px < n * q; px++) {
      const wx0 = (px + 0.5) / q, wy0 = (py + 0.5) / q;
      let r = 0, g = 0, b = 0;
      for (const [dx, dy] of samp) { const cc = ZW[zc(wx0 + dx, wy0 + dy)]; r += cc[0]; g += cc[1]; b += cc[2]; }
      r /= samp.length; g /= samp.length; b /= samp.length;
      const a = (K === 4 ? 0.36 : 0.26) + vnoise(wx0 * 0.35, wy0 * 0.35, 4) * 0.26, st = vnoise(wx0 * 0.12, wy0 * 0.12, 11) > 0.72 ? 0.06 : 0;
      let R2 = PAPER[0] * (1 - a) + r * a, G2 = PAPER[1] * (1 - a) + g * a, B2 = PAPER[2] * (1 - a) + b * a;
      if (sg[3]) { R2 = R2 * (1 - sg[3]) + sg[0] * sg[3]; G2 = G2 * (1 - sg[3]) + sg[1] * sg[3]; B2 = B2 * (1 - sg[3]) + sg[2] * sg[3]; }
      const i = (py * n * q + px) * 4;
      Dd[i] = R2 * (1 - st); Dd[i + 1] = G2 * (1 - st); Dd[i + 2] = B2 * (1 - st * 1.6); Dd[i + 3] = 255;
    }
    wx.putImageData(im, 0, 0);
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(wc, 0, 0, n * TT, n * TT);
    x.fillStyle = x.createPattern(grain(), 'repeat'); x.fillRect(0, 0, n * TT, n * TT);
    // 2. 地上的小笔触：苔点、草、碎石、芦苇
    x.lineCap = 'round';
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) {
      if (T(tx, ty) !== G.T_FLOOR) continue;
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
      if (K === 3 && hsh(tx, ty, 50) < 0.06) { const px = X + TT * 0.3 + hsh(tx, ty, 51) * TT * 0.4, py = Y + TT * 0.7; x.fillStyle = '#c8502e'; x.beginPath(); x.ellipse(px, py - 4, 5, 3.5, 0, Math.PI, 0); x.fill(); x.fillStyle = '#f0e6d0'; x.fillRect(px - 1.2, py - 4, 2.4, 5); }   // 青山：林边的菌子
      if (K === 4 && G.zoneAt(tx, ty) === '金' && hsh(tx, ty, 52) < 0.5) { x.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(X + hsh(tx, ty, 53 + k) * TT, Y + hsh(tx, ty, 57 + k) * TT, 1.6, 0, 6.283); x.fill(); } }   // 雪点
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
    x.restore(); void ok;
    // 4. 平的地貌：烂泥／流沙、冰、赤水（一块一块连成片，墨线勾边）
    const sand = cellsOf(t => t === G.T_SAND), ice = cellsOf(t => t === G.T_ICE), lava = cellsOf(t => t === G.T_LAVA);
    if (sand.length) {
      roundUnion(x, sand, -4); x.fillStyle = K === 4 ? 'rgba(222,186,104,.92)' : 'rgba(126,98,60,.62)'; x.fill();
      x.strokeStyle = K === 4 ? 'rgba(140,100,40,.55)' : 'rgba(60,44,24,.4)'; x.lineWidth = 1.3;
      for (const [tx, ty] of sand) { const X = tx * TT + TT / 2, Y = ty * TT + TT / 2; if (K === 4) { for (let k = 1; k <= 3; k++) { x.beginPath(); x.ellipse(X, Y, k * 6, k * 3.5, 0, 0.3, 2.8); x.stroke(); } } else { x.fillStyle = 'rgba(50,36,20,.45)'; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(X + (hsh(tx, ty, 60 + k) - 0.5) * TT * 0.8, Y + (hsh(tx, ty, 65 + k) - 0.5) * TT * 0.8, 1.4 + hsh(tx, ty, 70 + k) * 1.4, 0, 6.283); x.fill(); } } }
    }
    if (ice.length) {
      roundUnion(x, ice, -3); const g = x.createLinearGradient(0, 0, 0, n * TT); g.addColorStop(0, '#e8f2f4'); g.addColorStop(1, '#cfe2ea'); x.fillStyle = g; x.fill();
      x.strokeStyle = 'rgba(70,110,130,.55)'; x.lineWidth = 1.6; x.stroke();
      for (const [tx, ty] of ice) { const X = tx * TT, Y = ty * TT; x.strokeStyle = 'rgba(80,120,140,.45)'; x.lineWidth = 1; x.beginPath(); x.moveTo(X + hsh(tx, ty, 71) * TT, Y + 6); x.lineTo(X + TT * 0.5, Y + TT * 0.5); x.lineTo(X + hsh(tx, ty, 72) * TT, Y + TT - 4); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X + 8, Y + TT * 0.3); x.lineTo(X + 18, Y + TT * 0.22); x.stroke(); }
    }
    if (lava.length) {
      roundUnion(x, lava, 1); x.fillStyle = 'rgba(43,33,24,.85)'; x.fill();
      roundUnion(x, lava, -2); const g = x.createRadialGradient(n * TT / 2, n * TT, 10, n * TT / 2, n * TT, n * TT); g.addColorStop(0, '#e05a22'); g.addColorStop(1, '#a8301a'); x.fillStyle = g; x.fill();
      for (const [tx, ty] of lava) { const X = tx * TT, Y = ty * TT; x.fillStyle = 'rgba(70,20,10,.55)'; x.beginPath(); x.ellipse(X + hsh(tx, ty, 73) * TT, Y + hsh(tx, ty, 74) * TT, 8, 5, hsh(tx, ty, 75) * 3, 0, 6.283); x.fill(); x.strokeStyle = 'rgba(255,200,80,.85)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X + 6, Y + TT * 0.6); x.quadraticCurveTo(X + TT * 0.4, Y + TT * 0.4, X + TT - 6, Y + TT * 0.55); x.stroke(); }
    }
    // 5. 水：先描一圈墨边，再铺石青，水里画鱼鳞水纹。河也是水
    const water = [], spring = [];
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) { const t = T(tx, ty); if (t === G.T_WATER || t === G.T_DEEP || t === G.T_RIVER) water.push([tx, ty]); else if (t === G.T_SPRING) spring.push([tx, ty]); }
    if (K === 5) { roundUnion(x, water, 7); x.fillStyle = 'rgba(232,212,160,.95)'; x.fill(); }   // 岛边一圈沙滩
    const blob = (ctx2, pad) => { roundUnion(ctx2, water, pad); ctx2.fill(); };
    if (water.length) {
      x.fillStyle = 'rgba(43,33,24,.85)'; blob(x, 2.5);
      const w2 = mk(n * TT, n * TT), y2 = w2.getContext('2d');
      y2.fillStyle = '#a3c0c8'; blob(y2, 0);
      y2.globalCompositeOperation = 'source-atop';
      y2.fillStyle = 'rgba(60,100,130,.18)'; y2.fillRect(0, 0, n * TT, n * TT);
      y2.strokeStyle = 'rgba(34,66,92,.3)'; y2.lineWidth = 1.2; y2.lineCap = 'round';
      const sx = TT * 0.42, sy = TT * 0.24;
      for (let r = 0, yy = sy; yy < n * TT + sy; yy += sy, r++) for (let xx = (r % 2) * sx / 2; xx < n * TT + sx; xx += sx) {
        y2.beginPath(); y2.arc(xx, yy, sx * 0.48, Math.PI * 1.05, Math.PI * 1.95); y2.stroke();
        y2.beginPath(); y2.arc(xx, yy, sx * 0.26, Math.PI * 1.15, Math.PI * 1.85); y2.stroke();
      }
      y2.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < water.length / 2; i++) { const [tx, ty] = water[(i * 7) % water.length]; y2.fillRect(tx * TT + 8 + hsh(tx, ty, 61) * 20, ty * TT + 10 + hsh(tx, ty, 62) * 20, 10, 2); }
      x.drawImage(w2, 0, 0);
      for (const [tx, ty] of water) {
        const t = T(tx, ty), d = D(tx, ty), X = tx * TT, Y = ty * TT;
        if (t === G.T_DEEP) { x.fillStyle = 'rgba(20,44,70,.34)'; x.fillRect(X, Y, TT, TT); }

        if (t === G.T_RIVER) {   // 河：顺着水流几道墨线；瀑布一片白
          const f = S.flow && S.flow[ty * n + tx];
          if (d === 1) { x.fillStyle = 'rgba(250,250,245,.85)'; x.fillRect(X + 2, Y, TT - 4, TT); x.strokeStyle = 'rgba(120,150,170,.8)'; x.lineWidth = 1.4; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(X + 6 + k * 11, Y + 2); x.lineTo(X + 4 + k * 11, Y + TT - 2); x.stroke(); } }
          else if (f) { const DIR8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], [fx, fy] = DIR8[f - 1], k = Math.hypot(fx, fy); x.strokeStyle = 'rgba(30,60,84,.42)'; x.lineWidth = 1.6; for (let j = 0; j < 2; j++) { const cx2 = X + TT * (0.3 + 0.4 * hsh(tx, ty, 80 + j)), cy2 = Y + TT * (0.3 + 0.4 * hsh(tx, ty, 82 + j)); x.beginPath(); x.moveTo(cx2 - fx / k * 9, cy2 - fy / k * 9); x.lineTo(cx2 + fx / k * 9, cy2 + fy / k * 9); x.stroke(); } }
        }
      }
      const blk = water.filter(([tx, ty]) => T(tx, ty) === G.T_WATER && D(tx, ty) === 2), hot = water.filter(([tx, ty]) => T(tx, ty) === G.T_WATER && D(tx, ty) === 3);
      if (blk.length) { roundUnion(x, blk, -1); x.fillStyle = 'rgba(20,24,34,.55)'; x.fill(); }   // 黑水
      if (hot.length) { roundUnion(x, hot, -1); const hg = x.createRadialGradient(hot[0][0] * TT + TT, hot[0][1] * TT + TT, 4, hot[0][0] * TT + TT, hot[0][1] * TT + TT, TT * 1.6); hg.addColorStop(0, 'rgba(250,200,130,.9)'); hg.addColorStop(1, 'rgba(226,120,70,.8)'); x.fillStyle = hg; x.fill(); }   // 汤谷的热汤
      if (K <= 2) for (const [tx, ty] of water) {   // 荷叶，偶尔一朵荷花
        if (T(tx, ty) !== G.T_WATER || hsh(tx, ty, 90) > 0.32 || D(tx, ty) === 3) continue;
        const X = tx * TT + TT * (0.25 + hsh(tx, ty, 91) * 0.5), Y = ty * TT + TT * (0.25 + hsh(tx, ty, 92) * 0.5), r = TT * 0.2;
        x.fillStyle = '#6a9a5a'; x.beginPath(); x.arc(X, Y, r, 0.35, 6.0); x.lineTo(X, Y); x.closePath(); x.fill(); x.strokeStyle = 'rgba(43,33,24,.7)'; x.lineWidth = 1.2; x.stroke();
        if (hsh(tx, ty, 93) < 0.3) { x.fillStyle = '#e88aa0'; for (let k = 0; k < 5; k++) { const a = -1.57 + (k - 2) * 0.45; x.beginPath(); x.ellipse(X + r * 0.9 + Math.cos(a) * 4, Y - 4 + Math.sin(a) * 4, 2.5, 5, a + 1.57, 0, 6.283); x.fill(); } }
      }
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
    // 独木桥：横跨在河上的几块木板
    for (const [tx, ty] of cellsOf((t, tx, ty) => t === G.T_FLOOR && D(tx, ty) === 20)) {
      const X = tx * TT, Y = ty * TT;
      x.fillStyle = '#9a7448'; x.fillRect(X - 4, Y + TT * 0.28, TT + 8, TT * 0.44); x.strokeStyle = INK; x.lineWidth = 1.6; x.strokeRect(X - 4, Y + TT * 0.28, TT + 8, TT * 0.44);
      x.strokeStyle = 'rgba(43,33,24,.6)'; x.lineWidth = 1; for (let k = 1; k < 5; k++) { x.beginPath(); x.moveTo(X - 4 + k * (TT + 8) / 5, Y + TT * 0.28); x.lineTo(X - 4 + k * (TT + 8) / 5, Y + TT * 0.72); x.stroke(); }
    }
    // 6. 旧巢
    if (S.stage > 1 && S.nest) {
      const X = S.nest.x * TT + TT / 2, Y = S.nest.y * TT + TT / 2, co = ART.get('cocoon');
      x.fillStyle = 'rgba(43,33,24,.25)'; x.beginPath(); x.ellipse(X, Y + TT * 0.32, TT * 0.4, TT * 0.12, 0, 0, 6.283); x.fill();
      x.strokeStyle = 'rgba(178,52,30,.6)'; x.lineWidth = 2; x.setLineDash([5, 4]); x.beginPath(); x.ellipse(X, Y + TT * 0.1, TT * 0.62, TT * 0.42, 0, 0, 6.283); x.stroke(); x.setLineDash([]);
      if (co) { x.imageSmoothingEnabled = false; x.drawImage(co, X - TT * 0.32, Y - TT * 0.45, TT * 0.64, TT * 0.8); x.imageSmoothingEnabled = true; }
    }
    // 7. 芦苇
    const reedC = cellsOf(t => t === G.T_REED); if (reedC.length) { roundUnion(x, reedC, -6); x.fillStyle = 'rgba(120,140,70,.16)'; x.fill(); }
    for (const [tx, ty] of reedC) reeds(x, tx * TT, ty * TT, tx * 131 + ty * 7);
    // 8. 断崖：上沿一道墨线，下面一排竖着的皴，往下指的箭头
    for (const [tx, ty] of cellsOf(t => t === G.T_CLIFF)) {
      const X = tx * TT, Y = ty * TT;
      x.fillStyle = 'rgba(120,100,70,.55)'; x.fillRect(X, Y + TT * 0.35, TT, TT * 0.65);
      x.strokeStyle = INK; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X - 1, Y + TT * 0.35); x.lineTo(X + TT + 1, Y + TT * 0.35); x.stroke();
      x.lineWidth = 1.2; x.strokeStyle = 'rgba(43,33,24,.65)'; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(X + 5 + k * 9, Y + TT * 0.4); x.lineTo(X + 3 + k * 9, Y + TT * 0.92); x.stroke(); }
      x.strokeStyle = 'rgba(178,52,30,.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X + TT * 0.36, Y + TT * 0.08); x.lineTo(X + TT * 0.5, Y + TT * 0.24); x.lineTo(X + TT * 0.64, Y + TT * 0.08); x.stroke();
    }
    const woodC = cellsOf(t => t === G.T_WOOD); if (woodC.length) { roundUnion(x, woodC, 2); x.fillStyle = 'rgba(40,70,40,.32)'; x.fill(); }   // 林下一层暗绿，把一棵棵树连成一片林子
    // 9. 立着的东西（山、松、古树、林子、昆仑城墙、名山）从上往下一层层叠，前面的压住后面的
    const tall = [];
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) { const t = T(tx, ty); if (t === G.T_WALL || t === G.T_WOOD || (t === G.T_FLOOR && D(tx, ty) === 41)) tall.push([ty + 1, 'tile', tx, ty]); }
    for (const mk of S.marks || []) tall.push([mk.y + 0.4, 'mark', mk]);
    tall.sort((a, b) => a[0] - b[0]);
    for (const it of tall) {
      if (it[1] === 'mark') { markArt(x, it[2], G.zoneAt(it[2].x, it[2].y)); continue; }
      const tx = it[2], ty = it[3], t = T(tx, ty), d = D(tx, ty), z = G.zoneAt(tx, ty), X = tx * TT, Y = ty * TT, k = hsh(tx, ty, 90);
      if (t === G.T_WOOD) { crowns(x, X, Y, tx * 97 + ty * 13); continue; }   // 林子下面先铺了一层暗绿（见下）
      if (d === 30) { crowns(x, X, Y - TT * 0.35, tx * 31 + ty, true); continue; }   // 古树
      if (d === 40 || d === 41) {   // 昆仑城墙：白玉的墙，上面一排垛口；门洞
        if (d === 41) { x.fillStyle = 'rgba(43,33,24,.85)'; x.beginPath(); x.moveTo(X + 6, Y + TT); x.lineTo(X + 6, Y + TT * 0.35); x.quadraticCurveTo(X + TT / 2, Y + TT * 0.05, X + TT - 6, Y + TT * 0.35); x.lineTo(X + TT - 6, Y + TT); x.fill(); continue; }
        x.fillStyle = '#e8e4d8'; x.fillRect(X, Y + TT * 0.15, TT, TT * 0.85); x.strokeStyle = INK; x.lineWidth = 2; x.strokeRect(X + 1, Y + TT * 0.15, TT - 2, TT * 0.85);
        x.fillStyle = '#e8e4d8'; for (let j = 0; j < 3; j++) { x.fillRect(X + 3 + j * 15, Y + 2, 9, TT * 0.16); x.strokeRect(X + 3 + j * 15, Y + 2, 9, TT * 0.16); }
        x.strokeStyle = 'rgba(43,33,24,.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(X, Y + TT * 0.55); x.lineTo(X + TT, Y + TT * 0.55); x.stroke(); continue;
      }
      const edge = Math.min(tx, ty, n - 1 - tx, n - 1 - ty) === 0;
      if (!edge && z === '木' && k < 0.45) { pine(x, X + TT * 0.3, Y + TT * 0.95, TT * 0.9); pine(x, X + TT * 0.72, Y + TT * 0.92, TT * 0.75); continue; }
      const h = TT * (edge ? 1.1 + k * 0.3 : 0.9 + k * 0.3) * (K === 4 && !edge ? 1.25 : 1), w = TT * (1.02 + hsh(tx, ty, 91) * 0.14);
      x.fillStyle = 'rgba(43,33,24,.16)'; x.beginPath(); x.ellipse(X + TT / 2, Y + TT * 0.94, w * 0.5, TT * 0.12, 0, 0, 6.283); x.fill();
      mountain(x, X + TT / 2, Y + TT * 0.97, w, h, z, k, edge);
    }
    // 10. 名山的名字（压在最上面）
    for (const mk of S.marks || []) markLabel(x, mk, (typeof MARKS !== 'undefined' && MARKS[mk.id] ? MARKS[mk.id].n : mk.id));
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
