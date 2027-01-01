/* ---------- 首领的机制（0.5）：追猎、帮手、冲撞撞柱、分摊、踩水晶、扫场光束、核心暴露 ---------- */
function bossAdds(G, e, D) {      // 召出来的小怪还活着几只：活着时首领减伤（guard）；死光那一下露破绽（expose）
  if (e.sumAb === undefined) e.sumAb = (D.abil || []).find(a => a.k === 'summon') || null; const sa = e.sumAb; if (!sa || !(sa.guard || sa.expose)) return;
  let n = 0; for (const m of G.units) if (m.alive && m.sumBy === e.id) n++;
  if (e.addsN > 0 && n === 0 && sa.expose) { e.vulnT = sa.expose; e.vulnK = sa.vuln; ev(G, { k: 'expose', u: e.id, t: sa.expose }) }
  e.addsN = n; e.guardK = n > 0 && sa.guard ? sa.guard : 0;
}
function aimCharge(G, e, c) {     // 瞄准：线跟着人转；路上最近的那根柱子会把线截短（柱子后面是安全的）
  const a = c.ab, t = G.byId[c.tid]; if (t && t.alive) { c.ang = datan2(t.y - e.y, t.x - e.x); e.face = c.ang }
  const cs = dcos(c.ang), sn = dsin(c.ang); let L = a.len, pi = -1;
  for (let i = 0; i < G.pillars.length; i++) { const p = G.pillars[i]; if (p.t > 0) continue; const dx = p.x - e.x, dy = p.y - e.y, al = dx * cs + dy * sn, pe = Math.abs(-dx * sn + dy * cs); if (al > e.r && al < L && pe < p.r + a.w * .5 - 10) { L = al; pi = i } }
  c.len = pi >= 0 ? L - 4 : a.len; c.pil = pi;
  for (const z of G.zones) if (z.pc && z.s === e.id) { z.a = c.ang; z.len = c.len }
}
function soakHit(G, z) {
  const src = G.byId[z.s] || null, ins = G.party.filter(u => u.alive && len2(u.x - z.x, u.y - z.y) <= z.r + 6); ev(G, { k: 'soaked', n: ins.length, x: z.x, y: z.y, r: z.r });
  if (ins.length) for (const u of ins) dealDmg(G, src, u, z.dmg / ins.length, { raw: 1 }); else for (const u of G.party) if (u.alive) dealDmg(G, src, u, z.dmg * .5, { raw: 1 });
}
function mechTick(G, dt) {
  if(G.dgId==='night'){ ntTick(G,dt); if(G.state!=='play') return }
  if (G.dg && G.dg.m7) mech7Tick(G, dt);      /* 第二个团本「天倾墟」（23_mech7.js） */
  if (G.m6) mech6Tick(G, dt);      /* 第五个小副本「北极天柜」（23_mech6.js） */
  for (const p of G.pillars) if (p.t > 0) p.t -= dt;
  const P = G.player;
  for (const p of G.pads) if (p.on > 0) {
    // 派人去踩：电脑队友里挑最近的（治疗尽量不派）；开着自动时玩家也算。手动时留给玩家的那块先等 3.5 秒，玩家没去再派电脑
    const by = G.byId[p.by];
    if ((!by || !by.alive) && !(p.me && !G.auto && p.dur - p.on < 3.5 && P.alive && p.p <= 0)) {
      let best = null, bd = 1e9; for (const q of G.party) if (q.alive && q !== G.tank && (q.kind === 'bot' || G.auto) && !G.pads.some(o => o !== p && o.on > 0 && o.by === q.id)) { const d = len2(q.x - p.x, q.y - p.y) + (roleOf(q) === 'heal' ? 170 : 0); if (d < bd) { bd = d; best = q } }
      p.by = best ? best.id : 0;
    }
    let st = false; for (const u of G.party) if (u.alive && len2(u.x - p.x, u.y - p.y) <= p.r) { st = true; break }
    if (st) { p.p += dt; if (p.p >= p.need) { p.on = 0; p.by = 0; ev(G, { k: 'padOk', i: p.i, x: p.x, y: p.y }); continue } }
    p.on -= dt; if (p.on <= 0) { p.on = 0; p.by = 0; const src = G.byId[p.s] || null; ev(G, { k: 'padBoom', i: p.i, x: p.x, y: p.y }); for (const u of G.party) if (u.alive) dealDmg(G, src, u, u.hpMax * p.pct, { raw: 1 }) }
  }
  const b = G.beam; if (b) {
    const src = G.byId[b.s]; if (!src || !src.alive || G.state !== 'play') G.beam = null; else if (b.warm > 0) b.warm -= dt;
    else { b.a += b.om * dt; b.t -= dt; b.acc += dt;
      if (b.acc >= .3) { b.acc -= .3; for (const u of G.party) if (u.alive) { const d = len2(u.x - b.x, u.y - b.y); if (d < b.len && d > 24 && Math.abs(angDiff(b.a, datan2(u.y - b.y, u.x - b.x))) < b.half + u.r / Math.max(70, d)) { dealDmg(G, src, u, u.hpMax * b.pct * dgStay(G, u, .4), { raw: 1 }); ev(G, { k: 'beamHit', t: u.id }) } } }
      if (b.t <= 0) G.beam = null }
  }
  mech2Tick(G, dt);
  if (G.raid) mech3Tick(G, dt);
  mech4Tick(G, dt);      /* 第三个小副本「黑水玄宫」（23_mech4.js） */
  mech5Tick(G, dt);      /* 第四个小副本「流波海墟」（23_mech5.js） */
}
/* 电脑队友（和开着自动的玩家）该干的活。返回 1 = 正在赶路；2 = 到位了，站着可以接着打；0 = 没活 */
function mechDuty(G, u) {
  if(G.bp?.landPlan?.cadence&&!G.skD)ydRelayAI(G,u);
  if(G.night?.drake&&isTank(G,u))ntSwapDuty(G,G.byId[G.night.b],G.night,u);
  const bp=G.bp;
  if(bp?.plan.duty){
    if(u.skill!==undefined&&!G.skD)return skillDuty(G,u);
    const d=bp.plan.duty(G,bp.boss,bp,u);if(d)return d;
  }
  if(G.night){
    // 压场招式自带一次反应判断。普通王庭其余分工由 skillDuty 统一处理。
    const bot=!G.heroic && u.kind==='bot' && u.skill!==undefined;
    if(bot&&!G.skD){
      const n=G.night,b=G.byId[n.b];
      if(!b?.alive||!u.alive)return 0;
      return NT_TERROR.duty(G,b,n,u)||skillDuty(G,u);
    }
    const n=ntDuty(G,u,bot?skState(u):null);if(n)return n;
  }
  if (u.skill !== undefined && !G.skD) return skillDuty(G, u);      /* 子：有水平的电脑——机制反应慢、偶尔漏、点名了往人堆里跑（21_skill.js） */
  if (G.m6) { const d6 = mech6Duty(G, u); if (d6) return d6 }      /* 第五个小副本 */
  if (G.m7) { const d7 = mech7Duty(G, u); if (d7) return d7 }      /* 天倾墟 */
  if (G.raid) { const d3 = mech3Duty(G, u); if (d3) return d3 }      /* 团本 */
  const d5 = mech5Duty(G, u); if (d5) return d5;      /* 第四个小副本 */
  const d2 = mech2Duty(G, u); if (d2) return d2;
  const d4 = mech4Duty(G, u); if (d4) return d4;      /* 第三个小副本 */
  const b = G.beam;
  if (b) { const d = len2(u.x - b.x, u.y - b.y), ua = datan2(u.y - b.y, u.x - b.x), sg = b.om > 0 ? 1 : -1, rel = angDiff(b.a, ua) * sg;      // 我在光前面多少弧度（顺着它转的方向）
    if (rel > -.05 && rel < 1.25 && d < b.len + 40) { const na = ua + sg * .55, r = clamp(d, 130, 220); moveTo(u, b.x + dcos(na) * r, b.y + dsin(na) * r, 3); return 1 } }
  for (const e of G.units) if (e.team === 1 && e.alive) {
    if (e.bc && e.bc.id === 'pcharge' && e.bc.tid === u.id) {      // 冲撞瞄着我：躲到离我最近的柱子背后
      let best = null, bd = 1e9; for (const p of G.pillars) if (p.t <= 0) { const d = len2(p.x - u.x, p.y - u.y); if (d < bd) { bd = d; best = p } }
      if (best) { const dx = best.x - e.x, dy = best.y - e.y, l = len2(dx, dy) || 1; return moveTo(u, best.x + dx / l * (best.r + 30), best.y + dy / l * (best.r + 30), 5) ? 2 : 1 }
    }
    if (e.fix && e.fix.id === u.id) {      // 被追：背着它跑，快到墙了就贴着墙切过去
      if(G.tw&&e.mob==='badger')return twKiteApe(G,e,u);
      const dx = u.x - e.x, dy = u.y - e.y, d = len2(dx, dy) || 1, B = G.bounds, lim = (B.t === 'c' ? B.r : Math.min(B.w, B.h) / 2) - 110, cd = len2(u.x, u.y) || 1; let vx = dx / d, vy = dy / d;
      if (cd > lim) { const tx = -u.y / cd, ty = u.x / cd, sg = tx * vx + ty * vy >= 0 ? 1 : -1; vx = tx * sg - u.x / cd * .6; vy = ty * sg - u.y / cd * .6 }
      const l = len2(vx, vy) || 1; u.mx = vx / l; u.my = vy / l; return 1;
    }
  }
  if(G.ks?.lv>=15 && G.boss?.mob==='tusk'){
    const z=G.zones.find(a=>a.kind==='soak' && a.s===G.boss.id);
    if(z)return ksTuskSoak(G,u,z);
  }
  if (u !== G.tank) {
    for (const z of G.zones) if (z.kind === 'soak') { if (len2(u.x - z.x, u.y - z.y) > z.r * .5) { moveTo(u, z.x + (u.id % 3 - 1) * 24, z.y + (u.id % 2 ? 18 : -18), 5); return 1 } return 2 }
    for (const p of G.pads) if (p.on > 0 && p.by === u.id) { if (len2(u.x - p.x, u.y - p.y) > p.r * .45) { moveTo(u, p.x, p.y, 5); return 1 } return 2 }
  }
  return 0;
}
/* ---------- 首领的机制（二）：第二个副本「凶水泽」 ----------
   火引（点名跑开）、焚天（躲石柱）、同命与换羽（两只一起打倒、轮流转火）、水火分界（半边场地轮流烧）、水幕与火婴（把小怪引到首领身边打爆）、九首连啼（连着三声都要打断）。
   写法跟上面一样：mech2Abil 出招、mech2Tick 每拍结算、mech2Duty 电脑队友（和开着自动的玩家）该去哪、mech2Target 该打谁。 */
