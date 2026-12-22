/* ================= 第二个十人团本：天倾墟（40 级，要幽都狱的紫装；帮手「寅」） =================
   水神撞断了撑天的柱子，天往西北倾、地往东南陷。断柱砸下来的地方成了一片废墟：最外头是被柱石压塌的古林（坠柱林），往里是倒灌的逆流深渊（逆流渊），
   再往里是被天火烧焦的高台（焚天台），最里面是断柱的残基——水神还在那儿一头一头地撞。
   跟幽都狱一样用乙的大地图（21_raidmap.js、36_raidmap.js）：RAID_MAP.tianqing 一张图四个区域，绕着断柱的残基转一圈往里走（坠柱林 → 逆流渊 → 焚天台 → 断柱残基）。
   第一步做了前两个区域的四个首领，第二步做后两个区域的四个首领（一共八个）。机制在 23_mech7.js「首领的机制（七）」：
   一号 犀渠：抵角（它盯着离它最远的那个人，到点冲过去——副坦跑到最远处去接，别人别比他远、别站在中间）、撼林（场边的大树朝里倒——看倒影躲开）；
   二号 鲲鹏：坠海（七成、四成血各塌一块场地，塌了的是海、站不上去）、比翼 / 分飞（两个人被羽线连住：金线要靠在一起，青线要分开跑——场地越塌越难分开）；
   三号 相柳：九首（身边长着几个头，头越多它越难打、齐啸越疼——先砍头）、封颈（砍掉的头留一截断颈，有人站上去封住；不封过一会儿长出两个）、九首齐啸（全团掉血，按头数算）；
   四号 沉渊三祝（议会战，三个人形首领一起打）：同源（三个祝靠在一起互相护着、回血——两个坦克把两个祝拉开，第三个站在石台上不动）、承咒（死了一个，剩下的接过它的咒、更凶——击杀顺序有讲究），
        沉祝的沉锁（两个人锁在一起，要靠拢）、腥祝的腥雨（几道腥雨从场边扫进来，躲开）、潮祝的逆潮（一股水冲向最远的人，副坦去接）——前面学过的三样，这里叠在一起。
   五号 祝融：炎吐熔核（地上冒出熔核，到点就炸——只有祝融的火能把它烧掉：坦克把它的脸转向熔核）、焚心（几个人身上烧起来，越烧越疼——治疗把他们奶回八成以上才灭）；
   六号 叛将（人形）：铁甲（披上铁甲只挨一成——去场边的弩车站一会儿，一箭射穿，晕住、破绽）、斩将（把一个人拉进圈里单挑十秒，圈外的人进不去；它的亲卫这时冲出来——坦克接住）；
   七号 蚩尤：五兵（矛、斧、钺三种兵器轮着用：矛刺穿坦克身后一条线、斧子劈前面大半圈、钺斩血最少的人——各有各的站法）、大雾（满场大雾，只有指南车那一圈亮的地方不掉血——跟着车走，坦克把它也带进来）；
   八号 共工（最后一战，三个阶段，前面学过的都要用上）：触柱（场里四根残柱，它低头冲一根——副坦挡在柱子前面接住；没接住柱子断了，天往西北倾一截）、
        天倾（断的柱子越多地越斜，所有人往西北滑，西北边是倒灌的洪水——往上坡走）；七成血起加上水锁（羽线）和天裂（躲倒下的柱影）；四成血起再塌一块场地（坠海）、洪荒（全团掉血越来越疼）。
   进门要打倒过幽都狱最后一个首领，或者平均装等到 45。
   数值照旧写的是 10 级时的数，按 lvK(40) 缩放；小怪再乘地图的 hpK / dmgK。随机数、三角函数的规矩照旧（只在 23_mech7.js 的内核里取）。 */
// —— 一区「坠柱林」的小怪：犀渠、鲲鹏两个首领的招，先在小怪身上学一遍（键名都带 tq_） ——
MOB.tq_bingfeng = { n: '撞林并封', art: ['dy', 'bingfeng', 1.6], hp: 5600, dmg: 210, iv: 2, spd: 120, r: 19, aggro: 150,
  m7: [{ k: 'gore', n: '冲林', cd: 15, first: 5, warn: 2.4, w: 70, hit: .45, tank: .2, path: .15, max: 560 }] };      // 两头的野猪：冲离它最远的人——副坦站远点去接（犀渠「抵角」的小样）
MOB.tq_jufu = { n: '掷木举父', art: ['dy', 'jufu', 1.6], hp: 3600, dmg: 160, iv: 1.8, spd: 130, r: 15, aggro: 170,
  m7: [{ k: 'lanes', n: '掷木', cd: 14, first: 5, warn: 2.2, cnt: 2, w: 54, dmg: 520, r: 300, stun: .6 }] };      // 会扔东西的猿：抡起断木砸过来——看地上的影子躲（犀渠「撼林」的小样）
MOB.tq_min = { n: '寒羽鴖', art: ['dy', 'min', 2], hp: 2600, dmg: 70, iv: 2, spd: 125, r: 14, aggro: 190, ranged: 330, noauto: 1, prio: 2,
  abil: [{ k: 'cast', n: '寒羽', eff: 'bolt', cast: 2.1, dmg: 430, cd: 4.6, first: 1.4, intr: 1 }] };      // 翠羽赤嘴的鸟：读条射寒羽——打断
MOB.tq_manman = { n: '缚羽蛮蛮', art: ['dy', 'jiegou', 2, 'hue-rotate(170deg) saturate(.8)'], hp: 3400, dmg: 150, iv: 1.7, spd: 140, r: 15, aggro: 160,
  m7: [{ k: 'tether', n: '缚羽', cd: 18, first: 6, t: 6, near: 90, far: 300, pct: .14, stun: 1, pairs: 1 }] };      // 一只翅膀一只眼的鸟：拿羽线把两个人连上（鲲鹏「比翼 / 分飞」的小样）
// —— 二区「逆流渊」的小怪 ——
MOB.tq_hui = { n: '断尾化蛇', art: ['dy', 'huashe', 1.5, 'hue-rotate(40deg) saturate(1.2)'], hp: 3600, dmg: 170, iv: 1.6, spd: 135, r: 15, aggro: 150,
  m7: [{ k: 'regrow', n: '蜕', t: 6, seal: 1, r: 44, back: .5 }] };      // 人面豺身鸟翼蛇行：打死了留一张蜕，6 秒内没人踩上去封住就从蜕里再爬出来（相柳「封颈」的小样）
MOB.tq_xixi = { n: '同游鳛鳛', art: ['dy', 'xixi', 1.9], hp: 4200, dmg: 175, iv: 1.8, spd: 125, r: 16, aggro: 150,
  m7: [{ k: 'bond', near: 220, guard: .5, heal: .012 }] };      // 十只翅膀的鱼：两条游在一起互相护着（挨的伤害减半、慢慢回血）——拉开打（三祝「同源」的小样）
MOB.tq_cong = { n: '沉渊祝从', art: ['human', 'tq_cong', 1.1], hp: 2600, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2,
  abil: [{ k: 'cast', n: '逆流咒', eff: 'bolt', cast: 2.1, dmg: 430, cd: 4.6, first: 1.3, intr: 1 }],
  m7: [{ k: 'inherit', dmg: 1.3 }] };      // 三祝的门人：死一个，剩下的更凶（三祝「承咒」的小样）
