/* ================= 卡面、卡背、场景 ================= */
const FONT_T = '"Ma Shan Zheng","STKaiti","KaiTi","Kaiti SC",serif';
const FONT_B = '"Noto Serif SC","Songti SC","SimSun",serif';
// 纸纹：一张小噪点图，铺满用
let PAPER_PAT = null;
function paperPattern(ctx) {
  if (PAPER_PAT) return PAPER_PAT;
  const p = document.createElement('canvas'); p.width = p.height = 160; const g = p.getContext('2d'), r = rng(7);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(90,70,40,${r() * .05})`; g.fillRect(r() * 160, r() * 160, 1 + r() * 1.5, 1 + r() * 1.5); }
  g.strokeStyle = 'rgba(120,100,70,.06)'; g.lineWidth = .6; for (let i = 0; i < 40; i++) { const x = r() * 160, y = r() * 160, a = r() * TAU, L = 6 + r() * 16; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1) * L * .5, y + Math.sin(a + 1) * L * .5, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  PAPER_PAT = ctx.createPattern(p, 'repeat'); return PAPER_PAT;
}
// 远山：一层层淡墨
function hills(ctx, w, y0, h, col, seed, amp = 1) {
  const r = rng(seed); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, y0 + h);
  let x = 0; ctx.lineTo(0, y0 + h * .6);
  while (x < w) { const pw = 30 + r() * 60, ph = h * (.3 + r() * .7) * amp; ctx.quadraticCurveTo(x + pw * .35, y0 + h - ph - h * .2, x + pw * .5, y0 + h - ph); ctx.quadraticCurveTo(x + pw * .7, y0 + h - ph * .9, x + pw, y0 + h * (.4 + r() * .4)); x += pw; }
  ctx.lineTo(w, y0 + h); ctx.closePath(); ctx.fill();
}
const SCENE_COL = {
  nan: { sky: ['#e9e4d2', '#e3dcc5'], far: 'rgba(90,120,110,.18)', mid: 'rgba(70,100,90,.28)', near: 'rgba(40,60,52,.42)', ground: '#cfc5a8' },
  xi: { sky: ['#efe2c8', '#e6d2ad'], far: 'rgba(150,110,70,.18)', mid: 'rgba(130,90,60,.28)', near: 'rgba(80,55,35,.42)', ground: '#d2bf98' },
  bei: { sky: ['#e2e4e2', '#d6dad8'], far: 'rgba(100,115,125,.2)', mid: 'rgba(80,95,105,.3)', near: 'rgba(40,50,58,.45)', ground: '#c8c8c0' },
  boss: { sky: ['#e9d6c2', '#d9b8a0'], far: 'rgba(150,60,40,.2)', mid: 'rgba(110,40,30,.3)', near: 'rgba(50,20,16,.5)', ground: '#c7ab90' },
  tower: { sky: ['#d8d4cc', '#c4beb2'], far: 'rgba(60,60,70,.25)', mid: 'rgba(40,40,50,.35)', near: 'rgba(20,20,28,.5)', ground: '#b8b0a0' },
  fire: { sky: ['#f0dcc0', '#e8c4a0'], far: 'rgba(190,80,40,.2)', mid: 'rgba(160,60,30,.3)', near: 'rgba(90,30,16,.45)', ground: '#d8b890' },
  ice: { sky: ['#e0e8ea', '#cfdde2'], far: 'rgba(80,140,160,.2)', mid: 'rgba(60,120,140,.3)', near: 'rgba(30,70,85,.45)', ground: '#c8d4d4' },
  thunder: { sky: ['#dcd8e2', '#c8c2d4'], far: 'rgba(100,90,150,.22)', mid: 'rgba(80,70,120,.32)', near: 'rgba(40,34,60,.48)', ground: '#c4bec8' },
  wind: { sky: ['#e4ead8', '#d4dec4'], far: 'rgba(90,140,100,.2)', mid: 'rgba(70,120,80,.3)', near: 'rgba(36,66,44,.45)', ground: '#ccd0b0' },
};

/* ---------- 卡面 ---------- */
const CW = 120, CH_ = 168, CARD_K = 3;
const CARD_CACHE = {};
function cardKey(k, o) { o = o || {}; return [k, o.aw ? 1 : 0, o.dim ? 1 : 0, window.FONT_OK ? 1 : 0].join(':'); }
function cardCanvas(k, o = {}) {
  const key = 'c:' + cardKey(k, o); if (CARD_CACHE[key]) return CARD_CACHE[key];
  const cv = document.createElement('canvas'); cv.width = CW * CARD_K; cv.height = CH_ * CARD_K;
  const g = cv.getContext('2d'); g.scale(CARD_K, CARD_K); drawCard(g, k, o);
  CARD_CACHE[key] = cv; return cv;
}
function cardURL(k, o = {}) { const key = 'u:' + cardKey(k, o); if (!CARD_CACHE[key]) CARD_CACHE[key] = cardCanvas(k, o).toDataURL(); return CARD_CACHE[key]; }
function drawCard(g, k, opt = {}) {
  const b = BK[k], r = b.r, W = CW, H = CH_, aw = !!opt.aw;
  const tint = ['#efe6d3', '#e4eae0', '#f2e3c2'][r];
  g.save();
  g.fillStyle = tint; g.fillRect(0, 0, W, H); g.fillStyle = paperPattern(g); g.fillRect(0, 0, W, H);
  const sc = SCENE_COL[{ 南山: 'nan', 西山: 'xi', 北山: 'bei', 中山: 'bei' }[b.jing] || 'nan'];
  hills(g, W, 84, 40, sc.far, b.i * 13 + 1, .8); hills(g, W, 100, 34, sc.mid, b.i * 13 + 2, .7);
  const wash = g.createRadialGradient(W / 2, 70, 4, W / 2, 70, 62);
  wash.addColorStop(0, r === 2 ? 'rgba(220,170,80,.35)' : r === 1 ? 'rgba(90,150,130,.22)' : 'rgba(40,35,30,.10)'); wash.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = wash; g.fillRect(0, 0, W, H);
  if (r === 2 || aw) { g.save(); g.translate(W / 2, 70); g.strokeStyle = aw ? 'rgba(195,154,58,.4)' : 'rgba(195,154,58,.25)'; g.lineWidth = 1; for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); g.beginPath(); g.moveTo(14, 0); g.lineTo(70, 0); g.stroke(); } g.restore(); }
  const f = ART_FRAME[k] || [0, 0, 1.2];
  g.save(); g.beginPath(); g.rect(5, 5, W - 10, H - 46); g.clip();
  g.translate(W / 2 - f[0] * f[2] * .82, 80 - f[1] * f[2] * .82); g.scale(f[2] * .82, f[2] * .82);
  const oc = c; c = g; drawBeast(k, { aw }, 1.3); c = oc;
  g.restore();
  g.fillStyle = 'rgba(250,245,232,.94)'; g.fillRect(6, H - 42, W - 12, 36);
  g.strokeStyle = 'rgba(28,25,21,.35)'; g.lineWidth = .6; g.strokeRect(8, H - 40, W - 16, 32);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (!opt.dim) { g.font = (b.n.length > 2 ? 20 : 23) + 'px ' + FONT_T; g.fillText(b.n, W / 2, H - 27); g.font = '8px ' + FONT_B; g.fillStyle = 'rgba(28,25,21,.55)'; g.fillText(b.role + ' · ' + JING[b.jing], W / 2, H - 12); }
  const FR = [INK, JADE, GOLD][r];
  g.strokeStyle = FR; g.lineWidth = r ? 2.6 : 2; g.strokeRect(2.5, 2.5, W - 5, H - 5);
  g.lineWidth = .8; g.strokeRect(6, 6, W - 12, H - 12);
  if (r >= 1) { g.lineWidth = 1.4; for (const [x, y, sx2, sy2] of [[6, 6, 1, 1], [W - 6, 6, -1, 1], [6, H - 6, 1, -1], [W - 6, H - 6, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy2 * 12); g.lineTo(x + sx2 * 5, y + sy2 * 12); g.lineTo(x + sx2 * 5, y + sy2 * 5); g.lineTo(x + sx2 * 12, y + sy2 * 5); g.lineTo(x + sx2 * 12, y); g.stroke(); } }
  if (r === 2) { g.strokeStyle = 'rgba(255,230,160,.6)'; g.lineWidth = .6; g.strokeRect(4, 4, W - 8, H - 8); }
  g.save(); g.translate(17, 18); g.rotate(-.06); g.fillStyle = [INK, JADE, RED][r]; roundRect(g, -10, -10, 20, 20, 2); g.fill();
  if (r === 2) { g.strokeStyle = GOLD; g.lineWidth = 1; roundRect(g, -8.5, -8.5, 17, 17, 1.5); g.stroke(); }
  g.fillStyle = '#f7efe0'; g.font = '15px ' + FONT_T; g.fillText(RAR[r].s, 0, 1); g.restore();
  // 觉醒印
  if (aw) { g.save(); g.translate(W - 17, 18); g.rotate(.08); g.fillStyle = GOLD; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.strokeStyle = '#7a5a1a'; g.lineWidth = .8; g.stroke(); g.fillStyle = '#fff8e0'; g.font = '13px ' + FONT_T; g.fillText('觉', 0, 1); g.restore(); }
  // 材料色点
  g.fillStyle = MATS[b.mat].col; g.beginPath(); g.arc(W - 14, H - 27, 3, 0, TAU); g.fill();
  if (opt.dim) { g.fillStyle = 'rgba(239,230,211,.72)'; g.fillRect(0, 0, W, H); }
  g.restore();
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }
function star5(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }

/* ---------- 卡背 ---------- */
let BACK_URL = null;
function cardBackURL() {
  if (BACK_URL) return BACK_URL;
  const cv = document.createElement('canvas'); cv.width = CW * CARD_K; cv.height = CH_ * CARD_K; const g = cv.getContext('2d'); g.scale(CARD_K, CARD_K);
  const W = CW, H = CH_;
  g.fillStyle = '#25211c'; g.fillRect(0, 0, W, H);
  // 云雷纹
  g.strokeStyle = 'rgba(195,154,58,.35)'; g.lineWidth = 1;
  for (let y = 14; y < H; y += 22) for (let x = 12 + ((y / 22) % 2) * 11; x < W; x += 22) { g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 1.5); g.arc(x + 1.5, y - 1.5, 3, Math.PI * 1.5, Math.PI * .6, true); g.stroke(); }
  g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(4, 4, W - 8, H - 8); g.lineWidth = .8; g.strokeRect(8, 8, W - 16, H - 16);
  g.fillStyle = '#25211c'; g.fillRect(W / 2 - 26, H / 2 - 34, 52, 68);
  g.save(); g.translate(W / 2, H / 2); g.rotate(-.04); g.fillStyle = RED; roundRect(g, -20, -28, 40, 56, 3); g.fill(); g.strokeStyle = '#f2d9a0'; g.lineWidth = 1; roundRect(g, -17, -25, 34, 50, 2); g.stroke();
  g.fillStyle = '#f7efe0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '20px ' + FONT_T; g.fillText('山', 0, -12); g.fillText('海', 0, 11); g.restore();
  BACK_URL = cv.toDataURL(); return BACK_URL;
}

/* ---------- 战斗场景 ---------- */
const SCENE_CACHE = {};
function sceneCanvas(kind, w, h) {
  const key = kind + w + 'x' + h; if (SCENE_CACHE[key]) return SCENE_CACHE[key];
  const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const g = cv.getContext('2d'); g.scale(2, 2);
  const S = SCENE_COL[kind];
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, S.sky[0]); sky.addColorStop(1, S.sky[1]); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = paperPattern(g); g.fillRect(0, 0, w, h);
  // 日或月
  g.fillStyle = kind === 'boss' ? 'rgba(179,57,43,.55)' : 'rgba(179,57,43,.35)'; g.beginPath(); g.arc(w * .78, h * .14, 16, 0, TAU); g.fill();
  if (kind === 'tower') { g.fillStyle = 'rgba(30,30,40,.45)'; g.beginPath(); g.moveTo(w * .42, h * .42); g.lineTo(w * .47, -10); g.lineTo(w * .55, -10); g.lineTo(w * .6, h * .42); g.fill(); }
  hills(g, w, h * .12, h * .2, S.far, kind.length * 31 + 3, 1); hills(g, w, h * .22, h * .18, S.mid, kind.length * 31 + 4, .9);
  // 雾带
  for (let i = 0; i < 3; i++) { const y = h * (.3 + i * .05); const gr = g.createLinearGradient(0, y - 8, 0, y + 8); gr.addColorStop(0, 'rgba(239,230,211,0)'); gr.addColorStop(.5, 'rgba(239,230,211,.55)'); gr.addColorStop(1, 'rgba(239,230,211,0)'); g.fillStyle = gr; g.fillRect(0, y - 8, w, 16); }
  hills(g, w, h * .32, h * .12, S.near, kind.length * 31 + 5, .8);
  // 地面
  const gd = g.createLinearGradient(0, h * .42, 0, h); gd.addColorStop(0, S.ground); gd.addColorStop(1, 'rgba(120,100,70,.35)'); g.fillStyle = gd; g.fillRect(0, h * .42, w, h);
  g.fillStyle = paperPattern(g); g.fillRect(0, h * .42, w, h);
  // 几笔草和石
  const r = rng(kind.length * 99); g.strokeStyle = 'rgba(40,35,28,.35)'; g.lineCap = 'round';
  for (let i = 0; i < 40; i++) { const x = r() * w, y = h * .46 + r() * h * .54; g.lineWidth = .8 + r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2, y - 4, x + (r() - .5) * 6, y - 6 - r() * 5); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = r() * w, y = h * .5 + r() * h * .45, s = 4 + r() * 6; g.fillStyle = 'rgba(60,52,40,.25)'; g.beginPath(); g.ellipse(x, y, s * 1.4, s * .7, 0, 0, TAU); g.fill(); }
  SCENE_CACHE[key] = cv; return cv;
}
