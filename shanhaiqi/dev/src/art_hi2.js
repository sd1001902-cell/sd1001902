/* ================= 重画的立绘（二）：凡品七只 =================
   画法和 art_hi.js 一样：铺得开，受光从上往下三层色，肩胯上点朱红的卷，尖上点金、点白。
   脚踩 y=30，脸朝右；s.atk 出招、s.fx 挨打变色、s.st 眩晕。 */
const JR = 'rgba(199,58,34,.86)';   // 关节上的朱卷
const ovl = (x, y, rx, ry, ro, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, ro, 0, TAU); c.fill(); };

/* ----- 狌狌：如禺而白耳，伏行人走 ----- */
ART.xingxing = (s, t) => {
  const a = s.atk || 0, bob = Math.sin(t * 4) * 1.1, D = FX(s, '#231b18', '#6a2018'), M = FX(s, '#4a3a31', '#a03828'), L = FX(s, '#8a7460', '#c86a50'), Sv = '#d6ccb8', Wt = '#fbf5e9';
  shadow(-2, 30, 38, 6);
  c.save(); c.translate(a * 8, -a * 3);
  // 尾：长长一条往上卷，尖上发白
  const tw = Math.sin(t * 2.2) * 4, tp = cPts(-27, 2, -52, 8, -64, -22 + tw, -45, -42 + tw, 18);
  brushP(tp, u => 9 - u * 5, 'rgba(20,14,12,.55)'); brushP(tp, W_TAPER(7, 2.6), lgrad(-27, 2, -45, -42, [[0, M], [.7, D], [1, Sv]]));
  for (let i = 0; i < 5; i++) tuft(-45, -42 + tw, -.9 - i * .5, 9, 2.6, i % 2 ? Sv : D, .15);
  // 远侧手撑着地（伏行），远侧腿
  brushP(qPts(13, -15 + bob, 32, 2, 28, 27, 10), W_TAPER(8.5, 4.6), D); ovl(29.5, 28.6, 5, 2.6, 0, D);
  brushP(qPts(-19, 6, -32, 16, -24, 28, 8), W_TAPER(10, 5), D); ovl(-21, 29, 5.5, 2.4, 0, D);
  // 身子：弓着背
  blob([-31, 6, -35, -14, -12, -33 + bob, 8, -29 + bob, 21, -25 + bob, 23, -6, 12, 6, 2, 14, -22, 14, -31, 6], lgrad(0, -33, 0, 14, [[0, L], [.42, M], [1, D]]));
  brushP(qPts(-20, 12, -6, 15, 10, 8, 8), W_LEAF(1.4), 'rgba(170,140,110,.5)');
  for (let i = 0; i < 15; i++) { const u = i / 14, x = -32 + u * 50, y = -10 - Math.sin(u * 2 + .3) * 22 + bob * u, an = -2.45 + u * 1.1 + Math.sin(t * 3 + i) * .05, len = 10 + (i % 3) * 3.5, ex = x + Math.cos(an) * len, ey = y + Math.sin(an) * len;
    brushP(qPts(x, y + 2, (x + ex) / 2 - 1.5, (y + ey) / 2, ex, ey, 6), W_TAPER(4.2, .4), lgrad(x, y, ex, ey, [[0, D], [.6, '#3a2e28'], [1, Sv]])); }
  for (let i = 0; i < 6; i++) tuft(-20 + i * 6, 12, 1.6 + (i - 3) * .06, 7, 2.6, M, .1);
  // 近侧腿：胯、小腿、脚
  c.fillStyle = lgrad(-16, -6, -12, 20, [[0, L], [1, M]]); c.beginPath(); c.ellipse(-15, 6, 10.5, 12.5, -.2, 0, TAU); c.fill();
  brushP(qPts(-12, 13, -20, 21, -10, 28, 8), W_TAPER(8.5, 4.6), M); ovl(-7, 29.2, 6, 2.6, 0, D);
  yunqi(-15, 5, 5, 2.5, 1, JR, 1.3, 1.2);
  // 头
  const hx = 27 + a * 4, hy = -31 + bob - a * 2;
  for (let i = 0; i < 6; i++) tuft(hx - 7, hy - 3 + i * 2.4, Math.PI + .25 - i * .13, 10, 3.2, i % 2 ? D : M, .1);
  c.fillStyle = lgrad(hx, hy - 13, hx, hy + 11, [[0, M], [1, D]]); c.beginPath(); c.ellipse(hx, hy, 12, 11, 0, 0, TAU); c.fill();
  for (const [ex, ey, r, ro] of [[hx - 9, hy - 7, 7.5, -.5], [hx - 1, hy - 12.5, 6.5, -.15]]) { ovl(ex, ey, r + 1, r * 1.2 + 1, ro, 'rgba(40,30,26,.5)'); ovl(ex, ey, r, r * 1.2, ro, Wt); ovl(ex + .6, ey + .8, r * .5, r * .7, ro, 'rgba(214,120,110,.6)'); }
  c.fillStyle = lgrad(hx, hy - 6, hx + 14, hy + 10, [[0, '#f0e2c4'], [1, '#c9b18a']]); c.beginPath(); c.moveTo(hx + 1, hy - 6); c.bezierCurveTo(hx + 10, hy - 9, hx + 18, hy - 3, hx + 18, hy + 3); c.bezierCurveTo(hx + 17, hy + 10, hx + 6, hy + 11, hx + 1, hy + 7); c.bezierCurveTo(hx - 2, hy + 3, hx - 2, hy - 3, hx + 1, hy - 6); c.fill();
  brushP(qPts(hx, hy - 6, hx + 8, hy - 10, hx + 15, hy - 5, 6), W_LEAF(3), D);
  eyeAlmond(hx + 8.5, hy - 2.6, 3, 1.8, -.1, s.st ? '#d8d0c0' : '#f0b030', '#140e0c', true);
  ovl(hx + 16.6, hy + 1.6, 1.3, 1, 0, '#2a1a14');
  c.fillStyle = '#5a1810'; c.beginPath(); c.moveTo(hx + 8, hy + 6); c.quadraticCurveTo(hx + 13, hy + 6.8 + a * 4.5, hx + 17, hy + 5); c.quadraticCurveTo(hx + 13, hy + 5.4, hx + 8, hy + 6); c.fill();
  if (a > .25) { c.fillStyle = Wt; for (const x of [hx + 10.5, hx + 15]) { c.beginPath(); c.moveTo(x - 1, hy + 5.6); c.lineTo(x + 1, hy + 5.6); c.lineTo(x, hy + 8.6); c.fill(); } }
  // 近侧手：出手时往前抓
  const ax = 34 + a * 18, ay = 20 - a * 30;
  brushP(qPts(12, -17 + bob, 25 + a * 8, -6 - a * 8, ax, ay, 10), W_TAPER(9, 4.6), lgrad(12, -17, ax, ay, [[0, L], [1, M]]));
  ovl(ax + 1, ay + 1, 4.6, 3.2, .3, D); claws(ax + 1, ay, 1.1, Wt);
  yunqi(11, -13, 4.6, 2.4, 1, JR, 1.2, 1.2);
  c.restore();
  if (s.st) stunStars(27 + a * 8, -54, t);
};

