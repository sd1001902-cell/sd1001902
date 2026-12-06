/* ================= 立绘（七）：四足的骨架重做 =================
   上一版的毛病：同一族都是一个站姿，只换颜色；人面的兽硬贴了一张人脸。
   这一版：躯干、四条腿、颈、头、尾分开算，每只兽各给一个姿势（QPOSE）和体型；头分猫科、犬狐、马鹿羊几种；人面的一律画成兽头。 */
const QPOSE = {
  // c0 躯干后端（胯）的中心；p 躯干仰角；四条腿 [脚x, 脚y, 膝偏x, 膝偏y]：hn 近后 hf 远后 fn 近前 ff 远前；neck [长, 角]；hr 头仰多少；look -1 回头；tail [起始方向, 卷多少]；air 离地
  stand:    { c0: [-21, -8], p: .03, hn: [-28, 29.5, 8, 0], hf: [-17, 29, -7, 0], fn: [16, 29.5, 4, 0], ff: [23, 29, 5, 0], neck: [15, 1.0], hr: 0, tail: [3.3, 1.4] },
  roar:     { c0: [-20, -6], p: .32, hn: [-29, 29.5, 8, 0], hf: [-17, 29, -7, 0], fn: [31, 12, 6, 2], ff: [16, 29, 3, 0], neck: [15, 1.25], hr: .35, tail: [3.5, 1.2] },
  rear:     { c0: [-12, -3], p: .85, hn: [-22, 29.5, 9, 0], hf: [-9, 29, -6, 0], fn: [34, -24, 3, 8], ff: [30, -10, 2, 8], neck: [14, 1.2], hr: .1, tail: [2.5, .9] },
  sit:      { c0: [-12, 13], p: .9, hn: [3, 29.5, 10, -2], hf: [8, 29, 9, -2], fn: [15, 29.5, 2, 0], ff: [21, 29, 2, 0], neck: [13, 1.2], hr: 0, tail: [2.9, .9] },
  howl:     { c0: [-12, 13], p: .9, hn: [3, 29.5, 10, -2], hf: [8, 29, 9, -2], fn: [15, 29.5, 2, 0], ff: [21, 29, 2, 0], neck: [14, 1.5], hr: 1.0, tail: [2.6, .6] },
  crouch:   { c0: [-22, 12], p: -.03, hn: [-15, 29.5, 10, -5], hf: [-7, 29, 8, -5], fn: [36, 29.5, 0, 5], ff: [30, 29, 0, 4], neck: [12, .25], hr: -.05, tail: [3.1, .8] },
  leap:     { c0: [-22, -16], p: .22, hn: [-48, 0, 0, -6], hf: [-44, -6, 0, -5], fn: [46, -14, 0, 6], ff: [42, -20, 0, 5], neck: [14, .55], hr: 0, tail: [3.3, -.25], air: 1 },
  flyup:    { c0: [-14, -6], p: .7, hn: [-30, 18, 4, -4], hf: [-24, 14, 3, -4], fn: [32, -22, 6, 6], ff: [28, -16, 5, 6], neck: [13, 1.0], hr: .15, tail: [2.7, .5], air: 1 },
  bow:      { c0: [-18, -9], p: -.45, hn: [-25, 29.5, 7, 0], hf: [-14, 29, -5, 0], fn: [38, 29.5, -2, 7], ff: [33, 29, -2, 6], neck: [12, .9], hr: .1, tail: [4.2, .5] },
  lookback: { c0: [-21, -8], p: .03, hn: [-28, 29.5, 8, 0], hf: [-17, 29, -7, 0], fn: [16, 29.5, 4, 0], ff: [25, 25, 6, -1], neck: [13, 1.75], hr: .1, look: -1, tail: [3.6, 1.0] },
  arch:     { c0: [-12, -4], p: 0, len: 26, arch: 13, hn: [-17, 29.5, 3, 0], hf: [-9, 29, -2, 0], fn: [18, 29.5, 2, 0], ff: [11, 29, 2, 0], neck: [11, .45], hr: -.1, tail: [4.6, .2] },
  walk:     { c0: [-23, -6], p: .02, hn: [-33, 29.5, 8, 0], hf: [-18, 27, -7, 0], fn: [24, 29.5, 4, 0], ff: [14, 26, 4, 0], neck: [13, .8], hr: 0, tail: [3.9, .6] },
  deer:     { c0: [-20, -11], p: .05, hn: [-27, 29.5, 8, 0], hf: [-17, 29, -7, 0], fn: [25, 16, 7, -2], ff: [17, 29, 3, 0], neck: [20, 1.2], hr: 0, tail: [3.4, .4] },
  butt:     { c0: [-20, -8], p: -.14, hn: [-31, 29.5, 8, 0], hf: [-20, 29, -6, 0], fn: [20, 29.5, 3, 0], ff: [31, 23, 5, -2], neck: [12, -.1], hr: -.75, tail: [3.9, .3] },
  gallop:   { c0: [-20, -13], p: .1, hn: [-4, 20, -12, 2], hf: [3, 16, -11, 2], fn: [42, 6, 2, 8], ff: [36, 14, 2, 7], neck: [17, .5], hr: -.1, tail: [3.2, -.3], air: 1 },
  drink:    { c0: [-20, -10], p: -.04, hn: [-28, 29.5, 8, 0], hf: [-17, 29, -7, 0], fn: [22, 29.5, 4, 0], ff: [15, 29, 3, 0], neck: [22, -.75], hr: -.9, tail: [2.2, .4] },
  trot:     { c0: [-20, -10], p: .08, hn: [-30, 29.5, 8, 0], hf: [-12, 22, -8, 0], fn: [27, 12, 8, -2], ff: [16, 29, 2, 0], neck: [20, 1.25], hr: -.35, tail: [3.8, -1.4] },
};
// 猫科、犬、狐的头。原点在颅心，鼻子朝右。P.sn 吻多长（21 是虎豹，25 上下是犬狐），P.ear round / point / drop，P.ruff 颊毛，P.horn 1 独角 2 牛角，P.headC 头另外的颜色
function headCat(P, s, t, a, R1, R2, R3, Cr) {
  const [H1, H2, H3] = P.headC || [R1, R2, R3], m = P.sn || 21, ek = P.ear || 'round', RF = P.ruff, MZ = P.muz || Cr;
  if (RF) for (let i = 0; i < 7; i++) tuft(-8 + i * 1.1, 3 + i * 1.8, 2.4 - i * .15 + Math.sin(t * 2 + i) * .04, 9 * (P.ruffL || 1), 3.6, RF[i % 2], .16);
  if (P.horn === 2) for (const [o, w] of [[-5, 3.4], [2, 4.2]]) brushP(qPts(o, -9, o - 4, -22, o + 8, -27, 10), W_TAPER(w, .5), lgrad(0, -9, 6, -27, [[0, '#8a7a62'], [.5, '#efe2c4'], [1, '#fffaf0']]));
  if (ek === 'round') for (const [ex, ey] of [[-6.5, -9], [.5, -11.5]]) { c.fillStyle = H3; c.beginPath(); c.ellipse(ex, ey, 4.4, 5, -.3, 0, TAU); c.fill(); c.fillStyle = P.earIn || Cr; c.beginPath(); c.ellipse(ex + .4, ey + .6, 2.6, 3.2, -.3, 0, TAU); c.fill(); }
  else if (ek === 'point') for (const [ex, ey, h] of [[-7.5, -6, 13], [-.5, -8.5, 15.5]]) { const eh = h * (P.earL || 1); c.fillStyle = H3; c.beginPath(); c.moveTo(ex - 4.6, ey + 3); c.quadraticCurveTo(ex - 4.4, ey - eh * .6, ex - 1.4, ey - eh); c.quadraticCurveTo(ex + 3.8, ey - eh * .4, ex + 4.6, ey + 2); c.fill(); c.fillStyle = P.earIn || Cr; c.beginPath(); c.moveTo(ex - 2.2, ey + 1.4); c.quadraticCurveTo(ex - 2.2, ey - eh * .5, ex - 1, ey - eh * .78); c.quadraticCurveTo(ex + 1.9, ey - eh * .3, ex + 2.5, ey + 1); c.fill(); }
  c.fillStyle = lgrad(0, -13, 0, 10, [[0, H1], [1, H2]]); c.beginPath(); c.moveTo(-9, 3); c.bezierCurveTo(-10, -9, 2, -13, 9, -8); c.bezierCurveTo(m * .67, -6, m * .9, -2.6, m, 1.6); c.bezierCurveTo(m * .9, 6, m * .57, 8.5, 4, 9.5); c.bezierCurveTo(-5, 10, -9, 8, -9, 3); c.fill();
  c.fillStyle = MZ; c.beginPath(); c.moveTo(8, .6); c.bezierCurveTo(m * .62, -2.6, m * .9, -1.6, m, 1.8); c.bezierCurveTo(m * .86, 5.4, m * .57, 7.6, 7, 7.4); c.bezierCurveTo(6, 5, 6.4, 2.4, 8, .6); c.fill();
  if (ek === 'drop') for (const [ex, col] of [[-6, H3], [-2, H2]]) { c.fillStyle = col; c.beginPath(); c.ellipse(ex, 2, 4.6, 10, .4 + Math.sin(t * 2.2) * .05, 0, TAU); c.fill(); }
  if (P.horn === 1) brushP(qPts(2, -10, 7, -30, 23, -31, 12), W_TAPER(6.6, .6), lgrad(2, -10, 23, -31, [[0, '#8a7a62'], [.45, '#efe2c4'], [1, '#ecbc4c']]));
  eyeAlmond(8.6, -3.4, 3.6, 1.9, -.25, s.st ? '#d8d0c0' : (P.eye || '#f8d040'), '#140e10', true);
  brushP(qPts(3, -6.6, 9, -7.6, 14, -4.6, 6), W_TAPER(2.4, .8), H3);
  if (P.spot) for (const [x, y] of [[3, -9], [-2, -5], [-4, 1]]) { c.fillStyle = P.spot; c.beginPath(); c.ellipse(x, y, 1.3, .9, .4, 0, TAU); c.fill(); }
  if (P.stripe) for (const dx of [-3, 0, 3]) brushP(qPts(dx, -10.6, dx + 1.4, -8, dx + 1.6, -5.6, 4), W_LEAF(1.6), P.stripe);
  c.fillStyle = '#2a1a14'; c.beginPath(); c.ellipse(m - .4, 1.6, 1.7, 1.4, 0, 0, TAU); c.fill();
  maw(m - 21, 0, a, MZ);
  if (P.tongue) { c.fillStyle = '#e06a6a'; c.beginPath(); c.ellipse(m - 8, 9.6 + a * 3, 2.4, 4.6, .2, 0, TAU); c.fill(); }
}
// 马、鹿、羊的头。P.goat 羊，P.snH 吻长短，P.horn four 四角 / goat 弯角 / uni 独角，P.fangs 虎牙
function headHorse(P, s, t, a, R1, R2, R3) {
  const [Wt, Wm] = P.headC || [R1, R2], sn = P.goat ? -4 : (P.snH || 0), HG = (x0, y0, x1, y1) => lgrad(x0, y0, x1, y1, [[0, '#8a7a62'], [.5, P.hornC || '#efe2c4'], [1, '#fffaf0']]);
  if (P.horn === 'four') for (const [dx, L, an, w] of [[-6, 17, -2.3, 2.6], [3, 18, -1.05, 2.8], [-4, 25, -1.85, 3.4], [0, 26, -1.4, 3.4]]) { const ex = dx + Math.cos(an) * L, ey = -7 + Math.sin(an) * L; brushP(qPts(dx, -7, dx + Math.cos(an) * L * .5 + (an < -1.57 ? -3 : 3), -7 + Math.sin(an) * L * .55, ex, ey, 8), W_TAPER(w, .5), HG(0, -7, ex, ey)); tuft(dx + Math.cos(an) * L * .55, -7 + Math.sin(an) * L * .55, an + (an < -1.57 ? .9 : -.9), 6, 1.8, P.hornC || '#efe2c4', .1); }
  if (P.horn === 'goat') for (const [o, w] of [[-3, 3.6], [1, 4.4]]) brushP(cPts(o, -8, o, -21, o - 13, -25, o - 19, -14, 12), W_TAPER(w, .6), HG(0, -8, -18, -16));
  for (const dx of [-4, 1]) { c.fillStyle = dx < 0 ? Wm : Wt; c.beginPath(); c.moveTo(dx - 2.4, -6); c.quadraticCurveTo(dx - 3, -15, dx + 1, -19); c.quadraticCurveTo(dx + 3.4, -13, dx + 2.6, -7); c.fill(); }
  c.fillStyle = lgrad(0, -10, 10, 14, [[0, Wt], [1, Wm]]); c.beginPath(); c.moveTo(-7, -4); c.bezierCurveTo(-5, -11, 4, -11, 8, -6); c.bezierCurveTo(13, -1, 20 + sn, 6 + sn * .5, 20.5 + sn, 10.5 + sn * .5); c.bezierCurveTo(20 + sn, 14.5 + sn * .5, 14 + sn, 15 + sn * .5, 11 + sn * .6, 12 + sn * .4); c.bezierCurveTo(5, 9, -6, 8, -7, -4); c.fill();
  brushP(qPts(-6, -5, 4, -10.5, 12, -2, 8), W_LEAF(1.2), 'rgba(120,100,80,.45)');
  if (P.horn === 'uni') brushP(qPts(2, -9, 7, -30, 21, -34, 12), W_TAPER(5.4, .5), lgrad(2, -9, 21, -34, [[0, '#8a7a62'], [.5, '#efe2c4'], [1, '#ecbc4c']]));
  eyeAlmond(5, -2.6, 3, 1.7, .5, s.st ? '#d8d0c0' : (P.eye || '#3a2a1c'), '#0e0a08');
  brushP(qPts(1.6, -4.6, 5, -6.4, 8.6, -3.4, 5), W_LEAF(1.2), '#2c1b12');
  c.fillStyle = '#5a4034'; c.beginPath(); c.ellipse(18.4 + sn, 9.2 + sn * .5, 1.1, .8, .5, 0, TAU); c.fill();
  c.fillStyle = '#7a2a1c'; c.beginPath(); c.moveTo(11.5 + sn * .6, 11.6 + sn * .4); c.quadraticCurveTo(15 + sn, 12.6 + a * 3.4 + sn * .5, 19.6 + sn, 12.4 + sn * .5); c.quadraticCurveTo(15 + sn, 11.8 + sn * .5, 11.5 + sn * .6, 11.6 + sn * .4); c.fill();
  if (P.fangs) { c.fillStyle = '#fffaf0'; for (const [x, d] of [[17.6, 1], [14.4, 1], [16, -1]]) { c.beginPath(); c.moveTo(x - 1.1, 12 + (d < 0 ? 1.2 + a * 3 : 0)); c.lineTo(x + 1.1, 12 + (d < 0 ? 1.2 + a * 3 : 0)); c.lineTo(x, 12 + (d < 0 ? -1.6 + a * 3 : 3)); c.fill(); } }
  if (P.goat) for (let i = 0; i < 4; i++) tuft(9 + i * 1.4, 11, 1.5 + i * .12, 9 - i, 2.4, P.mane ? P.mane[i % 2] : Wm, .12);
}
/* ----- 四足骨架。P.pose 姿势（QPOSE 里的名字），P.poseX 个别改几项；P.c 身三色，P.girth 胸多粗，P.len 身多长，P.head 'horse' 马鹿羊 / 不写是猫犬，P.feet 'hoof' 蹄 / 不写是爪，
   P.tail long / bushy / multi / plume / tuft / stub，P.stripe / P.spot / P.dapple / P.band 身上的纹，P.mane 鬃，P.wing 翼，P.mid 中间多一对足，
   P.pre(s,t,a,J,H) 画在颈和头后面，P.headX(s,t,a) 画在头上（头的坐标），P.extra(s,t,a,J) 最后画。J 里有头的位置 HX/HY、颈根 NX/NY、躯干上取点 at(u) ----- */
