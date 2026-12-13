/* ================= 数据：属性 / 形态 / 契兽 / 灵物 / 羁绊 / 人物 / 化身 / 妖物 / 凶兽 / 五座山 / 功绩 ================= */
const ELS = { fire: { n: '火', c: '#c8452d' }, thunder: { n: '雷', c: '#4a6fc0' }, poison: { n: '毒', c: '#4f8f4a' }, wind: { n: '风', c: '#3f9a98' } };
const FORMS = { proj: { n: '弹道', c: '#8a5a2c' }, orbit: { n: '环绕', c: '#8a5a2c' }, summon: { n: '召唤', c: '#8a5a2c' }, zone: { n: '领域', c: '#8a5a2c' } };
const EL_KEYS = ['fire', 'thunder', 'poison', 'wind'], FORM_KEYS = ['proj', 'orbit', 'summon', 'zone'];
const WMAX = 6, RMAX = 3, SLOTS = 6;

/* 契兽：4 属性 × 4 形态，一格一只。数组是 1~6 级的数值。 */
const WEAPONS = {
  fenghuang: { n: '凤凰', el: 'fire', form: 'proj', d: '朝最近的妖物连射火羽，点燃它们', dmg: [9, 11, 13, 16, 19, 23], cd: [1.1, 1.05, 1, .95, .9, .8], num: [1, 2, 2, 3, 3, 4], pierce: [1, 1, 2, 2, 3, 3], evo: { n: '涅槃火凤', d: '火羽命中就炸开；倒下时浴火重生一次' }, src: '丹穴之山有鸟焉，其状如鸡，五采而文，名曰凤皇。' },
  jinwu: { n: '金乌', el: 'fire', form: 'orbit', d: '三足乌绕着你飞，灼烧碰到的妖物', dmg: [20, 25, 30, 38, 45, 55], num: [2, 2, 3, 3, 4, 5], rad: [58, 60, 64, 68, 72, 78], evo: { n: '十日并出', d: '十只金乌分内外两圈，隔几秒喷出一圈日焰' }, src: '汤谷上有扶桑，十日所浴……皆载于乌。' },
  huodou: { n: '祸斗', el: 'fire', form: 'summon', d: '火犬来回扑咬，咬到就炸一小片', dmg: [34, 41, 50, 60, 72, 86], num: [1, 1, 2, 2, 3, 3], cd: [.9, .82, .8, .72, .7, .6], evo: { n: '祸斗·食火', d: '火犬跑过留下火路，咬一口炸一大片' }, src: '厌火国兽，身黑色，火出其口中。' },
  zhulong: { n: '烛龙', el: 'fire', form: 'zone', d: '烛龙睁眼，把妖物最密的地方照成一片灼地', dmg: [5, 6, 8, 10, 12, 14], cd: [4.4, 4.1, 3.9, 3.6, 3.3, 3], num: [1, 1, 2, 2, 3, 3], rad: [46, 50, 54, 58, 62, 68], dur: [3, 3, 3.2, 3.4, 3.6, 4], evo: { n: '烛龙·永昼', d: '灼地大一圈、烧得更久，一片接一片不灭' }, src: '钟山之神，名曰烛阴，视为昼，瞑为夜，吹为冬，呼为夏。' },
  leishen: { n: '雷神', el: 'thunder', form: 'proj', d: '鼓腹成雷，雷链在妖物之间弹射', dmg: [10, 12, 14, 17, 20, 24], cd: [1.5, 1.4, 1.3, 1.2, 1.1, 1], bounce: [3, 4, 5, 6, 7, 9], num: [1, 1, 1, 2, 2, 2], evo: { n: '雷神·震', d: '雷链每跳一下都炸开一圈，越跳越不减' }, src: '雷泽中有雷神，龙身而人头，鼓其腹则雷。' },
  yingzhao: { n: '英招', el: 'thunder', form: 'orbit', d: '英招踏雷绕行，隔几秒放出一圈雷震', dmg: [9, 11, 13, 16, 19, 23], num: [1, 1, 2, 2, 2, 3], rad: [76, 78, 80, 84, 88, 92], cd: [5, 4.8, 4.5, 4.2, 3.8, 3.4], evo: { n: '英招·巡天', d: '雷震又快又大，震到的妖物眩晕' }, src: '槐江之山，神英招司之，其状马身而人面，虎文而鸟翼，徇于四海。' },
  yinglong: { n: '应龙', el: 'thunder', form: 'summon', d: '应龙穿过妖群，沿路降下雷电', dmg: [48, 58, 70, 85, 100, 120], cd: [6.5, 6.2, 5.8, 5.4, 5, 4.5], num: [1, 1, 1, 2, 2, 2], evo: { n: '应龙·行雨', d: '应龙盘旋不去，绕着你一圈圈巡游降雷' }, src: '应龙处南极，杀蚩尤与夸父……故下数旱，旱而为应龙之状，乃得大雨。' },
  jimeng: { n: '计蒙', el: 'thunder', form: 'zone', d: '头顶一片雷云，落雷劈打云下的妖物', dmg: [13, 16, 19, 23, 27, 33], cd: [.7, .65, .6, .55, .5, .42], num: [1, 1, 2, 2, 3, 3], rad: [100, 105, 110, 120, 130, 140], evo: { n: '计蒙·暴雨', d: '雷云大一圈，落雷加倍，云下妖物走不快' }, src: '光山，神计蒙处之，其状人身而龙首，出入必有飘风暴雨。' },
  qinyuan: { n: '钦原', el: 'poison', form: 'proj', d: '毒蜂针追着妖物螫，一针叠一层毒', dmg: [5, 6, 7, 8, 10, 12], cd: [.9, .85, .8, .75, .7, .6], num: [2, 2, 3, 3, 4, 5], evo: { n: '钦原·万蜂', d: '蜂针翻倍还能穿透，毒叠得更高' }, src: '昆仑之丘有鸟焉，其状如蜂，大如鸳鸯，名曰钦原，蠚鸟兽则死，蠚木则枯。' },
  bashe: { n: '巴蛇', el: 'poison', form: 'orbit', d: '巴蛇绕着你游走，蛇身碰到的妖物受伤中毒', dmg: [21, 27, 33, 39, 48, 57], num: [7, 8, 9, 10, 12, 14], rad: [52, 54, 56, 60, 64, 68], evo: { n: '巴蛇·吞象', d: '蛇身更长，一口吞掉残血的小妖，吞了还回血' }, src: '巴蛇食象，三岁而出其骨。' },
  zhen: { n: '鸩', el: 'poison', form: 'summon', d: '鸩鸟俯冲啄击，落点留下一滩毒', dmg: [12, 14, 18, 21, 25, 30], num: [1, 1, 2, 2, 3, 3], cd: [1.8, 1.7, 1.6, 1.5, 1.4, 1.2], evo: { n: '鸩·千羽', d: '俯冲快一倍，毒潭更大更久' }, src: '女几之山，其鸟多白鷮，多翟，多鸩。' },
  qizhong: { n: '跂踵', el: 'poison', form: 'zone', d: '周身一圈瘟气，染疫的妖物死后疫气炸开', dmg: [4, 5, 6, 7, 9, 11], rad: [62, 68, 74, 80, 88, 96], evo: { n: '跂踵·大疫', d: '瘟气铺开一大片，染疫的妖物走不快' }, src: '复州之山有鸟焉，其状如鸮，而一足彘尾，其名曰跂踵，见则其国大疫。' },
  feilian: { n: '飞廉', el: 'wind', form: 'proj', d: '风刃穿过妖群再飞回来，一路吹退', dmg: [14, 17, 21, 25, 30, 35], cd: [1.7, 1.6, 1.5, 1.4, 1.3, 1.15], num: [1, 2, 2, 3, 3, 4], evo: { n: '飞廉·八风', d: '风刃朝八方齐发，更大更远' }, src: '飞廉，神禽，能致风气。' },
  luan: { n: '鸾鸟', el: 'wind', form: 'orbit', d: '鸾羽绕着你飞旋，割伤并弹开妖物', dmg: [14, 16, 20, 24, 28, 34], num: [3, 3, 4, 4, 5, 6], rad: [88, 90, 94, 98, 102, 108], evo: { n: '鸾鸟·羽岚', d: '内外两圈羽刃反着转，一张一缩' }, src: '女床之山有鸟焉，其状如翟而五采文，名曰鸾鸟，见则天下安宁。' },
  dafeng: { n: '大风', el: 'wind', form: 'summon', d: '巨鸟大风横扫而过，把一路的妖物卷走', dmg: [20, 24, 30, 35, 42, 50], cd: [7, 6.6, 6.2, 5.8, 5.4, 4.8], num: [1, 1, 1, 1, 1, 1], evo: { n: '大风·垂天', d: '去了又回，来回扫两趟，更宽更狠' }, src: '尧使羿……缴大风于青丘之泽。' },
  yuqiang: { n: '禺强', el: 'wind', form: 'zone', d: '卷起龙卷风，把妖物吸到一处绞杀', dmg: [5, 6, 7, 9, 11, 13], cd: [5.5, 5.2, 4.9, 4.6, 4.3, 3.8], num: [1, 1, 1, 2, 2, 2], rad: [70, 74, 78, 84, 90, 98], dur: [3.5, 3.6, 3.8, 4, 4.2, 4.5], evo: { n: '禺强·飓', d: '一道巨大的龙卷风常驻身边，自己找妖物' }, src: '北方禺强，人面鸟身，珥两青蛇，践两青蛇。' },
};
const W_KEYS = Object.keys(WEAPONS);
const W_START = ['fenghuang', 'jinwu', 'leishen', 'jimeng', 'qinyuan', 'qizhong', 'feilian', 'luan'];

