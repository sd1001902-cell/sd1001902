// ============ 吞山海 · 内容表 ============
// 五蜕（五张地图，一张比一张大）、五方五行、形态、物种、本事。
// 只放数据，不碰页面；sh-game.js 和模拟脚本都读它。
'use strict';

// ---------- 五行 ----------
var EL = ['金', '木', '水', '火', '土'];
var EL_COL = { 金: '#e8d27a', 木: '#6cc86f', 水: '#58a6e8', 火: '#ee6a3c', 土: '#cf9d55' };
// 五方五色：东青 南赤 中黄 西白 北玄。染了色的妖物名字前面加这个字
var EL_SE = { 金: '白', 木: '青', 水: '玄', 火: '赤', 土: '黄' };
var EL_DIR = { 金: '西', 木: '东', 水: '北', 火: '南', 土: '中' };
var EL_SHAN = { 金: '西山', 木: '东山', 水: '北山', 火: '南山', 土: '中山' };
// a 克 b
var KE = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' };
// 染色：色相（度）、饱和度倍数、亮度偏移。null 是不染
var EL_TINT = { 金: { h: 48, s: 0.35, l: 0.16 }, 木: { h: 128, s: 0.9, l: 0 }, 水: { h: 222, s: 0.75, l: -0.12 }, 火: { h: 6, s: 1.05, l: 0 }, 土: { h: 38, s: 0.8, l: 0 } };

// ---------- 五蜕 ----------
// lv：这一蜕从多大长到多大；cols：屏幕上横着放几格（越往后越多，看着就是镜头拉远了）
var STAGES = [
  { id: 1, name: '草泽', title: '一片草泽', n: 22, cols: 7, cols2: 9, sight: 4, lv: [1, 10], music: 'c5',
    say: '一洼烂泥，几丛草。对你来说，这就是整个天下。' },
  { id: 2, name: '山涧', title: '一道山涧', n: 26, cols: 8, cols2: 10.5, sight: 4, lv: [10, 20], music: 'c2',
    say: '你爬出了草泽。回头看，那片草泽不过是溪边一小块湿泥。' },
  { id: 3, name: '青山', title: '一座青山', n: 30, cols: 9, cols2: 11.5, sight: 5, lv: [20, 30], music: 'c3',
    say: '山涧在脚下成了一条细线。这座山，归你了吗？' },
  { id: 4, name: '群山', title: '五方群山', n: 34, cols: 10, cols2: 12.5, sight: 5, lv: [30, 40], music: 'c4',
    say: '一座山只是群山里的一个小坡。东南西北中，各有各的凶物。' },
  { id: 5, name: '山海', title: '五藏山海', n: 40, cols: 11, cols2: 14, sight: 6, lv: [40, 55], music: 'c10',
    say: '五方山海都在眼前。另外四只上古凶兽，各占一方。吞了它们，你就是山海之主。' },
];

