/* ================= 第三个小副本「黑水玄宫」的机制画面（内核在 23_mech4.js） =================
   挂进旧流程的只有 40_render.js 里单独的三行：drawMech 里调 drawMech4（地上的东西，画在人和怪下面）、drawMechTop 里调 drawMechTop4（头顶的记号、光、锁链，画在人和怪上面）、
   drainEvents 末尾把事件再过一遍 mech4Events（大字、声音、特效）。画风照旧：墨线 #17110d 勾边、平涂、两三层明暗，点一点金和朱红。 */
const M4C = { ink: '#17110d', fox: ['rgba(120,245,215,', 'rgba(60,200,170,', 'rgba(220,255,245,'], pink: '255,120,190', drug: '200,240,120' };
function m4Name(G, id) { const u = G.byId[id]; return !u ? '' : u === G.player ? '你' : u.name.split(' · ').pop() }
/* 一小簇狐火：青绿色、往上舔，底下一点白 */
function m4Flame(c, X, Y, s, t, ph, a) {
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const w = (5.5 - i * 1.5) * s, h = (15 - i * 3.6) * s * (1 + Math.sin(t * (8 + i * 3) + ph + i) * .16), sw = Math.sin(t * (5 + i * 2) + ph * 2 + i) * 2.2 * s; c.fillStyle = M4C.fox[i] + (a * [.55, .7, .85][i]).toFixed(3) + ')'; c.beginPath(); c.moveTo(X - w, Y); c.quadraticCurveTo(X - w * 1.1, Y - h * .5, X + sw, Y - h); c.quadraticCurveTo(X + w * 1.1, Y - h * .5, X + w, Y); c.quadraticCurveTo(X, Y + w * .5, X - w, Y); c.fill() }
  c.globalCompositeOperation = 'source-over';
}
/* 巫像：跪着的石头巫师，头上插三根翎，双手捧一只青铜药罐（朱砂封口）。on：正在往猰貐身上灌药 */
function m4Wu(c, X, Y, s, on, t, dir) {
  const L = M4C.ink; c.save(); c.translate(X, Y); c.scale(dir * s, s); c.lineJoin = 'round'; c.lineWidth = 1.5; c.strokeStyle = L;
  c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(0, 2, 24, 7, 0, 0, TAU); c.fill();
  c.fillStyle = '#4a463e'; c.beginPath(); c.moveTo(-20, 2); c.lineTo(-17, -9); c.lineTo(17, -9); c.lineTo(20, 2); c.closePath(); c.fill(); c.stroke();      // 石座
  c.fillStyle = '#5e594e'; c.fillRect(-17, -9, 34, 3);
  c.fillStyle = '#6e685c'; c.beginPath(); c.moveTo(-15, -9); c.quadraticCurveTo(-17, -26, -10, -40); c.lineTo(9, -40); c.quadraticCurveTo(15, -26, 15, -9); c.closePath(); c.fill(); c.stroke();      // 袍子（跪着）
  c.fillStyle = '#857e6e'; c.beginPath(); c.moveTo(-10, -40); c.quadraticCurveTo(-12, -24, -8, -10); c.lineTo(-3, -10); c.quadraticCurveTo(-6, -26, -4, -40); c.closePath(); c.fill();      // 亮面
  c.strokeStyle = 'rgba(23,17,13,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(2, -38); c.quadraticCurveTo(4, -24, 3, -10); c.moveTo(8, -36); c.quadraticCurveTo(11, -22, 10, -10); c.stroke(); c.strokeStyle = L; c.lineWidth = 1.5;
  c.fillStyle = '#b3392b'; c.fillRect(-10, -22, 21, 3);      // 朱红腰带
  c.fillStyle = '#8a8272'; c.beginPath(); c.ellipse(0, -47, 7, 7.5, 0, 0, TAU); c.fill(); c.stroke();      // 头（石面）
  c.fillStyle = L; c.fillRect(-1, -48, 5, 1.6); c.fillRect(5, -48, 1.6, 1.6);      // 眯着的眼
  for (const [a, h] of [[-.5, 14], [0, 17], [.5, 13]]) { c.save(); c.translate(0, -53); c.rotate(a); c.fillStyle = '#2a2420'; c.beginPath(); c.moveTo(-1.6, 0); c.quadraticCurveTo(-3.2, -h * .6, 0, -h); c.quadraticCurveTo(3.2, -h * .6, 1.6, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d9a514'; c.beginPath(); c.arc(0, -h + 1.6, 1.5, 0, TAU); c.fill(); c.restore() }      // 三根翎，翎尖点金
  c.fillStyle = '#6e685c'; c.beginPath(); c.moveTo(-8, -36); c.quadraticCurveTo(4, -34, 10, -30); c.lineTo(11, -25); c.quadraticCurveTo(2, -27, -7, -29); c.closePath(); c.fill(); c.stroke();      // 捧罐的胳膊
  const jg = on ? '#7fa86a' : '#3f6a5a'; c.fillStyle = jg; c.beginPath(); c.moveTo(9, -36); c.quadraticCurveTo(21, -36, 21, -28); c.quadraticCurveTo(21, -21, 15, -20); c.lineTo(13, -20); c.quadraticCurveTo(7, -21, 7, -28); c.quadraticCurveTo(7, -33, 9, -36); c.closePath(); c.fill(); c.stroke();      // 青铜药罐
  c.fillStyle = '#c8a86a'; c.fillRect(9, -30, 12, 1.8); c.fillStyle = '#b3392b'; c.beginPath(); c.ellipse(14, -37, 5, 2.2, 0, 0, TAU); c.fill(); c.stroke();      // 金箍、朱砂封口
  c.restore();
  if (on) LIGHTS.push({ x: X + 14 * s * dir, y: Y - 30 * s, r: (34 + Math.sin(t * 9) * 4) * s, c: 'green', a: .9 });
}
/* 插在地上的羽刺：一根带角的黑羽斜插进土里，根上裂一道缝；快碎了就变淡 */
function m4Spike(c, X, Y, s, a, ph) {
  c.save(); c.translate(X, Y); c.scale(s, s); c.globalAlpha = a; c.lineJoin = 'round'; c.strokeStyle = M4C.ink; c.lineWidth = 1.4;
  c.strokeStyle = 'rgba(23,17,13,.7)'; c.beginPath(); c.moveTo(-9, 2); c.lineTo(-3, 0); c.lineTo(2, 3); c.lineTo(9, 1); c.stroke(); c.strokeStyle = M4C.ink;      // 地上的裂缝
  c.rotate(.35 - (ph % 3) * .18);
  c.fillStyle = '#2a221c'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-7, -14, -3, -30); c.quadraticCurveTo(2, -36, 4, -30); c.quadraticCurveTo(6, -14, 0, 0); c.closePath(); c.fill(); c.stroke();      // 羽片
  c.fillStyle = '#6a5a44'; c.beginPath(); c.moveTo(0, -3); c.quadraticCurveTo(-4, -15, -2, -27); c.quadraticCurveTo(-1, -15, 1, -4); c.closePath(); c.fill();
  c.strokeStyle = '#cdbb92'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 1); c.lineTo(0, -31); c.stroke();      // 羽杆
  c.fillStyle = '#cdbb92'; c.strokeStyle = M4C.ink; c.beginPath(); c.moveTo(-2, -31); c.quadraticCurveTo(0, -40, 4, -42); c.quadraticCurveTo(2, -36, 2, -30); c.closePath(); c.fill(); c.stroke();      // 羽尖的角
  c.fillStyle = '#b3392b'; c.beginPath(); c.arc(0, -12, 1.4, 0, TAU); c.fill();
  c.restore();
}
function drawMech4(c, G, t) {
  const M = G.m4, S = G.stage, Z = VIEW.z, P = G.player; if (!S) return;
  if (S.tint4) { c.fillStyle = S.tint4 === 'ink' ? 'rgba(20,40,80,.13)' : S.tint4 === 'fox' ? 'rgba(50,190,160,.07)' : 'rgba(150,190,70,.08)'; c.fillRect(0, 0, LW, LH) }      // 黑水偏青黑、狐火偏青绿、药台偏黄绿
  if (!M) return;
  if (S.wu) S.wu.forEach((q, i) => { const [X, Y] = W2S(q[0], q[1]); m4Wu(c, X, Y, Z * 1.15, !!(M.beam && M.beam.i === i), t, q[0] > 0 ? -1 : 1) });      // 六尊巫像
  const m = M.mir; if (m) {      // 幻身：真身脚下扇开九点狐火，幻象脚下一团紫雾
    const e = G.byId[m.e];
    if (e && e.alive) { const [X, Y] = W2S(e.x, e.y), back = Math.cos(e.face) >= 0 ? PI : 0; c.strokeStyle = M4C.fox[0] + (.35 + .2 * Math.sin(t * 5)).toFixed(3) + ')'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(X, Y, (e.r + 22) * Z, (e.r + 22) * Z * KY, 0, 0, TAU); c.stroke(); for (let i = 0; i < 9; i++) { const a = back + (i - 4) * .5, r = (e.r + 22) * Z; m4Flame(c, X + Math.cos(a) * r, Y + Math.sin(a) * r * KY, Z * 1.35, t, i * 1.7, 1) } LIGHTS.push({ x: X, y: Y - 6 * Z, r: (e.r + 40) * Z, c: 'green', a: .45 + .1 * Math.sin(t * 6) }) }
    for (const id of m.fakes) { const f = G.byId[id]; if (!f || !f.alive) continue; const [X, Y] = W2S(f.x, f.y); c.fillStyle = 'rgba(150,110,220,.2)'; c.beginPath(); c.ellipse(X, Y, (f.r + 18) * Z, (f.r + 18) * Z * KY, 0, 0, TAU); c.fill(); if (!FX.low && Math.random() < .35) part({ x: f.x + (Math.random() - .5) * 50, y: f.y + (Math.random() - .5) * 16, z: 4, vz: 24 + Math.random() * 20, life: .9, r: 5, c: 'rgba(170,140,230,.35)' }) }
  }
  const d = M.dive; if (d && d.sunk) {      // 潜渊：它沉下去的地方一个漩涡；要冒出来的地方一圈圈水纹
    const [X, Y] = W2S(d.ox, d.oy); m4Swirl(c, X, Y, Z, t)
    const [X2, Y2] = W2S(d.x, d.y), r = d.a.r * Z; for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; c.strokeStyle = 'rgba(170,220,255,' + (.75 * (1 - k)).toFixed(3) + ')'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(X2, Y2, r * k, r * k * KY, 0, 0, TAU); c.stroke() }
    if (!FX.low && Math.random() < .35) part({ x: d.x + (Math.random() - .5) * d.a.r, y: d.y + (Math.random() - .5) * d.a.r * .6, z: 2, vz: 30 + Math.random() * 30, life: .5, r: 3, c: 'ice' });
  }
}
function drawMechTop4(c, G, t) {
  const M = G.m4; if (!M) return; const Z = VIEW.z, P = G.player, pu = .5 + .5 * Math.sin(t * 9);
  const mark = (u, s, col, big) => { const [X, Y] = W2S(u.x, u.y), y = Y - (uz(u) + 86) * Z - pu * 3; c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X, y + 13); c.lineTo(X - 9, y); c.lineTo(X + 9, y); c.closePath(); c.fill(); c.stroke(); txt(c, s, X, y - 5, '700 ' + (big ? 14 : 12) + 'px ' + FONT, col, 'center', 3) };
  const arc = (X, Y, r, k, col, w) => { c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = w + 2; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(X, Y, r, -PI / 2, -PI / 2 + TAU * clamp(k, 0, 1)); c.stroke() };
  // 角羽：正在往下掉的羽毛；插在地上的羽刺
  for (const f of M.fall) { const [X, Y] = W2S(f.x, f.y), h = f.t / f.a.delay * 260 * Z; m4Spike(c, X + h * .18, Y - h, Z * 1.5, .95, 1) }
  for (const z of G.zones) if (z.spike) { const [X, Y] = W2S(z.x, z.y); m4Spike(c, X, Y, Z * 1.5, z.life < 3 ? z.life / 3 : 1, z.ph || 0) }
  // 掠食：爪下挂着的人、打够了多少（金圈）
  const g = M.grab; if (g) { const e = G.byId[g.e], v = G.byId[g.v]; if (e && v && v.alive) {
    const [X, Y] = W2S(e.x, e.y), r = rs(v), dr = Math.cos(e.face) >= 0 ? 1 : -1, hx = X + dr * 10 * Z, hy = Y - 30 * Z - Math.sin(t * 9) * 2 * Z;      // 被叼的人吊在它爪子底下，跟着翅膀一颠一颠
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(hx, Y + 6 * Z, 14 * Z, 14 * Z * KY, 0, 0, TAU); c.fill();
    drawHuman(c, hx, hy, heroLook(v), { s: Z, a: r.a, dir: r.dir || 1, cp: 0, walk: 0, mv: 0, t, act: 'stag', at: .25, hit: 0 });
    c.lineJoin = 'round'; for (const sd of [-1, 1]) { const x0 = hx + sd * 7 * Z, y0 = hy - 70 * Z; c.fillStyle = '#1c1915'; c.strokeStyle = M4C.ink; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0 - 3 * Z, y0); c.quadraticCurveTo(x0 + sd * 14 * Z, y0 + 6 * Z, x0 + sd * 12 * Z, y0 + 22 * Z); c.lineTo(x0 + sd * 8 * Z, y0 + 18 * Z); c.quadraticCurveTo(x0 + sd * 8 * Z, y0 + 8 * Z, x0 + 3 * Z, y0 + 4 * Z); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d9a514'; c.beginPath(); c.arc(x0 + sd * 11 * Z, y0 + 21 * Z, 2 * Z, 0, TAU); c.fill() }      // 两只雕爪扣着他的肩
    const rx = X - dr * (e.r + 46) * Z, ry = Y - 44 * Z; arc(rx, ry, 17, (g.hp0 - e.hp) / g.need, '#ffd766', 4); txt(c, Math.ceil(g.t) + '', rx, ry + 5, '700 14px ' + FONTN, '#fff', 'center', 3); txt(c, '打它 · 让它松口', rx, ry - 24, '700 13px ' + FONT, '#ffd766', 'center', 3);      // 打够了多少（金圈）、还剩几秒
    txt(c, v === P ? '你被叼走了' : '被叼走', hx, hy - 84 * Z, '700 ' + (v === P ? 14 : 12) + 'px ' + FONT, '#ffb040', 'center', 3) } }
  // 媚眼：读条时一根粉线连到被盯的人；迷住以后他头上转一圈粉光，拉他的人脚下一圈金
  if (M.cc) { const e = G.byId[M.cc.e], v = G.byId[M.cc.c.tid]; if (e && v && v.alive) { const a = W2S(e.x, e.y), b = W2S(v.x, v.y); c.setLineDash([4, 6]); c.lineDashOffset = -t * 30; c.strokeStyle = 'rgba(' + M4C.pink + ',.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1] - 50 * Z); c.lineTo(b[0], b[1] - 40 * Z); c.stroke(); c.setLineDash([]); mark(v, v === P ? '媚眼盯着你' : '媚眼', '#ff8ac8', v === P) } }
  const ch = M.charm; if (ch) {
    const e = G.byId[ch.e], v = G.byId[ch.v]; if (e && v && v.alive) {
      const a = W2S(e.x, e.y), [X, Y] = W2S(v.x, v.y); c.strokeStyle = 'rgba(' + M4C.pink + ',' + (.5 + .4 * pu) + ')'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(a[0], a[1] - 50 * Z); c.quadraticCurveTo((a[0] + X) / 2, Math.min(a[1], Y) - 70 * Z, X, Y - 44 * Z); c.stroke();
      for (let i = 0; i < 3; i++) { const an = t * 4 + i * TAU / 3; LIGHTS.push({ x: X + Math.cos(an) * 13 * Z, y: Y - (64 + Math.sin(an) * 4) * Z, r: 9 * Z, c: 'violet', a: .9 }) }
      if (ch.hold > 0) arc(X, Y - 20 * Z, 24 * Z, ch.hold / ch.a.free, '#ffd766', 3);
      mark(v, v === P ? '你被迷住了 · 等队友拉' : '被迷住 · 贴着他拉醒', '#ff8ac8', v === P || !G.auto);
      const by = G.byId[ch.by]; if (by && by !== v && by.alive) { const [X2, Y2] = W2S(by.x, by.y); c.strokeStyle = 'rgba(255,214,102,.8)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X2, Y2, (by.r + 6) * Z, (by.r + 6) * Z * KY, 0, 0, TAU); c.stroke() }
    }
  }
  // 不死药：药光从巫像的罐口照出去，有人挡着就停在他身上（溅火星），没人挡就照进猰貐身上（它发绿光）
  const b = M.beam; if (b) {
    const e = G.byId[b.e]; if (e && e.alive && G.stage.wu) {
      const q = G.stage.wu[b.i], [SX, SY] = W2S(q[0], q[1]), sx = SX + (q[0] > 0 ? -14 : 14) * Z * 1.15, sy = SY - 37 * Z * 1.15, u = G.byId[b.blk], tg = u && u.alive ? u : e, [TX, TY] = W2S(tg.x, tg.y), ty = TY - (tg === e ? 46 : 34) * Z;
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (const [w, col] of [[22, 'rgba(160,230,110,.16)'], [9, 'rgba(200,245,140,.45)'], [3, 'rgba(255,255,220,.9)']]) { c.strokeStyle = col; c.lineWidth = w * Z * (1 + .12 * Math.sin(t * 14)); c.beginPath(); c.moveTo(sx, sy); c.lineTo(TX, ty); c.stroke() } c.restore();
      if (tg === u) { LIGHTS.push({ x: TX, y: ty, r: 30 * Z, c: 'gold', a: .9 }); if (!FX.low && Math.random() < .5) part({ x: u.x, y: u.y, z: 34, vx: (Math.random() - .5) * 120, vy: (Math.random() - .5) * 60, vz: 40 + Math.random() * 60, g: 200, life: .4, r: 3, c: 'gold' }); mark(u, u === P ? '你挡着药光 ' + Math.ceil(b.t) : '挡药光', '#c8f08a', u === P) }
      else LIGHTS.push({ x: TX, y: ty, r: (e.r + 30) * Z, c: 'green', a: .55 + .3 * pu });
      if (!u) { const gp = m4BeamSpot(b, e), [GX, GY] = W2S(gp.x, gp.y); c.strokeStyle = 'rgba(200,245,140,' + (.5 + .4 * pu) + ')'; c.lineWidth = 2.4; c.setLineDash([5, 5]); c.beginPath(); c.ellipse(GX, GY, 18 * Z, 18 * Z * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]); txt(c, '站这里挡药光', GX, GY + 22 * Z, '700 13px ' + FONT, '#c8f08a', 'center', 3) }      // 没人挡：药光上画一个圈，站进去就挡住
    }
  }
  // 桎梏：两人之间一条铁链（太近是红的，够远变绿），中间写还剩几秒
  const cn = M.chain; if (cn) {
    const a = G.byId[cn.a], bb = G.byId[cn.b]; if (a && bb && a.alive && bb.alive) {
      const [AX, AY] = W2S(a.x, a.y), [BX, BY] = W2S(bb.x, bb.y), ay = AY - 30 * Z, by = BY - 30 * Z, d = dist(a, bb), ok = d >= cn.far, n = Math.max(3, Math.round(len2(BX - AX, by - ay) / 9)), sag = Math.max(0, 1 - d / cn.far) * 26 * Z;
      for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(AX, BX, k), y = lerp(ay, by, k) + Math.sin(k * PI) * sag; c.strokeStyle = M4C.ink; c.lineWidth = 3.4; c.beginPath(); c.ellipse(x, y, 4.2, 2.6, (i % 2) * PI / 2 + Math.atan2(by - ay, BX - AX), 0, TAU); c.stroke(); c.strokeStyle = ok ? '#9fe08a' : i % 2 ? '#c87a50' : '#a8a090'; c.lineWidth = 1.6; c.stroke() }
      const mx = (AX + BX) / 2, my = (ay + by) / 2 + sag; txt(c, ok ? '够远了' : Math.ceil(cn.t) + '', mx, my - 8, '700 ' + (ok ? 12 : 15) + 'px ' + FONT, ok ? '#9fe08a' : '#ff8a60', 'center', 3);
      for (const u of [a, bb]) mark(u, u === P ? '锁住了 · 跑开 ' + Math.max(0, Math.round(cn.far - d)) : '锁链 · 拉开', ok ? '#9fe08a' : '#ffb040', u === P);
    }
  }
  // 潜渊：被盯的人头上
  const dv = M.dive; if (dv && !(khSeaRead.active(G,'xuangong')&&FX.banner?.seaDive===dv)) { const v = G.byId[dv.v]; if (v && v.alive && len2(v.x - dv.x, v.y - dv.y) < dv.a.r + 20) mark(v, v === P ? '它要从你脚下冒出来 · 跑！' : '脚下要冒出来', '#8fd0ff', v === P) }
}
/* 事件 → 屏幕中间的大字、声音、特效 */
function mech4Events(G, e) {
  const P = G.player, nm = id => m4Name(G, id), me = id => id === P.id;
  switch (e.k) {
    case 'm4snatch': { const v = G.byId[e.t], u = G.byId[e.u]; banner(me(e.t) ? '蛊雕把你叼走了——队友在打它让它松口' : '蛊雕叼走了' + nm(e.t) + '——狠狠打它，让它松口！', '#ffb040', 3.2); sfx('growl', 1); if (u) for (let i = 0; i < 16; i++) { const a = Math.random() * TAU; part({ x: u.x, y: u.y, z: 60, vx: Math.cos(a) * 160, vy: Math.sin(a) * 70, vz: 30 + Math.random() * 40, g: 120, life: .7, r: 4, c: 'rgba(60,48,36,.85)', drag: 2 }) } if (v) burst(v.x, v.y, 6, 10, 'rgba(130,120,104,.75)', 120, 4, .5, 60) } break;
    case 'm4free': banner('它松口了——晕住了，全力打！', '#ffd766', 2.8); sfx('levelup', .5); break;
    case 'm4drop': banner(me(e.t) ? '没打够，你被从高处摔下来了' : '没打够，' + nm(e.t) + '被摔下来了', '#ff5a48', 2.4); sfx('smash', 1); FX.shake = Math.max(FX.shake, 5); burst(e.x, e.y, 4, 18, 'rgba(130,120,104,.75)', 170, 5, .55, 90); break;
    case 'm4quill': banner(khSeaRead.active(G,'xuangong')?'角羽 · 躲红圈，避羽刺':'角羽要落下来了——躲开红圈，别踩插在地上的羽刺', '#ffb040', 2.6); sfx('warn', .8); break;
    case 'm4spike': if (me(e.t)) toast('踩到羽刺了，钉住 1 秒', 'spike'); sfx('hit', me(e.t) ? .7 : .2); burst(e.x, e.y, 10, 10, 'rgba(60,48,36,.85)', 110, 4, .5, 70); break;
    case 'm4mirror': {
      banner('九尾幻身——脚下有九点青火的才是真身，别碰幻象！', '#8fe8d0', 4.2); sfx('blink', 1); sfx('alarm', .6);
      burst(e.ox, e.oy, 30, 22, 'rgba(170,150,220,.55)', 160, 9, .8, 40); for (const q of e.spots) { burst(q[0], q[1], 30, 20, 'rgba(170,150,220,.55)', 140, 9, .9, 40); burst(q[0], q[1], 20, 8, 'violet', 90, 6, .6, 30) }
    } break;
    case 'm4pop': { banner(e.me ? '你打到幻象了——它炸了，真身还回了血' : '有人打到幻象了——它炸开、真身回了血', '#ff5a48', 2.6); sfx('boom', .8); burst(e.x, e.y, 30, 24, 'violet', 200, 8, .6, 90); ring(e.x, e.y, 20, e.r, .4, '190,140,255', 6); FX.shake = Math.max(FX.shake, 3) } break;
    case 'm4found': { const m = G.byId[e.u]; banner('找到真身了——幻象散了', '#ffd766', 2.2); sfx('holy', .7); for (const u of G.units) if (u.def && u.def.illu && u.deadT < .2) burst(u.x, u.y, 30, 14, 'rgba(170,150,220,.55)', 120, 8, .7, 30); if (m) burst(m.x, m.y, 30, 10, 'green', 90, 5, .6, 50) } break;
    case 'm4mirEnd': banner('没找到真身——幻象扑上来了', '#ff5a48', 2.4); sfx('growl', 1); break;
    case 'm4pounce': { const t = G.byId[e.t]; if (t) { burst(t.x, t.y, 30, 16, 'violet', 150, 6, .5, 60); ring(t.x, t.y, 10, 60, .3, '190,140,255', 5) } } break;
    case 'm4charmCast': banner((e.mine ? '「媚眼」——该你打断！' : '「媚眼」——队友会打断') + (me(e.t) ? '（盯的是你）' : ''), e.mine ? '#ffd766' : '#f0b8e0', 2.4); sfx('warn', .8); break;
    case 'm4charm': { const v = G.byId[e.t]; banner(me(e.t) ? '你被迷住了——队友会来拉你' : nm(e.t) + '被迷住了——贴着他站一会儿把他拉醒！', '#ff8ac8', 3); sfx('blink', .9); if (v) burst(v.x, v.y, 50, 14, 'violet', 90, 5, .6, 40) } break;
    case 'm4charmFree': { const v = G.byId[e.t]; if (!e.late) toast(me(e.t) ? '你醒过来了' : nm(e.t) + '被拉醒了', 'charm'); if (v) burst(v.x, v.y, 50, 10, 'gold', 80, 4, .5, 40); sfx('holy', .5) } break;
    case 'm4drain': { const v = G.byId[e.t], u = G.byId[e.u]; banner('没拉住——' + nm(e.t) + '被吸了一口，它回了血', '#ff5a48', 2.6); sfx('shock', .7); if (v && u) beam([v.x, v.y, 40], [u.x, u.y, 60], M4C.pink, .5) } break;
    case 'm4elixir': banner('巫像在给猰貐灌不死药——站到药光里挡住！', '#c8f08a', 3.4); sfx('holy', 1); break;
    case 'm4block': if (me(e.t)) toast('你挡着药光（每秒掉一点血）', 'blk'); break;
    case 'm4leak': { const u = G.byId[e.u]; if (u && e.v > 0) { ftext(u.x, u.y, utop(u), '+' + e.v, '#9fe08a', 15, { vx: 0 }); sfx('heal', .25) } } break;
    case 'm4elixirEnd': if (e.leak >= 4) banner('药灌进去不少——它回了血', '#ff8a70', 2.2); break;
    case 'm4shackle': { const [a, b] = e.ids, mine = me(a) || me(b); banner(mine ? '你被锁住了——跟' + nm(me(a) ? b : a) + '往两头跑开！' : nm(a) + '和' + nm(b) + '被锁在一起——拉开！', '#ffb040', 3); sfx('clang', 1) } break;
    case 'm4shackleOk': { const a = G.byId[e.ids[0]], b = G.byId[e.ids[1]]; sfx('clang', .6); if (a && b) burst((a.x + b.x) / 2, (a.y + b.y) / 2, 30, 12, 'rgba(160,150,130,.8)', 140, 4, .5, 60); if (e.ids.indexOf(P.id) >= 0) toast('锁链断了', 'chain4') } break;
    case 'm4shackleHit': banner('没拉开——锁链收紧，两个人都挨了一下', '#ff5a48', 2.6); sfx('smash', 1); FX.shake = Math.max(FX.shake, 4); break;
    case 'm4dive': { const u = G.byId[e.u]; banner(khSeaRead.active(G,'xuangong')?(me(e.t)?'潜渊 · 快离开脚下红圈':'潜渊 · 避开红圈'):me(e.t) ? '它钻进弱水了——要从你脚下冒出来，跑开！' : '它钻进弱水了——躲开那个圈，它从那儿冒出来', '#8fd0ff', 3); if(khSeaRead.active(G,'xuangong'))FX.banner.seaDive=G.m4.dive; sfx('rush', 1); if (u) { burst(u.x, u.y, 6, 22, 'ice', 200, 6, .6, 140); ring(u.x, u.y, 20, 140, .5, '150,210,255', 6) } } break;
    case 'm4sunk': ring(e.x, e.y, 10, 90, .6, '150,210,255', 4); break;
    case 'm4rise': { sfx('boom', 1); FX.shake = Math.max(FX.shake, 6); burst(e.x, e.y, 6, 34, 'ice', 260, 8, .8, 200); ring(e.x, e.y, 20, e.r, .4, '170,220,255', 8); if (G.tank === P) banner('它冒出来了——快去拉住它', '#8fd0ff', 1.8) } break;
  }
}

