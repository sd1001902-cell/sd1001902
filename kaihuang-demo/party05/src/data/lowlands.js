/* ================= 第二个五人副本：凶水泽（按 20 级的队伍设计） =================
   数值照旧写的是 10 级时的数，按 lvK(20) 缩放。三个首领各有各的机制（内核在 20_sim.js「首领的机制（二）」一段）：
   一号 毕方：火引（点名，带着火跑开，别炸到队友）、焚天（全场大火，躲到石柱背后）；
   二号 钦䲹与鼓：同命（一只倒下后 10 秒内打倒另一只，不然它又站起来、两只都回血）、换羽（轮流披护羽，打没披的那只）；
   三号 九婴：水火分界（半边场地轮流烧）、水幕与火婴（把火婴引到九婴身边再打爆，炸穿水幕）、九首连啼（连着三声，每一声都要打断）。 */
// —— 小怪 ——
MOB.bibi = { n: '獙獙', art: ['dy', 'bibi', 1.1], hp: 2100, dmg: 150, iv: 1.3, spd: 160, r: 13, aggro: 150 };                                                   // 带翅膀的狐：快、咬得勤
MOB.yonghe = { n: '雍和', art: ['dy', 'yonghe', 1.25], hp: 3300, dmg: 175, iv: 1.9, spd: 125, r: 16, aggro: 150, abil: [{ k: 'pbaoe', n: '惊吼', r: 115, wind: 1.4, dmg: 340, cd: 11, first: 5 }] };
MOB.shengyu = { n: '胜遇', art: ['dy', 'shengyu', 1.25], hp: 1800, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '赤羽', eff: 'bolt', cast: 2.1, dmg: 430, cd: 4.6, first: 1.2, intr: 1 }] };
MOB.qitu = { n: '鵸䳜', art: ['dy', 'qitu', 1.2], hp: 2000, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 3, abil: [{ k: 'cast', n: '怪笑', eff: 'heal', cast: 2.4, pct: .3, cd: 8, first: 3.5, intr: 1 }, { k: 'cast', n: '啄火', eff: 'bolt', cast: 2.2, dmg: 380, cd: 6, first: 1, intr: 1 }] };
MOB.d_shuima = { n: '水马', art: ['dy', 'shuima', 1.15], hp: 2700, dmg: 160, iv: 1.8, spd: 140, r: 16, aggro: 150, abil: [{ k: 'line', n: '踏浪', wind: 1.2, len: 260, w: 48, dmg: 360, cd: 10, first: 3.5 }] };
MOB.xuangui = { n: '旋龟', art: ['dy', 'xuangui', 1.3], hp: 4300, dmg: 150, iv: 2.1, spd: 100, r: 17, aggro: 150, abil: [{ k: 'pbaoe', n: '甩尾', r: 110, wind: 1.3, dmg: 330, cd: 12, first: 6 }] };      // 壳厚
MOB.d_heluo = { n: '何罗鱼', art: ['dy', 'heluo', 1.15], hp: 1800, dmg: 135, iv: 2, spd: 130, r: 13, aggro: 190, ranged: 320, proj: 'ice' };                         // 远远地吐水
MOB.d_ranyi = { n: '冉遗鱼', art: ['dy', 'ranyi', 1.2], hp: 1900, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '水箭', eff: 'bolt', cast: 2.1, dmg: 430, cd: 4.8, first: 1.5, intr: 1 }] };
// —— 一号：毕方 ——
MOB.bifang = { n: '独足火鸟 · 毕方', boss: 1, art: ['dyb', 'bifang', 1.25], hp: 124000, dmg: 690, iv: 1.8, spd: 105, r: 28, enrage: 300,
  abil: [{ k: 'cone', n: '喙啄', range: 170, half: .9, wind: 1.4, dmg: 950, cd: 13, first: 7 },
    { k: 'brand', n: '火引', cnt: 2, t: 4.6, r: 100, dmg: 2700, self: 420, cd: 19, first: 11 },      /* 犯错代价：炸到旁人 1900→2700 */      // 点两个人：几秒后从他身上炸开，炸的是站在他旁边的人——带着火跑开
    { k: 'los', n: '焚天', cast: 5.2, pct: 1.15, cd: 34, first: 25 }] };      /* 犯错代价：没躲到柱子后 .9→1.15（烧死） */                                // 读条放全场大火：躲到石柱背后（石柱挡在你和它中间）才没事
