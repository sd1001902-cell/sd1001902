/* ================= 战斗界面：血条、技能盘、摇杆（都画在画布上） ================= */
const FONT = '"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif', FONTN = '"Avenir Next Condensed","DIN Condensed","Arial Narrow","PingFang SC",system-ui,sans-serif', FONTS = '"Songti SC","STSong","Noto Serif SC","Source Han Serif SC",serif';
const HUD = { btn: [], frames: [], pause: null, cyc: null, down: [0, 0, 0, 0, 0, 0], shake: null }, SAFE = { l: 0, r: 0 };
const JOY = { on: false, id: -1, ox: 0, oy: 0, kx: 0, ky: 0 }, JR = 30, JDEAD = 6;
function hudLayout() {
  const R = LW - SAFE.r, mx = R - 58, my = LH - 58;
  HUD.btn = [{ x: mx, y: my, r: 33 }, { x: mx - 80, y: my + 8, r: 25 }, { x: mx - 60, y: my - 58, r: 25 }, { x: mx + 2, y: my - 86, r: 25 }, { x: mx - 138, y: my - 34, r: 23 }, { x: mx - 108, y: my - 104, r: 23 }];
  HUD.cyc = { x: mx - 134, y: my + 26, r: 17 }; HUD.pause = { x: R - 24, y: 24, r: 15 };
  HUD.frames = []; for (let i = 0; i < 5; i++) HUD.frames.push({ x: SAFE.l + 8, y: 40 + i * 33, w: 128, h: 29 });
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
    case 'target': c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.stroke(); L(0, -10, 0, -3); L(0, 3, 0, 10); L(-10, 0, -3, 0); L(3, 0, 10, 0); break;
  }
  c.restore();
}
const ROLE_COL = { tank: '#6f8fb8', heal: '#d8c070', dps: '#b85a48' };
function drawHud(c, G) {
  const P = G.player, B = G.boss, t = NOW, C = CLS[P.cls]; c.textBaseline = 'alphabetic'; c.globalAlpha = 1;
  // —— 左上：队伍血条 ——
  for (let i = 0; i < G.party.length; i++) {
    const u = G.party[i], f = HUD.frames[i], me = u === P, sel = P.ftarget === u.id, UC = CLS[u.cls];
    rr(c, f.x, f.y, f.w, f.h, 4); c.fillStyle = 'rgba(14,13,12,.84)'; c.fill(); c.lineWidth = sel ? 2 : 1; c.strokeStyle = sel ? '#7fe08a' : me ? '#b89a55' : '#3d3832'; c.stroke();
    c.fillStyle = ROLE_COL[UC.role]; c.fillRect(f.x + 1.5, f.y + 2, 3.5, f.h - 4);
    txt(c, (me ? '你' : u.name) + ' · ' + UC.n, f.x + 9, f.y + 11.5, (me ? '600 ' : '') + '10.5px ' + FONT, u.alive ? (me ? '#f0dca8' : '#e2d9c6') : '#6a645a');
    if (!u.alive) { txt(c, '倒下', f.x + f.w - 6, f.y + 22, '10px ' + FONT, '#8a4a40', 'right'); continue }
    const bx = f.x + 9, bw = f.w - 15, fr = u.hp / u.hpMax; c.fillStyle = '#0a0a0a'; c.fillRect(bx, f.y + 15, bw, 7); c.fillStyle = fr > .5 ? '#4e9a48' : fr > .25 ? '#c89a30' : '#c0402e'; c.fillRect(bx, f.y + 15, bw * fr, 7);
    if (u.shield > 0) { c.fillStyle = 'rgba(255,240,190,.85)'; c.fillRect(bx + bw * fr, f.y + 15, Math.min(bw * (1 - fr) + 0, bw * u.shield / u.hpMax), 7); c.fillRect(bx, f.y + 15, bw * Math.min(fr, u.shield / u.hpMax), 2) }
    if (u.resMax) { c.fillStyle = '#0a0a0a'; c.fillRect(bx, f.y + 23.5, bw, 2.6); c.fillStyle = UC.res.col; c.fillRect(bx, f.y + 23.5, bw * u.res / u.resMax, 2.6) }
    let ix = f.x + f.w - 7; const dot = (col, s) => { c.fillStyle = col; c.beginPath(); c.arc(ix - 4, f.y + 8, 4.5, 0, TAU); c.fill(); if (s) txt(c, s, ix - 4, f.y + 11, '700 8px ' + FONTN, '#111', 'center'); ix -= 11 };
    if (G.pull && B.alive && B.target === u.id) { c.fillStyle = '#e0503a'; c.beginPath(); c.moveTo(ix - 4, f.y + 3.5); c.lineTo(ix + .5, f.y + 8); c.lineTo(ix - 4, f.y + 12.5); c.lineTo(ix - 8.5, f.y + 8); c.closePath(); c.fill(); ix -= 12 }
    if (hasBuff(u, 'dot')) dot('#b58cf0', '蚀'); const bn = hasBuff(u, 'burn'); if (bn) dot('#f0903c', String(bn.n)); if (hasBuff(u, 'hot')) dot('#7fe08a'); if (hasBuff(u, 'wall')) dot('#b8cce0');
    if (u.cast) { c.fillStyle = 'rgba(255,214,120,.85)'; c.fillRect(bx, f.y + f.h - 1.5, bw * u.cast.t / u.cast.dur, 1.5) }
  }
  // —— 顶上：首领血条和读条 ——
  { const w = Math.min(310, LW - 420), x = LW / 2 - w / 2, y = 8, fr = Math.max(0, B.hp / B.hpMax);
    rr(c, x - 2, y - 2, w + 4, 22, 4); c.fillStyle = 'rgba(14,13,12,.86)'; c.fill(); c.strokeStyle = B.enr ? '#e0503a' : '#5a4f3c'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#1a0c0a'; c.fillRect(x, y, w, 18); c.fillStyle = B.enr ? '#d84a2e' : '#a8362a'; c.fillRect(x, y, w * fr, 18); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x, y, w * fr, 6); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x + w * .5 - .5, y, 1, 18);
    txt(c, B.name + (B.stacks ? '  震怒×' + B.stacks : ''), x + 7, y + 13.5, '600 12px ' + FONTS, '#f4ead4', 'left', 2.5); txt(c, Math.ceil(fr * 100) + '%', x + w - 6, y + 13.5, '700 12px ' + FONTN, '#f4ead4', 'right', 2.5);
    const ft = G.pull ? G.t - G.pullT : 0, left = BOSS.enrage - ft; txt(c, left < 60 && !B.enr && G.pull ? '狂暴 ' + Math.max(0, Math.ceil(left)) + ' 秒' : (Math.floor(ft / 60) + ':' + ('0' + Math.floor(ft % 60)).slice(-2)), x + w + 10, y + 13.5, '11px ' + FONTN, left < 60 && G.pull ? '#ff8a70' : '#a89f8c', 'left', 2.5);
    if (B.bc) { const p = B.bc.t / B.bc.dur, yy = y + 26, ok = B.bc.intr; rr(c, x + 20, yy, w - 40, 14, 3); c.fillStyle = 'rgba(14,13,12,.9)'; c.fill(); c.strokeStyle = ok ? '#ffd766' : '#5a5650'; c.lineWidth = ok ? 1.6 : 1; c.stroke(); c.fillStyle = ok ? '#7a56c8' : '#6a6258'; c.fillRect(x + 21, yy + 1, (w - 42) * p, 12); txt(c, B.bc.n + (ok ? '（可打断）' : ''), LW / 2, yy + 11, '600 10.5px ' + FONT, '#fff', 'center', 2.5) }
    else if (B.stun > 0 && B.act === 'stag') txt(c, '已打断', LW / 2, y + 37, '600 11px ' + FONT, '#ffd766', 'center', 2.5) }
  // —— 底下正中：自己的血、能量、读条 ——
  { const w = 216, x = LW / 2 - w / 2, y = LH - 30, fr = Math.max(0, P.hp / P.hpMax);
    rr(c, x - 2, y - 2, w + 4, 24, 4); c.fillStyle = 'rgba(14,13,12,.84)'; c.fill(); c.strokeStyle = '#5a4f3c'; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#0a0a0a'; c.fillRect(x, y, w, 12); c.fillStyle = fr > .5 ? '#4e9a48' : fr > .25 ? '#c89a30' : '#c0402e'; c.fillRect(x, y, w * fr, 12); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x, y, w * fr, 4);
    if (P.shield > 0) { c.fillStyle = 'rgba(255,240,190,.9)'; c.fillRect(x, y, w * Math.min(1, P.shield / P.hpMax), 2.5) }
    txt(c, Math.max(0, Math.ceil(P.hp)) + ' / ' + P.hpMax, LW / 2, y + 10, '700 10px ' + FONTN, '#fff', 'center', 2.2);
    if (P.resMax) { c.fillStyle = '#0a0a0a'; c.fillRect(x, y + 13.5, w, 7); c.fillStyle = C.res.col; c.fillRect(x, y + 13.5, w * P.res / P.resMax, 7); txt(c, C.res.n + ' ' + Math.floor(P.res), x + w + 8, y + 20, '10px ' + FONTN, '#a89f8c', 'left', 2.2) }
    if (P.cast) { const p = P.cast.t / P.cast.dur, yy = y - 21; rr(c, x + 18, yy, w - 36, 13, 3); c.fillStyle = 'rgba(14,13,12,.9)'; c.fill(); c.strokeStyle = '#8a7a58'; c.stroke(); c.fillStyle = P.cast.sk.col; c.globalAlpha = .85; c.fillRect(x + 19, yy + 1, (w - 38) * p, 11); c.globalAlpha = 1; txt(c, P.cast.sk.n, LW / 2, yy + 10.5, '600 10.5px ' + FONT, '#fff', 'center', 2.5) } }
  // —— 右下：技能盘 ——
  const needIntr = B.bc && B.bc.intr && P.alive;
  for (let i = 0; i < 6; i++) {
    const id = C.sk[i], sk = SK[id], b = HUD.btn[i]; if (!sk) continue;
    const cd = P.cds[id] || 0, gcd = sk.gcd ? P.gcd : 0, noRes = P.res < sk.cost, dead = !P.alive, pr = t - HUD.down[i] < .12 ? .93 : 1, sh = HUD.shake && HUD.shake.id === id && t - HUD.shake.t < .25 ? Math.sin((t - HUD.shake.t) * 60) * 3 : 0, x = b.x + sh, y = b.y, r = b.r * pr, ready = cd <= 0 && !noRes && !dead;
    c.beginPath(); c.arc(x, y, r + 2.5, 0, TAU); c.fillStyle = 'rgba(6,6,6,.78)'; c.fill();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = ready ? '#24211d' : '#191715'; c.fill(); c.lineWidth = 2; c.strokeStyle = ready ? '#8f7d58' : '#4a443a'; c.stroke();
    c.beginPath(); c.arc(x, y - r * .1, r * .86, PI * 1.15, PI * 1.85); c.strokeStyle = 'rgba(255,240,210,.1)'; c.lineWidth = 1.4; c.stroke();
    c.globalAlpha = ready ? 1 : .38; drawIcon(c, sk.ic, x, y - r * .14, r / 25, sk.col); c.globalAlpha = 1;
    txt(c, sk.n, x, y + r * .72, '600 ' + (r > 30 ? 11 : 9.5) + 'px ' + FONT, ready ? '#e6dcc8' : '#7d766a', 'center', 2.2);
    if (cd > 0) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, -PI / 2, -PI / 2 + TAU * Math.min(1, cd / sk.cd), false); c.closePath(); c.fillStyle = 'rgba(0,0,0,.6)'; c.fill(); if (cd > .9) txt(c, cd >= 9.5 ? Math.ceil(cd) : cd.toFixed(1), x, y + 3, '700 ' + (r > 30 ? 17 : 14) + 'px ' + FONTN, '#fff', 'center', 3) }
    else if (gcd > 0 && !noRes) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, -PI / 2, -PI / 2 + TAU * Math.min(1, gcd / GCD), false); c.closePath(); c.fillStyle = 'rgba(0,0,0,.34)'; c.fill() }
    if (noRes && cd <= 0) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = 'rgba(24,40,100,.42)'; c.fill() }
    if (P.cast && P.cast.id === id) { c.beginPath(); c.arc(x, y, r + 1, -PI / 2, -PI / 2 + TAU * P.cast.t / P.cast.dur); c.strokeStyle = '#ffd766'; c.lineWidth = 3; c.stroke() }
    if (needIntr && sk.intr && cd <= 0) { const pu = .5 + .5 * Math.sin(t * 12); c.beginPath(); c.arc(x, y, r + 5 + pu * 4, 0, TAU); c.strokeStyle = 'rgba(255,215,102,' + (.6 + pu * .4) + ')'; c.lineWidth = 3; c.stroke(); txt(c, '打断！', x, y - r - 9, '700 12px ' + FONT, '#ffd766', 'center', 3) }
  }
  { const b = HUD.cyc; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = 'rgba(20,18,16,.8)'; c.fill(); c.strokeStyle = '#5a5246'; c.lineWidth = 1.4; c.stroke(); drawIcon(c, 'target', b.x, b.y - 2.5, .55, '#d0c6b0'); txt(c, '换目标', b.x, b.y + 12, '8px ' + FONT, '#a89f8c', 'center', 2) }
  { const b = HUD.pause; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = 'rgba(20,18,16,.8)'; c.fill(); c.strokeStyle = '#5a5246'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#d0c6b0'; c.fillRect(b.x - 5, b.y - 6, 3.4, 12); c.fillRect(b.x + 1.6, b.y - 6, 3.4, 12) }
  // —— 摇杆 ——
  if (JOY.on) { c.beginPath(); c.arc(JOY.ox, JOY.oy, 40, 0, TAU); c.fillStyle = 'rgba(0,0,0,.2)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.24)'; c.lineWidth = 1.6; c.stroke(); c.beginPath(); c.arc(JOY.ox + JOY.kx, JOY.oy + JOY.ky, 18, 0, TAU); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill() }
  else if (P.alive && (!G.pull || G.t < 8)) { const x = SAFE.l + 104, y = LH - 84; c.beginPath(); c.arc(x, y, 40, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.2)'; c.setLineDash([5, 6]); c.lineWidth = 1.5; c.stroke(); c.setLineDash([]); txt(c, '按住拖动走位', x, y + 4, '11px ' + FONT, 'rgba(255,255,255,.5)', 'center') }
  // —— 提示：大字横幅、小字提示 ——
  if (!G.pull && G.state === 'fight') { const s = C.role === 'tank' ? '你是坦克：走过去开怪，或者按「冲锋」' : '等坦克开怪……先别动手'; txt(c, s, LW / 2, 74, '600 14px ' + FONT, '#e6dcc8', 'center', 3.5) }
  if (FX.banner) { const b = FX.banner; b.t += FDT; if (b.t >= b.life) FX.banner = null; else { const a = Math.min(1, b.t / .15, (b.life - b.t) / .3), sc = b.t < .12 ? 1.25 - b.t / .12 * .25 : 1; c.globalAlpha = a; c.font = '700 ' + (19 * sc).toFixed(1) + 'px ' + FONTS; const w = c.measureText(b.s).width + 44; const g = c.createLinearGradient(LW / 2 - w / 2, 0, LW / 2 + w / 2, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.2, 'rgba(0,0,0,.55)'); g.addColorStop(.8, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(LW / 2 - w / 2, 64, w, 30); txt(c, b.s, LW / 2, 86, c.font, b.col, 'center', 3.5); c.globalAlpha = 1 } }
  if (FX.toast) { const b = FX.toast; b.t += FDT; if (b.t >= b.life) FX.toast = null; else { c.globalAlpha = Math.min(1, b.t / .1, (b.life - b.t) / .3); txt(c, b.s, LW / 2, LH - 62, '600 13px ' + FONT, '#f4e6c0', 'center', 3.5); c.globalAlpha = 1 } }
  if (!P.alive && G.state === 'fight') txt(c, '你倒下了，看队友能不能打完（右上角可以重来）', LW / 2, LH - 86, '13px ' + FONT, '#d8a090', 'center', 3.5);
}
