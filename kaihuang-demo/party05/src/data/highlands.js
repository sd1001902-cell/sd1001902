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
  m5: [{ k: 'ring', n: '雷环', cd: 34, first: 14, wind: 2, cnt: 3, gap: 2, spd: 330, half: .55, turn: 1.6, max: 900, pct: .4, stun: .6 },      /* 犯错代价：挨一圈 .25→.4 */      // 蓄 2 秒，顿地三下（隔 2 秒），每下一圈雷环往外扩，缺口那一块（63°）没事；挨一圈掉两成五、麻 0.6 秒。三圈的缺口各转 90° 左右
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
  m5: [{ k: 'tide', n: '涨潮', cd: 44, first: 12, warm: 3, rise: 6, hold: 8, ebb: 3, r: 230, step: 30, min: 170, full: 800, pct: .05, tick: .5 },      /* 犯错代价：水里每半秒 .04→.05 */      // 海水从四边往里涨：先亮 3 秒，6 秒涨到只剩正中半径 230 的一圈，停 8 秒，3 秒退下去；水里每半秒掉 4%、走得慢。下一次的圈小 30（最小 170）
    { k: 'mark', n: '潮印', cd: 30, first: 24, warm: 6, r: 110, pair: .3, lone: .25 },      /* 犯错代价：异色 .25→.3、落单 .2→.25 */      // 除了坦克每人一个金印或青印（两两一样）：6 秒后，身边 110 码里每有一个异色的人挨两成五；身边没有同色的人（落单）挨两成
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

/* ================= 第五个五人副本：北极天柜（满级五人本，按 40 级的队伍设计，38 级能进） =================
   《大荒北经》：「大荒之中，有山，名曰北极天柜，海水北注焉。有神，九首人面鸟身，名曰九凤。」
   海水往北倒灌进天柜山脚的大窟（巴蛇盘在里面，「巴蛇食象，三岁而出其骨」），沿着云里的栈道往上是龙螭盘踞的石台，山顶是九凤。
   数值照旧写的是 10 级时的数，按 lvK(40) 缩放。三个首领的机制在 23_mech6.js「首领的机制（六）」：
   一号 巴蛇：伏听（它伏地听动静——谁在动咬谁，站着别动）、循迹（盯上一个人的气味，他走过的路巴蛇过几秒照原样滑一遍——带着它往没人的地方走，最后自己让开）；
   二号 龙螭：翻鳞（一身鳞甲只露一面——绕到鳞缝那一面打，鳞缝隔一阵翻到另一面）、镇龙符（地上亮一道符——坦克把它引上去镇住 6 秒；引不上去它更凶）、龙吟（能打断）；
   三号 九凤：火迹（在一个地方站久了脚下起火——坦克牵着它走）、九首环顾（半血以后：跟巴蛇的伏听一样，谁动啄谁）、涅槃（打空了化成火茧——15 秒内打碎，不然浴火重生）。
   这些机制写在 MOB[..].m6 里（不写在 abil：内核的 mobAbil 不认它们，由 mech6Tick 自己排时间），abil 里只放扇形、点圈、读条这些通用的招。
   小怪：用过的小妖物换名字、换大小的「变种」；一关、三关各有一只会首领招式的「小样」（伏波长蛇会伏听、翻鳞肥遗会翻鳞），先在小怪身上学一遍。 */
// —— 一关：北注海口的小怪（键名都加 tg_，免得跟野外、别的副本重名） ——
MOB.tg_lingyu = { n: '倒海陵鱼', art: ['dy', 'lingyu', 1.4], hp: 2900, dmg: 175, iv: 1.5, spd: 150, r: 15, aggro: 150 };      // 人面鱼身、有手有脚：顺着倒灌的海水爬上来，咬得勤
MOB.tg_gui = { n: '负山老龟', art: ['dy', 'longgui', 1.6], hp: 5200, dmg: 175, iv: 2.2, spd: 95, r: 20, aggro: 150, abil: [{ k: 'pbaoe', n: '缩壳一撞', r: 115, wind: 1.4, dmg: 340, cd: 12, first: 5 }] };      // 背上长苔的大龟：壳厚
MOB.tg_changshe = { n: '伏波长蛇', art: ['dy', 'changshe', 1.5], hp: 3300, dmg: 165, iv: 1.8, spd: 135, r: 16, aggro: 150,
  m6: [{ k: 'still', n: '伏听', cd: 17, first: 6, warn: 1.8, t: 2.4, pct: .2 }] };      // 巴蛇的子孙：也会伏地听动静（先在它身上学「别动」）
MOB.tg_luoyu = { n: '鸣浪蠃鱼', art: ['dy', 'luoyu', 1.35], hp: 2000, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '鸣浪', eff: 'bolt', cast: 2.1, dmg: 440, cd: 4.6, first: 1.3, intr: 1 }] };      // 鸟翼的鱼：叫一声卷起一股浪
MOB.tg_chiru = { n: '赤鳞鱬', art: ['dy', 'chiru', 1.4], hp: 2100, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 3, abil: [{ k: 'cast', n: '潮音', eff: 'heal', cast: 2.4, pct: .3, cd: 8, first: 3.5, intr: 1 }, { k: 'cast', n: '吐沫', eff: 'bolt', cast: 2.2, dmg: 390, cd: 6, first: 1, intr: 1 }] };      // 人面的赤鱼：给同伴回血，先断先杀
// —— 三关：云栈的小怪 ——
MOB.tg_mingshe = { n: '云中鸣蛇', art: ['dy', 'mingshe', 1.55], hp: 2700, dmg: 170, iv: 1.4, spd: 165, r: 14, aggro: 150 };      // 四翼的蛇：在栈道上窜得快
MOB.tg_feiyi = { n: '翻鳞肥遗', art: ['dy', 'feiyi', 1.7], hp: 5000, dmg: 180, iv: 2, spd: 110, r: 19, aggro: 150, prio: 0,
  m6: [{ k: 'flank', n: '翻鳞', first: 9, cd: 9, warn: 1.6, arc: 1.05, good: 1.3, bad: .35 }] };      // 一首两身的蛇：一身硬鳞只有一面露缝（先在它身上学「绕到鳞缝那面打」）
