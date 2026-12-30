/* ================= 竞技场：一对一，对面是电脑控制的英雄 =================
   内核原来写死了「队伍 0 是英雄、队伍 1 是怪」（伤害、治疗、选目标、范围技能、电脑出手 botAct、天赋倍率 heroMul 都按这个来）。
   这里不去动那些地方，办法是「换边」：轮到谁出手，就临时把谁当成队伍 0 的英雄、把对面当成队伍 1 的怪，
   原封不动地跑 castSk / doSkill / botAct / unitUpdate，跑完再换回来（arenaAs）。所以对手用的就是玩家那一套技能和天赋。
   内核里只加了四个入口，都是「G.kind === 'arena' 才走」，野外和副本一行没变：
     tickG → arenaTick      每一拍
     dealDmg → arenaDmg     伤害：两边都是英雄，攻的一方吃天赋加成，守的一方的圣盾、金钟、盾反、闪避、铁壁都算
     healU → arenaHealK     治疗打折，越拖越低
     tryIntr → arenaIntr    打断：英雄读条用的是 u.cast，断掉以后读条技能锁几秒
   飞行物、地上的持续区域、夹子在 arenaProj / arenaGround 里自己走一遍（场上只有两个人，谁放的就打另一个）。
   确定性的规矩照旧：只用 G.rnd、dsin / dcos / datan2。
   平衡只调这一页的 ARENA（竞技场专用的系数），不动副本和野外的数值。 */
const ARENA = {
  r: 330, gap: 190, cd: 3, time: 120, minLv: 5,
  hpK: 2.5,               // 两边生命都乘 2.5：不然十来秒就倒，来不及走位和打断
  healK: .7, shieldK: .6,  // 治疗、护盾打折（生命乘了 2.5，治疗量相对就更少了）
  dampAt: 50, dampMin: .2, // 打到 50 秒以后治疗越来越低，到时限只剩两成：保证拖不成平局
  armK: .5,               // 护甲只算一半：不然板甲职业对上打物理伤害的（战士、猎人、刺客）太占便宜
  stunK: .75, rootK: .7, slowK: .7, ccGap: 7,      // 眩晕、定身、减速的时间打折；刚解开的几秒里不会再中同一种
  lock: 3,                // 读条被断以后，读条技能锁 3 秒
  heal: { warrior: 1, paladin: .8, hunter: 1, rogue: 1, priest: 1.2, mage: 1 },      // 各职业在竞技场里的治疗系数
  theal: { priest: [1.5, 1, 1] },                                                    // 个别天赋系的治疗再乘一个数：祈愈系靠的就是加血，不然这一系在一对一里什么都没有
  /* 下面三张表是电脑对电脑跑出来的（node tests/arena-balance-test.cjs index.html 3），目标是职业之间、十八套天赋之间胜率都在一半上下。
     10 / 20 / 30 / 40 级各一套（天赋每系 22 点以后：10 级主修 9 点，20 级主修 19 点，30 级主修点满 + 副系 7 点，40 级主修点满 + 两副系各 9 / 8 点），
     中间的等级相邻两套之间按比例取，10 级以下用 10 级的、40 级以上用 40 级的。
       hp   各职业的生命系数（板甲职业本来血就厚一倍，布甲的补一点）
       tree 每套天赋的伤害系数：主修哪一系用哪一系的（两系一样多就各一半，算法见 arenaMix；没点天赋取三个的平均）。坦克系、治疗系在副本里伤害本来就低，一对一里不补就打不死人
       vs   职业对职业的伤害系数（vs[甲][乙] = 甲打乙的伤害再乘多少）。有的对局天生克制（没有突进的近战追不上远程、打物理的啃不动板甲），这张表把克制关系压一压 */
  band: {
    10: {
      hp: { warrior: .71, paladin: .78, hunter: 1.09, rogue: 1.02, priest: 1.24, mage: 1.34 },
      tree: { warrior: [1.4, .86, .83], paladin: [1.56, .98, .93], hunter: [1.15, .94, 1.04], rogue: [1.22, .99, 1.17], priest: [1.79, .5, .98], mage: [1.12, 1.4, 1.23] },
      vs: { warrior: { paladin: 1.18, hunter: .91, rogue: .94, priest: 1.06, mage: 1.03 }, paladin: { warrior: .86, hunter: .99, rogue: .9, priest: 1.1, mage: 1.38 }, hunter: { warrior: 1.13, paladin: 1.03, rogue: 1.06, priest: 1.03, mage: .9 }, rogue: { warrior: 1.06, paladin: 1.12, hunter: .93, priest: .98, mage: 1.02 }, priest: { warrior: .93, paladin: .9, hunter: .97, rogue: 1.03, mage: 1.06 }, mage: { warrior: 1, paladin: .72, hunter: 1.1, rogue: .97, priest: .9 } } },
    20: {
      hp: { warrior: .69, paladin: .88, hunter: 1.08, rogue: 1, priest: 1.17, mage: 1.34 },
      tree: { warrior: [1.55, .77, .71], paladin: [1.75, 1.54, .65], hunter: [1.12, .92, 1.06], rogue: [1.3, .93, 1.06], priest: [1.5, .55, .84], mage: [1.16, 1.05, 1.28] },
      vs: { warrior: { paladin: 1.15, hunter: .96, rogue: .99, priest: 1.01, mage: 1.09 }, paladin: { warrior: .89, hunter: .95, rogue: .9, priest: 1.08, mage: 1.4 }, hunter: { warrior: 1.11, paladin: 1.07, rogue: .96, priest: 1.01, mage: .9 }, rogue: { warrior: 1, paladin: 1.11, hunter: 1.01, priest: .99, mage: 1.01 }, priest: { warrior: .94, paladin: .95, hunter: 1.01, rogue: 1.04, mage: 1.16 }, mage: { warrior: .97, paladin: .72, hunter: 1.1, rogue: 1, priest: .87 } } },
    30: {
      hp: { warrior: .7, paladin: .88, hunter: 1.08, rogue: 1.01, priest: 1.12, mage: 1.39 },
      tree: { warrior: [1.32, .83, .7], paladin: [1.56, 1.63, .71], hunter: [1.13, .89, 1.08], rogue: [1.52, .88, 1.06], priest: [1.42, .5, .87], mage: [1.15, .96, 1.01] },
      vs: { warrior: { paladin: 1.09, hunter: .97, rogue: .95, priest: 1.05, mage: 1 }, paladin: { warrior: .93, hunter: .95, rogue: .94, priest: 1.3, mage: 1.18 }, hunter: { warrior: 1.12, paladin: 1.06, rogue: .94, priest: 1.03, mage: .92 }, rogue: { warrior: 1.04, paladin: 1.07, hunter: 1.03, priest: 1.08, mage: 1 }, priest: { warrior: .89, paladin: .78, hunter: 1, rogue: .94, mage: 1.12 }, mage: { warrior: 1.02, paladin: .82, hunter: 1, rogue: 1.02, priest: .9 } } },
    40: {
      hp: { warrior: .66, paladin: .875, hunter: 1.08, rogue: 1.02, priest: 1.17, mage: 1.39 },
      tree: { warrior: [1.12, .785, .67], paladin: [1.34, 2.675, .73], hunter: [.86, .68, .85], rogue: [.925, .88, .83], priest: [1.45, 1.28, 1.72], mage: [.95, .74, .96] },
      vs: { warrior: { paladin: 1.03, hunter: .93, rogue: 1.31, priest: .98, mage: 1.02 }, paladin: { warrior: .96, hunter: .94, rogue: 1.05, priest: 1.27, mage: 1.13 }, hunter: { warrior: 1.19, paladin: 1.07, rogue: .96, priest: 1.09, mage: .89 }, rogue: { warrior: .74, paladin: .95, hunter: 1.01, priest: 1.12, mage: .99 }, priest: { warrior: .96, paladin: .8, hunter: .95, rogue: .88, mage: .98 }, mage: { warrior: 1.02, paladin: .9, hunter: 1.07, rogue: 1.02, priest: 1.04 } } },
  },
};
/* 术士：首版初值，未细调。只跑过每级几百场电脑对打，把两系的总胜率拉到一半上下，术士数值再改就要重跑。
   克制只写了战士、圣骑士两行，其余不写就是 1。电脑对手暂时不出术士。 */
