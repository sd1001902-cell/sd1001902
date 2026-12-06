/* ================= 重画的立绘（三）：灵品六只、神品两只 ================= */
// 沿一条线，在第 i 个点上横着压一道纹
function band(p, i, w, lw, col) { const [x, y] = p[i], [x2, y2] = p[Math.min(p.length - 1, i + 1)], dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; brushP([[x - nx * w, y - ny * w], [x + dx * .35, y + dy * .35], [x + nx * w, y + ny * w]], W_LEAF(lw), col); }
// 张开的嘴和牙（猫科、犬科通用）：hx,hy 是头心
function maw(hx, hy, a, jaw) {
  c.fillStyle = jaw; c.beginPath(); c.moveTo(hx + 6, hy + 8); c.quadraticCurveTo(hx + 13, hy + 9 + a * 6, hx + 19 - a * 2, hy + 6 + a * 7); c.quadraticCurveTo(hx + 12, hy + 12 + a * 5, hx + 4, hy + 9.5); c.fill();
  c.fillStyle = '#6a1810'; c.beginPath(); c.moveTo(hx + 20, hy + 4.6); c.lineTo(hx + 8, hy + 7.4); c.lineTo(hx + 18.4 - a * 2, hy + 6.4 + a * 6.4); c.closePath(); c.fill();
  c.fillStyle = '#fffaf0'; for (const [x, y, d] of [[hx + 18, hy + 5, 1], [hx + 14.6, hy + 5.8, 1], [hx + 16.4 - a * 1.6, hy + 6.6 + a * 5.4, -1]]) { c.beginPath(); c.moveTo(x - 1.2, y); c.lineTo(x + 1.2, y); c.lineTo(x, y + (2.6 + a * 1.4) * d); c.fill(); }
}

/* ----- 旋龟：如龟而鸟首虺尾，其音如判木 ----- */
ART.xuangui = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 1.6) * .8, S1 = FX(s, '#4a9a88', '#f0a090'), S2 = FX(s, '#1f5e58', '#b85a48'), S3 = FX(s, '#0e2c30', '#6a2018'), Sk = FX(s, '#7c9a74', '#c88070'), SkD = FX(s, '#30493c', '#7a3020'), Gd = 'rgba(232,190,90,.9)', Bk = '#ecbc4c', Rd = '#d8402a';
  shadow(0, 30, 46, 6.5);
  c.save(); c.translate(a * 6, 0);
  // 虺尾：一条蛇，翘着头吐信
  const tw = Math.sin(t * 2) * 3, tp = cPts(-30, 8, -50, 18, -62, -4 + tw, -47, -20 + tw, 16);
  brushP(tp, u => 11 - u * 5, 'rgba(10,30,30,.5)'); brushP(tp, W_TAPER(8.6, 4.4), lgrad(-30, 8, -47, -20, [[0, SkD], [1, Sk]]));
  for (let i = 2; i < 15; i += 2) band(tp, i, 3.6 - i * .12, 1.8, Gd);
  ovl(-45, -22 + tw, 5.4, 3.8, -.7, Sk); ovl(-43.4, -24 + tw, 1, 1, 0, '#1a0c08');
  c.strokeStyle = Rd; c.lineWidth = .9; c.beginPath(); c.moveTo(-41.5, -25.5 + tw); c.lineTo(-37, -29 + tw); c.lineTo(-34.5, -28.6 + tw); c.moveTo(-37, -29 + tw); c.lineTo(-35.6, -31.6 + tw); c.stroke();
  // 远侧腿
  for (const [x, k] of [[-18, -2], [17, 2]]) { brushP(qPts(x, 8, x + k, 19, x + k * .5, 27, 6), W_TAPER(10, 7.4), SkD); ovl(x + k * .5 + 1, 28.6, 5.6, 2.2, 0, SkD); }
  // 壳
  c.fillStyle = rgrad(-9, -19, 4, 50, [[0, S1], [.55, S2], [1, S3]]); c.beginPath(); c.moveTo(-38, 9); c.bezierCurveTo(-37, -17, -19, -32 + br, 0, -32 + br); c.bezierCurveTo(19, -32 + br, 35, -17, 36, 9); c.closePath(); c.fill();
  c.save(); c.clip(); c.strokeStyle = Gd; c.lineWidth = 1.3; c.lineJoin = 'round';
  for (const [hx0, hy0] of [[-9, -22], [9, -22], [-27, -8], [-9, -8], [9, -8], [27, -8], [-18, 6], [0, 6], [18, 6], [-36, 6], [36, 6]]) { c.beginPath(); for (let i = 0; i < 6; i++) { const an = i * TAU / 6, x = hx0 + Math.cos(an) * 9.4, y = hy0 + br + Math.sin(an) * 8.2; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.stroke(); yunqi(hx0, hy0 + br, 2.8, 2.4, 1, 'rgba(150,220,200,.55)', .9, 1); }
  c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(-12, -22, 16, 6, -.4, 0, TAU); c.fill();
  c.restore();
  // 壳沿
  const rim = qPts(-39, 8.5, -1, 15.5, 37, 8.5, 14); brushP(rim, () => 6.4, '#3a2a14'); brushP(rim, () => 4.4, lgrad(-39, 0, 37, 0, [[0, '#a8823a'], [.5, '#e6c06a'], [1, '#a8823a']]));
  for (let i = 1; i < 14; i += 2) ovl(rim[i][0], rim[i][1], 1.3, 1.3, 0, '#5a3e16');
  // 近侧腿
  for (const [x, k, f] of [[-25, -2, 0], [23, 3, 1]]) { const px = x + k * .8 + (f ? a * 5 : 0), py = 27.4 - (f ? a * 4 : 0); brushP(qPts(x, 10, x + k, 20, px, py, 6), W_TAPER(12, 8.6), lgrad(x, 8, x, 28, [[0, Sk], [1, SkD]])); ovl(px + 1.2, py + 1.4, 6.6, 2.5, 0, SkD); claws(px + 3, py + 1, .9, '#f4e8cc'); }
  // 颈和鸟首
  const hx = 47 + a * 5, hy = -18 - a * 2 + br, np = cPts(29, 5, 42, 6, 40, -8, hx - 3, hy + 3, 10);
  brushP(np, u => 13 - u * 4, 'rgba(10,30,30,.5)'); brushP(np, W_TAPER(11, 7.4), lgrad(29, 5, hx, hy, [[0, SkD], [1, Sk]]));
  for (let i = 2; i < 9; i += 2) band(np, i, 4, 1.2, 'rgba(20,40,34,.5)');
  for (let i = 0; i < 3; i++) tuft(hx - 3 + i * 2, hy - 5, -2.4 + i * .35, 8 - i, 2.6, i === 1 ? Rd : S2, .25);
  ovl(hx, hy, 7.6, 6.6, 0, SkD); ovl(hx + .4, hy - .6, 6.6, 5.4, 0, Sk);
  c.fillStyle = Bk; c.beginPath(); c.moveTo(hx + 4.6, hy - 3.6); c.quadraticCurveTo(hx + 13, hy - 4, hx + 15.5, hy + 2.4 - a); c.quadraticCurveTo(hx + 13.4, hy + 5 - a, hx + 12.6, hy + 1.6); c.quadraticCurveTo(hx + 9, hy + .6, hx + 5, hy + 1); c.fill();
  c.fillStyle = '#c99a34'; c.beginPath(); c.moveTo(hx + 5, hy + 1.4); c.quadraticCurveTo(hx + 9, hy + 1.6 + a * 2, hx + 11.6, hy + 2.6 + a * 3.4); c.quadraticCurveTo(hx + 8, hy + 4.4 + a * 2, hx + 4.4, hy + 3.6); c.fill();
  eyeRound(hx + 1.8, hy - 1.6, 2.3, s.st ? '#d8d0c0' : '#f08a2a', '#140e0c');
  c.restore();
  if (s.st) stunStars(47 + a * 10, -36, t);
};

