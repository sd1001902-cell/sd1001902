/* ================= 异兽画像（水墨工笔） =================
   每只朝右画，脚踩在 y≈30；身子大约在 x -70..70，y -70..32 之间。
   s = { fx: 挨打变红, st: 被定住, atk: 0..1 出手姿势 }，t = 秒 */
const ART = {};
const FX = (s, a, b) => s.fx ? b : a;

/* ----- 狌狌：如禺而白耳，伏行人走 ----- */
ART.xingxing = (s, t) => {
  const D = FX(s, '#2a231e', '#5a1a12'), M = FX(s, '#54453a', '#9a3020'), Lt = '#8c7764', FACE = '#d9c6a6', EAR = '#f6f0e4';
  const bob = Math.sin(t * 5) * 1.2, a = s.atk || 0;
  shadow(0, 30, 34, 6);
  // 尾：长长一条往后卷
  brushP(cPts(-20, -2, -42, 0, -50, -24, -38, -30 + Math.sin(t * 2) * 3, 16), W_TAPER(5, 1.5), D);
  // 远侧手：撑在地上（伏行）
  brushP(qPts(10, -14 + bob, 26, 4, 24, 28, 10), W_TAPER(7, 4), D); c.fillStyle = D; c.beginPath(); c.ellipse(25, 28.5, 4.5, 2.6, 0, 0, TAU); c.fill();
  // 远侧腿
  brushP(qPts(-14, 4, -22, 14, -14, 28, 8), W_TAPER(9, 5), D); c.fillStyle = D; c.beginPath(); c.ellipse(-11, 29, 5, 2.4, 0, 0, TAU); c.fill();
  // 身子：弓背
  blob([-22, 6, -26, -10, -8, -26 + bob, 10, -22 + bob, 18, -18 + bob, 18, -4, 8, 6, 0, 12, -16, 12, -22, 6], lgrad(0, -26, 0, 12, [[0, D], [.6, M], [1, Lt]]));
  for (let i = 0; i < 12; i++) { const u = i / 11, x = -22 + u * 36, y = -6 - Math.sin(u * Math.PI) * 18 + bob * u; tuft(x, y, -2.2 + u * .9, 7 + (i % 3) * 2, 3, D, .12); }
  for (let i = 0; i < 6; i++) tuft(-18 + i * 6, 10, 1.6, 6, 2.4, M, .1);
  // 近侧腿
  brushP(qPts(-6, 6, -14, 16, -4, 29, 8), W_TAPER(10, 5), M); c.fillStyle = D; c.beginPath(); c.ellipse(-1, 29.5, 5.5, 2.6, 0, 0, TAU); c.fill();
  // 头
  const hx = 22 + a * 4, hy = -24 + bob - a * 2;
  c.fillStyle = lgrad(hx, hy - 12, hx, hy + 10, [[0, D], [1, M]]); c.beginPath(); c.ellipse(hx, hy, 11, 10, 0, 0, TAU); c.fill();
  // 白耳
  for (const [ex, ey, r] of [[hx - 7, hy - 6, 6], [hx - 1, hy - 9, 5]]) { c.fillStyle = EAR; c.beginPath(); c.ellipse(ex, ey, r, r * 1.15, -.3, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,120,110,.55)'; c.beginPath(); c.ellipse(ex + .5, ey + .5, r * .5, r * .65, -.3, 0, TAU); c.fill(); }
  // 脸：浅色口鼻往前突
  c.fillStyle = FACE; c.beginPath(); c.moveTo(hx + 2, hy - 5); c.bezierCurveTo(hx + 10, hy - 7, hx + 16, hy - 2, hx + 16, hy + 3); c.bezierCurveTo(hx + 15, hy + 9, hx + 6, hy + 10, hx + 2, hy + 6); c.closePath(); c.fill();
  brushP(qPts(hx + 1, hy - 5, hx + 7, hy - 8, hx + 13, hy - 4, 6), W_LEAF(2.6), D);
  eyeAlmond(hx + 8, hy - 2, 2.6, 1.6, 0, s.st ? '#d8d0c0' : '#e0a83a', '#140e0c');
  c.fillStyle = '#2a1a14'; c.beginPath(); c.arc(hx + 15.2, hy + 1.5, 1, 0, TAU); c.fill();
  c.strokeStyle = '#5a2a20'; c.lineWidth = 1; c.beginPath(); c.moveTo(hx + 9, hy + 6); c.quadraticCurveTo(hx + 12, hy + 7 + a * 3, hx + 15, hy + 5); c.stroke();
  // 近侧手：出手时往前抓
  const ax = 30 + a * 22, ay = -2 - a * 16;
  brushP(qPts(12, -16 + bob, 24 + a * 6, -6 - a * 8, ax, ay + 22 - a * 10, 10), W_TAPER(8, 4.5), M);
  c.fillStyle = D; c.beginPath(); c.ellipse(ax + 1, ay + 23 - a * 10, 4.2, 3, 0, 0, TAU); c.fill(); claws(ax, ay + 22 - a * 10, .9);
  if (s.st) stunStars(hx - 2, hy - 20, t);
};

/* ----- 鹿蜀：马身白首，虎纹赤尾，其音如谣 ----- */
ART.lushu = (s, t) => {
  const D = FX(s, '#3a2a18', '#5a1a12'), M = FX(s, '#b08a48', '#c05a40'), Lt = FX(s, '#dcc08a', '#e09a80'), HEAD = '#f1eadc', TAIL = '#c0392b';
  const gait = Math.sin(t * 4) * 2, sing = s.atk || 0;
  shadow(0, 30, 40, 6);
  // 赤尾：一把飘起来的红笔
  for (let i = 0; i < 5; i++) { const w = Math.sin(t * 3 + i) * 4; brushP(cPts(-34, -10, -48, -14 + w, -56, -2 + i * 2 + w, -60 - i, 10 + i * 3 + w * .5, 14), W_TAPER(6 - i * .6, .5), i % 2 ? TAIL : '#8a2018'); }
  // 远侧腿
  hoofLeg(16, 2, 18, 16, 15 - gait, 30, 6, D); hoofLeg(-26, 2, -30, 16, -27 + gait, 30, 6.5, D);
  // 身子
  blob([-36, -4, -36, -16, -20, -18, 0, -17, 18, -18, 26, -12, 26, 0, 24, 8, 8, 8, -10, 9, -30, 8, -36, -4], lgrad(0, -18, 0, 10, [[0, M], [.7, Lt], [1, '#efe2c4']]));
  // 虎纹
  for (const [x, y, L] of [[-30, -14, 14], [-22, -17, 17], [-13, -17, 18], [-4, -17, 18], [5, -17, 17], [14, -17, 15], [21, -14, 12]]) brushP(qPts(x, y, x + 4, y + L * .5, x + 1, y + L, 8), W_LEAF(3.4, .9), 'rgba(20,14,10,.85)');
  // 近侧腿
  hoofLeg(20, 2, 24, 16, 22 + gait, 30, 7, M); hoofLeg(-30, 0, -36, 16, -32 - gait, 30, 7.5, M);
  for (const x of [22 + gait, -32 - gait]) { brushP(qPts(x - 3, 15, x, 17, x + 3, 15.5, 5), W_LEAF(1.8), 'rgba(20,14,10,.8)'); brushP(qPts(x - 2.4, 20.5, x, 22, x + 2.6, 20.5, 5), W_LEAF(1.5), 'rgba(20,14,10,.75)'); }
  // 脖子
  blob([16, -14, 22, -26, 30, -36, 36, -40, 42, -34, 36, -22, 30, -6, 22, -2, 16, -14], lgrad(20, -40, 30, 0, [[0, HEAD], [1, Lt]]));
  // 鬃：墨色一撮撮
  for (let i = 0; i < 9; i++) { const u = i / 8; tuft(18 + u * 16, -16 - u * 22, -2.6 + u * .2 + Math.sin(t * 3 + i) * .08, 9 - u * 2, 3.2, D, .2); }
  // 白首：淡墨晕出体积，墨线只勾额和下颌
  c.fillStyle = lgrad(36, -50, 48, -24, [[0, '#fcf9f2'], [.6, '#ebe3d4'], [1, '#c9bca4']]); c.beginPath(); c.moveTo(32, -40); c.bezierCurveTo(38, -48, 48, -46, 54, -38); c.bezierCurveTo(58, -33, 60, -30, 58, -27); c.bezierCurveTo(54, -24 + sing * 3, 46, -26, 40, -26); c.bezierCurveTo(34, -28, 30, -34, 32, -40); c.fill();
  brushP(qPts(33, -43, 44, -49, 57, -36, 10), W_LEAF(2.2, .7), 'rgba(28,25,21,.75)');
  brushP(qPts(40, -26.5, 49, -24.5 + sing * 2, 57.5, -27.5, 8), W_LEAF(1.6, .7), 'rgba(28,25,21,.55)');
  c.fillStyle = 'rgba(120,100,80,.25)'; c.beginPath(); c.ellipse(42, -31, 7, 4, -.2, 0, TAU); c.fill();
  // 耳
  c.fillStyle = '#f3ede2'; c.beginPath(); c.moveTo(35, -43); c.quadraticCurveTo(34, -51, 37, -55); c.quadraticCurveTo(41, -49, 41, -44); c.fill();
  brushP(qPts(36, -44, 36, -50, 37, -54, 6), W_LEAF(1.6, .8), 'rgba(28,25,21,.7)');
  c.fillStyle = 'rgba(190,120,110,.5)'; c.beginPath(); c.ellipse(37.8, -48, 1.2, 3.2, .1, 0, TAU); c.fill();
  eyeAlmond(44, -38, 2.8, 1.6, -.1, s.st ? '#d8d0c0' : '#3a2618', '#0e0a08');
  c.fillStyle = '#2a1a14'; c.beginPath(); c.ellipse(57, -31, 1.3, 1, 0, 0, TAU); c.fill();
  if (sing > 0) { c.strokeStyle = `rgba(28,25,21,${.5 * sing})`; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const r = 6 + i * 6 + (t * 20 % 6); c.beginPath(); c.arc(58, -28, r, -.6, .6); c.stroke(); } }
  if (s.st) stunStars(44, -56, t);
};

