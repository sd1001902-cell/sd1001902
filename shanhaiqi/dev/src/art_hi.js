/* ================= 重画的三张立绘：九尾狐、帝江、穷奇 =================
   画得更大、更舒展：尾和翼铺开，肩胯上点朱红的卷（汉画里神兽关节上的那个卷）。
   坐标还是老规矩：脚踩在 y=30，脸朝右；s.atk 出招、s.fx 挨打变色、s.st 眩晕。 */
// 一把羽：从一个点扇开
function featherFan(x, y, a0, sp, n, L, w, stops, bend = .22) {
  for (let i = n - 1; i >= 0; i--) {
    const u = n > 1 ? i / (n - 1) : 0, an = a0 + sp * u, l = L * (1 - .34 * u), ex = x + Math.cos(an) * l, ey = y + Math.sin(an) * l, p = qPts(x, y, (x + ex) / 2 - Math.sin(an) * l * bend, (y + ey) / 2 + Math.cos(an) * l * bend, ex, ey, 12);
    brushP(p, v => W_PLUME(w)(v) + 1.5, 'rgba(70,24,12,.6)'); brushP(p, W_PLUME(w), lgrad(x, y, ex, ey, stops)); brushP(p.slice(2, 11), W_LEAF(.9), 'rgba(255,244,210,.55)');
  }
}