/* 灵物：被动，最多 3 级。前四个是属性珠，也是同属性契兽觉醒的钥匙。 */
const RELICS = {
  huojing: { n: '火精', d: '火属性伤害 +{v}%', v: [15, 30, 45], key: 'fire', src: '觉醒钥匙：火' },
  leizhu: { n: '雷珠', d: '雷属性伤害 +{v}%', v: [15, 30, 45], key: 'thunder', src: '觉醒钥匙：雷' },
  zhangyu: { n: '瘴玉', d: '毒属性伤害 +{v}%', v: [15, 30, 45], key: 'poison', src: '觉醒钥匙：毒' },
  fengling: { n: '风翎', d: '风属性伤害 +{v}%', v: [15, 30, 45], key: 'wind', src: '觉醒钥匙：风' },
  yugao: { n: '玉膏', d: '所有伤害 +{v}%', v: [10, 20, 30], src: '丹水出焉，其中多白玉，是有玉膏，黄帝是食是飨。' },
  pincao: { n: '薲草', d: '出招间隔 -{v}%', v: [8, 16, 24], src: '昆仑之丘有草焉，名曰薲草，食之已劳。' },
  zhuyu: { n: '祝余', d: '生命上限 +{v}%，并缓缓回血', v: [20, 40, 60], src: '招摇之山有草焉，其状如韭而青华，其名曰祝余，食之不饥。' },
  migu: { n: '迷榖', d: '拾取范围 +{v}%，魂玉多得一些', v: [35, 70, 105], src: '有木焉，其状如榖而黑理，其华四照，其名曰迷榖，佩之不迷。' },
  jinyu: { n: '瑾瑜', d: '受到的伤害 -{v}%', v: [8, 16, 24], src: '瑾瑜之玉为良，坚粟精密……君子服之，以御不祥。' },
  shatang: { n: '沙棠', d: '跑得更快 +{v}%', v: [8, 16, 24], src: '有木焉，其状如棠，黄华赤实，名曰沙棠，可以御水，食之使人不溺。' },
  jianmu: { n: '建木', d: '招式范围 +{v}%', v: [10, 20, 30], src: '有木，其状如牛，引之有皮，若缨、黄蛇，其名曰建木。' },
  ditaiqi: { n: '帝台棋', d: '暴击率 +{v}%（暴击两倍伤害）', v: [8, 16, 24], src: '休与之山，其上有石焉，名曰帝台之棋，五色而文，服之不蛊。' },
};
const R_KEYS = Object.keys(RELICS);
const KEY_RELIC = { fire: 'huojing', thunder: 'leizhu', poison: 'zhangyu', wind: 'fengling' };

