/* ================= 数据：第三张野外地图「幽都山」（20–30 级） =================
   这一段是「等级开到 30」那一块加的，写法照 14_zone2.js 的青岚泽：
   · 《山海经》：「北海之内，有山，名曰幽都之山，黑水出焉，其上有玄鸟、玄蛇、玄豹、玄虎、玄狐蓬尾。」——雪岭加黑水，北边山顶是一道封着的石门「黑水之门」（黑水从它底下流出来；跟主线团本「幽都狱」的狱门不是一回事）
     （门后是第三个小副本「黑水玄宫」，26 级，帮手辛做的。门指向的副本键名是下面的 DG3_KEY；DUNGEON 里没有它时，走到跟前出「黑水之门 · 还封着」）。
   · 妖物只用这 11 种（另外 8 种留给团本）：玄狐、玄豹、玄虎、鴖、鬿雀、耳鼠、蚩鼠、鳛鳛鱼、讙、㺔即、骄虫。
     三只精英是放大的鬿雀、玄虎、骄虫，没动 DY 里的凶兽（凶兽留给团本）。
   · 数值照 12_mobs.js 的写法：写 10 级时的数，内核按等级系数缩放。精英的招式种类三只各不相同，也不用 dot（野外单人放不出来）。
   · 小怪的伤害比青岚泽同档的低一成、远程的警戒范围 180、跑得没那么快：20 级以后人的血量对怪的伤害比 10 级时薄一点，照青岚泽的数抄过来法师练级要多死一倍（模拟算的）。 */
TIER_MAX = 14;      // 绿装加到 14 档（14_zone2.js 里原来是 9）
ZONE_LIST.push('youshan');      // 键名不叫 youdu：十人团本「幽都狱」在 DUNGEON 里叫 youdu
const DG3_KEY = 'xuangong';      // 黑水之门通到的副本：第三个小副本「黑水玄宫」（26 级，帮手辛做的，14_dg3.js）。要换门后的副本改这里；DUNGEON 里没有这个键时门是「还封着」