// ---------- 形态 ----------
// hp/atk/def 是乘在体型底数上的倍数；skill 是天生的本事；tint 是在原图上再染的颜色
var FORMS = {
  chong: { n: '小虫', st: 1, el: null, spr: 'sh_chong', hp: 1, atk: 1, def: 1, skill: null,
    say: '一条刚从土里钻出来的小虫，谁都能吃它。' },

  jinjia: { n: '金甲', st: 2, el: '金', spr: 'sh_jiachong', tint: { h: 46, s: 1.2, l: 0.08 }, hp: 1.0, atk: 0.95, def: 1.35, skill: 'yingke',
    say: '背上的壳硬得像铜，咬不动。' },
  qinghui: { n: '青虺', st: 2, el: '木', spr: 'snake', hp: 0.95, atk: 1.1, def: 0.95, skill: 'duya',
    say: '虺五百年化为蛟。先从一条小青蛇做起。' },
  xuanchan: { n: '玄蟾', st: 2, el: '水', spr: 'toad', tint: { h: 215, s: 0.7, l: -0.1 }, hp: 1.1, atk: 1.0, def: 1.0, skill: 'shuijian',
    say: '黑背的蟾蜍，一口水箭打得又准又远。' },
  chiyi: { n: '赤蜴', st: 2, el: '火', spr: 'lizard', tint: { h: 4, s: 1.15, l: 0 }, hp: 0.95, atk: 1.15, def: 0.9, skill: 'tuhuo',
    say: '肚子里有火，吐出来烧一片。' },
  fenshu: { n: '鼢鼠', st: 2, el: '土', spr: 'rat', tint: { h: 34, s: 0.9, l: 0 }, hp: 1.15, atk: 1.0, def: 1.0, skill: 'zuandi',
    say: '打洞的鼠，什么都吃，吃了就长。' },

  zheng: { n: '狰', st: 3, el: '金', spr: 'leopard', tint: { h: 2, s: 1.1, l: -0.02 }, hp: 1.0, atk: 1.1, def: 1.2, skill: 'hou',
    q: '有兽焉，其状如赤豹，五尾一角，其音如击石，其名曰狰。', src: '《西山经》章莪之山' },
  jiuwei: { n: '九尾狐', st: 3, el: '木', spr: 'fox', hp: 0.95, atk: 1.15, def: 0.95, skill: 'yin',
    q: '有兽焉，其状如狐而九尾，其音如婴儿，能食人。', src: '《南山经》青丘之山' },
  hujiao: { n: '虎蛟', st: 3, el: '水', spr: 'croc', tint: { h: 186, s: 0.9, l: 0 }, hp: 1.15, atk: 1.0, def: 1.05, skill: 'xixue',
    q: '其中有虎蛟，其状鱼身而蛇尾，其音如鸳鸯。', src: '《南山经》祷过之山' },
  bifang: { n: '毕方', st: 3, el: '火', spr: 'firecrow', hp: 0.95, atk: 1.2, def: 0.9, skill: 'chiji',
    q: '有鸟焉，其状如鹤，一足，赤文青质而白喙，名曰毕方。', src: '《西山经》章莪之山' },
  dangkang: { n: '当康', st: 3, el: '土', spr: 'boar', hp: 1.25, atk: 1.0, def: 1.05, skill: 'chong',
    q: '有兽焉，其状如豚而有牙，其名曰当康，其鸣自叫，见则天下大穰。', src: '《东山经》钦山' },

  qiongqi: { n: '穷奇', st: 4, el: '金', spr: 'wolfking32', tint: { h: 44, s: 0.55, l: 0.1 }, hp: 1.05, atk: 1.15, def: 1.2, skill: 'pu',
    q: '其上有兽焉，其状如牛，猬毛，名曰穷奇，音如獆狗，是食人。', src: '《西山经》邽山' },
  longzhi: { n: '蠪蛭', st: 4, el: '木', spr: 'fox', tint: { h: 150, s: 0.7, l: -0.14 }, big: 1.15, hp: 1.0, atk: 1.2, def: 1.0, skill: 'zaisheng',
    q: '有兽焉，其状如狐，而九尾、九首、虎爪，名曰蠪蛭，其音如婴儿，是食人。', src: '《东山经》凫丽之山' },
  huashe: { n: '化蛇', st: 4, el: '水', spr: 'snakemother32', tint: { h: 205, s: 0.8, l: -0.04 }, hp: 1.15, atk: 1.05, def: 1.1, skill: 'bingxi',
    q: '有兽焉，其状如人面而豺身，鸟翼而蛇行，其音如叱呼，见则其邑大水。', src: '《中山经》阳山' },
  feiyi: { n: '肥遗', st: 4, el: '火', spr: 'sh_feiyi', hp: 1.0, atk: 1.25, def: 0.95, skill: 'tuhuo',
    q: '有蛇焉，名曰肥遗，六足四翼，见则天下大旱。', src: '《西山经》太华之山' },
  xiqu: { n: '犀渠', st: 4, el: '土', spr: 'bull', tint: { h: 200, s: 0.35, l: -0.05 }, hp: 1.35, atk: 1.05, def: 1.15, skill: 'jianci',
    q: '有兽焉，其状如牛，苍身，其音如婴儿，是食人，其名曰犀渠。', src: '《中山经》釐山' },

  xingtian: { n: '刑天', st: 5, el: '金', spr: 'xingtian32', hp: 1.15, atk: 1.25, def: 1.2, skill: 'ganqi',
    q: '刑天与帝至此争神，帝断其首，葬之常羊之山。乃以乳为目，以脐为口，操干戚以舞。', src: '《海外西经》' },
  kui: { n: '夔', st: 5, el: '木', spr: 'kui32', hp: 1.15, atk: 1.2, def: 1.15, skill: 'leiming',
    q: '状如牛，苍身而无角，一足，出入水则必风雨，其光如日月，其声如雷，其名曰夔。', src: '《大荒东经》流波山' },
  xiangliu: { n: '相柳', st: 5, el: '水', spr: 'xiangliu32', hp: 1.2, atk: 1.15, def: 1.15, skill: 'jiushou',
    q: '共工之臣曰相柳氏，九首，以食于九山。相柳之所抵，厥为泽溪。', src: '《海外北经》' },
  dijiang: { n: '帝江', st: 5, el: '火', spr: 'dijiang32', hp: 1.1, atk: 1.25, def: 1.1, skill: 'tuhuo',
    q: '有神焉，其状如黄囊，赤如丹火，六足四翼，浑敦无面目，是识歌舞，实惟帝江也。', src: '《西山经》天山' },
  taotie: { n: '饕餮', st: 5, el: '土', spr: 'taotie32', hp: 1.3, atk: 1.15, def: 1.1, skill: 'lingwei',
    q: '有兽焉，其状如羊身人面，其目在腋下，虎齿人爪，其音如婴儿，名曰狍鸮，是食人。', src: '《北山经》钩吾之山（郭璞注：狍鸮即饕餮）' },
};
// 每一蜕每一行对应哪个形态
var FORM_BY = {
  2: { 金: 'jinjia', 木: 'qinghui', 水: 'xuanchan', 火: 'chiyi', 土: 'fenshu' },
  3: { 金: 'zheng', 木: 'jiuwei', 水: 'hujiao', 火: 'bifang', 土: 'dangkang' },
  4: { 金: 'qiongqi', 木: 'longzhi', 水: 'huashe', 火: 'feiyi', 土: 'xiqu' },
  5: { 金: 'xingtian', 木: 'kui', 水: 'xiangliu', 火: 'dijiang', 土: 'taotie' },
};

