/* ================= 新画的六只：九尾狐、帝江、穷奇、陆吾、精卫、化蛇 ================= */

/* ----- 九尾狐：青丘白狐，端坐，九尾如扇 ----- */
ART.jiuwei = (s, t) => {
  const D = FX(s, '#a39b8e', '#a04030'), M = FX(s, '#e4ddd0', '#e09a80'), Lt = '#fcf9f2', a = s.atk || 0, br = Math.sin(t * 2) * 1;
  shadow(0, 30, 30, 5);
  // 九尾：从臀后扇开，尾尖淡青
  for (let i = 8; i >= 0; i--) {
    const an = -2.75 + i * .2 + Math.sin(t * 1.6 + i * .8) * .05, L = 46 + Math.sin(i * 2.3) * 6, bx = -14, by = 18, w = Math.sin(t * 2 + i) * 5;
    const ex = bx + Math.cos(an) * L, ey = by + Math.sin(an) * L, nx = -Math.sin(an), ny = Math.cos(an);
    const p = cPts(bx, by, bx + Math.cos(an) * L * .35 + nx * w, by + Math.sin(an) * L * .35 + ny * w, bx + Math.cos(an) * L * .7 - nx * w, by + Math.sin(an) * L * .7 - ny * w, ex, ey, 18);
    brushP(p, W_PLUME(15), lgrad(bx, by, ex, ey, [[0, M], [.6, Lt], [.92, '#cfeee6'], [1, '#9fdccc']]));
    brushP(p.slice(3), u => 1.4 * (1 - u), 'rgba(120,110,95,.35)');
  }
  // 后腿（坐着，折起来）
  c.fillStyle = lgrad(-14, 4, -14, 30, [[0, M], [1, D]]); c.beginPath(); c.ellipse(-10, 18, 14, 12, -.2, 0, TAU); c.fill();
  c.fillStyle = D; c.beginPath(); c.ellipse(-2, 29, 8, 2.6, 0, 0, TAU); c.fill();
  // 身子：竖着坐
  blob([-18, 16, -20, 0, -8, -14 + br, 6, -18 + br, 14, -14, 16, 0, 12, 18, 2, 26, -10, 26, -18, 16], lgrad(-4, -18, 0, 26, [[0, Lt], [.6, M], [1, D]]));
  // 胸前一撮
  for (let i = 0; i < 6; i++) tuft(10 - i, -6 + i * 4, 2.2 - i * .1, 8, 2.6, Lt, .2);
  brushP(qPts(-18, 14, -20, 2, -10, -12 + br, 10), W_LEAF(2.2, .6), 'rgba(120,110,95,.45)');
  // 前腿：笔直站
  const lk = a * 6;
  brushP(qPts(6, 6, 8 + lk, 18, 7 + lk, 29, 8), W_TAPER(6, 4), M); brushP(qPts(12, 6, 14 + lk, 18, 14 + lk * 1.4, 29, 8), W_TAPER(6, 4), Lt);
  for (const x of [7 + lk, 14 + lk * 1.4]) { c.fillStyle = D; c.beginPath(); c.ellipse(x + 1.5, 29.5, 4, 2, 0, 0, TAU); c.fill(); }
  // 头：尖吻长耳
  c.save(); c.translate(a * 5, -a * 3);
  const hx = 14, hy = -26 + br;
  c.fillStyle = lgrad(hx, hy - 12, hx, hy + 10, [[0, Lt], [1, M]]); c.beginPath(); c.moveTo(hx - 8, hy + 4); c.bezierCurveTo(hx - 9, hy - 8, hx + 2, hy - 13, hx + 9, hy - 8); c.bezierCurveTo(hx + 14, hy - 5, hx + 20, hy - 1, hx + 25, hy + 1); c.bezierCurveTo(hx + 19, hy + 5, hx + 10, hy + 9, hx + 2, hy + 9); c.bezierCurveTo(hx - 5, hy + 9, hx - 8, hy + 7, hx - 8, hy + 4); c.fill();
  brushP(qPts(hx - 6, hy - 6, hx + 8, hy - 11, hx + 24.5, hy + .5, 10), W_LEAF(1.6, .7), 'rgba(90,80,70,.6)');
  for (const [ex, dx] of [[hx - 4, -4], [hx + 3, 1]]) { c.fillStyle = Lt; c.beginPath(); c.moveTo(ex - 3, hy - 7); c.quadraticCurveTo(ex + dx - 2, hy - 18, ex + dx, hy - 25); c.quadraticCurveTo(ex + dx + 3, hy - 16, ex + 4, hy - 8); c.fill(); c.fillStyle = 'rgba(210,140,140,.55)'; c.beginPath(); c.moveTo(ex - 1, hy - 8); c.quadraticCurveTo(ex + dx, hy - 17, ex + dx + .3, hy - 21); c.quadraticCurveTo(ex + dx + 2, hy - 15, ex + 2.5, hy - 8.5); c.fill(); brushP(qPts(ex - 3, hy - 7, ex + dx - 2, hy - 17, ex + dx, hy - 25, 6), W_TAPER(1.2, .3), 'rgba(90,80,70,.55)'); }
  c.fillStyle = '#2a1a14'; c.beginPath(); c.arc(hx + 24.5, hy + 1, 1.4, 0, TAU); c.fill();
  eyeAlmond(hx + 8, hy - 3, 3.6, 1.7, -.35, s.st ? '#d8d0c0' : '#e8b83a', '#140e10', true);
  brushP(qPts(hx + 4, hy - 1, hx + 9, hy - 4.5, hx + 14, hy - 7, 8), W_TAPER(1.5, .2), RED);
  brushP(qPts(hx + 1, hy - 8, hx + 2.5, hy - 12, hx + 1.5, hy - 15, 6), W_LEAF(2.4), RED);
  c.restore();
  if (s.st) stunStars(18, -50, t);
};

