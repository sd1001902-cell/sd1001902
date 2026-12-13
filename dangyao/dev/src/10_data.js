/* ================= 数据（土豆兄弟式）：属性 / 契兽 / 灵物 / 羁绊 / 人物 / 化身 / 妖物 / 凶兽 / 五座山 / 功绩 ================= */
const ELS = { fire: { n: '火', c: '#c8452d' }, thunder: { n: '雷', c: '#4a6fc0' }, poison: { n: '毒', c: '#4f8f4a' }, wind: { n: '风', c: '#3f9a98' }, ice: { n: '冰', c: '#5a9ac8' }, earth: { n: '土', c: '#9a7a3a' }, odd: { n: '奇', c: '#8a5a9a' } };
const FORMS = { proj: { n: '弹道', st: 'she' }, orbit: { n: '环绕', st: 'wu' }, summon: { n: '召唤', st: 'yu' }, zone: { n: '领域', st: 'fa' } };
const EL_KEYS = ['fire', 'thunder', 'poison', 'wind', 'ice', 'earth', 'odd'], FORM_KEYS = ['proj', 'orbit', 'summon', 'zone'];
const TIERS = ['凡', '灵', '仙', '神'], TIER_C = ['#8a8474', '#3f7ab0', '#8a4ab0', '#c8452d'];
const WPRICE = [20, 44, 90, 180];

/* 十六项属性。pct=百分比。武/射/法/驭 四系：环绕吃武力、弹道吃射术、领域吃法力、召唤吃驭兽 */
const STATS = {
  mhp: { n: '生命', d: '生命上限' }, regen: { n: '回血', d: '每 4 点每秒回 1 点血' }, leech: { n: '吸血', pct: 1, d: '打中妖物时有这么大几率回 2 点血' },
  dmg: { n: '伤害', pct: 1, d: '所有伤害' }, wu: { n: '武力', d: '环绕契兽的伤害' }, she: { n: '射术', d: '弹道契兽的伤害' }, fa: { n: '法力', d: '领域契兽的伤害' }, yu: { n: '驭兽', d: '召唤契兽的伤害' },
  aspd: { n: '攻速', pct: 1, d: '出招更勤' }, crit: { n: '暴击', pct: 1, d: '暴击两倍伤害' }, range: { n: '范围', pct: 1, d: '招式范围' },
  armor: { n: '护甲', d: '每点少挨约 6% 的伤' }, dodge: { n: '闪避', pct: 1, d: '躲开攻击的几率（最多 60%）' }, spd: { n: '脚力', pct: 1, d: '跑得更快' },
  luck: { n: '幸运', d: '集市和升级更容易出好货，更容易掉桃' }, harvest: { n: '收获', d: '每波打完白拿这么多魂玉，并且越拿越多' },
};
const S_KEYS = Object.keys(STATS);
/* 升级四选一：每项属性四档 */
const UPS = { mhp: [10, 18, 26, 36], regen: [2, 3, 4, 5], leech: [1, 2, 3, 4], dmg: [5, 8, 12, 16], wu: [2, 4, 6, 8], she: [2, 4, 6, 8], fa: [2, 4, 6, 8], yu: [2, 4, 6, 8], aspd: [5, 10, 15, 20], crit: [3, 5, 7, 9], range: [5, 8, 12, 16], armor: [1, 2, 3, 4], dodge: [3, 6, 9, 12], spd: [3, 6, 9, 12], luck: [5, 10, 15, 20], harvest: [5, 8, 10, 12] };

