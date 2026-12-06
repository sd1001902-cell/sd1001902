/* ================= 立绘（五）：几副骨架，换颜色、换头、换角、换尾，配出不同的异兽 =================
   每副骨架都按立绘的画法来：三层受光色、关节朱卷、出招姿势。参数 P 决定是哪一只。 */

/* ----- 蹄类骨架：马、鹿、羊。P.c 身三色，P.head 头两色，P.stripe 虎纹，P.dapple 斑点，P.mane 鬃两色，
   P.tail 'plume' 大尾 / 'tuft' 牛尾 / 不写是短尾，P.horn 'four' 四角 / 'goat' 弯角，P.face 人面，P.wing 翼的色带，P.neck 颈长，P.k 个头 ----- */
function hoofRig(P) {
  return (s, t) => {
    const a = s.atk || 0, br = Math.sin(t * 2), [c1, c2, c3] = P.c, Tn = FX(s, c1, '#f4b094'), Tm = FX(s, c2, '#d0644a'), Td = FX(s, c3, '#8a2a1c'), [Wt, Wm] = P.head || [c1, c2], k = P.k || 1, nl = P.neck || 1, fl = Math.sin(t * 2.2) * .12 + a * .45, HG = (x0, y0, x1, y1) => lgrad(x0, y0, x1, y1, [[0, '#8a7a62'], [.5, P.hornC || '#efe2c4'], [1, '#fffaf0']]);
    shadow(0, 30, 38 * k, 6);
    c.save(); c.translate(a * 6, -a * 3); c.rotate(-a * .09); if (k !== 1) { c.translate(0, 30); c.scale(k, k); c.translate(0, -30); }
    // 尾
    if (P.tail === 'plume') for (let i = 0; i < 5; i++) { const sw = Math.sin(t * 2 + i) * 3, p = cPts(-27, -13, -42, -24 + i * 2, -60 + sw + i * 2, -8 + i * 6, -53 + sw + i * 3, 12 + i * 4, 16); brushP(p, v => W_PLUME(8.5)(v) + 1.6, 'rgba(60,40,20,.5)'); brushP(p, W_PLUME(8.5), lgrad(-27, -13, -52, 18, P.tailC)); brushP(p.slice(3, 13), W_LEAF(1), 'rgba(255,240,200,.5)'); }
    else if (P.tail === 'tuft') { brushP(cPts(-27, -12, -38, -12, -42, 2 + br, -38, 14, 10), W_TAPER(3.4, 1.6), Td); for (let i = 0; i < 4; i++) tuft(-38, 14, 1.1 + i * .35, 8, 2.8, P.tailC || Td, .1); }
    else for (let i = 0; i < 5; i++) tuft(-27, -14, 2.5 + i * .22 + br * .04, 10, 4.4, i % 2 ? Wt : Tm, .2);
    if (P.wing) featherFan(2, -20, -1.7 - fl, -.9, 7, 52, 11.5, P.wing);
    hoofLeg(-20, 0, -25, 14, -21, 29, 6.4, Td); hoofLeg(16, -2, 26 + a * 4, 4, 27 + a * 6, 17 - a * 8, 6, Td);
    // 身子
    blob([-28, -10, -30, -22, -14, -25 + br, 0, -24 + br, 12, -25 + br, 24, -23, 25, -10, 26, 0, 16, 5, 6, 5, -4, 6, -12, 4, -20, 5, -27, 5, -28, -2, -28, -10], lgrad(0, -25, 0, 6, [[0, Tn], [.55, Tm], [1, Td]]));
    if (P.stripe) for (const [x, l, q] of [[-21, 20, -.3], [-14, 23, -.2], [-7, 22, -.05], [0, 20, .1], [7, 18, .2], [14, 13, .3]]) brushP(qPts(x, -24.5 + br, x + q * 8 - 2.5, -24 + l * .5, x + q * 10, -24 + l, 8), W_LEAF(3.2), P.stripe);
    if (P.dapple) for (const [x, y, r] of [[-20, -15, 2.2], [-13, -19, 1.8], [-12, -9, 2], [-4, -17, 2.2], [-3, -7, 1.7], [5, -18, 1.8], [6, -9, 2], [13, -15, 1.6], [-22, -5, 1.6]]) { c.fillStyle = P.dapple; c.beginPath(); c.ellipse(x, y + br * .5, r, r * .8, .3, 0, TAU); c.fill(); }
    brushP(qPts(-18, 4, -4, 6.5, 14, 4, 8), W_LEAF(1.3), 'rgba(255,246,220,.55)');
    hoofLeg(-24, -2, -17, 13, -26, 29, 8.4, Tm, P.hoof || '#2a201a'); hoofLeg(20, -2, 15, 13, 18, 29, 7.6, Tm, P.hoof || '#2a201a');
    yunqi(-20, -9, 5.6, 2.4, 1, P.mk || JR, 1.4, 1.2); yunqi(16, -11, 4.8, 2.4, 1, P.mk || JR, 1.3, 1.2);
    if (P.wing) { featherFan(4, -18, -2.2 - fl * 1.2, -1.0, 8, 60, 13, P.wing); c.fillStyle = lgrad(-6, -24, 10, -10, [[0, Td], [1, Tm]]); c.beginPath(); c.ellipse(3, -17, 10.5, 6.6, -.55, 0, TAU); c.fill(); yunqi(3, -17, 4, 2.4, 1, 'rgba(248,230,192,.92)', 1.3, 1.1); }
    // 颈
    const hx = 33 + a * 2 - (1 - nl) * 5, hy = -47 * nl - (1 - nl) * 18 + br - a * 2;
    brushP(cPts(16, -13, 19, -13 - 15 * nl, 22, -13 - 25 * nl, hx - 3, hy + 3, 10), W_TAPER(16, 9.5), lgrad(14, -12, hx, hy, [[0, Tn], [.45, Wm], [1, Wt]]));
    if (P.mane) for (let i = 0; i < 10; i++) { const u = i / 9; tuft(12 + u * (hx - 20), -16 + u * (hy + 30), Math.PI + .55 - u * .7 + Math.sin(t * 2 + i) * .08, (15 - u * 4) * (P.maneL || 1), 4.4, P.mane[i % 2], .22); }
    // 角
    if (P.horn === 'four') for (const [dx, L, an, w] of [[-6, 17, -2.3, 2.6], [3, 18, -1.05, 2.8], [-4, 25, -1.85, 3.4], [0, 26, -1.4, 3.4]]) { const ex = hx + dx + Math.cos(an) * L, ey = hy - 7 + Math.sin(an) * L; brushP(qPts(hx + dx, hy - 7, hx + dx + Math.cos(an) * L * .5 + (an < -1.57 ? -3 : 3), hy - 7 + Math.sin(an) * L * .55, ex, ey, 8), W_TAPER(w, .5), HG(hx, hy - 7, ex, ey)); tuft(hx + dx + Math.cos(an) * L * .55, hy - 7 + Math.sin(an) * L * .55, an + (an < -1.57 ? .9 : -.9), 6, 1.8, P.hornC || '#efe2c4', .1); }
    if (P.horn === 'goat') for (const [o, w] of [[-3, 3.6], [1, 4.4]]) brushP(cPts(hx + o, hy - 8, hx + o, hy - 21, hx + o - 13, hy - 25, hx + o - 19, hy - 14, 12), W_TAPER(w, .6), HG(hx, hy - 8, hx - 18, hy - 16));
    // 耳、头
    for (const dx of [-4, 1]) { c.fillStyle = dx < 0 ? Wm : Wt; c.beginPath(); c.moveTo(hx + dx - 2.4, hy - 6); c.quadraticCurveTo(hx + dx - 3 - (P.face ? 4 : 0), hy - 15, hx + dx + 1 - (P.face ? 5 : 0), hy - 19); c.quadraticCurveTo(hx + dx + 3.4, hy - 13, hx + dx + 2.6, hy - 7); c.fill(); }
    if (P.face) {
      c.fillStyle = lgrad(hx - 6, hy - 10, hx + 12, hy + 12, [[0, '#fbeed2'], [1, '#e0c298']]); c.beginPath(); c.moveTo(hx - 7, hy - 5); c.bezierCurveTo(hx - 6, hy - 14, hx + 10, hy - 14, hx + 12.5, hy - 4); c.bezierCurveTo(hx + 14.5, hy + 3, hx + 11, hy + 10, hx + 6, hy + 12.5); c.bezierCurveTo(hx, hy + 14.5, hx - 7, hy + 8, hx - 7, hy - 5); c.fill();
      brushP(qPts(hx - 7, hy - 9, hx + 2, hy - 15, hx + 11, hy - 8, 8), W_LEAF(3), P.mane ? P.mane[0] : '#1c120c');
      for (const ex of [hx + 1.6, hx + 8.6]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, hy - 2, 2.7, s.st ? .4 : 1.3 + a * .6, 0, 0, TAU); c.fill(); if (!s.st) { c.fillStyle = P.eye || '#b8761a'; c.beginPath(); c.ellipse(ex + .4, hy - 2, 1.2, 1.3 + a * .4, 0, 0, TAU); c.fill(); } }
      brushP(qPts(hx - 2, hy - 4.4, hx + 1.6, hy - 6.2, hx + 4.6, hy - 4.4, 5), W_LEAF(1.6), '#1c120c'); brushP(qPts(hx + 5.8, hy - 4.6, hx + 9, hy - 6.2, hx + 12.2, hy - 3.6, 5), W_LEAF(1.6), '#1c120c');
      brushP(qPts(hx + 5.4, hy - 1, hx + 7.2, hy + 3, hx + 5, hy + 3.8, 5), W_TAPER(1, .5), 'rgba(120,70,40,.75)'); brushP(qPts(hx + 2.4, hy + 7, hx + 5.6, hy + 8 + a * 2, hx + 9, hy + 6.8, 5), W_LEAF(1.2 + a * 2), '#8a2a1c');
      c.fillStyle = '#c8281a'; c.beginPath(); c.arc(hx + 5, hy - 8.4, 1.2, 0, TAU); c.fill();
    } else {
      const sn = P.goat ? -4 : 0;
      c.fillStyle = lgrad(hx, hy - 10, hx + 10, hy + 14, [[0, Wt], [1, Wm]]); c.beginPath(); c.moveTo(hx - 7, hy - 4); c.bezierCurveTo(hx - 5, hy - 11, hx + 4, hy - 11, hx + 8, hy - 6); c.bezierCurveTo(hx + 13, hy - 1, hx + 20 + sn, hy + 6 + sn * .5, hx + 20.5 + sn, hy + 10.5 + sn * .5); c.bezierCurveTo(hx + 20 + sn, hy + 14.5 + sn * .5, hx + 14 + sn, hy + 15 + sn * .5, hx + 11 + sn * .6, hy + 12 + sn * .4); c.bezierCurveTo(hx + 5, hy + 9, hx - 6, hy + 8, hx - 7, hy - 4); c.fill();
      brushP(qPts(hx - 6, hy - 5, hx + 4, hy - 10.5, hx + 12, hy - 2, 8), W_LEAF(1.2), 'rgba(120,100,80,.45)');
      eyeAlmond(hx + 5, hy - 2.6, 3, 1.7, .5, s.st ? '#d8d0c0' : (P.eye || '#3a2a1c'), '#0e0a08');
      brushP(qPts(hx + 1.6, hy - 4.6, hx + 5, hy - 6.4, hx + 8.6, hy - 3.4, 5), W_LEAF(1.2), '#2c1b12');
      c.fillStyle = '#5a4034'; c.beginPath(); c.ellipse(hx + 18.4 + sn, hy + 9.2 + sn * .5, 1.1, .8, .5, 0, TAU); c.fill();
      c.fillStyle = '#7a2a1c'; c.beginPath(); c.moveTo(hx + 11.5 + sn * .6, hy + 11.6 + sn * .4); c.quadraticCurveTo(hx + 15 + sn, hy + 12.6 + a * 3.4 + sn * .5, hx + 19.6 + sn, hy + 12.4 + sn * .5); c.quadraticCurveTo(hx + 15 + sn, hy + 11.8 + sn * .5, hx + 11.5 + sn * .6, hy + 11.6 + sn * .4); c.fill();
      if (P.goat) for (let i = 0; i < 4; i++) tuft(hx + 9 + i * 1.4, hy + 11, 1.5 + i * .12, 9 - i, 2.4, P.mane ? P.mane[i % 2] : Wm, .12);
    }
    if (P.extra) P.extra(s, t, a, hx, hy);
    c.restore();
    if (s.st) stunStars(34 + a * 6, hy - 24, t);
  };
}
// 英招：马身而人面，虎文而鸟翼，徇于四海
ART.yingzhao = hoofRig({ c: ['#f6d488', '#dca03c', '#96601c'], head: ['#f4e6c8', '#e2c898'], stripe: '#2a1810', mane: ['#2a1c14', '#4a3424'], maneL: 1.15, tail: 'plume', tailC: [[0, '#5a3a14'], [.5, '#dca03c'], [1, '#fff3d0']], face: 1, wing: [[0, '#6a4416'], [.4, '#dca03c'], [.74, '#fbeed2'], [1, '#ffffff']], hoof: '#c9a24b', k: 1.04 });
// 夫诸：如白鹿而四角，见则其邑大水
ART.fuzhu = hoofRig({ c: ['#fdfaf2', '#dfe6e4', '#9ab0b8'], head: ['#ffffff', '#e8eeec'], dapple: 'rgba(150,196,214,.6)', horn: 'four', hornC: '#d9e8ea', mk: 'rgba(63,138,168,.85)', eye: '#2a5a7a', hoof: '#4a6a7a', neck: .96,
  extra(s, t) { c.strokeStyle = 'rgba(90,160,196,.55)'; c.lineWidth = 1.2; for (let i = 0; i < 2; i++) { const r = 18 + i * 12 + (t * 5 % 12); c.globalAlpha = Math.max(0, 1 - (r - 18) / 26); for (const x of [-23, 18]) { c.beginPath(); c.ellipse(x, 30, r * .6, r * .1, 0, 0, TAU); c.stroke(); } } c.globalAlpha = 1; } });
