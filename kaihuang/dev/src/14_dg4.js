/* ================= 第四个五人副本：流波海墟（按 34 级的队伍设计，32 级能进） =================
   《大荒东经》：「东海中有流波山，入海七千里。其上有兽，状如牛，苍身而无角，一足，出入水则必风雨，其光如日月，其声如雷，其名曰夔。」
   星骸落进东海，把流波山砸塌了半边：山顶是黄帝拿夔皮蒙鼓的雷鼓台，山脚的海沟里蹲着千里之蟹，再往下就是众水归一的「归墟」，鲲在那里。
   第四张野外地图（30–40 级）还没做，门的位置留给以后；现在先从主城选副本进。
   数值照旧写的是 10 级时的数，按 lvK(34) 缩放。三个首领的机制在 23_mech5.js「首领的机制（五）」：
   一号 夔：雷环（一足顿地三下，雷环一圈圈往外扩，每圈有一道缺口——站进缺口）、雷骨（一根带雷的兽骨粘在人身上，越拿越疼，碰一下没发麻的队友把它传出去）；
   二号 大蟹：缩壳（缩进壳里 7 秒，打它会被尖壳弹回来——停手；出壳后软壳 6 秒多挨三成五）、吐沫（吐三个大泡追人，碰到就把人困在泡里——在半路打破，或者打破泡把人救出来）；
   三号 鲲：涨潮（海水从四边往里涨，只剩正中一圈能站，一次比一次小）、潮印（每人身上一个金印或青印：跟同色的站一起，别挨着异色的，也别落单）、摆尾（身后一大片）、三成五血以下「归墟」：水再也不退。
   这三只的机制写在 MOB[..].m5 里，不走 mobAbil（跟辛的 m4 一个路子，免得几个人改同一行），由 mech5Tick 自己倒数、自己出招；abil 里只放普通的扇形和冲撞。
   小怪：没用过的小妖物已经分完了，这里全是「变种」（用过的小妖物换名字、换大小）。 */
// —— 小怪（键名都加 lb_，免得跟野外、别的副本重名） ——
MOB.lb_gui = { n: '礁背旋龟', art: ['dy', 'xuangui', 1.6], hp: 4800, dmg: 185, iv: 2.1, spd: 100, r: 20, aggro: 150, abil: [{ k: 'pbaoe', n: '甩礁', r: 115, wind: 1.3, dmg: 340, cd: 11, first: 5 }] };      // 背上长满礁石的老龟：缩头一甩
MOB.lb_zhu = { n: '赤珠蟞', art: ['dy', 'zhubie', 1.35], hp: 2300, dmg: 150, iv: 1.3, spd: 160, r: 14, aggro: 150 };                                                                 // 六只脚的珠蟞鱼：快、咬得勤
MOB.lb_jiao = { n: '流波鲛人', art: ['dy', 'lingyu', 1.3], hp: 2000, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 3,
  abil: [{ k: 'cast', n: '鲛歌', eff: 'heal', cast: 2.4, pct: .3, cd: 8, first: 3.5, intr: 1 }, { k: 'cast', n: '泣珠', eff: 'bolt', cast: 2.2, dmg: 380, cd: 6, first: 1, intr: 1 }] };      // 人面鱼身，一唱同伴就回血（打断它）
MOB.lb_luo = { n: '雷翅蠃鱼', art: ['dy', 'luoyu', 1.3], hp: 1900, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2,
  abil: [{ k: 'cast', n: '掣电', eff: 'bolt', cast: 2.1, dmg: 430, cd: 4.8, first: 1.4, intr: 1 }] };                                                                                // 鸟翼的鱼，翅膀上带着雷
MOB.lb_chi = { n: '雷纹赤鱬', art: ['dy', 'chiru', 1.3], hp: 2200, dmg: 150, iv: 1.25, spd: 165, r: 13, aggro: 150 };                                                                // 人面的红鱼，身上一道道雷纹
MOB.lb_ge = { n: '潮音鮯鮯', art: ['dy', 'geyu', 1.45], hp: 4600, dmg: 180, iv: 2, spd: 100, r: 20, aggro: 150, abil: [{ k: 'line', n: '撞潮', wind: 1.2, len: 250, w: 50, dmg: 370, cd: 10, first: 4 }] };      // 大鱼伏低了往前一撞
MOB.lb_ran = { n: '潮音冉遗', art: ['dy', 'ranyi', 1.3], hp: 2300, dmg: 70, iv: 2, spd: 115, r: 14, aggro: 190, ranged: 330, noauto: 1, prio: 2,
  abil: [{ k: 'cast', n: '潮音', eff: 'shock', cast: 2.6, pct: .12, cd: 12, first: 3, intr: 1 }, { k: 'cast', n: '水箭', eff: 'bolt', cast: 2, dmg: 360, cd: 5.5, first: 7, intr: 1 }] };      // 一声潮音全队掉血（打断它）