// ---------- 物种 ----------
// s：体型范围；beh：timid 见大的就跑 / wander 自顾自，惹了才还手 / hunt 看见能吃的就扑过来
// spd：0.5 慢（隔一回合动一次）、1 常、1.5 快（有一半回合多走一步）
// tint:true 的按所在方位染五色，名字前面加「白青玄赤黄」；名兽(named) 只出在自己那一方，原色原名
// sk：吞下它有机会悟出的本事；m：气血/牙力/皮甲倍数
var SPECIES = {
  // ---------- 成群的小东西（第三版）：比你小一截，满地都是，靠近就吸进嘴里。不进战斗，不教招 ----------
  // fs：受惊了跑多快（你的速度的几成）；flock：一群几只；fly 能飞过水；swim 只在水里
  wenyao:   { n: '文鳐', spr: 'sh_wenyao', s: [1, 14], food: 1, fly: 1, fs: 0.62, flock: [6, 11],
    q: '状如鲤鱼，鱼身而鸟翼，苍文而白首赤喙，常行西海，游于东海，以夜飞。', src: '《西山经》泰器之山' },
  guanguan: { n: '灌灌', spr: 'sh_guanguan', s: [1, 10], food: 1, fly: 1, fs: 0.58, flock: [5, 9],
    q: '有鸟焉，其状如鸠，其音若呵，名曰灌灌，佩之不惑。', src: '《南山经》青丘之山' },
  chiru:    { n: '赤鱬', spr: 'sh_chiru', s: [1, 16], food: 1, swim: 1, fs: 0.5, flock: [5, 10],
    q: '其中多赤鱬，其状如鱼而人面，其音如鸳鸯，食之不疥。', src: '《南山经》青丘之山' },
  ershu:    { n: '耳鼠', spr: 'sh_ershu', s: [5, 18], food: 1, fs: 0.6, flock: [5, 9],
    q: '有兽焉，其状如鼠，而菟首麋身，其音如獆犬，以其尾飞，名曰耳鼠。', src: '《北山经》丹熏之山' },
  jingwei:  { n: '精卫', spr: 'sh_jingwei', s: [9, 26], food: 1, fly: 1, fs: 0.6, flock: [5, 9],
    q: '有鸟焉，其状如乌，文首，白喙，赤足，名曰精卫，其鸣自詨。', src: '《北山经》发鸠之山' },
  manman:   { n: '蛮蛮', spr: 'sh_manman', s: [13, 30], food: 1, fly: 1, fs: 0.55, flock: [4, 8],
    q: '有鸟焉，其状如凫，而一翼一目，相得乃飞，名曰蛮蛮，见则天下大水。', src: '《西山经》崇吾之山' },
  heluo:    { n: '何罗鱼', spr: 'sh_heluo', s: [18, 42], food: 1, swim: 1, fs: 0.5, flock: [3, 6],
    q: '其中多何罗之鱼，一首而十身，其音如吠犬，食之已痈。', src: '《北山经》谯明之山' },
  lushu:    { n: '鹿蜀', spr: 'sh_lushu', s: [20, 46], food: 1, fs: 0.64, flock: [4, 8],
    q: '有兽焉，其状如马而白首，其文如虎而赤尾，其音如谣，其名曰鹿蜀，佩之宜子孙。', src: '《南山经》杻阳之山' },
  qiyu:     { n: '鵸䳜', spr: 'sh_qiyu', s: [24, 50], food: 1, fly: 1, fs: 0.58, flock: [4, 7],
    q: '有鸟焉，其状如乌，三首六尾而善笑，名曰鵸䳜，服之使人不厌，又可以御凶。', src: '《西山经》翼望之山' },
  lingyu:   { n: '陵鱼', spr: 'sh_chiru', ti: { h: 200, s: 0.7, l: -0.05 }, s: [34, 60], food: 1, swim: 1, fs: 0.5, flock: [3, 6],
    q: '陵鱼人面，手足，鱼身，在海中。', src: '《海内北经》' },
  fuzhu:    { n: '夫诸', spr: 'sh_fuzhu', s: [30, 56], food: 1, fs: 0.62, flock: [3, 6],
    q: '有兽焉，其状如白鹿而四角，名曰夫诸，见则其邑大水。', src: '《中山经》敖岸之山' },

  // ---------- 地图上的异兽：差不多大的、比你大的，碰上就打 ----------
  xuangui:  { n: '旋龟', spr: 'sh_xuangui', s: [2, 12], beh: 'wander', spd: 0.5, swim: 1, sk: 'yingke', m: { def: 1.4 },
    q: '其状如龟而鸟首虺尾，其名曰旋龟，其音如判木，佩之不聋。', src: '《南山经》杻阳之山' },
  yu:       { n: '寓', spr: 'sh_yu', s: [1, 10], beh: 'wander', spd: 1.5, fly: 1, sk: 'chiji', m: { hp: 0.85 },
    q: '其鸟多寓，状如鼠而鸟翼，其音如羊，可以御兵。', src: '《北山经》虢山' },
  lili:     { n: '狸力', spr: 'boar', s: [2, 13], beh: 'wander', spd: 1, sk: 'chong', m: { hp: 1.2 },
    q: '有兽焉，其状如豚，有距，其音如狗吠，其名曰狸力，见则其县多土功。', src: '《南山经》柜山' },
  mingshe:  { n: '鸣蛇', spr: 'sh_mingshe', s: [5, 17], beh: 'hunt', spd: 1, swim: 1, sk: 'duya',
    q: '其中多鸣蛇，其状如蛇而四翼，其音如磬，见则其邑大旱。', src: '《中山经》鲜山' },
  gudiao:   { n: '蛊雕', spr: 'sh_gudiao', s: [8, 19], beh: 'hunt', spd: 1.5, fly: 1, sk: 'pu',
    q: '水有兽焉，名曰蛊雕，其状如雕而有角，其音如婴儿之音，是食人。', src: '《南山经》鹿吴之山' },
  huan:     { n: '讙', spr: 'sh_huan', s: [9, 19], beh: 'timid', spd: 1.5, sk: 'lingwei',
    q: '有兽焉，其状如狸，一目而三尾，名曰讙，其音如夺百声，是可以御凶。', src: '《西山经》翼望之山' },
  jufu:     { n: '举父', spr: 'sh_jufu', s: [12, 22], beh: 'wander', spd: 1.5, sk: 'pu',
    q: '有兽焉，其状如禺而文臂，豹尾而善投，名曰举父。', src: '《西山经》崇吾之山' },
  xieju:    { n: '猲狙', spr: 'snowwolf', ti: { h: 14, s: 0.7, l: -0.12 }, s: [14, 26], beh: 'hunt', spd: 1.5, sk: 'sihe', pack: 1, m: { atk: 0.9 },
    q: '有兽焉，其状如狼，赤首鼠目，其音如豚，名曰猲狙，是食人。', src: '《东山经》北号之山' },
  mengji:   { n: '孟极', spr: 'leopard', ti: { h: 45, s: 0.15, l: 0.22 }, s: [20, 31], beh: 'hunt', spd: 1.5, sk: 'pu',
    q: '有兽焉，其状如豹，而文题白身，名曰孟极，是善伏，其鸣自呼。', src: '《北山经》石者之山' },
  jiao2:    { n: '狡', spr: 'sh_jiao', s: [22, 32], beh: 'wander', spd: 1, sk: 'hou',
    q: '有兽焉，其状如犬而豹文，其角如牛，其名曰狡，其音如吠犬，见则其国大穰。', src: '《西山经》玉山' },
  shangao:  { n: '山膏', spr: 'boar', ti: { h: 6, s: 1.3, l: 0.02 }, s: [23, 34], beh: 'wander', spd: 1, sk: 'chong', m: { hp: 1.3 },
    q: '有兽焉，名曰山膏，其状如逐，赤若丹火，善詈。', src: '《中山经》苦山' },
  zhuyan:   { n: '朱厌', spr: 'sh_zhuyan', s: [26, 37], beh: 'wander', spd: 1, sk: 'hou',
    q: '有兽焉，其状如猿，而白首赤足，名曰朱厌，见则大兵。', src: '《西山经》小次之山' },
  huahuai:  { n: '猾裹', spr: 'sh_huahuai', s: [28, 39], beh: 'wander', spd: 1, sk: 'sihe', m: { hp: 1.4 },
    q: '有兽焉，其状如人而彘鬣，穴居而冬蛰，其名曰猾裹，其音如斫木，见则县有大繇。', src: '《南山经》尧光之山' },
  bo:       { n: '驳', spr: 'sh_bo', s: [32, 45], beh: 'hunt', spd: 1.5, sk: 'pu',
    q: '有兽焉，其状如马而白身黑尾，一角，虎牙爪，音如鼓音，其名曰驳，是食虎豹，可以御兵。', src: '《西山经》中曲之山' },
  zhuhuai:  { n: '诸怀', spr: 'sh_zhuhuai', s: [33, 44], beh: 'hunt', spd: 1, sk: 'chong',
    q: '有兽焉，其状如牛，而四角、人目、彘耳，其名曰诸怀，其音如鸣雁，是食人。', src: '《北山经》北岳之山' },
  si:       { n: '兕', spr: 'sh_si', s: [35, 46], beh: 'wander', spd: 1, sk: 'chong', m: { def: 1.3 },
    q: '兕在舜葬东，湘水南。其状如牛，苍黑，一角。', src: '《海内南经》' },
  heyu:     { n: '合窳', spr: 'boar', ti: { h: 48, s: 1.0, l: 0.08 }, s: [37, 49], beh: 'hunt', spd: 1, sk: 'sihe', m: { hp: 1.2 },
    q: '有兽焉，其状如彘而人面，黄身而赤尾，其名曰合窳，其音如婴儿。是兽也，食人，亦食虫蛇。', src: '《东山经》剡山' },
  xiao:     { n: '嚣', spr: 'sh_xiao', s: [38, 50], beh: 'wander', spd: 1, sk: 'hou', m: { hp: 1.3 },
    q: '有兽焉，其状如禺而长臂，善投，其名曰嚣。', src: '《西山经》羭次之山' },
  aoyin:    { n: '獓狠', spr: 'sh_aoyin', s: [44, 57], beh: 'hunt', spd: 1, sk: 'chong', m: { hp: 1.2 },
    q: '有兽焉，其状如牛，白身四角，其豪如披蓑，其名曰獓狠，是食人。', src: '《西山经》三危之山' },
  fei:      { n: '蜚', spr: 'sh_fei', s: [47, 60], beh: 'wander', spd: 1, sk: 'duya', m: { hp: 1.3 },
    q: '有兽焉，其状如牛而白首，一目而蛇尾，其名曰蜚，行水则竭，行草则死，见则天下大疫。', src: '《东山经》太山' },

  // 名兽：只在自己那一方
  qinyuan: { n: '钦原', spr: 'wasps', s: [20, 28], beh: 'hunt', spd: 1.5, fly: 1, el: '金', sk: 'duya', named: 1,
    q: '有鸟焉，其状如蜂，大如鸳鸯，名曰钦原，蠚鸟兽则死，蠚木则枯。', src: '《西山经》昆仑之丘' },
  tiangou: { n: '天狗', spr: 'snowwolf', s: [15, 23], beh: 'wander', spd: 1.5, el: '金', sk: 'hou', named: 1,
    q: '有兽焉，其状如狸而白首，名曰天狗，其音如榴榴，可以御凶。', src: '《西山经》阴山' },
  xingxing: { n: '狌狌', spr: 'sh_xingxing', s: [14, 21], beh: 'timid', spd: 1.5, el: '火', sk: 'yin', named: 1,
    q: '有兽焉，其状如禺而白耳，伏行人走，其名曰狌狌，食之善走。', src: '《南山经》招摇之山' },
  jiao: { n: '蛟', spr: 'croc', s: [22, 31], beh: 'hunt', spd: 1, el: '水', sk: 'xixue', named: 1, swim: 1,
    say: '潭底的蛟，平时只露两只眼睛。《山海经》里说「其中多蛟」，只说多，没说长什么样。' },
  qizhong: { n: '跂踵', spr: 'sh_qizhong', s: [10, 19], beh: 'wander', spd: 1.5, fly: 1, el: '土', sk: 'tuhuo', named: 1,
    q: '有鸟焉，其状如鸮，而一足彘尾，其名曰跂踵，见则其国大疫。', src: '《中山经》复州之山' },
  kaiming: { n: '开明兽', spr: 'leopard', ti: { h: 44, s: 0.75, l: 0.06 }, s: [10, 70], beh: 'guard', spd: 1, el: '金', sk: 'hou', named: 1, only: 1, m: { hp: 1.6, atk: 1.1, def: 1.2 },
    q: '昆仑南渊深三百仞。开明兽身大类虎而九首，皆人面，东向立昆仑上。', src: '《海内西经》' },
  bingfeng: { n: '并封', spr: 'sh_bingfeng', s: [30, 41], beh: 'wander', spd: 1, el: '金', sk: 'zuandi', named: 1, m: { hp: 1.3, def: 1.2 },
    q: '并封在巫咸东，其状如彘，前后皆有首，黑。', src: '《海外西经》' },
};