// —— 二号：钦䲹与鼓（一只近身、一只远远地打；两只同命） ——
MOB.qinpi = { n: '大鹗 · 钦䲹', boss: 1, art: ['dyb', 'qinpi', 1.15], hp: 59000, dmg: 400, iv: 1.7, spd: 108, r: 26, enrage: 300, twin: 'gu',
  swap: { t: 13, guard: .3, vuln: 1.25, down: 10, back: .25 },      // 换羽：每 13 秒换一只披护羽（只挨三成），没披的多挨两成半；同命：一只垂死 10 秒内没打倒另一只，它就站起来，两只的血都回到两成半
  abil: [{ k: 'cone', n: '裂爪', range: 165, half: .95, wind: 1.4, dmg: 820, cd: 12, first: 6 }] };
MOB.gu = { n: '鵕鸟 · 鼓', boss: 1, art: ['dyb', 'gu', 1.15], hp: 59000, dmg: 270, iv: 1.9, spd: 100, r: 26, enrage: 300, twin: 'qinpi', ranged: 400, proj: 'vbolt',
  abil: [{ k: 'circleT', n: '坠羽', cnt: 2, r: 62, delay: 1.5, dmg: 780, cd: 9, first: 5 }] };
// —— 三号：九婴 ——
MOB.wisp = { n: '火婴', art: ['dy', 'tiaoyu', .95], hp: 2500, dmg: 0, iv: 9, spd: 64, r: 12, orb: 1 };            // 只会追着被点名的人飘；碰到人就炸
MOB.jiuying = { n: '水火之怪 · 九婴', boss: 1, art: ['dyb', 'jiuying', 1.1], hp: 170000, dmg: 720, iv: 1.8, spd: 95, r: 40, enrage: 330,
  abil: [{ k: 'cone', n: '九首横扫', range: 215, half: .95, wind: 1.4, dmg: 950, cd: 13, first: 7 },
    { k: 'chain', n: '九首连啼', cnt: 3, cast: 2.3, pct: .23, cd: 30, first: 14 },      /* 犯错代价：漏一声全队掉 .17→.23（记在该打断的人头上） */                                             // 连着读三次条，每一声都要打断；漏一声全队掉血、它还更凶
    { k: 'half', n: '水火分界', warm: 3.4, t: 5, pct: .18, cd: 30, first: 26 },      /* 犯错代价：站在火里每秒 .12→.18 */                                                 // 半边场地起火（下一次换另外半边）：走到没烧的那半边
    { k: 'orbs', n: '水幕', cnt: 2, mob: 'wisp', guard: .25, t: 21, r: 130, hit: .5, pop: .08, expose: 8, vuln: 1.5, cd: 44, first: 40 }] };      // 披上水幕只挨两成半；放出火婴追人——把火婴引到九婴身边打爆，炸穿水幕