/* ----- 鹿蜀：马身白首，虎纹赤尾，其音如谣 ----- */
ART.lushu = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 2) * 1, Tn = FX(s, '#efcb86', '#f4b094'), Tm = FX(s, '#cf9a45', '#d0644a'), Td = FX(s, '#8e5c22', '#8a2a1c'), Wt = '#fcf7ec', Wm = '#e2d8c4', St = '#2c1b12', Rd = '#c73a22', Gd = '#c9a24b';
  shadow(0, 30, 38, 6);
  c.save(); c.translate(a * 6, -a * 3); c.rotate(-a * .09);
  // 赤尾：五绺，像一把火
  for (let i = 0; i < 5; i++) { const sw = Math.sin(t * 2 + i) * 3, p = cPts(-27, -13, -42, -24 + i * 2, -60 + sw + i * 2, -8 + i * 6, -53 + sw + i * 3, 12 + i * 4, 16);
    brushP(p, v => W_PLUME(8.5)(v) + 1.6, 'rgba(110,26,12,.6)'); brushP(p, W_PLUME(8.5), lgrad(-27, -13, -52, 18, [[0, '#8a1f12'], [.5, Rd], [1, '#f2a04a']])); brushP(p.slice(3, 13), W_LEAF(1), 'rgba(255,220,160,.5)'); }
  // 远侧腿：后腿踩着，前腿抬着
  hoofLeg(-20, 0, -25, 14, -21, 29, 6.4, Td); hoofLeg(16, -2, 26 + a * 4, 4, 27 + a * 6, 17 - a * 8, 6, Td);
  // 身子
  blob([-28, -10, -30, -22, -14, -25 + br, 0, -24 + br, 12, -25 + br, 24, -23, 25, -10, 26, 0, 16, 5, 6, 5, -4, 6, -12, 4, -20, 5, -27, 5, -28, -2, -28, -10], lgrad(0, -25, 0, 6, [[0, Tn], [.55, Tm], [1, Td]]));
  // 虎纹
  for (const [x, l, k] of [[-21, 20, -.3], [-14, 23, -.2], [-7, 22, -.05], [0, 20, .1], [7, 18, .2], [14, 13, .3]]) brushP(qPts(x, -24.5 + br, x + k * 8 - 2.5, -24 + l * .5, x + k * 10, -24 + l, 8), W_LEAF(3.2), St);
  brushP(qPts(-18, 4, -4, 6.5, 14, 4, 8), W_LEAF(1.3), 'rgba(255,236,190,.55)');
  // 近侧腿
  hoofLeg(-24, -2, -17, 13, -26, 29, 8.4, Tm, Gd); hoofLeg(20, -2, 15, 13, 18, 29, 7.6, Tm, Gd);
  for (const [x, y] of [[-21, 12], [-23, 18], [17, 12], [17.5, 18]]) brushP(qPts(x - 3, y - 1, x, y + 1, x + 3, y - 1, 4), W_LEAF(1.8), St);
  yunqi(-20, -9, 5.6, 2.4, 1, JR, 1.4, 1.2); yunqi(16, -11, 4.8, 2.4, 1, JR, 1.3, 1.2);
  // 颈：昂着
  const hx = 33 + a * 2, hy = -47 + br - a * 2;
  brushP(cPts(16, -13, 19, -28, 22, -38, hx - 3, hy + 3, 10), W_TAPER(16, 9.5), lgrad(14, -12, 30, -46, [[0, Tn], [.45, Wm], [1, Wt]]));
  brushP(qPts(24, -27, 27, -31, 30, -33, 6), W_LEAF(1.6), St); brushP(qPts(22, -20, 25.5, -24, 28.5, -26, 6), W_LEAF(1.6), St);
  // 鬃：白的，往后飘
  for (let i = 0; i < 10; i++) { const u = i / 9, x = 12 + u * 13, y = -16 - u * 30; tuft(x, y, Math.PI + .55 - u * .7 + Math.sin(t * 2 + i) * .08, 15 - u * 4, 4.4, i % 2 ? Wt : Wm, .22); }
  // 头：白首
  for (const dx of [-4, 1]) { c.fillStyle = dx < 0 ? Wm : Wt; c.beginPath(); c.moveTo(hx + dx - 2.4, hy - 6); c.quadraticCurveTo(hx + dx - 3, hy - 15, hx + dx + 1, hy - 19); c.quadraticCurveTo(hx + dx + 3.4, hy - 13, hx + dx + 2.6, hy - 7); c.fill(); }
  c.fillStyle = lgrad(hx, hy - 10, hx + 10, hy + 14, [[0, Wt], [1, Wm]]); c.beginPath(); c.moveTo(hx - 7, hy - 4); c.bezierCurveTo(hx - 5, hy - 11, hx + 4, hy - 11, hx + 8, hy - 6); c.bezierCurveTo(hx + 13, hy - 1, hx + 20, hy + 6, hx + 20.5, hy + 10.5); c.bezierCurveTo(hx + 20, hy + 14.5, hx + 14, hy + 15, hx + 11, hy + 12); c.bezierCurveTo(hx + 5, hy + 9, hx - 6, hy + 8, hx - 7, hy - 4); c.fill();
  brushP(qPts(hx - 6, hy - 5, hx + 4, hy - 10.5, hx + 12, hy - 2, 8), W_LEAF(1.2), 'rgba(120,100,80,.45)');
  eyeAlmond(hx + 5, hy - 2.6, 3, 1.7, .5, s.st ? '#d8d0c0' : '#3a2a1c', '#0e0a08');
  brushP(qPts(hx + 1.6, hy - 4.6, hx + 5, hy - 6.4, hx + 8.6, hy - 3.4, 5), W_LEAF(1.2), St);
  ovl(hx + 18.4, hy + 9.2, 1.1, .8, .5, '#5a4034');
  c.fillStyle = '#7a2a1c'; c.beginPath(); c.moveTo(hx + 11.5, hy + 11.6); c.quadraticCurveTo(hx + 15, hy + 12.6 + a * 3.4, hx + 19.6, hy + 12.4); c.quadraticCurveTo(hx + 15, hy + 11.8, hx + 11.5, hy + 11.6); c.fill();
  c.restore();
  if (s.st) stunStars(34 + a * 6, -72, t);
};