// —— 一号：犀渠 ——
MOB.tq_xiqu = { n: '撼林 · 犀渠', boss: 1, raid: 1, art: ['dyb', 'xiqu', 1.35], hp: 660000, dmg: 1540, iv: 1.9, spd: 105, r: 40, enrage: 235,
  abil: [{ k: 'cone', n: '顶角', range: 200, half: .85, wind: 1.3, dmg: 2050, cd: 10, first: 6 }],                     // 常出的正面顺劈：坦克把它的头背对大家
  m7: [{ k: 'gore', n: '抵角', cd: 24, first: 12, warn: 3, w: 80, hit: 1.05, tank: .55, path: .49 },                  // 盯着离它最远的人，3 秒后冲过去：最远的是坦克挨四成二，别人挨一倍多（必死）；冲的路上的人挨三成
    { k: 'lanes', n: '撼林', cd: 22, first: 18, warn: 2.4, cnt: 5, w: 66, dmg: 2100, stun: .8 },                     // 一跺脚，场边五棵大树朝场子里倒：看地上的倒影躲开（砸到挨一下、晕一下）
    { k: 'rampage', at: .3, cdK: .65 }] };                                                                               // 三成血以下：抵角、撼林来得更勤
// —— 二号：鲲鹏 ——
MOB.tq_kunpeng = { n: '垂天 · 鲲鹏', boss: 1, raid: 1, art: ['dyb', 'kunpengB', 1.9], hp: 770000, dmg: 1620, iv: 1.9, spd: 100, r: 44, enrage: 263,
  abil: [{ k: 'cast', n: '覆海长鸣', eff: 'raidShock', cast: 3, pct: 0.61, wave: 0.86, cd: 33, first: 17, intr: 1 }, { k: 'cone', n: '垂天之翼', range: 220, half: 1, wind: 1.3, dmg: 2140, cd: 11, first: 6 }],
  m7: [{ k: 'collapse', n: '坠海', at: [.7, .4], warn: 5, r0: 95, pct: .83, stun: 2 },                                  // 七成、四成血：场地四块（东南西北）塌一块进北冥海，预警 5 秒；没出来挨七成、晕 2 秒；塌了的站不上去
    { k: 'lanes', n: '坠羽', cd: 22, first: 14, warn: 2.4, cnt: 5, w: 66, dmg: 1980, stun: .6 },
    { k: 'tether', n: '羽缚', cd: 20, first: 8, t: 6.5, near: 90, far: 320, pct: .76, stun: 1.5, pairs: 2, more: .45 }] };      // 两个人连上羽线：金线「比翼」要靠到 90 码以内，青线「分飞」要离开 320 码；没做到两人各挨五成五、晕一下。四成五血以下一次连三对
// —— 三号：相柳（不会走，身边长着头） ——
MOB.tq_xiangliu = { n: '九首 · 相柳', boss: 1, raid: 1, art: ['dyb', 'xiangliu', 1.3], hp: 420000, dmg: 1590, iv: 1.9, spd: 0, r: 46, enrage: 285,
  abil: [{ k: 'cone', n: '巨口', range: 210, half: .8, wind: 1.3, dmg: 1970, cd: 11, first: 6 }],
  m7: [{ k: 'heads', mob: 'tq_shou', start: 3, max: 6, ring: 190, regrow: 10, seal: 1.5, sr: 50, blood: .081, cut: .18, floor: .28, grow: 40 },      // 开打时三个头；砍掉一个留一截断颈：10 秒内有人站上去 1.5 秒封住，不然长出两个（最多六个）。每个头让它少挨一成八的伤害；每 40 秒自己再长一个
    { k: 'chorus', n: '九首齐啸', cd: 26, first: 14, warn: 2.4, pct: .124 }] };                                           // 读条 2.4 秒，全团每人掉「头数 × 4%」的血
MOB.tq_shou = { n: '相柳之首', art: ['dy', 'xuanshe', 2.2, 'hue-rotate(70deg) saturate(1.3) brightness(.9)'], hp: 40000, dmg: 260, iv: 2.2, spd: 0, r: 18, aggro: 900, ranged: 700, proj: 'vbolt', prio: 2 };      // 一个头：不会走，往人身上吐毒涎
// —— 四号：沉渊三祝（议会战：沉祝是这个场地的首领，另两个开打时一起上；三个都倒了才算打完） ——
MOB.tq_chen = { n: '沉祝 · 渌', boss: 1, raid: 1, art: ['human', 'tq_chen', 1.6], hp: 250000, dmg: 780, iv: 1.8, spd: 105, r: 22, enrage: 300,
  m7: [{ k: 'council', sib: [['tq_xing', .55, .1], ['tq_chao', 0, -.7]], near: 300, guard: .45, heal: .004, inh: 1.25 },      // 另两个祝的位置（按场地半径）；两个祝相距不到 300 码就「同源」：挨的伤害只剩四成五、每秒回 0.4% 血。死一个，剩下的接过它的咒、更凶两成五
    { k: 'tether', n: '沉锁', mode: 'near', cd: 26, first: 10, t: 6, near: 90, pct: .5, stun: 1.5, pairs: 1 }] };       // 两个人被水链锁住：6 秒内靠到 90 码以内
MOB.tq_xing = { n: '腥祝 · 沮', boss: 1, art: ['human', 'tq_xing', 1.6], hp: 250000, dmg: 780, iv: 1.8, spd: 105, r: 22,
  m7: [{ k: 'lanes', n: '腥雨', cd: 24, first: 14, warn: 2.4, cnt: 4, w: 60, dmg: 1150 }] };                           // 几道腥雨从场边扫进来：躲开
MOB.tq_chao = { n: '潮祝 · 涣', boss: 1, art: ['human', 'tq_chao', 1.6], hp: 225000, dmg: 0, iv: 2, spd: 0, r: 22, ranged: 900, noauto: 1,
  abil: [{ k: 'cast', n: '潮咒', eff: 'bolt', cast: 2.2, dmg: 620, cd: 5, first: 2 }],
  m7: [{ k: 'gore', n: '逆潮', still: 1, cd: 24, first: 7, warn: 3, w: 80, hit: .95, tank: .38, path: .28 }] };         // 站在石台上不动：一股逆流冲向离它最远的人——副坦当最远的那个
// —— 三区「焚天台」的小怪 ——
MOB.tq_yiji = { n: '燎原㺔即', art: ['dy', 'yiji', 1.6, 'saturate(1.4) hue-rotate(-12deg)'], hp: 3600, dmg: 165, iv: 1.6, spd: 145, r: 15, aggro: 160,
  m7: [{ k: 'kindle', n: '引火', cd: 16, first: 6, cnt: 1, hit: .15, base: .012, grow: .004, clear: .8, min: 2, max: 12, boom: .15 }] };      // 狐身鸟嘴、见了它就起火：给人身上点一把火，奶满了才灭（祝融「焚心」的小样）
