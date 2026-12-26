/* ---------- 山海秘境（镇石）：第一期 ----------
   满级就有一块 2 层镇石（主城秘境碑、集合石的秘境一类第一次打开时补给；打通五人本也补）：ch.keystone = { dg 哪个本, lv 层数, wk 拿到或换周时的周一 }，一人一块。
   带镇石进本：怪按层数涨血涨伤害（KH_KEYSTONE），限时、镇压度要满、每倒一人加 5 秒，本周词缀按周数轮换。
   不改原来五个本的战斗：只在 G.ks 存在时接管刷怪、伤害系数和几个钩子（tick.js、engine.js、five-map.js、party-ai.js、enemies.js）。
   电脑队友对词缀的应对沿用团本熟练度新规则（khCrewRateBase）：每个本每个词缀单独记熟练，满级大幅少错但不为零。 */
/* 总开关：第一期四块都做完了，线上默认打开；网址带 ?ks=0 可以整个关掉（出问题时临时躲开用，测试里也直接改） */
let KS_ON = !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('ks') === '0');
const KS_DG = ['ruins', 'xiong', 'xuangong', 'liubo', 'tiangui'];
const KS_MIN = 2, KS_TOP = 20, KS_LOOT_TOP = 15, KS_DEATH_S = 5;
const KS_NEED = 10000, KS_REQ_BP = 8600, KS_OPT_MOB = 242;      // 镇压度按万分记：必经小怪（含第二波）合计 86%，四队可选小怪各 7.26%（每队三只），全清约 115%
// 秘境小怪多、一波一波来：坦克对小怪的仇恨加五成（首领不加）；铁壁战士的群体拉怪在秘境里加强，和守誓圣骑的号令一样好用
//   震怒（盾击震一圈）：范围 120 → 200 码，小怪转过来打你 3 → 5 秒；回旋盾：多弹两下（三只 → 五只），弹的距离 230 → 300
//   号令（守誓）：范围 220 → 320 码，站在后排的治疗、远程身边的怪也拉得回来
const KS_TANK = { thr: 1.5, bashR: 200, bashT: 5, bounce: 4, bounceR: 300, massR: 320 };
function ksThrK(G, src, tg) { return roleOf(src) === 'tank' && tg.kind !== 'boss' ? KS_TANK.thr : 1 }
// 每个小怪厅打完第一波，出口冲进来第二波：三只厅里的小怪加两只守门的（厅里血最厚的那种）。普通五人本不动。
const KS_WAVE_AT = [[-90, -300], [0, -335], [90, -300], [-175, -345], [175, -345]];
function ksWave(S) {
  if (!S || S.boss || !S.mobs.length) return [];
  const m = S.mobs.map(x => x[0]), big = m.slice().sort((a, b) => MOB[b].hp - MOB[a].hp)[0];
  return [m[0], m[Math.floor(m.length / 2)], m[m.length - 1], big, big].map((id, j) => [id, KS_WAVE_AT[j][0], KS_WAVE_AT[j][1]]);
}
const KS_OPT_AT = [[-430, 40], [430, -40]];                      // 每个小怪厅左右各一队可选小怪，离进门和主路都远，不会顺带拉到
const KS_AFF = {
  taotie: { n: '饕餮', col: '#d0573c', k: 'dp', d: '小怪死后附近同伴回血15%。2.5秒内连杀3只，全队急速提高20%，持续8秒' },
  xiangliu: { n: '相柳', col: '#7fbf4a', k: 're', d: '怪死留毒池，躲开并引怪入池。小怪每秒掉3%血，首领0.3%，多池不叠加' },
  xingtian: { n: '刑天', col: '#c8402e', k: 'tk', d: '首领和大怪三成血时狂怒，受伤也增加20%。留爆发抢杀' },
  bifang: { n: '毕方', col: '#f08a2a', k: 're', d: '被点燃先离队，安全时贴怪群外沿。火圈内无队友时灼烧敌人' },
  kunhua: { n: '鲲化', col: '#4a8ad8', k: 'me', d: '首领每30秒召两条小鲲，越拖越凶。击杀每条反噬首领1.5%生命' },
  jiuying: { n: '九婴', col: '#9a5ad8', k: 'it', d: '九婴啼会让全队掉血。打断使小怪晕3秒，5秒内受伤提高30%' },
};
const KS_WEEK = ['taotie', 'xiangliu', 'xingtian', 'bifang'], KS_HARD = ['kunhua', 'jiuying'];
const KS_ROLE_N = { tank: '坦克', heal: '治疗', dps: '输出' };
MOB.ks_kunmiao = { n: '小鲲', art: ['dy', 'chiru', 1.05], hp: 1500, dmg: 120, iv: 1.6, spd: 150, r: 13, aggro: 200, prio: 2 };

/* —— 周数、词缀 —— */
function ksWeekN(t = Date.now()) {
  const k = weekKey(t), y = Math.floor(k / 1e4), m = Math.floor(k / 100) % 100, d = k % 100;
  return Math.floor(Date.UTC(y, m - 1, d) / 6048e5 + .5);
}
// 第二期：十层的赛季词缀（例如烛阴昼夜）。现在不返回，接口先留着。
function ksSeason(n) { return null }
function ksAffixes(lv, t = Date.now()) {
  const n = ksWeekN(t), out = [KS_WEEK[(n + 1) % KS_WEEK.length]];
  if (lv >= 5) out.push(KS_HARD[Math.floor(n / KS_WEEK.length) % KS_HARD.length]);
  const s = lv >= 10 ? ksSeason(n) : null; if (s) out.push(s);
  return out;
}
const KS_CROWN='镇石登峰者';
// 成绩未标期限的旧场次仍按当时的五本限时计分，避免更新后凭空改分。
const KS_EARLY_LIMIT = [0,0,1.14,1.14,1.13,1.15,1.14,1.125,1.11,1.10];
const ksLegacyLimit = (dg,lv) => Math.round((KH_KEYSTONE.limit[dg] || 1020)*
  (KS_EARLY_LIMIT[lv] || 1+.018*clamp((lv||5)-5,0,5)+.024*clamp((lv||5)-10,0,5)));
const KS_TRAIL_LIMIT = 12 * 60;
const ksLimit = (dg,lv) => KS_DG.includes(dg) ? KS_TRAIL_LIMIT : ksLegacyLimit(dg,lv);
const ksDgN = dg => DUNGEON[dg] ? DUNGEON[dg].n : dg;