// ---------- 霸主 ----------
// 每一蜕一只，守在一方的巢里。吞了它：一大口体型经验 + 挑一样本事
var BOSSES = {
  1: { id: 'laochan', n: '老蟾', sk: 'shuijian', spr: 'toadking', s: 10, big: 1.5, m: { hp: 3, atk: 1.1, def: 1.0 },
    say: '草泽里活得最久的一只，舌头一卷就是一片。' },
  2: { id: 'shanxiao', n: '枭阳', sk: 'hou', spr: 'shanxiao', s: 20, big: 1.5, m: { hp: 3.5, atk: 1.2, def: 1.05 },
    q: '其为人，人面长唇，黑身有毛，反踵，见人笑亦笑。', src: '《海内南经》枭阳国' },
  3: { id: 'bashe', n: '巴蛇', sk: 'duya', spr: 'snake', tint: { h: 175, s: 0.5, l: -0.22 }, s: 30, big: 1.8, m: { hp: 3.5, atk: 1.2, def: 1.05 },
    q: '巴蛇食象，三岁而出其骨。', src: '《海内南经》' },
  4: { id: 'yayu', n: '窫窳', sk: 'chong', spr: 'bull', tint: { h: 355, s: 1.1, l: -0.06 }, s: 40, big: 1.8, m: { hp: 3.5, atk: 1.2, def: 1.05 },
    q: '有兽焉，其状如牛，而赤身、人面、马足，名曰窫窳，其音如婴儿，是食人。', src: '《北山经》少咸之山' },
};
// 第五蜕的四方凶兽：除了你自己变成的那只，另外四只各守一方
var GREAT = { 金: 'xingtian', 木: 'kui', 水: 'xiangliu', 火: 'dijiang', 土: 'taotie' };
var GREAT_SIZE = 42, GREAT_UP = 3;   // 第一只 42，每吞掉一只，剩下的各 +3
var GREAT_M = { hp: 4.5, atk: 1.3, def: 1.1 };

