/* ================= 主城：每个阵营一张画（静的部分画一遍存着，火光每帧描） =================
   封星 · 钟塔城：石墙、钟楼、城门、蓝旗。逐星 · 扶桑营：夯土城墙、双阙、扶桑树、青铜鼎、旌旗灯笼（画法在文件后半 bakeCityStar）。 */
const CITY = {};
const CITY_SPOT = {      // 画面上三处能点的地方（按画面宽高的比例）：出城、副本、商人
  seal: { gate: [.8, .5], dg: [.635, .27], shop: [.27, .56], hero: [.44, .93], fires: [[.705, .52, 1], [.895, .52, 1], [.2, .5, .7]] },
  /* 扶桑营是按「地面线 + 设计单位」画的（du: 1）：fires / lamps / suns 写成 [横向比例, 横向偏移, 离地面线的高度, 大小]，偏移和高度的单位是 u（宽 866、高 400 时 u = 1）；gl 是遗迹那团光离地面线多高 */
  star: { gate: [.82, .5], dg: [.56, .2], shop: [.2, .67], hero: [.42, .93], du: 1, gl: -116,
    fires: [[.585, 0, -7, 1.9], [.82, -100, -40, .75], [.82, 100, -40, .75]],
    lamps: [[.2, -80, -52, 30], [.2, 80, -52, 30], [.82, -47, -106, 26], [.82, 47, -106, 26], [.065, 150, -104, 28], [.065, 196, -96, 28]],
    suns: [[.065, -30, -150, 7], [.065, 4, -178, 8], [.065, 48, -190, 7], [.065, 96, -182, 8.5], [.065, 132, -152, 7], [.065, 170, -168, 7.5], [.065, 214, -140, 7], [.065, 60, -142, 6.5], [.065, -42, -186, 7]] },
};
function bakeCity(fac, W, H, bs) {
  if (fac === 'star') return bakeCityStar(W, H, bs);
  const cv = mkCv(W * bs, H * bs), c = cv.getContext('2d'), R = mkRng(fac === 'seal' ? 5 : 8), seal = fac === 'seal'; c.scale(bs, bs); c.lineJoin = 'round';
  let g = c.createLinearGradient(0, 0, 0, H * .62); if (seal) { g.addColorStop(0, '#0b0f1a'); g.addColorStop(.6, '#1b2536'); g.addColorStop(1, '#34384a') } else { g.addColorStop(0, '#120c10'); g.addColorStop(.55, '#3a1e1c'); g.addColorStop(1, '#6a3a26') } c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(255,255,255,' + (.15 + R() * .5) + ')'; c.fillRect(R() * W, R() * H * .4, 1, 1) }
  // 天边那道坠星留下的光：遗迹就在那个方向
  { const x = W * CITY_SPOT[fac].dg[0], y = H * .44; g = c.createRadialGradient(x, y, 0, x, y, W * .26); g.addColorStop(0, 'rgba(130,200,255,.5)'); g.addColorStop(.4, 'rgba(100,130,255,.14)'); g.addColorStop(1, 'rgba(100,130,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H * .6); c.strokeStyle = 'rgba(190,230,255,.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + W * .16, y - H * .4); c.lineTo(x + 4, y - 14); c.stroke() }
  const hill = (y0, amp, col, sd) => { const Q = mkRng(sd); c.beginPath(); c.moveTo(0, H); let x = 0; c.lineTo(0, y0); while (x < W) { x += 30 + Q() * 60; c.lineTo(x, y0 - Q() * amp) } c.lineTo(W, H); c.closePath(); c.fillStyle = col; c.fill() };
  hill(H * .46, H * .16, seal ? '#161d2a' : '#2a1716', 3); hill(H * .5, H * .08, seal ? '#111620' : '#1d1112', 4);
  { const x = W * CITY_SPOT[fac].dg[0], y = H * .47; c.fillStyle = '#0a0c12'; c.beginPath(); c.moveTo(x - 30, y + 8); c.lineTo(x - 24, y - 14); c.lineTo(x - 10, y - 24); c.lineTo(x + 12, y - 25); c.lineTo(x + 25, y - 13); c.lineTo(x + 30, y + 8); c.closePath(); c.fill(); c.fillStyle = 'rgba(150,220,255,.9)'; c.beginPath(); c.moveTo(x - 6, y + 8); c.lineTo(x - 6, y - 6); c.quadraticCurveTo(x, y - 14, x + 6, y - 6); c.lineTo(x + 6, y + 8); c.closePath(); c.fill() }
  const gy = H * .6;      // 地面线
  if (seal) {
    // 城墙
    c.fillStyle = '#2a2c33'; c.fillRect(0, gy - H * .26, W, H * .26); for (let x = 0; x < W; x += 26) { c.fillStyle = '#2a2c33'; c.fillRect(x, gy - H * .26 - 10, 15, 10) }
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; for (let r = 0; r < 7; r++) { const y = gy - H * .26 + r * H * .04; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (r % 2) * 20; x < W; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + H * .04); c.stroke() } }
    g = c.createLinearGradient(0, gy - H * .3, 0, gy); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,.1)'); c.fillStyle = g; c.fillRect(0, gy - H * .3, W, H * .3);
    // 钟楼
    { const x = W * .5, w = W * .075, top = H * .06; c.fillStyle = '#23252c'; c.fillRect(x - w / 2, top + 30, w, gy - top - 30); c.fillStyle = '#30333c'; c.fillRect(x - w / 2, top + 30, w * .3, gy - top - 30); c.fillStyle = '#1a1c22'; c.beginPath(); c.moveTo(x - w * .7, top + 32); c.lineTo(x, top - 14); c.lineTo(x + w * .7, top + 32); c.closePath(); c.fill(); c.strokeStyle = '#0a0b0e'; c.lineWidth = 1.5; c.stroke(); c.strokeRect(x - w / 2, top + 30, w, gy - top - 30);
      c.fillStyle = '#f0dca0'; c.beginPath(); c.arc(x, top + 62, w * .32, 0, TAU); c.fill(); c.strokeStyle = '#3a3020'; c.lineWidth = 2; c.stroke(); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, top + 62); c.lineTo(x, top + 62 - w * .22); c.moveTo(x, top + 62); c.lineTo(x + w * .16, top + 66); c.stroke(); for (const yy of [.3, .42]) { c.fillStyle = '#e8b860'; c.fillRect(x - 4, H * yy, 8, 12) } }
    // 城门
    { const x = W * .8, w = W * .13, h = H * .3; c.fillStyle = '#31333b'; c.fillRect(x - w / 2 - 14, gy - h - 16, w + 28, h + 16); for (let i = 0; i < 5; i++) { c.fillStyle = '#31333b'; c.fillRect(x - w / 2 - 14 + i * (w + 28) / 4.4, gy - h - 26, 14, 10) } c.strokeStyle = '#0a0b0e'; c.lineWidth = 1.5; c.strokeRect(x - w / 2 - 14, gy - h - 16, w + 28, h + 16);
      c.beginPath(); c.moveTo(x - w / 2 + 8, gy); c.lineTo(x - w / 2 + 8, gy - h * .55); c.quadraticCurveTo(x, gy - h, x + w / 2 - 8, gy - h * .55); c.lineTo(x + w / 2 - 8, gy); c.closePath(); c.fillStyle = '#08090c'; c.fill(); c.strokeStyle = '#555864'; c.lineWidth = 4; c.stroke();
      g = c.createLinearGradient(0, gy - h * .7, 0, gy); g.addColorStop(0, 'rgba(60,80,120,.0)'); g.addColorStop(1, 'rgba(90,120,170,.4)'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(20,22,28,.9)'; c.lineWidth = 2; for (let i = 1; i < 6; i++) { const xx = x - w / 2 + 8 + i * (w - 16) / 6; c.beginPath(); c.moveTo(xx, gy - h * .52); c.lineTo(xx, gy - h * .9 + Math.abs(i - 3) * 9); c.stroke() } }
    // 货摊
    { const x = W * .27, y = gy + H * .03; c.fillStyle = '#3a2c1e'; c.fillRect(x - 50, y - 24, 100, 26); c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.4; c.strokeRect(x - 50, y - 24, 100, 26); c.fillStyle = '#2a4470'; c.beginPath(); c.moveTo(x - 60, y - 60); c.lineTo(x + 60, y - 60); c.lineTo(x + 52, y - 42); c.lineTo(x - 52, y - 42); c.closePath(); c.fill(); c.stroke(); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#d8c070' : '#2a4470'; c.fillRect(x - 52 + i * 21, y - 60, 21, 5) } c.strokeStyle = '#3a2c1e'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 52, y - 42); c.lineTo(x - 52, y); c.moveTo(x + 52, y - 42); c.lineTo(x + 52, y); c.stroke(); for (let i = 0; i < 5; i++) { c.fillStyle = ['#a23a2c', '#b89a55', '#6f7882', '#58c060', '#a23a2c'][i]; c.beginPath(); c.arc(x - 34 + i * 17, y - 28, 5, 0, TAU); c.fill() } }
    for (const bx of [.14, .4, .64, .95]) { const x = W * bx, y = gy - H * .22; c.fillStyle = '#2b4470'; c.beginPath(); c.moveTo(x - 11, y); c.lineTo(x + 11, y); c.lineTo(x + 11, y + 52); c.lineTo(x, y + 44); c.lineTo(x - 11, y + 52); c.closePath(); c.fill(); c.strokeStyle = '#0a0b0e'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#d8c070'; c.beginPath(); c.moveTo(x, y + 10); c.lineTo(x + 3, y + 19); c.lineTo(x + 8, y + 22); c.lineTo(x + 3, y + 25); c.lineTo(x, y + 34); c.lineTo(x - 3, y + 25); c.lineTo(x - 8, y + 22); c.lineTo(x - 3, y + 19); c.closePath(); c.fill() }
  }
  // 地面
  g = c.createLinearGradient(0, gy, 0, H); if (seal) { g.addColorStop(0, '#2b2c30'); g.addColorStop(1, '#17181b') } else { g.addColorStop(0, '#3a2c20'); g.addColorStop(1, '#1b1410') } c.fillStyle = g; c.fillRect(0, gy, W, H - gy);
  if (seal) { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; for (let r = 0; r < 9; r++) { const y = gy + (H - gy) * (r / 9) * (r / 9), y2 = gy + (H - gy) * ((r + 1) / 9) * ((r + 1) / 9), n = 26 - r * 2; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let i = 0; i <= n; i++) { const x = W / 2 + (i - n / 2 + (r % 2) * .5) * W / n * (1 + r * .08); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y2); c.stroke() } } }
  for (let i = 0; i < 160; i++) { const y = gy + R() * (H - gy), r = 10 + R() * 50; c.fillStyle = i % 2 ? 'rgba(0,0,0,.12)' : seal ? 'rgba(120,130,150,.05)' : 'rgba(150,110,70,.06)'; c.beginPath(); c.ellipse(R() * W, y, r, r * .3, 0, 0, TAU); c.fill() }
  // 火盆、篝火的座子
  for (const [fx, fy, s] of CITY_SPOT[fac].fires) { const x = W * fx, y = H * fy; if (s > 2) { c.strokeStyle = '#1e1610'; c.lineWidth = 7; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(x + k * 26, y + 8); c.lineTo(x - k * 8, y - 14); c.stroke() } c.fillStyle = '#17120e'; c.beginPath(); c.ellipse(x, y + 8, 44, 10, 0, 0, TAU); c.fill() } else { c.strokeStyle = '#0c0b0a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x, y + 30 * s + 20); c.stroke(); c.fillStyle = '#2a2623'; c.beginPath(); c.moveTo(x - 11 * s, y - 2); c.lineTo(x + 11 * s, y - 2); c.lineTo(x + 7 * s, y + 8); c.lineTo(x - 7 * s, y + 8); c.closePath(); c.fill(); c.stroke() } }
  g = c.createRadialGradient(W / 2, H * .55, H * .3, W / 2, H * .55, W * .62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  return cv;
}
function paintCity(c, fac, t, hero) {
  const V = cityView(), W = V.w, H = V.h, Z = PXS * V.z, key = fac + '|' + Math.round(W) + '|' + Math.round(H); if (!CITY[fac] || CITY[fac].key !== key) CITY[fac] = { key, cv: bakeCity(fac, W, H, Math.min(2, Z)) };      /* 主城这页单独换算：大屏按宽 866 画，高度多出来的给场景（61_city.js 的 cityView） */
  c.setTransform(Z, 0, 0, Z, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(CITY[fac].cv, 0, 0, W, H);
  const S = CITY_SPOT[fac]; LIGHTS.length = 0;
  if (S.du) {      // 扶桑营：位置跟着地面线和设计单位走
    const u = Math.min(W / 866, H / 400), gy = H * .6, px = p => W * p[0] + p[1] * u, py = p => gy + p[2] * u;
    for (const p of S.fires) { const x = px(p), y = py(p), s = p[3] * u; drawFlame(c, x, y, s, t, p[0] * 9 + p[1]); LIGHTS.push({ x, y: y - 10 * s, r: (62 + Math.sin(t * 11 + p[1]) * 5) * (1 + s * .75), c: 'fire', a: .5 }) }
    S.lamps.forEach((p, i) => LIGHTS.push({ x: px(p), y: py(p), r: (p[3] + Math.sin(t * 2.3 + i * 1.7) * 2) * u, c: 'fire', a: .42 + Math.sin(t * 3.1 + i) * .05 }));
    S.suns.forEach((p, i) => LIGHTS.push({ x: px(p), y: py(p), r: p[3] * (3 + Math.sin(t * 1.2 + i * 2.1) * .5) * u, c: 'fire', a: .2 + Math.sin(t * 1.2 + i * 2.1) * .05 }));
    LIGHTS.push({ x: W * S.dg[0], y: gy + S.gl * u, r: (34 + Math.sin(t * 1.5) * 6) * u, c: 'cyan', a: .55 });
  } else {
    for (const [fx, fy, s] of S.fires) { const x = W * fx, y = H * fy; drawFlame(c, x, y, s, t, fx * 9); LIGHTS.push({ x, y: y - 10 * s, r: (70 + Math.sin(t * 11 + fx * 20) * 5) * (s > 2 ? 2.4 : 1.3), c: 'fire', a: .5 }) }
    LIGHTS.push({ x: W * S.dg[0], y: H * .45, r: 40 + Math.sin(t * 1.5) * 6, c: 'cyan', a: .7 });
  }
  if (hero && typeof cityFolk === 'function') cityFolk(c, fac, t);      /* 主城里走动的模拟玩家、公会旗（66_social.js），画在自己后面 */
  if (hero) { const P = cityHero(W, H), x = P.x, y = P.y, L = heroLook(hero), sc = P.s; c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(x, y + 2, 16 * sc, 5 * sc, 0, 0, TAU); c.fill(); drawHuman(c, x, y, L, { a: PI / 2 - .5, walk: 0, mv: 0, t, s: sc }) }      /* 站哪、多大看 61_city.js 的 cityHero */
  c.globalCompositeOperation = 'lighter'; for (const L of LIGHTS) { c.globalAlpha = Math.min(1, L.a); c.drawImage(GLOW[L.c] || GLOW.white, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2) } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; LIGHTS.length = 0;
  c.setTransform(PXS, 0, 0, PXS, 0, 0);      /* 换回全局的：外面接着按 LW × LH 盖一层暗色 */
}

/* ================= 东土 · 扶桑营（重画） =================
   山海经味道的营寨：夯土城墙、双阙城门、扶桑树（枝上栖着九个太阳，第十个正从山后升起）、青铜鼎里烧着火、旌旗、灯笼、战鼓。
   画法跟人物一样：墨线勾边、平涂、两三层明暗。清晨的暖色（朱红、金、青绿），跟钟塔城冷蓝的夜色分得开。
   坐标：地面线在 y = 0，往上是负；单位 u 跟着屏幕缩放（宽 866、高 400 时 u = 1）；横向位置用画面宽度的比例。
   会亮的东西（火、灯笼、太阳）的位置写在 CITY_SPOT.star 里，这里画座子，paintCity 每帧描光。 */
function bakeCityStar(W, H, bs) {
  const cv = mkCv(W * bs, H * bs), c = cv.getContext('2d'), R = mkRng(8), S = CITY_SPOT.star;
  const u = Math.min(W / 866, H / 400), gy = H * .6, DW = W / u, SKY = gy / u, GND = (H - gy) / u, K = '#17110d';
  c.scale(bs * u, bs * u); c.translate(0, SKY); c.lineJoin = 'round'; c.lineCap = 'round';
  const pth = a => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]) };
  const fs = (fill, lw, st) => { if (fill) { c.fillStyle = fill; c.fill() } if (lw !== 0) { c.strokeStyle = st || K; c.lineWidth = lw || 1.6; c.stroke() } };
  const poly = (a, fill, lw, st) => { pth(a); c.closePath(); fs(fill, lw, st) };
  const line = (a, col, lw) => { pth(a); c.strokeStyle = col || K; c.lineWidth = lw || 1.6; c.stroke() };
  const rect = (x, y, w, h, fill, lw) => { c.beginPath(); c.rect(x, y, w, h); fs(fill, lw) };
  const ell = (x, y, rx, ry, fill, lw) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); fs(fill, lw) };
  const at = (x, y, fn) => { c.save(); c.translate(x, y); fn(); c.restore() };
  const limb = (a, w, col, hi) => { pth(a); c.strokeStyle = K; c.lineWidth = w + 3.2; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); if (hi) { c.save(); c.translate(-w * .2, -w * .12); pth(a); c.strokeStyle = hi; c.lineWidth = w * .34; c.stroke(); c.restore() } };
  const pos = p => [p[0] * DW + p[1], p[2]];
  const TILE = '#34474d', TILE_D = '#222d31', EARTH = '#8f6c47', EARTH_L = '#a8845a', EARTH_D = '#6c4f35', VERM = '#b23a2a', VERM_D = '#832920', GOLDC = '#e8b85a', WOOD = '#6c4029', WOOD_L = '#8c5a38', BRZ = '#3f6a5b', BRZ_L = '#5d917c', BRZ_D = '#2a4a41';
  /* 屋顶：两头翘起的檐，瓦垄，檐口一道朱红，正脊两头起翘 */
  const roof = (cx, y, w, h, rk) => {
    const hw = w / 2, tp = h * .36, rw = w * (rk || .27);
    c.beginPath(); c.moveTo(cx - hw, y - tp); c.quadraticCurveTo(cx - hw * .55, y + 1, cx, y + 1); c.quadraticCurveTo(cx + hw * .55, y + 1, cx + hw, y - tp); c.quadraticCurveTo(cx + hw * .6, y - h * .4, cx + rw, y - h); c.lineTo(cx - rw, y - h); c.quadraticCurveTo(cx - hw * .6, y - h * .4, cx - hw, y - tp); c.closePath(); fs(TILE, 1.8);
    c.save(); c.clip(); c.fillStyle = 'rgba(255,222,170,.13)'; c.fillRect(cx - hw, y - h, w, h * .42); for (let i = -7; i <= 7; i++) line([cx + i * rw / 7.4, y - h, cx + i * hw / 6.6, y + 3], 'rgba(8,12,14,.42)', 1); c.restore();
    c.beginPath(); c.moveTo(cx - hw + 4, y - tp + 3.4); c.quadraticCurveTo(cx - hw * .55, y + 3.6, cx, y + 3.6); c.quadraticCurveTo(cx + hw * .55, y + 3.6, cx + hw - 4, y - tp + 3.4); c.strokeStyle = VERM; c.lineWidth = 2.4; c.stroke();
    poly([cx - rw - 7, y - h - 7, cx - rw - 2, y - h - 3.4, cx + rw + 2, y - h - 3.4, cx + rw + 7, y - h - 7, cx + rw + 4, y - h + 1.6, cx - rw - 4, y - h + 1.6], TILE_D, 1.5);
  };
  /* 灯笼 */
  const lantern = (x, y, k) => at(x, y, () => { c.scale(k, k); line([0, -15, 0, -8], K, 1.2); rect(-3.2, -9, 6.4, 3, GOLDC, 1.2); ell(0, 0, 7.4, 7, '#d2482e', 1.5); c.fillStyle = '#f08a52'; c.beginPath(); c.ellipse(-1.6, -.6, 3.2, 5.4, 0, 0, TAU); c.fill(); c.fillStyle = '#ffd890'; c.beginPath(); c.ellipse(-1.2, .4, 1.5, 2.8, 0, 0, TAU); c.fill(); line([-4.4, -5.4, -4.4, 5.4], 'rgba(90,20,12,.5)', .8); line([4.4, -5.4, 4.4, 5.4], 'rgba(90,20,12,.5)', .8); rect(-2.6, 6.2, 5.2, 2.4, GOLDC, 1.2); line([0, 8.6, 0, 15], VERM, 1.6) });
  /* 旌旗：竖长的一幅，燕尾，旗上一轮金日 */
  const banner = (x, y, col, col2, h) => at(x, y, () => { line([0, 6, 0, -h], K, 4.6); line([0, 6, 0, -h], '#4e3222', 2.2); ell(0, -h - 3, 3, 3, GOLDC, 1.3); line([-2, -h + 5, 27, -h + 6.5], K, 3.6); line([-2, -h + 5, 27, -h + 6.5], GOLDC, 1.6); poly([2, -h + 7, 26, -h + 8, 25, -h + 58, 14, -h + 49, 3, -h + 60], col, 1.6); poly([2, -h + 7, 9, -h + 7.3, 9, -h + 54.5, 3, -h + 60], col2, 0); ell(15, -h + 25, 6.2, 6.2, GOLDC, 1.3); c.fillStyle = col2; c.beginPath(); c.arc(15, -h + 25, 2.6, 0, TAU); c.fill(); line([9, -h + 40, 21, -h + 40], GOLDC, 1.4) });

  /* —— 天：从夜色褪到朝霞 —— */
  let g = c.createLinearGradient(0, -SKY, 0, -84); g.addColorStop(0, '#13111f'); g.addColorStop(.4, '#3a1d33'); g.addColorStop(.76, '#9a3f34'); g.addColorStop(1, '#f0a050'); c.fillStyle = g; c.fillRect(0, -SKY - 2, DW, SKY + 4);
  for (let i = 0; i < 44; i++) { c.fillStyle = 'rgba(255,236,200,' + (.15 + R() * .5) + ')'; c.fillRect(R() * DW, -SKY + R() * SKY * .4, 1.2, 1.2) }
  /* 第十个太阳正从山后升起来 */
  { const x = DW * .395, y = -118; g = c.createRadialGradient(x, y, 20, x, y, 170); g.addColorStop(0, 'rgba(255,214,130,.55)'); g.addColorStop(.45, 'rgba(250,150,80,.2)'); g.addColorStop(1, 'rgba(250,150,80,0)'); c.fillStyle = g; c.fillRect(x - 180, y - 180, 360, 360); ell(x, y, 56, 56, '#f7b656', 1.8, '#8a2a20'); ell(x, y, 45, 45, '#ffd688', 0); ell(x - 4, y - 4, 31, 31, '#ffeab0', 0);
    /* 日中有踆乌：三只脚的乌鸦 */
    at(x + 2, y - 10, () => { poly([-13, 1, -4, -5, 3, -6, 9, -10, 15, -8, 11, -5, 13, 0, 6, 6, -3, 7, -14, 12, -9, 5, -20, 4], '#3a1c18', 0); line([0, 6, -2, 13], '#3a1c18', 1.5); line([3, 6, 3, 13], '#3a1c18', 1.5); line([6, 5, 8, 12], '#3a1c18', 1.5) }) }
  /* 祥云：几道平涂的云带 */
  const cloud = (x, y, w, a) => { c.fillStyle = 'rgba(255,196,140,' + a + ')'; for (const [dx, dy, ww] of [[0, 0, w], [w * .16, -6, w * .6], [-w * .1, 6, w * .7]]) { c.beginPath(); c.moveTo(x + dx, y + dy - 3); c.lineTo(x + dx + ww, y + dy - 3); c.arc(x + dx + ww, y + dy, 3, -PI / 2, PI / 2); c.lineTo(x + dx, y + dy + 3); c.arc(x + dx, y + dy, 3, PI / 2, PI * 1.5); c.fill() } };
  cloud(DW * .5, -168, 110, .2); cloud(DW * .22, -150, 90, .16); cloud(DW * .68, -128, 120, .26); cloud(DW * .3, -116, 70, .3); cloud(DW * .9, -150, 80, .16);
  /* —— 远山：三层，越近越深 —— */
  const ridge = (base, amp, step, col, sd, ink) => { const Q = mkRng(sd); c.beginPath(); c.moveTo(-4, 4); c.lineTo(-4, base); let x = -4; while (x < DW + 4) { const d = step * (.5 + Q()); c.lineTo(x + d * .5, base - amp * (.35 + Q() * .65)); x += d; c.lineTo(x, base - amp * Q() * .25) } c.lineTo(DW + 4, 4); c.closePath(); fs(col, ink ? 1.4 : 0, 'rgba(23,17,13,.7)') };
  ridge(-104, 74, 96, '#7c3d3c', 3); ridge(-98, 50, 70, '#59303a', 4);
  { const x = DW * S.dg[0], y = S.gl;      // 坠星砸出来的遗迹，在远山上发着青光
    g = c.createRadialGradient(x, y, 0, x, y, 150); g.addColorStop(0, 'rgba(140,215,255,.5)'); g.addColorStop(.4, 'rgba(110,150,255,.14)'); g.addColorStop(1, 'rgba(100,130,255,0)'); c.fillStyle = g; c.fillRect(x - 150, y - 150, 300, 300);
    line([x + 128, y - 150, x + 5, y - 16], 'rgba(200,236,255,.6)', 1.5);
    poly([x - 30, y + 14, x - 25, y - 10, x - 12, y - 21, x + 11, y - 22, x + 25, y - 9, x + 30, y + 14], '#1a1622', 1.4); c.beginPath(); c.moveTo(x - 6, y + 14); c.lineTo(x - 6, y - 3); c.quadraticCurveTo(x, y - 11, x + 6, y - 3); c.lineTo(x + 6, y + 14); c.closePath(); c.fillStyle = 'rgba(160,226,255,.95)'; c.fill() }
  ridge(-94, 30, 54, '#3a2230', 5, 1);
  g = c.createLinearGradient(0, -128, 0, -86); g.addColorStop(0, 'rgba(255,170,100,0)'); g.addColorStop(1, 'rgba(255,170,100,.3)'); c.fillStyle = g; c.fillRect(0, -128, DW, 44);
  /* —— 墙后的旌旗 —— */
  banner(DW * .325, -84, VERM, VERM_D, 92); banner(DW * .445, -84, '#2f7c70', '#215a52', 80); banner(DW * .675, -84, VERM, VERM_D, 88);
  /* —— 夯土城墙：一层一层夯出来的，留着版筑的孔，垛口上压着瓦 —— */
  const WT = -92;
  { const a = [-6, 4, -6, WT]; for (let x = -10; x < DW + 30; x += 38) a.push(x, WT, x, WT - 13, x + 23, WT - 13, x + 23, WT); a.push(DW + 6, WT, DW + 6, 4); poly(a, EARTH, 1.8);
    c.save(); c.clip(); c.fillStyle = EARTH_L; c.fillRect(0, WT - 13, DW, 6); c.fillRect(0, WT, DW, 9); c.fillStyle = EARTH_D; c.fillRect(0, -30, DW, 34);
    for (let y = WT + 9; y < 0; y += 10.5) line([0, y, DW, y], 'rgba(58,36,20,.34)', 1);
    for (let i = 0; i < 46; i++) { const x = R() * DW, y = WT + 12 + R() * 70, w = 14 + R() * 40; c.fillStyle = i % 2 ? 'rgba(60,38,22,.16)' : 'rgba(255,220,160,.09)'; c.fillRect(x, y - y % 10.5 + 1, w, 9.5) }
    for (let r = 0; r < 3; r++) for (let x = 12 + (r % 2) * 24; x < DW; x += 48) { c.fillStyle = '#4a3322'; c.fillRect(x, WT + 17 + r * 21, 4.4, 3.4) }
    c.restore();
    for (let x = -10; x < DW + 30; x += 38) rect(x - 2, WT - 18, 27, 5.4, TILE, 1.4);
    for (const fx of [.14, .37, .52, .63, .97]) { const x = DW * fx; line([x, WT + 3, x - 3, WT + 15, x + 2, WT + 24, x - 1, WT + 36], 'rgba(40,24,14,.55)', 1.1) } }
  /* —— 地面：夯实的黄土，鼎周围铺了一圈石板，石板路通到城门 —— */
  g = c.createLinearGradient(0, 0, 0, GND); g.addColorStop(0, '#604a34'); g.addColorStop(.5, '#46362a'); g.addColorStop(1, '#2a2019'); c.fillStyle = g; c.fillRect(0, 0, DW, GND + 2);
  c.fillStyle = 'rgba(20,10,6,.4)'; c.fillRect(0, 0, DW, 6); line([0, 0, DW, 0], K, 1.8);
  for (let i = 0; i < 150; i++) { const y = 4 + R() * (GND - 4), r = 10 + R() * 46; c.fillStyle = i % 2 ? 'rgba(0,0,0,.1)' : 'rgba(190,140,90,.06)'; c.beginPath(); c.ellipse(R() * DW, y, r, r * .28, 0, 0, TAU); c.fill() }
  { const xg = DW * S.gate[0], xd = DW * S.fires[0][0], STONE = '#75644f';
    poly([xg - 36, 1, xg + 36, 1, xg + 52, 30, xd + 150, 62, xd + 96, 82, xg - 60, 26], STONE, 1.5); 
    c.beginPath(); c.ellipse(xd, 80, 168, 46, 0, 0, TAU); fs(STONE, 1.6); c.save(); c.clip(); c.fillStyle = 'rgba(255,226,170,.1)'; c.fillRect(xd - 170, 34, 340, 30);
    for (const k of [.36, .68]) { c.beginPath(); c.ellipse(xd, 80, 168 * k, 46 * k, 0, 0, TAU); c.strokeStyle = 'rgba(30,20,12,.5)'; c.lineWidth = 1.1; c.stroke() }
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .2; line([xd + Math.cos(a) * 168 * .36, 80 + Math.sin(a) * 46 * .36, xd + Math.cos(a) * 168, 80 + Math.sin(a) * 46], 'rgba(30,20,12,.5)', 1.1) } c.restore();
    for (let i = 1; i < 4; i++) line([xg - 36 - i * 7, 1 + i * 7, xg + 36 + i * 5, 1 + i * 8], 'rgba(30,20,12,.45)', 1.1) }
  for (let i = 0; i < 26; i++) { const x = R() * DW, y = 10 + R() * (GND - 16); ell(x, y, 2.4 + R() * 2.6, 1.6 + R() * 1.2, i % 2 ? '#7a6a56' : '#5a4c3e', 1) }
  for (let i = 0; i < 30; i++) { const x = R() * DW, y = 1 + R() * 3, h = 5 + R() * 5; for (const k of [-1, 0, 1]) line([x + k * 1.4, y, x + k * 3.4, y - h + Math.abs(k) * 2], '#4d6a48', 1.3) }

  /* —— 扶桑树：盘在营地西头的神木，九个太阳栖在枝上 —— */
  at(DW * .065, 0, () => {
    const BK = '#6a3a2b', BKL = '#93573c', LF = '#2f5f52', LFL = '#4b8c70', LFD = '#1e4039';
    /* 根 */
    for (const [x1, x2, y2] of [[-22, -52, 15], [-8, -20, 20], [14, 34, 19], [24, 62, 13]]) limb([x1, -6, (x1 + x2) / 2, y2 - 9, x2, y2], 9, BK, BKL);
    /* 枝：先画远的 */
    const br = [[[6, -112, -16, -150, -40, -178], 10], [[10, -116, 4, -160, -6, -206], 9], [[14, -108, 56, -132, 104, -168], 12], [[60, -134, 58, -170, 50, -196], 7], [[20, -100, 90, -112, 150, -126, 212, -128], 11], [[150, -126, 164, -148, 170, -164], 6.5], [[104, -168, 120, -176, 134, -180], 6]];
    for (const [a, w] of br) limb(a, w, BK, BKL);
    /* 干：弯着往上 */
    const trunk = () => { c.beginPath(); c.moveTo(-34, 8); c.bezierCurveTo(-12, -22, -30, -66, -14, -98); c.quadraticCurveTo(-10, -118, -14, -152); c.lineTo(24, -152); c.bezierCurveTo(14, -100, 40, -52, 30, -20); c.quadraticCurveTo(30, -4, 40, 8); c.closePath() }; trunk(); fs(BK, 2);
    c.save(); c.clip(); c.fillStyle = BKL; c.beginPath(); c.moveTo(-36, 8); c.bezierCurveTo(-12, -22, -30, -66, -14, -98); c.lineTo(-14, -154); c.lineTo(-2, -154); c.bezierCurveTo(-12, -84, -8, -40, -16, 8); c.closePath(); c.fill(); c.fillStyle = 'rgba(30,12,8,.3)'; c.beginPath(); c.moveTo(25, -154); c.bezierCurveTo(15, -100, 41, -52, 31, -20); c.quadraticCurveTo(31, -4, 42, 10); c.lineTo(24, 10); c.bezierCurveTo(14, -30, 22, -70, 12, -154); c.closePath(); c.fill(); c.restore();
    for (const [x, y, l] of [[2, -20, 18], [8, -52, 22], [0, -84, 16], [14, -30, 12], [-10, -40, 14]]) line([x, y, x + 3, y - l * .5, x - 1, y - l], 'rgba(30,12,8,.55)', 1.2);
    ell(6, -66, 4.4, 6, '#3a1c14', 1.2);
    /* 祈愿的红布条 */
    for (const [x, y, l] of [[84, -112, 20], [112, -118, 26], [176, -127, 22], [36, -104, 18], [128, -122, 15]]) { line([x, y, x + 2, y + l * .5, x - 1.5, y + l], K, 4); line([x, y, x + 2, y + l * .5, x - 1.5, y + l], '#c8442e', 2.2) }
    /* 叶：一团一团的，先垫墨再平涂，再压亮面暗面 */
    const clump = (x, y, r, n, sd) => { const Q = mkRng(sd), bs2 = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + Q(), d = r * (.35 + Q() * .4); bs2.push([x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d * .7, r * (.42 + Q() * .2)]) } bs2.push([x, y, r * .62]);
      c.fillStyle = K; for (const b of bs2) { c.beginPath(); c.arc(b[0], b[1], b[2] + 1.7, 0, TAU); c.fill() } c.fillStyle = LF; for (const b of bs2) { c.beginPath(); c.arc(b[0], b[1], b[2], 0, TAU); c.fill() }
      c.fillStyle = LFD; for (const b of bs2) if (b[1] > y) { c.beginPath(); c.arc(b[0] + 1, b[1] + b[2] * .42, b[2] * .6, 0, TAU); c.fill() }
      c.fillStyle = LFL; for (const b of bs2) if (b[1] <= y + 2) { c.beginPath(); c.arc(b[0] + b[2] * .18, b[1] - b[2] * .3, b[2] * .56, 0, TAU); c.fill() }
      c.strokeStyle = 'rgba(20,40,34,.6)'; c.lineWidth = 1.1; for (let i = 0; i < 3; i++) { const b = bs2[i]; c.beginPath(); c.arc(b[0], b[1] + 1, b[2] * .5, PI * .15, PI * .8); c.stroke() } };
    clump(-44, -184, 30, 6, 11); clump(-4, -202, 30, 6, 12); clump(50, -198, 30, 6, 13); clump(104, -178, 31, 6, 14); clump(140, -186, 22, 5, 15); clump(172, -166, 24, 5, 16); clump(216, -132, 23, 5, 17); clump(-34, -150, 20, 5, 18); clump(24, -168, 20, 5, 19); clump(2, -156, 19, 5, 21); clump(70, -150, 19, 5, 20);
  });
  /* 栖在枝上的九个太阳（光由 paintCity 每帧描） */
  for (const p of S.suns) { const [x, y] = pos(p), r = p[3]; g = c.createRadialGradient(x, y, r * .5, x, y, r * 3.2); g.addColorStop(0, 'rgba(255,190,90,.55)'); g.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = g; c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); ell(x, y, r, r, '#f6a83e', 1.5, '#7a2418'); ell(x - r * .12, y - r * .12, r * .62, r * .62, '#ffe090', 0) }
  for (const i of [4, 5]) { const [x, y] = pos(S.lamps[i]); lantern(x, y, 1) }

  /* —— 兵器架：戈、矛、钺 —— */
  at(DW * .335, 0, () => {
    line([-22, -6, 4, -86], K, 4.6); line([-22, -6, 4, -86], '#7a5236', 2.2); poly([4, -86, 0, -100, 5, -112, 9, -99], '#c8ccd0', 1.4); line([2, -84, -3, -74], VERM, 2.6);
    line([24, -6, 2, -92], K, 4.6); line([24, -6, 2, -92], '#7a5236', 2.2); poly([4, -84, 22, -92, 24, -86, 6, -78], '#b9bec4', 1.4); poly([1, -92, -1, -104, 4, -96], '#b9bec4', 1.3);
    line([0, -4, 0, -96], K, 4.6); line([0, -4, 0, -96], '#7a5236', 2.2); c.beginPath(); c.moveTo(-1, -82); c.quadraticCurveTo(-18, -78, -15, -96); c.quadraticCurveTo(-8, -90, -1, -92); c.closePath(); fs('#c8ccd0', 1.4); line([0, -76, 4, -66], VERM, 2.6);
    for (const sx of [-30, 30]) { rect(sx - 3, -46, 6, 48, WOOD, 1.6) } rect(-34, -40, 68, 5.4, WOOD_L, 1.6); rect(-34, -14, 68, 5.4, WOOD_L, 1.6);
  });
  /* —— 战鼓 —— */
  at(DW * .648, 0, () => {
    line([-20, 2, 14, -46], K, 6); line([-20, 2, 14, -46], WOOD, 3.4); line([20, 2, -14, -46], K, 6); line([20, 2, -14, -46], WOOD, 3.4);
    ell(0, -40, 25, 25, '#a8332a', 1.8); ell(0, -40, 19.5, 19.5, '#ead9b2', 1.5); c.fillStyle = '#f6ecd0'; c.beginPath(); c.arc(-3, -43, 12, 0, TAU); c.fill(); ell(0, -40, 5, 5, VERM, 1.2);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.fillStyle = GOLDC; c.beginPath(); c.arc(Math.cos(a) * 22.3, -40 + Math.sin(a) * 22.3, 1.5, 0, TAU); c.fill() }
    line([22, -62, 34, -78], K, 4); line([22, -62, 34, -78], WOOD_L, 2); ell(21, -61, 3.4, 3.4, VERM, 1.2);
  });

  /* —— 城门和双阙 —— */
  at(DW * S.gate[0], 0, () => {
    const layers = (x0, x1, y0) => { for (let y = y0 + 10; y < 0; y += 10.5) line([x0, y, x1, y], 'rgba(58,36,20,.34)', 1) };
    /* 左右两座阙：收分的夯土台，腰檐，上面一间朱红的小楼，再一重顶 */
    for (const sx of [-1, 1]) at(sx * 96, 0, () => {
      poly([-26, 3, -21, -126, 21, -126, 26, 3], EARTH, 1.8); c.save(); c.clip(); c.fillStyle = EARTH_L; c.fillRect(-26, -126, 13, 130); c.fillStyle = EARTH_D; c.fillRect(10, -126, 18, 130); c.fillRect(-28, -26, 56, 30); layers(-28, 28, -126); c.restore();
      rect(-17, -166, 34, 30, VERM_D, 1.6); rect(-11, -160, 22, 15, '#f2b45c', 1.4); line([-4, -160, -4, -145], K, 1.1); line([4, -160, 4, -145], K, 1.1); line([-11, -152.5, 11, -152.5], K, 1.1); for (const k of [-17, 17]) line([k, -166, k, -136], K, 1.6);
      rect(-22, -140, 44, 5, WOOD_L, 1.4); roof(0, -124, 76, 19, .3); roof(0, -165, 68, 27, .2); ell(0, -198, 3.6, 3.6, GOLDC, 1.4);
    });
    /* 门楼：比城墙高一截的夯土台，开一个门洞 */
    poly([-70, 3, -66, -118, 66, -118, 70, 3], EARTH, 1.8); c.save(); c.clip(); c.fillStyle = EARTH_L; c.fillRect(-70, -118, 140, 10); c.fillStyle = EARTH_D; c.fillRect(-72, -26, 144, 30); layers(-72, 72, -118); c.restore();
    pth([-36, 1, -36, -64, -24, -80, 24, -80, 36, -64, 36, 1]); c.strokeStyle = K; c.lineWidth = 10; c.stroke(); c.strokeStyle = '#7c4a2e'; c.lineWidth = 6.4; c.stroke();
    pth([-33, 1, -33, -63, -22.5, -77, 22.5, -77, 33, -63, 33, 1]); c.closePath(); fs('#0e0a09', 1.5); c.save(); c.clip(); g = c.createLinearGradient(0, -70, 0, 0); g.addColorStop(0, 'rgba(250,160,90,0)'); g.addColorStop(1, 'rgba(250,160,90,.55)'); c.fillStyle = g; c.fillRect(-34, -80, 68, 82);
    poly([-34, 2, -34, -66, -24, -60, -24, -4], VERM_D, 1.4); poly([34, 2, 34, -66, 24, -60, 24, -4], VERM_D, 1.4); c.fillStyle = GOLDC; for (const sx of [-29, 29]) for (let y = -52; y < -8; y += 11) { c.beginPath(); c.arc(sx, y, 1.3, 0, TAU); c.fill() } c.restore();
    rect(-22, -102, 44, 15, '#231710', 1.6); c.strokeStyle = GOLDC; c.lineWidth = 1.1; c.strokeRect(-19, -99, 38, 9); for (const k of [-10, 0, 10]) { c.fillStyle = GOLDC; c.fillRect(k - 2.4, -97, 4.8, 5) }
    /* 门楼上的一层木楼和大屋顶 */
    rect(-52, -146, 104, 28, VERM_D, 1.6); for (let k = -39; k <= 39; k += 26) { rect(k - 8, -140, 16, 15, '#f2b45c', 1.3); line([k, -140, k, -125], K, 1); line([k - 8, -132.5, k + 8, -132.5], K, 1) } for (let k = -52; k <= 52; k += 26) line([k, -146, k, -118], K, 2.2);
    rect(-60, -121, 120, 5, WOOD_L, 1.4); for (let k = -54; k <= 54; k += 12) rect(k - 3, -151, 6, 5, GOLDC, 1.1);
    roof(0, -150, 158, 34, .24); ell(0, -190, 4, 4, GOLDC, 1.4);
    for (const i of [2, 3]) { const p = S.lamps[i]; lantern(p[1], p[2], 1) }
    /* 门两边的青铜灯树（火由 paintCity 描） */
    for (const i of [1, 2]) { const x = S.fires[i][1], y = S.fires[i][2]; ell(x, 3, 10, 3.4, '#4a4038', 1.4); line([x, 2, x, y + 6], K, 5.6); line([x, 2, x, y + 6], BRZ, 3); ell(x, y + 22, 3.6, 2.6, BRZ_L, 1.2); poly([x - 10, y - 1, x + 10, y - 1, x + 6, y + 8, x - 6, y + 8], BRZ, 1.5); line([x - 8, y + 1.4, x + 8, y + 1.4], BRZ_L, 1.6) }
  });

  /* —— 市集的摊子：瓦顶木棚，挂着葫芦、药草，摆着陶罐 —— */
  at(DW * S.shop[0], 0, () => {
    rect(-60, -70, 120, 70, '#3a231b', 1.6); for (const y of [-50, -30]) { rect(-60, y, 120, 3.4, WOOD_L, 1.2) }
    /* 架子上的陶罐 */
    const jar = (x, y, k, col) => at(x, y, () => { c.scale(k, k); c.beginPath(); c.moveTo(-3, -12); c.lineTo(3, -12); c.lineTo(3.4, -9.4); c.quadraticCurveTo(8.4, -6, 6, 0); c.lineTo(-6, 0); c.quadraticCurveTo(-8.4, -6, -3.4, -9.4); c.closePath(); fs(col, 1.3); line([-5.4, -5, 5.4, -5], 'rgba(20,10,6,.5)', 1); rect(-3.6, -13.6, 7.2, 2.6, '#d8c49a', 1.1) });
    jar(-42, -50, 1, '#9a5a3a'); jar(-24, -50, .86, '#6f8a80'); jar(24, -50, .9, '#b8894e'); jar(42, -50, 1, '#8a3a2c'); jar(-34, -30, .9, '#b8894e'); jar(36, -30, 1, '#6f8a80');
    /* 挂着的葫芦（药水）和药草 */
    const gourd = (x, y, k) => at(x, y, () => { c.scale(k, k); line([0, -12, 0, -6], K, 1.2); ell(0, -2.6, 3.2, 3.4, '#d9a44a', 1.3); ell(0, 5, 5.2, 5.6, '#d9a44a', 1.3); c.fillStyle = '#f0c874'; c.beginPath(); c.arc(-1.4, 3.4, 2.2, 0, TAU); c.fill(); line([-2.6, .8, 2.6, .8], VERM, 1.6) });
    gourd(-10, -56, 1); gourd(4, -54, 1.15); for (const x of [-52, 16, 52]) { line([x, -68, x, -58], K, 1.1); for (const k of [-1, 0, 1]) { line([x, -58, x + k * 3.6, -46], K, 3); line([x, -58, x + k * 3.6, -46], '#5c8a54', 1.5) } }
    /* 柱子、柜台、垂下来的布 */
    for (const sx of [-66, 66]) rect(sx - 3.6, -74, 7.2, 76, WOOD, 1.6);
    rect(-72, -22, 144, 24, '#7a4a2d', 1.6); poly([-70, -22, 70, -22, 70, -6, 56, -1, 42, -6, 28, -1, 14, -6, 0, -1, -14, -6, -28, -1, -42, -6, -56, -1, -70, -6], VERM, 1.5); line([-70, -17, 70, -17], GOLDC, 1.5); rect(-76, -27, 152, 6, WOOD_L, 1.6);
    /* 柜台上：一摞铜钱、一把青铜短剑、两只小罐 */
    jar(-52, -27, .8, '#8a3a2c'); jar(50, -27, .95, '#6f8a80'); for (let i = 0; i < 3; i++) ell(-26, -29 - i * 2.6, 5.4, 2, GOLDC, 1.1); poly([4, -29, 26, -32, 30, -30, 26, -28.4], '#8fb0a0', 1.2); rect(-2, -31.4, 7, 3, '#6a3a26', 1.1);
    roof(0, -72, 184, 30, .3);
    for (const i of [0, 1]) { const p = S.lamps[i]; lantern(p[1], p[2], 1) }
  });

  /* —— 青铜鼎：营地正中，三足两耳，腹上一圈饕餮纹（火由 paintCity 描） —— */
  at(DW * S.fires[0][0], 80, () => {
    ell(0, 3, 70, 15, '#4c4239', 1.6); ell(0, -2, 62, 12.5, '#655949', 1.5); c.fillStyle = 'rgba(255,226,170,.14)'; c.beginPath(); c.ellipse(-6, -4.5, 48, 7, 0, PI, TAU); c.fill();
    rect(-6, -40, 12, 34, BRZ_D, 1.6);
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 40, -44); c.lineTo(sx * 24, -44); c.quadraticCurveTo(sx * 23, -18, sx * 26, -6); c.lineTo(sx * 27, 1); c.lineTo(sx * 41, 1); c.lineTo(sx * 39, -8); c.quadraticCurveTo(sx * 43, -24, sx * 40, -44); c.closePath(); fs(BRZ, 1.8); line([sx * 26.5, -5, sx * 39.5, -5], K, 1.1); c.fillStyle = BRZ_L; c.fillRect(sx > 0 ? 25.4 : -38.6, -40, 4.4, 30) }
    c.beginPath(); c.moveTo(-50, -82); c.lineTo(50, -82); c.bezierCurveTo(56, -56, 48, -40, 34, -36); c.lineTo(-34, -36); c.bezierCurveTo(-48, -40, -56, -56, -50, -82); c.closePath(); fs(BRZ, 2);
    c.save(); c.clip(); c.fillStyle = BRZ_L; c.fillRect(-56, -84, 22, 52); c.fillStyle = BRZ_D; c.fillRect(30, -84, 30, 52); c.fillRect(-56, -45, 112, 12);
    /* 饕餮纹：一圈带子，两只眼，回纹 */
    c.fillStyle = '#28443c'; c.fillRect(-56, -72, 112, 17); c.strokeStyle = '#8fc0a4'; c.lineWidth = 1.3; for (const sx of [-1, 1]) { c.strokeRect(sx * 13 - 5, -68.6, 10, 10); c.fillStyle = '#d8c070'; c.beginPath(); c.arc(sx * 13, -63.6, 2.3, 0, TAU); c.fill(); c.strokeRect(sx * 32 - 6, -68.6, 12, 10); c.strokeRect(sx * 32 - 2.6, -65.6, 5.2, 4) } line([0, -70, 0, -57], '#8fc0a4', 1.3); line([-56, -72, 56, -72], K, 1.2); line([-56, -55, 56, -55], K, 1.2); c.restore();
    for (const sx of [-1, 1]) { pth([sx * 31, -86, sx * 31, -100, sx * 44, -100, sx * 44, -86]); c.strokeStyle = K; c.lineWidth = 7.6; c.stroke(); c.strokeStyle = BRZ; c.lineWidth = 4.4; c.stroke(); line([sx * 31, -99, sx * 31, -88], BRZ_L, 1.4) }
    rect(-55, -89, 110, 8, BRZ, 1.8); c.fillStyle = BRZ_L; c.fillRect(-54, -88.2, 60, 2.6); c.fillStyle = '#1a1210'; c.beginPath(); c.ellipse(0, -88, 44, 3, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,170,70,.55)'; c.beginPath(); c.ellipse(0, -87.6, 34, 2.2, 0, 0, TAU); c.fill();
  });

  g = c.createRadialGradient(DW / 2, -20, 150, DW / 2, -20, DW * .66); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,4,6,.62)'); c.fillStyle = g; c.fillRect(0, -SKY - 2, DW, SKY + GND + 4);
  return cv;
}

/* 建角色页上的阵营小图：整幅画横着取一条（不压扁）。那一格又宽又矮，所以按它在屏幕上的宽高比裁；页面还没排好时等下一帧再画 */
const CITY_BAND = { seal: .38, star: .4 };      // 这一条的中线在画面高度的哪里
function paintCityThumb(cv, fac) {
  const r = cv.getBoundingClientRect(); if (!(r.width > 4 && r.height > 4)) { if (!cv._w) { cv._w = 1; requestAnimationFrame(() => { cv._w = 0; if (cv.isConnected) paintCityThumb(cv, fac) }) } return }
  const asp = r.width / r.height, BW = 866, BH = 400, c = cv.getContext('2d'), b = spr('cth_' + fac + cv.width, () => bakeCity(fac, BW, BH, Math.max(.5, cv.width / BW))), k = b.width / BW;
  const hb = Math.min(BH, BW / asp), y0 = Math.max(0, Math.min(BH - hb, BH * CITY_BAND[fac] - hb / 2));
  c.clearRect(0, 0, cv.width, cv.height); c.drawImage(b, 0, y0 * k, b.width, hb * k, 0, 0, cv.width, cv.height);
}