/* ----- 灌灌：如鸠，其音若呵 ----- */
ART.guanguan = (s, t) => {
  const a = s.atk || 0, bob = Math.sin(t * 3) * 1.2, B1 = FX(s, '#b4ccd6', '#f0b0a0'), B2 = FX(s, '#5f8799', '#c06a58'), B3 = FX(s, '#2c4a5e', '#7a2a20'), Wt = '#f8f3e8', Gn = '#3f9a86', Pp = '#7a5a9a', Gd = '#ecbc4c', Rd = '#c73a22';
  const ST = [[0, B3], [.45, B2], [.8, B1], [1, Wt]], fl = Math.sin(t * 3) * .1 + a * .5;
  shadow(0, 30, 28, 5);
  c.save(); c.translate(a * 6, bob - a * 5);
  featherFan(-13, 5, 2.45, .75, 6, 36, 8.5, [[0, B3], [.55, B2], [.86, Wt], [1, B3]], .08);
  featherFan(-2, -9, -2.15 - fl, -.75, 6, 40, 9.5, ST);
  birdLeg(-1, 13, -3, 21, -1, 28.5 - bob + a * 5, Rd, 2.4); birdLeg(9, 13, 10, 21, 11, 28.5 - bob + a * 5, Rd, 2.4);
  // 身子：鼓着胸
  blob([-18, 2, -18, -10, -4, -17, 8, -15, 20, -13, 27, -2, 23, 8, 19, 16, 5, 18, -5, 15, -13, 12, -18, 8, -18, 2], lgrad(0, -17, 8, 18, [[0, B2], [.5, B1], [1, Wt]]));
  c.strokeStyle = 'rgba(44,74,94,.4)'; c.lineWidth = .8; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(7 + i * 4.6 - j * 2.2, -1 + j * 4.6 + i * .8, 2.7, .2, 2.7); c.stroke(); }
  // 近侧翼
  featherFan(1, -6, -2.5 - fl * 1.3, -.85, 7, 45, 10.5, ST);
  c.fillStyle = lgrad(-10, -12, 6, 2, [[0, B3], [1, B2]]); c.beginPath(); c.ellipse(-3, -6, 10.5, 6.6, -.5, 0, TAU); c.fill(); yunqi(-3, -6, 4, 2.4, 1, 'rgba(236,188,76,.92)', 1.2, 1.1);
  // 颈和头：颈上一圈青紫的光
  const hx = 25 + a * 3, hy = -23 - a * 2;
  brushP(qPts(14, -8, 19, -16, hx - 2, hy + 3, 8), W_TAPER(14.5, 10), lgrad(12, -6, hx, hy, [[0, B2], [.5, Gn], [1, Pp]]));
  c.strokeStyle = 'rgba(240,236,220,.5)'; c.lineWidth = .8; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(17 + i * 2, -11 - i * 3.2, 5.4, .1, 1.5); c.stroke(); }
  c.fillStyle = lgrad(hx, hy - 9, hx, hy + 8, [[0, B2], [1, B1]]); c.beginPath(); c.ellipse(hx, hy, 9.4, 8.6, 0, 0, TAU); c.fill();
  for (let i = 0; i < 3; i++) tuft(hx - 5 + i * 2.4, hy - 7, -2.3 + i * .3, 10 - i, 2.8, i === 1 ? Gd : B3, .28);
  c.fillStyle = Gd; c.beginPath(); c.moveTo(hx + 7, hy - 3.4); c.lineTo(hx + 18, hy - 1.4 - a * 2.4); c.lineTo(hx + 8.4, hy + .8); c.fill();
  c.fillStyle = '#c99a34'; c.beginPath(); c.moveTo(hx + 7.4, hy + 1.2); c.lineTo(hx + 15.6, hy + 2.6 + a * 4.6); c.lineTo(hx + 7, hy + 4.2); c.fill();
  ovl(hx + 9.4, hy - 2.4, 1.6, 1.1, 0, '#f8f3e8');
  eyeRound(hx + 3, hy - 2.2, 2.7, s.st ? '#d8d0c0' : '#e8552f', Gd);
  c.restore();
  if (s.st) stunStars(25 + a * 6, -44, t);
};