MOB.tg_suanyu = { n: '惊鸣酸与', art: ['dy', 'suanyu', 1.45], hp: 2200, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '惊鸣', eff: 'shock', cast: 2.6, pct: .1, cd: 12, first: 3, intr: 1 }, { k: 'cast', n: '啄目', eff: 'bolt', cast: 2, dmg: 360, cd: 5.5, first: 7, intr: 1 }] };      // 六足四翼三目：「其鸣自詨，见则其邑有恐」——一叫全队掉血
MOB.tg_shengyu = { n: '赤羽胜遇', art: ['dy', 'shengyu', 1.35], hp: 1900, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '赤羽', eff: 'bolt', cast: 2.1, dmg: 430, cd: 4.8, first: 1.4, intr: 1 }] };
MOB.tg_qitu = { n: '三首鵸䳜', art: ['dy', 'qitu', 1.35], hp: 2000, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 3, abil: [{ k: 'cast', n: '怪笑', eff: 'heal', cast: 2.4, pct: .3, cd: 8, first: 3.5, intr: 1 }] };
// —— 一号：巴蛇 ——
MOB.tg_dashe = { n: '食象巴蛇 · 巴蛇', boss: 1, art: ['dyb', 'dashe', 1.3], hp: 128000, dmg: 830, iv: 1.8, spd: 105, r: 38, enrage: 330,
  abil: [{ k: 'cone', n: '吞象', range: 185, half: .8, wind: 1.3, dmg: 1150, cd: 12, first: 6 }],
  m6: [{ k: 'still', n: '伏听', cd: 25, first: 10, warn: 2.2, t: 3.6, pct: .38 },      // 伏地听 2.2 秒（预警），然后 3.6 秒里谁挪一步就被咬（三成八的血，每人每次最多一口）；它自己这时不打人
    { k: 'trail', n: '循迹', cd: 30, first: 20, rec: 6, step: 40, spd: 520, w: 66, warn: 1.3, dmg: 1500 }] };      // 盯一个人（不盯坦克，隔一次必盯玩家）6 秒：记下他走过的路；然后巴蛇从自己那儿出发、沿这条路滑过去（每秒 520 码），路上一段段红线到点就砸（这一下 1500）