// —— 一号：夔 ——
MOB.kui = { n: '流波雷兽 · 夔', boss: 1, art: ['dyb', 'kui', 1.45], hp: 128000, dmg: 700, iv: 1.8, spd: 100, r: 32, enrage: 300,
  abil: [{ k: 'cone', n: '震蹄', range: 170, half: .85, wind: 1.4, dmg: 920, cd: 13, first: 6 }],
  m5: [{ k: 'ring', n: '雷环', cd: 34, first: 14, wind: 2, cnt: 3, gap: 2, spd: 330, half: .55, turn: 1.6, max: 900, pct: .42, stun: .6 },      /* 犯错代价：挨一圈 .25→.42 */      // 蓄 2 秒，顿地三下（隔 2 秒），每下一圈雷环往外扩，缺口那一块（63°）没事；挨一圈掉两成五、麻 0.6 秒。三圈的缺口各转 90° 左右
    { k: 'bone', n: '雷骨', cd: 38, first: 26, t: 16, arm: 1, fuse: 6, base: .02, ramp: .015, numb: 5, pass: 2.2, boom: .6, splash: .25, reach: 56 }] };      /* 犯错代价：炸 .35→.6、溅 .15→.25 */      // 雷骨粘在一个人身上 16 秒：越拿越疼；拿满 1 秒后碰一下没发麻的队友就传过去（传出去的人麻 5 秒，接不了；电脑拿到 2.2 秒左右再传）；一个人拿满 6 秒就炸（他三成五，别人一成五）
// —— 二号：大蟹 ——
MOB.lb_pao = { n: '潮沫', art: ['dy', 'tiaoyu', .02], hp: 1300, dmg: 0, iv: 9, spd: 0, r: 24, aggro: 0, noauto: 1 };      // 大泡：自己画（45_mech5.js），内核里一直「晕着」，由 m5Foam 推着走
MOB.daxie = { n: '千里巨蟹 · 大蟹', boss: 1, art: ['dyb', 'daxie', 1.15], hp: 114000, dmg: 740, iv: 2, spd: 95, r: 38, enrage: 320,
  abil: [{ k: 'cone', n: '巨螯', range: 180, half: .8, wind: 1.4, dmg: 980, cd: 12, first: 6 },
    { k: 'line', n: '横行', pick: 'far', wind: 1.6, len: 520, w: 80, dmg: 880, cd: 19, first: 24 }],      // 冲着离它最远的人横着冲过去
  m5: [{ k: 'shell', n: '缩壳', cd: 38, first: 18, t: 7, guard: .1, refl: .5, cap: .2, soft: 6, vuln: 1.35, wave: { r: 160, warn: 1.2, dmg: 900 } },      // 缩壳 7 秒：只挨一成，打它的人挨回一半（一下最多一成二的血）；最后 1.2 秒身边一圈「潮涌」；出壳后软壳 6 秒多挨三成五
    { k: 'foam', n: '吐沫', cd: 32, first: 9, cnt: 3, mob: 'lb_pao', spd: 55, t: 7, drown: .06, burst: .45 }] };      /* 犯错代价：困在泡里每秒 .04→.06、压碎 .4→.45；缩壳打壳反弹一下最多 .12→.2 */      // 吐三个大泡各追一个人（每秒 55 码）：碰到就把人困住（每秒掉 4%），7 秒没打破泡就压碎（四成血）
// —— 三号：鲲 ——
MOB.kun = { n: '归墟巨鲲 · 鲲', boss: 1, art: ['dyb', 'kun', 1.1], hp: 188000, dmg: 760, iv: 1.9, spd: 90, r: 44, enrage: 370,
  abil: [{ k: 'cone', n: '吞浪', range: 200, half: .9, wind: 1.4, dmg: 1000, cd: 12, first: 6 }],
  m5: [{ k: 'tide', n: '涨潮', cd: 44, first: 12, warm: 3, rise: 6, hold: 8, ebb: 3, r: 230, step: 30, min: 170, full: 800, pct: .06, tick: .5 },      /* 犯错代价：水里每半秒 .04→.06 */      // 海水从四边往里涨：先亮 3 秒，6 秒涨到只剩正中半径 230 的一圈，停 8 秒，3 秒退下去；水里每半秒掉 4%、走得慢。下一次的圈小 30（最小 170）
    { k: 'mark', n: '潮印', cd: 30, first: 24, warm: 6, r: 110, pair: .4, lone: .35 },      /* 犯错代价：异色 .25→.4、落单 .2→.35 */      // 除了坦克每人一个金印或青印（两两一样）：6 秒后，身边 110 码里每有一个异色的人挨两成五；身边没有同色的人（落单）挨两成
    { k: 'tail', n: '摆尾', cd: 15, first: 9, range: 250, half: 1, wind: 1.5, dmg: 880 },      // 身后一大片扇形
    { k: 'deep', n: '归墟', at: .35, r: 300 }] };      // 三成五血以下：水再也不退，正中只剩半径 300 的一圈；涨潮从这一圈往里涨