// 葱聋：如羊而赤鬣
ART.conglong = hoofRig({ c: ['#f4efe2', '#d2c8b4', '#8e8470'], head: ['#fbf7ee', '#e4dccb'], mane: ['#d8402a', '#f08a3a'], maneL: 1.2, horn: 'goat', goat: 1, neck: .72, k: .92, eye: '#c9a24b' });
Object.assign(ART_SCALE, { yingzhao: .9, fuzhu: .9, conglong: .9 });
Object.assign(ART_FRAME, { yingzhao: [-6, -22, .96], fuzhu: [0, -24, 1.02], conglong: [0, -14, 1.1] });

/* ----- 猿类骨架：伏着身子，一只手撑地，一只手往前。P.c 毛三色，P.tip 鬣尖色，P.head 头色，P.ear 耳色和几只，P.foot 手脚色，P.tail 有没有尾，P.k 个头，P.fang 常露牙 ----- */
function apeRig(P) {
  return (s, t) => {
    const a = s.atk || 0, bob = Math.sin(t * 4) * 1.1, [c1, c2, c3] = P.c, D = FX(s, c3, '#6a2018'), M = FX(s, c2, '#a03828'), L = FX(s, c1, '#c86a50'), Sv = P.tip || '#d6ccb8', Hd = P.head ? FX(s, P.head, '#e09a80') : null, Ft = P.foot || D, k = P.k || 1, Wt = '#fbf5e9';
    shadow(-2, 30, 38 * k, 6);
    c.save(); c.translate(a * 8, -a * 3); if (k !== 1) { c.translate(0, 30); c.scale(k, k); c.translate(0, -30); }
    if (P.tail !== 0) { const tw = Math.sin(t * 2.2) * 4, tp = cPts(-27, 2, -52, 8, -64, -22 + tw, -45, -42 + tw, 18); brushP(tp, u => 9 - u * 5, 'rgba(20,14,12,.5)'); brushP(tp, W_TAPER(7, 2.6), lgrad(-27, 2, -45, -42, [[0, M], [.7, D], [1, Sv]])); for (let i = 0; i < 5; i++) tuft(-45, -42 + tw, -.9 - i * .5, 9, 2.6, i % 2 ? Sv : D, .15); }
    brushP(qPts(13, -15 + bob, 32, 2, 28, 27, 10), W_TAPER(8.5, 4.6), D); ovl(29.5, 28.6, 5, 2.6, 0, Ft);
    brushP(qPts(-19, 6, -32, 16, -24, 28, 8), W_TAPER(10, 5), D); ovl(-21, 29, 5.5, 2.4, 0, Ft);
    blob([-31, 6, -35, -14, -12, -33 + bob, 8, -29 + bob, 21, -25 + bob, 23, -6, 12, 6, 2, 14, -22, 14, -31, 6], lgrad(0, -33, 0, 14, [[0, L], [.42, M], [1, D]]));
    brushP(qPts(-20, 12, -6, 15, 10, 8, 8), W_LEAF(1.4), 'rgba(255,246,226,.4)');
    for (let i = 0; i < 15; i++) { const u = i / 14, x = -32 + u * 50, y = -10 - Math.sin(u * 2 + .3) * 22 + bob * u, an = -2.45 + u * 1.1 + Math.sin(t * 3 + i) * .05, len = 10 + (i % 3) * 3.5, ex = x + Math.cos(an) * len, ey = y + Math.sin(an) * len; brushP(qPts(x, y + 2, (x + ex) / 2 - 1.5, (y + ey) / 2, ex, ey, 6), W_TAPER(4.2, .4), lgrad(x, y, ex, ey, [[0, D], [.6, M], [1, Sv]])); }
    for (let i = 0; i < 6; i++) tuft(-20 + i * 6, 12, 1.6 + (i - 3) * .06, 7, 2.6, M, .1);
    c.fillStyle = lgrad(-16, -6, -12, 20, [[0, L], [1, M]]); c.beginPath(); c.ellipse(-15, 6, 10.5, 12.5, -.2, 0, TAU); c.fill();
    brushP(qPts(-12, 13, -20, 21, -10, 28, 8), W_TAPER(8.5, 4.6), M); ovl(-7, 29.2, 6, 2.6, 0, Ft);
    yunqi(-15, 5, 5, 2.5, 1, P.mk || JR, 1.3, 1.2);
    const hx = 27 + a * 4, hy = -31 + bob - a * 2, H1 = Hd || M, H2 = Hd ? P.head2 || Hd : D;
    for (let i = 0; i < 6; i++) tuft(hx - 7, hy - 3 + i * 2.4, Math.PI + .25 - i * .13, 10, 3.2, i % 2 ? H2 : H1, .1);
    c.fillStyle = lgrad(hx, hy - 13, hx, hy + 11, [[0, H1], [1, H2]]); c.beginPath(); c.ellipse(hx, hy, 12, 11, 0, 0, TAU); c.fill();
    const EC = P.ear || Wt, ears = [[hx - 9, hy - 7, 7.5, -.5], [hx - 1, hy - 12.5, 6.5, -.15]].concat(P.ears === 4 ? [[hx - 12, hy + 2, 6, -.9], [hx + 6, hy - 13.5, 5.4, .2]] : []);
    for (const [ex, ey, r, ro] of ears) { ovl(ex, ey, r + 1, r * 1.2 + 1, ro, 'rgba(40,30,26,.5)'); ovl(ex, ey, r, r * 1.2, ro, EC); ovl(ex + .6, ey + .8, r * .5, r * .7, ro, 'rgba(214,120,110,.6)'); }
    c.fillStyle = lgrad(hx, hy - 6, hx + 14, hy + 10, [[0, P.face || '#f0e2c4'], [1, P.face2 || '#c9b18a']]); c.beginPath(); c.moveTo(hx + 1, hy - 6); c.bezierCurveTo(hx + 10, hy - 9, hx + 18, hy - 3, hx + 18, hy + 3); c.bezierCurveTo(hx + 17, hy + 10, hx + 6, hy + 11, hx + 1, hy + 7); c.bezierCurveTo(hx - 2, hy + 3, hx - 2, hy - 3, hx + 1, hy - 6); c.fill();
    brushP(qPts(hx, hy - 6, hx + 8, hy - 10, hx + 15, hy - 5, 6), W_LEAF(3), H2);
    eyeAlmond(hx + 8.5, hy - 2.6, 3, 1.8, -.1, s.st ? '#d8d0c0' : (P.eye || '#f0b030'), '#140e0c', true);
    ovl(hx + 16.6, hy + 1.6, 1.3, 1, 0, '#2a1a14');
    const op = Math.max(a, P.fang ? .45 : 0);
    c.fillStyle = '#5a1810'; c.beginPath(); c.moveTo(hx + 8, hy + 6); c.quadraticCurveTo(hx + 13, hy + 6.8 + op * 4.5, hx + 17, hy + 5); c.quadraticCurveTo(hx + 13, hy + 5.4, hx + 8, hy + 6); c.fill();
    if (op > .25) { c.fillStyle = Wt; for (const x of [hx + 10.5, hx + 15]) { c.beginPath(); c.moveTo(x - 1, hy + 5.6); c.lineTo(x + 1, hy + 5.6); c.lineTo(x, hy + 8.8); c.fill(); } }
    const ax = 34 + a * 18, ay = 20 - a * 30;
    brushP(qPts(12, -17 + bob, 25 + a * 8, -6 - a * 8, ax, ay, 10), W_TAPER(9, 4.6), lgrad(12, -17, ax, ay, [[0, L], [1, M]]));
    ovl(ax + 1, ay + 1, 4.6, 3.2, .3, Ft); claws(ax + 1, ay, 1.1, Wt);
    yunqi(11, -13, 4.6, 2.4, 1, P.mk || JR, 1.2, 1.2);
    if (P.extra) P.extra(s, t, a, hx, hy);
    c.restore();
    if (s.st) stunStars(27 + a * 8, -54, t);
  };
}
// 朱厌：如猿而白首赤足，见则大兵
ART.zhuyan = apeRig({ c: ['#7a5a48', '#3e2c26', '#1c1412'], tip: '#c8281a', head: '#fbf5e9', head2: '#d8cfc0', ear: '#fbf5e9', foot: '#c8281a', face: '#e8c8a8', face2: '#c08a70', eye: '#ff5a2a', fang: 1, tail: 0, k: 1.12,
  extra(s, t, a, hx, hy) { brushP(qPts(hx + 3, hy - 3, hx + 9, hy - 6.4, hx + 15, hy - 6, 6), W_TAPER(1.8, .3), '#c8281a'); if (a > .2) glow(hx + 8, hy - 2, 9, `rgba(255,84,40,${a * .6})`); } });