/* 契兽 28 只：六属性 × 四形态 + 四只异兽。数组是 凡/灵/仙/神 四阶的数。base 基础伤害，sc 吃对应四系属性的系数。神阶即觉醒形态。 */
const WEAPONS = {
  // —— 火 ——
  fenghuang: { n: '凤凰', el: 'fire', form: 'proj', d: '朝最近的妖物连射火羽，点燃它们', base: [10, 15, 22, 34], sc: .8, cd: [1, .92, .85, .75], num: [1, 1, 2, 3], pierce: [1, 1, 2, 2], evo: { n: '涅槃火凤', d: '火羽命中就炸开' }, src: '丹穴之山有鸟焉，其状如鸡，五采而文，名曰凤皇。' },
  jinwu: { n: '金乌', el: 'fire', form: 'orbit', d: '三足乌绕着你飞，灼烧碰到的妖物', base: [8, 12, 17, 25], sc: .7, num: [2, 2, 3, 4], rad: [48, 50, 54, 58], evo: { n: '十日并出', d: '金乌分内外两圈，隔几秒喷出一圈日焰' }, src: '汤谷上有扶桑，十日所浴……皆载于乌。' },
  huodou: { n: '祸斗', el: 'fire', form: 'summon', d: '火犬来回扑咬，咬到就炸一小片', base: [16, 23, 34, 53], sc: 1.38, num: [1, 1, 2, 2], cd: [1, .9, .8, .7], evo: { n: '祸斗·食火', d: '火犬跑过留下火路，咬一口炸一大片' }, src: '厌火国兽，身黑色，火出其口中。' },
  zhulong: { n: '烛龙', el: 'fire', form: 'zone', d: '烛龙睁眼，把妖物最密的地方照成一片灼地', base: [5, 8, 12, 17], sc: .32, cd: [4.2, 3.9, 3.5, 3], num: [1, 1, 2, 2], rad: [40, 44, 48, 54], dur: [3, 3.2, 3.4, 4], evo: { n: '烛龙·永昼', d: '灼地大一圈、烧得更久' }, src: '钟山之神，名曰烛阴，视为昼，瞑为夜，吹为冬，呼为夏。' },
  // —— 雷 ——
  leishen: { n: '雷神', el: 'thunder', form: 'proj', d: '鼓腹成雷，雷链在妖物之间弹射', base: [10, 15, 22, 32], sc: .92, cd: [1.25, 1.15, 1.05, .9], bounce: [2, 3, 5, 7], num: [1, 1, 1, 2], evo: { n: '雷神·震', d: '雷链每跳一下都炸开一圈，越跳越不减' }, src: '雷泽中有雷神，龙身而人头，鼓其腹则雷。' },
  yingzhao: { n: '英招', el: 'thunder', form: 'orbit', d: '英招踏雷绕行，隔几秒放出一圈雷震', base: [9, 14, 19, 27], sc: .79, num: [1, 1, 2, 2], rad: [60, 62, 66, 70], cd: [5, 4.6, 4.2, 3.6], evo: { n: '英招·巡天', d: '雷震又快又大，震到的妖物眩晕' }, src: '槐江之山，神英招司之，其状马身而人面，虎文而鸟翼，徇于四海。' },
  yinglong: { n: '应龙', el: 'thunder', form: 'summon', d: '应龙穿过妖群，沿路降下雷电', base: [32, 45, 66, 100], sc: 2.12, cd: [5, 4.6, 4.2, 3.6], num: [1, 1, 1, 2], evo: { n: '应龙·行雨', d: '应龙盘旋不去，绕着你一圈圈巡游降雷' }, src: '应龙处南极，杀蚩尤与夸父……旱而为应龙之状，乃得大雨。' },
  jimeng: { n: '计蒙', el: 'thunder', form: 'zone', d: '头顶一片雷云，落雷劈打云下的妖物', base: [11, 15, 22, 32], sc: .7, cd: [.75, .68, .6, .5], num: [1, 1, 2, 3], rad: [78, 84, 92, 102], evo: { n: '计蒙·暴雨', d: '雷云大一圈，落雷加倍，云下妖物走不快' }, src: '光山，神计蒙处之，其状人身而龙首，出入必有飘风暴雨。' },
  // —— 毒 ——
  qinyuan: { n: '钦原', el: 'poison', form: 'proj', d: '毒蜂针追着妖物螫，一针叠一层毒', base: [6, 8, 12, 17], sc: .57, cd: [.85, .8, .72, .62], num: [2, 3, 4, 5], evo: { n: '钦原·万蜂', d: '蜂针翻倍还能穿透，毒叠得更高' }, src: '昆仑之丘有鸟焉，其状如蜂，大如鸳鸯，名曰钦原，蠚鸟兽则死，蠚木则枯。' },
  bashe: { n: '巴蛇', el: 'poison', form: 'orbit', d: '巴蛇绕着你游走，缠住碰到的妖物让它中毒', base: [10, 14, 20, 30], sc: .7, num: [6, 7, 9, 11], rad: [44, 46, 50, 54], evo: { n: '巴蛇·吞象', d: '蛇身更长，一口吞掉残血的小妖，吞了还回血' }, src: '巴蛇食象，三岁而出其骨。' },
  zhen: { n: '鸩', el: 'poison', form: 'summon', d: '鸩鸟俯冲啄击，落点留下一滩毒', base: [8, 12, 16, 24], sc: .9, num: [1, 1, 2, 2], cd: [1.7, 1.6, 1.45, 1.25], evo: { n: '鸩·千羽', d: '俯冲快一倍，毒潭更大更久' }, src: '女几之山，其鸟多白鷮，多翟，多鸩。' },
  qizhong: { n: '跂踵', el: 'poison', form: 'zone', d: '周身一圈瘟气，染疫的妖物死后疫气炸开', base: [3, 4, 7, 9], sc: .27, rad: [54, 60, 68, 78], evo: { n: '跂踵·大疫', d: '瘟气铺开一大片，染疫的妖物走不快' }, src: '复州之山有鸟焉，其状如鸮，而一足彘尾，其名曰跂踵，见则其国大疫。' },
  // —— 风 ——
  feilian: { n: '飞廉', el: 'wind', form: 'proj', d: '风刃穿过妖群再飞回来，一路吹退', base: [13, 17, 25, 37], sc: 1.03, cd: [1.6, 1.5, 1.4, 1.2], num: [1, 1, 2, 3], evo: { n: '飞廉·八风', d: '风刃朝八方齐发，更大更远' }, src: '飞廉，神禽，能致风气。' },
  luan: { n: '鸾鸟', el: 'wind', form: 'orbit', d: '鸾羽绕着你飞旋，割伤并弹开妖物', base: [9, 13, 17, 25], sc: .68, num: [3, 3, 4, 5], rad: [68, 70, 74, 80], evo: { n: '鸾鸟·羽岚', d: '内外两圈羽刃反着转，一张一缩' }, src: '女床之山有鸟焉，其状如翟而五采文，名曰鸾鸟，见则天下安宁。' },
  dafeng: { n: '大风', el: 'wind', form: 'summon', d: '巨鸟大风横扫而过，把一路的妖物卷走', base: [20, 29, 42, 62], sc: 1.4, cd: [4.4, 4, 3.6, 3.2], num: [1, 1, 1, 2], evo: { n: '大风·垂天', d: '去了又回，来回扫两趟，更宽更狠' }, src: '尧使羿……缴大风于青丘之泽。' },
  yuqiang: { n: '禺强', el: 'wind', form: 'zone', d: '卷起龙卷风，把妖物吸到一处绞杀', base: [6, 8, 12, 16], sc: .34, cd: [5.2, 4.8, 4.4, 3.8], num: [1, 1, 1, 2], rad: [56, 60, 66, 74], dur: [3.5, 3.7, 4, 4.5], evo: { n: '禺强·飓', d: '一道巨大的龙卷风常驻身边，自己找妖物' }, src: '北方禺强，人面鸟身，珥两青蛇，践两青蛇。' },
  // —— 冰 ——
  bingyi: { n: '冰夷', el: 'ice', form: 'proj', d: '射出一排冰锥，穿过三只妖物，冻得它们走不动', base: [15, 22, 32, 46], sc: 1.1, cd: [1.05, .95, .85, .75], num: [1, 2, 2, 3], evo: { n: '冰夷·渊', d: '冰锥打中后裂成三片碎冰' }, src: '从极之渊，深三百仞，维冰夷恒都焉。冰夷人面，乘两龙。' },
  xuanniao: { n: '玄鸟', el: 'ice', form: 'orbit', d: '玄鸟衔霜绕飞，碰到的妖物结霜变慢', base: [10, 15, 21, 31], sc: .88, num: [2, 2, 3, 4], rad: [54, 56, 60, 64], evo: { n: '玄鸟·霜降', d: '隔几秒炸开一圈寒气，把近处的妖物冻住' }, src: '北海之内，有山名曰幽都之山，黑水出焉。其上有玄鸟、玄蛇、玄豹、玄虎。' },
  tianwu: { n: '天吴', el: 'ice', form: 'summon', d: '水伯天吴扑进妖群，溅起一片冰水', base: [14, 22, 32, 50], sc: 1.35, num: [1, 1, 1, 2], cd: [1.5, 1.4, 1.25, 1.1], evo: { n: '天吴·八首', d: '扑一下冻住一大片' }, src: '朝阳之谷，神曰天吴，是为水伯。其为兽也，八首人面，八足八尾，背青黄。' },
  xuanming: { n: '玄冥', el: 'ice', form: 'zone', d: '在妖物最密处降下一片霜域，里面的妖物寸步难行', base: [5, 7, 10, 15], sc: .35, cd: [4.5, 4.2, 3.8, 3.3], num: [1, 1, 2, 2], rad: [46, 50, 56, 62], dur: [3.5, 3.7, 4, 4.5], evo: { n: '玄冥·大寒', d: '霜域落下的一瞬把里面的妖物全冻住' }, src: '北方之极，其帝颛顼，其神玄冥。' },
  // —— 土 ——
  zheng: { n: '狰', el: 'earth', form: 'proj', d: '抛出巨石砸向妖物，砸到的一小片都被震晕', base: [18, 25, 38, 58], sc: 1.25, cd: [1.5, 1.4, 1.3, 1.15], num: [1, 1, 1, 2], evo: { n: '狰·击石', d: '巨石落地后碎成四块再弹开' }, src: '章莪之山有兽焉，其状如赤豹，五尾一角，其音如击石，其名曰狰。' },
  luwu: { n: '陆吾', el: 'earth', form: 'orbit', d: '九条虎尾横扫身前一大片，把妖物抽飞', base: [18, 26, 38, 58], sc: 1.35, cd: [1.1, 1, .9, .8], rad: [62, 66, 72, 80], evo: { n: '陆吾·九部', d: '九尾扫满一整圈' }, src: '昆仑之丘，神陆吾司之。其神状虎身而九尾，人面而虎爪。' },
  kaiming: { n: '开明兽', el: 'earth', form: 'summon', d: '开明兽撞进妖群，撞到的妖物被震晕', base: [18, 27, 40, 61], sc: 1.46, num: [1, 1, 1, 2], cd: [1.6, 1.5, 1.35, 1.2], evo: { n: '开明兽·九首', d: '每撞一下再震出一圈' }, src: '昆仑南渊深三百仞。开明兽身大类虎而九首，皆人面，东向立昆仑上。' },
  xuanwu: { n: '玄武', el: 'earth', form: 'zone', d: '脚下大地隔几秒一震，震伤并震晕周围的妖物', base: [16, 23, 33, 51], sc: 1.26, cd: [2.6, 2.4, 2.2, 1.9], rad: [70, 76, 84, 96], evo: { n: '玄武·镇岳', d: '震得更远，并且护甲 +5' }, src: '北方七宿，其形龟蛇，曰玄武。' },
  // —— 异兽：各吃一项别的属性 ——
  dangkang: { n: '当康', el: 'odd', form: 'summon', d: '当康满场跑着拱妖物，顺路把魂玉叼回来。伤害吃幸运', base: [14, 20, 29, 43], sc: 0, num: [1, 1, 1, 2], cd: [1, .9, .8, .7], evo: { n: '当康·大穰', d: '它拱死的妖物多掉一颗魂玉' }, src: '钦山有兽焉，其状如豚而有牙，其名曰当康，其鸣自叫，见则天下大穰。' },
  chenghuang: { n: '乘黄', el: 'odd', form: 'orbit', d: '乘黄绕着你奔跑冲撞。伤害吃生命上限', base: [9, 13, 18, 26], sc: 0, num: [1, 1, 2, 2], rad: [52, 54, 58, 62], evo: { n: '乘黄·千岁', d: '每撞死十只妖物回 2 点血' }, src: '白民之国有乘黄，其状如狐，其背上有角，乘之寿二千岁。' },
  zouwu: { n: '驺吾', el: 'odd', form: 'proj', d: '驺吾的影子朝妖物最密的方向冲出去，撞穿一路妖物。伤害吃脚力', base: [16, 23, 33, 48], sc: 0, cd: [1.4, 1.25, 1.1, .95], num: [1, 1, 1, 1], evo: { n: '驺吾·千里', d: '冲得更远更宽，冲过的路上留一道风' }, src: '林氏国有珍兽，大若虎，五采毕具，尾长于身，名曰驺吾，乘之日行千里。' },
  baize: { n: '白泽', el: 'odd', form: 'zone', d: '白泽通万物之情：它看着的妖物，挨谁的打都更疼', base: [5, 7, 9, 14], sc: .29, rad: [80, 88, 96, 110], vuln: [.15, .2, .25, .33], evo: { n: '白泽·精怪图', d: '被看着的妖物还会变慢' }, src: '帝巡狩，东至海，登桓山，于海滨得白泽神兽，能言，达于万物之情。' },
};
const W_KEYS = Object.keys(WEAPONS);
const W_START = W_KEYS.filter(k => ['fire', 'thunder', 'poison', 'wind'].includes(WEAPONS[k].el));   // 开局就有的十六只