/* 副本。min：几级能进；th：方厅用哪种样子；tint：给场地罩一层颜色 */
DUNGEON.ruins.min = 8;
DUNGEON.xiong = { n: '凶水泽', lv: 20, min: 18, stages: [
  { n: '焦林', room: 'hall', th: 3, tint: 'fire', mobs: [['bibi', -100, -120], ['bibi', 100, -120], ['yonghe', 0, -190], ['shengyu', -160, -260], ['qitu', 140, -270]], hpK: 3.2, dmgK: 1.5 },
  { n: '火巢', room: 'hall', th: 0, tint: 'fire', boss: 'bifang', mobs: [['bifang', 0, -150]], pillars: [[-230, -30], [230, -30], [-230, -280], [230, -280]] },
  { n: '断崖', room: 'hall', th: 2, tint: 'water', mobs: [['d_shuima', -110, -110], ['d_shuima', 110, -110], ['xuangui', 0, -180], ['d_heluo', -170, -270], ['d_heluo', 60, -290], ['d_ranyi', 180, -250]], hpK: 3.2, dmgK: 1.5 },
  { n: '双禽崖', room: 'hall', th: 3, boss: 'qinpi', bn: '钦䲹与鼓', mobs: [['qinpi', 90, -140], ['gu', -210, -250]] },
  { n: '凶水潭', room: 'hall', th: 2, tint: 'water', boss: 'jiuying', mobs: [['jiuying', 0, -120]] },
] };
const DG_LIST = ['ruins', 'xiong'];                                       // 主城里选副本的牌，按这个顺序排
const dgFaces = id => { const out = []; for (const S of DUNGEON[id].stages) if (S.boss) for (const m of S.mobs) if (MOB[m[0]].boss) out.push(m[0]); return out };
// —— 掉落：凶水泽的蓝装（名字跟首领对得上；双禽那一关记在钦䲹名下） ——
const DROP2 = {
  bifang: [{ id: 'e1_hands', n: '毕方翎手套', slot: 'hands', at: 'cloth' }, { id: 'e1_feet', n: '独足皮靴', slot: 'feet', at: 'leather' }, { id: 'e1_legs', n: '焚林腿甲', slot: 'legs', at: 'plate' }, { id: 'e1_ring', n: '火引指环', slot: 'ring' }, { id: 'e1_feet2', n: '焦羽布鞋', slot: 'feet', at: 'cloth' }, { id: 'e1_hands2', n: '啄火护手', slot: 'hands', at: 'leather' }, { id: 'e1_feet3', n: '踏烬战靴', slot: 'feet', at: 'plate' }],
  qinpi: [{ id: 'e2_legs', n: '鼓翼长裤', slot: 'legs', at: 'cloth' }, { id: 'e2_chest', n: '钦䲹羽甲', slot: 'chest', at: 'leather' }, { id: 'e2_hands', n: '大鹗爪甲', slot: 'hands', at: 'plate' }, { id: 'e2_trk', n: '同命双羽', slot: 'trinket', crit: 4, d: '一黑一黄两根翎羽，拆不开。' }, { id: 'e2_chest2', n: '钟山羽袍', slot: 'chest', at: 'cloth' }, { id: 'e2_legs2', n: '鵕羽皮裤', slot: 'legs', at: 'leather' }, { id: 'e2_chest3', n: '崖风胸甲', slot: 'chest', at: 'plate' }],
  jiuying: [{ id: 'e3_staff', n: '九婴首杖', slot: 'weapon', wt: 'staff', il: 24 }, { id: 'e3_bow', n: '凶水长弓', slot: 'weapon', wt: 'bow', il: 24 }, { id: 'e3_dagger', n: '水火双匕', slot: 'weapon', wt: 'dagger', il: 24 }, { id: 'e3_sword', n: '九首之刃', slot: 'weapon', wt: 'sword', il: 24 }, { id: 'e3_mace', n: '镇水战槌', slot: 'weapon', wt: 'mace', il: 24 },
    { id: 'e3_head', n: '婴啼兜帽', slot: 'head', at: 'cloth', il: 23 }, { id: 'e3_head2', n: '凶泽皮盔', slot: 'head', at: 'leather', il: 23 }, { id: 'e3_head3', n: '九首头盔', slot: 'head', at: 'plate', il: 23 }],
};
for (const b in DROP2) { DROP[b] = DROP2[b]; for (const o of DROP2[b]) addItem(Object.assign({ q: 2, il: 22, from: b }, o)) }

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
    { id: 'snake', n: '蛇谷', mobs: ['changshe', 'feiyi', 'xuanshe', 'yu'], lv: [17, 19], x: 640, y: -760, r: 400, packs: 11, size: [1, 1] },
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
  { id: 'm15', zone: 'marsh', n: '护渡', npc: 'scout2', lv: 16, pre: 'm8', obj: { k: 'kill', mobs: ['zhubie', 'heluo', 'shuima', 'lingyu'], n: 12, at: 'pearl' }, rew: { xp: 7800, gold: 160, slot: 'feet', t: 7 }, s: '昨夜又有一条渡船翻在珠蟞湾。去西北岸赶走十二只水兽，让伤员能坐船回营。', t: '珠蟞湾的水兽一入夜就来撞船。你去西北岸清掉十二只，我去接还困在对岸的人。' },
  { id: 'm11', zone: 'marsh', n: '蛇谷', npc: 'cap2', lv: 17, pre: 'm10', obj: { k: 'kill', mobs: ['changshe', 'feiyi', 'xuanshe', 'yu'], n: 14, at: 'snake' }, rew: { xp: 8500, gold: 180, slot: 'chest', t: 8 }, s: '东北的山谷里盘满了蛇。蜮含着沙子读条，打断它；肥遗死了会留一团火，别踩。清掉十四条。', t: '东北的山谷里盘满了蛇，挡着去祭坛的路。蜮含着沙子读条，打断它；肥遗死了会留一团火，别踩。清掉十四条。' },
  { id: 'm12', zone: 'marsh', n: '镇渊', npc: 'scout2', lv: 18, pre: 'm11', obj: { k: 'elite', mob: 'zhenyuan', at: 'zhenyuan' }, rew: { xp: 9500, gold: 220, trk: 'g_trk_4' }, s: '湾子最里头沉着一只龙龟，老人叫它镇渊。它脚下冒泉眼，一次两个，还会唤小鱼来帮忙。', t: '湾子最里头沉着一只龙龟，老人叫它镇渊。它脚下冒泉眼，一次两个，还会唤小鱼来帮忙。' },
  { id: 'm13', zone: 'marsh', n: '古祭坛', npc: 'cap2', lv: 18, pre: 'm11', obj: { k: 'reach', at: 'altar', spr: 'altar', txt: '找到北边的古祭坛', done: '找到了古祭坛　回去告诉营地' }, rew: { xp: 8000, gold: 150, slot: 'head', t: 9 }, s: '碎星骸都是往北漂的。泽的最北边据说有一座老祭坛，去看看它们是不是都聚到那儿了。', t: '碎星骸都是往北漂的。泽的最北边据说有一座老祭坛，去看看它们是不是都聚到那儿了。' },
  { id: 'm16', zone: 'marsh', n: '避毒香', npc: 'shop2', lv: 19, pre: 'm11', obj: { k: 'collect', mobs: ['changshe', 'feiyi', 'xuanshe'], n: 7, p: .65, at: 'snake', item: '蛇蜕', u: '张' }, rew: { xp: 9600, gold: 200, pot: 5 }, s: '去祭坛的路上毒雾又重了。到蛇谷从长蛇、肥遗、玄蛇身上取七张蛇蜕，我给大伙配些避毒香。', t: '我有个熏香的老方子，能祛蛇谷里的毒雾。长蛇、肥遗、玄蛇身上的蛇蜕都能用，带七张回来。' },
  { id: 'm14', zone: 'marsh', n: '九婴', npc: 'cap2', lv: 20, pre: 'm13', obj: { k: 'boss', mob: 'jiuying', at: 'gate' }, rew: { xp: 12000, gold: 320, slot: 'chest', t: 10 }, s: '祭坛底下是一片凶水，碎星骸全沉在那儿，养出了一只九个头的九婴。一个人打不过，五个人一起从祭坛下去，把它打倒。', t: '祭坛底下是一片凶水，最大的几块星骸都沉在那儿，被一只九个头的九婴守着。五个人一起从祭坛下去，把它打倒，星骸就是咱们的。' },
);