/* ----- 九尾狐：青丘白狐，抬爪回望，九尾如焰 ----- */
ART.jiuwei = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 2) * 1.1, Wt = FX(s, '#fcf8ef', '#f4c0a8'), Md = FX(s, '#eadfcb', '#e09a80'), Dk = FX(s, '#b8a88f', '#a04030'), Rd = '#c73a22', Gd = '#ecbc4c';
  shadow(-4, 30, 36, 5.5);
  c.save(); c.translate(a * 9, -a * 2);
  const bx = -18, by = 3;
  for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
    const u = i / 8, an = -2.86 + u * 1.82 + Math.sin(t * 1.5 + i * .9) * .045 + a * (u - .5) * .3, L = 58 + Math.sin(u * Math.PI) * 16 + a * 6, sw = Math.sin(t * 1.8 + i * 1.3) * 5;
    const dx = Math.cos(an), dy = Math.sin(an), nx = -dy, ny = dx, cu = (u < .5 ? -1 : 1) * (13 - Math.abs(u - .5) * 6);
    const p = cPts(bx, by, bx + dx * L * .34 - nx * cu * .7, by + dy * L * .34 - ny * cu * .7, bx + dx * L * .72 + nx * (cu + sw), by + dy * L * .72 + ny * (cu + sw), bx + dx * L + nx * cu * .2, by + dy * L + ny * cu * .2, 22);
    brushP(p, v => W_PLUME(19)(v) + 2.2, 'rgba(126,96,70,.6)');
    brushP(p, W_PLUME(19), lgrad(bx, by, p[22][0], p[22][1], [[0, Md], [.28, Wt], [.62, '#fdeedd'], [.8, '#f2a060'], [.93, Rd], [1, '#8a1f12']]));
    brushP(p.slice(4, 18), W_LEAF(1.2), 'rgba(176,124,92,.42)'); brushP(p.slice(17), W_TAPER(2.4, .2), Gd);
  }
  // 远侧后腿
  brushP(qPts(-19, 8, -27, 19, -23, 28, 10), W_TAPER(8, 3.4), Dk); c.fillStyle = Dk; c.beginPath(); c.ellipse(-21, 29, 4.6, 2, 0, 0, TAU); c.fill();
  // 远侧前腿
  brushP(qPts(14, 4, 16, 17, 14, 28, 10), W_TAPER(5.6, 3), Md); c.fillStyle = Dk; c.beginPath(); c.ellipse(15.5, 29, 3.8, 1.9, 0, 0, TAU); c.fill();
  // 身子
  blob([-25, 2, -25, -10, -6, -14 + br, 6, -14 + br, 16, -15 + br, 25, -9, 23, 2, 22, 10, 12, 15, 2, 15, -6, 16, -14, 17, -20, 13, -24, 9, -25, 6, -25, 2], lgrad(0, -15, 0, 17, [[0, Wt], [.55, Md], [1, Dk]]));
  // 近侧后腿：胯、小腿、爪
  c.fillStyle = lgrad(-14, -4, -12, 20, [[0, Wt], [1, Md]]); c.beginPath(); c.ellipse(-13, 8, 11, 12.5, -.15, 0, TAU); c.fill();
  brushP(qPts(-11, 15, -17, 22, -12, 28, 10), W_TAPER(7, 3.6), Wt); c.fillStyle = Md; c.beginPath(); c.ellipse(-10.5, 29, 4.8, 2.1, 0, 0, TAU); c.fill();
  yunqi(-13, 7, 4.6, 2.5, 1, 'rgba(199,58,34,.78)', 1.2, 1.3);
  // 近侧前腿：抬着
  const px = 25 + a * 9, py = 21 - a * 6; brushP(qPts(19, 5, 28 + a * 5, 11, px, py, 10), W_TAPER(6.2, 3), Wt); c.fillStyle = Md; c.beginPath(); c.ellipse(px + 1.2, py + 1, 3.6, 2.2, .5, 0, TAU); c.fill();
  yunqi(16, -3, 3.6, .4, -1, 'rgba(199,58,34,.72)', 1, 1.1);
  // 胸前的毛
  for (let i = 0; i < 6; i++) tuft(22 - i * .7, -8 + i * 3.6, 1.9 - i * .08, 9, 2.8, Wt, .2);
  // 颈和头
  const hx = 27, hy = -26 + br;
  brushP(qPts(13, -9, 19, -17, hx - 2, hy + 3, 8), W_TAPER(16, 11), lgrad(12, -20, 26, -6, [[0, Wt], [1, Md]]));
  for (const [ex, dx2] of [[hx - 6, -5], [hx + 2, 0]]) { c.fillStyle = Wt; c.beginPath(); c.moveTo(ex - 3.6, hy - 7); c.quadraticCurveTo(ex + dx2 - 2.5, hy - 20, ex + dx2, hy - 29); c.quadraticCurveTo(ex + dx2 + 3.6, hy - 18, ex + 4.6, hy - 8); c.fill();
    c.fillStyle = 'rgba(214,120,110,.7)'; c.beginPath(); c.moveTo(ex - 1.2, hy - 8); c.quadraticCurveTo(ex + dx2 - .4, hy - 19, ex + dx2 + .3, hy - 24.5); c.quadraticCurveTo(ex + dx2 + 2.2, hy - 17, ex + 2.8, hy - 8.5); c.fill();
    brushP(qPts(ex - 3.6, hy - 7, ex + dx2 - 2.5, hy - 20, ex + dx2, hy - 29, 6), W_TAPER(1.3, .3), 'rgba(110,84,64,.6)'); }
  c.fillStyle = lgrad(hx, hy - 14, hx, hy + 11, [[0, Wt], [1, Md]]); c.beginPath(); c.moveTo(hx - 9, hy + 4); c.bezierCurveTo(hx - 10, hy - 9, hx + 2, hy - 14, hx + 10, hy - 9); c.bezierCurveTo(hx + 15, hy - 6, hx + 22, hy - 1.5, hx + 27.5, hy + 1.5); c.bezierCurveTo(hx + 21, hy + 6, hx + 11, hy + 10, hx + 2, hy + 10); c.bezierCurveTo(hx - 6, hy + 10, hx - 9, hy + 8, hx - 9, hy + 4); c.fill();
  for (let i = 0; i < 4; i++) tuft(hx - 6 + i * 1.5, hy + 6 + i * .8, 2.4 - i * .2, 8, 2.6, Wt, .15);
  brushP(qPts(hx - 7, hy - 6, hx + 8, hy - 12.5, hx + 27, hy + 1, 10), W_LEAF(1.5, .7), 'rgba(110,84,64,.55)');
  brushP(qPts(hx + 26, hy + 3.2, hx + 20, hy + 5.6, hx + 13, hy + 6.4, 6), W_TAPER(.9, .3), 'rgba(90,50,40,.7)');
  c.fillStyle = '#2a1a14'; c.beginPath(); c.arc(hx + 27, hy + 1.6, 1.5, 0, TAU); c.fill();
  eyeAlmond(hx + 9, hy - 3, 4.2, 2, -.35, s.st ? '#d8d0c0' : '#f0bc3a', '#140e10', true);
  brushP(qPts(hx + 4, hy - 1, hx + 10, hy - 5.4, hx + 16, hy - 8, 8), W_TAPER(1.7, .2), Rd);
  brushP(cPts(hx + 1, hy - 8.5, hx - 1.5, hy - 11, hx + 4, hy - 13, hx + 2, hy - 17, 8), W_LEAF(2.8), Rd);
  c.restore();
  if (s.st) stunStars(27 + a * 9, -62, t);
};