/* 灵物：t 阶(0-3) p 价 m 属性增减 fx 特效 max 最多带几件 ic [图形, 颜色] */
const ITEMS = {
  zhuyu: { n: '祝余', t: 0, p: 20, m: { mhp: 12 }, ic: ['grass', '#3f8f6b'], src: '食之不饥。' },
  danmu: { n: '丹木果', t: 0, p: 20, m: { regen: 3 }, ic: ['fruit', '#c8452d'], src: '其味如饴，食之不饥。' },
  dishi: { n: '砥石', t: 0, p: 22, m: { wu: 2 }, ic: ['stone', '#8a8474'] },
  zhenshi: { n: '箴石', t: 0, p: 22, m: { she: 2 }, ic: ['stone', '#e4dcc8'] },
  dansha: { n: '丹砂', t: 0, p: 22, m: { fa: 2 }, ic: ['stone', '#c8452d'] },
  shouling: { n: '驯兽铃', t: 0, p: 22, m: { yu: 2 }, ic: ['orb', '#d9a514'] },
  qinghuo: { n: '青雘', t: 0, p: 22, m: { aspd: 5 }, ic: ['stone', '#2f6f8f'] },
  wenjing: { n: '文茎', t: 0, p: 22, m: { crit: 3 }, ic: ['fruit', '#8a4ab0'] },
  guijia: { n: '旋龟甲', t: 0, p: 22, m: { armor: 1 }, ic: ['shell', '#31443a'], src: '佩之不聋。' },
  xingmao: { n: '狌狌毛', t: 0, p: 20, m: { spd: 4 }, ic: ['feather', '#6a4a36'], src: '食之善走。' },
  migu: { n: '迷榖', t: 0, p: 20, m: { range: 6 }, ic: ['tree', '#1c1915'], src: '佩之不迷。' },
  guanyu: { n: '灌灌羽', t: 0, p: 20, m: { dodge: 4 }, ic: ['feather', '#e4dcc8'], src: '佩之不惑。' },
  jiaguo: { n: '嘉果', t: 0, p: 18, m: { luck: 8 }, ic: ['fruit', '#d9a514'] },
  huangguan: { n: '黄雚', t: 0, p: 18, m: { harvest: 5 }, ic: ['grass', '#d9a514'] },
  pincao: { n: '薲草', t: 0, p: 22, m: { dmg: 4 }, ic: ['grass', '#5a8a3a'], src: '食之已劳。' },
  chilin: { n: '赤鱬鳞', t: 0, p: 22, m: { leech: 2 }, ic: ['shell', '#c8452d'], src: '食之不疥。' },
  mangcao: { n: '莽草', t: 0, p: 20, m: { dmg: 8, mhp: -8 }, ic: ['grass', '#8a4ab0'], src: '可以毒鱼。' },
  xipi: { n: '犀渠皮', t: 0, p: 20, m: { armor: 2, spd: -4 }, ic: ['hide', '#3a3630'] },
  yugao: { n: '玉膏', t: 1, p: 46, m: { dmg: 9 }, ic: ['jade', '#f4ecd9'], src: '黄帝是食是飨。' },
  jinyu: { n: '瑾瑜', t: 1, p: 46, m: { armor: 3 }, ic: ['jade', '#7ab08a'], src: '君子服之，以御不祥。' },
  shatang: { n: '沙棠', t: 1, p: 44, m: { spd: 8, dodge: 3 }, ic: ['fruit', '#e0603a'], src: '食之使人不溺。' },
  diwu: { n: '帝屋', t: 1, p: 44, m: { mhp: 25 }, ic: ['tree', '#8a2a18'], src: '可以御凶。' },
  lushupi: { n: '鹿蜀皮', t: 1, p: 46, m: { mhp: 15, regen: 2 }, ic: ['hide', '#8a5a2c'], src: '佩之宜子孙。' },
  hujiao: { n: '虎蛟牙', t: 1, p: 44, m: { wu: 5, she: -2 }, ic: ['fang', '#e4dcc8'] },
  danghu: { n: '当扈羽', t: 1, p: 44, m: { she: 5, wu: -2 }, ic: ['feather', '#d9a514'] },
  minyu: { n: '鴖羽', t: 1, p: 44, m: { fa: 5, armor: -1 }, ic: ['feather', '#3f9a98'], src: '可以御火。' },
  ershuwei: { n: '耳鼠尾', t: 1, p: 44, m: { yu: 5, spd: -3 }, ic: ['hide', '#8a7a66'], src: '可以御百毒。' },
  wenyao: { n: '文鳐翼', t: 1, p: 46, m: { aspd: 10, dmg: -4 }, ic: ['feather', '#2f6f8f'], src: '食之已狂。' },
  tiangou: { n: '天狗牙', t: 1, p: 46, m: { crit: 6, aspd: -3 }, ic: ['fang', '#3a3630'], src: '可以御凶。' },
  huanmu: { n: '讙目', t: 1, p: 44, m: { range: 12, mhp: -8 }, ic: ['orb', '#d9a514'] },
  leimao: { n: '类毛', t: 1, p: 42, m: { luck: 15, harvest: 3 }, ic: ['hide', '#7a5a3c'], src: '食者不妒。' },
  sanzugui: { n: '三足龟', t: 1, p: 46, m: { leech: 4 }, ic: ['shell', '#4f8f4a'], src: '食者无大疾。' },
  cishi: { n: '磁石', t: 1, p: 40, m: {}, fx: '拾取范围 +80%', ic: ['stone', '#1c1915'] },
  tiaocao: { n: '条草', t: 1, p: 42, m: { harvest: 10, dmg: -3 }, ic: ['grass', '#c8a030'] },
  chjiao: { n: '乘黄角', t: 2, p: 88, m: { mhp: 40, spd: -5 }, ic: ['fang', '#d9a514'] },
  jwqiu: { n: '九尾裘', t: 2, p: 88, m: { dodge: 10, armor: -2 }, ic: ['hide', '#efe6d3'], src: '食者不蛊。' },
  kuigu: { n: '夔皮鼓', t: 2, p: 92, m: { aspd: 15, range: 8, armor: -2 }, ic: ['drum', '#b3392b'], src: '声闻五百里，以威天下。' },
  langgan: { n: '琅玕', t: 2, p: 92, m: { crit: 10, dmg: 5, mhp: -15 }, ic: ['jade', '#3f9a98'] },
  baijin: { n: '白金', t: 2, p: 90, m: { wu: 8, she: 8, fa: -4, yu: -4 }, ic: ['stone', '#f4f0e4'] },
  xirang: { n: '息壤', t: 2, p: 90, m: { fa: 8, yu: 8, wu: -4, she: -4 }, ic: ['stone', '#7a5a2c'], src: '鲧窃帝之息壤以堙洪水。' },
  feiyidan: { n: '肥遗胆', t: 2, p: 92, m: { dmg: 18, regen: -4 }, ic: ['orb', '#4f8f4a'] },
  ehuo: { n: '讹火', t: 2, p: 95, m: {}, fx: '妖物死时有两成几率炸开', ic: ['orb', '#e0752d'], src: '见则其邑有讹火。' },
  jwshi: { n: '精卫石', t: 2, p: 95, m: {}, fx: '每 2.5 秒往妖物最密处砸一块石头', ic: ['stone', '#5a4a3a'], src: '常衔西山之木石，以堙于东海。' },
  haoci: { n: '豪彘刺', t: 2, p: 90, m: { armor: 2 }, fx: '挨打时把伤害弹给周围的妖物', ic: ['fang', '#efe6d3'] },
  shicao: { n: '蓍草', t: 2, p: 85, m: { luck: 30 }, fx: '每次进集市白送一次刷新', ic: ['grass', '#efe6d3'] },
  qingniao: { n: '青鸟', t: 2, p: 90, m: { harvest: 15 }, fx: '每 5 秒把全场的魂玉叼回来', ic: ['bird', '#2f6f8f'], src: '三青鸟，为西王母取食。' },
  busi: { n: '不死药', t: 3, p: 170, m: {}, fx: '倒下时原地复活一次', max: 1, ic: ['orb', '#f4ecd9'], src: '开明东有巫彭……皆操不死之药以距之。' },
  jianmu: { n: '建木', t: 3, p: 150, m: { wu: 6, she: 6, fa: 6, yu: 6, mhp: 20 }, ic: ['tree', '#3f8f6b'], src: '众帝所自上下。' },
  ditaiqi: { n: '帝台棋', t: 3, p: 140, m: {}, fx: '每波开始随机三项属性各 +2', ic: ['jade', '#d9a514'], src: '帝台之棋，五色而文。' },
  zhulongmu: { n: '烛龙目', t: 3, p: 160, m: { dmg: 25, aspd: 10, mhp: -30 }, ic: ['orb', '#c8452d'] },
  yinglonglin: { n: '应龙鳞', t: 3, p: 150, m: { armor: 6, mhp: 30, spd: -8 }, ic: ['shell', '#d9a514'] },
  fusang: { n: '扶桑枝', t: 3, p: 155, m: { aspd: 25, crit: 8 }, ic: ['tree', '#e0752d'], src: '汤谷上有扶桑，十日所浴。' },
  pantao: { n: '西王母桃', t: 3, p: 150, m: { regen: 8, leech: 5, mhp: 30 }, ic: ['fruit', '#e0607a'] },
  kunlunyu: { n: '昆仑玉', t: 3, p: 180, m: {}, fx: '多带一只契兽', max: 1, ic: ['jade', '#bfe0ee'], src: '昆仑之虚，方八百里，高万仞。' },
};
const I_KEYS = Object.keys(ITEMS);