/* —— 角色身上的镇石、周记录 —— */
function ksPick(rnd = MRND) { return KS_DG[Math.floor(rnd() * KS_DG.length) % KS_DG.length] }
function ksOpen(ch) { return KS_ON && !!ch && ch.lv >= LV_CAP }
// 兼容只读一只宝箱的旧页面，第一只保留 lv、wk。最多另排两只，先领取最早的。
function ksChests(ch){
  const c=ch.ksChest;
  return c?[{lv:c.lv,wk:c.wk},...(c.waiting||[])]:[];
}
function ksSetChests(ch,list){
  const [head,...waiting]=list.slice(-3);
  ch.ksChest=waiting.length?{...head,waiting}:head||null;
}
// 换周：镇石降一层（最低 2 层），上周最好成绩变成本周宝箱。
function ksSync(ch, t = Date.now()) {
  if (!ch) return;
  const wk = weekKey(t), k = ch.keystone;
  if (k && khWeekChanged(k.wk,wk)) {
    if(k.wk<wk)k.lv=Math.max(KS_MIN,k.lv-1);
    k.wk=wk;
  }
  const b = ch.ksWeekBest;
  if (b && khWeekChanged(b.wk,wk)) {
    if(b.wk>wk){b.wk=wk;return}
    const queue=ksChests(ch), old=queue.find(x=>x.wk===b.wk);
    if(old)old.lv=Math.max(old.lv,b.lv);
    else if(b.lv>=KS_MIN)queue.push({lv:b.lv,wk:b.wk});
    ksSetChests(ch,queue);
    ch.ksWeekBest = null;
  }
}
// 打通五人本（不带镇石）：满级又没有镇石就给一块 2 层的，本随机
function ksAfterNormal(ch, g, rnd = MRND) {
  if (!ksOpen(ch) || !g || g.ks || g.raid || g.kind !== 'dungeon' || g.result !== 'win' || !KS_DG.includes(g.dgId)) return null;
  ksSync(ch);
  if (ch.keystone) return null;
  ch.keystone = { dg: ksPick(rnd), lv: KS_MIN, wk: weekKey(Date.now()) };
  return ch.keystone;
}
// 满级还没有镇石（新号、没打过五人本）：直接补一块 2 层的。不然找不到收新人的车、自己又开不了组，就进不了秘境。
function ksEnsure(ch, rnd = MRND) {
  if (!ksOpen(ch) || ch.keystone) return null;
  ksSync(ch);
  ch.keystone = { dg: ksPick(rnd), lv: KS_MIN, wk: weekKey(Date.now()) };
  return ch.keystone;
}
// 每个本只记最好的一次：层数为主（每层 20 分），限时内按剩余时间再加最多 10 分；超时按低一层算，超得越多扣得越多。
// 五个本都打到 N 层限时，秘境分大约是 100×N+200（八层约一千，十层约一千二），频道里喊的「分 1000 以上」就按这个来。
function ksDgScore(r, dg) {
  if (!r || !(r.lv >= KS_MIN)) return 0;
  const lim = r.limit===KS_TRAIL_LIMIT ? KS_TRAIL_LIMIT : ksLegacyLimit(dg,r.lv), f = r.time / lim;
  return r.inTime ? Math.round(40 + 20 * r.lv + 10 * clamp(1 - f, 0, 1)) : Math.max(0, Math.round(40 + 20 * (r.lv - 1) - 10 * clamp(f - 1, 0, 1)));
}
function ksScore(ch) { let s = 0; for (const dg of KS_DG) s += ksDgScore(ch && ch.ksBest && ch.ksBest[dg], dg); return s }
const ksUp = (time, lim) => { const f = time / lim; return f <= .6 ? 3 : f <= .8 ? 2 : f <= 1 ? 1 : -1 };

/* —— 奖励：五人本原有掉落的镇石版。2–4 层同英雄五人本，10 层同普通团本，15 层接近英雄团本，再往上不涨 —— */
const ksLootLv = (lv, over) => Math.max(KS_MIN, Math.min(lv, KS_LOOT_TOP) - (over ? 1 : 0));
const ksIl = L => 44 + L;
const ksItemId = (baseId, L) => baseId + '_ks' + ksIl(L);
const KS_BASE = {};
{
  for (const dg of KS_DG) {
    const ids = [];
    for (const S of DUNGEON[dg].stages) if (S.boss && DROP[S.boss]) for (const it of DROP[S.boss]) if (ids.indexOf(it.id) < 0) ids.push(it.id);
    KS_BASE[dg] = ids;
    for (const baseId of ids) {
      const b = ITEM[baseId];
      for (let L = KS_MIN; L <= KS_LOOT_TOP; L++) {
        const o = { id: ksItemId(baseId, L), n: '镇石·' + b.n, slot: b.slot, q: L >= 5 ? 3 : 2, il: ksIl(L), affix: Object.keys(b.green), from: b.from,
          baseId, ks: dg, minLv: LV_CAP, source: '山海秘境 · ' + DUNGEON[dg].n };
        for (const k of ['at', 'wt', 'wspd', 'look', 'd']) if (b[k] !== undefined) o[k] = b[k];
        addItem(o);
      }
    }
  }
}
const ksLastBoss = dg => { const s = DUNGEON[dg].stages.filter(x => x.boss); return s[s.length - 1].boss };
function ksLootPick(ch, dg, L, rnd = MRND, slot = '') {
  const pool = (dg ? KS_BASE[dg] : KS_DG.flatMap(d => KS_BASE[d])).filter(id => canUse(ch.cls, ITEM[id]) && (!slot || khSlotBase(ITEM[id].slot) === slot));
  if (!pool.length) return '';
  return ksItemId(pool[Math.floor(rnd() * pool.length) % pool.length], L);
}
function ksGive(ch, id, dg) {
  const got = addItem2(ch, id, { boss: ksLastBoss(dg),hold:true });
  if (got === 'full') { khStashPut(ch, { id, boss: ksLastBoss(dg) }); return 'hold' }
  return got;
}
// 周宝箱：上周最好那一层的装等，自己挑部位
const KS_CHEST_SLOTS = ['weapon', 'head', 'shoulder', 'chest', 'hands', 'legs', 'feet', 'neck', 'back', 'wrist', 'ring', 'trinket'];
function ksChestOpen(ch, slot, rnd = MRND) {
  ksSync(ch);
  const c = ch.ksChest; if (!c || KS_CHEST_SLOTS.indexOf(slot) < 0) return null;
  const id = ksLootPick(ch, '', ksLootLv(c.lv, false), rnd, slot); if (!id) return null;
  const got = ksGive(ch, id, ITEM[id].ks);
  ksSetChests(ch,ksChests(ch).slice(1));
  return { id, got };
}