/* ----- 帝江：黄囊赤如丹火，六足四翼，浑敦无面目，识歌舞 ----- */
ART.dijiang = (s, t) => {
  const a = s.atk || 0, bob = Math.sin(t * 3) * 2.2, R1 = FX(s, '#e4492b', '#ff9a7a'), R2 = FX(s, '#a52312', '#c0503a'), Y = FX(s, '#f8c955', '#ffe6b0'), Gd = 'rgba(252,230,160,.92)';
  const ST = [[0, '#9c2010'], [.38, '#e4492b'], [.7, '#f6c452'], [.9, '#3f9a92'], [1, '#1f6480']], fl = Math.sin(t * 3) * .22 + a * .45;
  shadow(0, 30, 32, 5.5); glow(0, -12, 66, 'rgba(246,150,60,.26)');
  c.save(); c.translate(a * 8, bob - a * 5); c.rotate(Math.sin(t * 1.5) * .05);
  // 四翼：上面一对举着，下面一对垂着
  for (const sx of [-1, 1]) { c.save(); c.scale(sx, 1); featherFan(-17, -22, -2.05 - fl, -1.0, 7, 52, 12, ST); featherFan(-20, -4, -3.0 + fl * .5, -.8, 5, 36, 9.5, ST); c.restore(); }
  // 六足
  for (let i = 0; i < 6; i++) { const x = -20 + i * 8, ph = Math.sin(t * 6 + i * 1.05), lift = Math.max(0, ph) * 5, back = i % 2, fy = 28 - lift - bob + a * 5;
    brushP(qPts(x, 10, x + (back ? -2 : 2), 19 - lift * .5, x + ph * 2, fy - 1, 8), W_TAPER(back ? 5 : 6.2, 3), back ? R2 : R1);
    c.fillStyle = Y; c.beginPath(); c.ellipse(x + ph * 2 + 1.2, fy, 3.8, 1.9, 0, 0, TAU); c.fill(); }
  // 囊
  blob([0, -35, 17, -35, 29, -23, 29, -7, 29, 9, 17, 17, 0, 17, -17, 17, -29, 9, -29, -7, -29, -23, -17, -35, 0, -35], rgrad(-9, -20, 3, 40, [[0, Y], [.42, R1], [1, R2]]));
  c.strokeStyle = 'rgba(110,26,12,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-27, 2); c.bezierCurveTo(-22, 14, -10, 17, 0, 17); c.bezierCurveTo(10, 17, 22, 14, 27, 2); c.stroke();
  // 囊上的云纹，正中一个大卷：没有脸，只有浑沌
  yunqi(0, -9, 10, -1.2, 1, Gd, 2.4, .9); yunqi(-15, -19, 5, 2.6, 1, Gd, 1.4, 1.4); yunqi(16, -17, 4.6, -.4, -1, Gd, 1.3, 1.4); yunqi(-14, 5, 4.4, 1.2, -1, Gd, 1.2, 1.3); yunqi(15, 6, 4.8, 2, 1, Gd, 1.3, 1.3);
  // 囊口：扎着，冒一簇火
  for (let i = 0; i < 5; i++) tuft(-4 + i * 2, -34, -2.1 + i * .27 + Math.sin(t * 5 + i) * .08, 11 + (i === 2 ? 5 : 0), 3.4, i % 2 ? Y : R1, .12);
  c.fillStyle = '#f4dc94'; c.fillRect(-7, -35.5, 14, 2.6); c.fillStyle = R2; c.fillRect(-7, -33.6, 14, .8);
  c.restore();
  if (s.st) stunStars(0, -64, t);
};