// ---------- 招 ----------
// 每种东西身上带一招，吞下去就学会；同一招吞得越多越强：吞 1 只一重、4 只二重、10 只三重（「吞」字收尾算两只）。
// act：战斗里手动按的招牌，cd 是秒；pas：带在身上一直生效。ctl:1 的能打断对面蓄力。
var SKILLS = {
  tuhuo:    { n: '吐火', el: '火', t: 'act', cd: 6, icon: 'fire', d: '朝目标喷火：牙力×1.6，再烧 3 秒（每秒牙力×0.3）。' },
  shuijian: { n: '水箭', el: '水', t: 'act', cd: 5, icon: 'emo_sweat', ctl: 1, d: '一道水箭：牙力×1.3，打断蓄力。' },
  tusi:     { n: '吐丝', el: '金', t: 'act', cd: 8, icon: 'cobweb', ctl: 1, d: '缠住目标 3 秒（出手慢一半），打断蓄力。' },
  pu:       { n: '扑', el: '金', t: 'act', cd: 6, icon: 'st_crit', d: '扑上去一口：牙力×2.0。' },
  chong:    { n: '冲撞', el: '土', t: 'act', cd: 7, icon: 'st_spd', ctl: 1, d: '撞过去：牙力×1.4，撞晕 1.5 秒，打断蓄力。' },
  hou:      { n: '吼', el: '金', t: 'act', cd: 10, icon: 'emo_angry', ctl: 1, d: '一声吼：对面全愣 1 秒、打断蓄力；你 4 秒内牙力 +25%。' },
  yin:      { n: '隐', el: '木', t: 'act', cd: 12, icon: 'st_dodge', d: '藏起身形 3 秒：这期间咬你的全落空。' },
  sihe:     { n: '撕扯', el: '火', t: 'act', cd: 5, icon: 'st_cd', d: '撕下一块：牙力×1.2，流血 4 秒（每秒牙力×0.25）。' },
  qunyao:   { n: '群咬', el: '土', t: 'act', cd: 7, icon: 'sh_ant', d: '对面每一只都咬一口：牙力×1.0。' },
  bingxi:   { n: '冰息', el: '水', t: 'act', cd: 8, icon: 'iceshard', d: '吐一口寒气：目标牙力×1.1；对面全部出手慢 40%，4 秒。' },
  leiming:  { n: '雷鸣', el: '木', t: 'act', cd: 9, icon: 'bell', ctl: 1, d: '对面全挨一下雷：牙力×1.0，一半几率震晕 1 秒（震晕的打断蓄力）。' },
  chiji:    { n: '翅击', el: '火', t: 'act', cd: 6, icon: 'crow', d: '连扇三下：每下牙力×0.7。' },
  zuandi:   { n: '钻地', el: '土', t: 'act', cd: 10, icon: 'mound', d: '钻进土里 2 秒（咬你全落空），钻出来一口：牙力×1.8。' },
  duya:     { n: '毒牙', el: '木', t: 'pas', icon: 'snake', d: '咬中带毒：3 秒，每秒牙力×0.25。' },
  yingke:   { n: '硬壳', el: '金', t: 'pas', icon: 'st_arm', d: '皮甲 +30%。' },
  zaisheng: { n: '再生', el: '木', t: 'pas', icon: 'herb', d: '打架时每秒回 1.5% 气血。' },
  xixue:    { n: '吸血', el: '水', t: 'pas', icon: 'st_leech', d: '咬掉的血，两成补给自己。' },
  lingwei:  { n: '灵胃', el: '土', t: 'pas', icon: 'st_pot', d: '体型经验 +20%，吞下去回的血 +50%。' },
  jianci:   { n: '尖刺', el: '金', t: 'pas', icon: 'crystal', d: '咬你的，反挨两成。' },
  ganqi:    { n: '干戚', el: '金', t: 'pas', icon: 'w_dao', great: 1, d: '气血不到三成牙力 +60%；每场能倒下再站起来一次（三成气血）。' },
  jiushou:  { n: '九首', el: '水', t: 'pas', icon: 'st_para', great: 1, d: '每一口同时咬对面所有的（旁边的挨一半），都带毒。' },
};
var SKILL_SLOTS = 4;       // 上阵带四招，另加形态天生的一招
var SKILL_POOL = ['tuhuo', 'shuijian', 'tusi', 'pu', 'chong', 'hou', 'yin', 'sihe', 'qunyao', 'bingxi', 'leiming', 'chiji', 'zuandi', 'duya', 'yingke', 'zaisheng', 'xixue', 'lingwei', 'jianci'];
var SK_STEP = [0, 1, 4, 10]; // 吞几只到几重
// 凶性大招：凶性攒满（100）手动按。按形态的五行；最后一蜕五只各有自己的
var ULTS = {
  none:     { n: '狂啃', d: '连咬五口，每口牙力×0.8。' },
  金:       { n: '金戈', d: '三记重击：每记牙力×1.3，打完目标破甲 5 秒（皮甲 -40%）。' },
  木:       { n: '万木', d: '藤根缠住对面全部 3 秒（出手慢一半、打断蓄力），带毒 4 秒。' },
  水:       { n: '怒涛', d: '大浪拍过：对面全部牙力×1.6，打断蓄力。' },
  火:       { n: '焚天', d: '火海：对面全部牙力×1.4，再烧 4 秒（每秒牙力×0.35）。' },
  土:       { n: '山崩', d: '山石砸下：对面全部牙力×1.2，震晕 2 秒。' },
  xingtian: { n: '干戚舞', d: '操干戚而舞：六记，每记牙力×0.9；这 3 秒里受伤减半。' },
  kui:      { n: '雷鼓', d: '雷声滚过：对面全部牙力×1.5，震晕 2 秒。' },
  xiangliu: { n: '九首噬', d: '九个头一起咬：九口，每口牙力×0.45，全带毒。' },
  dijiang:  { n: '浑沌', d: '对面全部乱了心神 4 秒：不出手，反咬自己人。' },
  taotie:   { n: '吞天', d: '张开大口：气血不到一半的直接吞下（凶兽要不到两成五）。' },
};
// 凶兽、霸主蓄力的大招（看见蓄力条就该用能打断的招）
var FOE_ULT = {
  boss:     { n: '蓄力一击', t: 1.8, d: '牙力×1.8' },
  xingtian: { n: '干戚', t: 2.0, d: '三记，每记牙力×0.9' },
  kui:      { n: '雷鼓', t: 2.2, d: '牙力×1.2，震晕你 1.5 秒' },
  xiangliu: { n: '毒雾', t: 2.0, d: '牙力×1.0，重毒 5 秒' },
  dijiang:  { n: '浑沌', t: 2.2, d: '你愣 2 秒' },
  taotie:   { n: '吞天', t: 2.6, d: '一口把你吞进肚里：连按挣出来；挣不出来、气血又不到三成五，就被消化了' },
  // 霸主的绝活（第六版）：每只一招，看见蓄力条就该打断或者闪
  sheju:    { n: '舌卷', t: 1.4, d: '牙力×1.0，舌头缠住你 3 秒（你咬得慢）' },
  xiao:     { n: '大笑', t: 1.6, d: '见人笑亦笑：你跟着笑，愣 2 秒' },
  tunxiang: { n: '吞象', t: 2.2, d: '一口把你吞进肚里：连按挣出来，挣不出来掉三成气血' },
  yingti:   { n: '婴啼', t: 1.8, d: '牙力×0.8，你慢 3 秒，它回两成气血' },
};
// 每只霸主的绝活
var BOSS_SIG = { 1: 'sheju', 2: 'xiao', 3: 'tunxiang', 4: 'yingti' };
// 战斗：伤害整体乘这个，打得慢一点、有时间按招
var BAT = { K: 0.6, hpK: [1.6, 2.2, 2.5, 2.5, 2.5], brawlK: 0.22, fK: [1.0, 1.45, 1.65, 1.85, 2.0], pIv: 1.2, foeIv: { 0.5: 1.8, 1: 1.4, 1.5: 1.15 }, charge: 0.9, tunAt: { 0: 0.3, 1: 0.2, 2: 0.15 }, maxFoes: 3 };

