/* ================= 战斗内核：固定节拍，不碰画面，不碰存档 =================
   一秒 30 拍。同一个种子、同样的操作，算出来的结果一位不差（随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2）。
   野外（field）和副本（dungeon）是同一套：单位、技能、仇恨、地上的范围、怪的招式、电脑队友。
   经验、掉落、任务这些不在这里算：内核只往 G.ev 里报事件（kill、clear……），外面拿去结算、放特效。 */
const TICK = 1 / 30;
/* 各挂各的减益：同一个怪身上，玩家和电脑队友（1.0.2 起也点天赋）的毒、流血、灼痕、灼魂、炎爆灼烧、破甲……各算各的，不互相顶掉（以前后挂的把先挂的整个顶掉，层数、主人都换了）。
   带 by 加上去的这几种按「种类 + 谁挂的」找；hasBuff 不写 by 还是找第一个（谁的都算），写了 by 只找那个人的 */
const OWN_BUFF = { poison: 1, bleed: 1, sear: 1, drain: 1, pyro: 1, sunder: 1, t_burn: 1, t_sprout: 1 };
function hasBuff(u, id, by) { for (const b of u.buffs) if (b.id === id && (by === undefined || b.by === by)) return b; return null }
function addBuff(u, id, t, o) { let b = OWN_BUFF[id] && o && o.by !== undefined ? hasBuff(u, id, o.by) : hasBuff(u, id); if (!b) { b = { id, t }; u.buffs.push(b) } b.t = t; if (o) Object.assign(b, o); return b }
function rmBuff(u, id, by) { const i = u.buffs.findIndex(b => b.id === id && (by === undefined || b.by === by)); if (i >= 0) u.buffs.splice(i, 1) }
function dist(a, b) { return len2(a.x - b.x, a.y - b.y) }
function ev(G, o) { if (!G.opts.noev) G.ev.push(o) }
function addThreat(e, u, v) { e.threat[u.id] = (e.threat[u.id] || 0) + v }
function gainRes(u, v) { u.res = Math.min(u.resMax, u.res + v) }
function clampB(G, u) {
  const B = G.bounds;
  if (B.t === 'm') { clampMap(G, u); return }      /* 团本大地图（21_raidmap.js） */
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
  const sd = hasBuff(tg, 'sunder', src.id); if (sd) k *= 1 + .05 * sd.n;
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
function botSheet(cls, lv, fac, name) { const C = CLS[cls], L = lv || 10; return botTalSheet({ cls, name: name || BOT_NAME[cls], lv: L, fac: fac || 'seal', race: (BOT_RACE[fac] || BOT_RACE.seal)[cls], pow: lvK(L), hpMax: Math.round(C.hp * lvK(L)), armor: BOT_ARM[cls], crit: .15, sk: C.sk.filter(id => SK[id].lv <= L).concat(C.buff && SK[C.buff].lv <= L ? [C.buff] : []) }) }      /* 电脑队友也点天赋（24_bottal.js）：按名字挑主修 */
/* 升级、换装备、点天赋以后，把场上那个人的数值换成新的（血量按比例留着） */
function refreshHero(G, ps) {
  const u = G.player, C = CLS[ps.cls], k = u.hpMax > 0 ? u.hp / u.hpMax : 1; u.lv = ps.lv; u.pow = ps.pow; u.hpMax = ps.hpMax; u.hp = Math.max(1, Math.round(ps.hpMax * k)); u.armor = ps.armor; u.crit = ps.crit; u.sk = ps.sk.slice(); u.mods = ps.mods || {}; u.flags = ps.flags || {}; u.pot = ps.pot || 0; u.gear = ps.gear || null;
  u.thr = C.thr * (1 + (ps.thrK || 0)); u.spd = C.spd * (1 + (ps.spdK || 0)); u.resRegen = C.res.regen * (1 + (ps.regenK || 0)); u.rageK = 1 + (ps.rageK || 0); heroExtra(G, u, ps);
}
function mkMob(G, id, lv, x, y, o) {
  const D = MOB[id], k = lvK(lv), hk = (o && o.hpK) || 1, dk = (o && o.dmgK) || 1, hp = Math.round(D.hp * k * hk * (G.hpT || 1));      /* G.hpT：副本、团本里队友点了天赋，怪血跟着乘（24_bottal.js 的 DG_TALK） */
  const e = mkUnit(G, { team: 1, kind: D.boss ? 'boss' : 'mob', cls: 'mob', mob: id, def: D, name: D.n, lv, elite: D.elite || 0, x, y, r: D.r, spd: D.spd, hp, hpMax: hp, pow: k * dk, face: PI / 2, threat: {}, hx: x, hy: y, reset: false, aggro: D.aggro || 190, autoT: .5, lock: 0, stacks: 0, enr: 0, atkK: 1, sumI: 0, frz: 0, starN: 0, combatT: 0,
    wand: { t: 2 + G.rnd() * 6, x, y }, spawnI: o && o.spawnI !== undefined ? o.spawnI : -1, pack: o && o.pack !== undefined ? o.pack : -1, sumBy: (o && o.sumBy) || 0,
    abil: (D.abil || []).map(a => ({ a, t: a.first !== undefined ? a.first : a.cd ? a.cd * (.35 + G.rnd() * .4) : 0 })) });
  if (o && o.face !== undefined) e.face = o.face; return e;
}
/* ---------- 伤害、治疗、死亡 ---------- */
function engage(G, e, p) {
  if (e.combat || !e.alive || e.reset) return; e.combat = true; e.combatT = G.t; if (p && !(e.threat[p.id] > 0)) addThreat(e, p, 1);
  if (!G.pull) { G.pull = true; G.pullT = G.t; ev(G, { k: 'pull' }) }
  for (const m of G.units) if (m.team === 1 && m.alive && !m.combat && !m.reset && m !== e && ((G.kind === 'dungeon' && !G.big) || (m.pack >= 0 && m.pack === e.pack) || (m.sumBy && m.sumBy === e.id) || (e.sumBy && e.sumBy === m.id))) { m.combat = true; m.combatT = G.t; if (p) addThreat(m, p, 1) }
}
function dealDmg(G, src, tg, amt, o) {
  if (G.kind === 'arena') return arenaDmg(G, src, tg, amt, o);      // 竞技场：两边都是英雄，另算（22_arena.js）
  if (G.kind === 'bg') return bgDmg(G, src, tg, amt, o);            /* 战场：十六个英雄，另算（23_bg.js） */
  if (!tg.alive || G.state !== 'play') return 0; o = o || {};
  if (tg.reset) return 0;
  if (tg.down > 0) return 0;      // 垂死的同命鸟打不动（第二个副本）
  if (tg.fly || (tg.swal > 0 && !o.swal)) return 0;      /* 团本：飞上狱墙的穷奇、被饕餮吞进肚子的坦克打不到 */
  if (tg.kind === 'boss') { if (tg.guardK > 0) amt *= tg.guardK; if (tg.vulnT > 0) amt *= tg.vulnK }
  if (G.t2on && tg.team === 0) { amt = tal2Taken(G, src, tg, amt, o); if (!(amt > 0)) return 0 }      /* 天赋第二层以后的减伤、转伤（21_tal2.js） */
  if (tg.m5k) amt = mech5Hit(G, src, tg, amt, o);      /* 第四个小副本：大蟹缩壳（只挨一成，打它的人挨回一半） */
  if (tg.m6fl && src && src.team === 0) amt *= m6FlankK(tg, src);      /* 第五个小副本：翻鳞，打在鳞甲上只算三成半（23_mech6.js） */
  if (tg.m7k > 0) amt *= tg.m7k;      /* 天倾墟：相柳的头护着身子、三祝同源（23_mech7.js） */
  if (src && src.team === 0 && tg.team === 1) amt *= heroMul(G, src, tg, o) * (1 + (G.pb.w_shout > 0 ? .05 : 0) + (G.pb.h_horn > 0 ? .02 : 0));      // 天赋的各种加成；战吼、猎号
  else if (tg.team === 0) {
    if (hasBuff(tg, 'immune')) { ev(G, { k: 'miss', t: tg.id }); return 0 }                                                                              // 圣盾
    if (G.pb.pl_bless > 0) amt *= .95; if (hasBuff(tg, 'bell')) amt *= .4;                                                                              // 祝福、金钟
    if (o.melee && src && src.alive && hasBuff(tg, 'reflect')) { amt *= .5; dealDmg(G, tg, src, amt, { nocrit: 1, thr: 2 }) }                           // 盾反：减半，弹回去
  }      // 帮手活着减伤；露出破绽多挨
  if (o.melee && tg.team === 0 && hasBuff(tg, 'evade')) { ev(G, { k: 'miss', t: tg.id }); return 0 }
  if (o.av && tg.team === 0) amt *= dgScar(G, tg, src);
  if (G.dmgT && tg.team === 0) amt *= dgTalHit(G, tg);      /* 副本、团本：队友点了天赋，挨的打跟着乘（24_bottal.js 的 DG_TALD） */      /* 前四个五人本：带着「破绽」再吃该躲的，挨得更重（24_cost.js） */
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
  if (G.kind === 'bg') amt *= bgHealK(G, src);                      /* 战场：治疗打折（23_bg.js） */
  if (src && src.healP > 1 && !raw) amt *= src.healP;
  if (src && src.t2) amt = tal2HealPre(G, src, tg, amt, raw);      /* 天赋第二层以后的治疗加成（21_tal2.js） */
  if (tg.habs > 0) { amt = habsEat(G, src, tg, amt, raw); if (amt <= 0) return 0 }      /* 团本：噬心先吃掉治疗 */
  if (!tg.alive) return 0; const v = Math.min(tg.hpMax - tg.hp, Math.floor((raw ? amt : amt * src.pow) + .5)); tg.hp += v;
  if (src) { src.heal += v; if (v > 0 && src.team === 0) for (const e of G.units) if (e.team === 1 && e.alive && e.combat) addThreat(e, src, v * .25) }
  if (src && src.t2 && v > 0) tal2HealPost(G, src, tg, v, raw);      /* 天赋第二层以后：加血攒层、给自己回一点（21_tal2.js） */
  ev(G, { k: 'heal', s: src ? src.id : 0, t: tg.id, v }); return v;
}
function wardEnd(G, u) { u.shield = 0; if (u.wardBy) { const s = G.byId[u.wardBy]; u.wardBy = 0; if (s && u.alive) healU(G, s, u, 300) } }
function kill(G, u, src) {
  if (u.team === 1 && u.def.twin && twinDown(G, u)) return;      // 同命：先垂死，另一只也倒了才真死（第二个副本）
  if (u.team === 1 && G.m6 && u.def.m6 && mech6Down(G, u)) return;      /* 第五个小副本：九凤涅槃，打空了先化成火茧（23_mech6.js） */
  if (u.team === 1 && G.m7 && u.def.m7 && mech7Down(G, u)) return;      /* 天倾墟：沉祝先倒了就沉进水里，等另两个祝也倒了才真死（23_mech7.js） */
  u.alive = false; u.hp = 0; u.cast = null; u.bc = null; u.queue = null; u.mx = u.my = 0; u.moving = 0; u.buffs.length = 0; u.shield = 0; u.act = 'die'; u.actT = 0; u.dash = null; u.swing = null; u.deadT = 0; u.combat = false;
  ev(G, { k: 'die', u: u.id });
  if (G.raid) mech3Kill(G, u, src);      /* 团本 */
  if (u.team === 1) {
    for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === u.id) G.zones.splice(i, 1);
    const D = u.def; if (D.burst) addZone(G, { kind: 'circle', x: u.x, y: u.y, r: D.burst.r, t: D.burst.delay, dmg: D.burst.dmg * u.pow, s: 0, n: '碎裂' });
    ev(G, { k: 'kill', mob: u.mob, lv: u.lv, elite: u.elite, boss: D.boss ? 1 : 0, x: u.x, y: u.y, sum: u.sumBy ? 1 : 0 });
    if (D.orb || D.twin) mech2Kill(G, u, src);
    if (G.kind === 'field') fieldKill(G, u, src);      /* 野外打倒怪：刺客「趁势」回血（文件末尾） */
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
  if (G.kind === 'bg') return bgIntr(G, u, tg);                     /* 战场：断的是英雄的读条（23_bg.js） */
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
    tg = G.byId[u.target]; if (!tg || !tg.alive || tg.team === u.team || tg.reset) { tg = nearestEnemy(G, u, true) || (G.big ? raidNear(G, u) : nearestEnemy(G, u)); if (tg) u.target = tg.id }      /* 团本大地图：不去追墙那边、别的首领场地里的怪（21_raidmap.js） */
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
  if ((u.t2 || SK[id].t2) && tal2Do(G, u, id, tg, m)) { tal2After(G, u, id, tg); ev(G, { k: 'sk', u: u.id, id, t: tg ? tg.id : 0 }); return }      /* 天赋第二层以后改了用法的技能、招牌技能（21_tal2.js） */
  switch (id) {
    case 'w_shout': case 'pl_bless': case 'p_pray': case 'm_wit': case 'h_horn': case 'r_oil': G.pb[id] = PB_DUR; ev(G, { k: 'pbuff', id, u: u.id }); break;
    case 'w_slash': dealDmg(G, u, tg, 180 * m * (u.flags.exec && tg.hp < tg.hpMax * .3 ? 1.5 : 1), { phys: 1, melee: 1, thr: 1.5 }); gainRes(u, 10); if (u.flags.sunder && tg.alive) { const b = hasBuff(tg, 'sunder', u.id); addBuff(tg, 'sunder', 12, { n: Math.min(3, (b ? b.n : 0) + 1), by: u.id }) } u.act = 'atk'; break;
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
    case 'p_purify': { const pb = hasBuff(tg, 'dot'); rmBuff(tg, 'dot'); if (pb && pb.fei) plagueBurst(G, tg, pb) } break;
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
    case 'r_cut': dealDmg(G, u, tg, 98 * m, { phys: 1, melee: 1 }); u.cp = Math.min(5, (u.cp || 0) + 1); u.act = 'atk'; if (u.flags.venom && tg.alive && G.rnd() < .3) { const pz = hasBuff(tg, 'poison', u.id); if (pz) dealDmg(G, u, tg, pz.dps, { raw: 1 }) } break;
    case 'r_poison': addBuff(tg, 'poison', 12 + skb(u, id, 'dur'), { dps: 60 * m * u.pow, by: u.id, acc: 0 }); engage(G, tg, u); u.cp = Math.min(5, (u.cp || 0) + 1); u.act = 'atk'; break;
    case 'r_kick': dealDmg(G, u, tg, 50 * m, { phys: 1, melee: 1 }); tryIntr(G, u, tg); u.act = 'atk'; break;
    case 'r_step': { if (u.flags.shcrit) addBuff(u, 'shcrit', 4); const ox = u.x, oy = u.y, d = tg.r + u.r + 6; u.x = tg.x - dcos(tg.face) * d; u.y = tg.y - dsin(tg.face) * d; clampB(G, u); u.px = u.x; u.py = u.y; u.face = tg.face; ev(G, { k: 'blink', u: u.id, ox, oy }) } break;
    case 'r_evade': addBuff(u, 'evade', 4 + skb(u, id, 'dur')); break;
    case 'r_exec': { const n = Math.max(1, u.cp || 0); u.cp = 0; dealDmg(G, u, tg, (50 + 72 * n) * m * (tg.hp < tg.hpMax * .35 ? 1.6 : 1), { phys: 1, melee: 1 }); ev(G, { k: 'finish', u: u.id, n }); u.act = 'atk' } break;
    /* —— 天赋学到的 —— */
    case 'w_reflect': addBuff(u, 'reflect', 4); break;
    case 'w_cleave': { const b = hasBuff(tg, 'sunder', u.id); dealDmg(G, u, tg, 270 * m * (1 + .2 * (b ? b.n : 0)) * (tg.hp < tg.hpMax * .3 ? 1.5 : 1), { phys: 1, melee: 1 }); u.act = 'atk' } break;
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
  if (c.el) return eliteCastDone(G, e, c);      /* 精英的新招：跃扑、飞钩（16_anim.js） */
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
  else if (G.raid) mech3CastDone(G, e, c);      /* 团本的读条 */
}
function mobAbil(G, e, ab, tg, reach) {
  const a = ab.a, K = e.pow * e.dmgK, P = G.player; e.wind = a.wind || a.cast || 1.2;
  if (ELITE_K[a.k]) return eliteAbil(G, e, ab, tg);      /* 精英的新招：跃扑、飞钩、裂地（16_anim.js） */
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
  if (e.kind === 'boss' && G.raid) mech3Reset(G, e);
  if (e.kind === 'boss') mech4Reset(G, e);      /* 第三个小副本 */
  if (e.kind === 'boss') mech5Reset(G, e);      /* 第四个小副本 */
  if (G.m6) mech6Reset(G, e);      /* 第五个小副本（23_mech6.js） */
  if (G.m7) mech7Reset(G, e);      /* 天倾墟（23_mech7.js） */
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
  if (D.brood) { broodAI(G, e, dt); return }      /* 团本：鼍鼓叫出来的小鼍只往大鼍那儿爬（23_raid2.js） */
  if (e.reset) {      // 脱战：跑回原地，回满血
    const dx = e.hx - e.x, dy = e.hy - e.y, d = len2(dx, dy); e.hp = Math.min(e.hpMax, e.hp + e.hpMax * .25 * dt);
    if (d < 12) { e.reset = false; e.hp = e.hpMax } else { e.mx = dx / d * 1.7; e.my = dy / d * 1.7 } return;
  }
  if (!e.combat) {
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
  if (!e.enr && D.enrage && G.t - e.combatT >= D.enrage) { e.enr = 1; e.dmgK *= 2.5; ev(G, { k: 'enrage', u: e.id }) }
  if (e.vulnT > 0) e.vulnT -= dt; if (D.boss) bossAdds(G, e, D);
  if (e.swing) { e.swing.t -= dt; if (e.swing.t <= 0) { const t = G.byId[e.swing.tid]; e.swing = null; if (t && t.alive && dist(e, t) - t.r <= e.r + 60) { dealDmg(G, e, t, D.dmg * (e.fix && e.fix.id === t.id ? e.fix.a.hitK : 1), { phys: 1, melee: 1 }); ev(G, { k: 'smash', t: t.id, u: e.id }) } } }
  if (e.stun > 0) return;
  let tg = pickTarget(G, e); if (!tg) { mobReset(G, e); return }
  if (e.fix) { e.fix.t -= dt; const f = G.byId[e.fix.id]; if (e.fix.t <= 0 || !f || !f.alive) { e.spd /= e.fix.a.spdK; e.fix = null } else tg = f }
  if (G.kind === 'field' && len2(e.x - e.hx, e.y - e.hy) > 620) { mobReset(G, e); return }
  if (G.big && !D.boss && len2(e.x - e.hx, e.y - e.hy) > 1100) { mobReset(G, e); return }      /* 团本大地图：小怪追远了回家 */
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
  if (z.side !== undefined) return escapeSide(G, u, z);      /* 一排连着的圈：往线的侧面躲（16_anim.js） */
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
  if (u.skill !== undefined) return skillIntr(G, u, I, e, fr);      /* 子：打断归一个人，他可能晚了、漏了（21_skill.js） */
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
  if (u.skill !== undefined && skillHold(G, u)) return;      /* 子：发呆的时候不出手（21_skill.js） */
  const ce = INTR_SK[u.cls] ? wantIntr(G, u) : null;
  if (ce) { const k = u.target; u.target = ce.id; castSk(G, u, INTR_SK[u.cls]); u.target = k }
  const near = r => { let n = 0; for (const f of foes) if (dist(u, f) - f.r <= r) n++; return n };
  { // 天赋学到的技能：条件到了就用
    const hurt = k => { let n = 0; for (const p of G.party) if (p.alive && p.hp < p.hpMax * k) n++; return n }, sd = hasBuff(tg, 'sunder', u.id), sl = hasBuff(tg, 'seal');
    const want = { w_reflect: () => u === G.tank && u.hp < u.hpMax * .7, w_cleave: () => !u.flags.sunder || (sd && sd.n >= 2) || tg.hp < tg.hpMax * .3, w_rage: () => tg.kind === 'boss' || foes.length > 1, pl_shield: () => u.hp < u.hpMax * .3,
      pl_dawn: () => hurt(.7) >= 2, pl_judge: () => !u.flags.seal || (sl && sl.n >= 3), h_pierce: () => still, h_bite: () => true, h_bomb: () => true, r_stab: () => (u.cp || 0) < 4, r_cloud: () => tg.hp > 900 * tg.pow, r_flurry: () => u.res < 45,
      p_bloom: () => hurt(.8) >= 2, p_bell: () => hurt(.45) >= 1, p_drain: () => tg.hp > 600 * tg.pow, m_pyro: () => still || u.hot, m_freeze: () => near(150) >= 2, m_chain: () => true };
    for (const id of u.sk) if (id && SK[id].tal && want[id] && want[id]() && castSk(G, u, id) === 'ok') { if (SK[id].gcd || SK[id].cast) return; break }
    if ((u.t2 || u.cls === 'priest' || u.cls === 'warrior') && tal2Bot(G, u, tg, foes, still, near, hurt)) return;      /* 天赋第二层以后学的、改了用法的技能，电脑怎么用（21_tal2.js） */
    if (u.flags.shcrit && dist(u, tg) - tg.r < 300) castSk(G, u, 'r_step');                                                  // 影袭：影步好了就用，换 4 秒必暴击
    if (u.flags.shatter && !hasBuff(tg, 'chill') && castSk(G, u, 'm_ice') === 'ok') return;                                   // 碎冰：先让目标挂着寒气
    if (u.cls === 'paladin' && roleOf(u) === 'heal' && still && hurt(.72) >= 1 && castSk(G, u, 'pl_light') === 'ok') return;
  }
  switch (u.cls) {
    case 'warrior': case 'paladin': {
      const W = u.cls === 'warrior';
      if (u === G.tank || G.party.length === 1) for (const f of foes) if (f.target !== u.id && !hasBuff(f, 'taunt') && G.t - f.combatT > .8 && !(G.tanks && G.tanks.indexOf(G.byId[f.target]) >= 0)) { const k = u.target; u.target = f.id; castSk(G, u, W ? 'w_taunt' : 'pl_taunt'); u.target = k; break }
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
      if (!hasBuff(tg, 'poison', u.id) && tg.hp > 500 * tg.pow && castSk(G, u, 'r_poison') === 'ok') return;
      if (((u.cp || 0) >= 4 || tg.hp < tg.hpMax * .08) && castSk(G, u, 'r_exec') === 'ok') return;
      castSk(G, u, 'r_cut');
    } break;
  }
}
function botAI(G, u, dt) {
  const ai = u.ai, C = CLS[u.cls]; u.mx = u.my = 0; if (u.dash || u.stun > 0) return;
  if (u.skill !== undefined && skillAI(G, u, dt)) return;      /* 子：发呆、开怪前乱跑、新来的人从入口跑进来（21_skill.js） */
  if (C.buff && !(G.pb[C.buff] > 30) && u.sk.indexOf(C.buff) >= 0 && !(u.cds[C.buff] > 0)) castSk(G, u, C.buff);
  const foes = []; let boss = null; for (const e of G.units) if (e.team === 1 && e.alive && e.combat) { foes.push(e); if (e.kind === 'boss') boss = e }
  if (G.big && !foes.length) { raidWalk(G, u, dt); return }      /* 团本大地图：不在打的时候跟着走、领队往前推 */
  if (!foes.length) {      // 开打前：坦克等一会儿去拉怪，其他人原地
    if (u === G.tank && !G.cleared && G.t - G.stageT > 2.2) { const e = nearestEnemy(G, u); if (e) { u.target = e.id; if (castSk(G, u, 'w_charge') !== 'ok') moveTo(u, e.x, e.y, e.r + u.r + 20) } }
    return;
  }
  if (G.kind === 'dungeon') { const md = mechDuty(G, u); if (md) { ai.goal = null; ai.dz = 0; if (md === 1 && u.cast) cancelCast(G, u); const t0 = G.byId[u.target]; botAct(G, u, t0 && t0.alive && t0.team === 1 ? t0 : foes[0], foes, md === 2); return } }
  let dz = null, dzT = 99; for (const z of G.zones) if (z.team === 0 && z.kind !== 'soak' && z.t < dzT && inZone(z, u.x, u.y, 16)) { dz = z; dzT = z.t }
  if (dz && !(u === G.tank && dz.kind === 'cone')) {
    if (!ai.dz) { ai.dz = 1; ai.react = .25 + G.rnd() * .4 + (G.rnd() < .05 ? .7 : 0) }
    if (u.skill !== undefined && ai.dz === 1) { ai.dz = 2; ai.react += skillReact(G, u) }      /* 子：反应慢的多站一会儿才走（21_skill.js） */
    ai.react -= dt;
    if (ai.react <= 0) { escapeZone(G, u, dz); ai.goal = null; if (u.cast) cancelCast(G, u); const t0 = G.byId[u.target]; botAct(G, u, t0 && t0.alive && t0.team === 1 ? t0 : foes[0], foes, false); return }
  } else ai.dz = 0;
  // 目标：会加血的怪 > 会读条的怪和召出来的小怪 > 别的 > 首领
  let tg = foes[0], bp = -1; for (const f of foes) { const p = f.prio || f.def.prio || (f.kind === 'boss' ? 0 : 1); if (p > bp) { bp = p; tg = f } }
  if (u === G.tank) tg = boss || tg;
  else if (tg.sumBy && G.t - (G.addsT || 0) < ai.addDelay) tg = boss || tg;
  if (G.kind === 'dungeon') tg = mech2Target(G, u, tg, foes) || tg;      // 第二个副本：该打哪只
  if (G.raid) tg = mech3Target(G, u, tg, foes) || tg;      /* 团本：该打哪只 */
  if (G.kind === 'dungeon') tg = mech4Target(G, u, tg, foes) || tg;      /* 第三个小副本：幻身时只打真身 */
  if (G.kind === 'dungeon') tg = mech5Target(G, u, tg, foes) || tg;      /* 第四个小副本：有大泡先打泡 */
  if (G.m7) tg = mech7Target(G, u, tg, foes) || tg;      /* 天倾墟：三祝的击杀顺序、相柳先砍头（23_mech7.js） */
  if (u.pick) { const pk = G.byId[u.pick]; if (pk && pk.alive && pk.team === 1 && pk.combat) tg = pk; else u.pick = 0 }      // 开着自动时玩家自己点了一个怪：先打它
  u.target = tg.id; const tk = G.tank, tt = tk && tk.alive ? G.byId[tk.target] : null, A = boss || (tt && tt.alive && tt.team === 1 ? tt : tg);
  if (u !== G.tank && G.t - G.pullT < .9) return;
  if (C.role === 'heal') { let low = null, lv = .8; for (const p of G.party) if (p.alive && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p } if (low && dist(u, low) > HEAL_RANGE - 20) { moveTo(u, low.x, low.y, 300); ai.goal = null; botAct(G, u, tg, foes, false); return } }
  let still = botPos(G, u, tg, A);
  if (u.skill !== undefined) still = skillPos(G, u, tg, A, still);      /* 子：站错地方（21_skill.js） */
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
    if (G.led) G.led.at(bf.by, bf.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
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
  if (G.led) G.led.at(u.id, 'auto');      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
  if (A.melee) { dealDmg(G, u, tg, A.dmg, { phys: 1, melee: 1 }); if (u.cls === 'warrior') gainRes(u, 8); ev(G, { k: 'swing', u: u.id, t: tg.id }) }
  else { addProj(G, u, tg, A.proj, 840, { dmg: A.dmg * u.pow, phys: A.proj === 'arrow' ? 1 : 0 }); ev(G, { k: 'shoot', u: u.id }) }
  if (u.cls === 'warrior' && u.res >= WAR_OVF.at && u.lv >= WAR_OVF.lv && roleOf(u) === 'dps' && tg.alive) warOverflow(G, u, tg);      /* 怒溢：输出战士怒气快满时，这一下普攻多耗怒、多砍一截（21_tal2.js） */
}
function tickG(G) {
  if (G.kind === 'arena') return arenaTick(G);                      // 竞技场：自己的一拍（22_arena.js）
  if (G.kind === 'bg') return bgTick(G);                            /* 战场：自己的一拍（23_bg.js） */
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
    if (G.led) G.led.at(p.s, p.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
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
      const bn = z.star ? hasBuff(u, 'burn') : null, k = (bn ? 1 + bn.n : 1) * dgAvK(G, u, z);      /* 前四个五人本：站在范围里的人挨得更重（24_cost.js） */
      dealDmg(G, src, u, z.dmg * k, { phys: z.phys, av: 1, raw: 1 }); if (z.star && u.alive) addBuff(u, 'burn', 30, { n: (bn ? bn.n : 0) + 1 }); if (z.stun && u.alive) u.stun = Math.max(u.stun, z.stun);
    }
    if (G.state !== 'play') break;
  }
  // 己方的持续区域（灼地、箭雨）：每半秒伤一次
  for (let i = G.fz.length - 1; i >= 0; i--) {
    const f = G.fz[i]; f.t -= dt; f.acc += dt; const src = G.byId[f.by];
    if (G.led) G.led.at(f.by, f.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    if (f.acc >= .5 && src) { f.acc -= .5; for (const e of G.units) if (e.team === 1 && e.alive && !e.reset && len2(e.x - f.x, e.y - f.y) - e.r <= f.r) dealDmg(G, src, e, f.dmg, { thr: f.thr, nocrit: 1 }) }
    if (f.t <= 0 || !src) G.fz.splice(i, 1);
  }
  for (let i = G.traps.length - 1; i >= 0; i--) {
    const tr = G.traps[i]; tr.t -= dt; let hit = null; const src = G.byId[tr.by];
    if (G.led) G.led.at(tr.by, tr.lsk || 'h_trap');      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    for (const e of G.units) if (e.team === 1 && e.alive && !e.reset && len2(e.x - tr.x, e.y - tr.y) - e.r <= tr.r) { hit = e; break }
    if (hit && src) { G.traps.splice(i, 1); ev(G, { k: 'trap', x: tr.x, y: tr.y, boom: tr.boom ? 1 : 0 }); dealDmg(G, src, hit, tr.dmg, { raw: 1 }); if (hit.alive && hit.kind === 'mob') addBuff(hit, 'root', tr.root); if (tr.boom) for (const e of G.units) if (e.team === 1 && e.alive && e !== hit && len2(e.x - tr.x, e.y - tr.y) - e.r <= 110) dealDmg(G, src, e, tr.boom, { raw: 1 }) }
    else if (tr.t <= 0) G.traps.splice(i, 1);
  }
  if (G.kind === 'dungeon') skillTick(G, dt);      /* 子：失误统计，只数数（21_skill.js） */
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
  if (DUNGEON[id].size > 5) return newRaid(ps, id, seed, opts);      /* 十人团本（首领的机制（三）一段） */
  const G = baseG('dungeon', seed, opts), DG = DUNGEON[id], role = ps.role || CLS[ps.cls].role, L = DG.lv; G.dg = DG; G.dgId = id; G.stageI = -1; G.hpT = dgTalK(id); G.dmgT = dgTalD(id);
  const dps = ['mage', 'hunter', 'rogue'].filter(c => c !== ps.cls), bs = c => botSheet(c, L, ps.fac);
  const order = role === 'tank' ? [ps, bs('priest'), bs('mage'), bs('hunter'), bs('rogue')] : role === 'heal' ? [bs('warrior'), ps, bs('mage'), bs('hunter'), bs('rogue')] : [bs('warrior'), bs('priest'), ps, bs(dps[0]), bs(dps[1])];
  let si = 0;
  for (const s of order) { const u = mkHero(G, s, 0, 0, s === ps), r = roleOf(u), A = CLS[u.cls].auto; if (r === 'tank' && !G.tank) G.tank = u; u.ai.slot = r === 'heal' ? 0 : A && A.melee ? .4 : [.85, -.85, .45][si++ % 3] }
  nextStage(G); return G;
}
function nextStage(G) {
  G.stageI++; const S = G.dg.stages[G.stageI]; G.stage = S; G.bounds = S.room === 'seal' ? { t: 'c', r: 500 } : { t: 'r', w: S.w || 1160, h: S.h || 800 };
  G.pillars = (S.pillars || []).map(q => ({ x: q[0], y: q[1], r: 26, t: 0 })); G.pads = (S.pads || []).map((q, i) => ({ i, x: q[0], y: q[1], r: 38, on: 0, dur: 1, p: 0, need: 2, by: 0, me: 0 })); G.beam = null;
  for (let i = G.units.length - 1; i >= 0; i--) { const u = G.units[i]; if (u.team === 1) { G.units.splice(i, 1); delete G.byId[u.id] } }
  G.zones.length = G.proj.length = G.fz.length = G.traps.length = 0; G.pull = false; G.cleared = false; G.boss = null; G.intr = null; G.state = 'play'; G.stageT = G.t; G.calm = 9;
  const sy = S.room === 'seal' ? 250 : 230, pos = G.party.length > 5 ? G.party.map((u, i) => [-240 + (i % 5) * 120, sy - 40 + Math.floor(i / 5) * 80]) : [[0, sy - 40], [-55, sy + 70], [75, sy + 80], [-150, sy + 50], [150, sy + 20]];
  G.party.forEach((u, i) => { u.alive = true; u.hp = u.hpMax; u.res = CLS[u.cls].res.n === '怒气' ? 0 : u.resMax; u.x = u.px = pos[i][0]; u.y = u.py = pos[i][1]; u.face = -PI / 2; u.buffs.length = 0; u.shield = 0; u.cast = null; u.act = ''; u.target = 0; u.dash = null; u.stun = 0; u.ai.goal = null; u.ai.dz = 0; u.mx = u.my = 0 });
  for (const [m, x, y] of S.mobs) { const e = mkMob(G, m, G.dg.lv, x, y, { hpK: S.hpK || 1, dmgK: S.dmgK || 1 }); if (e.kind === 'boss') G.boss = e }
  mech2Stage(G);
  if (G.raid) mech3Stage(G);
  mech4Stage(G);      /* 第三个小副本 */
  mech5Stage(G);      /* 第四个小副本 */
  mech6Stage(G);      /* 第五个小副本 */
  ev(G, { k: 'stage', i: G.stageI });
}
function retryStage(G) { if (G.big) return raidRespawn(G); G.stageI--; nextStage(G) }
function dungeonTick(G, dt) {
  if (G.big) return raidMapTick(G, dt);      /* 团本大地图 */
  if (G.cleared || !G.pull) return;
  for (const u of G.units) if (u.team === 1 && u.alive) return;
  G.cleared = true; G.zones.length = 0; const last = G.stageI >= G.dg.stages.length - 1;
  for (const u of G.party) if (!u.alive) { u.alive = true; u.hp = Math.round(u.hpMax * .5); u.act = ''; u.buffs.length = 0 }
  ev(G, { k: 'clear', i: G.stageI, boss: G.stage.boss || '', last: last ? 1 : 0 });
  if (last) { G.result = 'win'; G.state = 'ending'; G.endIn = 2.8 }
}
/* 局面指纹：两边对一下就知道算得一不一样 */
function fightHash(G) { let h = G.tick | 0; const mix = v => { h = (Math.imul(h ^ (v | 0), 0x9E3779B1) + 0x7F4A7C15) | 0 }; for (const u of G.units) { mix(u.hp); mix(Math.floor(u.x * 64)); mix(Math.floor(u.y * 64)); mix(Math.floor(u.res * 16)) } return h >>> 0 }
/* ---------- 首领的机制（三）：第一个十人团本「幽都狱」 ----------
   十个人：两个坦克（G.tanks）、两个治疗（G.heals，ai.heal 是 'tank' 专管坦克或 'raid' 管全团）、六个输出。G.tank 一直是「现在拉着首领的那个」，换坦以后跟着换。
   换坦叠层（碎骨）、全员分散（凶顽）、全团掉血（震狱、饥饿）、两组分摊（噬义）、移动的旋风（风旋）、转阶段（腾空、饥饿）、两个治疗分工（噬心）、全团集合分摊（坍缩）、四块地轮流起火（乱舞）、往嘴里吸（吞噬）、吞掉主坦（吞坦）。
   写法跟（二）一样：mech3Abil 出招、mech3CastDone 读条读完、mech3Tick 每拍结算、mech3Duty 电脑（和开着自动的玩家）该去哪、mech3Target 该打谁。状态都在 G.r3 里，进关时 mech3Stage 清掉。
   随机数只在团本里调 G.rnd()，五人本的指纹不受影响。 */
const RAID_SLOT = { melee: [.45, -.45, .9, -.9], range: [.85, -.85, .45, -.45, 1.25, -1.25, .15, -.15] };
function raidSheet(cls, lv, fac, k) { const s = botSheet(cls, lv, fac, RAID_NAME[cls][k % 2]); s.name = RAID_NAME[cls][k % 2]; s.race = (RAID_RACE[fac] || RAID_RACE.seal)[cls][k % 2]; return s }
/* 十人队伍：按玩家的位置补齐两坦（战士 + 圣骑士）、两治疗（牧师）、六输出（法师、猎人、刺客各两个，玩家占掉自己那一个） */
function newRaid(ps, id, seed, opts) {
  const G = baseG('dungeon', seed, opts), DG = DUNGEON[id], role = ps.role || CLS[ps.cls].role, L = DG.lv, cnt = {}; G.dg = DG; G.dgId = id; G.raid = 1; G.hpT = dgTalK(id); G.dmgT = dgTalD(id);
  cnt[ps.cls] = 1; const bs = c => { cnt[c] = (cnt[c] || 0) + 1; return raidSheet(c, L, ps.fac, cnt[c] - 1) };
  const tanks = role === 'tank' ? [ps, bs(ps.cls === 'warrior' ? 'paladin' : 'warrior')] : [bs('warrior'), bs('paladin')];
  const heals = role === 'heal' ? [ps, bs('priest')] : [bs('priest'), bs('priest')];
  const pool = ['mage', 'hunter', 'rogue', 'mage', 'hunter', 'rogue']; if (role === 'dps') { const i = pool.indexOf(ps.cls); pool.splice(i >= 0 ? i : pool.length - 1, 1) }
  const dps = (role === 'dps' ? [ps] : []).concat(pool.map(bs));
  G.tanks = []; G.heals = []; let mi = 0, ri = 0;
  for (const s of tanks.concat(heals, dps)) {
    const u = mkHero(G, s, 0, 0, s === ps), r = roleOf(u), A = CLS[u.cls].auto;
    if (r === 'tank') G.tanks.push(u); else if (r === 'heal') { u.ai.heal = G.heals.length ? 'raid' : 'tank'; G.heals.push(u) }
    u.ai.slot = r === 'tank' ? 0 : A && A.melee ? RAID_SLOT.melee[mi++ % 4] : RAID_SLOT.range[ri++ % 8];
  }
  if (DG.map) { raidMapInit(G, DG, opts); return G }      /* 大地图团本（21_raidmap.js） */
  G.tank = G.tanks[0]; G.stageI = Math.max(0, (opts && opts.from) || 0) - 1; nextStage(G); return G;
}
const isTank = (G, u) => !!G.tanks && G.tanks.indexOf(u) >= 0;
function mech3Stage(G) {
  G.r3 = { spread: null, splits: [], splitG: {}, gales: [], quake: null, eat: null, gather: null, dance: null, inhale: null, swal: null, hunger: null, swap: null, tauntMe: 0, hold: 0 };
  G.tank = G.tanks.find(u => u.alive) || G.tanks[0]; for (const u of G.party) { u.swal = 0; u.habs = 0; u.ai.tq = 0 }
  ydStage(G);      /* 幽都狱第二步（23_raid2.js） */
}
function mech3Reset(G, e) { const R = G.r3; if (!R) return; for (const u of G.party) { if (u.swal > 0) { u.swal = 0; u.stun = 0 } u.habs = 0 } mech3Stage(G); e.fly = null; ydReset(G, e) }
/* 点 n 个人（不点两个坦克、不点被吞的）；隔一次必点玩家一次 */
function pickMarks3(G, e, n, key) {
  const P = G.player, pool = G.party.filter(p => p.alive && !isTank(G, p) && !(p.swal > 0)); n = Math.min(n, pool.length); e[key] = (e[key] || 0) + 1;
  for (let i = 0; i < n; i++) { const j = i + Math.floor(G.rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t }
  if (e[key] % 2 === 1 && P.alive && !isTank(G, P) && pool.indexOf(P) >= n) pool[0] = P;
  pool.length = n; return pool;
}
/* 噬心：治疗先被吃掉（算在治疗的人头上），吃满了才真的加上 */
function habsEat(G, src, tg, amt, raw) {
  const h = raw ? amt : amt * (src ? src.pow : 1), a = Math.min(tg.habs, h); tg.habs -= a; if (src) src.heal += Math.round(a);
  if (tg.habs <= 0) { tg.habs = 0; ev(G, { k: 'habsOff', t: tg.id }) }
  return a >= h ? 0 : raw ? h - a : (h - a) / src.pow;
}
const raidHit = (G, src, p, pct) => dealDmg(G, src, p, p.hpMax * pct, { raw: 1 });
const liveP = G => G.party.filter(p => p.alive && !(p.swal > 0));
function mech3Abil(G, e, ab, tg) {
  if (!G.raid || !G.r3) return false;
  const a = ab.a, K = e.pow * e.dmgK, R = G.r3, busy = !(G.yd && G.yd.force) && (!!(R.spread || R.splits.length || R.gather || R.dance || R.quake || R.eat || R.inhale || R.swal || e.fly) || ydBusy(G));
  if (a.ph && a.ph.indexOf(e.ph3 || 1) < 0) return false;      /* 饕餮：这一招只在 ph 写的几个阶段用 */
  const go = (act, o) => { e.act = act; e.actT = 0; e.actId = a.k; e.swing = null; ev(G, Object.assign({ k: a.k, u: e.id, n: a.n }, o || {})); if (a.with) ydForce(G, e, a.with); return true };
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
        const sx = t.x + dcos(an) * L, sy = t.y + dsin(an) * L, dx = t.x - sx, dy = t.y - sy, l = len2(dx, dy) || 1; R.gales.push({ x: sx, y: sy, px: sx, py: sy, dx: dx / l, dy: dy / l, r: a.r, spd: a.spd, warm: a.warm + i * .35, life: 9, pct: a.pct * e.dmgK, push: a.push, hit: {}, s: e.id });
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
  if (c.id === 'gnaw') { const t = G.byId[c.tid]; if (t && t.alive && dist(e, t) - t.r <= e.r + 70) { const b = hasBuff(t, 'gnaw'), n = b ? b.n : 0; e.act = 'atk'; e.actT = 0; dealDmg(G, e, t, a.dmg * (1 + a.stk * n), { phys: 1, melee: 1 }); if (t.alive) addBuff(t, 'gnaw', a.dur, { n: n + 1 }); ev(G, { k: 'gnawHit', u: e.id, t: t.id, n: n + 1 }) } }
  else if (c.id === 'quake3') { R.quake = { left: a.cnt, acc: 1, pct: a.pct * e.dmgK, s: e.id }; e.act = 'spin'; e.actT = 0 }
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
function danceSpot(G, u, D) {
  const tank = u === G.tank, mel = !tank && CLS[u.cls].auto && CLS[u.cls].auto.melee, base = D.q * PI / 2, off = clamp(u.ai.slot || 0, -.5, .5) * .6, g = { x: 0, y: 0, r: u.r };
  for (const d of tank ? [150, 110, 80] : mel ? [115, 90, 70] : [215, 160, 110, 80]) { const an = base + (tank ? 0 : off); g.x = D.x + dcos(an) * d; g.y = D.y + dsin(an) * d; clampB(G, g); if (danceIn(D, g.x, g.y) && Math.abs(angDiff(base, datan2(g.y - D.y, g.x - D.x))) < PI / 4 - .12) return g }
  return g;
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
  { let me = 0; if (P.alive && isTank(G, P) && !(P.swal > 0) && (!G.auto || G.manual) && B && B.alive && B.combat && !B.fly && B.target !== P.id) { const tt = G.byId[B.target]; me = (R.swap && R.swap.by === P.id) || (R.swal && R.swal.by === P.id) || (tt && tt.alive && !isTank(G, tt)) ? 1 : 0 } if (me && !R.tauntMe) ev(G, { k: 'tauntMe', why: R.swal ? 'swal' : R.swap ? 'swap' : 'loose' }); R.tauntMe = me }
  const S = R.spread; if (S) { const src = G.byId[S.s]; if (!src || !src.alive) R.spread = null; else if ((S.t -= dt) <= 0) {      // 凶顽：圈里每多一个别人，多挨一下
    R.spread = null; const ps = liveP(G); let bad = 0; for (const u of ps) { let n = 0; for (const v of ps) if (v !== u && len2(v.x - u.x, v.y - u.y) <= S.r) n++; if (n) bad++; raidHit(G, src, u, S.self + S.pct * n) } ev(G, { k: 'spreadBoom', u: S.s, bad }) } }
  const Q = R.quake; if (Q) { const src = G.byId[Q.s]; if (!src || !src.alive || G.state !== 'play') R.quake = null; else if ((Q.acc += dt) >= 1) { Q.acc -= 1; Q.left--; src.act = 'spin'; src.actT = 0; src.actId = 'quake3'; ev(G, { k: 'quakeHit', u: Q.s }); for (const p of liveP(G)) raidHit(G, src, p, Q.pct); if (Q.left <= 0) R.quake = null } }
  if (R.splits.length) { const m0 = R.splits[0]; if ((m0.t -= dt) <= 0) {      // 噬义：两个圈一起结算
    const src = G.byId[m0.s]; for (const m of R.splits) { const u = G.byId[m.id]; if (!u || !u.alive || !src) continue; const ins = liveP(G).filter(p => len2(p.x - u.x, p.y - u.y) <= m.r); ev(G, { k: 'splitBoom', u: u.id, n: ins.length, need: m.need, x: u.x, y: u.y, r: m.r }); for (const p of ins) raidHit(G, src, p, Math.min(m.cap, m.tot / ins.length) * src.dmgK) }
    R.splits = []; R.splitG = {} } else for (const m of R.splits) m.t = m0.t }
  for (let i = R.gales.length - 1; i >= 0; i--) {      // 风旋：先停在墙边亮路线，然后一直刮过去
    const w = R.gales[i], src = G.byId[w.s]; w.px = w.x; w.py = w.y; if (!src || !src.alive) { R.gales.splice(i, 1); continue }
    if (w.warm > 0) { w.warm -= dt; continue } w.x += w.dx * w.spd * dt; w.y += w.dy * w.spd * dt; w.life -= dt;
    if (w.life <= 0 || !inBox(fightBox(G), w.x, w.y, -w.r)) { R.gales.splice(i, 1); continue }
    for (const p of liveP(G)) if (!w.hit[p.id] && len2(p.x - w.x, p.y - w.y) <= w.r + p.r) { w.hit[p.id] = 1; const sg = (-(p.x - w.x) * w.dy + (p.y - w.y) * w.dx) >= 0 ? 1 : -1; p.x += -w.dy * sg * w.push + w.dx * 30; p.y += w.dx * sg * w.push + w.dy * 30; clampB(G, p); cancelCast(G, p); ev(G, { k: 'galeHit', t: p.id }); raidHit(G, src, p, w.pct) }
  }
  const E = R.eat; if (E) { const u = G.byId[E.id], src = G.byId[E.s];      // 噬心：吃治疗的盾；全团每隔一会儿掉血；时间到没吃满的变成伤害
    if (!src || !src.alive || !u || !u.alive) { if (u) u.habs = 0; R.eat = null }
    else { E.t -= dt; E.acc += dt; if (E.acc >= E.gap) { E.acc -= E.gap; ev(G, { k: 'songHit', u: E.s }); for (const p of liveP(G)) raidHit(G, src, p, E.raid) }
      if (E.t <= 0 || u.habs <= 0) { const left = u.habs; u.habs = 0; R.eat = null; ev(G, { k: 'eatEnd', t: u.id, left: Math.round(left / u.hpMax * 100) }); if (left > 0) dealDmg(G, src, u, left, { raw: 1 }) } } }
  const Ga = R.gather; if (Ga) { const u = G.byId[Ga.id], src = G.byId[Ga.s]; if (!u || !u.alive || !src || !src.alive) R.gather = null; else if ((Ga.t -= dt) <= 0) {      // 坍缩：圈里的人平分
    R.gather = null; const ins = liveP(G).filter(p => len2(p.x - u.x, p.y - u.y) <= Ga.r); ev(G, { k: 'gatherBoom', u: u.id, n: ins.length, x: u.x, y: u.y, r: Ga.r }); for (const p of ins) raidHit(G, src, p, Math.min(Ga.cap, Ga.tot / ins.length) * src.dmgK) } }
  const Da = R.dance; if (Da) { const src = G.byId[Da.s]; if (!src || !src.alive) R.dance = null; else if ((Da.w -= dt) <= 0) {      // 乱舞：一拍——不在安全那块的都挨
    let n = 0; for (const p of liveP(G)) if (!danceIn(Da, p.x, p.y)) { n++; ev(G, { k: 'danceHit', t: p.id }); raidHit(G, src, p, Da.pct) } src.act = 'spin'; src.actT = 0; ev(G, { k: 'danceBeat', u: Da.s, i: Da.beat, n, x: Da.x, y: Da.y, q: Da.q });
    if (++Da.beat > Da.beats) R.dance = null; else { Da.q = (Da.q + Da.dir + 4) % 4; Da.w = Da.wd = Da.gap } } }
  const I = R.inhale; if (I) { const e = G.byId[I.s];      // 吞噬：把人往嘴里拽；嘴边一圈每秒咬一口
    if (!e || !e.alive || !e.bc || e.bc.id !== 'inhale') R.inhale = null;
    else if (e.bc.t > I.a.warn) { const ps = liveP(G); for (const p of ps) { const dx = e.x - p.x, dy = e.y - p.y, d = len2(dx, dy); if (d > e.r + p.r + 4) { const st = Math.min(d - e.r - p.r - 4, I.a.pull * dt); p.x += dx / d * st; p.y += dy / d * st; clampB(G, p) } }
      if ((I.acc += dt) >= 1) { I.acc -= 1; for (const p of ps) if (dist(e, p) - p.r <= e.r + I.a.r) { ev(G, { k: 'inhaleHit', t: p.id }); raidHit(G, e, p, I.pct) } } } }
  const W = R.swal; if (W) { const u = G.byId[W.id], e = G.byId[W.s];      // 吞坦：在肚子里每秒掉血；时间到（或者它死了）吐出来
    if (!u || !u.alive) R.swal = null;
    else if (!e || !e.alive || (W.t -= dt) <= 0) { R.swal = null; u.swal = 0; u.stun = .6; const an = e ? e.face : -PI / 2; if (e) { u.x = e.x + dcos(an) * (e.r + u.r + 40); u.y = e.y + dsin(an) * (e.r + u.r + 40) } clampB(G, u); u.px = u.x; u.py = u.y; if (e) { e.act = 'shoot'; e.actT = 0; e.actId = 'spit' } ev(G, { k: 'spit', t: u.id }) }
    else { u.swal = W.t; u.x = e.x; u.y = e.y; u.stun = Math.max(u.stun, .1); if ((W.acc += dt) >= 1) { W.acc -= 1; dealDmg(G, e, u, u.hpMax * W.pct, { raw: 1, swal: 1 }) } } }
  for (const u of G.party) if (u.alive) { const b = hasBuff(u, 'dot'); if (b && b.fei && !b.sp && b.t <= TICK * 1.5) { b.sp = 1; plagueSpread(G, u, b) } }      // 疫气：没人驱散，到点传给旁边两个人
  const Hg = R.hunger; if (Hg) { const src = G.byId[Hg.s]; if (!src || !src.alive || G.state !== 'play') R.hunger = null; else if ((Hg.acc += dt) >= Hg.a.gap) {      // 饥饿：越来越疼
    Hg.acc -= Hg.a.gap; const p = Math.min(Hg.a.max, Hg.a.pct + Hg.a.ramp * Hg.n++) * src.dmgK; ev(G, { k: 'hungerHit', u: Hg.s, p: Math.round(p * 1000) / 10 }); for (const q of liveP(G)) raidHit(G, src, q, p) } }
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
    if (tt && tt.alive && !isTank(G, tt) && !hasBuff(B, 'taunt')) { if (!u.ai.tq) u.ai.tq = G.t + .5 + G.rnd() * .6; if (G.t >= u.ai.tq) need = true } else u.ai.tq = 0;
    if (need) { u.target = B.id; if (dist(u, B) - B.r > 320) { moveTo(u, B.x, B.y, B.r + 40); return 1 } if (castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt') === 'ok') { u.ai.tq = 0; ev(G, { k: 'taunt3', u: u.id }) } }
  }
  { const dy = ydDuty(G, u); if (dy) return dy }      /* 幽都狱第二步：振翅、四目、自号、焚风、双首齐啄、喷泥、拖出泥潭、去喝泉水（23_raid2.js） */
  // 躲旋风：看它的路线会不会扫到我
  for (const w of R.gales) { const al = (u.x - w.x) * w.dx + (u.y - w.y) * w.dy, pe = -(u.x - w.x) * w.dy + (u.y - w.y) * w.dx, lim = w.r + u.r + 26;
    if (al > -lim && Math.abs(pe) < lim && al / w.spd + Math.max(0, w.warm) < 2.6) { let sg = pe >= 0 ? 1 : -1; if (!inBox(fightBox(G), u.x - w.dy * sg * 70, u.y + w.dx * sg * 70, 20)) sg = -sg; dutyHold(u); u.mx = -w.dy * sg; u.my = w.dx * sg; return 1 } }
  const I = R.inhale; if (I) { const e = G.byId[I.s]; if (e && e.alive) { const dx = u.x - e.x, dy = u.y - e.y, d = len2(dx, dy) || 1; if (d < e.r + I.a.r + u.r + 90) { dutyHold(u); u.mx = dx / d; u.my = dy / d; return 1 } u.target = e.id; return dutyStand(G, u) } }
  const D = R.dance; if (D) { const g = danceSpot(G, u, D); if (len2(g.x - u.x, g.y - u.y) > 14) { dutyHold(u); moveTo(u, g.x, g.y, 8); return 1 } return dutyStand(G, u) }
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
      if (len2(g.x - u.x, g.y - u.y) > 22) { moveTo(u, g.x, g.y, 8); return 1 } return dutyStand(G, u);
    }
  }
  return 0;
}
/* 疫气（蜚）：驱散后那人脚下冒一圈疫云，过一会儿炸——走开；没驱散到点传给离他最近的两个人 */
function plagueBurst(G, u, b) { const e = G.byId[b.fei], a = b.a; if (!e || !e.alive) return; addZone(G, { kind: 'circle', x: u.x, y: u.y, r: a.r, t: a.delay, dmg: a.bdmg * e.pow * e.dmgK, s: e.id, n: '疫云' }); ev(G, { k: 'plagueBurst', t: u.id, x: u.x, y: u.y, r: a.r }) }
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