/* ----- 帝江：状如黄囊，赤如丹火，六足四翼，浑敦无面目，是识歌舞 ----- */
ART.dijiang = (s, t) => {
  const fx = s.fx, dance = s.atk || 0, sway = Math.sin(t * 2.4) * .08 + dance * Math.sin(t * 16) * .12, hop = Math.abs(Math.sin(t * 2.4)) * 3;
  shadow(0, 30, 28, 5);
  c.save(); c.translate(0, -6 - hop); c.rotate(sway);
  // 四翼：花瓣一样的羽翼，前后各一对
  for (const back of [1, 0]) for (const sd of [-1, 1]) {
    c.save(); c.translate(sd * 14, -12 + back * 4); c.scale(sd, 1); c.rotate(-.5 - back * .45 + Math.sin(t * 5 + back + sd) * .25);
    for (let j = 0; j < 4; j++) { const an = -.4 + j * .28, L = 34 - j * 5 - back * 6; brushP(qPts(0, 0, Math.cos(an) * L * .5, Math.sin(an) * L * .5 - 6, Math.cos(an) * L, Math.sin(an) * L, 10), W_PLUME(10 - back * 2), lgrad(0, 0, Math.cos(an) * L, Math.sin(an) * L, [[0, back ? 'rgba(180,60,40,.75)' : 'rgba(210,80,50,.9)'], [1, back ? 'rgba(250,190,120,.35)' : 'rgba(255,220,150,.6)']])); }
    c.restore();
  }
  // 六足：细细的红腿，跳舞
  for (let i = 0; i < 6; i++) {
    const x = -15 + i * 6, ph = t * (dance ? 14 : 5) + i * 1.05, kx = Math.sin(ph) * 4, ky = Math.cos(ph) * 2.5;
    c.strokeStyle = fx ? '#7a1a12' : '#a8322a'; c.lineCap = 'round'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(x * .9, 14); c.lineTo(x + kx, 24 + ky); c.lineTo(x + kx * 1.3 + (x < 0 ? -2 : 2), 34 + hop); c.stroke();
    c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + kx * 1.3 + (x < 0 ? -2 : 2), 34 + hop); c.lineTo(x + kx * 1.3 + (x < 0 ? -5 : 5), 35 + hop); c.stroke();
  }
  // 黄囊：上黄下赤，像一盏灯
  c.fillStyle = rgrad(-6, -16, 4, 34, fx ? [[0, '#ffc0a8'], [.6, '#d84a30'], [1, '#6a1410']] : [[0, '#fff3b8'], [.35, '#f4c24a'], [.8, '#e0602e'], [1, '#9a2a18']]);
  c.beginPath(); c.moveTo(0, -30); c.bezierCurveTo(16, -30, 26, -16, 26, 0); c.bezierCurveTo(26, 14, 14, 22, 0, 22); c.bezierCurveTo(-14, 22, -26, 14, -26, 0); c.bezierCurveTo(-26, -16, -16, -30, 0, -30); c.fill();
  // 祥云纹
  c.strokeStyle = 'rgba(150,40,20,.5)'; c.lineWidth = 1.3;
  const cloud = (x, y, r) => { c.beginPath(); c.arc(x, y, r, Math.PI * .9, Math.PI * 2.2); c.arc(x + r * 1.3, y + r * .2, r * .7, Math.PI * 1.1, Math.PI * 2.3); c.stroke(); };
  cloud(-12, -2, 4); cloud(4, 8, 3.5); cloud(6, -14, 3); cloud(-6, 12, 3);
  c.fillStyle = 'rgba(255,255,235,.55)'; c.beginPath(); c.ellipse(-9, -16, 6, 3.5, -.6, 0, TAU); c.fill();
  // 囊口：扎起来，飘带
  c.fillStyle = '#b8401e'; c.beginPath(); c.ellipse(0, -30, 6, 2.6, 0, 0, TAU); c.fill();
  c.strokeStyle = '#c8402a'; c.lineWidth = 2; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -30); c.bezierCurveTo(sd * 8, -40, sd * 16 + Math.sin(t * 3) * 4, -34, sd * 22 + Math.sin(t * 3 + 1) * 5, -44); c.stroke(); }
  c.restore();
  if (s.st) stunStars(0, -52, t, 3, 16);
};

