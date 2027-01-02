/* ================= 战斗内核：固定节拍，不碰画面，不碰存档 =================
   一秒 30 拍。同一个种子、同样的操作，算出来的结果一位不差（随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2）。
   野外（field）和副本（dungeon）是同一套：单位、技能、仇恨、地上的范围、怪的招式、电脑队友。
   经验、掉落、任务这些不在这里算：内核只往 G.ev 里报事件（kill、clear……），外面拿去结算、放特效。 */
const TICK = 1 / 30;
/* @include gear/repair.js */
/* 各挂各的减益：同一个怪身上，玩家和电脑队友（1.0.2 起也点天赋）的毒、流血、灼痕、灼魂、炎爆灼烧、破甲……各算各的，不互相顶掉（以前后挂的把先挂的整个顶掉，层数、主人都换了）。
   带 by 加上去的这几种按「种类 + 谁挂的」找；hasBuff 不写 by 还是找第一个（谁的都算），写了 by 只找那个人的 */
const OWN_BUFF = { w_tear: 1, w_deep: 1, poison: 1, bleed: 1, sear: 1, drain: 1, pyro: 1, sunder: 1, seal: 1, t_burn: 1, t_sprout: 1, khIgnite: 1, wl_rot: 1, wl_pain: 1, wl_soul: 1, wl_husk: 1 };
function hasBuff(u, id, by) { for (const b of u.buffs) if (b.id === id && (by === undefined || b.by === by)) return b; return null }
// 双生石翼跟首领一样不吃定身和减速，不然队友会把它冻在石躯旁边。
function addBuff(u, id, t, o) { if (u.khFirm && (id === 'root' || id === 'slow')) return { id, t: 0 }; let b = OWN_BUFF[id] && o && o.by !== undefined ? hasBuff(u, id, o.by) : hasBuff(u, id); if (id==='hot' && b?.khRain) {
    if (b.t>0 && o?.hps<b.hps) return b;
    b.khRain=false;
  }
  if (!b) { b = { id, t }; u.buffs.push(b) } b.t = t; if (o) Object.assign(b, o); return b }
