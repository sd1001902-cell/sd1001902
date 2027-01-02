/* @include render/sea-read.js */
/* —— 首领机制的画面（0.5）：柱子、水晶、光束；头顶的记号（被追、被瞄、有帮手、破绽） —— */
function drawPillar(c, p, t) {
  if (p.draw) return p.draw(c, p, t);      // 自带画法的柱子：唱诗女妖的静音石柱（boss/nt_siren.js）
  const [X, Y] = W2S(p.x, p.y), Z = VIEW.z, r = p.r * Z;
  if (p.t > 0) {      // 撞碎了：一堆石块，过一阵子重新立起来
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(X, Y, r * 1.2, r * .5, 0, 0, TAU); c.fill();
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + p.x, x = X + Math.cos(a) * r * .7, y = Y + Math.sin(a) * r * .3; c.fillStyle = i % 2 ? '#5a554c' : '#484440'; c.beginPath(); c.moveTo(x - 7 * Z, y); c.lineTo(x - 2 * Z, y - 9 * Z); c.lineTo(x + 6 * Z, y - 5 * Z); c.lineTo(x + 7 * Z, y); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke() }
    return;
  }
  const h = 92 * Z; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(X, Y + 2, r * 1.25, r * .5, 0, 0, TAU); c.fill();
  const g = c.createLinearGradient(X - r, 0, X + r, 0); g.addColorStop(0, '#3e3a34'); g.addColorStop(.45, '#8a8272'); g.addColorStop(1, '#4a463e');
  c.fillStyle = g; c.strokeStyle = '#17110d'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X - r * .8, Y); c.lineTo(X - r * .8, Y - h); c.lineTo(X + r * .8, Y - h); c.lineTo(X + r * .8, Y); c.ellipse(X, Y, r * .8, r * .32, 0, 0, PI); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1; for (const k of [-.4, 0, .4]) { c.beginPath(); c.moveTo(X + r * k, Y + (k ? 2 : 6) * Z); c.lineTo(X + r * k, Y - h); c.stroke() }
  c.strokeStyle = '#17110d'; c.lineWidth = 1.4; c.fillStyle = '#6e685c'; c.beginPath(); c.ellipse(X, Y - h, r, r * .4, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#857e6e'; c.beginPath(); c.ellipse(X, Y - h - 3 * Z, r * .8, r * .3, 0, 0, TAU); c.fill();
}
function drawMech(c, G, t) {
  if(G.tw)twEncounterDraw(c,G,t);
  drawMech2(c, G, t);      // 第二个副本的（在文件末尾）
  if (G.raid) drawMech3(c, G, t);      /* 团本的（在文件末尾） */
  drawMech4(c, G, t);      /* 第三个小副本（45_mech4.js） */
  drawMech5(c, G, t);      /* 第四个小副本（45_mech5.js） */
  drawMech6(c, G, t);      /* 第五个小副本（45_mech6.js） */
  drawMech7(c, G, t);
  khSeaRead.ground(c,G);
  if(G.night)drawNightGround(c,G,t);      /* 第二个团本「天倾墟」（45_mech7.js） */
  const Z = VIEW.z;
  for (const p of G.pads) {
    if(G.tw&&!p.on)continue;
    const [X, Y] = W2S(p.x, p.y), r = p.r * Z, on = p.on > 0;
    c.lineWidth = on ? 2.4 : 1.2; c.strokeStyle = on ? 'rgba(120,225,255,' + (.75 + .25 * Math.sin(t * 8)) + ')' : 'rgba(120,160,180,.22)'; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.stroke();
    c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + (on ? t * .8 : 0), x = X + Math.cos(a) * r * .62, y = Y + Math.sin(a) * r * .62 * KY; i ? c.lineTo(x, y) : c.moveTo(x, y) } c.closePath(); c.stroke();
    if (!on) continue;
    c.fillStyle = 'rgba(90,200,255,.16)'; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.fill(); LIGHTS.push({ x: X, y: Y, r: r * 2.2, c: 'cyan', a: .5 + .2 * Math.sin(t * 8) });
    c.strokeStyle = '#ffd766'; c.lineWidth = 4; c.beginPath(); c.ellipse(X, Y, r * .8, r * .8 * KY, 0, -PI / 2, -PI / 2 + TAU * Math.min(1, p.p / p.need)); c.stroke();           // 踩了多少（金）
    c.strokeStyle = 'rgba(255,90,60,.9)'; c.lineWidth = 2.2; c.beginPath(); c.ellipse(X, Y, r * 1.18, r * 1.18 * KY, 0, -PI / 2, -PI / 2 + TAU * (p.on / p.dur)); c.stroke();      // 还剩多久（红）
    const mine = p.me && !G.auto; txt(c, mine ? '你来踩' : '踩灭它', X, Y - r * KY - 9, '700 ' + (mine ? 14 : 12) + 'px ' + FONT, mine ? '#ffd766' : '#bfeeff', 'center', 3); txt(c, Math.ceil(p.on) + '', X, Y + 5, '700 15px ' + FONTN, '#fff', 'center', 3);
  }
  const b = G.beam; if (b) {
    const [X, Y] = W2S(b.x, b.y), L = b.len * Z, ex = X + Math.cos(b.a) * L, ey = Y + Math.sin(b.a) * L * KY, a1 = b.a + (b.om > 0 ? 1 : -1);
    c.fillStyle = 'rgba(255,90,50,' + (b.warm > 0 ? .1 + .05 * Math.sin(t * 14) : .09) + ')'; c.beginPath(); c.moveTo(X, Y); c.ellipse(X, Y, L, L * KY, 0, Math.min(b.a, a1), Math.max(b.a, a1)); c.closePath(); c.fill();      // 光马上要扫到的那一片
    if (b.warm > 0) { c.setLineDash([9, 7]); c.strokeStyle = 'rgba(255,130,90,' + (.6 + .4 * Math.sin(t * 16)) + ')'; c.lineWidth = 3; c.beginPath(); c.moveTo(X, Y); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]) }
    else { c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (const [w, col] of [[30, 'rgba(70,170,255,.22)'], [13, 'rgba(140,220,255,.6)'], [4.5, 'rgba(255,255,255,.95)']]) { c.strokeStyle = col; c.lineWidth = w * Z; c.beginPath(); c.moveTo(X, Y); c.lineTo(ex, ey); c.stroke() } c.restore(); LIGHTS.push({ x: (X + ex) / 2, y: (Y + ey) / 2, r: 120 * Z, c: 'cyan', a: .5 }) }
    for (let i = 0; i < 3; i++) { const a = b.a + (b.om > 0 ? 1 : -1) * (.22 + i * .2), ax = X + Math.cos(a) * L * .55, ay = Y + Math.sin(a) * L * .55 * KY, ta = Math.atan2(Math.cos(a) * KY * (b.om > 0 ? 1 : -1), -Math.sin(a) * (b.om > 0 ? 1 : -1)); c.save(); c.translate(ax, ay); c.rotate(ta); c.fillStyle = 'rgba(255,170,120,' + (.75 - i * .2) + ')'; c.beginPath(); c.moveTo(9, 0); c.lineTo(-5, 7); c.lineTo(-1, 0); c.lineTo(-5, -7); c.closePath(); c.fill(); c.restore() }      // 往哪边转
  }
}
function drawMechTop(c, G, t) {
  const Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9);
  const mark = (u, s, col) => { const [X, Y] = W2S(u.x, u.y), y = Y - (uz(u) + 86) * Z - pu * 3; c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X, y + 13); c.lineTo(X - 9, y); c.lineTo(X + 9, y); c.closePath(); c.fill(); c.stroke(); txt(c, s, X, y - 5, '700 13px ' + FONT, col, 'center', 3) };
  for (const e of G.units) if (e.team === 1 && e.alive) {
    const [X, Y] = W2S(e.x, e.y);
    if (e.fix) { const f = G.byId[e.fix.id]; if (f && f.alive) { const [X1, Y1] = W2S(f.x, f.y); c.setLineDash([6, 6]); c.strokeStyle = 'rgba(255,70,50,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, Y - 20 * Z); c.lineTo(X1, Y1 - 20 * Z); c.stroke(); c.setLineDash([]); mark(f, f === G.player ? '盯上你了 · 跑' : '被追', '#ff5a48') } }
    if (e.bc && e.bc.id === 'pcharge') { const f = G.byId[e.bc.tid]; if (f && f.alive) mark(f, f === G.player ? '瞄着你 · 躲柱子' : '被瞄', '#ffb040') }
    if (e.kind !== 'boss') continue;
    if (e.guardK > 0 && !e.def.twin && !e.veil && !e.khArmor) { c.strokeStyle = 'rgba(120,190,255,' + (.6 + .3 * pu) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y - 30 * Z, (e.r + 44) * Z, (e.r + 56) * Z, 0, 0, TAU); c.stroke(); txt(c, '帮手活着 · 打不动', X, Y - (e.r * 2 + 96) * Z, '700 12px ' + FONT, '#9fd0ff', 'center', 3) }
    if (e.vulnT > 0 && !e.def.twin) { if (!G.bp) { c.strokeStyle = 'rgba(255,214,102,' + (.55 + .4 * pu) + ')'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.ellipse(X, Y, (e.r + 30) * Z, (e.r + 30) * Z * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]) } /* 团本首领的破绽圈在 bpGround，画在人下面 */ txt(c, '破绽 ' + Math.ceil(e.vulnT), X, Math.max(G.bp ? G.khDuty?.wave ? 158 : 136 : 0, Y - (e.r * 2 + 96) * Z), '700 14px ' + FONT, '#ffd766', 'center', 3) }
  }
  drawMechTop2(c, G, t);
  if (G.raid) drawMechTop3(c, G, t);
  drawMechTop4(c, G, t);      /* 第三个小副本 */
  drawMechTop5(c, G, t);      /* 第四个小副本 */
  drawMechTop6(c, G, t);      /* 第五个小副本（45_mech6.js） */
  drawMechTop7(c, G, t);
  /* 永夜机关在血条与战斗数字之后、界面之前绘制。 */
}