// ---------- 地形 ----------
// 每一蜕、每一方用什么当障碍
var TERRAIN = {
  1: { 金: ['crystal', 'rock'], 木: ['herb', 'herb', 'pine'], 水: ['rock'], 火: ['rock', 'crack'], 土: ['mound', 'rock'] },
  2: { 金: ['rock', 'crystal'], 木: ['pine', 'herb'], 水: ['rock', 'iceblock'], 火: ['rock', 'deadtree'], 土: ['mound', 'rock'] },
  3: { 金: ['rock', 'crystal'], 木: ['pine', 'pine', 'deadtree'], 水: ['iceblock', 'rock'], 火: ['deadtree', 'rock'], 土: ['mound', 'rock'] },
  4: { 金: ['rock', 'crystal'], 木: ['pine', 'pine'], 水: ['iceblock', 'rock'], 火: ['deadtree', 'rock'], 土: ['mound', 'mound', 'rock'] },
  5: { 金: ['crystal', 'rock'], 木: ['pine', 'pine'], 水: ['iceblock'], 火: ['deadtree', 'rock'], 土: ['mound', 'mound'] },
};
// 地面颜色（每一方）
var FLOOR = { 金: '#4c4838', 木: '#2e4a2c', 水: '#25384a', 火: '#4c2e22', 土: '#4a3b22' };

// 五藏山经 ↔ 五方：出自哪一经的，多半住在哪一方（东山经=东/木，南山经=南/火，西山经=西/金，北山经=北/水，中山经=中/土）
(function () {
  const M = { 东山经: '木', 南山经: '火', 西山经: '金', 北山经: '水', 中山经: '土' };
  for (const k in SPECIES) { const sp = SPECIES[k]; if (sp.home) continue; for (const j in M) if ((sp.src || '').indexOf(j) >= 0) sp.home = M[j]; }
})();

// ================= 第五版：异变、吞噬之力、五经通 =================
// ---------- 异变：吞什么长什么。吞够一种部件的「分」就长出来，最多身上带三样；接着吞同一类，长到二重、三重 ----------
// ph：写进山海经体自我描述里的词；snd：它带来的叫声；at：画在身上哪儿
var PARTS = {
  wing:  { n: '鸟翼', ph: ['鸟翼', '四翼', '六翼'], snd: '其音如鸳鸯', at: 'back', d: L => `走得快 ${6 * L}%；蹚水不慢；能飞过五蜕外海` },
  fin:   { n: '鱼鳍', ph: ['鱼鳍', '鱼鳞', '鳞甲'], snd: '其音如磬', at: 'back', d: L => `水里快 ${30 * L}%；能游过五蜕外海；在水里吸得远两成` },
  tails: { n: '多尾', ph: ['三尾', '六尾', '九尾'], snd: '其音如婴儿', at: 'rear', d: L => `吸得远 ${15 * L}%` },
  shell: { n: '龟甲', ph: ['龟背', '龟背', '玄甲'], snd: '其音如判木', at: 'back', d: L => `挨打少 ${10 * L}%` },
  horn:  { n: '角', ph: ['有角', '二角', '四角'], snd: '其音如鸣雁', at: 'head', d: L => `冲撞开打时对面先愣 ${(1 + 0.5 * L).toFixed(1)} 秒；咬 +${6 * L}%` },
  fang:  { n: '虎牙', ph: ['虎牙', '虎牙爪', '虎牙钩爪'], snd: '其音如鼓', at: 'mouth', d: L => `咬 +${12 * L}%` },
  arms:  { n: '长臂', ph: ['长臂', '长臂善投', '长臂善搏'], snd: '其音如斫木', at: 'front', d: L => `对面残血到 ${4 * L}% 更多时就能「吞」；吞下回 ${5 * L}% 气血` },
  face:  { n: '人面', ph: ['人面', '人面人目', '人面而笑'], snd: '其音如人', at: 'head', d: L => `凶性涨得快 ${25 * L}%；小东西 ${20 * L}% 晚一点才被你吓跑` },
  snake: { n: '蛇尾', ph: ['蛇尾', '虺尾', '双蛇尾'], snd: '其音如豚', at: 'rear', d: L => `咬上带毒：三秒里每秒掉它 ${2 * L}% 气血` },
  hoof:  { n: '马蹄', ph: ['马蹄', '四蹄', '六足'], snd: '其音如谣', at: 'feet', d: L => `走得快 ${8 * L}%；「冲」转好快 ${12 * L}%` },
  eye:   { n: '一目', ph: ['一目', '一目而赤', '一目当额'], snd: '其鸣自詨', at: 'head', d: L => `看得远 ${(0.8 * L).toFixed(1)} 格` },
};
var PART_LV = [30, 120, 300];          // 攒多少分长出来、长到二重、三重
var PART_PT = { fry: 1, gulp: 3, kill: 4, tun: 4, boss: 15, pounce: 4 };
var PART_SLOTS = 3;
// 哪种异兽给哪样部件
var PART_SRC = {
  wenyao: ['wing', 'fin'], guanguan: ['wing'], chiru: ['fin', 'face'], ershu: ['tails'], jingwei: ['wing'], manman: ['wing', 'eye'],
  heluo: ['fin'], lushu: ['hoof'], qiyu: ['wing', 'tails'], fuzhu: ['horn', 'hoof'], xuangui: ['shell', 'snake'], yu: ['wing'], lili: ['hoof'],
  mingshe: ['snake', 'wing'], gudiao: ['wing', 'horn'], huan: ['eye', 'tails'], jufu: ['arms'], xieju: ['fang'], mengji: ['fang'], jiao2: ['horn'],
  shangao: ['hoof'], zhuyan: ['arms'], huahuai: ['arms'], bo: ['horn', 'fang'], zhuhuai: ['horn', 'face'], si: ['horn', 'shell'], heyu: ['face'],
  xiao: ['arms'], aoyin: ['horn'], fei: ['eye', 'snake'], qinyuan: ['wing'], tiangou: ['fang'], xingxing: ['arms'], jiao: ['fin', 'fang'],
  qizhong: ['wing'], bingfeng: ['shell'],
  laochan: ['face'], shanxiao: ['arms', 'face'], bashe: ['snake'], yayu: ['fang', 'face'], kaiming: ['face', 'fang'], lingyu: ['fin', 'face'],
};
// 形态写进描述时「其状如 X」的 X
var FORM_RU = { chong: '虫', jinjia: '甲虫', qinghui: '虺', xuanchan: '蟾', chiyi: '蜥', fenshu: '鼠', zheng: '赤豹', jiuwei: '狐', hujiao: '鱼',
  bifang: '鹤', dangkang: '豚', qiongqi: '虎', longzhi: '狐', huashe: '豺', feiyi: '蛇', xiqu: '牛', xingtian: '人', kui: '牛', xiangliu: '蛇', dijiang: '黄囊', taotie: '羊' };