/* 羁绊：同属性或同形态凑 2 / 4 / 6 只 */
const SYN = {
  fire: { n: '燎原', d: ['灼烧伤害 +30%', '烧着的妖物死后炸开', '炸得更大，灼烧再 +50%'] },
  thunder: { n: '天罚', d: ['雷击暴击率 +10%', '每 3 秒天雷劈 3 只妖物', '天雷劈 8 只，劈中眩晕'] },
  poison: { n: '瘟疫', d: ['毒多叠 3 层', '中毒的妖物死后把毒传给周围', '中毒的妖物多受 30% 伤害'] },
  wind: { n: '扶摇', d: ['脚力 +10%', '每 4 秒周身起一阵风', '吹退加倍，妖物撞上擂台边受伤'] },
  ice: { n: '凝霜', d: ['减速更狠', '变慢或冻住的妖物多受 25% 伤害', '变慢或冻住的妖物死后碎冰四溅'] },
  earth: { n: '厚土', d: ['护甲 +3', '挨打时把周围的妖物震开', '每 20 点生命上限，伤害 +1%'] },
  odd: { n: '异兽', d: ['幸运 +20', '收获 +12', '武力、射术、法力、驭兽各 +6'] },
  proj: { n: '连珠', d: ['弹道穿透 +1', '弹道多发 1 枚', '再多 1 枚，弹道暴击率 +15%'] },
  orbit: { n: '护体', d: ['环绕转得快 25%', '受到的伤害 -15%', '环绕范围 +30%，受伤再 -15%'] },
  summon: { n: '兽潮', d: ['召唤伤害 +20%', '召唤物多 1 只', '召唤物再多 1 只'] },
  zone: { n: '天地', d: ['领域范围 +15%', '领域里的妖物减速 30%', '领域持续时间 +50%'] },
};
const SYN_KEYS = Object.keys(SYN);

/* 人物 12 个：m 是开局属性增减，pro/con 是长短板（写给人看的），start 是可选的起手契兽 */
const HEROES = {
  houyi: { n: '后羿', t: '射日者', hp: 100, spd: 150, m: { she: 5, wu: -4 }, pro: ['射术 +5', '弹道契兽穿透 +1'], con: ['武力 -4'], start: ['fenghuang', 'feilian', 'qinyuan', 'leishen'], lore: '尧之时十日并出，羿射九日，杀六害。' },
  xingtian: { n: '刑天', t: '无首战神', hp: 135, spd: 142, m: { wu: 5, she: -6 }, pro: ['生命 135', '武力 +5', '血越少伤害越高（最多 +50%）'], con: ['射术 -6'], start: ['jinwu', 'luan', 'bashe', 'yingzhao'], lore: '刑天与帝争神，帝断其首，乃以乳为目，以脐为口，操干戚以舞。' },
  kuafu: { n: '夸父', t: '逐日巨人', hp: 110, spd: 150, m: { spd: 25, armor: -3 }, pro: ['脚力 +25%', '每 1% 脚力，伤害 +0.5%'], con: ['护甲 -3'], start: ['luan', 'feilian', 'jinwu', 'huodou'], lore: '夸父与日逐走，入日，渴，欲得饮，饮于河渭。' },
  shennong: { n: '神农', t: '尝百草者', hp: 110, spd: 148, m: { regen: 5, leech: 3, dmg: -10 }, pro: ['回血 +5，吸血 +3%', '毒属性伤害 +30%'], con: ['伤害 -10%'], start: ['qizhong', 'qinyuan', 'bashe', 'zhen'], lore: '神农以赭鞭鞭百草，尽知其平毒寒温之性。' },
  nvba: { n: '女魃', t: '旱神', hp: 75, spd: 150, m: { fa: 5 }, pro: ['法力 +5', '火属性伤害 +30%'], con: ['生命只有 75'], start: ['zhulong', 'jinwu', 'fenghuang', 'huodou'], lore: '有人衣青衣，名曰黄帝女魃，所居不雨。', unlock: '通关青丘' },
  jingwei: { n: '精卫', t: '填海之鸟', hp: 85, spd: 156, m: { yu: 5 }, pro: ['驭兽 +5', '召唤物多 1 只'], con: ['生命只有 85', '不是召唤的契兽伤害 -30%'], start: ['zhen', 'huodou', 'yinglong', 'dafeng'], lore: '炎帝之少女，游于东海，溺而不返，故为精卫，常衔西山之木石，以堙于东海。', unlock: '通关邽山' },
  dayu: { n: '大禹', t: '治水者', hp: 130, spd: 150, m: { armor: 4, spd: -8 }, pro: ['生命 130，护甲 +4', '冰属性伤害 +30%'], con: ['脚力 -8%'], start: ['bingyi', 'xuanniao', 'tianwu', 'xuanming'], lore: '禹治洪水，通轘辕山，化为熊。', unlock: '通关钩吾' },
  change: { n: '嫦娥', t: '奔月者', hp: 70, spd: 154, m: { dodge: 20, luck: 20 }, pro: ['闪避 +20%，上限提到 75%', '幸运 +20'], con: ['生命只有 70'], start: ['feilian', 'luan', 'qinyuan', 'jimeng'], lore: '羿请不死之药于西王母，姮娥窃以奔月。', unlock: '通关东海' },
  huangdi: { n: '黄帝', t: '轩辕', hp: 100, spd: 150, m: {}, slots: 8, priceMul: 1.1, pro: ['能带 8 只契兽', '开局多送一只随机契兽'], con: ['集市所有东西贵一成'], start: ['yinglong', 'leishen', 'jinwu', 'feilian'], lore: '黄帝乃令应龙攻之冀州之野。', unlock: '通关不周' },
  xiwangmu: { n: '西王母', t: '司天之厉', hp: 95, spd: 150, m: { crit: 12, aspd: -12 }, pro: ['暴击 +12%', '暴击伤害从两倍提到 2.6 倍'], con: ['攻速 -12%'], start: ['leishen', 'fenghuang', 'jimeng', 'yingzhao'], lore: '西王母其状如人，豹尾虎齿而善啸，蓬发戴胜，是司天之厉及五残。', unlock: '一局里把暴击堆到 30%' },
  nvwa: { n: '女娲', t: '补天者', hp: 90, spd: 148, m: { dmg: -15 }, pro: ['每过一波，生命上限 +10', '每波一次，本该倒下时改为回四成血'], con: ['伤害 -15%'], start: ['zhulong', 'qizhong', 'jimeng', 'yuqiang'], lore: '女娲炼五色石以补苍天，断鳌足以立四极。', unlock: '在「凶」难度通关任意一座山' },
  rushou: { n: '蓐收', t: '金神', hp: 80, spd: 150, m: { wu: -2, she: -2, fa: -2, yu: -2, harvest: 8 }, pro: ['魂玉有两成几率多掉一颗', '集市刷新半价', '收获 +8'], con: ['生命只有 80', '武力、射术、法力、驭兽各 -2'], start: ['qinyuan', 'huodou', 'luan', 'zhulong'], lore: '泑山，神蓐收居之。其上多婴短之玉，其阳多瑾瑜之玉。', unlock: '集市里一次攒到 300 魂玉' },
};
const H_KEYS = Object.keys(HEROES);
const H_START = ['houyi', 'xingtian', 'kuafu', 'shennong'];
/* 本命兵器：人物自己出手，是输出的核心。阶位跟着等级走：1 级凡、5 级灵、10 级仙、15 级神（觉醒）；每升一级伤害再 +3%。
   算一个形态（带属性的也算一个属性）凑羁绊。base 四阶基础伤害，sc 吃对应四系属性的系数。 */