/* ----- 蛊雕：如雕而有角，其音如婴儿，食人 ----- */
ART.gudiao = (s, t) => {
  const a = s.atk || 0, bob = Math.sin(t * 2.6) * 1.6, D = FX(s, '#221916', '#6a2018'), M = FX(s, '#5c4130', '#a04030'), L = FX(s, '#a07c54', '#c87058'), Cr = '#eadfc4', Gd = '#ecbc4c', Hn = '#efe2c4', Rd = '#d23a22';
  const ST = [[0, D], [.45, M], [.8, L], [1, Cr]], fl = Math.sin(t * 2.6) * .13 + a * .4;
  shadow(0, 30, 34, 5.5);
  c.save(); c.translate(a * 8, bob - 4 - a * 4); c.rotate(a * .16);
  featherFan(-13, 6, 2.25, .75, 6, 36, 9.5, [[0, D], [.55, M], [.86, Cr], [1, D]], .06);
  featherFan(-4, -14, -1.72 - fl, -.95, 8, 60, 12.5, ST);
  // 腿和爪：往前探
  for (const [x, f] of [[-2, 0], [7, 1]]) { const kx = x + 5 + a * 5, ky = 19 - a * 2, px = x + 4 + a * (9 + f * 3), py = 30 - bob + 4 - a * 5 - (f ? 0 : 0);
    brushP(qPts(x, 8, x + 3, 14, kx, ky, 6), W_TAPER(9.5, 4.4), f ? M : D); c.strokeStyle = Gd; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(kx, ky); c.lineTo(px, py - 2); c.stroke();
    for (const dx of [-5, 0, 5.5]) brushP(qPts(px, py - 2.4, px + dx * .8, py - 2.6, px + dx, py + 1.4, 5), W_TAPER(2.4, .5), dx ? Gd : '#c99a34'); }
  // 身子
  blob([-16, 6, -18, -8, -8, -22, 4, -22, 14, -22, 20, -10, 17, 2, 14, 12, 4, 16, -4, 15, -10, 14, -15, 11, -16, 6], lgrad(-4, -22, 8, 16, [[0, M], [.55, L], [1, Cr]]));
  c.fillStyle = 'rgba(40,26,18,.6)'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - (j > 2 ? 1 : 0); i++) { const x = 3 + i * 4.4 - j * 1.6 + (j % 2) * 2.2, y = -8 + j * 5 + i * .6; c.beginPath(); c.moveTo(x - 1.8, y); c.lineTo(x + 1.8, y); c.lineTo(x, y + 2.8); c.fill(); }
  featherFan(-2, -10, -2.22 - fl * 1.2, -1.0, 9, 66, 13.5, ST);
  c.fillStyle = lgrad(-10, -16, 6, 0, [[0, D], [1, M]]); c.beginPath(); c.ellipse(-3, -9, 11, 7, -.55, 0, TAU); c.fill(); yunqi(-3, -9, 4.2, 2.4, 1, JR, 1.3, 1.1);
  // 颈、头、角
  const hx = 22 + a * 3, hy = -31;
  brushP(qPts(9, -15, 15, -24, hx - 2, hy + 3, 8), W_TAPER(16, 10.5), lgrad(8, -14, hx, hy, [[0, M], [1, D]]));
  for (let i = 0; i < 6; i++) tuft(hx - 5, hy - 4 + i * 2.6, Math.PI + .5 - i * .16, 10 - i * .6, 3.2, i % 2 ? D : M, .12);
  brushP(qPts(hx - 1, hy - 6, hx + 1, hy - 22, hx + 12, hy - 28, 10), W_TAPER(5.6, .6), lgrad(hx, hy - 6, hx + 12, hy - 28, [[0, '#8a7a62'], [.5, Hn], [.85, Hn], [1, Rd]]));
  for (const u of [.25, .45, .65]) { const y = hy - 6 - u * 20, x = hx - .5 + u * u * 12; brushP(qPts(x - 2.4, y + .6, x, y - .6, x + 2.4, y + .4, 4), W_LEAF(1), 'rgba(90,70,50,.6)'); }
  ovl(hx, hy, 9.6, 8.6, 0, D); ovl(hx + 1, hy - 1.4, 8, 6.4, 0, M);
  c.fillStyle = Gd; c.beginPath(); c.moveTo(hx + 6, hy - 4.4); c.quadraticCurveTo(hx + 17, hy - 5, hx + 20, hy + 3.4 - a); c.quadraticCurveTo(hx + 18.6, hy + 8 - a, hx + 16, hy + 3.6); c.quadraticCurveTo(hx + 11, hy + 1.6, hx + 6.4, hy + 1.8); c.fill();
  c.fillStyle = '#c99a34'; c.beginPath(); c.moveTo(hx + 6.4, hy + 2.2); c.quadraticCurveTo(hx + 11, hy + 2.6 + a * 2.4, hx + 15, hy + 4.4 + a * 4.4); c.quadraticCurveTo(hx + 10, hy + 6.4 + a * 3, hx + 5.4, hy + 4.6); c.fill();
  ovl(hx + 9.6, hy - 2.4, 1.4, .9, 0, '#3a2a14');
  if (a > .2) glow(hx + 3.6, hy - 2, 7, `rgba(255,84,40,${a * .7})`);
  eyeAlmond(hx + 3.6, hy - 2, 3.2, 1.8, .22, s.st ? '#c8b8a8' : '#f0b030', '#140e0c');
  brushP(qPts(hx - 2, hy - 5.6, hx + 3.6, hy - 5.8, hx + 8.4, hy - 3, 6), W_TAPER(2.6, .8), '#120a08');
  c.restore();
  if (s.st) stunStars(24 + a * 8, -66, t);
};