/* —— 进本：用满级的本，怪按层数缩放 —— */
function ksDungeonDef(id) {
  const d={ ...DUNGEON[id], lv: LV_CAP, ks: 1 };
  if(KS_DG.includes(id))return {...d,star:true,trail:1,
    stages:[{n:twRealmDefs[id].names[2],room:'hall',w:40000,h:40000,mobs:[]}]};
  return ksStarDungeon(d,id);
}
// 以天鬼泽（满级五人本）为准，把前四个本的小怪、首领血量换算成同一量级，层数再往上乘
const KS_NORM = {};
function ksNorm(id) {
  if (KS_NORM[id]) return KS_NORM[id];
  const sum = d => { let t = 0, b = 0; for (const S of DUNGEON[d].stages) for (const [m] of S.mobs) { const D = MOB[m], v = D.hp * (S.hpK || 1) * (D.boss ? KH_BOSS_HP[d] || 1 : 1); if (S.boss) b += v; else t += v } return [t, b] };
  const r = sum('tiangui'), s = sum(id), o = KH_KEYSTONE.dgHp[id] || [1, 1];
  return KS_NORM[id] = [r[0] / s[0] * o[0], r[1] / s[1] * o[1]];
}
// 只提高秘境首领本体的生命。2 层 +5%，5 层 +8%，之后按每座秘境的限时余量逐层增加。
// 15 层后时限不再增加。额外部分逐步收至 6%，叠加原本的每层 4.5% 后，生命仍逐层增加。
const KS_BOSS_15={ruins:18,xiong:17,xuangong:12,liubo:12,tiangui:16};
// 15 层起，分别在原曲线上调整首领生命、伤害。低层、星陨遗迹和各地图时限不变。
const KS_HIGH_BOSS={
  xiong:{hp:1.05,hit:1.10},xuangong:{hp:1.05,hit:1.10},
  liubo:{hp:1,hit:1.05},tiangui:{hp:1.05,hit:1.08}
};
function ksBossHpK(dg,lv) {
  const level=clamp(lv,KS_MIN,KS_TOP), target=KS_BOSS_15[dg]??16;
  const pct=level<=5?level+3:level<=15?8+(target-8)*(level-5)/10:target+(6-target)*(level-15)/(KS_TOP-15);
  return (1+pct/100)*(level>=15?KS_HIGH_BOSS[dg]?.hp||1:1);
}
// 集合石显示相同首领相对 2 层的总倍率，避免后五层只显示新增部分产生误解。
function ksBossHpRatio(dg,lv){
  const base=KH_KEYSTONE.hpGrow||KH_KEYSTONE.grow;
  return Math.pow(base,clamp(lv,KS_MIN,KS_TOP)-KS_MIN)*ksBossHpK(dg,lv)/ksBossHpK(dg,KS_MIN);
}
// 必经小怪分走 86% 镇压度，按血量分
function ksReqShare(id) {
  const out = {}, list = []; let W = 0;
  DUNGEON[id].stages.forEach((S, i) => {
    if (S.boss) return;
    S.mobs.forEach(([m], j) => { const w = MOB[m].hp * (S.hpK || 1); list.push([i + ':' + j, w]); W += w });
    ksWave(S).forEach(([m], j) => { const w = MOB[m].hp * (S.hpK || 1); list.push([i + ':w' + j, w]); W += w });
  });
  let left = KS_REQ_BP;
  list.forEach(([k, w], n) => { const v = n === list.length - 1 ? left : Math.round(KS_REQ_BP * w / W); out[k] = v; left -= v });
  return out;
}
function ksInit(G, id, o) {
  const K = KH_KEYSTONE, lv = clamp(o.lv | 0, KS_MIN, KS_TOP), sc = Math.pow(K.hpGrow || K.grow, lv - KS_MIN), dk = Math.pow(K.grow, lv - KS_MIN);
  G.hpT = K.talK * K.hp * sc;
  G.dmgT = K.tald.slice();
  const aff = (o.aff || ksAffixes(lv)).filter(a => KS_AFF[a]), has = {};
  for (const a of aff) has[a] = 1;
  G.ks = { dg: id, lv, wk: weekKey(Date.now()), aff, has, sc, dmgK: K.dmg * dk * (K.dgDmg[id] || 1), limit: ksLimit(id,lv), t0: G.t, go: false, deaths: 0, sup: 0, dead: {}, req: G.dg.star ? {} : ksReqShare(id),
    own: o.own !== false, pre: !!o.pre, host: o.host || '', carry: o.carry || null, pools: [], fire: null, fireT: 0, castT: 0, kunT: 0, kunW: 0, done: false, res: null, rages: 0, miss: {},
    reviewCasts:{kick:0,miss:0}, affDamage:0, affBy:{}, feast:[], feastUntil:0 };
  if(G.dg.star)ksStarInit(G);
  if(G.dg.trail)G.ks.req={};
}
// 「打够多少血才松口」这类门槛：怪的血涨多少，门槛只按开根号涨，不然高层第一下就打不够、一叼一个死
function ksNeedK(G) {
  const k=G?.ks;
  if(!k)return 1;
  // 玄宫掠食、幻身的限时伤害要求仍按原来的层数曲线计算。
  return 1/Math.sqrt(k.sc||1)/(k.dg==='xuangong'?ksBossHpK(k.dg,k.lv):1);
}
// 计时从第一次开怪开始（go）：手动和基础自动要先点「坦克开怪」，进本后看提示、走到第一群怪的时间不算
const ksTime = G => G.ks.res ? G.ks.res.time : (G.ks.go ? G.t - G.ks.t0 : 0) + KS_DEATH_S * G.ks.deaths;
function ksMark(G, e, S) {
  const avg = S.mobs.reduce((a, [m]) => a + MOB[m].hp, 0) / S.mobs.length;
  e.ksBig = e.kind === 'boss' || MOB[e.mob].hp >= avg * 1.3 ? 1 : 0;
}
function ksSpawn(G, index, S) {
  if(G.tw)return twGenerate(G);
  if(S.fork)return ksStarSpawn(G,index,S);
  const K = G.ks, N = ksNorm(K.dg), hk = (S.hpK || 1) * (S.boss ? N[1] : N[0]);
  S.mobs.forEach(([m, x, y], j) => {
    const key = index + ':' + j; if (!S.boss && K.dead[key]) return;
    // 双禽两只都算首领。跟班、幻象和词缀召唤物不吃额外倍率，重开仍从模板算起。
    const hpK = S.boss && MOB[m].boss ? hk * ksBossHpK(K.dg,K.lv) : hk;
    const e = mkMob(G, m, G.dg.lv, x, y, { hpK, dmgK: S.dmgK || 1 }); e.ksKey = key; ksMark(G, e, S);
    if (e.kind === 'boss') G.boss = e;
  });
  ksOptSpawn(G, index);
}
// 可选小怪：清过的厅回来也在（还没打的那几队）
function ksOptSpawn(G, index) {
  if(G.tw)return;
  const S = G.dg.stages[index]; if (!S || S.boss) return;
  if(S.fork)return ksStarSpawn(G,index,S);
  const N = ksNorm(G.ks.dg), hk = (S.hpK || 1) * N[0], types = [S.mobs[0][0], S.mobs[Math.floor(S.mobs.length / 2)][0], S.mobs[S.mobs.length - 1][0]];
  KS_OPT_AT.forEach(([px, py], p) => types.forEach((m, i) => {
    const key = index + ':o' + p + ':' + i;
    if (G.ks.dead[key] || G.units.some(u => u.alive && u.ksKey === key)) return;
    const e = mkMob(G, m, G.dg.lv, px + (i - 1) * 46, py + (i === 1 ? -30 : 22), { hpK: hk, dmgK: S.dmgK || 1, pack: 900 + index * 10 + p });
    e.ksKey = key; e.ksOpt = 1; ksMark(G, e, S);
  }));
}
// 第一波打完（厅里不剩必经小怪）就放第二波，从出口冲过来直接开打；团灭重来时只放还没死的
function ksWaveSpawn(G) {
  const K = G.ks, index = G.stageI, S = G.stage; K.wvT = G.stageT;
  const N = ksNorm(K.dg), hk = (S.hpK || 1) * N[0], out = [];
  ksWave(S).forEach(([m, x, y], j) => {
    const key = index + ':w' + j; if (K.dead[key]) return;
    const e = mkMob(G, m, G.dg.lv, x, y, { hpK: hk, dmgK: S.dmgK || 1 }); e.ksKey = key; e.ksWave = 1; ksMark(G, e, S); out.push(e);
  });
  if (!out.length) return;
  const tank = G.party.find(u => u.alive && u.role === 'tank') || G.party.find(u => u.alive) || G.player;
  engage(G, out[0], tank);
  ev(G, { k: 'ksWave', n: out.length });
}
// 还差多少镇压度：必经小怪没打完的加上已有的够不够
function ksReqLeft(G) { let n = 0; for (const k in G.ks.req) if (!G.ks.dead[k]) n += G.ks.req[k]; return n }
function ksOptAlive(G) {
  const out = [];
  G.dg.stages.forEach((S, i) => { if (!S.boss) KS_OPT_AT.forEach((_, p) => { if ([0, 1, 2].some(k => !G.ks.dead[i + ':o' + p + ':' + k])) out.push(i) }) });
  return out;
}