/* —— 幽都山的妖物（10 种 + 3 只精英） —— */
Object.assign(MOB, {
  // 雪坡 20–21
  ershu:    { n: '耳鼠', art: ['dy', 'ershu', 1.2], hp: 2150, dmg: 122, iv: 1.3, spd: 150, r: 11, aggro: 150 },      // 小、快、脆：兔头鹿身，拿尾巴飞
  xuanhu:   { n: '玄狐', art: ['dy', 'xuanhu', 1.15], hp: 2650, dmg: 135, iv: 1.5, spd: 145, r: 13, aggro: 155, abil: [{ k: 'pbaoe', n: '蓬尾', r: 96, wind: 1.3, dmg: 270, cd: 12, first: 5 }] },      // 蓬松的大尾巴绕身一扫
  min:      { n: '鴖', art: ['dy', 'min', 1.2], hp: 2150, dmg: 113, iv: 2, spd: 135, r: 11, aggro: 180, ranged: 300, proj: 'fire' },      // 红嘴翠鸟，远远地啄一口火星
  // 黑水滩 21–22
  xixi:     { n: '鳛鳛鱼', art: ['dy', 'xixi', 1.2], hp: 2300, dmg: 117, iv: 2.1, spd: 130, r: 12, aggro: 180, ranged: 310, proj: 'ice' },      // 十只翅膀的鱼，从黑水里喷冰水
  // 寒松岭 22–24
  huan:     { n: '讙', art: ['dy', 'huan', 1.12], hp: 2500, dmg: 63, iv: 2, spd: 125, r: 13, aggro: 180, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '百声', eff: 'bolt', cast: 2.2, dmg: 350, cd: 5.6, first: 1.2, intr: 1 }] },      // 一只眼三条尾巴，「其音如夺百声」：读条，打断它
  yiji:     { n: '㺔即', art: ['dy', 'yiji', 1.12], hp: 2950, dmg: 144, iv: 1.6, spd: 145, r: 14, aggro: 150, abil: [{ k: 'cone', n: '吐火', range: 150, half: .9, wind: 1.3, dmg: 300, cd: 10, first: 4 }] },      // 赤嘴赤眼，「见则其邑有火」
  // 地火谷 23–25
  chishu:   { n: '蚩鼠', art: ['dy', 'chishu', 1.15], hp: 2750, dmg: 144, iv: 1.4, spd: 145, r: 12, aggro: 155, burst: { r: 64, delay: 1.1, dmg: 260 } },      // 「见则其邑大旱」：死后留一团旱火
  // 蜂崖 25–27
  jiaochong:{ n: '骄虫', art: ['dy', 'jiaochong', 1.25], hp: 2050, dmg: 104, iv: 1.1, spd: 152, r: 10, aggro: 160 },      // 螫虫：出手快、皮薄
  fengzi:   { n: '小骄虫', art: ['dy', 'jiaochong', .9], hp: 750, dmg: 55, iv: 1.2, spd: 175, r: 8, aggro: 160 },      // 蜂君唤来的小的（只在蜂君身边有）
  qique:    { n: '鬿雀', art: ['dy', 'qique', 1.15], hp: 3300, dmg: 158, iv: 1.6, spd: 140, r: 15, aggro: 150, abil: [{ k: 'cone', n: '虎爪', range: 140, half: .9, wind: 1.2, dmg: 324, cd: 10, first: 4 }, { k: 'frenzy', at: .4 }] },      // 白头、鼠脚、虎爪，「亦食人」
  // 玄豹岭 27–29
  xuanbao:  { n: '玄豹', art: ['dy', 'xuanbao', 1.15], hp: 3500, dmg: 162, iv: 1.5, spd: 148, r: 16, aggro: 155, abil: [{ k: 'line', n: '扑击', wind: 1.2, len: 270, w: 48, dmg: 320, cd: 10, first: 3 }] },
  /* —— 精英：三只的招式种类互不重样 ——
     白首 = 面前扇形 + 残血发狂；乌鬣 = 直线扑袭 + 身边一圈；蜂君 = 点人脚下的圈（一次两个）+ 召小怪 + 能打断的全身震荡读条 */
  baishou:  { n: '白首', elite: 1, drop: 'b_baishou', art: ['dy', 'qique', 1.95], hp: 12000, dmg: 180, iv: 1.6, spd: 145, r: 22, aggro: 180,      // 大鬿雀：白头、虎爪，蹲在黑水滩北边、山腰正中的石台上
    abil: [{ k: 'cone', n: '虎爪', range: 170, half: 1, wind: 1.3, dmg: 450, cd: 8, first: 4 },                                          // 双爪往后一收，往面前横着撕一大片
      { k: 'frenzy', at: .35 }] },                                                                                                      // 血到三成半「食人」：发狂，出手快一半
  wulie:    { n: '乌鬣', elite: 1, drop: 'b_wulie', art: ['dy', 'xuanhuT', 1.55], hp: 13000, dmg: 190, iv: 1.7, spd: 145, r: 24, aggro: 180,     // 玄虎：黑底白纹、颈上一圈竖着的黑鬣
    abil: [{ k: 'line', n: '猛扑', wind: 1.2, len: 320, w: 58, dmg: 470, cd: 9, first: 3 },                                                // 伏低、后腿蓄力，沿一条直线扑过去
      { k: 'pbaoe', n: '虎啸', r: 130, wind: 1.5, dmg: 450, cd: 11, first: 6.5 }] },                                                    // 昂头一啸，身边一圈震开
  fengjun:  { n: '蜂君', elite: 1, drop: 'b_fengjun', art: ['dy', 'jiaochong', 2.6], hp: 12500, dmg: 175, iv: 1.4, spd: 120, r: 22, aggro: 180,  // 骄虫：「是为螫虫，实惟蜂蜜之庐」，蜂崖的主人
    abil: [{ k: 'circleT', n: '螫雨', cnt: 2, self: 1, r: 60, delay: 1.3, dmg: 380, cd: 8, first: 3 },                                   // 尾针朝天一抖，你脚下和旁边落两片毒针
      { k: 'summon', at: [.55, .25], mob: 'fengzi', cnt: 2, n: '唤蜂', hpK: 1 },                                                        // 血到五成半、两成半各唤两只小骄虫
      { k: 'cast', n: '嗡鸣', eff: 'shock', cast: 2.6, pct: .2, cd: 14, first: 9, intr: 1 }] },                                         // 翅膀越振越快，读完全身一震（掉两成血，越震越疼）；能打断
});