/* 羁绊：同标签的契兽凑 3 只、4 只 */
const SYN = {
  fire: { n: '燎原', d3: '烧着的妖物死后炸开', d4: '炸得更大，灼烧伤害 +60%' },
  thunder: { n: '天罚', d3: '每 3 秒天雷劈 3 只妖物', d4: '天雷劈 6 只，雷击暴击 +25%' },
  poison: { n: '瘟疫', d3: '中毒的妖物死后把毒传给周围', d4: '中毒的妖物多受 30% 伤害' },
  wind: { n: '扶摇', d3: '跑得快 15%，每 4 秒周身起一阵风', d4: '所有吹退更远，起风更勤' },
  proj: { n: '连珠', d3: '弹道契兽多发 1 枚', d4: '再多 1 枚，穿透 +1' },
  orbit: { n: '护体', d3: '环绕转得快 30%，受伤 -15%', d4: '环绕范围 +25%，受伤 -30%' },
  summon: { n: '兽潮', d3: '召唤契兽多 1 只', d4: '召唤伤害 +50%' },
  zone: { n: '天地', d3: '领域范围 +25%', d4: '领域里的妖物减速 35%' },
};

/* 人物：本命招随等级自己长（8/16/24/32 级各强一档），算一个形态标签 */
const HEROES = {
  houyi: { n: '后羿', t: '射日者', hp: 100, spd: 118, sig: { n: '彤弓', form: 'proj', d: '朝最近的妖物射箭，一箭穿两只' }, pas: '弹道伤害 +20%', lore: '尧之时十日并出，羿射九日，杀六害。' },
  xingtian: { n: '刑天', t: '无首战神', hp: 140, spd: 110, sig: { n: '干戚', form: 'orbit', d: '抡斧横扫身前一大片，把妖物劈退' }, pas: '血越少伤害越高（最多 +50%）', lore: '刑天与帝争神，帝断其首，乃以乳为目，以脐为口，操干戚以舞。' },
  kuafu: { n: '夸父', t: '逐日巨人', hp: 120, spd: 142, sig: { n: '逐日', form: 'zone', d: '跑过的地方留下一串灼热的脚印' }, pas: '天生跑得快 20%', lore: '夸父与日逐走，入日，渴，欲得饮，饮于河渭。', unlock: '通关青丘' },
  nvba: { n: '女魃', t: '旱神', hp: 90, spd: 118, sig: { n: '赤地', form: 'zone', d: '周身一圈旱气，持续灼烧靠近的妖物' }, pas: '火属性伤害 +25%', lore: '有人衣青衣，名曰黄帝女魃，所居不雨。', unlock: '累计击杀 5000 妖物' },
  jingwei: { n: '精卫', t: '填海之鸟', hp: 85, spd: 128, sig: { n: '衔石', form: 'summon', d: '小鸟衔石往妖物头上砸，砸一片' }, pas: '召唤伤害 +25%', lore: '炎帝之少女，游于东海，溺而不返，故为精卫，常衔西山之木石，以堙于东海。', unlock: '通关钩吾' },
  shennong: { n: '神农', t: '尝百草者', hp: 110, spd: 118, sig: { n: '赭鞭', form: 'proj', d: '赭鞭抽出一条线，抽到的妖物中毒' }, pas: '毒伤害 +25%，自己缓缓回血', lore: '神农以赭鞭鞭百草，尽知其平毒寒温之性。', unlock: '通关东海' },
};
const H_KEYS = Object.keys(HEROES);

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

