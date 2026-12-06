/* ================= 立绘（六）：最后十五只。又添几副骨架：小兽、人形、带翼的蛇、带豪的猪 ================= */

/* ----- 小兽骨架：鼠、兔一类。P.c 毛三色，P.belly 腹色，P.ear 'long' 兔耳 / 不写是圆耳，P.head 'mouse' 尖吻，
   P.tail 'fan' 一把大尾（耳鼠以其尾飞）/ 不写是细尾，P.wing 背上的膜翼（飞鼠以其背飞），P.fly 悬着，P.k 个头 ----- */
function smallRig(P) {
  return (s, t) => {
    const a = s.atk || 0, br = Math.sin(t * 3) * .8, [c1, c2, c3] = P.c, L = FX(s, c1, '#ffc8a8'), M = FX(s, c2, '#e8785a'), D = FX(s, c3, '#a03a28'), Cr = P.belly || '#fbf3e0', k = P.k || 1, hov = P.fly ? -16 + Math.sin(t * 2.6) * 3 : 0;
    shadow(0, 30, (P.fly ? 20 : 26) * k, 4.6, P.fly ? .15 : .22);
    c.save(); c.translate(a * 8, hov - a * 3); if (k !== 1) { c.translate(0, 30); c.scale(k, k); c.translate(0, -30); } if (P.fly) c.rotate(-.1 - a * .1);
    if (P.tail === 'fan') for (const i of [0, 6, 1, 5, 2, 4, 3]) { const an = -2.62 + i * .2 + Math.sin(t * 2 + i) * .05, Ln = 44 - Math.abs(i - 3) * 3.4, ex = -15 + Math.cos(an) * Ln, ey = 12 + Math.sin(an) * Ln, p = qPts(-15, 12, -15 + Math.cos(an) * Ln * .5 - 5, 12 + Math.sin(an) * Ln * .5, ex, ey, 10); brushP(p, v => W_PLUME(10.5)(v) + 1.6, 'rgba(40,24,14,.45)'); brushP(p, W_PLUME(10.5), lgrad(-15, 12, ex, ey, [[0, D], [.5, M], [1, P.tip || Cr]])); }
    else brushP(cPts(-17, 16, -30, 18, -36, 6 + br, -30, -4, 10), W_TAPER(3.4, 1.2), D);
    if (P.wing) for (const [rot, sc] of [[-.45 - Math.sin(t * 5) * .16 - a * .3, .82], [.05 + Math.sin(t * 5) * .14 - a * .2, 1]]) { c.save(); c.translate(-3, 2); c.rotate(rot); c.scale(sc, sc); c.fillStyle = lgrad(-34, -34, 0, 0, P.wing); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-8, -28, -36, -36); c.quadraticCurveTo(-27, -23, -31, -15); c.quadraticCurveTo(-21, -12, -23, -4); c.quadraticCurveTo(-10, -4, 0, 0); c.fill(); c.strokeStyle = 'rgba(60,40,30,.55)'; c.lineWidth = 1.1; for (const [ex, ey] of [[-36, -36], [-31, -15], [-23, -4]]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(ex, ey); c.stroke(); } c.restore(); }
    if (!P.fly) { leg(-10, 16, -14, 23, -8, 29, 6, D); leg(8, 17, 10 + a * 3, 24, 13 + a * 5, 29 - a * 3, 4.6, D); }
    blob([-20, 12, -20, 0, -10, -8 + br, 2, -8 + br, 12, -6, 18, 2, 17, 12, 12, 20, 2, 22, -8, 22, -16, 20, -20, 12], lgrad(0, -8, 0, 22, [[0, L], [.5, M], [1, D]]));
    c.fillStyle = Cr; c.globalAlpha = .85; c.beginPath(); c.ellipse(4, 15, 9, 5.4, -.2, 0, TAU); c.fill(); c.globalAlpha = 1;
    yunqi(-9, 8, 4.2, 2.4, 1, P.mk || JR, 1.2, 1.1);
    if (!P.fly) { leg(-14, 17, -8, 24, -13, 29.4, 7.4, M); claws(-12, 29, .7, Cr); } else brushP(qPts(-12, 18, -16, 24, -22, 25, 5), W_TAPER(4.4, 2), M);
    const fx2 = 16 + a * 10, fy2 = (P.fly ? 22 : 28.6) - a * 10; brushP(qPts(10, 12, 15 + a * 4, 18 - a * 3, fx2, fy2, 6), W_TAPER(4.4, 2.6), M); claws(fx2 + .6, fy2 - .4, .7, Cr);
    const hx = 20 + a * 3, hy = -4 + br, sn = P.head === 'mouse' ? 5 : 0;
    if (P.ear === 'long') for (const [o, ro, col] of [[-5, -.55, M], [0, -.22, L]]) { c.save(); c.translate(hx + o, hy - 6); c.rotate(ro + Math.sin(t * 2 + o) * .05); c.fillStyle = col; c.beginPath(); c.ellipse(0, -11, 3.6, 12, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(232,150,140,.7)'; c.beginPath(); c.ellipse(.4, -10, 1.7, 8.6, 0, 0, TAU); c.fill(); c.restore(); }
    else for (const [o, col] of [[-5, M], [1, L]]) { c.fillStyle = col; c.beginPath(); c.arc(hx + o, hy - 8, 4.8, 0, TAU); c.fill(); c.fillStyle = 'rgba(232,150,140,.7)'; c.beginPath(); c.arc(hx + o + .4, hy - 7.6, 2.7, 0, TAU); c.fill(); }
    c.fillStyle = lgrad(hx, hy - 9, hx, hy + 8, [[0, L], [1, M]]); c.beginPath(); c.moveTo(hx - 8, hy + 1); c.bezierCurveTo(hx - 8, hy - 9, hx + 3, hy - 10, hx + 7, hy - 5); c.bezierCurveTo(hx + 10, hy - 3, hx + 11 + sn, hy - 1, hx + 12 + sn, hy + 2); c.bezierCurveTo(hx + 10 + sn, hy + 6, hx + 5, hy + 8, hx, hy + 7.6); c.bezierCurveTo(hx - 5, hy + 7.6, hx - 8, hy + 5, hx - 8, hy + 1); c.fill();
    c.fillStyle = Cr; c.beginPath(); c.ellipse(hx + 6 + sn * .6, hy + 3.4, 4.6 + sn * .3, 3.2, 0, 0, TAU); c.fill();
    c.fillStyle = '#d8707a'; c.beginPath(); c.arc(hx + 11.4 + sn, hy + 1.6, 1.3, 0, TAU); c.fill();
    eyeRound(hx + 3.4, hy - 2, 2.5, s.st ? '#d8d0c0' : (P.eye || '#2a1810'), '#140e0c');
    c.strokeStyle = 'rgba(60,40,30,.5)'; c.lineWidth = .7; for (const dy of [-1, 1.4]) { c.beginPath(); c.moveTo(hx + 9 + sn, hy + 3); c.lineTo(hx + 17 + sn, hy + 3 + dy * 2.4); c.stroke(); }
    c.fillStyle = '#7a2a1c'; c.beginPath(); c.moveTo(hx + 5, hy + 5.4); c.quadraticCurveTo(hx + 8, hy + 6 + a * 3, hx + 11, hy + 4.6); c.quadraticCurveTo(hx + 8, hy + 5.2, hx + 5, hy + 5.4); c.fill();
    if (a > .2) { c.fillStyle = '#fffaf0'; c.fillRect(hx + 8.6, hy + 4.8, 1.6, 2.4); }
    if (P.extra) P.extra(s, t, a, hx, hy);
    c.restore(); if (s.st) stunStars(20 + a * 6, hy - 26 + hov, t);
  };
}
// 耳鼠：如鼠而菟首麋身，以其尾飞，可以御百毒
ART.ershu = smallRig({ c: ['#c4d0d8', '#7c8e9c', '#3a4854'], tip: '#ffffff', ear: 'long', tail: 'fan', fly: 1, eye: '#1c3040', mk: 'rgba(232,244,246,.9)', k: .96,
  extra(s, t) { c.fillStyle = 'rgba(122,184,144,.8)'; for (let i = 0; i < 4; i++) { const ph = (t * .4 + i * .25) % 1, x = -22 + i * 14, y = 26 - ph * 30; c.globalAlpha = (1 - ph) * .8; c.beginPath(); c.arc(x + Math.sin(t * 2 + i) * 3, y, 1.8, 0, TAU); c.fill(); } c.globalAlpha = 1; } });

/* ----- 人形骨架：站着的神。P.c 衣三色，P.waist 腰多细，P.sashC 飘带，P.trim 镶边，P.spots 衣上的纹，P.float 浮着，
   P.back(s,t,a) 画在身后的，P.head(s,t,a,hx,hy) 头自己画，P.extra(s,t,a,hx,hy,ax,ay) 另加的（ax、ay 是前手） ----- */
function robeRig(P) {
  return (s, t) => {
    const a = s.atk || 0, sw = Math.sin(t * 2) * 1.2, [r1, r2, r3] = P.c, L = FX(s, r1, '#ffc8a8'), M = FX(s, r2, '#e8785a'), D = FX(s, r3, '#a03a28'), SK = P.skin || '#f4e2c4', k = P.k || 1, wst = P.waist || 7;
    shadow(0, 30, 26 * k, 5);
    c.save(); c.translate(a * 7, -a * 3 + (P.float ? -5 + Math.sin(t * 2.2) * 1.6 : 0)); if (k !== 1) { c.translate(0, 30); c.scale(k, k); c.translate(0, -30); }
    if (P.back) P.back(s, t, a);
    for (const sd of [-1, 1]) brushP(cPts(sd * 8, -22, sd * 27, -31 + sw, sd * 31 - 6, -4, sd * 24 + Math.sin(t * 2 + sd) * 4, 17, 14), W_LEAF(5), P.sashC || 'rgba(232,85,47,.75)');
    blob([-wst, -6, -11, 6, -16, 20, -15, 29, -6, 31, 6, 31, 15, 29, 17, 20, 12, 6, wst, -6, 0, -8, -wst, -6], lgrad(0, -8, 0, 31, [[0, M], [.6, D], [1, P.hem || D]]));
    for (const x of [-8, -2, 5, 11]) brushP(qPts(x * .5, -4, x * .9, 12, x * 1.1, 29, 8), W_LEAF(1.3), 'rgba(0,0,0,.2)');
    brushP(qPts(-15, 27, 0, 30.4, 16, 27, 8), W_LEAF(2.2), P.trim || '#ecbc4c');
    blob([-wst, -6, -12, -16, -11, -27 + sw * .3, 0, -30 + sw * .3, 11, -27, 13, -16, wst, -6, 0, -4, -wst, -6], lgrad(0, -30, 0, -4, [[0, L], [1, M]]));
    brushP(qPts(-6, -29, 0, -20, 7, -29, 6), W_LEAF(2.4), P.trim || '#ecbc4c'); c.fillStyle = P.belt || '#c8281a'; c.fillRect(-wst - 1, -8, wst * 2 + 2, 3.4);
    yunqi(0, -17, 4.4, 2.4, 1, P.mk || JR, 1.3, 1.2);
    if (P.spots) { c.strokeStyle = P.spotC || 'rgba(60,34,14,.75)'; c.lineWidth = 1.3; c.lineCap = 'round'; for (const [x, y, r0] of P.spots) { c.beginPath(); c.arc(x, y, 2, r0, r0 + 4.5); c.stroke(); } }
    brushP(qPts(-10, -25, -17, -14, -14 + a * 3, -4, 6), W_TAPER(6.4, 5), M); ovl(-14 + a * 3, -3, 2.6, 2.6, 0, SK);
    const ax = 20 + a * 10, ay = -16 - a * 16; brushP(qPts(10, -25, 18 + a * 4, -24 - a * 6, ax, ay, 6), W_TAPER(6.4, 5), L); ovl(ax + .6, ay, 2.8, 2.8, 0, SK);
    brushP(qPts(ax - 3, ay + 1, ax - 6, ay + 10, ax - 2 + Math.sin(t * 2) * 2, ay + 20, 6), W_LEAF(6), M);
    const hx = 2 + a * 2, hy = -40 + sw * .4;
    if (P.head) P.head(s, t, a, hx, hy);
    if (P.extra) P.extra(s, t, a, hx, hy, ax, ay);
    c.restore(); if (s.st) stunStars(hx + a * 7, hy - 26, t);
  };
}
// 武罗：人面而豹文，小要而白齿，穿耳以鐻，其鸣如鸣玉。司帝之密都
ART.wuluo = robeRig({ c: ['#f8dc8c', '#d8a23c', '#8a5a18'], hem: '#5a3a10', waist: 4.6, sashC: 'rgba(47,154,146,.8)', trim: '#fff6dc', belt: '#2f9a92', float: 1,
  spots: [[-9, -20, 0], [8, -22, 2], [-5, 8, 4], [6, 14, 1], [-10, 20, 3], [10, 24, 5], [0, 22, 2]],
  back(s, t) { const tp = cPts(-6, 4, -30, 2, -38, -20 + Math.sin(t * 2) * 3, -26, -30, 16); brushP(tp, u => 8 - u * 3, 'rgba(60,34,14,.5)'); brushP(tp, u => 6 - u * 2.4, lgrad(-6, 4, -26, -30, [[0, '#d8a23c'], [1, '#fff6dc']])); for (let j = 3; j < 15; j += 3) { c.strokeStyle = 'rgba(60,34,14,.8)'; c.lineWidth = 1.2; c.beginPath(); c.arc(tp[j][0], tp[j][1], 1.8, j, j + 4.4); c.stroke(); } },
  head(s, t, a, hx, hy) {
    for (let i = 0; i < 9; i++) tuft(hx - 5 + (i % 3), hy - 6 + i * 2.2, Math.PI + .6 - i * .13 + Math.sin(t * 2 + i) * .06, 23 - i, 4.2, i % 2 ? '#1a1210' : '#3a2a22', .14);
    c.fillStyle = '#1a1210'; c.beginPath(); c.ellipse(hx, hy - 12, 6.4, 5.2, 0, 0, TAU); c.fill(); c.fillStyle = '#ecbc4c'; c.fillRect(hx - 6.4, hy - 9.6, 12.8, 1.8); c.fillStyle = '#2f9a92'; c.beginPath(); c.arc(hx, hy - 15, 2, 0, TAU); c.fill();
    c.fillStyle = lgrad(hx - 7, hy - 9, hx + 10, hy + 11, [[0, '#fbeed6'], [1, '#e2c49c']]); c.beginPath(); c.moveTo(hx - 7, hy - 4); c.bezierCurveTo(hx - 6, hy - 12, hx + 8, hy - 12, hx + 10, hy - 3); c.bezierCurveTo(hx + 11.6, hy + 3, hx + 9, hy + 8.6, hx + 4.6, hy + 11); c.bezierCurveTo(hx - 1, hy + 12.6, hx - 7, hy + 7, hx - 7, hy - 4); c.fill();
    brushP(qPts(hx - 7, hy - 7, hx + 1, hy - 12.6, hx + 9.6, hy - 6.6, 8), W_LEAF(3.4), '#1a1210');
    for (const ex of [hx + 1, hx + 7]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, hy - 1.4, 2.5, s.st ? .4 : 1.2 + a * .5, 0, 0, TAU); c.fill(); if (!s.st) { c.fillStyle = '#b8761a'; c.beginPath(); c.ellipse(ex + .4, hy - 1.4, 1.1, 1.2 + a * .4, 0, 0, TAU); c.fill(); } }
    brushP(qPts(hx - 1.6, hy - 3.8, hx + 1, hy - 5, hx + 3.4, hy - 3.6, 5), W_LEAF(1.1), '#1a1210'); brushP(qPts(hx + 4.8, hy - 3.8, hx + 7.2, hy - 5, hx + 9.8, hy - 3.2, 5), W_LEAF(1.1), '#1a1210');
    c.strokeStyle = 'rgba(120,70,20,.85)'; c.lineWidth = 1.1; for (const [x, y] of [[hx - 3.6, hy + 2.2], [hx - 1.6, hy + 5.6], [hx - 4.8, hy + 6]]) { c.beginPath(); c.arc(x, y, 1.3, 0, 4.4); c.stroke(); }
    c.fillStyle = '#a82a1c'; c.beginPath(); c.moveTo(hx + 1.6, hy + 5.6); c.quadraticCurveTo(hx + 5, hy + 8.6 + a * 1.6, hx + 8.4, hy + 5.4); c.quadraticCurveTo(hx + 5, hy + 6.2, hx + 1.6, hy + 5.6); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(hx + 3, hy + 5.8, 4, 1.1);
    c.strokeStyle = '#ecbc4c'; c.lineWidth = 1.5; c.beginPath(); c.arc(hx - 6.6, hy + 6.4 + Math.sin(t * 3) * .6, 3.2, 0, TAU); c.stroke();
  },
  extra(s, t, a, hx, hy, ax, ay) { c.strokeStyle = 'rgba(244,236,200,.8)'; c.lineWidth = 1.2; for (let i = 0; i < 2; i++) { const r = 5 + ((t * 8 + i * 6) % 12) + a * 6; c.globalAlpha = Math.max(0, 1 - r / (18 + a * 6)); c.beginPath(); c.arc(ax + 2, ay - 2, r, -1.2, 1.2); c.stroke(); } c.globalAlpha = 1; } });

