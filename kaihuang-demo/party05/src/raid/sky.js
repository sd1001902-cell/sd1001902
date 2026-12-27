/* ---------- 首领的机制（七）：第二个十人团本「天倾墟」（帮手「寅」） ----------
   一个团本是一条教学曲线：前两个首领各教两样，第三个教「先砍头、封断颈」，第四个（议会战）把前面学的叠在一起，再加「拉开」和「击杀顺序」。
     抵角 gore     ：它盯着离它最远的那个人，到点冲过去——最远的挨重的（坦克扛得住，别人扛不住），冲的路上的人也挨一下。派副坦跑到最远处去接，别人别比他远、别站在中间。
                   still：不冲过去，只是一股水（潮祝的逆潮）
     撼林 lanes    ：场边几棵大树（几股腥雨）朝场子里倒下来——看地上的倒影躲开（用内核的直线范围，电脑自己会躲）
     坠海 collapse ：血量到线，场地四块里塌一块（预警 5 秒）——塌了的那块是海，站不上去；正中一小块永远不塌
     羽缚 tether   ：两个人连上一根线：near（金线「比翼」/ 沉锁）要靠到一起，far（青线「分飞」）要离远；没做到两人各挨一下、晕一下
     九首 heads    ：相柳身边长着几个头（单独的怪）；头越多它挨的伤害越少、齐啸越疼。砍掉一个头留一截断颈：有人站上去封住，不封过一会儿长出两个
     九首齐啸 chorus：读条，全团掉「头数 × 几成」的血
     议会 council  ：沉渊三祝——另两个祝开打时跟着上；两个祝靠得近就「同源」（减伤、回血）；死了一个，它的咒交给一个接班的、剩下的更凶（承咒）；沉祝先倒了就沉进水里等另两个
     熔核 pyre + 炎吐 breath（祝融）：地上冒熔核，到点炸全团；只有它冲着坦克喷的火能烧掉熔核——坦克把它的脸转向熔核
     焚心 kindle   ：几个人身上起火，越烧越疼；治疗把他们奶到九成五以上才灭，拖太久就炸（治疗检查）
     铁甲 armor + 弩车（叛将）：披上铁甲只挨一成；场边的弩车站上去一会儿射一箭——铁甲碎、晕住、露破绽（开机关）
     斩将 duel     ：把一个人拉进圈里单挑，圈外的人进不去，亲卫冲出来（坦克接）；圈里的人死了它更凶
     五兵 stance   ：蚩尤矛、斧、钺轮着用——矛刺穿坦克身后一条线、斧劈前面大半圈、钺斩血最少的人
     大雾 fog      ：满场大雾，只有指南车那一圈亮的地方不掉血；车绕着场子走，大家跟着走（坦克把首领也带进来）
     触柱 ram + 天倾 tilt（共工）：它冲一根残柱，副坦挡在柱前接住；柱子断了天往西北倾一截——所有人往西北滑，西北边是洪水
     phase / ramp  ：共工三个阶段（七成、四成血仰天长啸换阶段，ph 写一招在哪几个阶段用）；三阶段洪荒——全团掉血一次比一次疼
     小怪的小样    ：gore / lanes / tether / kindle 照用（数小一点）；regrow（死了留一张蜕，没人踩就再爬出来）、bond（两只游在一起互相护着、回血）、inherit（死一个剩下的更凶）
   挂进旧流程的都是单独一行：mechTick 开头（mech7Tick）、mechDuty（mech7Duty）、botAI 挑目标（mech7Target）、mobReset（mech7Reset）、kill（mech7Down）、dealDmg（m7k：相柳的头护着身子、同源减伤），
   都先看 G.m7 / tg.m7k，别的副本碰都不碰。
   内核的规矩照旧：随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2；别的副本 G.m7 是 null，这里一个随机数都不取。 */