// —— 二号：龙螭 ——
MOB.tg_longchi = { n: '鳞甲龙螭 · 龙螭', boss: 1, art: ['dyb', 'longchi', 1.15], hp: 148000, dmg: 860, iv: 1.7, spd: 110, r: 34, enrage: 330,
  abil: [{ k: 'cone', n: '螭爪', range: 180, half: .9, wind: 1.3, dmg: 1150, cd: 11, first: 6 },
    { k: 'cast', n: '龙吟', eff: 'shock', cast: 2.4, pct: .16, cd: 24, first: 9, intr: 1 }],      // 能打断；没断掉全队掉一成六、它更凶一点
  m6: [{ k: 'flank', n: '翻鳞', first: 14, cd: 15, warn: 2.5, arc: 1.05, good: 1.3, bad: .35 },      // 一开打鳞缝在背后；每 15～17 秒翻到另一面（背后、左侧、右侧里换一个，先预告 2.5 秒）。站在鳞缝那一面（左右各 60°）打 ×1.3，别的地方 ×0.35
    { k: 'seal', n: '镇龙符', cd: 32, first: 20, t: 13, r: 72, dist: 330, stun: 6, vuln: 1.4, fail: 1.2 }] };      // 在它侧面 330 码亮一道符 13 秒：它的身子踩进符的圈（72 码）就被镇住——晕 6 秒、多挨四成；没引上去，它的伤害多两成（一次次叠）
// —— 三号：九凤 ——
MOB.tg_jiufeng = { n: '九首人面 · 九凤', boss: 1, art: ['dyb', 'jiufeng', 1.2], hp: 150000, dmg: 880, iv: 1.7, spd: 110, r: 34, enrage: 390,
  abil: [{ k: 'cone', n: '九首啄', range: 190, half: 1, wind: 1.3, dmg: 1200, cd: 12, first: 7 },
    { k: 'circleT', n: '落焰', cnt: 2, r: 62, delay: 1.6, dmg: 760, cd: 13, first: 5 }],
  m6: [{ k: 'scorch', n: '火迹', dwell: 6, r: 76, life: 40, max: 7, pct: .04, tick: .5 },      // 在一个地方（30 码以内）站满 6 秒，脚下起一片火（半径 76，烧 40 秒，最多 7 片）；站在火里每半秒掉 4%
    { k: 'still', n: '九首环顾', cd: 26, first: 8, below: .5, warn: 2, t: 3, pct: .32 },      // 半血以后才有：九个头一齐扭过来盯着——跟巴蛇的伏听一样，谁动啄谁（三成二）
    { k: 'rebirth', n: '涅槃', hp: .08, t: 15, pulse: 1.5, pct: .065, back: .25, enr: 1.15, weak: .75 }] };      // 血打空了不死：化成火茧（剩 8% 的血），每 1.5 秒全队掉 6.5%；15 秒内打碎才算赢，不然浴火重生——回到两成半血、伤害多一成半（下一个火茧的血少四分之一）
/* 副本。scene：用丙的场景（34_stage.js）；th：没有场景时的方厅样子 */
DUNGEON.tiangui = { n: '北极天柜', lv: 40, min: 38, stages: [
  { n: '北注海口', room: 'hall', th: 2, scene: 'duanya', mobs: [['tg_lingyu', -110, -110], ['tg_lingyu', 110, -110], ['tg_gui', 0, -190], ['tg_changshe', -175, -175], ['tg_luoyu', -150, -280], ['tg_chiru', 160, -270]], hpK: 3.4, dmgK: 1.7 },
  { n: '食象窟', room: 'hall', th: 3, scene: 'gumu', boss: 'tg_dashe', mobs: [['tg_dashe', 0, -130]] },
  { n: '云栈', room: 'hall', th: 3, scene: 'shuangqin', mobs: [['tg_mingshe', -100, -115], ['tg_mingshe', 100, -115], ['tg_feiyi', 0, -195], ['tg_suanyu', -170, -270], ['tg_shengyu', 60, -290], ['tg_qitu', 185, -250]], hpK: 3.4, dmgK: 1.7 },
  { n: '螭蟠台', room: 'hall', th: 0, scene: 'jitan', boss: 'tg_longchi', mobs: [['tg_longchi', 0, -130]] },
  { n: '天柜之巅', room: 'hall', th: 2, scene: 'xinghai', boss: 'tg_jiufeng', mobs: [['tg_jiufeng', 0, -140]] },
] };
DG_LIST.push('tiangui');
DG_LIST.sort((a, b) => (DUNGEON[a].raid ? 1 : 0) - (DUNGEON[b].raid ? 1 : 0) || DUNGEON[a].lv - DUNGEON[b].lv);      /* 跟第四个小副本同一句：按等级排、团本放最后（谁后拼进来谁再排一次） */
/* —— 掉落：北极天柜的蓝装——满级最好的蓝装（装等 42 / 43 / 44，比团本幽都狱的紫装 46–48 低一截）。
   每个首领布、皮、板都有，六个职业每个首领都有用得上的；d 是它长什么样（以后美术照着画）。 —— */
