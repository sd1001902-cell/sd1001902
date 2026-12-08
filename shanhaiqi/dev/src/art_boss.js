/* ================= 守关首领重画（12-08）=================
   用户：「守关boss要帅一点」「守关boas的卡片要大，才够耀眼」。原来人形的几只是用 foes.js 的 man 骨架拼的，像小人偶。
   这几只单画：个子大、架势足、手里的家伙看得清，脸一律用青铜面具或者兽头（规矩：人面的兽画兽头），不画写实的人脸。
   坐标照老规矩：脚踩在 y=30，脸朝右；s.atk 出招、s.fx 挨打变色、s.st 眩晕。 */
const BSS = {
  poly(pts, fill) { c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill(); },
  // 一串点连成的圆滑闭合形
  soft(pts, fill) { const n = pts.length; c.fillStyle = fill; c.beginPath(); const m = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2]; let p = m(0); c.moveTo(p[0], p[1]); for (let i = 1; i <= n; i++) { const q = m(i); c.quadraticCurveTo(pts[i % n][0], pts[i % n][1], q[0], q[1]); } c.closePath(); c.fill(); },
  line(pts, w, col) { inkLine(pts, w, col); },
  // 长柄：从 (x0,y0) 到 (x1,y1)
  haft(x0, y0, x1, y1, w, col) { brushP([[x0, y0], [x1, y1]], () => w, '#24160c'); brushP([[x0, y0], [x1, y1]], () => w * .62, col); },
  // 一块甲片
  scale(x, y, w, h, c0, c1) { c.fillStyle = c0; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w / 2, y + h * .7); c.quadraticCurveTo(x, y + h * 1.15, x - w / 2, y + h * .7); c.closePath(); c.fill(); c.strokeStyle = c1; c.lineWidth = .7; c.stroke(); },
  gold: '#e8c860', goldD: '#9a6a1c', ink: '#1a120c'
};

/* ----- 刑天：没有头。以乳为目，以脐为口，操干戚以舞。 -----
   宽站，胸口一对怒目、肚脐一张吼着的嘴；左手一面大干（盾），右手把戚（大斧）举过肩；脖子断口冒着火星。 */
ART.xingtian = (s, t) => {
  const a = s.atk || 0, sw = Math.sin(t * 2) * 1, SK = FX(s, '#c06a44', '#f0a890'), SK2 = FX(s, '#86381e', '#c87060'), SK3 = FX(s, '#4a1a0c', '#8a3020'), BR = FX(s, '#7a5a2a', '#c09070'), BR2 = FX(s, '#3e2a12', '#7a4a30'), OL = 'rgba(30,10,4,.85)';
  shadow(2, 30, 46, 6.5, .3);
  glow(2, -26, 70, 'rgba(200,60,30,.24)');
  // 身后飘的赤带
  for (const [x0, y0, k] of [[-12, -4, 0], [-10, 2, 1]]) brushP(cPts(x0, y0, -32, y0 - 6 + sw * 2, -44, y0 + 12 - sw * 2, -60 + k * 6, y0 + sw * 3, 14), u => (5.5 - k) * (1 - u * .6), k ? FX(s, '#8a1c10', '#e09080') : FX(s, '#c8301c', '#f0a090'));
  c.save(); c.translate(a * 6, 0);
  // 腿：宽站，护胫
  for (const [x0, kx, px, col] of [[-8, -20, -24, SK2], [10, 22, 24, SK]]) { brushP(qPts(x0, 2, kx, 13, px, 27, 10), u => 15 - u * 5 + 1.6, OL); brushP(qPts(x0, 2, kx, 13, px, 27, 10), W_TAPER(15, 10), col); brushP(qPts(px - 4, 14, px - 1, 20, px, 27, 6), () => 10, BR2); brushP(qPts(px - 4, 14, px - 1, 20, px, 27, 6), () => 7.4, BR); c.fillStyle = BSS.ink; c.beginPath(); c.ellipse(px + 3, 29.2, 8.6, 2.8, 0, 0, TAU); c.fill(); }
  // 甲裙：三层
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) BSS.scale(-17 + i * 6.8, -4 + r * 5, 7.4, 6.6, r % 2 ? BR2 : BR, 'rgba(232,200,96,.55)');
  // 手臂（先画在身子后面的那截）：左臂垂到盾后、右臂上举
  const hx = 34 + a * 10, hy = -70 + a * 32;
  brushP(qPts(-26, -50, -38, -38, -34, -22, 8), u => 13 - u * 3 + 1.6, OL); brushP(qPts(-26, -50, -38, -38, -34, -22, 8), W_TAPER(13, 10), SK2);
  brushP(qPts(28, -50, 40 + a * 4, -60 + a * 16, hx, hy, 8), u => 13 - u * 3 + 1.6, OL); brushP(qPts(28, -50, 40 + a * 4, -60 + a * 16, hx, hy, 8), W_TAPER(13, 10), SK);
  // 身子：倒三角，宽肩窄腰，描一道墨边
  const torso = [[-34, -50], [-26, -58], [-8, -60], [14, -60], [32, -58], [38, -50], [30, -34], [20, -14], [16, -2], [-12, -2], [-18, -14], [-28, -34]];
  c.save(); c.translate(0, 0); BSS.soft(torso.map(([x, y]) => [x * 1.05, y < -30 ? y - 1 : y + .6]), OL); c.restore();
  BSS.soft(torso, lgrad(-24, -60, 24, 0, [[0, SK], [.55, SK2], [1, SK3]]));
  // 肩头、胸肌的亮面
  for (const [x, y, rx, ry] of [[-26, -52, 8, 5], [30, -52, 8, 5]]) { c.fillStyle = 'rgba(255,200,150,.22)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(50,14,6,.55)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-20, -30); c.quadraticCurveTo(-8, -24, 2, -32); c.quadraticCurveTo(12, -24, 26, -30); c.stroke();
  c.beginPath(); c.moveTo(2, -32); c.lineTo(2, -4); c.stroke(); for (const y of [-22, -14]) { c.beginPath(); c.moveTo(-8, y); c.quadraticCurveTo(-3, y + 1.6, 2, y); c.quadraticCurveTo(7, y + 1.6, 12, y); c.stroke(); }
  // 断颈：一截短颈，断口血红，往上冒火星
  BSS.soft([[-6, -58], [-5, -66], [11, -66], [12, -58]], SK2); c.fillStyle = FX(s, '#4a0806', '#a04030'); c.beginPath(); c.ellipse(3, -66, 8.6, 3, 0, 0, TAU); c.fill(); c.fillStyle = FX(s, '#b82014', '#f09080'); c.beginPath(); c.ellipse(3, -66.4, 6, 1.9, 0, 0, TAU); c.fill(); c.fillStyle = '#e8dcc0'; c.beginPath(); c.ellipse(3, -66.4, 1.6, 1, 0, 0, TAU); c.fill();
  for (let i = 0; i < 6; i++) { const ph = (t * .6 + i / 6) % 1; c.globalAlpha = (1 - ph) * .85; c.fillStyle = i % 2 ? '#f4b048' : '#e05a28'; c.beginPath(); c.arc(3 + Math.sin(i * 2.3 + t) * 7, -68 - ph * 24, 1.7 - ph * 1.2, 0, TAU); c.fill(); } c.globalAlpha = 1;
  // 以乳为目：一对怒目，眉骨压下来
  for (const [ex, ey, sd] of [[-11, -40, -1], [17, -40, 1]]) { c.fillStyle = '#2a0c06'; c.beginPath(); c.ellipse(ex, ey, 6.4, 4, 0, 0, TAU); c.fill(); eyeAlmond(ex, ey, 5.2, 2.9, sd * -.15, s.st ? '#9a8a80' : '#f4e0a8', s.st ? '#555' : '#c8281a'); brushP([[ex - sd * 7, ey - 8], [ex + sd * 7, ey - 4.6]], W_TAPER(3, 1.4), '#2a0c06'); }
  // 以脐为口：吼开的嘴，上下獠牙
  const my = -10, mo = 3.4 + a * 3; c.fillStyle = '#2a0806'; c.beginPath(); c.ellipse(2, my, 9, mo, 0, 0, TAU); c.fill(); c.fillStyle = '#7a1408'; c.beginPath(); c.ellipse(2, my + mo * .35, 6, mo * .5, 0, 0, TAU); c.fill();
  c.fillStyle = '#f2ead6'; for (const [x, d] of [[-4.5, 1], [8.5, 1], [-3, -1], [7, -1]]) { c.beginPath(); c.moveTo(x - 1.6, my - d * mo * .9); c.lineTo(x + 1.6, my - d * mo * .9); c.lineTo(x, my - d * (mo * .9 - 4)); c.fill(); }
  // 左手：大干（盾），挡在身前左边
  const gx = -32, gy = -18 - a * 4; c.fillStyle = BSS.ink; c.beginPath(); c.ellipse(gx, gy, 17, 25, -.1, 0, TAU); c.fill();
  c.fillStyle = lgrad(gx - 14, gy - 22, gx + 12, gy + 22, [[0, FX(s, '#c8923e', '#f0c8a0')], [.55, FX(s, '#8a5a1c', '#c09070')], [1, FX(s, '#4a2c0c', '#8a5a40')]]); c.beginPath(); c.ellipse(gx, gy, 15.2, 23, -.1, 0, TAU); c.fill();
  c.strokeStyle = BSS.gold; c.lineWidth = 1.4; c.beginPath(); c.ellipse(gx, gy, 12, 19.5, -.1, 0, TAU); c.stroke();
  c.fillStyle = BSS.gold; for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; c.beginPath(); c.arc(gx + Math.cos(an) * 13.6, gy + Math.sin(an) * 21, 1, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(40,20,6,.75)'; c.beginPath(); c.ellipse(gx - 4, gy - 4, 3.2, 2.2, -.4, 0, TAU); c.ellipse(gx + 4, gy - 4.6, 3.2, 2.2, .4, 0, TAU); c.fill();
  yunqi(gx - 5, gy + 6, 3.6, -1.2, 1, 'rgba(240,212,120,.9)', 1.1, 1.6); yunqi(gx + 5, gy + 5.4, 3.6, -1.9, -1, 'rgba(240,212,120,.9)', 1.1, 1.6); leiwen(gx - 7, gy - 15, 14, 3.4, 'rgba(240,212,120,.75)', .7);
  // 右手：举戚过头，出招时劈下来
  c.save(); c.translate(hx, hy); c.rotate(-.5 + a * 1.5);
  BSS.haft(0, 20, 0, -36, 3.4, '#8a5a2a'); c.fillStyle = BSS.gold; c.fillRect(-2.4, -2, 4.8, 3); c.fillRect(-2.4, -32, 4.8, 2.6);
  c.fillStyle = BSS.ink; c.beginPath(); c.moveTo(1, -38); c.quadraticCurveTo(27, -47, 29, -25); c.quadraticCurveTo(27, -4, 1, -14); c.closePath(); c.fill();
  c.fillStyle = lgrad(2, -42, 28, -10, [[0, '#ece6d4'], [.5, '#a8a49a'], [1, '#5a564e']]); c.beginPath(); c.moveTo(2, -36.4); c.quadraticCurveTo(25, -44, 27, -25); c.quadraticCurveTo(25, -6, 2, -15.6); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,250,235,.95)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(25.4, -38); c.quadraticCurveTo(29, -25, 25.4, -11); c.stroke();
  c.fillStyle = BSS.goldD; c.beginPath(); c.arc(9, -25, 3.2, 0, TAU); c.fill(); c.fillStyle = BSS.gold; c.beginPath(); c.arc(9, -25, 1.7, 0, TAU); c.fill();
  c.restore();
  c.fillStyle = SK; c.beginPath(); c.arc(hx, hy, 5.6, 0, TAU); c.fill(); c.strokeStyle = OL; c.lineWidth = 1; c.stroke();
  // 腰带
  c.fillStyle = FX(s, '#8a1c10', '#d08070'); c.fillRect(-15, -5, 34, 4.4); c.fillStyle = BSS.gold; c.beginPath(); c.arc(2, -2.8, 3.2, 0, TAU); c.fill();
  c.restore();
  if (s.st) stunStars(4, -74, t);
};