/* —— 天赋体系的记号（0.6）：自己脚下的连击点 / 层数，目标脚下的破甲、圣印。
   野外和副本用技能键、目标栏和核心格显示，竞技场、战场照旧写在脚下 —— */
function drawSys(c, G, t) {
  const P = G.player, Z = VIEW.z, feet = !stOn(G); if (!P.alive) return; const [X, Y] = W2S(P.x, P.y);
  if (feet && P.cls === 'rogue') {
    const gem = (at, r, col, edge) => { const x = X + at, y = Y + 17 * Z; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * .9, y); c.lineTo(x, y + r); c.lineTo(x - r * .9, y); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = edge; c.lineWidth = 1; c.stroke() };
    const n = P.cp || 0, room = khComboRoom(G, P), more = khComboSpare(G, P);
    for (let i = 0; i < 5; i++) gem((i - 2) * 9, 4, i < n ? (n >= 4 ? '#ff6a48' : '#ffd766') : 'rgba(0,0,0,.5)', 'rgba(0,0,0,.8)');
    for (let i = 0; i < room; i++) gem(30 + i * 9, 4, i < more ? '#ff9cc8' : 'rgba(0,0,0,.5)', i < more ? 'rgba(0,0,0,.8)' : 'rgba(232,154,176,.85)');      // 青丘藏锋多存的几点：隔开一点，粉色，空着也留个框
  }
  if (feet && P.stk) txt(c, stkName(P.stk.id) + ' ' + P.stk.n, X, Y + 21 * Z, '700 11px ' + FONT, P.stk.id === 'fury' ? '#ff8a60' : '#b58cf0', 'center', 3);
  for (const [id, s] of [['berserk', '狂暴'], ['flurry', '疾风'], ['shcrit', '影袭'], ['reflect', '盾反'], ['immune', '圣盾']]) if (hasBuff(P, id)) { txt(c, s, X, Y - (uz(P) + 84) * Z, '700 12px ' + FONT, '#ffd766', 'center', 3); break }
  if ((P.hot || (G.khProc && khReady(G,'m_pyro'))) && !stKeyShown(G,'m_pyro')) txt(c, '炎爆 · 瞬发', X, Y - (uz(P) + 84) * Z, '700 12px ' + FONT, '#ffb060', 'center', 3);
  const tg = feet && G.byId[P.target]; if (tg && tg.alive && tg.team === 1) { const sd = hasBuff(tg, 'sunder', P.id), sl = hasBuff(tg, 'seal', P.id), b = sd ? ['破甲', sd.n] : sl ? ['圣印', sl.n] : null; if (b) { const [TX, TY] = W2S(tg.x, tg.y); txt(c, b[0] + ' ' + b[1], TX, TY + 16 * Z, '700 11px ' + FONT, '#ffd766', 'center', 3) } }
}