/* ----- 灌灌：状如鸠，其音若呵 ----- */
ART.guanguan = (s, t) => {
  c.save(); c.scale(1.25, 1.25); c.translate(0, 5);
  const D = FX(s, '#2e3540', '#5a1a12'), M = FX(s, '#6f7e8c', '#a04030'), Lt = '#c9d0d4', NECK = '#4f8a7e', a = s.atk || 0;
  shadow(0, 20, 22, 4);
  // 尾羽
  for (let i = 0; i < 4; i++) brushP(qPts(-14, 0, -24, 2 + i, -32, 0 + i * 3, 8), W_PLUME(6), i % 2 ? D : M);
  birdLeg(-2, 10, -3, 15, -1, 20, '#b05a4a'); birdLeg(5, 10, 6, 15, 7, 20, '#c06a58');
  // 身子：圆胖
  blob([-18, 0, -16, -12, 0, -16, 10, -12, 18, -8, 18, 4, 10, 12, 0, 14, -10, 12, -18, 0], lgrad(0, -16, 0, 14, [[0, M], [.6, M], [1, Lt]]));
  c.fillStyle = 'rgba(240,235,228,.6)'; c.beginPath(); c.ellipse(8, 5, 8, 6, -.3, 0, TAU); c.fill();
  // 颈上一圈青紫的光
  c.fillStyle = lgrad(10, -16, 16, -4, [[0, NECK], [1, 'rgba(120,80,140,.6)']]); c.beginPath(); c.ellipse(13, -10, 6, 7, .3, 0, TAU); c.fill();
  // 翅
  foldWing(-2, -4, 18, 9, D, M, '#9aa8b2', .12);
  for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(20,20,24,.75)'; c.beginPath(); c.ellipse(-6 + i * 6, -2 + i, 2.2, 1.2, .2, 0, TAU); c.fill(); }
  // 头
  const hx = 17 + a * 3, hy = -16;
  c.fillStyle = M; c.beginPath(); c.arc(hx, hy, 6.5, 0, TAU); c.fill();
  eyeRound(hx + 2, hy - 1, 1.5, s.st ? '#d8d0c0' : '#c8582a');
  // 喙：呵的时候张开
  c.fillStyle = '#3a2a24'; c.beginPath(); c.moveTo(hx + 5, hy - 1); c.lineTo(hx + 11, hy - .5 - a * 1.5); c.lineTo(hx + 5.5, hy + 1); c.fill();
  c.beginPath(); c.moveTo(hx + 5, hy + 1); c.lineTo(hx + 10, hy + 1.5 + a * 2.5); c.lineTo(hx + 5, hy + 2.5); c.fill();
  if (a > 0) { c.strokeStyle = `rgba(28,25,21,${.6 * a})`; c.lineWidth = 1.3; for (let i = 0; i < 3; i++) { const r = 5 + i * 5; c.beginPath(); c.arc(hx + 10, hy + 1, r, -.7, .7); c.stroke(); } }
  c.restore();
  if (s.st) stunStars(22, -34, t);
};

/* ----- 狸力：状如豚，有距，其音如狗吠 ----- */
ART.lili = (s, t) => {
  const D = FX(s, '#211b17', '#5a1a12'), M = FX(s, '#4a3d33', '#9a3020'), Lt = '#7d6a58', SNOUT = '#c9a08a', a = s.atk || 0;
  const br = Math.sin(t * 2.4) * .8;
  shadow(0, 30, 40, 6);
  // 远侧腿（带距：腿后一根倒钩）
  const spur = (x, y, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - 1, y - 2); c.quadraticCurveTo(x - 7, y - 1, x - 9, y + 4); c.quadraticCurveTo(x - 5, y + 1, x, y + 2); c.fill(); };
  brushP(qPts(16, 6, 18, 18, 16, 29, 8), W_TAPER(9, 6), D); spur(14, 20, '#e9dfcc');
  brushP(qPts(-26, 6, -28, 18, -26, 29, 8), W_TAPER(10, 6), D); spur(-28, 20, '#e9dfcc');
  // 身子：滚圆
  blob([-40, 2, -42, -16, -22, -26 + br, 0, -26 + br, 22, -26, 34, -14, 34, 0, 32, 14, 14, 16, -6, 18, -30, 16, -40, 2], lgrad(0, -26, 0, 18, [[0, D], [.55, M], [1, Lt]]));
  // 背上鬃
  for (let i = 0; i < 16; i++) { const u = i / 15, x = -38 + u * 66, y = -16 - Math.sin(u * Math.PI) * 10 + br; tuft(x, y, -2.1 + u * .6, 7 + (i % 3) * 3, 3.2, D, .1); }
  for (let i = 0; i < 9; i++) tuft(-30 + i * 6, 15, 1.5, 6, 2.6, D, .1);
  // 卷尾
  brushP(cPts(-40, -6, -50, -10, -52, 2, -44, 0, 12), W_TAPER(3.4, 1), D);
  // 近侧腿
  brushP(qPts(22, 8, 26, 18, 24, 29, 8), W_TAPER(11, 7), M); spur(21, 21, '#f2e8d4');
  brushP(qPts(-20, 8, -24, 18, -20, 29, 8), W_TAPER(12, 7), M); spur(-23, 21, '#f2e8d4');
  c.fillStyle = '#1a1410'; for (const x of [24, -20]) { c.beginPath(); c.ellipse(x + 1, 29.5, 5.5, 2.4, 0, 0, TAU); c.fill(); }
  // 头：低头拱
  const hx = 38 + a * 6, hy = -6 + a * 3;
  blob([hx - 12, hy - 14, hx - 2, hy - 18, hx + 10, hy - 12, hx + 16, hy - 4, hx + 18, hy + 4, hx + 10, hy + 10, hx - 2, hy + 10, hx - 12, hy + 6, hx - 14, hy - 4, hx - 12, hy - 14], lgrad(hx, hy - 18, hx, hy + 10, [[0, D], [1, M]]));
  // 耳
  c.fillStyle = D; c.beginPath(); c.moveTo(hx - 8, hy - 12); c.lineTo(hx - 12, hy - 24); c.lineTo(hx - 1, hy - 15); c.fill();
  c.fillStyle = '#8a4a40'; c.beginPath(); c.moveTo(hx - 7, hy - 13); c.lineTo(hx - 10, hy - 21); c.lineTo(hx - 3, hy - 15); c.fill();
  // 猪鼻
  c.fillStyle = SNOUT; c.beginPath(); c.ellipse(hx + 17, hy + 2, 4, 5.5, 0, 0, TAU); c.fill(); c.fillStyle = '#3a2420'; c.beginPath(); c.ellipse(hx + 18, hy, 1, 1.4, 0, 0, TAU); c.ellipse(hx + 18, hy + 4, 1, 1.4, 0, 0, TAU); c.fill();
  // 獠牙
  c.fillStyle = '#efe6d3'; c.beginPath(); c.moveTo(hx + 10, hy + 7); c.quadraticCurveTo(hx + 14, hy + 4, hx + 13, hy - 1); c.lineTo(hx + 11.5, hy + 5); c.fill();
  eyeAlmond(hx + 4, hy - 6, 2.6, 1.4, -.2, s.st ? '#d8d0c0' : '#d8902a', '#140e0c');
  brushP(qPts(hx, hy - 9, hx + 4, hy - 11, hx + 9, hy - 8, 6), W_LEAF(2), D);
  if (a > 0) { c.strokeStyle = `rgba(28,25,21,${.5 * a})`; c.lineWidth = 1.4; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(hx + 20, hy + 4, 6 + i * 6, -.7, .7); c.stroke(); } }
  if (s.st) stunStars(hx, hy - 30, t);
};

