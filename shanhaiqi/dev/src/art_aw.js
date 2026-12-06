/* ================= 觉醒形态：还是兽形，多一层灵光和各自的点睛之笔 ================= */
const AW_COL = { fire: [240, 130, 50], ice: [90, 190, 225], thunder: [160, 130, 240], wind: [110, 200, 140] };
const rgba = (c3, a) => `rgba(${c3[0]},${c3[1]},${c3[2]},${a})`;
function spark(x, y, r, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); }
function bolt(x0, y0, x1, y1, t, col, seed = 1) { const r = rng(Math.floor(t * 12) * 7 + seed); c.strokeStyle = col; c.lineWidth = 1.6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, y0); for (let i = 1; i < 6; i++) { const u = i / 6; c.lineTo(lerp(x0, x1, u) + (r() - .5) * 8, lerp(y0, y1, u) + (r() - .5) * 8); } c.lineTo(x1, y1); c.stroke(); }
function flame(x, y, h, t, i = 0) { const f = Math.sin(t * 12 + i * 2) * 2; brushP(qPts(x - 3, y, x - 4 - f, y - h * .5, x + f * .5, y - h, 8), W_LEAF(h * .45, .7), i % 2 ? 'rgba(240,150,60,.85)' : 'rgba(210,70,40,.85)'); brushP(qPts(x - 1, y, x - 1, y - h * .4, x + f * .3, y - h * .7, 6), W_LEAF(h * .2, .7), 'rgba(255,230,150,.8)'); }
function swirl(x, y, r, t, col) { c.strokeStyle = col; c.lineWidth = 1.4; c.beginPath(); for (let a = 0; a < 5; a += .2) { const rr = r * (1 - a / 6); c.lineTo(x + Math.cos(a + t * 2) * rr, y + Math.sin(a + t * 2) * rr * .5); } c.stroke(); }
// 觉醒后的光（画在兽后面）
function awAura(k, t) {
  const col = AW_COL[BK[k].mat];
  glow(0, -8, 64, rgba(col, .3));
  for (let i = 0; i < 10; i++) { const ph = (t * .35 + i * .1) % 1, an = i * 2.4, x = Math.cos(an) * (30 + ph * 26), y = -8 + Math.sin(an) * 22 - ph * 30; spark(x, y, 2.6 * (1 - ph) + .6, rgba(col, .9 * (1 - ph))); }
}
const ART_AW = {
  xingxing(t) { bolt(30, -20, 40, 10, t, 'rgba(200,180,255,.9)', 1); bolt(14, -14, 4, 18, t, 'rgba(200,180,255,.8)', 2); glow(17, -32, 9, 'rgba(255,250,220,.7)'); },
  lushu(t) { for (let i = 0; i < 4; i++) flame(-56 - i * 2, 14 + i * 3, 12, t, i); for (let i = 0; i < 5; i++) { const ph = (t * .4 + i * .2) % 1; spark(58 + ph * 16, -36 - ph * 20 + i * 3, 3 * (1 - ph) + 1, `rgba(160,230,240,${1 - ph})`); } c.strokeStyle = 'rgba(79,159,184,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(30, -30); c.bezierCurveTo(20, -50, 0, -40 + Math.sin(t * 3) * 4, -10, -54); c.stroke(); },
  guanguan(t) { swirl(0, -6, 30, t, 'rgba(110,200,140,.7)'); swirl(10, -20, 18, t + 1, 'rgba(110,200,140,.5)'); glow(22, -16, 8, 'rgba(255,220,120,.6)'); },
  lili(t) { for (let i = 0; i < 4; i++) { const x = -24 + i * 16, y = -46 + Math.sin(t * 2 + i) * 4; c.fillStyle = 'rgba(110,90,70,.9)'; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x, y - 5); c.lineTo(x + 5, y - 1); c.lineTo(x + 2, y + 4); c.closePath(); c.fill(); bolt(x, y + 4, x + (i % 2 ? 4 : -4), y + 14, t, 'rgba(200,180,255,.7)', i); } for (const x of [-30, 20]) glow(x, 22, 6, 'rgba(255,230,150,.8)'); },
  jufu(t) { glow(-4, -51, 14, 'rgba(180,150,255,.7)'); bolt(-4, -51, -14, -66, t, 'rgba(220,210,255,.95)', 3); bolt(-4, -51, 8, -64, t, 'rgba(220,210,255,.9)', 4); },
  manman(t) { c.strokeStyle = 'rgba(200,60,40,.85)'; c.lineWidth = 1.4; c.beginPath(); for (let x = -30; x <= 30; x += 3) c.lineTo(x, -6 + Math.sin(x * .2 + t * 4) * 5); c.stroke(); for (let i = 0; i < 4; i++) spark(-20 + i * 14, -30 + Math.sin(t * 3 + i) * 4, 3, 'rgba(255,220,120,.9)'); },
  tiangou(t) { for (let i = 0; i < 5; i++) flame(-30 + i * 14, 30, 10 + (i % 2) * 4, t, i); c.save(); c.translate(36, -24); c.fillStyle = 'rgba(232,190,80,.95)'; c.beginPath(); c.arc(0, 0, 4, .5, 4.2); c.arc(1.5, -1, 3, 4.2, .5, true); c.fill(); c.restore(); },
  jiuwei(t) { for (let i = 0; i < 9; i++) { const an = -2.75 + i * .2 + Math.sin(t * 1.6 + i * .8) * .05, L = 46 + Math.sin(i * 2.3) * 6, ex = -14 + Math.cos(an) * L, ey = 18 + Math.sin(an) * L; glow(ex, ey, 10, 'rgba(140,235,210,.8)'); flame(ex, ey + 4, 10, t, i); } },
  xuangui(t) { c.strokeStyle = 'rgba(120,220,240,.8)'; c.lineWidth = 1.8; for (let i = 0; i < 3; i++) { const r = 30 + i * 10 + (t * 12 % 10); c.globalAlpha = 1 - (r - 30) / 40; c.beginPath(); c.ellipse(0, 30, r * 1.4, r * .25, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; glow(-1, -20, 22, 'rgba(120,220,240,.35)'); },
  gudiao(t) { glow(12, -48, 12, 'rgba(170,110,240,.8)'); for (let i = 0; i < 6; i++) { const ph = (t * .3 + i * .17) % 1; c.fillStyle = `rgba(110,170,70,${.35 * (1 - ph)})`; c.beginPath(); c.arc(-10 + i * 6, 10 - ph * 30, 5 + ph * 6, 0, TAU); c.fill(); } },
  bifang(t) { for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * .5; flame(Math.cos(an) * 26, -10 + Math.sin(an) * 22 + 8, 12, t, i); } glow(0, -14, 30, 'rgba(240,140,60,.35)'); },
  zheng(t) { glow(46, -44, 9, 'rgba(255,240,200,.95)'); spark(46, -44, 7, 'rgba(255,250,230,.95)'); for (let i = 0; i < 5; i++) { const an = -2.9 + i * .22, L = 40 + (i % 2) * 6; flame(-34 + Math.cos(an) * L, -2 + Math.sin(an) * L, 10, t, i); } },
  jingwei(t) { glow(36, -22, 9, 'rgba(160,255,200,.8)'); for (let i = 0; i < 6; i++) { const ph = (t * .5 + i * .16) % 1; c.fillStyle = `rgba(120,200,230,${.8 * (1 - ph)})`; c.beginPath(); c.arc(-20 + i * 8 + ph * 6, 20 - ph * 18, 2, 0, TAU); c.fill(); } },
  huashe(t) { swirl(0, 24, 40, t, 'rgba(90,190,225,.7)'); swirl(-10, 20, 26, t + 2, 'rgba(90,190,225,.5)'); glow(-6, -24, 18, 'rgba(120,220,240,.35)'); },
  fenghuang(t) { c.strokeStyle = 'rgba(232,190,80,.95)'; c.lineWidth = 2.2; c.beginPath(); c.arc(24, -40, 16, 0, TAU); c.stroke(); c.lineWidth = .8; c.beginPath(); c.arc(24, -40, 20, 0, TAU); c.stroke(); for (let i = 0; i < 6; i++) spark(24 + Math.cos(i + t) * 22, -40 + Math.sin(i + t) * 22, 2.6, 'rgba(255,230,150,.9)'); },
  dijiang(t) { for (let i = 0; i < 3; i++) { c.strokeStyle = ['rgba(200,60,40,.8)', 'rgba(232,190,80,.85)', 'rgba(79,159,184,.75)'][i]; c.lineWidth = 2.4; c.beginPath(); for (let x = -40; x <= 40; x += 4) c.lineTo(x, -40 + i * 10 + Math.sin(x * .12 + t * 3 + i * 2) * 6); c.stroke(); } glow(0, -6, 34, 'rgba(255,200,90,.35)'); },
  qiongqi(t) { for (let i = 0; i < 5; i++) { const x = -30 + i * 14; bolt(x, -30, x + 6, -48, t, 'rgba(200,180,255,.9)', i + 7); } glow(44, -8, 8, 'rgba(240,60,40,.6)'); },
  luwu(t) { c.strokeStyle = 'rgba(232,190,80,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(30, -24, 17, 0, TAU); c.stroke(); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * .3; spark(30 + Math.cos(an) * 21, -24 + Math.sin(an) * 21, 2.2, 'rgba(255,230,150,.85)'); } for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(250,245,235,.55)'; c.beginPath(); c.ellipse(-40 + i * 12, -44 + Math.sin(t + i) * 3, 9, 4, 0, 0, TAU); c.fill(); } },
};
// 画一只异兽：觉醒的话加光和点睛
function drawBeast(k, s, t) {
  t = Math.max(0, t);
  if (s.aw) awAura(k, t);
  ART[k](s, t);
  if (s.aw && ART_AW[k]) ART_AW[k](t);
}
// 画任意单位：异兽、秘境之主、首领
function drawUnitArt(spec, s, t) {
  t = Math.max(0, t);
  if (spec.boss) return ARTB[spec.boss](s, t);
  if (spec.king) { glow(0, -14, 76, 'rgba(195,154,58,.3)'); }
  drawBeast(spec.k, { ...s, aw: s.aw || spec.aw }, t);
  if (spec.king) { c.save(); c.translate(0, -64); c.fillStyle = GOLD; c.beginPath(); c.moveTo(-10, 4); c.lineTo(-10, -4); c.lineTo(-5, 1); c.lineTo(0, -8); c.lineTo(5, 1); c.lineTo(10, -4); c.lineTo(10, 4); c.closePath(); c.fill(); c.strokeStyle = '#7a5a1a'; c.lineWidth = .8; c.stroke(); c.restore(); }
}
// 每只在战场上画多大
const ART_SCALE = { guanguan: .9, manman: .9, jingwei: .9, dijiang: 1, fenghuang: 1.05, gudiao: 1.05 };
// 卡面取景：中心点和缩放
const ART_FRAME = {
  xingxing: [0, -2, 1.45], lushu: [0, -12, 1.07], guanguan: [2, -8, 1.45], lili: [4, 0, 1.25], jiuwei: [-8, -10, 1.15], xuangui: [0, -4, 1.22],
  fenghuang: [-16, -20, 1.05], gudiao: [0, -26, 1.08], jufu: [-4, -12, 1.4], manman: [4, -10, 1.4], tiangou: [-4, -5, 1.15], bifang: [-4, -16, 1.25],
  zheng: [-4, -4, 1.12], jingwei: [6, -14, 1.5], huashe: [-12, -4, 1.12], dijiang: [0, -8, 1.3], qiongqi: [-4, -8, 1.05], luwu: [-6, -10, 1.08],
};