/* ----- 毕方：如鹤，一足，赤文青质而白喙，见则其邑有讹火 ----- */
ART.bifang = (s, t) => {
  const a = s.atk || 0, bob = Math.sin(t * 2.2) * 1.4, Q1 = FX(s, '#66beb4', '#f0b0a0'), Q2 = FX(s, '#22827e', '#c06a58'), Q3 = FX(s, '#104852', '#7a2a20'), Rd = '#d8402a', Or = '#f4a43c', Wt = '#fcf7ec', Gd = '#ecbc4c';
  const ST = [[0, Q3], [.4, Q2], [.66, Q1], [.84, Or], [1, Rd]], fl = Math.sin(t * 2.2) * .12 + a * .5;
  shadow(2, 30, 24, 4.6); glow(0, -16, 56, 'rgba(246,150,60,.15)');
  // 一足
  c.strokeStyle = Rd; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 3; c.beginPath(); c.moveTo(1 + a * 6, 6 + bob - a * 3); c.lineTo(6 + a * 3, 18); c.lineTo(3, 28.4); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(3, 28.4); c.lineTo(10, 29); c.moveTo(3, 28.4); c.lineTo(-3, 29.2); c.moveTo(3, 28.4); c.lineTo(6.5, 30.4); c.stroke();
  c.save(); c.translate(a * 6, bob - a * 3);
  featherFan(-14, 0, 2.3, .75, 6, 42, 9.5, ST, .1);
  featherFan(-4, -14, -1.85 - fl, -.9, 7, 54, 11.5, ST);
  blob([-17, -4, -17, -15, -5, -22, 6, -20, 16, -18, 20, -8, 17, 0, 14, 8, 2, 11, -6, 9, -13, 7, -17, 2, -17, -4], lgrad(0, -22, 4, 11, [[0, Q1], [.5, Q2], [1, Q3]]));
  // 赤文：身上一朵朵小火
  for (const [x, y, an] of [[-9, -7, -2.2], [-2, -2, -2], [6, -8, -1.9], [-3, -14, -2.3], [9, 0, -1.8], [-11, 1, -2.1]]) { tuft(x, y, an, 6.5, 2.8, Rd, .32); tuft(x + .6, y - .4, an, 3.6, 1.4, Or, .32); }
  featherFan(-2, -11, -2.32 - fl * 1.2, -.95, 8, 60, 12.5, ST);
  c.fillStyle = lgrad(-10, -17, 6, -2, [[0, Q3], [1, Q2]]); c.beginPath(); c.ellipse(-3, -10, 10.5, 6.6, -.55, 0, TAU); c.fill(); yunqi(-3, -10, 4, 2.4, 1, 'rgba(244,164,60,.95)', 1.3, 1.1);
  // 长颈
  const hx = 21 + a * 5, hy = -48 - a * 2, np = cPts(12, -14, 25, -22, 7, -36, hx - 2, hy + 2, 14);
  brushP(np, u => 10.6 - u * 4.4, 'rgba(10,40,46,.5)'); brushP(np, W_TAPER(9, 5.2), lgrad(12, -14, hx, hy, [[0, Q2], [1, Q1]]));
  for (const i of [3, 6, 9]) band(np, i, 3.4 - i * .12, 1.6, Rd);
  // 头：丹顶，白喙
  for (let i = 0; i < 3; i++) tuft(hx - 3, hy - 3, -2.5 + i * .3 + Math.sin(t * 5 + i) * .08, 11 - i * 2, 3, i === 1 ? Or : Rd, .2);
  ovl(hx, hy, 6.2, 5.6, 0, Q3); ovl(hx + .4, hy - .4, 5.2, 4.6, 0, Q1); ovl(hx - .4, hy - 3.8, 4.4, 2.4, -.15, Rd);
  c.fillStyle = Wt; c.beginPath(); c.moveTo(hx + 4, hy - 2.6); c.lineTo(hx + 27, hy + 1 - a * 1.6); c.lineTo(hx + 4.6, hy + 1.2); c.fill();
  c.fillStyle = '#ddd2bc'; c.beginPath(); c.moveTo(hx + 4.6, hy + 1); c.lineTo(hx + 23, hy + 2 + a * 3.4); c.lineTo(hx + 4, hy + 3); c.fill();
  eyeRound(hx + 1.6, hy - .8, 2, s.st ? '#d8d0c0' : '#f0b030', '#140e0c');
  if (a > .15) { const qx = hx + 28, qy = hy + 1; glow(qx, qy, 6 + a * 8, 'rgba(255,170,70,.7)'); for (let i = 0; i < 3; i++) tuft(qx, qy, -.3 + (i - 1) * .5 + Math.sin(t * 9 + i) * .15, 6 + a * 8, 3, i === 1 ? '#fff0c0' : Or, .1); }
  c.restore();
  if (s.st) stunStars(22 + a * 8, -64, t);
};

