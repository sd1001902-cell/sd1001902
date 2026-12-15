/* ================= 伤害统计：点名字看这个人各技能的占比（帮手「寅」，2026-12-15） =================
   账是内核那一层记的（24_led.js 的 G.led）。这里只管画和点：
   - 表头换成四个小页签「这关 / 全程 / 治疗 / 失误」：点哪个看哪页，点亮着的那个换下一页（原来「点表就换页」的习惯还在，只是要点表头）。
   - 点表上某个人的那一行：表的左边弹出他的详细——上面写名字、总量、每秒，下面每个来源一行（图标、名字、总量、占比条、百分比、每秒），多的在上，最多 7 行（再多的后几项并成「其余」，免得压到右下的技能键）。
     跟着当前页（这一关的伤害 / 全程的伤害 / 全程的治疗）；切到「失误」页就收起。再点这一行、点详细框、点外面都收起（点外面那一下照常落到下面，不耽误打）。不暂停。
   - 治疗页（表和详细）算上护盾吸收（挂盾那个人的），所以牧师、圣骑士的治疗比原来的表多一截。
   挂进旧流程：50_hud.js drawMeter 表头一行换成 meterTabs、治疗加上吸收、记下每行是谁（HUD.mRows）；67_party.js「失误」页表头一行换成 meterTabs；
   别的都在这里包：drawMeter（画完表画详细）、missMeterTap（先看是不是点了页签 / 名字 / 详细框）、afterStage / raidAfterStage（进新的一关记下各来源打了多少，「这一关」页用）。 */
