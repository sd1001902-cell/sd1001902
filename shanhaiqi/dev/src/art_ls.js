/* ================= 雷兽：第八只神品的立绘 =================
   《海内东经》雷泽中的雷神：龙身，鼓其腹则雷（郭璞注：雷兽即雷神）。规矩是人面的兽画兽头，所以画成龙头。
   盘着的龙身，肚子是一面朱漆大鼓（金钉一圈、当中雷纹），近侧的前爪按在鼓面上，出招时抬起来擂下去；身后三道不动的闪电。
   坐标照老规矩：脚踩在 y=30，脸朝右；s.atk 出招、s.fx 挨打变色、s.st 眩晕。 */
ART.leishou = (s, t) => {
  const a = s.atk || 0, sw = Math.sin(t * 1.5) * 1.5, Q1 = FX(s, '#8f80dc', '#f4b0a0'), Q2 = FX(s, '#4a3c98', '#c0604e'), Q3 = FX(s, '#1e1844', '#7a2a20'), Gd = '#e8c860', Wt = '#f4efe0', GJ = 'rgba(232,200,96,.9)';
  shadow(-4, 30, 50, 6);
  // 身后的闪电：折线，外面一层淡光、里面一道亮芯，不动
  const bolt = (x, y, L, ang, w, seed) => { const p = []; let px = x, py = y; const nx = Math.cos(ang + Math.PI / 2), ny = Math.sin(ang + Math.PI / 2);
    for (let i = 0; i <= 7; i++) { p.push([px, py]); const k = (i + seed) % 2 ? 1 : -1, j = 4 + ((i * 7 + seed * 3) % 4); px += Math.cos(ang) * L / 7 + nx * k * j; py += Math.sin(ang) * L / 7 + ny * k * j; }
    brushP(p, W_TAPER(w * 2.4, .8), 'rgba(176,160,240,.28)'); brushP(p, W_TAPER(w, .4), 'rgba(250,240,200,.95)'); };
  glow(-6, -20, 64, 'rgba(120,100,220,.22)');
  bolt(-44, -78, 46, 1.25, 3.2, 0); bolt(34, -80, 38, 1.9, 2.6, 1); bolt(-60, -40, 30, 1.0, 2.2, 1);
  yunqi(-36, 27, 7, -1.2, 1, 'rgba(150,130,220,.55)', 1.6, 2); yunqi(24, 28, 6, -1.6, -1, 'rgba(150,130,220,.5)', 1.5, 1.8);
  c.save(); c.translate(a * 4, -a * 3);
  // 龙身：尾在左上卷着，落到地上，绕到右边立起来，颈再往上
  const hx = 22 + a * 3, hy = -44 + sw * .5 - a * 2;
  const p = [].concat(cPts(-50, -40 + sw, -68, -14, -56, 20, -30, 25, 12), cPts(-30, 25, -10, 31, 16, 31, 28, 16, 8).slice(1), cPts(28, 16, 36, 2, 30, -14, 20, -22, 8).slice(1), cPts(20, -22, 12, -30, 14, -40, hx - 4, hy + 5, 8).slice(1)), n = p.length - 1;
  const wf = u => u < .3 ? 2.5 + u / .3 * 12.5 : u < .75 ? 15 + Math.sin((u - .3) / .45 * Math.PI) * 2.5 : 15 - (u - .75) / .25 * 5;
  leg(-24, 20, -32, 25, -30, 29, 6.5, Q3); claws(-30, 29, .9, Wt);
  brushP(p, u => wf(u) + 3, Q3); brushP(p, wf, lgrad(-60, -30, 24, -40, [[0, Q2], [.3, Q1], [.65, Q2], [1, Q1]]));
  for (let i = 2; i < n - 1; i++) { const [x, y] = p[i], [x2, y2] = p[i + 1], dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy) || 1, w = wf(i / n) / 2; let nx = -dy / L, ny = dx / L; if (ny > 0) { nx = -nx; ny = -ny; }
    if (i % 2) brushP(qPts(x - nx * w * .9, y - ny * w * .9, x - nx * w * .3 + dx * .5, y - ny * w * .3 + dy * .5, x - nx * w * .9 + dx, y - ny * w * .9 + dy, 4), W_LEAF(2), 'rgba(232,200,96,.75)');
    if (i % 3 === 0) tuft(x + nx * w * .8, y + ny * w * .8, Math.atan2(ny, nx) - .5, 6 + (i % 2) * 2.5, 2.6, i % 2 ? '#c9bdf2' : Wt, .2); }
  for (let i = 0; i < 4; i++) tuft(-50, -40 + sw, -1.2 - i * .5, 10, 3, i % 2 ? Wt : '#c9bdf2', .2);
  // 远侧的前爪：搭在鼓边上
  leg(16, -12, 8, -18, -16, -14, 5.5, Q3); claws(-17, -14, .8, Wt);
  // 鼓腹：朱漆大鼓，金钉一圈，当中雷纹
  const dx0 = -4, dy0 = 4, R = 21;
  c.fillStyle = Q3; c.beginPath(); c.ellipse(dx0 + 1.5, dy0 + 1.5, R + 2.6, R + 3, 0, 0, TAU); c.fill();
  c.fillStyle = rgrad(dx0 - 7, dy0 - 8, 2, R * 1.2, [[0, FX(s, '#e8603c', '#f4b0a0')], [.55, FX(s, '#b8301c', '#c0604e')], [1, '#6a1408']]); c.beginPath(); c.ellipse(dx0, dy0, R, R + .6, 0, 0, TAU); c.fill();
  c.strokeStyle = Gd; c.lineWidth = 2; c.beginPath(); c.ellipse(dx0, dy0, R, R + .6, 0, 0, TAU); c.stroke();
  c.fillStyle = Gd; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; c.beginPath(); c.arc(dx0 + Math.cos(an) * (R - 3.4), dy0 + Math.sin(an) * (R - 3.2), 1.25, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(232,200,96,.55)'; c.lineWidth = 1; c.beginPath(); c.ellipse(dx0, dy0, R - 6.5, R - 6.2, 0, 0, TAU); c.stroke();
  leiwen(dx0 - 9, dy0 - 4.5, 18, 8.5, 'rgba(240,212,120,.9)', 1.3);
  yunqi(dx0 - 6, dy0 + 10, 3.4, 0, 1, 'rgba(240,212,120,.7)', 1, 1.2); yunqi(dx0 + 7, dy0 + 10, 3.4, 2, -1, 'rgba(240,212,120,.7)', 1, 1.2);
  // 近侧的后腿
  leg(18, 20, 24, 25, 20, 29, 7.5, Q2); claws(21, 29, 1, Wt);
  // 近侧的前爪：按在鼓面上，出招时抬起来擂下去
  const px = 6 - a * 2, py = -2 - a * 12; leg(20, -14, 18 + a * 4, -6 - a * 8, px, py, 7.2, Q2); claws(px - 1, py, 1.05, Wt);
  yunqi(20, -14, 4.2, 2.4, 1, GJ, 1.2, 1.1);
  // 头：鬣、两支角、长吻、须
  for (let i = 0; i < 7; i++) tuft(hx - 6, hy - 6 + i * 2.4, Math.PI + .5 - i * .16 + Math.sin(t * 2 + i) * .07, 16 - i * 1.3, 4, i % 2 ? Wt : '#c9bdf2', .12);
  brushP(qPts(hx - 1, hy - 8, hx - 6, hy - 20, hx - 16, hy - 27, 10), W_TAPER(3.6, .6), Gd); brushP(qPts(hx - 6, hy - 19, hx - 5, hy - 27, hx, hy - 31, 6), W_TAPER(2.2, .5), Gd);
  brushP(qPts(hx + 5, hy - 9, hx + 3, hy - 18, hx - 4, hy - 23, 8), W_TAPER(2.6, .5), '#d0a848');
  c.fillStyle = '#5a1410'; c.beginPath(); c.moveTo(hx + 2, hy + 4); c.lineTo(hx + 23, hy + 2.4); c.lineTo(hx + 19, hy + 7 + a * 7); c.closePath(); c.fill();
  c.fillStyle = Q2; c.beginPath(); c.moveTo(hx + 1, hy + 5.6); c.quadraticCurveTo(hx + 11, hy + 6.6 + a * 5, hx + 21, hy + 5.4 + a * 7.4); c.quadraticCurveTo(hx + 11, hy + 10.8 + a * 6, hx - 2, hy + 9.4); c.fill();
  c.fillStyle = lgrad(hx, hy - 12, hx + 10, hy + 6, [[0, Q1], [1, Q2]]); c.beginPath(); c.moveTo(hx - 8, hy - 2); c.bezierCurveTo(hx - 8, hy - 12, hx + 4, hy - 13, hx + 10, hy - 8.5); c.bezierCurveTo(hx + 15, hy - 8, hx + 22, hy - 6.8, hx + 25.5, hy - 3.6); c.bezierCurveTo(hx + 28, hy - 1, hx + 27, hy + 3, hx + 23.5, hy + 3); c.bezierCurveTo(hx + 16, hy + 3, hx + 9, hy + 4, hx + 4, hy + 5); c.bezierCurveTo(hx - 2, hy + 6.4, hx - 8, hy + 5, hx - 8, hy - 2); c.fill();
  c.fillStyle = Wt; for (const x of [hx + 20, hx + 15.5, hx + 11]) { c.beginPath(); c.moveTo(x - 1.2, hy + 3); c.lineTo(x + 1.2, hy + 3); c.lineTo(x, hy + 6.2); c.fill(); }
  ovl(hx + 24.6, hy - 2.2, 2.4, 2, 0, Q1); ovl(hx + 25.4, hy - 2.4, .9, .7, 0, '#140e2a');
  eyeAlmond(hx + 6.6, hy - 4.6, 3.6, 1.9, -.15, s.st ? '#d8d0c0' : '#fff0a0', '#140e0c', true);
  brushP(qPts(hx + 1, hy - 7.6, hx + 7, hy - 9.4, hx + 13, hy - 6.4, 6), W_TAPER(2.6, .8), Q3);
  // 须：两根长须往后飘
  brushP(qPts(hx + 22, hy + .5, hx + 30, hy + 8, hx + 26 + Math.sin(t * 2) * 2, hy + 18, 10), W_TAPER(1.6, .3), Gd);
  brushP(qPts(hx + 18, hy + 2, hx + 22, hy + 12, hx + 14 + Math.sin(t * 2 + 1) * 2, hy + 20, 10), W_TAPER(1.4, .3), Gd);
  c.restore();
  if (s.st) stunStars(22 + a * 4, -78, t);
};
Object.assign(ART_SCALE, { leishou: .9 }); Object.assign(ART_FRAME, { leishou: [-4, -20, .88] });