// 白猿：堂庭之山多白猿
ART.baiyuan = apeRig({ c: ['#ffffff', '#ece6da', '#b4aa9a'], tip: '#ffffff', ear: '#f4d8cc', face: '#f6dcc8', face2: '#d8a890', foot: '#8a7a6a', eye: '#3a2a1c', mk: 'rgba(199,58,34,.7)', k: .94 });
// 长右：如禺而四耳，见则郡县大水
ART.changyou = apeRig({ c: ['#8fb4c4', '#4a7088', '#223c50'], tip: '#d8eef4', ear: '#e8f4f6', ears: 4, face: '#e6ecea', face2: '#a8bcc0', foot: '#1c3040', eye: '#f0d040', mk: 'rgba(232,244,246,.85)',
  extra(s, t) { c.fillStyle = 'rgba(150,210,230,.8)'; for (let i = 0; i < 5; i++) { const ph = (t * .5 + i * .2) % 1, x = -26 + i * 12, y = -34 + ph * 60; c.globalAlpha = 1 - ph; c.beginPath(); c.moveTo(x, y - 3.4); c.quadraticCurveTo(x + 2.4, y + 1, x, y + 2.4); c.quadraticCurveTo(x - 2.4, y + 1, x, y - 3.4); c.fill(); } c.globalAlpha = 1; } });

