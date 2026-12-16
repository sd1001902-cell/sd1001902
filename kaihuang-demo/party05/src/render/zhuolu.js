/* ================= 第四张野外地图「涿鹿之野」的画面 =================
   数据在 14_zone4.js。画法跟前几张图一样：先勾深色的边，再平涂，亮面在左、暗面在右，点一点金和朱红。
   · 地皮：赭红的干土，裂缝、铜锈、箭镞、碎骨；色调图：败军坡土黄、断戟沟暗褐、鼓阵原赭红、东海崖青灰、万人冢灰紫、兵主旧垒铁锈红，东边一条深青的海
   · 景物：插在地上的断戟、翻倒的战车、破军旗、立着的战鼓、坟丘、骷髅堆、红枫（蚩尤的桎梏化成的枫木）、海崖的礁石
   · 两道门：东边断崖上往下的石阶「望海崖」（流波海墟）；北边的青铜大门「断戟门」（第五个小副本）
   · 东土的营地照旧调丙的 campStar（34_stage.js） */
/* —— 地皮：640×640 一块，四边接得上 —— */
function bakeTileZhuolu(BS) {
  const T = TILE_W, cv = mkCv(T * BS, T * KY * BS), c = cv.getContext('2d'), R = mkRng(1717); c.setTransform(BS, 0, 0, BS * KY, 0, 0);
  c.fillStyle = '#3f2d24'; c.fillRect(0, 0, T, T);
  const wrap = (x, y, r, f) => { for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) if (x + dx > -r && x + dx < T + r && y + dy > -r && y + dy < T + r) f(x + dx, y + dy) };
  for (let i = 0; i < 260; i++) { const x = R() * T, y = R() * T, r = 16 + R() * 62, col = ['rgba(150,96,58,.13)', 'rgba(16,10,8,.2)', 'rgba(170,128,78,.09)', 'rgba(110,50,36,.14)', 'rgba(60,40,30,.16)'][i % 5], rot = R() * PI, k = .45 + R() * .5; wrap(x, y, r, (X, Y) => { c.fillStyle = col; c.beginPath(); c.ellipse(X, Y, r, r * k, rot, 0, TAU); c.fill() }) }
  c.lineCap = 'round'; c.lineJoin = 'round';
  // 干裂的口子：一道道折线，旁边一道亮边
  for (let i = 0; i < 26; i++) { const x = R() * T, y = R() * T, n = 3 + (R() * 3 | 0), pts = [[0, 0]]; let a = R() * TAU; for (let k = 0; k < n; k++) { a += (R() - .5) * 1.3; const l = 8 + R() * 14, p = pts[pts.length - 1]; pts.push([p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l]) }
    wrap(x, y, 70, (X, Y) => { c.strokeStyle = 'rgba(10,6,4,.55)'; c.lineWidth = 1.6; c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(X + p[0], Y + p[1]) : c.moveTo(X + p[0], Y + p[1])); c.stroke(); c.strokeStyle = 'rgba(200,150,100,.16)'; c.lineWidth = 1; c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(X + p[0] - 1.5, Y + p[1] - 1.5) : c.moveTo(X + p[0] - 1.5, Y + p[1] - 1.5)); c.stroke() }) }
  // 碎石
  for (let i = 0; i < 40; i++) { const x = R() * T, y = R() * T, r = 2 + R() * 4.5, rot = R(); wrap(x, y, 10, (X, Y) => { c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.ellipse(X + 1.5, Y + 2, r * 1.2, r * .9, 0, 0, TAU); c.fill(); c.fillStyle = '#5a4a40'; c.beginPath(); c.ellipse(X, Y, r, r * .8, rot, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,160,120,.25)'; c.beginPath(); c.ellipse(X - r * .2, Y - r * .3, r * .6, r * .35, 0, 0, TAU); c.fill() }) }
  // 生了铜锈的箭镞、碎骨
  for (let i = 0; i < 34; i++) { const x = R() * T, y = R() * T, a = R() * TAU, bone = i % 3 === 0; wrap(x, y, 12, (X, Y) => { c.save(); c.translate(X, Y); c.rotate(a); if (bone) { c.strokeStyle = 'rgba(12,8,6,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.stroke(); c.strokeStyle = '#d8ccb4'; c.lineWidth = 1.6; c.stroke() } else { c.strokeStyle = 'rgba(12,8,6,.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-7, 0); c.lineTo(2, 0); c.stroke(); c.fillStyle = '#5f9a82'; c.beginPath(); c.moveTo(2, -2.4); c.lineTo(7, 0); c.lineTo(2, 2.4); c.closePath(); c.fill(); c.stroke() } c.restore() }) }
  // 枯草：几丛干黄的
  for (let i = 0; i < 140; i++) { const x = R() * T, y = R() * T, g = 120 + R() * 40 | 0, hs = [R(), R(), R()]; wrap(x, y, 16, (X, Y) => { c.strokeStyle = 'rgba(' + (g + 50) + ',' + (g + 10) + ',' + (g - 60) + ',.5)'; c.lineWidth = 1; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(X + k * 2, Y); c.lineTo(X + k * 4, Y - 6 - hs[k + 1] * 8); c.stroke() } }) }
  return cv;
}
/* —— 色调图：每片区域一个颜色；东边一条海，海边一道白浪 —— */
function bakeTintZhuolu(Z) {
  const K = .1, cv = mkCv(Z.w * K, Z.h * KY * K), c = cv.getContext('2d'); c.setTransform(K, 0, 0, K * KY, Z.w / 2 * K, Z.h / 2 * KY * K);
  const blob = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, r * .15, x, y, r); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(.6, 'rgba(' + col + ',' + a * .6 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2) };
  const AC = { warW: '196,150,84', warE: '196,150,84', trench: '70,44,30', drum: '170,62,40', coast: '70,110,118', mound: '96,84,110', fort: '150,70,40' };
  for (const A of Z.areas) blob(A.x, A.y, A.r * 1.5, AC[A.id] || '120,90,70', .5);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const line = (pts, w, col, als) => { for (const [k, al] of als) { c.strokeStyle = 'rgba(' + col + ',' + al + ')'; c.lineWidth = w * k; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke() } };
  // 东边的海：断崖往外一条深青，岸边一道白浪
  const sea = ZHUOLU_COAST; c.beginPath(); c.moveTo(Z.w / 2 + 50, -Z.h / 2 - 50); for (const [x, y] of sea) c.lineTo(x, y); c.lineTo(Z.w / 2 + 50, Z.h / 2 + 50); c.closePath(); c.fillStyle = 'rgba(16,52,62,.92)'; c.fill();
  line(sea, 22, '230,240,236', [[1.6, .12], [.6, .35]]); line(sea.map(([x, y]) => [x - 30, y]), 40, '24,18,14', [[1, .4]]);
  // 路：两个营地各一条，先到败军坡，再上断戟沟，然后分去鼓阵原、东海崖，最后都通到北边的断戟门；东边岔一条去望海崖
  const g5 = Z.gates[0].at, g4 = Z.gate;
  for (const f of ['seal', 'star']) { const cp = Z.camp[f], sg = f === 'seal' ? -1 : 1; line([cp, [sg * 700, 780], [sg * 260, 580], [sg * 220, 200], [sg * 860, 60], [sg < 0 ? -600 : 620, -680], [g5[0] + sg * 90, g5[1] + 130]], 50, '170,140,100', [[2.2, .08], [1.4, .14], [1, .2]]); blob(cp[0], cp[1], 300, '200,150,100', .42) }
  line([[880, 80], [1200, 200], g4], 44, '170,140,100', [[2.2, .08], [1.4, .14], [1, .2]]);
  blob(g5[0], g5[1], 300, '120,150,120', .45); blob(g4[0], g4[1], 220, '120,200,210', .4); blob(Z.elites[0].x, Z.elites[0].y, 170, '210,180,130', .35);
  c.setTransform(1, 0, 0, 1, 0, 0); const W = cv.width, H = cv.height;
  for (const [x0, y0, x1, y1] of [[0, 0, W * .09, 0], [W, 0, W * .91, 0], [0, 0, 0, H * .1], [0, H, 0, H * .9]]) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(8,6,6,.96)'); g.addColorStop(1, 'rgba(8,6,6,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H) }
  return cv;
}
/* 东边断崖的线（往东是海） */
const ZHUOLU_COAST = [[1520, -1360], [1480, -900], [1560, -560], [1500, -180], [1580, 120], [1540, 520], [1600, 900], [1560, 1360]];
/* —— 景物 —— */
/* 断戟：两三支长戟斜插在地上，戟头生了铜锈，杆上挂着破布条 */
function bakeHalberds(sd, BS) {
  const R = mkRng(sd), W = 90, H = 140, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 10; c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.38)'; c.beginPath(); c.ellipse(cx + 4, by, 30, 8, 0, 0, TAU); c.fill();
  const n = 2 + (R() < .6 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const x0 = cx + (i - (n - 1) / 2) * 16 + (R() - .5) * 6, lean = (R() - .5) * 46, h = 90 + R() * 36, x1 = x0 + lean, y1 = by - h, broken = R() < .35;
    c.strokeStyle = INKC; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, by); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = '#6a4a30'; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#8a6844'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 - 1, by); c.lineTo(x1 - 1, y1); c.stroke();
    if (!broken) { const ux = (x1 - x0) / h, uy = (y1 - by) / h, px = -uy, py = ux;      // 戟头：一支矛尖加一片横出的戈
      c.beginPath(); c.moveTo(x1 + ux * 22, y1 + uy * 22); c.lineTo(x1 + px * 4, y1 + py * 4); c.lineTo(x1 - px * 4, y1 - py * 4); c.closePath(); c.fillStyle = '#5f9a82'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.3; c.stroke();
      c.beginPath(); c.moveTo(x1 - ux * 4 + px * 3, y1 - uy * 4 + py * 3); c.lineTo(x1 + px * 20 - ux * 2, y1 + py * 20 - uy * 2); c.lineTo(x1 + px * 18 - ux * 9, y1 + py * 18 - uy * 9); c.lineTo(x1 - ux * 10, y1 - uy * 10); c.closePath(); c.fillStyle = '#4a7c68'; c.fill(); c.stroke();
      c.fillStyle = 'rgba(200,240,220,.35)'; c.beginPath(); c.moveTo(x1 + ux * 18, y1 + uy * 18); c.lineTo(x1 + px * 2, y1 + py * 2); c.lineTo(x1 + ux * 6, y1 + uy * 6); c.closePath(); c.fill() }
    else { c.strokeStyle = INKC; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x1 - 3, y1 + 2); c.lineTo(x1 + 2, y1 - 3); c.lineTo(x1 + 4, y1 + 1); c.stroke() }
    if (R() < .7) { const t = .25 + R() * .2, fx = lerp(x1, x0, t), fy = lerp(y1, by, t), w = 6 + R() * 6; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + w, fy + 4, fx + w * 1.4, fy + 18 + R() * 8); c.lineTo(fx + w * .6, fy + 14); c.quadraticCurveTo(fx + 2, fy + 8, fx, fy + 6); c.closePath(); c.fillStyle = R() < .5 ? '#8a2a20' : '#6a5a48'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1; c.stroke() }
  }
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 翻倒的战车：一个大车轮立着，车厢斜在地上，辕木折了 */
function bakeChariot(sd, BS) {
  const R = mkRng(sd), W = 140, H = 96, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 10; c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(cx, by, 62, 12, 0, 0, TAU); c.fill();
  // 车厢
  c.beginPath(); c.moveTo(cx - 50, by); c.lineTo(cx - 44, by - 34); c.lineTo(cx + 10, by - 44); c.lineTo(cx + 16, by - 8); c.closePath(); c.fillStyle = '#5a3c28'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.6; c.stroke();
  c.beginPath(); c.moveTo(cx - 50, by); c.lineTo(cx - 44, by - 34); c.lineTo(cx - 20, by - 38); c.lineTo(cx - 24, by - 3); c.closePath(); c.fillStyle = '#7a5638'; c.fill();
  c.strokeStyle = 'rgba(12,8,6,.7)'; c.lineWidth = 1.2; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(cx - 50 + k * 15, by - 2 - k * 1.5); c.lineTo(cx - 44 + k * 13.5, by - 36 - k * 2.5); c.stroke() }
  c.fillStyle = '#a83a24'; c.fillRect(cx - 40, by - 30, 40, 4);      // 车厢上一道朱漆
  // 辕木：折成两截
  c.strokeStyle = INKC; c.lineWidth = 5; c.beginPath(); c.moveTo(cx + 12, by - 20); c.lineTo(cx + 46, by - 30); c.moveTo(cx + 52, by - 26); c.lineTo(cx + 64, by - 4); c.stroke(); c.strokeStyle = '#6a4a30'; c.lineWidth = 3; c.stroke();
  // 车轮：立着的一个，辐条一根断了
  const wx = cx - 6, wy = by - 34, r = 28; c.strokeStyle = INKC; c.lineWidth = 6; c.beginPath(); c.arc(wx, wy, r, 0, TAU); c.stroke(); c.strokeStyle = '#7a5638'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 10; i++) { if (i === 3) continue; const a = i / 10 * TAU; c.strokeStyle = INKC; c.lineWidth = 2.6; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(a) * r, wy + Math.sin(a) * r); c.stroke(); c.strokeStyle = '#8a6844'; c.lineWidth = 1.2; c.stroke() }
  c.fillStyle = '#5f9a82'; c.beginPath(); c.arc(wx, wy, 5, 0, TAU); c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.3; c.stroke();
  return { cv, ax: cx, ay: by, w: W, h: H, top: 50 };
}
/* 破军旗：长杆上挂着撕烂的大旗，红的黑的 */
function bakeWarFlag(sd, col, BS) {
  const R = mkRng(sd), W = 70, H = 170, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = 16, by = H - 8, lean = (R() - .5) * 10; c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.38)'; c.beginPath(); c.ellipse(cx + 3, by, 12, 4, 0, 0, TAU); c.fill();
  c.strokeStyle = INKC; c.lineWidth = 4.6; c.beginPath(); c.moveTo(cx, by); c.lineTo(cx + lean, by - 156); c.stroke(); c.strokeStyle = '#4a3828'; c.lineWidth = 2.8; c.stroke();
  const tx = cx + lean, ty = by - 150, P = [[tx, ty], [tx + 44, ty + 4], [tx + 40, ty + 30], [tx + 46, ty + 44], [tx + 30, ty + 40], [tx + 34, ty + 62], [tx + 18, ty + 52], [tx + 8, ty + 74], [tx, ty + 60]];
  c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.4; c.stroke();
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(tx + 22, ty + 2); c.lineTo(tx + 44, ty + 4); c.lineTo(tx + 40, ty + 30); c.lineTo(tx + 46, ty + 44); c.lineTo(tx + 30, ty + 40); c.closePath(); c.fill();
  c.strokeStyle = '#e8c070'; c.lineWidth = 1.6; c.beginPath(); c.arc(tx + 20, ty + 26, 8, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(tx + 14, ty + 26); c.lineTo(tx + 26, ty + 26); c.moveTo(tx + 20, ty + 20); c.lineTo(tx + 20, ty + 32); c.stroke();
  c.fillStyle = '#e8c070'; c.beginPath(); c.moveTo(tx - 3, ty - 4); c.lineTo(tx, ty - 14); c.lineTo(tx + 3, ty - 4); c.closePath(); c.fill(); c.strokeStyle = INKC; c.lineWidth = 1; c.stroke();
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 战鼓：架子上一面大鼓，鼓面破了一个口 */
function bakeWarDrum(BS) {
  const W = 110, H = 120, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 10; c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(cx + 3, by, 44, 10, 0, 0, TAU); c.fill();
  c.strokeStyle = INKC; c.lineWidth = 5; for (const [a, b] of [[[cx - 36, by], [cx - 6, by - 70]], [[cx + 36, by], [cx + 6, by - 70]], [[cx - 30, by - 14], [cx + 30, by - 14]]]) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke() } c.strokeStyle = '#5a3c28'; c.lineWidth = 3; for (const [a, b] of [[[cx - 36, by], [cx - 6, by - 70]], [[cx + 36, by], [cx + 6, by - 70]], [[cx - 30, by - 14], [cx + 30, by - 14]]]) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke() }
  const dy = by - 62; c.beginPath(); c.ellipse(cx, dy, 34, 30, 0, 0, TAU); c.fillStyle = '#8a2a20'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.8; c.stroke();
  c.beginPath(); c.ellipse(cx - 6, dy, 24, 26, 0, 0, TAU); c.fillStyle = '#d8c09a'; c.fill(); c.stroke();      // 鼓面
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(cx - 12, dy - 8, 10, 12, 0, 0, TAU); c.fill();
  c.fillStyle = '#1a120c'; c.beginPath(); c.moveTo(cx - 2, dy - 6); c.lineTo(cx + 8, dy + 2); c.lineTo(cx + 2, dy + 12); c.lineTo(cx - 6, dy + 4); c.closePath(); c.fill();      // 破口
  c.fillStyle = '#e8c070'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; c.beginPath(); c.arc(cx - 6 + Math.cos(a) * 25, dy + Math.sin(a) * 27, 1.6, 0, TAU); c.fill() }
  c.strokeStyle = INKC; c.lineWidth = 4; c.beginPath(); c.moveTo(cx + 26, by - 6); c.lineTo(cx + 44, by - 30); c.stroke(); c.strokeStyle = '#6a4a30'; c.lineWidth = 2.4; c.stroke(); c.fillStyle = '#8a2a20'; c.beginPath(); c.arc(cx + 45, by - 32, 4, 0, TAU); c.fill(); c.strokeStyle = INKC; c.lineWidth = 1; c.stroke();
  return { cv, ax: cx, ay: by, w: W, h: H, top: 60 };
}
/* 骷髅堆：坟头边上一堆头骨 */
function bakeSkulls(sd, BS) {
  const R = mkRng(sd), W = 70, H = 50, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 8; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.36)'; c.beginPath(); c.ellipse(cx, by, 28, 7, 0, 0, TAU); c.fill();
  const sk = (x, y, s) => { c.beginPath(); c.arc(x, y - 5 * s, 7 * s, PI, 0); c.lineTo(x + 6 * s, y + 1 * s); c.lineTo(x - 6 * s, y + 1 * s); c.closePath(); c.fillStyle = '#d8ccb4'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#1a120c'; c.beginPath(); c.arc(x - 2.6 * s, y - 4 * s, 1.8 * s, 0, TAU); c.arc(x + 2.6 * s, y - 4 * s, 1.8 * s, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + 1 * s, y - 10 * s, 5 * s, 11 * s) };
  for (const [dx, dy, s] of [[-14, 0, 1], [0, 2, 1.1], [14, 0, .95], [-7, -11, 1], [8, -11, .9], [0, -21, .9]]) sk(cx + dx + (R() - .5) * 2, by + dy, s);
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 海崖的礁石：青黑的大石头，下半截被浪打得发白 */
function bakeCliffRock(sd, s, BS) {
  const R = mkRng(sd), W = 90 * s, H = 90 * s, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 8 * s; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(cx + 3 * s, by, 36 * s, 10 * s, 0, 0, TAU); c.fill();
  const P = [[cx - 34 * s, by], [cx - 30 * s, by - (30 + R() * 20) * s], [cx - 12 * s, by - (60 + R() * 16) * s], [cx + 8 * s, by - (66 + R() * 10) * s], [cx + 26 * s, by - (40 + R() * 16) * s], [cx + 34 * s, by]];
  c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = '#2c383c'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.6; c.stroke();
  c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.lineTo(P[1][0], P[1][1]); c.lineTo(P[2][0], P[2][1]); c.lineTo(P[3][0], P[3][1]); c.lineTo(cx - 4 * s, by); c.closePath(); c.fillStyle = '#46565a'; c.fill();
  c.fillStyle = 'rgba(220,236,232,.35)'; c.beginPath(); c.moveTo(cx - 34 * s, by); c.quadraticCurveTo(cx, by - 14 * s, cx + 34 * s, by); c.closePath(); c.fill();
  for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(80,120,90,.5)'; c.beginPath(); c.ellipse(cx + (R() - .5) * 40 * s, by - R() * 30 * s, (3 + R() * 4) * s, 2 * s, 0, 0, TAU); c.fill() }
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 残旗：地上能拔的（任务「残旗」） */
function bakeFlagPick(BS) {
  const W = 34, H = 44, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = 12, by = H - 6; c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(cx + 4, by, 10, 3.5, 0, 0, TAU); c.fill();
  c.strokeStyle = INKC; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, by); c.lineTo(cx + 3, by - 34); c.stroke(); c.strokeStyle = '#6a4a30'; c.lineWidth = 1.6; c.stroke();
  c.beginPath(); c.moveTo(cx + 3, by - 34); c.lineTo(cx + 19, by - 31); c.lineTo(cx + 16, by - 22); c.lineTo(cx + 20, by - 16); c.lineTo(cx + 4, by - 18); c.closePath(); c.fillStyle = '#b8342a'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.1; c.stroke();
  c.strokeStyle = '#f0d08a'; c.lineWidth = 1.2; c.beginPath(); c.arc(cx + 10, by - 26, 3, 0, TAU); c.stroke();
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 望海崖：断崖边一座石阙，中间一道石阶往下通到海里（流波海墟的门），阶口泛着青光 */
function bakeSeaGate(BS) {
  const W = 260, H = 230, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 24; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INKC; c.lineWidth = 1.8;
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(cx, by + 4, 120, 22, 0, 0, TAU); c.fill();
  // 往下的石阶：一级级变暗，阶口一团青光
  for (let i = 0; i < 6; i++) { const y = by - 4 - i * 7, w = 46 - i * 4; c.fillStyle = mul('#6a7478', 1 - i * .12); c.beginPath(); c.moveTo(cx - w, y); c.lineTo(cx + w, y); c.lineTo(cx + w - 4, y - 7); c.lineTo(cx - w + 4, y - 7); c.closePath(); c.fill(); c.stroke() }
  const g = c.createRadialGradient(cx, by - 40, 4, cx, by - 40, 60); g.addColorStop(0, 'rgba(150,240,240,.7)'); g.addColorStop(1, 'rgba(80,200,220,0)'); c.fillStyle = g; c.fillRect(cx - 60, by - 100, 120, 100);
  // 两座石阙
  for (const sx of [-1, 1]) { const x = cx + sx * 74;
    c.beginPath(); c.rect(x - 18, by - 150, 36, 150); c.fillStyle = '#4a5054'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.8; c.stroke(); c.fillStyle = '#626a6e'; c.fillRect(x - 17, by - 149, 12, 148);
    c.beginPath(); c.moveTo(x - 28, by - 150); c.lineTo(x + 28, by - 150); c.lineTo(x + 20, by - 166); c.lineTo(x - 20, by - 166); c.closePath(); c.fillStyle = '#3a4044'; c.fill(); c.stroke();
    c.strokeStyle = '#8fe2e8'; c.lineWidth = 1.6; for (let k = 0; k < 3; k++) { const y = by - 130 + k * 34; c.beginPath(); c.moveTo(x - 10, y); c.quadraticCurveTo(x - 4, y - 6, x, y); c.quadraticCurveTo(x + 4, y + 6, x + 10, y); c.stroke() }      // 刻着的浪纹
    c.strokeStyle = INKC; c.lineWidth = 1.8 }
  // 横梁上挂一面小鼓（流波山的雷鼓）
  c.beginPath(); c.moveTo(cx - 100, by - 172); c.lineTo(cx + 100, by - 172); c.lineTo(cx + 92, by - 186); c.lineTo(cx - 92, by - 186); c.closePath(); c.fillStyle = '#2c3034'; c.fill(); c.stroke();
  c.beginPath(); c.ellipse(cx, by - 152, 16, 14, 0, 0, TAU); c.fillStyle = '#8a2a20'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(cx - 3, by - 152, 11, 12, 0, 0, TAU); c.fillStyle = '#d8c09a'; c.fill(); c.stroke();
  c.strokeStyle = '#e8c070'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx - 6, by - 158); c.lineTo(cx, by - 152); c.lineTo(cx - 4, by - 148); c.lineTo(cx + 2, by - 144); c.stroke();
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 断戟门：北边的一道青铜大门，门板正中一张饕餮脸，两边插满断戟，门缝透着红光 */
function bakeBronzeGate(BS) {
  const W = 320, H = 270, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 24, R = mkRng(91); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INKC; c.lineWidth = 1.8;
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(cx, by + 4, 150, 24, 0, 0, TAU); c.fill();
  // 门后的土台
  c.beginPath(); c.moveTo(cx - 150, by); c.lineTo(cx - 136, by - 150); c.lineTo(cx - 80, by - 196); c.lineTo(cx + 84, by - 198); c.lineTo(cx + 140, by - 146); c.lineTo(cx + 152, by); c.closePath(); c.fillStyle = '#4a3328'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(cx - 150, by); c.lineTo(cx - 136, by - 150); c.lineTo(cx - 80, by - 196); c.lineTo(cx - 60, by - 120); c.lineTo(cx - 90, by); c.closePath(); c.fillStyle = '#63473a'; c.fill();
  // 青铜门框和两扇门板
  c.beginPath(); c.rect(cx - 84, by - 172, 168, 172); c.fillStyle = '#2f5a4c'; c.fill(); c.stroke();
  for (const sx of [-1, 1]) { const x0 = cx + sx * 74, x1 = cx + sx * 2; c.beginPath(); c.moveTo(x0, by); c.lineTo(x0, by - 160); c.lineTo(x1, by - 160); c.lineTo(x1, by); c.closePath(); c.fillStyle = sx < 0 ? '#3f7a66' : '#33685a'; c.fill(); c.stroke();
    c.strokeStyle = '#7fb8a0'; c.lineWidth = 1.3; for (let k = 0; k < 3; k++) { const y = by - 34 - k * 40; c.beginPath(); c.moveTo(cx + sx * 10, y); c.lineTo(cx + sx * 64, y); c.stroke() }      // 回纹
    c.strokeStyle = INKC; c.lineWidth = 1.8 }
  c.fillStyle = 'rgba(255,90,50,.85)'; c.fillRect(cx - 2, by - 160, 4, 160);      // 门缝的红光
  // 饕餮脸：一对大眼、卷角、獠牙
  const fy = by - 96; c.beginPath(); c.moveTo(cx - 40, fy - 28); c.quadraticCurveTo(cx - 54, fy - 50, cx - 30, fy - 54); c.quadraticCurveTo(cx - 34, fy - 40, cx - 20, fy - 34); c.lineTo(cx + 20, fy - 34); c.quadraticCurveTo(cx + 34, fy - 40, cx + 30, fy - 54); c.quadraticCurveTo(cx + 54, fy - 50, cx + 40, fy - 28); c.lineTo(cx + 36, fy + 18); c.lineTo(cx - 36, fy + 18); c.closePath(); c.fillStyle = '#c89a4a'; c.fill(); c.stroke();
  c.fillStyle = '#5a3a1a'; c.beginPath(); c.ellipse(cx - 16, fy - 12, 10, 7, 0, 0, TAU); c.ellipse(cx + 16, fy - 12, 10, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#ffb060'; c.beginPath(); c.arc(cx - 16, fy - 12, 3.4, 0, TAU); c.arc(cx + 16, fy - 12, 3.4, 0, TAU); c.fill();
  c.strokeStyle = INKC; c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx - 22, fy + 6); c.lineTo(cx + 22, fy + 6); c.stroke(); c.fillStyle = '#f0e6d0'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(cx + sx * 16, fy + 6); c.lineTo(cx + sx * 12, fy + 18); c.lineTo(cx + sx * 8, fy + 6); c.closePath(); c.fill(); c.stroke() }
  // 门两边插满断戟
  for (let i = 0; i < 8; i++) { const sx = i % 2 ? 1 : -1, x = cx + sx * (96 + (i >> 1) * 12 + R() * 6), lean = sx * (6 + R() * 16), h = 70 + R() * 60; c.strokeStyle = INKC; c.lineWidth = 4.4; c.beginPath(); c.moveTo(x, by + 2); c.lineTo(x + lean, by - h); c.stroke(); c.strokeStyle = '#6a4a30'; c.lineWidth = 2.6; c.stroke(); c.fillStyle = '#5f9a82'; c.beginPath(); c.moveTo(x + lean - 3, by - h + 2); c.lineTo(x + lean * 1.08, by - h - 14); c.lineTo(x + lean + 3, by - h + 2); c.closePath(); c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.1; c.stroke() }
  return { cv, ax: cx, ay: by, w: W, h: H };
}
PIC_SPR.flag = () => bakeFlagPick(2); PIC_SPR.zgate = () => bakeBronzeGate(1.1); PIC_SPR.seagate = () => bakeSeaGate(1.2);

/* —— 换场地：涿鹿之野 —— */
function sceneZhuolu(fac) {
  const Z = ZONES.zhuolu, key = 'field_' + Z.id; if (SCENE.key === key) return; zhuoluGateN(); const [BS, SB] = sceneBS(), R = mkRng(5051); SCENE.kind = 'field'; SCENE.key = key; SCENE.tile = spr('tile_' + Z.id, () => bakeTileZhuolu(Math.min(BS, 1.5))); SCENE.tint = spr('tint_' + Z.id, () => bakeTintZhuolu(Z)); SCENE.props = [];
  SCENE.lim = { x0: -Z.w / 2, x1: Z.w / 2, y0: -Z.h / 2, y1: Z.h / 2 };
  const P = SCENE.props, add = (k, x, y, sp, o) => P.push(Object.assign({ k, x, y, sp }, o)), g4 = Z.gate, g5 = Z.gates[0].at, AR = id => Z.areas.find(a => a.id === id), inA = (x, y) => Z.areas.find(a => len2(a.x - x, a.y - y) < a.r);
  const seaX = y => { const C = ZHUOLU_COAST; for (let i = 1; i < C.length; i++) if (y <= C[i][1]) { const [x0, y0] = C[i - 1], [x1, y1] = C[i]; return lerp(x0, x1, (y - y0) / (y1 - y0)) } return C[C.length - 1][0] };
  const far = (x, y, d) => { for (const f of ['seal', 'star']) if (len2(x - Z.camp[f][0], y - Z.camp[f][1]) < d) return false; for (const e of Z.elites) if (len2(x - e.x, y - e.y) < 170) return false; return len2(x - g4[0], y - g4[1]) > d && len2(x - g5[0], y - g5[1]) > d && x < seaX(y) - 60 };      // 营地、两道门、精英站的地方、海里不放东西
  const TS = Math.min(SB, 1.6), rocks = [0, 1, 2, 3, 4].map(i => spr('rock' + i, () => bakeRock(11 + i * 7, .7 + (i % 3) * .28, SB))), dead = [0, 1, 2, 3].map(i => spr('tree' + i, () => bakeTree(300 + i, TS)));
  const hal = [0, 1, 2, 3].map(i => spr('halb' + i, () => bakeHalberds(1100 + i, SB))), car = [0, 1].map(i => spr('chariot' + i, () => bakeChariot(1110 + i, SB))), flags = [0, 1, 2].map(i => spr('wflag' + i, () => bakeWarFlag(1120 + i, ['#8a2a20', '#2a2420', '#6a3a20'][i], SB)));
  const drum = spr('wdrum', () => bakeWarDrum(SB)), skulls = [0, 1].map(i => spr('skulls' + i, () => bakeSkulls(1130 + i, SB))), mounds = [0, 1, 2].map(i => spr('mound' + i, () => bakeMound(1140 + i, SB))), cliff = [0, 1, 2].map(i => spr('cliff' + i, () => bakeCliffRock(1150 + i, .9 + i * .2, SB)));
  const maple = [0, 1].map(i => spr('ltree_m' + i, () => bakeLeafTree(720 + i, i === 1 ? ['#7a3a1c', '#c4682c', '#e8a04a'] : ['#6e2418', '#b04428', '#e07040'], TS))), bones = [0, 1].map(i => spr('bones' + i, () => bakeBonesZ(1160 + i, SB))), lan = spr('lantern', () => bakeLantern(SB));
  const ring = (A, n, k, f) => { for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * A.r * k; f(A.x + Math.cos(a) * d, A.y + Math.sin(a) * d, i) } };
  // 到处都有的：石头、断戟、零星的枯树；四边一圈枯树和红枫
  for (let i = 0; i < 100; i++) { const x = (R() - .5) * (Z.w - 80), y = (R() - .5) * (Z.h - 80); if (far(x, y, 230)) add('p', x, y, rocks[i % 5]) }
  for (let i = 0; i < 32; i++) { const x = (R() - .5) * (Z.w - 80), y = (R() - .5) * (Z.h - 80); if (far(x, y, 260)) add('p', x, y, hal[i % 4], { sc: .8 + R() * .3 }) }
  for (let i = 0; i < 24; i++) { const x = (R() - .5) * (Z.w - 60), y = (R() - .5) * (Z.h - 60); if (far(x, y, 400)) add('tree', x, y, i % 4 ? dead[i % 4] : maple[i % 2], { sc: .65 + R() * .2 }) }
  for (let i = 0; i < 40; i++) { const x = -Z.w / 2 + 30 + (R() - .5) * 60, y = (R() - .5) * Z.h; if (far(x, y, 400)) add('tree', x, y, i % 3 ? dead[i % 4] : maple[i % 2], { sc: .85 }) }
  for (let i = 0; i < 26; i++) { const x = (R() - .5) * (Z.w - 400), y = -Z.h / 2 + 30 + R() * 50; if (far(x, y, 260)) add('tree', x, y, i % 3 ? dead[i % 4] : maple[i % 2], { sc: .9 }) }
  // 东边的断崖：沿着海岸一排礁石
  for (let y = -Z.h / 2 + 40; y < Z.h / 2; y += 70 + R() * 40) { const x = seaX(y) - 30 - R() * 30; if (len2(x - g4[0], y - g4[1]) > 170 && len2(x - Z.camp.star[0], y - Z.camp.star[1]) > 360) add('p', x, y, cliff[(y | 0) % 3 < 0 ? 0 : (y | 0) % 3], { sc: .8 + R() * .4 }) }
  // 败军坡：破军旗、骨头
  for (const id of ['warW', 'warE']) { ring(AR(id), 8, 1.05, (x, y, i) => { if (far(x, y, 260)) add('p', x, y, flags[i % 3], { sc: .85 + R() * .2 }) }); ring(AR(id), 8, 1.1, (x, y, i) => { if (far(x, y, 260)) add('p', x, y, bones[i % 2]) }) }
  // 断戟沟：成片的断戟、翻倒的战车
  ring(AR('trench'), 13, 1.05, (x, y, i) => add('p', x, y, hal[i % 4], { sc: .9 + R() * .3 }));
  ring(AR('trench'), 5, .9, (x, y, i) => add('p', x, y, car[i % 2], { sc: .9 + R() * .2 }));
  // 鼓阵原：一排排战鼓、军旗、几辆战车
  ring(AR('drum'), 6, .95, (x, y, i) => add('p', x, y, drum, { sc: .9 + R() * .2 }));
  ring(AR('drum'), 7, 1.1, (x, y, i) => add('p', x, y, flags[i % 3], { sc: .9 + R() * .2 }));
  ring(AR('drum'), 4, 1, (x, y, i) => add('p', x, y, car[i % 2]));
  // 东海崖：礁石、红枫
  ring(AR('coast'), 14, 1.05, (x, y, i) => { if (x < seaX(y) - 60) add('p', x, y, cliff[i % 3], { sc: .7 + R() * .3 }) });
  ring(AR('coast'), 6, 1.1, (x, y, i) => { if (x < seaX(y) - 80) add('tree', x, y, maple[i % 2], { sc: .7 + R() * .2 }) });
  // 万人冢：坟丘、骷髅堆、枯树（冢上点着几盏灯）
  ring(AR('mound'), 12, 1.05, (x, y, i) => add('p', x, y, mounds[i % 3], { sc: .9 + R() * .4 }));
  ring(AR('mound'), 10, 1.05, (x, y, i) => add('p', x, y, skulls[i % 2]));
  ring(AR('mound'), 8, 1.1, (x, y, i) => add('tree', x, y, dead[i % 4], { sc: .6 + R() * .2 }));
  ring(AR('mound'), 4, .7, (x, y, i) => add('p', x, y, lan, { glow: ['green', 48, 60, .45], ph: i * 2 }));
  // 兵主旧垒：断戟、军旗、红枫
  ring(AR('fort'), 12, 1.05, (x, y, i) => add('p', x, y, hal[i % 4], { sc: 1 + R() * .3 }));
  ring(AR('fort'), 8, 1.05, (x, y, i) => add('p', x, y, flags[i % 2 ? 1 : 0], { sc: 1 }));
  ring(AR('fort'), 6, 1.1, (x, y, i) => add('tree', x, y, maple[i % 2], { sc: .75 + R() * .2 }));
  // 营地：西陆是帐篷；东土有丙的东方营地就用它
  const cr = spr('crate', () => bakeCrate(SB)), bz = spr('braz', () => bakeBrazier(SB));
  for (const f of ['seal', 'star']) { const [cx, cy] = Z.camp[f], col = f === 'seal' ? '#3e5278' : '#7a3a2c', tn = spr('tent_' + f, () => bakeTent(f === 'seal' ? '#4a5a78' : '#7a4a36', SB)), bn = spr('ban_' + f, () => bakeBanner(col, f === 'seal' ? '#d8c070' : '#f0c890', SB));
    if (f === 'star' && typeof campStar === 'function' && campStar(add, cx, cy, 'zhuolu')) { add('tree', cx - 300, cy - 130, maple[0], { sc: .8 }); add('tree', cx + 300, cy - 140, dead[1], { sc: .8 }); continue }      /* 东土的营地是东方样子（34_stage.js） */
    add('p', cx - 150, cy - 95, tn); add('p', cx + 20, cy - 150, tn); add('p', cx + 170, cy - 85, tn); add('p', cx - 60, cy - 70, bn); add('p', cx + 100, cy - 60, bn); add('brazier', cx + 10, cy + 20, bz, { ph: 1, big: 1 }); add('p', cx - 190, cy + 10, cr); add('p', cx + 215, cy + 30, cr);
    add('p', cx - 240, cy - 30, lan, { glow: ['gold', 48, 64, .5], ph: 1 }); add('p', cx + 250, cy - 20, lan, { glow: ['gold', 48, 64, .5], ph: 3 }); add('tree', cx - 300, cy - 130, maple[0], { sc: .8 }); add('tree', cx + 300, cy - 140, dead[1], { sc: .8 }) }
  // 戍魁的将台：一圈军旗
  { const e = Z.elites[0]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .5; add('p', e.x + Math.cos(a) * 210, e.y + Math.sin(a) * 130, flags[i % 3], { sc: 1.05 }) } }
  // 路口的灯
  for (const [x, y] of [[-260, 600], [260, 600], [-220, 200], [220, 200], [1180, 210], [-160, -820], [190, -840]]) add('p', x, y, lan, { glow: ['gold', 48, 64, .5], ph: x });
  // 两道门
  add('p', g4[0], g4[1] - 30, spr('pic_seagate_f', () => bakeSeaGate(Math.min(SB, 1.8))), { glow: ['cyan', 50, 130, .5], ph: 0 });
  add('p', g5[0], g5[1] - 40, spr('pic_zgate_f', () => bakeBronzeGate(Math.min(SB, 1.8))), { glow: ['fire', 60, 150, .45], ph: 0 });
  for (const sx of [-1, 1]) add('p', g5[0] + sx * 220, g5[1] + 50, flags[sx > 0 ? 0 : 1], { sc: 1.1 });
  SCENE.props = P.filter(o => !Z.elites.some(e => len2(o.x - e.x, o.y - e.y) < 170)); SCENE.props.sort((a, b) => a.y - b.y);      // 精英站的地方清出一块空地
}
/* 碎骨：败军坡上一副摊开的骨头（比幽都山的兽骨小，没有雪） */
function bakeBonesZ(sd, BS) {
  const R = mkRng(sd), W = 70, H = 34, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 8; c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(cx, by, 28, 6, 0, 0, TAU); c.fill();
  for (let i = 0; i < 4; i++) { const x = cx - 16 + i * 9, h = 8 + Math.sin(i / 3 * PI) * 6; c.strokeStyle = INKC; c.lineWidth = 3.6; c.beginPath(); c.moveTo(x, by); c.quadraticCurveTo(x - 4, by - h, x + 3, by - h - 3); c.stroke(); c.strokeStyle = '#d8ccb4'; c.lineWidth = 2; c.stroke() }
  c.strokeStyle = INKC; c.lineWidth = 4; c.beginPath(); c.moveTo(cx - 22, by - 2); c.lineTo(cx + 18, by - 4); c.stroke(); c.strokeStyle = '#e8e0cc'; c.lineWidth = 2.4; c.stroke();
  c.beginPath(); c.arc(cx + 24, by - 6, 6, 0, TAU); c.fillStyle = '#e8e0cc'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#1a1612'; c.beginPath(); c.arc(cx + 23, by - 7, 1.6, 0, TAU); c.arc(cx + 26.5, by - 7, 1.6, 0, TAU); c.fill();
  return { cv, ax: cx, ay: by, w: W, h: H };
}
SCENE_FN.zhuolu = sceneZhuolu; TINT_FN.zhuolu = Z => bakeTintZhuolu(Z); ZONE_BG.zhuolu = '#3f2d24';

