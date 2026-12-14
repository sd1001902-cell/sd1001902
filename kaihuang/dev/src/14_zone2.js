/* ================= 数据：多张野外地图 + 第二张「青岚泽」（11–20 级） =================
   这一段是「等级开到 20」那一块加的，尽量不动别的文件：
   · ZONES 是所有野外地图；ZONE（12_mobs.js 里的那个）现在是「当前这一张」，用 setZone(id) 切。
     旧代码里写 ZONE.xxx 的地方不用改，切完图自然指到新图上。
   · 地图上能写的东西（都可以不写）：lv 等级段 / gate 副本门 / gateN 门的名字 / spots 任务要走到的地方 / relics 地上能捡的东西
     relicSpr 捡的东西画成什么 / scene 用哪一套场景画法（75_zone2.js 的 SCENE_FN）/ pick 选图时画哪几只妖物。
   · 营地的人还是放在 NPC[阵营] 里，多一个 zone 说明在哪张图（不写就是陨星荒原）；shop: 1 的人卖药水。
   · 任务还是放在 QUEST 里，多一个 zone。
   妖物全部用 28_dy.js 里还没用过的；数值写法跟 12_mobs.js 一样（10 级时的数，按等级系数缩放）。 */
const ZONES = { wastes: ZONE };
ZONE.lv = [1, 10]; ZONE.gateN = '星陨遗迹（五人副本）'; ZONE.pick = ['wolf', 'boar', 'cboar'];
const ZONE_LIST = ['wastes', 'marsh'];
function setZone(id) { ZONE = ZONES[id] || ZONES.wastes; return ZONE }
const qZone = Q => Q.zone || 'wastes';
/* 这个角色能去哪几张图（等级够了就开）；按等级该去哪一张 */
const zoneOpen = (ch, id) => ch.lv >= ZONES[id].lv[0];
const zonesOpen = ch => ZONE_LIST.filter(id => zoneOpen(ch, id));
function zoneFor(ch) { let best = ZONE_LIST[0]; for (const id of ZONE_LIST) if (zoneOpen(ch, id)) best = id; return best }