function quadRig(P) {
  const Q = Object.assign({}, QPOSE[P.pose || 'stand'], P.poseX || {});
  return (s, t) => {
    const a = s.atk || 0, br = Math.sin(t * 2), [c1, c2, c3] = P.c, R1 = FX(s, c1, '#ffb49a'), R2 = FX(s, c2, '#d8644a'), R3 = FX(s, c3, '#8a2a1c'), Cr = P.belly || '#f8e6c0', k = P.k || 1, MKc = P.mk || JR, hoof = P.feet === 'hoof';
    const G = P.girth || 28, Gr = G * (P.rump || .92), gs = G / 28, L = Q.len || P.len || 38, p = Q.p + (Q.air ? 0 : a * .08), X0 = Q.c0[0], Y0 = Q.c0[1] + (Q.air ? Math.sin(t * 2.4) * 2 : br * .4), X1 = X0 + L * Math.cos(p), Y1 = Y0 - L * Math.sin(p), ar = Q.arch || 2, ux = -Math.sin(p), uy = -Math.cos(p);
    const sp = cPts(X0, Y0, X0 + (X1 - X0) * .33 + ux * ar, Y0 + (Y1 - Y0) * .33 + uy * ar, X0 + (X1 - X0) * .66 + ux * ar, Y0 + (Y1 - Y0) * .66 + uy * ar, X1, Y1, 16), wf = u => Gr + (G - Gr) * u - G * .1 * Math.sin(Math.PI * u);
    const at = u => { const i = Math.min(15, Math.max(1, Math.round(u * 16))), q = sp[i], dx = sp[i + 1][0] - sp[i - 1][0], dy = sp[i + 1][1] - sp[i - 1][1], d = Math.hypot(dx, dy) || 1; return [q[0], q[1], dy / d, -dx / d, wf(i / 16)]; };
    const LG = (jx, jy, F, w, col, near, fore) => { const lift = near && fore && !Q.air && F[1] > 25 ? a : 0, fx = F[0] + lift * 12, fy = F[1] - lift * 12, kx = (jx + fx) / 2 + F[2], ky = (jy + fy) / 2 + F[3];
      if (hoof) hoofLeg(jx, jy, kx, ky, fx, fy, w * .82, col, P.hoof || '#2a201a'); else { leg(jx, jy, kx, ky, fx, fy, w, col); if (near) claws(fx + 1, fy - .5, gs, Cr); }
      if (fore && P.armBand) { const lp = qPts(jx, jy, kx, ky, fx, fy, 10); for (const i of [4, 6, 8]) brushP(qPts(lp[i][0] - 3.4, lp[i][1] - 1, lp[i][0], lp[i][1] + 1.2, lp[i][0] + 3.4, lp[i][1] - 1, 4), W_LEAF(1.8), P.armBand); } };
    shadow(0, 30, (Q.air ? 26 : 40) * k, Q.air ? 4.4 : 6, Q.air ? .15 : .22);
    c.save(); c.translate(a * (Q.air ? 12 : 9), -a * 2); if (k !== 1) { c.translate(0, 30); c.scale(k, k); c.translate(0, -30); }
    if (P.under) P.under(s, t, a);
    // 尾
    const TX = X0 - Gr * .36, TY = Y0 - Gr * .12, tk = P.tail || 'long', [ta, tc] = Q.tail, TC = P.tailC || [[0, R3], [.4, R2], [.78, R1], [1, Cr]];
    const TP = (L2, a0, cu, sw) => { const x1 = TX + Math.cos(a0) * L2 * .35, y1 = TY + Math.sin(a0) * L2 * .35, x2 = x1 + Math.cos(a0 + cu * .5) * L2 * .35 + sw * .5, y2 = y1 + Math.sin(a0 + cu * .5) * L2 * .35 + sw * .3; return cPts(TX, TY, x1, y1, x2, y2, x2 + Math.cos(a0 + cu) * L2 * .3 + sw, y2 + Math.sin(a0 + cu) * L2 * .3, 18); };
    if (tk === 'long' || tk === 'bushy') { const tp = TP(P.tailL || 60, ta, tc, Math.sin(t * 2) * 4), w0 = tk === 'bushy' ? W_PLUME(P.tailW || 16) : (v => (3.4 + 4.6 * Math.pow(Math.sin(Math.PI * Math.min(1, v * .86 + .1)), .5)) * gs); brushP(tp, w0, lgrad(TX, TY, tp[18][0], tp[18][1], TC));
      if (P.spot) for (let j = 4; j < 15; j += 3) { c.fillStyle = P.spot; c.beginPath(); c.ellipse(tp[j][0], tp[j][1], 2.2, 1.5, j, 0, TAU); c.fill(); }
      if (P.stripe && tk === 'long') for (let j = 3; j < 17; j += 3) band(tp, j, w0(j / 18) / 2, 2.2, P.stripe); }
    else if (tk === 'multi') { const n = P.tails || 3; for (let q = 0; q < n; q++) { const i = [0, n - 1, 1, n - 2, 2][q] ?? q, u = n > 1 ? i / (n - 1) : .5, tp = TP((P.tailL || 54) + Math.sin(u * Math.PI) * 10, ta + (u - .5) * (P.tailSp || 1.3), tc * (.5 + u * .7), Math.sin(t * 2 + i * 1.2) * 4); brushP(tp, v => W_PLUME(11.5)(v) + 2, 'rgba(40,24,14,.5)'); brushP(tp, W_PLUME(11.5), lgrad(TX, TY, tp[18][0], tp[18][1], TC)); } }
    else if (tk === 'plume') for (let i = 0; i < 5; i++) { const tp = TP((P.tailL || 50) + i * 3, ta + (i - 2) * .09, tc + (i - 2) * .12, Math.sin(t * 2 + i) * 3); brushP(tp, W_PLUME(8.5), lgrad(TX, TY, tp[18][0], tp[18][1], TC)); brushP(tp.slice(3, 14), W_LEAF(1), 'rgba(255,240,200,.45)'); }
    else if (tk === 'tuft') { const tp = TP(P.tailL || 34, ta, tc, br), e = tp[18]; brushP(tp, W_TAPER(3.4, 1.6), R3); for (let i = 0; i < 4; i++) tuft(e[0], e[1], ta + tc - .6 + i * .4, 8, 2.8, P.tailC2 || R3, .1); }
    else for (let i = 0; i < 5; i++) tuft(TX, TY, ta - .4 + i * .22 + br * .04, 10, 4.4, i % 2 ? R1 : R2, .2);
    // 翼
    const WG = far => { const [x, y, bx, by, w] = at(.74), fl = Math.sin(t * (Q.air ? 5 : 2.2)) * (Q.air ? .2 : .12) + a * .45, wa = P.wingA || [-1.7, -2.2], ox = x + bx * w * .25, oy = y + by * w * .25; featherFan(ox, oy, (far ? wa[0] : wa[1]) - fl * (far ? 1 : 1.2) - p * .6, far ? -.9 : -1, far ? 7 : 8, (P.wingL || 56) * (far ? .9 : 1), far ? 11.5 : 13, P.wing);
      if (!far) { c.fillStyle = lgrad(ox - 8, oy - 8, ox + 8, oy + 6, [[0, R3], [1, R2]]); c.beginPath(); c.ellipse(ox, oy, 10.5, 6.6, -.55 - p * .6, 0, TAU); c.fill(); yunqi(ox, oy, 4, 2.4, 1, 'rgba(248,230,192,.92)', 1.3, 1.1); } };
    if (P.wing) WG(1);
    // 远侧的腿、躯干
    LG(X0 + 3, Y0 + Gr * .34, Q.hf, 8 * gs, R3, 0, 0); LG(X1 - 3, Y1 + G * .36, Q.ff, 7.5 * gs, R3, 0, 1);
    if (P.mid) { const [x, y, , , w] = at(.5); LG(x + 3, y + w * .3, P.mid[1], 7.5 * gs, R3, 0, 0); }
    const TG = lgrad(0, Math.min(Y0, Y1) - G / 2, 0, Math.max(Y0, Y1) + G / 2, [[0, R1], [.5, R2], [1, R3]]);
    c.fillStyle = TG; for (const [x, y, r] of [[X0, Y0, Gr / 2], [X1, Y1, G / 2]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } brushP(sp, wf, TG);
    if (P.stripe) for (let j = 0; j < 7; j++) { const [x, y, bx, by, w] = at(.08 + j * .14), q = (j - 3) * .9; brushP(qPts(x + bx * w * .5, y + by * w * .5, x + bx * w * .16 + by * 2.5, y + by * w * .16 - bx * 2.5, x - bx * w * .2 - by * q, y - by * w * .2 + bx * q, 8), W_LEAF(3 * gs), P.stripe); }
    if (P.spot) { c.strokeStyle = P.spot; c.lineWidth = 1.5; c.lineCap = 'round'; for (const [u, v, r, r0] of [[.06, .2, 2.8, 0], [.2, .34, 2.4, 2], [.18, -.12, 2.6, 4], [.38, .26, 2.8, 1], [.4, -.2, 2.2, 3], [.6, .3, 2.4, 5], [.6, -.12, 2.6, 0], [.8, .2, 2.2, 2], [.04, -.2, 2.2, 4], [.82, -.2, 2, 1]]) { const [x, y, bx, by, w] = at(u); c.beginPath(); c.arc(x + bx * w * v, y + by * w * v, r * gs, r0, r0 + 4.4); c.stroke(); } }
    if (P.dapple) for (const [u, v, r] of [[.1, .15, 2.2], [.25, .3, 1.8], [.3, -.1, 2], [.48, .2, 2.2], [.5, -.18, 1.7], [.68, .28, 1.8], [.7, -.06, 2], [.86, .14, 1.6], [.08, -.2, 1.6]]) { const [x, y, bx, by, w] = at(u); c.fillStyle = P.dapple; c.beginPath(); c.ellipse(x + bx * w * v, y + by * w * v, r, r * .8, .3, 0, TAU); c.fill(); }
    if (P.band) P.band.forEach((col, j) => { const [x, y, bx, by, w] = at(.14 + j * .7 / Math.max(1, P.band.length - 1)); brushP(qPts(x + bx * w * .5, y + by * w * .5, x + by * 2, y - bx * 2, x - bx * w * .48, y - by * w * .48, 8), W_LEAF(5.4), col); });
    brushP([.2, .35, .5, .65, .8].map(u => { const [x, y, bx, by, w] = at(u); return [x - bx * (w / 2 - 1.6), y - by * (w / 2 - 1.6)]; }), W_LEAF(1.6), 'rgba(255,246,220,.6)');
    { const [x, y] = at(.08); yunqi(x, y + 1, 5.2 * gs, 2.4, 1, MKc, 1.4, 1.2); } { const [x, y] = at(.9); yunqi(x, y + 1, 4.8 * gs, 2.4, 1, MKc, 1.3, 1.2); }
    // 近侧的腿
    if (P.mid) { const [x, y, , , w] = at(.5); LG(x - 2, y + w * .3, P.mid[0], 9 * gs, R2, 1, 0); }
    LG(X0 - 3, Y0 + Gr * .34, Q.hn, 10 * gs, R2, 1, 0); LG(X1 + 1, Y1 + G * .36, Q.fn, 9 * gs, R2, 1, 1);
    if (P.wing) WG(0);
    // 颈、头
    const NA = Q.neck[1] + a * .06, NL = Q.neck[0] * (P.neckL || 1), NX = X1 + 2, NY = Y1 - G * .2, dx = Math.cos(NA), dy = -Math.sin(NA), HX = NX + dx * NL, HY = NY + dy * NL + br * .5, NW = P.neckW || G * .62, J = { HX, HY, NX, NY, at, X0, Y0, X1, Y1 }, HD = () => (P.head === 'horse' ? headHorse : headCat)(P, s, t, a, R1, R2, R3, Cr);
    if (P.pre) P.pre(s, t, a, J, HD);
    const npth = qPts(NX - dx * 4, NY - dy * 4, NX + dx * NL * .5 + dy * (P.neckArch || 0), NY + dy * NL * .5 - dx * (P.neckArch || 0), HX - dx * 3, HY - dy * 3, 10);
    brushP(npth, W_TAPER(NW, NW * (hoof || P.head === 'horse' ? .58 : .74)), lgrad(NX, NY, HX, HY, [[0, R2], [1, P.headC ? P.headC[1] : R1]]));
    if (P.mane) { const ma = Math.atan2(-dx, dy); for (let i = 0; i < 10; i++) { const u = i / 9, q = npth[Math.round(u * 10)], o = NW * .3 * (1 - u * .3); tuft(q[0] + dy * o, q[1] - dx * o, ma + .25 - u * .6 + Math.sin(t * 2 + i) * .08, (15 - u * 4) * (P.maneL || 1), 4.4, P.mane[i % 2], .22); } }
    c.save(); c.translate(HX, HY); c.rotate(-(Q.hr + a * .12)); if (Q.look < 0) c.scale(-1, 1); if (P.hs) c.scale(P.hs, P.hs); HD(); if (P.headX) P.headX(s, t, a); c.restore();
    if (P.extra) P.extra(s, t, a, J);
    c.restore(); if (s.st) stunStars(HX * k + a * 9, 30 + (HY - 30) * k - 22, t);
  };
}

/* ----- 猛兽、犬、狐：十一只，各一个姿势 ----- */
// 祝融：南方火神，兽身，乘两龙。不画人面：一头赤色的狮虎，鬃是火，脚下踩着两条赤龙
ART.zhurong = quadRig({ pose: 'stand', c: ['#f47a3c', '#d03a1c', '#7c1a0e'], belly: '#fbe2b0', girth: 29, tail: 'bushy', tailW: 20, tailL: 62, tailC: [[0, '#7c1a0e'], [.35, '#d8402a'], [.7, '#f4a43c'], [1, '#fff0c0']], ruff: ['#f4a43c', '#d8402a'], ruffL: 1.5, eye: '#fff0a0', k: 1.02, mk: 'rgba(255,240,192,.95)',
  under(s, t) { for (const sd of [-1, 1]) { const dp = cPts(sd * 4, 28, sd * 22, 19, sd * 34, 35, sd * 50, 18 + Math.sin(t * 2 + sd) * 2, 12), ex = sd * 52, ey = 16 + Math.sin(t * 2 + sd) * 2; brushP(dp, u => 11 - u * 4, '#7c1a0e'); brushP(dp, u => 8 - u * 3, lgrad(0, 30, ex, ey, [[0, '#d8402a'], [1, '#f4a43c']])); for (let i = 2; i < 11; i += 2) tuft(dp[i][0], dp[i][1] - 3.4, -1.57, 6, 2.6, '#fff0c0', .1); c.fillStyle = '#f4a43c'; c.beginPath(); c.ellipse(ex, ey, 6.6, 4.8, sd * -.3, 0, TAU); c.fill(); for (const o of [-2, 2]) brushP(qPts(ex + o, ey - 3, ex + o - sd * 2, ey - 10, ex + o + sd * 2, ey - 13, 4), W_TAPER(1.9, .4), '#fff0c0'); c.fillStyle = '#7c1a0e'; c.beginPath(); c.arc(ex + sd * 2.4, ey - 1, 1.3, 0, TAU); c.fill(); brushP(qPts(ex + sd * 5, ey + 1, ex + sd * 12, ey + 4, ex + sd * 15, ey + 1 + Math.sin(t * 3) * 2, 5), W_TAPER(1.2, .3), '#fff0c0'); } },
  headX(s, t, a) { glow(2, -12, 18 + a * 8, 'rgba(255,170,70,.5)'); for (let i = 0; i < 8; i++) tuft(-9 + i * 2.8, -9 + Math.abs(i - 3) * .6, -2.3 + i * .16 + Math.sin(t * 6 + i) * .14, 12 + (i % 2) * 6 + a * 6, 4, i % 2 ? '#fff0c0' : '#f4a43c', .12); if (a > .3) { glow(26, 4, 12 * a, 'rgba(255,150,60,.7)'); for (let i = 0; i < 4; i++) tuft(22, 4, -.2 + (i - 1.5) * .26 + Math.sin(t * 8 + i) * .1, 8 + a * 14, 3.6, i % 2 ? '#fff0c0' : '#f08a2a', .1); } } });
// 蓐收：西方金神，白毛虎爪，左耳有蛇，执钺。一头白虎蹲坐着，前爪扶着钺
ART.rushou = quadRig({ pose: 'sit', poseX: { fn: [27, 0, 5, 5] }, c: ['#ffffff', '#e6e2d8', '#a8a294'], belly: '#ffffff', stripe: 'rgba(60,56,52,.75)', tailL: 56, tailC: [[0, '#a8a294'], [.5, '#e6e2d8'], [1, '#ffffff']], ruff: ['#ffffff', '#d8d2c4'], ruffL: 1.2, eye: '#c9a24b', k: 1.06, mk: 'rgba(201,162,75,.95)',
  pre(s, t, a) { c.save(); c.translate(30 + a * 4, 29); c.rotate(-.06 + a * .4); c.fillStyle = '#6a4a2a'; c.fillRect(-1.5, -66, 3, 66); c.fillStyle = lgrad(0, -66, 20, -46, [[0, '#f4f0e4'], [1, '#9a968a']]); c.beginPath(); c.moveTo(1, -62); c.quadraticCurveTo(22, -64, 22, -44); c.quadraticCurveTo(11, -47, 1, -45); c.closePath(); c.fill(); c.strokeStyle = '#c9a24b'; c.lineWidth = 1.2; c.stroke(); c.restore(); },
  headX(s, t) { const sp = cPts(-6, -4, -14, -6, -12, 6 + Math.sin(t * 3) * 2, -18, 10, 10); brushP(sp, () => 3.4, '#1f5e58'); brushP(sp, () => 2, '#4a9a88'); c.fillStyle = '#4a9a88'; c.beginPath(); c.ellipse(-19, 10.6, 2.6, 1.8, .4, 0, TAU); c.fill(); } });
// 开明兽：身大类虎而九首，东向立昆仑上。九个都画成虎头
ART.kaiming = quadRig({ pose: 'roar', c: ['#f6faf2', '#bcd6ca', '#5c8678'], belly: '#ffffff', girth: 31, len: 40, stripe: '#1f4e46', tailL: 66, tailC: [[0, '#5c8678'], [.5, '#bcd6ca'], [1, '#ffffff']], ruff: ['#ffffff', '#ecbc4c'], ruffL: 1.2, eye: '#ecbc4c', k: 1.1, mk: 'rgba(236,188,76,.95)',
  pre(s, t, a, J, HD) { glow(J.HX, J.HY - 14, 36, 'rgba(250,214,120,.25)'); for (const i of [0, 7, 1, 6, 2, 5, 3, 4]) { const an = -3.05 + i * .37, R = i % 2 ? 31 : 23, x = J.HX - 5 + Math.cos(an) * R, y = J.HY - 3 + Math.sin(an) * R * .95 + Math.sin(t * 2 + i) * .8; brushP(qPts(J.NX, J.NY, (J.NX + x) / 2 - 2, (J.NY + y) / 2 - 3, x - 2, y + 3, 6), W_TAPER(8, 4.6), '#bcd6ca'); c.save(); c.translate(x, y); c.rotate(-.5 + i * .12); c.scale(.52, .52); HD(); c.restore(); } } });
// 驺吾：大若虎，五采毕具，尾长于身，乘之日行千里。腾在半空，长尾拖在后面
ART.zouwu = quadRig({ pose: 'leap', c: ['#fdf6e4', '#f0dcae', '#b89858'], belly: '#ffffff', girth: 26, stripe: '#2a1c14', band: ['rgba(216,64,42,.5)', 'rgba(244,164,60,.5)', 'rgba(47,154,146,.45)', 'rgba(31,100,128,.45)'], tailL: 104, tailC: [[0, '#d8402a'], [.25, '#f4a43c'], [.5, '#f8d468'], [.75, '#2f9a92'], [1, '#1f6480']], ruff: ['#ffffff', '#f8d468'], eye: '#2f9a92', k: 1.04 });
// 孟极：如豹，文题白身，是善伏。伏在地上盯着
ART.mengji = quadRig({ pose: 'crouch', c: ['#ffffff', '#e2e6e8', '#98a4ac'], belly: '#ffffff', girth: 24, spot: 'rgba(40,52,64,.8)', tailL: 66, tailC: [[0, '#98a4ac'], [.6, '#e2e6e8'], [1, '#ffffff']], eye: '#7ad0e8', hs: .92, k: .98, mk: 'rgba(63,138,168,.85)' });
// 狡：如犬而豹文，其角如牛。前身伏低，屁股翘着
ART.jiao = quadRig({ pose: 'bow', c: ['#e8c078', '#b8843a', '#6a4418'], belly: '#f8ecd0', girth: 23, spot: 'rgba(50,30,14,.8)', sn: 25, ear: 'point', horn: 2, tailL: 44, eye: '#3a2410', tongue: 1, k: .94 });
// 溪边：如狗。坐着仰头长嚎
ART.xibian = quadRig({ pose: 'howl', c: ['#a8846a', '#6e5240', '#3a2a20'], belly: '#e8d8c0', girth: 24, sn: 25, ear: 'drop', ruff: ['#6e5240', '#a8846a'], tail: 'bushy', tailW: 12, tailL: 40, tailC: [[0, '#3a2a20'], [.6, '#6e5240'], [1, '#e8d8c0']], eye: '#f0b030', k: .9,
  extra(s, t, a, J) { c.strokeStyle = 'rgba(232,216,192,.75)'; c.lineWidth = 1.3; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const r = 8 + ((t * 9 + i * 7) % 20); c.globalAlpha = Math.max(0, 1 - r / 28); c.beginPath(); c.arc(J.HX + 8, J.HY - 16, r, -2.2, -.9); c.stroke(); } c.globalAlpha = 1; } });