/* ----- 蚩尤：兵主。铜头铁额，作兵伐黄帝，请风伯雨师纵大风雨；蚩尤作大雾。 -----
   披甲的大个子，戴牛角青铜面具，四只手：上两只举戟和钺，下两只握刀和戈；身后一圈插着的兵器，脚下一团雾。 */
ART.chiyou = (s, t) => {
  const a = s.atk || 0, sw = Math.sin(t * 1.6) * 1, IR = FX(s, '#3a3430', '#8a6a60'), IR2 = FX(s, '#1e1a18', '#5a4440'), RD = FX(s, '#9a2214', '#e09080'), BRZ = FX(s, '#6e7a4e', '#c0a080'), BRZ2 = FX(s, '#3a4228', '#806050');
  shadow(0, 30, 50, 7, .32);
  glow(0, -30, 70, 'rgba(150,40,24,.24)');
  // 身后一圈兵器（兵主）：五柄，扇开插着
  for (let i = 0; i < 5; i++) { const an = -2.5 + i * .34, L = 70, x0 = 0, y0 = 6, x1 = x0 + Math.cos(an) * L, y1 = y0 + Math.sin(an) * L; BSS.haft(x0 + Math.cos(an) * 20, y0 + Math.sin(an) * 20, x1, y1, 2.4, '#6a4a2a');
    c.save(); c.translate(x1, y1); c.rotate(an + Math.PI / 2); c.fillStyle = i % 2 ? '#b8b4aa' : '#8a8478';
    if (i === 2) { c.beginPath(); c.moveTo(0, -12); c.lineTo(3.4, 0); c.lineTo(-3.4, 0); c.fill(); }
    else { c.beginPath(); c.moveTo(0, -8); c.lineTo(9 * (i < 2 ? -1 : 1), -3); c.lineTo(0, 2); c.fill(); c.beginPath(); c.moveTo(0, -10); c.lineTo(2, 0); c.lineTo(-2, 0); c.fill(); }
    brushP(cPts(0, 1, -4, 6, 4, 10, -2, 16 + sw * 2, 8), W_TAPER(2.4, .6), i % 2 ? RD : FX(s, '#c8401c', '#f0a080')); c.restore(); }
  c.save(); c.translate(a * 5, 0);
  // 腿：铁甲靴
  for (const [x0, px, col] of [[-6, -14, IR2], [8, 16, IR]]) { brushP(qPts(x0, 2, (x0 + px) / 2, 14, px, 27, 10), W_TAPER(13, 10), col); BSS.scale(px, 14, 11, 10, BRZ2, 'rgba(232,200,96,.5)'); c.fillStyle = BSS.ink; c.beginPath(); c.ellipse(px + 3, 29, 9, 2.8, 0, 0, TAU); c.fill(); }
  // 战裙：铁甲片，赤边
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) BSS.scale(-20 + i * 6.6, -6 + r * 5.6, 7.2, 7, r % 2 ? IR2 : IR, 'rgba(200,60,40,.7)');
  // 大氅：赤，身后两边垂下来
  BSS.soft([[-30, -50], [-40, -20], [-44, 14], [-30, 10], [-22, -30]], FX(s, '#6a140c', '#c07060')); BSS.soft([[30, -50], [40, -24], [42, 8], [30, 6], [24, -30]], FX(s, '#7a1a10', '#c07060'));
  // 身子：鳞甲
  BSS.soft([[-26, -56], [0, -62], [26, -56], [24, -30], [16, -6], [-16, -6], [-24, -30]], lgrad(0, -62, 0, -6, [[0, IR], [1, IR2]]));
  for (let r = 0; r < 6; r++) for (let i = 0; i < 6 - (r > 3 ? 1 : 0); i++) BSS.scale(-17 + i * 6.8 + (r % 2) * 3.4, -52 + r * 7.6, 6.4, 6.4, r % 2 ? BRZ2 : BRZ, 'rgba(232,200,96,.35)');
  c.fillStyle = RD; c.fillRect(-18, -10, 36, 4.4); c.fillStyle = BSS.gold; c.beginPath(); c.arc(0, -8, 3.4, 0, TAU); c.fill();
  // 护肩：兽首形
  for (const sd of [-1, 1]) { c.fillStyle = BRZ2; c.beginPath(); c.ellipse(sd * 24, -52, 11, 8, sd * .3, 0, TAU); c.fill(); c.fillStyle = BRZ; c.beginPath(); c.ellipse(sd * 24, -53, 9, 6.4, sd * .3, 0, TAU); c.fill(); leiwen(sd * 24 - 6, -55, 12, 3, 'rgba(232,200,96,.7)', .7); }
  // 四只手
  const arm = (x0, y0, kx, ky, px, py, col) => { brushP(qPts(x0, y0, kx, ky, px, py, 8), W_TAPER(9, 7), col); c.fillStyle = FX(s, '#8a5a3a', '#e0a080'); c.beginPath(); c.arc(px, py, 4, 0, TAU); c.fill(); };
  // 上左：戟，往上斜举
  arm(-24, -50, -36, -62, -36, -74 + a * 4, IR); BSS.haft(-40, -40, -32, -102, 2.8, '#7a5a30');
  c.fillStyle = '#c8c4b8'; c.beginPath(); c.moveTo(-32, -112); c.lineTo(-29.6, -100); c.lineTo(-34.4, -100); c.fill(); c.beginPath(); c.moveTo(-33, -98); c.lineTo(-44, -94); c.lineTo(-33, -94); c.fill();
  brushP(cPts(-32, -96, -24, -92, -26, -86, -20, -84 + sw * 2, 8), W_TAPER(3, .8), RD);
  // 上右：钺，出招时劈下来
  const vx = 34 + a * 8, vy = -76 + a * 26; arm(24, -50, 38, -60, vx, vy, IR);
  c.save(); c.translate(vx, vy); c.rotate(.2 + a * 1.3); BSS.haft(0, 12, 0, -24, 2.8, '#7a5a30');
  c.fillStyle = BSS.ink; c.beginPath(); c.moveTo(1, -24); c.lineTo(18, -30); c.quadraticCurveTo(22, -18, 18, -6); c.lineTo(1, -12); c.closePath(); c.fill();
  c.fillStyle = lgrad(2, -28, 20, -8, [[0, '#d8d2c0'], [1, '#6a665c']]); c.beginPath(); c.moveTo(2, -22.6); c.lineTo(16.6, -27.6); c.quadraticCurveTo(20, -18, 16.6, -8.4); c.lineTo(2, -13.4); c.closePath(); c.fill(); c.restore();
  // 下左：刀，横在身前
  arm(-22, -36, -34, -24, -30, -14, IR2); c.save(); c.translate(-30, -14); c.rotate(-.9); c.fillStyle = '#2a1c10'; c.fillRect(-1.8, -2, 3.6, 10); c.fillStyle = lgrad(-3, -34, 3, -2, [[0, '#f0ece0'], [1, '#8a867c']]); c.beginPath(); c.moveTo(-2.6, -2); c.lineTo(-2.6, -30); c.quadraticCurveTo(0, -36, 3.4, -32); c.lineTo(2.6, -2); c.fill(); c.restore();
  // 下右：戈，往前递
  arm(22, -36, 34, -26, 40 + a * 6, -22, IR2); BSS.haft(26 + a * 6, -10, 58 + a * 6, -34, 2.6, '#7a5a30');
  c.fillStyle = '#b8b4aa'; c.beginPath(); c.moveTo(56 + a * 6, -36); c.lineTo(68 + a * 6, -30); c.lineTo(58 + a * 6, -30); c.fill();
  // 头：牛角青铜面具，眼里冒红光
  const hx = 2, hy = -70 + sw * .5;
  for (const sd of [-1, 1]) { brushP(cPts(hx + sd * 8, hy - 4, hx + sd * 24, hy - 4, hx + sd * 30, hy - 18, hx + sd * 24, hy - 32, 12), W_TAPER(7, 1.2), FX(s, '#e8dcc0', '#f4d0c0')); brushP(cPts(hx + sd * 8, hy - 4, hx + sd * 24, hy - 4, hx + sd * 30, hy - 18, hx + sd * 24, hy - 32, 12), W_TAPER(3, .4), 'rgba(150,130,100,.5)'); }
  c.fillStyle = BRZ2; c.beginPath(); c.moveTo(hx - 12, hy - 8); c.quadraticCurveTo(hx, hy - 18, hx + 12, hy - 8); c.lineTo(hx + 11, hy + 6); c.quadraticCurveTo(hx, hy + 16, hx - 11, hy + 6); c.closePath(); c.fill();
  c.fillStyle = lgrad(hx, hy - 16, hx, hy + 14, [[0, BRZ], [1, BRZ2]]); c.beginPath(); c.moveTo(hx - 10.4, hy - 7); c.quadraticCurveTo(hx, hy - 16, hx + 10.4, hy - 7); c.lineTo(hx + 9.6, hy + 5); c.quadraticCurveTo(hx, hy + 14, hx - 9.6, hy + 5); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(232,200,96,.75)'; c.lineWidth = .9; c.beginPath(); c.moveTo(hx, hy - 14); c.lineTo(hx, hy + 10); c.stroke(); leiwen(hx - 8, hy - 12, 16, 3, 'rgba(232,200,96,.7)', .7);
  for (const sd of [-1, 1]) { c.fillStyle = '#140808'; c.beginPath(); c.moveTo(hx + sd * 2, hy - 2); c.lineTo(hx + sd * 9, hy - 5); c.lineTo(hx + sd * 8, hy + 1); c.closePath(); c.fill(); if (!s.st) { glow(hx + sd * 5.6, hy - 2, 7, 'rgba(255,80,40,.6)'); c.fillStyle = '#ff5a30'; c.beginPath(); c.ellipse(hx + sd * 5.8, hy - 2, 2, 1.1, sd * -.3, 0, TAU); c.fill(); } }
  c.fillStyle = '#140808'; c.fillRect(hx - 5, hy + 6, 10, 2.4); c.fillStyle = '#e8e0c8'; for (const x of [-3.6, -1.2, 1.2, 3.6]) c.fillRect(hx + x - .5, hy + 6, 1, 2.4);
  c.restore();
  // 脚下的大雾
  for (let i = 0; i < 6; i++) { const x = -44 + i * 17 + Math.sin(t * .8 + i) * 3; c.globalAlpha = .55; yunqi(x, 26 - (i % 2) * 3, 7 + (i % 3), -1.4 + i, i % 2 ? 1 : -1, 'rgba(200,196,186,.9)', 2.2, 2.4); } c.globalAlpha = 1;
  if (s.st) stunStars(2, -86, t);
};

