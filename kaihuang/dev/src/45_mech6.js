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
  if (!s) return; c.font = '600 11.5px ' + FONT; const w = c.measureText(s).width + 22, y = (B.bc || (B.stun > 0 && B.act === 'stag') ? 50 : 32) + (HUD.stH || 0); rr(c, LW / 2 - w / 2, y, w, 17, 4); c.fillStyle = 'rgba(14,13,12,.82)'; c.fill(); c.strokeStyle = 'rgba(120,100,70,.8)'; c.lineWidth = 1; c.stroke(); txt(c, s, LW / 2, y + 12.5, c.font, col, 'center', 0);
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