/* ================= 第三个五人副本：黑水玄宫（按 26 级的队伍设计，24 级能进） =================
   在第三张野外地图「幽都山」北边的「幽都之门」后面（门是甲那边的地图留的位置，合并时接上；现在先从主城选副本进）。
   《山海经》：「北海之内，有山，名曰幽都之山，黑水出焉。」门后是黑水底下的玄宫：守着被巫师们用不死药续命的窫窳（猰貐）。
   数值照旧写的是 10 级时的数，按 lvK(26) 缩放。三个首领的机制在 23_mech4.js「首领的机制（四）」：
   一号 蛊雕：掠食（叼走一个人，全队打够它的血它才松口）、角羽（满地插羽刺，踩到就疼）；
   二号 九尾狐：九尾幻身（分成四只，只有地上带九点狐火的是真身——打真的，别碰幻象）、媚眼（读条迷住一个人：断掉它；没断掉就去把被迷的人拉住）；
   三号 猰貐：不死药（巫像往它身上灌药，站到药光里挡住）、桎梏（两个人锁在一起，赶紧拉开）、潜渊（钻进弱水，从某个人脚下冒出来）。
   这三只的机制写在 m4 里（不写在 abil 里：内核的 mobAbil 不认它们，由 mech4Tick 自己排时间），abil 里只放普通的扇形。
   小怪：没用过的小妖物只剩团本那 8 种，这里用的是「变种」（用过的小妖物换名字、换大小）和备用凶兽缩小当精英（鼍、蜚、颙）。 */
