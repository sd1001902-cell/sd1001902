/* ================= 战场「裂星原」：阵营对阵营，8 对 8，抢三个据点 =================
   内核那一半（确定性的，node 里能直接跑）+ 文件末尾角色那一层（谁上场、战绩、荣誉）。画面和页面在 66_bg.js。
   做法跟竞技场一样是「换边」：轮到哪一边，就把这一边的八个人临时当成队伍 0 的英雄、对面八个当成队伍 1 的怪，
   原封不动地跑 castSk / doSkill / botAct / unitUpdate，跑完换回来（bgAs）。场外（画面、点选）的时候玩家这一边永远是队伍 0。
   电脑出手用的就是竞技场对手那一套脑子（arenaAI：打断、保命、躲地上的东西、出手顺序、反应时间和失误），
   这里只加三样「战场才有」的：每边一个排兵的（bgPlan：谁守点、谁抢点、谁去帮快丢的点）、挑打谁（bgPick：追残血、先打治疗）、站哪儿（bgMove：守点的远程站在圈里打）。
   内核里加了四个入口（20_sim.js 各一行，都是「G.kind === 'bg' 才走」）：tickG → bgTick；dealDmg → bgDmg；healU → bgHealK；tryIntr → bgIntr。
   确定性的规矩照旧：只用 G.rnd、dsin / dcos / datan2。平衡只调这一页的 BG（战场专用系数），不动野外、副本、竞技场的数值。 */
const BG = {
  w: 3200, h: 1700,                                                  // 场地多大（世界坐标，正中是原点；西陆在左、东土在右）
  spawn: { seal: [-1400, 0], star: [1400, 0] }, spR: 170,            // 两边的出生点；圈里对面的人进不来，自己人回血
  pts: [{ id: 'que', n: '石阙', x: -700, y: -300 }, { id: 'xing', n: '星骸坑', x: 0, y: 140 }, { id: 'feng', n: '烽燧台', x: 700, y: -300 }],      // 三个据点：西边、正中、东边
  R: 120,                                                            // 据点的圈
  capT: 7, capN: .35, capMax: 2,                                     // 一个人把空点占下来要 7 秒（对面的点先拔掉再占，14 秒）；圈里每多一个人快 35%，最多两倍
  back: .08,                                                         // 圈里没人：每秒往原来的主人那边回 8%（没主人就回到空）
  win: 1000, rate: 1.5, all: 1.5,                                    // 先到 1000 分的赢；每个据点每秒 1.5 分；三个全占再乘 1.5（全电脑模拟一局平均 7 分钟）
  time: 480, cd: 4, respawn: 8,                                      // 时限 8 分钟（到点分高的赢）；开局倒计时 4 秒；死了 8 秒后在出生点出来
  hpK: 2, healK: .6, shieldK: .6, armK: .5,                          // 生命乘 2（再乘竞技场那张按职业的表）；治疗、护盾打六折；护甲只算一半
  stunK: .75, rootK: .7, slowK: .7, ccGap: 7, lock: 3,               // 控制打折、解开后 7 秒内不会再中同一种；读条被断锁 3 秒（跟竞技场一样）
  heal: { warrior: 1, paladin: 1, hunter: 1, rogue: 1, priest: 1, mage: 1, warlock: 1 },      // 各职业的治疗系数（留着调）
  regen: .08,                                                        // 站在自家出生点里每秒回 8% 生命
  lvl: 1, minLv: 10, team: 8,                                        // 电脑用竞技场「老手」那一档的脑子；10 级起能进；一边 8 个人
};
/* 一边 8 个人的位置：1 坦克、2 治疗、5 输出。每个位置能出哪些职业和天赋系（[职业, 主修哪一系]） */
const BG_SLOT = ['tank', 'heal', 'heal', 'dps', 'dps', 'dps', 'dps', 'dps'];
const BG_PICK = {
  tank: [['warrior', 0], ['paladin', 0]],
  heal: [['priest', 0], ['priest', 1], ['paladin', 1]],
  dps: [['mage', 0], ['mage', 1], ['mage', 2], ['hunter', 0], ['hunter', 1], ['hunter', 2], ['rogue', 0], ['rogue', 1], ['rogue', 2], ['warrior', 1], ['warrior', 2], ['paladin', 2], ['priest', 2], ['mage', 0], ['hunter', 2], ['rogue', 1]],
};
const bgSafe = (G, e) => { const sp = BG.spawn[G.bg.fac[e.side]]; return len2(e.x - sp[0], e.y - sp[1]) < BG.spR + 30 };      // 站在自家出生点里：不追进去
/* 战场里的面板：不带全队增益、不带药水；生命 = 平时 × 2 × 竞技场那张按职业的表（板甲本来就厚，布甲补一点） */
function bgSheet(ps) { const o = Object.assign({}, ps); o.sk = ps.sk.slice(0, SK_SLOTS); o.sk.push(''); o.pot = 0; o.hpMax = Math.round(ps.hpMax * BG.hpK * arenaHpK(ps)); return o }
/* A、B：两边各 8 张面板（charStats 那种，带 atw）。A[0] 是玩家。opts.lvl 电脑是第几档的脑子；opts.lvlP 开自动时替玩家打的那一档 */
function newBg(A, B, seed, opts) {
  opts = opts || {}; const G = baseG('bg', seed, opts); G.bounds = { t: 'r', w: BG.w, h: BG.h };
  const fa = A[0].fac === 'star' ? 'star' : 'seal', fb = fa === 'seal' ? 'star' : 'seal', lvl = opts.lvl !== undefined ? opts.lvl : BG.lvl, lvlP = opts.lvlP !== undefined ? opts.lvlP : BG.lvl;
  const S = G.bg = { fac: [fa, fb], sides: [[], []], pts: BG.pts.map((p, i) => ({ i, x: p.x, y: p.y, own: -1, last: -1, v: 0, n: [0, 0] })), sc: [0, 0], t: 0, cd: BG.cd, why: '', caps: 0, flips: 0, lost: 0, kills: [0, 0], planT: [.3, .8], ord: [], snap: [], X: null, Xh: null };
  [A, B].forEach((L, s) => {
    const sp = BG.spawn[S.fac[s]], dir = sp[0] < 0 ? 1 : -1;
    L.forEach((ps, i) => {
      const me = s === 0 && i === 0, u = mkHero(G, bgSheet(ps), sp[0] + dir * (Math.floor(i / 4) * 50 - 25), sp[1] + (i % 4 - 1.5) * 46, me);
      u.side = s; u.team = s; u.bk = u.kind; u.nm = ps.name; if (s === 0 && !me) u.name = '';      // 自己人的名字由 66_bg.js 用蓝绿色画（原来那一行灰字就不画了）
      u.threat = {}; u.combat = true; u.ccI = 0; u.rtI = 0; u.face = dir > 0 ? 0 : PI; u.aK = arenaTreeK(ps); u.aH = 1;
      u.def = { n: ps.name, art: ['human', 'bg' + u.id, 1] }; u.mob = ''; u.elite = 0; u.reset = false;      // 画面那一层把队伍 1 当怪画：LOOK['bg' + id] 由 66_bg.js 填
      u.aa = arenaBrain(ARENA_AI[me ? lvlP : lvl]); u.bgai = { goal: -1, next: -1, wait: 0, ox: 0, oy: 0, tid: 0, tT: 0, dz: 0, dzGo: false, dzT: 0, hx: sp[0], hy: sp[1], hm: false };
      u.kb = 0; u.hk = 0; u.dd = 0; u.caps = 0; u.resT = 0; u.hitBy = {};
      S.sides[s].push(u);
    });
  });
  G.party = [G.player]; G.pull = true; G.calm = 0;
  S.ord = [0, 1].map(s => { const sp = BG.spawn[S.fac[s]]; return [0, 1, 2].sort((a, b) => len2(BG.pts[a].x - sp[0], BG.pts[a].y - sp[1]) - len2(BG.pts[b].x - sp[0], BG.pts[b].y - sp[1])) });      // 离自家近的在前：自家门口、正中、对面门口
  S.X = { mv: bgMove, foes: null, hk: bgHealK }; S.Xh = { mv: bgHealMove, foes: null, hk: bgHealK };
  for (const s of [0, 1]) { bgPlan(G, s); for (const u of S.sides[s]) { u.bgai.wait = 0; bgTake(G, u) } }      // 开局就知道去哪，不用等
  return G;
}
/* 升级、换装、改天赋以后（开过面板回来）：场上的玩家换成新面板，还是战场的算法 */
function bgRefresh(G, ps) { refreshHero(G, bgSheet(ps)); G.player.aK = arenaTreeK(ps) }
/* 换边：把 s 这一边当成队伍 0 的英雄、对面当成队伍 1 的怪，跑一段内核代码，跑完换回来。
   顺手把战场的折扣补上：这一边给对面上的眩晕 / 定身 / 减速按战场的系数缩短；这一边身上新套的护盾打折 */