// ---------- 吞噬之力：体型每到 3 的倍数（6 起）三选一 ----------
var BOONS = {
  xi:    { n: '吸得远', d: '吸的那一圈大 12%', max: 3 },
  lian:  { n: '连吞久', d: '连吞断得慢：多给 0.6 秒', max: 3 },
  tang:  { n: '蹚水不慢', d: '蹚水不减速', max: 1 },
  tui:   { n: '腿脚快', d: '地图上走得快 6%', max: 3 },
  chong: { n: '冲得勤', d: '「冲」转好快 15%', max: 3 },
  daxi:  { n: '大吸久', d: '「大吸」多吸 0.4 秒，圈大 10%', max: 2 },
  pi:    { n: '皮厚', d: '气血 +10%', max: 3 },
  ya:    { n: '牙利', d: '牙力 +8%', max: 3 },
  xiong: { n: '凶性旺', d: '凶性涨得快 20%', max: 2 },
  tun:   { n: '吞得早', d: '对面残血再多 3% 就能「吞」', max: 2 },
  hui:   { n: '回血快', d: '不打的时候回血快一半', max: 2 },
  ling:  { n: '灵气足', d: '吞小东西加灵的几率 +15%', max: 2 },
  yan:   { n: '看得远', d: '看得远 0.6 格', max: 2 },
  shan:  { n: '闪得准', d: '「闪」的时机宽 0.15 秒', max: 2 },
  yi:    { n: '异变快', d: '长部件的分 +25%', max: 2 },
};
// ---------- 五经通：图鉴里一经的异兽全见过，以后每局都有的小加成 ----------
var JING_BONUS = {
  木: { n: '东山经通', d: '走得快 5%' },
  火: { n: '南山经通', d: '开局体型 +1' },
  金: { n: '西山经通', d: '吸的那一圈大 10%' },
  水: { n: '北山经通', d: '气血 +8%' },
  土: { n: '中山经通', d: '连吞断得慢：多给 0.5 秒' },
};

// ================= 第六版：难度、异兽现世、烛龙昼夜 =================
// ---------- 难度：开局挑。越难，挑吞噬之力时多一样可选、部件长得快，图鉴上记一笔 ----------
var DIFFS = [
  { n: '平常', seal: '', foeDmg: 1, foeHp: 1, hunterT: 1, hunterUp: 0, deathLv: 1, boonN: 3, partK: 1,
    d: '照常吞。', r: '' },
  { n: '凶险', seal: '险', foeDmg: 1.2, foeHp: 1.1, hunterT: 0.75, hunterUp: 1, deathLv: 1, boonN: 4, partK: 1.25,
    d: '异兽咬得重两成、皮厚一成；天敌来得勤、大一级。', r: '吞噬之力四选一；部件长得快 25%；图鉴记「险」' },
  { n: '炼狱', seal: '狱', foeDmg: 1.35, foeHp: 1.2, hunterT: 0.62, hunterUp: 2, deathLv: 1, boonN: 4, partK: 1.5, freeBoon: 1,
    d: '异兽咬得重三成五、皮厚两成；天敌隔一会儿就来、大两级。', r: '开局送一样吞噬之力；四选一；部件长得快 50%；图鉴记「狱」' },
];
// ---------- 异兽现世，天下有变：《山海经》里「见则……」的，出来一只，地图跟着变一分钟 ----------
// sp：兆兽是哪种；up：比你大几级；beh：它怎么走；fx：地图上变什么
var OMENS = {
  shui: { n: '大水', sp: 'fuzhu', up: 0, beh: 'timid', spd: 1.5, q: '有兽焉，其状如白鹿而四角，名曰夫诸，见则其邑大水。', src: '《中山经》敖岸之山',
    d: '池塘漫开两格，蹚水慢；鱼群涌上来。水退了，搁浅的鱼大一点也能一口吞。', got: '吞了夫诸：大补一口' },
  han:  { n: '大旱', sp: 'mingshe', up: 3, beh: 'hunt', spd: 1, q: '其中多鸣蛇，其状如蛇而四翼，其音如磬，见则其邑大旱。', src: '《中山经》鲜山',
    d: '水干了：池底能走，鱼搁在泥上，比你小一点的也一口能吞；天热，回血慢一半。鸣蛇会追你。', got: '吞了鸣蛇：水回来了' },
  yi:   { n: '大疫', sp: 'fei', up: 4, beh: 'wander', spd: 0.5, q: '有兽焉，其状如牛而白首，一目而蛇尾，其名曰蜚，行水则竭，行草则死，见则天下大疫。', src: '《东山经》太山',
    d: '疫气四处飘：异兽全病了（气血少三成五、走得慢），你站进疫气里也掉血。', got: '吞了蜚：疫气散了' },
  bing: { n: '大兵', sp: 'zhuyan', up: 2, beh: 'wander', spd: 1, q: '有兽焉，其状如猿，而白首赤足，名曰朱厌，见则大兵。', src: '《西山经》小次之山',
    d: '异兽互相厮杀：到处是打残了的，去捡。', got: '吞了朱厌：兵戈止了' },
  rang: { n: '大穰', sp: 'jiao2', up: 1, beh: 'timid', spd: 1.5, q: '有兽焉，其状如犬而豹文，其角如牛，其名曰狡，其音如吠犬，见则其国大穰。', src: '《西山经》玉山',
    d: '大丰收：小东西多一半、长得肥，灵果满地。吞了狡多挑一样吞噬之力。', got: '吞了狡：多挑一样吞噬之力' },
};
var OMEN_DUR = 60;
// ---------- 烛龙昼夜：「钟山之神，名曰烛阴，视为昼，瞑为夜」 ----------
var ZHULONG = { day: 150, night: 70, fade: 6, q: '钟山之神，名曰烛阴，视为昼，瞑为夜，吹为冬，呼为夏，不饮，不食，不息，息为风。', src: '《海外北经》' };