/* ----- 九尾狐：玄狐九尾，尾尖点着狐火（沿用一刀斩的画法） ----- */
ART.jiuwei = (s, t) => {
  c.save(); c.translate(0, 2);
  const D = FX(s, '#241a20', '#5a1a1e'), M = FX(s, '#55394a', '#a03030'), Lt = '#f3e8dc', FIRE = 'rgba(140,235,210,.95)';
  shadow(0, 28, 34, 5);
  for (let i = 8; i >= 0; i--) {
    const a = -2.95 + i * .21 + Math.sin(t * 1.8 + i * .7) * .07, L = 52 + Math.sin(i * 1.9) * 7, bx = -16, by = 2, ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L, nx = -Math.sin(a), ny = Math.cos(a), wv = Math.sin(t * 2.4 + i) * 7;
    const pts = cPts(bx, by, bx + Math.cos(a) * L * .35 + nx * wv, by + Math.sin(a) * L * .35 + ny * wv, bx + Math.cos(a) * L * .7 - nx * wv, by + Math.sin(a) * L * .7 - ny * wv, ex, ey, 18);
    brushP(pts, W_PLUME(18), lgrad(bx, by, ex, ey, [[0, D], [.55, M], [.85, Lt], [1, Lt]]));
    c.strokeStyle = 'rgba(255,245,235,.25)'; c.lineWidth = .8; c.beginPath(); c.moveTo(pts[4][0], pts[4][1]); for (let k = 5; k < 17; k++) c.lineTo(pts[k][0], pts[k][1]); c.stroke();
    glow(ex, ey, 9, FIRE); c.fillStyle = '#f4fff9'; c.beginPath(); c.arc(ex, ey, 2, 0, TAU); c.fill();
  }
  const lk = Math.sin(t * 3) * 2, a = s.atk || 0;
  stroke2(-12, 8, -16, 18, -12, 27 + lk, 7, 3, D); stroke2(10, 8, 14, 18, 12, 27 - lk, 6, 3, D);
  c.fillStyle = lgrad(0, -12, 0, 14, [[0, D], [.6, M], [1, M]]); c.beginPath(); c.moveTo(-22, 2); c.bezierCurveTo(-22, -10, -6, -12, 6, -10); c.bezierCurveTo(16, -10, 22, -8, 24, -2); c.bezierCurveTo(24, 8, 16, 12, 8, 11); c.bezierCurveTo(-4, 13, -20, 12, -22, 2); c.fill();
  stroke2(-6, 13, -4, 20, -4, 27 + lk, 6, 3, M); stroke2(16, 9, 20 + a * 6, 18, 19 + a * 8, 27 - lk - a * 4, 6, 3, M);
  c.fillStyle = Lt; c.beginPath(); c.moveTo(18, -6); c.quadraticCurveTo(28, 2, 22, 12); c.quadraticCurveTo(18, 6, 14, 2); c.fill(); for (let i = 0; i < 4; i++) tuft(20 + i * 1.5, 4 + i * 2, 1.9, 6, 2, Lt, .2);
  c.save(); c.translate(a * 4, -a * 2);
  c.fillStyle = lgrad(24, -26, 24, 0, [[0, D], [1, M]]); c.beginPath(); c.moveTo(16, -8); c.bezierCurveTo(16, -20, 26, -24, 32, -20); c.bezierCurveTo(37, -17, 41, -13, 45, -10); c.bezierCurveTo(40, -6, 35, -3, 30, -2); c.bezierCurveTo(22, 0, 16, -2, 16, -8); c.fill();
  c.fillStyle = Lt; c.beginPath(); c.moveTo(30, -8); c.bezierCurveTo(36, -8, 41, -9, 45, -10); c.bezierCurveTo(40, -5, 35, -2, 28, -3); c.fill();
  c.fillStyle = '#1a1214'; c.beginPath(); c.arc(44.6, -10, 1.5, 0, TAU); c.fill();
  for (const [ex0, ey0, ex1, ey1] of [[20, -17, 17, -36], [27, -20, 29, -38]]) { c.fillStyle = D; c.beginPath(); c.moveTo(ex0 - 4, ey0); c.quadraticCurveTo(ex1 - 3, ey1 + 8, ex1, ey1); c.quadraticCurveTo(ex1 + 4, ey1 + 10, ex0 + 5, ey0 + 1); c.fill(); c.fillStyle = '#c9707e'; c.beginPath(); c.moveTo(ex0 - 1.5, ey0 - 1); c.quadraticCurveTo(ex1, ey1 + 10, ex1 + .5, ey1 + 5); c.quadraticCurveTo(ex1 + 2, ey1 + 11, ex0 + 2, ey0 - 1); c.fill(); }
  eyeAlmond(33, -14, 4.2, 2, -.42, s.st ? '#d8d0c0' : '#f2c24a', '#140e10', true); brushP(qPts(29, -12, 35, -15, 40, -19, 8), W_TAPER(1.6, .2), RED);
  brushP(qPts(25, -20, 27, -25, 26, -29, 6), W_LEAF(3), RED);
  c.restore();
  c.restore(); if (s.st) stunStars(24, -48, t);
};

/* ----- 旋龟：如龟而鸟首虺尾，其音如判木 ----- */
ART.xuangui = (s, t) => {
  const D = FX(s, '#18211e', '#5a1a12'), M = FX(s, '#2f4a42', '#9a3020'), Lt = '#6f8f80', SCALE = '#3d4a40', a = s.atk || 0;
  shadow(0, 30, 46, 7);
  // 虺尾：一条小蛇从后面翘起来
  const sw = Math.sin(t * 2.2) * 4;
  brushP(cPts(-38, 8, -58, 10, -62, -12 + sw, -48, -22 + sw, 18), W_TAPER(7, 4), lgrad(-60, 10, -48, -22, [[0, D], [1, M]]));
  c.fillStyle = M; c.beginPath(); c.ellipse(-46, -24 + sw, 6, 4, -.4, 0, TAU); c.fill();
  eyeRound(-44, -26 + sw, 1.2, '#d8b040'); c.strokeStyle = RED; c.lineWidth = 1; c.beginPath(); c.moveTo(-41, -22 + sw); c.lineTo(-37, -21 + sw); c.lineTo(-35, -23 + sw); c.moveTo(-37, -21 + sw); c.lineTo(-35, -19 + sw); c.stroke();
  for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(200,220,200,.25)'; c.beginPath(); c.arc(-56 + i * 2, -2 - i * 4 + sw * .6, 1.4, 0, TAU); c.fill(); }
  // 远侧腿
  const legC = (x, y, col) => { brushP(qPts(x, y, x + 3, y + 10, x + 1, y + 18, 8), W_TAPER(11, 9), col); c.fillStyle = '#e9dfcc'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x - 2 + k * 3, y + 17); c.lineTo(x + k * 3, y + 21); c.lineTo(x + 1 + k * 3, y + 17); c.fill(); } };
  legC(18, 10, D); legC(-28, 10, D);
  // 壳：高高拱起
  c.fillStyle = lgrad(0, -34, 0, 14, [[0, D], [.5, M], [1, D]]); c.beginPath(); c.moveTo(-44, 10); c.bezierCurveTo(-46, -20, -20, -36, 2, -36); c.bezierCurveTo(26, -36, 44, -20, 42, 10); c.closePath(); c.fill();
  // 壳纹：六角甲，描金
  c.strokeStyle = 'rgba(195,154,58,.75)'; c.lineWidth = 1.3;
  const hex = (x, y, r) => { c.beginPath(); for (let k = 0; k < 6; k++) { const an = k / 6 * TAU + Math.PI / 6; c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r * .8); } c.closePath(); c.stroke(); };
  hex(-1, -20, 10); hex(-20, -14, 9); hex(18, -14, 9); hex(-32, 0, 7); hex(30, 0, 7); hex(-11, 0, 8); hex(10, 0, 8);
  c.fillStyle = 'rgba(240,230,200,.12)'; c.beginPath(); c.ellipse(-8, -26, 18, 6, -.2, 0, TAU); c.fill();
  // 壳沿
  c.fillStyle = lgrad(0, 6, 0, 16, [[0, '#a89a70'], [1, '#6f6448']]); c.beginPath(); c.moveTo(-46, 8); c.quadraticCurveTo(0, 18, 44, 8); c.lineTo(44, 12); c.quadraticCurveTo(0, 22, -46, 12); c.closePath(); c.fill();
  // 近侧腿
  legC(24, 12, M); legC(-34, 12, M);
  // 鸟首：长颈伸出，喙尖
  const nx = 46 + a * 8, ny = -10 - a * 4;
  brushP(cPts(36, 4, 44, 0, 44, -6, nx, ny, 12), W_TAPER(11, 8), lgrad(36, 4, nx, ny, [[0, M], [1, Lt]]));
  for (let i = 0; i < 4; i++) { c.strokeStyle = 'rgba(20,30,26,.5)'; c.lineWidth = .8; c.beginPath(); c.arc(40 + i * 2, -i * 2.5, 3, -1, 1); c.stroke(); }
  c.fillStyle = lgrad(nx, ny - 8, nx, ny + 6, [[0, D], [1, M]]); c.beginPath(); c.ellipse(nx + 2, ny - 2, 7, 6, -.2, 0, TAU); c.fill();
  // 喙
  c.fillStyle = '#d0702a'; c.beginPath(); c.moveTo(nx + 7, ny - 4); c.quadraticCurveTo(nx + 15, ny - 4, nx + 19, ny + 1); c.quadraticCurveTo(nx + 13, ny + .5, nx + 7, ny + 1); c.fill();
  c.fillStyle = '#a04a1e'; c.beginPath(); c.moveTo(nx + 7, ny + 1); c.quadraticCurveTo(nx + 13, ny + 2 + a * 2, nx + 16, ny + 2); c.lineTo(nx + 7, ny + 3); c.fill();
  eyeRound(nx + 3, ny - 4, 1.8, s.st ? '#d8d0c0' : '#e8b83a');
  if (s.st) stunStars(0, -46, t, 3, 18);
};