// 天马：如白犬而黑头，见人则飞。腾空而起
ART.tianma = quadRig({ pose: 'flyup', c: ['#ffffff', '#eceae4', '#a8a498'], belly: '#ffffff', girth: 23, sn: 24, ear: 'point', headC: ['#3a3634', '#1c1a18', '#0e0c0c'], muz: '#2a2624', earIn: '#5a504c', tail: 'bushy', tailW: 12, tailL: 44, tailC: [[0, '#a8a498'], [.6, '#eceae4'], [1, '#ffffff']], eye: '#f8d040', wing: [[0, '#a8a498'], [.5, '#eceae4'], [1, '#ffffff']], wingL: 44, k: .94, mk: 'rgba(63,138,168,.85)' });
// 乘黄：其状如狐，其背上有角，乘之寿二千岁。抬着一只前爪
ART.chenghuang = quadRig({ pose: 'deer', poseX: { c0: [-20, -7], neck: [14, 1.05] }, c: ['#fffaf0', '#f8dc98', '#c8962a'], belly: '#ffffff', girth: 23, sn: 26, ear: 'point', earL: 1.25, tail: 'multi', tails: 3, tailL: 50, tailSp: .9, tailC: [[0, '#c8962a'], [.45, '#f8dc98'], [1, '#ffffff']], eye: '#2a6a8a', k: 1.02,
  extra(s, t, a, J) { glow(-2, -30, 26, 'rgba(250,224,140,.3)'); for (const u of [.2, .42, .64]) { const [x, y, bx, by, w] = J.at(u), L2 = u === .42 ? 21 : 15, ox = x + bx * w * .45, oy = y + by * w * .45; brushP(qPts(ox, oy, ox + bx * L2 * .6 - 3, oy + by * L2 * .6, ox + bx * L2 + 5, oy + by * L2 - 1, 8), W_TAPER(u === .42 ? 4.4 : 3.6, .5), lgrad(ox, oy, ox + bx * L2, oy + by * L2, [[0, '#8a7a62'], [.5, '#efe2c4'], [1, '#ecbc4c']])); } } });
