/* ================= 笔触工具（水墨工笔：笔锋粗细、墨色浓淡、点朱砂和金） ================= */
// 画到哪块画布上，就把 c 指过去
let c = null;
const PAPER = '#efe6d3', INK = '#1c1915', RED = '#b3392b', GOLD = '#c39a3a', JADE = '#3f7f74';
function qPts(x0, y0, cx, cy, x1, y1, n = 12) { const a = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; a.push([v * v * x0 + 2 * v * u * cx + u * u * x1, v * v * y0 + 2 * v * u * cy + u * u * y1]); } return a; }
function cPts(x0, y0, ax, ay, bx, by, x1, y1, n = 16) { const a = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; a.push([v * v * v * x0 + 3 * v * v * u * ax + 3 * v * u * u * bx + u * u * u * x1, v * v * v * y0 + 3 * v * v * u * ay + 3 * v * u * u * by + u * u * u * y1]); } return a; }
// 沿一串点画一笔：宽度由 wf(u) 给（u 从 0 到 1）
function brushP(p, wf, col) {
  const n = p.length, L = [], R2 = [];
  for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const w = wf(i / (n - 1)) / 2; L.push([p[i][0] - dy * w, p[i][1] + dx * w]); R2.push([p[i][0] + dy * w, p[i][1] - dx * w]); }
  c.fillStyle = col; c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (let i = 1; i < n; i++) c.lineTo(L[i][0], L[i][1]); for (let i = n - 1; i >= 0; i--) c.lineTo(R2[i][0], R2[i][1]); c.closePath(); c.fill();
}
const W_TAPER = (a, b) => u => a + (b - a) * u, W_LEAF = (m, p = .8) => u => m * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.02)), p), W_PLUME = m => u => m * Math.pow(Math.sin(Math.PI * Math.min(.98, u)), .55) * (1 - u * .35);
function stroke2(x0, y0, cx, cy, x1, y1, w0, w1, col) { brushP(qPts(x0, y0, cx, cy, x1, y1), W_TAPER(w0, w1), col); }
function tuft(x, y, a, len, w, col, bend = .25) { const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, mx = (x + ex) / 2 - Math.sin(a) * len * bend, my = (y + ey) / 2 + Math.cos(a) * len * bend; stroke2(x, y, mx, my, ex, ey, w, .3, col); }
function lgrad(x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
function rgrad(x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
function glow(x, y, r, col) { c.fillStyle = rgrad(x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function stunStars(x, y, t, n = 3, rx = 14) { c.fillStyle = GOLD; for (let i = 0; i < n; i++) { const a = t * 4 + i * TAU / n; c.beginPath(); c.arc(x + Math.cos(a) * rx, y + Math.sin(a) * 4, 2.4, 0, TAU); c.fill(); } }
function eyeAlmond(x, y, w, h, rot, iris, pupil, slit) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = iris; c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, -h * 1.6, w, 0); c.quadraticCurveTo(0, h * 1.1, -w, 0); c.fill();
  c.fillStyle = pupil; c.beginPath(); if (slit) c.ellipse(w * .12, 0, w * .16, h * .85, 0, 0, TAU); else c.arc(w * .1, 0, h * .6, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,250,235,.85)'; c.beginPath(); c.arc(-w * .25, -h * .35, Math.max(.6, h * .22), 0, TAU); c.fill(); c.restore();
}
function eyeRound(x, y, r, iris, ring) { c.fillStyle = ring || INK; c.beginPath(); c.arc(x, y, r + 1, 0, TAU); c.fill(); c.fillStyle = iris; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#140e0c'; c.beginPath(); c.arc(x + r * .15, y, r * .55, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,250,235,.9)'; c.beginPath(); c.arc(x - r * .3, y - r * .35, Math.max(.6, r * .25), 0, TAU); c.fill(); }
// 用一串点画一个闭合的身子（贝塞尔），给渐变
function blob(pts, fill) { c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 6) c.bezierCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], pts[i + 4], pts[i + 5]); c.closePath(); c.fill(); }
function inkLine(pts, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); }
// 地上一团淡墨影子
function shadow(x, y, rx, ry, a = .22) { c.fillStyle = rgrad(x, y, 0, rx, [[0, `rgba(28,25,21,${a})`], [1, 'rgba(28,25,21,0)']]); c.save(); c.translate(x, y); c.scale(1, ry / rx); c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }
// 爪子（三根白爪）
function claws(px, py, s = 1, col = '#efe6d3') { c.fillStyle = col; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(px + (2 + k * 1.6) * s, py + (-1.5 + k * 1.2) * s); c.lineTo(px + (6 + k * 1.4) * s, py + (.5 + k * 1.2) * s); c.lineTo(px + (2.5 + k * 1.6) * s, py + (.5 + k * 1.2) * s); c.fill(); } }
// 兽腿：一笔两段，末端爪垫
function leg(x0, y0, kx, ky, px, py, w, col, paw = 1) { brushP(qPts(x0, y0, kx, ky, px, py, 10), u => w * (1 - u * .5) + (u > .85 ? 1.6 : 0), col); if (paw) { c.fillStyle = col; c.beginPath(); c.ellipse(px + 1.2, py, w * .42, w * .28, 0, 0, TAU); c.fill(); } }
// 蹄腿（马、鹿）
function hoofLeg(x0, y0, kx, ky, px, py, w, col, hoof = '#2a201a') { brushP(qPts(x0, y0, kx, ky, px, py - 3, 10), u => w * (1 - u * .62), col); c.fillStyle = hoof; c.beginPath(); c.moveTo(px - 2.6, py - 3.5); c.lineTo(px + 3, py - 3.5); c.lineTo(px + 3.6, py + .5); c.lineTo(px - 3, py + .5); c.closePath(); c.fill(); }
// 鸟腿
function birdLeg(x0, y0, kx, ky, px, py, col, w = 2.2) { c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(kx, ky); c.lineTo(px, py); c.stroke(); c.lineWidth = w * .7; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 6, py + .5); c.moveTo(px, py); c.lineTo(px - 4, py + 1); c.moveTo(px, py); c.lineTo(px + 3, py + 2.2); c.stroke(); }
// 羽翼：从肩部甩出一扇（借穷奇的画法，参数化）
function wing(x, y, fl, sc, D, M, tip, rot = 0, n1 = 4, n2 = 4) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); const aw = -1.95 + fl * .38, wx = Math.cos(aw) * 26, wy = Math.sin(aw) * 26;
  for (let j = n1 + n2; j >= 0; j--) {
    const u = Math.min(1, j / n1), bx = wx * u, by = wy * u, a = aw - .95 - (j <= n1 ? (n1 - j) * .12 : -(j - n1) * .2), L = j <= n1 ? 22 + j * 3 : 34 + (j - n1) * 7, ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L, nx = -Math.sin(a), ny = Math.cos(a);
    brushP(qPts(bx, by, (bx + ex) / 2 + nx * 3, (by + ey) / 2 + ny * 3, ex, ey, 10), W_PLUME(j <= n1 ? 10 : 9), lgrad(bx, by, ex, ey, [[0, D], [.55, M], [1, tip]]));
    c.strokeStyle = 'rgba(245,232,210,.3)'; c.lineWidth = .7; c.beginPath(); c.moveTo(bx + (ex - bx) * .15, by + (ey - by) * .15); c.lineTo(bx + (ex - bx) * .95, by + (ey - by) * .95); c.stroke();
  }
  for (let j = 0; j < 6; j++) { const u = j / 5, bx = wx * u * .9, by = wy * u * .9, a = aw - 1.1 - u * .2; brushP(qPts(bx, by, bx + Math.cos(a) * 6, by + Math.sin(a) * 6, bx + Math.cos(a) * 13, by + Math.sin(a) * 13, 6), W_PLUME(8), D); }
  brushP(qPts(0, 0, wx * .5 - 3, wy * .5, wx, wy, 8), W_TAPER(8, 4), D);
  c.restore();
}
// 收拢的翅膀（贴在身上）
function foldWing(x, y, L, H, D, M, Lt, ang = .15) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = lgrad(0, -H, 0, H, [[0, D], [.6, M], [1, Lt]]); c.beginPath(); c.moveTo(L * .45, -H * .7); c.bezierCurveTo(L * .2, -H * 1.1, -L * .4, -H * .6, -L, H * .1); c.bezierCurveTo(-L * .6, H * .5, 0, H * .6, L * .45, H * .3); c.closePath(); c.fill();
  for (let i = 0; i < 6; i++) { const u = i / 5; brushP(qPts(L * .2 - u * L * .5, -H * .35 + u * H * .3, -L * .3 - u * L * .4, H * .05 + u * H * .2, -L * .75 - u * L * .3, H * .15 + u * H * .1, 6), W_PLUME(4.5 - u * 1.2), D); }
  c.strokeStyle = 'rgba(245,232,210,.28)'; c.lineWidth = .7; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(L * .3 - i * 6, -H * .45 + i * 3); c.quadraticCurveTo(-L * .3, -H * .1 + i * 3, -L * .85, H * .1 + i * 2); c.stroke(); }
  c.restore();
}
