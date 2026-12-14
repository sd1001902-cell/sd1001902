/* ================= 第一个十人团本：幽都狱（按 30 级满级的队伍设计；数值照旧写 10 级时的数，按 lvK(30) 缩放） =================
   十个人：两个坦克、两个治疗、六个输出，空位电脑补。四个首领，中间夹小怪；出紫装（每个首领三件），每周一重置、打到哪存到哪。
   幽都是北海之内的黑山，舜把「四凶」关在这里。星骸落下来砸裂了狱门，四凶要出来了。内核在 20_sim.js「首领的机制（三）」一段：
   一号 梼杌：碎骨（坦克叠层，两个坦克换着拉）、凶顽（全员脚下起圈，散开）、震狱（读条后全团连着掉血，治疗要顶住）；
   二号 穷奇：噬义（点两个人，全团分成两组各分摊一下）、风旋（旋风从墙边刮过场地，看着路线躲）、腾空（半血飞上狱墙，放小怪，落地砸一下）；
   三号 浑沌：噬心（主坦身上一层吸收治疗的盾、全团跟着掉血——一个治疗专管坦克，一个管全团）、坍缩（点一个人，全团挤过去一起分摊）、乱舞（四块地三块起火，跟着安全的那块转三拍）；
   四号 饕餮：吞噬（张嘴往里吸，全团往外走）、吞坦（把主坦吞进肚子，副坦马上嘲讽）、饥饿（三成五血以下全团越来越疼，抢时间打死它）。 */
// —— 小怪（键名都带 t_ 前缀，别跟野外、五人本的撞） ——
MOB.t_haozhi = { n: '豪彘', art: ['dy', 'haozhi', 1.2], hp: 2300, dmg: 130, iv: 2, spd: 125, r: 15, aggro: 190, ranged: 320, proj: 'arrow' };                          // 背上长箭一样的白毛：远远地射毛刺
MOB.t_tulou = { n: '土蝼', art: ['dy', 'tulou', 1.25], hp: 3600, dmg: 180, iv: 1.9, spd: 130, r: 17, aggro: 150, abil: [{ k: 'line', n: '抵角', wind: 1.2, len: 270, w: 50, dmg: 380, cd: 10, first: 3 }] };      // 四只角的羊，会吃人
MOB.t_jiao = { n: '狡', art: ['dy', 'jiao', 1.15], hp: 2400, dmg: 150, iv: 1.3, spd: 165, r: 14, aggro: 150 };                                                   // 豹纹、牛角的狗：快、咬得勤
MOB.t_menghuai = { n: '孟槐', art: ['dy', 'menghuai', 1.25], hp: 4400, dmg: 165, iv: 2, spd: 110, r: 17, aggro: 150, abil: [{ k: 'pbaoe', n: '竖毛', r: 115, wind: 1.4, dmg: 330, cd: 11, first: 5 }] };      // 赤毛的刺猬：皮厚
MOB.t_nafu = { n: '那父', art: ['dy', 'nafu', 1.3], hp: 4800, dmg: 210, iv: 2.2, spd: 110, r: 18, aggro: 150, abil: [{ k: 'cone', n: '甩尾', range: 150, half: .9, wind: 1.4, dmg: 420, cd: 12, first: 6 }] };      // 白尾的牛：顶在前面挨打
MOB.t_heyu = { n: '合窳', art: ['dy', 'heyu', 1.2], hp: 2200, dmg: 70, iv: 2, spd: 125, r: 13, aggro: 190, ranged: 330, noauto: 1, prio: 3, abil: [{ k: 'cast', n: '水咒', eff: 'heal', cast: 2.4, pct: .25, cd: 8, first: 3.5, intr: 1 }, { k: 'cast', n: '黑水', eff: 'bolt', cast: 2.2, dmg: 400, cd: 6, first: 1.2, intr: 1 }] };      // 人面的猪：给同伴加血，先打断、先杀
MOB.t_qiuyu = { n: '犰狳', art: ['dy', 'qiuyu', 1.2], hp: 2100, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '啄目', eff: 'bolt', cast: 2.1, dmg: 440, cd: 4.6, first: 1.4, intr: 1 }] };
MOB.t_mafu = { n: '马腹', art: ['dy', 'mafu', 1.55], hp: 9000, dmg: 260, iv: 1.9, spd: 120, r: 22, aggro: 160, abil: [{ k: 'pbaoe', n: '虎啸', r: 125, wind: 1.5, dmg: 420, cd: 12, first: 6 }, { k: 'frenzy', at: .35 }] };      // 人面虎身：这一窝的头目
// —— 一号：梼杌 ——
MOB.t_taowu = { n: '傲狠 · 梼杌', boss: 1, raid: 1, art: ['dyb', 'taowu', 1.25], hp: 520000, dmg: 720, iv: 1.9, spd: 100, r: 36, enrage: 420,
  abil: [{ k: 'cone', n: '獠牙横扫', range: 190, half: .9, wind: 1.4, dmg: 1000, cd: 14, first: 8 },
    { k: 'gnaw', n: '碎骨', wind: 1.1, dmg: 1250, stk: .55, dur: 24, swap: 3, cd: 9, first: 4 },                          // 对着拉住它的坦克重重一下，叠一层「碎骨」（每层这一下多疼五成五）；三层就该另一个坦克嘲讽
    { k: 'spread3', n: '凶顽', t: 5, r: 75, pct: .3, self: .06, cd: 32, first: 18 },                                      // 每个人脚下一个圈，5 秒后一起炸：圈里每多一个别人，多挨三成血——散开
    { k: 'quake3', n: '震狱', cast: 2.5, cnt: 5, pct: .085, cd: 42, first: 30 }] };                                      // 读条 2.5 秒，然后全团每秒掉 8.5% 血、连着 5 下：治疗顶住
