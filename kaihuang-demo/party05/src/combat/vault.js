/* ---------- 首领的机制（六）：第五个小副本「北极天柜」 ----------
   写法照凶水泽的「首领的机制（二）」：mech6Stage 进关清状态、mech6Tick 每拍结算、mech6Duty 电脑队友（和开着自动的玩家）该去哪、mech6Reset 脱战清状态、
   mech6Down 九凤涅槃（挂在 kill 里）、m6FlankK 翻鳞（挂在 dealDmg 里：打在鳞甲上只算三成半）。
   挂进 20_sim.js 旧流程的都是单独一行（kill、dealDmg、mobReset、mechTick、mechDuty、nextStage），都先看 G.m6 / tg.m6fl，别的副本碰都不碰。
   机制写在 MOB[..].m6 里，不走 mobAbil（免得跟别人改同一行）：mech6Tick 自己倒数、自己出招；「一次一样」的（伏听、循迹、镇龙符）同一时间只走一样，翻鳞、火迹是一直在的。
   一号 巴蛇：伏听（它伏地听动静——谁在动咬谁，站着别动）、循迹（盯上一个人的气味：他走过的路，过几秒巴蛇照原样滑一遍——带着它往没人的地方走）；
   二号 龙螭：翻鳞（一身鳞甲只露一面，鳞缝隔一阵翻到另一面——绕到露出来的那一面打）、镇龙符（地上亮一道符——坦克把它引上去，镇住 6 秒；引不上去它更凶）；
   三号 九凤：火迹（站在一个地方久了脚下起火——坦克牵着它走）、九首环顾（半血以后：跟巴蛇的伏听一样，谁动啄谁）、涅槃（打空了化成火茧——15 秒内打碎，不然浴火重生）。
   内核的规矩照旧：随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2；别的副本 G.m6 是 null，这里一个随机数都不取，原来的指纹不会变。 */
