/* ================= 第三张野外地图「幽都山」的画面 =================
   数据在 14_zone3.js。画法跟 31_scene.js、75_zone2.js 一个路子：先勾深色的边，再平涂，亮面在左、暗面在右，点一点金和朱红。
   · 地皮：灰蓝的积雪，露出黑石头和枯草；色调图：雪坡偏白、黑水滩和黑水是墨色、寒松岭青黑、地火谷赭红、蜂崖土黄、玄豹岭紫黑
   · 景物：雪松、戴雪的黑石、冰凌、地火口（冒火光）、挂蜂巢的石柱、兽骨、石灯；北边山顶一道封着的石门「黑水之门」，黑水从门底下流出来
   · 东土的营地：有丙的 campStar（34_stage.js）就用它（跟另外两张图一样的东方营地），没有就先用帐篷 */
/* —— 地皮：640×640 一块，四边接得上。灰蓝的雪，风吹出来的雪棱、露出来的黑石头和枯草 —— */
function bakeTileYoudu(BS) {
  const T = TILE_W, cv = mkCv(T * BS, T * KY * BS), c = cv.getContext('2d'), R = mkRng(909); c.setTransform(BS, 0, 0, BS * KY, 0, 0);
  c.fillStyle = '#6f7a86'; c.fillRect(0, 0, T, T);
  const wrap = (x, y, r, f) => { for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) if (x + dx > -r && x + dx < T + r && y + dy > -r && y + dy < T + r) f(x + dx, y + dy) };
  for (let i = 0; i < 260; i++) { const x = R() * T, y = R() * T, r = 16 + R() * 64, col = ['rgba(214,224,234,.16)', 'rgba(30,38,52,.16)', 'rgba(180,196,214,.12)', 'rgba(236,242,248,.12)', 'rgba(52,60,78,.14)'][i % 5], rot = R() * PI, k = .45 + R() * .5; wrap(x, y, r, (X, Y) => { c.fillStyle = col; c.beginPath(); c.ellipse(X, Y, r, r * k, rot, 0, TAU); c.fill() }) }
  // 雪棱：风吹出来的一道道弯弧，上沿亮、下沿一道淡影
  c.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const x = R() * T, y = R() * T, l = 20 + R() * 46, a = -.25 + R() * .5; wrap(x, y, l, (X, Y) => { c.strokeStyle = 'rgba(40,50,66,.22)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(X - l / 2, Y + 2); c.quadraticCurveTo(X, Y - 6 + 2, X + l / 2, Y + 2 + a * 8); c.stroke(); c.strokeStyle = 'rgba(236,242,250,.42)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(X - l / 2, Y); c.quadraticCurveTo(X, Y - 6, X + l / 2, Y + a * 8); c.stroke() }) }
  // 露出来的黑石头，顶上压着一点雪
  for (let i = 0; i < 40; i++) { const x = R() * T, y = R() * T, r = 2.5 + R() * 5, rot = R(); wrap(x, y, 10, (X, Y) => { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(X + 1.5, Y + 2, r * 1.2, r * .9, 0, 0, TAU); c.fill(); c.fillStyle = '#2c2f36'; c.beginPath(); c.ellipse(X, Y, r, r * .8, rot, 0, TAU); c.fill(); c.fillStyle = 'rgba(232,238,246,.7)'; c.beginPath(); c.ellipse(X - r * .15, Y - r * .45, r * .7, r * .3, 0, 0, TAU); c.fill() }) }
  // 枯草：从雪里戳出来的几根黄草
  for (let i = 0; i < 150; i++) { const x = R() * T, y = R() * T, g = 120 + R() * 50 | 0, hs = [R(), R(), R()]; wrap(x, y, 16, (X, Y) => { c.strokeStyle = 'rgba(' + (g + 40) + ',' + g + ',' + (g - 50) + ',.55)'; c.lineWidth = 1; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(X + k * 2, Y); c.lineTo(X + k * 4, Y - 6 - hs[k + 1] * 8); c.stroke() } }) }
  // 冰面：一小片发蓝的亮冰，上沿一道亮边
  for (let i = 0; i < 10; i++) { const x = R() * T, y = R() * T, r = 12 + R() * 20, k = .4 + R() * .2, rot = (R() - .5) * .6; wrap(x, y, r + 4, (X, Y) => { c.fillStyle = 'rgba(150,186,214,.35)'; c.beginPath(); c.ellipse(X, Y, r, r * k, rot, 0, TAU); c.fill(); c.strokeStyle = 'rgba(240,250,255,.45)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(X, Y, r * .8, r * k * .7, rot, PI * 1.1, PI * 1.7); c.stroke() }) }
  return cv;
}
/* —— 色调图：每片区域一个颜色；黑水从北边的石门流下来，穿过黑水滩往南出图 —— */
function bakeTintYoudu(Z) {
  const K = .1, cv = mkCv(Z.w * K, Z.h * KY * K), c = cv.getContext('2d'); c.setTransform(K, 0, 0, K * KY, Z.w / 2 * K, Z.h / 2 * KY * K);
  const blob = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, r * .15, x, y, r); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(.6, 'rgba(' + col + ',' + a * .6 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2) };
  const AC = { snowW: '232,238,246', snowE: '232,238,246', black: '20,24,34', pine: '24,52,58', fire: '150,52,24', hive: '168,128,58', leop: '46,38,64' };
  for (const A of Z.areas) blob(A.x, A.y, A.r * 1.5, AC[A.id] || '120,130,140', A.id === 'fire' ? .55 : A.id.indexOf('snow') === 0 ? .42 : .5);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const line = (pts, w, col, als) => { for (const [k, al] of als) { c.strokeStyle = 'rgba(' + col + ',' + al + ')'; c.lineWidth = w * k; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke() } };
  const dr = Z.gate; line(YOUDU_RIVER, 96, '8,10,18', [[2.2, .12], [1.4, .3], [.8, .55]]);      // 黑水
  line(YOUDU_RIVER, 8, '200,214,230', [[1, .16]]);      // 水面上一道反光
  // 路：两个营地各一条，先到雪坡，再上黑水滩，然后分去西边的松岭、东边的地火谷，最后都通到北边的石门
  for (const f of ['seal', 'star']) { const cp = Z.camp[f], sg = f === 'seal' ? -1 : 1; line([cp, [sg * 700, 800], [sg * 260, 600], [sg * 220, 200], [sg * 860, 40], [sg < 0 ? -560 : 640, -700], [dr[0] + sg * 90, dr[1] + 130]], 50, '150,140,120', [[2.2, .08], [1.4, .14], [1, .2]]); blob(cp[0], cp[1], 300, '190,150,100', .42) }
  blob(dr[0], dr[1], 300, '70,50,110', .5); blob(Z.elites[0].x, Z.elites[0].y, 160, '200,210,220', .35);
  c.setTransform(1, 0, 0, 1, 0, 0); const W = cv.width, H = cv.height;
  for (const [x0, y0, x1, y1] of [[0, 0, W * .09, 0], [W, 0, W * .91, 0], [0, 0, 0, H * .1], [0, H, 0, H * .9]]) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(6,8,12,.96)'); g.addColorStop(1, 'rgba(6,8,12,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H) }
  return cv;
}
/* 黑水流过的地方（色调图画它，景物沿着它摆冰凌和黑石） */
const YOUDU_RIVER = [[20, -960], [-60, -760], [80, -420], [-40, -80], [30, 260], [-20, 560], [10, 900], [0, 1300]];
/* —— 景物 —— */
/* 雪松：三层尖顶的深青松，每层上沿压着雪 */
function bakeSnowPine(sd, BS) {
  const R = mkRng(sd), W = 120, H = 210, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 10; c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(cx + 6, by, 36, 10, 0, 0, TAU); c.fill();
  c.fillStyle = '#3a2c22'; c.strokeStyle = INKC; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx - 6, by); c.lineTo(cx - 4, by - 40); c.lineTo(cx + 4, by - 40); c.lineTo(cx + 6, by); c.closePath(); c.fill(); c.stroke();
  const lean = (R() - .5) * 6, tiers = 3 + (R() < .4 ? 1 : 0), top = by - 176 - R() * 20;
  for (let i = 0; i < tiers; i++) {
    const k = i / (tiers - 1 || 1), y0 = lerp(top, by - 92, k) , y1 = lerp(by - 120, by - 26, k), hw = lerp(22, 50, k) + R() * 6, x = cx + lean * (1 - k);
    const P = [[x, y0], [x + hw * .55, y1 - 14], [x + hw, y1], [x + hw * .2, y1 - 6], [x - hw * .2, y1 - 6], [x - hw, y1], [x - hw * .55, y1 - 14]];
    c.beginPath(); P.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = '#1c3236'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.6; c.stroke();
    c.beginPath(); c.moveTo(x, y0); c.lineTo(x - hw * .55, y1 - 14); c.lineTo(x - hw, y1); c.lineTo(x - hw * .2, y1 - 6); c.closePath(); c.fillStyle = '#2b4a4c'; c.fill();      // 亮面在左
    // 雪：顺着上沿一条白边，往下挂几个雪团
    c.beginPath(); c.moveTo(x, y0 + 2); c.lineTo(x - hw * .5, y1 - 15); c.quadraticCurveTo(x - hw * .3, y1 - 22, x - hw * .05, y0 + 22); c.quadraticCurveTo(x + hw * .2, y1 - 20, x + hw * .45, y1 - 16); c.closePath(); c.fillStyle = '#e4ecf4'; c.fill(); c.strokeStyle = 'rgba(12,11,10,.7)'; c.lineWidth = 1; c.stroke();
    for (const sx of [-1, 1]) { c.fillStyle = sx < 0 ? '#eef4fa' : '#b8c6d4'; c.beginPath(); c.ellipse(x + sx * hw * .78, y1 - 3, 7, 3.4, 0, 0, TAU); c.fill() }
  }
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 戴雪的黑石：比荒原的石头黑，顶上一层雪 */
function bakeSnowRock(sd, s, BS) {
  const R = mkRng(sd), W = 74 * s, H = 64 * s, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 8 * s; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(cx + 3 * s, by, 29 * s, 9 * s, 0, 0, TAU); c.fill();
  const n = 7, pts = []; for (let i = 0; i < n; i++) { const a = PI + i / (n - 1) * PI, r = (20 + R() * 10) * s; pts.push([cx + Math.cos(a) * r * 1.15, by + Math.sin(a) * r * (1.1 + R() * .5)]) }
  c.beginPath(); c.moveTo(pts[0][0], by); for (const q of pts) c.lineTo(q[0], q[1]); c.lineTo(pts[n - 1][0], by); c.closePath(); c.fillStyle = '#2a2c33'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.5; c.stroke();
  c.beginPath(); c.moveTo(pts[0][0], by); c.lineTo(pts[0][0], pts[0][1]); c.lineTo(pts[1][0], pts[1][1]); c.lineTo(pts[2][0], pts[2][1]); c.lineTo(cx - 3 * s, by - 9 * s); c.closePath(); c.fillStyle = '#41444d'; c.fill();
  c.beginPath(); c.moveTo(pts[1][0], pts[1][1]); for (let i = 2; i < n - 1; i++) c.lineTo(pts[i][0], pts[i][1] - 1); for (let i = n - 2; i >= 1; i--) c.lineTo(pts[i][0] + (R() - .5) * 3 * s, pts[i][1] + (5 + R() * 5) * s); c.closePath(); c.fillStyle = '#e6eef6'; c.fill(); c.strokeStyle = 'rgba(12,11,10,.75)'; c.lineWidth = 1; c.stroke();
  c.fillStyle = 'rgba(150,170,196,.55)'; c.beginPath(); c.ellipse(cx + 8 * s, pts[3][1] + 7 * s, 8 * s, 2.5 * s, 0, 0, TAU); c.fill();
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 冰凌：黑水边上冻起来的几根冰锥 */
function bakeIce(sd, BS) {
  const R = mkRng(sd), W = 70, H = 80, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 8; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(cx, by, 26, 7, 0, 0, TAU); c.fill();
  const n = 4 + (R() * 2 | 0), sp = []; for (let i = 0; i < n; i++) sp.push([cx + (i - (n - 1) / 2) * 10 + (R() - .5) * 6, 24 + R() * 40, 5 + R() * 4, (R() - .5) * 10]); sp.sort((a, b) => a[1] - b[1]);
  for (const [x, h, w, lean] of sp) { const tip = [x + lean, by - h]; c.beginPath(); c.moveTo(x - w, by); c.lineTo(tip[0], tip[1]); c.lineTo(x + w, by); c.closePath(); c.fillStyle = '#7fb0d4'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.3; c.stroke(); c.beginPath(); c.moveTo(x - w, by); c.lineTo(tip[0], tip[1]); c.lineTo(x - w * .1, by); c.closePath(); c.fillStyle = '#d8f0ff'; c.fill() }
  return { cv, ax: cx, ay: by, w: W, h: H, top: 40 };
}
/* 地火口：雪化开的一圈黑地，裂缝里透着红光（带一团火光，见 sceneYoudu 的 glow） */
function bakeVent(sd, BS) {
  const R = mkRng(sd), W = 96, H = 46, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 14; c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(40,30,28,.8)'; c.beginPath(); c.ellipse(cx, by, 44, 13, 0, 0, TAU); c.fill(); c.fillStyle = '#1e1714'; c.beginPath(); c.ellipse(cx, by, 34, 9, 0, 0, TAU); c.fill();
  for (let i = 0; i < 6; i++) { const a = R() * TAU, l = 14 + R() * 18; c.strokeStyle = INKC; c.lineWidth = 3.4; c.beginPath(); c.moveTo(cx, by); c.lineTo(cx + Math.cos(a) * l, by + Math.sin(a) * l * .3); c.stroke(); c.strokeStyle = i % 2 ? '#ff8a3c' : '#ffc46a'; c.lineWidth = 1.5; c.stroke() }
  c.fillStyle = '#ffb050'; c.beginPath(); c.ellipse(cx, by, 7, 2.6, 0, 0, TAU); c.fill();
  for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(60,40,34,.9)'; c.beginPath(); c.ellipse(cx + (R() - .5) * 70, by + (R() - .5) * 16, 3 + R() * 3, 2, 0, 0, TAU); c.fill() }
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 蜂巢石柱：一根歪着的土黄石柱，上面挂着两三个骄虫的巢 */
function bakeHive(sd, BS) {
  const R = mkRng(sd), W = 80, H = 140, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 8, lean = (R() - .5) * 12; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(cx + 3, by, 24, 7, 0, 0, TAU); c.fill();
  const P = [[cx - 16, by], [cx - 12 + lean, by - 100], [cx - 2 + lean, by - 118], [cx + 10 + lean, by - 104], [cx + 16, by]];
  c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = '#6a5636'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.6; c.stroke();
  c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.lineTo(P[1][0], P[1][1]); c.lineTo(P[2][0], P[2][1]); c.lineTo(cx - 2, by); c.closePath(); c.fillStyle = '#8a7148'; c.fill();
  c.fillStyle = '#e6eef6'; c.beginPath(); c.moveTo(P[1][0], P[1][1]); c.lineTo(P[2][0], P[2][1]); c.lineTo(P[3][0], P[3][1]); c.quadraticCurveTo(cx + lean, by - 96, P[1][0], P[1][1]); c.fill();
  for (const [dy, dx, s] of [[70, 14, 1], [40, -16, .8], [92, -10, .7]]) { const x = cx + dx + lean * (dy / 110), y = by - dy, w = 11 * s, h = 17 * s;
    c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fillStyle = '#c89a3a'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.3; c.stroke();
    c.strokeStyle = 'rgba(80,50,20,.75)'; c.lineWidth = 1; for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(x, y + k * h * .32, w * Math.sqrt(1 - (k * .32) ** 2), 2, 0, 0, PI); c.stroke() }
    c.fillStyle = '#2a1a0c'; c.beginPath(); c.ellipse(x, y + h * .45, 2.6 * s, 2 * s, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,230,150,.5)'; c.beginPath(); c.ellipse(x - w * .4, y - h * .3, w * .25, h * .3, 0, 0, TAU); c.fill() }
  return { cv, ax: cx, ay: by, w: W, h: H, top: 70 };
}
/* 兽骨：玄豹岭雪里半埋的一副大骨头 */
function bakeBones(sd, BS) {
  const R = mkRng(sd), W = 90, H = 44, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 10; c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(cx, by, 38, 8, 0, 0, TAU); c.fill();
  for (let i = 0; i < 5; i++) { const x = cx - 22 + i * 10, h = 12 + Math.sin(i / 4 * PI) * 10; c.strokeStyle = INKC; c.lineWidth = 4.6; c.beginPath(); c.moveTo(x, by); c.quadraticCurveTo(x - 5, by - h, x + 4, by - h - 4); c.stroke(); c.strokeStyle = '#d8d0bc'; c.lineWidth = 2.6; c.stroke() }
  c.strokeStyle = INKC; c.lineWidth = 5; c.beginPath(); c.moveTo(cx - 30, by - 4); c.lineTo(cx + 26, by - 6); c.stroke(); c.strokeStyle = '#e8e0cc'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.ellipse(cx + 30, by - 8, 9, 6, -.3, 0, TAU); c.fillStyle = '#e8e0cc'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.3; c.stroke(); c.fillStyle = '#1a1612'; c.beginPath(); c.arc(cx + 31, by - 9, 2, 0, TAU); c.fill();
  c.fillStyle = 'rgba(232,238,246,.85)'; c.beginPath(); c.ellipse(cx - 8, by + 1, 26, 4, 0, 0, TAU); c.fill();
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 雪莲：地上能采的（任务「雪莲」） */
function bakeLotus(BS) {
  const W = 34, H = 34, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 7; c.lineJoin = 'round'; c.strokeStyle = INKC; c.lineWidth = 1.2;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(cx, by, 11, 4, 0, 0, TAU); c.fill();
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * 8, by - 2, 7, 2.6, sx * .3, 0, TAU); c.fillStyle = '#4f7a54'; c.fill(); c.stroke() }
  const pet = (a, l, w, col) => { c.save(); c.translate(cx, by - 5); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-w, -l * .5, 0, -l); c.quadraticCurveTo(w, -l * .5, 0, 0); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); c.restore() };
  for (const a of [-1, 1]) pet(a * .75, 12, 4.4, '#cfd9ef'); for (const a of [-.35, .35]) pet(a, 15, 4.6, '#e6ecfa'); pet(0, 17, 4.8, '#f6f8ff');
  c.fillStyle = '#f0c860'; c.beginPath(); c.arc(cx, by - 7, 2.2, 0, TAU); c.fill();
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 黑水之门：山顶一道黑石门，两扇门板上缠着锁链、贴着朱红的封条，门缝里往外渗黑水和紫光 */
function bakeYDoor(BS) {
  const W = 320, H = 280, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 24, R = mkRng(77); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INKC; c.lineWidth = 1.8;
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(cx, by + 4, 150, 24, 0, 0, TAU); c.fill();
  // 后面的山岩
  c.beginPath(); c.moveTo(cx - 150, by); c.lineTo(cx - 140, by - 120); c.lineTo(cx - 96, by - 200); c.lineTo(cx - 40, by - 236); c.lineTo(cx + 30, by - 244); c.lineTo(cx + 100, by - 206); c.lineTo(cx + 140, by - 130); c.lineTo(cx + 152, by); c.closePath(); c.fillStyle = '#25242c'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(cx - 150, by); c.lineTo(cx - 140, by - 120); c.lineTo(cx - 96, by - 200); c.lineTo(cx - 40, by - 236); c.lineTo(cx - 56, by - 120); c.lineTo(cx - 90, by); c.closePath(); c.fillStyle = '#3a3944'; c.fill();
  c.beginPath(); c.moveTo(cx - 96, by - 200); c.lineTo(cx - 40, by - 236); c.lineTo(cx + 30, by - 244); c.lineTo(cx + 100, by - 206); c.quadraticCurveTo(cx + 20, by - 214, cx - 30, by - 206); c.quadraticCurveTo(cx - 70, by - 196, cx - 96, by - 200); c.closePath(); c.fillStyle = '#e4ecf4'; c.fill(); c.strokeStyle = 'rgba(12,11,10,.8)'; c.lineWidth = 1.2; c.stroke();
  // 门框：两根方柱加一道横梁
  const post = (x) => { c.beginPath(); c.rect(x - 14, by - 170, 28, 170); c.fillStyle = '#34333c'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.8; c.stroke(); c.fillStyle = '#4a4954'; c.fillRect(x - 13, by - 169, 10, 168); c.fillStyle = '#e4ecf4'; c.fillRect(x - 15, by - 174, 30, 5) };
  post(cx - 78); post(cx + 78);
  c.beginPath(); c.moveTo(cx - 108, by - 168); c.lineTo(cx + 108, by - 168); c.lineTo(cx + 98, by - 190); c.lineTo(cx - 98, by - 190); c.closePath(); c.fillStyle = '#2c2b34'; c.fill(); c.strokeStyle = INKC; c.lineWidth = 1.8; c.stroke(); c.fillStyle = '#e4ecf4'; c.beginPath(); c.moveTo(cx - 100, by - 190); c.lineTo(cx + 100, by - 190); c.lineTo(cx + 94, by - 196); c.lineTo(cx - 94, by - 196); c.closePath(); c.fill();
  c.fillStyle = '#c8a050'; c.font = '700 14px serif'; c.textAlign = 'center'; c.fillText('黑　水', cx, by - 174);
  // 两扇门板
  for (const sx of [-1, 1]) { const x0 = cx + sx * 64, x1 = cx + sx * 2; c.beginPath(); c.moveTo(x0, by); c.lineTo(x0, by - 164); c.lineTo(x1, by - 164); c.lineTo(x1, by); c.closePath(); c.fillStyle = sx < 0 ? '#1e1d26' : '#16151c'; c.fill(); c.stroke();
    for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { c.fillStyle = '#5a5866'; c.beginPath(); c.arc(cx + sx * (14 + j * 18), by - 30 - k * 36, 2.4, 0, TAU); c.fill() } }
  // 门缝里渗出来的紫光
  const g = c.createLinearGradient(cx - 10, 0, cx + 10, 0); g.addColorStop(0, 'rgba(150,110,255,0)'); g.addColorStop(.5, 'rgba(190,160,255,.9)'); g.addColorStop(1, 'rgba(150,110,255,0)'); c.fillStyle = g; c.fillRect(cx - 10, by - 164, 20, 164);
  // 锁链：两道斜着交叉
  c.lineWidth = 3; for (const [a, b] of [[[cx - 64, by - 140], [cx + 64, by - 40]], [[cx + 64, by - 140], [cx - 64, by - 40]]]) { const n = 12; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t) + Math.sin(t * PI) * 10; c.strokeStyle = INKC; c.lineWidth = 3.4; c.beginPath(); c.ellipse(x, y, 5, 3, i % 2 ? .6 : -.6, 0, TAU); c.stroke(); c.strokeStyle = '#8a8894'; c.lineWidth = 1.6; c.stroke() } }
  // 朱红的封条：贴在门缝上
  c.save(); c.translate(cx, by - 92); c.rotate(.06); c.fillStyle = '#b8342a'; c.fillRect(-9, -40, 18, 80); c.strokeStyle = INKC; c.lineWidth = 1.3; c.strokeRect(-9, -40, 18, 80); c.fillStyle = '#f0d08a'; c.fillRect(-6, -34, 12, 4); c.fillRect(-6, 30, 12, 4); c.strokeStyle = '#f0d08a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -24); c.lineTo(-3, -10); c.lineTo(3, -2); c.lineTo(-2, 12); c.lineTo(2, 22); c.stroke(); c.restore();
  // 门槛底下流出来的黑水
  c.beginPath(); c.moveTo(cx - 40, by); c.quadraticCurveTo(cx - 30, by + 12, cx - 50, by + 22); c.lineTo(cx + 46, by + 22); c.quadraticCurveTo(cx + 28, by + 12, cx + 40, by); c.closePath(); c.fillStyle = '#0c0d14'; c.fill(); c.strokeStyle = 'rgba(160,180,220,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx - 24, by + 8); c.lineTo(cx - 6, by + 8); c.moveTo(cx + 8, by + 15); c.lineTo(cx + 28, by + 15); c.stroke();
  for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(232,238,246,.8)'; c.beginPath(); c.ellipse(cx - 140 + R() * 280, by - R() * 6, 8 + R() * 10, 3, 0, 0, TAU); c.fill() }
  return { cv, ax: cx, ay: by, w: W, h: H };
}
PIC_SPR.lotus = () => bakeLotus(2); PIC_SPR.ydoor = () => bakeYDoor(1.2);

