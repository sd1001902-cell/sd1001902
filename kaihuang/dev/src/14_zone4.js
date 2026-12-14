/* ================= 数据：第四张野外地图「涿鹿之野」（30–40 级） =================
   第一阶段最后一张野外图，写法照 14_zone3.js 的幽都山：
   · 古战场：黄帝和蚩尤打过仗的地方，满地断戟、破车、战鼓、万人冢；东边是临着东海的断崖（崖下就是流波山，「流波海墟」的门在望海崖）。
     北边一道青铜大门「断戟门」，留给第五个小副本（40 级，帮手寅在做，键名先写成下面的 DG5_KEY）。
   · 小妖物都用过了，这里全是「变种」：换名字、换大小、换出现的组合（`art` 还是那只妖物）。三只精英是放大的凿齿、合窳、马腹，没用凶兽。
   · 数值照 12_mobs.js 的写法：写 10 级时的数，按等级系数缩放。精英的招式种类三只各不相同，不用 dot（野外单人放不出来）。
   · 小怪的伤害跟幽都山差不多、略低一点：30 级以后人的血量对怪的伤害还在往下走（10 级 0.99、20 级 0.91、30 级 0.89、40 级 0.87）。 */
TIER_MAX = 19;      // 绿装加到 19 档（装等 40）
ZONE_LIST.push('zhuolu');
const DG4_KEY = 'liubo';      // 望海崖通到的副本：第四个小副本「流波海墟」（34 级，帮手丑做的，14_dg4.js）
const DG5_KEY = 'tiangui';      // 断戟门通到的副本：第五个小副本（40 级，帮手寅在做）——合并时改成它在 DUNGEON 里的键名；没有这个键时门是「还封着」

