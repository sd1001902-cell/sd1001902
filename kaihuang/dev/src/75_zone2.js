/* ================= 第二张野外地图「青岚泽」的画面，和出城选图 =================
   数据在 14_zone2.js。这里是只在浏览器里用的那一半：
   · 场景：SCENE_FN.marsh —— 一块湿绿的地皮、一张色调图（水、枫林、竹林各一片颜色）、东方的景物（竹子、枫树、芦苇、石灯、蚌壳、古祭坛）
   · 出城：能去的图不止一张时弹两张图让你点（leaveCity / showZonePick）
   · 「探路」任务走到地方就算（fieldSpots）
   画法跟 31_scene.js 一个路子：先勾深色的边，再平涂，亮面在左、暗面在右。 */
const INKC = '#0c0b0a';
/* —— 地皮：640×640 一块，四边接得上。比荒原绿、湿：苔、水洼、落叶 —— */
function bakeTileMarsh(BS) {
  const T = TILE_W, cv = mkCv(T * BS, T * KY * BS), c = cv.getContext('2d'), R = mkRng(808); c.setTransform(BS, 0, 0, BS * KY, 0, 0);
  c.fillStyle = '#213229'; c.fillRect(0, 0, T, T);
  const wrap = (x, y, r, f) => { for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) if (x + dx > -r && x + dx < T + r && y + dy > -r && y + dy < T + r) f(x + dx, y + dy) };
  for (let i = 0; i < 280; i++) { const x = R() * T, y = R() * T, r = 14 + R() * 62, col = ['rgba(70,120,74,.13)', 'rgba(8,22,24,.2)', 'rgba(108,128,62,.09)', 'rgba(40,96,84,.12)', 'rgba(18,44,36,.18)'][i % 5], rot = R() * PI, k = .5 + R() * .5; wrap(x, y, r, (X, Y) => { c.fillStyle = col; c.beginPath(); c.ellipse(X, Y, r, r * k, rot, 0, TAU); c.fill() }) }
  // 水洼：深色的一小片，上沿一道亮边
  for (let i = 0; i < 16; i++) { const x = R() * T, y = R() * T, r = 12 + R() * 22, k = .45 + R() * .25, rot = (R() - .5) * .8; wrap(x, y, r + 4, (X, Y) => { c.fillStyle = 'rgba(10,30,36,.62)'; c.beginPath(); c.ellipse(X, Y, r, r * k, rot, 0, TAU); c.fill(); c.strokeStyle = 'rgba(150,210,210,.2)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(X, Y, r * .82, r * k * .78, rot, PI * 1.1, PI * 1.75); c.stroke(); c.strokeStyle = 'rgba(96,150,110,.3)'; c.lineWidth = 1; c.beginPath(); c.ellipse(X, Y, r, r * k, rot, 0, TAU); c.stroke() }) }
  c.lineCap = 'round';
  for (let i = 0; i < 44; i++) { const x = R() * T, y = R() * T, r = 2 + R() * 4.5, rot = R(); wrap(x, y, 10, (X, Y) => { c.fillStyle = 'rgba(0,0,0,.36)'; c.beginPath(); c.ellipse(X + 1.5, Y + 2, r * 1.2, r * .9, 0, 0, TAU); c.fill(); c.fillStyle = '#44524a'; c.beginPath(); c.ellipse(X, Y, r, r * .8, rot, 0, TAU); c.fill(); c.fillStyle = 'rgba(110,160,110,.3)'; c.beginPath(); c.ellipse(X - r * .2, Y - r * .3, r * .6, r * .35, 0, 0, TAU); c.fill() }) }
  // 草：比荒原密、亮
  for (let i = 0; i < 420; i++) { const x = R() * T, y = R() * T, g1 = 60 + R() * 40 | 0, g2 = 118 + R() * 44 | 0, hs = [R(), R(), R()]; wrap(x, y, 18, (X, Y) => { c.strokeStyle = 'rgba(' + g1 + ',' + g2 + ',72,.62)'; c.lineWidth = 1.1; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(X + k * 2, Y); c.lineTo(X + k * 5, Y - 8 - hs[k + 1] * 10); c.stroke() } }) }
  // 落叶和小白花
  for (let i = 0; i < 46; i++) { const x = R() * T, y = R() * T, rot = R() * PI, col = ['rgba(200,96,48,.55)', 'rgba(216,150,60,.5)', 'rgba(168,60,40,.5)'][i % 3]; wrap(x, y, 6, (X, Y) => { c.fillStyle = col; c.beginPath(); c.ellipse(X, Y, 3.2, 1.6, rot, 0, TAU); c.fill() }) }
  for (let i = 0; i < 30; i++) { const x = R() * T, y = R() * T; wrap(x, y, 4, (X, Y) => { c.fillStyle = 'rgba(236,240,224,.6)'; c.beginPath(); c.arc(X, Y, 1.3, 0, TAU); c.fill() }) }
  return cv;
}
/* —— 色调图：哪片是芦苇、哪片是水、枫林、竹林，路和河往哪走 —— */
function bakeTintMarsh(Z) {
  const K = .1, cv = mkCv(Z.w * K, Z.h * KY * K), c = cv.getContext('2d'); c.setTransform(K, 0, 0, K * KY, Z.w / 2 * K, Z.h / 2 * KY * K);
  const blob = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, r * .15, x, y, r); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(.6, 'rgba(' + col + ',' + a * .6 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2) };
  const AC = { reedW: '150,150,70', reedE: '150,150,70', shoal: '40,120,136', deer: '190,92,44', bamboo: '10,60,44', pearl: '60,120,200', snake: '104,56,96' };
  for (const A of Z.areas) blob(A.x, A.y, A.r * 1.5, AC[A.id] || '60,100,70', A.id === 'bamboo' ? .62 : .5);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const line = (pts, w, col, als) => { for (const [k, al] of als) { c.strokeStyle = 'rgba(' + col + ',' + al + ')'; c.lineWidth = w * k; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke() } };
  // 一条河从北边的祭坛流下来，过浅滩，往南出图；西北角的湾子是一片水
  const al = Z.spots.altar; line([[al[0], al[1] + 60], [-120, -760], [60, -380], [-60, 60], [20, 420], [0, 760], [0, Z.h / 2]], 90, '36,120,150', [[2.2, .1], [1.4, .18], [.8, .3]]);
  blob(-1050, -980, 520, '40,110,190', .5); blob(0, 520, 300, '40,130,150', .3);
  // 路：两个营地各一条，先到芦苇荡，再到浅滩，然后分去西边的坡和东边的竹林
  for (const f of ['seal', 'star']) { const cp = Z.camp[f], sg = f === 'seal' ? -1 : 1; line([cp, [sg * 700, 800], [sg * 240, 600], [sg * 200, 200], [sg * 880, 40], [sg < 0 ? -560 : 640, -700]], 50, '168,156,116', [[2.2, .08], [1.4, .14], [1, .2]]); blob(cp[0], cp[1], 300, '170,140,90', .45) }
  blob(al[0], al[1], 300, '110,230,190', .42);
  c.setTransform(1, 0, 0, 1, 0, 0); const W = cv.width, H = cv.height;
  for (const [x0, y0, x1, y1] of [[0, 0, W * .09, 0], [W, 0, W * .91, 0], [0, 0, 0, H * .1], [0, H, 0, H * .9]]) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(4,8,8,.96)'); g.addColorStop(1, 'rgba(4,8,8,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H) }
  return cv;
}
/* —— 景物 —— */
/* 有叶子的树：pal 是 [暗, 中, 亮] 三个颜色。绿的是泽里常见的，红的是枫树 */
function bakeLeafTree(sd, pal, BS) {
  const R = mkRng(sd), W = 170, H = 214, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 10; c.lineCap = 'round'; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(cx + 6, by, 44, 12, 0, 0, TAU); c.fill();
  const lean = (R() - .5) * 16, ty = by - 92;
  const trunk = () => { c.beginPath(); c.moveTo(cx - 9, by); c.quadraticCurveTo(cx - 5 + lean * .3, by - 50, cx - 5 + lean, ty); c.lineTo(cx + 5 + lean, ty); c.quadraticCurveTo(cx + 6 + lean * .3, by - 50, cx + 10, by); c.closePath() };
  trunk(); c.fillStyle = '#3a2c22'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.6; c.stroke();
  c.save(); trunk(); c.clip(); c.fillStyle = '#56443a'; c.fillRect(cx - 12, ty, 8 + lean * .4, 100); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(cx + 3 + lean * .5, ty, 12, 100); c.restore();
  for (const sx of [-1, 1]) { c.strokeStyle = INKC; c.lineWidth = 5; c.beginPath(); c.moveTo(cx + lean * .8, ty + 22); c.lineTo(cx + lean + sx * 26, ty - 6); c.stroke(); c.strokeStyle = '#3a2c22'; c.lineWidth = 3.2; c.stroke() }
  const bl = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + R() * .5, d = i < 2 ? 6 : 26 + R() * 16; bl.push([cx + lean + Math.cos(a) * d * 1.2, ty - 34 + Math.sin(a) * d * .7, 22 + R() * 10]) } bl.sort((p, q) => p[1] - q[1]);
  c.fillStyle = INKC; for (const [x, y, r] of bl) { c.beginPath(); c.arc(x, y, r + 1.7, 0, TAU); c.fill() }
  c.fillStyle = pal[0]; for (const [x, y, r] of bl) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill() }
  c.fillStyle = pal[1]; for (const [x, y, r] of bl) { c.beginPath(); c.arc(x - r * .16, y - r * .2, r * .76, 0, TAU); c.fill() }
  c.fillStyle = pal[2]; for (const [x, y, r] of bl) { c.beginPath(); c.arc(x - r * .34, y - r * .42, r * .36, 0, TAU); c.fill() }
  for (let i = 0; i < 16; i++) { const [x, y, r] = bl[i % bl.length], a = R() * TAU, d = R() * r * .8; c.fillStyle = i % 3 ? 'rgba(0,0,0,.16)' : pal[2]; c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 3.4, 1.8, a, 0, TAU); c.fill() }
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 一丛竹子：几根竹竿，一节一节的，顶上挂着叶子 */
function bakeBamboo(sd, BS) {
  const R = mkRng(sd), W = 130, H = 236, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 10; c.lineCap = 'round'; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(cx + 4, by, 34, 10, 0, 0, TAU); c.fill();
  const n = 4 + (R() < .5 ? 1 : 0), st = []; for (let i = 0; i < n; i++) st.push({ x: cx + (i - (n - 1) / 2) * 12 + (R() - .5) * 6, lean: (R() - .5) * 34, h: 150 + R() * 66, w: 4.6 + R() * 2.4 }); st.sort((a, b) => a.h - b.h);
  const leaf = (x, y, a, l, col) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -l * .16, l, 0); c.quadraticCurveTo(l * .5, l * .16, 0, 0); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INKC; c.lineWidth = .9; c.stroke(); c.restore() };
  for (const s of st) {
    const x1 = s.x + s.lean, y1 = by - s.h, mx = s.x + s.lean * .3, my = by - s.h * .55, path = () => { c.beginPath(); c.moveTo(s.x, by); c.quadraticCurveTo(mx, my, x1, y1) };
    path(); c.strokeStyle = INKC; c.lineWidth = s.w + 2.4; c.stroke(); path(); c.strokeStyle = '#3c7446'; c.lineWidth = s.w; c.stroke(); c.save(); c.translate(-s.w * .22, 0); path(); c.strokeStyle = '#6fae62'; c.lineWidth = s.w * .34; c.stroke(); c.restore();
    for (let k = 1; k < 8; k++) { const u = k / 8, px = (1 - u) * (1 - u) * s.x + 2 * u * (1 - u) * mx + u * u * x1, py = (1 - u) * (1 - u) * by + 2 * u * (1 - u) * my + u * u * y1; c.strokeStyle = 'rgba(8,20,12,.8)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(px - s.w * .6, py); c.lineTo(px + s.w * .6, py); c.stroke(); if (k >= 4) for (const sx of [-1, 1]) if (R() < .8) { const a = sx > 0 ? -.5 + R() * .9 : PI - .4 - R() * .9; leaf(px, py, a, 20 + R() * 14, R() < .5 ? '#4f9a58' : '#2c6a3c'); if (R() < .6) leaf(px, py, a + (R() - .5) * .9, 15 + R() * 10, '#3c8048') } }
    for (let k = 0; k < 4; k++) leaf(x1, y1, -PI / 2 + (k - 1.5) * .7 + (R() - .5) * .3, 18 + R() * 12, k % 2 ? '#4f9a58' : '#2c6a3c');
  }
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 芦苇：一丛细长的叶子，几根带穗的 */
function bakeReed(sd, BS) {
  const R = mkRng(sd), W = 76, H = 84, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 6; c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.ellipse(cx, by, 24, 6, 0, 0, TAU); c.fill();
  for (let i = 0; i < 13; i++) { const x = cx + (R() - .5) * 34, l = 34 + R() * 34, bend = (R() - .5) * 30, col = ['#7c8a42', '#a0a658', '#5c7040', '#b8b070'][i & 3]; c.strokeStyle = INKC; c.lineWidth = 3; c.beginPath(); c.moveTo(x, by); c.quadraticCurveTo(x + bend * .2, by - l * .6, x + bend, by - l); c.stroke(); c.strokeStyle = col; c.lineWidth = 1.7; c.stroke(); if (i % 4 === 0) { c.strokeStyle = INKC; c.lineWidth = 5.6; c.beginPath(); c.moveTo(x + bend * .8, by - l * .9); c.lineTo(x + bend, by - l - 8); c.stroke(); c.strokeStyle = '#7a5234'; c.lineWidth = 3.8; c.stroke() } }
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 石灯：营地和路口点着的 */
function bakeLantern(BS) {
  const W = 46, H = 78, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 8; c.lineJoin = 'round'; c.strokeStyle = INKC; c.lineWidth = 1.5;
  c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(cx + 2, by, 16, 5, 0, 0, TAU); c.fill();
  const box = (x, y, w, h, a, b) => { c.fillStyle = a; c.fillRect(x, y, w, h); c.fillStyle = b; c.fillRect(x + w * .62, y, w * .38, h); c.strokeRect(x, y, w, h) };
  box(cx - 12, by - 8, 24, 8, '#5c5f58', '#3a3c38'); box(cx - 5, by - 34, 10, 26, '#6a6d64', '#44463f'); box(cx - 11, by - 40, 22, 6, '#5c5f58', '#3a3c38');
  box(cx - 9, by - 56, 18, 16, '#55584f', '#383a34'); c.fillStyle = '#ffd890'; c.fillRect(cx - 5, by - 53, 10, 10); c.strokeRect(cx - 5, by - 53, 10, 10); c.beginPath(); c.moveTo(cx, by - 53); c.lineTo(cx, by - 43); c.stroke();
  c.beginPath(); c.moveTo(cx - 17, by - 55); c.quadraticCurveTo(cx - 8, by - 60, cx - 4, by - 68); c.lineTo(cx + 4, by - 68); c.quadraticCurveTo(cx + 8, by - 60, cx + 17, by - 55); c.closePath(); c.fillStyle = '#4a4d46'; c.fill(); c.stroke(); c.fillStyle = '#6f736a'; c.beginPath(); c.moveTo(cx - 15, by - 56); c.quadraticCurveTo(cx - 8, by - 60, cx - 4, by - 67); c.lineTo(cx, by - 67); c.lineTo(cx - 2, by - 56); c.closePath(); c.fill();
  c.fillStyle = 'rgba(70,110,70,.5)'; c.beginPath(); c.ellipse(cx - 6, by - 4, 6, 3, 0, 0, TAU); c.fill();
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 大蚌：张着壳，里头一颗发光的珠子（珠蟞湾） */
function bakeShell(sd, BS) {
  const R = mkRng(sd), W = 66, H = 54, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 8; c.lineJoin = 'round'; c.strokeStyle = INKC; c.lineWidth = 1.5;
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(cx, by, 27, 7, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(cx - 24, by - 16); c.quadraticCurveTo(cx - 16, by - 44 - R() * 6, cx + 6, by - 40); c.quadraticCurveTo(cx + 24, by - 34, cx + 24, by - 14); c.closePath(); c.fillStyle = '#8f8a9c'; c.fill(); c.stroke();
  c.save(); c.clip(); c.strokeStyle = 'rgba(30,26,44,.5)'; c.lineWidth = 1.1; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(cx, by - 12); c.lineTo(cx + i * 9, by - 46); c.stroke() } c.fillStyle = 'rgba(236,230,250,.3)'; c.fillRect(cx - 26, by - 46, 18, 40); c.restore(); c.strokeStyle = INKC; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(cx - 25, by - 13); c.quadraticCurveTo(cx, by - 20, cx + 25, by - 12); c.quadraticCurveTo(cx + 16, by + 2, cx, by + 2); c.quadraticCurveTo(cx - 18, by + 2, cx - 25, by - 13); c.closePath(); c.fillStyle = '#6c6880'; c.fill(); c.stroke();
  c.fillStyle = '#2a2838'; c.beginPath(); c.ellipse(cx, by - 11, 18, 4.6, 0, 0, TAU); c.fill(); c.fillStyle = '#eaf6ff'; c.beginPath(); c.arc(cx + 2, by - 13, 5.2, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + .4, by - 14.6, 1.8, 0, TAU); c.fill();
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 石碑：蛇谷里歪着的老碑，上面刻的字发绿光 */
function bakeStele(sd, BS) {
  const R = mkRng(sd), W = 52, H = 104, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 8, lean = (R() - .5) * 10; c.lineJoin = 'round'; c.strokeStyle = INKC; c.lineWidth = 1.6;
  c.fillStyle = 'rgba(0,0,0,.44)'; c.beginPath(); c.ellipse(cx + 3, by, 19, 6, 0, 0, TAU); c.fill();
  const P = [[cx - 13, by], [cx - 12 + lean, by - 78], [cx - 4 + lean, by - 90], [cx + 8 + lean, by - 86], [cx + 12 + lean, by - 70], [cx + 14, by]];
  c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = '#43483f'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.lineTo(P[1][0], P[1][1]); c.lineTo(P[2][0], P[2][1]); c.lineTo(cx - 2 + lean * .5, by - 40); c.lineTo(cx - 3, by); c.closePath(); c.fillStyle = '#5e6457'; c.fill();
  c.strokeStyle = '#8ff0b8'; c.lineWidth = 1.5; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const y = by - 70 + i * 14, x = cx + lean * (1 - i / 4); c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x + 5, y + (R() - .5) * 4); c.moveTo(x + (R() - .5) * 6, y - 4); c.lineTo(x + (R() - .5) * 6, y + 5); c.stroke() }
  for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(60,110,64,.55)'; c.beginPath(); c.ellipse(cx + (R() - .5) * 22, by - R() * 30, 3 + R() * 5, 2 + R() * 3, 0, 0, TAU); c.fill() }
  return { cv, ax: cx, ay: by, w: W, h: H, top: 50 };
}
/* 古祭坛：两层的圆石台，四根高低不一的立石，台子中间聚着一堆碎星骸 */
function bakeAltar(BS) {
  const W = 300, H = 232, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 24, R = mkRng(66); c.lineJoin = 'round'; c.strokeStyle = INKC; c.lineWidth = 1.8;
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(cx, by + 4, 142, 24, 0, 0, TAU); c.fill();
  const stone = (x, y, w, h, lean) => { const P = [[x - w / 2, y], [x - w / 2 + lean, y - h + 10], [x - w * .1 + lean, y - h], [x + w * .4 + lean, y - h + 8], [x + w / 2, y]]; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = '#3f443d'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.8; c.stroke(); c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.lineTo(P[1][0], P[1][1]); c.lineTo(P[2][0], P[2][1]); c.lineTo(x - w * .08, y); c.closePath(); c.fillStyle = '#5c6257'; c.fill(); c.strokeStyle = '#8ff0c8'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + lean * .6, y - h * .72); c.lineTo(x - 4 + lean * .5, y - h * .56); c.lineTo(x + 4 + lean * .4, y - h * .48); c.lineTo(x + lean * .3, y - h * .3); c.stroke(); for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(60,110,64,.5)'; c.beginPath(); c.ellipse(x + (R() - .5) * w, y - R() * h * .5, 4 + R() * 5, 2 + R() * 3, 0, 0, TAU); c.fill() } };
  stone(cx - 96, by - 46, 30, 120, 4); stone(cx + 92, by - 50, 28, 96, -5);      // 后面两根
  for (const [ry, rx, hh, a, b] of [[30, 132, 14, '#4a4f47', '#34382f'], [22, 96, 12, '#585e54', '#3c4138']]) { const y = by - (ry === 30 ? 0 : 14); c.beginPath(); c.ellipse(cx, y, rx, ry, 0, 0, PI); c.lineTo(cx - rx, y - hh); c.ellipse(cx, y - hh, rx, ry, 0, PI, 0, true); c.closePath(); c.fillStyle = b; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.8; c.stroke(); c.beginPath(); c.ellipse(cx, y - hh, rx, ry, 0, 0, TAU); c.fillStyle = a; c.fill(); c.stroke() }
  const ty = by - 26; c.strokeStyle = 'rgba(143,240,200,.75)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(cx, ty, 70, 16, 0, 0, TAU); c.stroke(); c.lineWidth = 1.1; c.beginPath(); c.ellipse(cx, ty, 46, 10.5, 0, 0, TAU); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * PI / 4; c.beginPath(); c.moveTo(cx + Math.cos(a) * 46, ty + Math.sin(a) * 10.5); c.lineTo(cx + Math.cos(a) * 70, ty + Math.sin(a) * 16); c.stroke() }
  const g = c.createRadialGradient(cx, ty - 22, 2, cx, ty - 22, 60); g.addColorStop(0, 'rgba(160,255,220,.6)'); g.addColorStop(1, 'rgba(120,230,190,0)'); c.fillStyle = g; c.fillRect(cx - 60, ty - 82, 120, 100);
  c.strokeStyle = '#0a0a10'; c.lineWidth = 1.4; for (const [dx, hh, w] of [[-18, 30, 7], [12, 40, 8], [-2, 58, 10], [24, 22, 6]]) { const X = cx + dx; c.beginPath(); c.moveTo(X - w, ty + 2); c.lineTo(X - w * .2, ty - hh); c.lineTo(X + w, ty + 2); c.closePath(); c.fillStyle = '#2f6f7a'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(X - w, ty + 2); c.lineTo(X - w * .2, ty - hh); c.lineTo(X - w * .1, ty + 2); c.closePath(); c.fillStyle = '#9ff0e0'; c.fill() }
  stone(cx - 128, by + 6, 26, 74, -4); stone(cx + 126, by + 4, 28, 104, 5);      // 前面两根
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 灵芝：地上能采的（任务「灵芝」） */
function bakeHerb(BS) {
  const W = 32, H = 34, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 6; c.lineJoin = 'round'; c.strokeStyle = INKC; c.lineWidth = 1.3;
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(cx, by, 10, 4, 0, 0, TAU); c.fill();
  const cap = (x, y, r) => { c.beginPath(); c.moveTo(x - 2, by); c.quadraticCurveTo(x - 3, y + 4, x - 1.6, y); c.lineTo(x + 1.6, y); c.quadraticCurveTo(x + 3, y + 4, x + 2, by); c.closePath(); c.fillStyle = '#d8c8a0'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(x, y, r, r * .46, 0, PI, 0); c.quadraticCurveTo(x, y + r * .36, x - r, y); c.closePath(); c.fillStyle = '#a83a24'; c.fill(); c.stroke(); c.strokeStyle = '#f0d890'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(x, y - 1, r * .62, r * .22, 0, PI * 1.1, PI * 1.9); c.stroke(); c.strokeStyle = INKC; c.lineWidth = 1.3 };
  cap(cx + 6, by - 9, 6); cap(cx - 3, by - 16, 9.5);
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 任务牌和地上捡的东西按名字取图（60_ui.js 的 paintIcons、40_render.js 都认这张表） */
const PIC_SPR = { herb: () => bakeHerb(2), altar: () => bakeAltar(1.6) };

/* —— 换场地：青岚泽 —— */
function sceneMarsh(fac) {
  const Z = ZONES.marsh, key = 'field_' + Z.id; if (SCENE.key === key) return; const [BS, SB] = sceneBS(), R = mkRng(3031); SCENE.kind = 'field'; SCENE.key = key; SCENE.tile = spr('tile_' + Z.id, () => bakeTileMarsh(Math.min(BS, 1.5))); SCENE.tint = spr('tint_' + Z.id, () => bakeTintMarsh(Z)); SCENE.props = [];
  SCENE.lim = { x0: -Z.w / 2, x1: Z.w / 2, y0: -Z.h / 2, y1: Z.h / 2 };
  const P = SCENE.props, add = (k, x, y, sp, o) => P.push(Object.assign({ k, x, y, sp }, o)), al = Z.spots.altar, AR = id => Z.areas.find(a => a.id === id), inA = (x, y) => Z.areas.find(a => len2(a.x - x, a.y - y) < a.r);
  const far = (x, y, d) => { for (const f of ['seal', 'star']) if (len2(x - Z.camp[f][0], y - Z.camp[f][1]) < d) return false; for (const e of Z.elites) if (len2(x - e.x, y - e.y) < 170) return false; return len2(x - al[0], y - al[1]) > d };      // 营地、祭坛、精英站的地方不放东西，免得挡住
  const TS = Math.min(SB, 1.6), rocks = [0, 1, 2, 3, 4].map(i => spr('rock' + i, () => bakeRock(11 + i * 7, .7 + (i % 3) * .28, SB)));
  const green = [0, 1, 2].map(i => spr('ltree_g' + i, () => bakeLeafTree(700 + i, i === 1 ? ['#1f4032', '#2f6044', '#4a8458'] : ['#24482c', '#3a6c3c', '#5c9450'], TS)));
  const maple = [0, 1, 2].map(i => spr('ltree_m' + i, () => bakeLeafTree(720 + i, i === 1 ? ['#7a3a1c', '#c4682c', '#e8a04a'] : ['#6e2418', '#b04428', '#e07040'], TS)));
  const bamb = [0, 1, 2, 3].map(i => spr('bamboo' + i, () => bakeBamboo(740 + i, TS))), reeds = [0, 1, 2].map(i => spr('reed' + i, () => bakeReed(760 + i, SB))), lan = spr('lantern', () => bakeLantern(SB));
  const shells = [0, 1].map(i => spr('shell' + i, () => bakeShell(780 + i, SB))), steles = [0, 1, 2].map(i => spr('stele' + i, () => bakeStele(790 + i, SB))), dead = [0, 1, 2, 3].map(i => spr('tree' + i, () => bakeTree(300 + i, TS)));
  const ring = (A, n, k, f) => { for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * A.r * k; f(A.x + Math.cos(a) * d, A.y + Math.sin(a) * d, i) } };
  // 到处都有的：石头、绿树；图的四边一圈密林
  for (let i = 0; i < 110; i++) { const x = (R() - .5) * (Z.w - 80), y = (R() - .5) * (Z.h - 80); if (far(x, y, 230)) add('p', x, y, rocks[i % 5]) }
  for (let i = 0; i < 44; i++) { const x = (R() - .5) * (Z.w - 60), y = (R() - .5) * (Z.h - 60), A = inA(x, y); if (far(x, y, 400) && !(A && (A.id === 'bamboo' || A.id === 'snake' || A.id === 'shoal' || A.id === 'pearl'))) add('tree', x, y, green[i % 3], { sc: .7 + R() * .2 }) }
  for (let i = 0; i < 52; i++) { const x = -Z.w / 2 + (i % 2 ? 30 : Z.w - 30) + (R() - .5) * 60, y = (R() - .5) * Z.h; if (far(x, y, 400)) add('tree', x, y, i % 3 ? green[i % 3] : bamb[i % 4], { sc: .9 }) }
  // 芦苇荡、浅滩：芦苇
  for (const id of ['reedW', 'reedE']) ring(AR(id), 34, 1.1, (x, y, i) => { if (far(x, y, 260)) add('p', x, y, reeds[i % 3], { sc: .9 + R() * .4 }) });
  ring(AR('shoal'), 22, 1.05, (x, y, i) => add('p', x, y, reeds[i % 3], { sc: .8 + R() * .3 }));
  // 白鹿坡：红枫
  ring(AR('deer'), 22, 1.1, (x, y, i) => add('tree', x, y, maple[i % 3], { sc: .72 + R() * .22 }));
  // 黑竹林：竹子，林子里几盏石灯
  ring(AR('bamboo'), 46, 1.12, (x, y, i) => add('tree', x, y, bamb[i % 4], { sc: .85 + R() * .3 }));
  ring(AR('bamboo'), 4, .7, (x, y, i) => add('p', x, y, lan, { glow: ['gold', 48, 64, .5], ph: i * 2 }));
  // 珠蟞湾：张着壳的大蚌、芦苇
  ring(AR('pearl'), 12, 1.05, (x, y, i) => add('p', x, y, shells[i % 2], { sc: .8 + R() * .3, glow: ['ice', 14, 46, .5], ph: R() * 9 }));
  ring(AR('pearl'), 14, 1.1, (x, y, i) => add('p', x, y, reeds[i % 3]));
  // 蛇谷：枯树、歪着的老碑
  ring(AR('snake'), 14, 1.05, (x, y, i) => add('tree', x, y, dead[i % 4], { sc: .6 + R() * .2 }));
  ring(AR('snake'), 9, .95, (x, y, i) => add('p', x, y, steles[i % 3], { glow: ['green', 50, 40, .36], ph: R() * 9 }));
  // 营地：帐子、旗、火盆、箱子、石灯
  const cr = spr('crate', () => bakeCrate(SB)), bz = spr('braz', () => bakeBrazier(SB));
  for (const f of ['seal', 'star']) { const [cx, cy] = Z.camp[f], col = f === 'seal' ? '#3e5278' : '#7a3a2c', tn = spr('tent_' + f, () => bakeTent(f === 'seal' ? '#4a5a78' : '#7a4a36', SB)), bn = spr('ban_' + f, () => bakeBanner(col, f === 'seal' ? '#d8c070' : '#f0c890', SB));
    if (f === 'star' && campStar(add, cx, cy, 'marsh')) continue;      /* 东土的营地换成东方样子（34_stage.js） */
    add('p', cx - 150, cy - 95, tn); add('p', cx + 20, cy - 150, tn); add('p', cx + 170, cy - 85, tn); add('p', cx - 60, cy - 70, bn); add('p', cx + 100, cy - 60, bn); add('brazier', cx + 10, cy + 20, bz, { ph: 1, big: 1 }); add('p', cx - 190, cy + 10, cr); add('p', cx + 215, cy + 30, cr);
    add('p', cx - 240, cy - 30, lan, { glow: ['gold', 48, 64, .5], ph: 1 }); add('p', cx + 250, cy - 20, lan, { glow: ['gold', 48, 64, .5], ph: 3 }); add('tree', cx - 290, cy - 120, bamb[1], { sc: .9 }); add('tree', cx + 300, cy - 130, bamb[2], { sc: .9 }) }
  // 路口的石灯
  for (const [x, y] of [[-240, 600], [240, 600], [-200, 200], [200, 200], [0, -330], [-150, -820], [190, -860]]) add('p', x, y, lan, { glow: ['gold', 48, 64, .5], ph: x });
  // 古祭坛
  add('p', al[0], al[1] - 40, spr('pic_altar_f', () => bakeAltar(Math.min(SB, 1.8))), { glow: ['green', 62, 150, .5], ph: 0 });
  for (const sx of [-1, 1]) add('p', al[0] + sx * 200, al[1] + 60, lan, { glow: ['gold', 48, 64, .5], ph: sx });
  SCENE.props = P.filter(o => !Z.elites.some(e => len2(o.x - e.x, o.y - e.y) < 170)); SCENE.props.sort((a, b) => a.y - b.y);      // 精英站的地方清出一块空地，别让芦苇、树挡住它
}
const SCENE_FN = { marsh: sceneMarsh };
/* 每张图的色调图画法（小地图、大地图、出城选图的牌都用它）和牌子的底色；新图在自己的文件里往这两张表里加 */
const TINT_FN = { wastes: Z => bakeTint(Z), marsh: Z => bakeTintMarsh(Z) }, ZONE_BG = { wastes: '#25231f', marsh: '#213229' };

/* —— 「探路」任务：走到地图上写的那个地方就算 —— */
function fieldSpots(P) {
  if (!ZONE.spots) return;
  for (const id in CH.q) { const Q = QBY[id], o = Q.obj, w = ZONE.spots[o.at]; if (o.k !== 'reach' || !w || qZone(Q) !== ZONE.id || CH.q[id].n >= qNeed(Q)) continue; if (len2(P.x - w[0], P.y - w[1]) < 180) { const b = qBump(CH, id); if (b) { feed(o.done || '找到了　回去交', '#7fe08a'); sfx('quest'); hudMeta() } } }
}

/* —— 野外的副本门（荒原「遗迹的门」以外的）：地图上写 gate（门的坐标）、dg（副本的键名）、doorN（门的名字）；一张图上不止一道门的，
   别的门写在 gates: [{ at: [x, y], dg, n, spot }]（spot 是 spots 里同一处的键，任务指引用）。走到跟前出「进入 副本名」；
   副本还没做（DUNGEON 里没有这个键）就出「门名 · 还封着」。荒原那扇门照旧在 70_main.js 的 slowTick 里 —— */
function zoneGates(Z) { const out = []; if (Z.gate) out.push({ at: Z.gate, dg: Z.dg || 'ruins', n: Z.doorN || (Z.dg ? '副本门' : '遗迹的门') }); for (const g of Z.gates || []) out.push(g); return out }
function fieldGate(P) {
  if (HUD.ctxOn) return;
  for (const g of zoneGates(ZONE)) {
    if (g.dg === 'ruins' || len2(P.x - g.at[0], P.y - g.at[1]) >= 170) continue;
    const D = DUNGEON[g.dg], nm = g.n || (D ? D.n : '副本');
    if (!D) { HUD.ctxOn = { s: nm + ' · 还封着', fn: () => toast(nm + '还封着，以后会开') }; return }
    const why = dgWhy(g.dg), dg = g.dg; HUD.ctxOn = why ? { s: D.n + ' · ' + why, fn: () => toast('这是五人副本，' + why) } : { s: '进入 ' + D.n + (CH.lv < D.lv ? '（建议 ' + D.lv + ' 级）' : ''), fn: () => { saveGame(); enterDungeon(dg) } }; return;
  }
}
/* 升级时的那句提示：到了新地图的起始等级、到了副本能进的等级、满级了以后该干什么（按数据走，不写死几张图、几道门） */
function zoneNote(ch) {
  const gateOf = Q => { const Z = ZONES[qZone(Q)]; return Z ? zoneGates(Z).find(g => g.dg === DUNGEON_OF[Q.obj.mob] && DUNGEON[g.dg]) : null };
  if (ch.lv >= LV_CAP) {
    const boss = QUEST.find(Q => Q.obj.k === 'boss' && !ch.qd[Q.id] && gateOf(Q));
    if (boss) { const Z = ZONES[qZone(boss)], g = gateOf(boss), D = DUNGEON[g.dg]; return ['满级了（这一版到 ' + LV_CAP + ' 级）。下一步：去' + Z.n + '的' + g.n + '，进' + D.n + '打倒' + MOB[boss.obj.mob].n.split(' · ').pop(), '#ffd766'] }
    const left = ZONE_LIST.filter(id => QUEST.some(Q => qZone(Q) === id && !ch.qd[Q.id] && Q.obj.k !== 'boss'));
    if (left.length) return ['满级了（这一版到 ' + LV_CAP + ' 级）。下一步：把' + ZONES[left[left.length - 1]].n + '剩下的任务做完，精英掉的蓝装别落下', '#ffd766'];
    return ['满级了（这一版到 ' + LV_CAP + ' 级）。下一步：副本多打几趟，凑一身蓝装', '#ffd766'];
  }
  const nz = ZONE_LIST.find(id => id !== ZONE_LIST[0] && ZONES[id].lv[0] === ch.lv); if (nz) return ['可以去新地图「' + ZONES[nz].n + '」了：回主城，出城时选', '#7fe08a'];
  for (const id of ZONE_LIST) for (const g of zoneGates(ZONES[id])) { const D = DUNGEON[g.dg]; if (g.dg !== 'ruins' && D && D.min === ch.lv) return [D.n + '能进了：' + ZONES[id].n + '的' + g.n + '就是门，主城里也能选', '#7fe08a'] }
  return null;
}
/* 副本首领 → 哪个副本（任务「打倒九婴」要找门在哪） */
const DUNGEON_OF = {}; for (const id in DUNGEON) for (const S of DUNGEON[id].stages) if (S.boss) DUNGEON_OF[S.boss] = id;

/* —— 出城：能去的图只有一张就直接去；不止一张，弹出来一张图一个，点哪张去哪张 —— */
const lvSpan = Z => Z.lv[0] + '–' + Z.lv[1] + ' 级';
function gateLabel(ch) { const open = zonesOpen(ch), Z = ZONES[zoneFor(ch)]; return open.length > 2 ? open.length + ' 张图 · ' + Z.n : open.length > 1 ? open.map(id => ZONES[id].n).join(' / ') : Z.n + ' · ' + lvSpan(Z) }      // 图多了只写张数和最合适的那张
function leaveCity() { const open = zonesOpen(CH); if (open.length < 2) return enterField(null, open[0]); showZonePick() }
/* 一张图的画：底下是这张图的地图（跟小地图同一张），前面站着这里的三种妖物 */
function paintZoneCard(cv, id) {
  const Z = ZONES[id], c = cv.getContext('2d'), W = cv.width, H = cv.height, tint = spr(id === 'wastes' ? 'tint' : 'tint_' + id, () => (TINT_FN[id] || bakeTint)(Z)); c.clearRect(0, 0, W, H); LIGHTS.length = 0;
  c.fillStyle = ZONE_BG[id] || '#25231f'; c.fillRect(0, 0, W, H); const k = Math.max(W / tint.width, H / tint.height) * 1.02, tw = tint.width * k, th = tint.height * k; c.drawImage(tint, (W - tw) / 2, (H - th) / 2, tw, th);
  const g = c.createLinearGradient(0, H * .35, 0, H); g.addColorStop(0, 'rgba(8,7,6,0)'); g.addColorStop(1, 'rgba(8,7,6,.82)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  (Z.pick || []).forEach((m, i) => { const art = MOB[m].art; if (art[0] !== 'dy') return; const bb = dySprite(art[1]).bb, hh = H * [.44, .52, .44][i % 3], u = Math.min(W * .3 / bb[2], hh / bb[3]) / DY_K, x = W * [.2, .5, .8][i % 3], y = H * [.9, .95, .9][i % 3]; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(x, y, W * .09, H * .04, 0, 0, TAU); c.fill(); drawDy(c, x, y, art[1], { s: u, dir: i === 2 ? -1 : 1, t: 1 + i }) });
  flushLights(c);
}
function showZonePick() {
  const open = zonesOpen(CH), rec = zoneFor(CH);
  const cw = open.length >= 3 ? Math.floor(Math.min(236, (LW - 150) / open.length - 14)) : 236, ch2 = Math.round(cw * .475);      // 三张以上缩一点，一排放得下
  const card = id => { const Z = ZONES[id], qs = QUEST.filter(Q => qZone(Q) === id), dn = qs.filter(Q => CH.qd[Q.id]).length; return '<button class="zc' + (id === rec ? ' on' : '') + '" data-z="' + id + '">' + cvs('data-zone="' + id + '"', cw, ch2) + '<b>' + Z.n + '</b><span>' + lvSpan(Z) + '</span><i>' + cvs('data-ui="quest"', 14) + dn + ' / ' + qs.length + '</i>' + (id === rec ? '<u>合适</u>' : '') + '</button>' };
  popup('', '<div class="zpick">' + open.map(card).join('') + '</div>', [{ t: '返回', fn: () => { buildCity(); uiShow('city') } }]);
  for (const cv of $$('#pbody canvas[data-zone]')) paintZoneCard(cv, cv.dataset.zone);
  for (const b of $$('#pbody .zc')) b.onclick = () => { sfx('click'); saveGame(); enterField(null, b.dataset.z) };
}

/* —— 调试口：zone('marsh') 直接去某张图；mkLv('mage','human','seal',15) 建一个指定等级的试玩角色（一身这个等级的绿装、之前的任务算做完） —— */
/* 试玩角色（建角色页选的 10 / 20 / 30 级，调试口 mkLv 也用它）：
   · 一身这个等级的绿装；饰品是做完的任务里给的最好的那件
   · 选几级，就把「整张图都在这一级以下」的那几张图上的任务算做完（10 级只算荒原；20 级算荒原和青岚泽；30 级再加幽都山）；打副本首领的任务不算。
     调试口建 13、25 级这种的，所在那张图上任务等级低于它的也算做完
   · 等级上限、地图张数都不写死：以后开到 40 级、第四张图，这里不用改 */
const TEST_LV = [10, 20, 30, 40];      // 建角色页的试玩牌子（大于 LV_CAP 的不出）
const testLvs = () => TEST_LV.filter(l => l <= LV_CAP);
function testCharAt(fac, race, cls, lv) {
  const ch = testChar(fac, race, cls); ch.lv = clamp(lv || 10, 1, LV_CAP); ch.name = '试玩' + ch.lv;
  ch.qd = {}; for (const Q of QUEST) { const Z = ZONES[qZone(Q)]; if (Z && (Z.lv[1] <= ch.lv || Q.lv < ch.lv) && Q.obj.k !== 'boss') ch.qd[Q.id] = 1 }
  let trk = 'g_trk_1'; for (const Q of QUEST) { const t = Q.rew.trk; if (ch.qd[Q.id] && t && ITEM[t] && ITEM[t].il > ITEM[trk].il) trk = t }
  for (const s of SLOTS) ch.eq[s] = s === 'trinket' ? trk : greenFor(cls, s, tierOf(ch.lv));
  ch.gold = Math.max(ch.gold, 20 * ch.lv); ch.qfix = 1; return ch;
}
/* 建角色页预览用：试玩那一级身上穿的（部位 → 装备 id） */
function testEq(cls, lv) { const eq = {}; for (const s of SLOTS) eq[s] = greenFor(cls, s, tierOf(lv)); return eq }
if (typeof window !== 'undefined' && window.__dbg) {
  window.__dbg.mkLv = (cls, race, fac, lv) => { for (const k of ['field', 'dg']) try { localStorage.setItem('kh_tut_' + k, '1') } catch (e) { } const ch = testCharAt(fac || 'seal', race || 'human', cls || 'mage', lv); SAVE.chars = SAVE.chars.filter(c => c.name !== ch.name); addChar(ch); enterCity(); return ch.name };
  window.__dbg.pick = () => leaveCity();
}