// —— 小怪（键名都加 xg_，免得跟野外、别的副本重名） ——
MOB.xg_she = { n: '幽都玄蛇', art: ['dy', 'xuanshe', 1.35], hp: 2700, dmg: 160, iv: 1.7, spd: 140, r: 15, aggro: 150, abil: [{ k: 'pbaoe', n: '绞身', r: 105, wind: 1.3, dmg: 330, cd: 11, first: 5 }] };      // 黑鳞大蛇：盘起来一绞
MOB.xg_tuo = { n: '黑水鼍', art: ['dyb', 'tuo', .5], hp: 4800, dmg: 190, iv: 2.1, spd: 105, r: 20, aggro: 150, abil: [{ k: 'line', n: '扑水', wind: 1.2, len: 250, w: 50, dmg: 380, cd: 10, first: 4 }] };      // 四条短腿的大鳄：伏低了往前一扑
MOB.xg_huashe = { n: '化蛇', art: ['dy', 'huashe', 1.25], hp: 1900, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '唤水', eff: 'bolt', cast: 2.1, dmg: 420, cd: 4.8, first: 1.4, intr: 1 }] };      // 人面豺身、鸟翼蛇行：叫来一股黑水
MOB.xg_youyan = { n: '幽鴳', art: ['dy', 'youyan', 1.25], hp: 2000, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 3, abil: [{ k: 'cast', n: '自呼', eff: 'heal', cast: 2.4, pct: .3, cd: 8, first: 3.5, intr: 1 }, { k: 'cast', n: '掷石', eff: 'bolt', cast: 2.2, dmg: 370, cd: 6, first: 1, intr: 1 }] };      // 「其鸣自呼」：一叫自己的名字，同伴就回血
MOB.xg_hu = { n: '青丘赤狐', art: ['dy', 'zhuru', 1.25], hp: 2100, dmg: 150, iv: 1.25, spd: 165, r: 13, aggro: 150 };      // 九尾狐的狐仆：快、咬得勤
MOB.xg_fei = { n: '蜚', art: ['dyb', 'fei', .42], hp: 4600, dmg: 175, iv: 2, spd: 100, r: 20, aggro: 150, abil: [{ k: 'dot', n: '疫气', t: 10, pct: .03, cd: 12, first: 4 }, { k: 'pbaoe', n: '顶撞', r: 100, wind: 1.3, dmg: 330, cd: 13, first: 8 }] };      // 白首一目蛇尾的牛：「见则天下大疫」，喷一口疫气（牧师能净化）
MOB.xg_yong = { n: '颙', art: ['dyb', 'yong', .42], hp: 2300, dmg: 70, iv: 2, spd: 115, r: 16, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '旱啼', eff: 'shock', cast: 2.6, pct: .12, cd: 12, first: 3, intr: 1 }, { k: 'cast', n: '啄目', eff: 'bolt', cast: 2, dmg: 360, cd: 5.5, first: 7, intr: 1 }] };      // 四只眼的人面枭：一啼全队掉血（打断它）
// —— 一号：蛊雕 ——
MOB.gudiao = { n: '独角凶雕 · 蛊雕', boss: 1, art: ['dyb', 'gudiao', 1.2], hp: 118000, dmg: 680, iv: 1.8, spd: 110, r: 30, enrage: 300,
  abil: [{ k: 'cone', n: '角啄', range: 165, half: .85, wind: 1.4, dmg: 900, cd: 13, first: 6 }],
  m4: [{ k: 'snatch', n: '掠食', cd: 27, first: 13, t: 7, need: .06, hold: .03, drop: .75, stun: 3, vuln: 1.3 },      /* 犯错代价：7 秒要打掉 .05→.06、没打够扔下来 .55→.75 */      // 叼走一个人悬在半空：全队 7 秒内打掉它 5% 的血它才松口，松口后晕 3 秒、多挨三成；没打够就从高处扔下来（五成半的血）
    { k: 'quill', n: '角羽', cd: 21, first: 7, cnt: 6, aim: 2, delay: 1.8, r: 34, dmg: 900, life: 26, step: .45, max: 10 }] };      /* 犯错代价：踩羽刺 .16→.45 */      // 抖下六根带角的羽毛（两根照着人落），落地 1.8 秒后插进地里成「羽刺」，留 26 秒；谁踩上去掉一成六的血、定身 1 秒