/* —— 每拍：计时、拉怪状态、词缀 —— */
function ksTick(G, dt) {
  const K = G.ks; if (!K || K.done || G.state !== 'play') return;
  let fighting = false, boss = null, left = false;
  for (const u of G.units) if (u.team === 1 && u.alive) { if (u.combat) { fighting = true; if (u.kind === 'boss' && !u.sumBy && !(G.tw && (u.m4of || u.down > 0))) boss = u } else if (!u.ksOpt) left = true }
  // 打完可选小怪、或者小怪厅里只打了一队可选的：回到没开打的状态，门和寻路照常；必打的都死了就让本区照常清场
  if (!G.tw && !G.stage.fork && G.pull && !fighting && (G.cleared || (!G.stage.boss && left))) G.pull = false;
  if (!G.tw && !G.stage.fork && !fighting && !left && !G.cleared && !G.stage.boss && K.wvT !== G.stageT) ksWaveSpawn(G);
  if (!K.go && (fighting || G.tw&&G.pull)) { K.orKey=G.player?.flags?.khOrange; K.orCom=G.player?.flags?.khOrCom; K.go = true; K.t0 = G.t }   // 首组当拍击杀也启动计时
  if(fighting&&K.go){
    const review=ksReview(G),i=G.tw?.where??G.stageI;
    if(G.tw)(review.names||=[])[i]=rooms[i].name;
    review.time[i]=(review.time[i]||0)+dt;
  }
  if (K.has.xiangliu) ksPools(G, dt);
  if (K.has.bifang) ksFire(G, dt, fighting);
  if(G.state!=='play')return;
  // 毒池和火圈可能在本拍杀死一队的最后一只。先重判战斗，再结算岔路和出口守卫。
  if(fighting && (K.has.xiangliu || K.has.bifang))
    fighting=G.units.some(e=>e.team===1 && e.alive && e.combat);
  if(G.stage.fork)ksStarTick(G,fighting);
  if (K.has.xingtian) ksRage(G);
  if (K.has.kunhua) ksKun(G, dt, boss);
  if (K.has.jiuying) ksJiuying(G, dt, fighting);
}
function ksKill(G, u) {
  const K = G.ks; if (!K || K.done) return;
  if (u.team === 0) { if (G.party.indexOf(u) >= 0) { K.deaths++; ev(G, { k: 'ksDeath', u: u.id }) } return }
  if (u.ksKey && !K.dead[u.ksKey]) {
    K.dead[u.ksKey] = 1;
    if(K.star&&!G.tw)ksStarLink(K,G.stageI,u.starLane);
    // 长图按整组清完计一次镇压，死亡表只负责重试时不复活已杀个体。
    const bp = G.tw ? 0 : u.starBp || (u.ksOpt ? KS_OPT_MOB : K.req[u.ksKey] || 0);
    if (bp) { const was = K.sup; K.sup += bp; ev(G, { k: 'ksSup', v: bp, u: u.id }); if (was < KS_NEED && K.sup >= KS_NEED) ev(G, { k: 'ksFull' }) }
  }
  if (u.kind === 'boss') return;
  if (u.ksKun && K.has.kunhua) {
    // 只反噬召唤者。首领倒地清掉剩余小鲲时不转给同场的另一只首领。
    const b=G.byId[u.sumBy];
    if(b?.alive && b.kind==='boss' && ksBacklash(G,b,'kunhua',b.hpMax*.015))ev(G,{k:'ksRecoil',u:b.id});
  }
  if (K.has.xiangliu) { K.pools.push({ id: ++K.poolN || (K.poolN = 1), x: u.x, y: u.y, r: 70, t: 6, acc: 0 }); ev(G, { k: 'ksPool', x: u.x, y: u.y }) }
  if (K.has.taotie && !u.ksKun) {      // 饕餮只喂小怪：首领不回血，小鲲倒下也不算（不然鲲化周首领永远打不死）
    // 三只一组，不重复使用前一轮的击杀，不把召唤物和未交战的单位计入。
    if(u.ksKey && !u.sumBy && !u.ksFed){
      u.ksFed=1;
      K.feast=K.feast.filter(t=>G.t-t<=2.5+1e-7);
      K.feast.push(G.t);
      if(K.feast.length===3){
        K.feast.length=0;K.feastUntil=G.t+8;
        ev(G,{k:'ksHaste'});
      }
    }
    let n = 0;
    for (const m of G.units) if (m.team === 1 && m.alive && m !== u && m.kind !== 'boss' && m.combat && len2(m.x - u.x, m.y - u.y) <= 160) { m.hp = Math.min(m.hpMax, m.hp + Math.round(m.hpMax * .15)); n++; ev(G, { k: 'ksHeal', u: m.id }) }
    if (n) ev(G, { k: 'ksFeast', u: u.id, n });
  }
}
// 打在队员身上的伤害：层数系数、刑天狂怒、小鲲越拖越凶、坦克开了减伤
function ksHitK(G, src, tg, o) {
  if (tg.team !== 0 || o.ksAff || (src && src.team === 0)) return 1;
  let k = G.ks.dmgK;
  // 只认关卡刷出的首领本体（包括双禽两只），不放大词缀、同模板召唤物或小怪。
  if(G.ks.lv>=15 && src?.kind==='boss' && src.ksKey && !src.sumBy){
    k*=KS_HIGH_BOSS[G.ks.dg]?.hit||1;
    // 流波末两战的反伤、潮印叠加。只收窄高层本体伤害，保留词缀、失误惩罚和小怪强度。
    if(G.ks.dg==='liubo'&&(src.mob==='daxie'||src.mob==='kun'))k*=1-.022*(G.ks.lv-15);
  }
  // 狂怒的三成只加在普攻上（近战和远程）。点名、读条、地面招多按血量百分比扣，再乘就连坦克也一下倒。
  if (src) { if (src.ksRage && (o.melee || o.phys && !o.av)) k *= 1.3; if (src.ksKun) k *= Math.min(2, 1 + .08 * Math.floor((G.t - src.ksBorn) / 4)) }
  if (tg.ksGuardT > G.t) k *= .75;
  return k;
}
function ksAffHit(G, src, u, pct) { if (u.alive) dealDmg(G, src, u, u.hpMax * pct, { raw: 1, ksAff: 1, nocrit: 1 }) }
function ksCountMiss(G, aff, u, miss) { const m = G.ks.miss[aff] || (G.ks.miss[aff] = { n: 0, bad: 0 }); m.n++; if (miss) { m.bad++; if (u.kind === 'bot') ev(G, { k: 'ksMiss', u: u.id, a: aff }) } }

// 词缀额外伤害没有英雄来源，不暴击，不触发职业连锁，不在非战斗时拉怪。
// 用结算过的伤害算刑天/九婴的增量，环境攻击只取基础生命比。首领留一口气给正常阶段判定。
function ksBacklash(g,e,key,amount){
  const k=g.ks;
  if(!k||k.done||g.state!=='play'||!e?.alive||!e.combat||e.reset||e.team!==1||
     e.down>0||e.fly||e.def?.sunk||e.def?.orb||e.swal>0||e.hp<1)return 0;
  if(key==='xiangliu'||key==='bifang'||key==='kunhua'){
    if(e.m5k>0)amount*=Math.min(1,e.m5k);
    if(e.guardK>0)amount*=Math.min(1,e.guardK);
    if(hasBuff(e,'wall'))amount*=.5;
  }
  const d=Math.min(e.hp-(e.kind==='boss'?1:0), Math.round(amount));
  if(d<=0)return 0;
  const dealt=dealDmg(g,null,e,d,{raw:1,ksAff:1,nocrit:1,khEcho:1});
  if(dealt>0){k.affDamage+=dealt;k.affBy[key]=(k.affBy[key]||0)+dealt}
  return dealt;
}
function ksExploit(g,e,d){
  // 两个易伤窗口若同时出现，取强的一项，按初次命中的实际伤害追加。
  if(e.ksSoftUntil>g.t)ksBacklash(g,e,'jiuying',d*.3);
  else if(e.ksRage)ksBacklash(g,e,'xingtian',d*.2);
}
const ksSwift=g=>g.ks?.feastUntil>g.t?1/1.2:1;

