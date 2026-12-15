/* ================= 第二个团本「天倾墟」的机制画面（首领的机制（七），内核在 23_mech7.js；帮手「寅」） =================
   地上的在 drawMech7（抵角的那条线和去接的坦克脚下的金圈、坠海塌掉的海和要塌的那块、撼林倒下来的树影、相柳的蛇颈和断颈、化蛇的蜕、潮祝的石台），
   头顶和身上的在 drawMechTop7（羽线、同源的连线、给自己的提示、首领血条下面一行状态、三祝另两个的小血条），大字和声音在 mech7Events。
   挂进 40_render.js 的是三行：drawMech、drawMechTop 末尾各一行，drainEvents 开头一行。画画可以用 Math.*（不进内核）。
   人形首领的长相（LOOK.tq_*）也在这儿：用 29_fig.js 现成的身量和行头，换一身配色。 */
{ const re = (race, cls, tier, col) => { const L = FIG.look(race, cls, tier); L.O = Object.assign({}, L.O, col); return L };
  LOOK.tq_chen = re('kuafu', 'e_mag', 2, { c1: '#1c2836', c2: '#34587a', c3: '#a8d0dc', cape: '#101a26', fx: 'arcane' });      // 沉祝：夸父的身量，方士的冠和拂尘，一身墨蓝、潮银的边
  LOOK.tq_xing = re('cultist', 'hpriest', 2, { c1: '#26341e', c2: '#16200f', c3: '#b8e070', cape: '#1a2614' });                  // 腥祝：苍白的皮、发亮的眼，尖帽长袍，腥绿
  LOOK.tq_chao = re('zhong', 'e_pri', 2, { c1: '#d4e2de', c2: '#24646c', c3: '#7fd8e0', cape: '#1a4a52' });                       // 潮祝：巫祝的鹿角冠和铃，青白的袍子、潮青的边
  LOOK.tq_cong = re('cultist', 'acolyte', 0, { c1: '#22304a', c2: '#141c2c', c3: '#7fc8e8', cape: '#1c2840' }) }                // 祝从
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
  /* —— 给自己的提示 —— */
  if (P.alive) {
    const R = M.gore; if (R && !R.go) { const e = G.byId[R.s], cat = G.byId[R.c];
      if (cat === P) { mine = 1; m7Mark(c, P, (R.a.still ? '逆潮' : '抵角') + '冲最远的人 · 你去接：跑到离它最远的地方 ' + Math.ceil(R.warn), '#ffd766', 1) }
      else if (e && P.id !== e.target && R.id === P.id) { mine = 1; m7Mark(c, P, '你现在离它最远 · 往它跟前走！' + Math.ceil(R.warn), '#ff8a70', 1) }
      else if (e && cat && m7GoreIn({ x0: e.x, y0: e.y, tx: cat.x, ty: cat.y, a: R.a }, P, e.r)) { mine = 1; m7Mark(c, P, '别站在冲的路上 · 往旁边让', '#ff8a70', 1) } }
    const Ks = M.sink; if (Ks && !mine && m7InSec(Ks, P.x, P.y, P.r)) { mine = 1; m7Mark(c, P, '这块要塌进海里 · 快出来 ' + Math.ceil(Ks.t), '#ff8a70', 1) }
    if (!mine && m7InSea(M, P.x, P.y, -4)) { mine = 1; m7Mark(c, P, '这是海 · 站不上去', '#a8d8f0', 0) }
    const pt = m7Partner(M, P); if (pt && !mine) { const [T, oid] = pt, o = G.byId[oid]; if (o) { mine = 1; m7Mark(c, P, T.mode === 'near' ? '跟' + o.name + '连着金线 · 靠过去 ' + Math.ceil(T.t) : '跟' + o.name + '连着青线 · 离他 ' + T.ab.far + ' 码以外 ' + Math.ceil(T.t), T.mode === 'near' ? '#ffe9a8' : '#a8f0f8', 1) } }
    for (const St of M.stumps) if (!mine && St.by === P.id) { mine = 1; m7Mark(c, P, (St.kind === 'neck' ? '去封断颈' : '去踩住蜕') + ' · 站上去 ' + Math.ceil(St.t), '#ffd766', 1) }

  }
  /* —— 三祝：另两个祝的小血条，放在首领血条下面 —— */
  const B = G.boss, main = B && (B.m7c ? B : B.m7main ? G.byId[B.m7main] : null);
  if (main && main.m7c && B.combat) { const L = m7Council(G, main), w = 96, x0 = LW / 2 - (L.length * (w + 8)) / 2, y = 52 + (B.bc ? 18 : 0);
    L.forEach((u, i) => { const x = x0 + i * (w + 8), fr = u.alive ? u.hp / u.hpMax : 0; rr(c, x, y, w, 15, 3); c.fillStyle = 'rgba(14,13,12,.86)'; c.fill(); c.strokeStyle = u === B ? '#c8a86a' : '#5a4f3c'; c.lineWidth = 1; c.stroke();
      c.fillStyle = !u.alive ? '#3a3430' : u.m7down ? '#3a5a6a' : u.m7link ? '#5a8aa8' : '#a8362a'; c.fillRect(x + 1, y + 1, (w - 2) * fr, 13);
      txt(c, u.name.split(' · ').pop() + (u.alive ? u.m7down ? ' 沉下去了' : ' ' + Math.ceil(fr * 100) + '%' : ' 倒了') + (u.m7link ? ' 同源' : ''), x + w / 2, y + 11.5, '600 10.5px ' + FONT, '#f4ead4', 'center', 2.4) }) }
  /* —— 首领血条下面一行：现在在走哪样机制 —— */
  if (!B || !B.alive || mine || !B.def.m7) return; let s = '', col = '#ffd766';
  if (B.m7h) { const n = m7HeadN(G, B); s = '九首 · ' + n + ' 个头（它少挨 ' + Math.round((1 - Math.max(B.m7h.a.floor, 1 - B.m7h.a.cut * n)) * 100) + '% 伤害）——先砍头，断颈要有人去封'; col = n >= 4 ? '#ff8a70' : '#c8f0a0' }
  else if (M.chorus) s = '九首齐啸 · 全团要掉血了';
  else if (B.def.m7.some(a => a.k === 'collapse')) s = '坠海：七成、四成血各塌一块；金线靠拢、青线分开' + (M.sea.length ? '（已经塌了 ' + M.sea.length + ' 块）' : '');
  else if (B.def.m7.some(a => a.k === 'gore')) s = '抵角：副坦跑最远去接，别人别比他远；撼林：躲倒下的树';
  else if (main && main.m7c) s = '同源：两个祝别挨着；先打潮祝、再打腥祝，最后沉祝';
  if (!s || B.m7c && !main) return; c.font = '600 11.5px ' + FONT; const w = c.measureText(s).width + 22, y = main && main.m7c ? 72 + (B.bc ? 18 : 0) : B.bc || (B.stun > 0 && B.act === 'stag') ? 50 : 32; rr(c, LW / 2 - w / 2, y, w, 17, 4); c.fillStyle = 'rgba(14,13,12,.82)'; c.fill(); c.strokeStyle = 'rgba(120,100,70,.8)'; c.lineWidth = 1; c.stroke(); txt(c, s, LW / 2, y + 12.5, c.font, col, 'center', 0);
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
    case 'm7sunk': sfx('smash', 1); FX.shake = Math.max(FX.shake, 8); FX.flash = .2; FX.flashC = '120,170,220'; if (e.n) toast(e.n + ' 个人没出来，掉进海里了', 'sunk'); else toast('塌下去了——那块站不上去了', 'sunk'); break;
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
    case 'm7gear': feed('团本里队友的装备跟你一个档次：平均装等 ' + e.il + (e.il < G.dg.gearIl + 2 ? '（还是蓝装的强度，打不过狂暴——先去幽都狱）' : ''), e.il < G.dg.gearIl + 2 ? '#ff9a80' : '#c8ffd0'); break;
    case 'm7enrage': FX.flash = Math.max(FX.flash, .25); FX.flashC = '255,60,30'; FX.shake = Math.max(FX.shake, 4); break;
  }
}
/* 选副本：第二个团本要打倒过幽都狱最后一个首领，或者平均装等到 need.il（试玩角色不拦）。能进返回空串 */
function raidNeedWhy(id) {
  const D = DUNGEON[id], N = D && D.need; if (!N || CH.test || !DUNGEON[N.dg]) return ''; const S = DUNGEON[N.dg].stages, last = S[S.length - 1].boss;
  if (CH.dg[last] > 0 || charStats(CH).il >= N.il) return ''; return '打倒' + MOB[last].n.split(' · ').pop() + '或装等 ' + N.il;
}