/* ----- 共工：人面蛇身而朱发（照规矩画兽头）。怒而触不周之山，天柱折，地维绝。 -----
   一条黑青的大水蛇从浪里立起来，头是龙头、一蓬朱红的鬣；左边一根被撞断的石柱，脚下浪头。 */
ART.gonggong = (s, t) => {
  const a = s.atk || 0, sw = Math.sin(t * 1.5) * 1.5, B1 = FX(s, '#2c4a6a', '#a07080'), B2 = FX(s, '#16283e', '#7a5060'), B3 = FX(s, '#5a8aa8', '#d0a0a0'), RM = FX(s, '#d8301c', '#f0a090'), RM2 = FX(s, '#8a140a', '#d07060');
  shadow(0, 30, 50, 6.5, .3);
  glow(6, -30, 70, 'rgba(40,110,170,.22)');
  // 断柱：不周山的天柱，断口斜着，裂纹
  c.fillStyle = FX(s, '#6a6458', '#a09080'); BSS.poly([[-58, 30], [-58, -40], [-50, -52], [-42, -46], [-36, -56], [-34, 30]], lgrad(-58, 0, -34, 0, [[0, '#4a4438'], [.5, '#8a8270'], [1, '#5a5446']]));
  c.strokeStyle = 'rgba(30,26,20,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-46, -46); c.lineTo(-48, -30); c.lineTo(-44, -20); c.lineTo(-47, -4); c.stroke(); leiwen(-56, -10, 20, 4, 'rgba(232,200,96,.35)', .7);
  for (let i = 0; i < 4; i++) { const ph = (t * .5 + i * .25) % 1; c.fillStyle = 'rgba(90,84,70,.9)'; c.beginPath(); c.arc(-40 + i * 3 - ph * 10, -54 + ph * 70, 1.6 + (i % 2), 0, TAU); c.fill(); }
  c.save(); c.translate(a * 6, -a * 4);
  // 蛇身：从右下的浪里出来，盘一圈，往上立起，脖子弯向右
  const hx = 26 + a * 6, hy = -60 + sw * .4;
  const p = [].concat(cPts(48, 26, 30, 30, -4, 32, -22, 18, 10), cPts(-22, 18, -34, 6, -24, -8, -6, -10, 10).slice(1), cPts(-6, -10, 14, -12, 20, -28, 10, -40, 10).slice(1), cPts(10, -40, 4, -50, 12, -60, hx - 6, hy + 4, 8).slice(1)), n = p.length - 1;
  const wf = u => u < .1 ? 8 + u * 80 : u < .8 ? 16 + Math.sin((u - .1) / .7 * Math.PI) * 2 : 18 - (u - .8) / .2 * 6;
  brushP(p, u => wf(u) + 3, B2); brushP(p, wf, lgrad(-30, 20, 30, -60, [[0, B2], [.35, B1], [.7, B2], [1, B1]]));
  // 腹鳞：浅色横纹
  for (let i = 2; i < n - 1; i += 2) band(p, i, wf(i / n) / 2 - 1.2, 1.4, FX(s, 'rgba(160,200,220,.55)', 'rgba(240,200,200,.5)'));
  // 背鳍：一排朱红的刺
  for (let i = 3; i < n - 2; i += 3) { const [x, y] = p[i], [x2, y2] = p[i + 1], dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L; if (ny > 0) { nx = -nx; ny = -ny; } const w = wf(i / n) / 2; tuft(x + nx * w, y + ny * w, Math.atan2(ny, nx) - .3, 8, 3.2, i % 2 ? RM : RM2, .2); }
  // 头：龙头，朱发一蓬往后飘
  for (let i = 0; i < 9; i++) tuft(hx - 4, hy - 4 + i * 1.6, Math.PI + .9 - i * .2 + Math.sin(t * 2 + i) * .08, 18 + (i % 3) * 5, 4.6, i % 2 ? RM : RM2, .3);
  c.fillStyle = B2; c.beginPath(); c.ellipse(hx + 3, hy, 12.5, 9.5, -.15, 0, TAU); c.fill();
  c.fillStyle = lgrad(hx - 6, hy - 8, hx + 18, hy + 8, [[0, B1], [1, B3]]); c.beginPath(); c.moveTo(hx - 8, hy - 6); c.quadraticCurveTo(hx + 4, hy - 12, hx + 22, hy - 5); c.lineTo(hx + 24, hy - 1 + a * 2); c.lineTo(hx + 8, hy + 1); c.quadraticCurveTo(hx - 4, hy + 6, hx - 8, hy - 6); c.fill();
  // 下颌，张开
  c.fillStyle = B2; c.beginPath(); c.moveTo(hx - 4, hy + 3); c.quadraticCurveTo(hx + 10, hy + 6 + a * 4, hx + 21, hy + 6 + a * 5); c.lineTo(hx + 19, hy + 10 + a * 5); c.quadraticCurveTo(hx + 6, hy + 12, hx - 4, hy + 6); c.fill();
  c.fillStyle = '#5a0c08'; c.beginPath(); c.moveTo(hx + 4, hy + 1); c.lineTo(hx + 22, hy - 1 + a * 2); c.lineTo(hx + 20, hy + 6 + a * 5); c.closePath(); c.fill();
  c.fillStyle = '#f2ead6'; for (const x of [8, 12, 16, 20]) { c.beginPath(); c.moveTo(hx + x - 1.2, hy - .2 + x * .02); c.lineTo(hx + x + 1.2, hy - .2); c.lineTo(hx + x, hy + 3); c.fill(); c.beginPath(); c.moveTo(hx + x - 1.2, hy + 6 + a * 4); c.lineTo(hx + x + 1.2, hy + 6 + a * 4); c.lineTo(hx + x, hy + 3 + a * 4); c.fill(); }
  // 角两支、须
  for (const [dx, col] of [[-2, '#e8dcc0'], [3, '#c8bca0']]) brushP(cPts(hx + dx, hy - 8, hx + dx - 6, hy - 18, hx + dx - 2, hy - 26, hx + dx - 10, hy - 30, 10), W_TAPER(3.4, .6), col);
  brushP(cPts(hx + 20, hy + 2, hx + 28, hy + 6, hx + 30, hy + 14, hx + 36, hy + 16 + sw, 10), W_TAPER(1.6, .4), '#e8dcc0');
  if (s.st) { c.strokeStyle = '#888'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(hx + 6, hy - 4); c.lineTo(hx + 12, hy - 4); c.stroke(); }
  else { glow(hx + 9, hy - 4, 7, 'rgba(255,200,80,.55)'); eyeAlmond(hx + 9, hy - 4, 4, 2.4, -.2, '#f4d040', '#1a0a06', 1); }
  c.restore();
  // 浪头：三排卷浪
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = -30 + i * 16 + r * 8 + Math.sin(t * 1.4 + i) * 2, y = 28 - r * 6; c.globalAlpha = r ? .7 : .9; yunqi(x, y, 6.5 - r, -1.6, 1, r ? 'rgba(150,200,226,.9)' : 'rgba(236,246,250,.95)', 2, 1.6); } c.globalAlpha = 1;
  if (s.st) stunStars(26, -76, t);
};