/* —— 第二个副本「凶水泽」的机制画面：火引的火圈、焚天时石柱背后的安全区、同命鸟的护羽、水火分界、水幕和火婴 —— */
function drawTwinHud(c, G) {      // 两只同命的鸟：顶上并排两条血条，哪只披着护羽、哪只该打一眼看得出
  khSeaRead.twins(c,G);
  const tw = G.twins, local=khSeaRead.active(G,'xiong'), y=8, t=NOW;
  const w=local?clamp(Math.min(HUD.map.x-LW/2-82,LW/2-HUD.frames[0].x-HUD.frames[0].w-16),96,190):Math.min(190,(LW-470)/2);
  tw.forEach((B, i) => {
    const x = LW / 2 + (i ? 6 : -w - 6), fr = B.alive ? Math.max(0, B.hp / B.hpMax) : 0, down = B.down > 0, shut = B.guardK > 0 && !down, open = B.alive && !down && !shut && B.combat;
    rr(c, x - 2, y - 2, w + 4, 22, 4); c.fillStyle = 'rgba(14,13,12,.86)'; c.fill(); c.strokeStyle = open ? 'rgba(255,214,102,' + (.7 + .3 * Math.sin(t * 8)) + ')' : shut ? '#6aa0d8' : '#5a4f3c'; c.lineWidth = open ? 2 : 1.2; c.stroke();
    c.fillStyle = '#1a0c0a'; c.fillRect(x, y, w, 18); c.fillStyle = !B.alive || down ? '#4a4640' : shut ? '#4a6a94' : '#a8362a'; c.fillRect(x, y, w * fr, 18); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x, y, w * fr, 6);
    const state=down?'垂死 '+Math.ceil(B.down):shut?'护羽':open?'打这只':'';
    const need=local&&w<120;
    const title=B.name.split(' · ').pop()+(state?(need?' ':'  ')+state:'');
    txt(c, title, x + 6, y + 13.5, (need?'600 10px ':'600 12px ') + FONTS, down ? '#ffd766' : shut ? '#bcd8ff' : '#f4ead4', 'left', 2.5); txt(c, Math.ceil(fr * 100) + '%', x + w - 5, y + 13.5, '700 12px ' + FONTN, '#f4ead4', 'right', 2.5);
    const sh = stRowTarget(c, G, B, x, y + 20, w);      /* 乙：两只鸟各自血条下面一行状态栏（52_status.js），读条往下让 */
    if (B.alive && B.bc) { const p = B.bc.t / B.bc.dur, yy = y + 25 + sh; rr(c, x + 8, yy, w - 16, 12, 3); c.fillStyle = 'rgba(14,13,12,.9)'; c.fill(); c.fillStyle = '#8a4a3a'; c.fillRect(x + 9, yy + 1, (w - 18) * p, 10); txt(c, B.bc.n, x + w / 2, yy + 10, '600 10px ' + FONT, '#fff', 'center', 2.5) }
  });
  const B = tw[0], ft = B.combat ? G.t - B.combatT : 0, left = B.def.enrage - ft; if (B.combat && B.alive) txt(c, left < 60 && !B.enr ? '狂暴 ' + Math.max(0, Math.ceil(left)) + ' 秒' : (Math.floor(ft / 60) + ':' + ('0' + Math.floor(ft % 60)).slice(-2)), LW / 2 + w + 16, y + 13.5, '11px ' + FONTN, left < 60 ? '#ff8a70' : '#a89f8c', 'left', 2.5);
}
function drawMech2(c, G, t) {
  const Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player, S = G.stage;
  if (S.tint) { c.fillStyle = S.tint === 'fire' ? 'rgba(255,96,30,.075)' : 'rgba(40,130,220,.1)'; c.fillRect(0, 0, LW, LH) }      // 这一关的色调：火巢偏红，水潭偏蓝
  const h = G.half; if (h) {      // 水火分界：要烧的那半边铺红，分界线上一排箭头指着安全的那边
    const nx = Math.cos(h.a), ny = Math.sin(h.a), L = 1500, pt = (al, d) => W2S(h.x - ny * al + nx * d, h.y + nx * al + ny * d), q = [pt(-L, 0), pt(L, 0), pt(L, L), pt(-L, L)], warm = h.warm > 0, B = G.bounds;
    c.save(); c.beginPath(); if (B.t === 'c') { const [X, Y] = W2S(0, 0); c.ellipse(X, Y, B.r * Z, B.r * Z * KY, 0, 0, TAU) } else { const a = W2S(-B.w / 2, -B.h / 2), b = W2S(B.w / 2, B.h / 2); c.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]) } c.clip();
    c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); c.fillStyle = warm ? 'rgba(255,70,30,' + (.13 + .1 * pu) + ')' : 'rgba(255,84,24,' + (.3 + .06 * pu) + ')'; c.fill();
    c.strokeStyle = warm ? 'rgba(255,200,110,.95)' : 'rgba(255,236,170,.98)'; c.lineWidth = warm ? 2.6 : 3.4; if (warm) c.setLineDash([12, 8]); c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.stroke(); c.setLineDash([]);
    for (let al = -560; al <= 560; al += 140) { const a0 = pt(al, -26 - pu * 10), a1 = pt(al - 13, -8 - pu * 10), a2 = pt(al + 13, -8 - pu * 10); c.fillStyle = 'rgba(150,236,150,.9)'; c.beginPath(); c.moveTo(a0[0], a0[1]); c.lineTo(a1[0], a1[1]); c.lineTo(a2[0], a2[1]); c.closePath(); c.fill() }
    c.restore();
    const d0 = W2S(h.x + nx * 150, h.y + ny * 150), s0 = W2S(h.x - nx * 150, h.y - ny * 150);
    txt(c, warm ? '要起火 ' + Math.ceil(h.warm) : '烧着 ' + Math.ceil(h.t), d0[0], d0[1], '700 17px ' + FONT, '#ffb090', 'center', 3.5); txt(c, '站这边', s0[0], s0[1], '700 15px ' + FONT, '#a8f0a8', 'center', 3.5);
    if (!warm) { LIGHTS.push({ x: d0[0], y: d0[1], r: 260 * Z, c: 'fire', a: .35 }); if (!FX.low) for (let i = 0; i < 2; i++) { const wx = CAM.x + (Math.random() - .5) * LW / Z, wy = CAM.y + (Math.random() - .5) * LH / (Z * KY); if ((wx - h.x) * nx + (wy - h.y) * ny > 0) part({ x: wx, y: wy, z: 2, vz: 60 + Math.random() * 50, life: .6, r: 5, c: 'fire' }) } }
  }
  for (const m of G.marks) {      // 火引：带火的人脚下一个火圈——圈里有队友就变红
    const u = G.byId[m.id]; if (!u || !u.alive) continue; const [X, Y] = W2S(u.x, u.y), r = m.r * Z, bad = G.party.some(p => p.alive && p !== u && len2(p.x - u.x, p.y - u.y) <= m.r), k = Math.max(0, m.t / m.dur);
    c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.fillStyle = bad ? 'rgba(255,60,30,' + (.2 + .1 * pu) + ')' : 'rgba(255,150,50,.13)'; c.fill(); c.strokeStyle = bad ? 'rgba(255,90,60,.98)' : 'rgba(255,190,90,.9)'; c.lineWidth = bad ? 3 : 2.2; c.setLineDash([9, 6]); c.lineDashOffset = -t * 30; c.stroke(); c.setLineDash([]);
    c.beginPath(); c.ellipse(X, Y, r * k, r * k * KY, 0, 0, TAU); c.strokeStyle = 'rgba(255,230,160,.8)'; c.lineWidth = 1.6; c.stroke(); LIGHTS.push({ x: X, y: Y - 30 * Z, r: 50 * Z, c: 'fire', a: .6 + .3 * pu });
  }
  for (const e of G.units) if (e.team === 1 && e.alive) {
    if (e.bc && e.bc.id === 'los') {      // 焚天：火从它身上往外铺；每根石柱背后一块绿色的安全区
      const [X, Y] = W2S(e.x, e.y), p = e.bc.t / e.bc.dur, R = (60 + p * 760) * Z;
      c.beginPath(); c.ellipse(X, Y, R, R * KY, 0, 0, TAU); c.fillStyle = 'rgba(255,84,24,' + (.07 + .1 * p) + ')'; c.fill(); c.strokeStyle = 'rgba(255,170,80,' + (.5 + .4 * pu) + ')'; c.lineWidth = 3; c.stroke(); LIGHTS.push({ x: X, y: Y - 40 * Z, r: (120 + p * 160) * Z, c: 'fire', a: .5 + .4 * p });
      for (const pl of G.pillars) { if (pl.t > 0) continue; const dx = pl.x - e.x, dy = pl.y - e.y, l = len2(dx, dy); if (l < e.r + pl.r + 24) continue; const ux = dx / l, uy = dy / l, tn = (pl.r + 8) / Math.sqrt(Math.max(1, l * l - (pl.r + 8) * (pl.r + 8))), w = D => D * tn, D1 = l + 8, D2 = l + 250;
        const q = [[D1, -1], [D2, -1], [D2, 1], [D1, 1]].map(([D, sd]) => W2S(e.x + ux * D - uy * w(D) * sd, e.y + uy * D + ux * w(D) * sd));
        c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); c.fillStyle = 'rgba(110,230,140,' + (.2 + .08 * pu) + ')'; c.fill(); c.strokeStyle = 'rgba(160,245,170,.9)'; c.lineWidth = 2; c.stroke();
        const m = W2S(pl.x + ux * (pl.r + 46), pl.y + uy * (pl.r + 46)); txt(c, '躲这里', m[0], m[1] + 4, '700 13px ' + FONT, '#c8ffd0', 'center', 3) }
    }
    if (e.veil) {      // 水幕：九婴脚下一圈——火婴要飘进这一圈再打爆
      const [X, Y] = W2S(e.x, e.y), r = (e.r + e.veil.a.r) * Z; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.fillStyle = 'rgba(90,190,255,.07)'; c.fill(); c.strokeStyle = 'rgba(140,220,255,' + (.6 + .3 * pu) + ')'; c.lineWidth = 2.2; c.setLineDash([10, 7]); c.lineDashOffset = t * 24; c.stroke(); c.setLineDash([]);
      txt(c, '火婴进了这一圈再打爆', X, Y + r * KY + 14, '700 12px ' + FONT, '#bfeeff', 'center', 3);
    }
    if (e.def.orb) { const [X, Y] = W2S(e.x, e.y); LIGHTS.push({ x: X, y: Y - 14 * Z, r: (40 + 6 * pu) * Z, c: 'fire', a: .8 }); if (!FX.low && Math.random() < .3) part({ x: e.x + (Math.random() - .5) * 14, y: e.y, z: 8 + Math.random() * 16, vz: 44, life: .45, r: 3.5, c: 'fire' }) }      // 火婴：裹着一团火
    if (e.def.orb) { const f = G.byId[e.orbT]; if (f && f.alive) { const a = W2S(e.x, e.y), b = W2S(f.x, f.y); c.setLineDash([5, 6]); c.strokeStyle = f === P ? 'rgba(255,110,60,.95)' : 'rgba(255,170,90,.6)'; c.lineWidth = f === P ? 2.4 : 1.6; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]) } }
  }
  const tw = G.twins; if (tw && tw[0].alive && tw[1].alive) { const a = W2S(tw[0].x, tw[0].y), b = W2S(tw[1].x, tw[1].y); c.setLineDash([3, 7]); c.strokeStyle = 'rgba(255,214,102,.45)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]) }      // 同命：一条线牵着
}
function drawMechTop2(c, G, t) {
  const paired=G.twins&&khSeaRead.active(G,'xiong');
  const Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player;
  const mark = (u, s, col, big) => { const [X, Y] = W2S(u.x, u.y), y = Y - (uz(u) + 86) * Z - pu * 3; c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X, y + 13); c.lineTo(X - 9, y); c.lineTo(X + 9, y); c.closePath(); c.fill(); c.stroke(); txt(c, s, X, y - 5, '700 ' + (big ? 14 : 12) + 'px ' + FONT, col, 'center', 3) };
  for (const m of G.marks) { const u = G.byId[m.id]; if (u && u.alive) mark(u, u === P ? '你带着火 · 离开队友 ' + Math.ceil(m.t) : '带火 ' + Math.ceil(m.t), '#ff8a48', u === P) }
  const h = G.half; if (h && P.alive && (P.x - h.x) * Math.cos(h.a) + (P.y - h.y) * Math.sin(h.a) > 0) mark(P, h.warm > 0 ? '这半边要烧 · 过线' : '你在火里 · 过线！', '#ff5a48', 1);
  for (const e of G.units) if (e.team === 1 && e.alive) {
    const [X, Y] = W2S(e.x, e.y);
    if (e.bc && e.bc.id === 'los' && P.alive) { const ok = losSafe(G, e, P); mark(P, ok ? '躲好了' : '躲到石柱后面！', ok ? '#9fe08a' : '#ff5a48', !ok) }
    if (e.def.orb) { const f = G.byId[e.orbT], B = G.byId[e.sumBy], inR = B && B.alive && dist(e, B) - B.r <= e.orbA.r; if (f && f.alive) mark(f, f === P ? '火婴追你 · 贴着九婴站' : '被火婴追', '#ffb040', f === P); if (inR) txt(c, '打爆它！', X, Y - 62 * Z, '700 13px ' + FONT, '#ffd766', 'center', 3) }
    if (e.veil) { c.strokeStyle = 'rgba(120,200,255,' + (.6 + .3 * pu) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y - 34 * Z, (e.r + 50) * Z, (e.r + 62) * Z, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(90,180,255,.08)'; c.fill(); txt(c, '水幕 ×' + e.veil.n + ' · 打不动', X, Y - (e.r * 2 + 104) * Z, '700 13px ' + FONT, '#9fd8ff', 'center', 3) }
    if (e.def.twin && e.combat) {
      const top = Y - (e.r * 2 + 96) * Z;
      if (e.down > 0) {if(!paired)txt(c, '垂死 ' + Math.ceil(e.down) + ' · 快打另一只', X, top, '700 13px ' + FONT, '#ffd766', 'center', 3)}
      else if (e.guardK > 0) { c.strokeStyle = 'rgba(120,190,255,' + (.6 + .3 * pu) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y - 30 * Z, (e.r + 40) * Z, (e.r + 52) * Z, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(120,190,255,.07)'; c.fill(); if(!paired)txt(c, '护羽 · 打不动', X, top, '700 12px ' + FONT, '#9fd0ff', 'center', 3) }
      else { c.strokeStyle = 'rgba(255,214,102,' + (.55 + .4 * pu) + ')'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.ellipse(X, Y, (e.r + 28) * Z, (e.r + 28) * Z * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]); if(!paired)txt(c, '打这只', X, top, '700 14px ' + FONT, '#ffd766', 'center', 3) }
    }
  }
}
/* 第二个副本的事件 → 屏幕中间的大字、声音、特效。认得的返回 true */
function mech2Events(G, e) {
  const P = G.player, nm = id => { const u = G.byId[id]; return u ? u.name.split(' · ').pop() : '' };
  switch (e.k) {
    case 'brand': { const me = e.ids.indexOf(P.id) >= 0; banner(me ? '你带着火——跑开，离队友远点！' : '有人带着火——别挨着他', me ? '#ff5a48' : '#ffb040', 3.2); sfx('warn', .9) } return true;
    case 'brandBoom': sfx('boom', .8); burst(e.x, e.y, 6, 22, 'fire', 220, 9, .6, 120); ring(e.x, e.y, 20, e.r, .35, '255,150,70', 6); FX.shake = Math.max(FX.shake, 3); if (e.n) banner(e.u === P.id ? '你身上的火炸到队友了' : '火炸到旁边的人了', '#ff5a48', 2.2); return true;
    case 'los': banner('焚天——躲到石柱后面！', '#ff5a48', 3.8); sfx('alarm', 1); return true;
    case 'losDone': { const u = G.byId[e.u]; sfx('boom', 1); FX.flash = .5; FX.flashC = '255,150,70'; FX.shake = 7; if (u) ring(u.x, u.y, 40, 760, .7, '255,150,70', 10); if (e.me) banner('没躲到石柱后面，挨了一下狠的', '#ff5a48', 2.4) } return true;
    case 'losHit': return true;
    case 'swap': banner(khSeaRead.active(G,'xiong')?'转火目标 · '+nm(e.o):nm(e.g) + '披上护羽——转火打' + nm(e.o) + '！', '#ffd766', 2.8); sfx('warn', .7); return true;
    case 'twinDown': banner(khSeaRead.active(G,'xiong')?e.t+' 秒内击倒'+nm(e.o):nm(e.u) + '垂死——' + e.t + ' 秒内打倒' + nm(e.o) + '！', '#ffd766', 3.6); sfx('roar', .8); FX.shake = 5; return true;
    case 'twinUp': banner(nm(e.u) + '又站起来了——两只都回了血', '#ff5a48', 3.2); sfx('growl', .9); return true;
    case 'half': banner('半边场地要起火——站到箭头指的那边！', '#ff5a48', 3.4); sfx('alarm', .9); return true;
    case 'halfOn': sfx('fire', 1); FX.shake = Math.max(FX.shake, 4); return true;
    case 'halfHit': if (e.t === P.id) toast('你站在火里——过线！', 'half'); return true;
    case 'orbs': { const me = e.ids.indexOf(P.id) >= 0; banner(me ? '火婴追你——贴到九婴身边，在那儿打爆！' : '水幕起来了——火婴飘到九婴身边再打', me ? '#ffb040' : '#8fe2ff', 4); sfx('warn', .9) } return true;
    case 'orbBoom': sfx('boom', .7); burst(e.x, e.y, 8, 20, 'fire', 200, 8, .55, 110); ring(e.x, e.y, 16, e.r, .35, e.near ? '150,220,255' : '255,150,70', 6); if (e.hit) toast('火婴撞到人了', 'orb'); else if (!e.near) toast('火婴离九婴太远，水幕没炸到', 'orb'); return true;
    case 'veilHit': banner('水幕炸掉一层——还剩 ' + e.left + ' 层', '#8fe2ff', 2.4); sfx('ice', .9); return true;
    case 'veilBreak': banner('水幕炸穿了——全力打！', '#ffd766', 3.2); sfx('levelup', .6); FX.flash = .35; FX.flashC = '150,220,255'; return true;
    case 'veilEnd': if (e.left) banner('水幕没炸穿，白挨了这么久', '#ff5a48', 2.4); return true;
    case 'chain': sfx('alarm', 1); return true;
    case 'wailCast': banner(e.mine ? '九首连啼 ' + e.i + '/' + e.cnt + '——这一声归你打断！' : e.i === 1 ? '九首连啼——三声都要打断' : '九首连啼 ' + e.i + '/' + e.cnt + '——队友打断', e.mine ? '#ffd766' : '#d8cfe8', 2.2); if (e.i > 1) sfx('warn', .6); return true;
    case 'wail': { const u = G.byId[e.u]; banner('漏了一声——全队掉血，它更凶了', '#ff5a48', 2.2); sfx('shock', 1); FX.flash = .4; FX.flashC = '255,130,90'; FX.shake = 6; if (u) ring(u.x, u.y, 40, 640, .7, '255,150,110', 10) } return true;
    case 'chainEnd': if (!e.miss) toast('三声全断了，漂亮', 'chain'); return true;
  }
  return G.raid ? mech3Events(G, e) : e.k === 'dgRage' ? dgRageEv(G, e) : false;      /* 团本的事件；前四个五人本「吃了机制，首领更凶」（24_cost.js） */
}

