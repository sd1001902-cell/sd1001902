/* ================= 第一个十人团本：幽都狱（40 级；数值照旧写 10 级时的数，按 lvK 缩放） =================
   十个人：两个坦克、两个治疗、六个输出，空位电脑补。一张大地图四个区、八个首领，中间夹小怪；出紫装（每个首领三件，饕餮四件），每周一重置、打到哪存到哪。
   幽都是北海之内的黑山，舜把「四凶」关在这里。星骸落下来砸裂了狱门，狱里的凶兽都醒了。按教学曲线排（前面的一两样，后面的组合起来，最后一个分三个阶段）：
   一 蜚（狱门）：疫角（正面顺劈，坦克背对大家）、疫潮（驱散，驱散完脚下冒疫云快走开）；
   二 梼杌（狱门）：碎骨（坦克叠层，两个坦克换着拉）、凶顽（全员脚下起圈，散开）、震狱（读条后全团连着掉血，治疗要顶住）；
   三 鼍（风穴）：沉泥（它躺进泥潭就皮硬、回血——坦克把它拖出来）、喷泥（一条泥浆冲向点名的人，站进这条线的人一起分摊）、鼍鼓（敲肚子，小鼍从场边爬向它——路上打死，爬到了它吃掉回血变凶）；
   四 穷奇（风穴）：噬义（点两个人，全团分成两组各分摊一下）、风旋（旋风从墙边刮过场地，看着路线躲）、腾空（半血飞上狱墙，放小怪，落地砸一下）；
   五 鸓（无面廊）：双首齐啄（两个头啄主坦，副坦站过去一起挨）、焚风（地上插三根御火羽，每根只护得住四个人——分三堆躲，没躲到的烧死）、振翅（把人扇开，撞上封墙要晕——站近点）；
   六 浑沌（无面廊）：噬心（主坦身上一层吸收治疗的盾、全团跟着掉血——一个治疗专管坦克，一个管全团）、坍缩（点一个人，全团挤过去一起分摊）、乱舞（四块地三块起火，跟着安全的那块转三拍）；
   七 颙（饕餮宴）：大旱（全团一层层焦渴，场上冒泉眼，每眼只够三口——轮流去喝）、四目（睁开四只眼，背过身去）、自号（它叫自己的名字，那一刻在读条的人被打断、震晕）；
   八 饕餮（饕餮宴，最后一战，三个阶段）：开宴（吞噬、吞坦）→ 七成血「百凶反刍」（吐出吃下去的凶兽的本事：碎骨换坦、疫潮带着喷泥一起来、振翅）→ 三成五血「饿疯了」（饥饿越来越疼、吸进来马上要散开、四目）。 */