/* —— 青岚泽的妖物（22 种 + 3 只精英） —— */
Object.assign(MOB, {
  // 芦苇荡 10–11
  chiru:    { n: '赤鱬', art: ['dy', 'chiru', 1.1], hp: 2500, dmg: 140, iv: 1.6, spd: 140, r: 13, aggro: 150 },
  luoyu:    { n: '蠃鱼', art: ['dy', 'luoyu', 1.15], hp: 1900, dmg: 125, iv: 1.3, spd: 165, r: 11, aggro: 150 },      // 小、快、脆
  guanguan: { n: '灌灌', art: ['dy', 'guanguan', 1.15], hp: 2050, dmg: 120, iv: 2, spd: 135, r: 11, aggro: 190, ranged: 300, proj: 'arrow' },      // 远远地啄一口
  // 浅滩 11–12
  geyu:     { n: '鮯鮯鱼', art: ['dy', 'geyu', 1.12], hp: 2750, dmg: 150, iv: 1.7, spd: 135, r: 14, aggro: 150, abil: [{ k: 'pbaoe', n: '甩尾', r: 100, wind: 1.3, dmg: 300, cd: 12, first: 5 }] },
  jiegou:   { n: '絜钩', art: ['dy', 'jiegou', 1.15], hp: 2150, dmg: 130, iv: 2.1, spd: 130, r: 11, aggro: 190, ranged: 310, proj: 'vbolt' },
  ranyi:    { n: '冉遗鱼', art: ['dy', 'ranyi', 1.1], hp: 2700, dmg: 155, iv: 1.6, spd: 145, r: 13, aggro: 150 },
  // 白鹿坡 12–14
  fuzhu:    { n: '夫诸', art: ['dy', 'fuzhu', 1.15], hp: 3000, dmg: 150, iv: 1.8, spd: 140, r: 15, aggro: 140, abil: [{ k: 'line', n: '角撞', wind: 1.2, len: 260, w: 46, dmg: 330, cd: 10, first: 3.5 }] },
  lushu:    { n: '鹿蜀', art: ['dy', 'lushu', 1.18], hp: 3250, dmg: 160, iv: 1.8, spd: 140, r: 16, aggro: 140, abil: [{ k: 'pbaoe', n: '扬蹄', r: 105, wind: 1.3, dmg: 320, cd: 12, first: 6 }] },
  xianyang: { n: '羬羊', art: ['dy', 'xianyang', 1.1], hp: 2600, dmg: 145, iv: 1.5, spd: 145, r: 13, aggro: 150, abil: [{ k: 'frenzy', at: .4 }] },
  // 黑竹林 14–16
  lei:      { n: '类', art: ['dy', 'lei', 1.1], hp: 2650, dmg: 160, iv: 1.3, spd: 162, r: 13, aggro: 160 },      // 快
  zhujian:  { n: '诸犍', art: ['dy', 'zhujian', 1.18], hp: 3250, dmg: 170, iv: 1.7, spd: 140, r: 15, aggro: 150, abil: [{ k: 'cone', n: '咤', range: 150, half: .9, wind: 1.3, dmg: 380, cd: 10, first: 4 }] },
  youyan:   { n: '幽鴳', art: ['dy', 'youyan', 1.1], hp: 2900, dmg: 160, iv: 1.5, spd: 145, r: 13, aggro: 150, abil: [{ k: 'frenzy', at: .4 }] },
  jufu:     { n: '举父', art: ['dy', 'jufu', 1.12], hp: 2400, dmg: 150, iv: 2, spd: 130, r: 13, aggro: 190, ranged: 320, proj: 'arrow' },      // 远远地扔石头
  // 珠蟞湾 15–17
  zhubie:   { n: '珠蟞鱼', art: ['dy', 'zhubie', 1.15], hp: 2400, dmg: 70, iv: 2, spd: 125, r: 13, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '吐珠', eff: 'bolt', cast: 2.2, dmg: 380, cd: 4.6, first: 1.2, intr: 1 }] },
  heluo:    { n: '何罗鱼', art: ['dy', 'heluo', 1.15], hp: 3000, dmg: 165, iv: 1.6, spd: 135, r: 15, aggro: 150, abil: [{ k: 'summon', at: [.45], mob: 'heluo_s', cnt: 2, n: '分身', hpK: .9 }] },      // 一首十身：打到一半分出两条小的
  heluo_s:  { n: '何罗鱼仔', art: ['dy', 'heluo_s', 1.1], hp: 700, dmg: 55, iv: 1.3, spd: 160, r: 9, aggro: 150 },
  shuima:   { n: '水马', art: ['dy', 'shuima', 1.2], hp: 3350, dmg: 170, iv: 1.8, spd: 145, r: 16, aggro: 140, abil: [{ k: 'line', n: '踏浪', wind: 1.2, len: 270, w: 48, dmg: 380, cd: 10, first: 3 }] },
  lingyu:   { n: '陵鱼', art: ['dy', 'lingyu', 1.12], hp: 2500, dmg: 150, iv: 2, spd: 130, r: 13, aggro: 190, ranged: 320, proj: 'ice' },
  // 蛇谷 17–19
  changshe: { n: '长蛇', art: ['dy', 'changshe', 1.15], hp: 3500, dmg: 180, iv: 1.6, spd: 140, r: 15, aggro: 150, abil: [{ k: 'cone', n: '扫尾', range: 155, half: 1, wind: 1.3, dmg: 400, cd: 10, first: 4 }] },
  feiyi:    { n: '肥遗', art: ['dy', 'feiyi', 1.12], hp: 2750, dmg: 165, iv: 1.3, spd: 160, r: 13, aggro: 160, burst: { r: 64, delay: 1.1, dmg: 280 } },      // 见则大旱：死后留一团旱火
  xuanshe:  { n: '玄蛇', art: ['dy', 'xuanshe', 1.12], hp: 3250, dmg: 175, iv: 1.5, spd: 145, r: 14, aggro: 150, abil: [{ k: 'frenzy', at: .4 }] },
  yu:       { n: '蜮', art: ['dy', 'yu', 1.12], hp: 2500, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '含沙', eff: 'bolt', cast: 2.2, dmg: 400, cd: 4.6, first: 1.2, intr: 1 }] },
  /* —— 精英：三只各有各的招，招式种类互不重样（玩家要求：精英要有自己的攻击方法）——
     判木 = 身边一圈 + 能打断的读条；白蓑 = 直线冲撞 + 面前扇形 + 残血发狂；镇渊 = 点人脚下的圈（一次两个）+ 召小怪 */
  panmu:    { n: '判木', elite: 1, drop: 'b_panmu', art: ['dy', 'xuangui', 1.75], hp: 11000, dmg: 170, iv: 1.9, spd: 100, r: 22, aggro: 180,      // 旋龟：鸟头、蛇尾、背着壳，叫起来像劈木头。慢，站桩
    abil: [{ k: 'pbaoe', n: '震壳', r: 125, wind: 1.5, dmg: 440, cd: 10, first: 4 },                                                       // 缩进壳里往地上一砸，身边一圈
      { k: 'cast', n: '裂木啸', eff: 'bolt', cast: 2.4, dmg: 460, cd: 11, first: 6, intr: 1 }] },                                           // 伸长脖子读条，一声劈过来；能打断
  baisuo:   { n: '白蓑', elite: 1, drop: 'b_baisuo', art: ['dy', 'aoye', 1.7], hp: 13000, dmg: 185, iv: 1.7, spd: 140, r: 22, aggro: 180,          // 獓狠：白身四角的牛，毛像披着蓑衣。快，满场冲
    abil: [{ k: 'line', n: '顶撞', wind: 1.2, len: 320, w: 56, dmg: 460, cd: 9, first: 3 },                                                 // 低头刨地，沿一条直线撞过去
      { k: 'cone', n: '横角', range: 165, half: 1, wind: 1.3, dmg: 440, cd: 11, first: 6.5 }, { k: 'frenzy', at: .3 }] },                   // 甩头，四只角横着扫面前一大片；血到三成发狂，出手快一半
  zhenyuan: { n: '镇渊', elite: 1, drop: 'b_zhenyuan', art: ['dy', 'longgui', 1.8], hp: 13500, dmg: 190, iv: 1.8, spd: 100, r: 26, aggro: 180,     // 龙龟：沉在湾底的老龟。自己不怎么动，靠水和小鱼
    abil: [{ k: 'circleT', n: '涌泉', cnt: 2, self: 1, r: 62, delay: 1.3, dmg: 380, cd: 7, first: 3 },                                      // 昂头一吼，你脚下和旁边同时冒两个泉眼
      { k: 'summon', at: [.5], mob: 'heluo_s', cnt: 2, n: '唤潮', hpK: 1.2 }] },                                                        // 血到一半，唤两条何罗鱼仔来帮忙
});

