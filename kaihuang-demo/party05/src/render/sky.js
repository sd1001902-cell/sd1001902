/* ================= 第二个团本「天倾墟」的机制画面（首领的机制（七），内核在 23_mech7.js；帮手「寅」） =================
   地上的在 drawMech7（抵角的那条线和去接的坦克脚下的金圈、坠海塌掉的海和要塌的那块、撼林倒下来的树影、相柳的蛇颈和断颈、化蛇的蜕、潮祝的石台），
   头顶和身上的在 drawMechTop7（羽线、同源的连线、给自己的提示、首领血条下面一行状态、三祝另两个的小血条），大字和声音在 mech7Events。
   挂进 40_render.js 的是三行：drawMech、drawMechTop 末尾各一行，drainEvents 开头一行。画画可以用 Math.*（不进内核）。
   人形首领的长相（LOOK.tq_*）也在这儿：用 29_fig.js 现成的身量和行头，换一身配色。 */
{ const re = (race, cls, tier, col) => { const L = FIG.look(race, cls, tier); L.O = Object.assign({}, L.O, col); return L };
  LOOK.tq_chen = re('kuafu', 'e_mag', 2, { c1: '#1c2836', c2: '#34587a', c3: '#a8d0dc', cape: '#101a26', fx: 'arcane' });      // 沉祝：夸父的身量，方士的冠和拂尘，一身墨蓝、潮银的边
  LOOK.tq_xing = re('cultist', 'hpriest', 2, { c1: '#26341e', c2: '#16200f', c3: '#b8e070', cape: '#1a2614' });                  // 腥祝：苍白的皮、发亮的眼，尖帽长袍，腥绿
  LOOK.tq_chao = re('zhong', 'e_pri', 2, { c1: '#d4e2de', c2: '#24646c', c3: '#7fd8e0', cape: '#1a4a52' });                       // 潮祝：巫祝的鹿角冠和铃，青白的袍子、潮青的边
  LOOK.tq_cong = re('cultist', 'acolyte', 0, { c1: '#22304a', c2: '#141c2c', c3: '#7fc8e8', cape: '#1c2840' });
  LOOK.tq_ge = re('kuafu', 'e_war', 2, { c1: '#2c2826', c2: '#5a1a12', c3: '#f0703a', cape: '#3a120c' });                     // 叛将：夸父的身量，甲士的札甲和兜鍪，乌铁的甲、烬红的缝
  LOOK.tq_qinwei = re('brute', 'e_war', 1, { c1: '#3a3430', c2: '#4a1c14', c3: '#c8502a', cape: '#2a1410' });                 // 亲卫
  LOOK.tq_panzu = re('bandit', 'robber', 0, { c1: '#4a3a30', c2: '#2a2018', c3: '#b8482a', cape: '#3a2a20' });              // 叛卒
  LOOK.tq_panshe = re('bandit', 'xbow', 0, { c1: '#4a4034', c2: '#2a241c', c3: '#c0502a' });                                // 叛军弩手
  LOOK.tq_tongtou = re('brute', 'e_war', 1, { c1: '#8a6a3a', c2: '#3a2a1a', c3: '#c83a2a', cape: '#4a1a14' });             // 铜头兵：青铜札甲
  LOOK.tq_fuyue = re('brute', 'e_pal', 1, { c1: '#7a5a30', c2: '#2a2016', c3: '#d84a2a', cape: '#5a1a14' }) }              // 执钺兵                // 祝从