for (const [lv, tree] of [[10, [.7, .72]], [20, [.74, .6]], [30, [.88, .75]], [40, [.94, .79]]]) {
  const B = ARENA.band[lv]; B.hp.warlock = 1.36; B.tree.warlock = tree; B.vs.warlock = { warrior: 1.09, paladin: .94 }; B.vs.warrior.warlock = .92; B.vs.paladin.warlock = 1.06;
}
ARENA.heal.warlock = 1;
/* 对手的四档：反应时间、会不会打断、会不会躲、出手的间隔、发呆的几率、数值。前几场容易，之后越来越强 */
const ARENA_AI = [
  { n: '新手', lvl: 0, intrP: .3, intrT: [.8, 1.4], dodgeP: .4, dodgeT: [.8, 1.5], defT: [.7, 1.6], gap: [.3, .9], idleP: .12, idle: [.8, 1.8], kite: .3, trapSee: .15, statK: .82, talK: .45 },
  { n: '老手', lvl: 1, intrP: .65, intrT: [.45, .95], dodgeP: .8, dodgeT: [.4, .85], defT: [.3, .8], gap: [.1, .4], idleP: .045, idle: [.5, 1.1], kite: .75, trapSee: .6, statK: .94, talK: 1 },
  { n: '高手', lvl: 2, intrP: .9, intrT: [.3, .6], dodgeP: .95, dodgeT: [.25, .5], defT: [.15, .4], gap: [.03, .18], idleP: .015, idle: [.4, .8], kite: 1, trapSee: .95, statK: 1, talK: 1 },
];
// 宗师沿用高手的反应节奏，额外跟随玩家的装备副属性。
ARENA_AI.push({...ARENA_AI[2],n:'宗师',lvl:3});
const ARENA_BIG = { m_meteor: 1, m_pyro: 1, h_pierce: 1, pl_light: 1, p_mend: 1, p_prayer: 1 };      // 值得打断、值得开保命技能的读条
const ARENA_NOCAST = { warrior: 1, rogue: 1 };                                                       // 这两个职业不读条：打断技能可以拿来当控制用
/* 对手学了天赋技能要顶掉技能栏上的哪个：先顶 first 里一对一没用的，再顶天赋自己写的那个（rep），都不在了顶 then 里的（20 级能学两个天赋技能）；
   实在没有能顶的就不带第二个（刺客点了淬毒系就不能把淬毒顶掉） */
const ARENA_DROP = {
  warrior: { first: ['w_taunt'], then: ['w_quake'] }, paladin: { first: ['pl_taunt'], then: ['pl_ground'] }, priest: { first: ['p_purify'], then: ['p_prayer'] },
  mage: { first: [], then: ['m_meteor', 'm_ice'] }, hunter: { first: [], then: ['h_rain'] }, rogue: { first: [], then: ['r_poison'], keep: ch => talSpent(ch, 1) >= 3 ? 'r_poison' : '' },
};
const aMelee = u => { const A = CLS[u.cls].auto; return !!(A && A.melee) };
const aFoe = (G, u) => u === G.arena.a ? G.arena.b : G.arena.a;
/* 竞技场里的面板：不带全队增益（最后的固定技能）、不带药水，生命乘竞技场系数 */
function arenaSheet(ps) { const o = Object.assign({}, ps); o.sk = ps.sk.slice(0, SK_SLOTS); o.sk.push(''); o.pot = 0; o.hpMax = Math.round(ps.hpMax * ARENA.hpK * arenaHpK(ps)); return o }
/* 按三系投的点数加权（ps.atw = [点数, 点数, 点数]），权数 =（比投得最少的那一系多出来的点数）的三次方——主修的那一系说了算：
   10、20 级一般只点一系（9 / 0 / 0、19 / 0 / 0），就是那一系的数；30 级 22 / 7 / 0 几乎全是主修的；40 级 22 / 9 / 8 几乎全是主修 */