/* ----- 虎蛟：鱼身而蛇尾，其音如鸳鸯。前半截是鱼，立在水里；后半截是蛇，在身后盘着 ----- */
ART.hujiao = (s, t) => {
  const a = s.atk || 0, br = Math.sin(t * 2.2) * 1.4, Q1 = FX(s, '#f8cc7a', '#f0b0a0'), Q2 = FX(s, '#d8862a', '#c06a58'), Q3 = FX(s, '#6a3a10', '#7a2a20'), Wt = '#fbf3e0', Sp = '#2a1810';
  shadow(-6, 30, 40, 5.4);
  c.save(); c.translate(a * 9, -a * 2);
  const tp = [].concat(cPts(-8, 14, -30, 30, -52, 26, -50, 10, 12), cPts(-50, 10, -48, -4, -32, -6, -30, 6, 10).slice(1), cPts(-30, 6, -29, 14, -38, 16, -40 + Math.sin(t * 2) * 2, 10, 6).slice(1)), wf = u => 12 - u * 9.6;
  brushP(tp, u => wf(u) + 2.4, Q3); brushP(tp, wf, lgrad(-8, 14, -50, 0, [[0, Q2], [.6, Q1], [1, '#e8d8b0']]));
  for (let i = 2; i < tp.length - 3; i += 2) band(tp, i, wf(i / tp.length) / 2 - .5, 1.8, Sp);
  blob([-14, 16, -14, 2, -4, -14 + br, 10, -18 + br, 22, -14 + br, 28, -4, 26, 8, 18, 18, 6, 22, -6, 22, -14, 16], lgrad(0, -18, 6, 22, [[0, Q1], [.5, Q2], [1, Q3]]));
  c.fillStyle = Wt; c.globalAlpha = .8; c.beginPath(); c.ellipse(10, 15, 11, 5, -.25, 0, TAU); c.fill(); c.globalAlpha = 1;
  for (const [x, l, q] of [[-8, 20, -.3], [-1, 26, -.15], [6, 27, 0], [13, 24, .12]]) brushP(qPts(x, -13 + br + Math.abs(x - 6) * .4, x + q * 8 - 2, -13 + l * .5, x + q * 9, -14 + l, 8), W_LEAF(3), Sp);
  for (let i = 0; i < 6; i++) tuft(-6 + i * 5, -15 + br + Math.abs(i - 2.5) * 1.2, -1.9 + i * .12, 10 - Math.abs(i - 2.5), 3.6, i % 2 ? '#d8402a' : Q3, .2);
  brushP(qPts(4, 18, 0, 27, 10, 25, 6), W_LEAF(4.4), '#d8402a'); brushP(qPts(14, 16, 14, 26, 22, 22, 6), W_LEAF(3.6), '#d8402a');
  yunqi(2, 4, 5, 2.4, 1, JR, 1.4, 1.2);
  const hx = 28 + a * 3, hy = -6 + br * .6;
  c.fillStyle = lgrad(hx - 8, hy - 10, hx + 10, hy + 10, [[0, Q1], [1, Q2]]); c.beginPath(); c.moveTo(hx - 9, hy - 9); c.bezierCurveTo(hx + 2, hy - 13, hx + 13, hy - 7, hx + 15, hy + 1); c.bezierCurveTo(hx + 13, hy + 8, hx + 3, hy + 12, hx - 8, hy + 11); c.bezierCurveTo(hx - 4, hy + 4, hx - 4, hy - 3, hx - 9, hy - 9); c.fill();
  brushP(qPts(hx - 8, hy - 8, hx - 3.4, hy + 1, hx - 7, hy + 10.6, 8), W_LEAF(1.8), Q3);
  for (const dx of [-3, 1, 5]) brushP(qPts(hx + dx, hy - 10, hx + dx + 1.4, hy - 7, hx + dx + 1.2, hy - 4.4, 4), W_LEAF(1.6), Sp);
  c.fillStyle = '#5a1810'; c.beginPath(); c.moveTo(hx + 14.6, hy); c.lineTo(hx + 5, hy + 2.4); c.lineTo(hx + 13.4, hy + 5 + a * 5); c.fill();
  c.fillStyle = Wt; for (const x of [hx + 8.6, hx + 11.6]) { c.beginPath(); c.moveTo(x - 1, hy + 1.8); c.lineTo(x + 1, hy + 1.4); c.lineTo(x + .2, hy + 4.6); c.fill(); }
  eyeAlmond(hx + 5, hy - 3.6, 3.2, 1.8, -.15, s.st ? '#d8d0c0' : '#f8d040', '#140e0c', true);
  for (const dy of [-1, 2.6]) brushP(qPts(hx + 12, hy + 3 + dy, hx + 19, hy + 6 + dy, hx + 22 + Math.sin(t * 3 + dy) * 2, hy + 12 + dy, 6), W_TAPER(1.2, .3), '#d8402a');
  c.strokeStyle = 'rgba(90,160,196,.55)'; c.lineWidth = 1.2; for (let i = 0; i < 2; i++) { const r = 16 + i * 12 + (t * 5 % 12); c.globalAlpha = Math.max(0, 1 - (r - 16) / 26); c.beginPath(); c.ellipse(4, 30, r, r * .16, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1;
  c.restore(); if (s.st) stunStars(30 + a * 8, -34, t);
};

// 开明兽：身大类虎而九首，皆人面，东向立昆仑上
ART.kaiming = catRig({ c: ['#fbe2a0', '#e0a23c', '#8a5a18'], belly: '#fff6dc', stripe: '#2a1810', tails: 1, tailL: 66, tailC: [[0, '#8a5a18'], [.5, '#e0a23c'], [1, '#fff6dc']], face: 1, ruff: ['#fff6dc', '#e0a23c'], eye: '#8a5a18', k: 1.16, mk: JR,
  extra(s, t, a, hx, hy) { glow(hx + 2, hy - 12, 30, 'rgba(250,214,120,.28)');
    for (const i of [0, 7, 1, 6, 2, 5, 3, 4]) { const an = -2.95 + i * .4, R = i % 2 ? 24 : 18, x = hx + 2 + Math.cos(an) * R, y = hy - 4 + Math.sin(an) * R * .92 + Math.sin(t * 2 + i) * .7;
      brushP(qPts(hx + 1, hy - 5, (hx + x) / 2, (hy + y) / 2 - 2, x, y + 3, 5), W_TAPER(5, 3.4), '#e0a23c');
      c.fillStyle = '#8a5a18'; c.beginPath(); c.ellipse(x, y, 5.8, 6.2, 0, 0, TAU); c.fill(); c.fillStyle = '#f8ecd4'; c.beginPath(); c.ellipse(x + .5, y + .5, 4.4, 4.8, 0, 0, TAU); c.fill();
      brushP(qPts(x - 4, y - 2.6, x + .5, y - 6.4, x + 5, y - 2.6, 5), W_LEAF(2.2), '#2a1810');
      c.fillStyle = s.st ? '#888' : '#8a5a18'; for (const ex of [x - .8, x + 2.4]) { c.beginPath(); c.ellipse(ex, y - .2, .9, .8 + a * .4, 0, 0, TAU); c.fill(); }
      brushP(qPts(x - .4, y + 2.4, x + 1, y + 3 + a * 1.4, x + 2.6, y + 2.2, 4), W_LEAF(.8 + a * 1.4), '#8a2a1c'); } } });
// 类：如狸而有髦，自为牝牡
ART.lei = catRig({ c: ['#ead4ac', '#b89060', '#5e4228'], belly: '#fbf3e0', stripe: 'rgba(70,44,20,.6)', tails: 1, tailL: 50, tailC: [[0, '#5e4228'], [.5, '#b89060'], [1, '#fbf3e0']], ruff: ['#fbf3e0', '#d8b888'], eye: '#7ab890', k: .86, mk: JR,
  extra(s, t, a, hx, hy) { for (let i = 0; i < 12; i++) { const u = i / 11; tuft(hx - 6 - u * 26, hy + 2 + u * 3 - Math.sin(u * 3) * 2, Math.PI * .5 + 1.2 - u * .5 + Math.sin(t * 2 + i) * .08, 15 - u * 5, 4, i % 2 ? '#fbf3e0' : '#d8b888', .2); } } });
Object.assign(ART_SCALE, { ershu: .9, wuluo: .88, hujiao: .9, kaiming: .86, lei: .88 });
Object.assign(ART_FRAME, { ershu: [-6, -18, 1.14], wuluo: [0, -22, 1.04], hujiao: [-10, -8, 1.0], kaiming: [-2, -20, .92], lei: [-6, -12, 1.14] });

/* ================= 第六批：乘黄、吉量、计蒙、豪彘、孟槐 ================= */
// 乘黄：其状如狐，其背上有角，乘之寿二千岁
ART.chenghuang = catRig({ c: ['#fffaf0', '#f8dc98', '#c8962a'], belly: '#ffffff', tails: 3, tailC: [[0, '#c8962a'], [.45, '#f8dc98'], [1, '#ffffff']], ruff: ['#ffffff', '#f8dc98'], eye: '#2a6a8a', k: 1.02, mk: JR,
  extra(s, t, a, hx, hy) { glow(-4, -30, 26, 'rgba(250,224,140,.3)'); for (const [x, L2, w] of [[-16, 15, 3.6], [-5, 21, 4.4], [6, 16, 3.8]]) brushP(qPts(x, -21, x - 3, -21 - L2 * .6, x + 5, -22 - L2, 8), W_TAPER(w, .5), lgrad(x, -21, x + 5, -22 - L2, [[0, '#8a7a62'], [.5, '#efe2c4'], [1, '#ecbc4c']])); } });
// 吉量：文马，缟身朱鬣，目若黄金，乘之寿千岁
ART.jiliang = hoofRig({ c: ['#ffffff', '#f2eee6', '#b4aca0'], head: ['#ffffff', '#f0ece4'], dapple: 'rgba(214,180,110,.5)', mane: ['#d8402a', '#f08a3a'], maneL: 1.25, tail: 'plume', tailC: [[0, '#a82a1c'], [.5, '#d8402a'], [1, '#f8b070']], eye: '#ecbc4c', hoof: '#c9a24b', k: 1.02, mk: 'rgba(201,162,75,.95)' });
// 计蒙：人身而龙首，恒游于漳渊，出入必有飘风暴雨
ART.jimeng = robeRig({ c: ['#7cc4c0', '#2c7a84', '#123c4c'], hem: '#0c2a36', sashC: 'rgba(232,244,240,.8)', trim: '#ecbc4c', belt: '#ecbc4c', skin: '#9ad8cc', mk: 'rgba(232,244,240,.9)', k: 1.04,
  head(s, t, a, hx, hy) {
    for (let i = 0; i < 7; i++) tuft(hx - 6, hy - 7 + i * 2.6, Math.PI + .5 - i * .15 + Math.sin(t * 2 + i) * .06, 15 - i, 4, i % 2 ? '#2f9a92' : '#e8f4f0', .14);
    for (const [o, w] of [[-4, 2.6], [2, 3.2]]) { const bx = hx + o, by = hy - 8; brushP(qPts(bx, by, bx - 5, by - 12, bx + 3, by - 20, 8), W_TAPER(w, .6), lgrad(bx, by, bx, by - 20, [[0, '#8a7a62'], [1, '#fffaf0']])); brushP(qPts(bx - 2.4, by - 9, bx - 8, by - 12, bx - 9, by - 17, 5), W_TAPER(w * .6, .4), '#efe2c4'); }
    c.fillStyle = lgrad(hx - 6, hy - 10, hx + 16, hy + 8, [[0, '#9ad8cc'], [.6, '#2f9a92'], [1, '#12504c']]); c.beginPath(); c.moveTo(hx - 8, hy + 2); c.bezierCurveTo(hx - 9, hy - 9, hx + 2, hy - 12, hx + 8, hy - 7); c.bezierCurveTo(hx + 14, hy - 6, hx + 20, hy - 3, hx + 22, hy + 1); c.bezierCurveTo(hx + 21, hy + 6, hx + 12, hy + 8.6, hx + 3, hy + 9); c.bezierCurveTo(hx - 5, hy + 9, hx - 8, hy + 7, hx - 8, hy + 2); c.fill();
    c.fillStyle = '#e8f4f0'; c.beginPath(); c.moveTo(hx + 8, hy + 1.6); c.bezierCurveTo(hx + 13, hy - 1, hx + 20, hy - 1, hx + 22, hy + 1.6); c.bezierCurveTo(hx + 19, hy + 5, hx + 12, hy + 7, hx + 7, hy + 7); c.closePath(); c.fill();
    c.fillStyle = '#5a1810'; c.beginPath(); c.moveTo(hx + 21, hy + 3); c.lineTo(hx + 8, hy + 4.4); c.lineTo(hx + 19, hy + 6.4 + a * 4); c.fill();
    c.fillStyle = '#fffaf0'; for (const x of [hx + 12, hx + 15.6, hx + 18.6]) { c.beginPath(); c.moveTo(x - 1, hy + 3.9); c.lineTo(x + 1, hy + 3.7); c.lineTo(x + .2, hy + 6.2); c.fill(); }
    eyeAlmond(hx + 6.4, hy - 3, 3.4, 1.9, -.2, s.st ? '#d8d0c0' : '#f8d040', '#140e10', true);
    brushP(qPts(hx + 1, hy - 6.4, hx + 7, hy - 7.6, hx + 12, hy - 4.6, 6), W_TAPER(2.2, .8), '#12504c');
    for (const dy of [0, 2.4]) brushP(cPts(hx + 20, hy + 1 + dy, hx + 28, hy - 2 + dy, hx + 30, hy + 8 + dy, hx + 36 + Math.sin(t * 3 + dy) * 2, hy + 6 + dy, 8), W_TAPER(1.3, .3), '#e8f4f0');
    c.fillStyle = '#2a1a14'; c.beginPath(); c.ellipse(hx + 21, hy + .6, 1.2, .9, 0, 0, TAU); c.fill();
  },
  extra(s, t, a, hx, hy, ax, ay) { c.strokeStyle = 'rgba(160,214,236,.7)'; c.lineWidth = 1.2; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const ph = (t * .9 + i * .37) % 1, x = -30 + i * 10 + ph * 5, y = -58 + ph * 80; c.globalAlpha = (1 - ph) * .8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2.4, y + 8); c.stroke(); } c.globalAlpha = 1; yunqi(ax + 6, ay - 4, 5 + a * 3, t * 2, 1, 'rgba(232,244,240,.85)', 1.3, 1.4); } });

