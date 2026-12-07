/* ================= 金乌：第七只神品的立绘 =================
   日中的三足乌（汉画里太阳里蹲着的那只）。身后一轮红日，日边十二道火舌；乌是墨黑的，羽尖镶金，三只金爪。
   坐标照老规矩：脚踩在 y=30，脸朝右；s.atk 出招、s.fx 挨打变色、s.st 眩晕。 */
ART.jinwu = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 2) * 1.1, K1 = FX(s, '#3e2c26', '#96503e'), K2 = FX(s, '#1e1513', '#5e2c22'), K3 = FX(s, '#0c0808', '#3a1612'), Gd = '#ecbc4c', Y = '#f8d468';
  shadow(-2, 30, 42, 5.5);
  // 日轮
  const sx = -4, sy = -22, SR = 33;
  glow(sx, sy, SR * 2.2, 'rgba(250,170,70,.3)');
  for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + .13, r1 = SR + 12 + (i % 2) * 6, x0 = sx + Math.cos(an) * (SR - 3), y0 = sy + Math.sin(an) * (SR - 3), x1 = sx + Math.cos(an + .2) * r1, y1 = sy + Math.sin(an + .2) * r1;
    brushP(qPts(x0, y0, sx + Math.cos(an - .14) * (SR + 9), sy + Math.sin(an - .14) * (SR + 9), x1, y1, 8), W_LEAF(6.8), lgrad(x0, y0, x1, y1, [[0, '#d8402a'], [.55, '#f4903c'], [1, Y]])); }
  c.fillStyle = rgrad(sx - 9, sy - 11, 2, SR * 1.15, [[0, '#fbe08a'], [.42, '#f09a3c'], [1, '#c02c18']]); c.beginPath(); c.arc(sx, sy, SR, 0, TAU); c.fill();
  c.strokeStyle = Gd; c.lineWidth = 1.8; c.beginPath(); c.arc(sx, sy, SR, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(140,28,16,.5)'; c.lineWidth = 1; c.beginPath(); c.arc(sx, sy, SR - 4.5, 0, TAU); c.stroke();
  yunqi(sx - 17, sy + 13, 5, 0, 1, 'rgba(140,28,16,.5)', 1.3, 1.6); yunqi(sx + 15, sy - 17, 4.5, 2, -1, 'rgba(140,28,16,.5)', 1.3, 1.6);
  c.save(); c.translate(a * 6, -a * 5);
  // 尾：三片长羽，往左下铺开
  for (const i of [0, 2, 1]) { const u = i / 2, sw = Math.sin(t * 1.6 + i) * 2, p = cPts(-12, -4, -27, -8 + u * 9, -43 + sw, -1 + u * 15, -53 + sw + u * 5, 12 + u * 13, 18);
    brushP(p, v => W_PLUME(8.4)(v) + 1.7, 'rgba(236,188,76,.9)'); brushP(p, W_PLUME(8.4), lgrad(-12, -4, p[18][0], p[18][1], [[0, K2], [.7, K1], [1, '#7a4a1c']])); brushP(p.slice(3, 16), W_LEAF(.9), 'rgba(248,212,104,.5)'); }
  // 远侧的翅：举在身后
  featherFan(-2, -15, -2.62 - a * .3, .8, 6, 40, 9.5, [[0, K2], [.62, K1], [1, '#9a6a2c']]);
  // 三只脚
  birdLeg(-6, 12, -9, 21, -8, 28.5 + a * 3, Gd, 2.5); birdLeg(1, 13, 1.5, 22, 2.5, 29 + a * 3, Gd, 2.5); birdLeg(8, 12, 10.5, 21, 12.5, 28.5 + a * 3, Gd, 2.5);
  // 身子：墨黑，胸口一片金鳞
  blob([-16, 0, -16, -11, -6, -18 + br, 6, -17 + br, 16, -14, 21, -4, 18, 6, 13, 13, 3, 15, -6, 13, -13, 9, -16, 4, -16, 0], lgrad(0, -18, 4, 15, [[0, K1], [.55, K2], [1, K3]]));
  c.strokeStyle = 'rgba(236,188,76,.8)'; c.lineWidth = 1; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(4.5 + i * 4.3 - j * 2, -5 + j * 4.6 + i * .8, 2.6, .2, 2.7); c.stroke(); }
  // 近侧的翅：张开，羽尖镶金
  featherFan(-3, -12, -2.02 - a * .5 + Math.sin(t * 2) * .05, -1.08, 8, 54, 12.5, [[0, K3], [.5, K2], [.84, '#7a4a1c'], [1, Y]]);
  c.fillStyle = lgrad(-10, -17, 5, -5, [[0, K3], [1, K1]]); c.beginPath(); c.ellipse(-3, -11, 10.5, 6.6, -.5, 0, TAU); c.fill(); yunqi(-3, -11, 4.2, 2.4, 1, 'rgba(248,212,104,.95)', 1.4, 1.1);
  // 颈、头
  const hx = 22 + a * 4, hy = -29 + br - a * 2, np = cPts(12, -10, 22, -14, 14, -23, hx - 2, hy + 3, 12);
  brushP(np, u => 11.8 - u * 3.6, 'rgba(236,188,76,.65)'); brushP(np, W_TAPER(10, 6.6), lgrad(12, -10, hx, hy, [[0, K2], [1, K1]]));
  for (let i = 0; i < 3; i++) { const an = -2.3 + i * .4 + Math.sin(t * 2.2 + i) * .05, L = 12 - i * 1.2, ex = hx - 2 + Math.cos(an) * L, ey = hy - 4 + Math.sin(an) * L; brushP(qPts(hx - 2, hy - 4, (hx - 2 + ex) / 2 - 2.4, (hy - 4 + ey) / 2, ex, ey, 6), W_TAPER(2.3, .6), Gd); }
  ovl(hx, hy, 7.1, 6.3, 0, K3); ovl(hx + .4, hy - .5, 6, 5, 0, K1);
  c.fillStyle = Gd; c.beginPath(); c.moveTo(hx + 4.6, hy - 3.2); c.quadraticCurveTo(hx + 13, hy - 3.8, hx + 16.5, hy + 2.6 - a); c.quadraticCurveTo(hx + 11, hy + 1.6, hx + 5.2, hy + 1.2); c.fill();
  c.fillStyle = '#c99a34'; c.beginPath(); c.moveTo(hx + 5.2, hy + 1.4); c.quadraticCurveTo(hx + 9, hy + 1.8 + a * 2, hx + 12.8, hy + 3 + a * 3); c.quadraticCurveTo(hx + 8, hy + 4.3 + a * 2, hx + 4.6, hy + 3.5); c.fill();
  eyeRound(hx + 1.7, hy - 1.3, 2.1, s.st ? '#d8d0c0' : '#e4492b', Gd);
  c.restore();
  if (s.st) stunStars(24 + a * 6, -62, t);
};
Object.assign(ART_SCALE, { jinwu: .9 }); Object.assign(ART_FRAME, { jinwu: [-4, -15, .9] });
