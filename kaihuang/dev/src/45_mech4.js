/* ================= 第三个小副本「幽都玄宫」的机制画面（内核在 23_mech4.js） =================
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
    const [X, Y] = W2S(d.ox, d.oy); c.strokeStyle = 'rgba(120,180,230,.55)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(X, Y, (16 + i * 13) * Z, (16 + i * 13) * Z * KY, 0, t * 3 + i * 2, t * 3 + i * 2 + 4.2); c.stroke() }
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
  const dv = M.dive; if (dv) { const v = G.byId[dv.v]; if (v && v.alive && len2(v.x - dv.x, v.y - dv.y) < dv.a.r + 20) mark(v, v === P ? '它要从你脚下冒出来 · 跑！' : '脚下要冒出来', '#8fd0ff', v === P) }
}
/* 事件 → 屏幕中间的大字、声音、特效 */
function mech4Events(G, e) {
  const P = G.player, nm = id => m4Name(G, id), me = id => id === P.id;
  switch (e.k) {
    case 'm4snatch': { const v = G.byId[e.t], u = G.byId[e.u]; banner(me(e.t) ? '蛊雕把你叼走了——队友在打它让它松口' : '蛊雕叼走了' + nm(e.t) + '——狠狠打它，让它松口！', '#ffb040', 3.2); sfx('growl', 1); if (u) for (let i = 0; i < 16; i++) { const a = Math.random() * TAU; part({ x: u.x, y: u.y, z: 60, vx: Math.cos(a) * 160, vy: Math.sin(a) * 70, vz: 30 + Math.random() * 40, g: 120, life: .7, r: 4, c: 'rgba(60,48,36,.85)', drag: 2 }) } if (v) burst(v.x, v.y, 6, 10, 'rgba(130,120,104,.75)', 120, 4, .5, 60) } break;
    case 'm4free': banner('它松口了——晕住了，全力打！', '#ffd766', 2.8); sfx('levelup', .5); break;
    case 'm4drop': banner(me(e.t) ? '没打够，你被从高处摔下来了' : '没打够，' + nm(e.t) + '被摔下来了', '#ff5a48', 2.4); sfx('smash', 1); FX.shake = Math.max(FX.shake, 5); burst(e.x, e.y, 4, 18, 'rgba(130,120,104,.75)', 170, 5, .55, 90); break;
    case 'm4quill': banner('角羽要落下来了——躲开红圈，别踩插在地上的羽刺', '#ffb040', 2.6); sfx('warn', .8); break;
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
    case 'm4dive': { const u = G.byId[e.u]; banner(me(e.t) ? '它钻进弱水了——要从你脚下冒出来，跑开！' : '它钻进弱水了——躲开那个圈，它从那儿冒出来', '#8fd0ff', 3); sfx('rush', 1); if (u) { burst(u.x, u.y, 6, 22, 'ice', 200, 6, .6, 140); ring(u.x, u.y, 20, 140, .5, '150,210,255', 6) } } break;
    case 'm4sunk': ring(e.x, e.y, 10, 90, .6, '150,210,255', 4); break;
    case 'm4rise': { sfx('boom', 1); FX.shake = Math.max(FX.shake, 6); burst(e.x, e.y, 6, 34, 'ice', 260, 8, .8, 200); ring(e.x, e.y, 20, e.r, .4, '170,220,255', 8); if (G.tank === P) banner('它冒出来了——快去拉住它', '#8fd0ff', 1.8) } break;
  }
}
