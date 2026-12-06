/* ================= 首领（六个）和人物小像 ================= */
const ARTB = {};

/* ----- 猾褢：其状如人而彘鬣，穴居而冬蛰，其音如斫木 ----- */
ARTB.huahuai = (s, t) => {
  const D = FX(s, '#231a14', '#5a1a12'), M = FX(s, '#5a4636', '#9a3020'), Lt = '#8a7058', a = s.atk || 0, br = Math.sin(t * 1.8) * 1.2;
  shadow(0, 30, 44, 7);
  if (s.burrow) { // 钻进洞里：一个土包，鬃毛和眼睛露在外面
    c.fillStyle = lgrad(0, -10, 0, 32, [[0, '#7a6448'], [1, '#4a3a2a']]); c.beginPath(); c.moveTo(-46, 30); c.quadraticCurveTo(-30, -8, 0, -12); c.quadraticCurveTo(30, -8, 46, 30); c.closePath(); c.fill();
    for (let i = 0; i < 14; i++) { const x = -26 + i * 4, y = -8 + Math.abs(i - 7) * 1.4; tuft(x, y, -1.57 + (i - 7) * .07 + Math.sin(t * 3 + i) * .05, 12 + (i % 3) * 3, 3, D, .1); }
    for (const x of [-8, 8]) { glow(x, 4, 8, 'rgba(240,160,60,.6)'); c.fillStyle = '#f0b040'; c.beginPath(); c.ellipse(x, 4, 3, 1.6, 0, 0, TAU); c.fill(); }
    for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(60,45,30,.6)'; c.beginPath(); c.arc(-40 + i * 16, 28 - (i % 2) * 3, 3 + i % 3, 0, TAU); c.fill(); }
    return;
  }
  // 远侧手臂：垂下，拳头着地
  brushP(qPts(10, -24 + br, 24, -6, 22 + a * 6, 26, 10), W_TAPER(11, 8), D); c.fillStyle = D; c.beginPath(); c.ellipse(23 + a * 6, 27, 7, 5, 0, 0, TAU); c.fill();
  // 腿：弓着
  brushP(qPts(-16, 10, -24, 20, -18, 30, 10), W_TAPER(14, 9), D); brushP(qPts(2, 10, 8, 20, 4, 30, 10), W_TAPER(14, 9), M);
  for (const x of [-16, 6]) { c.fillStyle = '#1a120c'; c.beginPath(); c.ellipse(x, 30.5, 8, 3, 0, 0, TAU); c.fill(); }
  // 身子：人的体态，驼背，壮
  blob([-28, 12, -32, -10, -18, -34 + br, 2, -38 + br, 18, -30, 22, -12, 16, 8, 6, 16, -14, 18, -28, 12], lgrad(0, -38, 0, 18, [[0, D], [.5, M], [1, Lt]]));
  // 彘鬣：从头顶到背一溜猪鬃
  for (let i = 0; i < 20; i++) { const u = i / 19, x = -24 + u * 44, y = -20 - Math.sin(u * Math.PI * .85 + .15) * 18 + br, an = -2.4 + u * 1.2 + Math.sin(t * 4 + i) * .05; tuft(x, y, an, 12 + (i % 3) * 4, 3.4, D, .12); }
  // 头：人脸，猪鼻，獠牙
  const hx = 24 + a * 5, hy = -32 + br;
  c.fillStyle = lgrad(hx, hy - 12, hx, hy + 12, [[0, '#7a6450'], [1, '#5a4636']]); c.beginPath(); c.ellipse(hx, hy, 12, 13, .1, 0, TAU); c.fill();
  c.fillStyle = '#b88a74'; c.beginPath(); c.ellipse(hx + 10, hy + 4, 5, 6, 0, 0, TAU); c.fill(); c.fillStyle = '#3a2420'; c.beginPath(); c.ellipse(hx + 11.5, hy + 2, 1, 1.5, 0, 0, TAU); c.ellipse(hx + 11.5, hy + 6, 1, 1.5, 0, 0, TAU); c.fill();
  c.fillStyle = '#efe6d3'; c.beginPath(); c.moveTo(hx + 4, hy + 10); c.quadraticCurveTo(hx + 9, hy + 6, hx + 8, hy + 1); c.lineTo(hx + 6, hy + 8); c.fill();
  eyeAlmond(hx + 3, hy - 4, 3.2, 1.8, -.15, s.st ? '#d8d0c0' : '#e8a030', '#140e0c'); brushP(qPts(hx - 2, hy - 8, hx + 3, hy - 10, hx + 8, hy - 7, 6), W_LEAF(3), D);
  // 近侧手臂：举着石斧（其音如斫木）
  const ax = lerp(36, 52, a), ay = lerp(-54, -20, a);
  brushP(qPts(10, -26 + br, 30, -42 + a * 10, ax, ay + 10, 10), W_TAPER(12, 9), M);
  c.save(); c.translate(ax, ay); c.rotate(-.5 + a * 1.4); c.fillStyle = '#5a3a24'; c.fillRect(-2, -4, 4, 26); c.fillStyle = lgrad(-10, -12, 10, 2, [[0, '#9a958a'], [1, '#55504a']]); c.beginPath(); c.moveTo(-3, -12); c.lineTo(12, -16); c.quadraticCurveTo(16, -8, 12, 0); c.lineTo(-3, -2); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); c.restore();
  if (s.st) stunStars(hx, hy - 24, t);
};

