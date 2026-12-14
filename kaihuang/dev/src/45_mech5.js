/* ================= 第四个小副本「流波海墟」的机制画面（内核在 23_mech5.js） =================
   挂进旧流程的只有 40_render.js 里单独的三行：drawMech 里调 drawMech5（地上的：雷环、缺口、海水、潮印的落脚圈，画在人和怪下面）、
   drawMechTop 里调 drawMechTop5（头顶的记号、雷骨、大泡、壳，画在人和怪上面）、drainEvents 末尾把事件再过一遍 mech5Events（大字、声音、特效）。
   画风照旧：墨线 #17110d 勾边、平涂、两三层明暗，点一点金和朱红；雷是青白的，海是深蓝的。 */
const M5C = { ink: '#17110d', bolt: '190,235,255', gold: '#ffd766', teal: '#6fe0d0', sea: '18,52,96' };
function m5Name(G, id) { const u = G.byId[id]; return !u ? '' : u === G.player ? '你' : u.name.split(' · ').pop() }
/* 一段抖动的雷（屏幕坐标）：从 (x0,y0) 到 (x1,y1)，中间抖 n 下 */
function m5Zap(c, x0, y0, x1, y1, n, amp, col, w) {
  c.beginPath(); c.moveTo(x0, y0); for (let i = 1; i < n; i++) { const k = i / n; c.lineTo(lerp(x0, x1, k) + (Math.random() - .5) * amp, lerp(y0, y1, k) + (Math.random() - .5) * amp) } c.lineTo(x1, y1);
  c.strokeStyle = 'rgba(' + col + ',.35)'; c.lineWidth = w * 3; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = w; c.stroke();
}
/* 一圈带缺口的雷环（世界坐标的圆心、半径；缺口方向 g、半宽 half）；锯齿抖一抖 */
function m5RingArc(c, x, y, R, g, half, a, w) {
  const Z = VIEW.z, [X, Y] = W2S(x, y), n = Math.max(24, Math.round(R / 9)), a0 = g + half, span = TAU - half * 2;
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round';
  for (const [lw, col] of [[w * 3.2, 'rgba(90,170,255,' + (.25 * a) + ')'], [w * 1.4, 'rgba(' + M5C.bolt + ',' + (.75 * a) + ')'], [w * .55, 'rgba(255,255,255,' + a + ')']]) {
    c.beginPath(); for (let i = 0; i <= n; i++) { const an = a0 + span * i / n, j = i && i < n ? (Math.random() - .5) * 9 : 0, rr = (R + j) * Z; const px = X + Math.cos(an) * rr, py = Y + Math.sin(an) * rr * KY; i ? c.lineTo(px, py) : c.moveTo(px, py) }
    c.strokeStyle = col; c.lineWidth = lw; c.stroke();
  }
  c.restore();
}
/* 一根雷兽骨（屏幕坐标，横着放）：两头大骨节，中间一截，裹着雷 */
function m5BoneArt(c, X, Y, s, t, rot) {
  c.save(); c.translate(X, Y); c.rotate(rot || 0); c.scale(s, s); c.lineJoin = 'round';
  const L = M5C.ink; c.strokeStyle = L; c.lineWidth = 1.6;
  c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(-13, -3); c.lineTo(13, -3); c.lineTo(13, 3); c.lineTo(-13, 3); c.closePath(); c.fill(); c.stroke();
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { c.beginPath(); c.arc(sx * 15, sy * 3.6, 4.4, 0, TAU); c.fill(); c.stroke() }
  c.fillStyle = '#fff6e0'; c.fillRect(-12, -2.4, 24, 1.6);
  c.strokeStyle = '#8fd8ff'; c.lineWidth = 1.2; c.beginPath(); for (let i = -12; i <= 12; i += 4) { c.moveTo(i, -2); c.lineTo(i + 2, 2) } c.stroke();      // 骨面上刻的雷纹
  c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const a = t * 7 + i * PI + Math.random(), r = 16 * s; m5Zap(c, X + Math.cos(a) * r * .6, Y + Math.sin(a) * r * .4, X + Math.cos(a + 1.3) * r * 1.4, Y + Math.sin(a + 1.3) * r * .9, 4, 6 * s, M5C.bolt, 1.1) } c.restore();
  LIGHTS.push({ x: X, y: Y, r: 30 * s, c: 'cyan', a: .8 });
}
/* 大泡：半透明的球，上面一块高光、边上一圈亮线；a 透明度，wob 晃 */
function m5Bubble(c, X, Y, r, t, ph, a) {
  const w = 1 + Math.sin(t * 4 + ph) * .04, h = 1 - Math.sin(t * 4 + ph) * .04;
  c.save(); c.globalAlpha = a; const g = c.createRadialGradient(X - r * .3, Y - r * .35, r * .1, X, Y, r); g.addColorStop(0, 'rgba(220,250,255,.35)'); g.addColorStop(.7, 'rgba(90,170,210,.18)'); g.addColorStop(1, 'rgba(150,220,255,.45)');
  c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, r * w, r * h, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(23,17,13,.7)'; c.lineWidth = 1.4; c.stroke(); c.strokeStyle = 'rgba(210,245,255,.85)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, Y, r * w - 2, r * h - 2, 0, PI * .95, PI * 1.6); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(X - r * .38, Y - r * .42, r * .18, r * .1, -.6, 0, TAU); c.fill(); c.beginPath(); c.arc(X + r * .32, Y + r * .3, r * .06, 0, TAU); c.fill();
  c.restore();
}
function drawMech5(c, G, t) {
  const M = G.m5, Z = VIEW.z, P = G.player, pu = .5 + .5 * Math.sin(t * 9); if (!M) return;
  if (M.base) { c.fillStyle = 'rgba(10,20,40,.14)'; c.fillRect(0, 0, LW, LH) }      // 归墟：整个暗下去
  // 海水：圈外铺一层深蓝的水、边上一圈白浪；先亮着的时候只画要涨到的那一圈
  const W = m5Water(G), T = M.tide;
  if (W || (T && T.ph === 0)) {
    const [CX, CY] = W2S(M.cx, M.cy);
    if (W) { const R = W * Z; c.save(); c.beginPath(); c.rect(0, 0, LW, LH); c.ellipse(CX, CY, R, R * KY, 0, 0, TAU); c.clip('evenodd');
      c.fillStyle = 'rgba(30,90,150,' + (.42 + .05 * pu) + ')'; c.fillRect(0, 0, LW, LH);
      c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (let i = 0, nW = FX.low ? 24 : 60; i < nW; i++) { const sx = (i * 137.5 + t * 26 * (i % 2 ? 1 : -1)) % (LW + 80) - 40, sy = (i * 61.7) % LH, ph = t * 2.4 + i; c.strokeStyle = 'rgba(150,215,255,' + (.18 + .14 * Math.sin(ph)) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx - 14, sy); c.quadraticCurveTo(sx - 7, sy - 4, sx, sy); c.quadraticCurveTo(sx + 7, sy + 4, sx + 14, sy); c.stroke() }      /* 水面上一道道小浪 */
      c.globalCompositeOperation = 'source-over'; c.strokeStyle = 'rgba(120,190,230,.3)'; c.lineWidth = 1.6; for (let i = 1; i < 8; i++) { const rr = R + i * 46 * Z + Math.sin(t * 2 + i) * 6 * Z; c.beginPath(); c.ellipse(CX, CY, rr, rr * KY, 0, t * .3 + i, t * .3 + i + 2.2); c.stroke() }
      c.restore();
      c.strokeStyle = 'rgba(230,250,255,' + (.75 + .2 * pu) + ')'; c.lineWidth = 3; c.setLineDash([14, 8]); c.lineDashOffset = -t * 30; c.beginPath(); c.ellipse(CX, CY, R, R * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      if (!FX.low && Math.random() < .5) { const an = Math.random() * TAU; part({ x: M.cx + Math.cos(an) * W, y: M.cy + Math.sin(an) * W, z: 2, vz: 40 + Math.random() * 40, life: .5, r: 3, c: 'ice' }) } }
    if (T && T.ph <= 1) { const R1 = T.R1 * Z; c.strokeStyle = 'rgba(150,240,170,' + (.6 + .35 * pu) + ')'; c.lineWidth = 2.6; c.setLineDash([10, 7]); c.beginPath(); c.ellipse(CX, CY, R1, R1 * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(120,230,150,.07)'; c.fill();
      txt(c, T.ph === 0 ? '要涨潮了 · 站进这一圈 ' + Math.ceil(T.t) : '涨潮 · 站进圈里', CX, CY + R1 * KY + 18, '700 14px ' + FONT, '#b8f5c8', 'center', 3) }
  }
  // 潮印：两种颜色的落脚圈（同色的站一个圈）
  const Mk = M.mark; if (Mk) { const A = m5MarkSpots(G, Mk); A.forEach((p, i) => { const [X, Y] = W2S(p.x, p.y), r = Mk.a.r * .55 * Z, col = i ? '111,224,208' : '255,214,102'; c.fillStyle = 'rgba(' + col + ',.08)'; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(' + col + ',' + (.55 + .3 * pu) + ')'; c.lineWidth = 2; c.setLineDash([6, 6]); c.stroke(); c.setLineDash([]) }) }
  // 雷环：没顿地前先画三道缺口（绿，标 1 2 3）；顿下去的雷环往外扩
  const R = M.ring; if (R) {
    const [X, Y] = W2S(R.x, R.y);
    const dP = len2(P.x - R.x, P.y - R.y), ni = R.waves.findIndex(q => q.R <= dP + P.r + 14);      /* 下一圈还没扫过自己的那一道缺口最亮 */
    R.waves.forEach((w, i) => {
      if (w.R > R.a.max) return; const next = ni === i;
      if (w.R < 0 || next) { const r0 = 60 * Z, r1 = (w.R < 0 ? 300 : Math.max(300, w.R + 80)) * Z, al = w.R < 0 && !next ? .35 : .75 + .2 * pu; c.fillStyle = 'rgba(120,235,150,' + (al * .22) + ')'; c.beginPath(); c.ellipse(X, Y, r1, r1 * KY, 0, w.g - R.a.half, w.g + R.a.half); c.lineTo(X + Math.cos(w.g + R.a.half) * r0, Y + Math.sin(w.g + R.a.half) * r0 * KY); c.ellipse(X, Y, r0, r0 * KY, 0, w.g + R.a.half, w.g - R.a.half, true); c.closePath(); c.fill(); c.strokeStyle = 'rgba(150,245,170,' + al + ')'; c.lineWidth = next ? 2.4 : 1.4; c.stroke();
        const lx = X + Math.cos(w.g) * 150 * Z, ly = Y + Math.sin(w.g) * 150 * Z * KY; txt(c, (i + 1) + '', lx, ly + 6, '700 ' + (next ? 20 : 15) + 'px ' + FONTN, next ? '#c8ffd0' : '#8ac89a', 'center', 3) }
      if (w.R >= 0) m5RingArc(c, R.x, R.y, w.R, w.g, R.a.half, 1 - Math.max(0, w.R - 600) / 300, 4);
    });
    if (R.t < R.a.wind) { const k = R.t / R.a.wind; c.strokeStyle = 'rgba(' + M5C.bolt + ',' + (.3 + .4 * k) + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, (40 + k * 20) * Z, (40 + k * 20) * Z * KY, 0, 0, TAU); c.stroke(); LIGHTS.push({ x: X, y: Y - 50 * Z, r: (60 + 60 * k) * Z, c: 'cyan', a: .4 + .4 * k }) }
  }
  // 雷骨：拿着的人脚下一圈（快炸了变红），离他最近能接的人脚下一个金圈
  const Bn = M.bone; if (Bn && !(Bn.fly > 0)) { const h = G.byId[Bn.h]; if (h && h.alive) {
    const [X, Y] = W2S(h.x, h.y), k = Bn.hold / Bn.a.fuse, hot = k > .6, r = (h.r + 18) * Z; c.strokeStyle = hot ? 'rgba(255,90,60,' + (.7 + .3 * pu) + ')' : 'rgba(' + M5C.bolt + ',.8)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, -PI / 2, -PI / 2 + TAU * clamp(k, 0, 1)); c.stroke();
    if (Bn.hold >= Bn.a.arm) { const n = m5BoneTo(G, Bn, h); if (n) { const [X2, Y2] = W2S(n.x, n.y); c.setLineDash([5, 6]); c.lineDashOffset = -t * 30; c.strokeStyle = 'rgba(255,214,102,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, Y); c.lineTo(X2, Y2); c.stroke(); c.setLineDash([]); c.beginPath(); c.ellipse(X2, Y2, (n.r + 10) * Z, (n.r + 10) * Z * KY, 0, 0, TAU); c.stroke() } }
  } }
}
function drawMechTop5(c, G, t) {
  const M = G.m5; if (!M) return; const Z = VIEW.z, P = G.player, pu = .5 + .5 * Math.sin(t * 9);
  const mark = (u, s, col, big) => { const [X, Y] = W2S(u.x, u.y), y = Y - (uz(u) + 86) * Z - pu * 3; c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X, y + 13); c.lineTo(X - 9, y); c.lineTo(X + 9, y); c.closePath(); c.fill(); c.stroke(); txt(c, s, X, y - 5, '700 ' + (big ? 14 : 12) + 'px ' + FONT, col, 'center', 3) };
  // 雷骨：飞过去的、拿在头顶的；发麻的人头上一道小雷
  const Bn = M.bone; if (Bn) {
    const h = G.byId[Bn.h], e = G.byId[Bn.e];
    if (h && h.alive && e) { const [HX, HY] = W2S(h.x, h.y), k = Bn.fly > 0 ? 1 - Bn.fly / .6 : 1, [EX, EY] = W2S(e.x, e.y), x = lerp(EX, HX, k), y = lerp(EY - 70 * Z, HY - 92 * Z, k) - Math.sin(k * PI) * 80 * Z;
      m5BoneArt(c, x, y + Math.sin(t * 6) * 2, 1.1 * Z + .25, t, Bn.fly > 0 ? t * 14 : Math.sin(t * 3) * .25);
      if (!(Bn.fly > 0)) { const left = Math.max(0, Bn.a.fuse - Bn.hold); txt(c, h === P ? (Bn.hold >= Bn.a.arm ? '雷骨在你身上 · 碰一下队友传出去 ' : '雷骨在你身上 ') + Math.ceil(left) : '雷骨 ' + Math.ceil(left), HX, HY - 112 * Z, '700 ' + (h === P ? 14 : 12) + 'px ' + FONT, left < 2.5 ? '#ff7050' : '#bfeeff', 'center', 3) } }
    for (const id in Bn.numb) if (Bn.numb[id] > G.t) { const u = G.byId[id]; if (u && u.alive && u.id !== Bn.h) { const [X, Y] = W2S(u.x, u.y); txt(c, '麻', X, Y - (uz(u) + 70) * Z, '700 12px ' + FONT, '#8fd8ff', 'center', 3); if (Math.random() < .3) { c.save(); c.globalCompositeOperation = 'lighter'; m5Zap(c, X - 8, Y - 40 * Z, X + 8, Y - 20 * Z, 3, 5, M5C.bolt, 1); c.restore() } } }
  }
  // 雷环：自己在不在下一圈的缺口里
  const R = M.ring; if (R && P.alive) { const g = m5RingSpot(G, R, P); if (g) { const w = R.waves.find(q => q.R < len2(P.x - R.x, P.y - R.y) + P.r + 14), ok = w && Math.abs(angDiff(w.g, Math.atan2(P.y - R.y, P.x - R.x))) <= R.a.half; mark(P, ok ? '在缺口里' : '站进缺口！', ok ? '#9fe08a' : '#ff5a48', !ok) } }
  // 缩壳：壳罩着它；写「停手」
  const S = M.shell; if (S) { const e = G.byId[S.e]; if (e && e.alive) {
    const [X, Y] = W2S(e.x, e.y), rx = (e.r + 34) * Z, ry = (e.r + 46) * Z, cy = Y - 30 * Z;
    c.save(); c.globalAlpha = .55; const g = c.createRadialGradient(X - rx * .3, cy - ry * .4, 4, X, cy, rx); g.addColorStop(0, 'rgba(210,150,120,.5)'); g.addColorStop(1, 'rgba(120,50,40,.55)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, cy, rx, ry, 0, PI, TAU); c.lineTo(X + rx, Y); c.ellipse(X, Y, rx, rx * KY, 0, 0, PI); c.closePath(); c.fill(); c.restore();
    c.strokeStyle = M5C.ink; c.lineWidth = 2; c.beginPath(); c.ellipse(X, cy, rx, ry, 0, PI, TAU); c.stroke();
    c.fillStyle = '#d8c8a8'; c.strokeStyle = M5C.ink; c.lineWidth = 1.2; for (let i = 1; i < 8; i++) { const an = PI + i * PI / 8, bx = X + Math.cos(an) * rx, by = cy + Math.sin(an) * ry; c.beginPath(); c.moveTo(bx - 4, by + 2); c.lineTo(bx + Math.cos(an) * 12, by + Math.sin(an) * 12); c.lineTo(bx + 4, by + 2); c.closePath(); c.fill(); c.stroke() }      // 壳上一圈尖刺
    txt(c, '缩壳 · 停手 ' + Math.ceil(S.t), X, Y + (e.r * KY + 26) * Z, '700 15px ' + FONT, '#ffb090', 'center', 3.5);
    if (P.alive && !G.auto && G.byId[P.target] === e) mark(P, '别打它！会弹回来', '#ff5a48', 1);
  } }
  // 大泡：在飘的（连着要追的人）、困着人的（写还剩几秒）
  for (const f of M.foam) { const b = G.byId[f.id], v = G.byId[f.v]; if (!b || !b.alive) continue; const [X, Y] = W2S(lerp(b.px, b.x, .5), lerp(b.py, b.y, .5)), fr = b.hp / b.hpMax;
    if (f.trap) { const r = 34 * Z; m5Bubble(c, X, Y - 32 * Z, r * 1.05, t, b.id, .95); txt(c, (v === P ? '你被困住了 ' : '困住了 · 打破泡 ') + Math.ceil(f.t), X, Y - 80 * Z, '700 ' + (v === P ? 14 : 12) + 'px ' + FONT, f.t < 2.5 ? '#ff7050' : '#bfeeff', 'center', 3) }
    else { const r = b.r * Z, y = Y - (20 + Math.sin(t * 3 + b.id) * 4) * Z; m5Bubble(c, X, y, r, t, b.id, .9); if (v && v.alive) { const [VX, VY] = W2S(v.x, v.y); c.setLineDash([3, 6]); c.strokeStyle = v === P ? 'rgba(255,140,90,.9)' : 'rgba(170,220,255,.5)'; c.lineWidth = v === P ? 2.2 : 1.4; c.beginPath(); c.moveTo(X, Y); c.lineTo(VX, VY); c.stroke(); c.setLineDash([]); if (v === P) mark(P, '大泡追你 · 躲开或打破', '#ffb040', 1) } }
    const by = Y - (f.trap ? 72 : 52) * Z; c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(X - 18, by, 36, 5); c.fillStyle = '#8fd8ff'; c.fillRect(X - 17, by + 1, 34 * fr, 3);
  }
  // 潮印：头上一个金印或青印，脚下一圈同色；自己的写明白
  const Mk = M.mark; if (Mk) for (const p of G.party) { const ci = Mk.col[p.id]; if (ci === undefined || !p.alive) continue; const [X, Y] = W2S(p.x, p.y), col = ci ? M5C.teal : M5C.gold, rr = (p.r + 9) * Z;
    c.strokeStyle = col; c.lineWidth = 2.6; c.beginPath(); c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.stroke();
    const y = Y - (uz(p) + 64) * Z; c.fillStyle = col; c.strokeStyle = M5C.ink; c.lineWidth = 1.6; c.beginPath(); c.arc(X, y, 8, 0, TAU); c.fill(); c.stroke(); txt(c, ci ? '青' : '金', X, y + 4, '700 11px ' + FONT, M5C.ink, 'center');
    if (p === P) txt(c, (ci ? '青印 ' : '金印 ') + Math.ceil(Mk.t), X, y - 14, '700 14px ' + FONT, col, 'center', 3);
  }
  // 涨潮：自己在水里
  const W = m5Water(G); if (W && P.alive && len2(P.x - M.cx, P.y - M.cy) > W) mark(P, '你在水里 · 进圈！', '#8fd0ff', 1);
}
/* 事件 → 屏幕中间的大字、声音、特效 */
function mech5Events(G, e) {
  const P = G.player, nm = id => m5Name(G, id), me = id => id === P.id;
  switch (e.k) {
    case 'm5ring': banner('雷环——三圈雷往外扩，每圈站进绿色的缺口（1 → 2 → 3）', '#bfeeff', 3.4); sfx('warn', 1); sfx('growl', .7); break;
    case 'm5stomp': { const u = G.byId[e.u]; if (u && e.gap && typeof anStart === 'function') anStart(G, u, '砸地', { W: e.gap });      /* 己的动作：接着蓄下一下顿地 */ sfx('quake', 1); sfx('shock', .5); FX.shake = Math.max(FX.shake, 6); FX.flash = Math.max(FX.flash, .25); FX.flashC = '170,220,255'; ring(e.x, e.y, 20, 140, .35, M5C.bolt, 8); burst(e.x, e.y, 4, 18, 'rgba(130,120,104,.75)', 180, 5, .5, 90); burst(e.x, e.y, 30, 14, 'cyan', 160, 5, .4, 60) } break;
    case 'm5ringHit': { const u = G.byId[e.t]; if (u) { burst(u.x, u.y, 30, 14, 'cyan', 140, 5, .4, 40); if (me(e.t)) { toast('挨了一圈雷——站进缺口', 'ring5'); FX.flash = Math.max(FX.flash, .3); FX.flashC = '150,210,255' } } } break;
    case 'm5ringEnd': if (!e.hits) toast('三圈都躲开了', 'ring5e'); break;
    case 'm5bone': banner(me(e.t) ? '雷骨砸到你身上了——拿一会儿，碰一下没发麻的队友传出去' : '雷骨砸到' + nm(e.t) + '身上——传着拿，别让一个人拿满 6 秒', me(e.t) ? '#ffb040' : '#bfeeff', 3.4); sfx('shock', .8); break;
    case 'm5boneOn': { const u = G.byId[e.t]; if (u) { burst(u.x, u.y, 60, 16, 'cyan', 150, 5, .45, 50); sfx('clang', .8) } } break;
    case 'm5bonePass': { const u = G.byId[e.t], f = G.byId[e.from]; sfx('blink', .6); if (u && f) beam([f.x, f.y, 70], [u.x, u.y, 70], M5C.bolt, .3); if (me(e.t)) toast('雷骨传到你身上了', 'bone5'); else if (me(e.from)) toast('传出去了——你发麻 5 秒，接不了', 'bone5') } break;
    case 'm5boneBoom': banner(me(e.t) ? '雷骨在你手里炸了——全队都挨了' : '雷骨在' + nm(e.t) + '手里炸了——全队都挨了', '#ff5a48', 2.6); sfx('boom', 1); FX.shake = Math.max(FX.shake, 7); FX.flash = .5; FX.flashC = '170,220,255'; ring(e.x, e.y, 20, 420, .6, M5C.bolt, 10); burst(e.x, e.y, 40, 30, 'cyan', 260, 7, .6, 90); break;
    case 'm5boneEnd': if (e.passes >= 2) toast('雷骨飞回去了', 'bone5e'); break;
    case 'm5shell': banner('大蟹缩进壳里了——停手！打壳会被弹回来', '#ffb090', 3.4); sfx('clang', 1); sfx('warn', .7); break;
    case 'm5thorn': { const u = G.byId[e.t], b = G.byId[e.u]; if (u && b) { beam([b.x, b.y, 50], [u.x, u.y, 40], '255,160,120', .2); if (me(e.t)) toast('打壳被弹回来了——停手', 'thorn5') } } break;
    case 'm5unshell': { const u = G.byId[e.u]; banner('出壳了——软壳 ' + e.t + ' 秒，全力打！', '#ffd766', 2.8); sfx('levelup', .5); if (u) { ring(u.x, u.y, 20, 160, .45, '150,210,255', 8); burst(u.x, u.y, 10, 26, 'ice', 220, 6, .6, 100) } } break;
    case 'm5foam': banner(e.ids.indexOf(P.id) >= 0 ? '大泡追你——躲开它，队友会在半路打破' : '吐沫了——大泡在追人，半路打破它！', '#8fd8ff', 3); sfx('ice', .8); break;
    case 'm5trap': banner(me(e.t) ? '你被大泡困住了——等队友打破泡' : nm(e.t) + '被大泡困住了——打破泡救人！', '#8fd8ff', 2.8); sfx('ice', 1); break;
    case 'm5pop': burst(e.x, e.y, 30, 16, 'ice', 160, 5, .45, 60); ring(e.x, e.y, 10, 50, .3, '200,240,255', 4); sfx('ice', e.save ? .9 : .4); if (e.save) toast(me(e.t) ? '你被救出来了' : nm(e.t) + '被救出来了', 'pop5'); break;
    case 'm5crush': banner(me(e.t) ? '没打破——泡把你压在海底挨了一下' : '没打破——' + nm(e.t) + '被泡压了一下', '#ff5a48', 2.4); sfx('smash', .9); burst(e.x, e.y, 20, 22, 'ice', 200, 6, .5, 80); break;
    case 'm5tide': banner('涨潮了——海水从四边往里涨，站进正中的绿圈', '#8fd0ff', 3.4); sfx('roar', 1); sfx('alarm', .6); break;
    case 'm5tideRise': sfx('rush', .8); FX.shake = Math.max(FX.shake, 3); break;
    case 'm5tideHit': if (me(e.t)) toast('你泡在海水里——进圈！', 'tide5'); break;
    case 'm5tideEnd': toast('潮退了', 'tide5e'); break;
    case 'm5mark': banner(e.me < 0 ? '潮印——金的跟金的、青的跟青的站一起' : '你是' + (e.me ? '青印' : '金印') + '——跟同色的站一起，别挨着异色的，也别落单', e.me < 0 ? '#ffe9a8' : e.me ? M5C.teal : M5C.gold, 3.6); sfx('warn', .9); break;
    case 'm5markHit': { const u = G.byId[e.t]; if (u) burst(u.x, u.y, 30, 12, 'violet', 120, 5, .4, 40); if (me(e.t)) toast(e.lone && !e.opp ? '你落单了——找同色的队友' : '你挨着异色的人——分开站', 'mark5') } break;
    case 'm5markBoom': { sfx('shock', .7); ring(e.x, e.y, 30, 300, .5, '200,190,255', 5); if (!e.bad) toast('潮印都站对了', 'mark5e') } break;
    case 'm5deep': banner('归墟——海水再也不退了，只剩正中一圈', '#8fd0ff', 3.6); sfx('roar', 1); FX.shake = 8; break;
  }
}