/* ----- 狸力：如豚，有距，其音如狗吠，见则其县多土功 ----- */
ART.lili = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 2) * .9, D = FX(s, '#2c2018', '#7a2a20'), M = FX(s, '#624834', '#a04030'), L = FX(s, '#a8865c', '#cc7860'), Tk = '#f4e8cc', Pk = '#c48a78';
  shadow(0, 30, 40, 6);
  c.save(); c.translate(a * 9, 0);
  // 小卷尾
  const tw = Math.sin(t * 5) * 1.5; brushP(cPts(-35, -10, -45, -12, -47 + tw, -24, -39 + tw, -23, 10), W_TAPER(3.8, 1.4), D); brushP(qPts(-39 + tw, -23, -35 + tw, -22, -37 + tw, -18, 5), W_TAPER(1.6, .5), D);
  hoofLeg(-22, 6, -27, 18, -24, 29, 9, D); hoofLeg(14, 8, 12 - a * 4, 19, 14 - a * 6, 29, 8.5, D);
  // 身子：圆滚滚一个桶
  blob([-37, -4, -39, -22, -18, -29 + br, 0, -28 + br, 16, -29 + br, 30, -22, 31, -6, 32, 6, 22, 15, 10, 15, -4, 16.5, -16, 14, -26, 15, -34, 14, -37, 6, -37, -4], lgrad(0, -30, 0, 16, [[0, L], [.45, M], [1, D]]));
  brushP(qPts(4, -22, -2, -6, 6, 11, 10), W_LEAF(1.6), 'rgba(20,12,8,.5)'); brushP(qPts(-17, -22, -23, -6, -15, 11, 10), W_LEAF(1.6), 'rgba(20,12,8,.5)');
  brushP(qPts(-12, 13.4, 0, 16, 14, 13.4, 8), W_LEAF(1.5), 'rgba(214,176,124,.55)');
  // 身上糊的泥点
  for (const [x, y, r] of [[-8, -14, 2.2], [-3, -9, 1.4], [-11, -6, 1.6], [9, 2, 1.8], [-28, 4, 1.6]]) ovl(x, y, r, r * .8, .3, 'rgba(214,176,124,.38)');
  yunqi(16, -8, 6, 2.4, 1, JR, 1.6, 1.3); yunqi(-25, -5, 5.4, 2.4, 1, JR, 1.4, 1.2);
  // 近侧腿，后跟上有距
  hoofLeg(-29, 8, -23, 19, -30 + a * 3, 29, 10.5, M); hoofLeg(22, 8, 26 + a * 5, 18, 23 + a * 10, 29 - a * 5, 10, M);
  c.fillStyle = Tk; for (const [x, y] of [[-31 + a * 2, 21], [20 + a * 8, 21 - a * 4]]) { c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x - 7.5, y - 4.5); c.lineTo(x + .5, y + 2); c.fill(); }
  // 背上一道短鬃
  for (let i = 0; i < 17; i++) { const u = i / 16, x = 25 - u * 58, y = -28 + br - Math.sin(u * Math.PI) * 2 + (u > .8 ? (u - .8) * 32 : 0), an = -1.2 - u * .85 + Math.sin(t * 3 + i) * .04 - a * .15, len = 9 + (i % 2) * 4 + (u < .3 ? 5 : 0), ex = x + Math.cos(an) * len, ey = y + Math.sin(an) * len;
    brushP(qPts(x, y + 3, (x + ex) / 2 - 1, (y + ey) / 2, ex, ey, 6), W_TAPER(4, .5), lgrad(x, y, ex, ey, [[0, D], [.7, '#4a382c'], [1, '#c9a878']])); }
  // 头：压低，鼻子往前拱
  const hx = 35 + a * 4, hy = -9 + br * .5 + a * 2;
  brushP(qPts(20, -16, 28, -18, hx - 2, hy - 1, 8), W_TAPER(27, 21), lgrad(20, -30, 36, 6, [[0, L], [1, D]]));
  c.fillStyle = M; c.beginPath(); c.moveTo(hx - 9, hy - 11); c.quadraticCurveTo(hx - 17, hy - 27, hx - 3, hy - 26); c.quadraticCurveTo(hx + 2, hy - 18, hx - 1, hy - 10); c.fill();
  c.fillStyle = 'rgba(196,138,120,.7)'; c.beginPath(); c.moveTo(hx - 8, hy - 13); c.quadraticCurveTo(hx - 12.5, hy - 23, hx - 4, hy - 23); c.quadraticCurveTo(hx - 1, hy - 18, hx - 3, hy - 12); c.fill();
  c.fillStyle = lgrad(hx, hy - 16, hx + 8, hy + 14, [[0, L], [.5, M], [1, D]]); c.beginPath(); c.moveTo(hx - 11, hy - 9); c.bezierCurveTo(hx - 5, hy - 17, hx + 8, hy - 15, hx + 13, hy - 9); c.bezierCurveTo(hx + 18, hy - 6, hx + 24, hy - 4, hx + 27, hy); c.bezierCurveTo(hx + 28.5, hy + 5, hx + 27, hy + 10.5, hx + 23, hy + 10.5); c.bezierCurveTo(hx + 16, hy + 13.5, hx + 6, hy + 15.5, hx - 2, hy + 11.5); c.bezierCurveTo(hx - 9, hy + 8, hx - 13, hy - 1, hx - 11, hy - 9); c.fill();
  ovl(hx + 25.4, hy + 5, 3.5, 5.4, .1, Pk); ovl(hx + 26, hy + 3.2, .9, 1.2, 0, '#3a1c14'); ovl(hx + 26, hy + 7, .9, 1.2, 0, '#3a1c14');
  for (const [x, y, w, L2] of [[hx + 15, hy + 10.5, 4.4, 15], [hx + 9.5, hy + 11.5, 3.2, 10]]) brushP(qPts(x, y, x + 4.5, y - L2 * .5, x + 1.5, y - L2, 8), W_TAPER(w, .5), lgrad(x, y, x, y - L2, [[0, '#b9a37a'], [.4, Tk], [1, '#fffaf0']]));
  eyeAlmond(hx + 6, hy - 5.4, 3.2, 1.7, .22, s.st ? '#c8b8a8' : '#f0b440', '#1a0c08');
  brushP(qPts(hx, hy - 9.4, hx + 6, hy - 9.6, hx + 11.4, hy - 6, 6), W_TAPER(2.6, 1), '#1c120c');
  for (let i = 0; i < 4; i++) tuft(hx + 4 - i * 2.6, hy + 12.6 - i * .5, 1.75 + i * .1, 7 + i, 2.4, D, .1);
  // 鼻子前拱起的土
  if (a > .1) for (let i = 0; i < 4; i++) ovl(hx + 30 + i * 4, hy + 12 - a * (8 + i * 5) + i * 2, 2.2 - i * .3, 1.8 - i * .2, i, 'rgba(120,90,60,.85)');
  c.restore();
  if (s.st) stunStars(38 + a * 10, -42, t);
};