/* ----- 穷奇：其状如牛，猬毛，音如嗥狗，是食人 ----- */
ART.qiongqi = (s, t) => {
  const D = FX(s, '#1e1712', '#5a1a12'), M = FX(s, '#4a3628', '#9a3020'), Lt = '#7a5e48', a = s.atk || 0, br = Math.sin(t * 2.2) * 1;
  shadow(0, 30, 46, 6);
  // 尾巴：牛尾带一撮
  brushP(cPts(-40, -6, -50, 0, -54, 10, -52, 18 + Math.sin(t * 3) * 2, 12), W_TAPER(3, 1.5), D); for (let i = 0; i < 5; i++) tuft(-52, 18 + Math.sin(t * 3) * 2, 1.2 + i * .2, 7, 2.4, D, .1);
  // 远侧腿
  hoofLeg(18, 6, 20, 18, 19, 30, 9, D, '#120c08'); hoofLeg(-30, 6, -32, 18, -31, 30, 10, D, '#120c08');
  // 身子：牛，肩峰高，压低
  blob([-44, -2, -44, -18, -24, -24 + br, -2, -26 + br, 18, -30, 32, -20, 34, -4, 30, 10, 12, 14, -12, 14, -36, 12, -44, -2], lgrad(0, -30, 0, 14, [[0, D], [.55, M], [1, Lt]]));
  // 猬毛：从背到臀一片尖刺
  for (let i = 0; i < 26; i++) {
    const u = i / 25, x = -40 + u * 70, y = -18 - Math.sin(u * Math.PI * .95 + .1) * 9 + br * u, len = 10 + Math.sin(u * Math.PI) * 10 + (i * 5 % 4) * 2, an = -2.3 + u * 1.0 + Math.sin(t * 4 + i) * .04;
    brushP(qPts(x, y, x + Math.cos(an) * len * .5, y + Math.sin(an) * len * .5, x + Math.cos(an) * len, y + Math.sin(an) * len, 6), W_TAPER(3.2, .2), D);
    c.strokeStyle = 'rgba(235,220,195,.55)'; c.lineWidth = .8; c.beginPath(); c.moveTo(x + Math.cos(an) * len * .6, y + Math.sin(an) * len * .6); c.lineTo(x + Math.cos(an) * len, y + Math.sin(an) * len); c.stroke();
  }
  for (let i = 0; i < 14; i++) { const u = i / 13, x = -36 + u * 60, y = -10 - Math.sin(u * Math.PI) * 6; brushP(qPts(x, y, x - 3, y - 5, x - 5, y - 10, 4), W_TAPER(2, .2), 'rgba(28,20,14,.8)'); }
  // 近侧腿
  hoofLeg(24, 8, 28, 18, 27 + a * 6, 30, 10, M, '#120c08'); hoofLeg(-24, 8, -28, 18, -26 - a * 4, 30, 11, M, '#120c08');
  // 头：低着，往前顶
  const hx = 38 + a * 8, hy = -6 + a * 2;
  blob([hx - 10, hy - 14, hx, hy - 18, hx + 12, hy - 12, hx + 18, hy - 2, hx + 20, hy + 8, hx + 12, hy + 14, hx, hy + 12, hx - 8, hy + 6, hx - 12, hy - 4, hx - 10, hy - 14], lgrad(hx, hy - 18, hx, hy + 14, [[0, D], [1, M]]));
  // 角：往前弯
  for (const [ox, sc] of [[-2, .9], [4, 1]]) { c.fillStyle = lgrad(hx + ox, hy - 16, hx + ox + 16, hy - 30, [[0, '#8a7a60'], [1, '#efe6d3']]); c.beginPath(); c.moveTo(hx + ox - 3, hy - 14); c.quadraticCurveTo(hx + ox + 2, hy - 30 * sc, hx + ox + 16 * sc, hy - 30 * sc); c.quadraticCurveTo(hx + ox + 6, hy - 24 * sc, hx + ox + 4, hy - 12); c.fill(); }
  // 鼻、口：嗥
  c.fillStyle = '#3a2420'; c.beginPath(); c.ellipse(hx + 18, hy + 2, 2.4, 1.8, 0, 0, TAU); c.fill();
  const op = 2 + a * 5 + Math.sin(t * 2) * .8; c.fillStyle = '#6a1410'; c.beginPath(); c.moveTo(hx + 8, hy + 8); c.quadraticCurveTo(hx + 14, hy + 10 + op, hx + 20, hy + 7); c.lineTo(hx + 19, hy + 9 + op * .6); c.quadraticCurveTo(hx + 13, hy + 14 + op, hx + 8, hy + 10); c.fill();
  c.fillStyle = '#f4ecd9'; for (const x of [11, 16]) { c.beginPath(); c.moveTo(hx + x, hy + 8); c.lineTo(hx + x + 1, hy + 12 + op * .4); c.lineTo(hx + x + 2.2, hy + 8); c.fill(); }
  eyeAlmond(hx + 6, hy - 5, 3.2, 1.8, -.2, s.st ? '#d8d0c0' : '#d83a2a', '#140e0c', true); brushP(qPts(hx + 1, hy - 9, hx + 6, hy - 11, hx + 11, hy - 8, 6), W_LEAF(2.4), D);
  if (a > 0) { c.strokeStyle = `rgba(28,25,21,${.5 * a})`; c.lineWidth = 1.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(hx + 22, hy + 9, 6 + i * 6, -.7, .7); c.stroke(); } }
  if (s.st) stunStars(hx, hy - 34, t);
};