const SIG_LV = [1, 5, 10, 15], SIG_GROW = .03;
const SIGS = {
  houyi: { n: '彤弓', form: 'proj', el: 'phys', d: '朝最近的妖物连射，一箭穿两只', base: [22, 29, 37, 48], sc: 1.94, cd: [.6, .56, .52, .46], num: [1, 2, 2, 3], evo: { n: '射日', d: '每第四轮射出一支贯日箭，穿透一切，一路炸开' } },
  xingtian: { n: '干戚', form: 'orbit', el: 'phys', d: '抡斧横劈身前一大片，把妖物劈退', base: [13, 17, 22, 29], sc: .86, cd: [.85, .8, .75, .68], rad: [62, 68, 74, 84], evo: { n: '舞干戚', d: '横劈变成整圈横扫；每第三下举盾一震，震晕周围' } },
  kuafu: { n: '逐日', form: 'zone', el: 'fire', d: '跑过的地方留下灼热脚印；每隔几秒顿足一震', base: [5, 7, 9, 12], sc: .32, cd: [2.6, 2.4, 2.2, 1.8], rad: [56, 62, 68, 78], evo: { n: '弃杖成林', d: '脚印更大更久，顿足处燃起一片火林' } },
  shennong: { n: '赭鞭', form: 'proj', el: 'poison', d: '赭鞭抽出一条线，抽到的妖物中毒', base: [30, 39, 51, 66], sc: 2.91, cd: [.75, .7, .66, .6], rad: [130, 142, 156, 180], evo: { n: '百草', d: '一鞭两响，第二鞭斜着再抽一道，毒叠得更高' } },
  nvba: { n: '赤地', form: 'zone', el: 'fire', d: '周身一圈旱气灼烧靠近的妖物；每隔几秒往妖物最密处掷一团旱火', base: [7, 9, 12, 15], sc: .51, cd: [3, 2.7, 2.4, 2], rad: [58, 66, 74, 88], evo: { n: '赤地千里', d: '旱气铺得更远，旱火落处留下一片焦土' } },
  jingwei: { n: '衔石', form: 'summon', el: 'earth', d: '唤来小鸟衔石往妖物头上砸，砸一片', base: [23, 30, 39, 51], sc: 1.81, cd: [1.15, 1.08, 1, .9], num: [2, 3, 3, 4], evo: { n: '填海', d: '每隔几秒落下一块巨石，砸晕一大片' } },
  dayu: { n: '疏浚', form: 'zone', el: 'ice', d: '一耒掘开水渠，水浪冲向妖物最密处，冲退并冻慢', base: [13, 18, 23, 31], sc: .54, cd: [1.3, 1.2, 1.1, 1], rad: [46, 50, 54, 60], evo: { n: '定九州', d: '三道水浪齐发' } },
  change: { n: '月轮', form: 'orbit', el: 'ice', d: '月轮绕身飞旋，碰到的妖物变慢；每隔几秒落下一道月华，冻住一片', base: [19, 25, 32, 42], sc: 1.51, cd: [4.2, 3.9, 3.6, 3], num: [1, 2, 2, 3], rad: [54, 56, 60, 66], evo: { n: '广寒', d: '月华更大、冻得更久' } },
  huangdi: { n: '轩辕剑', form: 'proj', el: 'phys', d: '飞剑直刺妖物最密处，穿阵而过再飞回', base: [15, 18, 25, 32], sc: .78, cd: [1.1, 1.04, .98, .9], num: [1, 1, 2, 3], evo: { n: '万剑归宗', d: '飞剑折返的地方炸开一片剑气' } },
  xiwangmu: { n: '厉爪', form: 'orbit', el: 'phys', d: '虎爪三连，撕向最近的妖物；暴击时迸出一圈爪风', base: [34, 44, 58, 75], sc: 3.45, cd: [.95, .9, .85, .78], rad: [60, 64, 68, 76], evo: { n: '司天之厉', d: '每隔几秒一声长啸，震晕周围，被啸到的妖物多挨三成打' } },
  nvwa: { n: '五色石', form: 'zone', el: 'phys', d: '五色石轮番砸向妖物最密处：赤烧、黄晕、青毒、白冻、玄破甲', base: [21, 27, 36, 46], sc: 1.41, cd: [1.3, 1.22, 1.14, 1.02], rad: [34, 38, 42, 50], evo: { n: '补天', d: '每第三次五石齐落' } },
  rushou: { n: '金钺', form: 'proj', el: 'phys', d: '掷出金钺，飞一圈回到手里；它砍死的妖物有两成半多掉一颗魂玉', base: [31, 40, 53, 69], sc: 2.98, cd: [1.3, 1.22, 1.14, 1.02], num: [1, 1, 2, 2], evo: { n: '金神', d: '三柄金钺齐出，砍死的妖物有一半多掉一颗' } },
};
for (const h in SIGS) HEROES[h].sig = SIGS[h];
/* 本命兵器升阶二选一：5、10、15 级各挑一条，同一个人物能打出几种路子。m 是改动：
   dmg 伤害加成；cd 出手间隔的倍率；rad 范围的倍率；num 多几发；pierce 多穿几只；crit / cmul 本命兵器自己的暴击率、暴击倍数；
   burn 点燃、frz 冻住的几率、stun 砸晕的几率、vul 让妖物多挨打、exec 斩杀线；lh 斩杀回血的几率；kboom 斩杀后炸开（数是伤害倍率）；
   beast 契兽伤害加成；a 直接加属性；f 各人物自己的开关（在 41_weapons.js 里用） */
const SIG_UP = {
  houyi: [
    [{ n: '连珠', d: '多射两支箭', m: { num: 2 } }, { n: '重矢', d: '箭伤害 +30%，多穿两只', m: { dmg: .3, pierce: 2 } }],
    [{ n: '火矢', d: '箭射中的妖物烧起来，烧得不轻', m: { burn: .75 } }, { n: '破甲', d: '被箭射中的妖物，三秒内多挨两成打（契兽打的也算）', m: { vul: .2 } }],
    [{ n: '九日', d: '贯日箭从每四轮一支，改成每两轮一支', m: { f: 'sun2' } }, { n: '追风', d: '出手快三成', m: { cd: .75 } }]],
  xingtian: [
    [{ n: '开山', d: '横劈的范围 +25%，伤害 +10%', m: { rad: 1.25, dmg: .1 } }, { n: '连斩', d: '出手快近三成', m: { cd: .78 } }],
    [{ n: '死战', d: '血越少伤害越高，上限从 +50% 提到 +100%；满血时也 +10%', m: { f: 'rage2', dmg: .1 } }, { n: '饮血', d: '干戚每斩一只妖物，一成几率回 1 点血', m: { lh: .1 } }],
    [{ n: '盾震', d: '举盾一震从每三下一次改成每两下一次，震得更狠', m: { f: 'slam2' } }, { n: '不屈', d: '生命上限 +40，护甲 +4', m: { a: { mhp: 40, armor: 4 } } }]],
  kuafu: [
    [{ n: '疾行', d: '脚力 +12%，脚印伤害 +40%', m: { a: { spd: 12 }, f: 'foot' } }, { n: '顿足', d: '顿足震得更大、更勤', m: { rad: 1.25, cd: .8 } }],
    [{ n: '燎原', d: '被本命兵器烧死、震死的妖物炸开一团火，能一路连着炸', m: { kboom: 2 } }, { n: '追日', d: '跑动的时候，本命兵器伤害 +35%', m: { f: 'chase' } }],
    [{ n: '邓林', d: '火林更大，烧得更久', m: { f: 'forest' } }, { n: '饮河', d: '回血 +6，吸血 +3%', m: { a: { regen: 6, leech: 3 } } }]],
  shennong: [
    [{ n: '长鞭', d: '鞭子更长、更宽', m: { rad: 1.25, f: 'wide' } }, { n: '快鞭', d: '出手快四成', m: { cd: .72 } }],
    [{ n: '剧毒', d: '鞭上的毒伤害 +60%', m: { f: 'venom' } }, { n: '药性', d: '被鞭到的妖物，三秒内多挨两成半打（契兽打的也算）', m: { vul: .25 } }],
    [{ n: '瘟', d: '被本命兵器抽死、毒死的妖物炸开一团毒雾', m: { kboom: .5 } }, { n: '三响', d: '再多抽一鞭，一共三鞭', m: { f: 'whip3' } }]],
  nvba: [
    [{ n: '旱气', d: '周身的旱气铺得更远', m: { rad: 1.25 } }, { n: '旱火', d: '旱火掷得快四成', m: { cd: .7 } }],
    [{ n: '焚风', d: '旱气里的妖物慢三成', m: { f: 'wither' } }, { n: '烈日', d: '灼烧伤害 +50%，契兽点的火也算', m: { f: 'blaze' } }],
    [{ n: '千里', d: '焦土更大，留得更久', m: { f: 'pool' } }, { n: '双火', d: '每次掷两团旱火', m: { f: 'fb2' } }]],
  jingwei: [
    [{ n: '群鸟', d: '多一只衔石的小鸟', m: { num: 1 } }, { n: '巨石', d: '石头伤害 +30%，砸得更大片', m: { dmg: .3, f: 'bigstone' } }],
    [{ n: '碎石', d: '石头砸中，有两成半几率砸晕', m: { stun: .25 } }, { n: '衔木', d: '小鸟砸得勤近三成', m: { cd: .78 } }],
    [{ n: '填海', d: '巨石来得快一倍', m: { f: 'big2' } }, { n: '百鸟', d: '契兽伤害 +25%', m: { beast: .25 } }]],
  dayu: [
    [{ n: '阔渠', d: '水浪宽三成', m: { rad: 1.3 } }, { n: '急流', d: '出手快近三成', m: { cd: .78 } }],
    [{ n: '寒潮', d: '水浪冲过的妖物，三成几率冻住', m: { frz: .3 } }, { n: '怒涛', d: '水浪伤害 +30%，冲得更远', m: { dmg: .3, f: 'far' } }],
    [{ n: '九州', d: '三道水浪变成五道', m: { f: 'wave5' } }, { n: '息壤', d: '护甲 +5，生命上限 +30', m: { a: { armor: 5, mhp: 30 } } }]],
  change: [
    [{ n: '双轮', d: '多一轮月，本命兵器伤害 +10%', m: { num: 1, dmg: .1 } }, { n: '清辉', d: '月华落得快六成', m: { cd: .62 } }],
    [{ n: '霜刃', d: '本命兵器伤害 +25%，它自己的暴击率 +10%', m: { dmg: .25, crit: .1 } }, { n: '玉兔', d: '闪避 +12%，幸运 +25，生命上限 +15', m: { a: { dodge: 12, luck: 25, mhp: 15 } } }],
    [{ n: '广寒', d: '被月轮、月华打到的妖物，三秒内多挨三成打（契兽打的也算）', m: { vul: .3 } }, { n: '蟾宫', d: '月轮转得更远、更快', m: { rad: 1.3, f: 'spin' } }]],
  huangdi: [
    [{ n: '双剑', d: '多一把飞剑', m: { num: 1 } }, { n: '重剑', d: '飞剑伤害 +35%', m: { dmg: .35 } }],
    [{ n: '号令', d: '契兽伤害 +25%', m: { beast: .25 } }, { n: '剑气', d: '飞剑自己的暴击率 +15%，暴击再多打半倍', m: { crit: .15, cmul: .5 } }],
    [{ n: '归宗', d: '折返处的剑气更大，伤害翻倍', m: { f: 'turn2' } }, { n: '指南', d: '出手快四成', m: { cd: .72 } }]],
  xiwangmu: [
    [{ n: '虎齿', d: '厉爪自己的暴击率 +18%，爪击的范围 +10%', m: { crit: .18, rad: 1.1 } }, { n: '豹尾', d: '爪击的范围 +25%', m: { rad: 1.25 } }],
    [{ n: '五残', d: '血不到三成半的小妖，一爪撕碎', m: { exec: .35 } }, { n: '蓬发', d: '出手快近三成', m: { cd: .78 } }],
    [{ n: '天厉', d: '长啸来得快一倍，啸得更远', m: { f: 'roar2' } }, { n: '戴胜', d: '厉爪暴击再多打 0.6 倍', m: { cmul: .6 } }]],
  nvwa: [
    [{ n: '炼石', d: '五色石伤害 +30%', m: { dmg: .3 } }, { n: '抟土', d: '出手快近三成', m: { cd: .78 } }],
    [{ n: '大石', d: '石头砸得更大片', m: { rad: 1.3 } }, { n: '造人', d: '契兽伤害 +25%', m: { beast: .25 } }],
    [{ n: '补天', d: '五石齐落从每三次一回，改成每两次一回', m: { f: 'all2' } }, { n: '立极', d: '生命上限 +40，回血 +5', m: { a: { mhp: 40, regen: 5 } } }]],
  rushou: [
    [{ n: '双钺', d: '多掷一柄金钺', m: { num: 1 } }, { n: '重钺', d: '金钺伤害 +35%', m: { dmg: .35 } }],
    [{ n: '瑾瑜', d: '收获 +12，幸运 +15', m: { a: { harvest: 12, luck: 15 } } }, { n: '金气', d: '被金钺砍中的妖物，三秒内多挨两成打（契兽打的也算）', m: { vul: .2 } }],
    [{ n: '金神', d: '金钺更大，飞得更远', m: { f: 'bigaxe' } }, { n: '秋杀', d: '血不到三成的小妖，一钺砍死', m: { exec: .3 } }]],
};