// —— 小怪（键名都带 t_ 前缀，别跟野外、五人本的撞） ——
MOB.t_haozhi = { n: '豪彘', art: ['dy', 'haozhi', 1.2], hp: 2300, dmg: 130, iv: 2, spd: 125, r: 15, aggro: 190, ranged: 320, proj: 'arrow' };                          // 背上长箭一样的白毛：远远地射毛刺
MOB.t_tulou = { n: '土蝼', art: ['dy', 'tulou', 1.25], hp: 3600, dmg: 180, iv: 1.9, spd: 130, r: 17, aggro: 150, abil: [{ k: 'line', n: '抵角', wind: 1.2, len: 270, w: 50, dmg: 380, cd: 10, first: 3 }] };      // 四只角的羊，会吃人
MOB.t_jiao = { n: '狡', art: ['dy', 'jiao', 1.15], hp: 2400, dmg: 150, iv: 1.3, spd: 165, r: 14, aggro: 150 };                                                   // 豹纹、牛角的狗：快、咬得勤
MOB.t_menghuai = { n: '孟槐', art: ['dy', 'menghuai', 1.25], hp: 4400, dmg: 165, iv: 2, spd: 110, r: 17, aggro: 150, abil: [{ k: 'pbaoe', n: '竖毛', r: 115, wind: 1.4, dmg: 330, cd: 11, first: 5 }] };      // 赤毛的刺猬：皮厚
MOB.t_nafu = { n: '那父', art: ['dy', 'nafu', 1.3], hp: 4800, dmg: 210, iv: 2.2, spd: 110, r: 18, aggro: 150, abil: [{ k: 'cone', n: '甩尾', range: 150, half: .9, wind: 1.4, dmg: 420, cd: 12, first: 6 }] };      // 白尾的牛：顶在前面挨打
MOB.t_heyu = { n: '合窳', art: ['dy', 'heyu', 1.2], hp: 2200, dmg: 70, iv: 2, spd: 125, r: 13, aggro: 190, ranged: 330, noauto: 1, prio: 3, abil: [{ k: 'cast', n: '水咒', eff: 'heal', cast: 2.4, pct: .25, cd: 8, first: 3.5, intr: 1 }, { k: 'cast', n: '黑水', eff: 'bolt', cast: 2.2, dmg: 400, cd: 6, first: 1.2, intr: 1 }] };      // 人面的猪：给同伴加血，先打断、先杀
MOB.t_qiuyu = { n: '犰狳', art: ['dy', 'qiuyu', 1.2], hp: 2100, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '啄目', eff: 'bolt', cast: 2.1, dmg: 440, cd: 4.6, first: 1.4, intr: 1 }] };
MOB.t_mafu = { n: '马腹', art: ['dy', 'mafu', 1.55], hp: 9000, dmg: 260, iv: 1.9, spd: 120, r: 22, aggro: 160, abil: [{ k: 'pbaoe', n: '虎啸', r: 125, wind: 1.5, dmg: 420, cd: 12, first: 6 }, { k: 'frenzy', at: .35 }] };      // 人面虎身：这一窝的头目
MOB.t_tuozi = { n: '小鼍', art: ['dyb', 'tuo', .62, 'sepia(.5) saturate(1.2) brightness(.9)'], hp: 3000, dmg: 0, iv: 9, spd: 52, r: 18, aggro: 0, noauto: 1, brood: 1 };      // 鼍鼓叫出来的小鼍：不打人，一直往大鼍那儿爬
MOB.t_yihuai = Object.assign({}, MOB.t_menghuai, { n: '疫孟槐', art: ['dy', 'menghuai', 1.1], hp: 3600, abil: [{ k: 'dot', n: '疫刺', pct: .02, t: 10, cd: 9, first: 4 }] });      // 小怪里先教「驱散」：中了疫刺，牧师会净化
// —— 一号：蜚（大地图第一个首领：只教两样——正面顺劈要背对大家拉，疫潮要驱散、驱散完脚下冒疫云快走开）。黑水玄宫里也有一只缩小的蜚当精英：这里放大到 1.4 倍、换成枯白泛绿的配色、身边一团疫雾，名字叫「疫主」 ——
MOB.t_fei = { n: '疫主 · 蜚', boss: 1, raid: 1, art: ['dyb', 'fei', 1.4, 'hue-rotate(70deg) saturate(.7) brightness(1.15)'], aura: 'plague', hp: 440000, dmg: 950, iv: 1.9, spd: 100, r: 36, enrage: 420,
  abil: [{ k: 'cone', n: '疫角', range: 215, half: 1, wind: 1.2, dmg: 1650, cd: 8, first: 5 },                                          // 常出的正面顺劈：坦克把它的头背对大家，别人别站它正面
    { k: 'plague', n: '疫潮', cnt: 2, more: .5, pct: .042, t: 12, r: 110, delay: 2.4, bdmg: 1830, cd: 17, first: 10 }] };      // 点两个人（半血以后三个）中疫潮：每秒掉 3.5%；牧师驱散后那人脚下冒一圈疫云 2.4 秒后炸——走开。没人驱散，12 秒后传给身边两个人
// —— 二号：梼杌 ——
MOB.t_taowu = { n: '傲狠 · 梼杌', boss: 1, raid: 1, art: ['dyb', 'taowu', 1.25], hp: 520000, dmg: 1130, iv: 1.9, spd: 100, r: 36, enrage: 420,
  abil: [{ k: 'cone', n: '獠牙横扫', range: 190, half: .9, wind: 1.4, dmg: 1650, cd: 14, first: 8 },
    { k: 'gnaw', n: '碎骨', wind: 1.1, dmg: 1830, stk: .72, dur: 24, swap: 3, cd: 9, first: 4 },                          // 对着拉住它的坦克重重一下，叠一层「碎骨」（每层这一下多疼五成五）；三层就该另一个坦克嘲讽
    { k: 'spread3', n: '凶顽', t: 5, r: 75, pct: .45, self: .105, cd: 32, first: 18 },                                      // 每个人脚下一个圈，5 秒后一起炸：圈里每多一个别人，多挨三成血——散开
    { k: 'quake3', n: '震狱', cast: 2.5, cnt: 5, pct: .18, cd: 42, first: 30 }] };                                      // 读条 2.5 秒，然后全团每秒掉 8.5% 血、连着 5 下：治疗顶住
// —— 三号：鼍（风穴西边的泥潭）。黑水玄宫里也有缩小的鼍当精英：这里放大到 1.55 倍、泥褐配色、抬着头趴着，身边一圈泥水 ——
MOB.t_tuo = { n: '鼓腹 · 鼍', boss: 1, raid: 1, art: ['dyb', 'tuo', 1.55, 'sepia(.6) saturate(1.35) hue-rotate(-12deg) brightness(.92)', { tilt: -.16, lift: 6 }], aura: 'mud', hp: 500000, dmg: 1090, iv: 2, spd: 95, r: 40, enrage: 450,
  abil: [{ k: 'cone', n: '鼍吻', range: 200, half: .85, wind: 1.3, dmg: 1750, cd: 11, first: 6 },                       // 正面一口
    { k: 'mire', n: '沉泥', r: 115, life: 75, max: 3, guard: .45, regen: .004, cd: 24, first: 9 },                     // 脚下吐一片泥潭（留 75 秒，最多三片）：它躺在泥里只挨四成五、每秒回 0.4% 血——坦克把它拖出来
    { k: 'sludge', n: '喷泥', t: 5, w: 76, tot: 4.12, cap: 1.5, need: 5, cd: 28, first: 15 },                         // 点一个人：5 秒后一股泥浆从它嘴里冲向那人（一直冲到场边），站在这条线上的人一起分摊（一共 2.8 个人的血）——五个人以上站进线里
    { k: 'brood', n: '鼍鼓', cnt: 3, more: .5, mob: 't_tuozi', beats: 3, pct: .115, eat: .055, buff: .22, cd: 40, first: 26 }] };      // 敲三下肚子（全团每下掉 5%），三只小鼍（半血以后四只）从场边往它身上爬：爬到了它吃掉，回 4% 血、伤害多一成五