// —— 二号：九尾狐（和它的幻象） ——
MOB.jiuweihu = { n: '青丘妖狐 · 九尾狐', boss: 1, art: ['dyb', 'jiuweihu', 1.15], hp: 140000, dmg: 700, iv: 1.7, spd: 115, r: 30, enrage: 320,
  abil: [{ k: 'cone', n: '狐尾扫', range: 180, half: 1.05, wind: 1.4, dmg: 880, cd: 12, first: 6 }],
  m4: [{ k: 'mirror', n: '九尾幻身', cd: 42, first: 16, t: 15, need: .03, pop: .35, r: 110, heal: .025, pounce: .4, bolt: 300, iv: 2.6 },      /* 犯错代价：打到幻象 .22→.35、没找到真身 .25→.4 */      // 化烟分成四只（真身随机落在关卡 foxAt 四个点里的一个）：打真身打掉 3% 的血幻象就散；打到幻象它炸开（旁边的人掉两成二）、真身回 2.5%；15 秒没找到，幻象各扑一个人（两成半）
    { k: 'charm', n: '媚眼', cast: 2.4, cd: 23, first: 9, t: 8, spd: .55, free: 1, drain: .65, heal: .04 }] };      /* 犯错代价：被吸一口 .45→.65 */      // 读条 2.4 秒（能打断；盯的是站得离它远的人）；没断掉被盯的人就被迷住，慢慢走到它跟前被吸一口（四成五的血，它回 4%）——队友贴着他站 1 秒就能把他拉醒