/* 词条：从第三波起，不是凶兽那几波有一半几率带一条，难一点也多拿一点。无尽里每波都带。 */
const AFFIX = {
  ji: { n: '疾', d: '妖物快三成，魂玉多掉一成', spd: 1.3, drop: 1.1 },
  zhong: { n: '众', d: '妖物多四成，下手重两成', rate: 1.4, cap: 1.3, dmg: 1.2 },
  jian: { n: '坚', d: '妖物血厚五成，多得一个灵物匣', hp: 1.5, crate: 1 },
  jing: { n: '精', d: '多来一只精怪，妖物下手重两成半', elite: 1, dmg: 1.25 },
  kuang: { n: '狂', d: '妖物下手重三成，多得一笔魂玉', dmg: 1.3, gold: 1 },
  feng: { n: '丰', d: '魂玉多掉两成，妖物下手重两成', drop: 1.2, dmg: 1.2 },
};
const AF_KEYS = Object.keys(AFFIX);

/* 化身：杀够妖物攒满，按一下变身 8 秒，期间无敌 */
const AVATARS = {
  bo: { n: '驳', d: '化身独角驳马，踩过哪里哪里碎', lore: '中曲之山有兽焉，其状如马而白身黑尾，一角，虎牙爪，音如鼓音，其名曰驳，是食虎豹，可以御兵。' },
  jiuwei: { n: '九尾', d: '九条尾巴横扫一大圈，扫到的妖物被迷住走不动', unlock: '打败九尾狐', lore: '青丘之山有兽焉，其状如狐而九尾，其音如婴儿，能食人。' },
  qiongqi: { n: '穷奇', d: '朝前方连续撕咬，每杀一只多撑一会儿', unlock: '打败穷奇', lore: '邽山其上有兽焉，其状如牛，猬毛，名曰穷奇，音如獆狗，是食人。' },
  taotie: { n: '饕餮', d: '张口把周围的妖物吸过来吞掉，吞了回血', unlock: '打败饕餮', lore: '钩吾之山有兽焉，其状如羊身人面，其目在腋下，虎齿人爪，名曰狍鸮，是食人。' },
  kunpeng: { n: '鲲鹏', d: '化鹏高飞，每扇一次翅膀掀起一圈巨浪', unlock: '打败鲲鹏', lore: '北冥有鱼，其名为鲲。化而为鸟，其名为鹏，怒而飞，其翼若垂天之云。' },
  hundun: { n: '混沌', d: '身边塌成一个黑洞，全屏的妖物被吸进来碾碎', unlock: '打败混沌', lore: '天山有神焉，其状如黄囊，赤如丹火，六足四翼，浑敦无面目，是识歌舞，实为帝江也。' },
};
const A_KEYS = Object.keys(AVATARS);

