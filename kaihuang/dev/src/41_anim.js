/* ================= 妖物的攻击动作（画面）=================
   首领和野外精英出招时的身体动作和叠在上面的特效。只在画面层：不改内核里的任何东西，不用内核的随机数。
   哪一招用哪个动作是数据（招式上的 an、怪物上的 atkAn，见 16_anim.js）；没写的由 anPick 按招式种类和体型挑。

   怎么接进去的（改别人文件的地方很少）：
   - 每一拍：包了一层 drainEvents（本文件末尾），先让 anTick 看一眼这一拍的事件——哪只怪出了哪一招（事件里带 u 和 n 的都认）、普通攻击抬手了没有。
   - 每一帧：40_render.js 的 render 里 anGround 画落在地上的那部分（裂地、震波、尘土，在所有人脚下）；影子跟着身子挪（anPose 的 ox / oy）；
     drawUnit 里 anBegin / anEnd 把画妖物的那几行包起来：前面按姿势挪、转、压扁拉长，后面叠弧光、声浪、钩链这些。
   - 妖物本身的画法一行没动（28_dy.js、drawDy、drawDyBoss、drawShard、FIG）：姿势是套在外面的画布变换；人形的用 FIG 现有的「劈」摆姿势。

   一个动作 = AN[名字] = { R 收招多长, pose(an, t, P, u) 这一刻的姿势, under(c, an, t, u) 地上的特效, over(c, an, t, P, u) 身上的特效 }
   t 是从抬手算起过了几秒（跟着内核的钟走，暂停就停）；an.W 是蓄势多长——t === W 那一刻正好是内核结算伤害的那一拍；W 之后是收招。
   特效全是 t 的函数（没有状态、没有随机数），所以同一刻画出来永远一样，样板图（test/anim.py）可以把时间拨到任何一拍去截。
   姿势 P：fx 朝出招方向挪多少（世界里的距离）/ ax, ay 直接给世界坐标（跳、冲这种真的要挪位置的）/ up 离地多高 / rot 转多少（正的是低头）
          pv 绕哪儿转（-1 后脚、1 前脚、2 自动、0 正中）/ sx, sy 压扁拉长 / jx 抖 / mouth 嘴张多大 / run 用跑的那几帧 / fig 人形「劈」的进度。 */
const ANC = { ink: '#17120e', paper: '#efe6d3', red: '#b8392b', gold: '#e0b040', dust: '#b5a990', rock: '#77716a', cr: '#4f44b0', crM: '#6f8cf0', crL: '#a8e8ff', steel: '#c4c0b4' };
const ANQ = { f: 0, now: 0, rt: 0, zk: new Map(), fx: [] };
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, eOut = x => 1 - (1 - x) * (1 - x) * (1 - x), eIn = x => x * x * x, eIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const hsh = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x) };      // 特效里的「随机」：按序号算出来的，定死的
const anS = (wx, wy, h) => { const p = W2S(wx, wy); if (h) p[1] -= h * VIEW.z; return p };                      // 世界里的点（离地 h）→ 屏幕
const anAnt = (t, span) => eOut(c01(t / Math.max(.05, Math.min(.3, span * .6))));                               // 蓄势：很快摆好架势，然后绷着
/* 嘴在身上哪儿（占画像包围盒的比例：横向从尾到头 0→1，纵向从脚到顶 0→1）。声浪、喷吐、蓄力的珠子从这儿出来 */
const AN_MOUTH = { quad: [.93, .55], ape: [.84, .7], bird: [.95, .72], snake: [.96, .45], fish: [.95, .5], turtle: [.97, .72], man: [.66, .8], shard: [.5, .5] };
/* 对过位置的几只：能叠一张张开的嘴 [横, 纵, 嘴多大（占身高）] */
const AN_MAW = { zhuyan: [.845, .705, .12], zhuhuai: [.925, .37, .13], heju: [.93, .5, .2] };

/* ---------- 每一拍：从内核的事件里认出「谁出了哪一招」 ---------- */
function anTick(G) {
  for (const e of G.ev) {
    const k = e.k;
    if (k === 'boom') { const rec = ANQ.zk.get(anKey(e.x, e.y)); if (rec) { ANQ.zk.delete(anKey(e.x, e.y)); ANQ.fx.push({ k: rec.fx, x: e.x, y: e.y, r: e.r, t0: G.t, life: .95 }) } }
    else if (k === 'rush' || k === 'leap') { const r = RS.get(e.u); if (r && r.an) { r.an.ox = e.ox; r.an.oy = e.oy; r.an.mv = G.t } }
    else if (k === 'pillar') { const u = G.byId[e.u], r = u && RS.get(u.id); if (u) anStart(G, u, '撞晕', { W: 0, R: Math.max(.6, u.stun || 1), ang: r && r.an ? r.an.ang : u.face, px: e.x, py: e.y, fromX: r && r.vx !== undefined ? r.vx : u.x, fromY: r && r.vy !== undefined ? r.vy : u.y }) }
    else if (k === 'pulled') { const r = RS.get(e.u); if (r && r.an) r.an.got = { id: e.t, ox: e.ox, oy: e.oy } }
    else if (k === 'intr') { const r = RS.get(e.t); if (r) r.an = null }
    else if (k === 'frenzy' || k === 'enrage') { const u = G.byId[e.u]; if (u && u.team === 1) { const r = rs(u); if (!r.an || G.t - r.an.t0 > r.an.W) anStart(G, u, '咆哮', { W: .3 }) } }
    else if (k === 'dot' && e.n) { for (const u of G.units) if (u.team === 1 && u.alive && u.combat && u.def.abil) { const a = u.def.abil.find(a => a.k === 'dot' && a.n === e.n); if (a) { anAbil(G, u, a, e.t); break } } }
    else if (e.u && e.n && typeof e.n === 'string') { const u = G.byId[e.u]; if (u && u.team === 1 && u.def.abil) { const a = u.def.abil.find(a => a.n === e.n); if (a) anAbil(G, u, a, e.t) } }
  }
  for (const u of G.units) if (u.team === 1 && u.swing && u.alive) {      // 普通攻击：内核里 swing 一建出来就是抬手了，过 swing.t 秒落下
    const r = rs(u); if (r.sw === u.swing) continue; r.sw = u.swing; const D = u.def, name = D.atkAn || ((u.elite || u.kind === 'boss') ? anPickAtk(anBodyOf(D)) : null);
    if (name) anStart(G, u, name, { W: u.swing.t, tid: u.swing.tid, atk: 1 });
  }
  if (ANQ.zk.size > 80) for (const [k, v] of ANQ.zk) if (v.t < G.t - 1 || v.t > G.t + 60) ANQ.zk.delete(k);
}
const anKey = (x, y) => Math.round(x * 4) + ',' + Math.round(y * 4);
/* 这一招用哪个动作：招式上写了 an 就用它；没写的按种类和体型挑 */
function anPick(a, body, u, zs) {
  const low = body === 'snake' || body === 'fish' || body === 'turtle', up = body === 'ape' || body === 'man';
  switch (a.k) {
    case 'cone': return body === 'man' ? '抡钩' : '横扫';
    case 'pbaoe': return low ? '甩尾' : body === 'shard' ? '晶刺' : '砸地';
    case 'circleT': { const z = zs[0], d = z ? Math.hypot(z.x - u.x, z.y - u.y) : 0; return body === 'shard' ? '晶刺' : up ? (d > 90 ? '投掷' : '砸地') : d <= 150 ? '扑咬' : '喷吐' }
    case 'line': case 'pcharge': return '冲撞';
    case 'soak': return '砸地';
    case 'summon': return '咆哮';
    case 'fixate': return body === 'ape' ? '捶胸' : '咆哮';
    case 'dot': return '喷吐';
    case 'leap': return '跃扑'; case 'pull': return '甩钩'; case 'row': return '晶刺';
    case 'cast': return '蓄力';
    default: return u.bc ? '蓄力' : '咆哮';      // 没见过的招（别人新加的机制）：在读条就蓄力，不读条就吼一声
  }
}
function anPickAtk(body) { return body === 'ape' ? '抡臂' : body === 'man' ? '抡钩' : '扑咬' }
function anAbil(G, u, a, tid) {
  const body = anBodyOf(u.def); if (body === 'golem') return;      // 巨像有自己的一套动作（drawGolem），这里不管
  if (body === 'man' && !a.an) return;                             // 人形的小怪没配动作就照旧（FIG 自己会劈会读条）
  const zs = []; for (const z of G.zones) if (z.s === u.id && z.n === a.n) zs.push(z);
  const bc = u.bc && u.bc.n && u.bc.n.indexOf(a.n) === 0 ? u.bc : null, name = a.an && AN[a.an] ? a.an : anPick(a, body, u, zs);
  const W = zs.length ? zs[0].t : bc ? bc.dur - bc.t : a.k === 'dot' ? .32 : a.k === 'fixate' ? 0 : a.wind || a.cast || a.delay || a.aim || a.warm || .4;
  anStart(G, u, name, { a, W, bc, zs, tid });
}
function anStart(G, u, name, o) {
  const A = AN[name]; if (!A) return null; const r = rs(u), sz = clamp(u.r / 14, .8, 2.8), body = anBodyOf(u.def); if (body === 'golem') return null;
  const an = Object.assign({ k: name, u, t0: G.t, W: 0, R: A.R || .45, x0: u.x, y0: u.y, ang: u.face, n: r.anN = (r.anN || 0) + 1, sz, sq: Math.pow(sz, .6), r: u.r, body, zs: [], D: 0 }, o);
  an.W = Math.ceil(an.W / TICK - .01) * TICK; if (A.W0 && an.W < A.W0) an.W = A.W0;
  const z = an.zs[0];
  if (z && z.kind === 'cone') { an.ang = z.a; an.rr = z.r; an.half = z.half }
  else if (z && z.kind === 'line') { an.ang = z.a; an.len = z.len }
  else {
    const t = z ? null : G.byId[an.tid] || G.byId[u.target]; if (z) { an.tx = z.x; an.ty = z.y; an.tr = z.r } else if (t && t !== u && t.alive) { an.tx = t.x; an.ty = t.y; an.tr = t.r; an.tu = t }
    if (an.tx !== undefined) { const dx = an.tx - u.x, dy = an.ty - u.y; an.D = Math.hypot(dx, dy); if (an.D > 2 && o.ang === undefined) an.ang = Math.atan2(dy, dx); if (an.tu) an.gap = an.D - u.r - an.tr }
  }
  if (an.bc && an.bc.x !== undefined) { an.lx = an.bc.x - Math.cos(an.ang) * 8; an.ly = an.bc.y - Math.sin(an.ang) * 8 }      // 跃扑的落点
  if (A.zfx) for (const q of an.zs) ANQ.zk.set(anKey(q.x, q.y), { fx: A.zfx, t: G.t + q.t });
  return r.an = an;
}