MOB.tq_panzu = { n: '叛卒', art: ['human', 'tq_panzu', 1.15], hp: 4200, dmg: 190, iv: 1.6, spd: 135, r: 14, aggro: 160, abil: [{ k: 'cone', n: '横刀', range: 130, half: .8, wind: 1.2, dmg: 380, cd: 9, first: 4 }] };      // 跟着叛将反了的兵
MOB.tq_panshe = { n: '叛军弩手', art: ['human', 'tq_panshe', 1.1], hp: 2600, dmg: 120, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 360, proj: 'arrow' };
MOB.tq_qinwei = { n: '叛将亲卫', art: ['human', 'tq_qinwei', 1.25], hp: 5200, dmg: 230, iv: 1.7, spd: 140, r: 15, aggro: 200 };      // 斩将的时候冲出来的亲卫
// —— 四区「断柱残基」的小怪：蚩尤的兵、倒灌的水精 ——
MOB.tq_tongtou = { n: '铜头兵', art: ['human', 'tq_tongtou', 1.2], hp: 5400, dmg: 200, iv: 1.8, spd: 125, r: 16, aggro: 150,
  abil: [{ k: 'line', n: '长矛', wind: 1.1, len: 300, w: 48, dmg: 420, cd: 8, first: 3 }] };      // 铜头铁额的兵：一矛刺穿一条线（蚩尤「矛」的小样）
MOB.tq_fuyue = { n: '执钺兵', art: ['human', 'tq_fuyue', 1.2], hp: 5000, dmg: 210, iv: 2, spd: 125, r: 16, aggro: 150,
  abil: [{ k: 'cone', n: '大钺', range: 170, half: 1.4, wind: 1.3, dmg: 460, cd: 9, first: 4 }] };      // 抡大钺劈前面大半圈（蚩尤「斧」的小样）
MOB.tq_shuijing = { n: '倒灌水精', art: ['dy', 'xixi', 2, 'hue-rotate(160deg) saturate(.7) brightness(1.2)'], hp: 3400, dmg: 70, iv: 2, spd: 125, r: 15, aggro: 190, ranged: 330, noauto: 1, prio: 2,
  abil: [{ k: 'cast', n: '回流', eff: 'heal', cast: 2.4, pct: .25, cd: 8, first: 3, intr: 1 }, { k: 'cast', n: '水箭', eff: 'bolt', cast: 2, dmg: 420, cd: 5, first: 1.5, intr: 1 }] };      // 共工的水：给同伴回血，打断、先杀
// —— 五号：祝融（焚天台上的火神，被共工的洪水逼急了） ——
MOB.tq_zhurong = { n: '赤帝 · 祝融', boss: 1, raid: 1, art: ['dyb', 'zhurong', 1.35], hp: 640000, dmg: 1490, iv: 1.9, spd: 100, r: 42, enrage: 280,
  abil: [{ k: 'cast', n: '焚天', eff: 'raidShock', cast: 3, pct: 0.62, wave: 0.88, cd: 31, first: 13, intr: 1 }, { k: 'cone', n: '火鞭', range: 190, half: .8, wind: 1.2, dmg: 1890, cd: 10, first: 6 }],
  m7: [{ k: 'pyre', n: '熔核', cd: 26, first: 10, cnt: 3, t: 20, r: 40, pct: .48, enr: .12 },                                // 地上冒出三个熔核，20 秒后炸：全团掉三成五，祝融多凶一成二
    { k: 'lanes', n: '火柱', cd: 20, first: 18, warn: 2.4, cnt: 5, w: 66, dmg: 1980, stun: .6 },
    { k: 'breath', n: '炎吐', cd: 6, first: 4, warn: 1.1, range: 300, half: .5, dmg: 2040 },                                  // 冲着拉它的坦克喷一口火（正面一长条）：熔核在火里就烧没了——坦克把它的脸转向熔核
    { k: 'kindle', n: '焚心', cd: 26, first: 15, cnt: 4, hit: .46, base: .044, grow: .011, clear: .8, min: 3, max: 16, boom: .54 }] };     // 点三个人（不点坦克）身上起火：先烧掉三成，之后每秒掉 2%、越来越疼；治疗把他们奶回八成以上才灭（至少烧 3 秒），16 秒还没灭就炸
// —— 六号：叛将（人形）：天柱倒了，镇守焚天台的将军反了，投了共工 ——
MOB.tq_ge = { n: '烬甲 · 叔戈', boss: 1, raid: 1, art: ['human', 'tq_ge', 1.7], hp: 600000, dmg: 1670, iv: 1.8, spd: 110, r: 24, enrage: 290,
  abil: [{ k: 'cone', n: '断戟', range: 180, half: .85, wind: 1.2, dmg: 2220, cd: 10, first: 6 }],
  m7: [{ k: 'armor', n: '铁甲', cd: 38, first: 14, t: 20, dr: .1, load: 2.5, stun: 5, vuln: 1.3, vt: 8, enr: .15, balls: [[-.78, .4], [.78, .4]] },      // 披上铁甲 20 秒只挨一成：场边两架弩车，站上去 2.5 秒射一箭——铁甲碎了，晕 5 秒、8 秒里多挨三成。没射穿它更凶一成五
    { k: 'lanes', n: '箭雨', cd: 20, first: 20, warn: 2.3, cnt: 5, w: 60, dmg: 1980, stun: .6 },
    { k: 'duel', n: '斩将', cd: 44, first: 26, t: 10, r: 115, dk: .78, win: 1.25, guards: ['tq_qinwei', 2] }] };                 // 把一个人（不点坦克）拉进圈里单挑 10 秒：圈外的人进不去，它这时伤害减半；两个亲卫冲出来——坦克接住。圈里的人死了它更凶两成五
// —— 七号：蚩尤（兵主） ——
MOB.tq_chiyou = { n: '兵主 · 蚩尤', boss: 1, raid: 1, art: ['dyb', 'chiyou', 1.5], hp: 680000, dmg: 1550, iv: 1.9, spd: 105, r: 40, enrage: 282,
  m7: [{ k: 'stance', t: 16, list: ['spear', 'axe', 'yue'], spear: { iv: 3.2, len: 460, w: 56, warn: 1, dmg: 2190 }, axe: { iv: 3.6, r: 220, half: 1.45, warn: 1.1, dmg: 2100 }, yue: { iv: 6, r: 520, pct: .49 } },      // 五兵：矛（刺穿坦克身后一条线）、斧（劈前面大半圈）、钺（斩血最少的那个人四成二），22 秒换一种
    { k: 'fog', n: '大雾', cd: 42, first: 20, t: 18, r: 140, spd: 70, pct: .102 }] };                                         // 满场大雾 18 秒：指南车绕着场子走，只有车边 140 码亮——在亮光外每秒掉 6%