function bgAs(G, s, fn) {
  const S = G.bg, U = G.units, sn = S.snap, pt = G.party; let k = 0;
  for (const v of U) { if (v.side === s) { v.team = 0; v.kind = v.bk; sn[k++] = v.shield } else { v.team = 1; v.kind = 'mob'; const rb = hasBuff(v, 'root'), sb = hasBuff(v, 'slow'); sn[k++] = v.stun; sn[k++] = rb ? rb.t : 0; sn[k++] = sb ? sb.t : 0 } }
  G.party = S.sides[s];
  try { fn() } finally { for (const v of U) { v.team = v.side; v.kind = v.bk } G.party = pt }
  k = 0;
  for (const v of U) {
    if (v.side === s) { const sh0 = sn[k++]; if (v.shield > sh0 + 1e-6) v.shield = Math.max(sh0, v.shield * BG.shieldK); continue }
    const st0 = sn[k++], rt0 = sn[k++], sl0 = sn[k++]; if (!v.alive) continue;
    if (v.stun > st0 + 1e-6) bgCC(G, v, 'stun', v.stun, st0);
    const r = hasBuff(v, 'root'); if (r && r.t > rt0 + 1e-6) bgCC(G, v, 'root', r.t, rt0);
    const sl = hasBuff(v, 'slow'); if (sl && sl.t > sl0 + 1e-6) bgCC(G, v, 'slow', sl.t, sl0);
  }
}
/* 给 f 上一个控制：t 是内核按打怪算的时间，old 是原来还剩多久。眩晕和定身解开以后有几秒不会再中（跟 arenaCC 一个算法，系数用战场的） */
function bgCC(G, f, k, t, old) {
  if (k === 'stun') {
    if (f.ccI > 0) { f.stun = old; ev(G, { k: 'bgCc', t: f.id, cc: 'imm' }); return }
    f.stun = Math.max(old, t * BG.stunK); f.ccI = f.stun + BG.ccGap; if (f.cast) cancelCast(G, f); f.dash = null; f.act = 'stag'; f.actT = 0; ev(G, { k: 'bgCc', t: f.id, cc: 'stun', d: f.stun });
  } else if (k === 'root') {
    if (f.rtI > 0) { if (old > 0) addBuff(f, 'root', old); else rmBuff(f, 'root'); ev(G, { k: 'bgCc', t: f.id, cc: 'imm' }); return }
    const d = Math.max(old, t * BG.rootK); addBuff(f, 'root', d); f.rtI = d + BG.ccGap; ev(G, { k: 'bgCc', t: f.id, cc: 'root', d });
  } else addBuff(f, 'slow', Math.max(old, t * BG.slowK));
}
function bgHealK(G, src) { return BG.healK * (src ? BG.heal[src.cls] || 1 : 1) }
/* 伤害：跟 arenaDmg 一个算法——攻的一方吃天赋加成和竞技场那张天赋系数，守的一方的圣盾、金钟、盾反、闪避、铁壁都算；另记「最后 10 秒谁打过它」（算参与击杀） */
function bgDmg(G, src, tg, amt, o) {
  if (!tg.alive || G.state !== 'play') return 0; o = o || {};
  if (src && src !== tg && src.side === tg.side) return 0;
  if (src && src !== tg && !o.t2r) amt *= heroMul(G, src, tg, o) * (src.aK || 1);      // 镇岳转过来的三成已经乘过，不再乘一遍
  if (G.t2on) { amt = tal2Taken(G, src, tg, amt, o); if (!(amt > 0)) return 0 }      /* 天赋第二层以后的减伤、转伤（combat/talents.js） */
  if (hasBuff(tg, 'immune')) { ev(G, { k: 'miss', t: tg.id }); return 0 }
  if (tg.wl) amt *= khWlTaken(tg);
  if (hasBuff(tg, 'bell')) amt *= .4;
  if (o.melee && src && src !== tg && src.alive && hasBuff(tg, 'reflect')) { amt *= .5; bgDmg(G, tg, src, amt, { nocrit: 1 }) }
  if (o.melee && hasBuff(tg, 'evade')) { ev(G, { k: 'miss', t: tg.id }); return 0 }
  let d = o.raw ? amt : amt * src.pow * src.dmgK;
  if(tg.sec && !(d=khGuard(G,src,tg,d,o)))return 0;
  if (o.phys && tg.armor) d *= 1 - tg.armor * BG.armK;
  if (hasBuff(tg, 'wall')) d *= .5;
  let crit = false; if (src && src !== tg && !o.nocrit && G.rnd() < critChance(G, src, tg, o)) { d *= 1.6 + (src.t2 ? tal2CritDmg(src) : 0); crit = true; if (src.flags && src.flags.fury) addStk(src, 'fury', 5 + (src.flags.t_furymax || 0), 8) }
  d = Math.floor(d + .5); let abs = 0;
  if (tg.shield > 0) { abs = Math.min(tg.shield, d); tg.shield -= abs; d -= abs; if (tg.shield <= 0) wardEnd(G, tg) }
  tg.hp -= d; tg.taken += d; tg.hitT = .2; if (src) { src.dmg += d + abs; if (src !== tg && d + abs > 0) tg.hitBy[src.id] = G.t }
  if (tg.cls === 'warrior' && d > 0) gainRes(tg, (2 + d / (60 * tg.pow * BG.hpK)) * (tg.rageK || 1));      // 生命乘了、伤害没乘：挨打涨的怒气按原来的比例算
  if(src?.sec?.leech&&d>0&&src!==tg)khLeech(G,src,Math.min(d,tg.hp+d));
  if(src?.cls==='warrior')khWarHit(G,src,tg,d+abs,crit,o);
  if (crit && src.flags.lifecrit) healU(G, src, src, src.hpMax * .03, 1);
  ev(G, { k: 'dmg', s: src ? src.id : 0, t: tg.id, v: d, abs, crit, av: 0, wl: src?.wl ? khWlMark(o) : undefined });
  if (G.t2on) tal2Hit(G, src, tg, d, crit, o, abs);      /* 天赋第二层以后（combat/talents.js） */
  if (tg.hp <= 0) bgKill(G, tg, src);
  return crit ? -d - 1 : d;
}
/* 倒下：记击杀（致命一击 kb、参与击杀 hk = 最后 10 秒里打过它的对面的人），8 秒后在自家出生点出来 */
function bgKill(G, u, src) {
  if(u.cls==='warrior')u.khSuddenUntil=0;
  u.alive = false; u.hp = 0; u.cast = null; u.bc = null; u.queue = null; u.mx = u.my = 0; u.moving = 0; u.buffs.length = 0; u.shield = 0; u.act = 'die'; u.actT = 0; u.dash = null; u.deadT = 0; u.chase = null;
  u.resT = BG.respawn; u.dd++; if (u === G.player) G.st.deaths++;
  const S = G.bg, k = src && src.side !== u.side ? src : null, ids = [];
  if (k) k.kb++;
  if (u.wl) khWlDown(u);
  if (k?.wl) khWlKill(G, k);
  for (const id in u.hitBy) if (G.t - u.hitBy[id] <= 10) { const a = G.byId[id]; if (a && a.side !== u.side) { a.hk++; ids.push(a.id) } }
  if (k && ids.indexOf(k.id) < 0) { k.hk++; ids.push(k.id) }
  u.hitBy = {}; S.kills[1 - u.side]++;
  ev(G, { k: 'bgKill', u: u.id, by: k ? k.id : 0, ids });
}
/* 在自家出生点出来：满血、冷却清零（打法简单点，玩家也好理解） */
function bgSpawn(G, u) {
  const S = G.bg, sp = BG.spawn[S.fac[u.side]], a = G.rnd() * TAU, r = 18 + G.rnd() * 60;
  u.alive = true; u.hp = u.hpMax; u.res = CLS[u.cls].res.start === 0 ? 0 : u.resMax; u.x = u.px = sp[0] + dcos(a) * r; u.y = u.py = sp[1] + dsin(a) * r * .7;
  u.buffs.length = 0; u.shield = 0; u.cast = null; u.bc = null; u.queue = null; u.dash = null; u.stun = 0; u.act = ''; u.actT = 9; u.target = 0; u.cds = {}; u.gcd = 0; u.cp = 0; u.stk = null; u.hot = 0; u.steady = 0;
  u.ccI = 0; u.rtI = 0; u.deadT = 0; u.mx = u.my = 0; u.chase = null; u.pick = 0; u.face = sp[0] < 0 ? 0 : PI; u.hitBy = {}; u.autoT = 0; if (u.wl) khWlRecall(u);
  if (u.pet) { u.pet.x = u.pet.px = u.x - 30; u.pet.y = u.pet.py = u.y + 20; u.pet.tid = 0 }
  u.aa = arenaBrain(u.aa.d); const ai = u.bgai; ai.tid = 0; ai.tT = 0; ai.dz = 0; ai.hm = false;
  ev(G, { k: 'bgSpawn', u: u.id });
}
/* 打断：断掉读条，所有要读条的技能锁几秒 */
function bgIntr(G, u, tg) {
  const c = tg.cast; if (!c) return false;
  tg.cast = null; tg.queue = null; tg.act = 'stag'; tg.actT = 0; tg.bc = null; G.st.intr++;
  for (const id of tg.sk) if (id && SK[id].cast > 0) tg.cds[id] = Math.max(tg.cds[id] || 0, BG.lock);
  ev(G, { k: 'intr', by: u.id, t: tg.id, n: c.sk.n }); return true;
}
/* ---------- 每一拍 ---------- */
function bgTick(G) {
  const dt = TICK, S = G.bg, P = G.player, I = G.input, U = G.units; if (G.state === 'over') return;
  G.tick++; G.t += dt; for (const u of U) { u.px = u.x; u.py = u.y }
  if (G.state !== 'play') { for (const u of U) u.actT += dt; if (G.state === 'ending') { G.endIn -= dt; if (G.endIn <= 0) G.state = 'over' } return }
  G.calm = 0; I.pot = 0;
  if (S.cd > 0) {      // 开局倒计时：都在出生点里，谁也不能动
    const n0 = Math.ceil(S.cd - 1e-9); S.cd -= dt; I.press.length = 0; I.cycle = 0; I.target = 0; I.ftarget = -1; for (const u of U) u.actT += dt;
    if (S.cd <= 1e-9) { S.cd = 0; ev(G, { k: 'bgGo' }) } else { const n = Math.ceil(S.cd - 1e-9); if (n !== n0) ev(G, { k: 'bgCount', n }) }
    return;
  }
  S.t += dt;
  for (const u of U) { if (u.ccI > 0) u.ccI -= dt; if (u.rtI > 0) u.rtI -= dt; if (!u.alive) { u.actT += dt; u.deadT += dt; if ((u.resT -= dt) <= 0) bgSpawn(G, u) } }
  for (const s of [0, 1]) if ((S.planT[s] -= dt) <= 0) { S.planT[s] = lerp(1.1, 1.9, G.rnd()); bgPlan(G, s) }      // 每边一个排兵的：一秒多看一次局面
  const manual = !G.auto || I.mx > .05 || I.mx < -.05 || I.my > .05 || I.my < -.05; G.manual = manual;
  if (!P.alive) { I.press.length = 0; I.target = 0; I.cycle = 0; I.ftarget = -1 }
  // 出手和走位：两边轮流先手（单数拍这边先，双数拍那边先），谁也不占便宜
  const s0 = G.tick & 1;
  for (const s of [s0, 1 - s0]) bgAs(G, s, () => {
    for (const u of S.sides[s]) {
      if (!u.alive) continue;
      if (u !== P) { bgBot(G, u, dt); continue }
      if (manual) { applyInput(G, P, I); const t = G.byId[P.target]; if (t && dist(P, t) > 760) P.target = 0 }      // 手动：自动选的目标别是地图那头的人
      else { inputPick(G, P, I, true); for (const i of I.press) if (P.sk[i]) castSk(G, P, P.sk[i], true); I.press.length = 0; bgBot(G, P, dt) }
    }
  });
  for (const s of [1 - s0, s0]) bgAs(G, s, () => { for (const u of S.sides[s]) if (u.alive && G.state === 'play') unitUpdate(G, u, dt) });
  bgProj(G, dt); bgGround(G, dt); bgSep(G, dt); bgPoints(G, dt);
  for (const u of U) u.bc = u.alive && u.cast ? { id: 'cast', n: u.cast.sk.n, t: u.cast.t, dur: u.cast.dur, intr: 1 } : null;      // 给画面看的：头上的读条、技能盘上的「打断！」
  if (G.state === 'play') {
    const a = S.sc[0], b = S.sc[1];
    if (a >= BG.win || b >= BG.win) bgEnd(G, a > b ? 'win' : b > a ? 'lose' : 'draw', 'score');
    else if (S.t >= BG.time) bgEnd(G, a > b + .5 ? 'win' : b > a + .5 ? 'lose' : 'draw', 'time');      // 到时间：分高的赢
  }
}
function bgEnd(G, res, why) { if (G.state !== 'play') return; const S = G.bg; S.sc[0] = Math.min(BG.win, S.sc[0]); S.sc[1] = Math.min(BG.win, S.sc[1]); G.result = res; S.why = why; G.state = 'ending'; G.endIn = 2.4; ev(G, { k: 'bgEnd', res, why }) }
/* 据点：圈里只有一边的人就往这一边占（人多占得快）；两边都有人谁也占不动；没人就慢慢回到原来的样子。占下的点每秒给分 */
function bgPoints(G, dt) {
  const S = G.bg, R = BG.R, held = [0, 0];
  for (const p of S.pts) {
    let n0 = 0, n1 = 0; for (const u of G.units) if (u.alive && len2(u.x - p.x, u.y - p.y) <= R) { if (u.side) n1++; else n0++ }
    p.n[0] = n0; p.n[1] = n1;
    if (n0 && n1) { /* 两边都有人：僵住 */ }
    else if (n0 || n1) {
      const s = n1 ? 1 : 0, dir = s ? -1 : 1, k = Math.min(BG.capMax, 1 + BG.capN * (n0 + n1 - 1)) / BG.capT, v0 = p.v; p.v = clamp(p.v + dir * k * dt, -1, 1);
      if (p.own === 1 - s && v0 * dir < 0 && p.v * dir >= 0) { p.own = -1; S.lost++; ev(G, { k: 'bgLost', i: p.i, s: 1 - s }) }      // 对面的点被拔掉了，变成空的
      if (p.own !== s && p.v * dir >= 1) {      // 占下来了：圈里这一边的人都记一次占点
        const ids = []; for (const u of S.sides[s]) if (u.alive && len2(u.x - p.x, u.y - p.y) <= R) { u.caps++; ids.push(u.id) }
        const fl = p.last === 1 - s ? 1 : 0; S.flips += fl; S.caps++; p.own = s; p.last = s; ev(G, { k: 'bgCap', i: p.i, s, ids, fl });
      }
    } else { const tv = p.own < 0 ? 0 : p.own ? -1 : 1; p.v += clamp(tv - p.v, -BG.back * dt, BG.back * dt) }
    if (p.own >= 0) held[p.own]++;
  }
  for (const s of [0, 1]) if (held[s]) S.sc[s] += BG.rate * held[s] * (held[s] === 3 ? BG.all : 1) * dt;
}
/* 飞行物：追着目标飞；坠焰和爆裂陷阱到点炸一片（打的是放的人的对面） */
function bgProj(G, dt) {
  for (let i = G.proj.length - 1; i >= 0; i--) {
    const p = G.proj[i]; if (G.state !== 'play') break; const src = G.byId[p.s];
    if (p.k === 'meteor') { p.t -= dt; if (p.t <= 0) { G.proj.splice(i, 1); ev(G, { k: 'boom', x: p.x, y: p.y, r: 95, fire: 1 }); if (src) for (const e of G.units) if (e.side !== src.side && e.alive && len2(e.x - p.x, e.y - p.y) - e.r <= 95) bgDmg(G, src, e, e.id === p.tid ? p.dmg : p.dmg * .5, { raw: 1 }) } continue }
    const tg = G.byId[p.tid]; if (!tg || !tg.alive || !src) { G.proj.splice(i, 1); continue }
    p.px = p.x; p.py = p.y; const dx = tg.x - p.x, dy = tg.y - p.y, d = len2(dx, dy), st = p.spd * dt;
    if (d <= st + tg.r * .6) {
      if (src.t2) src.t2p = p;      /* 天赋第二层以后：这一下是哪种飞行物（combat/talents.js） */
      G.proj.splice(i, 1); ev(G, { k: 'hit', p: p.k, t: tg.id }); const r = khProjectileDamage(G,src,tg,p);
      if (src.t2) tal2Proj(G, src, tg, p, r);
      if (p.slow && p.khLanded && tg.alive) { addBuff(tg, 'chill', 5); const s = hasBuff(tg, 'slow'); bgCC(G, tg, 'slow', p.slow, s ? s.t : 0) }
      if (p.hs && r < 0) khOldStreak(G,src);
    } else { p.x += dx / d * st; p.y += dy / d * st }
  }
}
/* 地上的：灼地、箭雨、毒雾每半秒伤一次（伤放的人的对面）；夹子是对面的人踩上就定住，爆裂陷阱再炸一圈 */
function bgGround(G, dt) {
  for (let i = G.fz.length - 1; i >= 0; i--) {
    const f = G.fz[i]; f.t -= dt; f.acc += dt; const src = G.byId[f.by];
    if (f.acc >= .5 && src) { f.acc -= .5; for (const e of G.units) if (e.side !== src.side && e.alive && len2(e.x - f.x, e.y - f.y) - e.r <= f.r) bgDmg(G, src, e, f.dmg, { nocrit: 1 }) }
    if (f.t <= 0 || !src) G.fz.splice(i, 1);
  }
  for (let i = G.traps.length - 1; i >= 0; i--) {
    const tr = G.traps[i]; tr.t -= dt; const src = G.byId[tr.by]; let hit = null;
    if (src && G.state === 'play') for (const e of G.units) if (e.side !== src.side && e.alive && len2(e.x - tr.x, e.y - tr.y) - e.r <= tr.r) { hit = e; break }
    if (hit) {
      G.traps.splice(i, 1); ev(G, { k: 'trap', x: tr.x, y: tr.y, boom: tr.boom ? 1 : 0 }); bgDmg(G, src, hit, tr.dmg, { raw: 1 });
      if (hit.alive) { const r = hasBuff(hit, 'root'); bgCC(G, hit, 'root', tr.root, r ? r.t : 0) }
      if (tr.boom) for (const e of G.units) if (e !== hit && e.side !== src.side && e.alive && len2(e.x - tr.x, e.y - tr.y) - e.r <= 110) bgDmg(G, src, e, tr.boom, { raw: 1 });
    } else if (tr.t <= 0 || !src) G.traps.splice(i, 1);
  }
}
/* 人和人别叠成一个；出生点：对面的人推出去，自己人回血 */
function bgSep(G, dt) {
  const U = G.units, n = U.length, S = G.bg;
  for (let i = 0; i < n; i++) { const a = U[i]; if (!a.alive) continue;
    for (let j = i + 1; j < n; j++) { const b = U[j]; if (!b.alive) continue; const dx = b.x - a.x, dy = b.y - a.y, m = (a.r + b.r) * .8; if (dx > m || dx < -m || dy > m || dy < -m) continue; const d = len2(dx, dy); if (d >= m) continue; const k = (m - d) * .25; if (d < .01) { a.x -= k; b.x += k } else { a.x -= dx / d * k; a.y -= dy / d * k; b.x += dx / d * k; b.y += dy / d * k } } }
  for (const u of U) { if (!u.alive) continue;
    for (const s of [0, 1]) { const sp = BG.spawn[S.fac[s]], dx = u.x - sp[0], dy = u.y - sp[1], d = len2(dx, dy); if (d >= BG.spR) continue;
      if (s !== u.side) { if (d < .01) u.x += BG.spR * (sp[0] < 0 ? 1 : -1); else { u.x = sp[0] + dx / d * BG.spR; u.y = sp[1] + dy / d * BG.spR } }
      else if (u.hp < u.hpMax) u.hp = Math.min(u.hpMax, u.hp + u.hpMax * BG.regen * dt) }
    clampB(G, u) }
}
/* ---------- 排兵：每边一秒多看一次局面，给每个人派一个据点 ----------
   先定「这会儿主攻哪个点」：没占的点里挑最好打的——跟前敌人少、离自家近、正中优先一点；上一次定的那个再优先一点（别来回换）。
   自家门口的点没占、跟前又没敌人（开局，或者被偷了以后对面走了）：派两个人顺手拿下，主攻的从别的点里挑。
   一边能派的人（治疗不算，手动的玩家不算）按这个顺序挑活，离那个点近的先去，原来就派在那儿的算近一截：
     ① 自己的点上来了敌人：去帮着守（敌人几个就去几个再多一个）
     ② 自己的点没人打：留人看着（正中留两个，别处一个）
     ③ 主攻的点：人数 = 那儿的敌人 + 2，至少 3 个
     ④ 剩下的人都去主攻的点（已经有两个点了，主攻的就是第三个——压着对面打）
   治疗跟着人最多的那一拨走（第二个治疗跟第二大的一拨，那一拨不到 3 个人就也跟最大的）。 */
