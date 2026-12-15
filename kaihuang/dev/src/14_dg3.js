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
  m4: [{ k: 'elixir', n: '不死药', cd: 25, first: 9, t: 9, tick: .5, heal: .02, burn: .025 },      /* 犯错代价：没人挡每半秒回 .008→.02 */      // 一尊巫像往它身上灌药 9 秒：有人站在药光里就挡住（挡的人每秒掉 5% 的血），没人挡它每秒回 1.6%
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
    { id: 'x3_head', n: '窫窳龙首盔', slot: 'head', at: 'leather', il: 30, d: '朱红硬皮盔做成龙首的样子：两根短角、一圈黑鬃、嘴边垂两条白须，盔顶钉着巫祝的骨符。' },
    { id: 'x3_feet', n: '不死药战靴', slot: 'feet', at: 'plate', il: 30, d: '青铜包头的板甲战靴，靴侧各挂一只朱砂封口的小药罐，鞋底刻着巫祝的符。' },
    { id: 'x3_ring', n: '贰负之梏', slot: 'ring', il: 30, d: '一截锁过贰负的青铜脚镣磨成的指环，环上还留着半个锁扣，摸着冰凉。' }],
};
for (const b in DROP_XG) { DROP[b] = DROP_XG[b]; for (const o of DROP_XG[b]) addItem(Object.assign({ q: 2, il: 28, from: b }, o)) }