/* ----- 狰：如赤豹，五尾一角，其音如击石 ----- */
ART.zheng = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 2) * 1, R1 = FX(s, '#ee6e3e', '#ffb49a'), R2 = FX(s, '#c43c1e', '#d8644a'), R3 = FX(s, '#7c1c10', '#8a2a1c'), Cr = '#f8e6c0', Sp = 'rgba(70,14,8,.82)', Hn = '#efe2c4', Gd = '#ecbc4c';
  shadow(-2, 30, 40, 6);
  c.save(); c.translate(a * 10, -a * 2);
  // 五尾
  for (const i of [0, 4, 1, 3, 2]) { const u = i / 4, an = -2.78 + u * 1.3 + Math.sin(t * 1.6 + i) * .05, L = 54 + Math.sin(u * Math.PI) * 10, sw = Math.sin(t * 2 + i * 1.2) * 4, dx = Math.cos(an), dy = Math.sin(an), nx = -dy, ny = dx, cu = (u < .5 ? -1 : 1) * (9 - Math.abs(u - .5) * 6), bx = -28, by = -7;
    const p = cPts(bx, by, bx + dx * L * .35 - nx * cu * .6, by + dy * L * .35 - ny * cu * .6, bx + dx * L * .7 + nx * (cu + sw), by + dy * L * .7 + ny * (cu + sw), bx + dx * L, by + dy * L, 18);
    brushP(p, v => W_PLUME(11.5)(v) + 2, 'rgba(70,20,10,.6)'); brushP(p, W_PLUME(11.5), lgrad(bx, by, p[18][0], p[18][1], [[0, R3], [.4, R2], [.78, R1], [1, Cr]]));
    for (let j = 4; j < 15; j += 3) ovl(p[j][0], p[j][1], 2.2, 1.5, j, Sp); brushP(p.slice(14), W_TAPER(2.2, .2), Gd); }
  leg(-20, 2, -31, 14, -28, 28, 8, R3); leg(15, 2, 25, 12, 22 + a * 6, 28 - a * 6, 7.5, R3);
  // 身子
  blob([-32, -6, -34, -19, -14, -24 + br, 0, -22 + br, 12, -24 + br, 25, -22, 26, -8, 26, 2, 16, 8, 6, 8, -4, 9.5, -12, 5, -20, 7, -27, 8, -32, 3, -32, -6], lgrad(0, -24, 0, 9, [[0, R1], [.5, R2], [1, R3]]));
  c.strokeStyle = Sp; c.lineWidth = 1.5; c.lineCap = 'round'; for (const [x, y, r, r0] of [[-24, -13, 2.8, 0], [-16, -17, 2.4, 2], [-17, -7, 2.6, 4], [-8, -14.5, 2.8, 1], [-7, -4, 2.2, 3], [1, -16, 2.4, 5], [2, -6.5, 2.6, 0], [10, -13, 2.2, 2], [-26, -3, 2.2, 4], [9, -2, 2, 1]]) { c.beginPath(); c.arc(x, y, r, r0, r0 + 4.4); c.stroke(); }
  brushP(qPts(-18, 6.6, -4, 9.2, 12, 6.8, 8), W_LEAF(1.6), 'rgba(248,230,192,.7)');
  yunqi(-23, -7, 5.2, 2.4, 1, 'rgba(248,230,192,.92)', 1.4, 1.2); yunqi(15, -10, 4.8, 2.4, 1, 'rgba(248,230,192,.92)', 1.3, 1.2);
  leg(-26, 2, -18, 14, -30 + a * 4, 28.5, 10, R2); claws(-29 + a * 4, 28, .95, Cr);
  const fx2 = 25 + a * 14, fy2 = 28.5 - a * 14; leg(19, 2, 28 + a * 6, 11 - a * 4, fx2, fy2, 9, R2); claws(fx2 + 1, fy2 - .5, 1.05, Cr);
  // 头：一角往前挑
  const hx = 31 + a * 4, hy = -28 + br;
  brushP(qPts(16, -14, 21, -22, hx - 3, hy + 4, 8), W_TAPER(19, 13.5), lgrad(13, -10, hx, hy, [[0, R2], [1, R1]]));
  for (let i = 0; i < 6; i++) tuft(hx - 8 + i * 1.2, hy + 4 + i * 1.8, 2.3 - i * .14, 9, 3.4, i % 2 ? R1 : Cr, .16);
  for (const [ex, ey] of [[hx - 6.5, hy - 9], [hx + .5, hy - 11.5]]) { ovl(ex, ey, 4.4, 5, -.3, R3); ovl(ex + .4, ey + .6, 2.6, 3.2, -.3, Cr); }
  c.fillStyle = lgrad(hx, hy - 13, hx, hy + 10, [[0, R1], [1, R2]]); c.beginPath(); c.moveTo(hx - 9, hy + 3); c.bezierCurveTo(hx - 10, hy - 9, hx + 2, hy - 13, hx + 9, hy - 8); c.bezierCurveTo(hx + 14, hy - 6, hx + 19, hy - 2.6, hx + 21, hy + 1.6); c.bezierCurveTo(hx + 19, hy + 6, hx + 12, hy + 8.5, hx + 4, hy + 9.5); c.bezierCurveTo(hx - 5, hy + 10, hx - 9, hy + 8, hx - 9, hy + 3); c.fill();
  c.fillStyle = Cr; c.beginPath(); c.moveTo(hx + 8, hy + .6); c.bezierCurveTo(hx + 13, hy - 2.6, hx + 19, hy - 1.6, hx + 21, hy + 1.8); c.bezierCurveTo(hx + 18, hy + 5.4, hx + 12, hy + 7.6, hx + 7, hy + 7.4); c.bezierCurveTo(hx + 6, hy + 5, hx + 6.4, hy + 2.4, hx + 8, hy + .6); c.fill();
  brushP(qPts(hx + 2, hy - 10, hx + 7, hy - 30, hx + 23, hy - 31, 12), W_TAPER(6.6, .6), lgrad(hx + 2, hy - 10, hx + 23, hy - 31, [[0, '#8a7a62'], [.45, Hn], [.85, Hn], [1, Gd]]));
  for (const u of [.2, .38, .56]) { const x = hx + 2.6 + u * 9, y = hy - 10 - u * 26; brushP(qPts(x - 2.8, y + 1.2, x, y - .4, x + 2.6, y - .2, 4), W_LEAF(1.1), 'rgba(90,70,50,.6)'); }
  eyeAlmond(hx + 8.6, hy - 3.4, 3.6, 1.9, -.25, s.st ? '#d8d0c0' : '#f8d040', '#140e10', true);
  brushP(qPts(hx + 3, hy - 6.6, hx + 9, hy - 7.6, hx + 14, hy - 4.6, 6), W_TAPER(2.4, .8), '#3a0e08');
  for (const [x, y] of [[hx + 3, hy - 9], [hx - 2, hy - 5], [hx - 4, hy + 1]]) ovl(x, y, 1.3, .9, .4, Sp);
  ovl(hx + 20.6, hy + 1.6, 1.7, 1.4, 0, '#2a1a14');
  maw(hx, hy, a, Cr);
  c.restore();
  if (s.st) stunStars(31 + a * 10, -62, t);
};

