/* ================= 犯错的代价：前四个五人本（帮手「乙」，2026-12-15） =================
   玩家原话：「电脑ai玩家，不可能完全不犯错嘛，也有偶尔犯错，经常犯错的我就给他踢出去，组新的人。」——犯错得有代价，踢人才有意义。
   原来星陨遗迹、凶水泽、黑水玄宫、流波海墟「全经常犯错」的队伍也照样通关。这里只加重犯错的后果，不动首领血量和普攻，不犯错、正常水平的队伍时长基本不变：
   1. 地上的范围（扇形、直线、圈）打在不该站在那儿的人身上，伤害乘 DG_AVK（坦克吃首领正面的扇形是本分，不乘）。越往后的本越重。
   2. 各本机制没处理好的后果加重——数字直接改在各本的数据里，注释里写着原来的数（搜「犯错代价」）。
   3. 「破绽」：在这几个本里吃了一下该躲的（地上的范围、雷环、羽刺、潮水……坦克除外），身上留一层破绽（60 秒，再吃一下重新计时）；一分钟里吃到第三下起，每多一层多挨 DG_SCAR——
      偶尔失误一次能救回来，连着失误就倒，倒下记在他自己头上。同一下机制里连着挨（4 秒以内）算一次。队友格子上一个红点写着层数。
   4. 「越待越疼」：站在光束里（星陨遗迹的扫场光束）一下接一下挨的，连着挨的每一下比上一下多 DG_STAY——
      踩一脚马上出来不要紧，愣在里面不走（经常犯错的人「整个没反应过来」能愣十来秒）几秒就倒。
   5. 「首领更凶」：被首领该躲的招打中一下（同一下机制只算一次），这个首领这一场的伤害多 DG_RAGE（一直叠，团灭重来清掉）——
      一个人老吃机制，全队跟着挨更重的打；屏幕上写是谁吃的。九婴「九首连啼」漏一声它更凶，是同一个意思。
   野外、竞技场、战场、团本、北极天柜都不走这里。 */
const DG_AVK = { ruins: 1.6, xiong: 1.5, xuangong: 2.2, liubo: 1.75 };
const DG_SCAR = { ruins: .8, xiong: 1.5, xuangong: 3, liubo: 3.5 };
const DG_STAY = { ruins: .5 };
const DG_RAGE = { ruins: .05, xiong: .06, xuangong: .1, liubo: .035 };
const dgCostOn = (G, T) => G.kind === 'dungeon' && !G.raid ? T[G.dgId] || 0 : 0;
function dgAvK(G, u, z) { const k = dgCostOn(G, DG_AVK); if (!k || u.team !== 0 || (z.kind === 'cone' && u === G.tank)) return 1; return k }
/* 连着挨（两下之间不超过 gap 秒）：第 n 下乘 1 + n × DG_STAY */
function dgStay(G, u, gap) { const k = dgCostOn(G, DG_STAY); if (!k) return 1; const n = u.stayT !== undefined && G.t - u.stayT <= gap + .05 ? (u.stayN || 0) + 1 : 0; u.stayN = n; u.stayT = G.t; return 1 + n * k }
function dgScar(G, u, src) {
  const k = dgCostOn(G, DG_SCAR); if (!k || u === G.tank) return 1;
  const b = hasBuff(u, 'scar'), n = b ? b.n : 0; if (b && G.t - b.at < 4) return 1 + Math.max(0, n - 3) * k;      // 同一下机制里连着挨：照上一下算，不再叠
  addBuff(u, 'scar', 60, { n: n + 1, at: G.t });
  const B = src ? (src.kind === 'boss' ? src : src.sumBy ? G.byId[src.sumBy] : null) : null, r = dgCostOn(G, DG_RAGE);      // 首领更凶
  if (r && B && B.alive && B.kind === 'boss') { B.dmgK *= 1 + r; B.dgRage = (B.dgRage || 0) + 1; ev(G, { k: 'dgRage', u: B.id, t: u.id, n: B.dgRage }) }
  return 1 + Math.max(0, n - 2) * k;      // 一分钟里第三下起才多挨：偶尔失误一两次不要紧，接二连三就倒
}
/* 画面（40_render.js 的事件转过来；内核不调）：首领头上冒「更凶 ×n」，下面一行字写是谁吃的 */
function dgRageEv(G, e) { const B = G.byId[e.u], u = G.byId[e.t], P = G.player; if (B) ftext(B.x, B.y, 110, '更凶 ×' + e.n, '#ff7050', 13, { vx: 0 }); toast((u === P ? '你' : u ? u.name : '有人') + '吃了机制——首领更凶了（×' + e.n + '）', 'rage'); return true }