/* ----- 带豪的骨架：豪彘、孟槐。P.c 身三色，P.quill [豪的底色, 尖上的颜色]，P.qL 豪多长，P.mask 脸上一道（貆），P.tusk 牙，P.snout 吻长短 ----- */
function quillRig(P) {
  return (s, t) => {
    const a = s.atk || 0, br = Math.sin(t * 2) * .9, [c1, c2, c3] = P.c, L = FX(s, c1, '#f0a080'), M = FX(s, c2, '#c05a40'), D = FX(s, c3, '#7a2a20'), [q1, q2] = P.quill, k = P.k || 1, rise = a * .5 + (s.fx ? .3 : 0), QL = (P.qL || 30) * (1 + rise * .3), sn = P.snout || 0;
    const quill = (x, y, an, Ln, w) => { const ex = x + Math.cos(an) * Ln, ey = y + Math.sin(an) * Ln; brushP(qPts(x, y, (x + ex) / 2 - 1.5, (y + ey) / 2, ex, ey, 6), W_TAPER(w + 1.2, 1.2), 'rgba(30,20,14,.45)'); brushP(qPts(x, y, (x + ex) / 2 - 1.5, (y + ey) / 2, ex, ey, 6), W_TAPER(w, .5), lgrad(x, y, ex, ey, [[0, q1], [.7, q1], [.78, q2], [1, q2]])); };
    shadow(0, 30, 36 * k, 5.6);
    c.save(); c.translate(a * 9, 0); if (k !== 1) { c.translate(0, 30); c.scale(k, k); c.translate(0, -30); }
    for (let i = 0; i < 9; i++) { const u = i / 8; quill(18 - u * 44, -14 + br, -1.25 - u + Math.sin(t * 2 + i) * .04, QL * (.8 + Math.sin(u * Math.PI) * .3), 2.6); }
    hoofLeg(-16, 8, -20, 19, -17, 29, 7.4, D); hoofLeg(12, 9, 10 - a * 4, 20, 12 - a * 6, 29, 7, D);
    blob([-30, -2, -31, -16, -14, -22 + br, 0, -21 + br, 14, -22 + br, 25, -16, 26, -4, 26, 6, 18, 13, 8, 13, -4, 14, -14, 12, -22, 13, -28, 12, -30, 6, -30, -2], lgrad(0, -22, 0, 14, [[0, L], [.45, M], [1, D]]));
    brushP(qPts(-12, 11.6, 0, 14, 12, 11.6, 8), W_LEAF(1.4), 'rgba(255,246,220,.5)');
    yunqi(14, -4, 5, 2.4, 1, P.mk || JR, 1.4, 1.2); yunqi(-21, -2, 4.6, 2.4, 1, P.mk || JR, 1.3, 1.2);
    hoofLeg(-23, 8, -18, 19, -24 + a * 3, 29, 8.6, M, P.hoof || '#3a2a1a'); hoofLeg(18, 8, 22 + a * 5, 18, 19 + a * 9, 29 - a * 4, 8, M, P.hoof || '#3a2a1a');
    for (let j = 0; j < 2; j++) for (let i = 0; i < 10; i++) { const u = i / 9; quill(20 - u * 48 + j * 2, -17 + br + j * 5, -1.15 - u * 1.15 + j * .12 + Math.sin(t * 2.4 + i + j) * .05, QL * (.75 + Math.sin(u * Math.PI) * .35) * (j ? .78 : 1), 3.2 - j * .4); }
    const hx = 30 + a * 4, hy = -6 + br * .5 + a * 2;
    brushP(qPts(18, -12, 24, -13, hx - 2, hy - 1, 8), W_TAPER(22, 17), lgrad(18, -22, 32, 6, [[0, L], [1, D]]));
    for (const [o, col] of [[-6, D], [-1, M]]) { c.fillStyle = col; c.beginPath(); c.moveTo(hx + o - 3, hy - 8); c.quadraticCurveTo(hx + o - 5, hy - 19, hx + o + 2, hy - 18); c.quadraticCurveTo(hx + o + 4, hy - 12, hx + o + 3, hy - 8); c.fill(); }
    c.fillStyle = lgrad(hx, hy - 12, hx + 6, hy + 11, [[0, L], [.5, M], [1, D]]); c.beginPath(); c.moveTo(hx - 9, hy - 7); c.bezierCurveTo(hx - 4, hy - 13, hx + 6, hy - 12, hx + 10, hy - 7); c.bezierCurveTo(hx + 14, hy - 5, hx + 18 + sn, hy - 3, hx + 21 + sn, hy); c.bezierCurveTo(hx + 22 + sn, hy + 4, hx + 21 + sn, hy + 8, hx + 18 + sn, hy + 8); c.bezierCurveTo(hx + 12, hy + 10.5, hx + 4, hy + 12, hx - 2, hy + 9); c.bezierCurveTo(hx - 8, hy + 6, hx - 10, hy - 1, hx - 9, hy - 7); c.fill();
    if (P.mask) { brushP(qPts(hx - 6, hy - 8, hx + 6, hy - 5, hx + 18 + sn, hy + 2, 8), W_LEAF(5), P.mask); brushP(qPts(hx - 3, hy - 11, hx + 8, hy - 9.6, hx + 17 + sn, hy - 3, 8), W_LEAF(2), '#fbf7ee'); }
    ovl(hx + 20 + sn, hy + 3.6, 2.8, 4.2, .1, P.nose || '#e8a088'); ovl(hx + 20.6 + sn, hy + 2.2, .8, 1, 0, '#5a2a1c'); ovl(hx + 20.6 + sn, hy + 5.2, .8, 1, 0, '#5a2a1c');
    if (P.tusk) brushP(qPts(hx + 13, hy + 8.4, hx + 18, hy + 2.4, hx + 14, hy - 3.6, 8), W_TAPER(3.6, .5), lgrad(hx + 13, hy + 8.4, hx + 14, hy - 3.6, [[0, '#c9a878'], [1, '#ffffff']]));
    eyeAlmond(hx + 5, hy - 4, 3, 1.8, .1, s.st ? '#c8b8a8' : (P.eye || '#3a2410'), '#140a06'); brushP(qPts(hx - 1, hy - 7.4, hx + 5, hy - 8.4, hx + 10, hy - 5.8, 6), W_LEAF(1.6), D);
    c.fillStyle = '#7a2a1c'; c.beginPath(); c.moveTo(hx + 7, hy + 9.6); c.quadraticCurveTo(hx + 13, hy + 10 + a * 4.4, hx + 18 + sn, hy + 8.6); c.quadraticCurveTo(hx + 13, hy + 9.4, hx + 7, hy + 9.6); c.fill();
    if (P.extra) P.extra(s, t, a, hx, hy);
    c.restore(); if (s.st) stunStars(32 + a * 10, -38, t);
  };
}
// 豪彘：如豚而白毛，毛大如笄而黑端
ART.haozhi = quillRig({ c: ['#fbf7ee', '#d8cfc0', '#8e8474'], quill: ['#fbf7ee', '#1a1614'], qL: 32, tusk: 1, eye: '#3a2410' });
// 孟槐：如貆而赤豪，其音如榴榴，可以御凶
ART.menghuai = quillRig({ c: ['#8e7e6c', '#56483e', '#2a211c'], quill: ['#c8281a', '#f4a43c'], qL: 23, mask: '#1a1614', snout: -3, nose: '#2a211c', eye: '#f0c030', k: .92, mk: 'rgba(248,230,192,.9)' });
Object.assign(ART_SCALE, { chenghuang: .88, jiliang: .9, jimeng: .88, haozhi: .9, menghuai: .9 });
Object.assign(ART_FRAME, { chenghuang: [-8, -18, .98], jiliang: [-4, -22, 1.0], jimeng: [4, -24, 1.0], haozhi: [0, -16, 1.0], menghuai: [2, -10, 1.1] });