// 类：如狸而有髦，自为牝牡。弓着背，竖着尾，一身髦炸开
ART.lei = quadRig({ pose: 'arch', c: ['#ead4ac', '#b89060', '#5e4228'], belly: '#fbf3e0', girth: 22, stripe: 'rgba(70,44,20,.6)', tail: 'bushy', tailW: 13, tailL: 46, tailC: [[0, '#5e4228'], [.5, '#b89060'], [1, '#fbf3e0']], ruff: ['#fbf3e0', '#d8b888'], eye: '#7ab890', hs: .9, k: .9,
  extra(s, t, a, J) { for (let i = 0; i < 11; i++) { const [x, y, bx, by, w] = J.at(.05 + i * .09); tuft(x + bx * w * .46, y + by * w * .46, Math.atan2(by, bx) - .25 + Math.sin(t * 3 + i) * .08, 11 + (i % 2) * 3, 3.6, i % 2 ? '#fbf3e0' : '#d8b888', .15); } } });
// 从从：如犬，六足。小跑着，吐着舌头
ART.congcong = quadRig({ pose: 'walk', c: ['#dccdb4', '#9a8468', '#4a3c2c'], belly: '#f4ead8', girth: 22, len: 46, sn: 24, ear: 'drop', tongue: 1, tailL: 40, tailC: [[0, '#4a3c2c'], [.6, '#9a8468'], [1, '#f4ead8']], eye: '#3a2410', k: .9, mid: [[-4, 29.5, 4, 0], [6, 25, -5, 0]] });