/* ================= 电脑队友点天赋（帮手「乙」，2026-12-15） =================
   原来副本、团本里的电脑队友只有职业的基础技能、没有天赋，秒伤只有玩家的三分之一上下。现在跟玩家一样点：
   · 主修按它在队里的位置挑：坦克（战士、圣骑士）点坦克系，治疗（牧师）在两个治疗系里挑一个，输出在本职业几个输出系里挑一个——
     按名字固定（同一个人每次都是那一系，不同的人分散开），不掷随机数，指纹只跟名字有关。
   · 点法跟 test/builds.js 一样：主修从上往下点满，剩下的点副系（主修是输出就挑另一个输出系，奇袭、炎例外；坦克、治疗挑下一系）。
     点数按自己的等级（talPoints：等级 − 1），不到 40 级的点得少。
   · 只换天赋带来的东西（技能栏、技能改动、天赋效果、暴击、护甲、威胁、位置加成、宠物）；强度和血量按等级建立基准，组队时再计入本人装备。
   · 坦克的技能栏一定留着挑衅（botKeep，见下面）。
   · 竞技场、战场的电脑自己有一套（庚的 arenaBuild、丁二的战场），不走这里。
   挂进旧流程：botSheet 末尾（20_sim.js）、raidSheet 传名字、子的 crewSheet 传名字、癸的 socialParty 换了人以后（botTalUnit）。 */
/* 队友点了天赋以后全队输出高了一截，副本、团本的怪（小怪、首领、召出来的）血量都乘 DG_TALK（mkMob 里乘 G.hpT），首领战的时长跟原来差不多。
   这个数先用 node test/talk.js 量（同一份代码里天赋关 / 开，不犯错的队伍、六个职业的玩家各打一遍：「点了天赋的全队首领战秒伤 ÷ 没点的」），
   再按 node test/skill.js 的通关时长微调到跟原来（队友没天赋，1.0）差不多。各系输出调过以后（甲拉平输出系）要重新量一次。
   BOT_TAL_ON 关掉 = 跟原来一样（队友不点天赋、怪血和挨打都不乘），测试对照用。
   电脑队友挨的打也乘 DG_TALD = [坦克, 别人]（dealDmg 里乘 G.dmgT，机制也算；玩家自己不乘）：坦克系的减伤、护佑的盾、输出系的「要命时不倒」「减伤」点上以后，
   首领战里全队挨的打少了三到六成，光加血量的话经常犯错的队伍也不倒人了（北极天柜 6/12 → 12/12）。talk.js 给一个起点（原来每秒挨的打 ÷ 点了天赋以后的），
   但护盾挡掉的不算在挨的打里，起点偏大，最后按 skill.js 四种队伍的通关率、团灭次数对到原来那张表。 */
let BOT_TAL_ON = 1;
const DG_TALK = { ruins: 1.24, xiong: 1.46, xuangong: 1.64, liubo: 2.2, tiangui: 2.16, youdu: 2.32, tianqing: 2.25 };
// 绿字只提高穿戴者的属性。按队伍实测增幅微调副本首领，保留原有小怪和召唤物血量。
const KH_BOSS_HP = { ruins: 1.01, xiong: 1.02, xuangong: 1.02, liubo: 1.03, tiangui: 1.03,
  youdu: 1.01, tianqing: 1.01, night: 1.01 };