/* ================= 第七批：何罗鱼、肥遗、酸与、飞鼠、从从 ================= */
/* ----- 何罗鱼：一首而十身，其音如吠犬。一个大头，后面散开十条身子 ----- */
ART.heluo = (s, t) => {
  const a = s.atk || 0, bob = Math.sin(t * 2.4) * 2.2, Q1 = FX(s, '#f0c890', '#f0b0a0'), Q2 = FX(s, '#c8703a', '#c06a58'), Q3 = FX(s, '#6a2c14', '#7a2a20'), Wt = '#fbf3e0';
  shadow(-4, 30, 30, 4.6, .16); glow(0, -12, 46, 'rgba(240,170,110,.16)');
  c.save(); c.translate(a * 9, bob - 12 - a * 2);
  for (const q of [0, 9, 1, 8, 2, 7, 3, 6, 4, 5]) { const u = q / 9, an = Math.PI + (u - .5) * 1.5, Ln = 56 - Math.abs(u - .5) * 30 + a * 6, wv = Math.sin(t * 3 + q * .9) * 4, ex = 8 + Math.cos(an) * Ln, ey = Math.sin(an) * Ln + wv, p = cPts(10, (u - .5) * 10, 10 + Math.cos(an) * Ln * .4, (u - .5) * 14 + Math.sin(an) * Ln * .3 - wv * .5, 8 + Math.cos(an) * Ln * .75, Math.sin(an) * Ln * .8 + wv, ex, ey, 12);
    brushP(p, v => W_LEAF(8.4)(v) + 1.6, Q3); brushP(p, W_LEAF(8.4), lgrad(10, 0, ex, ey, [[0, Q1], [.5, Q2], [1, Q3]]));
    for (const sd of [-1, 1]) brushP(qPts(ex + 3, ey, ex - 4, ey + sd * 5, ex - 9, ey + sd * 7, 5), W_PLUME(5), q % 2 ? '#f08a3a' : '#d8402a');
    brushP(p.slice(2, 10).map(([x, y]) => [x, y - 1]), W_LEAF(1.2), 'rgba(255,240,210,.5)'); }
  const hx = 18;
  c.fillStyle = lgrad(hx - 10, -14, hx + 12, 12, [[0, Q1], [.6, Q2], [1, Q3]]); c.beginPath(); c.moveTo(hx - 12, -12); c.bezierCurveTo(hx, -17, hx + 14, -10, hx + 16, 0); c.bezierCurveTo(hx + 14, 9, hx + 2, 15, hx - 12, 13); c.bezierCurveTo(hx - 7, 4, hx - 7, -4, hx - 12, -12); c.fill();
  brushP(qPts(hx - 11, -11, hx - 5.6, 0, hx - 11, 12, 8), W_LEAF(2), Q3);
  yunqi(hx - 1, 4, 4, 2.4, 1, JR, 1.2, 1.1);
  c.fillStyle = '#5a1810'; c.beginPath(); c.moveTo(hx + 15.6, -1); c.lineTo(hx + 6, 1.4); c.lineTo(hx + 14.4, 4 + a * 5); c.fill(); c.fillStyle = Wt; for (const x of [hx + 9.6, hx + 12.6]) { c.beginPath(); c.moveTo(x - 1, .8); c.lineTo(x + 1, .4); c.lineTo(x + .2, 3.4); c.fill(); }
  eyeRound(hx + 5.6, -5, 3, s.st ? '#d8d0c0' : '#f8d040', '#140e0c');
  for (let i = 0; i < 4; i++) tuft(hx - 6 + i * 4, -14 + Math.abs(i - 1.5), -1.8 + i * .14, 8, 3, i % 2 ? Q2 : Q3, .15);
  brushP(qPts(hx, 10, hx + 2, 18, hx + 9, 15, 6), W_LEAF(3.6), Q2);
  c.restore(); if (s.st) stunStars(22 + a * 8, -40 + bob, t);
};