/* ----- 举父：如禺而文臂，豹尾而善投 ----- */
ART.jufu = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 2.4) * 1, D = FX(s, '#38251a', '#7a2a20'), M = FX(s, '#7c5636', '#a84a34'), L = FX(s, '#bc8e5a', '#d48068'), Fc = '#33251e', Mz = '#e4cda4', Gd = '#e8b84a', Sp = '#281810';
  shadow(-2, 30, 32, 5.5);
  c.save(); c.translate(a * 5, 0);
  // 豹尾
  const tw = Math.sin(t * 2) * 3, tp = cPts(-8, 8, -32, 18, -54, 6 + tw, -46, -18 + tw, 18);
  brushP(tp, u => 9 - u * 3, 'rgba(40,24,12,.55)'); brushP(tp, W_TAPER(7, 4), lgrad(-8, 8, -46, -18, [[0, M], [1, '#e6bc74']]));
  for (let i = 2; i < 17; i += 2) { const [x, y] = tp[i]; ovl(x, y - .4, 2.3, 1.6, i, Sp); } ovl(-46, -18 + tw, 3.6, 3.2, 0, Sp);
  // 远侧腿、远侧手（往前指着）
  brushP(qPts(-4, 4, -13, 16, -10, 27, 8), W_TAPER(9.5, 5), D); ovl(-7.5, 29, 5.6, 2.4, 0, D);
  brushP(qPts(6, -20 + br, 21, -17, 29 - a * 8, -7 + a * 6, 10), W_TAPER(7.4, 4), D); ovl(30 - a * 8, -6 + a * 6, 3.8, 3.2, 0, D);
  // 身子：立着
  blob([-10, 8, -14, -6, -12, -25 + br, 0, -28 + br, 9, -29 + br, 14, -16, 12, -4, 11, 6, 6, 12, -2, 12, -7, 12, -10, 11, -10, 8], lgrad(-10, -27, 8, 12, [[0, L], [.5, M], [1, D]]));
  ovl(5.5, -10, 5.5, 11.5, .1, 'rgba(232,198,140,.5)');
  for (let i = 0; i < 8; i++) tuft(-12 + (i < 2 ? 1.5 : 0), -22 + i * 4.2, Math.PI - .55 + i * .07, 8, 3, D, .15);
  // 近侧腿
  c.fillStyle = lgrad(0, -4, 4, 18, [[0, L], [1, M]]); c.beginPath(); c.ellipse(2, 7, 8.5, 10, .15, 0, TAU); c.fill();
  brushP(qPts(4, 12, 11, 20, 6, 27.5, 8), W_TAPER(8.6, 5), M); ovl(9, 29.2, 6.2, 2.6, 0, D);
  yunqi(2, 6, 4.4, 2.5, 1, JR, 1.2, 1.2);
  // 头
  const hx = 9, hy = -38 + br;
  for (let i = 0; i < 7; i++) tuft(hx - 6, hy - 6 + i * 2.6, Math.PI + .4 - i * .14, 9.5, 3.2, i % 2 ? D : M, .1);
  c.fillStyle = lgrad(hx, hy - 11, hx, hy + 10, [[0, M], [1, D]]); c.beginPath(); c.ellipse(hx, hy, 10.8, 10.2, 0, 0, TAU); c.fill();
  for (let i = 0; i < 5; i++) tuft(hx - 5 + i * 2.6, hy - 8.6, -2.1 + i * .22, 8.5, 3, i % 2 ? M : D, .2);
  ovl(hx - 7.4, hy - 1.6, 4, 5, -.2, D); ovl(hx - 7.2, hy - 1.4, 2.4, 3.4, -.2, '#c48a78');
  c.fillStyle = Fc; c.beginPath(); c.moveTo(hx + 1, hy - 6); c.bezierCurveTo(hx + 8, hy - 8.5, hx + 13, hy - 3, hx + 13, hy + 1); c.bezierCurveTo(hx + 15.5, hy + 4, hx + 14, hy + 9.5, hx + 8, hy + 9.5); c.bezierCurveTo(hx + 3, hy + 9.5, hx - .5, hy + 5, hx + 1, hy - 6); c.fill();
  ovl(hx + 10.2, hy + 5, 5, 3.9, 0, Mz); ovl(hx + 13.6, hy + 3.4, 1.2, .9, 0, '#1c100c');
  brushP(qPts(hx + 7, hy + 6.6, hx + 10.5, hy + 7.6 + a * 2, hx + 14, hy + 6.4, 5), W_LEAF(1 + a * 1.4), '#5a1810');
  eyeAlmond(hx + 6.6, hy - 2, 2.7, 1.7, -.05, s.st ? '#d8d0c0' : '#f0b030', '#140e0c');
  brushP(qPts(hx + 2, hy - 4.6, hx + 6.4, hy - 6.2, hx + 11, hy - 3.6, 6), W_LEAF(2.2), '#1c100c');
  // 文臂：举着石头，出手往前甩
  const sx = -2, sy = -22 + br, an = -1.95 + a * 2.2, ex = sx + Math.cos(an) * 14, ey = sy + Math.sin(an) * 14, an2 = an - .55 + a * .5, px = ex + Math.cos(an2) * 14, py = ey + Math.sin(an2) * 14, ap = qPts(sx, sy, ex, ey, px, py, 12);
  brushP(ap, u => 11 - u * 4.6, 'rgba(40,24,12,.5)'); brushP(ap, W_TAPER(9, 5.4), lgrad(sx, sy, px, py, [[0, L], [1, M]]));
  for (let i = 2; i < 12; i += 2) { const [x, y] = ap[i], [x2, y2] = ap[i + 1], dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = (9 - i / 12 * 3.6) / 2; brushP([[x - nx * w, y - ny * w], [x + dx * .2, y + dy * .2], [x + nx * w, y + ny * w]], W_LEAF(2.3), i % 4 ? Sp : Gd); }
  ovl(px, py, 4.4, 3.8, an2, D);
  if (a < .62) { const bx = px + Math.cos(an2) * 9, by = py + Math.sin(an2) * 9; ovl(bx + 1, by + 1, 10.4, 9.4, .3, 'rgba(30,24,20,.5)'); c.fillStyle = rgrad(bx - 3, by - 3, 1, 12, [[0, '#b8b0a2'], [.6, '#7c766c'], [1, '#4a453f']]); c.beginPath(); c.moveTo(bx - 9, by + 1); c.bezierCurveTo(bx - 10, by - 7, bx - 2, by - 10, bx + 4, by - 8.5); c.bezierCurveTo(bx + 10, by - 6, bx + 10, by + 4, bx + 5, by + 8); c.bezierCurveTo(bx - 1, by + 10, bx - 8, by + 7, bx - 9, by + 1); c.fill();
    brushP(qPts(bx - 5, by - 5, bx - 1, by - 1, bx - 2, by + 5, 5), W_LEAF(1.1), 'rgba(40,36,32,.6)'); brushP(qPts(bx + 2, by - 6, bx + 4, by - 1, bx + 6, by + 2, 5), W_LEAF(.9), 'rgba(40,36,32,.5)'); }
  yunqi(-1, -19, 4.4, 2.4, 1, JR, 1.2, 1.2);
  c.restore();
  if (s.st) stunStars(9 + a * 5, -58, t);
};