// —— 四号：穷奇 ——
MOB.t_qiongqi = { n: '翼虎 · 穷奇', boss: 1, raid: 1, art: ['dyb', 'qiongqiB', 1.15], hp: 540000, dmg: 1040, iv: 1.8, spd: 108, r: 36, enrage: 420,
  abil: [{ k: 'cone', n: '扑爪', range: 180, half: .95, wind: 1.3, dmg: 1460, cd: 12, first: 7 },
    { k: 'split3', n: '噬义', cnt: 2, t: 6, r: 95, tot: 1.6, cap: 1.7, need: 4, cd: 30, first: 12 },                    // 点两个人：6 秒后各自身边一圈分摊一下（一共 1.6 个人的血）。四个人一组挨四成，一个人挨就是死
    { k: 'gale', n: '风旋', cnt: 3, r: 44, spd: 170, warm: 1.4, pct: .33, push: 90, cd: 24, first: 20 },                 // 三股旋风从墙边刮过来（先画出路线）：碰到掉两成半血、被吹开
    { k: 'fly', n: '腾空', at: .5, t: 26, adds: [['t_jiao', 2], ['t_menghuai', 1]], hpK: 4, feather: { cnt: 2, r: 62, delay: 1.6, dmg: 1400, cd: 4.5 }, land: { r: 130, delay: 2.2, dmg: 2600 }, buff: .12 }] };      // 半血飞上狱墙：打不到，放三只小怪、往下扔羽刃；时间到（或小怪死光）落回来砸一圈。没杀掉的小怪被它吃了，每只让它更凶一成二
// —— 五号：鸓（无面廊入口）。「其状如鹊，赤黑而两首四足，可以御火」：放大到 1.45 倍、赤黑更深，两只翅膀一直半张着 ——
MOB.t_lei = { n: '两首 · 鸓', boss: 1, raid: 1, art: ['dyb', 'lei2', 1.45, 'saturate(1.5) contrast(1.15) brightness(.92)', { lift: 14 }], aura: 'ember', hp: 560000, dmg: 1170, iv: 1.8, spd: 105, r: 38, enrage: 270,
  abil: [{ k: 'cone', n: '赤喙', range: 190, half: .8, wind: 1.2, dmg: 1750, cd: 12, first: 7 },
    { k: 'twin', n: '双首齐啄', wind: 2.2, r: 75, dmg: 9250, cd: 18, first: 11 },                                    // 两个头一起啄主坦：主坦身边 75 码里的人平分这一下——副坦站过去一起挨，一个人挨要去八成血
    { k: 'shelter', n: '焚风', cnt: 3, t: 6, r: 70, cap: 4, pct: 1.2, cd: 46, first: 30 },                            // 插下三根御火羽，6 秒后焚风扫过全场：站在羽毛旁边（70 码）的人没事，每根最多护四个人（离得近的先算），其余的人烧死
    { k: 'flap', n: '振翅', wind: 2.2, push: 260, wall: .65, stun: 2.5, cd: 30, first: 20 }] };                       // 蓄 2.2 秒，两翅一扇：所有人被往外推 260 码；撞上封住场地的光墙的人掉五成、晕 2.5 秒——站得离它近一点
// —— 六号：浑沌 ——
MOB.t_hundun = { n: '无面 · 浑沌', boss: 1, raid: 1, art: ['dyb', 'hundunB', 1.2], hp: 580000, dmg: 1140, iv: 1.9, spd: 100, r: 38, enrage: 420,
  abil: [{ k: 'eat', n: '噬心', pct: .78, t: 12, raid: .08, gap: 2, cd: 34, first: 10 },                                // 主坦身上一层「噬心」：吃掉 55% 血量的治疗，14 秒后没吃满的部分变成伤害；同时全团每 2 秒掉 3.5%
    { k: 'gather', n: '坍缩', t: 6, r: 110, tot: 4.86, cap: 1.5, cd: 36, first: 24 },                                   // 点一个人：6 秒后他身边一圈分摊 3.6 个人的血——全团挤过去
    { k: 'dance', n: '乱舞', beats: 3, warm: 3, gap: 2.4, pct: .455, cd: 42, first: 38 }] };                              // 以它为中心分四块：三块起火、一块安全，一拍一拍转（共三拍），没站对挨三成半