/* ----- 精卫：如乌，文首，白喙，赤足，常衔西山之木石以堙于东海 ----- */
ART.jingwei = (s, t) => {
  const a = s.atk || 0, bob = Math.sin(t * 3.4) * 2.2, fl = Math.sin(t * 6.8) * .26 + a * .4, K1 = FX(s, '#6a7cb0', '#f0b0a0'), K2 = FX(s, '#2c3660', '#c06a58'), K3 = FX(s, '#11152c', '#7a2a20'), Wt = '#fcf7ec', Rd = '#d8402a', Gd = '#ecbc4c';
  const ST = [[0, K3], [.5, K2], [.82, K1], [1, '#b4d0e6']];
  shadow(0, 30, 22, 4, .15);
  c.save(); c.translate(a * 8, bob - 10 - a * 3);
  featherFan(-13, 3, 2.7, .6, 5, 32, 8.5, [[0, K3], [.7, K2], [1, K1]], .06);
  featherFan(-3, -8, -1.68 - fl, -.95, 7, 46, 10.5, ST);
  // 赤足，收着
  c.strokeStyle = Rd; c.lineWidth = 2.2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 8); c.lineTo(-3, 13.5); c.lineTo(-8.5, 14); c.moveTo(-3, 13.5); c.lineTo(-7, 16.4); c.moveTo(6, 8); c.lineTo(4, 14); c.lineTo(-1.5, 15); c.moveTo(4, 14); c.lineTo(0, 17); c.stroke();
  blob([-16, 0, -15, -8, -4, -11, 6, -10, 14, -9, 18, -3, 15, 3, 10, 9, -1, 9, -8, 8, -14, 6, -16, 3, -16, 0], lgrad(0, -11, 0, 9, [[0, K1], [.4, K2], [1, K3]]));
  c.strokeStyle = 'rgba(180,208,230,.35)'; c.lineWidth = .8; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(3 + i * 3.8 - j * 2, -1 + j * 4 + i * .5, 2.4, .2, 2.7); c.stroke(); }
  featherFan(-1, -5, -2.28 - fl * 1.2, -1.0, 8, 52, 11.5, ST);
  c.fillStyle = lgrad(-9, -10, 5, 2, [[0, K3], [1, K2]]); c.beginPath(); c.ellipse(-2, -4, 9.5, 6, -.55, 0, TAU); c.fill(); yunqi(-2, -4, 3.6, 2.4, 1, 'rgba(236,188,76,.92)', 1.2, 1.1);
  // 文首：头上几道白纹
  const hx = 21 + a * 2, hy = -10;
  brushP(qPts(12, -5, 16, -8, hx - 2, hy + 2, 6), W_TAPER(11, 8), K2);
  ovl(hx, hy, 7.8, 7.2, 0, K3); ovl(hx + .5, hy - .6, 6.6, 5.8, 0, K2);
  for (let i = 0; i < 3; i++) brushP(qPts(hx - 4.6 + i * 2.8, hy - 6.6, hx - 2.6 + i * 2.8, hy - 3.6, hx - 3.4 + i * 2.8, hy - .2, 4), W_LEAF(1.4), Wt);
  for (let i = 0; i < 3; i++) tuft(hx - 4 + i * 1.6, hy - 6, -2.5 + i * .3, 7 - i, 2.2, i === 1 ? '#b4d0e6' : K3, .25);
  c.fillStyle = Wt; c.beginPath(); c.moveTo(hx + 5.6, hy - 2.8); c.lineTo(hx + 17, hy + .2); c.lineTo(hx + 6, hy + 1); c.fill();
  c.fillStyle = '#ddd2bc'; c.beginPath(); c.moveTo(hx + 6, hy + 1.2); c.lineTo(hx + 15, hy + 1.4 + a * 2); c.lineTo(hx + 5.4, hy + 3.4); c.fill();
  // 衔着一截带叶的枝和一粒石子
  if (a < .6) { brushP(qPts(hx + 9, hy + 3.6, hx + 15, hy - .6, hx + 23, hy - 3.4, 6), W_TAPER(1.8, .9), '#6a4a2a'); brushP(qPts(hx + 20, hy - 2.4, hx + 24, hy - 8, hx + 27, hy - 7.4, 6), W_LEAF(3.4), '#5a9a5a'); brushP(qPts(hx + 17, hy - 1.2, hx + 19, hy - 6, hx + 22, hy - 6.6, 6), W_LEAF(2.6), '#7ab46a');
    ovl(hx + 12.4, hy + 3.6, 3.4, 2.7, .3, '#4a453f'); ovl(hx + 11.8, hy + 3, 2.4, 1.8, .3, '#9a9488'); }
  eyeRound(hx + 2.4, hy - 1.2, 2.3, s.st ? '#d8d0c0' : '#e8552f', Gd);
  c.restore();
  if (s.st) stunStars(22 + a * 8, -34 + bob, t);
};