/* —— 攻击动作（己的 16_anim.js / 41_anim.js）：普通攻击和 abil 里的招用 anSet 配；m5 里的机制不在 abil 里，41_anim 认不出来，
   所以往 abil 里各补一条「影子」（没有 cd：内核的 mobAI 只出带 cd 的招，这几条永远不会出，只是让 41_anim 按事件里的名字 n 找到该用哪个动作）。
   雷环的读条名字叫「顿地 · 雷环」（不以「雷环」开头），41_anim 就按 wind 2 秒蓄势、第一下顿地出手；后两下在 45_mech5.js 的 m5stomp 里接着起 —— */
MOB.kui.abil.push({ k: 'm5ring', n: '雷环', wind: 2, an: '砸地' }, { k: 'm5bone', n: '雷骨', wind: .3, an: '咆哮' });
MOB.daxie.abil.push({ k: 'm5shell', n: '缩壳', an: '蓄力' }, { k: 'm5foam', n: '吐沫', wind: .3, an: '喷吐' });
MOB.kun.abil.push({ k: 'm5tide', n: '涨潮', an: '咆哮' }, { k: 'm5mark', n: '潮印', wind: .4, an: '喷吐' }, { k: 'm5tail', n: '摆尾', an: '甩尾' }, { k: 'm5deep', n: '归墟', wind: .3, an: '咆哮' });
if (typeof anSet === 'function') {
  anSet('kui', { atk: '扑咬', 震蹄: '砸地' });                 // 夔：独足一蹬扑上去咬；震蹄是人立起来一足踏下，前面一片
  anSet('daxie', { atk: '爪击', 巨螯: '横扫', 横行: '冲撞' });  // 大蟹：螯钳一夹；巨螯两螯后收横着一剪；横行侧身刨地冲过去
  anSet('kun', { atk: '扑咬', 吞浪: '扑咬' });                 // 鲲：张大嘴往前一扑；吞浪是更大的一口
}
/* 副本。scene：用哪套场景（34c_liubo.js 里画的五套）；tideAt：涨潮时正中那一圈的圆心 */
DUNGEON.liubo = { n: '流波海墟', lv: 34, min: 32, stages: [
  { n: '碎礁滩', room: 'hall', th: 2, scene: 'lb_jiao', mobs: [['lb_gui', 0, -190], ['lb_zhu', -100, -120], ['lb_zhu', 100, -120], ['lb_jiao', -160, -265], ['lb_luo', 150, -265]], hpK: 3.2, dmgK: 1.5 },
  { n: '雷鼓台', room: 'hall', th: 3, scene: 'lb_gu', boss: 'kui', mobs: [['kui', 0, -140]] },
  { n: '潮音洞', room: 'hall', th: 2, scene: 'lb_dong', mobs: [['lb_chi', -110, -110], ['lb_chi', 110, -110], ['lb_ge', 0, -185], ['lb_ran', -170, -265], ['lb_luo', 60, -290], ['lb_chi', 185, -240]], hpK: 3.2, dmgK: 1.5 },
  { n: '千里蟹渊', room: 'hall', th: 0, scene: 'lb_xie', boss: 'daxie', mobs: [['daxie', 0, -130]] },
  { n: '归墟', room: 'hall', th: 2, scene: 'lb_guixu', boss: 'kun', mobs: [['kun', 0, -120]], tideAt: [0, -40] },
] };
DG_LIST.push('liubo');
DG_LIST.sort((a, b) => (DUNGEON[a].raid ? 1 : 0) - (DUNGEON[b].raid ? 1 : 0) || DUNGEON[a].lv - DUNGEON[b].lv);      /* 选副本的牌按等级排，团本放最后（几个帮手各自往里 push，顺序就乱了） */
// —— 掉落：流波海墟的蓝装（装等 36 / 37 / 38；每个首领布、皮、板都有，六个职业每个首领都有用得上的；鲲掉五把武器）。d 是它长什么样（以后美术照着画） ——
const DROP4 = {
  kui: [{ id: 'l1_head', n: '夔皮鼓冠', slot: 'head', at: 'cloth', d: '苍灰夔皮蒙的一顶圆冠，冠顶绷得像一面小鼓，鼓面朱砂画一圈回旋的雷纹；冠沿钉一圈铜钉，脑后斜插一截白骨鼓槌。' },
    { id: 'l1_chest', n: '流波雷纹甲', slot: 'chest', at: 'leather', d: '青黑鞣皮的短甲，前胸到后背压着一道道金色的折线雷纹，像闪电劈过；领口一圈灰白兽毛，腰上一根铜扣皮带。' },
    { id: 'l1_hands', n: '雷骨护手', slot: 'hands', at: 'plate', d: '铁护手的指节上各嵌一截磨亮的兽骨，手背铸一只独足的夔，护腕边上缠着细细的铜丝，像一直带着电。' },
    { id: 'l1_feet', n: '独足踏浪靴', slot: 'feet', at: 'cloth', d: '一双青布高靴，靴面绣一只单足的苍牛踏在浪头上，靴底包一层薄铜，靴口垂两缕灰白牛毛。' },
    { id: 'l1_trk', n: '五百里鼓', slot: 'trinket', crit: 4, d: '巴掌大的一面夔皮小鼓，用雷兽骨做的小槌拴在鼓边；轻轻一碰，手心发麻。' }],
  daxie: [{ id: 'l2_chest', n: '千里蟹甲', slot: 'chest', at: 'plate', il: 37, d: '整片暗红的蟹壳打成的胸甲，壳边一圈锯齿，两边肩甲是一对翘起的大螯，壳面上长着几枚白色的小藤壶。' },
    { id: 'l2_legs', n: '潮沫长裙', slot: 'legs', at: 'cloth', il: 37, d: '海青色的长裙，下摆缀满一颗颗透明的水泡似的琉璃珠，走起来叮当响，裙边绣一圈翻卷的白浪。' },
    { id: 'l2_feet', n: '横行皮靴', slot: 'feet', at: 'leather', il: 37, d: '朱红硬皮的短靴，两侧各钉三片蟹腿似的弯甲片，靴尖往上翘成一只小钳子。' },
    { id: 'l2_hands', n: '巨螯手甲', slot: 'hands', at: 'leather', il: 37, d: '一只手套做成半只蟹螯，虎口那里开一道锯齿；皮面上一圈圈壳纹，掌心缝着粗糙的鲨皮。' },
    { id: 'l2_ring', n: '蟹眼珠戒', slot: 'ring', il: 37, d: '一枚乌黑的指环，环上立着两颗会转的小蟹眼似的黑珍珠，一颗朝前一颗朝后。' }],
  kun: [{ id: 'l3_staff', n: '北冥鲲鳍杖', slot: 'weapon', wt: 'staff', il: 38, d: '一根深蓝的长杖，杖头是一片张开的大鳍，鳍骨一根根透着幽蓝的光，杖身缠着一串水珠似的白珠。' },
    { id: 'l3_bow', n: '归墟长弓', slot: 'weapon', wt: 'bow', il: 38, d: '鲲的一根肋骨弯成的长弓，骨面泛着青白的光，弓弦是一缕拧紧的海水，两头弓梢雕成鱼尾。' },
    { id: 'l3_dagger', n: '鲲齿双匕', slot: 'weapon', wt: 'dagger', il: 38, d: '两枚磨利的鲲牙做的匕首，刃口微微发蓝，柄上缠着黑色的鲨皮，柄尾各拴一颗小小的白贝。' },
    { id: 'l3_sword', n: '分潮之刃', slot: 'weapon', wt: 'sword', il: 38, d: '一把又宽又长的直刀，刀身像被海水一分为二：一半青黑一半银白，护手铸成两道向两边卷开的浪。' },
    { id: 'l3_mace', n: '镇海潮槌', slot: 'weapon', wt: 'mace', il: 38, d: '青铜槌头铸成一只盘起来的海螺，螺口朝外，螺纹里嵌着蓝色的海玉；槌柄缠一圈粗麻绳。' },
    { id: 'l3_head', n: '归墟水冠', slot: 'head', at: 'cloth', d: '一顶深青的高冠，冠上一圈像漩涡一样往里卷的银纹，冠前垂一串细细的珍珠帘子挡在额前。' },
    { id: 'l3_head2', n: '鲲鳞皮盔', slot: 'head', at: 'leather', d: '一片片青灰的大鳞叠成的皮盔，盔顶立一道背鳍似的硬鬃，两颊各贴一片圆圆的鳃甲。' },
    { id: 'l3_head3', n: '潮汐重盔', slot: 'head', at: 'plate', d: '深蓝的整铸重盔，面甲上开一道弯弯的鱼嘴形缝，盔顶一圈浪花形的银边，后面拖一截鲲尾似的护颈。' }],
};
for (const b in DROP4) { DROP[b] = DROP4[b]; for (const o of DROP4[b]) addItem(Object.assign({ q: 2, il: 36, from: b }, o)) }