/* 妖物：hp/spd/dmg 是第一座山开局的数，随时间和山头往上乘。ai 是走法。 */
const ENEMIES = {
  // 青丘
  xingxing: { n: '狌狌', hp: 9, spd: 46, dmg: 6, r: 9, xp: 1, ai: 'chase', src: '其状如禺而白耳，伏行人走，其名曰狌狌，食之善走。' },
  guanguan: { n: '灌灌', hp: 6, spd: 80, dmg: 5, r: 7, xp: 1, ai: 'weave', src: '有鸟焉，其状如鸠，其音若呵，名曰灌灌，佩之不惑。' },
  chiru: { n: '赤鱬', hp: 13, spd: 62, dmg: 7, r: 9, xp: 1, ai: 'hop', src: '其状如鱼而人面，其音如鸳鸯，食之不疥。' },
  lushu: { n: '鹿蜀', hp: 24, spd: 50, dmg: 8, r: 11, xp: 2, ai: 'charge', src: '其状如马而白首，其文如虎而赤尾，其音如谣，其名曰鹿蜀。' },
  xuangui: { n: '旋龟', hp: 70, spd: 28, dmg: 12, r: 13, xp: 4, ai: 'chase', src: '其状如龟而鸟首虺尾，其名曰旋龟，其音如判木。' },
  lei: { n: '类', hp: 17, spd: 74, dmg: 8, r: 9, xp: 2, ai: 'chase', src: '其状如狸而有髦，其名曰类，自为牝牡，食者不妒。' },
  // 邽山
  xianyang: { n: '羬羊', hp: 12, spd: 50, dmg: 7, r: 9, xp: 1, ai: 'chase', src: '其状如羊而马尾，名曰羬羊，其脂可以已腊。' },
  feiyi: { n: '肥遗', hp: 10, spd: 86, dmg: 7, r: 8, xp: 1, ai: 'weave', src: '有蛇焉，名曰肥遗，六足四翼，见则天下大旱。' },
  haozhi: { n: '豪彘', hp: 20, spd: 40, dmg: 8, r: 10, xp: 2, ai: 'shoot', src: '其状如豚而白毛，毛大如笄而黑端，名曰豪彘。' },
  tulou: { n: '土蝼', hp: 28, spd: 52, dmg: 9, r: 11, xp: 2, ai: 'charge', src: '其状如羊而四角，名曰土蝼，是食人。' },
  min: { n: '鴖', hp: 6, spd: 84, dmg: 5, r: 7, xp: 1, ai: 'weave', src: '其状如翠而赤喙，可以御火。' },
  jiao: { n: '狡', hp: 80, spd: 32, dmg: 13, r: 13, xp: 4, ai: 'chase', src: '其状如犬而豹文，其角如牛，其名曰狡，其音如吠犬。' },
  // 钩吾
  menghuai: { n: '孟槐', hp: 13, spd: 52, dmg: 7, r: 9, xp: 1, ai: 'chase', src: '其状如貆而赤豪，其音如榴榴，名曰孟槐，可以御凶。' },
  ershu: { n: '耳鼠', hp: 7, spd: 88, dmg: 5, r: 7, xp: 1, ai: 'weave', src: '其状如鼠，而菟首麋身，其音如獆犬，以其尾飞，名曰耳鼠。' },
  zhujian: { n: '诸犍', hp: 30, spd: 54, dmg: 9, r: 11, xp: 2, ai: 'charge', src: '其状如豹而长尾，人首而牛耳，一目，名曰诸犍，善咤。' },
  changshe: { n: '长蛇', hp: 18, spd: 70, dmg: 8, r: 9, xp: 2, ai: 'weave', src: '有蛇名曰长蛇，其毛如彘豪，其音如鼓柝。' },
  youyan: { n: '幽鴳', hp: 14, spd: 82, dmg: 16, r: 9, xp: 2, ai: 'bomb', src: '其状如禺而文身，善笑，见人则卧，名曰幽鴳。' },
  nafu: { n: '那父', hp: 90, spd: 32, dmg: 13, r: 14, xp: 4, ai: 'chase', src: '其状如牛而白尾，其音如訆，名曰那父。' },
  // 东海
  heluo: { n: '何罗鱼', hp: 26, spd: 48, dmg: 8, r: 11, xp: 2, ai: 'chase', split: 'heluo_s', src: '一首而十身，其音如吠犬，食之已痈。' },
  heluo_s: { n: '何罗鱼仔', hp: 6, spd: 84, dmg: 5, r: 6, xp: 1, ai: 'weave', hide: 1 },
  zhubie: { n: '珠蟞鱼', hp: 20, spd: 40, dmg: 8, r: 10, xp: 2, ai: 'shoot', src: '其状如肺而有目，六足有珠，其味酸甘，食之无疠。' },
  zhuru: { n: '朱獳', hp: 15, spd: 86, dmg: 8, r: 9, xp: 2, ai: 'chase', src: '其状如狐而鱼翼，其名曰朱獳，其鸣自訆，见则其国有恐。' },
  heyu: { n: '合窳', hp: 95, spd: 32, dmg: 14, r: 14, xp: 4, ai: 'chase', src: '其状如彘而人面，黄身而赤尾，其名曰合窳，其音如婴儿。' },
  luoyu: { n: '蠃鱼', hp: 7, spd: 88, dmg: 5, r: 7, xp: 1, ai: 'weave', src: '鱼身而鸟翼，音如鸳鸯，见则其邑大水。' },
  qiuyu: { n: '犰狳', hp: 30, spd: 50, dmg: 9, r: 11, xp: 2, ai: 'charge', src: '其状如菟而鸟喙，鸱目蛇尾，见人则眠，名曰犰狳。' },
  // 不周
  zaochi: { n: '凿齿', hp: 100, spd: 34, dmg: 13, r: 13, xp: 4, ai: 'chase', src: '凿齿，齿长三尺，其状如凿，下彻颔下，而持戈盾。' },
  mafu: { n: '马腹', hp: 14, spd: 68, dmg: 9, r: 10, xp: 2, ai: 'chase', src: '其状如人面虎身，其音如婴儿，是食人。' },
  mingshe: { n: '鸣蛇', hp: 20, spd: 44, dmg: 9, r: 9, xp: 2, ai: 'shoot', src: '其状如蛇而四翼，其音如磬，见则其邑大旱。' },
  fuzhu: { n: '夫诸', hp: 32, spd: 54, dmg: 9, r: 11, xp: 2, ai: 'charge', src: '其状如白鹿而四角，名曰夫诸，见则其邑大水。' },
  jiaochong: { n: '骄虫', hp: 7, spd: 90, dmg: 5, r: 7, xp: 1, ai: 'weave', src: '有神焉，其状如人而二首，名曰骄虫，是为螫虫，实惟蜂蜜之庐。' },
  juru: { n: '狙如', hp: 15, spd: 84, dmg: 17, r: 9, xp: 2, ai: 'bomb', src: '其状如鼣鼠，白耳白喙，名曰狙如，见则其国有大兵。' },
};

/* 凶兽（首领）。hp 是基数，按时间点和难度再乘。pats 是招式表。 */
const BOSSES = {
  gudiao: { n: '蛊雕', hp: 900, spd: 62, dmg: 14, r: 26, pats: [['dash', {}], ['fan', { n: 5, spread: .9, v: 2 }], ['dash', {}], ['summon', { type: 'guanguan', n: 8 }]], src: '其状如雕而有角，其音如婴儿之音，是食人。' },
  bifang: { n: '毕方', hp: 2600, spd: 58, dmg: 16, r: 28, pats: [['fan', { n: 7, spread: 1.3, v: 2, kind: 'fire' }], ['trail', { kind: 'fire' }], ['ring', { n: 14, v: 2, kind: 'fire' }], ['dash', {}]], src: '其状如鹤，一足，赤文青质而白喙，名曰毕方，见则其邑有讹火。' },
  jiuweihu: { n: '九尾狐', hp: 6500, spd: 66, dmg: 18, r: 30, final: 1, pats: [['dash', { n: 2 }], ['fan', { n: 9, spread: 1.6, v: 2, kind: 'fox' }], ['clone', {}], ['ring', { n: 18, v: 3, kind: 'fox' }], ['slam', { n: 4, r: 52 }]], src: '青丘之山有兽焉，其状如狐而九尾，其音如婴儿，能食人；食者不蛊。' },
  zhuyan: { n: '朱厌', hp: 1200, spd: 64, dmg: 15, r: 26, pats: [['leap', {}], ['slam', { n: 3, r: 48 }], ['summon', { type: 'xianyang', n: 10 }], ['leap', {}]], src: '其状如猿，而白首赤足，名曰朱厌，见则大兵。' },
  taowu: { n: '梼杌', hp: 3400, spd: 52, dmg: 19, r: 34, pats: [['dash', { n: 2 }], ['slam', { n: 5, r: 50 }], ['ring', { n: 16, v: 2 }], ['dash', {}]], src: '西方荒中有兽焉，其状如虎而犬毛，长二尺，人面虎足，猪口牙，尾长一丈八尺，搅乱荒中，名梼杌。' },
  qiongqiB: { n: '穷奇', hp: 8200, spd: 70, dmg: 20, r: 32, final: 1, pats: [['dash', { n: 3 }], ['fan', { n: 7, spread: 1.1, v: 3 }], ['leap', {}], ['summon', { type: 'tulou', n: 6 }], ['ring', { n: 20, v: 3 }]], src: '邽山其上有兽焉，其状如牛，猬毛，名曰穷奇，音如獆狗，是食人。' },
  zhuhuai: { n: '诸怀', hp: 1500, spd: 58, dmg: 17, r: 28, pats: [['dash', { n: 2 }], ['slam', { n: 3, r: 52 }], ['ring', { n: 12, v: 2 }]], src: '其状如牛，而四角、人目、彘耳，其名曰诸怀，其音如鸣雁，是食人。' },
  jiuying: { n: '九婴', hp: 4200, spd: 46, dmg: 19, r: 34, pats: [['spiral', { dur: 3, kind: 'fire' }], ['slam', { n: 6, r: 44 }], ['fan', { n: 9, spread: 2, v: 2, kind: 'water' }], ['trail', { kind: 'fire' }]], src: '九婴，水火之怪，为人害，尧使羿杀九婴于凶水之上。' },
  taotieB: { n: '饕餮', hp: 10000, spd: 54, dmg: 22, r: 36, final: 1, pats: [['pull', {}], ['ring', { n: 22, v: 3 }], ['slam', { n: 6, r: 54 }], ['dash', { n: 2 }], ['summon', { type: 'nafu', n: 4 }]], src: '钩吾之山有兽焉，其状如羊身人面，其目在腋下，虎齿人爪，其音如婴儿，名曰狍鸮，是食人。' },
  fei: { n: '蜚', hp: 1800, spd: 50, dmg: 18, r: 30, pats: [['trail', { kind: 'poison' }], ['ring', { n: 14, v: 2, kind: 'poison' }], ['dash', {}], ['slam', { n: 4, r: 56, kind: 'poison' }]], src: '太山有兽焉，其状如牛而白首，一目而蛇尾，其名曰蜚，行水则竭，行草则死，见则天下大疫。' },
  kui: { n: '夔', hp: 5000, spd: 56, dmg: 21, r: 32, pats: [['leap', {}], ['beam', { n: 3 }], ['slam', { n: 6, r: 46, kind: 'thunder' }], ['ring', { n: 18, v: 3, kind: 'thunder' }], ['leap', {}]], src: '东海中有流波山，其上有兽，状如牛，苍身而无角，一足，出入水则必风雨，其光如日月，其声如雷，其名曰夔。' },
  kunpengB: { n: '鲲鹏', hp: 12000, spd: 64, dmg: 23, r: 38, final: 1, pats: [['dash', { n: 3 }], ['spiral', { dur: 3.5, kind: 'water' }], ['slam', { n: 7, r: 52, kind: 'water' }], ['summon', { type: 'luoyu', n: 14 }], ['fan', { n: 11, spread: 1.8, v: 3, kind: 'water' }], ['leap', {}]], src: '北冥有鱼，其名为鲲……化而为鸟，其名为鹏。' },
  gonggong: { n: '共工', hp: 2100, spd: 54, dmg: 20, r: 30, pats: [['beam', { n: 2 }], ['slam', { n: 5, r: 54, kind: 'water' }], ['fan', { n: 9, spread: 1.5, v: 2, kind: 'water' }], ['trail', { kind: 'water' }]], src: '共工与颛顼争为帝，怒而触不周之山，天柱折，地维绝。' },
  chiyou: { n: '蚩尤', hp: 5800, spd: 60, dmg: 23, r: 32, pats: [['dash', { n: 3 }], ['ring', { n: 20, v: 3 }], ['summon', { type: 'mafu', n: 7 }], ['slam', { n: 6, r: 50 }], ['beam', { n: 4 }]], src: '蚩尤作兵伐黄帝，黄帝乃令应龙攻之冀州之野。' },
  hundunB: { n: '混沌', hp: 14000, spd: 58, dmg: 25, r: 36, final: 1, pats: [['spiral', { dur: 4 }], ['pull', {}], ['slam', { n: 8, r: 50 }], ['beam', { n: 5 }], ['leap', {}], ['ring', { n: 26, v: 4 }], ['summon', { type: 'mafu', n: 8 }]], src: '天山有神焉，其状如黄囊，赤如丹火，六足四翼，浑敦无面目，是识歌舞，实为帝江也。' },
};