/* ----- 凤皇：其状如鸡，五采而文，自歌自舞 ----- */
ART.fenghuang = (s, t) => {
  const D = FX(s, '#4a1a10', '#6a1a12'), M = FX(s, '#b8452a', '#d04a30'), GD = '#e0a83a', a = s.atk || 0, fl = Math.sin(t * 3) * .5;
  glow(0, -10, 70, 'rgba(255,190,90,.22)');
  shadow(0, 30, 30, 5);
  // 五色长尾：青赤黄白黑，尾尖有翎眼
  const COLS = ['#3f7f74', '#b3392b', '#d8a23a', '#efe6d3', '#1c1915'];
  for (let i = 4; i >= 0; i--) {
    const w = Math.sin(t * 2 + i * .9) * 5, ex = -66 - i * 4, ey = -24 + i * 13 + w;
    const p = cPts(-14, 0, -30, -4 + i * 3, -46, -20 + i * 8 + w, ex, ey, 18);
    brushP(p, W_PLUME(9), lgrad(-14, 0, ex, ey, [[0, M], [.5, COLS[i]], [1, COLS[i]]]));
    c.strokeStyle = 'rgba(255,240,210,.4)'; c.lineWidth = .7; c.beginPath(); c.moveTo(p[3][0], p[3][1]); for (let k = 4; k < 17; k++) c.lineTo(p[k][0], p[k][1]); c.stroke();
    c.fillStyle = GD; c.beginPath(); c.ellipse(ex + 3, ey, 5, 3.4, 0, 0, TAU); c.fill(); c.fillStyle = i === 4 ? '#3f7f74' : '#1c1915'; c.beginPath(); c.ellipse(ex + 3, ey, 2.6, 1.8, 0, 0, TAU); c.fill();
  }
  // 远翼：张开
  wing(-2, -12, fl + a, .9, D, M, GD, -.1);
  birdLeg(-2, 12, -4, 20, -2, 29, '#8a5a2a', 2.6); birdLeg(6, 12, 8, 20, 9, 29, '#a06a30', 2.6);
  // 身子
  blob([-18, 4, -20, -10, -4, -18, 10, -16, 20, -10, 20, 4, 12, 14, 0, 16, -12, 14, -18, 4], lgrad(0, -18, 0, 16, [[0, M], [.6, '#d8763a'], [1, GD]]));
  for (let i = 0; i < 8; i++) { const x = -12 + (i % 4) * 7, y = -6 + Math.floor(i / 4) * 8; c.fillStyle = 'rgba(255,230,160,.55)'; c.beginPath(); c.ellipse(x, y, 3, 2, .3, 0, TAU); c.fill(); }
  // 颈：S 形
  const hx = 26 + a * 4, hy = -38 - a * 3;
  brushP(cPts(12, -10, 24, -16, 16, -30, hx, hy, 14), W_TAPER(13, 8), lgrad(12, -10, hx, hy, [[0, M], [1, GD]]));
  for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(80,140,120,.6)'; c.beginPath(); c.ellipse(17 + i, -16 - i * 5, 3, 2, .5, 0, TAU); c.fill(); }
  // 头、冠
  c.fillStyle = lgrad(hx, hy - 6, hx, hy + 6, [[0, GD], [1, M]]); c.beginPath(); c.ellipse(hx + 1, hy, 7, 6, 0, 0, TAU); c.fill();
  for (let i = 0; i < 3; i++) { const an = -2.0 + i * .35 + Math.sin(t * 3 + i) * .05; const ex = hx - 2 + Math.cos(an) * 16, ey = hy - 4 + Math.sin(an) * 16; brushP(qPts(hx - 2, hy - 4, hx - 4 + Math.cos(an) * 8, hy - 6 + Math.sin(an) * 8, ex, ey, 8), W_TAPER(2.4, .6), D); c.fillStyle = GD; c.beginPath(); c.arc(ex, ey, 2.2, 0, TAU); c.fill(); }
  // 喙、肉垂
  c.fillStyle = '#e8c070'; c.beginPath(); c.moveTo(hx + 6, hy - 2); c.quadraticCurveTo(hx + 14, hy, hx + 13, hy + 3); c.lineTo(hx + 6, hy + 2); c.fill();
  c.fillStyle = RED; c.beginPath(); c.ellipse(hx + 6, hy + 6, 2, 3, 0, 0, TAU); c.fill();
  eyeAlmond(hx + 3, hy - 1.5, 2.6, 1.4, -.2, s.st ? '#d8d0c0' : '#1c1410', '#000', false); brushP(qPts(hx, hy - 1, hx + 4, hy - 3.5, hx + 8, hy - 2, 6), W_TAPER(1.2, .2), RED);
  // 近翼：半收
  wing(4, -12, fl * .6 + a * .6, .78, D, M, GD, .25, 3, 4);
  if (s.st) stunStars(hx, hy - 22, t);
};

/* ----- 蛊雕：如雕而有角，其音如婴儿 ----- */
ART.gudiao = (s, t) => {
  const D = FX(s, '#1e1712', '#5a1a12'), M = FX(s, '#4e3a2a', '#9a3020'), Lt = '#9a7a58', a = s.atk || 0, fl = Math.sin(t * 4) * .6;
  shadow(0, 30, 34, 5);
  // 远翼
  wing(-6, -14, fl + .3 + a, 1.05, D, M, '#a38a6a', -.05);
  // 尾羽一扇
  for (let i = 0; i < 6; i++) { const an = 2.7 + i * .09; brushP(qPts(-14, 2, -14 + Math.cos(an) * 16, 2 + Math.sin(an) * 16, -14 + Math.cos(an) * 30, 2 + Math.sin(an) * 30, 8), W_PLUME(7), i % 2 ? D : M); }
  // 爪：粗腿黄爪
  const talon = (x, y, col) => { brushP(qPts(x, y, x + 2, y + 8, x + 1, y + 16, 6), W_TAPER(8, 5), col); c.strokeStyle = '#d8b040'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 1, y + 15); c.lineTo(x + 3, y + 18); c.moveTo(x + 1, y + 16); c.lineTo(x + 8, y + 17); c.moveTo(x + 1, y + 16); c.lineTo(x - 4, y + 18); c.stroke(); c.fillStyle = '#efe6d3'; c.beginPath(); c.moveTo(x + 8, y + 16); c.lineTo(x + 11, y + 19); c.lineTo(x + 7, y + 18); c.fill(); };
  talon(-6, 12, D); talon(6, 12, M);
  // 身子
  blob([-20, 4, -20, -14, -4, -24, 12, -22, 22, -14, 22, 2, 14, 14, 0, 16, -12, 14, -20, 4], lgrad(0, -24, 0, 16, [[0, D], [.5, M], [1, Lt]]));
  for (let i = 0; i < 10; i++) { const x = 0 + (i % 3) * 5 + Math.floor(i / 3), y = -8 + Math.floor(i / 3) * 5; c.fillStyle = 'rgba(240,225,200,.35)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2.5, y + 3); c.lineTo(x - 2.5, y + 3); c.fill(); }
  // 颈毛
  for (let i = 0; i < 8; i++) { const an = -2.6 + i * .35; tuft(16 + Math.cos(an) * 6, -16 + Math.sin(an) * 6, an, 9, 3.6, D, .15); }
  // 头
  const hx = 24 + a * 6, hy = -26 + a * 2;
  c.fillStyle = lgrad(hx, hy - 10, hx, hy + 8, [[0, D], [1, M]]); c.beginPath(); c.ellipse(hx, hy, 10, 8, -.1, 0, TAU); c.fill();
  // 角：一根往后弯的骨角
  c.fillStyle = lgrad(hx - 4, hy - 8, hx - 14, hy - 30, [[0, '#a89070'], [1, '#efe6d3']]); c.beginPath(); c.moveTo(hx - 6, hy - 6); c.quadraticCurveTo(hx - 4, hy - 22, hx - 16, hy - 32); c.quadraticCurveTo(hx - 8, hy - 20, hx + 1, hy - 7); c.fill();
  { const hp = qPts(hx - 2.5, hy - 6.5, hx - 4, hy - 21, hx - 16, hy - 32, 10); c.strokeStyle = 'rgba(80,60,40,.5)'; c.lineWidth = .8; for (let i = 2; i < 9; i += 2) { const [x, y] = hp[i], [x2, y2] = hp[i + 1], an = Math.atan2(y2 - y, x2 - x) + Math.PI / 2, w = 3.6 * (1 - i / 10); c.beginPath(); c.moveTo(x - Math.cos(an) * w, y - Math.sin(an) * w); c.lineTo(x + Math.cos(an) * w, y + Math.sin(an) * w); c.stroke(); } }
  // 钩喙
  c.fillStyle = '#d8b040'; c.beginPath(); c.moveTo(hx + 6, hy - 4); c.quadraticCurveTo(hx + 18, hy - 6, hx + 19, hy + 4); c.quadraticCurveTo(hx + 17, hy + 2, hx + 14, hy + 3); c.lineTo(hx + 6, hy + 3); c.fill();
  c.fillStyle = '#8a6a1a'; c.beginPath(); c.moveTo(hx + 7, hy + 3); c.lineTo(hx + 14, hy + 3 + a * 3); c.lineTo(hx + 7, hy + 5); c.fill();
  eyeAlmond(hx + 3, hy - 3, 3, 1.8, -.15, s.st ? '#d8d0c0' : '#f0b83c', '#140e0c'); brushP(qPts(hx - 2, hy - 6, hx + 3, hy - 8, hx + 8, hy - 5, 6), W_LEAF(2.2), D);
  // 近翼
  wing(0, -14, fl * .7 + a * .8, .9, D, M, '#a38a6a', .2);
  if (s.st) stunStars(hx, hy - 30, t);
};