/* ----- 穷奇：如牛，蝟毛，食人 ----- */
ART.qiongqi = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 2) * .9, D = FX(s, '#231917', '#7a2a20'), M = FX(s, '#48342e', '#a04030'), L = FX(s, '#7c5c4a', '#c06050'), Hn = '#efe2c4', Rd = '#d23a22';
  shadow(0, 30, 40, 6);
  c.save(); c.translate(a * 10, 0);
  const tw = Math.sin(t * 2.4) * 5; brushP(cPts(-34, -8, -48, -14, -54 + tw, -30, -45 + tw, -42, 14), W_TAPER(4.6, 1.6), D);
  for (let i = 0; i < 6; i++) tuft(-45 + tw, -42, -2.5 + i * .4, 12, 2.2, i % 2 ? Hn : D, .1);
  hoofLeg(-25, 6, -30, 18, -27, 28.5, 7.5, D); hoofLeg(16, 8, 12 - a * 5, 19, 15 - a * 8, 28.5, 7, D);
  blob([-37, -6, -39, -22, -18, -27 + br, -2, -27 + br, 14, -32 + br, 31, -25, 33, -8, 34, 4, 24, 14, 12, 14, -2, 15, -14, 13, -24, 14, -33, 14, -37, 6, -37, -6], lgrad(0, -30, 0, 16, [[0, L], [.42, M], [1, D]]));
  brushP(qPts(5, -22, -1, -6, 7, 10, 10), W_LEAF(1.7), 'rgba(16,8,6,.55)'); brushP(qPts(-18, -21, -24, -6, -16, 10, 10), W_LEAF(1.7), 'rgba(16,8,6,.55)');
  brushP(qPts(-12, 12, 0, 14.5, 14, 12, 8), W_LEAF(1.4), 'rgba(150,110,80,.5)');
  yunqi(16, -8, 6.2, 2.4, 1, 'rgba(214,60,34,.9)', 1.6, 1.3); yunqi(-26, -4, 5.2, 2.4, 1, 'rgba(214,60,34,.85)', 1.4, 1.2);
  hoofLeg(-29, 8, -23, 19, -31 + a * 4, 29, 9, M); hoofLeg(23, 8, 28 + a * 6, 18, 24 + a * 12, 29 - a * 7, 8.6, M);
  // 蝟毛
  for (let i = 0; i < 19; i++) { const u = i / 18, x = 27 - u * 60, y = -28 + br - Math.sin(u * Math.PI) * 2 + (u > .78 ? (u - .78) * 36 : 0), an = -1.02 - u * 1.05 + Math.sin(t * 3 + i) * .04 - a * .22, len = 31 - Math.abs(u - .28) * 24 + (i % 2) * 6, ex = x + Math.cos(an) * len, ey = y + Math.sin(an) * len;
    brushP(qPts(x, y + 4, (x + ex) / 2 - 2, (y + ey) / 2, ex, ey, 8), W_TAPER(4.4, .5), lgrad(x, y, ex, ey, [[0, D], [.58, '#3a2c28'], [.8, '#b9a890'], [1, Hn]])); }
  // 头：压低，角往前挑
  const hx = 37 + a * 4, hy = -10 + br * .5 + a * 3;
  brushP(qPts(hx - 6, hy - 9, hx - 5, hy - 34, hx + 13, hy - 37, 12), W_TAPER(6.4, .6), lgrad(hx - 6, hy - 9, hx + 13, hy - 37, [[0, '#5a4a3c'], [.55, '#b0a088'], [1, '#7a2416']]));
  brushP(qPts(21, -17, 30, -19, hx, hy - 2, 8), W_TAPER(25, 18), lgrad(20, -30, 38, 2, [[0, L], [1, D]]));
  c.fillStyle = M; c.beginPath(); c.moveTo(hx - 7, hy - 8); c.quadraticCurveTo(hx - 16, hy - 13, hx - 15, hy - 5); c.quadraticCurveTo(hx - 11, hy - 3, hx - 7, hy - 5); c.fill();
  c.fillStyle = lgrad(hx, hy - 14, hx + 6, hy + 18, [[0, L], [.5, M], [1, D]]); c.beginPath(); c.moveTo(hx - 10, hy - 8); c.bezierCurveTo(hx - 6, hy - 16, hx + 8, hy - 15, hx + 12, hy - 8); c.bezierCurveTo(hx + 17, hy - 2, hx + 22, hy + 6, hx + 21, hy + 12); c.bezierCurveTo(hx + 20, hy + 17, hx + 12, hy + 18, hx + 8, hy + 14); c.bezierCurveTo(hx + 2, hy + 12, hx - 6, hy + 8, hx - 10, hy + 2); c.closePath(); c.fill();
  brushP(qPts(hx + 1, hy - 10, hx + 9, hy - 36, hx + 27, hy - 31, 12), W_TAPER(7.4, .6), lgrad(hx + 1, hy - 10, hx + 27, hy - 31, [[0, '#8a7a62'], [.5, Hn], [.86, Hn], [1, Rd]]));
  // 嘴：张着，有牙
  c.fillStyle = '#5a0f0a'; c.beginPath(); c.moveTo(hx + 21, hy + 10.5); c.lineTo(hx + 9, hy + 12); c.lineTo(hx + 17.5, hy + 17.4); c.closePath(); c.fill();
  c.fillStyle = Hn; for (const [x, y, d] of [[hx + 19, hy + 10.8, 1], [hx + 15.5, hy + 11.3, 1], [hx + 17, hy + 16.6, -1]]) { c.beginPath(); c.moveTo(x - 1.2, y); c.lineTo(x + 1.2, y); c.lineTo(x, y + 3.4 * d); c.fill(); }
  c.fillStyle = '#140a08'; c.beginPath(); c.ellipse(hx + 19.4, hy + 7.4, 1.5, 1, .4, 0, TAU); c.fill();
  glow(hx + 8, hy - 4, 8, 'rgba(255,84,40,.75)'); eyeAlmond(hx + 8, hy - 4, 3.8, 1.9, .28, s.st ? '#c8b8a8' : '#ff6a2a', '#200804', true);
  brushP(qPts(hx + 2, hy - 8.4, hx + 8, hy - 8, hx + 13.5, hy - 4.6, 6), W_TAPER(2.6, 1), '#120a08');
  for (let i = 0; i < 4; i++) tuft(hx + 6 - i * 2.4, hy + 13 - i * .6, 1.75 + i * .1, 8 + i, 2.4, D, .1);
  c.restore();
  if (s.st) stunStars(40 + a * 10, -52, t);
};
Object.assign(ART_SCALE, { jiuwei: .86, dijiang: .9, qiongqi: .88 });
Object.assign(ART_FRAME, { jiuwei: [-14, -24, .95], dijiang: [0, -12, 1.02], qiongqi: [-4, -14, .98] });