/* ----- 陆吾：虎身而九尾，人面而虎爪，司昆仑 ----- */
ART.luwu = (s, t) => {
  const D = FX(s, '#3a2614', '#5a1a12'), M = FX(s, '#b8823a', '#c05a40'), Lt = '#e6c27a', FACE = '#e2cdaa', a = s.atk || 0, br = Math.sin(t * 2) * 1;
  shadow(0, 30, 44, 6);
  // 九尾：虎尾，带黑环，往后上方扇开
  for (let i = 8; i >= 0; i--) {
    const an = -2.8 + i * .13 + Math.sin(t * 1.8 + i) * .05, L = 36 + (i % 3) * 5, w = 6 + Math.sin(t * 2.4 + i) * 3;
    const p = cPts(-36, -4, -36 + Math.cos(an) * L * .4, -4 + Math.sin(an) * L * .4 + w, -36 + Math.cos(an) * L * .8, -4 + Math.sin(an) * L * .8 - w, -36 + Math.cos(an) * L, -4 + Math.sin(an) * L, 14);
    brushP(p, W_TAPER(7, 3), lgrad(p[0][0], p[0][1], p[14][0], p[14][1], [[0, M], [1, Lt]]));
    for (let j = 3; j < 14; j += 3) { const [x, y] = p[j], [x2, y2] = p[j + 1], an = Math.atan2(y2 - y, x2 - x) + Math.PI / 2, w = 3.4 - j * .12; brushP([[x - Math.cos(an) * w, y - Math.sin(an) * w], [x, y], [x + Math.cos(an) * w, y + Math.sin(an) * w]], W_LEAF(1.8), 'rgba(20,12,6,.85)'); }
    brushP(p.slice(12), W_TAPER(3.4, 1), D);
  }
  // 远侧腿
  leg(16, 4, 20, 16, 20 + a * 6, 29, 9, D); leg(-26, 4, -32, 16, -30, 29, 10, D);
  // 虎身
  blob([-40, -2, -40, -14, -24, -18 + br, -4, -16 + br, 14, -20, 26, -12, 28, 2, 22, 10, 6, 10, -14, 11, -34, 10, -40, -2], lgrad(0, -20, 0, 11, [[0, M], [.6, Lt], [1, '#f2e2c0']]));
  for (const [x, y, L] of [[-34, -10, 12], [-26, -14, 14], [-17, -15, 15], [-8, -15, 15], [1, -17, 15], [10, -18, 14], [18, -15, 11]]) brushP(qPts(x, y, x + 4, y + L * .5, x + 1, y + L, 8), W_LEAF(3.4, .9), 'rgba(20,12,6,.85)');
  // 近侧腿：虎爪
  leg(20, 6, 26 + a * 4, 16, 28 + a * 8, 29, 10, M); leg(-30, 4, -36, 16, -36, 29, 11, M);
  claws(28 + a * 8, 29, 1); claws(-36, 29, 1);
  // 人面：虎耳，浓眉长须，脸色苍黄
  const hx = 30 + a * 4, hy = -22 + br;
  for (let i = 0; i < 9; i++) { const an = -2.6 + i * .4; tuft(hx + Math.cos(an) * 10, hy + 2 + Math.sin(an) * 11, an, 8, 3.4, M, .15); }
  c.fillStyle = D; for (const ex of [-6, 6]) { c.beginPath(); c.moveTo(hx + ex - 4, hy - 8); c.lineTo(hx + ex, hy - 17); c.lineTo(hx + ex + 4, hy - 8); c.fill(); }
  c.fillStyle = lgrad(hx, hy - 10, hx, hy + 12, [[0, FACE], [1, '#c8ab84']]); c.beginPath(); c.ellipse(hx + 1, hy + 1, 9, 11, 0, 0, TAU); c.fill();
  brushP(qPts(hx - 6, hy - 4, hx - 1, hy - 6, hx + 3, hy - 3.5, 6), W_LEAF(2.4), D); brushP(qPts(hx + 3.5, hy - 3.5, hx + 7, hy - 6, hx + 10, hy - 4, 6), W_LEAF(2.2), D);
  eyeAlmond(hx - 1.5, hy - 1, 2, 1.1, 0, s.st ? '#d8d0c0' : '#c8902a', '#140e0c'); eyeAlmond(hx + 6.5, hy - 1, 1.8, 1, 0, s.st ? '#d8d0c0' : '#c8902a', '#140e0c');
  brushP(qPts(hx + 3, hy - 1, hx + 4.5, hy + 3, hx + 3, hy + 5, 5), W_TAPER(1.2, .6), 'rgba(90,60,40,.6)');
  brushP(qPts(hx - 1, hy + 7, hx + 3, hy + 8, hx + 7, hy + 7, 5), W_LEAF(1.4), '#7a2a20');
  for (let i = 0; i < 5; i++) brushP(qPts(hx - 3 + i * 2.4, hy + 9, hx - 4 + i * 2.6, hy + 15, hx - 5 + i * 3, hy + 20 + (i % 2) * 2, 6), W_TAPER(1.6, .3), D);
  if (s.st) stunStars(hx, hy - 24, t);
};

