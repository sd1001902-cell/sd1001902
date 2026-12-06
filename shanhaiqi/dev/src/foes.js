/* ================= 敌人：各路妖物 =================
   主角团是山海经异兽，打的是山野里各种各样的东西：野兽成精、尸鬼、毒物、山精。
   画法：五个身架子（四足、人形、鸟、蛇、一团），换颜色、换头、换零件，凑出不同的妖物。
   坐标规矩和异兽一样：脚踩 y=30，脸朝右；s.atk 出招、s.fx 挨打变色、s.st 眩晕。 */
const MK = 'rgba(238,228,204,.6)';   // 妖纹：关节上一道发白的卷（我方是朱卷）
const YQ = { burn: '#c8421e', frz: '#3f8aa8', psn: '#5a8a2a', brk: '#8a6a2a', stun: '#6a4aa8', '': '#4a3a5a' };
// 妖气：脚下一摊，几缕往上飘
function yaoqi(col, t, w = 26) {
  c.save(); c.globalAlpha = .5; c.translate(0, 28); c.scale(1, .28); c.fillStyle = rgrad(0, 0, 2, w + 12, [[0, col], [1, 'rgba(0,0,0,0)']]); c.beginPath(); c.arc(0, 0, w + 12, 0, TAU); c.fill(); c.restore();
  for (let i = 0; i < 4; i++) { const ph = (t * .32 + i * .25) % 1, x = (i - 1.5) * w * .55 + Math.sin(t * 1.3 + i * 2) * 4, y = 24 - ph * 58, sw = Math.sin(ph * 6 + i) * 7; c.globalAlpha = (ph < .2 ? ph / .2 : 1 - (ph - .2) / .8) * .4; brushP(qPts(x, y + 16, x + sw, y + 6, x - sw * .6, y - 8, 8), W_LEAF(5.5 - ph * 2), col); }
  c.globalAlpha = 1;
}
const FOE_ART = {
  // 四足：狼、野猪、鼠
  quad(P, s, t) {
    const a = s.atk || 0, br = Math.sin(t * 2), D = FX(s, P.c1, '#a04030'), M = FX(s, P.c2, '#e09a80'), L = P.c3, sn = P.snout || 14;
    shadow(0, 30, 30, 5); c.save(); c.translate(a * 8, 0);
    if (P.tail === 1) for (let i = 0; i < 4; i++) brushP(qPts(-22, -2, -34, -10 + i * 3 + br, -40, -18 + i * 5, 8), W_PLUME(8), i % 2 ? D : M);
    else brushP(cPts(-22, 0, -32, 4, -40, -8 + br * 2, -36, -18, 10), W_TAPER(3, 1), D);
    leg(-16, 8, -20, 19, -17, 29, 6, D); leg(12, 8, 10 - a * 4, 19, 13 - a * 6, 29, 6, D);
    blob([-24, 0, -25, -12, -8, -16 + br, 4, -15 + br, 16, -17, 24, -10, 22, 0, 21, 10, 10, 13, 0, 13, -10, 14, -18, 14, -22, 10, -24, 6, -24, 3, -24, 0], lgrad(0, -16, 0, 14, [[0, L], [.5, M], [1, D]]));
    brushP(qPts(-14, 12.6, -2, 14.6, 10, 12.4, 8), W_LEAF(1.3), 'rgba(240,230,210,.4)'); brushP(qPts(2, -13, -2, -2, 3, 9, 8), W_LEAF(1.3), 'rgba(16,10,8,.4)');
    yunqi(-15, 1, 4.6, 2.4, 1, MK, 1.3, 1.2); yunqi(13, -1, 4.2, 2.4, 1, MK, 1.2, 1.2);
    if (P.mane) for (let i = 0; i < 9; i++) tuft(18 - i * 4.4, -15 + br, -1.9 - i * .06, 9 + (i % 2) * 3, 3, D, .1);
    leg(-20, 8, -15, 19, -21 + a * 3, 29.5, 7.5, M); leg(16, 8, 20 + a * 5, 18, 17 + a * 10, 29.5 - a * 6, 7, M); claws(-20 + a * 3, 29, .8); claws(18 + a * 10, 29 - a * 6, .8);
    const hx = 26 + a * 5, hy = -14 + br * .6 + a * 2;
    brushP(qPts(16, -10, 22, -14, hx, hy, 6), W_TAPER(18, 13), M);
    for (const ex of [hx - 5, hx + 1]) { c.fillStyle = D; c.beginPath(); c.moveTo(ex - 3, hy - 7); c.lineTo(ex - 1, hy - 16 - (P.ear || 0)); c.lineTo(ex + 4, hy - 7); c.fill(); }
    c.fillStyle = lgrad(hx, hy - 10, hx, hy + 9, [[0, L], [1, M]]); c.beginPath(); c.moveTo(hx - 8, hy + 2); c.bezierCurveTo(hx - 8, hy - 10, hx + 4, hy - 11, hx + 8, hy - 6); c.bezierCurveTo(hx + 12, hy - 3, hx + sn, hy - 1, hx + sn + 3, hy + 2); c.bezierCurveTo(hx + sn, hy + 7, hx + 6, hy + 9, hx, hy + 8); c.bezierCurveTo(hx - 5, hy + 8, hx - 8, hy + 6, hx - 8, hy + 2); c.fill();
    c.fillStyle = '#5a0f0a'; c.beginPath(); c.moveTo(hx + sn + 2, hy + 3); c.lineTo(hx + 5, hy + 4.5); c.lineTo(hx + sn - 2, hy + 7 + a * 3); c.fill();
    c.fillStyle = '#f4ecd9'; for (let i = 0; i < 3; i++) { const tx = hx + 7 + i * (sn - 6) / 3; c.beginPath(); c.moveTo(tx - 1, hy + 4); c.lineTo(tx + 1, hy + 4); c.lineTo(tx, hy + 6.6); c.fill(); }
    if (P.tusk) brushP(qPts(hx + sn - 4, hy + 5, hx + sn, hy + 2, hx + sn - 1, hy - 6, 6), W_TAPER(3.4, .5), '#f4ecd9');
    c.fillStyle = '#140a08'; c.beginPath(); c.arc(hx + sn + 2.4, hy + 1, 1.5, 0, TAU); c.fill();
    eyeAlmond(hx + 4, hy - 3, 3.2, 1.6, .2, s.st ? '#c8b8a8' : (P.eye || '#f0c030'), '#140806', true); brushP(qPts(hx - 2, hy - 6, hx + 4, hy - 6.6, hx + 9, hy - 3.6, 5), W_TAPER(2.2, .7), D);
    if (P.flame) { glow(-6, -22, 16, 'rgba(240,120,50,.5)'); for (let i = 0; i < 6; i++) tuft(-18 + i * 6, -15, -1.57 + Math.sin(t * 5 + i) * .3, 10 + (i % 2) * 5, 4, i % 2 ? '#f2b25a' : '#de5d3e', .1); }
    c.restore(); if (s.st) stunStars(hx, hy - 24, t);
  },
  // 人形：僵尸、山魈、纸人、白骨、水鬼
  man(P, s, t) {
    const a = s.atk || 0, hop = P.hop ? -Math.abs(Math.sin(t * 3)) * 4 : 0, sw = Math.sin(t * 2) * 1.2, R1 = FX(s, P.c1, '#a04030'), R2 = FX(s, P.c2, '#e09a80'), SK = FX(s, P.skin || '#cfd8c8', '#f0b0a0'), ay = -15 + sw * .3, hx = 1 + a * 2, hy = -30 + sw * .4;
    shadow(0, 30, 22, 4.5); c.save(); c.translate(a * 8, hop);
    if (P.hair) for (let i = 0; i < 8; i++) tuft(hx - 6 + i * 1.6, hy - 4, 1.9 - i * .1 + Math.sin(t * 2 + i) * .06, 30 - Math.abs(i - 4) * 2, 4, P.hair, .08);
    if (P.leg1) { brushP(qPts(0, 4, 2, 18, 0, 29, 8), W_TAPER(9, 5), R1); c.fillStyle = '#2a201a'; c.beginPath(); c.ellipse(2, 29.5, 6, 2.2, 0, 0, TAU); c.fill(); }
    else if (P.bone) for (const x of [-5, 5]) brushP(qPts(x, 6, x + 1, 18, x, 29, 6), W_TAPER(3, 2.4), SK);
    else blob([-12, 2, -14, 14, -15, 24, -13, 30, -6, 31, 6, 31, 13, 30, 15, 24, 14, 14, 12, 2, 6, 0, -6, 0, -12, 2], lgrad(0, 0, 0, 30, [[0, R2], [1, R1]]));
    if (P.bone) { c.strokeStyle = SK; c.lineWidth = 2.2; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(0, -14 + i * 5, 9 - i * .8, 2.6, 0, 0, TAU); c.stroke(); } brushP(qPts(0, -20, 1, -8, 0, 6, 6), W_TAPER(3, 3), SK); }
    else { blob([-11, 4, -13, -8, -10, -20 + sw * .3, 0, -22 + sw * .3, 10, -20, 13, -8, 11, 4, 6, 6, -6, 6, -11, 4], lgrad(0, -22, 0, 6, [[0, R2], [1, R1]])); if (P.sash) { c.fillStyle = P.sash; c.fillRect(-11, -2, 22, 3.4); } if (P.trim) brushP(qPts(0, -21, 2, -8, 0, 5, 6), W_TAPER(2.4, 2.4), P.trim); else yunqi(1, -9, 4.2, 2.4, 1, MK, 1.2, 1.2); brushP(qPts(-5, -21, 0, -15, 6, -21, 5), W_LEAF(1.6), 'rgba(0,0,0,.35)'); if (!P.leg1) { brushP(qPts(-13, 25, 0, 28, 14, 25, 8), W_LEAF(1.8), 'rgba(0,0,0,.28)'); brushP(qPts(-4, 8, -6, 18, -5, 29, 6), W_LEAF(1.2), 'rgba(0,0,0,.22)'); brushP(qPts(5, 8, 7, 18, 6, 29, 6), W_LEAF(1.2), 'rgba(0,0,0,.22)'); } }
    const aw = P.bone ? 2.6 : 6.5, aw2 = P.bone ? 2 : 4.5, ac = P.bone ? SK : R2;
    if (P.arm === 1) { for (const o of [0, 4]) { brushP(qPts(6, ay + o, 16 + a * 4, ay + o - 1, 26 + a * 8, ay + o + 1, 6), W_TAPER(aw, aw2), o ? ac : (P.bone ? SK : R1)); c.fillStyle = SK; c.beginPath(); c.arc(28 + a * 8, ay + o + 1, 2.6, 0, TAU); c.fill(); } }
    else if (P.arm === 2) { brushP(qPts(-8, ay, -18, ay - 12 - a * 6, -14, ay - 26 - a * 6, 6), W_TAPER(aw, aw2), R1); brushP(qPts(8, ay, 18, ay - 12 - a * 6, 16 + a * 6, ay - 26 - a * 4, 6), W_TAPER(aw, aw2), ac); }
    else { brushP(qPts(-9, ay, -15, ay + 10, -12 + a * 4, ay + 20, 6), W_TAPER(aw, aw2), R1); brushP(qPts(9, ay, 16 + a * 6, ay + 8 - a * 6, 14 + a * 14, ay + 18 - a * 16, 6), W_TAPER(aw, aw2), ac); }
    c.fillStyle = SK; c.beginPath(); c.ellipse(hx, hy, 8, 9.5, 0, 0, TAU); c.fill();
    if (P.bone) { c.fillStyle = '#1a1210'; for (const ex of [hx - 1, hx + 4.4]) { c.beginPath(); c.ellipse(ex, hy - 1, 2.2, 2.8, 0, 0, TAU); c.fill(); } c.fillRect(hx - 2, hy + 4.6, 8, 1.2); }
    else { c.fillStyle = s.st ? '#888' : (P.eye || '#c8281a'); for (const [ex, er] of [[hx + .5, 1.8], [hx + 5, 1.6]]) { c.beginPath(); c.ellipse(ex, hy - 1, er, 1.3, 0, 0, TAU); c.fill(); } brushP(qPts(hx, hy + 4.6, hx + 3, hy + 5.6 + a * 2, hx + 6, hy + 4.4, 5), W_LEAF(1.2 + a * 2), '#3a0c08');
      if (P.blush) { c.fillStyle = 'rgba(220,80,70,.75)'; c.beginPath(); c.arc(hx - 3.4, hy + 2.6, 2.2, 0, TAU); c.fill(); c.beginPath(); c.arc(hx + 6.4, hy + 2.6, 2, 0, TAU); c.fill(); } }
    if (P.hat === 1) { c.fillStyle = '#1a1614'; c.beginPath(); c.moveTo(hx - 11, hy - 6); c.lineTo(hx + 11, hy - 6); c.lineTo(hx + 7, hy - 13); c.lineTo(hx - 7, hy - 13); c.fill(); c.fillStyle = '#c8281a'; c.beginPath(); c.arc(hx, hy - 15, 3, 0, TAU); c.fill(); brushP(qPts(hx, hy - 15, hx - 8, hy - 13, hx - 13, hy - 6, 5), W_TAPER(2, .6), '#c8281a'); }
    if (P.fu) { c.fillStyle = '#f0d58c'; c.fillRect(hx - 1.5, hy - 8, 6, 15); brushP(qPts(hx + 1.5, hy - 6, hx + 3, hy, hx + 1, hy + 5, 5), W_TAPER(1.2, .5), '#c8281a'); }
    if (P.horn) for (const o of [-5, 6]) brushP(qPts(hx + o, hy - 7, hx + o * 1.4, hy - 14, hx + o * 1.1, hy - 19, 5), W_TAPER(3, .5), P.horn);
    c.restore(); if (s.st) stunStars(hx, hy - 22, t);
  },
  // 鸟：鬼鸦
  bird(P, s, t) {
    const a = s.atk || 0, fl = Math.sin(t * 6) * .5 + a * .6, D = FX(s, P.c1, '#a04030'), M = FX(s, P.c2, '#e09a80'), fy = -18 + Math.sin(t * 3) * 3 - a * 4, hx = 13, hy = -8;
    shadow(0, 30, 20, 4, .16); c.save(); c.translate(a * 10, fy);
    for (let i = 0; i < 4; i++) brushP(qPts(-10, 2, -22, 2 + i * 3, -30, 6 + i * 5, 6), W_PLUME(6), i % 2 ? D : M);
    for (const [ox, oy, rot, ww] of [[-2, -4, -.5 - fl, 9], [2, -3, .3 + fl * .8, 10]]) { c.save(); c.translate(ox, oy); c.rotate(rot); for (let i = 0; i < 6; i++) { const an = -2.05 - i * .165, L = 32 - i * 3; brushP(qPts(0, 0, Math.cos(an) * L * .5 - 3, Math.sin(an) * L * .5, Math.cos(an) * L, Math.sin(an) * L, 8), W_PLUME(ww), (i + (ww > 9)) % 2 ? D : M); } c.restore(); if (ww === 9) { c.fillStyle = lgrad(0, -10, 0, 10, [[0, M], [1, D]]); c.beginPath(); c.ellipse(0, 0, 14, 10, -.2, 0, TAU); c.fill(); } }
    c.fillStyle = M; c.beginPath(); c.arc(hx, hy, 7, 0, TAU); c.fill();
    c.fillStyle = P.beak || '#d9a94a'; c.beginPath(); c.moveTo(hx + 5, hy - 2.5); c.lineTo(hx + 15 + a * 3, hy + 1); c.lineTo(hx + 5, hy + 3); c.fill();
    eyeRound(hx + 2, hy - 1.5, 2.2, s.st ? '#888' : (P.eye || '#c8281a'));
    for (let i = 0; i < 3; i++) tuft(hx - 2, hy - 6, -2 + i * .3, 8, 2.6, D, .1);
    c.restore(); if (s.st) stunStars(13, fy - 20, t);
  },
  // 蛇
  snake(P, s, t) {
    const a = s.atk || 0, sw = Math.sin(t * 1.8) * 3, D = FX(s, P.c1, '#a04030'), M = FX(s, P.c2, '#e09a80');
    shadow(-2, 30, 30, 5);
    const p = [].concat(cPts(-40, 18, -44, 30, -20, 33, 0, 28, 10), cPts(0, 28, 18, 24, 22, 10, 6, 6, 8).slice(1), cPts(6, 6, -10, 2, -14, -12 + sw * .4, 2, -22 + sw * .6, 8).slice(1), cPts(2, -22 + sw * .6, 10, -28 + sw, 14 + a * 8, -30 + sw - a * 2, 20 + a * 12, -28 + sw, 6).slice(1));
    const wf = u => u < .1 ? 2 + u * 80 : 10 + Math.sin(u * Math.PI) * 4 - (u > .85 ? (u - .85) * 20 : 0), [hx, hy] = p[p.length - 1];
    brushP(p, u => wf(u) + 2.6, D); brushP(p, wf, M);
    for (let i = 4; i < p.length - 3; i += 3) { c.fillStyle = P.band || D; c.beginPath(); c.arc(p[i][0], p[i][1], wf(i / p.length) * .28, 0, TAU); c.fill(); }
    brushP(p.slice(3, p.length - 3).map(([x, y]) => [x, y + 2.4]), () => 1.8, 'rgba(244,236,210,.38)');
    if (P.hood) { c.fillStyle = D; c.beginPath(); c.ellipse(hx - 6, hy + 2, 9, 13, .2, 0, TAU); c.fill(); }
    c.fillStyle = M; c.beginPath(); c.ellipse(hx + 2, hy, 9, 6.5, -.1, 0, TAU); c.fill();
    c.fillStyle = '#5a0f0a'; c.beginPath(); c.moveTo(hx + 10, hy + 1); c.lineTo(hx + 2, hy + 2); c.lineTo(hx + 9, hy + 5 + a * 4); c.fill(); c.fillStyle = '#f4ecd9'; c.beginPath(); c.moveTo(hx + 7, hy + 1.6); c.lineTo(hx + 8.6, hy + 1.6); c.lineTo(hx + 7.8, hy + 5); c.fill();
    brushP(qPts(hx + 10, hy + 3, hx + 16, hy + 4 + Math.sin(t * 9) * 2, hx + 20, hy + 2, 5), W_TAPER(1.2, .3), '#c8281a');
    eyeAlmond(hx + 3, hy - 2, 2.8, 1.4, 0, s.st ? '#888' : (P.eye || '#f0c030'), '#140806', true);
    if (s.st) stunStars(hx, hy - 16, t);
  },
  // 一团：蛤蟆、石怪、树精、蛛
  lump(P, s, t) {
    const a = s.atk || 0, br = Math.sin(t * 2.4) * 1.5, D = FX(s, P.c1, '#a04030'), M = FX(s, P.c2, '#e09a80'), L = P.c3 || M, w = P.w || 22, h = P.h || 22, ey = -h * .35 + br;
    shadow(0, 30, 28, 5); c.save(); c.translate(a * 8, -a * 10);
    if (P.kind === 'spider') for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) brushP(qPts(sd * 8, 10, sd * (16 + i * 5), 4 - i * 6 + Math.sin(t * 5 + i) * 1.5, sd * (22 + i * 6), 29, 8), W_TAPER(3.4, 1.2), D);
    if (P.kind === 'tree') { for (let i = 0; i < 5; i++) { const an = -2.4 + i * .42, L2 = 26 + (i % 2) * 8, ex = Math.cos(an) * L2, ey2 = -14 + Math.sin(an) * L2; brushP(qPts(0, -14, ex * .5, -14 + Math.sin(an) * L2 * .6, ex, ey2, 8), W_TAPER(5, 1.4), D); for (let j = 0; j < 4; j++) tuft(ex, ey2, an - .9 + j * .6, 9, 4.4, j % 2 ? '#4f8a4a' : '#7ab060', .2); } for (const x of [-10, 0, 10]) brushP(qPts(x, 18, x * 1.4, 26, x * 1.8, 30, 5), W_TAPER(5, 1.5), D); }
    if (P.kind === 'frog') for (const sd of [-1, 1]) { c.fillStyle = D; c.beginPath(); c.ellipse(sd * 17, 20, 9, 11, sd * .5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(sd * 22, 29, 8, 2.6, 0, 0, TAU); c.fill(); }
    blob([-w, 14, -w - 2, 0, -w * .7, -h + br, 0, -h + br, w * .7, -h + br, w + 2, 0, w, 14, w * .8, 26, w * .3, 28, 0, 28, -w * .3, 28, -w * .8, 26, -w, 14], lgrad(0, -h, 0, 28, [[0, L], [.5, M], [1, D]]));
    c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.ellipse(-w * .3, -h * .5 + br, w * .42, h * .2, -.4, 0, TAU); c.fill(); if (P.kind !== 'tree') yunqi(-w * .5, 12, 4.8, 2.4, 1, MK, 1.3, 1.2);
    if (P.kind === 'rock') { c.strokeStyle = 'rgba(20,14,10,.55)'; c.lineWidth = 1.4; for (const [x0, y0, x1, y1] of [[-14, -10, -4, 6], [-4, 6, 8, 0], [8, 0, 14, 16], [-10, 14, -4, 6]]) { c.beginPath(); c.moveTo(x0, y0 + br); c.lineTo(x1, y1); c.stroke(); } for (let i = 0; i < 5; i++) tuft(-12 + i * 6, -h + 2 + br, -1.57 + (i - 2) * .2, 7, 3, '#5a8a4a', .1); }
    if (P.wart) for (let i = 0; i < 8; i++) { c.fillStyle = P.wart; c.beginPath(); c.arc(-14 + (i * 37 % 28), -8 + (i * 53 % 24), 1.6 + (i % 3) * .6, 0, TAU); c.fill(); }
    for (const sd of [-1, 1]) { if (P.kind === 'frog') { c.fillStyle = M; c.beginPath(); c.arc(sd * 9 + 3, -h + 1 + br, 6, 0, TAU); c.fill(); eyeRound(sd * 9 + 4, -h + br, 3.4, s.st ? '#888' : (P.eye || '#f0c030')); } else eyeAlmond(sd * 7 + 4, ey, 3.6, 2, sd * -.2, s.st ? '#888' : (P.eye || '#f0c030'), '#140806', true); }
    if (P.kind === 'spider') for (const [x, y] of [[-2, ey - 7], [10, ey - 7], [4, ey - 10]]) { c.fillStyle = P.eye || '#c8281a'; c.beginPath(); c.arc(x, y, 1.5, 0, TAU); c.fill(); }
    c.fillStyle = '#3a0c08'; c.beginPath(); c.moveTo(-6, ey + 9); c.quadraticCurveTo(4, ey + 13 + a * 8, 14, ey + 9); c.quadraticCurveTo(4, ey + 10, -6, ey + 9); c.fill();
    if (P.fang) { c.fillStyle = '#f4ecd9'; for (const x of [-2, 10]) { c.beginPath(); c.moveTo(x - 1.6, ey + 9.6); c.lineTo(x + 1.6, ey + 9.6); c.lineTo(x, ey + 15); c.fill(); } }
    c.restore(); if (s.st) stunStars(4, -h - 14, t);
  },
};
// 十四种妖物：[名字, 身架子, 画法参数, 类型, 速度, 三个招名, 带什么状态, 一句话]
const MONS = {
  yelang: ['野狼', 'quad', { c1: '#3a342e', c2: '#6b6258', c3: '#a39b8e', tail: 1, mane: 1 }, 'zhan', 104, ['撕咬', '群扑', '断喉'], 'brk', '成群下山的狼，咬住就不松口。'],
  yezhu: ['野猪精', 'quad', { c1: '#3a2a22', c2: '#6a4a38', c3: '#8a6a50', mane: 1, tusk: 1, snout: 16 }, 'dun', 88, ['拱', '皮糙肉厚', '横冲'], '', '皮厚得像一堵墙，獠牙翻在外面。'],
  shanxiao: ['山魈', 'man', { c1: '#2a4a5a', c2: '#3f7a8a', skin: '#5a8ab0', leg1: 1, arm: 2, hair: '#c8281a', eye: '#f0c030', horn: '#efe2c4' }, 'xi', 118, ['独脚踢', '怪笑', '扑杀'], '', '独脚，蓝脸，夜里学人笑，专挑落单的。'],
  shujing: ['树精', 'lump', { kind: 'tree', c1: '#3a2a1c', c2: '#6a4a2c', c3: '#8a6a44', w: 14, h: 26, eye: '#9ad04a' }, 'kong', 86, ['藤鞭', '缠绕', '落叶阵'], 'frz', '老树成了精，藤条缠住就走不动。'],
  huoshu: ['火鼠', 'quad', { c1: '#7a2a14', c2: '#c8502a', c3: '#f09a5c', snout: 11, flame: 1, eye: '#fff0a0' }, 'she', 112, ['火星', '窜火', '燎原'], 'burn', '背上驮着一团火，窜到哪儿烧到哪儿。'],
  jiangshi: ['僵尸', 'man', { c1: '#1c2a3a', c2: '#2f4a6a', skin: '#9ab09a', arm: 1, hat: 1, fu: 1, hop: 1, sash: '#c8281a', eye: '#f0f0d0' }, 'zhan', 92, ['扑', '尸毒', '尸变'], 'psn', '额贴黄符，双臂平举，一跳一跳地来。'],
  zhiren: ['纸人', 'man', { c1: '#c8c0b0', c2: '#f4ecd9', skin: '#fbf7ee', blush: 1, sash: '#c8281a', trim: '#c8281a', eye: '#1a1210', hair: '#1a1210' }, 'fu', 100, ['纸刀', '招魂', '纸钱雨'], '', '扎出来陪葬的，两团腮红，会给同伙招魂。'],
  baigu: ['白骨', 'man', { c1: '#b8b0a0', c2: '#e6dcc8', skin: '#efe6d0', bone: 1, arm: 1 }, 'dun', 90, ['骨刺', '骨盾', '白骨阵'], '', '一副骨头架子，打散了还能拼回去。'],
  guiya: ['鬼鸦', 'bird', { c1: '#17141a', c2: '#3a3444', eye: '#c8281a', beak: '#5a5048' }, 'xi', 120, ['啄眼', '聒噪', '夺魂'], '', '坟头上的乌鸦，专啄后面的。'],
  shuigui: ['水鬼', 'man', { c1: '#1c4a44', c2: '#2f7a6a', skin: '#8ac0b0', hair: '#0f2a26', eye: '#f0f0d0' }, 'kong', 98, ['拖拽', '水草缠', '溺'], 'frz', '披着水草，往水里拖人。'],
  dushe: ['蛇精', 'snake', { c1: '#1c4a2a', c2: '#4f9a4a', band: '#f0d58c', hood: 1 }, 'she', 108, ['毒牙', '毒液', '万蛇'], 'psn', '立起来比人高，一口毒。'],
  hama: ['蛤蟆精', 'lump', { kind: 'frog', c1: '#3a4a1c', c2: '#7a8a3a', c3: '#a8b060', wart: '#4a5a22', w: 22, h: 18 }, 'dun', 84, ['舌鞭', '鼓气', '压顶'], 'psn', '一身毒疙瘩，鼓起来像座小山。'],
  zhunv: ['蛛女', 'lump', { kind: 'spider', c1: '#1a1418', c2: '#4a2a4a', c3: '#7a4a7a', w: 16, h: 18, fang: 1, eye: '#c8281a' }, 'kong', 102, ['吐丝', '结网', '毒牙'], 'stun', '八条腿，吐丝把人裹成茧。'],
  shijing: ['石怪', 'lump', { kind: 'rock', c1: '#4a4640', c2: '#7a746a', c3: '#a8a094', w: 24, h: 24, eye: '#f0c030' }, 'dun', 78, ['砸', '石肤', '山崩'], 'brk', '山石成了精，头顶还长着草。'],
};
const ST_MAT = { burn: 'fire', frz: 'ice', psn: 'wind', brk: 'thunder', stun: 'thunder', '': 'wind' };
// 妖物的招：按类型一套，名字各起各的
const FOE_TPL = {
  dun: (n, st) => [{ n: n[0], sh: 'one', mul: 1, add: st }, { n: n[1], sh: 'self', cd: 3, d: '嘲讽，身上一层盾。', ok: (X, u) => !u.st.taunt, fx(X, u) { X.addSt(u, u, 'taunt', 2); X.shield(u, u, u.maxhp * .18); } }, { n: n[2], sh: 'row', mul: .85 }],
  zhan: (n, st) => [{ n: n[0], sh: 'one', mul: 1.1 }, { n: n[1], sh: 'row', cd: 3, mul: .7, add: st }, { n: n[2], sh: 'one', mul: 2 }],
  she: (n, st) => [{ n: n[0], sh: 'one', mul: .95, add: st }, { n: n[1], sh: 'col', cd: 2, mul: .9 }, { n: n[2], sh: 'all', mul: .6, add: st }],
  xi: (n) => [{ n: n[0], sh: 'back', mul: 1 }, { n: n[1], sh: 'backrow', cd: 3, mul: .65, add: { down: 2 } }, { n: n[2], sh: 'low', mul: 2.1 }],
  kong: (n, st) => [{ n: n[0], sh: 'one', mul: .9, add: st }, { n: n[1], sh: 'row', cd: 3, mul: .55, add: st }, { n: n[2], sh: 'all', mul: .5, add: { down: 2 } }],
  fu: (n) => [{ n: n[0], sh: 'one', mul: .85 }, { n: n[1], sh: 'rowA', cd: 3, d: '给血最少的同伙那一排回血。', ok: (X, u) => X.pals(u).some(p => p.hp / p.maxhp < .7), fx(X, u, ts) { for (const p of ts) X.heal(u, p, u.atk * 2.4); } }, { n: n[2], sh: 'allies', d: '同伙全体攻击提高。', fx(X, u, ts) { for (const p of ts) X.addSt(u, p, 'up', 2); } }],
};
const FOE_TAL = { dun: ['皮厚', '受到的伤害少一成。', { aura: (p, d) => p === d ? .9 : 1 }], zhan: ['凶性', '气血不到一半时伤害多两成。', { dmg: a => a.hp / a.maxhp < .5 ? 1.2 : 1 }], she: ['远', '寻常妖物。', {}], xi: ['快', '开场抢先出手。', { start(X, u) { u.av *= .4; } }], kong: ['缠', '寻常妖物。', {}], fu: ['邪', '寻常妖物。', {}] };
for (const k in MONS) {
  const [n, tpl, P, ty, spd, nm, st, yuan] = MONS[k], tl = FOE_TAL[ty];
  BEASTS.push({ k, n, py: '', r: 0, role: ty, spd, mat: ST_MAT[st], jing: '妖物', m: {}, mv: [], aw: '', yuan, zz: TYPES[ty][1], foe: 1 }); BK[k] = BEASTS[BEASTS.length - 1]; BK[k].i = BEASTS.length - 1;
  KITS[k] = { ty, spd, tal: Object.assign({ n: tl[0], d: tl[1] }, tl[2]), mv: FOE_TPL[ty](nm, st ? { [st]: 2 } : null) };
  if (typeof ART !== 'undefined') { ART[k] = (s, t) => { yaoqi(YQ[st], t, tpl === 'man' || tpl === 'bird' ? 18 : 26); FOE_ART[tpl](P, s, t); }; ART_FRAME[k] = [tpl === 'man' ? 2 : 0, tpl === 'man' ? -10 : -6, 1.25]; }
}
/* ---------- 其余九只异兽的类型、天赋、三个招 ---------- */
Object.assign(KITS, {
  xingxing: { ty: 'xi', spd: 124, tal: { n: '善走', d: '开场抢先出手。', start(X, u) { u.av *= .3; } },
    mv: [{ n: '抓', sh: 'back', mul: .95, d: '越过前排，抓后排。' }, { n: '连抓', sh: 'back', cd: 2, d: '对后排连抓两下。', fx(X, u, ts) { X.hit(u, ts[0], .8); X.hit(u, ts[0], .8); } }, { n: '伏行', sh: 'low', mul: 2.2, d: '扑向血最少的敌人。' }] },
  lushu: { ty: 'fu', spd: 102, tal: { n: '其音如谣', d: '每次轮到它，给血最少的队友回一小口血。', turn(X, u) { const p = X.lowPal(u); if (p && p.hp < p.maxhp) X.heal(u, p, u.atk * 1.2); } },
    mv: [{ n: '踢', sh: 'one', mul: .85 }, { n: '谣', sh: 'rowA', cd: 2, d: '治疗血最少的队友那一排。', ok: (X, u) => X.pals(u).some(p => p.hp / p.maxhp < .75), fx(X, u, ts) { for (const p of ts) X.heal(u, p, u.atk * 2.6); } }, { n: '宜子孙', sh: 'allies', d: '全队回血，清掉坏状态。', fx(X, u, ts) { for (const p of ts) { X.heal(u, p, u.atk * 2.4); X.clearBad(p); } } }] },
  guanguan: { ty: 'kong', spd: 110, tal: { n: '佩之不惑', d: '自己不会被眩晕、魅惑、冰冻。', start(X, u) { u.f.immune = 99; } },
    mv: [{ n: '啄', sh: 'one', mul: .9 }, { n: '呵', sh: 'atk', cd: 3, mul: .8, add: { stun: 1 }, d: '一声呵斥，把敌方攻击最高的喝晕。' }, { n: '群呵', sh: 'row', mul: .7, add: { down: 2 }, d: '一排受伤，攻击降低。' }] },
  lili: { ty: 'dun', spd: 90, tal: { n: '多土功', d: '身上有盾时，受到的伤害少两成。', aura: (p, d) => p === d && d.shield > 0 ? .8 : 1 },
    mv: [{ n: '拱', sh: 'one', mul: 1 }, { n: '筑土', sh: 'self', cd: 3, d: '嘲讽，身上一层盾。', ok: (X, u) => !u.st.taunt, fx(X, u) { X.addSt(u, u, 'taunt', 2); X.shield(u, u, u.maxhp * .22); } }, { n: '土墙', sh: 'allies', d: '全队各得一层盾。', fx(X, u, ts) { for (const p of ts) X.shield(u, p, u.maxhp * .14); } }] },
  jufu: { ty: 'she', spd: 104, tal: { n: '善投', d: '普攻有三成机会再投一块。' },
    mv: [{ n: '投石', sh: 'one', d: '投一块石头，三成机会再投一块。', fx(X, u, ts) { X.hit(u, ts[0], .95); if (X.R() < .3) X.hit(u, ts[0], .7); } }, { n: '连投', sh: 'rand', cd: 2, d: '随机投三块，每块 0.6 倍。', fx(X, u) { for (let i = 0; i < 3; i++) { const L = X.foes(u); if (!L.length) break; X.hit(u, L[Math.floor(X.R() * L.length)], .6); } } }, { n: '巨石', sh: 'all', mul: .7, d: '一块巨石砸下去，敌方全体受伤。' }] },
  manman: { ty: 'fu', spd: 108, tal: { n: '比翼', d: '开场给站在它正前面的队友一层盾。', start(X, u) { const p = X.pals(u).find(v => v.col === u.col && v.row < u.row); if (p) X.shield(u, p, u.maxhp * .3); } },
    mv: [{ n: '啄', sh: 'one', mul: .85 }, { n: '比翼飞', sh: 'allies', cd: 3, d: '全队攻击提高。', fx(X, u, ts) { for (const p of ts) X.addSt(u, p, 'up', 2); } }, { n: '相得', sh: 'allies', d: '全队怒气各加 25。', fx(X, u, ts) { for (const p of ts) if (p !== u) X.addRage(p, 25); } }] },
  tiangou: { ty: 'zhan', spd: 110, tal: { n: '御凶', d: '打首领和带盾的敌人，伤害多两成。', dmg: (a, d) => d.shield > 0 || d.boss ? 1.2 : 1 },
    mv: [{ n: '咬', sh: 'one', mul: 1.1 }, { n: '榴榴', sh: 'row', cd: 2, mul: .75, d: '横扫一排。' }, { n: '吞月', sh: 'one', mul: 2.3, d: '一口重咬。' }] },
  jingwei: { ty: 'she', spd: 112, tal: { n: '填海', d: '每放一次大招，之后的伤害永久多一成。', dmg: a => 1 + (a.f.fill || 0) * .1 },
    mv: [{ n: '衔石', sh: 'one', mul: 1 }, { n: '投木石', sh: 'col', cd: 2, mul: .9, d: '贯穿一整列。' }, { n: '填海', sh: 'all', d: '木石如雨，敌方全体受伤。', fx(X, u, ts) { for (const d of ts) X.hit(u, d, .75, { ult: 1 }); u.f.fill = (u.f.fill || 0) + 1; } }] },
  huashe: { ty: 'kong', spd: 100, tal: { n: '见则大水', d: '开场让对面全体冰冻一回合。', start(X, u) { for (const d of X.foes(u)) X.addSt(u, d, 'frz', 1); } },
    mv: [{ n: '水箭', sh: 'one', mul: .9, add: { frz: 1 } }, { n: '叱呼', sh: 'row', cd: 3, mul: .65, add: { frz: 2 }, d: '大水冲过一排，全部冰冻。' }, { n: '大水', sh: 'all', d: '敌方全体受伤，出手全部推后。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .6, { ult: 1 }); X.push(d, .5); } } }] },
});
// 没写说明的招，照范围和效果自动写一句
for (const k in KITS) for (const m of KITS[k].mv) if (!m.d) m.d = SHAPES[m.sh] + (m.mul ? ' ' + m.mul + ' 倍' : '') + (m.add ? '，' + Object.keys(m.add).map(s => ST3[s][2].split('：')[0]).join('、') : '') + '。';