/* ----- 带翼的蛇：酸与、肥遗。P.c 身三色，P.wing 翼的色带，P.legs 几足，P.eyes 这一侧几只眼，P.crest 头上的鬣，P.band 身上的纹 ----- */
function serpRig(P) {
  return (s, t) => {
    const a = s.atk || 0, sw = Math.sin(t * 1.8) * 2.4, [c1, c2, c3] = P.c, L = FX(s, c1, '#ffc8a8'), M = FX(s, c2, '#e8785a'), D = FX(s, c3, '#a03a28'), ST = P.wing, fl = Math.sin(t * 4) * .2 + a * .4, k = P.k || 1;
    shadow(-4, 30, 36 * k, 5.4);
    c.save(); c.translate(a * 8, -a * 3); if (k !== 1) { c.translate(0, 30); c.scale(k, k); c.translate(0, -30); }
    const p = [].concat(cPts(-46, 14, -50, 30, -24, 34, -4, 27, 12), cPts(-4, 27, 14, 21, 14, 8, 2, 4, 9).slice(1), cPts(2, 4, -10, 0, -8, -16 + sw * .4, 8, -22 + sw * .6, 9).slice(1), cPts(8, -22 + sw * .6, 16, -25 + sw, 20 + a * 6, -26 + sw, 26 + a * 10, -24 + sw, 6).slice(1));
    const n = p.length, wf = u => u < .1 ? 2 + u * 90 : 11 + Math.sin(u * Math.PI) * 3.4 - (u > .85 ? (u - .85) * 22 : 0), [hx, hy] = p[n - 1], W1 = n - 13, W2 = n - 8;
    for (const i of [W1, W2]) { const [x, y] = p[i]; featherFan(x, y, -1.5 - fl, -.8, 5, 36 - (W2 - i), 8.5, ST); }
    for (const i of P.legs === 6 ? [3, 5, 7, 9, 11, 13] : P.legs === 3 ? [5, 9, 13] : []) { const [x, y] = p[i]; birdLeg(x, y + 2, x + 2, 25, x + 4, 29.6, P.legC || '#ecbc4c', 2.2); }
    brushP(p, u => wf(u) + 2.6, D); brushP(p, wf, lgrad(-40, 30, 10, -24, [[0, D], [.5, M], [1, L]]));
    for (let i = 3; i < n - 4; i += 2) band(p, i, wf(i / n) / 2 - .8, 1.5, P.band || 'rgba(255,246,220,.4)');
    brushP(p.slice(3, n - 3).map(([x, y]) => [x, y + 2.6]), () => 1.6, 'rgba(255,246,220,.35)');
    yunqi(p[9][0], p[9][1], 4.4, 2.4, 1, P.mk || JR, 1.2, 1.1);
    for (const i of [W1, W2]) { const [x, y] = p[i]; featherFan(x, y, -2.3 - fl * 1.2, -.9, 6, 44 - (W2 - i), 10, ST); c.fillStyle = M; c.beginPath(); c.ellipse(x - 1, y - 1, 5.4, 3.6, -.5, 0, TAU); c.fill(); }
    c.fillStyle = D; c.beginPath(); c.ellipse(hx + 1, hy, 10.4, 7.6, -.1, 0, TAU); c.fill(); c.fillStyle = lgrad(hx - 8, hy - 7, hx + 10, hy + 6, [[0, L], [1, M]]); c.beginPath(); c.ellipse(hx + 1.4, hy - .4, 9.2, 6.4, -.1, 0, TAU); c.fill();
    if (P.crest) for (let i = 0; i < 5; i++) tuft(hx - 5 + i * 2.4, hy - 5, -2.2 + i * .2 + Math.sin(t * 2 + i) * .06, 9 + (i % 2) * 3, 3, P.crest[i % 2], .12);
    c.fillStyle = '#5a0f0a'; c.beginPath(); c.moveTo(hx + 10.4, hy + 1); c.lineTo(hx + 2, hy + 2.4); c.lineTo(hx + 9.4, hy + 5 + a * 4.4); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(hx + 7, hy + 1.8); c.lineTo(hx + 8.8, hy + 1.6); c.lineTo(hx + 8, hy + 5.4); c.fill();
    brushP(qPts(hx + 10, hy + 3, hx + 16, hy + 4.4 + Math.sin(t * 9) * 2, hx + 21, hy + 2.4, 5), W_TAPER(1.2, .3), '#c8281a');
    const ne = P.eyes || 1; for (let i = 0; i < ne; i++) eyeRound(hx + 5.6 - i * 4.2, hy - 2.4 - (i % 2) * .8, ne > 1 ? 1.9 : 2.6, s.st ? '#d8d0c0' : (P.eye || '#f8d040'), '#140e0c');
    if (P.extra) P.extra(s, t, a, hx, hy);
    c.restore(); if (s.st) stunStars(hx + a * 8, hy - 18, t);
  };
}
// 酸与：如蛇而四翼、六目、三足，其鸣自詨，见则其邑有恐
ART.suanyu = serpRig({ c: ['#d0b4e8', '#7a4ea8', '#341a54'], wing: [[0, '#341a54'], [.5, '#7a4ea8'], [.85, '#e0c8f0'], [1, '#ffffff']], legs: 3, eyes: 3, eye: '#f8f040', crest: ['#341a54', '#d0b4e8'], legC: '#c8a8e0', mk: 'rgba(240,228,248,.9)' });
// 肥遗：蛇，六足四翼，见则天下大旱
ART.feiyi = serpRig({ c: ['#f8cc7a', '#d0701c', '#6a2a0c'], wing: [[0, '#6a2a0c'], [.5, '#d8862a'], [.85, '#f8dc8c'], [1, '#fff6dc']], legs: 6, eye: '#c8281a', band: 'rgba(106,42,12,.55)', crest: ['#c8281a', '#f08a3a'], legC: '#8a4a14', k: 1.04,
  extra(s, t, a, hx, hy) { glow(hx + 14, hy + 3, 9 + a * 10, 'rgba(255,150,60,.5)'); c.strokeStyle = 'rgba(255,200,120,.5)'; c.lineWidth = 1.1; for (let i = 0; i < 4; i++) { const ph = (t * .5 + i * .25) % 1, x = -36 + i * 20; c.globalAlpha = (1 - ph) * .7; c.beginPath(); c.moveTo(x, 26 - ph * 34); c.quadraticCurveTo(x + 4, 20 - ph * 34, x, 14 - ph * 34); c.stroke(); } c.globalAlpha = 1; } });