/* ----- 精卫：其状如乌，文首，白喙，赤足；衔木石以堙东海 ----- */
ART.jingwei = (s, t) => {
  c.save(); c.scale(1.2, 1.2);
  const D = FX(s, '#141218', '#5a1a12'), M = FX(s, '#2e2a36', '#9a3020'), Lt = '#5a5468', a = s.atk || 0, fl = Math.sin(t * 7), hov = Math.sin(t * 3) * 2;
  shadow(0, 24, 18, 3, .16);
  c.translate(0, -8 + hov);
  // 远翼
  c.save(); c.translate(-2, -4); c.rotate(-.6 + fl * .5); for (let j = 6; j >= 0; j--) { const an = -1.8 - j * .14, L = 16 + j * 2.6; brushP(qPts(0, 0, Math.cos(an) * L * .5 - 2, Math.sin(an) * L * .5, Math.cos(an) * L - 3, Math.sin(an) * L, 8), W_PLUME(6), lgrad(0, 0, Math.cos(an) * L, Math.sin(an) * L, [[0, D], [1, Lt]])); } c.restore();
  // 尾
  for (let i = 0; i < 4; i++) brushP(qPts(-12, 2, -20, 3 + i, -27, 2 + i * 2.5, 6), W_PLUME(5), i % 2 ? D : M);
  // 赤足
  c.strokeStyle = '#c8402a'; c.lineWidth = 1.8; c.lineCap = 'round'; for (const x of [-2, 3]) { c.beginPath(); c.moveTo(x, 8); c.lineTo(x - 1, 13); c.lineTo(x + 2, 15); c.moveTo(x - 1, 13); c.lineTo(x - 3, 15); c.stroke(); }
  // 身子
  blob([-14, 2, -12, -8, 0, -10, 10, -8, 14, -2, 12, 6, 4, 10, -6, 10, -12, 7, -14, 2], lgrad(0, -10, 0, 10, [[0, D], [.7, M], [1, Lt]]));
  // 近翼
  c.save(); c.translate(0, -3); c.rotate(-.3 + fl * .6); for (let j = 6; j >= 0; j--) { const an = -1.9 - j * .15, L = 18 + j * 3; brushP(qPts(0, 0, Math.cos(an) * L * .5 - 2, Math.sin(an) * L * .5, Math.cos(an) * L - 3, Math.sin(an) * L, 8), W_PLUME(7), lgrad(0, 0, Math.cos(an) * L, Math.sin(an) * L, [[0, M], [1, Lt]])); } c.restore();
  // 头：文首（白纹），白喙衔一根枝
  const hx = 14 + a * 3, hy = -10;
  c.fillStyle = D; c.beginPath(); c.arc(hx, hy, 6, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(240,235,225,.9)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(hx - 5, hy - 2); c.quadraticCurveTo(hx, hy - 6, hx + 4, hy - 4); c.moveTo(hx - 4, hy + 1); c.quadraticCurveTo(hx, hy - 2, hx + 5, hy - 1); c.stroke();
  c.fillStyle = '#f4efe4'; c.beginPath(); c.moveTo(hx + 4, hy - 1.5); c.lineTo(hx + 13, hy + 1); c.lineTo(hx + 4, hy + 2.5); c.fill();
  eyeRound(hx + 2, hy - 1.5, 1.3, s.st ? '#d8d0c0' : '#e8c070');
  if (a < .6) { c.strokeStyle = '#6a4a2a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(hx + 6, hy + 4); c.lineTo(hx + 16, hy - 2); c.stroke(); c.fillStyle = '#5a8a4a'; c.beginPath(); c.ellipse(hx + 15, hy - 3, 2.6, 1.3, -.5, 0, TAU); c.fill(); }
  c.restore();
  if (s.st) stunStars(16, -34, t);
};

/* ----- 化蛇：人面而豺身，鸟翼而蛇行，其音如叱呼，见则其邑大水 ----- */
ART.huashe = (s, t) => {
  const D = FX(s, '#2e2418', '#5a1a12'), M = FX(s, '#8a6a44', '#b04a30'), Lt = '#c8a678', FACE = '#ddc8a8', a = s.atk || 0, wv = Math.sin(t * 3);
  shadow(0, 30, 44, 6);
  // 水波
  c.strokeStyle = 'rgba(79,159,184,.35)'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { c.beginPath(); for (let x = -50; x <= 50; x += 4) c.lineTo(x, 30 + i * 2 + Math.sin(x * .2 + t * 3 + i) * 1.2); c.stroke(); }
  // 蛇一样的长尾，贴地蜿蜒
  const tp = cPts(-24, 6, -40, 22 + wv * 3, -58, 0 - wv * 4, -64, 18 + wv * 3, 20);
  brushP(tp, W_TAPER(10, 2), lgrad(-24, 6, -64, 18, [[0, M], [1, D]]));
  for (let i = 2; i < 19; i += 2) { c.strokeStyle = 'rgba(28,20,12,.45)'; c.lineWidth = .8; c.beginPath(); c.arc(tp[i][0], tp[i][1], 3, 0, Math.PI); c.stroke(); }
  // 远侧腿
  leg(10, 6, 12, 18, 12, 29, 7, D); leg(-18, 8, -22, 18, -20, 29, 7, D);
  // 远翼：鸟翼，青灰
  wing(-4, -10, Math.sin(t * 4) * .5 + a * .6, .7, '#2a3a40', '#5a7a84', '#a8c8d0', -.1, 3, 3);
  // 豺身：瘦，压低
  blob([-28, 4, -28, -6, -12, -12, 4, -12, 18, -14, 24, -6, 24, 4, 16, 10, 0, 10, -20, 11, -28, 4], lgrad(0, -14, 0, 11, [[0, D], [.5, M], [1, Lt]]));
  for (let i = 0; i < 10; i++) tuft(-24 + i * 5, -8 - Math.sin(i / 9 * Math.PI) * 4, -2.2 + i * .1, 6, 2.4, D, .1);
  leg(16, 6, 20, 18, 20 + a * 6, 29, 8, M); leg(-22, 6, -26, 18, -24, 29, 8, M);
  // 人面：乱发，叱呼
  const hx = 30 + a * 5, hy = -14;
  for (let i = 0; i < 10; i++) { const an = -3 + i * .32 + Math.sin(t * 3 + i) * .06; brushP(qPts(hx - 2 + Math.cos(an) * 5, hy - 2 + Math.sin(an) * 5, hx - 4 + Math.cos(an) * 10, hy + Math.sin(an) * 10, hx - 8 + Math.cos(an) * 15, hy + 4 + Math.sin(an) * 14, 6), W_TAPER(2.6, .3), D); }
  c.fillStyle = lgrad(hx, hy - 10, hx, hy + 10, [[0, FACE], [1, '#b8a080']]); c.beginPath(); c.ellipse(hx + 3, hy, 8.5, 10, .1, 0, TAU); c.fill();
  brushP(qPts(hx - 1, hy - 4.5, hx + 3, hy - 6.5, hx + 7, hy - 4, 5), W_LEAF(2), D);
  brushP(qPts(hx + 6, hy - 1, hx + 7.5, hy + 2, hx + 6.5, hy + 3.5, 5), W_TAPER(1, .5), 'rgba(90,60,40,.6)');
  eyeAlmond(hx + 3.5, hy - 1.5, 2.3, 1.2, -.1, s.st ? '#d8d0c0' : '#4f9fb8', '#0e1a20');
  const op = 1 + a * 3 + Math.max(0, Math.sin(t * 2)) * .8; c.fillStyle = '#5a1a14'; c.beginPath(); c.ellipse(hx + 5, hy + 5.5, 2.4, op * .9, 0, 0, TAU); c.fill();
  // 近翼
  wing(0, -10, Math.sin(t * 4 + .5) * .5 + a, .62, '#2a3a40', '#5a7a84', '#c8e0e6', .25, 3, 3);
  if (a > 0) { c.strokeStyle = `rgba(79,159,184,${.6 * a})`; c.lineWidth = 1.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(hx + 10, hy + 4, 5 + i * 6, -.7, .7); c.stroke(); } }
  if (s.st) stunStars(hx, hy - 20, t);
};