const arenaMix = (T, w) => { if (T.length === 2) { const m = w ? Math.min(w[0], w[1]) : 0, a = w ? (w[0] - m) ** 3 : 0, b = w ? (w[1] - m) ** 3 : 0; return a + b > 0 ? (T[0] * a + T[1] * b) / (a + b) : (T[0] + T[1]) / 2 } if (!w) return (T[0] + T[1] + T[2]) / 3; const m = Math.min(w[0], w[1], w[2]), cu = v => (v - m) * (v - m) * (v - m), a = cu(w[0]), b = cu(w[1]), c = cu(w[2]), n = a + b + c; return n > 0 ? (T[0] * a + T[1] * b + T[2] * c) / n : (T[0] + T[1] + T[2]) / 3 };
const arenaLvT = lv => { const L = Object.keys(ARENA.band).map(Number).sort((a, b) => a - b); if (lv <= L[0]) return [L[0], L[0], 0]; for (let i = 1; i < L.length; i++) if (lv <= L[i]) return [L[i - 1], L[i], (lv - L[i - 1]) / (L[i] - L[i - 1])]; return [L[L.length - 1], L[L.length - 1], 0] };      // 夹在哪两套之间、后一套占多少
const arenaBandK = (lv, f) => { const [a, b, t] = arenaLvT(lv), B = ARENA.band; return lerp(f(B[a]), f(B[b]), t) };
const arenaHpK = ps => arenaBandK(ps.lv, A => A.hp[ps.cls] || 1);
const arenaTreeK = ps => arenaBandK(ps.lv, A => arenaMix(A.tree[ps.cls], ps.atw));
const arenaVsK = (ps, foe) => arenaBandK(ps.lv, A => A.vs[ps.cls] && A.vs[ps.cls][foe] || 1);
const arenaTreeH = ps => { const T = ARENA.theal[ps.cls]; return T ? arenaMix(T, ps.atw) : 1 };
/* 角色的面板再带上「三系各投了几点」（atw）：竞技场按它取伤害系数。arenaTreeOf 是点得最多的那一系（对阵页上写名字用） */
function arenaTreeOf(ch) { let best = -1, bn = 0; TREE[ch.cls].forEach((t, i) => { const n = talSpent(ch, i); if (n > bn) { bn = n; best = i } }); return best }
function arenaStats(ch) { const ps = charStats(ch,true); ps.atw = TREE[ch.cls].map((t, i) => talSpent(ch, i)); return ps }
/* 升级、换装、改天赋以后把场上的玩家换成新面板（竞技场里用它代替 refreshHero） */
function arenaRefresh(G, ps) { refreshHero(G, arenaSheet(ps)); const P = G.player; P.aK = arenaTreeK(ps); P.aH = arenaTreeH(ps); P.aV = arenaVsK(ps, G.arena.b.cls) }
/* ps 玩家的面板，os 对手的面板（都是 charStats 那种）。opts.lvl 对手是第几档；opts.lvlP 开自动时替玩家打的是第几档（默认老手） */
function newArena(ps, os, seed, opts) {
  const G = baseG('arena', seed, opts), R = ARENA; G.bounds = { t: 'c', r: R.r };
  const P = mkHero(G, arenaSheet(ps), -R.gap, 0, true), O = mkHero(G, arenaSheet(os), R.gap, 0, false); G.party = [P]; P.aK = arenaTreeK(ps); O.aK = arenaTreeK(os); P.aH = arenaTreeH(ps); O.aH = arenaTreeH(os); P.aV = arenaVsK(ps, os.cls); O.aV = arenaVsK(os, ps.cls);
  O.team = 1; O.def = { n: O.name, art: ['human', 'duel', 1] }; O.mob = ''; O.elite = 0; O.reset = false;      // 画面那一层把队伍 1 当怪画：给它一份「人形怪」的长相（LOOK.duel 由画面那层填）
  for (const u of [P, O]) { u.threat = {}; u.combat = true; u.ccI = 0; u.rtI = 0; u.face = u === P ? 0 : PI; u.aa = arenaBrain(ARENA_AI[u === P ? (opts && opts.lvlP !== undefined ? opts.lvlP : 1) : (opts && opts.lvl) || 0]) }
  P.target = O.id; O.target = P.id; G.pull = true; G.calm = 0;
  G.arena = { a: P, b: O, cd: R.cd, t: 0, lvl: (opts && opts.lvl) || 0, sideA: [P], sideB: [O], why: '' };
  return G;
}
function arenaBrain(D) { return { d: D, think: D.gap[1], cseen: null, cTry: false, cAt: 0, defId: '', defT: 0, dz: 0, dzGo: false, dzT: 0, trap: {}, held: false, kite: false, fleeT: 0, side: 0 } }
/* 换边：把 u 当成「队伍 0 的英雄」、对面当成「队伍 1 的怪」跑一段内核代码，跑完换回来。
   顺手把竞技场的折扣补上：u 给对面上的眩晕 / 定身 / 减速按竞技场的系数缩短，u 身上新套的护盾打折。 */