MOB.xg_huan = { n: '青丘妖狐 · 九尾狐', art: ['dyb', 'jiuweihu', 1.15], hp: 1e6, dmg: 0, iv: 9, spd: 0, r: 30, aggro: 0, ranged: 900, noauto: 1, illu: 1 };      // 幻象：一碰就散（内核看它挨没挨打），不会走、不会打，只隔一会儿朝人吐一团狐火
// —— 三号：猰貐 ——
MOB.yayu = { n: '不死凶兽 · 猰貐', boss: 1, art: ['dyb', 'yayu', 1.15], hp: 168000, dmg: 740, iv: 1.9, spd: 100, r: 36, enrage: 290,      /* 犯错代价：狂暴 360→290 秒（不犯错 150、正常 165、随机路人最慢 250 秒打完；发呆多、不死药漏得多的队伍拖到狂暴） */
 
  abil: [{ k: 'cone', n: '龙首噬', range: 175, half: .8, wind: 1.3, dmg: 980, cd: 12, first: 6 }],
  m4: [{ k: 'elixir', n: '不死药', cd: 25, first: 9, t: 9, tick: .5, heal: .02, burn: .025 },      /* 犯错代价：没人挡每半秒回 .008→.02 */      // 一尊巫像往它身上灌药 9 秒：有人站在药光里就挡住（挡的人每秒掉 5% 的血），无人阻挡每秒回 4%，狂暴后药效逐渐衰减
    { k: 'shackle', n: '桎梏', cd: 29, first: 18, t: 6, far: 300, dmg: .8, stun: 3 },      /* 犯错代价：没拉开 .4→.8、晕 2→3 */      // 两个人锁在一起 6 秒：先被拽到一块儿，再拉开到 300 码以外站半秒锁链就断；到时候还没拉开，两人各掉四成血、晕 2 秒
    { k: 'dive', n: '潜渊', cd: 33, first: 25, sink: .9, t: 2.8, r: 125, dmg: 1500 }] };      // 钻进弱水（打不着），2.8 秒后从被盯的人脚下冒出来：圈里的人挨一大口；它就换到那儿接着打
MOB.xg_sunk = Object.assign({}, MOB.yayu, { art: ['dy', 'tiaoyu', .02], sunk: 1 });      // 潜在弱水里的猰貐：换成看不见的画法（内核里打不着靠 down）
/* 副本。tint4：这一关罩什么色调（ink 黑水、fox 狐火、drug 药光）；scene：留给以后画新场景的名字（丙画好后在 afterStage 里认）；
   foxAt：九尾狐分身落的四个点；wu：六尊巫像（不死药从这里灌过去） */
