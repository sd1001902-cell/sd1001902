/* ================= 数据：技能、职业 ================= */
const KY = 0.62, GCD = 1.0, HEAL_RANGE = 470, LV_CAP = 40;
const lvK = L => (16 + 8.4 * L) / 100;      // 等级系数：10 级 = 1。怪的血和伤害、技能数值都按它缩放
/* 技能数值都是「强度 100%」时的数（10 级、一身绿装大约就是 100%）。
   lv：几级学会；tg：enemy 要敌方目标 / ally 加给队友 / self 自己；gcd：占不占公共冷却；cast：读条秒数（读条要站定）；intr：能打断 */
const SK = {
  // —— 战士 ——
  w_slash:  { n: '重斩', lv: 1,  ic: 'slash',  col: '#d9d2c2', cast: 0, cd: 2,  cost: 0,  gcd: 1, range: 'melee', tg: 'enemy', d: '近身一刀，涨 10 点怒气，很招仇恨。' },
  w_charge: { n: '冲锋', lv: 2,  ic: 'charge', col: '#d9d2c2', cast: 0, cd: 12, cost: 0,  gcd: 0, range: 470, minRange: 70, tg: 'enemy', d: '冲到目标面前，涨 20 点怒气。' },
  w_bash:   { n: '盾击', lv: 4,  ic: 'bash',   col: '#e0b860', cast: 0, cd: 10, cost: 0,  gcd: 0, range: 'melee', tg: 'enemy', intr: 1, d: '用盾猛撞，打断对方读条。不占公共冷却。' },
  w_taunt:  { n: '挑衅', lv: 6,  ic: 'taunt',  col: '#d8583c', cast: 0, cd: 8,  cost: 0,  gcd: 0, range: 340, tg: 'enemy', d: '逼目标来打你 5 秒，仇恨拉到最高。' },
  w_quake:  { n: '震地', lv: 8,  ic: 'quake',  col: '#c8924e', cast: 0, cd: 14, cost: 40, gcd: 1, tg: 'self', d: '耗 40 怒气，震伤身边所有敌人，小怪眩晕 2 秒，仇恨很高。' },
  w_wall:   { n: '铁壁', lv: 10, ic: 'wall',   col: '#9fb2c6', cast: 0, cd: 24, cost: 0,  gcd: 0, tg: 'self', d: '6 秒内受到的伤害减半。' },
  // —— 圣骑士 ——
  pl_strike:{ n: '裁决', lv: 1,  ic: 'hammer', col: '#f0e0a0', cast: 0, cd: 2,  cost: 20, gcd: 1, range: 'melee', tg: 'enemy', d: '带着圣光的一击，无视护甲，很招仇恨。' },
  pl_light: { n: '圣疗', lv: 2,  ic: 'mend',   col: '#f0e0a0', cast: 1.5, cd: 0, cost: 45, gcd: 1, tg: 'ally', d: '读条 1.5 秒，治疗自己或一个队友。' },
  pl_hammer:{ n: '制裁', lv: 4,  ic: 'bash',   col: '#e0b860', cast: 0, cd: 14, cost: 30, gcd: 0, range: 320, tg: 'enemy', intr: 1, d: '掷出战槌，打断对方读条，小怪眩晕 2 秒。' },
  pl_ground:{ n: '灼地', lv: 6,  ic: 'ground', col: '#f0c060', cast: 0, cd: 14, cost: 60, gcd: 1, tg: 'self', d: '脚下的地面燃起圣火 8 秒，站在里面的敌人持续受伤，仇恨很高。' },
  pl_taunt: { n: '喝令', lv: 8,  ic: 'taunt',  col: '#d8583c', cast: 0, cd: 8,  cost: 0,  gcd: 0, range: 340, tg: 'enemy', d: '逼目标来打你 5 秒，仇恨拉到最高。' },
  pl_ward:  { n: '圣佑', lv: 10, ic: 'ward',   col: '#fff0b0', cast: 0, cd: 22, cost: 40, gcd: 0, tg: 'ally', d: '给自己或队友一层能挡 900 伤害的护盾，持续 8 秒。' },
  // —— 牧师 ——
  p_smite:  { n: '圣击', lv: 1,  ic: 'smite',  col: '#f0e0a0', cast: 1.5, cd: 0, cost: 22, gcd: 1, range: 440, tg: 'enemy', d: '读条 1.5 秒，用圣光打击敌人。自己练级靠它。' },
  p_mend:   { n: '愈合', lv: 2,  ic: 'mend',   col: '#f0e0a0', cast: 1.5, cd: 0, cost: 28, gcd: 1, tg: 'ally', d: '读条 1.5 秒，治疗一个队友。没点人就加给血最少的。' },
  p_hot:    { n: '抚慰', lv: 4,  ic: 'hot',    col: '#a8e0a0', cast: 0, cd: 0,  cost: 30, gcd: 1, tg: 'ally', d: '瞬发，8 秒内持续回血。走位时也能放。' },
  p_ward:   { n: '庇护', lv: 6,  ic: 'ward',   col: '#f0e0a0', cast: 0, cd: 7,  cost: 35, gcd: 1, tg: 'ally', d: '瞬发，给队友套一层能挡 700 伤害的护盾。' },
  p_purify: { n: '净化', lv: 8,  ic: 'purify', col: '#c8f0e0', cast: 0, cd: 5,  cost: 15, gcd: 1, tg: 'ally', d: '解掉队友身上的持续伤害。' },
  p_prayer: { n: '群愈', lv: 10, ic: 'prayer', col: '#f0e0a0', cast: 2,  cd: 10, cost: 70, gcd: 1, tg: 'self', d: '读条 2 秒，治疗附近所有队友。' },
  // —— 法师 ——
  m_bolt:   { n: '炎弹', lv: 1,  ic: 'flame',  col: '#f08a3c', cast: 1.7, cd: 0, cost: 30, gcd: 1, range: 440, tg: 'enemy', d: '读条 1.7 秒，主要的输出手段。' },
  m_ice:    { n: '冰刺', lv: 2,  ic: 'ice',    col: '#8fd0f0', cast: 0, cd: 2.5, cost: 20, gcd: 1, range: 440, tg: 'enemy', d: '瞬发，走位时也能放。小怪被打中会减速 3 秒。' },
  m_ring:   { n: '霜环', lv: 4,  ic: 'ring',   col: '#8fd0f0', cast: 0, cd: 18, cost: 40, gcd: 1, tg: 'self', d: '震伤身边的敌人，小怪定身 3 秒。被贴脸时用。' },
  m_blink:  { n: '瞬步', lv: 6,  ic: 'blink',  col: '#b58cf0', cast: 0, cd: 14, cost: 0,  gcd: 0, tg: 'self', d: '朝走的方向闪出一段。' },
  m_counter:{ n: '断咒', lv: 8,  ic: 'counter',col: '#b58cf0', cast: 0, cd: 14, cost: 0,  gcd: 0, range: 440, tg: 'enemy', intr: 1, d: '打断对方读条。不占公共冷却，读条中也能按。' },
  m_meteor: { n: '坠焰', lv: 10, ic: 'meteor', col: '#f0603c', cast: 2.2, cd: 30, cost: 80, gcd: 1, range: 440, tg: 'enemy', d: '读条 2.2 秒，砸下一团烈焰，旁边的敌人也挨一半。' },
  // —— 猎人 ——
  h_aim:    { n: '瞄射', lv: 1,  ic: 'aim',    col: '#d8c890', cast: 1.3, cd: 0, cost: 25, gcd: 1, range: 480, tg: 'enemy', d: '读条 1.3 秒，瞄准了射出重重的一箭。' },
  h_quick:  { n: '速射', lv: 2,  ic: 'quick',  col: '#d8c890', cast: 0, cd: 3,  cost: 15, gcd: 1, range: 480, tg: 'enemy', d: '瞬发，走位时也能放。' },
  h_trap:   { n: '冰夹', lv: 4,  ic: 'trap',   col: '#8fd0f0', cast: 0, cd: 16, cost: 10, gcd: 1, tg: 'self', d: '在脚下放一个冰霜兽夹，第一个踩上的敌人定身 4 秒。' },
  h_roll:   { n: '翻滚', lv: 6,  ic: 'roll',   col: '#d8c890', cast: 0, cd: 10, cost: 0,  gcd: 0, tg: 'self', d: '朝走的方向翻出去一段；站着不动时往后翻。' },
  h_conc:   { n: '震箭', lv: 8,  ic: 'counter',col: '#e0b860', cast: 0, cd: 14, cost: 10, gcd: 0, range: 480, tg: 'enemy', intr: 1, d: '打断对方读条，小怪减速 3 秒。' },
  h_rain:   { n: '箭雨', lv: 10, ic: 'rain',   col: '#d8c890', cast: 0, cd: 22, cost: 40, gcd: 1, range: 480, tg: 'enemy', d: '朝目标脚下射出箭雨，3 秒内持续伤害范围里的敌人。' },
  // —— 刺客 ——
  r_cut:    { n: '撕裂', lv: 1,  ic: 'slash',  col: '#e0d0c0', cast: 0, cd: 0,  cost: 28, gcd: 1, range: 'melee', tg: 'enemy', d: '快速的一刀，得 1 个连击点。能量够就能一直用。' },
  r_poison: { n: '淬毒', lv: 2,  ic: 'poison', col: '#90d060', cast: 0, cd: 0,  cost: 20, gcd: 1, range: 'melee', tg: 'enemy', d: '让目标中毒 12 秒，持续掉血，得 1 个连击点。' },
  r_kick:   { n: '封喉', lv: 8,  ic: 'counter',col: '#e0b860', cast: 0, cd: 12, cost: 0,  gcd: 0, range: 'melee', tg: 'enemy', intr: 1, d: '打断对方读条。不占公共冷却。' },
  r_step:   { n: '影步', lv: 10,  ic: 'blink',  col: '#b58cf0', cast: 0, cd: 14, cost: 0,  gcd: 0, range: 420, tg: 'enemy', d: '瞬间出现在目标背后。' },
  r_evade:  { n: '闪避', lv: 6,  ic: 'evade',  col: '#c0d0e0', cast: 0, cd: 20, cost: 0,  gcd: 0, tg: 'self', d: '4 秒内躲开所有近身攻击。' },
  r_exec:   { n: '处决', lv: 4,  ic: 'exec',   col: '#f0603c', cast: 0, cd: 0,  cost: 30, gcd: 1, range: 'melee', tg: 'enemy', d: '终结技：把连击点全花掉，点数越多越疼（最多 5 点）；目标血量低于三成半时再加六成。' },
};
/* hp：耐力 100% 时的血量；arm0：不穿装备时的护甲；at：穿什么甲；wt：用什么武器 */
const CLS = {
  warrior: { n: '战士', role: 'tank', roleN: '坦克', hp: 5600, arm0: .2, at: 'plate', wt: 'sword', thr: 3.4, spd: 158, r: 13, res: { n: '怒气', max: 100, start: 0, regen: 0, col: '#c0442e' }, auto: { dmg: 115, iv: 1.6, melee: 1 },
    sk: ['w_slash', 'w_charge', 'w_bash', 'w_taunt', 'w_quake', 'w_wall'], intro: '顶在最前面挨打，把怪拉住。皮糙肉厚，练级稳。' },
  paladin: { n: '圣骑士', role: 'tank', roleN: '坦克', hp: 5200, arm0: .2, at: 'plate', wt: 'mace', thr: 3.4, spd: 158, r: 13, res: { n: '法力', max: 1000, start: 1000, regen: 16, col: '#3f78d8' }, auto: { dmg: 120, iv: 1.8, melee: 1 },
    sk: ['pl_strike', 'pl_light', 'pl_hammer', 'pl_ground', 'pl_taunt', 'pl_ward'], intro: '能扛、能给自己加血，一片圣火拉住一群怪。' },
  priest: { n: '牧师', role: 'heal', roleN: '治疗', hp: 3000, arm0: 0, at: 'cloth', wt: 'staff', thr: 1, spd: 158, r: 12, res: { n: '法力', max: 1000, start: 1000, regen: 15, col: '#3f78d8' }, auto: { dmg: 42, iv: 2, proj: 'holy', range: 440 }, rng: 440,
    sk: ['p_smite', 'p_mend', 'p_hot', 'p_ward', 'p_purify', 'p_prayer'], intro: '副本里盯着血条加血；自己练级靠圣击。' },
  mage: { n: '法师', role: 'dps', roleN: '输出', hp: 2800, arm0: 0, at: 'cloth', wt: 'staff', thr: 1, spd: 158, r: 12, res: { n: '法力', max: 1000, start: 1000, regen: 18, col: '#3f78d8' }, auto: null, rng: 440,
    sk: ['m_bolt', 'm_ice', 'm_ring', 'm_blink', 'm_counter', 'm_meteor'], intro: '站远了读条打伤害。身板脆，别让怪贴脸。' },
  hunter: { n: '猎人', role: 'dps', roleN: '输出', hp: 3200, arm0: .05, at: 'leather', wt: 'bow', thr: 1, spd: 158, r: 12, res: { n: '专注', max: 100, start: 100, regen: 14, col: '#c89a3c' }, auto: { dmg: 120, iv: 1.6, proj: 'arrow', range: 480 }, rng: 480,
    sk: ['h_aim', 'h_quick', 'h_trap', 'h_roll', 'h_conc', 'h_rain'], intro: '射程最远，能边走边射，有兽夹和翻滚保命。' },
  rogue: { n: '刺客', role: 'dps', roleN: '输出', hp: 3700, arm0: .05, at: 'leather', wt: 'dagger', thr: 1, spd: 164, r: 12, res: { n: '能量', max: 100, start: 100, regen: 26, col: '#d8c040' }, auto: { dmg: 95, iv: 1, melee: 1 },
    sk: ['r_cut', 'r_poison', 'r_exec', 'r_evade', 'r_kick', 'r_step'], intro: '贴身快攻，下毒、绕背、躲招。' },
};
/* 每个职业一个给全队的增益技能（3 级学会，放一次管 10 分钟，在技能键左边那个小圆键上）。效果在内核里按名字找（G.pb） */
Object.assign(SK, {
  w_shout:  { n: '战吼', lv: 3, ic: 'taunt',  col: '#e0a060', cast: 0, cd: 20, cost: 0, gcd: 0, tg: 'self', buff: 1, d: '全队伤害 +5%，持续 10 分钟。' },
  pl_bless: { n: '祝福', lv: 3, ic: 'ward',   col: '#fff0b0', cast: 0, cd: 20, cost: 0, gcd: 0, tg: 'self', buff: 1, d: '全队受到的伤害 −5%，持续 10 分钟。' },
  p_pray:   { n: '祷言', lv: 3, ic: 'prayer', col: '#f0e0a0', cast: 0, cd: 20, cost: 0, gcd: 0, tg: 'self', buff: 1, d: '全队每 3 秒回复 1% 生命，持续 10 分钟。' },
  m_wit:    { n: '灵光', lv: 3, ic: 'ring',   col: '#9fd8ff', cast: 0, cd: 20, cost: 0, gcd: 0, tg: 'self', buff: 1, d: '全队暴击 +3%，持续 10 分钟。' },
  h_horn:   { n: '猎号', lv: 3, ic: 'quick',  col: '#d8c890', cast: 0, cd: 20, cost: 0, gcd: 0, tg: 'self', buff: 1, d: '全队移动 +8%、伤害 +2%，持续 10 分钟。' },
  r_oil:    { n: '淬刃', lv: 3, ic: 'poison', col: '#90d060', cast: 0, cd: 20, cost: 0, gcd: 0, tg: 'self', buff: 1, d: '全队法力、能量、专注回得快 10%，持续 10 分钟。' },
});
/* 天赋学到的主动技能（0.6）。lv 0 = 不看等级，点了天赋就会 */
const TS = (n, ic, col, o, d) => Object.assign({ n, lv: 0, tal: 1, ic, col, cast: 0, cd: 10, cost: 0, gcd: 1, tg: 'enemy', d }, o);
Object.assign(SK, {
  w_reflect: TS('盾反', 'wall', '#c0d0e0', { cd: 20, cost: 15, gcd: 0, tg: 'self' }, '举盾 4 秒：受到的近身伤害减半，并把这一半弹回去。'),
  w_cleave:  TS('断岳', 'exec', '#f0a060', { cd: 6, cost: 35, range: 'melee' }, '耗 35 怒气的重击。目标身上每层破甲再 +20%；血量低于三成时 +50%。'),
  w_rage:    TS('狂暴', 'flame', '#f0603c', { cd: 45, gcd: 0, tg: 'self' }, '10 秒内暴击率 +30%，普通攻击快三成。'),
  pl_shield: TS('圣盾', 'ward', '#fff0b0', { cd: 60, gcd: 0, tg: 'self' }, '3 秒内不受任何伤害。'),
  pl_dawn:   TS('普照', 'prayer', '#f0e0a0', { cd: 25, cost: 120, tg: 'self' }, '立刻给全队加一口血。'),
  pl_judge:  TS('审判', 'smite', '#f0c060', { cd: 8, cost: 40, range: 360 }, '远远一击，引爆目标身上的圣印（每层再加伤害），并让它 8 秒内多挨 8%。'),
  h_pierce:  TS('穿云箭', 'aim', '#9fd8ff', { cast: 1.5, cd: 12, cost: 40, range: 480 }, '读条 1.5 秒，一箭穿透一条线上所有的怪。'),
  h_bite:    TS('扑咬', 'slash', '#d8a060', { cd: 10, cost: 20, gcd: 0, range: 480 }, '让契兽扑上去狠咬一口，目标流血 8 秒。'),
  h_bomb:    TS('爆裂陷阱', 'trap', '#f0803c', { cd: 14, cost: 30, range: 420 }, '往目标脚下扔一个陷阱，1 秒后炸开一片。'),
  r_stab:    TS('背刺', 'exec', '#e0d0c0', { cd: 4, cost: 40, range: 'melee' }, '狠狠一刺，得 2 个连击点；在目标背后时必定暴击。'),
  r_cloud:   TS('毒雾', 'poison', '#90d060', { cd: 16, cost: 30, range: 300 }, '在目标脚下放一片毒雾 8 秒，里面的怪持续掉血。'),
  r_flurry:  TS('疾风', 'quick', '#d8c040', { cd: 30, gcd: 0, tg: 'self' }, '8 秒内出手不耗能量。'),
  p_bloom:   TS('回春', 'hot', '#9fe08a', { cd: 20, cost: 110, tg: 'self' }, '全队 10 秒内持续回血。'),
  p_bell:    TS('金钟', 'ward', '#f0d070', { cd: 30, cost: 60, gcd: 0, tg: 'ally' }, '给一个人罩上金钟，5 秒内只挨四成伤害。'),
  p_drain:   TS('灼魂', 'smite', '#c090ff', { cd: 12, cost: 50, range: 440 }, '目标 6 秒内持续掉血，掉的血一半回给你。'),
  m_pyro:    TS('炎爆', 'meteor', '#f0603c', { cast: 2, cd: 8, cost: 80, range: 440 }, '读条 2 秒，命中后灼烧 6 秒。主修炎系时，炎弹暴击可使下一发炎爆瞬发。'),
  m_freeze:  TS('冰封', 'ring', '#9fd8ff', { cd: 14, cost: 70, tg: 'self' }, '把周围的怪冻住 4 秒并造成伤害。'),
  m_chain:   TS('连环电', 'quick', '#b58cf0', { cd: 8, cost: 50, range: 440 }, '一道电在最多 4 个怪之间跳。'),
});
CLS.warrior.buff = 'w_shout'; CLS.paladin.buff = 'pl_bless'; CLS.priest.buff = 'p_pray'; CLS.mage.buff = 'm_wit'; CLS.hunter.buff = 'h_horn'; CLS.rogue.buff = 'r_oil';
const PB_DUR = 600, MELEE_R = 52;      // 近战够得着的距离（原来 34，怪够得着 60，人却够不着，手感很怪）
const CLS_LIST = ['warrior', 'paladin', 'hunter', 'rogue', 'priest', 'mage'];
const INTR_SK = { warrior: 'w_bash', paladin: 'pl_hammer', mage: 'm_counter', hunter: 'h_conc', rogue: 'r_kick' };
const BOT_NAME = { warrior: '铁砧', priest: '白芷', mage: '灰袍', hunter: '长耳', rogue: '夜枭' };
/* 阵营和种族（原创世界观：一颗星坠落碎在大陆各处，碎片叫「星骸」。封星要把它封掉，逐星要把它拿来用） */
const FAC = {
  seal: { n: '西陆 · 封星', city: '钟塔城', side: 'w', d: '西边的骑士、矮人工匠和林子里的精灵。星骸害人，见一块封一块。', races: ['human', 'dwarf', 'elf'], col: '#4a6fa8', col2: '#d8c070' },
  star: { n: '东土 · 逐星', city: '扶桑营', side: 'e', d: '东边山海之间的中原人、逐日的夸父、青丘的狐裔。星骸是天降的灵物，该请回来用。', races: ['zhong', 'kuafu', 'qingqiu'], col: '#a8442e', col2: '#58b8a8' },
};
/* 种族特色：每族一条。pw/sta 是强度、耐力的倍率；arm、crit 是百分点；spd 移动；regen 资源回复（怒气是涨得快）；moveCd 位移技能冷却缩短的比例 */
const RACE = {
  human: { n: '人类', trait: '样样都行', td: '强度 +2%，耐力 +2%', pw: .02, sta: .02 },
  dwarf: { n: '矮人', trait: '石肤', td: '护甲 +5%，生命 +5%', arm: 5, sta: .05 },
  elf: { n: '精灵', trait: '鹰眼', td: '暴击 +3%，移动 +3%', crit: 3, spd: .03 },
  zhong: { n: '中原人', trait: '养气', td: '法力、能量、专注回得快 10%，怒气涨得快 10%', regen: .1 },
  kuafu: { n: '夸父', trait: '逐日', td: '生命 +10%，移动 +3%', sta: .1, spd: .03 },
  qingqiu: { n: '青丘', trait: '狐步', td: '移动 +6%，位移技能冷却 −15%', spd: .06, moveCd: .15 },
};
const MOVE_SK = { w_charge: 1, m_blink: 1, h_roll: 1, r_step: 1 };
/* 两阵营共用 CLS 的职业名，种族和装备造型仍由各阵营决定。 */
function clsN(k) { return CLS[k].n }

