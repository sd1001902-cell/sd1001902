/* ================= 战斗界面：血条、技能盘、摇杆、小地图、任务（都画在画布上） ================= */
const FONT = '"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif', FONTN = '"Avenir Next Condensed","DIN Condensed","Arial Narrow","PingFang SC",system-ui,sans-serif', FONTS = '"Songti SC","STSong","Noto Serif SC","Source Han Serif SC",serif';
const HUD = { btn: [], frames: [], menu: null, cyc: null, pot: null, ctx: null, map: null, down: [0, 0, 0, 0, 0, 0], shake: null, ctxOn: null, track: [], mark: null, xp: null }, SAFE = { l: 0, r: 0 };
const JOY = { on: false, id: -1, ox: 0, oy: 0, kx: 0, ky: 0 }, JR = 34, JDEAD = 7, JGRAB = 92;      // 轮盘固定在左下角：只有按在它附近（JGRAB 以内）才算推轮盘，别处点的是怪
function hudLayout() {
  const R = LW - SAFE.r, mx = R - 58, my = LH - 60;
  HUD.btn = [{ x: mx, y: my, r: 33 }, { x: mx - 80, y: my + 8, r: 25 }, { x: mx - 60, y: my - 58, r: 25 }, { x: mx + 2, y: my - 86, r: 25 }, { x: mx - 138, y: my - 34, r: 23 }, { x: mx - 108, y: my - 104, r: 23 }];
  HUD.cyc = { x: mx - 134, y: my + 28, r: 17 }; HUD.pot = { x: mx - 176, y: my + 22, r: 18 }; HUD.auto = { x: mx - 220, y: my + 22, r: 18 }; HUD.menu = { x: R - 22, y: 22, r: 16 }; HUD.buff = { x: HUD.auto.x, y: HUD.auto.y - 42, r: 16 };
  HUD.map = { x: R - 138, y: 6, w: 96, h: 74 }; HUD.ctx = { x: LW / 2 - 76, y: LH - 92, w: 152, h: 30 }; HUD.joy = { x: SAFE.l + 100, y: LH - 92, r: 46 }; { const bh = Math.min(LH - 76, (LW - 40) * ZONE.h / ZONE.w), bw = bh * ZONE.w / ZONE.h; HUD.bigMap = { x: LW / 2 - bw / 2, y: LH / 2 - bh / 2, w: bw, h: bh } }
  HUD.frames = []; for (let i = 0; i < 5; i++) HUD.frames.push({ x: SAFE.l + 8, y: 8 + i * 33, w: 132, h: 29 });
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath() }
function txt(c, s, x, y, font, col, al, ol) { c.font = font; c.textAlign = al || 'left'; if (ol) { c.lineWidth = ol; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(s, x, y) } c.fillStyle = col; c.fillText(s, x, y) }
/* 技能图标：一笔一笔画的记号 */
function drawIcon(c, ic, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
  const L = (...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke() };
  switch (ic) {
    case 'slash': c.lineWidth = 2.6; L(-8, 8, 8, -9); c.lineWidth = 1.6; L(-9, 4, -4, 9); c.beginPath(); c.arc(-2, 2, 11, -1.9, -.2); c.stroke(); break;
    case 'bash': c.beginPath(); c.moveTo(-8, -8); c.lineTo(3, -8); c.lineTo(3, 1); c.quadraticCurveTo(2, 7, -2.5, 10); c.quadraticCurveTo(-7, 7, -8, 1); c.closePath(); c.stroke(); L(7, -5, 11, -7); L(7.5, 0, 12, 0); L(7, 5, 11, 7); break;
    case 'taunt': c.beginPath(); c.arc(-6, 0, 3.5, 0, TAU); c.fill(); for (const r of [7, 11, 15]) { c.beginPath(); c.arc(-6, 0, r, -.7, .7); c.stroke() } break;
    case 'quake': L(-11, 3, 11, 3); L(-6, 3, -3, -3, -7, -8); L(1, 3, 3, -5, 0, -10); L(7, 3, 8, -2, 11, -6); c.lineWidth = 1.4; L(-9, 8, -3, 7, 2, 9, 9, 7); break;
    case 'wall': c.beginPath(); c.moveTo(-8, -9); c.lineTo(8, -9); c.lineTo(8, 1); c.quadraticCurveTo(7, 7, 0, 11); c.quadraticCurveTo(-7, 7, -8, 1); c.closePath(); c.globalAlpha *= .35; c.fill(); c.globalAlpha /= .35; c.stroke(); L(0, -6, 0, 6); L(-5, -1, 5, -1); break;
    case 'charge': c.lineWidth = 2.6; L(-10, -7, -2, 0, -10, 7); L(0, -7, 8, 0, 0, 7); break;
    case 'flame': c.beginPath(); c.moveTo(0, -11); c.quadraticCurveTo(9, -2, 6, 5); c.quadraticCurveTo(4, 10, 0, 10); c.quadraticCurveTo(-5, 10, -7, 4); c.quadraticCurveTo(-8, -1, -3, -4); c.quadraticCurveTo(-2, -8, 0, -11); c.closePath(); c.globalAlpha *= .4; c.fill(); c.globalAlpha /= .4; c.stroke(); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(3, 4, 0, 7); c.quadraticCurveTo(-3, 4, 0, 0); c.fill(); break;
    case 'counter': c.beginPath(); c.arc(0, 0, 9.5, 0, TAU); c.stroke(); c.lineWidth = 2.6; L(-6.5, 6.5, 6.5, -6.5); break;
    case 'ice': c.beginPath(); c.moveTo(0, -11); c.lineTo(5, 0); c.lineTo(0, 11); c.lineTo(-5, 0); c.closePath(); c.globalAlpha *= .4; c.fill(); c.globalAlpha /= .4; c.stroke(); L(0, -11, 0, 11); break;
    case 'ring': c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.stroke(); for (let i = 0; i < 6; i++) { const a = i * PI / 3; L(Math.cos(a) * 8.5, Math.sin(a) * 8.5, Math.cos(a) * 12.5, Math.sin(a) * 12.5) } break;
    case 'blink': c.globalAlpha *= .45; c.beginPath(); c.arc(-7, 3, 4, 0, TAU); c.fill(); c.globalAlpha /= .45; c.beginPath(); c.arc(7, -3, 4, 0, TAU); c.fill(); c.lineWidth = 1.6; c.setLineDash([2.5, 3]); L(-3, 1.4, 3, -1.3); c.setLineDash([]); break;
    case 'meteor': c.beginPath(); c.arc(3, 4, 6, 0, TAU); c.fill(); L(-1, -1, -9, -9); L(-3, 4, -11, -2); L(4, -3, -2, -11); break;
    case 'mend': c.lineWidth = 3.4; L(0, -9, 0, 9); L(-9, 0, 9, 0); break;
    case 'purify': c.beginPath(); c.moveTo(0, -11); c.quadraticCurveTo(1.5, -1.5, 11, 0); c.quadraticCurveTo(1.5, 1.5, 0, 11); c.quadraticCurveTo(-1.5, 1.5, -11, 0); c.quadraticCurveTo(-1.5, -1.5, 0, -11); c.fill(); break;
    case 'hot': c.beginPath(); c.moveTo(-8, 8); c.quadraticCurveTo(-9, -6, 8, -9); c.quadraticCurveTo(8, 7, -8, 8); c.closePath(); c.globalAlpha *= .4; c.fill(); c.globalAlpha /= .4; c.stroke(); L(-8, 8, 3, -3); break;
    case 'ward': c.beginPath(); c.arc(0, 0, 10.5, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 1, 3.6, 0, TAU); c.fill(); c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 7.5, -2.4, -1.2); c.stroke(); break;
    case 'prayer': c.lineWidth = 2.6; L(0, -4, 0, 10); L(-5, 3, 5, 3); c.lineWidth = 1.8; L(-9, -8, -9, -2); L(-12, -5, -6, -5); L(9, -8, 9, -2); L(6, -5, 12, -5); break;
    case 'grace': c.beginPath(); c.arc(0, 0, 4.6, 0, TAU); c.fill(); for (let i = 0; i < 8; i++) { const a = i * PI / 4; L(Math.cos(a) * 7.5, Math.sin(a) * 7.5, Math.cos(a) * (i % 2 ? 10.5 : 12.5), Math.sin(a) * (i % 2 ? 10.5 : 12.5)) } break;
    case 'hammer': c.lineWidth = 2.4; L(-7, 9, 2, -1); c.beginPath(); c.moveTo(-3, -6); c.lineTo(5, -11); c.lineTo(10, -3); c.lineTo(2, 2); c.closePath(); c.globalAlpha *= .4; c.fill(); c.globalAlpha /= .4; c.stroke(); break;
    case 'ground': c.beginPath(); c.ellipse(0, 6, 11, 4.5, 0, 0, TAU); c.stroke(); L(-6, 3, -4, -5, -2, 0); L(0, 2, 2, -9, 4, 1); L(6, 3, 7, -3); break;
    case 'smite': c.lineWidth = 2.4; L(0, -11, 0, 2); L(-5, -3, 0, 3, 5, -3); c.lineWidth = 1.6; c.beginPath(); c.arc(0, 8, 3, 0, TAU); c.stroke(); L(-9, 8, -5, 8); L(5, 8, 9, 8); break;
    case 'aim': c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 2.2, 0, TAU); c.fill(); L(0, -12, 0, -6); L(0, 6, 0, 12); L(-12, 0, -6, 0); L(6, 0, 12, 0); break;
    case 'quick': c.lineWidth = 2; L(-11, -5, 5, -5); L(1, -9, 6, -5, 1, -1); L(-8, 4, 8, 4); L(4, 0, 9, 4, 4, 8); break;
    case 'trap': c.beginPath(); c.arc(0, 4, 9, PI, TAU); c.stroke(); L(-9, 4, 9, 4); for (let i = -2; i <= 2; i++) L(i * 4 - 2, 4, i * 4, -1 - (2 - Math.abs(i)) * 2, i * 4 + 2, 4); break;
    case 'roll': c.beginPath(); c.arc(0, 0, 8, .6, TAU - .5); c.stroke(); L(4, -9, 8, -4, 2, -3); c.beginPath(); c.arc(0, 0, 2.5, 0, TAU); c.fill(); break;
    case 'rain': for (const [x, y] of [[-7, -8], [0, -10], [7, -8], [-4, 0], [4, 0]]) { L(x + 2, y, x - 1, y + 8); L(x - 3, y + 5.5, x - 1, y + 8, x + 1.5, y + 6) } break;
    case 'poison': c.beginPath(); c.moveTo(0, -11); c.quadraticCurveTo(8, 0, 6, 5); c.quadraticCurveTo(4, 10, 0, 10); c.quadraticCurveTo(-4, 10, -6, 5); c.quadraticCurveTo(-8, 0, 0, -11); c.closePath(); c.globalAlpha *= .4; c.fill(); c.globalAlpha /= .4; c.stroke(); c.beginPath(); c.arc(-2, 4, 1.6, 0, TAU); c.arc(2.5, 1, 1.2, 0, TAU); c.fill(); break;
    case 'evade': c.globalAlpha *= .4; c.beginPath(); c.arc(-5, -5, 3, 0, TAU); c.fill(); L(-5, -2, -5, 5); c.globalAlpha /= .4; c.beginPath(); c.arc(4, -5, 3, 0, TAU); c.fill(); c.lineWidth = 2.2; L(4, -2, 4, 5); L(4, 5, 1, 10); L(4, 5, 8, 10); L(0, 1, 8, 1); break;
    case 'exec': c.lineWidth = 2.6; L(-8, -8, 8, 8); L(8, -8, -8, 8); c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.stroke(); break;
    case 'potion': c.beginPath(); c.moveTo(-3, -10); c.lineTo(3, -10); c.lineTo(3, -4); c.quadraticCurveTo(9, 0, 7, 6); c.quadraticCurveTo(5, 10, 0, 10); c.quadraticCurveTo(-5, 10, -7, 6); c.quadraticCurveTo(-9, 0, -3, -4); c.closePath(); c.stroke(); c.globalAlpha *= .6; c.beginPath(); c.moveTo(-7.5, 3); c.lineTo(7.5, 3); c.quadraticCurveTo(6, 10, 0, 10); c.quadraticCurveTo(-6, 10, -7.5, 3); c.fill(); c.globalAlpha /= .6; break;
    case 'menu': c.lineWidth = 2.4; L(-8, -6, 8, -6); L(-8, 0, 8, 0); L(-8, 6, 8, 6); break;
    case 'target': c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.stroke(); L(0, -10, 0, -3); L(0, 3, 0, 10); L(-10, 0, -3, 0); L(3, 0, 10, 0); break;
  }
  c.restore();
}
const ROLE_COL = { tank: '#6f8fb8', heal: '#d8c070', dps: '#b85a48' };
/* 地图：小的常驻右上角，点一下放大（HUD.mapBig），大的上面写地名、标精英和任务 */
function drawMap(c, G, m, big, t) {
  const P = G.player, Z = ZONE, kx = m.w / Z.w, ky = m.h / Z.h, mp = (x, y) => [m.x + (x + Z.w / 2) * kx, m.y + (y + Z.h / 2) * ky], k = big ? 1.7 : 1;
  if (big) { c.fillStyle = 'rgba(6,5,4,.55)'; c.fillRect(0, 0, LW, LH) }
  rr(c, m.x - 2, m.y - 2, m.w + 4, m.h + 4, 4); c.fillStyle = 'rgba(14,13,12,.94)'; c.fill(); c.strokeStyle = big ? '#b89a5a' : '#5a4f3c'; c.lineWidth = big ? 1.6 : 1; c.stroke();
  c.fillStyle = '#25231f'; c.fillRect(m.x, m.y, m.w, m.h); c.globalAlpha = big ? 1 : .9; c.drawImage(SCENE.tint, m.x, m.y, m.w, m.h); c.globalAlpha = 1;
  if (big) {
    for (const a of Z.areas) { const [x, y] = mp(a.x, a.y); c.strokeStyle = 'rgba(232,216,172,.22)'; c.lineWidth = 1; c.setLineDash([4, 5]); c.beginPath(); c.ellipse(x, y, a.r * kx, a.r * ky, 0, 0, TAU); c.stroke(); c.setLineDash([]); txt(c, a.n, x, y - 2, '600 11px ' + FONTS, 'rgba(240,228,196,.92)', 'center', 2.6); txt(c, a.lv[0] + '–' + a.lv[1] + ' 级', x, y + 11, '9.5px ' + FONTN, 'rgba(200,190,168,.85)', 'center', 2.4) }
    for (const e of Z.elites) { const [x, y] = mp(e.x, e.y); c.fillStyle = '#d86a58'; c.strokeStyle = '#000'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 5, y); c.lineTo(x, y + 6); c.lineTo(x - 5, y); c.closePath(); c.fill(); c.stroke(); txt(c, '精英 ' + MOB[e.mob].n.split(' · ').pop(), x, y + 17, '9.5px ' + FONT, '#f0b0a0', 'center', 2.4) }
    for (const f of ['seal', 'star']) if (f !== CH.fac) { const [x, y] = mp(Z.camp[f][0], Z.camp[f][1]); txt(c, '对面的营地', x, y + 4, '9.5px ' + FONT, 'rgba(200,190,168,.6)', 'center', 2.4) }
  }
  { const [x, y] = mp(G.camp[0], G.camp[1]); c.fillStyle = '#e8d8ac'; c.beginPath(); c.moveTo(x - 4 * k, y + 3 * k); c.lineTo(x, y - 4 * k); c.lineTo(x + 4 * k, y + 3 * k); c.closePath(); c.fill(); if (big) txt(c, '营地', x, y + 17, '600 10.5px ' + FONT, '#f0e4c4', 'center', 2.6) }
  if (Z.gate) { const [x, y] = mp(Z.gate[0], Z.gate[1]); c.fillStyle = '#8fe2ff'; c.fillRect(x - 2.5 * k, y - 2.5 * k, 5 * k, 5 * k); if (big) txt(c, Z.gateN || '副本', x, y + 17, '600 10.5px ' + FONT, '#bfeeff', 'center', 2.6) }
  if (big && Z.spotN) for (const id in Z.spotN) { const [x, y] = mp(Z.spots[id][0], Z.spots[id][1]); c.fillStyle = '#9fe0c8'; c.fillRect(x - 3, y - 3, 6, 6); txt(c, Z.spotN[id], x, y + 17, '600 10.5px ' + FONT, '#c8f0e0', 'center', 2.6) }
  if (HUD.mark) { const [x, y] = mp(HUD.mark[0], HUD.mark[1]), pu = .5 + .5 * Math.sin(t * 5); c.strokeStyle = 'rgba(255,215,102,' + (.5 + pu * .5) + ')'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, (4 + pu * 2.5) * k, 0, TAU); c.stroke(); c.fillStyle = '#ffd766'; c.beginPath(); c.arc(x, y, 2 * k, 0, TAU); c.fill(); if (big) txt(c, '任务', x, y - 10, '600 10.5px ' + FONT, '#ffd766', 'center', 2.6) }
  { const [x, y] = mp(P.x, P.y), a = Math.atan2(Math.sin(P.face) * KY, Math.cos(P.face)); c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 1; c.beginPath(); c.moveTo(5, 0); c.lineTo(-3.5, 3.5); c.lineTo(-1.5, 0); c.lineTo(-3.5, -3.5); c.closePath(); c.fill(); c.stroke(); c.restore(); if (big) txt(c, '你', x, y - 10, '600 10.5px ' + FONT, '#fff', 'center', 2.6) }
  if (big) { txt(c, Z.n, m.x + 12, m.y + 20, '700 15px ' + FONTS, '#f0e4c4', 'left', 3); txt(c, '点一下收起', m.x + m.w - 10, m.y + m.h - 9, '10px ' + FONT, 'rgba(232,216,172,.7)', 'right', 2.4) }
  else txt(c, Z.n, m.x + m.w / 2, m.y + m.h - 4, '9.5px ' + FONTS, 'rgba(232,216,172,.8)', 'center', 2.4);
}
/* 副本里的伤害统计：右上角一张小表，点一下换着看（这一关的伤害 / 全程的伤害 / 全程的治疗） */
function drawMeter(c, G) {
  const R = LW - SAFE.r, w = 148, x = R - w - 8, y0 = 46, mode = HUD.meter || 0, base = HUD.mBase || {}, T = Math.max(1, mode === 0 ? G.t - G.stageT : G.t);
  const rows = G.party.map(u => ({ u, v: Math.max(0, mode === 2 ? u.heal : u.dmg - (mode === 0 ? (base[u.id] || 0) : 0)) })).sort((a, b) => b.v - a.v), mx = Math.max(1, rows[0].v), h = 15 + rows.length * 14 + 3;
  HUD.meterBox = { x: x - 4, y: y0 - 4, w: w + 8, h: h + 4 };
  rr(c, x - 4, y0 - 4, w + 8, h + 4, 4); c.fillStyle = 'rgba(14,13,12,.72)'; c.fill(); c.strokeStyle = '#4a4236'; c.lineWidth = 1; c.stroke();
  txt(c, ['伤害 · 这一关', '伤害 · 全程', '治疗 · 全程'][mode], x, y0 + 8, '600 10px ' + FONT, '#d8b464', 'left', 2); txt(c, '点一下换', x + w, y0 + 8, '9px ' + FONT, 'rgba(200,190,168,.6)', 'right', 2);
  rows.forEach((r, i) => {
    const yy = y0 + 14 + i * 14, me = r.u === G.player, role = CLS[r.u.cls].role, col = mode === 2 ? '#3f9a58' : role === 'tank' ? '#4a6fa8' : role === 'heal' ? '#b89a3a' : '#a8442e';
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x, yy, w, 12); c.globalAlpha = me ? 1 : .75; c.fillStyle = col; c.fillRect(x, yy, w * r.v / mx, 12); c.globalAlpha = 1; if (me) { c.strokeStyle = 'rgba(255,214,102,.8)'; c.lineWidth = 1; c.strokeRect(x + .5, yy + .5, w - 1, 11) }
    txt(c, (me ? '你' : r.u.name) + ' · ' + clsN(r.u.cls, r.u.fac), x + 4, yy + 9.5, (me ? '700 ' : '') + '9.5px ' + FONT, me ? '#fff0c0' : '#e8dfcc', 'left', 2); txt(c, Math.round(r.v / T) + ' /秒', x + w - 4, yy + 9.5, '9.5px ' + FONTN, '#fff', 'right', 2);
  });
}
function drawHud(c, G) {
  const P = G.player, B = G.boss, t = NOW, C = CLS[P.cls], R = LW - SAFE.r, dg = G.kind === 'dungeon'; c.textBaseline = 'alphabetic'; c.globalAlpha = 1;
  // —— 左上：自己和队友的血条 ——
  for (let i = 0; i < G.party.length; i++) {
    const u = G.party[i], f = HUD.frames[i], me = u === P, sel = P.ftarget === u.id, UC = CLS[u.cls];
    rr(c, f.x, f.y, f.w, f.h, 4); c.fillStyle = 'rgba(14,13,12,.84)'; c.fill(); c.lineWidth = sel ? 2 : 1; c.strokeStyle = sel ? '#7fe08a' : me ? '#b89a55' : '#3d3832'; c.stroke();
    c.fillStyle = ROLE_COL[UC.role]; c.fillRect(f.x + 1.5, f.y + 2, 3.5, f.h - 4);
    txt(c, (me ? u.lv + ' 级 ' + u.name : u.name + ' · ' + clsN(u.cls, u.fac)), f.x + 9, f.y + 11.5, (me ? '600 ' : '') + '10.5px ' + FONT, u.alive ? (me ? '#f0dca8' : '#e2d9c6') : '#6a645a');
    if (!u.alive) { txt(c, '倒下', f.x + f.w - 6, f.y + 22, '10px ' + FONT, '#8a4a40', 'right'); continue }
    const bx = f.x + 9, bw = f.w - 15, fr = u.hp / u.hpMax; c.fillStyle = '#0a0a0a'; c.fillRect(bx, f.y + 15, bw, 7); c.fillStyle = fr > .5 ? '#4e9a48' : fr > .25 ? '#c89a30' : '#c0402e'; c.fillRect(bx, f.y + 15, bw * fr, 7);
    if (u.shield > 0) { c.fillStyle = 'rgba(255,240,190,.85)'; c.fillRect(bx + bw * fr, f.y + 15, Math.min(bw * (1 - fr), bw * u.shield / u.hpMax), 7); c.fillRect(bx, f.y + 15, bw * Math.min(fr, u.shield / u.hpMax), 2) }
    if (u.resMax) { c.fillStyle = '#0a0a0a'; c.fillRect(bx, f.y + 23.5, bw, 2.6); c.fillStyle = UC.res.col; c.fillRect(bx, f.y + 23.5, bw * u.res / u.resMax, 2.6) }
    let ix = f.x + f.w - 7; const dot = (col, s) => { c.fillStyle = col; c.beginPath(); c.arc(ix - 4, f.y + 8, 4.5, 0, TAU); c.fill(); if (s) txt(c, s, ix - 4, f.y + 11, '700 8px ' + FONTN, '#111', 'center'); ix -= 11 };
    if (dg && B && G.pull && B.alive && B.target === u.id) { c.fillStyle = '#e0503a'; c.beginPath(); c.moveTo(ix - 4, f.y + 3.5); c.lineTo(ix + .5, f.y + 8); c.lineTo(ix - 4, f.y + 12.5); c.lineTo(ix - 8.5, f.y + 8); c.closePath(); c.fill(); ix -= 12 }
    if (hasBuff(u, 'dot')) dot('#b58cf0', '毒'); const bn = hasBuff(u, 'burn'); if (bn) dot('#f0903c', String(bn.n)); if (hasBuff(u, 'hot')) dot('#7fe08a'); if (hasBuff(u, 'wall')) dot('#b8cce0'); if (hasBuff(u, 'evade')) dot('#c0d0e0', '闪');
    if (u.cast) { c.fillStyle = 'rgba(255,214,120,.85)'; c.fillRect(bx, f.y + f.h - 1.5, bw * u.cast.t / u.cast.dur, 1.5) }
  }
  // —— 左边：刚捡到的、刚得的经验 ——
  { let y = HUD.frames[G.party.length - 1].y + 48; for (let i = FX.feed.length - 1; i >= 0; i--) { const f = FX.feed[i]; f.t += FDT; if (f.t > 4.5) { FX.feed.splice(i, 1); continue } } for (const f of FX.feed) { c.globalAlpha = Math.min(1, f.t / .15, (4.5 - f.t) / .6); txt(c, f.s, SAFE.l + 12, y, '600 11px ' + FONT, f.col, 'left', 3); y += 15 } c.globalAlpha = 1 }
  // —— 顶上：目标（首领是大血条，别的怪是小血条） ——
  const tg = G.byId[P.target], top = B && B.alive ? B : null;
  if (top) {
    const w = Math.min(310, LW - 440), x = LW / 2 - w / 2, y = 8, fr = Math.max(0, B.hp / B.hpMax), D = B.def;
    rr(c, x - 2, y - 2, w + 4, 22, 4); c.fillStyle = 'rgba(14,13,12,.86)'; c.fill(); c.strokeStyle = B.enr ? '#e0503a' : '#5a4f3c'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#1a0c0a'; c.fillRect(x, y, w, 18); c.fillStyle = B.enr ? '#d84a2e' : '#a8362a'; c.fillRect(x, y, w * fr, 18); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x, y, w * fr, 6);
    txt(c, B.name + (B.stacks ? '  震怒×' + B.stacks : '') + (B.frz ? '  发狂' : ''), x + 7, y + 13.5, '600 12px ' + FONTS, '#f4ead4', 'left', 2.5); txt(c, Math.ceil(fr * 100) + '%', x + w - 6, y + 13.5, '700 12px ' + FONTN, '#f4ead4', 'right', 2.5);
    const ft = B.combat ? G.t - B.combatT : 0, left = D.enrage - ft; if (B.combat) txt(c, left < 60 && !B.enr ? '狂暴 ' + Math.max(0, Math.ceil(left)) + ' 秒' : (Math.floor(ft / 60) + ':' + ('0' + Math.floor(ft % 60)).slice(-2)), x + w + 10, y + 13.5, '11px ' + FONTN, left < 60 ? '#ff8a70' : '#a89f8c', 'left', 2.5);
    if (B.bc) { const p = B.bc.t / B.bc.dur, yy = y + 26, ok = B.bc.intr; rr(c, x + 20, yy, w - 40, 14, 3); c.fillStyle = 'rgba(14,13,12,.9)'; c.fill(); c.strokeStyle = ok ? '#ffd766' : '#5a5650'; c.lineWidth = ok ? 1.6 : 1; c.stroke(); c.fillStyle = ok ? '#7a56c8' : '#8a4a3a'; c.fillRect(x + 21, yy + 1, (w - 42) * p, 12); txt(c, B.bc.n + (ok ? '（可打断）' : ''), LW / 2, yy + 11, '600 10.5px ' + FONT, '#fff', 'center', 2.5) }
    else if (B.stun > 0 && B.act === 'stag') txt(c, '已打断', LW / 2, y + 37, '600 11px ' + FONT, '#ffd766', 'center', 2.5);
  } else if (tg && tg.alive && tg.team === 1) {
    const w = 190, x = LW / 2 - w / 2, y = 8, fr = Math.max(0, tg.hp / tg.hpMax), d = tg.lv - P.lv;
    rr(c, x - 2, y - 2, w + 4, 20, 4); c.fillStyle = 'rgba(14,13,12,.86)'; c.fill(); c.strokeStyle = tg.elite ? '#d8a030' : '#5a4f3c'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#1a0c0a'; c.fillRect(x, y, w, 16); c.fillStyle = tg.elite ? '#b8802a' : '#a8362a'; c.fillRect(x, y, w * fr, 16); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x, y, w * fr, 5);
    txt(c, (tg.elite ? '精英 ' : '') + tg.name, x + 6, y + 12, '600 11px ' + FONTS, '#f4ead4', 'left', 2.5); txt(c, tg.lv + ' 级', x + w - 6, y + 12, '700 11px ' + FONTN, d >= 3 ? '#ff8a70' : d >= 1 ? '#f0c060' : '#f4ead4', 'right', 2.5);
  }
  // —— 右上：菜单、小地图、任务 ——
  { const b = HUD.menu; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = 'rgba(20,18,16,.84)'; c.fill(); c.strokeStyle = HUD.dotMenu ? '#ffd766' : '#5a5246'; c.lineWidth = 1.4; c.stroke(); drawIcon(c, 'menu', b.x, b.y, .62, '#d0c6b0'); if (HUD.dotMenu) { c.fillStyle = '#ffd766'; c.beginPath(); c.arc(b.x + 11, b.y - 11, 4, 0, TAU); c.fill() } }
  if (!dg) {
    drawMap(c, G, HUD.map, false, t);
    // 任务指向：目标不在画面里时，在屏幕边上给个箭头
    if (HUD.mark) { const [X, Y] = W2S(HUD.mark[0], HUD.mark[1]); if (X < 30 || X > LW - 30 || Y < 50 || Y > LH - 40) { const a = Math.atan2(Y - LH / 2, X - LW / 2), ex = LW / 2 + Math.cos(a) * Math.min(LW / 2 - 150, 230), ey = LH / 2 - 10 + Math.sin(a) * 105, d = Math.round(len2(HUD.mark[0] - P.x, HUD.mark[1] - P.y) / 30); c.save(); c.translate(ex, ey); c.rotate(a); c.fillStyle = 'rgba(255,215,102,.9)'; c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(11, 0); c.lineTo(-5, 7); c.lineTo(-1, 0); c.lineTo(-5, -7); c.closePath(); c.fill(); c.stroke(); c.restore(); txt(c, d + ' 米', ex - Math.cos(a) * 20, ey - Math.sin(a) * 20 + 4, '10px ' + FONTN, '#f4e6c0', 'center', 2.6) } }
    let y = HUD.map.y + HUD.map.h + 18; for (const q of HUD.track) { txt(c, q.txt, R - 8, y, '600 11px ' + FONT, q.done ? '#7fe08a' : '#f0e2b8', 'right', 3); y += 15 }
  } else {
    txt(c, G.dg.n + ' · ' + G.stage.n, R - 46, 20, '600 11.5px ' + FONTS, '#e8d8ac', 'right', 3);
    for (let i = 0; i < G.dg.stages.length; i++) { const x = R - 46 - (G.dg.stages.length - 1 - i) * 14, on = i < G.stageI || (i === G.stageI && G.cleared); c.beginPath(); if (G.dg.stages[i].boss) { c.moveTo(x, 27); c.lineTo(x + 5, 32); c.lineTo(x, 37); c.lineTo(x - 5, 32); c.closePath() } else c.arc(x, 32, 3.5, 0, TAU); c.fillStyle = on ? '#ffd766' : i === G.stageI ? '#d86a58' : 'rgba(90,82,70,.9)'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 1; c.stroke() }
  }
  // —— 底下正中：自己的血、能量、读条 ——
  { const w = 216, cx = Math.min(LW / 2, HUD.auto.x - 136), x = cx - w / 2, y = LH - 34, fr = Math.max(0, P.hp / P.hpMax);      // 屏幕窄的时候往左让一让，别压着药水键
    rr(c, x - 2, y - 2, w + 4, 24, 4); c.fillStyle = 'rgba(14,13,12,.84)'; c.fill(); c.strokeStyle = '#5a4f3c'; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#0a0a0a'; c.fillRect(x, y, w, 12); c.fillStyle = fr > .5 ? '#4e9a48' : fr > .25 ? '#c89a30' : '#c0402e'; c.fillRect(x, y, w * fr, 12); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x, y, w * fr, 4);
    if (P.shield > 0) { c.fillStyle = 'rgba(255,240,190,.9)'; c.fillRect(x, y, w * Math.min(1, P.shield / P.hpMax), 2.5) }
    txt(c, Math.max(0, Math.ceil(P.hp)) + ' / ' + P.hpMax, cx, y + 10, '700 10px ' + FONTN, '#fff', 'center', 2.2);
    if (P.resMax) { c.fillStyle = '#0a0a0a'; c.fillRect(x, y + 13.5, w, 7); c.fillStyle = C.res.col; c.fillRect(x, y + 13.5, w * P.res / P.resMax, 7); txt(c, C.res.n + ' ' + Math.floor(P.res), cx, y + 20.5, '700 8.5px ' + FONTN, '#f0ece0', 'center', 2) }
    if (P.cast) { const p = P.cast.t / P.cast.dur, yy = y - 21; rr(c, x + 18, yy, w - 36, 13, 3); c.fillStyle = 'rgba(14,13,12,.9)'; c.fill(); c.strokeStyle = '#8a7a58'; c.stroke(); c.fillStyle = P.cast.sk.col; c.globalAlpha = .85; c.fillRect(x + 19, yy + 1, (w - 38) * p, 11); c.globalAlpha = 1; txt(c, P.cast.sk.n, cx, yy + 10.5, '600 10.5px ' + FONT, '#fff', 'center', 2.5) } }
  // —— 最底下一条：经验 ——
  if (HUD.xp) { c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(0, LH - 5, LW, 5); c.fillStyle = HUD.xp.thin ? '#6a5a8a' : '#8a62d8'; c.fillRect(0, LH - 4, LW * HUD.xp.fr, 3); for (let i = 1; i < 10; i++) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(LW * i / 10, LH - 5, 1, 5) } }
  // —— 右下：技能盘 ——
  let needIntr = false; if (P.alive) for (const u of G.units) if (u.team === 1 && u.alive && u.bc && u.bc.intr && (u.kind === 'boss' || u.id === P.target || G.kind === 'field')) { needIntr = true; break }
  for (let i = 0; i < 6; i++) {
    const id = G.bar[i], sk = SK[id], b = HUD.btn[i]; if (!sk) continue; const lock = !P.sk[i];
    const cdMax = skv(P, id, 'cd') || 1, cost = skv(P, id, 'cost'), cd = P.cds[id] || 0, gcd = sk.gcd ? P.gcd : 0, noRes = P.res < cost, dead = !P.alive, pr = t - HUD.down[i] < .12 ? .93 : 1, sh = HUD.shake && HUD.shake.id === id && t - HUD.shake.t < .25 ? Math.sin((t - HUD.shake.t) * 60) * 3 : 0, x = b.x + sh, y = b.y, r = b.r * pr, ready = cd <= 0 && !noRes && !dead && !lock;
    c.beginPath(); c.arc(x, y, r + 2.5, 0, TAU); c.fillStyle = 'rgba(6,6,6,.78)'; c.fill();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = ready ? '#24211d' : '#191715'; c.fill(); c.lineWidth = 2; c.strokeStyle = ready ? '#8f7d58' : '#4a443a'; c.stroke();
    if (lock) { c.globalAlpha = .22; drawIcon(c, sk.ic, x, y - r * .14, r / 25, '#b8b0a0'); c.globalAlpha = 1; txt(c, sk.lv + ' 级学', x, y + r * .7, '9.5px ' + FONT, '#8a8272', 'center', 2.2); continue }
    c.beginPath(); c.arc(x, y - r * .1, r * .86, PI * 1.15, PI * 1.85); c.strokeStyle = 'rgba(255,240,210,.1)'; c.lineWidth = 1.4; c.stroke();
    c.globalAlpha = ready ? 1 : .38; drawIcon(c, sk.ic, x, y - r * .14, r / 25, sk.col); c.globalAlpha = 1;
    txt(c, sk.n, x, y + r * .72, '600 ' + (r > 30 ? 11 : 9.5) + 'px ' + FONT, ready ? '#e6dcc8' : '#7d766a', 'center', 2.2);
    if (cd > 0) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, -PI / 2, -PI / 2 + TAU * Math.min(1, cd / cdMax), false); c.closePath(); c.fillStyle = 'rgba(0,0,0,.6)'; c.fill(); if (cd > .9) txt(c, cd >= 9.5 ? Math.ceil(cd) : cd.toFixed(1), x, y + 3, '700 ' + (r > 30 ? 17 : 14) + 'px ' + FONTN, '#fff', 'center', 3) }
    else if (gcd > 0 && !noRes) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, -PI / 2, -PI / 2 + TAU * Math.min(1, gcd / GCD), false); c.closePath(); c.fillStyle = 'rgba(0,0,0,.34)'; c.fill() }
    if (noRes && cd <= 0) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = 'rgba(24,40,100,.42)'; c.fill() }
    if (P.cast && P.cast.id === id) { c.beginPath(); c.arc(x, y, r + 1, -PI / 2, -PI / 2 + TAU * P.cast.t / P.cast.dur); c.strokeStyle = '#ffd766'; c.lineWidth = 3; c.stroke() }
    if (id === 'm_bolt' && P.hot) { c.beginPath(); c.arc(x, y, r + 4, 0, TAU); c.strokeStyle = 'rgba(255,170,70,' + (.6 + .4 * Math.sin(t * 12)) + ')'; c.lineWidth = 3; c.stroke() }
    if (needIntr && sk.intr && cd <= 0) { const pu = .5 + .5 * Math.sin(t * 12); c.beginPath(); c.arc(x, y, r + 5 + pu * 4, 0, TAU); c.strokeStyle = 'rgba(255,215,102,' + (.6 + pu * .4) + ')'; c.lineWidth = 3; c.stroke(); txt(c, '打断！', x, y - r - 9, '700 12px ' + FONT, '#ffd766', 'center', 3) }
  }
  { const b = HUD.cyc; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = 'rgba(20,18,16,.8)'; c.fill(); c.strokeStyle = '#5a5246'; c.lineWidth = 1.4; c.stroke(); drawIcon(c, 'target', b.x, b.y - 2.5, .55, '#d0c6b0'); txt(c, '换目标', b.x, b.y + 12, '8px ' + FONT, '#a89f8c', 'center', 2) }
  { const b = HUD.pot, ok = P.pot > 0 && P.potCd <= 0 && P.alive; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = 'rgba(20,18,16,.8)'; c.fill(); c.strokeStyle = ok && P.hp < P.hpMax * .4 ? '#e06a58' : '#5a5246'; c.lineWidth = 1.4; c.stroke(); c.globalAlpha = ok ? 1 : .35; drawIcon(c, 'potion', b.x, b.y - 2, .6, '#e06a58'); c.globalAlpha = 1; if (P.potCd > 0 && P.pot > 0) { c.beginPath(); c.moveTo(b.x, b.y); c.arc(b.x, b.y, b.r, -PI / 2, -PI / 2 + TAU * P.potCd / 45); c.closePath(); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill() } txt(c, '×' + P.pot, b.x + 10, b.y + 14, '700 10px ' + FONTN, P.pot ? '#f4e6c0' : '#8a4a40', 'center', 2.4) }
  { const b = HUD.auto, on = G.auto; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = on ? 'rgba(60,46,20,.9)' : 'rgba(20,18,16,.8)'; c.fill(); c.strokeStyle = on ? '#ffd766' : '#5a5246'; c.lineWidth = on ? 2 : 1.4; c.stroke();
    if (on) { c.strokeStyle = 'rgba(255,215,102,.9)'; c.lineWidth = 2; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(b.x, b.y, b.r + 4, t * 2.4 + i * PI, t * 2.4 + i * PI + 1.9); c.stroke() } }
    txt(c, '自动', b.x, b.y + 1, '600 11px ' + FONT, on ? '#ffe9a8' : '#a89f8c', 'center', 2.2); txt(c, on ? (G.manual ? '手动中' : '开') : '关', b.x, b.y + 11.5, '8.5px ' + FONT, on ? '#ffd766' : '#7d766a', 'center', 2) }
  // —— 摇杆 ——
  if (P.alive) { const J = HUD.joy, on = JOY.on; c.beginPath(); c.arc(J.x, J.y, J.r, 0, TAU); c.fillStyle = on ? 'rgba(0,0,0,.3)' : 'rgba(0,0,0,.18)'; c.fill(); c.strokeStyle = on ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.22)'; c.lineWidth = 1.6; c.stroke();
    for (let i = 0; i < 4; i++) { const a = i * PI / 2, x = J.x + Math.cos(a) * (J.r - 9), y = J.y + Math.sin(a) * (J.r - 9); c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(255,255,255,' + (on ? .38 : .2) + ')'; c.beginPath(); c.moveTo(4, 0); c.lineTo(-2, 4); c.lineTo(-2, -4); c.closePath(); c.fill(); c.restore() }
    c.beginPath(); c.arc(J.x + (on ? JOY.kx : 0), J.y + (on ? JOY.ky : 0), 18, 0, TAU); c.fillStyle = on ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.2)'; c.fill();
    if (HUD.joyTip && !on) txt(c, '按住轮盘走路', J.x, J.y - J.r - 8, '11px ' + FONT, 'rgba(255,255,255,.6)', 'center', 2.4) }
  // —— 正中偏下：这会儿能做的事（对话、进门、继续前进） ——
  if (HUD.ctxOn) { const b = HUD.ctx, pu = .5 + .5 * Math.sin(t * 5); c.font = '600 14px ' + FONTS; b.w = Math.max(152, c.measureText(HUD.ctxOn.s).width + 36); b.x = LW / 2 - b.w / 2; rr(c, b.x, b.y, b.w, b.h, 5); const g = c.createLinearGradient(0, b.y, 0, b.y + b.h); g.addColorStop(0, '#8a3024'); g.addColorStop(1, '#5c1d16'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(232,200,130,' + (.7 + pu * .3) + ')'; c.lineWidth = 1.6; c.stroke(); txt(c, HUD.ctxOn.s, b.x + b.w / 2, b.y + 20, '600 14px ' + FONTS, '#f4e6c0', 'center', 2.5) }
  if (dg) drawMeter(c, G);
  // —— 增益键：职业的全队增益。亮着金圈 = 还在生效，中间是还剩几分钟；上面一摞小圆是队里现在有哪些增益 ——
  { const id = P.sk[6], b = HUD.buff;
    if (id) { const left = G.pb[id] > 0 ? G.pb[id] : 0, cd = P.cds[id] > 0; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = left ? 'rgba(60,46,20,.9)' : 'rgba(20,18,16,.84)'; c.fill(); c.strokeStyle = left ? '#ffd766' : '#8a7a5a'; c.lineWidth = left ? 2 : 1.4; c.stroke();
      drawIcon(c, SK[id].ic, b.x, b.y - 2.5, .5, left ? '#ffe9a8' : cd ? '#6a645a' : SK[id].col); txt(c, left ? Math.ceil(left / 60) + ' 分' : SK[id].n, b.x, b.y + 12, '8.5px ' + FONT, left ? '#ffd766' : '#c8bfa8', 'center', 2);
      if (!left && !cd) { c.strokeStyle = 'rgba(255,214,102,' + (.4 + .4 * Math.sin(t * 5)) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, b.r + 3.5, 0, TAU); c.stroke() } }
    let n = 0; for (const k in G.pb) if (G.pb[k] > 0) { const x = b.x - 19 - (n % 3) * 17, y = b.y - 9 + Math.floor(n / 3) * 17; c.beginPath(); c.arc(x, y, 7.5, 0, TAU); c.fillStyle = 'rgba(20,18,16,.8)'; c.fill(); c.strokeStyle = 'rgba(216,180,100,.7)'; c.lineWidth = 1; c.stroke(); drawIcon(c, SK[k].ic, x, y, .3, SK[k].col); n++ } }
  if (HUD.mapBig && !dg) drawMap(c, G, HUD.bigMap, true, t);
  // —— 提示：大字横幅、小字提示 ——
  if (dg && !G.pull && G.state === 'play' && !G.cleared) { const s = C.role === 'tank' ? '你是坦克：走过去开怪' + (P.sk.indexOf('w_charge') >= 0 ? '，或者按「冲锋」' : '') : '等坦克开怪……先别动手'; txt(c, s, LW / 2, 74, '600 14px ' + FONT, '#e6dcc8', 'center', 3.5) }
  if (FX.banner) { const b = FX.banner; b.t += FDT; if (b.t >= b.life) FX.banner = null; else { const a = Math.min(1, b.t / .15, (b.life - b.t) / .3), sc = b.t < .12 ? 1.25 - b.t / .12 * .25 : 1; c.globalAlpha = a; c.font = '700 ' + (19 * sc).toFixed(1) + 'px ' + FONTS; const w = c.measureText(b.s).width + 44; const g = c.createLinearGradient(LW / 2 - w / 2, 0, LW / 2 + w / 2, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.2, 'rgba(0,0,0,.55)'); g.addColorStop(.8, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(LW / 2 - w / 2, 64, w, 30); txt(c, b.s, LW / 2, 86, c.font, b.col, 'center', 3.5); c.globalAlpha = 1 } }
  if (FX.toast) { const b = FX.toast; b.t += FDT; if (b.t >= b.life) FX.toast = null; else { c.globalAlpha = Math.min(1, b.t / .1, (b.life - b.t) / .3); txt(c, b.s, LW / 2, LH - 100, '600 13px ' + FONT, '#f4e6c0', 'center', 3.5); c.globalAlpha = 1 } }
  if (!P.alive && G.state === 'play') txt(c, dg ? '你倒下了，看队友能不能打完' : '你倒下了，马上回营地……', LW / 2, LH - 120, '13px ' + FONT, '#d8a090', 'center', 3.5);
}