/* ----- 马、鹿、羊：六只，各一个姿势 ----- */
// 英招：马身，虎文而鸟翼，徇于四海。不画人面：一匹带虎纹、生双翼的马，人立而起
ART.yingzhao = quadRig({ pose: 'rear', head: 'horse', feet: 'hoof', c: ['#f6d488', '#dca03c', '#96601c'], headC: ['#f8e2b0', '#e2b868'], girth: 26, stripe: '#2a1810', mane: ['#2a1c14', '#4a3424'], maneL: 1.15, tail: 'plume', tailC: [[0, '#5a3a14'], [.5, '#dca03c'], [1, '#fff3d0']], wing: [[0, '#6a4416'], [.4, '#dca03c'], [.74, '#fbeed2'], [1, '#ffffff']], wingL: 60, hoof: '#c9a24b', eye: '#3a2410', neckL: 1.3, k: .98,
  headX() { for (const dx of [-2, 2, 6]) brushP(qPts(dx, -9, dx + 1.6, -5, dx + 1.4, -1.6, 4), W_LEAF(1.6), '#2a1810'); } });
// 夫诸：如白鹿而四角，见则其邑大水。抬着一只前蹄
ART.fuzhu = quadRig({ pose: 'deer', head: 'horse', feet: 'hoof', c: ['#fdfaf2', '#dfe6e4', '#9ab0b8'], headC: ['#ffffff', '#e8eeec'], girth: 23, dapple: 'rgba(150,196,214,.6)', horn: 'four', hornC: '#d9e8ea', snH: -2, tail: 'stub', mk: 'rgba(63,138,168,.85)', eye: '#2a5a7a', hoof: '#4a6a7a', k: .98,
  extra(s, t) { c.strokeStyle = 'rgba(90,160,196,.55)'; c.lineWidth = 1.2; for (let i = 0; i < 2; i++) { const r = 18 + i * 12 + (t * 5 % 12); c.globalAlpha = Math.max(0, 1 - (r - 18) / 26); for (const x of [-25, 17]) { c.beginPath(); c.ellipse(x, 30, r * .6, r * .1, 0, 0, TAU); c.stroke(); } } c.globalAlpha = 1; } });