/* ----- 鼓：钟山之子，人面龙身；死后化为鵕鸟 ----- */
ARTB.gu = (s, t) => {
  const a = s.atk || 0;
  if (s.phase === 2) { // 鵕鸟：状如鸱，赤足直喙，黄文白首
    const D = FX(s, '#4a3214', '#5a1a12'), M = FX(s, '#b8902a', '#c05a30'), fl = Math.sin(t * 6);
    shadow(0, 30, 30, 5, .15); c.save(); c.translate(0, -10 + Math.sin(t * 3) * 3);
    wing(-6, -10, fl * .8 + a, 1.2, D, M, '#f0d080', -.1);
    for (let i = 0; i < 6; i++) brushP(qPts(-14, 4, -26, 6 + i, -38, 4 + i * 3, 8), W_PLUME(7), i % 2 ? D : M);
    c.strokeStyle = '#c8402a'; c.lineWidth = 2.6; c.lineCap = 'round'; for (const x of [-4, 6]) { c.beginPath(); c.moveTo(x, 12); c.lineTo(x + 2, 22); c.moveTo(x + 2, 22); c.lineTo(x + 7, 24); c.moveTo(x + 2, 22); c.lineTo(x - 2, 25); c.stroke(); }
    blob([-18, 4, -18, -12, -2, -20, 14, -16, 20, -6, 18, 8, 6, 14, -8, 14, -18, 4], lgrad(0, -20, 0, 14, [[0, M], [1, '#e8c870']]));
    for (let i = 0; i < 10; i++) { const x = -10 + (i % 4) * 6, y = -8 + Math.floor(i / 4) * 6; brushP(qPts(x, y, x + 2, y + 2, x + 4, y, 4), W_LEAF(1.8), 'rgba(80,50,10,.7)'); }
    const hx = 20 + a * 4, hy = -18; c.fillStyle = '#f4efe4'; c.beginPath(); c.arc(hx, hy, 9, 0, TAU); c.fill(); c.strokeStyle = 'rgba(28,25,21,.4)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#2a2218'; c.beginPath(); c.moveTo(hx + 7, hy - 1); c.lineTo(hx + 20, hy + 1); c.lineTo(hx + 7, hy + 3); c.fill();
    eyeRound(hx + 2, hy - 2, 3, s.st ? '#d8d0c0' : '#f0a020'); for (const k of [-1, 1]) brushP(qPts(hx - 4, hy - 7, hx - 8, hy - 12 + k, hx - 12, hy - 16 + k * 2, 5), W_TAPER(2.4, .3), D);
    wing(0, -10, fl * .7 + a, 1.05, D, M, '#f0d080', .2); c.restore();
    for (let i = 0; i < 5; i++) { const x = -40 + i * 20 + Math.sin(t + i) * 4; c.fillStyle = 'rgba(232,134,46,.25)'; c.beginPath(); c.arc(x, 28, 3, 0, TAU); c.fill(); }
    if (s.st) stunStars(20, -46, t); return;
  }
  // 龙身：青黑长身盘曲，人面
  const D = FX(s, '#14221e', '#5a1a12'), M = FX(s, '#2f5a4e', '#9a3020'), Lt = '#7aa290', wv = Math.sin(t * 2);
  shadow(0, 30, 52, 7);
  const P = cPts(-64, 22, -40, -30 + wv * 6, -10, 40 - wv * 6, 18, -14, 26);
  brushP(P, u => 22 - u * 6 - (u < .08 ? (0.08 - u) * 120 : 0), lgrad(-64, 0, 20, 0, [[0, D], [.5, M], [1, D]]));
  for (let i = 2; i < 25; i += 2) { const [x, y] = P[i]; c.strokeStyle = 'rgba(200,230,210,.35)'; c.lineWidth = .9; c.beginPath(); c.arc(x, y, 5, 0, Math.PI); c.stroke(); }
  for (let i = 3; i < 24; i += 2) { const [x, y] = P[i]; tuft(x, y - 9, -1.57 + Math.sin(i) * .3, 8, 3, D, .1); }
  // 龙爪
  for (const i of [8, 18]) { const [x, y] = P[i]; brushP(qPts(x, y + 6, x + 6, y + 14, x + 4, y + 22, 6), W_TAPER(6, 4), D); claws(x + 4, y + 22, .9); }
  // 人面：冷峻，长须
  const hx = 26 + a * 6, hy = -22;
  for (let i = 0; i < 8; i++) { const an = -2.8 + i * .35; tuft(hx - 2 + Math.cos(an) * 9, hy + Math.sin(an) * 10, an, 10, 3.4, D, .15); }
  c.fillStyle = lgrad(hx, hy - 10, hx, hy + 12, [[0, '#d8c6a4'], [1, '#a8957a']]); c.beginPath(); c.ellipse(hx + 2, hy, 9, 11, 0, 0, TAU); c.fill();
  // 龙角
  for (const dx of [-4, 4]) { c.fillStyle = '#c8b890'; c.beginPath(); c.moveTo(hx + dx - 2, hy - 9); c.quadraticCurveTo(hx + dx - 8, hy - 22, hx + dx - 16, hy - 26); c.quadraticCurveTo(hx + dx - 6, hy - 18, hx + dx + 2, hy - 9); c.fill(); }
  brushP(qPts(hx - 3, hy - 4, hx + 1, hy - 6, hx + 5, hy - 4, 5), W_LEAF(2.2), D); brushP(qPts(hx + 5, hy - 4, hx + 8, hy - 6, hx + 11, hy - 4, 5), W_LEAF(2), D);
  eyeAlmond(hx + 1, hy - 1, 2, 1.1, 0, s.st ? '#d8d0c0' : '#40a090', '#0a1a14'); eyeAlmond(hx + 8, hy - 1, 1.8, 1, 0, s.st ? '#d8d0c0' : '#40a090', '#0a1a14');
  for (let i = 0; i < 4; i++) brushP(qPts(hx + i * 2.4, hy + 7, hx - 2 + i * 2.6, hy + 16, hx - 6 + i * 3, hy + 24 + (i % 2) * 3, 6), W_TAPER(1.8, .3), D);
  if (s.st) stunStars(hx, hy - 30, t);
};

