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
     小怪的小样    ：gore / lanes / tether 照用（数小一点）；regrow（死了留一张蜕，没人踩就再爬出来）、bond（两只游在一起互相护着、回血）、inherit（死一个剩下的更凶）
   挂进旧流程的都是单独一行：mechTick 开头（mech7Tick）、mechDuty（mech7Duty）、botAI 挑目标（mech7Target）、mobReset（mech7Reset）、kill（mech7Down）、dealDmg（m7k：相柳的头护着身子、同源减伤），
   都先看 G.m7 / tg.m7k，别的副本碰都不碰。
   团本里电脑队友的装备跟玩家一个档次（m7Gear：按玩家身上看得见的六件的平均装等放大、缩小电脑的强度和血量），这样「要幽都狱的紫装」对整队都算数。
   内核的规矩照旧：随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2；别的副本 G.m7 是 null，这里一个随机数都不取。 */
const m7K = e => e.kind === 'boss' ? e.dmgK : 1;      // 机制伤害跟着首领的狂暴、承咒涨；小怪的不乘地图的 dmgK（不然小样也秒人）
const m7Big = M => !!(M.gore || M.chorus || M.sink);
/* —— 玩家的装等：身上看得见的六件（头、胸、手、腿、脚、武器）的平均，空着的算 0 —— */
function m7Il(G) { const eq = G.player && G.player.gear && G.player.gear.eq; if (!eq) return G.dg.gearIl; let s = 0; for (const k of ['weapon', 'head', 'chest', 'hands', 'legs', 'feet']) { const it = ITEM[eq[k]]; if (it) s += it.il } return s / 6 }
/* —— 电脑队友跟着玩家的装备档次：比 gearIl 每高一点强度多 3.9%、血量多 2.3%（一身幽都狱紫装比一身蓝装大约就差这么多）；中途换进来的人也补上 —— */
function m7Gear(G) {
  const M = G.m7, D = G.dg, il = clamp(M.il, D.gearIl - 8, D.gearIl + 12), kp = 1 + (il - D.gearIl) * .039, kh = 1 + (il - D.gearIl) * .023;
  for (const u of G.party) if (u !== G.player && u.m7g !== u.pow) { u.pow *= kp; const f = u.hpMax > 0 ? u.hp / u.hpMax : 1; u.hpMax = Math.round(u.hpMax * kh); u.hp = Math.round(u.hpMax * f); u.m7g = u.pow }
}
function m7Init(G) {
  const M = G.m7 = { us: [], gore: null, chorus: null, sink: null, sea: [], teth: [], stumps: [], il: m7Il(G) };
  ev(G, { k: 'm7gear', il: Math.round(M.il) });      // 进门告诉玩家：队友的装备跟着你
  m7Scan(G);
  for (const e of M.us) { const c = e.def.m7.find(a => a.k === 'council'); if (c && e.alive) m7Sibs(G, e, c) }      // 沉渊三祝：另两个祝先站到场地里
}
/* 新冒出来的怪（相柳的头、三祝、从蜕里爬出来的化蛇）也排进来 */
function m7Scan(G) { const M = G.m7; for (const e of G.units) if (e.team === 1 && e.def && e.def.m7 && !e.m7t && e.alive) { e.m7t = e.def.m7.filter(a => a.cd).map(a => ({ a, t: a.first || 0 })); M.us.push(e) } }
function m7Gone(e) { e.m7dd = 1; e.alive = false; e.hp = 0; e.combat = false; e.bc = null; e.swing = null; e.x = e.px = e.hx = 1e6; e.y = e.py = e.hy = 1e6 }      // 悄悄撤掉（团灭重来时换新的），不算打死
/* —— 三祝：另两个祝。挂在沉祝身上（sumBy），一起进结界、一起开打 —— */
function m7Sibs(G, e, c) {
  const A = e.arena; if (!A) return; e.m7c = { c, sibs: [] };
  for (const [m, fx, fy] of c.sib) { const s = mkMob(G, m, e.lv, A.x + fx * A.r, A.y + fy * A.r, { sumBy: e.id, pack: e.pack }); s.arena = A; s.aggro = 120; s.m7main = e.id; e.m7c.sibs.push(s.id) }
  m7Scan(G);
}
const m7Council = (G, e) => e.m7c ? [e].concat(e.m7c.sibs.map(id => G.byId[id]).filter(Boolean)) : null;
const m7Live = u => u && u.alive && !u.m7down;
function mech7Reset(G, e) {      // 脱战（多半是团灭）：机制全清，招从头倒数；三祝换一套新的、相柳的头缩回去
  const M = G.m7; if (!M) return;
  if (e.m7main || (e.sumBy && e.def === MOB.tq_shou)) { e.m7dd = 1; return }      // 跟班先别管：沉祝、相柳那边一起换
  if (M.gore && M.gore.s === e.id) M.gore = null; if (M.chorus && M.chorus.s === e.id) M.chorus = null; if (M.sink && M.sink.s === e.id) M.sink = null; if (e.def.m7.some(a => a.k === 'collapse')) { M.sea.length = 0; e.m7ci = 0 }
  M.teth = M.teth.filter(T => T.s !== e.id); M.stumps = M.stumps.filter(S => S.s !== e.id);
  if (e.m7t) e.m7t = e.def.m7.filter(a => a.cd).map(a => ({ a, t: a.first || 0 }));
  if (e.m7h) { for (const s of e.m7h.slots) { const h = G.byId[s.id]; if (h && h.alive) m7Gone(h) } e.m7h = null; e.m7k = 0 }
  if (e.m7c) { for (const id of e.m7c.sibs) { const s = G.byId[id]; if (s && !s.m7dd) m7Gone(s); else if (s) { s.x = s.px = s.hx = 1e6; s.y = s.py = s.hy = 1e6 } } e.down = 0; e.m7down = 0; e.def = MOB[e.mob]; e.m7k = 0; e.m7link = 0; m7Sibs(G, e, e.m7c.c) }
}
/* —— 三祝里沉祝先倒了：沉进水里（打不着、不动），等另两个也倒了才真死；它的咒交给剩下的（挂在 kill 里，返回 true 就先不死） —— */
function mech7Down(G, e) {
  if (!e.m7c || e.m7down || e.reset) return false; const L = m7Council(G, e).filter(u => u !== e && m7Live(u)); if (!L.length) return false;
  e.hp = 1; e.down = 1e9; e.m7down = 1; e.stun = 1e9; e.bc = null; e.swing = null; e.act = 'stag'; e.actT = 0; e.m7k = 0; e.m7link = 0;
  e.def = Object.assign({}, e.def, { art: e.def.art.slice(0, 3).concat(['opacity(.35) saturate(.3) brightness(.8)']) });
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
  m7Gear(G);
  for (const e of M.us) {
    if (!e.alive) { if (!e.m7dd) m7Died(G, e); continue }
    if (e.m7c && e.combat && !e.reset) m7Bond(G, m7Council(G, e).filter(m7Live), e.m7c.c, 1);      // 沉祝沉下去了也照样算另两个
    if (!e.combat || e.reset || e.m7down) continue;
    if (e.enr && e.kind === 'boss') { e.m7enr = (e.m7enr || 0) + dt; if (e.m7enr >= 1.5) { e.m7enr -= 1.5; ev(G, { k: 'm7enrage', u: e.id }); for (const p of G.party) if (p.alive && !(p.swal > 0)) { dealDmg(G, e, p, p.hpMax * .3, { raw: 1 }); if (G.state !== 'play') return } } }      // 狂暴以后：每 1.5 秒全团掉三成——几秒内打不死就是团灭（装备够不够在这儿见分晓）
    const ram = e.def.m7.find(a => a.k === 'rampage'), fast = ram && e.hp < e.hpMax * ram.at ? ram.cdK : 1;
    for (const s of e.m7t) s.t -= dt / fast;
    const hd = e.def.m7.find(a => a.k === 'heads'); if (hd) m7Heads(G, e, hd, dt);
    const cl = e.def.m7.find(a => a.k === 'collapse'); if (cl && !M.sink && (e.m7ci || 0) < cl.at.length && e.hp < e.hpMax * cl.at[e.m7ci || 0]) { e.m7ci = (e.m7ci || 0) + 1; m7Sink(G, e, cl) }
    if (e.stun > 0 || e.bc || e.swing || e.lock > 0) continue;
    for (const s of e.m7t) if (s.t <= 0 && m7Fire(G, e, s.a)) { s.t = s.a.cd + G.rnd() * 2; e.lock = 1; break }
  }
  { const packs = {}; for (const e of M.us) { if (!e.alive || !e.combat) continue; const b = e.def.m7.find(a => a.k === 'bond'); if (b) (packs[e.pack] || (packs[e.pack] = { b, L: [] })).L.push(e) } for (const k in packs) m7Bond(G, packs[k].L, packs[k].b, 0) }
  m7Gore(G, dt); m7SinkTick(G, dt); m7Teth(G, dt); m7Chorus(G, dt); m7Stumps(G, dt); m7Moves(G, dt);
}
/* 一只带 m7 的怪倒了：相柳的头留断颈、化蛇留蜕、祝从和三祝承咒 */
function m7Died(G, e) {
  e.m7dd = 1; const M = G.m7;
  const rg = e.def.m7.find(a => a.k === 'regrow'); if (rg) { M.stumps.push({ s: 0, mob: e.mob, lv: e.lv, pack: e.pack, x: e.x, y: e.y, t: rg.t, dur: rg.t, need: rg.seal, p: 0, r: rg.r, back: rg.back, by: 0, kind: 'slough', pk: e.pk, pkOff: e.pkOff }); ev(G, { k: 'm7slough', x: e.x, y: e.y }) }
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
        addZone(G, { kind: 'line', x: cx + dcos(an) * R0, y: cy + dsin(an) * R0, a: dir, len: R0 * 1.25, w: a.w, t: a.warn, dmg: a.dmg * e.pow * m7K(e), stun: a.stun || 0, s: e.id, n: a.n, m7: 1 }) }
      e.bc = { id: 'm7lanes', n: a.n, t: 0, dur: .9, intr: 0, hard: 1 }; go('cast', 'm7lanes'); ev(G, { k: 'm7lanes', u: e.id, n: a.n, boss: e.kind === 'boss' ? 1 : 0 }); return true;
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
function m7Far(G, e, a) { let t = null, bd = -1; for (const p of G.party) if (p.alive && !(p.swal > 0)) { const d = dist(p, e); if ((!a.max || d < a.max) && d > bd) { bd = d; t = p } } return t }
function m7GoreIn(R, p, er) { const dx = R.tx - R.x0, dy = R.ty - R.y0, L = len2(dx, dy) || 1, ux = dx / L, uy = dy / L, px = p.x - R.x0, py = p.y - R.y0, al = px * ux + py * uy, off = Math.abs(px * uy - py * ux); return al > er * .4 && al < L - p.r && off < R.a.w / 2 + p.r }
function m7Gore(G, dt) {
  const M = G.m7, R = M.gore; if (!R) return; const e = G.byId[R.s]; if (!e || !e.alive || e.reset || e.m7down) { M.gore = null; return }
  if (R.go) { const g = R.go; g.t += dt; const f = Math.min(1, g.t / g.dur); e.x = lerp(g.x0, g.x1, f); e.y = lerp(g.y0, g.y1, f); clampB(G, e); if (f >= 1) { e.bc = null; e.act = ''; M.gore = null } return }
  const t = m7Far(G, e, R.a); if (t) { R.id = t.id; R.tx = t.x; R.ty = t.y } R.x0 = e.x; R.y0 = e.y; e.face = datan2(R.ty - e.y, R.tx - e.x);
  R.warn -= dt; if (R.warn > 0) return; if (!t) { M.gore = null; return }
  const tk = isTank(G, t), ins = G.party.filter(p => p.alive && p !== t && !(p.swal > 0) && m7GoreIn(R, p, e.r));
  ev(G, { k: 'm7goreHit', u: e.id, t: t.id, tank: tk ? 1 : 0, n: ins.length, x0: R.x0, y0: R.y0, x1: R.tx, y1: R.ty, w: R.a.w, still: R.a.still ? 1 : 0, boss: e.kind === 'boss' ? 1 : 0 });
  if (!tk) ev(G, { k: 'm7hit', t: t.id, w: 'gore' }); dealDmg(G, e, t, t.hpMax * (tk ? R.a.tank : R.a.hit) * m7K(e), { raw: 1 }); if (G.state !== 'play') { M.gore = null; return }
  for (const p of ins) { ev(G, { k: 'm7hit', t: p.id, w: 'gorePath' }); dealDmg(G, e, p, p.hpMax * R.a.path * m7K(e), { raw: 1 }); if (G.state !== 'play') { M.gore = null; return } }
  if (R.a.still) { M.gore = null; return }
  const dx = R.tx - R.x0, dy = R.ty - R.y0, L = len2(dx, dy) || 1, back = Math.min(L, e.r * .8); R.go = { t: 0, dur: clamp(L / 1500, .15, .5), x0: e.x, y0: e.y, x1: R.tx - dx / L * back, y1: R.ty - dy / L * back }; e.act = 'charge'; e.actT = 0;
}
/* —— 坠海：场地（首领场地的圆，按东南西北分四块）塌一块，预警 5 秒；塌了的那块是海，谁都站不上去（正中 r0 以内永远不塌） —— */
function m7Arena(G, e) { const A = e.arena || (G.seal ? { x: G.seal.x, y: G.seal.y, r: G.seal.r } : null); return A ? { cx: A.x, cy: A.y, r: A.r } : null }
const m7InSec = (S, x, y, m) => { const d = len2(x - S.cx, y - S.cy); return d >= S.r0 - (m || 0) && d <= S.r + 60 && Math.abs(angDiff(S.a, datan2(y - S.cy, x - S.cx))) <= S.half + (m || 0) / Math.max(40, d) };
const m7InSea = (M, x, y, m) => M.sea.some(S => m7InSec(S, x, y, m));
function m7Sink(G, e, a) {
  const M = G.m7, A = m7Arena(G, e); if (!A) return; let best = -1, bn = 1e9;
  for (let k = 0; k < 4; k++) { const an = k * PI / 2; if (M.sea.some(S => Math.abs(angDiff(S.a, an)) < .1)) continue; let n = G.rnd() * .5; for (const p of G.party) if (p.alive && m7InSec({ cx: A.cx, cy: A.cy, a: an, half: PI / 4, r0: a.r0, r: A.r }, p.x, p.y, 0)) n++; if (n < bn) { bn = n; best = k } }
  if (best < 0) return; M.sink = { s: e.id, cx: A.cx, cy: A.cy, a: best * PI / 2, half: PI / 4, r0: a.r0, r: A.r, t: a.warn, dur: a.warn, ab: a };
  e.act = 'raise'; e.actT = 0; e.actId = 'm7sink'; for (const p of G.party) p.ai.m7r = G.t + .2 + G.rnd() * .5; ev(G, { k: 'm7sink', u: e.id, n: a.n, t: a.warn, a: M.sink.a });
}
function m7SinkTick(G, dt) {
  const M = G.m7, S = M.sink; if (!S) return; const e = G.byId[S.s]; if (!e || !e.alive || e.reset) { M.sink = null; return }
  S.t -= dt; if (S.t > 0) return; M.sink = null; M.sea.push(S); let n = 0;
  for (const p of G.party) if (p.alive && m7InSec(S, p.x, p.y, 0)) { n++; ev(G, { k: 'm7hit', t: p.id, w: 'sea' }); p.stun = Math.max(p.stun, S.ab.stun); cancelCast(G, p); dealDmg(G, e, p, p.hpMax * S.ab.pct * m7K(e), { raw: 1 }); if (G.state !== 'play') return }
  ev(G, { k: 'm7sunk', u: e.id, n, a: S.a });
}
/* 塌了的海里站不住：人和怪都推到最近的岸上（往正中退，或者往旁边那块挪，挑近的） */
function m7SeaOut(S, u, m) {
  const dx = u.x - S.cx, dy = u.y - S.cy, d = len2(dx, dy) || 1, an = datan2(dy, dx), df = angDiff(S.a, an), rad = d - (S.r0 - m), side = d * (S.half - Math.abs(df)) + m;
  if (rad <= side) { const k = (S.r0 - m) / d; return { x: S.cx + dx * k, y: S.cy + dy * k } }
  const na = S.a + (df >= 0 ? 1 : -1) * (S.half + m / d); return { x: S.cx + dcos(na) * d, y: S.cy + dsin(na) * d };
}
function m7Moves(G, dt) {
  const M = G.m7; if (!M.sea.length) return; M.sea = M.sea.filter(S => { const e = G.byId[S.s]; return e && e.alive && e.combat && !e.reset }); if (!M.sea.length) return;      // 打完（或团灭）海就退了，不然挡着去下一个区域的门
  for (const u of G.units) if (u.alive && (u.team === 0 || u.def && (u.def.boss || u.sumBy))) for (const S of M.sea) if (m7InSec(S, u.x, u.y, 0)) { const g = m7SeaOut(S, u, u.r * .5 + 2); u.x = g.x; u.y = g.y }
}
/* —— 羽缚 / 沉锁：到点量两个人隔多远 —— */
function m7Teth(G, dt) {
  const M = G.m7; if (!M.teth.length) return;
  for (let i = M.teth.length - 1; i >= 0; i--) {
    const T = M.teth[i], A = G.byId[T.a], B = G.byId[T.b], e = G.byId[T.s]; if (!A || !B || !A.alive || !B.alive || !e || !e.alive || e.reset) { M.teth.splice(i, 1); continue }
    T.t -= dt; if (T.t > 0) continue; M.teth.splice(i, 1); const d = dist(A, B), ok = T.mode === 'near' ? d <= T.ab.near : d >= T.ab.far;
    ev(G, { k: ok ? 'm7tethOk' : 'm7tethHit', u: e.id, a: A.id, b: B.id, mode: T.mode });
    if (!ok) for (const p of [A, B]) { ev(G, { k: 'm7hit', t: p.id, w: 'teth' }); p.stun = Math.max(p.stun, T.ab.stun); cancelCast(G, p); dealDmg(G, e, p, p.hpMax * T.ab.pct * m7K(e), { raw: 1 }); if (G.state !== 'play') return }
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
function m7Sealer(G, S) {
  const M = G.m7; let best = null, bd = 1e9;
  for (const q of G.party) if (q.alive && !isTank(G, q) && (q.kind === 'bot' || G.auto) && !M.stumps.some(o => o !== S && o.by === q.id)) { const d = dist(q, S) + (roleOf(q) === 'heal' ? 400 : 0) + (M.teth.some(T => T.a === q.id || T.b === q.id) ? 600 : 0); if (d < bd) { bd = d; best = q } }
  return best;
}
function m7Stumps(G, dt) {
  const M = G.m7; if (!M.stumps.length) return;
  for (let i = M.stumps.length - 1; i >= 0; i--) {
    const S = M.stumps[i], B = S.s ? G.byId[S.s] : null; if (S.s && (!B || !B.alive || B.reset)) { M.stumps.splice(i, 1); continue }
    const by = G.byId[S.by]; if (!by || !by.alive) { const q = m7Sealer(G, S); S.by = q ? q.id : 0 }
    const on = G.party.filter(p => p.alive && len2(p.x - S.x, p.y - S.y) <= S.r + p.r * .5);
    if (on.length) { S.p += dt; if (S.blood) { S.acc += dt; if (S.acc >= .5) { S.acc -= .5; for (const p of on) { dealDmg(G, B, p, p.hpMax * S.blood * .5, { raw: 1 }); if (G.state !== 'play') return } } }
      if (S.p >= S.need) { M.stumps.splice(i, 1); if (B) B.m7h.slots[S.slot].burnt = G.t + 45; ev(G, { k: 'm7sealOk', x: S.x, y: S.y, kind: S.kind, by: on[0].id }); continue } }
    S.t -= dt; if (S.t > 0) continue; M.stumps.splice(i, 1);
    if (S.kind === 'neck') { if (!B || !B.m7h) continue; const a = B.m7h.a; let n = m7HeadN(G, B), got = 0; if (n < a.max) { m7Head(G, B, S.slot); n++; got++ } if (n < a.max) { const j = m7FreeSlot(G, B, S.slot); if (j >= 0) { m7Head(G, B, j); got++ } } ev(G, { k: 'm7regrow', u: B.id, x: S.x, y: S.y, n: got }) }
    else { const e = mkMob(G, S.mob, S.lv, S.x, S.y, { hpK: G.map ? G.map.hpK : 1, dmgK: G.map ? G.map.dmgK : 1, pack: S.pack }); e.hp = Math.round(e.hpMax * S.back); e.pk = S.pk; e.pkOff = S.pkOff; m7Scan(G); let t = null, bd = 1e9; for (const p of G.party) if (p.alive) { const d = dist(p, e); if (d < bd) { bd = d; t = p } } if (t) engage(G, e, t); ev(G, { k: 'm7revive', x: S.x, y: S.y, u: e.id }) }
  }
}
/* —— 九首齐啸：全团掉「头数 × pct」（一个头都没有也吼一声，算 0.3 个） —— */
function m7Chorus(G, dt) {
  const M = G.m7, S = M.chorus; if (!S) return; const e = G.byId[S.s]; if (!e || !e.alive || e.reset) { M.chorus = null; return }
  S.warn -= dt; if (S.warn > 0) return; M.chorus = null; const h = m7HeadN(G, e), k = S.a.pct * Math.max(.3, h) * m7K(e);
  ev(G, { k: 'm7chorusHit', u: e.id, h }); for (const p of G.party) if (p.alive && !(p.swal > 0)) { dealDmg(G, e, p, p.hpMax * k, { raw: 1 }); if (G.state !== 'play') return }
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
  /* 羽缚 / 沉锁：金线两个人往中间靠（抵角的时候别靠到冲的路上）；青线离首领远的那个往外走到够远 */
  const pt = m7Partner(M, u); if (pt && !late) { const [T, oid] = pt, o = G.byId[oid];
    if (o && o.alive) { const d = dist(u, o);
      if (T.mode === 'near') { if (d <= T.ab.near * .55) { dutyHold(u); u.mx = u.my = 0; return 2 } const g = { x: (u.x + o.x) / 2, y: (u.y + o.y) / 2, r: u.r }; clampB(G, g); if (m7InSea(M, g.x, g.y, u.r)) { g.x = o.x; g.y = o.y } dutyHold(u); moveTo(u, g.x, g.y, 4); return 1 }
      const e = G.byId[T.s], du = e ? dist(u, e) : 0, dO = e ? dist(o, e) : 0; if (du < dO || (du === dO && u.id < o.id)) return 0;
      if (d >= T.ab.far + 25) { dutyHold(u); u.mx = u.my = 0; return 2 }
      const F = fightBox(G), q = { x: 0, y: 0, r: u.r }; let best = null, bs = 1e9; for (let i = 0; i < 20; i++) { const an = i * TAU / 20; q.x = o.x + dcos(an) * (T.ab.far + 70); q.y = o.y + dsin(an) * (T.ab.far + 70); if (!inBox(F, q.x, q.y, u.r + 20) || m7InSea(M, q.x, q.y, u.r + 20)) continue; const sc = len2(q.x - u.x, q.y - u.y); if (sc < bs) { bs = sc; best = { x: q.x, y: q.y } } }
      if (best) { dutyHold(u); moveTo(u, best.x, best.y, 6); return 1 } } }
  /* 抵角：派去接的坦克跑到离它最远的地方（正拉着三祝的不挪）；别人别比他远、别站在它和他中间 */
  const R = M.gore, ge = R && !R.go && G.byId[R.s], cat = R && G.byId[R.c]; if (ge && cat && cat.alive && !late) {
    if (u === cat && !m7Holding(G, u)) { const F = fightBox(G); let g; if (F.r) { const dx = F.cx - ge.x, dy = F.cy - ge.y, l = len2(dx, dy); const ux = l > 30 ? dx / l : (u.x - ge.x) / (dist(u, ge) || 1), uy = l > 30 ? dy / l : (u.y - ge.y) / (dist(u, ge) || 1); g = { x: F.cx + ux * (F.r - 40), y: F.cy + uy * (F.r - 40), r: u.r } } else { const l = dist(u, ge) || 1; g = { x: ge.x + (u.x - ge.x) / l * 460, y: ge.y + (u.y - ge.y) / l * 460, r: u.r } }
      clampB(G, g); if (!m7InSea(M, g.x, g.y, u.r)) { dutyHold(u); return moveTo(u, g.x, g.y, 10) ? 2 : 1 } }
    else if (u !== cat && u.id !== ge.target) { const dc = dist(cat, ge), du = dist(u, ge);
      if (du > dc - 70) { const k = Math.max(ge.r + 40, dc - 140) / (du || 1), g = { x: ge.x + (u.x - ge.x) * k, y: ge.y + (u.y - ge.y) * k, r: u.r }; clampB(G, g); dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 }
      const L = { x0: ge.x, y0: ge.y, tx: cat.x, ty: cat.y, a: R.a }; if (m7GoreIn(L, u, ge.r)) { const dx = cat.x - ge.x, dy = cat.y - ge.y, l = len2(dx, dy) || 1, sg = ((u.x - ge.x) * dy - (u.y - ge.y) * dx) > 0 ? 1 : -1, g = { x: u.x + dy / l * 90 * sg, y: u.y - dx / l * 90 * sg, r: u.r }; clampB(G, g); dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 } } }
  /* 断颈、蜕：派到我了就去站着 */
  for (const S of M.stumps) if (S.by === u.id) { dutyHold(u); return moveTo(u, S.x, S.y, Math.max(8, S.r * .45)) ? 2 : 1 }
  /* 三祝：两个坦克把两个祝拉到场地两头（沉祝往西、腥祝往东），潮祝站在北边的石台上不动 */
  if (tank) { const B = G.boss, main = B && (B.m7c ? B : G.byId[B.m7main]); if (main && main.m7c) { const A = main.arena, L = m7Council(G, main), mob = L.filter(q => m7Live(q) && q.combat && q.def.spd > 0), o = G.tanks.find(q => q !== u && q.alive);
      if (mob.length === 2 && o && mob.every(q => q.target === o.id)) { const w = mob.find(q => q.mob === 'tq_xing') || mob[1];      // 两个祝都在另一个坦克身上：嘲讽腥祝拉走
        if (!hasBuff(w, 'taunt')) { u.target = w.id; dutyHold(u); if (dist(u, w) - w.r > 320) { moveTo(u, w.x, w.y, w.r + 40); return 1 } castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt') } }
      const mine = L.find(q => m7Live(q) && q.target === u.id && q.def.spd > 0);
      if (mine) { const west = mine === main, g = { x: A.x + (west ? -.6 : .6) * A.r, y: A.y + .12 * A.r, r: u.r }; dutyHold(u); return moveTo(u, g.x, g.y, 14) ? 2 : 1 } } }
  /* 三祝：打站着不动的潮祝时，远程站在它朝场子正中那一边、三百码上下（不然老想绕到它背后——背后是场边，来回挪着读不了条）；治疗站在正中 */
  if (!tank) { const B = G.boss, main = B && (B.m7c ? B : G.byId[B.m7main]), A = main && main.m7c && main.arena, tg = G.byId[u.target], CA = CLS[u.cls].auto;
    if (A && tg && tg.alive && (roleOf(u) === 'heal' || (tg.def.spd === 0 && tg.m7main && !(CA && CA.melee)))) { const heal = roleOf(u) === 'heal', o = heal ? { x: A.x, y: A.y } : tg, dx = A.x - tg.x, dy = A.y - tg.y, l = len2(dx, dy) || 1, an = datan2(dy, dx) + (ai.slot || 0) * .55, rr = heal ? 70 : Math.min(300, CLS[u.cls].rng - 60), g = { x: o.x + (heal ? dcos(an + PI) : dcos(an)) * rr, y: o.y + (heal ? dsin(an + PI) : dsin(an)) * rr, r: u.r };
      clampB(G, g); if (len2(g.x - u.x, g.y - u.y) > 30) { moveTo(u, g.x, g.y, 10); return 1 } return 2 } }
  return 0;
}
const m7Holding = (G, u) => { const B = G.boss, main = B && (B.m7c ? B : G.byId[B.m7main]); return !!(main && main.m7c && m7Council(G, main).some(q => m7Live(q) && q.def.spd > 0 && q.target === u.id)) };
/* —— 挑目标：三祝按「潮祝 → 腥祝 → 沉祝」打（坦克各拉各的）；相柳先砍头 —— */
function mech7Target(G, u, tg, foes) {
  const M = G.m7, tank = isTank(G, u), B = G.boss; if (!B) return null;
  const main = B.m7c ? B : B.m7main ? G.byId[B.m7main] : null;
  if (main && main.m7c) { const L = m7Council(G, main), by = m => L.find(q => q.mob === m && m7Live(q) && q.combat);
    if (tank) return u === G.tank ? by('tq_chen') || by('tq_xing') || by('tq_chao') : by('tq_xing') || by('tq_chen') || by('tq_chao');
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
  anSet('tq_bingfeng', { atk: '顶角' }); anSet('tq_jufu', { atk: '抡臂', 掷木: '投掷' }); anSet('tq_min', { atk: '啄' }); anSet('tq_manman', { atk: '啄' }); anSet('tq_hui', { atk: '扑咬' }); anSet('tq_xixi', { atk: '扑咬' });
}
