/* ---------- 首领的机制（七）：第二个十人团本「天倾墟」（帮手「寅」） ----------
   一个团本是一条教学曲线：前两个首领各教两样，第三个教「先砍头、封断颈」，第四个（议会战）把前面学的三样叠在一起，再加「拉开」和「击杀顺序」。
     拦角 gore     ：盯上离它最远的人（不盯坦克），低头要冲——线里的人一起分摊（人越多每人越少，一个人挨就是死）。still：不冲过去，只是一股水（潮祝的逆潮）
     慑目 gaze     ：瞪一眼——读条完了脸朝着它的人被吓跑几秒、挨一下。正在挨它打的那个人不怕
     扶摇 gust     ：扇翅膀——所有人被从它身上往外吹；撞上首领场地的结界多挨一下、晕一下。贴到它跟前就撞不上
     羽缚 tether   ：两个人连上一根线：near（金线「比翼」/ 沉锁）要靠到一起，far（青线「分飞」）要离远；没做到两人各挨一下、晕一下
     九首 heads    ：相柳身边长着几个头（单独的怪）；头越多它挨的伤害越少、齐啸越疼。砍掉一个头留一截断颈：有人站上去封住，不封过一会儿长出两个
     九首齐啸 chorus：读条，全团掉「头数 × 几成」的血
     议会 council  ：沉渊三祝——另两个祝开打时跟着上；两个祝靠得近就「同源」（减伤、回血）；死了一个，剩下的接过它的咒、更凶（承咒）；沉祝先倒了就沉进水里等另两个
     小怪的小样    ：gore / gaze / gust / tether 照用（数小一点）；regrow（死了留一张蜕，没人踩就再爬出来）、bond（两只游在一起互相回血）、inherit（死一个剩下的更凶）
   挂进旧流程的都是单独一行：mechTick 开头（mech7Tick）、mechDuty（mech7Duty）、botAI 挑目标（mech7Target）、mobReset（mech7Reset）、kill（mech7Down）、dealDmg（m7k：相柳的头护着身子、同源减伤），
   都先看 G.m7 / tg.m7k，别的副本碰都不碰。
   团本里电脑队友的装备跟玩家一个档次（m7Gear：按玩家身上看得见的六件的平均装等放大、缩小电脑的强度和血量），这样「要幽都狱的紫装」对整队都算数。
   内核的规矩照旧：随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2；别的副本 G.m7 是 null，这里一个随机数都不取。 */