/* ----- 贰负：人面蛇身（照规矩画兽头）。贰负之臣曰危，危与贰负杀窫窳。 -----
   下半身一条金褐的大蛇盘着，上半身披金甲，豺头戴冠；右手一杆长矛，左手拖着锁人的铁链。 */
ART.erfu = (s, t) => {
  const a = s.atk || 0, sw = Math.sin(t * 1.8) * 1.2, G1 = FX(s, '#b88a3a', '#f0c0a0'), G2 = FX(s, '#6a4a18', '#b08070'), G3 = FX(s, '#3a2408', '#7a5040'), AR = FX(s, '#c8a04a', '#f0d0b0'), AR2 = FX(s, '#7a5a1c', '#b09070'), FUR = FX(s, '#8a5a2a', '#d0a080');
  shadow(0, 30, 48, 6, .3);
  glow(0, -28, 64, 'rgba(200,150,50,.22)');
  c.save(); c.translate(a * 5, 0);
  // 蛇尾：在身下盘一大圈，尾尖往左后翘
  const p = [].concat(cPts(-6, -6, -28, 0, -44, 14, -26, 26, 10), cPts(-26, 26, -6, 34, 26, 32, 34, 18, 10).slice(1), cPts(34, 18, 40, 6, 24, 0, 8, 4, 8).slice(1)), n = p.length - 1;
  const wf = u => 18 - u * 8;
  brushP(p, u => wf(u) + 3, G3); brushP(p, wf, lgrad(-40, 0, 40, 30, [[0, G1], [.5, G2], [1, G1]]));
  for (let i = 1; i < n; i += 2) band(p, i, wf(i / n) / 2 - 1, 1.3, 'rgba(40,24,6,.55)');
  for (let i = 2; i < n; i += 4) { const [x, y] = p[i]; c.fillStyle = 'rgba(60,36,10,.6)'; c.beginPath(); c.ellipse(x, y - 2, 3, 2, 0, 0, TAU); c.fill(); }
  brushP(cPts(-26, 4, -40, -2, -48, -14, -40, -24 + sw * 2, 10), W_TAPER(8, 1), G2);
  // 腰：蛇身接上半身，一圈金甲片
  for (let i = 0; i < 6; i++) BSS.scale(-14 + i * 5.6, -12, 6.4, 7, i % 2 ? AR2 : AR, 'rgba(60,36,10,.6)');
  // 上身：金甲
  BSS.soft([[-20, -52], [2, -58], [22, -52], [20, -28], [14, -10], [-12, -10], [-18, -28]], lgrad(0, -58, 0, -10, [[0, AR], [1, AR2]]));
  for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) BSS.scale(-12 + i * 6.4 + (r % 2) * 3, -48 + r * 8, 6, 6, r % 2 ? AR2 : AR, 'rgba(60,36,10,.5)');
  c.fillStyle = FX(s, '#7a1c10', '#d08070'); c.fillRect(-14, -14, 30, 3.6);
  // 披风
  BSS.soft([[-18, -52], [-30, -34], [-34, -8], [-22, -14], [-14, -36]], FX(s, '#2a3a5a', '#8a7090'));
  // 左手：拖着铁链
  brushP(qPts(-18, -48, -28, -34, -24, -22, 8), W_TAPER(8.5, 6.5), FUR); c.fillStyle = FUR; c.beginPath(); c.arc(-24, -22, 3.8, 0, TAU); c.fill();
  c.strokeStyle = '#6a6460'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const x = -26 - i * 2.4 + Math.sin(i * .8 + t) * 1.2, y = -18 + i * 5.6; c.beginPath(); c.ellipse(x, y, 1.9, 3, i % 2 ? 0 : 1.2, 0, TAU); c.stroke(); }
  c.strokeStyle = '#8a8480'; c.lineWidth = 2.6; c.beginPath(); c.arc(-42, 22, 5, 0, TAU); c.stroke();
  // 右手：长矛，出招往前捅
  const mx = 30 + a * 14, my = -42 + a * 4; brushP(qPts(18, -48, 30, -46, mx - 6, my, 8), W_TAPER(9, 7), FUR); c.fillStyle = FUR; c.beginPath(); c.arc(mx - 6, my, 4, 0, TAU); c.fill();
  BSS.haft(mx - 28, my + 30, mx + 14, my - 34, 2.6, '#7a5a30');
  c.fillStyle = lgrad(mx + 10, my - 30, mx + 22, my - 46, [[0, '#a8a49a'], [1, '#f0ece0']]); c.beginPath(); c.moveTo(mx + 12, my - 30); c.lineTo(mx + 24, my - 50); c.lineTo(mx + 15, my - 29); c.closePath(); c.fill(); c.beginPath(); c.moveTo(mx + 10, my - 31); c.lineTo(mx + 24, my - 50); c.lineTo(mx + 13, my - 27); c.fill();
  brushP(cPts(mx + 11, my - 28, mx + 4, my - 26, mx + 6, my - 20, mx, my - 16 + sw, 8), W_TAPER(2.6, .6), FX(s, '#c8301c', '#f0a090'));
  // 头：豺头，金冠
  const hx = 4, hy = -66 + sw * .4;
  c.fillStyle = G3; c.beginPath(); c.ellipse(hx, hy, 10.5, 10, 0, 0, TAU); c.fill();
  c.fillStyle = lgrad(hx - 8, hy - 8, hx + 14, hy + 6, [[0, FUR], [1, FX(s, '#c08848', '#f0c0a0')]]); c.beginPath(); c.ellipse(hx, hy, 9, 8.6, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(hx + 4, hy - 4); c.quadraticCurveTo(hx + 16, hy - 2, hx + 20, hy + 3 + a * 1.5); c.lineTo(hx + 18, hy + 6 + a * 2); c.quadraticCurveTo(hx + 10, hy + 8, hx + 4, hy + 6); c.fill();
  c.fillStyle = '#1a0a06'; c.beginPath(); c.ellipse(hx + 19, hy + 2.6, 1.8, 1.4, 0, 0, TAU); c.fill(); c.strokeStyle = '#2a1208'; c.lineWidth = 1; c.beginPath(); c.moveTo(hx + 8, hy + 5 + a); c.lineTo(hx + 18, hy + 5 + a * 2); c.stroke();
  c.fillStyle = '#f2ead6'; c.beginPath(); c.moveTo(hx + 12, hy + 4.6); c.lineTo(hx + 13.4, hy + 7.8); c.lineTo(hx + 14.6, hy + 4.8); c.fill();
  for (const sd of [-1, 1]) { c.fillStyle = G3; c.beginPath(); c.moveTo(hx + sd * 4 - 2, hy - 6); c.lineTo(hx + sd * 5 + 1, hy - 20); c.lineTo(hx + sd * 6 + 4, hy - 5); c.fill(); c.fillStyle = 'rgba(200,120,90,.6)'; c.beginPath(); c.moveTo(hx + sd * 4, hy - 7); c.lineTo(hx + sd * 5 + 1, hy - 16); c.lineTo(hx + sd * 6 + 2, hy - 7); c.fill(); }
  if (s.st) { c.strokeStyle = '#888'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(hx + 4, hy - 1); c.lineTo(hx + 10, hy - 1); c.stroke(); } else { glow(hx + 7, hy - 1, 5, 'rgba(255,190,60,.5)'); eyeAlmond(hx + 7, hy - 1, 3.4, 2, -.2, '#f4c840', '#1a0a06', 1); }
  // 金冠
  c.fillStyle = BSS.gold; c.beginPath(); c.moveTo(hx - 8, hy - 7); c.lineTo(hx - 6, hy - 14); c.lineTo(hx - 2, hy - 9); c.lineTo(hx + 1, hy - 16); c.lineTo(hx + 4, hy - 9); c.lineTo(hx + 8, hy - 13); c.lineTo(hx + 8, hy - 6); c.closePath(); c.fill(); c.fillStyle = '#c8281a'; c.beginPath(); c.arc(hx + 1, hy - 10, 1.6, 0, TAU); c.fill();
  c.restore();
  if (s.st) stunStars(4, -82, t);
};

