/* ================= 第二个五人副本：凶水泽（按 20 级的队伍设计） =================
   数值照旧写的是 10 级时的数，按 lvK(20) 缩放。三个首领各有各的机制（内核在 20_sim.js「首领的机制（二）」一段）：
   一号 毕方：火引（点名，带着火跑开，别炸到队友）、焚天（全场大火，躲到石柱背后）；
   二号 钦䲹与鼓：同命（一只倒下后 10 秒内打倒另一只，不然它又站起来、两只都回血）、换羽（轮流披护羽，打没披的那只）；
   三号 九婴：水火分界（半边场地轮流烧）、水幕与火婴（把火婴引到九婴身边再打爆，炸穿水幕）、九首连啼（连着三声，每一声都要打断）。 */
// —— 小怪 ——
MOB.bibi = { n: '獙獙', art: ['dy', 'bibi', 1.1], hp: 2100, dmg: 150, iv: 1.3, spd: 160, r: 13, aggro: 150 };                                                   // 带翅膀的狐：快、咬得勤
MOB.yonghe = { n: '雍和', art: ['dy', 'yonghe', 1.25], hp: 3300, dmg: 175, iv: 1.9, spd: 125, r: 16, aggro: 150, abil: [{ k: 'pbaoe', n: '惊吼', r: 115, wind: 1.4, dmg: 340, cd: 11, first: 5 }] };
MOB.shengyu = { n: '胜遇', art: ['dy', 'shengyu', 1.25], hp: 1800, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '赤羽', eff: 'bolt', cast: 2.1, dmg: 430, cd: 4.6, first: 1.2, intr: 1 }] };
MOB.qitu = { n: '鵸䳜', art: ['dy', 'qitu', 1.2], hp: 2000, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 3, abil: [{ k: 'cast', n: '怪笑', eff: 'heal', cast: 2.4, pct: .3, cd: 8, first: 3.5, intr: 1 }, { k: 'cast', n: '啄火', eff: 'bolt', cast: 2.2, dmg: 380, cd: 6, first: 1, intr: 1 }] };
MOB.d_shuima = { n: '水马', art: ['dy', 'shuima', 1.15], hp: 2700, dmg: 160, iv: 1.8, spd: 140, r: 16, aggro: 150, abil: [{ k: 'line', n: '踏浪', wind: 1.2, len: 260, w: 48, dmg: 360, cd: 10, first: 3.5 }] };
MOB.xuangui = { n: '旋龟', art: ['dy', 'xuangui', 1.3], hp: 4300, dmg: 150, iv: 2.1, spd: 100, r: 17, aggro: 150, abil: [{ k: 'pbaoe', n: '甩尾', r: 110, wind: 1.3, dmg: 330, cd: 12, first: 6 }] };      // 壳厚
MOB.d_heluo = { n: '何罗鱼', art: ['dy', 'heluo', 1.15], hp: 1800, dmg: 135, iv: 2, spd: 130, r: 13, aggro: 190, ranged: 320, proj: 'ice' };                         // 远远地吐水
MOB.d_ranyi = { n: '冉遗鱼', art: ['dy', 'ranyi', 1.2], hp: 1900, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '水箭', eff: 'bolt', cast: 2.1, dmg: 430, cd: 4.8, first: 1.5, intr: 1 }] };
// —— 一号：毕方 ——
MOB.bifang = { n: '独足火鸟 · 毕方', boss: 1, art: ['dyb', 'bifang', 1.25], hp: 124000, dmg: 690, iv: 1.8, spd: 105, r: 28, enrage: 300,
  abil: [{ k: 'cone', n: '喙啄', range: 170, half: .9, wind: 1.4, dmg: 950, cd: 13, first: 7 },
    { k: 'brand', n: '火引', cnt: 2, t: 4.6, r: 100, dmg: 2700, self: 420, cd: 19, first: 11 },      /* 犯错代价：炸到旁人 1900→2700 */      // 点两个人：几秒后从他身上炸开，炸的是站在他旁边的人——带着火跑开
    { k: 'los', n: '焚天', cast: 5.2, pct: 1.15, cd: 34, first: 25 }] };      /* 犯错代价：没躲到柱子后 .9→1.15（烧死） */                                // 读条放全场大火：躲到石柱背后（石柱挡在你和它中间）才没事