// —— 八号：共工（最后一战）：phase 写三个阶段，ph 写一招在哪几个阶段用 ——
MOB.tq_gonggong = { n: '怒触 · 共工', boss: 1, raid: 1, art: ['dyb', 'gonggong', 1.75], hp: 760000, dmg: 1740, iv: 1.9, spd: 100, r: 46, enrage: 420,
  abil: [{ k: 'cone', n: '怒首', range: 210, half: .85, wind: 1.3, dmg: 2260, cd: 11, first: 6 }],
  m7: [{ k: 'phase', at: [.7, .4], n: ['怒潮', '天倾'], cast: 3, pct: .39 },                                               // 七成、四成血：仰天长啸 3 秒（全团掉一成二），换下一阶段
    { k: 'ram', n: '触柱', cd: 24, first: 12, warn: 3.6, w: 90, dmg: 1600, tank: .595, tilt: 22, pillars: [[-.55, -.55], [.55, -.55], [.55, .55], [-.55, .55]] },      // 低头冲一根残柱：副坦站到柱子前面接住（挨五成）；没接住柱子断了，天往西北倾一截
    { k: 'tilt', dir: -2.36, water: 100, pct: .118 },                                                                       // 天倾：断一根柱子，所有人每秒往西北滑 22 码；西北边 100 码是洪水，每秒掉 8%
    { k: 'tether', n: '水锁', ph: [2, 3], cd: 26, first: 6, t: 6.5, near: 90, far: 320, pct: .665, stun: 1.5, pairs: 1, more: .3 },      // 二阶段起：鲲鹏的羽缚换成水链
    { k: 'lanes', n: '天裂', ph: [2, 3], cd: 22, first: 12, warn: 2.4, cnt: 5, w: 70, dmg: 1980, stun: .8 },                    // 二阶段起：天裂开，断柱的影子砸下来（犀渠的撼林）
    { k: 'collapse', n: '倾覆', at: [.3], warn: 5, r0: 110, pct: .7, stun: 2 },                                             // 三成血：再塌一块进洪水（鲲鹏的坠海）
    { k: 'ramp', n: '洪荒', ph: [3], iv: 5, pct: .145, grow: .016 }] };                                                     // 三阶段：每 5 秒全团掉血，一次比一次疼（2%、2.4%、2.8%……）
/* 副本。need：进门的条件（打倒过哪个首领，或者平均装等到多少） */
DUNGEON.tianqing = { n: '天倾墟', lv: 40, min: 40, size: 10, raid: 1, map: 'tianqing', m7: 1, need: { dg: 'youdu', il: 45 }, stages: [
  { n: '坠柱林', boss: 'tq_xiqu', mobs: [['tq_xiqu']] }, { n: '坠柱林', boss: 'tq_kunpeng', mobs: [['tq_kunpeng']] },
  { n: '逆流渊', boss: 'tq_xiangliu', mobs: [['tq_xiangliu']] }, { n: '逆流渊', boss: 'tq_chen', bn: '沉渊三祝', mobs: [['tq_chen']] },
  { n: '焚天台', boss: 'tq_zhurong', mobs: [['tq_zhurong']] }, { n: '焚天台', boss: 'tq_ge', mobs: [['tq_ge']] },
  { n: '断柱残基', boss: 'tq_chiyou', mobs: [['tq_chiyou']] }, { n: '断柱残基', boss: 'tq_gonggong', mobs: [['tq_gonggong']] }] };
/* 大地图：绕着断柱的残基转一圈往里走。坠柱林（南边一长条，入口在东南角）→ 逆流渊（西边一长条，往北走）→ 焚天台（北边一长条，往东走）→ 断柱残基（正中，从东北角的门进去）。
   残基跟坠柱林、逆流渊之间是没有门的墙——一进来隔着墙就看得见正中那根断柱。 */