/* ----- 化蛇：人面而豺身，鸟翼而蛇行，其音如叱呼，见则其邑大水 ----- */
ART.huashe = (s, t) => {
  const a = s.atk || 0, sw = Math.sin(t * 1.8) * 2.5, F1 = FX(s, '#c0a27a', '#f0b0a0'), F2 = FX(s, '#806448', '#c06a58'), F3 = FX(s, '#3e2e24', '#7a2a20'), B1 = '#a4cce0', B2 = '#4a7e9e', B3 = '#1c3a56', Sc = '#3c6c72', Wt = '#f8f3e8';
  const ST = [[0, B3], [.45, B2], [.8, B1], [1, Wt]], fl = Math.sin(t * 2) * .1 + a * .45;
  shadow(-6, 30, 44, 6);
  // 脚下的水
  c.strokeStyle = 'rgba(90,160,196,.55)'; c.lineWidth = 1.3; for (let i = 0; i < 3; i++) { const r = 24 + i * 11 + (t * 5 % 11); c.globalAlpha = Math.max(0, 1 - (r - 24) / 36); c.beginPath(); c.ellipse(-8, 30, r, r * .12, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1;
  c.save(); c.translate(a * 8, 0);
  // 蛇身：从胯往后拖，盘一道，尾尖翘着
  const p = [].concat(cPts(-12, 4, -26, 30, -44, 32, -52, 20, 10), cPts(-52, 20, -60, 6, -40, 0 + sw, -46, -16 + sw, 10).slice(1)), n = p.length - 1, wf = u => 15 * (1 - u * .8) + 1;
  brushP(p, u => wf(u) + 2.6, 'rgba(14,30,36,.55)'); brushP(p, wf, lgrad(-12, 4, -46, -16, [[0, F2], [.3, Sc], [1, '#74aaa8']]));
  for (let i = 3; i < n - 1; i += 2) band(p, i, wf(i / n) / 2 - 1, 1.3, 'rgba(226,240,235,.4)');
  tuft(-46, -16 + sw, -1.8, 7, 2.6, '#74aaa8', .2);
  featherFan(-6, -14, -1.82 - fl, -.9, 7, 52, 11.5, ST);
  leg(12, 4, 17, 16, 13 - a * 4, 28, 6.6, F3);
  // 豺身：前半截
  blob([-20, 4, -22, -10, -8, -19, 4, -19, 14, -20, 22, -13, 22, -2, 22, 6, 14, 10, 6, 10, -4, 11.5, -14, 12, -20, 9, -20, 4], lgrad(0, -20, 0, 12, [[0, F1], [.5, F2], [1, F3]]));
  for (let i = 0; i < 7; i++) tuft(-18 + i * 5, -15 - Math.sin(i / 6 * Math.PI) * 3.4, -2.3 + i * .12, 7, 2.8, F3, .14);
  brushP(qPts(-12, 10.4, 0, 12.4, 12, 9.4, 8), W_LEAF(1.4), 'rgba(236,216,180,.55)');
  featherFan(-4, -11, -2.3 - fl * 1.2, -.95, 8, 58, 12.5, ST);
  c.fillStyle = lgrad(-11, -16, 5, -2, [[0, B3], [1, B2]]); c.beginPath(); c.ellipse(-4, -10, 10.5, 6.6, -.55, 0, TAU); c.fill(); yunqi(-4, -10, 4, 2.4, 1, 'rgba(236,188,76,.92)', 1.3, 1.1);
  const fx2 = 20 + a * 12, fy2 = 28.5 - a * 10; leg(17, 4, 23 + a * 6, 14, fx2, fy2, 7.8, F2); claws(fx2 + 1, fy2 - .5, .9, Wt);
  yunqi(15, -4, 4.2, 2.4, 1, JR, 1.2, 1.1);
  // 颈、披发、人面
  const hx = 28 + a * 3, hy = -31 + sw * .4;
  brushP(qPts(15, -12, 19, -21, hx - 4, hy + 6, 8), W_TAPER(16, 10), lgrad(13, -8, hx, hy, [[0, F2], [1, F1]]));
  for (let i = 0; i < 8; i++) tuft(hx - 5, hy - 9 + i * 2.6, Math.PI + .5 - i * .16 + Math.sin(t * 2 + i) * .07, 22 - i * 1.5, 4.2, i % 2 ? '#1a1a24' : '#2c364c', .14);
  for (const dx of [-5, 1]) { c.fillStyle = F3; c.beginPath(); c.moveTo(hx + dx - 2.6, hy - 9); c.quadraticCurveTo(hx + dx - 2, hy - 18, hx + dx + 1.4, hy - 21); c.quadraticCurveTo(hx + dx + 3.6, hy - 15, hx + dx + 3, hy - 9.6); c.fill(); }
  c.fillStyle = lgrad(hx - 8, hy - 10, hx + 10, hy + 12, [[0, '#f8ecd4'], [1, '#d8bc94']]); c.beginPath(); c.moveTo(hx - 8, hy - 6); c.bezierCurveTo(hx - 6, hy - 14, hx + 8, hy - 14, hx + 11, hy - 4); c.bezierCurveTo(hx + 13, hy + 2, hx + 10, hy + 9, hx + 5, hy + 12); c.bezierCurveTo(hx - 1, hy + 14, hx - 8, hy + 8, hx - 8, hy - 6); c.fill();
  brushP(qPts(hx - 8, hy - 6, hx - 7, hy + 6, hx + 2, hy + 13, 8), W_LEAF(1.4), 'rgba(100,70,50,.55)');
  brushP(qPts(hx - 7, hy - 9, hx + 1, hy - 14.6, hx + 10, hy - 8, 8), W_LEAF(3), '#1a1a24');
  for (const ex of [hx + 1, hx + 7.5]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, hy - 2, 2.6, s.st ? .4 : 1.2 + a * .6, 0, 0, TAU); c.fill(); if (!s.st) ovl(ex + .4, hy - 2, 1.1, 1.2 + a * .4, 0, '#2a6a8a'); }
  brushP(qPts(hx - 2, hy - 4.4, hx + 1, hy - 5.6, hx + 3.6, hy - 4.2, 5), W_LEAF(1.2), '#1a1a24'); brushP(qPts(hx + 5, hy - 4.4, hx + 7.6, hy - 5.6, hx + 10.4, hy - 3.8, 5), W_LEAF(1.2), '#1a1a24');
  ovl(hx + 4.4, hy - 8, 1.2, 1.6, 0, '#3a8ab0');
  brushP(qPts(hx + 4.6, hy - 1, hx + 6, hy + 2.6, hx + 4.4, hy + 3.4, 5), W_TAPER(.9, .5), 'rgba(120,70,50,.7)');
  brushP(qPts(hx + 2, hy + 6.6, hx + 5, hy + 7.6 + a * 2.2, hx + 8, hy + 6.4, 5), W_LEAF(1.3 + a * 2.2), '#a82a1c');
  c.restore();
  if (s.st) stunStars(28 + a * 8, -58, t);
};

/* ----- 凤皇：如鸡，五采而文，自歌自舞，见则天下安宁 ----- */
ART.fenghuang = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 2) * 1.2, R1 = FX(s, '#f4903c', '#ffc8a8'), R2 = FX(s, '#d8402a', '#e8785a'), R3 = FX(s, '#8a1c10', '#a03a28'), Y = '#f8d468', Gd = '#ecbc4c', Q = '#2f9a92', Bl = '#1f6480';
  const ST = [[0, R3], [.35, R2], [.62, Y], [.84, Q], [1, Bl]], fl = Math.sin(t * 2) * .1 + a * .5, TC = ['#d8402a', '#f4903c', '#f8d468', '#2f9a92', '#1f6480'];
  shadow(-8, 30, 42, 6); glow(-4, -20, 74, 'rgba(250,190,90,.2)');
  c.save(); c.translate(a * 6, -a * 4);
  // 五条长尾，五采，各带一只翎眼
  for (const i of [0, 4, 1, 3, 2]) { const u = i / 4, sw = Math.sin(t * 1.6 + i * 1.1) * 4, p = cPts(-15, -2, -38, -30 + u * 16, -66 + sw, -40 + u * 50, -80 + sw * 1.5 + u * 12, -14 + u * 44, 22);
    brushP(p, v => W_PLUME(9.5)(v) + 1.8, 'rgba(90,24,12,.55)'); brushP(p, W_PLUME(9.5), lgrad(-15, -2, p[22][0], p[22][1], [[0, R3], [.3, R2], [.72, TC[i]], [1, Y]]));
    brushP(p.slice(2, 19), W_LEAF(1), 'rgba(255,240,200,.5)');
    const [ex, ey] = p[19]; ovl(ex, ey, 5.4, 3.8, i, Y); ovl(ex, ey, 3.5, 2.4, i, TC[(i + 3) % 5]); ovl(ex, ey, 1.4, 1.1, i, '#1c1410'); }
  featherFan(-4, -18, -1.68 - fl, -.9, 8, 58, 12.5, ST);
  birdLeg(-2, 12, -5, 21, -3, 28.5 + a * 4, Gd, 2.6); birdLeg(8, 12, 9, 21, 11, 28.5 + a * 4, Gd, 2.6);
  // 身子
  blob([-18, 0, -18, -12, -6, -20 + br, 6, -18 + br, 18, -16, 24, -4, 20, 6, 16, 14, 4, 16, -5, 14, -13, 11, -18, 6, -18, 0], lgrad(0, -20, 6, 16, [[0, R1], [.5, R2], [1, R3]]));
  c.strokeStyle = 'rgba(248,212,104,.7)'; c.lineWidth = 1; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(6 + i * 4.6 - j * 2.2, -6 + j * 4.8 + i * .8, 2.8, .2, 2.7); c.stroke(); }
  featherFan(-2, -13, -2.2 - fl * 1.2, -1.0, 9, 66, 14, ST);
  c.fillStyle = lgrad(-11, -19, 6, -4, [[0, R3], [1, R2]]); c.beginPath(); c.ellipse(-3, -12, 11.5, 7.2, -.55, 0, TAU); c.fill(); yunqi(-3, -12, 4.6, 2.4, 1, 'rgba(248,212,104,.95)', 1.4, 1.1);
  // 长颈，昂首
  const hx = 25 + a * 4, hy = -45 + br - a * 2, np = cPts(13, -12, 27, -20, 11, -34, hx - 2, hy + 3, 14);
  brushP(np, u => 12.6 - u * 4.5, 'rgba(90,24,12,.5)'); brushP(np, W_TAPER(11, 6.5), lgrad(13, -12, hx, hy, [[0, R2], [.6, R1], [1, Y]]));
  for (let i = 2; i < 12; i += 2) { const [x, y] = np[i]; tuft(x - 2, y, Math.PI + .9 - i * .04, 6.5, 2.4, i % 4 ? Y : Q, .2); }
  // 头：三根长冠翎
  for (let i = 0; i < 3; i++) { const an = -2.2 + i * .42 + Math.sin(t * 2.4 + i) * .06, L = 17 - i * 1.5, ex = hx - 2 + Math.cos(an) * L, ey = hy - 4 + Math.sin(an) * L; brushP(qPts(hx - 2, hy - 4, (hx - 2 + ex) / 2 - 3, (hy - 4 + ey) / 2, ex, ey, 8), W_TAPER(2.4, .8), Gd); ovl(ex, ey, 2.6, 2.6, 0, TC[i + 2]); ovl(ex, ey, 1.1, 1.1, 0, Y); }
  ovl(hx, hy, 7.2, 6.4, 0, R3); ovl(hx + .4, hy - .6, 6.2, 5.2, 0, R1);
  brushP(qPts(hx + 3, hy + 4, hx + 4.6, hy + 9, hx + 3, hy + 11.6, 5), W_LEAF(3.2), R2);
  c.fillStyle = Gd; c.beginPath(); c.moveTo(hx + 5, hy - 3); c.quadraticCurveTo(hx + 13, hy - 3.4, hx + 15, hy + 2 - a); c.quadraticCurveTo(hx + 12, hy + 1.4, hx + 5.6, hy + 1); c.fill();
  c.fillStyle = '#c99a34'; c.beginPath(); c.moveTo(hx + 5.6, hy + 1.2); c.quadraticCurveTo(hx + 9, hy + 1.6 + a * 2, hx + 12, hy + 2.4 + a * 3); c.quadraticCurveTo(hx + 8, hy + 4 + a * 2, hx + 5, hy + 3.4); c.fill();
  eyeAlmond(hx + 2.2, hy - 1.4, 2.8, 1.6, -.2, s.st ? '#d8d0c0' : '#2a1a14', '#0e0a08');
  brushP(qPts(hx - 1, hy - .6, hx - 5, hy - 3, hx - 8, hy - 2, 6), W_TAPER(1.5, .2), Bl);
  c.restore();
  if (s.st) stunStars(26 + a * 6, -70, t);
};