/* ----- 举父：如禺而文臂，豹尾而善投 ----- */
ART.jufu = (s, t) => {
  const D = FX(s, '#2a2016', '#5a1a12'), M = FX(s, '#8a6a3e', '#b04a30'), Lt = '#c8a878', FACE = '#3a2a20', a = s.atk || 0, bob = Math.sin(t * 4) * 1;
  shadow(0, 30, 26, 5);
  // 豹尾：长、带斑
  const tp = cPts(-10, 8, -34, 12, -40, -10, -30 + Math.sin(t * 2) * 3, -24, 16); brushP(tp, W_TAPER(6, 3), M);
  for (let i = 3; i < 16; i += 3) { c.fillStyle = 'rgba(20,14,10,.8)'; c.beginPath(); c.arc(tp[i][0], tp[i][1], 1.6, 0, TAU); c.fill(); }
  // 远侧腿、身子（直立）
  brushP(qPts(-4, 8, -8, 18, -4, 29, 8), W_TAPER(9, 5), D);
  blob([-12, 8, -14, -10, -4, -24 + bob, 8, -24 + bob, 14, -14, 14, 2, 8, 12, -4, 14, -12, 8], lgrad(0, -24, 0, 14, [[0, D], [.5, M], [1, Lt]]));
  for (let i = 0; i < 7; i++) tuft(-12 + i * 4, -18 - Math.sin(i / 6 * Math.PI) * 6 + bob, -2.4 + i * .2, 6, 2.6, D, .1);
  brushP(qPts(4, 8, 8, 18, 6, 29, 8), W_TAPER(10, 5), M); c.fillStyle = D; for (const x of [-4, 6]) { c.beginPath(); c.ellipse(x + 2, 29.5, 5, 2.3, 0, 0, TAU); c.fill(); }
  // 远臂（文臂：带纹）
  const armStripes = (p) => { for (let i = 2; i < p.length - 1; i += 2) { const [x, y] = p[i], [x2, y2] = p[i + 1], an = Math.atan2(y2 - y, x2 - x) + Math.PI / 2; c.strokeStyle = 'rgba(20,14,10,.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - Math.cos(an) * 3, y - Math.sin(an) * 3); c.lineTo(x + Math.cos(an) * 3, y + Math.sin(an) * 3); c.stroke(); } };
  const fa = qPts(10, -16 + bob, 20, -4, 18, 10, 10); brushP(fa, W_TAPER(7, 5), D); armStripes(fa);
  // 头
  const hx = 8, hy = -32 + bob;
  c.fillStyle = lgrad(hx, hy - 10, hx, hy + 8, [[0, D], [1, M]]); c.beginPath(); c.ellipse(hx, hy, 9, 9, 0, 0, TAU); c.fill();
  for (let i = 0; i < 7; i++) { const an = -2.8 + i * .5; tuft(hx + Math.cos(an) * 7, hy + Math.sin(an) * 7, an, 5, 2.4, D, .1); }
  c.fillStyle = FACE; c.beginPath(); c.ellipse(hx + 4, hy + 1, 6, 6.5, 0, 0, TAU); c.fill();
  c.fillStyle = '#7a5a40'; c.beginPath(); c.ellipse(hx + 7, hy + 3, 3.5, 3, 0, 0, TAU); c.fill();
  eyeRound(hx + 5, hy - 2, 1.4, s.st ? '#d8d0c0' : '#e8a030', '#0e0a08');
  c.fillStyle = M; c.beginPath(); c.ellipse(hx - 6, hy - 1, 2.6, 3.4, 0, 0, TAU); c.fill();
  // 近臂：举石头往后蓄力，出手时甩出去
  const sx = lerp(-6, 30, a), sy = lerp(-52, -30, a);
  const na = qPts(4, -18 + bob, lerp(-2, 22, a), lerp(-40, -26, a), sx + 2, sy + 6, 10); brushP(na, W_TAPER(8, 6), M); armStripes(na);
  if (a < .85) { c.fillStyle = lgrad(sx - 6, sy - 6, sx + 6, sy + 6, [[0, '#8a8478'], [1, '#4a453e']]); c.beginPath(); c.ellipse(sx + 2, sy + 1, 7, 6, .3, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); c.strokeStyle = 'rgba(240,230,210,.4)'; c.beginPath(); c.arc(sx, sy - 1, 3, 3.6, 4.6); c.stroke(); }
  if (s.st) stunStars(hx, hy - 18, t);
};

/* ----- 蛮蛮：比翼鸟，一翼一目，相得乃飞 ----- */
ART.manman = (s, t) => {
  c.save(); c.scale(1.15, 1.15);
  const fl = Math.sin(t * 9), hov = Math.sin(t * 3) * 2, a = s.atk || 0;
  shadow(0, 26, 26, 4, .15);
  c.translate(0, -8 + hov);
  const bird = (dx, dy, body, dark, up, eyeTop) => {
    c.save(); c.translate(dx, dy);
    // 一只翼：上面那只往上扇，下面那只往下扇
    c.save(); c.translate(-4, up ? -6 : 6); c.scale(1, up ? 1 : -1); c.rotate(-.3 + fl * .45);
    for (let j = 6; j >= 0; j--) { const an = -1.9 - j * .16, L = 18 + j * 3; brushP(qPts(0, 0, Math.cos(an) * L * .5 - 3, Math.sin(an) * L * .5, Math.cos(an) * L - 4, Math.sin(an) * L, 8), W_PLUME(7), lgrad(0, 0, Math.cos(an) * L, Math.sin(an) * L, [[0, dark], [1, body]])); }
    c.restore();
    for (let i = 0; i < 3; i++) brushP(qPts(-14, 0, -22, (up ? -2 : 2) + i, -28, (up ? -4 : 4) + i * 2, 6), W_PLUME(5), dark);
    blob([-16, 0, -14, -9, 0, -10, 10, -7, 16, -4, 16, 4, 8, 9, -4, 9, -12, 7, -16, 0], lgrad(0, -10, 0, 9, [[0, dark], [.6, body], [1, '#efe6d3']]));
    // 鸭头
    c.fillStyle = dark; c.beginPath(); c.ellipse(17, -7, 6, 5.5, 0, 0, TAU); c.fill();
    c.fillStyle = '#d8a23a'; c.beginPath(); c.moveTo(21, -8); c.quadraticCurveTo(29, -8, 29, -5 + a); c.quadraticCurveTo(25, -4, 21, -4); c.fill();
    // 一只眼：只长在外侧
    if (eyeTop) eyeRound(19, -9, 1.5, s.st ? '#d8d0c0' : '#e8c070');
    c.restore();
  };
  bird(-2, -5, FX(s, '#4f8a7e', '#a04030'), FX(s, '#22433d', '#5a1a12'), true, true);   // 青鸟在上
  bird(2, 6, FX(s, '#c0503a', '#c05030'), FX(s, '#5a1c14', '#5a1a12'), false, true);    // 赤鸟在下
  c.restore();
  if (s.st) stunStars(10, -34, t);
};

/* ----- 天狗：状如狸而白首，其音如榴榴，可以御凶 ----- */
ART.tiangou = (s, t) => {
  const D = FX(s, '#2a2420', '#5a1a12'), M = FX(s, '#6a5a4a', '#a04030'), Lt = '#a8957e', HEAD = '#efe8dc', a = s.atk || 0;
  const howl = s.howl || 0;
  shadow(0, 30, 38, 6);
  // 尾：长，带环纹
  const tp = cPts(-30, -4, -50, -6, -58, -24, -50 + Math.sin(t * 2.4) * 4, -36, 16); brushP(tp, W_TAPER(9, 4), M);
  for (let i = 2; i < 16; i += 3) { const [x, y] = tp[i]; c.fillStyle = 'rgba(20,16,12,.85)'; c.beginPath(); c.ellipse(x, y, 3.5, 2, Math.atan2(tp[i + 1][1] - y, tp[i + 1][0] - x) + Math.PI / 2, 0, TAU); c.fill(); }
  // 远侧腿
  leg(16, 4, 20, 16, 18, 29, 7, D); leg(-24, 4, -30, 16, -26, 29, 8, D);
  // 身子：狸猫一样细长
  blob([-34, 0, -34, -12, -18, -16, 0, -15, 16, -16, 26, -10, 26, 2, 20, 10, 4, 10, -14, 11, -30, 8, -34, 0], lgrad(0, -16, 0, 11, [[0, D], [.5, M], [1, Lt]]));
  for (const [x, y] of [[-26, -8], [-18, -10], [-10, -9], [-2, -10], [6, -9], [14, -10], [-22, -1], [-12, -2], [-2, -1], [8, -2]]) { c.fillStyle = 'rgba(20,16,12,.7)'; c.beginPath(); c.ellipse(x, y, 2.4, 1.6, .2, 0, TAU); c.fill(); }
  leg(20, 6, 26, 16, 24, 29, 8, M); leg(-28, 4, -36, 16, -32, 29, 9, M);
  claws(24, 29, .8); claws(-32, 29, .8);
  // 白首：嗥的时候仰起来
  c.save(); c.translate(24, -12); c.rotate(-howl * .55 - a * .1);
  for (let i = 0; i < 8; i++) { const an = 1.2 + i * .3; tuft(4 + Math.cos(an) * 6, -4 + Math.sin(an) * 6, an, 7, 3, HEAD, .2); }
  c.fillStyle = lgrad(0, -16, 6, 6, [[0, '#fdfaf3'], [.6, '#ece4d6'], [1, '#c8bca8']]); c.beginPath(); c.moveTo(-2, -2); c.bezierCurveTo(-2, -12, 8, -16, 14, -12); c.bezierCurveTo(19, -10, 24, -6, 26, -3); c.bezierCurveTo(22, 2 + howl * 4, 14, 4, 6, 4); c.bezierCurveTo(0, 4, -2, 2, -2, -2); c.fill();
  brushP(qPts(2, -12, 14, -14, 25.5, -3.5, 10), W_LEAF(1.8, .7), 'rgba(28,25,21,.7)');
  brushP(qPts(10, 3, 18, 3, 24, -.5, 8), W_LEAF(1.3, .7), 'rgba(28,25,21,.45)');
  // 耳尖带簇毛
  for (const [x0, dx] of [[3, -3], [10, 1]]) { c.fillStyle = '#f3ede2'; c.beginPath(); c.moveTo(x0 - 3, -12); c.lineTo(x0 + dx, -25); c.lineTo(x0 + 4, -13); c.fill(); c.fillStyle = 'rgba(150,120,110,.45)'; c.beginPath(); c.moveTo(x0 - 1, -13); c.lineTo(x0 + dx + .5, -22); c.lineTo(x0 + 2.4, -13.5); c.fill(); brushP(qPts(x0 - 3, -12, x0 + dx - 1, -19, x0 + dx, -25, 6), W_TAPER(1.4, .5), 'rgba(28,25,21,.65)'); brushP(qPts(x0 + dx, -25, x0 + dx, -29, x0 + dx + 1, -32, 4), W_TAPER(2, .3), D); }
  eyeAlmond(15, -7, 2.8, 1.6, -.2, s.st ? '#d8d0c0' : '#d8a02a', '#140e0c', true); brushP(qPts(11, -9, 15, -11, 20, -9, 6), W_TAPER(1.6, .3), D);
  c.fillStyle = '#2a1a14'; c.beginPath(); c.arc(25.5, -3.5, 1.3, 0, TAU); c.fill();
  if (howl > 0) { c.fillStyle = '#6a1a14'; c.beginPath(); c.moveTo(16, 1); c.lineTo(25, -1); c.lineTo(20, 5); c.fill(); }
  c.restore();
  if (howl > 0) { c.strokeStyle = `rgba(28,25,21,${.5 * howl})`; c.lineWidth = 1.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(40, -34, 6 + i * 7, -1.6, -.2); c.stroke(); } }
  if (s.st) stunStars(26, -38, t);
};

/* ----- 毕方：状如鹤，一足，赤文青质而白喙 ----- */
ART.bifang = (s, t) => {
  const D = FX(s, '#1c3a36', '#5a1a12'), M = FX(s, '#3f7f74', '#a04030'), Lt = '#8fbfb2', a = s.atk || 0, fl = Math.sin(t * 3) * .4;
  shadow(4, 30, 22, 4);
  // 尾羽带火
  for (let i = 0; i < 5; i++) { const w = Math.sin(t * 6 + i) * 2; brushP(qPts(-14, -4, -26, -2 + i * 2, -36 - i, -8 + i * 4 + w, 8), W_PLUME(6), i % 2 ? D : M); }
  for (let i = 0; i < 3; i++) { const fx = -38 - i * 2, fy = -8 + i * 6, fh = Math.sin(t * 12 + i * 2) * 2; brushP(qPts(fx, fy, fx - 6, fy - 4 - fh, fx - 4, fy - 12 - fh, 6), W_LEAF(4.5, .7), i % 2 ? '#e8862e' : '#c8402a'); }
  // 一足：细长
  birdLeg(4, 8, 2, 18, 5, 29, '#1c1915', 2.6);
  // 远翼
  wing(-4, -14, fl + a * .8, .75, D, M, '#c8402a', -.1, 3, 4);
  // 身子
  blob([-16, -4, -16, -14, -2, -20, 10, -16, 16, -10, 14, 2, 6, 10, -6, 10, -14, 4, -16, -4], lgrad(0, -20, 0, 10, [[0, D], [.6, M], [1, Lt]]));
  // 赤文
  for (const [x, y] of [[-10, -12], [-4, -15], [3, -13], [-8, -4], [0, -6], [7, -6], [-3, 3], [5, 2]]) { brushP(qPts(x - 2, y + 1, x, y - 2, x + 3, y, 5), W_LEAF(2.2), '#c8402a'); }
  // 颈：鹤颈
  const hx = 22 + a * 6, hy = -42 + a * 2;
  brushP(cPts(10, -14, 20, -20, 12, -34, hx, hy, 14), W_TAPER(7, 4.5), lgrad(10, -14, hx, hy, [[0, M], [1, Lt]]));
  // 头：红冠，白喙长
  c.fillStyle = M; c.beginPath(); c.ellipse(hx, hy, 5.5, 4.5, -.2, 0, TAU); c.fill();
  c.fillStyle = RED; c.beginPath(); c.ellipse(hx - 1, hy - 4, 3.4, 2, -.3, 0, TAU); c.fill();
  c.fillStyle = '#f4efe4'; c.beginPath(); c.moveTo(hx + 4, hy - 2); c.lineTo(hx + 22, hy + 2 + a * 2); c.lineTo(hx + 4, hy + 2); c.fill(); c.strokeStyle = 'rgba(28,25,21,.4)'; c.lineWidth = .8; c.stroke();
  eyeRound(hx + 1, hy - 1, 1.4, s.st ? '#d8d0c0' : '#e8c070');
  // 近翼，翼尖着火
  wing(0, -14, fl * .6 + a, .7, D, M, '#e8862e', .25, 3, 3);
  for (let i = 0; i < 3; i++) { const fh = Math.sin(t * 10 + i * 1.7) * 3; brushP(qPts(-26 - i * 6, -40 + i * 4, -30 - i * 6, -48 - fh, -27 - i * 6, -54 - fh, 6), W_LEAF(5, .7), i % 2 ? '#e8862e' : '#c8402a'); }
  if (a > 0) glow(hx + 22, hy + 2, 14 * a, 'rgba(240,140,60,.6)');
  if (s.st) stunStars(hx, hy - 16, t);
};

/* ----- 狰：状如赤豹，五尾一角，其音如击石 ----- */
ART.zheng = (s, t) => {
  const D = FX(s, '#4a1810', '#5a1a12'), M = FX(s, '#b84a2a', '#d05030'), Lt = '#e0904a', a = s.atk || 0, ext = .15 + Math.sin(t * 2.2) * .08 + a * .6;
  shadow(0, 30, 44, 6);
  // 五尾：一束扇开
  for (let i = 4; i >= 0; i--) { const an = -2.9 + i * .22 + Math.sin(t * 2 + i) * .06, L = 40 + (i % 2) * 6, w = Math.sin(t * 2.6 + i) * 5; const p = cPts(-34, -6, -34 + Math.cos(an) * L * .4, -6 + Math.sin(an) * L * .4 + w, -34 + Math.cos(an) * L * .8, -6 + Math.sin(an) * L * .8 - w, -34 + Math.cos(an) * L, -6 + Math.sin(an) * L, 14); brushP(p, W_TAPER(5, 1.5), i % 2 ? M : D); c.fillStyle = D; c.beginPath(); c.arc(p[14][0], p[14][1], 2.4, 0, TAU); c.fill(); }
  // 远侧腿
  leg(14, 2, 24 + ext * 6, 14, 30 + ext * 10, 28 - ext * 2, 9, D); leg(-28, 2, -38 - ext * 4, 14, -46 - ext * 8, 28, 10, D);
  // 身子：豹，肩高腰细
  c.fillStyle = lgrad(0, -22, 0, 12, [[0, D], [.45, M], [1, Lt]]); c.beginPath(); c.moveTo(-40, -4); c.bezierCurveTo(-40, -14, -28, -16, -16, -14); c.bezierCurveTo(-4, -14, 4, -22, 14, -20); c.bezierCurveTo(26, -18, 30, -8, 28, 0); c.bezierCurveTo(26, 8, 18, 10, 10, 9); c.bezierCurveTo(0, 7, -8, 6, -16, 7); c.bezierCurveTo(-28, 9, -38, 8, -40, 3); c.closePath(); c.fill();
  // 豹斑：一圈圈墨点
  for (const [x, y, r] of [[-32, -8, 3], [-24, -11, 3.4], [-16, -9, 3], [-8, -12, 3.2], [0, -15, 3], [8, -15, 3.2], [16, -14, 3], [-28, 0, 2.6], [-18, -1, 2.8], [-8, -3, 2.6], [2, -6, 2.8], [12, -5, 2.6], [20, -6, 2.4]]) { c.fillStyle = 'rgba(150,50,20,.45)'; c.beginPath(); c.arc(x, y, r * .55, 0, TAU); c.fill(); c.fillStyle = 'rgba(28,12,8,.85)'; for (let k = 0; k < 4; k++) { const an = k * 1.55 + (x * .37 % 1); c.beginPath(); c.ellipse(x + Math.cos(an) * r, y + Math.sin(an) * r * .85, r * .42, r * .26, an + 1.57, 0, TAU); c.fill(); } }
  leg(20, 2, 30 + ext * 8, 12, 38 + ext * 12, 26 - ext * 4, 10, M); leg(-32, 0, -42 - ext * 6, 12, -52 - ext * 10, 26, 11, M);
  claws(38 + ext * 12, 26 - ext * 4, .9); claws(-52 - ext * 10, 26, .9);
  // 头
  const hx = 32 + a * 6, hy = -12;
  c.fillStyle = lgrad(hx, hy - 12, hx, hy + 8, [[0, D], [.7, M], [1, Lt]]); c.beginPath(); c.moveTo(hx - 8, hy + 2); c.bezierCurveTo(hx - 8, hy - 12, hx + 6, hy - 14, hx + 12, hy - 7); c.bezierCurveTo(hx + 16, hy - 4, hx + 19, hy - 1, hx + 19, hy + 2); c.bezierCurveTo(hx + 14, hy + 5, hx + 6, hy + 8, hx, hy + 8); c.bezierCurveTo(hx - 6, hy + 8, hx - 8, hy + 5, hx - 8, hy + 2); c.fill();
  // 独角
  c.fillStyle = lgrad(hx, hy - 10, hx + 10, hy - 30, [[0, '#b8a07a'], [1, '#f4ecd9']]); c.beginPath(); c.moveTo(hx + 1, hy - 10); c.quadraticCurveTo(hx + 4, hy - 24, hx + 14, hy - 32); c.quadraticCurveTo(hx + 8, hy - 20, hx + 7, hy - 10); c.fill();
  c.fillStyle = D; c.beginPath(); c.moveTo(hx - 6, hy - 8); c.lineTo(hx - 8, hy - 18); c.lineTo(hx - 1, hy - 11); c.fill();
  c.fillStyle = '#7a1a14'; c.beginPath(); c.moveTo(hx + 8, hy + 4); c.quadraticCurveTo(hx + 14, hy + 6 + a * 4, hx + 19, hy + 2); c.lineTo(hx + 18, hy + 5 + a * 2); c.quadraticCurveTo(hx + 12, hy + 9 + a * 4, hx + 8, hy + 5); c.fill();
  c.fillStyle = '#f4ecd9'; c.beginPath(); c.moveTo(hx + 15, hy + 3); c.lineTo(hx + 16, hy + 7 + a * 2); c.lineTo(hx + 17.5, hy + 3); c.fill();
  c.fillStyle = '#1a1210'; c.beginPath(); c.ellipse(hx + 18.5, hy, 1.4, 1, 0, 0, TAU); c.fill();
  eyeAlmond(hx + 7, hy - 5, 3.4, 2, -.25, s.st ? '#d8d0c0' : '#f0c040', '#1a1410', true); brushP(qPts(hx + 2, hy - 9, hx + 7, hy - 11, hx + 13, hy - 7, 6), W_LEAF(2.2), D);
  for (const k of [-1, 1]) { c.strokeStyle = 'rgba(240,230,210,.5)'; c.lineWidth = .6; c.beginPath(); c.moveTo(hx + 15, hy + 1); c.quadraticCurveTo(hx + 22, hy + k * 3, hx + 28, hy + 1 + k * 5); c.stroke(); }
  if (s.st) stunStars(hx, hy - 34, t);
};

/* ----- 帝江：黄囊赤如丹火，六足四翼，浑敦无面目，善歌舞（沿用一刀斩混沌的画法） ----- */
ART.dijiang = (s, t) => {
  const fx = s.fx, bo = (s.atk || 0) > 0; c.save(); c.translate(0, -6); c.scale(.95, .95);
  const sq = bo ? 1 + Math.sin(t * 30) * .08 : 1 + Math.sin(t * 3) * .02, hop = Math.abs(Math.sin(t * 2.6)) * 3;
  shadow(0, 38, 34, 6);
  c.translate(0, -hop);
  glow(0, 0, 66, fx ? 'rgba(230,60,40,.35)' : 'rgba(255,150,60,.28)');
  for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) {
    c.save(); c.translate(sd * 16, -12 + k * 6); c.scale(sd, 1); c.rotate(-.75 - k * .55 + Math.sin(t * (bo ? 14 : 6) + k * 1.3) * .28);
    const L = 46 - k * 10; c.fillStyle = lgrad(0, 0, L, 0, [[0, 'rgba(40,20,20,.85)'], [.7, 'rgba(120,40,30,.55)'], [1, 'rgba(220,90,50,.25)']]); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * .3, -14, L * .9, -12, L, 0); c.bezierCurveTo(L * .8, 6, L * .4, 8, 0, 0); c.fill();
    c.strokeStyle = 'rgba(255,200,150,.35)'; c.lineWidth = .8; for (let j = 1; j < 4; j++) { c.beginPath(); c.moveTo(2, 0); c.quadraticCurveTo(L * .5, -6 + j * 2, L * .95, -3 + j * 1.6); c.stroke(); } c.restore();
  }
  for (let i = 0; i < 6; i++) {
    const x = -22 + i * 8.8, ph = t * (bo ? 18 : 7) + i * 1.1, kx = Math.sin(ph) * 5, ky = Math.cos(ph) * 3; c.strokeStyle = fx ? '#6a1a12' : '#2a1410'; c.lineCap = 'round'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(x * .8, 20); c.lineTo(x + kx, 30 + ky); c.lineTo(x + kx * 1.4 + (x < 0 ? -3 : 3), 40); c.stroke();
    c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + kx * 1.4 + (x < 0 ? -3 : 3), 40); c.lineTo(x + kx * 1.4 + (x < 0 ? -6 : 6), 41); c.stroke();
  }
  c.save(); c.scale(sq, 2 - sq); c.fillStyle = rgrad(-8, -10, 4, 36, fx ? [[0, '#ffb09a'], [.5, '#d84a30'], [1, '#6a1410']] : [[0, '#fff0a8'], [.35, '#ffc244'], [.75, '#e0542a'], [1, '#7a1a10']]);
  c.beginPath(); c.moveTo(0, -32); c.bezierCurveTo(22, -32, 34, -14, 32, 4); c.bezierCurveTo(30, 22, 16, 30, 0, 30); c.bezierCurveTo(-16, 30, -30, 22, -32, 4); c.bezierCurveTo(-34, -14, -22, -32, 0, -32); c.fill();
  c.strokeStyle = 'rgba(60,15,8,.7)'; c.lineWidth = 2; c.stroke();
  c.save(); c.rotate(t * .6); for (let k = 0; k < 2; k++) { c.rotate(Math.PI); for (let j = 0; j < 3; j++) brushP(qPts(0, 0, 10 + j * 2, -12 - j, 22, -2 + j * 3, 14), W_LEAF(6 - j * 1.5, .6), 'rgba(70,18,10,' + (.22 + j * .06) + ')'); } c.restore();
  c.fillStyle = rgrad(0, 0, 0, 9, [[0, 'rgba(50,10,6,.55)'], [1, 'rgba(50,10,6,0)']]); c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,230,.5)'; c.beginPath(); c.ellipse(-12, -18, 7, 4, -.6, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(80,20,10,.55)'; c.lineWidth = 1.2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-10 + i * 5, -31); c.quadraticCurveTo(-11 + i * 5, -36, -8 + i * 4, -40); c.stroke(); }
  c.restore(); c.restore(); if (s.st) stunStars(0, -56, t, 3, 18);
};