function rmBuff(u, id, by) { const i = u.buffs.findIndex(b => b.id === id && (by === undefined || b.by === by)); if (i >= 0) u.buffs.splice(i, 1) }
function dist(a, b) { return len2(a.x - b.x, a.y - b.y) }
function ev(G, o) {
  if (!G.opts.noev) G.ev.push(o);
  if(o.k==='wipe')khOrReset(G);
  if(o.k==='wipe'){khSuReset(G);khLegendReset(G)}
  if (o.k==='sk'&&G.player?.flags?.khLegend&&o.u===G.player.id)khLegendAct(G,G.player,o.id,G.byId[o.t]);
  if (o.k==='sk'||o.k==='finish'||o.k==='t2') {
    const who=G.byId?.[o.u];
    if(who?.flags?.khSu2||who?.flags?.khSu4||who?.flags?.khSu6)khSuAct(G,who,o);
  }      /* 团本套装（combat/suits.js） */
  if (G.khDuty && o.k !== 'khDuty' && o.k !== 'dmg' && o.k !== 'heal') khDutyEvent(G, o);
}
function addThreat(e, u, v) { e.threat[u.id] = (e.threat[u.id] || 0) + v }
function gainRes(u, v) { u.res = Math.min(u.resMax, u.res + v) }
function clampB(G, u) {
  if(G.tw)return twClamp(G,u);
  if(G.stage?.fork)ksStarClamp(G,u);
  if (G.five && u.team === 0) return khFiveClamp(G, u);
  const B = G.bounds;
  if (B.t === 'm') { clampMap(G, u); return }      /* 团本大地图（21_raidmap.js） */
  if (B.t === 'c') { const d = len2(u.x, u.y), lim = B.r - u.r; if (d > lim) { u.x *= lim / d; u.y *= lim / d } }
  else { const hw = B.w / 2 - u.r, hh = B.h / 2 - u.r; if (u.x < -hw) u.x = -hw; else if (u.x > hw) u.x = hw; if (u.y < -hh) u.y = -hh; else if (u.y > hh) u.y = hh }
}
function baseG(kind, seed, opts) {
  return { kind, tick: 0, t: 0, seed: seed >>> 0, rnd: mkRng(seed), units: [], byId: {}, party: [], proj: [], zones: [], fz: [], traps: [], ev: [], nid: 1, state: 'play', result: '', endIn: 0, opts: opts || {}, auto: !!(opts && opts.auto),
    input: { mx: 0, my: 0, press: [], hold: Array(SK_SLOTS).fill(0), target: 0, ftarget: -1, cycle: 0, pot: 0 }, bounds: { t: 'c', r: 500 }, pull: false, pullT: 0, castN: 0, intr: null, boss: null, tank: null, calm: 9, respawn: [], cleared: false, pillars: [], pads: [], beam: null, pb: {}, pbT: 0, stageT: 0,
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
  u.sec=ps.sec||null;
  if(G.raid)u.khRaidId=G.dgId;
  if(u.kind==='bot' && !G.raid && !u.khFive && G.kind==='dungeon' && u.lv>=3){
    u.sk[SK_SLOTS]=khBurstId(u,ps.tree??SK[ps.sk[SK_SLOTS]]?.ti??0);
  }
  const C = CLS[u.cls]; u.role = ps.role || C.role; u.thr = (u.role === 'tank' ? C.thr : 1) * (1 + (ps.thrK || 0)); u.dmgP = ps.dmgP || 1; u.healP = ps.healP || 1;
  if (ps.pet) { if (!u.pet) u.pet = { x: u.x - 30, y: u.y + 20, px: u.x - 30, py: u.y + 20, t: 1, tid: 0, face: 0, act: '', actT: 9, walk: 0, mv: 0 }; u.pet.k = ps.pet } else u.pet = null;
  if (u.cls === 'warlock') khWlInit(G, u);      /* 术士的七魄、生魂和异兽（combat/warlock.js） */
  tal2Init(G, u, ps);      /* 天赋第二层以后的（21_tal2.js）：有没有点、状态 */
}
const roleOf = u => u.role || CLS[u.cls].role;
function addStk(u, id, max, dur) { if (!u.stk || u.stk.id !== id) u.stk = { id, n: 0, t: dur }; u.stk.n = Math.min(max, u.stk.n + 1); u.stk.t = dur }
function behind(src, tg) {
  // 黑龙与固定部件无法绕背，正被它盯住的人仍按正面判定。
  if(tg.mob==='nt_dragon'||tg.ntDragonPart)return tg.target!==src.id;
  return dcos(tg.face) * (src.x - tg.x) + dsin(tg.face) * (src.y - tg.y) < 0 }
const hasteK = u => (u.bpHaste>0?1/u.bpHaste:1) * (u.cls==='warrior' && hasBuff(u,'khFrenzy') ? .8 : 1) * (hasBuff(u, 'berserk') ? .7 : 1) * (u.stk && u.stk.id === 'fury' ? 1 - .04 * Math.min(5, u.stk.n) : 1);      /* 血怒加攻速只算前 5 层（饕血叠上去的只加伤害） */
// 急速：装备绿字、破晓药水、夔牛战鼓合成一个数，平砍、读条、公共冷却、抽魂、诅咒、异兽都按它走（2027-01-02 修，以前药和鼓只加快平砍）。
// 战鼓是全队的增益，打着的时候敲：加多少、多久、隔多久再敲（用户 2027-01-02：开爆发用，不敲也能过）。
const KH_DRUM={haste:.25,sec:30,rest:600};
const khPace=(G,u)=>(u.sec?.speed||1)/(1+(hasBuff(u,'khDrum')?KH_DRUM.haste:0)+(typeof khCraftBonus==='function'?khCraftBonus(G,u,'haste'):0));
/* 英雄打怪的伤害倍率：天赋的位置加成、破甲、审判、血怒、充能、背袭、同猎 */
function heroMul(G, src, tg, o) {
  let k = src.dmgP || 1;
  if(tg.mob&&typeof khCraftBonus==='function'){
    k*=1+khCraftBonus(G,src,'power');
    if((src===G.player||src.khMeal)&&!o.khEcho){
      if(o.khAuto)k*=1+khCraftBonus(G,src,'auto');
      if(tg.hp<tg.hpMax*.2)k*=1+khCraftBonus(G,src,'execute');
      if(o.melee&&behind(src,tg))k*=1+khCraftBonus(G,src,'back');
      if(!o.melee&&!src.moving&&src.khCraftStill>=3)k*=1+khCraftBonus(G,src,'still')
    }
  }
  if(src.cls==='warrior')k*=khWarBossMul(G,src,tg,o);
  if (G.kind === 'field' && roleOf(src) !== 'dps') k *= 1.8;
  if(src.flags?.khBranch && (src===G.player||khPartyUnit(G,src)))k*=khSpecScale(G,src,'dmg')*khIceMul(G,src,o,tg); if(src.sec)k*=khAttackMultiplier(src,tg,o); const f = src.flags || {};
  // 破阵的部分重斩、普攻伤害转给双流血。与主修系数一样从 15 级逐步过渡。
  if((src===G.player||khPartyUnit(G,src))&&src.cls==='warrior'&&f.khBranch===2&&f.khInvest>=5&&(o.khFrom==='w_slash'||o.khAuto))
    k*=1-.30*clamp((src.lv-15)/25,0,1);
  const sd = hasBuff(tg, 'sunder', src.id); if (sd) k *= 1 + .05 * sd.n;
  if (hasBuff(tg, 'judged')) k *= 1.08;
  if (src.stk) k *= src.stk.id === 'fury' ? 1 + .04 * src.stk.n : src.stk.id === 'charge' ? 1 + .05 * src.stk.n : 1;
  if (f.backstab && o.melee && behind(src, tg)) k *= 1.15;
  if (f.pack && src.pet && src.pet.tid === tg.id) k *= 1.06;
  if (src.t2) k *= tal2Mul(G, src, tg, o);      /* 天赋第二层以后的伤害加成（21_tal2.js） */
  if (src.flags?.khSu2||src.khSu) k *= khSuMul(G,src,tg,o);      /* 团本套装（combat/suits.js） */
  return khBurstKey(G,src) ? k*khBurstMul(G,src,tg,o) : k;
}
let KH_SHATTER=.15;
const khShadowCrit = f => (f.shcrit ? .6 : 0) + .05 * (f.t_shadowcrit || 0);
function critChance(G, src, tg, o) {
  const bk=khBurstKey(G,src);
  if ((bk==='m_winter' && o.khFrom==='m_ice') || o.crit || o.khFrom==='m_shatter' || (o.khFrom==='m_bolt' && khArcKindled(G,src))) return 2; const f = src.flags || {};
  const c2 = src.t2 ? tal2Crit(G, src, tg, o) : 0; if (c2 >= 2) return 2;      /* 天赋第二层以后的暴击（21_tal2.js） */
  const cor=khOrHas(src)?khOrFold(G,src,'crit',0,tg,o,khOrSkill(G,src,o)):0;      /* 橙装给的暴击率 */
  return cor + c2 + src.crit + (typeof khCraftBonus==='function'?khCraftBonus(G,src,'crit'):0) + (src.flags?.khSu2||src.khSu?khV2Crit(G,src,tg,o):0) + (hasBuff(src, 'shcrit') ? khShadowCrit(f) : 0) + (bk==='w_riot' ? .25 : 0) + (G.pb.m_wit > 0 ? .03 : 0) + (hasBuff(src, 'berserk') ? .3 : 0) + (f.shatter && (hasBuff(tg, 'chill') || hasBuff(tg, 'slow') || hasBuff(tg, 'root')) ? (f.khBranch===2||o.khFrom==='m_ice'||o.khFrom==='m_shatter'||o.khFrom==='m_frostbolt'||khPvpG(G)?.4:KH_SHATTER) : 0);
}
// 满级装备、冷血和残影可能让影步期间的暴击率超过 100%。只转化面板和影步的溢出，不计必暴标记。
function khShadowOverflow(G,u) {
  if (u.cls!=='rogue' || !hasBuff(u,'shcrit')) return 0;
  return clamp(u.crit + khShadowCrit(u.flags) + (G.pb.m_wit>0?.03:0) - 1,0,.2);
}
/* 契兽：跟着主人，咬主人的目标；不会挨打，伤害算主人的 */
function petTick(G, u, dt) {
  const p = u.pet; p.px = p.x; p.py = p.y; p.actT += dt;
  const tg = G.byId[u.target], on = tg && tg.alive && tg.team === 1 && !tg.reset && !khSaddled(G,u) &&
    (!ksPullHoldDps(G,u) || (u.mx||u.my) && !u.flags.t_beastking && ksPullSafe(G,u,tg)) &&
    (tg.combat || ((u.cast || u.act === 'shoot') && !(u === G.player && khManualPve(G))));
  let gx = u.x - dcos(u.face) * 34 + 14, gy = u.y - dsin(u.face) * 34 + 16, stop = 10; p.tid = 0;
  if (on) { gx = tg.x; gy = tg.y; stop = tg.r + 26; p.tid = tg.id }
  let dx = gx - p.x, dy = gy - p.y, d = len2(dx, dy);
  // 栈道转角直线不通才绕桥。途中停在拐点不能算已经贴到目标。
  const recall = d > 420 && !on, detour = G.tw && !recall && !twFree(G,...plane(p),gx+SX,gy*KY+SY);
  if (detour) {
    const step=twStep(G,...plane(p),gx+SX,gy*KY+SY,stop);
    dx=step.tx-SX-p.x;dy=(step.ty-SY)/KY-p.y;d=len2(dx,dy);stop=step.stop;
  }
  if (recall) { p.x = u.x; p.y = u.y } else if (d > stop) { const st = Math.min(d - stop, 215 * dt); p.x += dx / d * st; p.y += dy / d * st; p.walk += st * .11; p.mv = 1; p.face = datan2(dy, dx) } else p.mv = 0;
  p.t -= khPetDelta(G,u,dt)*(khBurstKey(G,u)==='h_pack'?2:1); if (on && !detour && d <= stop + 14 && p.t <= 0 && (!G.raid || u !== G.player || G.khSwingUntil > G.t)) { p.t = 1.4; p.act = 'atk'; p.actT = 0; p.face = datan2(tg.y - p.y, tg.x - p.x); if (dealDmg(G, u, tg, 48 * p.k, { phys: 1, nocrit: 1, khFang:1 })) khArcBite(G,u,tg) }
}
function mkHero(G, ps, x, y, me) {
  const C = CLS[ps.cls];
  const u = mkUnit(G, { kind: me ? 'pc' : 'bot', cls: ps.cls, name: ps.name, lv: ps.lv, sex: ps.sex, race: ps.race || 'human', fac: ps.fac || 'seal', gear: ps.gear || null, x, y, r: C.r, spd: C.spd * (1 + (ps.spdK || 0)), hp: ps.hpMax, hpMax: ps.hpMax, armor: ps.armor, crit: ps.crit, pow: ps.pow,
    thr: C.thr, res: C.res ? C.res.start : 0, resMax: C.res ? C.res.max : 0, resRegen: C.res ? C.res.regen * (1 + (ps.regenK || 0)) : 0, rageK: 1 + (ps.rageK || 0), sk: ps.sk.slice(), mods: ps.mods || {}, flags: ps.flags || {}, pot: ps.pot || 0,
    ai: { dz: 0, react: 0, goal: null, slot: 0, addDelay: .6 + G.rnd() * 1, dsp: 0 } });
  heroExtra(G, u, ps); G.party.push(u); if (me) G.player = u; return u;
}
const BOT_ARM = { warrior: .35, paladin: .35, priest: .03, mage: .03, hunter: .12, rogue: .12, warlock: .03 };
const BOT_RACE = { seal: { warrior: 'dwarf', priest: 'human', mage: 'elf', hunter: 'elf', rogue: 'human', warlock: 'human' }, star: { warrior: 'kuafu', priest: 'zhong', mage: 'zhong', hunter: 'qingqiu', rogue: 'qingqiu', warlock: 'zhong' } };
function botSheet(cls, lv, fac, name) { const C = CLS[cls], L = lv || 10; return botTalSheet({ cls, name: name || BOT_NAME[cls], lv: L, fac: fac || 'seal', race: (BOT_RACE[fac] || BOT_RACE.seal)[cls], pow: lvK(L), hpMax: Math.round(C.hp * lvK(L)), armor: BOT_ARM[cls], crit: .15, sk: C.sk.filter(id => SK[id].lv <= L).concat(C.buff && SK[C.buff].lv <= L ? [C.buff] : []) }) }      /* 电脑队友也点天赋（24_bottal.js）：按名字挑主修 */
/* 升级、换装备、点天赋以后，把场上那个人的数值换成新的（血量按比例留着） */
function refreshHero(G, ps) {
  if(G.khBurst && G.khBurst.id!==ps.sk[SK_SLOTS])G.khBurst=null;
  if(G.player.flags?.khBranch!==ps.flags?.khBranch || G.player.flags?.khInvest!==ps.flags?.khInvest)khResetPaths(G);
  if(ps.cls==='mage' && !ps.sk.includes('m_pyro')){
    G.player.hot=0;
    if(G.player.queue?.id==='m_pyro')G.player.queue=null;
    khClear(G,'m_pyro');
  }
  if(G.player.flags?.khLegend!==ps.flags?.khLegend||G.player.flags?.khForm!==ps.flags?.khForm||G.player.flags?.khWeapon!==ps.flags?.khWeapon)khLegendReset(G);
  // 秘境试炼两件各看各的，中途换过的那件这趟不算
  if(G.ks?.go){if(G.ks.orKey!==ps.flags?.khOrange)G.ks.orKey='';if(G.ks.orCom!==ps.flags?.khOrCom)G.ks.orCom=''}
  if(['khOrange','khOrT','khOrCom','khOrComT'].some(k=>G.player.flags?.[k]!==ps.flags?.[k]))khOrReset(G,G.player);
  if(String(G.player.flags?.khSuC)!==String(ps.flags?.khSuC)||G.player.flags?.khSu4!==ps.flags?.khSu4||G.player.flags?.khSu6!==ps.flags?.khSu6||G.player.flags?.khBranch!==ps.flags?.khBranch)khSuReset(G,G.player);
  khApplyHeroStats(G,G.player,ps);
}
// 换装和换队友使用同一张角色面板，生命按原比例保留。
function khApplyHeroStats(G,u,ps) {
  u.sex=ps.sex;
  const C = CLS[ps.cls], k = u.hpMax > 0 ? u.hp / u.hpMax : 1; u.lv = ps.lv; u.pow = ps.pow; u.hpMax = ps.hpMax; u.hp = u.alive ? Math.max(1, Math.round(ps.hpMax * k)) : 0; u.armor = ps.armor; u.crit = ps.crit; u.sk = ps.sk.slice(); u.mods = ps.mods || {}; u.flags = ps.flags || {}; u.pot = ps.pot || 0; u.gear = ps.gear || null;
  u.thr = C.thr * (1 + (ps.thrK || 0)); u.spd = C.spd * (1 + (ps.spdK || 0)); u.resRegen = C.res.regen * (1 + (ps.regenK || 0)); u.rageK = 1 + (ps.rageK || 0); heroExtra(G, u, ps);
}
function mkMob(G, id, lv, x, y, o) {
  const D = MOB[id], k = lvK(lv), hk = (o && o.hpK) || 1, dk = (o && o.dmgK) || 1;
  const bossK = G.kind === 'dungeon' && D.boss && !o?.sumBy ? KH_BOSS_HP[G.dgId] || 1 : 1;
  // 三祝各有独立血条。其他召唤物沿用招式给的倍率，石像鬼和骑士头颅由主身同步血量。
  const heroic = G.heroic && (!o?.sumBy || o.council) && (D.boss ? KH_HEROIC.boss : KH_HEROIC.mob);
  const sky = G.kind==='dungeon' && G.dgId==='tianqing' && !G.heroic && D.boss && (!o?.sumBy || o.council) ? KH_SKY_NORMAL.boss : 1;
  const raidK = G.kind==='dungeon' && G.raid && D.boss && (!o?.sumBy || o.council) ? khRaidBossHpK(id,G.heroic) : 1;
  const hp = Math.round(D.hp * k * hk * (G.hpT || 1) * bossK * (heroic ? heroic.hp : sky) * raidK);
  const e = mkUnit(G, { team: 1, kind: D.boss ? 'boss' : 'mob', cls: 'mob', mob: id, def: D, name: D.n, lv, elite: D.elite || 0, x, y, r: D.r, spd: D.spd, hp, hpMax: hp, pow: k * dk, face: PI / 2, threat: {}, hx: x, hy: y, reset: false, aggro: D.aggro || 190, autoT: .5, lock: 0, stacks: 0, enr: 0, atkK: 1, sumI: 0, frz: 0, starN: 0, combatT: 0,
    wand: { t: 2 + G.rnd() * 6, x, y }, spawnI: o && o.spawnI !== undefined ? o.spawnI : -1, pack: o && o.pack !== undefined ? o.pack : -1, sumBy: (o && o.sumBy) || 0,
    abil: (D.abil || []).map(a => ({ a, t: a.first !== undefined ? a.first : a.cd ? a.cd * (.35 + G.rnd() * .4) : 0 })) });
  if (heroic) e.pow *= heroic.pow; else e.pow *= sky;
  // 永夜王庭首领单独一套攻击倍率，不和幽都狱、天倾墟共用。召唤物和按生命比例的机制不乘。
  if (D.boss && G.dgId === 'night' && (!o?.sumBy || o.council)) e.pow *= (G.heroic ? KH_NIGHT_POW.heroic : KH_NIGHT_POW.normal) * (KH_NIGHT_POW.boss[id] || 1);
  // 不写进 pow，避免召唤继承、预先算好伤害的弹道与范围招二次放大。
  if (G.raid && D.boss && (!o?.sumBy || o.council)) e.khRaidTune=khRaidBalance(id,G.heroic);
  if (o && o.face !== undefined) e.face = o.face; return e;
}
/* ---------- 伤害、治疗、死亡 ---------- */
function engage(G, e, p, landCall, directSkill=false) {
  // 封场后只接受预警过的巡逻队和本场随行化蛇留下的蜕，不把旁观小怪带入。
  const slough=G.khLand&&e.pk&&e.sumBy&&G.seal?.escorts?.has(e.sumBy)&&G.byId[e.sumBy]?.pk===e.pk;
  if(G.big&&e.pk&&!e.combat&&!slough&&raidBossBusy(G)&&!(G.seal&&G.raidPatrol?.seal===G.seal&&G.raidPatrol.joined===e.pk))return;
  const own=khOwnPull(G,e,p,directSkill);
  if(G.landForces&&!e.combat&&!slough&&!khForceCanPull(G,e,own))return;
  if(G.ydRaid&&ydLockedMob(G,e))return;
  if(e.pk?.life&&!ntLifeCanEngage(G,e,own))return;
  if(G.khLand&&e.pk?.land&&!slough&&!khLandCanEngage(G,e,landCall))return;
  if(G.big&&e.arena&&!e.combat){
    if(!raidCanPull(G,e,p))return;
    // 选中首领后，上一场留下的火鸟等自动追击也可能调用 engage。
    if(!directSkill&&G.r3.pullT!==e.id&&raidFighting(G))return;
  }
  if (e.combat || !e.alive || e.reset) return; e.combat = true; e.combatT = G.t; if (p && !(e.threat[p.id] > 0)) addThreat(e, p, 1);
  if (G.khRegrouping) G.khRegrouping = false;
  if (G.big && e.arena) {
    G.pullT = G.t;
    if(KH_PLANS[e.mob])bpBegin(G,e);
    // 点「开打」给坦克一个接近的空档，再按正常仇恨结算。主动打首领仍按实际出手者起算。
    if (G.r3.pullT === e.id && p && isTank(G, p)) { e.target = p.id; e.khPull = p.id }
  }
  if (G.five) G.five.order = G.five.walk = false;
  if(G.stage?.fork){
    const s=G.ks.star;s.order=null;s.pull=0;
    if(e.starLane!==undefined)s.plan[G.stageI]=e.starLane;
  }
  if (!G.pull) { G.pull = true; G.pullT = G.t; ev(G, { k: 'pull' }) }
  for (const m of G.units) if (m.team === 1 && m.alive && !m.combat && !m.reset && m !== e && ((G.kind === 'dungeon' && !G.big && !(G.tk && (m.ksOpt || e.ksOpt))) || (m.pack >= 0 && m.pack === e.pack) || (m.sumBy && m.sumBy === e.id) || (e.sumBy && e.sumBy === m.id))) { m.combat = true; m.combatT = G.t; if (p) addThreat(m, p, 1) }
  if(G.big&&G.seal&&e.pk)raidAdmitPack(G,e.pk);
}
function dealDmg(G, src, tg, amt, o) {
  if (G.kind === 'arena') return arenaDmg(G, src, tg, amt, o);      // 竞技场：两边都是英雄，另算（22_arena.js）
  if (G.kind === 'bg') return bgDmg(G, src, tg, amt, o);            /* 战场：十六个英雄，另算（23_bg.js） */
  if (!tg.alive || G.state !== 'play') return 0; o = o || {};
  if(G.big&&tg.pk&&!tg.combat&&raidBossBusy(G))return 0;
  if(G.landForces&&tg.team===1&&!tg.combat&&!khForceCanPull(G,tg,khOwnPull(G,tg,src)))return 0;
  const path=khPathOf(G,src);
  if(path?.id && !o.khSkill && !o.khWeapon){o.khSkill=path.id;o.khBoost=path.a||null}
  if (tg.reset || (G.big && tg.arena && !tg.combat)) return 0;   // 待战首领不吃溅射、地面残留和宠物伤害
  if (src?.khBasicAct && tg.team !== src.team && !tg.combat) return 0; // 自动基础技的穿透、顺劈不能拉到旁观怪
  if(G.ydRaid&&tg.team===1&&(ydLockedMob(G,tg)||tg.pk&&!tg.combat&&src?.team===0&&
      (src!==G.player||src.target!==tg.id||!ydFree(src.x,src.y,tg.x,tg.y,0))))return 0;
  if(G.tw&&tg.team===1&&!tg.combat&&src?.team===0&&(src!==G.player||src.target!==tg.id||!twFree(G,...plane(src),...plane(tg))))return 0;
  if(G.stage?.fork&&tg.team===1&&!tg.combat&&src?.team===0 &&
      (src!==G.player||src.target!==tg.id||ksStarBlocked(ksStarBlocks(G),src,tg,0)))return 0;
  if (tg.down > 0) return 0;      // 垂死的同命鸟打不动（第二个副本）
  if (tg.fly || (tg.swal > 0 && !o.swal)) return 0;      /* 团本：飞上狱墙的穷奇、被饕餮吞进肚子的坦克打不到 */
  if(G.bp?.plan.damage){
    const s=G.bp;
    amt=s.plan.damage(G,s.boss,s,src,tg,amt,o)??amt;
    if(!(amt>0))return 0
  }
  if (!o.khEcho && tg.kind === 'boss') { if (tg.guardK > 0) amt *= tg.guardK; if (tg.vulnT > 0) amt *= tg.vulnK }
  // 在镇岳转伤前只结算一次。普通攻击包括远程普攻，烙印第三次失误等直接团灭不经过此处。
  if (src?.khRaidTune && tg.team===0 && !o.t2r && !o.khEcho) {
    if(o.melee||o.khAuto||!o.raw)amt*=src.khRaidTune[1];
    // 机制按生命比例掉血。倍率再高也不把本来扛得住的一下放大成秒杀：满血又做对的人总能剩一口气。
    else amt=Math.min(amt*src.khRaidTune[2],Math.max(amt,tg.hpMax*(isTank(G,tg)?.95:KH_MECH_TOP)));
    if(o.khTerror)amt=Math.min(amt,tg.hpMax*.9);
  }
  if (G.t2on && tg.team === 0) { amt = tal2Taken(G, src, tg, amt, o); if (!(amt > 0)) return 0 }      /* 天赋第二层以后的减伤、转伤（21_tal2.js） */
  if (!o.khEcho && tg.m5k) amt = mech5Hit(G, src, tg, amt, o);      /* 第四个小副本：大蟹缩壳（只挨一成，打它的人挨回一半） */
  if (!o.khEcho && tg.m6fl && src && src.team === 0) amt *= m6FlankK(tg, src);      /* 第五个小副本：翻鳞，打在鳞甲上只算三成半（23_mech6.js） */
  if (!o.khEcho && tg.m7k > 0) amt *= tg.m7k;      /* 天倾墟：相柳的头护着身子、三祝同源（23_mech7.js） */
  if (!o.khEcho && src && src.team === 0 && tg.team === 1) amt *= heroMul(G, src, tg, o) * (1 + (G.pb.w_shout > 0 ? .05 : 0) + (G.pb.h_horn > 0 ? .02 : 0));      // 天赋的各种加成；战吼、猎号
  else if (tg.team === 0) {
    if (hasBuff(tg, 'immune')) { ev(G, { k: 'miss', t: tg.id }); return 0 }                                                                              // 圣盾
    if(!o.raw&&!o.khEcho&&src?.mob&&typeof khCraftBonus==='function')amt*=1-khCraftBonus(G,tg,'guard');
    if(src?.mob&&(tg===G.player||tg.khMeal)&&typeof khCraftBonus==='function'){
      if(o.khPeriodic)amt*=1-khCraftBonus(G,tg,'dot');
      if(!o.raw&&!o.khEcho&&amt>tg.hpMax*.25&&typeof khCraftTrigger==='function'&&khCraftTrigger(G,tg,'guard4'))amt*=.7
    }
    if(G.khBurst||G.kind==='dungeon')amt*=khBurstTaken(G,tg);
    if (khOrHas(tg) && !o.khEcho) amt = khOrFold(G, tg, 'taken', amt, src, o);      /* 橙装减伤（combat/orange.js） */
    if(G.player?.khSoul?.until>G.t)amt*=khLegendTaken(G,tg);
    if (tg.wl) amt *= khWlTaken(tg);
    if (G.pb.pl_bless > 0) amt *= .95; if (hasBuff(tg, 'bell')) amt *= .4;                                                                              // 祝福、金钟
    if (o.melee && src?.alive && hasBuff(tg, 'reflect')) o.khReflected=1;
  }      // 帮手活着减伤；露出破绽多挨
  if (o.melee && tg.team === 0 && hasBuff(tg, 'evade')) { ev(G, { k: 'miss', t: tg.id }); return 0 }
  if (o.av && tg.team === 0) amt *= dgScar(G, tg, src);
  // 王庭首领的地面招和压场招式一个规矩：满血的人踩一下留一口气（坦克不算；带着永夜烙印照样会死）
  if (G.night && (o.av || o.khTerror) && tg.team === 0 && src?.kind === 'boss' && !isTank(G, tg)) amt = Math.min(amt, tg.hpMax * .9);
  if (G.night?.brand && tg.team === 0) amt *= ntBrandK(G, tg);      /* 永夜王庭：关键失误叠的永夜烙印，本场受伤提高（night.js） */      /* 副本、团本：队友点了天赋，挨的打跟着乘（24_bottal.js 的 DG_TALD） */      /* 前四个五人本：带着「破绽」再吃该躲的，挨得更重（24_cost.js） */
  if (G.ks && tg.team === 0) amt *= ksHitK(G, src, tg, o);      /* 山海秘境：层数、狂怒、小鲲、坦克减伤（raid/keystone.js） */
  if (G.ks && tg.team === 1 && src?.team === 0) amt *= ksFoeK(G, src, tg, o);      /* 相柳毒池、刑天狂怒让怪更耐打 */
  if (khOrHas(src) && tg.team !== src.team) amt = khOrAmount(G, src, tg, amt, o);      /* 橙装增伤（combat/orange.js），玩家和电脑队友 */
  let d = o.raw ? amt : amt * src.pow * src.dmgK;
  if(tg.sec && !(d=khGuard(G,src,tg,d,o)))return 0;
  if (o.phys && tg.armor) d *= 1 - tg.armor;
  if (!o.khEcho && hasBuff(tg, 'wall')) d *= .5;
  // 盾反按同一击经副本、格挡、护甲与减伤后实际挡下的量回弹，不再乘自身强度或暴击。
  if (o.khReflected && d>0) {
    const incoming=Math.round(d); d=Math.round(incoming/2);
    const bounced=dealDmg(G,tg,src,incoming-d,{raw:1,khEcho:1,nocrit:1,thr:2});
    if ((tg===G.player||khPartyUnit(G,tg)||tg.flags?.khSu2||tg.flags?.khSu6) && tg.cls==='warrior' && bounced>0) khFrontBlock(G,tg,src);
  }
  let crit = false; if (src && src.team === 0 && tg.team === 1 && !o.nocrit && G.rnd() < critChance(G, src, tg, o)) { d *= 1.6 + (src.t2 ? tal2CritDmg(src) : 0) + khShadowOverflow(G,src); crit = true; if (src.flags && src.flags.fury) khFrontFury(G, src, 5 + (src.flags.t_furymax || 0)) }
  if(crit&&tg.mob&&src===G.player&&typeof khCraftTrigger==='function'&&khCraftTrigger(G,src,'bolt4'))d*=1.2;
  d = Math.floor(d + .5); let abs = 0;
  if(G.courtMarch&&tg.team===1&&src?.team===0&&!o.khEcho){
    const scale=tg.courtKey?ntPostDefense(G,tg):1;
    if(scale!==1)d=Math.round(d*scale);
  }
  if(tg.pk?.life&&!(d=ntLifeDamage(G,src,tg,d,o)))return 0;
  if(G.khLand&&tg.pk?.land&&!tg.combat&&(!khLandCanEngage(G,tg)||src!==G.player||src.target!==tg.id))return 0;
  if(G.night && tg.team===1 && !(d=ntDamage(G,src,tg,d,o)))return 0;
  if(tg.team===0)d=khV2Receive(G,'guard',src,tg,d,o);
  if(G.night?.drake&&tg.team===0&&d>0){
    const guard=Math.min(d,ntDayWard(G,tg));
    if(guard){G.night.drake.sunWard[tg.id]-=guard;d-=guard;abs+=guard}
  }
  if(tg.khShell>0&&tg.khUntil>G.t&&d>0){
   const taken=Math.min(d,tg.khShell);d-=taken;tg.khShell-=taken;
   const source=G.byId[tg.khCaster];
   if(source){source.heal+=taken;ev(G,{k:'heal',s:source.id,t:tg.id,v:taken,khAbsorb:1,khWeapon:source.flags?.khWeapon})}
  }
  if (tg.khOrSh > 0 && d > 0) d = khOrAbsorb(G, src, tg, d);      /* 天赋橙装的护盾（combat/orange.js） */
  if(tg.khSuVeils?.length && d>0)d=khSuAbsorb(G,tg,d);
  let pathAbs=0, pathBroken=false;
  if (tg.khPathWall && d>0) {
    pathAbs=Math.min(khPathWallNow(G,tg),d);
    if(pathAbs>0){
      tg.khPathWall.amount-=pathAbs; d-=pathAbs;
      pathBroken=!tg.khPathWall.amount && src && src.team!==tg.team;
    }
  }
  if (tg.shield > 0) {
    const wardAbs=Math.min(tg.shield,d);tg.shield-=wardAbs;d-=wardAbs;abs+=wardAbs;
    if(wardAbs>0&&src?.team===1)khV2Call(G,G.byId[tg.shU],'absorb',tg,wardAbs,tg.shield<=0);
    if(tg.shield<=0){if(tg.khWardSource)khHolyWardEnd(G,tg,src);wardEnd(G,tg)}
  }
  if(o.ntBurn&&G.night?.drake&&tg.team===0)d+=ntBurnDamage(G,tg,o.ntBurn,d);
  if(tg.team===0)d=khV2Receive(G,'hurt',src,tg,d,o);
  abs+=pathAbs;
  if(src===G.player&&src?.flags?.khForm==='rogue0'&&khLegendReady(G,src)&&src.actId==='r_exec'&&o.melee&&!o.khExtra)khLegendState(src).hit=d;
  if(G.ks&&(o.av||o.ksAff))ksReviewHurt(G,tg,d,o,src);
  tg.hp -= d; tg.taken += d; tg.hitT = .2; if (src) src.dmg += d + abs;
  if(tg.team===0)khV2Receive(G,'wounded',src,tg,d,o);
  if (G.khDuty && G.khDuty.brood && src === G.player && tg.mob === 't_tuozi' && d > 0) {
    G.khDuty.brood = 0; khCall(G, 'brood', '已转火小鼍，继续拦截', 1);
  }
  if (tg.threat && src && src.team === 0) { addThreat(tg, src, (d + abs) * src.thr * (1+(typeof khCraftBonus==='function'?khCraftBonus(G,src,'aggro'):0)) * (o.thr || 1) * (khBurstKey(G,src)==='w_fort'?2:1) * (G.ks ? ksThrK(G, src, tg) : 1)); if (!tg.combat) engage(G, tg, src) }      /* 山海秘境：坦克对小怪仇恨加成（raid/keystone.js） */
  if(tg.team===0&&G.player?.flags?.khForm&&src?.team!==0)khLegendField(G,tg,d,abs-pathAbs);
  if(src===G.player&&src?.flags?.khForm)khLegendHit(G,src,tg,d+abs,crit,o);
  if ((tg === G.player || khPartyUnit(G,tg)) && tg.cls === 'warrior' && d > 0 && tg.hp > 0) khFrontHurt(G,tg,d);
  if(d>0 && khBurstKey(G,tg)==='w_fort')gainRes(tg,12);
  if (tg.cls === 'warrior' && d > 0) {
    gainRes(tg,(2+d/(60*tg.pow))*(tg.rageK||1));
  }
  if(src?.sec?.leech&&d>0&&tg.team!==src.team&&!o.khWeapon)khLeech(G,src,Math.min(d,tg.hp+d));
  if(src?.cls==='warrior')khWarHit(G,src,tg,d+abs,crit,o);
  khHitPath(G,src,tg,d+abs,crit,o);
  if (crit && o.khFrom && d+abs>0) khProcDirect(G,src,tg,o.khFrom);
  if (crit && src.flags.lifecrit) healU(G, src, src, src.hpMax * .03, 1);
  // 渗透和套装追加只给跳字标色。不能补写 o.khPoison，否则会重复触发天赋和增伤。
  const khPoisonText=src?.cls==='rogue'&&(khRogVenom(o)||!!o.khPoisonText);
  ev(G, { k: 'dmg', s: src ? src.id : 0, t: tg.id, v: d, abs, pathAbs, crit, khPoisonText, khTint:o.khBoost?.info?.color||(o.khExtra&&path?.d.color), av: o.av ? 1 : 0, n: tg.team === 0 ? o.khN || (o.melee ? '普攻' : '') : '', wl: src?.wl ? khWlMark(o) : undefined });
  if(G.bp){
    const s=G.bp;
    if(src===G.player&&tg.team===1&&tg.id===src.target&&!o.khEcho&&!o.periodic)bpSelect(G,tg);
    s.plan.hit?.(G,s.boss,s,src,tg,d+abs,o)
  }
  if (o.av && tg === G.player) G.st.hitZone++;
  if (khOrHas(src) || khOrHas(tg)) khOrHit(G, src, tg, d + abs, crit, o);      /* 橙装（combat/orange.js），玩家和电脑队友 */
  if (src?.flags?.khSu2||src?.khSu) khSuHit(G, src, tg, d + abs, crit, o);      /* 团本套装（combat/suits.js） */
  if (tg.team === 0) G.calm = 0;
  if (G.kind === 'field') khRideBump(G, src, tg, o);
  if (G.t2on && !o.khWeapon) tal2Hit(G, src, tg, d, crit, o, abs);      /* 天赋第二层以后：暴击回血、要命时不倒、毒传开……（21_tal2.js） */
  if(pathBroken && tg.cls==='paladin')khHolyRevenge(G,tg);
  if (tg.hp <= 0 && tg.team===0 && khOrHas(tg) && khOrCall(G, tg, 'lethal', src, d, o) === true) return crit ? -d - 1 : d;      /* 橙装保命（combat/orange.js） */
  if (tg.hp <= 0) kill(G, tg, src);
  else if(!o.khWeapon&&khBurstKey(G,src))khBurstHit(G,src,tg,d,crit,o);
  if(G.ks && src?.team===0 && tg.team===1 && tg.alive && tg.hp>0 && d>0 &&
     !o.ksAff && !o.khEcho && (tg.ksRage||tg.ksSoftUntil>G.t))ksExploit(G,tg,d);
  return crit ? -d - 1 : d;
}
function healU(G, src, tg, amt, raw, periodic, legend, effect) {
  if(G.bp?.plan.heal){
    const s=G.bp;
    amt=s.plan.heal(G,s.boss,s,src,tg,amt,{raw,periodic,legend,effect:effect||src?.khV2Id||src?.actId})??amt;
    if(!(amt>0))return 0
  }
  if(G.night?.drake&&src&&tg.team===0){
    if(!ntSameBank(G,src,tg))return 0;
    if(G.night.drake.scorch>G.t)amt*=.72;
    if(hasBuff(tg,'gnaw')?.n>=4&&G.byId[G.night.b]?.target===tg.id)amt*=.25;
  }
  const suit=!legend&&src&&(src.flags?.khSu2||src.khSu);
  const k=suit&&(effect||src.khV2Id||khOrSrc(G,src));
  if(suit)amt*=khV2Call(G,src,'healMul',tg,raw,periodic,k)??1;
  if(khOrHas(src)&&!legend)amt=khOrFold(G,src,'healMul',amt,tg,raw,periodic,khOrSrc(G,src));      /* 橙装（combat/orange.js） */
  if (G.kind === 'arena') amt *= arenaHealK(G, src);                // 竞技场：治疗打折
  if (G.kind === 'bg') amt *= bgHealK(G, src);                      /* 战场：治疗打折（23_bg.js） */
  const bk=khBurstKey(G,src);
  if(bk==='p_tide' && (!raw||periodic))amt*=1.35;
  if(G.pb?.wl_lamp>0&&G.party.includes(tg))amt*=1.03;      /* 引魂灯：全队受到的治疗提高 3% */
  if (src && src.healP > 1 && !raw) amt *= src.healP;
  if(!raw&&src&&typeof khCraftBonus==='function'){
    amt*=1+khCraftBonus(G,src,'power');
    amt*=1+khCraftBonus(G,tg,'welcome');
    if(tg.hp<tg.hpMax*.5)amt*=1+khCraftBonus(G,src,'rescue')
  }
  if(periodic&&src?.sec)amt*=src.sec.heal;
  if(src?.flags?.khBranch&&(!raw||periodic))amt*=khSpecScale(G,src,'heal');
  const crit=!!(!raw&&src?.sec&&tg.alive&&tg.hp<tg.hpMax&&G.rnd()<src.crit+(typeof khCraftBonus==='function'?khCraftBonus(G,src,'crit'):0));
  if(crit)amt*=1.6;
  if (!legend && src && src.t2) amt = tal2HealPre(G, src, tg, amt, raw);      /* 天赋第二层以后的治疗加成（21_tal2.js） */
  if (tg.habs > 0) { amt = habsEat(G, src, tg, amt, raw); if (amt <= 0) return 0 }      /* 团本：噬心先吃掉治疗 */
  if (!tg.alive) return 0; const v = Math.min(tg.hpMax - tg.hp, Math.floor((raw ? amt : amt * src.pow) + .5)); tg.hp += v;
  if(G.ks?.go&&!G.ks.done&&src?.team===0&&tg.team===0&&G.pull&&G.party.includes(src)&&G.party.includes(tg)){
    const r=ksReview(G),full=Math.max(0,Math.round(raw?amt:amt*src.pow));
    r.heals+=full;r.over+=Math.max(0,full-v);
  }
  if (src) { src.heal += v; if (v > 0 && src.team === 0) {
    const threat=v*(1-(typeof khCraftBonus==='function'?khCraftBonus(G,src,'peace'):0));
    for (const e of G.units) {
      const v=threat;
      if (e.team === 1 && e.alive && e.combat) addThreat(e, src, v * .25)
    }
  } }
  if(!legend && v>0 && src?.flags?.khBranch)khHealPath(G,src,tg,v,tg.hp-v,periodic);
  if (G.khDuty && G.khDuty.kindle === tg.id && src === G.player && v > 0) G.khDuty.saved = 1;
  if (!legend && src && src.t2 && v > 0) tal2HealPost(G, src, tg, v, raw);      /* 天赋第二层以后：加血攒层、给自己回一点（21_tal2.js） */
  ev(G, { k: 'heal', s: src ? src.id : 0, t: tg.id, v, crit, khTint:khPathOf(G,src)?.a?.info?.color });
  if(legend)return v;
  if(bk==='pl_beacon' && !raw && v>0)khBurstHeal(G,src,khBurstState(G,src),khHolyLow(G,src,tg),v*.45);
  if(!periodic&&src?.flags?.khForm==='paladin1')khAfterHeal(G,src,tg,(tg.hp-v)/tg.hpMax,raw,v);
  if(khOrHas(src))khOrHeal(G,src,tg,v,raw?amt:amt*src.pow,raw,periodic);      /* 橙装（combat/orange.js），玩家和电脑队友 */
  if(suit)khV2Call(G,src,'heal',tg,v,raw,periodic,k,Math.round(raw?amt:amt*src.pow));      /* 团本套装（combat/suits.js） */
  return v;
}
function wardEnd(G, u) { u.shield = 0; if (u.wardBy) { const s = G.byId[u.wardBy]; u.wardBy = 0; if (s && u.alive) healU(G, s, u, 300) } }
function kill(G, u, src) {
  // 只采样一次真正的存活 → 倒地。团灭、复活及事件回放不会再次计费。
  const wearDeath=u.alive&&(u===G.player||u.kind==='bot'&&u.team===0);
  if (u.team === 1 && u.def.twin && twinDown(G, u)) return;      // 同命：先垂死，另一只也倒了才真死（第二个副本）
  if (u.team === 1 && G.m6 && u.def.m6 && mech6Down(G, u)) return;      /* 第五个小副本：九凤涅槃，打空了先化成火茧（23_mech6.js） */
  if (u.team === 1 && G.m7 && u.def.m7 && mech7Down(G, u)) return;      /* 天倾墟：沉祝先倒了就沉进水里，等另两个祝也倒了才真死（23_mech7.js） */
  if(u===G.player||khPartyUnit(G,u)){
    khResetPaths(G,u);
    khOwner(G,u).khBurst=null;
  }else if(u.kind==='bot')u.khBurst=null;
  // 同关重试不换关卡编号。仅在确认死亡后撤掉旧战斗的持续效果和临时层数。
  if (u.t2s) t2EndEffects(u);
  if (u.stk) u.stk = null;
  if (u.team === 1 && G.t2on && u.buffs.length) t2Spread(G,u);
  if(u.team===1 && (G.player?.cls==='priest'||khPveParty(G)))khHolyShatter(G,u);
  if(u.team===0){if(u.khSu)khSuReset(G,u);u.khSuVeils=null}
  if(u.wl)khWlDown(u);
  if(src?.wl&&src.team!==u.team)khWlKill(G,src);
  u.khWardSource=null;u.khPathWall=null;
  u.khShell=0;u.khSoul=null;u.alive = false; u.hp = 0; u.cast = null; u.bc = null; u.queue = null; u.mx = u.my = 0; u.moving = 0; u.buffs.length = 0; u.shield = 0; u.act = 'die'; u.actT = 0; u.dash = null; u.swing = null; u.deadT = 0; u.combat = false;
  if(wearDeath)khGearRepair.death(G,u);
  ev(G, { k: 'die', u: u.id });
  if (G.ks||G.tk) ksKill(G, u);      /* 山海秘境：镇压度、倒人加时、毒池、饕餮 */
  if(G.bp?.boss===u)bpEnd(G,true);
  if (G.raid) mech3Kill(G, u, src);      /* 团本 */
  if (u.team === 1) {
    for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === u.id) G.zones.splice(i, 1);
    const D = u.def; if (D.burst) addZone(G, { kind: 'circle', x: u.x, y: u.y, r: D.burst.r, t: D.burst.delay, dmg: D.burst.dmg * u.pow, s: 0, n: '碎裂' });
    const slain={ k: 'kill', mob: u.mob, lv: u.lv, elite: u.elite, boss: D.boss ? 1 : 0, x: u.x, y: u.y, sum: u.sumBy ? 1 : 0 };
    if(G.landProgress&&u.landKey&&!u.sumBy)khLandTrack(G,u,slain);
    if(G.crown&&(u.courtKey||u.courtSideKey))ntCourtTrack(G,u,slain);
    ev(G,slain);
    if (D.orb || D.twin) mech2Kill(G, u, src);
    if (G.kind === 'field') fieldKill(G, u, src);      /* 野外打倒怪：刺客「趁势」回血（文件末尾） */
    if (D.boss) for (const a of G.units) if (a.team === 1 && a.alive && a.sumBy === u.id) kill(G, a, null);
    if (u.spawnI >= 0) G.respawn.push({ i: u.spawnI, t: u.elite ? 150 : 45 });
  } else {
    G.st.deaths++;
    if (G.kind === 'dungeon' && !G.khWon && !G.party.some(p => p.alive)) { G.state = 'wipe'; ev(G, { k: 'wipe' }) }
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
// 普通护盾的吸收计入攻击者伤害，传说护盾独立扣减。各副目标按自身的命中结果判定。
function khEffectLanded(src,tg,before,shell){
  return (src.dmg>before||tg.khShell<shell)&&tg.alive&&!tg.reset&&!tg.fly&&
    !(tg.down>0||tg.swal>0||tg.m7down||tg.def?.sunk)&&!hasBuff(tg,'immune');
}
function khStatusHit(G,src,tg,amount,o){
  const before=src.dmg,shell=tg.khShell;
  dealDmg(G,src,tg,amount,o);
  return khEffectLanded(src,tg,before,shell);
}
// 先结算弹道直伤，再挂出手时记下的持续伤害。全额吸收同样算命中，免疫、落空和击杀不挂状态。
function khProjectileDamage(G,src,tg,p){
  const before=src.dmg,shell=tg.khShell;
  const o=G.kind==='arena'||G.kind==='bg'?{phys:p.phys,raw:1}:
    {phys:p.phys,raw:1,khFrom:p.khFrom,khSkill:p.khSkill,khBoost:p.khBoost,khExtra:p.khExtra,khV2Shot:p.khV2Shot,khAuto:p.khAuto};
  const r=dealDmg(G,src,tg,p.dmg,o);
  if(p.wlGain&&src.dmg>before)khWlGain(src,p.wlGain);
  if(p.khDot||p.slow||p.t2hs){
    p.khLanded=khEffectLanded(src,tg,before,shell);
    if(p.khLanded&&p.khDot)addBuff(tg,p.khDot,p.khDot==='sear'?8:6,{by:p.s,dps:p.khDps,acc:0});
  }
  return r;
}
function addProj(G, src, tg, kind, spd, o) {
  const p = Object.assign({ id: G.nid++, k: kind, x: src.x, y: src.y, px: src.x, py: src.y, tid: tg.id, s: src.id, spd, dmg: 0, phys: 0, slow: 0 }, o);
  if (src.khOrK && p.dmg) p.dmg *= src.khOrK;      /* 橙装的出手倍数跟着弹道走 */
  const path=khPathOf(G,src);
  if(path?.id){p.khSkill=path.id;p.khBoost=path.a||null}
  if (src.khBasicAct) p.khBasic = true;
  G.proj.push(p);
}