const MET = { det: 0, box: null, snap: {}, g: null };
const MET_TAB = ['这关', '全程', '治疗', '失误'], MET_PAGE = ['这一关 · 伤害', '全程 · 伤害', '全程 · 治疗'];
const MET_NM = { auto: '普攻', pet: '契兽', tal: '天赋', pot: '药水', other: '其他', rest: '其余' };
/* 护盾吸收（算挂盾那个人的治疗） */
function ledAb(G, u) { const A = G.led && G.led.m[u.id]; return A ? A.ab : 0 }
/* 表头的四个页签 */
function meterTabs(c, x, y0, w, mode) {
  const cw = w / 4;
  for (let i = 0; i < 4; i++) {
    const on = i === mode, cx = x + cw * i;
    if (on) { rr(c, cx + 1, y0 - 2, cw - 2, 13, 3); c.fillStyle = i === 3 ? 'rgba(160,70,50,.5)' : 'rgba(150,118,56,.5)'; c.fill() }
    txt(c, MET_TAB[i], cx + cw / 2, y0 + 8, (on ? '700 ' : '') + '9.5px ' + FONT, on ? (i === 3 ? '#ffb8a0' : '#ffe2a0') : 'rgba(200,190,168,.62)', 'center', on ? 2 : 0);
  }
}
const metFmt = v => v < 1e4 ? String(Math.round(v)) : v < 1e6 ? (v / 1e4).toFixed(1) + '万' : Math.round(v / 1e4) + '万';
/* 这个人在这一页的各来源：[{ k, v }]，多的在前；tot 是这一页他的总量（跟表上那一行一样） */
function metRows(G, u, mode) {
  const A = (G.led && G.led.m[u.id]) || { d: {}, h: {}, sd: 0, sh: 0, ab: 0 }, out = {};
  let tot;
  if (mode === 2) { for (const k in A.h) out[k] = A.h[k]; tot = Math.max(0, u.heal) + A.ab; const miss = u.heal - A.sh; if (miss > .5) out.other = (out.other || 0) + miss }      /* 账上没有的（团本「噬心」吃掉的治疗也算治疗）记「其他」 */
  else {
    const base = mode === 0 ? (MET.snap[u.id] || {}) : {}; for (const k in A.d) { const v = A.d[k] - (base[k] || 0); if (v > 0) out[k] = v }
    tot = Math.max(0, u.dmg - (mode === 0 ? ((HUD.mBase || {})[u.id] || 0) : 0)); let s = 0; for (const k in out) s += out[k]; if (tot - s > .5) out.other = (out.other || 0) + tot - s;
  }
  const rows = Object.keys(out).map(k => ({ k, v: out[k] })).filter(r => r.v > 0).sort((a, b) => b.v - a.v);
  return { rows, tot };
}
/* 来源的小图标 */
function metIcon(c, k, x, y, sz) {
  const sk = SK[k];
  if (sk) { drawIcon(c, sk.ic, x, y, sz / 28, sk.col); return }
  if (k === 'pet') { drawIcon(c, 'bite', x, y, sz / 28, '#d8a060'); return }
  drawUiIcon(c, k === 'auto' ? 'pow' : k === 'tal' ? 'tal' : k === 'pot' ? 'pot' : 'mark', x, y, sz / 30, k === 'auto' ? '#e8dcc0' : k === 'tal' ? '#c0a0f0' : k === 'pot' ? '#e06a58' : '#8a8272');
}
/* 详细框：贴在表的左边，跟表顶齐 */
function drawMeterDet(c, G) {
  if (MET.g !== G) { MET.g = G; MET.det = 0 }
  const mode = HUD.meter || 0, m = HUD.meterBox, u = MET.det ? G.byId[MET.det] : null;
  if (!u || mode === 3 || !m || G.party.indexOf(u) < 0) { MET.det = 0; MET.box = null; return }
  const T = Math.max(1, mode === 0 ? G.t - G.stageT : G.t), R = metRows(G, u, mode); let rows = R.rows;
  if (rows.length > 7) { const rest = rows.slice(6).reduce((a, r) => a + r.v, 0); rows = rows.slice(0, 6).concat([{ k: 'rest', v: rest, n: rows.length - 6 }]) }      /* 最多 7 行，别压到右下的技能键 */
  const W = 208, rh = 15, H = 33 + Math.max(1, rows.length) * rh + 4, x = m.x - 6 - W, y = m.y, me = u === G.player, heal = mode === 2, role = roleOf(u);
  MET.box = { x, y, w: W, h: H };
  rr(c, x, y, W, H, 5); c.fillStyle = 'rgba(14,13,12,.86)'; c.fill(); c.strokeStyle = me ? 'rgba(255,214,102,.7)' : '#6a5a40'; c.lineWidth = 1; c.stroke();
  c.fillStyle = ROLE_COL[role] || '#888'; c.fillRect(x + 1.5, y + 4, 3, 28);
  txt(c, (me ? '你' : u.name) + ' · ' + clsN(u.cls, u.fac), x + 10, y + 13, '700 11px ' + FONT, me ? '#fff0c0' : '#f0e4c4', 'left', 2);
  txt(c, MET_PAGE[mode], x + W - 7, y + 12, '9px ' + FONT, heal ? '#8fe0a0' : '#d8b464', 'right', 2);
  txt(c, metFmt(R.tot), x + 10, y + 28, '700 13.5px ' + FONTN, heal ? '#a8f0b8' : '#ffe2a0', 'left', 2);
  txt(c, Math.round(R.tot / T) + ' /秒', x + W - 7, y + 28, '700 12px ' + FONTN, '#fff', 'right', 2);
  if (!rows.length) txt(c, heal ? '还没加过血' : '还没打出伤害', x + W / 2, y + 33 + 11, '10px ' + FONT, 'rgba(200,190,168,.6)', 'center');
  const bx = x + 24, bw = W - 29, col = heal ? '#3f9a58' : role === 'tank' ? '#4a6fa8' : role === 'heal' ? '#b89a3a' : '#a8442e';
  rows.forEach((r, i) => {
    const yy = y + 33 + i * rh, sh = R.tot > 0 ? r.v / R.tot : 0;
    c.fillStyle = 'rgba(0,0,0,.42)'; c.fillRect(bx, yy + 1, bw, rh - 3); c.globalAlpha = .8; c.fillStyle = col; c.fillRect(bx, yy + 1, bw * Math.min(1, sh), rh - 3); c.globalAlpha = 1;
    if (r.k !== 'rest') metIcon(c, r.k, x + 14, yy + rh / 2 - .5, 13);
    let nm = r.k === 'rest' ? '其余 ' + r.n + ' 项' : MET_NM[r.k] || (SK[r.k] ? SK[r.k].n : r.k); if (Array.from(nm).length > 6) nm = Array.from(nm).slice(0, 6).join('');
    txt(c, nm, bx + 4, yy + 11, '10px ' + FONT, '#f0e8d8', 'left', 2);
    txt(c, metFmt(r.v), bx + 98, yy + 11, '9.5px ' + FONTN, '#e8dfcc', 'right', 2);
    txt(c, (sh * 100).toFixed(sh < .1 ? 1 : 0) + '%', bx + 131, yy + 11, '700 10px ' + FONTN, '#fff', 'right', 2);
    txt(c, Math.round(r.v / T) + '/秒', bx + bw - 3, yy + 11, '9px ' + FONTN, 'rgba(232,223,204,.8)', 'right', 2);
  });
}
/* 表上选中的那一行描一圈 */
function meterMark(c, G) {
  const m = HUD.meterBox, i = MET.det && HUD.mRows ? HUD.mRows.indexOf(MET.det) : -1; if (!m || i < 0 || (HUD.meter || 0) === 3) return;
  const yy = m.y + 4 + 14 + i * 14; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.strokeRect(m.x + 3.5, yy - .5, m.w - 7, 13);
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(m.x + 1, yy + 6); c.lineTo(m.x - 4, yy + 2); c.lineTo(m.x - 4, yy + 10); c.closePath(); c.fill();      /* 指向左边的详细框 */
}
/* 点：先看详细框、页签、名字；都不是就交给原来的（子的换页） */
function meterTap(p) {
  const m = HUD.meterBox, inR = (b, pad) => b && p.x >= b.x - pad && p.x <= b.x + b.w + pad && p.y >= b.y - pad && p.y <= b.y + b.h + pad;
  if (MET.det && inR(MET.box, 0)) { MET.det = 0; sfx('click', .5); return true }
  if (!inR(m, 0)) { if (MET.det) MET.det = 0; return null }      /* 点外面：收起，这一下照常往下走 */
  const y0 = m.y + 4, mode = HUD.meter || 0;
  if (p.y < y0 + 13) { const i = Math.max(0, Math.min(3, Math.floor((p.x - m.x - 4) / ((m.w - 8) / 4)))); HUD.meter = i === mode ? (i + 1) % 4 : i; if (HUD.meter === 3) MET.det = 0; sfx('click', .6); return true }
  if (mode === 3) return true;
  const L = HUD.mRows || [], i = Math.max(0, Math.min(L.length - 1, Math.floor((p.y - y0 - 14) / 14))), id = L[i];
  if (id) { MET.det = MET.det === id ? 0 : id; sfx('click', .6) }
  return true;
}
/* 进新的一关：记下各来源打了多少（跟 HUD.mBase 同一刻） */
function meterSnap() { MET.snap = {}; if (!G || !G.led) return; for (const u of G.party) { const A = G.led.m[u.id]; MET.snap[u.id] = A ? Object.assign({}, A.d) : {} } }
/* —— 包旧的 —— */
if (typeof drawMeter === 'function') { const f = drawMeter; drawMeter = function (c, G) { const r = f.apply(this, arguments); meterMark(c, G); drawMeterDet(c, G); return r } }
if (typeof missMeterTap === 'function') { const f = missMeterTap; missMeterTap = function (p) { const r = meterTap(p); return r === null ? f.apply(this, arguments) : r } }
if (typeof afterStage === 'function') { const f = afterStage; afterStage = function () { const r = f.apply(this, arguments); meterSnap(); return r } }
if (typeof raidAfterStage === 'function') { const f = raidAfterStage; raidAfterStage = function () { const r = f.apply(this, arguments); meterSnap(); return r } }
