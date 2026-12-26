/* ---------- 首领的机制（四）：第三个小副本「黑水玄宫」 ----------
   写法照凶水泽的「首领的机制（二）」：mech4Stage 进关清状态、mech4Tick 每拍结算、mech4Duty 电脑队友（和开着自动的玩家）该去哪、mech4Target 该打谁、mech4Reset 脱战清状态。
   挂进旧流程的只有 20_sim.js 里单独的五行（mechTick、mechDuty、botAI 选目标、nextStage、mobReset）。
   这三只首领的机制写在 MOB[..].m4 里，不走 mobAbil（免得跟别人改同一行）：mech4Tick 自己倒数、自己出招；读条照样用 e.bc（能打断），读完没读完在这里看。
   一号 蛊雕：掠食（叼走一个人，全队打够它的血才松口）、角羽（满地插羽刺，踩到就疼）；
   二号 九尾狐：九尾幻身（分成四只，地上带九点狐火的才是真身）、媚眼（读条迷住一个人；没断掉就去贴着他把他拉醒）；
   三号 猰貐：不死药（巫像往它身上灌药，站到药光里挡住）、桎梏（两个人锁在一起，要拉开）、潜渊（钻进弱水，从某个人脚下冒出来）。
   内核的规矩照旧：随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2；别的副本 G.m4 是 null，这里一个随机数都不取，原来的指纹不会变。 */