/* 相柳：毒池六秒，站里面每半秒掉 2% 最大生命 */
function ksPools(G, dt) {
  const K = G.ks;
  for (let i = K.pools.length - 1; i >= 0; i--) {
    const p = K.pools[i]; p.t -= dt; if (p.t <= 0) { K.pools.splice(i, 1); continue }
    p.acc += dt; if (p.acc < .5) continue; p.acc -= .5;
    for (const u of G.party) if (u.alive && len2(u.x - p.x, u.y - p.y) <= p.r + u.r * .4) ksAffHit(G, null, u, .02);
    for(const m of G.units)if(m.team===1 && m.alive && m.combat &&
        !(m.ksVenomAt>G.t+1e-7) && dist(m,p)<=p.r+m.r*.4){
      m.ksVenomAt=G.t+.5;
      ksBacklash(G,m,'xiangliu',m.hpMax*(m.kind==='boss'?.0015:.015));
    }
  }
}
const ksInPool = (G, u) => G.ks.pools.find(p => p.t > .3 && len2(u.x - p.x, u.y - p.y) <= p.r + u.r * .4);
/* 毕方：战斗里每 25 秒点燃一人六秒，五码内的队友每半秒掉 2%，自己掉 1% */
function ksFire(G, dt, fighting) {
  const K = G.ks, F = K.fire;
  if (F) {
    const u = G.byId[F.u];
    if (!u || !u.alive || G.t >= F.end) { K.fire = null; return }
    F.acc += dt; if (F.acc < .5) return; F.acc -= .5;
    ksAffHit(G, null, u, .01);
    let clear=true;
    for (const p of G.party) if (p !== u && p.alive && dist(p,u)<=100) { clear=false;ksAffHit(G, null, p, .02); F.hit = (F.hit || 0) + 1 }
    if(clear && u.alive)for(const m of G.units)if(m.team===1&&m.alive&&m.combat&&dist(m,u)<=100)
      ksBacklash(G,m,'bifang',m.hpMax*(m.kind==='boss'?.001:.01));
    return;
  }
  if (!fighting) { K.fireT = Math.min(K.fireT, 15); return }
  K.fireT += dt; if (K.fireT < 25) return; K.fireT = 0;
  const pool = G.party.filter(p => p.alive); if (pool.length < 2) return;
  const u = pool[Math.floor(G.rnd() * pool.length) % pool.length];
  K.fire = { u: u.id, end: G.t + 6, acc: 0, hit: 0 };
  if (u.kind === 'bot' || (u === G.player && G.auto && !G.manual)) {
    const miss = G.rnd() < ksRate(G, u, 'bifang'); ksCountMiss(G, 'bifang', u, miss);
    u.ksRun = G.t + (miss ? 2.6 + G.rnd() * 1.2 : .4 + G.rnd() * .4);
    if(!miss&&ksKnow(G,u,'bifang')>=4)u.ksRun-=.18;
  }
  ev(G, { k: 'ksFire', u: u.id });
}
/* 刑天：首领和大怪血量低于三成狂怒，坦克看到了会开减伤 */
function ksRage(G) {
  for (const e of G.units) {
    if (e.team !== 1 || !e.alive || !e.ksBig) continue;
    if (e.ksRage) { if (e.hp > e.hpMax * .3 || !e.combat) e.ksRage = 0; else if (e.atkK < 1.2) e.atkK = 1.2; continue }
    if (!e.combat || e.hp > e.hpMax * .3) continue;
    e.ksRage = 1; e.atkK = Math.max(e.atkK, 1.2); G.ks.rages++;
    ev(G, { k: 'ksRage', u: e.id });
    const tk = G.tank;
    if (tk && tk.alive && (tk.kind === 'bot' || (tk === G.player && G.auto && !G.manual))) {
      const miss = G.rnd() < ksRate(G, tk, 'xingtian'); ksCountMiss(G, 'xingtian', tk, miss);
      if (!miss) tk.ksGuardT = G.t + 8;
    }
  }
}
/* 鲲化：首领在打的时候每 30 秒召两条小鲲，活得越久打人越疼 */
function ksKun(G, dt, boss) {
  const K = G.ks; if (!boss?.alive||!boss.combat) { K.kunT = 0; return }
  K.kunT += dt; if (K.kunT < 30) return; K.kunT = 0; K.kunW++;
  for (let i = 0; i < 2; i++) {
    const ang = boss.face + PI + (i ? .9 : -.9), ad = mkMob(G, 'ks_kunmiao', boss.lv, boss.x + dcos(ang) * (boss.r + 80), boss.y + dsin(ang) * (boss.r + 80), { sumBy: boss.id, face: ang });
    if(G.tw){ad.px=boss.x;ad.py=boss.y}
    clampB(G, ad); ad.px = ad.x; ad.py = ad.y; ad.hx = boss.hx; ad.hy = boss.hy; ad.combat = true; ad.combatT = G.t; ad.prio = 2; ad.ksKun = K.kunW; ad.ksBorn = G.t;
    const pool = G.party.filter(p => p.alive && p !== G.tank), p = pool.length ? pool[Math.floor(G.rnd() * pool.length) % pool.length] : G.party.find(q => q.alive); if (p) addThreat(ad, p, 150);
  }
  ev(G, { k: 'ksKun', u: boss.id, w: K.kunW });
}
/* 九婴：小怪隔一阵读三秒「九婴啼」，没打断全队掉两成生命 */
function ksJiuying(G, dt, fighting) {
  const K = G.ks; if (!fighting) { K.castT = Math.min(K.castT, 4); return }
  K.castT += dt; if (K.castT < 10) return;
  const pool = G.units.filter(e => e.team === 1 && e.alive && e.combat && e.kind !== 'boss' && !e.sumBy && !e.bc && !(e.stun > 0));
  if (!pool.length) return; K.castT = G.rnd() * 2;
  const e = pool[Math.floor(G.rnd() * pool.length) % pool.length];
  e.bc = { id: 'ks_jy', n: '九婴啼', t: 0, dur: 3, intr: 1, ks: 1 }; e.swing = null; e.act = 'cast'; e.actT = 0;
  setIntrDuty(G, e); ev(G, { k: 'ksCast', u: e.id });
}
function ksCastDone(G, e, c) {
  G.ks.reviewCasts.miss++;
  ev(G, { k: 'ksScream', u: e.id });
  for (const u of G.party) ksAffHit(G, e, u, .2);
}
// 九婴啼的打断：派一个能断的队友，按他对这个本这个词缀的熟练决定会不会漏
function ksIntr(G, u, I, e, fr) {
  // 普通队友沿用分工。精通后看距离和冷却，给主断留足时间，最后一刻才补位。
  const backup=fr>=.81 && ksKnow(G,u,'jiuying')>=12 && ksReadyKick(u,e);
  if (I.who !== 'bots') return backup || (I.backup > 0 && fr >= I.backup) ? e : null;
  if (I.ksW === undefined) {
    const c = G.party.filter(p => p.alive && p.kind === 'bot' && INTR_SK[p.cls] && p.sk.indexOf(INTR_SK[p.cls]) >= 0 && !(p.cds[INTR_SK[p.cls]] > 0));
    const near=c.filter(p=>ksKnow(G,p,'jiuying')>=7 && ksReadyKick(p,e)), candidates=near.length?near:c;
    const w=candidates.length?candidates[Math.floor(G.rnd()*candidates.length)]:null;
    I.ksW = w ? w.id : 0; I.ksAt = .3 + G.rnd() * .35;
    I.ksMiss = w ? G.rnd() < ksRate(G, w, 'jiuying') : true;
    if (w) ksCountMiss(G, 'jiuying', w, I.ksMiss);
  }
  if(u.id!==I.ksW)return backup?e:null;
  return !I.ksMiss && fr>=I.ksAt?e:null;
}
function ksReadyKick(u,e){
  const id=INTR_SK[u.cls],s=SK[id];
  return !!s && u.sk.includes(id) && !(u.cds[id]>0) && u.res>=s.cost && !(u.stun>0) &&
    dist(u,e)-e.r<=(s.range==='melee'?u.r+MELEE_R:s.range);
}
function ksKnow(g,u,a){
  if(u.kind!=='bot'||!g.ks?.has[a])return 0;
  if(u.ksName!==u.name)ksBot(u);
  return khCrewLevel(u.ksXP[g.ks.dg+'_'+a]);
}
function ksExperience(g,u){
  const aff=g.ks.aff;
  if(!aff.length)return 4;
  let xp=0;
  for(const a of aff)xp+=ksKnow(g,u,a);
  return Math.floor(xp/aff.length);
}
// 首领机制的失误（忘了躲、漏打断）在秘境里也按词缀熟练减，和团本同一张表。普通五人本不变。
const ksCalm=(g,u)=>g.ks?1-khCrewReduction(ksExperience(g,u))/100:1;