const M7C = { gold: '255,214,102', teal: '120,220,230', ink: '#17110d', red: '255,96,70', green: '150,230,120' };
function m7Mark(c, u, s, col, big) { m6Mark(c, u, s, col, big) }      // 头顶的三角 + 一行字（跟北极天柜的一样）
function m7Band(c, x0, y0, x1, y1, w) {      // 地上一条宽带（世界坐标，四个角各自压 KY）
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2, a = W2S(x0 + nx, y0 + ny), b = W2S(x1 + nx, y1 + ny), d = W2S(x1 - nx, y1 - ny), e = W2S(x0 - nx, y0 - ny);
  c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath();
}
function drawMech7(c, G, t) {
  const M = G.m7; if (!M) return; const Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player;
  /* —— 潮祝的石台：一块圆石墩，边上一圈潮纹 —— */
  for (const e of M.us) if (e.alive && e.mob === 'tq_chao') { const [X, Y] = W2S(e.x, e.y), r = 46 * Z; c.fillStyle = '#2a3036'; c.beginPath(); c.ellipse(X, Y + 6 * Z, r, r * KY, 0, 0, TAU); c.fill(); c.fillStyle = '#3e4a52'; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.fill(); c.strokeStyle = M7C.ink; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(' + M7C.teal + ',.6)'; c.lineWidth = 1.4; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * .3; c.beginPath(); c.arc(X + Math.cos(a) * r * .7, Y + Math.sin(a) * r * .7 * KY, 5 * Z, PI, TAU); c.stroke() } }
  /* —— 相柳：从身子伸到每个头的蛇颈（墨绿的粗笔，一节节的鳞），断颈是一截冒血的断口 —— */
  for (const e of M.us) if (e.alive && e.m7h) { const [BX, BY] = W2S(e.x, e.y - 10);
    for (const s of e.m7h.slots) { const h = s.id && G.byId[s.id]; if (!h || !h.alive) continue; const [HX, HY] = W2S(h.x, h.y), mx = (BX + HX) / 2 + Math.sin(t * 2 + s.x) * 10 * Z, my = (BY + HY) / 2 - 26 * Z;
      c.lineCap = 'round'; c.strokeStyle = M7C.ink; c.lineWidth = 17 * Z; c.beginPath(); c.moveTo(BX, BY); c.quadraticCurveTo(mx, my, HX, HY - 6 * Z); c.stroke(); c.strokeStyle = '#2e4a2a'; c.lineWidth = 13 * Z; c.stroke(); c.strokeStyle = 'rgba(190,220,110,.35)'; c.lineWidth = 3 * Z; c.setLineDash([5 * Z, 6 * Z]); c.stroke(); c.setLineDash([]) } }
  for (const S of M.stumps) { const [X, Y] = W2S(S.x, S.y), r = S.r * Z, k = S.t / S.dur, neck = S.kind === 'neck';
    c.fillStyle = neck ? 'rgba(120,20,16,' + (.35 + .15 * pu) + ')' : 'rgba(90,110,60,' + (.3 + .12 * pu) + ')'; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.fill(); c.strokeStyle = neck ? 'rgba(255,120,90,.9)' : 'rgba(200,230,140,.9)'; c.lineWidth = 2.2; c.setLineDash([6, 5]); c.lineDashOffset = -t * 14; c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(255,214,102,.95)'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, r * 1.15, r * 1.15 * KY, 0, -PI / 2, -PI / 2 + TAU * (S.p / S.need)); c.stroke();      // 封了多少（金）
    if (neck) { c.fillStyle = '#5a1a12'; c.strokeStyle = M7C.ink; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y - 6 * Z, 12 * Z, 7 * Z, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#c8402a'; c.beginPath(); c.ellipse(X, Y - 7 * Z, 7 * Z, 4 * Z, 0, 0, TAU); c.fill(); if (!FX.low && Math.random() < .4) part({ x: S.x + (Math.random() - .5) * 14, y: S.y, z: 14, vz: 60, life: .5, r: 2.5, c: 'red' }) }
    txt(c, (neck ? '断颈 · 站上去封住 ' : '蜕 · 踩住 ') + Math.ceil(S.t), X, Y + r * KY + 16, '700 12px ' + FONT, k < .35 ? '#ff8a70' : neck ? '#ffc0a0' : '#d8f0b0', 'center', 3) }
  /* —— 坠海：塌了的几块是黑沉沉的海水（一道道浪），要塌的那块红色预警、写着几秒 —— */
  const sec = (S, fill, stroke) => { const [X, Y] = W2S(S.cx, S.cy); c.beginPath(); c.ellipse(X, Y, S.r * Z, S.r * Z * KY, 0, S.a - S.half, S.a + S.half); c.ellipse(X, Y, S.r0 * Z, S.r0 * Z * KY, 0, S.a + S.half, S.a - S.half, true); c.closePath(); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2.4; c.stroke() } };
  for (const S of M.sea) { sec(S, 'rgba(8,18,30,.92)', 'rgba(120,170,200,.6)'); const [X, Y] = W2S(S.cx, S.cy); c.save(); c.clip(); c.strokeStyle = 'rgba(140,190,220,.35)'; c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const rr0 = S.r0 + (S.r - S.r0) * ((i / 9 + t * .05) % 1); c.beginPath(); c.ellipse(X, Y, rr0 * Z, rr0 * Z * KY, 0, S.a - S.half + .1 * Math.sin(t + i), S.a - S.half + .5 + .1 * Math.sin(t + i)); c.stroke(); c.beginPath(); c.ellipse(X, Y, rr0 * Z, rr0 * Z * KY, 0, S.a + .1, S.a + .5); c.stroke() } c.restore();
    const [TX, TY] = W2S(S.cx + dcos(S.a) * (S.r + S.r0) / 2, S.cy + dsin(S.a) * (S.r + S.r0) / 2); txt(c, '北冥 · 站不上去', TX, TY, '600 12px ' + FONT, 'rgba(170,210,235,.8)', 'center', 3) }
  const K = M.sink; if (K) { const k = 1 - K.t / K.dur; sec(K, 'rgba(255,70,40,' + (.14 + .14 * k + .06 * pu) + ')', 'rgba(255,120,90,' + (.7 + .3 * pu) + ')'); const [TX, TY] = W2S(K.cx + dcos(K.a) * (K.r + K.r0) / 2, K.cy + dsin(K.a) * (K.r + K.r0) / 2); txt(c, K.ab.n + ' · 这块要塌 ' + Math.ceil(K.t), TX, TY, '700 15px ' + FONT, '#ffb0a0', 'center', 3) }
  /* —— 撼林 / 掷木 / 腥雨：直线范围里画一棵倒下来的树的影子（腥雨是一道绿雨），越快砸下来越深 —— */
  for (const z of G.zones) if (z.m7 && z.kind === 'line') { const k = 1 - z.t / z.dur, rain = z.n === '腥雨', x1 = z.x + dcos(z.a) * z.len * (.25 + .75 * k), y1 = z.y + dsin(z.a) * z.len * (.25 + .75 * k), [ax, ay] = W2S(z.x, z.y), [bx, by] = W2S(x1, y1);
    c.lineCap = 'round'; c.strokeStyle = rain ? 'rgba(150,210,90,' + (.25 + .4 * k) + ')' : 'rgba(30,20,12,' + (.25 + .45 * k) + ')'; c.lineWidth = z.w * Z * (rain ? .5 : .55); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
    if (!rain) for (let i = 1; i < 4; i++) { const f = i / 4 * (.25 + .75 * k), px = z.x + dcos(z.a) * z.len * f, py = z.y + dsin(z.a) * z.len * f, [qx, qy] = W2S(px, py); c.lineWidth = 4 * Z; c.beginPath(); c.moveTo(qx, qy); c.lineTo(qx + Math.cos(z.a + 1) * 16 * Z, qy + Math.sin(z.a + 1) * 16 * Z * KY); c.stroke() } }
  /* —— 抵角 / 逆潮：从它到「现在最远的那个人」一条宽带（预警土黄，快冲了变红）；派去接的坦克脚下一个金圈 —— */
  const R = M.gore; if (R && !R.go) { const e = G.byId[R.s], cat = G.byId[R.c]; if (e && e.alive) { const k = 1 - R.warn / R.dur, tg = G.byId[R.id], ok = tg && isTank(G, tg), col = R.a.still ? M7C.teal : k > .7 ? M7C.red : '230,170,90';
      m7Band(c, R.x0, R.y0, R.tx, R.ty, R.a.w); c.fillStyle = 'rgba(' + col + ',' + (.12 + .1 * k) + ')'; c.fill(); c.strokeStyle = 'rgba(' + col + ',' + (.6 + .3 * pu) + ')'; c.lineWidth = 2.2; c.setLineDash([12, 8]); c.lineDashOffset = -t * 30; c.stroke(); c.setLineDash([]);
      const dx = R.tx - R.x0, dy = R.ty - R.y0; for (let i = 1; i < 6; i++) { const f = (i / 6 + t * .7) % 1, [ax, ay] = W2S(R.x0 + dx * f, R.y0 + dy * f); c.save(); c.translate(ax, ay); c.rotate(Math.atan2(dy * KY, dx)); c.fillStyle = 'rgba(' + col + ',.85)'; c.beginPath(); c.moveTo(10, 0); c.lineTo(-6, -7); c.lineTo(-2, 0); c.lineTo(-6, 7); c.closePath(); c.fill(); c.restore() }
      if (cat && cat.alive) ringAt(c, cat.x, cat.y, 34, 'rgba(' + M7C.gold + ',.12)', 'rgba(' + M7C.gold + ',' + (.6 + .3 * pu) + ')', 2.4);
      if (tg) { const [MX, MY] = W2S(R.tx, R.ty); txt(c, (R.a.still ? '逆潮 → ' : '抵角 → ') + (tg === P ? '你' : tg.name) + (ok ? ' · 坦克接住' : ' · 不是坦克！'), MX, MY + 22, '700 13px ' + FONT, ok ? '#ffe9a8' : '#ff8a70', 'center', 3) } } }
  /* —— 天倾：低的那一边（西北）是倒灌的洪水；地上几道往西北滑的箭头 —— */
  if (M.tilt > 0 && M.tiltA) { const e = G.byId[M.tiltS], A = e && m7Arena(G, e); if (A) { const ux = Math.cos(M.tiltDir), uy = Math.sin(M.tiltDir), lim = A.r - M.tiltA.water, [X, Y] = W2S(A.cx, A.cy), an = Math.acos(clamp(lim / A.r, -1, 1));
      c.save(); c.beginPath(); c.ellipse(X, Y, A.r * Z, A.r * Z * KY, 0, M.tiltDir - an, M.tiltDir + an); c.closePath(); c.fillStyle = 'rgba(30,70,110,' + (.45 + .1 * pu) + ')'; c.fill(); c.clip(); c.strokeStyle = 'rgba(200,230,255,.45)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const rr = lim + (A.r - lim) * ((i / 6 + t * .4) % 1); c.beginPath(); c.ellipse(X, Y, rr * Z, rr * Z * KY, 0, M.tiltDir - an, M.tiltDir + an); c.stroke() } c.restore();
      const [TX, TY] = W2S(A.cx + ux * (lim + 30), A.cy + uy * (lim + 30)); txt(c, '洪水', TX, TY, '700 13px ' + FONT, '#cfe8ff', 'center', 3);
      for (let i = 0; i < 7; i++) { const f = ((t * M.tilt / 120) + i / 7) % 1, px = A.cx - ux * A.r * .6 + ux * A.r * 1.2 * f + -uy * (i - 3) * 110, py = A.cy - uy * A.r * .6 + uy * A.r * 1.2 * f + ux * (i - 3) * 110; if (len2(px - A.cx, py - A.cy) > A.r - 20) continue; const [ax, ay] = W2S(px, py); c.save(); c.translate(ax, ay); c.rotate(Math.atan2(uy * KY, ux)); c.fillStyle = 'rgba(180,215,255,' + (.25 + .15 * Math.sin(f * PI)) + ')'; c.beginPath(); c.moveTo(12, 0); c.lineTo(-6, -8); c.lineTo(-2, 0); c.lineTo(-6, 8); c.closePath(); c.fill(); c.restore() } } }
  /* —— 共工的残柱：还立着的是一截赭石柱子（顶上断口），断了的是一地碎石；它要冲的那根下面一个金圈（副坦站这儿接） —— */
  for (let i = 0; i < M.pillars.length; i++) { const q = M.pillars[i], [X, Y] = W2S(q.x, q.y);
    if (!q.alive) { c.fillStyle = '#4a3a2e'; for (let k = 0; k < 6; k++) { const a = k * 1.1 + i, r = (10 + (k % 3) * 6) * Z; c.beginPath(); c.ellipse(X + Math.cos(a) * 26 * Z, Y + Math.sin(a) * 14 * Z, r, r * .6, a, 0, TAU); c.fill() } continue }
    const w = 30 * Z, h = 120 * Z; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(X, Y, w * 1.3, w * .7, 0, 0, TAU); c.fill(); c.fillStyle = '#7a5a40'; c.fillRect(X - w, Y - h, w * 2, h); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(X - w, Y - h, w * .5, h); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(X + w * .45, Y - h, w * .55, h);
    c.strokeStyle = M7C.ink; c.lineWidth = 2; c.strokeRect(X - w, Y - h, w * 2, h); c.fillStyle = '#9a7454'; c.beginPath(); c.moveTo(X - w, Y - h); c.lineTo(X - w * .3, Y - h - 14 * Z); c.lineTo(X + w * .2, Y - h - 6 * Z); c.lineTo(X + w, Y - h - 18 * Z); c.lineTo(X + w, Y - h); c.closePath(); c.fill(); c.stroke();
    const R = M.ram; if (R && !R.go && R.p === i) { const e = G.byId[R.s]; if (e) { const dx = e.x - q.x, dy = e.y - q.y, l = Math.hypot(dx, dy) || 1; ringAt(c, q.x + dx / l * 50, q.y + dy / l * 50, 40, 'rgba(' + M7C.gold + ',.15)', 'rgba(' + M7C.gold + ',' + (.6 + .3 * pu) + ')', 2.6); const [TX, TY] = W2S(q.x, q.y); txt(c, '触柱 ' + Math.ceil(R.warn) + ' · 坦克挡在柱前', TX, TY + 22, '700 13px ' + FONT, '#ffe9a8', 'center', 3) } } }
  /* —— 熔核：地上一颗发红的熔岩核，外面一圈倒计时；快炸了闪 —— */
  for (const q of M.cores) { const [X, Y] = W2S(q.x, q.y), k = q.t / q.dur, r = q.r * Z, hot = k < .3; c.fillStyle = 'rgba(255,90,30,' + (.18 + .12 * pu) + ')'; c.beginPath(); c.ellipse(X, Y, r * 1.6, r * 1.6 * KY, 0, 0, TAU); c.fill();
    const g = c.createRadialGradient(X, Y - 8 * Z, 2, X, Y - 8 * Z, r); g.addColorStop(0, '#fff0a0'); g.addColorStop(.4, '#ff9a30'); g.addColorStop(1, '#7a1a08'); c.fillStyle = g; c.strokeStyle = M7C.ink; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y - 8 * Z, r * .8, r * .7, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(40,10,4,.8)'; c.lineWidth = 1.6; for (let i = 0; i < 4; i++) { const a = i * 1.7 + q.x; c.beginPath(); c.moveTo(X + Math.cos(a) * r * .2, Y - 8 * Z + Math.sin(a) * r * .2); c.lineTo(X + Math.cos(a) * r * .7, Y - 8 * Z + Math.sin(a) * r * .6); c.stroke() }
    c.strokeStyle = hot ? 'rgba(255,70,40,' + (.6 + .4 * pu) + ')' : 'rgba(255,190,90,.9)'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, r * 1.6, r * 1.6 * KY, 0, -PI / 2, -PI / 2 + TAU * k); c.stroke(); LIGHTS.push({ x: X, y: Y - 8 * Z, r: r * 3, c: 'fire', a: .4 + .2 * pu });
    txt(c, '熔核 ' + Math.ceil(q.t) + ' · 引它的火来烧', X, Y + r * KY * 1.6 + 16, '700 12px ' + FONT, hot ? '#ff8a70' : '#ffd0a0', 'center', 3) }
  /* —— 弩车：场边两架木弩车；铁甲在的时候亮金圈、显示装填多少 —— */
  for (const b of M.balls) { const [X, Y] = W2S(b.x, b.y), e = G.byId[b.s], on = e && e.alive && e.m7arm, s2 = Z;
    c.save(); c.translate(X, Y - 10 * s2); c.strokeStyle = M7C.ink; c.lineWidth = 2; c.fillStyle = '#6a4a2a'; c.fillRect(-26 * s2, -6 * s2, 52 * s2, 12 * s2); c.strokeRect(-26 * s2, -6 * s2, 52 * s2, 12 * s2); c.beginPath(); c.moveTo(-30 * s2, -16 * s2); c.quadraticCurveTo(0, -2 * s2, 30 * s2, -16 * s2); c.strokeStyle = '#3a2a18'; c.lineWidth = 4 * s2; c.stroke(); c.strokeStyle = '#d8c8a0'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-30 * s2, -16 * s2); c.lineTo(0, -4 * s2); c.lineTo(30 * s2, -16 * s2); c.stroke(); c.fillStyle = '#c8c8c0'; c.fillRect(-4 * s2, -24 * s2, 8 * s2, 30 * s2); c.restore();
    for (const sx of [-18, 18]) { c.fillStyle = '#3a2a18'; c.beginPath(); c.arc(X + sx * s2, Y, 7 * s2, 0, TAU); c.fill() }
    if (on) { ringAt(c, b.x, b.y, 42, 'rgba(' + M7C.gold + ',.12)', 'rgba(' + M7C.gold + ',' + (.6 + .3 * pu) + ')', 2.4); c.strokeStyle = 'rgba(255,240,180,.95)'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, 48 * Z, 48 * Z * KY, 0, -PI / 2, -PI / 2 + TAU * (b.p / e.m7arm.a.load)); c.stroke(); txt(c, '弩车 · 站上去射穿铁甲', X, Y + 40 * Z, '700 12px ' + FONT, '#ffe9a8', 'center', 3) } }
  /* —— 斩将：单挑的圈（一圈金色的戟光） —— */
  const Du = M.duel; if (Du) { ringAt(c, Du.x, Du.y, Du.r, 'rgba(255,120,60,.08)', 'rgba(255,170,90,' + (.7 + .3 * pu) + ')', 3.4, [16, 8], t * 20); const [X, Y] = W2S(Du.x, Du.y); txt(c, '斩将 · 单挑 ' + Math.ceil(Du.t), X, Y + Du.r * Z * KY + 18, '700 14px ' + FONT, '#ffc090', 'center', 3) }
}
function drawMechTop7(c, G, t) {
  const M = G.m7; if (!M) return; const Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player; let mine = 0;
  /* —— 羽线 / 沉锁：两个人之间一根线（金线要靠拢，青线要分开），中间写还差多少。这两样画在人上面（画在地上会被人挡住） —— */
  for (const T of M.teth) { const A = G.byId[T.a], B = G.byId[T.b]; if (!A || !B) continue; const near = T.mode === 'near', d = dist(A, B), ok = near ? d <= T.ab.near : d >= T.ab.far, col = near ? M7C.gold : M7C.teal, [ax, ay0] = W2S(A.x, A.y), [bx, by0] = W2S(B.x, B.y), ay = ay0 - 34 * Z, by = by0 - 34 * Z;
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(' + col + ',' + (ok ? .5 : .7 + .3 * pu) + ')'; c.lineWidth = (ok ? 2 : 3.4) * Z; c.setLineDash(near ? [] : [10, 7]); c.lineDashOffset = -t * 20;
    c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + (near ? 16 : -16) * Z * Math.sin(t * 4), bx, by); c.stroke(); c.setLineDash([]); c.restore();
    for (const [x, y] of [[ax, ay], [bx, by]]) { c.fillStyle = 'rgba(' + col + ',.95)'; c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x + 5, y); c.lineTo(x, y + 7); c.lineTo(x - 5, y); c.closePath(); c.fill() }
    txt(c, (near ? '靠拢 ' : '分开 ') + Math.ceil(T.t) + (ok ? ' ✓' : ''), (ax + bx) / 2, (ay + by) / 2 - 8, '700 12px ' + FONT, ok ? '#c8ffd0' : near ? '#ffe9a8' : '#a8f0f8', 'center', 3) }
  /* —— 同源（三祝）/ 同游（鳛鳛）：靠得近的两只之间一道青白的光 —— */
  for (const e of M.us) if (e.alive && e.m7link) { const o = G.byId[e.m7link]; if (!o || !o.alive || o.id < e.id && o.m7link === e.id) continue; const [ax, ay0] = W2S(e.x, e.y), [bx, by0] = W2S(o.x, o.y), ay = ay0 - 50 * Z, by = by0 - 50 * Z;
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(170,230,255,' + (.45 + .35 * pu) + ')'; c.lineWidth = 4 * Z; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.4; c.stroke(); c.restore();
    if (e.kind === 'boss') txt(c, '同源 · 拉开！', (ax + bx) / 2, (ay + by) / 2 - 6, '700 13px ' + FONT, '#bfeaff', 'center', 3) }
  /* —— 焚心：身上起火的人脚下一圈火、头上一个火字 —— */
  for (const p of G.party) if (p.alive && p.m7kin) { const [X, Y] = W2S(p.x, p.y), k = Math.min(1, p.m7kin.t / p.m7kin.a.max); for (let i = 0; i < 5; i++) drawFlame(c, X + Math.cos(i * 1.26 + t * 2) * 12 * Z, Y + Math.sin(i * 1.26 + t * 2) * 6 * Z, Z * (.5 + .4 * k), t, i + p.id); txt(c, '焚心 ' + Math.ceil(p.m7kin.a.max - p.m7kin.t), X, Y - 96 * Z, '700 12px ' + FONT, k > .7 ? '#ff7050' : '#ffb080', 'center', 3); LIGHTS.push({ x: X, y: Y - 20 * Z, r: 60 * Z, c: 'fire', a: .3 + .2 * k }) }
  /* —— 首领身上：铁甲（一圈乌铁甲片）、五兵（头上写着现在拿的兵器） —— */
  for (const e of M.us) { if (!e.alive || !e.combat) continue; const [X, Y] = W2S(e.x, e.y);
    if (e.m7arm) { const R = (e.r + 22) * Z, hy = 46 * Z; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * .3, px = X + Math.cos(a) * R, py = Y - hy + Math.sin(a) * R * .5; c.fillStyle = i % 2 ? '#4a4440' : '#3a3430'; c.strokeStyle = M7C.ink; c.lineWidth = 1.2; c.fillRect(px - 6 * Z, py - 9 * Z, 12 * Z, 18 * Z); c.strokeRect(px - 6 * Z, py - 9 * Z, 12 * Z, 18 * Z) } txt(c, '铁甲 ' + Math.ceil(e.m7arm.t) + ' · 只挨一成', X, Y - (uz(e) + 120) * Z, '700 13px ' + FONT, '#d8d0c8', 'center', 3) }
    if (e.m7st) { const st = e.def.m7.find(a => a.k === 'stance'), w = st.list[e.m7st.i], nm = { spear: '矛 · 别站坦克身后', axe: '斧 · 别站它前面', yue: '钺 · 血少的要挨斩' }[w]; txt(c, nm, X, Math.max(104, Y - (uz(e) + 130) * Z), '700 14px ' + FONTS, w === 'yue' ? '#ff9a80' : '#ffe0a0', 'center', 3) } }
  /* —— 大雾：满屏雾，只有指南车那一圈是亮的；车是一辆小木车，车上的木人手指着一个方向 —— */
  const Fg = M.fog; if (Fg) { const [X, Y] = W2S(Fg.x, Fg.y), r = Fg.r * Z, k = Math.min(1, (Fg.dur - Fg.t) / 1.5, Fg.t / 1.5);
    c.save(); c.fillStyle = 'rgba(170,40,40,' + .18 * k + ')'; c.fillRect(0, 0, LW, LH); c.globalCompositeOperation = 'source-over'; const g = c.createRadialGradient(X, Y, r * .8, X, Y, r * 1.25); g.addColorStop(0, 'rgba(20,16,18,0)'); g.addColorStop(1, 'rgba(26,20,22,' + .78 * k + ')'); c.fillStyle = g;
    c.beginPath(); c.rect(0, 0, LW, LH); c.ellipse(X, Y, r * 1.25, r * 1.25 * KY, 0, 0, TAU, true); c.fill('evenodd'); c.beginPath(); c.ellipse(X, Y, r * 1.25, r * 1.25 * KY, 0, 0, TAU); c.fill(); c.restore();
    ringAt(c, Fg.x, Fg.y, Fg.r, null, 'rgba(255,230,160,' + (.5 + .3 * pu) + ')', 2.2, [10, 8], t * 12);
    c.save(); c.translate(X, Y - 14 * Z); c.fillStyle = '#7a5a34'; c.strokeStyle = M7C.ink; c.lineWidth = 1.6; c.fillRect(-18 * Z, -6 * Z, 36 * Z, 12 * Z); c.strokeRect(-18 * Z, -6 * Z, 36 * Z, 12 * Z); for (const sx of [-12, 12]) { c.fillStyle = '#3a2a18'; c.beginPath(); c.arc(sx * Z, 8 * Z, 7 * Z, 0, TAU); c.fill(); c.stroke() }
      c.fillStyle = '#c8a060'; c.fillRect(-3 * Z, -26 * Z, 6 * Z, 20 * Z); c.beginPath(); c.arc(0, -30 * Z, 5 * Z, 0, TAU); c.fill(); c.stroke(); const pa = Fg.an + PI / 2 * Math.sign(Fg.w); c.strokeStyle = '#ffd766'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -22 * Z); c.lineTo(Math.cos(pa) * 18 * Z, -22 * Z + Math.sin(pa) * 9 * Z); c.stroke(); c.restore();
    LIGHTS.push({ x: X, y: Y, r: r * 1.4, c: 'gold', a: .35 }); txt(c, '指南车 · 跟着光走 ' + Math.ceil(Fg.t), X, Y + r * KY + 18, '700 13px ' + FONT, '#ffe9a8', 'center', 3) }
  /* —— 给自己的提示 —— */
  if (P.alive) {
    const R = M.gore; if (R && !R.go) { const e = G.byId[R.s], cat = G.byId[R.c];
      if (cat === P) { mine = 1; m7Mark(c, P, (R.a.still ? '逆潮' : '抵角') + '冲最远的人 · 你去接：跑到离它最远的地方 ' + Math.ceil(R.warn), '#ffd766', 1) }
      else if (e && P.id !== e.target && R.id === P.id) { mine = 1; m7Mark(c, P, '你现在离它最远 · 往它跟前走！' + Math.ceil(R.warn), '#ff8a70', 1) }
      else if (e && cat && m7GoreIn({ x0: e.x, y0: e.y, tx: cat.x, ty: cat.y, a: R.a }, P, e.r)) { mine = 1; m7Mark(c, P, '别站在冲的路上 · 往旁边让', '#ff8a70', 1) } }
    const Ks = M.sink; if (Ks && !mine && m7InSec(Ks, P.x, P.y, P.r)) { mine = 1; m7Mark(c, P, '这块要塌进海里 · 快出来 ' + Math.ceil(Ks.t), '#ff8a70', 1) }
    if (!mine && m7InSea(M, P.x, P.y, -4)) { mine = 1; m7Mark(c, P, '这是海 · 站不上去', '#a8d8f0', 0) }
    const pt = m7Partner(M, P); if (pt && !mine) { const [T, oid] = pt, o = G.byId[oid]; if (o) { mine = 1; m7Mark(c, P, T.mode === 'near' ? '跟' + o.name + '连着金线 · 靠过去 ' + Math.ceil(T.t) : '跟' + o.name + '连着青线 · 离他 ' + T.ab.far + ' 码以外 ' + Math.ceil(T.t), T.mode === 'near' ? '#ffe9a8' : '#a8f0f8', 1) } }
    if (!mine && P.m7kin) { mine = 1; m7Mark(c, P, '你身上起火了 · 等治疗奶回八成就灭', '#ffb080', 1) }
    if (!mine && M.duel && M.duel.id === P.id) { mine = 1; m7Mark(c, P, '单挑 · 撑住 ' + Math.ceil(M.duel.t) + ' 秒', '#ffc090', 1) }
    if (!mine && M.fog && len2(P.x - M.fog.x, P.y - M.fog.y) > M.fog.r) { mine = 1; const lag=M.fog.away?.[P.id]||0; m7Mark(c, P, lag && !M.fog.second ? '快回亮圈 · ' + (8-lag) + '秒后重创全团' : '在雾里掉血 · 进指南车的光', '#ff8a70', 1) }
    if (!mine && M.ram && !M.ram.go && M.ram.c === P.id) { mine = 1; m7Mark(c, P, '你去接触柱 · 站到金圈里', '#ffd766', 1) }
    if (!mine && M.tilt > 0 && M.tiltA) { const e = G.byId[M.tiltS], A = e && m7Arena(G, e); if (A && (P.x - A.cx) * Math.cos(M.tiltDir) + (P.y - A.cy) * Math.sin(M.tiltDir) > A.r - M.tiltA.water - 40) { mine = 1; m7Mark(c, P, '快滑进洪水了 · 往东南走', '#a8d8f0', 1) } }
    for (const b of M.balls) if (!mine && b.by === P.id) { mine = 1; m7Mark(c, P, '去弩车站 ' + 2.5 + ' 秒 · 射穿铁甲', '#ffd766', 1) }
    for (const St of M.stumps) if (!mine && St.by === P.id) { mine = 1; m7Mark(c, P, (St.kind === 'neck' ? '去封断颈' : '去踩住蜕') + ' · 站上去 ' + Math.ceil(St.t), '#ffd766', 1) }

  }
  /* —— 三祝：另两个祝的小血条，放在首领血条下面 —— */
  const B = G.boss, main = B && (B.m7c ? B : B.m7main ? G.byId[B.m7main] : null);
  if (main && main.m7c && B.combat) { const L = m7Council(G, main), w = Math.min(96,khRaidNoteWidth()/L.length - 8), x0 = LW / 2 - (L.length * (w + 8)) / 2 + 4, y = 52 + (B.bc ? 18 : 0) + (HUD.stH || 0);
    L.forEach((u, i) => { const x = x0 + i * (w + 8), fr = u.alive ? u.hp / u.hpMax : 0; rr(c, x, y, w, 15, 3); c.fillStyle = 'rgba(14,13,12,.86)'; c.fill(); c.strokeStyle = u === B ? '#c8a86a' : '#5a4f3c'; c.lineWidth = 1; c.stroke();
      c.fillStyle = !u.alive ? '#3a3430' : u.m7down ? '#3a5a6a' : u.m7link ? '#5a8aa8' : '#a8362a'; c.fillRect(x + 1, y + 1, (w - 2) * fr, 13);
      c.font='600 10.5px '+FONT; c.textAlign='center'; c.fillStyle='#fff5dc'; c.fillText(u.name.split(' · ').pop()+(u.alive?u.m7down?' 下沉':' '+Math.ceil(fr*100)+'%':' 倒下')+(u.m7link?' 同源':''),x+w/2,y+11.5,w-4) }) }
  /* —— 首领血条下面一行：现在在走哪样机制（乙：有状态栏时往下让 HUD.stH） —— */
  if (!B || !B.alive || mine || !B.def.m7) return; let s = '', col = '#ffd766';
  if (B.m7h) { const n = m7HeadN(G, B); s = '九首 · ' + n + ' 个头（它少挨 ' + Math.round((1 - Math.max(B.m7h.a.floor, 1 - B.m7h.a.cut * n)) * 100) + '% 伤害）——先砍头，断颈要有人去封'; col = n >= 4 ? '#ff8a70' : '#c8f0a0' }
  else if (M.chorus) s = '九首齐啸 · 全团要掉血了';
  else if (B.def.m7.some(a => a.k === 'gore')) s = '抵角：副坦跑最远去接，别人别比他远；撼林：躲倒下的树';
  else if (main && main.m7c) s = '同源：两个祝别挨着；先打潮祝、再打腥祝，最后沉祝';
  else if (B.def.m7.some(a => a.k === 'pyre')) s = '熔核：坦克把祝融的脸转向熔核烧掉；焚心：治疗把起火的人奶回八成' + (M.cores.length ? '（地上 ' + M.cores.length + ' 个熔核）' : '');
  else if (B.def.m7.some(a => a.k === 'armor')) s = B.m7arm ? '铁甲 · 十秒内破甲，超时全团受击' : '斩将：圈里的人撑住，坦克接亲卫';
  else if (B.def.m7.some(a => a.k === 'stance')) s = M.fog ? '大雾 · 跟紧指南车，持续掉队八秒会重创全团' : '五兵：矛别站坦克身后、斧别站它前面、钺斩血少的——奶满';
  else if (B.def.m7.some(a => a.k === 'ram')) { const n = M.pillars.filter(q => q.alive).length; s = (B.m7ph || 1) + ' 阶段 · 残柱还剩 ' + n + ' 根' + (M.tilt ? '，天倾：往西北滑 ' + Math.round(M.tilt) + ' 码/秒' : '') + ((B.m7ph || 1) >= 3 ? '，洪荒越来越疼' : ''); col = (B.m7ph || 1) >= 3 ? '#ff9a80' : '#ffd766' }
  else if (B.def.m7.some(a => a.k === 'collapse')) s = '坠海：七成、四成血各塌一块；金线靠拢、青线分开' + (M.sea.length ? '（已经塌了 ' + M.sea.length + ' 块）' : '');
  if (!s || B.m7c && !main) return; c.font = '600 11.5px ' + FONT; const y = (main && main.m7c ? 72 + (B.bc ? 18 : 0) : B.bc || (B.stun > 0 && B.act === 'stag') ? 50 : 32) + (HUD.stH || 0); khRaidNote(c,s,y,col);
}
/* 天倾墟的事件 → 屏幕中间的大字、声音、特效（drainEvents 开头一行转过来，只认 m7 开头的） */
function mech7Events(G, e) {
  if (e.k.charCodeAt(0) !== 109 || e.k.charCodeAt(1) !== 55) return;
  const P = G.player, me = id => id === P.id, nm = id => { const u = G.byId[id]; return u ? (u === P ? '你' : u.name) : '' }, U = G.byId[e.u], role = roleOf(P);
  const an = (name, o) => { if (U && U.alive && U.def.art[0] !== 'human' && typeof anStart === 'function') anStart(G, U, name, o || {}) };      /* 妖物首领的动作（己的 41_anim.js）；人形的读条动作内核自己有 */
  switch (e.k) {
    case 'm7gore': if (U && U.mob === 'tq_xiqu') an('刨地', { W: e.warn, tid: G.m7 && G.m7.gore ? G.m7.gore.id : 0 }); else an('蓄力', { W: e.warn }); /* 犀渠：低头刨地（甲的 41b_anim2.js） */ if (e.boss) { banner(me(e.c) ? '你去接' + (e.still ? '逆潮' : '抵角') + '——跑到离它最远的地方！' : (e.still ? '逆潮' : '抵角') + '——它要冲最远的人：' + (e.c ? nm(e.c) + '去接，' : '') + '别人别比他远、别站在中间！', '#ffe9a8', 3); sfx('growl', .9) } break;
    case 'm7goreHit': an('冲撞', { W: .4 }); sfx('smash', e.boss ? 1 : .5); FX.shake = Math.max(FX.shake, e.boss ? 6 : 3); if (e.boss) { if (!e.tank) banner((me(e.t) ? '你' : nm(e.t)) + '离它最远——没坦克接住，挨了重的', '#ff5a48', 2.2); else if (e.n) toast('冲的路上有 ' + e.n + ' 个人挨了一下', 'goreHit'); else toast(nm(e.t) + ' 接住了', 'goreHit') } break;
    case 'm7lanes': an(U && U.mob === 'tq_jufu' ? '投掷' : '砸地', { W: .5 }); if (e.boss) { banner(e.n === '腥雨' ? '腥雨——几道腥雨从场边扫进来：看地上躲开！' : '撼林——场边的大树朝里倒了：看地上的倒影躲开！', '#e8d0a0', 2.4); sfx('quake', .8); FX.shake = Math.max(FX.shake, 4) } break;
    case 'm7sink': an(U && U.mob === 'tq_kunpeng' ? '猛扇' : '振翅', { W: .5 }); banner(e.n + '——这块地要塌进北冥海了：' + Math.round(e.t) + ' 秒内出来！', '#ff9a80', 3.2); sfx('quake', 1); FX.shake = Math.max(FX.shake, 5); break;
    case 'm7sunk': {
      sfx('smash', 1); FX.shake = Math.max(FX.shake, 8); FX.flash = .2; FX.flashC = '120,170,220';
      const steps=G.m7?.kunSteps;
      if(U?.mob==='tq_kunpeng'&&steps&&!khMountOwned(CH,'jukun')&&(CH?.khKunScales||0)<KH_KUN_COST){
        const note=steps<0?'回响消散':steps===1?'北冥回响 1/2':'北冥回响 2/2 · 活着击败鲲鹏';
        toast((e.n?e.n+' 人坠海 · ':'')+note,'sunk');
      }else toast(e.n?e.n+' 个人没出来，掉进海里了':'塌下去了——那块站不上去了', 'sunk');
      break;
    }
    case 'm7teth': { an('甩羽', { W: .3 }); const i = e.ids.indexOf(P.id), near = e.mode === 'near', pal = i >= 0 ? e.ids[i % 2 ? i - 1 : i + 1] : 0;
      if (i >= 0 && pal) banner(near ? (e.boss && U && U.mob === 'tq_chen' ? '沉锁' : '比翼') + '——你跟' + nm(pal) + '连上了金线：靠到一起！' : '分飞——你跟' + nm(pal) + '连上了青线：分开跑，离远点！', near ? '#ffe9a8' : '#a8f0f8', 3.2);
      else if (e.boss) toast((near ? '金线（靠拢）：' : '青线（分开）：') + e.ids.map(nm).join('、'), 'teth'); sfx('holy', .5) } break;
    case 'm7tethHit': if (me(e.a) || me(e.b)) { banner(e.mode === 'near' ? '没靠到一起——线勒紧了' : '没分开——线一绷，晕了', '#ff5a48', 2.2); FX.flash = .25; FX.flashC = '255,80,40' } sfx('smash', .5); break;
    case 'm7tethOk': if (me(e.a) || me(e.b)) toast('线断了，没事', 'tethOk'); break;
    case 'm7head': { const h = G.byId[e.h]; if (h) burst(h.x, h.y, 10, 16, 'rgba(120,180,80,.9)', 120, 5, .5, 80) } break;
    case 'm7grow': an('嗥叫', { W: .3 }); toast('相柳又长出一个头', 'grow'); sfx('growl', .6); break;
    case 'm7cut': burst(e.x, e.y, 20, 22, 'red', 160, 6, .6, 100); if (role !== 'heal' && P.alive) toast('砍掉一个头——断颈要有人去站着封住', 'cut'); sfx('smash', .6); break;
    case 'm7sealOk': ring(e.x, e.y, 10, 90, .45, M7C.gold, 6); burst(e.x, e.y, 10, 18, 'gold', 120, 5, .5, 80); sfx('holy', .6); if (me(e.by)) toast(e.kind === 'neck' ? '断颈封住了' : '蜕踩碎了', 'seal'); break;
    case 'm7regrow': an('咆哮', { W: .3 }); banner('断颈没人封——长出 ' + e.n + ' 个头！', '#ff8a70', 2.6); sfx('roar', .9); burst(e.x, e.y, 20, 30, 'rgba(120,180,80,.9)', 160, 6, .6, 100); break;
    case 'm7slough': toast('化蛇蜕了一层皮——踩住它，不然又爬出来', 'slough'); break;
    case 'm7revive': burst(e.x, e.y, 20, 20, 'rgba(160,200,90,.9)', 140, 5, .5, 80); toast('蜕没人踩——又爬出来一条', 'revive'); break;
    case 'm7chorus': an(U && U.mob === 'tq_xiangliu' ? '齐啸' : '咆哮', { W: e.warn }); banner('九首齐啸——' + (e.h ? e.h + ' 个头一起叫，全团要掉血' : '没剩几个头，叫得也没劲') + (role === 'heal' ? '，治疗先顶上' : ''), '#ffb080', 2.8); sfx('roar', 1); break;
    case 'm7chorusHit': FX.shake = Math.max(FX.shake, 3 + e.h); FX.flash = Math.max(FX.flash, .1 + e.h * .04); FX.flashC = '150,200,90'; if (U) ring(U.x, U.y, 40, 520, .5, '150,210,100', 6); sfx('smash', .7); break;
    case 'm7down': banner('沉祝沉进水里了——打倒另两个祝它才真的倒下', '#a8d8f0', 3); sfx('ice', .8); break;
    case 'm7inherit': { const h = G.byId[e.to]; banner('承咒——' + (U ? U.name.split(' · ').pop() : '') + '倒了，' + (h ? h.name.split(' · ').pop() : '') + '接过了「' + e.n + '」，剩下的更凶了', '#c8b0ff', 3.2); sfx('roar', .8); if (h) burst(h.x, h.y, 50, 30, 'rgba(190,160,255,.9)', 160, 6, .6, 120) } break;
    case 'm7inheritS': toast('祝从倒了一个，剩下的更凶了', 'inh'); break;
    case 'm7gear': feed(G.dg.n+'队友按你的 14 栏平均装等调整 · ' + e.il + (e.il < G.dg.gearIl + 2 ? (G.dgId==='night'?'（建议先去天倾墟提升装备）':'（建议先去幽都狱提升装备）') : ''), e.il < G.dg.gearIl + 2 ? '#ff9a80' : '#c8ffd0'); break;
    case 'm7pyre': an('咆哮', { W: .4 }); banner('熔核——地上冒出 ' + e.n + ' 个熔核：坦克把祝融的脸转过去，让它的火烧掉！', '#ffb080', 3); sfx('fire', 1); break;
    case 'm7breath': an('喷吐', { W: .9 }); sfx('fire', .6); break;
    case 'm7coreOk': burst(e.x, e.y, 20, 26, 'fire', 160, 6, .6, 100); ring(e.x, e.y, 10, 90, .4, '255,170,80', 6); sfx('smash', .5); toast('烧掉一个熔核', 'coreOk'); break;
    case 'm7coreBoom': banner('熔核炸了——祝融更凶了', '#ff5a48', 2.4); sfx('boom', 1); FX.shake = Math.max(FX.shake, 8); FX.flash = .4; FX.flashC = '255,120,40'; ring(e.x, e.y, 20, 600, .6, '255,120,40', 10); break;
    case 'm7kindle': an('甩尾', { W: .3 }); { const i = e.ids.indexOf(P.id); if (i >= 0) banner((e.n || '焚心') + '——你身上起火了：等治疗奶回八成就灭', '#ffb080', 2.6); else if (e.boss) toast('焚心：' + e.ids.map(nm).join('、') + (role === 'heal' ? ' 身上起火了——奶回八成' : ' 身上起火了'), 'kindle') } sfx('fire', .6); break;
    case 'm7kindleOff': if (me(e.t)) toast('火灭了', 'kinOff'); break;
    case 'm7kindleBoom': { const u = G.byId[e.t]; if (u) { burst(u.x, u.y, 30, 20, 'fire', 160, 6, .5, 80); ftext(u.x, u.y, 96, '炸！', '#ff7050', 15, { vx: 0 }) } if (me(e.t)) banner('焚心没灭——炸了', '#ff5a48', 2) } sfx('boom', .6); break;
    case 'm7armor': banner('铁甲 · 十秒内站上弩车破甲', '#e0d8c8', 3); sfx('clang', 1); break;
    case 'm7ballista': if (U) { ring(U.x, U.y, 20, 160, .4, M7C.gold, 8); burst(U.x, U.y, 50, 30, 'rgba(220,220,210,.9)', 200, 6, .6, 120) } banner('弩车射穿了铁甲——它晕了，全力打！', '#ffd766', 2.6); sfx('smash', 1); FX.shake = Math.max(FX.shake, 6); break;
    case 'm7armorEnd': banner('铁甲没射穿——叛将更凶了', '#ff8a70', 2.2); sfx('roar', .8); break;
    case 'm7duel': banner(me(e.t) ? '斩将——叛将把你拉进圈里单挑：撑住 ' + e.dur + ' 秒！' : '斩将——' + nm(e.t) + '被拉进圈里单挑，亲卫冲出来了：坦克接住！', '#ffc090', 3); sfx('roar', 1); break;
    case 'm7duelEnd': if (e.lost) banner('单挑输了——叛将更凶了', '#ff5a48', 2.4); else toast(nm(e.t) + ' 撑过了单挑', 'duel'); break;
    case 'm7stance': an('捶胸', { W: .4 }); banner({ spear: '蚩尤换了矛——别站在坦克身后', axe: '蚩尤换了斧——别站在它前面', yue: '蚩尤换了钺——血最少的人要挨斩，奶满' }[e.w], '#ffe0a0', 2.4); sfx('clang', .9); break;
    case 'm7poke': an(e.w === 'spear' ? '跃扑' : '横扫', { W: .5 }); break;
    case 'm7chop': an('砸地', { W: .3 }); { const u = G.byId[e.t]; if (u) ftext(u.x, u.y, 96, '斩！', '#ff7050', 15, { vx: 0 }) } if (me(e.t)) toast('你血最少——挨了一钺', 'chop'); sfx('smash', .7); break;
    case 'm7fog': an('咆哮', { W: .5 }); banner('大雾——满场大雾：跟着指南车走，只有车边亮的地方不掉血！', '#ffe9a8', 3); sfx('alarm', .6); break;
    case 'm7fogEnd': toast('雾散了', 'fog'); break;
    case 'm7ram': an('蓄力', { W: e.t }); banner(me(e.c) ? '触柱——你去接：站到金圈里挡在柱子前面！' : '触柱——共工要撞柱子：' + (e.c ? nm(e.c) + '去挡，' : '') + '别站在它冲的路上！', '#ffe9a8', 3); sfx('growl', 1); break;
    case 'm7ramBlock': an('冲撞', { W: .4 }); sfx('smash', 1); FX.shake = Math.max(FX.shake, 7); toast(nm(e.t) + ' 挡住了——柱子还立着', 'ram'); break;
    case 'm7ramBreak': an('冲撞', { W: .4 }); banner('柱子断了——天又往西北倾了一截' + (e.n ? '（还剩 ' + e.n + ' 根）' : ''), '#a8d8f0', 2.8); sfx('quake', 1); FX.shake = Math.max(FX.shake, 10); burst(e.x, e.y, 40, 40, 'rgba(160,120,90,.9)', 220, 8, .8, 140); break;
    case 'm7phase': an('咆哮', { W: e.t }); banner('共工仰天长啸——' + e.n + '！', '#a8d8f0', 3); sfx('roar', 1); FX.shake = Math.max(FX.shake, 6); break;
    case 'm7roar': FX.flash = .3; FX.flashC = '120,170,220'; FX.shake = Math.max(FX.shake, 8); if (U) ring(U.x, U.y, 30, 700, .7, '150,200,240', 10); break;
    case 'm7ramp': FX.flash = Math.max(FX.flash, .12); FX.flashC = '80,140,200'; toast('洪荒 · ' + e.pct + '%', 'ramp'); break;
    case 'm7flood': if (me(e.t)) toast('泡在洪水里——往东南走', 'flood'); break;
    case 'm7enrage': FX.flash = Math.max(FX.flash, .25); FX.flashC = '255,60,30'; FX.shake = Math.max(FX.shake, 4); break;
  }
}
/* 选副本：第二个团本要打倒过幽都狱最后一个首领，或者平均装等到 need.il。能进返回空串 */
function raidNeedWhy(id) {
  const D = DUNGEON[id], N = D && D.need; if (!N || !DUNGEON[N.dg]) return ''; const S = DUNGEON[N.dg].stages, last = S[S.length - 1].boss;
  if (CH.dg[last] > 0 || charStats(CH).il >= N.il) return ''; return '打倒' + MOB[last].n.split(' · ').pop() + '或装等 ' + N.il;
}