// 天倾墟。外圈从东向西穿林、沿河逆流而上，越过熔炉后转入断柱内环。
RAID_MAP.tianqing=khLandSet({
  w:6000,h:5400,hpK:5,dmgK:1.7,
  regions:[
    {id:1,n:'坠柱林',scene:'gumu',x0:-3000,x1:3000,y0:1400,y1:2700,cp:[2750,2050],cols:4,order:[3,2,1,0]},
    {id:2,n:'逆流渊',scene:'xinghai',x0:-3000,x1:-1500,y0:-2700,y1:1400,cp:[-2250,1220],cols:1,order:[3,2,1,0]},
    {id:3,n:'焚天台',scene:'rongyan',x0:-1500,x1:3000,y0:-2700,y1:-1400,cp:[-1290,-2110],cols:4,order:[0,1,2,3]},
    {id:4,n:'断柱残基',scene:'jitan',x0:-1500,x1:3000,y0:-1400,y1:1400,cp:[2040,-1220],cols:2,order:[1,3,0,2]}
  ],
  walls:[
    {a:'h',at:1400,from:-3000,to:-1500,gate:{c:-2250,w:366,r:1}},
    {a:'h',at:1400,from:-1500,to:3000},
    {a:'v',at:-1500,from:-1400,to:1400},
    {a:'v',at:-1500,from:-2700,to:-1400,gate:{c:-2110,w:366,r:2}},
    {a:'h',at:-1400,from:-1500,to:3000,gate:{c:2040,w:366,r:3}}
  ],
  wards:[
    ['伐木营','避开掷木的倒影，副坦站远接冲林。'],
    ['坠柱林','躲开撼林倒木。击败犀渠后向西过渡口。'],
    ['断羽渡','先杀召集蛮蛮的寒羽鴖，到北端搭起浮渡。'],
    ['北冥云海','坠海时撤出碎裂区，清完双王从北边过河。'],
    ['逆流河口','浮渡引走鱼群。打死化蛇后记得踩住蛇蜕。'],
    ['九首毒泽','击杀蛇首并封颈，不让九首长回去。'],
    ['沉渊祭渠','击败祝从，在西岸放水，熄灭叛军营火。'],
    ['三祝水坛','先潮祝，再腥祝，最后沉祝。出东门上焚天台。'],
    ['铸火坊','避开燎原火线，从两侧绕开叛卒。'],
    ['祝融熔庭','用祝融的炎吐烧掉熔核，别漏断焚天。'],
    ['叛军弩营','击败弩手，在南侧扭转弩车，驱散战壕巡兵。'],
    ['斗将台','铁甲亮起时操作场边弩车。南门通往残基。'],
    ['迷雾战壕','执钺兵正在巡逻。扭转弩车能掩护队伍入场。'],
    ['五兵古阵','雾中跟紧指南车，避开五兵的矛与斧。'],
    ['天河闸','打穿闸口守兵，在西岸截流，冲走下游水精。'],
    ['断柱残基','守住断柱，天倾时向上坡移动。']
  ],
  spots:[
    {id:3,key:'ferry',label:'架起浮渡',dx:-245,dy:-390,guards:[4],withdraw:8,done:'浮渡顺流而下，河口鱼群被引开'},
    {id:7,key:'sluice',label:'开引水渠',dx:-493,dy:-98,guards:[10],withdraw:16,done:'水流涌入弩营，北侧的火兽已经退走'},
    {id:11,key:'volley',label:'扭转弩车',dx:80,dy:423,guards:[15],withdraw:19,done:'一轮弩箭越过战壕，执钺巡兵被逼退'},
    {id:15,key:'flood',label:'截断天河',dx:-625,dy:-106,guards:[21],withdraw:22,done:'闸口截流，水精和护卫被冲出战场'}
  ],
  arenas:[
    {boss:'tq_xiqu',reg:1,r:430,o:3},
    {boss:'tq_kunpeng',reg:1,r:470,o:6},
    {boss:'tq_xiangliu',reg:2,r:460,o:9},
    {boss:'tq_chen',reg:2,r:430,o:11},
    {boss:'tq_zhurong',reg:3,r:450,o:14},
    {boss:'tq_ge',reg:3,r:450,o:17},
    {boss:'tq_chiyou',reg:4,r:470,o:20},
    {boss:'tq_gonggong',reg:4,r:600,o:23}
  ],
  // 守军相对所在分区中心布置，pat 是两端巡逻点，call 为发令者与响应队列。
  packs:[
    {reg:1,o:1,land:1,at:[0,0],mobs:[['tq_bingfeng', -60, 0], ['tq_bingfeng', 60, 0], ['tq_jufu', 0, -60]]},
    {reg:1,o:2,land:1,pat:[[-409,-330],[-409,325]],mobs:[['tq_jufu', -40, 0], ['tq_jufu', 40, 0]]},
    {reg:1,o:4,land:3,at:[52,38],call:[0,5],mobs:[['tq_min', -70, 0], ['tq_min', 70, 0], ['tq_bingfeng', 0, -60]]},
    {reg:1,o:5,land:3,pat:[[-438,-300],[-438,240]],mobs:[['tq_manman', -40, 0], ['tq_manman', 40, 0], ['tq_min', 0, 50]]},
    {reg:2,o:7,land:5,at:[62,-48],mobs:[['tq_hui', -70, 0], ['tq_hui', 70, 0], ['tq_hui', 0, -60]]},
    {reg:2,o:8,land:5,pat:[[-395,-346],[392,-346]],mobs:[['tq_xixi', -45, 0], ['tq_xixi', 45, 0]]},
    {reg:2,o:10,land:7,at:[-80,-60],mobs:[['tq_cong', -80, 0], ['tq_cong', 80, 0], ['tq_cong', 0, -50], ['tq_xixi', 0, 60]]},
    {reg:3,o:12,land:9,at:[108,47],mobs:[['tq_yiji', -60, 0], ['tq_yiji', 60, 0], ['tq_panzu', 0, -60]]},
    {reg:3,o:15,land:11,at:[-130,94],mobs:[['tq_panzu', -60, 0], ['tq_panzu', 60, 0], ['tq_panshe', -40, -70], ['tq_panshe', 40, -70]]},
    {reg:3,o:16,land:11,at:[230,-283],mobs:[['tq_yiji', -50, 0], ['tq_yiji', 50, 0]]},
    {reg:4,o:18,land:13,at:[-105,-12],call:[2,19],mobs:[['tq_tongtou', -60, 0], ['tq_tongtou', 60, 0], ['tq_shuijing', 0, -60]]},
    {reg:4,o:19,land:13,pat:[[-657,312],[580,312]],mobs:[['tq_fuyue', -40, 0], ['tq_fuyue', 40, 0]]},
    {reg:4,o:21,land:15,at:[250,-86],mobs:[['tq_tongtou', -60, 0], ['tq_fuyue', 60, 0], ['tq_shuijing', 0, -60]]},
    {reg:4,o:22,land:15,at:[-245,301],mobs:[['tq_shuijing', -50, 0], ['tq_shuijing', 50, 0], ['tq_fuyue', 0, 60]]}
  ]
});
DG_LIST.push('tianqing');
DG_LIST.sort((a, b) => (DUNGEON[a].raid ? 1 : 0) - (DUNGEON[b].raid ? 1 : 0) || DUNGEON[a].lv - DUNGEON[b].lv);      /* 同小副本那句：按等级排、团本放最后（幽都狱在前、天倾墟在后：sort 是稳定的） */
RAID_BOSS.push('tq_xiqu', 'tq_kunpeng', 'tq_xiangliu', 'tq_chen', 'tq_zhurong', 'tq_ge', 'tq_chiyou', 'tq_gonggong');
// —— 掉落：紫装（q 3），每个首领三件，装等 50–51（比幽都狱高一档，武器再高一点）。d 是这件长什么样，给卯画上身和图标；RAID_THEME 是每个首领的主题色和标志物 ——
//   部位：犀渠 脚、槌盾、戒指｜鲲鹏 腿、弓、饰品｜相柳 头、法杖、戒指｜三祝 手、匕首、饰品｜祝融 手、法杖、饰品｜叛将 脚、剑盾、戒指｜蚩尤 头、槌盾、匕首、弓（兵主掉兵器）｜共工 胸、饰品、戒指（多掉一件）——布皮板每个部位各一件
Object.assign(DROP3, {
  tq_xiqu: [{ id: 'q1_feet', n: '撼林布履', slot: 'feet', at: 'cloth', d: '青黑厚布履，鞋头一枚弯弯的骨白犀角往上翘，鞋帮绣一圈碎裂的古木年轮，裂纹里透一线暗金，走一步脚边飘起两片枯叶。' },
    { id: 'q1_feet2', n: '渠蹄皮靴', slot: 'feet', at: 'leather', d: '青黑犀皮高靴，靴底做成分趾的牛蹄，踝上缠三道骨白皮绳，绳头各坠一截磨亮的断角，靴筒外侧压着年轮纹。' },
    { id: 'q1_feet3', n: '踏柱重靴', slot: 'feet', at: 'plate', d: '乌青重靴，靴面是一整块犀角磨成的护甲、前端一根短角向前冲，护胫上嵌着一圈被踏碎的古木年轮，碎缝里透暗金的光，后跟两枚骨白蹄钉。' },
    { id: 'q1_mace', n: '撼林角槌', slot: 'weapon', wt: 'mace', il: 51, d: '槌头是一只完整的青黑犀渠头骨，一根骨白长角朝前挺出、角根缠着断藤；配一面年轮纹的圆木盾，盾心钉一枚发暗金光的牛蹄铁。' },
    { id: 'q1_ring', n: '食人角戒', slot: 'ring', d: '一截骨白犀角磨成的戒指，外面箍一道青黑铁，内圈刻着一圈圈细细的年轮，戴久了会微微发烫。' }],
  tq_kunpeng: [{ id: 'q2_legs', n: '化羽长裤', slot: 'legs', at: 'cloth', d: '深海蓝的长裤，从脚踝往上，鱼鳞一层层化成云白的羽毛，裤脚的羽尖结着霜银，走起来像风里张开的翅尖。' },
    { id: 'q2_legs2', n: '鲲鳞皮裤', slot: 'legs', at: 'leather', d: '深蓝鲲鳞缀成的皮裤，每片鳞镶一道霜银边，膝上各一片展开的小翼，外侧一道云白的旋风纹一直卷到腰。' },
    { id: 'q2_legs3', n: '垂天腿甲', slot: 'legs', at: 'plate', d: '深海蓝鳞甲，膝甲是一对收拢的大鹏翅膀，甲片从下面的鱼鳞一层层过渡成上面的羽片，边上一圈霜银流光。' },
    { id: 'q2_bow', n: '扶摇长弓', slot: 'weapon', wt: 'bow', il: 51, d: '弓身是一对张开的垂天之翼，握把是一节深蓝的鲲鱼脊骨，弓梢挂着云白长羽；一拉弦，弦上卷起一缕霜银的小旋风。' },
    { id: 'q2_trk', n: '北冥之鳞', slot: 'trinket', crit: 5, d: '一片巴掌大的深蓝鲲鳞，边上正长出一圈云白的羽毛，凑近耳边能听见海和风一起响。' }],
  tq_xiangliu: [{ id: 'q3_head', n: '九首兜帽', slot: 'head', at: 'cloth', d: '墨黑兜帽，帽檐一圈九个小蛇头往前探，每只眼睛一点毒绿，帽尖垂下一滴凝住的腥红毒涎，帽身上一片片暗绿蛇鳞。' },
    { id: 'q3_head2', n: '相柳皮盔', slot: 'head', at: 'leather', d: '毒绿鳞皮盔，额前一只张口的蛇首当护额、獠牙垂到眉骨，脑后分出八条短短的蛇颈，像散开的发辫，每条颈尖一点腥红。' },
    { id: 'q3_head3', n: '九首重盔', slot: 'head', at: 'plate', d: '墨黑重盔，面甲是一只大蛇首张开的嘴，盔顶左右各四条蛇颈弯成一顶冠，九双眼睛都点着毒绿的光，颈上鳞片镶腥红的边。' },
    { id: 'q3_staff', n: '腥涎之杖', slot: 'weapon', wt: 'staff', il: 52, d: '杖身是一条盘绕上去的墨黑蛇颈，杖头分出三个蛇首，中间那只衔着一颗发毒绿光的珠子，左右两只张着嘴，杖尾滴着腥红的涎。' },
    { id: 'q3_ring', n: '封颈之戒', slot: 'ring', d: '墨黑的戒圈上缠一条蛇颈，蛇首被一小块赭黄的封土压住，封土缝里透一点毒绿。' }],
  tq_chen: [{ id: 'q4_hands', n: '沉祝缠手', slot: 'hands', at: 'cloth', d: '墨蓝长绢一圈圈缠到小臂，手背各缀三枚潮银小铃，指尖染着苍白的祝纹，抬手时绢尾像水草一样飘。' },
    { id: 'q4_hands2', n: '腥瞳护手', slot: 'hands', at: 'leather', d: '深蓝鱼皮护手，手背嵌一只苍白的竖瞳，瞳仁一点幽绿，腕上绕着一截细细的潮银锁链。' },
    { id: 'q4_hands3', n: '三祝铁掌', slot: 'hands', at: 'plate', d: '墨蓝重手甲，三片指甲铸成祝铃的形状，掌心刻一道往回卷的潮纹，指节上缀着潮银链环，链尾拴一枚小铃。' },
    { id: 'q4_dagger', n: '逆潮双刺', slot: 'weapon', wt: 'dagger', il: 52, d: '一对波浪形的潮银长刺，刃上一道道潮纹往回卷，像倒流的水，柄尾各坠一枚墨蓝小铃，一挥就响。' },
    { id: 'q4_trk', n: '三祝铃', slot: 'trinket', crit: 5, d: '三枚串在一起的墨蓝铜铃，铃舌是苍白的鱼骨，铃身刻潮纹；不摇也会自己轻轻地响。' }],
});
Object.assign(DROP3, {
  tq_zhurong: [{ id: 'q5_hands', n: '回禄缠手', slot: 'hands', at: 'cloth', d: '焦黑的长绢缠到肘弯，绢上一道道熔岩橙的裂纹在发亮，指尖各挑一簇赤金小火苗，抬手时火苗拖出一道光尾。' },
    { id: 'q5_hands2', n: '炎鬃护手', slot: 'hands', at: 'leather', d: '赤金兽皮护手，手背竖一排火焰形的鬃毛，鬃尖熔岩橙，腕口一圈烧焦的黑边，掌心烙着烈日纹。' },
    { id: 'q5_hands3', n: '熔铸火拳', slot: 'hands', at: 'plate', d: '赤金重拳套，指节铸成四颗熔岩核，核里橙光一明一暗；手背是一轮烈日纹，日芒尖上冒着细细的火。' },
    { id: 'q5_staff', n: '赤帝之杖', slot: 'weapon', wt: 'staff', il: 53, d: '杖头是一团盘成龙形的火焰，龙口衔一颗熔岩橙的火核，杖身焦黑、一道道裂纹里透着赤金的光，杖尾燃着一簇不灭的火。' },
    { id: 'q5_trk', n: '不熄火种', slot: 'trinket', crit: 5, d: '一块焦黑的熔岩石，裂缝里一颗赤金火种一直在跳，捧在手里像捧着一小团太阳。' }],
  tq_ge: [{ id: 'q6_feet', n: '烬行布履', slot: 'feet', at: 'cloth', d: '灰白麻布履，鞋面缝满乌铁小甲片，甲片缝里压着一线烬红的余火，鞋跟拖一截烧焦的旗穗。' },
    { id: 'q6_feet2', n: '叛营皮靴', slot: 'feet', at: 'leather', d: '乌黑皮靴，靴筒绑着一截断戟的戟刃当护胫，刃口烬红，靴底踩着一圈烧焦的军旗纹。' },
    { id: 'q6_feet3', n: '烬甲战靴', slot: 'feet', at: 'plate', d: '乌铁重靴，甲片一层层叠到膝下，每片边上透出烬红的光，像甲缝里的火还没灭；膝甲是一枚破军的虎头。' },
    { id: 'q6_sword', n: '断戟改剑', slot: 'weapon', wt: 'sword', il: 53, d: '一截断戟磨成的阔剑，剑身留着戟的月牙刃，刃口烬红；配一面乌铁盾，盾面是一面烧焦的军旗，旗上的字被火烧去一半。' },
    { id: 'q6_ring', n: '叛将虎符', slot: 'ring', d: '半枚乌铁虎符做的戒指，断口烧得发红，背面刻着被划掉的番号。' }],
  tq_chiyou: [{ id: 'q7_head', n: '兵主迷雾冠', slot: 'head', at: 'cloth', d: '青铜额箍上立一对短短的牛角，额前垂下一层血红的雾纱，纱上绣着五兵纹，戴上整张脸都隐在雾里，只露一双眼。' },
    { id: 'q7_head2', n: '铜头盔', slot: 'head', at: 'leather', d: '乌金皮盔外面包一层青铜，额头铸成一块方正的「铜头」，两侧一对弯牛角，角根缠血红的皮绳。' },
    { id: 'q7_head3', n: '铁额兽盔', slot: 'head', at: 'plate', d: '整块青铜铸的兽面重盔，铜头铁额、一对巨大的牛角往后弯，面甲口缝里透血红的光，盔顶插五片小兵刃当冠。' },
    { id: 'q7_mace', n: '兵主铜槌', slot: 'weapon', wt: 'mace', il: 54, d: '槌头是一颗青铜铸的牛首，两角往前挺，眼里嵌血红的珠子；配一面乌金盾，盾心五兵交叉——戈矛戟斧钺。' },
    { id: 'q7_dagger', n: '五兵短刃', slot: 'weapon', wt: 'dagger', il: 54, d: '一对青铜短刃，一把刃形是矛头、一把是钺口，柄上缠血红的绳，挥起来刃上冒一缕青雾。' },
    { id: 'q7_bow', n: '涿野铜弓', slot: 'weapon', wt: 'bow', il: 54, d: '青铜铸的弓臂两头各一只牛角，弓背刻五兵纹，弓弦是血红的筋，拉满时弦上起一层薄雾。' }],
  tq_gonggong: [{ id: 'q8_chest', n: '怒触水袍', slot: 'chest', at: 'cloth', d: '深渊青的长袍，下摆是一层层翻卷的浪白，从下往上像洪水倒灌；胸前一根断裂的赭石天柱纹，袖口拖着蛇尾一样的长带。' },
    { id: 'q8_chest2', n: '共工鳞甲', slot: 'chest', at: 'leather', d: '深青蛇鳞皮甲，肩上盘一条赤发蛇尾，胸口一圈浪白的漩涡，漩涡正中一截赭石断柱斜插着——天往西北倾。' },
    { id: 'q8_chest3', n: '不周断柱甲', slot: 'chest', at: 'plate', d: '深渊青重甲，整片胸甲铸成一根折断的赭石天柱，断口迸出浪白的水；两肩是两只撞柱的蛇首，背后垂一道洪水一样的披风。' },
    { id: 'q8_trk', n: '天倾之石', slot: 'trinket', crit: 5, d: '一块斜着裂开的赭石，一半是天、一半是水，握在手里往一边坠，像整个人往西北滑。' },
    { id: 'q8_ring', n: '洪荒水戒', slot: 'ring', d: '深渊青的戒圈里封着一小团会动的洪水，浪尖一点白，转一转就听见涛声。' }],
});
Object.assign(RAID_THEME, { tq_xiqu: ['青黑、骨白、一线暗金', '犀角、牛蹄、被踏碎的古木年轮'], tq_kunpeng: ['深海蓝、云白、霜银', '鱼鳞一层层化成羽毛、垂天之翼、小旋风'],
  tq_xiangliu: ['墨黑、毒绿、腥红', '九个蛇首、蛇颈、毒涎、封住断颈的封土'], tq_chen: ['墨蓝、苍白、潮银', '三枚祝铃、竖瞳、往回卷的潮纹、锁链'],
  tq_zhurong: ['赤金、焦黑、熔岩橙', '火焰鬃、烈日纹、熔岩裂纹、火种'], tq_ge: ['乌铁、烬红、灰白', '断戟、烧焦的军旗、甲片缝里的余火、虎符'],
  tq_chiyou: ['青铜、血红、乌金', '铜头铁额、牛角、五兵（戈矛戟斧钺）、血红的雾'], tq_gonggong: ['深渊青、浪白、赭石', '折断的天柱、蛇尾、倒灌的洪水、往西北斜'] });
{ const IL = { tq_xiqu: 50, tq_kunpeng: 50, tq_xiangliu: 51, tq_chen: 51, tq_zhurong: 52, tq_ge: 52, tq_chiyou: 53, tq_gonggong: 53 }; for (const b in IL) { DROP[b] = DROP3[b]; DROP_N[b] = b === 'tq_gonggong' ? 4 : 3; for (const o of DROP3[b]) addItem(Object.assign({ q: 3, il: IL[b], from: b }, o)) } }