// 十人团本固定调血。每行按普通、英雄给出相对原难度增加的百分比。
// 三祝的两名共战首领与沉祝同档。其余召唤物、普通五人本和秘境不读这里。
const KH_RAID_EXTRA_HP={
  t_fei:[30,25], t_taowu:[25,20], t_tuo:[20,15], t_qiongqi:[15,10],
  t_lei:[22,18], t_hundun:[20,12], t_yong:[25,20], t_taotie:[25,15],
  tq_xiqu:[20,12], tq_kunpeng:[12,5], tq_xiangliu:[25,22], tq_chen:[12,8],
  tq_zhurong:[20,8], tq_ge:[18,10], tq_chiyou:[12,5], tq_gonggong:[18,8],
  nt_gargoyle:[35,40], nt_wolf:[28,35], nt_count:[23,28], nt_witch:[20,18],
  nt_rider:[25,22], nt_siren:[15,28], nt_king:[32,30]
};
// 相对 66b458 的倍率。顺序为生命、常规伤害、机制伤害。黑龙第一项只调整前两阶段龙甲。
// 一行可以是整本共用的数组，也可以按首领写；按首领写时 _ 是没单列的首领用的那一行。
// 英雄蚩尤单列（2026-12-24）：整本那一行让全队 T2 的生人队 72 场只过 15%，按用户要的「九场过两三场」调到约三成。
// 英雄王庭前七王要有两三个难的（2026-12-24）：女巫考机制（生人队四成），骑士、伪王改成压狂暴线的输出检验，
// 全队 T3 的生人队约五成，换英雄 T3 约七成。骑士靠加血，伪王加血并把狂暴提前到 173 秒。其余四王不动。
// 双橙改版（2026-12-25）后队友更耐打、活得久，骑士、女巫、蚩尤加了生命，伪王略减，胜率回到改版前。量法见 tests/orange2-sim.cjs，数见 docs/kaihuang/ORANGE2.md。
const KH_RAID_BALANCE={
  youdu:[[1,1,1],[1.10,1.08,1.15]],
  tianqing:[[1.05,1.05,1.08],{_:[1.15,1.12,1.20],tq_chiyou:[1.44,1.11,1.17]}],
  night:[[1.10,1.08,1.15],{
    nt_gargoyle:[1.10,1.10,1.15],nt_wolf:[1.15,1.12,1.20],
    nt_count:[1.15,1.15,1.20],nt_witch:[1.08,1.08,1.08],
    nt_rider:[1.62,1.26,1.40],nt_siren:[1.15,1.15,1.25],
    nt_king:[1.365,1.25,1.40],nt_dragon:[1.30,1.20,1.30]
  }]
};
function khRaidBalance(id,heroic){
  const dg=id.startsWith('nt_')?'night':id.startsWith('tq_')?'tianqing':'youdu';
  const row=KH_RAID_BALANCE[dg][heroic?1:0];
  return Array.isArray(row)?row:row[id]||row._;
}
function khRaidBossHpK(id,heroic){
  const base=KH_RAID_EXTRA_HP[raidCrewId(id)];
  return base?(1+base[heroic?1:0]/100)*khRaidBalance(id,heroic)[0]:1;
}
// 颚鳞、翼根、接光不受本体调整影响。龙心另在 night-throne.js 结算。
const khDragonPhaseK=heroic=>(heroic?1.35:1.25)*khRaidBalance('nt_dragon',heroic)[0];
// 只在创建敌人时调整数值，不修改公共模板，不放大按生命比例结算的机制。
const KH_HEROIC = {
  // 英雄首领生命 1.65 × 0.90，攻强 1.3225 × 1.25。只在 mkMob 最后取整生命。
  boss:{hp:1.485,pow:1.653125}, mob:{hp:1.10,pow:1.10},
  // 接战起算，单位为战斗秒。含转阶段和强制走位，换装不会改变本场时限。
  grace:8,
  enrage:{
    t_fei:190, t_taowu:230, t_tuo:290, t_qiongqi:255,
    t_lei:235, t_hundun:255, t_yong:295, t_taotie:275,
    tq_xiqu:235, tq_kunpeng:230, tq_xiangliu:195, tq_chen:235,
    tq_zhurong:205, tq_ge:220, tq_chiyou:230, tq_gonggong:250,
    nt_gargoyle:185, nt_wolf:200, nt_count:230, nt_witch:220,
    nt_rider:172, nt_siren:220, nt_king:173, nt_dragon:235
  },
  bolt:{first:15,interval:22,warning:2.6,radius:70,pct:.20}
};
// 永夜王庭首领攻击（中改，2026-12-18）：T3 掉落最好，原来和 T1、T2 共用倍率，装等一高反而最好打。
// 普通乘 normal；英雄先乘上面的 boss.pow，再乘 heroic。两种难度再乘各首领的 boss 系数（缺省 1），
// 让八战难度接近：伯爵、女巫、女妖靠失误和限时就够难，系数低；石像鬼、狼人、骑士、国王、巨龙原来几乎不会输，系数高。只作用于首领本体的攻击强度。
// 2026-12-19 压场招式上线（raid/night-terror.js）：躲招时治疗读条会断，英雄 heroic 从 2.3 降到 2.0，英雄狂暴时限各加 12–15 秒。
// 普通天倾墟试验台阶。正式服保留当前数值，模拟器可独立试验 1.2。
const KH_SKY_NORMAL = { boss: 1 };
const KH_NIGHT_POW = { normal: 3.4, heroic: 2.0,
  boss: { nt_gargoyle: 1.3, nt_wolf: 1.4, nt_count: .8, nt_witch: .8, nt_rider: 1.4, nt_siren: .8, nt_king: 1.3, nt_dragon: 1.15 } };