function arenaAs(G, u, f, fn) {
  const A = G.arena, ut = u.team, ft = f.team, fk = f.kind, pt = G.party, rb = hasBuff(f, 'root'), sb = hasBuff(f, 'slow'), st0 = f.stun, rt0 = rb ? rb.t : 0, sl0 = sb ? sb.t : 0, sh0 = u.shield;
  u.team = 0; f.team = 1; f.kind = 'mob'; G.party = u === A.a ? A.sideA : A.sideB;
  try { fn() } finally { u.team = ut; f.team = ft; f.kind = fk; G.party = pt }
  if (u.shield > sh0 + 1e-6) u.shield = Math.max(sh0, u.shield * ARENA.shieldK);
  if (!f.alive) return;
  if (f.stun > st0 + 1e-6) arenaCC(G, f, 'stun', f.stun, st0);
  const r = hasBuff(f, 'root'); if (r && r.t > rt0 + 1e-6) arenaCC(G, f, 'root', r.t, rt0);
  const s = hasBuff(f, 'slow'); if (s && s.t > sl0 + 1e-6) arenaCC(G, f, 'slow', s.t, sl0);
}
/* 给 f 上一个控制：t 是内核按打怪算的时间，old 是原来还剩多久。眩晕和定身解开以后有几秒不会再中 */
function arenaCC(G, f, k, t, old) {
  const R = ARENA;
  if (k === 'stun') {
    if (f.ccI > 0) { f.stun = old; ev(G, { k: 'aCc', t: f.id, cc: 'imm' }); return }
    f.stun = Math.max(old, t * R.stunK); f.ccI = f.stun + R.ccGap; if (f.cast) cancelCast(G, f); f.dash = null; f.act = 'stag'; f.actT = 0; ev(G, { k: 'aCc', t: f.id, cc: 'stun', d: f.stun });
  } else if (k === 'root') {
    if (f.rtI > 0) { if (old > 0) addBuff(f, 'root', old); else rmBuff(f, 'root'); ev(G, { k: 'aCc', t: f.id, cc: 'imm' }); return }
    const d = Math.max(old, t * R.rootK); addBuff(f, 'root', d); f.rtI = d + R.ccGap; ev(G, { k: 'aCc', t: f.id, cc: 'root', d });
  } else addBuff(f, 'slow', Math.max(old, t * R.slowK));
}
/* 治疗的折扣：基础折扣 × 职业系数 × 越拖越低 */
function arenaHealK(G, src) {
  const R = ARENA, t = G.arena.t, damp = t <= R.dampAt ? 1 : Math.max(R.dampMin, 1 - (1 - R.dampMin) * (t - R.dampAt) / (R.time - R.dampAt));
  return R.healK * damp * (src ? (R.heal[src.cls] || 1) * (src.aH || 1) : 1);
}
/* 伤害：两边都是英雄。跟 dealDmg 一个算法，只是不看队伍——攻的一方吃 heroMul 和暴击，守的一方的保命技能都算 */
function arenaDmg(G, src, tg, amt, o) {
  if (!tg.alive || G.state !== 'play') return 0; o = o || {};
  if (src && src !== tg) amt *= heroMul(G, src, tg, o) * (src.aK || 1) * (src.aV || 1);      // 天赋的各种加成 × 竞技场的天赋系数 × 职业对职业的系数
  if (G.t2on) { amt = tal2Taken(G, src, tg, amt, o); if (!(amt > 0)) return 0 }      /* 天赋第二层以后的减伤（21_tal2.js） */
  if (hasBuff(tg, 'immune')) { ev(G, { k: 'miss', t: tg.id }); return 0 }                                                                   // 圣盾
  if (tg.wl) amt *= khWlTaken(tg);                                                                                                          // 术士护身
  if (hasBuff(tg, 'bell')) amt *= .4;                                                                                                       // 金钟
  if (o.melee && src && src !== tg && src.alive && hasBuff(tg, 'reflect')) { amt *= .5; arenaDmg(G, tg, src, amt, { nocrit: 1 }) }          // 盾反：减半，弹回去
  if (o.melee && hasBuff(tg, 'evade')) { ev(G, { k: 'miss', t: tg.id }); return 0 }                                                         // 闪避
  let d = o.raw ? amt : amt * src.pow * src.dmgK;
  if(tg.sec && !(d=khGuard(G,src,tg,d,o)))return 0;
  if (o.phys && tg.armor) d *= 1 - tg.armor * ARENA.armK;
  if (hasBuff(tg, 'wall')) d *= .5;
  let crit = false; if (src && src !== tg && !o.nocrit && G.rnd() < critChance(G, src, tg, o)) { d *= 1.6 + (src.t2 ? tal2CritDmg(src) : 0); crit = true; if (src.flags && src.flags.fury) addStk(src, 'fury', 5 + (src.flags.t_furymax || 0), 8) }
  d = Math.floor(d + .5); let abs = 0;
  if (tg.shield > 0) { abs = Math.min(tg.shield, d); tg.shield -= abs; d -= abs; if (tg.shield <= 0) wardEnd(G, tg) }
  tg.hp -= d; tg.taken += d; tg.hitT = .2; if (src) src.dmg += d + abs;
  if (tg.cls === 'warrior' && d > 0) gainRes(tg, (2 + d / (60 * tg.pow * ARENA.hpK)) * (tg.rageK || 1));      // 生命乘了 2.5、伤害没乘：挨打涨的怒气按原来的比例算
  if(src?.sec?.leech&&d>0&&src!==tg)khLeech(G,src,Math.min(d,tg.hp+d));
  if(src?.cls==='warrior')khWarHit(G,src,tg,d+abs,crit,o);
  if (crit && src.flags.lifecrit) healU(G, src, src, src.hpMax * .03, 1);
  ev(G, { k: 'dmg', s: src ? src.id : 0, t: tg.id, v: d, abs, crit, av: 0, wl: src?.wl ? khWlMark(o) : undefined });
  if (G.t2on) tal2Hit(G, src, tg, d, crit, o, abs);      /* 天赋第二层以后（21_tal2.js） */
  if (tg.hp <= 0) arenaKill(G, tg);
  return crit ? -d - 1 : d;
}
function arenaKill(G, u) {
  if(u.cls==='warrior')u.khSuddenUntil=0;
  u.alive = false; u.hp = 0; u.cast = null; u.bc = null; u.queue = null; u.mx = u.my = 0; u.moving = 0; u.buffs.length = 0; u.shield = 0; u.act = 'die'; u.actT = 0; u.dash = null; u.deadT = 0;
  ev(G, { k: 'die', u: u.id }); if (u === G.arena.a) G.st.deaths++;
  arenaEnd(G, u === G.arena.b ? 'win' : 'lose', 'ko');
}
function arenaEnd(G, res, why) { if (G.state !== 'play') return; G.result = res; G.arena.why = why; G.state = 'ending'; G.endIn = 2; ev(G, { k: 'aEnd', res, why }) }
/* 打断：断掉读条，所有要读条的技能锁几秒 */
function arenaIntr(G, u, tg) {
  const c = tg.cast; if (!c) return false;
  tg.cast = null; tg.queue = null; tg.act = 'stag'; tg.actT = 0; G.st.intr++;
  for (const id of tg.sk) if (id && SK[id].cast > 0) tg.cds[id] = Math.max(tg.cds[id] || 0, ARENA.lock);
  ev(G, { k: 'intr', by: u.id, t: tg.id, n: c.sk.n }); return true;
}
/* ---------- 对手的脑子（开着自动时玩家的角色也走这一套） ----------
   四件事，各有各的反应时间：打断、开保命技能、走位（躲地上的东西、近战贴人、远程拉开）、出手（复用 botAct 的出手顺序）。 */
