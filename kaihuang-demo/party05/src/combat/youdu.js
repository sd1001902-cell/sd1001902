/* ---------- 首领的机制（三）：第一个十人团本「幽都狱」 ----------
   十个人：两个坦克（G.tanks）、两个治疗（G.heals，ai.heal 是 'tank' 专管坦克或 'raid' 管全团）、六个输出。G.tank 一直是「现在拉着首领的那个」，换坦以后跟着换。
   换坦叠层（碎骨）、全员分散（凶顽）、全团掉血（震狱、饥饿）、两组分摊（噬义）、移动的旋风（风旋）、转阶段（腾空、饥饿）、两个治疗分工（噬心）、全团集合分摊（坍缩）、四块地轮流起火（乱舞）、往嘴里吸（吞噬）、吞掉主坦（吞坦）。
   写法跟（二）一样：mech3Abil 出招、mech3CastDone 读条读完、mech3Tick 每拍结算、mech3Duty 电脑（和开着自动的玩家）该去哪、mech3Target 该打谁。状态都在 G.r3 里，进关时 mech3Stage 清掉。
   随机数只在团本里调 G.rnd()，五人本的指纹不受影响。 */
const RAID_SLOT = { melee: [.45, -.45, .9, -.9], range: [.85, -.85, .45, -.45, 1.25, -1.25, .15, -.15] };
function raidSheet(cls, lv, fac, k) { const s = botSheet(cls, lv, fac, RAID_NAME[cls][k % 2]); s.name = RAID_NAME[cls][k % 2]; s.race = (RAID_RACE[fac] || RAID_RACE.seal)[cls][k % 2]; return s }
/* 十人队伍：按玩家的位置补齐两坦（战士 + 圣骑士）、两治疗（牧师）、六输出（法师、猎人、刺客各两个，玩家占掉自己那一个） */
function newRaid(ps, id, seed, opts) {
  const G = baseG('dungeon', seed, opts), DG = DUNGEON[id], role = ps.role || CLS[ps.cls].role, L = DG.lv, cnt = {}; G.dg = DG; G.dgId = id; G.raid = 1; G.auto = false; G.manual = true; G.hpT = dgTalK(id);
  G.heroic = !!DG.raid && opts?.heroic === true;
  cnt[ps.cls] = 1; const bs = c => { cnt[c] = (cnt[c] || 0) + 1; return raidSheet(c, L, ps.fac, cnt[c] - 1) };
  const tanks = role === 'tank' ? [ps, bs(ps.cls === 'warrior' ? 'paladin' : 'warrior')] : [bs('warrior'), bs('paladin')];
  const heals = role === 'heal' ? [ps, bs('priest')] : [bs('priest'), bs('priest')];
  const pool = ['mage', 'hunter', 'rogue', 'mage', 'hunter', 'rogue']; if (role === 'dps') { const i = pool.indexOf(ps.cls); pool.splice(i >= 0 ? i : pool.length - 1, 1) }
  const dps = (role === 'dps' ? [ps] : []).concat(pool.map(bs));
  G.tanks = []; G.heals = []; let mi = 0, ri = 0;
  for (const s of tanks.concat(heals, dps)) {
    const u = mkHero(G, s, 0, 0, s === ps);
    if(s!==ps){u.tree=s.tree;khGuildBind(u)}
    const r = roleOf(u), A = CLS[u.cls].auto;
    if (r === 'tank') G.tanks.push(u); else if (r === 'heal') { u.ai.heal = G.heals.length ? 'raid' : 'tank'; G.heals.push(u) }
    u.ai.slot = r === 'tank' ? 0 : A && A.melee ? RAID_SLOT.melee[mi++ % 4] : RAID_SLOT.range[ri++ % 8];
  }
  if (DG.map) { raidMapInit(G, DG, opts); return G }      /* 大地图团本（21_raidmap.js） */
  G.tank = G.tanks[0]; G.stageI = Math.max(0, (opts && opts.from) || 0) - 1; nextStage(G); return G;
}
const isTank = (G, u) => !!G.tanks && G.tanks.indexOf(u) >= 0;
function mech3Stage(G) {
  if(G.dgId==='night')ntReset(G);
  for(const u of G.party){
    khResetPaths(G,u);
    khOwner(G,u).khBurst=null;
    u.queue=u.stk=u.khWardSource=u.khPathWall=null;
    u.cp=u.hot=u.steady=0;
    if(u.t2s)t2EndEffects(u);
  }
  G.r3 = { spread: null, splits: [], splitG: {}, gales: [], quake: null, eat: null, gather: null, dance: null, inhale: null, swal: null, hunger: null, swap: null, tauntMe: 0, hold: 0 };
  G.tank = G.tanks.find(u => u.alive) || G.tanks[0]; for (const u of G.party) { u.swal = 0; u.habs = 0; u.ai.tq = 0 }
  ydStage(G);      /* 幽都狱第二步（23_raid2.js） */
}
function mech3Reset(G, e) { const R = G.r3; if (!R) return; for (const u of G.party) { if (u.swal > 0) { u.swal = 0; u.stun = 0 } u.habs = 0 } mech3Stage(G); e.fly = null; ydReset(G, e) }
/* 点 n 个人（不点两个坦克、不点被吞的）；隔一次必点玩家一次，soft 为真时全凭随机 */
const khMeleeDps=u=>roleOf(u)==='dps'&&!!CLS[u.cls].auto?.melee;
function pickMarks3(G, e, n, key, soft) {
  const P = G.player, pool = G.party.filter(p => p.alive && !isTank(G, p) && !(p.swal > 0)); n = Math.min(n, pool.length); e[key] = (e[key] || 0) + 1;
  for (let i = 0; i < n; i++) { const j = i + Math.floor(G.rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t }
  if (!soft && e[key] % 2 === 1 && P.alive && !isTank(G, P) && pool.indexOf(P) >= n) pool[0] = P;
  pool.length = n; return pool;
}
/* 噬心：治疗先被吃掉（算在治疗的人头上），吃满了才真的加上 */
function habsEat(G, src, tg, amt, raw) {
  const h = raw ? amt : amt * (src ? src.pow : 1), a = Math.min(tg.habs, h); tg.habs -= a; if (src) src.heal += Math.round(a);
  if (G.khDuty && G.khDuty.heart === tg.id && src === G.player && a > 0) G.khDuty.mended = 1;
  if (tg.habs <= 0) { tg.habs = 0; ev(G, { k: 'habsOff', t: tg.id }) }
  return a >= h ? 0 : raw ? h - a : (h - a) / src.pow;
}
const raidHit = (G, src, p, pct, n) => dealDmg(G, src, p, p.hpMax * pct, { raw: 1, khN: n });      // n 是招名，战报写死因用
const liveP = G => G.party.filter(p => p.alive && !(p.swal > 0));
function mech3Abil(G, e, ab, tg) {
  if (!G.raid || !G.r3) return false;
  const a = ab.a, K = e.pow * e.dmgK, R = G.r3, busy = !(G.yd && G.yd.force) && (!!(R.spread || R.splits.length || R.gather || R.dance || R.quake || R.eat || R.inhale || R.swal || e.fly) || ydBusy(G));
  if (a.ph && a.ph.indexOf(e.ph3 || 1) < 0) return false;      /* 饕餮：这一招只在 ph 写的几个阶段用 */
  const go = (act, o) => { e.act = act; e.actT = 0; e.actId = a.k; e.swing = null; ev(G, Object.assign({ k: a.k, u: e.id, n: a.n }, o || {})); if (a.with && a.k!=='quake3') ydForce(G, e, a.with); return true };
  switch (a.k) {
    case 'plague': {    // 疫气：点几个人中疫（每秒掉血），等牧师驱散；驱散后脚下冒疫云
      if (busy) return false; const who = pickMarks3(G, e, a.cnt + (e.hp < e.hpMax * a.more ? 1 : 0), 'plN').filter(p => !hasBuff(p, 'dot')); if (!who.length) return false;
      for (const p of who) addBuff(p, 'dot', a.t, { pct: a.pct * e.dmgK, acc: 0, fei: e.id, a }); return go('raise', { ids: who.map(p => p.id) });
    }
    case 'gnaw': {      // 碎骨：对着拉住它的那个人蓄一下力，重重一口，叠一层
      const t = G.byId[e.target]; if (!t || !t.alive || dist(e, t) - t.r > e.r + 40) return false;
      e.face = datan2(t.y - e.y, t.x - e.x); e.wind = a.wind; e.bc = { id: 'gnaw', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1, ab: a, tid: t.id }; return go('cleave', { t: t.id });
    }
    case 'spread3': {   // 凶顽：每个人脚下一个圈，几秒后一起炸
      if (busy) return false; R.spread = { t: a.t, dur: a.t, r: a.r, pct: a.pct * e.dmgK, self: a.self * e.dmgK, s: e.id, n: a.n, spots: spreadSpots(G, e, a.r) }; return go('raise');
    }
    case 'quake3': {    // 震狱：读条，读完连着震几下
      if (busy) return false; e.wind = a.cast; e.bc = { id: 'quake3', n: a.n, t: 0, dur: a.cast, intr: 0, hard: 1, ab: a }; return go('cast');
    }
    case 'split3': {    // 噬义：点两个人，其余的人分两组过去分摊
      if (busy) return false; const who = pickMarks3(G, e, a.cnt, 'spN'); if (who.length < 2) return false;
      R.splits = who.map((p, i) => ({ id: p.id, t: a.t, dur: a.t, r: a.r, tot: a.tot, cap: a.cap, need: a.need, s: e.id, side: i ? -1 : 1 }));
      const P = G.player, man = !G.auto && P.alive ? P : null; R.splitG = {}; let k = 0;
      if (man && who.indexOf(man) >= 0) { const B = e, tk = G.tank || P, dx = tk.x - B.x, dy = tk.y - B.y, l = len2(dx, dy) || 1, s = (P.x - B.x) * -dy / l + (P.y - B.y) * dx / l; R.splits[who.indexOf(man)].side = s >= 0 ? 1 : -1; R.splits[1 - who.indexOf(man)].side = s >= 0 ? -1 : 1 }      // 玩家被点了：电脑那一个去另一侧
      for (const p of G.party) if (p.alive && p !== G.tank && p !== man && who.indexOf(p) < 0 && !(p.swal > 0)) R.splitG[p.id] = k++ % 2;      // 只按电脑的人头轮流分，手动的玩家不算
      return go('raise', { ids: who.map(p => p.id) });
    }
    case 'gale': {      // 风旋：几股旋风从墙边朝人刮过来，先画出路线
      if (R.gales.length) return false; const F = fightBox(G), pool = G.party.filter(p => p.alive && !isTank(G, p) && !(p.swal > 0)); if (!pool.length) return false;
      for (let i = 0; i < a.cnt; i++) {
        const t = pool[Math.floor(G.rnd() * pool.length)]; let an = G.rnd() * TAU, L = 0;
        for (let k = 0; k < 9; k++, an += .7) { L = boxReach(F, t.x, t.y, an, a.r); if (L >= 450) break }      // 从场地边上起刮：离被瞄的人至少 450，留出躲的时间
        const sx = t.x + dcos(an) * L, sy = t.y + dsin(an) * L, dx = t.x - sx, dy = t.y - sy, l = len2(dx, dy) || 1; R.gales.push({ x: sx, y: sy, px: sx, py: sy, dx: dx / l, dy: dy / l, r: a.r, spd: a.spd, warm: a.warm + i * .35, life: 9, pct: a.pct * e.dmgK, push: a.push, hit: {}, s: e.id, n: a.n });
      }
      return go('raise');
    }
    case 'eat': {       // 噬心：主坦身上一层吃治疗的盾，全团跟着掉血
      if (busy) return false; const t = G.byId[e.target]; if (!t || !t.alive || !isTank(G, t)) return false;
      t.habs = t.habsMax = Math.round(t.hpMax * a.pct); R.eat = { id: t.id, t: a.t, dur: a.t, acc: 0, gap: a.gap, raid: a.raid * e.dmgK, s: e.id, n: a.n }; return go('cast', { t: t.id });
    }
    case 'gather': {    // 坍缩：点一个人，全团挤过去
      if (busy) return false; const who = pickMarks3(G, e, 1, 'gaN'); if (!who.length) return false;
      R.gather = { id: who[0].id, t: a.t, dur: a.t, r: a.r, tot: a.tot, cap: a.cap, s: e.id, n: a.n }; return go('raise', { t: who[0].id });
    }
    case 'dance': {     // 乱舞：以它为中心分四块，三块起火一块安全，一拍一拍转
      if (busy) return false; R.dance = { x: e.x, y: e.y, q: Math.floor(G.rnd() * 4), dir: G.rnd() < .5 ? 1 : -1, beat: 1, beats: a.beats, w: a.warm, wd: a.warm, gap: a.gap, pct: a.pct * e.dmgK, s: e.id, n: a.n }; return go('spin');
    }
    case 'inhale': {    // 吞噬：张嘴往里吸
      if (busy) return false; e.wind = a.warn; e.bc = { id: 'inhale', n: a.n, t: 0, dur: a.t, intr: 0, hard: 1, ab: a }; R.inhale = { s: e.id, acc: 0, a, pct: a.pct * e.dmgK }; return go('cast');
    }
    case 'swallow': {   // 吞坦：先张嘴扑一下（蓄势），咬住就吞进肚子
      if (busy) return false; const t = G.byId[e.target], o = G.tanks.find(x => x !== t && x.alive); if (!t || !t.alive || !isTank(G, t) || !o || dist(e, t) - t.r > e.r + 50) return false;
      e.face = datan2(t.y - e.y, t.x - e.x); e.wind = 1.1; e.bc = { id: 'swallow', n: a.n, t: 0, dur: 1.1, intr: 0, hard: 1, ab: a, tid: t.id }; return go('cleave', { t: t.id });
    }
  }
  return ydAbil(G, e, ab, tg, busy);      /* 幽都狱第二步的机制（23_raid2.js） */
}
function mech3CastDone(G, e, c) {
  const a = c.ab, R = G.r3; if (!R) return;
  if (c.id === 'gnaw') { const t = G.byId[c.tid]; if (t && t.alive && dist(e, t) - t.r <= e.r + 70) { const b = hasBuff(t, 'gnaw'), n = b ? b.n : 0; e.act = 'atk'; e.actT = 0; dealDmg(G, e, t, a.dmg * (1 + a.stk * n), { phys: 1, melee: 1, khN: a.n }); if (t.alive) addBuff(t, 'gnaw', a.dur, { n: n + 1 }); ev(G, { k: 'gnawHit', u: e.id, t: t.id, n: n + 1 }) } }
  else if (c.id === 'quake3') { R.quake = { left: a.cnt, acc: 1, pct: a.pct * e.dmgK, s: e.id }; e.act = 'spin'; e.actT = 0; if (a.with) ydForce(G, e, a.with) }
  else if (c.id === 'inhale') { R.inhale = null; ev(G, { k: 'inhaleEnd', u: e.id }); if (a.then) ydForce(G, e, a.then) }      /* 饕餮第三阶段：吸完马上接凶顽 */
  else if (c.id === 'swallow') {
    const t = G.byId[c.tid], o = G.tanks.find(x => x !== t && x.alive); if (!t || !t.alive || !o || dist(e, t) - t.r > e.r + 80) return;
    e.act = 'atk'; e.actT = 0; R.swal = { id: t.id, t: a.t, dur: a.t, acc: 0, pct: a.pct * e.dmgK, s: e.id, by: o.id, at: G.t + .5 + G.rnd() * .6 };
    t.swal = a.t; t.stun = a.t; cancelCast(G, t); t.dash = null; t.mx = t.my = 0; t.chase = null; e.threat[t.id] = 0; rmBuff(e, 'taunt'); ev(G, { k: 'swallowed', u: e.id, t: t.id, by: o.id });
  }
  else ydCastDone(G, e, c);      /* 幽都狱第二步（23_raid2.js） */
}
/* 凶顽的落脚点：主坦不动、手动的玩家不动；其余的人在首领周围三圈里挑离自己近、离别人都够远的点 */
function spreadSpots(G, e, r) {
  const P = G.player, fixed = [], out = {}, cs = [], need = r + 32;
  if (G.tank && G.tank.alive) fixed.push(G.tank); if (P.alive && !G.auto && P !== G.tank) fixed.push(P);
  for (const [R0, n] of [[175, 6], [330, 9], [470, 12]]) for (let i = 0; i < n; i++) { const an = e.face + PI + i * TAU / n + (R0 > 200 ? PI / n : 0); { const g = { x: e.x + dcos(an) * R0, y: e.y + dsin(an) * R0, r: 30 }; clampB(G, g); cs.push(g) } }
  const who = G.party.filter(p => p.alive && fixed.indexOf(p) < 0 && !(p.swal > 0)); who.sort((p, q) => (CLS[q.cls].auto && CLS[q.cls].auto.melee ? 1 : 0) - (CLS[p.cls].auto && CLS[p.cls].auto.melee ? 1 : 0));
  const taken = fixed.map(p => ({ x: p.x, y: p.y }));
  for (const p of who) {
    let best = null, bd = 1e9, alt = null, ad = -1;
    for (const c of cs) { if (c.used) continue; let md = 1e9; for (const q of taken) md = Math.min(md, len2(c.x - q.x, c.y - q.y)); const d = len2(c.x - p.x, c.y - p.y); if (md >= need && d < bd) { bd = d; best = c } if (md > ad) { ad = md; alt = c } }
    const c = best || alt; if (!c) break; c.used = 1; taken.push(c); out[p.id] = { x: c.x, y: c.y };
  }
  return out;
}
/* 噬义：被点的人站到首领的左右两侧（避开首领正面） */
function splitSpot(G, m) {
  const B = G.byId[m.s] || G.boss, tk = G.tank && G.tank.alive ? G.tank : null; let dx = tk ? tk.x - B.x : dcos(B.face), dy = tk ? tk.y - B.y : dsin(B.face); const l = len2(dx, dy) || 1; dx /= l; dy /= l;
  const g = { x: B.x - dy * 215 * m.side - dx * 50, y: B.y + dx * 215 * m.side - dy * 50, r: 14 }; clampB(G, g); return g;
}
/* 坍缩：被点的人走到首领背后贴着站，全团好挤在一起又能接着打 */
function gatherSpot(G, B) { const tk = G.tank && G.tank.alive ? G.tank : null; let dx = tk ? B.x - tk.x : 0, dy = tk ? B.y - tk.y : 1; const l = len2(dx, dy) || 1; const g = { x: B.x + dx / l * (B.r + 44), y: B.y + dy / l * (B.r + 44), r: 14 }; clampB(G, g); return g }
const danceIn = (D, x, y) => { const dx = x - D.x, dy = y - D.y; return len2(dx, dy) >= 24 && Math.abs(angDiff(D.q * PI / 2, datan2(dy, dx))) < PI / 4 };
function danceSpot(G, u, D, trained = false) {
  const tank = u === G.tank, mel = !tank && CLS[u.cls].auto && CLS[u.cls].auto.melee, base = D.q * PI / 2, off = clamp(u.ai.slot || 0, -.5, .5) * .6, g = { x: 0, y: 0, r: u.r };
  // 熟手在内圈换区，保留与中心盲点的距离，减少下一拍要跑的路程。
  const radii = trained ? (tank || mel ? [85, 70] : [140, 110, 80]) :
    tank ? [150, 110, 80] : mel ? [115, 90, 70] : [215, 160, 110, 80];
  for (const d of radii) { const an = base + (tank ? 0 : off); g.x = D.x + dcos(an) * d; g.y = D.y + dsin(an) * d; clampB(G, g); if (danceIn(D, g.x, g.y) && Math.abs(angDiff(base, datan2(g.y - D.y, g.x - D.x))) < PI / 4 - .12) return g }
  return g;
}
// 目的地在首领另一侧时沿切线绕开，避免每拍直冲首领，被碰撞推回原地。
function danceDetour(u, boss, goal, dir) {
  const dx = boss.x - u.x, dy = boss.y - u.y, forward = dx*u.mx + dy*u.my;
  const side = dx*u.my - dy*u.mx, radius = boss.r + u.r;
  if (forward <= 0 || forward >= dist(u, goal) || Math.abs(side) >= radius) return;
  const d = len2(dx, dy), sin = Math.min(1, radius/d) * (Math.sign(side) || dir);
  const cos = Math.sqrt(1 - sin*sin);
  u.mx = (dx*cos - dy*sin)/d;
  u.my = (dy*cos + dx*sin)/d;
}
// 仅在队友已开始应对时留住位移。风影的近战技会自动绕背，落点安全时仍可出手。
// 影步、幻影、冲锋、千军的落点在没落地的红圈里，就先不放。
function leapHot(G, u, id) {
  if (id !== 'r_step' && id !== 'r_phantom' && id !== 'w_charge' && id !== 'w_army' || !G.zones.length) return false;
  const t = G.byId[u.target];
  if (!t) return false;
  const d = t.r + u.r + 6, a = id === 'w_charge' ? datan2(u.y - t.y, u.x - t.x) : t.face + PI;
  const x = t.x + dcos(a) * d, y = t.y + dsin(a) * d;
  return G.zones.some(z => z.team === 0 && z.kind !== 'soak' && inZone(z, x, y, 10));
}
function ydMeleeHold(G, u, id) {
  const r = G.r3;
  if ((!r.dance && !r.inhale) || (u.cls !== 'warrior' && u.cls !== 'rogue')) return false;
  const leap = id === 'w_charge' || id === 'w_army' || id === 'r_step' || id === 'r_phantom';
  const target = G.byId[u.target];
  if (!leap && !(u.flags.t_windshadow && SK[id]?.range === 'melee' && hasBuff(u,'flurry') &&
      target && !behind(u,target))) return false;
  if (!ydPractice(G,u,r.dance ? 'dance' : 'inhale') || skLate(G,u)) return false;
  if (leap || r.inhale) return true;
  const d = target.r + u.r + 6;
  return !danceIn(r.dance, target.x - dcos(target.face)*d, target.y - dsin(target.face)*d);
}
function mech3Tick(G, dt) {
  const R = G.r3; if (!R) return; const P = G.player, B = G.boss;
  if (G.tank && (!G.tank.alive || G.tank.swal > 0)) { const o = G.tanks.find(u => u.alive && !(u.swal > 0)); if (o) G.tank = o }
  for (const e of G.units) if (e.team === 1 && e.alive && e.kind === 'boss' && e.combat) {
    const D = e.def;
    if (!e.r3a) { e.r3a = {}; for (const a of D.abil || []) e.r3a[a.k] = a }
    const h = G.byId[e.target];      // 拉着首领的那个坦克：嘲讽换过去了就跟着换
    if (h && h.alive && isTank(G, h) && !(h.swal > 0) && !e.fly) {
      if (h !== G.tank) { const old = G.tank; G.tank = h; if (old && old.alive) e.threat[old.id] = Math.min(e.threat[old.id] || 0, (e.threat[h.id] || 0) * .6); if (R.swap && R.swap.by === h.id) { R.swap = null; ev(G, { k: 'swapped', u: h.id, o: old ? old.id : 0 }) } }
      for (const o of G.tanks) if (o !== h && o.alive && !hasBuff(e, 'taunt') && (e.threat[o.id] || 0) > (e.threat[h.id] || 0) * 1.05) e.threat[o.id] = (e.threat[h.id] || 0) * .9;      // 副坦打得再狠也别把首领抢回去（换坦靠嘲讽）
    }
    const gA = e.r3a.gnaw; if (gA && h && isTank(G, h)) {      // 碎骨叠到线：另一个坦克该嘲讽了
      const b = hasBuff(h, 'gnaw'), o = G.tanks.find(x => x !== h && x.alive && !(x.swal > 0)), ob = o ? hasBuff(o, 'gnaw') : null;
      if (b && b.n >= gA.swap && o && (!ob || ob.n < b.n)) { if (!R.swap || R.swap.by !== o.id) { R.swap = { by: o.id, from: h.id, n: b.n, at: G.t + .4 + G.rnd() * .8 }; ev(G, { k: 'swapNeed', u: o.id, from: h.id, n: b.n }) } }
      else if (R.swap && R.swap.from === h.id && !(b && b.n >= gA.swap)) R.swap = null;
    }
    const F = e.r3a.fly; if (F && !e.flyDone && !e.fly && e.hp <= e.hpMax * F.at && !e.bc) flyStart(G, e, F);
    if (e.fly) flyTick(G, e, dt);
    const Hn = e.r3a.hunger; if (Hn && !R.hunger && e.hp <= e.hpMax * Hn.at) { R.hunger = { acc: 0, n: 0, a: Hn, s: e.id }; if (!e.bc) { e.act = 'raise'; e.actT = 0; e.actId = 'hunger' } ev(G, { k: 'hunger', u: e.id }) }
  }
  // 该你嘲讽了（玩家是坦克、手动）
  let me=0,relay='';
  if(P.alive&&isTank(G,P)&&!(P.swal>0)&&(!G.auto||G.manual)&&B?.alive&&B.combat&&!B.fly&&B.target!==P.id&&!G.m7?.duel){
    const tt=G.byId[B.target],sky=G.bp?.landPlan?.sky?.job,court=G.night?.court?.trial;
    // 与自动接手使用同一时间窗。只提示本次指定的副坦，绝不代其施法。
    if(sky?.mode==='swap'&&sky.off===P&&G.t>=sky.strike-1.1&&sky.boss.target!==P.id)relay=sky.name;
    else if(court?.mode==='swap'&&court.off===P&&G.t>=court.at-1.25)relay=court.name;
    else if(R.swap?.by===P.id)relay=R.swap.relay||'';
    me=relay||R.swap?.by===P.id||R.swal?.by===P.id||tt?.alive&&!isTank(G,tt)?1:0;
  }
  // 首领方案自己管嘲讽时机的（蚩尤喝断），按方案亮灯，不喊通用的换坦词。
  const cue=G.bp?.tauntCue;
  if(cue!==undefined)me=cue;
  if(me&&!R.tauntMe&&cue===undefined)ev(G,{k:'tauntMe',why:relay?'swap':R.swal?'swal':R.swap?'swap':'loose',relay});
  R.tauntMe=me;
  const S = R.spread; if (S) { const src = G.byId[S.s]; if (!src || !src.alive) R.spread = null; else if ((S.t -= dt) <= 0) {      // 凶顽：圈里每多一个别人，多挨一下
    R.spread = null; const ps = liveP(G); let bad = 0; for (const u of ps) { let n = 0; for (const v of ps) if (v !== u && len2(v.x - u.x, v.y - u.y) <= S.r) n++; if (n) bad++; raidHit(G, src, u, S.self + S.pct * n, S.n) } ev(G, { k: 'spreadBoom', u: S.s, bad }) } }
  const Q = R.quake; if (Q) { const src = G.byId[Q.s]; if (!src || !src.alive || G.state !== 'play') R.quake = null; else if ((Q.acc += dt) >= 1) { Q.acc -= 1; Q.left--; src.act = 'spin'; src.actT = 0; src.actId = 'quake3'; ev(G, { k: 'quakeHit', u: Q.s }); for (const p of liveP(G)) raidHit(G, src, p, Q.pct, '震狱'); if (Q.left <= 0) R.quake = null } }
  if (R.splits.length) { const m0 = R.splits[0]; if ((m0.t -= dt) <= 0) {      // 噬义：两个圈一起结算
    const src = G.byId[m0.s]; for (const m of R.splits) { const u = G.byId[m.id]; if (!u || !u.alive || !src) continue; const ins = liveP(G).filter(p => len2(p.x - u.x, p.y - u.y) <= m.r); ev(G, { k: 'splitBoom', u: u.id, n: ins.length, need: m.need, x: u.x, y: u.y, r: m.r }); if(ins.length<m.need) khAftershock(G,src,'噬义分摊不足',.325,3,[42,.49,.89]); for (const p of ins) raidHit(G, src, p, Math.min(m.cap, m.tot / ins.length) * src.dmgK, '噬义') }
    R.splits = []; R.splitG = {} } else for (const m of R.splits) m.t = m0.t }
  for (let i = R.gales.length - 1; i >= 0; i--) {      // 风旋：先停在墙边亮路线，然后一直刮过去
    const w = R.gales[i], src = G.byId[w.s]; w.px = w.x; w.py = w.y; if (!src || !src.alive) { R.gales.splice(i, 1); continue }
    if (w.warm > 0) { w.warm -= dt; continue } w.x += w.dx * w.spd * dt; w.y += w.dy * w.spd * dt; w.life -= dt;
    if (w.life <= 0 || !inBox(fightBox(G), w.x, w.y, -w.r)) { R.gales.splice(i, 1); continue }
    for (const p of liveP(G)) if (!w.hit[p.id] && len2(p.x - w.x, p.y - w.y) <= w.r + p.r) { w.hit[p.id] = 1; const sg = (-(p.x - w.x) * w.dy + (p.y - w.y) * w.dx) >= 0 ? 1 : -1; p.x += -w.dy * sg * w.push + w.dx * 30; p.y += w.dx * sg * w.push + w.dy * 30; clampB(G, p); cancelCast(G, p); ev(G, { k: 'galeHit', t: p.id }); raidHit(G, src, p, w.pct, w.n) }
  }
  const E = R.eat; if (E) { const u = G.byId[E.id], src = G.byId[E.s];      // 噬心：吃治疗的盾；全团每隔一会儿掉血；时间到没吃满的变成伤害
    if (!src || !src.alive || !u || !u.alive) { if (u) u.habs = 0; R.eat = null }
    else { E.t -= dt; E.acc += dt; if (E.acc >= E.gap) { E.acc -= E.gap; ev(G, { k: 'songHit', u: E.s }); for (const p of liveP(G)) raidHit(G, src, p, E.raid, E.n) }
      if (E.t <= 0 || u.habs <= 0) { const left = u.habs; u.habs = 0; R.eat = null; ev(G, { k: 'eatEnd', t: u.id, left: Math.round(left / u.hpMax * 100) }); if (left > 0) dealDmg(G, src, u, left, { raw: 1, khN: E.n }) } } }
  const Ga = R.gather; if (Ga) { const u = G.byId[Ga.id], src = G.byId[Ga.s]; if (!u || !u.alive || !src || !src.alive) R.gather = null; else if ((Ga.t -= dt) <= 0) {      // 坍缩：圈里的人平分
    R.gather = null; const ins = liveP(G).filter(p => len2(p.x - u.x, p.y - u.y) <= Ga.r); ev(G, { k: 'gatherBoom', u: u.id, n: ins.length, x: u.x, y: u.y, r: Ga.r }); if(ins.length<7) khAftershock(G,src,'坍缩不足七人',.46,3,[49,.64,.99]); for (const p of ins) raidHit(G, src, p, Math.min(Ga.cap, Ga.tot / ins.length) * src.dmgK, Ga.n) } }
  const Da = R.dance; if (Da) { const src = G.byId[Da.s]; if (!src || !src.alive) R.dance = null; else if ((Da.w -= dt) <= 0) {      // 乱舞：一拍——不在安全那块的都挨
    let n = 0; for (const p of liveP(G)) if (!danceIn(Da, p.x, p.y)) { n++;
      const hits=Da.hits||(Da.hits={});
      hits[p.id]=(hits[p.id]||0)+1;
      if (hits[p.id]===3) khAftershock(G,src,'乱舞连中三拍',.71);
      ev(G, { k: 'danceHit', t: p.id }); raidHit(G, src, p, Da.pct, Da.n) } src.act = 'spin'; src.actT = 0; ev(G, { k: 'danceBeat', u: Da.s, i: Da.beat, n, x: Da.x, y: Da.y, q: Da.q });
    if (++Da.beat > Da.beats) R.dance = null; else { Da.q = (Da.q + Da.dir + 4) % 4; Da.w = Da.wd = Da.gap } } }
  const I = R.inhale; if (I) { const e = G.byId[I.s];      // 吞噬：把人往嘴里拽；嘴边一圈每秒咬一口
    if (!e || !e.alive || !e.bc || e.bc.id !== 'inhale') R.inhale = null;
    else if (e.bc.t > I.a.warn) { const ps = liveP(G); for (const p of ps) { const dx = e.x - p.x, dy = e.y - p.y, d = len2(dx, dy); if (d > e.r + p.r + 4) { const st = Math.min(d - e.r - p.r - 4, I.a.pull * dt); p.x += dx / d * st; p.y += dy / d * st; clampB(G, p) } }
      if ((I.acc += dt) >= 1) { I.acc -= 1; for (const p of ps) if (dist(e, p) - p.r <= e.r + I.a.r) { ev(G, { k: 'inhaleHit', t: p.id }); raidHit(G, e, p, I.pct, I.a.n) } } } }
  const W = R.swal; if (W) { const u = G.byId[W.id], e = G.byId[W.s];      // 吞坦：在肚子里每秒掉血；时间到（或者它死了）吐出来
    if (!u || !u.alive) R.swal = null;
    else if (!e || !e.alive || (W.t -= dt) <= 0) { R.swal = null; u.swal = 0; u.stun = .6; const an = e ? e.face : -PI / 2; if (e) { u.x = e.x + dcos(an) * (e.r + u.r + 40); u.y = e.y + dsin(an) * (e.r + u.r + 40) } clampB(G, u); u.px = u.x; u.py = u.y; if (e) { e.act = 'shoot'; e.actT = 0; e.actId = 'spit' } ev(G, { k: 'spit', t: u.id }) }
    else { u.swal = W.t; u.x = e.x; u.y = e.y; u.stun = Math.max(u.stun, .1); if ((W.acc += dt) >= 1) { W.acc -= 1; dealDmg(G, e, u, u.hpMax * W.pct, { raw: 1, swal: 1, khN: '吞坦' }) } } }
  for (const u of G.party) if (u.alive) { const b = hasBuff(u, 'dot'); if (b && b.fei && !b.sp && b.t <= TICK * 1.5) { b.sp = 1; plagueSpread(G, u, b) } }      // 疫气：没人驱散，到点传给旁边两个人
  const Hg = R.hunger; if (Hg) { const src = G.byId[Hg.s]; if (!src || !src.alive || G.state !== 'play') R.hunger = null; else if ((Hg.acc += dt) >= Hg.a.gap) {      // 饥饿：越来越疼
    Hg.acc -= Hg.a.gap; const p = Math.min(Hg.a.max, Hg.a.pct + Hg.a.ramp * Hg.n++) * src.dmgK; ev(G, { k: 'hungerHit', u: Hg.s, p: Math.round(p * 1000) / 10 }); for (const q of liveP(G)) raidHit(G, src, q, p, Hg.a.n) } }
  ydTick(G, dt);      /* 幽都狱第二步（23_raid2.js） */
}
/* 腾空：半血飞上狱墙（打不到），放小怪、扔羽刃；时间到或者小怪死光落回来砸一圈；没杀掉的小怪被它吃了，让它更凶 */
function flyStart(G, e, F) {
  const B = fightBox(G); e.fly = { t: F.t, a: F, x0: e.x, y0: e.y, tx: B.cx + (e.x - B.cx) * .4, ty: B.cy - B.hh + 70, k: 0, fc: 2.5, land: null }; e.bc = null; e.swing = null; e.act = 'raise'; e.actT = 0; e.actId = 'fly'; e.stun = .3;
  const pool = G.party.filter(p => p.alive && !isTank(G, p)); let i = 0;
  for (const [m, n] of F.adds) for (let j = 0; j < n; j++, i++) {
    const sd = i % 2 ? 1 : -1, ad = mkMob(G, m, e.lv, B.cx + sd * (B.hw - 110), B.cy - 120 + i * 70, { hpK: F.hpK, dmgK: e.pow / lvK(e.lv), sumBy: e.id, face: sd > 0 ? PI : 0 });
    clampB(G, ad); ad.px = ad.x; ad.py = ad.y; ad.hx = e.hx; ad.hy = e.hy; ad.stun = .9; ad.prio = 2; ad.combat = true; ad.combatT = G.t; const p = pool.length ? pool[Math.floor(G.rnd() * pool.length)] : null; if (p) addThreat(ad, p, 150);
  }
  G.addsT = G.t; ev(G, { k: 'fly', u: e.id, n: F.n });
}
function flyTick(G, e, dt) {
  const f = e.fly, F = f.a, K = e.pow * e.dmgK; e.stun = Math.max(e.stun, .2); e.vulnT = 0; e.swing = null;
  if (f.k < 1) { f.k = Math.min(1, f.k + dt / .9); e.x = lerp(f.x0, f.tx, f.k); e.y = lerp(f.y0, f.ty, f.k); e.face = PI / 2 }
  if (f.land) { f.land.t -= dt; if (f.land.t <= 0) { e.x = f.land.x; e.y = f.land.y; clampB(G, e); e.fly = null; e.flyDone = 1; e.stun = .5; e.act = 'spin'; e.actT = 0; e.actId = 'land'; let n = 0; for (const m of G.units) if (m.alive && m.sumBy === e.id) { n++; kill(G, m, null) } if (n) e.dmgK *= 1 + F.buff * n; ev(G, { k: 'flyEnd', u: e.id, left: n }) } return }
  f.t -= dt; f.fc -= dt; let adds = 0; for (const m of G.units) if (m.alive && m.sumBy === e.id) adds++;
  if (f.fc <= 0 && f.t > 2) { f.fc = F.feather.cd; const pool = G.party.filter(p => p.alive && !isTank(G, p)); for (let i = 0; i < F.feather.cnt && pool.length; i++) { const p = pool.splice(Math.floor(G.rnd() * pool.length), 1)[0]; addZone(G, { kind: 'circle', x: p.x, y: p.y, r: F.feather.r, t: F.feather.delay + i * .15, dmg: F.feather.dmg * K, s: e.id, n: '羽刃' }) } e.act = 'shoot'; e.actT = 0; e.actId = 'feather'; ev(G, { k: 'feather', u: e.id }) }
  if (f.t <= 0 || (adds === 0 && F.t - f.t > 8)) { const tk = G.tank && G.tank.alive ? G.tank : null, L = F.land; f.land = { x: tk ? tk.x : 0, y: tk ? tk.y : 0, t: L.delay }; addZone(G, { kind: 'circle', x: f.land.x, y: f.land.y, r: L.r, t: L.delay, dmg: L.dmg * K, s: e.id, n: '落地' }); e.act = 'charge'; e.actT = 0; e.actId = 'land'; ev(G, { k: 'flyLand', u: e.id, left: adds }) }
}
function mech3Kill(G, u, src) {
  const R = G.r3; if (!R) return;
  // 在首领倒下时锁定挑战结果，不能把清场后自动复活算作存活。
  if (u.mob==='tq_kunpeng' && G.m7?.kunSteps===2 && G.player.alive) G.m7.kunEcho=1;
  if (u.kind === 'boss') { const W = R.swal; if (W && W.s === u.id) { const t = G.byId[W.id]; if (t) { t.swal = 0; t.stun = .4; t.x = u.x; t.y = u.y + u.r + 30; clampB(G, t); t.px = t.x; t.py = t.y } R.swal = null } for (const k of ['spread', 'quake', 'eat', 'gather', 'dance', 'inhale', 'hunger']) if (R[k] && R[k].s === u.id) { if (k === 'eat') { const t = G.byId[R.eat.id]; if (t) t.habs = 0 } R[k] = null } R.splits = []; R.gales.length = 0; R.swap = null }
  if (u.team === 0) { u.habs = 0; if (u === G.tank) { const o = G.tanks.find(t => t !== u && t.alive); if (o) G.tank = o } }
  ydKill(G, u, src);      /* 幽都狱第二步（23_raid2.js） */
}
/* 该打谁：穷奇飞上去时打小怪（坦克先拉打着别人的）；副坦先拉打着别人的小怪，没有就打首领 */
function mech3Target(G, u, tg, foes) {
  const B = G.boss, tank = isTank(G, u); { const yt = ydTarget(G, u, tg, foes); if (yt) return yt }      /* 鼍鼓的小鼍（23_raid2.js） */
  if (B && B.alive && B.fly) { let best = null, bv = -1e9; for (const f of foes) if (f !== B && !f.fly) { let v = -dist(u, f); const t = G.byId[f.target]; if (tank) { if (t && t.alive && !isTank(G, t)) v += 2000; else if (f.target === u.id) v += 1000 } else if (f.prio) v += 300; if (v > bv) { bv = v; best = f } } return best }
  if (tank && u !== G.tank) { for (const f of foes) if (f !== B && !f.fly) { const t = G.byId[f.target]; if (t && t.alive && !isTank(G, t)) return f } for (const f of foes) if (f !== B && f.target === u.id) return f; return B && B.alive && B.combat ? B : null }
  return null;
}
/* 电脑（和开着自动的玩家）该干的活。返回 1 = 正在赶路或在躲；2 = 到位了站着打；0 = 没活 */
function mech3Duty(G, u) {
  const R = G.r3; if (!R || u.swal > 0) return 0; const B = G.boss, tank = isTank(G, u);
  // 坦克：该嘲讽就嘲讽（换坦、主坦被吞、首领打着别人）
  if (tank && B && B.alive && B.combat && !B.fly && B.target !== u.id) {
    const tt = G.byId[B.target]; let need = (R.swap && R.swap.by === u.id && G.t >= R.swap.at) || (R.swal && R.swal.by === u.id && G.t >= R.swal.at);
    if (tt && tt.alive && !isTank(G, tt) && !hasBuff(B, 'taunt') && !khAwaitTank(G)) { if (!u.ai.tq) u.ai.tq = G.t + .5 + G.rnd() * .6; if (G.t >= u.ai.tq) need = true } else u.ai.tq = 0;
    if (need) { u.target = B.id; if (dist(u, B) - B.r > 320) { moveTo(u, B.x, B.y, B.r + 40); return 1 } if (castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt') === 'ok') { u.ai.tq = 0; ev(G, { k: 'taunt3', u: u.id }) } }
  }
  { const dy = ydDuty(G, u); if (dy) return dy }      /* 幽都狱第二步：振翅、四目、自号、焚风、双首齐啄、喷泥、拖出泥潭、去喝泉水（23_raid2.js） */
  // 躲旋风：看它的路线会不会扫到我
  for (const w of R.gales) { const al = (u.x - w.x) * w.dx + (u.y - w.y) * w.dy, pe = -(u.x - w.x) * w.dy + (u.y - w.y) * w.dx, lim = w.r + u.r + 26;
    if (al > -lim && Math.abs(pe) < lim && al / w.spd + Math.max(0, w.warm) < 2.6) { let sg = pe >= 0 ? 1 : -1; if (!inBox(fightBox(G), u.x - w.dy * sg * 70, u.y + w.dx * sg * 70, 20)) sg = -sg; dutyHold(u); u.mx = -w.dy * sg; u.my = w.dx * sg; return 1 } }
  // 吞噬和乱舞尚未结束时，熟手到位后继续留住影步和冲锋，避免主动回到危险区。
  const I = R.inhale;
  if (I) {
    const e = G.byId[I.s];
    if (e && e.alive) {
      const dx = u.x - e.x, dy = u.y - e.y, d = len2(dx, dy) || 1;
      if (d < e.r + I.a.r + u.r + 90) { dutyHold(u); u.mx = dx / d; u.my = dy / d; return 1 }
      u.target = e.id; return dutyStand(G, u);
    }
  }
  const D = R.dance;
  if (D) {
    const trained = ydPractice(G,u,'dance') > 0, g = danceSpot(G, u, D, trained);
    if (dist(g,u) > 14) {
      dutyHold(u); moveTo(u, g.x, g.y, 8);
      if (trained && B) danceDetour(u, B, g, D.dir);
      return 1;
    }
    return dutyStand(G, u);
  }
  const S = R.spread; if (S && S.spots[u.id]) { const g = S.spots[u.id]; dutyHold(u); if (len2(g.x - u.x, g.y - u.y) > 12) { moveTo(u, g.x, g.y, 6); return 1 } return dutyStand(G, u) }
  if (R.splits.length) {
    const mi = R.splits.findIndex(m => m.id === u.id);
    if (mi >= 0) { const g = splitSpot(G, R.splits[mi]); dutyHold(u); if (len2(g.x - u.x, g.y - u.y) > 14) { moveTo(u, g.x, g.y, 8); return 1 } return dutyStand(G, u) }
    const gi = R.splitG[u.id]; if (gi !== undefined) { const m = G.byId[R.splits[gi].id]; if (m && m.alive) { const an = (u.id % 6) * 1.05, gx = m.x + dcos(an) * 24, gy = m.y + dsin(an) * 18; dutyHold(u); if (len2(gx - u.x, gy - u.y) > 16) { moveTo(u, gx, gy, 8); return 1 } return dutyStand(G, u) } }
  }
  const Ga = R.gather; if (Ga) { const m = G.byId[Ga.id];
    if (m && m.alive) { if (m === u) { const g = gatherSpot(G, G.byId[Ga.s] || B); dutyHold(u); if (len2(g.x - u.x, g.y - u.y) > 12) { moveTo(u, g.x, g.y, 6); return 1 } return dutyStand(G, u) }
      if (u !== G.tank) { const an = (u.id % 7) * .9, gx = m.x + dcos(an) * 30, gy = m.y + dsin(an) * 22; dutyHold(u); if (len2(gx - u.x, gy - u.y) > 18) { moveTo(u, gx, gy, 8); return 1 } return dutyStand(G, u) } } }
  // 噬心：专管坦克的治疗一直给主坦读大治疗，把盾吃穿；另一个在最后几秒也来帮
  const E = R.eat; if (E && roleOf(u) === 'heal') { const tk = G.byId[E.id];
    if (tk && tk.alive && tk.habs > 0 && (u.ai.heal === 'tank' || (E.t < 5 && tk.habs > tk.habsMax * .3))) {
      if (dist(u, tk) > HEAL_RANGE - 40) { moveTo(u, tk.x, tk.y, HEAL_RANGE - 80); return 1 }
      if (!u.cast && !(u.gcd > 0)) { u.ftarget = tk.id; const id = u.cls === 'priest' ? (hasBuff(tk, 'hot') ? 'p_mend' : 'p_hot') : 'pl_light'; castSk(G, u, id) }
      return u.cast || u.gcd > 0 ? dutyStand(G, u) : 0;
    } }
  // 副坦：先拉打着别人的小怪；打首领时站在首领侧面（不吃正面的扇形），随时准备接手
  if (tank && u !== G.tank) {
    for (const f of G.units) if (f.team === 1 && f.alive && f.combat && f !== B && !f.fly) { const t = G.byId[f.target]; if (t && t.alive && !isTank(G, t) && !hasBuff(f, 'taunt') && G.t - f.combatT > .8) { const k = u.target; u.target = f.id; if (castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt') !== 'ok') u.target = k; return 0 } }
    if (B && B.alive && B.combat && !B.fly && !G.units.some(f => f.team === 1 && f.alive && f !== B && f.target === u.id)) {
      const cx = -dsin(B.face), cy = dcos(B.face), sd = (u.x - B.x) * cx + (u.y - B.y) * cy >= 0 ? 1 : -1, g = { x: B.x + cx * sd * (B.r + u.r + 14), y: B.y + cy * sd * (B.r + u.r + 14), r: u.r }; clampB(G, g); u.target = B.id;
      // 脚下有红圈就先放下站位去躲；侧面那个位置有红圈就先原地等。
      const hot = (x, y) => G.zones.some(z => z.team === 0 && z.kind !== 'soak' && inZone(z, x, y, 16));
      if (hot(u.x, u.y)) return 0;
      if (hot(g.x, g.y)) return dutyStand(G, u);
      if (len2(g.x - u.x, g.y - u.y) > 22) { moveTo(u, g.x, g.y, 8); return 1 } return dutyStand(G, u);
    }
  }
  return 0;
}
/* 疫气（蜚）：驱散后那人脚下冒一圈疫云，过一会儿炸——走开；没驱散到点传给离他最近的两个人 */
function plagueBurst(G, u, b) { const e = G.byId[b.fei], a = b.a; if (!e || !e.alive) return; addZone(G, { kind: 'circle', x: u.x, y: u.y, r: a.r, t: a.delay + (!G.bp&&!G.heroic && e.mob==='t_fei' ? .5 : 0), dmg: a.bdmg * e.pow * e.dmgK, s: e.id, n: '疫云', khWave:'cloud', kh: G.player === u ? 'cloud' : '' }); ev(G, { k: 'plagueBurst', t: u.id, x: u.x, y: u.y, r: a.r }) }
function plagueSpread(G, u, b) {
  const e = G.byId[b.fei]; if (!e || !e.alive) return; const near = G.party.filter(p => p !== u && p.alive && !(p.swal > 0) && !hasBuff(p, 'dot')).sort((p, q) => dist(p, u) - dist(q, u)).slice(0, 2);
  for (const p of near) addBuff(p, 'dot', b.a.t, { pct: b.pct, acc: 0, fei: b.fei, a: b.a }); ev(G, { k: 'plagueSpread', t: u.id, ids: near.map(p => p.id) });
}

/* ---------- 野外：刺客「趁势」（等级开到 30 那一块加的，2026-12-15） ----------
   刺客单刷死得比别的职业多（模拟 10→20 级死 8 次，别的 1–3 次）：怪一直正对着你，「背袭」「背刺必暴」用不上，野外打得最慢；
   又是皮甲近战、没有自疗和宠物，打一只怪掉的血是战士、猎人、法师的两倍，接连撞上两三只就倒。
   办法只动野外：刺客在野外每打倒一只怪（毒、毒雾打死的也算）回一成二的血。副本、竞技场不受影响。 */
const ROGUE_KILL_HEAL = .12;
function fieldKill(G, u, src) {
  if (src && src.team === 0 && src.alive && src.cls === 'rogue' && !u.sumBy) healU(G, null, src, src.hpMax * ROGUE_KILL_HEAL, 1);
}