// —— 二号：穷奇 ——
MOB.t_qiongqi = { n: '翼虎 · 穷奇', boss: 1, raid: 1, art: ['dyb', 'qiongqiB', 1.15], hp: 540000, dmg: 700, iv: 1.8, spd: 108, r: 36, enrage: 420,
  abil: [{ k: 'cone', n: '扑爪', range: 180, half: .95, wind: 1.3, dmg: 950, cd: 12, first: 7 },
    { k: 'split3', n: '噬义', cnt: 2, t: 6, r: 95, tot: 1.6, cap: 1.7, need: 4, cd: 30, first: 12 },                    // 点两个人：6 秒后各自身边一圈分摊一下（一共 1.6 个人的血）。四个人一组挨四成，一个人挨就是死
    { k: 'gale', n: '风旋', cnt: 3, r: 44, spd: 170, warm: 1.4, pct: .25, push: 90, cd: 24, first: 20 },                 // 三股旋风从墙边刮过来（先画出路线）：碰到掉两成半血、被吹开
    { k: 'fly', n: '腾空', at: .5, t: 26, adds: [['t_jiao', 2], ['t_menghuai', 1]], hpK: 4, feather: { cnt: 2, r: 62, delay: 1.6, dmg: 900, cd: 4.5 }, land: { r: 130, delay: 2.2, dmg: 2600 }, buff: .12 }] };      // 半血飞上狱墙：打不到，放三只小怪、往下扔羽刃；时间到（或小怪死光）落回来砸一圈。没杀掉的小怪被它吃了，每只让它更凶一成二
// —— 三号：浑沌 ——
MOB.t_hundun = { n: '无面 · 浑沌', boss: 1, raid: 1, art: ['dyb', 'hundunB', 1.2], hp: 580000, dmg: 680, iv: 1.9, spd: 100, r: 38, enrage: 420,
  abil: [{ k: 'eat', n: '噬心', pct: .55, t: 14, raid: .035, gap: 2, cd: 34, first: 10 },                                // 主坦身上一层「噬心」：吃掉 55% 血量的治疗，14 秒后没吃满的部分变成伤害；同时全团每 2 秒掉 3.5%
    { k: 'gather', n: '坍缩', t: 6, r: 110, tot: 3.6, cap: 1.5, cd: 36, first: 24 },                                   // 点一个人：6 秒后他身边一圈分摊 3.6 个人的血——全团挤过去
    { k: 'dance', n: '乱舞', beats: 3, warm: 3, gap: 2.4, pct: .35, cd: 42, first: 38 }] };                              // 以它为中心分四块：三块起火、一块安全，一拍一拍转（共三拍），没站对挨三成半
