/* ================= 首领的机制（三）续：幽都狱第二步（帮手「乙」，2026-12-15） =================
   三个新首领和饕餮的三个阶段。写法跟 20_sim.js「首领的机制（三）」一样，那几处各转一行到这里：
   ydAbil 出招、ydCastDone 读条读完、ydTick 每拍结算、ydDuty 电脑（和开着自动的玩家）该去哪、ydTarget 该打谁、ydKill 有单位倒下、ydStage 进场清状态。状态都在 G.yd 里。
   鼍：沉泥（泥潭里它只挨四成五、回血——主坦把它拖出来）、喷泥（一条线上的人一起分摊）、鼍鼓（小鼍从场边爬向它，路上打死，爬到了它吃掉回血变凶）
   鸓：双首齐啄（主坦身边的人平分——副坦站过去）、焚风（三根御火羽，每根只护四个人）、振翅（全员往外推，撞上封墙要晕）
   颙：大旱（全团一层层焦渴，泉眼每眼三口）、四目（到点还脸朝着它的挨）、自号（到点正在读条的挨）
   饕餮：phase（七成、四成血仰头咆哮，换阶段；ph 写一招在哪几个阶段用）、with（两样一起出）、then（吞噬吸完马上接凶顽）
   随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2。 */
function ydStage(G) { G.yd = { mud: [], sludge: null, drum: null, twin: null, shel: null, flap: null, dr: null, springs: [], gaze: null, scream: null, ph: null, force: 0 }; for (const u of G.party) { u.thirst = 0; u.kb = null } }
function ydReset(G, e) { e.ph3 = 1; e.yda = null; e.mudIn = 0; e.ydEat = 0 }
const ydBusy = G => { const Y = G.yd; return !!Y && !!(Y.sludge || Y.twin || Y.shel || Y.flap || Y.gaze || Y.scream || Y.ph) };
const r3Busy = G => { const R = G.r3; return !!R && !!(R.spread || R.splits.length || R.gather || R.dance || R.quake || R.eat || R.inhale || R.swal) };
/* 跟着上一招一起出（with）、上一招完了马上接（then）：不管「正忙着」 */
function ydForce(G, e, kind) {
  const ab = e.abil.find(x => x.a.k === kind), Y = G.yd; if (!ab || !Y || Y.force) return false;
  Y.force = 1; const r = mobAbil(G, e, ab, G.byId[e.target] || G.player, true); Y.force = 0; return r;
}
function ydAbil(G, e, ab, tg, busy) {
  const Y = G.yd, a = ab.a; if (!Y) return false;
  const go = (act, o) => { e.act = act; e.actT = 0; e.actId = a.k; e.swing = null; ev(G, Object.assign({ k: 'yd' + a.k[0].toUpperCase() + a.k.slice(1), u: e.id, n: a.n }, o || {})); if (a.with) ydForce(G, e, a.with); return true };
  const cast = (id, dur) => { e.wind = dur; e.bc = { id, n: a.n, t: 0, dur, intr: 0, hard: 1, ab: a } };
  switch (a.k) {
    case 'mire': {      // 沉泥：脚下吐一片泥潭（它已经躺在泥里就不吐）
      if (Y.mud.some(m => len2(e.x - m.x, e.y - m.y) < m.r * .8)) return false;
      const mine = Y.mud.filter(m => m.s === e.id); if (mine.length >= a.max) Y.mud.splice(Y.mud.indexOf(mine[0]), 1);
      Y.mud.push({ x: e.x, y: e.y, r: a.r, t: a.life, dur: a.life, s: e.id }); return go('spin', { x: e.x, y: e.y, r: a.r });
    }
    case 'sludge': {    // 喷泥：点一个人（不点坦克，隔一次必点玩家），几秒后泥浆冲向他
      if (busy) return false; const who = pickMarks3(G, e, 1, 'slN'); if (!who.length) return false; const t = who[0];
      Y.sludge = { id: t.id, x: t.x, y: t.y, t: a.t, dur: a.t, w: a.w, tot: a.tot, cap: a.cap, need: a.need, s: e.id, n: a.n }; return go('raise', { t: t.id });
    }
    case 'brood': {     // 鼍鼓：敲几下肚子（全团掉血），小鼍从场边往它身上爬
      if (Y.drum) return false; const F = fightBox(G), n = a.cnt + (e.hp < e.hpMax * a.more ? 1 : 0), far = len2(F.cx - e.x, F.cy - e.y) > 60 ? datan2(F.cy - e.y, F.cx - e.x) : G.rnd() * TAU;      // 从场地离它远的那半边爬出来
      for (let i = 0; i < n; i++) {
        const an = far + (n > 1 ? (i / (n - 1) - .5) * 2.4 : 0) + (G.rnd() - .5) * .3, L = boxReach(F, F.cx, F.cy, an, 34), w = mkMob(G, a.mob, e.lv, F.cx + dcos(an) * L, F.cy + dsin(an) * L, { dmgK: e.pow / lvK(e.lv), sumBy: e.id, face: an + PI });
        clampB(G, w); w.px = w.x; w.py = w.y; w.hx = e.hx; w.hy = e.hy; w.stun = 1.2; w.combat = true; w.combatT = G.t; w.prio = 3; w.broodA = a;
      }
      G.addsT = G.t; Y.drum = { left: a.beats, acc: .5, s: e.id, pct: a.pct }; return go('raise', { cnt: n });
    }
    case 'twin': {      // 双首齐啄：两个头一起啄主坦，主坦身边的人平分
      if (busy) return false; const t = G.byId[e.target]; if (!t || !t.alive || !isTank(G, t) || t.swal > 0 || dist(e, t) - t.r > e.r + 60) return false;
      e.face = datan2(t.y - e.y, t.x - e.x); cast('twin', a.wind); e.bc.tid = t.id; Y.twin = { id: t.id, r: a.r, s: e.id, end: G.t + a.wind }; return go('cleave', { t: t.id });
    }
    case 'shelter': {   // 焚风：先插下几根御火羽，它张翅蓄火，到点扫过全场
      if (busy) return false; const F = fightBox(G), fs = [], a0 = G.rnd() * TAU;
      for (let i = 0; i < a.cnt; i++) { const an = a0 + i * TAU / a.cnt, g = { x: F.cx + dcos(an) * F.r * .56, y: F.cy + dsin(an) * F.r * .56, r: 20 }; clampB(G, g); fs.push({ x: g.x, y: g.y }) }
      Y.shel = { fs, t: a.t, dur: a.t, r: a.r, cap: a.cap, pct: a.pct * e.dmgK, s: e.id, as: null, end: G.t + a.t }; cast('shelter', a.t); return go('cast');
    }
    case 'flap': {      // 振翅：蓄力，然后两翅一扇
      if (busy) return false; cast('flap', a.wind); Y.flap = { s: e.id, push: a.push, end: G.t + a.wind }; return go('raise');
    }
    case 'gaze': {      // 四目：睁开四只眼
      if (busy) return false; cast('gaze', a.wind); Y.gaze = { s: e.id, half: a.half, end: G.t + a.wind }; return go('raise');
    }
    case 'scream': {    // 自号：叫自己的名字
      if (busy) return false; cast('scream', a.cast); Y.scream = { s: e.id, end: G.t + a.cast }; return go('cast');
    }
  }
  return false;
}
/* 往外推：u.kb 一段飞出去的速度，撞上场地边（封墙）就停、掉血、晕 */
function ydPush(G, e, u, push, wall, stun) { const dx = u.x - e.x, dy = u.y - e.y, d = len2(dx, dy) || 1, T = .45; u.kb = { vx: dx / d * push / T, vy: dy / d * push / T, t: T, wall, stun, s: e.id }; u.stun = Math.max(u.stun, T); cancelCast(G, u); u.dash = null }
function ydCastDone(G, e, c) {
  const Y = G.yd, a = c.ab; if (!Y) return;
  switch (c.id) {
    case 'twin': { Y.twin = null; const t = G.byId[c.tid]; if (!t || !t.alive) return; e.act = 'atk'; e.actT = 0; e.actId = 'twin';
      const ins = liveP(G).filter(p => len2(p.x - t.x, p.y - t.y) <= a.r + p.r), amt = a.dmg * e.pow * e.dmgK / Math.max(1, ins.length), tk = ins.filter(p => isTank(G, p)).length;
      if(tk<2) khAftershock(G,e,'双首齐啄漏接',.43); ev(G, { k: 'ydTwinHit', u: e.id, t: t.id, n: ins.length, tk, x: t.x, y: t.y, r: a.r }); for (const p of ins) dealDmg(G, e, p, amt, { raw: 1, phys: 1, khN: a.n }); return }
    case 'shelter': { const S = Y.shel; Y.shel = null; if (!S) return; e.act = 'spin'; e.actT = 0; e.actId = 'shelter'; const safe = {};
      for (const f of S.fs) { const ins = liveP(G).filter(p => len2(p.x - f.x, p.y - f.y) <= S.r + p.r).sort((p, q) => len2(p.x - f.x, p.y - f.y) - len2(q.x - f.x, q.y - f.y)); for (let i = 0; i < Math.min(S.cap, ins.length); i++) safe[ins[i].id] = 1 }
      const hit = liveP(G).filter(p => !safe[p.id]); if(hit.length) khAftershock(G,e,'焚风穿透羽阵',hit.length>=2?.69:.46); ev(G, { k: 'ydShelterBoom', u: e.id, me: safe[G.player.id] ? 1 : 0, n: hit.length }); for (const p of hit) { ev(G, { k: 'ydBurn', t: p.id }); raidHit(G, e, p, S.pct, a.n) } return }
    case 'flap': { Y.flap = null; e.act = 'spin'; e.actT = 0; e.actId = 'flap'; ev(G, { k: 'ydFlapGo', u: e.id }); for (const p of liveP(G)) ydPush(G, e, p, a.push, a.wall * e.dmgK, a.stun); return }
    case 'gaze': { Y.gaze = null; e.act = 'spin'; e.actT = 0; e.actId = 'gaze'; let n = 0;
      for (const p of liveP(G)) if (Math.abs(angDiff(p.face, datan2(e.y - p.y, e.x - p.x))) < a.half) { n++; ev(G, { k: 'ydGazeHit', t: p.id }); cancelCast(G, p); p.stun = Math.max(p.stun, a.stun); raidHit(G, e, p, a.pct * e.dmgK, a.n) }
      if(n>=3) khAftershock(G,e,'四目定住多人',.54); ev(G, { k: 'ydGazeEnd', u: e.id, n }); return }
    case 'scream': { Y.scream = null; e.act = 'raise'; e.actT = 0; e.actId = 'scream'; let n = 0;
      for (const p of liveP(G)) if (p.cast) { n++; ev(G, { k: 'ydScreamHit', t: p.id }); cancelCast(G, p); p.stun = Math.max(p.stun, a.stun); raidHit(G, e, p, a.pct * e.dmgK, a.n) }
      ev(G, { k: 'ydScreamEnd', u: e.id, n }); return }
    case 'phase': { Y.ph = null; e.ph3 = (e.ph3 || 1) + 1; e.act = 'spin'; e.actT = 0; e.actId = 'phase';
      for (const ab of e.abil) if (ab.a.ph && ab.a.ph.indexOf(e.ph3) >= 0) ab.t = ab.a.first;
      for (const p of liveP(G)) { raidHit(G, e, p, a.pct * e.dmgK, c.n); ydPush(G, e, p, a.push, 0, 0) }
      ev(G, { k: 'ydPhaseOn', u: e.id, ph: e.ph3, n: a.n[e.ph3 - 2] }); return }
  }
}
/* 小鼍：不打人，一直往大鼍那儿爬；爬到了被吃掉——它回血、更凶 */
function broodAI(G, e, dt) {
  if (e.stun > 0) return; const b = G.byId[e.sumBy]; if (!b || !b.alive) { kill(G, e, null); return }
  const dx = b.x - e.x, dy = b.y - e.y, d = len2(dx, dy) || 1; e.face = datan2(dy, dx);
  if (d <= b.r + e.r + 10) { const a = e.broodA; kill(G, e, null); b.hp = Math.min(b.hpMax, b.hp + b.hpMax * a.eat); b.dmgK *= 1 + a.buff; b.ydEat = (b.ydEat || 0) + 1; khAftershock(G,b,'小鼍回巢',.67,3,[55,.86,1.08]); b.act = 'atk'; b.actT = 0; b.actId = 'eat'; ev(G, { k: 'ydEat', u: b.id, n: b.ydEat, x: e.x, y: e.y }); return }
  if (!hasBuff(e, 'root')) { e.mx = dx / d; e.my = dy / d }
}
/* 泉眼冒在哪：场地里离它、离别的泉眼都远一点 */
function springSpots(G, e, n, r) {
  const F = fightBox(G), out = [];
  for (let k = 0; k < 40 && out.length < n; k++) { const an = G.rnd() * TAU, d = (F.r || F.hw) * (.2 + .62 * G.rnd()), x = F.cx + dcos(an) * d, y = F.cy + dsin(an) * d;
    if (len2(x - e.x, y - e.y) < e.r + r + 90 || out.some(s => len2(s.x - x, s.y - y) < 170) || !inBox(F, x, y, r + 30)) continue; out.push({ x, y }) }
  return out;
}
function ydTick(G, dt) {
  const Y = G.yd; if (!Y) return;
  for (const e of G.units) if (e.team === 1 && e.alive && e.kind === 'boss' && e.combat) {
    if (!e.yda) { e.yda = {}; for (const a of e.def.abil || []) e.yda[a.k] = a; if (!e.ph3) e.ph3 = 1 }
    const A = e.yda;
    if (A.mire) { const inM = Y.mud.some(m => m.s === e.id && len2(e.x - m.x, e.y - m.y) <= m.r); if (inM !== !!e.mudIn) ev(G, { k: inM ? 'ydMudIn' : 'ydMudOut', u: e.id }); e.mudIn = inM ? 1 : 0; e.guardK = inM ? A.mire.guard : 0; if (inM) e.hp = Math.min(e.hpMax, e.hp + e.hpMax * A.mire.regen * dt) }
    if (A.drought && !Y.dr) Y.dr = { s: e.id, a: A.drought, acc: 0, sec: 0, wave: A.drought.w1 };
    const Ph = A.phase; if (Ph && e.ph3 <= Ph.at.length && e.hp <= e.hpMax * Ph.at[e.ph3 - 1] && !e.bc && !Y.ph && !ydBusy(G) && !r3Busy(G) && !e.fly) {      // 换阶段：等手上的机制都完了再吼
      e.wind = Ph.cast; e.bc = { id: 'phase', n: Ph.n[e.ph3 - 1], t: 0, dur: Ph.cast, intr: 0, hard: 1, ab: Ph }; e.swing = null; e.act = 'raise'; e.actT = 0; e.actId = 'phase'; Y.ph = { s: e.id, end: G.t + Ph.cast }; ev(G, { k: 'ydPhase', u: e.id, ph: e.ph3 + 1, n: Ph.n[e.ph3 - 1] });
    }
  }
  // 泥潭：到点干掉；人走在泥里慢
  for (let i = Y.mud.length - 1; i >= 0; i--) { const m = Y.mud[i], s = G.byId[m.s]; if ((m.t -= dt) <= 0 || !s || !s.alive) Y.mud.splice(i, 1) }
  if (Y.mud.length) for (const u of G.party) if (u.alive && Y.mud.some(m => len2(u.x - m.x, u.y - m.y) <= m.r)) addBuff(u, 'slow', .2);
  // 喷泥：到点从它嘴里冲向被点的人，冲到场边；线上的人一起分摊
  const S = Y.sludge; if (S) { const src = G.byId[S.s], t = G.byId[S.id]; if (t && t.alive) { S.x = t.x; S.y = t.y }
    if (!src || !src.alive) Y.sludge = null;
    else if ((S.t -= dt) <= 0) { Y.sludge = null; const an = datan2(S.y - src.y, S.x - src.x), L = boxReach(fightBox(G), src.x, src.y, an, 8), c = dcos(an), s = dsin(an);
      const ins = liveP(G).filter(p => { const dx = p.x - src.x, dy = p.y - src.y, al = dx * c + dy * s; return al >= 0 && al <= L + p.r && Math.abs(-dx * s + dy * c) <= S.w / 2 + p.r });
      src.act = 'shoot'; src.actT = 0; src.actId = 'sludge'; src.face = an; ev(G, { k: 'ydSludgeBoom', u: src.id, me: ins.includes(G.player) ? 1 : 0, n: ins.length, need: S.need, x: src.x, y: src.y, a: an, len: L, w: S.w });
      if(ins.length<S.need) khAftershock(G,src,'喷泥分摊不足',.41); for (const p of ins) raidHit(G, src, p, Math.min(S.cap, S.tot / ins.length) * src.dmgK, '喷泥') } }
  // 鼍鼓：一下一下敲
  const D = Y.drum; if (D) { const src = G.byId[D.s]; if (!src || !src.alive) Y.drum = null; else if ((D.acc -= dt) <= 0) { D.acc = 1; D.left--; src.act = 'atk'; src.actT = 0; src.actId = 'drum'; ev(G, { k: 'ydBeat', u: src.id, x: src.x, y: src.y }); for (const p of liveP(G)) raidHit(G, src, p, D.pct * src.dmgK, '鼍鼓'); if (D.left <= 0) Y.drum = null } }
  // 焚风：开始时给电脑分好去哪根羽毛；倒数
  if (Y.shel) { Y.shel.t = Math.max(0, Y.shel.end - G.t); if (!Y.shel.as) shelAssign(G, Y.shel) }
  // 被扇飞的人
  for (const u of G.party) if (u.kb) { const k = u.kb;
    if (!u.alive) { u.kb = null; continue }
    const x1 = u.x + k.vx * dt, y1 = u.y + k.vy * dt; u.x = x1; u.y = y1; clampB(G, u); k.t -= dt;
    if (len2(u.x - x1, u.y - y1) > 3) { u.kb = null; if (k.wall > 0) { const src = G.byId[k.s]; u.stun = Math.max(u.stun, k.stun); ev(G, { k: 'ydWall', t: u.id, x: u.x, y: u.y }); raidHit(G, src || null, u, k.wall, '撞墙') } }
    else if (k.t <= 0) u.kb = null }
  // 大旱：一层层焦渴；泉眼
  const Dr = Y.dr; if (Dr) { const src = G.byId[Dr.s], a = Dr.a;
    if (!src || !src.alive || !src.combat) { Y.dr = null; Y.springs.length = 0; for (const u of G.party) u.thirst = 0 }
    else {
      if ((Dr.acc += dt) >= a.gap) { Dr.acc -= a.gap; let mx = 0; for (const u of liveP(G)) { u.thirst = (u.thirst || 0) + 1; mx = Math.max(mx, u.thirst) } ev(G, { k: 'ydThirst', n: mx });
        if (mx > 0 && mx % 10 === 0) khAftershock(G,src,'焦渴达到' + mx + '层',mx>=30 ? 1.05 : mx>=20 ? .84 : .64); }
      if ((Dr.sec += dt) >= 1) { Dr.sec -= 1; for (const u of liveP(G)) if (u.thirst > 0) raidHit(G, src, u, a.pct * u.thirst * src.dmgK, '焦渴') }
      if ((Dr.wave -= dt) <= 0) { Dr.wave = a.wave; for (const g of springSpots(G, src, a.cnt, a.r)) Y.springs.push({ x: g.x, y: g.y, r: a.r, sips: a.sips, max: a.sips, t: a.life, dur: a.life, res: {} }); ev(G, { k: 'ydSprings', n: Y.springs.length }) }
    } }
  for (let i = Y.springs.length - 1; i >= 0; i--) { const s = Y.springs[i];
    for (const u of liveP(G)) if (u.thirst > 0 && s.sips > 0 && len2(u.x - s.x, u.y - s.y) <= s.r + u.r * .5) { ev(G, { k: 'ydDrink', t: u.id, n: u.thirst, x: s.x, y: s.y }); u.thirst = 0; s.sips--; delete s.res[u.id] }
    if ((s.t -= dt) <= 0 || s.sips <= 0) { Y.springs.splice(i, 1); ev(G, { k: 'ydSpringGone', x: s.x, y: s.y, left: s.sips }) } }
}
/* 焚风：每根羽毛分几个人（最多 cap 个）。手动的玩家多半去离他最近的那根，先给他留一个位 */
function shelAssign(G, S) {
  S.as = {}; const cnt = S.fs.map(() => 0), P = G.player, man = !G.auto && P.alive ? P : null, d2 = (f, p) => len2(f.x - p.x, f.y - p.y);
  if (man) { let bi = 0; S.fs.forEach((f, i) => { if (d2(f, P) < d2(S.fs[bi], P)) bi = i }); cnt[bi]++ }
  for (const p of liveP(G)) { if (p === man) continue; let bi = 0, bv = 1e9; S.fs.forEach((f, i) => { if (cnt[i] >= S.cap) return; const v = d2(f, p) + cnt[i] * 70; if (v < bv) { bv = v; bi = i } }); S.as[p.id] = bi; cnt[bi]++ }
}
/* 拖出泥潭：场地里找一个离所有泥潭都够远（首领跟过来也踩不着泥）的点，挑离坦克最近的 */
function mudSpot(G, B, u) {
  const Y = G.yd, F = fightBox(G), R0 = F.r || Math.min(F.hw, F.hh); let best = null, bd = 1e9;
  for (const rr of [0, .33, .6, .82]) for (let i = 0; i < (rr ? 12 : 1); i++) { const an = i * TAU / 12 + rr * 2, x = F.cx + dcos(an) * R0 * rr, y = F.cy + dsin(an) * R0 * rr;
    if (!inBox(F, x, y, u.r + 30)) continue; if (Y.mud.some(m => len2(x - m.x, y - m.y) < m.r + B.r * 2 + 50)) continue; const d = len2(x - u.x, y - u.y); if (d < bd) { bd = d; best = { x, y } } }
  return best;
}
// 先认出预警，临近结算再短移背身、停下读条。分工判定和实际走位共用同一提前量。
function ydPractice(G, u, key) {
  if (!G.raid || u.kind !== 'bot') return 0;
  if (khCrewFocused(G, u, key)) return 1;
  return Math.max(0, khCrewMastery(G, u) - 5) / (KH_MASTERY_CAP - 5);
}
const ydTurnWindow = (G, u) => 1.15 + .55 * ydPractice(G, u, 'gaze');
const ydStopWindow = (G, u) => 1 + .45 * ydPractice(G, u, 'scream');
const YD_TURN_TIME = .30, YD_STOP_TIME = .20;
// 仅完成反应的队友才短暂停手。首领先于本拍的移动结算，瞬发技能也可能把朝向转回去。
function ydGuard(G, u) {
  const Y = G.yd;
  if (Y.gaze) return Y.gaze.end - G.t <= YD_TURN_TIME && ydTurnWindow(G, u) > 1.15;
  return !!Y.scream && Y.scream.end - G.t <= YD_STOP_TIME && ydStopWindow(G, u) > 1;
}
// 三眼九口。只安排队友往哪走，喝水仍按实际踩入、先到先喝结算。
function ydSpringSeat(G, u) {
  const ss = G.yd.springs, P = G.player;
  const trained = u.kind === 'bot' && khCrewMastery(G, u) >= 6;
  let reserved, spare = 0, near = null, best = Infinity;
  if (trained) {
    // 泉水每隔五层出现。健康、层数低的队友错开一层再去，给上一轮漏喝的人先走。
    if (u.thirst < 6 && u.hp > u.hpMax * .65 && ss[0].dur - ss[0].t < G.yd.dr.a.gap) return null;
    for (const s of ss) {
      for (const id in s.res) {
        const p = G.byId[id];
        if (!p?.alive || !p.thirst) delete s.res[id];
      }
    }
    if (P.alive && P.thirst && ss[0].t > 5 && !ss.some(s => s.res[P.id])) {
      for (const s of ss) if (Object.keys(s.res).length < s.sips && (!reserved || dist(s, P) < dist(reserved, P))) reserved = s;
    }
  }
  for (const s of ss) {
    const n = s.sips - Object.keys(s.res).length - (s === reserved ? 1 : 0);
    if (n <= 0) continue;
    spare += n;
    const d = dist(s, u);
    if (d < best) { best = d; near = s }
  }
  if (trained && near) {
    // 同层按波次轮换，避免总让队尾断水。已经领到名额的队员不再占第二个位置。
    const wave = Math.floor((G.t + ss[0].t) / G.yd.dr.a.wave);
    const rank = p => (p.id + wave) % G.party.length;
    for (const p of G.party) {
      if (p.kind !== 'bot' || !p.alive || p.thirst < u.thirst || (p.thirst === u.thirst && rank(p) >= rank(u))) continue;
      if (!ss.some(s => s.res[p.id]) && --spare === 0) return null;
    }
  }
  return near;
}
function ydDuty(G, u) {
  const Y = G.yd; if (!Y) return 0; const B = G.boss, F = fightBox(G), tank = isTank(G, u);
  if (u.kb) return 1;
  // 振翅：往它身边靠，让「被推出去 push 码」以后还在场地里
  if (Y.flap) { const b = G.byId[Y.flap.s]; if (b && b.alive) {
    const dx = u.x - b.x, dy = u.y - b.y, d = len2(dx, dy) || 1, an = datan2(dy, dx), room = boxReach(F, b.x, b.y, an, u.r + 26) - Y.flap.push;
    if (d > room) { dutyHold(u); const want = Math.max(b.r + u.r + 6, room - 20); if (room < b.r + u.r + 6) { const ca = datan2(F.cy - b.y, F.cx - b.x); moveTo(u, b.x + dcos(ca) * (b.r + u.r + 10), b.y + dsin(ca) * (b.r + u.r + 10), 6) } else moveTo(u, b.x + dx / d * want, b.y + dy / d * want, 6); return 1 }
    return dutyStand(G, u) } }
  if (Y.gaze) {
    const b = G.byId[Y.gaze.s], left = Y.gaze.end - G.t, window = ydTurnWindow(G, u);
    if (b && b.alive && left < window) {
      dutyHold(u);
      if (window > 1.15 && left > YD_TURN_TIME) return dutyStand(G, u);
      const dx = u.x - b.x, dy = u.y - b.y, d = len2(dx, dy) || 1;
      u.mx = dx / d; u.my = dy / d; return 1;
    }
  }
  if (Y.scream) {
    const left = Y.scream.end - G.t, window = ydStopWindow(G, u);
    if (left < window) {
      dutyHold(u);
      if (window > 1 && left > YD_STOP_TIME) return dutyStand(G, u);
      u.mx = u.my = 0; return 1;
    }
  }
  // 焚风：去分给自己的那根羽毛
  const Sh = Y.shel; if (Sh && Sh.as) { const i = Sh.as[u.id]; if (i !== undefined) { const f = Sh.fs[i], an = (u.id % 4) * PI / 2 + .4, g = { x: f.x + dcos(an) * 20, y: f.y + dsin(an) * 14, r: u.r }; dutyHold(u); if (len2(g.x - u.x, g.y - u.y) > 12) { moveTo(u, g.x, g.y, 6); return 1 } return 2 } }
  // 双首齐啄：副坦贴着主坦站；别的人离开主坦身边
  const Tw = Y.twin; if (Tw) { const t = G.byId[Tw.id]; if (t && t.alive && u !== t) {
    if (tank) { dutyHold(u); const b = G.byId[Tw.s], an = b ? datan2(t.y - b.y, t.x - b.x) + 1.2 : 0, g = { x: t.x + dcos(an) * (t.r + u.r + 4), y: t.y + dsin(an) * (t.r + u.r + 4), r: u.r }; clampB(G, g); if (len2(g.x - u.x, g.y - u.y) > 10) { moveTo(u, g.x, g.y, 4); return 1 } return 2 }
    const dx = u.x - t.x, dy = u.y - t.y, d = len2(dx, dy) || 1; if (d < Tw.r + u.r + 16) { dutyHold(u); u.mx = dx / d; u.my = dy / d; return 1 } } }
  // 喷泥：被点的人站到首领背后（线不扫主坦）；其余的人（主坦除外）沿着线排开
  const Sl = Y.sludge; if (Sl) { const b = G.byId[Sl.s], t = G.byId[Sl.id]; if (b && b.alive && t && t.alive && u !== G.tank) {
    dutyHold(u);
    if (u === t) { const tk = G.tank && G.tank.alive ? G.tank : null, an = tk ? datan2(b.y - tk.y, b.x - tk.x) + .5 : PI / 2, g = { x: b.x + dcos(an) * 250, y: b.y + dsin(an) * 250, r: u.r }; clampB(G, g); if (len2(g.x - u.x, g.y - u.y) > 14) { moveTo(u, g.x, g.y, 8); return 1 } return dutyStand(G, u) }
    const ps = G.party.filter(p => p.alive && p !== G.tank && p !== t), i = Math.max(0, ps.indexOf(u)), dx = t.x - b.x, dy = t.y - b.y, L = len2(dx, dy) || 1, f = (b.r + 26) / L + (.92 - (b.r + 26) / L) * (ps.length > 1 ? i / (ps.length - 1) : .5), side = (i % 2 ? 1 : -1) * 10;
    const g = { x: b.x + dx * f - dy / L * side, y: b.y + dy * f + dx / L * side, r: u.r }; if (len2(g.x - u.x, g.y - u.y) > 12) { moveTo(u, g.x, g.y, 6); return 1 } return dutyStand(G, u) } }
  // 主坦：它躺在泥里就把它拖出来；会振翅的首领尽量拉在场地中间
  if (u === G.tank && B && B.alive && B.combat && !B.fly && B.target === u.id) {
    if (B.mudIn) { const ai = u.ai; if (!ai.mudG || Y.mud.some(m => len2(ai.mudG.x - m.x, ai.mudG.y - m.y) < m.r + B.r * 2 + 40)) ai.mudG = mudSpot(G, B, u); const g = ai.mudG; if (g) { dutyHold(u); if (len2(g.x - u.x, g.y - u.y) > 16) { moveTo(u, g.x, g.y, 8); return 1 } } }
    else u.ai.mudG = null;
    if (B.yda && B.yda.flap && !B.bc && len2(B.x - F.cx, B.y - F.cy) > 150) { moveTo(u, F.cx + (u.x - B.x) * .3, F.cy + (u.y - B.y) * .3, 30); return 1 }
  }
  // 大旱：焦渴到三层（泉眼快干了两层也去）就去喝一口：先在泉眼上记个名，免得五个人挤一眼
  if (Y.springs.length && (u.thirst || 0) >= 2) { let mine = Y.springs.find(s => s.res[u.id]);
    if (!mine && (u.thirst >= 3 || Y.springs.some(s => s.t < 5))) {
      mine = ydSpringSeat(G, u);
      if (mine) mine.res[u.id] = 1;
    }
    if (mine) { dutyHold(u); moveTo(u, mine.x, mine.y, 4); return 1 } }
  return 0;
}
/* 该打谁：小鼍爬着的时候，输出分头去打（按「还要几秒爬到」排，快死的那只算更急），几个输出轮流分到前几只；手上打着的别轻易换 */
function ydTarget(G, u, tg, foes) {
  if (isTank(G, u) || roleOf(u) === 'heal') return null; const ys = [];
  for (const f of foes) if (f.def.brood) { const b = G.byId[f.sumBy]; ys.push({ f, v: (b ? dist(f, b) - b.r : 0) / (f.spd || 60) + 3 * f.hp / f.hpMax }) }
  if (!ys.length) return null; ys.sort((p, q) => p.v - q.v);
  if (G.khDuty?.plan?.key==='brood' && khReviewKnows(G,u)) return ys[0].f;
  const cur = G.byId[u.target]; if (cur && cur.alive && cur.def && cur.def.brood && ys.findIndex(y => y.f === cur) <= 1) return cur;
  const dps = G.party.filter(p => p.alive && !isTank(G, p) && roleOf(p) !== 'heal'), i = Math.max(0, dps.indexOf(u));
  // 玩家有转火任务时，留两名输出继续压首领。五秒后或首只濒临被吞时全员补位。
  if (G.khDuty && G.khDuty.brood && i >= 4 && ys[0].v > 3) return G.boss;
  return ys[i % Math.min(ys.length, 2)].f;
}
function ydKill(G, u, src) {
  const Y = G.yd; if (!Y) return;
  if (u.kind === 'boss') { for (const k of ['sludge', 'drum', 'twin', 'shel', 'flap', 'gaze', 'scream', 'ph']) if (Y[k] && Y[k].s === u.id) Y[k] = null; Y.mud = Y.mud.filter(m => m.s !== u.id); if (Y.dr && Y.dr.s === u.id) { Y.dr = null; Y.springs.length = 0; for (const p of G.party) p.thirst = 0 } }
  if (u.team === 0) { u.kb = null; u.thirst = 0 }
}