/* —— 团本「幽都狱」的机制画面（首领的机制（三））：地上的圈和扇面在 drawMech3，头顶的记号和旋风在 drawMechTop3，大字在 mech3Events —— */
const TINT3 = { dusk: 'rgba(110,60,150,.08)', wind: 'rgba(70,150,140,.08)', void: 'rgba(24,14,44,.16)', blood: 'rgba(150,30,20,.09)' };
function ringAt(c, x, y, r, fill, stroke, lw, dash, off) { const [X, Y] = W2S(x, y), Z = VIEW.z; c.beginPath(); c.ellipse(X, Y, r * Z, r * Z * KY, 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill() } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; if (dash) { c.setLineDash(dash); c.lineDashOffset = off || 0 } c.stroke(); c.setLineDash([]) } return [X, Y] }
function drawMech3(c, G, t) {
  const R = G.r3, S = G.stage, Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player; if (S.tint3 && TINT3[S.tint3]) { c.fillStyle = TINT3[S.tint3]; c.fillRect(0, 0, LW, LH) } if (!R) return;
  for (const e of G.units) if (e.team === 1 && e.alive && e.def.aura === 'plague' && Math.abs(e.x - CAM.x) < 900 && Math.abs(e.y - CAM.y) < 700) { const [X, Y] = W2S(e.x, e.y), g = c.createRadialGradient(X, Y, 0, X, Y, (e.r + 90) * Z); g.addColorStop(0, 'rgba(150,210,90,.22)'); g.addColorStop(1, 'rgba(150,210,90,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, (e.r + 90) * Z, (e.r + 90) * Z * KY, 0, 0, TAU); c.fill(); if (!FX.low && Math.random() < .25) part({ x: e.x + (Math.random() - .5) * 120, y: e.y + (Math.random() - .5) * 60, z: 4, vz: 22 + Math.random() * 20, life: 1.2, r: 5, c: 'green' }) }      /* 蜚身边一团疫雾 */
  const F = fightBox(G), clipRoom = () => { c.save(); c.beginPath(); if (F.r) arenaPath(c, F); else { const a = W2S(F.cx - F.hw, F.cy - F.hh), b = W2S(F.cx + F.hw, F.cy + F.hh); c.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]) } c.clip() };
  if (G.big) drawSeal(c, G);      /* 大地图：首领场地的边，平时不画 */
  drawYd(c, G, t);      /* 幽都狱第二步：泥潭、泥浆线、御火羽、泉眼……（46_raid2.js） */
  const D = R.dance; if (D) {      // 乱舞：三块红、一块绿，绿块边上一支箭头指着下一拍往哪转
    clipRoom(); const k = 1 - D.w / D.wd;
    for (let q = 0; q < 4; q++) { const a0 = q * PI / 2 - PI / 4, safe = q === D.q; c.beginPath(); const [X0, Y0] = W2S(D.x, D.y); c.moveTo(X0, Y0); for (let i = 0; i <= 6; i++) { const a = a0 + i * PI / 12, [X, Y] = W2S(D.x + dcos(a) * 1500, D.y + dsin(a) * 1500); c.lineTo(X, Y) } c.closePath();
      c.fillStyle = safe ? 'rgba(110,230,140,' + (.13 + .06 * pu) + ')' : 'rgba(255,70,30,' + (.08 + .22 * k + (k > .75 ? .08 * pu : 0)) + ')'; c.fill(); c.strokeStyle = safe ? 'rgba(160,245,170,.9)' : 'rgba(255,140,90,.55)'; c.lineWidth = safe ? 2.4 : 1.2; c.stroke() }
    c.restore();
    const sa = D.q * PI / 2, sp = W2S(D.x + dcos(sa) * 190, D.y + dsin(sa) * 190); txt(c, '站这块', sp[0], sp[1], '700 15px ' + FONT, '#b8ffc0', 'center', 3.5);
    if (D.beat < D.beats) { const na = sa + D.dir * PI / 2; c.strokeStyle = 'rgba(200,255,200,.75)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 10; i++) { const a = sa + (na - sa) * i / 10 * .8, [X, Y] = W2S(D.x + dcos(a) * 300, D.y + dsin(a) * 300); i ? c.lineTo(X, Y) : c.moveTo(X, Y) } c.stroke(); const ea = sa + (na - sa) * .8, [X1, Y1] = W2S(D.x + dcos(ea) * 300, D.y + dsin(ea) * 300); txt(c, '下一拍 →', X1, Y1 - 6, '600 11px ' + FONT, '#d8ffd8', 'center', 3) }
    const [CX0, CY0] = W2S(D.x, D.y); txt(c, '乱舞 ' + D.beat + '/' + D.beats + '  ' + Math.ceil(D.w), CX0, CY0 + 40, '700 13px ' + FONT, '#ffd0b0', 'center', 3);
  }
  const S3 = R.spread; if (S3) { const k = Math.max(0, S3.t / S3.dur);      // 凶顽：每个人脚下一个圈，挨着别人就变红
    for (const u of G.party) if (u.alive && !(u.swal > 0)) { const bad = G.party.some(v => v !== u && v.alive && !(v.swal > 0) && len2(v.x - u.x, v.y - u.y) <= S3.r); ringAt(c, u.x, u.y, S3.r, bad ? 'rgba(255,50,30,' + (.16 + .1 * pu) + ')' : 'rgba(255,150,60,.08)', bad ? 'rgba(255,90,60,.95)' : 'rgba(255,190,110,.75)', bad ? 2.6 : 1.6, [7, 5], -t * 24); ringAt(c, u.x, u.y, S3.r * k, null, 'rgba(255,230,170,.6)', 1.2) } }
  for (const m of R.splits) { const u = G.byId[m.id]; if (!u || !u.alive) continue;      // 噬义：被点的人身边一个金圈，写着圈里几个人
    const n = G.party.filter(p => p.alive && !(p.swal > 0) && len2(p.x - u.x, p.y - u.y) <= m.r).length, ok = n >= m.need, [X, Y] = ringAt(c, u.x, u.y, m.r, 'rgba(255,200,60,' + (.12 + .05 * pu) + ')', ok ? 'rgba(160,240,150,.95)' : 'rgba(255,214,102,.95)', 2.6, [10, 6], t * 20);
    ringAt(c, u.x, u.y, m.r * Math.max(.05, 1 - m.t / m.dur), 'rgba(255,214,102,.18)'); txt(c, n + '/' + m.need + ' 人', X, Y + 5, '700 14px ' + FONTN, ok ? '#b8ffb0' : '#ffd0a0', 'center', 3) }
  const Ga = R.gather; if (Ga) { const u = G.byId[Ga.id]; if (u && u.alive) {      // 坍缩：大金圈，箭头往里指
    const n = G.party.filter(p => p.alive && !(p.swal > 0) && len2(p.x - u.x, p.y - u.y) <= Ga.r).length, [X, Y] = ringAt(c, u.x, u.y, Ga.r, 'rgba(255,200,60,' + (.14 + .06 * pu) + ')', 'rgba(255,224,130,.98)', 3, [12, 6], t * 26);
    ringAt(c, u.x, u.y, Ga.r * Math.max(.05, 1 - Ga.t / Ga.dur), 'rgba(255,214,102,.2)');
    for (let i = 0; i < 8; i++) { const a = i * PI / 4 + t * .4, r0 = Ga.r + 34 + 10 * pu, r1 = Ga.r + 10, [x0, y0] = W2S(u.x + dcos(a) * r0, u.y + dsin(a) * r0), [x1, y1] = W2S(u.x + dcos(a) * r1, u.y + dsin(a) * r1); c.strokeStyle = 'rgba(255,224,130,.9)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke() }
    txt(c, n + ' 人', X, Y + 5, '700 15px ' + FONTN, n >= 7 ? '#b8ffb0' : '#ffd0a0', 'center', 3) } }
  for (const w of R.gales) {      // 风旋：起刮前地上一条虚线路线（带箭头），刮的时候脚下一圈影子
    if (w.warm > -.01) { const a = W2S(w.x, w.y), b = W2S(w.x + w.dx * 1500, w.y + w.dy * 1500), wd = w.r * 2 * Z; clipRoom(); c.strokeStyle = 'rgba(200,235,230,' + (.35 + .3 * pu) + ')'; c.lineWidth = wd; c.globalAlpha = .35; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.globalAlpha = 1; c.setLineDash([10, 8]); c.lineDashOffset = -t * 40; c.lineWidth = 2; c.strokeStyle = 'rgba(220,250,245,.9)'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]); c.restore() }
    ringAt(c, w.x, w.y, w.r, 'rgba(0,0,0,.28)', 'rgba(200,235,230,.7)', 1.6);
  }
  const I = R.inhale; if (I) { const e = G.byId[I.s]; if (e && e.alive) {      // 吞噬：嘴边一圈红，四周的风线往里收
    const on = e.bc && e.bc.t > I.a.warn; ringAt(c, e.x, e.y, e.r + I.a.r, 'rgba(255,40,20,' + (.14 + .08 * pu) + ')', 'rgba(255,90,60,.95)', 2.6);
    c.strokeStyle = 'rgba(230,220,200,' + (on ? .55 : .25) + ')'; c.lineWidth = 1.6; for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + .2, ph = (t * (on ? 1.4 : .5) + i * .37) % 1, r0 = 460 - ph * 330, r1 = r0 - 60, [x0, y0] = W2S(e.x + dcos(a) * r0, e.y + dsin(a) * r0), [x1, y1] = W2S(e.x + dcos(a) * r1, e.y + dsin(a) * r1); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke() } } }
  const B = G.boss; if (B && B.alive && B.fly && B.fly.land) { const L = B.fly.land, [X, Y] = W2S(L.x, L.y); txt(c, '它要落在这儿', X, Y + 5, '700 13px ' + FONT, '#ffd0b0', 'center', 3) }
}
function drawMechTop3(c, G, t) {
  const R = G.r3, Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player; if (!R) return;
  const mark = (u, s, col, big) => { const [X, Y] = W2S(u.x, u.y), y = Y - (uz(u) + 86) * Z - pu * 3; c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X, y + 13); c.lineTo(X - 9, y); c.lineTo(X + 9, y); c.closePath(); c.fill(); c.stroke(); txt(c, s, X, y - 5, '700 ' + (big ? 14 : 12) + 'px ' + FONT, col, 'center', 3) };
  for (const w of R.gales) {      // 旋风：一摞转着的椭圆，墨线勾边
    const [X, Y] = W2S(w.x, w.y), ph = t * 9 + w.dx * 3; c.lineWidth = 1.3;
    for (let i = 0; i < 6; i++) { const h = i * 17 * Z, rw = (10 + i * 7) * Z, sx = Math.sin(ph + i * .9) * (3 + i * 1.6) * Z; c.beginPath(); c.ellipse(X + sx, Y - h - 6 * Z, rw, rw * .32, 0, 0, TAU); c.fillStyle = 'rgba(215,235,230,' + (w.warm > 0 ? .16 : .3) + ')'; c.fill(); c.strokeStyle = 'rgba(23,17,13,' + (w.warm > 0 ? .35 : .7) + ')'; c.stroke() }
    c.strokeStyle = 'rgba(240,250,248,.8)'; c.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const a = ph * 1.3 + i * 2.1, h = (20 + i * 26) * Z; c.beginPath(); c.ellipse(X, Y - h, (16 + i * 12) * Z, (5 + i * 3) * Z, 0, a, a + 1.6); c.stroke() }
  }
  for (const u of G.tanks || []) { const b = hasBuff(u, 'gnaw'); if (b && u.alive && !(u.swal > 0)) { const [X, Y] = W2S(u.x, u.y); txt(c, (b.drake?'碎甲 ×':'碎骨 ×') + b.n, X, Y + 18 * Z, '700 12px ' + FONT, b.n >= (b.drake?2:3) ? '#ff7050' : '#f0b060', 'center', 3) } }
  if (R.tauntMe && P.alive && !(G.t - G.khSwapSaid < 3)) mark(P, '该你嘲讽了！', '#ffd766', 1);
  for (const m of R.splits) { const u = G.byId[m.id]; if (u && u.alive) mark(u, u === P ? '噬义 · 等人过来 ' + Math.ceil(m.t) : '噬义 ' + Math.ceil(m.t), '#ffd766', u === P) }
  if (R.gather) { const u = G.byId[R.gather.id]; if (u && u.alive) mark(u, u === P ? '坍缩 · 去首领背后 ' + Math.ceil(R.gather.t) : '坍缩 · 都过去 ' + Math.ceil(R.gather.t), '#ffd766', 1) }
  if (R.spread && P.alive && !(P.swal > 0)) { const bad = G.party.some(v => v !== P && v.alive && !(v.swal > 0) && len2(v.x - P.x, v.y - P.y) <= R.spread.r); mark(P, bad ? '凶顽 · 离开别人 ' + Math.ceil(R.spread.t) : '凶顽 · 站好了', bad ? '#ff5a48' : '#9fe08a', bad) }
  if (R.dance && P.alive && !(P.swal > 0) && !danceIn(R.dance, P.x, P.y)) mark(P, '站到绿色那块！', '#ff5a48', 1);
  if (R.inhale && P.alive) { const e = G.byId[R.inhale.s]; if (e && dist(e, P) - P.r <= e.r + R.inhale.a.r + 30) mark(P, '往外走！', '#ff5a48', 1) }
  const E = R.eat; if (E) { const u = G.byId[E.id], e = G.byId[E.s]; if (u && u.alive && e) {      // 噬心：首领嘴里一条紫链子拴着主坦，主坦身上一层紫泡
    const a = W2S(e.x, e.y), b = W2S(u.x, u.y); c.setLineDash([4, 5]); c.lineDashOffset = -t * 30; c.strokeStyle = 'rgba(190,120,240,.85)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(a[0], a[1] - 50 * Z); c.lineTo(b[0], b[1] - 30 * Z); c.stroke(); c.setLineDash([]);
    if (u.habs > 0) { c.strokeStyle = 'rgba(190,120,240,' + (.6 + .3 * pu) + ')'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(b[0], b[1] - 33 * Z, 23 * Z, 42 * Z, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(176,96,224,.1)'; c.fill() }
    mark(u, u.habs > 0 ? '噬心 ' + Math.ceil(u.habs / u.habsMax * 100) + '%' : '噬心 奶穿了', u.habs > 0 ? '#d8a8ff' : '#9fe08a', u === P) } }
  const B = G.boss; if (B && B.alive) { const [X, Y] = W2S(B.x, B.y), top = Y - (B.r * 2 + 104) * Z;
    if (B.fly) txt(c, B.fly.land ? '落下来了！' : '腾空 · 先打小怪 ' + Math.max(0, Math.ceil(B.fly.t)), X, top, '700 14px ' + FONT, '#9fd8ff', 'center', 3);
    if (R.swal && R.swal.s === B.id) { const u = G.byId[R.swal.id]; if (u) txt(c, '肚子里：' + (u === P ? '你' : u.name) + ' ' + Math.ceil(R.swal.t), X, top, '700 14px ' + FONT, '#ffb090', 'center', 3) } }
  drawYdTop(c, G, t);      /* 幽都狱第二步（46_raid2.js） */
}
/* 团本的事件 → 大字、声音、特效。认得的返回 true */
function mech3Events(G, e) {
  const P = G.player, R = G.r3 || {}, nm = id => { const u = G.byId[id]; return u ? (u === P ? '你' : u.name) : '' }, heal = roleOf(P) === 'heal';
  switch (e.k) {
    case 'gnaw': sfx('growl', .5); return true;
    case 'gnawHit': { const u = G.byId[e.t]; sfx('smash', 1); FX.shake = Math.max(FX.shake, u === P ? 5 : 2.5); if (u) { burst(u.x, u.y, 20, 12, 'rgba(130,120,104,.75)', 120, 4.5, .45, 80); ftext(u.x, u.y, 96, (G.night?.drake?'碎甲 ×':'碎骨 ×') + e.n, e.n >= (G.night?.drake?2:3) ? '#ff7050' : '#f0b060', 14, { vx: 0 }) } } return true;
    case 'swapNeed':
      if(e.u===P.id)G.khSwapSaid=G.t;      // 这一条大字还挂着的时候，别再叠一句「该你嘲讽了」
      if(e.relay){
        if(e.u===P.id)banner(e.relay+' · 该你嘲讽了！','#ffd766',3);
        else if(e.from===P.id)banner(e.relay+' · 等副坦接手','#ffb040',2.6);
        else toast(e.relay+' · 准备换坦','swap');
        sfx('warn',.7);return true;
      }
      if(G.night?.drake){
        if(e.u===P.id)banner('碎甲 '+e.n+' 层 · 嘲讽接手','#ffd766',3);
        else if(e.from===P.id)banner('碎甲 '+e.n+' 层 · 等副坦接手','#ffb040',2.6);
        else toast('主坦碎甲 '+e.n+' 层 · 准备换坦','swap');
        sfx('warn',.7);return true;
      }
      if (e.u === P.id) banner('碎骨 ' + e.n + ' 层——该你嘲讽了！', '#ffd766', 3); else if (e.from === P.id) banner('你身上 ' + e.n + ' 层碎骨——等副坦嘲讽接手', '#ffb040', 2.6); else toast('主坦 ' + e.n + ' 层碎骨，副坦接手', 'swap'); sfx('warn', .7); return true;
    case 'swapped': sfx('taunt', .8); if (e.o === P.id) banner('副坦接手了——你先站在旁边', '#9fe08a', 2.2); else if (e.u === P.id) toast('接住了，现在它打你', 'swap'); return true;
    case 'tauntMe': if(e.why==='swap'&&G.t-G.khSwapSaid<3){sfx('alarm',.8);return true}G.khSwapSaid=G.t;banner(e.why === 'swal' ? '它吞了主坦——快嘲讽！' : e.why === 'swap' ? '该你嘲讽了！' : '首领在打别人——嘲讽！', '#ffd766', 3); sfx('alarm', .8); return true;
    case 'khRally': khRallyEvent(G, e); return true;
    case 'taunt3': return true;
    case 'spread3': banner('凶顽——所有人散开，别挨着别人！', '#ff5a48', 3.4); sfx('alarm', 1); return true;
    case 'spreadBoom': sfx('boom', .9); FX.shake = Math.max(FX.shake, 5); for (const u of G.party) if (u.alive && !(u.swal > 0)) { burst(u.x, u.y, 6, 10, 'fire', 150, 6, .5, 80); ring(u.x, u.y, 10, R.spread ? R.spread.r : 75, .35, '255,150,70', 4) } if (e.bad) banner('有人挤在一起，炸到别人了', '#ff5a48', 2.2); return true;
    case 'quake3': banner(heal ? '震狱——马上要连着掉五下血，准备群疗！' : '震狱——全团要连着掉血，治疗顶住', '#ff8a70', 3.2); sfx('alarm', 1); return true;
    case 'quakeHit': { const u = G.byId[e.u]; sfx('quake', .9); FX.shake = Math.max(FX.shake, 4); if (u) { ring(u.x, u.y, 30, 620, .6, '200,150,90', 8); burst(u.x, u.y, 4, 14, 'rgba(130,120,104,.75)', 220, 5, .6, 100) } } return true;
    case 'split3': { const me = e.ids.indexOf(P.id) >= 0; banner(me ? '噬义点了你——站到首领侧面，等一半人过来分摊' : '噬义——分成两组，站进一个金圈（每圈要 4 个人）', '#ffd766', 3.4); sfx('warn', .9) } return true;
    case 'splitBoom': sfx('boom', .7); burst(e.x, e.y, 6, 18, 'gold', 180, 7, .55, 100); ring(e.x, e.y, 16, e.r, .35, '255,214,102', 6); if (e.n < e.need) banner('金圈里人不够，挨得很疼', '#ff5a48', 2.2); return true;
    case 'gale': banner((e.n || '风旋')+'——看地上的路线，躲开！', '#bfeee8', 3); sfx('warn', .8); return true;
    case 'galeHit': { const u = G.byId[e.t]; sfx('rush', u === P ? 1 : .4); if (u) burst(u.x, u.y, 20, 10, 'rgba(220,240,235,.8)', 160, 5, .45, 60); if (u === P) toast('被旋风刮到了', 'gale') } return true;
    case 'fly': banner('穷奇腾空了——先打小怪！', '#9fd8ff', 3.4); sfx('roar', 1); FX.shake = 6; return true;
    case 'feather': sfx('bow', .5); return true;
    case 'flyLand': banner('穷奇要落下来了——躲开红圈！', '#ff8a70', 2.6); sfx('growl', 1); return true;
    case 'flyEnd': { const u = G.byId[e.u]; sfx('smash', 1); FX.shake = 8; if (u) { ring(u.x, u.y, 20, 180, .5, '255,200,150', 8); burst(u.x, u.y, 4, 24, 'rgba(130,120,104,.75)', 240, 6, .6, 120) } banner(e.left ? '没杀完的小怪被它吃了——它更凶了' : '穷奇落地了——接着打', e.left ? '#ff5a48' : '#ffd766', 2.6) } return true;
    case 'eat': { const me = e.t === P.id, mine = heal && P.ai && P.ai.heal === 'tank'; banner(me ? '噬心——你身上的盾会吃掉治疗' : heal ? (mine ? '噬心——你管坦克：把它身上的紫盾奶穿！' : '噬心——你管全团，另一个治疗管坦克') : '噬心——全团跟着掉血', '#d8a8ff', 3.4); sfx('shock', .7) } return true;
    case 'habsOff': toast('噬心的盾奶穿了', 'habs'); sfx('holy', .6); return true;
    case 'eatEnd': if (e.left > 0) banner('噬心没奶穿——' + nm(e.t) + '挨了一下狠的', '#ff5a48', 2.4); return true;
    case 'songHit': { const u = G.byId[e.u]; if (u) ring(u.x, u.y, 30, 520, .5, '190,120,240', 5); sfx('shock', .3) } return true;
    case 'gather': { const me = e.t === P.id; banner(me ? '坍缩点了你——走到首领背后，全团都会过来' : '坍缩——全团挤进金圈一起分摊！', '#ffd766', 3.4); sfx('warn', .9) } return true;
    case 'gatherBoom': sfx('boom', 1); FX.shake = 6; burst(e.x, e.y, 6, 26, 'violet', 200, 8, .6, 110); ring(e.x, e.y, 16, e.r, .4, '200,150,255', 8); if (e.n < 7) banner('挤过去的人太少，挨得很疼', '#ff5a48', 2.2); return true;
    case 'dance': banner('乱舞——跟着绿色那块走，一共四拍！', '#b8ffc0', 3.2); sfx('alarm', .9); return true;
    case 'danceBeat': sfx('quake', .8); FX.shake = Math.max(FX.shake, 5); ring(e.x, e.y, 30, 700, .5, '255,140,90', 8); return true;
    case 'danceHit': if (e.t === P.id) toast('站错块了', 'dance'); return true;
    case 'inhale': banner('吞噬——它在往嘴里吸，往外走！', '#ff8a70', 3.2); sfx('roar', 1); return true;
    case 'inhaleHit': { const u = G.byId[e.t]; if (u) burst(u.x, u.y, 30, 8, 'red', 90, 4, .4, 40); if (e.t === P.id) toast('被咬了——往外走', 'inhale') } return true;
    case 'inhaleEnd': return true;
    case 'swallow': sfx('growl', 1); return true;
    case 'swallowed': { const u = G.byId[e.t]; sfx('smash', 1); FX.shake = 6; if (u) burst(u.x, u.y, 30, 14, 'red', 120, 5, .5, 60); if (e.t === P.id) banner('你被吞进肚子了——撑住 7 秒', '#ff5a48', 3); else if (e.by !== P.id) banner('它吞了' + nm(e.t) + '——副坦接手', '#ffb040', 2.6); else if (G.auto && !G.manual) banner('它吞了主坦——你来接手（自动）', '#ffd766', 2.4) } return true;
    case 'spit': { const u = G.byId[e.t]; sfx('rush', .8); if (u) burst(u.x, u.y, 20, 16, 'rgba(130,120,104,.75)', 160, 5, .5, 80); if (e.t === P.id) toast('被吐出来了', 'spit') } return true;
    case 'region': if(G.rideQuest?.phase==='run')return true;banner(G.dg.n + ' · ' + e.n, '#f0e6d0', 2.4); sfx('open', .6); return true;
    case 'seal': sfx('alarm', .8); return true;
    case 'sealClose':
    case 'unseal': return true;
    case 'gateOpen': { const r = G.map.regions[e.r]; banner(G.dgId==='night'?ntGateText(G,e.r):r ? '门开了——往「' + r.n + '」走' : G.dg.n + '打通了', '#9fe08a', 3.2); sfx('levelup', .6) } return true;
    case 'revive': { const u = G.byId[e.u]; if (u) { burst(u.x, u.y, 20, 10, 'gold', 70, 4, .6, 60); if (u === P) toast('被队友扶起来了', 'revive') } } return true;
    case 'respawn3': banner('在「' + e.n + '」的复活点站起来了——再来', '#f0e6d0', 3); sfx('quest', .6); return true;
    case 'plague': { const me = e.ids.indexOf(P.id) >= 0; banner(me ? '你染了疫潮——离开人群，等驱散' : P.cls === 'priest' ? '疫潮——等人站到位再净化' : khLightCures(P) ? '疫潮——等人站到位再用圣疗解' : '疫潮——治疗会驱散，被驱散的人快走开', '#a8e08a', 3.2); sfx('poison', .9) } return true;
    case 'plagueBurst': { const u = G.byId[e.t]; sfx('poison', .7); burst(e.x, e.y, 10, 16, 'green', 120, 6, .6, 60); if (u === P) toast('驱散了——脚下冒疫云，快走开！', 'plague') } return true;
    case 'plagueSpread': banner('疫潮没驱散，传给旁边的人了', '#ff5a48', 2.4); return true;
    case 'hunger': banner('饕餮饿疯了——全团越来越疼，快打死它！', '#ff5a48', 3.6); sfx('roar', 1); FX.shake = 6; return true;
    case 'hungerHit': FX.flash = Math.max(FX.flash, .12); FX.flashC = '200,30,20'; return true;
  }
  return ydEvents(G, e);      /* 幽都狱第二步（46_raid2.js） */
}