const DG_TALD = { ruins: [1.1, 1.1], xiong: [1.15, 1.25], xuangong: [1.1, 1.15], liubo: [1.2, 1.38], tiangui: [1.2, 2.85], youdu: [1.35, 1.7], tianqing: [1.1, 1.25] };
const dgTalK = id => BOT_TAL_ON ? DG_TALK[id] || 1 : 1, dgTalD = id => BOT_TAL_ON ? DG_TALD[id] || null : null;
/* 打在电脑队友身上的伤害乘多少：坦克一个数，别人一个数。玩家自己不乘（玩家的天赋本来就有，没变）。
   别人那个数只在首领战里乘（G.boss 还活着：小副本进了首领那一间、团本封了场）：量下来清小怪时输出、治疗挨的打点不点天赋差不多（×0.9），
   天赋让他们少挨的打主要在首领战（护盾、减伤、免死），小怪也乘的话不犯错的队伍在小怪堆里就倒人 */
const dgTalHit = (G, u) => u.kind !== 'bot' ? 1 : u === G.tank || (G.tanks && G.tanks.indexOf(u) >= 0) ? G.dmgT[0] : G.boss && G.boss.alive ? G.dmgT[1] : 1;
const BOT_ROLE = { warrior: 'tank', paladin: 'tank', priest: 'heal', mage: 'dps', hunter: 'dps', rogue: 'dps' };
const BOT_TAL_SUB = { rogue: { 0: 2 }, mage: { 0: 2 } };      // 跟 builds.js 的 SUB 一样：奇袭的副系挑影遁、炎的副系挑雷
function botHash(s) { let h = 0x811c9dc5; s = String(s || ''); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return h >>> 0 }
/* 主修哪一系：本职业里跟它位置一样的几系，按名字挑 */
function botTree(cls, name) {
  const T = TREE[cls], role = BOT_ROLE[cls] || CLS[cls].role, c = []; T.forEach((t, i) => { if ((t.role || 'dps') === role) c.push(i) });
  return c.length ? c[botHash(name) % c.length] : 0;
}
function botSub(cls, ti) { if (BOT_TAL_SUB[cls] && BOT_TAL_SUB[cls][ti] !== undefined) return BOT_TAL_SUB[cls][ti]; const T = TREE[cls], r = T[ti].role || 'dps'; for (let k = 1; k < 3; k++) { const j = (ti + k) % 3; if ((T[j].role || 'dps') === r) return j } return (ti + 1) % 3 }
/* 这个人点的哪一系（界面上显示用）：「冰」「守誓」…… */
const botSpecN = (cls, name) => TREE[cls] ? TREE[cls][botTree(cls, name)].n : '';
/* 坦克队友的技能栏一定留着挑衅：没有挑衅它就拉不回乱跑的怪（castSk 要技能在栏上），小怪全去打输出。
   原来天赋学到的新技能按玩家那套规矩（talRepSlot）会把挑衅顶掉，这里放回挑衅原来那一格，那一格上天赋学到的技能让出来。
   1.0.2 以后玩家那套规矩自己就不顶坦克的挑衅了（13_talents.js 的 tankKeeps / tankSlot），点出来的结果跟这里一样，这个留着兜底 */