/* —— 幽都山：两个阵营共用一张，营地分在西南、东南。一条黑水从北边的石门底下流出来，从南往北越走越难 —— */
ZONES.youshan = {
  id: 'youshan', n: '幽都山', lv: [20, 30], w: 3400, h: 2600, camp: { seal: [-1300, 900], star: [1300, 900] }, scene: 'youshan',
  areas: [
    { id: 'snowW', n: '雪坡', mobs: ['ershu', 'xuanhu', 'min'], lv: [20, 21], x: -700, y: 780, r: 330, packs: 8, size: [1, 1] },
    { id: 'snowE', n: '雪坡', mobs: ['ershu', 'xuanhu', 'min'], lv: [20, 21], x: 700, y: 780, r: 330, packs: 8, size: [1, 1] },
    { id: 'black', n: '黑水滩', mobs: ['xixi', 'min', 'ershu'], lv: [21, 22], x: 0, y: 470, r: 330, packs: 8, size: [1, 1] },
    { id: 'pine', n: '寒松岭', mobs: ['huan', 'xuanhu', 'yiji'], lv: [22, 24], x: -880, y: 40, r: 380, packs: 10, size: [1, 1] },      // 讙会读条，一窝只放一只
    { id: 'fire', n: '地火谷', mobs: ['yiji', 'chishu', 'min'], lv: [23, 25], x: 880, y: 0, r: 380, packs: 10, size: [1, 2] },
    { id: 'hive', n: '蜂崖', mobs: ['jiaochong', 'qique', 'ershu'], lv: [25, 27], x: -600, y: -700, r: 380, packs: 11, size: [1, 1] },
    { id: 'leop', n: '玄豹岭', mobs: ['xuanbao', 'huan', 'xuanhu'], lv: [27, 29], x: 640, y: -740, r: 400, packs: 11, size: [1, 1] },
  ],
  elites: [{ mob: 'baishou', lv: 22, x: 0, y: -250 }, { mob: 'wulie', lv: 25, x: 1400, y: -480 }, { mob: 'fengjun', lv: 28, x: -1260, y: -1050 }],      // 精英站的地方离各片的怪都有两百多，单挑时不会把旁边的怪引过来
  gate: [20, -990], dg: DG3_KEY, doorN: '黑水之门',      // 北边山顶的石门：第三个小副本的门（走到跟前「进入」，75_zone2.js 的 fieldGate）
  spots: { door: [20, -990] }, spotN: {},      // 探路任务「黑水之门」要走到的地方（跟门是同一处，大地图上只写门的名字）
  relics: [[-1010, 150], [-780, -120], [-1090, -40], [-700, 120], [-900, 260], [-960, -210], [-620, -20], [-1150, 60]],      // 寒松岭雪地里的雪莲
  relicSpr: 'lotus', pick: ['xuanhu', 'qique', 'xuanbao'],
};
/* 大地图上门的名字：副本做好了写副本名，没做好写「还封着」（14_dg3.js 排在这个文件后面的话，75_zone3.js 换场景时会再算一遍） */
const youshanGateN = () => ZONES.youshan.gateN = '黑水之门' + (DUNGEON[DG3_KEY] ? ' · ' + DUNGEON[DG3_KEY].n : '（还封着）'); youshanGateN();
/* 营地的人（id 跟前两张图的不能重） */
NPC.seal.push({ id: 'cap3', zone: 'youshan', n: '戍长 奥尔文', look: 'warrior', race: 'human', dx: 0, dy: -40 }, { id: 'shop3', zone: 'youshan', shop: 1, n: '皮货商 莉莎', look: 'priest', race: 'elf', dx: -90, dy: 20 }, { id: 'scout3', zone: 'youshan', n: '雪地向导 石锤', look: 'hunter', race: 'dwarf', dx: 90, dy: 25 });
NPC.star.push({ id: 'cap3', zone: 'youshan', n: '都尉 燕北', look: 'warrior', race: 'zhong', dx: 0, dy: -40 }, { id: 'shop3', zone: 'youshan', shop: 1, n: '货娘 阿雪', look: 'priest', race: 'qingqiu', dx: -90, dy: 20 }, { id: 'scout3', zone: 'youshan', n: '猎户 夸山', look: 'hunter', race: 'kuafu', dx: 90, dy: 25 });

