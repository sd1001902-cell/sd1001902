/* ================= 立绘（四）：后加的异兽 ================= */

/* ----- 应龙：龙有翼者。杀蚩尤与夸父，旱而为应龙之状，乃得大雨 ----- */
ART.yinglong = (s, t) => {
  const a = s.atk || 0, sw = Math.sin(t * 1.6) * 2.5, Q1 = FX(s, '#66c6ce', '#f4b0a0'), Q2 = FX(s, '#1f7c8c', '#c0604e'), Q3 = FX(s, '#0d3c50', '#7a2a20'), Gd = '#f2d27a', Wt = '#f4fbff', GJ = 'rgba(242,210,122,.92)';
  const ST = [[0, Q3], [.4, Q2], [.74, '#bfe6ea'], [1, Wt]], fl = Math.sin(t * 2.2) * .12 + a * .4;
  shadow(-6, 30, 46, 6);
  yunqi(-34, 27, 7, -1.2, 1, 'rgba(120,190,214,.6)', 1.6, 2); yunqi(20, 28, 6, -1.6, -1, 'rgba(120,190,214,.55)', 1.5, 1.8);
  c.save(); c.translate(a * 7, -a * 4);
  featherFan(2, -12, -1.66 - fl, -.9, 8, 60, 12.5, ST);
  // 身子：尾在左上卷着，落下来走过胯和肩，颈再立起来
  const hx = 24 + a * 5, hy = -41 + sw * .5 - a * 2;
  const p = [].concat(cPts(-50, -36 + sw, -68, -22, -62, 4, -27, 2, 12), cPts(-27, 2, -14, -6, 0, -8, 11, -6, 8).slice(1), cPts(11, -6, 27, -4, 19, -24, hx - 4, hy + 4, 10).slice(1)), n = p.length - 1;
  const wf = u => u < .38 ? 2.5 + u / .38 * 13 : u < .68 ? 15.5 + Math.sin((u - .38) / .3 * Math.PI) * 2 : 15.5 - (u - .68) / .32 * 6;
  leg(-21, 6, -29, 17, -24, 28, 6.5, Q3); leg(8, 0, 14, 12, 10 - a * 4, 28, 6, Q3);
  brushP(p, u => wf(u) + 3, Q3); brushP(p, wf, lgrad(-60, -30, 24, -40, [[0, Q2], [.35, Q1], [.7, Q2], [1, Q1]]));
  for (let i = 2; i < n - 1; i++) { const [x, y] = p[i], [x2, y2] = p[i + 1], dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy) || 1, w = wf(i / n) / 2; let nx = -dy / L, ny = dx / L; if (ny > 0) { nx = -nx; ny = -ny; }
    brushP(qPts(x - nx * w * .92, y - ny * w * .92, x - nx * w * .35 + dx * .5, y - ny * w * .35 + dy * .5, x - nx * w * .92 + dx, y - ny * w * .92 + dy, 4), W_LEAF(2.2), 'rgba(242,210,122,.88)');
    if (i % 2) band(p, i, w * .7, 1.1, 'rgba(244,251,255,.3)');
    if (i % 2 === 0 || i > n - 8) tuft(x + nx * w * .8, y + ny * w * .8, Math.atan2(ny, nx) - .55 + Math.sin(t * 4 + i) * .12, 7 + (i % 3) * 2.5, 3, i % 4 ? '#bfe6ea' : Wt, .2); }
  for (let i = 0; i < 4; i++) tuft(-50, -36 + sw, -1.2 - i * .5, 10, 3, i % 2 ? Wt : '#bfe6ea', .2);
  // 近侧腿：龙爪
  leg(-26, 6, -18, 18, -28, 28.5, 8.6, Q2); claws(-27, 28, 1, Wt);
  const fx2 = 18 + a * 13, fy2 = 28.5 - a * 15; leg(12, 0, 21 + a * 6, 10 - a * 4, fx2, fy2, 8, Q2); claws(fx2 + 1, fy2 - .5, 1.1, Wt);
  yunqi(-24, 3, 4.8, 2.4, 1, GJ, 1.3, 1.2); yunqi(12, -3, 4.4, 2.4, 1, GJ, 1.2, 1.2);
  // 近侧翼
  featherFan(4, -12, -2.12 - fl * 1.2, -1.0, 9, 68, 14, ST);
  c.fillStyle = lgrad(-6, -18, 10, -4, [[0, Q3], [1, Q2]]); c.beginPath(); c.ellipse(3, -11, 11, 7, -.55, 0, TAU); c.fill(); yunqi(3, -11, 4.2, 2.4, 1, GJ, 1.3, 1.1);
  // 头：鬣、鹿角、长吻、须
  for (let i = 0; i < 7; i++) tuft(hx - 6, hy - 6 + i * 2.4, Math.PI + .5 - i * .16 + Math.sin(t * 2 + i) * .07, 18 - i * 1.4, 4, i % 2 ? Wt : '#bfe6ea', .12);
  brushP(qPts(hx - 1, hy - 8, hx - 8, hy - 22, hx - 21, hy - 26, 10), W_TAPER(3.8, .6), Gd); brushP(qPts(hx - 7, hy - 19, hx - 8, hy - 27, hx - 3, hy - 32, 6), W_TAPER(2.4, .5), Gd); brushP(qPts(hx - 13, hy - 24.5, hx - 16, hy - 30, hx - 13, hy - 34, 6), W_TAPER(1.8, .4), Gd);
  brushP(qPts(hx + 5, hy - 9, hx + 1, hy - 19, hx - 8, hy - 22, 8), W_TAPER(2.8, .5), '#d9b45a');
  // 下颌：出招时张开
  c.fillStyle = '#7a1c14'; c.beginPath(); c.moveTo(hx + 2, hy + 4); c.lineTo(hx + 25, hy + 2.6); c.lineTo(hx + 21, hy + 6 + a * 7); c.closePath(); c.fill();
  c.fillStyle = Q2; c.beginPath(); c.moveTo(hx + 1, hy + 5.6); c.quadraticCurveTo(hx + 12, hy + 6.4 + a * 5, hx + 23, hy + 5 + a * 7.4); c.quadraticCurveTo(hx + 12, hy + 10.6 + a * 6, hx - 2, hy + 9.4); c.fill();
  c.fillStyle = lgrad(hx, hy - 12, hx + 10, hy + 6, [[0, Q1], [1, Q2]]); c.beginPath(); c.moveTo(hx - 8, hy - 2); c.bezierCurveTo(hx - 8, hy - 12, hx + 4, hy - 13, hx + 10, hy - 8); c.bezierCurveTo(hx + 16, hy - 7, hx + 24, hy - 6.5, hx + 28, hy - 3.4); c.bezierCurveTo(hx + 30.5, hy - 1, hx + 29.6, hy + 3, hx + 26, hy + 3); c.bezierCurveTo(hx + 18, hy + 3, hx + 10, hy + 4, hx + 4, hy + 5); c.bezierCurveTo(hx - 2, hy + 6.4, hx - 8, hy + 5, hx - 8, hy - 2); c.fill();
  c.fillStyle = Wt; for (const [x, d] of [[hx + 22, 1], [hx + 17, 1], [hx + 12, 1]]) { c.beginPath(); c.moveTo(x - 1.2, hy + 3); c.lineTo(x + 1.2, hy + 3); c.lineTo(x, hy + 3 + 3.2 * d); c.fill(); }
  ovl(hx + 27.4, hy - 2, 2.6, 2.2, 0, Q1); ovl(hx + 28.4, hy - 2.2, .9, .7, 0, '#0c2a36');
  eyeAlmond(hx + 7, hy - 4.4, 3.6, 1.9, -.15, s.st ? '#d8d0c0' : '#f8d040', '#140e0c', true);
  brushP(qPts(hx + 1, hy - 7.4, hx + 7, hy - 9, hx + 13, hy - 6, 6), W_TAPER(2.6, .8), Q3);
  for (const [dy, L, w] of [[0, 1, 1.6], [3, .7, 1.2]]) brushP(cPts(hx + 25, hy + 1 + dy, hx + 35, hy - 8 + dy, hx + 43, hy + dy, hx + 39 + Math.sin(t * 2 + dy) * 2, hy + 13 * L + dy, 12), W_TAPER(w, .3), Gd);
  for (let i = 0; i < 4; i++) tuft(hx + 4 - i * 2.2, hy + 9 + a * 4 - i * .4, 1.7 + i * .12, 8 + i, 2.4, i % 2 ? Wt : '#bfe6ea', .1);
  if (a > .2) { glow(hx + 27, hy + 4, 8 + a * 8, 'rgba(160,220,240,.7)'); for (let i = 0; i < 3; i++) tuft(hx + 26, hy + 4 + a * 3, .1 + (i - 1) * .4, 8 + a * 10, 3, i === 1 ? Wt : '#8fd0e0', .1); }
  c.restore();
  if (s.st) stunStars(hx + a * 7, hy - 38, t);
};