/* ----- 冰夷（河伯）：人面，乘两龙。从极之渊深三百仞，维冰夷恒都焉。 -----
   踩在两条水龙背上，宽袖长袍被水风吹起来，戴白玉面具和高冠，手里一颗明珠；两条龙一左一右昂头。 */
ART.bingyi = (s, t) => {
  const a = s.atk || 0, sw = Math.sin(t * 1.6) * 1.4, RB = FX(s, '#3a7aa8', '#c0a0b0'), RB2 = FX(s, '#1e4a70', '#906080'), RB3 = FX(s, '#a8d4ea', '#f0d0d8'), DG = FX(s, '#3a8aa0', '#c0a0a0'), DG2 = FX(s, '#1a4a5a', '#806070'), JD = FX(s, '#eef4ee', '#fff0f0');
  shadow(0, 30, 52, 6, .28);
  glow(0, -30, 70, 'rgba(90,170,220,.26)');
  // 两条龙：身子在下面绕成浪，头一左一右往外昂
  const dragon = (sd) => { const p = cPts(sd * -6, 24, sd * 12, 30, sd * 30, 24, sd * 34, 6, 12).concat(cPts(sd * 34, 6, sd * 36, -6, sd * 42, -10, sd * 46, -6 + Math.sin(t * 2 + sd) * 1.5, 8).slice(1)), n = p.length - 1, wf = u => 11 - u * 4;
    brushP(p, u => wf(u) + 2.6, DG2); brushP(p, wf, lgrad(0, 30, sd * 44, -8, [[0, DG], [1, DG2]]));
    for (let i = 1; i < n; i += 2) band(p, i, wf(i / n) / 2 - .8, 1.1, 'rgba(200,236,246,.5)');
    const [x, y] = p[n]; c.fillStyle = DG2; c.beginPath(); c.ellipse(x + sd * 4, y, 7.4, 5.4, sd * .2, 0, TAU); c.fill(); c.fillStyle = DG; c.beginPath(); c.moveTo(x - sd * 2, y - 4); c.quadraticCurveTo(x + sd * 8, y - 7, x + sd * 15, y - 2); c.lineTo(x + sd * 14, y + 3); c.quadraticCurveTo(x + sd * 4, y + 5, x - sd * 2, y + 2); c.fill();
    brushP(cPts(x, y - 4, x - sd * 4, y - 10, x - sd * 2, y - 14, x - sd * 8, y - 18, 8), W_TAPER(2.4, .5), '#e8dcc0');
    for (let i = 0; i < 4; i++) tuft(x - sd * 2, y - 2 + i, sd < 0 ? .3 - i * .2 : Math.PI - .3 + i * .2, 10, 2.6, i % 2 ? RB3 : '#f4faf8', .2);
    c.fillStyle = '#f4d040'; c.beginPath(); c.arc(x + sd * 6, y - 2, 1.4, 0, TAU); c.fill(); };
  dragon(-1); dragon(1);
  c.save(); c.translate(a * 4, -a * 4);
  // 袍：下摆被风吹向左后，宽袖
  BSS.soft([[-12, -46], [12, -46], [16, -20], [22, 4], [14, 14], [-6, 16], [-26, 12], [-34, 2], [-16, -20]], lgrad(0, -46, 0, 16, [[0, RB3], [.4, RB], [1, RB2]]));
  for (let i = 0; i < 4; i++) brushP(qPts(-8 + i * 6, -36, -10 + i * 5 - sw, -10, -16 + i * 6 - sw * 2, 12, 8), W_TAPER(1.2, .4), 'rgba(20,50,80,.35)');
  c.fillStyle = FX(s, '#e8c860', '#f0d8b0'); c.fillRect(-12, -26, 24, 3.4); leiwen(-11, -25.6, 22, 2.6, 'rgba(60,40,10,.6)', .6);
  // 两只宽袖：左袖往后飘，右手托明珠往前
  BSS.soft([[-10, -44], [-26, -40], [-42, -30 + sw], [-40, -20 + sw], [-24, -26], [-12, -32]], lgrad(-10, -44, -40, -20, [[0, RB], [1, RB2]]));
  const px = 22 + a * 8, py = -34 - a * 10; BSS.soft([[10, -44], [22, -42], [px + 4, py - 2], [px + 2, py + 8], [18, -28], [10, -32]], lgrad(10, -44, px, py, [[0, RB], [1, RB3]]));
  glow(px + 6, py - 4, 14, 'rgba(200,240,255,.7)'); c.fillStyle = rgrad(px + 5, py - 6, .5, 6, [[0, '#ffffff'], [.5, '#bfe8f6'], [1, '#4a9ac0']]); c.beginPath(); c.arc(px + 6, py - 4, 5, 0, TAU); c.fill();
  // 头：白玉面具，高冠，冠后垂两条带子
  const hx = 0, hy = -56 + sw * .3;
  for (const sd of [-1, 1]) brushP(cPts(hx + sd * 6, hy - 6, hx + sd * 10 - 8, hy + 4, hx - 14 + sd * 2, hy + 16, hx - 22 + sd * 3, hy + 22 + sw * 2, 10), W_TAPER(2.6, 1.2), FX(s, '#c8301c', '#f0a090'));
  c.fillStyle = '#1a2a3a'; c.beginPath(); c.ellipse(hx, hy, 9, 10.5, 0, 0, TAU); c.fill();
  c.fillStyle = lgrad(hx - 6, hy - 8, hx + 8, hy + 10, [[0, JD], [1, FX(s, '#b8ccc0', '#e0c0c0')]]); c.beginPath(); c.ellipse(hx + 1, hy + 1, 7.6, 9.2, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(90,120,110,.7)'; c.lineWidth = .8; c.beginPath(); c.moveTo(hx + 1, hy - 7); c.lineTo(hx + 1, hy + 9); c.stroke();
  for (const sd of [-1, 1]) { c.fillStyle = '#16222c'; c.beginPath(); c.ellipse(hx + 1 + sd * 3.4, hy - 1, 2.4, 1.1, sd * .2, 0, TAU); c.fill(); if (!s.st) { c.fillStyle = 'rgba(140,220,255,.9)'; c.beginPath(); c.arc(hx + 1 + sd * 3.4, hy - 1, .9, 0, TAU); c.fill(); } }
  yunqi(hx + 1, hy + 5, 2.4, -1.6, 1, 'rgba(90,140,170,.8)', .8, 1.2);
  // 高冠
  c.fillStyle = FX(s, '#1e3a5a', '#806080'); c.beginPath(); c.moveTo(hx - 7, hy - 8); c.lineTo(hx - 4, hy - 26); c.lineTo(hx + 6, hy - 26); c.lineTo(hx + 9, hy - 8); c.closePath(); c.fill();
  c.fillStyle = BSS.gold; c.fillRect(hx - 6, hy - 12, 14, 2.4); c.beginPath(); c.arc(hx + 1, hy - 20, 2.6, 0, TAU); c.fill(); brushP([[hx - 12, hy - 26], [hx + 14, hy - 26]], () => 1.8, BSS.gold);
  c.restore();
  // 浪
  for (let i = 0; i < 7; i++) { const x = -46 + i * 15 + Math.sin(t * 1.4 + i) * 2; c.globalAlpha = .85; yunqi(x, 27, 6, -1.6, i % 2 ? 1 : -1, 'rgba(226,244,250,.95)', 2, 1.6); } c.globalAlpha = 1;
  if (s.st) stunStars(0, -86, t);
};

/* ----- 骄虫：其状如人而二首，是为螫虫，实惟蜂蜜之庐。 -----
   黄黑相间的甲，背后两对透明的翅；两个头是蜂首（复眼、钳口、触须），手里一杆尾针似的长枪，身边一圈蜂，身后一片蜂巢的六角纹。 */
ART.jiaochong = (s, t) => {
  const a = s.atk || 0, sw = Math.sin(t * 2.2) * 1.2, Y1 = FX(s, '#d49a1c', '#f4d0a0'), Y2 = FX(s, '#7a4c08', '#d0a080'), BK = FX(s, '#16100a', '#6a4a40');
  shadow(0, 30, 44, 6, .28);
  glow(0, -30, 66, 'rgba(240,180,40,.24)');
  // 身后的蜂巢：几格六角
  c.strokeStyle = 'rgba(200,140,30,.45)'; c.lineWidth = 1.2; for (const [x, y] of [[-30, -56], [-18, -63], [-6, -56], [-30, -42], [-42, -49], [18, -66], [30, -59]]) { c.beginPath(); for (let i = 0; i <= 6; i++) { const an = i / 6 * TAU + Math.PI / 6; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(an) * 7.4, y + Math.sin(an) * 7.4); } c.stroke(); c.fillStyle = 'rgba(240,180,50,.16)'; c.fill(); }
  // 翅：两对，透明，振动
  const fl = Math.sin(t * 30) * .08;
  for (const [ang, L, k] of [[-2.3 + fl, 38, 0], [-2.7 + fl, 30, 1], [-.85 - fl, 38, 0], [-.45 - fl, 30, 1]]) { c.save(); c.translate(ang < -1.5 ? -6 : 8, -44); c.rotate(ang); c.fillStyle = `rgba(220,240,250,${k ? .32 : .42})`; c.beginPath(); c.ellipse(L / 2, 0, L / 2, L * .18, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(80,90,90,.5)'; c.lineWidth = .7; c.stroke(); c.beginPath(); c.moveTo(2, 0); c.lineTo(L - 3, 0); c.moveTo(L * .4, 0); c.lineTo(L * .7, -L * .1); c.stroke(); c.restore(); }
  c.save(); c.translate(a * 5, 0);
  // 腿：黑甲
  for (const [x0, px] of [[-6, -14], [7, 15]]) { brushP(qPts(x0, 2, (x0 + px) / 2 - 2, 16, px, 27, 10), W_TAPER(9, 6.5), BK); for (const y of [10, 18]) { c.fillStyle = Y2; c.fillRect(px - 4 + (y - 10) * .1, y, 8, 2); } c.fillStyle = BSS.ink; c.beginPath(); c.ellipse(px + 3, 29, 7, 2.4, 0, 0, TAU); c.fill(); }
  // 腹：一节一节黄黑相间，往下收成尖
  brushP(cPts(-4, -12, -16, -4, -24, 6, -34, 14, 10), W_TAPER(13, 1), BK); for (let i = 1; i < 4; i++) band(cPts(-4, -12, -16, -4, -24, 6, -34, 14, 10), i * 2, (13 - i * 2.4) / 2 - .4, 2.2, Y1); c.fillStyle = '#f0e8d0'; c.beginPath(); c.moveTo(-33, 13); c.lineTo(-40, 19); c.lineTo(-34.6, 15.4); c.fill();
  for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? BK : Y1; c.beginPath(); c.ellipse(0, -14 + i * 5, 15 - i * 2.4, 4, 0, 0, TAU); c.fill(); }
  // 胸甲
  BSS.soft([[-18, -50], [0, -54], [18, -50], [17, -32], [10, -18], [-10, -18], [-17, -32]], lgrad(0, -54, 0, -18, [[0, Y1], [1, Y2]]));
  for (const y of [-44, -34, -24]) { c.fillStyle = BK; c.beginPath(); c.moveTo(-14, y); c.quadraticCurveTo(0, y + 4, 14, y); c.lineTo(13, y + 3.4); c.quadraticCurveTo(0, y + 7.4, -13, y + 3.4); c.fill(); }
  // 手：左手叉腰，右手握尾针枪
  brushP(qPts(-16, -46, -26, -34, -16, -24, 8), W_TAPER(7, 5.6), BK);
  const gx = 26 + a * 10, gy = -38 - a * 6; brushP(qPts(16, -46, 26, -44, gx - 4, gy, 8), W_TAPER(7, 5.6), BK);
  BSS.haft(gx - 20, gy + 34, gx + 12, gy - 30, 2.4, '#6a4a1c'); c.fillStyle = Y1; for (const u of [.3, .55]) { c.fillRect(gx - 20 + 32 * u - 2, gy + 34 - 64 * u - 1, 4, 2.6); }
  c.fillStyle = BK; c.beginPath(); c.moveTo(gx + 10, gy - 26); c.quadraticCurveTo(gx + 20, gy - 40, gx + 16, gy - 52); c.quadraticCurveTo(gx + 14, gy - 40, gx + 6, gy - 30); c.closePath(); c.fill(); c.fillStyle = '#f0e8d0'; c.beginPath(); c.moveTo(gx + 15, gy - 46); c.lineTo(gx + 16.6, gy - 54); c.lineTo(gx + 13, gy - 47); c.fill();
  // 两个蜂首：一左一右
  const head = (x, y, sd) => { for (const k of [-1, 1]) brushP(cPts(x + k * 2, y - 7, x + k * 4 + sd * 4, y - 16, x + k * 8 + sd * 6, y - 20, x + k * 10 + sd * 10, y - 22 + Math.sin(t * 3 + k) * 2, 8), W_TAPER(1.4, .6), BK);
    c.fillStyle = BK; c.beginPath(); c.ellipse(x, y, 8, 10, 0, 0, TAU); c.fill(); c.fillStyle = Y2; c.beginPath(); c.moveTo(x - 4, y + 2); c.lineTo(x + 4, y + 2); c.lineTo(x, y + 9); c.closePath(); c.fill();
    for (const k of [-1, 1]) { c.fillStyle = s.st ? '#666' : FX(s, '#6a0c06', '#c06050'); c.beginPath(); c.ellipse(x + k * 4.4, y - 3, 4, 6, k * .3, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,120,80,.35)'; c.lineWidth = .5; for (let q = -4; q <= 4; q += 2) { c.beginPath(); c.moveTo(x + k * 4.4 - 3, y - 3 + q); c.lineTo(x + k * 4.4 + 3, y - 3 + q); c.stroke(); } c.fillStyle = 'rgba(255,200,160,.6)'; c.beginPath(); c.arc(x + k * 3.6 - 1, y - 6, 1.1, 0, TAU); c.fill(); }
    c.fillStyle = BK; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * 1.6, y + 7); c.quadraticCurveTo(x + k * 7, y + 10, x + k * 3, y + 15 + a * 1.4); c.lineTo(x + k * 1.6, y + 11); c.closePath(); c.fill(); } };
  head(-9, -62 + sw * .4, -1); head(11, -64 - sw * .4, 1);
  c.restore();
  // 蜂：一圈，绕着飞
  for (let i = 0; i < 7; i++) { const an = t * 1.6 + i / 7 * TAU, x = Math.cos(an) * (40 + (i % 3) * 6), y = -30 + Math.sin(an) * 22 + (i % 2) * 6; c.fillStyle = BK; c.beginPath(); c.ellipse(x, y, 2.8, 1.8, 0, 0, TAU); c.fill(); c.fillStyle = Y1; c.fillRect(x - .8, y - 1.6, 1.4, 3.2); c.fillStyle = 'rgba(230,246,250,.75)'; c.beginPath(); c.ellipse(x - .6, y - 2.6, 2, 1.1, -.5, 0, TAU); c.fill(); }
  if (s.st) stunStars(2, -80, t);
};