/* 五座山。roster 按出场先后；bosses 是 4:00 / 8:00 / 12:00 的三只 */
const STAGES = [
  { id: 'qingqiu', n: '青丘', sub: '南山经', d: '草木葱茏，狐鸣如婴。', roster: ['xingxing', 'guanguan', 'chiru', 'lushu', 'lei', 'xuangui'], bosses: ['gudiao', 'bifang', 'jiuweihu'], hp: 1, dm: .8, av: 'jiuwei' },
  { id: 'guishan', n: '邽山', sub: '西山经', d: '乱石嶙峋，风里有獆狗声。', roster: ['xianyang', 'min', 'feiyi', 'tulou', 'haozhi', 'jiao'], bosses: ['zhuyan', 'taowu', 'qiongqiB'], hp: 1.25, dm: 1, av: 'qiongqi' },
  { id: 'gouwu', n: '钩吾', sub: '北山经', d: '雪深三尺，有东西在雪下喘气。', roster: ['menghuai', 'ershu', 'changshe', 'zhujian', 'youyan', 'nafu'], bosses: ['zhuhuai', 'jiuying', 'taotieB'], hp: 1.4, dm: 1, av: 'taotie' },
  { id: 'donghai', n: '东海', sub: '东山经', d: '潮退了，滩上全是眼睛。', roster: ['heluo', 'luoyu', 'zhuru', 'qiuyu', 'zhubie', 'heyu'], bosses: ['fei', 'kui', 'kunpengB'], hp: 1.6, dm: 1.15, av: 'kunpeng' },
  { id: 'buzhou', n: '不周', sub: '大荒经', d: '天柱已折，天往西北倾。', roster: ['mafu', 'jiaochong', 'fuzhu', 'mingshe', 'juru', 'zaochi'], bosses: ['gonggong', 'chiyou', 'hundunB'], hp: 1.65, dm: 1, av: 'hundun' },
];
const DIFFS = [{ n: '寻常', hp: 1, dm: 1, sp: 1 }, { n: '凶', hp: 1.5, dm: 1.25, sp: 1.06 }, { n: '煞', hp: 2.1, dm: 1.5, sp: 1.12 }];
const RUN_LEN = 720, BOSS_T = [240, 480, 720];