/* 永夜王庭。十人团队从断桥西侧进入，穿过内庭、大教堂和王座，再从另一侧回到同一座桥。 */
{
  const boss = (id,n,body,hp,dmg,iv,spd,r,enrage,attack,skill,extra) => {
    MOB[id]={ n,boss:1,raid:1,art:['dyb',id,1],body,hp,dmg,iv,spd,r,enrage,
      atkAn:attack,abil:[skill],...extra };
  };
  const slash=(n,range,half,wind,dmg,cd,first,an='横扫')=>({k:'cone',n,range,half,wind,dmg,cd,first,an});
  const mark=(n,cnt,r,delay,dmg,cd,first,an='蓄力')=>({k:'circleT',n,cnt,r,delay,dmg,cd,first,an});
  const rush=(n,w,len,wind,dmg,cd,first)=>({k:'line',n,w,len,wind,dmg,cd,first,pick:'far',an:'冲撞'});
  // 下列血量为 10 级基准，沿用 lvK、dgTalK 与队友装备加成。机制伤害另在 23_night.js 设置。
  boss('nt_gargoyle','双生石像鬼','bird',690000,1570,1.95,106,35,290,'爪击',slash('裂岩翼',200,.88,1.5,1850,16,8,'振翅'));
  boss('nt_wolf','蚀月狼王','quad',720000,1610,1.78,130,38,310,'扑咬',rush('追迹',98,348,1.72,1920,15,9));
  boss('nt_count','猩红伯爵','man',742000,1640,1.98,105,30,325,'爪击',mark('血蔷薇',2,87,1.72,1880,16,8));
  boss('nt_witch','镜中女巫','man',768000,1680,2,95,32,340,'蓄力',mark('碎镜',2,91,1.8,1960,15,10,'幻身'),{ranged:245,proj:'vbolt'});
  boss('nt_rider','无头骑士','quad',800000,1710,1.95,125,41,360,'横扫',slash('折马斩',230,1.1,1.58,2130,15,8));
  boss('nt_siren','唱诗女妖','man',815000,1720,1.95,100,31,360,'扇翅',mark('失声回音',2,92,1.67,2080,16,8),{ranged:240,proj:'vbolt'});
  boss('nt_king','窃星伪王','man',855000,1780,1.92,104,39,385,'抡臂',slash('王权裁断',230,1.08,1.48,2260,14,9));
  boss('nt_dragon','永夜黑龙','quad',900000,1820,2,0,52,420,'扑咬',slash('龙颚横扫',285,.95,1.55,2450,17,10,'喷吐'),{ranged:480,proj:'vbolt'});
  const minor=(id,n,body,hp,dmg,iv,spd,r,atkAn,abil,extra)=> {
    MOB[id]={n,art:['dyb',id,1],body,hp,dmg,iv,spd,r,aggro:168,atkAn,abil,...extra};
  };
  // 镜像、石棺与头颅的生命和计时由当前首领机制接管。无自主攻击，不计首领进度。
  for (const [id,n,r,hp] of [['nt_twin','双生石翼',34,690000],['nt_coffin','蔷薇石棺',17,1100],['nt_head','骑士之首',16,8800]]) {
    minor(id,n,'quad',hp,0,10,0,r,'蓄力',[],{noauto:1,ranged:1200});
  }
  // 门前的怪群先展示追踪冲撞、接连落地的血花、可打断的合唱和锥形吐息。
  minor('nt_whelp','蚀月幼狼','quad',4650,173,1.65,148,15,'扑咬',[rush('追猎',68,240,1.68,490,13,4)]);
  minor('nt_guard','王庭铁卫','man',7500,225,2,103,21,'横扫',[slash('盾锋',151,.91,1.38,535,10,5)],{elite:1});
  minor('nt_bat','蔷薇血蝠','bird',3200,115,1.9,154,14,'啃食',[mark('滴血蔷薇',1,69,1.68,410,10,3,'振翅')]);
  minor('nt_choir','缄默修女','man',4250,90,2.1,103,15,'蓄力',[
    {k:'cast',n:'无声祷词',eff:'bolt',cast:2.25,dmg:470,cd:4.9,first:2.25,intr:1,an:'蓄力'}
  ],{noauto:1,ranged:310,prio:2});
  minor('nt_husk','黑鳞幼龙','quad',6300,221,2.1,114,20,'扑咬',[slash('灼息',196,.79,1.62,590,11,4,'喷吐')],{elite:1});
  // 四片城区保留原来的区域和首领编号，周进度按已击杀首领还原。
  const areas=['外城与集市','西翼 · 蔷薇内庭','东翼 · 军营与教堂','王宫与龙巢'];
  // 封场使用世界坐标的凸多边形。r 仍是各招式原来的施法尺度。
  const arenas=[
    {boss:'nt_gargoyle',reg:1,r:460,o:2,
      rim:[[-460,-290],[-402,-336],[402,-336],[460,-290],[460,290],[402,336],[-402,336],[-460,290]]},
    {boss:'nt_wolf',reg:1,r:480,o:5,
      rim:[[-486,15],[-362,-277],[-104,-456],[213,-415],[430,-216],[471,85],[283,356],[-28,475],[-361,299]]},
    {boss:'nt_count',reg:2,r:470,o:7,
      rim:[[-438,-394],[438,-394],[438,306],[319,394],[-319,394],[-438,306]]},
    {boss:'nt_witch',reg:2,r:480,o:10,
      rim:[[-469,-191],[-191,-469],[191,-469],[469,-191],[469,191],[191,469],[-191,469],[-469,191]]},
    {boss:'nt_rider',reg:3,r:520,o:12,
      rim:[[-541,-377],[541,-377],[541,377],[-541,377]]},
    {boss:'nt_siren',reg:3,r:510,o:15,
      rim:[[-382,-277],[-218,-466],[0,-535],[218,-466],[382,-277],[382,483],[-382,483]]},
    {boss:'nt_king',reg:4,r:520,o:17,
      rim:[[-496,-151],[-286,-466],[286,-466],[496,-151],[496,282],[275,470],[-275,470],[-496,282]]},
    {boss:'nt_dragon',reg:4,r:600,o:20,
      rim:[[-606,-211],[-393,-495],[315,-495],[570,-326],[616,202],[350,470],[-282,544],[-571,358]]}
  ];
  for(const a of arenas){
    a.w=Math.max(...a.rim.map(v=>Math.abs(v[0])))+15;
    a.h=Math.max(...a.rim.map(v=>Math.abs(v[1])))+15;
    a.edges=a.rim.map(([x,y],i)=>{
      const [u,v]=a.rim[(i+1)%a.rim.length],d=Math.hypot(u-x,v-y);
      const nx=(v-y)/d,ny=(x-u)/d;
      return {nx,ny,h:nx*x+ny*y};
    });
  }
  // 四道周进度门沿用原编号。分区是连续世界中的地块，不额外占用首领和掉落序号。
  const zones=[];
  function district(reg,edge,w,dir,names){
    for(const n of names){
      const x=edge+dir*w/2,y=reg===1||reg===3?960:-960;
      zones.push({id:zones.length+1,n,x,y,w,h:1920,reg,nav:[x,y]});
      edge+=dir*w;
    }
  }
  district(1,-7000,1750,1,['边境关卡','深渊长桥','皇家狩猎场','永夜集市']);
  district(2,0,1400,-1,['蔷薇酒庄','贵族宴会厅','蔷薇花园','镜匠工坊','千镜宫']);
  district(3,0,1400,1,['皇家军营','马厩与演武场','王室墓园','地下安息堂','失声大教堂']);
  district(4,0,1750,1,['王宫禁卫区','双阶王座']);
  district(4,4700,2300,1,['龙巢与破晓穹顶']);
  const ids=[2,3,6,9,11,14,16,17];
  for(const [i,a] of arenas.entries()){
    const zone=zones[ids[i]-1];
    a.n=zone.n;a.x=zone.x;a.y=zone.y;a.zone=zone.id;
    zone.boss=a.boss;
    zone.nav=[a.x,a.y+162];
  }
  zones[3].nav=[-875,1130];
  zones[6].nav=[-3110,-962];
  zones[11].nav=[3560,1050];
  const map=RAID_MAP.night={
    w:14000,h:3840,entry:[-6780,1050],hpK:5,dmgK:1.7,zones,
    regions:[
      {id:1,n:areas[0],scene:'xinghai',x0:-7000,x1:0,y0:0,y1:1920,cp:[-6780,1050],mid:[-4020,960]},
      {id:2,n:areas[1],scene:'rongyan',x0:-7000,x1:0,y0:-1920,y1:0,cp:[-740,-220],mid:[-2250,-945]},
      {id:3,n:areas[2],scene:'gumu',x0:0,x1:7000,y0:0,y1:1920,cp:[185,960],mid:[2130,960]},
      {id:4,n:areas[3],scene:'jitan',x0:0,x1:7000,y0:-1920,y1:0,cp:[275,-460],mid:[2600,-960]}
    ],
    walls:[
      {a:'h',at:0,from:-7000,to:0,gate:{c:-740,w:394,r:1,link:[1,2]}},
      {a:'v',at:0,from:0,to:1920,gate:{c:960,w:394,r:1,link:[1,3]}},
      {a:'h',at:0,from:0,to:7000,gate:{c:765,w:394,r:4,link:[3,4]}},
      {a:'v',at:0,from:-1920,to:0,gate:{c:-960,w:394,r:4,link:[2,4]}}
    ], arenas,
    decks:[{reg:1,x0:-5250,x1:-3500,y:960,half:367,ramp:220},
           {reg:4,x0:3500,x1:5210,y:-960,half:210,ramp:190,dome:{x:5850,w:790,h:662}}],
    islands:[{reg:1,x:-875,y:850,r:95},{reg:2,x:-3500,y:-974,r:155},{reg:3,x:3460,y:605,r:54}],
    barriers:[
      {reg:1,x:-3500,dir:1,boss:'nt_gargoyle'}, {reg:1,x:-1750,dir:1,boss:'nt_wolf'},
      {reg:2,x:-2800,dir:-1,boss:'nt_count'}, {reg:3,x:2800,dir:1,boss:'nt_rider'}
    ],
    fork:zones[3].nav,
    roads:[
      [[-6780,1050],[-4375,960],[-2625,960],[-875,1130]],
      [[-875,1130],[-740,940],[-620,660],[-740,0],[-700,-960],[-2100,-960],[-3500,-1350],[-4900,-960],[-6300,-960]],
      [[-2100,-960],[-3500,-540],[-4900,-960]],
      [[-875,1130],[0,960],[2100,960],[3500,1090],[4900,960],[6300,960]],
      [[2100,960],[3450,395],[4200,395],[4900,960]],
      [[-700,-960],[0,-960],[875,-960],[2625,-960]],
      [[765,960],[765,0],[875,-960]],
      [[2625,-960],[3500,-960],[4700,-960],[5850,-960]]
    ]
  };
  map.packs=ntLifePacks(map);
  DUNGEON.night={
    n:'永夜王庭',lv:40,min:40,size:10,raid:1,map:'night',night:1,m7:1,need:{dg:'tianqing',il:50},
    stages:arenas.map(a=>({n:areas[a.reg-1],boss:a.boss,mobs:[[a.boss]]}))
  };
  DG_LIST.push('night');
  RAID_BOSS.push(...arenas.map(a=>a.boss));
  Object.assign(RAID_THEME,{
    nt_gargoyle:['灰蓝与铜金','石翼、残破的日轮'],
    nt_wolf:['靛蓝与银灰','弯月、银牙与足迹'],
    nt_count:['绛红与旧金','血蝠、血池和蔷薇'],
    nt_witch:['冷紫与亮银','银镜化身、贯镜光与紫眼'],
    nt_rider:['铁灰与青焰','破盔、幽火、马蹄'],
    nt_siren:['孔雀蓝与金','合唱、静音区与彩窗'],
    nt_king:['暗红与黄金','碎裂的王冠、倒星'],
    nt_dragon:['曜黑与熔金','断桥、龙鳞与初升的太阳']
  });
}