// —— 四号：饕餮 ——
MOB.t_taotie = { n: '贪食 · 饕餮', boss: 1, raid: 1, art: ['dyb', 'taotieB', 1.2], hp: 620000, dmg: 760, iv: 1.9, spd: 98, r: 42, enrage: 450,
  abil: [{ k: 'cone', n: '横咬', range: 200, half: .9, wind: 1.4, dmg: 1050, cd: 13, first: 7 },
    { k: 'inhale', n: '吞噬', t: 6, warn: 1.2, pull: 95, r: 70, pct: .14, cd: 34, first: 16 },                          // 张嘴吸 6 秒：所有人被往嘴里拽，嘴边一圈每秒咬 14%——往外走
    { k: 'swallow', n: '吞坦', t: 7, pct: .05, cd: 30, first: 26 },                                                      // 把拉着它的坦克吞进肚子 7 秒（每秒掉 5%），副坦要马上嘲讽
    { k: 'hunger', n: '饥饿', at: .35, gap: 2, pct: .022, ramp: .0012, max: .075 }] };                                   // 三成五血以下：全团每 2 秒掉血，越来越疼，抢时间
/* 副本。size：几个人；raid：团本（每周进度）；scene：丙的团本场景（34_stage.js：jitan 祭坛大殿、rongyan 熔岩地窟、xinghai 星骸穹顶、gumu 古木根洞），没合进来之前用 th 方厅加 tint3 色调；w / h：场地大小（比五人本的 1160×800 大） */
DUNGEON.youdu = { n: '幽都狱', lv: 40, min: 40, size: 10, raid: 1, stages: [
  { n: '狱门', room: 'hall', th: 1, scene: 'jitan', w: 1360, h: 920, tint3: 'dusk', mobs: [['t_jiao', -140, -110], ['t_jiao', 140, -110], ['t_jiao', 0, -90], ['t_tulou', -60, -190], ['t_menghuai', 80, -200], ['t_haozhi', -200, -270], ['t_haozhi', 200, -270], ['t_qiuyu', 0, -300]], hpK: 5, dmgK: 1.5 },
  { n: '梼杌之笼', room: 'hall', th: 0, scene: 'jitan', w: 1360, h: 920, tint3: 'dusk', boss: 't_taowu', mobs: [['t_taowu', 0, -150]] },
  { n: '风穴', room: 'hall', th: 3, scene: 'gumu', w: 1360, h: 920, tint3: 'wind', mobs: [['t_nafu', -90, -110], ['t_nafu', 90, -110], ['t_jiao', -170, -150], ['t_jiao', 170, -150], ['t_heyu', -40, -280], ['t_qiuyu', 120, -270], ['t_qiuyu', -180, -260], ['t_haozhi', 220, -230]], hpK: 5, dmgK: 1.5 },
  { n: '穷奇台', room: 'hall', th: 3, scene: 'gumu', w: 1360, h: 920, tint3: 'wind', boss: 't_qiongqi', mobs: [['t_qiongqi', 0, -150]] },
  { n: '无面廊', room: 'hall', th: 2, scene: 'xinghai', w: 1360, h: 920, tint3: 'void', mobs: [['t_mafu', 0, -150], ['t_menghuai', -150, -120], ['t_menghuai', 150, -120], ['t_tulou', -110, -230], ['t_tulou', 110, -230], ['t_heyu', 0, -300], ['t_qiuyu', -220, -280]], hpK: 5, dmgK: 1.5 },
  { n: '浑沌渊', room: 'hall', th: 2, scene: 'xinghai', w: 1360, h: 920, tint3: 'void', boss: 't_hundun', mobs: [['t_hundun', 0, -130]] },
  { n: '饕餮宴', room: 'hall', th: 0, scene: 'rongyan', w: 1360, h: 920, tint3: 'blood', boss: 't_taotie', mobs: [['t_taotie', 0, -140]] },
] };
DG_LIST.push('youdu');
const RAID_BOSS = ['t_taowu', 't_qiongqi', 't_hundun', 't_taotie'];      // 团本的首领（每周进度按这个记）
// —— 掉落：紫装（q 3），每个首领三件，装等 46–48。每个首领一个主题色和标志物，d 里写这件长什么样（给美术画上身和图标用） ——
//   梼杌：铁灰 + 锈红，獠牙、虎足、断开的狱门铁链｜穷奇：青黑 + 风白，翼羽、刺猬一样的硬毛、旋风纹
//   浑沌：丹红 + 墨黑，没有五官的光滑圆团、四只小翼、歌舞的飘带｜饕餮：青铜绿 + 血红，饕餮兽面纹、张开的巨口獠牙、鼎
//   部位：梼杌 手、脚、戒指｜穷奇 腿、弓、匕首、饰品｜浑沌 头、法杖、饰品｜饕餮 胸、剑盾、槌盾、戒指——布皮板每个部位各一件，五种武器各一把
const DROP3 = {
  t_taowu: [{ id: 'r1_hands', n: '断锁缠手', slot: 'hands', at: 'cloth', d: '灰麻布一圈圈裹着手，手背缠一截断开的黑铁锁链，链环上锈出暗红。' },
    { id: 'r1_hands2', n: '虎足护手', slot: 'hands', at: 'leather', d: '带黑纹的虎皮护手，指尖钉着弯弯的黑爪，腕上一圈锈红的铆钉。' },
    { id: 'r1_hands3', n: '猪牙铁拳', slot: 'hands', at: 'plate', d: '铁灰拳套，指节上并排四颗发黄的猪獠牙，腕甲刻着锁链纹。' },
    { id: 'r1_feet', n: '傲狠布履', slot: 'feet', at: 'cloth', d: '暗赭色的厚布鞋，鞋头绣一张龇着獠牙的兽面，鞋帮上拖着一小段断链。' },
    { id: 'r1_feet2', n: '难训皮靴', slot: 'feet', at: 'leather', d: '虎纹皮靴，靴底做成兽足的样子，后跟各翘一根短獠牙。' },
    { id: 'r1_feet3', n: '镇狱战靴', slot: 'feet', at: 'plate', d: '铁灰重靴，靴面铸成虎足，脚踝锁着一圈崩断的狱门铁链，断口锈红。' },
    { id: 'r1_ring', n: '狱门锁环', slot: 'ring', d: '一节狱门锁链拧成的戒指，铁灰发黑，嵌一颗锈红的兽牙。' }],
  t_qiongqi: [{ id: 'r2_legs', n: '逐风长裤', slot: 'legs', at: 'cloth', d: '青黑长裤，裤脚裁成一片片羽毛，走起来像风里的翅尖，羽尖一抹白。' },
    { id: 'r2_legs2', n: '猬毛皮裤', slot: 'legs', at: 'leather', d: '青黑兽皮裤，膝盖和外侧竖着一排白色硬毛，像刺猬背上的刺。' },
    { id: 'r2_legs3', n: '翼虎腿甲', slot: 'legs', at: 'plate', d: '青黑钢腿甲，膝甲是一对收拢的小翅，甲片上刻着白色旋风纹。' },
    { id: 'r2_bow', n: '穷奇翼弓', slot: 'weapon', wt: 'bow', il: 48, d: '弓臂是一对张开的青黑翅膀，弓梢挂着白羽，弓弦上缠着旋风纹的银丝。' },
    { id: 'r2_dagger', n: '噬义双爪', slot: 'weapon', wt: 'dagger', il: 48, d: '一对弯得像虎爪的匕首，刀背上一溜白色短硬毛，柄尾各缀一根青羽。' },
    { id: 'r2_trk', n: '穷奇的翼羽', slot: 'trinket', crit: 5, d: '一根青黑长羽，羽尖一抹白，带着腥风，握着能听见风声。' }],
  t_hundun: [{ id: 'r3_head', n: '无面兜帽', slot: 'head', at: 'cloth', d: '丹红兜帽，帽子底下没有脸，只有一层光滑的墨黑面纱，帽后垂两条会飘的舞带。' },
    { id: 'r3_head2', n: '帝江皮盔', slot: 'head', at: 'leather', d: '圆鼓鼓的丹红皮盔，没有眼孔，两侧各伸出一对墨黑小翼。' },
    { id: 'r3_head3', n: '浑敦面盔', slot: 'head', at: 'plate', d: '一整块光滑无面的墨黑圆盔，边上一圈丹红火纹，两耳各有两片小翼。' },
    { id: 'r3_staff', n: '歌舞之杖', slot: 'weapon', wt: 'staff', il: 48, d: '杖头是一团没有五官的丹红圆球，四片墨黑小翼绕着它转，杖身缠着飘带。' },
    { id: 'r3_trk', n: '浑沌之核', slot: 'trinket', crit: 5, d: '没有面目的一团，丹红里透着黑，摸上去一会儿冷一会儿热。' }],
  t_taotie: [{ id: 'r4_chest', n: '饕餮纹袍', slot: 'chest', at: 'cloth', d: '青铜绿长袍，胸前一大张血红的饕餮兽面纹，袖口滚着鼎耳形的边。' },
    { id: 'r4_chest2', n: '兽面皮甲', slot: 'chest', at: 'leather', d: '深绿兽皮甲，前胸钉一块青铜饕餮面，两根獠牙从面下伸出来。' },
    { id: 'r4_chest3', n: '吞天胸甲', slot: 'chest', at: 'plate', d: '青铜色重甲，整片胸甲铸成张开的饕餮巨口，口里一线血红，肩甲是两只兽角。' },
    { id: 'r4_sword', n: '饕餮之刃', slot: 'weapon', wt: 'sword', il: 48, d: '青铜阔剑配兽面盾：剑格是饕餮的一对弯角，盾心一张血红的巨口。' },
    { id: 'r4_mace', n: '吞天战槌', slot: 'weapon', wt: 'mace', il: 48, d: '槌头是一只青铜小鼎，鼎腹铸饕餮纹、鼎口朝外像要吞人；配一面兽面盾。' },
    { id: 'r4_ring', n: '饕餮的戒', slot: 'ring', d: '青铜戒面是一张张开的兽口，衔着一颗血红的珠子。' }],
};
const RAID_THEME = { t_taowu: ['铁灰、锈红', '獠牙、虎足、断开的狱门铁链'], t_qiongqi: ['青黑、风白', '翼羽、刺猬一样的硬毛、旋风纹'], t_hundun: ['丹红、墨黑', '没有五官的光滑圆团、四只小翼、飘带'], t_taotie: ['青铜绿、血红', '饕餮兽面纹、张开的巨口獠牙、鼎'] };      // 主题色、标志物（给美术）
const DROP_N = { t_taowu: 3, t_qiongqi: 3, t_hundun: 3, t_taotie: 3 };      // 每个首领掉几件（不写就是五人本的两件）
{ const IL = { t_taowu: 46, t_qiongqi: 47, t_hundun: 47, t_taotie: 48 }; for (const b in DROP3) { DROP[b] = DROP3[b]; for (const o of DROP3[b]) addItem(Object.assign({ q: 3, il: IL[b], from: b }, o)) } }
/* 十人队伍里电脑的名字和种族：同一个职业的第二个人换个名字、换个种族，画面上分得开（行头按名字和等级配，29b_wear.js 的 botEq） */
const RAID_NAME = { warrior: ['铁砧', '石槌'], paladin: ['金钟', '晨曦'], priest: ['白芷', '青黛'], mage: ['灰袍', '玄烛'], hunter: ['长耳', '鸣镝'], rogue: ['夜枭', '影雀'] };
const RAID_RACE = { seal: { warrior: ['dwarf', 'human'], paladin: ['human', 'dwarf'], priest: ['human', 'dwarf'], mage: ['elf', 'human'], hunter: ['elf', 'dwarf'], rogue: ['human', 'elf'] },
  star: { warrior: ['kuafu', 'zhong'], paladin: ['zhong', 'kuafu'], priest: ['zhong', 'qingqiu'], mage: ['zhong', 'qingqiu'], hunter: ['qingqiu', 'kuafu'], rogue: ['qingqiu', 'zhong'] } };
