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
  yi:     { n: '蚁', spr: 'sh_ant', s: [1, 5], beh: 'wander', spd: 1, tint: true, sk: 'qunyao', pack: 2 },
  can:    { n: '蚕', spr: 'icesilkworm', s: [1, 6], beh: 'timid', spd: 0.5, tint: true, sk: 'zaisheng' },
  jia:    { n: '甲虫', spr: 'sh_jiachong', s: [2, 8], beh: 'wander', spd: 0.5, tint: true, sk: 'yingke', m: { def: 1.4 } },
  meng:   { n: '蠓', spr: 'mosquito', s: [3, 9], beh: 'wander', spd: 1.5, fly: 1, tint: true, sk: 'xixue', m: { hp: 0.8 } },
  zhu:    { n: '蛛', spr: 'spider', s: [6, 12], beh: 'hunt', spd: 1, tint: true, sk: 'tusi' },
  wa:     { n: '蛙', spr: 'toad', s: [8, 14], beh: 'hunt', spd: 1, tint: true, sk: 'shuijian', swim: 1 },
  shu:    { n: '鼠', spr: 'rat', s: [9, 15], beh: 'timid', spd: 1.5, tint: true, sk: 'lingwei' },
  she:    { n: '蛇', spr: 'snake', s: [11, 18], beh: 'hunt', spd: 1, tint: true, sk: 'duya', swim: 1 },
  yi2:    { n: '蜴', spr: 'lizard', s: [13, 19], beh: 'wander', spd: 1, tint: true, sk: 'tuhuo' },
  ya:     { n: '鸦', spr: 'crow', s: [15, 22], beh: 'wander', spd: 1.5, fly: 1, tint: true, sk: 'sihe' },
  fu:     { n: '蝠', spr: 'bat', s: [17, 24], beh: 'wander', spd: 1.5, fly: 1, tint: true, sk: 'chiji', m: { hp: 0.85 } },
  hu:     { n: '狐', spr: 'fox', s: [18, 25], beh: 'timid', spd: 1.5, tint: true, sk: 'yin' },
  lang:   { n: '狼', spr: 'hound', s: [21, 29], beh: 'hunt', spd: 1, tint: true, sk: 'qunyao', pack: 1, m: { atk: 0.9 } },
  zhi:    { n: '豕', spr: 'boar', s: [25, 33], beh: 'wander', spd: 1, tint: true, sk: 'chong', m: { hp: 1.3 } },
  bao:    { n: '豹', spr: 'leopard', s: [29, 37], beh: 'hunt', spd: 1.5, tint: true, sk: 'pu' },
  yuan:   { n: '猿', spr: 'snowape', s: [31, 39], beh: 'wander', spd: 1, tint: true, sk: 'hou' },
  xiong:  { n: '熊', spr: 'bear', s: [34, 42], beh: 'wander', spd: 1, tint: true, sk: 'sihe', m: { hp: 1.4 } },
  si:     { n: '兕', spr: 'bull', s: [37, 45], beh: 'wander', spd: 1, tint: true, sk: 'chong', m: { def: 1.3 } },
  langw:  { n: '狼王', spr: 'wolfking32', s: [41, 50], beh: 'hunt', spd: 1, tint: true, sk: 'hou' },
  zhum:   { n: '蛛母', spr: 'spiderqueen32', s: [44, 53], beh: 'hunt', spd: 1, tint: true, sk: 'tusi' },
  juyuan: { n: '巨猿', spr: 'yeti', s: [47, 56], beh: 'wander', spd: 1, tint: true, sk: 'zaisheng', m: { hp: 1.3 } },
  jingpo: { n: '晶魄', spr: 'crystalgolem', s: [49, 58], beh: 'wander', spd: 0.5, tint: true, sk: 'jianci', m: { def: 1.5 } },

  // 名兽：只在自己那一方
  qinyuan: { n: '钦原', spr: 'wasps', s: [20, 28], beh: 'hunt', spd: 1.5, fly: 1, el: '金', sk: 'duya', named: 1,
    q: '有鸟焉，其状如蜂，大如鸳鸯，名曰钦原，蠚鸟兽则死，蠚木则枯。', src: '《西山经》昆仑之丘' },
  tiangou: { n: '天狗', spr: 'snowwolf', s: [15, 23], beh: 'wander', spd: 1.5, el: '金', sk: 'hou', named: 1,
    q: '有兽焉，其状如狸而白首，名曰天狗，其音如榴榴，可以御凶。', src: '《西山经》阴山' },
  xingxing: { n: '狌狌', spr: 'monkey', s: [14, 20], beh: 'timid', spd: 1.5, el: '木', sk: 'yin', named: 1,
    q: '有兽焉，其状如禺而白耳，伏行人走，其名曰狌狌，食之善走。', src: '《南山经》招摇之山' },
  mumei: { n: '木魅', spr: 'treant', s: [26, 34], beh: 'hunt', spd: 0.5, el: '木', sk: 'zaisheng', named: 1, m: { hp: 1.3 },
    say: '老树成精，根须当脚，慢，但是一抓住就不放。' },
  jiao: { n: '蛟', spr: 'croc', s: [22, 30], beh: 'hunt', spd: 1, el: '水', sk: 'xixue', named: 1, swim: 1,
    say: '潭底的蛟，平时只露两只眼睛。' },
  bingpo: { n: '冰魄', spr: 'iceshard', s: [10, 16], beh: 'wander', spd: 1, fly: 1, el: '水', sk: 'bingxi', named: 1,
    say: '北边水里结出来的寒气，凝成了形。' },
  huojing: { n: '火精', spr: 'fireling', s: [6, 12], beh: 'wander', spd: 1, el: '火', sk: 'tuhuo', named: 1,
    say: '地火冒出来的一团精怪，碰一下烫一下。' },
  huodou: { n: '祸斗', spr: 'lavadog', s: [24, 32], beh: 'hunt', spd: 1.5, el: '火', sk: 'sihe', named: 1,
    say: '南方的异犬，吃火，拉出来的也是火。' },
  yanba: { n: '炎魃', spr: 'magmagolem32', s: [42, 50], beh: 'wander', spd: 0.5, el: '火', sk: 'tuhuo', named: 1, m: { hp: 1.3, def: 1.2 },
    say: '旱魃一类的东西，走到哪里，哪里就不下雨。' },
  shipo: { n: '石魄', spr: 'stoneguard', s: [30, 38], beh: 'wander', spd: 0.5, el: '土', sk: 'zuandi', named: 1, m: { def: 1.5 },
    say: '中山的老石头，站久了，会走了。' },
};