/* ----- 凿齿：齿如凿，长五六尺，持盾（羿与凿齿战于寿华之野）。 -----
   个子极大的野人，兽头獠牙：两根凿子一样的长牙从下颌往上戳出来；披兽皮，左手一面犀皮盾，右手一柄石锤。 */
ART.zaochi = (s, t) => {
  const a = s.atk || 0, sw = Math.sin(t * 1.8) * 1, SK = FX(s, '#6a4a3a', '#d09080'), SK2 = FX(s, '#3e2a20', '#a07060'), FR = FX(s, '#8a6a3a', '#d0a080'), FR2 = FX(s, '#4a341a', '#a07a60'), TT = '#f2ead6';
  shadow(0, 30, 46, 6.5, .3);
  glow(0, -26, 64, 'rgba(160,90,40,.22)');
  c.save(); c.translate(a * 6, 0);
  // 腿：粗，赤脚
  for (const [x0, px, col] of [[-6, -16, SK2], [8, 16, SK]]) { brushP(qPts(x0, 2, (x0 + px) / 2, 16, px, 27, 10), W_TAPER(14, 10), col); c.fillStyle = col; c.beginPath(); c.ellipse(px + 3, 28.6, 9, 3.2, 0, 0, TAU); c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = TT; c.beginPath(); c.arc(px + 8 + i * 1.2, 28 + i * .8, 1, 0, TAU); c.fill(); } }
  // 兽皮裙：参差的边
  BSS.poly([[-20, -12], [20, -12], [22, 4], [16, 10], [12, 4], [6, 12], [0, 5], [-6, 12], [-12, 4], [-18, 10], [-22, 2]], lgrad(0, -12, 0, 12, [[0, FR], [1, FR2]]));
  for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(40,24,10,.5)'; c.beginPath(); c.ellipse(-14 + i * 6, -4 + (i % 2) * 4, 2, 1.4, 0, 0, TAU); c.fill(); }
  // 身子：又宽又厚，驼着背往前
  BSS.soft([[-24, -48], [-4, -58], [20, -56], [30, -42], [24, -22], [16, -10], [-16, -10], [-26, -26]], lgrad(-20, -58, 20, -10, [[0, SK], [1, SK2]]));
  c.strokeStyle = 'rgba(20,10,6,.4)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-10, -34); c.quadraticCurveTo(0, -28, 10, -34); c.moveTo(-6, -22); c.quadraticCurveTo(2, -20, 10, -22); c.stroke();
  // 肩上的兽皮，一条斜带
  BSS.soft([[-26, -50], [-10, -58], [2, -54], [-6, -44], [-20, -38]], FR); brushP([[-14, -52], [18, -14]], () => 3.4, FR2);
  // 左手：犀皮大盾，立在身前
  brushP(qPts(-22, -46, -32, -32, -28, -20, 8), W_TAPER(11, 9), SK2);
  const sx = -30, sy = -14 - a * 3; c.fillStyle = BSS.ink; rrect(c, sx - 15, sy - 26, 30, 48, 8); c.fill(); c.fillStyle = lgrad(sx - 14, sy - 26, sx + 14, sy + 22, [[0, FX(s, '#8a6a4a', '#d0b090')], [1, FX(s, '#3a2a1a', '#806050')]]); rrect(c, sx - 13, sy - 24, 26, 44, 7); c.fill();
  c.strokeStyle = 'rgba(232,200,96,.7)'; c.lineWidth = 1; rrect(c, sx - 10, sy - 21, 20, 38, 5); c.stroke();
  for (const y of [-14, 0, 12]) { c.fillStyle = '#c8bca0'; c.beginPath(); c.arc(sx, sy + y, 2.4, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(200,40,28,.85)'; c.beginPath(); c.moveTo(sx - 6, sy - 8); c.lineTo(sx, sy - 16); c.lineTo(sx + 6, sy - 8); c.lineTo(sx, sy - 2); c.closePath(); c.fill();
  // 右手：石锤，举起来，出招砸下
  const hx = 32 + a * 8, hy = -62 + a * 28; brushP(qPts(22, -48, 34, -56 + a * 10, hx, hy, 8), W_TAPER(12, 9), SK);
  c.save(); c.translate(hx, hy); c.rotate(-.35 + a * 1.4); BSS.haft(0, 14, 0, -30, 3.4, '#6a4a2a'); for (const y of [-20, -8]) { c.fillStyle = FR2; c.fillRect(-2.6, y, 5.2, 3); }
  BSS.soft([[-12, -40], [0, -46], [14, -40], [16, -28], [2, -24], [-12, -28]], lgrad(-12, -46, 14, -24, [[0, '#9a968a'], [1, '#4a4842']])); c.strokeStyle = 'rgba(30,28,24,.6)'; c.lineWidth = .9; c.beginPath(); c.moveTo(-6, -40); c.lineTo(-2, -32); c.lineTo(6, -36); c.stroke(); c.restore();
  c.fillStyle = SK; c.beginPath(); c.arc(hx, hy, 5.4, 0, TAU); c.fill();
  // 头：兽头，粗眉，乱鬃；两根凿牙从下颌往上戳出来
  const ax = 14, ay = -60 + sw * .4;
  for (let i = 0; i < 10; i++) tuft(ax - 6 + i * .6, ay - 6 + i * 1.2, Math.PI + 1.3 - i * .22 + Math.sin(t * 2 + i) * .06, 14 + (i % 3) * 4, 4.4, i % 2 ? FR2 : '#2a1c10', .25);
  c.fillStyle = SK2; c.beginPath(); c.ellipse(ax, ay, 11, 10, 0, 0, TAU); c.fill();
  c.fillStyle = lgrad(ax - 8, ay - 8, ax + 12, ay + 8, [[0, SK], [1, SK2]]); c.beginPath(); c.moveTo(ax - 8, ay - 6); c.quadraticCurveTo(ax + 6, ay - 12, ax + 16, ay - 2); c.quadraticCurveTo(ax + 18, ay + 6, ax + 12, ay + 9); c.quadraticCurveTo(ax, ay + 12, ax - 8, ay + 6); c.closePath(); c.fill();
  c.fillStyle = '#1a0c06'; c.beginPath(); c.moveTo(ax + 2, ay + 3); c.quadraticCurveTo(ax + 10, ay + 5 + a * 2, ax + 17, ay + 2); c.lineTo(ax + 15, ay + 8 + a * 2); c.quadraticCurveTo(ax + 8, ay + 10 + a * 2, ax + 2, ay + 7); c.fill();
  // 凿牙：两根长牙从上颌往下、往前戳出来，方头像凿子
  for (const [x0, L, an] of [[ax + 8, 22, .5], [ax + 13, 19, .35]]) { c.save(); c.translate(x0, ay + 5); c.rotate(-an); c.fillStyle = '#4a3a24'; c.fillRect(-2.6, 0, 5.4, L + 1); c.fillStyle = lgrad(-2, 0, 2.4, 0, [[0, '#d8ccb0'], [.5, TT], [1, '#b0a488']]); c.fillRect(-1.9, 0, 4, L); c.fillStyle = '#8a8070'; c.fillRect(-1.9, L - 2.4, 4, 2.4); c.restore(); }
  c.fillStyle = '#1a0c06'; c.fillRect(ax - 1, ay - 6, 11, 2.4);
  if (s.st) { c.strokeStyle = '#888'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(ax, ay - 2); c.lineTo(ax + 6, ay - 2); c.stroke(); } else { glow(ax + 4, ay - 2, 5, 'rgba(255,120,40,.5)'); eyeAlmond(ax + 4, ay - 2.4, 3, 1.8, -.15, '#f4a030', '#1a0a06'); }
  c.restore();
  if (s.st) stunStars(14, -78, t);
};

// 卡面取景：这几只个子都大，拉近一点、往上提
Object.assign(ART_FRAME, { xingtian: [0, -18, .86], chiyou: [4, -30, .8], gonggong: [-4, -22, .9], erfu: [0, -22, .92], bingyi: [0, -24, .9], jiaochong: [0, -26, .92], zaochi: [-2, -22, .92] });