function bgPlan(G, s) {
  const S = G.bg, P = G.player, pts = S.pts, ord = S.ord[s], me = S.sides[s], foe = S.sides[1 - s], sp = BG.spawn[S.fac[s]];
  const en = pts.map(p => { let n = 0; for (const u of foe) if (u.alive && len2(u.x - p.x, u.y - p.y) <= BG.R + 260) n++; return n });
  const own = pts.map(p => p.own === s), home = ord[0], mid = ord[1], grab = !own[home] && !en[home];      // 自家门口没占、跟前也没敌人：派两个顺手拿下，主攻的另挑
  const pool = me.filter(u => roleOf(u) !== 'heal' && !(u === P && G.manual)), cnt = [0, 0, 0], jobs = [];
  let main = -1, bc = 1e9; S.main = S.main || [-1, -1];
  for (const i of ord) if (!own[i] && !(grab && i === home && own.filter(x => !x).length > 1)) { const p = pts[i], c = en[i] + len2(p.x - sp[0], p.y - sp[1]) / 900 - (i === mid ? .4 : 0) - (p.own < 0 ? .3 : 0) - (i === S.main[s] ? 1.2 : 0); if (c < bc) { bc = c; main = i } }
  S.main[s] = main;
  for (const i of ord) if (own[i] && en[i] > 0) jobs.push([i, en[i] + 1]);
  for (const i of ord) if (own[i] && !en[i]) jobs.push([i, i === mid ? 2 : 1]);
  if (grab && main !== home) jobs.push([home, 2]);
  if (main >= 0) jobs.push([main, Math.max(3, en[main] + 2)], [main, 99]);
  jobs.push([mid, 99]);      // 三个点全占了：剩下的人都去正中
  const at = u => { if (u.alive) return [u.x, u.y]; return [sp[0], sp[1]] }, free = pool.slice();
  for (const [i, n] of jobs) {
    const p = pts[i];
    while (cnt[i] < n && free.length) {
      let bj = 0, bv = 1e9; for (let j = 0; j < free.length; j++) { const u = free[j], q = at(u), c = len2(q[0] - p.x, q[1] - p.y) + (u.alive ? 0 : 200 + u.resT * 150) - (u.bgai.next === i ? 420 : 0) + G.rnd() * 90; if (c < bv) { bv = c; bj = j } }
      const u = free.splice(bj, 1)[0]; cnt[i]++; bgSend(G, u, i);
    }
  }
  // 治疗：跟着人最多的那一拨；站在那一拨人中间往自家这边退一点
  const big = [0, 1, 2].sort((a, b) => cnt[b] - cnt[a] || (a === mid ? -1 : b === mid ? 1 : a - b)); let hi = 0;
  for (const u of me) if (roleOf(u) === 'heal' && !(u === P && G.manual)) { const i = hi > 0 && cnt[big[1]] >= 3 ? big[1] : big[0]; hi++; bgSend(G, u, i) }
  for (const u of me) if (roleOf(u) === 'heal') {
    const g = pts[u.bgai.next < 0 ? mid : u.bgai.next]; let x = 0, y = 0, n = 0;
    for (const v of me) if (v.alive && v !== u && roleOf(v) !== 'heal' && v.bgai.next === g.i && len2(v.x - g.x, v.y - g.y) < 800) { x += v.x; y += v.y; n++ }
    if (n) { x /= n; y /= n } else { x = g.x; y = g.y }
    const dx = sp[0] - x, dy = sp[1] - y, l = len2(dx, dy) || 1; u.bgai.hx = x + dx / l * 80; u.bgai.hy = y + dy / l * 80;
  }
}
/* 派 u 去 i 号点：换了点要反应一下才走（0.3～1.2 秒） */
function bgSend(G, u, i) { const ai = u.bgai; if (ai.next === i) return; ai.next = i; ai.wait = ai.goal < 0 ? 0 : lerp(.3, 1.2, G.rnd()) }
function bgTake(G, u) { const ai = u.bgai; if (ai.goal === ai.next) return; ai.goal = ai.next; const a = G.rnd() * TAU, r = BG.R * (.15 + .5 * G.rnd()); ai.ox = dcos(a) * r; ai.oy = dsin(a) * r * .8 }      // 在圈里挑个自己站的地方，免得都挤在正中
/* 该打谁：够得着的、在我要守 / 要抢的点上的；残血的、治疗、在读条的、在打我的优先；残血的追远一点。治疗挑离得最近的（拿来当打断和保命的对象，加血看自己人） */
function bgPick(G, u, heal) {
  const S = G.bg, ai = u.bgai, g = S.pts[ai.goal], P = G.player;
  if (u === P && u.pick) { const pk = G.byId[u.pick]; if (pk && pk.alive && pk.side !== u.side) return pk; u.pick = 0 }
  const melee = aMelee(u), rng = melee ? 330 : (CLS[u.cls].rng || 440) + 40, ug = g ? len2(u.x - g.x, u.y - g.y) : 1e9;
  let best = null, bs = 1e9;
  for (const e of S.sides[1 - u.side]) {
    if (!e.alive || bgSafe(G, e)) continue; const d = dist(u, e) - e.r;
    if (heal) { if (d < bs) { bs = d; best = e } continue }
    const low = e.hp / e.hpMax, onPt = g && ug <= BG.R + 420 && len2(e.x - g.x, e.y - g.y) <= BG.R + 160;
    if (!(d <= rng || onPt || (low < .3 && d <= rng + 260))) continue;
    const sc = d - (low < .3 ? 260 : low < .55 ? 90 : 0) - (roleOf(e) === 'heal' ? 110 : 0) - (e.cast ? 50 : 0) - (e.target === u.id ? 70 : 0) - (e.id === ai.tid ? 120 : 0) + G.rnd() * 40;
    if (sc < bs) { bs = sc; best = e }
  }
  return best;
}
function bgFoes(G, u, r) { const out = []; for (const e of G.bg.sides[1 - u.side]) if (e.alive && dist(u, e) - e.r <= r) out.push(e); return out }
/* 这个点还要不要人在圈里站着：没占满、或者跟前有敌人 */
function bgHot(G, p, s) { if (p.own !== s || Math.abs(p.v) < .999 || p.n[1 - s] > 0) return true; for (const e of G.bg.sides[1 - s]) if (e.alive && len2(e.x - p.x, e.y - p.y) < BG.R + 300) return true; return false }
/* 打起来以后怎么站：在自己的点跟前、这个点还没稳——远程站在圈里打（够不着就换人打，别追出去），近战追出圈太远就回来；别的时候照竞技场的走位 */
function bgMove(G, u, f, d, dt) {
  const ai = u.bgai, g = G.bg.pts[ai.goal];
  if (g && len2(u.x - g.x, u.y - g.y) <= BG.R + 260 && bgHot(G, g, u.side)) {
    const sx = g.x + ai.ox, sy = g.y + ai.oy;
    if (!aMelee(u)) { if (len2(u.x - g.x, u.y - g.y) > BG.R * .75) moveTo(u, sx, sy, 8); return }
    if (len2(f.x - g.x, f.y - g.y) > BG.R + 170) { moveTo(u, sx, sy, 8); return }
  }
  arenaMove(G, u, f, d, dt);
}
/* 治疗的走位：近战贴脸就跑开；离自己人那一拨太远就跟上去（到了就站住，免得读不了条）；血最少的那个够不着就往他那边靠 */
function bgHealMove(G, u, f, d, dt) {
  const ai = u.bgai;
  if (aMelee(f) && d < 100 && f.target === u.id && !hasBuff(u, 'root')) { const v = arenaAway(G, u, f); u.mx = v[0]; u.my = v[1]; return }
  let low = null, lv = .7; for (const p of G.party) if (p.alive && p !== u && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p }
  if (low && dist(u, low) > HEAL_RANGE - 40) { moveTo(u, low.x, low.y, 300); return }
  const dh = len2(u.x - ai.hx, u.y - ai.hy); if (dh > 170) ai.hm = true; else if (dh < 60) ai.hm = false;
  if (ai.hm) moveTo(u, ai.hx, ai.hy, 10);
}
/* 没人可打：去自己的点（治疗去那一拨人那儿） */
function bgGo(G, u, heal) {
  const ai = u.bgai, g = G.bg.pts[ai.goal]; if (!g) return;
  if (heal) { const dh = len2(u.x - ai.hx, u.y - ai.hy); if (dh > 120) moveTo(u, ai.hx, ai.hy, 10); return }
  moveTo(u, g.x + ai.ox, g.y + ai.oy, 8);
}
/* 躲别人铺在地上的东西（对着打的那个人铺的，arenaMove 自己会躲）：看没看见、多久反应过来按这一档的脑子 */
function bgDodge(G, u, f, dt) {
  const ai = u.bgai, D = u.aa.d; let dz = null, dr = 0;
  for (const z of G.fz) { const src = G.byId[z.by]; if (src && src.side !== u.side && src !== f && len2(u.x - z.x, u.y - z.y) <= z.r + 8) { dz = z; dr = z.r; break } }
  if (!dz) for (const p of G.proj) if (p.k === 'meteor' && p.t > .12) { const src = G.byId[p.s]; if (src && src.side !== u.side && src !== f && len2(u.x - p.x, u.y - p.y) <= 95 + u.r + 8) { dz = p; dr = 95 + u.r; break } }
  if (!dz) { ai.dz = 0; return }
  if (ai.dz !== dz.id) { ai.dz = dz.id; ai.dzGo = G.rnd() < D.dodgeP; ai.dzT = lerp(D.dodgeT[0], D.dodgeT[1], G.rnd()) }
  ai.dzT -= dt; if (!ai.dzGo || ai.dzT > 0 || hasBuff(u, 'root')) return;
  let vx = u.x - dz.x, vy = u.y - dz.y; const l = len2(vx, vy); if (l < 4) { vx = u.side ? 1 : -1; vy = 0 } else { vx /= l; vy /= l }
  u.mx = vx; u.my = vy;
}
/* 一个电脑（开着自动的玩家也走这个）一拍里的事：换点要反应一下；挑打谁；打起来交给竞技场那一套（arenaAI），没人打就去自己的点 */
function bgBot(G, u, dt) {
  const S = G.bg, ai = u.bgai; u.mx = u.my = 0; if (u.dash || u.stun > 0) return;
  if (ai.next !== ai.goal) { ai.wait -= dt; if (ai.wait <= 0) bgTake(G, u) }
  const heal = roleOf(u) === 'heal';
  let f = ai.tid ? G.byId[ai.tid] : null; if (f && (!f.alive || bgSafe(G, f))) f = null;
  if ((ai.tT -= dt) <= 0 || !f) { f = bgPick(G, u, heal); ai.tid = f ? f.id : 0; ai.tT = lerp(.45, 1.1, G.rnd()) }
  if (f) { const X = heal ? S.Xh : S.X; X.foes = bgFoes(G, u, 220); arenaAI(G, u, f, dt, X) }      // 治疗的 f 是离得最近的敌人（再远也算）：走位看自己人（bgHealMove），加血看自己人（botAct）
  else bgGo(G, u, heal);
  bgDodge(G, u, f, dt);
}
/* ================= 战场的角色那一层：谁上场、战绩、荣誉（不在确定性范围里，随机数从外面传进来） ================= */
const BG_NAME = { seal: ['柯恩', '薇尔', '巴隆', '艾汶', '葛雷', '洛珊', '诺拉', '布兰', '米拉', '罗克', '塞拉', '杜恩', '伊芙', '哈尔', '奥丁斯', '莉娅'], star: ['云岫', '赤松', '白蘅', '玄戈', '青梧', '阿蛮', '孤山', '夜雨', '长庚', '落霞', '石泓', '照影', '听澜', '苍耳', '鸣镝', '木樨'] };
const BG_HONOR = { win: 30, draw: 18, lose: 12, kill: 2, cap: 4 };      // 荣誉：赢 30、平 18、输 12，每个参与击杀 +2，每次占点 +4；中途离开不给
function bgRec(ch) { return ch.bg || (ch.bg = { n: 0, w: 0, l: 0, d: 0, h: 0, k: 0, c: 0 }) }      // 打了几场、胜负平、荣誉、参与击杀、占点：存在角色存档里
const bgOpen = ch => !!ch && ch.lv >= BG.minLv;
function bgStats(ch) { return arenaStats(ch) }      // 玩家的面板：charStats 再带上三系各投了几点（按它取竞技场那张天赋系数）
/* 一个电脑：lv 级、一身这个等级的绿装（数值用）；身上的样子交给 WEAR.botEq 按名字配一身（八级以上带一两件蓝装）；天赋点满，主修 tree 这一系 */
function bgMate(fac, cls, tree, lv, name, race) {
  const o = newChar(fac, race, cls, name); o.lv = lv;
  for (const s of SLOTS) { const id = s === 'trinket' ? (lv >= 9 ? 'g_trk_2' : '') : greenFor(cls, s, tierOf(lv)); if (id && ITEM[id]) o.eq[s] = id }
  arenaBuild(o, tree, talPoints(lv)); const ps = charStats(o,true); ps.atw = TREE[cls].map((t, i) => talSpent(o, i)); ps.gear = { look: 1, tier: ps.gear.tier }; return ps;
}
/* 两边各 8 个：玩家那一边按玩家的位置补齐（玩家是坦克就少一个电脑坦克……），对面 8 个都是电脑。等级都按玩家的。返回 { a: [8 张面板，第一张是玩家], b: [8 张] } */
function bgTeams(ch, rnd, me) {
  me = me || bgStats(ch); const lv = ch.lv, fa = ch.fac === 'star' ? 'star' : 'seal', fb = fa === 'seal' ? 'star' : 'seal', pick = a => a[Math.floor(rnd() * a.length)];
  const used = { [ch.name]: 1 }, nameOf = f => { const L = BG_NAME[f].filter(n => !used[n]); const n = L.length ? pick(L) : f + Math.floor(rnd() * 99); used[n] = 1; return n };
  const side = (fac, skip) => { const slots = BG_SLOT.slice(); if (skip) slots.splice(slots.indexOf(skip), 1); return slots.map(r => { const [cls, tree] = pick(BG_PICK[r]); return bgMate(fac, cls, tree, lv, nameOf(fac), pick(FAC[fac].races)) }) };
  return { a: [me].concat(side(fa, me.role || CLS[ch.cls].role)), b: side(fb, '') };
}
/* 打完记一笔：返回 { honor, rec }。quit = 中途离开（算输，不给荣誉） */
function bgDone(ch, G, quit) {
  const rec = bgRec(ch), P = G.player, res = quit ? 'lose' : G.result; let honor = 0;
  if (!quit) honor = BG_HONOR[res] + P.hk * BG_HONOR.kill + P.caps * BG_HONOR.cap;
  rec.n++; if (res === 'win') rec.w++; else if (res === 'lose') rec.l++; else rec.d++; rec.h += honor; rec.k += P.hk; rec.c += P.caps;
  return { honor, rec };
}