/* —— 队友：熟练度、走位、挑目标 —— */
// 失误率沿用团本的新规则（mastery.js）：按水平定基础，按这个本这个词缀的熟练减，满级减 76%，最低 0.5%
function ksSkill(u) { if (u.skill !== undefined) return skillOf(u); return u.ksSkp || (u.ksSkp = skillOf({ skill: .62, name: u.name, id: u.id })) }
function ksRate(G, u, aff) {
  if (u.kind !== 'bot') return u === G.player && G.auto && !G.manual ? KH_CREW_MISS_FLOOR : 0;
  const lv=ksKnow(G,u,aff);      // 集合石、固定队换人以后按新名字重读
  return khCrewRateBase(ksSkill(u), KS_AFF[aff].k, u.ksStyle, lv, false);
}
function ksBot(u) {
  u.ksName = u.name; u.ksSkp = null;
  u.ksStyle = raidCrewStyle(u.name, u.cls, roleOf(u));
  const M = typeof CH !== 'undefined' && CH && u.name ? CH.crewMem && Object.prototype.hasOwnProperty.call(CH.crewMem, u.name) ? CH.crewMem[u.name] : null : null;
  u.ksXP = M && M.ksm && typeof M.ksm === 'object' ? M.ksm : {};
}
// 0–3 级以安全处理为主，4–6 级逐渐读懂战况。7 级起用词缀走位，10 级会等时机，满级补位。
// 只检查短距离直达的安全点。墙后、预警圈内、需穿过队友的落点都不能用。
function ksSafeStep(g,u,p,fire){
  if(g.tw&&!twFree(g,...plane(u),...plane(p)))return false;
  const b=g.bounds;
  if(b.t==='c'?len2(p.x,p.y)>b.r-u.r:Math.abs(p.x)>b.w/2-u.r||Math.abs(p.y)>b.h/2-u.r)return false;
  if(g.stage.fork && ksStarBlocked(ksStarBlocks(g),u,p,u.r))return false;
  const mid={x:(u.x+p.x)*.5,y:(u.y+p.y)*.5};
  for(const z of g.zones)if(z.team===0 && (inZone(z,p.x,p.y,18)||inZone(z,mid.x,mid.y,18)))return false;
  if(g.m6 && (m6InFire(g.m6,p.x,p.y,20)||m6InFire(g.m6,mid.x,mid.y,20)))return false;
  // 到射线段的最短距离，避免绕到毒池另一侧时横穿毒池。
  const dx=p.x-u.x,dy=p.y-u.y,r2=dx*dx+dy*dy||1;
  const gap=q=>{
    const t=clamp(((q.x-u.x)*dx+(q.y-u.y)*dy)/r2,0,1);
    return len2(u.x+dx*t-q.x,u.y+dy*t-q.y);
  };
  if(fire)for(const a of g.party){
    if(a===u||!a.alive)continue;
    if(dist(a,p)<118||gap(a)<=104)return false;
  }
  for(const a of g.ks.pools)if(gap(a)<a.r+u.r*.4+4)return false;
  return true;
}
function ksFindPost(g,u,foes,fire,xp){
  let best=null,cost=Infinity;
  const test=(p,weight)=>{
    const d=dist(u,p);
    if(d>(fire?(xp>=10?265:155):160)||d+weight>=cost||!ksSafeStep(g,u,p,fire))return;
    best=p;cost=d+weight;
  };
  if(fire){
    // 近战优先维持攻击距离，坦克不拖着首领乱跑。没有安全点就保持原本的离队行为。
    if(roleOf(u)==='heal' && g.party.some(a=>a.alive&&a.hp<a.hpMax*.65))return null;
    for(const e of foes){
      if(e.reset||e.fly||e.down>0||e.def.orb||dist(u,e)>360||e.kind==='boss'&&u===g.tank)continue;
      const reach=CLS[u.cls].auto?.melee ? Math.min(93,u.r+e.r+MELEE_R-5) : 88;
      const start=datan2(u.y-e.y,u.x-e.x);
      for(let j=0;j<12;j++){
        const a=start+j*PI/6,p={x:e.x+dcos(a)*reach,y:e.y+dsin(a)*reach};
        if(e.kind==='boss' && Math.abs(angDiff(e.face,a))<1.25)continue;
        let extra=0;
        if(xp>=10)for(const b of foes)if(b!==e&&dist(b,p)<92)extra++;
        test(p,-28*extra);
      }
    }
  }else{
    // 让追着自己的近战怪站在池内，自己贴外缘。跳过远程、首领和断壁引撞。
    for(const pool of g.ks.pools){
      if(pool.t<1.15||dist(u,pool)>245)continue;
      for(const m of foes){
        if(m.target!==u.id||m.def.ranged||m.kind==='boss'||m.starRam||dist(m,pool)>190)continue;
        const a=datan2(u.y-pool.y,u.x-pool.x),r=pool.r+u.r*.4+15;
        for(const off of [0,.55,-.55,1.1,-1.1]){
          const p={x:pool.x+dcos(a+off)*r,y:pool.y+dsin(a+off)*r};
          // 从怪的方向算出追击结束时的位置。已在毒池内则无需额外移动。
          const d=dist(p,m)||1, step=clamp(1-(m.r+u.r+22)/d,0,1);
          const x=m.x+(p.x-m.x)*step,y=m.y+(p.y-m.y)*step;
          if(len2(x-pool.x,y-pool.y)<=pool.r+m.r*.4)test(p,0);
        }
      }
    }
  }
  return best;
}
// 在优先完成机制、逃离危险、救人和选目标之后，才可主动寻找词缀站位。
function ksPost(g,u,foes){
  if(u.kind!=='bot'||u.ai.dz)return false;
  const k=g.ks,fire=k.fire?.u===u.id;
  if(fire){
    if(!(u.ksRun<=g.t)||k.fire.end-g.t<.45||u===g.tank&&g.stage.boss)return false;
  }else if(u!==g.tank||!k.pools.length||g.stage.boss)return false;
  const xp=ksKnow(g,u,fire?'bifang':'xiangliu');
  if(xp<7)return false;
  const tag=fire?k.fire.end:-k.poolN;
  let cache=u.ksPost;
  if(!cache||cache.tag!==tag||cache.until<=g.t){
    const p=ksFindPost(g,u,foes,fire,xp);
    cache=u.ksPost={tag,p,until:g.t+.3};
  }
  const p=cache.p;
  if(!p||!ksSafeStep(g,u,p,fire))return false;
  u.ai.goal=null;u.mx=u.my=0;
  if(dist(u,p)>8)moveTo(u,p.x,p.y,6);
  return true;
}
// 只为已出现或即将到来的窗口短暂留爆发。高压期、进入斩杀或等待到点都立即放行。
function ksBurstPlan(g,u,t){
  const k=g.ks;
  if((t.ksSoftUntil>g.t&&ksKnow(g,u,'jiuying')>=7)||
      (t.ksRage&&ksKnow(g,u,'xingtian')>=7)||
      (k.feastUntil>g.t&&ksKnow(g,u,'taotie')>=7)||
      (t.ksKun&&ksKnow(g,u,'kunhua')>=10))return 1;
  const ratio=t.hp/t.hpMax;
  if((t.ksBig&&ratio>.30&&ratio<.39&&ksKnow(g,u,'xingtian')>=10)||
     (!g.stage.boss && ksKnow(g,u,'jiuying')>=10 && (k.castT>=8||g.byId[g.intr?.eid]?.bc?.ks))||
     (k.feast.length&&g.t-k.feast[0]<2.5&&ksKnow(g,u,'taotie')>=10)||
     (g.stage.boss&&k.kunT>27&&ksKnow(g,u,'kunhua')>=12)){
    if(!(u.ksHoldLock>g.t)){u.ksHoldEnd=g.t+3.2;u.ksHoldLock=g.t+10}
    if(u.ksHoldEnd>g.t)return -1;
  }
  return 0;
}
// 分摊期间，即使开爆发重置了冷却，电脑也不要用冲锋、影步或连招跳出金圈。
function ksTuskLeap(g,u,id){
  if(!g.zones.some(z=>z.kind==='soak' && z.s===g.boss.id))return false;
  if(id==='w_charge'||id==='w_army'||id==='r_step'||id==='r_phantom')return true;
  const t=g.byId[u.target];
  return u.flags.t_windshadow && t && SK[id]?.range==='melee' && hasBuff(u,'flurry') && !behind(u,t);
}
// 高层诸怀：让坦克站在金圈近侧，
// 给低血量队友多分一份伤害。毕方点名者优先离队，不往圈内带火。
function ksTuskSoak(g,u,z){
  if(g.ks.fire?.u===u.id && u.ksRun<=g.t)return 2;
  if(u===g.tank){
    if(dist(u,z)<=z.r-10)return 2;
    moveTo(u,z.x,z.y,z.r-12);
  }else{
    if(dist(u,z)<=z.r*.5)return 2;
    moveTo(u,z.x+(u.id%3-1)*24,z.y+(u.id%2?18:-18),5);
  }
  return 1;
}
// 毒池或火圈靠着桥边时，沿路面找能走出去的方向，不反复朝悬崖外迈步。
function ksEvade(g,u,o,dx,dy,r,stop){
  if(g.tw){
    const a=datan2(dy,dx),from=plane(u);
    for(let i=0;i<12;i++){
      const angle=a+(i%2?(i+1):-i)*PI/12;
      const p={x:o.x+dcos(angle)*r,y:o.y+dsin(angle)*r};
      if(twFree(g,...from,...plane(p)))return moveTo(u,p.x,p.y,stop)
    }
  }
  moveTo(u,o.x+dx*r,o.y+dy*r,stop)
}
// 返回 true：这一拍我替它走了
function ksMove(G, u, dt, foes) {
  const K = G.ks; if (!K || K.done || (u === G.player && !(G.auto && !G.manual))) return false;
  if(G.tw&&twRamLure(G,u,foes))return true;
  if(G.stage.fork&&ksStarLure(G,u,foes))return true;
  if (K.fire && K.fire.u === u.id && u.ksRun && G.t >= u.ksRun) {
    let cx = 0, cy = 0, n = 0, near = false;
    for (const p of G.party) if (p !== u && p.alive) { cx += p.x; cy += p.y; n++; if (len2(p.x - u.x, p.y - u.y) < 135) near = true }
    const post=ksKnow(G,u,'bifang')>=7 && !G.party.some(p=>p!==u&&p.alive&&dist(p,u)<=110);
    if (n && near && !post) {
      cx /= n; cy /= n; let dx = u.x - cx, dy = u.y - cy; const d = len2(dx, dy) || 1; dx /= d; dy /= d;
      ksEvade(G,u,u,dx,dy,60,2); clampB(G, u);
      const t0 = G.byId[u.target]; if (t0 && t0.alive && t0.team === 1) botAct(G, u, t0, foes, false, true);
      return true;
    }
  }
  if (K.pools.length) {
    const p = ksInPool(G, u);
    if (p) {
      if (u.ksPool !== p.id) {
        u.ksPool = p.id; const miss = G.rnd() < ksRate(G, u, 'xiangliu'); ksCountMiss(G, 'xiangliu', u, miss);
        u.ksPoolAt = G.t + (miss ? 2 + G.rnd() : .3 + G.rnd() * .3);
      }
      if (G.t >= u.ksPoolAt) {
        let dx = u.x - p.x, dy = u.y - p.y; const d = len2(dx, dy); if (d < 1) { dx = 1; dy = 0 } else { dx /= d; dy /= d }
        ksEvade(G,u,p,dx,dy,p.r+u.r+24,3);
        const t0 = G.byId[u.target]; if (t0 && t0.alive && t0.team === 1) botAct(G, u, t0, foes, false, true);
        return true;
      }
    }
  }
  return false;
}
function ksTarget(G, u, tg, foes) {
  const K = G.ks; if (!K || u === G.tank) return null;
  // 被困的队友、真假首领与引爆火婴优先，处理完才转小鲲。
  if(G.m4?.mir||G.m5?.foam?.length||tg?.def?.orb)return null;
  if(K.has.jiuying && ksKnow(G,u,'jiuying')>=7){
    const open=foes.find(f=>f.ksSoftUntil>G.t);
    if(open)return open;
  }
  if (K.has.kunhua && K.kunW) {
    let kun = null; for (const f of foes) if (f.ksKun && (!kun || f.hp < kun.hp)) kun = f;
    if (kun) {
      if (u.ksKunW !== K.kunW) {
        u.ksKunW = K.kunW; const miss = G.rnd() < ksRate(G, u, 'kunhua'); ksCountMiss(G, 'kunhua', u, miss);
        const xp=ksKnow(G,u,'kunhua');
        u.ksKunAt=G.t+(miss?6+G.rnd()*4:xp>=10?.15+G.rnd()*.15:xp>=7?.3+G.rnd()*.4:.5+G.rnd());
      }
      if (G.t >= u.ksKunAt) return kun;
      const b = foes.find(f => f.kind === 'boss' && !f.sumBy); return b || null;
    }
  }
  if (K.has.xingtian && ksKnow(G,u,'xingtian')>=7 && !G.twins && !G.stage.boss){
    const angry=foes.find(f=>f.ksRage);
    if(angry)return angry;
  }
  if (K.has.taotie && roleOf(u) === 'dps') {
    const pack = foes.filter(f => f.kind !== 'boss' && !f.sumBy);
    if (pack.length > 1) {
      if (!(u.ksFeastT > G.t)) { const miss = G.rnd() < ksRate(G, u, 'taotie'); ksCountMiss(G, 'taotie', u, miss); u.ksFeastMiss = miss; u.ksFeastT = G.t + 6 }
      // 压到一起后优先收掉三只。第一只死后只追残血，别让新进场的大怪把窗口拖过。
      if(!u.ksFeastMiss && ksKnow(G,u,'taotie')>=7){
        if(K.feast.length && G.t-K.feast[0]<=2.5)return pack.reduce((a,b)=>a.hp<=b.hp?a:b);
        if(pack.length>=3){
          const trio=pack.sort((a,b)=>a.hp-b.hp).slice(0,3);
          return trio[2].hp<trio[2].hpMax*.16?trio[0]:trio[2];
        }
      }
      let best = null; for (const f of pack) { const v = f.hp / f.hpMax; if (!best || (u.ksFeastMiss ? v < best.hp / best.hpMax : v > best.hp / best.hpMax)) best = f }
      return best;
    }
  }
  return null;
}