/* 开打时按实际职责给一句提示。结算沿用首领原有判定，个人失误不另加伤害。 */
const KH_DUTIES = {
  t_fei: ['背对人群拉住蜚，别把疫角扫进队里', '疫潮点名先抬血，留意脚下疫云', '留在侧后方，疫潮点你就离队'],
  t_taowu: ['碎骨三层换坦，等提示再嘲讽', '碎骨叠高先护坦，震狱留群疗', '凶顽先离开原地，再与队友散开'],
  t_tuo: ['把鼍拖出泥潭，别让它回血', '喷泥进线分摊，鼍鼓留群疗', '听到鼍鼓就转火小鼍，别让它爬回去'],
  t_qiongqi: ['稳住朝向，腾空后接住小怪', '噬义分两组，分摊后抬血', '噬义分两组，腾空后转火小怪'],
  t_lei: ['双首齐啄靠拢副坦，焚风找羽毛', '双首齐啄保双坦，焚风躲进羽圈', '让开双坦，焚风找最近的羽圈'],
  t_hundun: ['噬心留减伤，乱舞跟安全区转', '噬心集中治疗主坦，坍缩再群疗', '坍缩全队分摊，乱舞跟安全区转'],
  t_yong: ['背对人群拉怪，四目时自己也要背身', '自号前停读条，焦渴踩泉水', '四目背身，自号停读条，焦渴找泉水'],
  t_taotie: ['吞噬往外跑，吞坦和碎骨要换坦', '吞坦提前保护，留意疫潮和喷泥', '吞噬往外跑，喷泥进线分摊'],
  tq_xiqu: ['抵角让副坦接，撼林躲树影，命中会伤全团', '抵角保接冲的坦克，躲开树影', '抵角别站最远，躲开冲锋路线'],
  tq_kunpeng: ['把鲲鹏带回岸上，留出连线空间', '连线先走位，断线后补血', '金线靠近，青线远离，留打断给覆海长鸣'],
  tq_xiangliu: ['稳住本体，巨口朝外，亮红就侧移', '齐啸前抬血，照顾封颈的人', '先斩蛇首，断颈点你就去封'],
  tq_chen: ['拉住沉祝，和腥祝分开', '照看两坦，逆潮避开直线', '先潮祝，再腥祝，最后沉祝'],
  tq_zhurong: ['对准熔核引炎吐，覆盖后转向下一颗', '焚心先救点名，抬到八成血', '躲炎吐，焚心分散，留打断给焚天'],
  tq_ge: ['斩将时拉住亲卫，别进决斗圈', '斩将优先保住决斗的人', '铁甲十秒内去弩车破甲，别闯决斗圈'],
  tq_chiyou: ['雾里沿亮圈前缘拉怪，别朝向人群', '跟着指南车走，照顾掉队的人', '躲开斧矛，大雾跟着指南车走'],
  tq_gonggong: ['触柱看分工，轮到你就站进金圈', '触柱保接撞的坦克，天倾往高处走', '让开触柱路线，天倾往高处走']
};
function khCall(G, task, text, status) {
  const D = G.khDuty; if (!D) return;
  const o = { k: 'khDuty', task, boss: D.mob, u: G.player.id, text };
  if (status === 1) o.ok = 1; else if (status === -1) o.bad = 1;
  ev(G, o);
}
function khDutyStart(G, e) {
  const role = roleOf(G.player), notes = khDutyNotes(e.mob,G.heroic);
  G.khDuty = { id: e.id, mob: e.mob, role, poll: 0, last: G.t };
  if(e.mob==='tq_chiyou'&&G.heroic){const k=role==='dps'?1:.86;if((e.khMate||1)!==k){const q=e.hp/e.hpMax;e.hpMax=Math.round(e.hpMax*k/(e.khMate||1));e.hp=Math.round(e.hpMax*q);e.khMate=k}}
  if (G.heroic) {
    G.khDuty.nextBolt = G.t + KH_HEROIC.bolt.first;
    const cap=KH_HEROIC.enrage[e.mob];
    if(cap)G.khDuty.rage={start:e.combatT,limit:cap,active:false,warn:30,held:0};
  }
  G.castN = 0;
  // 天赋会把净化顶掉。只在疫潮战给电脑牧师的新增空位补回已学会的净化。
  if (e.mob === 't_fei' || e.mob === 't_taotie') for (const h of G.heals) {
    if (h === G.player || h.cls !== 'priest' || h.sk.includes('p_purify')) continue;
    if (h.sk[SK_SLOTS - 1] === CLS.priest.buff && !h.sk[SK_SLOTS]) h.sk[SK_SLOTS] = h.sk[SK_SLOTS - 1];
    if (!h.sk[SK_SLOTS - 1] || h.sk[SK_SLOTS - 1] === CLS.priest.buff) h.sk[SK_SLOTS - 1] = 'p_purify';
  }
  if (notes) khCall(G, 'open', notes[role === 'tank' ? 0 : role === 'heal' ? 1 : 2]);
}
function khDir(P, t) {
  return ['右','右下','下','左下','左','左上','上','右上'][Math.round(datan2(t.y - P.y, t.x - P.x) * 4 / PI) & 7];
}
/* 交给玩家一个短窗口，超时、阵亡或被迫决斗后队友仍能救场。 */
function khCanInterrupt(G, e) {
  const P = G.player, id = INTR_SK[P.cls], sk = SK[id];
  if (!e.bc || P.swal > 0 || !sk || P.res < skv(P, id, 'cost')) return false;
  const range = sk.range === 'melee' ? P.r + MELEE_R : sk.range;
  const walk = Math.max(0, dist(P, e) - e.r - range) / P.spd;
  return Math.max(P.cds[id] || 0, (P.stun || 0) + walk) + .65 < e.bc.dur;
}
function khAwaitTank(G) {
  const D = G.khDuty;
  return !!(D && D.taunt && G.player.alive && G.t < D.taunt && G.tank === G.player);
}
function khReserved(G, p) {
  const job=G.bp&&hasBuff(p,'dot')?.ydJob;
  if(job&&!job.ready&&G.t-job.start<5)return true;
  const D = G.khDuty; if (!D) return false;
  // 饕餮的喷泥和疫潮同时点名，电脑等喷泥分摊后再解，避免让疫云在整队脚下炸开。
  if (D.mob === 't_taotie' && G.yd.sludge) return true;
  return D.dispel === p.id && G.player.alive && G.t < D.dispelEnd;
}
function khBallMine(G) {
  const D = G.khDuty;
  return !!(D && D.ball && G.player.alive && G.t < D.ball && !(G.m7.duel && G.m7.duel.id === G.player.id));
}