/* —— 换场地：幽都山 —— */
function sceneYoudu(fac) {
  const Z = ZONES.youshan, key = 'field_' + Z.id; if (SCENE.key === key) return; youshanGateN(); const [BS, SB] = sceneBS(), R = mkRng(4041); SCENE.kind = 'field'; SCENE.key = key; SCENE.tile = spr('tile_' + Z.id, () => bakeTileYoudu(Math.min(BS, 1.5))); SCENE.tint = spr('tint_' + Z.id, () => bakeTintYoudu(Z)); SCENE.props = [];
  SCENE.lim = { x0: -Z.w / 2, x1: Z.w / 2, y0: -Z.h / 2, y1: Z.h / 2 };
  const P = SCENE.props, add = (k, x, y, sp, o) => P.push(Object.assign({ k, x, y, sp }, o)), dr = Z.gate, AR = id => Z.areas.find(a => a.id === id), inA = (x, y) => Z.areas.find(a => len2(a.x - x, a.y - y) < a.r);
  const far = (x, y, d) => { for (const f of ['seal', 'star']) if (len2(x - Z.camp[f][0], y - Z.camp[f][1]) < d) return false; for (const e of Z.elites) if (len2(x - e.x, y - e.y) < 170) return false; return len2(x - dr[0], y - dr[1]) > d };      // 营地、石门、精英站的地方不放东西
  const TS = Math.min(SB, 1.6), rocks = [0, 1, 2, 3, 4].map(i => spr('srock' + i, () => bakeSnowRock(31 + i * 7, .7 + (i % 3) * .28, SB)));
  const pines = [0, 1, 2, 3].map(i => spr('spine' + i, () => bakeSnowPine(870 + i, TS))), ice = [0, 1, 2].map(i => spr('ice' + i, () => bakeIce(880 + i, SB))), vents = [0, 1].map(i => spr('vent' + i, () => bakeVent(890 + i, SB)));
  const hives = [0, 1, 2].map(i => spr('hive' + i, () => bakeHive(900 + i, SB))), bones = [0, 1].map(i => spr('bones' + i, () => bakeBones(910 + i, SB))), lan = spr('lantern', () => bakeLantern(SB)), dead = [0, 1, 2, 3].map(i => spr('tree' + i, () => bakeTree(300 + i, TS)));
  const ring = (A, n, k, f) => { for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * A.r * k; f(A.x + Math.cos(a) * d, A.y + Math.sin(a) * d, i) } };
  const nearRiver = (x, y, d) => { for (let i = 1; i < YOUDU_RIVER.length; i++) { const [ax, ay] = YOUDU_RIVER[i - 1], [bx, by] = YOUDU_RIVER[i], vx = bx - ax, vy = by - ay, t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1); if (len2(x - ax - vx * t, y - ay - vy * t) < d) return true } return false };
  // 到处都有的：戴雪的黑石、零星的雪松；图的四边一圈密林
  for (let i = 0; i < 110; i++) { const x = (R() - .5) * (Z.w - 80), y = (R() - .5) * (Z.h - 80); if (far(x, y, 230) && !nearRiver(x, y, 50)) add('p', x, y, rocks[i % 5]) }
  for (let i = 0; i < 30; i++) { const x = (R() - .5) * (Z.w - 60), y = (R() - .5) * (Z.h - 60), A = inA(x, y); if (far(x, y, 400) && !nearRiver(x, y, 80) && !(A && (A.id === 'black' || A.id === 'fire' || A.id === 'hive'))) add('tree', x, y, pines[i % 4], { sc: .75 + R() * .2 }) }
  for (let i = 0; i < 52; i++) { const x = -Z.w / 2 + (i % 2 ? 30 : Z.w - 30) + (R() - .5) * 60, y = (R() - .5) * Z.h; if (far(x, y, 400)) add('tree', x, y, pines[i % 4], { sc: .95 }) }
  for (let i = 0; i < 26; i++) { const x = (R() - .5) * Z.w, y = -Z.h / 2 + 30 + R() * 50; if (far(x, y, 260)) add('tree', x, y, pines[i % 4], { sc: 1 }) }      // 北边山顶一排
  // 黑水两岸：冰凌
  for (let i = 1; i < YOUDU_RIVER.length; i++) { const [ax, ay] = YOUDU_RIVER[i - 1], [bx, by] = YOUDU_RIVER[i]; for (let k = 0; k < 4; k++) { const t = R(), sx = R() < .5 ? -1 : 1, x = lerp(ax, bx, t) + sx * (56 + R() * 30), y = lerp(ay, by, t) + (R() - .5) * 20; if (far(x, y, 200)) add('p', x, y, ice[(i + k) % 3], { sc: .5 + R() * .3, glow: ['ice', 14, 26, .25], ph: R() * 9 }) } }
  // 寒松岭：雪松林
  ring(AR('pine'), 20, 1.15, (x, y, i) => add('tree', x, y, pines[i % 4], { sc: .72 + R() * .22 }));      // 松树宽，别种太密（挡怪）
  // 地火谷：地火口（冒火光）、烧焦的枯树
  ring(AR('fire'), 12, 1, (x, y, i) => add('p', x, y, vents[i % 2], { sc: .9 + R() * .4, glow: ['fire', 6, 70, .6], ph: R() * 9 }));
  ring(AR('fire'), 10, 1.1, (x, y, i) => add('tree', x, y, dead[i % 4], { sc: .6 + R() * .2 }));
  // 蜂崖：挂蜂巢的石柱
  ring(AR('hive'), 18, 1.05, (x, y, i) => add('p', x, y, hives[i % 3], { sc: .85 + R() * .35, glow: i % 3 ? null : ['gold', 60, 36, .3], ph: R() * 9 }));
  // 玄豹岭：兽骨、雪松、黑石
  ring(AR('leop'), 12, 1.05, (x, y, i) => add('p', x, y, bones[i % 2], { sc: .9 + R() * .3 }));
  ring(AR('leop'), 9, 1.15, (x, y, i) => add('tree', x, y, pines[i % 4], { sc: .75 + R() * .2 }));
  // 雪坡：零星的雪松和石头
  for (const id of ['snowW', 'snowE']) ring(AR(id), 10, 1.1, (x, y, i) => { if (far(x, y, 260)) add(i % 2 ? 'p' : 'tree', x, y, i % 2 ? rocks[i % 5] : pines[i % 4], { sc: .8 + R() * .2 }) });
  // 营地：西陆是帐篷（盖着雪）；东土有丙的东方营地就用它
  const cr = spr('crate', () => bakeCrate(SB)), bz = spr('braz', () => bakeBrazier(SB));
  for (const f of ['seal', 'star']) { const [cx, cy] = Z.camp[f], col = f === 'seal' ? '#3e5278' : '#7a3a2c', tn = spr('tent_' + f, () => bakeTent(f === 'seal' ? '#4a5a78' : '#7a4a36', SB)), bn = spr('ban_' + f, () => bakeBanner(col, f === 'seal' ? '#d8c070' : '#f0c890', SB));
    if (f === 'star' && typeof campStar === 'function' && campStar(add, cx, cy, 'youshan')) { add('tree', cx - 300, cy - 130, pines[1], { sc: .9 }); add('tree', cx + 310, cy - 140, pines[2], { sc: .9 }); continue }      /* 东土的营地换成东方样子（34_stage.js，合并丙以后有） */
    add('p', cx - 150, cy - 95, tn); add('p', cx + 20, cy - 150, tn); add('p', cx + 170, cy - 85, tn); add('p', cx - 60, cy - 70, bn); add('p', cx + 100, cy - 60, bn); add('brazier', cx + 10, cy + 20, bz, { ph: 1, big: 1 }); add('p', cx - 190, cy + 10, cr); add('p', cx + 215, cy + 30, cr);
    add('p', cx - 240, cy - 30, lan, { glow: ['gold', 48, 64, .5], ph: 1 }); add('p', cx + 250, cy - 20, lan, { glow: ['gold', 48, 64, .5], ph: 3 }); add('tree', cx - 300, cy - 130, pines[1], { sc: .9 }); add('tree', cx + 310, cy - 140, pines[2], { sc: .9 }) }
  // 路口的石灯
  for (const [x, y] of [[-260, 600], [260, 600], [-220, 200], [220, 200], [-160, -420], [180, -440], [-150, -820], [190, -840]]) add('p', x, y, lan, { glow: ['gold', 48, 64, .5], ph: x });
  // 白首的石台：一圈戴雪的黑石
  { const e = Z.elites[0]; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3; add('p', e.x + Math.cos(a) * 200, e.y + Math.sin(a) * 120, rocks[i % 5], { sc: 1.1 }) } }
  // 黑水之门
  add('p', dr[0], dr[1] - 40, spr('pic_ydoor_f', () => bakeYDoor(Math.min(SB, 1.8))), { glow: ['violet', 70, 160, .55], ph: 0 });
  for (const sx of [-1, 1]) { add('p', dr[0] + sx * 220, dr[1] + 50, lan, { glow: ['gold', 48, 64, .5], ph: sx }); add('p', dr[0] + sx * 150, dr[1] + 90, ice[sx > 0 ? 1 : 2], { sc: .65, glow: ['ice', 14, 26, .25] }) }
  SCENE.props = P.filter(o => !Z.elites.some(e => len2(o.x - e.x, o.y - e.y) < 170)); SCENE.props.sort((a, b) => a.y - b.y);      // 精英站的地方清出一块空地
}
SCENE_FN.youshan = sceneYoudu; TINT_FN.youshan = Z => bakeTintYoudu(Z); ZONE_BG.youshan = '#5e6874';

/* —— 建角色页的试玩牌子：TEST_LV 里不超过等级上限的几档（现在 10 / 20 / 30，开到 40 级自己多出一个）。
   每个牌子是那一级的胸甲图标加数字，看图不看字；选中描金边，右边的人换上那一级的一身绿装；再点一下取消（就是从 1 级开始的新角色） —— */
function buildTestLv() {
  const el = $('#ctlv'); if (!el) return; const C = CLS[NEW.cls];
  el.innerHTML = '<i>试玩</i>' + testLvs().map(l => '<button class="' + (NEW.tlv === l ? 'on' : '') + '" data-lv="' + l + '">' + cvs('data-it="' + greenFor(NEW.cls, 'chest', tierOf(l)) + '"', 22) + l + '</button>').join('');
  for (const b of $$('#ctlv button')) b.onclick = () => { sfx('click'); const l = +b.dataset.lv; NEW.tlv = NEW.tlv === l ? 0 : l; buildCreate() };
}