/* ---------- 每一帧：这只怪现在是什么姿势（没有动作返回 null）。一帧里只算一次 ---------- */
function anPose(G, u, al) {
  if (u.team !== 1) return null; const r = RS.get(u.id); if (!r) return null; if (r.apF === ANQ.f) return r.ap; r.apF = ANQ.f; r.ap = null;
  if (!u.alive) { r.an = null; return null }
  const now = G.t + (al - 1) * TICK; let an = r.an, t = 0;
  if (an) { t = Math.max(0, now - an.t0); if (an.u !== u || t > an.W + an.R || (an.bc && u.bc !== an.bc && t < an.W - .12) || (u.act === 'stag' && an.k !== '撞晕' && u.actT < .3)) an = r.an = null }
  const P = { ox: 0, oy: 0, fx: 0, up: 0, rot: 0, pv: 0, sx: 1, sy: 1, jx: 0, mouth: 0, run: 0, an: null, t: 0 };
  if (an) { if (an.bc && u.bc === an.bc && an.bc.ang !== undefined) an.ang = an.bc.ang; AN[an.k].pose(an, t, P, u); P.an = an; P.t = t; if (AN[an.k].snd && !an.s1 && t >= an.W - AN[an.k].snd[0]) { an.s1 = 1; sfx(AN[an.k].snd[1], AN[an.k].snd[2]) } }
  else if (u.stun > .12 && u.combat && (u.elite || u.kind === 'boss')) { P.rot = Math.sin(now * 5.5) * .05; P.sy = .96; P.keep = 1; P.daze = 1 }      // 被打晕：晃着，头上转星星
  else if (u.fix) { P.rot = .1; P.pv = 1; P.keep = 1; P.chase = 1 }                                                                                  // 追猎：压着身子追
  else return null;
  if (P.ax !== undefined) { P.ox = P.ax - lerp(u.px, u.x, al); P.oy = P.ay - lerp(u.py, u.y, al) }
  else if (P.fx) { const a = an ? an.ang : u.face; P.ox = Math.cos(a) * P.fx; P.oy = Math.sin(a) * P.fx }
  r.vx = lerp(u.px, u.x, al) + P.ox; r.vy = lerp(u.py, u.y, al) + P.oy;
  return r.ap = P;
}
function anDim(u, Z) {      // 画像在屏幕上多宽多高
  const art = u.def.art, k = art[0];
  if (k === 'dy' || k === 'dyb') { const bb = k === 'dy' ? dySprite(art[1]).bb : dyBossBox(art[1]), s = Z * (art[2] || 1) * DY_K; return [bb[2] * s, bb[3] * s] }
  if (k === 'human') { const s = Z * (art[2] || 1) * FIG_K; return [26 * s, 60 * s] }
  if (k === 'shard') { const s = Z * (art[1] || 1); return [30 * s, 34 * s] }
  return [u.r * 2.4 * Z, u.r * 2 * Z];
}
/* 画妖物之前：按姿势把画布挪好、转好、压扁拉长（x, y 是脚底在屏幕上的位置）。返回姿势，交给 anArg 和 anEnd */
function anBegin(c, G, u, al, x, y) {
  const P = anPose(G, u, al); if (!P) return null; const Z = VIEW.z, r = RS.get(u.id), dir = r.dir || 1, d = anDim(u, Z);
  P.dir = dir; P.bw = d[0]; P.bh = d[1]; P.bx = x; P.by = y; P.X = x + P.ox * Z + P.jx; P.Y = y + P.oy * Z * KY - P.up * Z;
  P.pvx = (P.pv === 2 ? (P.rot < 0 ? -1 : 1) : P.pv) * d[0] * .3 * dir; P.th = P.rot * dir;
  c.save(); c.translate(P.X + P.pvx, P.Y); c.rotate(P.th); c.scale(P.sx, P.sy); c.translate(-P.pvx - x, -y);
  return P;
}
/* 画妖物用的那包参数，按姿势改几样：自带的「往前一探」关掉；跑的那几帧；人形的摆成「劈」到哪一步 */
function anArg(P, o) {
  if (!P || P.keep) return o; o.act = '';
  if (P.run) { o.mv = 1; o.walk = ANQ.now * 16 }
  if (P.bt !== undefined) o.t = P.bt;
  if (P.fig !== undefined) { o.act = 'atk'; o.at = (P.fig - .18) / .82 * .45 }
  return o;
}
/* 身上的一点（按包围盒的比例）在屏幕上哪儿——姿势的挪、转、压都算进去 */
function anPt(P, fx, fy) {
  let x = (fx - .5) * P.bw * P.dir - P.pvx, y = -fy * P.bh; x *= P.sx; y *= P.sy; const cs = Math.cos(P.th), sn = Math.sin(P.th);
  return [P.X + P.pvx + x * cs - y * sn, P.Y + x * sn + y * cs];
}
function anHead(P, u) { const id = u.def.art[1], m = AN_MAW[id] || AN_MOUTH[P.an ? P.an.body : anBodyOf(u.def)] || AN_MOUTH.quad; return anPt(P, m[0], m[1]) }
/* 画完妖物之后：收回画布变换，叠上张开的嘴和这一招的特效 */
function anEnd(c, G, u, P) {
  if (!P) return; c.restore(); const al0 = c.globalAlpha, an = P.an, Z = VIEW.z;
  if (P.mouth > .06) { const m = AN_MAW[u.def.art[1]]; if (m) { const p = anPt(P, m[0], m[1]); fxMaw(c, p[0], p[1], m[2] * P.bh, P.mouth, P.dir, P.th) } }
  if (an) { const A = AN[an.k]; if (A.over) A.over(c, an, P.t, P, u) }
  if (P.daze) { const p = anPt(P, .7, 1.08); fxDizzy(c, p[0], p[1], ANQ.now, P.bw * .22) }
  if (P.chase && !FX.low) { const a = u.face, ux = Math.cos(a), uy = Math.sin(a) * KY, l = Math.hypot(ux, uy) || 1; fxSpeed(c, P.X, P.Y - P.bh * .45, ux / l, uy / l, 30 * Z, P.bh * .36, ANQ.now, 4, u.id, ANC.red) }
  c.globalAlpha = al0;
}
/* 画在所有人脚下的那部分：每只怪这一招落在地上的特效，再加到点以后留在地上的（晶刺） */
function anGround(c, G, al) {
  ANQ.f++; ANQ.now = G.t + (al - 1) * TICK; ANQ.rt = NOW;
  for (const u of G.units) { if (u.team !== 1) continue; const P = anPose(G, u, al); if (P && P.an) { const A = AN[P.an.k]; if (A.under) A.under(c, P.an, P.t, u) } }
  for (let i = ANQ.fx.length - 1; i >= 0; i--) { const f = ANQ.fx[i], age = ANQ.now - f.t0; if (age > f.life || age < -1) { ANQ.fx.splice(i, 1); continue } if (f.k === 'spike') fxSpike(c, f.x, f.y, f.r, age, 1) }
  c.globalAlpha = 1;
}