/* —— 青岚泽：两个阵营共用一张，营地分在西南、东南。从南往北越走越难 —— */
ZONES.marsh = {
  id: 'marsh', n: '青岚泽', lv: [10, 20], w: 3400, h: 2600, camp: { seal: [-1300, 900], star: [1300, 900] }, gate: null, scene: 'marsh',
  areas: [
    { id: 'reedW', n: '芦苇荡', mobs: ['chiru', 'luoyu', 'guanguan'], lv: [10, 11], x: -700, y: 780, r: 330, packs: 8, size: [1, 1] },
    { id: 'reedE', n: '芦苇荡', mobs: ['chiru', 'luoyu', 'guanguan'], lv: [10, 11], x: 700, y: 780, r: 330, packs: 8, size: [1, 1] },
    { id: 'shoal', n: '浅滩', mobs: ['geyu', 'ranyi', 'jiegou'], lv: [11, 12], x: 0, y: 520, r: 330, packs: 8, size: [1, 1] },
    { id: 'deer', n: '白鹿坡', mobs: ['fuzhu', 'lushu', 'xianyang'], lv: [12, 14], x: -880, y: 60, r: 380, packs: 10, size: [1, 1] },
    { id: 'bamboo', n: '黑竹林', mobs: ['lei', 'zhujian', 'youyan', 'jufu'], lv: [14, 16], x: 880, y: 20, r: 380, packs: 10, size: [1, 2] },
    { id: 'pearl', n: '珠蟞湾', mobs: ['zhubie', 'heluo', 'shuima', 'lingyu'], lv: [15, 17], x: -560, y: -700, r: 380, packs: 11, size: [1, 1] },      // 何罗鱼会分身、珠蟞鱼会读条，一窝只放一只
    { id: 'snake', n: '蛇谷', mobs: ['changshe', 'feiyi', 'xuanshe', 'yu'], lv: [17, 19], x: 640, y: -760, r: 400, packs: 11, size: [1, 2] },
  ],
  elites: [{ mob: 'panmu', lv: 12, x: 0, y: 130 }, { mob: 'baisuo', lv: 15, x: 1340, y: -330 }, { mob: 'zhenyuan', lv: 18, x: -1260, y: -1050 }],
  spots: { altar: [20, -1110] }, spotN: { altar: '古祭坛' },                                                                 // 探路任务要走到的地方：北边的古祭坛
  relics: [[-1010, 150], [-790, -110], [-1080, -60], [-700, 110], [-900, 250], [-960, -220], [-620, -30], [-1150, 40]],      // 白鹿坡上的灵芝
  relicSpr: 'herb', pick: ['fuzhu', 'chiru', 'changshe'],
};
/* 古祭坛就是凶水泽的门（照荒原「遗迹的门」）：走到跟前出「进入 凶水泽」（75_zone2.js 的 fieldGate）。大地图上门和祭坛写成一个名字 */
Object.assign(ZONES.marsh, { gate: [20, -1110], dg: 'xiong', gateN: '古祭坛 · 凶水泽', doorN: '古祭坛', spotN: {} });
/* 营地的人（zone 说明在哪张图；id 跟第一张的不能重） */
NPC.seal.push({ id: 'cap2', zone: 'marsh', n: '哨长 贝恩', look: 'paladin', race: 'human', dx: 0, dy: -40 }, { id: 'shop2', zone: 'marsh', shop: 1, n: '药师 薇尔', look: 'priest', race: 'elf', dx: -90, dy: 20 }, { id: 'scout2', zone: 'marsh', n: '向导 铜须', look: 'hunter', race: 'dwarf', dx: 90, dy: 25 });
NPC.star.push({ id: 'cap2', zone: 'marsh', n: '泽尉 屈衡', look: 'warrior', race: 'zhong', dx: 0, dy: -40 }, { id: 'shop2', zone: 'marsh', shop: 1, n: '渔娘 阿蘅', look: 'priest', race: 'qingqiu', dx: -90, dy: 20 }, { id: 'scout2', zone: 'marsh', n: '寻踪 大岳', look: 'hunter', race: 'kuafu', dx: 90, dy: 25 });