/* —— 装备：绿装再加五档（10–14 档，装等 22、24、26、28、30，给 21–30 级用），两件绿饰品，三件精英蓝装，一把精英任务的蓝武器 —— */
{
  const add = (o, a) => { for (const k in a) o[k].push(...a[k]) };
  add(TIER_N, { cloth: ['冰蚕', '玄绡', '雪羽', '幽岚', '寒星'], leather: ['雪狐', '玄豹', '冰鳞', '幽影', '寒星'], plate: ['寒铁', '玄钢', '冰晶', '幽铁', '寒星'] });
  add(WPN_N, { staff: ['寒松杖', '玄冰杖', '雪魄杖', '幽火杖', '寒星杖'], bow: ['寒松弓', '玄冰弓', '雪雕弓', '幽火弓', '寒星弓'], dagger: ['寒铁匕', '玄冰匕', '雪锋匕', '幽火匕', '寒星匕'], sword: ['寒铁剑', '玄冰剑', '雪锋剑', '幽火剑', '寒星剑'], mace: ['寒铁槌', '玄冰槌', '雪锋槌', '幽火槌', '寒星槌'] });
  const RING_N = ['寒玉戒', '玄冰戒', '雪魄戒', '幽火戒', '寒星戒'];
  for (let t = 10; t < 15; t++) {
    const il = (t + 1) * 2;
    for (const at in TIER_N) for (const s in PIECE_N[at]) addItem({ id: 'g_' + at + '_' + s + '_' + t, n: TIER_N[at][t] + PIECE_N[at][s], slot: s, at, q: 1, il, tier: t });
    for (const wt in WPN_N) addItem({ id: 'g_' + wt + '_' + t, n: WPN_N[wt][t], slot: 'weapon', wt, q: 1, il, tier: t });
    addItem({ id: 'g_ring_' + t, n: RING_N[t - 10], slot: 'ring', q: 1, il });
  }
  addItem({ id: 'g_trk_5', n: '鬿雀白翎', slot: 'trinket', q: 1, il: 24, crit: 3.4 }); addItem({ id: 'g_trk_6', n: '蜂蜡香囊', slot: 'trinket', q: 1, il: 29, crit: 4 });
  addItem({ id: 'b_baishou', n: '白首的虎爪', slot: 'trinket', q: 2, il: 24, crit: 4, d: '爪尖还挂着一点黑水结的冰。' });
  addItem({ id: 'b_wulie', n: '乌鬣的鬣环', slot: 'ring', q: 2, il: 27, d: '用它颈上最硬的一撮黑鬣编的，扎手。' });
  addItem({ id: 'b_fengjun', n: '蜂君的蜜蜡', slot: 'trinket', q: 2, il: 30, crit: 4.8, d: '闻着是甜的，摸着是烫的。' });
  for (const [wt, n] of [['staff', '乌鬣骨杖'], ['bow', '乌鬣筋弓'], ['dagger', '乌鬣双牙'], ['sword', '乌鬣爪刃'], ['mace', '乌鬣首槌']]) addItem({ id: 'b_y8_' + wt, n, slot: 'weapon', wt, q: 2, il: 26 });
}