/* —— 涿鹿之野的妖物（19 种变种 + 3 只精英 + 马腹唤来的小的） —— */
Object.assign(MOB, {
  // 败军坡 30–31：打扫战场的
  kuju:     { n: '枯骨猲狙', art: ['dy', 'heju', 1.15], hp: 2300, dmg: 125, iv: 1.4, spd: 150, r: 13, aggro: 150 },      // 啃死人骨头长大的猲狙
  zhuisuan: { n: '啄尸酸与', art: ['dy', 'suanyu', 1.15], hp: 2200, dmg: 112, iv: 2, spd: 135, r: 12, aggro: 180, ranged: 300, proj: 'arrow' },
  yejuru:   { n: '夜行狙如', art: ['dy', 'juru', 1.15], hp: 2000, dmg: 118, iv: 1.2, spd: 150, r: 11, aggro: 150 },      // 小、快、脆
  // 断戟沟 31–32：没走的残兵
  shuzao:   { n: '戍卒凿齿', art: ['dy', 'zaochi', 1.2], hp: 3100, dmg: 140, iv: 1.7, spd: 135, r: 14, aggro: 150, abil: [{ k: 'pbaoe', n: '盾撞', r: 95, wind: 1.3, dmg: 280, cd: 12, first: 5 }] },
  toujufu:  { n: '投石举父', art: ['dy', 'jufu', 1.15], hp: 2400, dmg: 118, iv: 2, spd: 130, r: 13, aggro: 180, ranged: 320, proj: 'arrow' },
  jiaxing:  { n: '披甲狌狌', art: ['dy', 'xingxing', 1.15], hp: 2900, dmg: 135, iv: 1.5, spd: 140, r: 14, aggro: 150, abil: [{ k: 'frenzy', at: .4 }] },
  // 鼓阵原 32–34：当年摆阵的地方
  chebing:  { n: '战车并封', art: ['dy', 'bingfeng', 1.3], hp: 3300, dmg: 150, iv: 1.9, spd: 135, r: 17, aggro: 150, abil: [{ k: 'line', n: '冲阵', wind: 1.2, len: 260, w: 48, dmg: 330, cd: 10, first: 3.5 }] },      // 两个头的并封，背上还拖着车辕
  haozhu:   { n: '号角诸犍', art: ['dy', 'zhujian', 1.2], hp: 3100, dmg: 145, iv: 1.7, spd: 140, r: 15, aggro: 150, abil: [{ k: 'cone', n: '长号', range: 150, half: .9, wind: 1.3, dmg: 320, cd: 10, first: 4 }] },
  mingdi:   { n: '鸣镝鸣蛇', art: ['dy', 'mingshe', 1.15], hp: 2400, dmg: 115, iv: 2, spd: 130, r: 13, aggro: 180, ranged: 320, proj: 'arrow' },
  // 东海崖 33–35：崖下的海里爬上来的
  yaling:   { n: '崖下陵鱼', art: ['dy', 'lingyu', 1.15], hp: 2400, dmg: 115, iv: 2, spd: 130, r: 13, aggro: 180, ranged: 310, proj: 'ice' },
  leibie:   { n: '吐雷珠蟞', art: ['dy', 'zhubie', 1.15], hp: 2500, dmg: 63, iv: 2, spd: 125, r: 13, aggro: 180, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '雷珠', eff: 'bolt', cast: 2.2, dmg: 340, cd: 5.6, first: 1.2, intr: 1 }] },      // 读条，打断它
  langge:   { n: '浪头鮯鮯', art: ['dy', 'geyu', 1.2], hp: 2900, dmg: 140, iv: 1.7, spd: 135, r: 14, aggro: 150, abil: [{ k: 'pbaoe', n: '拍浪', r: 100, wind: 1.3, dmg: 280, cd: 12, first: 5 }] },
  // 万人冢 35–37：埋死人的土丘
  zhongqi:  { n: '冢上鬿雀', art: ['dy', 'qique', 1.2], hp: 3200, dmg: 150, iv: 1.6, spd: 140, r: 15, aggro: 150, abil: [{ k: 'cone', n: '啄尸', range: 140, half: .9, wind: 1.2, dmg: 310, cd: 10, first: 4 }, { k: 'frenzy', at: .4 }] },
  zhongyu:  { n: '冢蜮', art: ['dy', 'yu', 1.2], hp: 2500, dmg: 63, iv: 2, spd: 125, r: 12, aggro: 180, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '含沙', eff: 'bolt', cast: 2.2, dmg: 340, cd: 5.6, first: 1.2, intr: 1 }] },
  hanfei:   { n: '旱魃肥遗', art: ['dy', 'feiyi', 1.2], hp: 2800, dmg: 140, iv: 1.4, spd: 145, r: 13, aggro: 155, burst: { r: 64, delay: 1.1, dmg: 250 } },      // 死后留一团旱火
  cihao:    { n: '刺鬃豪彘', art: ['dy', 'haozhi', 1.2], hp: 3300, dmg: 150, iv: 1.7, spd: 140, r: 16, aggro: 150, abil: [{ k: 'pbaoe', n: '炸鬃', r: 100, wind: 1.3, dmg: 300, cd: 12, first: 5 }] },
  // 兵主旧垒 37–39：蚩尤的旧营
  silou:    { n: '四角土蝼', art: ['dy', 'tulou', 1.2], hp: 3400, dmg: 155, iv: 1.6, spd: 145, r: 16, aggro: 155, abil: [{ k: 'line', n: '顶冲', wind: 1.2, len: 270, w: 48, dmg: 320, cd: 10, first: 3 }] },
  chimeng:  { n: '赤鬣孟槐', art: ['dy', 'menghuai', 1.2], hp: 3000, dmg: 150, iv: 1.4, spd: 145, r: 14, aggro: 155, abil: [{ k: 'frenzy', at: .4 }] },
  jiajiao:  { n: '披甲狡', art: ['dy', 'jiao', 1.15], hp: 3300, dmg: 150, iv: 1.6, spd: 145, r: 15, aggro: 150, abil: [{ k: 'cone', n: '甩角', range: 140, half: .9, wind: 1.3, dmg: 310, cd: 10, first: 4 }] },
  kuhe:     { n: '小猲狙', art: ['dy', 'heju', .9], hp: 800, dmg: 60, iv: 1.3, spd: 160, r: 10, aggro: 160 },      // 啼虎唤来的（只在它身边有）
  /* —— 精英：三只的招式种类互不重样 ——
     戍魁 = 直线冲撞 + 点人脚下的圈（一次两个）；洪彘 = 身边一圈 + 能打断的回血读条 + 残血发狂；啼虎 = 面前扇形 + 召小怪 */
  e_shukui: { n: '戍魁', elite: 1, drop: 'b_shukui', art: ['dy', 'zaochi', 2.3], hp: 12500, dmg: 180, iv: 1.7, spd: 130, r: 22, aggro: 180,      // 凿齿的头儿：一手大盾一手长戈，守着古战场正中的将台
    abil: [{ k: 'line', n: '盾冲', wind: 1.3, len: 300, w: 60, dmg: 460, cd: 9, first: 3 },                                                 // 大盾顶在前面，沿一条直线撞过去
      { k: 'circleT', n: '投戈', cnt: 2, self: 1, r: 58, delay: 1.4, dmg: 380, cd: 9, first: 6 }] },                                       // 往后一仰，两支短戈扎在你脚下和旁边
  e_heyu:   { n: '洪彘', elite: 1, drop: 'b_heyu', art: ['dy', 'heyu', 1.75], hp: 13500, dmg: 185, iv: 1.8, spd: 120, r: 24, aggro: 180,       // 合窳：人面彘身，「见则天下大水」，趴在东海崖上啃死人
    abil: [{ k: 'pbaoe', n: '践踏', r: 130, wind: 1.5, dmg: 450, cd: 10, first: 4 },                                                     // 前蹄抬起，往地上一跺，身边一圈
      { k: 'cast', n: '啖尸', eff: 'heal', cast: 2.8, pct: .12, cd: 12, first: 8, intr: 1 },                                              // 低头啃地上的尸骨回血（自己血少于七成才啃）；打断它
      { k: 'frenzy', at: .3 }] },                                                                                                       // 血到三成发狂，出手快一半
  e_mafu:   { n: '啼虎', elite: 1, drop: 'b_mafu', art: ['dy', 'mafu', 1.8], hp: 13000, dmg: 185, iv: 1.6, spd: 140, r: 23, aggro: 180,       // 马腹：人面虎身，「其音如婴儿，是食人」，蹲在万人冢后头
    abil: [{ k: 'cone', n: '扑噬', range: 170, half: 1, wind: 1.3, dmg: 450, cd: 8, first: 4 },                                           // 伏身、两只前爪往面前一扑一撕
      { k: 'summon', at: [.5], mob: 'kuhe', cnt: 2, n: '婴啼', hpK: 1 }] },                                                            // 血到一半，学婴儿哭，引来两只小猲狙
});