DUNGEON.xuangong = { n: '黑水玄宫', lv: 26, min: 24, stages: [
  { n: '黑水甬道', room: 'hall', th: 2, tint4: 'ink', scene: 'xg_road', mobs: [['xg_she', -100, -120], ['xg_she', 100, -120], ['xg_tuo', 0, -190], ['xg_huashe', -160, -260], ['xg_youyan', 150, -265]], hpK: 3.2, dmgK: 1.5 },
  { n: '雕鸣井', room: 'hall', th: 3, tint4: 'ink', scene: 'xg_well', boss: 'gudiao', mobs: [['gudiao', 0, -140]] },
  { n: '狐火回廊', room: 'hall', th: 0, tint4: 'fox', scene: 'xg_hall', mobs: [['xg_hu', -110, -110], ['xg_hu', 110, -110], ['xg_fei', 0, -185], ['xg_yong', -170, -265], ['xg_huashe', 60, -290], ['xg_hu', 185, -240]], hpK: 3.2, dmgK: 1.5 },
  { n: '青丘幻殿', room: 'hall', th: 0, tint4: 'fox', scene: 'xg_fox', boss: 'jiuweihu', mobs: [['jiuweihu', 0, -140]], foxAt: [[-330, -250], [330, -250], [-360, 60], [360, 60]] },
  { n: '不死药台', room: 'hall', th: 3, tint4: 'drug', scene: 'xg_altar', boss: 'yayu', mobs: [['yayu', 0, -110]], wu: [[-500, -320], [0, -365], [500, -320], [-535, 95], [535, 95], [0, 370]] },
] };
DG_LIST.push('xuangong');
// —— 掉落：黑水玄宫的蓝装（装等 28 / 29 / 30；每个首领布、皮、板各一件，六个职业每个首领都有一件用得上；猰貐多一枚谁都能戴的戒指）。d 是它长什么样（以后美术照着画） ——
const DROP_XG = {
  gudiao: [{ id: 'x1_head', n: '蛊雕翎帽', slot: 'head', at: 'cloth', d: '黑褐翎羽编的软帽，额前竖一支弯弯的短角，角尖包一点金；帽檐垂下两根长翎。' },
    { id: 'x1_feet', n: '啼渊皮靴', slot: 'feet', at: 'leather', d: '泽更水边的兽皮靴，靴筒一圈钉着雕爪，爪尖朝后；靴面染成黑水的青黑色。' },
    { id: 'x1_hands', n: '独角雕爪甲', slot: 'hands', at: 'plate', d: '铁手甲的五指尖打成弯钩雕爪，手背一片黑羽纹的铜甲，护腕上翘着一支短角。' }],
  jiuweihu: [{ id: 'x2_chest', n: '青丘狐裘', slot: 'chest', at: 'cloth', il: 29, d: '月白滚狐毛边的青色长袍，后摆裁成九条尾巴，下摆一圈青绿狐火纹，走起来像尾巴在摇。' },
    { id: 'x2_legs', n: '九尾皮裤', slot: 'legs', at: 'leather', il: 29, d: '赤褐鞣皮裤，两条裤腿外侧各缝一溜青绿狐火，腰后垂一截蓬松的白尖狐尾。' },
    { id: 'x2_chest2', n: '狐面胸甲', slot: 'chest', at: 'plate', il: 29, d: '银白板甲，胸口錾一张半闭着眼的狐脸，眼角一抹朱红；两边肩甲是一对翘起的狐耳。' }],
  yayu: [{ id: 'x3_legs', n: '弱水长裤', slot: 'legs', at: 'cloth', il: 30, d: '深青色的长裤，像浸过弱水一样泛着一层水光，裤脚绣着一圈往下坠的水纹和一片龙鳞。' },
    { id: 'x3_head', n: '窫窳龙首盔', slot: 'head', at: 'leather', il: 30, d: '朱红硬皮盔做成龙首的样子：两根短角、一圈黑鬃、嘴边垂两条白须，盔顶钉着一枚辟邪骨符。' },
    { id: 'x3_feet', n: '不死药战靴', slot: 'feet', at: 'plate', il: 30, d: '青铜包头的板甲战靴，靴侧各挂一只朱砂封口的小药罐，鞋底刻着驱邪的符纹。' },
    { id: 'x3_ring', n: '贰负之梏', slot: 'ring', il: 30, d: '一截锁过贰负的青铜脚镣磨成的指环，环上还留着半个锁扣，摸着冰凉。' }],
};
for (const b in DROP_XG) { DROP[b] = DROP_XG[b]; for (const o of DROP_XG[b]) addItem(Object.assign({ q: 2, il: 28, from: b }, o)) }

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
  { id: 'y15', zone: 'youshan', n: '雪夜送信', npc: 'shop3', lv: 29, pre: 'y11', obj: { k: 'collect', mobs: ['xuanbao', 'huan', 'xuanhu'], n: 8, p: .6, at: 'leop', item: '厚绒皮', u: '张' }, rew: { xp: 25000, gold: 230, slot: 'hands', t: 14 }, s: '送信的斥候昨夜冻伤了手。去玄豹岭从玄豹、讙和玄狐身上取八张厚绒皮，赶天黑前给他们缝副手套。', t: '过雪岭要把手裹严实，信使没了手可拉不开弓。玄豹岭上的玄豹、讙和玄狐都有厚绒皮，我要八张。' },
  { id: 'y14', zone: 'youshan', n: '猰貐', npc: 'cap3', lv: 26, pre: 'y13', obj: { k: 'boss', mob: 'yayu', at: 'gate' }, rew: { xp: 15000, gold: 360, slot: 'chest', t: 13 }, s: '黑水之门后面是黑水底下的玄宫，碎星骸全沉在那儿。里头的巫师拿不死药续着一头猰貐的命。五个人一起进去，把它打倒。', t: '黑水之门后面是黑水底下的玄宫，最大的几块星骸都在那儿，被一头吃了不死药的猰貐守着。五个人一起进去，把它打倒，星骸就是咱们的。' },
);
/* 刺客的野外被动「趁势」（20_sim.js 末尾 fieldKill）：建角色页的职业介绍里带一句 */
CLS.rogue.intro += '野外每打倒一只怪回一成多的血。';