/* ----- 当康：如豚而有牙，其鸣自叫，见则天下大穰。金黄的一头猪，背上驮着穗子 ----- */
ART.dangkang = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 2) * .9, D = FX(s, '#7a4e14', '#7a2a20'), M = FX(s, '#d09a34', '#c05a40'), L = FX(s, '#f8dc8c', '#f0a080'), Tk = '#fffaf0', Gn = '#e8b430';
  shadow(0, 30, 40, 6); glow(0, -8, 56, 'rgba(250,210,110,.16)');
  c.save(); c.translate(a * 9, 0);
  const tw = Math.sin(t * 5) * 1.5; brushP(cPts(-35, -10, -45, -12, -47 + tw, -24, -39 + tw, -23, 10), W_TAPER(3.8, 1.4), D);
  hoofLeg(-22, 6, -27, 18, -24, 29, 9, D); hoofLeg(14, 8, 12 - a * 4, 19, 14 - a * 6, 29, 8.5, D);
  blob([-37, -4, -39, -22, -18, -29 + br, 0, -28 + br, 16, -29 + br, 30, -22, 31, -6, 32, 6, 22, 15, 10, 15, -4, 16.5, -16, 14, -26, 15, -34, 14, -37, 6, -37, -4], lgrad(0, -30, 0, 16, [[0, L], [.45, M], [1, D]]));
  brushP(qPts(-12, 13.4, 0, 16, 14, 13.4, 8), W_LEAF(1.5), 'rgba(255,246,210,.6)');
  yunqi(16, -8, 6, 2.4, 1, JR, 1.6, 1.3); yunqi(-25, -5, 5.4, 2.4, 1, JR, 1.4, 1.2); yunqi(-5, -10, 4, -1.2, 1, 'rgba(255,246,210,.7)', 1.2, 1.1);
  hoofLeg(-29, 8, -23, 19, -30 + a * 3, 29, 10.5, M, '#5a3a10'); hoofLeg(22, 8, 26 + a * 5, 18, 23 + a * 10, 29 - a * 5, 10, M, '#5a3a10');
  // 背上的穗子：一把一把垂着
  for (let i = 0; i < 9; i++) { const u = i / 8, x = 22 - u * 50, y = -28 + br - Math.sin(u * Math.PI) * 2, an = -1.3 - u * .6 + Math.sin(t * 2 + i) * .06, p = qPts(x, y + 2, x + Math.cos(an) * 12, y + Math.sin(an) * 14, x + Math.cos(an) * 16 - 6, y + Math.sin(an) * 12 + 2, 8); brushP(p, W_TAPER(1.4, .6), '#a87a1c'); for (let j = 3; j < 9; j += 1) for (const sd of [-1, 1]) tuft(p[j][0], p[j][1], an + sd * 1.1 - .3, 4.4, 2.2, j % 2 ? Gn : '#f8dc6c', .1); }
  const hx = 35 + a * 4, hy = -9 + br * .5 + a * 2;
  brushP(qPts(20, -16, 28, -18, hx - 2, hy - 1, 8), W_TAPER(27, 21), lgrad(20, -30, 36, 6, [[0, L], [1, D]]));
  c.fillStyle = M; c.beginPath(); c.moveTo(hx - 9, hy - 11); c.quadraticCurveTo(hx - 17, hy - 27, hx - 3, hy - 26); c.quadraticCurveTo(hx + 2, hy - 18, hx - 1, hy - 10); c.fill();
  c.fillStyle = 'rgba(232,150,130,.7)'; c.beginPath(); c.moveTo(hx - 8, hy - 13); c.quadraticCurveTo(hx - 12.5, hy - 23, hx - 4, hy - 23); c.quadraticCurveTo(hx - 1, hy - 18, hx - 3, hy - 12); c.fill();
  c.fillStyle = lgrad(hx, hy - 16, hx + 8, hy + 14, [[0, L], [.5, M], [1, D]]); c.beginPath(); c.moveTo(hx - 11, hy - 9); c.bezierCurveTo(hx - 5, hy - 17, hx + 8, hy - 15, hx + 13, hy - 9); c.bezierCurveTo(hx + 18, hy - 6, hx + 24, hy - 4, hx + 27, hy); c.bezierCurveTo(hx + 28.5, hy + 5, hx + 27, hy + 10.5, hx + 23, hy + 10.5); c.bezierCurveTo(hx + 16, hy + 13.5, hx + 6, hy + 15.5, hx - 2, hy + 11.5); c.bezierCurveTo(hx - 9, hy + 8, hx - 13, hy - 1, hx - 11, hy - 9); c.fill();
  ovl(hx + 25.4, hy + 5, 3.5, 5.4, .1, '#e8a088'); ovl(hx + 26, hy + 3.2, .9, 1.2, 0, '#5a2a1c'); ovl(hx + 26, hy + 7, .9, 1.2, 0, '#5a2a1c');
  // 牙：一对大的，往上弯
  for (const [x, y, w, L2] of [[hx + 15, hy + 10.5, 5.4, 22], [hx + 9, hy + 11.5, 4, 15]]) brushP(qPts(x, y, x + 7, y - L2 * .5, x + 1, y - L2, 10), W_TAPER(w, .5), lgrad(x, y, x, y - L2, [[0, '#c9a878'], [.4, Tk], [1, '#ffffff']]));
  eyeAlmond(hx + 6, hy - 5.4, 3.2, 1.9, .1, s.st ? '#c8b8a8' : '#3a2410', '#140a06'); brushP(qPts(hx, hy - 9, hx + 6, hy - 10, hx + 11.4, hy - 7.4, 6), W_LEAF(1.8), D);
  c.fillStyle = '#7a2a1c'; c.beginPath(); c.moveTo(hx + 8, hy + 12.4); c.quadraticCurveTo(hx + 15, hy + 13 + a * 5, hx + 22, hy + 11); c.quadraticCurveTo(hx + 15, hy + 12, hx + 8, hy + 12.4); c.fill();
  c.restore();
  if (s.st) stunStars(38 + a * 10, -44, t);
};

/* ----- 文鳐鱼：状如鲤鱼，鱼身而鸟翼，苍文而白首赤喙，以夜飞，见则天下大穰 ----- */
ART.wenyao = (s, t) => {
  const a = s.atk || 0, bob = Math.sin(t * 2.6) * 2.4, fl = Math.sin(t * 5) * .22 + a * .4, Q1 = FX(s, '#7ac0c8', '#f0b0a0'), Q2 = FX(s, '#2a7a90', '#c06a58'), Q3 = FX(s, '#123c54', '#7a2a20'), Wt = '#fbf7ee', Rd = '#d8402a', Gd = '#ecbc4c';
  const ST = [[0, Q3], [.4, Q2], [.74, '#cfe8ee'], [1, '#ffffff']];
  shadow(0, 30, 24, 4.4, .15); glow(0, -14, 50, 'rgba(180,215,255,.2)');
  c.save(); c.translate(a * 8, bob - 12 - a * 3); c.rotate(-.12 - a * .1);
  // 尾鳍
  for (const [an, L] of [[2.5, 26], [2.9, 22], [3.4, 22], [3.8, 26]]) { const ex = -26 + Math.cos(an) * L, ey = 2 + Math.sin(an) * L + Math.sin(t * 4 + an) * 2; brushP(qPts(-26, 2, -26 + Math.cos(an) * L * .5, 2 + Math.sin(an) * L * .5 + 2, ex, ey, 8), W_PLUME(8), lgrad(-26, 2, ex, ey, [[0, Q2], [.6, '#cfe8ee'], [1, Rd]])); }
  featherFan(-2, -8, -1.75 - fl, -.9, 7, 46, 10.5, ST);
  // 身子：一条纺锤
  blob([-28, 2, -22, -8, -6, -15, 8, -14, 20, -13, 30, -6, 31, 1, 30, 8, 18, 14, 4, 14, -8, 14, -22, 10, -28, 2], lgrad(0, -15, 0, 14, [[0, Q2], [.5, Q1], [1, Wt]]));
  // 苍文：鳞
  c.strokeStyle = 'rgba(18,60,84,.5)'; c.lineWidth = .9; for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const x = -20 + i * 5 + (j % 2) * 2.5, y = -8 + j * 5; if (x > 14 - j * 1.5) continue; c.beginPath(); c.arc(x, y, 3, -.9, .9); c.stroke(); }
  for (let i = 0; i < 6; i++) tuft(-16 + i * 6, -13 + Math.abs(i - 2.5) * .8, -1.9 + i * .1, 8 - Math.abs(i - 2.5), 3.4, i % 2 ? Q2 : Q3, .2);
  brushP(qPts(-18, 12, -12, 20, -4, 16, 6), W_LEAF(4.4), Q2); brushP(qPts(2, 13, 6, 20, 13, 15, 6), W_LEAF(3.6), Q2);
  featherFan(0, -5, -2.25 - fl * 1.2, -1.0, 8, 54, 12, ST);
  c.fillStyle = lgrad(-9, -12, 6, 2, [[0, Q3], [1, Q2]]); c.beginPath(); c.ellipse(-1, -4, 10, 6.2, -.5, 0, TAU); c.fill(); yunqi(-1, -4, 3.8, 2.4, 1, 'rgba(236,188,76,.92)', 1.2, 1.1);
  // 白首赤喙
  const hx = 25;
  c.fillStyle = lgrad(hx - 8, -12, hx + 8, 10, [[0, Wt], [1, '#dfe8e6']]); c.beginPath(); c.moveTo(hx - 8, -11.4); c.bezierCurveTo(hx, -13, hx + 8, -8, hx + 9, 0); c.bezierCurveTo(hx + 8, 7, hx + 1, 12, hx - 7, 12.4); c.bezierCurveTo(hx - 4, 4, hx - 4, -4, hx - 8, -11.4); c.fill();
  brushP(qPts(hx - 8, -11, hx - 3.6, 0, hx - 7, 12, 8), W_LEAF(1.6), 'rgba(18,60,84,.5)');
  c.fillStyle = Rd; c.beginPath(); c.moveTo(hx + 7.4, -3.4); c.lineTo(hx + 15, -.4 - a * 2); c.lineTo(hx + 8.4, 1); c.fill(); c.fillStyle = '#a82a1c'; c.beginPath(); c.moveTo(hx + 8.4, 1.4); c.lineTo(hx + 13.6, 2 + a * 3); c.lineTo(hx + 7, 4); c.fill();
  eyeRound(hx + 2.4, -3, 2.6, s.st ? '#d8d0c0' : Gd, '#140e0c');
  for (const dy of [-1, 3]) brushP(qPts(hx + 6, 4 + dy, hx + 12, 10 + dy, hx + 10 + Math.sin(t * 3 + dy) * 2, 18 + dy, 6), W_TAPER(1.1, .3), Gd);
  c.restore();
  if (s.st) stunStars(24 + a * 8, -40 + bob, t);
};
Object.assign(ART_SCALE, { zhuyan: .9, baiyuan: .9, changyou: .9, dangkang: .92, wenyao: .9 });
Object.assign(ART_FRAME, { zhuyan: [-2, -14, 1.02], baiyuan: [-5, -11, 1.14], changyou: [-5, -12, 1.12], dangkang: [8, -10, 1.06], wenyao: [-2, -24, 1.16] });

/* ----- 猛兽骨架：豹、虎、犬。P.c 身三色，P.belly 腹和吻的浅色，P.spot 环斑色 / P.stripe 条纹色，P.tails 几条尾（1 是一条长尾），P.tailC 尾的色带，
   P.horn 1 独角 / 2 牛角，P.face 人面，P.ruff 颈毛两色，P.mk 关节卷的颜色，P.k 个头，P.extra(s,t,a,hx,hy) 另加的东西 ----- */
