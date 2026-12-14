/* ================= 战斗内核：固定节拍，不碰画面 =================
   一秒 30 拍。同一个种子、同样的操作，算出来的结果一位不差（随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2）。
   画面那边只读状态，再把 G.ev 里的事件拿去放特效和声音。 */
const TICK = 1 / 30;
function hasBuff(u, id) { for (const b of u.buffs) if (b.id === id) return b; return null }
function addBuff(u, id, t, o) { let b = hasBuff(u, id); if (!b) { b = { id, t }; u.buffs.push(b) } b.t = t; if (o) Object.assign(b, o); return b }
function rmBuff(u, id) { const i = u.buffs.findIndex(b => b.id === id); if (i >= 0) u.buffs.splice(i, 1) }
function dist(a, b) { return len2(a.x - b.x, a.y - b.y) }
function ev(G, o) { if (!G.opts.noev) G.ev.push(o) }
function addThreat(e, u, v) { e.threat[u.id] = (e.threat[u.id] || 0) + v }
function gainRes(u, v) { u.res = Math.min(u.resMax, u.res + v) }
function clampArena(u) { const d = len2(u.x, u.y), lim = ARENA_R - u.r; if (d > lim) { u.x *= lim / d; u.y *= lim / d } }
function mkUnit(G, o) {
  const u = Object.assign({ id: G.nid++, team: 0, kind: 'pc', cls: '', name: '', x: 0, y: 0, px: 0, py: 0, r: 12, face: -PI / 2, mx: 0, my: 0, moving: 0, walk: 0, spd: 150, alive: true, hp: 1, hpMax: 1, res: 0, resMax: 0, resRegen: 0, armor: 0, thr: 1, dmgK: 1,
    gcd: 0, cds: {}, cast: null, bc: null, queue: null, autoT: 0, buffs: [], shield: 0, shieldT: 0, target: 0, ftarget: 0, threat: null, act: '', actT: 9, actId: '', hitT: 0, stun: 0, dash: null, swing: null, dmg: 0, heal: 0, taken: 0, ai: null }, o);
  u.px = u.x; u.py = u.y; G.units.push(u); G.byId[u.id] = u; return u;
}
function newFight(pcls, seed, opts) {
  const G = { tick: 0, t: 0, seed: seed >>> 0, rnd: mkRng(seed), units: [], byId: {}, party: [], proj: [], zones: [], ev: [], nid: 1, state: 'fight', result: '', endIn: 0, opts: opts || {}, auto: !!(opts && opts.auto),
    input: { mx: 0, my: 0, press: [], hold: [0, 0, 0, 0, 0, 0], target: 0, ftarget: -1, cycle: 0 }, pull: false, pullT: 0, castN: 0, intr: null, addsT: 0, st: { intr: 0, miss: 0, hitZone: 0, shock: 0, deaths: 0 } };
  const pos = { warrior: [0, 215], rogue: [70, 255], priest: [-45, 335], mage: [85, 345], hunter: [-135, 320] }, slot = { priest: 0, mage: .85, hunter: -.85, rogue: .4 };
  for (const c of ['warrior', 'priest', 'mage', 'hunter', 'rogue']) {
    const C = CLS[c], me = c === pcls;
    const u = mkUnit(G, { kind: me ? 'pc' : 'bot', cls: c, name: me ? '你' : BOT_NAME[c], x: pos[c][0], y: pos[c][1], r: C.r, spd: C.spd, hp: C.hp, hpMax: C.hp, armor: C.armor, thr: C.thr, res: C.res ? C.res.start : 0, resMax: C.res ? C.res.max : 0, resRegen: C.res ? C.res.regen : 0,
      ai: { dz: 0, react: 0, goal: null, slot: slot[c] || 0, addDelay: .8 + G.rnd() * 1.2, dsp: 0 } });
    G.party.push(u); if (me) G.player = u;
  }
  const b = G.boss = mkUnit(G, { team: 1, kind: 'boss', cls: 'boss', name: BOSS.n, x: 0, y: -70, r: BOSS.r, spd: BOSS.spd, hp: BOSS.hp, hpMax: BOSS.hp, face: PI / 2, threat: {}, phase: 1, stacks: 0, lock: 0, enr: 0, starN: 0,
    tm: { cleave: 7, star: 5, shock: BOSS.shock.first, dot: BOSS.dot.first }, autoT: 1 });
  for (const u of G.party) u.target = b.id;
  return G;
}
/* ---------- 伤害、治疗、死亡 ---------- */
function doPull(G, by) { G.pull = true; G.pullT = G.t; const b = G.boss; if (by && !(b.threat[by.id] > 0)) addThreat(b, by, 1); ev(G, { k: 'pull' }) }
function dealDmg(G, src, tg, amt, o) {
  if (!tg.alive || G.state !== 'fight') return 0; o = o || {};
  let d = amt * (src ? src.dmgK : 1);
  if (o.phys && tg.armor) d *= 1 - tg.armor;
  if (hasBuff(tg, 'wall')) d *= .5;
  let crit = false; if (src && src.team === 0 && !o.nocrit && G.rnd() < .15) { d *= 1.6; crit = true }
  d = Math.floor(d + .5); let abs = 0;
  if (tg.shield > 0) { abs = Math.min(tg.shield, d); tg.shield -= abs; d -= abs }
  tg.hp -= d; tg.taken += d; tg.hitT = .2; if (src) src.dmg += d + abs;
  if (tg.threat && src && src.team === 0) { addThreat(tg, src, (d + abs) * src.thr * (o.thr || 1)); if (!G.pull) doPull(G, src) }
  if (tg.cls === 'warrior' && d > 0) gainRes(tg, 2 + d / 60);
  ev(G, { k: 'dmg', s: src ? src.id : 0, t: tg.id, v: d, abs, crit, av: o.av ? 1 : 0 });
  if (o.av && tg === G.player) G.st.hitZone++;
  if (tg.hp <= 0) kill(G, tg);
  return d;
}
function healU(G, src, tg, amt) {
  if (!tg.alive) return 0; const v = Math.min(tg.hpMax - tg.hp, Math.floor(amt + .5)); tg.hp += v;
  if (src) { src.heal += v; if (v > 0) for (const e of G.units) if (e.team === 1 && e.alive) addThreat(e, src, v * .25) }
  ev(G, { k: 'heal', s: src ? src.id : 0, t: tg.id, v }); return v;
}
function kill(G, u) {
  u.alive = false; u.hp = 0; u.cast = null; u.bc = null; u.queue = null; u.mx = u.my = 0; u.moving = 0; u.buffs.length = 0; u.shield = 0; u.act = 'die'; u.actT = 0; u.dash = null; u.swing = null;
  ev(G, { k: 'die', u: u.id });
  if (u.kind === 'boss') { for (const a of G.units) if (a.kind === 'add' && a.alive) kill(G, a); G.zones.length = 0; G.proj.length = 0; G.result = 'win'; G.state = 'ending'; G.endIn = 2.8 }
  else if (u.team === 0) { G.st.deaths++; if (!G.party.some(p => p.alive)) { G.result = 'lose'; G.state = 'ending'; G.endIn = 2.2 } }
}
/* ---------- 地上的范围（圈、扇形） ---------- */
function inZone(z, x, y, m) {
  const dx = x - z.x, dy = y - z.y, d = len2(dx, dy);
  if (z.kind === 'circle') return d <= z.r + m;
  if (d > z.r + m) return false; if (d < 1) return true;
  return Math.abs(angDiff(z.a, datan2(dy, dx))) <= z.half + (m > 0 ? m / d : 0);
}
function addZone(G, o) { const z = Object.assign({ id: G.nid++, team: 0, t: 1, dur: 1 }, o); z.dur = z.t; G.zones.push(z); return z }
function addProj(G, src, tg, kind, spd, o) { G.proj.push(Object.assign({ id: G.nid++, k: kind, x: src.x, y: src.y, px: src.x, py: src.y, tid: tg.id, s: src.id, spd, dmg: 0, phys: 0, slow: 0 }, o)) }
/* ---------- 放技能 ---------- */
function nearestEnemy(G, u) { let best = null, bd = 1e9; for (const e of G.units) if (e.team !== u.team && e.alive) { const d = dist(u, e) - e.r; if (d < bd) { bd = d; best = e } } return best }
function pickAlly(G, u, id) {
  const inR = p => p.alive && dist(u, p) <= HEAL_RANGE, ft = G.byId[u.ftarget];
  let best = null, bv = 9;
  if (id === 'p_purify') { if (ft && inR(ft) && hasBuff(ft, 'dot')) return ft; for (const p of G.party) if (inR(p) && hasBuff(p, 'dot')) { const v = p.hp / p.hpMax; if (v < bv) { bv = v; best = p } } return best }
  if (ft && inR(ft)) return ft;
  for (const p of G.party) if (inR(p)) { let v = p.hp / p.hpMax; if (id === 'p_hot' && hasBuff(p, 'hot')) v += .5; if (id === 'p_ward' && p.shield > 0) v += .5; if (CLS[p.cls].role === 'tank') v -= .001; if (v < bv) { bv = v; best = p } }
  return best;
}
function tryIntr(G, u, tg) {
  if (tg.bc && tg.bc.intr) { const n = tg.bc.n; tg.bc = null; tg.stun = 1.3; tg.act = 'stag'; tg.actT = 0; G.st.intr++; if (G.intr) G.intr.done = 1; ev(G, { k: 'intr', by: u.id, t: tg.id, n }); return true }
  return false;
}
function cancelCast(G, u) { if (u.cast) { u.cast = null; u.act = ''; ev(G, { k: 'cancel', u: u.id }) } }
function castSk(G, u, id, loud) {
  const sk = SK[id], fail = why => { if (loud && u === G.player) ev(G, { k: 'fail', why, id }); return why };
  if (!u.alive) return 'dead'; if (u.stun > 0 || u.dash) return fail('stun');
  if ((u.cds[id] || 0) > 0) return fail('cd');
  if (sk.gcd && u.gcd > 0) { if (loud && u.gcd <= .45) u.queue = { id, t: .7 }; return fail('gcd') }
  if (u.cast && (sk.gcd || sk.cast > 0)) { if (loud && u.cast.dur - u.cast.t <= .45) u.queue = { id, t: .7 }; return fail('busy') }
  if (u.res < sk.cost) return fail('res');
  let tg = null;
  if (sk.tg === 'enemy') {
    tg = G.byId[u.target]; if (!tg || !tg.alive || tg.team === u.team) { tg = nearestEnemy(G, u); if (tg) u.target = tg.id }
    if (!tg) return fail('notarget');
    const d = dist(u, tg) - tg.r, rg = sk.range === 'melee' ? u.r + 34 : sk.range;
    if (d > rg) return fail('range'); if (sk.minRange && d < sk.minRange) return fail('close');
  } else if (sk.tg === 'ally') { tg = pickAlly(G, u, id); if (!tg) return fail(id === 'p_purify' ? 'nodot' : 'notarget') }
  if (sk.cast > 0 && (u.mx !== 0 || u.my !== 0)) return fail('moving');
  if (tg && tg !== u) u.face = datan2(tg.y - u.y, tg.x - u.x);
  if (sk.gcd) u.gcd = GCD;
  if (sk.cast > 0) { u.cast = { id, sk, t: 0, dur: sk.cast, tid: tg ? tg.id : 0 }; u.act = 'cast'; u.actT = 0; u.actId = id; ev(G, { k: 'cast', u: u.id, id }) }
  else { u.res -= sk.cost; u.cds[id] = sk.cd; doSkill(G, u, id, tg) }
  return 'ok';
}
function finishCast(G, u) {
  const c = u.cast; u.cast = null; const sk = c.sk; let tg = c.tid ? G.byId[c.tid] : null;
  if (c.tid && (!tg || !tg.alive)) { u.act = ''; ev(G, { k: 'cancel', u: u.id }); return }
  if (u.res < sk.cost) { u.act = ''; return }
  u.res -= sk.cost; u.cds[c.id] = sk.cd; doSkill(G, u, c.id, tg);
}
function doSkill(G, u, id, tg) {
  u.act = 'skill'; u.actT = 0; u.actId = id;
  switch (id) {
    case 'w_slash': dealDmg(G, u, tg, 190, { phys: 1, thr: 1.5 }); gainRes(u, 15); u.act = 'atk'; break;
    case 'w_bash': dealDmg(G, u, tg, 70, { phys: 1, thr: 2 }); tryIntr(G, u, tg); u.act = 'bash'; break;
    case 'w_taunt': { addBuff(tg, 'taunt', 5, { by: u.id }); let m = 0; for (const k in tg.threat) if (tg.threat[k] > m) m = tg.threat[k]; tg.threat[u.id] = m * 1.2 + 400; tg.target = u.id; if (!G.pull) doPull(G, u) } break;
    case 'w_quake': for (const e of G.units) if (e.team === 1 && e.alive && dist(u, e) - e.r <= 135) { dealDmg(G, u, e, 260, { phys: 1, thr: 3 }); if (e.kind === 'add' && e.alive) e.stun = 2 } break;
    case 'w_wall': addBuff(u, 'wall', 6); break;
    case 'w_charge': u.dash = { tid: tg.id, t: 0 }; gainRes(u, 20); break;
    case 'm_bolt': addProj(G, u, tg, 'fire', 620, { dmg: 430 }); break;
    case 'm_counter': tryIntr(G, u, tg); break;
    case 'm_ice': addProj(G, u, tg, 'ice', 780, { dmg: 150, slow: 3 }); break;
    case 'm_ring': for (const e of G.units) if (e.team === 1 && e.alive && dist(u, e) - e.r <= 150) { dealDmg(G, u, e, 180, {}); if (e.kind === 'add' && e.alive) addBuff(e, 'root', 3) } break;
    case 'm_blink': { let dx = u.mx, dy = u.my; if (dx === 0 && dy === 0) { dx = dcos(u.face); dy = dsin(u.face) } const ox = u.x, oy = u.y; u.x += dx * 175; u.y += dy * 175; clampArena(u); rmBuff(u, 'slow'); u.px = u.x; u.py = u.y; ev(G, { k: 'blink', u: u.id, ox, oy }) } break;
    case 'm_meteor': G.proj.push({ id: G.nid++, k: 'meteor', x: tg.x, y: tg.y, px: tg.x, py: tg.y, t: .5, s: u.id, tid: tg.id }); break;
    case 'p_mend': healU(G, u, tg, 620); break;
    case 'p_purify': rmBuff(tg, 'dot'); break;
    case 'p_hot': addBuff(tg, 'hot', 8, { hps: 120, by: u.id, acc: 0 }); break;
    case 'p_ward': tg.shield = 700; tg.shieldT = 12; break;
    case 'p_prayer': for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) healU(G, u, p, 380); break;
    case 'p_grace': healU(G, u, tg, tg.hpMax * .45); break;
    case 'h_pierce': addProj(G, u, tg, 'arrow', 900, { dmg: 420, phys: 1, big: 1 }); u.act = 'shoot'; break;
    case 'r_stab': dealDmg(G, u, tg, 340, { phys: 1 }); u.act = 'atk'; break;
    case 'r_kick': dealDmg(G, u, tg, 50, { phys: 1 }); tryIntr(G, u, tg); u.act = 'atk'; break;
  }
  ev(G, { k: 'sk', u: u.id, id, t: tg ? tg.id : 0 });
}
/* ---------- 仇恨：谁最招恨打谁 ---------- */
function pickTarget(G, e) {
  const tb = hasBuff(e, 'taunt'); if (tb) { const t = G.byId[tb.by]; if (t && t.alive) { e.target = t.id; return t } }
  let cur = G.byId[e.target]; if (cur && (!cur.alive || cur.team === e.team)) cur = null;
  let best = null, bv = -1; for (const p of G.party) if (p.alive) { const v = e.threat[p.id] || 0; if (v > bv) { bv = v; best = p } }
  if (!best) return null;
  if (bv <= 0) { let bd = 1e9; for (const p of G.party) if (p.alive) { const d = dist(e, p); if (d < bd) { bd = d; best = p } } }
  if (!cur) { e.target = best.id; return best }
  if (best !== cur && bv > (e.threat[cur.id] || 0) * 1.15 + 60) { e.target = best.id; return best }
  return cur;
}
/* ---------- 首领 ---------- */
function setIntrDuty(G) {
  const P = G.player, mine = P.alive && (P.cls === 'warrior' || P.cls === 'mage') && G.castN % 2 === 1;      // 第 1、3、5 次读条归玩家打断，电脑只在最后关头补一下，还不一定补得上
  G.intr = { who: mine ? 'player' : 'bots', at: .3 + G.rnd() * .35, backup: mine ? (G.rnd() < .6 ? .87 : 0) : 0, done: 0 };
}
function starfall(G, b) {
  const pool = G.party.filter(p => p.alive && p.id !== b.target), S = BOSS.star; b.starN++;
  if (!pool.length) { const t = G.byId[b.target]; if (t && t.alive) pool.push(t) }
  let n = Math.min(pool.length, (b.phase === 2 ? 3 : 2) + (G.rnd() < .4 ? 1 : 0));
  for (let i = 0; i < n; i++) { const j = i + Math.floor(G.rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t }
  const P = G.player; if (b.starN % 2 === 1 && P.alive && P.id !== b.target && pool.indexOf(P) >= n) pool[0] = P;      // 隔一次必点玩家一次
  for (let i = 0; i < n; i++) { const p = pool[i]; addZone(G, { kind: 'circle', x: p.x, y: p.y, r: S.r, t: S.delay + i * .12, dmg: S.dmg, s: b.id, n: S.n, star: 1 }) }
  b.act = 'raise'; b.actT = 0; ev(G, { k: 'bcast', id: 'star' });
}
function spawnAdds(G, b) {
  const A = BOSS.adds, P = G.player;
  for (let i = 0; i < A.n; i++) {
    const a = b.face + PI + (i - 1) * 1.15, ad = mkUnit(G, { team: 1, kind: 'add', cls: 'add', name: A.name, x: b.x + dcos(a) * 135, y: b.y + dsin(a) * 135, r: A.r, spd: A.spd, hp: A.hp, hpMax: A.hp, threat: {}, autoT: 1 + i * .3, stun: .9, idx: i, face: a });
    clampArena(ad); ad.px = ad.x; ad.py = ad.y;
    const pool = G.party.filter(p => p.alive && CLS[p.cls].role !== 'tank');
    const p = i === 0 && P.alive && CLS[P.cls].role !== 'tank' ? P : pool.length ? pool[Math.floor(G.rnd() * pool.length)] : null; if (p) addThreat(ad, p, 150);
  }
  G.addsT = G.t; ev(G, { k: 'adds' });
}
function bossCastDone(G, b, c) {
  if (c.id === 'shock') {
    G.st.shock++; if (G.intr && !G.intr.done && G.intr.who === 'player') G.st.miss++;
    ev(G, { k: 'shock' }); for (const p of G.party) if (p.alive) dealDmg(G, b, p, p.hpMax * BOSS.shock.pct, {});
    b.stacks++; b.dmgK *= 1.08;
  } else if (c.id === 'shatter') spawnAdds(G, b);
}
function bossAI(G, b, dt) {
  b.mx = b.my = 0;
  if (!G.pull) { for (const p of G.party) if (p.alive && dist(p, b) < 235) { doPull(G, p); break } if (!G.pull) return }
  if (!b.enr && G.t - G.pullT >= BOSS.enrage) { b.enr = 1; b.dmgK *= 2.5; ev(G, { k: 'enrage' }) }
  if (b.swing) { b.swing.t -= dt; if (b.swing.t <= 0) { const t = G.byId[b.swing.tid]; b.swing = null; if (t && t.alive && dist(b, t) - t.r <= b.r + 60) { dealDmg(G, b, t, BOSS.melee.dmg, { phys: 1 }); ev(G, { k: 'smash', t: t.id }) } } }
  if (b.stun > 0) return;
  const tg = pickTarget(G, b); if (!tg) return;
  if (b.bc) { const c = b.bc; c.t += dt; if (c.t >= c.dur) { b.bc = null; bossCastDone(G, b, c) } return }
  const dx = tg.x - b.x, dy = tg.y - b.y, d = len2(dx, dy), want = datan2(dy, dx);
  b.face += clamp(angDiff(b.face, want), -2.6 * dt, 2.6 * dt);
  if (b.phase === 1 && b.hp <= b.hpMax * BOSS.shatter.at) { b.phase = 2; b.swing = null; b.bc = { id: 'shatter', n: BOSS.shatter.n, t: 0, dur: BOSS.shatter.cast, intr: 0 }; b.act = 'cast'; b.actT = 0; ev(G, { k: 'bcast', id: 'shatter' }); return }
  const T = b.tm; T.cleave -= dt; T.star -= dt; T.shock -= dt; T.dot -= dt; b.lock -= dt;
  const reach = d - tg.r <= b.r + 38;
  if (b.lock <= 0 && !b.swing) {
    if (T.shock <= 0) { T.shock = BOSS.shock.cd; b.lock = 1.2; G.castN++; b.bc = { id: 'shock', n: BOSS.shock.n, t: 0, dur: BOSS.shock.cast, intr: 1 }; setIntrDuty(G); b.act = 'cast'; b.actT = 0; ev(G, { k: 'bcast', id: 'shock' }); return }
    if (T.cleave <= 0 && reach) {
      const K = BOSS.cleave; T.cleave = K.cd + G.rnd() * 2; b.lock = 1; b.bc = { id: 'cleave', n: K.n, t: 0, dur: K.wind, intr: 0 };
      addZone(G, { kind: 'cone', x: b.x, y: b.y, r: K.range, a: b.face, half: K.half, t: K.wind, dmg: K.dmg, phys: 1, s: b.id, n: K.n }); b.act = 'cleave'; b.actT = 0; ev(G, { k: 'bcast', id: 'cleave' }); return;
    }
    if (T.star <= 0) { T.star = b.phase === 2 ? BOSS.star.cd2 : BOSS.star.cd; b.lock = 1; starfall(G, b) }
    else if (T.dot <= 0) {
      T.dot = BOSS.dot.cd; b.lock = .6; const pool = G.party.filter(p => p.alive && p.id !== b.target && !hasBuff(p, 'dot'));
      if (pool.length) { const p = pool[Math.floor(G.rnd() * pool.length)]; addBuff(p, 'dot', BOSS.dot.t, { pct: BOSS.dot.pct, acc: 0 }); ev(G, { k: 'dot', t: p.id }) }
    }
  }
  if (!reach) { b.mx = dx / d; b.my = dy / d }
  else { b.autoT -= dt; if (b.autoT <= 0 && !b.swing && Math.abs(angDiff(b.face, want)) < .9) { b.autoT = BOSS.melee.iv; b.act = 'atk'; b.actT = 0; b.swing = { t: .42, tid: tg.id } } }
}
function addAI(G, a, dt) {
  a.mx = a.my = 0; if (a.stun > 0) return;
  const tg = pickTarget(G, a); if (!tg) return;
  const dx = tg.x - a.x, dy = tg.y - a.y, d = len2(dx, dy);
  if (d - tg.r > a.r + 20) { a.mx = dx / d; a.my = dy / d }
  else { a.face = datan2(dy, dx); a.autoT -= dt; if (a.autoT <= 0) { a.autoT = BOSS.adds.iv; a.act = 'atk'; a.actT = 0; dealDmg(G, a, tg, BOSS.adds.dmg, { phys: 1 }) } }
}
/* ---------- 电脑队友（开自动时玩家的角色也走这一套） ---------- */
function moveTo(u, x, y, stop) { const dx = x - u.x, dy = y - u.y, d = len2(dx, dy); if (d <= (stop || 6)) return true; u.mx = dx / d; u.my = dy / d; return false }
function escapeZone(G, u, z) {
  let dx = u.x - z.x, dy = u.y - z.y; const d = len2(dx, dy);
  if (z.kind === 'circle') {
    if (d < 3) {      // 正站在圈心：贴着首领就背着它跑，不然往场地中间跑
      const b = G.boss, bx = u.x - b.x, by = u.y - b.y, bd = len2(bx, by), c = len2(u.x, u.y);
      if (b.alive && bd < 170 && bd > 1) { dx = bx / bd; dy = by / bd } else if (c > 2) { dx = -u.x / c; dy = -u.y / c } else { dx = 1; dy = 0 }
    } else { dx /= d; dy /= d }
  }
  else { const side = angDiff(z.a, datan2(dy, dx)) >= 0 ? 1 : -1; dx = -dsin(z.a) * side; dy = dcos(z.a) * side }
  u.mx = dx; u.my = dy;
}
function wantIntr(G, u) {
  const b = G.boss, I = G.intr; if (!I || I.done || !b.bc || !b.bc.intr) return false; const fr = b.bc.t / b.bc.dur;
  if (u === G.player) return I.who === 'player' ? fr >= .35 : fr >= .9;
  return I.who === 'bots' ? fr >= I.at : (I.backup > 0 && fr >= I.backup);
}
function botPos(G, u, tg) {
  const ai = u.ai, C = CLS[u.cls], b = G.boss;
  if (C.role === 'tank') {
    let cx = 0, cy = 0, n = 0; for (const p of G.party) if (p.alive && p !== u) { cx += p.x; cy += p.y; n++ }
    if (!n) return moveTo(u, tg.x, tg.y, tg.r + u.r + 20);
    let dx = tg.x - cx / n, dy = tg.y - cy / n; const l = len2(dx, dy) || 1; dx /= l; dy /= l;
    const gx = tg.x + dx * (tg.r + u.r + 8), gy = tg.y + dy * (tg.r + u.r + 8);
    if (len2(gx - u.x, gy - u.y) > 30) moveTo(u, gx, gy, 8);
    return true;
  }
  if (C.auto && C.auto.melee) {
    let gx, gy;
    if (tg.kind === 'boss') { const ga = tg.face + PI + ai.slot; gx = tg.x + dcos(ga) * (tg.r + u.r + 10); gy = tg.y + dsin(ga) * (tg.r + u.r + 10) }
    else { const dx = u.x - tg.x, dy = u.y - tg.y, l = len2(dx, dy) || 1; gx = tg.x + dx / l * (tg.r + u.r + 8); gy = tg.y + dy / l * (tg.r + u.r + 8) }
    if (len2(gx - u.x, gy - u.y) > 24) moveTo(u, gx, gy, 8);
    return true;
  }
  const dxb = u.x - b.x, dyb = u.y - b.y, db = len2(dxb, dyb), front = db < 310 && Math.abs(angDiff(b.face, datan2(dyb, dxb))) < 1.05;
  if (ai.goal && len2(ai.goal.x - u.x, ai.goal.y - u.y) < 14) ai.goal = null;
  if (!ai.goal) {
    if (tg !== b && dist(u, tg) - tg.r > C.rng - 30) { const dx = u.x - tg.x, dy = u.y - tg.y, l = len2(dx, dy) || 1, k = Math.min(l, 300); ai.goal = { x: tg.x + dx / l * k, y: tg.y + dy / l * k } }
    else if (b.alive && (db < 215 || db > 395 || front)) {
      const ga = b.face + PI + ai.slot + (G.rnd() - .5) * .3; let gx = b.x + dcos(ga) * 310, gy = b.y + dsin(ga) * 310; const l = len2(gx, gy), lim = ARENA_R - 45; if (l > lim) { gx *= lim / l; gy *= lim / l }
      ai.goal = { x: gx, y: gy };
    }
  }
  if (ai.goal) { moveTo(u, ai.goal.x, ai.goal.y, 8); return false }
  return true;
}
function botAct(G, u, tg, adds, still) {
  const b = G.boss;
  switch (u.cls) {
    case 'warrior': {
      if (wantIntr(G, u)) castSk(G, u, 'w_bash');
      let near = 0;
      if (adds) for (const a of adds) { if (dist(u, a) - a.r <= 135) near++; if (a.target !== u.id && !hasBuff(a, 'taunt')) { const keep = u.target; u.target = a.id; castSk(G, u, 'w_taunt'); u.target = keep } }
      if (b.alive && b.target !== u.id && !hasBuff(b, 'taunt') && G.t - G.pullT > 1) { u.target = b.id; castSk(G, u, 'w_taunt') }
      if ((b.bc && b.bc.id === 'cleave') || u.hp < u.hpMax * .45) castSk(G, u, 'w_wall');
      if (dist(u, tg) - tg.r > u.r + 60) castSk(G, u, 'w_charge');
      if (u.res >= 40 && (near > 0 || u.res >= 78)) castSk(G, u, 'w_quake');
      castSk(G, u, 'w_slash');
    } break;
    case 'mage': {
      if (wantIntr(G, u)) castSk(G, u, 'm_counter');
      if (u.cast || u.gcd > 0) return;
      if (!still) { castSk(G, u, 'm_ice'); return }
      let near = 0; if (adds) for (const a of adds) if (dist(u, a) - a.r <= 120) near++;
      if (near > 0 && castSk(G, u, 'm_ring') === 'ok') return;
      if (tg.hp > 1500 && castSk(G, u, 'm_meteor') === 'ok') return;
      if (castSk(G, u, 'm_bolt') !== 'ok') castSk(G, u, 'm_ice');
    } break;
    case 'priest': {
      const ai = u.ai; let low = null, lv = 9, hurt = 0, dot = null;
      for (const p of G.party) if (p.alive) { const v = p.hp / p.hpMax; if (v < .72) hurt++; if (v < lv) { lv = v; low = p } if (!dot && hasBuff(p, 'dot')) dot = p }
      if (!low) return;
      if (lv < .32) { u.ftarget = low.id; if (castSk(G, u, 'p_grace') === 'ok') return }
      if (u.cast || u.gcd > 0) return;
      if (dot) { if (!ai.dsp) ai.dsp = G.t + .9 + G.rnd() * 1.2; if (G.t >= ai.dsp) { u.ftarget = dot.id; if (castSk(G, u, 'p_purify') === 'ok') { ai.dsp = 0; return } } } else ai.dsp = 0;
      if (still && hurt >= 3 && castSk(G, u, 'p_prayer') === 'ok') return;
      const tk = G.party[0];
      if (tk.alive && tk.shield <= 0 && tk.hp < tk.hpMax * .9) { u.ftarget = tk.id; if (castSk(G, u, 'p_ward') === 'ok') return }
      if (tk.alive && !hasBuff(tk, 'hot') && tk.hp < tk.hpMax * .95) { u.ftarget = tk.id; if (castSk(G, u, 'p_hot') === 'ok') return }
      u.ftarget = low.id;
      if (lv < .82) { if (still) { if (castSk(G, u, 'p_mend') === 'ok') return } if (!hasBuff(low, 'hot') && lv < .7) castSk(G, u, 'p_hot') }
    } break;
    case 'hunter': if (still && !u.cast && u.gcd <= 0) castSk(G, u, 'h_pierce'); break;
    case 'rogue': if (wantIntr(G, u)) castSk(G, u, 'r_kick'); castSk(G, u, 'r_stab'); break;
  }
}
function botAI(G, u, dt) {
  const ai = u.ai, C = CLS[u.cls], b = G.boss; u.mx = u.my = 0; if (u.dash || u.stun > 0) return;
  if (!G.pull) { if (C.role === 'tank' && G.t > 2) { u.target = b.id; if (castSk(G, u, 'w_charge') !== 'ok') moveTo(u, b.x, b.y, 60) } return }
  let adds = null; for (const e of G.units) if (e.kind === 'add' && e.alive) { adds = adds || []; adds.push(e) }
  let dz = null, dzT = 99; for (const z of G.zones) if (z.team === 0 && z.t < dzT && inZone(z, u.x, u.y, 16)) { dz = z; dzT = z.t }
  if (dz && !(C.role === 'tank' && dz.kind === 'cone')) {
    if (!ai.dz) { ai.dz = 1; ai.react = .25 + G.rnd() * .4 + (G.rnd() < .05 ? .7 : 0) }
    ai.react -= dt;
    if (ai.react <= 0) { escapeZone(G, u, dz); ai.goal = null; if (u.cast) cancelCast(G, u); botAct(G, u, G.byId[u.target] || b, adds, false); return }
  } else ai.dz = 0;
  let tg = b; if (C.role === 'dps' && adds && G.t - G.addsT > ai.addDelay) tg = adds[0];
  if (!tg.alive) return; u.target = tg.id;
  if (C.role !== 'tank' && G.t - G.pullT < .9) return;
  // 治疗够不着要加的人，就往他那边靠
  if (C.role === 'heal') { let low = null, lv = .8; for (const p of G.party) if (p.alive && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p } if (low && dist(u, low) > HEAL_RANGE - 20) { moveTo(u, low.x, low.y, 300); ai.goal = null; botAct(G, u, tg, adds, false); return } }
  let still = botPos(G, u, tg);
  // 要去的地方正好在圈里：先在圈外等它炸完
  if (u.mx !== 0 || u.my !== 0) for (const z of G.zones) if (z.team === 0 && inZone(z, u.x + u.mx * 26, u.y + u.my * 26, 10)) { u.mx = u.my = 0; still = C.role === 'tank' || !!(C.auto && C.auto.melee); break }
  botAct(G, u, tg, adds, still && u.mx === 0 && u.my === 0);
}
/* ---------- 每一拍 ---------- */
function cycleTarget(G, P) { const es = G.units.filter(e => e.team === 1 && e.alive); if (!es.length) return; const i = es.findIndex(e => e.id === P.target); P.target = es[(i + 1) % es.length].id }
function applyInput(G, P, I) {
  let mx = I.mx, my = I.my; const l = len2(mx, my); if (l < .05) { mx = my = 0 } else { mx /= l; my /= l }
  P.mx = mx; P.my = my;
  if (I.target) { const t = G.byId[I.target]; if (t && t.alive && t.team === 1) P.target = t.id; I.target = 0 }
  if (I.cycle) { cycleTarget(G, P); I.cycle = 0 }
  if (I.ftarget >= 0) { P.ftarget = P.ftarget === I.ftarget ? 0 : I.ftarget; I.ftarget = -1 }
  const cur = G.byId[P.target]; if (!cur || !cur.alive) { const e = nearestEnemy(G, P); P.target = e ? e.id : 0 }
  const ft = G.byId[P.ftarget]; if (ft && !ft.alive) P.ftarget = 0;
  const sk = CLS[P.cls].sk;
  for (const i of I.press) if (sk[i]) castSk(G, P, sk[i], true);
  I.press.length = 0;
  for (let i = 0; i < 6; i++) if (I.hold[i] && sk[i] && SK[sk[i]].gcd) castSk(G, P, sk[i], false);      // 按住不放：一好就接着放（只管占公共冷却的那几个）
}
function unitUpdate(G, u, dt) {
  if (u.gcd > 0) u.gcd -= dt; for (const k in u.cds) if (u.cds[k] > 0) u.cds[k] -= dt;
  if (u.hitT > 0) u.hitT -= dt; u.actT += dt; if (u.stun > 0) u.stun -= dt;
  for (let i = u.buffs.length - 1; i >= 0; i--) {
    const bf = u.buffs[i]; bf.t -= dt;
    if (bf.id === 'hot') { bf.acc += dt; if (bf.acc >= 1) { bf.acc -= 1; healU(G, G.byId[bf.by], u, bf.hps) } }
    else if (bf.id === 'dot') { bf.acc += dt; if (bf.acc >= 1) { bf.acc -= 1; dealDmg(G, null, u, u.hpMax * bf.pct, {}); if (!u.alive) return } }
    if (bf.t <= 0) u.buffs.splice(i, 1);
  }
  if (u.shield > 0) { u.shieldT -= dt; if (u.shieldT <= 0) u.shield = 0 }
  if (u.resRegen) u.res = Math.min(u.resMax, u.res + u.resRegen * dt);
  u.moving = 0;
  if (u.dash) {
    const tg = G.byId[u.dash.tid]; u.dash.t += dt;
    if (!tg || !tg.alive || u.dash.t > .8) u.dash = null;
    else { const dx = tg.x - u.x, dy = tg.y - u.y, d = len2(dx, dy), stop = tg.r + u.r + 8; if (d <= stop + 2) u.dash = null; else { const st = Math.min(1500 * dt, d - stop); u.x += dx / d * st; u.y += dy / d * st; u.face = datan2(dy, dx); u.moving = 1; u.walk += st * .11 } }
  } else if ((u.mx !== 0 || u.my !== 0) && u.stun <= 0 && !hasBuff(u, 'root')) {
    if (u.cast) cancelCast(G, u);
    let sp = u.spd; if (hasBuff(u, 'slow')) sp *= .6;
    u.x += u.mx * sp * dt; u.y += u.my * sp * dt; u.moving = 1; u.walk += sp * dt * .11;
    if (u.kind !== 'boss') u.face = datan2(u.my, u.mx);
  }
  clampArena(u);
  const b = G.boss; if (u !== b && b.alive) { const dx = u.x - b.x, dy = u.y - b.y, d = len2(dx, dy), min = b.r * .8 + u.r * .6; if (d < min) { if (d < .01) { u.y += min } else { u.x = b.x + dx / d * min; u.y = b.y + dy / d * min } } }
  if (u.cast) { u.cast.t += dt; if (u.cast.t >= u.cast.dur) finishCast(G, u) }
  if (u.queue) { u.queue.t -= dt; if (castSk(G, u, u.queue.id, false) === 'ok' || u.queue.t <= 0) u.queue = null }
  // 普攻
  const C = CLS[u.cls], A = C && C.auto; if (!A) return;
  if (u.autoT > 0) u.autoT -= dt;
  if (u.cast || u.stun > 0 || u.dash || u.autoT > 0) return;
  if (!G.pull && C.role !== 'tank') return;
  if (G.pull && u.kind === 'bot' && C.role !== 'tank' && G.t - G.pullT < .9) return;
  const tg = G.byId[u.target]; if (!tg || !tg.alive || tg.team === u.team) return;
  const d = dist(u, tg) - tg.r; if (d > (A.melee ? u.r + 34 : A.range)) return;
  if (!A.melee && u.moving) return;
  u.autoT = A.iv; if (!u.moving) u.face = datan2(tg.y - u.y, tg.x - u.x);
  if (u.act !== 'skill' || u.actT > .3) { u.act = A.melee ? 'atk' : 'shoot'; u.actT = 0 }
  if (A.melee) { dealDmg(G, u, tg, A.dmg, { phys: 1 }); if (u.cls === 'warrior') gainRes(u, 8); ev(G, { k: 'swing', u: u.id, t: tg.id }) }
  else { addProj(G, u, tg, A.proj, 840, { dmg: A.dmg, phys: A.proj === 'arrow' ? 1 : 0 }); ev(G, { k: 'shoot', u: u.id }) }
}
function tickFight(G) {
  const dt = TICK; if (G.state === 'done') return;
  G.tick++; G.t += dt;
  for (const u of G.units) { u.px = u.x; u.py = u.y }
  if (G.state === 'ending') { for (const u of G.units) u.actT += dt; G.endIn -= dt; if (G.endIn <= 0) G.state = 'done'; return }
  const P = G.player;
  if (P.alive && !G.auto) applyInput(G, P, G.input); else { G.input.press.length = 0; G.input.target = 0; G.input.cycle = 0; G.input.ftarget = -1 }
  for (let i = 0; i < G.units.length; i++) { const u = G.units[i]; if (!u.alive) { u.actT += dt; continue } if (u.kind === 'boss') bossAI(G, u, dt); else if (u.kind === 'add') addAI(G, u, dt); else if (u !== P || G.auto) botAI(G, u, dt) }
  for (let i = 0; i < G.units.length; i++) { const u = G.units[i]; if (u.alive && G.state === 'fight') unitUpdate(G, u, dt) }
  // 飞行物
  for (let i = G.proj.length - 1; i >= 0; i--) {
    const p = G.proj[i]; if (G.state !== 'fight') break;
    if (p.k === 'meteor') { p.t -= dt; if (p.t <= 0) { G.proj.splice(i, 1); const src = G.byId[p.s]; ev(G, { k: 'boom', x: p.x, y: p.y, r: 95, fire: 1 }); for (const e of G.units) if (e.team === 1 && e.alive && len2(e.x - p.x, e.y - p.y) - e.r <= 95) dealDmg(G, src, e, e.id === p.tid ? 1050 : 520, {}) } continue }
    const tg = G.byId[p.tid]; if (!tg || !tg.alive) { G.proj.splice(i, 1); continue }
    p.px = p.x; p.py = p.y; const dx = tg.x - p.x, dy = tg.y - p.y, d = len2(dx, dy), st = p.spd * dt;
    if (d <= st + tg.r * .6) { G.proj.splice(i, 1); const src = G.byId[p.s]; ev(G, { k: 'hit', p: p.k, t: tg.id }); dealDmg(G, src, tg, p.dmg, { phys: p.phys }); if (p.slow && tg.kind === 'add' && tg.alive) addBuff(tg, 'slow', p.slow) }
    else { p.x += dx / d * st; p.y += dy / d * st }
  }
  // 地上的范围到点就炸
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const z = G.zones[i]; z.t -= dt; if (z.t > 0) continue;
    G.zones.splice(i, 1); const src = G.byId[z.s]; ev(G, { k: 'boom', x: z.x, y: z.y, r: z.r, cone: z.kind === 'cone' ? 1 : 0, a: z.a, half: z.half, star: z.star ? 1 : 0 });
    if (src && !src.alive) continue;
    for (const u of G.units) if (u.team === z.team && u.alive && inZone(z, u.x, u.y, 0)) {
      // 坠星：吃一个留「灼伤」30 秒，带着灼伤再吃一个伤害翻倍——失误一次能救回来，连着失误就倒
      const bn = z.star ? hasBuff(u, 'burn') : null, k = bn ? 1 + bn.n : 1;
      dealDmg(G, src, u, z.dmg * k, { phys: z.phys, av: 1 }); if (z.star && u.alive) addBuff(u, 'burn', 30, { n: (bn ? bn.n : 0) + 1 });
    }
    if (G.state !== 'fight') break;
  }
}
/* 局面指纹：两边对一下就知道算得一不一样 */
function fightHash(G) { let h = G.tick | 0; const mix = v => { h = (Math.imul(h ^ (v | 0), 0x9E3779B1) + 0x7F4A7C15) | 0 }; for (const u of G.units) { mix(u.hp); mix(Math.floor(u.x * 64)); mix(Math.floor(u.y * 64)); mix(Math.floor(u.res * 16)) } return h >>> 0 }
if (typeof module !== 'undefined') module.exports = { newFight, tickFight, fightHash, CLS, SK, BOSS, TICK };
