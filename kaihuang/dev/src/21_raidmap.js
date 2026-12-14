/* ================= 团本大地图（帮手「乙」）：幽都狱像野外那样一张大图，十个人一路跑过去 =================
   G.kind 还是 'dungeon'（首领机制、电脑队友、掉落、团灭那一套照用），另加 G.big = 1、G.map（RAID_MAP 里的一张）、G.bounds = { t: 'm' }（clampB 转到 clampMap）。
   · 区域之间是墙，墙上的门（gate）在这个区域的首领都倒了以后才开（G.gates[区域号]）；首领在自己的圆场地里，开打 3 秒后场地封住（G.seal），场外的人卷进来，打完或团灭才开。
   · 小怪一窝一窝的（pack）：站桩的、巡逻的；走近了整窝冲过来（engage 在大地图里按窝拉，不再整张图一起上）；离镜头远的睡着不算。
   · 不在打的时候（raidWalk）：九个电脑排着队跟着领队走（手动时领队是玩家，开自动时是主坦）；玩家走近一窝怪、走进首领场地或按「开怪」，主坦先冲上去；
     开自动时主坦按 o 的顺序一窝一窝往前推，大家血蓝回到八成五 / 六成再走。
   · 团灭：在这个区域的复活点站起来（raidRespawn，retryStage 转过来）；倒下的首领、清掉的小怪不复活。打完一场，死了的队友被扶起来（三成血）。
   · 每周进度照旧：这周打倒的首领不刷出来；一个区域的首领都倒了，这个区域的小怪也不刷、门直接开。
   随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2。 */