function mech2Stage(G) {
  G.marks = []; G.half = null; G.twins = null; G.twinT = 0; G.twinG = 0;
  const tw = G.units.filter(e => e.team === 1 && e.def.twin);
  if (tw.length === 2) { tw.sort((a, b) => (a.def.swap ? 0 : 1) - (b.def.swap ? 0 : 1)); G.twins = tw; G.boss = tw[0]; G.twinG = tw[0].id }      // 带 swap 的那只（近身的）排前面，镜头和坦克都跟它
}
function mech2Reset(G, e) { G.marks.length = 0; G.half = null; e.veil = null; e.chain = null; e.down = 0; G.twinT = 0 }
function pickMarks(G, e, n, key) {      // 点 n 个人（不点坦克）。只点一个人的时候隔一次必点玩家一次；点两个以上本来就常点到，不用硬塞
  const P = G.player, pool = G.party.filter(p => p.alive && p !== G.tank); if (!pool.length) return pool; n = Math.min(n, pool.length); e[key] = (e[key] || 0) + 1;
  for (let i = 0; i < n; i++) { const j = i + Math.floor(G.rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t }
  if (n === 1 && e[key] % 2 === 1 && P.alive && P !== G.tank && pool.indexOf(P) >= n) pool[0] = P;
  pool.length = n; return pool;
}
function mech2Abil(G, e, ab, tg) {
  const a = ab.a, K = e.pow * e.dmgK;
  switch (a.k) {
    case 'brand': {      // 火引：点两个人，几秒后从他们身上炸开——炸的是旁边的人
      if (G.marks.length) return false; const who = pickMarks(G, e, a.cnt, 'brN'); if (!who.length) return false;
      who.forEach((p, i) => { G.marks.push({ id: p.id, t: a.t + i * .15, dur: a.t, r: a.r, dmg: a.dmg * K, self: a.self * K, s: e.id, n: a.n }); p.ai.flee = null });
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'brand', u: e.id, ids: who.map(p => p.id), n: a.n }); return true;
    }
    case 'los': {        // 焚天：读条放全场大火，石柱挡得住
      if (G.marks.length || !G.pillars.some(p => p.t <= 0)) return false;
      e.bc = { id: 'los', n: a.n, t: 0, dur: a.cast, intr: 0, hard: 1, ab: a }; e.swing = null; e.act = 'cast'; e.actT = 0; ev(G, { k: 'los', u: e.id, n: a.n }); return true;
    }
    case 'chain': {      // 九首连啼：连着读 cnt 次条
      if (G.half || e.veil) return false;
      e.chain = { a, left: a.cnt, i: 0, gap: 0, miss: 0 }; ev(G, { k: 'chain', u: e.id, n: a.n, cnt: a.cnt }); chainStep(G, e, 0); return true;
    }
    case 'half': {       // 水火分界：过场地正中画一条线，一边起火；下一次烧另一边
      if (e.veil || e.chain) return false; e.halfN = (e.halfN || 0) + 1;
      e.halfA = e.halfN % 2 === 1 ? Math.floor(G.rnd() * 4) * PI / 2 : e.halfA + PI;
      G.half = { x: 0, y: 0, a: e.halfA, warm: a.warm, wd: a.warm, t: a.t, dur: a.t, acc: 0, pct: a.pct * e.dmgK, s: e.id, n: a.n };
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'half', u: e.id, n: a.n }); return true;
    }
    case 'orbs': {       // 水幕：披上水幕，放出火婴各追一个人
      if (G.half || e.chain) return false; const who = pickMarks(G, e, a.cnt, 'orbN'); if (!who.length) return false;
      e.veil = { n: who.length, t: a.t, dur: a.t, a }; e.guardK = a.guard;
      who.forEach((p, i) => {
        const ang = datan2(p.y - e.y, p.x - e.x) + (i % 2 ? -1 : 1) * (1.25 + G.rnd() * .5), w = mkMob(G, a.mob, e.lv, e.x + dcos(ang) * (e.r + 340), e.y + dsin(ang) * (e.r + 340), { sumBy: e.id });
        clampB(G, w); w.px = w.x; w.py = w.y; w.orbT = p.id; w.orbA = a; w.stun = 1; w.combat = true; w.combatT = G.t; w.hx = e.hx; w.hy = e.hy;
      });
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'orbs', u: e.id, ids: who.map(p => p.id), n: a.n }); return true;
    }
  }
  return mech3Abil(G, e, ab, tg);      /* 团本的机制 */
}
function chainStep(G, e, dt) {      // 一声读完（或者被打断、晕完）接下一声
  const ch = e.chain, a = ch.a;
  if (ch.gap > 0) { ch.gap -= dt; return true }
  if (ch.left <= 0) { e.chain = null; ev(G, { k: 'chainEnd', u: e.id, miss: ch.miss, cnt: a.cnt }); return false }
  ch.left--; ch.i++; const P = G.player, can = P.alive && !!INTR_SK[P.cls] && P.sk.indexOf(INTR_SK[P.cls]) >= 0, mine = can && ch.i === 1;      // 一个人的打断技能来不及连用：第一声归玩家，后面两声归电脑
  e.bc = { id: 'chain', n: a.n + ' ' + ch.i + '/' + a.cnt, t: 0, dur: a.cast, intr: 1, ab: a }; e.swing = null; e.act = 'cast'; e.actT = 0; e.wind = a.cast;
  G.castN++; G.intr = { eid: e.id, who: mine ? 'player' : 'bots', at: .3 + G.rnd() * .35, backup: mine ? (G.rnd() < .6 ? .87 : 0) : 0, done: 0 };
  ev(G, { k: 'wailCast', u: e.id, i: ch.i, cnt: a.cnt, mine: mine ? 1 : 0 }); return true;
}
function losSafe(G, e, u) {      // 石柱挡在首领和我中间
  const dx = u.x - e.x, dy = u.y - e.y, d = len2(dx, dy); if (d < 1) return false; const cs = dx / d, sn = dy / d;
  for (const p of G.pillars) { if (p.t > 0) continue; const px = p.x - e.x, py = p.y - e.y, al = px * cs + py * sn, pe = Math.abs(-px * sn + py * cs); if (al > 0 && al < d && pe <= p.r + 8) return true }
  return false;
}
function mech2CastDone(G, e, c) {
  const a = c.ab;
  if (c.id === 'los') { const hit = G.party.filter(p => p.alive && !losSafe(G, e, p)); ev(G, { k: 'losDone', u: e.id, n: hit.length, me: hit.indexOf(G.player) >= 0 ? 1 : 0 }); for (const p of hit) { ev(G, { k: 'losHit', t: p.id }); dealDmg(G, e, p, p.hpMax * a.pct * e.dmgK, { raw: 1 }) } }
  else if (c.id === 'chain') {      // 这一声没断掉：全队掉血，它更凶一点
    const ch = e.chain; if (G.intr && !G.intr.done && G.intr.who === 'player') G.st.miss++; if (ch) { ch.miss++; ch.gap = .7 }
    ev(G, { k: 'wail', u: e.id }); e.stacks++; e.dmgK *= 1.06; for (const p of G.party) if (p.alive) dealDmg(G, e, p, p.hpMax * a.pct * e.dmgK, { raw: 1 });
  }
}
/* 同命：一只血打空了先「垂死」，另一只在时限内也倒下才算完；不然垂死的那只带着一截血站起来 */
function twinDown(G, e) {
  const tw = G.twins; if (!tw) return false; const o = tw[0] === e ? tw[1] : tw[0]; if (!o.alive || o.down > 0) return false;
  const S = tw[0].def.swap; e.hp = 1; e.down = S.down; e.stun = S.down; e.bc = null; e.swing = null; e.act = 'stag'; e.actT = 0; e.guardK = 0; e.vulnT = 0;
  for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1);
  ev(G, { k: 'twinDown', u: e.id, o: o.id, t: S.down }); return true;
}
function mech2Kill(G, u, src) {      // 挂在 kill 里：火婴死了炸开；同命的一只真死了，垂死的那只跟着倒
  if (u.def.orb && (src || u.orbHit)) orbBurst(G, u);
  const tw = u.def.twin ? G.twins : null; if (tw) { const o = tw[0] === u ? tw[1] : tw[0]; if (o.alive && o.down > 0) { o.down = 0; kill(G, o, src) } }
}
/* 火婴：只会朝被点名的人飘；碰到人就炸（疼）；被打爆也炸（轻）。炸的时候九婴在旁边，就炸掉一层水幕 */
function orbAI(G, e, dt) {
  if (e.stun > 0) return; let t = G.byId[e.orbT];
  if (!t || !t.alive) { let bd = 1e9; t = null; for (const p of G.party) if (p.alive) { const d = dist(e, p); if (d < bd) { bd = d; t = p } } if (!t) return; e.orbT = t.id }
  const dx = t.x - e.x, dy = t.y - e.y, d = len2(dx, dy) || 1; e.face = datan2(dy, dx);
  if (d <= e.r + t.r + 8) { e.orbHit = 1; kill(G, e, null); return }
  if (!hasBuff(e, 'root')) { e.mx = dx / d; e.my = dy / d }
}
function orbBurst(G, u) {
  const a = u.orbA, B = G.byId[u.sumBy], hit = u.orbHit ? 1 : 0, near = !!(B && B.alive && B.veil && dist(u, B) - B.r <= a.r);
  ev(G, { k: 'orbBoom', x: u.x, y: u.y, r: a.r, hit, near: near ? 1 : 0 });
  for (const p of G.party) if (p.alive && len2(p.x - u.x, p.y - u.y) <= a.r) dealDmg(G, B || null, p, p.hpMax * (hit ? a.hit : a.pop) * (B ? B.dmgK : 1), { raw: 1 });
  if (near && G.state === 'play') { B.veil.n--; if (B.veil.n <= 0) { B.veil = null; B.guardK = 0; B.vulnT = a.expose; B.vulnK = a.vuln; ev(G, { k: 'veilBreak', u: B.id, t: a.expose }) } else ev(G, { k: 'veilHit', u: B.id, left: B.veil.n }) }
}
function mech2Tick(G, dt) {
  // 火引：到点从带火的人身上炸开
  for (let i = G.marks.length - 1; i >= 0; i--) {
    const m = G.marks[i], u = G.byId[m.id], src = G.byId[m.s]; if (!u || !u.alive || !src || !src.alive) { G.marks.splice(i, 1); continue }
    m.t -= dt; if (m.t > 0) continue; G.marks.splice(i, 1); u.ai.flee = null;
    const hits = G.party.filter(p => p.alive && p !== u && len2(p.x - u.x, p.y - u.y) <= m.r);
    ev(G, { k: 'brandBoom', u: u.id, x: u.x, y: u.y, r: m.r, n: hits.length }); dealDmg(G, src, u, m.self, { raw: 1 }); for (const p of hits) dealDmg(G, src, p, m.dmg, { raw: 1 });
  }
  // 水火分界：先亮几秒，然后那半边每秒烧一次
  const h = G.half; if (h) {
    const src = G.byId[h.s]; if (!src || !src.alive || G.state !== 'play') G.half = null;
    else if (h.warm > 0) { h.warm -= dt; if (h.warm <= 0) ev(G, { k: 'halfOn' }) }
    else { h.t -= dt; h.acc += dt;
      if (h.acc >= 1) { h.acc -= 1; const nx = dcos(h.a), ny = dsin(h.a); for (const p of G.party) if (p.alive && (p.x - h.x) * nx + (p.y - h.y) * ny > 0) { ev(G, { k: 'halfHit', t: p.id }); dealDmg(G, src, p, p.hpMax * h.pct, { raw: 1 }) } }
      if (h.t <= 0) G.half = null }
  }
  // 水幕：到时间自己散（没炸穿就白挨了这么久）
  for (const e of G.units) if (e.veil && e.alive) { e.veil.t -= dt; if (e.veil.t <= 0) { ev(G, { k: 'veilEnd', u: e.id, left: e.veil.n }); e.veil = null; e.guardK = 0; for (const w of G.units) if (w.alive && w.sumBy === e.id && w.def.orb) kill(G, w, null) } }
  // 同命与换羽
  const tw = G.twins; if (tw) {
    const a = tw[0], b = tw[1], S = a.def.swap;
    for (const e of tw) if (e.alive && e.down > 0) { e.down -= dt; e.stun = Math.max(e.stun, .2); if (e.down <= 0) { e.down = 0; e.stun = 0; e.act = ''; const o = e === a ? b : a; e.hp = Math.round(e.hpMax * S.back); if (o.alive) o.hp = Math.max(o.hp, Math.round(o.hpMax * S.back)); G.twinT = Math.min(G.twinT, 2); ev(G, { k: 'twinUp', u: e.id }) } }      // 没赶上：它站起来，两只的血都回到同一条线上，从头再来
    if (a.alive && b.alive && (a.combat || b.combat)) {
      const dn = a.down > 0 ? a : b.down > 0 ? b : null;
      if (dn) { const o = dn === a ? b : a; o.guardK = 0; o.vulnT = .2; o.vulnK = S.vuln }      // 一只垂死：另一只护羽没了，全力打
      else {
        G.twinT -= dt; if (G.twinT <= 0) { G.twinT = S.t; G.twinG = G.twinG === a.id ? b.id : a.id; ev(G, { k: 'swap', g: G.twinG, o: G.twinG === a.id ? b.id : a.id }) }
        const g = G.twinG === a.id ? a : b, o = g === a ? b : a; g.guardK = S.guard; g.vulnT = 0; o.guardK = 0; o.vulnT = .2; o.vulnK = S.vuln;
      }
    }
  }
}
/* 带着火往哪跑：四周挑一个离队友最远、不在红圈和火里的落脚点 */
function fleeSpot(G, u, R) {
  let best = null, bs = -1e9; const h = G.half, g = { x: 0, y: 0, r: u.r };
  for (let i = 0; i < 12; i++) for (const k of [1, 1.7]) {
    const a = i * TAU / 12; g.x = u.x + dcos(a) * R * k; g.y = u.y + dsin(a) * R * k; clampB(G, g);
    let md = 400; for (const p of G.party) if (p.alive && p !== u) { const d = len2(p.x - g.x, p.y - g.y); if (d < md) md = d }
    let sc = md - len2(g.x - u.x, g.y - u.y) * .2; for (const z of G.zones) if (z.team === 0 && z.kind !== 'soak' && inZone(z, g.x, g.y, 14)) sc -= 300;
    if (h && (g.x - h.x) * dcos(h.a) + (g.y - h.y) * dsin(h.a) > -30) sc -= 300;
    const B = G.boss; if (B && B.alive && len2(g.x - B.x, g.y - B.y) < B.r + 60) sc -= 120;
    if (sc > bs) { bs = sc; best = { x: g.x, y: g.y } }
  }
  return best;
}
/* 机制要人待在原地的时候：不许用冲锋、影步这类自己贴上去的技能（让它们一直差一点冷却）；踩着红圈先让开 */
function dutyHold(u) { for (const id of ['w_charge', 'r_step']) if (u.sk.indexOf(id) >= 0 && !(u.cds[id] > .15)) u.cds[id] = .15 }
function dutyStand(G, u) {
  for (const z of G.zones) if (z.team === 0 && z.kind !== 'soak' && !(u === G.tank && z.kind === 'cone') && inZone(z, u.x, u.y, 16)) { escapeZone(G, u, z); return 1 }
  return 2;
}
/* 电脑队友（和开着自动的玩家）该干的活。返回 1 = 正在赶路（或者在躲红圈）；2 = 到位了站着打；0 = 没活 */
function mech2Duty(G, u) {
  const ai = u.ai;
  if (G.marks.length) {
    let mine = null; for (const m of G.marks) if (m.id === u.id) mine = m;
    if (mine) {      // 我带着火：跑到离所有队友都够远的地方再站住
      dutyHold(u); let near = false; for (const p of G.party) if (p.alive && p !== u && len2(p.x - u.x, p.y - u.y) < mine.r + 34) { near = true; break }
      if (!near) { ai.flee = null; return dutyStand(G, u) }
      if (!ai.flee || len2(ai.flee.x - u.x, ai.flee.y - u.y) < 10) ai.flee = fleeSpot(G, u, mine.r + 70);
      moveTo(u, ai.flee.x, ai.flee.y, 6); return 1;
    }
    if (u !== G.tank) for (const m of G.marks) {      // 带火的人没走开（多半是手动的玩家）：快炸了我自己让开
      const q = G.byId[m.id]; if (!q || !q.alive || m.t > 2.4) continue; const dx = u.x - q.x, dy = u.y - q.y, d = len2(dx, dy);
      if (d < m.r + 24) { dutyHold(u); if (d < 1) { u.mx = 1; u.my = 0 } else { u.mx = dx / d; u.my = dy / d } return 1 }
    }
  }
  for (const e of G.units) if (e.team === 1 && e.alive && e.bc && e.bc.id === 'los') {      // 焚天：躲到离我最近的石柱背后
    let best = null, bd = 1e9; for (const p of G.pillars) if (p.t <= 0) { const dx = p.x - e.x, dy = p.y - e.y, l = len2(dx, dy); if (l < e.r + p.r + 24) continue; const hx = p.x + dx / l * (p.r + 30), hy = p.y + dy / l * (p.r + 30), d = len2(hx - u.x, hy - u.y); if (d < bd) { bd = d; best = [hx, hy] } }
    if (best) { dutyHold(u); return moveTo(u, best[0], best[1], 6) ? 2 : 1 }
  }
  const h = G.half; if (h) {      // 水火分界：站到没烧的那半边；坦克走深一点，好把首领带过来；近战贴着首领靠安全的那一侧
    const nx = dcos(h.a), ny = dsin(h.a), dep = (u.x - h.x) * nx + (u.y - h.y) * ny, tank = u === G.tank; dutyHold(u);
    if (dep > (tank ? -150 : -28)) { const go = tank ? -215 : -75; moveTo(u, u.x - nx * (dep - go), u.y - ny * (dep - go), 4); return 1 }
    const A = CLS[u.cls].auto, B = G.boss;
    if (!tank && A && A.melee && B && B.alive) { const gx = B.x - nx * (B.r + u.r + 10), gy = B.y - ny * (B.r + u.r + 10); if ((gx - h.x) * nx + (gy - h.y) * ny < -28 && len2(gx - u.x, gy - u.y) > 22) { moveTo(u, gx, gy, 6); return 1 } }
    return dutyStand(G, u);
  }
  for (const w of G.units) if (w.team === 1 && w.alive && w.def.orb && w.orbT === u.id) {      // 火婴追我：绕到九婴背着火婴的那一侧，贴着九婴站
    const B = G.byId[w.sumBy]; if (!B || !B.alive || !B.veil) break;
    const dx = B.x - w.x, dy = B.y - w.y, l = len2(dx, dy) || 1, g = { x: B.x + dx / l * (B.r + u.r + 36), y: B.y + dy / l * (B.r + u.r + 36), r: u.r }; clampB(G, g);
    if (len2(g.x - u.x, g.y - u.y) > 26) { moveTo(u, g.x, g.y, 6); return 1 } return dutyStand(G, u);
  }
  return 0;
}
/* 该打谁。返回 null = 照平常的来 */
function mech2Target(G, u, tg, foes) {
  const tw = G.twins;
  // 长图可能已预载双禽，但队伍还在补打前一组守卫。
  if (G.tw && tw && !tw.some(e => e.combat)) return null;
  if (tw) {
    const a = tw[0], b = tw[1], ok = e => e.alive && !(e.down > 0); if (!ok(a)) return ok(b) ? b : null; if (!ok(b)) return a;
    const open = a.guardK > 0 ? b : a, shut = open === a ? b : a, fo = open.hp / open.hpMax, fs = shut.hp / shut.hpMax, wait = fo < .1 && fs > fo + .1;
    if (u === G.tank) return wait && open === a ? b : a;      // 坦克平常贴着近身的那只；它快死了而另一只还早，就先去打另一只
    return wait ? shut : open;      // 没披护羽的那只快死了、另一只还剩一大截：先别打死它，不然来不及
  }
  let any = false, pick = null; const B = G.boss;
  for (const f of foes) if (f.def.orb) {
    any = true; if (u === G.tank || !B || !B.alive) continue; const a = f.orbA, t = G.byId[f.orbT], db = dist(f, B) - B.r;
    if (db <= a.r - 24) { pick = f; break }                                                                  // 飘到九婴身边了：打爆它
    if (!pick && t && t.alive && dist(t, B) - B.r > a.r - 10 && dist(f, t) < 250) pick = f;                  // 被点的人没往九婴那边走：别让它撞上人，远远地打掉
  }
  return any ? pick || (B && B.alive ? B : null) : null;
}
function mobAI(G, e, dt) {
  const D = e.def; e.mx = e.my = 0;
  if(G.night&&ntRest(G,e))return;
  if (D.orb) { orbAI(G, e, dt); return }      // 火婴自己一套走法（第二个副本）
  if (D.brood) { broodAI(G, e, dt); return }      /* 团本：鼍鼓叫出来的小鼍只往大鼍那儿爬（23_raid2.js） */
  if (e.reset) {      // 脱战：跑回原地，回满血
    const dx = e.hx - e.x, dy = e.hy - e.y, d = len2(dx, dy); e.hp = Math.min(e.hpMax, e.hp + e.hpMax * .25 * dt);
    if (d < 12) { e.reset = false; e.hp = e.hpMax }
    else if (e.pk?.land && G.map.cragWays) { cragFollow(G,e,e.hx,e.hy,8); e.mx*=1.7; e.my*=1.7 }
    else { e.mx = dx / d * 1.7; e.my = dy / d * 1.7 } return;
  }
  if (!e.combat) {
    if(G.tw)return twMob(G,e);
    if(G.stage?.fork){ksStarIdle(G,e);return}
    if (G.five && (!G.auto || G.manual)) {
      const p = G.player;
      if (G.five.order && G.tank.alive && dist(G.tank, e) < 235) engage(G, e, G.tank);
      else if (p.alive && dist(p, e) < 235) engage(G, e, p);
      return;
    }
    if (G.big) { raidIdle(G, e, dt); return }      /* 团本大地图：远的睡着、巡逻、走近了整窝冲过来 */
    if (G.kind === 'field') {
      const P = G.player, dx = P.x - e.x, dy = P.y - e.y;
      if (dx > 900 || dx < -900 || dy > 700 || dy < -700) return;
      if (P.alive && len2(dx, dy) < e.aggro * (P.lv - e.lv >= 4 ? .45 : 1)) { engage(G, e, P); return }
      const w = e.wand; w.t -= dt; if (w.t <= 0) { w.t = 4 + G.rnd() * 7; const a = G.rnd() * TAU, r = G.rnd() * 70; w.x = e.hx + dcos(a) * r; w.y = e.hy + dsin(a) * r }
      const wx = w.x - e.x, wy = w.y - e.y, wd = len2(wx, wy); if (wd > 6) { e.mx = wx / wd * .4; e.my = wy / wd * .4 }
    } else for (const p of G.party) if (p.alive && dist(p, e) < 235) { engage(G, e, p); break }
    return;
  }
  if (!G.heroic && !e.enr && D.enrage && G.t - e.combatT >= D.enrage) { e.enr = 1; e.dmgK *= 2.5; ev(G, { k: 'enrage', u: e.id }) }
  if(e.enr && !G.raid && e.kind==='boss' && D.enrage){
    const step=Math.floor((G.t-e.combatT-D.enrage)/10);
    if(step>(e.fiveRage||0)){e.dmgK*=Math.pow(1.2,step-(e.fiveRage||0));e.fiveRage=step}
  }
  if (e.vulnT > 0) e.vulnT -= dt; if (D.boss) bossAdds(G, e, D);
  if (e.swing) { e.swing.t -= dt; if (e.swing.t <= 0) { const t = G.byId[e.swing.tid]; e.swing = null; if (t && t.alive && dist(e, t) - t.r <= e.r + 60) { dealDmg(G, e, t, khGuardSwing(G,e) * (e.fix && e.fix.id === t.id ? e.fix.a.hitK : 1), { phys: 1, melee: 1 }); ev(G, { k: 'smash', t: t.id, u: e.id }) } } }
  if (e.khSlide && khBindSlide(G, e, dt)) return;      // 正被坦克拽过去
  if (e.stun > 0) return;
  let tg = pickTarget(G, e); if (!tg) { mobReset(G, e); return }
  if (e.fix) { e.fix.t -= dt; const f = G.byId[e.fix.id]; if (e.fix.t <= 0 || !f || !f.alive) { e.spd /= e.fix.a.spdK; e.fix = null } else tg = f }
  if (G.kind === 'field' && len2(e.x - e.hx, e.y - e.hy) > 620) { mobReset(G, e); return }
  if (G.big && !D.boss && !G.seal?.escorts?.has(e.id) && len2(e.x - e.hx, e.y - e.hy) > 1100) { mobReset(G, e); return }      /* 团本大地图：小怪追远了回家 */
  if (e.bc) { const c = e.bc; c.t += dt; if (c.id === 'pcharge' && c.t < c.dur - .45) aimCharge(G, e, c); if (c.t >= c.dur) { e.bc = null; mobCastDone(G, e, c) } return }
  if (e.chain && chainStep(G, e, dt)) return;
  const dx = tg.x - e.x, dy = tg.y - e.y, d = len2(dx, dy), want = datan2(dy, dx), tr = D.boss ? 2.6 : 7;
  e.face += clamp(angDiff(e.face, want), -tr * dt, tr * dt);
  // 血量到线：召小怪、发狂
  for (const ab of e.abil) {
    const a = ab.a;
    if (a.k === 'summon' && e.sumI < a.at.length && e.hp <= e.hpMax * a.at[e.sumI]) { e.sumI++; e.swing = null; e.bc = { id: 'summon', n: a.n, t: 0, dur: a.cast || 1.2, intr: 0, hard: 1, ab: a }; e.act = 'cast'; e.actT = 0; ev(G, { k: 'mcast', id: 'summon', u: e.id, n: a.n }); return }
    if (a.k === 'frenzy' && !e.frz && e.hp <= e.hpMax * a.at) { e.frz = 1; e.atkK = 1.5; ev(G, { k: 'frenzy', u: e.id }) }
  }
  const rg = D.ranged || 0, reach = rg ? d - tg.r <= rg : d - tg.r <= e.r + (D.boss ? 38 : 22);
  e.lock -= dt; for (const ab of e.abil) if (ab.a.cd) ab.t -= dt;
  if (e.lock <= 0 && !e.swing) for (const ab of e.abil) { const a = ab.a; if (a.cd && ab.t <= 0 && mobAbil(G, e, ab, tg, reach)) { ab.t = (a.cd2 && e.sumI > 0 ? a.cd2 : a.cd) + G.rnd() * (D.boss ? 2 : 1.5); e.lock = D.boss ? 1 : .6; return } }
  if (!reach) {
    if (hasBuff(e, 'root')) return;
    if(G.seal?.court?.concave&&G.seal.escorts?.has(e.id))navTo(G,e,tg.x,tg.y,6);
    else if (e.pk?.land && G.map.cragWays && !cragFree(G.map,e.x,e.y,tg.x,tg.y,e.r)) cragFollow(G,e,tg.x,tg.y,6);
    else { e.mx = dx / d; e.my = dy / d }
    return
  }
  if (D.noauto && rg) return;
  e.autoT -= dt * e.atkK;
  if (e.autoT <= 0 && !e.swing && Math.abs(angDiff(e.face, want)) < .9) {
    e.autoT = D.iv; e.act = rg ? 'shoot' : 'atk'; e.actT = 0;
    if (rg) addProj(G, e, tg, D.proj || 'arrow', 620, { dmg: khGuardSwing(G,e) * e.pow * e.dmgK, phys: 1, khAuto: !!e.khRaidTune });
    else e.swing = { t: D.boss ? .42 : .22, tid: tg.id };
  }
}