/* ================= 第四个小副本「流波海墟」的机制画面（内核在 23_mech5.js） =================
   挂进旧流程的只有 40_render.js 里单独的三行：drawMech 里调 drawMech5（地上的：雷环、缺口、海水、潮印的落脚圈，画在人和怪下面）、
   drawMechTop 里调 drawMechTop5（头顶的记号、雷骨、大泡、壳，画在人和怪上面）、drainEvents 末尾把事件再过一遍 mech5Events（大字、声音、特效）。
   画风照旧：墨线 #17110d 勾边、平涂、两三层明暗，点一点金和朱红；雷是青白的，海是深蓝的。 */
const M5C = { ink: '#17110d', bolt: '190,235,255', gold: '#ffd766', teal: '#6fe0d0', sea: '18,52,96' };
function m5Name(G, id) { const u = G.byId[id]; return !u ? '' : u === G.player ? '你' : u.name.split(' · ').pop() }
/* 一段抖动的雷（屏幕坐标）：从 (x0,y0) 到 (x1,y1)，中间抖 n 下 */
function m5Zap(c, x0, y0, x1, y1, n, amp, col, w) {
  c.beginPath(); c.moveTo(x0, y0); for (let i = 1; i < n; i++) { const k = i / n; c.lineTo(lerp(x0, x1, k) + (Math.random() - .5) * amp, lerp(y0, y1, k) + (Math.random() - .5) * amp) } c.lineTo(x1, y1);
  c.strokeStyle = 'rgba(' + col + ',.35)'; c.lineWidth = w * 3; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = w; c.stroke();
}
/* 一圈带缺口的雷环（世界坐标的圆心、半径；缺口方向 g、半宽 half）；锯齿抖一抖 */
function m5RingArc(c, x, y, R, g, half, a, w) {
  const Z = VIEW.z, [X, Y] = W2S(x, y), n = Math.max(24, Math.round(R / 9)), a0 = g + half, span = TAU - half * 2;
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round';
  for (const [lw, col] of [[w * 3.2, 'rgba(90,170,255,' + (.25 * a) + ')'], [w * 1.4, 'rgba(' + M5C.bolt + ',' + (.75 * a) + ')'], [w * .55, 'rgba(255,255,255,' + a + ')']]) {
    c.beginPath(); for (let i = 0; i <= n; i++) { const an = a0 + span * i / n, j = i && i < n ? (Math.random() - .5) * 9 : 0, rr = (R + j) * Z; const px = X + Math.cos(an) * rr, py = Y + Math.sin(an) * rr * KY; i ? c.lineTo(px, py) : c.moveTo(px, py) }
    c.strokeStyle = col; c.lineWidth = lw; c.stroke();
  }
  c.restore();
}
/* 一根雷兽骨（屏幕坐标，横着放）：两头大骨节，中间一截，裹着雷 */
function m5BoneArt(c, X, Y, s, t, rot) {
  c.save(); c.translate(X, Y); c.rotate(rot || 0); c.scale(s, s); c.lineJoin = 'round';
  const L = M5C.ink; c.strokeStyle = L; c.lineWidth = 1.6;
  c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(-13, -3); c.lineTo(13, -3); c.lineTo(13, 3); c.lineTo(-13, 3); c.closePath(); c.fill(); c.stroke();
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { c.beginPath(); c.arc(sx * 15, sy * 3.6, 4.4, 0, TAU); c.fill(); c.stroke() }
  c.fillStyle = '#fff6e0'; c.fillRect(-12, -2.4, 24, 1.6);
  c.strokeStyle = '#8fd8ff'; c.lineWidth = 1.2; c.beginPath(); for (let i = -12; i <= 12; i += 4) { c.moveTo(i, -2); c.lineTo(i + 2, 2) } c.stroke();      // 骨面上刻的雷纹
  c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const a = t * 7 + i * PI + Math.random(), r = 16 * s; m5Zap(c, X + Math.cos(a) * r * .6, Y + Math.sin(a) * r * .4, X + Math.cos(a + 1.3) * r * 1.4, Y + Math.sin(a + 1.3) * r * .9, 4, 6 * s, M5C.bolt, 1.1) } c.restore();
  LIGHTS.push({ x: X, y: Y, r: 30 * s, c: 'cyan', a: .8 });
}
/* 大泡：半透明的球，上面一块高光、边上一圈亮线；a 透明度，wob 晃 */
function m5Bubble(c, X, Y, r, t, ph, a) {
  const w = 1 + Math.sin(t * 4 + ph) * .04, h = 1 - Math.sin(t * 4 + ph) * .04;
  c.save(); c.globalAlpha = a; const g = c.createRadialGradient(X - r * .3, Y - r * .35, r * .1, X, Y, r); g.addColorStop(0, 'rgba(220,250,255,.35)'); g.addColorStop(.7, 'rgba(90,170,210,.18)'); g.addColorStop(1, 'rgba(150,220,255,.45)');
  c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, r * w, r * h, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(23,17,13,.7)'; c.lineWidth = 1.4; c.stroke(); c.strokeStyle = 'rgba(210,245,255,.85)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, Y, r * w - 2, r * h - 2, 0, PI * .95, PI * 1.6); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(X - r * .38, Y - r * .42, r * .18, r * .1, -.6, 0, TAU); c.fill(); c.beginPath(); c.arc(X + r * .32, Y + r * .3, r * .06, 0, TAU); c.fill();
  if (typeof KH_DETAIL === 'undefined' || KH_DETAIL) {
    c.save();c.translate(X,Y); c.scale(w,h);
    c.save();c.scale(r,r);
    c.beginPath();c.moveTo(-.86,.08);c.bezierCurveTo(-.44,.54,.34,.62,.9,-.04);c.quadraticCurveTo(.58,.98,-.44,.75);c.quadraticCurveTo(-.81,.48,-.86,.08);c.fillStyle='rgba(59,140,187,.39)';c.fill();
    c.beginPath();c.moveTo(-.64,.43);c.quadraticCurveTo(-.12,.86,.63,.38);c.lineWidth=.041;c.strokeStyle='rgba(144,237,255,.85)';c.stroke();
    for(let i=0;i<3;i++){const k=(t*.43+ph*.41+i*.27)%1; c.beginPath();c.arc(-.55+i*.32,.61-k*.99,.042+i*.011,0,TAU);c.fillStyle='rgba(220,255,255,'+(.68*Math.sin(k*PI))+')';c.fill()}
    c.restore();
    c.beginPath(); c.arc(0,0,r*.85,.12,1.96); c.strokeStyle='rgba(34,102,152,.49)'; c.lineWidth=r*.15; c.stroke();
    c.beginPath(); c.arc(0,0,r*.87,.35,1.49); c.strokeStyle='rgba(209,247,255,.95)'; c.lineWidth=r*.053; c.stroke();
    c.beginPath(); c.ellipse(-r*.61,-r*.19,r*.095,r*.045,-1.17,0,TAU); c.fillStyle='rgba(241,254,255,.87)';c.fill();
    c.restore()
  }
  c.restore();
}
function drawMech5(c, G, t) {
  const M = G.m5, Z = VIEW.z, P = G.player, pu = .5 + .5 * Math.sin(t * 9); if (!M) return;
  if (M.base) { c.fillStyle = 'rgba(10,20,40,.14)'; c.fillRect(0, 0, LW, LH) }      // 归墟：整个暗下去
  // 海水：圈外铺一层深蓝的水、边上一圈白浪；先亮着的时候只画要涨到的那一圈
  const W = m5Water(G), T = M.tide;
  if (W || (T && T.ph === 0)) {
    const [CX, CY] = W2S(M.cx, M.cy);
    if (W) { const R = W * Z; c.save(); c.beginPath(); c.rect(0, 0, LW, LH); c.ellipse(CX, CY, R, R * KY, 0, 0, TAU); c.clip('evenodd');
      c.fillStyle = 'rgba(30,90,150,' + (.42 + .05 * pu) + ')'; c.fillRect(0, 0, LW, LH);
      c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (let i = 0, nW = FX.low ? 24 : 60; i < nW; i++) { const sx = (i * 137.5 + t * 26 * (i % 2 ? 1 : -1)) % (LW + 80) - 40, sy = (i * 61.7) % LH, ph = t * 2.4 + i; c.strokeStyle = 'rgba(150,215,255,' + (.18 + .14 * Math.sin(ph)) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx - 14, sy); c.quadraticCurveTo(sx - 7, sy - 4, sx, sy); c.quadraticCurveTo(sx + 7, sy + 4, sx + 14, sy); c.stroke() }      /* 水面上一道道小浪 */
      c.globalCompositeOperation = 'source-over'; c.strokeStyle = 'rgba(120,190,230,.3)'; c.lineWidth = 1.6; for (let i = 1; i < 8; i++) { const rr = R + i * 46 * Z + Math.sin(t * 2 + i) * 6 * Z; c.beginPath(); c.ellipse(CX, CY, rr, rr * KY, 0, t * .3 + i, t * .3 + i + 2.2); c.stroke() }
      c.restore();
      c.strokeStyle = 'rgba(230,250,255,' + (.75 + .2 * pu) + ')'; c.lineWidth = 3; c.setLineDash([14, 8]); c.lineDashOffset = -t * 30; c.beginPath(); c.ellipse(CX, CY, R, R * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      if (!FX.low && Math.random() < .5) { const an = Math.random() * TAU; part({ x: M.cx + Math.cos(an) * W, y: M.cy + Math.sin(an) * W, z: 2, vz: 40 + Math.random() * 40, life: .5, r: 3, c: 'ice' }) } }
    if (T && T.ph <= 1) { const R1 = T.R1 * Z; c.strokeStyle = 'rgba(150,240,170,' + (.6 + .35 * pu) + ')'; c.lineWidth = 2.6; c.setLineDash([10, 7]); c.beginPath(); c.ellipse(CX, CY, R1, R1 * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(120,230,150,.07)'; c.fill();
      txt(c, T.ph === 0 ? '要涨潮了 · 站进这一圈 ' + Math.ceil(T.t) : '涨潮 · 站进圈里', CX, CY + R1 * KY + 18, '700 14px ' + FONT, '#b8f5c8', 'center', 3) }
  }
  // 潮印：两种颜色的落脚圈（同色的站一个圈）
  const Mk = M.mark; if (Mk) { const A = m5MarkSpots(G, Mk); A.forEach((p, i) => { const [X, Y] = W2S(p.x, p.y), r = Mk.a.r * .55 * Z, col = i ? '111,224,208' : '255,214,102'; c.fillStyle = 'rgba(' + col + ',.08)'; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(' + col + ',' + (.55 + .3 * pu) + ')'; c.lineWidth = 2; c.setLineDash([6, 6]); c.stroke(); c.setLineDash([]) }) }
  // 雷环：没顿地前先画三道缺口（绿，标 1 2 3）；顿下去的雷环往外扩
  const R = M.ring; if (R) {
    const [X, Y] = W2S(R.x, R.y);
    const dP = len2(P.x - R.x, P.y - R.y), ni = R.waves.findIndex(q => q.R <= dP + P.r + 14);      /* 下一圈还没扫过自己的那一道缺口最亮 */
    R.waves.forEach((w, i) => {
      if (w.R > R.a.max) return; const next = ni === i;
      if (w.R < 0 || next) { const r0 = 60 * Z, r1 = (w.R < 0 ? 300 : Math.max(300, w.R + 80)) * Z, al = w.R < 0 && !next ? .35 : .75 + .2 * pu; c.fillStyle = 'rgba(120,235,150,' + (al * .22) + ')'; c.beginPath(); c.ellipse(X, Y, r1, r1 * KY, 0, w.g - R.a.half, w.g + R.a.half); c.lineTo(X + Math.cos(w.g + R.a.half) * r0, Y + Math.sin(w.g + R.a.half) * r0 * KY); c.ellipse(X, Y, r0, r0 * KY, 0, w.g + R.a.half, w.g - R.a.half, true); c.closePath(); c.fill(); c.strokeStyle = 'rgba(150,245,170,' + al + ')'; c.lineWidth = next ? 2.4 : 1.4; c.stroke();
        const lx = X + Math.cos(w.g) * 150 * Z, ly = Y + Math.sin(w.g) * 150 * Z * KY; txt(c, (i + 1) + '', lx, ly + 6, '700 ' + (next ? 20 : 15) + 'px ' + FONTN, next ? '#c8ffd0' : '#8ac89a', 'center', 3) }
      if (w.R >= 0) m5RingArc(c, R.x, R.y, w.R, w.g, R.a.half, 1 - Math.max(0, w.R - 600) / 300, 4);
    });
    if (R.t < R.a.wind) { const k = R.t / R.a.wind; c.strokeStyle = 'rgba(' + M5C.bolt + ',' + (.3 + .4 * k) + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, (40 + k * 20) * Z, (40 + k * 20) * Z * KY, 0, 0, TAU); c.stroke(); LIGHTS.push({ x: X, y: Y - 50 * Z, r: (60 + 60 * k) * Z, c: 'cyan', a: .4 + .4 * k }) }
  }
  // 雷骨：拿着的人脚下一圈（快炸了变红），离他最近能接的人脚下一个金圈
  const Bn = M.bone; if (Bn && !(Bn.fly > 0)) { const h = G.byId[Bn.h]; if (h && h.alive) {
    const [X, Y] = W2S(h.x, h.y), k = Bn.hold / Bn.a.fuse, hot = k > .6, r = (h.r + 18) * Z; c.strokeStyle = hot ? 'rgba(255,90,60,' + (.7 + .3 * pu) + ')' : 'rgba(' + M5C.bolt + ',.8)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, -PI / 2, -PI / 2 + TAU * clamp(k, 0, 1)); c.stroke();
    if (Bn.hold >= Bn.a.arm) { const n = m5BoneTo(G, Bn, h); if (n) { const [X2, Y2] = W2S(n.x, n.y); c.setLineDash([5, 6]); c.lineDashOffset = -t * 30; c.strokeStyle = 'rgba(255,214,102,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, Y); c.lineTo(X2, Y2); c.stroke(); c.setLineDash([]); c.beginPath(); c.ellipse(X2, Y2, (n.r + 10) * Z, (n.r + 10) * Z * KY, 0, 0, TAU); c.stroke() } }
  } }
}
function drawMechTop5(c, G, t) {
  const M = G.m5; if (!M) return; const Z = VIEW.z, P = G.player, pu = .5 + .5 * Math.sin(t * 9);
  const mark = (u, s, col, big) => { const [X, Y] = W2S(u.x, u.y), y = Y - (uz(u) + 86) * Z - pu * 3; c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X, y + 13); c.lineTo(X - 9, y); c.lineTo(X + 9, y); c.closePath(); c.fill(); c.stroke(); txt(c, s, X, y - 5, '700 ' + (big ? 14 : 12) + 'px ' + FONT, col, 'center', 3) };
  // 雷骨：飞过去的、拿在头顶的；发麻的人头上一道小雷
  const Bn = M.bone; if (Bn) {
    const h = G.byId[Bn.h], e = G.byId[Bn.e];
    if (h && h.alive && e) { const [HX, HY] = W2S(h.x, h.y), k = Bn.fly > 0 ? 1 - Bn.fly / .6 : 1, [EX, EY] = W2S(e.x, e.y), x = lerp(EX, HX, k), y = lerp(EY - 70 * Z, HY - 92 * Z, k) - Math.sin(k * PI) * 80 * Z;
      m5BoneArt(c, x, y + Math.sin(t * 6) * 2, 1.1 * Z + .25, t, Bn.fly > 0 ? t * 14 : Math.sin(t * 3) * .25);
      if (!(Bn.fly > 0)) { const left = Math.max(0, Bn.a.fuse - Bn.hold); txt(c, h === P ? (Bn.hold >= Bn.a.arm ? '雷骨在你身上 · 碰一下队友传出去 ' : '雷骨在你身上 ') + Math.ceil(left) : '雷骨 ' + Math.ceil(left), HX, HY - 112 * Z, '700 ' + (h === P ? 14 : 12) + 'px ' + FONT, left < 2.5 ? '#ff7050' : '#bfeeff', 'center', 3) } }
    for (const id in Bn.numb) if (Bn.numb[id] > G.t) { const u = G.byId[id]; if (u && u.alive && u.id !== Bn.h) { const [X, Y] = W2S(u.x, u.y); txt(c, '麻', X, Y - (uz(u) + 70) * Z, '700 12px ' + FONT, '#8fd8ff', 'center', 3); if (Math.random() < .3) { c.save(); c.globalCompositeOperation = 'lighter'; m5Zap(c, X - 8, Y - 40 * Z, X + 8, Y - 20 * Z, 3, 5, M5C.bolt, 1); c.restore() } } }
  }
  // 雷环：自己在不在下一圈的缺口里
  const R = M.ring; if (R && P.alive) { const g = m5RingSpot(G, R, P); if (g) { const w = R.waves.find(q => q.R < len2(P.x - R.x, P.y - R.y) + P.r + 14), ok = w && Math.abs(angDiff(w.g, Math.atan2(P.y - R.y, P.x - R.x))) <= R.a.half; mark(P, ok ? '在缺口里' : '站进缺口！', ok ? '#9fe08a' : '#ff5a48', !ok) } }
  // 缩壳：壳罩着它；写「停手」
  const S = M.shell; if (S) { const e = G.byId[S.e]; if (e && e.alive) {
    const [X, Y] = W2S(e.x, e.y), rx = (e.r + 34) * Z, ry = (e.r + 46) * Z, cy = Y - 30 * Z;
    c.save(); c.globalAlpha = .55; const g = c.createRadialGradient(X - rx * .3, cy - ry * .4, 4, X, cy, rx); g.addColorStop(0, 'rgba(210,150,120,.5)'); g.addColorStop(1, 'rgba(120,50,40,.55)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, cy, rx, ry, 0, PI, TAU); c.lineTo(X + rx, Y); c.ellipse(X, Y, rx, rx * KY, 0, 0, PI); c.closePath(); c.fill(); c.restore();
    c.strokeStyle = M5C.ink; c.lineWidth = 2; c.beginPath(); c.ellipse(X, cy, rx, ry, 0, PI, TAU); c.stroke();
    c.fillStyle = '#d8c8a8'; c.strokeStyle = M5C.ink; c.lineWidth = 1.2; for (let i = 1; i < 8; i++) { const an = PI + i * PI / 8, bx = X + Math.cos(an) * rx, by = cy + Math.sin(an) * ry; c.beginPath(); c.moveTo(bx - 4, by + 2); c.lineTo(bx + Math.cos(an) * 12, by + Math.sin(an) * 12); c.lineTo(bx + 4, by + 2); c.closePath(); c.fill(); c.stroke() }      // 壳上一圈尖刺
    txt(c, '缩壳 · 停手 ' + Math.ceil(S.t), X, Y + (e.r * KY + 26) * Z, '700 15px ' + FONT, '#ffb090', 'center', 3.5);
    if (P.alive && !G.auto && G.byId[P.target] === e) mark(P, '别打它！会弹回来', '#ff5a48', 1);
  } }
  // 大泡：在飘的（连着要追的人）、困着人的（写还剩几秒）
  for (const f of M.foam) { const b = G.byId[f.id], v = G.byId[f.v]; if (!b || !b.alive) continue; const [X, Y] = W2S(lerp(b.px, b.x, .5), lerp(b.py, b.y, .5)), fr = b.hp / b.hpMax;
    if (f.trap) { const r = 34 * Z; m5Bubble(c, X, Y - 32 * Z, r * 1.05, t, b.id, .95); txt(c, (v === P ? '你被困住了 ' : '困住了 · 打破泡 ') + Math.ceil(f.t), X, Y - 80 * Z, '700 ' + (v === P ? 14 : 12) + 'px ' + FONT, f.t < 2.5 ? '#ff7050' : '#bfeeff', 'center', 3) }
    else { const r = b.r * Z, y = Y - (20 + Math.sin(t * 3 + b.id) * 4) * Z; m5Bubble(c, X, y, r, t, b.id, .9); if (v && v.alive) { const [VX, VY] = W2S(v.x, v.y); c.setLineDash([3, 6]); c.strokeStyle = v === P ? 'rgba(255,140,90,.9)' : 'rgba(170,220,255,.5)'; c.lineWidth = v === P ? 2.2 : 1.4; c.beginPath(); c.moveTo(X, Y); c.lineTo(VX, VY); c.stroke(); c.setLineDash([]); if (v === P) mark(P, '大泡追你 · 躲开或打破', '#ffb040', 1) } }
    const by = Y - (f.trap ? 72 : 52) * Z; c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(X - 18, by, 36, 5); c.fillStyle = '#8fd8ff'; c.fillRect(X - 17, by + 1, 34 * fr, 3);
  }
  // 潮印：头上一个金印或青印，脚下一圈同色；自己的写明白
  const Mk = M.mark;
  if (Mk && khSeaRead.active(G,'liubo')) {
    khSeaRead.tideFeet(c,G,Mk);
  } else if (Mk) for (const p of G.party) { const ci = Mk.col[p.id]; if (ci === undefined || !p.alive) continue; const [X, Y] = W2S(p.x, p.y), col = ci ? M5C.teal : M5C.gold, rr = (p.r + 9) * Z;
    c.strokeStyle = col; c.lineWidth = 2.6; c.beginPath(); c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.stroke();
    const y = Y - (uz(p) + 64) * Z; c.fillStyle = col; c.strokeStyle = M5C.ink; c.lineWidth = 1.6; c.beginPath(); c.arc(X, y, 8, 0, TAU); c.fill(); c.stroke(); txt(c, ci ? '青' : '金', X, y + 4, '700 11px ' + FONT, M5C.ink, 'center');
    if (p === P) txt(c, (ci ? '青印 ' : '金印 ') + Math.ceil(Mk.t), X, y - 14, '700 14px ' + FONT, col, 'center', 3);
  }
  // 涨潮：自己在水里
  const W = m5Water(G); if (W && P.alive && len2(P.x - M.cx, P.y - M.cy) > W) mark(P, '你在水里 · 进圈！', '#8fd0ff', 1);
}
/* 事件 → 屏幕中间的大字、声音、特效 */
function mech5Events(G, e) {
  const P = G.player, nm = id => m5Name(G, id), me = id => id === P.id;
  switch (e.k) {
    case 'm5ring': banner('雷环——三圈雷往外扩，每圈站进绿色的缺口（1 → 2 → 3）', '#bfeeff', 3.4); sfx('warn', 1); sfx('growl', .7); break;
    case 'm5stomp': { const u = G.byId[e.u]; if (u && e.gap && typeof anStart === 'function') anStart(G, u, '砸地', { W: e.gap });      /* 己的动作：接着蓄下一下顿地 */ sfx('quake', 1); sfx('shock', .5); FX.shake = Math.max(FX.shake, 6); FX.flash = Math.max(FX.flash, .25); FX.flashC = '170,220,255'; ring(e.x, e.y, 20, 140, .35, M5C.bolt, 8); burst(e.x, e.y, 4, 18, 'rgba(130,120,104,.75)', 180, 5, .5, 90); burst(e.x, e.y, 30, 14, 'cyan', 160, 5, .4, 60) } break;
    case 'm5ringHit': { const u = G.byId[e.t]; if (u) { burst(u.x, u.y, 30, 14, 'cyan', 140, 5, .4, 40); if (me(e.t)) { toast('挨了一圈雷——站进缺口', 'ring5'); FX.flash = Math.max(FX.flash, .3); FX.flashC = '150,210,255' } } } break;
    case 'm5ringEnd': if (!e.hits) toast('三圈都躲开了', 'ring5e'); break;
    case 'm5bone': banner(me(e.t) ? '雷骨砸到你身上了——拿一会儿，碰一下没发麻的队友传出去' : '雷骨砸到' + nm(e.t) + '身上——传着拿，别让一个人拿满 6 秒', me(e.t) ? '#ffb040' : '#bfeeff', 3.4); sfx('shock', .8); break;
    case 'm5boneOn': { const u = G.byId[e.t]; if (u) { burst(u.x, u.y, 60, 16, 'cyan', 150, 5, .45, 50); sfx('clang', .8) } } break;
    case 'm5bonePass': { const u = G.byId[e.t], f = G.byId[e.from]; sfx('blink', .6); if (u && f) beam([f.x, f.y, 70], [u.x, u.y, 70], M5C.bolt, .3); if (me(e.t)) toast('雷骨传到你身上了', 'bone5'); else if (me(e.from)) toast('传出去了——你发麻 5 秒，接不了', 'bone5') } break;
    case 'm5boneBoom': banner(me(e.t) ? '雷骨在你手里炸了——全队都挨了' : '雷骨在' + nm(e.t) + '手里炸了——全队都挨了', '#ff5a48', 2.6); sfx('boom', 1); FX.shake = Math.max(FX.shake, 7); FX.flash = .5; FX.flashC = '170,220,255'; ring(e.x, e.y, 20, 420, .6, M5C.bolt, 10); burst(e.x, e.y, 40, 30, 'cyan', 260, 7, .6, 90); break;
    case 'm5boneEnd': if (e.passes >= 2) toast('雷骨飞回去了', 'bone5e'); break;
    case 'm5shell': banner('大蟹缩进壳里了——停手！打壳会被弹回来', '#ffb090', 3.4); sfx('clang', 1); sfx('warn', .7); break;
    case 'm5thorn': { const u = G.byId[e.t], b = G.byId[e.u]; if (u && b) { beam([b.x, b.y, 50], [u.x, u.y, 40], '255,160,120', .2); if (me(e.t)) toast('打壳被弹回来了——停手', 'thorn5') } } break;
    case 'm5unshell': { const u = G.byId[e.u]; banner('出壳了——软壳 ' + e.t + ' 秒，全力打！', '#ffd766', 2.8); sfx('levelup', .5); if (u) { ring(u.x, u.y, 20, 160, .45, '150,210,255', 8); burst(u.x, u.y, 10, 26, 'ice', 220, 6, .6, 100) } } break;
    case 'm5foam': banner(e.ids.indexOf(P.id) >= 0 ? '大泡追你——躲开它，队友会在半路打破' : '吐沫了——大泡在追人，半路打破它！', '#8fd8ff', 3); sfx('ice', .8); break;
    case 'm5trap': banner(me(e.t) ? '你被大泡困住了——等队友打破泡' : nm(e.t) + '被大泡困住了——打破泡救人！', '#8fd8ff', 2.8); sfx('ice', 1); break;
    case 'm5pop': burst(e.x, e.y, 30, 16, 'ice', 160, 5, .45, 60); ring(e.x, e.y, 10, 50, .3, '200,240,255', 4); sfx('ice', e.save ? .9 : .4); if (e.save) toast(me(e.t) ? '你被救出来了' : nm(e.t) + '被救出来了', 'pop5'); break;
    case 'm5crush': banner(me(e.t) ? '没打破——泡把你压在海底挨了一下' : '没打破——' + nm(e.t) + '被泡压了一下', '#ff5a48', 2.4); sfx('smash', .9); burst(e.x, e.y, 20, 22, 'ice', 200, 6, .5, 80); break;
    case 'm5tide': banner('涨潮了——海水从四边往里涨，站进正中的绿圈', '#8fd0ff', 3.4); sfx('roar', 1); sfx('alarm', .6); break;
    case 'm5tideRise': sfx('rush', .8); FX.shake = Math.max(FX.shake, 3); break;
    case 'm5tideHit': if (me(e.t)) toast('你泡在海水里——进圈！', 'tide5'); break;
    case 'm5tideEnd': toast('潮退了', 'tide5e'); break;
    case 'm5mark': banner(khSeaRead.active(G,'liubo')?(e.me<0?'潮印 · 同色靠拢，异色分开':(e.me?'青印':'金印')+' · 同色靠拢，异色分开'):e.me < 0 ? '潮印——金的跟金的、青的跟青的站一起' : '你是' + (e.me ? '青印' : '金印') + '——跟同色的站一起，别挨着异色的，也别落单', e.me < 0 ? '#ffe9a8' : e.me ? M5C.teal : M5C.gold, 3.6); sfx('warn', .9); break;
    case 'm5markHit': { const u = G.byId[e.t]; if (u) burst(u.x, u.y, 30, 12, 'violet', 120, 5, .4, 40); if (me(e.t)) toast(e.lone && !e.opp ? '你落单了——找同色的队友' : '你挨着异色的人——分开站', 'mark5') } break;
    case 'm5markBoom': { sfx('shock', .7); ring(e.x, e.y, 30, 300, .5, '200,190,255', 5); if (!e.bad) toast('潮印都站对了', 'mark5e') } break;
    case 'm5deep': banner('归墟——海水再也不退了，只剩正中一圈', '#8fd0ff', 3.6); sfx('roar', 1); FX.shake = 8; break;
  }
}

/* ================= 第五个小副本「北极天柜」的机制画面（首领的机制（六），内核在 23_mech6.js） =================
   地上的东西在 drawMech6（伏听的声浪、循迹的气味路线、翻鳞露缝的那一面、镇龙符、火迹、火茧底下的火；循迹滑过来时的红线是普通的直线范围，照旧由 render 画），
   头顶和身上的在 drawMechTop6（鳞甲和鳞缝、火茧、给自己的提示、首领血条下面一行状态），大字和声音在 mech6Events。
   挂进 40_render.js 的是三行：drawMech、drawMechTop 末尾各一行，drainEvents 开头一行。画画可以用 Math.*（不进内核）。 */
const M6C = { gold: '255,214,102', ink: '#17110d', scent: '190,232,150' };
function m6Mark(c, u, s, col, big) {      // 头顶的三角 + 一行字（跟凶水泽、团本的一样）
  const Z = VIEW.z, pu = .5 + .5 * Math.sin(NOW * 9), [X, Y] = W2S(u.x, u.y), y = Y - (uz(u) + 86) * Z - pu * 3;
  c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X, y + 13); c.lineTo(X - 9, y); c.lineTo(X + 9, y); c.closePath(); c.fill(); c.stroke();
  txt(c, s, X, y - 5, '700 ' + (big ? 14 : 12) + 'px ' + FONT, col, 'center', 3);
}
function m6Wedge(c, x, y, r0, r1, a, half) {      // 地上一块扇环（世界坐标，竖向压 KY）
  const [X, Y] = W2S(x, y), Z = VIEW.z; c.beginPath(); c.ellipse(X, Y, r1 * Z, r1 * Z * KY, 0, a - half, a + half); c.ellipse(X, Y, r0 * Z, r0 * Z * KY, 0, a + half, a - half, true); c.closePath();
}
const m6SideN = d => d === 0 ? '背后' : '侧面';
function drawMech6(c, G, t) {
  const M = G.m6; if (!M) return; const Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player;
  /* —— 火迹：一片片烧着的地（暗红底、橙边、边上一圈小火舌），快灭了变淡 —— */
  for (const f of M.fire) { const k = Math.min(1, f.t / 3), [X, Y] = W2S(f.x, f.y), rx = f.r * Z, ry = rx * KY;
    const g = c.createRadialGradient(X, Y, 2, X, Y, rx); g.addColorStop(0, 'rgba(90,20,8,' + .55 * k + ')'); g.addColorStop(.7, 'rgba(200,60,20,' + .42 * k + ')'); g.addColorStop(1, 'rgba(255,140,50,' + .5 * k + ')');
    c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,170,80,' + (.6 + .3 * pu) * k + ')'; c.lineWidth = 2; c.setLineDash([7, 5]); c.lineDashOffset = -t * 12; c.stroke(); c.setLineDash([]);
    if (k > .3) for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + f.x * .01, fx = X + Math.cos(a) * rx * .8, fy = Y + Math.sin(a) * ry * .8; drawFlame(c, fx, fy, Z * .55 * k, t, i + f.y * .01) }
    LIGHTS.push({ x: X, y: Y - 10 * Z, r: rx * 1.3, c: 'fire', a: .28 * k }); if (!FX.low && Math.random() < .25 * k) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * f.r; part({ x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, z: 2, vz: 50 + Math.random() * 40, life: .7, r: 3, c: 'fire' }) } }
  /* —— 伏听：一圈圈声浪从它身上往外荡（预警淡金，听的时候淡紫；不用红——红圈的意思是「走出去」，这里是「别动」） —— */
  const S = M.still; if (S) { const e = G.byId[S.s]; if (e && e.alive) { const warm = S.warn > 0, col = warm ? '255,224,150' : '225,215,255';
    for (let i = 0; i < 3; i++) { const ph = ((t * (warm ? .55 : .9) + i / 3) % 1), r = e.r + 20 + ph * (e.kind === 'boss' ? 560 : 300); ringAt(c, e.x, e.y, r, null, 'rgba(' + col + ',' + (1 - ph) * (warm ? .45 : .75) + ')', warm ? 2 : 2.6, [14, 9], t * 15) }
    if (!warm && P.alive && P.moving && !S.hit[P.id]) { c.fillStyle = 'rgba(255,40,20,' + (.12 + .1 * pu) + ')'; c.fillRect(0, 0, LW, LH) } } }
  /* —— 循迹：被盯的人身后一条气味（淡绿的虚线，带一个个蛇鳞印）；巴蛇滑的时候已经滑过的那一段留一道压痕 —— */
  const T = M.trail; if (T) {
    const u = G.byId[T.id], pts = T.go ? T.go.path : T.pts.concat(u && u.alive ? [[u.x, u.y]] : []);
    if (pts.length > 1) { c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = 'rgba(' + M6C.scent + ',' + (T.go ? .25 : .75) + ')'; c.lineWidth = (T.go ? 10 : 4) * Z; c.setLineDash(T.go ? [] : [8, 7]); c.lineDashOffset = -t * 30; c.beginPath(); pts.forEach((p, i) => { const [X, Y] = W2S(p[0], p[1]); i ? c.lineTo(X, Y) : c.moveTo(X, Y) }); c.stroke(); c.setLineDash([]);
      if (!T.go) for (let i = 0; i < T.pts.length; i++) { const [X, Y] = W2S(T.pts[i][0], T.pts[i][1]); c.fillStyle = 'rgba(' + M6C.scent + ',.55)'; c.beginPath(); c.ellipse(X, Y, 5 * Z, 3 * Z, 0, 0, TAU); c.fill() }
      if (!T.go) { const [X, Y] = W2S(T.pts[0][0], T.pts[0][1]); txt(c, '气味从这儿起', X, Y + 16, '600 11px ' + FONT, '#d8f0c0', 'center', 3) } }
  }
  /* —— 翻鳞：首领脚下露缝的那一面铺一块绿（站这儿打），快翻了的那一面描黄虚线 —— */
  for (const e of M.us) { const F = e.m6fl; if (!F || !e.alive || !e.combat) continue; const big = e.kind === 'boss', R1 = big ? 340 : 200, r0 = e.r + 8;
    m6Wedge(c, e.x, e.y, r0, R1, e.face + F.dir, F.a.arc); c.fillStyle = 'rgba(110,230,140,' + (.1 + .05 * pu) + ')'; c.fill(); c.strokeStyle = 'rgba(160,245,170,.85)'; c.lineWidth = 2; c.stroke();
    if (F.nd !== null) { m6Wedge(c, e.x, e.y, r0, R1, e.face + F.nd, F.a.arc); c.strokeStyle = 'rgba(255,214,102,' + (.6 + .4 * pu) + ')'; c.lineWidth = 2.4; c.setLineDash([8, 6]); c.lineDashOffset = -t * 20; c.stroke(); c.setLineDash([]); const a = e.face + F.nd, [X, Y] = W2S(e.x + Math.cos(a) * (R1 * .62), e.y + Math.sin(a) * (R1 * .62)); txt(c, '要翻到这面 ' + Math.ceil(F.t), X, Y + 4, '700 12px ' + FONT, '#ffe9a8', 'center', 3) }
    else if (big) { const a = e.face + F.dir, [X, Y] = W2S(e.x + Math.cos(a) * (R1 * .62), e.y + Math.sin(a) * (R1 * .62)); txt(c, '鳞缝 · 站这面打', X, Y + 4, '700 12px ' + FONT, '#c8ffd0', 'center', 3) } }
  /* —— 镇龙符：地上一道金符（外圈、里面一个方框、正中一个「镇」字），首领到符之间一串金箭头 —— */
  const Se = M.seal; if (Se) { const e = G.byId[Se.s], [X, Y] = W2S(Se.x, Se.y), rx = Se.r * Z, ry = rx * KY, k = Se.t / Se.dur;
    c.fillStyle = 'rgba(255,214,102,' + (.1 + .06 * pu) + ')'; c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(' + M6C.gold + ',.95)'; c.lineWidth = 3; c.stroke();
    c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, Y, rx * .82, ry * .82, 0, 0, TAU); c.stroke(); c.save(); c.translate(X, Y); c.scale(1, KY); c.rotate(t * .4); c.strokeStyle = 'rgba(' + M6C.gold + ',.8)'; c.strokeRect(-rx * .52, -rx * .52, rx * 1.04, rx * 1.04); c.rotate(PI / 4); c.strokeRect(-rx * .52, -rx * .52, rx * 1.04, rx * 1.04); c.restore();
    c.strokeStyle = 'rgba(255,90,60,.9)'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, rx * 1.1, ry * 1.1, 0, -PI / 2, -PI / 2 + TAU * k); c.stroke();      // 还剩多久（红）
    txt(c, '镇', X, Y + 7, '900 22px ' + FONTS, '#ffe9a8', 'center', 3); txt(c, Math.ceil(Se.t) + '', X, Y + ry + 16, '700 13px ' + FONTN, '#ffd766', 'center', 3); LIGHTS.push({ x: X, y: Y, r: rx * 1.6, c: 'gold', a: .35 + .15 * pu });
    if (e && e.alive) { const dx = Se.x - e.x, dy = Se.y - e.y, l = len2(dx, dy); for (let i = 1; i < 5; i++) { const f = (i / 5 + t * .6) % 1, wx = e.x + dx * f, wy = e.y + dy * f; if (l * f < e.r + 10 || l * (1 - f) < Se.r) continue; const [ax, ay] = W2S(wx, wy); c.save(); c.translate(ax, ay); c.rotate(Math.atan2(dy * KY, dx)); c.fillStyle = 'rgba(' + M6C.gold + ',.85)'; c.beginPath(); c.moveTo(9, 0); c.lineTo(-5, 7); c.lineTo(-1, 0); c.lineTo(-5, -7); c.closePath(); c.fill(); c.restore() } } }
  /* —— 涅槃：火茧底下一圈火，往上冒火星 —— */
  for (const e of M.us) if (e.alive && e.m6egg) { const [X, Y] = W2S(e.x, e.y); ringAt(c, e.x, e.y, e.r + 60, 'rgba(255,110,30,' + (.12 + .08 * pu) + ')', 'rgba(255,190,90,.9)', 2.4); LIGHTS.push({ x: X, y: Y - 30 * Z, r: (e.r + 120) * Z, c: 'fire', a: .35 + .15 * pu }); if (!FX.low && Math.random() < .6) { const a = Math.random() * TAU, d = Math.random() * (e.r + 50); part({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, z: 4, vz: 70 + Math.random() * 60, life: .8, r: 4, c: 'fire' }) } }
}
function drawMechTop6(c, G, t) {
  const M = G.m6; if (!M) return; const Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player; let mine = 0;
  /* —— 翻鳞：首领身上一圈鳞甲（墨线勾边的青黑甲片），露缝的那一面是一道暗红的口子；小怪只画口子 —— */
  for (const e of M.us) { const F = e.m6fl; if (!F || !e.alive || !e.combat) continue; const [X, Y] = W2S(e.x, e.y), big = e.kind === 'boss', hy = (big ? 34 : 16) * Z, R = (e.r + (big ? 18 : 6)) * Z;
    for (let i = 0; i < 14; i++) { const a = e.face + i * TAU / 14; if (Math.abs(angDiff(e.face + F.dir, a)) < F.a.arc * .8) continue; if (!big && i % 2) continue; const px = X + Math.cos(a) * R, py = Y - hy + Math.sin(a) * R * .55, s = (big ? 9 : 6) * Z;
      c.save(); c.translate(px, py); c.rotate(a + PI / 2); c.fillStyle = i % 2 ? '#3a4a52' : '#2c3a42'; c.strokeStyle = M6C.ink; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-s, -s * .4); c.quadraticCurveTo(0, -s * 1.3, s, -s * .4); c.lineTo(0, s * .9); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(200,220,230,.35)'; c.beginPath(); c.moveTo(-s * .5, -s * .45); c.quadraticCurveTo(0, -s, s * .3, -s * .55); c.lineTo(0, -s * .2); c.closePath(); c.fill(); c.restore() }
    const a = e.face + F.dir, gx = X + Math.cos(a) * R * .95, gy = Y - hy + Math.sin(a) * R * .52; c.strokeStyle = 'rgba(255,90,60,' + (.7 + .3 * pu) + ')'; c.lineWidth = 4 * Z; c.lineCap = 'round'; c.beginPath(); c.moveTo(gx - Math.sin(a) * 9 * Z, gy - 12 * Z); c.lineTo(gx + Math.sin(a) * 9 * Z, gy + 8 * Z); c.stroke(); LIGHTS.push({ x: gx, y: gy, r: (big ? 46 : 26) * Z, c: 'red', a: .55 + .3 * pu });      // 鳞缝：一道发红的口子
    if (P.alive && P.target === e.id && roleOf(P) === 'dps' && !m6FlankOk(e, P, undefined, 0)) { m6Mark(c, P, '打不进去 · 站到绿色那面', '#ff9a60', 1); mine = 1 } }
  /* —— 火茧：把九凤裹住的一枚火卵（墨线勾边、外面一圈火舌、一道道火丝，越打越裂） —— */
  for (const e of M.us) if (e.alive && e.m6egg) {
    const E = e.m6egg, [X, Y] = W2S(e.x, e.y), w = (e.r + 44) * Z, h = (e.r * 3 + 50) * Z, cy = Y - h * .5, br = 1 - E.t / E.dur, fr = Math.max(0, e.hp / Math.max(1, E.hp0));
    c.save(); c.translate(X, cy); c.lineJoin = 'round';
    for (let i = 0; i < 11; i++) { const a = -PI + .15 + i * (PI - .3) / 10, fx = Math.cos(a) * w * .92, fy = Math.sin(a) * h * .48, fl = (16 + 8 * Math.sin(t * 9 + i * 1.7)) * Z;      /* 外面一圈火舌往上卷 */
      c.fillStyle = i % 2 ? '#e8541c' : '#ff9a30'; c.strokeStyle = M6C.ink; c.lineWidth = 1.4; c.beginPath(); c.moveTo(fx - 7 * Z, fy + 4 * Z); c.quadraticCurveTo(fx - 4 * Z, fy - fl * .6, fx + Math.sin(t * 7 + i) * 4 * Z, fy - fl); c.quadraticCurveTo(fx + 6 * Z, fy - fl * .5, fx + 7 * Z, fy + 4 * Z); c.closePath(); c.fill(); c.stroke() }
    const g = c.createRadialGradient(-w * .25, -h * .22, 2, 0, 0, h * .55); g.addColorStop(0, '#ffc060'); g.addColorStop(.45, '#d8541c'); g.addColorStop(.85, '#8a2410'); g.addColorStop(1, '#4a120a');
    c.fillStyle = g; c.strokeStyle = M6C.ink; c.lineWidth = 2.6; c.beginPath(); c.ellipse(0, 0, w, h * .5, 0, 0, TAU); c.fill(); c.stroke();      /* 茧身：从里往外由金到暗红，墨线勾边 */
    c.save(); c.beginPath(); c.ellipse(0, 0, w, h * .5, 0, 0, TAU); c.clip(); c.strokeStyle = 'rgba(60,14,6,.75)'; c.lineWidth = 2.6; for (let i = 0; i < 6; i++) { const yy = -h * .42 + i * h * .17; c.beginPath(); c.moveTo(-w, yy + 10 * Z); c.quadraticCurveTo(0, yy - 8 * Z + Math.sin(t * 2 + i) * 3 * Z, w, yy + 10 * Z); c.stroke() }      /* 一道道缠着的火丝 */
    c.strokeStyle = 'rgba(255,214,120,.9)'; c.lineWidth = 2; const k = Math.min(1, (1 - fr) * 1.15); for (let i = 0; i < 4; i++) { if (k < (i + .3) * .25) continue; const x0 = (i - 1.5) * w * .42, h0 = h * (.18 + .1 * (i % 2)); c.beginPath(); c.moveTo(x0, -h0); c.lineTo(x0 + 6 * Z, -h0 * .3); c.lineTo(x0 - 5 * Z, h0 * .2); c.lineTo(x0 + 4 * Z, h0 * .75); c.stroke() }      /* 越打越裂：裂缝里透金光 */
    c.restore(); c.fillStyle = 'rgba(255,240,200,.25)'; c.beginPath(); c.ellipse(-w * .35, -h * .25, w * .18, h * .1, -.5, 0, TAU); c.fill();
    c.restore(); LIGHTS.push({ x: X, y: cy, r: h * .9, c: 'fire', a: .3 + .15 * pu });
    txt(c, '火茧 ' + Math.ceil(E.t) + ' · 打碎它', X, cy - h * .5 - 26 * Z, '700 15px ' + FONT, br > .7 ? '#ff8a70' : '#ffd766', 'center', 3.5);
  }
  /* —— 给自己的提示 —— */
  const S = M.still; if (S && P.alive) { mine = 1; m6Mark(c, P, S.warn > 0 ? '要' + S.a.n + '了 · 站住 ' + Math.ceil(S.warn) : S.hit[P.id] ? '被咬了 · 别再动' : '别动 ' + Math.ceil(S.t), S.warn > 0 ? '#ffd766' : '#ff5a48', 1) }
  const T = M.trail; if (T && P.alive) { if (!T.go && T.id === P.id) { mine = 1; m6Mark(c, P, '巴蛇记着你的气味 · 往没人的地方走 ' + Math.ceil(T.rec), '#c8f0a0', 1) } else if (!T.go) { const u = G.byId[T.id]; if (u && u.alive) m6Mark(c, u, '气味 ' + Math.ceil(T.rec), '#c8f0a0') } }
  const Se = M.seal; if (Se && P.alive && P === G.tank) { mine = 1; m6Mark(c, P, '站到金符另一边 · 引它踩上去 ' + Math.ceil(Se.t), '#ffd766', 1) }
  if (M.fire.length && P.alive && m6InFire(M, P.x, P.y, 0)) { mine = 1; m6Mark(c, P, '站在火里 · 出来！', '#ff5a48', 1) }
  /* —— 首领血条下面一行：现在在走哪样机制（乙：有状态栏时往下让 HUD.stH） —— */
  const B = G.boss; if (!B || !B.alive || M.us.indexOf(B) < 0 || mine) return; let s = '', col = '#ffd766';
  if (B.m6egg) { s = '涅槃 · 火茧 ' + Math.ceil(B.m6egg.t) + ' 秒内打碎它'; col = '#ffb060' }
  else if (T && T.s === B.id) { const u = G.byId[T.id]; s = T.go ? '循迹 · 巴蛇顺着气味滑过来了，躲开红线' : '循迹 · 记着' + (u ? u.name : '') + '的气味 ' + Math.ceil(T.rec) + ' 秒'; col = '#c8f0a0' }
  else if (Se) s = '镇龙符 · ' + Math.ceil(Se.t) + ' 秒内把它引上去';
  else if (B.stun > 0 && B.actId === 'sealed') { s = '镇住了 · ' + Math.ceil(B.stun) + ' 秒，全力打'; col = '#ffd766' }
  else if (B.m6fl) { const F = B.m6fl; s = F.nd !== null ? '翻鳞 · 鳞缝 ' + Math.ceil(F.t) + ' 秒后翻到' + m6SideN(m6Side(F.nd)) : '翻鳞 · 鳞缝在它' + m6SideN(m6Side(F.dir)) + '，站绿色那面打'; col = F.nd !== null ? '#ffe9a8' : '#c8ffd0'; if (B.m6sf) s += '　凶 ×' + B.m6sf }
  else if (M.fire.length && B.def.m6.some(a => a.k === 'scorch')) { s = '火迹 ' + M.fire.length + ' 片' + (B.m6re ? '　浴火重生 ×' + B.m6re : ''); col = B.m6re ? '#ff8a70' : '#ffb090' }
  if (!s) return; c.font = '600 11.5px ' + FONT; const y = (B.bc || (B.stun > 0 && B.act === 'stag') ? 50 : 32) + (HUD.stH || 0); khRaidNote(c,s,y,col);
}
/* 第五个小副本的事件 → 屏幕中间的大字、声音、特效（drainEvents 开头一行转过来，只认 m6 开头的） */
function mech6Events(G, e) {
  if (e.k.charCodeAt(0) !== 109 || e.k.charCodeAt(1) !== 54) return;
  const P = G.player, me = id => id === P.id, nm = id => { const u = G.byId[id]; return u ? (u === P ? '你' : u.name) : '' }, U = G.byId[e.u], role = roleOf(P);
  const an = (name, o) => { if (U && U.alive && typeof anStart === 'function') anStart(G, U, name, o || {}) };      /* 首领的动作（己的 41_anim.js）：m6 的机制不在 abil 里，这里直接起 */
  switch (e.k) {
    case 'm6still': an('蓄力', { W: e.warn + e.t, bc: U && U.bc }); banner(e.boss ? (U && U.mob === 'tg_jiufeng' ? '九首环顾——九个头都盯过来了：站着别动！' : '伏听——它在听动静：松开摇杆，站着别动！') : '长蛇伏地听动静——站着别动', '#ffd766', 3); sfx('growl', .8); break;
    case 'm6listen': sfx('warn', .7); FX.shake = Math.max(FX.shake, 2); break;
    case 'm6stillHit': { const u = G.byId[e.t]; an(U && U.mob === 'tg_jiufeng' ? '啄' : '扑咬', { W: 0, tid: e.t }); sfx('smash', u === P ? 1 : .4); if (u) { burst(u.x, u.y, 30, 12, 'red', 120, 5, .45, 40); ftext(u.x, u.y, 96, '动了！', '#ff7050', 15, { vx: 0 }) } if (me(e.t)) { banner('你动了——被它咬了一口', '#ff5a48', 2); FX.flash = .3; FX.flashC = '255,50,30' } } break;
    case 'm6stillEnd': if (!e.n) toast('谁都没动，它什么也没听见', 'still'); break;
    case 'm6trail': an('嗥叫', { W: .35 }); banner(me(e.t) ? '巴蛇记住了你的气味——往没人的地方走，别穿过队友！' : '巴蛇盯上了' + nm(e.t) + '的气味——别站在他走过的路上', me(e.t) ? '#c8f0a0' : '#ffd766', 3.4); sfx('growl', .9); break;
    case 'm6trailGo': an('冲撞', { W: 1.3 }); banner(me(e.t) ? '巴蛇顺着气味滑过来了——最后会冲到你脚下，让开！' : '巴蛇顺着气味滑过来了——躲开红线！', '#ff8a70', 2.8); sfx('rush', 1); FX.shake = Math.max(FX.shake, 4); break;
    case 'm6trailHit': if (me(e.t)) toast('被巴蛇撞了个正着', 'trail'); break;
    case 'm6trailEnd': if (!e.n) toast('谁都没被撞到', 'trail'); break;
    case 'm6flankWarn': if (e.boss) { sfx('warn', .4); toast('鳞缝要翻了——看黄虚线那面', 'flank') } break;
    case 'm6flank': { if (e.boss) an('咆哮', { W: .25 }); sfx('clang', .8); if (U) burst(U.x, U.y, 50, 12, 'rgba(90,110,120,.8)', 120, 4, .45, 60); const tell = role === 'dps' && P.alive; if (e.boss) { if (tell) banner('翻鳞——鳞缝翻到它' + m6SideN(e.d) + '了，绕到绿色那面打', '#c8ffd0', 2.6); else toast('鳞缝翻到它' + m6SideN(e.d) + '了', 'flank') } else if (tell) toast('肥遗翻鳞了——绕到绿色那面打', 'flank') } break;
    case 'm6seal': an('嗥叫', { W: .3 }); banner(role === 'tank' ? '镇龙符——站到金符的另一边，引它踩上去！' : '地上亮了镇龙符——坦克会把它引上去', '#ffd766', 3.2); sfx('holy', .9); break;
    case 'm6sealOk': sfx('levelup', .6); FX.shake = 6; ring(e.x, e.y, 20, 140, .5, M6C.gold, 8); burst(e.x, e.y, 20, 24, 'gold', 180, 6, .6, 120); banner('镇住了——晕 ' + e.t + ' 秒，全力打！', '#ffd766', 3); break;
    case 'm6sealFail': an('咆哮', { W: .2 }); banner('没把它引上符——龙螭更凶了', '#ff5a48', 2.6); sfx('roar', 1); FX.shake = 5; break;
    case 'm6scorch': an('振翅', { W: .2 }); sfx('fire', .7); ring(e.x, e.y, 10, e.r, .4, '255,150,70', 5); if (role === 'tank' && P.alive) toast('脚下起火了——牵着它挪开', 'scorch'); break;
    case 'm6scorchHit': if (me(e.t)) toast('站在火里——出来', 'scorchHit'); break;
    case 'm6egg': banner('九凤涅槃——' + 15 + ' 秒内打碎火茧！' + (role === 'heal' ? '它一直在烧全队，顶住' : ''), '#ffb060', 3.6); sfx('roar', 1); FX.flash = .5; FX.flashC = '255,170,80'; FX.shake = 6; break;
    case 'm6eggPulse': { sfx('fire', .5); FX.flash = Math.max(FX.flash, .1); FX.flashC = '255,120,40'; if (U) ring(U.x, U.y, 40, 520, .5, '255,150,70', 6) } break;
    case 'm6reborn': an('振翅', { W: .3 }); banner('没打碎——九凤浴火重生了，更凶了', '#ff5a48', 3.2); sfx('roar', 1); FX.flash = .6; FX.flashC = '255,190,90'; FX.shake = 8; if (U) { ring(U.x, U.y, 30, 400, .6, '255,190,90', 10); burst(U.x, U.y, 60, 40, 'fire', 260, 8, .8, 160) } break;
  }
}