const DROP_TG = {
  tg_dashe: [
    { id: 'tg1_chest', n: '巴蛇蜕袍', slot: 'chest', at: 'cloth', d: '用巴蛇蜕下的整张白皮裁的长袍，皮上一溜朱红圆斑从领口排到下摆；袖口翻出一圈半透明的鳞，领子立起来像蛇颈。' },
    { id: 'tg1_chest2', n: '食象皮甲', slot: 'chest', at: 'leather', d: '灰白象皮鞣的胸甲，肩头各嵌一截磨亮的象牙，胸口用朱红蛇皮绳交叉捆紧，绳头坠两枚蛇牙。' },
    { id: 'tg1_chest3', n: '盘鳞胸甲', slot: 'chest', at: 'plate', d: '一圈圈白钢甲片绕着身子盘上去，像一条蛇缠在胸口；片缘描朱红，正心钉一枚蛇眼似的红玛瑙。' },
    { id: 'tg1_feet', n: '伏听软履', slot: 'feet', at: 'cloth', d: '软底白布鞋，鞋面绣一条盘起来贴耳伏地的小蛇，鞋底垫了厚厚一层细鳞，走路没有声音。' },
    { id: 'tg1_feet2', n: '象骨皮靴', slot: 'feet', at: 'leather', d: '赭色兽皮长靴，靴筒外侧一排象骨小环扣着，靴尖包着一块弯弯的白骨。' },
    { id: 'tg1_feet3', n: '绞鳞战靴', slot: 'feet', at: 'plate', d: '白钢战靴，靴筒一圈螺旋纹的鳞甲往上绕，鞋跟钉一只朱红的蛇尾尖。' },
    { id: 'tg1_ring', n: '三岁骨环', slot: 'ring', d: '一截象骨磨的指环，骨头上有被蛇腹化了三年的细密蚀痕，内圈刻一道小小的盘蛇。' }],
  tg_longchi: [
    { id: 'tg2_legs', n: '螭纹长裤', slot: 'legs', at: 'cloth', d: '墨紫长裤，两腿外侧各绣一条无角的螭龙往下爬，龙尾在脚踝处卷成一个圈，金线勾边。' },
    { id: 'tg2_legs2', n: '翻鳞皮裤', slot: 'legs', at: 'leather', d: '黑褐硬皮裤，两腿外侧缝满倒竖的尖鳞，只有膝盖后面露一道暗红的缝，走起来鳞片一翻一翻。' },
    { id: 'tg2_legs3', n: '蟠螭腿铠', slot: 'legs', at: 'plate', d: '暗铜色腿甲，护膝铸成一只蜷着的螭首，两只弯角是骨白色，甲片接缝里透一线暗红。' },
    { id: 'tg2_hands', n: '镇符手套', slot: 'hands', at: 'cloth', d: '月白绸手套，掌心用朱砂画着一道镇龙符，手背压一枚金色的小印；指尖染成墨紫。' },
    { id: 'tg2_hands2', n: '螭爪护手', slot: 'hands', at: 'leather', d: '黑皮护手，四指各套一节弯弯的骨白爪尖，手背一溜竖起的黑刺。' },
    { id: 'tg2_hands3', n: '龙吟铁手', slot: 'hands', at: 'plate', d: '暗铜铁手甲，手背铸一张张着嘴的龙螭脸，护腕一圈细鳞，握拳时鳞片咔咔作响。' },
    { id: 'tg2_trk', n: '温凉龙珠', slot: 'trinket', crit: 5, d: '鸽蛋大的一颗珠子，一半温一半凉，里面有一缕青白的光慢慢转；拿久了掌心会发烫。' }],
  tg_jiufeng: [
    { id: 'tg3_staff', n: '九凤衔日杖', slot: 'weapon', wt: 'staff', il: 44, d: '深蓝长杖，杖头九只小小的人面鸟首围成一圈，一起衔着正中一轮金色的日；杖身缠两根蓝金长尾羽。' },
    { id: 'tg3_bow', n: '天柜长弓', slot: 'weapon', wt: 'bow', il: 44, d: '弓臂是一对张开的深蓝翅膀，羽尖描金；弓弦是金色的凤羽筋，弓把缠白云纹的布。' },
    { id: 'tg3_dagger', n: '凤凰双翎', slot: 'weapon', wt: 'dagger', il: 44, d: '一对匕首：一把赤金（凤）、一把青蓝（凰），刀身都是一根长翎的样子，柄尾各坠一枚小人面。' },
    { id: 'tg3_sword', n: '北极天剑', slot: 'weapon', wt: 'sword', il: 44, d: '长剑剑身深蓝像夜空，嵌一溜七颗金星；盾面是九凤张开的翅膀，正中一张金色人面。' },
    { id: 'tg3_mace', n: '涅槃火槌', slot: 'weapon', wt: 'mace', il: 44, d: '槌头是一枚裂开一道缝的火茧，缝里透着金红的火；配一面圆盾，盾边一圈蓝金羽毛。' },
    { id: 'tg3_head', n: '九首羽冠', slot: 'head', at: 'cloth', d: '深蓝布冠，冠顶插九支小小的金喙羽，正中一支最高；两边垂下蓝金长尾羽到肩。' },
    { id: 'tg3_head2', n: '人面鸟盔', slot: 'head', at: 'leather', d: '蓝黑硬皮盔，额前一张金色的人面，盔顶往后梳一排短羽，像鸟的冠。' },
    { id: 'tg3_head3', n: '火迹凤翼盔', slot: 'head', at: 'plate', d: '深蓝钢盔，两侧伸出一对金边的凤翼护颊，盔顶一枚火红的羽缨；盔沿一圈烧焦似的暗红纹，像它走过的地方留下的火。' }],
};
for (const b in DROP_TG) { DROP[b] = DROP_TG[b]; for (const o of DROP_TG[b]) addItem(Object.assign({ q: 2, il: { tg_dashe: 42, tg_longchi: 43, tg_jiufeng: 44 }[b], from: b }, o)) }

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
  { id: 'z5', zone: 'zhuolu', n: '鼓阵原', npc: 'cap4', lv: 32, pre: 'z3', obj: { k: 'kill', mobs: ['chebing', 'haozhu', 'mingdi'], n: 12, at: 'drum' }, rew: { xp: 22000, gold: 160, slot: 'chest', t: 16 }, s: '东北那片平地当年摆过阵，战鼓还立着。并封拖着破车辕冲阵，诸犍一吹号就是一片。清掉十二只。', t: '西边那片平地当年摆过阵，战鼓还立着。并封拖着破车辕冲阵，诸犍一吹号就是一片。清掉十二只。' },
  { id: 'z6', zone: 'zhuolu', n: '残旗', npc: 'shop4', lv: 33, pre: 'z5', obj: { k: 'relic', n: 6, at: 'drum', item: '残旗', u: '面', spr: 'flag' }, rew: { xp: 23000, gold: 170, slot: 'head', t: 16 }, s: '鼓阵原上插着当年的军旗，星骸一照，旗子上的字又亮了。拔六面回来，我想看看上面写的是谁的名号。', t: '鼓阵原上插着当年的军旗，星骸一照，旗子上的字又亮了。拔六面回来，看看是哪一路的兵。' },
  { id: 'z7', zone: 'zhuolu', n: '东海崖', npc: 'cap4', lv: 33, pre: 'z5', obj: { k: 'kill', mobs: ['yaling', 'leibie', 'langge'], n: 12, at: 'coast' }, rew: { xp: 24000, gold: 180, slot: 'feet', t: 16 }, s: '东边的断崖底下就是东海，海里的东西顺着崖爬上来了。珠蟞吐雷珠要读条，打断它。清掉十二只。', t: '北边的断崖底下就是东海，海里的东西顺着崖爬上来了。珠蟞吐雷珠要读条，打断它。清掉十二只。' },
  { id: 'z8', zone: 'zhuolu', n: '鲲', npc: 'cap4', lv: 34, pre: 'z7', obj: { k: 'boss', mob: 'kun', at: 'gate' }, rew: { xp: 20000, gold: 420, slot: 'chest', t: 17 }, s: '望海崖底下的海里塌了一座山，叫流波山，最大的几块星骸沉到了归墟，一头鲲守着。五个人一起从崖上下去，把它打倒。', t: '望海崖底下的海里塌了一座流波山，星骸沉进了归墟，被一头鲲守着。五个人一起下去，把它打倒，星骸就是咱们的。' },
  { id: 'z9', zone: 'zhuolu', n: '洪彘', npc: 'scout4', lv: 35, pre: 'z7', obj: { k: 'elite', mob: 'e_heyu', at: 'e_heyu' }, rew: { xp: 28000, gold: 300, bw: 'b_z9_' }, s: '东海崖北头趴着一只人脸猪身的合窳，叫洪彘。它一抬蹄子就离远点；低头啃骨头是在回血，打断它；血少了会发疯。', t: '东海崖北头趴着一只人脸猪身的合窳，叫洪彘。它一抬蹄子就离远点；低头啃骨头是在回血，打断它；血少了会发疯。它的骨头和牙是好材料。' },
  { id: 'z10', zone: 'zhuolu', n: '骨灰', npc: 'shop4', lv: 35, pre: 'z7', obj: { k: 'collect', mobs: ['zhongqi', 'zhongyu', 'hanfei', 'cihao'], n: 8, p: .55, item: '骨灰', u: '包' }, rew: { xp: 26000, gold: 190, slot: 'ring', t: 17 }, s: '万人冢里的东西身上都沾着骨灰，那灰吸了星骸，能镇邪。带八包回来。', t: '万人冢里的东西身上都沾着骨灰，那灰吸了星骸，一包顶十包。带八包回来。' },
  { id: 'z11', zone: 'zhuolu', n: '万人冢', npc: 'cap4', lv: 36, pre: 'z10', obj: { k: 'kill', mobs: ['zhongqi', 'zhongyu', 'hanfei', 'cihao'], n: 14, at: 'mound' }, rew: { xp: 29000, gold: 200, slot: 'legs', t: 18 }, s: '东北那片土丘全是埋人的冢，冢上的东西越聚越多。旱魃肥遗死了会留一团火，别踩。清掉十四只。', t: '西北那片土丘全是埋人的冢，冢上的东西越聚越多。旱魃肥遗死了会留一团火，别踩。清掉十四只。' },
  { id: 'z12', zone: 'zhuolu', n: '兵主旧垒', npc: 'cap4', lv: 37, pre: 'z11', obj: { k: 'kill', mobs: ['silou', 'chimeng', 'jiajiao'], n: 14, at: 'fort' }, rew: { xp: 31000, gold: 220, slot: 'chest', t: 18 }, s: '东北是蚩尤当年的营垒，土蝼和狡占了那儿，挡着去断戟门的路。土蝼低头就是要撞，往旁边让。清掉十四只。', t: '西北是蚩尤当年的营垒，土蝼和狡占了那儿，挡着去断戟门的路。土蝼低头就是要撞，往旁边让。清掉十四只。' },
  { id: 'z13', zone: 'zhuolu', n: '啼虎', npc: 'scout4', lv: 38, pre: 'z11', obj: { k: 'elite', mob: 'e_mafu', at: 'e_mafu' }, rew: { xp: 33000, gold: 340, trk: 'g_trk_8' }, s: '万人冢后头蹲着一只人脸老虎，叫起来像小孩哭，叫啼虎。它一伏身就是往面前扑；听见哭声别慌，那是在叫帮手。', t: '万人冢后头蹲着一只人脸老虎，叫起来像小孩哭，叫啼虎。它一伏身就是往面前扑；听见哭声别慌，那是在叫帮手。' },
  { id: 'z16', zone: 'zhuolu', n: '旧垒的军牌', npc: 'scout4', lv: 39, pre: 'z12', obj: { k: 'collect', mobs: ['silou', 'chimeng', 'jiajiao'], n: 9, p: .6, at: 'fort', item: '旧军牌', u: '枚' }, rew: { xp: 34000, gold: 300, slot: 'ring', t: 19 }, s: '旧垒里的兽群叼走了阵亡将士的军牌。带九枚回来，认出名字的，我会托人送回家。', t: '旧垒的名册缺了最后一页。去兵主旧垒找那些叼着军牌的野兽，带回九枚旧军牌，别让守军连名字都留不下。' },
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