/* —— 自动寻路：镇压度不够时先去清可选小怪；最后一个首领的门要镇压度满了才开 —— */
function ksRoute(G) {
  const K = G.ks, F = G.five, P = G.player;
  if (!K || K.done || !G.cleared || !(G.auto && !G.manual) || K.sup >= KS_NEED) return false;
  if (K.sup + ksReqLeft(G) >= KS_NEED) return false;
  const here = G.units.filter(u => u.team === 1 && u.alive && u.ksOpt && !u.combat);
  if (!F.walk && G.t < F.readyAt) return true;
  if (here.length) { let b = here[0]; for (const u of here) if (len2(u.x - P.x, u.y - P.y) < len2(b.x - P.x, b.y - P.y)) b = u; khFiveNav(G, P, b.x, b.y, 40); return true }
  const rooms = ksOptAlive(G); if (!rooms.length) return false;
  const back = rooms.filter(i => i < G.stageI), ahead = rooms.filter(i => i > G.stageI && i < F.done);
  if (back.length) { khFiveNav(G, P, 0, F.gap - 275, 10); return true }
  if (ahead.length) return false;
  return false;
}
function ksGate(G, step) {
  const K = G.ks, F = G.five;
  if (!K || step <= 0 || G.stageI + step !== F.regions.length - 1 || K.sup >= KS_NEED) return false;
  for (const u of G.party) if (u.y < -F.gap / 2 + 20) { u.y = u.py = -F.gap / 2 + 24 }
  ev(G, { k: 'ksGate' });
  return true;
}
// 打完最后一个首领：只算结果，不动存档（存档由界面 ksApply 写，模拟器直接读 G.ks.res）
function ksFinish(G) {
  const K = G.ks; if (!K || K.done) return;
  K.done = true;
  const time = (K.go ? G.t - K.t0 : 0) + KS_DEATH_S * K.deaths, inTime = time <= K.limit;
  K.res = { time, inTime, up: ksUp(time, K.limit), limit: K.limit, deaths: K.deaths, sup: K.sup };
  ev(G, { k: 'ksDone', inTime });
}
// 结算写进存档：记录、秘境分、镇石、奖励、碎片、队友熟练
function ksApply(ch, G, rnd = MRND) {
  const K = G.ks, r = K && K.res; if (!r || K.paid) return null; K.paid = true;
  ksSync(ch);
  const wk = Math.max(weekKey(Date.now()),ch.keystone?.wk||0,ch.ksWeekBest?.wk||0), out = { ...r, lv: K.lv, dg: K.dg, own: K.own };
  out.score0 = ksScore(ch);
  const rec = { lv: K.lv, time: Math.round(r.time), inTime: r.inTime, limit: K.limit }, old = ch.ksBest && ch.ksBest[K.dg];
  if (ksDgScore(rec, K.dg) > ksDgScore(old, K.dg)) { (ch.ksBest || (ch.ksBest = {}))[K.dg] = rec; out.best = true }
  out.score1 = ch.ksScore = ksScore(ch);
  if (!ch.ksWeekBest || ch.ksWeekBest.wk !== wk || ch.ksWeekBest.lv < K.lv) ch.ksWeekBest = { wk, lv: K.lv };
  if (K.own && ch.keystone) { ch.keystone.lv = clamp(K.lv + r.up, KS_MIN, KS_TOP); ch.keystone.dg = ksPick(rnd); ch.keystone.wk = wk }
  else if (!ch.keystone) ch.keystone = { dg: ksPick(rnd), lv: KS_MIN, wk };
  out.key = ch.keystone ? { ...ch.keystone } : null;
  const L = ksLootLv(K.lv, !r.inTime), id = ksLootPick(ch, K.dg, L, rnd);
  if (id) { out.item = id; out.got = ksGive(ch, id, K.dg) }
  if(r.inTime&&K.lv===KS_TOP&&!ch.ksCrown){ch.ksCrown=true;out.crown=KS_CROWN}
  if (r.inTime && K.lv >= 12 && (K.lv>KS_LOOT_TOP || rnd() < .08)) { ch.khShards = (ch.khShards || 0) + 1; out.shard = 1 }
  khOrKeystone(ch,G,out,wk);
  out.learn = ksLearn(G, r.inTime ? 2 : 1);
  out.crew = ksCrewDrops(ch,G,L,r.inTime,rnd);
  return out;
}
// 镇石掉层：放弃、半路回城都算没打完，自己的镇石降一层
function ksAbandon(ch, G) {
  const K = G && G.ks; if (!K || K.done || K.paid) return false; K.paid = true; K.done = true;
  if (G.t - K.t0 > 180) ksLearn(G, 1);
  ksSync(ch);
  if (K.own && ch.keystone) { if (!K.pre) ch.keystone.lv = Math.max(KS_MIN, ch.keystone.lv - 1); return true }      // 从秘境碑进的本，进本时已经降过一层
  return false;
}
// 每个参加的队友：本周这几个词缀在这个本上各涨一点熟练（满 12）
function ksLearn(G, n) {
  if (typeof CH === 'undefined' || !CH) return 0; let c = 0;
  for (const u of G.party) if (u.kind === 'bot' && u.name) {
    const M = crewMem(u.name), m = M.ksm && typeof M.ksm === 'object' ? M.ksm : (M.ksm = {});
    for (const a of G.ks.aff) { const k = G.ks.dg + '_' + a, v = Math.min(KH_MASTERY_CAP, (m[k] | 0) + n); if (v !== m[k]) { m[k] = v; c++ } }
  }
  return c;
}