/* 永夜王庭。引光的图形、角色与计时完全读取战斗快照。
   地面位于危险区之下，前景只补与动作有关的轮廓。图形以脚点为准。 */
const nightOverlay = (()=>{
  const sun='#ffe185', pale='#fff3c1', ice='#a3e2f5', mint='#aff2b1', ink='#20191c', danger='#ff987a';
  const glyphs = new Map();
  function rune(c,d,color,w=0,stroke=ink){
    let p=glyphs.get(d);
    if(!p){p=new Path2D(d);glyphs.set(d,p)}
    if(color){c.fillStyle=color;c.fill(p)}
    if(w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function gem(c,x,y,s,col,w=1) {
    c.beginPath();c.moveTo(x,y-1.25*s);c.lineTo(x+s,y);c.lineTo(x,y+1.25*s);c.lineTo(x-s,y);c.closePath();
    c.fillStyle=col;c.fill();c.lineWidth=w;c.strokeStyle=ink;c.stroke();
  }
  function arc(c,x,y,r,col,w=1,q=1,fill='') {
    if(!(r>0&&q>0))return;
    c.beginPath();
    if(q>=1)c.ellipse(x,y,r,r*KY,0,0,TAU);
    else c.ellipse(x,y,r,r*KY,0,-PI/2,-PI/2+TAU*q);
    if(fill){c.fillStyle=fill;c.fill()}
    if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  }
  function flare(c,x,y,d,col){
    c.save();c.translate(x,y);c.scale(d,d);
    rune(c,'M0 -12L2 -4L7 -7L4 -2L11 0L4 2L7 7L2 4L0 12L-2 4L-7 7L-4 2L-11 0L-4 -2L-7 -7L-2 -4Z',col,1.4);
    gem(c,0,0,3.2,'#fffbd6');c.restore();
  }
  function route(c,x,y,xx,yy,col,on,t){
    if(Math.abs(x-xx)+Math.abs(y-yy)<2)return;
    c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);
    c.lineWidth=on?6:4;c.strokeStyle=on?'rgba(247,184,87,.43)':'rgba(27,17,25,.58)';c.stroke();
    if(!on){c.setLineDash([8,6]);c.lineDashOffset=-t*23}
    c.lineWidth=on?2.6:1.9;c.strokeStyle=col;c.stroke();c.setLineDash([]);
    if(!FX.low&&on){const k=(t*1.6)%1;gem(c,lerp(x,xx,k),lerp(y,yy,k),3,pale)}
  }
  function symbol(c,m,t,g){
    const P=g.player;
    switch(m.kind){
      case 'echo': {
        // 活的镜像与本体共用动作相位，镜面镀银。节能档绘制影形。
        rune(c,'M0 -84Q22 -77 23 -49L22 -9L0 0L-22 -9L-23 -49Q-22 -77 0 -84Z','#1d3049c4',2,ice);
        if(!FX.low){
          c.save();c.globalAlpha*=.55;
          drawHuman(c,0,-7,heroLook(P),{s:.86,dir:-(rs(P).dir||1),t,walk:P.walk,mv:rs(P).mv||0,act:P.act,at:P.actT,noShadow:true});
          c.restore()
        }else{
          rune(c,'M-14 -14L-11 -37L-6 -42L-10 -51L-6 -60L5 -62L10 -53L6 -43L13 -34L16 -13L0 -9Z','#85c9d7');
        }
        rune(c,'M-18 -37L12 -69L14 -66L-18 -25Z M-12 -19L19 -55L18 -48Z','#e1fbff66');
        break
      }
      case 'trap':
        rune(c,'M-11 0L-6 -6L-4 -17L-8 -20L-10 -34L0 -42L10 -34L8 -20L4 -17L6 -6L11 0L0 3Z','#47424b',2.1);
        rune(c,'M-7 -31L0 -36L0 -21L-5 -23Z M3 -34L7 -31L5 -23L3 -21Z',m.active?sun:'#70bdd1');
        rune(c,'M-6 -6L0 -8L6 -6L3 -3L-8 -2Z M-8 -19L0 -17L8 -19L0 -15Z','#b69a75');
        break;
      case 'wall':
        rune(c,'M-27 -3L-27 -20L-18 -19L-15 -28L-4 -28L3 -19L8 -24L18 -26L17 -13L25 -16L25 0L3 4Z','#4e4953',2.5);
        rune(c,'M-25 -18L-17 -16L-13 -25L-6 -25L-4 -18L-13 -11L-25 -11Z M4 -15L10 -22L15 -23L13 -10L3 -9Z M-8 -8L10 -7L8 -1L-9 -1Z','#887b70');
        rune(c,'M-26 -20L-17 -18L-14 -28L-4 -28L-5 -24L-13 -24L-16 -15Z M6 -20L10 -24L17 -26L11 -20Z',pale);
        break;
      case 'note':
        rune(c,'M-15 -3L-15 -27Q-15 -42 0 -50Q15 -42 15 -27L15 -3Z','#322f42',2.3);
        rune(c,'M-11 -6L-11 -26L-2 -17L-2 -6Z M11 -6L11 -26L2 -17L2 -6Z M-11 -31L-2 -43L-2 -24Z M11 -31L2 -43L2 -24Z',m.active?'#8ed8e4':'#705979',1.1);
        rune(c,'M0 -36L6 -28L0 -21L-6 -28Z',m.active?pale:'#bf8665',1.6);break;
      case 'crown':
        c.translate(0,-27+Math.sin(t*4)*2);
        rune(c,'M-22 -18L-10 -9L0 -25L10 -9L22 -18L16 3L0 8L-16 3Z','#92723e',2.3);
        rune(c,'M-17 -11L-8 -4L0 -19L8 -4L17 -11L15 -4L0 3L-15 -4Z M-14 0L0 4L14 0L11 3L0 6Z',pale);
        gem(c,0,-6,5,'#c777ed',1.7);break;
    }
  }
  function fault(c,m,g,t,x,y,r){
    if(m.kind==='scar'){
      const hh=(g.byId[g.night.b]?.arena?.r||480)*KY*VIEW.z;
      const half=14*VIEW.z;
      c.fillStyle='#120f20dc';c.fillRect(x-half,y-hh,2*half,2*hh);
      for(const side of [-1,1]){
        c.beginPath();c.moveTo(x+side*half,y-hh);
        for(let i=1;i<=32;i++)c.lineTo(x+side*half*(i%2?.62:1),y-hh+i*hh/16);
        c.lineWidth=2;c.strokeStyle='#bc8a77';c.stroke();
      }
      return;
    }
    arc(c,x,y,r,'#ef6243',1.9,1,'rgba(113,27,28,.57)');
    c.setLineDash([6,5]);arc(c,x,y,r*.86,danger,1.5);c.setLineDash([]);
    const d=Math.min(9,r*.5);c.beginPath();
    c.moveTo(x-d,y-d*.6);c.lineTo(x+d,y+d*.6);c.moveTo(x+d,y-d*.6);c.lineTo(x-d,y+d*.6);
    c.strokeStyle=danger;c.lineWidth=2.8;c.stroke();
  }
  function ground(c,g,t){
    const n=g.night, z=VIEW.z;
    if(!n?.marks||!g.boss?.alive||!n.marks.length&&!n.lines?.length)return;
    c.save();c.lineJoin='round';
    if(n.lines)for(const a of n.lines){
      const [x,y]=W2S(a.x,a.y), [ex,ey]=W2S(a.ex,a.ey);
      route(c,x,y,ex,ey,a.col||sun,a.solid,t);
    }
    for(const m of n.marks){
      const [x,y]=W2S(m.x,m.y), r=(m.r||30)*z;
      if(m.kind==='hazard'||m.kind==='scar'){fault(c,m,g,t,x,y,r);continue}
      if(m.kind==='coffin'||m.kind==='crown')continue;
      const on=m.active, me=m.by===g.player.id;
      const color=on?(me||!m.by?sun:ice):'#9e94ab';
      arc(c,x,y,r,ink,4.5,1,on?me?'#e4a52b48':'#82767f45':'#25243a62');
      arc(c,x,y,r,color,on?2.4:1.4);
      if(on) {
        if(!FX.low){
          const h=Math.min(r,40),dx=r*.36;
          c.fillStyle=me?'rgba(255,215,108,.15)':'rgba(164,213,247,.12)';
          c.beginPath();c.moveTo(x-r*.74,y);c.lineTo(x-dx,y-h);c.lineTo(x+dx,y-h);c.lineTo(x+r*.74,y);c.closePath();c.fill();
          LIGHTS.push({x,y,r:r*1.42,c:color===ice?'cyan':'gold',a:.2})
        }
        c.setLineDash([4,5]);c.lineDashOffset=-t*10;arc(c,x,y,r*.8,color,1.15);c.setLineDash([]);
        if(m.kind==='light')flare(c,x,y,.85,color);
      }
      if(m.kind!=='echo'){
        c.save();c.translate(x,y);const s=clamp(z,.62,1);c.scale(s,s);
        symbol(c,m,t,g);c.restore()
      }
    }
    c.restore()
  }
  // 墙体、龙翼或大型模型挡住地上的圈时，前景仍留下指向和进度。
  function pointer(c,a,b,z,t){
    const [x,y]=W2S(a.x,a.y),[xx,yy]=W2S(b.x,b.y);
    const dx=xx-x,dy=yy-y,d=Math.hypot(dx,dy);
    if(d<=16||Math.hypot(a.x-b.x,a.y-b.y)<b.r)return;
    const q=Math.min(d*.57,Math.max(25,40*z)+2*Math.cos(t*9));
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));c.translate(q,0);
    rune(c,'M-7 -6L4 0L-7 6L-3 0Z',sun,1.7);
    if(d>85){c.translate(10,0);rune(c,'M-7 -6L4 0L-7 6L-3 0Z',pale,1.7)}
    c.restore();
  }
  function petals(c,x,y,t,z){
    // 真棺的花瓣逆风升起。保持纵向羽流，避免覆盖点选位置。
    const count=FX.low?4:7;
    for(let j=0;j<count;j++){
      const k=(t*.82+j/count)%1;
      c.save();
      c.translate(x+(Math.sin(k*6.3+j*7)*8+(j%2?14:-14))*z,y-(22+k*60)*z);
      c.rotate(j*.8+k*4);
      rune(c,'M0 4Q-8 0 -2 -5L1 -4L4 -5Q6 1 0 4Z',j%2?'#ff839a':'#ff5268',1,'#54142a');
      c.restore()
    }
    c.save();c.translate(x,y-63*z);
    rune(c,'M-5 3L0 -5L5 3L0 0Z','#ffb6c0',1.4);c.restore()
  }
  // 数字保留在窗顶。即使脚下彩窗被读条挡住，也看得清第三扇的位置。
  function notes(c,m,x,y,z,p){
    const index=m.title==='一'?1:m.title==='二'?2:m.title==='三'?3:0;
    if(!index)return;
    const mine=m.by===p.id, col=m.done?mint:mine?sun:m.active?ice:'#b5a9c8';
    const h=Math.max(42,62*z);
    y-=h;
    c.beginPath();c.arc(x,y,9,0,TAU);c.fillStyle='#17161c';c.fill();
    c.strokeStyle=col;c.lineWidth=m.active?2:1;c.stroke();
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font='700 12px '+FONTN;
    c.fillText(index,x,y);
  }
  function top(c,g,t){
    const n=g.night,p=g.player,z=VIEW.z;
    if(!n?.marks?.length||!g.boss?.alive)return;
    c.save();c.lineJoin='round';let guided=false,wall=null;
    for(const m of n.marks){
      const [x,y]=W2S(m.x,m.y);
      if(m.kind==='coffin'){petals(c,x,y,t,Math.max(.7,z));continue}
      if(m.kind==='note')notes(c,m,x,y,z,p);
      if(m.kind==='hazard'||m.kind==='scar'||!m.active)continue;
      if(m.kind==='crown'||m.kind==='echo'){
        c.save();c.translate(x,m.kind==='crown'?y-52*z:y);const s=clamp(z,.62,1);c.scale(s,s);
        if(m.kind==='echo')c.globalAlpha=.87;
        symbol(c,m,t,g);c.restore();continue
      }
      if(m.kind==='wall'&&(!wall||dist(m,p)<dist(wall,p)))wall=m;
      const me=m.by===p.id||!m.by, col=me?sun:ice,r=(m.r||30)*z;
      if(me && !guided && p.alive && !m.done && (m.kind==='light'||m.kind==='note'||m.kind==='head')){
        pointer(c,p,m,z,t);guided=true;
      }
      if(m.kind==='note'){
        const dt=clamp((m.until-g.t)/Math.max(.1,m.until-(m.at||m.t0)),0,1);
        arc(c,x,y,r*(1+dt*.7),'#f5fbff',1.5)
      }
      if(m.kind==='head'){
        c.save();c.translate(x,y-57*z+2*Math.sin(t*6));
        rune(c,'M-10 -8L0 -4L10 -8L0 4Z',sun,1.9);c.restore()
      }
      if(m.kind==='light'||m.kind==='note'||m.kind==='head'||m.kind==='wall'){
        c.globalAlpha=.8;
        arc(c,x,y,r,ink,3.3);
        arc(c,x,y,r,col,1.7);
        c.globalAlpha=1;
        gem(c,x-r,y,3.5,col);gem(c,x+r,y,3.5,col);
        if(m.hold>0){arc(c,x,y,r+4,ink,5);arc(c,x,y,r+4,mint,3.4,m.hold)}
        if(me && !m.hold && m.kind!=='head' && m.kind!=='note'){
          let fy=y-r*KY-5-Math.sin(t*4)*1.8;
          const v=HUD.vitals;
          if(v&&x>=v.x&&x<=v.x+v.w&&fy>v.y-55){
            c.beginPath();c.moveTo(x,fy);c.lineTo(x,v.y-55);c.lineWidth=1.4;c.strokeStyle=col;c.stroke();
            fy=v.y-55
          }
          flare(c,x,fy,.63,col)
        }
      }
    }
    if(wall&&!guided&&p.alive)pointer(c,p,wall,z,t);
    c.restore()
  }
  function gated(n,b){
    return n.type==='nt_dragon'&&n.stage<3&&b.hp<=ntFloor(n,b)
  }
  function active(g){
    const n=g.night,b=g.boss;
    return !!(n&&b?.alive&&b.combat&&(!n.b||b.id===n.b)&&g.state==='play'&&!g.khDuty?.warned&&!g.khDuty?.wave&&
             (n.goal||n.final>g.t||n.stage===4||n.shock>0||n.title&&n.until>g.t||
               (n.weak>g.t||n.armor>0||gated(n,b))&&!(g.khNotice?.until>g.t)));
  }
  function actor(c,g,n){
    let u=n.lightId||0;
    if(!u)for(const m of n.marks||[]){
      if(!m.by||!m.active||m.kind!=='light'&&m.kind!=='note')continue;
      if(m.by===g.player.id){u=m.by;break}
      if(!u)u=m.by;
    }
    if(!u)return;
    const i=g.party.findIndex(p=>p.id===u),f=HUD.frames[i];
    if(!f||!g.party[i].alive)return;
    rr(c,f.x-1,f.y-1,f.w+2,f.h+2,3);c.lineWidth=1.65;c.strokeStyle=sun;c.stroke();
    const side=i<5?-1:1;
    gem(c,f.x+(side>0?f.w:0),f.y+f.h/2,3.5,sun);
  }
  function hud(c,g,t){
    if(!active(g)||HUD.mapBig)return;
    const n=g.night,b=g.boss,P=g.player,final=n.stage===3&&n.final>g.t,split=n.stage===2&&n.split;
    let y=31+(HUD.stH||0)+(b.bc||b.stun>0&&b.act==='stag'?19:0);
    const shock=n.shock>0, lock=!n.goal&&gated(n,b);
    const open=!final&&!n.goal&&!lock&&!shock&&n.weak>g.t&&!(n.armor>0);
    const until=shock?n.shockAt:n.until>g.t?n.until:open?n.weak:0, remain=until?until-g.t:0;
    if(FX.banner&&y>42)y=97;
    // 逻辑时钟分帧累加，整数边界消除浮点尾差，避免首帧多出一秒。
    const finalLeft=final?Math.max(1,Math.ceil(n.final-g.t-1e-6)):0;
    const timer=remain>0?(remain>9.95?Math.ceil(remain-1e-6):Math.max(.1,remain).toFixed(1))+'秒':'';
    const warn=shock||!open&&remain>0&&remain<1.6||final&&n.final-g.t<3,good=open||n.success>0&&g.t-n.success<1.15&&!(n.fail>n.success);
    const bad=n.fail>0&&g.t-n.fail<1.5&&!(n.success>n.fail);
    const color=bad||warn?danger:good?mint:sun;
    const wing=split?(split[1].includes(P.id)?'左翼':'右翼'):'';
    const left=final?('晨光 '+n.lights+'/4 · '+finalLeft+'秒'):
      n.type==='nt_dragon'&&n.stage===1&&!shock?'颚鳞 '+Math.min(2,n.shards)+'/2':wing;
    let msg=n.goal;
    if(shock)msg='连击剩 '+n.shock+' 次 · 开减伤';
    else if(!msg){
      if(final)msg=b.hp>Math.ceil(b.hpMax*.1)?'压到一成血量':n.lights<4?'准备接光':'等龙心暴露';
      else if(lock)msg=n.stage===1?'黑龙免伤 · 准备破鳞':'黑龙免伤 · 双索折翼';
      else if(n.armor>0)msg='击破王冠护盾 · '+Math.ceil(n.armor);
      else msg=open?'破绽 · 抓紧爆发':n.title||'击碎龙心'
    }
    c.save();c.textBaseline='middle';c.lineJoin='round';
    actor(c,g,n);
    c.font='700 12.5px '+FONT;
    const limit=Math.max(140,Math.min(407,LW-2*(SAFE.l+145),2*(HUD.map.x-LW*.5-5)));
    let label=left;
    const tw=timer?39:0,natural=c.measureText(msg).width;
    if(final&&natural+113+tw>limit)label=n.lights+'/4 · '+finalLeft+'秒';
    const lw=label?Math.ceil(c.measureText(label).width)+10:0;
    const star=label||natural+tw+40>limit?0:18;
    const width=Math.min(limit,Math.ceil(natural+tw+lw+star+22)),x=(LW-width)/2;
    rr(c,x,y,width,21,4);c.fillStyle='rgba(18,16,21,.92)';c.fill();c.lineWidth=1;c.strokeStyle=warn?'#d07a55':'#846549';c.stroke();
    if(left){
      c.textAlign='left';c.fillStyle=final?pale:ice;c.font='700 11px '+FONT;
      c.fillText(label,x+7,y+10.5,lw-9);c.fillStyle='#765b43';c.fillRect(x+lw+1,y+5,1,11);
    }else if(star)flare(c,x+14,y+10.5,.62,color);
    c.fillStyle=color;c.textAlign='center';c.font='700 12.5px '+FONT;
    const sx=x+lw+star+8, sw=width-lw-star-tw-16;
    c.fillText(msg,sx+sw/2,y+10.5,sw);
    if(timer){
      c.textAlign='right';c.fillStyle=warn?'#ff9273':'#fff4dc';c.font='700 12px '+FONT;
      c.fillText(timer,x+width-6,y+10.5,tw-2)
    }
    if(final){
      const q=(width-12)/4;
      for(let i=0;i<4;i++){c.fillStyle=i<n.lights?sun:'#7c796e';c.fillRect(x+3+i*(q+2),y+19,q,2)}
    }
    c.restore()
  }
  return {ground,top,hud,active}
})();
function drawNightGround(c,G,t){
  nightOverlay.ground(c,G,t);
  const n=G.night,j=n?.cast,b=G.boss;
  if(!j||!b?.alive)return;
  if(j.kind==='stone'||j.kind==='wolf')ntBridgeDraw(c,G,n,j,b);
  if(j.kind==='wing'||j.kind==='breath')ntGaleDraw(c,G,n,j,b);
}
function drawNightTop(c,G,t){
  nightOverlay.top(c,G,t);
  const n=G.night,j=n?.cast,b=G.boss;
  if(!j||!b?.alive||HUD.mapBig)return;
  c.save();
  switch(j.kind){
    case 'stone':case 'wolf':ntBridgeTop(c,G,n,j,b);break;
    case 'coffin':case 'witch':ntManorDraw(c,G,n,j,b);break;
    case 'horse':case 'note':ntChapelDraw(c,G,n,j,b);break;
    case 'king':ntEdictDraw(c,G,j);break;
    case 'scale':ntBallistaDraw(c,G,j);break;
  }
  c.restore();
}
function drawNightHud(c,G,t){nightOverlay.hud(c,G,t)}
function nightHasGoal(G){return nightOverlay.active(G)}