// —— 七号：颙（饕餮宴西边的焦土）。「其状如枭，人面四目而有耳……见则天下大旱」：放大到 1.5 倍、焦黄配色、飘在半空 ——
MOB.t_yong = { n: '大旱 · 颙', boss: 1, raid: 1, art: ['dyb', 'yong', 1.5, 'sepia(.45) saturate(1.6) hue-rotate(-8deg) brightness(1.08)', { lift: 22, bob: 1 }], aura: 'heat', hp: 600000, dmg: 1210, iv: 1.9, spd: 100, r: 38, enrage: 300,
  abil: [{ k: 'cone', n: '枭爪', range: 190, half: .9, wind: 1.3, dmg: 1840, cd: 12, first: 6 },
    { k: 'drought', n: '大旱', gap: 6, pct: .0071, wave: 30, w1: 12, cnt: 3, sips: 3, life: 20, r: 46 },              // 开打起每 6 秒全团加一层焦渴（每层每秒掉 0.55%）；12 秒起每 30 秒冒三眼泉，每眼只够三口（喝一口焦渴全清；九口十个人——总有人这一轮喝不上），20 秒干涸
    { k: 'gaze', n: '四目', wind: 2.6, half: 1.3, pct: .625, stun: 1.5, cd: 20, first: 16 },                             // 睁开四只眼 2.6 秒：到点还脸朝着它的人（左右 75° 以内）掉五成、晕 1.5 秒——往外走，背过身去
    { k: 'scream', n: '自号', cast: 2.2, pct: .545, stun: 2, cd: 21, first: 10 }] };                                   // 「颙——」叫自己的名字（读 2.2 秒，打断不了）：那一刻正在读条的人被打断、掉四成、晕 2 秒——停手
// —— 八号：饕餮（最后一战，三个阶段；ph 写这一招在哪几个阶段用）。它把狱里的凶兽吃了个遍，第二阶段把它们的本事吐出来 ——
MOB.t_taotie = { n: '贪食 · 饕餮', boss: 1, raid: 1, art: ['dyb', 'taotieB', 1.3], hp: 640000, dmg: 1300, iv: 1.9, spd: 98, r: 42, enrage: 420,
  abil: [{ k: 'phase', at: [.7, .35], cast: 3, push: 200, pct: .335, n: ['百凶反刍', '饿疯了'] },                          // 七成、三成五血：仰头咆哮 3 秒（打不断，全团掉一成、被吼开 200 码），换下一阶段
    { k: 'cone', n: '横咬', range: 200, half: .9, wind: 1.4, dmg: 1850, cd: 13, first: 7 },
    { k: 'inhale', n: '吞噬', ph: [1, 3], t: 6, warn: 1.2, pull: 95, r: 70, pct: .25, cd: 34, first: 16, then: 'spread3' },      // 张嘴吸 6 秒：往外走。第三阶段吸完马上接「凶顽」——从嘴边跑开还要散开
    { k: 'swallow', n: '吞坦', ph: [1, 3], t: 7, pct: .079, cd: 30, first: 26 },                                          // 把拉着它的坦克吞进肚子 7 秒（每秒掉 5%），副坦要马上嘲讽
    { k: 'gnaw', n: '碎骨', ph: [2], wind: 1.1, dmg: 1900, stk: .7, dur: 24, swap: 3, cd: 9, first: 5 },               // 第二阶段：梼杌的碎骨——三层换坦
    { k: 'plague', n: '疫潮', ph: [2], cnt: 2, more: 0, pct: .045, t: 12, r: 110, delay: 2.4, bdmg: 2100, cd: 30, first: 10, with: 'sludge' },      // 蜚的疫潮，同时喷泥：中了疫潮的人别在泥浆线上被驱散（疫云会炸到线上的人）
    { k: 'sludge', n: '喷泥', ph: [2], t: 5, w: 76, tot: 3.5, cap: 1.5, need: 5, cd: 9999, first: 9999 },                  // 只跟着疫潮一起出（鼍的本事）
    { k: 'flap', n: '振翅', ph: [2], wind: 2.2, push: 230, wall: .5, stun: 2.5, cd: 26, first: 20 },                    // 鸓的振翅
    { k: 'spread3', n: '凶顽', ph: [3], t: 5, r: 75, pct: .42, self: .1, cd: 9999, first: 9999 },                         // 只跟着吞噬一起出
    { k: 'gaze', n: '四目', ph: [3], wind: 2.6, half: 1.3, pct: .6, stun: 1.5, cd: 28, first: 12 },                   // 颙的四目
    { k: 'hunger', n: '饥饿', at: .35, gap: 2, pct: .045, ramp: .0045, max: .15 }] };                                    // 三成五血以下：全团每 2 秒掉血，越来越疼，抢时间