/* —— 涿鹿之野：两个阵营共用一张，营地分在西南、东南。从南往北越走越难；东边是临海的断崖 —— */
ZONES.zhuolu = {
  id: 'zhuolu', n: '涿鹿之野', lv: [30, 40], w: 3400, h: 2600, camp: { seal: [-1300, 900], star: [1300, 900] }, scene: 'zhuolu',
  areas: [
    { id: 'warW', n: '败军坡', mobs: ['kuju', 'zhuisuan', 'yejuru'], lv: [30, 31], x: -700, y: 760, r: 330, packs: 8, size: [1, 1] },
    { id: 'warE', n: '败军坡', mobs: ['kuju', 'zhuisuan', 'yejuru'], lv: [30, 31], x: 600, y: 760, r: 330, packs: 8, size: [1, 1] },
    { id: 'trench', n: '断戟沟', mobs: ['shuzao', 'toujufu', 'jiaxing'], lv: [31, 32], x: -40, y: 420, r: 330, packs: 8, size: [1, 1] },
    { id: 'drum', n: '鼓阵原', mobs: ['chebing', 'haozhu', 'mingdi'], lv: [32, 34], x: -900, y: 120, r: 380, packs: 10, size: [1, 1] },
    { id: 'coast', n: '东海崖', mobs: ['yaling', 'leibie', 'langge'], lv: [33, 35], x: 880, y: 80, r: 370, packs: 10, size: [1, 1] },      // 珠蟞会读条，一窝只放一只
    { id: 'mound', n: '万人冢', mobs: ['zhongqi', 'zhongyu', 'hanfei', 'cihao'], lv: [35, 37], x: -640, y: -680, r: 380, packs: 11, size: [1, 1] },
    { id: 'fort', n: '兵主旧垒', mobs: ['silou', 'chimeng', 'jiajiao'], lv: [37, 39], x: 620, y: -720, r: 400, packs: 11, size: [1, 1] },
  ],
  elites: [{ mob: 'e_shukui', lv: 32, x: 0, y: -220 }, { mob: 'e_heyu', lv: 35, x: 1360, y: -460 }, { mob: 'e_mafu', lv: 38, x: -1280, y: -1070 }],      // 离各片的怪都有两百多
  gate: [1500, 240], dg: DG4_KEY, doorN: '望海崖',      // 东边断崖上往下的石阶：流波海墟的门（走到跟前「进入」，75_zone2.js 的 fieldGate）
  gates: [{ at: [20, -940], dg: DG5_KEY, n: '断戟门', spot: 'gate5' }],      // 北边的青铜大门：第五个小副本的门（同样走到跟前「进入」；没有这个副本时「还封着」）
  spots: { gate5: [20, -940] }, spotN: {},      // 任务「断戟门」要走到的地方；大地图上的名字在下面 zhuoluGateN 里填
  relics: [[-1040, 220], [-820, -60], [-1120, 40], [-720, 190], [-940, 330], [-980, -120], [-640, 60], [-1180, 140]],      // 鼓阵原上的残旗
  relicSpr: 'flag', pick: ['shuzao', 'chebing', 'cihao'],
};
/* 大地图、牌子上门的名字：副本做好了写副本名，没做好写「还封着」（14_dg5.js 排在这个文件后面的话，75_zone4.js 换场景时会再算一遍） */
const zhuoluGateN = () => { const Z = ZONES.zhuolu; Z.gateN = Z.doorN + (DUNGEON[Z.dg] ? ' · ' + DUNGEON[Z.dg].n : '（还封着）'); Z.spotN = {}; for (const g of Z.gates) Z.spotN[g.spot] = g.n + (DUNGEON[g.dg] ? ' · ' + DUNGEON[g.dg].n : '（还封着）') }; zhuoluGateN();      // 第二道门借 spotN 在大地图上写名字
/* 营地的人（id 跟前几张图的不能重） */
NPC.seal.push({ id: 'cap4', zone: 'zhuolu', n: '统领 莱恩哈特', look: 'paladin', race: 'human', dx: 0, dy: -40 }, { id: 'shop4', zone: 'zhuolu', shop: 1, n: '随军医师 艾丝', look: 'priest', race: 'elf', dx: -90, dy: 20 }, { id: 'scout4', zone: 'zhuolu', n: '老兵 铁砧', look: 'hunter', race: 'dwarf', dx: 90, dy: 25 });
NPC.star.push({ id: 'cap4', zone: 'zhuolu', n: '将军 霍骁', look: 'warrior', race: 'zhong', dx: 0, dy: -40 }, { id: 'shop4', zone: 'zhuolu', shop: 1, n: '军医 白芨', look: 'priest', race: 'qingqiu', dx: -90, dy: 20 }, { id: 'scout4', zone: 'zhuolu', n: '旗手 夸铁', look: 'hunter', race: 'kuafu', dx: 90, dy: 25 });