// 结算时才更新参战者的个人装备，和玩家掉落、周宝箱、团本需求各自独立。
// 身份由世界编号或旅人的完整三元组确认；只在当事人的装备池内补低装等的有效提升。
function ksCrewChance(inTime,up){
  return !inTime?.40:up>=3?1:up===2?.85:.75;
}
function ksCrewDrops(ch,g,layer,inTime,rnd){
  const loot=[],k=g.ks;
  if(!ch||ch!==CH||!KS_BASE[k.dg])return loot;
  for(const u of g.party){
    if(u.kind!=='bot'||!u.name||!u.cls)continue;
    const won=rnd()<ksCrewChance(inTime,k.res?.up);
    // 旅人身上的秘境借装只用于本场战斗，结算从本人原装出发。首次参战也不能用借来的整套装备建档。
    const loan=u.ksLoan&&u.soc===undefined;
    const profile=khBotProfile(ch,u.soc,u.name,u.cls,u.race,u.lv,loan?null:heroEq(u));
    if(!profile||profile.lv!==LV_CAP)continue;
    const {p,key,kit,lv}=profile,role=roleOf(u),ti=khGuildSpecIndex(p,role,u);
    // 个人装有提升，也要检查下次进本的实际配装，避免覆盖借装后装等或职责评分下降。
    const fit=eq=>{
      const worn=khCrewDress(p,{...kit,eq:khWorldEq(p,lv,{eq},null,true)},role,ti);
      const effect=khGuildEffect(p,lv,worn,role,ti);
      return {il:khGuildIl(worn),score:effect.score+khCrewBonus(effect.counts)}
    };
    let best=null,before;
    // 连续三次没有提升后，在下次有可用装备时兑现。落后部位优先，不扩大掉落池。
    const pity=(kit.path?.dry||0)>=3;
    if(won||pity)for(const id of KS_BASE[k.dg]){
      const it=ITEM[ksItemId(id,layer)];
      if(!it||!canUse(p.c,it))continue;
      const v=khBotImprovement(profile,it,role,ti);
      if(!v)continue;
      const was=ITEM[v.old]?.il||0;
      if(it.il<=was||best&&(was>best.was||was===best.was&&v.gain<=best.gain))continue;
      if(loan){
        before??=fit(kit.eq);
        const after=fit(v.eq);
        if(after.il<before.il||after.score+1e-8<before.score)continue;
      }
      best={...v,was,it};
    }
    const t=socNow();
    let next=kit;
    if(best){
      const {slot,old,eq,it,was}=best;
      next=khNextKit(p,kit,eq,{id:it.id,slot,old,boss:ksLastBoss(k.dg),layer:k.lv,by:'ks',t});
      if(!key)khSagaGear(SAVE.soc,p,t,it.id);
      loot.push({name:u.name,slot,old:was,il:it.il,id:it.id,pity:pity&&!won});
    }
    next=khCrewAdvance(p,next,{layer:k.lv,timed:inTime,improved:!!best,t,role,ti});
    if(key)(ch.khCrewGear||={})[key]={...next,lv};
    else p.kit=socInMyGuilds(p.i)?next:{...next,lv};
  }
  return loot;
}