/* 副本。size：几个人；raid：团本（每周进度）；map：用大地图（RAID_MAP，21_raidmap.js 跑），stages 只是首领的名单（选副本的牌、每周进度用） */
DUNGEON.youdu = { n: '幽都狱', lv: 40, min: 40, size: 10, raid: 1, map: 'youdu', stages: [
  { n: '狱门', boss: 't_fei', mobs: [['t_fei']] }, { n: '狱门', boss: 't_taowu', mobs: [['t_taowu']] }, { n: '风穴', boss: 't_tuo', mobs: [['t_tuo']] }, { n: '风穴', boss: 't_qiongqi', mobs: [['t_qiongqi']] },
  { n: '无面廊', boss: 't_lei', mobs: [['t_lei']] }, { n: '无面廊', boss: 't_hundun', mobs: [['t_hundun']] }, { n: '饕餮宴', boss: 't_yong', mobs: [['t_yong']] }, { n: '饕餮宴', boss: 't_taotie', mobs: [['t_taotie']] }] };
/* 团本大地图（像野外那样一张大图，镜头跟着走）：四个区域连成一个「U」字——狱门（西南，入口）→ 风穴（西北）→ 无面廊（东北）→ 饕餮宴（东南），每个区两个首领。
   regions：区域的范围、场景气质（丙的 jitan / gumu / xinghai / rongyan）、复活点 cp；walls：区域之间的墙（a 'h' 横、'v' 竖，at 在哪条线上，from–to 多长），gate 是墙上的门，
   r 号区域的首领都打倒了才开；arenas：首领的场地（圆，进去开打、封住）；packs：小怪群（站桩的写 at，巡逻的写 pat 两个点）；o 是自动推进时的先后。 */
const RAID_MAP = { youdu: { w: 4400, h: 3600, entry: [-1100, 1720], hpK: 4.5, dmgK: 1.5,
  regions: [
    { id: 1, n: '狱门', scene: 'jitan', x0: -2200, x1: 0, y0: 0, y1: 1800, cp: [-1100, 1660] },
    { id: 2, n: '风穴', scene: 'gumu', x0: -2200, x1: 0, y0: -1800, y1: 0, cp: [-1100, -150] },
    { id: 3, n: '无面廊', scene: 'xinghai', x0: 0, x1: 2200, y0: -1800, y1: 0, cp: [150, -1100] },
    { id: 4, n: '饕餮宴', scene: 'rongyan', x0: 0, x1: 2200, y0: 0, y1: 1800, cp: [1100, 150] }],
  walls: [{ a: 'h', at: 0, from: -2200, to: 0, gate: { c: -1100, w: 300, r: 1 } }, { a: 'v', at: 0, from: -1800, to: 0, gate: { c: -1100, w: 300, r: 2 } },
    { a: 'h', at: 0, from: 0, to: 2200, gate: { c: 1100, w: 300, r: 3 } }, { a: 'v', at: 0, from: 0, to: 1800 }],
  arenas: [{ boss: 't_fei', reg: 1, x: -1700, y: 650, r: 400, o: 4 }, { boss: 't_taowu', reg: 1, x: -480, y: 600, r: 420, o: 7 },
    { boss: 't_tuo', reg: 2, x: -1650, y: -1250, r: 410, o: 10 }, { boss: 't_qiongqi', reg: 2, x: -520, y: -1300, r: 430, o: 12 },
    { boss: 't_lei', reg: 3, x: 760, y: -1300, r: 390, o: 15 }, { boss: 't_hundun', reg: 3, x: 1700, y: -1150, r: 430, o: 17 },
    { boss: 't_yong', reg: 4, x: 470, y: 1180, r: 400, o: 20 }, { boss: 't_taotie', reg: 4, x: 1560, y: 1200, r: 460, o: 22 }],
  packs: [
    { reg: 1, o: 1, at: [-1100, 1290], mobs: [['t_jiao', -60, 0], ['t_jiao', 60, 0], ['t_menghuai', 0, -55]] },                                             // 站桩：狡、孟槐（孟槐会竖毛——躲圈）
    { reg: 1, o: 2, pat: [[-1550, 1130], [-650, 1130]], mobs: [['t_nafu', -35, 0], ['t_nafu', 35, 0]] },                                                       // 巡逻：两头那父（会甩尾——正面别站）
    { reg: 1, o: 3, at: [-1700, 1230], mobs: [['t_yihuai', -50, 0], ['t_yihuai', 50, 0], ['t_jiao', 0, 50]] },                                               // 蜚的门口：疫孟槐（中疫刺要驱散，先教一遍）
    { reg: 1, o: 5, at: [-1100, 780], mobs: [['t_heyu', 0, -45], ['t_qiuyu', -70, 10], ['t_qiuyu', 70, 10], ['t_haozhi', 0, 60]] },                           // 读条的：合窳加血、犰狳啄目——打断、先杀合窳
    { reg: 1, o: 6, at: [-1100, 380], mobs: [['t_mafu', 0, -30], ['t_tulou', -80, 20], ['t_tulou', 80, 20]] },                                                // 梼杌门口：马腹带两只土蝼
    { reg: 2, o: 8, at: [-1100, -430], mobs: [['t_jiao', -60, 0], ['t_jiao', 60, 0], ['t_nafu', 0, -50]] },
    { reg: 2, o: 9, at: [-1650, -650], mobs: [['t_tulou', -60, 0], ['t_tulou', 60, 0], ['t_yihuai', 0, -50]] },                                              // 鼍的泥潭口
    { reg: 2, o: 11, pat: [[-1150, -900], [-1150, -1500]], mobs: [['t_tulou', -40, 0], ['t_tulou', 40, 0]] },                                                 // 两个首领中间来回走
    { reg: 3, o: 13, at: [300, -800], mobs: [['t_heyu', 0, -40], ['t_qiuyu', -70, 10], ['t_qiuyu', 70, 10]] },
    { reg: 3, o: 14, at: [300, -1420], mobs: [['t_haozhi', -50, 0], ['t_haozhi', 50, 0], ['t_menghuai', 0, 50]] },                                           // 鸓的门口
    { reg: 3, o: 16, at: [1240, -700], mobs: [['t_menghuai', -60, 0], ['t_menghuai', 60, 0], ['t_haozhi', 0, -50]] },
    { reg: 3, o: 18, at: [1100, -330], mobs: [['t_mafu', 0, -30], ['t_qiuyu', -80, 20], ['t_heyu', 80, 20]] },                                                // 去饕餮宴的门口
    { reg: 4, o: 19, at: [1100, 430], mobs: [['t_mafu', 0, -30], ['t_nafu', -80, 20], ['t_nafu', 80, 20]] },
    { reg: 4, o: 21, pat: [[1000, 650], [1000, 1500]], mobs: [['t_jiao', -40, 0], ['t_jiao', 40, 0], ['t_jiao', 0, 40]] },                                    // 颙和饕餮中间来回走
    { reg: 4, o: 21.5, at: [1560, 560], mobs: [['t_yihuai', -60, 0], ['t_yihuai', 60, 0], ['t_tulou', 0, -50]] }],                                          // 饕餮的门口
  route: [[-1100, 1700], [-1100, 1130], [-1650, 1000], [-1100, 780], [-750, 900], [-1100, 380], [-1100, -120], [-1100, -430], [-1650, -650], [-1650, -1250], [-1150, -1200], [-520, -1300], [-150, -1100], [150, -1100], [300, -1100], [760, -1300], [1240, -800], [1700, -1150], [1100, -400], [1100, 150], [1100, 430], [700, 800], [470, 1180], [1000, 1000], [1560, 560], [1560, 1200]] } };