const m7K = e => e.kind === 'boss' ? e.dmgK : 1;      // 机制伤害跟着首领的狂暴、承咒涨；小怪的不乘地图的 dmgK（不然小样也秒人）
const m7Big = M => !!(M.gore || M.chorus || M.sink || M.ram || M.roar);
function m7Init(G) {
  const M = G.m7 = { us: [], gore: null, chorus: null, sink: null, sea: [], teth: [], stumps: [], cores: [], breath: [], balls: [], duel: null, fog: null, pillars: [], ram: null, roar: null, tilt: 0, tiltS: 0 };
  m7Scan(G);
  for (const e of M.us) { const c = e.def.m7.find(a => a.k === 'council'); if (c && e.alive) m7Sibs(G, e, c) }      // 沉渊三祝：另两个祝先站到场地里
}
/* 新冒出来的怪（相柳的头、三祝、从蜕里爬出来的化蛇）也排进来 */
function m7Scan(G) { const M = G.m7; for (const e of G.units) if (e.team === 1 && e.def && e.def.m7 && !e.m7t && e.alive) { e.m7t = e.def.m7.filter(a => a.cd).map(a => ({ a, t: a.first || 0 })); M.us.push(e) } }
function m7Gone(e) { e.m7dd = 1; e.alive = false; e.hp = 0; e.combat = false; e.bc = null; e.swing = null; e.x = e.px = e.hx = 1e6; e.y = e.py = e.hy = 1e6 }      // 悄悄撤掉（团灭重来时换新的），不算打死
/* —— 三祝：另两个祝。挂在沉祝身上（sumBy），一起进结界、一起开打 —— */
function m7Sibs(G, e, c) {
  const A = e.arena; if (!A) return; e.m7c = { c, sibs: [] };
  for (const [m, fx, fy] of c.sib) { const s = mkMob(G, m, e.lv, A.x + fx * A.r, A.y + fy * A.r, { sumBy: e.id, pack: e.pack, council: true }); s.arena = A; s.aggro = 120; s.m7main = e.id; e.m7c.sibs.push(s.id) }
  m7Scan(G);
}
const m7Council = (G, e) => e.m7c ? [e].concat(e.m7c.sibs.map(id => G.byId[id]).filter(Boolean)) : null;
const m7Live = u => u && u.alive && !u.m7down;
function mech7Reset(G, e) {      // 脱战（多半是团灭）：机制全清，招从头倒数；三祝换一套新的、相柳的头缩回去
  const M = G.m7; if (!M) return;
  if (e.mob === 'tq_kunpeng') { delete M.kunSteps; delete M.kunEcho }
  if (e.m7main || (e.sumBy && e.def === MOB.tq_shou)) { e.m7dd = 1; return }      // 跟班先别管：沉祝、相柳那边一起换
  if (!e.def.m7) return;      // 没有 m7 的怪（寒羽鴖、叛军弩手、亲卫……）没东西要清——不加这一行，团灭时这些怪一回家就报错
  if (M.gore && M.gore.s === e.id) M.gore = null; if (M.chorus && M.chorus.s === e.id) M.chorus = null; if (M.sink && M.sink.s === e.id) M.sink = null; if (e.def.m7.some(a => a.k === 'collapse')) { M.sea.length = 0; e.m7ci = 0 }
  M.teth = M.teth.filter(T => T.s !== e.id); M.stumps = M.stumps.filter(S => S.s !== e.id);
  if (e.m7t) e.m7t = e.def.m7.filter(a => a.cd).map(a => ({ a, t: a.first || 0 }));
  M.cores = M.cores.filter(q => q.s !== e.id); M.breath = M.breath.filter(q => q.s !== e.id); if (M.duel && M.duel.s === e.id) M.duel = null; if (M.fog && M.fog.s === e.id) M.fog = null; if (M.ram && M.ram.s === e.id) M.ram = null; if (M.roar && M.roar.s === e.id) M.roar = null;
  if (e.kind === 'boss') for (const p of G.party) p.m7kin = null;
  if (e.def.m7.some(a => a.k === 'armor')) { M.balls.length = 0; e.m7arm = null; e.m7k = 0 }
  if (e.def.m7.some(a => a.k === 'ram')) { M.pillars.length = 0; M.tilt = 0; M.tiltS = 0 } e.m7st = null; e.m7ph = 1; e.m7rp = 0; e.m7rn = 0;
  if (e.m7h) { for (const s of e.m7h.slots) { const h = G.byId[s.id]; if (h && h.alive) m7Gone(h) } e.m7h = null; e.m7k = 0 }
  if (e.m7c) { for (const id of e.m7c.sibs) { const s = G.byId[id]; if (s && !s.m7dd) m7Gone(s); else if (s) { s.x = s.px = s.hx = 1e6; s.y = s.py = s.hy = 1e6 } } e.down = 0; e.m7down = 0; e.def = MOB[e.mob]; e.m7k = 0; e.m7link = 0; m7Sibs(G, e, e.m7c.c) }
}
/* —— 三祝里沉祝先倒了：沉进水里（打不着、不动），等另两个也倒了才真死；它的咒交给剩下的（挂在 kill 里，返回 true 就先不死） —— */
function mech7Down(G, e) {
  if (!e.m7c || e.m7down || e.reset) return false; const L = m7Council(G, e).filter(u => u !== e && m7Live(u)); if (!L.length) return false;
  e.hp = 1; e.down = 1e9; e.m7down = 1; e.stun = 1e9; e.bc = null; e.swing = null; e.act = 'stag'; e.actT = 0; e.m7k = 0; e.m7link = 0;
  for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1);
  m7Inherit(G, e, L); if (G.boss === e) G.boss = L[0]; ev(G, { k: 'm7down', u: e.id }); return true;
}
/* 承咒：死（或沉下去）的那个的咒交给一个接班的（沉祝还站着就是沉祝，不然是剩下的那个），剩下的都更凶。最后站着的那个身上三样咒都有 */
function m7Inherit(G, d, L) {
  const c = G.byId[d.m7main] ? G.byId[d.m7main].m7c.c : d.m7c && d.m7c.c, heir = L.find(u => u.m7c) || L[0], add = (d.m7t || []).map(s => s.a).filter(a => a.k !== 'council');
  for (const a of add) if (!heir.m7t.some(s => s.a === a)) heir.m7t.push({ a, t: 8 + G.rnd() * 6 });
  for (const u of L) u.dmgK *= c ? c.inh : 1.25;
  ev(G, { k: 'm7inherit', u: d.id, to: heir.id, all: L.map(u => u.id), n: add.map(a => a.n).join('、') });
}
function mech7Tick(G, dt) {
  if (!G.m7) m7Init(G); const M = G.m7; if (G.state !== 'play') return;
  for (const e of M.us) {
    if (!e.alive) { if (!e.m7dd) m7Died(G, e); continue }
    if (e.m7c && e.combat && !e.reset) m7Bond(G, m7Council(G, e).filter(m7Live), e.m7c.c, 1);      // 沉祝沉下去了也照样算另两个
    if (!e.combat || e.reset || e.m7down) continue;
    if (!G.heroic && e.enr && e.kind === 'boss') { e.m7enr = (e.m7enr || 0) + dt; if (e.m7enr >= 1.5) { e.m7enr -= 1.5; ev(G, { k: 'm7enrage', u: e.id }); for (const p of G.party) if (p.alive && !(p.swal > 0)) { dealDmg(G, e, p, p.hpMax * .3, { raw: 1, khN: '狂暴' }); if (G.state !== 'play') return } } }      // 狂暴以后：每 1.5 秒全团掉三成——几秒内打不死就是团灭（装备够不够在这儿见分晓）
    const ram = e.def.m7.find(a => a.k === 'rampage'), fast = ram && e.hp < e.hpMax * ram.at ? ram.cdK : 1;
    const ph = e.m7ph || 1, inPh = a => !a.ph || a.ph.indexOf(ph) >= 0;
    for (const s of e.m7t) if (inPh(s.a)) s.t -= dt / fast;
    m7Passive(G, e, dt, inPh); if (G.state !== 'play') return;
    const hd = e.def.m7.find(a => a.k === 'heads'); if (hd) m7Heads(G, e, hd, dt);
    const cl = e.def.m7.find(a => a.k === 'collapse'); if (cl && !M.sink && (e.m7ci || 0) < cl.at.length && e.hp < e.hpMax * cl.at[e.m7ci || 0]) { e.m7ci = (e.m7ci || 0) + 1; m7Sink(G, e, cl) }
    if (e.stun > 0 || e.bc || e.swing || e.lock > 0) continue;
    for (const s of e.m7t) if (s.t <= 0 && inPh(s.a) && m7Fire(G, e, s.a)) { s.t = s.a.cd + G.rnd() * 2; e.lock = 1; break }
  }
  { const packs = {}; for (const e of M.us) { if (!e.alive || !e.combat) continue; const b = e.def.m7.find(a => a.k === 'bond'); if (b) (packs[e.pack] || (packs[e.pack] = { b, L: [] })).L.push(e) } for (const k in packs) m7Bond(G, packs[k].L, packs[k].b, 0) }
  m7Gore(G, dt); m7SinkTick(G, dt); m7Teth(G, dt); m7Chorus(G, dt); m7Stumps(G, dt); m7Fire2(G, dt); if (G.state !== 'play') return; m7Moves(G, dt);
}
/* 一只带 m7 的怪倒了：相柳的头留断颈、化蛇留蜕、祝从和三祝承咒 */
function m7Died(G, e) {
  e.m7dd = 1; const M = G.m7;
  const rg = e.def.m7.find(a => a.k === 'regrow'); if (rg) { M.stumps.push({ s: 0, mob: e.mob, lv: e.lv, pack: e.pack, x: e.x, y: e.y, t: rg.t, dur: rg.t, need: rg.seal, p: 0, r: rg.r, back: rg.back, by: 0, kind: 'slough', pk: e.pk, pkOff: e.pkOff, origin: e.landKey ? e.id : 0 }); ev(G, { k: 'm7slough', x: e.x, y: e.y }) }
  if (e.def.m7.some(a => a.k === 'inherit')) { const L = M.us.filter(u => u !== e && u.alive && u.pack === e.pack && u.def.m7.some(a => a.k === 'inherit')); for (const u of L) u.dmgK *= e.def.m7.find(a => a.k === 'inherit').dmg; if (L.length) ev(G, { k: 'm7inheritS', u: e.id, to: L.map(u => u.id) }) }
  const main = e.m7main ? G.byId[e.m7main] : null;
  if (main && main.m7c) { const L = m7Council(G, main).filter(u => u !== e && m7Live(u)); if (L.length) { m7Inherit(G, e, L); if (G.boss === e || !m7Live(G.boss)) G.boss = L[0] }
    else if (main.alive && main.m7down) { main.down = 0; main.m7down = 0; main.stun = 0; main.def = MOB[main.mob]; G.boss = main; kill(G, main, null) } }      // 最后一个也倒了：沉在水里的沉祝跟着真死
}
/* —— 出招。返回 true = 出了；false = 这会儿不合适（别的大机制正在走），下一拍再问 —— */
function m7Fire(G, e, a) {
  const M = G.m7, go = (act, id) => { e.act = act; e.actT = 0; e.actId = id; e.swing = null };
  switch (a.k) {
    case 'gore': {      // 抵角 / 逆潮：盯着离它最远的人；派一个没在拉它的坦克去当「最远的那个」
      if (m7Big(M)) return false; const t = m7Far(G, e, a); if (!t) return false; let c = null, cd = -1;
      if (G.tanks) for (const q of G.tanks) if (q.alive && q.id !== e.target && !(q.swal > 0)) { const d = dist(q, e); if (d > cd) { cd = d; c = q } }
      M.gore = { s: e.id, id: t.id, c: c ? c.id : 0, warn: a.warn, dur: a.warn, a, x0: e.x, y0: e.y, tx: t.x, ty: t.y, go: null };
      e.bc = { id: 'm7gore', n: a.n, t: 0, dur: a.warn + (a.still ? .15 : .7), intr: 0, hard: 1 }; go('cast', 'm7gore');
      ev(G, { k: 'm7gore', u: e.id, c: c ? c.id : 0, n: a.n, warn: a.warn, boss: e.kind === 'boss' ? 1 : 0, still: a.still ? 1 : 0 }); return true;
    }
    case 'lanes': {     // 撼林 / 掷木 / 腥雨：从场边（小怪是身边一圈）朝里倒下几条直线范围
      if (m7Big(M)) return false; const F = fightBox(G), cx = F.r ? F.cx : e.x, cy = F.r ? F.cy : e.y, R0 = F.r ? F.r : a.r, base = G.rnd() * TAU;
      for (let i = 0; i < a.cnt; i++) { const an = base + i * TAU / a.cnt + (G.rnd() - .5) * .5, dir = an + PI + (G.rnd() - .5) * .7;
        // 保持原条数、预警时间和伤害，把首道落木的预警对准玩家当前站位。
        const mine = G.khDuty && e.kind === 'boss' && G.player.alive, x = cx + dcos(an) * R0, y = cy + dsin(an) * R0;
        const pin = mine && !i, angle = pin ? datan2(G.player.y - y, G.player.x - x) : dir;
        addZone(G, { kind: 'line', x, y, a: angle, len: pin ? Math.max(R0 * 1.25, len2(G.player.x - x, G.player.y - y) + 45) : R0 * 1.25, w: a.w, t: a.warn, dmg: a.dmg * e.pow * m7K(e), stun: a.stun || 0, s: e.id, n: a.n, m7: 1, khWave: 'lanes', kh: mine ? 'lanes' : '' }) }
      e.bc = { id: 'm7lanes', n: a.n, t: 0, dur: .9, intr: 0, hard: 1 }; go('cast', 'm7lanes'); ev(G, { k: 'm7lanes', u: e.id, n: a.n, boss: e.kind === 'boss' ? 1 : 0 }); return true;
    }
    case 'pyre': {      // 熔核：场地里冒出几个熔核（离正中 140 码以外、彼此隔开、别贴着首领）
      const A = m7Arena(G, e); if (!A) return false; const n = a.cnt + (a.more && e.hp < e.hpMax * a.more ? 1 : 0); let got = 0;
      for (let k = 0; k < 40 && got < n; k++) { const an = G.rnd() * TAU, d = 140 + G.rnd() * (A.r - 220), x = A.cx + dcos(an) * d, y = A.cy + dsin(an) * d; if (len2(x - e.x, y - e.y) < 160 || M.cores.some(q => len2(q.x - x, q.y - y) < 170) || m7InSea(M, x, y, 30)) continue; M.cores.push({ s: e.id, x, y, t: a.t, dur: a.t, r: a.r, a }); got++ }
      if (!got) return false; go('raise', 'm7pyre'); ev(G, { k: 'm7pyre', u: e.id, n: got, t: a.t }); return true;
    }
    case 'breath': {    // 炎吐：冲着它的目标喷一口火（正面一长条），熔核在火里就烧没
      const t = G.byId[e.target]; if (!t || !t.alive) return false; const ang = datan2(t.y - e.y, t.x - e.x); e.face = ang;
      addZone(G, { kind: 'cone', x: e.x, y: e.y, r: a.range, a: ang, half: a.half, t: a.warn, dmg: a.dmg * e.pow * m7K(e), s: e.id, n: a.n, phys: 0 }); M.breath.push({ s: e.id, x: e.x, y: e.y, a: ang, half: a.half, r: a.range, t: a.warn });
      e.bc = { id: 'm7breath', n: a.n, t: 0, dur: a.warn, intr: 0, hard: 1 }; go('cast', 'm7breath'); ev(G, { k: 'm7breath', u: e.id }); return true;
    }
    case 'kindle': {    // 焚心：点几个人（不点坦克）身上起火
      const who = pickMarks3(G, e, a.cnt, 'm7kiN').filter(p => !p.m7kin); if (!who.length) return false;
      for (const p of who) { p.m7kin = { s: e.id, t: 0, acc: 0, a }; if (a.hit) dealDmg(G, e, p, p.hpMax * a.hit * m7K(e), { raw: 1, khN: a.n }) } go('raise', 'm7kindle'); ev(G, { k: 'm7kindle', u: e.id, n: a.n, ids: who.map(p => p.id), boss: e.kind === 'boss' ? 1 : 0 }); return true;
    }
    case 'armor': {     // 铁甲：只挨一成，直到弩车射穿或者时间到
      if (e.m7arm) return false; e.m7arm = { t: a.t, dur: a.t, a }; e.m7k = a.dr; for (const b of M.balls) b.p = 0;
      go('raise', 'm7armor'); ev(G, { k: 'm7armor', u: e.id, n: a.n, t: a.t }); return true;
    }
    case 'duel': {      // 斩将：点一个人（不点坦克），在他那儿画一个圈，自己跳进去单挑；亲卫冲出来
      if (M.duel) return false; const A = m7Arena(G, e), t = pickMarks3(G, e, 1, 'm7duN')[0]; if (!t || !A) return false;
      const dx = t.x - A.cx, dy = t.y - A.cy, d = len2(dx, dy) || 1, k = Math.min(1, (A.r - a.r - 30) / d), cx = A.cx + dx * k, cy = A.cy + dy * k;
      M.duel = { s: e.id, id: t.id, x: cx, y: cy, r: a.r, t: a.t, dur: a.t, a, dk0: e.dmgK }; e.dmgK *= a.dk;
      t.x = t.px = cx + 30; t.y = t.py = cy; t.dash = null; e.x = e.px = cx - 40; e.y = e.py = cy; e.bc = null; e.swing = null; addBuff(e, 'taunt', a.t, { by: t.id }); e.target = t.id;
      const [gm, gn] = a.guards; for (let i = 0; i < gn; i++) { const an = datan2(A.cy - cy, A.cx - cx) + (i - (gn - 1) / 2) * .7, g = mkMob(G, gm, e.lv, A.cx + dcos(an) * 120, A.cy + dsin(an) * 120, { sumBy: e.id, pack: e.pack, hpK: 4, dmgK: e.pow / lvK(e.lv) }); engage(G, g, G.tank && G.tank.alive ? G.tank : t) }
      go('raise', 'm7duel'); ev(G, { k: 'm7duel', u: e.id, n: a.n, t: t.id, dur: a.t }); return true;
    }
    case 'fog': {       // 大雾：指南车从场边起步，绕着场子走
      if (M.fog) return false; const A = m7Arena(G, e); if (!A) return false; const an = G.rnd() * TAU, rr = A.r * .55;
      M.fog = { s: e.id, t: a.t, dur: a.t, r: a.r, cx: A.cx, cy: A.cy, rr, an, w: a.spd / rr * (G.rnd() < .5 ? 1 : -1), x: A.cx + dcos(an) * rr, y: A.cy + dsin(an) * rr, acc: 0, a };
      go('raise', 'm7fog'); ev(G, { k: 'm7fog', u: e.id, n: a.n, t: a.t }); return true;
    }
    case 'ram': {       // 触柱：挑一根还立着的残柱冲过去（先画出路线）；副坦去柱子前面接
      if (m7Big(M)) return false; const L = M.pillars.filter(q => q.alive); if (!L.length) return false; const P = L[Math.floor(G.rnd() * L.length)], dx = P.x - e.x, dy = P.y - e.y, d = len2(dx, dy) || 1;
      let c = null, cd = 1e9; if (G.tanks) for (const q of G.tanks) if (q.alive && q.id !== e.target) { const dd = dist(q, P); if (dd < cd) { cd = dd; c = q } }
      // 逆流和横流会拖慢拦柱。按位移方向计算净速度，顺流不缩短基础预警。
      const flow=M.tilt||0, along=c && cd>0 && flow ? flow*((P.x-c.x)*dcos(M.tiltDir)+(P.y-c.y)*dsin(M.tiltDir))/cd : 0;
      const speed=c ? Math.max(50,Math.sqrt(Math.max(1,c.spd*c.spd-flow*flow+along*along))+Math.min(0,along)) : 1;
      const warn = c ? Math.max(a.warn, (cd - 100) / speed + .75 + (flow>=66?.5:0)) : a.warn;
      M.ram = { s: e.id, p: M.pillars.indexOf(P), warn: warn, dur: warn, a, c: c ? c.id : 0, go: null }; e.face = datan2(dy, dx);
      addZone(G, { kind: 'line', x: e.x, y: e.y, a: e.face, len: Math.max(60, d - 70), w: a.w, t: warn, dmg: a.dmg * e.pow * m7K(e) * .5, s: e.id, n: a.n });
      e.bc = { id: 'm7ram', n: a.n, t: 0, dur: warn + .7, intr: 0, hard: 1 }; go('cast', 'm7ram'); ev(G, { k: 'm7ram', u: e.id, n: a.n, c: c ? c.id : 0, x: P.x, y: P.y, t: warn }); return true;
    }
    case 'tether': {
      if (M.teth.some(T => T.s === e.id)) return false;
      const mode = a.mode || (((e.m7tm = (e.m7tm || 0) + 1) % 2) ? 'near' : 'far');
      const np = (a.pairs || 1) + (a.more && e.hp < e.hpMax * a.more ? 1 : 0), who = pickMarks3(G, e, np * 2, 'm7teN'); if (who.length < 2) return false;
      for (let i = 0; i + 1 < who.length; i += 2) M.teth.push({ s: e.id, a: who[i].id, b: who[i + 1].id, mode, t: a.t, dur: a.t, ab: a });
      go('raise', 'm7teth'); ev(G, { k: 'm7teth', u: e.id, n: a.n, mode, ids: who.map(p => p.id), t: a.t, boss: e.kind === 'boss' ? 1 : 0 }); return true;
    }
    case 'chorus': {
      if (m7Big(M)) return false; M.chorus = { s: e.id, warn: a.warn, dur: a.warn, a };
      e.bc = { id: 'm7chorus', n: a.n, t: 0, dur: a.warn + .2, intr: 0, hard: 1 }; go('cast', 'm7chorus');
      ev(G, { k: 'm7chorus', u: e.id, n: a.n, warn: a.warn, h: m7HeadN(G, e) }); return true;
    }
  }
  return false;
}
/* —— 抵角：预警时线一直指着「现在最远的人」；到点结算——最远的挨重的，路上的人挨一下，再冲过去 —— */
// 并封反复冲向同一方向的副坦会越过 1100 追击线，脱战并回满。
// 在选人时限定冲林区域，让预警、命中和冲刺共用一个目标。普通追击仍走原脱战判定。
function khForestCharge(G,e){
  return G.landForces&&e.landKey&&e.mob==='tq_bingfeng';
}
function m7Far(G, e, a) {
  let t=null,bd=-1;
  const forest=khForestCharge(G,e);
  for(const p of G.party)if(p.alive&&!(p.swal>0)){
    if(forest&&len2(p.x-e.hx,p.y-e.hy)>960)continue;
    const d=dist(p,e);
    if((!a.max||d<a.max)&&d>bd){bd=d;t=p}
  }
  return t
}
function m7GoreIn(R, p, er) { const dx = R.tx - R.x0, dy = R.ty - R.y0, L = len2(dx, dy) || 1, ux = dx / L, uy = dy / L, px = p.x - R.x0, py = p.y - R.y0, al = px * ux + py * uy, off = Math.abs(px * uy - py * ux); return al > er * .4 && al < L - p.r && off < R.a.w / 2 + p.r }
function m7Gore(G, dt) {
  const M = G.m7, R = M.gore; if (!R) return; const e = G.byId[R.s]; if (!e || !e.alive || e.reset || e.m7down) { M.gore = null; return }
  if (R.go) { const g = R.go; g.t += dt; const f = Math.min(1, g.t / g.dur); e.x = lerp(g.x0, g.x1, f); e.y = lerp(g.y0, g.y1, f); clampB(G, e); if (f >= 1) { e.bc = null; e.act = ''; M.gore = null } return }
  const t = m7Far(G, e, R.a);
  if(!t&&khForestCharge(G,e)){
    M.gore=null;
    if(e.bc?.id==='m7gore'){e.bc=null;e.act=''}
    return
  }
  if (t) { R.id = t.id; R.tx = t.x; R.ty = t.y } R.x0 = e.x; R.y0 = e.y; e.face = datan2(R.ty - e.y, R.tx - e.x);
  R.warn -= dt; if (R.warn > 0) return; if (!t) { M.gore = null; return }
  const tk = isTank(G, t), ins = G.party.filter(p => p.alive && p !== t && !(p.swal > 0) && m7GoreIn(R, p, e.r));
  ev(G, { k: 'm7goreHit', u: e.id, t: t.id, tank: tk ? 1 : 0, n: ins.length, x0: R.x0, y0: R.y0, x1: R.tx, y1: R.ty, w: R.a.w, still: R.a.still ? 1 : 0, boss: e.kind === 'boss' ? 1 : 0 });
  if (!tk) ev(G, { k: 'm7hit', t: t.id, w: 'gore' }); dealDmg(G, e, t, t.hpMax * (tk ? R.a.tank : R.a.hit) * m7K(e), { raw: 1, khN: R.a.n }); if (G.state !== 'play') { M.gore = null; return }
  for (const p of ins) { ev(G, { k: 'm7hit', t: p.id, w: 'gorePath' }); dealDmg(G, e, p, p.hpMax * R.a.path * m7K(e), { raw: 1, khN: R.a.n }); if (G.state !== 'play') { M.gore = null; return } }
  if (R.a.still) { M.gore = null; return }
  const dx = R.tx - R.x0, dy = R.ty - R.y0, L = len2(dx, dy) || 1, back = Math.min(L, e.r * .8); R.go = { t: 0, dur: clamp(L / 1500, .15, .5), x0: e.x, y0: e.y, x1: R.tx - dx / L * back, y1: R.ty - dy / L * back }; e.act = 'charge'; e.actT = 0;
}
/* —— 坠海：场地（首领场地的圆，按东南西北分四块）塌一块，预警 5 秒；塌了的那块是海，谁都站不上去（正中 r0 以内永远不塌） —— */
function m7Arena(G, e) { const A = e.arena || (G.seal ? { x: G.seal.x, y: G.seal.y, r: G.seal.r } : null); return A ? { cx: A.x, cy: A.y, r: A.r } : null }
const m7InSec = (S, x, y, m) => { const d = len2(x - S.cx, y - S.cy); return d >= S.r0 - (m || 0) && d <= S.r + 60 && Math.abs(angDiff(S.a, datan2(y - S.cy, x - S.cx))) <= S.half + (m || 0) / Math.max(40, d) };
const m7InSea = (M, x, y, m) => M.sea.some(S => m7InSec(S, x, y, m));
function m7Sink(G, e, a) {
  const M = G.m7, A = m7Arena(G, e); if (!A) return; let best = -1, bn = -1;
  // 第一次找人群，第二次优先玩家脚下。中心安全岛、已经塌过的海面不能再塌。
  const second = M.sea.some(S => S.s===e.id);
  for (let k = 0; k < 4; k++) {
    const an=k*PI/2;
    if (M.sea.some(S=>Math.abs(angDiff(S.a,an))<.1)) continue;
    const area={...A,a:an,half:PI/4,r0:a.r0};
    let n=G.rnd()*.5;
    for (const p of G.party) if (p.alive && m7InSec(area,p.x,p.y,0))
      n+=second && p===G.player ? G.party.length+1 : 1;
    if (n>bn) {bn=n;best=k}
  }
  if (best < 0) return; M.sink = { s: e.id, cx: A.cx, cy: A.cy, a: best * PI / 2, half: PI / 4, r0: a.r0, r: A.r, t: a.warn, dur: a.warn, ab: a };
  e.act = 'raise'; e.actT = 0; e.actId = 'm7sink'; for (const p of G.party) p.ai.m7r = G.t + .2 + G.rnd() * .5; ev(G, { k: 'm7sink', u: e.id, n: a.n, t: a.warn, a: M.sink.a });
}
function m7SinkTick(G, dt) {
  const M = G.m7, S = M.sink; if (!S) return; const e = G.byId[S.s]; if (!e || !e.alive || e.reset) { M.sink = null; return }
  S.t -= dt; if (S.t > 0) return; M.sink = null; M.sea.push(S); let n = 0;
  for (const p of G.party) if (p.alive && m7InSec(S, p.x, p.y, 0)) { n++; ev(G, { k: 'm7hit', t: p.id, w: 'sea' }); p.stun = Math.max(p.stun, S.ab.stun); cancelCast(G, p); dealDmg(G, e, p, p.hpMax * S.ab.pct * m7K(e), { raw: 1, khN: S.ab.n }); if (G.state !== 'play') return }
  if(e.mob==='tq_kunpeng'){
    // 北冥回响只看本人，按坍塌判定时的位置记录，先于 m7Moves 把人推回岸上。
    const p=G.player;
    const safe=p.alive&&len2(p.x-S.cx,p.y-S.cy)<=S.r&&!m7InSec(S,p.x,p.y,0);
    M.kunSteps=safe&&M.kunSteps!==-1?(M.kunSteps||0)+1:-1;
    khAftershock(G,e,n?'坠海掀起巨浪':'坠海余波',n?.96:.64);
  }
  ev(G, { k: 'm7sunk', u: e.id, n, a: S.a });
}
/* 塌了的海里站不住：人和怪都推到最近的岸上（往正中退，或者往旁边那块挪，挑近的） */
function m7SeaOut(S, u, m) {
  const dx = u.x - S.cx, dy = u.y - S.cy, d = len2(dx, dy) || 1, an = datan2(dy, dx), df = angDiff(S.a, an), rad = d - (S.r0 - m), side = d * (S.half - Math.abs(df)) + m;
  if (rad <= side) { const k = (S.r0 - m) / d; return { x: S.cx + dx * k, y: S.cy + dy * k } }
  const na = S.a + (df >= 0 ? 1 : -1) * (S.half + m / d); return { x: S.cx + dcos(na) * d, y: S.cy + dsin(na) * d };
}
function m7Moves(G, dt) {
  const M = G.m7;
  if (M.tilt > 0) { const ux = dcos(M.tiltDir) * M.tilt * dt, uy = dsin(M.tiltDir) * M.tilt * dt; for (const p of G.party) if (p.alive && !(p.swal > 0)) { p.x += ux; p.y += uy; clampB(G, p) } }      // 天倾：往西北滑
  const D = M.duel; if (D) for (const u of G.units) if (u.alive && (u.team === 0 || u.id === D.s)) { const inn = u.id === D.id || u.id === D.s, dx = u.x - D.x, dy = u.y - D.y, d = len2(dx, dy) || 1;      // 斩将的圈：里面的出不去、外面的进不来
    if (inn && d > D.r - u.r) { u.x = D.x + dx / d * (D.r - u.r); u.y = D.y + dy / d * (D.r - u.r) } else if (!inn && d < D.r + u.r) { u.x = D.x + dx / d * (D.r + u.r); u.y = D.y + dy / d * (D.r + u.r) } }
  if (!M.sea.length) return; M.sea = M.sea.filter(S => { const e = G.byId[S.s]; return e && e.alive && e.combat && !e.reset }); if (!M.sea.length) return;      // 打完（或团灭）海就退了，不然挡着去下一个区域的门
  for (const u of G.units) if (u.alive && (u.team === 0 || u.def && (u.def.boss || u.sumBy))) for (const S of M.sea) if (m7InSec(S, u.x, u.y, 0)) { const g = m7SeaOut(S, u, u.r * .5 + 2); u.x = g.x; u.y = g.y }
}
/* —— 每个首领身上一直在走的：三阶段、五兵、铁甲和弩车、触柱的残柱、洪荒 —— */
function m7Passive(G, e, dt, inPh) {
  const M = G.m7, D = e.def.m7;
  const ph = D.find(a => a.k === 'phase'); if (ph && !M.roar && (e.m7ph || 1) - 1 < ph.at.length && e.hp < e.hpMax * ph.at[(e.m7ph || 1) - 1]) {      // 换阶段：仰天长啸
    const i = (e.m7ph || 1) - 1; e.m7ph = i + 2; M.roar = { s: e.id, t: ph.cast, pct: ph.pct, n: ph.n[i], ph: e.m7ph }; e.bc = { id: 'm7phase', n: ph.n[i], t: 0, dur: ph.cast, intr: 0, hard: 1 }; e.swing = null; e.act = 'cast'; e.actT = 0; e.actId = 'm7phase';
    ev(G, { k: 'm7phase', u: e.id, n: ph.n[i], ph: e.m7ph, t: ph.cast }) }
  const st = D.find(a => a.k === 'stance'); if (st) { const S = e.m7st || (e.m7st = { i: 0, t: st.t, acc: 0 }); S.t -= dt; if (S.t <= 0) { S.i = (S.i + 1) % st.list.length; S.t = st.t; S.acc = 0; ev(G, { k: 'm7stance', u: e.id, w: st.list[S.i] }) }
    const w = st.list[S.i], c = st[w]; S.acc += dt; const t = G.byId[e.target];
    if (S.acc >= c.iv && t && t.alive && !e.bc && !(e.stun > 0) && !M.roar) { S.acc = 0; const ang = datan2(t.y - e.y, t.x - e.x);
      if (w === 'spear') { e.face = ang; addZone(G, { kind: 'line', x: e.x, y: e.y, a: ang, len: c.len, w: c.w, t: c.warn, dmg: c.dmg * e.pow * m7K(e), s: e.id, n: '矛', m7s: 1 }); e.act = 'cleave'; e.actT = 0; ev(G, { k: 'm7poke', u: e.id, w }) }
      else if (w === 'axe') { e.face = ang; addZone(G, { kind: 'cone', x: e.x, y: e.y, r: c.r, a: ang, half: c.half, t: c.warn, dmg: c.dmg * e.pow * m7K(e), s: e.id, n: '斧', phys: 1, m7s: 1 }); e.act = 'cleave'; e.actT = 0; ev(G, { k: 'm7poke', u: e.id, w }) }
      else { let lo = null, lv = 2; for (const p of G.party) if (p.alive && !isTank(G, p) && !(p.swal > 0) && dist(p, e) < c.r && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; lo = p } if (lo) { e.act = 'cleave'; e.actT = 0; ev(G, { k: 'm7chop', u: e.id, t: lo.id }); dealDmg(G, e, lo, lo.hpMax * c.pct * m7K(e), { raw: 1, khN: '钺' }) } } } }
  const ar = D.find(a => a.k === 'armor'); if (ar) { const A = m7Arena(G, e); if (A && !M.balls.length) for (const [fx, fy] of ar.balls) M.balls.push({ s: e.id, x: A.cx + fx * A.r, y: A.cy + fy * A.r, p: 0, by: 0 });
    const R = e.m7arm; if (R) { R.t -= dt;
      if(!R.struck && R.dur-R.t>10+1e-6 && e.mob==='tq_ge') {R.struck=1;khAftershock(G,e,'铁甲十秒未破',.86)}
      if (R.t <= 0) { e.m7arm = null; e.m7k = 0; e.dmgK *= 1 + ar.enr; ev(G, { k: 'm7armorEnd', u: e.id }) } } }
  const rm = D.find(a => a.k === 'ram'); if (rm && !M.pillars.length) { const A = m7Arena(G, e); if (A) for (const [fx, fy] of rm.pillars) M.pillars.push({ x: A.cx + fx * A.r, y: A.cy + fy * A.r, alive: 1 }); const tl = D.find(a => a.k === 'tilt'); M.tiltS = e.id; M.tiltDir = tl ? tl.dir : 0; M.tiltA = tl }
  const rp = D.find(a => a.k === 'ramp'); if (rp && inPh(rp)) { e.m7rp = (e.m7rp || 0) + dt; if (e.m7rp >= rp.iv) { e.m7rp -= rp.iv; const k = rp.pct + rp.grow * (e.m7rn = (e.m7rn || 0) + 1) - rp.grow; ev(G, { k: 'm7ramp', u: e.id, pct: Math.round(k * 1000) / 10 }); for (const p of G.party) if (p.alive && !(p.swal > 0)) { dealDmg(G, e, p, p.hpMax * k * m7K(e), { raw: 1, khN: rp.n }); if (G.state !== 'play') return } } }
}
/* —— 别的每拍结算：熔核、炎吐、焚心、弩车、斩将、大雾、触柱、长啸、天倾的洪水 —— */
// 预瞄与结算用同一扇形。吐息一旦锁定，坦克可以提前去准备下一颗。
function m7Burns(B,q){
  const dx=q.x-B.x,dy=q.y-B.y,d=len2(dx,dy);
  return B.s===q.s && d<=B.r+q.r && (d<1||Math.abs(angDiff(B.a,datan2(dy,dx)))<=B.half+q.r/Math.max(60,d));
}
function m7CoreAim(M,B,u){
  let best=null,value=Infinity;
  for(const q of M.cores){
    if(q.s!==B.id||M.breath.some(z=>z.t<q.t&&m7Burns(z,q)))continue;
    const dx=q.x-B.x,dy=q.y-B.y,d=len2(dx,dy)||1;
    // 距离足够时只需转向。远处的核才带着首领靠近，避免拉过头后再折返。
    const along=clamp(d-180,80,220),x=B.x+dx/d*along,y=B.y+dy/d*along;
    const cost=q.t*1200+len2(x-u.x,y-u.y)+Math.max(0,d-290);
    if(cost<value){value=cost;best={x,y,r:u.r,q}}
  }
  return best;
}
function m7Fire2(G, dt) {
  const M = G.m7, dead = id => { const e = G.byId[id]; return !e || !e.alive || e.reset };
  for (let i = M.breath.length - 1; i >= 0; i--) { const B = M.breath[i]; B.t -= dt; if (B.t > 0) continue; M.breath.splice(i, 1);
    for (let j = M.cores.length - 1; j >= 0; j--) { const q = M.cores[j]; if (m7Burns(B,q)) { M.cores.splice(j, 1);
      if(G.bp?.id==='tq_zhurong'&&G.bp.landPlan?.sky&&G.bp.boss.id===q.s&&!G.bp.coreLeak)G.bp.quenched=G.t+18;
      ev(G, { k: 'm7coreOk', x: q.x, y: q.y }) } } }
  for (let i = M.cores.length - 1; i >= 0; i--) { const q = M.cores[i]; if (dead(q.s)) { M.cores.splice(i, 1); continue } q.t -= dt; if (q.t > 0) continue; M.cores.splice(i, 1); const e = G.byId[q.s];
    if(G.bp?.landPlan?.sky&&G.bp.id==='tq_zhurong'&&G.bp.boss===e){G.bp.quenched=0;G.bp.coreLeak=true}
    e.dmgK *= 1 + q.a.enr;
    ev(G, { k: 'm7coreBoom', u: e.id, x: q.x, y: q.y }); for (const p of G.party) if (p.alive && !(p.swal > 0)) { dealDmg(G, e, p, p.hpMax * q.a.pct * m7K(e), { raw: 1, khN: q.a.n }); if (G.state !== 'play') return } }
  for (const p of G.party) { const K = p.m7kin; if (!K) continue; const e = G.byId[K.s]; if (!p.alive || !e || !e.alive) { p.m7kin = null; continue } K.t += dt; K.acc += dt;
    if (K.t >= K.a.min && p.hp >= p.hpMax * K.a.clear) { p.m7kin = null; ev(G, { k: 'm7kindleOff', t: p.id }); continue }
    if (K.t >= K.a.max) { p.m7kin = null; ev(G, { k: 'm7kindleBoom', t: p.id }); ev(G, { k: 'm7hit', t: p.id, w: 'kindle' }); dealDmg(G, e, p, p.hpMax * K.a.boom * m7K(e), { raw: 1, khN: K.a.n }); for (const q of G.party) if (q !== p && q.alive && dist(q, p) < 90) dealDmg(G, e, q, q.hpMax * K.a.boom * .5 * m7K(e), { raw: 1, khN: K.a.n }); if (G.state !== 'play') return; continue }
    if (K.acc >= .5) { K.acc -= .5; dealDmg(G, e, p, p.hpMax * (K.a.base + K.a.grow * K.t) * .5 * m7K(e), { raw: 1, khN: K.a.n }); if (G.state !== 'play') return } }
  for (const b of M.balls) { const e = G.byId[b.s]; if (!e || !e.alive || !e.m7arm) { b.p = 0; b.by = 0; continue }
    const mine = khBallMine(G), on = G.party.some(p => (!mine || p === G.player) && p.alive && !(p.stun > 0) && len2(p.x - b.x, p.y - b.y) <= 42); if (on) b.p += dt;
    if (b.p >= e.m7arm.a.load) { const a = e.m7arm.a; e.m7arm = null; e.m7k = 0; e.stun = a.stun; e.bc = null; e.swing = null; e.act = 'stag'; e.actT = 0; e.vulnT = a.vt; e.vulnK = a.vuln; for (const q of M.balls) { q.p = 0; q.by = 0 } ev(G, { k: 'm7ballista', u: e.id, x: b.x, y: b.y }); break } }
  if (khBallMine(G)) { for (const b of M.balls) b.by = G.player.id }
  else if (M.balls.some(b => { const e = G.byId[b.s]; return e && e.alive && e.m7arm })) { let bb = null, bq = null, bd = 1e9; for (const b of M.balls) for (const q of G.party) if (q.alive && !isTank(G, q) && roleOf(q) !== 'heal' && (q.kind === 'bot' || G.auto) && !m7Partner(M, q) && !(M.duel && M.duel.id === q.id)) { const d = dist(q, b); if (d < bd) { bd = d; bb = b; bq = q } } for (const b of M.balls) b.by = b === bb && bq ? bq.id : 0 }
  const D = M.duel; if (D) { const e = G.byId[D.s], t = G.byId[D.id]; D.t -= dt; if (!e || !e.alive || e.reset) M.duel = null;
    else if (D.t <= 0 || !t || !t.alive) { const lost = !t || !t.alive; e.dmgK = D.dk0 * (lost ? D.a.win : 1); M.duel = null; e.buffs = e.buffs.filter(b => b.id !== 'taunt'); ev(G, { k: 'm7duelEnd', u: e.id, t: D.id, lost: lost ? 1 : 0 }) } }
  const F = M.fog; if (F) { const e = G.byId[F.s]; if (!e || !e.alive || e.reset) M.fog = null; else { F.t -= dt; F.an += F.w * dt; F.x = F.cx + dcos(F.an) * F.rr; F.y = F.cy + dsin(F.an) * F.rr; F.acc += dt;
      if (F.acc >= 1) { F.acc -= 1; let lost=0, lag=0;
        // 每秒记一次每名角色连续掉队的时间。回到亮圈就清零，队员之间不能接力累加。
        const late=F.dur-F.t>6+1e-6, away=F.away || (F.away={});
        for (const p of G.party) {
        if (!p.alive || p.swal>0 || len2(p.x - F.x, p.y - F.y)<=F.r) { away[p.id]=0; continue }
        if (late) lag=Math.max(lag,away[p.id]=(away[p.id]||0)+1);
        if (late && G.khDuty?.review) khReviewFault(G,'fog');
        lost++; if (p === G.player && G.khDuty && G.khDuty.fog && F.a.t - F.t > 6 + 1e-6) {
          G.khDuty.fog = 0; khCall(G, 'fog', '掉出亮圈了，尽快追上指南车', -1);
        }
        dealDmg(G, e, p, p.hpMax * F.a.pct * m7K(e), { raw: 1, khN: F.a.n }); if (G.state !== 'play') return }
        F.lag=lag;
        if(F.lag===8 && !F.second) {F.second=1;khAftershock(G,e,'持续掉队八秒',1.24,3,[75,1.34,1.43])}
        if(!F.struck && lost && F.dur-F.t>6+1e-6) {F.struck=1;khAftershock(G,e,'雾中有人掉队',.68)}
      }
      if (F.t <= 0) { M.fog = null; ev(G, { k: 'm7fogEnd', u: e.id }) } } }
  const R = M.ram; if (R) { const e = G.byId[R.s]; if (!e || !e.alive || e.reset) M.ram = null;
    else if (R.go) { const g = R.go; g.t += dt; const f = Math.min(1, g.t / g.dur); e.x = lerp(g.x0, g.x1, f); e.y = lerp(g.y0, g.y1, f); clampB(G, e); if (f >= 1) { e.bc = null; e.act = ''; M.ram = null } }
    else { R.warn -= dt; const P = M.pillars[R.p]; e.face = datan2(P.y - e.y, P.x - e.x); if (R.warn <= 0) { const dx = P.x - e.x, dy = P.y - e.y, d = len2(dx, dy) || 1, gx = P.x - dx / d * 50, gy = P.y - dy / d * 50; let blk = null;
        for (const q of G.party) if (q.alive && isTank(G, q) && (q.id === R.c || q.id !== e.target) && len2(q.x - gx, q.y - gy) < 80) { blk = q; break }
        if (blk) { ev(G, { k: 'm7ramBlock', u: e.id, t: blk.id }); dealDmg(G, e, blk, blk.hpMax * R.a.tank * m7K(e), { raw: 1, khN: R.a.n }); if (G.state !== 'play') return; const k = Math.max(0, dist(e, blk) - e.r - blk.r - 4) / d; R.go = { t: 0, dur: .35, x0: e.x, y0: e.y, x1: e.x + dx * k, y1: e.y + dy * k } }
        else { P.alive = 0; M.tilt += R.a.tilt; khAftershock(G,e,'天柱断裂',.735); ev(G, { k: 'm7ramBreak', u: e.id, x: P.x, y: P.y, n: M.pillars.filter(q => q.alive).length }); R.go = { t: 0, dur: .4, x0: e.x, y0: e.y, x1: P.x - dx / d * (e.r + 10), y1: P.y - dy / d * (e.r + 10) } }
        e.act = 'charge'; e.actT = 0 } } }
  const Ro = M.roar; if (Ro) { const e = G.byId[Ro.s]; if (!e || !e.alive || e.reset) M.roar = null; else { Ro.t -= dt; if (Ro.t <= 0) { M.roar = null; if (Ro.ph >= 3) M.tilt += 15; ev(G, { k: 'm7roar', u: e.id, n: Ro.n }); for (const p of G.party) if (p.alive && !(p.swal > 0)) { dealDmg(G, e, p, p.hpMax * Ro.pct * m7K(e), { raw: 1, khN: Ro.n }); if (G.state !== 'play') return } } } }
  if (M.tilt > 0) { const e = G.byId[M.tiltS], A = e && m7Arena(G, e); if (!e || !e.alive || !e.combat || e.reset || !A) M.tilt = 0;
    else { M.tiltAcc = (M.tiltAcc || 0) + dt; const ux = dcos(M.tiltDir), uy = dsin(M.tiltDir), lim = A.r - M.tiltA.water, hurt = M.tiltAcc >= 1; if (hurt) M.tiltAcc -= 1;
      for (const p of G.party) if (p.alive && !(p.swal > 0)) { if ((p.x - A.cx) * ux + (p.y - A.cy) * uy > lim && hurt) { ev(G, { k: 'm7flood', t: p.id }); dealDmg(G, e, p, p.hpMax * M.tiltA.pct * m7K(e), { raw: 1, khN: '洪水' }); if (G.state !== 'play') return } } } }
}
/* —— 羽缚 / 沉锁：到点量两个人隔多远 —— */
function m7Teth(G, dt) {
  const M = G.m7; if (!M.teth.length) return;
  for (let i = M.teth.length - 1; i >= 0; i--) {
    const T = M.teth[i], A = G.byId[T.a], B = G.byId[T.b], e = G.byId[T.s]; if (!A || !B || !A.alive || !B.alive || !e || !e.alive || e.reset) { M.teth.splice(i, 1); continue }
    T.t -= dt; if (T.t > 0) continue; M.teth.splice(i, 1); const d = dist(A, B), ok = T.mode === 'near' ? d <= T.ab.near : d >= T.ab.far;
    ev(G, { k: ok ? 'm7tethOk' : 'm7tethHit', u: e.id, a: A.id, b: B.id, mode: T.mode });
    if(!ok && (e.mob==='tq_kunpeng'||e.mob==='tq_gonggong')) khAftershock(G,e,T.ab.n+'未解',e.mob==='tq_kunpeng'?.68:.52,3,[38,.8,1.02]);
    if (!ok) for (const p of [A, B]) { ev(G, { k: 'm7hit', t: p.id, w: 'teth' }); p.stun = Math.max(p.stun, T.ab.stun); cancelCast(G, p); dealDmg(G, e, p, p.hpMax * T.ab.pct * m7K(e), { raw: 1, khN: T.ab.n }); if (G.state !== 'play') return }
  }
}
/* —— 相柳的头：开打长出 start 个；砍掉留断颈；每 grow 秒自己再长一个；头越多它挨得越少 —— */
const m7HeadN = (G, e) => e.m7h ? e.m7h.slots.filter(s => { const h = G.byId[s.id]; return h && h.alive }).length : 0;
function m7Head(G, e, i) {
  const S = e.m7h.slots[i], h = mkMob(G, e.m7h.a.mob, e.lv, S.x, S.y, { sumBy: e.id, pack: e.pack, face: datan2(S.y - e.y, S.x - e.x) }); h.m7slot = i; S.id = h.id;
  const t = G.byId[e.target]; engage(G, h, t && t.alive ? t : G.tank); ev(G, { k: 'm7head', u: e.id, h: h.id }); return h;
}
function m7FreeSlot(G, e, near) {
  const H = e.m7h, M = G.m7; let best = -1, bs = 1e9;
  for (let i = 0; i < H.slots.length; i++) { const s = H.slots[i]; if (s.id || M.stumps.some(q => q.s === e.id && q.slot === i)) continue; const sc = (s.burnt > G.t ? 100 : 0) + (near >= 0 ? Math.min(Math.abs(i - near), 9 - Math.abs(i - near)) : G.rnd() * 9); if (sc < bs) { bs = sc; best = i } }
  return best;
}
function m7Heads(G, e, a, dt) {
  if (!e.m7h) { e.m7h = { a, g: a.grow, slots: [] }; for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + .17; e.m7h.slots.push({ x: e.x + dcos(an) * a.ring, y: e.y + dsin(an) * a.ring * .9, id: 0, burnt: 0 }) } for (let k = 0; k < a.start; k++) m7Head(G, e, Math.round(k * 9 / a.start) % 9); m7Scan(G) }
  const H = e.m7h, M = G.m7;
  for (let i = 0; i < 9; i++) { const s = H.slots[i], h = s.id ? G.byId[s.id] : null; if (!s.id || (h && h.alive)) continue; s.id = 0; if (!h || h.m7dd) continue; h.m7dd = 1;      // 砍掉一个头：留一截断颈
    M.stumps.push({ s: e.id, slot: i, x: s.x, y: s.y, t: a.regrow, dur: a.regrow, need: a.seal, p: 0, r: a.sr, blood: a.blood, acc: 0, by: 0, kind: 'neck' }); ev(G, { k: 'm7cut', u: e.id, x: s.x, y: s.y }) }
  const n = m7HeadN(G, e); e.m7k = Math.max(a.floor, 1 - a.cut * n);
  H.g -= dt; if (H.g <= 0) { H.g = a.grow; if (n < a.max) { const i = m7FreeSlot(G, e, -1); if (i >= 0) { m7Head(G, e, i); ev(G, { k: 'm7grow', u: e.id }) } } }
}
/* —— 断颈、蜕：派一个人去站（电脑里挑最近的输出；手动的玩家自己去也算），站够了封住；没封住就长回来 —— */
// 清完最后一只后 AI 走出战路径，仍要把已经分到的蜕踩完。
// 桥边按实际通路绕行，入圈后先站稳，让其他队友继续输出、前进。
function khSloughDuty(G,u){
  if(G.seal||!G.m7?.stumps.length||u===G.player||!u.alive)return 0;
  const s=G.m7.stumps.find(z=>z.origin&&z.by===u.id);
  if(!s)return 0;
  u.ai.goal=null;dutyHold(u);
  if(dist(u,s)<=s.r*.74){u.mx=u.my=u.togo=0;return 2}
  if(u.cast&&!khMgDodge(G,u))cancelCast(G,u);
  navTo(G,u,s.x,s.y,s.r*.55);
  return 1
}
function m7Sealer(G, S) {
  const M = G.m7; let best = null, bd = 1e9;
  for (const q of G.party) if (q.alive && (!S.origin||!(q.swal>0||q.stun>0)) && !isTank(G, q) && (q.kind === 'bot' || G.auto) && !M.stumps.some(o => o !== S && o.by === q.id)) { const d = dist(q, S) + (roleOf(q) === 'heal' ? 400 : 0) + (M.teth.some(T => T.a === q.id || T.b === q.id) ? 600 : 0); if (d < bd) { bd = d; best = q } }
  return best;
}
function m7Stumps(G, dt) {
  const M = G.m7; if (!M.stumps.length) return;
  for (let i = M.stumps.length - 1; i >= 0; i--) {
    const S = M.stumps[i], B = S.s ? G.byId[S.s] : null; if (S.s && (!B || !B.alive || B.reset)) { M.stumps.splice(i, 1); continue }
    const by = G.byId[S.by]; if (!by || !by.alive || (S.origin&&(by.swal>0||by.stun>0))) { S.khMine = false; const q = m7Sealer(G, S); S.by = q ? q.id : 0 }
    const on = G.party.filter(p => (!S.khMine || G.player === p) && p.alive && len2(p.x - S.x, p.y - S.y) <= S.r + p.r * .5);
    if (on.length) { S.p += dt; if (S.blood) { S.acc += dt; if (S.acc >= .5) { S.acc -= .5; for (const p of on) { dealDmg(G, B, p, p.hpMax * S.blood * .5, { raw: 1, khN: '断颈毒血' }); if (G.state !== 'play') return } } }
      if (S.p >= S.need) { M.stumps.splice(i, 1); if (B) B.m7h.slots[S.slot].burnt = G.t + 45; ev(G, { k: 'm7sealOk', mine: S.khMine ? 1 : 0, x: S.x, y: S.y, kind: S.kind, by: on[0].id }); continue } }
    S.t -= dt; if (S.t > 0) continue; M.stumps.splice(i, 1);
    if (S.kind === 'neck') { if (!B || !B.m7h) continue; const a = B.m7h.a; let n = m7HeadN(G, B), got = 0; if (n < a.max) { m7Head(G, B, S.slot); n++; got++ } if (n < a.max) { const j = m7FreeSlot(G, B, S.slot); if (j >= 0) { m7Head(G, B, j); got++ } } ev(G, { k: 'm7regrow', mine: S.khMine ? 1 : 0, u: B.id, x: S.x, y: S.y, n: got }) }
    else { const e = mkMob(G, S.mob, S.lv, S.x, S.y, { hpK: G.map ? G.map.hpK : 1, dmgK: G.map ? G.map.dmgK : 1, pack: S.pack }); e.hp = Math.round(e.hpMax * S.back); e.pk = S.pk; e.pkOff = S.pkOff;
      if(S.origin){
        // 踩蜕失败只孵化一次残体。保留沿途拦截，不重复计数、掉装或继续产蜕。
        e.sumBy=S.origin;
        e.def={...e.def,m7:e.def.m7.filter(a=>a.k!=='regrow')};
        e.pk.team.push(e);
      }
      m7Scan(G); let t = null, bd = 1e9; for (const p of G.party) if (p.alive) { const d = dist(p, e); if (d < bd) { bd = d; t = p } } if (t) engage(G, e, t); ev(G, { k: 'm7revive', x: S.x, y: S.y, u: e.id }) }
  }
}
/* —— 九首齐啸：全团掉「头数 × pct」（一个头都没有也吼一声，算 0.3 个） —— */
function m7Chorus(G, dt) {
  const M = G.m7, S = M.chorus; if (!S) return; const e = G.byId[S.s]; if (!e || !e.alive || e.reset) { M.chorus = null; return }
  S.warn -= dt; if (S.warn > 0) return; M.chorus = null; const h = m7HeadN(G, e), k = (h ? .18 + S.a.pct * h : .07) * m7K(e);
  ev(G, { k: 'm7chorusHit', u: e.id, h }); for (const p of G.party) if (p.alive && !(p.swal > 0)) { dealDmg(G, e, p, p.hpMax * k, { raw: 1, khN: S.a.n }); if (G.state !== 'play') return }
}
/* —— 同源（三祝）/ 同游（鳛鳛）：两只靠得近就互相护着（挨的伤害乘 guard，走 dealDmg 里的 m7k 那一行）、慢慢回血 —— */
function m7Bond(G, L, b, boss) {
  for (const e of L) { let o = null; for (const q of L) if (q !== e && len2(q.x - e.x, q.y - e.y) < b.near) { o = q; break }
    e.m7link = o ? o.id : 0; e.m7k = o ? b.guard : 0; if (o && e.hp < e.hpMax) e.hp = Math.min(e.hpMax, e.hp + e.hpMax * b.heal * TICK) }
}
/* —— 电脑队友（和开着自动的玩家）。返回 1 = 正在赶路；2 = 到位了站着打；0 = 没活 —— */
function m7Partner(M, u) { for (const T of M.teth) { if (T.a === u.id) return [T, T.b]; if (T.b === u.id) return [T, T.a] } return null }
function mech7Duty(G, u) {
  const M = G.m7; if (!M) return 0; const ai = u.ai, late = G.t < (ai.m7r || 0), tank = isTank(G, u);
  /* 坠海：预警的时候从要塌的那块里出来（坦克把首领一起带出来） */
  const K = M.sink; if (K && !late && m7InSec(K, u.x, u.y, u.r + 24)) { const g = Object.assign(m7SeaOut(K, u, u.r + 40), { r: u.r }); clampB(G, g); dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 }
  /* 天倾：往西北滑到洪水边上了，往上坡走 */
  if (M.tilt > 0 && M.tiltA && !late) { const e = G.byId[M.tiltS], A = e && m7Arena(G, e); if (A) { const ux = dcos(M.tiltDir), uy = dsin(M.tiltDir); if ((u.x - A.cx) * ux + (u.y - A.cy) * uy > A.r - M.tiltA.water - 70) { const g = { x: u.x - ux * 140, y: u.y - uy * 140, r: u.r }; clampB(G, g); dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 } } }
  /* 大雾：都进指南车的亮光里。坦克站在亮光朝车走的那一边，首领跟过来停在光里；别人站在首领背后（还在光里），躲开斧子和矛 */
  const F = M.fog; if (F && !late) { const B = G.byId[F.s], hx = dcos(F.an + PI / 2) * Math.sign(F.w), hy = dsin(F.an + PI / 2) * Math.sign(F.w), tk = B && G.byId[B.target]; let g;
    if (tank && B && B.target === u.id) g = { x: F.x + hx * F.r * .45, y: F.y + hy * F.r * .45, r: u.r };
    else if (B && tk && len2(B.x - F.x, B.y - F.y) < F.r + 40) { const dx = B.x - tk.x, dy = B.y - tk.y, l = len2(dx, dy) || 1, an = datan2(dy, dx) + ((u.id % 5) - 2) * .32, rr = B.r + 30 + (u.id % 3) * 22; g = { x: B.x + dcos(an) * rr, y: B.y + dsin(an) * rr, r: u.r }; const ex = g.x - F.x, ey = g.y - F.y, el = len2(ex, ey); if (el > F.r - 30) { g.x = F.x + ex / el * (F.r - 30); g.y = F.y + ey / el * (F.r - 30) } }
    else { const an = u.id * 2.39996, rr = 40 + (u.id % 3) * 28; g = { x: F.x + dcos(an) * rr, y: F.y + dsin(an) * rr, r: u.r } }
    clampB(G, g); if (len2(g.x - u.x, g.y - u.y) > 26) { dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 } dutyHold(u); u.mx = u.my = 0; return dutyStand(G, u) }
  /* 触柱：派去接的坦克站到那根柱子朝着共工的那一面 */
  const Rm = M.ram; if (Rm && !Rm.go && Rm.c === u.id && !late) { const e = G.byId[Rm.s], P = M.pillars[Rm.p]; if (e && P) { const dx = e.x - P.x, dy = e.y - P.y, l = len2(dx, dy) || 1, g = { x: P.x + dx / l * 45, y: P.y + dy / l * 45, r: u.r }; dutyHold(u); return moveTo(u, g.x, g.y, 8) ? 2 : 1 } }
  /* 斩将：圈里那个人照常打；别人在圈里的走出去 */
  const Du = M.duel; if (Du && u.id !== Du.id) { const dx = u.x - Du.x, dy = u.y - Du.y, d = len2(dx, dy) || 1; if (d < Du.r + u.r + 12) { const g = { x: Du.x + dx / d * (Du.r + 55), y: Du.y + dy / d * (Du.r + 55), r: u.r }; clampB(G, g); dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 } }
  /* 弩车：派到我了就去站着 */
  for (const b of M.balls) if (b.by === u.id) { dutyHold(u); return moveTo(u, b.x, b.y, 14) ? 2 : 1 }
  // 主坦倒下或换坦后由当前仇恨目标接手。
  if(M.cores.length&&tank&&!late){
    const B=G.byId[M.cores[0].s];
    if(B?.alive&&B.target===u.id){
      const goal=m7CoreAim(M,B,u);
      if(goal){
        clampB(G,goal);dutyHold(u);
        return moveTo(u,goal.x,goal.y,9)?2:1;
      }
    }
  }
  /* 羽缚 / 沉锁：金线两个人往中间靠（抵角的时候别靠到冲的路上）；青线离首领远的那个往外走到够远 */
  const pt = m7Partner(M, u); if (pt && !late) { const [T, oid] = pt, o = G.byId[oid];
    if (o && o.alive) { const d = dist(u, o);
      // 连线双方各走一半。队友靠到最初中点后等玩家，青线时让出远离的路线。
      if (o === G.player && G.khDuty && G.byId[T.s] && G.byId[T.s].kind === 'boss') {
        if (!T.anchor) T.anchor = T.mode === 'near' ? { x: (u.x + o.x) * .5, y: (u.y + o.y) * .5, r: u.r } : { x: u.x, y: u.y, r: u.r };
        const g = T.anchor;
        if (!m7InSea(M, g.x, g.y, u.r) && !(M.sink && m7InSec(M.sink, g.x, g.y, u.r + 24))) {
          dutyHold(u);
          if (T.mode === 'near' && d <= T.ab.near * .7) { u.mx = u.my = 0; return 2 }
          return moveTo(u, g.x, g.y, 8) ? 2 : 1;
        }
      }
      if (T.mode === 'near') { if (d <= T.ab.near * .55) { dutyHold(u); u.mx = u.my = 0; return 2 } const g = { x: (u.x + o.x) / 2, y: (u.y + o.y) / 2, r: u.r }; clampB(G, g); if (m7InSea(M, g.x, g.y, u.r)) { g.x = o.x; g.y = o.y } dutyHold(u); moveTo(u, g.x, g.y, 4); return 1 }
      const e = G.byId[T.s], du = e ? dist(u, e) : 0, dO = e ? dist(o, e) : 0; if (du < dO || (du === dO && u.id < o.id)) return 0;
      if (d >= T.ab.far + 25) { dutyHold(u); u.mx = u.my = 0; return 2 }
      const F = fightBox(G), q = { x: 0, y: 0, r: u.r }; let best = null, bs = 1e9; for (let i = 0; i < 20; i++) { const an = i * TAU / 20; q.x = o.x + dcos(an) * (T.ab.far + 70); q.y = o.y + dsin(an) * (T.ab.far + 70); if (!inBox(F, q.x, q.y, u.r + 20) || m7InSea(M, q.x, q.y, u.r + 20)) continue; const sc = len2(q.x - u.x, q.y - u.y); if (sc < bs) { bs = sc; best = { x: q.x, y: q.y } } }
      if (best) { dutyHold(u); moveTo(u, best.x, best.y, 6); return 1 } } }
  /* 抵角：派去接的坦克跑到离它最远的地方（正拉着三祝的不挪）；别人别比他远、别站在它和他中间 */
  const R = M.gore, ge = R && !R.go && G.byId[R.s], cat = R && G.byId[R.c]; if (ge && cat && cat.alive && !late) {
    if (u === cat && !m7Holding(G, u)) { const F = fightBox(G); let g; if (F.r) { const dx = F.cx - ge.x, dy = F.cy - ge.y, l = len2(dx, dy); const ux = l > 30 ? dx / l : (u.x - ge.x) / (dist(u, ge) || 1), uy = l > 30 ? dy / l : (u.y - ge.y) / (dist(u, ge) || 1); g = { x: F.cx + ux * (F.r - 40), y: F.cy + uy * (F.r - 40), r: u.r } } else { const l = dist(u, ge) || 1; g = { x: ge.x + (u.x - ge.x) / l * 460, y: ge.y + (u.y - ge.y) / l * 460, r: u.r } }
      // 下一轮会越界时，副坦改在靠近营地的一侧接冲锋，不追着上一轮的方向跑。
      if(khForestCharge(G,ge)&&len2(g.x-ge.hx,g.y-ge.hy)>920){
        const dx=ge.hx-ge.x,dy=ge.hy-ge.y,k=460/(len2(dx,dy)||1);
        g.x=ge.x+dx*k;g.y=ge.y+dy*k
      }
      clampB(G, g); if (!m7InSea(M, g.x, g.y, u.r)) { dutyHold(u); return moveTo(u, g.x, g.y, 10) ? 2 : 1 } }
    else if (u !== cat && u.id !== ge.target) { const dc = dist(cat, ge), du = dist(u, ge);
      if (du > dc - 70) { const k = Math.max(ge.r + 40, dc - 140) / (du || 1), g = { x: ge.x + (u.x - ge.x) * k, y: ge.y + (u.y - ge.y) * k, r: u.r }; clampB(G, g); dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 }
      const L = { x0: ge.x, y0: ge.y, tx: cat.x, ty: cat.y, a: R.a }; if (m7GoreIn(L, u, ge.r)) { const dx = cat.x - ge.x, dy = cat.y - ge.y, l = len2(dx, dy) || 1, sg = ((u.x - ge.x) * dy - (u.y - ge.y) * dx) > 0 ? 1 : -1, g = { x: u.x + dy / l * 90 * sg, y: u.y - dx / l * 90 * sg, r: u.r }; clampB(G, g); dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 } } }
  if(G.landForces){const duty=khSloughDuty(G,u);if(duty)return duty}
  /* 断颈、蜕：派到我了就去站着 */
  for (const S of M.stumps) if (S.by === u.id) { dutyHold(u); return moveTo(u, S.x, S.y, Math.max(8, S.r * .45)) ? 2 : 1 }
  /* 三祝：两个坦克把两个祝拉到场地两头（沉祝往西、腥祝往东），潮祝站在北边的石台上不动 */
  if (tank) { const B = G.boss, main = B && (B.m7c ? B : G.byId[B.m7main]); if (main && main.m7c) { const A = main.arena, L = m7Council(G, main), mob = L.filter(q => m7Live(q) && q.combat && q.def.spd > 0), o = G.tanks.find(q => q !== u && q.alive);
      if (mob.length === 2 && o && mob.every(q => q.target === o.id)) { const w = mob.find(q => q.mob === m7OwnCouncil(G, u)) || mob.find(q => q.mob === 'tq_xing') || mob[1];      // 两个祝都在另一个坦克身上：按固定分工拉走自己那个，不然拉走后又去抢另一个
        // 两祝贴在一起时，弹射挑衅和群体喝令会把两个一起拉走，两个坦克就来回抢同一对祝。这里只嘲讽腥祝一个。
        if (!hasBuff(w, 'taunt')) { u.target = w.id; dutyHold(u); if (dist(u, w) - w.r > 320) { moveTo(u, w.x, w.y, w.r + 40); return 1 } u.m7one = 1; castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt'); u.m7one = 0 } }
      // 分给自己的祝跑去打别人了（多半是治疗仇恨），自己单体嘲讽接回来。
      const own = mob.find(q => q.mob === m7OwnCouncil(G, u)), oh = own && G.byId[own.target];
      if (own && !hasBuff(own, 'taunt') && !(oh && isTank(G, oh)) && !(u.cds[u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt'] > 0)) { u.target = own.id; if (dist(u, own) - own.r <= 320) { u.m7one = 1; castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt'); u.m7one = 0 } }
      const mine = L.find(q => m7Live(q) && q.target === u.id && q.def.spd > 0);
      if (mine) { const west = mine === main, g = { x: A.x + (west ? -.6 : .6) * A.r, y: A.y + .12 * A.r, r: u.r }; dutyHold(u); return moveTo(u, g.x, g.y, 14) ? 2 : 1 } } }
  /* 三祝：打站着不动的潮祝时，远程站在它朝场子正中那一边、三百码上下（不然老想绕到它背后——背后是场边，来回挪着读不了条）；治疗站在正中 */
  if (!tank) { const B = G.boss, main = B && (B.m7c ? B : G.byId[B.m7main]), A = main && main.m7c && main.arena, tg = G.byId[u.target], CA = CLS[u.cls].auto;
    if (A && tg && tg.alive && (roleOf(u) === 'heal' || (tg.def.spd === 0 && tg.m7main && !(CA && CA.melee)))) { const heal = roleOf(u) === 'heal', o = heal ? { x: A.x, y: A.y } : tg, dx = A.x - tg.x, dy = A.y - tg.y, l = len2(dx, dy) || 1, an = datan2(dy, dx) + (ai.slot || 0) * .55, rr = heal ? 70 : Math.min(300, CLS[u.cls].rng - 60), g = { x: o.x + (heal ? dcos(an + PI) : dcos(an)) * rr, y: o.y + (heal ? dsin(an + PI) : dsin(an)) * rr, r: u.r };
      clampB(G, g); if (len2(g.x - u.x, g.y - u.y) > 30) { moveTo(u, g.x, g.y, 10); return 1 } return 2 } }
  return 0;
}
/* 三祝两个坦克的固定分工：一号坦克沉祝、二号坦克腥祝。不能按 G.tank 分，两个祝各在一个坦克身上时 G.tank 每帧都会跟着首领来回换 */
const m7OwnCouncil = (G, u) => G.tanks.indexOf(u) === 0 ? 'tq_chen' : 'tq_xing';
/* 主坦顺手嘲讽跑掉的怪时，别去接另一个坦克分到的祝（交给它自己接），否则两个祝又拉到一起 */
const m7TauntSkip = (G, u, f) => !!(G.m7 && G.tanks && G.tanks.length > 1 && (f.m7c || f.m7main) && f.def.spd > 0 && G.tanks.some(t => t !== u && t.alive && !(t.swal > 0)) && m7OwnCouncil(G, u) !== f.mob);
const m7Holding = (G, u) => { const B = G.boss, main = B && (B.m7c ? B : G.byId[B.m7main]); return !!(main && main.m7c && m7Council(G, main).some(q => m7Live(q) && q.def.spd > 0 && q.target === u.id)) };
/* —— 挑目标：三祝按「潮祝 → 腥祝 → 沉祝」打（坦克各拉各的）；相柳先砍头 —— */
function mech7Target(G, u, tg, foes) {
  const M = G.m7, tank = isTank(G, u), B = G.boss; if (!B) return null;
  if (M.duel && u.id !== M.duel.id) { const CA = CLS[u.cls].auto; if (tank || (CA && CA.melee)) { let best = null, bd = 1e9; for (const f of foes) if (f.sumBy === M.duel.s && f.alive) { const d = dist(u, f); if (d < bd) { bd = d; best = f } } if (best) return best } }      // 斩将：坦克、近战去打亲卫（叛将在圈里够不着）
  const main = B.m7c ? B : B.m7main ? G.byId[B.m7main] : null;
  if (main && main.m7c) { const L = m7Council(G, main), by = m => L.find(q => q.mob === m && m7Live(q) && q.combat);
    if (tank) { const mine = L.find(q => m7Live(q) && q.combat && q.def.spd > 0 && q.target === u.id); if (mine) return mine;      // 身上拉着的那个祝先打着，不去抢另一个坦克的
      const own = m7OwnCouncil(G, u); return by(own) || by(own === 'tq_chen' ? 'tq_xing' : 'tq_chen') || by('tq_chao') }
    return by('tq_chao') || by('tq_xing') || by('tq_chen') || null }
  if (B.m7h && !tank && roleOf(u) !== 'heal') { let best = null, bd = 1e9; for (const f of foes) if (f.sumBy === B.id && f.alive && f.def === MOB.tq_shou) { const d = dist(u, f); if (d < bd) { bd = d; best = f } } if (best) return best }
  return null;
}
/* —— 攻击动作（己的 16_anim.js）：普通的招按名字配；m7 的机制在 45_mech7.js 的 mech7Events 里直接 anStart —— */
if (typeof anSet === 'function') {
  anSet('tq_xiqu', { atk: '顶角', 顶角: '顶角' });                       // 犀渠：低头顶角
  anSet('tq_kunpeng', { atk: '啄', 垂天之翼: '振翅' });                  // 鲲鹏：探颈啄；垂天之翼是一翅膀扫过去
  anSet('tq_xiangliu', { atk: '扑咬', 巨口: '扑咬' });                   // 相柳：探头咬
  anSet('tq_shou', { atk: '喷吐' });                                      // 相柳之首：吐毒涎
  anSet('tq_zhurong', { atk: '扑咬', 火鞭: '甩尾' });                  // 祝融：火鞭是尾巴一甩
  anSet('tq_chiyou', { atk: '抡臂' });                                    // 蚩尤：抡兵器
  anSet('tq_gonggong', { atk: '扑咬', 怒首: '顶角' });                  // 共工：怒首是低头一顶
  anSet('tq_yiji', { atk: '扑咬' }); anSet('tq_shuijing', { atk: '甩尾' });
  anSet('tq_bingfeng', { atk: '顶角' }); anSet('tq_jufu', { atk: '抡臂', 掷木: '投掷' }); anSet('tq_min', { atk: '啄' }); anSet('tq_manman', { atk: '啄' }); anSet('tq_hui', { atk: '扑咬' }); anSet('tq_xixi', { atk: '扑咬' });
}


// 天倾墟复用的几何、移动与画法。只由具体首领的方案调用。
const tqPlanKit=(()=>{
  const alive=u=>u&&u.alive&&!u.reset&&!u.m7down&&!(u.swal>0);
  const angle=(a,b)=>datan2(b.y-a.y,b.x-a.x);
  const pt=(a,t,r)=>({x:a.x+dcos(t)*r,y:a.y+dsin(t)*r});
  const near=(u,list)=>list.reduce((best,q)=>!best||dist(q,u)<dist(best,u)?q:best,null);
  const walk=(g,u,p,r=10)=>{
    const goal={x:p.x,y:p.y,r:u.r};clampB(g,goal);dutyHold(u);
    if(!moveTo(u,goal.x,goal.y,r))return 1;
    u.mx=u.my=0;return dutyStand(g,u)
  };
  const hit=(g,b,p,k,n,stun=0)=>{
    if(!alive(p)||g.state!=='play')return;
    if(stun)p.stun=Math.max(p.stun||0,stun);
    return raidHit(g,b,p,k*m7K(b),n)
  };
  const stun=(e,d,k=1,t=d)=>{
    e.stun=Math.max(e.stun||0,d);e.bc=e.swing=null;e.act='stag';e.actT=0;
    if(k>1){e.vulnT=t;e.vulnK=k}
  };
  const circle=(c,p,r,line,fill,width=2)=>{
    const [x,y]=W2S(p.x,p.y);r*=VIEW.z;
    c.beginPath();c.ellipse(x,y,r,r*KY,0,0,TAU);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
  };
  const line=(c,a,b,color,width=2)=>{
    c.beginPath();c.moveTo(...W2S(a.x,a.y));c.lineTo(...W2S(b.x,b.y));c.strokeStyle=color;c.lineWidth=width;c.stroke()
  };
  const label=(c,p,t,col='#fff3cd',dy=-16)=>{
    const [x,y]=W2S(p.x,p.y);
    txt(c,t,x,y+dy,'700 12px '+FONT,col,'center',3);
  };
  const sector=(c,p,a,h,r,fill,col,inner=0)=>{
    const [x,y]=W2S(p.x,p.y);c.save();c.translate(x,y);c.scale(VIEW.z,VIEW.z*KY);
    c.beginPath();if(!inner)c.moveTo(0,0);c.arc(0,0,r,a-h,a+h);
    if(inner)c.arc(0,0,inner,a+h,a-h,true);c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}if(col){c.lineWidth=2/VIEW.z;c.strokeStyle=col;c.stroke()}c.restore()
  };
  const sound=(g,key)=>{if(typeof G!=='undefined'&&G===g&&typeof sfx==='function'&&typeof window!=='undefined')sfx(key,.72)};
  return {alive,angle,pt,near,walk,hit,stun,circle,line,label,sector,sound};
})();