function catRig(P) {
  return (s, t) => {
    const a = s.atk || 0, br = Math.sin(t * 2), [c1, c2, c3] = P.c, R1 = FX(s, c1, '#ffb49a'), R2 = FX(s, c2, '#d8644a'), R3 = FX(s, c3, '#8a2a1c'), Cr = P.belly || '#f8e6c0', k = P.k || 1, nt = P.tails || 1, MKc = P.mk || 'rgba(248,230,192,.92)', Hn = '#efe2c4';
    shadow(-2, 30, 40 * k, 6);
    c.save(); c.translate(a * 10, -a * 2); if (k !== 1) { c.translate(0, 30); c.scale(k, k); c.translate(0, -30); }
    // 尾
    const TC = P.tailC || [[0, R3], [.4, R2], [.78, R1], [1, Cr]];
    for (let q = 0; q < nt; q++) { const i = nt === 1 ? 0 : [0, 4, 1, 3, 2][q] ?? q, u = nt === 1 ? .35 : i / (nt - 1), an = -2.78 + u * 1.3 + Math.sin(t * 1.6 + i) * .05, L = (nt === 1 ? (P.tailL || 62) : 54 + Math.sin(u * Math.PI) * 10), sw = Math.sin(t * 2 + i * 1.2) * 4, dx = Math.cos(an), dy = Math.sin(an), nx = -dy, ny = dx, cu = nt === 1 ? -16 : (u < .5 ? -1 : 1) * (9 - Math.abs(u - .5) * 6), bx = -28, by = -7;
      const p = cPts(bx, by, bx + dx * L * .35 - nx * cu * .6, by + dy * L * .35 - ny * cu * .6, bx + dx * L * .7 + nx * (cu + sw), by + dy * L * .7 + ny * (cu + sw), bx + dx * L + (nt === 1 ? 10 : 0), by + dy * L, 18), wf = nt === 1 ? (v => 3.4 + 4.6 * Math.pow(Math.sin(Math.PI * Math.min(1, v * .86 + .1)), .5)) : W_PLUME(11.5);
      brushP(p, v => wf(v) + 2, 'rgba(40,24,14,.55)'); brushP(p, wf, lgrad(bx, by, p[18][0], p[18][1], TC));
      if (P.spot) for (let j = 4; j < 15; j += 3) { c.fillStyle = P.spot; c.beginPath(); c.ellipse(p[j][0], p[j][1], 2.2, 1.5, j, 0, TAU); c.fill(); }
      if (P.stripe) for (let j = 3; j < 17; j += 3) band(p, j, wf(j / 18) / 2, 2.2, P.stripe); }
    leg(-20, 2, -31, 14, -28, 28, 8, R3); leg(15, 2, 25, 12, 22 + a * 6, 28 - a * 6, 7.5, R3);
    blob([-32, -6, -34, -19, -14, -24 + br, 0, -22 + br, 12, -24 + br, 25, -22, 26, -8, 26, 2, 16, 8, 6, 8, -4, 9.5, -12, 5, -20, 7, -27, 8, -32, 3, -32, -6], lgrad(0, -24, 0, 9, [[0, R1], [.5, R2], [1, R3]]));
    if (P.spot) { c.strokeStyle = P.spot; c.lineWidth = 1.5; c.lineCap = 'round'; for (const [x, y, r, r0] of [[-24, -13, 2.8, 0], [-16, -17, 2.4, 2], [-17, -7, 2.6, 4], [-8, -14.5, 2.8, 1], [-7, -4, 2.2, 3], [1, -16, 2.4, 5], [2, -6.5, 2.6, 0], [10, -13, 2.2, 2], [-26, -3, 2.2, 4], [9, -2, 2, 1]]) { c.beginPath(); c.arc(x, y + br * .4, r, r0, r0 + 4.4); c.stroke(); } }
    if (P.stripe) for (const [x, l, q] of [[-26, 16, -.35], [-19, 21, -.25], [-12, 23, -.1], [-5, 21, 0], [2, 20, .1], [9, 18, .2], [16, 13, .3]]) brushP(qPts(x, -22.5 + br, x + q * 9 - 2.5, -22 + l * .5, x + q * 11, -22 + l, 8), W_LEAF(3), P.stripe);
    if (P.band) for (const [x, col] of P.band) brushP(qPts(x, -23 + br, x - 2, -8, x + 1, 7.4, 8), W_LEAF(5.4), col);
    brushP(qPts(-18, 6.6, -4, 9.2, 12, 6.8, 8), W_LEAF(1.6), 'rgba(255,246,220,.7)');
    yunqi(-23, -7, 5.2, 2.4, 1, MKc, 1.4, 1.2); yunqi(15, -10, 4.8, 2.4, 1, MKc, 1.3, 1.2);
    leg(-26, 2, -18, 14, -30 + a * 4, 28.5, 10, R2); claws(-29 + a * 4, 28, .95, Cr);
    const fx2 = 25 + a * 14, fy2 = 28.5 - a * 14; leg(19, 2, 28 + a * 6, 11 - a * 4, fx2, fy2, 9, R2); claws(fx2 + 1, fy2 - .5, 1.05, Cr);
    // 头
    const hx = 31 + a * 4, hy = -28 + br, RF = P.ruff || [R1, Cr];
    brushP(qPts(16, -14, 21, -22, hx - 3, hy + 4, 8), W_TAPER(19, 13.5), lgrad(13, -10, hx, hy, [[0, R2], [1, R1]]));
    for (let i = 0; i < 6; i++) tuft(hx - 8 + i * 1.2, hy + 4 + i * 1.8, 2.3 - i * .14, 9, 3.4, RF[i % 2], .16);
    if (P.horn === 2) for (const [o, w] of [[-5, 3.4], [2, 4.2]]) brushP(qPts(hx + o, hy - 9, hx + o - 4, hy - 22, hx + o + 8, hy - 27, 10), W_TAPER(w, .5), lgrad(hx, hy - 9, hx + 6, hy - 27, [[0, '#8a7a62'], [.5, Hn], [1, '#fffaf0']]));
    for (const [ex, ey] of [[hx - 6.5, hy - 9], [hx + .5, hy - 11.5]]) { c.fillStyle = R3; c.beginPath(); c.ellipse(ex, ey, 4.4, 5, -.3, 0, TAU); c.fill(); c.fillStyle = Cr; c.beginPath(); c.ellipse(ex + .4, ey + .6, 2.6, 3.2, -.3, 0, TAU); c.fill(); }
    if (P.face) {
      for (let i = 0; i < 13; i++) { const an = -3.5 + i * .4; tuft(hx + 2 + Math.cos(an) * 9, hy + Math.sin(an) * 10, an + Math.sin(t * 2 + i) * .06, 9 + (i % 2) * 3, 4.2, RF[i % 2], .12); }
      c.fillStyle = lgrad(hx - 6, hy - 10, hx + 12, hy + 12, [[0, '#fbeed2'], [1, '#e0c298']]); c.beginPath(); c.moveTo(hx - 7, hy - 5); c.bezierCurveTo(hx - 6, hy - 14, hx + 10, hy - 14, hx + 12.5, hy - 4); c.bezierCurveTo(hx + 14.5, hy + 3, hx + 11, hy + 10, hx + 6, hy + 12.5); c.bezierCurveTo(hx, hy + 14.5, hx - 7, hy + 8, hx - 7, hy - 5); c.fill();
      for (const ex of [hx + 1.6, hx + 8.6]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, hy - 2, 2.7, s.st ? .4 : 1.3 + a * .6, 0, 0, TAU); c.fill(); if (!s.st) { c.fillStyle = P.eye || '#b8761a'; c.beginPath(); c.ellipse(ex + .4, hy - 2, 1.2, 1.3 + a * .4, 0, 0, TAU); c.fill(); } }
      brushP(qPts(hx - 2, hy - 4.4, hx + 1.6, hy - 6.4, hx + 4.6, hy - 4.4, 5), W_LEAF(1.8), '#1c120c'); brushP(qPts(hx + 5.8, hy - 4.6, hx + 9, hy - 6.4, hx + 12.2, hy - 3.6, 5), W_LEAF(1.8), '#1c120c');
      brushP(qPts(hx + 5.4, hy - 1, hx + 7.2, hy + 3, hx + 5, hy + 3.8, 5), W_TAPER(1, .5), 'rgba(120,70,40,.75)'); brushP(qPts(hx + 2.4, hy + 7, hx + 5.6, hy + 8 + a * 2, hx + 9, hy + 6.8, 5), W_LEAF(1.2 + a * 2), '#8a2a1c');
    } else {
      c.fillStyle = lgrad(hx, hy - 13, hx, hy + 10, [[0, R1], [1, R2]]); c.beginPath(); c.moveTo(hx - 9, hy + 3); c.bezierCurveTo(hx - 10, hy - 9, hx + 2, hy - 13, hx + 9, hy - 8); c.bezierCurveTo(hx + 14, hy - 6, hx + 19, hy - 2.6, hx + 21, hy + 1.6); c.bezierCurveTo(hx + 19, hy + 6, hx + 12, hy + 8.5, hx + 4, hy + 9.5); c.bezierCurveTo(hx - 5, hy + 10, hx - 9, hy + 8, hx - 9, hy + 3); c.fill();
      c.fillStyle = Cr; c.beginPath(); c.moveTo(hx + 8, hy + .6); c.bezierCurveTo(hx + 13, hy - 2.6, hx + 19, hy - 1.6, hx + 21, hy + 1.8); c.bezierCurveTo(hx + 18, hy + 5.4, hx + 12, hy + 7.6, hx + 7, hy + 7.4); c.bezierCurveTo(hx + 6, hy + 5, hx + 6.4, hy + 2.4, hx + 8, hy + .6); c.fill();
      if (P.horn === 1) brushP(qPts(hx + 2, hy - 10, hx + 7, hy - 30, hx + 23, hy - 31, 12), W_TAPER(6.6, .6), lgrad(hx + 2, hy - 10, hx + 23, hy - 31, [[0, '#8a7a62'], [.45, Hn], [1, '#ecbc4c']]));
      eyeAlmond(hx + 8.6, hy - 3.4, 3.6, 1.9, -.25, s.st ? '#d8d0c0' : (P.eye || '#f8d040'), '#140e10', true);
      brushP(qPts(hx + 3, hy - 6.6, hx + 9, hy - 7.6, hx + 14, hy - 4.6, 6), W_TAPER(2.4, .8), R3);
      if (P.spot) for (const [x, y] of [[hx + 3, hy - 9], [hx - 2, hy - 5], [hx - 4, hy + 1]]) { c.fillStyle = P.spot; c.beginPath(); c.ellipse(x, y, 1.3, .9, .4, 0, TAU); c.fill(); }
      if (P.stripe) for (const dx of [-3, 0, 3]) brushP(qPts(hx + dx, hy - 10.6, hx + dx + 1.4, hy - 8, hx + dx + 1.6, hy - 5.6, 4), W_LEAF(1.6), P.stripe);
      c.fillStyle = '#2a1a14'; c.beginPath(); c.ellipse(hx + 20.6, hy + 1.6, 1.7, 1.4, 0, 0, TAU); c.fill();
      maw(hx, hy, a, Cr);
    }
    if (P.extra) P.extra(s, t, a, hx, hy);
    c.restore();
    if (s.st) stunStars(31 + a * 10, -62, t);
  };
}
// 祝融：南方之神，兽身人面，乘两龙。一身赤，鬃是火
ART.zhurong = catRig({ c: ['#f47a3c', '#d03a1c', '#7c1a0e'], belly: '#fbe2b0', tails: 5, tailC: [[0, '#7c1a0e'], [.35, '#d8402a'], [.7, '#f4a43c'], [1, '#fff0c0']], face: 1, ruff: ['#f4a43c', '#d8402a'], eye: '#c8281a', k: 1.06,
  extra(s, t, a, hx, hy) { glow(hx + 3, hy - 14, 18 + a * 8, 'rgba(255,170,70,.5)'); for (let i = 0; i < 7; i++) tuft(hx - 6 + i * 3, hy - 11, -1.9 + i * .12 + Math.sin(t * 6 + i) * .14, 11 + (i % 2) * 6 + a * 6, 4, i % 2 ? '#fff0c0' : '#f4a43c', .12); c.fillStyle = '#c8281a'; c.beginPath(); c.arc(hx + 5, hy - 8.4, 1.3, 0, TAU); c.fill(); } });