// 葱聋：如羊而赤鬣。低头抵角
ART.conglong = quadRig({ pose: 'butt', head: 'horse', feet: 'hoof', goat: 1, c: ['#f4efe2', '#d2c8b4', '#8e8470'], headC: ['#fbf7ee', '#e4dccb'], girth: 27, len: 34, mane: ['#d8402a', '#f08a3a'], maneL: 1.3, horn: 'goat', tail: 'stub', eye: '#c9a24b', k: .94 });
// 驳：如马而白身黑尾，一角，虎牙爪，食虎豹。四足腾空，独角朝前直冲
ART.bo = quadRig({ pose: 'gallop', head: 'horse', c: ['#ffffff', '#e8e6e0', '#a8a49a'], headC: ['#ffffff', '#ecebe6'], girth: 26, mane: ['#1c1816', '#3a3430'], maneL: 1.1, tail: 'plume', tailC: [[0, '#0e0c0c'], [.6, '#2a2624'], [1, '#6a645e']], horn: 'uni', fangs: 1, eye: '#c8281a', k: 1 });
// 水马：如马，文臂牛尾，其音如呼。低头饮水
ART.shuima = quadRig({ pose: 'drink', head: 'horse', feet: 'hoof', c: ['#9cc4cc', '#4e8a9a', '#1f4a5c'], headC: ['#cfe6ea', '#8ab8c4'], girth: 26, mane: ['#e8f4f6', '#9cc4cc'], tail: 'tuft', tailC2: '#e8f4f6', eye: '#1c3040', mk: 'rgba(232,244,246,.85)', armBand: '#123040', k: .98,
  extra(s, t, a, J) { c.strokeStyle = 'rgba(160,214,236,.75)'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const r = 6 + ((t * 7 + i * 8) % 24); c.globalAlpha = Math.max(0, 1 - r / 30); c.beginPath(); c.ellipse(J.HX + 12, 30, r, r * .18, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; } });
// 吉量：文马，缟身朱鬣，目若黄金。昂首小跑
ART.jiliang = quadRig({ pose: 'trot', head: 'horse', feet: 'hoof', c: ['#ffffff', '#f2eee6', '#b4aca0'], headC: ['#ffffff', '#f0ece4'], girth: 26, dapple: 'rgba(214,180,110,.5)', mane: ['#d8402a', '#f08a3a'], maneL: 1.25, neckArch: 4, tail: 'plume', tailC: [[0, '#a82a1c'], [.5, '#d8402a'], [1, '#f8b070']], eye: '#ecbc4c', hoof: '#c9a24b', k: 1.02, mk: 'rgba(201,162,75,.95)' });
Object.assign(ART_FRAME, { zhurong: [-8, -16, .94], rushou: [4, -14, .98], kaiming: [-2, -20, .88], zouwu: [-18, -16, .8], mengji: [-6, 8, 1.06], jiao: [2, 0, 1.08], xibian: [0, -12, 1.06], tianma: [0, -24, .96], chenghuang: [-8, -18, .96], lei: [0, -10, 1.12], congcong: [-2, -8, 1.04],
  yingzhao: [0, -26, .78], fuzhu: [0, -26, .96], conglong: [2, -8, 1.06], bo: [2, -18, .94], shuima: [4, -6, 1.02], jiliang: [0, -22, .94] });

// 龙蛇的头：(hx, hy) 是颅心，C = [浅, 中, 深, 吻色]，op 眼睛睁多少
function headDragon(hx, hy, C, s, t, a, op = 1, eyeC = '#f8d040') {
  const [c1, c2, c3, mz] = C;
  c.fillStyle = lgrad(hx - 6, hy - 10, hx + 16, hy + 8, [[0, c1], [.6, c2], [1, c3]]); c.beginPath(); c.moveTo(hx - 8, hy + 2); c.bezierCurveTo(hx - 9, hy - 9, hx + 2, hy - 12, hx + 8, hy - 7); c.bezierCurveTo(hx + 14, hy - 6, hx + 20, hy - 3, hx + 22, hy + 1); c.bezierCurveTo(hx + 21, hy + 6, hx + 12, hy + 8.6, hx + 3, hy + 9); c.bezierCurveTo(hx - 5, hy + 9, hx - 8, hy + 7, hx - 8, hy + 2); c.fill();
  c.fillStyle = mz; c.beginPath(); c.moveTo(hx + 8, hy + 1.6); c.bezierCurveTo(hx + 13, hy - 1, hx + 20, hy - 1, hx + 22, hy + 1.6); c.bezierCurveTo(hx + 19, hy + 5, hx + 12, hy + 7, hx + 7, hy + 7); c.closePath(); c.fill();
  c.fillStyle = '#5a1810'; c.beginPath(); c.moveTo(hx + 21, hy + 3); c.lineTo(hx + 8, hy + 4.4); c.lineTo(hx + 19, hy + 6.4 + a * 4); c.fill();
  c.fillStyle = '#fffaf0'; for (const x of [hx + 12, hx + 15.6, hx + 18.6]) { c.beginPath(); c.moveTo(x - 1, hy + 3.9); c.lineTo(x + 1, hy + 3.7); c.lineTo(x + .2, hy + 6.2); c.fill(); }
  if (op > .05) { c.fillStyle = '#fff6da'; c.beginPath(); c.ellipse(hx + 6.4, hy - 3, 3.4, 2.1 * op, -.2, 0, TAU); c.fill(); c.fillStyle = s.st ? '#888' : eyeC; c.beginPath(); c.ellipse(hx + 6.8, hy - 3, 1.5, 2 * op, -.2, 0, TAU); c.fill(); } else brushP(qPts(hx + 3.4, hy - 2.6, hx + 6.4, hy - 1.6, hx + 9.6, hy - 3, 5), W_LEAF(1.4), c3);
  brushP(qPts(hx + 1, hy - 6.4, hx + 7, hy - 7.6, hx + 12, hy - 4.6, 6), W_TAPER(2.2, .8), c3);
  for (const dy of [0, 2.4]) brushP(cPts(hx + 20, hy + 1 + dy, hx + 28, hy - 2 + dy, hx + 30, hy + 8 + dy, hx + 36 + Math.sin(t * 3 + dy) * 2, hy + 6 + dy, 8), W_TAPER(1.3, .3), mz);
  c.fillStyle = '#2a1a14'; c.beginPath(); c.ellipse(hx + 21, hy + .6, 1.2, .9, 0, 0, TAU); c.fill();
}

/* ----- 鸟的骨架（二）：有姿势。P.wingA / P.wingS 两翼朝哪、张多开，P.fold 收着翅，P.pitch 身子倾多少，P.tail 'long' 拖尾 / 'up' 尾羽朝上张开 / 不写是扇尾，
   P.legL 腿多长（鹭），P.run 迈着步，P.fat 身子圆，P.headK 'owl' 鸮脸，P.beakL 喙多长，P.fly 悬空 ----- */
function birdRig2(P) {
  return (s, t) => {
    const a = s.atk || 0, br = Math.sin(t * 2) * 1.2, [c1, c2, c3] = P.c, R1 = FX(s, c1, '#ffc8a8'), R2 = FX(s, c2, '#e8785a'), R3 = FX(s, c3, '#a03a28'), ST = P.wing || [[0, R3], [.45, R2], [.8, R1], [1, '#ffffff']], fl = Math.sin(t * (P.fly ? 6 : 2)) * (P.fly ? .2 : .1) + a * .5, k = P.k || 1, nk = P.neck || 0, LC = P.legC || '#ecbc4c', LL = P.legL || 0, WA = P.wingA || [-1.7, -2.2], WS = P.wingS || [-.9, -1], WL = P.wingL || 1, BL = P.beakL || 1;
    shadow(-4, 30, (P.fly ? 24 : 34) * k, 5, P.fly ? .15 : .22);
    c.save(); c.translate(a * 6, -a * 4); if (k !== 1) { c.translate(0, 30); c.scale(k, k); c.translate(0, -30); }
    if (!P.fly) { const nl = P.legs || 2, xs = nl === 1 ? [3] : nl === 3 ? [-5, 3, 11] : [-2, 8]; xs.forEach((x, i) => { const sd = P.run ? (i ? 1 : -1) : 0; if (P.manFeet) { brushP(qPts(x, 12 - LL, x + sd * 4, 20, x + sd * 8, 27, 6), W_TAPER(3.6, 2.6), LC); c.fillStyle = LC; c.beginPath(); c.ellipse(x + sd * 8 + 3, 28.6, 5, 2, 0, 0, TAU); c.fill(); } else birdLeg(x, 12 - LL, x - 2 - LL * .2, 21 - LL * .4, x + (LL ? (i - 1) * 2 : 0), 28.5 + a * 4, LC, 2.6); }); }
    c.translate(0, (P.fly ? -12 + Math.sin(t * 3) * 2.4 : 0) - LL); if (P.pitch) c.rotate(P.pitch);
    if (P.tail === 'long') { const TC = P.tailC, n = TC.length; for (let q = 0; q < n; q++) { const i = n > 2 ? [0, n - 1, 1, n - 2, 2][q] ?? q : q, u = n > 1 ? i / (n - 1) : .5, sw = Math.sin(t * 1.6 + i * 1.1) * 4, p = cPts(-15, -2, -38, -30 + u * 16, -66 + sw, -40 + u * 50, -80 + sw * 1.5 + u * 12, -14 + u * 44, 22); brushP(p, v => W_PLUME(9.5)(v) + 1.8, 'rgba(40,24,14,.5)'); brushP(p, W_PLUME(9.5), lgrad(-15, -2, p[22][0], p[22][1], [[0, R3], [.3, R2], [.72, TC[i]], [1, '#fff6dc']])); } }
    else if (P.tail === 'up') { const TC = P.tailC, n = TC.length; for (let q = 0; q < n; q++) { const i = [0, n - 1, 1, n - 2, 2, n - 3, 3][q] ?? q, u = i / (n - 1), an = -3.05 + u * 1.75 + Math.sin(t * 1.6 + i) * .04, Ln = 60 + Math.sin(u * Math.PI) * 14, ex = -12 + Math.cos(an) * Ln, ey = 2 + Math.sin(an) * Ln, p = qPts(-12, 2, -12 + Math.cos(an) * Ln * .5 - Math.sin(an) * 5, 2 + Math.sin(an) * Ln * .5 + Math.cos(an) * 5, ex, ey, 16), [qx, qy] = p[13]; brushP(p, v => W_PLUME(10)(v) + 1.8, 'rgba(40,24,14,.45)'); brushP(p, W_PLUME(10), lgrad(-12, 2, ex, ey, [[0, R3], [.3, R2], [.72, TC[i]], [1, '#fff6dc']])); c.fillStyle = '#fff6dc'; c.beginPath(); c.ellipse(qx, qy, 4.6, 3.4, an, 0, TAU); c.fill(); c.fillStyle = TC[(i + 2) % n]; c.beginPath(); c.ellipse(qx, qy, 2.8, 2, an, 0, TAU); c.fill(); } }
    else featherFan(-13, 5, 2.45, .75, 6, 36, 8.5, [[0, R3], [.55, R2], [.86, '#ffffff'], [1, R3]], .08);
    if (!P.fold) featherFan(-4, -16, WA[0] - fl, WS[0], 7, 52 * WL, 11.5, ST);
    if (P.fly) { c.strokeStyle = LC; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 12); c.lineTo(-3, 18); c.lineTo(-8, 18.5); c.moveTo(7, 12); c.lineTo(5, 18.5); c.lineTo(0, 19.5); c.stroke(); }
    const ft = P.fat || 1; c.save(); if (ft !== 1) c.scale(ft, ft);
    blob([-18, 0, -18, -12, -6, -20 + br, 6, -18 + br, 18, -16, 24, -4, 20, 6, 16, 14, 4, 16, -5, 14, -13, 11, -18, 6, -18, 0], lgrad(0, -20, 6, 16, [[0, R1], [.5, R2], [1, P.bellyC || R3]]));
    c.strokeStyle = 'rgba(255,246,220,.5)'; c.lineWidth = 1; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(6 + i * 4.6 - j * 2.2, -6 + j * 4.8 + i * .8, 2.8, .2, 2.7); c.stroke(); }
    c.restore();
    if (P.fold) { for (let i = 0; i < 5; i++) brushP(qPts(5 - i, -13 + i * 1.5, -8 - i * 2, -3 + i * 3, -17 - i * 1.2, 9 + i * 2.2, 8), W_LEAF(7 - i * .5), i % 2 ? R2 : R3); brushP(qPts(6, -14, -4, -9, -12, 3, 8), W_LEAF(2), 'rgba(255,246,220,.5)'); yunqi(-1, -8, 4.2, 2.4, 1, P.mk || 'rgba(248,212,104,.95)', 1.3, 1.1); }
    else { featherFan(-2, -13, WA[1] - fl * 1.2, WS[1], 8, 60 * WL, 13, ST); c.fillStyle = lgrad(-11, -19, 6, -4, [[0, R3], [1, R2]]); c.beginPath(); c.ellipse(-3, -12, 11.5, 7.2, -.55, 0, TAU); c.fill(); yunqi(-3, -12, 4.6, 2.4, 1, P.mk || 'rgba(248,212,104,.95)', 1.4, 1.1); }
    const owl = P.headK === 'owl', hx = (owl ? 16 : 24) + a * 4, hy = (owl ? -22 : -24) - nk * 21 + br - a * 2, np = nk > .5 ? cPts(13, -12, 27, -20, 11, -34, hx - 2, hy + 3, 14) : qPts(14, -8, 19, -16, hx - 2, hy + 3, 10);
    if (!owl) { brushP(np, u => 12.6 - u * 4.5, 'rgba(40,24,14,.45)'); brushP(np, W_TAPER(11, 7), lgrad(13, -12, hx, hy, [[0, R2], [.6, R1], [1, P.headC || R1]])); }
    if (P.crest) P.crest.forEach((col, i, L) => { const an = -2.2 + i * (.9 / Math.max(1, L.length - 1)) + Math.sin(t * 2.4 + i) * .06, Ln = (P.crestL || 15) - i * 1.2, ex = hx - 2 + Math.cos(an) * Ln, ey = hy - 4 + Math.sin(an) * Ln; brushP(qPts(hx - 2, hy - 4, (hx - 2 + ex) / 2 - 3, (hy - 4 + ey) / 2, ex, ey, 8), W_TAPER(2.6, .8), col); c.fillStyle = col; c.beginPath(); c.arc(ex, ey, 2.2, 0, TAU); c.fill(); });
    if (owl) { for (const sd of [-1, 1]) tuft(hx + sd * 7, hy - 8, -1.57 + sd * .45, 9, 3.6, R3, .1); c.fillStyle = R3; c.beginPath(); c.arc(hx, hy, 12, 0, TAU); c.fill(); c.fillStyle = P.headC || R1; c.beginPath(); c.arc(hx, hy, 11, 0, TAU); c.fill(); c.fillStyle = P.disc || 'rgba(255,246,220,.6)'; for (const ex of [hx - 3.6, hx + 5]) { c.beginPath(); c.arc(ex, hy - .6, 5.4, 0, TAU); c.fill(); } for (const ex of [hx - 3.4, hx + 5.2]) eyeRound(ex, hy - .8, 3.2, s.st ? '#d8d0c0' : (P.eye || '#f8d040'), '#140e0c'); c.fillStyle = P.beak || '#ecbc4c'; c.beginPath(); c.moveTo(hx - .8, hy + 1.6); c.quadraticCurveTo(hx + 3.6, hy + 3, hx + 1.6, hy + 7.4 + a * 1.5); c.quadraticCurveTo(hx - .6, hy + 4.6, hx - .8, hy + 1.6); c.fill(); }
    else { c.fillStyle = R3; c.beginPath(); c.ellipse(hx, hy, 7.6, 6.8, 0, 0, TAU); c.fill(); c.fillStyle = P.headC || R1; c.beginPath(); c.ellipse(hx + .4, hy - .6, 6.6, 5.6, 0, 0, TAU); c.fill(); const BK = P.beak || '#ecbc4c';
      if (P.hook) { c.fillStyle = BK; c.beginPath(); c.moveTo(hx + 5, hy - 3.6); c.quadraticCurveTo(hx + 14, hy - 4, hx + 16.5, hy + 3 - a); c.quadraticCurveTo(hx + 15, hy + 6.4 - a, hx + 13.4, hy + 2.6); c.quadraticCurveTo(hx + 9.5, hy + 1, hx + 5.4, hy + 1.2); c.fill(); }
      else { c.fillStyle = BK; c.beginPath(); c.moveTo(hx + 5, hy - 3); c.quadraticCurveTo(hx + 5 + 8 * BL, hy - 3.4, hx + 5 + 10 * BL, hy + 2 - a); c.quadraticCurveTo(hx + 5 + 7 * BL, hy + 1.4, hx + 5.6, hy + 1); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(hx + 5.6, hy + 1.2); c.quadraticCurveTo(hx + 5 + 4 * BL, hy + 1.6 + a * 2, hx + 5 + 7 * BL, hy + 2.4 + a * 3); c.quadraticCurveTo(hx + 5 + 3 * BL, hy + 4 + a * 2, hx + 5, hy + 3.4); c.fill(); c.fillStyle = BK; c.globalAlpha = .8; c.fill(); c.globalAlpha = 1;
      if (P.brow) brushP(qPts(hx - 3, hy - 4.6, hx + 2, hy - 6, hx + 7, hy - 3.6, 5), W_LEAF(2), P.brow);
      eyeRound(hx + 2.2, hy - 1.6, 2.5, s.st ? '#d8d0c0' : (P.eye || '#e8552f'), P.eyeRing || '#140e0c'); }
    if (P.extra) P.extra(s, t, a, hx, hy);
    c.restore(); if (s.st) stunStars(26 + a * 6, hy - 26 - LL - (P.fly ? 12 : 0), t);
  };
}
// 禺强：北方之神，鸟身，珥两青蛇，践两青蛇。不画人面：一只玄色大鸟展开双翼，耳上、爪下各两条青蛇
ART.yuqiang = birdRig2({ c: ['#8fb0c8', '#3c5c80', '#16243c'], wing: [[0, '#16243c'], [.45, '#3c5c80'], [.8, '#b8d4e4'], [1, '#ffffff']], wingA: [-.55, -2.05], wingS: [-.9, -1.1], wingL: 1.2, fly: 1, pitch: -.16, hook: 1, beak: '#e8f4f6', headC: '#24344c', brow: '#e8f4f6', crest: ['#b8d4e4', '#3c5c80', '#b8d4e4'], crestL: 12, eye: '#f8d040', k: 1.06, mk: 'rgba(184,212,228,.95)',
  extra(s, t, a, hx, hy) { for (const [x0, sd] of [[hx - 6, -1], [hx + 3, 1]]) SNK(cPts(x0, hy + 3, x0 - 4, hy + 9, x0 + sd * 3, hy + 14 + Math.sin(t * 3 + sd) * 2, x0 - 2, hy + 20, 10), '#4a9a88'); for (const x of [-2, 8]) SNK(cPts(x - 2, 18, x - 8, 24, x + 4, 30, x - 4, 38 + Math.sin(t * 3 + x) * 2, 10), '#4a9a88'); } });
