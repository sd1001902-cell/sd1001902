/* ================= 契斗：法术、兵刃、伏的画（每张单独一幅） =================
   200×282 的竖画，放进拱形（法术）或盾形（兵刃）的框里，底下 50 来像素压牌名。
   画法统一成漆画：各职业一种深色漆地，铺一层淡金云气纹，主体放大、背后一团光，矿物色（朱砂、石青、石绿、藤黄、铅白）加金线。 */
const SPART = (() => {
  const W = 200, H = 282, INK = '#1c1915', GOLD = '#e2c070', GOLDD = '#a8822e';
  // 漆地：上色、下色、光
  const T = { huo: ['#52180c', '#150604', '#ff9a42'], yu: ['#123450', '#050d16', '#8ccaf2'], gu: ['#30194e', '#0b0614', '#c6a6ff'], wu: ['#3e2c12', '#110b04', '#f2c870'],
    ri: ['#5c2408', '#180804', '#ffd27a'], wux: ['#163220', '#050d07', '#a4d890'], she: ['#12352f', '#05110f', '#b0e4cc'], shou: ['#2e3214', '#0b0d04', '#dce48e'], n: ['#30231a', '#0e0a06', '#f0d8a0'] };
  let SEED = 7; const R = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; }, rr = (a, b) => a + R() * (b - a);
  const hexA = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
  const path = (P, close) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (close) c.closePath(); };
  const rot = (P, x, y, a, s = 1) => P.map(([px, py]) => [x + (px * Math.cos(a) - py * Math.sin(a)) * s, y + (px * Math.sin(a) + py * Math.cos(a)) * s]);

  /* ---------- 云气纹：一笔长尾，尾端卷成一个钩 ---------- */
  function scrollPts(L, dir = 1, k = 1.6) {
    const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14; P.push([u * L, -Math.sin(u * Math.PI) * L * .1 * dir]); }
    const [ex, ey] = P[P.length - 1], r0 = L * .2;
    for (let i = 1; i <= 22; i++) { const u = i / 22, th = Math.PI / 2 - u * Math.PI * k, r = r0 * (1 - u * .62); P.push([ex + r * Math.cos(th), ey - r0 * dir + r * Math.sin(th) * dir]); }
    return P;
  }
  function scroll(x, y, L, a, col, w, dir = 1, k) { const P = rot(scrollPts(L, dir, k), x, y, a); brushP(P, u => w * (.35 + .65 * Math.sin(Math.min(1, u * 1.5) * Math.PI / 2)) * (1 - u * .55), col); }
  // 漆地
  function bg(t, o = {}) {
    const [a, b, l] = T[t] || T.n; c.fillStyle = lgrad(0, 0, 0, H, [[0, a], [1, b]]); c.fillRect(0, 0, W, H);
    glow(o.lx != null ? o.lx : 100, o.ly != null ? o.ly : 118, o.lr || 140, hexA(l, o.li != null ? o.li + .08 : .42));
    c.globalAlpha = o.pat != null ? o.pat : .13; for (let i = 0; i < 8; i++) { const d = R() < .5 ? 1 : -1; scroll(rr(-30, W - 20), rr(14, H - 50), rr(30, 52), rr(-.5, .5), '#e0b860', rr(2, 3.4), d); } c.globalAlpha = 1;
    for (let i = 0; i < 300; i++) { c.fillStyle = R() < .5 ? 'rgba(255,236,200,.05)' : 'rgba(0,0,0,.14)'; c.fillRect(R() * W, R() * H, 1.2, 1.2); }
  }
  // 收尾：四角压暗、底下压暗好放名字、一道金线
  function fin() {
    c.fillStyle = rgrad(W / 2, H * .42, H * .3, H * .8, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]); c.fillRect(0, 0, W, H);
    c.fillStyle = lgrad(0, H - 80, 0, H, [[0, 'rgba(6,3,2,0)'], [1, 'rgba(6,3,2,.8)']]); c.fillRect(0, H - 80, W, 80);
  }
  const shine = (x, y, r, col, a = .5) => glow(x, y, r, hexA(col, a));
  function sparks(x, y, n, r, col = '#ffd070', s = 1) { for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.pow(R(), .7) * r; c.globalAlpha = .45 + R() * .55; c.fillStyle = col; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * .85, (.7 + R() * 1.6) * s, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  function ring(x, y, r, col, w = 1.2, sy = 1) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, r, r * sy, 0, 0, TAU); c.stroke(); }

  /* ---------- 火 ---------- */
  // 一团火：几条火舌，外朱砂、中橙、芯米白；顶上卷出火焰纹
  function fire(x, y, h, w, o = {}) {
    const lean = o.lean || 0, n = o.n || 5, pal = o.pal || ['#b8240e', '#ee6a1e', '#ffb43c', '#fff2c0'];
    if (!o.noGlow) shine(x + lean * .3, y - h * .45, h * .95, '#ff7a28', .42);
    const S = SEED; pal.forEach((col, li) => { SEED = S; const k = 1 - li * .2, hh = h * k, ww = w * k * (1 - li * .06);
      c.fillStyle = li === 0 ? lgrad(0, y - hh, 0, y, [[0, col], [1, '#7a1406']]) : col; c.beginPath(); c.moveTo(x - ww / 2, y);
      for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, mx = x - ww / 2 + ww * (u0 + u1) / 2, mid = 1 - Math.abs((u0 + u1) / 2 - .5) * 1.5, th = hh * (.45 + .55 * mid) * (.8 + R() * .3), tx = mx + lean * mid + (R() - .5) * ww * .14;
        c.quadraticCurveTo(x - ww / 2 + ww * u0 + ww * .05, y - th * .55, tx, y - th); c.quadraticCurveTo(x - ww / 2 + ww * u1 - ww * .02, y - th * .42, x - ww / 2 + ww * u1, y - (i < n - 1 ? th * .3 * (1 - mid * .2) : 0)); }
      c.quadraticCurveTo(x, y + hh * .06, x - ww / 2, y); c.fill(); }); SEED = S + 1;
    if (!o.noWisp) for (let i = 0; i < (o.wisp || 3); i++) { c.globalAlpha = .85; scroll(x + rr(-w * .4, w * .25), y - h * rr(.75, 1.05), rr(10, 16) * h / 80, -Math.PI / 2 + rr(-.5, .5), i % 2 ? '#ffb43c' : '#ee6a1e', 2.4 * Math.min(1.4, h / 80), R() < .5 ? 1 : -1); } c.globalAlpha = 1;
  }
  function ember(x, y, r) { c.fillStyle = rgrad(x, y, 0, r, [[0, '#fff2c0'], [.35, '#ffb43c'], [1, 'rgba(200,40,10,0)']]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  // 木柴、钻木的木棍
  function log(x, y, len, a, wd = 9) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = lgrad(0, -wd / 2, 0, wd / 2, [[0, '#8a5a2c'], [.45, '#b8844a'], [1, '#3a2210']]); c.fillRect(-len / 2, -wd / 2, len, wd); c.fillStyle = '#d8a868'; c.beginPath(); c.ellipse(len / 2, 0, 2.4, wd / 2, 0, 0, TAU); c.fill(); c.strokeStyle = '#7a4a20'; c.lineWidth = .7; ring(len / 2, 0, 1.2, '#7a4a20', .6); c.strokeStyle = 'rgba(40,20,8,.5)'; c.lineWidth = .8; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-len / 2 + 6 + i * len / 3, -wd * .3); c.lineTo(-len / 2 + 14 + i * len / 3, -wd * .3); c.stroke(); } c.restore(); }

  /* ---------- 山、地、水 ---------- */
  // 一道山脊，下面填满；mist 给一层雾
  function ridge(y, amp, col, o = {}) { const n = o.n || 9; c.fillStyle = col; c.beginPath(); c.moveTo(-5, H + 5); let yy = y; c.lineTo(-5, yy);
    for (let i = 0; i <= n; i++) { const x = -5 + (W + 10) * i / n, py = y - Math.abs(Math.sin(i * 1.7 + (o.ph || 0))) * amp * rr(.6, 1); c.quadraticCurveTo(x - (W / n) * .5, (yy + py) / 2 - amp * .25 * R(), x, py); yy = py; }
    c.lineTo(W + 5, H + 5); c.fill(); if (o.mist) { c.fillStyle = lgrad(0, y - amp * .3, 0, y + 30, [[0, 'rgba(255,250,235,0)'], [1, hexA(o.mist, .28)]]); c.fillRect(0, y - amp * .3, W, 34); } }
  function peak(x, base, w, h, col, o = {}) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, base); c.quadraticCurveTo(x - w * .22, base - h * .55, x - w * .04, base - h); c.lineTo(x + w * .04, base - h * .97); c.quadraticCurveTo(x + w * .24, base - h * .5, x + w / 2, base); c.fill();
    if (o.line) { c.strokeStyle = o.line; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - w * .04 + i * 3, base - h + 6 + i * 4); c.quadraticCurveTo(x - w * .12 + i * 8, base - h * .5, x - w * .3 + i * 14, base - 4); c.stroke(); } } }
  // 海水江崖：一排排鱼鳞弧，顶上浪头卷
  function sea(y, cols = ['#1e4a7a', '#2a6aa0', '#e8f2f6'], rows = 4, sc = 1) {
    const [d, m, lt] = cols, rw = 26 * sc; c.fillStyle = d; c.fillRect(0, y, W, H - y);
    for (let r = 0; r < rows; r++) { const yy = y + r * 11 * sc + 6; for (let i = -1; i < W / rw + 1; i++) { const xx = i * rw + (r % 2) * rw / 2; for (let k = 0; k < 3; k++) { c.strokeStyle = k === 0 ? lt : hexA(lt, .45 - k * .1); c.lineWidth = 1.3 - k * .25; c.beginPath(); c.arc(xx, yy + 12 * sc, (12 - k * 3.6) * sc, Math.PI, 0); c.stroke(); } } }
    c.fillStyle = m; c.beginPath(); c.moveTo(-5, y + 4); for (let i = 0; i <= 6; i++) { const x = i * W / 6; c.quadraticCurveTo(x - W / 12, y - 10 * sc, x, y + 2); } c.lineTo(W + 5, y + 10); c.lineTo(-5, y + 10); c.fill();
    for (let i = 0; i < 6; i++) scroll(i * W / 6 + 6, y - 2, 16 * sc, -.3, lt, 2.2 * sc, 1, 1.8);
  }
  function waveCrest(x, y, s, col = '#2a6aa0', lt = '#eef6fa') {
    c.fillStyle = lgrad(0, y - 60 * s, 0, y + 40 * s, [[0, col], [1, '#0e2a48']]); c.beginPath(); c.moveTo(x - 80 * s, y + 40 * s); c.quadraticCurveTo(x - 70 * s, y - 30 * s, x, y - 52 * s); c.quadraticCurveTo(x + 46 * s, y - 64 * s, x + 56 * s, y - 34 * s); c.quadraticCurveTo(x + 30 * s, y - 44 * s, x + 18 * s, y - 24 * s); c.quadraticCurveTo(x + 40 * s, y - 8 * s, x + 80 * s, y + 40 * s); c.fill();
    c.strokeStyle = lt; c.lineWidth = 2.4 * s; c.beginPath(); c.moveTo(x - 70 * s, y + 10 * s); c.quadraticCurveTo(x - 56 * s, y - 34 * s, x, y - 50 * s); c.quadraticCurveTo(x + 44 * s, y - 60 * s, x + 54 * s, y - 34 * s); c.stroke();
    for (let i = 0; i < 7; i++) { const a = -Math.PI * .1 - i * .36; c.fillStyle = lt; c.beginPath(); c.arc(x + 20 * s + Math.cos(a) * 44 * s, y - 20 * s + Math.sin(a) * 40 * s, 3.4 * s, 0, TAU); c.fill(); }
    scroll(x + 36 * s, y - 40 * s, 18 * s, Math.PI * .9, lt, 2.6 * s, -1, 1.8);
  }
  function cracksAt(x0, y0, x1, y1, n, col = 'rgba(30,14,6,.8)') { c.strokeStyle = col; c.lineWidth = 1.3; for (let i = 0; i < n; i++) { let x = rr(x0, x1), y = rr(y0, y1); c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) { x += rr(-14, 14); y += rr(-4, 8); c.lineTo(x, y); } c.stroke(); } }

  /* ---------- 云、雨、冰 ---------- */
  // 祥云：几个圆团，每团里一个卷，底下一条长尾
  function cloud(x, y, s, fill = '#eef2f2', edge = '#5a7a98', tail = 1) {
    const B = [[-1.15, .12, .5], [-.55, -.32, .66], [.3, -.36, .6], [.98, .06, .5], [-.1, .14, .62]];
    if (tail) { c.globalAlpha = .9; scroll(x + (tail > 0 ? 1.1 : -1.1) * s, y + .4 * s, 1.3 * s, tail > 0 ? 0 : Math.PI, fill, .32 * s, tail > 0 ? -1 : 1, 1.7); c.globalAlpha = 1; }
    c.fillStyle = fill; B.forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); c.fill(); });
    c.fillRect(x - 1.4 * s, y + .05 * s, 2.8 * s, .55 * s);
    c.strokeStyle = edge; c.lineWidth = Math.max(1, s * .06); c.lineCap = 'round';
    B.slice(0, 4).forEach(([dx, dy, r]) => { const cx = x + dx * s, cy = y + dy * s; c.beginPath(); c.arc(cx, cy, r * s * .55, Math.PI * .15, Math.PI * 1.75); c.arc(cx + r * s * .16, cy - r * s * .04, r * s * .26, Math.PI * 1.75, Math.PI * .6, true); c.stroke(); });
    c.beginPath(); c.moveTo(x - 1.55 * s, y + .6 * s); c.lineTo(x + 1.45 * s, y + .6 * s); c.stroke();
  }
  function rain(x0, x1, y0, y1, n, col = 'rgba(170,210,240,.65)', sl = -5) { c.strokeStyle = col; c.lineWidth = 1.2; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = rr(x0, x1), y = rr(y0, y1), l = rr(8, 16); c.beginPath(); c.moveTo(x, y); c.lineTo(x + sl * l / 14, y + l); c.stroke(); } }
  // 冰晶：一块多面的冰
  function crystal(x, y, s, a = 0, col = '#bfe6fa') {
    const P = [[0, -46], [16, -18], [12, 30], [0, 44], [-13, 28], [-17, -14]], C2 = [0, 4];
    const Q = rot(P, x, y, a, s), [cx, cy] = rot([C2], x, y, a, s)[0];
    shine(x, y, 52 * s, '#9ad8ff', .35);
    for (let i = 0; i < Q.length; i++) { const A = Q[i], B = Q[(i + 1) % Q.length]; const lum = [.95, .7, .5, .38, .6, .85][i]; c.fillStyle = `rgba(${Math.round(150 + 105 * lum)},${Math.round(200 + 55 * lum)},${Math.round(230 + 25 * lum)},.95)`; c.beginPath(); c.moveTo(cx, cy); c.lineTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.2; path(Q, 1); c.stroke(); c.strokeStyle = 'rgba(40,100,150,.55)'; c.lineWidth = .8; Q.forEach(([px, py]) => { c.beginPath(); c.moveTo(cx, cy); c.lineTo(px, py); c.stroke(); });
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(Q[0][0] * .3 + cx * .7 - 3 * s, Q[0][1] * .5 + cy * .5, 2.4 * s, 9 * s, a - .2, 0, TAU); c.fill();
  }
  function shard(x, y, len, w, a, col = '#cfeefc') { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = lgrad(-w, 0, w, 0, [[0, '#7ab8dc'], [.45, '#ffffff'], [.55, col], [1, '#4a88b4']]); c.beginPath(); c.moveTo(0, -len); c.lineTo(w, -len * .1); c.lineTo(w * .6, len * .2); c.lineTo(0, len * .28); c.lineTo(-w * .6, len * .2); c.lineTo(-w, -len * .1); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .8; c.beginPath(); c.moveTo(0, -len); c.lineTo(0, len * .28); c.stroke(); c.restore(); }
  function flake(x, y, r, col = '#ffffff', w = 1.6) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); for (const k of [.45, .72]) { const bx = x + Math.cos(a) * r * k, by = y + Math.sin(a) * r * k, l = r * .26 * (1.2 - k); c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + .7) * l, by + Math.sin(a + .7) * l); c.moveTo(bx, by); c.lineTo(bx + Math.cos(a - .7) * l, by + Math.sin(a - .7) * l); } c.stroke(); } }
  function whirl(x, y, r, col, turns = 3, w = 3, sy = .6) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 160; i++) { const t = i / 160, a = t * turns * TAU, rr2 = r * (1 - t * .92); const px = x + Math.cos(a) * rr2, py = y + Math.sin(a) * rr2 * sy; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
  function drop(x, y, r, col = 'rgba(210,236,252,.95)') { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r * 1.9); c.quadraticCurveTo(x + r * 1.15, y - r * .2, x, y + r); c.quadraticCurveTo(x - r * 1.15, y - r * .2, x, y - r * 1.9); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x - r * .32, y - r * .2, r * .26, 0, TAU); c.fill(); }

  /* ---------- 雷、鼓 ---------- */
  function bolt(x0, y0, x1, y1, w = 6, o = {}) {
    const seg = o.seg || 7, P = [[x0, y0]]; for (let i = 1; i < seg; i++) { const t = i / seg; P.push([x0 + (x1 - x0) * t + (i % 2 ? 1 : -1) * w * rr(1.2, 2.2), y0 + (y1 - y0) * t]); } P.push([x1, y1]);
    const col = o.col || '#c6b4ff'; c.save(); c.shadowColor = col; c.shadowBlur = 18; c.strokeStyle = hexA(col.length === 7 ? col : '#c6b4ff', .9); c.lineWidth = w; c.lineJoin = 'round'; path(P); c.stroke(); c.restore();
    c.strokeStyle = '#fffaf0'; c.lineWidth = w * .38; path(P); c.stroke();
    if (o.br !== 0) for (let b = 0; b < (o.br || 2); b++) { const i = 1 + Math.floor(R() * (seg - 2)), [bx, by] = P[i], d = R() < .5 ? -1 : 1, Q = [[bx, by]]; let px = bx, py = by; for (let j = 0; j < 3; j++) { px += d * rr(6, 14); py += rr(8, 16); Q.push([px, py]); } c.save(); c.shadowColor = col; c.shadowBlur = 8; c.strokeStyle = hexA('#d6c8ff', .8); c.lineWidth = w * .4; path(Q); c.stroke(); c.restore(); }
  }
  function leiwen(x, y, r, col, w = 1.6) { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'miter'; c.beginPath(); let px = x, py = y, d = r * .22; c.moveTo(px, py); const D = [[1, 0], [0, 1], [-1, 0], [0, -1]]; for (let i = 0; i < 9; i++) { const [dx, dy] = D[i % 4]; px += dx * d; py += dy * d; c.lineTo(px, py); d += r * .22; } c.stroke(); }
  // 大鼓：朱漆鼓身、金钉、鼓面一圈云雷纹
  function drum(x, y, r, h, o = {}) {
    const ry = r * .34; shine(x, y + h / 2, r * 1.5, o.light || '#ffb070', .3);
    c.fillStyle = lgrad(x - r, 0, x + r, 0, [[0, '#4a0e08'], [.38, '#c43a22'], [.55, '#d8543a'], [1, '#4a0e08']]); c.beginPath(); c.ellipse(x, y + h, r, ry, 0, 0, Math.PI); c.lineTo(x - r, y); c.ellipse(x, y, r, ry, 0, Math.PI, 0, true); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,220,160,.25)'; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.ellipse(x, y + h * i / 4, r, ry, 0, 0, Math.PI); c.stroke(); }
    c.fillStyle = lgrad(x - r, y - ry, x + r, y + ry, [[0, '#fff4d8'], [1, '#d8c08a']]); c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, TAU); c.fill(); c.strokeStyle = '#6a160c'; c.lineWidth = 2.2; c.stroke();
    c.fillStyle = o.gold || GOLD; for (const yy of [y + 3, y + h - 3]) for (let i = 0; i < 13; i++) { const a = Math.PI * (i + .5) / 13; c.beginPath(); c.arc(x - Math.cos(a) * r * .97, yy + Math.sin(a) * ry * .95, 1.8, 0, TAU); c.fill(); }
    c.strokeStyle = '#a82a18'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(x, y, r * .62, ry * .62, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(x, y, r * .3, ry * .3, 0, 0, TAU); c.stroke();
    c.save(); c.translate(x, y); c.scale(1, .34); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + .4); leiwen(r * .38, 0, r * .16, '#a82a18', 1.4 / .6); c.restore(); } c.restore();
    if (o.legs) { c.strokeStyle = '#5a3a18'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - r * .7, y + h + ry * .6); c.lineTo(x - r * .9, y + h + ry + 16); c.moveTo(x + r * .7, y + h + ry * .6); c.lineTo(x + r * .9, y + h + ry + 16); c.stroke(); }
  }
  function mallet(x0, y0, x1, y1, knob = '#c43a22') { c.strokeStyle = '#5a3a18'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.fillStyle = rgrad(x1 - 1.5, y1 - 1.5, 0, 6, [[0, '#ff8a6a'], [1, knob]]); c.beginPath(); c.arc(x1, y1, 5.4, 0, TAU); c.fill(); }
  function rings(x, y, r, n, col, sy = .5) { for (let i = 0; i < n; i++) { c.globalAlpha = 1 - i / n; ring(x, y, r * (1 + i * .42), col, 2.6 - i * .35, sy); } c.globalAlpha = 1; }

  /* ---------- 兵刃 ---------- */
  const bronze = (x0, y0, x1, y1) => lgrad(x0, y0, x1, y1, [[0, '#6a4a1a'], [.42, '#f2dc9a'], [.58, '#c8a458'], [1, '#4a3212']]);
  function pole(x0, y0, x1, y1, w = 4, col = '#5a3216') { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = 'rgba(255,220,170,.25)'; c.lineWidth = w * .3; c.beginPath(); c.moveTo(x0 - w * .2, y0); c.lineTo(x1 - w * .2, y1); c.stroke(); }
  function ge(x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a); pole(0, -8 * s, 0, 110 * s, 4.6 * s); c.fillStyle = '#b8321f'; c.fillRect(-3 * s, 8 * s, 6 * s, 6 * s); c.fillStyle = bronze(-46 * s, -10 * s, 8 * s, 6 * s); c.beginPath(); c.moveTo(5 * s, -7 * s); c.lineTo(-46 * s, -15 * s); c.quadraticCurveTo(-54 * s, -7 * s, -46 * s, 1 * s); c.lineTo(-6 * s, 3 * s); c.lineTo(-6 * s, 16 * s); c.lineTo(-1 * s, 18 * s); c.lineTo(5 * s, 4 * s); c.closePath(); c.fill(); c.strokeStyle = 'rgba(60,40,10,.8)'; c.lineWidth = .9; c.stroke(); c.strokeStyle = 'rgba(255,250,220,.75)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-4, -5 * s); c.lineTo(-44 * s, -11 * s); c.stroke(); leiwen(-14 * s, -6 * s, 6 * s, 'rgba(70,46,12,.7)', 1); c.restore(); }
  function axe(x, y, s, a, big) { c.save(); c.translate(x, y); c.rotate(a); pole(0, -6 * s, 0, 104 * s, 4.8 * s); const r = big ? 38 : 25; c.fillStyle = bronze(-r * s, -r * s, r * s, r * s); c.beginPath(); c.moveTo(3 * s, -13 * s); c.lineTo(-r * .55 * s, -r * s); c.quadraticCurveTo(-r * 1.25 * s, 0, -r * .55 * s, r * s); c.lineTo(3 * s, 13 * s); c.closePath(); c.fill(); c.strokeStyle = 'rgba(60,40,10,.85)'; c.lineWidth = 1; c.stroke(); c.strokeStyle = 'rgba(255,250,220,.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-r * .55 * s, -r * s); c.quadraticCurveTo(-r * 1.2 * s, 0, -r * .55 * s, r * s); c.stroke(); if (big) { c.fillStyle = 'rgba(60,36,10,.75)'; c.beginPath(); c.arc(-r * .35 * s, 0, 6 * s, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) { c.fillRect(-r * .6 * s + i * 4 * s, r * .5 * s, 2 * s, 4 * s); } } c.restore(); }
  function shield(x, y, s) { c.save(); c.translate(x, y); c.fillStyle = lgrad(-30 * s, 0, 30 * s, 0, [[0, '#4a1008'], [.5, '#a82a18'], [1, '#3a0c06']]); c.beginPath(); c.moveTo(-26 * s, -42 * s); c.quadraticCurveTo(0, -50 * s, 26 * s, -42 * s); c.lineTo(28 * s, 26 * s); c.quadraticCurveTo(0, 48 * s, -28 * s, 26 * s); c.closePath(); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 2 * s; c.stroke(); c.strokeStyle = hexA(GOLD, .8); c.lineWidth = 1.3 * s; c.beginPath(); c.moveTo(0, -42 * s); c.lineTo(0, 38 * s); c.stroke(); for (const yy of [-24, 0, 22]) { scroll(-4 * s, yy * s, 18 * s, Math.PI, GOLD, 1.8 * s, 1); scroll(4 * s, yy * s, 18 * s, 0, GOLD, 1.8 * s, -1); } c.restore(); }
  function spade(x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a); pole(0, 0, 0, 120 * s, 5 * s, '#6a4420'); c.fillStyle = '#5a3a14'; c.fillRect(-14 * s, 108 * s, 28 * s, 5 * s); c.fillStyle = bronze(-18 * s, -34 * s, 18 * s, 0); c.beginPath(); c.moveTo(-6 * s, 2 * s); c.lineTo(-18 * s, -2 * s); c.lineTo(-17 * s, -32 * s); c.quadraticCurveTo(0, -40 * s, 17 * s, -32 * s); c.lineTo(18 * s, -2 * s); c.lineTo(6 * s, 2 * s); c.closePath(); c.fill(); c.strokeStyle = 'rgba(60,40,10,.8)'; c.lineWidth = 1; c.stroke(); c.strokeStyle = 'rgba(255,250,220,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-17 * s, -32 * s); c.quadraticCurveTo(0, -40 * s, 17 * s, -32 * s); c.stroke(); leiwen(-3 * s, -18 * s, 7 * s, 'rgba(70,46,12,.6)', 1); c.restore(); }
  function spear(x, y, len, a, s = 1) { c.save(); c.translate(x, y); c.rotate(a); pole(0, 0, 0, len, 3 * s); c.fillStyle = bronze(-6 * s, -22 * s, 6 * s, 0); c.beginPath(); c.moveTo(0, -24 * s); c.lineTo(6 * s, -2 * s); c.lineTo(0, 4 * s); c.lineTo(-6 * s, -2 * s); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,250,220,.7)'; c.lineWidth = .8; c.beginPath(); c.moveTo(0, -23 * s); c.lineTo(0, 2 * s); c.stroke(); c.fillStyle = '#b8321f'; c.beginPath(); c.moveTo(-5 * s, 6 * s); c.lineTo(5 * s, 6 * s); c.lineTo(7 * s, 16 * s); c.lineTo(-7 * s, 16 * s); c.fill(); c.restore(); }
  function banner(x, y, h, col, ch) { pole(x, y, x, y + h, 3.2); c.fillStyle = lgrad(x, y, x + 46, y + 30, [[0, col], [1, '#3a0c06']]); c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x + 26, y - 2, x + 46, y + 8); c.lineTo(x + 40, y + 22); c.lineTo(x + 46, y + 36); c.quadraticCurveTo(x + 22, y + 30, x, y + 38); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 1; c.stroke(); if (ch) { c.fillStyle = GOLD; c.font = '17px ' + (typeof FT !== 'undefined' ? FT : 'serif'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, x + 21, y + 20); } }
  function slash(x, y, r, a0, a1, col = '#fff2d8', w = 9) { c.save(); c.shadowColor = col; c.shadowBlur = 16; for (let i = 0; i < 4; i++) { c.strokeStyle = i ? hexA('#fff0d8', .5 - i * .1) : col; c.lineWidth = w * (1 - i * .22); c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r - i * 7, a0 + i * .05, a1 - i * .04); c.stroke(); } c.restore(); }
  function dust(x, y, n, r, col = 'rgba(160,120,70,.35)') { for (let i = 0; i < n; i++) { c.fillStyle = col; c.beginPath(); c.arc(x + rr(-r, r), y + rr(-r * .3, r * .3), rr(6, 15), 0, TAU); c.fill(); } }

  /* ---------- 射师 ---------- */
  function bow(x, y, s, a, drawn = 0) { c.save(); c.translate(x, y); c.rotate(a);
    const L = 70 * s, bend = (24 + drawn * 10) * s; c.strokeStyle = '#4a2010'; c.lineWidth = 5.2 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -L); c.bezierCurveTo(-bend * 1.4, -L * .55, -bend * 1.4, L * .55, 0, L); c.stroke();
    c.strokeStyle = GOLD; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(0, -L); c.bezierCurveTo(-bend * 1.4, -L * .55, -bend * 1.4, L * .55, 0, L); c.stroke();
    c.fillStyle = '#b8321f'; c.fillRect(-bend * 1.08 - 3 * s, -7 * s, 6 * s, 14 * s); c.fillStyle = '#e8d8b0'; c.beginPath(); c.arc(0, -L, 2.6 * s, 0, TAU); c.arc(0, L, 2.6 * s, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(245,236,210,.9)'; c.lineWidth = 1 * s; c.beginPath(); c.moveTo(0, -L); c.lineTo(drawn * 26 * s, 0); c.lineTo(0, L); c.stroke(); c.restore(); }
  function arrow(x0, y0, x1, y1, s = 1, col = '#e8d8b0') { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(a);
    c.strokeStyle = '#7a5428'; c.lineWidth = 1.8 * s; c.beginPath(); c.moveTo(0, 0); c.lineTo(L - 8 * s, 0); c.stroke();
    c.fillStyle = bronze(L - 12 * s, -4 * s, L, 4 * s); c.beginPath(); c.moveTo(L + 2 * s, 0); c.lineTo(L - 10 * s, -4 * s); c.lineTo(L - 7 * s, 0); c.lineTo(L - 10 * s, 4 * s); c.closePath(); c.fill();
    c.fillStyle = col; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(2 * s, 0); c.lineTo(12 * s, 0); c.lineTo(6 * s, d * 6 * s); c.lineTo(-2 * s, d * 6 * s); c.closePath(); c.fill(); } c.fillStyle = '#b8321f'; c.fillRect(12 * s, -1.4 * s, 4 * s, 2.8 * s); c.restore(); }
  function trail(x0, y0, x1, y1, col = '#fff2d0', w = 3) { c.strokeStyle = lgrad(x0, y0, x1, y1, [[0, hexA(col, 0)], [1, hexA(col, .7)]]); c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
  function net(x, y, w, h, sag = 18, col = 'rgba(232,214,170,.85)') { c.strokeStyle = col; c.lineWidth = 1.1; const nx = 8, ny = 7; const P = (i, j) => [x + w * i / nx + Math.sin(j / ny * Math.PI) * (i - nx / 2) * 1.2, y + h * j / ny + Math.sin(i / nx * Math.PI) * sag * (j / ny)];
    for (let j = 0; j <= ny; j++) { c.beginPath(); for (let i = 0; i <= nx; i++) { const [px, py] = P(i, j); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
    for (let i = 0; i <= nx; i++) { c.beginPath(); for (let j = 0; j <= ny; j++) { const [px, py] = P(i, j); j ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
    c.fillStyle = col; for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const [px, py] = P(i, j); c.beginPath(); c.arc(px, py, 1.3, 0, TAU); c.fill(); } }
  function rope(P, col = '#c8a468', w = 3) { c.strokeStyle = '#5a3a18'; c.lineWidth = w + 1.4; c.lineCap = 'round'; c.lineJoin = 'round'; path(P); c.stroke(); c.strokeStyle = col; c.lineWidth = w; path(P); c.stroke(); c.strokeStyle = 'rgba(90,58,24,.7)'; c.lineWidth = .8; c.setLineDash([2, 3]); path(P); c.stroke(); c.setLineDash([]); }
  function grass(y, n, col = '#3a5a2a', h = 18) { c.strokeStyle = col; c.lineWidth = 1.4; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = rr(0, W), hh = rr(h * .5, h); c.beginPath(); c.moveTo(x, y + rr(0, 10)); c.quadraticCurveTo(x + rr(-4, 4), y - hh * .5, x + rr(-8, 8), y - hh); c.stroke(); } }
  function paw(x, y, s, a, col) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(0, 3 * s, 5 * s, 4.4 * s, 0, 0, TAU); c.fill(); for (const [dx, dy] of [[-5, -4], [-1.8, -7], [1.8, -7], [5, -4]]) { c.beginPath(); c.ellipse(dx * s, dy * s, 1.7 * s, 2.3 * s, dx * .08, 0, TAU); c.fill(); } c.restore(); }

  /* ---------- 兽（剪影，金线描身上的卷纹）。kind：deer 鹿、tiger 虎、horse 马、dog 犬、fox 狐 ---------- */
  function beast(x, y, s, kind = 'tiger', o = {}) {
    const col = o.col || '#d8a84a', line = o.line || '#5a2e10', fl = o.flip ? -1 : 1, run = o.run != null ? o.run : 1;
    c.save(); c.translate(x, y); c.scale(fl * s, s);
    const bl = kind === 'horse' ? 1.1 : kind === 'deer' ? .95 : 1, bh = kind === 'tiger' ? .95 : 1;
    // 腿：奔跑时前后伸开
    c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = kind === 'deer' ? 3.4 : 4.6;
    const legs = run ? [[16, 6, 34, 14], [10, 8, 22, 22], [-16, 6, -34, 12], [-10, 8, -26, 22]] : [[14, 6, 16, 26], [8, 6, 8, 26], [-14, 6, -16, 26], [-8, 6, -8, 26]];
    legs.forEach(([x0, y0, x1, y1]) => { c.beginPath(); c.moveTo(x0 * bl, y0); c.quadraticCurveTo((x0 + x1) / 2 * bl, (y0 + y1) / 2 + 4, x1 * bl, y1); c.stroke(); });
    // 身子
    c.fillStyle = col; c.beginPath(); c.moveTo(-24 * bl, 0); c.quadraticCurveTo(-24 * bl, -13 * bh, -6, -12 * bh); c.quadraticCurveTo(14 * bl, -15 * bh, 22 * bl, -8 * bh); c.quadraticCurveTo(28 * bl, 4, 16 * bl, 9); c.quadraticCurveTo(0, 12, -16 * bl, 9); c.quadraticCurveTo(-26 * bl, 6, -24 * bl, 0); c.fill();
    // 脖子、头
    const hx = 30 * bl, hy = kind === 'horse' || kind === 'deer' ? -24 : -14;
    c.beginPath(); c.moveTo(16 * bl, -12 * bh); c.quadraticCurveTo(hx - 6, hy - 2, hx, hy - 4); c.lineTo(hx + 4, hy + 6); c.quadraticCurveTo(24 * bl, -2, 18 * bl, 4); c.fill();
    c.beginPath(); c.ellipse(hx + 3, hy, kind === 'tiger' ? 8 : 7, kind === 'tiger' ? 6.6 : 5.4, kind === 'horse' ? .5 : .2, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(hx + 6, hy - 3); c.lineTo(hx + (kind === 'horse' ? 15 : kind === 'tiger' ? 12 : 13), hy + (kind === 'horse' ? 5 : 2)); c.lineTo(hx + 5, hy + 5); c.fill();
    // 耳、角、鬃
    if (kind === 'deer') { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(hx, hy - 4); c.lineTo(hx - 4, hy - 18); c.lineTo(hx - 10, hy - 24); c.moveTo(hx - 4, hy - 18); c.lineTo(hx + 2, hy - 26); c.moveTo(hx - 2, hy - 11); c.lineTo(hx - 9, hy - 14); c.stroke(); }
    else { c.beginPath(); c.moveTo(hx - 2, hy - 4); c.lineTo(hx - 4, hy - (kind === 'fox' ? 15 : 11)); c.lineTo(hx + 3, hy - 5); c.fill(); }
    if (kind === 'horse') { c.fillStyle = o.mane || '#b8321f'; c.beginPath(); c.moveTo(hx - 4, hy - 4); c.quadraticCurveTo(hx - 18, hy - 6, 8 * bl, -14); c.quadraticCurveTo(hx - 14, hy + 4, hx - 4, hy - 4); c.fill(); for (let i = 0; i < 4; i++) scroll(hx - 6 - i * 6, hy - 2 + i * 3, 8, Math.PI + .5, o.mane || '#b8321f', 1.8, -1); }
    // 尾
    c.strokeStyle = col; c.lineWidth = kind === 'fox' ? 7 : kind === 'tiger' ? 3.4 : 3; c.beginPath(); c.moveTo(-23 * bl, -2); if (kind === 'tiger') c.bezierCurveTo(-36, -4, -40, -22, -32, -28); else if (kind === 'fox') c.quadraticCurveTo(-40, 4, -46, -10); else if (kind === 'deer') c.lineTo(-29, -6); else c.quadraticCurveTo(-40, 0, -42, 10); c.stroke();
    // 身上金线卷纹、眼
    c.strokeStyle = line; c.lineWidth = 1.1; if (kind === 'tiger') for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-16 + i * 8, -12); c.quadraticCurveTo(-12 + i * 8, -4, -16 + i * 8, 4); c.stroke(); }
    else { c.beginPath(); c.arc(-6, -2, 5, Math.PI * .2, Math.PI * 1.8); c.stroke(); c.beginPath(); c.arc(8, -4, 4, Math.PI * 1.1, Math.PI * 2.7); c.stroke(); }
    c.fillStyle = line; c.beginPath(); c.arc(hx + 4, hy - 1.4, 1.2, 0, TAU); c.fill();
    c.restore();
  }

  /* ---------- 日官 ---------- */
  function crow(x, y, s, col = '#6a1408') { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 9, 5.6, -.15, 0, TAU); c.fill(); c.beginPath(); c.arc(8, -4, 3.8, 0, TAU); c.fill(); c.beginPath(); c.moveTo(11, -5); c.lineTo(16, -3.4); c.lineTo(11, -2.4); c.fill();
    c.beginPath(); c.moveTo(-2, -3); c.quadraticCurveTo(-6, -15, -16, -16); c.quadraticCurveTo(-10, -9, -8, -2); c.fill(); c.beginPath(); c.moveTo(-8, 1); c.lineTo(-17, -2); c.lineTo(-16, 3); c.lineTo(-8, 3); c.fill();
    c.strokeStyle = col; c.lineWidth = 1.2; for (const dx of [-2, 1, 4]) { c.beginPath(); c.moveTo(dx, 4); c.lineTo(dx - 1, 10); c.stroke(); } c.restore(); }
  function sunDisc(x, y, r, o = {}) {
    shine(x, y, r * 2.6, '#ffc860', o.gl != null ? o.gl : .5);
    if (o.rays !== 0) { c.strokeStyle = 'rgba(255,226,150,.7)'; c.lineCap = 'round'; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + (o.ph || 0); c.lineWidth = i % 2 ? 1.2 : 2.2; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 1.18, y + Math.sin(a) * r * 1.18); c.lineTo(x + Math.cos(a) * r * (i % 2 ? 1.45 : 1.7), y + Math.sin(a) * r * (i % 2 ? 1.45 : 1.7)); c.stroke(); } }
    c.fillStyle = rgrad(x - r * .25, y - r * .3, r * .1, r, [[0, '#fff8d8'], [.45, '#ffcc50'], [.85, '#ee7a22'], [1, '#c4401a']]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    ring(x, y, r * .86, 'rgba(160,50,14,.35)', 1); if (o.crow !== 0 && r > 12) crow(x - r * .05, y + r * .05, r / 26, 'rgba(110,24,8,.85)');
  }
  function tree(x, y, s, col = '#6a3a1a', leaf = '#3e7a4a') { c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = lgrad(-10, 0, 10, 0, [[0, '#3a1e0c'], [.5, col], [1, '#2a1408']]); c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(-6, -40, -8, -90); c.lineTo(8, -90); c.quadraticCurveTo(6, -40, 12, 0); c.fill();
    const B = [[-6, -60, -50, -96], [6, -70, 52, -104], [-4, -86, -36, -132], [4, -92, 30, -140], [0, -94, 0, -150]];
    c.strokeStyle = col; c.lineCap = 'round'; B.forEach(([x0, y0, x1, y1], i) => { c.lineWidth = 6 - i * .6; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + (i % 2 ? 10 : -10), (y0 + y1) / 2 + 8, x1, y1); c.stroke(); });
    B.forEach(([, , x1, y1], i) => { c.fillStyle = hexA(leaf, .92); for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse(x1 + rr(-14, 14), y1 + rr(-8, 8), rr(8, 14), rr(5, 8), rr(-1, 1), 0, TAU); c.fill(); } });
    c.restore(); }

  /* ---------- 巫 ---------- */
  function snake(x0, y0, x1, y1, w, col, dk, amp = 8, k = 3) { const P = Array.from({ length: 27 }, (_, i) => { const u = i / 26, nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny) || 1, sv = Math.sin(u * Math.PI * k) * amp; return [x0 + (x1 - x0) * u + nx / L * sv, y0 + (y1 - y0) * u + ny / L * sv]; });
    brushP(P, u => w * (.3 + .7 * Math.sin(Math.min(1, u * .9 + .1) * Math.PI)), col); c.strokeStyle = dk; c.lineWidth = .8; for (let i = 3; i < 23; i += 2) { const [x, y] = P[i]; c.beginPath(); c.arc(x, y, w * .26, 0, Math.PI); c.stroke(); }
    const [hx, hy] = P[26], [px, py] = P[24], a = Math.atan2(hy - py, hx - px); c.save(); c.translate(hx, hy); c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(1.5, 0, w * .85, w * .6, 0, 0, TAU); c.fill(); c.fillStyle = '#f6e6a0'; c.beginPath(); c.arc(w * .45, -w * .28, w * .18, 0, TAU); c.fill(); c.strokeStyle = '#d8301c'; c.lineWidth = .9; c.beginPath(); c.moveTo(w * 1.1, 0); c.lineTo(w * 1.8, 0); c.lineTo(w * 2.1, -w * .25); c.moveTo(w * 1.8, 0); c.lineTo(w * 2.1, w * .25); c.stroke(); c.restore(); }
  function ghostFire(x, y, s, col = '#7ae0c0') { shine(x, y, 26 * s, col, .45); c.fillStyle = hexA(col, .85); c.beginPath(); c.moveTo(x - 8 * s, y); c.quadraticCurveTo(x - 9 * s, y - 14 * s, x + 2 * s, y - 28 * s); c.quadraticCurveTo(x - 1 * s, y - 14 * s, x + 8 * s, y - 6 * s); c.quadraticCurveTo(x + 6 * s, y + 8 * s, x - 8 * s, y); c.fill(); c.fillStyle = 'rgba(240,255,250,.85)'; c.beginPath(); c.ellipse(x, y - 4 * s, 3.4 * s, 5 * s, 0, 0, TAU); c.fill(); }
  function blood(x, y, r) { c.fillStyle = rgrad(x - r * .3, y - r * .3, 0, r * 1.8, [[0, '#e8503a'], [1, '#6a0a08']]); c.beginPath(); c.moveTo(x, y - r * 1.9); c.quadraticCurveTo(x + r * 1.15, y - r * .2, x, y + r); c.quadraticCurveTo(x - r * 1.15, y - r * .2, x, y - r * 1.9); c.fill(); c.fillStyle = 'rgba(255,220,200,.7)'; c.beginPath(); c.arc(x - r * .3, y - r * .3, r * .22, 0, TAU); c.fill(); }
  function cauldron(x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = bronze(-40, -20, 40, 30);
    c.beginPath(); c.moveTo(-40, -18); c.lineTo(40, -18); c.quadraticCurveTo(42, 26, 0, 30); c.quadraticCurveTo(-42, 26, -40, -18); c.fill(); c.strokeStyle = 'rgba(50,30,8,.8)'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#4a3010'; c.beginPath(); c.ellipse(0, -18, 40, 6, 0, 0, TAU); c.fill(); c.strokeStyle = bronze(-40, 0, 40, 0); c.lineWidth = 4; c.beginPath(); c.moveTo(-30, -18); c.lineTo(-30, -36); c.lineTo(-18, -36); c.lineTo(-18, -20); c.moveTo(30, -18); c.lineTo(30, -36); c.lineTo(18, -36); c.lineTo(18, -20); c.stroke();
    c.lineWidth = 5; c.strokeStyle = '#6a4a1a'; for (const dx of [-24, 0, 24]) { c.beginPath(); c.moveTo(dx, 22); c.lineTo(dx * 1.25, 44); c.stroke(); }
    for (let i = -2; i <= 2; i++) leiwen(i * 14 - 4, -6, 6, 'rgba(60,40,10,.75)', 1); c.restore(); }
  function smoke(x, y, h, col = 'rgba(200,220,200,.35)') { for (let i = 0; i < 4; i++) { c.globalAlpha = .8 - i * .15; scroll(x + rr(-10, 10), y - i * h / 4, h / 3, -Math.PI / 2 + rr(-.5, .5), col, 5 - i, R() < .5 ? 1 : -1); } c.globalAlpha = 1; }
  function lingzhi(x, y, s, a = 0) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.strokeStyle = '#7a3a1a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 40); c.quadraticCurveTo(-6, 16, 0, 0); c.stroke();
    c.fillStyle = lgrad(0, -16, 0, 6, [[0, '#d8622a'], [1, '#6a1e0c']]); c.beginPath(); c.moveTo(-26, 2); c.quadraticCurveTo(-30, -18, 0, -20); c.quadraticCurveTo(30, -18, 26, 2); c.quadraticCurveTo(0, -4, -26, 2); c.fill();
    c.strokeStyle = 'rgba(255,214,150,.75)'; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-26 + i * 5, 1 - i * 1.2); c.quadraticCurveTo(0, -20 + i * 5.4, 26 - i * 5, 1 - i * 1.2); c.stroke(); } scroll(-22, 0, 10, Math.PI * .8, '#e8a060', 1.6, 1); c.restore(); }
  function talisman(x, y, s, a = 0, col = '#e8c860') { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = lgrad(-12, -40, 12, 40, [[0, col], [1, '#b8902e']]); c.fillRect(-12, -40, 24, 80); c.strokeStyle = '#a8201a'; c.lineWidth = 1.2; c.strokeRect(-10, -38, 20, 76);
    c.lineWidth = 1.8; c.beginPath(); c.moveTo(-6, -30); c.lineTo(6, -30); c.moveTo(0, -34); c.lineTo(0, -22); c.moveTo(-6, -18); c.quadraticCurveTo(8, -14, -4, -6); c.quadraticCurveTo(-10, 2, 6, 4); c.moveTo(-5, 12); c.lineTo(5, 12); c.lineTo(-3, 22); c.lineTo(6, 30); c.stroke(); c.restore(); }
  function insect(x, y, s, a, col = '#2a1a10') { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 3, 6, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -7, 2.4, 0, TAU); c.fill(); c.fillStyle = 'rgba(220,240,230,.55)'; c.beginPath(); c.ellipse(-4, -2, 4, 2, -.5, 0, TAU); c.ellipse(4, -2, 4, 2, .5, 0, TAU); c.fill(); c.strokeStyle = col; c.lineWidth = .8; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(d * 2, -2 + i * 3); c.lineTo(d * 6, -1 + i * 4); c.stroke(); } c.restore(); }
  function figure(x, y, s, col = '#1c1915', arms = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.arc(0, -36, 6, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-6, -30); c.quadraticCurveTo(-16, 0, -18, 20); c.lineTo(18, 20); c.quadraticCurveTo(16, 0, 6, -30); c.fill(); if (arms) { c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -26); c.quadraticCurveTo(-18, -34, -22, -50); c.moveTo(6, -26); c.quadraticCurveTo(18, -34, 22, -50); c.stroke(); } c.restore(); }

  /* ---------- 画 ---------- */
  const P = {
    /* ===== 火正 ===== */
    qd_huoxing: () => { bg('huo', { ly: 120, li: .45 }); log(100, 232, 120, -.15, 12); log(96, 246, 110, .2, 11); for (let i = 0; i < 26; i++) ember(100 + rr(-70, 70), 210 - Math.pow(R(), .6) * 180, rr(2, 5)); fire(100, 226, 70, 54, { n: 4, wisp: 2 }); sparks(100, 110, 40, 80, '#ffe090'); fin(); },
    qd_liaoyuan: () => { bg('huo', { ly: 170, li: .5 }); ridge(150, 30, '#2a0e06', { ph: 1 }); grass(200, 60, '#4a2a10', 16); for (let i = 0; i < 7; i++) fire(14 + i * 29, 214 + (i % 2) * 8, rr(60, 96), 40, { lean: rr(6, 14), n: 4, noGlow: i % 2, wisp: 1 }); c.fillStyle = 'rgba(40,16,8,.4)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(30 + i * 40, 70 - i * 4, 40, 14, 0, 0, TAU); c.fill(); } sparks(110, 120, 50, 90); fin(); },
    qd_yinhuo: () => { bg('huo', { ly: 110 }); pole(30, 270, 52, 180, 5, '#3a1a0a'); pole(170, 270, 150, 156, 5, '#3a1a0a'); fire(52, 184, 40, 24, { n: 3, wisp: 1 }); fire(150, 160, 70, 42, { n: 4 }); c.save(); c.shadowColor = '#ff9a40'; c.shadowBlur = 12; c.strokeStyle = 'rgba(255,190,90,.95)'; c.lineWidth = 4; c.setLineDash([2, 7]); c.lineCap = 'round'; c.beginPath(); c.moveTo(56, 140); c.quadraticCurveTo(96, 50, 146, 96); c.stroke(); c.restore(); c.setLineDash([]); sparks(100, 86, 24, 36, '#fff0b0'); fin(); },
    qd_yinxin: () => { bg('huo', { ly: 150, li: .45 }); for (let i = 0; i < 6; i++) log(100 + (i % 3 - 1) * 22, 238 - Math.floor(i / 3) * 12, 70, (i % 3 - 1) * .5 + 1.57, 11); fire(100, 216, 96, 72, { n: 5 }); sparks(100, 100, 30, 60); fin(); },
    qd_zuanmu: () => { bg('huo', { ly: 190, li: .5 }); c.fillStyle = lgrad(0, 210, 0, 236, [[0, '#9a6430'], [1, '#4a2a10']]); c.fillRect(20, 212, 160, 22); c.fillStyle = '#3a1e0a'; c.beginPath(); c.ellipse(100, 213, 10, 3, 0, 0, TAU); c.fill(); pole(100, 70, 100, 212, 7, '#7a4a1e'); pole(48, 104, 152, 116, 4, '#4a2810'); rope([[56, 105], [100, 126], [144, 115]], '#c8a468', 2); ember(100, 210, 14); fire(100, 212, 36, 26, { n: 3, wisp: 2 }); for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,200,120,${.5 - i * .12})`; c.lineWidth = 2; c.beginPath(); c.arc(100, 160, 22 + i * 8, Math.PI * 1.1, Math.PI * 1.45); c.stroke(); c.beginPath(); c.arc(100, 160, 22 + i * 8, -Math.PI * .45, -Math.PI * .1); c.stroke(); } sparks(100, 200, 20, 34); fin(); },
    qd_juhuo: () => { bg('huo', { li: .5 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = 100 + Math.cos(a) * 70, y = 136 + Math.sin(a) * 62; c.save(); c.shadowColor = '#ff8a30'; c.shadowBlur = 8; c.strokeStyle = 'rgba(255,170,70,.7)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y - 8); c.quadraticCurveTo(100 + Math.cos(a + .7) * 34, 136 + Math.sin(a + .7) * 30, 100, 136); c.stroke(); c.restore(); fire(x, y + 6, 24, 14, { n: 3, noGlow: 1, wisp: 0 }); } fire(100, 168, 70, 46, { n: 5 }); fin(); },
    qd_rongyan: () => { bg('huo', { ly: 90, li: .55 }); peak(100, 250, 230, 160, '#1e0c06'); c.fillStyle = lgrad(0, 90, 0, 260, [[0, '#fff0b0'], [.2, '#ffa030'], [1, '#c8280e']]); c.beginPath(); c.moveTo(90, 96); c.quadraticCurveTo(66, 170, 74, 262); c.lineTo(124, 262); c.quadraticCurveTo(128, 170, 110, 96); c.fill(); c.fillStyle = 'rgba(255,220,120,.85)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(rr(80, 116), rr(130, 250), rr(2, 4), rr(6, 10), rr(-.3, .3), 0, TAU); c.fill(); } fire(100, 100, 66, 50, { n: 4 }); c.fillStyle = 'rgba(30,14,8,.55)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(80 + i * 12 + rr(-6, 6), 34 - i * 2 + rr(-6, 6), rr(10, 18), 0, TAU); c.fill(); } sparks(100, 60, 40, 60); fin(); },
    qd_huoqiang: () => { bg('huo', { ly: 170 }); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 4 + i * 33 + (r % 2) * 16, y = 214 + r * 20; c.fillStyle = lgrad(0, y, 0, y + 20, [[0, '#7a6656'], [1, '#3a2c22']]); c.fillRect(x, y, 31, 18); c.strokeStyle = '#1e140c'; c.lineWidth = 1.2; c.strokeRect(x, y, 31, 18); } for (let i = 0; i < 7; i++) fire(16 + i * 28, 216, rr(110, 150), 44, { lean: rr(-6, 6), n: 4, noGlow: i % 2 }); fin(); },
    qd_dahan: () => { bg('huo', { ly: 70, li: .6 }); sunDisc(100, 74, 30, { crow: 0 }); c.fillStyle = lgrad(0, 170, 0, H, [[0, '#a8642a'], [1, '#4a2410']]); c.beginPath(); c.moveTo(0, 176); c.quadraticCurveTo(100, 160, 200, 178); c.lineTo(200, 282); c.lineTo(0, 282); c.fill(); cracksAt(10, 186, 190, 250, 16); c.strokeStyle = '#3a1a0a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(150, 214); c.lineTo(150, 170); c.moveTo(150, 186); c.lineTo(138, 172); c.moveTo(150, 194); c.lineTo(162, 180); c.stroke(); for (let i = 0; i < 4; i++) { c.strokeStyle = 'rgba(255,200,120,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(20 + i * 50, 168); c.quadraticCurveTo(30 + i * 50, 150, 20 + i * 50, 136); c.quadraticCurveTo(10 + i * 50, 122, 22 + i * 50, 108); c.stroke(); } fin(); },
    qd_lieyan: () => { bg('huo', { ly: 160, li: .65, lr: 170 }); fire(100, 270, 230, 150, { n: 7, lean: 8, wisp: 5 }); sparks(100, 90, 60, 90, '#ffe8a0'); fin(); },
    qd_fenshan: () => { bg('huo', { ly: 120, li: .5 }); peak(56, 262, 150, 160, '#1a0a06'); peak(146, 262, 170, 196, '#24100a'); for (let i = 0; i < 8; i++) fire(18 + i * 24, 262 - Math.max(0, 70 - Math.abs(i - 4.2) * 22) - 40, rr(46, 70), 30, { n: 3, noGlow: i % 2, wisp: 1, lean: rr(-4, 8) }); c.fillStyle = 'rgba(26,12,8,.6)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(60 + i * 16 + rr(-8, 8), 46 - i * 3, rr(12, 22), 0, TAU); c.fill(); } sparks(100, 70, 40, 90); fin(); },
    qd_suihuo: () => { bg('huo', { ly: 120, li: .55 }); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,240,200,${rr(.3, .8)})`; c.beginPath(); c.arc(rr(0, W), rr(0, 110), rr(.5, 1.4), 0, TAU); c.fill(); } pole(124, 280, 100, 150, 8, '#5a3418'); c.fillStyle = '#2a140a'; c.beginPath(); c.ellipse(100, 152, 14, 6, -.2, 0, TAU); c.fill(); fire(100, 152, 110, 64, { n: 5, wisp: 4 }); sunDisc(100, 92, 10, { crow: 0, rays: 0, gl: .4 }); fin(); },

    /* ===== 雨师 ===== */
    qd_bingjian: () => { bg('yu', { li: .45 }); crystal(100, 132, 1.9, .15); c.strokeStyle = '#0e2a44'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(92, 60); c.lineTo(104, 100); c.lineTo(94, 130); c.lineTo(110, 160); c.lineTo(100, 206); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = .9; c.stroke(); for (let i = 0; i < 6; i++) shard(100 + rr(-60, 60), 140 + rr(-60, 70), rr(8, 14), 3, rr(0, TAU)); fin(); },
    qd_bingling: () => { bg('yu', { ly: 100 }); for (let i = 0; i < 6; i++) { const x = 30 + i * 28, y = 70 + i * 26; trail(x - 30, y - 40, x, y, '#cfeefc', 3); shard(x, y, 44, 8, 2.45); } for (let i = 0; i < 6; i++) flake(rr(20, 180), rr(30, 240), rr(4, 8), 'rgba(255,255,255,.7)', 1); fin(); },
    qd_buyun: () => { bg('yu', { ly: 90, li: .4 }); cloud(70, 74, 30, '#e8eef2', '#4a6a88', 1); cloud(138, 124, 34, '#f2f6f6', '#4a6a88', -1); cloud(70, 182, 26, '#dfe8ee', '#4a6a88', 1); rain(20, 190, 200, 250, 18); fin(); },
    qd_hanchao: () => { bg('yu', { ly: 150 }); for (let i = 0; i < 6; i++) { c.strokeStyle = `rgba(150,200,236,${.25 + i * .1})`; c.lineWidth = 5 - i * .5; c.beginPath(); c.moveTo(-10, 70 + i * 28); c.bezierCurveTo(60, 40 + i * 28, 120, 110 + i * 28, 210, 66 + i * 28); c.stroke(); scroll(190 - i * 22, 70 + i * 28, 16, Math.PI, 'rgba(230,244,252,.7)', 2.4, 1); } for (let i = 0; i < 12; i++) flake(rr(10, 190), rr(40, 250), rr(4, 9), 'rgba(255,255,255,.85)', 1.2); fin(); },
    qd_chenyuan: () => { bg('yu', { ly: 150, li: .3 }); whirl(100, 150, 120, 'rgba(120,180,220,.9)', 4, 4); whirl(100, 150, 96, 'rgba(220,240,252,.6)', 3.4, 2); c.fillStyle = rgrad(100, 150, 0, 30, [[0, '#000'], [1, 'rgba(0,10,20,0)']]); c.beginPath(); c.ellipse(100, 150, 36, 22, 0, 0, TAU); c.fill(); fin(); },
    qd_bingbao: () => { bg('yu', { ly: 70 }); cloud(100, 62, 36, '#9aaebe', '#2a4058', 0); for (let i = 0; i < 18; i++) { const x = rr(16, 184), y = rr(110, 250), r = rr(4, 9); trail(x + 6, y - 26, x, y, '#cfeefc', 2); c.fillStyle = rgrad(x - r * .3, y - r * .3, 0, r, [[0, '#ffffff'], [1, '#7ab0d4']]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } fin(); },
    qd_hongtao: () => { bg('yu', { ly: 80 }); cloud(56, 52, 20, '#c8d4dc', '#2a4058', 1); rain(0, 200, 30, 150, 30); waveCrest(110, 200, 1.3); sea(222, ['#0e2a48', '#1e5a8a', '#e8f2f6'], 4); fin(); },
    qd_jiyuan: () => { bg('yu', { ly: 150, li: .25 }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; shard(100 + Math.cos(a) * 84, 150 + Math.sin(a) * 60, 26, 6, a - Math.PI / 2); } whirl(100, 150, 74, '#5a90b8', 3, 3); c.fillStyle = '#02060c'; c.beginPath(); c.ellipse(100, 150, 32, 18, 0, 0, TAU); c.fill(); ring(100, 150, 32, 'rgba(160,220,255,.8)', 1.6, .56); fin(); },
    qd_yulu: () => { bg('yu', { ly: 160, li: .35 }); cloud(100, 56, 22, '#eef2f2', '#4a6a88', 1); rain(40, 170, 80, 120, 12); for (const [x, y, a, s] of [[80, 200, -.5, 1.7], [124, 206, .45, 1.4], [100, 214, 0, 1.2]]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = lgrad(0, -40 * s, 0, 30 * s, [[0, '#8ad07a'], [1, '#1e5a2e']]); c.beginPath(); c.moveTo(0, -40 * s); c.quadraticCurveTo(24 * s, -8 * s, 0, 30 * s); c.quadraticCurveTo(-24 * s, -8 * s, 0, -40 * s); c.fill(); c.strokeStyle = 'rgba(220,255,210,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -38 * s); c.lineTo(0, 28 * s); c.stroke(); c.restore(); } for (let i = 0; i < 7; i++) drop(rr(60, 140), rr(140, 230), rr(3.6, 6)); fin(); },
    qd_guanyun: () => { bg('yu', { ly: 120 }); cloud(100, 66, 32, '#eef2f2', '#4a6a88', 1); c.save(); c.translate(100, 196); c.fillStyle = lgrad(0, -40, 0, 40, [[0, '#e8d4a0'], [1, '#8a6a30']]); c.beginPath(); c.ellipse(0, 0, 54, 36, 0, 0, TAU); c.fill(); c.strokeStyle = '#4a3010'; c.lineWidth = 1.6; c.stroke(); const hx = [[0, 0], [-26, -6], [26, -6], [-18, 18], [18, 18], [0, -24]]; hx.forEach(([x, y]) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 9); } c.closePath(); c.stroke(); }); c.restore(); for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(200,230,250,${.7 - i * .14})`; c.lineWidth = 1.2; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(100 - 30 + i * 20, 160); c.lineTo(100 - 30 + i * 20, 100); c.stroke(); } c.setLineDash([]); fin(); },
    qd_jihan: () => { bg('yu', { li: .55, lr: 160 }); flake(100, 136, 66, '#e8f6ff', 4); flake(100, 136, 34, '#ffffff', 2); shine(100, 136, 30, '#ffffff', .6); for (let i = 0; i < 14; i++) flake(rr(0, W), rr(0, H - 40), rr(3, 7), 'rgba(255,255,255,.7)', 1); fin(); },

    /* ===== 鼓师 ===== */
    qd_jigu: () => { bg('gu', { ly: 150, li: .4 }); drum(100, 146, 66, 72, { legs: 1 }); mallet(30, 68, 76, 128); mallet(172, 74, 126, 130); for (let i = 0; i < 3; i++) { ring(100, 146, 74 + i * 16, `rgba(230,200,140,${.5 - i * .14})`, 2, .34); } fin(); },
    qd_zhen: () => { bg('gu', { ly: 160, li: .45 }); rings(100, 170, 24, 6, '#c8a8ff', .42); c.fillStyle = '#efd58c'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.save(); c.translate(100 + Math.cos(a) * 54, 108 + Math.sin(a) * 18); c.rotate(a); c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 4 : 9, aa = j / 10 * TAU; c.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); } c.fill(); c.restore(); } c.fillStyle = 'rgba(30,18,50,.7)'; c.beginPath(); c.ellipse(100, 170, 22, 9, 0, 0, TAU); c.fill(); fin(); },
    qd_jinglei: () => { bg('gu', { ly: 200, li: .4 }); cloud(100, 60, 34, '#4a3a6a', '#22143a', 0); bolt(96, 82, 108, 250, 8, { br: 3 }); shine(108, 240, 40, '#e0d4ff', .5); fin(); },
    qd_minggu: () => { bg('gu', { ly: 130, li: .4 }); rings(100, 140, 60, 4, 'rgba(230,200,120,.9)', .4); drum(100, 112, 58, 60); shield(100, 226, .62); fin(); },
    qd_guzhen: () => { bg('gu', { li: .4 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; drum(100 + Math.cos(a) * 62, 132 + Math.sin(a) * 56, 24, 26); } leiwen(92, 138, 22, '#c8a8ff', 2.2); bolt(100, 96, 100, 186, 4, { seg: 4, br: 0 }); fin(); },
    qd_gujiao: () => { bg('gu', { ly: 130 }); banner(140, 34, 220, '#9a2214', '令'); c.save(); c.translate(80, 170); c.rotate(-.4); c.fillStyle = lgrad(-70, 0, 40, 0, [[0, '#fff4dc'], [.6, '#d8c08a'], [1, '#7a5a2a']]); c.beginPath(); c.moveTo(-70, -26); c.quadraticCurveTo(-64, 0, -70, 26); c.quadraticCurveTo(-14, 16, 26, 8); c.quadraticCurveTo(34, 0, 26, -8); c.quadraticCurveTo(-14, -16, -70, -26); c.fill(); c.strokeStyle = '#5a3a14'; c.lineWidth = 1.2; c.stroke(); for (let i = 0; i < 4; i++) { c.fillStyle = GOLD; c.fillRect(-40 + i * 16, -13 + i * 2.4, 3, 26 - i * 5); } c.restore(); for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(230,200,140,${.7 - i * .2})`; c.lineWidth = 2.4; c.beginPath(); c.arc(40, 210, 20 + i * 14, Math.PI * .7, Math.PI * 1.2); c.stroke(); } fin(); },
    qd_lvguan: () => { bg('gu', { ly: 150 }); for (let i = 0; i < 7; i++) { const x = 52 + i * 14, h = 150 - i * 14; c.fillStyle = lgrad(x, 0, x + 11, 0, [[0, '#4a5a20'], [.5, '#c8d080'], [1, '#3a4a18']]); c.fillRect(x, 246 - h, 11, h); c.fillStyle = '#2a3410'; for (const yy of [246 - h + 20, 246 - h * .5]) c.fillRect(x, yy, 11, 2); c.fillStyle = '#1a1a0a'; c.beginPath(); c.ellipse(x + 5.5, 246 - h, 5.5, 2, 0, 0, TAU); c.fill(); } c.fillStyle = '#9a2214'; c.fillRect(46, 196, 108, 8); for (let i = 0; i < 5; i++) scroll(40 + i * 26, 80 - i * 10, 16, -.5, '#efd58c', 2.4, i % 2 ? 1 : -1); fin(); },
    qd_xuanyuangu: () => { bg('gu', { li: .6, lr: 170 }); bolt(24, 10, 56, 120, 5, { seg: 5 }); bolt(178, 14, 146, 120, 5, { seg: 5 }); bolt(100, -4, 100, 92, 4, { seg: 4, br: 0 }); drum(100, 118, 76, 88, { gold: '#ffe08a', light: '#ffe0a0' }); mallet(28, 262, 66, 214, '#e8c060'); mallet(172, 262, 134, 214, '#e8c060'); fin(); },
    qd_pili: () => { bg('gu', { ly: 210, li: .4 }); ridge(232, 24, '#140a1e', { ph: 2 }); bolt(88, -4, 104, 214, 11, { seg: 8, br: 3 }); shine(104, 216, 50, '#fff6d8', .7); sparks(104, 214, 30, 34, '#fff6c8'); c.fillStyle = '#3a2a10'; c.beginPath(); c.moveTo(96, 214); c.lineTo(92, 232); c.lineTo(110, 232); c.lineTo(106, 214); c.fill(); fin(); },
    qd_kuigu: () => { bg('gu', { ly: 170, li: .5 }); bolt(56, -4, 80, 150, 6, { seg: 5 }); bolt(150, -4, 124, 150, 6, { seg: 5 }); drum(100, 156, 60, 64); c.save(); c.translate(100, 156); c.scale(1, .34); c.fillStyle = 'rgba(30,40,60,.35)'; c.beginPath(); c.ellipse(0, 0, 40, 40, 0, 0, TAU); c.fill(); c.restore(); fin(); },
    qd_zhentian: () => { bg('gu', { ly: 250, li: .45 }); cloud(56, 46, 24, '#4a3a6a', '#22143a', 1); cloud(150, 60, 26, '#4a3a6a', '#22143a', -1); for (let i = 0; i < 4; i++) bolt(30 + i * 46, 70, 26 + i * 48 + (i % 2 ? 10 : -10), 236, 5, { seg: 6, br: 1 }); rings(100, 246, 30, 4, 'rgba(210,190,255,.8)', .35); fin(); },
    qd_leiting: () => { bg('gu', { ly: 240, li: .4 }); c.fillStyle = lgrad(0, 0, 0, 100, [[0, 'rgba(10,6,20,.9)'], [1, 'rgba(10,6,20,0)']]); c.fillRect(0, 0, W, 100); for (let i = 0; i < 6; i++) bolt(12 + i * 35, 20, 22 + i * 33, 246, 4 + (i % 2) * 3, { seg: 7, br: 1 }); shine(100, 250, 80, '#d8c8ff', .45); fin(); },

    /* ===== 武将 ===== */
    qd_qingtongge: () => { bg('wu', { li: .45 }); ge(118, 60, 1.75, -.3); sparks(60, 90, 16, 30, '#fff0c0'); fin(); },
    qd_ganqi: () => { bg('wu', { li: .45 }); axe(132, 60, 1.45, .32); shield(76, 152, 1.15); fin(); },
    qd_yue: () => { bg('wu', { li: .5 }); axe(118, 64, 1.75, -.15, 1); fin(); },
    qd_wuganqi: () => { bg('wu', { ly: 140 }); for (let i = 0; i < 3; i++) slash(100, 150, 70 + i * 16, -Math.PI * .95 + i * .3, Math.PI * .15 + i * .3, '#ffd8b8', 5 - i); shield(74, 156, .95); axe(132, 74, 1.2, .7); fin(); },
    qd_zhan: () => { bg('wu', { ly: 130, li: .4 }); slash(54, 232, 160, -1.4, -.24, '#ffe8d0', 12); for (let i = 0; i < 9; i++) blood(rr(130, 182), rr(110, 190), rr(2, 4)); fin(); },
    qd_xirang: () => { bg('wu', { ly: 190, li: .55 }); c.fillStyle = lgrad(0, 130, 0, 260, [[0, '#d8a860'], [1, '#5a3a18']]); c.beginPath(); c.moveTo(4, 262); c.quadraticCurveTo(36, 140, 100, 128); c.quadraticCurveTo(164, 140, 196, 262); c.fill(); for (let i = 0; i < 6; i++) { c.strokeStyle = 'rgba(255,232,170,.45)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(30 + i * 24, 250); c.quadraticCurveTo(60 + i * 14, 180, 100, 136); c.stroke(); } for (let i = 0; i < 5; i++) { c.globalAlpha = .7; scroll(100 + rr(-30, 30), 120 - i * 16, 22, -Math.PI / 2 + rr(-.4, .4), '#ffe8a8', 3, i % 2 ? 1 : -1); } c.globalAlpha = 1; sparks(100, 90, 26, 50, '#ffe8a0'); fin(); },
    qd_zhucheng: () => { bg('wu', { ly: 140 }); for (let r = 0; r < 5; r++) { const y = 150 + r * 20; c.fillStyle = lgrad(0, y, 0, y + 20, [[0, r % 2 ? '#a8804c' : '#b88c58'], [1, '#6a4a24']]); c.fillRect(10, y, 180, 20); c.strokeStyle = 'rgba(50,30,10,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(10, y); c.lineTo(190, y); c.stroke(); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(10 + i * 32 + (r % 2) * 16, y); c.lineTo(10 + i * 32 + (r % 2) * 16, y + 20); c.stroke(); } } for (let i = 0; i < 6; i++) { c.fillStyle = '#8a6438'; c.fillRect(12 + i * 32, 136, 18, 16); } banner(156, 46, 104, '#9a2214', '禹'); fin(); },
    qd_zhuolu: () => { bg('wu', { ly: 150, li: .35 }); c.fillStyle = lgrad(0, 40, 0, 210, [[0, 'rgba(236,226,206,0)'], [.6, 'rgba(236,226,206,.28)'], [1, 'rgba(236,226,206,.5)']]); c.fillRect(0, 40, W, 170);
      banner(10, 34, 170, '#c8961e', '黄'); banner(140, 30, 176, '#8a1a10', '蚩');
      for (let i = 0; i < 5; i++) figure(22 + i * 15, 236 - (i % 2) * 8, 1.05 - i * .04, i % 2 ? '#3a2c18' : '#2a2014');
      for (let i = 0; i < 5; i++) figure(178 - i * 15, 236 - (i % 2) * 8, 1.05 - i * .04, i % 2 ? '#4a1a12' : '#34120c');
      spear(78, 150, 120, .9, 1); spear(122, 150, 120, -.9, 1); ge(70, 132, .8, .7); axe(132, 128, .85, -.6);
      slash(100, 196, 64, -Math.PI * .95, -Math.PI * .1, '#fff2d8', 9); sparks(100, 160, 26, 40, '#fff0c0'); dust(100, 246, 16, 90); fin(); },
    qd_hengsao: () => { bg('wu', { ly: 170 }); slash(100, 340, 220, -2.25, -.9, '#fff2d8', 14); dust(100, 218, 14, 90); fin(); },
    qd_aozhan: () => { bg('wu', { ly: 130, li: .4 }); spear(46, 56, 240, -.55, 1.2); spear(154, 56, 240, .55, 1.2); spear(80, 40, 240, -.25, 1.2); spear(120, 40, 240, .25, 1.2); ge(56, 120, .85, -.9); axe(152, 112, .85, .8); dust(100, 178, 12, 70); fin(); },
    qd_shishi: () => { bg('wu', { ly: 120 }); banner(30, 36, 220, '#9a2214', '誓'); banner(94, 66, 190, '#24486a', '师'); spear(160, 40, 240, 0, 1.2); spear(180, 50, 240, .05, 1.2); fin(); },
    qd_dianjiang: () => { bg('wu', { ly: 150, li: .45 }); c.fillStyle = lgrad(0, 186, 0, 262, [[0, '#6a4420'], [1, '#2a1a0a']]); c.fillRect(6, 188, 188, 74); c.fillStyle = '#3a2410'; c.fillRect(6, 184, 188, 8); for (let i = 0; i < 5; i++) { c.fillStyle = '#efe2c0'; c.fillRect(20 + i * 12, 200, 9, 52); c.strokeStyle = '#8a6a3a'; c.strokeRect(20 + i * 12, 200, 9, 52); } shine(110, 130, 60, '#ffe0a0', .45); beast(96, 128, 1.9, 'tiger', { col: '#d8b060', line: '#6a4a1a', run: 0 }); beast(112, 140, 1.9, 'tiger', { col: '#b8903a', line: '#5a3a10', run: 0 }); c.strokeStyle = 'rgba(255,240,200,.6)'; c.lineWidth = 1; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(60, 120); c.lineTo(160, 120); c.stroke(); c.setLineDash([]); fin(); },
    qd_zhengzhao: () => { bg('wu', { ly: 120 }); c.fillStyle = '#5a3a1a'; c.fillRect(14, 232, 172, 10); c.fillRect(14, 126, 172, 7); for (let i = 0; i < 7; i++) spear(26 + i * 25, 116, 126, 0, 1); banner(60, 30, 90, '#9a2214', '征'); fin(); },
    qd_jueji: () => { bg('wu', { ly: 110 }); ridge(120, 40, '#2a3a2a', { ph: 1.5 }); c.fillStyle = lgrad(0, 140, 0, H, [[0, '#b8925a'], [1, '#4a3418']]); c.fillRect(0, 146, W, H); for (let i = 0; i < 9; i++) { c.strokeStyle = i % 2 ? '#4a90c0' : '#7ab8e0'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(100, 140); c.bezierCurveTo(100 + (i - 4) * 10, 180, 100 + (i - 4) * 24, 220, 100 + (i - 4) * 30, 290); c.stroke(); } spade(100, 30, .9, 0); fin(); },
    qd_yuwangcha: () => { bg('wu', { li: .7, lr: 160 }); for (let i = 0; i < 12; i++) { c.strokeStyle = 'rgba(255,226,150,.4)'; c.lineWidth = 2; const a = i / 12 * TAU; c.beginPath(); c.moveTo(100 + Math.cos(a) * 30, 80 + Math.sin(a) * 30); c.lineTo(100 + Math.cos(a) * 90, 80 + Math.sin(a) * 90); c.stroke(); } spade(100, 82, 1.6, 0); sparks(100, 70, 30, 60, '#ffe8a0'); fin(); },
    tk_ge: () => { bg('wu', { li: .45 }); ge(118, 60, 1.75, -.3); fin(); },
    tk_wubing: () => { bg('wu', { li: .45 }); ge(52, 64, 1, -.5); axe(150, 64, 1, .5); spear(100, 40, 220, 0, 1.1); spear(70, 50, 220, -.25, 1.1); spear(130, 50, 220, .25, 1.1); fin(); },

    /* ===== 日官 ===== */
    qd_yanggu: () => { bg('ri', { ly: 150, li: .5 }); sunDisc(100, 158, 34); peak(26, 200, 120, 110, '#2a1006'); peak(176, 200, 120, 120, '#2a1006'); sea(196, ['#3a1606', '#7a3410', '#ffcc80'], 5); fin(); },
    qd_zhi: () => { bg('ri', { ly: 60, li: .5 }); sunDisc(150, 54, 22, { crow: 0 }); for (let i = 0; i < 3; i++) { c.save(); c.shadowColor = '#ffb040'; c.shadowBlur = 14; c.strokeStyle = `rgba(255,${200 - i * 30},90,.85)`; c.lineWidth = 8 - i * 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(140 - i * 6, 70); c.lineTo(70 + i * 10, 210); c.stroke(); c.restore(); } shine(70, 214, 36, '#ffe0a0', .7); fire(70, 228, 34, 30, { n: 3, wisp: 1 }); fin(); },
    qd_xiheyuri: () => { bg('ri', { li: .5 }); sunDisc(120, 110, 40); c.save(); c.translate(56, 190); for (let i = 0; i < 3; i++) { c.strokeStyle = GOLD; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(30, -60 - i * 8, 64 - i * 4, -80 + i * 8); c.stroke(); } c.restore(); beast(50, 210, 1.1, 'horse', { col: '#e8c060', mane: '#c4401a' }); cloud(60, 246, 18, '#f6e0b0', '#a86a2a', -1); fin(); },
    qd_fusang: () => { bg('ri', { ly: 120, li: .45 }); sea(236, ['#3a1606', '#7a3410', '#ffcc80'], 3, .8); tree(100, 240, 1.2, '#6a3010', '#3a6a3a'); for (const [x, y, r] of [[52, 112, 9], [150, 98, 10], [70, 74, 8], [128, 62, 9], [100, 46, 11], [40, 140, 7], [162, 134, 7], [88, 104, 7], [116, 84, 6]]) sunDisc(x, y, r, { rays: 0, gl: .5, crow: 0 }); fin(); },
    qd_lieri: () => { bg('ri', { li: .7, lr: 170 }); sunDisc(100, 120, 50, { ph: .1 }); for (let i = 0; i < 6; i++) { c.globalAlpha = .6; scroll(100 + Math.cos(i) * 70, 120 + Math.sin(i) * 70, 24, i + Math.PI / 2, '#ffd27a', 3, i % 2 ? 1 : -1); } c.globalAlpha = 1; fin(); },
    qd_guangbei: () => { bg('ri', { ly: 60, li: .55 }); sunDisc(100, 56, 26, { crow: 0 }); for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(255,220,130,${.16 + (i % 2) * .06})`; c.beginPath(); c.moveTo(100, 60); c.lineTo(i * 26 - 10, 290); c.lineTo(i * 26 + 6, 290); c.fill(); } for (let i = 0; i < 5; i++) { figure(28 + i * 36, 252 - (i % 2) * 6, .9, '#2a1206', 1); } fin(); },
    qd_tanggu: () => { bg('ri', { ly: 180, li: .5 }); c.fillStyle = 'rgba(255,240,210,.35)'; for (let i = 0; i < 6; i++) { c.globalAlpha = .5; scroll(40 + i * 24, 140 - (i % 2) * 20, 26, -Math.PI / 2, '#ffe8c0', 4, i % 2 ? 1 : -1); } c.globalAlpha = 1; sea(170, ['#4a1a06', '#a84a14', '#ffd890'], 6); for (const [x, y, r] of [[50, 186, 11], [100, 200, 15], [150, 188, 11], [74, 226, 9], [128, 228, 9]]) sunDisc(x, y, r, { rays: 0, gl: .55, crow: 0 }); fin(); },
    qd_shirizhi: () => { bg('ri', { ly: 70, li: .5 }); for (let i = 0; i < 10; i++) { const x = 18 + (i % 5) * 41, y = 40 + Math.floor(i / 5) * 46 + (i % 2) * 8; sunDisc(x, y, 12, { gl: .35, crow: 0, rays: 0 }); } c.fillStyle = lgrad(0, 170, 0, H, [[0, '#a8642a'], [1, '#3a1808']]); c.fillRect(0, 176, W, H); cracksAt(0, 184, 200, 250, 18); for (let i = 0; i < 4; i++) fire(30 + i * 46, 194, rr(30, 44), 22, { n: 3, noGlow: 1, wisp: 1 }); fin(); },
    qd_rizhong: () => { bg('ri', { ly: 120, li: .8, lr: 180 }); sunDisc(100, 116, 58); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.strokeStyle = 'rgba(255,240,190,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(100 + Math.cos(a) * 82, 116 + Math.sin(a) * 82); c.lineTo(100 + Math.cos(a) * 120, 116 + Math.sin(a) * 120); c.stroke(); } fin(); },
    qd_daluori: () => { bg('ri', { ly: 210, li: .6 }); sunDisc(100, 214, 54, { gl: .7 }); ridge(222, 30, '#1a0804', { ph: .6 }); for (let i = 0; i < 6; i++) { c.strokeStyle = `rgba(255,180,90,${.5 - i * .06})`; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 130 + i * 12); c.lineTo(W, 120 + i * 12); c.stroke(); } crow(60, 80, 1.3, '#2a0e04'); crow(140, 64, 1, '#2a0e04'); fin(); },

    /* ===== 巫 ===== */
    qd_xueqi: () => { bg('wux', { ly: 140, li: .4 }); c.save(); c.translate(100, 150); c.rotate(-.08); c.fillStyle = lgrad(-50, -70, 50, 70, [[0, '#f0e2c0'], [1, '#b89a62']]); c.fillRect(-46, -70, 92, 140); c.strokeStyle = '#6a4a20'; c.lineWidth = 1.2; c.strokeRect(-42, -66, 84, 132); c.strokeStyle = '#2a1a10'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-28 + i * 18, -54); c.lineTo(-28 + i * 18, 30); c.stroke(); } c.fillStyle = '#9a1e14'; c.beginPath(); c.arc(16, 40, 13, 0, TAU); c.fill(); c.restore(); for (let i = 0; i < 4; i++) blood(130 + i * 10 + rr(-4, 4), 210 + i * 10, rr(3, 5)); fin(); },
    qd_yi: () => { bg('wux', { li: .4 }); for (let i = 0; i < 5; i++) { c.globalAlpha = .75; scroll(100 + rr(-60, 40), 80 + i * 32, rr(40, 60), rr(-.3, .3), i % 2 ? '#8ac060' : '#5a8a3a', rr(5, 9), i % 2 ? 1 : -1); } c.globalAlpha = 1; for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(170,220,110,${rr(.3, .8)})`; c.beginPath(); c.arc(rr(20, 180), rr(50, 240), rr(2, 6), 0, TAU); c.fill(); } fin(); },
    qd_shengji: () => { bg('wux', { ly: 130, li: .4 }); cauldron(100, 196, 1.3); fire(100, 262, 30, 90, { n: 6, noGlow: 1, wisp: 0 }); smoke(100, 140, 100, 'rgba(200,230,200,.45)'); for (let i = 0; i < 3; i++) blood(84 + i * 16, 150 - i * 6, 4); fin(); },
    qd_gu: () => { bg('wux', { ly: 160 }); c.fillStyle = lgrad(0, 140, 0, 250, [[0, '#6a5a3a'], [1, '#2a2010']]); c.beginPath(); c.moveTo(56, 150); c.quadraticCurveTo(40, 250, 100, 252); c.quadraticCurveTo(160, 250, 144, 150); c.closePath(); c.fill(); c.fillStyle = '#1a1208'; c.beginPath(); c.ellipse(100, 150, 44, 10, 0, 0, TAU); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 1.4; c.beginPath(); c.ellipse(100, 150, 44, 10, 0, 0, TAU); c.stroke(); for (let i = 0; i < 4; i++) leiwen(64 + i * 20, 192, 7, 'rgba(230,200,120,.5)', 1); for (let i = 0; i < 9; i++) insect(100 + rr(-40, 40), 130 - rr(0, 90), rr(.9, 1.4), rr(-1, 1), '#1a2a14'); snake(70, 148, 112, 70, 5, '#4f8a52', '#2a5a30', 6, 2); fin(); },
    qd_caiyao: () => { bg('wux', { ly: 120, li: .45 }); ridge(170, 50, '#0e1e12', { ph: .4, mist: '#cfe8d0' }); ridge(210, 30, '#14281a', { ph: 2, mist: '#cfe8d0' }); lingzhi(70, 206, 1.1, -.2); lingzhi(124, 196, 1.4, .15); lingzhi(150, 226, .8, .4); for (let i = 0; i < 12; i++) { c.fillStyle = `rgba(220,255,210,${rr(.3, .8)})`; c.beginPath(); c.arc(rr(30, 170), rr(80, 200), rr(1, 2.4), 0, TAU); c.fill(); } fin(); },
    qd_zhaohun: () => { bg('wux', { ly: 120, li: .35 }); figure(100, 220, 1.3, '#0a140c', 1); c.save(); c.translate(100, 160); for (let i = 0; i < 3; i++) { c.globalAlpha = .7 - i * .15; scroll(-10, -40 - i * 30, 40, -Math.PI / 2 + .3, '#cfeee0', 4 - i, i % 2 ? 1 : -1); } c.restore(); c.globalAlpha = 1; for (const [x, y, s] of [[50, 100, 1], [150, 90, 1.1], [72, 52, .8], [132, 44, .8], [100, 20, .7]]) ghostFire(x, y, s); fin(); },
    qd_yibian: () => { bg('wux', { li: .55 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = rr(40, 80); c.fillStyle = rgrad(100 + Math.cos(a) * r, 140 + Math.sin(a) * r, 0, 22, [[0, 'rgba(200,250,140,.9)'], [1, 'rgba(60,120,30,0)']]); c.beginPath(); c.arc(100 + Math.cos(a) * r, 140 + Math.sin(a) * r, 22, 0, TAU); c.fill(); } shine(100, 140, 60, '#d8ff90', .6); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.strokeStyle = 'rgba(200,250,140,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(100 + Math.cos(a) * 30, 140 + Math.sin(a) * 30); c.lineTo(100 + Math.cos(a) * 110, 140 + Math.sin(a) * 110); c.stroke(); } fin(); },
    qd_daiyi: () => { bg('wux', { ly: 200 }); ridge(200, 26, '#0a1408', { ph: 1 }); for (let i = 0; i < 5; i++) { c.globalAlpha = .55; c.fillStyle = i % 2 ? '#6a9a3a' : '#4a7a2a'; c.beginPath(); c.ellipse(20 + i * 42, 150 - (i % 2) * 20, 60, 26, 0, 0, TAU); c.fill(); } c.globalAlpha = 1; for (let i = 0; i < 6; i++) scroll(rr(0, 160), rr(110, 170), rr(30, 50), rr(-.2, .2), 'rgba(200,240,150,.5)', 4, R() < .5 ? 1 : -1); for (let i = 0; i < 4; i++) { c.fillStyle = '#e8dcc0'; c.beginPath(); c.ellipse(40 + i * 40, 236 + (i % 2) * 6, 7, 5, 0, 0, TAU); c.fill(); c.fillStyle = '#0a1408'; c.beginPath(); c.arc(38 + i * 40, 236 + (i % 2) * 6, 1.4, 0, TAU); c.arc(42 + i * 40, 236 + (i % 2) * 6, 1.4, 0, TAU); c.fill(); } fin(); },
    qd_xueyu: () => { bg('wux', { ly: 90 }); c.fillStyle = 'rgba(80,10,10,.4)'; c.fillRect(0, 0, W, H); cloud(70, 56, 26, '#5a1a14', '#2a0806', 1); cloud(146, 70, 28, '#4a1410', '#2a0806', -1); for (let i = 0; i < 30; i++) blood(rr(10, 190), rr(100, 250), rr(2, 4)); fin(); },
    qd_zhousha: () => { bg('wux', { li: .35 }); figure(100, 236, 1.1, '#060a06', 0); c.save(); c.shadowColor = '#3aff9a'; c.shadowBlur = 12; for (let i = 0; i < 3; i++) talisman(60 + i * 40, 120 - (i % 2) * 18, 1, (i - 1) * .25, '#e8c860'); c.restore(); fire(100, 200, 70, 46, { pal: ['#0a3a1e', '#1a8a4a', '#6ae0a0', '#e0fff0'], n: 4 }); fin(); },
    qd_jiangshen: () => { bg('wux', { ly: 90, li: .55, lr: 160 }); for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i - 5.5) * .18; c.fillStyle = 'rgba(210,255,220,.12)'; c.beginPath(); c.moveTo(100, 40); c.lineTo(100 + Math.cos(a) * 300, 40 + Math.sin(a) * -300); c.lineTo(100 + Math.cos(a + .08) * 300, 40 + Math.sin(a + .08) * -300); c.fill(); } figure(100, 236, 1.6, '#060a06', 1); for (const [x, y] of [[30, 200], [170, 200], [46, 140], [154, 140], [70, 96], [130, 96]]) ghostFire(x, y, .9); shine(100, 60, 50, '#e8fff0', .6); fin(); },

    /* ===== 射师 ===== */
    qd_funu: () => { bg('she', { ly: 150 }); grass(250, 60, '#1a3a2a', 26); c.save(); c.translate(100, 150); c.fillStyle = lgrad(-12, 0, 12, 0, [[0, '#3a2210'], [.5, '#9a6a34'], [1, '#2a1608']]); c.beginPath(); c.moveTo(-9, -30); c.lineTo(9, -30); c.lineTo(11, 96); c.lineTo(-11, 96); c.fill(); c.fillStyle = bronze(-14, 20, 14, 46); c.fillRect(-13, 22, 26, 22); c.fillStyle = '#4a3010'; c.fillRect(-3, 44, 6, 16); c.strokeStyle = '#4a2010'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-80, 14); c.quadraticCurveTo(0, -46, 80, 14); c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(240,230,200,.95)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-80, 14); c.lineTo(0, 30); c.lineTo(80, 14); c.stroke(); c.restore(); arrow(100, 186, 100, 70, 1.7); grass(270, 40, '#0e2a1e', 30); fin(); },
    qd_xiankeng: () => { bg('she', { ly: 120 }); c.fillStyle = lgrad(0, 150, 0, H, [[0, '#3a5a3a'], [1, '#14241a']]); c.fillRect(0, 150, W, H); c.fillStyle = '#020604'; c.beginPath(); c.ellipse(100, 206, 70, 28, 0, 0, TAU); c.fill(); for (let i = 0; i < 9; i++) { const x = 46 + i * 13; c.fillStyle = '#c8b080'; c.beginPath(); c.moveTo(x - 3, 222); c.lineTo(x, 188 + (i % 2) * 8); c.lineTo(x + 3, 222); c.fill(); } for (let i = 0; i < 7; i++) { c.strokeStyle = '#6a8a4a'; c.lineWidth = 3; c.beginPath(); c.moveTo(30 + i * 22, 186 + rr(-4, 4)); c.lineTo(46 + i * 22, 196 + rr(-4, 4)); c.stroke(); } grass(160, 30, '#2a4a2a', 20); fin(); },
    qd_bansuo: () => { bg('she', { ly: 170, li: .5 }); grass(250, 60, '#1a3a2a', 24); pole(24, 262, 34, 150, 7, '#8a5a28'); pole(176, 262, 166, 150, 7, '#8a5a28'); rope([[34, 168], [100, 186], [166, 168]], '#e8c888', 3.4); rope([[100, 186], [98, 210], [102, 224]], '#e8c888', 2.6); c.strokeStyle = '#5a3a18'; c.lineWidth = 5; c.beginPath(); c.ellipse(100, 238, 34, 13, 0, 0, TAU); c.stroke(); c.strokeStyle = '#e8c888'; c.lineWidth = 3.4; c.stroke(); beast(140, 120, 1.1, 'deer', { col: 'rgba(216,176,112,.55)', flip: 1 }); grass(276, 40, '#0e2a1e', 22); fin(); },
    qd_luowang: () => { bg('she', { ly: 110, li: .4 }); net(10, 30, 180, 200, 30); for (const [x, y] of [[10, 30], [190, 30]]) { c.fillStyle = GOLD; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); } beast(100, 236, 1.1, 'dog', { col: '#c8a868' }); fin(); },
    qd_qunfu: () => { bg('she', { ly: 200 }); grass(230, 80, '#16382a', 40); for (const [x, y] of [[40, 200], [100, 190], [160, 204]]) { c.fillStyle = '#0a1a14'; c.beginPath(); c.arc(x, y, 10, Math.PI, 0); c.fill(); c.fillStyle = '#ffd860'; c.beginPath(); c.arc(x - 4, y - 3, 1.6, 0, TAU); c.arc(x + 4, y - 3, 1.6, 0, TAU); c.fill(); } spear(60, 150, 100, -.2, 1); spear(140, 146, 100, .2, 1); grass(262, 60, '#0e2a1e', 36); fin(); },
    qd_wuhao: () => { bg('she', { li: .5 }); bow(126, 140, 1.7, 0, 0); for (let i = 0; i < 4; i++) { c.globalAlpha = .5; scroll(60, 60 + i * 50, 30, 0, '#e8d8a8', 2.6, i % 2 ? 1 : -1); } c.globalAlpha = 1; fin(); },
    qd_xunzong: () => { bg('she', { ly: 100 }); c.fillStyle = lgrad(0, 120, 0, H, [[0, '#2a4a3a'], [1, '#0e1e16']]); c.beginPath(); c.moveTo(0, 130); c.quadraticCurveTo(100, 110, 200, 130); c.lineTo(200, 282); c.lineTo(0, 282); c.fill(); ridge(126, 30, '#0a1a12', { ph: 3 }); for (let i = 0; i < 8; i++) paw(66 + (i % 2) * 26 + i * 4, 262 - i * 17, 2.2 - i * .16, -.25 + (i % 2) * .3, `rgba(240,220,170,${.95 - i * .08})`); c.save(); c.translate(150, 90); c.rotate(.5); c.fillStyle = 'rgba(240,220,170,.9)'; c.beginPath(); c.moveTo(0, -18); c.lineTo(5, 0); c.lineTo(0, 4); c.lineTo(-5, 0); c.fill(); c.restore(); shine(100, 180, 60, '#e0f0c0', .25); fin(); },
    qd_chuanyang: () => { bg('she', { ly: 140 }); for (let i = 0; i < 6; i++) { c.strokeStyle = '#4a7a3a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(30 + i * 28, 0); c.quadraticCurveTo(20 + i * 28, 120, 40 + i * 28, 240); c.stroke(); for (let j = 0; j < 8; j++) { c.fillStyle = 'rgba(120,180,90,.8)'; c.beginPath(); c.ellipse(28 + i * 28 + Math.sin(j) * 4, 20 + j * 28, 3, 7, .4, 0, TAU); c.fill(); } } c.fillStyle = '#6a9a4a'; c.beginPath(); c.ellipse(140, 120, 6, 14, .6, 0, TAU); c.fill(); trail(0, 160, 130, 124, '#fff2d0', 3); arrow(60, 146, 150, 120, 1.3); fin(); },
    qd_lianzhu: () => { bg('she', { ly: 120 }); for (let i = 0; i < 3; i++) { const y = 80 + i * 50; trail(0, y + 20, 120, y, '#fff2d0', 2.4); arrow(60, y + 10, 170, y - 8, 1.2); } fin(); },
    qd_qushou: () => { bg('she', { ly: 150 }); grass(250, 50, '#16382a', 22); beast(70, 196, 1.3, 'dog', { col: '#c8a868', run: 1 }); beast(140, 226, 1.2, 'dog', { col: '#a88a50', run: 1 }); for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(230,214,170,${.5 - i * .14})`; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 170 + i * 30); c.lineTo(40, 170 + i * 30); c.stroke(); } fin(); },
    qd_jianyu: () => { bg('she', { ly: 230 }); ridge(240, 20, '#0a1a12'); for (let i = 0; i < 15; i++) { const x = rr(0, 200), y = rr(20, 220); trail(x - 30, y - 40, x, y, '#fff2d0', 1.4); arrow(x - 16, y - 22, x, y, .8); } fin(); },
    qd_wangong: () => { bg('she', { li: .5 }); bow(70, 140, 1.8, 0, 1); arrow(116, 140, 186, 140, 1.4); for (let i = 0; i < 5; i++) { c.strokeStyle = `rgba(255,240,200,${.4 - i * .07})`; c.lineWidth = 1.4; c.beginPath(); c.arc(116, 140, 18 + i * 8, -.6, .6); c.stroke(); } sunDisc(170, 60, 14, { gl: .4, rays: 0 }); fin(); },
    qd_tianwang: () => { bg('she', { ly: 90, li: .5 }); c.save(); c.translate(100, 140); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.strokeStyle = 'rgba(232,214,170,.85)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -120); c.quadraticCurveTo(Math.cos(a) * 60, -40, Math.cos(a) * 110, 120); c.stroke(); } for (let j = 1; j < 7; j++) { c.beginPath(); c.ellipse(0, -120 + j * 40, j * 18, j * 5, 0, 0, TAU); c.stroke(); } c.restore(); for (let i = 0; i < 12; i++) { c.fillStyle = '#ffe8a0'; c.beginPath(); c.arc(rr(10, 190), rr(10, 120), rr(.6, 1.6), 0, TAU); c.fill(); } fin(); },

    /* ===== 驭兽 ===== */
    qd_weishi: () => { bg('shou', { ly: 160, li: .45 }); c.fillStyle = lgrad(0, 180, 0, 240, [[0, '#8a6030'], [1, '#3a2410']]); c.beginPath(); c.moveTo(40, 190); c.lineTo(160, 190); c.quadraticCurveTo(156, 240, 100, 244); c.quadraticCurveTo(44, 240, 40, 190); c.fill(); c.fillStyle = '#3a2410'; c.beginPath(); c.ellipse(100, 190, 60, 10, 0, 0, TAU); c.fill(); c.fillStyle = '#e8c860'; for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(100 + rr(-50, 50), 186 + rr(-6, 4), 2.2, 1.4, rr(0, 3), 0, TAU); c.fill(); } beast(100, 140, 1.2, 'deer', { col: '#d8b070' }); fin(); },
    qd_shishou: () => { bg('shou', { li: .45 }); c.save(); c.translate(100, 140); c.rotate(-.06); c.fillStyle = lgrad(-60, -80, 60, 80, [[0, '#f0e2c0'], [1, '#b89a62']]); c.fillRect(-62, -84, 124, 168); c.strokeStyle = '#6a4a20'; c.lineWidth = 1.2; c.strokeRect(-58, -80, 116, 160); c.restore(); beast(100, 104, .9, 'tiger', { col: '#9a5a2a', line: '#f0e2c0' }); beast(100, 180, .9, 'deer', { col: '#7a5a2a', line: '#f0e2c0', flip: 1 }); c.strokeStyle = 'rgba(80,50,20,.6)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(150, 60 + i * 10); c.lineTo(150, 120 + i * 10); c.stroke(); } fin(); },
    qd_qunshou: () => { bg('shou', { ly: 170 }); grass(250, 60, '#2a3a14', 20); beast(50, 190, .9, 'fox', { col: '#d8a058' }); beast(146, 180, .9, 'deer', { col: '#c8a060', flip: 1 }); beast(98, 232, 1, 'dog', { col: '#b88a50' }); fin(); },
    qd_huaxing: () => { bg('shou', { li: .5 }); whirl(100, 140, 90, 'rgba(230,240,180,.7)', 3, 3, .9); beast(70, 110, 1.1, 'tiger', { col: 'rgba(216,168,74,.45)', line: 'rgba(90,46,16,.4)' }); beast(120, 196, .6, 'fox', { col: '#e8c060' }); sparks(100, 150, 40, 70, '#f0ffc0'); fin(); },
    qd_pusha: () => { bg('shou', { ly: 140 }); beast(100, 150, 1.6, 'tiger', { col: '#d89a3a' }); for (let i = 0; i < 3; i++) { c.save(); c.shadowColor = '#fff0d0'; c.shadowBlur = 10; c.strokeStyle = 'rgba(255,240,210,.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(130 + i * 14, 180); c.quadraticCurveTo(150 + i * 14, 210, 146 + i * 14, 250); c.stroke(); c.restore(); } fin(); },
    qd_chenghuangjia: () => { bg('shou', { ly: 120, li: .55 }); cloud(70, 220, 24, '#f2ecd0', '#8a7a3a', -1); cloud(150, 236, 20, '#f2ecd0', '#8a7a3a', 1); beast(100, 150, 1.6, 'horse', { col: '#efc860', mane: '#c4401a' }); for (let i = 0; i < 2; i++) { c.fillStyle = '#efc860'; c.beginPath(); c.moveTo(80 + i * 16, 132); c.quadraticCurveTo(74 + i * 16, 112, 84 + i * 16, 100); c.quadraticCurveTo(84 + i * 16, 118, 90 + i * 16, 130); c.fill(); } fin(); },
    qd_maolin: () => { bg('shou', { ly: 140 }); for (let i = 0; i < 6; i++) tree(20 + i * 34, 270 - (i % 2) * 10, .8 + (i % 3) * .12, '#3a2410', i % 2 ? '#4a7a2a' : '#5a8a3a'); grass(270, 40, '#2a4a14', 20); fin(); },
    qd_benjin: () => { bg('shou', { ly: 180 }); dust(100, 250, 16, 100, 'rgba(180,150,90,.35)'); beast(150, 160, 1.1, 'horse', { col: '#d8b060' }); beast(60, 190, 1.1, 'tiger', { col: '#c88a3a' }); beast(130, 232, 1, 'deer', { col: '#b89a58' }); beast(40, 250, .8, 'dog', { col: '#a88a50' }); fin(); },
    qd_wanshou: () => { bg('shou', { ly: 110, li: .5 }); sunDisc(100, 70, 20, { crow: 0, gl: .4 }); ridge(130, 20, '#1a1e08'); const K = ['deer', 'tiger', 'horse', 'fox', 'dog', 'deer', 'horse']; for (let i = 0; i < 7; i++) beast(26 + (i % 4) * 50 + (i >= 4 ? 24 : 0), 170 + Math.floor(i / 4) * 56, .8, K[i], { col: ['#e0b860', '#c88a3a', '#d8a858', '#b89a58'][i % 4] }); fin(); },
    qd_fu: null,
  };

  /* ---------- 对战的台面：漆案、中间一块织锦棋盘、两个主将的铜座 ---------- */
  const MATC = [['#5a2414', '#2a0e08'], ['#4a2a14', '#22120a'], ['#1e3a3a', '#0c1a1a'], ['#3a2448', '#160c1e'], ['#2e3a1e', '#121a0a']];
  const matCache = {};
  function mat(w, h, L, ci = -1) {
    const key = [w, h, L.LW, L.BW, L.y1, L.y2, L.th, ci].join(','); if (matCache[key]) return matCache[key];
    const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const g = cv.getContext('2d'), oc = c; c = g; g.scale(2, 2); SEED = 99 + ci * 7;
    try {
      c.fillStyle = lgrad(0, 0, 0, h, [[0, '#24160e'], [.5, '#1a100a'], [1, '#0e0805']]); c.fillRect(0, 0, w, h);
      c.globalAlpha = .1; c.strokeStyle = '#c89a60'; c.lineWidth = .8; for (let i = 0; i < 40; i++) { const y = rr(0, h); c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 40) c.lineTo(x, y + Math.sin(x / 70 + i) * 3); c.stroke(); } c.globalAlpha = 1;
      // 两边的栏
      for (const [x0, x1] of [[0, L.LW], [w - L.RW, w]]) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x0, 0, x1 - x0, h); c.strokeStyle = 'rgba(201,162,75,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 === 0 ? x1 - 1 : x0 + 1, 6); c.lineTo(x0 === 0 ? x1 - 1 : x0 + 1, h - 6); c.stroke(); }
      // 织锦棋盘
      const bx = L.LW + 6, bw = L.BW - 12, by = ci > -2 ? L.y1 - 9 : 10, bh = (ci > -2 ? L.y2 + L.th + 9 : h - 10) - by, r = 18, [ca, cb] = MATC[ci < 0 ? 0 : Math.floor(ci / 3) % MATC.length];
      const rr2 = (x, y, ww, hh, rad) => { c.beginPath(); c.moveTo(x + rad, y); c.arcTo(x + ww, y, x + ww, y + hh, rad); c.arcTo(x + ww, y + hh, x, y + hh, rad); c.arcTo(x, y + hh, x, y, rad); c.arcTo(x, y, x + ww, y, rad); c.closePath(); };
      c.save(); c.shadowColor = '#000'; c.shadowBlur = 18; c.shadowOffsetY = 6; rr2(bx, by, bw, bh, r); c.fillStyle = ca; c.fill(); c.restore();
      c.save(); rr2(bx, by, bw, bh, r); c.clip();
      c.fillStyle = rgrad(bx + bw / 2, by + bh / 2, 10, Math.max(bw, bh) * .7, [[0, ca], [1, cb]]); c.fillRect(bx, by, bw, bh);
      c.globalAlpha = .1; for (let i = 0; i < 26; i++) scroll(rr(bx - 20, bx + bw), rr(by, by + bh), rr(26, 46), rr(-.5, .5) + (R() < .5 ? Math.PI : 0), '#f0c870', rr(2, 3.2), R() < .5 ? 1 : -1); c.globalAlpha = 1;
      // 中线一条回纹带
      const my = L.y1 + L.th + 6; if (ci > -2) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(bx, my - 5, bw, 10); c.globalAlpha = .55; for (let x = bx + 20; x < bx + bw - 20; x += 16) leiwen(x, my - 3, 6, '#d8b060', 1); c.globalAlpha = 1; }
      c.fillStyle = 'rgba(255,240,210,.04)'; for (let i = 0; i < 600; i++) c.fillRect(rr(bx, bx + bw), rr(by, by + bh), 1, 1);
      c.restore();
      rr2(bx + .5, by + .5, bw - 1, bh - 1, r); c.strokeStyle = '#c9a24b'; c.lineWidth = 2; c.stroke(); rr2(bx + 5, by + 5, bw - 10, bh - 10, r - 4); c.strokeStyle = 'rgba(201,162,75,.45)'; c.lineWidth = 1; c.stroke();
      for (const [x, y, a] of [[bx + 8, by + 8, 0], [bx + bw - 8, by + 8, Math.PI / 2], [bx + bw - 8, by + bh - 8, Math.PI], [bx + 8, by + bh - 8, -Math.PI / 2]]) { c.save(); c.translate(x, y); c.rotate(a); scroll(0, 0, 22, .25, '#e2c070', 2.2, 1, 1.7); c.restore(); }
      // 主将的铜座
      if (ci > -2) for (const y of [L.y0 + L.HZ / 2, L.yhm + L.HZ / 2]) { const x = L.LW + L.BW / 2, rad = L.HZ * .78; glow(x, y, rad * 1.5, 'rgba(240,190,110,.18)'); c.fillStyle = rgrad(x, y - rad * .3, rad * .2, rad, [[0, '#6a4a22'], [1, '#2a1a0c']]); c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fill(); ring(x, y, rad, '#c9a24b', 1.6); ring(x, y, rad - 4, 'rgba(201,162,75,.4)', 1);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; c.strokeStyle = 'rgba(226,192,112,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + Math.cos(a) * (rad - 4), y + Math.sin(a) * (rad - 4)); c.lineTo(x + Math.cos(a) * (rad - 1), y + Math.sin(a) * (rad - 1)); c.stroke(); } }
      // 手牌那一截压暗
      c.fillStyle = lgrad(0, L.yh - 10, 0, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.55)']]); c.fillRect(L.LW, L.yh - 10, L.BW, h - L.yh + 10);
    } finally { c = oc; }
    return matCache[key] = cvURL(cv, 'image/jpeg', .85);
  }

  /* ---------- 对战台面第二版（照炉石）：一整块帛面棋盘，漆框金边，上下正中各一个托主将的圆座 ---------- */
  const mat2Cache = {};
  function mat2(w, h, L, ci = -1) {
    const key = [w, h, L.SW, L.H, L.y1, L.y2, L.mh, ci].join(','); if (mat2Cache[key]) return mat2Cache[key];
    const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const g = cv.getContext('2d'), oc = c; c = g; g.scale(2, 2); SEED = 31 + ci * 5;
    const TONE = [['#e2cfa6', '#bf9f6c'], ['#dccaa2', '#b89868'], ['#d2d0b0', '#9aa080'], ['#d8c6b4', '#a8907c'], ['#d6cca0', '#a8a070']][ci < 0 ? 0 : Math.floor(ci / 3) % 5];
    const rr2 = (x, y, ww, hh, rad) => { c.beginPath(); c.moveTo(x + rad, y); c.arcTo(x + ww, y, x + ww, y + hh, rad); c.arcTo(x + ww, y + hh, x, y + hh, rad); c.arcTo(x, y + hh, x, y, rad); c.arcTo(x, y, x + ww, y, rad); c.closePath(); };
    try {
      // 桌面：深色木纹
      c.fillStyle = lgrad(0, 0, 0, h, [[0, '#24170e'], [1, '#100a06']]); c.fillRect(0, 0, w, h);
      c.globalAlpha = .09; c.strokeStyle = '#d0a060'; c.lineWidth = .8; for (let i = 0; i < 34; i++) { const y = rr(0, h); c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 30) c.lineTo(x, y + Math.sin(x / 60 + i) * 3); c.stroke(); } c.globalAlpha = 1;
      const x0 = L.SW + 2, x1 = w - L.SW - 2, cx = w / 2, R = L.H * .5 + 9, ty = L.y0 + L.H * .5, by = L.yhm + L.H * .5;
      const top = ty + R * .35, bot = by - R * .35, rad = 22;
      // 外框：漆
      c.save(); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 16; c.shadowOffsetY = 5; c.fillStyle = '#2a1408';
      rr2(x0, top - 10, x1 - x0, bot - top + 20, rad + 8); c.fill(); for (const y of [ty, by]) { c.beginPath(); c.arc(cx, y, R + 10, 0, TAU); c.fill(); } c.restore();
      c.fillStyle = lgrad(0, top, 0, bot, [[0, '#3a1c0c'], [.5, '#4a2410'], [1, '#2a1408']]); rr2(x0 + 2, top - 8, x1 - x0 - 4, bot - top + 16, rad + 6); c.fill();
      for (const y of [ty, by]) { c.beginPath(); c.arc(cx, y, R + 8, 0, TAU); c.fill(); }
      // 帛面
      c.save(); rr2(x0 + 9, top - 1, x1 - x0 - 18, bot - top + 2, rad); c.clip();
      c.fillStyle = rgrad(cx, (top + bot) / 2, 20, Math.max(x1 - x0, bot - top) * .65, [[0, TONE[0]], [1, TONE[1]]]); c.fillRect(x0, top, x1 - x0, bot - top);
      c.globalAlpha = .13; for (let i = 0; i < 26; i++) scroll(rr(x0 - 20, x1), rr(top, bot), rr(26, 48), rr(-.5, .5) + (R < 0 ? 0 : (i % 2 ? Math.PI : 0)), '#7a4e22', rr(2, 3.2), i % 3 ? 1 : -1); c.globalAlpha = 1;
      for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(120,80,30,.06)' : 'rgba(255,250,235,.08)'; c.fillRect(rr(x0, x1), rr(top, bot), 1.2, 1.2); }
      // 中线：一道淡回纹
      const my = L.cy; c.fillStyle = 'rgba(110,70,30,.12)'; c.fillRect(x0 + 9, my - 6, x1 - x0 - 18, 12); c.globalAlpha = .35; for (let x = x0 + 30; x < x1 - 30; x += 15) leiwen(x, my - 3, 6, '#6a4218', 1); c.globalAlpha = 1;
      c.fillStyle = lgrad(0, top, 0, top + 18, [[0, 'rgba(60,30,10,.3)'], [1, 'rgba(60,30,10,0)']]); c.fillRect(x0, top, x1 - x0, 18);
      c.restore();
      // 金线
      c.strokeStyle = '#d8b060'; c.lineWidth = 2; rr2(x0 + 9, top - 1, x1 - x0 - 18, bot - top + 2, rad); c.stroke();
      c.strokeStyle = 'rgba(216,176,96,.45)'; c.lineWidth = 1; rr2(x0 + 4, top - 6, x1 - x0 - 8, bot - top + 12, rad + 5); c.stroke();
      // 主将的圆座：漆圆、金圈、一圈刻度
      for (const y of [ty, by]) { c.fillStyle = rgrad(cx, y - 6, 4, R + 6, [[0, '#5a3016'], [1, '#2a1408']]); c.beginPath(); c.arc(cx, y, R + 6, 0, TAU); c.fill();
        ring(cx, y, R + 6, '#d8b060', 2); ring(cx, y, R + 2, 'rgba(216,176,96,.5)', 1);
        for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; c.strokeStyle = 'rgba(232,200,120,.55)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(cx + Math.cos(a) * (R + 3), y + Math.sin(a) * (R + 3)); c.lineTo(cx + Math.cos(a) * (R + 6), y + Math.sin(a) * (R + 6)); c.stroke(); } }
      // 四角金卷
      for (const [x, y, a] of [[x0 + 14, top + 4, 0], [x1 - 14, top + 4, Math.PI / 2], [x1 - 14, bot - 4, Math.PI], [x0 + 14, bot - 4, -Math.PI / 2]]) { c.save(); c.translate(x, y); c.rotate(a); scroll(0, 0, 24, .25, '#a8742e', 2.4, 1, 1.7); c.restore(); }
      // 右边结束回合的托
      const ey = L.cy; c.fillStyle = '#2a1408'; rr2(w - L.SW + 2, ey - 36, L.SW - 6, 72, 16); c.fill(); c.strokeStyle = 'rgba(216,176,96,.55)'; c.lineWidth = 1.2; c.stroke();
      // 手牌那一截压暗
      c.fillStyle = lgrad(0, L.yh - 6, 0, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.55)']]); c.fillRect(0, L.yh - 6, w, h - L.yh + 6);
    } finally { c = oc; }
    return mat2Cache[key] = cvURL(cv, 'image/jpeg', .86);
  }

  /* ---------- 对战台面第三版：漆盘 + 帛面 + 玉璧托主将 ---------- */
  // 卡背：黑漆、朱边、金云气，中间一枚朱印「契」
  let BACK = null;
  function back() {
    if (BACK) return BACK; const W2 = 64, H2 = 90, cv = document.createElement('canvas'); cv.width = W2 * 3; cv.height = H2 * 3; const g = cv.getContext('2d'), oc = c; c = g; g.scale(3, 3); SEED = 77;
    try {
      c.fillStyle = lgrad(0, 0, W2, H2, [[0, '#2e1a10'], [1, '#0e0705']]); c.fillRect(0, 0, W2, H2);
      c.strokeStyle = '#a8301c'; c.lineWidth = 2.4; c.strokeRect(4, 4, W2 - 8, H2 - 8); c.strokeStyle = '#d8b060'; c.lineWidth = .8; c.strokeRect(7, 7, W2 - 14, H2 - 14);
      c.globalAlpha = .55; for (let i = 0; i < 6; i++) scroll(10 + (i % 2) * 22, 16 + Math.floor(i / 2) * 26, 18, i % 2 ? Math.PI : 0, '#d8b060', 1.6, i % 3 ? 1 : -1, 1.6); c.globalAlpha = 1;
      c.fillStyle = rgrad(W2 / 2, H2 / 2, 2, 15, [[0, '#d8402a'], [1, '#8a1a0c']]); c.beginPath(); c.arc(W2 / 2, H2 / 2, 13, 0, TAU); c.fill(); ring(W2 / 2, H2 / 2, 13, '#e8c060', 1.4);
      c.fillStyle = '#f6e0a8'; c.font = `15px ${typeof FT !== 'undefined' ? FT : 'serif'}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('契', W2 / 2, H2 / 2 + 1);
    } finally { c = oc; }
    return BACK = cvURL(cv, 'image/png');
  }
  const mat3Cache = {};
  function mat3(w, h, L, ci = -1) {
    const key = [w, h, L.SW, L.H, L.y1, L.y2, L.mh, ci].join(','); if (mat3Cache[key]) return mat3Cache[key];
    const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const g = cv.getContext('2d'), oc = c; c = g; g.scale(2, 2); SEED = 41 + ci * 3;
    const rr2 = (x, y, ww, hh, rad) => { c.beginPath(); c.moveTo(x + rad, y); c.arcTo(x + ww, y, x + ww, y + hh, rad); c.arcTo(x + ww, y + hh, x, y + hh, rad); c.arcTo(x, y + hh, x, y, rad); c.arcTo(x, y, x + ww, y, rad); c.closePath(); };
    const SILK = [['#f0e2bf', '#c9a873'], ['#eee0c0', '#c4a676'], ['#e6e4c8', '#aeb08a'], ['#ece0cc', '#bea48c'], ['#e8e2bc', '#b4ac7c']][ci < 0 ? 0 : Math.floor(ci / 3) % 5];
    try {
      // 1 漆案：黑里透红，满铺淡金云气纹
      c.fillStyle = rgrad(w / 2, h * .45, 40, Math.max(w, h) * .8, [[0, '#2c1610'], [1, '#0a0504']]); c.fillRect(0, 0, w, h);
      c.globalAlpha = .1; for (let y = 10; y < h; y += 42) for (let x = (y / 42 % 2) * 40 - 20; x < w + 40; x += 80) scroll(x, y, 30, 0, '#d8a858', 2.2, (x / 80 | 0) % 2 ? 1 : -1, 1.6); c.globalAlpha = 1;
      const x0 = L.SW + 4, x1 = w - L.SW - 4, cx = w / 2, ty = L.y0 + L.H / 2, by = L.yhm + L.H / 2, Rm = L.H / 2 + 11;
      const top = ty + Rm * .2, bot = by - Rm * .2, RIM = 13, rad = 26;
      // 2 漆盘外沿：投影、黑漆厚边、上沿一道高光、朱红一圈、金线
      c.save(); c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 22; c.shadowOffsetY = 8; rr2(x0, top, x1 - x0, bot - top, rad); c.fillStyle = '#120806'; c.fill(); c.restore();
      rr2(x0, top, x1 - x0, bot - top, rad); c.fillStyle = lgrad(0, top, 0, bot, [[0, '#3a2016'], [.08, '#1e100a'], [.92, '#170c07'], [1, '#2a160e']]); c.fill();
      c.strokeStyle = 'rgba(255,214,160,.28)'; c.lineWidth = 1.2; rr2(x0 + .6, top + .6, x1 - x0 - 1.2, bot - top - 1.2, rad); c.stroke();
      c.strokeStyle = '#9a2a16'; c.lineWidth = 4; rr2(x0 + 6, top + 6, x1 - x0 - 12, bot - top - 12, rad - 5); c.stroke();
      c.fillStyle = '#e0b860'; for (let x = x0 + 30; x < x1 - 30; x += 22) for (const y of [top + 6, bot - 6]) { c.beginPath(); c.arc(x, y, .9, 0, TAU); c.fill(); }
      // 3 帛面
      const fx0 = x0 + RIM, fy0 = top + RIM, fw = x1 - x0 - 2 * RIM, fh = bot - top - 2 * RIM;
      c.save(); rr2(fx0, fy0, fw, fh, rad - 10); c.clip();
      c.fillStyle = rgrad(cx, (fy0 + fy0 + fh) / 2 - fh * .1, 10, Math.max(fw, fh) * .62, [[0, SILK[0]], [.7, SILK[1]], [1, '#9a7a4a']]); c.fillRect(fx0, fy0, fw, fh);
      c.globalAlpha = .045; c.fillStyle = '#5a3a18'; for (let y = fy0; y < fy0 + fh; y += 2) c.fillRect(fx0, y, fw, .5); c.globalAlpha = .035; c.fillStyle = '#fff8e8'; for (let x = fx0; x < fx0 + fw; x += 2) c.fillRect(x, fy0, .5, fh); c.globalAlpha = 1;
      for (let i = 0; i < 14; i++) { const sx = rr(fx0, fx0 + fw), sy = rr(fy0, fy0 + fh), sr = rr(20, 70); c.fillStyle = rgrad(sx, sy, 0, sr, [[0, 'rgba(120,80,30,.07)'], [1, 'rgba(120,80,30,0)']]); c.fillRect(sx - sr, sy - sr, sr * 2, sr * 2); }
      // 帛上淡淡画的山水：左右两头的远山、几缕云
      c.globalAlpha = .13; for (const [mx, fl] of [[fx0 + 40, 1], [fx0 + fw - 40, -1]]) { for (let k = 0; k < 3; k++) peak(mx + fl * k * 22, fy0 + fh * (.5 + k * .04), 70 - k * 10, 46 - k * 8, '#4a3a28'); }
      c.globalAlpha = .1; for (let i = 0; i < 6; i++) scroll(rr(fx0 + 20, fx0 + fw - 60), rr(fy0 + 14, fy0 + fh - 14), rr(30, 50), rr(-.3, .3) + (i % 2 ? Math.PI : 0), '#a83a1e', 3, i % 3 ? 1 : -1); c.globalAlpha = 1;
      // 中线：朱底黑回纹一道带子，金边
      const my = L.cy, bh2 = 11; c.fillStyle = '#7a2412'; c.fillRect(fx0, my - bh2 / 2, fw, bh2); c.globalAlpha = .8; for (let x = fx0 + 8; x < fx0 + fw - 8; x += 13) leiwen(x, my - 3.2, 5.5, '#1a0a04', 1.1); c.globalAlpha = 1;
      c.fillStyle = '#e0b860'; c.fillRect(fx0, my - bh2 / 2 - 1.5, fw, 1.2); c.fillRect(fx0, my + bh2 / 2 + .3, fw, 1.2);
      // 帛面四周压暗一点、上方一团光
      c.fillStyle = lgrad(0, fy0, 0, fy0 + 26, [[0, 'rgba(40,20,6,.35)'], [1, 'rgba(40,20,6,0)']]); c.fillRect(fx0, fy0, fw, 26);
      c.fillStyle = lgrad(0, fy0 + fh - 22, 0, fy0 + fh, [[0, 'rgba(40,20,6,0)'], [1, 'rgba(40,20,6,.3)']]); c.fillRect(fx0, fy0 + fh - 22, fw, 22);
      for (const [a0, a1] of [[fx0, fx0 + 26], [fx0 + fw, fx0 + fw - 26]]) { c.fillStyle = lgrad(a0, 0, a1, 0, [[0, 'rgba(40,20,6,.3)'], [1, 'rgba(40,20,6,0)']]); c.fillRect(Math.min(a0, a1), fy0, 26, fh); }
      c.restore();
      c.strokeStyle = '#d8b060'; c.lineWidth = 1.6; rr2(fx0, fy0, fw, fh, rad - 10); c.stroke();
      // 4 四角铜包角
      for (const [x, y, a] of [[x0, top, 0], [x1, top, Math.PI / 2], [x1, bot, Math.PI], [x0, bot, -Math.PI / 2]]) { c.save(); c.translate(x, y); c.rotate(a);
        c.fillStyle = lgrad(0, 0, 30, 30, [[0, '#f0d890'], [.5, '#b8873a'], [1, '#6a4416']]); c.beginPath(); c.moveTo(4, 4); c.lineTo(38, 4); c.quadraticCurveTo(30, 9, 26, 12); c.quadraticCurveTo(20, 16, 14, 14); c.quadraticCurveTo(16, 20, 12, 26); c.quadraticCurveTo(9, 30, 4, 38); c.closePath(); c.fill(); c.strokeStyle = 'rgba(40,20,6,.8)'; c.lineWidth = 1; c.stroke();
        c.strokeStyle = 'rgba(60,30,8,.7)'; c.lineWidth = 1; c.beginPath(); c.arc(14, 14, 4, Math.PI * .2, Math.PI * 1.8); c.stroke(); c.fillStyle = '#fff0c0'; c.beginPath(); c.arc(9, 9, 1.4, 0, TAU); c.fill(); c.restore(); }
      // 5 玉璧：托两边主将
      for (const y of [ty, by]) {
        c.save(); c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 10; c.shadowOffsetY = 3; c.fillStyle = '#1a2a20'; c.beginPath(); c.arc(cx, y, Rm, 0, TAU); c.fill(); c.restore();
        c.fillStyle = rgrad(cx - Rm * .3, y - Rm * .4, 4, Rm * 1.1, [[0, '#e4f0dc'], [.5, '#8fb498'], [1, '#3e6a52']]); c.beginPath(); c.arc(cx, y, Rm, 0, TAU); c.arc(cx, y, Rm - 9, 0, TAU, true); c.fill();
        c.fillStyle = 'rgba(30,60,40,.35)'; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; c.beginPath(); c.arc(cx + Math.cos(a) * (Rm - 4.5), y + Math.sin(a) * (Rm - 4.5), 1.3, 0, TAU); c.fill(); }
        ring(cx, y, Rm, '#d8b060', 1.4); ring(cx, y, Rm - 9, 'rgba(20,40,28,.8)', 1.2);
        c.fillStyle = '#0e0806'; c.beginPath(); c.arc(cx, y, Rm - 9.5, 0, TAU); c.fill(); }
      // 6 右边：结束回合的铜座、两个牌堆的托；符力的牌子
      const ex = w - L.SW / 2, er = Math.min(L.SW - 14, 74) / 2 + 2;
      c.fillStyle = rgrad(ex, my - 6, 4, er + 4, [[0, '#4a2a14'], [1, '#1a0c06']]); c.beginPath(); c.arc(ex, my, er + 3, 0, TAU); c.fill(); ring(ex, my, er + 3, '#c9a24b', 1.6); ring(ex, my, er - 1, 'rgba(201,162,75,.4)', 1);
      for (const [yy, hh] of [[6, 46], [h - 52, 46]]) { rr2(w - L.SW + 2, yy, L.SW - 6, hh, 10); c.fillStyle = 'rgba(20,10,6,.75)'; c.fill(); c.strokeStyle = 'rgba(201,162,75,.5)'; c.lineWidth = 1; c.stroke(); }
      // 7 手牌那一截压暗
      c.fillStyle = lgrad(0, L.yh - 4, 0, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.6)']]); c.fillRect(0, L.yh - 4, w, h - L.yh + 4);
    } finally { c = oc; }
    return mat3Cache[key] = cvURL(cv, 'image/jpeg', .88);
  }
  const cache = {};
  function url(k) {
    if (cache[k]) return cache[k]; const f = P[k]; if (!f) return null;
    const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const g = cv.getContext('2d'), oc = c; c = g; g.scale(2, 2);
    SEED = 7; for (const ch of k) SEED = (SEED * 31 + ch.charCodeAt(0)) % 2147483646 + 1;
    try { f(); } finally { c = oc; }
    return cache[k] = cvURL(cv, 'image/jpeg', .88);
  }
  // 出手时拿在主将手里挥的兵器：透明底，刃朝上，握把在下面（140×200，握点约在 x 中线偏右、y 90%）
  const spCache = {};
  function sprite(kind) {
    if (spCache[kind]) return spCache[kind]; const cv = document.createElement('canvas'); cv.width = 280; cv.height = 400; const g = cv.getContext('2d'), oc = c; c = g; g.scale(2, 2); SEED = 11;
    try {
      if (kind === 'yue') axe(95, 42, 1.4, 0, 1); else if (kind === 'qi') { axe(95, 42, 1.45, 0); } else if (kind === 'spade') spade(70, 50, 1.2, 0);
      else if (kind === 'bow') bow(88, 100, 1.3, 0, 0); else ge(95, 36, 1.4, 0);
    } finally { c = oc; }
    return spCache[kind] = cv.toDataURL('image/png');
  }
  return { url, mat, mat2, mat3, back, sprite, has: k => !!P[k] };
})();