// 飞鼠：如兔而鼠首，以其背飞
ART.feishu = smallRig({ c: ['#f0e4d0', '#b89e7c', '#6a563c'], head: 'mouse', wing: [[0, '#6a563c'], [.6, '#c8a888'], [1, '#f4dcc4']], fly: 1, eye: '#2a1810', k: .96 });
// 从从：如犬，六足，其鸣自詨
ART.congcong = catRig({ c: ['#dccdb4', '#9a8468', '#4a3c2c'], belly: '#f4ead8', tails: 1, tailL: 44, tailC: [[0, '#4a3c2c'], [.6, '#9a8468'], [1, '#f4ead8']], ruff: ['#9a8468', '#dccdb4'], eye: '#3a2410', k: .9, mk: JR,
  extra(s, t, a) { for (const x of [-9, 4]) { leg(x, 4, x + 4 + a * 3, 16, x - 2 + a * 5, 28.5, 8.6, '#9a8468'); claws(x - 1 + a * 5, 28, .9, '#f4ead8'); } } });
Object.assign(ART_SCALE, { heluo: .9, suanyu: .9, feiyi: .9, feishu: .9, congcong: .88 });
Object.assign(ART_FRAME, { heluo: [-10, -24, 1.0], suanyu: [-6, -10, 1.02], feiyi: [-6, -10, 1.0], feishu: [-6, -20, 1.14], congcong: [-4, -12, 1.12] });