// 句芒：东方之神，鸟身，司春。不画人面：一只青绿的大鸟，尾羽像枝条一样朝上张开，冠上开着花
ART.goumang = birdRig2({ c: ['#a8dc9c', '#4c9a5c', '#1c4a30'], fold: 1, tail: 'up', tailC: ['#4c9a5c', '#7cc070', '#a8dc9c', '#f8d468', '#a8dc9c', '#7cc070', '#4c9a5c'], neck: .7, crest: ['#f4a8b8', '#7cc070', '#f4a8b8'], crestL: 12, beak: '#c9a24b', eye: '#1c4a30', eyeRing: '#fff6dc', legC: '#c9a24b', k: 1.02, mk: 'rgba(255,246,220,.95)',
  extra(s, t, a, hx, hy) { c.fillStyle = '#f4a8b8'; for (let i = 0; i < 5; i++) { const ph = (t * .3 + i * .2) % 1, x = -50 + i * 22 + Math.sin(t + i) * 4, y = -60 + ph * 80; c.globalAlpha = (1 - ph) * .9; c.beginPath(); c.ellipse(x, y, 2.4, 1.5, t + i, 0, TAU); c.fill(); } c.globalAlpha = 1; } });
// 窃脂：如鸮而赤身白首，可以御火。一只收着翅的鸮
ART.qiezhi = birdRig2({ c: ['#f08a5c', '#c8402a', '#7a1c10'], headC: '#fbf7ee', headK: 'owl', fold: 1, fat: 1.12, beak: '#ecbc4c', eye: '#f8d040', disc: 'rgba(244,204,170,.75)', k: .92, legC: '#ecbc4c', mk: 'rgba(255,246,220,.95)' });
// 数斯：如鸱而人足。迈开两只人脚跑，翅膀甩在身后
ART.shusi = birdRig2({ c: ['#b89a74', '#7a5c3c', '#3c2a1c'], hook: 1, beak: '#5a5048', eye: '#f0b030', manFeet: 1, run: 1, legC: '#c89a68', crest: ['#3c2a1c', '#7a5c3c'], crestL: 8, wingA: [-2.85, -3.0], wingS: [-.45, -.6], wingL: .8, pitch: .2, k: .92 });
// 瞿如：如䴔而白首，三足。不画人面：一只长腿长颈的水鸟，三条红腿
ART.quru = birdRig2({ c: ['#9aa8a0', '#56685e', '#24302a'], headC: '#ffffff', fold: 1, legs: 3, legL: 12, legC: '#d8402a', neck: 1, beak: '#d8402a', beakL: 1.8, eye: '#3a2a1c', crest: ['#ffffff', '#ffffff'], crestL: 10, k: .9 });

