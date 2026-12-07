/* ================= 设计语言：漆、帛、云气 =================
   山海经成书在战国到汉。那时候的东西长这样：黑漆底上朱红和金的云气纹（漆器）、
   赭色的帛上画着日中金乌、扶桑、月、山、海（帛画）、每个形象旁边一块竖写的榜题（画像石、古本山海经图）。
   颜料是经里自己写的那些：丹（朱砂）、青（石青）、雄黄、金、白垩、墨。 */
const H3 = {
  xuan: '#17120f', xuan2: '#241b16', xuan3: '#34271e', bo: '#e6d6b2', bo2: '#d2bd92', bo3: '#b89b6c',
  zhu: '#b8321f', zhuD: '#7c2014', zhuL: '#de5d3e', jin: '#c9a24b', jinL: '#efd58c', jinD: '#8a6a2a',
  qing: '#1f6480', qingD: '#123c4e', qingL: '#4b9fbd', lv: '#2f7f6a', lvD: '#1c4f43', lvL: '#63b59b',
  huang: '#d99a2b', bai: '#f4ecd9', mo: '#1b1511',
};
const FT = '"Ma Shan Zheng","STKaiti","KaiTi","Kaiti SC",serif', FB = '"Songti SC","Noto Serif CJK SC","Noto Serif SC","SimSun",serif';
function onC(g, fn) { const oc = c; c = g; try { return fn(); } finally { c = oc; } }
function mkCv(w, h, k = 1) { const cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); const g = cv.getContext('2d'); g.scale(k, k); return [cv, g]; }
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }

/* ---------- 云气纹：一个卷，拖一条尾 ---------- */
function yunqi(x, y, r, a0, dir, col, w = 1.8, tail = 2.2) {
  const p = [], sx = x + Math.cos(a0) * r, sy = y + Math.sin(a0) * r, tx = -Math.sin(a0) * dir, ty = Math.cos(a0) * dir;
  for (let i = 0; i < 10; i++) { const u = 1 - i / 10, d = u * r * tail; p.push([sx - tx * d + Math.cos(a0) * r * .5 * u * u, sy - ty * d + Math.sin(a0) * r * .5 * u * u]); }
  for (let i = 0; i <= 26; i++) { const u = i / 26, an = a0 + dir * u * 1.4 * TAU, rr = r * (1 - u * .85); p.push([x + Math.cos(an) * rr, y + Math.sin(an) * rr]); }
  brushP(p, u => w * (.18 + Math.sin(Math.pow(u, .7) * Math.PI) + (u > .92 ? (u - .92) * 9 : 0)), col);
}
// 一朵云：三四个卷凑在一起
function yunduo(x, y, s, col, seed = 1) { const r = rng(seed); yunqi(x, y, 9 * s, -1.2, 1, col, 1.6 * s, 2.6); yunqi(x + 13 * s, y - 5 * s, 7 * s, -1.6, 1, col, 1.4 * s, 1.2); yunqi(x - 12 * s, y + 3 * s, 6 * s, -.6, -1, col, 1.3 * s, 2 + r()); }
// 回纹：一排方的卷
function leiwen(x, y, w, h, col, lw = 1) {
  c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'miter'; const s = h, n = Math.max(1, Math.round(w / (s * 1.3))), st = w / n;
  for (let i = 0; i < n; i++) { const ox = x + i * st + (st - s) / 2, oy = y; c.beginPath(); c.moveTo(ox, oy + s); c.lineTo(ox, oy); c.lineTo(ox + s, oy); c.lineTo(ox + s, oy + s * .72); c.lineTo(ox + s * .3, oy + s * .72); c.lineTo(ox + s * .3, oy + s * .34); c.lineTo(ox + s * .68, oy + s * .34); c.stroke(); }
}
/* ---------- 底子 ---------- */
// 帛：赭黄的绢，有丝缕和水渍
function silkTex(w, h, seed = 1, base = H3.bo) {
  const [cv, g] = mkCv(w, h), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 700; i++) { const x = r() * w, y = r() * h, rr = 12 + r() * 44, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, r() < .55 ? 'rgba(122,84,40,.075)' : 'rgba(255,247,224,.09)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  g.globalAlpha = .055; g.strokeStyle = '#5a3c1c'; g.lineWidth = .5; g.beginPath();
  for (let y = 0; y < h; y += 2) { g.moveTo(0, y + r()); g.lineTo(w, y + r()); } for (let x = 0; x < w; x += 2) { g.moveTo(x + r(), 0); g.lineTo(x + r(), h); } g.stroke(); g.globalAlpha = 1;
  return cv;
}
// 漆：近黑的赭，隐隐的朱红云气
function lacqTex(w, h, seed = 3, base = H3.xuan) {
  const [cv, g] = mkCv(w, h), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) { const x = r() * w, y = r() * h, rr = 30 + r() * 70, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, r() < .5 ? 'rgba(130,44,22,.07)' : 'rgba(0,0,0,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  onC(g, () => { for (let i = 0; i < 9; i++) yunqi(r() * w, r() * h, 9 + r() * 15, r() * TAU, r() < .5 ? 1 : -1, i % 3 ? 'rgba(184,50,31,.11)' : 'rgba(201,162,75,.08)', 1.5 + r() * 1.2); });
  return cv;
}
/* ---------- 小物件图标 ---------- */
const ICON_CACHE = {};
function iconURL(n, S = 44) {
  if (ICON_CACHE[n]) return ICON_CACHE[n];
  const [cv, g] = mkCv(S, S, 3); g.translate(S / 2, S / 2); g.scale(S / 44, S / 44);
  onC(g, () => ({
    ding() { // 铜鼎：挂机攒下的东西都在里面
      glow(0, -12, 16, 'rgba(240,200,110,.55)');
      for (const [x, y, s] of [[-5, -15, 2.4], [3, -18, 1.8], [7, -13, 1.5]]) { c.fillStyle = H3.jinL; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); }
      c.fillStyle = lgrad(0, -8, 0, 16, [[0, '#5fa08a'], [.5, '#2f6b5c'], [1, '#183c34']]);
      c.beginPath(); c.moveTo(-15, -8); c.lineTo(15, -8); c.quadraticCurveTo(15, 9, 7, 10); c.lineTo(-7, 10); c.quadraticCurveTo(-15, 9, -15, -8); c.fill();
      c.fillStyle = '#244f45'; for (const x of [-11, 0, 11]) { c.beginPath(); c.moveTo(x - 2.6, 8); c.lineTo(x + 2.6, 8); c.lineTo(x + 1.6 + (x > 0 ? 1.5 : x < 0 ? -1.5 : 0), 19); c.lineTo(x - 1.6 + (x > 0 ? 1.5 : x < 0 ? -1.5 : 0), 19); c.fill(); }
      c.strokeStyle = '#2f6b5c'; c.lineWidth = 2.6; for (const x of [-11, 11]) { c.beginPath(); c.moveTo(x - 2.5, -8); c.lineTo(x - 2.5, -15); c.lineTo(x + 2.5, -15); c.lineTo(x + 2.5, -8); c.stroke(); }
      c.fillStyle = H3.jin; c.fillRect(-16.5, -9.5, 33, 2.4); leiwen(-12, -4, 24, 6, 'rgba(239,213,140,.8)', 1);
    },
    fu() { // 灵符：黄纸朱字
      c.save(); c.rotate(-.12); c.fillStyle = lgrad(0, -19, 0, 19, [[0, '#f0d58c'], [1, '#d9a94a']]); c.fillRect(-9, -19, 18, 38);
      c.strokeStyle = H3.zhu; c.lineWidth = 1; c.strokeRect(-7, -17, 14, 34);
      brushP(qPts(-4, -12, 5, -10, 0, -5, 8), W_LEAF(2.6), H3.zhu); brushP(cPts(0, -5, -6, 0, 6, 3, -3, 8, 12), W_LEAF(2.8), H3.zhu); brushP(qPts(-3, 8, 4, 10, 1, 15, 8), W_TAPER(2.4, .4), H3.zhu); c.restore();
    },
    men() { // 秘境：山里一道发光的门
      c.fillStyle = lgrad(0, -18, 0, 18, [[0, '#3f93b4'], [1, '#1c4f43']]); c.beginPath(); c.moveTo(-19, 18); c.bezierCurveTo(-14, -2, -6, -8, -2, -19); c.bezierCurveTo(4, -6, 14, -4, 19, 18); c.fill();
      c.strokeStyle = H3.jinL; c.lineWidth = .9; c.stroke();
      c.fillStyle = H3.mo; c.beginPath(); c.moveTo(-7, 18); c.lineTo(-7, 5); c.quadraticCurveTo(0, -5, 7, 5); c.lineTo(7, 18); c.fill();
      glow(0, 10, 9, 'rgba(240,200,110,.9)'); yunqi(0, 9, 3.6, 0, 1, 'rgba(255,240,200,.9)', 1, 1);
    },
    yu() { // 玉屑：几片碎玉
      glow(0, 0, 19, 'rgba(120,210,170,.4)');
      for (const [x, y, s, r] of [[-7, 4, 1.25, -.3], [7, -5, 1.1, .4], [6, 10, .85, .1], [-4, -10, .8, -.6]]) { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = lgrad(-6, -6, 6, 6, [[0, '#e2f7ea'], [.5, '#63b59b'], [1, '#1c4f43']]); c.beginPath(); c.moveTo(0, -8 * s); c.lineTo(6 * s, -1 * s); c.lineTo(2.5 * s, 8 * s); c.lineTo(-5 * s, 4 * s); c.lineTo(-6 * s, -3 * s); c.closePath(); c.fill(); c.strokeStyle = 'rgba(239,246,236,.85)'; c.lineWidth = .9; c.stroke(); c.restore(); }
    },
    sou() { // 御魂：一枚朱红的玉璧
      glow(0, 0, 21, 'rgba(220,80,50,.45)'); c.fillStyle = rgrad(0, -2, 2, 17, [[0, '#30241c'], [.42, '#30241c'], [.48, '#c8402a'], [.9, '#e0603a'], [1, '#120d0a']]); c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = 1.3; c.stroke(); c.strokeStyle = 'rgba(239,213,140,.65)'; c.lineWidth = .9; c.beginPath(); c.arc(0, 0, 7.5, 0, TAU); c.stroke();
    },
    ri() { // 今日：一轮日头，底下两笔云
      glow(0, -4, 21, 'rgba(244,116,52,.5)'); c.fillStyle = rgrad(-3, -8, 1, 15, [[0, '#f6804a'], [.7, '#d03e24'], [1, '#a62816']]); c.beginPath(); c.arc(0, -5, 12, 0, TAU); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = 1; c.stroke();
      yunqi(-8, 11, 5, -1.2, 1, 'rgba(244,236,217,.95)', 1.7, 2.2); yunqi(9, 13, 4.2, -1.8, -1, 'rgba(244,236,217,.95)', 1.5, 2);
    },
  })[n]());
  return ICON_CACHE[n] = cv.toDataURL();
}
/* ---------- 把底子交给样式表 ---------- */
function installTextures() {
  const st = document.documentElement.style;
  st.setProperty('--tex-lacq', `url(${lacqTex(260, 260, 3).toDataURL()})`);
  st.setProperty('--tex-lacq2', `url(${lacqTex(220, 220, 9, H3.xuan2).toDataURL()})`);
  st.setProperty('--tex-silk', `url(${silkTex(240, 240, 2).toDataURL()})`);
  // 一条云气边：朱底金卷，横着铺
  const [b, g] = mkCv(96, 14, 3); g.fillStyle = H3.zhuD; g.fillRect(0, 0, 96, 14);
  onC(g, () => { for (let i = 0; i < 4; i++) yunqi(12 + i * 24, 7.5, 4.2, i % 2 ? 2 : -1.2, i % 2 ? -1 : 1, 'rgba(239,213,140,.85)', 1.1, 1.9); }); g.fillStyle = H3.jin; g.fillRect(0, 0, 96, 1); g.fillRect(0, 13, 96, 1);
  st.setProperty('--tex-band', `url(${b.toDataURL()})`);
}