/* —— 装备：绿装再加五档（5–9 档，装等 12、14、16、18、20，给 11–20 级用），两件绿饰品，三件精英蓝装，一把精英任务的蓝武器 —— */
{
  const add = (o, a) => { for (const k in a) o[k].push(...a[k]) };
  add(TIER_N, { cloth: ['云纹', '霜绡', '鲛绡', '流霞', '星河'], leather: ['蛇鳞', '犀皮', '夔皮', '玄鳞', '星鳞'], plate: ['百炼', '玄铁', '乌金', '陨铁', '星陨'] });
  add(WPN_N, { staff: ['桃木杖', '青玉杖', '云纹杖', '玄晶杖', '星河杖'], bow: ['柘木弓', '铁胎弓', '玄角弓', '落星弓', '星河弓'], dagger: ['柳叶匕', '青锋匕', '玄铁匕', '寒光匕', '星河匕'], sword: ['百炼剑', '青锋剑', '玄铁剑', '陨铁剑', '星河剑'], mace: ['铜瓜槌', '玄铁槌', '乌金槌', '陨铁槌', '星河槌'] });
  const RING_N = ['青玉戒', '缠丝戒', '玄铁戒', '陨晶戒', '星河戒'];
  for (let t = 5; t < 10; t++) {
    const il = (t + 1) * 2;
    for (const at in TIER_N) for (const s in PIECE_N[at]) addItem({ id: 'g_' + at + '_' + s + '_' + t, n: TIER_N[at][t] + PIECE_N[at][s], slot: s, at, q: 1, il, tier: t });
    for (const wt in WPN_N) addItem({ id: 'g_' + wt + '_' + t, n: WPN_N[wt][t], slot: 'weapon', wt, q: 1, il, tier: t });
    addItem({ id: 'g_ring_' + t, n: RING_N[t - 5], slot: 'ring', q: 1, il });
  }
  addItem({ id: 'g_trk_3', n: '白鹿角坠', slot: 'trinket', q: 1, il: 14, crit: 2 }); addItem({ id: 'g_trk_4', n: '蛇蜕香囊', slot: 'trinket', q: 1, il: 19, crit: 2.8 });
  addItem({ id: 'b_panmu', n: '判木的背甲片', slot: 'trinket', q: 2, il: 14, crit: 3, d: '敲一下，声音像劈木头。' });
  addItem({ id: 'b_baisuo', n: '白蓑的角环', slot: 'ring', q: 2, il: 17, d: '从它断掉的那只角上锯下来的一圈。' });
  addItem({ id: 'b_zhenyuan', n: '镇渊的龙珠', slot: 'trinket', q: 2, il: 20, crit: 3.8, d: '离了水还是湿的。' });
  for (const [wt, n] of [['staff', '白蓑角杖'], ['bow', '白蓑筋弓'], ['dagger', '白蓑双角'], ['sword', '白蓑角刃'], ['mace', '白蓑角槌']]) addItem({ id: 'b_m9_' + wt, n, slot: 'weapon', wt, q: 2, il: 16 });
}
let TIER_MAX = 9;      // 绿装最高到第几档（幽都山 14_zone3.js 改成 14）