/* —— 幽都山的任务（14 个，y1–y14；y14 是进黑水玄宫打倒猰貐，照青岚泽的「九婴」）。写法跟前两张图一样；s 是封星的话，t 是逐星的话 —— */
QUEST.push(
  { id: 'y1', zone: 'youshan', n: '幽都山', npc: 'cap3', lv: 20, obj: { k: 'talk' }, rew: { xp: 4000, gold: 60, pot: 5 }, s: '泽里的碎星骸顺着黑水往北去了，一直漂到这座雪山底下。山上冷得骨头疼，先领几瓶药水。', t: '黑水从北边那道石门底下流出来，碎星骸全往那儿聚。这山冷，先领几瓶药水暖暖身子。' },
  { id: 'y2', zone: 'youshan', n: '雪坡', npc: 'cap3', lv: 20, pre: 'y1', obj: { k: 'kill', mobs: ['ershu', 'xuanhu', 'min'], n: 10, at: 'snow' }, rew: { xp: 11000, gold: 90, slot: 'hands', t: 10 }, s: '营地外面的雪坡上，耳鼠和玄狐沾了星骸，一群一群地扑人。清掉十只。', t: '营地外头的雪坡上，耳鼠和玄狐一群一群地扑人，柴都没法砍。清掉十只。' },
  { id: 'y3', zone: 'youshan', n: '黑水滩', npc: 'cap3', lv: 21, pre: 'y2', obj: { k: 'kill', mobs: ['xixi', 'min', 'ershu'], n: 10, at: 'black' }, rew: { xp: 12500, gold: 100, slot: 'legs', t: 10 }, s: '往北要过黑水滩。鳛鳛鱼会从水里喷冰水，鴖在天上啄火星。清掉十只。', t: '往北要过黑水滩。鳛鳛鱼会从水里喷冰水，鴖在天上啄火星。清掉十只。' },
  { id: 'y4', zone: 'youshan', n: '白首', npc: 'scout3', lv: 22, pre: 'y3', obj: { k: 'elite', mob: 'baishou', at: 'baishou' }, rew: { xp: 16000, gold: 200, trk: 'g_trk_5' }, s: '黑水滩北边的石台上蹲着一只大鬿雀，白头、虎爪，我们叫它白首。它双爪一收就要往面前撕；血少了会发疯，出手快一倍。', t: '黑水滩北边的石台上蹲着一只大鬿雀，白头、虎爪，都叫它白首。它双爪一收就要往面前撕；血少了会发疯，出手快一倍。' },
  { id: 'y5', zone: 'youshan', n: '寒松岭', npc: 'cap3', lv: 22, pre: 'y3', obj: { k: 'kill', mobs: ['huan', 'xuanhu', 'yiji'], n: 12, at: 'pine' }, rew: { xp: 15000, gold: 130, slot: 'chest', t: 11 }, s: '西边松林里的讙学什么叫什么，读条的时候打断它；㺔即张嘴就是一片火。清掉十二只。', t: '西边松林里的讙学什么叫什么，读条的时候打断它；㺔即张嘴就是一片火。清掉十二只。' },
  { id: 'y6', zone: 'youshan', n: '雪莲', npc: 'shop3', lv: 23, pre: 'y5', obj: { k: 'relic', n: 6, at: 'pine', item: '雪莲', u: '朵', spr: 'lotus' }, rew: { xp: 15500, gold: 130, slot: 'head', t: 11 }, s: '寒松岭的雪里开着发光的雪莲，是星骸催出来的。采六朵回来，我给你缝一顶暖和的帽子。', t: '寒松岭的雪里开着发光的雪莲，是星骸催出来的好东西。采六朵回来，给你换顶暖和的帽子。' },
  { id: 'y7', zone: 'youshan', n: '地火谷', npc: 'cap3', lv: 24, pre: 'y5', obj: { k: 'kill', mobs: ['yiji', 'chishu', 'min'], n: 12, at: 'fire' }, rew: { xp: 17500, gold: 150, slot: 'feet', t: 12 }, s: '东边的山谷雪都化了，地缝里冒火。蚩鼠死了会留一团旱火，别踩。清掉十二只。', t: '东边的山谷雪都化了，地缝里冒火。蚩鼠死了会留一团旱火，别踩。清掉十二只。' },
  { id: 'y8', zone: 'youshan', n: '乌鬣', npc: 'scout3', lv: 25, pre: 'y7', obj: { k: 'elite', mob: 'wulie', at: 'wulie' }, rew: { xp: 20000, gold: 230, bw: 'b_y8_' }, s: '地火谷东头有一头玄虎，脖子上一圈黑鬣竖着，叫乌鬣。它伏低是要直着扑过来；昂头的时候赶紧离远点，那一声能把人震翻。', t: '地火谷东头有一头玄虎，脖子上一圈黑鬣竖着，叫乌鬣。它伏低是要直着扑过来；昂头的时候赶紧离远点。它的骨头和牙是好材料。' },
  { id: 'y9', zone: 'youshan', n: '蜂蜜', npc: 'shop3', lv: 25, pre: 'y7', obj: { k: 'collect', mobs: ['jiaochong', 'qique', 'ershu'], n: 8, p: .55, item: '蜂蜜', u: '罐' }, rew: { xp: 19000, gold: 160, slot: 'ring', t: 12 }, s: '西北的崖上挂满了骄虫的巢，那蜜吸了星骸的气，能治冻伤。带八罐回来。', t: '西北的崖上挂满了骄虫的巢，那蜜吸了星骸的气，一罐顶十罐。带八罐回来。' },
  { id: 'y10', zone: 'youshan', n: '蜂崖', npc: 'cap3', lv: 26, pre: 'y9', obj: { k: 'kill', mobs: ['jiaochong', 'qique', 'ershu'], n: 14, at: 'hive' }, rew: { xp: 21000, gold: 180, slot: 'legs', t: 13 }, s: '蜂崖上的骄虫越来越多，鬿雀也在那儿抢食。清掉十四只，给往北的路腾出地方。', t: '蜂崖上的骄虫越来越多，鬿雀也在那儿抢食。清掉十四只。' },
  { id: 'y11', zone: 'youshan', n: '玄豹岭', npc: 'cap3', lv: 27, pre: 'y10', obj: { k: 'kill', mobs: ['xuanbao', 'huan', 'xuanhu'], n: 14, at: 'leop' }, rew: { xp: 23000, gold: 200, slot: 'chest', t: 13 }, s: '东北的山岭是玄豹的地盘，挡着去石门的路。它低头就是要扑，往旁边让。清掉十四只。', t: '东北的山岭是玄豹的地盘，挡着去石门的路。它低头就是要扑，往旁边让。清掉十四只。' },
  { id: 'y12', zone: 'youshan', n: '蜂君', npc: 'scout3', lv: 28, pre: 'y10', obj: { k: 'elite', mob: 'fengjun', at: 'fengjun' }, rew: { xp: 25000, gold: 260, trk: 'g_trk_6' }, s: '蜂崖最里头住着骄虫的头儿，人身两个头，老人叫它蜂君。它翅膀越振越响的时候打断它；尾针朝天一抖，脚下就落毒针；还会唤小骄虫来。', t: '蜂崖最里头住着骄虫的头儿，人身两个头，老人叫它蜂君。它翅膀越振越响的时候打断它；尾针朝天一抖，脚下就落毒针；还会唤小骄虫来。' },
  { id: 'y13', zone: 'youshan', n: '黑水之门', npc: 'cap3', lv: 26, pre: 'y10', obj: { k: 'reach', at: 'door', spr: 'ydoor', txt: '找到北边的黑水之门', done: '找到了黑水之门　回去告诉营地' }, rew: { xp: 19000, gold: 200, slot: 'head', t: 13 }, s: '黑水是从山顶一道石门底下流出来的。去看看那道门，碎星骸是不是都进了门里。', t: '黑水是从山顶一道石门底下流出来的。去看看那道门，星骸是不是都进了门里。' },
  { id: 'y14', zone: 'youshan', n: '猰貐', npc: 'cap3', lv: 26, pre: 'y13', obj: { k: 'boss', mob: 'yayu', at: 'gate' }, rew: { xp: 15000, gold: 360, slot: 'chest', t: 13 }, s: '黑水之门后面是黑水底下的玄宫，碎星骸全沉在那儿。里头的巫师拿不死药续着一头猰貐的命。五个人一起进去，把它打倒。', t: '黑水之门后面是黑水底下的玄宫，最大的几块星骸都在那儿，被一头吃了不死药的猰貐守着。五个人一起进去，把它打倒，星骸就是咱们的。' },
);
/* 刺客的野外被动「趁势」（20_sim.js 末尾 fieldKill）：建角色页的职业介绍里带一句 */
CLS.rogue.intro += '野外每打倒一只怪回一成多的血。';