/* —— 装备：绿装再加五档（15–19 档，装等 32、34、36、38、40，给 31–40 级用），两件绿饰品，三件精英蓝装，一把精英任务的蓝武器 —— */
{
  const add = (o, a) => { for (const k in a) o[k].push(...a[k]) };
  add(TIER_N, { cloth: ['绛纱', '玄黄', '云雷', '夔纹', '太初'], leather: ['犀革', '赤犀', '夔革', '龙鳞', '太初'], plate: ['青铜', '赤铜', '兵主', '龙骨', '太初'] });
  add(WPN_N, { staff: ['青铜杖', '赤铜杖', '雷纹杖', '夔骨杖', '太初杖'], bow: ['青铜弓', '赤铜弓', '雷纹弓', '夔筋弓', '太初弓'], dagger: ['青铜匕', '赤铜匕', '雷纹匕', '夔牙匕', '太初匕'], sword: ['青铜剑', '赤铜剑', '兵主剑', '夔骨剑', '太初剑'], mace: ['青铜槌', '赤铜槌', '雷纹槌', '夔骨槌', '太初槌'] });
  const RING_N = ['青铜戒', '赤铜戒', '雷纹戒', '夔纹戒', '太初戒'];
  for (let t = 15; t < 20; t++) {
    const il = (t + 1) * 2;
    for (const at in TIER_N) for (const s in PIECE_N[at]) addItem({ id: 'g_' + at + '_' + s + '_' + t, n: TIER_N[at][t] + PIECE_N[at][s], slot: s, at, q: 1, il, tier: t });
    for (const wt in WPN_N) addItem({ id: 'g_' + wt + '_' + t, n: WPN_N[wt][t], slot: 'weapon', wt, q: 1, il, tier: t });
    addItem({ id: 'g_ring_' + t, n: RING_N[t - 15], slot: 'ring', q: 1, il });
  }
  addItem({ id: 'g_trk_7', n: '残旗铜铃', slot: 'trinket', q: 1, il: 34, crit: 4.4 }); addItem({ id: 'g_trk_8', n: '兵主虎符', slot: 'trinket', q: 1, il: 39, crit: 5 });
  addItem({ id: 'b_shukui', n: '戍魁的盾钉', slot: 'ring', q: 2, il: 34, d: '从那面大盾上起下来的一颗铜钉，磨成了一圈。' });
  addItem({ id: 'b_heyu', n: '洪彘的獠牙', slot: 'trinket', q: 2, il: 37, crit: 5.4, d: '牙根上还沾着海水的咸味。' });
  addItem({ id: 'b_mafu', n: '啼虎的铜铃', slot: 'trinket', q: 2, il: 40, crit: 6, d: '它脖子上挂的，摇起来像小孩在哭。' });
  for (const [wt, n] of [['staff', '洪彘骨杖'], ['bow', '洪彘筋弓'], ['dagger', '洪彘双牙'], ['sword', '洪彘獠刃'], ['mace', '洪彘首槌']]) addItem({ id: 'b_z9_' + wt, n, slot: 'weapon', wt, q: 2, il: 36 });
}