const regionAt = (M, x, y) => { for (const r of M.regions) if (x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) return r; return null };
const gateBetween = (M, a, b) => M.walls.find(w => w.gate && w.gate.r === Math.min(a.id, b.id));
const RAID_FORM = [[-70, -60], [-70, 60], [-140, -100], [-140, 0], [-140, 100], [-210, -70], [-210, 70], [-280, -40], [-280, 40]];      // 跟着走的队形（领队身后几排：往后多远、往旁边多远）
function raidMapInit(G, DG, opts) {
  const M = RAID_MAP[DG.map], done = (opts && opts.done) || []; G.big = 1; G.map = M; G.bounds = { t: 'm', w: M.w, h: M.h }; G.gates = {}; G.seal = null; G.bossU = []; G.objs = [];
  for (const r of M.regions) { const bs = M.arenas.filter(a => a.reg === r.id); if (bs.length && bs.every(a => done.indexOf(a.boss) >= 0)) G.gates[r.id] = 1 }
  let pid = 0;
  for (const pk of M.packs) {
    pid++; if (G.gates[pk.reg]) continue; const cx = pk.at ? pk.at[0] : (pk.pat[0][0] + pk.pat[1][0]) / 2, cy = pk.at ? pk.at[1] : (pk.pat[0][1] + pk.pat[1][1]) / 2;
    for (const [m, dx, dy] of pk.mobs) { const e = mkMob(G, m, DG.lv, cx + dx, cy + dy, { hpK: M.hpK, dmgK: M.dmgK, pack: pid }); e.pk = pk; e.pkOff = [dx, dy]; if (pk.pat) e.pat = { i: 0 }; if (pk.aggro) e.aggro = pk.aggro }
    G.objs.push({ o: pk.o, reg: pk.reg, pack: pid });
  }
  for (const a of M.arenas) { pid++; if (done.indexOf(a.boss) >= 0) continue; const e = mkMob(G, a.boss, DG.lv, a.x, a.y, { pack: pid }); e.arena = a; e.aggro = a.pull || 230; G.bossU.push(e); G.objs.push({ o: a.o, reg: a.reg, boss: e }) }
  G.objs.sort((p, q) => p.o - q.o);
  G.region = M.regions[0]; G.stage = { n: G.region.n, room: 'big', boss: '' }; G.stageI = 0; G.stageT = 0; G.pull = true; G.calm = 9; G.boss = null;
  const [ex, ey] = M.entry; G.party.forEach((u, i) => { u.x = u.px = ex + ((i % 5) - 2) * 60; u.y = u.py = ey - 40 + Math.floor(i / 5) * 60; u.face = -PI / 2; u.hp = u.hpMax; u.res = CLS[u.cls].res.n === '怒气' ? 0 : u.resMax });
  mech2Stage(G); mech3Stage(G); G.r3.head = -PI / 2; G.door = { x: ex, y: ey - 40 };      /* 中途换人从这儿跑进来（子的 crewDoor） */
}
/* 走不出地图、穿不过关着的门和墙；首领场地封住以后，里面的出不去、外面的进不来（没有 team 的点——机制算的落脚点——当成在里面） */
function clampMap(G, u) {
  const M = G.map, hw = M.w / 2 - u.r, hh = M.h / 2 - u.r;
  if (u.x < -hw) u.x = -hw; else if (u.x > hw) u.x = hw; if (u.y < -hh) u.y = -hh; else if (u.y > hh) u.y = hh;
  for (const W of M.walls) {
    const v = W.a === 'h', p = v ? u.y : u.x, q = v ? u.x : u.y, lim = u.r + 16; if (q < W.from - u.r || q > W.to + u.r || Math.abs(p - W.at) >= lim) continue;
    const g = W.gate; if (g && G.gates[g.r] && Math.abs(q - g.c) <= g.w / 2 - u.r) continue;
    const pp = u.py !== undefined ? (v ? u.py : u.px) : p, side = (pp !== W.at ? pp - W.at : p - W.at) >= 0 ? 1 : -1; if (v) u.y = W.at + side * lim; else u.x = W.at + side * lim;
  }
  const S = G.seal; if (S && S.closed) {
    const dx = u.x - S.x, dy = u.y - S.y, d = len2(dx, dy) || 1, inside = u.team === undefined || (u.team === 0 ? u.sealIn : u.id === S.b || u.sumBy === S.b);
    if (inside) { const m = S.r - u.r; if (d > m) { u.x = S.x + dx / d * m; u.y = S.y + dy / d * m } }
    else if (u.team === 0) { const m = S.r + u.r + 4; if (d < m) { u.x = S.x + dx / d * m; u.y = S.y + dy / d * m } }
  }
}
/* 首领场地（机制要用的范围）：封着的时候是那一圈，不然照旧是房间 */
function fightBox(G) { const S = G.seal; if (G.big && S) return { cx: S.x, cy: S.y, r: S.r, hw: S.r, hh: S.r }; const B = G.bounds; return B.t === 'c' ? { cx: 0, cy: 0, r: B.r, hw: B.r, hh: B.r } : { cx: 0, cy: 0, hw: B.w / 2, hh: B.h / 2 } }
/* 从 (x, y) 朝 an 方向走到场地边上有多远（留出 m） */
function boxReach(F, x, y, an, m) {
  const c = dcos(an), s = dsin(an);
  if (F.r) { const ox = x - F.cx, oy = y - F.cy, R = F.r - m, b = ox * c + oy * s, cc = ox * ox + oy * oy - R * R, D = b * b - cc; return D > 0 ? -b + Math.sqrt(D) : 0 }
  return Math.min(c > .01 ? (F.cx + F.hw - m - x) / c : c < -.01 ? (F.cx - F.hw + m - x) / c : 1e9, s > .01 ? (F.cy + F.hh - m - y) / s : s < -.01 ? (F.cy - F.hh + m - y) / s : 1e9);
}
const inBox = (F, x, y, m) => F.r ? len2(x - F.cx, y - F.cy) <= F.r - m : Math.abs(x - F.cx) <= F.hw - m && Math.abs(y - F.cy) <= F.hh - m;
/* 不在打的怪：远的睡着；巡逻的在两个点之间来回走；有人走近整窝冲过来（首领要有人进了它的场地才动） */
function raidIdle(G, e, dt) {
  const P = G.player; if (Math.abs(e.x - P.x) > 1700 || Math.abs(e.y - P.y) > 1300) return;
  for (const p of G.party) if (p.alive && !(p.swal > 0) && dist(p, e) < e.aggro) { if (e.arena && dist(p, e.arena) > e.arena.r) continue; engage(G, e, p); return }
  const pt = e.pat && e.pk.pat; if (pt) { const k = e.pat.i, tx = pt[k][0] + e.pkOff[0], ty = pt[k][1] + e.pkOff[1], dx = tx - e.x, dy = ty - e.y, d = len2(dx, dy); if (d < 8) e.pat.i = 1 - k; else { e.mx = dx / d * .45; e.my = dy / d * .45 } }
}
/* 谁领队：手动的玩家领；开着自动（或者测试里写了 lead）由主坦领 */
function raidLeader(G) { const P = G.player; if (P.alive && !(P.swal > 0) && !G.opts.lead && (!G.auto || G.manual)) return P; return G.tank && G.tank.alive ? G.tank : G.party.find(p => p.alive) }
/* 往 (x, y) 走；不在一个区域就先走到两个区域之间的门口，再穿过去 */
function navTo(G, u, x, y, stop) {
  const M = G.map, ra = regionAt(M, u.x, u.y), rb = regionAt(M, x, y);
  if (ra && rb && ra !== rb) {
    const nx = M.regions[M.regions.indexOf(ra) + (rb.id > ra.id ? 1 : -1)], W = nx && gateBetween(M, ra, nx);
    if (W) { const g = W.gate, v = W.a === 'h', sa = Math.sign(v ? (ra.y0 + ra.y1) / 2 - W.at : (ra.x0 + ra.x1) / 2 - W.at), off = (v ? u.x : u.y) - g.c, near = Math.abs((v ? u.y : u.x) - W.at) < 130, k = Math.abs(off) < g.w / 2 - 30 && near ? -110 : 95;
      if (v) moveTo(u, g.c, W.at + sa * k, 10); else moveTo(u, W.at + sa * k, g.c, 10); return false }
  }
  return moveTo(u, x, y, stop);
}
const raidFighting = G => G.units.some(e => e.team === 1 && e.alive && e.combat);
function raidReady(G) { for (const p of G.party) if (p.alive) { if (p.hp < p.hpMax * .85) return false; if (CLS[p.cls].res.n === '法力' && p.res < p.resMax * .6) return false } return true }
/* 下一个要打的：按 o 的顺序，门开着的区域里还有活物的第一个（返回那一窝里离领队最近的一只，或者首领） */
function raidNext(G, from) {
  for (const ob of G.objs) {
    if (ob.reg > 1 && !G.gates[ob.reg - 1]) continue;
    if (ob.boss) { if (ob.boss.alive) return ob.boss; continue }
    let best = null, bd = 1e9; for (const e of G.units) if (e.team === 1 && e.alive && e.pack === ob.pack) { const d = dist(from, e); if (d < bd) { bd = d; best = e } } if (best) return best;
  }
  return null;
}
/* 开自动时的领队（主坦）：大家血蓝够了、人都跟上了，就去拉下一窝；首领要等人更齐 */
function raidLeadAI(G, u) {
  const R = G.r3, tg = raidNext(G, u); if (!tg) return; const tank = isTank(G, u);
  let ok = raidReady(G); if (ok && tg.arena) for (const p of G.party) if (p.alive && dist(p, u) > 380) { ok = false; break }
  if (!ok) { if (!R.waitT) R.waitT = G.t; if (G.t - R.waitT < 25) return } else R.waitT = 0;      // 等满 25 秒就不再等（打起来时清掉，见 raidMapTick）
  u.target = tg.id; const d = dist(u, tg) - tg.r;
  if (tank && !tg.arena && d < 420) { if (u.cls === 'warrior' && castSk(G, u, 'w_charge') === 'ok') return; if (d < 320 && castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt') === 'ok') return }
  navTo(G, u, tg.x, tg.y, tg.r + u.r + 8);
}
function raidFollow(G, u, L) {
  const R = G.r3; if (L.moving) R.head = L.face; const h = R.head === undefined ? -PI / 2 : R.head, fol = G.party.filter(p => p.alive && p !== L && !(p.swal > 0)), i = fol.indexOf(u), S = RAID_FORM[Math.max(0, i) % RAID_FORM.length];
  const ch = dcos(h), sh = dsin(h), g = { x: L.x + ch * S[0] - sh * S[1], y: L.y + sh * S[0] + ch * S[1], r: u.r }; clampB(G, g);
  if (len2(g.x - u.x, g.y - u.y) > 26) navTo(G, u, g.x, g.y, 10);
}
/* 电脑（和开着自动的玩家）不在打的时候：主坦有「开怪」的活先去拉；领队往前推；其余的人跟着走 */
function raidWalk(G, u, dt) {
  const R = G.r3; if (!R) return; const L = raidLeader(G);
  if (u === G.tank && R.pullT) { const t = G.byId[R.pullT];
    if (!t || !t.alive || t.combat) R.pullT = 0;
    else { u.target = t.id; const d = dist(u, t) - t.r; if (d < 430 && u.cls === 'warrior' && castSk(G, u, 'w_charge') === 'ok') return; if (d < 320 && castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt') === 'ok') return; navTo(G, u, t.x, t.y, t.r + u.r + 8); return } }
  if (u === L) { raidLeadAI(G, u); return }
  raidFollow(G, u, L);
}
/* 每一拍（dungeonTick 转过来）：玩家在哪个区域、首领场地封不封、首领倒了开门和掉落、打完扶起倒下的队友、手动领队时谁去开怪 */
function raidMapTick(G, dt) {
  const M = G.map, R = G.r3, P = G.player, I = G.input;
  { const r = regionAt(M, P.x, P.y); if (r && r !== G.region) { G.region = r; G.stage.n = r.n; G.door = { x: r.cp[0], y: r.cp[1] }; ev(G, { k: 'region', n: r.n, id: r.id }) } }
  for (const e of G.bossU) {
    if (e.alive && e.combat && !G.seal) { G.seal = { x: e.arena.x, y: e.arena.y, r: e.arena.r, b: e.id, t: 3, closed: 0 }; G.boss = e; R.pullT = 0; for (const p of G.party) p.sealIn = 0; ev(G, { k: 'seal', u: e.id, t: 3 }) }
    if (!e.alive && !e.r3done) {
      e.r3done = 1; const reg = e.arena.reg, left = G.bossU.filter(b => b.alive).length; G.stage.boss = e.mob; if (G.boss === e) G.boss = null; G.seal = null;
      if (G.bossU.filter(b => b.arena.reg === reg).every(b => !b.alive) && !G.gates[reg]) { G.gates[reg] = 1; ev(G, { k: 'gateOpen', r: reg }) }
      ev(G, { k: 'clear', i: Math.max(0, G.dg.stages.findIndex(s => s.boss === e.mob)), boss: e.mob, last: left ? 0 : 1 }); if (!left) { G.result = 'win'; G.state = 'ending'; G.endIn = 2.8 }
    }
  }
  const S = G.seal; if (S) { const e = G.byId[S.b];
    if (!e || !e.alive || e.reset) { G.seal = null; if (G.boss === e) G.boss = null; ev(G, { k: 'unseal' }) }
    else if (!S.closed && (S.t -= dt) <= 0) { S.closed = 1;
      for (const p of G.party) if (p.alive) { const dx = p.x - S.x, dy = p.y - S.y, d = len2(dx, dy) || 1; if (d <= S.r - p.r) p.sealIn = 1; else if (d < S.r + 900) { const ox = p.x, oy = p.y, k = (S.r - 50) / d; p.x = p.px = S.x + dx * k; p.y = p.py = S.y + dy * k; p.sealIn = 1; p.dash = null; ev(G, { k: 'blink', u: p.id, ox, oy }) } }
      ev(G, { k: 'sealClose', u: e.id }) } }
  const fight = raidFighting(G); if (fight) R.waitT = 0;
  if (!fight && G.calm > 3) for (const u of G.party) if (!u.alive) { u.alive = true; u.hp = Math.round(u.hpMax * .3); u.act = ''; u.buffs.length = 0; u.swal = 0; u.habs = 0; ev(G, { k: 'revive', u: u.id }) }
  // 手动领队（玩家不是坦克）：走近一窝怪、走进首领场地、或者按了「开怪」——主坦去拉
  if (I.pull || (!fight && raidLeader(G) === P && P !== G.tank && !R.pullT)) {
    let best = null, bd = I.pull ? 700 : 300;
    for (const e of G.units) if (e.team === 1 && e.alive && !e.combat && !e.reset) { if (e.arena) { if (dist(P, e.arena) < e.arena.r - 30 || (I.pull && dist(P, e) < 700)) { best = e; break } continue } const d = dist(P, e); if (d < bd) { bd = d; best = e } }
    if (best && !fight) R.pullT = best.id;
  }
  I.pull = 0;
}
/* 团灭：在这个区域的复活点站起来；正在打的怪回家回满血（首领从头来），倒下的首领和清掉的小怪不复活 */
function raidRespawn(G) {
  const M = G.map, r = G.region || M.regions[0], [cx, cy] = r.cp;
  for (const e of G.units) if (e.team === 1 && e.alive && (e.combat || e.reset)) {
    mobReset(G, e); if (!e.alive) continue; e.reset = false; e.x = e.px = e.hx; e.y = e.py = e.hy; e.hp = e.hpMax; e.stun = 0; e.bc = null; e.swing = null; e.act = '';
    if (e.kind === 'boss') { e.dmgK = 1; e.enr = 0; e.stacks = 0; e.flyDone = 0; e.fly = null; e.r3a = null; e.face = PI / 2; e.guardK = 0; ydReset(G, e) }
    if (e.pat) e.pat.i = 0;
  }
  G.zones.length = G.proj.length = G.fz.length = G.traps.length = 0; G.seal = null; G.boss = null; G.intr = null;
  G.party.forEach((u, i) => { u.alive = true; u.hp = u.hpMax; u.res = CLS[u.cls].res.n === '怒气' ? 0 : u.resMax; u.x = u.px = cx + ((i % 5) - 2) * 55; u.y = u.py = cy + (Math.floor(i / 5) - .5) * 55; u.buffs.length = 0; u.shield = 0; u.cast = null; u.act = ''; u.target = 0; u.dash = null; u.stun = 0; u.swal = 0; u.habs = 0; u.sealIn = 0; u.ai.goal = null; u.ai.dz = 0; u.mx = u.my = 0 });
  mech3Stage(G); G.state = 'play'; G.calm = 9; ev(G, { k: 'respawn3', n: r.n });
}
/* 放技能时手上没有目标（也没有在打的怪）：只挑够得着的——离得不远（600 以内）、同一个区域或门开着、首领要人已经站进它的场地 */
function raidNear(G, u) {
  const M = G.map, ra = regionAt(M, u.x, u.y); let best = null, bd = 600;
  for (const e of G.units) { if (e.team === u.team || !e.alive || e.reset) continue; const d = dist(u, e) - e.r; if (d >= bd) continue;
    if (e.arena && dist(u, e.arena) > e.arena.r) continue; const rb = regionAt(M, e.x, e.y); if (ra && rb && ra !== rb && !G.gates[Math.min(ra.id, rb.id)]) continue; bd = d; best = e }
  return best;
}
/* 测试用（LAZY=1）：玩家「站着不动」在大地图上的意思——不躲机制、只按第一个技能，但不打的时候会跟着队伍走 */
function raidLazy(G) { const P = G.player, I = G.input; I.mx = I.my = 0; if (!P.alive || raidFighting(G)) return; const L = G.tank && G.tank.alive ? G.tank : null; if (!L) return; const dx = L.x - P.x, dy = L.y - P.y, d = len2(dx, dy); if (d > 160) { I.mx = dx / d; I.my = dy / d } }