/* ----- 夔：状如牛，苍身而无角，一足，出入水则必风雨，其光如日月，其声如雷 ----- */
ART.kui = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 2) * .9, hop = Math.abs(Math.sin(t * 2.2)) * 2.4, D = FX(s, '#131f2c', '#6a2018'), M = FX(s, '#2d495e', '#a04030'), L = FX(s, '#6e93aa', '#c87868'), Gl = 'rgba(250,228,150,.95)', Wt = '#f4fbff', Bl = 'rgba(190,220,255,.8)';
  shadow(-2, 30, 36 - hop * 2, 6); glow(0, -10, 62, 'rgba(180,205,255,.2)');
  c.save(); c.translate(a * 9, -hop - a * 3); c.rotate(-.04 - a * .07);
  // 尾
  const tw = Math.sin(t * 2.4) * 4; brushP(cPts(-33, -10, -47, -16, -54 + tw, -30, -45 + tw, -43, 14), W_TAPER(4.8, 1.8), D);
  for (let i = 0; i < 6; i++) tuft(-45 + tw, -43, -2.5 + i * .4, 12, 2.4, i % 2 ? Wt : M, .1);
  // 一足：正在身子底下，粗粗一根
  const fy = 30.4 + hop + a * 3;
  brushP(qPts(-2, 6, -8, 19, -2, fy - 3, 10), W_TAPER(18, 11), lgrad(0, 6, 0, fy, [[0, M], [1, D]]));
  c.fillStyle = '#0a121a'; c.beginPath(); c.moveTo(-9, fy - 5.4); c.lineTo(5.4, fy - 5.4); c.lineTo(7.6, fy); c.lineTo(-11, fy); c.closePath(); c.fill();
  c.fillStyle = Gl; c.fillRect(-8.4, fy - 7.6, 13.4, 2);
  // 身子：肩上隆起一块
  blob([-36, -6, -38, -22, -20, -28 + br, -4, -28 + br, 10, -35 + br, 28, -29, 31, -10, 32, 2, 24, 12, 12, 13, 0, 15.5, -12, 13, -22, 14, -31, 13, -36, 6, -36, -6], lgrad(0, -35, 0, 15, [[0, L], [.45, M], [1, D]]));
  brushP(qPts(4, -24, -2, -8, 5, 10, 10), W_LEAF(1.6), 'rgba(6,12,20,.55)'); brushP(qPts(-18, -22, -24, -7, -17, 10, 10), W_LEAF(1.6), 'rgba(6,12,20,.55)');
  // 其光如日月：肩上一轮日，胯上一弯月，中间几点星，身上走着电
  c.strokeStyle = Gl; c.lineWidth = 1.5; c.beginPath(); c.arc(16, -11, 7.4, 0, TAU); c.stroke(); yunqi(16, -11, 3.6, -1.2, 1, Gl, 1.4, 1);
  for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + t * .5; c.beginPath(); c.moveTo(16 + Math.cos(an) * 9.4, -11 + Math.sin(an) * 9.4); c.lineTo(16 + Math.cos(an) * 12.4, -11 + Math.sin(an) * 12.4); c.stroke(); }
  c.fillStyle = Gl; c.beginPath(); c.arc(-25, -6, 7.4, .9, TAU - .9); c.arc(-21.6, -6, 5.6, TAU - 1.2, 1.2, true); c.closePath(); c.fill();
  for (const [x, y, r] of [[-9, -17, 1.3], [-3, -8, 1], [-11, 0, 1.2], [4, 4, .9]]) { glow(x, y, 4, 'rgba(250,228,150,.7)'); ovl(x, y, r, r, 0, '#fff8dc'); }
  c.strokeStyle = Bl; c.lineWidth = 1; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-30, 6); c.lineTo(-22, 9); c.lineTo(-18, 5); c.lineTo(-8, 10); c.lineTo(-3, 6); c.lineTo(8, 9); c.lineTo(12, 4); c.lineTo(24, 7); c.stroke();
  // 背上一道鬃
  for (let i = 0; i < 12; i++) { const u = i / 11, x = 22 - u * 50, y = -30 + br - (u < .3 ? (.3 - u) * 14 : 0) + u * 4; tuft(x, y + 2, -1.2 - u * .8 + Math.sin(t * 3 + i) * .05, 8 + (i % 2) * 3, 3.4, i % 3 ? D : '#3c5e76', .1); }
  // 头：没有角，压低了吼
  const hx = 36 + a * 4, hy = -11 + br * .5 + a * 3;
  brushP(qPts(21, -18, 30, -21, hx - 2, hy - 2, 8), W_TAPER(27, 19), lgrad(20, -32, 38, 2, [[0, L], [1, D]]));
  c.fillStyle = M; c.beginPath(); c.moveTo(hx - 7, hy - 9); c.quadraticCurveTo(hx - 21, hy - 19, hx - 19, hy - 8); c.quadraticCurveTo(hx - 13, hy - 4, hx - 7, hy - 5.6); c.fill();
  c.fillStyle = 'rgba(160,190,210,.6)'; c.beginPath(); c.moveTo(hx - 9, hy - 9); c.quadraticCurveTo(hx - 18, hy - 15.4, hx - 17, hy - 8.6); c.quadraticCurveTo(hx - 13, hy - 6, hx - 9, hy - 7); c.fill();
  c.fillStyle = '#5a0f0a'; c.beginPath(); c.moveTo(hx + 21, hy + 10); c.lineTo(hx + 8, hy + 12); c.lineTo(hx + 17, hy + 17.6 + a * 5); c.closePath(); c.fill();
  c.fillStyle = lgrad(hx, hy - 15, hx + 6, hy + 18, [[0, L], [.5, M], [1, D]]); c.beginPath(); c.moveTo(hx - 10, hy - 8); c.bezierCurveTo(hx - 6, hy - 16.5, hx + 8, hy - 15.5, hx + 12, hy - 8); c.bezierCurveTo(hx + 17, hy - 2, hx + 23, hy + 5, hx + 22.4, hy + 9.4); c.bezierCurveTo(hx + 21, hy + 12.4, hx + 13, hy + 12, hx + 8, hy + 12.4); c.bezierCurveTo(hx + 2, hy + 12, hx - 6, hy + 8, hx - 10, hy + 2); c.closePath(); c.fill();
  c.fillStyle = M; c.beginPath(); c.moveTo(hx + 7, hy + 13); c.quadraticCurveTo(hx + 12, hy + 14 + a * 6, hx + 18, hy + 15 + a * 6); c.quadraticCurveTo(hx + 12, hy + 20 + a * 6, hx + 3, hy + 14.6); c.fill();
  ovl(hx + 17.6, hy + 6.4, 5.6, 4.6, .3, 'rgba(150,180,200,.55)'); ovl(hx + 20, hy + 5.6, 1.5, 1, .4, '#0a121a');
  ovl(hx + 2.6, hy - 10.4, 2.6, 2.6, 0, Gl); c.strokeStyle = Gl; c.lineWidth = .9; c.beginPath(); c.arc(hx + 2.6, hy - 10.4, 4.2, 0, TAU); c.stroke();
  glow(hx + 8.4, hy - 3.6, 9 + a * 5, 'rgba(200,228,255,.85)'); eyeAlmond(hx + 8.4, hy - 3.6, 3.9, 2, .26, s.st ? '#9aa8b4' : '#eef6ff', '#16264a');
  brushP(qPts(hx + 2, hy - 7.6, hx + 8.4, hy - 7.6, hx + 14, hy - 4, 6), W_TAPER(2.6, 1), '#0a121a');
  for (let i = 0; i < 4; i++) tuft(hx + 5 - i * 2.4, hy + 13.6 - i * .6, 1.75 + i * .1, 8 + i, 2.4, D, .1);
  c.restore();
  // 脚边的电，出招时身上炸雷
  bolt(-14, 26, -26, 30, t, 'rgba(200,228,255,.7)', 3); bolt(10, 26, 22, 30, t, 'rgba(200,228,255,.7)', 5);
  if (a > .2) { for (let i = 0; i < 4; i++) bolt(a * 9 - 20 + i * 14, -30, a * 9 - 28 + i * 18, -52 - (i % 2) * 8, t, 'rgba(230,240,255,.95)', i + 11); glow(a * 9, -16, 50, `rgba(200,225,255,${a * .35})`); }
  if (s.st) stunStars(38 + a * 9, -44, t);
};
Object.assign(ART_SCALE, { yinglong: .9, kui: .9 });
Object.assign(ART_FRAME, { yinglong: [-8, -22, .92], kui: [-2, -12, 1.02] });