const BOT_KEEP = { warrior: 'w_taunt', paladin: 'pl_taunt' };
function botKeep(ch) {
  const id = BOT_KEEP[ch.cls]; if (!id || (BOT_ROLE[ch.cls] || CLS[ch.cls].role) !== 'tank' || SK[id].lv > ch.lv || ch.bar.indexOf(id) >= 0) return;
  const i = CLS[ch.cls].sk.indexOf(id); if (i >= 0) ch.bar[i] = id;
}
/* 算一次（职业、等级、主修）的天赋结果，存起来 */
const BOT_TAL_C = {};
/* 主系、副系、第三系：第三层以上被规则锁住，后两系自然停在两层 */
const botTrees = (cls, ti) => { const a = botSub(cls, ti); return [ti, a, 3 - ti - a] };
function botTalOf(cls, lv, ti, fac, race) {
  const key = cls + '|' + lv + '|' + ti; if (BOT_TAL_C[key]) return BOT_TAL_C[key];
  const mk = () => ({ cls, lv, tal: {}, bar: CLS[cls].sk.slice(), eq: {}, race: race || 'human', fac: fac || 'seal', name: '', pot: 0 }), ch = mk();
  // 和集合石使用同样的七格技能栏，防止天赋挤掉铁壁、圣佑与净化。
  while (ch.bar.length < SK_SLOTS) ch.bar.push('');
  for (const j of botTrees(cls, ti)) for (const t of TREE[cls][j].t) for (let i = 0; i < t.max; i++) talAdd(ch, t.id);
  botKeep(ch);
  const o = charStats(ch), b = charStats(mk());
  return BOT_TAL_C[key] = { tree: ti, mods: o.mods, flags: o.flags, sk: o.sk, thrK: o.thrK, dmgK: o.dmgK, petK: o.petK, spdK: o.spdK - b.spdK, regenK: o.regenK - b.regenK, rageK: o.rageK - b.rageK, role: o.role, dmgP: o.dmgP, healP: o.healP, pet: o.pet, crit: o.crit - b.crit, armor: o.armor - b.armor };
}
const botClone = o => JSON.parse(JSON.stringify(o));
/* 给一张电脑的表（botSheet 那样的）点上天赋：按 s.name 挑主修 */
function botTalSheet(s) {
  if (!BOT_TAL_ON || !TREE[s.cls] || talPoints(s.lv) <= 0) return s; const ti = botTree(s.cls, s.name), r = botTalOf(s.cls, s.lv, ti, s.fac, s.race);
  s.mods = botClone(r.mods); s.flags = botClone(r.flags); s.sk = r.sk.slice(); s.thrK = r.thrK; s.dmgK = r.dmgK; s.petK = r.petK; s.spdK = r.spdK; s.regenK = r.regenK; s.rageK = r.rageK;
  s.role = r.role; s.dmgP = r.dmgP; s.healP = r.healP; s.pet = r.pet; s.crit = (s.crit || 0) + r.crit; s.armor = Math.min(.6, (s.armor || 0) + r.armor); s.tree = ti; return s;
}
/* 场上已经有的电脑换了名字（癸的公会成员顶上来）：照新名字重新点一遍，别的（强度、血量、装备）不动 */
function botTalUnit(G, u) {
  if (!u || u.kind !== 'bot' || !TREE[u.cls]) return; const s = botTalSheet({ cls: u.cls, lv: u.lv, fac: u.fac, race: u.race, name: u.name, crit: .15, armor: BOT_ARM[u.cls], sk: u.sk }), C = CLS[u.cls];
  u.mods = s.mods; u.flags = s.flags; u.sk = s.sk.slice(); u.crit = s.crit; u.armor = s.armor; u.spd = C.spd * (1 + (s.spdK || 0)); if (C.res) u.resRegen = C.res.regen * (1 + (s.regenK || 0)); u.rageK = 1 + (s.rageK || 0); u.tree = s.tree;
  heroExtra(G, u, s);
}

/* 山海秘境（镇石，raid/keystone.js）：怪打人的伤害每层乘 grow，怪的血量每层乘 hpGrow（2 层都为 1）。
   需求原定血量、伤害都每层乘 1.08；模拟里血量涨这么快，限时（按 2 层用时定）到七八层就没人赶得上，所以血量的指数单独调小（需求里写了「必要时改指数」）。
   talK 是满级队友点满天赋后怪物血量的底数（同天鬼泽 DG_TALK），hp、dmg 是整体再乘的系数；dgHp 按本再乘 [小怪, 首领]，dgDmg 按本再乘伤害。
   tald 是满级队友点了天赋挨打的系数（同 DG_TALD 的意思：[坦克, 别人]，别人只在首领战乘）。
   limit 以五种地图的五层基准秒数配置。2–3 层延长一成，4 层过渡，高层按实测通关时长缓增，15 层后不再放宽。
   伤害从 1.08 降到 1.07、遗迹伤害再乘 0.9：碎星巨像按血量百分比的机制在高层一失误就全队倒，遗迹团灭次数是别的本的几倍。 */
const KH_KEYSTONE = { grow: 1.07, hpGrow: 1.045, talK: 2.16, hp: 1, dmg: 1, dgHp: {}, dgDmg: { ruins: .9 }, tald: [1.2, 1.6],
  limit: { ruins: 361, xiong: 335, xuangong: 345, liubo: 337, tiangui: 327 } };      // 加了第二波和三只一队的可选小怪以后重定（原来 375–395）