/* ---------- 特效的零件：墨线、平涂，点一点朱红和金。都是「出生后过了 age 秒长什么样」，没有状态 ---------- */
/* 尘土：n 团，朝四周（或朝 ang 那一面）散开、往上飘、变大变淡 */
function fxDust(c, wx, wy, age, o) {
  const life = o.life || .55; if (age < 0 || age > life) return; const k = age / life, Z = VIEW.z, n = FX.low ? Math.ceil((o.n || 6) / 2) : o.n || 6, sp = o.sp || 40, sd = o.seed || 1, e = eOut(k);
  c.globalAlpha = (1 - k * k) * (o.al || .85); c.lineWidth = 1.2; c.strokeStyle = ANC.ink; c.fillStyle = o.col || ANC.dust;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const h1 = hsh(i, sd), h2 = hsh(i, sd + 7), a = o.ang === undefined ? (i + h1 * .8) / n * TAU : o.ang + (h1 - .5) * 2 * (o.half || .6), d = sp * (.35 + h2 * .65) * e, p = anS(wx + Math.cos(a) * d, wy + Math.sin(a) * d, (3 + h2 * 15) * k * (o.rise === undefined ? 1 : o.rise)), r = (o.r || 6) * (.6 + h1 * .6) * (.5 + k * .75) * Z;
    c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.moveTo(p[0] + r * 1.25, p[1] + r * .2); c.arc(p[0] + r * .7, p[1] + r * .2, r * .55, 0, TAU); c.moveTo(p[0] - r * .15, p[1] - r * .55); c.arc(p[0] - r * .6, p[1] - r * .55, r * .45, 0, TAU);
    pass ? c.fill() : c.stroke();
  }
  c.globalAlpha = 1;
}
/* 震波：贴着地的一圈，往外荡开 */
function fxRing(c, wx, wy, r0, r1, age, life, col) {
  if (age < 0 || age > life) return; const k = age / life, rr = lerp(r0, r1, eOut(k)) * VIEW.z, p = anS(wx, wy);
  c.globalAlpha = (1 - k) * .9; c.beginPath(); c.ellipse(p[0], p[1], rr, rr * KY, 0, 0, TAU); c.strokeStyle = ANC.ink; c.lineWidth = 5.5 * (1 - k * .5); c.stroke(); c.strokeStyle = col || ANC.paper; c.lineWidth = 2.6 * (1 - k * .5); c.stroke(); c.globalAlpha = 1;
}
/* 裂地：从中间往外炸开几道折线，墨黑的缝、纸白的边；hot 的话缝里先透一下朱红 */
function fxCrack(c, wx, wy, R, age, life, sd, n, hot) {
  if (age < 0 || age > life) return; const grow = eOut(c01(age / .09)), al = age < life * .5 ? 1 : 1 - (age - life * .5) / (life * .5); n = n || 7; c.lineJoin = 'round'; c.lineCap = 'round';
  for (let pass = 0; pass < (hot ? 3 : 2); pass++) {
    c.strokeStyle = pass === 0 ? 'rgba(239,230,211,' + al * .55 + ')' : pass === 1 ? 'rgba(12,9,7,' + al + ')' : 'rgba(224,92,52,' + al * (1 - c01(age / (life * .45))) + ')';
    for (let i = 0; i < n; i++) {
      const a0 = (i + hsh(i, sd) * .7) / n * TAU, L = R * (.55 + hsh(i, sd + 3) * .45) * grow, w = .7 + hsh(i, sd + 5) * .5; c.lineWidth = (pass === 0 ? 5 : pass === 1 ? 3 : 1.1) * w; c.beginPath(); let a = a0, bx = 0, by = 0;
      for (let j = 0; j <= 4; j++) { const d = L * j / 4, p = anS(wx + Math.cos(a) * d, wy + Math.sin(a) * d); j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); if (j === 2) { bx = wx + Math.cos(a) * d; by = wy + Math.sin(a) * d } a = a0 + (hsh(i * 9 + j, sd) - .5) * .8 }
      if (i % 2 === 0) { const ab = a0 + (hsh(i, sd + 9) > .5 ? .8 : -.8), p0 = anS(bx, by), p1 = anS(bx + Math.cos(ab) * L * .3, by + Math.sin(ab) * L * .3); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]) }
      c.stroke();
    }
  }
}
/* 碎石：崩起来、转着落下去 */
function fxRocks(c, wx, wy, age, o) {
  const life = o.life || .75; if (age < 0 || age > life) return; const n = FX.low ? Math.ceil((o.n || 7) / 2) : o.n || 7, sd = o.seed || 3, Z = VIEW.z; c.globalAlpha = age > life * .75 ? 1 - (age - life * .75) / (life * .25) : 1; c.lineWidth = 1.1; c.strokeStyle = ANC.ink; c.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const h1 = hsh(i, sd), h2 = hsh(i, sd + 4), h3 = hsh(i, sd + 8), a = o.ang === undefined ? (i + h1) / n * TAU : o.ang + (h1 - .5) * 2 * (o.half || .7), v = (o.sp || 70) * (.4 + h2 * .8), vz = (o.vz || 170) * (.55 + h3 * .7), d = v * age, h = Math.max(0, vz * age - 330 * age * age), p = anS(wx + Math.cos(a) * d, wy + Math.sin(a) * d, h), s = (o.r || 3.4) * (.6 + h1 * .9) * Z, ro = age * (5 + h2 * 9) * (h3 > .5 ? 1 : -1);
    c.fillStyle = o.col ? (i % 2 ? o.col : o.col2 || o.col) : i % 3 ? ANC.rock : '#9a938a'; c.beginPath(); for (let j = 0; j < 4; j++) { const q = ro + j * PI / 2 + (j % 2 ? .3 : 0), rr = s * (j % 2 ? .75 : 1.1); j ? c.lineTo(p[0] + Math.cos(q) * rr, p[1] + Math.sin(q) * rr) : c.moveTo(p[0] + Math.cos(q) * rr, p[1] + Math.sin(q) * rr) } c.closePath(); c.fill(); c.stroke();
  }
  c.globalAlpha = 1;
}
/* 一道弧光（月牙）：pt(角, 半径) 给出屏幕上的点；从 a0 扫到 a1，prog 是扫到哪了，fade 是扫完以后淡出。头宽尾尖：纸白的身子，外沿一道墨线，里面一道朱红 */
function fxCres(c, pt, R, a0, a1, prog, fade, w, o) {
  if (prog <= 0 || fade >= 1) return; o = o || {};
  const sg = a1 >= a0 ? 1 : -1, span = Math.abs(a1 - a0), hd = a0 + sg * span * c01(prog), tl = hd - sg * Math.min(o.tail || 1.25, span * c01(prog)), N = 12, pw = s => w * Math.pow(s, .75) * (1 - fade * .6);
  c.beginPath(); for (let i = 0; i <= N; i++) { const s = i / N, p = pt(lerp(tl, hd, s), R); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]) }
  for (let i = N; i >= 0; i--) { const s = i / N, p = pt(lerp(tl, hd, s), R - pw(s)); c.lineTo(p[0], p[1]) }
  c.closePath(); c.globalAlpha = (1 - fade) * (o.al || .94); c.fillStyle = o.col || ANC.paper; c.fill(); c.lineJoin = 'round'; c.strokeStyle = ANC.ink; c.lineWidth = 1.5; c.stroke();
  c.beginPath(); for (let i = 3; i <= N; i++) { const s = i / N, p = pt(lerp(tl, hd, s), R - pw(s) * .5); i > 3 ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]) } c.strokeStyle = o.edge || ANC.red; c.lineWidth = Math.max(1, w * .13); c.stroke();
  c.globalAlpha = 1;
}
/* 贴着地（离地 h）的弧光：爪 claw=3 就是并排三道细的 */
function fxSweep(c, cx, cy, R, a0, a1, prog, fade, w, h, claw, o) {
  const pt = (a, r) => anS(cx + Math.cos(a) * r, cy + Math.sin(a) * r, h), Z = VIEW.z;
  if (claw) for (let i = 0; i < claw; i++) fxCres(c, pt, R - i * w * .62 / Z, a0, a1, prog - i * .06, fade, w * .42, o); else fxCres(c, pt, R, a0, a1, prog, fade, w, o);
}
/* 竖着的弧光（屏幕平面里）：从上往下砸、从下往上挑 */
function fxArcV(c, x, y, R, a0, a1, dir, prog, fade, w, o) { fxCres(c, (a, r) => [x + Math.cos(a) * r * dir, y + Math.sin(a) * r], R, a0, a1, prog, fade, w, o) }
/* 声浪：一道道弧，从 (x, y) 朝 phi 那边荡开 */
function fxWaves(c, x, y, phi, age, o) {
  const n = o.n || 4, gap = o.gap || .13, life = o.life || .5, sp = o.sp || 90, half = o.half || .6; c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = age - i * gap; if (a < 0 || a > life) continue; const k = a / life, r = (o.r0 || 8) + sp * eOut(k); c.globalAlpha = (1 - k * k) * .95; c.beginPath(); c.arc(x, y, r, phi - half, phi + half); c.strokeStyle = ANC.ink; c.lineWidth = 5.6 - k * 2.4; c.stroke(); c.strokeStyle = i % 2 && o.col2 ? o.col2 : o.col || ANC.paper; c.lineWidth = 2.6 - k * 1.2; c.stroke() }
  c.globalAlpha = 1;
}
/* 速度线：身后几道一头粗一头尖的白线，(ux, uy) 是往哪儿冲 */
function fxSpeed(c, x, y, ux, uy, len, spread, t, n, sd, col) {
  c.fillStyle = col || ANC.paper; c.strokeStyle = ANC.ink; c.lineWidth = .9; c.lineJoin = 'round';
  for (let i = 0; i < n; i++) { const h = hsh(i, sd), ph = (t * 5 + h) % 1, off = ((i + .5) / n - .5) * 2 * spread, L = len * (.5 + hsh(i, sd + 2) * .7), sx = x - ux * (8 + ph * len * .6) - uy * off, sy = y - uy * (8 + ph * len * .6) + ux * off, w = 1.5 + h * 1.4; c.globalAlpha = (1 - ph) * .9;
    c.beginPath(); c.moveTo(sx - uy * w, sy + ux * w); c.lineTo(sx - ux * L, sy - uy * L); c.lineTo(sx + uy * w, sy - ux * w); c.closePath(); c.fill(); c.stroke() }
  c.globalAlpha = 1;
}
/* 撞击的一下：一颗炸开的星，纸白镶墨边，心里一点朱红 */
function fxStar(c, x, y, age, R, col, life) {
  life = life || .24; if (age < 0 || age > life) return; const k = age / life, s = R * (.3 + .7 * eOut(c01(age / .07))); c.globalAlpha = 1 - k * k * k; c.lineJoin = 'miter';
  for (let pass = 0; pass < 2; pass++) { const q = pass ? s * .46 : s; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .2, rr = q * (i % 2 ? .4 : i % 4 === 0 ? 1 : .7); i ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .86) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .86) } c.closePath(); c.fillStyle = pass ? col || ANC.red : ANC.paper; c.fill(); if (!pass) { c.strokeStyle = ANC.ink; c.lineWidth = 1.6; c.stroke() } }
  c.globalAlpha = 1;
}
/* 咬：上下两排牙合上，合上以后闪一下 */
function fxBite(c, x, y, age, s, dir) {
  if (age < -.09 || age > .3) return; const open = age < 0 ? 1 - eIn(c01((age + .09) / .09)) * .15 : 1 - eOut(c01(age / .045)), al = (age > .17 ? 1 - (age - .17) / .13 : 1) * c01((age + .09) / .04), gap = s * (.12 + .85 * open);
  c.globalAlpha = al; c.lineJoin = 'round';
  for (const sg of [-1, 1]) {
    c.beginPath(); c.moveTo(x - s * .95, y + sg * (gap + s * .55)); c.quadraticCurveTo(x, y + sg * (gap + s * .95), x + s * .95, y + sg * (gap + s * .55)); c.strokeStyle = ANC.ink; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = ANC.red; c.lineWidth = 2.4; c.stroke();
    for (let i = 0; i < 4; i++) { const tx = x + (i - 1.5) * s * .46 * dir, by = y + sg * (gap + s * (.62 + (i === 0 || i === 3 ? -.06 : .1))), big = i === 0 || i === 3 ? 1.2 : .85; c.beginPath(); c.moveTo(tx - s * .17, by); c.lineTo(tx, by - sg * s * .58 * big); c.lineTo(tx + s * .17, by); c.closePath(); c.fillStyle = ANC.paper; c.fill(); c.strokeStyle = ANC.ink; c.lineWidth = 1.3; c.stroke() }
  }
  c.globalAlpha = 1; fxStar(c, x, y, age - .02, s * 1.25, ANC.red, .2);
}
/* 喷吐：一团团从嘴 (x0, y0) 涌向 (x1, y1)，越走越大越淡 */
function fxSpray(c, x0, y0, x1, y1, age, o) {
  const n = FX.low ? 7 : 13, dur = o.dur || .36, fly = o.fly || .34, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L, Z = VIEW.z; c.lineWidth = 1.1; c.strokeStyle = ANC.ink;
  for (let i = 0; i < n; i++) { const a = age - i / n * dur; if (a < 0 || a > fly) continue; const k = a / fly, h = hsh(i, o.seed || 5), f = eOut(k) * (.7 + h * .3), off = (hsh(i, 11) - .5) * 2 * (o.spread || 26) * Z * k, x = x0 + dx * f + px * off, y = y0 + dy * f + py * off, r = (2.6 + 8 * k) * (.7 + h * .6) * Z;
    c.globalAlpha = (1 - k * k) * .9; c.fillStyle = i % 3 ? o.col : o.col2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,250,235,.55)'; c.beginPath(); c.arc(x - r * .3, y - r * .32, r * .28, 0, TAU); c.fill() }
  c.globalAlpha = 1;
}
/* 蓄力：白点打着旋往里聚，中间一颗珠子越来越大 */
function fxGather(c, x, y, u, t, col, R) {
  const n = FX.low ? 5 : 9; c.strokeStyle = ANC.ink; c.lineWidth = 1;
  for (let i = 0; i < n; i++) { const ph = (t * 1.3 + i / n) % 1, rr = R * (1 - ph) * (.6 + hsh(i, 2) * .5), a = i * 2.4 + ph * 3.2, px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * .78; c.globalAlpha = c01(ph * 5) * (.5 + .5 * u); c.fillStyle = i % 3 ? ANC.paper : col; c.beginPath(); c.arc(px, py, 1.4 + (1 - ph) * 1.4, 0, TAU); c.fill(); c.stroke() }
  const r = (2 + 6.5 * u) * (1 + Math.sin(t * 22) * .07); c.globalAlpha = 1; c.beginPath(); c.arc(x, y, r + 1.6, 0, TAU); c.fillStyle = ANC.ink; c.fill(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); c.beginPath(); c.arc(x - r * .25, y - r * .25, r * .45, 0, TAU); c.fillStyle = ANC.paper; c.fill();
}
/* 头上转的金星（晕了） */
function fxDizzy(c, x, y, t, R) {
  c.lineJoin = 'round'; c.lineWidth = 1.1; c.strokeStyle = ANC.ink; c.fillStyle = ANC.gold; R = Math.max(9, R);
  for (let i = 0; i < 3; i++) { const a = t * 4.2 + i * TAU / 3, px = x + Math.cos(a) * R, py = y + Math.sin(a) * R * .32, s = 3.4 + Math.sin(a) * .9; c.beginPath(); for (let j = 0; j < 10; j++) { const q = j / 10 * TAU - PI / 2 + t * 2, rr = j % 2 ? s * .45 : s; j ? c.lineTo(px + Math.cos(q) * rr, py + Math.sin(q) * rr) : c.moveTo(px + Math.cos(q) * rr, py + Math.sin(q) * rr) } c.closePath(); c.fill(); c.stroke() }
}
/* 晶刺：pre < 1 是还没到点、地里先冒个尖；到点以后（age ≥ 0）一下蹿出来，立一会儿再碎下去 */
function fxSpike(c, wx, wy, r, age, pre) {
  const Z = VIEW.z, up = age >= 0, k = up ? eOut(c01(age / .07)) * (age > .6 ? 1 - eIn(c01((age - .6) / .3)) : 1) + (age < .16 ? Math.sin(age / .16 * PI) * .12 : 0) : pre * .2, n = 5, sd = Math.round(wx * .37 + wy * .11);
  if (up) { fxCrack(c, wx, wy, r * .8, age, .9, sd, 5, 0); fxDust(c, wx, wy, age, { n: 5, sp: r * .9, r: 4.5, seed: sd, life: .45 }); fxRocks(c, wx, wy, age, { n: 5, sp: r * 1.1, vz: 130, r: 2.6, seed: sd, col: ANC.crM, col2: ANC.crL, life: .6 }) }
  else if (pre > .05) fxCrack(c, wx, wy, r * .5 * pre, .2, .9, sd, 4, 0);
  if (k <= .01) return; c.lineJoin = 'round'; c.lineWidth = 1.4; c.strokeStyle = ANC.ink; c.globalAlpha = up && age > .75 ? 1 - (age - .75) / .2 : 1;
  const ord = [3, 1, 4, 0, 2];      // 先画后排的，再画前排的
  for (const i of ord) {
    const a = i / n * TAU + hsh(i, sd) * .8, d = i === 2 ? 0 : r * (.34 + hsh(i, sd + 1) * .26), p = anS(wx + Math.cos(a) * d, wy + Math.sin(a) * d), H = r * (i === 2 ? 1.15 : .55 + hsh(i, sd + 2) * .4) * k * Z, w = Math.max(2, H * .2 + 1.5), ln = (hsh(i, sd + 3) - .5) * H * .35, x = p[0], y = p[1];
    c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w * .75, y - H * .55); c.lineTo(x + ln, y - H); c.lineTo(x + w * .8, y - H * .5); c.lineTo(x + w, y); c.closePath(); c.fillStyle = ANC.cr; c.fill();
    c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w * .75, y - H * .55); c.lineTo(x + ln, y - H); c.lineTo(x - w * .05, y); c.closePath(); c.fillStyle = ANC.crL; c.fill();
    c.beginPath(); c.moveTo(x + w * .8, y - H * .5); c.lineTo(x + ln, y - H); c.lineTo(x + w * .3, y); c.lineTo(x + w, y); c.closePath(); c.fillStyle = ANC.crM; c.fill();
    c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w * .75, y - H * .55); c.lineTo(x + ln, y - H); c.lineTo(x + w * .8, y - H * .5); c.lineTo(x + w, y); c.stroke();
    if (up && !FX.low && i === 2) LIGHTS.push({ x, y: y - H * .6, r: r * 1.3 * Z, c: 'cyan', a: .35 * c.globalAlpha });
  }
  c.globalAlpha = 1;
}
/* 链子：一节一节的环，末端一只钩（钩尖朝回弯） */
function fxChain(c, x0, y0, x1, y1, sag, hookA) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, Math.round(L / 6.5)), ang = Math.atan2(y1 - y0, x1 - x0); c.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) { c.strokeStyle = pass ? ANC.steel : ANC.ink; c.lineWidth = pass ? 1.3 : 3; for (let i = 0; i < n; i++) { const f = (i + .5) / n, x = lerp(x0, x1, f), y = lerp(y0, y1, f) + Math.sin(f * PI) * sag; c.beginPath(); c.ellipse(x, y, 3.3, i % 2 ? 1.3 : 2.3, ang, 0, TAU); c.stroke() } }
  const ha = hookA === undefined ? ang : hookA; c.save(); c.translate(x1, y1); c.rotate(ha);
  for (let pass = 0; pass < 2; pass++) { c.strokeStyle = pass ? ANC.steel : ANC.ink; c.lineWidth = pass ? 2.4 : 4.6; c.beginPath(); c.moveTo(-3, 0); c.lineTo(5, 0); c.arc(5, 5, 5, -PI / 2, PI * .62); c.stroke() }
  c.fillStyle = ANC.paper; c.beginPath(); c.arc(7.5, 1.6, 1, 0, TAU); c.fill(); c.restore();
}
/* 土雷：一颗黑疙瘩，引线头上一点火星 */
function fxBomb(c, x, y, s, t, lit) {
  c.beginPath(); c.arc(x, y, s + 1.5, 0, TAU); c.fillStyle = ANC.ink; c.fill(); c.beginPath(); c.arc(x, y, s, 0, TAU); c.fillStyle = '#3a342e'; c.fill(); c.beginPath(); c.arc(x - s * .3, y - s * .3, s * .35, 0, TAU); c.fillStyle = '#8a8274'; c.fill();
  c.strokeStyle = '#a08a5a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + s * .3, y - s * .9); c.quadraticCurveTo(x + s * .9, y - s * 1.7, x + s * 1.3, y - s * 1.4); c.stroke();
  if (lit) { const fl = .7 + Math.abs(Math.sin(t * 31)) * .5, fx = x + s * 1.3, fy = y - s * 1.4; c.fillStyle = ANC.red; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 9, rr = (i % 2 ? 1.3 : 3.6) * fl; i ? c.lineTo(fx + Math.cos(a) * rr, fy + Math.sin(a) * rr) : c.moveTo(fx + Math.cos(a) * rr, fy + Math.sin(a) * rr) } c.closePath(); c.fill(); c.fillStyle = ANC.gold; c.beginPath(); c.arc(fx, fy, 1.4 * fl, 0, TAU); c.fill(); if (!FX.low) LIGHTS.push({ x: fx, y: fy, r: 13, c: 'fire', a: .6 }) }
}
/* 张开的嘴：暗红的口腔，上下的牙 */
function fxMaw(c, x, y, s, open, dir, rot) {
  const h = s * (.2 + .8 * open); c.save(); c.translate(x, y); c.rotate(rot); c.scale(dir, 1); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-s * .95, -h * .15); c.quadraticCurveTo(-s * .1, -h * .95, s * .95, -h * .7); c.lineTo(s * .75, h * .75); c.quadraticCurveTo(-s * .1, h * .95, -s * .95, -h * .15); c.closePath(); c.fillStyle = ANC.ink; c.fill(); c.strokeStyle = ANC.ink; c.lineWidth = 2; c.stroke();
  c.beginPath(); c.moveTo(-s * .7, -h * .12); c.quadraticCurveTo(-s * .05, -h * .7, s * .8, -h * .5); c.lineTo(s * .62, h * .55); c.quadraticCurveTo(-s * .05, h * .72, -s * .7, -h * .12); c.closePath(); c.fillStyle = '#7a1612'; c.fill();
  c.fillStyle = ANC.red; c.beginPath(); c.ellipse(s * .1, h * .3, s * .42, h * .22, .1, 0, TAU); c.fill();
  c.fillStyle = ANC.paper; c.strokeStyle = ANC.ink; c.lineWidth = .9;
  for (const [tx, up, big] of [[.72, 1, 1.25], [.3, 1, .8], [.62, -1, 1.1], [.22, -1, .75]]) { const bx = tx * s, by = up > 0 ? -h * (.56 + (tx - .3) * .12) : h * .56; c.beginPath(); c.moveTo(bx - s * .15, by); c.lineTo(bx, by + up * h * .52 * big); c.lineTo(bx + s * .15, by); c.closePath(); c.fill(); c.stroke() }
  c.restore();
}
/* 怒：头顶一个朱红的青筋记号 */
function fxAnger(c, x, y, s, t) {
  const k = 1 + Math.sin(t * 18) * .12; c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) { c.strokeStyle = pass ? ANC.red : ANC.ink; c.lineWidth = pass ? 2.2 : 4.4; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; c.beginPath(); c.arc(Math.cos(a) * s, Math.sin(a) * s, s * .62, a + PI - .75, a + PI + .75); c.stroke() } }
  c.restore();
}
/* 招式的颜色：喷吐、蓄力的珠子用。招式上可以写 col: ['#主色', '#浅色']；没写就看名字里的字 */
function anCol(a) {
  if (a && a.col) return a.col; const n = (a && a.n) || '';
  return /火|焰|炎|灼|焚/.test(n) ? ['#d8552d', '#f0c060'] : /水|冰|霜|浪|潮/.test(n) ? ['#4f8fb8', '#cfe8f0'] : /瘴|毒|疫|酸|腐/.test(n) ? ['#6f8a3c', '#c9d98a'] : /愈|祷|生/.test(n) ? ['#5a9a5a', '#cfe8b0'] : /星|晶|光|雷|震/.test(n) ? ['#6f8cf0', '#a8e8ff'] : ['#8a5a9a', '#d8c0e0'];
}
function anTgt(an, hUnit, hZone) { return an.tu ? anS(an.tu.x, an.tu.y, hUnit) : an.tx !== undefined ? anS(an.tx, an.ty, hZone) : anS(an.x0 + Math.cos(an.ang) * (an.r + 30), an.y0 + Math.sin(an.ang) * (an.r + 30), hZone) }
function anChargeEnd(an, u) {      // 冲撞冲到哪儿：内核挪完了就是它现在的位置；还没挪就按预警线算（瞄准的时候线会转、会被柱子截短）
  if (an.mv) return [u.x, u.y]; const z = an.zs[0], len = an.bc && an.bc.len !== undefined ? an.bc.len : z ? z.len : 200, L = Math.max(0, len - an.r);
  return [an.x0 + Math.cos(an.ang) * L, an.y0 + Math.sin(an.ang) * L];
}