DG_LIST.push('youdu');
const RAID_BOSS = ['t_fei', 't_taowu', 't_tuo', 't_qiongqi', 't_lei', 't_hundun', 't_yong', 't_taotie'];      // 团本的首领（每周进度按这个记）
// —— 掉落：紫装（q 3），每个首领三件（饕餮多一件），装等 46–49。每个首领一个主题色和标志物，d 里写这件长什么样（给美术画上身和图标用） ——
//   蜚：枯白 + 疫绿｜梼杌：铁灰 + 锈红｜鼍：苔绿 + 泥褐，鼍鳞、鼍鼓、干裂的青泥｜穷奇：青黑 + 风白｜鸓：赤 + 黑（一半一半），两个鹊头、四只鸟爪、烧不着的黑羽
//   浑沌：丹红 + 墨黑｜颙：焦黄 + 赭，人脸枭面、四只眼、龟裂的旱地纹｜饕餮：青铜绿 + 血红，饕餮兽面纹、张开的巨口獠牙、鼎
//   部位：蜚 头、戒指、饰品｜梼杌 手、脚、戒指｜鼍 胸（板）、脚（皮）、腿（布）｜穷奇 腿、弓、匕首、饰品｜鸓 法杖、手（板）、腿（皮）｜浑沌 头、法杖、饰品｜颙 弓、手（皮）、脚（布）｜饕餮 胸、剑盾、槌盾、戒指、饰品
const DROP3 = {
  t_fei: [{ id: 'r0_head', n: '疫目兜帽', slot: 'head', at: 'cloth', d: '枯白麻布兜帽，额前缝一只碧绿的独眼，帽尾拖一条蛇尾似的布带。' },
    { id: 'r0_head2', n: '独目皮盔', slot: 'head', at: 'leather', d: '白牛皮盔，正中嵌一颗独眼形的疫绿宝石，两侧垂着枯草编的流苏。' },
    { id: 'r0_head3', n: '蜚角重盔', slot: 'head', at: 'plate', d: '骨白色的重盔，顶上一对弯牛角，面甲正中一道独眼形的绿缝。' },
    { id: 'r0_ring', n: '蛇尾指环', slot: 'ring', d: '一条细细的白蛇尾绕成的戒指，尾尖一点疫绿。' },
    { id: 'r0_trk', n: '枯泉之铃', slot: 'trinket', crit: 5, d: '一只骨白的牛铃，里面装着一撮枯草，摇起来冒一缕疫绿的烟。' }],
  t_taowu: [{ id: 'r1_hands', n: '断锁缠手', slot: 'hands', at: 'cloth', d: '灰麻布一圈圈裹着手，手背缠一截断开的黑铁锁链，链环上锈出暗红。' },
    { id: 'r1_hands2', n: '虎足护手', slot: 'hands', at: 'leather', d: '带黑纹的虎皮护手，指尖钉着弯弯的黑爪，腕上一圈锈红的铆钉。' },
    { id: 'r1_hands3', n: '猪牙铁拳', slot: 'hands', at: 'plate', d: '铁灰拳套，指节上并排四颗发黄的猪獠牙，腕甲刻着锁链纹。' },
    { id: 'r1_feet', n: '傲狠布履', slot: 'feet', at: 'cloth', d: '暗赭色的厚布鞋，鞋头绣一张龇着獠牙的兽面，鞋帮上拖着一小段断链。' },
    { id: 'r1_feet2', n: '难训皮靴', slot: 'feet', at: 'leather', d: '虎纹皮靴，靴底做成兽足的样子，后跟各翘一根短獠牙。' },
    { id: 'r1_feet3', n: '镇狱战靴', slot: 'feet', at: 'plate', d: '铁灰重靴，靴面铸成虎足，脚踝锁着一圈崩断的狱门铁链，断口锈红。' },
    { id: 'r1_ring', n: '狱门锁环', slot: 'ring', d: '一节狱门锁链拧成的戒指，铁灰发黑，嵌一颗锈红的兽牙。' }],
  t_tuo: [{ id: 'r5_chest3', n: '鼍鳞胸甲', slot: 'chest', at: 'plate', d: '苔绿色的重甲，胸前一片片鼍鳞像屋瓦一样叠着，腹甲正中绷着一面小鼓皮，鼓心描一圈泥褐的水纹。' },
    { id: 'r5_feet2', n: '沉渊皮靴', slot: 'feet', at: 'leather', d: '泥褐色的鼍皮短靴，靴面一排凸起的鳞脊，靴底沾着干裂的青泥，脚踝缠两圈鼓绳。' },
    { id: 'r5_legs', n: '鼓腹长裤', slot: 'legs', at: 'cloth', d: '苔绿长裤，两个膝头各缝一块圆圆的鼓皮，裤脚一圈泥褐的水纹，像刚从泥潭里走出来。' }],
  t_qiongqi: [{ id: 'r2_legs', n: '逐风长裤', slot: 'legs', at: 'cloth', d: '青黑长裤，裤脚裁成一片片羽毛，走起来像风里的翅尖，羽尖一抹白。' },
    { id: 'r2_legs2', n: '猬毛皮裤', slot: 'legs', at: 'leather', d: '青黑兽皮裤，膝盖和外侧竖着一排白色硬毛，像刺猬背上的刺。' },
    { id: 'r2_legs3', n: '翼虎腿甲', slot: 'legs', at: 'plate', d: '青黑钢腿甲，膝甲是一对收拢的小翅，甲片上刻着白色旋风纹。' },
    { id: 'r2_bow', n: '穷奇翼弓', slot: 'weapon', wt: 'bow', il: 48, d: '弓臂是一对张开的青黑翅膀，弓梢挂着白羽，弓弦上缠着旋风纹的银丝。' },
    { id: 'r2_dagger', n: '噬义双爪', slot: 'weapon', wt: 'dagger', il: 48, d: '一对弯得像虎爪的匕首，刀背上一溜白色短硬毛，柄尾各缀一根青羽。' },
    { id: 'r2_trk', n: '穷奇的翼羽', slot: 'trinket', crit: 5, d: '一根青黑长羽，羽尖一抹白，带着腥风，握着能听见风声。' }],
  t_lei: [{ id: 'r6_staff', n: '御火羽杖', slot: 'weapon', wt: 'staff', il: 48, d: '黑木长杖，杖头是两只背对背的鹊头，一只赤、一只黑，中间夹着一根烧不着的黑羽，羽边一线火红。' },
    { id: 'r6_hands3', n: '两首铁爪', slot: 'hands', at: 'plate', d: '一只赤铁、一只黑铁的手甲，手背各铸一个鹊头，五指收成鸟爪，爪尖一点火红。' },
    { id: 'r6_legs2', n: '赤黑羽裤', slot: 'legs', at: 'leather', d: '左腿赤、右腿黑的皮裤，外侧一排短羽，羽尖像烧过一样微微发亮。' }],
  t_hundun: [{ id: 'r3_head', n: '无面兜帽', slot: 'head', at: 'cloth', d: '丹红兜帽，帽子底下没有脸，只有一层光滑的墨黑面纱，帽后垂两条会飘的舞带。' },
    { id: 'r3_head2', n: '帝江皮盔', slot: 'head', at: 'leather', d: '圆鼓鼓的丹红皮盔，没有眼孔，两侧各伸出一对墨黑小翼。' },
    { id: 'r3_head3', n: '浑敦面盔', slot: 'head', at: 'plate', d: '一整块光滑无面的墨黑圆盔，边上一圈丹红火纹，两耳各有两片小翼。' },
    { id: 'r3_staff', n: '歌舞之杖', slot: 'weapon', wt: 'staff', il: 48, d: '杖头是一团没有五官的丹红圆球，四片墨黑小翼绕着它转，杖身缠着飘带。' },
    { id: 'r3_trk', n: '浑沌之核', slot: 'trinket', crit: 5, d: '没有面目的一团，丹红里透着黑，摸上去一会儿冷一会儿热。' }],
  t_yong: [{ id: 'r7_bow', n: '四目长弓', slot: 'weapon', wt: 'bow', il: 48, d: '焦黄的长弓，弓臂正中一张人脸似的枭面，四只眼一齐睁着；弓梢垂着赭色的枭羽。' },
    { id: 'r7_hands2', n: '枭爪护手', slot: 'hands', at: 'leather', d: '赭色皮护手，指尖弯成枭爪，手背钉着四颗圆眼似的铜钉，掌心一道龟裂纹。' },
    { id: 'r7_feet', n: '旱地布履', slot: 'feet', at: 'cloth', d: '焦黄的布鞋，鞋面绣着龟裂的旱地纹，鞋头各缝两只小小的赭色眼睛。' }],
  t_taotie: [{ id: 'r4_chest', n: '饕餮纹袍', slot: 'chest', at: 'cloth', d: '青铜绿长袍，胸前一大张血红的饕餮兽面纹，袖口滚着鼎耳形的边。' },
    { id: 'r4_chest2', n: '兽面皮甲', slot: 'chest', at: 'leather', d: '深绿兽皮甲，前胸钉一块青铜饕餮面，两根獠牙从面下伸出来。' },
    { id: 'r4_chest3', n: '吞天胸甲', slot: 'chest', at: 'plate', d: '青铜色重甲，整片胸甲铸成张开的饕餮巨口，口里一线血红，肩甲是两只兽角。' },
    { id: 'r4_sword', n: '饕餮之刃', slot: 'weapon', wt: 'sword', il: 48, d: '青铜阔剑配兽面盾：剑格是饕餮的一对弯角，盾心一张血红的巨口。' },
    { id: 'r4_mace', n: '吞天战槌', slot: 'weapon', wt: 'mace', il: 48, d: '槌头是一只青铜小鼎，鼎腹铸饕餮纹、鼎口朝外像要吞人；配一面兽面盾。' },
    { id: 'r4_ring', n: '饕餮的戒', slot: 'ring', d: '青铜戒面是一张张开的兽口，衔着一颗血红的珠子。' },
    { id: 'r4_trk', n: '饕餮之鼎', slot: 'trinket', crit: 6, il: 49, d: '巴掌大的一只青铜小鼎，鼎腹铸饕餮纹，三只鼎足是獠牙，鼎里永远冒着一缕血红的热气。' }],
};
const RAID_THEME = { t_fei: ['枯白、疫绿', '独眼、蛇尾、枯草'], t_taowu: ['铁灰、锈红', '獠牙、虎足、断开的狱门铁链'], t_tuo: ['苔绿、泥褐', '鼍鳞、鼍鼓（鼓皮、鼓绳）、干裂的青泥'], t_lei: ['赤、黑（一半一半）', '两个鹊头、四只鸟爪、烧不着的黑羽'], t_yong: ['焦黄、赭', '人脸枭面、四只眼、龟裂的旱地纹'], t_qiongqi: ['青黑、风白', '翼羽、刺猬一样的硬毛、旋风纹'], t_hundun: ['丹红、墨黑', '没有五官的光滑圆团、四只小翼、飘带'], t_taotie: ['青铜绿、血红', '饕餮兽面纹、张开的巨口獠牙、鼎'] };      // 主题色、标志物（给美术）
const DROP_N = { t_fei: 3, t_taowu: 3, t_tuo: 3, t_qiongqi: 3, t_lei: 3, t_hundun: 3, t_yong: 3, t_taotie: 4 };      // 每个首领掉几件（不写就是五人本的两件）
{ const IL = { t_fei: 46, t_taowu: 46, t_tuo: 46, t_qiongqi: 47, t_lei: 47, t_hundun: 47, t_yong: 48, t_taotie: 48 }; for (const b in DROP3) { DROP[b] = DROP3[b]; for (const o of DROP3[b]) addItem(Object.assign({ q: 3, il: IL[b], from: b }, o)) } }
/* 十人队伍里电脑的名字和种族：同一个职业的第二个人换个名字、换个种族，画面上分得开（行头按名字和等级配，29b_wear.js 的 botEq） */
const RAID_NAME = { warrior: ['铁砧', '石槌'], paladin: ['金钟', '晨曦'], priest: ['白芷', '青黛'], mage: ['灰袍', '玄烛'], hunter: ['长耳', '鸣镝'], rogue: ['夜枭', '影雀'] };
const RAID_RACE = { seal: { warrior: ['dwarf', 'human'], paladin: ['human', 'dwarf'], priest: ['human', 'dwarf'], mage: ['elf', 'human'], hunter: ['elf', 'dwarf'], rogue: ['human', 'elf'] },
  star: { warrior: ['kuafu', 'zhong'], paladin: ['zhong', 'kuafu'], priest: ['zhong', 'qingqiu'], mage: ['zhong', 'qingqiu'], hunter: ['qingqiu', 'kuafu'], rogue: ['qingqiu', 'zhong'] } };