function arenaAway(G, u, f) {      // 背着对面跑；快到墙了就贴着墙切过去
  let vx = u.x - f.x, vy = u.y - f.y; const d = len2(vx, vy); if (d < 1) { vx = 1; vy = 0 } else { vx /= d; vy /= d }
  if (G.bounds.t === 'r') {      /* 方形的场地（战场）：快到边了就别再往边上跑，贴着边切过去；挤在角上就往中间跑 */
    const hw = G.bounds.w / 2 - 110, hh = G.bounds.h / 2 - 110; if (u.x > hw && vx > 0 || u.x < -hw && vx < 0) vx = 0; if (u.y > hh && vy > 0 || u.y < -hh && vy < 0) vy = 0;
    const l = len2(vx, vy); if (l < .2) { const c = len2(u.x, u.y) || 1; return [-u.x / c, -u.y / c] } return [vx / l, vy / l];
  }
  const cd = len2(u.x, u.y), lim = G.bounds.r - 80, a = u.aa;
  if (cd > lim) { const nx = u.x / cd, ny = u.y / cd, tx = -ny, ty = nx, dot = tx * vx + ty * vy, sg = dot > .2 ? 1 : dot < -.2 ? -1 : (a.side || (u.id % 2 ? 1 : -1)); a.side = sg; vx = tx * sg - nx * .45; vy = ty * sg - ny * .45; const l = len2(vx, vy); vx /= l; vy /= l } else a.side = 0;
  return [vx, vy];
}
function arenaMove(G, u, f, d, dt) {
  const a = u.aa, D = a.d, rnd = G.rnd, melee = aMelee(u), fmelee = aMelee(f);
  // 1) 地上的危险：对面的灼地、箭雨、毒雾，马上要炸的爆裂陷阱和坠焰。看没看见、多久反应过来，按档次来
  let dz = null, dr = 0;
  for (const z of G.fz) if (z.by === f.id && len2(u.x - z.x, u.y - z.y) <= z.r + 8) { if (melee && z.k === 'holy' && len2(f.x - z.x, f.y - z.y) <= z.r && u.hp > u.hpMax * .35) continue; dz = z; dr = z.r; break }      // 对面站在自己的灼地里：近战只好进去打，血少了才出来
  if (!dz) for (const p of G.proj) if (p.k === 'meteor' && p.s === f.id && p.t > .12 && len2(u.x - p.x, u.y - p.y) <= 95 + u.r + 8) { dz = p; dr = 95 + u.r; break }
  if (dz) {
    if (a.dz !== dz.id) { a.dz = dz.id; a.dzGo = rnd() < D.dodgeP; a.dzT = lerp(D.dodgeT[0], D.dodgeT[1], rnd()) }
    a.dzT -= dt;
    if (a.dzGo && a.dzT <= 0 && !hasBuff(u, 'root')) {
      let vx = u.x - dz.x, vy = u.y - dz.y; const l = len2(vx, vy); if (l < 4) { const v = arenaAway(G, u, f); vx = v[0]; vy = v[1] } else { vx /= l; vy /= l }
      const ex = dz.x + vx * (dr + 24), ey = dz.y + vy * (dr + 24), cd = len2(u.x, u.y);
      if (len2(ex, ey) > G.bounds.r - u.r && cd > 1) { vx -= u.x / cd * 1.2; vy -= u.y / cd * 1.2; const l2 = len2(vx, vy) || 1; vx /= l2; vy /= l2 }      // 往外走会撞墙：朝场子中间偏
      u.mx = vx; u.my = vy; return;
    }
  } else a.dz = 0;
  if (hasBuff(u, 'root')) return;
  // 2) 近战：贴上去；看见夹子就绕开
  if (melee) {
    if (d <= u.r + MELEE_R - 16) return;
    let vx = f.x - u.x, vy = f.y - u.y; const l = len2(vx, vy) || 1; vx /= l; vy /= l;
    for (const t of G.traps) if (t.by === f.id) {
      if (a.trap[t.id] === undefined) a.trap[t.id] = rnd() < D.trapSee ? 1 : 0; if (!a.trap[t.id]) continue;
      const tx = t.x - u.x, ty = t.y - u.y, al = tx * vx + ty * vy, pe = vx * ty - vy * tx;
      if (al > -10 && al < l && Math.abs(pe) < t.r + u.r + 14) { const s = pe >= 0 ? -1 : 1, nx = vx - vy * s * 1.3, ny = vy + vx * s * 1.3, nl = len2(nx, ny); vx = nx / nl; vy = ny / nl; break }
    }
    u.mx = vx; u.my = vy; return;
  }
  // 3) 远程：够不着就靠近；对面是近战，被定住、减速、晕住的时候拉开距离（拉不拉，在它被控住的那一刻定）
  const rng = CLS[u.cls].rng || 440;
  if (d > rng - 30) { const l = dist(u, f) || 1; u.mx = (f.x - u.x) / l; u.my = (f.y - u.y) / l; return }
  if (!fmelee) return;
  const held = f.stun > 0 || !!hasBuff(f, 'root') || !!hasBuff(f, 'slow');
  if (held && !a.held) a.kite = rnd() < D.kite; a.held = held;
  if (a.fleeT > 0) a.fleeT -= dt;
  const want = hasBuff(f, 'root') || f.stun > 0 ? 160 : 250, busy = u.cast && u.cast.t > u.cast.dur * .5;      // 读条过半了就读完
  if (((held && a.kite) || a.fleeT > 0) && d < want && !busy) { const v = arenaAway(G, u, f); u.mx = v[0]; u.my = v[1] }
}
/* 该不该开保命技能：返回要用的那个技能，没有就是 ''。big = 对面的大招读条过半 */
function arenaDef(G, u, f, d) {
  const hp = u.hp / u.hpMax, fm = aMelee(f), fc = f.cast, big = !!(fc && ARENA_BIG[fc.id] && fc.sk.tg === 'enemy' && fc.t > fc.dur * .5), has = id => u.sk.indexOf(id) >= 0 && !((u.cds[id] || 0) > 0) && u.res >= skv(u, id, 'cost');
  const hit = fm && d < 90;      // 近战贴在脸上
  switch (u.cls) {
    case 'warrior': if (hit && hp < .8 && has('w_reflect')) return 'w_reflect'; if ((hp < .5 || big) && has('w_wall') && !hasBuff(u, 'reflect')) return 'w_wall'; break;
    case 'paladin': if ((hp < .3 || (big && hp < .55)) && has('pl_shield')) return 'pl_shield'; if (hp < .6 && u.shield <= 0 && has('pl_ward')) return 'pl_ward'; if (hp < .5 && has('pl_dawn') && u.gcd <= 0) return 'pl_dawn'; break;
    case 'priest': if ((hp < .5 || big) && has('p_bell')) return 'p_bell'; if (hp < .7 && has('p_bloom') && u.gcd <= 0 && !u.cast) return 'p_bloom'; break;
    case 'mage': if (hit && u.gcd <= 0 && !u.cast) { if (has('m_freeze') && !(f.rtI > 0)) return 'm_freeze'; if (has('m_ring') && !(f.rtI > 0)) return 'm_ring' } if (hit && f.stun <= 0 && !hasBuff(f, 'root') && has('m_blink')) return 'm_blink'; break;
    case 'hunter': if (fm && d < 150 && u.gcd <= 0 && !u.cast && !(f.rtI > 0) && has('h_trap') && !G.traps.some(t => t.by === u.id)) return 'h_trap'; if (hit && f.stun <= 0 && !hasBuff(f, 'root') && has('h_roll')) return 'h_roll'; break;
    case 'warlock': if ((hp < .7 || big) && u.shield <= 0 && has('wl_shell')) return 'wl_shell'; break;
    case 'rogue': if (hit && hp < .85 && has('r_evade')) return 'r_evade'; break;
  }
  return '';
}
/* X 是给战场（23_bg.js）留的口子，竞技场里不传：X.mv 换一种走位、X.foes 身边的一群敌人（范围技能看它数人）、X.hk 治疗折扣怎么算 */
function arenaAI(G, u, f, dt, X) {
  const a = u.aa, D = a.d, rnd = G.rnd; u.mx = u.my = 0; u.target = f.id; if (u.dash || u.stun > 0) return;
  const d = dist(u, f) - f.r, ik = INTR_SK[u.cls], rdy = id => u.sk.indexOf(id) >= 0 && !((u.cds[id] || 0) > 0);
  // —— 打断：看见对面抬手，决定断不断（大招和治疗更想断）、多久反应过来；反应慢了它就读完了
  const fc = f.cast;
  if (fc !== a.cseen) { a.cseen = fc; if (fc) { a.cTry = rnd() < D.intrP * (ARENA_BIG[fc.id] ? 1 : .6); a.cAt = lerp(D.intrT[0], D.intrT[1], rnd()) } }
  if (fc && a.cTry && fc.t >= a.cAt && ik && rdy(ik) && castSk(G, u, ik) === 'ok') a.cTry = false;
  // —— 保命技能
  const need = arenaDef(G, u, f, d);
  if (need) {
    if (a.defId !== need) { a.defId = need; a.defT = lerp(D.defT[0], D.defT[1], rnd()) }
    a.defT -= dt;
    if (a.defT <= 0) {
      if (need === 'm_blink' || need === 'h_roll') { const v = arenaAway(G, u, f); u.mx = v[0]; u.my = v[1]; a.fleeT = .9 }      // 闪开的方向：背着对面，贴墙就沿墙
      if (SK[need].tg === 'ally') u.ftarget = u.id;
      castSk(G, u, need); a.defId = ''; if (need === 'm_ring' || need === 'm_freeze' || need === 'h_trap') a.fleeT = Math.max(a.fleeT, .6);
    }
  } else a.defId = '';
  // —— 走位
  if (u.mx === 0 && u.my === 0) (X && X.mv || arenaMove)(G, u, f, d, dt);
  // —— 出手：公共冷却转完以后还要等一小会儿（人不是每一拍都按得上），偶尔发个呆
  if (a.busy && !u.cast && a.think > .25) a.think = Math.min(a.think, lerp(D.gap[0], D.gap[1], rnd()) + u.gcd);      // 读条断了（被打断，或者自己走开了）：别傻等到原来读完的时候
  a.busy = !!u.cast; a.think -= dt; if (a.think > 0) return;
  const still = u.mx === 0 && u.my === 0, g0 = u.gcd, c0 = u.cast;
  // botAct 里按副本写的条件，一对一里到不了的几招
  if (u.cls === 'warrior' && d < 80 && rdy('w_rage')) castSk(G, u, 'w_rage');
  if (D.lvl >= 1 && ARENA_NOCAST[f.cls] && ik && rdy(ik) && f.stun <= 0) {      // 对面不读条：打断技能拿来当控制
    if (u.cls === 'paladin' && d < 300 && !(f.ccI > 0)) castSk(G, u, ik);
    else if (u.cls === 'hunter' && d < 220 && !hasBuff(f, 'slow') && !hasBuff(f, 'root')) castSk(G, u, ik);
  }
  if (u.cls === 'priest') {      // botAct 里牧师掉到半血就一直读愈合：一对一里光加血不打人是等死。只有加得比挨得快的时候才停手加血，加到七成再接着打；对面的打断在手上就先不读
    a.inT = (a.inT || 0) + dt; if (a.inT >= 3) { a.inDps = (u.taken - (a.tk0 || 0)) / a.inT; a.tk0 = u.taken; a.inT = 0 }
    const hp = u.hp / u.hpMax, fik = INTR_SK[f.cls], safe = D.lvl < 2 || !fik || f.sk.indexOf(fik) < 0 || (f.cds[fik] || 0) > 1.2;
    const mendHps = 620 * (1 + skb(u, 'p_mend', 'dmg')) * u.pow * (X && X.hk ? X.hk(G, u) : arenaHealK(G, u)) / skv(u, 'p_mend', 'cast'), worth = mendHps > (a.inDps === undefined ? 300 : a.inDps) * 1.1;
    if (hp < .45 && worth) a.heal = true; else if (hp > .72 || !worth) a.heal = false;
    if (u.gcd <= 0 && !u.cast) {
      u.ftarget = u.id;
      if (a.heal && safe && still) castSk(G, u, 'p_mend');
      else if (hp < .5 && !(u.shield <= 0 && castSk(G, u, 'p_ward') === 'ok') && !(!hasBuff(u, 'hot') && castSk(G, u, 'p_hot') === 'ok') && still && castSk(G, u, 'p_drain') !== 'ok') castSk(G, u, 'p_smite');
    }
  }
  const ft = f.target; if (!aMelee(f)) f.target = 0;      // botAct 里刺客看「目标在打我」就开闪避：对面不是近战就别开
  botAct(G, u, f, X && X.foes && X.foes.length ? X.foes : [f], still); f.target = ft;
  if (u.gcd > g0 + .3 || (u.cast && u.cast !== c0)) { a.think = Math.max(u.gcd, u.cast ? u.cast.dur : 0) + lerp(D.gap[0], D.gap[1], rnd()) + (rnd() < D.idleP ? lerp(D.idle[0], D.idle[1], rnd()) : 0) }
}
/* ---------- 每一拍 ---------- */
function arenaTick(G) {
  const dt = TICK, A = G.arena, P = A.a, O = A.b, I = G.input; if (G.state === 'over') return;
  G.tick++; G.t += dt; P.px = P.x; P.py = P.y; O.px = O.x; O.py = O.y;
  if (G.state !== 'play') { P.actT += dt; O.actT += dt; if (G.state === 'ending') { G.endIn -= dt; if (G.endIn <= 0) G.state = 'over' } return }
  G.calm = 0; I.pot = 0;
  if (A.cd > 0) {      // 倒计时：两边都不能动
    const n0 = Math.ceil(A.cd - 1e-9); A.cd -= dt; I.press.length = 0; I.cycle = 0; I.target = 0; I.ftarget = -1; P.actT += dt; O.actT += dt;
    if (A.cd <= 1e-9) { A.cd = 0; ev(G, { k: 'aGo' }) } else { const n = Math.ceil(A.cd - 1e-9); if (n !== n0) ev(G, { k: 'aCount', n }) }
    return;
  }
  A.t += dt; for (const u of [P, O]) { if (u.ccI > 0) u.ccI -= dt; if (u.rtI > 0) u.rtI -= dt }
  const manual = !G.auto || I.mx > .05 || I.mx < -.05 || I.my > .05 || I.my < -.05; G.manual = manual;      // 开着自动，摇杆一动就归手动
  arenaAs(G, P, O, () => {
    if (manual) applyInput(G, P, I);
    else { inputPick(G, P, I, true); for (const i of I.press) if (P.sk[i]) castSk(G, P, P.sk[i], true); I.press.length = 0; arenaAI(G, P, O, dt) }
  });
  arenaAs(G, O, P, () => arenaAI(G, O, P, dt));
  // 身上的状态、读条、普攻、走路。对手先算：两边同一拍倒下算玩家赢
  if (O.alive && G.state === 'play') arenaAs(G, O, P, () => unitUpdate(G, O, dt));
  if (P.alive && G.state === 'play') arenaAs(G, P, O, () => unitUpdate(G, P, dt));
  arenaProj(G, dt); arenaGround(G, dt);
  O.bc = O.alive && O.cast ? { id: 'cast', n: O.cast.sk.n, t: O.cast.t, dur: O.cast.dur, intr: 1 } : null;      // 给画面看的：对手头上的读条、技能盘上的「打断！」
  if (G.state === 'play' && A.t >= ARENA.time) { const pa = P.hp / P.hpMax, pb = O.hp / O.hpMax; arenaEnd(G, pa > pb + .005 ? 'win' : pb > pa + .005 ? 'lose' : 'draw', 'time') }      // 到时间：按剩下的血量百分比判
}
/* 飞行物：追着目标飞；坠焰和爆裂陷阱到点炸一片 */
function arenaProj(G, dt) {
  for (let i = G.proj.length - 1; i >= 0; i--) {
    const p = G.proj[i]; if (G.state !== 'play') break; const src = G.byId[p.s];
    if (p.k === 'meteor') { p.t -= dt; if (p.t <= 0) { G.proj.splice(i, 1); ev(G, { k: 'boom', x: p.x, y: p.y, r: 95, fire: 1 }); if (src) { const e = aFoe(G, src); if (e.alive && len2(e.x - p.x, e.y - p.y) - e.r <= 95) arenaDmg(G, src, e, p.dmg, { raw: 1 }) } } continue }
    const tg = G.byId[p.tid]; if (!tg || !tg.alive || !src) { G.proj.splice(i, 1); continue }
    p.px = p.x; p.py = p.y; const dx = tg.x - p.x, dy = tg.y - p.y, d = len2(dx, dy), st = p.spd * dt;
    if (d <= st + tg.r * .6) {
      if (src.t2) src.t2p = p;      /* 天赋第二层以后：这一下是哪种飞行物（21_tal2.js） */
      G.proj.splice(i, 1); ev(G, { k: 'hit', p: p.k, t: tg.id }); const r = khProjectileDamage(G,src,tg,p);
      if (src.t2) tal2Proj(G, src, tg, p, r);
      if (p.slow && p.khLanded && tg.alive) { addBuff(tg, 'chill', 5); const s = hasBuff(tg, 'slow'); arenaCC(G, tg, 'slow', p.slow, s ? s.t : 0) }
      if (p.hs && r < 0) khOldStreak(G,src);
    } else { p.x += dx / d * st; p.y += dy / d * st }
  }
}
/* 地上的：灼地、箭雨、毒雾每半秒伤一次；夹子踩上就定住 */
function arenaGround(G, dt) {
  for (let i = G.fz.length - 1; i >= 0; i--) {
    const f = G.fz[i]; f.t -= dt; f.acc += dt; const src = G.byId[f.by];
    if (f.acc >= .5 && src) { f.acc -= .5; const e = aFoe(G, src); if (e.alive && len2(e.x - f.x, e.y - f.y) - e.r <= f.r) arenaDmg(G, src, e, f.dmg, { nocrit: 1 }) }
    if (f.t <= 0 || !src) G.fz.splice(i, 1);
  }
  for (let i = G.traps.length - 1; i >= 0; i--) {
    const tr = G.traps[i]; tr.t -= dt; const src = G.byId[tr.by], e = src ? aFoe(G, src) : null;
    if (e && e.alive && G.state === 'play' && len2(e.x - tr.x, e.y - tr.y) - e.r <= tr.r) {
      G.traps.splice(i, 1); ev(G, { k: 'trap', x: tr.x, y: tr.y, boom: tr.boom ? 1 : 0 }); arenaDmg(G, src, e, tr.dmg, { raw: 1 });
      if (e.alive) { const r = hasBuff(e, 'root'); arenaCC(G, e, 'root', tr.root, r ? r.t : 0) }
    } else if (tr.t <= 0) G.traps.splice(i, 1);
  }
}
/* ================= 竞技场的角色那一层：对手是谁、战绩、奖励（不在确定性范围里，随机数从外面传进来） ================= */
const ARENA_NAME = { seal: ['柯恩', '薇尔', '巴隆', '艾汶', '葛雷', '洛珊', '铁眉', '霜刃'], star: ['云岫', '赤松', '白蘅', '玄戈', '青梧', '阿蛮', '孤山', '夜雨'] };
function arenaRec(ch) { return ch.arena || (ch.arena = { w: 0, l: 0, s: 0, b: 0 }) }      // 胜、负、连胜、最高连胜：存在角色存档里
const arenaTier = ch => { const w = arenaRec(ch).w; return w < 3 ? 0 : w < 8 ? 1 : w < 20 ? 2 : 3 };
const arenaOpen = ch => !!ch && ch.lv >= ARENA.minLv;
const arenaGold = (ch, tier) => Math.round((8 + ch.lv) * (1 + .25 * tier)) + Math.min(5, arenaRec(ch).s) * 2;      // 赢一场给多少金币：等级、档次、连胜
/* 给对手点天赋：一系点到底（tree 这一系，22 点），剩下的点副系（下一系），再下一系（按 pts 封顶）；学到的技能先顶掉一对一里没用的那个 */
function arenaBuild(ch, tree, pts) {
  const T = TREE[ch.cls]; pts = Math.min(pts, talPoints(ch.lv)); ch.tal = {}; ch.bar = CLS[ch.cls].sk.slice(); let n = 0;
  const add = id => { if (n >= pts || !talCan(ch, id)) return false; ch.tal[id] = (ch.tal[id] || 0) + 1; n++; return true };
  for (let k = 0; k < T.length; k++) for (const t of T[(tree + k) % T.length].t) for (let i = 0; i < t.max; i++) add(t.id);
  if (ch.cls === 'warlock') return khWlBar(ch);      // 术士两系各一套技能，天赋技能有自己的格子
  lvLearn(ch);      /* 随等级学的输出技能（战士裂锋）先占挑衅的位置，天赋技能再按原来的顺序放：这样冲锋、盾击留着，副系的技能让出来（13_talents.js） */
  const D = ARENA_DROP[ch.cls];
  for (const id in ch.tal) { const t = TAL[id]; if (!t.learn || ch.bar.indexOf(t.learn) >= 0) continue; let j = -1; for (const x of D.first.concat([t.rep], D.then)) if (j < 0 && !(D.keep && D.keep(ch) === x)) j = ch.bar.indexOf(x); if (j >= 0) ch.bar[j] = t.learn }
  return ch;
}
/* 造一个对手：对面阵营的种族和行头、随机职业、带一套天赋；强度和耐力对齐玩家，再乘这一档的系数。
   opt 可以指定 { cls, tree, tier, race, name }（测试用）。返回 { ch, ps, tier, tree } */