/* 装备的白字、绿字在创建物品时一次确定，同一件战利品的属性恒定。
   0 普通 1 优秀 2 精良 3 史诗 4 传说。两枚戒指和两件饰品共用物品类型。 */
const SLOTS = ['weapon','head','shoulder','chest','hands','legs','feet','neck','back','wrist','ring','ring2','trinket','trinket2'];
const SLOT_N = {weapon:'武器',head:'头部',shoulder:'肩甲',chest:'胸甲',hands:'手套',legs:'腿甲',feet:'鞋子',neck:'项链',back:'披风',wrist:'护腕',ring:'戒指Ⅰ',ring2:'戒指Ⅱ',trinket:'饰品Ⅰ',trinket2:'饰品Ⅱ'};
const QCOL = ['#b8b2a6', '#58c060', '#4a8ae8', '#b060e0', '#f09030', '#86f4e5'], QN = ['普通', '优秀', '精良', '史诗', '传说', '神话'];
const AT_N = { cloth: '布甲', leather: '皮甲', plate: '板甲' }, WT_N = { staff: '法杖', bow: '弓', dagger: '匕首', sword: '剑和盾', mace: '槌和盾' };
const ITEM = {};
const SLOT_K={weapon:1.65,head:.86,shoulder:.69,chest:1.02,hands:.68,legs:.90,feet:.60,neck:.43,back:.46,wrist:.36,ring:.43,ring2:.43,trinket:.46,trinket2:.46};
const Q_K=[.75,1,1.22,1.5,1.60], ARM_K={plate:3.48,leather:1.9,cloth:.70};
const KH_GREEN_N={crit:'暴击',haste:'急速',mastery:'精通',vers:'全能',dodge:'闪避',parry:'招架',block:'格挡',leech:'吸血',mana:'回蓝',pen:'破甲'};
// 字面显示与实战取用同一套数值。初始评分在所有职业之间统一。
const KH_ROLLS={
 plate:['block vers','crit haste','mastery parry','vers dodge','haste block','parry block','vers mastery','crit pen','haste mastery','leech crit'],
 leather:['crit haste','mastery crit','haste leech','pen vers','vers dodge','crit pen','haste mastery','mastery leech','crit vers','pen haste'],
 cloth:['mastery crit','haste mastery','mana vers','haste crit','vers mastery','mana haste','crit leech','haste vers','crit vers','mastery mana'],
 universal:['crit mastery','vers haste','mastery haste','crit vers','haste crit','vers mastery','crit leech','haste leech','crit haste','mastery leech']
};
const KH_MAIN_SPEC={sword:'plate',mace:'plate',bow:'leather',dagger:'leather',staff:'cloth'};
const KH_WBASE={sword:[115,1.6],mace:[120,1.8],bow:[120,1.6],dagger:[95,1],staff:[42,2]};
function khAffixKey(key){
 let seed=2166136261; for(let i=0;i<key.length;i++)seed=Math.imul(seed^key.charCodeAt(i),16777619);
 return seed>>>0
}
function khGreenRoll(o,t,bias){
 const key=khAffixKey(o.id),pool=KH_ROLLS[o.at||KH_MAIN_SPEC[o.wt]]||KH_ROLLS.universal;
 const slots=(o.affix||pool[key%pool.length].split(' ')).slice();
 if(bias&&!o.affix&&!slots.includes('crit'))slots[0]='crit';
 const out={}; if(o.q===0)return out;
 const pts=Math.max(o.q>1?2:1,Math.round((.36+t*.43)*(o.slot==='trinket'||o.slot==='ring'?1.72:1)));
 if(o.q===1 || slots.length===1)out[slots[0]]=pts;
 else{
  const a=Math.min(pts-1,Math.round(pts*(.52+(key>>>12)%12*.01)));
  out[slots[0]]=a;out[slots[1]]=pts-a;
 }
 return out
}
function addItem(o) {
 const sk=SLOT_K[o.slot],qk=Q_K[o.q],t=o.il*sk*qk;
 if(o.pow===undefined)o.pow=Math.max(1,Math.round(t*.34));
 if(o.sta===undefined)o.sta=o.slot==='weapon'?0:Math.max(1,Math.round(t*.218));
 if(o.arm===undefined)o.arm=o.at?Math.max(1,Math.round(o.il*sk*ARM_K[o.at]*[.93,1,1.12,1.25,1.33][o.q])):0;
 o.green=o.green||khGreenRoll(o,t,o.crit>0);
 o.crit=(o.green.crit||0)/10;
 if(o.slot==='weapon'&&KH_WBASE[o.wt]){
  const [d,v]=KH_WBASE[o.wt],seed=khAffixKey(o.id);
  // 武器快慢改变每击伤害而非无偿提高 DPS；装等和品质同时影响武器 DPS。
  o.wspd=o.wspd||Math.round(v*(.92+((seed>>>4)%5)*.04)*100)/100;
  const dmg=d*o.wspd/v*(.925+.0023*o.il*qk)*(o.q===4?1.055:1);
  const spread=.08+(seed%6)*.015;
  o.wmin=o.wmin||Math.round(dmg*(1-spread));o.wmax=o.wmax||Math.round(dmg*(1+spread));
 }
 o.price=Math.max(1,Math.round(o.il*[1,3,8,20,45][o.q]*sk)); ITEM[o.id]=o;return o;
}
const TIER_N = { cloth: ['粗麻', '亚麻', '细布', '织锦', '星纹'], leather: ['生皮', '硬皮', '鞣皮', '狼皮', '影皮'], plate: ['铁片', '铸铁', '精铁', '钢制', '星钢'] };
const PIECE_N = { cloth: { head: '兜帽', chest: '长袍', hands: '手套', legs: '长裤', feet: '布鞋' }, leather: { head: '皮盔', chest: '皮甲', hands: '护手', legs: '皮裤', feet: '皮靴' }, plate: { head: '头盔', chest: '胸甲', hands: '手甲', legs: '腿甲', feet: '战靴' } };
const WPN_N = { staff: ['木杖', '橡木杖', '骨杖', '符文杖', '星纹杖'], bow: ['短弓', '猎弓', '反曲弓', '角弓', '星纹弓'], dagger: ['铁匕', '弯匕', '刺匕', '钢匕', '星纹匕'], sword: ['铁剑', '阔剑', '骑士剑', '钢剑', '星纹剑'], mace: ['木槌', '铁槌', '战槌', '钉槌', '星纹槌'] };
// 起手的白装（1 级）
for (const at in TIER_N) for (const s of ['chest', 'legs', 'feet']) addItem({ id: 'w_' + at + '_' + s, n: '旧' + PIECE_N[at][s], slot: s, at, q: 0, il: 1 });
for (const wt in WPN_N) addItem({ id: 'w_' + wt, n: '旧' + WPN_N[wt][0], slot: 'weapon', wt, q: 0, il: 1 });
// 野外的绿装：五档（装等 2、4、6、8、10），每档每种甲每个部位一件
for (let t = 0; t < 5; t++) {
  const il = (t + 1) * 2;
  for (const at in TIER_N) for (const s in PIECE_N[at]) addItem({ id: 'g_' + at + '_' + s + '_' + t, n: TIER_N[at][t] + PIECE_N[at][s], slot: s, at, q: 1, il, tier: t });
  for (const wt in WPN_N) addItem({ id: 'g_' + wt + '_' + t, n: WPN_N[wt][t], slot: 'weapon', wt, q: 1, il, tier: t });
  addItem({ id: 'g_ring_' + t, n: ['铜戒', '银戒', '刻纹戒', '金戒', '星纹戒'][t], slot: 'ring', q: 1, il });
}
addItem({ id: 'g_trk_1', n: '兽牙挂坠', slot: 'trinket', q: 1, il: 4, crit: 1 }); addItem({ id: 'g_trk_2', n: '信徒的徽记', slot: 'trinket', q: 1, il: 9, crit: 1.5 });
// 野外精英的蓝装（谁都能用）
addItem({ id: 'b_greymane', n: '灰鬃的狼牙', slot: 'trinket', q: 2, il: 5, crit: 2, d: '灰鬃嘴里最长的那一颗。' });
addItem({ id: 'b_hook', n: '铁钩的指环', slot: 'ring', q: 2, il: 7, d: '内圈刻着一个名字，已经磨花了。' });
addItem({ id: 'b_shardmom', n: '晶母的碎片', slot: 'trinket', q: 2, il: 9, crit: 2.5, d: '握在手里微微发烫。' });
// 精英任务给的蓝武器（按职业发）
for (const [wt, n] of [['staff', '狼骨杖'], ['bow', '狼筋弓'], ['dagger', '灰鬃之牙'], ['sword', '灰鬃裂剑'], ['mace', '狼首槌']]) addItem({ id: 'b_q5_' + wt, n, slot: 'weapon', wt, q: 2, il: 5 });
// 第一个副本「星陨遗迹」的蓝装
const DROP = {
  badger: [{ id: 'd1_hands', n: '拾荒者手套', slot: 'hands', at: 'cloth' }, { id: 'd1_feet', n: '踏土皮靴', slot: 'feet', at: 'leather' }, { id: 'd1_legs', n: '朱厌的护腿', slot: 'legs', at: 'plate' }, { id: 'd1_ring', n: '盗墓人的戒指', slot: 'ring' }, { id: 'd1_feet2', n: '猿巢布鞋', slot: 'feet', at: 'cloth' }, { id: 'd1_hands2', n: '凶猿护手', slot: 'hands', at: 'leather' }, { id: 'd1_feet3', n: '铁头战靴', slot: 'feet', at: 'plate' }],
  tusk: [{ id: 'd2_legs', n: '晶尘长裤', slot: 'legs', at: 'cloth' }, { id: 'd2_chest', n: '诸怀皮甲', slot: 'chest', at: 'leather' }, { id: 'd2_hands', n: '四角手甲', slot: 'hands', at: 'plate' }, { id: 'd2_trk', n: '巨兽的獠牙', slot: 'trinket', crit: 3 }, { id: 'd2_chest2', n: '晶尘长袍', slot: 'chest', at: 'cloth' }, { id: 'd2_legs2', n: '鬃毛皮裤', slot: 'legs', at: 'leather' }, { id: 'd2_chest3', n: '晶壳胸甲', slot: 'chest', at: 'plate' }],
  golem: [{ id: 'd3_staff', n: '星骸法杖', slot: 'weapon', wt: 'staff', il: 14 }, { id: 'd3_bow', n: '碎星长弓', slot: 'weapon', wt: 'bow', il: 14 }, { id: 'd3_dagger', n: '星屑双匕', slot: 'weapon', wt: 'dagger', il: 14 }, { id: 'd3_sword', n: '巨像之刃', slot: 'weapon', wt: 'sword', il: 14 }, { id: 'd3_mace', n: '封星战槌', slot: 'weapon', wt: 'mace', il: 14 },
    { id: 'd3_head', n: '星视兜帽', slot: 'head', at: 'cloth', il: 13 }, { id: 'd3_head2', n: '观星皮盔', slot: 'head', at: 'leather', il: 13 }, { id: 'd3_head3', n: '巨像头盔', slot: 'head', at: 'plate', il: 13 }],
};
for (const b in DROP) for (const o of DROP[b]) addItem(Object.assign({ q: 2, il: 12, from: b }, o));
const canUse = (cls, it) => (!it.setCls || it.setCls === cls) && !(it.at && it.at !== CLS[cls].at) && !(it.wt && it.wt !== CLS[cls].wt);
// 从四个等级段的二十档中取同职业、同部位的绿装。
function greenFor(cls,slot,t){
 if(slot==='trinket')return 'g_trk_'+Math.min(8,1+Math.floor((t+1)*.4));
 const key=slot==='weapon'?CLS[cls].wt:['neck','back','ring','ring2','trinket2'].includes(slot)?slot:CLS[cls].at+'_'+slot;
 return 'g_'+key+'_'+t;
}