// 蓐收：西方之神，人面白毛虎爪，左耳有蛇，执钺
ART.rushou = catRig({ c: ['#ffffff', '#e6e2d8', '#a8a294'], belly: '#ffffff', stripe: 'rgba(60,56,52,.75)', tails: 1, tailL: 60, tailC: [[0, '#a8a294'], [.5, '#e6e2d8'], [1, '#ffffff']], face: 1, ruff: ['#ffffff', '#d8d2c4'], eye: '#7a6a2a', mk: 'rgba(201,162,75,.95)', k: 1.06,
  extra(s, t, a, hx, hy) { const sp = cPts(hx - 6, hy - 2, hx - 14, hy - 4, hx - 12, hy + 8 + Math.sin(t * 3) * 2, hx - 18, hy + 12, 10); brushP(sp, () => 3.4, '#1f5e58'); brushP(sp, () => 2, '#4a9a88'); c.fillStyle = '#4a9a88'; c.beginPath(); c.ellipse(hx - 19, hy + 12.6, 2.6, 1.8, .4, 0, TAU); c.fill();
    const ax = 30 + a * 16, ay = 6 - a * 26; brushP(qPts(ax - 6, ay + 14, ax, ay, ax + 5, ay - 18, 6), W_TAPER(2.6, 2.2), '#6a4a2a'); c.fillStyle = lgrad(ax, ay - 26, ax + 16, ay - 10, [[0, '#f4f0e4'], [1, '#9a968a']]); c.beginPath(); c.moveTo(ax + 3, ay - 12); c.quadraticCurveTo(ax + 18, ay - 12, ax + 19, ay - 24); c.quadraticCurveTo(ax + 12, ay - 27, ax + 7, ay - 22); c.closePath(); c.fill(); c.strokeStyle = '#c9a24b'; c.lineWidth = 1; c.stroke(); } });
// 驺吾：大若虎，五采毕具，尾长于身
ART.zouwu = catRig({ c: ['#fdf6e4', '#f0dcae', '#b89858'], belly: '#ffffff', stripe: '#2a1c14', band: [[-20, 'rgba(216,64,42,.55)'], [-10, 'rgba(244,164,60,.55)'], [0, 'rgba(47,154,146,.5)'], [10, 'rgba(31,100,128,.5)']], tails: 1, tailL: 92, tailC: [[0, '#d8402a'], [.25, '#f4a43c'], [.5, '#f8d468'], [.75, '#2f9a92'], [1, '#1f6480']], ruff: ['#ffffff', '#f8d468'], eye: '#2f9a92', k: 1.1 });
// 孟极：如豹，文题白身，是善伏
ART.mengji = catRig({ c: ['#ffffff', '#e2e6e8', '#98a4ac'], belly: '#ffffff', spot: 'rgba(40,52,64,.8)', tails: 1, tailL: 58, tailC: [[0, '#98a4ac'], [.6, '#e2e6e8'], [1, '#ffffff']], ruff: ['#ffffff', '#cfd8dc'], eye: '#7ad0e8', mk: 'rgba(63,138,168,.85)', k: .94 });
// 狡：如犬而豹文，其角如牛
ART.jiao = catRig({ c: ['#e8c078', '#b8843a', '#6a4418'], belly: '#f8ecd0', spot: 'rgba(50,30,14,.8)', tails: 1, tailL: 50, horn: 2, ruff: ['#e8c078', '#f8ecd0'], eye: '#3a2410', mk: JR, k: .92 });
// 溪边：如狗，席其皮者不蛊
ART.xibian = catRig({ c: ['#a8846a', '#6e5240', '#3a2a20'], belly: '#e8d8c0', tails: 1, tailL: 46, tailC: [[0, '#3a2a20'], [.6, '#6e5240'], [1, '#e8d8c0']], ruff: ['#6e5240', '#a8846a'], eye: '#f0b030', mk: JR, k: .88 });
// 驳：如马而白身黑尾，一角，虎牙爪，食虎豹
ART.bo = hoofRig({ c: ['#ffffff', '#e8e6e0', '#a8a49a'], head: ['#ffffff', '#ecebe6'], mane: ['#1c1816', '#3a3430'], maneL: 1.1, tail: 'plume', tailC: [[0, '#0e0c0c'], [.6, '#2a2624'], [1, '#6a645e']], eye: '#c8281a', hoof: '#1c1816', k: 1.02,
  extra(s, t, a, hx, hy) { brushP(qPts(hx + 2, hy - 9, hx + 7, hy - 30, hx + 21, hy - 34, 12), W_TAPER(5.4, .5), lgrad(hx + 2, hy - 9, hx + 21, hy - 34, [[0, '#8a7a62'], [.5, '#efe2c4'], [1, '#ecbc4c']])); c.fillStyle = '#fffaf0'; for (const [x, d] of [[hx + 17.6, 1], [hx + 14.4, 1], [hx + 16, -1]]) { c.beginPath(); c.moveTo(x - 1.1, hy + 12 + (d < 0 ? 1.2 + a * 3 : 0)); c.lineTo(x + 1.1, hy + 12 + (d < 0 ? 1.2 + a * 3 : 0)); c.lineTo(x, hy + 12 + (d < 0 ? -1.6 + a * 3 : 3)); c.fill(); } } });
// 水马：如马，文臂牛尾，其音如呼
ART.shuima = hoofRig({ c: ['#9cc4cc', '#4e8a9a', '#1f4a5c'], head: ['#cfe6ea', '#8ab8c4'], mane: ['#e8f4f6', '#9cc4cc'], tail: 'tuft', tailC: '#e8f4f6', eye: '#1c3040', mk: 'rgba(232,244,246,.85)', k: .96,
  extra(s, t, a) { for (const [x, y] of [[17, 8], [17.5, 13], [17.8, 18], [-21, 9], [-22.5, 14], [-24, 19]]) brushP(qPts(x - 3.4, y - 1, x, y + 1.2, x + 3.4, y - 1, 4), W_LEAF(1.8), '#123040'); } });