/* ----- 两只猿：不和朱厌一个姿势 ----- */
function apeHead(hx, hy, o, s, t, a) {
  for (let i = 0; i < 6; i++) tuft(hx - 7, hy - 3 + i * 2.4, Math.PI + .25 - i * .13, 10, 3.2, i % 2 ? o.H2 : o.H1, .1);
  c.fillStyle = lgrad(hx, hy - 13, hx, hy + 11, [[0, o.H1], [1, o.H2]]); c.beginPath(); c.ellipse(hx, hy, 12, 11, 0, 0, TAU); c.fill();
  for (const [ex, ey, r, ro] of [[hx - 9, hy - 7, 7.5, -.5], [hx - 1, hy - 12.5, 6.5, -.15]].concat(o.ears === 4 ? [[hx - 12, hy + 2, 6, -.9], [hx + 6, hy - 13.5, 5.4, .2]] : [])) { ovl(ex, ey, r + 1, r * 1.2 + 1, ro, 'rgba(40,30,26,.5)'); ovl(ex, ey, r, r * 1.2, ro, o.ear); ovl(ex + .6, ey + .8, r * .5, r * .7, ro, 'rgba(214,120,110,.6)'); }
  c.fillStyle = lgrad(hx, hy - 6, hx + 14, hy + 10, [[0, o.face], [1, o.face2]]); c.beginPath(); c.moveTo(hx + 1, hy - 6); c.bezierCurveTo(hx + 10, hy - 9, hx + 18, hy - 3, hx + 18, hy + 3); c.bezierCurveTo(hx + 17, hy + 10, hx + 6, hy + 11, hx + 1, hy + 7); c.bezierCurveTo(hx - 2, hy + 3, hx - 2, hy - 3, hx + 1, hy - 6); c.fill();
  brushP(qPts(hx, hy - 6, hx + 8, hy - 10, hx + 15, hy - 5, 6), W_LEAF(3), o.H2);
  eyeAlmond(hx + 8.5, hy - 2.6, 3, 1.8, -.1, s.st ? '#d8d0c0' : o.eye, '#140e0c', true); ovl(hx + 16.6, hy + 1.6, 1.3, 1, 0, '#2a1a14');
  c.fillStyle = '#5a1810'; c.beginPath(); c.moveTo(hx + 8, hy + 6); c.quadraticCurveTo(hx + 13, hy + 6.8 + a * 4.5, hx + 17, hy + 5); c.quadraticCurveTo(hx + 13, hy + 5.4, hx + 8, hy + 6); c.fill();
}
// 白猿：堂庭之山多白猿。一只手吊在藤上荡
ART.baiyuan = (s, t) => {
  const a = s.atk || 0, sw = Math.sin(t * 1.6) * .1, L = FX(s, '#ffffff', '#f0b0a0'), M = FX(s, '#ece6da', '#c06a58'), D = FX(s, '#b4aa9a', '#7a2a20'), Ft = '#8a7a6a';
  shadow(0, 30, 24, 4.4, .16);
  brushP(cPts(-34, -70, -12, -62, 8, -67, 34, -73, 12), () => 3, '#5a4a2a'); for (const x of [-22, 16, 28]) tuft(x, -66, 1.4, 9, 4.4, '#6a9a4a', .2);
  c.save(); c.translate(a * 8, -a * 2); c.translate(2, -65); c.rotate(sw + a * .22); c.translate(-2, 65);
  brushP(qPts(2, -65, 5, -45, 0, -24, 10), W_TAPER(5, 8.4), lgrad(2, -65, 0, -24, [[0, M], [1, L]])); ovl(2, -66, 4.4, 3, 0, Ft);
  brushP(cPts(-6, 4, -20, 12, -24, -4, -16, -12 + Math.sin(t * 2) * 3, 12), W_TAPER(5, 2), D);
  brushP(qPts(-4, 2, -15, 12, -5, 20, 8), W_TAPER(9, 5), D); ovl(-2, 21, 5, 2.6, .3, Ft);
  blob([-10, -24, -12, -8, -10, 6, 0, 10, 10, 6, 13, -8, 10, -24, 4, -28, -4, -28, -10, -24], lgrad(0, -28, 0, 10, [[0, L], [.5, M], [1, D]]));
  for (let i = 0; i < 8; i++) tuft(-10, -22 + i * 3.6, Math.PI - .3 + Math.sin(t * 3 + i) * .05, 8, 3.4, i % 2 ? L : M, .1);
  yunqi(1, -8, 4.6, 2.4, 1, 'rgba(199,58,34,.7)', 1.3, 1.2);
  brushP(qPts(4, 4, 15, 13, 8, 23, 8), W_TAPER(9, 5), M); ovl(10, 24.4, 5.4, 2.6, -.2, Ft);
  const ax = 27 + a * 14, ay = -12 - a * 10; brushP(qPts(8, -22, 20, -23 - a * 4, ax, ay, 10), W_TAPER(8, 4.4), lgrad(8, -22, ax, ay, [[0, L], [1, M]])); ovl(ax + 1, ay + 1, 4.4, 3, .3, Ft);
  apeHead(3, -37, { H1: M, H2: D, ear: '#f4d8cc', face: '#f6dcc8', face2: '#d8a890', eye: '#3a2a1c' }, s, t, a);
  c.restore(); if (s.st) stunStars(8 + a * 8, -62, t);
};
// 长右：如禺而四耳，见则郡县大水。坐在水里，抬手招雨
ART.changyou = (s, t) => {
  const a = s.atk || 0, bob = Math.sin(t * 2) * .8, L = FX(s, '#8fb4c4', '#f0b0a0'), M = FX(s, '#4a7088', '#c06a58'), D = FX(s, '#223c50', '#7a2a20'), Sv = '#d8eef4', Ft = '#1c3040';
  shadow(0, 30, 30, 5.4);
  c.strokeStyle = 'rgba(150,210,230,.6)'; c.lineWidth = 1.2; for (let i = 0; i < 2; i++) { const r = 20 + i * 12 + (t * 5 % 12); c.globalAlpha = Math.max(0, 1 - (r - 20) / 26); c.beginPath(); c.ellipse(0, 30, r, r * .16, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1;
  c.save(); c.translate(a * 7, 0);
  brushP(cPts(-12, 22, -30, 28, -38, 10, -27, 3 + Math.sin(t * 2) * 2, 12), W_TAPER(7, 3), D);
  brushP(qPts(-2, 14, 18, 7, 19, 27, 8), W_TAPER(10, 5), D); ovl(22, 28.6, 6, 2.6, 0, Ft);
  blob([-16, 22, -19, 2, -13, -18 + bob, 0, -22 + bob, 10, -18 + bob, 14, 0, 12, 20, 4, 27, -8, 27, -16, 22], lgrad(0, -22, 0, 27, [[0, L], [.45, M], [1, D]]));
  for (let i = 0; i < 9; i++) tuft(-16, -14 + i * 4 + bob * (1 - i / 9), Math.PI - .2 + Math.sin(t * 3 + i) * .05, 9, 3.6, i % 2 ? Sv : M, .1);
  ovl(2, 8, 8.4, 11, 0, 'rgba(216,238,244,.35)'); yunqi(-6, 10, 4.8, 2.4, 1, 'rgba(232,244,246,.85)', 1.3, 1.2);
  brushP(qPts(-6, 18, 13, 9, 12, 27, 8), W_TAPER(11, 5.4), M); ovl(15, 28.8, 6.4, 2.8, 0, Ft);
  brushP(qPts(6, -12, 17, -4, 15, 8, 8), W_TAPER(7.4, 4), D); ovl(15, 9, 3.6, 2.8, 0, Ft);
  const ax = 20 + a * 10, ay = -34 - a * 8; brushP(qPts(-4, -12, 12, -12 - a * 6, ax, ay, 10), W_TAPER(8, 4.4), lgrad(-4, -12, ax, ay, [[0, L], [1, M]])); ovl(ax + 1, ay - 1, 4.2, 3.4, 0, Ft);
  apeHead(2, -30 + bob, { H1: M, H2: D, ear: '#e8f4f6', ears: 4, face: '#e6ecea', face2: '#a8bcc0', eye: '#f0d040' }, s, t, a);
  c.fillStyle = 'rgba(150,210,230,.85)'; for (let i = 0; i < 6; i++) { const ph = (t * .5 + i * .17) % 1, x = -30 + i * 12, y = -56 + ph * 80; c.globalAlpha = 1 - ph; c.beginPath(); c.moveTo(x, y - 3.4); c.quadraticCurveTo(x + 2.4, y + 1, x, y + 2.4); c.quadraticCurveTo(x - 2.4, y + 1, x, y - 3.4); c.fill(); } c.globalAlpha = 1;
  c.restore(); if (s.st) stunStars(4 + a * 8, -54, t);
};
Object.assign(ART_FRAME, { yuqiang: [-4, -24, .86], goumang: [-10, -22, .9], qiezhi: [0, -8, 1.14], shusi: [-6, -8, 1.1], quru: [0, -22, 1.02], baiyuan: [0, -22, .98], changyou: [-4, -10, 1.08] });

// 鸾鸟：如翟而五采文，见则天下安宁。展翼飞着，五条长尾拖在身后（凤皇是站着的）
ART.luanniao = birdRig2({ c: ['#9cd4e8', '#3c8cb8', '#1c3c6c'], wing: [[0, '#1c3c6c'], [.35, '#3c8cb8'], [.6, '#9cd4e8'], [.82, '#f8d468'], [1, '#e8552f']], wingA: [-.7, -2.1], wingS: [-.9, -1.05], wingL: 1.05, fly: 1, pitch: -.12, neck: 1, crest: ['#f8d468', '#e8552f', '#9cd4e8'], tail: 'long', tailC: ['#3c8cb8', '#2f9a92', '#f8d468', '#e8552f', '#9a6ac8'], beak: '#ecbc4c', eye: '#1c1410', k: 1 });
// 朱厌：如猿而白首赤足，见则大兵。站直了举拳要砸（狌狌是伏着走的）
ART.zhuyan = (s, t) => {
  const a = s.atk || 0, bob = Math.sin(t * 4), L = FX(s, '#7a5a48', '#f0b0a0'), M = FX(s, '#3e2c26', '#c06a58'), D = FX(s, '#1c1412', '#7a2a20'), Rd = '#c8281a', Wt = '#fbf5e9';
  shadow(0, 30, 34, 6);
  c.save(); c.translate(a * 8, -a * 2);
  brushP(qPts(-8, 4, -20, 14, -16, 27, 8), W_TAPER(12, 6), D); ovl(-14, 28.8, 7, 2.8, 0, Rd);
  const fy = -52 - a * 8 + bob; brushP(qPts(-10, -22 + bob, -26, -34, -22, fy, 10), W_TAPER(10, 6), D); ovl(-22, fy - 2, 5.4, 5, 0, Rd);
  blob([-18, 6, -20, -12, -14, -28 + bob, 0, -32 + bob, 14, -28 + bob, 18, -10, 15, 8, 6, 14, -8, 14, -18, 6], lgrad(0, -32, 0, 14, [[0, L], [.45, M], [1, D]]));
  for (let i = 0; i < 10; i++) tuft(-18 + (i % 2) * 2, -24 + i * 3.6 + bob * (1 - i / 10), Math.PI - .25 + Math.sin(t * 3 + i) * .05, 10 + (i % 3) * 2, 4, i % 2 ? Rd : M, .12);
  ovl(2, -8, 9, 12, 0, 'rgba(122,90,72,.5)'); yunqi(2, -8, 5, 2.4, 1, JR, 1.4, 1.2);
  brushP(qPts(8, 6, 20, 15, 14, 27, 8), W_TAPER(12, 6), M); ovl(17, 28.8, 7.4, 3, 0, Rd);
  const ax = 30 + a * 10, ay = -44 + a * 34 + bob; brushP(qPts(12, -22 + bob, 30, -30 + a * 6, ax, ay, 10), W_TAPER(10.5, 6), lgrad(12, -22, ax, ay, [[0, L], [1, M]])); ovl(ax, ay - 1, 6, 5.4, 0, Rd);
  apeHead(4, -40 + bob, { H1: Wt, H2: '#d8cfc0', ear: Wt, face: '#e8c8a8', face2: '#c08a70', eye: '#ff5a2a' }, s, t, Math.max(a, .45));
  c.fillStyle = Wt; for (const x of [14.5, 19]) { c.beginPath(); c.moveTo(x - 1, -34.4 + bob); c.lineTo(x + 1, -34.4 + bob); c.lineTo(x, -30.8 + bob); c.fill(); }
  c.restore(); if (s.st) stunStars(6 + a * 8, -66, t);
};
Object.assign(ART_FRAME, { luanniao: [-14, -26, .86], zhuyan: [0, -18, .96], zhurong: [0, -14, .86], kaiming: [-2, -20, .86] });