/* ----- 蛮蛮：如凫，一翼一目，相得乃飞。一青一赤，并在一起才是一只完整的鸟 ----- */
ART.manman = (s, t) => {
  const a = s.atk || 0, bob = Math.sin(t * 3) * 2.4, fl = Math.sin(t * 6) * .22 + a * .4, Gd = '#ecbc4c', Wt = '#f8f3e8';
  const Q1 = FX(s, '#4fb0a0', '#f0b0a0'), Q2 = FX(s, '#1f6a6a', '#c06a58'), Q3 = FX(s, '#123c44', '#7a2a20'), R1 = FX(s, '#e86a48', '#ffb49a'), R2 = FX(s, '#c0351f', '#d0644a'), R3 = FX(s, '#7a1a10', '#8a2a1c');
  shadow(0, 30, 26, 4.5, .16);
  c.save(); c.translate(a * 8, bob - 9 - a * 3);
  const duck = (x, y, C1, C2, C3, up) => {
    // 尾
    featherFan(x - 15, y + 1, up ? 2.95 : 3.3, up ? -.5 : .5, 4, 22, 6.5, [[0, C3], [.6, C2], [1, Wt]], .06);
    // 翼：只有一边
    if (up) featherFan(x - 3, y - 4, -1.75 - fl, -1.0, 7, 46, 10.5, [[0, C3], [.4, C2], [.75, C1], [1, Wt]]);
    else featherFan(x - 3, y + 3, 1.95 + fl, .95, 7, 44, 10.5, [[0, C3], [.4, C2], [.75, C1], [1, Wt]], -.22);
    // 身子
    blob([x - 17, y, x - 16, y - 8, x - 4, y - 10, x + 6, y - 9, x + 14, y - 8, x + 18, y - 2, x + 15, y + 4, x + 10, y + 9, x - 2, y + 9, x - 9, y + 8, x - 15, y + 6, x - 17, y + 3, x - 17, y], lgrad(x, y - 10, x, y + 9, [[0, C1], [.5, C2], [1, C3]]));
    yunqi(x - 3, y - 1, 3.6, 2.4, up ? 1 : -1, 'rgba(236,188,76,.9)', 1.1, 1.1);
    // 颈、头、扁嘴、一只眼
    const hx = x + 22 + a * 2, hy = y - 9;
    brushP(qPts(x + 12, y - 3, x + 17, y - 5, hx - 2, hy + 2, 6), W_TAPER(9.5, 7), C2);
    brushP(qPts(x + 14, y - 8.5, x + 16.5, y - 4, x + 15.5, y + .5, 5), W_LEAF(2.2), Wt);
    ovl(hx, hy, 7, 6.4, 0, C3); ovl(hx + .6, hy - .8, 6, 5.2, 0, C2);
    c.fillStyle = Gd; c.beginPath(); c.moveTo(hx + 5, hy - 2.4); c.quadraticCurveTo(hx + 12, hy - 2.6, hx + 15.5, hy + .4 - a * 1.4); c.quadraticCurveTo(hx + 11, hy + 1.6, hx + 5.4, hy + 1.2); c.fill();
    c.fillStyle = '#c99a34'; c.beginPath(); c.moveTo(hx + 5.4, hy + 1.4); c.quadraticCurveTo(hx + 10, hy + 2.2, hx + 14, hy + 1.6 + a * 2.6); c.quadraticCurveTo(hx + 9, hy + 3.6, hx + 5, hy + 3); c.fill();
    eyeRound(hx + 2.2, hy - 1.4, 2.2, s.st ? '#d8d0c0' : '#f4d060', '#140e0c');
    // 收着的脚
    ovl(x + 2, y + 9.6, 4, 1.6, .2, '#e8963a');
  };
  duck(-5, -9, Q1, Q2, Q3, true);
  duck(1, 5, R1, R2, R3, false);
  // 两条长尾翎绞在一起
  for (const [col, ph] of [[Q2, 0], [R2, Math.PI]]) { const p = []; for (let i = 0; i <= 18; i++) { const u = i / 18; p.push([-18 - u * 38, -2 + Math.sin(u * 7 + ph + t * 2) * 5 * (1 - u * .3) + u * 6]); } brushP(p, W_TAPER(3, .6), col); }
  c.restore();
  if (s.st) stunStars(22 + a * 8, -44 + bob, t);
};

