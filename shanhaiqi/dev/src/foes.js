/* ================= 敌人：各路妖物 =================
   主角团是山海经异兽，打的是山野里各种各样的东西：野兽成精、尸鬼、毒物、山精。
   画法：五个身架子（四足、人形、鸟、蛇、一团），换颜色、换头、换零件，凑出不同的妖物。
   坐标规矩和异兽一样：脚踩 y=30，脸朝右；s.atk 出招、s.fx 挨打变色、s.st 眩晕。 */
const MK = 'rgba(238,228,204,.6)';   // 妖纹：关节上一道发白的卷（我方是朱卷）
const YQ = { down: '#4a3a5a', burn: '#c8421e', frz: '#3f8aa8', psn: '#5a8a2a', brk: '#8a6a2a', stun: '#6a4aa8', '': '#4a3a5a' };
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
    shadow(0, 30, 30 * (P.big || 1), 5); c.save(); c.translate(a * 8, 0); if (P.big) { c.translate(0, 30); c.scale(P.big, P.big); c.translate(0, -30); }
    if (P.tail === 2) { brushP(cPts(-22, -4, -34, -4, -39, 10 + br, -35, 21, 10), W_TAPER(3.6, 1.6), D); for (let i = 0; i < 4; i++) tuft(-35, 21, 1.1 + i * .35, 8, 2.8, P.tailC || D, .1); }
    else if (P.tail === 9) { }
    else if (P.tail === 1) for (let i = 0; i < 4; i++) brushP(qPts(-22, -2, -34, -10 + i * 3 + br, -40, -18 + i * 5, 8), W_PLUME(8), i % 2 ? D : M);
    else brushP(cPts(-22, 0, -32, 4, -40, -8 + br * 2, -36, -18, 10), W_TAPER(3, 1), D);
    leg(-16, 8, -20, 19, -17, 29, 6, D); leg(12, 8, 10 - a * 4, 19, 13 - a * 6, 29, 6, D);
    blob([-24, 0, -25, -12, -8, -16 + br, 4, -15 + br, 16, -17, 24, -10, 22, 0, 21, 10, 10, 13, 0, 13, -10, 14, -18, 14, -22, 10, -24, 6, -24, 3, -24, 0], lgrad(0, -16, 0, 14, [[0, L], [.5, M], [1, D]]));
    brushP(qPts(-14, 12.6, -2, 14.6, 10, 12.4, 8), W_LEAF(1.3), 'rgba(240,230,210,.4)'); brushP(qPts(2, -13, -2, -2, 3, 9, 8), W_LEAF(1.3), 'rgba(16,10,8,.4)');
    if (P.stripe) for (const [x, l, k] of [[-18, 18, -.3], [-11, 21, -.15], [-4, 20, 0], [3, 19, .1], [10, 16, .25]]) brushP(qPts(x, -15 + br, x + k * 8 - 2, -15 + l * .5, x + k * 9, -15 + l, 8), W_LEAF(2.8), P.stripe);
    if (P.wool) { c.strokeStyle = P.wool; c.lineWidth = 1.1; for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-18 + i * 6 + (j % 2) * 3, -9 + j * 7 + br * .5, 3, .3, 3.4); c.stroke(); } }
    if (P.spots) for (const [x, y, r] of [[-14, -8, 2.2], [-6, -2, 1.7], [2, -9, 2], [8, 2, 1.6], [-18, 3, 1.5], [14, -7, 1.4]]) { c.fillStyle = P.spots; c.beginPath(); c.arc(x, y + br * .5, r, 0, TAU); c.fill(); }
    yunqi(-15, 1, 4.6, 2.4, 1, MK, 1.3, 1.2); yunqi(13, -1, 4.2, 2.4, 1, MK, 1.2, 1.2);
    if (P.mane) for (let i = 0; i < 9; i++) tuft(18 - i * 4.4, -15 + br, -1.9 - i * .06, 9 + (i % 2) * 3, 3, D, .1);
    leg(-20, 8, -15, 19, -21 + a * 3, 29.5, 7.5, M); leg(16, 8, 20 + a * 5, 18, 17 + a * 10, 29.5 - a * 6, 7, M); claws(-20 + a * 3, 29, .8); claws(18 + a * 10, 29 - a * 6, .8);
    const hx = 26 + a * 5, hy = -14 + br * .6 + a * 2;
    const head = () => {
    brushP(qPts(16, -10, 22, -14, hx, hy, 6), W_TAPER(18, 13), M);
    if (P.horns) for (let i = P.horns - 1; i >= 0; i--) { const o = i < 2 ? 0 : 1, sd = i % 2 ? 1 : -1; brushP(qPts(hx - 1 + sd * 3 - o * 4, hy - 8, hx + sd * 8 - o * 8, hy - 17 - o * 3, hx + sd * 4 + 7 - o * 10, hy - 25 - o * 4, 8), W_TAPER(3.8, .5), lgrad(hx, hy - 8, hx, hy - 28, [[0, '#8a7a62'], [.6, P.hornC || '#efe2c4'], [1, '#fffaf0']])); }
    for (const ex of [hx - 5, hx + 1]) { c.fillStyle = D; c.beginPath(); c.moveTo(ex - 3, hy - 7); c.lineTo(ex - 1, hy - 16 - (P.ear || 0)); c.lineTo(ex + 4, hy - 7); c.fill(); }
    c.fillStyle = lgrad(hx, hy - 10, hx, hy + 9, [[0, L], [1, M]]); c.beginPath(); c.moveTo(hx - 8, hy + 2); c.bezierCurveTo(hx - 8, hy - 10, hx + 4, hy - 11, hx + 8, hy - 6); c.bezierCurveTo(hx + 12, hy - 3, hx + sn, hy - 1, hx + sn + 3, hy + 2); c.bezierCurveTo(hx + sn, hy + 7, hx + 6, hy + 9, hx, hy + 8); c.bezierCurveTo(hx - 5, hy + 8, hx - 8, hy + 6, hx - 8, hy + 2); c.fill();
    c.fillStyle = '#5a0f0a'; c.beginPath(); c.moveTo(hx + sn + 2, hy + 3); c.lineTo(hx + 5, hy + 4.5); c.lineTo(hx + sn - 2, hy + 7 + a * 3); c.fill();
    c.fillStyle = '#f4ecd9'; for (let i = 0; i < 3; i++) { const tx = hx + 7 + i * (sn - 6) / 3; c.beginPath(); c.moveTo(tx - 1, hy + 4); c.lineTo(tx + 1, hy + 4); c.lineTo(tx, hy + 6.6); c.fill(); }
    if (P.tusk) brushP(qPts(hx + sn - 4, hy + 5, hx + sn, hy + 2, hx + sn - 1, hy - 6, 6), W_TAPER(3.4, .5), '#f4ecd9');
    c.fillStyle = '#140a08'; c.beginPath(); c.arc(hx + sn + 2.4, hy + 1, 1.5, 0, TAU); c.fill();
    if (!P.noEye) eyeAlmond(hx + 4, hy - 3, 3.2, 1.6, .2, s.st ? '#c8b8a8' : (P.eye || '#f0c030'), '#140806', true); brushP(qPts(hx - 2, hy - 6, hx + 4, hy - 6.6, hx + 9, hy - 3.6, 5), W_TAPER(2.2, .7), D);
    if (P.nhorn) brushP(qPts(hx + sn - 2, hy - 2, hx + sn, hy - 11, hx + sn + 6, hy - 16, 6), W_TAPER(5.4, .5), lgrad(hx + sn, hy - 2, hx + sn + 6, hy - 16, [[0, '#8a7a62'], [1, '#fffaf0']]));
    if (P.horn1) brushP(qPts(hx + 1, hy - 9, hx + 4, hy - 25, hx + 17, hy - 28, 8), W_TAPER(5.4, .5), lgrad(hx, hy - 9, hx + 17, hy - 28, [[0, '#3a3a44'], [1, '#d8d8e0']]));
    if (P.beak) { c.fillStyle = P.beak; c.beginPath(); c.moveTo(hx + sn - 4, hy - 2.4); c.lineTo(hx + sn + 8, hy + 2 + a * 2); c.lineTo(hx + sn - 4, hy + 6.4); c.fill(); }
    if (P.face) { c.fillStyle = lgrad(hx - 2, hy - 9, hx + 12, hy + 9, [[0, '#f6e6c8'], [1, '#d4b488']]); c.beginPath(); c.ellipse(hx + 5, hy, 7.6, 8.8, .1, 0, TAU); c.fill();
      for (const ex of [hx + 2.4, hx + 8.4]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, hy - 1.6, 2.2, s.st ? .4 : 1.2, 0, 0, TAU); c.fill(); if (!s.st) { c.fillStyle = P.eye || '#7a1a10'; c.beginPath(); c.arc(ex + .3, hy - 1.6, 1, 0, TAU); c.fill(); } }
      brushP(qPts(hx - .4, hy - 4, hx + 2.4, hy - 5.4, hx + 4.6, hy - 3.8, 4), W_LEAF(1.3), '#1c120c'); brushP(qPts(hx + 6.4, hy - 4, hx + 8.6, hy - 5.4, hx + 11.4, hy - 3.6, 4), W_LEAF(1.3), '#1c120c');
      brushP(qPts(hx + 2.6, hy + 4.4, hx + 5.6, hy + 5.6 + a * 2.4, hx + 9, hy + 4.2, 5), W_LEAF(1.2 + a * 2.4), '#8a1c10'); }
    if (P.earSnake) for (const [x0, col] of [[hx - 5, '#4a9a88'], [hx + 2, '#4a9a88']]) SNK(cPts(x0, hy - 8, x0 - 5, hy - 2, x0 - 1, hy + 4 + Math.sin(t * 3 + x0) * 1.5, x0 - 5, hy + 9, 8), col);
    if (P.fire) { glow(hx + sn + 8, hy + 4, 10 + a * 8, 'rgba(255,150,60,.7)'); for (let i = 0; i < 4; i++) tuft(hx + sn + 2, hy + 4.4, -.1 + (i - 1.5) * .28 + Math.sin(t * 8 + i) * .12, 9 + (i % 2) * 5 + a * 12, 3.6, i % 2 ? '#fff0c0' : '#f08a2a', .1); }
    }; head(); if (P.head2) { c.save(); c.translate(-2, 0); c.scale(-1, 1); head(); c.restore(); }
    if (P.flame) { glow(-6, -22, 16, 'rgba(240,120,50,.5)'); for (let i = 0; i < 6; i++) tuft(-18 + i * 6, -15, -1.57 + Math.sin(t * 5 + i) * .3, 10 + (i % 2) * 5, 4, i % 2 ? '#f2b25a' : '#de5d3e', .1); }
    if (P.extra) P.extra(s, t, a); c.restore(); if (s.st) stunStars(hx, hy - 24, t);
  },
  // 人形：僵尸、山魈、纸人、白骨、水鬼
  man(P, s, t) {
    const a = s.atk || 0, hop = P.hop ? -Math.abs(Math.sin(t * 3)) * 4 : 0, sw = Math.sin(t * 2) * 1.2, R1 = FX(s, P.c1, '#a04030'), R2 = FX(s, P.c2, '#e09a80'), SK = FX(s, P.skin || '#cfd8c8', '#f0b0a0'), ay = -15 + sw * .3, hx = 1 + a * 2, hy = -30 + sw * .4, HX0 = hx, SC = P.snakesC || ['#4a9a88', '#c8402a', '#5a1810'], NL = P.leg1 || P.fishTail || P.wisp || P.feetUp;
    shadow(0, 30, 22 * (P.big || 1), 4.5); c.save(); c.translate(a * 8, hop); if (P.big || P.kx) { c.translate(0, 30); c.scale(P.kx || P.big, P.ky || P.big); c.translate(0, -30); }
    if (P.hair) for (let i = 0; i < 8; i++) tuft(hx - 6 + i * 1.6, hy - 4, 1.9 - i * .1 + Math.sin(t * 2 + i) * .06, 30 - Math.abs(i - 4) * 2, 4, P.hair, .08);
    if (P.wings) for (const sd of [-1, 1]) { c.save(); c.scale(sd, 1); featherFan(-5, -14, -2.2 - Math.sin(t * 3) * .12 - a * .3, -.75, 5, 32, 8.5, P.wings); c.restore(); }
    if (P.ride) for (const sd of [-1, 1]) { const dp = cPts(sd * 2, 27, sd * 18, 18, sd * 30, 34, sd * 44, 17 + Math.sin(t * 2 + sd) * 2, 12), ex = sd * 46, ey = 15 + Math.sin(t * 2 + sd) * 2; brushP(dp, u => 10 - u * 4, P.ride[0]); brushP(dp, u => 7 - u * 3, P.ride[1]); for (let i = 2; i < 11; i += 2) tuft(dp[i][0], dp[i][1] - 3, -1.57, 5, 2.4, P.ride[2], .1); c.fillStyle = P.ride[1]; c.beginPath(); c.ellipse(ex, ey, 6, 4.4, sd * -.3, 0, TAU); c.fill(); for (const o of [-2, 2]) brushP(qPts(ex + o, ey - 3, ex + o - sd * 2, ey - 9, ex + o + sd * 2, ey - 12, 4), W_TAPER(1.8, .4), '#efe2c4'); c.fillStyle = '#f8d040'; c.beginPath(); c.arc(ex + sd * 2, ey - 1, 1.2, 0, TAU); c.fill(); brushP(qPts(ex + sd * 5, ey + 1, ex + sd * 11, ey + 4, ex + sd * 14, ey + 1 + Math.sin(t * 3) * 2, 5), W_TAPER(1.1, .3), P.ride[2]); }
    if (P.shield) { c.fillStyle = '#2a1c10'; c.beginPath(); c.ellipse(-15, -4 - a * 4, 11.5, 16.5, -.12, 0, TAU); c.fill(); c.fillStyle = lgrad(-24, -18, -6, 10, [[0, '#b8863a'], [1, '#6a4418']]); c.beginPath(); c.ellipse(-15, -4 - a * 4, 10, 15, -.12, 0, TAU); c.fill(); yunqi(-15, -4 - a * 4, 5, -1.2, 1, 'rgba(240,214,140,.9)', 1.6, 1.2); }
    if (P.fishTail) { const tp = cPts(0, 2, 8, 16, -4, 28, -24, 25, 12), tc = P.fishTail; brushP(tp, u => 14 - u * 9, R1); brushP(tp, u => 11.6 - u * 8, lgrad(0, 2, -24, 28, [[0, R2], [1, tc]])); for (let i = 2; i < 11; i += 2) band(tp, i, (11.6 - i / 12 * 8) / 2 - .6, 1.1, 'rgba(240,250,240,.4)'); for (const an of [2.5, 3.6]) brushP(qPts(-24, 25, -24 + Math.cos(an) * 8, 25 + Math.sin(an) * 8, -24 + Math.cos(an) * 15, 25 + Math.sin(an) * 12 + Math.sin(t * 3) * 1.5, 6), W_PLUME(7), tc); }
    else if (P.wisp) { for (let i = 0; i < 5; i++) tuft(-9 + i * 4.6, 3, 1.57 + (i - 2) * .16 + Math.sin(t * 2 + i) * .2, 27 - Math.abs(i - 2) * 4, 8, i % 2 ? R1 : R2, .25); }
    else if (P.feetUp) { for (const sd of [-1, 1]) { brushP(cPts(sd * 7, 8, sd * 32, 12, sd * 27, -40, sd * 5, -42 + sw * .4, 12), W_TAPER(7, 4.4), sd < 0 ? R1 : R2); c.fillStyle = '#2a201a'; c.beginPath(); c.ellipse(sd * 3.4, -43 + sw * .4, 5.4, 2.2, 0, 0, TAU); c.fill(); } blob([-11, 2, -14, 14, -12, 26, 0, 30, 12, 26, 14, 14, 11, 2, 6, 0, -6, 0, -11, 2], lgrad(0, 0, 0, 30, [[0, R2], [1, R1]])); }
    else if (P.leg1) { brushP(qPts(0, 4, 2, 18, 0, 29, 8), W_TAPER(9, 5), R1); c.fillStyle = '#2a201a'; c.beginPath(); c.ellipse(2, 29.5, 6, 2.2, 0, 0, TAU); c.fill(); }
    else if (P.bone) for (const x of [-5, 5]) brushP(qPts(x, 6, x + 1, 18, x, 29, 6), W_TAPER(3, 2.4), SK);
    else if (P.cross) { for (const [x0, x1, col] of [[-6, 9, R1], [6, -9, R2]]) { brushP(qPts(x0, 4, x1 * .6, 17, x1, 28, 8), W_TAPER(7.5, 4.6), col); c.fillStyle = '#2a201a'; c.beginPath(); c.ellipse(x1 + 1.5, 29.4, 5, 2.2, 0, 0, TAU); c.fill(); } }
    else blob([-12, 2, -14, 14, -15, 24, -13, 30, -6, 31, 6, 31, 13, 30, 15, 24, 14, 14, 12, 2, 6, 0, -6, 0, -12, 2], lgrad(0, 0, 0, 30, [[0, R2], [1, R1]]));
    if (P.bone) { c.strokeStyle = SK; c.lineWidth = 2.2; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(0, -14 + i * 5, 9 - i * .8, 2.6, 0, 0, TAU); c.stroke(); } brushP(qPts(0, -20, 1, -8, 0, 6, 6), W_TAPER(3, 3), SK); }
    else { blob([-11, 4, -13, -8, -10, -20 + sw * .3, 0, -22 + sw * .3, 10, -20, 13, -8, 11, 4, 6, 6, -6, 6, -11, 4], lgrad(0, -22, 0, 6, [[0, R2], [1, R1]])); if (P.sash) { c.fillStyle = P.sash; c.fillRect(-11, -2, 22, 3.4); } if (P.trim) brushP(qPts(0, -21, 2, -8, 0, 5, 6), W_TAPER(2.4, 2.4), P.trim); else yunqi(1, -9, 4.2, 2.4, 1, MK, 1.2, 1.2); brushP(qPts(-5, -21, 0, -15, 6, -21, 5), W_LEAF(1.6), 'rgba(0,0,0,.35)'); if (!NL) { brushP(qPts(-13, 25, 0, 28, 14, 25, 8), W_LEAF(1.8), 'rgba(0,0,0,.28)'); brushP(qPts(-4, 8, -6, 18, -5, 29, 6), W_LEAF(1.2), 'rgba(0,0,0,.22)'); brushP(qPts(5, 8, 7, 18, 6, 29, 6), W_LEAF(1.2), 'rgba(0,0,0,.22)'); } }
    if (P.hole) { c.fillStyle = '#2a1c14'; c.beginPath(); c.ellipse(1, -9, 5.6, 6.6, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(214,190,150,.95)'; c.beginPath(); c.ellipse(1.4, -8.6, 3.8, 4.8, 0, 0, TAU); c.fill(); }
    if (P.noHead) ovl(0, -21, 5, 2.2, 0, '#5a1810'); if (P.noHead && !P.noFace) { for (const ex of [-4.5, 5]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, -13, 3, s.st ? .5 : 2, 0, 0, TAU); c.fill(); if (!s.st) { c.fillStyle = '#c8281a'; c.beginPath(); c.arc(ex + .4, -13, 1.3, 0, TAU); c.fill(); } brushP(qPts(ex - 3.4, -16, ex, -17.4, ex + 3.4, -15.6, 4), W_LEAF(1.6), '#1c120c'); } c.fillStyle = '#5a0f0a'; c.beginPath(); c.moveTo(-5, -3); c.quadraticCurveTo(0.5, -1 + a * 6, 6, -3); c.quadraticCurveTo(0.5, -4.4, -5, -3); c.fill(); }
    if (P.furry) for (let i = 0; i < 18; i++) tuft(-11 + (i * 7 % 23), -18 + (i * 11 % 44), 1.4 + (i % 3) * .2, 6, 2.4, P.furry, .15);
    const aw = P.bone ? 2.6 : 6.5, aw2 = P.bone ? 2 : 4.5, ac = P.bone ? SK : R2, weap = (x, y, an, wk = P.weap) => { c.save(); c.translate(x, y); c.rotate(an); c.fillStyle = '#5a3c20'; c.fillRect(-1.2, -34, 2.4, 44); if (wk === 'staff') { c.fillStyle = '#8a5a2a'; c.beginPath(); c.arc(0, -36, 3.6, 0, TAU); c.fill(); } else if (wk === 'spear') { c.fillStyle = '#d8d4c8'; c.beginPath(); c.moveTo(0, -48); c.lineTo(4, -36); c.lineTo(0, -32); c.lineTo(-4, -36); c.fill(); for (let i = 0; i < 3; i++) tuft(0, -32, 1.2 + i * .4, 7, 2.2, '#c8281a', .1); } else if (wk === 'axe') { c.fillStyle = lgrad(0, -36, 14, -22, [[0, '#f0ece0'], [1, '#8a867a']]); c.beginPath(); c.moveTo(1, -34); c.quadraticCurveTo(16, -38, 15, -22); c.quadraticCurveTo(8, -24, 1, -22); c.closePath(); c.fill(); c.strokeStyle = '#c9a24b'; c.lineWidth = 1; c.stroke(); } else { c.fillStyle = lgrad(-2, -34, 2, -10, [[0, '#f4f0e4'], [1, '#a8a498']]); c.beginPath(); c.moveTo(0, -38); c.lineTo(2.6, -30); c.lineTo(2.2, -8); c.lineTo(-2.2, -8); c.lineTo(-2.6, -30); c.fill(); c.fillStyle = '#c9a24b'; c.fillRect(-4.4, -9, 8.8, 2.2); } c.restore(); };
    if (P.xarms) for (const [sd, ex, ey, wk] of [[-1, -25, -22, 'axe'], [1, 27, -24, 'spear'], [-1, -29, -2, 'sword']]) { const X2 = ex - a * sd * 3, Y2 = ey - a * 5; brushP(qPts(sd * 9, ay, sd * 20, ay + (ey + 15) * .3, X2, Y2, 6), W_TAPER(aw, aw2), R1); weap(X2, Y2, sd * .55 + a * .3, wk); c.fillStyle = SK; c.beginPath(); c.arc(X2, Y2, 2.6, 0, TAU); c.fill(); }
    if (P.noArms || P.bound) { if (P.bound) { for (const y of [-14, -8, -2]) brushP(qPts(-12, y, 0, y + 2.6, 12, y, 6), () => 1.7, '#c8a86a'); c.strokeStyle = '#5a544e'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(7, 27.4, 6.4, 2.6, 0, 0, TAU); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(15 + i * 4.4, 28.4 + (i % 2), 2, 0, TAU); c.stroke(); } } }
    else if (P.arm === 1) { for (const o of [0, 4]) { brushP(qPts(6, ay + o, 16 + a * 4, ay + o - 1, 26 + a * 8, ay + o + 1, 6), W_TAPER(aw, aw2), o ? ac : (P.bone ? SK : R1)); c.fillStyle = SK; c.beginPath(); c.arc(28 + a * 8, ay + o + 1, 2.6, 0, TAU); c.fill(); } }
    else if (P.arm === 2) { brushP(qPts(-8, ay, -18, ay - 12 - a * 6, -14, ay - 26 - a * 6, 6), W_TAPER(aw, aw2), R1); brushP(qPts(8, ay, 18, ay - 12 - a * 6, 16 + a * 6, ay - 26 - a * 4, 6), W_TAPER(aw, aw2), ac); }
    else if (P.arm === 3) { for (const [x0, x1, y1, col] of [[-9, -20 + a * 4, 27, R1], [9, 30 + a * 16, 25 - a * 22, ac]]) { brushP(qPts(x0, ay, x0 * 2.2 + (x0 > 0 ? a * 8 : 0), ay + 14 - (x0 > 0 ? a * 10 : 0), x1, y1, 8), W_TAPER(aw, aw2 - 1), col); c.fillStyle = SK; c.beginPath(); c.arc(x1 + 1, y1 + 1, 3, 0, TAU); c.fill(); } }
    else { if (!P.oneArm) brushP(qPts(-9, ay, -15, ay + 10, -12 + a * 4, ay + 20, 6), W_TAPER(aw, aw2), R1); if (P.weap) weap(14 + a * 14, ay + 18 - a * 16, .25 + a * .9); brushP(qPts(9, ay, 16 + a * 6, ay + 8 - a * 6, 14 + a * 14, ay + 18 - a * 16, 6), W_TAPER(aw, aw2), ac); c.fillStyle = SK; c.beginPath(); c.arc(14 + a * 14, ay + 18 - a * 16, 2.8, 0, TAU); c.fill();
      if (P.snakes) { SNK(cPts(14 + a * 14, ay + 18 - a * 16, 24 + a * 14, ay + 8 - a * 16, 18 + a * 18, ay + 28 - a * 12, 28 + a * 20, ay + 24 + Math.sin(t * 3) * 2 - a * 14, 10), SC[0]); SNK(cPts(-12 + a * 4, ay + 20, -22, ay + 10, -16, ay + 30, -26, ay + 26 + Math.cos(t * 3) * 2, 10), SC[1], SC[2]); } }
    for (const hx of P.noHead ? [] : P.heads === 3 ? [HX0 - 12, HX0 + 13, HX0] : P.heads === 2 ? [HX0 - 7, HX0 + 8] : [HX0]) {
    if (P.tilt) { c.save(); c.translate(hx + 5, hy + 9); c.rotate(P.tilt); c.translate(-hx - 5, -hy - 9); }
    if (P.bigEars) for (const sd of [-1, 1]) { c.fillStyle = SK; c.beginPath(); c.ellipse(hx + sd * 9 + 1, hy + 9, 5, 15, sd * .1, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,120,100,.5)'; c.beginPath(); c.ellipse(hx + sd * 9 + 1, hy + 10, 2.6, 11, sd * .1, 0, TAU); c.fill(); c.fillStyle = SK; c.beginPath(); c.arc(hx + sd * 10 + 1, hy + 19, 3, 0, TAU); c.fill(); }
    c.fillStyle = P.headC || SK; c.beginPath(); c.ellipse(hx, hy, 8, 9.5, 0, 0, TAU); c.fill();
    if (P.dogHead) { for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(hx + sd * 5 - 3, hy - 6); c.lineTo(hx + sd * 7, hy - 18); c.lineTo(hx + sd * 5 + 3, hy - 7); c.fill(); } c.beginPath(); c.ellipse(hx + 8, hy + 2.6, 7.4, 4.6, .1, 0, TAU); c.fill(); c.fillStyle = '#140a08'; c.beginPath(); c.arc(hx + 14.4, hy + 1.4, 1.7, 0, TAU); c.fill(); }
    if (P.deep) for (const ex of [hx + .5, hx + 5]) { c.fillStyle = 'rgba(20,12,10,.6)'; c.beginPath(); c.ellipse(ex, hy - 1, 3.2, 3.2, 0, 0, TAU); c.fill(); }
    if (P.snakes) { SNK(cPts(hx - 7, hy, hx - 12, hy + 4, hx - 9, hy + 9, hx - 13, hy + 13, 8), SC[0]); SNK(cPts(hx + 8, hy, hx + 13, hy + 4, hx + 10, hy + 9, hx + 14, hy + 13, 8), SC[1], SC[2]); }
    if (P.bone) { c.fillStyle = '#1a1210'; for (const ex of [hx - 1, hx + 4.4]) { c.beginPath(); c.ellipse(ex, hy - 1, 2.2, 2.8, 0, 0, TAU); c.fill(); } c.fillRect(hx - 2, hy + 4.6, 8, 1.2); }
    else { c.fillStyle = s.st ? '#888' : (P.eye || '#c8281a'); for (const [ex, er, dy] of P.eyes === 4 ? [[hx + .5, 1.6, -2.4], [hx + 5, 1.5, -2.4], [hx + .5, 1.6, 1.2], [hx + 5, 1.5, 1.2]] : P.eyes === 1 ? [[hx + 2.8, 3.4, 0]] : P.eyes === 3 ? [[hx + .5, 1.8, 0], [hx + 5, 1.6, 0], [hx + 2.8, 1.7, -4.6]] : [[hx + .5, 1.8, 0], [hx + 5, 1.6, 0]]) { c.beginPath(); c.ellipse(ex, hy - 1 + dy, P.vEyes ? 1.2 : er, er > 3 ? 2.5 : P.vEyes ? 3.2 : 1.3, 0, 0, TAU); c.fill(); if (er > 3) { c.fillStyle = '#fff'; c.beginPath(); c.arc(ex - 1, hy - 1.8, .9, 0, TAU); c.fill(); } } brushP(qPts(hx, hy + 4.6, hx + 3, hy + 5.6 + a * 2, hx + 6, hy + 4.4, 5), W_LEAF(1.2 + a * 2), '#3a0c08');
      if (P.blush) { c.fillStyle = 'rgba(220,80,70,.75)'; c.beginPath(); c.arc(hx - 3.4, hy + 2.6, 2.2, 0, TAU); c.fill(); c.beginPath(); c.arc(hx + 6.4, hy + 2.6, 2, 0, TAU); c.fill(); } }
    if (P.hat === 1) { c.fillStyle = '#1a1614'; c.beginPath(); c.moveTo(hx - 11, hy - 6); c.lineTo(hx + 11, hy - 6); c.lineTo(hx + 7, hy - 13); c.lineTo(hx - 7, hy - 13); c.fill(); c.fillStyle = '#c8281a'; c.beginPath(); c.arc(hx, hy - 15, 3, 0, TAU); c.fill(); brushP(qPts(hx, hy - 15, hx - 8, hy - 13, hx - 13, hy - 6, 5), W_TAPER(2, .6), '#c8281a'); }
    if (P.lips) { c.fillStyle = '#b8483a'; c.beginPath(); c.ellipse(hx + 4, hy + 5.6, 6.6, 2.8 + a * 1.6, 0, 0, TAU); c.fill(); c.strokeStyle = '#5a1810'; c.lineWidth = .9; c.beginPath(); c.moveTo(hx - 2.4, hy + 5.2); c.quadraticCurveTo(hx + 4, hy + 7.6 + a * 2, hx + 10.4, hy + 5); c.stroke(); }
    if (P.blackTeeth) { c.fillStyle = '#0e0c0c'; c.fillRect(hx + .2, hy + 3.8, 6, 2.4); c.fillStyle = SK; for (const x of [hx + 2.2, hx + 4.2]) c.fillRect(x, hy + 3.8, .5, 2.4); }
    if (P.tusk) for (const dx of [0, 4.4]) brushP(qPts(hx + dx, hy + 5, hx + dx - 1, hy + 13, hx + dx + 2, hy + 20 + a * 3, 6), W_TAPER(2.8, .4), '#fffaf0');
    if (P.guan) { c.fillStyle = '#1a1614'; c.beginPath(); c.moveTo(hx - 6, hy - 7.6); c.quadraticCurveTo(hx + 1, hy - 18, hx + 7, hy - 7.6); c.fill(); c.fillRect(hx - 8.5, hy - 9, 18, 2.2); c.fillStyle = '#c9a24b'; c.fillRect(hx - 10, hy - 13, 21, 1.2); }
    if (P.fu) { c.fillStyle = '#f0d58c'; c.fillRect(hx - 1.5, hy - 8, 6, 15); brushP(qPts(hx + 1.5, hy - 6, hx + 3, hy, hx + 1, hy + 5, 5), W_TAPER(1.2, .5), '#c8281a'); }
    if (P.horn) for (const o of [-5, 6]) brushP(qPts(hx + o, hy - 7, hx + o * 1.4, hy - 14, hx + o * 1.1, hy - 19, 5), W_TAPER(3, .5), P.horn);
    if (P.tilt) c.restore();
    }
    if (P.swarm) for (let i = 0; i < 8; i++) { const an = t * 2.2 + i * .85, bx2 = Math.cos(an) * (20 + (i % 3) * 5), by2 = -20 + Math.sin(an * 1.3) * 17 + (i % 2) * 8; c.fillStyle = 'rgba(240,240,230,.75)'; c.beginPath(); c.ellipse(bx2 - 1, by2 - 2.2, 2.8, 1.3, -.4, 0, TAU); c.fill(); c.fillStyle = '#e8b030'; c.beginPath(); c.ellipse(bx2, by2, 2.7, 1.9, 0, 0, TAU); c.fill(); c.fillStyle = '#1a1210'; c.fillRect(bx2 - 1, by2 - 1.8, 1.2, 3.6); }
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
    shadow(-2, 30, 30 * (P.big || 1), 5); c.save(); if (P.big) { c.translate(0, 30); c.scale(P.big, P.big); c.translate(0, -30); }
    const p = [].concat(cPts(-40, 18, -44, 30, -20, 33, 0, 28, 10), cPts(0, 28, 18, 24, 22, 10, 6, 6, 8).slice(1), cPts(6, 6, -10, 2, -14, -12 + sw * .4, 2, -22 + sw * .6, 8).slice(1), cPts(2, -22 + sw * .6, 10, -28 + sw, 14 + a * 8, -30 + sw - a * 2, 20 + a * 12, -28 + sw, 6).slice(1));
    const wf = u => u < .1 ? 2 + u * 80 : 10 + Math.sin(u * Math.PI) * 4 - (u > .85 ? (u - .85) * 20 : 0), [hx, hy] = p[p.length - 1];
    if (P.legs) for (const i of [7, 13]) { const [x, y] = p[i]; leg(x, y, x + 4, y + 4, x + 2, 30, 4.4, D); }
    brushP(p, u => wf(u) + 2.6, D); brushP(p, wf, M);
    if (P.bands) for (let i = 2; i < p.length - 2; i += 2) band(p, i, wf(i / p.length) / 2 - .6, 2.8, P.bands[(i >> 1) % P.bands.length]);
    for (let i = 4; i < p.length - 3; i += 3) { c.fillStyle = P.band || D; c.beginPath(); c.arc(p[i][0], p[i][1], wf(i / p.length) * .28, 0, TAU); c.fill(); }
    brushP(p.slice(3, p.length - 3).map(([x, y]) => [x, y + 2.4]), () => 1.8, 'rgba(244,236,210,.38)');
    if (P.wings) for (const i of [21, 25]) { const [x, y] = p[i], ST = [[0, D], [.6, M], [1, '#f4e6c0']], fl = Math.sin(t * 5 + i) * .2; featherFan(x, y, -2.25 - fl, -.6, 4, 21 - (i - 21), 6.5, ST); featherFan(x, y, -.9 + fl, .6, 4, 21 - (i - 21), 6.5, ST); }
    if (P.hood) { c.fillStyle = D; c.beginPath(); c.ellipse(hx - 6, hy + 2, 9, 13, .2, 0, TAU); c.fill(); }
    c.fillStyle = M; c.beginPath(); c.ellipse(hx + 2, hy, 9, 6.5, -.1, 0, TAU); c.fill();
    if (P.horn) for (const o of [-2, 3]) brushP(qPts(hx + o, hy - 5, hx + o - 3, hy - 13, hx + o + 3, hy - 18, 5), W_TAPER(2.6, .4), P.horn);
    if (P.beast) { for (const o of [-3, 3]) { c.fillStyle = D; c.beginPath(); c.moveTo(hx + o - 3, hy - 4); c.lineTo(hx + o - 1, hy - 14); c.lineTo(hx + o + 3, hy - 5); c.fill(); } c.fillStyle = M; c.beginPath(); c.ellipse(hx + 9, hy + 1, 6, 4, 0, 0, TAU); c.fill(); c.fillStyle = '#140a08'; c.beginPath(); c.arc(hx + 14, hy, 1.5, 0, TAU); c.fill(); for (let i = 0; i < 5; i++) tuft(hx - 5, hy - 3 + i * 2, Math.PI + .3 - i * .12, 9, 3, D, .1); }
    if (P.tusks) for (const dy of [0, 4]) brushP(qPts(hx + 7, hy + 2 + dy, hx + 17, hy + 7 + dy, hx + 24 + a * 4, hy - 3 + dy, 6), W_TAPER(3.4, .5), '#fffaf0');
    c.fillStyle = '#5a0f0a'; c.beginPath(); c.moveTo(hx + 10, hy + 1); c.lineTo(hx + 2, hy + 2); c.lineTo(hx + 9, hy + 5 + a * 4); c.fill(); c.fillStyle = '#f4ecd9'; c.beginPath(); c.moveTo(hx + 7, hy + 1.6); c.lineTo(hx + 8.6, hy + 1.6); c.lineTo(hx + 7.8, hy + 5); c.fill();
    brushP(qPts(hx + 10, hy + 3, hx + 16, hy + 4 + Math.sin(t * 9) * 2, hx + 20, hy + 2, 5), W_TAPER(1.2, .3), '#c8281a');
    eyeAlmond(hx + 3, hy - 2, 2.8, 1.4, 0, s.st ? '#888' : (P.eye || '#f0c030'), '#140806', true);
    if (P.face) { for (let i = 0; i < 6; i++) tuft(hx - 3, hy - 5 + i * 2, Math.PI + .4 - i * .14, 13 - i, 3.2, '#1a1a24', .12); c.fillStyle = lgrad(hx - 4, hy - 7, hx + 9, hy + 7, [[0, '#f8ecd4'], [1, '#d8bc94']]); c.beginPath(); c.ellipse(hx + 3, hy - .4, 6.6, 6.8, 0, 0, TAU); c.fill(); c.fillStyle = s.st ? '#888' : '#1a1210'; for (const ex of [hx + 1.4, hx + 6]) { c.beginPath(); c.ellipse(ex, hy - 1.6, 1.3, 1, 0, 0, TAU); c.fill(); } brushP(qPts(hx + 1.4, hy + 2.6, hx + 3.8, hy + 3.6 + a * 2, hx + 6.4, hy + 2.4, 4), W_LEAF(1.1 + a * 2), '#a82a1c'); }
    c.restore(); if (s.st) stunStars(hx, hy - 16, t);
  },
  // 一团：蛤蟆、石怪、树精、蛛
  lump(P, s, t) {
    const a = s.atk || 0, br = Math.sin(t * 2.4) * 1.5, D = FX(s, P.c1, '#a04030'), M = FX(s, P.c2, '#e09a80'), L = P.c3 || M, w = P.w || 22, h = P.h || 22, ey = -h * .35 + br;
    shadow(0, 30, 28, 5); c.save(); c.translate(a * 8, -a * 10);
    if (P.kind === 'spider') for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) brushP(qPts(sd * 8, 10, sd * (16 + i * 5), 4 - i * 6 + Math.sin(t * 5 + i) * 1.5, sd * (22 + i * 6), 29, 8), W_TAPER(3.4, 1.2), D);
    if (P.kind === 'tree') { for (let i = 0; i < 5; i++) { const an = -2.4 + i * .42, L2 = 26 + (i % 2) * 8, ex = Math.cos(an) * L2, ey2 = -14 + Math.sin(an) * L2; brushP(qPts(0, -14, ex * .5, -14 + Math.sin(an) * L2 * .6, ex, ey2, 8), W_TAPER(5, 1.4), D); for (let j = 0; j < 4; j++) tuft(ex, ey2, an - .9 + j * .6, 9, 4.4, j % 2 ? '#4f8a4a' : '#7ab060', .2); } for (const x of [-10, 0, 10]) brushP(qPts(x, 18, x * 1.4, 26, x * 1.8, 30, 5), W_TAPER(5, 1.5), D); }
    if (P.kind === 'frog') for (const sd of [-1, 1]) { c.fillStyle = D; c.beginPath(); c.ellipse(sd * 17, 20, 9, 11, sd * .5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(sd * 22, 29, 8, 2.6, 0, 0, TAU); c.fill(); }
    if (P.kind === 'ghost') { for (let i = 0; i < 6; i++) tuft(-w * .8 + i * w * .32, 20, 1.57 + Math.sin(t * 2 + i) * .3, 13 + (i % 2) * 5, 7, i % 2 ? D : M, .25); c.globalAlpha = .88; }
    blob([-w, 14, -w - 2, 0, -w * .7, -h + br, 0, -h + br, w * .7, -h + br, w + 2, 0, w, 14, w * .8, 26, w * .3, 28, 0, 28, -w * .3, 28, -w * .8, 26, -w, 14], lgrad(0, -h, 0, 28, [[0, L], [.5, M], [1, D]]));
    c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.ellipse(-w * .3, -h * .5 + br, w * .42, h * .2, -.4, 0, TAU); c.fill(); if (P.kind !== 'tree') yunqi(-w * .5, 12, 4.8, 2.4, 1, MK, 1.3, 1.2);
    if (P.kind === 'rock') { c.strokeStyle = 'rgba(20,14,10,.55)'; c.lineWidth = 1.4; for (const [x0, y0, x1, y1] of [[-14, -10, -4, 6], [-4, 6, 8, 0], [8, 0, 14, 16], [-10, 14, -4, 6]]) { c.beginPath(); c.moveTo(x0, y0 + br); c.lineTo(x1, y1); c.stroke(); } for (let i = 0; i < 5; i++) tuft(-12 + i * 6, -h + 2 + br, -1.57 + (i - 2) * .2, 7, 3, '#5a8a4a', .1); }
    if (P.wart) for (let i = 0; i < 8; i++) { c.fillStyle = P.wart; c.beginPath(); c.arc(-14 + (i * 37 % 28), -8 + (i * 53 % 24), 1.6 + (i % 3) * .6, 0, TAU); c.fill(); }
    for (const sd of [-1, 1]) { if (P.kind === 'frog') { c.fillStyle = M; c.beginPath(); c.arc(sd * 9 + 3, -h + 1 + br, 6, 0, TAU); c.fill(); eyeRound(sd * 9 + 4, -h + br, 3.4, s.st ? '#888' : (P.eye || '#f0c030')); } else eyeAlmond(sd * 7 + 4, ey, 3.6, 2, sd * -.2, s.st ? '#888' : (P.eye || '#f0c030'), '#140806', true); }
    if (P.kind === 'spider') for (const [x, y] of [[-2, ey - 7], [10, ey - 7], [4, ey - 10]]) { c.fillStyle = P.eye || '#c8281a'; c.beginPath(); c.arc(x, y, 1.5, 0, TAU); c.fill(); }
    c.fillStyle = '#3a0c08'; c.beginPath(); c.moveTo(-6, ey + 9); c.quadraticCurveTo(4, ey + 13 + a * 8, 14, ey + 9); c.quadraticCurveTo(4, ey + 10, -6, ey + 9); c.fill();
    if (P.fang) { c.fillStyle = '#f4ecd9'; for (const x of [-2, 10]) { c.beginPath(); c.moveTo(x - 1.6, ey + 9.6); c.lineTo(x + 1.6, ey + 9.6); c.lineTo(x, ey + 15); c.fill(); } }
    c.restore(); if (s.st) stunStars(4, -h - 14, t);
  },
  // 九首的蛇：相柳
  hydra(P, s, t) {
    const a = s.atk || 0, D = FX(s, P.c1, '#a04030'), M = FX(s, P.c2, '#e09a80'), L = P.c3;
    shadow(0, 30, 46, 6.5); c.fillStyle = 'rgba(40,70,50,.35)'; c.beginPath(); c.ellipse(0, 30, 50, 7.5, 0, 0, TAU); c.fill();
    const body = [].concat(cPts(-46, 14, -54, 32, -10, 37, 14, 28, 12), cPts(14, 28, 40, 20, 38, 2, 10, 2, 10).slice(1), cPts(10, 2, -12, 2, -16, -8, -4, -14, 8).slice(1)), wf = u => u < .1 ? 3 + u * 110 : 14 + Math.sin(u * Math.PI) * 5;
    brushP(body, u => wf(u) + 3, D); brushP(body, wf, lgrad(-40, 30, 0, -14, [[0, D], [.5, M], [1, L]]));
    for (let i = 3; i < body.length - 2; i += 2) band(body, i, wf(i / body.length) / 2 - 1, 1.4, 'rgba(230,240,220,.3)');
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) { const u = i / 8, an = -2.8 + u * 2.45 + Math.sin(t * 1.6 + i) * .05, Ln = 36 + Math.sin(u * Math.PI) * 13 + (i % 2 ? 0 : a * 9), ex = -2 + Math.cos(an) * Ln, ey = -14 + Math.sin(an) * Ln, np = cPts(-3, -12, -3 + Math.cos(an) * Ln * .3 - 8 * (u - .5), -12 + Math.sin(an) * Ln * .4, ex - Math.cos(an) * 9 + Math.sin(t * 2 + i) * 2, ey - Math.sin(an) * 9, ex, ey, 10);
      brushP(np, v => 10 - v * 3.4, D); brushP(np, W_TAPER(7, 4.4), lgrad(-3, -12, ex, ey, [[0, M], [1, L]]));
      c.save(); c.translate(ex, ey); c.rotate(an); c.fillStyle = D; c.beginPath(); c.ellipse(3, 0, 8.6, 5.8, 0, 0, TAU); c.fill(); c.fillStyle = lgrad(-4, -4, 10, 4, [[0, L], [1, M]]); c.beginPath(); c.ellipse(3.4, -.4, 7.4, 4.7, 0, 0, TAU); c.fill(); c.fillStyle = '#5a0f0a'; c.beginPath(); c.moveTo(10.8, .6); c.lineTo(3, 1.6); c.lineTo(9.8, 3.4 + a * 3); c.fill(); c.fillStyle = s.st ? '#888' : '#f8d040'; c.beginPath(); c.ellipse(5, -1.7, 1.6, 1.2, 0, 0, TAU); c.fill(); c.fillStyle = '#140806'; c.beginPath(); c.ellipse(5.2, -1.7, .5, 1.1, 0, 0, TAU); c.fill(); brushP(qPts(10, 2, 15, 2.6 + Math.sin(t * 9 + i) * 1.6, 19, 1, 4), W_TAPER(1, .3), '#c8281a'); c.restore(); }
    if (s.st) stunStars(0, -66, t);
  },
  // 借猛兽、猿、鸟的骨架画的
  cat(P, s, t) { (P._f || (P._f = catRig(P)))(s, t); },
  ape(P, s, t) { (P._f || (P._f = apeRig(P)))(s, t); },
  rbird(P, s, t) { (P._f || (P._f = birdRig(P)))(s, t); },
  rbird2(P, s, t) { (P._f || (P._f = birdRig2(P)))(s, t); },
  // 人首蛇身：贰负、延维；P.dragon 是龙身（有足有鳍），P.drum 鼓腹：雷神
  naga(P, s, t) {
    const a = s.atk || 0, sw = Math.sin(t * 1.8) * 2, D = FX(s, P.c1, '#a04030'), M = FX(s, P.c2, '#e09a80'), L = P.c3, k = P.big || 1, R1 = FX(s, P.r1 || P.c1, '#a04030'), R2 = FX(s, P.r2 || P.c2, '#e09a80'), SK = FX(s, P.skin || '#e4cda4', '#f0b0a0');
    shadow(-4, 30, 42 * k, 6); c.save(); c.translate(a * 8, 0); if (k !== 1) { c.translate(0, 30); c.scale(k, k); c.translate(0, -30); }
    const p = [].concat(cPts(-48, 8, -56, 30, -22, 36, 2, 29, 12), cPts(2, 29, 26, 23, 30, 6, 12, 4, 10).slice(1), cPts(12, 4, -4, 2, -8, -8, 2, -13 + sw * .3, 8).slice(1)), n = p.length, wf = u => u < .12 ? 2 + u * 95 : 13.4 + Math.sin(u * Math.PI) * 4;
    if (P.dragon) for (const i of [8, 15]) { const [x, y] = p[i]; leg(x, y, x + 6, y + 5, x + 3, 30, 5.4, D); claws(x + 3, 29.6, .85); }
    brushP(p, u => wf(u) + 2.8, D); brushP(p, wf, lgrad(-44, 30, 6, -12, [[0, D], [.5, M], [1, L]]));
    for (let i = 3; i < n - 3; i += 2) band(p, i, wf(i / n) / 2 - 1, 1.3, P.scale || 'rgba(244,236,210,.32)');
    if (P.dragon) for (let i = 1; i < n - 5; i += 2) tuft(p[i][0], p[i][1] - wf(i / n) / 2 + 1.4, -1.57 + (i % 4 ? .35 : -.35), 7, 3, P.fin || L, .1);
    yunqi(-14, 31, 5, 2.4, 1, MK, 1.3, 1.2);
    const ty = -13 + sw * .3, hy = ty - 28;
    if (P.drum) { c.fillStyle = lgrad(-10, ty - 12, 16, ty + 14, [[0, L], [.6, M], [1, D]]); c.beginPath(); c.ellipse(3, ty + 1, 15 + a * 2.4, 14 + a * 2.4, 0, 0, TAU); c.fill(); c.strokeStyle = '#ecbc4c'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(3, ty + 1, 10 + a * 2, 9.4 + a * 2, 0, 0, TAU); c.stroke(); yunqi(3, ty + 1, 5, 2.4, 1, 'rgba(244,251,255,.9)', 1.5, 1.2); if (a > .3) glow(3, ty + 1, 26, `rgba(200,230,255,${a * .5})`); }
    blob([-8, ty + (P.drum ? -8 : 6), -10, ty - 8, -9, ty - 18, 2, ty - 21, 12, ty - 18, 14, ty - 8, 12, ty + (P.drum ? -8 : 6), 2, ty + (P.drum ? -6 : 8), -8, ty + (P.drum ? -8 : 6)], lgrad(0, ty - 21, 0, ty + 8, [[0, R2], [1, R1]]));
    brushP(qPts(-4, ty - 20, 2, ty - 14, 8, ty - 20, 5), W_LEAF(1.8), P.trim || 'rgba(0,0,0,.35)'); if (!P.drum) { c.fillStyle = P.sash || '#c9a24b'; c.fillRect(-9, ty + 2, 22, 3); }
    if (P.drum) for (const sd of [-1, 1]) { const X2 = 3 + sd * (13 - a * 7), Y2 = ty + 2 - a * 2; brushP(qPts(2 + sd * 10, ty - 15, 3 + sd * (22 - a * 4), ty - 8, X2, Y2, 6), W_TAPER(5.6, 4), sd < 0 ? R1 : R2); c.fillStyle = SK; c.beginPath(); c.arc(X2, Y2, 3, 0, TAU); c.fill(); }
    else { brushP(qPts(-7, ty - 15, -15, ty - 6, -11 + a * 4, ty + 3, 6), W_TAPER(5.6, 4), R1); c.fillStyle = SK; c.beginPath(); c.arc(-11 + a * 4, ty + 4, 2.8, 0, TAU); c.fill(); const ax = 21 + a * 13, ay = ty - 3 - a * 16;
      if (P.blade) { c.save(); c.translate(ax, ay); c.rotate(.5 + a * .8); c.fillStyle = lgrad(-2, -34, 2, -6, [[0, '#f4f0e4'], [1, '#a8a498']]); c.beginPath(); c.moveTo(0, -36); c.lineTo(2.8, -28); c.lineTo(2.2, -5); c.lineTo(-2.2, -5); c.lineTo(-2.8, -28); c.fill(); c.fillStyle = '#c9a24b'; c.fillRect(-4.6, -6, 9.2, 2.2); c.fillStyle = '#5a3c20'; c.fillRect(-1.2, -4, 2.4, 9); c.restore(); }
      brushP(qPts(12, ty - 15, 19 + a * 6, ty - 9 - a * 6, ax, ay, 6), W_TAPER(5.6, 4), R2); c.fillStyle = SK; c.beginPath(); c.arc(ax, ay, 2.8, 0, TAU); c.fill(); }
    for (const hx of P.heads === 2 ? [-7 + a * 2, 12 + a * 2] : [3 + a * 2]) {
      if (P.hair) for (let i = 0; i < 7; i++) tuft(hx - 5, hy - 5 + i * 2.2, Math.PI + .5 - i * .14 + Math.sin(t * 2 + i + hx) * .06, 17 - i, 3.6, P.hair, .12);
      if (P.horn) for (const o of [-4, 5]) brushP(qPts(hx + o, hy - 7, hx + o * 1.9, hy - 17, hx + o * 1.2 + 3, hy - 24, 6), W_TAPER(3, .5), P.horn);
      headDragon(hx - 4, hy + 1, [L, M, D, P.muz || '#f4ecd0'], s, t, a, 1, '#f8d040');   // 不画人面：龙蛇的头
      if (P.hat) { c.fillStyle = P.hat; c.beginPath(); c.moveTo(hx - 7, hy - 7); c.lineTo(hx - 4, hy - 21); c.lineTo(hx + 6, hy - 21); c.lineTo(hx + 9, hy - 7); c.fill(); c.fillStyle = '#ecbc4c'; c.fillRect(hx - 8, hy - 8.6, 18, 2); brushP(qPts(hx + 1, hy - 21, hx - 6, hy - 25, hx - 11, hy - 19 + Math.sin(t * 2 + hx) * 1.5, 5), W_TAPER(2, .5), '#ecbc4c'); }
    }
    c.restore(); if (s.st) stunStars(3, hy - 28, t);
  },
  // 虫：蝗、蜂、蝎、蜈蚣。seg 几节，legs 几对，fly 飞着，wing 翅色，jump 大后腿，sting 1 刺 2 蝎钩，fork 叉尾，claw 螯
  qr(P, s, t) { (P._f || (P._f = quadRig(P)))(s, t); },   // 12-08 加的妖物借式神的骨架：四足带姿势、鸟带姿势、小兽、带翼的蛇
  br2(P, s, t) { (P._f || (P._f = birdRig2(P)))(s, t); },
  small(P, s, t) { (P._f || (P._f = smallRig(P)))(s, t); },
  serp(P, s, t) { (P._f || (P._f = serpRig(P)))(s, t); },
  bug(P, s, t) {
    const a = s.atk || 0, br = Math.sin(t * 3), D = FX(s, P.c1, '#a04030'), M = FX(s, P.c2, '#e09a80'), L = P.c3 || M, fly = P.fly ? -14 + Math.sin(t * 5) * 3 : 0, n = P.seg || 3, long = n > 3, gap = long ? 46 / n : 13, by0 = P.fly ? 24 : 29;
    shadow(0, 30, 24, 4.5, P.fly ? .15 : .22); c.save(); c.translate(a * 9, fly - a * 3); if (P.big) { c.translate(0, 30); c.scale(P.big, P.big); c.translate(0, -30); }
    if (P.wing) for (const [rot, al] of [[-.9 - Math.sin(t * 30) * .3, .5], [-.4 + Math.sin(t * 30) * .3, .66]].concat(P.wing4 ? [[-1.5 - Math.sin(t * 30) * .3, .4], [.15 + Math.sin(t * 30) * .3, .5]] : [])) { c.save(); c.translate(-2, 2); c.rotate(rot); c.globalAlpha = al; c.fillStyle = P.wing; c.beginPath(); c.ellipse(-14, -4, 19, 6.4, .2, 0, TAU); c.fill(); c.globalAlpha = 1; c.restore(); }
    const lg = P.legs || 3; for (let i = 0; i < lg; i++) { const x = 10 - i * (long ? 44 / lg : 9), ph = Math.sin(t * 8 + i * 1.3) * 2; for (const sd of [0, 1]) brushP(qPts(x, 12, x + (sd ? 6 : -7) + ph, 17, x + (sd ? 9 : -11) + ph, by0, 6), W_TAPER(2.6, 1), sd ? M : D); }
    if (P.jump) brushP(cPts(-8, 12, -27, -10, -32, 4, -21, by0, 10), W_TAPER(4.6, 1.4), M);
    const tx = 12 - (n - 1) * gap;
    if (P.sting === 2) { const tp = cPts(tx - 6, 6, tx - 22, 0, tx - 20 + a * 14, -26, tx - 2 + a * 22, -24 + a * 8, 12); brushP(tp, u => 8.4 - u * 4, D); brushP(tp, u => 6.2 - u * 3.4, M); brushP(qPts(tx - 2 + a * 22, -24 + a * 8, tx + 7 + a * 24, -22 + a * 10, tx + 5 + a * 24, -13 + a * 12, 5), W_TAPER(3.6, .4), P.band || '#c8281a'); }
    else if (P.sting) for (const dy of P.fork ? [-3, 4] : [0]) brushP(qPts(tx - 8, 9, tx - 16, 9 + dy, tx - 21, 10 + dy * 1.6, 5), W_TAPER(3, .4), P.band || D);
    for (let i = n - 1; i >= 0; i--) { const x = 12 - i * gap, r = (long ? 7.6 : 10) - i * (long ? .3 : 1.6), y = 8 + (long ? Math.sin(t * 4 + i * .8) * 2 : 0) + br * .3; c.fillStyle = D; c.beginPath(); c.ellipse(x, y + 1, r + 1.2, r * .82 + 1.2, 0, 0, TAU); c.fill(); c.fillStyle = lgrad(x, y - r, x, y + r, [[0, L], [.6, M], [1, D]]); c.beginPath(); c.ellipse(x, y, r, r * .82, 0, 0, TAU); c.fill(); if (P.band && i % 2) brushP(qPts(x - r * .6, y - r * .45, x, y - r * .82, x + r * .6, y - r * .45, 4), W_LEAF(2.6), P.band); }
    yunqi(12 - gap, 9, 3.4, 2.4, 1, MK, 1.1, 1.1);
    const hx = 22 + a * 4, hy = 6 + br * .3;
    if (P.claw) for (const sd of [-1, 1]) { brushP(qPts(hx, hy + 2, hx + 10, hy + 2 + sd * 10, hx + 18 + a * 6, hy + sd * 7, 6), W_TAPER(4.6, 3), sd > 0 ? M : D); c.fillStyle = sd > 0 ? M : D; c.beginPath(); c.ellipse(hx + 21.5 + a * 6, hy + sd * 7, 5.4, 3.6, sd * .4, 0, TAU); c.fill(); }
    c.fillStyle = D; c.beginPath(); c.ellipse(hx, hy, 7.8, 7, 0, 0, TAU); c.fill(); c.fillStyle = M; c.beginPath(); c.ellipse(hx + .5, hy - .6, 6.6, 5.8, 0, 0, TAU); c.fill();
    for (const sd of [-1, 1]) brushP(qPts(hx + 3, hy - 5, hx + 10, hy - 14 + sd * 3, hx + 16, hy - 12 + sd * 5 + Math.sin(t * 6) * 1.5, 5), W_TAPER(1.5, .4), D);
    brushP(qPts(hx + 5, hy + 3, hx + 9.4, hy + 5 + a * 3, hx + 7, hy + 7.4 + a * 2, 4), W_TAPER(2.6, .5), '#5a0f0a');
    eyeRound(hx + 3, hy - 1.6, 2.7, s.st ? '#888' : (P.eye || '#c8281a'));
    c.restore(); if (s.st) stunStars(hx, hy - 22 + fly, t);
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
  qiuyu: ['犰狳', 'quad', { c1: '#4a3c2a', c2: '#8a7450', c3: '#c0a878', ear: 9, snout: 9, beak: '#e0b040', eye: '#f0d040' }, 'xi', 116, ['啄', '装死', '螽蝗为败'], '', '东山经里的兽：兔身鸟喙，鸱目蛇尾，见人就装死；它一出来，蝗虫就把庄稼吃光。'],
  yishu: ['疫鼠', 'quad', { c1: '#2c3324', c2: '#56603e', c3: '#8a9462', snout: 12, spots: 'rgba(196,208,96,.8)', eye: '#d8f060' }, 'zhan', 110, ['啃', '鼠群', '散疫'], 'psn', '成群从太山上下来的老鼠，身上的疙瘩流着黄水。'],
  feihuang: ['飞蝗', 'bug', { c1: '#3a4a1c', c2: '#8a9a3a', c3: '#c0c860', fly: 1, wing: 'rgba(230,236,190,.9)', jump: 1, band: '#4a5a22', eye: '#c8281a' }, 'she', 118, ['啃噬', '蝗群', '蔽日'], '', '一只不算什么，飞起来是一片天。'],
  zhanggui: ['瘴鬼', 'lump', { kind: 'ghost', c1: '#2a3a2a', c2: '#5a7a52', c3: '#9ab48a', w: 17, h: 24, eye: '#e8f0a0' }, 'kong', 94, ['瘴气', '迷雾', '毒瘴'], 'psn', '山里的瘴气聚成了形，吸一口就浑身发软。'],
  wenwen: ['文文', 'bug', { c1: '#3a2a10', c2: '#c8962a', c3: '#f0d060', fly: 1, wing: 'rgba(244,244,228,.92)', band: '#2a1c0c', sting: 1, fork: 1, eye: '#1a1210' }, 'xi', 122, ['螫', '善呼', '群螫'], 'psn', '中山经·放皋之山：其状如蜂，枝尾而反舌，善呼。'],
  mingshe: ['鸣蛇', 'snake', { c1: '#5a3a1c', c2: '#c8823a', band: '#f0d58c', wings: 1, eye: '#fff0a0' }, 'she', 106, ['磬声', '旱风', '大旱'], 'burn', '中山经·鲜山：其状如蛇而四翼，其音如磬，见则其邑大旱。'],
  xiezi: ['蝎子精', 'bug', { c1: '#2a1410', c2: '#6a2a1c', c3: '#a0503a', claw: 1, sting: 2, legs: 4, band: '#e8b030', eye: '#f0c030' }, 'zhan', 100, ['钳', '甩尾', '毒钩'], 'psn', '壳硬，两只大螯，尾钩上挂着一滴毒。'],
  wugong: ['蜈蚣精', 'bug', { c1: '#1c1410', c2: '#7a2418', c3: '#c0462a', seg: 7, legs: 7, band: '#e8b030', eye: '#f0c030' }, 'kong', 104, ['咬', '缠身', '百足阵'], 'stun', '一节一节有人腿粗，百足齐动，缠上就挣不开。'],
  yumin: ['羽民', 'man', { c1: '#3a5a4a', c2: '#7aa890', skin: '#e8d8b8', wings: [[0, '#3a5a4a'], [.6, '#bfe0d0'], [1, '#ffffff']], hair: '#f4f4ec', eye: '#1a1210' }, 'she', 112, ['羽箭', '振翅', '羽雨'], '', '海外南经·羽民国：其为人长头，身生羽。'],
  guanxiong: ['贯匈', 'man', { c1: '#5a3a2a', c2: '#a8785a', skin: '#d8b890', hair: '#1a1210', hole: 1, sash: '#2a1c14', eye: '#1a1210' }, 'dun', 90, ['撞', '穿胸', '横冲'], '', '海外南经·贯匈国：其为人匈有窍。'],
  jiaojing: ['交胫', 'man', { c1: '#4a3a5a', c2: '#8a70a0', skin: '#d8c0a8', hair: '#2a1c14', cross: 1, eye: '#1a1210' }, 'kong', 100, ['绊', '缠足', '乱步'], 'stun', '海外南经·交胫国：其为人交胫。'],
  changbi: ['长臂', 'man', { c1: '#2a4a5a', c2: '#5a8aa0', skin: '#d8c8a8', hair: '#1a1210', arm: 3, eye: '#1a1210' }, 'xi', 114, ['捞', '探手', '擒'], '', '海外南经·长臂国：捕鱼水中，两手各操一鱼。'],
  yibi: ['一臂', 'man', { c1: '#5a4a2a', c2: '#a08a50', skin: '#d8c098', hair: '#3a2a1c', oneArm: 1, eyes: 1, eye: '#1a1210' }, 'zhan', 102, ['单臂击', '独目', '半体'], 'brk', '海外西经·一臂国：一臂、一目、一鼻孔。'],
  qigong: ['奇肱', 'man', { c1: '#2a3a5a', c2: '#5a70a0', skin: '#d8c8b0', oneArm: 1, eyes: 3, eye: '#1a1210', guan: 1 }, 'she', 108, ['机弩', '飞车', '三目'], '', '海外西经·奇肱之国：其人一臂三目，有阴有阳，乘文马。'],
  zhangfu: ['丈夫', 'man', { c1: '#1c2a3a', c2: '#3a5a7a', skin: '#e0c8a8', guan: 1, weap: 'sword', sash: '#c9a24b', eye: '#1a1210' }, 'zhan', 104, ['剑', '衣冠', '带剑'], 'brk', '海外西经·丈夫国：其为人衣冠带剑。'],
  xuanyuan: ['轩辕', 'snake', { c1: '#5a4a1c', c2: '#c8a83a', band: '#7a2a1c', hood: 1, horn: '#efe2c4' }, 'kong', 100, ['蛇尾', '盘', '尾交首上'], 'psn', '海外西经·轩辕之国：人面蛇身，尾交首上。'],
  yimu: ['一目', 'man', { c1: '#3a3a3a', c2: '#7a7a74', skin: '#d0c8b4', eyes: 1, hair: '#1a1210', eye: '#1a1210', sash: '#5a1810' }, 'she', 106, ['瞪', '独目光', '目光如炬'], 'down', '海外北经·一目国：一目中其面而居。'],
  shenmu: ['深目', 'man', { c1: '#2a2a4a', c2: '#5a5a8a', skin: '#c8c0b0', deep: 1, arm: 2, hair: '#3a3430', eye: '#f0f0d0' }, 'kong', 100, ['举手', '深目', '摄魂'], 'stun', '海外北经·深目国：为人深目，举一手。'],
  wuchang: ['无肠', 'man', { c1: '#4a4034', c2: '#8a7c64', skin: '#d8ccb0', kx: .78, ky: 1.22, hair: '#1a1210', eye: '#1a1210' }, 'zhan', 108, ['长臂抡', '无肠', '过而不留'], '', '海外北经·无肠之国：其为人长而无肠。'],
  nieer: ['聂耳', 'man', { c1: '#3a4a3a', c2: '#6a8a6a', skin: '#e0d0b0', bigEars: 1, eye: '#1a1210' }, 'fu', 102, ['耳光', '听风', '招风'], '', '海外北经·聂耳之国：为人两手聂其耳。'],
  daren: ['大人', 'man', { c1: '#4a3220', c2: '#96704a', skin: '#d8b890', big: 1.38, hair: '#2a1c14', sash: '#2a1c14', eye: '#1a1210' }, 'dun', 84, ['掌', '坐如山', '削船'], '', '海外东经·大人国：为人大，坐而削船。'],
  heichi: ['黑齿', 'man', { c1: '#1c1c2a', c2: '#4a4a6a', skin: '#c8b498', blackTeeth: 1, snakes: 1, hair: '#0e0c0c', eye: '#1a1210' }, 'zhan', 106, ['蛇鞭', '啖蛇', '黑齿咬'], 'psn', '海外东经·黑齿国：为人黑齿，食稻啖蛇，一赤一青。'],
  maomin: ['毛民', 'man', { c1: '#5a4630', c2: '#9a7c54', skin: '#c8a880', furry: '#3a2a1c', hair: '#3a2a1c', eye: '#f0c030' }, 'xi', 116, ['抓', '窜', '扑'], '', '海外东经·毛民之国：为人身生毛。'],
  yushiqie: ['雨师妾', 'man', { c1: '#0e0e16', c2: '#2a2a3c', skin: '#3a3440', snakes: 1, hair: '#0e0c0c', eye: '#e8f0a0' }, 'kong', 104, ['蛇', '唤雨', '大雨'], 'frz', '海外东经·雨师妾：其为人黑，两手各操一蛇，左耳有青蛇，右耳有赤蛇。'],
  diren: ['氐人', 'man', { c1: '#1c4a54', c2: '#3f8a94', skin: '#d8e0d0', fishTail: '#4a9a88', hair: '#0f2a26', eye: '#1a1210' }, 'fu', 104, ['水刺', '唤潮', '潮生'], '', '海内南经·氐人国：其为人人面而鱼身，无足。', { n: '鱼身', d: '每次轮到它，给血最少的同伙回一小口血。', turn(X, u) { const p = X.lowPal(u); if (p && p.hp < p.maxhp) X.heal(u, p, u.atk * 1.2); } }],
  xiniu: ['犀', 'quad', { c1: '#3a3a40', c2: '#6e6e76', c3: '#a8a8ae', big: 1.2, nhorn: 1, snout: 15, ear: -5, tail: 2, eye: '#f0e0c0' }, 'dun', 80, ['顶', '厚皮', '冲撞'], 'brk', '海内南经：兕西北有犀牛，其状如牛而黑。', { n: '厚皮', d: '受到的伤害少两成半。', aura: (p, d) => p === d ? .75 : 1 }],
  si: ['兕', 'quad', { c1: '#16202c', c2: '#34465a', c3: '#6a8098', big: 1.15, horn1: 1, snout: 14, tail: 2, mane: 1, eye: '#f8d040' }, 'zhan', 100, ['角挑', '蛮冲', '触'], 'brk', '海内南经：兕在舜葬东，湘水南，其状如牛，苍黑，一角。', { n: '一角', d: '头一下必定暴击；气血不到一半时伤害多两成。', start(X, u) { u.f.first = 1; }, crit: a => { if (a.f.first) { a.f.first = 0; return true; } return false; }, dmg: a => a.hp / a.maxhp < .5 ? 1.2 : 1 }],
  fushe: ['蝮', 'snake', { c1: '#3a2a14', c2: '#8a6a34', band: '#1a1210', eye: '#f0c030' }, 'she', 110, ['毒牙', '喷毒', '大蝮'], 'psn', '山里的蝮蛇，鼻上有针，大的有百来斤。', { n: '蝮毒', d: '倒下时毒溅出来：对面全体染疫。', death(X, u) { for (const d of X.foes(u)) X.addSt(u, d, 'psn', 2); } }],
  jiaolong: ['蛟', 'snake', { c1: '#123a44', c2: '#2f8a94', band: '#bfe6e0', horn: '#efe2c4', legs: 1, eye: '#f8e060' }, 'kong', 102, ['甩尾', '兴水', '翻江'], 'frz', '似蛇而四足，小头细颈，能发洪水。', { n: '兴水', d: '开场让对面前排冰冻。', start(X, u) { const L = X.foes(u), fr = Math.min(...L.map(v => v.row)); for (const d of L) if (d.row === fr) X.addSt(u, d, 'frz', 2); } }],
  shirou: ['视肉', 'lump', { c1: '#5a1c1c', c2: '#a84a44', c3: '#e8a098', w: 21, h: 15, eye: '#fff0c0' }, 'dun', 82, ['撞', '更生', '压'], '', '海内西经：开明北有视肉。一团肉，形如牛肝，有两目；割一块，又长回原样。', { n: '更生', d: '割了又长：每次轮到它，回自己一成半气血。', turn(X, u) { if (u.hp < u.maxhp) X.heal(u, u, u.maxhp * .15); } }],
  shuniao: ['树鸟', 'rbird', { c: ['#b8a8c8', '#6a4e8a', '#2a1c44'], crest: ['#c8281a', '#6a4e8a'], crestL: 9, beak: '#5a5048', eye: '#f8d040', legC: '#8a7a6a', k: .96, mk: MK,
      extra(s, t, a, hx, hy) { for (let i = 0; i < 5; i++) { const an = -2.7 + i * .5, x = hx - 4 + Math.cos(an) * 15, y = hy - 2 + Math.sin(an) * 14 + Math.sin(t * 2.4 + i) * .8; brushP(qPts(hx - 5, hy + 4, (hx + x) / 2 - 3, (hy + y) / 2 + 2, x, y, 5), W_TAPER(4, 2.6), '#6a4e8a'); c.fillStyle = '#2a1c44'; c.beginPath(); c.arc(x, y, 4.6, 0, TAU); c.fill(); c.fillStyle = '#b8a8c8'; c.beginPath(); c.arc(x + .3, y - .3, 3.8, 0, TAU); c.fill(); c.fillStyle = '#5a5048'; c.beginPath(); c.moveTo(x + 3, y - 1.4); c.lineTo(x + 8.6, y + .6); c.lineTo(x + 3, y + 1.8); c.fill(); c.fillStyle = s.st ? '#888' : '#f8d040'; c.beginPath(); c.arc(x + 1, y - .8, 1.1, 0, TAU); c.fill(); } } }, 'she', 108, ['啄', '六首', '乱啄'], '', '海内西经：开明南有树鸟，六首。', { n: '六首', d: '每次轮到它，先伸一个头出去啄对面随便一只一口。', turn(X, u) { const L = X.foes(u); if (L.length) X.hit(u, L[Math.floor(X.R() * L.length)], .3); } }],
  santou: ['三头人', 'man', { c1: '#3a3424', c2: '#7a7048', skin: '#d8c8a0', heads: 3, hair: '#1a1210', sash: '#5a1810', eye: '#1a1210' }, 'fu', 100, ['推', '守夜', '轮值'], '', '海内西经：服常树，其上有三头人，伺琅玕树。', { n: '轮着守夜', d: '三个头总有一个醒着：有它在，同伙全体不会被眩晕。', ward: (p, d, k) => k === 'stun' }],
  guiguo: ['鬼国', 'man', { c1: '#3a4450', c2: '#7a8898', skin: '#d8e0e4', wisp: 1, eyes: 1, hair: '#c8d0d4', eye: '#3fa0c8' }, 'kong', 102, ['鬼火', '摄', '鬼哭'], 'down', '海内北经：鬼国在贰负之尸北，为物人面而一目。', { n: '鬼', d: '头一次被打倒时不倒：带四成气血再爬起来，更凶。', undying: .4 }],
  huangou: ['环狗', 'man', { c1: '#4a2a1c', c2: '#8a5a3a', skin: '#b08a60', headC: '#6a4a30', dogHead: 1, eye: '#f8d040', sash: '#1a1210' }, 'zhan', 108, ['咬', '扑', '撕'], 'brk', '海内北经：环狗，其为人兽首人身。', { n: '兽首', d: '每打倒一个，马上再动一次。', kill(X, u) { u.f.again = 1; } }],
  mei: ['袜', 'man', { c1: '#1c1c24', c2: '#44445a', skin: '#c8c0b0', headC: '#14141a', vEyes: 1, eye: '#e8f0a0', hair: '#0e0c0c' }, 'kong', 106, ['魅', '惑', '夺神'], 'down', '海内北经：袜，其为物人身、黑首、从目。', { n: '从目', d: '每次轮到它，三成机会把对面攻击最高的魅惑住。', turn(X, u) { const L = X.foes(u); if (L.length && X.R() < .3) X.addSt(u, L.reduce((a, b) => a.atk >= b.atk ? a : b), 'charm', 1); } }],
  dafeng: ['大蜂', 'bug', { c1: '#2a1c0c', c2: '#d8a02a', c3: '#f8dc6c', fly: 1, big: 1.3, wing: 'rgba(244,244,228,.9)', band: '#1a1210', sting: 1, eye: '#c8281a' }, 'she', 116, ['螫', '群蜂', '蜂阵'], 'psn', '海内北经：大蜂，其状如螽。', { n: '螫', d: '倒下时回头螫打倒它的那只一下，染疫。', death(X, u, a) { if (a && a.alive && a.id >= 0) { X.hit(u, a, .9); X.addSt(u, a, 'psn', 3); } } }],
  xuanshe: ['玄蛇', 'snake', { c1: '#0c0c10', c2: '#2a2a34', band: '#5a5a70', hood: 1, eye: '#c8281a' }, 'she', 110, ['毒牙', '吞', '缠'], 'psn', '海内经：幽都之山，黑水出焉，其上有玄蛇。', { n: '吞大', d: '打气血比自己多的，伤害多三成。', dmg: (a, d) => d.hp > a.hp ? 1.3 : 1 }],
  xuanbao: ['玄豹', 'cat', { c: ['#4a4a58', '#22222c', '#0a0a10'], belly: '#8a8a98', spot: 'rgba(140,150,190,.75)', tails: 1, tailL: 56, ruff: ['#22222c', '#4a4a58'], eye: '#f8d040', mk: MK, k: .92 }, 'xi', 124, ['扑', '潜', '封喉'], '', '海内经：幽都之山，其上有玄豹。', { n: '夜行', d: '开场抢先出手；打后排的敌人，伤害多两成。', start(X, u) { u.av *= .35; }, dmg: (a, d) => d.row > 0 ? 1.2 : 1 }],
  xuanhu: ['玄虎', 'quad', { c1: '#0c0c12', c2: '#2c2c3a', c3: '#5a5a70', big: 1.18, stripe: 'rgba(150,160,200,.7)', eye: '#f8d040', snout: 13 }, 'zhan', 104, ['扑咬', '啸', '裂'], 'brk', '海内经：幽都之山，其上有玄虎。', { n: '啸', d: '开场一声啸：同伙全体攻击提高。', start(X, u) { for (const p of X.pals(u)) X.addSt(u, p, 'up', 3); } }],
  xuanhuli: ['玄狐', 'quad', { c1: '#0e0c12', c2: '#30283c', c3: '#6a5a80', tail: 1, ear: 6, snout: 12, eye: '#c8f0ff' }, 'kong', 112, ['狐火', '蓬尾', '惑'], 'down', '海内经：幽都之山，其上有玄狐蓬尾。', { n: '蓬尾', d: '每次轮到它，尾巴一扫，卷走对面随便一只 12 点怒气。', turn(X, u) { const L = X.foes(u); if (L.length) { const d = L[Math.floor(X.R() * L.length)]; d.rage = Math.max(0, d.rage - 12); X.addRage(d, 0); } } }],
  lielie: ['猎猎', 'quad', { c1: '#0e0c0c', c2: '#2c2622', c3: '#5a4e46', big: 1.2, ear: -7, snout: 10, tail: 9, mane: 1, eye: '#f0c030' }, 'dun', 86, ['掌', '熊立', '压'], '', '大荒北经：有黑虫如熊状，名曰猎猎。', { n: '皮厚', d: '受到的伤害少两成；倒下时给同伙全体一层盾。', aura: (p, d) => p === d ? .8 : 1, death(X, u) { for (const p of X.pals(u)) if (p !== u) X.shield(u, p, u.maxhp * .12); } }],
  qinchong: ['琴虫', 'snake', { c1: '#3a1c2a', c2: '#8a4a6a', band: '#e8c0d0', beast: 1, eye: '#f8d040' }, 'kong', 106, ['咬', '缠', '绞'], 'down', '大荒北经：有虫，兽首蛇身，名曰琴虫。', { n: '缠', d: '开场先缠住对面攻击最高的：眩晕一回合。', start(X, u) { const L = X.foes(u); if (L.length) X.addSt(u, L.reduce((a, b) => a.atk >= b.atk ? a : b), 'stun', 1); } }],
  feizhi: ['蜚蛭', 'bug', { c1: '#2a0e14', c2: '#8a2a3a', c3: '#d87080', seg: 5, legs: 1, fly: 1, wing: 'rgba(240,220,228,.85)', wing4: 1, band: '#1a0a0c', eye: '#f8d040' }, 'xi', 126, ['叮', '吸', '附骨'], '', '大荒北经：有蜚蛭，四翼。', { n: '吸血', d: '开场抢先出手；每次轮到它，先回自己一口血。', start(X, u) { u.av *= .4; }, turn(X, u) { if (u.hp < u.maxhp) X.heal(u, u, u.maxhp * .08); } }],
  tianquan: ['天犬', 'quad', { c1: '#5a1410', c2: '#c8402a', c3: '#f4a070', tail: 1, mane: 1, ear: 4, snout: 14, eye: '#fff0a0', flame: 1 }, 'zhan', 112, ['咬', '扑', '天火'], 'burn', '大荒西经：有赤犬，名曰天犬，其所下者有兵。', { n: '所下有兵', d: '倒下时，同伙全体怒气加 30。', death(X, u) { for (const p of X.pals(u)) if (p !== u) X.addRage(p, 30); } }],
  xiageng: ['夏耕尸', 'man', { c1: '#34402c', c2: '#6a7a54', skin: '#a8b090', noHead: 1, noFace: 1, weap: 'spear', shield: 1, sash: '#5a1810' }, 'dun', 88, ['戈', '盾立', '横扫'], 'brk', '大荒西经：有人无首，操戈盾立，名曰夏耕之尸。', { n: '无首', d: '没有头：不会被眩晕、魅惑、冰冻；受到的伤害少一成。', start(X, u) { u.f.immune = 99; }, aura: (p, d) => p === d ? .9 : 1 }],
  xu: ['嘘', 'man', { c1: '#4a3a5a', c2: '#8a78a0', skin: '#e0d0c0', noArms: 1, feetUp: 1, hair: '#2a2030', eye: '#1a1210' }, 'fu', 106, ['撞', '嘘', '行日月'], '', '大荒西经：有神，人面无臂，两足反属于头上，名曰嘘。', { n: '嘘', d: '每次轮到它，给血最少的同伙一层盾。', turn(X, u) { const p = X.lowPal(u); if (p) X.shield(u, p, u.maxhp * .15); } }],
  pingpeng: ['屏蓬', 'quad', { c1: '#4a2a14', c2: '#a8683a', c3: '#e0b080', big: 1.12, head2: 1, horns: 2, tail: 9, snout: 13, eye: '#c8281a' }, 'zhan', 104, ['左咬', '右咬', '两头夹'], '', '大荒西经：有兽，左右有首，名曰屏蓬。', { n: '左右有首', d: '两个头：每一轮连着出手两次。', turn(X, u) { if (u.f.two) u.f.two = 0; else { u.f.two = 1; u.f.again = 1; } } }],
  kuangniao: ['狂鸟', 'rbird', { c: ['#e8a0c0', '#a83a6a', '#4a1430'], wing: [[0, '#4a1430'], [.4, '#a83a6a'], [.7, '#e8c040'], [1, '#2f9a92']], crest: ['#e8c040', '#c8281a', '#2f9a92'], crestL: 13, hook: 1, beak: '#1a1210', eye: '#f8f040', legC: '#5a5048', fly: 1, k: .92, mk: MK }, 'she', 114, ['啄', '狂鸣', '乱羽'], 'burn', '大荒西经：有五采之鸟，有冠，名曰狂鸟。', { n: '狂', d: '气血越少越凶：每少一成气血，伤害多半成。', dmg: a => 1 + (1 - a.hp / a.maxhp) * .5 }],
  shijing: ['石怪', 'lump', { kind: 'rock', c1: '#4a4640', c2: '#7a746a', c3: '#a8a094', w: 24, h: 24, eye: '#f0c030' }, 'dun', 78, ['砸', '石肤', '山崩'], 'brk', '山石成了精，头顶还长着草。'],
  // ---- 12-08 加的三十只（用户：「多搞一些怪物出来」）：每章两只，各带一样小本事，名字都挑毛笔字库里有的字 ----
  shangao: ['山膏', 'quad', { c1: '#7a1c10', c2: '#c8402a', c3: '#f08a5a', snout: 14, tusk: 1, ear: 6, eye: '#fff0a0' }, 'zhan', 108, ['冲撞', '善詈', '顶翻'], '', '中山经·苦山：其状如豚，赤若丹火，善詈。', { n: '善詈', d: '开场骂一声：敌方攻击最高的那只攻击降低两回合。', start(X, u) { const t = X.foes(u).slice().sort((a, b) => X.ATK(b) - X.ATK(a))[0]; if (t) X.addSt(u, t, 'down', 2); } }],
  danghu: ['当扈', 'br2', { c: ['#d8b088', '#8a5a30', '#3a2212'], fold: 1, run: 1, tail: 'long', tailC: ['#3a2212', '#8a5a30', '#d8b088'], beard: 1, beak: '#3a2a20', eye: '#f8f040', legC: '#8a6a4a', crest: ['#c8281a', '#8a5a30'], crestL: 6, k: .92, mk: MK }, 'xi', 120, ['啄', '髯飞', '扑面'], '', '西山经·上申之山：其状如雉，以其髯飞，食之不眴目。'],
  xiaoyuan: ['嚣', 'ape', { c: ['#8a7a68', '#4a3e32', '#1e1812'], tip: '#e8e0d0', ear: '#d8c8b0', face: '#d8c0a8', face2: '#a88a70', foot: '#2a1e14', eye: '#f0c030', fang: 1, tail: 1, k: .96, mk: MK }, 'xi', 118, ['投石', '长臂', '乱投'], '', '西山经·羭次之山：其状如禺而长臂，善投。', { n: '善投', d: '专挑后排扔：打后排伤害多两成。', dmg: (a, d) => d.row === 1 ? 1.2 : 1 }],
  shengyu: ['胜遇', 'br2', { c: ['#f08a5a', '#c8301c', '#5a0c06'], tail: 'long', tailC: ['#5a0c06', '#c8301c', '#f0c040', '#c8301c'], wingA: [-.9, -2.3], wingS: [-.6, -.8], pitch: .1, crest: ['#f0c040', '#c8281a'], crestL: 10, beak: '#e8c040', eye: '#f8f040', legC: '#c8a040', k: .96, mk: MK }, 'she', 110, ['啄鱼', '其音如录', '大水'], 'frz', '西山经·玉山：其状如翟而赤，是食鱼，其音如录，见则其国大水。'],
  changshe: ['长蛇', 'snake', { c1: '#2a1c14', c2: '#7a5a3a', band: '#c8a878', eye: '#f0c040', big: 1.2 }, 'zhan', 100, ['缠', '鼓柝', '绞杀'], 'stun', '北山经·大咸之山：有蛇名曰长蛇，其毛如彘豪，其音如鼓柝。', { n: '彘豪', d: '浑身硬毛：挨打的时候受到的伤害少一成五。', aura: (p, d) => p === d ? .85 : 1 }],
  zhujian: ['诸犍', 'cat', { c: ['#d8b060', '#8a6428', '#2a1c0c'], belly: '#f4e0a8', spot: 'rgba(60,36,10,.7)', tails: 1, tailL: 72, ruff: ['#8a6428', '#d8b060'], eye: '#f8d040', horn: 2, mk: MK, k: 1 }, 'zhan', 112, ['扑', '衔尾', '善吒'], '', '北山经·单张之山：其状如豹而长尾，牛耳，一目，名曰诸犍，善吒，行则衔其尾，居则蟠其尾。', { n: '善吒', d: '一声大吼：开场敌方全体往后推一截。', start(X, u) { for (const v of X.foes(u)) X.push(v, .15); } }],
  jingjing: ['精精', 'qr', { pose: 'butt', head: 'horse', feet: 'hoof', c: ['#c8a070', '#7a5a34', '#3a2614'], headC: ['#d8b484', '#a88050'], girth: 30, len: 34, horn: 'goat', tail: 'plume', tailC: [[0, '#1a120c'], [.6, '#3a2614'], [1, '#7a5a34']], mane: ['#2a1c10', '#4a3420'], maneL: .9, eye: '#f0e0a0', k: 1, mk: MK }, 'dun', 96, ['顶', '自叫', '践踏'], '', '东山经·踇隅之山：其状如牛而马尾，名曰精精，其鸣自叫。'],
  chishu: ['蚩鼠', 'br2', { c: ['#a89a88', '#5a4e42', '#241c16'], fat: 1.15, fold: 1, beak: '#c8a040', eye: '#c8281a', legC: '#6a5040', k: .86, mk: MK }, 'kong', 112, ['啄', '鼠毛', '大旱'], 'burn', '东山经·礜山：其状如鸡而鼠毛，名曰蚩鼠，见则其邑大旱。'],
  juru: ['狙如', 'small', { c: ['#8a8078', '#4a4038', '#1e1a16'], tip: '#ffffff', belly: '#f0ece4', head: 'mouse', eye: '#c8281a', k: .9, mk: MK }, 'xi', 126, ['咬', '窜', '大兵'], '', '中山经·倚帝之山：其状如鼣鼠，白耳白喙，名曰狙如，见则其国有大兵。', { n: '见则大兵', d: '倒下时，同伙全体攻击提高两回合。', death(X, d) { for (const p of X.pals(d)) X.addSt(d, p, 'up', 2); } }],
  xiqu: ['犀渠', 'qr', { pose: 'roar', c: ['#6a8a94', '#3a5a66', '#142630'], belly: '#9ab0b8', girth: 33, len: 40, horn: 2, sn: 22, ear: 'drop', tail: 'tuft', fangs: 1, eye: '#c8281a', k: 1.08, mk: MK }, 'zhan', 104, ['顶', '婴啼', '食人'], '', '中山经·厘山：其状如牛，苍身，其音如婴儿，是食人，其名曰犀渠。', { n: '食人', d: '打倒一只就回三成气血。', kill(X, a) { X.heal(a, a, a.maxhp * .3); } }],
  biyi: ['比翼鸟', 'br2', { c: ['#f07a5a', '#2a6a9a', '#142a44'], wing: [[0, '#142a44'], [.45, '#2a6a9a'], [.8, '#f07a5a'], [1, '#ffe0c8']], wingA: [-.5, -2.2], wingS: [-.9, -1], wingL: 1.15, fly: 1, pitch: -.1, beak: '#e8c040', eye: '#f8f040', crest: ['#f0c040', '#2a6a9a'], crestL: 7, k: .94, mk: MK }, 'she', 116, ['啄', '比翼', '双飞'], '', '海外南经：比翼鸟在其东，其为鸟青、赤，两鸟比翼。', { n: '比翼', d: '两只靠在一起飞：受到的伤害少两成。', aura: (p, d) => p === d ? .8 : 1 }],
  zhourao: ['周饶', 'man', { c1: '#3a5a2a', c2: '#7a9a4a', skin: '#d8c0a0', kx: .78, ky: .78, hat: 1, weap: 'spear', sash: '#c8281a' }, 'xi', 128, ['刺', '窜', '群刺'], '', '海外南经：周饶国在其东，其为人短小，冠带。', { n: '短小', d: '个子小，难打中：受到的伤害少一成五。', aura: (p, d) => p === d ? .85 : 1 }],
  longyu: ['龙鱼', 'cat', { c: ['#6a9ab0', '#2a4a60', '#0c1a28'], belly: '#d0e8f0', spot: 'rgba(200,236,246,.7)', tails: 1, tailL: 60, ruff: ['#2a4a60', '#6a9ab0'], eye: '#f8d040', horn: 1, mk: MK, k: .95 }, 'she', 112, ['扑', '腾云', '行九野'], 'frz', '海外西经：龙鱼陵居在其北，状如狸。有神圣乘此以行九野。'],
  nvchou: ['女丑', 'man', { c1: '#5a1c14', c2: '#c8502a', skin: '#c89878', noFace: 1, hair: '#1a1210', sash: '#e8c860' }, 'kong', 98, ['掩面', '炙', '十日'], 'burn', '海外西经：女丑之尸，生而十日炙杀之。在丈夫北，以右手鄣其面。', { n: '十日炙杀', d: '倒下时，敌方全体灼烧两回合。', death(X, d) { for (const v of X.foes(d)) X.addSt(d, v, 'burn', 2); } }],
  ousi: ['欧丝', 'man', { c1: '#e8e0d0', c2: '#b8a890', skin: '#d8c8b0', hair: '#1a1210', trim: '#c8281a' }, 'kong', 100, ['吐丝', '缠', '裹茧'], 'stun', '海外北经：欧丝之野在大踵东，一女子跪据树欧丝。', { n: '丝茧', d: '开场给同伙全体裹一层丝：一层盾。', start(X, u) { for (const p of X.pals(u)) X.shield(u, p, p.maxhp * .12); } }],
  qiongqiong: ['蛩蛩', 'qr', { pose: 'gallop', head: 'horse', feet: 'hoof', c: ['#ffffff', '#e4e2da', '#a8a49a'], headC: ['#ffffff', '#ecebe6'], girth: 25, mane: ['#d8d4c8', '#ffffff'], maneL: 1.2, tail: 'plume', tailC: [[0, '#a8a49a'], [.6, '#e4e2da'], [1, '#ffffff']], eye: '#3a2a20', k: .98, mk: 'rgba(200,190,170,.8)' }, 'xi', 124, ['踢', '奔', '践'], '', '海外北经：有素兽焉，状如马，名曰蛩蛩。'],
  shuhai: ['竖亥', 'man', { c1: '#2a3a5a', c2: '#5a7aa0', skin: '#c8a888', weap: 'staff', hat: 1 }, 'xi', 122, ['步', '量地', '五亿步'], '', '海外东经：帝命竖亥步，自东极至于西极，五亿十选九千八百步。竖亥右手把算，左手指青丘北。', { n: '健步', d: '开场同伙全体往前赶一截。', start(X, u) { for (const p of X.pals(u)) X.pull(p, .2); } }],
  honghong: ['虹虹', 'snake', { c1: '#5a2a8a', c2: '#e0a040', band: '#40a0c0', hood: 1, eye: '#fff0a0', big: 1.1 }, 'kong', 104, ['饮', '虹贯', '双首'], 'down', '海外东经：虹虹在其北，各有两首。'],
  maoma: ['旄马', 'qr', { pose: 'trot', head: 'horse', feet: 'hoof', c: ['#a88a64', '#6a4e30', '#2e2014'], headC: ['#b89a74', '#8a6a44'], girth: 27, mane: ['#1e140c', '#3e2a18'], maneL: 1.5, tail: 'tuft', dapple: 'rgba(40,26,14,.35)', eye: '#f0c040', k: 1, mk: MK }, 'xi', 120, ['踢', '奔', '长毛'], '', '海内南经：旄马，其状如马，四节有毛。'],
  mengtu: ['孟涂', 'man', { c1: '#3a2a5a', c2: '#7a5aa0', skin: '#c8a888', guan: 1, weap: 'sword', trim: '#e8c860', sash: '#e8c860' }, 'fu', 100, ['讼', '司神', '执衣'], '', '海内南经：夏后启之臣曰孟涂，是司神于巴。巴人讼于孟涂之所，其衣有血者乃执之。'],
  wupeng: ['巫彭', 'man', { c1: '#1a3a2a', c2: '#3a7a5a', skin: '#c8a888', weap: 'staff', hair: '#1a1210', trim: '#e8c860' }, 'fu', 98, ['针', '药', '不死之药'], '', '海内西经：开明东有巫彭、巫抵、巫阳、巫履、巫凡、巫相，夹窫窳之尸，皆操不死之药以距之。', { n: '不死之药', d: '每次轮到它，同伙全体回一点血。', turn(X, u) { for (const p of X.pals(u)) X.heal(u, p, p.maxhp * .04); } }],
  mengniao: ['孟鸟', 'br2', { c: ['#f4d060', '#d8402a', '#2a6a8a'], tail: 'up', tailC: ['#2a6a8a', '#d8402a', '#f4d060', '#d8402a', '#2a6a8a'], fold: 1, crest: ['#2a6a8a', '#f4d060'], crestL: 9, beak: '#3a2a20', eye: '#1a1210', eyeRing: '#fff6dc', legC: '#c8a040', k: .96, mk: MK }, 'she', 116, ['啄', '文羽', '东乡'], '', '海内西经：孟鸟在貊国东北，其鸟文赤、黄、青，东乡。'],
  lingyu: ['陵鱼', 'naga', { c1: '#1a3a4a', c2: '#3a7a8a', c3: '#9ad0d8', r1: '#0c2a34', r2: '#2a5a6a', fin: '#9ad0d8', scale: 1, eye: '#f0e040' }, 'kong', 102, ['咬', '鱼鳍', '海潮'], 'frz', '海内北经：陵鱼人面，手足，鱼身，在海中。'],
  rong: ['戎', 'man', { c1: '#3a2a1c', c2: '#7a5a3a', skin: '#a8805a', horn: 1, weap: 'axe', furry: 'rgba(60,40,20,.5)' }, 'zhan', 108, ['砍', '三角', '冲阵'], '', '海内北经：戎，其为人，人首三角。'],
  dingling: ['钉灵', 'man', { c1: '#2a2a3a', c2: '#5a5a7a', skin: '#a8886a', furry: 'rgba(80,60,40,.6)', weap: 'spear' }, 'xi', 126, ['踢', '马蹄', '善走'], '', '海内经：有钉灵之国，其民从膝已下有毛，马蹄善走。'],
  yiniao: ['翳鸟', 'br2', { c: ['#8a6ac0', '#3a2a7a', '#100c2c'], wing: [[0, '#100c2c'], [.4, '#6a4a9a'], [.7, '#e0b040'], [1, '#3fb0a8']], wingA: [-.4, -2.5], wingS: [-1.1, -1.2], wingL: 1.35, fly: 1, tail: 'long', tailC: ['#100c2c', '#6a4a9a', '#3fb0a8', '#e0b040'], crest: ['#e0b040', '#6a4a9a', '#3fb0a8'], crestL: 12, beak: '#1a1210', eye: '#f8f040', k: 1.02, mk: MK }, 'she', 112, ['啄', '五采', '蔽日'], '', '海内经：有五采之鸟，飞蔽一乡，名曰翳鸟。', { n: '飞蔽一乡', d: '开场遮天：敌方全体攻击降低一回合。', start(X, u) { for (const v of X.foes(u)) X.addSt(u, v, 'down', 1); } }],
  wucainiao: ['五采鸟', 'br2', { c: ['#7ad0c0', '#2f9a92', '#0e3a36'], legL: 1.4, neck: .9, beakL: 1.3, crest: ['#e8c040', '#c8281a', '#e8c040'], crestL: 11, beak: '#e8c040', eye: '#c8281a', legC: '#3a2a20', k: .96, mk: MK }, 'fu', 106, ['啄', '弃沙', '帝下两坛'], '', '大荒东经：有五采之鸟，相乡弃沙。惟帝俊下友。帝下两坛，采鸟是司。'],
  wanghai: ['王亥', 'man', { c1: '#5a3a14', c2: '#b8862a', skin: '#c8a070', arm: 2, sash: '#c8281a' }, 'dun', 98, ['牧', '操鸟', '食其头'], '', '大荒东经：有人曰王亥，两手操鸟，方食其头。'],
  yufu: ['鱼妇', 'naga', { c1: '#2a3a4a', c2: '#5a7a8a', c3: '#a8c8d0', r1: '#1a2a34', r2: '#3a5a6a', dragon: 1, horn: 1, hair: '#1a2a34', eye: '#c8281a', big: 1.05 }, 'kong', 96, ['蛇化', '偏枯', '复苏'], 'psn', '大荒西经：有鱼偏枯，名曰鱼妇。颛顼死即复苏。风道北来，天乃大水泉，蛇乃化为鱼，是为鱼妇。', { n: '死即复苏', d: '头一次被打倒时，带三成五气血站起来。', undying: .35 }],
  wuhui: ['吴回', 'man', { c1: '#7a1c10', c2: '#d8502a', skin: '#c89878', oneArm: 1, weap: 'sword', sash: '#e8c860' }, 'she', 108, ['火', '奇左', '回禄'], 'burn', '大荒西经：有人名曰吴回，奇左，是无右臂。'],
};
// 精英和后加的首领：书里的凶兽。[名字, 身架子, 画法, 类型, 速度, 三个招名, 状态, 原文, 出处, 形状, 天赋, 自己写的三个招（有这一项的算首领）]
const ELITES = {
  zhi: ['彘', 'quad', { c1: '#7a4a1c', c2: '#d0923a', c3: '#f0c878', big: 1.22, stripe: '#2a1810', tail: 2, tailC: '#2a1810', mane: 1, eye: '#f8d040' }, 'zhan', 102, ['扑咬', '吠', '食人'], 'brk', '浮玉之山有兽焉，其状如虎而牛尾，其音如吠犬，其名曰彘，是食人。', '南山经', '其状如虎而牛尾', { n: '食人', d: '每打倒一个，回自己三成气血。', kill(X, u) { X.heal(u, u, u.maxhp * .3); } }],
  tulou: ['土蝼', 'quad', { c1: '#6a5e4c', c2: '#b8a888', c3: '#f0e6d0', big: 1.18, horns: 4, wool: 'rgba(90,78,60,.6)', snout: 12, eye: '#c8281a' }, 'zhan', 100, ['角抵', '四角冲', '食人'], '', '昆仑之丘有兽焉，其状如羊而四角，名曰土蝼，是食人。', '西山经', '其状如羊而四角', { n: '四角', d: '打身上有盾的敌人，伤害多五成。', dmg: (a, d) => d.shield > 0 ? 1.5 : 1 }],
  zhuhuai: ['诸怀', 'quad', { c1: '#241c18', c2: '#4e3c32', c3: '#8a6e58', big: 1.3, horns: 4, hornC: '#d8c8a8', tail: 2, mane: 1, snout: 15, eye: '#f0e0c0' }, 'dun', 88, ['角挑', '鸣雁声', '食人'], 'down', '北岳之山有兽焉，其状如牛，而四角、人目、彘耳，其名曰诸怀，其音如鸣雁，是食人。', '北山经', '其状如牛而四角', { n: '鸣雁', d: '受到的伤害少两成；每次轮到它，回半成气血。', aura: (p, d) => p === d ? .8 : 1, turn(X, u) { X.heal(u, u, u.maxhp * .05); } }],
  heyu: ['合窳', 'quad', { c1: '#8a6a1c', c2: '#d8b040', c3: '#f4dc84', big: 1.2, tail: 2, tailC: '#c8281a', mane: 1, snout: 16, tusk: 1, ear: -2 }, 'kong', 98, ['咬', '婴啼', '大水'], 'frz', '剡山有兽焉，其状如彘而人面，黄身而赤尾，其名曰合窳，其音如婴儿。是兽也，食人，亦食虫蛇，见则天下大水。', '东山经', '其状如彘，黄身赤尾', { n: '见则大水', d: '开场让对面全体冰冻。', start(X, u) { for (const d of X.foes(u)) X.addSt(u, d, 'frz', 2); } }],
  mafu: ['马腹', 'quad', { c1: '#7a4a1c', c2: '#d0923a', c3: '#f0c878', big: 1.25, stripe: '#2a1810', snout: 13, mane: 1 }, 'xi', 114, ['虎爪', '婴啼', '食人'], '', '蔓渠之山有兽焉，其名曰马腹，其状如人面虎身，其音如婴儿，是食人。', '中山经', '虎身，其音如婴儿', { n: '婴啼', d: '开场抢先出手；打气血不到一半的敌人，伤害多四成。', start(X, u) { u.av *= .3; }, dmg: (a, d) => d.hp / d.maxhp < .5 ? 1.4 : 1 }],
  jiaochong: ['骄虫', 'man', { c1: '#3a2a10', c2: '#b8862a', skin: '#e4cda4', heads: 2, big: 1.4, swarm: 1, arm: 2, hair: '#1a1210', sash: '#2a1c0c', eye: '#c8281a', horn: '#3a2a10' }, 'kong', 104, [], 'psn', '平逢之山有神焉，其状如人而二首，名曰骄虫，是为螫虫，实惟蜂蜜之庐。', '中山经', '其状如人而二首', { n: '二首', d: '两个头各管各的：每一轮连着出手两次。', turn(X, u) { if (u.f.two) u.f.two = 0; else { u.f.two = 1; u.f.again = 1; } } },
    [{ n: '螫', sh: 'one', mul: 1, add: { psn: 2 }, d: '螫正对面那一列最前面的，染疫。' },
      { n: '蜂群', sh: 'rand', cd: 2, d: '放出蜂群，随机螫五下，螫到谁谁染疫。', fx(X, u) { for (let i = 0; i < 5; i++) { const L = X.foes(u); if (!L.length) break; const d = L[Math.floor(X.R() * L.length)]; X.hit(u, d, .45); X.addSt(u, d, 'psn', 2); } } },
      { n: '蜂蜜之庐', sh: 'all', d: '敌方全体受伤、染疫，后排被螫晕。', fx(X, u, ts) { const bk = Math.max(...ts.map(v => v.row)), mixed = ts.some(v => v.row !== bk); for (const d of ts) { X.hit(u, d, .6, { ult: 1 }); X.addSt(u, d, 'psn', 3); if (mixed && d.row === bk) X.addSt(u, d, 'stun', 1); } } }]],
  yanhuo: ['厌火', 'quad', { c1: '#0e0c0c', c2: '#2a2422', c3: '#5a4a44', big: 1.2, fire: 1, eye: '#ff6a2a', snout: 12 }, 'she', 106, ['吐火', '火舌', '烈焰'], 'burn', '厌火国在其国南，兽身黑色，生火出其口中。', '海外南经', '兽身黑色，口中生火', { n: '生火', d: '打烧着的敌人，伤害多三成。', dmg: (a, d) => d.st.burn ? 1.3 : 1 }],
  zaochi: ['凿齿', 'man', { c1: '#3a2a1c', c2: '#7a5a3a', skin: '#c8a888', big: 1.45, tusk: 1, weap: 'spear', shield: 1, hair: '#1a1210', eye: '#c8281a', sash: '#c8281a' }, 'dun', 96, [], 'brk', '羿与凿齿战于寿华之野，羿射杀之。在昆仑虚东。羿持弓矢，凿齿持盾。', '海外南经', '齿如凿，持盾', { n: '持盾', d: '身上有盾时，受到的伤害少四成。', aura: (p, d) => p === d && d.shield > 0 ? .6 : 1 },
    [{ n: '凿', sh: 'one', mul: 1.1, add: { brk: 2 }, d: '长牙凿在正对面那一列最前面的身上，破甲。' },
      { n: '举盾', sh: 'self', cd: 2, d: '举起盾：嘲讽，身上一层盾。', fx(X, u) { X.addSt(u, u, 'taunt', 2); X.shield(u, u, u.maxhp * .2); } },
      { n: '寿华之战', sh: 'col', mul: 1.6, pre: { brk: 2 }, d: '长矛贯穿一整列，先破甲再打。' }]],
  bingfeng: ['并封', 'quad', { c1: '#0e0c0c', c2: '#2a2624', c3: '#5a544e', big: 1.2, head2: 1, mane: 1, snout: 15, tusk: 1, tail: 9, eye: '#f0c030' }, 'dun', 90, ['前咬', '皮糙', '两头堵'], '', '并封在巫咸东，其状如彘，前后皆有首，黑。', '海外西经', '如彘，前后皆有首', { n: '前后皆有首', d: '两个头：每一轮连着出手两次。', turn(X, u) { if (u.f.two) u.f.two = 0; else { u.f.two = 1; u.f.again = 1; } } }],
  xingtian: ['刑天', 'man', { c1: '#5a1c14', c2: '#b8442a', skin: '#c89878', big: 1.5, noHead: 1, weap: 'axe', shield: 1, sash: '#c9a24b' }, 'zhan', 100, [], '', '刑天与帝至此争神，帝断其首，葬之常羊之山。乃以乳为目，以脐为口，操干戚以舞。', '海外西经', '以乳为目，以脐为口', { n: '猛志固常在', d: '头一次被打倒时不倒：带三成气血站起来，攻击提高三成。', undying: .3 },
    [{ n: '戚', sh: 'one', mul: 1.2, d: '一斧劈在正对面那一列最前面的身上。' },
      { n: '干', sh: 'self', cd: 3, d: '举盾：身上一层盾，谁打他谁挨三成。', fx(X, u) { X.shield(u, u, u.maxhp * .18); X.addSt(u, u, 'thorn', 2); } },
      { n: '干戚之舞', sh: 'all', d: '舞干戚：敌方全体受伤；自己每少四分之一气血，多打两成。', fx(X, u, ts) { const q = 1 + Math.floor((1 - u.hp / u.maxhp) * 4) * .2; for (const d of ts) X.hit(u, d, .75 * q, { ult: 1 }); } }]],
  luoluo: ['罗罗', 'quad', { c1: '#123a3a', c2: '#2f8a84', c3: '#8ad0c4', big: 1.25, stripe: '#0c2424', eye: '#f8e060', snout: 13 }, 'xi', 118, ['扑', '啸', '食人'], '', '北海内有青兽焉，状如虎，名曰罗罗。', '海外北经', '青兽，状如虎', { n: '青兽', d: '开场抢先出手，头一下必定暴击。', start(X, u) { u.av *= .25; u.f.first = 1; }, crit: a => { if (a.f.first) { a.f.first = 0; return true; } return false; } }],
  xiangliu: ['相柳', 'hydra', { c1: '#123424', c2: '#2f7a54', c3: '#8ac49a' }, 'kong', 98, [], 'psn', '共工之臣曰相柳氏，九首，以食于九山。相柳之所抵，厥为泽溪。禹杀相柳，其血腥，不可以树五谷种。相柳者，九首人面，蛇身而青。', '海外北经', '九首，蛇身而青', { n: '所抵为泽', d: '每次轮到它，对面全体染疫。', turn(X, u) { for (const d of X.foes(u)) X.addSt(u, d, 'psn', 2); } },
    [{ n: '九首', sh: 'rand', d: '九个头里伸出三个，随机各咬一口。', fx(X, u) { for (let i = 0; i < 3; i++) { const L = X.foes(u); if (!L.length) break; X.hit(u, L[Math.floor(X.R() * L.length)], .5); } } },
      { n: '泽溪', sh: 'all', cd: 3, mul: .5, add: { frz: 2 }, d: '把脚下变成沼泽：敌方全体受伤，出手变慢。' },
      { n: '食于九山', sh: 'rand', d: '九个头各咬一口，咬到谁算谁。', fx(X, u) { for (let i = 0; i < 9; i++) { const L = X.foes(u); if (!L.length) break; X.hit(u, L[Math.floor(X.R() * L.length)], .55, { ult: 1 }); } } }]],
  shebishi: ['奢比尸', 'quad', { c1: '#3a2a4a', c2: '#7a5a8a', c3: '#b89ac0', big: 1.2, snout: 12, ear: 7, tail: 2, earSnake: 1, eye: '#2a6a4a' }, 'kong', 100, ['蛇信', '大耳', '尸气'], 'psn', '奢比之尸在其北，兽身、人面、大耳，珥两青蛇。', '海外东经', '兽身大耳，珥两青蛇', { n: '珥两青蛇', d: '每次轮到它，耳上的蛇先咬对面随便一只一口，染疫。', turn(X, u) { const L = X.foes(u); if (L.length) { const d = L[Math.floor(X.R() * L.length)]; X.hit(u, d, .4); X.addSt(u, d, 'psn', 2); } } }],
  tianwu: ['天吴', 'cat', { c: ['#7cc4c0', '#2c7a84', '#123c4c'], belly: '#f4e090', stripe: 'rgba(240,200,80,.85)', tails: 8, tailC: [[0, '#123c4c'], [.5, '#2c7a84'], [1, '#f4e090']], ruff: ['#2c7a84', '#f4e090'], eye: '#1c5a6a', k: 1.22, mk: 'rgba(244,224,144,.95)',
      extra(s, t, a, hx, hy) { for (const [x, col] of [[-12, '#2c7a84'], [-4, '#123c4c'], [5, '#2c7a84'], [12, '#123c4c']]) { leg(x, 4, x + 4, 16, x + 1, 28.5, 6.4, col); } for (const i of [0, 6, 1, 5, 2, 4, 3]) { const an = -3.0 + i * .42, x = hx - 4 + Math.cos(an) * 20, y = hy - 3 + Math.sin(an) * 18 + Math.sin(t * 2 + i) * .8; brushP(qPts(hx - 6, hy + 4, (hx + x) / 2 - 3, (hy + y) / 2, x - 2, y + 3, 5), W_TAPER(6, 4), '#2c7a84'); c.save(); c.translate(x, y); c.rotate(-.4 + i * .12); c.scale(.5, .5); headCat({ stripe: 'rgba(240,200,80,.85)', eye: '#f8e060', ruff: ['#2c7a84', '#f4e090'] }, s, t, a, '#7cc4c0', '#2c7a84', '#123c4c', '#f4e090'); c.restore(); } } }, 'zhan', 104, [], 'frz', '朝阳之谷，神曰天吴，是为水伯。在虹虹北两水间。其为兽也，八首人面，八足八尾，皆青黄。', '海外东经', '八首，八足八尾', { n: '水伯', d: '每次轮到它，回自己半成气血。', turn(X, u) { X.heal(u, u, u.maxhp * .05); } },
    [{ n: '虎爪', sh: 'one', mul: 1.2, d: '打正对面那一列最前面的。' },
      { n: '浪', sh: 'row', cd: 2, mul: .85, add: { frz: 2 }, d: '一道浪打过一排，全部冰冻。' },
      { n: '朝阳之谷', sh: 'all', d: '八个头一齐吼，大水漫过来：敌方全体受伤、冰冻，出手推后。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .7, { ult: 1 }); X.addSt(u, d, 'frz', 2); X.push(d, .4); } } }]],
  xiaoyang: ['枭阳', 'man', { c1: '#14100e', c2: '#3a302a', skin: '#5a4a40', big: 1.42, furry: '#0e0a08', hair: '#0e0a08', lips: 1, weap: 'staff', eye: '#f0e0a0' }, 'kong', 102, ['抓', '笑', '反踵'], 'down', '枭阳国在北朐之西，其为人人面长唇，黑身有毛，反踵，见人则笑，左手操管。', '海内南经', '人面长唇，黑身有毛，见人则笑', { n: '见人则笑', d: '每次轮到它，先冲对面随便一只笑：攻击降低，三成半机会吓晕。', turn(X, u) { const L = X.foes(u); if (L.length) { const d = L[Math.floor(X.R() * L.length)]; X.addSt(u, d, 'down', 2); if (X.R() < .35) X.addSt(u, d, 'stun', 1); } } }],
  bashe: ['巴蛇', 'snake', { c1: '#14201c', c2: '#3a5a48', big: 1.5, bands: ['#2f8a7a', '#d8b040', '#c8402a', '#141414'], tusks: 1, eye: '#ff6a2a' }, 'zhan', 96, [], 'psn', '巴蛇食象，三岁而出其骨，君子服之，无心腹之疾。其为蛇青黄赤黑。', '海内南经', '食象，三岁而出其骨', { n: '食象', d: '每吞下一个，回自己两成气血，攻击永久提高两成。', kill(X, u) { X.heal(u, u, u.maxhp * .2); u.atk *= 1.2; } },
    [{ n: '噬', sh: 'one', mul: 1.15, add: { psn: 2 }, d: '咬正对面那一列最前面的，染疫。' },
      { n: '缠', sh: 'atk', cd: 3, mul: .8, add: { stun: 1 }, d: '缠住对面攻击最高的，勒晕一回合。' },
      { n: '吞象', sh: 'low', d: '张开嘴吞向血最少的：三倍伤害；吞不下去的，破甲。', fx(X, u, ts) { const d = ts[0]; X.hit(u, d, 3, { ult: 1 }); if (d.alive) X.addSt(u, d, 'brk', 3); } }]],
  weichen: ['危', 'man', { c1: '#3a2a1c', c2: '#6a5038', skin: '#c8a888', big: 1.4, bound: 1, hair: '#1a1210', eye: '#c8281a' }, 'zhan', 104, ['撞', '挣', '弑'], 'brk', '贰负之臣曰危，危与贰负杀窫窳。帝乃梏之疏属之山，桎其右足，反缚两手与发，系之山上木。', '海内西经', '桎其右足，反缚两手与发', { n: '桎梏', d: '被捆着：每挨一下，攻击提高半成，最多八次。', struck(X, d) { if ((d.f.rg || 0) < 8) { d.f.rg = (d.f.rg || 0) + 1; d.atk *= 1.04; } } }],
  erfu: ['贰负', 'naga', { c1: '#3a2a10', c2: '#9a7428', c3: '#e8cc7a', r1: '#1c1410', r2: '#4a3424', big: 1.2, blade: 1, hair: '#1a1210', eye: '#c8281a', sash: '#c8281a' }, 'xi', 116, [], 'brk', '贰负之臣曰危，危与贰负杀窫窳。帝乃梏之疏属之山。贰负神，其为物人面蛇身。', '海内西经', '蛇身，杀窫窳者', { n: '弑', d: '开场抢先出手；每次轮到他，先给对面血最少的补一刀。', start(X, u) { u.av *= .3; }, turn(X, u) { const d = X.lowFoe(u); if (d) X.hit(u, d, .3); } },
    [{ n: '刺', sh: 'back', mul: 1.1, d: '绕到后排刺一刀。' },
      { n: '合谋', sh: 'allies', cd: 3, d: '和同伙合计：同伙全体攻击提高，自己下一下必定暴击。', fx(X, u, ts) { for (const p of ts) X.addSt(u, p, 'up', 2); u.f.dive = 1; } },
      { n: '杀神', sh: 'low', d: '扑向血最少的：两倍半伤害；打倒了就马上再动一次。', fx(X, u, ts) { const d = ts[0]; X.hit(u, d, 2.5, { ult: 1 }); if (!d.alive) u.f.again = 1; } }]],
  jubishi: ['据比尸', 'man', { c1: '#2a3430', c2: '#56685e', skin: '#a8b8a8', big: 1.4, tilt: .7, oneArm: 1, hair: '#1a1a1a', eye: '#f0f0d0' }, 'dun', 90, ['撞', '尸立', '折颈'], 'down', '据比之尸，其为人折颈披发，无一手。', '海内北经', '折颈披发，无一手', { n: '尸', d: '不会被眩晕、魅惑、冰冻；受到的伤害少一成半。', start(X, u) { u.f.immune = 99; }, aura: (p, d) => p === d ? .85 : 1 }],
  bingyi: ['冰夷', 'man', { c1: '#1f4a6a', c2: '#5a9ac0', skin: '#e8f0f4', big: 1.36, ride: ['#123a54', '#4b9fbd', '#e8f4f6'], hair: '#f4fbff', guan: 1, sash: '#e8f4f6', trim: '#e8f4f6', arm: 2, eye: '#1f6480' }, 'kong', 100, [], 'frz', '从极之渊深三百仞，维冰夷恒都焉。冰夷人面，乘两龙。', '海内北经', '人面，乘两龙', { n: '从极之渊', d: '每次轮到他，对面随便两只冰冻。', turn(X, u) { const L = X.foes(u).slice(); for (let i = 0; i < 2 && L.length; i++) X.addSt(u, L.splice(Math.floor(X.R() * L.length), 1)[0], 'frz', 2); } },
    [{ n: '龙', sh: 'col', mul: 1, add: { frz: 2 }, d: '一条龙贯穿一整列，冰冻。' },
      { n: '渊', sh: 'all', cd: 3, d: '把对面拖进深渊：全体受伤，出手推后。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .5); if (d.alive) X.push(d, .35); } } },
      { n: '乘两龙', sh: 'all', d: '两条龙各扫一遍：全体受伤；冻着的再挨一下。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .65, { ult: 1 }); if (d.alive && d.st.frz) X.hit(u, d, .5, { ult: 1 }); } } }]],
  yanwei: ['延维', 'naga', { c1: '#2a1440', c2: '#6a3a9a', c3: '#c8a0e8', r1: '#3a1c5a', r2: '#8a52c0', big: 1.12, heads: 2, hat: '#c8281a', eye: '#3a1c5a', sash: '#ecbc4c' }, 'fu', 104, ['咬', '飨', '伯天下'], '', '有神焉，人首蛇身，长如辕，左右有首，衣紫衣，冠旃冠，名曰延维，人主得而飨食之，伯天下。', '海内经', '蛇身，左右有首，衣紫衣', { n: '伯天下', d: '有它撑腰：开场让同伙全体攻击永久提高两成。', start(X, u) { for (const p of X.pals(u)) if (p !== u) p.atk *= 1.2; } }],
  leishen: ['雷神', 'naga', { c1: '#123a54', c2: '#2f7fa8', c3: '#a8dcec', r1: '#1c3a5a', r2: '#4a80b0', big: 1.25, dragon: 1, drum: 1, fin: '#ecbc4c', hair: '#f4fbff', horn: '#efe2c4', eye: '#1f6480' }, 'she', 102, [], 'stun', '雷泽中有雷神，龙身而人头，鼓其腹。在吴西。', '海内东经', '龙身，鼓其腹则雷', { n: '鼓其腹', d: '每次轮到他，先落一道雷：劈对面随便一只，三成机会劈晕。', turn(X, u) { const L = X.foes(u); if (L.length) { const d = L[Math.floor(X.R() * L.length)]; X.hit(u, d, .4); if (X.R() < .3) X.addSt(u, d, 'stun', 1); } } },
    [{ n: '雷', sh: 'one', mul: 1.15, d: '一道雷劈在正对面那一列最前面的身上。' },
      { n: '鼓腹', sh: 'self', cd: 3, d: '拍肚皮：自己攻击提高，身上一层盾。', fx(X, u) { X.addSt(u, u, 'up', 3); X.shield(u, u, u.maxhp * .15); } },
      { n: '雷泽', sh: 'all', d: '满天落雷：敌方全体受伤，后排被劈晕。', fx(X, u, ts) { const bk = Math.max(...ts.map(v => v.row)), mixed = ts.some(v => v.row !== bk); for (const d of ts) { X.hit(u, d, .7, { ult: 1 }); if (mixed && d.row === bk) X.addSt(u, d, 'stun', 1); } } }]],
  kuafu: ['夸父', 'man', { c1: '#5a3a14', c2: '#b8862a', skin: '#d8a870', big: 1.55, snakes: 1, snakesC: ['#e8c030', '#e8c030', '#7a5a10'], weap: 'staff', hair: '#2a1c10', sash: '#c8281a', eye: '#c8281a' }, 'zhan', 108, ['杖', '逐日', '饮河'], 'burn', '大荒之中，有山名曰成都载天。有人珥两黄蛇，把两黄蛇，名曰夸父。夸父不量力，欲追日景，逮之于禺谷。应龙已杀蚩尤，又杀夸父。', '大荒北经', '珥两黄蛇，把两黄蛇', { n: '逐日', d: '越追越快：每次轮到他，攻击提高一成，最多八次。应龙打他，伤害多五成。', turn(X, u) { if ((u.f.rn || 0) < 8) { u.f.rn = (u.f.rn || 0) + 1; u.atk *= 1.1; } }, hurt: (d, a) => a.k === 'yinglong' ? 1.5 : 1 }],
  chiyou: ['蚩尤', 'man', { c1: '#2a1c14', c2: '#7a4a24', skin: '#a8703a', big: 1.6, xarms: 1, weap: 'axe', horn: '#d8c8a8', eyes: 4, hair: '#0e0a08', sash: '#c8281a', trim: '#c9a24b', eye: '#ff5a2a' }, 'zhan', 104, [], 'brk', '蚩尤作兵伐黄帝，黄帝乃令应龙攻之冀州之野。应龙畜水，蚩尤请风伯雨师，纵大风雨。黄帝乃下天女曰魃，雨止，遂杀蚩尤。', '大荒北经', '作兵伐黄帝', { n: '作兵', d: '五兵轮着使：每一轮换一样，依次带破甲、灼烧、冰冻。应龙打他，伤害多五成。', turn(X, u) { u.f.w = ((u.f.w || 0) + 1) % 3; }, hurt: (d, a) => a.k === 'yinglong' ? 1.5 : 1 },
    [{ n: '五兵', sh: 'one', d: '换一样兵器，砍正对面那一列最前面的。', fx(X, u, ts) { const d = ts[0]; X.hit(u, d, 1.2); X.addSt(u, d, ['brk', 'burn', 'frz'][u.f.w || 0], 2); } },
      { n: '兵阵', sh: 'row', cd: 2, d: '兵器扫过一排，带着这一轮的兵器效果。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .8); X.addSt(u, d, ['brk', 'burn', 'frz'][u.f.w || 0], 2); } } },
      { n: '风伯雨师', sh: 'all', d: '请来风伯雨师，纵大风雨：敌方全体受伤、冰冻，出手推后；自己攻击提高。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .8, { ult: 1 }); X.addSt(u, d, 'frz', 2); if (d.alive) X.push(d, .3); } X.addSt(u, u, 'up', 3); } }]],
};
const ST_MAT = { burn: 'fire', frz: 'ice', psn: 'wind', brk: 'thunder', stun: 'thunder', down: 'ice', '': 'wind' };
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
  const [n, tpl, P, ty, spd, nm, st, yuan, tal] = MONS[k], tl = FOE_TAL[ty];
  BEASTS.push({ k, n, py: '', r: 0, role: ty, spd, mat: ST_MAT[st], jing: '妖物', m: {}, mv: [], aw: '', yuan, zz: TYPES[ty][1], foe: 1 }); BK[k] = BEASTS[BEASTS.length - 1]; BK[k].i = BEASTS.length - 1;
  KITS[k] = { ty, spd, tal: tal || Object.assign({ n: tl[0], d: tl[1] }, tl[2]), mv: FOE_TPL[ty](nm, st ? { [st]: 2 } : null) };
  if (typeof ART !== 'undefined') { ART[k] = (s, t) => { yaoqi(YQ[st], t, tpl === 'man' || tpl === 'bird' ? 18 : 26); FOE_ART[tpl](P, s, t); }; ART_FRAME[k] = { qr: [0, -16, .98], br2: [0, -16, 1], small: [0, -10, 1.1], serp: [0, -14, 1] }[tpl] || [tpl === 'man' ? 2 : 0, tpl === 'man' ? -10 : -6, 1.25]; }
}
for (const k in ELITES) {
  const [n, tpl, P, ty, spd, nm, st, yuan, jing, zz, tal, mv] = ELITES[k];
  BEASTS.push({ k, n, py: '', r: mv ? 2 : 1, role: ty, spd, mat: ST_MAT[st], jing, m: {}, mv: [], aw: '', yuan, zz, foe: 1, elite: mv ? 0 : 1 }); BK[k] = BEASTS[BEASTS.length - 1]; BK[k].i = BEASTS.length - 1;
  KITS[k] = { ty, spd, tal, mv: mv || FOE_TPL[ty](nm, st ? { [st]: 2 } : null) };
  if (typeof ART !== 'undefined') { ART[k] = (s, t) => { yaoqi('#7a1c14', t, 34); FOE_ART[tpl](P, s, t); }; ART_FRAME[k] = [2, -10, 1.05]; }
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

/* ---------- 四个老首领重画：原先是第二版的画，鼓、狍鸮、九凤、共工脸上还贴着人面。这里按现在的画法换掉（猾褢、蜚不动） ---------- */
if (typeof ARTB !== 'undefined') {
  const OLD4 = {
    // 狍鸮：羊身，其目在腋下，虎齿人爪
    paoxiao: ['quad', { c1: '#6a6252', c2: '#cfc6b0', c3: '#f6f0e0', big: 1.32, wool: 'rgba(120,108,88,.55)', horns: 2, hornC: '#b8a888', tusk: 1, snout: 12, tail: 9, noEye: 1,
      extra(s, t, a) { glow(10, 4, 10 + a * 5, 'rgba(255,90,60,.45)'); eyeAlmond(10, 4, 5.4, s.st ? .6 : 3 + a, 0, s.st ? '#c8b8a8' : '#f8d040', '#140806', true); brushP(qPts(4, 1, 10, -2, 16, 1, 5), W_LEAF(1.6), '#3a3024'); } }],
    // 鼓：龙身。钟山之子
    gu: ['snake', { c1: '#0c2c28', c2: '#1f6a5c', band: '#7ac0a8', big: 1.4, legs: 1, horn: '#efe2c4', beast: 1, eye: '#f8d040' }],
    // 九凤：九首，鸟身
    jiufeng: ['rbird2', { c: ['#f8b860', '#e0662a', '#7a2410'], wing: [[0, '#7a2410'], [.4, '#e0662a'], [.75, '#f8d468'], [1, '#fff6dc']], wingA: [-.6, -2.05], wingS: [-.9, -1.1], wingL: 1.15, fly: 1, pitch: -.1, hook: 1, beak: '#f8d468', eye: '#fff0a0', tail: 'long', tailC: ['#e0662a', '#f8b860', '#f8d468'], k: 1.15, mk: MK,
      extra(s, t, a, hx, hy) { for (const i of [0, 7, 1, 6, 2, 5, 3, 4]) { const an = -3.0 + i * .38, R2 = i % 2 ? 23 : 16, x = hx - 4 + Math.cos(an) * R2, y = hy - 2 + Math.sin(an) * R2 + Math.sin(t * 2.4 + i) * .8; brushP(qPts(hx - 5, hy + 5, (hx + x) / 2 - 3, (hy + y) / 2 + 2, x, y, 5), W_TAPER(4.4, 2.8), '#e0662a'); c.fillStyle = '#7a2410'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); c.fillStyle = '#f8b860'; c.beginPath(); c.arc(x + .3, y - .3, 4.2, 0, TAU); c.fill(); c.fillStyle = '#f8d468'; c.beginPath(); c.moveTo(x + 3, y - 2); c.quadraticCurveTo(x + 9, y - 2, x + 10, y + 2.4); c.quadraticCurveTo(x + 7, y + 1, x + 3, y + 1.6); c.fill(); c.fillStyle = s.st ? '#888' : '#7a1410'; c.beginPath(); c.arc(x + 1.2, y - .8, 1.2, 0, TAU); c.fill(); } } }],
    // 共工：蛇身，朱发
    gonggong: ['naga', { c1: '#0c1828', c2: '#2a4c72', c3: '#8ab4d8', r1: '#141c2c', r2: '#34485c', big: 1.38, blade: 1, hair: '#c8281a', horn: '#d8e4ec', sash: '#c8281a' }],
  };
  for (const k in OLD4) { ARTB[k] = (s, t) => { yaoqi('#7a1c14', t, 34); FOE_ART[OLD4[k][0]](OLD4[k][1], s, t); }; ART_FRAME[k] = [2, -12, 1.0]; ART_SCALE[k] = 1; }
}