Object.assign(ART_SCALE, { zhurong: .88, rushou: .88, zouwu: .88, mengji: .88, jiao: .88, xibian: .88, bo: .9, shuima: .9 });
Object.assign(ART_FRAME, { zhurong: [-8, -18, .96], rushou: [-2, -16, 1.0], zouwu: [-10, -18, .9], mengji: [-6, -14, 1.08], jiao: [-4, -18, 1.08], xibian: [-4, -12, 1.14], bo: [-4, -22, 1.0], shuima: [0, -20, 1.06] });

/* ----- 鸟类骨架。P.c 身三色（浅、中、深），P.wing 翼的色带，P.tail 'long' 长尾翎（P.tailC 每条的颜色）/ 不写是扇尾，P.neck 颈有多长（0 短 1 长），
   P.crest 冠羽的颜色（数组），P.face 人面，P.beak 喙色，P.hook 钩喙，P.legC 腿色，P.legs 几条腿，P.manFeet 人脚，P.fly 悬在空中，P.k 个头，P.extra 另加 ----- */
function birdRig(P) {
  return (s, t) => {
    const a = s.atk || 0, br = Math.sin(t * 2) * 1.2, [c1, c2, c3] = P.c, R1 = FX(s, c1, '#ffc8a8'), R2 = FX(s, c2, '#e8785a'), R3 = FX(s, c3, '#a03a28'), ST = P.wing || [[0, R3], [.45, R2], [.8, R1], [1, '#ffffff']], fl = Math.sin(t * (P.fly ? 6 : 2)) * (P.fly ? .24 : .1) + a * .5, k = P.k || 1, nk = P.neck || 0, LC = P.legC || '#ecbc4c', hov = P.fly ? -12 + Math.sin(t * 3) * 2.4 : 0;
    shadow(-4, 30, (P.fly ? 24 : 34) * k, 5, P.fly ? .15 : .22);
    c.save(); c.translate(a * 6, hov - a * 4); if (k !== 1) { c.translate(0, 30); c.scale(k, k); c.translate(0, -30); }
    if (P.tail === 'long') { const TC = P.tailC, n = TC.length; for (let q = 0; q < n; q++) { const i = n > 2 ? [0, n - 1, 1, n - 2, 2][q] ?? q : q, u = n > 1 ? i / (n - 1) : .5, sw = Math.sin(t * 1.6 + i * 1.1) * 4, p = cPts(-15, -2, -38, -30 + u * 16, -66 + sw, -40 + u * 50, -80 + sw * 1.5 + u * 12, -14 + u * 44, 22);
        brushP(p, v => W_PLUME(9.5)(v) + 1.8, 'rgba(40,24,14,.5)'); brushP(p, W_PLUME(9.5), lgrad(-15, -2, p[22][0], p[22][1], [[0, R3], [.3, R2], [.72, TC[i]], [1, '#fff6dc']])); brushP(p.slice(2, 19), W_LEAF(1), 'rgba(255,240,200,.5)');
        if (P.eyes) { const [ex, ey] = p[19]; c.fillStyle = '#fff6dc'; c.beginPath(); c.ellipse(ex, ey, 5.4, 3.8, i, 0, TAU); c.fill(); c.fillStyle = TC[(i + 2) % n]; c.beginPath(); c.ellipse(ex, ey, 3.5, 2.4, i, 0, TAU); c.fill(); } } }
    else featherFan(-13, 5, 2.45, .75, 6, 36, 8.5, [[0, R3], [.55, R2], [.86, '#ffffff'], [1, R3]], .08);
    featherFan(-4, -16, -1.7 - fl, -.9, 7, 52, 11.5, ST);
    if (!P.fly) { const nl = P.legs || 2, xs = nl === 1 ? [3] : nl === 3 ? [-4, 3, 10] : [-2, 8]; for (const x of xs) { if (P.manFeet) { brushP(qPts(x, 12, x - 1, 20, x, 27, 6), W_TAPER(3.4, 2.6), LC); c.fillStyle = LC; c.beginPath(); c.ellipse(x + 3, 28.6, 5, 2, 0, 0, TAU); c.fill(); } else birdLeg(x, 12, x - 2, 21, x, 28.5 + a * 4, LC, 2.6); } }
    else { c.strokeStyle = LC; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 12); c.lineTo(-3, 18); c.lineTo(-8, 18.5); c.moveTo(7, 12); c.lineTo(5, 18.5); c.lineTo(0, 19.5); c.stroke(); }
    blob([-18, 0, -18, -12, -6, -20 + br, 6, -18 + br, 18, -16, 24, -4, 20, 6, 16, 14, 4, 16, -5, 14, -13, 11, -18, 6, -18, 0], lgrad(0, -20, 6, 16, [[0, R1], [.5, R2], [1, P.bellyC || R3]]));
    c.strokeStyle = P.scaleC || 'rgba(255,246,220,.5)'; c.lineWidth = 1; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(6 + i * 4.6 - j * 2.2, -6 + j * 4.8 + i * .8, 2.8, .2, 2.7); c.stroke(); }
    featherFan(-2, -13, -2.2 - fl * 1.2, -1.0, 8, 60, 13, ST);
    c.fillStyle = lgrad(-11, -19, 6, -4, [[0, R3], [1, R2]]); c.beginPath(); c.ellipse(-3, -12, 11.5, 7.2, -.55, 0, TAU); c.fill(); yunqi(-3, -12, 4.6, 2.4, 1, P.mk || 'rgba(248,212,104,.95)', 1.4, 1.1);
    // 颈
    const hx = 24 + a * 4, hy = -24 - nk * 21 + br - a * 2, np = nk > .5 ? cPts(13, -12, 27, -20, 11, -34, hx - 2, hy + 3, 14) : qPts(14, -8, 19, -16, hx - 2, hy + 3, 10);
    brushP(np, u => 12.6 - u * 4.5, 'rgba(40,24,14,.45)'); brushP(np, W_TAPER(11, 7), lgrad(13, -12, hx, hy, [[0, R2], [.6, R1], [1, P.headC || R1]]));
    // 头
    if (P.crest) P.crest.forEach((col, i, L) => { const an = -2.2 + i * (.9 / Math.max(1, L.length - 1)) + Math.sin(t * 2.4 + i) * .06, Ln = (P.crestL || 15) - i * 1.2, ex = hx - 2 + Math.cos(an) * Ln, ey = hy - 4 + Math.sin(an) * Ln; brushP(qPts(hx - 2, hy - 4, (hx - 2 + ex) / 2 - 3, (hy - 4 + ey) / 2, ex, ey, 8), W_TAPER(2.6, .8), col); c.fillStyle = col; c.beginPath(); c.arc(ex, ey, 2.2, 0, TAU); c.fill(); });
    if (P.face) {
      for (let i = 0; i < 7; i++) tuft(hx - 5, hy - 8 + i * 2.4, Math.PI + .5 - i * .16 + Math.sin(t * 2 + i) * .07, 17 - i * 1.3, 4, i % 2 ? (P.hair || '#1a1a24') : (P.hair2 || '#2c364c'), .14);
      c.fillStyle = lgrad(hx - 8, hy - 10, hx + 10, hy + 12, [[0, '#f8ecd4'], [1, '#d8bc94']]); c.beginPath(); c.moveTo(hx - 8, hy - 6); c.bezierCurveTo(hx - 6, hy - 14, hx + 8, hy - 14, hx + 11, hy - 4); c.bezierCurveTo(hx + 13, hy + 2, hx + 10, hy + 9, hx + 5, hy + 12); c.bezierCurveTo(hx - 1, hy + 14, hx - 8, hy + 8, hx - 8, hy - 6); c.fill();
      brushP(qPts(hx - 7, hy - 9, hx + 1, hy - 14.6, hx + 10, hy - 8, 8), W_LEAF(3), P.hair || '#1a1a24');
      for (const ex of [hx + 1, hx + 7.5]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, hy - 2, 2.6, s.st ? .4 : 1.2 + a * .6, 0, 0, TAU); c.fill(); if (!s.st) { c.fillStyle = P.eye || '#2a6a8a'; c.beginPath(); c.ellipse(ex + .4, hy - 2, 1.1, 1.2 + a * .4, 0, 0, TAU); c.fill(); } }
      brushP(qPts(hx - 2, hy - 4.4, hx + 1, hy - 5.6, hx + 3.6, hy - 4.2, 5), W_LEAF(1.2), '#1a1a24'); brushP(qPts(hx + 5, hy - 4.4, hx + 7.6, hy - 5.6, hx + 10.4, hy - 3.8, 5), W_LEAF(1.2), '#1a1a24');
      brushP(qPts(hx + 4.6, hy - 1, hx + 6, hy + 2.6, hx + 4.4, hy + 3.4, 5), W_TAPER(.9, .5), 'rgba(120,70,50,.7)'); brushP(qPts(hx + 2, hy + 6.6, hx + 5, hy + 7.6 + a * 2.2, hx + 8, hy + 6.4, 5), W_LEAF(1.3 + a * 2.2), '#a82a1c');
    } else {
      c.fillStyle = R3; c.beginPath(); c.ellipse(hx, hy, 7.6, 6.8, 0, 0, TAU); c.fill(); c.fillStyle = P.headC || R1; c.beginPath(); c.ellipse(hx + .4, hy - .6, 6.6, 5.6, 0, 0, TAU); c.fill();
      const BK = P.beak || '#ecbc4c';
      if (P.hook) { c.fillStyle = BK; c.beginPath(); c.moveTo(hx + 5, hy - 3.6); c.quadraticCurveTo(hx + 14, hy - 4, hx + 16.5, hy + 3 - a); c.quadraticCurveTo(hx + 15, hy + 6.4 - a, hx + 13.4, hy + 2.6); c.quadraticCurveTo(hx + 9.5, hy + 1, hx + 5.4, hy + 1.2); c.fill(); }
      else { c.fillStyle = BK; c.beginPath(); c.moveTo(hx + 5, hy - 3); c.quadraticCurveTo(hx + 13, hy - 3.4, hx + 15, hy + 2 - a); c.quadraticCurveTo(hx + 12, hy + 1.4, hx + 5.6, hy + 1); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(hx + 5.6, hy + 1.2); c.quadraticCurveTo(hx + 9, hy + 1.6 + a * 2, hx + 12, hy + 2.4 + a * 3); c.quadraticCurveTo(hx + 8, hy + 4 + a * 2, hx + 5, hy + 3.4); c.fill(); c.fillStyle = BK; c.globalAlpha = .8; c.fill(); c.globalAlpha = 1;
      eyeRound(hx + 2.2, hy - 1.6, 2.5, s.st ? '#d8d0c0' : (P.eye || '#e8552f'), P.eyeRing || '#140e0c');
    }
    if (P.extra) P.extra(s, t, a, hx, hy);
    c.restore();
    if (s.st) stunStars(26 + a * 6, hy - 26 + hov, t);
  };
}
const SNK = (pts, col, col2) => { brushP(pts, () => 3.6, col2 || '#123c34'); brushP(pts, () => 2.2, col); const e = pts[pts.length - 1]; c.fillStyle = col; c.beginPath(); c.ellipse(e[0], e[1], 2.8, 2, 0, 0, TAU); c.fill(); };
// 禺强：北方之神，人面鸟身，珥两青蛇，践两青蛇
ART.yuqiang = birdRig({ c: ['#8fb0c8', '#3c5c80', '#16243c'], wing: [[0, '#16243c'], [.45, '#3c5c80'], [.8, '#b8d4e4'], [1, '#ffffff']], face: 1, hair: '#0e1420', hair2: '#24344c', neck: .55, legC: '#4a9a88', k: 1.08, mk: 'rgba(184,212,228,.95)', eye: '#3a8ab0',
  extra(s, t, a, hx, hy) { for (const [x0, sd] of [[hx - 7, -1], [hx + 10, 1]]) SNK(cPts(x0, hy + 1, x0 + sd * 5, hy + 6, x0 - sd * 2, hy + 12 + Math.sin(t * 3 + sd) * 2, x0 + sd * 4, hy + 17, 10), '#4a9a88'); for (const x of [-2, 8]) SNK(cPts(x - 8, 29.4, x - 2, 26.6, x + 4, 31.6, x + 12, 28.6 + Math.sin(t * 3 + x), 10), '#4a9a88'); } });