// 幽都狱的交互物使用真实站位与镜头投影。转场后永远从这次封场的中心计算。
function ydAim(G,u,q,stop=9,around=null){
  dutyHold(u);
  if(moveTo(u,q.x,q.y,stop))return dutyStand(G,u);
  if(around)danceDetour(u,around,q,u.id%2?1:-1);
  return 1
}
function ydPolar(o,a,r){return {x:o.x+dcos(a)*r,y:o.y+dsin(a)*r}}
function ydBearing(o,p){return datan2(p.y-o.y,p.x-o.x)}
function ydVulnerable(b,k,t,stun=0){
  b.vulnT=t;b.vulnK=k;
  if(stun){b.stun=Math.max(b.stun,stun);b.wind=0;b.bc=b.swing=null;b.act='hit';b.actT=0}
}
function ydDisc(c,q,r,col,fill,th=2){
  return ringAt(c,q.x,q.y,r,fill,col,th)
}
function ydSign(c,q,s,col,y=0,size=14){
  const [x0,y0]=W2S(q.x,q.y);
  // 写在首领头上的字，别钻到顶上的任务条后面。
  if(q.kind==='boss')y=Math.max(y,136-y0);
  txt(c,s,x0,y0+y,'700 '+size+'px '+FONT,col,'center',3)
}
function ydPathInk(c,ps,col,width=2,fill){
  c.beginPath();
  for(let i=0;i<ps.length;i++){
    const [x,y]=W2S(ps[i].x,ps[i].y);
    if(i)c.lineTo(x,y);else c.moveTo(x,y)
  }
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  c.lineWidth=width;c.strokeStyle=col;c.stroke()
}
function ydTurnBow(c,q,a,half,r,col,fill){
  const pts=[q];
  for(let i=0;i<=22;i++)pts.push(ydPolar(q,a+half*(i/11-1),r));
  ydPathInk(c,pts,col,1.8,fill)
}
// 交互物真身保留在世界坐标。仅当中心出屏或落进操作区时，在指向它的射线上补一枚小标。
function ydGuideMarks(c,points,label,color){
  const h=HUD,v=h.vitals,m=h.map,r=h.retreat;
  if(!v||!m||!r)return;
  const buttons=[...h.btn,h.buff,h.cyc,h.pot,h.joy,h.mount,h.menu];
  const taken=[];
  function clear(x,y,pad){
    if(x<SAFE.l+pad||x>LW-SAFE.r-pad||y<pad||y>LH-SAFE.b-pad)return false;
    if(y<56+pad&&x>LW/2-174-pad&&x<LW/2+207+pad)return false;
    if(x<SAFE.l+168+pad&&y<r.y+r.h+pad)return false;
    if(x>m.x-pad&&y<m.y+m.h+pad)return false;
    if(x>v.x-pad&&x<v.x+v.w+pad&&y>v.y-49-pad)return false;
    for(const q of buttons)if(q&&(x-q.x)**2+(y-q.y)**2<(q.r+pad)**2)return false;
    return true
  }
  c.save();
  for(const p of points){
    const [x,y]=W2S(p.x,p.y);
    if(clear(x,y,7))continue;
    const X=LW*.5,Y=LH*.46,dx=x-X,dy=y-Y,d=len2(dx,dy);
    if(d<1)continue;
    for(let j=Math.min(d,LW);j>16;j-=6){
      const a=X+j*dx/d,b=Y+j*dy/d;
      if(!clear(a,b,17)||taken.some(q=>(q[0]-a)**2+(q[1]-b)**2<31*31))continue;
      taken.push([a,b]);
      c.save();c.translate(a,b);c.rotate(datan2(dy,dx));
      c.fillStyle=color;c.strokeStyle='#191824';c.lineWidth=1.6;
      c.beginPath();c.moveTo(19,0);c.lineTo(10,-5);c.lineTo(10,5);c.closePath();c.fill();c.stroke();
      c.fillStyle='#121520ef';c.strokeStyle=color;
      c.beginPath();c.arc(0,0,10,0,TAU);c.fill();c.stroke();c.restore();
      txt(c,label,a,b,'700 12px '+FONT,color,'center',2);break
    }
  }
  c.restore()
}