function mech4Stage(G) {
  G.m4 = null; const bs = G.units.filter(e => e.team === 1 && e.def.m4); if (!bs.length) return;
  for (const e of bs) e.m4t = e.def.m4.map(a => ({ a, t: a.first }));
  G.m4 = { bosses: bs, grab: null, fall: [], mir: null, cc: null, charm: null, beam: null, chain: null, dive: null };
}
function mech4Reset(G, e) {      // 脱战（多半是团灭）：机制全清，首领的招从头倒数
  const M = G.m4; if (!M || M.bosses.indexOf(e) < 0) return;
  if (e.def.sunk) e.def = MOB[e.mob]; e.down = 0;
  for (const k of ['grab', 'charm']) if (M[k]) { const v = G.byId[M[k].v]; if (v) v.stun = 0 }
  m4MirEnd(G, 0); M.grab = M.mir = M.cc = M.charm = M.beam = M.chain = M.dive = null; M.fall.length = 0;
  for (const s of e.m4t) s.t = s.a.first;
}
/* 被叼走、被迷住：站不住、放不了技能（内核按「晕」算），位置由这里管 */
function m4Hold(G, v, t) { v.stun = Math.max(v.stun, t); if (v.cast) cancelCast(G, v); v.queue = null; v.dash = null; v.chase = null; v.mx = v.my = 0 }
function mech4Tick(G, dt) {
  const M = G.m4; if (!M || G.state !== 'play') return;
  for (const e of M.bosses) if (e.alive && e.combat && !e.reset) {
    for (const s of e.m4t) s.t -= dt;
    if (e.stun > 0 || e.bc || e.swing || e.lock > 0 || e.down > 0) continue;
    for (const s of e.m4t) if (s.t <= 0 && m4Fire(G, e, s.a)) { s.t = s.a.cd + G.rnd() * 2; e.lock = 1; break }
  }
  m4Grab(G, dt); m4Quill(G, dt); m4Mirror(G, dt); m4Charm(G, dt); m4Beam(G, dt); m4Chain(G, dt); m4Dive(G, dt);
}
/* 出招。返回 true = 出了；false = 这会儿不合适（别的机制正在走），下一拍再问 */
function m4Fire(G, e, a) {
  const M = G.m4, K = e.pow * e.dmgK, P = G.player;
  switch (a.k) {
    case 'snatch': {      // 掠食：叼走一个人（不叼坦克；隔一次必叼玩家）
      if (M.grab) return false; const v = pickMarks(G, e, 1, 'snN')[0]; if (!v) return false;
      const tk = G.tank && G.tank.alive ? G.tank : v, base = datan2(e.y - tk.y, e.x - tk.x); let h = null, hs = -1e9;      // 叼起来往后一跳（离开坦克），好让人看清爪子底下挂着谁；不跳到羽刺上
      for (const da of [0, .7, -.7, 1.4, -1.4]) { const q = { x: e.x + dcos(base + da) * 90, y: e.y + dsin(base + da) * 90, r: e.r + 30 }; clampB(G, q); let sc = len2(q.x - e.x, q.y - e.y) - Math.abs(da) * 20; for (const z of G.zones) if (z.spike && len2(z.x - q.x, z.y - q.y) < z.r + 60) sc -= 200; if (sc > hs) { hs = sc; h = q } }
      M.grab = { e: e.id, v: v.id, t: a.t, dur: a.t, hp0: e.hp, need: e.hpMax * a.need * ksNeedK(G), acc: 0, a, hx: h.x, hy: h.y };      /* 山海秘境：门槛按层数开根号涨（raid/keystone.js） */
      e.stun = a.t + .2; e.swing = null; e.act = 'raise'; e.actT = 0; m4Hold(G, v, a.t + .3);
      ev(G, { k: 'm4snatch', u: e.id, t: v.id, n: a.n, dur: a.t }); return true;
    }
    case 'quill': {       // 角羽：两根照着人落，其余撒在场地里；离首领太近的不落（近战和坦克的地方留干净）
      const field=G.tw?.arena, B=field||G.bounds, pts = [], ok = (x, y) => { if(field && twFind(G,x+SX,y*KY+SY)<0)return false; for (const q of pts) if (len2(q[0] - x, q[1] - y) < 90) return false; return len2(x - e.x, y - e.y) > e.r + 120 };
      const pool = G.party.filter(p => p.alive && p !== G.tank);
      for (let i = 0; i < a.aim && pool.length; i++) { const p = pool.splice(Math.floor(G.rnd() * pool.length), 1)[0]; if (ok(p.x, p.y)) pts.push([p.x, p.y]) }
      for (let k = 0; pts.length < a.cnt && k < 40; k++) { const x=(field?.x||0)+(G.rnd()-.5)*(B.w-150), y=(field?.y||0)+(G.rnd()-.5)*(B.h-150); if (ok(x, y)) pts.push([x, y]) }
      pts.forEach((q, i) => { const d = a.delay + i * .07; addZone(G, { kind: 'circle', x: q[0], y: q[1], r: a.r + 8, t: d, dmg: a.dmg * K, s: e.id, n: a.n }); M.fall.push({ x: q[0], y: q[1], t: d, s: e.id, a }) });
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'm4quill', u: e.id, n: a.n, cnt: pts.length }); return true;
    }
    case 'mirror': {      // 九尾幻身：化烟，真身随机落在四个点里的一个，另外三个点是幻象
      const spots = G.stage.foxAt; if (!spots || M.mir || M.cc || M.charm) return false;
      const ri = Math.floor(G.rnd() * spots.length), fakes = [], ox = e.x, oy = e.y;
      const cx = G.tw?.arena?.x || 0, cy = (G.tw?.arena?.y || 0) + 160;
      e.x = e.px = spots[ri][0]; e.y = e.py = spots[ri][1]; e.face = datan2(cy - e.y, cx - e.x); e.swing = null; e.act = 'raise'; e.actT = 0; e.stun = .6;
      spots.forEach((q, i) => {
        if (i === ri) return; const f = mkMob(G, 'xg_huan', e.lv, q[0], q[1], {}); f.kind = 'boss'; f.combat = true; f.combatT = G.t; f.pow = e.pow; f.m4of = e.id; f.m4bolt = 1.2 + G.rnd() * 1.5;
        f.face = datan2(cy - q[1], cx - q[0]); f.act = 'raise'; f.actT = 0; if (G.tank && G.tank.alive) addThreat(f, G.tank, 1e9); fakes.push(f.id);      // 幻象只盯着坦克（坦克就不会去嘲讽它们）
      });
      M.mir = { e: e.id, t: a.t, dur: a.t, hp0: e.hp, need: e.hpMax * a.need * ksNeedK(G), a, fakes, pops: 0, ri };
      const onFake = z => spots.some((q, j) => j !== ri && len2(q[0] - z.x, q[1] - z.y) <= z.r + 50);      // 化烟把幻象脚下已经铺着的灼地、箭雨、毒雾、兽夹吹散（不然幻象一落地就挨打，算不到谁头上）
      for (let i = G.fz.length - 1; i >= 0; i--) if (onFake(G.fz[i])) G.fz.splice(i, 1); for (let i = G.traps.length - 1; i >= 0; i--) if (onFake(G.traps[i])) G.traps.splice(i, 1);
      for (const u of G.party) if (u.alive) {      // 玩家手上的目标丢了，要自己找；电脑队友愣一下（0.7～1.7 秒）才认出真身
        if (u === P && !G.auto) { if (P.target === e.id) P.target = 0; continue }
        const d = .7 + G.rnd(); u.gcd = Math.max(u.gcd, d); u.autoT = Math.max(u.autoT, d); u.ai.look = G.t + d; if (u.cast) cancelCast(G, u);
      }
      ev(G, { k: 'm4mirror', u: e.id, n: a.n, spots, ri, ox, oy }); return true;
    }
    case 'charm': {       // 媚眼：读条，能打断（第 1、3、5 次归玩家断，跟别的读条一样排）
      if (M.mir || M.cc || M.charm) return false; const v = m4CharmPick(G, e); if (!v) return false;
      e.bc = { id: 'm4charm', n: a.n, t: 0, dur: a.cast, intr: 1, ab: a, tid: v.id }; e.swing = null; e.act = 'cast'; e.actT = 0; e.wind = a.cast; e.face = datan2(v.y - e.y, v.x - e.x);
      setIntrDuty(G, e); M.cc = { c: e.bc, e: e.id };
      ev(G, { k: 'm4charmCast', u: e.id, t: v.id, n: a.n, mine: G.intr && G.intr.who === 'player' ? 1 : 0 }); return true;
    }
    case 'elixir': {      // 不死药：离它远一点的巫像里挑一尊
      const W = G.stage.wu; if (!W || M.beam || M.dive) return false; const ok = [];
      W.forEach((q, i) => { if (len2(q[0] - e.x, q[1] - e.y) > 320) ok.push(i) }); if (!ok.length) return false;
      const i = ok[Math.floor(G.rnd() * ok.length)];
      M.beam = { e: e.id, i, x: W[i][0], y: W[i][1], t: a.t, dur: a.t, acc: 0, a, by: 0, blk: 0, leak: 0, held: 0 }; m4BeamPick(G);
      ev(G, { k: 'm4elixir', u: e.id, i, n: a.n }); return true;
    }
    case 'shackle': {     // 桎梏：锁两个人（不锁坦克、不锁正在挡药的；隔一次必锁玩家）
      if (M.chain || M.dive) return false; const by = M.beam ? M.beam.by : 0, pool = G.party.filter(p => p.alive && p !== G.tank && p.id !== by); if (pool.length < 2) return false;
      e.shN = (e.shN || 0) + 1; for (let i = 0; i < 2; i++) { const j = i + Math.floor(G.rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t }
      if (e.shN % 2 === 1 && P.alive && pool.indexOf(P) >= 2) pool[1] = P;
      const A = pool[0], B = pool[1], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, ux = B.x - A.x, uy = B.y - A.y, ul = len2(ux, uy) || 1, mid = { x: mx, y: my, r: 40 }; clampB(G, mid);      // 锁链一收，两人先被拽到一块儿（各离中点 30 码）
      M.chain = { e: e.id, a: A.id, b: B.id, t: a.t, dur: a.t, far: a.far, ok: 0, A: a, pull: .45, ga: { x: mid.x - ux / ul * 30, y: mid.y - uy / ul * 30 }, gb: { x: mid.x + ux / ul * 30, y: mid.y + uy / ul * 30 } };
      m4Hold(G, A, .45); m4Hold(G, B, .45);
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'm4shackle', u: e.id, ids: [pool[0].id, pool[1].id], n: a.n }); return true;
    }
    case 'dive': {        // 潜渊：钻进弱水（打不着、看不见），从被盯的人脚下冒出来
      if (M.dive || M.beam || M.chain) return false; const v = pickMarks(G, e, 1, 'dvN')[0]; if (!v) return false;
      const T = a.sink + a.t; M.dive = { e: e.id, v: v.id, x: v.x, y: v.y, ox: e.x, oy: e.y, el: 0, sunk: 0, a };
      addZone(G, { kind: 'circle', x: v.x, y: v.y, r: a.r, t: T, dmg: a.dmg * K, s: e.id, n: a.n, m4dive: 1 });
      e.down = T + .1; e.stun = T + .1; e.swing = null; e.bc = null; e.act = 'dive'; e.actT = 0;
      ev(G, { k: 'm4dive', u: e.id, t: v.id, x: v.x, y: v.y, n: a.n }); return true;
    }
  }
  return false;
}
/* 媚眼盯谁：站得离它远的（贴着它的近战被迷住立刻就被吸，没得救）；隔一次必盯玩家一次（玩家也得站得远）；都贴着它就盯最远的那个 */
function m4CharmPick(G, e) {
  const P = G.player, all = G.party.filter(p => p.alive && p !== G.tank); if (!all.length) return null; e.chN = (e.chN || 0) + 1;
  const far = all.filter(p => dist(p, e) - e.r > 150);
  if (!far.length) { let best = all[0]; for (const p of all) if (dist(p, e) > dist(best, e)) best = p; return best }
  if (e.chN % 2 === 1 && far.indexOf(P) >= 0) return P;
  return far[Math.floor(G.rnd() * far.length)];
}
/* —— 掠食：被叼的人挂在它爪子下（位置跟着它），每秒掉一点血；全队在时限内打掉它 need 的血它就松口、晕住、露破绽；没打够就从高处摔下来 —— */
function m4Grab(G, dt) {
  const M = G.m4, g = M.grab; if (!g) return; const e = G.byId[g.e], v = G.byId[g.v];
  if (!e || !e.alive || !v || !v.alive) { M.grab = null; if (v && v.alive) v.stun = Math.min(v.stun, .3); if (e && e.alive) { e.stun = 0; e.act = '' } return }
  { const dx = g.hx - e.x, dy = g.hy - e.y, d = len2(dx, dy); if (d > 1) { const st = Math.min(d, 300 * dt); e.x += dx / d * st; e.y += dy / d * st } }
  v.x = e.x; v.y = e.y - 6; v.mx = v.my = 0; v.stun = Math.max(v.stun, .2);      /* 地上那个身子藏在它身后，画面层另在它爪子底下画一个吊起来的（45_mech4.js） */
  g.acc += dt; if (g.acc >= 1) { g.acc -= 1; dealDmg(G, e, v, v.hpMax * g.a.hold, { raw: 1 }); if (!v.alive) { M.grab = null; e.stun = 0; e.act = ''; return } }
  if (g.hp0 - e.hp >= g.need) { M.grab = null; v.stun = .3; e.stun = g.a.stun; e.vulnT = g.a.stun; e.vulnK = g.a.vuln; e.act = 'stag'; e.actT = 0; e.swing = null; ev(G, { k: 'm4free', u: e.id, t: v.id, left: g.t }); return }
  g.t -= dt; if (g.t <= 0) { M.grab = null; e.stun = 0; e.act = ''; ev(G, { k: 'm4drop', u: e.id, t: v.id, x: v.x, y: v.y }); dealDmg(G, e, v, v.hpMax * g.a.drop, { raw: 1 }); if (v.alive) v.stun = 1.2 }
}
/* —— 角羽：落地的那一下是普通的红圈（G.zones 自己结算）；落地以后变成「羽刺」——也放在 G.zones 里（电脑躲红圈、不往红圈里走的老办法直接管用），
   只是它不会到点炸（t 给得很长，寿命 life 由这里管），谁踩上去谁挨一下、定身 1 秒，羽刺就碎了 —— */