/* —— 涿鹿之野的任务（14 个，z1–z14；z8 是进流波海墟打倒鲲。第五个小副本做好以后自动多一个 z15「打倒它的最后一个首领」） —— */
QUEST.push(
  { id: 'z1', zone: 'zhuolu', n: '涿鹿之野', npc: 'cap4', lv: 30, obj: { k: 'talk' }, rew: { xp: 6000, gold: 90, pot: 5 }, s: '这片野地当年打过一场大仗，地底下埋着的兵器和骨头都被星骸唤醒了。先领几瓶药水。', t: '黄帝和蚩尤在这儿打过仗，满地都是那时候的兵器。星骸一落，死了几千年的东西都站起来了。先领几瓶药水。' },
  { id: 'z2', zone: 'zhuolu', n: '败军坡', npc: 'cap4', lv: 30, pre: 'z1', obj: { k: 'kill', mobs: ['kuju', 'zhuisuan', 'yejuru'], n: 10, at: 'war' }, rew: { xp: 17000, gold: 130, slot: 'hands', t: 15 }, s: '营地外面的坡上，猲狙和酸与在啃死人骨头，啃饱了就来咬活人。清掉十只。', t: '营地外头的坡上，猲狙和酸与在啃死人骨头，啃饱了就来咬活人。清掉十只。' },
  { id: 'z3', zone: 'zhuolu', n: '断戟沟', npc: 'cap4', lv: 31, pre: 'z2', obj: { k: 'kill', mobs: ['shuzao', 'toujufu', 'jiaxing'], n: 10, at: 'trench' }, rew: { xp: 19000, gold: 140, slot: 'legs', t: 15 }, s: '沟里还守着一群当年没走的凿齿，举盾就要撞人；举父躲在后面扔石头。清掉十只。', t: '沟里还守着一群当年没走的凿齿，举盾就要撞人；举父躲在后面扔石头。清掉十只。' },
  { id: 'z4', zone: 'zhuolu', n: '戍魁', npc: 'scout4', lv: 32, pre: 'z3', obj: { k: 'elite', mob: 'e_shukui', at: 'e_shukui' }, rew: { xp: 24000, gold: 260, trk: 'g_trk_7' }, s: '战场正中那座将台上站着凿齿的头儿，我们叫它戍魁。大盾一顶是要直着撞过来；往后一仰，就是两支短戈扎下来，脚下起圈就走开。', t: '战场正中那座将台上站着凿齿的头儿，都叫它戍魁。大盾一顶是要直着撞过来；往后一仰，就是两支短戈扎下来，脚下起圈就走开。' },
  { id: 'z5', zone: 'zhuolu', n: '鼓阵原', npc: 'cap4', lv: 32, pre: 'z3', obj: { k: 'kill', mobs: ['chebing', 'haozhu', 'mingdi'], n: 12, at: 'drum' }, rew: { xp: 22000, gold: 160, slot: 'chest', t: 16 }, s: '西边那片平地当年摆过阵，战鼓还立着。并封拖着破车辕冲阵，诸犍一吹号就是一片。清掉十二只。', t: '西边那片平地当年摆过阵，战鼓还立着。并封拖着破车辕冲阵，诸犍一吹号就是一片。清掉十二只。' },
  { id: 'z6', zone: 'zhuolu', n: '残旗', npc: 'shop4', lv: 33, pre: 'z5', obj: { k: 'relic', n: 6, at: 'drum', item: '残旗', u: '面', spr: 'flag' }, rew: { xp: 23000, gold: 170, slot: 'head', t: 16 }, s: '鼓阵原上插着当年的军旗，星骸一照，旗子上的字又亮了。拔六面回来，我想看看上面写的是谁的名号。', t: '鼓阵原上插着当年的军旗，星骸一照，旗子上的字又亮了。拔六面回来，看看是哪一路的兵。' },
  { id: 'z7', zone: 'zhuolu', n: '东海崖', npc: 'cap4', lv: 33, pre: 'z5', obj: { k: 'kill', mobs: ['yaling', 'leibie', 'langge'], n: 12, at: 'coast' }, rew: { xp: 24000, gold: 180, slot: 'feet', t: 16 }, s: '东边的断崖底下就是东海，海里的东西顺着崖爬上来了。珠蟞吐雷珠要读条，打断它。清掉十二只。', t: '东边的断崖底下就是东海，海里的东西顺着崖爬上来了。珠蟞吐雷珠要读条，打断它。清掉十二只。' },
  { id: 'z8', zone: 'zhuolu', n: '鲲', npc: 'cap4', lv: 34, pre: 'z7', obj: { k: 'boss', mob: 'kun', at: 'gate' }, rew: { xp: 20000, gold: 420, slot: 'chest', t: 17 }, s: '望海崖底下的海里塌了一座山，叫流波山，最大的几块星骸沉到了归墟，一头鲲守着。五个人一起从崖上下去，把它打倒。', t: '望海崖底下的海里塌了一座流波山，星骸沉进了归墟，被一头鲲守着。五个人一起下去，把它打倒，星骸就是咱们的。' },
  { id: 'z9', zone: 'zhuolu', n: '洪彘', npc: 'scout4', lv: 35, pre: 'z7', obj: { k: 'elite', mob: 'e_heyu', at: 'e_heyu' }, rew: { xp: 28000, gold: 300, bw: 'b_z9_' }, s: '东海崖北头趴着一只人脸猪身的合窳，叫洪彘。它一抬蹄子就离远点；低头啃骨头是在回血，打断它；血少了会发疯。', t: '东海崖北头趴着一只人脸猪身的合窳，叫洪彘。它一抬蹄子就离远点；低头啃骨头是在回血，打断它；血少了会发疯。它的骨头和牙是好材料。' },
  { id: 'z10', zone: 'zhuolu', n: '骨灰', npc: 'shop4', lv: 35, pre: 'z7', obj: { k: 'collect', mobs: ['zhongqi', 'zhongyu', 'hanfei', 'cihao'], n: 8, p: .55, item: '骨灰', u: '包' }, rew: { xp: 26000, gold: 190, slot: 'ring', t: 17 }, s: '万人冢里的东西身上都沾着骨灰，那灰吸了星骸，能镇邪。带八包回来。', t: '万人冢里的东西身上都沾着骨灰，那灰吸了星骸，一包顶十包。带八包回来。' },
  { id: 'z11', zone: 'zhuolu', n: '万人冢', npc: 'cap4', lv: 36, pre: 'z10', obj: { k: 'kill', mobs: ['zhongqi', 'zhongyu', 'hanfei', 'cihao'], n: 14, at: 'mound' }, rew: { xp: 29000, gold: 200, slot: 'legs', t: 18 }, s: '西北那片土丘全是埋人的冢，冢上的东西越聚越多。旱魃肥遗死了会留一团火，别踩。清掉十四只。', t: '西北那片土丘全是埋人的冢，冢上的东西越聚越多。旱魃肥遗死了会留一团火，别踩。清掉十四只。' },
  { id: 'z12', zone: 'zhuolu', n: '兵主旧垒', npc: 'cap4', lv: 37, pre: 'z11', obj: { k: 'kill', mobs: ['silou', 'chimeng', 'jiajiao'], n: 14, at: 'fort' }, rew: { xp: 31000, gold: 220, slot: 'chest', t: 18 }, s: '东北是蚩尤当年的营垒，土蝼和狡占了那儿，挡着去断戟门的路。土蝼低头就是要撞，往旁边让。清掉十四只。', t: '东北是蚩尤当年的营垒，土蝼和狡占了那儿，挡着去断戟门的路。土蝼低头就是要撞，往旁边让。清掉十四只。' },
  { id: 'z13', zone: 'zhuolu', n: '啼虎', npc: 'scout4', lv: 38, pre: 'z11', obj: { k: 'elite', mob: 'e_mafu', at: 'e_mafu' }, rew: { xp: 33000, gold: 340, trk: 'g_trk_8' }, s: '万人冢后头蹲着一只人脸老虎，叫起来像小孩哭，叫啼虎。它一伏身就是往面前扑；听见哭声别慌，那是在叫帮手。', t: '万人冢后头蹲着一只人脸老虎，叫起来像小孩哭，叫啼虎。它一伏身就是往面前扑；听见哭声别慌，那是在叫帮手。' },
  { id: 'z14', zone: 'zhuolu', n: '断戟门', npc: 'cap4', lv: 38, pre: 'z12', obj: { k: 'reach', at: 'gate5', spr: 'zgate', txt: '找到北边的断戟门', done: '找到了断戟门　回去告诉营地' }, rew: { xp: 28000, gold: 260, slot: 'head', t: 19 }, s: '旧垒后面有一道青铜大门，门口插满了断戟。星骸的气是从门缝里出来的。去看看。', t: '旧垒后面有一道青铜大门，门口插满了断戟。星骸的气是从门缝里出来的。去看看。' },
);
/* 第五个小副本做好以后（DUNGEON 里有 DG5_KEY），自动加一个「进去打倒最后一个首领」的任务（14_dg5.js 要排在这个文件前面） */
if (DUNGEON[DG5_KEY]) { const S = DUNGEON[DG5_KEY].stages.filter(s => s.boss).pop(); if (S) QUEST.push({ id: 'z15', zone: 'zhuolu', n: MOB[S.boss].n.split(' · ').pop(), npc: 'cap4', lv: DUNGEON[DG5_KEY].lv, pre: 'z14', obj: { k: 'boss', mob: S.boss, at: 'gate5' }, rew: { xp: 0, gold: 500, slot: 'chest', t: 19 }, s: '断戟门后面就是星骸最后落脚的地方。五个人一起进去，把守着它的东西打倒。', t: '断戟门后面就是星骸最后落脚的地方。五个人一起进去，把守着它的东西打倒，星骸就是咱们的。' }) }
/* —— 三只精英的攻击动作（甲配的；16_anim.js 排在这个文件前面，所以写在这儿）：戍魁拿戈捅、举盾冲、扔短戈；洪彘咬、人立践踏、低头啃尸骨；啼虎扑一爪、伏身扑撕、学婴儿哭 —— */
if (typeof anSet === 'function') {
  anSet('e_shukui', { atk: '戈刺', 盾冲: '盾冲', 投戈: '投戈' });
  anSet('e_heyu', { atk: '扑咬', 践踏: '砸地', 啖尸: '啃食' });
  anSet('e_mafu', { atk: '爪击', 扑噬: '横扫', 婴啼: '嗥叫' });
}