function arenaFoe(ch, rnd, opt) {
  opt = opt || {}; const rec = arenaRec(ch), tier = opt.tier !== undefined ? opt.tier : arenaTier(ch), D = ARENA_AI[tier], me = charStats(ch,true);
  const fac = ch.fac === 'seal' ? 'star' : 'seal', races = FAC[fac].races, pick = a => a[Math.floor(rnd() * a.length)];
  const cls = opt.cls || pick(CLS_LIST), race = opt.race || pick(races), tree = opt.tree !== undefined ? opt.tree : Math.floor(rnd() * TREE[cls].length), o = newChar(fac, race, cls, opt.name || pick(ARENA_NAME[fac])); o.lv = ch.lv;
  for (const s of SLOTS) { const id = s === 'trinket' ? (ch.lv >= 9 ? 'g_trk_2' : ch.lv >= 4 ? 'g_trk_1' : '') : greenFor(cls, s, tierOf(ch.lv)); if (id && ITEM[id]) o.eq[s] = id }
  arenaBuild(o, tree, Math.floor(talPoints(o.lv) * D.talK + .5));
  const ps=arenaFoeStats(me,o,tier,rec.s);
  return { ch: o, ps, tier, tree };
}
function arenaFoeStats(me,o,tier,streak){
  const cls=o.cls, ps=charStats(o,true), k = ARENA_AI[tier].statK * (tier >= 2 ? 1 + Math.min(.12, .02 * streak) : 1);      // 高手和宗师随连胜增长，最多 +12%
  if(tier===3){
    // 先扣掉对手原有全能再应用新值，保留职业天赋、专精和种族的独立加成。
    const s=ps.sec,vers=me.sec.vers*.9,factor=(1+vers)/(1+s.vers);
    s.crit=ps.crit=me.crit*.9;
    s.haste=me.sec.haste*.9;s.speed=1/(1+s.haste);
    s.vers=vers;s.taken=1-vers*.5;
    ps.dmgP*=factor;ps.healP*=factor;s.heal*=factor;
  }
  ps.pow = me.pow * k; ps.power = Math.round(ps.pow * 100); ps.hpMax = Math.round(CLS[cls].hp * me.sta / 100 * k); ps.gear = Object.assign({}, ps.gear, { look: Math.min(2,tier) }); ps.atw = TREE[cls].map((t, i) => talSpent(o, i));      // 行头跟着档次走：新手普通装、老手精良、高手高阶
  return ps;
}
/* 打完记一笔：赢了给金币、连胜 +1；输了连胜清零；平局不动。返回 { gold, rec, up } up = 这一场打完升了一档 */
function arenaDone(ch, res, tier) {
  const rec = arenaRec(ch), t0 = arenaTier(ch); let gold = 0;
  if (res === 'win') { gold = arenaGold(ch, tier); ch.gold += gold; rec.w++; rec.s++; if (rec.s > rec.b) rec.b = rec.s } else if (res === 'lose') { rec.l++; rec.s = 0 }
  return { gold, rec, up: arenaTier(ch) > t0 };
}