/* 功绩：做到了就解锁。chk(run, save) 在每局结算时查 */
const FEATS = [
  { id: 'k500', n: '初试锋芒', d: '一局里击杀 500 只妖物', rw: ['w', 'huodou'], chk: r => r.kills >= 500 },
  { id: 'lv15', n: '渐入佳境', d: '一局里升到 15 级', rw: ['w', 'bashe'], chk: r => r.lvl >= 15 },
  { id: 'boss1', n: '第一只凶兽', d: '打败任意一只凶兽', rw: ['w', 'zhen'], chk: r => r.bossKills >= 1 },
  { id: 'evo1', n: '觉醒', d: '让任意一只契兽觉醒', rw: ['w', 'yingzhao'], chk: r => r.evos >= 1 },
  { id: 'syn2', n: '相生', d: '一局里同时凑出两个羁绊', rw: ['w', 'yuqiang'], chk: r => r.maxSyn >= 2 },
  { id: 'k2000', n: '割草', d: '一局里击杀 2000 只妖物', rw: ['w', 'zhulong'], chk: r => r.kills >= 2000 },
  { id: 'c1', n: '青丘平', d: '通关青丘', rw: ['w', 'yinglong'], rw2: ['h', 'kuafu'], chk: (r, s) => s.clear.qingqiu >= 1 },
  { id: 'c2', n: '邽山平', d: '通关邽山', rw: ['w', 'dafeng'], chk: (r, s) => s.clear.guishan >= 1 },
  { id: 'kt5000', n: '旱魃现世', d: '累计击杀 5000 只妖物', rw: ['h', 'nvba'], chk: (r, s) => s.totalKills >= 5000 },
  { id: 'c3', n: '钩吾平', d: '通关钩吾', rw: ['h', 'jingwei'], chk: (r, s) => s.clear.gouwu >= 1 },
  { id: 'c4', n: '东海平', d: '通关东海', rw: ['h', 'shennong'], chk: (r, s) => s.clear.donghai >= 1 },
  { id: 'c5', n: '荡平山海', d: '通关不周', rw: null, chk: (r, s) => s.clear.buzhou >= 1 },
  { id: 'evo3', n: '三兽齐鸣', d: '一局里觉醒 3 只契兽', rw: null, chk: r => r.evos >= 3 },
  { id: 'syn4', n: '四象', d: '凑出任意一个四只的羁绊', rw: null, chk: r => r.maxTier >= 2 },
  { id: 'k5000', n: '万妖辟易', d: '一局里击杀 5000 只妖物', rw: null, chk: r => r.kills >= 5000 },
  { id: 'nohit', n: '片叶不沾', d: '打败一只凶兽，全程没被它碰到', rw: null, chk: r => r.cleanBoss >= 1 },
  { id: 'xiong', n: '凶', d: '在「凶」难度通关任意一座山', rw: null, chk: (r, s) => Object.values(s.clear).some(v => v >= 2) },
  { id: 'sha', n: '煞', d: '在「煞」难度通关任意一座山', rw: null, chk: (r, s) => Object.values(s.clear).some(v => v >= 3) },
];