// ---------- 霸主 ----------
// 每一蜕一只，守在一方的巢里。吞了它：一大口体型经验 + 挑一样本事
var BOSSES = {
  1: { id: 'laochan', n: '老蟾', sk: 'shuijian', spr: 'toadking', s: 10, big: 1.5, m: { hp: 1.8, atk: 1.0, def: 1.05 },
    say: '草泽里活得最久的一只，舌头一卷就是一片。' },
  2: { id: 'shanxiao', n: '山魈', sk: 'hou', spr: 'shanxiao', s: 20, big: 1.5, m: { hp: 1.8, atk: 1.0, def: 1.05 },
    say: '山涧里的山魈，见人就笑，笑完就吃。' },
  3: { id: 'bashe', n: '巴蛇', sk: 'duya', spr: 'snake', tint: { h: 175, s: 0.5, l: -0.22 }, s: 30, big: 1.8, m: { hp: 1.8, atk: 1.0, def: 1.05 },
    q: '巴蛇食象，三岁而出其骨。', src: '《海内南经》' },
  4: { id: 'yayu', n: '窫窳', sk: 'chong', spr: 'bull', tint: { h: 355, s: 1.1, l: -0.06 }, s: 40, big: 1.8, m: { hp: 1.8, atk: 1.0, def: 1.05 },
    q: '有兽焉，其状如牛，而赤身、人面、马足，名曰窫窳，其音如婴儿，是食人。', src: '《北山经》少咸之山' },
};
// 第五蜕的四方凶兽：除了你自己变成的那只，另外四只各守一方
var GREAT = { 金: 'xingtian', 木: 'kui', 水: 'xiangliu', 火: 'dijiang', 土: 'taotie' };
var GREAT_SIZE = 42, GREAT_UP = 3;   // 第一只 42，每吞掉一只，剩下的各 +3
var GREAT_M = { hp: 2.5, atk: 1.05, def: 1.1 };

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
  taotie:   { n: '吞天', t: 2.6, d: '你气血不到三成五就被一口吞掉，不然牙力×2.0' },
};
// 战斗：伤害整体乘这个，打得慢一点、有时间按招
var BAT = { K: 0.35, fK: [1.0, 1.15, 1.3, 1.3, 1.3], pIv: 1.4, foeIv: { 0.5: 2.0, 1: 1.6, 1.5: 1.3 }, charge: 1.2, tunAt: { 0: 0.3, 1: 0.2, 2: 0.15 }, maxFoes: 3 };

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