function mech6Stage(G) {
  G.m6 = null; for (const p of G.party) p.m6x = p.m6y = 0;
  const us = G.units.filter(e => e.team === 1 && e.def.m6); if (!us.length) return;
  for (const e of us) { e.m6t = e.def.m6.map(a => ({ a, t: a.first || 0 })); const fl = e.def.m6.find(a => a.k === 'flank'); if (fl) e.m6fl = { a: fl, dir: PI, nd: null, t: fl.first } }
  G.m6 = { us, still: null, trail: null, seal: null, fire: [], dw: null, go: null, fireAcc: 0 };
}
function mech6Reset(G, e) {      // 脱战（多半是团灭）：机制全清，招从头倒数
  const M = G.m6; if (!M || M.us.indexOf(e) < 0) return;
  M.still = M.trail = M.seal = M.dw = M.go = null; M.fire.length = 0; e.m6egg = null; for (const s of e.m6t) s.t = s.a.first || 0; if (e.m6fl) { e.m6fl.dir = PI; e.m6fl.nd = null; e.m6fl.t = e.m6fl.a.first }
}
const m6Busy = M => !!(M.still || M.trail || M.seal);
function mech6Tick(G, dt) {
  const M = G.m6; if (!M || G.state !== 'play') return;
  for (const e of M.us) if (e.alive && e.combat && !e.reset) {
    for (const s of e.m6t) { if (!s.a.cd || s.a.k === 'flank') continue; if (s.a.below && e.hp > e.hpMax * s.a.below) s.t = Math.max(s.t, s.a.first); else s.t -= dt }      // below：血掉到这条线以下才开始倒数
    if (e.stun > 0 || e.bc || e.swing || e.lock > 0 || e.m6egg) continue;
    for (const s of e.m6t) if (s.a.cd && s.a.k !== 'flank' && s.t <= 0 && m6Fire(G, e, s)) { s.t = s.a.cd + G.rnd() * 2; e.lock = 1; break }
  }
  if(G.tw&&G.ks?.lv>=15&&G.dgId==='tiangui')twHighTrail(G,dt);
  m6Still(G, dt); m6Trail(G, dt); m6Flank(G, dt); m6Seal(G, dt); m6Scorch(G, dt); m6Egg(G, dt);
}
/* 出招。返回 true = 出了；false = 这会儿不合适（别的机制正在走），下一拍再问 */
function m6Fire(G, e, s) {
  const M = G.m6, a = s.a; if (m6Busy(M)) return false;
  const react = () => { for (const p of G.party) p.ai.m6r = G.t + .25 + G.rnd() * .55 };
  switch (a.k) {
    case 'still': {      // 伏听 / 九首环顾：伏下不动（读条的样子），先预警，再听；谁动咬谁
      if(e.twHigh&&G.ks.fire)return false;
      M.still = { s: e.id, warn: a.warn, wd: a.warn, t: a.t, dur: a.t, a, hit: {}, n: 0 };
      e.bc = { id: 'still', n: a.n, t: 0, dur: a.warn + a.t, intr: 0, hard: 1 }; e.swing = null; e.act = 'cast'; e.actT = 0; e.actId = 'still'; react();
      ev(G, { k: 'm6still', u: e.id, n: a.n, warn: a.warn, t: a.t, boss: e.kind === 'boss' ? 1 : 0 }); return true;
    }
    case 'trail': {      // 循迹：盯上一个人（不盯坦克，隔一次必盯玩家），记下他接下来 rec 秒走过的路
      const t = pickMarks(G, e, 1, 'm6trN')[0]; if (!t) return false;
      M.trail = { s: e.id, id: t.id, rec: a.rec, rd: a.rec, pts: [[t.x, t.y]], go: null, a, hit: {} }; t.ai.m6flee = null;
      e.act = 'raise'; e.actT = 0; e.actId = 'trail'; e.swing = null; ev(G, { k: 'm6trail', u: e.id, t: t.id, n: a.n, rec: a.rec }); return true;
    }
    case 'seal': {       // 镇龙符：在它侧面（离队伍远的那一边）亮一道符
      const tk = G.tank && G.tank.alive ? G.tank : null, ba = tk ? datan2(tk.y - e.y, tk.x - e.x) : e.face; let best = null, bs = -1e9;
      for (const sg of [1, -1]) for (const da of [PI / 2, PI / 3, PI * 2 / 3]) {
        const ang = ba + sg * da, q = { x: e.x + dcos(ang) * a.dist, y: e.y + dsin(ang) * a.dist, r: a.r + 60 };
        // 长图的通用边界还包括入口桥。镇龙符限定在螭蟠台内，和独立房间一样给坦克留出符后站位。
        const arena = G.tw?.arena;
        if (arena?.id === e.id) {
          q.x = clamp(q.x, arena.x - arena.w / 2 + q.r, arena.x + arena.w / 2 - q.r);
          q.y = clamp(q.y, arena.y - arena.h / 2 + q.r, arena.y + arena.h / 2 - q.r);
        }
        clampB(G, q); const d = len2(q.x - e.x, q.y - e.y); if (d < a.dist * .6) continue;
        let near = 1e9; for (const p of G.party) if (p.alive && p !== tk) near = Math.min(near, len2(p.x - q.x, p.y - q.y)); const sc = near + d * .3 + G.rnd() * 40; if (sc > bs) { bs = sc; best = q } }
      if (!best) return false; M.seal = { s: e.id, x: best.x, y: best.y, r: a.r, t: a.t, dur: a.t, a };
      e.act = 'raise'; e.actT = 0; e.actId = 'seal'; react(); ev(G, { k: 'm6seal', u: e.id, n: a.n, x: best.x, y: best.y, t: a.t }); return true;
    }
  }
  return false;
}
/* —— 伏听：先 warn 秒预警，再 t 秒里谁挪了步（一拍走出 3 码以上，冲锋、闪现都算）就咬谁，一人一次 —— */
function m6Still(G, dt) {
  const M = G.m6, S = M.still; if (!S) return; const src = G.byId[S.s]; if (!src || !src.alive || src.reset || src.m6egg) { M.still = null; return }
  if (S.warn > 0) { S.warn -= dt; if (S.warn <= 0) { for (const p of G.party) { p.m6x = p.x; p.m6y = p.y } ev(G, { k: 'm6listen', u: src.id, t: S.t }) } return }
  S.t -= dt;
  for (const p of G.party) {
    if (!p.alive) continue; const mv = len2(p.x - p.m6x, p.y - p.m6y) > 3; p.m6x = p.x; p.m6y = p.y; if (!mv || S.hit[p.id]) continue;
    S.hit[p.id] = 1; S.n++; src.face = datan2(p.y - src.y, p.x - src.x); src.act = 'atk'; src.actT = 0; src.actId = 'stillBite';
    ev(G, { k: 'm6stillHit', u: src.id, t: p.id });
    if(src.twHigh)twHighHit(G,src,p,twHighWavePct(G));
    else dealDmg(G, src, p, p.hpMax * S.a.pct * src.dmgK, { raw: 1 });
    if (G.state !== 'play') return;
  }
  if (S.t <= 0) { ev(G, { k: 'm6stillEnd', u: src.id, n: S.n }); M.still = null }
}
/* —— 循迹：先记路（被盯的人每走 step 码记一个点），记完后巴蛇从自己那儿出发、沿着这条路滑过去；
   路上一段段红线（普通的直线范围，到点就砸，电脑照平常躲红圈的办法躲），它滑到哪段哪段砸；最后停在被盯的人最后站的地方 —— */