// —— 二号：钦䲹与鼓（一只近身、一只远远地打；两只同命） ——
MOB.qinpi = { n: '大鹗 · 钦䲹', boss: 1, art: ['dyb', 'qinpi', 1.15], hp: 59000, dmg: 400, iv: 1.7, spd: 108, r: 26, enrage: 300, twin: 'gu',
  swap: { t: 13, guard: .3, vuln: 1.25, down: 10, back: .25 },      // 换羽：每 13 秒换一只披护羽（只挨三成），没披的多挨两成半；同命：一只垂死 10 秒内没打倒另一只，它就站起来，两只的血都回到两成半
  abil: [{ k: 'cone', n: '裂爪', range: 165, half: .95, wind: 1.4, dmg: 820, cd: 12, first: 6 }] };
MOB.gu = { n: '鵕鸟 · 鼓', boss: 1, art: ['dyb', 'gu', 1.15], hp: 59000, dmg: 270, iv: 1.9, spd: 100, r: 26, enrage: 300, twin: 'qinpi', ranged: 400, proj: 'vbolt',
  abil: [{ k: 'circleT', n: '坠羽', cnt: 2, r: 62, delay: 1.5, dmg: 780, cd: 9, first: 5 }] };
// —— 三号：九婴 ——
MOB.wisp = { n: '火婴', art: ['dy', 'tiaoyu', .95], hp: 2500, dmg: 0, iv: 9, spd: 64, r: 12, orb: 1 };            // 只会追着被点名的人飘；碰到人就炸
MOB.jiuying = { n: '水火之怪 · 九婴', boss: 1, art: ['dyb', 'jiuying', 1.1], hp: 170000, dmg: 720, iv: 1.8, spd: 95, r: 40, enrage: 330,
  abil: [{ k: 'cone', n: '九首横扫', range: 215, half: .95, wind: 1.4, dmg: 950, cd: 13, first: 7 },
    { k: 'chain', n: '九首连啼', cnt: 3, cast: 2.3, pct: .23, cd: 30, first: 14 },      /* 犯错代价：漏一声全队掉 .17→.23（记在该打断的人头上） */                                             // 连着读三次条，每一声都要打断；漏一声全队掉血、它还更凶
    { k: 'half', n: '水火分界', warm: 3.4, t: 5, pct: .18, cd: 30, first: 26 },      /* 犯错代价：站在火里每秒 .12→.18 */                                                 // 半边场地起火（下一次换另外半边）：走到没烧的那半边
    { k: 'orbs', n: '水幕', cnt: 2, mob: 'wisp', guard: .25, t: 21, r: 130, hit: .5, pop: .08, expose: 8, vuln: 1.5, cd: 44, first: 40 }] };      // 披上水幕只挨两成半；放出火婴追人——把火婴引到九婴身边打爆，炸穿水幕