const m7K = e => e.kind === 'boss' ? e.dmgK : 1;      // 机制伤害跟着首领的狂暴、承咒涨；小怪的不乘地图的 dmgK（不然小样也秒人）
const m7Big = M => !!(M.gore || M.gaze || M.gust || M.chorus);
/* —— 玩家的装等：身上看得见的六件（头、胸、手、腿、脚、武器）的平均，空着的算 0 —— */
function m7Il(G) { const eq = G.player && G.player.gear && G.player.gear.eq; if (!eq) return G.dg.gearIl; let s = 0; for (const k of ['weapon', 'head', 'chest', 'hands', 'legs', 'feet']) { const it = ITEM[eq[k]]; if (it) s += it.il } return s / 6 }
/* —— 电脑队友跟着玩家的装备档次：比 gearIl 每高一点强度多 3.9%、血量多 2.3%（一身幽都狱紫装比一身蓝装大约就差这么多）；中途换进来的人也补上 —— */
function m7Gear(G) {
  const M = G.m7, D = G.dg, il = clamp(M.il, D.gearIl - 8, D.gearIl + 12), kp = 1 + (il - D.gearIl) * .039, kh = 1 + (il - D.gearIl) * .023;
  for (const u of G.party) if (u !== G.player && u.m7g !== u.pow) { u.pow *= kp; const f = u.hpMax > 0 ? u.hp / u.hpMax : 1; u.hpMax = Math.round(u.hpMax * kh); u.hp = Math.round(u.hpMax * f); u.m7g = u.pow }
}
function m7Init(G) {
  const M = G.m7 = { us: [], gore: null, gaze: null, gust: null, chorus: null, teth: [], stumps: [], il: m7Il(G) };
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
  if (M.gore && M.gore.s === e.id) M.gore = null; if (M.gaze && M.gaze.s === e.id) M.gaze = null; if (M.gust && M.gust.s === e.id) M.gust = null; if (M.chorus && M.chorus.s === e.id) M.chorus = null;
  M.teth = M.teth.filter(T => T.s !== e.id); M.stumps = M.stumps.filter(S => S.s !== e.id);
  if (e.m7t) e.m7t = e.def.m7.filter(a => a.cd).map(a => ({ a, t: a.first || 0 }));
  if (e.kind === 'boss') for (const p of G.party) { p.m7fear = null; p.m7push = null }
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
    if (e.stun > 0 || e.bc || e.swing || e.lock > 0) continue;
    for (const s of e.m7t) if (s.t <= 0 && m7Fire(G, e, s.a)) { s.t = s.a.cd + G.rnd() * 2; e.lock = 1; break }
  }
  { const packs = {}; for (const e of M.us) { if (!e.alive || !e.combat) continue; const b = e.def.m7.find(a => a.k === 'bond'); if (b) (packs[e.pack] || (packs[e.pack] = { b, L: [] })).L.push(e) } for (const k in packs) m7Bond(G, packs[k].L, packs[k].b, 0) }
  m7Gore(G, dt); m7Gaze(G, dt); m7Gust(G, dt); m7Teth(G, dt); m7Chorus(G, dt); m7Stumps(G, dt); m7Moves(G, dt);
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
    case 'gore': {
      if (m7Big(M)) return false; let t = null, bd = -1;
      for (const p of G.party) if (p.alive && !isTank(G, p) && !(p.swal > 0) && !p.m7fear) { const d = dist(p, e); if ((!a.max || d < a.max) && d > bd) { bd = d; t = p } }
      if (!t) return false;
      M.gore = { s: e.id, id: t.id, warn: a.warn, dur: a.warn, a, x0: e.x, y0: e.y, tx: t.x, ty: t.y, go: null };
      e.bc = { id: 'm7gore', n: a.n, t: 0, dur: a.warn + (a.still ? .15 : .7), intr: 0, hard: 1 }; go('cast', 'm7gore');
      ev(G, { k: 'm7gore', u: e.id, t: t.id, n: a.n, warn: a.warn, boss: e.kind === 'boss' ? 1 : 0, still: a.still ? 1 : 0 }); return true;
    }
    case 'gaze': {
      if (m7Big(M)) return false; M.gaze = { s: e.id, warn: a.warn, dur: a.warn, a };
      e.bc = { id: 'm7gaze', n: a.n, t: 0, dur: a.warn + .2, intr: 0, hard: 1 }; go('cast', 'm7gaze');
      for (const p of G.party) p.ai.m7r = G.t + .2 + G.rnd() * .5;
      ev(G, { k: 'm7gaze', u: e.id, n: a.n, warn: a.warn, boss: e.kind === 'boss' ? 1 : 0 }); return true;
    }
    case 'gust': {
      if (m7Big(M) || M.teth.some(T => T.mode === 'far')) return false; M.gust = { s: e.id, warn: a.warn, dur: a.warn, a };
      e.bc = { id: 'm7gust', n: a.n, t: 0, dur: a.warn + .3, intr: 0, hard: 1 }; go('cast', 'm7gust');
      for (const p of G.party) p.ai.m7r = G.t + .2 + G.rnd() * .5;
      ev(G, { k: 'm7gust', u: e.id, n: a.n, warn: a.warn, boss: e.kind === 'boss' ? 1 : 0 }); return true;
    }
    case 'tether': {
      if (M.teth.some(T => T.s === e.id)) return false;
      const mode = a.mode || (((e.m7tm = (e.m7tm || 0) + 1) % 2) ? 'near' : 'far'); if (mode === 'far' && M.gust) return false;
      const np = (a.pairs || 1) + (a.more && e.hp < e.hpMax * a.more ? 1 : 0), who = pickMarks3(G, e, np * 2, 'm7teN').filter(p => !p.m7fear); if (who.length < 2) return false;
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
/* —— 拦角：预警时线跟着被盯的人走；到点结算线里的人，再冲过去 —— */
function m7GoreIn(R, p, er) { const dx = R.tx - R.x0, dy = R.ty - R.y0, L = len2(dx, dy) || 1, ux = dx / L, uy = dy / L, px = p.x - R.x0, py = p.y - R.y0, al = px * ux + py * uy, off = Math.abs(px * uy - py * ux); return al > er * .4 && al < L + p.r + 12 && off < R.a.w / 2 + p.r }
function m7Gore(G, dt) {
  const M = G.m7, R = M.gore; if (!R) return; const e = G.byId[R.s]; if (!e || !e.alive || e.reset || e.m7down) { M.gore = null; return }
  if (R.go) { const g = R.go; g.t += dt; const f = Math.min(1, g.t / g.dur); e.x = lerp(g.x0, g.x1, f); e.y = lerp(g.y0, g.y1, f); clampB(G, e); if (f >= 1) { e.bc = null; e.act = ''; M.gore = null } return }
  const t = G.byId[R.id]; if (t && t.alive) { R.tx = t.x; R.ty = t.y } R.x0 = e.x; R.y0 = e.y; e.face = datan2(R.ty - e.y, R.tx - e.x);
  R.warn -= dt; if (R.warn > 0) return;
  const ins = G.party.filter(p => p.alive && !(p.swal > 0) && (p.id === R.id || m7GoreIn(R, p, e.r))), k = Math.max(R.a.min, R.a.tot / Math.max(1, ins.length));
  ev(G, { k: 'm7goreHit', u: e.id, n: ins.length, x0: R.x0, y0: R.y0, x1: R.tx, y1: R.ty, w: R.a.w, still: R.a.still ? 1 : 0, boss: e.kind === 'boss' ? 1 : 0 });
  for (const p of ins) { if (k >= .5) ev(G, { k: 'm7hit', t: p.id, w: 'gore' }); dealDmg(G, e, p, p.hpMax * k * m7K(e), { raw: 1 }); if (G.state !== 'play') { M.gore = null; return } }
  if (R.a.still) { M.gore = null; return }
  const dx = R.tx - R.x0, dy = R.ty - R.y0, L = len2(dx, dy) || 1, back = Math.min(L, e.r * .8); R.go = { t: 0, dur: clamp(L / 1500, .15, .5), x0: e.x, y0: e.y, x1: R.tx - dx / L * back, y1: R.ty - dy / L * back }; e.act = 'charge'; e.actT = 0;
}
/* —— 慑目：读条完了，脸朝着它的人被吓跑 —— */
const m7Facing = (p, e) => Math.abs(angDiff(p.moving && (p.mx || p.my) && !p.m7fear ? (p.m7turn > p.m7now ? p.m7ta : datan2(p.my, p.mx)) : p.face, datan2(e.y - p.y, e.x - p.x))) < PI / 2;      // 正在走的看往哪走（电脑贴着墙斜着走也算转向它想走的那边）；站着的看脸朝哪。反应慢没动的电脑照样被吓跑
function m7Gaze(G, dt) {
  const M = G.m7, S = M.gaze; if (!S) return; const e = G.byId[S.s]; if (!e || !e.alive || e.reset || e.m7down) { M.gaze = null; return }
  S.warn -= dt; if (S.warn > 0) return; M.gaze = null; let n = 0;
  for (const p of G.party) if ((p.m7now = G.t) && p.alive && !(p.swal > 0) && p.id !== e.target && dist(p, e) < S.a.r && m7Facing(p, e)) {
    n++; cancelCast(G, p); p.m7fear = { t: S.a.fear, a: datan2(p.y - e.y, p.x - e.x) }; p.stun = Math.max(p.stun, S.a.fear); p.dash = null;
    ev(G, { k: 'm7gazeHit', u: e.id, t: p.id }); ev(G, { k: 'm7hit', t: p.id, w: 'gaze' }); dealDmg(G, e, p, p.hpMax * S.a.pct * m7K(e), { raw: 1 }); if (G.state !== 'play') return;
  }
  ev(G, { k: 'm7gazeEnd', u: e.id, n });
}
/* —— 扶摇：所有人被从它身上往外吹；吹到结界上的挨重的、晕一下 —— */
function m7GustEnd(G, e, p, push) {      // 从 p 现在的位置被吹出去会落在哪、撞不撞墙
  const F = fightBox(G), d = len2(p.x - e.x, p.y - e.y), ang = d > 1 ? datan2(p.y - e.y, p.x - e.x) : e.face, reach = Math.max(0, boxReach(F, p.x, p.y, ang, p.r + 6)), go = Math.min(push, reach);
  return { x: p.x + dcos(ang) * go, y: p.y + dsin(ang) * go, slam: reach < push };
}
function m7Gust(G, dt) {
  const M = G.m7, S = M.gust; if (!S) return; const e = G.byId[S.s]; if (!e || !e.alive || e.reset) { M.gust = null; return }
  S.warn -= dt; if (S.warn > 0) return; M.gust = null; let n = 0;
  for (const p of G.party) if (p.alive && !(p.swal > 0)) {
    const g = m7GustEnd(G, e, p, S.a.push); if (g.slam) n++; cancelCast(G, p); p.dash = null;
    p.m7push = { x0: p.x, y0: p.y, x1: g.x, y1: g.y, t: 0, dur: .38, slam: g.slam, a: S.a, s: e.id }; p.stun = Math.max(p.stun, .38);
    dealDmg(G, e, p, p.hpMax * S.a.pct * m7K(e), { raw: 1 }); if (G.state !== 'play') return;
  }
  ev(G, { k: 'm7gustGo', u: e.id, n, boss: e.kind === 'boss' ? 1 : 0 });
}
/* —— 被吓跑、被吹飞的人：内核替他走（这几下他自己动不了） —— */
function m7Moves(G, dt) {
  for (const p of G.party) {
    if (p.m7push) { const P = p.m7push; P.t += dt; const f = Math.min(1, P.t / P.dur); p.x = lerp(P.x0, P.x1, f); p.y = lerp(P.y0, P.y1, f); clampB(G, p); p.moving = 1;
      if (f >= 1) { p.m7push = null; if (P.slam && p.alive) { const e = G.byId[P.s]; p.stun = Math.max(p.stun, P.a.stun); ev(G, { k: 'm7slam', t: p.id }); ev(G, { k: 'm7hit', t: p.id, w: 'gust' }); dealDmg(G, e && e.alive ? e : null, p, p.hpMax * P.a.wall * (e ? m7K(e) : 1), { raw: 1 }); if (G.state !== 'play') return } } continue }
    if (p.m7fear) { const F = p.m7fear; F.t -= dt; if (!p.alive || F.t <= 0) { p.m7fear = null; continue } const a = F.a + dsin(G.t * 2.3 + p.id) * .6; p.x += dcos(a) * 130 * dt; p.y += dsin(a) * 130 * dt; clampB(G, p); p.face = a; p.moving = 1; p.walk += 130 * dt * .11 }
  }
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
  for (const q of G.party) if (q.alive && !isTank(G, q) && !q.m7fear && (q.kind === 'bot' || G.auto) && !M.stumps.some(o => o !== S && o.by === q.id)) { const d = dist(q, S) + (roleOf(q) === 'heal' ? 400 : 0) + (M.teth.some(T => T.a === q.id || T.b === q.id) ? 600 : 0); if (d < bd) { bd = d; best = q } }
  return best;
}
function m7Stumps(G, dt) {
  const M = G.m7; if (!M.stumps.length) return;
  for (let i = M.stumps.length - 1; i >= 0; i--) {
    const S = M.stumps[i], B = S.s ? G.byId[S.s] : null; if (S.s && (!B || !B.alive || B.reset)) { M.stumps.splice(i, 1); continue }
    const by = G.byId[S.by]; if (!by || !by.alive || by.m7fear) { const q = m7Sealer(G, S); S.by = q ? q.id : 0 }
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
function m7GustSpot(G, e, u, push, aim) {      // 扶摇：贴到它身边、被吹出去也撞不上结界的地方（aim：想站在哪边）
  const F = fightBox(G); let best = null, bs = 1e9; const q = { x: 0, y: 0, r: u.r };
  for (let i = 0; i < 16; i++) for (const rr of [e.r + u.r + 8, e.r + u.r + 40]) { const an = i * TAU / 16; q.x = e.x + dcos(an) * rr; q.y = e.y + dsin(an) * rr; const g = m7GustEnd(G, e, q, push), m = F.r ? F.r - len2(g.x - F.cx, g.y - F.cy) : 99;
    const sc = len2(q.x - (aim || u).x, q.y - (aim || u).y) + (g.slam ? 1e5 - m * 10 : 0); if (sc < bs) { bs = sc; best = { x: q.x, y: q.y } } }
  return best;
}
function mech7Duty(G, u) {
  const M = G.m7; if (!M) return 0; const ai = u.ai, late = G.t < (ai.m7r || 0), tank = isTank(G, u);
  if (u.m7fear || u.m7push) return 2;
  /* 慑目：读条最后 1.3 秒背过身去（往外走一步，脸就朝外了）；正在挨它打的那个人不用 */
  const Z = M.gaze, gz = Z && G.byId[Z.s]; if (gz && Z.warn < 1.3 && !late && u.id !== gz.target && dist(u, gz) < Z.a.r) {      // 贴着墙走不动就斜着往外走（跟它的方向差一百度以上就算背过身了）
    dutyHold(u); const base = datan2(u.y - gz.y, u.x - gz.x), q = { x: 0, y: 0, r: u.r }; let ang = base;
    for (const da of [0, .5, -.5, .9, -.9, 1.2, -1.2]) { ang = base + da; q.x = u.x + dcos(ang) * 60; q.y = u.y + dsin(ang) * 60; clampB(G, q); if (len2(q.x - u.x, q.y - u.y) > 40) break }
    u.m7turn = G.t + .2; u.m7ta = ang; u.mx = dcos(ang); u.my = dsin(ang); return 1 }
  /* 扶摇：贴到它身边（连着金线的两个人站一块） */
  const W = M.gust, ge = W && G.byId[W.s]; if (ge && !late) { const pt = m7Partner(M, u), mate = pt && pt[0].mode === 'near' ? G.byId[pt[1]] : null, g0 = m7GustEnd(G, ge, u, W.a.push);
    if (g0.slam || (mate && dist(u, mate) > pt[0].ab.near * .7)) { const aim = mate ? { x: (u.x + mate.x) / 2, y: (u.y + mate.y) / 2 } : null, g = m7GustSpot(G, ge, mate && mate.id < u.id ? mate : u, W.a.push, aim); if (g) { dutyHold(u); return moveTo(u, g.x, g.y, 6) ? 2 : 1 } } return 2 }
  /* 羽缚 / 沉锁：金线两个人往中间靠（拦角的时候在线上碰头）；青线离首领远的那个往外走到够远 */
  const pt = m7Partner(M, u); if (pt && !late) { const [T, oid] = pt, o = G.byId[oid];
    if (o && o.alive) { const d = dist(u, o);
      if (T.mode === 'near') { if (d <= T.ab.near * .55) { dutyHold(u); u.mx = u.my = 0; return 2 } let g = { x: (u.x + o.x) / 2, y: (u.y + o.y) / 2, r: u.r }; const R = M.gore; if (R) { const p = m7GoreSpot(G, R, g); if (p) g = p } clampB(G, g); dutyHold(u); moveTo(u, g.x, g.y, 4); return 1 }
      const e = G.byId[T.s], du = e ? dist(u, e) : 0, dO = e ? dist(o, e) : 0; if (du < dO || (du === dO && u.id < o.id)) return 0;
      if (d >= T.ab.far + 25) { dutyHold(u); u.mx = u.my = 0; return 2 }
      const F = fightBox(G), q = { x: 0, y: 0, r: u.r }; let best = null, bs = 1e9; for (let i = 0; i < 20; i++) { const an = i * TAU / 20; q.x = o.x + dcos(an) * (T.ab.far + 70); q.y = o.y + dsin(an) * (T.ab.far + 70); if (!inBox(F, q.x, q.y, u.r + 20)) continue; const sc = len2(q.x - u.x, q.y - u.y); if (sc < bs) { bs = sc; best = { x: q.x, y: q.y } } }
      if (best) { dutyHold(u); moveTo(u, best.x, best.y, 6); return 1 } } }
  /* 拦角：被盯的站住别动；别的人（坦克除外）站进那条线 */
  const R = M.gore; if (R && !R.go && !late) { if (R.id === u.id) { dutyHold(u); u.mx = u.my = 0; return 2 }
    if (!tank) { const g = m7GoreSpot(G, R, u); if (g) { dutyHold(u); return moveTo(u, g.x, g.y, 6) ? 2 : 1 } } }
  /* 断颈、蜕：派到我了就去站着 */
  for (const S of M.stumps) if (S.by === u.id) { dutyHold(u); return moveTo(u, S.x, S.y, Math.max(8, S.r * .45)) ? 2 : 1 }
  /* 三祝：两个坦克把两个祝拉到场地两头（沉祝往西、腥祝往东），潮祝站在北边的石台上不动 */
  if (tank) { const B = G.boss, main = B && (B.m7c ? B : G.byId[B.m7main]); if (main && main.m7c) { const A = main.arena, L = m7Council(G, main), mob = L.filter(q => m7Live(q) && q.combat && q.def.spd > 0), o = G.tanks.find(q => q !== u && q.alive);
      if (mob.length === 2 && o && mob.every(q => q.target === o.id)) { const w = mob.find(q => q.mob === 'tq_xing') || mob[1];      // 两个祝都在另一个坦克身上：嘲讽腥祝拉走
        if (!hasBuff(w, 'taunt')) { u.target = w.id; dutyHold(u); if (dist(u, w) - w.r > 320) { moveTo(u, w.x, w.y, w.r + 40); return 1 } castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt') } }
      const mine = L.find(q => m7Live(q) && q.target === u.id && q.def.spd > 0);
      if (mine) { const west = mine === main, g = { x: A.x + (west ? -.55 : .55) * A.r, y: A.y + .05 * A.r, r: u.r }; dutyHold(u); return moveTo(u, g.x, g.y, 14) ? 2 : 1 } } }
  /* 鲲鹏：拉着它的坦克站在场地正中偏南，让它待在正中（扶摇吹人是从它身上往外吹，它在正中大家才好站） */
  if (u === G.tank) { const B = G.boss; if (B && B.alive && B.combat && B.target === u.id && B.def.m7 && B.def.m7.some(a => a.k === 'gust') && B.arena) { const A = B.arena, g = { x: A.x, y: A.y + B.r + u.r + 6, r: u.r }; dutyHold(u); return moveTo(u, g.x, g.y, 12) ? 2 : 1 } }
  return 0;
}
/* 拦角：站到线上哪儿（离 p 最近的那一点，别站在首领脚下、别挡在被盯的人身后） */
function m7GoreSpot(G, R, p) {
  const e = G.byId[R.s]; if (!e) return null; const dx = R.tx - e.x, dy = R.ty - e.y, L = len2(dx, dy); if (L < e.r + 60) return null;
  const ux = dx / L, uy = dy / L, al = clamp((p.x - e.x) * ux + (p.y - e.y) * uy, e.r + 30, L - 26), g = { x: e.x + ux * al, y: e.y + uy * al, r: p.r || 12 }; clampB(G, g); return g;
}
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
  anSet('tq_bingfeng', { atk: '顶角' }); anSet('tq_huan', { atk: '扑咬' }); anSet('tq_min', { atk: '啄' }); anSet('tq_manman', { atk: '啄' }); anSet('tq_hui', { atk: '扑咬' }); anSet('tq_xixi', { atk: '扑咬' });
}