function m4Quill(G, dt) {
  const M = G.m4;
  for (let i = M.fall.length - 1; i >= 0; i--) {
    const f = M.fall[i]; f.t -= dt; if (f.t > 0) continue; M.fall.splice(i, 1); const src = G.byId[f.s]; if (!src || !src.alive) continue;
    addZone(G, { kind: 'circle', x: f.x, y: f.y, r: f.a.r, t: 98, dmg: 0, s: f.s, n: '羽刺', spike: 1, life: f.a.life, step: f.a.step, ph: G.nid % 7 });
    let n = 0, old = null; for (const z of G.zones) if (z.spike) { n++; if (!old) old = z } if (n > f.a.max && old) G.zones.splice(G.zones.indexOf(old), 1);      // 地上最多插这么多根，多了最老的那根先碎
  }
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const z = G.zones[i]; if (!z.spike) continue; z.life -= dt; if (z.life <= 0) { G.zones.splice(i, 1); continue }
    for (const u of G.party) if (u.alive && !(M.grab && M.grab.v === u.id) && len2(u.x - z.x, u.y - z.y) <= z.r + u.r * .35) {      // 被叼在半空的不算踩
      G.zones.splice(i, 1); ev(G, { k: 'm4spike', t: u.id, x: z.x, y: z.y }); dealDmg(G, G.byId[z.s] || null, u, u.hpMax * z.step, { raw: 1, av: 1 }); if (u.alive) addBuff(u, 'root', 1); break;
    }
  }
}
/* —— 九尾幻身：幻象一挨打就炸（内核看它的 taken）；真身挨够 need 幻象就散；时候到了幻象各扑一个人 —— */
function m4Vanish(f) { f.alive = false; f.hp = 0; f.act = 'die'; f.actT = 0; f.combat = false; f.deadT = 0; f.mx = f.my = 0 }
function m4MirEnd(G, how) {      // how：0 静静散掉；1 找到真身了；2 时候到了，幻象扑人
  const M = G.m4, m = M && M.mir; if (!m) return; M.mir = null; const e = G.byId[m.e];
  for (const id of m.fakes) {
    const f = G.byId[id]; if (!f || !f.alive) continue;
    if (how === 2) { const pool = G.party.filter(p => p.alive); if (pool.length) { const t = pool[Math.floor(G.rnd() * pool.length)]; ev(G, { k: 'm4pounce', u: f.id, t: t.id, x: f.x, y: f.y }); dealDmg(G, e && e.alive ? e : null, t, t.hpMax * m.a.pounce, { raw: 1 }) } }
    m4Vanish(f);
  }
  if (how) ev(G, { k: how === 1 ? 'm4found' : 'm4mirEnd', u: m.e, pops: m.pops });
}
function m4Mirror(G, dt) {
  const M = G.m4, m = M.mir; if (!m) return; const e = G.byId[m.e]; if (!e || !e.alive) { m4MirEnd(G, 0); return }
  for (const id of m.fakes) {
    const f = G.byId[id]; if (!f || !f.alive) continue;
    if (f.taken > 0) {      // 打到幻象了：炸开，旁边的人疼，真身回一口血
      m.pops++; const P = G.player, hit = G.party.filter(p => p.alive && len2(p.x - f.x, p.y - f.y) <= m.a.r); let me = 0;
      for (const v of G.ev) if (v.k === 'dmg' && v.t === f.id && v.s === P.id) me = 1;      // 谁打的：看这一拍的伤害事件（只为了大字说「你」还是「有人」）
      ev(G, { k: 'm4pop', u: f.id, x: f.x, y: f.y, r: m.a.r, n: hit.length, me });
      for (const p of hit) dealDmg(G, e, p, p.hpMax * m.a.pop, { raw: 1 });
      const v = Math.min(e.hpMax - e.hp, Math.round(e.hpMax * m.a.heal)); if (v > 0) { e.hp += v; ev(G, { k: 'mheal', t: e.id, v }) }
      m4Vanish(f); continue;
    }
    f.m4bolt -= dt; if (f.m4bolt <= 0) {      // 隔一会儿朝人吐一团狐火（不疼，但一直挨着也受不了）
      f.m4bolt = m.a.iv + G.rnd() * .8; const pool = G.party.filter(p => p.alive);
      if (pool.length) { const t = pool[Math.floor(G.rnd() * pool.length)]; f.face = datan2(t.y - f.y, t.x - f.x); f.act = 'shoot'; f.actT = 0; addProj(G, f, t, 'vbolt', 520, { dmg: m.a.bolt * e.pow * e.dmgK }) }
    }
  }
  if (m.hp0 - e.hp >= m.need) { m4MirEnd(G, 1); return }
  m.t -= dt; if (m.t <= 0) m4MirEnd(G, 2);
}
/* —— 媚眼：读完了被盯的人就被迷住，慢慢走到它跟前被吸一口；有队友贴着他（46 码内）他就走不动，贴够 1 秒就醒 —— */
function m4Charm(G, dt) {
  const M = G.m4;
  if (M.cc) {
    const e = G.byId[M.cc.e], c = M.cc.c;
    if (!e || !e.alive) M.cc = null;
    else if (e.bc !== c) {      // 读条没了：读满了就是迷住了；没读满是被打断（或者晕了）
      M.cc = null; const v = G.byId[c.tid];
      if (c.t >= c.dur && v && v.alive) { M.charm = { e: e.id, v: v.id, t: c.ab.t, hold: 0, a: c.ab, by: 0 }; m4Hold(G, v, .2); ev(G, { k: 'm4charm', u: e.id, t: v.id }) }
      else ev(G, { k: 'm4charmBroke', u: e.id, t: c.tid });
    }
  }
  const ch = M.charm; if (!ch) return; const e = G.byId[ch.e], v = G.byId[ch.v];
  if (!e || !e.alive || !v || !v.alive) { if (v && v.alive) v.stun = 0; M.charm = null; return }
  m4Hold(G, v, .15);
  { const by = G.byId[ch.by]; if (!by || !by.alive || by.stun > 0) {      // 派一个人去拉：离得近的（坦克不去，治疗尽量不去）；开着自动时玩家也算
    let best = null, bd = 1e9; for (const q of G.party) if (q.alive && q !== v && q !== G.tank && q.stun <= 0 && (q.kind === 'bot' || G.auto)) { const d = dist(q, v) + (roleOf(q) === 'heal' ? 160 : 0); if (d < bd) { bd = d; best = q } }
    ch.by = best ? best.id : 0 } }
  let held = false; for (const p of G.party) if (p.alive && p !== v && p.stun <= 0 && len2(p.x - v.x, p.y - v.y) <= 46) { held = true; break }
  if (held) { ch.hold += dt; if (ch.hold >= ch.a.free) { v.stun = 0; M.charm = null; ev(G, { k: 'm4charmFree', t: v.id }); return } }
  else { const dx = e.x - v.x, dy = e.y - v.y, d = len2(dx, dy) || 1, st = Math.min(d, v.spd * ch.a.spd * dt); v.x += dx / d * st; v.y += dy / d * st; v.face = datan2(dy, dx); v.moving = 1; v.walk += st * .11; clampB(G, v) }
  if (dist(v, e) - e.r <= 24) {      // 走到跟前了：吸一口
    M.charm = null; ev(G, { k: 'm4drain', u: e.id, t: v.id }); dealDmg(G, e, v, v.hpMax * ch.a.drain, { raw: 1 });
    const hv = Math.min(e.hpMax - e.hp, Math.round(e.hpMax * ch.a.heal)); if (hv > 0) { e.hp += hv; ev(G, { k: 'mheal', t: e.id, v: hv }) } if (v.alive) v.stun = .6; return;
  }
  ch.t -= dt; if (ch.t <= 0) { v.stun = 0; M.charm = null; ev(G, { k: 'm4charmFree', t: v.id, late: 1 }) }
}
/* —— 不死药：药光从巫像照到猰貐身上；路上离巫像最近的那个人把它挡住（挡的人疼），没人挡它就回血 —— */
function m4BeamPick(G,skip=0) {      // 派谁去挡：远程输出优先，其次近战，治疗最后；坦克、被锁的、被迷的不派
  const M = G.m4, b = M.beam, e = G.byId[b.e]; if (!e) return; const ch = M.chain, mx = (b.x + e.x) / 2, my = (b.y + e.y) / 2; let best = null, bs = 1e9;
  for (const q of G.party) if (q.alive && q.id!==skip && q !== G.tank && q.stun <= 0 && (q.kind === 'bot' || G.auto) && !(ch && (ch.a === q.id || ch.b === q.id)) && !(M.charm && M.charm.v === q.id)) {
    const A = CLS[q.cls].auto, s = len2(q.x - mx, q.y - my) + (roleOf(q) === 'heal' ? 260 : A && A.melee ? 140 : 0); if (s < bs) { bs = s; best = q } }
  b.by = best ? best.id : 0;
}
function m4BeamBlocker(G, b, e) {
  const dx = e.x - b.x, dy = e.y - b.y, L = len2(dx, dy) || 1, cs = dx / L, sn = dy / L; let best = null, ba = 1e9;
  for (const u of G.party) if (u.alive) { const ux = u.x - b.x, uy = u.y - b.y, al = ux * cs + uy * sn, pe = Math.abs(-ux * sn + uy * cs); if (al > 24 && al < L - e.r * .5 && pe <= 14 + u.r && al < ba) { ba = al; best = u } }
  return best;
}
function m4BeamSpot(b, e) {      // 挡药站哪：药光上、离猰貐 110 码左右（远程还打得着它，又不贴脸挨扇形）
  const dx = b.x - e.x, dy = b.y - e.y, L = len2(dx, dy) || 1, k = Math.max(Math.min(e.r + 110, L - 50), Math.min(e.r + 40, L * .5)); return { x: e.x + dx / L * k, y: e.y + dy / L * k };
}
function m4Beam(G, dt) {
  const M = G.m4, b = M.beam; if (!b) return; const e = G.byId[b.e]; if (!e || !e.alive || e.down > 0) { M.beam = null; return }
  { const by = G.byId[b.by]; if (!by || !by.alive || by.stun > 0) { m4BeamPick(G); b.uncovered=0 } }
  const u = m4BeamBlocker(G, b, e); b.blk = u ? u.id : 0; b.t -= dt; b.acc += dt;
  b.uncovered=u?0:(b.uncovered||0)+dt;
  if(b.uncovered>=2){
    const old=b.by;
    m4BeamPick(G,old);
    if(!b.by)b.by=old;
    b.uncovered=0;
  }
  if (b.acc >= b.a.tick) {
    b.acc -= b.a.tick;
    if (u) { b.held++; dealDmg(G, e, u, u.hpMax * b.a.burn, { raw: 1 }); ev(G, { k: 'm4block', t: u.id }) }
    else {
      // 狂暴后队伍可能只剩坦克与治疗，不能无限灌药。前 290 秒完整保留挡药机制。
      b.leak++;
      const efficacy=e.enr ? clamp(1-(G.t-e.combatT-e.def.enrage)/50,.1,1) : 1;
      const v=Math.min(e.hpMax-e.hp,Math.round(e.hpMax*b.a.heal*efficacy));
      e.hp+=v;ev(G,{k:'m4leak',u:e.id,v});
    }
  }
  if (b.t <= 0) { M.beam = null; ev(G, { k: 'm4elixirEnd', u: e.id, leak: b.leak, held: b.held }) }
}
/* —— 桎梏：两人拉开到 far 以外站半秒，锁链就断；到时候还连着，两人各挨一下、晕住 —— */
function m4Chain(G, dt) {
  const M = G.m4, c = M.chain; if (!c) return; const a = G.byId[c.a], b = G.byId[c.b], e = G.byId[c.e];
  if (!a || !b || !a.alive || !b.alive || !e || !e.alive) { M.chain = null; ev(G, { k: 'm4shackleGone' }); return }
  if (c.pull > 0) {      // 正被拽过去：位置这里管，到了才能跑
    for (const [u, g] of [[a, c.ga], [b, c.gb]]) { const dx = g.x - u.x, dy = g.y - u.y, d = len2(dx, dy), st = Math.min(d, d / c.pull * dt * 1.6 + 2); if (d > .5) { u.x += dx / d * st; u.y += dy / d * st; clampB(G, u) } }
    c.pull -= dt; c.t -= dt; return;
  }
  if (dist(a, b) >= c.far) { c.ok += dt; if (c.ok >= .5) { M.chain = null; ev(G, { k: 'm4shackleOk', ids: [a.id, b.id], left: c.t }); return } } else c.ok = 0;
  c.t -= dt; if (c.t <= 0) { M.chain = null; ev(G, { k: 'm4shackleHit', ids: [a.id, b.id] }); for (const p of [a, b]) { dealDmg(G, e, p, p.hpMax * c.A.dmg, { raw: 1 }); if (p.alive) { p.stun = Math.max(p.stun, c.A.stun); if (p.cast) cancelCast(G, p) } } }
}
/* —— 潜渊：先沉下去（sink 秒，还看得见），然后换成看不见的画法、打不着（down），到点在被盯的人原来站的地方冒出来 —— */
function m4Dive(G, dt) {
  const M = G.m4, d = M.dive; if (!d) return; const e = G.byId[d.e]; if (!e || !e.alive) { M.dive = null; return }
  d.el += dt; if (!d.sunk && d.el >= d.a.sink) { d.sunk = 1; e.def = MOB.xg_sunk; ev(G, { k: 'm4sunk', u: e.id, x: e.x, y: e.y }) }
  if (d.el >= d.a.sink + d.a.t) {
    M.dive = null; e.def = MOB[e.mob]; e.x = e.px = d.x; e.y = e.py = d.y; clampB(G, e); e.down = 0; e.stun = .8; e.act = 'rise'; e.actT = 0;
    let n = 0; for (const p of G.party) if (p.alive && len2(p.x - d.x, p.y - d.y) <= d.a.r) n++;
    ev(G, { k: 'm4rise', u: e.id, x: d.x, y: d.y, r: d.a.r, n });
  }
}
/* 被锁住的往哪跑：离同伴 R 远的落脚点。先试正对着跑开，撞墙了就往两边偏；红圈里、首领脸上的不要 */
function m4Apart(G, u, o, R) {
  const base = datan2(u.y - o.y, u.x - o.x), B = G.boss; let best = null, bs = -1e9;
  for (const da of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6]) {
    const a = base + da, g = { x: o.x + dcos(a) * R, y: o.y + dsin(a) * R, r: u.r + 40 }; clampB(G, g);
    let s = len2(g.x - o.x, g.y - o.y) - Math.abs(da) * 25 - len2(g.x - u.x, g.y - u.y) * .15;
    for (const z of G.zones) if (z.team === 0 && z.kind !== 'soak' && inZone(z, g.x, g.y, 14)) s -= 300;
    if (B && B.alive && len2(g.x - B.x, g.y - B.y) < B.r + 90) s -= 150;
    if (s > bs) { bs = s; best = { x: g.x, y: g.y } }
  }
  return best;
}
/* 电脑队友（和开着自动的玩家）该干的活。返回 1 = 正在赶路；2 = 到位了站着打；0 = 没活 */
function mech4Duty(G, u) {
  const M = G.m4; if (!M) return 0; const ai = u.ai;
  const c = M.chain; if (c && (c.a === u.id || c.b === u.id)) {      // 锁在一起：往跟同伴相反的方向跑
    const o = G.byId[c.a === u.id ? c.b : c.a]; if (o && o.alive) { dutyHold(u); if (dist(u, o) >= c.far + 25) return dutyStand(G, u); const g = m4Apart(G, u, o, c.far + 70); moveTo(u, g.x, g.y, 6); return 1 }
  }
  const ch = M.charm; if (ch && ch.by === u.id) {      // 去把被迷住的人拉住
    const v = G.byId[ch.v]; if (v && v.alive) { dutyHold(u); if (dist(u, v) > 30) { moveTo(u, v.x, v.y, 18); return 1 } return 2 }
  }
  const b = M.beam; if (b && b.by === u.id) {      // 站到药光里挡住
    const e = G.byId[b.e]; if (e && e.alive) { const g = m4BeamSpot(b, e); dutyHold(u); u.target = e.id; if (len2(g.x - u.x, g.y - u.y) > 10) { moveTo(u, g.x, g.y, 4); return 1 } return dutyStand(G, u) }
  }
  const m = M.mir; if (m) {      // 幻身：先愣一下，然后打真身；远程和治疗走到够得着真身的地方；幻象旁边别放范围技
    const e = G.byId[m.e]; if (e && e.alive) m4NoAoe(G, u, m, e);
    if (e && e.alive && u !== G.tank) {
      u.target = e.id; if (ai.look && G.t < ai.look) { u.mx = u.my = 0; return 1 }
      const A = CLS[u.cls].auto; if (!(A && A.melee)) { const rg = roleOf(u) === 'heal' ? 300 : CLS[u.cls].rng - 40; if (dist(u, e) - e.r > rg) { moveTo(u, e.x, e.y, rg - 20); return 1 } return dutyStand(G, u) }
    }
  }
  return 0;
}
/* 幻身的时候电脑别把幻象一起打了：幻象离自己近就不放身边一圈的技能，离真身近就不放落在目标身上的范围技，穿透箭整段都不放（让这些技能一直差一点冷却，跟 dutyHold 一样） */
function m4NoAoe(G, u, m, e) {
  const near = (x, y, r) => m.fakes.some(id => { const f = G.byId[id]; return f && f.alive && len2(f.x - x, f.y - y) <= r + f.r + 20 }), hold = id => { if (u.sk.indexOf(id) >= 0 && !(u.cds[id] > .2)) u.cds[id] = .2 };
  if (near(u.x, u.y, 170)) for (const id of ['w_quake', 'm_ring', 'm_freeze', 'pl_ground']) hold(id);
  if (near(e.x, e.y, 230)) for (const id of ['h_rain', 'r_cloud', 'm_meteor', 'h_bomb', 'm_chain']) hold(id);
  hold('h_pierce');
}
/* 该打谁：幻身的时候只打真身。返回 null = 照平常的来 */
function mech4Target(G, u, tg, foes) {
  const M = G.m4; if (!M || !M.mir) return null; const e = G.byId[M.mir.e]; return e && e.alive ? e : null;
}