/* 副本。min：几级能进；th：方厅用哪种样子；tint：给场地罩一层颜色 */
DUNGEON.ruins.min = 8;
DUNGEON.xiong = { n: '凶水泽', lv: 20, min: 18, stages: [
  { n: '焦林', room: 'hall', th: 3, tint: 'fire', mobs: [['bibi', -100, -120], ['bibi', 100, -120], ['yonghe', 0, -190], ['shengyu', -160, -260], ['qitu', 140, -270]], hpK: 3.2, dmgK: 1.5 },
  { n: '火巢', room: 'hall', th: 0, tint: 'fire', boss: 'bifang', mobs: [['bifang', 0, -150]], pillars: [[-230, -30], [230, -30], [-230, -280], [230, -280]] },
  { n: '断崖', room: 'hall', th: 2, tint: 'water', mobs: [['d_shuima', -110, -110], ['d_shuima', 110, -110], ['xuangui', 0, -180], ['d_heluo', -170, -270], ['d_heluo', 60, -290], ['d_ranyi', 180, -250]], hpK: 3.2, dmgK: 1.5 },
  { n: '双禽崖', room: 'hall', th: 3, boss: 'qinpi', bn: '钦䲹与鼓', mobs: [['qinpi', 90, -140], ['gu', -210, -250]] },
  { n: '凶水潭', room: 'hall', th: 2, tint: 'water', boss: 'jiuying', mobs: [['jiuying', 0, -120]] },
] };
const DG_LIST = ['ruins', 'xiong'];                                       // 主城里选副本的牌，按这个顺序排
const dgFaces = id => { const out = []; for (const S of DUNGEON[id].stages) if (S.boss) for (const m of S.mobs) if (MOB[m[0]].boss) out.push(m[0]); return out };
// —— 掉落：凶水泽的蓝装（名字跟首领对得上；双禽那一关记在钦䲹名下） ——
const DROP2 = {
  bifang: [{ id: 'e1_hands', n: '毕方翎手套', slot: 'hands', at: 'cloth' }, { id: 'e1_feet', n: '独足皮靴', slot: 'feet', at: 'leather' }, { id: 'e1_legs', n: '焚林腿甲', slot: 'legs', at: 'plate' }, { id: 'e1_ring', n: '火引指环', slot: 'ring' }, { id: 'e1_feet2', n: '焦羽布鞋', slot: 'feet', at: 'cloth' }, { id: 'e1_hands2', n: '啄火护手', slot: 'hands', at: 'leather' }, { id: 'e1_feet3', n: '踏烬战靴', slot: 'feet', at: 'plate' }],
  qinpi: [{ id: 'e2_legs', n: '鼓翼长裤', slot: 'legs', at: 'cloth' }, { id: 'e2_chest', n: '钦䲹羽甲', slot: 'chest', at: 'leather' }, { id: 'e2_hands', n: '大鹗爪甲', slot: 'hands', at: 'plate' }, { id: 'e2_trk', n: '同命双羽', slot: 'trinket', crit: 4, d: '一黑一黄两根翎羽，拆不开。' }, { id: 'e2_chest2', n: '钟山羽袍', slot: 'chest', at: 'cloth' }, { id: 'e2_legs2', n: '鵕羽皮裤', slot: 'legs', at: 'leather' }, { id: 'e2_chest3', n: '崖风胸甲', slot: 'chest', at: 'plate' }],
  jiuying: [{ id: 'e3_staff', n: '九婴首杖', slot: 'weapon', wt: 'staff', il: 24 }, { id: 'e3_bow', n: '凶水长弓', slot: 'weapon', wt: 'bow', il: 24 }, { id: 'e3_dagger', n: '水火双匕', slot: 'weapon', wt: 'dagger', il: 24 }, { id: 'e3_sword', n: '九首之刃', slot: 'weapon', wt: 'sword', il: 24 }, { id: 'e3_mace', n: '镇水战槌', slot: 'weapon', wt: 'mace', il: 24 },
    { id: 'e3_head', n: '婴啼兜帽', slot: 'head', at: 'cloth', il: 23 }, { id: 'e3_head2', n: '凶泽皮盔', slot: 'head', at: 'leather', il: 23 }, { id: 'e3_head3', n: '九首头盔', slot: 'head', at: 'plate', il: 23 }],
};
for (const b in DROP2) { DROP[b] = DROP2[b]; for (const o of DROP2[b]) addItem(Object.assign({ q: 2, il: 22, from: b }, o)) }
