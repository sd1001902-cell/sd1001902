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