// 句芒：东方之神，鸟身人面，乘两龙。司春
ART.goumang = birdRig({ c: ['#a8dc9c', '#4c9a5c', '#1c4a30'], wing: [[0, '#1c4a30'], [.4, '#4c9a5c'], [.72, '#c8ecb0'], [1, '#fff6dc']], face: 1, hair: '#1c3a24', hair2: '#3c6a44', neck: .55, legC: '#c9a24b', tail: 'long', tailC: ['#4c9a5c', '#a8dc9c', '#f8d468'], k: 1.06, mk: 'rgba(255,246,220,.95)', eye: '#2c6a3c',
  extra(s, t, a, hx, hy) { for (let i = 0; i < 5; i++) { const an = -2.6 + i * .5, x = hx + 1 + Math.cos(an) * 12, y = hy - 4 + Math.sin(an) * 12; brushP(qPts(x, y, x + Math.cos(an) * 5 - 2, y + Math.sin(an) * 5, x + Math.cos(an) * 9, y + Math.sin(an) * 9, 5), W_LEAF(4.4), i % 2 ? '#7cc070' : '#4c9a5c'); } c.fillStyle = '#f4a8b8'; for (const [x, y] of [[hx - 6, hy - 12], [hx + 9, hy - 11]]) { c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); } } });
// 鸾鸟：其状如翟而五采文，见则天下安宁
ART.luanniao = birdRig({ c: ['#9cd4e8', '#3c8cb8', '#1c3c6c'], wing: [[0, '#1c3c6c'], [.35, '#3c8cb8'], [.6, '#9cd4e8'], [.82, '#f8d468'], [1, '#e8552f']], neck: 1, crest: ['#f8d468', '#e8552f', '#9cd4e8'], tail: 'long', tailC: ['#3c8cb8', '#2f9a92', '#f8d468', '#e8552f', '#9a6ac8'], eyes: 1, beak: '#ecbc4c', eye: '#1c1410', k: 1.02 });
// 青耕：如鹊，青身白喙，白目白尾，可以御疫
ART.qinggeng = birdRig({ c: ['#7cc8c0', '#2c8a8a', '#124a54'], bellyC: '#e8f4f0', beak: '#ffffff', eye: '#ffffff', eyeRing: '#124a54', crest: ['#124a54', '#7cc8c0'], crestL: 9, fly: 1, k: .86, legC: '#e8f4f0' });
// 窃脂：如鸮而赤身白首，可以御火
ART.qiezhi = birdRig({ c: ['#f08a5c', '#c8402a', '#7a1c10'], headC: '#fbf7ee', hook: 1, beak: '#ecbc4c', eye: '#f8d040', crest: ['#fbf7ee', '#fbf7ee'], crestL: 8, k: .92, legC: '#ecbc4c', mk: 'rgba(255,246,220,.95)' });
// 数斯：如鸱而人足
ART.shusi = birdRig({ c: ['#b89a74', '#7a5c3c', '#3c2a1c'], hook: 1, beak: '#5a5048', eye: '#f0b030', manFeet: 1, legC: '#e4cda4', crest: ['#3c2a1c', '#7a5c3c'], crestL: 8, k: .9 });
// 瞿如：如䴔而白首，三足，人面
ART.quru = birdRig({ c: ['#9aa8a0', '#56685e', '#24302a'], headC: '#ffffff', face: 1, hair: '#f4f4ec', hair2: '#d8d8cc', legs: 3, legC: '#d8402a', neck: .3, k: .9, eye: '#3a2a1c' });
// 天马：如白犬而黑头，见人则飞
ART.tianma = catRig({ c: ['#ffffff', '#eceae4', '#a8a498'], belly: '#ffffff', tails: 1, tailL: 48, tailC: [[0, '#a8a498'], [.6, '#eceae4'], [1, '#ffffff']], ruff: ['#2a2624', '#0e0c0c'], eye: '#f8d040', mk: 'rgba(63,138,168,.85)', k: .92,
  extra(s, t, a, hx, hy) { c.fillStyle = 'rgba(14,12,12,.92)'; c.beginPath(); c.moveTo(hx - 9, hy + 3); c.bezierCurveTo(hx - 10, hy - 9, hx + 2, hy - 13, hx + 9, hy - 8); c.bezierCurveTo(hx + 12, hy - 6.6, hx + 14, hy - 5, hx + 15, hy - 4); c.bezierCurveTo(hx + 10, hy + 2, hx + 6, hy + 8, hx + 4, hy + 9.5); c.bezierCurveTo(hx - 5, hy + 10, hx - 9, hy + 8, hx - 9, hy + 3); c.fill(); eyeAlmond(hx + 8.6, hy - 3.4, 3.6, 1.9, -.25, s.st ? '#d8d0c0' : '#f8d040', '#140e10', true);
    for (const [ex, ey] of [[hx - 6.5, hy - 9], [hx + .5, hy - 11.5]]) { c.fillStyle = '#0e0c0c'; c.beginPath(); c.ellipse(ex, ey, 4.4, 5, -.3, 0, TAU); c.fill(); } const fl = Math.sin(t * 5) * .2; featherFan(-4, -20, -1.9 - fl, -.8, 5, 34, 8, [[0, '#a8a498'], [.5, '#eceae4'], [1, '#ffffff']]); } });
Object.assign(ART_SCALE, { yuqiang: .9, goumang: .9, luanniao: .9, qinggeng: .9, qiezhi: .9, shusi: .9, quru: .9, tianma: .88 });
Object.assign(ART_FRAME, { yuqiang: [-6, -18, 1.0], goumang: [-14, -20, .96], luanniao: [-14, -22, .98], qinggeng: [-2, -24, 1.18], qiezhi: [-2, -10, 1.16], shusi: [-2, -10, 1.18], quru: [-2, -12, 1.14], tianma: [-6, -16, 1.06] });