/* ----- 烛龙：钟山之神，人面蛇身，赤色；睁眼是昼，闭眼是夜；口前衔一点烛火 ----- */
ART.zhulong = (s, t) => {
  const a = s.atk || 0, sw = Math.sin(t * 1.6) * 3, R1 = FX(s, '#d8402a', '#ff9a7a'), R2 = FX(s, '#8a1c10', '#b04a3a'), Gd = '#f2c85a', op = s.st ? 0 : .45 + a * .55;
  shadow(-4, 30, 40, 6);
  // 身子：尾在地上拖着，盘一道弯，再立起来
  const p = [].concat(cPts(-52, 6, -58, 26, -30, 34, -4, 29, 10), cPts(-4, 29, 22, 24, 30, 8, 10, 4, 10).slice(1), cPts(10, 4, -14, 0, -26, -16 + sw * .3, -8, -30 + sw * .5, 10).slice(1), cPts(-8, -30 + sw * .5, 6, -40 + sw * .6, 12, -44 + sw, 20 + a * 6, -50 + sw - a * 4, 8).slice(1));
  const n = p.length - 1, wf = u => u < .12 ? 3 + u / .12 * 9 : 12 + Math.sin(Math.min(1, (u - .12) / .88) * Math.PI) * 6 - (u > .8 ? (u - .8) * 22 : 0);
  brushP(p, u => wf(u) + 3, R2);
  brushP(p, wf, lgrad(-50, 30, 20, -50, [[0, R2], [.3, R1], [.7, '#e8552f'], [1, R1]]));
  // 腹下一线金，背上一排焰鬣
  for (let i = 3; i < n - 1; i += 2) { const [x, y] = p[i], [x2, y2] = p[i + 1], dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy) || 1, w = wf(i / n) / 2; let nx = -dy / L, ny = dx / L; if (ny > 0) { nx = -nx; ny = -ny; }
    brushP(qPts(x - nx * w * .9, y - ny * w * .9, x - nx * w * .3 + dx * .5, y - ny * w * .3 + dy * .5, x - nx * w * .9 + dx, y - ny * w * .9 + dy, 4), W_LEAF(2), 'rgba(242,200,90,.85)');
    tuft(x + nx * w * .8, y + ny * w * .8, Math.atan2(ny, nx) - .5 + Math.sin(t * 4 + i) * .15, 9 + (i % 3) * 3, 3.2, i % 4 ? '#f09a4a' : Gd, .2); }
  tuft(-52, 6, -1.9, 11, 3, Gd, .2); tuft(-52, 6, -2.4, 9, 2.6, '#f09a4a', .2);
  // 头：披发、双角、人面
  const hx = 24 + a * 6, hy = -54 + sw - a * 4;
  for (let i = 0; i < 7; i++) tuft(hx - 6, hy - 6 + i * 2.4, Math.PI + .5 - i * .16 + Math.sin(t * 2 + i) * .08, 22 - i * 1.6, 4, i % 2 ? '#2a1612' : R2, .12);
  brushP(qPts(hx - 2, hy - 9, hx - 4, hy - 22, hx + 4, hy - 28, 8), W_TAPER(3.4, .6), Gd); brushP(qPts(hx - 3, hy - 17, hx - 9, hy - 21, hx - 10, hy - 27, 6), W_TAPER(2.2, .5), Gd);
  brushP(qPts(hx + 5, hy - 9, hx + 6, hy - 20, hx + 13, hy - 24, 8), W_TAPER(3, .6), '#d9a94a');
  c.fillStyle = lgrad(hx - 8, hy - 10, hx + 10, hy + 12, [[0, '#f6e6c8'], [1, '#d9b98a']]); c.beginPath(); c.moveTo(hx - 8, hy - 6); c.bezierCurveTo(hx - 6, hy - 14, hx + 8, hy - 14, hx + 11, hy - 4); c.bezierCurveTo(hx + 13, hy + 2, hx + 10, hy + 9, hx + 5, hy + 12); c.bezierCurveTo(hx - 1, hy + 14, hx - 8, hy + 8, hx - 8, hy - 6); c.fill();
  brushP(qPts(hx - 8, hy - 6, hx - 7, hy + 6, hx + 2, hy + 13, 8), W_LEAF(1.4), 'rgba(120,60,40,.6)');
  // 眼：睁开多少看 op（出招时睁到最大）
  if (op > .05) { glow(hx + 4.5, hy - 2, 9 + a * 6, `rgba(255,200,90,${.5 + a * .4})`); for (const ex of [hx + 1, hx + 7.5]) { c.fillStyle = '#fff6da'; c.beginPath(); c.ellipse(ex, hy - 2, 2.6, 2 * op, 0, 0, TAU); c.fill(); c.fillStyle = '#c8281a'; c.beginPath(); c.ellipse(ex + .3, hy - 2, 1, 1.9 * op, 0, 0, TAU); c.fill(); } }
  brushP(qPts(hx - 2, hy - 4.6, hx + 1, hy - 5.8, hx + 3.6, hy - 4.4, 5), W_LEAF(1.3), '#2a1612'); brushP(qPts(hx + 5, hy - 4.6, hx + 7.6, hy - 5.8, hx + 10.4, hy - 4, 5), W_LEAF(1.3), '#2a1612');
  c.fillStyle = '#c8281a'; c.beginPath(); c.arc(hx + 4.4, hy - 8, 1.3, 0, TAU); c.fill();
  brushP(qPts(hx + 4.6, hy - 1, hx + 6, hy + 2.6, hx + 4.4, hy + 3.4, 5), W_TAPER(.9, .5), 'rgba(120,60,40,.7)');
  brushP(qPts(hx + 2, hy + 6.6, hx + 5, hy + 7.6 + a * 1.5, hx + 8, hy + 6.4, 5), W_LEAF(1.2 + a * 1.6), '#8a1c10');
  brushP(qPts(hx + 3, hy + 10, hx + 6, hy + 20, hx + 2, hy + 27, 8), W_TAPER(1.4, .3), '#2a1612'); brushP(qPts(hx + 7, hy + 9, hx + 12, hy + 17, hx + 10, hy + 24, 8), W_TAPER(1.2, .3), '#2a1612');
  // 口前一点烛火
  const qx = hx + 17, qy = hy + 4; glow(qx, qy - 4, 12 + a * 8, 'rgba(255,170,70,.6)'); for (let i = 0; i < 3; i++) tuft(qx + (i - 1) * 2, qy, -1.57 + (i - 1) * .3 + Math.sin(t * 6 + i) * .12, 9 + (i === 1 ? 4 : 0) + a * 5, 3.2, i === 1 ? '#fff0c0' : '#f2a03a', .1);
  if (s.st) stunStars(hx, hy - 30, t);
};
ART_FRAME.zhulong = [-6, -24, .9]; ART_SCALE.zhulong = .94;
// 敌人用的是首领的画，本来就画得大
for (const k of ['paoxiao', 'huahuai', 'fei', 'jiufeng', 'gu', 'gonggong']) { ART_FRAME[k] = [0, -24, .84]; ART_SCALE[k] = .88; }