/* ----- 天狗：如狸而白首，其音如榴榴，可以御凶 ----- */
ART.tiangou = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 2) * 1, D = FX(s, '#2c282a', '#7a2a20'), M = FX(s, '#5a5355', '#a04030'), L = FX(s, '#968c88', '#c87868'), Wt = '#fcf7ee', Wm = '#dcd2c0', Sp = 'rgba(22,18,20,.75)', Rd = '#c73a22';
  shadow(-2, 30, 38, 6);
  c.save(); c.translate(a * 10, -a * 2);
  // 尾：蓬着，一环一环，尖上白
  const tw = Math.sin(t * 2.4) * 3, tp = cPts(-28, -6, -48, -6, -58 + tw, -30, -42 + tw, -47, 16), wf = u => 15 * Math.pow(Math.sin(Math.PI * Math.min(.95, u * .85 + .12)), .6);
  brushP(tp, u => wf(u) + 2.2, 'rgba(20,16,18,.5)'); brushP(tp, wf, lgrad(-28, -6, -42, -47, [[0, M], [.7, L], [1, Wt]]));
  for (const i of [3, 6, 9, 12]) { const [x, y] = tp[i], [x2, y2] = tp[i + 1], dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = wf(i / 16) / 2 - .5; brushP([[x - nx * w, y - ny * w], [x + dx * .5, y + dy * .5], [x + nx * w, y + ny * w]], W_LEAF(3.4), Sp); }
  leg(-20, 4, -28, 16, -23, 28, 7.5, D); leg(14, 4, 19 - a * 3, 16, 15 - a * 6, 28, 7, D);
  // 身子
  blob([-30, -4, -33, -18, -14, -22 + br, 0, -21 + br, 12, -23 + br, 24, -21, 25, -8, 25, 2, 16, 9, 6, 9, -4, 10.5, -12, 6, -20, 8, -27, 9, -30, 4, -30, -4], lgrad(0, -23, 0, 10, [[0, L], [.5, M], [1, D]]));
  for (const [x, y, r] of [[-23, -13, 2.6], [-15, -16.5, 2.2], [-16, -7, 2.4], [-7, -14, 2.6], [-6, -4, 2], [2, -15.5, 2.2], [3, -6, 2.4], [10, -13, 2], [-25, -3, 2], [10, -1, 1.8]]) ovl(x, y, r, r * .68, .3, Sp);
  brushP(qPts(-18, 7.4, -4, 10, 12, 7.6, 8), W_LEAF(1.3), 'rgba(220,210,196,.5)');
  yunqi(-22, -6, 5.2, 2.4, 1, JR, 1.4, 1.2); yunqi(15, -9, 4.8, 2.4, 1, JR, 1.3, 1.2);
  leg(-25, 2, -17, 15, -26 + a * 3, 28.5, 9.4, M); claws(-25 + a * 3, 28, .9, Wt);
  const fx2 = 22 + a * 15, fy2 = 28.5 - a * 14; leg(19, 2, 25 + a * 8, 13 - a * 4, fx2, fy2, 8.6, M); claws(fx2 + 1, fy2 - .5, 1, Wt);
  // 颈上一圈白毛，白首
  const hx = 30 + a * 4, hy = -31 + br - a;
  brushP(qPts(16, -14, 21, -22, hx - 3, hy + 4, 8), W_TAPER(18, 12.5), lgrad(13, -10, hx, hy, [[0, M], [.55, Wm], [1, Wt]]));
  for (let i = 0; i < 8; i++) tuft(hx - 8 + i * 1.2, hy + 3 + i * 2, 2.35 - i * .14, 12 - i * .5, 3.8, i % 2 ? Wt : Wm, .16);
  for (const [ex, dx2, cl] of [[hx - 6, -4, Wm], [hx + 1.5, 1, Wt]]) { c.fillStyle = cl; c.beginPath(); c.moveTo(ex - 3.6, hy - 6); c.quadraticCurveTo(ex + dx2 - 2, hy - 16, ex + dx2, hy - 22); c.quadraticCurveTo(ex + dx2 + 3.4, hy - 14, ex + 4.4, hy - 7); c.fill();
    c.fillStyle = 'rgba(40,34,36,.8)'; c.beginPath(); c.moveTo(ex - 1.2, hy - 8); c.quadraticCurveTo(ex + dx2 - .2, hy - 15, ex + dx2 + .3, hy - 19); c.quadraticCurveTo(ex + dx2 + 2, hy - 13, ex + 2.6, hy - 8); c.fill(); }
  c.fillStyle = lgrad(hx, hy - 13, hx, hy + 10, [[0, Wt], [1, Wm]]); c.beginPath(); c.moveTo(hx - 9, hy + 3); c.bezierCurveTo(hx - 10, hy - 9, hx + 2, hy - 13, hx + 9, hy - 8); c.bezierCurveTo(hx + 14, hy - 5, hx + 19, hy - 2, hx + 21.5, hy + 2); c.bezierCurveTo(hx + 19, hy + 6, hx + 12, hy + 8.5, hx + 4, hy + 9.5); c.bezierCurveTo(hx - 5, hy + 10, hx - 9, hy + 8, hx - 9, hy + 3); c.fill();
  for (const dx of [-3, 0, 3]) brushP(qPts(hx + dx, hy - 10.6, hx + dx + 1.4, hy - 8, hx + dx + 1.6, hy - 5.6, 4), W_LEAF(1.6), 'rgba(60,52,54,.85)');
  eyeAlmond(hx + 9, hy - 2.6, 3.8, 2, -.3, s.st ? '#d8d0c0' : '#f0bc3a', '#140e10', true);
  brushP(qPts(hx + 4, hy - .6, hx + 10, hy - 5.2, hx + 15.5, hy - 6.6, 8), W_TAPER(1.6, .2), Rd);
  ovl(hx + 21, hy + 1.8, 1.7, 1.4, 0, '#2a1a14');
  // 嘴：叫的时候张开
  c.fillStyle = Wm; c.beginPath(); c.moveTo(hx + 6, hy + 8); c.quadraticCurveTo(hx + 13, hy + 9 + a * 6, hx + 19 - a * 2, hy + 6 + a * 7); c.quadraticCurveTo(hx + 12, hy + 12 + a * 5, hx + 4, hy + 9.5); c.fill();
  c.fillStyle = '#6a1810'; c.beginPath(); c.moveTo(hx + 20, hy + 4.6); c.lineTo(hx + 8, hy + 7.4); c.lineTo(hx + 18.4 - a * 2, hy + 6.4 + a * 6.4); c.closePath(); c.fill();
  c.fillStyle = '#fffaf0'; for (const [x, y, d] of [[hx + 18, hy + 5, 1], [hx + 14.6, hy + 5.8, 1], [hx + 16.4 - a * 1.6, hy + 6.6 + a * 5.4, -1]]) { c.beginPath(); c.moveTo(x - 1.1, y); c.lineTo(x + 1.1, y); c.lineTo(x, y + (2.4 + a * 1.2) * d); c.fill(); }
  c.restore();
  if (s.st) stunStars(30 + a * 10, -60, t);
};
Object.assign(ART_SCALE, { xingxing: .9, lushu: .9, guanguan: .92, lili: .92, jufu: .92, manman: .9, tiangou: .9 });