function m6Trail(G, dt) {
  const M = G.m6, T = M.trail; if (!T) return; const src = G.byId[T.s], a = T.a; if (!src || !src.alive || src.reset || src.m6egg) { M.trail = null; return }
  if (!T.go) {
    const u = G.byId[T.id]; T.rec -= dt;
    if (u && u.alive) { const L = T.pts[T.pts.length - 1]; if (len2(u.x - L[0], u.y - L[1]) >= a.step) T.pts.push([u.x, u.y]) }
    if (T.rec > 0 && u && u.alive) return;
    if (u && u.alive) { const L = T.pts[T.pts.length - 1]; if (len2(u.x - L[0], u.y - L[1]) > 8) T.pts.push([u.x, u.y]); u.ai.m6flee = null }
    const path = [[src.x, src.y]].concat(T.pts), cum = [0]; for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + len2(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const K = src.pow * src.dmgK, total = cum[cum.length - 1];
    for (let i = 1; i < path.length; i++) { const p0 = path[i - 1], p1 = path[i], sl = cum[i] - cum[i - 1]; if (sl < 1) continue; const z=addZone(G, { kind: 'line', x: p0[0], y: p0[1], a: datan2(p1[1] - p0[1], p1[0] - p0[0]), len: sl, w: a.w, t: a.warn + cum[i - 1] / a.spd + .03, dmg: a.dmg * K, s: src.id, n: a.n, m6tr: 1 });
      if(src.twHigh)z.twTrailHits=T.hit
    }      /* 蛇头一进这一段就砸（等它滑到段尾再砸，人已经被它的身子挤开了） */
    T.go = { path, cum, total, t: -a.warn };
    src.bc = { id: 'trail', n: a.n, t: 0, dur: a.warn + total / a.spd + .3, intr: 0, hard: 1 }; src.swing = null; src.act = 'charge'; src.actT = 0; src.actId = 'trail';
    ev(G, { k: 'm6trailGo', u: src.id, t: T.id, len: Math.round(total) }); return;
  }
  for (const z of G.zones) if (z.m6tr && z.t <= dt + 1e-6) for (const p of G.party) if (p.alive && !T.hit[p.id] && inZone(z, p.x, p.y, 0)) { T.hit[p.id] = 1; ev(G, { k: 'm6trailHit', t: p.id, u: src.id }) }      // 记下谁挨了（统计用；伤害照普通直线范围走）
  const g = T.go; g.t += dt; if (g.t < 0) return;
  const d = Math.min(g.total, g.t * a.spd); let i = 1; while (i < g.path.length - 1 && g.cum[i] < d) i++;
  const p0 = g.path[i - 1], p1 = g.path[i], sl = Math.max(1, g.cum[i] - g.cum[i - 1]), k = clamp((d - g.cum[i - 1]) / sl, 0, 1);
  src.x = p0[0] + (p1[0] - p0[0]) * k; src.y = p0[1] + (p1[1] - p0[1]) * k; clampB(G, src); if (len2(p1[0] - p0[0], p1[1] - p0[1]) > 1) src.face = datan2(p1[1] - p0[1], p1[0] - p0[0]); src.moving = 1;
  if (d >= g.total) { ev(G, { k: 'm6trailEnd', u: src.id, n: Object.keys(T.hit).length }); M.trail = null; if (src.bc && src.bc.id === 'trail') src.bc = null; src.act = '' }
}
/* —— 翻鳞：鳞缝在哪一面（相对它的朝向：PI 背后、±PI/2 两侧），隔一阵翻到另一面（先 warn 秒预告）。打在鳞缝那一面 ×good，别的地方 ×bad —— */
function m6Flank(G, dt) {
  for (const e of G.m6.us) { const F = e.m6fl; if (F && !e.alive && !F.done) { F.done = 1; ev(G, { k: 'm6flankStat', u: e.id, bg: F.bg || 0, bx: F.bx || 0, pg: F.pg || 0, px: F.px || 0, boss: e.kind === 'boss' ? 1 : 0 }) }      // 打完报一次：几下打在鳞缝上
    if (!F || !e.alive || !e.combat || e.reset) continue; const a = F.a;
    F.t -= dt;
    if (F.nd === null && F.t <= a.warn) { const opts = [PI, PI / 2, -PI / 2].filter(v => v !== F.dir); F.nd = opts[Math.floor(G.rnd() * opts.length)]; ev(G, { k: 'm6flankWarn', u: e.id, d: m6Side(F.nd), boss: e.kind === 'boss' ? 1 : 0 }) }
    if (F.t <= 0 && F.nd !== null) { F.dir = F.nd; F.nd = null; F.t = a.cd + G.rnd() * 2; for (const p of G.party) p.ai.m6r = G.t + .2 + G.rnd() * .5; if (e.kind === 'boss') { e.act = 'raise'; e.actT = 0; e.actId = 'flank' } ev(G, { k: 'm6flank', u: e.id, d: m6Side(F.dir), boss: e.kind === 'boss' ? 1 : 0 }) } }
}
const m6Side = d => d > 3 ? 0 : d > 0 ? 1 : -1;      // 0 背后，1 它的右手边（朝向 +90°），-1 左手边
function m6FlankK(tg, src) {      /* 挂在 dealDmg 里：打它的人站在鳞缝那一面才打得进去 */
  const F = tg.m6fl; if (!F || !tg.alive) return 1; const ok = Math.abs(angDiff(tg.face + F.dir, datan2(src.y - tg.y, src.x - tg.x))) <= F.a.arc, k = src.kind === 'pc' ? 'p' : 'b';      // 记一笔：打在鳞缝上的有多少（统计用，不影响结算）
  F[k + (ok ? 'g' : 'x')] = (F[k + (ok ? 'g' : 'x')] || 0) + 1; return ok ? F.a.good : F.a.bad;
}
const m6FlankOk = (e, u, dir, m) => { const F = e.m6fl; return !F || Math.abs(angDiff(e.face + (dir === undefined ? F.dir : dir), datan2(u.y - e.y, u.x - e.x))) <= F.a.arc - (m === undefined ? .12 : m) };      // 电脑留 0.12 的余量，画面提示不留
/* —— 镇龙符：亮 t 秒；它的身子进了符的圈就被镇住（晕 stun 秒，多挨 vuln）；到时没引上去，它更凶一截 —— */
function m6Seal(G, dt) {
  const M = G.m6, S = M.seal; if (!S) return; const src = G.byId[S.s]; if (!src || !src.alive || src.reset) { M.seal = null; return }
  S.t -= dt; const a = S.a;
  if (len2(src.x - S.x, src.y - S.y) <= S.r) { M.seal = null; src.stun = Math.max(src.stun, a.stun); src.vulnT = a.stun; src.vulnK = a.vuln; src.bc = null; src.swing = null; src.act = ''; src.actT = 0; src.actId = 'sealed'; ev(G, { k: 'm6sealOk', u: src.id, x: S.x, y: S.y, t: a.stun }); return }
  if (S.t <= 0) { M.seal = null; src.dmgK *= a.fail; src.m6sf = (src.m6sf || 0) + 1; src.act = 'raise'; src.actT = 0; src.actId = 'sealFail'; ev(G, { k: 'm6sealFail', u: src.id, n: src.m6sf }) }
}
/* —— 火迹：九凤在一个地方站满 dwell 秒，脚下起一片火（留 life 秒，最多 max 片）；站在火里每 tick 秒掉 pct（伏听的时候不起火，免得逼人动） —— */
function m6Scorch(G, dt) {
  const M = G.m6; let e = null, a = null; for (const u of M.us) { const q = u.def.m6.find(o => o.k === 'scorch'); if (q) { e = u; a = q } } if (!e) return;
  for (let i = M.fire.length - 1; i >= 0; i--) { const f = M.fire[i]; f.t -= dt; if (f.t <= 0) M.fire.splice(i, 1) }
  if (e.alive && e.combat && !e.reset && !e.m6egg && !M.still) {
    if (!M.dw || len2(e.x - M.dw.x, e.y - M.dw.y) > 30) M.dw = { x: e.x, y: e.y, t: 0 }; M.dw.t += dt;
    if (M.dw.t >= a.dwell) { M.fire.push({ x: e.x, y: e.y, r: a.r, t: a.life, dur: a.life }); if (M.fire.length > a.max) M.fire.shift(); M.dw.t = -1.5; e.act = 'raise'; e.actT = 0; e.actId = 'scorch'; ev(G, { k: 'm6scorch', u: e.id, x: e.x, y: e.y, r: a.r }) }
  }
  if (!M.fire.length) return; M.fireAcc += dt; if (M.fireAcc < a.tick) return; M.fireAcc -= a.tick;
  for (const p of G.party) if (p.alive && m6InFire(M, p.x, p.y, 0)) { ev(G, { k: 'm6scorchHit', t: p.id }); dealDmg(G, e, p, p.hpMax * a.pct * e.dmgK, { raw: 1 }); if (G.state !== 'play') return }
}
function m6InFire(M, x, y, m) { for (const f of M.fire) if (len2(x - f.x, y - f.y) <= f.r + (m || 0)) return f; return null }
/* —— 涅槃：九凤血打空了先化成火茧（挂在 kill 里，返回 true 就先不死）；火茧每隔一会儿烧全队；到时没打碎就浴火重生 —— */
function mech6Down(G, e) {
  const M = G.m6, a = e.def.m6.find(q => q.k === 'rebirth'); if (!M || !a || e.m6egg || e.reset) return false;
  e.m6egg = { t: a.t, dur: a.t, acc: 0, a, hp0: Math.round(e.hpMax * a.hp * Math.pow(a.weak || 1, e.m6re || 0)) }; e.hp = e.m6egg.hp0; e.bc = null; e.swing = null; e.stun = a.t + .5; e.act = 'cast'; e.actT = 0; e.actId = 'rebirth'; e.guardK = 0; e.vulnT = 0;      /* 每重生一次，下一个火茧弱一截 */
  for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1);
  M.still = null; ev(G, { k: 'm6egg', u: e.id, t: a.t, hp: Math.round(e.hp / e.hpMax * 100), n: (e.m6re || 0) + 1 }); return true;
}
function m6Egg(G, dt) {
  for (const e of G.m6.us) if (e.alive && e.m6egg) {
    const E = e.m6egg, a = E.a; E.t -= dt; E.acc += dt; e.stun = Math.max(e.stun, .3); e.bc = null; e.swing = null;
    if (E.acc >= a.pulse) { E.acc -= a.pulse; ev(G, { k: 'm6eggPulse', u: e.id }); for (const p of G.party) if (p.alive) { dealDmg(G, e, p, p.hpMax * a.pct * e.dmgK, { raw: 1 }); if (G.state !== 'play') return } }
    if (E.t <= 0) { e.m6egg = null; e.stun = 0; e.act = 'raise'; e.actT = 0; e.actId = 'reborn'; e.hp = Math.max(e.hp, Math.round(e.hpMax * a.back)); e.dmgK *= a.enr; e.m6re = (e.m6re || 0) + 1; ev(G, { k: 'm6reborn', u: e.id, hp: Math.round(a.back * 100), n: e.m6re }) }
  }
}
/* —— 电脑队友（和开着自动的玩家）。返回 1 = 正在赶路；2 = 到位了站着打；0 = 没活 —— */
function mech6Duty(G, u) {
  const M = G.m6; if (!M) return 0; const ai = u.ai, late = G.t < (ai.m6r || 0), tank = u === G.tank;
  if (M.still && !late) {      // 伏听：一步都别动（预警的时候先从火里出来，再站住）
    const g = M.still.warn > .5 && M.fire.length && m6InFire(M, u.x, u.y, u.r) ? m6FireOut(G, u) : null; if (g) { dutyHold(u); moveTo(u, g.x, g.y, 4); return 1 }
    dutyHold(u); u.mx = u.my = 0; return 2 }
  const T = M.trail; if (T && !T.go && T.id === u.id) {      // 循迹：被盯的往离大家最远的地方走（隔一会儿重挑一次），一路别穿过人堆
    dutyHold(u); if (!ai.m6flee || G.t >= (ai.m6ft || 0) || len2(ai.m6flee.x - u.x, ai.m6flee.y - u.y) < 20) { ai.m6flee = m6FarSpot(G, u); ai.m6ft = G.t + 1.5 } moveTo(u, ai.m6flee.x, ai.m6flee.y, 6); return 1;
  }
  if (T && T.go) { dutyHold(u); return dutyStand(G, u) }      // 巴蛇沿着路滑的时候：谁都别追它（追上去正好踩在刚砸的那段上），站着、躲开红线
  const S = M.seal; if (S && tank && !late) {      // 镇龙符：坦克站到符的另一边，让它追过来正好踩在符上
    const e = G.byId[S.s]; if (e && e.alive) { dutyHold(u); const dx = S.x - e.x, dy = S.y - e.y, l = len2(dx, dy) || 1, g = { x: S.x + dx / l * (e.r + 26), y: S.y + dy / l * (e.r + 26), r: u.r }; clampB(G, g); if (len2(g.x - u.x, g.y - u.y) > 10) { moveTo(u, g.x, g.y, 6); return 1 } return 2 }
  }
  if (M.fire.length) {
    if (tank) { const e = M.us.find(q => q.alive && q.def.m6.some(o => o.k === 'scorch'));      // 火迹：首领站进火里了，坦克牵着它挪到干净的地方（走到那儿为止）
      if (e && !e.m6egg) { if (!M.go && (m6InFire(M, e.x, e.y, 6) || m6InFire(M, u.x, u.y, u.r))) M.go = m6CleanSpot(G, e);      /* 首领或者坦克自己站在火里都挪 */ const g = M.go; if (g) { if (G.t > g.t || len2(g.x - u.x, g.y - u.y) < 14) M.go = null; else { dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 } } } }
    else if (m6InFire(M, u.x, u.y, u.r)) {      // 站在火里的往火外走（挑最近的、不挨着别的火的地方；治疗往坦克那边挑）。路过不算：站着不动的 0.25 秒、走着的 0.8 秒还在火里才让开；治疗够不着要奶的人时照直穿过去
      ai.m6fire = (ai.m6fire || 0) + TICK; let far = false; if (roleOf(u) === 'heal') for (const p of G.party) if (p.alive && p.hp < p.hpMax * .8 && dist(u, p) > HEAL_RANGE - 20) far = true;
      if ((ai.m6fire > .8 || (ai.m6fire > .25 && !u.moving)) && !far) { const g = m6FireOut(G, u); if (g) { dutyHold(u); moveTo(u, g.x, g.y, 4); return 1 } } }
    else ai.m6fire = 0;
  }
  if (!tank && roleOf(u) !== 'heal' && !late) {      // 翻鳞：输出站到鳞缝那一面（快翻的时候提前过去）
    const e = G.byId[u.target]; if (e && e.alive && e.m6fl && e.combat) { const F = e.m6fl, dir = F.nd !== null && F.t < .9 ? F.nd : F.dir;
      if (!m6FlankOk(e, u, dir)) { const A = CLS[u.cls].auto, mel = A && A.melee, ang = e.face + dir + (mel ? 0 : (ai.slot || 0) * .45), R = mel ? e.r + u.r + 10 : 290, g = { x: e.x + dcos(ang) * R, y: e.y + dsin(ang) * R, r: u.r }; clampB(G, g);
        if (len2(g.x - u.x, g.y - u.y) > 18 && !m6InFire(M, g.x, g.y, u.r)) { moveTo(u, g.x, g.y, 6); return 1 } } }
  }
  return 0;
}
function m6FireOut(G, u) {      // 从火里出来往哪走：一圈圈找最近的、离所有火都有一个身位的地方；治疗偏向坦克，别的偏向首领
  const M = G.m6, B = G.boss, aim = roleOf(u) === 'heal' && G.tank && G.tank.alive ? G.tank : B && B.alive ? B : null, g = { x: 0, y: 0, r: u.r }; let best = null, bs = 1e9;
  for (const R of [50, 100, 160, 230]) { for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.x = u.x + dcos(a) * R; g.y = u.y + dsin(a) * R; if(G.tw&&G.ks?.lv>=15)twHighArena(G,g); clampB(G, g); if (m6InFire(M, g.x, g.y, u.r + 10)) continue;
      const sc = len2(g.x - u.x, g.y - u.y) + (aim ? len2(g.x - aim.x, g.y - aim.y) * .3 : 0); if (sc < bs) { bs = sc; best = { x: g.x, y: g.y } } } if (best) break }
  return best;
}
function m6FarSpot(G, u) {      // 离队友和首领都远、又不贴墙角的地方
  let best = null, bs = -1e9; const B = G.boss, g = { x: 0, y: 0, r: 60 };
  // 长图的入口桥也能走。巴蛇循迹只在首领平台内引开，避免把蛇带回上一间。
  const gate=G.tw&&B?.mob==='tg_dashe'?rooms[groups[B.twIdx][0]].gate:null;
  for (let i = 0; i < 16; i++) for (const k of [1, 1.8]) { const a = i * TAU / 16; g.x = u.x + dcos(a) * 160 * k; g.y = u.y + dsin(a) * 160 * k; clampB(G, g);
    if(gate!=null&&(!twIn(gate,...plane(g))||!twFree(G,...plane(u),...plane(g))))continue;
    let md = 1e9; for (const p of G.party) if (p.alive && p !== u) md = Math.min(md, len2(p.x - g.x, p.y - g.y)); if (B && B.alive) md = Math.min(md, len2(B.x - g.x, B.y - g.y) * 1.2);
    // 高层巴蛇循迹与伏听可能连续出现。与队友已有足够距离时优先横向带位，
    // 给冲锋后的回队与下一次站定留出余量，不把首领一路带到平台另一端。
    const far=gate!=null&&G.ks?.lv>=15?Math.max(0,md-460)*1.6:0;
    const sc = md - len2(g.x - u.x, g.y - u.y) * .15 - far; if (sc > bs) { bs = sc; best = { x: g.x, y: g.y } } }
  return best||{x:u.x,y:u.y};
}
function m6CleanSpot(G, e) {      // 首领该挪到哪：离它 230 码左右、首领落脚的地方和坦克站的地方（再往外 70 码，首领追到跟前正好停在落脚处）都离火远、离队友远
  const M = G.m6, tk = G.tank; let best = null, bs = -1e9; const g = { x: 0, y: 0, r: 110 }, q = { x: 0, y: 0, r: 20 };
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.x = e.x + dcos(a) * 230; g.y = e.y + dsin(a) * 230; if(G.tw&&G.ks?.lv>=15)twHighArena(G,g); clampB(G, g); const dx = g.x - e.x, dy = g.y - e.y, l = len2(dx, dy) || 1; q.x = g.x + dx / l * 70; q.y = g.y + dy / l * 70; if(G.tw&&G.ks?.lv>=15)twHighArena(G,q); clampB(G, q);
    let md = 600; for (const f of M.fire) md = Math.min(md, len2(g.x - f.x, g.y - f.y) - f.r, (len2(q.x - f.x, q.y - f.y) - f.r) * 1.5); let sc = md + (tk ? -len2(q.x - tk.x, q.y - tk.y) * .2 : 0);
    for (const p of G.party) if (p.alive && p !== tk) { const d = len2(g.x - p.x, g.y - p.y); if (d < 200) sc -= (200 - d) * 1.5 }      /* 别把它拖到人跟前（它在那儿站久了要起火） */
    if(G.tw?.arena&&G.ks?.lv>=15)sc-=Math.max(0,dist(q,G.tw.arena)-280)*.65;
    if (sc > bs) { bs = sc; best = { x: q.x, y: q.y, t: G.t + 4 } } }
  return best;
}
/* —— 攻击动作（己的 16_anim.js）：普通的招按名字配；m6 的机制在 45_mech6.js 的 mech6Events 里直接 anStart —— */
if (typeof anSet === 'function') {
  anSet('tg_dashe', { atk: '扑咬', 吞象: '扑咬' });                                  // 巴蛇：探头咬；吞象是张大嘴往前一吞
  anSet('tg_longchi', { atk: '顶角', 螭爪: ['爪击', { claw: 3 }], 龙吟: '咆哮' });   // 龙螭：低头顶角；螭爪三道爪痕；龙吟仰头长吼
  anSet('tg_jiufeng', { atk: '啄', 九首啄: '啄', 落焰: '喷吐' });                   // 九凤：探颈啄；落焰是九个头朝天喷火
  anSet('tg_changshe', { atk: '扑咬' }); anSet('tg_feiyi', { atk: '扑咬' }); anSet('tg_gui', { atk: '扑咬', 缩壳一撞: '甩尾' });
}

