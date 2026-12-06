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