/* ----- 穷奇：有翼的虎，背上一排猬毛（沿用一刀斩的画法） ----- */
function tigerLeg(x0, y0, kx, ky, px, py, col, w) { brushP(qPts(x0, y0, kx, ky, px, py, 10), u => w * (1 - u * .5) + (u > .85 ? 2 : 0), col); c.fillStyle = col; c.beginPath(); c.ellipse(px + 1.5, py, 4.6, 3, 0, 0, TAU); c.fill(); claws(px, py); }
ART.qiongqi = (s, t) => {
  c.save(); c.translate(4, 6); c.scale(.92, .92);
  const fx = s.fx, sw = (s.atk || 0) > .3, fl = Math.sin(t * (sw ? 15 : 4.2));
  const D = fx ? '#5a1a12' : INK, M = fx ? '#9a3020' : '#3d2e22', Lt = fx ? '#c4523a' : '#7a5e44';
  shadow(0, 26, 50, 6);
  const ext = sw ? 1 : s.st ? .2 : .55 + Math.sin(t * 2.2) * .12;
  wing(-2, -16, fl, .86, D, M, fx ? '#d8805a' : '#a38a6a', 0);
  const tw = Math.sin(t * 2.6) * 7; brushP(cPts(-40, -2, -66, 2 + tw, -80, -22, -70, -40 + tw * .5, 18), W_TAPER(9, 2.5), D); for (let i = 0; i < 5; i++) tuft(-70, -40 + tw * .5, -1.7 - i * .32 + Math.sin(t * 3) * .1, 7 + i * 1.5, 3, D);
  tigerLeg(14, 2, 26 + ext * 8, 14, 34 + ext * 14, 22 - ext * 4, D, 9); tigerLeg(-30, 2, -40 - ext * 6, 14, -50 - ext * 12, 20 + ext * 2, D, 10);
  c.fillStyle = lgrad(0, -24, 0, 14, [[0, D], [.5, M], [1, Lt]]); c.beginPath(); c.moveTo(-44, -4); c.bezierCurveTo(-44, -14, -30, -16, -18, -14); c.bezierCurveTo(-6, -14, 2, -24, 14, -22); c.bezierCurveTo(26, -20, 32, -10, 30, 0); c.bezierCurveTo(28, 8, 20, 11, 12, 10); c.bezierCurveTo(2, 8, -6, 6, -14, 7); c.bezierCurveTo(-26, 9, -38, 10, -43, 5); c.bezierCurveTo(-46, 2, -46, -1, -44, -4); c.fill();
  c.fillStyle = 'rgba(230,205,170,.18)'; c.beginPath(); c.moveTo(24, 2); c.bezierCurveTo(16, 10, 0, 8, -14, 7); c.bezierCurveTo(0, 4, 14, 4, 24, 2); c.fill();
  for (const [x, y, L, w] of [[-38, -9, 13, 3.6], [-30, -12, 15, 3.8], [-22, -13, 16, 4], [-13, -14, 15, 3.6], [-4, -17, 16, 4], [6, -21, 18, 4.2], [16, -21, 15, 3.8]]) brushP(qPts(x, y, x + 5, y + L * .5, x + 1, y + L, 8), W_LEAF(w, .9), 'rgba(8,6,5,.88)');
  for (let i = 0; i < 16; i++) { const u = i / 15, x = -40 + u * 58, y = -12 - Math.sin(u * Math.PI * .9 + .2) * 10, len = 6 + Math.sin(u * Math.PI * .9 + .2) * 12 + ((i * 7) % 4) * 2, an = -2.05 + u * .5 + Math.sin(t * 5 + i) * .06; tuft(x, y, an, len, 3, D, .1); }
  for (let i = 0; i < 8; i++) { const u = i / 7; tuft(-32 + u * 44, -14 - Math.sin(u * Math.PI) * 9, -2.1 + u * .45, 5 + (i % 3) * 2, 1.2, 'rgba(235,220,195,.35)', .1); }
  tigerLeg(20, 2, 32 + ext * 8, 12, 42 + ext * 14, 18 - ext * 6, D, 11); tigerLeg(-34, 0, -44 - ext * 6, 12, -56 - ext * 12, 16 + ext * 2, D, 12);
  for (let i = 0; i < 10; i++) { const an = -2.5 + i * .4; tuft(30 + Math.cos(an) * 8, -10 + Math.sin(an) * 9, an, 9 + (i % 2) * 5, 4.2, D, .15); }
  c.fillStyle = lgrad(32, -24, 32, 4, [[0, D], [.7, M], [1, Lt]]); c.beginPath(); c.moveTo(24, -10); c.bezierCurveTo(24, -24, 40, -26, 46, -17); c.bezierCurveTo(51, -13, 55, -9, 55, -5); c.bezierCurveTo(50, -3, 44, -2, 41, -1); c.bezierCurveTo(35, 6, 25, 4, 24, -10); c.fill();
  c.fillStyle = D; c.beginPath(); c.moveTo(29, -20); c.lineTo(27, -31); c.lineTo(36, -23); c.fill(); c.fillStyle = fx ? '#e07a5a' : '#8a3a2c'; c.beginPath(); c.moveTo(30, -21); c.lineTo(29, -28); c.lineTo(33.5, -23); c.fill();
  brushP(qPts(30, -17, 34, -15, 33, -11, 6), W_LEAF(2.4), 'rgba(8,6,5,.85)'); brushP(qPts(36, -22, 38, -18, 37, -15, 6), W_LEAF(2, .9), 'rgba(8,6,5,.85)');
  const op = sw ? 6 : 2.5 + Math.sin(t * 2) * 1; c.fillStyle = '#7a1a14'; c.beginPath(); c.moveTo(40, -2); c.quadraticCurveTo(49, -1 + op, 55, -4); c.lineTo(54, -1 + op * .6); c.quadraticCurveTo(47, 5 + op, 40, 0); c.fill();
  c.fillStyle = '#f4ecd9'; c.beginPath(); c.moveTo(49, -4); c.lineTo(50.5, 2 + op * .45); c.lineTo(52, -4); c.moveTo(43, -2.5); c.lineTo(44, 1.5); c.lineTo(45.5, -2.5); c.fill();
  c.fillStyle = '#1a1210'; c.beginPath(); c.ellipse(54.5, -6.5, 1.6, 1.2, 0, 0, TAU); c.fill();
  eyeAlmond(43, -14, 4.4, 2.5, -.25, s.st ? '#d8d0c0' : '#f0b83c', '#1a1410', !s.st); brushP(qPts(37, -18.5, 43, -21, 50, -16, 6), W_LEAF(2.4), RED);
  c.strokeStyle = 'rgba(240,230,210,.45)'; c.lineWidth = .7; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(51, -6); c.quadraticCurveTo(59, -7 + k * 3, 67, -6 + k * 5); c.stroke(); }
  wing(4, -17, fl, 1.05, D, M, fx ? '#d8805a' : '#a38a6a', 0);
  c.restore(); if (s.st) stunStars(36, -40, t);
};

// 每只兽在战场上的大小（小鸟画得小一些）
const ART_SCALE = { guanguan: .9, manman: .9, xingxing: 1, jufu: 1, lushu: 1, lili: 1, jiuwei: 1, xuangui: 1, fenghuang: 1.05, gudiao: 1.05, tiangou: 1, bifang: 1, zheng: 1, dijiang: 1, qiongqi: 1 };
// 画框里取景：中心点和缩放（卡面用）
const ART_FRAME = {
  xingxing: [0, -2, 1.45], lushu: [0, -12, 1.07], guanguan: [2, -8, 1.45], lili: [4, 0, 1.25], jiuwei: [-6, -14, 1.2], xuangui: [0, -4, 1.22],
  fenghuang: [-16, -20, 1.05], gudiao: [0, -26, 1.08], jufu: [-4, -12, 1.4], manman: [4, -10, 1.4], tiangou: [-4, -5, 1.15], bifang: [-4, -16, 1.25],
  zheng: [-4, -4, 1.12], dijiang: [0, -6, 1.2], qiongqi: [-8, -18, .95],
};