/* ----- 陆吾：虎身而九尾，人面而虎爪，司天之九部及帝之囿时 ----- */
ART.luwu = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 1.8) * 1, T1 = FX(s, '#f6ca72', '#ffc8a8'), T2 = FX(s, '#dc962e', '#e0785a'), T3 = FX(s, '#8c5416', '#8a2a1c'), Wt = '#fcf5e4', St = '#241810', Gd = '#ecbc4c';
  shadow(-2, 30, 46, 6.5);
  c.save(); c.translate(a * 9, 0);
  // 九尾：虎尾，一道一道的纹，尖上白
  for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) { const u = i / 8, an = -2.92 + u * 1.55 + Math.sin(t * 1.4 + i * .9) * .04, L = 52 + Math.sin(u * Math.PI) * 12, sw = Math.sin(t * 1.7 + i * 1.3) * 4, dx = Math.cos(an), dy = Math.sin(an), nx = -dy, ny = dx, cu = (u < .5 ? -1 : 1) * (11 - Math.abs(u - .5) * 6), bx = -31, by = -9;
    const p = cPts(bx, by, bx + dx * L * .34 - nx * cu * .7, by + dy * L * .34 - ny * cu * .7, bx + dx * L * .72 + nx * (cu + sw), by + dy * L * .72 + ny * (cu + sw), bx + dx * L, by + dy * L, 20), wf = v => 4 + 5 * Math.pow(Math.sin(Math.PI * Math.min(1, v * .86 + .1)), .5);
    brushP(p, v => wf(v) + 2, 'rgba(60,34,10,.6)'); brushP(p, wf, lgrad(bx, by, p[20][0], p[20][1], [[0, T3], [.3, T2], [.84, T1], [1, Wt]]));
    for (let j = 4; j < 18; j += 3) band(p, j, wf(j / 20) / 2, 2.4, St); }
  leg(-22, 4, -29, 16, -25, 28, 9.5, T3); leg(16, 4, 14 - a * 4, 16, 16 - a * 6, 28, 9, T3);
  // 身子
  blob([-37, -6, -39, -22, -18, -29 + br, 0, -27 + br, 14, -30 + br, 29, -25, 30, -8, 30, 4, 20, 12, 8, 12, -4, 13.5, -14, 10, -24, 12, -33, 12, -37, 5, -37, -6], lgrad(0, -30, 0, 13, [[0, T1], [.5, T2], [1, T3]]));
  brushP(qPts(-22, 10.4, -4, 13.4, 16, 10.6, 8), W_LEAF(2.6), 'rgba(252,245,228,.75)');
  for (const [x, l, k] of [[-30, 18, -.35], [-23, 23, -.25], [-15, 25, -.12], [-7, 23, 0], [1, 22, .1], [9, 21, .2], [17, 16, .3]]) brushP(qPts(x, -27 + br + Math.abs(x) * .06, x + k * 9 - 2.5, -27 + l * .5, x + k * 11, -27 + l, 8), W_LEAF(3.4), St);
  yunqi(-26, -5, 5.6, 2.4, 1, JR, 1.5, 1.2); yunqi(19, -8, 5.2, 2.4, 1, JR, 1.4, 1.2);
  // 近侧腿：虎爪
  leg(-29, 4, -21, 17, -30 + a * 3, 28.5, 12.5, T2); claws(-29 + a * 3, 28, 1.15, Wt);
  const fx2 = 25 + a * 13, fy2 = 28.5 - a * 11; leg(23, 4, 28 + a * 6, 16 - a * 3, fx2, fy2, 12, T2); claws(fx2 + 1, fy2 - .5, 1.2, Wt);
  for (const [x, y] of [[-24, 14], [-26 + a * 1.5, 20], [26 + a * 5, 13 - a * 3], [26 + a * 9, 19 - a * 7]]) brushP(qPts(x - 4, y - 1, x, y + 1.2, x + 4, y - 1, 4), W_LEAF(2), St);
  // 颈、一圈鬃、人面
  const hx = 36 + a * 4, hy = -32 + br;
  brushP(qPts(20, -18, 26, -25, hx - 4, hy + 4, 8), W_TAPER(23, 17), lgrad(18, -12, hx, hy, [[0, T2], [1, T1]]));
  for (let i = 0; i < 15; i++) { const an = -3.5 + i * .34, bx = hx + 1 + Math.cos(an) * 9, by = hy + Math.sin(an) * 10; tuft(bx, by, an + Math.sin(t * 2 + i) * .05, 10 + (i % 2) * 3, 4.4, i % 3 === 0 ? Wt : i % 3 === 1 ? T2 : T3, .12); }
  for (const dx of [-6, 4]) { ovl(hx + dx, hy - 12, 4, 4.4, 0, T3); ovl(hx + dx + .3, hy - 11.6, 2.3, 2.6, 0, '#e8b89a'); }
  c.fillStyle = lgrad(hx - 8, hy - 10, hx + 10, hy + 12, [[0, '#fbeed2'], [1, '#e0c298']]); c.beginPath(); c.moveTo(hx - 8, hy - 5); c.bezierCurveTo(hx - 7, hy - 14, hx + 9, hy - 14, hx + 11.5, hy - 4); c.bezierCurveTo(hx + 13.5, hy + 3, hx + 10, hy + 10, hx + 5, hy + 12.5); c.bezierCurveTo(hx - 1, hy + 14.5, hx - 8, hy + 8, hx - 8, hy - 5); c.fill();
  // 额上一个「王」
  c.strokeStyle = St; c.lineWidth = 1.2; c.lineCap = 'round'; c.beginPath(); for (const dy of [-11, -9, -7]) { c.moveTo(hx + 1.4, hy + dy); c.lineTo(hx + 6.6, hy + dy); } c.moveTo(hx + 4, hy - 11); c.lineTo(hx + 4, hy - 7); c.stroke();
  for (const ex of [hx + .6, hx + 7.6]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, hy - 2, 2.7, s.st ? .4 : 1.3 + a * .7, 0, 0, TAU); c.fill(); if (!s.st) ovl(ex + .4, hy - 2, 1.2, 1.3 + a * .5, 0, '#b8761a'); }
  brushP(qPts(hx - 3, hy - 4.2, hx + .6, hy - 6.4, hx + 3.8, hy - 4.4, 5), W_LEAF(1.9), St); brushP(qPts(hx + 4.8, hy - 4.6, hx + 8, hy - 6.4, hx + 11.4, hy - 3.6, 5), W_LEAF(1.9), St);
  brushP(qPts(hx + 4.4, hy - 1, hx + 6.2, hy + 3, hx + 4, hy + 3.8, 5), W_TAPER(1, .5), 'rgba(120,70,40,.75)');
  brushP(qPts(hx + 1.4, hy + 7, hx + 4.6, hy + 8 + a * 2, hx + 8, hy + 6.8, 5), W_LEAF(1.2 + a * 2), '#8a2a1c');
  for (const [x, an, L] of [[hx + 1, 1.9, 9], [hx + 4.4, 1.6, 12], [hx + 7.6, 1.3, 9]]) tuft(x, hy + 10.5, an, L, 2.4, St, .12);
  for (const [x, y, an] of [[hx - 5, hy + 1, 2.9], [hx - 4.6, hy + 4, 2.7]]) tuft(x, y, an, 5, 1.6, St, .1);
  c.restore();
  if (s.st) stunStars(36 + a * 9, -60, t);
};
Object.assign(ART_SCALE, { xuangui: .92, gudiao: .9, bifang: .92, zheng: .88, jingwei: .9, huashe: .9, fenghuang: .9, luwu: .9 });
// 卡面取景：中心点和缩放（尾巴大的往头身这边偏一点）
Object.assign(ART_FRAME, {
  xingxing: [-4, -11, 1.14], lushu: [-1, -19, 1.06], guanguan: [-1, -8, 1.24], lili: [8, -8, 1.08], jufu: [-9, -13, 1.2], manman: [-8, -17, 1.14], tiangou: [-3, -11, 1.06],
  xuangui: [2, -2, 1.0], gudiao: [-4, -25, 1.04], bifang: [-1, -18, 1.14], zheng: [-6, -17, .98], jingwei: [1, -29, 1.22], huashe: [-9, -16, 1.12], fenghuang: [-12, -21, 1.0], luwu: [-7, -18, .94],
});
// 觉醒的点睛之笔：头和角挪了地方，跟着挪
Object.assign(ART_AW, {
  xingxing(t) { bolt(36, -14, 48, 14, t, 'rgba(200,180,255,.9)', 1); bolt(18, -12, 8, 18, t, 'rgba(200,180,255,.8)', 2); glow(22, -43, 10, 'rgba(255,250,220,.7)'); },
  jufu(t) { glow(-26, -49, 15, 'rgba(180,150,255,.7)'); bolt(-26, -49, -38, -64, t, 'rgba(220,210,255,.95)', 3); bolt(-26, -49, -14, -66, t, 'rgba(220,210,255,.9)', 4); },
  tiangou(t) { for (let i = 0; i < 5; i++) flame(-30 + i * 14, 30, 10 + (i % 2) * 4, t, i); c.save(); c.translate(52, -50); c.fillStyle = 'rgba(232,190,80,.95)'; c.beginPath(); c.arc(0, 0, 6, .5, 4.2); c.arc(2.2, -1.5, 4.5, 4.2, .5, true); c.fill(); c.restore(); },
  gudiao(t) { glow(35, -62, 12, 'rgba(170,110,240,.8)'); for (let i = 0; i < 6; i++) { const ph = (t * .3 + i * .17) % 1; c.fillStyle = `rgba(110,170,70,${.35 * (1 - ph)})`; c.beginPath(); c.arc(-10 + i * 6, 12 - ph * 30, 5 + ph * 6, 0, TAU); c.fill(); } },
  zheng(t) { glow(54, -59, 10, 'rgba(255,240,200,.95)'); spark(54, -59, 8, 'rgba(255,250,230,.95)'); for (let i = 0; i < 5; i++) { const an = -2.78 + i * .325, L = 56 + Math.sin(i / 4 * Math.PI) * 10; flame(-28 + Math.cos(an) * L, -3 + Math.sin(an) * L, 11, t, i); } },
  fenghuang(t) { c.strokeStyle = 'rgba(232,190,80,.95)'; c.lineWidth = 2.2; c.beginPath(); c.arc(26, -46, 17, 0, TAU); c.stroke(); c.lineWidth = .8; c.beginPath(); c.arc(26, -46, 21, 0, TAU); c.stroke(); for (let i = 0; i < 6; i++) spark(26 + Math.cos(i + t) * 23, -46 + Math.sin(i + t) * 23, 2.6, 'rgba(255,230,150,.9)'); },
  luwu(t) { c.strokeStyle = 'rgba(232,190,80,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(38, -32, 21, 0, TAU); c.stroke(); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * .3; spark(38 + Math.cos(an) * 25, -32 + Math.sin(an) * 25, 2.2, 'rgba(255,230,150,.85)'); } for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(250,245,235,.55)'; c.beginPath(); c.ellipse(-46 + i * 13, -56 + Math.sin(t + i) * 3, 9, 4, 0, 0, TAU); c.fill(); } },
});