/* ----- 狍鸮：羊身人面，其目在腋下，虎齿人爪，其音如婴儿 ----- */
ARTB.paoxiao = (s, t) => {
  const D = FX(s, '#5a5040', '#5a1a12'), M = FX(s, '#cfc4ac', '#e09a80'), Lt = '#f2ebdc', a = s.atk || 0, br = Math.sin(t * 2) * 1;
  shadow(0, 30, 44, 7);
  // 远侧腿：羊腿
  hoofLeg(16, 6, 18, 18, 17, 30, 7, D, '#2a221a'); hoofLeg(-28, 6, -30, 18, -29, 30, 7, D, '#2a221a');
  // 羊身：卷毛
  blob([-40, 0, -40, -16, -22, -24 + br, 0, -24 + br, 20, -22, 30, -10, 28, 6, 16, 12, -6, 12, -30, 12, -40, 0], lgrad(0, -24, 0, 12, [[0, Lt], [.6, M], [1, '#a89a80']]));
  for (let i = 0; i < 27; i++) { const x = -34 + (i % 9) * 7.5 + (Math.floor(i / 9) % 2) * 3, y = -16 + Math.floor(i / 9) * 9 + br; c.fillStyle = 'rgba(150,135,105,.35)'; c.beginPath(); c.arc(x + 1, y + 1.5, 4, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,252,244,.7)'; c.beginPath(); c.arc(x - .5, y - .5, 3, 0, TAU); c.fill(); }
  // 腋下的眼睛
  glow(18, 4, 7, 'rgba(240,80,40,.35)'); eyeAlmond(18, 4, 3.4, 2, 0, s.st ? '#d8d0c0' : '#e03a2a', '#140e0c', true);
  // 近侧：人爪（像手）
  brushP(qPts(22, 6, 30, 16, 30 + a * 8, 26, 8), W_TAPER(8, 5), M);
  c.fillStyle = '#d8c0a0'; c.beginPath(); c.ellipse(31 + a * 8, 27, 5, 3.4, 0, 0, TAU); c.fill(); for (let k = 0; k < 4; k++) { c.strokeStyle = '#b8a080'; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(29 + a * 8 + k * 2, 28); c.lineTo(30 + a * 8 + k * 2.6, 31); c.stroke(); }
  hoofLeg(-22, 8, -26, 18, -24, 30, 8, M, '#2a221a');
  // 人面：没有眼睛，只有一张长满虎齿的大嘴
  const hx = 34 + a * 4, hy = -24 + br;
  for (const sd of [-1, 1]) { c.strokeStyle = '#8a7a5a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(hx - 4 + sd * 4, hy - 10, 7, Math.PI * 1.1, Math.PI * 2.2); c.stroke(); }
  c.fillStyle = lgrad(hx, hy - 12, hx, hy + 14, [[0, '#e6d4b4'], [1, '#c0a888']]); c.beginPath(); c.ellipse(hx + 2, hy, 11, 13, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(150,120,90,.35)'; c.beginPath(); c.ellipse(hx + 1, hy - 4, 7, 2, 0, 0, TAU); c.fill(); // 本该长眼睛的地方，平的
  const op = 4 + a * 6 + Math.sin(t * 3) * 1.5; c.fillStyle = '#3a0a08'; c.beginPath(); c.ellipse(hx + 3, hy + 5, 7, op, 0, 0, TAU); c.fill();
  c.fillStyle = '#f4ecd9'; for (let k = 0; k < 6; k++) { const x = hx - 3 + k * 2.4; c.beginPath(); c.moveTo(x, hy + 5 - op + 1); c.lineTo(x + 1.2, hy + 5 - op + 4.5); c.lineTo(x + 2.4, hy + 5 - op + 1); c.fill(); c.beginPath(); c.moveTo(x, hy + 5 + op - 1); c.lineTo(x + 1.2, hy + 5 + op - 4.5); c.lineTo(x + 2.4, hy + 5 + op - 1); c.fill(); }
  if (a > 0) { c.strokeStyle = `rgba(28,25,21,${.5 * a})`; c.lineWidth = 1.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(hx + 14, hy + 5, 6 + i * 6, -.7, .7); c.stroke(); } }
  if (s.st) stunStars(hx, hy - 26, t);
};

/* ----- 蜚：如牛而白首，一目而蛇尾，见则天下大疫 ----- */
ARTB.fei = (s, t) => {
  const D = FX(s, '#262a22', '#5a1a12'), M = FX(s, '#4a5040', '#9a3020'), Lt = '#7a8070', a = s.atk || 0, br = Math.sin(t * 1.6) * 1;
  shadow(0, 30, 46, 7);
  // 疫气
  for (let i = 0; i < 7; i++) { const ph = (t * .3 + i * .143) % 1, x = -40 + i * 13 + Math.sin(t + i) * 6, y = 20 - ph * 50; c.fillStyle = `rgba(110,150,60,${.25 * (1 - ph)})`; c.beginPath(); c.arc(x, y, 8 + ph * 10, 0, TAU); c.fill(); }
  // 蛇尾
  const tp = cPts(-38, -4, -56, -6, -62, 14 + Math.sin(t * 2) * 4, -50, 24, 16); brushP(tp, W_TAPER(8, 2), lgrad(-38, 0, -50, 24, [[0, M], [1, D]]));
  c.fillStyle = D; c.beginPath(); c.ellipse(tp[16][0] + 3, tp[16][1], 4, 2.6, .3, 0, TAU); c.fill();
  hoofLeg(18, 6, 20, 18, 19, 30, 9, D, '#141410'); hoofLeg(-28, 6, -30, 18, -29, 30, 10, D, '#141410');
  blob([-42, -2, -42, -16, -22, -24 + br, 0, -24 + br, 20, -26, 32, -16, 32, 0, 26, 10, 8, 12, -16, 12, -36, 10, -42, -2], lgrad(0, -26, 0, 12, [[0, D], [.55, M], [1, Lt]]));
  for (let i = 0; i < 8; i++) { const x = -30 + i * 8; c.fillStyle = 'rgba(20,22,16,.5)'; c.beginPath(); c.ellipse(x, -10 + (i % 2) * 6, 4, 2.6, .3, 0, TAU); c.fill(); }
  hoofLeg(24, 8, 28, 18, 27 + a * 6, 30, 10, M, '#141410'); hoofLeg(-24, 8, -28, 18, -26, 30, 11, M, '#141410');
  // 白首，一只眼
  const hx = 38 + a * 6, hy = -12 + br;
  for (const sd of [-1, 1]) { c.fillStyle = '#b8b0a0'; c.beginPath(); c.moveTo(hx - 4 + sd * 3, hy - 10); c.quadraticCurveTo(hx - 6 + sd * 6, hy - 24, hx + 4 + sd * 4, hy - 28); c.quadraticCurveTo(hx + sd * 3, hy - 18, hx + 2 + sd * 2, hy - 10); c.fill(); }
  blob([hx - 10, hy - 10, hx, hy - 14, hx + 12, hy - 8, hx + 18, hy + 2, hx + 18, hy + 10, hx + 8, hy + 14, hx - 4, hy + 12, hx - 12, hy + 4, hx - 12, hy - 4, hx - 10, hy - 10], lgrad(hx, hy - 14, hx, hy + 14, [[0, '#f6f2ea'], [1, '#c8c0b0']]));
  glow(hx + 4, hy - 2, 10, 'rgba(160,220,80,.5)'); eyeRound(hx + 4, hy - 2, 4.4, s.st ? '#d8d0c0' : '#b8e050', '#2a2a1a');
  c.fillStyle = '#3a3a30'; c.beginPath(); c.ellipse(hx + 16, hy + 7, 2, 1.5, 0, 0, TAU); c.fill();
  if (s.st) stunStars(hx, hy - 32, t);
};

/* ----- 九凤：九首人面鸟身 ----- */
ARTB.jiufeng = (s, t) => {
  const D = FX(s, '#4a1a10', '#6a1a12'), M = FX(s, '#b8452a', '#d04a30'), GD = '#e0a83a', a = s.atk || 0, fl = Math.sin(t * 3) * .5;
  shadow(0, 30, 40, 6);
  wing(-6, -6, fl + .2 + a, 1.25, D, M, GD, -.15);
  for (let i = 0; i < 7; i++) { const w = Math.sin(t * 2 + i) * 4; brushP(cPts(-16, 8, -30, 10 + i * 2, -44, 6 + i * 4 + w, -58 - i * 2, 4 + i * 6 + w, 14), W_PLUME(7), lgrad(-16, 8, -58, 20, [[0, M], [1, GD]])); }
  birdLeg(-4, 16, -6, 24, -4, 30, '#6a3a1a', 3); birdLeg(8, 16, 10, 24, 11, 30, '#7a4a20', 3);
  blob([-22, 8, -22, -8, -6, -16, 12, -14, 22, -6, 22, 8, 12, 18, -4, 20, -16, 18, -22, 8], lgrad(0, -16, 0, 20, [[0, M], [.6, '#d8763a'], [1, GD]]));
  // 九个头：脖子从胸前扇开，每个头一张人脸
  for (let i = 0; i < 9; i++) {
    const an = -2.2 + i * .26 + Math.sin(t * 2.4 + i * .9) * .06, L = 28 + (i % 3) * 6 + a * 4, bx = 12, by = -10;
    const ex = bx + Math.cos(an) * L + 10, ey = by + Math.sin(an) * L * .9 - 6;
    brushP(qPts(bx, by, bx + Math.cos(an) * L * .5 + 6, by + Math.sin(an) * L * .5, ex, ey, 10), W_TAPER(6, 3.4), lgrad(bx, by, ex, ey, [[0, M], [1, '#d8763a']]));
    c.fillStyle = '#e2cfae'; c.beginPath(); c.ellipse(ex + 1, ey, 4.4, 5, 0, 0, TAU); c.fill();
    brushP(qPts(ex - 3, ey - 4, ex, ey - 7, ex + 3, ey - 4, 5), W_TAPER(1.8, .4), D);
    c.fillStyle = s.st ? '#888' : '#1a1210'; c.beginPath(); c.arc(ex + 2, ey - 1, .9, 0, TAU); c.fill();
    c.fillStyle = '#8a2a20'; c.beginPath(); c.ellipse(ex + 2, ey + 2.5, 1.4, .8 + a, 0, 0, TAU); c.fill();
  }
  wing(0, -6, fl * .7 + a, 1.1, D, M, GD, .2);
  if (s.st) stunStars(20, -50, t, 3, 20);
};

/* ----- 共工：人面蛇身，朱发；怒而触不周之山 ----- */
ARTB.gonggong = (s, t) => {
  const D = FX(s, '#0e1e22', '#5a1a12'), M = FX(s, '#1f4a52', '#9a3020'), Lt = '#5a8a90', a = s.atk || 0, wv = Math.sin(t * 1.8), ph = s.phase || 1;
  // 浪
  for (let i = 0; i < 3; i++) { c.fillStyle = `rgba(40,90,110,${.25 - i * .06})`; c.beginPath(); c.moveTo(-70, 32); for (let x = -70; x <= 70; x += 6) c.lineTo(x, 26 - i * 5 + Math.sin(x * .12 + t * 2 + i) * 3); c.lineTo(70, 32); c.fill(); }
  // 蛇身：从水里盘上来
  const P = cPts(-60, 26, -70, -20 + wv * 4, -10, 30 - wv * 4, 6, -20, 28);
  brushP(P, u => 26 - u * 10, lgrad(-60, 20, 6, -20, [[0, D], [.5, M], [1, Lt]]));
  for (let i = 1; i < 27; i += 2) { const [x, y] = P[i]; c.strokeStyle = 'rgba(180,220,220,.3)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, 7, .2, Math.PI - .2); c.stroke(); }
  // 人的上身和脸
  const hx = 14 + a * 6, hy = -40;
  c.fillStyle = lgrad(hx, hy, hx, hy + 30, [[0, M], [1, D]]); c.beginPath(); c.moveTo(hx - 12, hy + 26); c.quadraticCurveTo(hx - 14, hy + 8, hx - 4, hy + 6); c.lineTo(hx + 8, hy + 6); c.quadraticCurveTo(hx + 18, hy + 10, hx + 14, hy + 28); c.fill();
  // 朱发：一大蓬红发往后飞
  for (let i = 0; i < 16; i++) { const an = -3.2 + i * .18 + Math.sin(t * 3 + i) * .08, L = 22 + (i % 4) * 6 + (ph - 1) * 6; brushP(qPts(hx - 2, hy - 6, hx - 2 + Math.cos(an) * L * .5, hy - 6 + Math.sin(an) * L * .5 - 4, hx - 2 + Math.cos(an) * L, hy - 6 + Math.sin(an) * L, 8), W_TAPER(4.4, .4), i % 2 ? '#c8402a' : '#9a2018'); }
  c.fillStyle = lgrad(hx, hy - 12, hx, hy + 10, [[0, '#d8c4a0'], [1, '#a8957a']]); c.beginPath(); c.ellipse(hx + 2, hy - 3, 9, 11, 0, 0, TAU); c.fill();
  brushP(qPts(hx - 4, hy - 7, hx, hy - 10, hx + 4, hy - 7, 5), W_LEAF(2.6), D); brushP(qPts(hx + 4, hy - 7, hx + 8, hy - 10, hx + 12, hy - 7, 5), W_LEAF(2.4), D);
  eyeAlmond(hx, hy - 4, 2.2, 1.2, .15, s.st ? '#d8d0c0' : '#e8402a', '#140e0c'); eyeAlmond(hx + 8, hy - 4, 2, 1.1, -.15, s.st ? '#d8d0c0' : '#e8402a', '#140e0c');
  c.fillStyle = '#5a1a14'; c.beginPath(); c.ellipse(hx + 4, hy + 4, 3, 1.2 + a * 2, 0, 0, TAU); c.fill();
  // 手臂：撞山的拳头
  brushP(qPts(hx + 10, hy + 10, hx + 24, hy + 4 - a * 10, hx + 30 + a * 10, hy - 6 - a * 6, 8), W_TAPER(7, 6), M); c.fillStyle = '#c8b090'; c.beginPath(); c.arc(hx + 31 + a * 10, hy - 7 - a * 6, 5, 0, TAU); c.fill();
  if (ph >= 2) glow(hx, hy, 40, ph === 3 ? 'rgba(200,60,40,.35)' : 'rgba(60,140,160,.25)');
  if (s.st) stunStars(hx, hy - 30, t, 3, 18);
};

/* ----- 人物小像：伯益、契主（对话用，半身） ----- */
const ARTP = {};
ARTP.boyi = (t) => { // 老者，高冠，长白须，捧着山海图
  c.fillStyle = lgrad(0, 0, 0, 60, [[0, '#4a5a56'], [1, '#2a3432']]); c.beginPath(); c.moveTo(-34, 60); c.quadraticCurveTo(-34, 14, 0, 10); c.quadraticCurveTo(34, 14, 34, 60); c.fill();
  c.strokeStyle = '#efe6d3'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, 12); c.lineTo(4, 40); c.moveTo(8, 12); c.lineTo(-2, 30); c.stroke();
  c.fillStyle = '#e2d0b0'; c.beginPath(); c.ellipse(0, -8, 13, 16, 0, 0, TAU); c.fill();
  c.fillStyle = '#1c1915'; c.fillRect(-10, -32, 20, 10); c.fillRect(-2, -38, 4, 8); c.fillStyle = '#c39a3a'; c.fillRect(-12, -24, 24, 3);
  brushP(qPts(-9, -12, -5, -14, -1, -12, 5), W_LEAF(2), '#8a8478'); brushP(qPts(1, -12, 5, -14, 9, -12, 5), W_LEAF(2), '#8a8478');
  c.fillStyle = '#1c1915'; c.beginPath(); c.arc(-5, -9, 1.2, 0, TAU); c.arc(5, -9, 1.2, 0, TAU); c.fill();
  for (let i = 0; i < 7; i++) brushP(qPts(-7 + i * 2.3, 0, -8 + i * 2.6, 14, -9 + i * 3, 28 + Math.sin(t * 2 + i) * 1.5, 6), W_TAPER(2.2, .4), '#f4f0e8');
  c.save(); c.translate(18, 40); c.rotate(-.2); c.fillStyle = '#e8d8a8'; c.fillRect(-14, -6, 28, 12); c.fillStyle = '#8a5a2a'; c.fillRect(-16, -7, 4, 14); c.fillRect(12, -7, 4, 14); c.restore();
};
ARTP.qizhu = (t) => { // 年轻人，束发，青衣，手里一叠符
  c.fillStyle = lgrad(0, 0, 0, 60, [[0, '#3f7f74'], [1, '#24504a']]); c.beginPath(); c.moveTo(-32, 60); c.quadraticCurveTo(-32, 14, 0, 12); c.quadraticCurveTo(32, 14, 32, 60); c.fill();
  c.strokeStyle = '#efe6d3'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, 14); c.lineTo(2, 34); c.moveTo(8, 14); c.lineTo(-1, 28); c.stroke();
  c.fillStyle = '#ecdcc0'; c.beginPath(); c.ellipse(0, -6, 12, 15, 0, 0, TAU); c.fill();
  c.fillStyle = '#1c1915'; c.beginPath(); c.ellipse(0, -16, 13, 9, 0, Math.PI, TAU); c.fill(); c.beginPath(); c.arc(0, -28, 6, 0, TAU); c.fill(); c.fillStyle = RED; c.fillRect(-6, -25, 12, 2.4);
  brushP(qPts(-8, -10, -5, -12, -1, -10, 5), W_LEAF(1.8), '#1c1915'); brushP(qPts(1, -10, 5, -12, 8, -10, 5), W_LEAF(1.8), '#1c1915');
  c.fillStyle = '#1c1915'; c.beginPath(); c.arc(-4.5, -7, 1.3, 0, TAU); c.arc(4.5, -7, 1.3, 0, TAU); c.fill();
  c.strokeStyle = '#8a4a3a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-2, 1); c.quadraticCurveTo(0, 2.5, 2, 1); c.stroke();
  for (let i = 0; i < 3; i++) { c.save(); c.translate(20 + i * 3, 40 - i * 2); c.rotate(.2 - i * .1); c.fillStyle = '#e8c96a'; c.fillRect(-4, -12, 8, 24); c.strokeStyle = '#a3241a'; c.lineWidth = .8; c.strokeRect(-3, -11, 6, 22); c.restore(); }
};