/* 五座山。roster 按出场先后；bosses 是第 5 波、第 10 波路过的两只凶兽和第 15 波的山主 */
const STAGES = [
  { id: 'qingqiu', n: '青丘', sub: '南山经', d: '草木葱茏，狐鸣如婴。', roster: ['xingxing', 'guanguan', 'chiru', 'lushu', 'lei', 'xuangui'], bosses: ['gudiao', 'bifang', 'jiuweihu'], hp: 1, dm: .74, av: 'jiuwei' },
  { id: 'guishan', n: '邽山', sub: '西山经', d: '乱石嶙峋，风里有獆狗声。', roster: ['xianyang', 'min', 'feiyi', 'tulou', 'haozhi', 'jiao'], bosses: ['zhuyan', 'taowu', 'qiongqiB'], hp: 1.1, dm: .88, av: 'qiongqi' },
  { id: 'gouwu', n: '钩吾', sub: '北山经', d: '雪深三尺，有东西在雪下喘气。', roster: ['menghuai', 'ershu', 'changshe', 'zhujian', 'youyan', 'nafu'], bosses: ['zhuhuai', 'jiuying', 'taotieB'], hp: 1.42, dm: 1.1, av: 'taotie' },
  { id: 'donghai', n: '东海', sub: '东山经', d: '潮退了，滩上全是眼睛。', roster: ['heluo', 'luoyu', 'zhuru', 'qiuyu', 'zhubie', 'heyu'], bosses: ['fei', 'kui', 'kunpengB'], hp: 2.85, dm: 1.85, av: 'kunpeng' },
  { id: 'buzhou', n: '不周', sub: '大荒经', d: '天柱已折，天往西北倾。', roster: ['mafu', 'jiaochong', 'fuzhu', 'mingshe', 'juru', 'zaochi'], bosses: ['gonggong', 'chiyou', 'hundunB'], hp: 1.8, dm: 1.06, av: 'hundun' },
];
const DIFFS = [{ n: '寻常', hp: 1, dm: 1, sp: 1 }, { n: '凶', hp: 1.4, dm: 1.25, sp: 1.05 }, { n: '煞', hp: 1.9, dm: 1.45, sp: 1.1 }];

/* 功绩：做到了就解锁。chk(这一局, 存档)。rw 是奖励列表：['h',人物] / ['w',契兽] */
const FEATS = [
  { id: 'w5', n: '初试锋芒', d: '撑过第 5 波', rw: [], chk: r => r.wave >= 5 },
  { id: 'c1', n: '青丘平', d: '通关青丘', rw: [['h', 'nvba'], ['w', 'bingyi'], ['w', 'xuanniao'], ['w', 'tianwu'], ['w', 'xuanming']], chk: (r, s) => s.clear.qingqiu >= 1 },
  { id: 'c2', n: '邽山平', d: '通关邽山', rw: [['h', 'jingwei'], ['w', 'zheng'], ['w', 'luwu'], ['w', 'kaiming'], ['w', 'xuanwu']], chk: (r, s) => s.clear.guishan >= 1 },
  { id: 'c3', n: '钩吾平', d: '通关钩吾', rw: [['h', 'dayu']], chk: (r, s) => s.clear.gouwu >= 1 },
  { id: 'c4', n: '东海平', d: '通关东海', rw: [['h', 'change']], chk: (r, s) => s.clear.donghai >= 1 },
  { id: 'c5', n: '荡平山海', d: '通关不周', rw: [['h', 'huangdi']], chk: (r, s) => s.clear.buzhou >= 1 },
  { id: 'crit30', n: '司天之厉', d: '一局里把暴击堆到 30%', rw: [['h', 'xiwangmu']], chk: r => r.maxCrit >= 30 },
  { id: 'xiong', n: '凶', d: '在「凶」难度通关任意一座山', rw: [['h', 'nvwa']], chk: (r, s) => Object.values(s.clear).some(v => v >= 2) },
  { id: 'gold300', n: '金玉满堂', d: '集市里一次攒到 300 魂玉', rw: [['h', 'rushou']], chk: r => r.maxGold >= 300 },
  { id: 'gold2000', n: '天下大穰', d: '一局里一共拿到 2000 魂玉', rw: [['w', 'dangkang']], chk: r => r.goldTot >= 2000 },
  { id: 'hp200', n: '寿二千岁', d: '一局里把生命上限堆到 200', rw: [['w', 'chenghuang']], chk: r => r.maxHp >= 200 },
  { id: 'spd40', n: '日行千里', d: '一局里把脚力堆到 +40%', rw: [['w', 'zouwu']], chk: r => r.maxSpd >= 40 },
  { id: 'syn3', n: '达于万物之情', d: '一局里同时凑出三个羁绊', rw: [['w', 'baize']], chk: r => r.maxSyn >= 3 },
  { id: 'sig3', n: '人器合一', d: '一局里把本命兵器练到觉醒（升到 15 级）', rw: [], chk: r => r.sig >= 3 },
  { id: 'god1', n: '通神', d: '把一只契兽合到神阶', rw: [], chk: r => r.gods >= 1 },
  { id: 'god3', n: '三神', d: '一局里同时带三只神阶契兽', rw: [], chk: r => r.gods >= 3 },
  { id: 'syn6', n: '六合', d: '凑出任意一个六只的羁绊', rw: [], chk: r => r.maxTier >= 3 },
  { id: 'k2000', n: '割草', d: '一局里击杀 2000 只妖物', rw: [], chk: r => r.kills >= 2000 },
  { id: 'boss2', n: '一个都别走', d: '一局里把路过的两只凶兽都留下', rw: [], chk: r => r.passKills >= 2 },
  { id: 'nohit', n: '片叶不沾', d: '打败一只凶兽，全程没被它碰到', rw: [], chk: r => r.cleanBoss >= 1 },
  { id: 'items20', n: '博物', d: '一局里带上 20 件灵物', rw: [], chk: r => r.items >= 20 },
  { id: 'same6', n: '一脉', d: '带着六只同名的契兽通关', rw: [], chk: r => r.win && r.same >= 6 },
  { id: 'sha', n: '煞', d: '在「煞」难度通关任意一座山', rw: [], chk: (r, s) => Object.values(s.clear).some(v => v >= 3) },
  { id: 'end18', n: '意犹未尽', d: '通关后接着打无尽，撑过第 18 波', rw: [], chk: r => r.endless && r.wave >= 18 },
  { id: 'end22', n: '不知疲倦', d: '无尽里撑过第 22 波', rw: [], chk: r => r.endless && r.wave >= 22 },
  { id: 'end26', n: '与天地同寿', d: '无尽里撑过第 26 波', rw: [], chk: r => r.endless && r.wave >= 26 },
];