// ================= 第七版：五蜕五种场景、名山大川、云底下的东西 =================
// 每一蜕长什么样（生成地图时按这个来；画的时候也看它）
var SCENES = {
  1: { n: '草泽', d: '水网连着芦苇荡，满地烂泥' },
  2: { n: '山涧', d: '一条大河从北往南，瀑布、石滩、独木桥' },
  3: { n: '青山', d: '大片林子，林间空地，参天古树，山坡上有断崖' },
  4: { n: '群山', d: '山脊隔开五方：西边冰原、南边赤水、北边黑水、东边扶桑林、中间流沙' },
  5: { n: '山海', d: '一片海，中间和四方各一座大岛，浅滩连着；海里有大壑' },
};
// 名山大川：每一蜕两处，一开局就标在山海图上。k 是它管什么
var MARKS = {
  zhaoyao:  { n: '招摇之山', st: 1, el: '火', k: 'zhaoyao', q: '南山经之首曰䧿山。其首曰招摇之山……有草焉，其状如韭而青华，其名曰祝余，食之不饥。有木焉，其状如穀而黑理，其华四照，其名曰迷穀，佩之不迷。', src: '《南山经》',
    d: '迷穀：整张图的云散开。祝余：气血回满（九十秒一次）' },
  qingqiu:  { n: '青丘', st: 1, el: '木', k: 'feast', q: '又东三百里，曰青丘之山……有鸟焉，其状如鸠，其音若呵，名曰灌灌，佩之不惑。', src: '《南山经》',
    d: '灌灌扎堆的地方：在这一圈里吞小东西，经验翻倍' },
  tanggu:   { n: '汤谷', st: 2, el: '木', k: 'bath', q: '汤谷上有扶桑，十日所浴，在黑齿北。居水中，有大木，九日居下枝，一日居上枝。', src: '《海外东经》',
    d: '泡在汤里：每秒回 6% 气血，攒木灵' },
  danxue:   { n: '丹穴之山', st: 2, el: '火', k: 'peace', q: '丹穴之山……有鸟焉，其状如鸡，五采而文，名曰凤皇……是鸟也，饮食自然，自歌自舞，见则天下安宁。', src: '《南山经》',
    d: '见了凤皇：九十秒天下安宁——天敌退走，凶的不追你' },
  jianmu:   { n: '建木', st: 3, el: '土', k: 'climb', q: '有木，青叶紫茎，玄华黄实，名曰建木，百仞无枝……大皞爰过，黄帝所为。', src: '《海内经》',
    d: '爬上建木：吃一颗黄实（体型经验一大口），四下看得清清楚楚（整张图云散）' },
  zhongshan:{ n: '钟山', st: 3, el: '水', k: 'clock', q: '钟山之神，名曰烛阴，视为昼，瞑为夜，吹为冬，呼为夏。', src: '《海外北经》',
    d: '请烛龙睁眼或者闭眼：昼夜马上换（一百秒一次）' },
  kunlun:   { n: '昆仑之丘', st: 4, el: '金', k: 'undying', q: '海内昆仑之虚，在西北，帝之下都……面有九门，门有开明兽守之，百神之所在。', src: '《海内西经》',
    d: '开明兽守着门。进去吃不死树的果：这一蜕死一次不掉体型' },
  wozhiye:  { n: '沃之野', st: 4, el: '木', k: 'eggs', q: '有沃之国，沃民是处。沃之野，凤鸟之卵是食，甘露是饮。凡其所欲，其味尽存。', src: '《大荒西经》',
    d: '三颗凤鸟卵（大补），一口甘露（气血回满）' },
  dahe:     { n: '大壑', st: 5, el: '水', k: 'whirl', q: '东海之外大壑，少昊之国。', src: '《大荒东经》',
    d: '海上的大漩涡：跳进去，被冲到最远、凶兽还在的那座岛' },
  penglai:  { n: '蓬莱', st: 5, el: '木', k: 'undying', q: '蓬莱山在海中。', src: '《海内北经》',
    d: '仙山：这一蜕死一次不掉体型；山上灵泉不断' },
};
// 云底下藏着的：每一蜕三张残卷、两处宝穴、两副骸骨
var CACHES = {
  scroll: { n: '山海图残卷', d: '一蜕三张，凑齐了再把两处名山都走到：这一蜕的山海图就全了' },
  cave:   { n: '宝穴', d: '三颗灵果、几点灵、回两成气血' },
  bones:  { n: '古兽骸骨', d: '身上一样部件多攒 25 分' },
};