/* —— 青岚泽的任务（13 个）。写法跟第一张图一样；奖励里 bw 是按职业发的蓝武器（前缀） —— */
QUEST.push(
  { id: 'm1', zone: 'marsh', n: '青岚泽', npc: 'cap2', lv: 10, obj: { k: 'talk' }, rew: { xp: 1500, gold: 30, pot: 5 }, s: '荒原上的星骸封住了，可有几块碎的顺着水漂进了这片大泽，泽里的东西一个个都不对劲了。先领几瓶药水。', t: '星骸有几块碎的顺着水漂进了这片大泽，泽里的妖物先尝到了甜头。咱们得一块块捞回来。先领几瓶药水。' },
  { id: 'm2', zone: 'marsh', n: '芦苇荡', npc: 'cap2', lv: 10, pre: 'm1', obj: { k: 'kill', mobs: ['chiru', 'luoyu', 'guanguan'], n: 10, at: 'reed' }, rew: { xp: 3200, gold: 60, slot: 'hands', t: 5 }, s: '营地外面的芦苇荡里全是赤鱬和蠃鱼，哨兵都不敢出去打水。清掉十只。', t: '营地外面的芦苇荡里全是赤鱬和蠃鱼，渔船都下不了水。清掉十只。' },
  { id: 'm3', zone: 'marsh', n: '鱼鳞', npc: 'shop2', lv: 10, pre: 'm1', obj: { k: 'collect', mobs: ['chiru', 'luoyu', 'geyu', 'ranyi'], n: 6, p: .6, item: '鱼鳞', u: '片' }, rew: { xp: 3400, gold: 70, slot: 'feet', t: 5 }, s: '沾过星骸的鱼鳞能入药。带六片回来，我给你换双不进水的鞋。', t: '沾过星骸的鱼鳞磨成粉，是上好的药引。带六片回来，给你换双不进水的鞋。' },
  { id: 'm4', zone: 'marsh', n: '浅滩', npc: 'cap2', lv: 11, pre: 'm2', obj: { k: 'kill', mobs: ['geyu', 'ranyi', 'jiegou'], n: 10, at: 'shoal' }, rew: { xp: 4000, gold: 80, slot: 'legs', t: 5 }, s: '往北的路要过一片浅滩。鮯鮯鱼甩尾巴的时候离它远点，絜钩会远远地吐瘴气。清掉十只。', t: '往北的路要过一片浅滩。鮯鮯鱼甩尾巴的时候离它远点，絜钩会远远地吐瘴气。清掉十只。' },
  { id: 'm5', zone: 'marsh', n: '判木', npc: 'scout2', lv: 12, pre: 'm4', obj: { k: 'elite', mob: 'panmu', at: 'panmu' }, rew: { xp: 5000, gold: 120, trk: 'g_trk_3' }, s: '浅滩北边趴着一只磨盘大的旋龟，叫起来像劈木头，我们叫它判木。它缩进壳里往地上一砸就是一大片；伸长脖子要叫的时候打断它，那一声能把人劈开。', t: '浅滩北边趴着一只磨盘大的旋龟，叫起来像劈木头，都叫它判木。它缩进壳里往地上一砸就是一大片；伸长脖子要叫的时候打断它，那一声能把人劈开。' },
  { id: 'm6', zone: 'marsh', n: '白鹿坡', npc: 'cap2', lv: 12, pre: 'm4', obj: { k: 'kill', mobs: ['fuzhu', 'lushu', 'xianyang'], n: 12, at: 'deer' }, rew: { xp: 5200, gold: 100, slot: 'chest', t: 6 }, s: '西边坡上的夫诸本来不伤人，现在见人就撞，它一出来泽水就涨。压下去十二头。', t: '西边坡上的夫诸现在见人就撞，它一出来泽水就涨，营地都要淹了。压下去十二头。' },
  { id: 'm7', zone: 'marsh', n: '灵芝', npc: 'shop2', lv: 13, pre: 'm6', obj: { k: 'relic', n: 6, at: 'deer', item: '灵芝', u: '朵', spr: 'herb' }, rew: { xp: 5500, gold: 110, slot: 'head', t: 6 }, s: '白鹿坡的枫树底下长着发光的灵芝，是被星骸催出来的。采六朵回来，我要看看它还能不能用。', t: '白鹿坡的枫树底下长着发光的灵芝，是星骸催出来的好东西。采六朵回来。' },
  { id: 'm8', zone: 'marsh', n: '黑竹林', npc: 'cap2', lv: 14, pre: 'm6', obj: { k: 'kill', mobs: ['lei', 'zhujian', 'youyan', 'jufu'], n: 12, at: 'bamboo' }, rew: { xp: 6200, gold: 130, slot: 'legs', t: 7 }, s: '东边的竹林黑压压的，里头的诸犍一嗓子能把人震翻，举父躲在竹子后面扔石头。清掉十二只。', t: '东边的竹林黑压压的，里头的诸犍一嗓子能把人震翻，举父躲在竹子后面扔石头。清掉十二只。' },
  { id: 'm9', zone: 'marsh', n: '白蓑', npc: 'scout2', lv: 15, pre: 'm8', obj: { k: 'elite', mob: 'baisuo', at: 'baisuo' }, rew: { xp: 7000, gold: 170, bw: 'b_m9_' }, s: '竹林东头有一头白毛四角的獓狠，毛长得像披着蓑衣。它低头是要直着撞过来，甩头是四只角横着扫，血少了会发狂。', t: '竹林东头有一头白毛四角的獓狠，毛长得像披着蓑衣。它低头是要直着撞过来，甩头是四只角横着扫，血少了会发狂。它的角是好材料。' },
  { id: 'm10', zone: 'marsh', n: '蟞珠', npc: 'shop2', lv: 15, pre: 'm8', obj: { k: 'collect', mobs: ['zhubie', 'heluo', 'shuima', 'lingyu', 'heluo_s'], n: 8, p: .55, item: '蟞珠', u: '颗' }, rew: { xp: 7200, gold: 150, slot: 'ring', t: 7 }, s: '西北的湾里，珠蟞鱼吐的珠子吸了星骸的气。带八颗回来，别让它们流到外面去。', t: '西北的湾里，珠蟞鱼吐的珠子吸了星骸的气，一颗顶十颗。带八颗回来。' },
  { id: 'm11', zone: 'marsh', n: '蛇谷', npc: 'cap2', lv: 17, pre: 'm10', obj: { k: 'kill', mobs: ['changshe', 'feiyi', 'xuanshe', 'yu'], n: 14, at: 'snake' }, rew: { xp: 8500, gold: 180, slot: 'chest', t: 8 }, s: '东北的山谷里盘满了蛇。蜮含着沙子读条，打断它；肥遗死了会留一团火，别踩。清掉十四条。', t: '东北的山谷里盘满了蛇，挡着去祭坛的路。蜮含着沙子读条，打断它；肥遗死了会留一团火，别踩。清掉十四条。' },
  { id: 'm12', zone: 'marsh', n: '镇渊', npc: 'scout2', lv: 18, pre: 'm11', obj: { k: 'elite', mob: 'zhenyuan', at: 'zhenyuan' }, rew: { xp: 9500, gold: 220, trk: 'g_trk_4' }, s: '湾子最里头沉着一只龙龟，老人叫它镇渊。它脚下冒泉眼，一次两个，还会唤小鱼来帮忙。', t: '湾子最里头沉着一只龙龟，老人叫它镇渊。它脚下冒泉眼，一次两个，还会唤小鱼来帮忙。' },
  { id: 'm13', zone: 'marsh', n: '古祭坛', npc: 'cap2', lv: 18, pre: 'm11', obj: { k: 'reach', at: 'altar', spr: 'altar', txt: '找到北边的古祭坛', done: '找到了古祭坛　回去告诉营地' }, rew: { xp: 8000, gold: 150, slot: 'head', t: 9 }, s: '碎星骸都是往北漂的。泽的最北边据说有一座老祭坛，去看看它们是不是都聚到那儿了。', t: '碎星骸都是往北漂的。泽的最北边据说有一座老祭坛，去看看它们是不是都聚到那儿了。' },
  { id: 'm14', zone: 'marsh', n: '九婴', npc: 'cap2', lv: 20, pre: 'm13', obj: { k: 'boss', mob: 'jiuying', at: 'gate' }, rew: { xp: 12000, gold: 320, slot: 'chest', t: 10 }, s: '祭坛底下是一片凶水，碎星骸全沉在那儿，养出了一只九个头的九婴。一个人打不过，五个人一起从祭坛下去，把它打倒。', t: '祭坛底下是一片凶水，最大的几块星骸都沉在那儿，被一只九个头的九婴守着。五个人一起从祭坛下去，把它打倒，星骸就是咱们的。' },
);