/* ---------- 动作表 ---------- */
const AN = {
  /* 扑咬：后腿一蹲，整个身子扑出去咬一口，再落回来 */
  扑咬: { R: .42,
    pose(an, t, P) {
      const W = an.W, S = an.sz, L = Math.min(.17, W * .55), D = an.tu ? clamp((an.gap || 0) + 12, 8, 46) : clamp(an.D - an.r * .5, 10, 150);
      if (t < W - L) { const a = anAnt(t, W - L); P.fx = -5 * S * a; P.sy = 1 - .2 * a; P.sx = 1 + .1 * a; P.rot = -.07 * a; P.pv = -1; P.jx = Math.sin(t * 46) * .7 * a }
      else if (t < W) { const p = (t - W + L) / L; P.fx = lerp(-5 * S, D, eOut(p)); P.up = Math.sin(p * PI) * (7 + D * .15) * an.sq; P.rot = lerp(-.3, .22, p); P.sx = 1.13; P.sy = .9; P.mouth = p; P.run = 1 }
      else { const v = c01((t - W) / an.R), b = c01((v - .2) / .8), q = Math.sin(c01(v * 2.2) * PI); P.fx = D * (1 - eIO(b)); P.up = Math.sin(b * PI) * 5 * an.sq; P.rot = .22 * (1 - c01(v * 2.5)); P.sy = 1 - .1 * q; P.sx = 1 + .07 * q; P.mouth = 1 - c01(v * 4) }
    },
    under(c, an, t) { const W = an.W, L = Math.min(.17, W * .55); fxDust(c, an.x0, an.y0, t - (W - L), { n: 4, sp: 26 * an.sz, ang: an.ang + PI, half: .7, r: 4.5 * an.sq, seed: an.n, life: .4 }); if (!an.tu && an.tx !== undefined) { fxDust(c, an.tx, an.ty, t - W, { n: 7, sp: an.tr * .9, r: 5 * an.sq, seed: an.n + 3 }); fxCrack(c, an.tx, an.ty, an.tr * .55, t - W, .8, an.n, 5, 0) } },
    over(c, an, t, P) { const p = anTgt(an, 26, 14); fxBite(c, p[0], p[1], t - an.W, 12 * an.sq * VIEW.z, P.dir) } },

  /* 跃扑：蹲下去蓄一下，整个跳过去落在圈里（内核在出手那一拍把它挪过去；这里提前让它在空中飞） */
  跃扑: { R: .5, snd: [.4, 'rush', .6],
    pose(an, t, P, u) {
      const W = an.W, S = an.sz, L = Math.min(.42, W * .42);
      if (t < W - L) { const a = anAnt(t, W - L); P.fx = -6 * S * a; P.sy = 1 - .27 * a; P.sx = 1 + .12 * a; P.rot = -.1 * a; P.pv = -1; P.jx = Math.sin(t * 46) * (.5 + t / W) * a }
      else if (t < W && !an.mv && an.lx !== undefined) { const p = (t - W + L) / L, sn = Math.sin(p * PI); P.ax = lerp(an.x0, an.lx, p); P.ay = lerp(an.y0, an.ly, p); P.up = sn * (28 * an.sq + an.D * .13); P.rot = lerp(-.5, .45, p); P.pv = 0; P.sx = 1.17; P.sy = .9 - .04 * sn; P.run = 1; P.mouth = c01(p * 2.5 - 1.2) }
      else if (an.mv) { const v = c01((t - W) / an.R), q = Math.sin(c01(v * 2) * PI); P.ax = u.x; P.ay = u.y; P.sy = 1 - .25 * q; P.sx = 1 + .15 * q; P.rot = .2 * (1 - c01(v * 4)); P.pv = 1; P.mouth = 1 - c01(v * 3) }
    },
    under(c, an, t) {
      const W = an.W, L = Math.min(.42, W * .42), S = an.sz; fxDust(c, an.x0, an.y0, t - (W - L), { n: 6, sp: 40 * S, ang: an.ang + PI, half: .9, r: 6 * an.sq, seed: an.n });
      if (an.lx === undefined) return; const d = t - W, R = an.tr || 50; fxRing(c, an.lx, an.ly, R * .25, R * 1.15, d, .4); fxCrack(c, an.lx, an.ly, R * .7, d, 1, an.n, 6, 0); fxDust(c, an.lx, an.ly, d, { n: 9, sp: R, r: 6.5 * an.sq, seed: an.n + 5 }); fxRocks(c, an.lx, an.ly, d, { n: 6, sp: R * .9, vz: 140, seed: an.n });
    },
    over(c, an, t, P) {
      const d = t - an.W; if (an.lx === undefined || d < -.05 || d > .34) return; const p = anS(an.lx + Math.cos(an.ang) * 10, an.ly + Math.sin(an.ang) * 10, 20), Z = VIEW.z, s = 30 * an.sq * Z;      // 落地的三道爪痕
      for (let i = 0; i < 3; i++) fxArcV(c, p[0] + (i - 1) * s * .34 * P.dir, p[1] + s * .2, s, -2.2, -.35, P.dir, c01((d + .05) / .09) - i * .05, c01((d - .1) / .22), s * .2, { tail: 1.6 });
    } },

  /* 横扫：身子拧过去，爪 / 臂 / 尾划出一道弧（扇形） */
  横扫: { R: .5,
    pose(an, t, P) {
      const W = an.W, S = an.sz, L = Math.min(.14, W * .5);
      if (t < W - L) { const a = anAnt(t, W - L); P.fx = -7 * S * a; P.rot = -.17 * a; P.pv = -1; P.sx = 1 - .07 * a; P.sy = 1 + .05 * a; P.jx = Math.sin(t * 46) * .8 * a * c01(t / W + .2) }
      else if (t < W) { const p = eOut((t - W + L) / L); P.fx = lerp(-7 * S, 12 * S, p); P.rot = lerp(-.17, .2, p); P.pv = 2; P.sx = lerp(.93, 1.13, p); P.sy = lerp(1.05, .95, p) }
      else { const v = eIO(c01((t - W) / an.R)); P.fx = 12 * S * (1 - v); P.rot = .2 * (1 - v); P.pv = 1; P.sx = lerp(1.13, 1, v); P.sy = lerp(.95, 1, v) }
    },
    over(c, an, t, P) {
      const W = an.W, L = Math.min(.14, W * .5), sd = an.n & 1 ? 1 : -1, half = (an.half || .9) * .94, R = (an.rr || an.r + 90) * .86, low = an.body === 'snake' || an.body === 'fish' || an.body === 'turtle', Z = VIEW.z;
      fxSweep(c, an.x0, an.y0, R, an.ang - half * sd, an.ang + half * sd, (t - (W - L)) / (L + .05), c01((t - W - .06) / .24), (low ? 15 : 21) * an.sq * Z, low ? 5 : an.body === 'ape' ? 24 * an.sq : 11 * an.sq, an.body === 'quad' ? 3 : 0);
    } },

  /* 抡臂：左右两臂轮着抡——一下高举过头往下砸，一下反手横着抡（立着的妖物的普通攻击） */
  抡臂: { R: .34,
    pose(an, t, P) {
      const W = an.W, S = an.sz, L = Math.min(.12, W * .5), D = clamp((an.gap || 0) + 10, 8, 40);
      if (an.n & 1) {
        if (t < W - L) { const a = anAnt(t, W - L); P.rot = -.2 * a; P.pv = -1; P.fx = -4 * S * a; P.up = 3 * a * an.sq }
        else if (t < W) { const p = eIn((t - W + L) / L); P.rot = lerp(-.2, .26, p); P.pv = 2; P.fx = lerp(-4 * S, D, p); P.up = 3 * (1 - p) * an.sq }
        else { const v = c01((t - W) / an.R), e = eIO(v); P.rot = .26 * (1 - e); P.pv = 1; P.fx = D * (1 - e); P.sy = 1 - .08 * Math.sin(c01(v * 2.5) * PI) }
      } else {
        if (t < W - L) { const a = anAnt(t, W - L); P.sx = 1 - .1 * a; P.fx = -6 * S * a; P.rot = .06 * a; P.pv = 1 }
        else if (t < W) { const p = eOut((t - W + L) / L); P.sx = lerp(.9, 1.13, p); P.fx = lerp(-6 * S, D + 4, p); P.rot = lerp(.06, -.08, p); P.pv = 2 }
        else { const v = eIO(c01((t - W) / an.R)); P.sx = lerp(1.13, 1, v); P.fx = (D + 4) * (1 - v); P.rot = -.08 * (1 - v); P.pv = -1 }
      }
    },
    over(c, an, t, P) {
      const W = an.W, L = Math.min(.12, W * .5), Z = VIEW.z, pr = (t - (W - L)) / (L + .03), fd = c01((t - W - .04) / .2);
      if (an.n & 1) fxArcV(c, P.bx + P.dir * P.bw * .12, P.by - P.bh * .52, P.bh * .78, -2.5, .55, P.dir, pr, fd, 15 * an.sq * Z);
      else fxSweep(c, an.x0, an.y0, an.r + (an.gap || 20) + 26, an.ang + .95, an.ang - .95, pr, fd, 15 * an.sq * Z, 20 * an.sq, 0);
      const p = anTgt(an, 30, 10); fxStar(c, p[0], p[1], t - W, 15 * an.sq * Z);
    } },

  /* 砸地：人立起来，砸下去；地上一圈震波、裂缝、碎石、尘土。圈在远处（分摊圈、点人脚下）的话那边也震一下 */
  砸地: { R: .6,
    pose(an, t, P) {
      const W = an.W, L = Math.min(.16, W * .5), RE = { quad: .44, ape: .24, bird: .2, snake: .3, fish: .3, turtle: .2, shard: .12, man: .1 }[an.body] || .3, hi = an.body === 'bird' ? 16 : 3;
      if (t < W - L) { const a = anAnt(t, W - L), k = W > 1.4 ? lerp(.28, 1, eIO(c01((t - (W - 1)) / .4))) : 1; P.rot = -RE * a * k; P.pv = -1; P.up = hi * a * k * an.sq; P.jx = Math.sin(t * 46) * .9 * a }
      else if (t < W) { const p = eIn((t - W + L) / L); P.rot = lerp(-RE, .12, p); P.pv = 2; P.up = hi * (1 - p) * an.sq }
      else { const v = c01((t - W) / an.R), q = Math.sin(c01(v * 2) * PI); P.rot = .12 * (1 - c01(v * 3)); P.pv = 1; P.sy = 1 - .2 * q; P.sx = 1 + .13 * q }
    },
    under(c, an, t) {
      const d = t - an.W, far = an.tx !== undefined && an.D > an.r + 40, R0 = far ? 40 * an.sq : an.tr || (an.a && an.a.r) || 70 * an.sq, fx0 = an.x0 + Math.cos(an.ang) * an.r * (far ? .8 : .35), fy0 = an.y0 + Math.sin(an.ang) * an.r * (far ? .8 : .35);
      if (d < 0 && an.W > .6) { const i = Math.floor(t / .34); fxDust(c, an.x0 - Math.cos(an.ang) * an.r * .6, an.y0 - Math.sin(an.ang) * an.r * .6, t - i * .34, { n: 2, sp: 18 * an.sz, r: 3.6 * an.sq, seed: i + 2, life: .34, al: .6 }) }
      fxCrack(c, fx0, fy0, R0 * .85, d, 1.3, an.n, far ? 6 : 9, an.sz > 1.5); fxRing(c, fx0, fy0, R0 * .2, R0 * 1.05, d, .42); fxRing(c, fx0, fy0, R0 * .1, R0 * .7, d - .09, .4);
      fxRocks(c, fx0, fy0, d, { n: far ? 6 : 10, sp: R0 * .9, vz: 190, r: 3.4 * an.sq, seed: an.n + 1 }); fxDust(c, fx0, fy0, d, { n: far ? 6 : 10, sp: R0, r: 6.5 * an.sq, seed: an.n });
      if (far) { const R = an.tr || 70; fxCrack(c, an.tx, an.ty, R * .9, d - .05, 1.3, an.n + 4, 9, an.sz > 1.5); fxRing(c, an.tx, an.ty, R * .2, R * 1.08, d - .05, .45, ANC.gold); fxRocks(c, an.tx, an.ty, d - .05, { n: 9, sp: R, vz: 200, r: 3.4 * an.sq, seed: an.n + 7 }); fxDust(c, an.tx, an.ty, d - .05, { n: 9, sp: R, r: 6.5 * an.sq, seed: an.n + 9 }) }
    } },

  /* 冲撞：低头刨地，冲出去带速度线和尘土，到头一个急停（内核在出手那一拍把它挪到头；这里让它提前一点起步、晚一点到） */
  冲撞: { R: .55,
    pose(an, t, P, u) {
      const W = an.W, S = an.sz, t0 = W - .1, q = (t - t0) / .22;
      if (q < 0) { const a = anAnt(t, t0), k = c01((t - (t0 - .4)) / .32); P.rot = (.14 + .08 * k) * a; P.pv = 1; P.fx = -(6 + 7 * k) * S * a + Math.sin(t * 11) * 1.3 * a; P.sy = 1 - .06 * a; P.jx = Math.sin(t * 46) * (.3 + k) * a; P.bt = ANQ.rt * 2.2 }
      else if (q < 1 && (an.mv || t < W + .07)) { const e = anChargeEnd(an, u), sx = an.mv ? an.ox : an.x0, sy = an.mv ? an.oy : an.y0; P.ax = lerp(sx, e[0], q); P.ay = lerp(sy, e[1], q); P.sx = 1.22; P.sy = .86; P.rot = .06; P.pv = 0; P.run = 1; P.bt = ANQ.rt * 3 }
      else if (an.mv) { const v = c01((t - t0 - .22) / (an.R - .12)); P.rot = -.16 * (1 - eOut(v)); P.pv = -1; P.sx = lerp(.9, 1, v); P.sy = lerp(1.06, 1, v) }
    },
    under(c, an, t, u) {
      const W = an.W, S = an.sz, t0 = W - .1, bx = an.x0 - Math.cos(an.ang) * an.r * .8, by = an.y0 - Math.sin(an.ang) * an.r * .8;
      if (t < t0) { const i = Math.floor(t / .3); for (let j = Math.max(0, i - 1); j <= i; j++) fxDust(c, bx, by, t - j * .3 - .06, { n: 3, sp: 34 * S, ang: an.ang + PI, half: .5, r: 4.6 * an.sq, seed: j + an.n, life: .5 }) }
      if (t < t0) return; const e = anChargeEnd(an, u), sx = an.mv ? an.ox : an.x0, sy = an.mv ? an.oy : an.y0;
      for (let j = 0; j < 6; j++) { const f = j / 5.5; fxDust(c, lerp(sx, e[0], f), lerp(sy, e[1], f), t - t0 - f * .22, { n: 3, sp: 26 * S, r: 6 * an.sq, seed: j + 3, life: .6 }) }
      if (an.mv) fxDust(c, e[0] + Math.cos(an.ang) * an.r, e[1] + Math.sin(an.ang) * an.r, t - t0 - .2, { n: 7, sp: 60 * S, ang: an.ang, half: .8, r: 7 * an.sq, seed: 9 });
    },
    over(c, an, t, P) { const q = (t - (an.W - .1)) / .22; if (q < 0 || q > 1.25) return; const ux = Math.cos(an.ang), uy = Math.sin(an.ang) * KY, l = Math.hypot(ux, uy) || 1; fxSpeed(c, P.X, P.Y - P.bh * .45, ux / l, uy / l, 64 * an.sq * VIEW.z, P.bh * .42, ANQ.now, 7, an.n) } },

  /* 撞晕：冲撞撞在柱子上——撞击的一下，弹回来，头上转星星 */
  撞晕: { R: 5,
    pose(an, t, P, u) {
      const S = an.sz; if (t < .09) { P.ax = lerp(an.fromX, u.x, t / .09); P.ay = lerp(an.fromY, u.y, t / .09); P.sx = 1.15; P.sy = .9; return }
      const b = c01((t - .09) / .4); P.fx = -15 * S * Math.sin(b * PI) * (1 - b * .3); P.up = Math.sin(b * PI) * 6 * an.sq; P.rot = -.3 * (1 - eOut(c01((t - .09) / .7))) + Math.sin(t * 5.5) * .05 * c01(t - .4); P.pv = -1; P.sx = t < .2 ? .86 : 1; P.sy = t < .2 ? 1.1 : .96;
    },
    under(c, an, t) { fxRocks(c, an.px, an.py, t - .09, { n: 10, sp: 80, vz: 210, r: 4, seed: an.n }); fxDust(c, an.px, an.py, t - .09, { n: 9, sp: 60, r: 8, seed: an.n + 2 }); fxRing(c, an.px, an.py, 10, 90, t - .09, .4) },
    over(c, an, t, P, u) { const p = anS(lerp(u.x, an.px, .6), lerp(u.y, an.py, .6), 34); fxStar(c, p[0], p[1], t - .09, 42 * VIEW.z, ANC.red, .3); if (t > .35 && t < an.R - .15) { const h = anPt(P, .72, 1.1); fxDizzy(c, h[0], h[1], ANQ.now, P.bw * .22) } } },

  /* 咆哮：先吸一口气，仰头张嘴，一圈圈声浪 */
  咆哮: { R: .95, W0: .2,
    pose(an, t, P) {
      const W = an.W, L = Math.min(.2, W * .5), RO = { quad: .3, ape: .16, bird: .12, snake: .25, fish: .2, turtle: .16, shard: .1, man: .08 }[an.body] || .2, hold = an.R * .72;
      if (t < W - L) { const a = anAnt(t, W - L); P.sy = 1 - .08 * a; P.sx = 1 + .05 * a; P.rot = .07 * a; P.pv = 1; P.fx = -3 * an.sz * a; P.mouth = .2 * a }
      else { const k = eOut(c01((t - W + L) / L)) * (1 - eIO(c01((t - W - hold) / (an.R - hold)))); P.rot = -RO * k; P.pv = -1; P.sy = 1 + .07 * k; P.sx = 1 - .03 * k; P.mouth = k; P.jx = Math.sin(t * 52) * 1.5 * k }
    },
    under(c, an, t) { const d = t - an.W; fxRing(c, an.x0, an.y0, an.r, an.r + 70 * an.sq, d + .05, .5); fxRing(c, an.x0, an.y0, an.r, an.r + 70 * an.sq, d - .2, .5); fxDust(c, an.x0, an.y0, d + .05, { n: 7, sp: an.r + 34 * an.sq, r: 5 * an.sq, seed: an.n, rise: .4 }) },
    over(c, an, t, P, u) { const W = an.W, L = Math.min(.2, W * .5), h = anHead(P, u); fxWaves(c, h[0] + P.dir * 4, h[1], P.dir > 0 ? -.3 : PI + .3, t - (W - L * .5), { n: 5, gap: .14, sp: 78 * an.sq * VIEW.z, life: .5, col2: ANC.red }) } },

  /* 嗥叫：鼻子朝天，长长一声 */
  嗥叫: { R: 1.15, W0: .2,
    pose(an, t, P) {
      const W = an.W, L = Math.min(.24, W * .5), hold = an.R * .75;
      if (t < W - L) { const a = anAnt(t, W - L); P.sy = 1 - .12 * a; P.sx = 1 + .06 * a; P.rot = .08 * a; P.pv = 1; P.fx = -3 * an.sz * a }
      else { const k = eOut(c01((t - W + L) / L)) * (1 - eIO(c01((t - W - hold) / (an.R - hold)))); P.rot = -.62 * k; P.pv = -1; P.sy = 1 + .05 * k; P.mouth = k; P.jx = Math.sin(t * 40) * .9 * k }
    },
    under(c, an, t) { fxRing(c, an.x0, an.y0, an.r, an.r + 80 * an.sq, t - an.W + .05, .6); fxRing(c, an.x0, an.y0, an.r, an.r + 80 * an.sq, t - an.W - .25, .6) },
    over(c, an, t, P, u) { const W = an.W, L = Math.min(.24, W * .5), h = anHead(P, u); fxWaves(c, h[0], h[1] - 2, P.dir > 0 ? -1.05 : PI + 1.05, t - (W - L * .4), { n: 6, gap: .15, sp: 70 * an.sq * VIEW.z, life: .55, half: .7 }) } },

  /* 喷吐：鼓一口气，张嘴往前喷一片 */
  喷吐: { R: .6,
    pose(an, t, P) {
      const W = an.W, S = an.sz, L = Math.min(.1, W * .5);
      if (t < W - L) { const a = anAnt(t, W - L); P.fx = -5 * S * a; P.rot = -.1 * a; P.pv = -1; P.sy = 1 + .06 * a; P.sx = 1 - .04 * a; P.mouth = .25 * a; P.jx = Math.sin(t * 46) * .6 * a }
      else if (t < W) { const p = eOut((t - W + L) / L); P.fx = lerp(-5 * S, 7 * S, p); P.rot = lerp(-.1, .13, p); P.pv = 2; P.mouth = .25 + .75 * p }
      else { const v = c01((t - W) / an.R), e = eIO(c01((v - .55) / .45)); P.fx = 7 * S * (1 - e); P.rot = .13 * (1 - e); P.pv = 1; P.mouth = 1 - c01((v - .6) / .3); P.jx = v < .6 ? Math.sin(t * 50) * 1 : 0 }
    },
    over(c, an, t, P, u) {
      const h = anHead(P, u), col = anCol(an.a), Z = VIEW.z, d = t - an.W; let p = anTgt(an, 26, 6); const L = Math.hypot(p[0] - h[0], p[1] - h[1]);
      if (!an.tu && an.tx === undefined) p = [h[0] + P.dir * 110 * an.sq * Z, h[1] + 6]; else if (L > 260 * Z) p = [h[0] + (p[0] - h[0]) / L * 260 * Z, h[1] + (p[1] - h[1]) / L * 260 * Z];
      fxSpray(c, h[0] + P.dir * 3, h[1], p[0], p[1], d + .04, { col: col[0], col2: col[1], spread: 24 * an.sq, seed: an.n });
      if (an.tu && d > .2 && d < .6) fxWaves(c, p[0], p[1] + 10 * Z, -PI / 2, d - .2, { n: 2, gap: .12, sp: 26 * Z, life: .35, half: 1.2, col: col[1], r0: 6 });
    } },

  /* 顶角：低头，猛地往上一挑（长角的妖物的普通攻击） */
  顶角: { R: .36,
    pose(an, t, P) {
      const W = an.W, S = an.sz, L = Math.min(.11, W * .4), D = clamp((an.gap || 0) + 10, 8, 40);
      if (t < W - L) { const a = anAnt(t, W - L); P.rot = .22 * a; P.pv = 1; P.fx = -6 * S * a; P.sy = 1 - .05 * a }
      else if (t < W) { const p = eOut((t - W + L) / L); P.rot = lerp(.22, -.3, p); P.pv = 2; P.fx = lerp(-6 * S, D, p); P.up = Math.sin(p * PI) * 4 * an.sq }
      else { const v = eIO(c01((t - W) / an.R)); P.rot = -.3 * (1 - v); P.pv = -1; P.fx = D * (1 - v) }
    },
    over(c, an, t, P) {
      const W = an.W, L = Math.min(.11, W * .4), Z = VIEW.z; fxArcV(c, P.bx + P.dir * P.bw * .2, P.by - P.bh * .38, P.bh * .62, .9, -1.25, P.dir, (t - (W - L)) / (L + .03), c01((t - W - .04) / .2), 13 * an.sq * Z, { edge: ANC.gold });
      const p = anTgt(an, 30, 10); fxStar(c, p[0], p[1], t - W, 14 * an.sq * Z);
    } },

  /* 甩尾：身子转一整圈，尾巴贴着地扫一圈（蛇、鱼、龟的身边一圈） */
  甩尾: { R: .45,
    pose(an, t, P) {
      const W = an.W, L = Math.min(.26, W * .5);
      if (t < W - L) { const a = anAnt(t, W - L); P.sx = 1 - .13 * a; P.sy = 1 + .07 * a; P.rot = -.06 * a; P.jx = Math.sin(t * 46) * .8 * a }
      else if (t < W + .04) { const q = c01((t - W + L) / (L + .04)), cs = Math.cos(q * TAU); P.sx = (cs < 0 ? -1 : 1) * Math.max(.22, Math.abs(cs)) * 1.08; P.up = Math.sin(q * PI) * 3 * an.sq }
      else { const v = c01((t - W) / an.R), q = Math.sin(c01(v * 2) * PI); P.sx = 1 + .08 * q; P.sy = 1 - .08 * q }
    },
    under(c, an, t) { const R = an.tr || (an.a && an.a.r) || 90; fxDust(c, an.x0, an.y0, t - an.W + .08, { n: 10, sp: R * .9, r: 5.5 * an.sq, seed: an.n, rise: .5 }) },
    over(c, an, t, P) { const W = an.W, L = Math.min(.26, W * .5), R = (an.tr || (an.a && an.a.r) || 90) * .84, sd = P.dir; fxSweep(c, an.x0, an.y0, R, an.ang + PI * sd, an.ang + PI * sd + TAU * sd * 1.02, (t - (W - L)) / (L + .04), c01((t - W - .05) / .22), 15 * an.sq * VIEW.z, 5, 0, { tail: 2.2 }) } },

  /* 蓄力：压低身子发抖，白点往嘴里聚成一颗珠子；读完往后一坐放出去（读条） */
  蓄力: { R: .45,
    pose(an, t, P) {
      const W = an.W, S = an.sz;
      if (t < W) { const a = anAnt(t, W), u = t / W; P.sy = 1 - .09 * a; P.sx = 1 + .05 * a; P.rot = .05 * a; P.pv = 1; P.jx = Math.sin(t * 46) * (.3 + u) * a; P.mouth = .3 + .7 * u }
      else { const v = c01((t - W) / an.R), k = (1 - v) * (1 - v); P.fx = -9 * S * k; P.rot = -.16 * k; P.pv = -1; P.mouth = 1 - v }
    },
    under(c, an, t) { fxRing(c, an.x0, an.y0, an.r * .6, an.r + 60 * an.sq, t - an.W, .4, anCol(an.a)[1]) },
    over(c, an, t, P, u) { const h = anHead(P, u), col = anCol(an.a), Z = VIEW.z, x = h[0] + P.dir * 5 * Z, d = t - an.W; if (d < 0) fxGather(c, x, h[1], t / an.W, t, col[0], 30 * an.sq * Z); else fxStar(c, x, h[1], d, 20 * an.sq * Z, col[0], .22) } },

  /* 捶胸：立直了左右捶胸、头上冒火，接着压着身子追人（追猎） */
  捶胸: { R: .9,
    pose(an, t, P) { const k = eOut(c01(t / .12)) * (1 - eIO(c01((t - .7) / .2))); P.rot = -.15 * k; P.pv = -1; P.sy = 1 + .08 * k; P.up = 2 * k; P.jx = Math.sin(t * 30) * 2.6 * k; P.mouth = k },
    under(c, an, t) { for (let i = 0; i < 3; i++) fxRing(c, an.x0, an.y0, an.r * .8, an.r + 46 * an.sq, t - .1 - i * .22, .32, ANC.red) },
    over(c, an, t, P, u) {
      const Z = VIEW.z; for (let i = 0; i < 6; i++) { const p = anPt(P, .58 + (i % 2 ? .12 : -.1), .5); fxStar(c, p[0], p[1], t - .08 - i * .11, 9 * an.sq * Z, ANC.paper, .14) }
      if (t < .82) { const p = anPt(P, .5, 1.12); fxAnger(c, p[0] - P.dir * 8, p[1], 5.5 * an.sq, t) } const h = anHead(P, u); fxWaves(c, h[0], h[1], P.dir > 0 ? -.3 : PI + .3, t - .15, { n: 3, gap: .18, sp: 60 * an.sq * Z, life: .45, col: ANC.red });
    } },

  /* —— 人形的（FIG 现有的「劈」：0–.32 举起来，.32–.52 劈下去，.52–1 收回去）—— */
  /* 抡钩：抡兵器。扇形的招再叠一道大弧 */
  抡钩: { R: .45,
    pose(an, t, P) {
      const W = an.W, S = an.sz, L = Math.min(.1, W * .45);
      if (t < W - L) { const a = c01(t / Math.max(.05, Math.min(.28, (W - L) * .7))); P.fig = .32 * eOut(a); P.fx = -3 * S * a; if (W > .6) P.jx = Math.sin(t * 46) * .5 * a }
      else if (t < W) { const p = (t - W + L) / L; P.fig = .32 + .2 * p; P.fx = lerp(-3 * S, 7 * S, p) }
      else { const v = c01((t - W) / an.R); P.fig = .52 + .48 * v; P.fx = 7 * S * (1 - eIO(v)) }
    },
    over(c, an, t, P) { if (!an.rr) return; const W = an.W, L = Math.min(.1, W * .45), sd = an.n & 1 ? 1 : -1, half = (an.half || .9) * .94; fxSweep(c, an.x0, an.y0, an.rr * .86, an.ang - half * sd, an.ang + half * sd, (t - (W - L)) / (L + .05), c01((t - W - .06) / .24), 19 * an.sq * VIEW.z, 24 * an.sq, 0, { col: ANC.steel, edge: ANC.paper }) } },

  /* 甩钩：钩链先在头顶抡圈，顺着线甩出去；钩中了就绷直把人拽回来，没中就慢慢收 */
  甩钩: { R: .55, snd: [.14, 'swing', .7],
    pose(an, t, P) {
      const W = an.W, S = an.sz, L = .14;
      if (t < W - L) { const a = c01(t / .22); P.fig = .32 * eOut(a); P.rot = Math.sin(t * 13) * .035 * a; P.jx = Math.cos(t * 13) * 1.2 * a }
      else if (t < W) { const p = (t - W + L) / L; P.fig = .32 + .2 * p; P.fx = 6 * S * eOut(p) }
      else { const v = c01((t - W) / an.R); P.fig = v < .55 ? .52 : .52 + .48 * (v - .55) / .45; P.fx = 6 * S * (1 - eIO(v)) - (an.got ? 3 * S * Math.sin(c01(v * 2.2) * PI) : 0) }
    },
    under(c, an, t) { const g = an.got; if (!g) return; const d = t - an.W, ex = an.x0 + Math.cos(an.ang) * (an.r + 24), ey = an.y0 + Math.sin(an.ang) * (an.r + 24); for (let j = 0; j < 5; j++) { const f = j / 4; fxDust(c, lerp(g.ox, ex, f), lerp(g.oy, ey, f), d - f * .1, { n: 2, sp: 18, r: 5, seed: j + 1, life: .5 }) } },
    over(c, an, t, P) {
      const W = an.W, L = .14, Z = VIEW.z, S = an.sq, len = (an.a && an.a.len) || 300, d = t - W;
      if (t < W - L) {      // 头顶抡圈
        const cx = P.X + P.dir * 2 * Z, cy = P.Y - P.bh * 1.16, a = t * 15 * P.dir, rx = 25 * S * Z, ry = 8 * S * Z, k = c01(t / .2), hx = cx + Math.cos(a) * rx * k, hy = cy + Math.sin(a) * ry * k;
        fxCres(c, (q, r) => [cx + Math.cos(q) * r * k, cy + Math.sin(q) * r * ry / rx * k], rx, a - 2.4 * P.dir, a, 1, 0, 3.2 * Z, { al: .55, tail: 2.4, edge: ANC.steel }); fxChain(c, cx, cy + 8 * Z, hx, hy, 0, a + PI / 2 * P.dir);
        return;
      }
      let far; if (d < 0) far = lerp(an.r + 10, len, eOut((t - W + L) / L)); else if (an.got) far = lerp(len * .7, an.r + 22, eIO(c01(d / .2))); else far = lerp(len, an.r + 8, eIO(c01((d - .06) / .42)));
      if (d > (an.got ? .3 : .5)) return; const h = anPt(P, .86, .62), p = anS(an.x0 + Math.cos(an.ang) * far, an.y0 + Math.sin(an.ang) * far, 22), sag = d < 0 || an.got ? 0 : Math.sin(c01(d / .45) * PI) * 12 * Z;
      fxChain(c, h[0], h[1], p[0], p[1], sag, Math.atan2(p[1] - h[1], p[0] - h[0])); if (d >= 0 && an.got) fxStar(c, p[0], p[1], d, 16 * Z, ANC.paper, .16);
    } },

  /* 投掷：抡起来扔出去——一颗土雷划个弧落在圈里，冒着火星等着炸 */
  投掷: { R: .5,
    pose(an, t, P) {
      const TR = Math.min(.3, an.W * .4);
      if (an.body === 'man') { if (t < TR - .08) P.fig = .32 * eOut(c01(t / (TR - .08))); else if (t < TR + .06) P.fig = .32 + .2 * (t - TR + .08) / .14; else if (t < TR + .45) P.fig = .52 + .48 * (t - TR - .06) / .39 }
      else if (t < TR) { P.rot = -.2 * eOut(t / TR); P.pv = -1 } else if (t < TR + .4) { const v = (t - TR) / .4; P.rot = lerp(.18, 0, eIO(v)); P.pv = 1; P.fx = 6 * an.sz * (1 - v) }
    },
    under(c, an, t) { if (an.tx === undefined) return; const d = t - an.W, R = an.tr || 60; fxCrack(c, an.tx, an.ty, R * .75, d, 1.2, an.n, 7, 1); fxRing(c, an.tx, an.ty, R * .2, R * 1.1, d, .4, ANC.gold); fxDust(c, an.tx, an.ty, d, { n: 10, sp: R, r: 7, seed: an.n }); fxRocks(c, an.tx, an.ty, d, { n: 9, sp: R, vz: 210, seed: an.n + 2 }) },
    over(c, an, t, P) {
      if (an.tx === undefined) return; const W = an.W, TR = Math.min(.3, W * .4), F = clamp(W - TR - .25, .2, .7), Z = VIEW.z, f = (t - TR) / F, s = 4.6 * Z;
      if (t < TR) { const h = anPt(P, .2, 1.06); fxBomb(c, h[0], h[1], s, t, 1) }
      else if (t < W) { const k = c01(f), bn = f > 1 ? Math.abs(Math.sin((f - 1) * 9)) * 6 * Math.max(0, 1 - (f - 1) * 2.5) : 0, p = anS(lerp(an.x0, an.tx, k), lerp(an.y0, an.ty, k), lerp(46, 5, k) + Math.sin(k * PI) * (50 + an.D * .12) + bn); fxBomb(c, p[0], p[1], s, t, 1) }
      else { const p = anS(an.tx, an.ty, 16); fxStar(c, p[0], p[1], t - W, 46 * Z, ANC.gold, .3); fxStar(c, p[0], p[1], t - W - .03, 26 * Z, ANC.red, .26) }
    } },

  /* 晶刺：身子往下一沉、发抖，地里先冒尖，到点一下蹿出来（蹿出来的那部分在 anGround 里，跟着内核的「到点」事件走） */
  晶刺: { R: .5, zfx: 'spike',
    pose(an, t, P) {
      const W = an.W; if (t < W) { const a = anAnt(t, W); P.sy = 1 - .2 * a; P.sx = 1 + .1 * a; P.jx = Math.sin(t * 46) * (.5 + t / W) * a }
      else { const v = c01((t - W) / an.R), q = Math.sin(c01(v * 1.6) * PI); P.up = 7 * q * an.sq; P.sy = 1 + .14 * q; P.sx = 1 - .08 * q }
    },
    under(c, an, t) { for (const z of an.zs) if (z.t > 0) fxSpike(c, z.x, z.y, z.r, -1, c01(1 - z.t / z.dur)) },
    over(c, an, t, P) { if (t < an.W) { const p = anPt(P, .5, .5), col = ANC.crL; fxGather(c, p[0], p[1] - P.bh * .5, t / an.W * .5, t, col, 26 * an.sq * VIEW.z) } } },
};

/* 接进每一拍：drainEvents 之前先看一眼这一拍的事件（这样不用改 70_main.js 和 drainEvents 里别人也在改的那几行） */
{ const drain0 = drainEvents; drainEvents = function (G) { anTick(G); drain0(G) } }
