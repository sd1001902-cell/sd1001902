/* ================= 战斗内核：固定节拍，不碰画面，不碰存档 =================
   一秒 30 拍。同一个种子、同样的操作，算出来的结果一位不差（随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2）。
   野外（field）和副本（dungeon）是同一套：单位、技能、仇恨、地上的范围、怪的招式、电脑队友。
   经验、掉落、任务这些不在这里算：内核只往 G.ev 里报事件（kill、clear……），外面拿去结算、放特效。 */
const TICK = 1 / 30;
function hasBuff(u, id) { for (const b of u.buffs) if (b.id === id) return b; return null }
function addBuff(u, id, t, o) { let b = hasBuff(u, id); if (!b) { b = { id, t }; u.buffs.push(b) } b.t = t; if (o) Object.assign(b, o); return b }
function rmBuff(u, id) { const i = u.buffs.findIndex(b => b.id === id); if (i >= 0) u.buffs.splice(i, 1) }
function dist(a, b) { return len2(a.x - b.x, a.y - b.y) }
function ev(G, o) { if (!G.opts.noev) G.ev.push(o) }
function addThreat(e, u, v) { e.threat[u.id] = (e.threat[u.id] || 0) + v }
function gainRes(u, v) { u.res = Math.min(u.resMax, u.res + v) }
function clampB(G, u) {
  const B = G.bounds;
  if (B.t === 'c') { const d = len2(u.x, u.y), lim = B.r - u.r; if (d > lim) { u.x *= lim / d; u.y *= lim / d } }
  else { const hw = B.w / 2 - u.r, hh = B.h / 2 - u.r; if (u.x < -hw) u.x = -hw; else if (u.x > hw) u.x = hw; if (u.y < -hh) u.y = -hh; else if (u.y > hh) u.y = hh }
}
function baseG(kind, seed, opts) {
  return { kind, tick: 0, t: 0, seed: seed >>> 0, rnd: mkRng(seed), units: [], byId: {}, party: [], proj: [], zones: [], fz: [], traps: [], ev: [], nid: 1, state: 'play', result: '', endIn: 0, opts: opts || {}, auto: !!(opts && opts.auto),
    input: { mx: 0, my: 0, press: [], hold: [0, 0, 0, 0, 0, 0], target: 0, ftarget: -1, cycle: 0, pot: 0 }, bounds: { t: 'c', r: 500 }, pull: false, pullT: 0, castN: 0, intr: null, boss: null, tank: null, calm: 9, respawn: [], cleared: false, pillars: [], pads: [], beam: null, pb: {}, pbT: 0, stageT: 0,
    st: { intr: 0, miss: 0, hitZone: 0, shock: 0, deaths: 0 } };
}
function mkUnit(G, o) {
  const u = Object.assign({ id: G.nid++, team: 0, kind: 'pc', cls: '', name: '', lv: 1, x: 0, y: 0, px: 0, py: 0, r: 12, face: -PI / 2, mx: 0, my: 0, moving: 0, walk: 0, spd: 150, alive: true, hp: 1, hpMax: 1, res: 0, resMax: 0, resRegen: 0, armor: 0, thr: 1, pow: 1, crit: 0, dmgK: 1,
    gcd: 0, cds: {}, cast: null, bc: null, queue: null, autoT: 0, buffs: [], shield: 0, shieldT: 0, target: 0, ftarget: 0, threat: null, act: '', actT: 9, actId: '', hitT: 0, stun: 0, dash: null, swing: null, dmg: 0, heal: 0, taken: 0, ai: null, sk: null, mods: null, flags: {}, potCd: 0, pot: 0, combat: false, deadT: 0 }, o);
  u.px = u.x; u.py = u.y; G.units.push(u); G.byId[u.id] = u; return u;
}
/* ps：角色面板算好的一张表 {cls,name,lv,race,fac,look,pow,hpMax,armor,crit,sk,mods,flags,thrK,spdK,regenK,rageK,pot} */
/* 天赋带来的：站哪个位置、伤害和治疗的倍率、契兽 */
function heroExtra(G, u, ps) {
  const C = CLS[u.cls]; u.role = ps.role || C.role; u.thr = (u.role === 'tank' ? C.thr : 1) * (1 + (ps.thrK || 0)); u.dmgP = ps.dmgP || 1; u.healP = ps.healP || 1;
  if (ps.pet) { if (!u.pet) u.pet = { x: u.x - 30, y: u.y + 20, px: u.x - 30, py: u.y + 20, t: 1, tid: 0, face: 0, act: '', actT: 9, walk: 0, mv: 0 }; u.pet.k = ps.pet } else u.pet = null;
  tal2Init(G, u, ps);      /* 天赋第二层以后的（21_tal2.js）：有没有点、状态 */
}
const roleOf = u => u.role || CLS[u.cls].role;
function addStk(u, id, max, dur) { if (!u.stk || u.stk.id !== id) u.stk = { id, n: 0, t: dur }; u.stk.n = Math.min(max, u.stk.n + 1); u.stk.t = dur }
function behind(src, tg) { return dcos(tg.face) * (src.x - tg.x) + dsin(tg.face) * (src.y - tg.y) < 0 }
const hasteK = u => (hasBuff(u, 'berserk') ? .7 : 1) * (u.stk && u.stk.id === 'fury' ? 1 - .04 * Math.min(5, u.stk.n) : 1);      /* 血怒加攻速只算前 5 层（嗜血叠上去的只加伤害） */
/* 英雄打怪的伤害倍率：天赋的位置加成、破甲、审判、血怒、充能、背袭、同猎 */
function heroMul(G, src, tg, o) {
  let k = src.dmgP || 1; const f = src.flags || {};
  const sd = hasBuff(tg, 'sunder'); if (sd && sd.by === src.id) k *= 1 + .05 * sd.n;
  if (hasBuff(tg, 'judged')) k *= 1.08;
  if (src.stk) k *= src.stk.id === 'fury' ? 1 + .04 * src.stk.n : src.stk.id === 'charge' ? 1 + .05 * src.stk.n : 1;
  if (f.backstab && o.melee && behind(src, tg)) k *= 1.15;
  if (f.pack && src.pet && src.pet.tid === tg.id) k *= 1.06;
  if (src.t2) k *= tal2Mul(G, src, tg, o);      /* 天赋第二层以后的伤害加成（21_tal2.js） */
  return k;
}
function critChance(G, src, tg, o) {
  if (o.crit || hasBuff(src, 'shcrit')) return 2; const f = src.flags || {};
  const c2 = src.t2 ? tal2Crit(G, src, tg, o) : 0; if (c2 >= 2) return 2;      /* 天赋第二层以后的暴击（21_tal2.js） */
  return c2 + src.crit + (G.pb.m_wit > 0 ? .03 : 0) + (hasBuff(src, 'berserk') ? .3 : 0) + (f.shatter && (hasBuff(tg, 'chill') || hasBuff(tg, 'slow') || hasBuff(tg, 'root')) ? .4 : 0);
}
/* 契兽：跟着主人，咬主人的目标；不会挨打，伤害算主人的 */
function petTick(G, u, dt) {
  const p = u.pet; p.px = p.x; p.py = p.y; p.actT += dt; const tg = G.byId[u.target], on = tg && tg.alive && tg.team === 1 && !tg.reset && (tg.combat || u.cast || u.act === 'shoot');
  let gx = u.x - dcos(u.face) * 34 + 14, gy = u.y - dsin(u.face) * 34 + 16, stop = 10; p.tid = 0;
  if (on) { gx = tg.x; gy = tg.y; stop = tg.r + 26; p.tid = tg.id }
  const dx = gx - p.x, dy = gy - p.y, d = len2(dx, dy);
  if (d > 420 && !on) { p.x = u.x; p.y = u.y } else if (d > stop) { const st = Math.min(d - stop, 215 * dt); p.x += dx / d * st; p.y += dy / d * st; p.walk += st * .11; p.mv = 1; p.face = datan2(dy, dx) } else p.mv = 0;
  p.t -= dt; if (on && d <= stop + 14 && p.t <= 0) { p.t = 1.4; p.act = 'atk'; p.actT = 0; p.face = datan2(tg.y - p.y, tg.x - p.x); dealDmg(G, u, tg, 48 * p.k, { phys: 1, nocrit: 1 }) }
}
function mkHero(G, ps, x, y, me) {
  const C = CLS[ps.cls];
  const u = mkUnit(G, { kind: me ? 'pc' : 'bot', cls: ps.cls, name: ps.name, lv: ps.lv, race: ps.race || 'human', fac: ps.fac || 'seal', gear: ps.gear || null, x, y, r: C.r, spd: C.spd * (1 + (ps.spdK || 0)), hp: ps.hpMax, hpMax: ps.hpMax, armor: ps.armor, crit: ps.crit, pow: ps.pow,
    thr: C.thr, res: C.res ? C.res.start : 0, resMax: C.res ? C.res.max : 0, resRegen: C.res ? C.res.regen * (1 + (ps.regenK || 0)) : 0, rageK: 1 + (ps.rageK || 0), sk: ps.sk.slice(), mods: ps.mods || {}, flags: ps.flags || {}, pot: ps.pot || 0,
    ai: { dz: 0, react: 0, goal: null, slot: 0, addDelay: .6 + G.rnd() * 1, dsp: 0 } });
  heroExtra(G, u, ps); G.party.push(u); if (me) G.player = u; return u;
}
const BOT_ARM = { warrior: .35, paladin: .35, priest: .03, mage: .03, hunter: .12, rogue: .12 };
const BOT_RACE = { seal: { warrior: 'dwarf', priest: 'human', mage: 'elf', hunter: 'elf', rogue: 'human' }, star: { warrior: 'kuafu', priest: 'zhong', mage: 'zhong', hunter: 'qingqiu', rogue: 'qingqiu' } };
function botSheet(cls, lv, fac) { const C = CLS[cls], L = lv || 10; return { cls, name: BOT_NAME[cls], lv: L, fac: fac || 'seal', race: (BOT_RACE[fac] || BOT_RACE.seal)[cls], pow: lvK(L), hpMax: Math.round(C.hp * lvK(L)), armor: BOT_ARM[cls], crit: .15, sk: C.sk.filter(id => SK[id].lv <= L).concat(C.buff && SK[C.buff].lv <= L ? [C.buff] : []) } }
/* 升级、换装备、点天赋以后，把场上那个人的数值换成新的（血量按比例留着） */
function refreshHero(G, ps) {
  const u = G.player, C = CLS[ps.cls], k = u.hpMax > 0 ? u.hp / u.hpMax : 1; u.lv = ps.lv; u.pow = ps.pow; u.hpMax = ps.hpMax; u.hp = Math.max(1, Math.round(ps.hpMax * k)); u.armor = ps.armor; u.crit = ps.crit; u.sk = ps.sk.slice(); u.mods = ps.mods || {}; u.flags = ps.flags || {}; u.pot = ps.pot || 0; u.gear = ps.gear || null;
  u.thr = C.thr * (1 + (ps.thrK || 0)); u.spd = C.spd * (1 + (ps.spdK || 0)); u.resRegen = C.res.regen * (1 + (ps.regenK || 0)); u.rageK = 1 + (ps.rageK || 0); heroExtra(G, u, ps);
}
function mkMob(G, id, lv, x, y, o) {
  const D = MOB[id], k = lvK(lv), hk = (o && o.hpK) || 1, dk = (o && o.dmgK) || 1, hp = Math.round(D.hp * k * hk);
  const e = mkUnit(G, { team: 1, kind: D.boss ? 'boss' : 'mob', cls: 'mob', mob: id, def: D, name: D.n, lv, elite: D.elite || 0, x, y, r: D.r, spd: D.spd, hp, hpMax: hp, pow: k * dk, face: PI / 2, threat: {}, hx: x, hy: y, reset: false, aggro: D.aggro || 190, autoT: .5, lock: 0, stacks: 0, enr: 0, atkK: 1, sumI: 0, frz: 0, starN: 0, combatT: 0,
    wand: { t: 2 + G.rnd() * 6, x, y }, spawnI: o && o.spawnI !== undefined ? o.spawnI : -1, pack: o && o.pack !== undefined ? o.pack : -1, sumBy: (o && o.sumBy) || 0,
    abil: (D.abil || []).map(a => ({ a, t: a.first !== undefined ? a.first : a.cd ? a.cd * (.35 + G.rnd() * .4) : 0 })) });
  if (o && o.face !== undefined) e.face = o.face; return e;
}
/* ---------- 伤害、治疗、死亡 ---------- */
function engage(G, e, p) {
  if (e.combat || !e.alive || e.reset) return; e.combat = true; e.combatT = G.t; if (p && !(e.threat[p.id] > 0)) addThreat(e, p, 1);
  if (!G.pull) { G.pull = true; G.pullT = G.t; ev(G, { k: 'pull' }) }
  for (const m of G.units) if (m.team === 1 && m.alive && !m.combat && !m.reset && m !== e && (G.kind === 'dungeon' || (m.pack >= 0 && m.pack === e.pack) || (m.sumBy && m.sumBy === e.id) || (e.sumBy && e.sumBy === m.id))) { m.combat = true; m.combatT = G.t; if (p) addThreat(m, p, 1) }
}
function dealDmg(G, src, tg, amt, o) {
  if (G.kind === 'arena') return arenaDmg(G, src, tg, amt, o);      // 竞技场：两边都是英雄，另算（22_arena.js）
  if (!tg.alive || G.state !== 'play') return 0; o = o || {};
  if (tg.reset) return 0;
  if (tg.down > 0) return 0;      // 垂死的同命鸟打不动（第二个副本）
  if (tg.kind === 'boss') { if (tg.guardK > 0) amt *= tg.guardK; if (tg.vulnT > 0) amt *= tg.vulnK }
  if (G.t2on && tg.team === 0) { amt = tal2Taken(G, src, tg, amt, o); if (!(amt > 0)) return 0 }      /* 天赋第二层以后的减伤、转伤（21_tal2.js） */
  if (src && src.team === 0 && tg.team === 1) amt *= heroMul(G, src, tg, o) * (1 + (G.pb.w_shout > 0 ? .05 : 0) + (G.pb.h_horn > 0 ? .02 : 0));      // 天赋的各种加成；战吼、猎号
  else if (tg.team === 0) {
    if (hasBuff(tg, 'immune')) { ev(G, { k: 'miss', t: tg.id }); return 0 }                                                                              // 圣盾
    if (G.pb.pl_bless > 0) amt *= .95; if (hasBuff(tg, 'bell')) amt *= .4;                                                                              // 祝福、金钟
    if (o.melee && src && src.alive && hasBuff(tg, 'reflect')) { amt *= .5; dealDmg(G, tg, src, amt, { nocrit: 1, thr: 2 }) }                           // 盾反：减半，弹回去
  }      // 帮手活着减伤；露出破绽多挨
  if (o.melee && tg.team === 0 && hasBuff(tg, 'evade')) { ev(G, { k: 'miss', t: tg.id }); return 0 }
  let d = o.raw ? amt : amt * src.pow * src.dmgK;
  if (o.phys && tg.armor) d *= 1 - tg.armor;
  if (hasBuff(tg, 'wall')) d *= .5;
  let crit = false; if (src && src.team === 0 && tg.team === 1 && !o.nocrit && G.rnd() < critChance(G, src, tg, o)) { d *= 1.6 + (src.t2 ? tal2CritDmg(src) : 0); crit = true; if (src.flags && src.flags.fury) addStk(src, 'fury', 5 + (src.flags.t_furymax || 0), 8) }
  d = Math.floor(d + .5); let abs = 0;
  if (tg.shield > 0) { abs = Math.min(tg.shield, d); tg.shield -= abs; d -= abs; if (tg.shield <= 0) wardEnd(G, tg) }
  tg.hp -= d; tg.taken += d; tg.hitT = .2; if (src) src.dmg += d + abs;
  if (tg.threat && src && src.team === 0) { addThreat(tg, src, (d + abs) * src.thr * (o.thr || 1)); if (!tg.combat) engage(G, tg, src) }
  if (tg.cls === 'warrior' && d > 0) gainRes(tg, (2 + d / (60 * tg.pow)) * (tg.rageK || 1));
  if (crit && src.flags.lifecrit) healU(G, src, src, src.hpMax * .03, 1);
  ev(G, { k: 'dmg', s: src ? src.id : 0, t: tg.id, v: d, abs, crit, av: o.av ? 1 : 0 });
  if (o.av && tg === G.player) G.st.hitZone++;
  if (tg.team === 0) G.calm = 0;
  if (G.t2on) tal2Hit(G, src, tg, d, crit, o, abs);      /* 天赋第二层以后：暴击回血、要命时不倒、毒传开……（21_tal2.js） */
  if (tg.hp <= 0) kill(G, tg, src);
  return crit ? -d - 1 : d;
}
function healU(G, src, tg, amt, raw) {
  if (G.kind === 'arena') amt *= arenaHealK(G, src);                // 竞技场：治疗打折
  if (src && src.healP > 1 && !raw) amt *= src.healP;
  if (src && src.t2) amt = tal2HealPre(G, src, tg, amt, raw);      /* 天赋第二层以后的治疗加成（21_tal2.js） */
  if (!tg.alive) return 0; const v = Math.min(tg.hpMax - tg.hp, Math.floor((raw ? amt : amt * src.pow) + .5)); tg.hp += v;
  if (src) { src.heal += v; if (v > 0 && src.team === 0) for (const e of G.units) if (e.team === 1 && e.alive && e.combat) addThreat(e, src, v * .25) }
  if (src && src.t2 && v > 0) tal2HealPost(G, src, tg, v, raw);      /* 天赋第二层以后：加血攒层、给自己回一点（21_tal2.js） */
  ev(G, { k: 'heal', s: src ? src.id : 0, t: tg.id, v }); return v;
}
function wardEnd(G, u) { u.shield = 0; if (u.wardBy) { const s = G.byId[u.wardBy]; u.wardBy = 0; if (s && u.alive) healU(G, s, u, 300) } }
function kill(G, u, src) {
  if (u.team === 1 && u.def.twin && twinDown(G, u)) return;      // 同命：先垂死，另一只也倒了才真死（第二个副本）
  u.alive = false; u.hp = 0; u.cast = null; u.bc = null; u.queue = null; u.mx = u.my = 0; u.moving = 0; u.buffs.length = 0; u.shield = 0; u.act = 'die'; u.actT = 0; u.dash = null; u.swing = null; u.deadT = 0; u.combat = false;
  ev(G, { k: 'die', u: u.id });
  if (u.team === 1) {
    for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === u.id) G.zones.splice(i, 1);
    const D = u.def; if (D.burst) addZone(G, { kind: 'circle', x: u.x, y: u.y, r: D.burst.r, t: D.burst.delay, dmg: D.burst.dmg * u.pow, s: 0, n: '碎裂' });
    ev(G, { k: 'kill', mob: u.mob, lv: u.lv, elite: u.elite, boss: D.boss ? 1 : 0, x: u.x, y: u.y, sum: u.sumBy ? 1 : 0 });
    if (D.orb || D.twin) mech2Kill(G, u, src);
    if (D.boss) for (const a of G.units) if (a.team === 1 && a.alive && a.sumBy === u.id) kill(G, a, null);
    if (u.spawnI >= 0) G.respawn.push({ i: u.spawnI, t: u.elite ? 150 : 45 });
  } else {
    G.st.deaths++;
    if (G.kind === 'dungeon' && !G.party.some(p => p.alive)) { G.state = 'wipe'; ev(G, { k: 'wipe' }) }
    if (G.kind === 'field' && u === G.player) G.pdead = 3.5;
  }
}
/* ---------- 地上的范围：圈、扇形、直线；己方的持续区域；猎人的兽夹 ---------- */
function inZone(z, x, y, m) {
  const dx = x - z.x, dy = y - z.y, d = len2(dx, dy);
  if (z.kind === 'circle' || z.kind === 'soak') return d <= z.r + m;
  if (z.kind === 'line') { const c = dcos(z.a), s = dsin(z.a), al = dx * c + dy * s, pe = -dx * s + dy * c; return al >= -m && al <= z.len + m && Math.abs(pe) <= z.w / 2 + m }
  if (d > z.r + m) return false; if (d < 1) return true;
  return Math.abs(angDiff(z.a, datan2(dy, dx))) <= z.half + (m > 0 ? m / d : 0);
}
function addZone(G, o) { const z = Object.assign({ id: G.nid++, team: 0, t: 1, dur: 1 }, o); z.dur = z.t; G.zones.push(z); return z }
function addProj(G, src, tg, kind, spd, o) { G.proj.push(Object.assign({ id: G.nid++, k: kind, x: src.x, y: src.y, px: src.x, py: src.y, tid: tg.id, s: src.id, spd, dmg: 0, phys: 0, slow: 0 }, o)) }
/* ---------- 放技能 ---------- */
function skv(u, id, k) {
  let v = SK[id][k]; const m = u.mods && u.mods[id]; if (!m) return v;
  if (k === 'cd') { if (m.cdSet !== undefined) v = m.cdSet; return Math.max(0, v + (m.cd || 0)) }
  if (k === 'cast') { if (v <= 0) return 0; return Math.max(.3, v + (m.cast || 0)) }
  if (k === 'cost') return Math.floor(v * (1 + (m.cost || 0)) + .5);
  return v;
}
const skb = (u, id, k) => { const m = u.mods && u.mods[id]; return m && m[k] ? m[k] : 0 };
function nearestEnemy(G, u, eng) { let best = null, bd = 1e9; for (const e of G.units) if (e.team !== u.team && e.alive && !e.reset && (!eng || e.combat)) { const d = dist(u, e) - e.r; if (d < bd) { bd = d; best = e } } return best }
function pickAlly(G, u, id) {
  const inR = p => p.alive && dist(u, p) <= HEAL_RANGE, ft = G.byId[u.ftarget];
  let best = null, bv = 9;
  if (id === 'p_purify') { if (ft && inR(ft) && hasBuff(ft, 'dot')) return ft; for (const p of G.party) if (inR(p) && hasBuff(p, 'dot')) { const v = p.hp / p.hpMax; if (v < bv) { bv = v; best = p } } return best }
  if (ft && ft.team === 0 && inR(ft)) return ft;
  for (const p of G.party) if (inR(p)) { let v = p.hp / p.hpMax; if (id === 'p_hot' && hasBuff(p, 'hot')) v += .5; if ((id === 'p_ward' || id === 'pl_ward') && p.shield > 0) v += .5; if (p === G.tank) v -= .001; if (v < bv) { bv = v; best = p } }
  return best;
}
function setIntrDuty(G, e) {
  const P = G.player, can = P.alive && !!INTR_SK[P.cls] && P.sk.indexOf(INTR_SK[P.cls]) >= 0; G.castN++;
  const mine = can && (G.party.length === 1 || G.castN % 2 === 1);      // 副本里第 1、3、5 次读条归玩家打断，电脑只在最后关头补一下，还不一定补得上
  G.intr = { eid: e.id, who: mine ? 'player' : 'bots', at: .3 + G.rnd() * .35, backup: mine ? (G.rnd() < .6 ? .87 : 0) : 0, done: 0 };
}
function tryIntr(G, u, tg) {
  if (G.kind === 'arena') return arenaIntr(G, u, tg);               // 竞技场：断的是英雄的读条
  if (tg.bc && tg.bc.intr) { const n = tg.bc.n; tg.bc = null; tg.stun = 1.3; tg.act = 'stag'; tg.actT = 0; G.st.intr++; if (G.intr && G.intr.eid === tg.id) G.intr.done = 1; ev(G, { k: 'intr', by: u.id, t: tg.id, n }); return true }
  return false;
}
function cancelCast(G, u) { if (u.cast) { u.cast = null; u.act = ''; ev(G, { k: 'cancel', u: u.id }) } }
function castSk(G, u, id, loud) {
  const sk = SK[id], fail = why => { if (loud && u === G.player) ev(G, { k: 'fail', why, id }); return why };
  if (!u.alive) return 'dead'; if (u.sk.indexOf(id) < 0) return 'unknown'; if (u.stun > 0 || u.dash) return fail('stun');
  if ((u.cds[id] || 0) > 0) return fail('cd');
  if (sk.gcd && u.gcd > 0) { if (loud && u.gcd <= .45) u.queue = { id, t: .7 }; return fail('gcd') }
  if (u.cast && (sk.gcd || sk.cast > 0)) { if (loud && u.cast.dur - u.cast.t <= .45) u.queue = { id, t: .7 }; return fail('busy') }
  const cost = hasBuff(u, 'flurry') ? 0 : u.t2 ? tal2Cost(G, u, id) : skv(u, id, 'cost'); if (u.res < cost) return fail('res');
  let tg = null;
  if (sk.tg === 'enemy') {
    tg = G.byId[u.target]; if (!tg || !tg.alive || tg.team === u.team || tg.reset) { tg = nearestEnemy(G, u, true) || nearestEnemy(G, u); if (tg) u.target = tg.id }
    if (!tg) return fail('notarget');
    const d = dist(u, tg) - tg.r, rg = sk.range === 'melee' ? u.r + MELEE_R : sk.range;
    if (d > rg) return sk.range === 'melee' && u === G.player && d < rg + 340 ? 'range' : fail('range');      // 近战够不着但不远：不报错，交给「追击」自己跑过去 if (sk.minRange && d < sk.minRange) return fail('close');
  } else if (sk.tg === 'ally') { tg = pickAlly(G, u, id); if (!tg) return fail(id === 'p_purify' ? 'nodot' : 'notarget') }
  let ct = skv(u, id, 'cast'); if ((id === 'm_bolt' || id === 'm_pyro') && u.hot) ct = 0; if (id === 'h_aim' && u.steady) ct *= .5; if (id === 'h_bite' && !u.pet) return fail('notarget');
  if (u.t2) ct = tal2Cast(G, u, id, ct);      /* 天赋第二层以后：哪些时候不用读条（21_tal2.js） */
  if (ct > 0 && (u.mx !== 0 || u.my !== 0)) return fail('moving');
  if (tg && tg !== u) u.face = datan2(tg.y - u.y, tg.x - u.x);
  if (sk.gcd) u.gcd = GCD;
  if (ct > 0) { u.cast = { id, sk, t: 0, dur: ct, tid: tg ? tg.id : 0, cost }; u.act = 'cast'; u.actT = 0; u.actId = id; ev(G, { k: 'cast', u: u.id, id }) }
  else { if (id === 'm_bolt' || id === 'm_pyro') u.hot = 0; u.res -= cost; u.cds[id] = skv(u, id, 'cd'); doSkill(G, u, id, tg) }
  return 'ok';
}
function finishCast(G, u) {
  const c = u.cast; u.cast = null; let tg = c.tid ? G.byId[c.tid] : null;
  if (c.tid && (!tg || !tg.alive)) { u.act = ''; ev(G, { k: 'cancel', u: u.id }); return }
  if (u.res < c.cost) { u.act = ''; return }
  u.res -= c.cost; u.cds[c.id] = skv(u, c.id, 'cd'); doSkill(G, u, c.id, tg);
}
function stunMob(e, t) { if (e.kind === 'mob' && e.alive) { e.stun = Math.max(e.stun, t); if (e.bc && !e.bc.hard) e.bc = null } }
function doSkill(G, u, id, tg) {
  if (u.flags.charge && !SK[id].buff) addStk(u, 'charge', 4 + (u.flags.t_chargemax || 0), 4);
  u.act = 'skill'; u.actT = 0; u.actId = id; const m = 1 + skb(u, id, 'dmg'), foes = r => G.units.filter(e => e.team === 1 && e.alive && !e.reset && dist(u, e) - e.r <= r);
  if (u.t2 && tal2Do(G, u, id, tg, m)) { tal2After(G, u, id, tg); ev(G, { k: 'sk', u: u.id, id, t: tg ? tg.id : 0 }); return }      /* 天赋第二层以后改了用法的技能、招牌技能（21_tal2.js） */
  switch (id) {
    case 'w_shout': case 'pl_bless': case 'p_pray': case 'm_wit': case 'h_horn': case 'r_oil': G.pb[id] = PB_DUR; ev(G, { k: 'pbuff', id, u: u.id }); break;
    case 'w_slash': dealDmg(G, u, tg, 180 * m * (u.flags.exec && tg.hp < tg.hpMax * .3 ? 1.5 : 1), { phys: 1, melee: 1, thr: 1.5 }); gainRes(u, 10); if (u.flags.sunder && tg.alive) { const b = hasBuff(tg, 'sunder'); addBuff(tg, 'sunder', 12, { n: Math.min(3, (b && b.by === u.id ? b.n : 0) + 1), by: u.id }) } u.act = 'atk'; break;
    case 'w_bash': dealDmg(G, u, tg, 70 * m, { phys: 1, melee: 1, thr: 2 }); tryIntr(G, u, tg); u.act = 'bash'; break;
    case 'w_taunt': case 'pl_taunt': { addBuff(tg, 'taunt', 5, { by: u.id }); let mx = 0; for (const k in tg.threat) if (tg.threat[k] > mx) mx = tg.threat[k]; tg.threat[u.id] = mx * 1.2 + 400; tg.target = u.id; engage(G, tg, u) } break;
    case 'w_quake': for (const e of foes(135)) { dealDmg(G, u, e, 260 * m, { phys: 1, thr: 3 }); stunMob(e, 2) } break;
    case 'w_wall': addBuff(u, 'wall', 6); break;
    case 'w_charge': u.dash = { tid: tg.id, t: 0 }; gainRes(u, 20); engage(G, tg, u); break;
    case 'pl_strike': dealDmg(G, u, tg, 190 * m, { melee: 1, thr: 1.6 }); if (u.flags.seal && tg.alive) { const b = hasBuff(tg, 'seal'); addBuff(tg, 'seal', 15, { n: Math.min(3, (b ? b.n : 0) + 1) }) } u.act = 'atk'; break;
    case 'pl_light': healU(G, u, tg, 520 * m); break;
    case 'pl_hammer': dealDmg(G, u, tg, 120 * m, { thr: 2 }); tryIntr(G, u, tg); stunMob(tg, 2); u.act = 'bash'; break;
    case 'pl_ground': G.fz.push({ id: G.nid++, k: 'holy', x: u.x, y: u.y, r: u.flags.bigground ? 137 : 105, t: 8, acc: 0, dmg: 55 * m, thr: 3, by: u.id }); break;
    case 'pl_ward': tg.shield = 900 * u.pow; tg.shieldT = 8; tg.wardBy = 0; break;
    case 'p_smite': addProj(G, u, tg, 'holy', 700, { dmg: 330 * m * u.pow }); if (u.flags.sear) addBuff(tg, 'sear', 8, { dps: 70 * m * u.pow, by: u.id, acc: 0 }); break;
    case 'p_mend': healU(G, u, tg, 620 * m); break;
    case 'p_purify': rmBuff(tg, 'dot'); break;
    case 'p_hot': addBuff(tg, 'hot', 8 + skb(u, id, 'dur'), { hps: 120 * m * u.pow, by: u.id, acc: 0 }); break;
    case 'p_ward': tg.shield = 700 * m * u.pow; tg.shieldT = 12; tg.wardBy = 0; if (u.flags.wardmend) healU(G, u, tg, tg.hpMax * .08, 1); break;
    case 'p_prayer': for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) healU(G, u, p, 380 * m); break;
    case 'm_bolt': addProj(G, u, tg, 'fire', 620, { dmg: 560 * m * u.pow, hs: u.flags.hotstreak ? 1 : 0 }); break;
    case 'm_counter': tryIntr(G, u, tg); engage(G, tg, u); break;
    case 'm_ice': addProj(G, u, tg, 'ice', 780, { dmg: 190 * m * u.pow, slow: 3 }); break;
    case 'm_ring': for (const e of foes(150)) { dealDmg(G, u, e, 180 * m, {}); if (e.kind === 'mob' && e.alive) addBuff(e, 'root', 3) } break;
    case 'm_blink': case 'h_roll': {
      let dx = u.mx, dy = u.my; const L = id === 'h_roll' ? 150 : 175;
      if (dx === 0 && dy === 0) { dx = dcos(u.face); dy = dsin(u.face); if (id === 'h_roll') { dx = -dx; dy = -dy } }
      const ox = u.x, oy = u.y; u.x += dx * L; u.y += dy * L; clampB(G, u); rmBuff(u, 'slow'); u.px = u.x; u.py = u.y; ev(G, { k: 'blink', u: u.id, ox, oy, roll: id === 'h_roll' ? 1 : 0 });
    } break;
    case 'm_meteor': G.proj.push({ id: G.nid++, k: 'meteor', x: tg.x, y: tg.y, px: tg.x, py: tg.y, t: .5, s: u.id, tid: tg.id, dmg: 1250 * m * u.pow }); engage(G, tg, u); break;
    case 'h_aim': addProj(G, u, tg, 'arrow', 950, { dmg: 360 * m * u.pow, phys: 1, big: 1 }); u.steady = 0; u.act = 'shoot'; break;
    case 'h_quick': addProj(G, u, tg, 'arrow', 950, { dmg: 170 * m * u.pow, phys: 1 }); if (u.flags.steady) u.steady = 1; if (u.flags.venomshot) addBuff(tg, 'poison', 6, { dps: 80 * m * u.pow, by: u.id, acc: 0 }); u.act = 'shoot'; break;
    case 'h_trap': G.traps.push({ id: G.nid++, x: u.x, y: u.y, r: 46, t: 20, by: u.id, root: 4 + skb(u, id, 'dur'), dmg: 100 * u.pow, boom: u.flags.boomtrap ? 300 * u.pow : 0 }); break;
    case 'h_conc': dealDmg(G, u, tg, 80 * m, { phys: 1 }); tryIntr(G, u, tg); if (tg.kind === 'mob' && tg.alive) addBuff(tg, 'slow', 3); u.act = 'shoot'; break;
    case 'h_rain': G.fz.push({ id: G.nid++, k: 'rain', x: tg.x, y: tg.y, r: 110, t: 3, acc: 0, dmg: 130 * m, thr: 1, by: u.id }); engage(G, tg, u); u.act = 'shoot'; break;
    case 'r_cut': dealDmg(G, u, tg, 98 * m, { phys: 1, melee: 1 }); u.cp = Math.min(5, (u.cp || 0) + 1); u.act = 'atk'; if (u.flags.venom && tg.alive && G.rnd() < .3) { const pz = hasBuff(tg, 'poison'); if (pz) dealDmg(G, u, tg, pz.dps, { raw: 1 }) } break;
    case 'r_poison': addBuff(tg, 'poison', 12 + skb(u, id, 'dur'), { dps: 60 * m * u.pow, by: u.id, acc: 0 }); engage(G, tg, u); u.cp = Math.min(5, (u.cp || 0) + 1); u.act = 'atk'; break;
    case 'r_kick': dealDmg(G, u, tg, 50 * m, { phys: 1, melee: 1 }); tryIntr(G, u, tg); u.act = 'atk'; break;
    case 'r_step': { if (u.flags.shcrit) addBuff(u, 'shcrit', 4); const ox = u.x, oy = u.y, d = tg.r + u.r + 6; u.x = tg.x - dcos(tg.face) * d; u.y = tg.y - dsin(tg.face) * d; clampB(G, u); u.px = u.x; u.py = u.y; u.face = tg.face; ev(G, { k: 'blink', u: u.id, ox, oy }) } break;
    case 'r_evade': addBuff(u, 'evade', 4 + skb(u, id, 'dur')); break;
    case 'r_exec': { const n = Math.max(1, u.cp || 0); u.cp = 0; dealDmg(G, u, tg, (50 + 72 * n) * m * (tg.hp < tg.hpMax * .35 ? 1.6 : 1), { phys: 1, melee: 1 }); ev(G, { k: 'finish', u: u.id, n }); u.act = 'atk' } break;
    /* —— 天赋学到的 —— */
    case 'w_reflect': addBuff(u, 'reflect', 4); break;
    case 'w_cleave': { const b = hasBuff(tg, 'sunder'); dealDmg(G, u, tg, 270 * m * (1 + .2 * (b && b.by === u.id ? b.n : 0)) * (tg.hp < tg.hpMax * .3 ? 1.5 : 1), { phys: 1, melee: 1 }); u.act = 'atk' } break;
    case 'w_rage': addBuff(u, 'berserk', 10); break;
    case 'pl_shield': addBuff(u, 'immune', 3); break;
    case 'pl_dawn': for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) healU(G, u, p, 420 * m); break;
    case 'pl_judge': { const b = hasBuff(tg, 'seal'), n = b ? b.n : 0; if (b) b.t = 0; dealDmg(G, u, tg, (200 + 130 * n) * m, {}); if (tg.alive) addBuff(tg, 'judged', 8) } break;
    case 'h_pierce': { const a = datan2(tg.y - u.y, tg.x - u.x), cs = dcos(a), sn = dsin(a); for (const e of G.units) if (e.team === 1 && e.alive && !e.reset) { const dx = e.x - u.x, dy = e.y - u.y, al = dx * cs + dy * sn, pe = Math.abs(-dx * sn + dy * cs); if (al > 0 && al < 540 && pe < 26 + e.r) dealDmg(G, u, e, 450 * m, { phys: 1 }) } ev(G, { k: 'pierce', u: u.id, a }); u.act = 'shoot' } break;
    case 'h_bite': { const p = u.pet; p.x = tg.x - dcos(u.face) * (tg.r + 20); p.y = tg.y - dsin(u.face) * (tg.r + 20); p.act = 'atk'; p.actT = 0; p.tid = tg.id; dealDmg(G, u, tg, 220 * m * p.k, { phys: 1 }); if (tg.alive) addBuff(tg, 'bleed', 8, { dps: 60 * m * u.pow * p.k, by: u.id, acc: 0 }) } break;
    case 'h_bomb': G.proj.push({ id: G.nid++, k: 'meteor', x: tg.x, y: tg.y, px: tg.x, py: tg.y, t: 1, s: u.id, tid: tg.id, dmg: 520 * m * u.pow }); engage(G, tg, u); u.act = 'shoot'; break;
    case 'r_stab': dealDmg(G, u, tg, 235 * m, { phys: 1, melee: 1, crit: behind(u, tg) ? 1 : 0 }); u.cp = Math.min(5, (u.cp || 0) + 2); u.act = 'atk'; break;
    case 'r_cloud': G.fz.push({ id: G.nid++, k: 'cloud', x: tg.x, y: tg.y, r: 110, t: 8, acc: 0, dmg: 78 * m, thr: 1, by: u.id }); engage(G, tg, u); break;
    case 'r_flurry': addBuff(u, 'flurry', 8); break;
    case 'p_bloom': for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) addBuff(p, 'hot', 10, { hps: 60 * m * u.pow, by: u.id, acc: 0 }); break;
    case 'p_bell': addBuff(tg, 'bell', 5); break;
    case 'p_drain': addBuff(tg, 'drain', 6, { dps: 150 * m * u.pow, by: u.id, acc: 0, leech: .5 }); engage(G, tg, u); break;
    case 'm_pyro': addProj(G, u, tg, 'fire', 620, { dmg: 1300 * m * u.pow, hs: u.flags.hotstreak ? 1 : 0, big: 1 }); addBuff(tg, 'pyro', 6, { dps: 60 * m * u.pow, by: u.id, acc: 0 }); break;
    case 'm_freeze': for (const e of foes(170)) { dealDmg(G, u, e, 420 * m, {}); if (e.kind === 'mob' && e.alive) addBuff(e, 'root', 4); else if (e.alive) addBuff(e, 'slow', 4) } break;
    case 'm_chain': { let cur = tg; const hit = []; for (let i = 0; i < 4 && cur; i++) { dealDmg(G, u, cur, 285 * m, {}); hit.push(cur.id); let nx = null, bd = 220; for (const e of G.units) if (e.team === 1 && e.alive && !e.reset && hit.indexOf(e.id) < 0) { const d = dist(cur, e); if (d < bd) { bd = d; nx = e } } cur = nx } ev(G, { k: 'chain', u: u.id, ids: hit }) } break;
  }
  if (u.t2) tal2After(G, u, id, tg);      /* 天赋第二层以后：放完技能顺手的事（21_tal2.js） */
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
/* ---------- 怪：闲逛、被惊动、追人、放招、脱战回家 ---------- */
function spawnAdds(G, e, a) {
  const P = G.player;
  for (let i = 0; i < a.cnt; i++) {
    const ang = e.face + PI + (i - (a.cnt - 1) / 2) * 1.15, ad = mkMob(G, a.mob, e.lv, e.x + dcos(ang) * (e.r + 90), e.y + dsin(ang) * (e.r + 90), { hpK: a.hpK || 1, dmgK: e.pow / lvK(e.lv), sumBy: e.id, face: ang });
    ad.stun = .9; ad.idx = i; ad.prio = 2; clampB(G, ad); ad.px = ad.x; ad.py = ad.y; ad.hx = e.hx; ad.hy = e.hy; ad.combat = true; ad.combatT = G.t;
    const pool = G.party.filter(p => p.alive && p !== G.tank), p = i === 0 && P.alive && P !== G.tank ? P : pool.length ? pool[Math.floor(G.rnd() * pool.length)] : G.party.find(q => q.alive); if (p) addThreat(ad, p, 150);
  }
  G.addsT = G.t; ev(G, { k: 'adds', by: e.id });
}
function mobCastDone(G, e, c) {
  const a = c.ab;
  if (c.id === 'pcharge') {      // 冲出去：路上有柱子就撞在柱子上，晕、露破绽，柱子碎一阵子
    const ox = e.x, oy = e.y, L = Math.max(0, c.len - e.r); e.x += dcos(c.ang) * L; e.y += dsin(c.ang) * L; clampB(G, e); ev(G, { k: 'rush', u: e.id, ox, oy });
    if (c.pil >= 0) { const p = G.pillars[c.pil]; p.t = 22; e.stun = a.stun; e.vulnT = a.stun; e.vulnK = a.vuln; e.swing = null; e.act = 'stag'; e.actT = 0; ev(G, { k: 'pillar', u: e.id, x: p.x, y: p.y }) }
  }
  else if (c.id === 'line') { const ox = e.x, oy = e.y; e.x += dcos(c.ang) * (a.len - e.r); e.y += dsin(c.ang) * (a.len - e.r); clampB(G, e); ev(G, { k: 'rush', u: e.id, ox, oy }) }
  else if (c.id === 'cast') {
    if (a.eff === 'bolt') { const t = G.byId[c.tid]; if (t && t.alive) addProj(G, e, t, 'vbolt', 560, { dmg: a.dmg * e.pow * e.dmgK }) }
    else if (a.eff === 'shock') { G.st.shock++; if (G.intr && !G.intr.done && G.intr.who === 'player') G.st.miss++; ev(G, { k: 'shock', u: e.id }); for (const p of G.party) if (p.alive) dealDmg(G, e, p, p.hpMax * a.pct * e.dmgK, { raw: 1 }); e.stacks++; e.dmgK *= 1.08 }
    else if (a.eff === 'heal') { let low = null, lv = 1; for (const m of G.units) if (m.team === 1 && m.alive && m.hp / m.hpMax < lv) { lv = m.hp / m.hpMax; low = m } if (low) { const v = Math.min(low.hpMax - low.hp, Math.round(low.hpMax * a.pct)); low.hp += v; ev(G, { k: 'mheal', t: low.id, v }) } }
  } else if (c.id === 'summon') spawnAdds(G, e, a);
  else if (c.id === 'los' || c.id === 'chain') mech2CastDone(G, e, c);
}
function mobAbil(G, e, ab, tg, reach) {
  const a = ab.a, K = e.pow * e.dmgK, P = G.player; e.wind = a.wind || a.cast || 1.2;
  switch (a.k) {
    case 'cone': if (!reach) return false; e.bc = { id: 'cone', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1 }; addZone(G, { kind: 'cone', x: e.x, y: e.y, r: a.range, a: e.face, half: a.half, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n }); e.act = 'cleave'; break;
    case 'pbaoe': if (!reach) return false; e.bc = { id: 'pbaoe', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1 }; addZone(G, { kind: 'circle', x: e.x, y: e.y, r: a.r, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n }); e.act = 'spin'; break;
    case 'circleT': {
      let pool = G.party.filter(p => p.alive && (a.self || p.id !== e.target)); if (!pool.length) pool = G.party.filter(p => p.alive); if (!pool.length) return false; e.starN++;
      const n = Math.min(pool.length, a.cnt + (a.more && G.rnd() < a.more ? 1 : 0) + (a.star && e.sumI > 0 ? 1 : 0));
      for (let i = 0; i < n; i++) { const j = i + Math.floor(G.rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t }
      if (e.starN % 2 === 1 && P.alive && (a.self || P.id !== e.target) && pool.indexOf(P) >= n) pool[0] = P;      // 隔一次必点玩家一次
      for (let i = 0; i < n; i++) addZone(G, { kind: 'circle', x: pool[i].x, y: pool[i].y, r: a.r, t: a.delay + i * .12, dmg: a.dmg * K, s: e.id, n: a.n, star: a.star ? 1 : 0 });
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'mcast', id: 'circleT', u: e.id, n: a.n }); return true;
    }
    case 'line': {
      let t = tg; if (a.pick === 'far') { let bd = -1; for (const p of G.party) if (p.alive) { const d = dist(e, p); if (d > bd) { bd = d; t = p } } }
      const ang = datan2(t.y - e.y, t.x - e.x); e.face = ang; e.bc = { id: 'line', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1, ang, ab: a };
      addZone(G, { kind: 'line', x: e.x, y: e.y, a: ang, len: a.len, w: a.w, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n, stun: a.stun || 0 }); e.act = 'charge';
    } break;
    case 'cast':
      if (a.eff === 'heal') { let need = false; for (const m of G.units) if (m.team === 1 && m.alive && m.hp < m.hpMax * .7) need = true; if (!need) { ab.t = 1.5; return false } }
      e.bc = { id: 'cast', n: a.n, t: 0, dur: a.cast, intr: a.intr ? 1 : 0, ab: a, tid: tg.id }; if (a.intr) setIntrDuty(G, e); e.act = 'cast'; break;
    case 'dot': { const pool = G.party.filter(p => p.alive && p.id !== e.target && !hasBuff(p, 'dot')); if (!pool.length) return false; const p = pool[Math.floor(G.rnd() * pool.length)]; addBuff(p, 'dot', a.t, { pct: a.pct, acc: 0 }); ev(G, { k: 'dot', t: p.id, n: a.n }); return true }
    case 'fixate': {      // 追猎：隔一次必盯玩家一次（玩家是坦克就不盯）
      const pool = G.party.filter(p => p.alive && p !== G.tank); if (!pool.length) return false; e.fixN = (e.fixN || 0) + 1;
      let t = pool[Math.floor(G.rnd() * pool.length)]; if (e.fixN % 2 === 1 && P.alive && P !== G.tank) t = P;
      e.fix = { id: t.id, t: a.t, a }; e.spd *= a.spdK; e.vulnT = a.t; e.vulnK = a.vuln; e.act = 'raise'; e.actT = 0; ev(G, { k: 'fixate', u: e.id, t: t.id, n: a.n }); return true;
    }
    case 'pcharge': {     // 冲撞：先瞄，瞄的时候线跟着人转；最后半秒锁死
      let pool = G.party.filter(p => p.alive && p !== G.tank); if (!pool.length) pool = G.party.filter(p => p.alive); if (!pool.length) return false; e.pcN = (e.pcN || 0) + 1;
      let t = pool[Math.floor(G.rnd() * pool.length)]; if (e.pcN % 2 === 1 && P.alive && P !== G.tank) t = P;
      const ang = datan2(t.y - e.y, t.x - e.x); e.face = ang; e.bc = { id: 'pcharge', n: a.n, t: 0, dur: a.aim, intr: 0, hard: 1, ang, ab: a, tid: t.id, len: a.len, pil: -1 };
      addZone(G, { kind: 'line', x: e.x, y: e.y, a: ang, len: a.len, w: a.w, t: a.aim, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n, stun: 1.5, pc: 1 }); e.act = 'charge'; e.actT = 0; ev(G, { k: 'pcharge', u: e.id, t: t.id, n: a.n }); return true;
    }
    case 'soak': {
      const pool = G.party.filter(p => p.alive && p !== G.tank), t = pool.length ? pool[Math.floor(G.rnd() * pool.length)] : G.party.find(p => p.alive); if (!t) return false;
      addZone(G, { kind: 'soak', x: t.x, y: t.y, r: a.r, t: a.delay, dmg: a.dmg * K, s: e.id, n: a.n }); e.act = 'raise'; e.actT = 0; ev(G, { k: 'soak', u: e.id, n: a.n }); return true;
    }
    case 'pads': {
      const free = G.pads.filter(p => !(p.on > 0)); if (free.length < a.cnt) return false; const n = a.cnt + (e.hp < e.hpMax * .5 ? 1 : 0), lit = [];
      for (let i = 0; i < n && free.length; i++) { const p = free.splice(Math.floor(G.rnd() * free.length), 1)[0]; p.on = p.dur = a.t; p.p = 0; p.need = a.need; p.pct = a.pct * e.dmgK; p.by = 0; p.me = 0; p.s = e.id; lit.push(p) }
      if (P.alive && P !== G.tank) { let b = lit[0]; for (const p of lit) if (len2(p.x - P.x, p.y - P.y) < len2(b.x - P.x, b.y - P.y)) b = p; b.me = 1 }      // 离玩家最近的那块留给玩家
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'pads', u: e.id, n: a.n }); return true;
    }
    case 'beam': G.beam = { x: e.x, y: e.y, a: e.face, om: a.om * (G.rnd() < .5 ? 1 : -1), half: a.half, len: a.len, warm: a.warm, t: a.t, pct: a.pct * e.dmgK, acc: 0, s: e.id }; e.bc = { id: 'beam', n: a.n, t: 0, dur: a.warm + a.t, intr: 0, hard: 1, ab: a }; e.act = 'cast'; ev(G, { k: 'beam', u: e.id }); break;
    default: return mech2Abil(G, e, ab, tg);      // 第二个副本的机制
  }
  e.actT = 0; ev(G, { k: 'mcast', id: a.k, u: e.id, n: a.n, eff: a.eff || '', intr: a.intr ? 1 : 0 });
  return true;
}
function mobReset(G, e) {
  e.combat = false; e.threat = {}; e.reset = true; e.bc = null; e.swing = null; e.target = 0; e.buffs.length = 0; e.sumI = 0; e.frz = 0; e.atkK = 1; if (e.fix) { e.spd /= e.fix.a.spdK; e.fix = null } e.vulnT = 0; e.addsN = 0; e.guardK = 0; if (e.kind === 'boss') { G.beam = null; for (const p of G.pads) p.on = 0 }
  if (e.kind === 'boss' && G.marks) mech2Reset(G, e);
  for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1);
  for (const ab of e.abil) ab.t = ab.a.first !== undefined ? ab.a.first : ab.a.cd ? ab.a.cd * .5 : 0;
  if (e.sumBy) kill(G, e, null);
}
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
      if (b.acc >= .3) { b.acc -= .3; for (const u of G.party) if (u.alive) { const d = len2(u.x - b.x, u.y - b.y); if (d < b.len && d > 24 && Math.abs(angDiff(b.a, datan2(u.y - b.y, u.x - b.x))) < b.half + u.r / Math.max(70, d)) { dealDmg(G, src, u, u.hpMax * b.pct, { raw: 1 }); ev(G, { k: 'beamHit', t: u.id }) } } }
      if (b.t <= 0) G.beam = null }
  }
  mech2Tick(G, dt);
}
/* 电脑队友（和开着自动的玩家）该干的活。返回 1 = 正在赶路；2 = 到位了，站着可以接着打；0 = 没活 */
function mechDuty(G, u) {
  const d2 = mech2Duty(G, u); if (d2) return d2;
  const b = G.beam;
  if (b) { const d = len2(u.x - b.x, u.y - b.y), ua = datan2(u.y - b.y, u.x - b.x), sg = b.om > 0 ? 1 : -1, rel = angDiff(b.a, ua) * sg;      // 我在光前面多少弧度（顺着它转的方向）
    if (rel > -.05 && rel < 1.25 && d < b.len + 40) { const na = ua + sg * .55, r = clamp(d, 130, 220); moveTo(u, b.x + dcos(na) * r, b.y + dsin(na) * r, 3); return 1 } }
  for (const e of G.units) if (e.team === 1 && e.alive) {
    if (e.bc && e.bc.id === 'pcharge' && e.bc.tid === u.id) {      // 冲撞瞄着我：躲到离我最近的柱子背后
      let best = null, bd = 1e9; for (const p of G.pillars) if (p.t <= 0) { const d = len2(p.x - u.x, p.y - u.y); if (d < bd) { bd = d; best = p } }
      if (best) { const dx = best.x - e.x, dy = best.y - e.y, l = len2(dx, dy) || 1; return moveTo(u, best.x + dx / l * (best.r + 30), best.y + dy / l * (best.r + 30), 5) ? 2 : 1 }
    }
    if (e.fix && e.fix.id === u.id) {      // 被追：背着它跑，快到墙了就贴着墙切过去
      const dx = u.x - e.x, dy = u.y - e.y, d = len2(dx, dy) || 1, B = G.bounds, lim = (B.t === 'c' ? B.r : Math.min(B.w, B.h) / 2) - 110, cd = len2(u.x, u.y) || 1; let vx = dx / d, vy = dy / d;
      if (cd > lim) { const tx = -u.y / cd, ty = u.x / cd, sg = tx * vx + ty * vy >= 0 ? 1 : -1; vx = tx * sg - u.x / cd * .6; vy = ty * sg - u.y / cd * .6 }
      const l = len2(vx, vy) || 1; u.mx = vx / l; u.my = vy / l; return 1;
    }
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
  return false;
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
  if (D.orb) { orbAI(G, e, dt); return }      // 火婴自己一套走法（第二个副本）
  if (e.reset) {      // 脱战：跑回原地，回满血
    const dx = e.hx - e.x, dy = e.hy - e.y, d = len2(dx, dy); e.hp = Math.min(e.hpMax, e.hp + e.hpMax * .25 * dt);
    if (d < 12) { e.reset = false; e.hp = e.hpMax } else { e.mx = dx / d * 1.7; e.my = dy / d * 1.7 } return;
  }
  if (!e.combat) {
    if (G.kind === 'field') {
      const P = G.player, dx = P.x - e.x, dy = P.y - e.y;
      if (dx > 900 || dx < -900 || dy > 700 || dy < -700) return;
      if (P.alive && len2(dx, dy) < e.aggro * (P.lv - e.lv >= 4 ? .45 : 1)) { engage(G, e, P); return }
      const w = e.wand; w.t -= dt; if (w.t <= 0) { w.t = 4 + G.rnd() * 7; const a = G.rnd() * TAU, r = G.rnd() * 70; w.x = e.hx + dcos(a) * r; w.y = e.hy + dsin(a) * r }
      const wx = w.x - e.x, wy = w.y - e.y, wd = len2(wx, wy); if (wd > 6) { e.mx = wx / wd * .4; e.my = wy / wd * .4 }
    } else for (const p of G.party) if (p.alive && dist(p, e) < 235) { engage(G, e, p); break }
    return;
  }
  if (!e.enr && D.enrage && G.t - e.combatT >= D.enrage) { e.enr = 1; e.dmgK *= 2.5; ev(G, { k: 'enrage', u: e.id }) }
  if (e.vulnT > 0) e.vulnT -= dt; if (D.boss) bossAdds(G, e, D);
  if (e.swing) { e.swing.t -= dt; if (e.swing.t <= 0) { const t = G.byId[e.swing.tid]; e.swing = null; if (t && t.alive && dist(e, t) - t.r <= e.r + 60) { dealDmg(G, e, t, D.dmg * (e.fix && e.fix.id === t.id ? e.fix.a.hitK : 1), { phys: 1, melee: 1 }); ev(G, { k: 'smash', t: t.id, u: e.id }) } } }
  if (e.stun > 0) return;
  let tg = pickTarget(G, e); if (!tg) { mobReset(G, e); return }
  if (e.fix) { e.fix.t -= dt; const f = G.byId[e.fix.id]; if (e.fix.t <= 0 || !f || !f.alive) { e.spd /= e.fix.a.spdK; e.fix = null } else tg = f }
  if (G.kind === 'field' && len2(e.x - e.hx, e.y - e.hy) > 620) { mobReset(G, e); return }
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
  if (!reach) { if (!hasBuff(e, 'root')) { e.mx = dx / d; e.my = dy / d } return }
  if (D.noauto && rg) return;
  e.autoT -= dt * e.atkK;
  if (e.autoT <= 0 && !e.swing && Math.abs(angDiff(e.face, want)) < .9) {
    e.autoT = D.iv; e.act = rg ? 'shoot' : 'atk'; e.actT = 0;
    if (rg) addProj(G, e, tg, D.proj || 'arrow', 620, { dmg: D.dmg * e.pow * e.dmgK, phys: 1 });
    else e.swing = { t: D.boss ? .42 : .22, tid: tg.id };
  }
}
/* ---------- 电脑队友（开自动时玩家的角色也走这一套） ---------- */
function moveTo(u, x, y, stop) { const dx = x - u.x, dy = y - u.y, d = len2(dx, dy); if (d <= (stop || 6)) return true; u.mx = dx / d; u.my = dy / d; return false }
function escapeZone(G, u, z) {
  let dx = u.x - z.x, dy = u.y - z.y; const d = len2(dx, dy);
  if (z.kind === 'circle') {
    if (d < 3) { const b = G.byId[z.s], bx = b ? u.x - b.x : 0, by = b ? u.y - b.y : 0, bd = len2(bx, by), c = len2(u.x, u.y); if (b && b.alive && bd < 170 && bd > 1) { dx = bx / bd; dy = by / bd } else if (c > 2) { dx = -u.x / c; dy = -u.y / c } else { dx = 1; dy = 0 } }
    else { dx /= d; dy /= d }
  } else { const side = angDiff(z.a, datan2(dy, dx)) >= 0 ? 1 : -1; dx = -dsin(z.a) * side; dy = dcos(z.a) * side }
  u.mx = dx; u.my = dy;
}
function wantIntr(G, u) {
  const I = G.intr, e = I && G.byId[I.eid]; if (!I || I.done || !e || !e.alive || !e.bc || !e.bc.intr) return null; const fr = e.bc.t / e.bc.dur;
  if (u === G.player) return (I.who === 'player' ? fr >= .35 : fr >= .9) ? e : null;
  return (I.who === 'bots' ? fr >= I.at : (I.backup > 0 && fr >= I.backup)) ? e : null;
}
function botPos(G, u, tg, A) {
  const ai = u.ai, C = CLS[u.cls];
  if (u === G.tank) {
    let cx = 0, cy = 0, n = 0; for (const p of G.party) if (p.alive && p !== u) { cx += p.x; cy += p.y; n++ }
    if (!n) { if (dist(u, tg) - tg.r > u.r + 26) moveTo(u, tg.x, tg.y, 8); return true }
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
  const dxb = u.x - A.x, dyb = u.y - A.y, db = len2(dxb, dyb), front = A.kind === 'boss' && db < 310 && Math.abs(angDiff(A.face, datan2(dyb, dxb))) < 1.05;
  if (ai.goal && len2(ai.goal.x - u.x, ai.goal.y - u.y) < 14) ai.goal = null;
  if (!ai.goal) {
    if (tg !== A && dist(u, tg) - tg.r > C.rng - 30) { const dx = u.x - tg.x, dy = u.y - tg.y, l = len2(dx, dy) || 1, k = Math.min(l, 300); ai.goal = { x: tg.x + dx / l * k, y: tg.y + dy / l * k } }
    else if (A.alive && (db < 215 || db > 395 || front)) {
      const tk = G.tank, back = A.kind === 'boss' ? A.face + PI : (tk && tk.alive && tk !== u ? datan2(A.y - tk.y, A.x - tk.x) + PI : datan2(dyb, dxb)), ga = back + ai.slot + (G.rnd() - .5) * .3;
      const g = { x: A.x + dcos(ga) * 310, y: A.y + dsin(ga) * 310, r: 20 }; clampB(G, g); const l = len2(g.x - A.x, g.y - A.y);
      if (l >= 200 && len2(g.x - u.x, g.y - u.y) > 40) ai.goal = g;
    }
  }
  if (ai.goal) { moveTo(u, ai.goal.x, ai.goal.y, 8); return false }
  return true;
}
function botAct(G, u, tg, foes, still) {
  const ce = INTR_SK[u.cls] ? wantIntr(G, u) : null;
  if (ce) { const k = u.target; u.target = ce.id; castSk(G, u, INTR_SK[u.cls]); u.target = k }
  const near = r => { let n = 0; for (const f of foes) if (dist(u, f) - f.r <= r) n++; return n };
  { // 天赋学到的技能：条件到了就用
    const hurt = k => { let n = 0; for (const p of G.party) if (p.alive && p.hp < p.hpMax * k) n++; return n }, sd = hasBuff(tg, 'sunder'), sl = hasBuff(tg, 'seal');
    const want = { w_reflect: () => u === G.tank && u.hp < u.hpMax * .7, w_cleave: () => !u.flags.sunder || (sd && sd.n >= 2) || tg.hp < tg.hpMax * .3, w_rage: () => tg.kind === 'boss' || foes.length > 1, pl_shield: () => u.hp < u.hpMax * .3,
      pl_dawn: () => hurt(.7) >= 2, pl_judge: () => !u.flags.seal || (sl && sl.n >= 3), h_pierce: () => still, h_bite: () => true, h_bomb: () => true, r_stab: () => (u.cp || 0) < 4, r_cloud: () => tg.hp > 900 * tg.pow, r_flurry: () => u.res < 45,
      p_bloom: () => hurt(.8) >= 2, p_bell: () => hurt(.45) >= 1, p_drain: () => tg.hp > 600 * tg.pow, m_pyro: () => still || u.hot, m_freeze: () => near(150) >= 2, m_chain: () => true };
    for (const id of u.sk) if (id && SK[id].tal && want[id] && want[id]() && castSk(G, u, id) === 'ok') { if (SK[id].gcd || SK[id].cast) return; break }
    if ((u.t2 || u.cls === 'priest') && tal2Bot(G, u, tg, foes, still, near, hurt)) return;      /* 天赋第二层以后学的、改了用法的技能，电脑怎么用（21_tal2.js） */
    if (u.flags.shcrit && dist(u, tg) - tg.r < 300) castSk(G, u, 'r_step');                                                  // 影袭：影步好了就用，换 4 秒必暴击
    if (u.flags.shatter && !hasBuff(tg, 'chill') && castSk(G, u, 'm_ice') === 'ok') return;                                   // 碎冰：先让目标挂着寒气
    if (u.cls === 'paladin' && roleOf(u) === 'heal' && still && hurt(.72) >= 1 && castSk(G, u, 'pl_light') === 'ok') return;
  }
  switch (u.cls) {
    case 'warrior': case 'paladin': {
      const W = u.cls === 'warrior';
      if (u === G.tank || G.party.length === 1) for (const f of foes) if (f.target !== u.id && !hasBuff(f, 'taunt') && G.t - f.combatT > .8) { const k = u.target; u.target = f.id; castSk(G, u, W ? 'w_taunt' : 'pl_taunt'); u.target = k; break }
      if (W) {
        if ((tg.bc && tg.bc.hard) || u.hp < u.hpMax * .45) castSk(G, u, 'w_wall');
        if (dist(u, tg) - tg.r > u.r + 60) castSk(G, u, 'w_charge');
        if (u.res >= 40 && (near(135) > 1 || u.res >= 78)) castSk(G, u, 'w_quake');
        castSk(G, u, 'w_slash');
      } else {
        if (u.hp < u.hpMax * .5) { u.ftarget = u.id; castSk(G, u, 'pl_ward') }
        if (u.cast || u.gcd > 0) return;
        if (still && u.hp < u.hpMax * .45 && G.party.length === 1) { u.ftarget = u.id; if (castSk(G, u, 'pl_light') === 'ok') return }
        if (near(100) > 0 && castSk(G, u, 'pl_ground') === 'ok') return;
        castSk(G, u, 'pl_strike');
      }
    } break;
    case 'mage': {
      if (u.cast || u.gcd > 0) return;
      if (!still) { castSk(G, u, 'm_ice'); return }
      if (near(120) > 0 && castSk(G, u, 'm_ring') === 'ok') return;
      if (tg.hp > 1500 * tg.pow && castSk(G, u, 'm_meteor') === 'ok') return;
      if (castSk(G, u, 'm_bolt') !== 'ok') castSk(G, u, 'm_ice');
    } break;
    case 'priest': {
      const ai = u.ai; let low = null, lv = 9, hurt = 0, dot = null;
      for (const p of G.party) if (p.alive) { const v = p.hp / p.hpMax; if (v < .72) hurt++; if (v < lv) { lv = v; low = p } if (!dot && hasBuff(p, 'dot')) dot = p }
      if (!low || u.cast || u.gcd > 0) return;
      if (dot) { if (!ai.dsp) ai.dsp = G.t + .9 + G.rnd() * 1.2; if (G.t >= ai.dsp) { u.ftarget = dot.id; if (castSk(G, u, 'p_purify') === 'ok') { ai.dsp = 0; return } } } else ai.dsp = 0;
      if (still && hurt >= 3 && castSk(G, u, 'p_prayer') === 'ok') return;
      const tk = G.tank || u;
      if (tk.alive && tk.shield <= 0 && tk.hp < tk.hpMax * .9 && foes.length) { u.ftarget = tk.id; if (castSk(G, u, 'p_ward') === 'ok') return }
      if (tk.alive && !hasBuff(tk, 'hot') && tk.hp < tk.hpMax * .95) { u.ftarget = tk.id; if (castSk(G, u, 'p_hot') === 'ok') return }
      u.ftarget = low.id;
      if (G.party.length === 1) {      // 一个人练级：血掉到一半再加，其余时间打
        if (lv < .5) { if (!hasBuff(u, 'hot') && castSk(G, u, 'p_hot') === 'ok') return; if (still && castSk(G, u, 'p_mend') === 'ok') return }
        if (still) castSk(G, u, 'p_smite'); return;
      }
      if (lv < .82) { if (still && castSk(G, u, 'p_mend') === 'ok') return; if (!hasBuff(low, 'hot') && lv < .7 && castSk(G, u, 'p_hot') === 'ok') return }
      if (still && lv >= .82 && u.res > u.resMax * .6) castSk(G, u, 'p_smite');
    } break;
    case 'hunter': {
      if (u.cast || u.gcd > 0) return;
      if (!still) { castSk(G, u, 'h_quick'); return }
      if (tg.hp > 1200 * tg.pow && castSk(G, u, 'h_rain') === 'ok') return;
      if (castSk(G, u, 'h_aim') !== 'ok') castSk(G, u, 'h_quick');
    } break;
    case 'rogue': {
      if (u.hp < u.hpMax * .85 && tg.target === u.id) castSk(G, u, 'r_evade');
      if (dist(u, tg) - tg.r > 120) castSk(G, u, 'r_step');
      if (u.gcd > 0) return;
      if (!hasBuff(tg, 'poison') && tg.hp > 500 * tg.pow && castSk(G, u, 'r_poison') === 'ok') return;
      if (((u.cp || 0) >= 4 || tg.hp < tg.hpMax * .08) && castSk(G, u, 'r_exec') === 'ok') return;
      castSk(G, u, 'r_cut');
    } break;
  }
}
function botAI(G, u, dt) {
  const ai = u.ai, C = CLS[u.cls]; u.mx = u.my = 0; if (u.dash || u.stun > 0) return;
  if (C.buff && !(G.pb[C.buff] > 30) && u.sk.indexOf(C.buff) >= 0 && !(u.cds[C.buff] > 0)) castSk(G, u, C.buff);
  const foes = []; let boss = null; for (const e of G.units) if (e.team === 1 && e.alive && e.combat) { foes.push(e); if (e.kind === 'boss') boss = e }
  if (!foes.length) {      // 开打前：坦克等一会儿去拉怪，其他人原地
    if (u === G.tank && !G.cleared && G.t - G.stageT > 2.2) { const e = nearestEnemy(G, u); if (e) { u.target = e.id; if (castSk(G, u, 'w_charge') !== 'ok') moveTo(u, e.x, e.y, e.r + u.r + 20) } }
    return;
  }
  if (G.kind === 'dungeon') { const md = mechDuty(G, u); if (md) { ai.goal = null; ai.dz = 0; if (md === 1 && u.cast) cancelCast(G, u); const t0 = G.byId[u.target]; botAct(G, u, t0 && t0.alive && t0.team === 1 ? t0 : foes[0], foes, md === 2); return } }
  let dz = null, dzT = 99; for (const z of G.zones) if (z.team === 0 && z.kind !== 'soak' && z.t < dzT && inZone(z, u.x, u.y, 16)) { dz = z; dzT = z.t }
  if (dz && !(u === G.tank && dz.kind === 'cone')) {
    if (!ai.dz) { ai.dz = 1; ai.react = .25 + G.rnd() * .4 + (G.rnd() < .05 ? .7 : 0) }
    ai.react -= dt;
    if (ai.react <= 0) { escapeZone(G, u, dz); ai.goal = null; if (u.cast) cancelCast(G, u); const t0 = G.byId[u.target]; botAct(G, u, t0 && t0.alive && t0.team === 1 ? t0 : foes[0], foes, false); return }
  } else ai.dz = 0;
  // 目标：会加血的怪 > 会读条的怪和召出来的小怪 > 别的 > 首领
  let tg = foes[0], bp = -1; for (const f of foes) { const p = f.prio || f.def.prio || (f.kind === 'boss' ? 0 : 1); if (p > bp) { bp = p; tg = f } }
  if (u === G.tank) tg = boss || tg;
  else if (tg.sumBy && G.t - (G.addsT || 0) < ai.addDelay) tg = boss || tg;
  if (G.kind === 'dungeon') tg = mech2Target(G, u, tg, foes) || tg;      // 第二个副本：该打哪只
  if (u.pick) { const pk = G.byId[u.pick]; if (pk && pk.alive && pk.team === 1 && pk.combat) tg = pk; else u.pick = 0 }      // 开着自动时玩家自己点了一个怪：先打它
  u.target = tg.id; const tk = G.tank, tt = tk && tk.alive ? G.byId[tk.target] : null, A = boss || (tt && tt.alive && tt.team === 1 ? tt : tg);
  if (u !== G.tank && G.t - G.pullT < .9) return;
  if (C.role === 'heal') { let low = null, lv = .8; for (const p of G.party) if (p.alive && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p } if (low && dist(u, low) > HEAL_RANGE - 20) { moveTo(u, low.x, low.y, 300); ai.goal = null; botAct(G, u, tg, foes, false); return } }
  let still = botPos(G, u, tg, A);
  if (u.mx !== 0 || u.my !== 0) for (const z of G.zones) if (z.team === 0 && inZone(z, u.x + u.mx * 26, u.y + u.my * 26, 10)) { u.mx = u.my = 0; still = u === G.tank || !!(C.auto && C.auto.melee); break }
  botAct(G, u, tg, foes, still && u.mx === 0 && u.my === 0);
}
/* 野外的自动战斗。G.autoOpt = {ax, ay, r, mobs, hold}：只在开自动的那个地方附近找怪（不会满地图跑），优先打任务要的怪，
   不主动惹精英和高两级以上的；血少了先歇着；hold（在营地里）时不主动找怪。没有 autoOpt 是测试用的老办法：挑 G.autoMob 里的怪打。 */
function soloAI(G, u, dt) {
  const C = CLS[u.cls], O = G.autoOpt; u.mx = u.my = 0; if (u.dash || u.stun > 0) return;
  if (C.buff && !(G.pb[C.buff] > 30) && u.sk.indexOf(C.buff) >= 0 && !(u.cds[C.buff] > 0)) castSk(G, u, C.buff);
  const foes = []; for (const e of G.units) if (e.team === 1 && e.alive && e.combat) foes.push(e);
  if (u.hp < u.hpMax * .35 && foes.length) G.input.pot = 1;
  let dz = null; for (const z of G.zones) if (z.team === 0 && inZone(z, u.x, u.y, 16)) { dz = z; break }
  if (dz) { escapeZone(G, u, dz); if (u.cast) cancelCast(G, u); if (foes.length) botAct(G, u, foes[0], foes, false); return }
  let tg = null; const pk = u.pick ? G.byId[u.pick] : null; if (pk && pk.alive && pk.team === 1 && !pk.reset) tg = pk; else u.pick = 0;
  if (!tg && foes.length) { const cur = G.byId[u.target]; if (cur && cur.alive && cur.combat) tg = cur; else { let bd = 1e9; for (const e of foes) { const d = dist(u, e); if (d < bd) { bd = d; tg = e } } } }
  if (!tg) {
    if (u.hp < u.hpMax * .85 || (u.resRegen && C.res.max > 100 && u.res < u.resMax * .4)) return;
    if (O && O.hold) return; let bs = 1e9;
    for (const e of G.units) { if (e.team !== 1 || !e.alive || e.reset) continue;
      if (O) { if (e.elite || e.lv > u.lv + 2 || len2(e.x - O.ax, e.y - O.ay) > O.r) continue } else if (G.autoMob && G.autoMob.indexOf(e.mob) < 0) continue;
      const sc = dist(u, e) - (O && O.mobs && O.mobs.indexOf(e.mob) >= 0 ? 2000 : 0); if (sc < bs) { bs = sc; tg = e } }
  }
  if (!tg) return; u.target = tg.id;
  const d = dist(u, tg) - tg.r, rg = C.auto && C.auto.melee ? u.r + 26 : C.rng - 50;
  if (d > rg) { moveTo(u, tg.x, tg.y, 4); botAct(G, u, tg, foes, false); return }
  botAct(G, u, tg, foes.length ? foes : [tg], true);
}
/* ---------- 每一拍 ---------- */
function cycleTarget(G, P) { const es = G.units.filter(e => e.team === 1 && e.alive && !e.reset && (e.combat || dist(P, e) < 520)); if (!es.length) return; es.sort((a, b) => dist(P, a) - dist(P, b)); const i = es.findIndex(e => e.id === P.target); P.target = es[(i + 1) % es.length].id }
function usePotion(G, P) { if (!P.alive || P.pot <= 0 || P.potCd > 0 || P.hp >= P.hpMax) return false; P.pot--; P.potCd = 45; healU(G, P, P, P.hpMax * .35, 1); ev(G, { k: 'pot', u: P.id }); return true }
function inputPick(G, P, I, auto) {
  if (I.target) { const t = G.byId[I.target]; if (t && t.alive && t.team === 1) { P.target = t.id; if (auto) P.pick = t.id } I.target = 0 }
  if (I.cycle) { cycleTarget(G, P); if (auto) P.pick = P.target; I.cycle = 0 }
  if (I.ftarget >= 0) { P.ftarget = P.ftarget === I.ftarget ? 0 : I.ftarget; I.ftarget = -1 }
  if (I.pot) { I.pot = 0; usePotion(G, P) }
}
function applyInput(G, P, I) {
  let mx = I.mx, my = I.my; const l = len2(mx, my); if (l < .05) { mx = my = 0 } else { mx /= l; my /= l; P.chase = null }
  P.mx = mx; P.my = my; inputPick(G, P, I, false);
  const cur = G.byId[P.target]; if (!cur || !cur.alive || cur.reset) { const e = nearestEnemy(G, P, true); P.target = e ? e.id : 0 }
  const ft = G.byId[P.ftarget]; if (ft && !ft.alive) P.ftarget = 0;
  for (const i of I.press) if (P.sk[i]) meleeCast(G, P, P.sk[i], true);
  I.press.length = 0;
  for (let i = 0; i < 6; i++) if (I.hold[i] && P.sk[i] && SK[P.sk[i]].gcd) meleeCast(G, P, P.sk[i], false);      // 按住不放：一好就接着放
  // 追击：按了近战技能但够不着，就自己朝目标跑过去，到了就出手；推轮盘随时打断
  const ch = P.chase; if (ch) {
    const tg = G.byId[P.target]; ch.t -= TICK;
    if (!tg || !tg.alive || tg.reset || ch.t <= 0 || P.stun > 0) P.chase = null;
    else { const d = dist(P, tg) - tg.r; if (d <= P.r + MELEE_R - 6) { P.chase = null; castSk(G, P, ch.id, false) } else { const dx = tg.x - P.x, dy = tg.y - P.y, dd = len2(dx, dy) || 1; P.mx = dx / dd; P.my = dy / dd } }
  }
}
function meleeCast(G, P, id, loud) { const r = castSk(G, P, id, loud); if (r === 'range' && SK[id].range === 'melee') P.chase = { id, t: 1.5 }; return r }
function unitUpdate(G, u, dt) {
  if (u.gcd > 0) u.gcd -= dt; for (const k in u.cds) if (u.cds[k] > 0) u.cds[k] -= dt; if (u.potCd > 0) u.potCd -= dt;
  if (u.hitT > 0) u.hitT -= dt; u.actT += dt; if (u.stun > 0) u.stun -= dt;
  if (u.stk && (u.stk.t -= dt) <= 0) u.stk = null; if (u.pet && u.alive) petTick(G, u, dt);
  if (u.t2 && u.alive) tal2Tick(G, u, dt);      /* 天赋第二层以后每一拍的事（21_tal2.js） */
  for (let i = u.buffs.length - 1; i >= 0; i--) {
    const bf = u.buffs[i]; bf.t -= dt;
    if (bf.id === 'hot') { bf.acc += dt; if (bf.acc >= 1) { bf.acc -= 1; healU(G, G.byId[bf.by] || null, u, bf.hps, 1) } }
    else if (bf.id === 'dot') { bf.acc += dt; if (bf.acc >= 1) { bf.acc -= 1; dealDmg(G, null, u, u.hpMax * bf.pct, { raw: 1 }); if (!u.alive) return } }
    else if (bf.id === 'poison' || bf.id === 'bleed' || bf.id === 'sear' || bf.id === 'pyro' || bf.id === 'drain') { bf.acc += dt; if (bf.acc >= 1) { bf.acc -= 1; const s = G.byId[bf.by]; if (s) { dealDmg(G, s, u, bf.dps, { raw: 1 }); if (bf.leech && s.alive) healU(G, s, s, bf.dps * bf.leech, 1) } if (!u.alive) return } }
    if (bf.t <= 0) u.buffs.splice(i, 1);
  }
  if (u.shield > 0) { u.shieldT -= dt; if (u.shieldT <= 0) wardEnd(G, u) }
  if (u.resRegen) u.res = Math.min(u.resMax, u.res + u.resRegen * dt * (u.team === 0 && G.pb.r_oil > 0 ? 1.1 : 1));
  if (u.team === 0 && G.calm > 4) { u.hp = Math.min(u.hpMax, u.hp + u.hpMax * .07 * dt); if (u.cls === 'warrior') u.res = Math.max(0, u.res - 4 * dt); else if (u.resRegen) u.res = Math.min(u.resMax, u.res + u.resMax * .06 * dt) }
  u.moving = 0;
  if (u.dash) {
    const tg = G.byId[u.dash.tid]; u.dash.t += dt;
    if (!tg || !tg.alive || u.dash.t > .8) u.dash = null;
    else { const dx = tg.x - u.x, dy = tg.y - u.y, d = len2(dx, dy), stop = tg.r + u.r + 8; if (d <= stop + 2) u.dash = null; else { const st = Math.min(1500 * dt, d - stop); u.x += dx / d * st; u.y += dy / d * st; u.face = datan2(dy, dx); u.moving = 1; u.walk += st * .11 } }
  } else if ((u.mx !== 0 || u.my !== 0) && u.stun <= 0 && !hasBuff(u, 'root')) {
    if (u.cast) cancelCast(G, u);
    let sp = u.spd; if (hasBuff(u, 'slow')) sp *= .6;
    { const s2 = sp * (u.team === 0 && G.pb.h_horn > 0 ? 1.08 : 1); u.x += u.mx * s2 * dt; u.y += u.my * s2 * dt } u.moving = 1; u.walk += sp * len2(u.mx, u.my) * dt * .11;
    if (u.team === 0 || !u.combat) u.face = datan2(u.my, u.mx);
  }
  clampB(G, u);
  const b = G.boss; if (b && u !== b && b.alive) { const dx = u.x - b.x, dy = u.y - b.y, d = len2(dx, dy), min = b.r * .8 + u.r * .6; if (d < min) { if (d < .01) u.y += min; else { u.x = b.x + dx / d * min; u.y = b.y + dy / d * min } } }
  if (u.team !== 0) return;
  if (u.cast) { u.cast.t += dt; if (u.cast.t >= u.cast.dur) finishCast(G, u) }
  if (u.queue) { u.queue.t -= dt; if (castSk(G, u, u.queue.id, false) === 'ok' || u.queue.t <= 0) u.queue = null }
  // 普攻：只打已经开打的怪
  const A = CLS[u.cls].auto; if (!A) return;
  if (u.autoT > 0) u.autoT -= dt;
  if (u.cast || u.stun > 0 || u.dash || u.autoT > 0) return;
  const tg = G.byId[u.target]; if (!tg || !tg.alive || tg.team === u.team || !tg.combat) return;
  if (u.kind === 'bot' && u !== G.tank && G.t - G.pullT < .9) return;
  const d = dist(u, tg) - tg.r; if (d > (A.melee ? u.r + MELEE_R : A.range)) return;
  if (!A.melee && u.moving) return;
  u.autoT = A.iv * hasteK(u); if (!u.moving) u.face = datan2(tg.y - u.y, tg.x - u.x);
  if (u.act !== 'skill' || u.actT > .3) { u.act = A.melee ? 'atk' : 'shoot'; u.actT = 0 }
  if (A.melee) { dealDmg(G, u, tg, A.dmg, { phys: 1, melee: 1 }); if (u.cls === 'warrior') gainRes(u, 8); ev(G, { k: 'swing', u: u.id, t: tg.id }) }
  else { addProj(G, u, tg, A.proj, 840, { dmg: A.dmg * u.pow, phys: A.proj === 'arrow' ? 1 : 0 }); ev(G, { k: 'shoot', u: u.id }) }
}
function tickG(G) {
  if (G.kind === 'arena') return arenaTick(G);                      // 竞技场：自己的一拍（22_arena.js）
  const dt = TICK; if (G.state === 'done') return;
  G.tick++; G.t += dt;
  for (const u of G.units) { u.px = u.x; u.py = u.y }
  if (G.state !== 'play') { for (const u of G.units) u.actT += dt; if (G.state === 'ending') { G.endIn -= dt; if (G.endIn <= 0) G.state = 'done' } return }
  const P = G.player, I = G.input, manual = !G.auto || I.mx > .05 || I.mx < -.05 || I.my > .05 || I.my < -.05; G.calm += dt; G.manual = manual;      // 开着自动，摇杆一动就归手动
  if (!P.alive) { I.press.length = 0; I.target = 0; I.cycle = 0; I.ftarget = -1; I.pot = 0 }
  else if (manual) applyInput(G, P, I);
  else { inputPick(G, P, I, true); for (const i of I.press) if (P.sk[i]) castSk(G, P, P.sk[i], true); I.press.length = 0 }
  for (let i = 0; i < G.units.length; i++) {
    const u = G.units[i]; if (!u.alive) { u.actT += dt; u.deadT += dt; continue }
    if (u.team === 1) { if (u.combat) G.calm = 0; mobAI(G, u, dt) } else if (u !== P) botAI(G, u, dt); else if (!manual) { if (G.kind === 'field') soloAI(G, u, dt); else botAI(G, u, dt) }
  }
  for (let i = 0; i < G.units.length; i++) { const u = G.units[i]; if (u.alive && G.state === 'play') unitUpdate(G, u, dt) }
  // 飞行物
  for (let i = G.proj.length - 1; i >= 0; i--) {
    const p = G.proj[i]; if (G.state !== 'play') break; const src = G.byId[p.s];
    if (p.k === 'meteor') { p.t -= dt; if (p.t <= 0) { G.proj.splice(i, 1); ev(G, { k: 'boom', x: p.x, y: p.y, r: 95, fire: 1 }); if (src) for (const e of G.units) if (e.team === 1 && e.alive && len2(e.x - p.x, e.y - p.y) - e.r <= 95) dealDmg(G, src, e, e.id === p.tid ? p.dmg : p.dmg * .5, { raw: 1 }) } continue }
    const tg = G.byId[p.tid]; if (!tg || !tg.alive || !src) { G.proj.splice(i, 1); continue }
    p.px = p.x; p.py = p.y; const dx = tg.x - p.x, dy = tg.y - p.y, d = len2(dx, dy), st = p.spd * dt;
    if (d <= st + tg.r * .6) {
      if (src.t2) src.t2p = p;      /* 天赋第二层以后：这一下是哪种飞行物（21_tal2.js） */
      G.proj.splice(i, 1); ev(G, { k: 'hit', p: p.k, t: tg.id }); const r = dealDmg(G, src, tg, p.dmg, { phys: p.phys, raw: 1 });
      if (src.t2) tal2Proj(G, src, tg, p, r);
      if (p.slow && tg.alive) addBuff(tg, 'chill', 5); if (p.slow && tg.kind === 'mob' && tg.alive) addBuff(tg, 'slow', p.slow); if (p.hs && r < 0) { src.hot = 1; ev(G, { k: 'proc', u: src.id }) }
    } else { p.x += dx / d * st; p.y += dy / d * st }
  }
  for (const k in G.pb) if (G.pb[k] > 0) G.pb[k] -= dt;
  if (G.pb.p_pray > 0) { G.pbT += dt; if (G.pbT >= 3) { G.pbT -= 3; for (const u of G.party) if (u.alive && u.hp < u.hpMax) healU(G, null, u, u.hpMax * .01, 1) } }
  if (G.kind === 'dungeon') mechTick(G, dt);
  // 地上的范围到点就炸
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const z = G.zones[i]; z.t -= dt; if (z.t > 0) continue;
    if (z.kind === 'soak') { G.zones.splice(i, 1); soakHit(G, z); if (G.state !== 'play') break; continue }
    G.zones.splice(i, 1); const src = G.byId[z.s] || null; ev(G, { k: 'boom', x: z.x, y: z.y, r: z.r || z.len, kind: z.kind, a: z.a, half: z.half, len: z.len, w: z.w, star: z.star ? 1 : 0 });
    for (const u of G.units) if (u.team === z.team && u.alive && inZone(z, u.x, u.y, 0)) {
      // 坠星：吃一个留「灼伤」30 秒，带着灼伤再吃一个伤害翻倍——失误一次能救回来，连着失误就倒
      const bn = z.star ? hasBuff(u, 'burn') : null, k = bn ? 1 + bn.n : 1;
      dealDmg(G, src, u, z.dmg * k, { phys: z.phys, av: 1, raw: 1 }); if (z.star && u.alive) addBuff(u, 'burn', 30, { n: (bn ? bn.n : 0) + 1 }); if (z.stun && u.alive) u.stun = Math.max(u.stun, z.stun);
    }
    if (G.state !== 'play') break;
  }
  // 己方的持续区域（灼地、箭雨）：每半秒伤一次
  for (let i = G.fz.length - 1; i >= 0; i--) {
    const f = G.fz[i]; f.t -= dt; f.acc += dt; const src = G.byId[f.by];
    if (f.acc >= .5 && src) { f.acc -= .5; for (const e of G.units) if (e.team === 1 && e.alive && !e.reset && len2(e.x - f.x, e.y - f.y) - e.r <= f.r) dealDmg(G, src, e, f.dmg, { thr: f.thr, nocrit: 1 }) }
    if (f.t <= 0 || !src) G.fz.splice(i, 1);
  }
  for (let i = G.traps.length - 1; i >= 0; i--) {
    const tr = G.traps[i]; tr.t -= dt; let hit = null; const src = G.byId[tr.by];
    for (const e of G.units) if (e.team === 1 && e.alive && !e.reset && len2(e.x - tr.x, e.y - tr.y) - e.r <= tr.r) { hit = e; break }
    if (hit && src) { G.traps.splice(i, 1); ev(G, { k: 'trap', x: tr.x, y: tr.y, boom: tr.boom ? 1 : 0 }); dealDmg(G, src, hit, tr.dmg, { raw: 1 }); if (hit.alive && hit.kind === 'mob') addBuff(hit, 'root', tr.root); if (tr.boom) for (const e of G.units) if (e.team === 1 && e.alive && e !== hit && len2(e.x - tr.x, e.y - tr.y) - e.r <= 110) dealDmg(G, src, e, tr.boom, { raw: 1 }) }
    else if (tr.t <= 0) G.traps.splice(i, 1);
  }
  if (G.state !== 'play') return;
  if (G.kind === 'field') fieldTick(G, dt); else dungeonTick(G, dt);
  // 尸体留 6 秒就清掉
  if (G.tick % 30 === 0) for (let i = G.units.length - 1; i >= 0; i--) { const u = G.units[i]; if (u.team === 1 && !u.alive && u.deadT > 6) { G.units.splice(i, 1); delete G.byId[u.id] } }
}
/* ---------- 野外 ---------- */
const FIELD_DMG = .85;      // 野外的怪手轻一点：练级是放松的，难的留给精英和副本
function zoneSpawns(Z) {      // 按地图数据把怪摆出来：每片区域几窝，一窝一到两只，窝和窝之间隔开，免得一拉拉一串（位置是定死的）
  const R = mkRng(4711), out = [], cs = []; let pack = 0;
  for (const A of Z.areas) for (let i = 0; i < A.packs; i++) {
    let cx = 0, cy = 0;
    for (let k = 0; k < 60; k++) { const a = R() * TAU, d = Math.sqrt(R()) * A.r; cx = A.x + dcos(a) * d; cy = A.y + dsin(a) * d; const min = 250 - k * 2.5; let ok = len2(cx - Z.camp.seal[0], cy - Z.camp.seal[1]) > 430 && len2(cx - Z.camp.star[0], cy - Z.camp.star[1]) > 430; for (const c of cs) if (len2(c[0] - cx, c[1] - cy) < min) { ok = false; break } if (ok) break }
    cs.push([cx, cy]); const n = A.size[1] > A.size[0] && R() < .35 ? A.size[1] : A.size[0]; pack++;
    for (let j = 0; j < n; j++) out.push({ mob: A.mobs[Math.floor(R() * A.mobs.length)], lv: A.lv[0] + Math.floor(R() * (A.lv[1] - A.lv[0] + 1)), x: cx + (j ? (R() - .5) * 90 : 0), y: cy + (j ? 30 + R() * 40 : 0), pack, area: A.id });
  }
  for (const e of Z.elites) { pack++; out.push({ mob: e.mob, lv: e.lv, x: e.x, y: e.y, pack, elite: 1 }) }
  return out;
}
function newField(ps, fac, seed, opts) {
  if (opts && opts.zone) setZone(opts.zone);      // 去哪张图（不写就是当前这一张）
  const G = baseG('field', seed, opts), Z = ZONE; G.zone = Z; G.fac = fac; G.bounds = { t: 'r', w: Z.w, h: Z.h }; G.camp = Z.camp[fac];
  const at = (opts && opts.at) || [G.camp[0], G.camp[1] + 70]; mkHero(G, ps, at[0], at[1], true);
  G.spawns = zoneSpawns(Z); G.spawns.forEach((s, i) => mkMob(G, s.mob, s.lv, s.x, s.y, { spawnI: i, pack: s.pack, dmgK: FIELD_DMG }));
  G.pull = true; return G;
}
function fieldTick(G, dt) {
  // 怪到点重新刷出来；人正站在跟前就晚十来秒再刷，不会一直不刷
  const P = G.player;
  for (let i = G.respawn.length - 1; i >= 0; i--) { const r = G.respawn[i]; r.t -= dt; if (r.t <= 0) { const s = G.spawns[r.i]; if (len2(P.x - s.x, P.y - s.y) < 260 && (r.hold || 0) < 3) { r.t = 4; r.hold = (r.hold || 0) + 1; continue } G.respawn.splice(i, 1); mkMob(G, s.mob, s.lv, s.x, s.y, { spawnI: r.i, pack: s.pack, dmgK: FIELD_DMG }) } }
  if (!P.alive) { G.pdead -= dt; if (G.pdead <= 0) { P.alive = true; P.hp = Math.round(P.hpMax * .6); P.x = P.px = G.camp[0]; P.y = P.py = G.camp[1] + 70; P.act = ''; P.buffs.length = 0; P.res = CLS[P.cls].res.start; P.target = 0; for (const e of G.units) if (e.team === 1 && e.alive && e.combat) mobReset(G, e); G.zones.length = 0; ev(G, { k: 'respawn' }) } }
}
/* ---------- 副本 ---------- */
function newDungeon(ps, id, seed, opts) {
  const G = baseG('dungeon', seed, opts), DG = DUNGEON[id], role = ps.role || CLS[ps.cls].role, L = DG.lv; G.dg = DG; G.dgId = id; G.stageI = -1;
  const dps = ['mage', 'hunter', 'rogue'].filter(c => c !== ps.cls), bs = c => botSheet(c, L, ps.fac);
  const order = role === 'tank' ? [ps, bs('priest'), bs('mage'), bs('hunter'), bs('rogue')] : role === 'heal' ? [bs('warrior'), ps, bs('mage'), bs('hunter'), bs('rogue')] : [bs('warrior'), bs('priest'), ps, bs(dps[0]), bs(dps[1])];
  let si = 0;
  for (const s of order) { const u = mkHero(G, s, 0, 0, s === ps), r = roleOf(u), A = CLS[u.cls].auto; if (r === 'tank' && !G.tank) G.tank = u; u.ai.slot = r === 'heal' ? 0 : A && A.melee ? .4 : [.85, -.85, .45][si++ % 3] }
  nextStage(G); return G;
}
function nextStage(G) {
  G.stageI++; const S = G.dg.stages[G.stageI]; G.stage = S; G.bounds = S.room === 'seal' ? { t: 'c', r: 500 } : { t: 'r', w: 1160, h: 800 };
  G.pillars = (S.pillars || []).map(q => ({ x: q[0], y: q[1], r: 26, t: 0 })); G.pads = (S.pads || []).map((q, i) => ({ i, x: q[0], y: q[1], r: 38, on: 0, dur: 1, p: 0, need: 2, by: 0, me: 0 })); G.beam = null;
  for (let i = G.units.length - 1; i >= 0; i--) { const u = G.units[i]; if (u.team === 1) { G.units.splice(i, 1); delete G.byId[u.id] } }
  G.zones.length = G.proj.length = G.fz.length = G.traps.length = 0; G.pull = false; G.cleared = false; G.boss = null; G.intr = null; G.state = 'play'; G.stageT = G.t; G.calm = 9;
  const sy = S.room === 'seal' ? 250 : 230, pos = [[0, sy - 40], [-55, sy + 70], [75, sy + 80], [-150, sy + 50], [150, sy + 20]];
  G.party.forEach((u, i) => { u.alive = true; u.hp = u.hpMax; u.res = CLS[u.cls].res.n === '怒气' ? 0 : u.resMax; u.x = u.px = pos[i][0]; u.y = u.py = pos[i][1]; u.face = -PI / 2; u.buffs.length = 0; u.shield = 0; u.cast = null; u.act = ''; u.target = 0; u.dash = null; u.stun = 0; u.ai.goal = null; u.ai.dz = 0; u.mx = u.my = 0 });
  for (const [m, x, y] of S.mobs) { const e = mkMob(G, m, G.dg.lv, x, y, { hpK: S.hpK || 1, dmgK: S.dmgK || 1 }); if (e.kind === 'boss') G.boss = e }
  mech2Stage(G);
  ev(G, { k: 'stage', i: G.stageI });
}
function retryStage(G) { G.stageI--; nextStage(G) }
function dungeonTick(G, dt) {
  if (G.cleared || !G.pull) return;
  for (const u of G.units) if (u.team === 1 && u.alive) return;
  G.cleared = true; G.zones.length = 0; const last = G.stageI >= G.dg.stages.length - 1;
  for (const u of G.party) if (!u.alive) { u.alive = true; u.hp = Math.round(u.hpMax * .5); u.act = ''; u.buffs.length = 0 }
  ev(G, { k: 'clear', i: G.stageI, boss: G.stage.boss || '', last: last ? 1 : 0 });
  if (last) { G.result = 'win'; G.state = 'ending'; G.endIn = 2.8 }
}
/* 局面指纹：两边对一下就知道算得一不一样 */
function fightHash(G) { let h = G.tick | 0; const mix = v => { h = (Math.imul(h ^ (v | 0), 0x9E3779B1) + 0x7F4A7C15) | 0 }; for (const u of G.units) { mix(u.hp); mix(Math.floor(u.x * 64)); mix(Math.floor(u.y * 64)); mix(Math.floor(u.res * 16)) } return h >>> 0 }
