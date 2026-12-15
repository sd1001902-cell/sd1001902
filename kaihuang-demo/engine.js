/* 开荒 1.0.8 · 星陨遗迹／封印大厅 */
(function (window) {
/* 00_util.js */
'use strict';
/* ================= 工具：随机数、确定性三角函数 ================= */
const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
function mkRng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
/* 战斗内核只用下面这三个（只有加减乘除），不用 Math.sin / cos / atan2：各家手机浏览器算出来才会一位不差，以后联机靠这个 */
function dsin(x) {
  x = x - TAU * Math.floor((x + PI) / TAU);
  if (x > PI / 2) x = PI - x; else if (x < -PI / 2) x = -PI - x;
  const s = x * x;
  return x * (1 + s * (-0.16666666666666666 + s * (0.008333333333333333 + s * (-0.0001984126984126984 + s * (0.0000027557319223985893 + s * -2.505210838544172e-8)))));
}
const dcos = x => dsin(x + PI / 2);
function datan2(y, x) {
  if (x === 0 && y === 0) return 0;
  const ax = Math.abs(x), ay = Math.abs(y), a = Math.min(ax, ay) / Math.max(ax, ay), s = a * a;
  let r = ((-0.0464964749 * s + 0.15931422) * s - 0.327622764) * s * a + a;
  if (ay > ax) r = PI / 2 - r; if (x < 0) r = PI - r; if (y < 0) r = -r; return r;
}
const angDiff = (a, b) => { let d = b - a; d = d - TAU * Math.floor((d + PI) / TAU); return d };
const len2 = (x, y) => Math.sqrt(x * x + y * y);

/* 10_data.js */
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
  m_pyro:    TS('炎爆', 'meteor', '#f0603c', { cast: 2, cd: 8, cost: 80, range: 440 }, '读条 2 秒的大火球，还会烧 6 秒。连珠触发时瞬发。'),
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
/* 东方的职业名（打法一样，名字和行头不同） */
const CLS_E = { warrior: '甲士', paladin: '祝卫', hunter: '射师', rogue: '游侠', priest: '巫祝', mage: '方士' };
function clsN(k, fac) { return fac === 'star' ? CLS_E[k] : CLS[k].n }

/* 11_items.js */
/* ================= 数据：装备 =================
   属性写死，没有随机词条。每件一个装等（il），新的旧的一眼能比。品质：0 普通 1 优秀 2 精良 3 史诗 */
const SLOTS = ['weapon', 'head', 'chest', 'hands', 'legs', 'feet', 'ring', 'trinket'];
const SLOT_N = { weapon: '武器', head: '头部', chest: '胸甲', hands: '手套', legs: '腿甲', feet: '鞋子', ring: '戒指', trinket: '饰品' };
const QCOL = ['#b8b2a6', '#58c060', '#4a8ae8', '#b060e0', '#f09030'], QN = ['普通', '优秀', '精良', '史诗', '传说'];
const AT_N = { cloth: '布甲', leather: '皮甲', plate: '板甲' }, WT_N = { staff: '法杖', bow: '弓', dagger: '匕首', sword: '剑和盾', mace: '槌和盾' };
const ITEM = {};
const SLOT_K = { weapon: 1.8, head: 1, chest: 1.2, hands: .85, legs: 1.1, feet: .85, ring: .6, trinket: .6 }, Q_K = [.75, 1, 1.22, 1.5, 1.8], ARM_K = { plate: .25, leather: .12, cloth: .05 };
function addItem(o) {
  const sk = SLOT_K[o.slot], qk = Q_K[o.q];
  if (o.pow === undefined) o.pow = Math.round(o.il * .42 * sk * qk);
  if (o.sta === undefined) o.sta = o.slot === 'weapon' ? 0 : Math.round(o.il * .26 * sk * qk);
  if (o.arm === undefined) o.arm = o.at ? Math.round(o.il * ARM_K[o.at] * (o.slot === 'chest' ? 1.3 : o.slot === 'legs' ? 1.15 : 1) * 10) / 10 : 0;
  if (o.crit === undefined) o.crit = o.slot === 'ring' ? Math.round((1 + o.il * .12) * 10) / 10 : 0;
  o.price = Math.max(1, Math.round(o.il * [1, 3, 8, 20][o.q] * sk)); ITEM[o.id] = o; return o;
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
const canUse = (cls, it) => !(it.at && it.at !== CLS[cls].at) && !(it.wt && it.wt !== CLS[cls].wt);
// 按职业和档次取一件绿装：部位 + 档（0–4）
const greenFor = (cls, slot, t) => slot === 'weapon' ? 'g_' + CLS[cls].wt + '_' + t : slot === 'ring' ? 'g_ring_' + t : 'g_' + CLS[cls].at + '_' + slot + '_' + t;

/* 12_mobs.js */
/* ================= 数据：怪物、野外地图、任务、副本 =================
   怪的血和伤害是 10 级时的数，按等级系数缩放。招式（abil）是通用的几种：
   cone 面前扇形 / pbaoe 身边一圈 / circleT 点人脚下的圈 / line 直线冲撞 / cast 读条（bolt 打一个人、shock 全队掉血、heal 给同伴加血）
   dot 持续伤害 / summon 血量到线召小怪 / frenzy 血量到线发狂；burst 是死后留一个会炸的圈 */
const MOB = {
  wolf:    { n: '猲狙', art: ['dy', 'heju', 1.02], hp: 1300, dmg: 95, iv: 1.7, spd: 150, r: 14, aggro: 150 },
  boar:    { n: '山膏', art: ['dy', 'shangao', 1.12], hp: 1900, dmg: 120, iv: 2, spd: 128, r: 16, aggro: 140, abil: [{ k: 'line', n: '冲撞', wind: 1.2, len: 250, w: 46, dmg: 280, cd: 10, first: 3.5 }] },
  robber:  { n: '盗墓贼', art: ['human', 'robber'], hp: 2200, dmg: 150, iv: 1.6, spd: 140, r: 13, aggro: 150 },
  xbow:    { n: '盗墓弩手', art: ['human', 'xbow'], hp: 1700, dmg: 125, iv: 2.1, spd: 130, r: 12, aggro: 190, ranged: 320, proj: 'arrow' },
  shard:   { n: '星骸裂片', art: ['shard'], hp: 2000, dmg: 145, iv: 1.4, spd: 120, r: 15, aggro: 140, burst: { r: 62, delay: 1.1, dmg: 260 } },
  cboar:   { n: '并封', art: ['dy', 'bingfeng', 1.25], hp: 2900, dmg: 165, iv: 2, spd: 128, r: 17, aggro: 140, abil: [{ k: 'line', n: '冲撞', wind: 1.2, len: 250, w: 46, dmg: 350, cd: 10, first: 3 }, { k: 'pbaoe', n: '践踏', r: 110, wind: 1.3, dmg: 300, cd: 13, first: 8 }] },
  zealot:  { n: '星骸信徒', art: ['human', 'zealot'], hp: 2300, dmg: 150, iv: 1.4, spd: 145, r: 13, aggro: 150, abil: [{ k: 'frenzy', at: .4 }] },
  acolyte: { n: '星骸祭徒', art: ['human', 'acolyte'], hp: 1800, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '星火', eff: 'bolt', cast: 2.2, dmg: 400, cd: 4.6, first: 1.2, intr: 1 }] },
  hpriest: { n: '星骸祭司', art: ['human', 'hpriest'], hp: 2000, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 3, abil: [{ k: 'cast', n: '愈合祷言', eff: 'heal', cast: 2.4, pct: .3, cd: 8, first: 3.5, intr: 1 }, { k: 'cast', n: '星火', eff: 'bolt', cast: 2.2, dmg: 360, cd: 6, first: 1, intr: 1 }] },
  // —— 野外精英 ——
  greymane: { n: '灰鬃', elite: 1, art: ['dy', 'heju', 1.7], hp: 4400, dmg: 150, iv: 1.6, spd: 150, r: 20, aggro: 180, abil: [{ k: 'circleT', n: '扑杀', cnt: 1, self: 1, r: 62, delay: 1.2, dmg: 380, cd: 8, first: 4 }, { k: 'summon', at: [.5], mob: 'wolf', cnt: 1, n: '嗥叫', hpK: .8 }] },
  hook:     { n: '铁钩', elite: 1, art: ['human', 'hook', 1.3], hp: 5200, dmg: 165, iv: 1.7, spd: 135, r: 17, aggro: 180, abil: [{ k: 'cone', n: '横钩', range: 150, half: 1, wind: 1.3, dmg: 420, cd: 9, first: 4 }, { k: 'circleT', n: '土雷', cnt: 1, self: 1, r: 66, delay: 1.5, dmg: 400, cd: 11, first: 7 }] },
  shardmom: { n: '晶母', elite: 1, art: ['shard', 2.3], hp: 5600, dmg: 165, iv: 1.6, spd: 105, r: 24, aggro: 180, abil: [{ k: 'circleT', n: '晶刺', cnt: 2, self: 1, r: 60, delay: 1.3, dmg: 380, cd: 7, first: 3 }, { k: 'summon', at: [.5], mob: 'shard', cnt: 2, n: '分裂', hpK: .6 }] },
  // —— 副本首领（星陨遗迹，10 级，五人） ——
  /* 首领各有各的机制（0.5）。键名没换（掉落表、存档里的首杀都认这个名字），只是换了妖和打法 */
  badger: { n: '凶猿 · 朱厌', boss: 1, art: ['dyb', 'zhuyan', 1.15], hp: 66000, dmg: 620, iv: 1.8, spd: 100, r: 26, enrage: 240,
    abil: [{ k: 'cone', n: '横臂', range: 175, half: 1, wind: 1.5, dmg: 850, cd: 13, first: 7 },
      { k: 'fixate', n: '追猎', t: 7, cd: 21, first: 11, spdK: 1.25, hitK: 2.2, vuln: 1.3 },      /* 犯错代价：被追上挨的那一下 hitK 1.5→2.2 */                      // 盯上一个人追着打：被盯的绕着跑，其他人趁机打（它这时多挨三成）
      { k: 'summon', at: [.66, .33], mob: 'xingxing', cnt: 3, n: '啸聚', hpK: 1.3, guard: .4 }] },                // 叫来三只狌狌：狌狌活着它只挨四成伤害，得先杀小的
  tusk: { n: '四角凶牛 · 诸怀', boss: 1, art: ['dyb', 'zhuhuai', 1.2], hp: 78000, dmg: 640, iv: 1.9, spd: 105, r: 38, enrage: 240,
    abil: [{ k: 'pcharge', n: '冲撞', aim: 2.6, len: 640, w: 84, dmg: 1100, cd: 15, first: 6, stun: 5, vuln: 2 },      // 瞄着一个人冲：躲到柱子后面让它撞柱子，它晕 5 秒、挨双倍
      { k: 'soak', n: '震地', r: 95, delay: 4.2, dmg: 3400, cd: 17, first: 12 },                                    // 金圈：站进去的人平分这一下；没人站，全队各吃一半
      { k: 'dot', n: '瘴气', pct: .025, t: 12, cd: 18, first: 9 }, { k: 'frenzy', at: .3 }] },
  golem: { n: '碎星巨像', boss: 1, art: ['golem'], hp: 104000, dmg: 680, iv: 1.8, spd: 92, r: 46, enrage: 280,
    abil: [{ k: 'cast', n: '星骸震荡', eff: 'shock', cast: 3, pct: .4, cd: 24, first: 15, intr: 1 }      /* 犯错代价：没断掉全队掉 .3→.4 */, { k: 'cone', n: '横扫', range: 220, half: .95, wind: 1.4, dmg: 900, cd: 12, first: 7 },
      { k: 'pads', n: '充能', cnt: 2, t: 9, need: 2, pct: .42, cd: 27, first: 12 },      /* 犯错代价：没踩灭全队掉 .28→.42 */                                    // 亮起两三块水晶：每块要有人站上去踩 2 秒，没踩灭的到点全场炸
      { k: 'beam', n: '扫场光束', warm: 1.6, t: 7, om: .6, half: .13, len: 560, pct: .09, cd: 31, first: 24 },      /* 犯错代价：.08→.09，越待越疼（24_cost.js 的 DG_STAY） */           // 一道光绕着它转：赶在光前面跑
      { k: 'summon', at: [.5], mob: 'shard', cnt: 3, n: '崩解', cast: 2.2, hpK: 2.1, expose: 10, vuln: 1.6 }] },      // 裂片都打掉以后核心露出来 10 秒，多挨六成
};
/* —— 野外：陨星荒原（1–10 级），两个阵营共用一张，营地分在西南、东南 —— */
/* 0.4.1 加的几种山海经妖物：数值照着身边的怪抄，各改一点。画法都在 28_dy.js */
MOB.juru = Object.assign({}, MOB.wolf, { n: '狙如', art: ['dy', 'juru', .95], hp: Math.round(MOB.wolf.hp * .75), dmg: Math.round(MOB.wolf.dmg * .85), spd: Math.round(MOB.wolf.spd * 1.15) });      // 小、快、脆
MOB.zhuru = Object.assign({}, MOB.boar, { n: '朱獳', art: ['dy', 'zhuru', 1.05], hp: Math.round(MOB.boar.hp * .9), dmg: Math.round(MOB.boar.dmg * 1.08) });
MOB.huashe = Object.assign({}, MOB.xbow, { n: '化蛇', art: ['dy', 'huashe', 1.05], hp: Math.round(MOB.xbow.hp * .95) });      // 远远地吐水
MOB.zaochi = Object.assign({}, MOB.robber, { n: '凿齿', art: ['dy', 'zaochi', 1.15], hp: Math.round(MOB.robber.hp * 1.2), dmg: Math.round(MOB.robber.dmg * .95) });      // 拿盾的，皮厚
MOB.mingshe = Object.assign({}, MOB.xbow, { n: '鸣蛇', art: ['dy', 'mingshe', 1.1], hp: Math.round(MOB.xbow.hp * 1.1), dmg: Math.round(MOB.xbow.dmg * 1.1) });
MOB.xingxing = Object.assign({}, MOB.robber, { n: '狌狌', art: ['dy', 'xingxing', 1.05] });
MOB.suanyu = Object.assign({}, MOB.xbow, { n: '酸与', art: ['dy', 'suanyu', 1.1], hp: Math.round(MOB.xbow.hp * 1.15), dmg: Math.round(MOB.xbow.dmg * 1.15) });
let ZONE = {      // 0.7：现在是「当前这一张图」，所有的图在 14_zone2.js 的 ZONES 里，用 setZone(id) 切
  id: 'wastes', n: '陨星荒原', w: 3400, h: 2600, camp: { seal: [-1300, 950], star: [1300, 950] }, gate: [0, -1130],
  areas: [
    { id: 'wolfW', n: '狼窝坡', mobs: ['wolf', 'wolf', 'juru'], lv: [1, 2], x: -760, y: 700, r: 340, packs: 8, size: [1, 1] },
    { id: 'wolfE', n: '狼窝坡', mobs: ['wolf', 'wolf', 'juru'], lv: [1, 2], x: 760, y: 700, r: 340, packs: 8, size: [1, 1] },
    { id: 'wolfM', n: '枯河床', mobs: ['wolf', 'boar', 'huashe'], lv: [2, 3], x: 0, y: 980, r: 290, packs: 5, size: [1, 2] },
    { id: 'boar', n: '刺鬃草甸', mobs: ['boar', 'boar', 'zhuru'], lv: [2, 4], x: 0, y: 330, r: 420, packs: 9, size: [1, 1] },
    { id: 'dig', n: '盗墓坑', mobs: ['robber', 'xbow', 'zaochi'], lv: [4, 6], x: -1000, y: -160, r: 380, packs: 9, size: [1, 2] },
    { id: 'cry', n: '晶簇地', mobs: ['shard', 'shard', 'cboar', 'mingshe'], lv: [5, 8], x: 1000, y: -180, r: 380, packs: 10, size: [1, 2] },
    { id: 'cult', n: '信徒营地', mobs: ['zealot', 'acolyte', 'suanyu'], lv: [7, 9], x: 0, y: -640, r: 430, packs: 10, size: [1, 2] },
  ],
  elites: [{ mob: 'greymane', lv: 3, x: 0, y: 610 }, { mob: 'hook', lv: 6, x: -1250, y: -420 }, { mob: 'shardmom', lv: 8, x: 1280, y: -470 }],
  relics: [[-1080, -30], [-900, -290], [-1150, -230], [-820, -80], [-980, -380], [-1240, -120], [-760, -250], [-1060, -480]],
};
const NPC = {
  seal: [{ id: 'cap', n: '队长 海因', look: 'warrior', race: 'human', dx: 0, dy: -40 }, { id: 'shop', n: '军需官 朵拉', look: 'priest', race: 'dwarf', dx: -90, dy: 20 }, { id: 'scout', n: '斥候 老乔', look: 'hunter', race: 'human', dx: 90, dy: 25 }],
  star: [{ id: 'cap', n: '校尉 姜离', look: 'warrior', race: 'zhong', dx: 0, dy: -40 }, { id: 'shop', n: '货郎 细枝', look: 'mage', race: 'qingqiu', dx: -90, dy: 20 }, { id: 'scout', n: '猎手 石肩', look: 'hunter', race: 'kuafu', dx: 90, dy: 25 }],
};
/* 任务。obj：kill 杀够数（mobs 里任一种都算）/ collect 怪身上掉 / relic 地上捡 / elite 杀精英 / talk 对话 / reach 走到地方 / boss 打掉副本首领
   rew：经验、金币、装备（部位 + 绿装的档；q5 是按职业发的蓝武器）。两个阵营任务一样，说法不同：s 是封星的话，t 是逐星的话 */
const QUEST = [
  { id: 'q1', n: '报到', npc: 'cap', lv: 1, obj: { k: 'talk' }, rew: { xp: 150, gold: 5, pot: 3 }, s: '新来的？荒原上落了星骸，野兽都疯了。先领几瓶药水，然后去东边坡上练练手。', t: '新来的？星骸落在这片荒原上，谁先拿到算谁的。领几瓶药水，去坡上试试刀。' },
  { id: 'q2', n: '猲狙', npc: 'cap', lv: 1, pre: 'q1', obj: { k: 'kill', mobs: ['wolf', 'juru'], n: 8, at: 'wolf' }, rew: { xp: 500, gold: 12, slot: 'hands', t: 0 }, s: '狼窝坡上的猲狙和狙如沾了星骸的气，见人就咬。清掉八只。', t: '狼窝坡上的猲狙和狙如挡着咱们的路。清掉八只。' },
  { id: 'q3', n: '兽皮', npc: 'shop', lv: 2, pre: 'q1', obj: { k: 'collect', mobs: ['wolf', 'juru', 'greymane'], n: 5, p: .65, item: '兽皮' }, rew: { xp: 550, gold: 18, slot: 'feet', t: 0 }, s: '营地缺皮子。带五张猲狙的皮回来，给你换双鞋。', t: '营地缺皮子。带五张猲狙的皮回来，给你换双鞋。' },
  { id: 'q4', n: '刺鬃', npc: 'cap', lv: 2, pre: 'q2', obj: { k: 'kill', mobs: ['boar', 'zhuru'], n: 8, at: 'boar' }, rew: { xp: 850, gold: 22, slot: 'legs', t: 1 }, s: '草甸上的山膏（红得像火的野猪）会冲撞，地上起红线就往旁边闪。杀八头。', t: '草甸上的山膏（红得像火的野猪）会冲撞，地上起红线就往旁边闪。杀八头，肉归营地。' },
  { id: 'q5', n: '灰鬃', npc: 'scout', lv: 3, pre: 'q2', obj: { k: 'elite', mob: 'greymane', at: 'greymane' }, rew: { xp: 1200, gold: 40, q5: 1 }, s: '草甸南边有头叫灰鬃的猲狙王，比别的大一圈，血到一半会嗥叫喊帮手。它会扑人，脚下起圈就走开。', t: '草甸南边有头叫灰鬃的猲狙王，比别的大一圈，血到一半会嗥叫喊帮手。脚下起圈就走开。' },
  { id: 'q6', n: '盗墓的', npc: 'cap', lv: 4, pre: 'q4', obj: { k: 'kill', mobs: ['robber', 'xbow', 'zaochi'], n: 10, at: 'dig' }, rew: { xp: 1700, gold: 45, slot: 'chest', t: 2 }, s: '西边有伙盗墓的在挖遗迹，星骸让他们挖出去就完了。赶走十个。', t: '西边有伙盗墓的在挖遗迹，那是咱们看上的东西。赶走十个。' },
  { id: 'q7', n: '被挖走的遗物', npc: 'shop', lv: 5, pre: 'q4', obj: { k: 'relic', n: 6, at: 'dig', item: '遗物' }, rew: { xp: 2000, gold: 60, slot: 'head', t: 2 }, s: '盗墓坑里散着他们挖出来的遗物，地上发光的就是。捡六件回来。', t: '盗墓坑里散着他们挖出来的遗物，地上发光的就是。捡六件回来。' },
  { id: 'q8', n: '铁钩', npc: 'scout', lv: 6, pre: 'q6', obj: { k: 'elite', mob: 'hook', at: 'hook' }, rew: { xp: 2600, gold: 80, slot: 'weapon', t: 3 }, s: '盗墓贼的头子叫铁钩，躲在坑的西北角。他的钩子横着扫一片，还会扔土雷。', t: '盗墓贼的头子叫铁钩，躲在坑的西北角。他的钩子横着扫一片，还会扔土雷。' },
  { id: 'q9', n: '晶簇地', npc: 'cap', lv: 6, pre: 'q6', obj: { k: 'kill', mobs: ['shard', 'cboar', 'mingshe'], n: 10, at: 'cry' }, rew: { xp: 3000, gold: 70, slot: 'hands', t: 3 }, s: '东边的地里长出了晶簇，裂片满地爬，死了还会炸。清掉十只，别站在它尸体上。', t: '东边的地里长出了晶簇，裂片满地爬，死了还会炸。清掉十只，别站在它尸体上。' },
  { id: 'q10', n: '信徒', npc: 'cap', lv: 8, pre: 'q9', obj: { k: 'kill', mobs: ['zealot', 'acolyte', 'suanyu'], n: 12, at: 'cult' }, rew: { xp: 4700, gold: 110, trk: 'g_trk_2' }, s: '北边扎了一营拜星骸的信徒。祭徒读条的时候打断他，不然疼得很。清掉十二个。', t: '北边扎了一营拜星骸的疯子，挡在遗迹门口。祭徒读条的时候打断他。清掉十二个。' },
  { id: 'q11', n: '遗迹的门', npc: 'cap', lv: 9, pre: 'q10', obj: { k: 'reach', at: 'gate' }, rew: { xp: 3200, gold: 60 }, s: '信徒守着的是一座遗迹，星骸就封在里面。去北边找到入口。', t: '信徒守着的是一座遗迹，最大的一块星骸就在里面。去北边找到入口。' },
  { id: 'q12', n: '看守者', npc: 'cap', lv: 10, pre: 'q11', obj: { k: 'boss', mob: 'golem', at: 'gate' }, rew: { xp: 0, gold: 300, slot: 'chest', t: 4 }, s: '遗迹最深处有个石头巨像守着星骸。一个人打不过，五个人一起下去。把它打倒，封印才能重新合上。', t: '遗迹最深处有个石头巨像守着星骸。一个人打不过，五个人一起下去。把它打倒，星骸就是咱们的。' },
];
/* —— 副本：星陨遗迹（五关：小怪、首领、小怪、首领、首领） —— */
const DUNGEON = {
  ruins: { n: '星陨遗迹', lv: 10, stages: [
    { n: '前厅', room: 'hall', mobs: [['zealot', -90, -120], ['zealot', 90, -120], ['acolyte', -150, -230], ['hpriest', 120, -250]], hpK: 3, dmgK: 1.5 },
    { n: '凶猿的巢', room: 'hall', boss: 'badger', mobs: [['badger', 0, -150]] },
    { n: '晶廊', room: 'hall', mobs: [['shard', -110, -110], ['shard', 110, -110], ['shard', 0, -200], ['cboar', -40, -280], ['acolyte', 160, -270]], hpK: 3, dmgK: 1.5 },
    { n: '兽栏', room: 'hall', boss: 'tusk', mobs: [['tusk', 0, -170]], pillars: [[-210, -40], [210, -40], [-210, -290], [210, -290]] },
    { n: '封印大厅', room: 'seal', boss: 'golem', mobs: [['golem', 0, -70]], pads: [[-240, -240], [240, -240], [-260, 100], [260, 100]] },
  ] },
};

/* 13_talents.js */
/* ================= 数据：天赋（0.6 重做，补到满级见文件后半） =================
   每个职业三系 = 三种打法。2 级起每升一级给一点（10 级 9 点、20 级 19 点、30 级 29 点、40 级 39 点）。每一系六层：
     第一层 row:0  两个被动（3 点、2 点）
     第二层 row:1  这一系投够 3 点——这一系的「体系」（flag），外加一个把体系加深的（3 点）
     第三层 row:2  投够 5 点——学一个新的主动技能（learn，默认顶掉技能栏上的 rep），外加一个把它加强的（3 点）
     第四层 row:3  投够 10 点——体系再推一步（1 点）+ 跟这一系打法有关的保命或机动（3 点）
     第五层 row:4  投够 15 点——改一个已有技能的用法（1 点）+ 一个强一点的被动（3 点）
     第六层 row:5  投够 20 点——招牌（1 点）：新的主动技能或彻底改打法的被动
   一系一共 22 点，三系 66 点：满级 39 点只够点满一系、第二系点到第五层的门口，必须取舍。
   带 role 的系决定进副本站哪个位置：哪一系点得最多，就按那一系的位置（一样多取靠前的；一点没点按职业默认）。
   效果写成数据：sk + dmg / cd / cost / cast / dur 是改某个技能（每点的量）；stat 是改属性；flag 是特殊效果（内核里按名字找，
   多点的 flag 在面板里的值就是点了几点）。0.6 的 flag 写在 20_sim.js 里；第二层以后新加的 flag 都以 t_ 开头，写在 21_tal2.js 里。
   名字、招式都是自己编的；思路是常见的那几种：攒层数再终结、挂持续伤害、触发、爆发期。 */
const TREE = {
  warrior: [
    { n: '铁壁', role: 'tank', d: '坦克 · 举盾挨打，把怪拉住', t: [
      { id: 'w11', n: '坚甲', max: 3, stat: 'arm', v: .03, d: '护甲 +3%' }, { id: 'w12', n: '激怒', max: 2, stat: 'rage', v: .25, d: '挨打涨的怒气 +25%' },
      { id: 'w13', n: '连环盾', max: 1, row: 1, sk: 'w_bash', cd: -4, d: '盾击的冷却缩短 4 秒' }, { id: 'w14', n: '盾反', max: 1, row: 2, learn: 'w_reflect', rep: 'w_wall', d: '学会「盾反」：举盾 4 秒，近身伤害减半并弹回去' }] },
    { n: '破阵', role: 'dps', d: '输出 · 重斩叠破甲，攒怒气放断岳', t: [
      { id: 'w21', n: '重击', max: 3, sk: 'w_slash', dmg: .08, d: '重斩伤害 +8%' }, { id: 'w22', n: '余震', max: 2, sk: 'w_quake', dmg: .15, d: '震地伤害 +15%' },
      { id: 'w23', n: '破甲', max: 1, row: 1, flag: 'sunder', sk: 'w_slash', d: '重斩给目标叠「破甲」（最多 3 层，12 秒），每层让你对它的伤害 +5%' }, { id: 'w24', n: '断岳', max: 1, row: 2, learn: 'w_cleave', rep: 'w_taunt', d: '学会「断岳」：耗怒气的重击，破甲越多越疼，残血再加五成' }] },
    { n: '狂澜', role: 'dps', d: '输出 · 暴击叠血怒，越打越快', t: [
      { id: 'w31', n: '快刀', max: 3, sk: 'w_slash', cd: -.25, d: '重斩的冷却缩短 0.25 秒' }, { id: 'w32', n: '血气', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' },
      { id: 'w33', n: '血怒', max: 1, row: 1, flag: 'fury', ic: 'flame', d: '每次暴击叠一层「血怒」（最多 5 层，8 秒），每层伤害 +4%、普通攻击快 4%' }, { id: 'w34', n: '狂暴', max: 1, row: 2, learn: 'w_rage', rep: 'w_taunt', d: '学会「狂暴」：10 秒内暴击率 +30%，普通攻击快三成' }] },
  ],
  paladin: [
    { n: '守誓', role: 'tank', d: '坦克 · 更耐打，拉得更稳', t: [
      { id: 'l11', n: '厚甲', max: 3, stat: 'arm', v: .03, d: '护甲 +3%' }, { id: 'l12', n: '威压', max: 2, stat: 'thr', v: .1, d: '仇恨 +10%' },
      { id: 'l13', n: '燎原', max: 1, row: 1, flag: 'bigground', sk: 'pl_ground', d: '灼地的范围扩大三成' }, { id: 'l14', n: '圣盾', max: 1, row: 2, learn: 'pl_shield', rep: 'pl_ward', d: '学会「圣盾」：3 秒内不受任何伤害' }] },
    { n: '圣疗', role: 'heal', d: '治疗 · 盯着血条加血', t: [
      { id: 'l21', n: '暖光', max: 3, sk: 'pl_light', dmg: .08, d: '圣疗治疗量 +8%' }, { id: 'l22', n: '省力', max: 2, sk: 'pl_light', cost: -.1, d: '圣疗耗的法力 −10%' },
      { id: 'l23', n: '快手', max: 1, row: 1, sk: 'pl_light', cast: -.5, d: '圣疗的读条缩短 0.5 秒' }, { id: 'l24', n: '普照', max: 1, row: 2, learn: 'pl_dawn', rep: 'pl_taunt', d: '学会「普照」：立刻给全队加一口血' }] },
    { n: '惩戒', role: 'dps', d: '输出 · 裁决叠圣印，审判一次引爆', t: [
      { id: 'l31', n: '重裁', max: 3, sk: 'pl_strike', dmg: .08, d: '裁决伤害 +8%' }, { id: 'l32', n: '锐气', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' },
      { id: 'l33', n: '圣印', max: 1, row: 1, flag: 'seal', sk: 'pl_strike', d: '裁决给目标叠「圣印」（最多 3 层，15 秒）' }, { id: 'l34', n: '审判', max: 1, row: 2, learn: 'pl_judge', rep: 'pl_taunt', d: '学会「审判」：远远一击引爆圣印，每层再加伤害，并让目标 8 秒内多挨 8%' }] },
  ],
  hunter: [
    { n: '精准', d: '速射蓄势，瞄射重击', t: [
      { id: 'h11', n: '稳瞄', max: 3, sk: 'h_aim', dmg: .08, d: '瞄射伤害 +8%' }, { id: 'h12', n: '快拉', max: 2, sk: 'h_aim', cast: -.15, d: '瞄射的读条缩短 0.15 秒' },
      { id: 'h13', n: '蓄势', max: 1, row: 1, flag: 'steady', sk: 'h_quick', d: '速射出手后，下一发瞄射读条减半' }, { id: 'h14', n: '穿云箭', max: 1, row: 2, learn: 'h_pierce', rep: 'h_trap', d: '学会「穿云箭」：读条 1.5 秒，一箭穿透一条线上所有的怪' }] },
    { n: '驭兽', d: '带一只契兽一起打', t: [
      { id: 'h21', n: '驯养', max: 3, stat: 'pet', v: .12, ic: 'slash', d: '契兽伤害 +12%（这一系点了任意一点就有契兽跟着你）' }, { id: 'h22', n: '协同', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' },
      { id: 'h23', n: '同猎', max: 1, row: 1, flag: 'pack', ic: 'aim', d: '你和契兽打同一个目标时，你的伤害 +6%' }, { id: 'h24', n: '扑咬', max: 1, row: 2, learn: 'h_bite', rep: 'h_trap', d: '学会「扑咬」：让契兽狠咬一口，目标流血 8 秒' }] },
    { n: '游猎', d: '毒箭和陷阱，边走边打', t: [
      { id: 'h31', n: '利箭', max: 3, sk: 'h_quick', dmg: .08, d: '速射伤害 +8%' }, { id: 'h32', n: '轻身', max: 2, sk: 'h_roll', cd: -1.5, d: '翻滚的冷却缩短 1.5 秒' },
      { id: 'h33', n: '毒箭', max: 1, row: 1, flag: 'venomshot', ic: 'poison', d: '速射让目标中毒 6 秒' }, { id: 'h34', n: '爆裂陷阱', max: 1, row: 2, learn: 'h_bomb', rep: 'h_trap', d: '学会「爆裂陷阱」：往目标脚下扔一个陷阱，1 秒后炸开一片' }] },
  ],
  rogue: [
    { n: '奇袭', d: '绕到背后下重手', t: [
      { id: 'r11', n: '狠手', max: 3, sk: 'r_cut', dmg: .08, d: '撕裂伤害 +8%' }, { id: 'r12', n: '冷血', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' },
      { id: 'r13', n: '背袭', max: 1, row: 1, flag: 'backstab', sk: 'r_step', d: '在目标背后出手，伤害 +15%' }, { id: 'r14', n: '背刺', max: 1, row: 2, learn: 'r_stab', rep: 'r_evade', d: '学会「背刺」：狠狠一刺，得 2 个连击点；在背后时必定暴击' }] },
    { n: '淬毒', d: '毒越挂越多，持续掉血', t: [
      { id: 'r21', n: '剧毒', max: 3, sk: 'r_poison', dmg: .1, d: '淬毒的伤害 +10%' }, { id: 'r22', n: '持久', max: 2, sk: 'r_poison', dur: 3, d: '淬毒多持续 3 秒' },
      { id: 'r23', n: '毒发', max: 1, row: 1, flag: 'venom', sk: 'r_poison', d: '撕裂有三成几率让目标身上的毒立刻再发作一次' }, { id: 'r24', n: '毒雾', max: 1, row: 2, learn: 'r_cloud', rep: 'r_evade', d: '学会「毒雾」：在目标脚下放一片毒雾 8 秒' }] },
    { n: '影遁', d: '来去如风，能量用不完', t: [
      { id: 'r31', n: '调息', max: 3, stat: 'regen', v: .08, d: '能量回复 +8%' }, { id: 'r32', n: '滑步', max: 2, sk: 'r_evade', dur: .5, d: '闪避多持续 0.5 秒' },
      { id: 'r33', n: '影袭', max: 1, row: 1, flag: 'shcrit', sk: 'r_step', cd: -4, d: '影步的冷却缩短 4 秒，影步之后 4 秒内必定暴击' }, { id: 'r34', n: '疾风', max: 1, row: 2, learn: 'r_flurry', rep: 'r_evade', d: '学会「疾风」：8 秒内出手不耗能量' }] },
  ],
  priest: [
    { n: '祈愈', role: 'heal', d: '治疗 · 加得多，加得久', t: [
      { id: 'p11', n: '妙手', max: 3, sk: 'p_mend', dmg: .08, d: '愈合治疗量 +8%' }, { id: 'p12', n: '绵长', max: 2, sk: 'p_hot', dur: 2, d: '抚慰多持续 2 秒' },
      { id: 'p13', n: '齐心', max: 1, row: 1, sk: 'p_prayer', cd: -4, d: '群愈的冷却缩短 4 秒' }, { id: 'p14', n: '回春', max: 1, row: 2, learn: 'p_bloom', rep: 'p_purify', d: '学会「回春」：全队 10 秒内持续回血' }] },
    { n: '护佑', role: 'heal', d: '治疗 · 先套盾，少挨打', t: [
      { id: 'p21', n: '厚盾', max: 3, sk: 'p_ward', dmg: .1, d: '庇护能挡的伤害 +10%' }, { id: 'p22', n: '勤护', max: 2, sk: 'p_ward', cd: -2, d: '庇护的冷却缩短 2 秒' },
      { id: 'p23', n: '余荫', max: 1, row: 1, flag: 'wardmend', sk: 'p_ward', d: '套上庇护时立刻给目标回 8% 生命' }, { id: 'p24', n: '金钟', max: 1, row: 2, learn: 'p_bell', rep: 'p_purify', d: '学会「金钟」：给一个人罩上金钟，5 秒内只挨四成伤害' }] },
    { n: '咒', role: 'dps', d: '输出 · 圣击挂灼痕，灼魂吸血', t: [
      { id: 'p31', n: '厉击', max: 3, sk: 'p_smite', dmg: .1, d: '圣击伤害 +10%' }, { id: 'p32', n: '明心', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' },
      { id: 'p33', n: '灼痕', max: 1, row: 1, flag: 'sear', sk: 'p_smite', d: '圣击在目标身上留下灼痕，烧 8 秒' }, { id: 'p34', n: '灼魂', max: 1, row: 2, learn: 'p_drain', rep: 'p_purify', d: '学会「灼魂」：目标 6 秒内持续掉血，掉的血一半回给你' }] },
  ],
  mage: [
    { n: '炎', d: '暴击连珠，炎爆收尾', t: [
      { id: 'm11', n: '炽焰', max: 3, sk: 'm_bolt', dmg: .1, d: '炎弹伤害 +10%' }, { id: 'm12', n: '燃心', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' },
      { id: 'm13', n: '连珠', max: 1, row: 1, flag: 'hotstreak', sk: 'm_bolt', d: '炎弹暴击后，下一发炎弹或炎爆瞬发' }, { id: 'm14', n: '炎爆', max: 1, row: 2, learn: 'm_pyro', rep: 'm_ice', d: '学会「炎爆」：读条 2 秒的大火球，还会烧 6 秒' }] },
    { n: '冰', d: '冻住再打碎', t: [
      { id: 'm21', n: '寒锋', max: 3, sk: 'm_ice', dmg: .15, d: '冰刺伤害 +15%' }, { id: 'm22', n: '霜纹', max: 2, sk: 'm_ring', cd: -2, d: '霜环的冷却缩短 2 秒' },
      { id: 'm23', n: '碎冰', max: 1, row: 1, flag: 'shatter', sk: 'm_ice', d: '冰刺打中的目标 5 秒内带着寒气；对带寒气、被减速或定住的目标，暴击率 +40%' }, { id: 'm24', n: '冰封', max: 1, row: 2, learn: 'm_freeze', rep: 'm_meteor', d: '学会「冰封」：把周围的怪冻住 4 秒并造成伤害' }] },
    { n: '雷', d: '连着出手叠充能', t: [
      { id: 'm31', n: '导能', max: 3, sk: 'm_bolt', cast: -.1, d: '炎弹的读条缩短 0.1 秒' }, { id: 'm32', n: '聚气', max: 2, stat: 'regen', v: .08, d: '法力回复 +8%' },
      { id: 'm33', n: '充能', max: 1, row: 1, flag: 'charge', ic: 'quick', d: '每放一个技能叠一层「充能」（最多 4 层，4 秒不出手就散），每层伤害 +5%' }, { id: 'm34', n: '连环电', max: 1, row: 2, learn: 'm_chain', rep: 'm_ice', d: '学会「连环电」：一道电在最多 4 个怪之间跳' }] },
  ],
};
/* ================= 天赋补到满级（2026-12-15，帮手「庚」） =================
   每系往下加三层（第四、五、六层），第二、三层各添一个 3 点的——不然前三层只有 7 点，够不着第四层要的 10 点。
   每一系七个新天赋，顺序固定：[第二层加深, 第三层加深, 第四层体系推进, 第四层保命机动, 第五层改用法, 第五层强被动, 第六层招牌]。
   on 是这个天赋改的是哪个技能（天赋学来的新技能顶技能栏时不顶它，见 talRepSlot）。
   id 接着原来的往下排（w15…w1b），原来的 id 一个没动，旧存档多出来的点数可以直接投到新层。
   内核效果都在 21_tal2.js（按 flag 名字找）；新学的主动技能在下面的 SK 里（t2: 1）。col 是天赋页上图标圈的颜色。 */
const TAL_NEED = [0, 3, 5, 10, 15, 20];      // 第几层（row）要这一系先投几点
const TREE_MORE = {
  warrior: [
    [ // 铁壁：盾击减伤、一盾震一圈，扔盾嘲讽一串，招牌是替队友扛伤害
      { id: 'w15', n: '砺盾', max: 3, row: 1, flag: 't_bastion', ic: 'bash', col: '#e0b860', on: 'w_bash', d: '盾击打中后 6 秒内，受到的伤害 −4%' },
      { id: 'w16', n: '铁誓', max: 3, row: 2, sk: 'w_reflect', cd: -3, d: '盾反的冷却缩短 3 秒' },
      { id: 'w17', n: '震怒', max: 1, row: 3, flag: 't_bashaoe', ic: 'quake', col: '#e0b860', on: 'w_bash', d: '盾击改成震一圈：身边 120 码的怪都挨一下、读条都被打断，小怪全转过来打你 3 秒' },
      { id: 'w18', n: '不退', max: 3, row: 3, flag: 't_laststand', ic: 'wall', col: '#c0d0e0', d: '挨了要命的一下时不倒：留一成血、立刻铁壁 4 秒。冷却 120 / 90 / 60 秒（点 1 / 2 / 3 点）' },
      { id: 'w19', n: '回旋盾', max: 1, row: 4, flag: 't_throwtaunt', ic: 'throwham', col: '#d8583c', on: 'w_taunt', d: '挑衅改成扔盾：打中目标后在身边的怪之间再弹两下，三只怪都被嘲讽 5 秒' },
      { id: 'w1a', n: '蓄怒', max: 3, row: 4, flag: 't_ragearmor', ic: 'st_rage', d: '身上的怒气每有 20 点，受到的伤害 −1%——攒着怒气就是一层甲（满怒、点满 −15%）' },
      { id: 'w1b', n: '镇岳', max: 1, row: 5, flag: 't_cap', learn: 'w_mount', rep: 'w_charge', d: '学会「镇岳」：立地 10 秒，身边队友挨的伤害三成转到你身上，你自己只挨六成，身边的怪都来打你' }],
    [ // 破阵：破甲叠得更深、叠满了一刀引爆，断岳横着扫，招牌是跳进人堆
      { id: 'w25', n: '深创', max: 3, row: 1, flag: 't_sunder5', ic: 'rend', col: '#e0a070', d: '破甲最多叠的层数 +1（3 层 → 6 层）' },
      { id: 'w26', n: '岳势', max: 3, row: 2, sk: 'w_cleave', cost: -.143, d: '断岳耗的怒气 −5' },
      { id: 'w27', n: '崩甲', max: 1, row: 3, flag: 't_shatter', ic: 'exec', col: '#f0a060', d: '破甲叠满以后，下一记重斩把它引爆：每层再打一截伤害，小怪晕 1.5 秒；破甲掉一半接着叠' },
      { id: 'w28', n: '踏阵', max: 3, row: 3, flag: 't_chargesunder', sk: 'w_charge', cd: -2, d: '冲锋的冷却缩短 2 秒；冲锋撞上的目标直接叠两层破甲' },
      { id: 'w29', n: '横岳', max: 1, row: 4, flag: 't_sweep', ic: 'cleave', col: '#f0a060', on: 'w_cleave', d: '断岳改成横着一扫：身前的怪全挨，每只按它自己身上的破甲算' },
      { id: 'w2a', n: '战意', max: 3, row: 4, flag: 't_warpath', ic: 'shout', col: '#f0a060', d: '每引爆一次破甲，8 秒内你的伤害 +3%' },
      { id: 'w2b', n: '破军', max: 1, row: 5, flag: 't_cap', learn: 'w_army', rep: 'w_wall', d: '学会「破军」：跳到目标身边砸地，身边的怪全部叠满破甲；之后 6 秒断岳不耗怒气' }],
    [ // 狂澜：血怒叠得更高、叠满了一刀两下，震地连震三下，招牌是狂暴越打越长
      { id: 'w35', n: '嗜血', max: 3, row: 1, flag: 't_furymax', ic: 'st_rage', d: '血怒最多叠的层数 +1（5 层 → 8 层；多出来的层只加伤害，不加攻速）' },
      { id: 'w36', n: '怒涛', max: 3, row: 2, sk: 'w_rage', cd: -5, d: '狂暴的冷却缩短 5 秒' },
      { id: 'w37', n: '血刃', max: 1, row: 3, flag: 't_bblade', learn: 'w_bloodblade', rep: 'w_wall', on: 'w_bloodblade', d: '学会「血刃」：耗 20 怒气重砍一刀，血怒每层多打一成、暴击多 5%——血怒越高越狠（冷却 6 秒）' },
      { id: 'w38', n: '饮血', max: 3, row: 3, flag: 't_lifecrit', ic: 'mend', col: '#f08070', d: '每次暴击回 1% 生命' },
      { id: 'w39', n: '三叠浪', max: 1, row: 4, flag: 't_tripquake', ic: 'quake', col: '#f0603c', on: 'w_quake', d: '震地改成连震三下（隔 0.6 秒一下，每下三成半伤害、不再晕怪，能边走边震），每下给血怒叠一层' },
      { id: 'w3a', n: '狂血', max: 3, row: 4, flag: 't_critdmg', ic: 'st_crit', d: '暴击的伤害 +3%' },
      { id: 'w3b', n: '怒海', max: 1, row: 5, flag: 't_ragesea', ic: 'rage', col: '#ff5030', d: '狂暴期间每暴击一次，狂暴多 0.5 秒（最多多 2.5 秒）；狂暴结束时炸开一圈怒浪，这次狂暴里暴击越多越疼' }],
  ],
  paladin: [
    [ // 守誓：站在灼地里更硬、怪在灼地里手软，一声喝令拉一片，招牌是圣盾挨的伤害变成治疗和圣火
      { id: 'l15', n: '圣壤', max: 3, row: 1, flag: 't_holyground', ic: 'ground', col: '#f0c060', on: 'pl_ground', d: '站在自己的灼地里时，受到的伤害 −4%' },
      { id: 'l16', n: '长誓', max: 3, row: 2, sk: 'pl_shield', cd: -8, d: '圣盾的冷却缩短 8 秒' },
      { id: 'l17', n: '炽壤', max: 1, row: 3, flag: 't_scorch', ic: 'ground', col: '#ff9a50', on: 'pl_ground', d: '站在你灼地里的怪打人伤害 −15%；灼地里每有一只怪，你每秒回 6 点法力' },
      { id: 'l18', n: '护持', max: 3, row: 3, flag: 't_autoward', ic: 'ward', col: '#fff0b0', d: '生命掉到三成五以下时，自动给自己套一层圣佑。冷却 90 / 70 / 50 秒（点 1 / 2 / 3 点）' },
      { id: 'l19', n: '号令', max: 1, row: 4, flag: 't_masstaunt', ic: 'taunt', col: '#d8583c', on: 'pl_taunt', d: '喝令改成号令全场：身边 220 码的怪全部来打你 5 秒' },
      { id: 'l1a', n: '圣甲', max: 3, row: 4, flag: 't_holyarmor', ic: 'st_arm', on: 'pl_strike', d: '裁决每打中一次攒一层「圣甲」（最多 5 层，10 秒），每层受到的伤害 −1%' },
      { id: 'l1b', n: '还光', max: 1, row: 5, flag: 't_returnlight', ic: 'aegis', col: '#fff0b0', on: 'pl_shield', d: '圣盾改成 5 秒：照样不掉血，但挨的伤害都记下来，结束时一半变成治疗分给身边的队友、一半变成圣火砸在身边的怪身上' }],
    [ // 圣疗：圣疗攒光蕴、普照一次放光，灼地变圣泉，招牌是一段圣疗不读条
      { id: 'l25', n: '光蕴', max: 3, row: 1, flag: 't_glow', ic: 'dawn', col: '#f0e0a0', on: 'pl_dawn', d: '每读完一次圣疗攒一层「光蕴」（最多 5 层），普照把它花掉：每层多加 8%' },
      { id: 'l26', n: '普济', max: 3, row: 2, sk: 'pl_dawn', cd: -4, d: '普照的冷却缩短 4 秒' },
      { id: 'l27', n: '满溢', max: 1, row: 3, flag: 't_overflow', ic: 'mend', col: '#fff4c8', on: 'pl_light', d: '光蕴攒满 5 层时，下一次圣疗不用读条，还同时加给血最少的另一个人（用掉光蕴）' },
      { id: 'l28', n: '自省', max: 3, row: 3, flag: 't_selfheal', ic: 'mend', col: '#e0d0a0', d: '你给别人加血时，自己也回这口血的 10%' },
      { id: 'l29', n: '圣泉', max: 1, row: 4, flag: 't_holyspring', ic: 'ground', col: '#9fe0f0', on: 'pl_ground', d: '灼地改成圣泉：在血最少的队友脚下涌出 8 秒泉水，站在里面的队友每秒回血（不再烧怪）' },
      { id: 'l2a', n: '援危', max: 3, row: 4, flag: 't_rescue', ic: 'st_regen', d: '给血量低于三成五的人加血，多加 10%' },
      { id: 'l2b', n: '日冕', max: 1, row: 5, flag: 't_cap', learn: 'pl_corona', rep: 'pl_hammer', d: '学会「日冕」：10 秒内圣疗不用读条、不耗法力，每一下还溅给身边的队友各两成' }],
    [ // 惩戒：圣印叠得快、审判炸一片，灼地跟着人走，招牌是一道光柱
      { id: 'l35', n: '连印', max: 3, row: 1, flag: 't_sealx', ic: 'judge', col: '#f0c060', d: '裁决有 20% 几率一下叠两层圣印' },
      { id: 'l36', n: '速判', max: 3, row: 2, sk: 'pl_judge', cd: -1, dmg: .05, d: '审判的冷却缩短 1 秒、伤害 +5%' },
      { id: 'l37', n: '印爆', max: 1, row: 3, flag: 't_sealburst', ic: 'judge', col: '#ffd766', on: 'pl_judge', d: '审判引爆 3 层圣印时，圣光溅到目标身边的怪（各挨一半），并给它们各叠一层圣印' },
      { id: 'l38', n: '护印', max: 3, row: 3, flag: 't_sealward', ic: 'ward', col: '#fff0b0', on: 'pl_judge', d: '审判打中时给你套一层护盾，能挡 200 伤害（按强度算），8 秒' },
      { id: 'l39', n: '随焰', max: 1, row: 4, flag: 't_followground', ic: 'ground', col: '#ffb060', on: 'pl_ground', d: '灼地改成跟着你走：你走到哪烧到哪' },
      { id: 'l3a', n: '神裁', max: 3, row: 4, flag: 't_judgecrit', ic: 'st_crit', d: '被你审判过的目标（多挨 8% 的那 8 秒），你打它暴击 +12%' },
      { id: 'l3b', n: '陨光', max: 1, row: 5, flag: 't_cap', learn: 'pl_ray', rep: 'pl_ward', d: '学会「陨光」：天上落下一道光柱砸目标（身边的怪挨一半），目标身上每层圣印再疼一截、圣印不用掉；之后 8 秒裁决伤害 +40%、每下叠两层' }],
  ],
  hunter: [
    [ // 精准：蓄势那一箭更狠、接着速射，翻滚后一箭瞬发，箭雨钉在身上，招牌是第四箭穿杨
      { id: 'h15', n: '凝神', max: 3, row: 1, flag: 't_steadydmg', ic: 'aim', col: '#f0e0a0', on: 'h_aim', d: '蓄势触发的那一发瞄射少耗 8 点专注、伤害 +12%' },
      { id: 'h16', n: '透甲', max: 3, row: 2, sk: 'h_pierce', cast: -.3, dmg: .1, d: '穿云箭的读条缩短 0.3 秒、伤害 +10%' },
      { id: 'h17', n: '连弦', max: 1, row: 3, flag: 't_chainstring', ic: 'quick', col: '#f0e0a0', on: 'h_aim', d: '蓄势的瞄射打出去，速射立刻冷却好、还你 10 点专注——速射、瞄射、速射、瞄射连成一串' },
      { id: 'h18', n: '退射', max: 3, row: 3, flag: 't_rollshot', sk: 'h_roll', cd: -1, d: '翻滚的冷却缩短 1 秒；翻滚之后下一发瞄射不用读条' },
      { id: 'h19', n: '追雨', max: 1, row: 4, flag: 't_followrain', ic: 'rain', col: '#d8c890', on: 'h_rain', d: '箭雨改成钉在目标身上：它走到哪下到哪，时间 3 秒 → 4 秒' },
      { id: 'h1a', n: '鹰目', max: 3, row: 4, flag: 't_eagle', ic: 'st_crit', d: '离目标远（260 码以外）时，伤害 +6%' },
      { id: 'h1b', n: '穿杨', max: 1, row: 5, flag: 't_hundred', ic: 'pierce', col: '#9fd8ff', d: '每第三发瞄射变成「穿杨」：读条减半、必定暴击、打穿一条线上所有的怪' }],
    [ // 驭兽：契兽咬得快、跟着速射补口，护主，招牌是契兽长成兽王
      { id: 'h25', n: '野性', max: 3, row: 1, flag: 't_petspeed', ic: 'paw', col: '#d8a060', d: '契兽咬得更快：每口的间隔 −0.1 秒（1.4 秒 → 1.1 秒）' },
      { id: 'h26', n: '猛咬', max: 3, row: 2, sk: 'h_bite', cd: -1.5, d: '扑咬的冷却缩短 1.5 秒' },
      { id: 'h27', n: '呼应', max: 1, row: 3, flag: 't_echo', ic: 'bite', col: '#e0b070', on: 'h_quick', d: '你的速射一出手，契兽马上跟着补咬一口' },
      { id: 'h28', n: '护主', max: 3, row: 3, flag: 't_guardian', ic: 'paw', col: '#c0d0e0', d: '契兽替你挡着：受到的伤害 −5%' },
      { id: 'h29', n: '扑断', max: 1, row: 4, flag: 't_petintr', ic: 'conc', col: '#e0b860', on: 'h_conc', d: '震箭改成契兽扑上去打断：伤害翻倍；断成了契兽狂咬 4 秒（咬得快一倍）' },
      { id: 'h2a', n: '同心', max: 3, row: 4, flag: 't_bond', ic: 'paw', col: '#f0d070', d: '契兽每咬一口，你叠一层「同心」（最多 5 层，6 秒），每层伤害 +1%' },
      { id: 'h2b', n: '兽王', max: 1, row: 5, flag: 't_beastking', ic: 'bite', col: '#ffb040', on: 'h_bite', d: '契兽长大一圈成了「兽王」：伤害 +20%，每咬一口溅到目标身边的怪（各一半），扑咬让身边的怪都流血' }],
    [ // 游猎：中毒的怪更脆，陷阱引爆毒，速射一次两箭，招牌是一阵飞蝗箭
      { id: 'h35', n: '蚀骨', max: 3, row: 1, flag: 't_venomdmg', ic: 'poison', col: '#90d060', d: '中了你的毒的目标，挨你的伤害 +4%' },
      { id: 'h36', n: '连环陷', max: 3, row: 2, sk: 'h_bomb', cd: -2, d: '爆裂陷阱的冷却缩短 2 秒' },
      { id: 'h37', n: '毒爆', max: 1, row: 3, flag: 't_toxicburst', ic: 'bomb', col: '#b0e060', on: 'h_bomb', d: '爆裂陷阱炸到中毒的怪，把它身上的毒一下引爆（剩下的毒伤立刻全打出来，毒就散了）；炸到的没中毒的怪染上毒；每引爆一只回 5 点专注' },
      { id: 'h38', n: '蛇行', max: 3, row: 3, flag: 't_snake', ic: 'roll', col: '#90d060', on: 'h_roll', d: '翻滚之后 4 秒内受到的伤害 −8%' },
      { id: 'h39', n: '双飞', max: 1, row: 4, flag: 't_twinshot', ic: 'quick', col: '#b0e060', on: 'h_quick', d: '速射改成一次两箭（各六成）：第二箭射向目标身边另一只怪（没有就还射它），两箭都上毒' },
      { id: 'h3a', n: '百毒', max: 3, row: 4, flag: 't_plague', ic: 'poison', col: '#c0f080', on: 'h_bomb', d: '只要有怪中着你的毒，每秒有 10% 几率让爆裂陷阱立刻冷却好（中毒的怪再多也只算一次）' },
      { id: 'h3b', n: '飞蝗', max: 1, row: 5, flag: 't_cap', learn: 'h_locust', rep: 'h_rain', d: '学会「飞蝗」：4 秒内朝目标那一片不停放箭（能边走边放），身边 200 码的怪每半秒挨一箭、都中毒' }],
  ],
  rogue: [
    [ // 奇袭：影步更勤、背刺更省，背后终结返连击点，招牌是连闪三刀
      { id: 'r15', n: '绕后', max: 3, row: 1, flag: 't_daze', sk: 'r_step', cd: -2, d: '影步的冷却缩短 2 秒；落到背后时小怪愣住 0.3 秒、转不过身来（首领不吃）' },
      { id: 'r16', n: '透心', max: 3, row: 2, sk: 'r_stab', cd: -.5, d: '背刺的冷却缩短 0.5 秒' },
      { id: 'r17', n: '连杀', max: 1, row: 3, flag: 't_chainkill', ic: 'exec', col: '#f0603c', on: 'r_exec', d: '在目标背后用处决花满 5 个连击点，立刻还你 3 个' },
      { id: 'r18', n: '鬼影', max: 3, row: 3, flag: 't_ghost', ic: 'evade', col: '#b58cf0', on: 'r_step', d: '影步之后 1 秒内躲开所有近身攻击' },
      { id: 'r19', n: '背割', max: 1, row: 4, flag: 't_backcut', ic: 'rend', col: '#e0d0c0', on: 'r_cut', d: '撕裂在目标背后出手时多得 1 个连击点' },
      { id: 'r1a', n: '夺命', max: 3, row: 4, flag: 't_ruthless', ic: 'st_crit', d: '近身暴击时有 20% 几率多得 1 个连击点' },
      { id: 'r1b', n: '无影', max: 1, row: 5, flag: 't_cap', learn: 'r_phantom', rep: 'r_poison', d: '学会「无影」：连闪三下，在身边三只怪（不够就同一只）背后各刺一刀、必定暴击，最后回到目标背后，连击点攒满' }],
    [ // 淬毒：毒能叠层、处决引爆毒，影步带毒，招牌是毒雾跟着人走
      { id: 'r25', n: '叠毒', max: 3, row: 1, flag: 't_poisonstack', ic: 'poison', col: '#90d060', on: 'r_poison', d: '淬毒能叠层：最多 2 / 3 / 4 层（点 1 / 2 / 3 点），每多一层毒伤多三成' },
      { id: 'r26', n: '毒瘴', max: 3, row: 2, sk: 'r_cloud', cd: -1.5, d: '毒雾的冷却缩短 1.5 秒' },
      { id: 'r27', n: '蚀心', max: 1, row: 3, flag: 't_envenom', ic: 'exec', col: '#90d060', on: 'r_exec', d: '处决引爆目标身上你的毒：立刻打出 1.2 秒的毒伤（毒还留着）' },
      { id: 'r28', n: '虚脱', max: 3, row: 3, flag: 't_weaken', ic: 'cloud', col: '#c0d0e0', d: '中了你的毒的怪，打人的伤害 −4%' },
      { id: 'r29', n: '毒步', max: 1, row: 4, flag: 't_poisonstep', ic: 'shadow', col: '#90d060', on: 'r_step', d: '影步改成带毒：闪到背后的同时，给目标和它身边的怪各叠一层淬毒' },
      { id: 'r2a', n: '腐骨', max: 3, row: 4, flag: 't_rot', ic: 'rend', col: '#b0e060', on: 'r_cut', d: '目标身上你的毒每有一层，你的撕裂伤害 +2%' },
      { id: 'r2b', n: '蛊身', max: 1, row: 5, flag: 't_plaguebody', ic: 'cloud', col: '#c0f080', on: 'r_cloud', d: '毒雾改成跟着你走、更大（半径 150），烟里的怪每秒叠一层淬毒；中了毒的怪一死，毒跳到身边最近的两只身上' }],
    [ // 影遁：必暴击的时间更长、暴击缩影步，撕裂扫一片，招牌是疾风里来去无形
      { id: 'r35', n: '残影', max: 3, row: 1, flag: 't_shadowlong', ic: 'shadow', col: '#b58cf0', on: 'r_step', d: '影步之后必定暴击的时间 +1 秒（4 秒 → 7 秒）' },
      { id: 'r36', n: '御风', max: 3, row: 2, sk: 'r_flurry', cd: -4, d: '疾风的冷却缩短 4 秒' },
      { id: 'r37', n: '影返', max: 1, row: 3, flag: 't_shadowloop', ic: 'shadow', col: '#d0b0ff', on: 'r_step', d: '必定暴击的那几秒里，暴击的伤害再 +20%，每暴击一次影步的冷却 −1 秒、回 4 点能量' },
      { id: 'r38', n: '遁形', max: 3, row: 3, flag: 't_vanish', ic: 'evade', col: '#c0d0e0', d: '生命掉到四成以下时，自动闪避 3 秒。冷却 90 / 70 / 50 秒（点 1 / 2 / 3 点）' },
      { id: 'r39', n: '风刃', max: 1, row: 4, flag: 't_windblade', ic: 'flurry', col: '#d8c040', on: 'r_cut', d: '撕裂改成风刃：身前的怪一刀全砍到（连击点还是 1 个）' },
      { id: 'r3a', n: '掠影', max: 3, row: 4, flag: 't_shadowenergy', ic: 'st_regen', on: 'r_step', d: '每次影步回 15 点能量，之后 6 秒伤害 +5%' },
      { id: 'r3b', n: '风影', max: 1, row: 5, flag: 't_windshadow', ic: 'flurry', col: '#ffe070', on: 'r_flurry', d: '疾风多 4 秒；疾风期间伤害 +12%，每一刀出手前先绕到目标背后，必定暴击' }],
  ],
  priest: [
    [ // 祈愈：抚慰攒春意、群愈一次大加，庇护改成春芽，招牌是回春种出灵木
      { id: 'p15', n: '春意', max: 3, row: 1, flag: 't_spring', ic: 'hot', col: '#9fe08a', on: 'p_prayer', d: '抚慰、回春每跳一次给你攒一层「春意」（最多 10 层），群愈把它花掉：每层多加 4%' },
      { id: 'p16', n: '繁生', max: 3, row: 2, sk: 'p_bloom', cd: -2, d: '回春的冷却缩短 2 秒' },
      { id: 'p17', n: '生生', max: 1, row: 3, flag: 't_rebirth', ic: 'prayer', col: '#c0f0a0', on: 'p_prayer', d: '春意攒满 10 层时，群愈不用读条，还给每个人挂上一层抚慰' },
      { id: 'p18', n: '护身', max: 3, row: 3, flag: 't_selfhot', ic: 'hot', col: '#c0d0e0', d: '你自己身上挂着抚慰时，受到的伤害 −5%' },
      { id: 'p19', n: '春芽', max: 1, row: 4, flag: 't_sprout', ic: 'bloom', col: '#9fe08a', on: 'p_ward', d: '庇护改成种下春芽：12 秒内持续回血；他的血一掉到一半以下，春芽立刻绽开回一大口' },
      { id: 'p1a', n: '滋养', max: 3, row: 4, flag: 't_nourish', ic: 'st_regen', d: '你的抚慰、回春给血量低于一半的人，加得多 15%' },
      { id: 'p1b', n: '灵木', max: 1, row: 5, flag: 't_grove', ic: 'bloom', col: '#7fe08a', on: 'p_bloom', d: '回春改成种下一棵灵木：12 秒，树下 200 码的队友每秒回血，每秒给你攒一层春意' }],
    [ // 护佑：庇护碎了回血、套五次全队一起套，群愈变成全队薄盾，招牌是金钟罩一片
      { id: 'p25', n: '反哺', max: 3, row: 1, flag: 't_wardbreak', ic: 'ward', col: '#f0e0a0', on: 'p_ward', d: '你的庇护被打碎时，给被护的人回 3% 生命' },
      { id: 'p26', n: '钟鸣', max: 3, row: 2, sk: 'p_bell', cd: -5, d: '金钟的冷却缩短 5 秒' },
      { id: 'p27', n: '普护', max: 1, row: 3, flag: 't_massward', ic: 'ward', col: '#ffe8a0', on: 'p_ward', d: '每套 4 次庇护，第 5 次变成全队一起套上（别人各六成）' },
      { id: 'p28', n: '守身', max: 3, row: 3, flag: 't_autobell', ic: 'bell', col: '#c0d0e0', d: '生命掉到四成以下时，自动给自己罩上金钟。冷却 90 / 70 / 50 秒（点 1 / 2 / 3 点）' },
      { id: 'p29', n: '众护', max: 1, row: 4, flag: 't_prayershield', ic: 'prayer', col: '#ffe8a0', on: 'p_prayer', d: '群愈改成不读条：给身边所有队友各套一层薄盾（庇护的四成）' },
      { id: 'p2a', n: '坚信', max: 3, row: 4, flag: 't_faith', ic: 'st_arm', on: 'p_ward', d: '套着你的庇护的人，受到的伤害 −4%' },
      { id: 'p2b', n: '万钟', max: 1, row: 5, flag: 't_massbell', ic: 'bell', col: '#ffd766', on: 'p_bell', d: '金钟罩在一个人身上时，他身边 200 码的队友也一起罩上 3 秒' }],
    [ // 咒：灼痕催圣击、两道灼一起烧更疼，群愈变咒焰，招牌是一下烧尽
      { id: 'p35', n: '燎魂', max: 3, row: 1, flag: 't_searproc', ic: 'smite', col: '#c090ff', d: '身上有你灼痕的怪，每秒有 5% 几率让你下一发圣击不用读条' },
      { id: 'p36', n: '噬魂', max: 3, row: 2, sk: 'p_drain', cd: -2, d: '灼魂的冷却缩短 2 秒' },
      { id: 'p37', n: '双灼', max: 1, row: 3, flag: 't_twinsear', ic: 'drain', col: '#e0a0ff', on: 'p_smite', d: '目标身上同时有你的灼痕和灼魂时，圣击伤害 +25%' },
      { id: 'p38', n: '饮魂', max: 3, row: 3, flag: 't_leech', ic: 'mend', col: '#c090ff', d: '你的持续伤害每跳回你这一跳的 10% 生命' },
      { id: 'p39', n: '咒焰', max: 1, row: 4, flag: 't_hexflame', ic: 'pyro', col: '#c090ff', on: 'p_prayer', d: '群愈改成咒焰：读条 1.5 秒，在目标身上炸开一团咒火（半径 150），炸到的怪都挂上灼痕' },
      { id: 'p3a', n: '黯心', max: 3, row: 4, flag: 't_shadowheart', ic: 'st_crit', d: '目标身上每有一道你的持续伤害（灼痕、灼魂），你打它 +3%' },
      { id: 'p3b', n: '焚魄', max: 1, row: 5, flag: 't_cap', learn: 'p_soulburn', rep: 'p_ward', d: '学会「焚魄」：把目标身上你的灼痕、灼魂剩下的伤害一下全烧出来（两倍半），再给它身边的怪都挂上灼痕' }],
  ],
  mage: [
    [ // 炎：没暴击就越来越烫，连珠追一发，霜环变炎环，招牌是朱雀
      { id: 'm15', n: '薪火', max: 3, row: 1, flag: 't_kindling', ic: 'flame', col: '#f0a050', on: 'm_bolt', d: '炎弹没暴击，下一发炎弹暴击 +1%——一直叠到暴击为止' },
      { id: 'm16', n: '烈焰', max: 3, row: 2, sk: 'm_pyro', cd: -.5, d: '炎爆的冷却缩短 0.5 秒' },
      { id: 'm17', n: '追焰', max: 1, row: 3, flag: 't_chase', ic: 'flame', col: '#ffc060', on: 'm_bolt', d: '连珠触发的那一发（不用读条的炎弹或炎爆）打中以后，再追一团火（两成伤害）' },
      { id: 'm18', n: '火遁', max: 3, row: 3, flag: 't_firetrail', sk: 'm_blink', cd: -2, d: '瞬步的冷却缩短 2 秒；瞬步的地方留下一圈火，烧 4 秒' },
      { id: 'm19', n: '炎环', max: 1, row: 4, flag: 't_firering', ic: 'ring', col: '#f08a3c', on: 'm_ring', d: '霜环改成炎环：在目标身上炸开一圈火（能远远地放），炸到的怪烧 4 秒，还给你一次连珠' },
      { id: 'm1a', n: '焚炽', max: 3, row: 4, flag: 't_scorchlow', ic: 'st_crit', d: '目标血量低于三成时，你的暴击 +7%' },
      { id: 'm1b', n: '朱雀', max: 1, row: 5, flag: 't_cap', learn: 'm_phoenix', rep: 'm_meteor', d: '学会「朱雀」：召来一只朱雀绕着你飞 12 秒，每秒朝你的目标吐一团火（能暴击、能触发连珠）' }],
    [ // 冰：冰刺更勤，暴击炸开寒气，炎弹变寒弹，招牌是北冥寒潮
      { id: 'm25', n: '冰棱', max: 3, row: 1, sk: 'm_ice', cd: -.3, d: '冰刺的冷却缩短 0.3 秒' },
      { id: 'm26', n: '凝寒', max: 3, row: 2, sk: 'm_freeze', cd: -2, d: '冰封的冷却缩短 2 秒' },
      { id: 'm27', n: '冰裂', max: 1, row: 3, flag: 't_icesplit', ic: 'ice', col: '#c0f0ff', on: 'm_ice', d: '冰刺、寒弹打带寒气的目标打出暴击时，寒气炸开：身边的怪各挨一半，都带上寒气' },
      { id: 'm28', n: '冰甲', max: 3, row: 3, flag: 't_icearmor', ic: 'freeze', col: '#c0d0e0', d: '受到的伤害 −3%；近身打你的怪带上寒气' },
      { id: 'm29', n: '寒魄', max: 1, row: 4, flag: 't_frostbolt', ic: 'ice', col: '#8fd0f0', on: 'm_bolt', d: '炎弹改成寒弹：读条短 0.2 秒、伤害多两成半，打中带上寒气（小怪还减速）' },
      { id: 'm2a', n: '冰心', max: 3, row: 4, flag: 't_frozenheart', ic: 'st_crit', d: '带着寒气的目标挨你的伤害 +6%' },
      { id: 'm2b', n: '北冥', max: 1, row: 5, flag: 't_cap', learn: 'm_abyss', rep: 'm_ring', d: '学会「北冥」：在目标脚下招来 8 秒寒潮（半径 160），里面的怪每秒挨冻、一直带着寒气，小怪被减速' }],
    [ // 雷：充能叠得更高、叠满放电，断咒带雷，招牌是九霄落雷
      { id: 'm35', n: '蓄电', max: 3, row: 1, flag: 't_chargemax', ic: 'quick', col: '#b58cf0', d: '充能最多叠的层数 +1（4 层 → 7 层）' },
      { id: 'm36', n: '多跳', max: 3, row: 2, sk: 'm_chain', cd: -1, d: '连环电的冷却缩短 1 秒' },
      { id: 'm37', n: '放电', max: 1, row: 3, flag: 't_discharge', ic: 'chain', col: '#d0b0ff', d: '充能叠满以后再出手，放出一道雷：打目标和它身边的怪，充能有几层就有几份；放完充能清零' },
      { id: 'm38', n: '雷遁', max: 3, row: 3, flag: 't_blinkguard', sk: 'm_blink', cd: -2, d: '瞬步的冷却缩短 2 秒；瞬步之后 3 秒内受到的伤害 −8%' },
      { id: 'm39', n: '雷锁', max: 1, row: 4, flag: 't_thunderlock', ic: 'counter', col: '#b58cf0', on: 'm_counter', d: '断咒改成雷锁：打断的同时劈一道雷，小怪定住 3 秒（首领减速），充能直接叠满' },
      { id: 'm3a', n: '雷心', max: 3, row: 4, flag: 't_stormheart', ic: 'st_regen', d: '充能 8 秒不出手才散（原来 4 秒），每层充能再 +1% 伤害' },
      { id: 'm3b', n: '九霄', max: 1, row: 5, flag: 't_cap', learn: 'm_storm', rep: 'm_meteor', d: '学会「九霄」：10 秒内你每放一个技能，天上落一道雷劈你的目标（充能越多越疼），充能不会散' }],
  ],
};
for (const c in TREE_MORE) TREE_MORE[c].forEach((a, ti) => { for (const t of a) TREE[c][ti].t.push(t) });
/* 招牌和天赋学到的新主动技能（t2: 1 的效果在 21_tal2.js 的 tal2Do） */
Object.assign(SK, {
  w_mount:    TS('镇岳', 'wall', '#ffd766', { cd: 60, gcd: 0, tg: 'self', t2: 1 }, '立地 10 秒：身边 160 码的队友挨的伤害三成转到你身上，你自己只挨六成；身边的怪都转过来打你。'),
  w_army:     TS('破军', 'quake', '#f0a060', { cd: 40, cost: 0, range: 420, t2: 1 }, '跳到目标身边砸地，身边的怪全挨一下、全部叠满破甲；之后 6 秒断岳不耗怒气。'),
  pl_corona:  TS('日冕', 'dawn', '#fff4c8', { cd: 50, gcd: 0, tg: 'self', t2: 1 }, '10 秒内圣疗不用读条、不耗法力，每一下还溅给身边的队友各两成。'),
  pl_ray:     TS('陨光', 'judge', '#ffe890', { cd: 20, cost: 60, range: 400, t2: 1 }, '天上落下一道光柱砸目标，身边的怪挨一半；目标身上每层圣印再疼一截，圣印不用掉。之后 8 秒裁决伤害 +40%、每下叠两层圣印。'),
  h_locust:   TS('飞蝗', 'rain', '#b0e060', { cd: 30, cost: 40, gcd: 1, range: 480, t2: 1 }, '4 秒内朝目标那一片不停放箭（能边走边放）：目标身边 200 码的怪每半秒挨一箭，都中毒。'),
  r_phantom:  TS('无影', 'shadow', '#e0d0ff', { cd: 40, cost: 30, range: 300, t2: 1 }, '连闪三下，在身边三只怪（不够就同一只）背后各刺一刀、必定暴击，最后回到目标背后，连击点攒满。'),
  p_soulburn: TS('焚魄', 'drain', '#d090ff', { cd: 20, cost: 60, range: 440, t2: 1 }, '把目标身上你的灼痕、灼魂剩下的伤害一下全烧出来（两倍半），再给它身边的怪都挂上灼痕。'),
  m_phoenix:  TS('朱雀', 'pyro', '#ff8040', { cd: 45, cost: 100, tg: 'self', t2: 1 }, '召来一只朱雀绕着你飞 12 秒，每秒朝你的目标吐一团火（能暴击、能触发连珠）。'),
  m_abyss:    TS('北冥', 'freeze', '#9fd8ff', { cd: 40, cost: 90, range: 440, t2: 1 }, '在目标脚下招来 8 秒寒潮（半径 160）：里面的怪每秒挨冻、一直带着寒气，小怪被减速。'),
  m_storm:    TS('九霄', 'chain', '#d0b0ff', { cd: 45, gcd: 0, tg: 'self', t2: 1 }, '10 秒内你每放一个技能，天上落一道雷劈你的目标（充能越多越疼），充能不会散。'),
});
/* ================= 战士的输出技能（2026-12-15，庚第二轮） =================
   玩家：「输出向的战士，输出用的技能太少了，能带的技能里面还有一堆是防御技能；泄怒的方法缺少。」
   - 裂锋（6 级，所有战士都会）：只占公共冷却、没有冷却的单体耗怒技能（260，重斩是 180），主要的泄怒手段。点了破阵的破甲：每下叠一层破甲；点了狂澜的血怒：暴击 +10%。
   - 怒溢（10 级被动，只有输出位置的战士有）：怒气 90 以上时，每次普通攻击自动多耗 20 怒气、多砍一截（120）——不占公共冷却，按不过来的时候怒气也不会顶在 100。
     破甲：每层多一成；血怒：暴击 +30%（原来想的是必定暴击，竞技场里暴击回血跟着翻倍，改成加三成）。
   - 血刃（狂澜第四层，替掉原来的「血浪」，id w37 没换）：按血怒层数加伤害和暴击的耗怒重击。破阵的对应是原有的断岳（按破甲）。
   等级学的技能写在 LV_SK；输出位置的战士学到时自动放上技能栏，先顶挑衅、铁壁、盾反、镇岳这类坦克技能，再顶冲锋（lvLearn）；坦克只放在技能页「没带上」那一排。 */
Object.assign(SK, {
  w_rend: { n: '裂锋', lv: 6, ic: 'rendw', col: '#f07050', cast: 0, cd: 0, cost: 30, gcd: 1, range: 'melee', tg: 'enemy', t2: 1, d: '耗 30 怒气，近身一刀（伤害约重斩的一倍四），没有冷却、只占公共冷却——重斩在冷却、怒气 70 以上就按它。配破阵（点了「破甲」）：每下给目标叠一层破甲，断岳更疼；配狂澜（点了「血怒」）：这一刀暴击 +10%，多叠血怒。10 级起，输出位置的战士还有被动「怒溢」：怒气 90 以上时，普通攻击自动多耗 20 怒气、多砍一截（约重斩的三分之二；目标每层破甲多一成；有血怒暴击 +30%），不占公共冷却，按不过来时怒气也不会顶在满格。' },
  w_bloodblade: TS('血刃', 'bblade', '#ff5040', { cd: 6, cost: 20, range: 'melee', t2: 1 }, '耗 20 怒气重砍一刀（不带血怒时跟重斩差不多），身上每层血怒多打一成、暴击多 5%（满 8 层：伤害一倍八、暴击 +40%）。冷却 6 秒。狂澜的打法：重斩、裂锋打出暴击叠血怒，3 层以上按血刃。'),
});
const LV_SK = { warrior: ['w_rend'] };      // 不在职业六个基础技能里、随等级学的技能
const WAR_OVF = { lv: 10, at: 90, cost: 20, dmg: 120 };      // 怒溢：几级学会、怒气到多少触发、耗多少、多砍多少（强度 100% 时）
/* 角色学到了的等级技能 */
const lvSkills = ch => (LV_SK[ch.cls] || []).filter(id => SK[id].lv <= ch.lv);
/* 学到新技能（升级、点天赋、读档、重置）以后理一理技能栏：输出位置的战士把等级技能放上去，先顶坦克技能、再顶冲锋；坦克不动（新技能在「没带上」里） */
const LV_DROP = { warrior: ['w_taunt', 'w_wall', 'w_reflect', 'w_mount', 'w_charge'] };
function lvLearn(ch) {
  if (!ch || !ch.bar || !LV_SK[ch.cls] || roleOfChar(ch) !== 'dps') return ch;
  for (const id of lvSkills(ch)) { if (ch.bar.indexOf(id) >= 0 || (ch.lvOff && ch.lvOff[id])) continue; let j = -1; for (const x of LV_DROP[ch.cls]) if (j < 0) j = ch.bar.indexOf(x); if (j >= 0) ch.bar[j] = id }
  return ch;
}
/* 玩家在技能页自己把等级技能换下来了：记住，以后升级、点天赋、读档都不再自动放回去；自己再放上去就取消（25_char.js 的 barSwap 开头调） */
function lvMark(ch, slot, id) {
  const L = LV_SK[ch.cls]; if (!L || !ch.bar) return;
  if (L.indexOf(id) >= 0 && ch.lvOff) delete ch.lvOff[id];
  const out = ch.bar[slot]; if (ch.bar.indexOf(id) < 0 && L.indexOf(out) >= 0) (ch.lvOff || (ch.lvOff = {}))[out] = 1;
}
const TAL = {}; for (const c in TREE) TREE[c].forEach((tr, ti) => tr.t.forEach(t => { t.tree = ti; t.cls = c; TAL[t.id] = t }));
const talPoints = lv => Math.max(0, lv - 1);
/* 新学的技能写的 rep 不在技能栏上（已经被别的天赋技能顶掉了）时，顶哪一格：从后往前找一个职业自带的技能，
   不顶主技能（第一个）、不顶打断技能、不顶天赋学来的、不顶打法离不开的（TAL_CORE）、不顶点了的天赋正在加强或改用法的（天赋上写的 sk / on）。
   一个都找不到就返回 -1：不上技能栏，放在技能页「没带上」那一排，自己换 */
const TAL_CORE = { warrior: ['w_slash'], paladin: ['pl_strike', 'pl_light'], hunter: ['h_aim', 'h_quick'], rogue: ['r_cut', 'r_exec'], priest: ['p_smite', 'p_mend', 'p_hot'], mage: ['m_bolt', 'm_ice'] };      // 打法离不开的，新技能不顶它们
function talRepSlot(ch, t) {
  if (LV_DROP[ch.cls] && roleOfChar(ch) === 'dps') for (const x of LV_DROP[ch.cls]) { const j = ch.bar.indexOf(x); if (j >= 0) return j }      // 输出位置的战士：先顶坦克技能，再顶冲锋
  if (TANK_TAUNT[ch.cls] && roleOfChar(ch) === 'tank') return tankSlot(ch);      /* 坦克位置：只顶这个位置用不上的格子（乙，见下面） */
  const C = CLS[ch.cls], ik = INTR_SK[ch.cls], keep = {}; for (const id of TAL_CORE[ch.cls]) keep[id] = 1; for (const id in ch.tal) if (ch.tal[id] > 0 && TAL[id]) { if (TAL[id].sk) keep[TAL[id].sk] = 1; if (TAL[id].on) keep[TAL[id].on] = 1 }
  for (let i = ch.bar.length - 1; i > 0; i--) { const id = ch.bar[i]; if (id && C.sk.indexOf(id) > 0 && id !== ik && !keep[id]) return i }
  return -1;
}
/* 坦克位置留着挑衅（乙，1.0.2 以后）：副系学来的技能写的 rep 是挑衅（战士的断岳、狂暴，圣骑士的普照、审判），坦克点了原来会把挑衅顶掉，得自己去技能页换回来。
   现在坦克位置上（roleOfChar 是 tank）新学的技能不顶挑衅；写的 rep 不在栏上要另找一格时（talRepSlot）也一样，只顶这个位置用不上的格子（tankSlot）：
   先顶栏上别的系（不是坦克系）学来的技能，再顶随等级学的输出技能（战士裂锋），再顶冲锋（铁壁自己的镇岳也是顶冲锋）；
   都没有就不上栏，放在技能页「没带上」那一排——不去顶震地、灼地、盾击、铁壁这些坦克要用的（原来点了狂澜副修的坦克，血刃会顶掉震地）。输出、治疗位置照旧。
   自己在技能页把挑衅换下来的记 ch.tkOff（照庚的 lvOff），以后不再自动放回；自己放回去就取消（barSwap 开头 tkMark）。 */
const TANK_TAUNT = { warrior: 'w_taunt', paladin: 'pl_taunt' }, TANK_SPARE = { warrior: ['w_charge'] };
const TAL_LEARN = {}; for (const id in TAL) if (TAL[id].learn) TAL_LEARN[TAL[id].cls + ':' + TAL[id].learn] = TAL[id];      // 「职业:学到的技能」→ 哪个天赋学的
const tankKeeps = (ch, id) => !!id && id === TANK_TAUNT[ch.cls] && roleOfChar(ch) === 'tank';
function tankSlot(ch) {
  for (let i = ch.bar.length - 1; i > 0; i--) { const t = TAL_LEARN[ch.cls + ':' + ch.bar[i]]; if (t && TREE[ch.cls][t.tree].role !== 'tank') return i }
  for (const x of (LV_SK[ch.cls] || []).concat(TANK_SPARE[ch.cls] || [])) { const j = ch.bar.indexOf(x); if (j >= 0) return j }
  return -1;
}
/* 坦克位置、挑衅学会了却不在栏上、不是自己换下的（没有 tkOff）：放回一个坦克用不上的格子（tankSlot：别的系学来的、裂锋、冲锋），那格的技能进「没带上」；
   栏上全是坦克要用的就不动（多半是自己换的）。点天赋（talAdd）以后调：先点了副系、后来点成坦克的也放回来（那时挑衅多半被裂锋、断岳占了）；
   读档时给老存档调一次（25_char.js 的 tkFix） */
function tankTaunt(ch) {
  const id = TANK_TAUNT[ch.cls]; if (!id || !ch.bar || ch.tkOff || SK[id].lv > ch.lv || ch.bar.indexOf(id) >= 0 || roleOfChar(ch) !== 'tank') return ch;
  const k = tankSlot(ch); if (k >= 0) ch.bar[k] = id; return ch;
}
/* 技能页换技能：挑衅被换下来（换上的不是栏上已有的）记 tkOff；把挑衅换上去就取消 */
function tkMark(ch, slot, id) { const tt = TANK_TAUNT[ch.cls]; if (!tt || !ch.bar) return; if (id === tt) delete ch.tkOff; else if (ch.bar[slot] === tt && ch.bar.indexOf(id) < 0) ch.tkOff = 1 }
const TAL_VER = 2;                                                 // 存档里的天赋是哪一版的；不是这一版就清掉、退点
const OFF_DPS = { warrior: 1.2, paladin: 1.3, priest: 1.1 };       // 本来不是输出的职业点了输出系：伤害乘这么多，补上基础技能的差距
/* 输出战士的这个补偿再按等级打折：低等级怒气来得快（挨打、普攻涨的怒气占得多），加了裂锋以后 10、20 级偏强——10 级及以下 ×0.9，往上慢慢涨到 40 级 ×1（庚第二轮） */
const offLvK = (cls, lv) => cls === 'warrior' ? Math.min(1, .9 + .1 * Math.max(0, lv - 10) / 30) : 1;
const OFF_HEAL = { paladin: 1.5 };

/* 14_dg2.js */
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

/* 14_zone2.js */
/* ================= 数据：多张野外地图 + 第二张「青岚泽」（11–20 级） =================
   这一段是「等级开到 20」那一块加的，尽量不动别的文件：
   · ZONES 是所有野外地图；ZONE（12_mobs.js 里的那个）现在是「当前这一张」，用 setZone(id) 切。
     旧代码里写 ZONE.xxx 的地方不用改，切完图自然指到新图上。
   · 地图上能写的东西（都可以不写）：lv 等级段 / gate 副本门 / gateN 门的名字 / spots 任务要走到的地方 / relics 地上能捡的东西
     relicSpr 捡的东西画成什么 / scene 用哪一套场景画法（75_zone2.js 的 SCENE_FN）/ pick 选图时画哪几只妖物。
   · 营地的人还是放在 NPC[阵营] 里，多一个 zone 说明在哪张图（不写就是陨星荒原）；shop: 1 的人卖药水。
   · 任务还是放在 QUEST 里，多一个 zone。
   妖物全部用 28_dy.js 里还没用过的；数值写法跟 12_mobs.js 一样（10 级时的数，按等级系数缩放）。 */
const ZONES = { wastes: ZONE };
ZONE.lv = [1, 10]; ZONE.gateN = '星陨遗迹（五人副本）'; ZONE.pick = ['wolf', 'boar', 'cboar'];
const ZONE_LIST = ['wastes', 'marsh'];
function setZone(id) { ZONE = ZONES[id] || ZONES.wastes; return ZONE }
const qZone = Q => Q.zone || 'wastes';
/* 这个角色能去哪几张图（等级够了就开）；按等级该去哪一张 */
const zoneOpen = (ch, id) => ch.lv >= ZONES[id].lv[0];
const zonesOpen = ch => ZONE_LIST.filter(id => zoneOpen(ch, id));
function zoneFor(ch) { let best = ZONE_LIST[0]; for (const id of ZONE_LIST) if (zoneOpen(ch, id)) best = id; return best }

/* —— 青岚泽的妖物（22 种 + 3 只精英） —— */
Object.assign(MOB, {
  // 芦苇荡 10–11
  chiru:    { n: '赤鱬', art: ['dy', 'chiru', 1.1], hp: 2500, dmg: 140, iv: 1.6, spd: 140, r: 13, aggro: 150 },
  luoyu:    { n: '蠃鱼', art: ['dy', 'luoyu', 1.15], hp: 1900, dmg: 125, iv: 1.3, spd: 165, r: 11, aggro: 150 },      // 小、快、脆
  guanguan: { n: '灌灌', art: ['dy', 'guanguan', 1.15], hp: 2050, dmg: 120, iv: 2, spd: 135, r: 11, aggro: 190, ranged: 300, proj: 'arrow' },      // 远远地啄一口
  // 浅滩 11–12
  geyu:     { n: '鮯鮯鱼', art: ['dy', 'geyu', 1.12], hp: 2750, dmg: 150, iv: 1.7, spd: 135, r: 14, aggro: 150, abil: [{ k: 'pbaoe', n: '甩尾', r: 100, wind: 1.3, dmg: 300, cd: 12, first: 5 }] },
  jiegou:   { n: '絜钩', art: ['dy', 'jiegou', 1.15], hp: 2150, dmg: 130, iv: 2.1, spd: 130, r: 11, aggro: 190, ranged: 310, proj: 'vbolt' },
  ranyi:    { n: '冉遗鱼', art: ['dy', 'ranyi', 1.1], hp: 2700, dmg: 155, iv: 1.6, spd: 145, r: 13, aggro: 150 },
  // 白鹿坡 12–14
  fuzhu:    { n: '夫诸', art: ['dy', 'fuzhu', 1.15], hp: 3000, dmg: 150, iv: 1.8, spd: 140, r: 15, aggro: 140, abil: [{ k: 'line', n: '角撞', wind: 1.2, len: 260, w: 46, dmg: 330, cd: 10, first: 3.5 }] },
  lushu:    { n: '鹿蜀', art: ['dy', 'lushu', 1.18], hp: 3250, dmg: 160, iv: 1.8, spd: 140, r: 16, aggro: 140, abil: [{ k: 'pbaoe', n: '扬蹄', r: 105, wind: 1.3, dmg: 320, cd: 12, first: 6 }] },
  xianyang: { n: '羬羊', art: ['dy', 'xianyang', 1.1], hp: 2600, dmg: 145, iv: 1.5, spd: 145, r: 13, aggro: 150, abil: [{ k: 'frenzy', at: .4 }] },
  // 黑竹林 14–16
  lei:      { n: '类', art: ['dy', 'lei', 1.1], hp: 2650, dmg: 160, iv: 1.3, spd: 162, r: 13, aggro: 160 },      // 快
  zhujian:  { n: '诸犍', art: ['dy', 'zhujian', 1.18], hp: 3250, dmg: 170, iv: 1.7, spd: 140, r: 15, aggro: 150, abil: [{ k: 'cone', n: '咤', range: 150, half: .9, wind: 1.3, dmg: 380, cd: 10, first: 4 }] },
  youyan:   { n: '幽鴳', art: ['dy', 'youyan', 1.1], hp: 2900, dmg: 160, iv: 1.5, spd: 145, r: 13, aggro: 150, abil: [{ k: 'frenzy', at: .4 }] },
  jufu:     { n: '举父', art: ['dy', 'jufu', 1.12], hp: 2400, dmg: 150, iv: 2, spd: 130, r: 13, aggro: 190, ranged: 320, proj: 'arrow' },      // 远远地扔石头
  // 珠蟞湾 15–17
  zhubie:   { n: '珠蟞鱼', art: ['dy', 'zhubie', 1.15], hp: 2400, dmg: 70, iv: 2, spd: 125, r: 13, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '吐珠', eff: 'bolt', cast: 2.2, dmg: 380, cd: 4.6, first: 1.2, intr: 1 }] },
  heluo:    { n: '何罗鱼', art: ['dy', 'heluo', 1.15], hp: 3000, dmg: 165, iv: 1.6, spd: 135, r: 15, aggro: 150, abil: [{ k: 'summon', at: [.45], mob: 'heluo_s', cnt: 2, n: '分身', hpK: .9 }] },      // 一首十身：打到一半分出两条小的
  heluo_s:  { n: '何罗鱼仔', art: ['dy', 'heluo_s', 1.1], hp: 700, dmg: 55, iv: 1.3, spd: 160, r: 9, aggro: 150 },
  shuima:   { n: '水马', art: ['dy', 'shuima', 1.2], hp: 3350, dmg: 170, iv: 1.8, spd: 145, r: 16, aggro: 140, abil: [{ k: 'line', n: '踏浪', wind: 1.2, len: 270, w: 48, dmg: 380, cd: 10, first: 3 }] },
  lingyu:   { n: '陵鱼', art: ['dy', 'lingyu', 1.12], hp: 2500, dmg: 150, iv: 2, spd: 130, r: 13, aggro: 190, ranged: 320, proj: 'ice' },
  // 蛇谷 17–19
  changshe: { n: '长蛇', art: ['dy', 'changshe', 1.15], hp: 3500, dmg: 180, iv: 1.6, spd: 140, r: 15, aggro: 150, abil: [{ k: 'cone', n: '扫尾', range: 155, half: 1, wind: 1.3, dmg: 400, cd: 10, first: 4 }] },
  feiyi:    { n: '肥遗', art: ['dy', 'feiyi', 1.12], hp: 2750, dmg: 165, iv: 1.3, spd: 160, r: 13, aggro: 160, burst: { r: 64, delay: 1.1, dmg: 280 } },      // 见则大旱：死后留一团旱火
  xuanshe:  { n: '玄蛇', art: ['dy', 'xuanshe', 1.12], hp: 3250, dmg: 175, iv: 1.5, spd: 145, r: 14, aggro: 150, abil: [{ k: 'frenzy', at: .4 }] },
  yu:       { n: '蜮', art: ['dy', 'yu', 1.12], hp: 2500, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '含沙', eff: 'bolt', cast: 2.2, dmg: 400, cd: 4.6, first: 1.2, intr: 1 }] },
  /* —— 精英：三只各有各的招，招式种类互不重样（玩家要求：精英要有自己的攻击方法）——
     判木 = 身边一圈 + 能打断的读条；白蓑 = 直线冲撞 + 面前扇形 + 残血发狂；镇渊 = 点人脚下的圈（一次两个）+ 召小怪 */
  panmu:    { n: '判木', elite: 1, drop: 'b_panmu', art: ['dy', 'xuangui', 1.75], hp: 11000, dmg: 170, iv: 1.9, spd: 100, r: 22, aggro: 180,      // 旋龟：鸟头、蛇尾、背着壳，叫起来像劈木头。慢，站桩
    abil: [{ k: 'pbaoe', n: '震壳', r: 125, wind: 1.5, dmg: 440, cd: 10, first: 4 },                                                       // 缩进壳里往地上一砸，身边一圈
      { k: 'cast', n: '裂木啸', eff: 'bolt', cast: 2.4, dmg: 460, cd: 11, first: 6, intr: 1 }] },                                           // 伸长脖子读条，一声劈过来；能打断
  baisuo:   { n: '白蓑', elite: 1, drop: 'b_baisuo', art: ['dy', 'aoye', 1.7], hp: 13000, dmg: 185, iv: 1.7, spd: 140, r: 22, aggro: 180,          // 獓狠：白身四角的牛，毛像披着蓑衣。快，满场冲
    abil: [{ k: 'line', n: '顶撞', wind: 1.2, len: 320, w: 56, dmg: 460, cd: 9, first: 3 },                                                 // 低头刨地，沿一条直线撞过去
      { k: 'cone', n: '横角', range: 165, half: 1, wind: 1.3, dmg: 440, cd: 11, first: 6.5 }, { k: 'frenzy', at: .3 }] },                   // 甩头，四只角横着扫面前一大片；血到三成发狂，出手快一半
  zhenyuan: { n: '镇渊', elite: 1, drop: 'b_zhenyuan', art: ['dy', 'longgui', 1.8], hp: 13500, dmg: 190, iv: 1.8, spd: 100, r: 26, aggro: 180,     // 龙龟：沉在湾底的老龟。自己不怎么动，靠水和小鱼
    abil: [{ k: 'circleT', n: '涌泉', cnt: 2, self: 1, r: 62, delay: 1.3, dmg: 380, cd: 7, first: 3 },                                      // 昂头一吼，你脚下和旁边同时冒两个泉眼
      { k: 'summon', at: [.5], mob: 'heluo_s', cnt: 2, n: '唤潮', hpK: 1.2 }] },                                                        // 血到一半，唤两条何罗鱼仔来帮忙
});

/* —— 青岚泽：两个阵营共用一张，营地分在西南、东南。从南往北越走越难 —— */
ZONES.marsh = {
  id: 'marsh', n: '青岚泽', lv: [10, 20], w: 3400, h: 2600, camp: { seal: [-1300, 900], star: [1300, 900] }, gate: null, scene: 'marsh',
  areas: [
    { id: 'reedW', n: '芦苇荡', mobs: ['chiru', 'luoyu', 'guanguan'], lv: [10, 11], x: -700, y: 780, r: 330, packs: 8, size: [1, 1] },
    { id: 'reedE', n: '芦苇荡', mobs: ['chiru', 'luoyu', 'guanguan'], lv: [10, 11], x: 700, y: 780, r: 330, packs: 8, size: [1, 1] },
    { id: 'shoal', n: '浅滩', mobs: ['geyu', 'ranyi', 'jiegou'], lv: [11, 12], x: 0, y: 520, r: 330, packs: 8, size: [1, 1] },
    { id: 'deer', n: '白鹿坡', mobs: ['fuzhu', 'lushu', 'xianyang'], lv: [12, 14], x: -880, y: 60, r: 380, packs: 10, size: [1, 1] },
    { id: 'bamboo', n: '黑竹林', mobs: ['lei', 'zhujian', 'youyan', 'jufu'], lv: [14, 16], x: 880, y: 20, r: 380, packs: 10, size: [1, 2] },
    { id: 'pearl', n: '珠蟞湾', mobs: ['zhubie', 'heluo', 'shuima', 'lingyu'], lv: [15, 17], x: -560, y: -700, r: 380, packs: 11, size: [1, 1] },      // 何罗鱼会分身、珠蟞鱼会读条，一窝只放一只
    { id: 'snake', n: '蛇谷', mobs: ['changshe', 'feiyi', 'xuanshe', 'yu'], lv: [17, 19], x: 640, y: -760, r: 400, packs: 11, size: [1, 2] },
  ],
  elites: [{ mob: 'panmu', lv: 12, x: 0, y: 130 }, { mob: 'baisuo', lv: 15, x: 1340, y: -330 }, { mob: 'zhenyuan', lv: 18, x: -1260, y: -1050 }],
  spots: { altar: [20, -1110] }, spotN: { altar: '古祭坛' },                                                                 // 探路任务要走到的地方：北边的古祭坛
  relics: [[-1010, 150], [-790, -110], [-1080, -60], [-700, 110], [-900, 250], [-960, -220], [-620, -30], [-1150, 40]],      // 白鹿坡上的灵芝
  relicSpr: 'herb', pick: ['fuzhu', 'chiru', 'changshe'],
};
/* 古祭坛就是凶水泽的门（照荒原「遗迹的门」）：走到跟前出「进入 凶水泽」（75_zone2.js 的 fieldGate）。大地图上门和祭坛写成一个名字 */
Object.assign(ZONES.marsh, { gate: [20, -1110], dg: 'xiong', gateN: '古祭坛 · 凶水泽', doorN: '古祭坛', spotN: {} });
/* 营地的人（zone 说明在哪张图；id 跟第一张的不能重） */
NPC.seal.push({ id: 'cap2', zone: 'marsh', n: '哨长 贝恩', look: 'paladin', race: 'human', dx: 0, dy: -40 }, { id: 'shop2', zone: 'marsh', shop: 1, n: '药师 薇尔', look: 'priest', race: 'elf', dx: -90, dy: 20 }, { id: 'scout2', zone: 'marsh', n: '向导 铜须', look: 'hunter', race: 'dwarf', dx: 90, dy: 25 });
NPC.star.push({ id: 'cap2', zone: 'marsh', n: '泽尉 屈衡', look: 'warrior', race: 'zhong', dx: 0, dy: -40 }, { id: 'shop2', zone: 'marsh', shop: 1, n: '渔娘 阿蘅', look: 'priest', race: 'qingqiu', dx: -90, dy: 20 }, { id: 'scout2', zone: 'marsh', n: '寻踪 大岳', look: 'hunter', race: 'kuafu', dx: 90, dy: 25 });

/* —— 装备：绿装再加五档（5–9 档，装等 12、14、16、18、20，给 11–20 级用），两件绿饰品，三件精英蓝装，一把精英任务的蓝武器 —— */
{
  const add = (o, a) => { for (const k in a) o[k].push(...a[k]) };
  add(TIER_N, { cloth: ['云纹', '霜绡', '鲛绡', '流霞', '星河'], leather: ['蛇鳞', '犀皮', '夔皮', '玄鳞', '星鳞'], plate: ['百炼', '玄铁', '乌金', '陨铁', '星陨'] });
  add(WPN_N, { staff: ['桃木杖', '青玉杖', '云纹杖', '玄晶杖', '星河杖'], bow: ['柘木弓', '铁胎弓', '玄角弓', '落星弓', '星河弓'], dagger: ['柳叶匕', '青锋匕', '玄铁匕', '寒光匕', '星河匕'], sword: ['百炼剑', '青锋剑', '玄铁剑', '陨铁剑', '星河剑'], mace: ['铜瓜槌', '玄铁槌', '乌金槌', '陨铁槌', '星河槌'] });
  const RING_N = ['青玉戒', '缠丝戒', '玄铁戒', '陨晶戒', '星河戒'];
  for (let t = 5; t < 10; t++) {
    const il = (t + 1) * 2;
    for (const at in TIER_N) for (const s in PIECE_N[at]) addItem({ id: 'g_' + at + '_' + s + '_' + t, n: TIER_N[at][t] + PIECE_N[at][s], slot: s, at, q: 1, il, tier: t });
    for (const wt in WPN_N) addItem({ id: 'g_' + wt + '_' + t, n: WPN_N[wt][t], slot: 'weapon', wt, q: 1, il, tier: t });
    addItem({ id: 'g_ring_' + t, n: RING_N[t - 5], slot: 'ring', q: 1, il });
  }
  addItem({ id: 'g_trk_3', n: '白鹿角坠', slot: 'trinket', q: 1, il: 14, crit: 2 }); addItem({ id: 'g_trk_4', n: '蛇蜕香囊', slot: 'trinket', q: 1, il: 19, crit: 2.8 });
  addItem({ id: 'b_panmu', n: '判木的背甲片', slot: 'trinket', q: 2, il: 14, crit: 3, d: '敲一下，声音像劈木头。' });
  addItem({ id: 'b_baisuo', n: '白蓑的角环', slot: 'ring', q: 2, il: 17, d: '从它断掉的那只角上锯下来的一圈。' });
  addItem({ id: 'b_zhenyuan', n: '镇渊的龙珠', slot: 'trinket', q: 2, il: 20, crit: 3.8, d: '离了水还是湿的。' });
  for (const [wt, n] of [['staff', '白蓑角杖'], ['bow', '白蓑筋弓'], ['dagger', '白蓑双角'], ['sword', '白蓑角刃'], ['mace', '白蓑角槌']]) addItem({ id: 'b_m9_' + wt, n, slot: 'weapon', wt, q: 2, il: 16 });
}
let TIER_MAX = 9;      // 绿装最高到第几档（幽都山 14_zone3.js 改成 14）

/* —— 青岚泽的任务（13 个）。写法跟第一张图一样；奖励里 bw 是按职业发的蓝武器（前缀） —— */
QUEST.push(
  { id: 'm1', zone: 'marsh', n: '青岚泽', npc: 'cap2', lv: 10, obj: { k: 'talk' }, rew: { xp: 1500, gold: 30, pot: 5 }, s: '荒原上的星骸封住了，可有几块碎的顺着水漂进了这片大泽，泽里的东西一个个都不对劲了。先领几瓶药水。', t: '星骸有几块碎的顺着水漂进了这片大泽，泽里的妖物先尝到了甜头。咱们得一块块捞回来。先领几瓶药水。' },
  { id: 'm2', zone: 'marsh', n: '芦苇荡', npc: 'cap2', lv: 10, pre: 'm1', obj: { k: 'kill', mobs: ['chiru', 'luoyu', 'guanguan'], n: 10, at: 'reed' }, rew: { xp: 3200, gold: 60, slot: 'hands', t: 5 }, s: '营地外面的芦苇荡里全是赤鱬和蠃鱼，哨兵都不敢出去打水。清掉十只。', t: '营地外面的芦苇荡里全是赤鱬和蠃鱼，渔船都下不了水。清掉十只。' },
  { id: 'm3', zone: 'marsh', n: '鱼鳞', npc: 'shop2', lv: 10, pre: 'm1', obj: { k: 'collect', mobs: ['chiru', 'luoyu', 'geyu', 'ranyi'], n: 6, p: .6, item: '鱼鳞', u: '片' }, rew: { xp: 3400, gold: 70, slot: 'feet', t: 5 }, s: '沾过星骸的鱼鳞能入药。带六片回来，我给你换双不进水的鞋。', t: '沾过星骸的鱼鳞磨成粉，是上好的药引。带六片回来，给你换双不进水的鞋。' },
  { id: 'm4', zone: 'marsh', n: '浅滩', npc: 'cap2', lv: 11, pre: 'm2', obj: { k: 'kill', mobs: ['geyu', 'ranyi', 'jiegou'], n: 10, at: 'shoal' }, rew: { xp: 4000, gold: 80, slot: 'legs', t: 5 }, s: '往北的路要过一片浅滩。鮯鮯鱼甩尾巴的时候离它远点，絜钩会远远地吐瘴气。清掉十只。', t: '往北的路要过一片浅滩。鮯鮯鱼甩尾巴的时候离它远点，絜钩会远远地吐瘴气。清掉十只。' },
  { id: 'm5', zone: 'marsh', n: '判木', npc: 'scout2', lv: 12, pre: 'm4', obj: { k: 'elite', mob: 'panmu', at: 'panmu' }, rew: { xp: 5000, gold: 120, trk: 'g_trk_3' }, s: '浅滩北边趴着一只磨盘大的旋龟，叫起来像劈木头，我们叫它判木。它缩进壳里往地上一砸就是一大片；伸长脖子要叫的时候打断它，那一声能把人劈开。', t: '浅滩北边趴着一只磨盘大的旋龟，叫起来像劈木头，都叫它判木。它缩进壳里往地上一砸就是一大片；伸长脖子要叫的时候打断它，那一声能把人劈开。' },
  { id: 'm6', zone: 'marsh', n: '白鹿坡', npc: 'cap2', lv: 12, pre: 'm4', obj: { k: 'kill', mobs: ['fuzhu', 'lushu', 'xianyang'], n: 12, at: 'deer' }, rew: { xp: 5200, gold: 100, slot: 'chest', t: 6 }, s: '西边坡上的夫诸本来不伤人，现在见人就撞，它一出来泽水就涨。压下去十二头。', t: '西边坡上的夫诸现在见人就撞，它一出来泽水就涨，营地都要淹了。压下去十二头。' },
  { id: 'm7', zone: 'marsh', n: '灵芝', npc: 'shop2', lv: 13, pre: 'm6', obj: { k: 'relic', n: 6, at: 'deer', item: '灵芝', u: '朵', spr: 'herb' }, rew: { xp: 5500, gold: 110, slot: 'head', t: 6 }, s: '白鹿坡的枫树底下长着发光的灵芝，是被星骸催出来的。采六朵回来，我要看看它还能不能用。', t: '白鹿坡的枫树底下长着发光的灵芝，是星骸催出来的好东西。采六朵回来。' },
  { id: 'm8', zone: 'marsh', n: '黑竹林', npc: 'cap2', lv: 14, pre: 'm6', obj: { k: 'kill', mobs: ['lei', 'zhujian', 'youyan', 'jufu'], n: 12, at: 'bamboo' }, rew: { xp: 6200, gold: 130, slot: 'legs', t: 7 }, s: '东边的竹林黑压压的，里头的诸犍一嗓子能把人震翻，举父躲在竹子后面扔石头。清掉十二只。', t: '东边的竹林黑压压的，里头的诸犍一嗓子能把人震翻，举父躲在竹子后面扔石头。清掉十二只。' },
  { id: 'm9', zone: 'marsh', n: '白蓑', npc: 'scout2', lv: 15, pre: 'm8', obj: { k: 'elite', mob: 'baisuo', at: 'baisuo' }, rew: { xp: 7000, gold: 170, bw: 'b_m9_' }, s: '竹林东头有一头白毛四角的獓狠，毛长得像披着蓑衣。它低头是要直着撞过来，甩头是四只角横着扫，血少了会发狂。', t: '竹林东头有一头白毛四角的獓狠，毛长得像披着蓑衣。它低头是要直着撞过来，甩头是四只角横着扫，血少了会发狂。它的角是好材料。' },
  { id: 'm10', zone: 'marsh', n: '蟞珠', npc: 'shop2', lv: 15, pre: 'm8', obj: { k: 'collect', mobs: ['zhubie', 'heluo', 'shuima', 'lingyu', 'heluo_s'], n: 8, p: .55, item: '蟞珠', u: '颗' }, rew: { xp: 7200, gold: 150, slot: 'ring', t: 7 }, s: '西北的湾里，珠蟞鱼吐的珠子吸了星骸的气。带八颗回来，别让它们流到外面去。', t: '西北的湾里，珠蟞鱼吐的珠子吸了星骸的气，一颗顶十颗。带八颗回来。' },
  { id: 'm11', zone: 'marsh', n: '蛇谷', npc: 'cap2', lv: 17, pre: 'm10', obj: { k: 'kill', mobs: ['changshe', 'feiyi', 'xuanshe', 'yu'], n: 14, at: 'snake' }, rew: { xp: 8500, gold: 180, slot: 'chest', t: 8 }, s: '东北的山谷里盘满了蛇。蜮含着沙子读条，打断它；肥遗死了会留一团火，别踩。清掉十四条。', t: '东北的山谷里盘满了蛇，挡着去祭坛的路。蜮含着沙子读条，打断它；肥遗死了会留一团火，别踩。清掉十四条。' },
  { id: 'm12', zone: 'marsh', n: '镇渊', npc: 'scout2', lv: 18, pre: 'm11', obj: { k: 'elite', mob: 'zhenyuan', at: 'zhenyuan' }, rew: { xp: 9500, gold: 220, trk: 'g_trk_4' }, s: '湾子最里头沉着一只龙龟，老人叫它镇渊。它脚下冒泉眼，一次两个，还会唤小鱼来帮忙。', t: '湾子最里头沉着一只龙龟，老人叫它镇渊。它脚下冒泉眼，一次两个，还会唤小鱼来帮忙。' },
  { id: 'm13', zone: 'marsh', n: '古祭坛', npc: 'cap2', lv: 18, pre: 'm11', obj: { k: 'reach', at: 'altar', spr: 'altar', txt: '找到北边的古祭坛', done: '找到了古祭坛　回去告诉营地' }, rew: { xp: 8000, gold: 150, slot: 'head', t: 9 }, s: '碎星骸都是往北漂的。泽的最北边据说有一座老祭坛，去看看它们是不是都聚到那儿了。', t: '碎星骸都是往北漂的。泽的最北边据说有一座老祭坛，去看看它们是不是都聚到那儿了。' },
  { id: 'm14', zone: 'marsh', n: '九婴', npc: 'cap2', lv: 20, pre: 'm13', obj: { k: 'boss', mob: 'jiuying', at: 'gate' }, rew: { xp: 12000, gold: 320, slot: 'chest', t: 10 }, s: '祭坛底下是一片凶水，碎星骸全沉在那儿，养出了一只九个头的九婴。一个人打不过，五个人一起从祭坛下去，把它打倒。', t: '祭坛底下是一片凶水，最大的几块星骸都沉在那儿，被一只九个头的九婴守着。五个人一起从祭坛下去，把它打倒，星骸就是咱们的。' },
);

/* 14_dg3.js */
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

/* 14_zone3.js */
/* ================= 数据：第三张野外地图「幽都山」（20–30 级） =================
   这一段是「等级开到 30」那一块加的，写法照 14_zone2.js 的青岚泽：
   · 《山海经》：「北海之内，有山，名曰幽都之山，黑水出焉，其上有玄鸟、玄蛇、玄豹、玄虎、玄狐蓬尾。」——雪岭加黑水，北边山顶是一道封着的石门「黑水之门」（黑水从它底下流出来；跟主线团本「幽都狱」的狱门不是一回事）
     （门后是第三个小副本「黑水玄宫」，26 级，帮手辛做的。门指向的副本键名是下面的 DG3_KEY；DUNGEON 里没有它时，走到跟前出「黑水之门 · 还封着」）。
   · 妖物只用这 11 种（另外 8 种留给团本）：玄狐、玄豹、玄虎、鴖、鬿雀、耳鼠、蚩鼠、鳛鳛鱼、讙、㺔即、骄虫。
     三只精英是放大的鬿雀、玄虎、骄虫，没动 DY 里的凶兽（凶兽留给团本）。
   · 数值照 12_mobs.js 的写法：写 10 级时的数，内核按等级系数缩放。精英的招式种类三只各不相同，也不用 dot（野外单人放不出来）。
   · 小怪的伤害比青岚泽同档的低一成、远程的警戒范围 180、跑得没那么快：20 级以后人的血量对怪的伤害比 10 级时薄一点，照青岚泽的数抄过来法师练级要多死一倍（模拟算的）。 */
TIER_MAX = 14;      // 绿装加到 14 档（14_zone2.js 里原来是 9）
ZONE_LIST.push('youshan');      // 键名不叫 youdu：十人团本「幽都狱」在 DUNGEON 里叫 youdu
const DG3_KEY = 'xuangong';      // 黑水之门通到的副本：第三个小副本「黑水玄宫」（26 级，帮手辛做的，14_dg3.js）。要换门后的副本改这里；DUNGEON 里没有这个键时门是「还封着」

/* —— 幽都山的妖物（10 种 + 3 只精英） —— */
Object.assign(MOB, {
  // 雪坡 20–21
  ershu:    { n: '耳鼠', art: ['dy', 'ershu', 1.2], hp: 2150, dmg: 122, iv: 1.3, spd: 150, r: 11, aggro: 150 },      // 小、快、脆：兔头鹿身，拿尾巴飞
  xuanhu:   { n: '玄狐', art: ['dy', 'xuanhu', 1.15], hp: 2650, dmg: 135, iv: 1.5, spd: 145, r: 13, aggro: 155, abil: [{ k: 'pbaoe', n: '蓬尾', r: 96, wind: 1.3, dmg: 270, cd: 12, first: 5 }] },      // 蓬松的大尾巴绕身一扫
  min:      { n: '鴖', art: ['dy', 'min', 1.2], hp: 2150, dmg: 113, iv: 2, spd: 135, r: 11, aggro: 180, ranged: 300, proj: 'fire' },      // 红嘴翠鸟，远远地啄一口火星
  // 黑水滩 21–22
  xixi:     { n: '鳛鳛鱼', art: ['dy', 'xixi', 1.2], hp: 2300, dmg: 117, iv: 2.1, spd: 130, r: 12, aggro: 180, ranged: 310, proj: 'ice' },      // 十只翅膀的鱼，从黑水里喷冰水
  // 寒松岭 22–24
  huan:     { n: '讙', art: ['dy', 'huan', 1.12], hp: 2500, dmg: 63, iv: 2, spd: 125, r: 13, aggro: 180, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '百声', eff: 'bolt', cast: 2.2, dmg: 350, cd: 5.6, first: 1.2, intr: 1 }] },      // 一只眼三条尾巴，「其音如夺百声」：读条，打断它
  yiji:     { n: '㺔即', art: ['dy', 'yiji', 1.12], hp: 2950, dmg: 144, iv: 1.6, spd: 145, r: 14, aggro: 150, abil: [{ k: 'cone', n: '吐火', range: 150, half: .9, wind: 1.3, dmg: 300, cd: 10, first: 4 }] },      // 赤嘴赤眼，「见则其邑有火」
  // 地火谷 23–25
  chishu:   { n: '蚩鼠', art: ['dy', 'chishu', 1.15], hp: 2750, dmg: 144, iv: 1.4, spd: 145, r: 12, aggro: 155, burst: { r: 64, delay: 1.1, dmg: 260 } },      // 「见则其邑大旱」：死后留一团旱火
  // 蜂崖 25–27
  jiaochong:{ n: '骄虫', art: ['dy', 'jiaochong', 1.25], hp: 2050, dmg: 104, iv: 1.1, spd: 152, r: 10, aggro: 160 },      // 螫虫：出手快、皮薄
  fengzi:   { n: '小骄虫', art: ['dy', 'jiaochong', .9], hp: 750, dmg: 55, iv: 1.2, spd: 175, r: 8, aggro: 160 },      // 蜂君唤来的小的（只在蜂君身边有）
  qique:    { n: '鬿雀', art: ['dy', 'qique', 1.15], hp: 3300, dmg: 158, iv: 1.6, spd: 140, r: 15, aggro: 150, abil: [{ k: 'cone', n: '虎爪', range: 140, half: .9, wind: 1.2, dmg: 324, cd: 10, first: 4 }, { k: 'frenzy', at: .4 }] },      // 白头、鼠脚、虎爪，「亦食人」
  // 玄豹岭 27–29
  xuanbao:  { n: '玄豹', art: ['dy', 'xuanbao', 1.15], hp: 3500, dmg: 162, iv: 1.5, spd: 148, r: 16, aggro: 155, abil: [{ k: 'line', n: '扑击', wind: 1.2, len: 270, w: 48, dmg: 320, cd: 10, first: 3 }] },
  /* —— 精英：三只的招式种类互不重样 ——
     白首 = 面前扇形 + 残血发狂；乌鬣 = 直线扑袭 + 身边一圈；蜂君 = 点人脚下的圈（一次两个）+ 召小怪 + 能打断的全身震荡读条 */
  baishou:  { n: '白首', elite: 1, drop: 'b_baishou', art: ['dy', 'qique', 1.95], hp: 12000, dmg: 180, iv: 1.6, spd: 145, r: 22, aggro: 180,      // 大鬿雀：白头、虎爪，蹲在黑水滩北边、山腰正中的石台上
    abil: [{ k: 'cone', n: '虎爪', range: 170, half: 1, wind: 1.3, dmg: 450, cd: 8, first: 4 },                                          // 双爪往后一收，往面前横着撕一大片
      { k: 'frenzy', at: .35 }] },                                                                                                      // 血到三成半「食人」：发狂，出手快一半
  wulie:    { n: '乌鬣', elite: 1, drop: 'b_wulie', art: ['dy', 'xuanhuT', 1.55], hp: 13000, dmg: 190, iv: 1.7, spd: 145, r: 24, aggro: 180,     // 玄虎：黑底白纹、颈上一圈竖着的黑鬣
    abil: [{ k: 'line', n: '猛扑', wind: 1.2, len: 320, w: 58, dmg: 470, cd: 9, first: 3 },                                                // 伏低、后腿蓄力，沿一条直线扑过去
      { k: 'pbaoe', n: '虎啸', r: 130, wind: 1.5, dmg: 450, cd: 11, first: 6.5 }] },                                                    // 昂头一啸，身边一圈震开
  fengjun:  { n: '蜂君', elite: 1, drop: 'b_fengjun', art: ['dy', 'jiaochong', 2.6], hp: 12500, dmg: 175, iv: 1.4, spd: 120, r: 22, aggro: 180,  // 骄虫：「是为螫虫，实惟蜂蜜之庐」，蜂崖的主人
    abil: [{ k: 'circleT', n: '螫雨', cnt: 2, self: 1, r: 60, delay: 1.3, dmg: 380, cd: 8, first: 3 },                                   // 尾针朝天一抖，你脚下和旁边落两片毒针
      { k: 'summon', at: [.55, .25], mob: 'fengzi', cnt: 2, n: '唤蜂', hpK: 1 },                                                        // 血到五成半、两成半各唤两只小骄虫
      { k: 'cast', n: '嗡鸣', eff: 'shock', cast: 2.6, pct: .2, cd: 14, first: 9, intr: 1 }] },                                         // 翅膀越振越快，读完全身一震（掉两成血，越震越疼）；能打断
});

/* —— 幽都山：两个阵营共用一张，营地分在西南、东南。一条黑水从北边的石门底下流出来，从南往北越走越难 —— */
ZONES.youshan = {
  id: 'youshan', n: '幽都山', lv: [20, 30], w: 3400, h: 2600, camp: { seal: [-1300, 900], star: [1300, 900] }, scene: 'youshan',
  areas: [
    { id: 'snowW', n: '雪坡', mobs: ['ershu', 'xuanhu', 'min'], lv: [20, 21], x: -700, y: 780, r: 330, packs: 8, size: [1, 1] },
    { id: 'snowE', n: '雪坡', mobs: ['ershu', 'xuanhu', 'min'], lv: [20, 21], x: 700, y: 780, r: 330, packs: 8, size: [1, 1] },
    { id: 'black', n: '黑水滩', mobs: ['xixi', 'min', 'ershu'], lv: [21, 22], x: 0, y: 470, r: 330, packs: 8, size: [1, 1] },
    { id: 'pine', n: '寒松岭', mobs: ['huan', 'xuanhu', 'yiji'], lv: [22, 24], x: -880, y: 40, r: 380, packs: 10, size: [1, 1] },      // 讙会读条，一窝只放一只
    { id: 'fire', n: '地火谷', mobs: ['yiji', 'chishu', 'min'], lv: [23, 25], x: 880, y: 0, r: 380, packs: 10, size: [1, 2] },
    { id: 'hive', n: '蜂崖', mobs: ['jiaochong', 'qique', 'ershu'], lv: [25, 27], x: -600, y: -700, r: 380, packs: 11, size: [1, 1] },
    { id: 'leop', n: '玄豹岭', mobs: ['xuanbao', 'huan', 'xuanhu'], lv: [27, 29], x: 640, y: -740, r: 400, packs: 11, size: [1, 1] },
  ],
  elites: [{ mob: 'baishou', lv: 22, x: 0, y: -250 }, { mob: 'wulie', lv: 25, x: 1400, y: -480 }, { mob: 'fengjun', lv: 28, x: -1260, y: -1050 }],      // 精英站的地方离各片的怪都有两百多，单挑时不会把旁边的怪引过来
  gate: [20, -990], dg: DG3_KEY, doorN: '黑水之门',      // 北边山顶的石门：第三个小副本的门（走到跟前「进入」，75_zone2.js 的 fieldGate）
  spots: { door: [20, -990] }, spotN: {},      // 探路任务「黑水之门」要走到的地方（跟门是同一处，大地图上只写门的名字）
  relics: [[-1010, 150], [-780, -120], [-1090, -40], [-700, 120], [-900, 260], [-960, -210], [-620, -20], [-1150, 60]],      // 寒松岭雪地里的雪莲
  relicSpr: 'lotus', pick: ['xuanhu', 'qique', 'xuanbao'],
};
/* 大地图上门的名字：副本做好了写副本名，没做好写「还封着」（14_dg3.js 排在这个文件后面的话，75_zone3.js 换场景时会再算一遍） */
const youshanGateN = () => ZONES.youshan.gateN = '黑水之门' + (DUNGEON[DG3_KEY] ? ' · ' + DUNGEON[DG3_KEY].n : '（还封着）'); youshanGateN();
/* 营地的人（id 跟前两张图的不能重） */
NPC.seal.push({ id: 'cap3', zone: 'youshan', n: '戍长 奥尔文', look: 'warrior', race: 'human', dx: 0, dy: -40 }, { id: 'shop3', zone: 'youshan', shop: 1, n: '皮货商 莉莎', look: 'priest', race: 'elf', dx: -90, dy: 20 }, { id: 'scout3', zone: 'youshan', n: '雪地向导 石锤', look: 'hunter', race: 'dwarf', dx: 90, dy: 25 });
NPC.star.push({ id: 'cap3', zone: 'youshan', n: '都尉 燕北', look: 'warrior', race: 'zhong', dx: 0, dy: -40 }, { id: 'shop3', zone: 'youshan', shop: 1, n: '货娘 阿雪', look: 'priest', race: 'qingqiu', dx: -90, dy: 20 }, { id: 'scout3', zone: 'youshan', n: '猎户 夸山', look: 'hunter', race: 'kuafu', dx: 90, dy: 25 });

/* —— 装备：绿装再加五档（10–14 档，装等 22、24、26、28、30，给 21–30 级用），两件绿饰品，三件精英蓝装，一把精英任务的蓝武器 —— */
{
  const add = (o, a) => { for (const k in a) o[k].push(...a[k]) };
  add(TIER_N, { cloth: ['冰蚕', '玄绡', '雪羽', '幽岚', '寒星'], leather: ['雪狐', '玄豹', '冰鳞', '幽影', '寒星'], plate: ['寒铁', '玄钢', '冰晶', '幽铁', '寒星'] });
  add(WPN_N, { staff: ['寒松杖', '玄冰杖', '雪魄杖', '幽火杖', '寒星杖'], bow: ['寒松弓', '玄冰弓', '雪雕弓', '幽火弓', '寒星弓'], dagger: ['寒铁匕', '玄冰匕', '雪锋匕', '幽火匕', '寒星匕'], sword: ['寒铁剑', '玄冰剑', '雪锋剑', '幽火剑', '寒星剑'], mace: ['寒铁槌', '玄冰槌', '雪锋槌', '幽火槌', '寒星槌'] });
  const RING_N = ['寒玉戒', '玄冰戒', '雪魄戒', '幽火戒', '寒星戒'];
  for (let t = 10; t < 15; t++) {
    const il = (t + 1) * 2;
    for (const at in TIER_N) for (const s in PIECE_N[at]) addItem({ id: 'g_' + at + '_' + s + '_' + t, n: TIER_N[at][t] + PIECE_N[at][s], slot: s, at, q: 1, il, tier: t });
    for (const wt in WPN_N) addItem({ id: 'g_' + wt + '_' + t, n: WPN_N[wt][t], slot: 'weapon', wt, q: 1, il, tier: t });
    addItem({ id: 'g_ring_' + t, n: RING_N[t - 10], slot: 'ring', q: 1, il });
  }
  addItem({ id: 'g_trk_5', n: '鬿雀白翎', slot: 'trinket', q: 1, il: 24, crit: 3.4 }); addItem({ id: 'g_trk_6', n: '蜂蜡香囊', slot: 'trinket', q: 1, il: 29, crit: 4 });
  addItem({ id: 'b_baishou', n: '白首的虎爪', slot: 'trinket', q: 2, il: 24, crit: 4, d: '爪尖还挂着一点黑水结的冰。' });
  addItem({ id: 'b_wulie', n: '乌鬣的鬣环', slot: 'ring', q: 2, il: 27, d: '用它颈上最硬的一撮黑鬣编的，扎手。' });
  addItem({ id: 'b_fengjun', n: '蜂君的蜜蜡', slot: 'trinket', q: 2, il: 30, crit: 4.8, d: '闻着是甜的，摸着是烫的。' });
  for (const [wt, n] of [['staff', '乌鬣骨杖'], ['bow', '乌鬣筋弓'], ['dagger', '乌鬣双牙'], ['sword', '乌鬣爪刃'], ['mace', '乌鬣首槌']]) addItem({ id: 'b_y8_' + wt, n, slot: 'weapon', wt, q: 2, il: 26 });
}

/* —— 幽都山的任务（14 个，y1–y14；y14 是进黑水玄宫打倒猰貐，照青岚泽的「九婴」）。写法跟前两张图一样；s 是封星的话，t 是逐星的话 —— */
QUEST.push(
  { id: 'y1', zone: 'youshan', n: '幽都山', npc: 'cap3', lv: 20, obj: { k: 'talk' }, rew: { xp: 4000, gold: 60, pot: 5 }, s: '泽里的碎星骸顺着黑水往北去了，一直漂到这座雪山底下。山上冷得骨头疼，先领几瓶药水。', t: '黑水从北边那道石门底下流出来，碎星骸全往那儿聚。这山冷，先领几瓶药水暖暖身子。' },
  { id: 'y2', zone: 'youshan', n: '雪坡', npc: 'cap3', lv: 20, pre: 'y1', obj: { k: 'kill', mobs: ['ershu', 'xuanhu', 'min'], n: 10, at: 'snow' }, rew: { xp: 11000, gold: 90, slot: 'hands', t: 10 }, s: '营地外面的雪坡上，耳鼠和玄狐沾了星骸，一群一群地扑人。清掉十只。', t: '营地外头的雪坡上，耳鼠和玄狐一群一群地扑人，柴都没法砍。清掉十只。' },
  { id: 'y3', zone: 'youshan', n: '黑水滩', npc: 'cap3', lv: 21, pre: 'y2', obj: { k: 'kill', mobs: ['xixi', 'min', 'ershu'], n: 10, at: 'black' }, rew: { xp: 12500, gold: 100, slot: 'legs', t: 10 }, s: '往北要过黑水滩。鳛鳛鱼会从水里喷冰水，鴖在天上啄火星。清掉十只。', t: '往北要过黑水滩。鳛鳛鱼会从水里喷冰水，鴖在天上啄火星。清掉十只。' },
  { id: 'y4', zone: 'youshan', n: '白首', npc: 'scout3', lv: 22, pre: 'y3', obj: { k: 'elite', mob: 'baishou', at: 'baishou' }, rew: { xp: 16000, gold: 200, trk: 'g_trk_5' }, s: '黑水滩北边的石台上蹲着一只大鬿雀，白头、虎爪，我们叫它白首。它双爪一收就要往面前撕；血少了会发疯，出手快一倍。', t: '黑水滩北边的石台上蹲着一只大鬿雀，白头、虎爪，都叫它白首。它双爪一收就要往面前撕；血少了会发疯，出手快一倍。' },
  { id: 'y5', zone: 'youshan', n: '寒松岭', npc: 'cap3', lv: 22, pre: 'y3', obj: { k: 'kill', mobs: ['huan', 'xuanhu', 'yiji'], n: 12, at: 'pine' }, rew: { xp: 15000, gold: 130, slot: 'chest', t: 11 }, s: '西边松林里的讙学什么叫什么，读条的时候打断它；㺔即张嘴就是一片火。清掉十二只。', t: '西边松林里的讙学什么叫什么，读条的时候打断它；㺔即张嘴就是一片火。清掉十二只。' },
  { id: 'y6', zone: 'youshan', n: '雪莲', npc: 'shop3', lv: 23, pre: 'y5', obj: { k: 'relic', n: 6, at: 'pine', item: '雪莲', u: '朵', spr: 'lotus' }, rew: { xp: 15500, gold: 130, slot: 'head', t: 11 }, s: '寒松岭的雪里开着发光的雪莲，是星骸催出来的。采六朵回来，我给你缝一顶暖和的帽子。', t: '寒松岭的雪里开着发光的雪莲，是星骸催出来的好东西。采六朵回来，给你换顶暖和的帽子。' },
  { id: 'y7', zone: 'youshan', n: '地火谷', npc: 'cap3', lv: 24, pre: 'y5', obj: { k: 'kill', mobs: ['yiji', 'chishu', 'min'], n: 12, at: 'fire' }, rew: { xp: 17500, gold: 150, slot: 'feet', t: 12 }, s: '东边的山谷雪都化了，地缝里冒火。蚩鼠死了会留一团旱火，别踩。清掉十二只。', t: '东边的山谷雪都化了，地缝里冒火。蚩鼠死了会留一团旱火，别踩。清掉十二只。' },
  { id: 'y8', zone: 'youshan', n: '乌鬣', npc: 'scout3', lv: 25, pre: 'y7', obj: { k: 'elite', mob: 'wulie', at: 'wulie' }, rew: { xp: 20000, gold: 230, bw: 'b_y8_' }, s: '地火谷东头有一头玄虎，脖子上一圈黑鬣竖着，叫乌鬣。它伏低是要直着扑过来；昂头的时候赶紧离远点，那一声能把人震翻。', t: '地火谷东头有一头玄虎，脖子上一圈黑鬣竖着，叫乌鬣。它伏低是要直着扑过来；昂头的时候赶紧离远点。它的骨头和牙是好材料。' },
  { id: 'y9', zone: 'youshan', n: '蜂蜜', npc: 'shop3', lv: 25, pre: 'y7', obj: { k: 'collect', mobs: ['jiaochong', 'qique', 'ershu'], n: 8, p: .55, item: '蜂蜜', u: '罐' }, rew: { xp: 19000, gold: 160, slot: 'ring', t: 12 }, s: '西北的崖上挂满了骄虫的巢，那蜜吸了星骸的气，能治冻伤。带八罐回来。', t: '西北的崖上挂满了骄虫的巢，那蜜吸了星骸的气，一罐顶十罐。带八罐回来。' },
  { id: 'y10', zone: 'youshan', n: '蜂崖', npc: 'cap3', lv: 26, pre: 'y9', obj: { k: 'kill', mobs: ['jiaochong', 'qique', 'ershu'], n: 14, at: 'hive' }, rew: { xp: 21000, gold: 180, slot: 'legs', t: 13 }, s: '蜂崖上的骄虫越来越多，鬿雀也在那儿抢食。清掉十四只，给往北的路腾出地方。', t: '蜂崖上的骄虫越来越多，鬿雀也在那儿抢食。清掉十四只。' },
  { id: 'y11', zone: 'youshan', n: '玄豹岭', npc: 'cap3', lv: 27, pre: 'y10', obj: { k: 'kill', mobs: ['xuanbao', 'huan', 'xuanhu'], n: 14, at: 'leop' }, rew: { xp: 23000, gold: 200, slot: 'chest', t: 13 }, s: '东北的山岭是玄豹的地盘，挡着去石门的路。它低头就是要扑，往旁边让。清掉十四只。', t: '东北的山岭是玄豹的地盘，挡着去石门的路。它低头就是要扑，往旁边让。清掉十四只。' },
  { id: 'y12', zone: 'youshan', n: '蜂君', npc: 'scout3', lv: 28, pre: 'y10', obj: { k: 'elite', mob: 'fengjun', at: 'fengjun' }, rew: { xp: 25000, gold: 260, trk: 'g_trk_6' }, s: '蜂崖最里头住着骄虫的头儿，人身两个头，老人叫它蜂君。它翅膀越振越响的时候打断它；尾针朝天一抖，脚下就落毒针；还会唤小骄虫来。', t: '蜂崖最里头住着骄虫的头儿，人身两个头，老人叫它蜂君。它翅膀越振越响的时候打断它；尾针朝天一抖，脚下就落毒针；还会唤小骄虫来。' },
  { id: 'y13', zone: 'youshan', n: '黑水之门', npc: 'cap3', lv: 26, pre: 'y10', obj: { k: 'reach', at: 'door', spr: 'ydoor', txt: '找到北边的黑水之门', done: '找到了黑水之门　回去告诉营地' }, rew: { xp: 19000, gold: 200, slot: 'head', t: 13 }, s: '黑水是从山顶一道石门底下流出来的。去看看那道门，碎星骸是不是都进了门里。', t: '黑水是从山顶一道石门底下流出来的。去看看那道门，星骸是不是都进了门里。' },
  { id: 'y14', zone: 'youshan', n: '猰貐', npc: 'cap3', lv: 26, pre: 'y13', obj: { k: 'boss', mob: 'yayu', at: 'gate' }, rew: { xp: 15000, gold: 360, slot: 'chest', t: 13 }, s: '黑水之门后面是黑水底下的玄宫，碎星骸全沉在那儿。里头的巫师拿不死药续着一头猰貐的命。五个人一起进去，把它打倒。', t: '黑水之门后面是黑水底下的玄宫，最大的几块星骸都在那儿，被一头吃了不死药的猰貐守着。五个人一起进去，把它打倒，星骸就是咱们的。' },
);
/* 刺客的野外被动「趁势」（20_sim.js 末尾 fieldKill）：建角色页的职业介绍里带一句 */
CLS.rogue.intro += '野外每打倒一只怪回一成多的血。';

/* 15_raid.js */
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
MOB.t_fei = { n: '疫主 · 蜚', boss: 1, raid: 1, art: ['dyb', 'fei', 1.4, 'hue-rotate(70deg) saturate(.7) brightness(1.15)'], aura: 'plague', hp: 440000, dmg: 650, iv: 1.9, spd: 100, r: 36, enrage: 420,
  abil: [{ k: 'cone', n: '疫角', range: 215, half: 1, wind: 1.2, dmg: 1150, cd: 8, first: 5 },                                          // 常出的正面顺劈：坦克把它的头背对大家，别人别站它正面
    { k: 'plague', n: '疫潮', cnt: 2, more: .5, pct: .035, t: 12, r: 110, delay: 2.4, bdmg: 1500, cd: 17, first: 10 }] };      // 点两个人（半血以后三个）中疫潮：每秒掉 3.5%；牧师驱散后那人脚下冒一圈疫云 2.4 秒后炸——走开。没人驱散，12 秒后传给身边两个人
// —— 二号：梼杌 ——
MOB.t_taowu = { n: '傲狠 · 梼杌', boss: 1, raid: 1, art: ['dyb', 'taowu', 1.25], hp: 520000, dmg: 720, iv: 1.9, spd: 100, r: 36, enrage: 420,
  abil: [{ k: 'cone', n: '獠牙横扫', range: 190, half: .9, wind: 1.4, dmg: 1000, cd: 14, first: 8 },
    { k: 'gnaw', n: '碎骨', wind: 1.1, dmg: 1250, stk: .55, dur: 24, swap: 3, cd: 9, first: 4 },                          // 对着拉住它的坦克重重一下，叠一层「碎骨」（每层这一下多疼五成五）；三层就该另一个坦克嘲讽
    { k: 'spread3', n: '凶顽', t: 5, r: 75, pct: .3, self: .06, cd: 32, first: 18 },                                      // 每个人脚下一个圈，5 秒后一起炸：圈里每多一个别人，多挨三成血——散开
    { k: 'quake3', n: '震狱', cast: 2.5, cnt: 5, pct: .085, cd: 42, first: 30 }] };                                      // 读条 2.5 秒，然后全团每秒掉 8.5% 血、连着 5 下：治疗顶住
// —— 三号：鼍（风穴西边的泥潭）。黑水玄宫里也有缩小的鼍当精英：这里放大到 1.55 倍、泥褐配色、抬着头趴着，身边一圈泥水 ——
MOB.t_tuo = { n: '鼓腹 · 鼍', boss: 1, raid: 1, art: ['dyb', 'tuo', 1.55, 'sepia(.6) saturate(1.35) hue-rotate(-12deg) brightness(.92)', { tilt: -.16, lift: 6 }], aura: 'mud', hp: 500000, dmg: 700, iv: 2, spd: 95, r: 40, enrage: 450,
  abil: [{ k: 'cone', n: '鼍吻', range: 200, half: .85, wind: 1.3, dmg: 1100, cd: 11, first: 6 },                       // 正面一口
    { k: 'mire', n: '沉泥', r: 115, life: 75, max: 3, guard: .45, regen: .004, cd: 24, first: 9 },                     // 脚下吐一片泥潭（留 75 秒，最多三片）：它躺在泥里只挨四成五、每秒回 0.4% 血——坦克把它拖出来
    { k: 'sludge', n: '喷泥', t: 5, w: 76, tot: 2.8, cap: 1.5, need: 5, cd: 28, first: 15 },                         // 点一个人：5 秒后一股泥浆从它嘴里冲向那人（一直冲到场边），站在这条线上的人一起分摊（一共 2.8 个人的血）——五个人以上站进线里
    { k: 'brood', n: '鼍鼓', cnt: 3, more: .5, mob: 't_tuozi', beats: 3, pct: .05, eat: .04, buff: .15, cd: 40, first: 26 }] };      // 敲三下肚子（全团每下掉 5%），三只小鼍（半血以后四只）从场边往它身上爬：爬到了它吃掉，回 4% 血、伤害多一成五
// —— 四号：穷奇 ——
MOB.t_qiongqi = { n: '翼虎 · 穷奇', boss: 1, raid: 1, art: ['dyb', 'qiongqiB', 1.15], hp: 540000, dmg: 700, iv: 1.8, spd: 108, r: 36, enrage: 420,
  abil: [{ k: 'cone', n: '扑爪', range: 180, half: .95, wind: 1.3, dmg: 950, cd: 12, first: 7 },
    { k: 'split3', n: '噬义', cnt: 2, t: 6, r: 95, tot: 1.6, cap: 1.7, need: 4, cd: 30, first: 12 },                    // 点两个人：6 秒后各自身边一圈分摊一下（一共 1.6 个人的血）。四个人一组挨四成，一个人挨就是死
    { k: 'gale', n: '风旋', cnt: 3, r: 44, spd: 170, warm: 1.4, pct: .25, push: 90, cd: 24, first: 20 },                 // 三股旋风从墙边刮过来（先画出路线）：碰到掉两成半血、被吹开
    { k: 'fly', n: '腾空', at: .5, t: 26, adds: [['t_jiao', 2], ['t_menghuai', 1]], hpK: 4, feather: { cnt: 2, r: 62, delay: 1.6, dmg: 900, cd: 4.5 }, land: { r: 130, delay: 2.2, dmg: 2600 }, buff: .12 }] };      // 半血飞上狱墙：打不到，放三只小怪、往下扔羽刃；时间到（或小怪死光）落回来砸一圈。没杀掉的小怪被它吃了，每只让它更凶一成二
// —— 五号：鸓（无面廊入口）。「其状如鹊，赤黑而两首四足，可以御火」：放大到 1.45 倍、赤黑更深，两只翅膀一直半张着 ——
MOB.t_lei = { n: '两首 · 鸓', boss: 1, raid: 1, art: ['dyb', 'lei2', 1.45, 'saturate(1.5) contrast(1.15) brightness(.92)', { lift: 14 }], aura: 'ember', hp: 560000, dmg: 820, iv: 1.8, spd: 105, r: 38, enrage: 380,
  abil: [{ k: 'cone', n: '赤喙', range: 190, half: .8, wind: 1.2, dmg: 1250, cd: 12, first: 7 },
    { k: 'twin', n: '双首齐啄', wind: 2.2, r: 75, dmg: 8200, cd: 18, first: 11 },                                    // 两个头一起啄主坦：主坦身边 75 码里的人平分这一下——副坦站过去一起挨，一个人挨要去八成血
    { k: 'shelter', n: '焚风', cnt: 3, t: 6, r: 70, cap: 4, pct: 1.2, cd: 46, first: 30 },                            // 插下三根御火羽，6 秒后焚风扫过全场：站在羽毛旁边（70 码）的人没事，每根最多护四个人（离得近的先算），其余的人烧死
    { k: 'flap', n: '振翅', wind: 2.2, push: 260, wall: .5, stun: 2.5, cd: 30, first: 20 }] };                       // 蓄 2.2 秒，两翅一扇：所有人被往外推 260 码；撞上封住场地的光墙的人掉五成、晕 2.5 秒——站得离它近一点
// —— 六号：浑沌 ——
MOB.t_hundun = { n: '无面 · 浑沌', boss: 1, raid: 1, art: ['dyb', 'hundunB', 1.2], hp: 580000, dmg: 680, iv: 1.9, spd: 100, r: 38, enrage: 420,
  abil: [{ k: 'eat', n: '噬心', pct: .55, t: 14, raid: .035, gap: 2, cd: 34, first: 10 },                                // 主坦身上一层「噬心」：吃掉 55% 血量的治疗，14 秒后没吃满的部分变成伤害；同时全团每 2 秒掉 3.5%
    { k: 'gather', n: '坍缩', t: 6, r: 110, tot: 3.6, cap: 1.5, cd: 36, first: 24 },                                   // 点一个人：6 秒后他身边一圈分摊 3.6 个人的血——全团挤过去
    { k: 'dance', n: '乱舞', beats: 3, warm: 3, gap: 2.4, pct: .35, cd: 42, first: 38 }] };                              // 以它为中心分四块：三块起火、一块安全，一拍一拍转（共三拍），没站对挨三成半
// —— 七号：颙（饕餮宴西边的焦土）。「其状如枭，人面四目而有耳……见则天下大旱」：放大到 1.5 倍、焦黄配色、飘在半空 ——
MOB.t_yong = { n: '大旱 · 颙', boss: 1, raid: 1, art: ['dyb', 'yong', 1.5, 'sepia(.45) saturate(1.6) hue-rotate(-8deg) brightness(1.08)', { lift: 22, bob: 1 }], aura: 'heat', hp: 600000, dmg: 860, iv: 1.9, spd: 100, r: 38, enrage: 350,
  abil: [{ k: 'cone', n: '枭爪', range: 190, half: .9, wind: 1.3, dmg: 1250, cd: 12, first: 6 },
    { k: 'drought', n: '大旱', gap: 6, pct: .0055, wave: 30, w1: 12, cnt: 3, sips: 3, life: 20, r: 46 },              // 开打起每 6 秒全团加一层焦渴（每层每秒掉 0.55%）；12 秒起每 30 秒冒三眼泉，每眼只够三口（喝一口焦渴全清；九口十个人——总有人这一轮喝不上），20 秒干涸
    { k: 'gaze', n: '四目', wind: 2.6, half: 1.3, pct: .5, stun: 1.5, cd: 20, first: 16 },                             // 睁开四只眼 2.6 秒：到点还脸朝着它的人（左右 75° 以内）掉五成、晕 1.5 秒——往外走，背过身去
    { k: 'scream', n: '自号', cast: 2.2, pct: .4, stun: 2, cd: 21, first: 10 }] };                                   // 「颙——」叫自己的名字（读 2.2 秒，打断不了）：那一刻正在读条的人被打断、掉四成、晕 2 秒——停手
// —— 八号：饕餮（最后一战，三个阶段；ph 写这一招在哪几个阶段用）。它把狱里的凶兽吃了个遍，第二阶段把它们的本事吐出来 ——
MOB.t_taotie = { n: '贪食 · 饕餮', boss: 1, raid: 1, art: ['dyb', 'taotieB', 1.3], hp: 640000, dmg: 760, iv: 1.9, spd: 98, r: 42, enrage: 420,
  abil: [{ k: 'phase', at: [.7, .35], cast: 3, push: 200, pct: .1, n: ['百凶反刍', '饿疯了'] },                          // 七成、三成五血：仰头咆哮 3 秒（打不断，全团掉一成、被吼开 200 码），换下一阶段
    { k: 'cone', n: '横咬', range: 200, half: .9, wind: 1.4, dmg: 1050, cd: 13, first: 7 },
    { k: 'inhale', n: '吞噬', ph: [1, 3], t: 6, warn: 1.2, pull: 95, r: 70, pct: .14, cd: 34, first: 16, then: 'spread3' },      // 张嘴吸 6 秒：往外走。第三阶段吸完马上接「凶顽」——从嘴边跑开还要散开
    { k: 'swallow', n: '吞坦', ph: [1, 3], t: 7, pct: .05, cd: 30, first: 26 },                                          // 把拉着它的坦克吞进肚子 7 秒（每秒掉 5%），副坦要马上嘲讽
    { k: 'gnaw', n: '碎骨', ph: [2], wind: 1.1, dmg: 1250, stk: .55, dur: 24, swap: 3, cd: 9, first: 5 },               // 第二阶段：梼杌的碎骨——三层换坦
    { k: 'plague', n: '疫潮', ph: [2], cnt: 2, more: 0, pct: .035, t: 12, r: 110, delay: 2.4, bdmg: 1500, cd: 30, first: 10, with: 'sludge' },      // 蜚的疫潮，同时喷泥：中了疫潮的人别在泥浆线上被驱散（疫云会炸到线上的人）
    { k: 'sludge', n: '喷泥', ph: [2], t: 5, w: 76, tot: 2.8, cap: 1.5, need: 5, cd: 9999, first: 9999 },                  // 只跟着疫潮一起出（鼍的本事）
    { k: 'flap', n: '振翅', ph: [2], wind: 2.2, push: 230, wall: .5, stun: 2.5, cd: 26, first: 20 },                    // 鸓的振翅
    { k: 'spread3', n: '凶顽', ph: [3], t: 5, r: 75, pct: .3, self: .06, cd: 9999, first: 9999 },                         // 只跟着吞噬一起出
    { k: 'gaze', n: '四目', ph: [3], wind: 2.6, half: 1.3, pct: .5, stun: 1.5, cd: 28, first: 12 },                   // 颙的四目
    { k: 'hunger', n: '饥饿', at: .35, gap: 2, pct: .02, ramp: .0012, max: .07 }] };                                    // 三成五血以下：全团每 2 秒掉血，越来越疼，抢时间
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

/* 16_anim.js */
/* ================= 妖物的攻击动作（数据）＋ 三只野外精英的新招（数据和内核） =================
   这个文件 node 里也要装（test/load.js），所以不碰画面。画法在 41_anim.js。

   一、每一招用哪个动作
   - 招式上写 an: '动作名'；普通攻击在怪物上写 atkAn: '动作名'。不想改 12_mobs.js 那几行长的，就用下面的 anSet(怪, { atk: 动作, 招式名: 动作 })。
   - 没写的会自动挑（41_anim.js 的 anPick）：扇形→横扫，身边一圈→砸地 / 甩尾，点人脚下→扑咬 / 投掷 / 喷吐，直线→冲撞，读条→蓄力，召唤→咆哮 / 嗥叫……
     挑的时候看体型：AN_BODY 按画法分了四脚的（quad）、立着的（ape）、飞的（bird）、蛇形的（snake）、鱼（fish）、龟（turtle）；
     新妖物不在表里就当四脚的，也可以在怪物上直接写 body: 'bird'。
   - 能写的动作名（AN_NAMES）：
     扑咬   后腿一蹲，整个身子扑出去咬一口再落回来（近身；普通攻击也能用）
     跃扑   隔着老远跳过去落在圈里（要配 leap 这种会真的挪位置的招）
     横扫   身子拧过去，爪 / 臂 / 尾划出一道弧（扇形）
     抡臂   左右两臂轮着抡（立着的妖物的普通攻击）
     砸地   人立起来砸下去，一圈震波、裂地、碎石（身边一圈、分摊圈）
     冲撞   低头刨地，冲出去带速度线和尘土；撞上柱子有撞击的一下（直线、冲锋）
     咆哮   仰头张嘴，一圈圈声浪（召唤、发狂、狂暴）
     嗥叫   鼻子朝天长嗥（狼、狗一类的召唤）
     喷吐   张嘴往前喷一片（持续伤害、远处的圈）
     顶角   低头，猛地往上一挑（长角的妖物的普通攻击）
     甩尾   身子转一整圈，尾巴扫一圈（蛇、鱼、龟的身边一圈）
     蓄力   压低身子发抖，墨点往嘴里聚，读完往后一坐放出去（读条）
     捶胸   立直了左右捶胸，接着红着眼追人（追猎）
     抡钩 / 甩钩 / 投掷   人形的：抡兵器、甩出钩链把人拉回来、扔个冒火星的土雷
     晶刺   身子往下一沉，地里冒出晶刺（裂片一类）
     —— 甲加的（画法在 41b_anim2.js）——
     獠牙   低头把獠牙别到一边，猛一甩头，两道象牙白的弧扫过去（梼杌）
     吞吸   后仰张嘴，再压低身子贴着地一直吸，完了一口吞下（饕餮的吞噬；配长读条的吸人招）
     坍缩   身子鼓起来，猛地一缩，暗紫的圈往里收（浑沌；配「全团挤过去」的招）
     旋舞   一拍一跳、一拍一转身，舞带绕身，最后转一整圈（浑沌的乱舞）
     唤群   悬起来发颤，小蜂从身上涌出来飞散（会飞的虫召唤）
     嗡鸣   越振越快越抖越凶，读完全身一震（虫的读条）
     翘尾   尾针朝天一翘一抖，毒针射上天再扎进圈里（点人脚下的圈；圈到点是 needle）
     盾冲   大盾顶在前面低头冲（立着的、带盾的直线冲锋）
     投戈   往后一仰把短戈扔出去，戈扎进圈里（立着的、点人脚下）
     戈刺   往后一收，长戈直直捅出去（立着的、带长兵器的普通攻击）
     扇翅   人立张翅，猛往下一扇，风弧往前荡（有翅膀的四脚兽）
     腾跃   伏低一扇翅膀跳起来，划高弧落到别处（飞上墙、跳走这类）
     潜入   一头扎进水里缩没了，到点从圈里破水而出咬一口（潜水再冒出来的招）
     幻身   化烟落地，打着转显出来，狐火绕身炸开（瞬移、分身）
     尾扫   拧身一转，尾弧只扫面前的扇形（用尾巴扫的扇形招）
     飞扑   伏低扭两下，腾空沿线扑过去，落地一爪（猫科的直线扑）
     啃食   低头一下一下啃地上的尸骨，冒绿点（吃东西回血的读条）
     叼起 / 抖羽   鸟的：叼住人悬到半空；张翅一抖把羽毛射上天

   二、三只精英各加一招（内核在本文件末尾，挂进 20_sim.js 的只有三行）
     灰鬃「跃扑」 leap ：隔着老远盯住你脚下，蹲一下整个跳过来。落点有圈，走开就扑空。
     铁钩「飞钩」 pull ：先在头顶抡两圈，顺着一条线甩出去；被钩中的拉到他跟前晕一下，他紧接着就是一记横钩。侧移能躲。
     晶母「裂地」 row  ：晶刺从它脚下朝你一路冒过去，一个接一个。往旁边跨一步就躲开了。 */
const AN_NAMES = ['扑咬', '爪击', '啄', '跃扑', '横扫', '抡臂', '砸地', '冲撞', '咆哮', '嗥叫', '喷吐', '顶角', '甩尾', '蓄力', '振翅', '甩羽', '捶胸', '抡钩', '甩钩', '投掷', '晶刺',
  '獠牙', '吞吸', '坍缩', '旋舞', '唤群', '嗡鸣', '翘尾', '盾冲', '投戈', '戈刺', '扇翅', '腾跃', '潜入', '幻身', '尾扫', '飞扑', '啃食', '叼起', '抖羽'];
/* 体型：照 28_dy.js 里每只妖物用的画法函数分的（mQuad / mApe / mBird / mSnake / mFish / mTurtle…；凶兽看它长什么样） */
const AN_BODY = {};
{ const T = {
    quad: 'lushu lei xianyang haozhi tulou jiao menghuai ershu zhujian nafu zhuru heyu qiuyu mafu fuzhu juru tiangou huan aoye huashe yu yiji bibi shangao xuanhu xuanbao heju shuima bingfeng jiaochong ' +
      'zhuhuai jiuweihu taowu qiongqiB fei kui taotieB hundunB yayu tuo xiqu longchi bo',
    ape: 'xingxing youyan jufu yonghe zaochi zhuyan chiyou xingtian zhurong',
    bird: 'guanguan min shengyu jiegou chishu qique qitu tiaoyu gudiao bifang qinpi gu jiufeng kunpengB',
    snake: 'feiyi changshe mingshe suanyu xuanshe gonggong dashe', hydra: 'jiuying xiangliu',
    fish: 'chiru heluo heluo_s zhubie luoyu geyu ranyi xixi lingyu kun',
    turtle: 'xuangui longgui daxie',
  }; for (const k in T) for (const id of T[k].split(' ')) AN_BODY[id] = k }
function anBodyOf(D) { const a = D.art || []; return D.body || (a[0] === 'human' ? 'man' : a[0] === 'shard' ? 'shard' : a[0] === 'golem' ? 'golem' : AN_BODY[a[1]] || 'quad') }
/* 给一只怪配动作：anSet('badger', { atk: '抡臂', 横臂: '横扫' })——atk 是普通攻击，其余按招式的名字（n）对 */
function anSet(mob, map) { const D = MOB[mob]; if (!D) return; if (map.atk) D.atkAn = map.atk; for (const a of D.abil || []) { const v = a.n && map[a.n]; if (v) { if (typeof v === 'string') a.an = v; else { a.an = v[0]; a.ao = v[1] } } } }

/* —— 三只精英的新招。数值是 10 级时的数（跟别的招一样按等级缩放）；野外的怪伤害还要 ×0.85 —— */
MOB.greymane.abil.unshift({ k: 'leap', n: '跃扑', min: 95, max: 430, r: 56, wind: 1.05, dmg: 320, cd: 9, first: 0 });
MOB.hook.abil.unshift({ k: 'pull', n: '飞钩', min: 85, len: 330, w: 42, wind: 1.15, dmg: 240, stun: .5, follow: .5, cd: 11, first: 0 });
MOB.shardmom.abil.push({ k: 'row', n: '裂地', cnt: 5, r: 34, gap: 56, delay: 1.05, step: .14, dmg: 320, max: 300, cd: 9, first: 5.5 });

/* —— 现有的首领和精英：各有各的动作 —— */
anSet('badger', { atk: '抡臂', 横臂: '横扫', 追猎: '捶胸', 啸聚: '咆哮' });                 // 朱厌：两臂轮着抡；横臂是一整条胳膊扫过去
anSet('tusk', { atk: '顶角', 冲撞: '冲撞', 震地: '砸地', 瘴气: '喷吐' });                   // 诸怀：低头顶角；发狂（frenzy）自动是咆哮
anSet('greymane', { atk: '扑咬', 跃扑: '跃扑', 扑杀: '扑咬', 嗥叫: '嗥叫' });               // 灰鬃
anSet('hook', { atk: '抡钩', 飞钩: '甩钩', 横钩: '抡钩', 土雷: '投掷' });                   // 铁钩（人形：FIG 现有的动作 + 外面叠的钩链、土雷）
anSet('shardmom', { atk: '扑咬', 晶刺: '晶刺', 裂地: '晶刺', 分裂: '咆哮' });               // 晶母（只在外面做位移和叠特效，不改 drawShard）
/* 第二个副本「凶水泽」的四只、第二张地图「青岚泽」的三只精英（数据在 14_dg2.js / 14_zone2.js）。招式名后面可以带一包选项：[动作, { claw 几道爪痕, edge 弧光里那道线的颜色, zfx 圈到点冒什么 }] */
anSet('bifang', { atk: '啄', 喙啄: '啄', 火引: '嗥叫', 焚天: '振翅' });                      // 毕方：探颈啄；火引是仰头长鸣、抖翅甩火星；焚天是单足立定、双翅张到最大再猛扇
anSet('qinpi', { atk: '爪击', 裂爪: '横扫' });                                              // 钦䲹：扑上去一爪；裂爪是腾起半身、双爪后收再横撕（披护羽、垂死的样子在 41_anim.js 的 anIdle）
anSet('gu', { atk: '甩羽', 坠羽: ['嗥叫', { zfx: 'feather' }] });                           // 鼓：甩头射羽刃；坠羽是仰头张翅抖羽，金羽从天上扎进圈里
anSet('jiuying', { atk: '扑咬', 九首横扫: '横扫', 九首连啼: '蓄力', 水火分界: '喷吐', 水幕: '喷吐' });      // 九婴：探头咬；九首后仰齐扫；连啼每声张嘴蓄力（断掉头一缩，没断一圈声浪）
anSet('panmu', { atk: '扑咬', 震壳: '砸地', 裂木啸: '蓄力' });                              // 判木（旋龟）：缩进壳里往地上砸；伸长脖子一声劈出去
anSet('baisuo', { atk: '顶角', 顶撞: '冲撞', 横角: ['横扫', { claw: 2, edge: '#e0b040' }] });   // 白蓑（獓狠）：角顶；低头刨地直线冲；甩头四角横扫
anSet('zhenyuan', { atk: '扑咬', 涌泉: ['咆哮', { zfx: 'geyser' }], 唤潮: '咆哮' });        // 镇渊（龙龟）：昂头一吼，泉眼冒泡、蹿水柱
/* 第三个副本「黑水玄宫」三只、第三张地图「幽都山」三只精英、团本「幽都狱」五只（甲配的；涿鹿之野的三只精英在 14_zone4.js 末尾，那个文件排在这后面）。
   黑水玄宫的招在 m4 里、不在 abil 里：先在 abil 里补一条同名的影子（没有 cd，内核不会去放它、建怪时也不抽随机数），41_anim.js 才认得出事件里的招式名。
   招式选项里写 W 的：那一招内核里当场就生效、给的圈却要过一会儿才到点——动作照内核出手的那一拍算，不等圈 */
MOB.gudiao.abil.push({ k: 'm4snatch', n: '掠食', ao: { W: .15 } }, { k: 'm4quill', n: '角羽', ao: { W: .3 } });
MOB.jiuweihu.abil.push({ k: 'm4mirror', n: '九尾幻身' }, { k: 'm4charm', n: '媚眼', col: ['#d0508a', '#f8c8e0'] });
MOB.yayu.abil.push({ k: 'm4elixir', n: '不死药' }, { k: 'm4shackle', n: '桎梏' }, { k: 'm4dive', n: '潜渊', sink: MOB.yayu.m4.find(a => a.k === 'dive').sink });      /* xg_sunk（潜在水里的猰貐）跟它共用这一份 abil */
anSet('gudiao', { atk: '爪击', 角啄: '啄', 掠食: '叼起', 角羽: '抖羽' });                   // 蛊雕：扑上去一爪；角啄是收颈猛啄、扫一道弧；掠食叼人悬到半空；角羽张翅一抖把带角的羽毛射上天
anSet('jiuweihu', { atk: '扑咬', 狐尾扫: '尾扫', 九尾幻身: '幻身', 媚眼: '蓄力' });          // 九尾狐：扑咬；拧身一转尾弧扫前面；化烟落地狐火绕身；媚眼是粉色的蓄力（能打断）
anSet('yayu', { atk: '爪击', 龙首噬: '扑咬', 不死药: '嗥叫', 桎梏: '咆哮', 潜渊: '潜入' });   // 猰貐：爪；龙首探出去一口；朝天长嗥唤药；一吼锁人；扎进弱水再破水而出
anSet('xg_sunk', { atk: '爪击' });                                                          // 潜在水里的猰貐（看不见、不出手）：普攻也写上，免得冒出来那一下没配
anSet('baishou', { atk: '爪击', 虎爪: '横扫' });                                            // 白首（大鬿雀）：一爪；虎爪是腾起半身双爪横撕（鸟的横扫）；发狂自动是咆哮
anSet('wulie', { atk: '扑咬', 猛扑: '飞扑', 虎啸: '咆哮' });                                 // 乌鬣（玄虎）：扑咬；伏低扭两下腾空扑过去；昂头一啸
anSet('fengjun', { atk: '啄', 螫雨: '翘尾', 唤蜂: '唤群', 嗡鸣: '嗡鸣' });                   // 蜂君（骄虫）：往前一蹿螫一下；尾针朝天射毒针；小蜂涌出来；越振越快全身一震
anSet('t_fei', { atk: '顶角', 疫角: ['横扫', { claw: 0, edge: '#9ab040' }], 疫潮: ['喷吐', { W: .35 }] }); // 蜚：独角一挑；疫角是一整道带青绿边的弧；朝头一个被点的人喷一口疫气（疫气当场就上身，不等驱散后的疫云）
anSet('t_taowu', { atk: '爪击', 獠牙横扫: '獠牙', 碎骨: '扑咬', 凶顽: '咆哮', 震狱: '砸地' }); // 梼杌：爪；甩头獠牙横扫；对着坦克重重一口；一吼（人人脚下一个圈）；读完人立砸地
anSet('t_qiongqi', { atk: '爪击', 扑爪: '横扫', 噬义: '咆哮', 风旋: '扇翅', 腾空: '腾跃' });  // 穷奇：爪；扑爪三道爪弧；一吼点两个人；人立张翅一扇起旋风；一扇跳上狱墙
anSet('t_hundun', { atk: '爪击', 噬心: '喷吐', 坍缩: ['坍缩', { W: .7 }], 乱舞: '旋舞' });     // 浑沌：爪；朝主坦喷一口暗红；鼓起来猛一缩；一拍一转身地舞
anSet('t_taotie', { atk: '爪击', 横咬: ['横扫', { claw: 2, edge: '#b8392b' }], 吞噬: '吞吸', 吞坦: '扑咬', 饥饿: '咆哮',      // 饕餮：爪；横咬两道牙弧；张嘴吸六秒；扑上去吞坦克；饥饿（41b_anim2.js 按事件认）一吼
  碎骨: '獠牙', 疫潮: ['喷吐', { W: .35 }], 喷泥: '喷泥', 振翅: '扇翅', 凶顽: '咆哮', 四目: '四目' });      // 第二、三阶段「百凶反刍」：用的是哪只凶兽的本事，就用那只的动作（碎骨借梼杌甩獠牙）
/* 幽都狱第二步（乙 0.9.7）：鼍、鸓、颙；鸓和颙是鸟身 */
Object.assign(AN_BODY, { lei2: 'bird', yong: 'bird' });
anSet('t_tuo', { atk: '扑咬', 鼍吻: ['横扫', { claw: 2, edge: '#c8a060' }], 沉泥: '翻泥', 喷泥: '喷泥', 鼍鼓: ['擂鼓', { W: .5, more: 1 }] });      // 鼍：咬；鼍吻两道牙弧；打滚翻泥；肚子越鼓越大再喷泥；人立敲肚皮（每一下 41b_anim2.js 按事件认）；吃小鼍扑一口
anSet('t_lei', { atk: '爪击', 赤喙: '啄', 双首齐啄: '双啄', 焚风: '振翅', 振翅: '扇翅' });      // 鸓：爪；赤喙收颈猛啄扫一道弧；两个头一起缩一起啄；焚风是双翅慢慢张开、火越烧越旺再一扇；振翅人立一扇把人扇开
anSet('t_yong', { atk: '啄', 枭爪: '横扫', 大旱: '咆哮', 四目: '四目', 自号: '嗥叫' });      // 颙：啄；枭爪腾起双爪横撕；泉眼冒出来那一下尖叫一声；四只金眼睁开再一闪；仰头叫自己的名字
MOB.t_taotie.abil.find(a => a.k === 'phase').an = '咆哮';      // 饕餮换阶段：招式名是一组（百凶反刍、饿疯了），anSet 对不上，直接写；读条 3 秒伏低吸气，到点仰头吼
for (const m of ['t_tuo', 't_taotie']) { const a = MOB[m].abil.find(a => a.k === 'sludge'); if (a) a.ao = { W: a.t } }      // 喷泥：点了人那一刻起蓄势，到泥浆冲出去（a.t 秒）才出手
MOB.t_taotie.abil.find(a => a.k === 'plague').col = ['#6f8a3c', '#c9d98a'];
MOB.t_hundun.abil.find(a => a.k === 'eat').col = ['#6a1830', '#d0607a'];                   // 噬心喷出去的是暗红
MOB.t_fei.abil.find(a => a.k === 'plague').col = ['#6f8a3c', '#c9d98a'];                   // 疫潮喷出去的是青绿（名字里带「潮」，不写就当成水了）
/* 任务里提一句新招，免得第一次见不知道怎么躲 */
for (const Q of QUEST) {
  const add = Q.id === 'q5' ? '它还会隔着老远一跃扑过来，看见地上的圈就闪开。' : Q.id === 'q8' ? '离远了他会甩飞钩把人拉回去，看见地上的红线就往旁边跨一步。' : '';
  if (add) { Q.s += add; Q.t += add }
}

/* ---------- 精英的招式（内核）：跃扑、飞钩、裂地 ----------
   挂进 20_sim.js 的地方只有三行：mobAbil 开头（出招）、mobCastDone 开头（蓄完出手）、escapeZone 开头（电脑怎么躲「裂地」）。
   跟别的招一样：预警是地上的范围（addZone），伤害由范围到点结算；这里只管多出来的那部分——挪位置、把人拉过来。
   全是确定性的：没有用随机数，三角函数用 dsin / dcos / datan2。 */
const ELITE_K = { leap: 1, pull: 1, row: 1 };
function eliteAbil(G, e, ab, tg) {
  const a = ab.a, K = e.pow * e.dmgK, d = dist(e, tg) - tg.r, ang = datan2(tg.y - e.y, tg.x - e.x);
  if (a.k === 'leap') {            // 跃扑：落点就是那人这一刻站的地方
    if (d < a.min || d > a.max) return false; e.face = ang;
    const D = dist(e, tg), L = Math.max(0, D - e.r - 12);      /* 落在那人跟前（不压在他身上）：从自己到落点的方向上，离圈心差一个身位 */
    e.bc = { id: 'leap', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1, ab: a, el: 1, x: tg.x, y: tg.y, lx: e.x + dcos(ang) * L, ly: e.y + dsin(ang) * L, end: G.t + a.wind };
    addZone(G, { kind: 'circle', x: tg.x, y: tg.y, r: a.r, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n });
  } else if (a.k === 'pull') {     // 飞钩：一条线，钩中的人拉到跟前
    if (d < a.min || d > a.len - 40) return false; e.face = ang;
    e.bc = { id: 'pull', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1, ab: a, el: 1, ang, end: G.t + a.wind };
    addZone(G, { kind: 'line', x: e.x, y: e.y, a: ang, len: a.len, w: a.w, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n });
  } else {                         // 裂地：一排圈，从脚下朝那人一个接一个冒出来。side / ox / oy 是给电脑看的：往线的侧面躲
    if (d > a.max) return false; e.face = ang;
    for (let i = 0; i < a.cnt; i++) { const L = e.r + a.r * .6 + i * a.gap; addZone(G, { kind: 'circle', x: e.x + dcos(ang) * L, y: e.y + dsin(ang) * L, r: a.r, t: a.delay + i * a.step, dmg: a.dmg * K, s: e.id, n: a.n, side: ang, ox: e.x, oy: e.y }) }
    e.act = 'raise'; e.actT = 0; ev(G, { k: 'mcast', id: 'row', u: e.id, n: a.n, eff: '', intr: 0 }); return true;
  }
  e.swing = null; e.act = a.k; e.actT = 0; ev(G, { k: 'mcast', id: a.k, u: e.id, n: a.n, eff: '', intr: 0 }); return true;
}
function eliteCastDone(G, e, c) {
  const a = c.ab; if (G.t - c.end > .25) return;      // 蓄的时候被打晕过：这一招作废（地上的范围已经结算过了）
  if (c.id === 'leap') { const ox = e.x, oy = e.y; e.x = c.lx; e.y = c.ly; clampB(G, e); ev(G, { k: 'leap', u: e.id, ox, oy }) }
  else if (c.id === 'pull') {
    const z = { kind: 'line', x: e.x, y: e.y, a: c.ang, len: a.len, w: a.w }, cs = dcos(c.ang), sn = dsin(c.ang); let got = 0;
    for (const u of G.party) if (u.alive && inZone(z, u.x, u.y, 0)) {
      const ox = u.x, oy = u.y, k = e.r + u.r + 20 + got * 14; u.x = e.x + cs * k; u.y = e.y + sn * k; pullFree(G, u); clampB(G, u);
      u.stun = Math.max(u.stun, a.stun); if (u.cast) cancelCast(G, u); u.chase = null; u.dash = null; got++; ev(G, { k: 'pulled', u: e.id, t: u.id, ox, oy });
    }
    if (got) for (const b of e.abil) if (b.a.k === 'cone') b.t = Math.min(b.t, a.follow);      // 拉到跟前，紧接一记横钩
  }
}
/* 拉过来的人别落进柱子里：落点在哪根（没碎的）柱子里，就顺着柱心往外推到柱子边上。野外没有挡路的东西，界外由 clampB 管 */
function pullFree(G, u) { for (const p of G.pillars) { if (p.t > 0) continue; const dx = u.x - p.x, dy = u.y - p.y, d = len2(dx, dy), m = p.r + u.r + 2; if (d < m) { const k = d > .5 ? m / d : 0; u.x = d > .5 ? p.x + dx * k : p.x + m; u.y = d > .5 ? p.y + dy * k : p.y } } }
/* 电脑躲「裂地」：一排圈连着，朝圆心外面跑会顺着线跑进下一个圈，所以往线的侧面跨 */
function escapeSide(G, u, z) { const sd = angDiff(z.side, datan2(u.y - z.oy, u.x - z.ox)) >= 0 ? 1 : -1; u.mx = -dsin(z.side) * sd; u.my = dcos(z.side) * sd }

/* 14_dg4.js */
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

/* 14_dg5.js */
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

/* 14_zone4.js */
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
  { id: 'z5', zone: 'zhuolu', n: '鼓阵原', npc: 'cap4', lv: 32, pre: 'z3', obj: { k: 'kill', mobs: ['chebing', 'haozhu', 'mingdi'], n: 12, at: 'drum' }, rew: { xp: 22000, gold: 160, slot: 'chest', t: 16 }, s: '西边那片平地当年摆过阵，战鼓还立着。并封拖着破车辕冲阵，诸犍一吹号就是一片。清掉十二只。', t: '西边那片平地当年摆过阵，战鼓还立着。并封拖着破车辕冲阵，诸犍一吹号就是一片。清掉十二只。' },
  { id: 'z6', zone: 'zhuolu', n: '残旗', npc: 'shop4', lv: 33, pre: 'z5', obj: { k: 'relic', n: 6, at: 'drum', item: '残旗', u: '面', spr: 'flag' }, rew: { xp: 23000, gold: 170, slot: 'head', t: 16 }, s: '鼓阵原上插着当年的军旗，星骸一照，旗子上的字又亮了。拔六面回来，我想看看上面写的是谁的名号。', t: '鼓阵原上插着当年的军旗，星骸一照，旗子上的字又亮了。拔六面回来，看看是哪一路的兵。' },
  { id: 'z7', zone: 'zhuolu', n: '东海崖', npc: 'cap4', lv: 33, pre: 'z5', obj: { k: 'kill', mobs: ['yaling', 'leibie', 'langge'], n: 12, at: 'coast' }, rew: { xp: 24000, gold: 180, slot: 'feet', t: 16 }, s: '东边的断崖底下就是东海，海里的东西顺着崖爬上来了。珠蟞吐雷珠要读条，打断它。清掉十二只。', t: '东边的断崖底下就是东海，海里的东西顺着崖爬上来了。珠蟞吐雷珠要读条，打断它。清掉十二只。' },
  { id: 'z8', zone: 'zhuolu', n: '鲲', npc: 'cap4', lv: 34, pre: 'z7', obj: { k: 'boss', mob: 'kun', at: 'gate' }, rew: { xp: 20000, gold: 420, slot: 'chest', t: 17 }, s: '望海崖底下的海里塌了一座山，叫流波山，最大的几块星骸沉到了归墟，一头鲲守着。五个人一起从崖上下去，把它打倒。', t: '望海崖底下的海里塌了一座流波山，星骸沉进了归墟，被一头鲲守着。五个人一起下去，把它打倒，星骸就是咱们的。' },
  { id: 'z9', zone: 'zhuolu', n: '洪彘', npc: 'scout4', lv: 35, pre: 'z7', obj: { k: 'elite', mob: 'e_heyu', at: 'e_heyu' }, rew: { xp: 28000, gold: 300, bw: 'b_z9_' }, s: '东海崖北头趴着一只人脸猪身的合窳，叫洪彘。它一抬蹄子就离远点；低头啃骨头是在回血，打断它；血少了会发疯。', t: '东海崖北头趴着一只人脸猪身的合窳，叫洪彘。它一抬蹄子就离远点；低头啃骨头是在回血，打断它；血少了会发疯。它的骨头和牙是好材料。' },
  { id: 'z10', zone: 'zhuolu', n: '骨灰', npc: 'shop4', lv: 35, pre: 'z7', obj: { k: 'collect', mobs: ['zhongqi', 'zhongyu', 'hanfei', 'cihao'], n: 8, p: .55, item: '骨灰', u: '包' }, rew: { xp: 26000, gold: 190, slot: 'ring', t: 17 }, s: '万人冢里的东西身上都沾着骨灰，那灰吸了星骸，能镇邪。带八包回来。', t: '万人冢里的东西身上都沾着骨灰，那灰吸了星骸，一包顶十包。带八包回来。' },
  { id: 'z11', zone: 'zhuolu', n: '万人冢', npc: 'cap4', lv: 36, pre: 'z10', obj: { k: 'kill', mobs: ['zhongqi', 'zhongyu', 'hanfei', 'cihao'], n: 14, at: 'mound' }, rew: { xp: 29000, gold: 200, slot: 'legs', t: 18 }, s: '西北那片土丘全是埋人的冢，冢上的东西越聚越多。旱魃肥遗死了会留一团火，别踩。清掉十四只。', t: '西北那片土丘全是埋人的冢，冢上的东西越聚越多。旱魃肥遗死了会留一团火，别踩。清掉十四只。' },
  { id: 'z12', zone: 'zhuolu', n: '兵主旧垒', npc: 'cap4', lv: 37, pre: 'z11', obj: { k: 'kill', mobs: ['silou', 'chimeng', 'jiajiao'], n: 14, at: 'fort' }, rew: { xp: 31000, gold: 220, slot: 'chest', t: 18 }, s: '东北是蚩尤当年的营垒，土蝼和狡占了那儿，挡着去断戟门的路。土蝼低头就是要撞，往旁边让。清掉十四只。', t: '东北是蚩尤当年的营垒，土蝼和狡占了那儿，挡着去断戟门的路。土蝼低头就是要撞，往旁边让。清掉十四只。' },
  { id: 'z13', zone: 'zhuolu', n: '啼虎', npc: 'scout4', lv: 38, pre: 'z11', obj: { k: 'elite', mob: 'e_mafu', at: 'e_mafu' }, rew: { xp: 33000, gold: 340, trk: 'g_trk_8' }, s: '万人冢后头蹲着一只人脸老虎，叫起来像小孩哭，叫啼虎。它一伏身就是往面前扑；听见哭声别慌，那是在叫帮手。', t: '万人冢后头蹲着一只人脸老虎，叫起来像小孩哭，叫啼虎。它一伏身就是往面前扑；听见哭声别慌，那是在叫帮手。' },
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

/* 15_tianqing.js */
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
   难度：要幽都狱的紫装。团本里电脑队友的装备跟你一个档次（gearIl：按你身上看得见的六件的平均装等，比 43 高一点强一截、低一点弱一截），
   所以一身蓝装进来，十个人都是蓝装的强度，过不去；换上幽都狱的紫装，全队跟着强一截。进门要打倒过幽都狱最后一个首领，或者平均装等到 45。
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
MOB.tq_xiqu = { n: '撼林 · 犀渠', boss: 1, raid: 1, art: ['dyb', 'xiqu', 1.35], hp: 660000, dmg: 900, iv: 1.9, spd: 105, r: 40, enrage: 254,
  abil: [{ k: 'cone', n: '顶角', range: 200, half: .85, wind: 1.3, dmg: 1250, cd: 10, first: 6 }],                     // 常出的正面顺劈：坦克把它的头背对大家
  m7: [{ k: 'gore', n: '抵角', cd: 24, first: 12, warn: 3, w: 80, hit: 1.05, tank: .42, path: .3 },                  // 盯着离它最远的人，3 秒后冲过去：最远的是坦克挨四成二，别人挨一倍多（必死）；冲的路上的人挨三成
    { k: 'lanes', n: '撼林', cd: 22, first: 18, warn: 2.4, cnt: 5, w: 66, dmg: 1300, stun: .8 },                     // 一跺脚，场边五棵大树朝场子里倒：看地上的倒影躲开（砸到挨一下、晕一下）
    { k: 'rampage', at: .3, cdK: .65 }] };                                                                               // 三成血以下：抵角、撼林来得更勤
// —— 二号：鲲鹏 ——
MOB.tq_kunpeng = { n: '垂天 · 鲲鹏', boss: 1, raid: 1, art: ['dyb', 'kunpengB', 1.9], hp: 770000, dmg: 880, iv: 1.9, spd: 100, r: 44, enrage: 263,
  abil: [{ k: 'cone', n: '垂天之翼', range: 220, half: 1, wind: 1.3, dmg: 1200, cd: 11, first: 6 }],
  m7: [{ k: 'collapse', n: '坠海', at: [.7, .4], warn: 5, r0: 95, pct: .7, stun: 2 },                                  // 七成、四成血：场地四块（东南西北）塌一块进北冥海，预警 5 秒；没出来挨七成、晕 2 秒；塌了的站不上去
    { k: 'tether', n: '羽缚', cd: 22, first: 8, t: 6.5, near: 90, far: 320, pct: .55, stun: 1.5, pairs: 1, more: .45 }] };      // 两个人连上羽线：金线「比翼」要靠到 90 码以内，青线「分飞」要离开 320 码；没做到两人各挨五成五、晕一下。四成五血以下一次连两对
// —— 三号：相柳（不会走，身边长着头） ——
MOB.tq_xiangliu = { n: '九首 · 相柳', boss: 1, raid: 1, art: ['dyb', 'xiangliu', 1.3], hp: 420000, dmg: 860, iv: 1.9, spd: 0, r: 46, enrage: 285,
  abil: [{ k: 'cone', n: '巨口', range: 210, half: .8, wind: 1.3, dmg: 1250, cd: 11, first: 6 }],
  m7: [{ k: 'heads', mob: 'tq_shou', start: 3, max: 6, ring: 190, regrow: 10, seal: 1.5, sr: 50, blood: .05, cut: .18, floor: .28, grow: 40 },      // 开打时三个头；砍掉一个留一截断颈：10 秒内有人站上去 1.5 秒封住，不然长出两个（最多六个）。每个头让它少挨一成八的伤害；每 40 秒自己再长一个
    { k: 'chorus', n: '九首齐啸', cd: 26, first: 14, warn: 2.4, pct: .04 }] };                                           // 读条 2.4 秒，全团每人掉「头数 × 4%」的血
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
MOB.tq_zhurong = { n: '赤帝 · 祝融', boss: 1, raid: 1, art: ['dyb', 'zhurong', 1.35], hp: 640000, dmg: 900, iv: 1.9, spd: 100, r: 42, enrage: 280,
  abil: [{ k: 'cone', n: '火鞭', range: 190, half: .8, wind: 1.2, dmg: 1250, cd: 10, first: 6 }],
  m7: [{ k: 'pyre', n: '熔核', cd: 26, first: 10, cnt: 2, t: 20, r: 40, pct: .35, enr: .12 },                                // 地上冒出两个熔核，20 秒后炸：全团掉三成五，祝融多凶一成二
    { k: 'breath', n: '炎吐', cd: 6, first: 4, warn: 1.1, range: 300, half: .5, dmg: 1350 },                                  // 冲着拉它的坦克喷一口火（正面一长条）：熔核在火里就烧没了——坦克把它的脸转向熔核
    { k: 'kindle', n: '焚心', cd: 26, first: 15, cnt: 3, hit: .3, base: .02, grow: .006, clear: .8, min: 3, max: 16, boom: .25 }] };     // 点三个人（不点坦克）身上起火：先烧掉三成，之后每秒掉 2%、越来越疼；治疗把他们奶回八成以上才灭（至少烧 3 秒），16 秒还没灭就炸
// —— 六号：叛将（人形）：天柱倒了，镇守焚天台的将军反了，投了共工 ——
MOB.tq_ge = { n: '烬甲 · 叔戈', boss: 1, raid: 1, art: ['human', 'tq_ge', 1.7], hp: 600000, dmg: 920, iv: 1.8, spd: 110, r: 24, enrage: 290,
  abil: [{ k: 'cone', n: '断戟', range: 180, half: .85, wind: 1.2, dmg: 1250, cd: 10, first: 6 }],
  m7: [{ k: 'armor', n: '铁甲', cd: 38, first: 14, t: 20, dr: .1, load: 2.5, stun: 5, vuln: 1.3, vt: 8, enr: .15, balls: [[-.78, .4], [.78, .4]] },      // 披上铁甲 20 秒只挨一成：场边两架弩车，站上去 2.5 秒射一箭——铁甲碎了，晕 5 秒、8 秒里多挨三成。没射穿它更凶一成五
    { k: 'duel', n: '斩将', cd: 44, first: 26, t: 10, r: 115, dk: .5, win: 1.25, guards: ['tq_qinwei', 2] }] };                 // 把一个人（不点坦克）拉进圈里单挑 10 秒：圈外的人进不去，它这时伤害减半；两个亲卫冲出来——坦克接住。圈里的人死了它更凶两成五
// —— 七号：蚩尤（兵主） ——
MOB.tq_chiyou = { n: '兵主 · 蚩尤', boss: 1, raid: 1, art: ['dyb', 'chiyou', 1.5], hp: 680000, dmg: 900, iv: 1.9, spd: 105, r: 40, enrage: 282,
  m7: [{ k: 'stance', t: 22, list: ['spear', 'axe', 'yue'], spear: { iv: 3.2, len: 460, w: 56, warn: 1, dmg: 1500 }, axe: { iv: 3.6, r: 220, half: 1.45, warn: 1.1, dmg: 1450 }, yue: { iv: 6, r: 520, pct: .42 } },      // 五兵：矛（刺穿坦克身后一条线）、斧（劈前面大半圈）、钺（斩血最少的那个人四成二），22 秒换一种
    { k: 'fog', n: '大雾', cd: 55, first: 28, t: 18, r: 150, spd: 60, pct: .06 }] };                                         // 满场大雾 18 秒：指南车绕着场子走，只有车边 150 码亮——在亮光外每秒掉 6%
// —— 八号：共工（最后一战）：phase 写三个阶段，ph 写一招在哪几个阶段用 ——
MOB.tq_gonggong = { n: '怒触 · 共工', boss: 1, raid: 1, art: ['dyb', 'gonggong', 1.75], hp: 760000, dmg: 960, iv: 1.9, spd: 100, r: 46, enrage: 420,
  abil: [{ k: 'cone', n: '怒首', range: 210, half: .85, wind: 1.3, dmg: 1350, cd: 11, first: 6 }],
  m7: [{ k: 'phase', at: [.7, .4], n: ['怒潮', '天倾'], cast: 3, pct: .12 },                                               // 七成、四成血：仰天长啸 3 秒（全团掉一成二），换下一阶段
    { k: 'ram', n: '触柱', cd: 24, first: 12, warn: 3.6, w: 90, dmg: 1600, tank: .5, tilt: 22, pillars: [[-.55, -.55], [.55, -.55], [.55, .55], [-.55, .55]] },      // 低头冲一根残柱：副坦站到柱子前面接住（挨五成）；没接住柱子断了，天往西北倾一截
    { k: 'tilt', dir: -2.36, water: 100, pct: .08 },                                                                       // 天倾：断一根柱子，所有人每秒往西北滑 22 码；西北边 100 码是洪水，每秒掉 8%
    { k: 'tether', n: '水锁', ph: [2, 3], cd: 26, first: 6, t: 6.5, near: 90, far: 320, pct: .5, stun: 1.5, pairs: 1, more: .3 },      // 二阶段起：鲲鹏的羽缚换成水链
    { k: 'lanes', n: '天裂', ph: [2, 3], cd: 22, first: 12, warn: 2.4, cnt: 5, w: 70, dmg: 1400, stun: .8 },                    // 二阶段起：天裂开，断柱的影子砸下来（犀渠的撼林）
    { k: 'collapse', n: '倾覆', at: [.3], warn: 5, r0: 110, pct: .7, stun: 2 },                                             // 三成血：再塌一块进洪水（鲲鹏的坠海）
    { k: 'ramp', n: '洪荒', ph: [3], iv: 5, pct: .02, grow: .004 }] };                                                     // 三阶段：每 5 秒全团掉血，一次比一次疼（2%、2.4%、2.8%……）
/* 副本。gearIl：团本里电脑队友的装备按你的平均装等算（43 = 一身满级蓝装，跟原来的电脑一样强）；need：进门的条件（打倒过哪个首领，或者平均装等到多少） */
DUNGEON.tianqing = { n: '天倾墟', lv: 40, min: 40, size: 10, raid: 1, map: 'tianqing', m7: 1, gearIl: 43, need: { dg: 'youdu', il: 45 }, stages: [
  { n: '坠柱林', boss: 'tq_xiqu', mobs: [['tq_xiqu']] }, { n: '坠柱林', boss: 'tq_kunpeng', mobs: [['tq_kunpeng']] },
  { n: '逆流渊', boss: 'tq_xiangliu', mobs: [['tq_xiangliu']] }, { n: '逆流渊', boss: 'tq_chen', bn: '沉渊三祝', mobs: [['tq_chen']] },
  { n: '焚天台', boss: 'tq_zhurong', mobs: [['tq_zhurong']] }, { n: '焚天台', boss: 'tq_ge', mobs: [['tq_ge']] },
  { n: '断柱残基', boss: 'tq_chiyou', mobs: [['tq_chiyou']] }, { n: '断柱残基', boss: 'tq_gonggong', mobs: [['tq_gonggong']] }] };
/* 大地图：绕着断柱的残基转一圈往里走。坠柱林（南边一长条，入口在东南角）→ 逆流渊（西边一长条，往北走）→ 焚天台（北边一长条，往东走）→ 断柱残基（正中，从东北角的门进去）。
   残基跟坠柱林、逆流渊之间是没有门的墙——一进来隔着墙就看得见正中那根断柱。 */
RAID_MAP.tianqing = { w: 4400, h: 4000, entry: [1750, 1760], hpK: 5, dmgK: 1.7,
  regions: [
    { id: 1, n: '坠柱林', scene: 'gumu', x0: -2200, x1: 2200, y0: 800, y1: 2000, cp: [1750, 1580] },
    { id: 2, n: '逆流渊', scene: 'xinghai', x0: -2200, x1: -800, y0: -2000, y1: 800, cp: [-1500, 640] },
    { id: 3, n: '焚天台', scene: 'rongyan', x0: -800, x1: 2200, y0: -2000, y1: -800, cp: [-620, -1500] },
    { id: 4, n: '断柱残基', scene: 'jitan', x0: -800, x1: 2200, y0: -800, y1: 800, cp: [1700, -640] }],
  walls: [{ a: 'h', at: 800, from: -2200, to: -800, gate: { c: -1500, w: 300, r: 1 } }, { a: 'h', at: 800, from: -800, to: 2200 },
    { a: 'v', at: -800, from: -800, to: 800 }, { a: 'v', at: -800, from: -2000, to: -800, gate: { c: -1500, w: 300, r: 2 } },
    { a: 'h', at: -800, from: -800, to: 2200, gate: { c: 1700, w: 300, r: 3 } }],
  arenas: [{ boss: 'tq_xiqu', reg: 1, x: 250, y: 1400, r: 430, o: 3 }, { boss: 'tq_kunpeng', reg: 1, x: -1480, y: 1390, r: 470, o: 6 },
    { boss: 'tq_xiangliu', reg: 2, x: -1500, y: -330, r: 460, o: 9 }, { boss: 'tq_chen', reg: 2, x: -1500, y: -1540, r: 430, o: 11 },
    { boss: 'tq_zhurong', reg: 3, x: 120, y: -1400, r: 450, o: 14 }, { boss: 'tq_ge', reg: 3, x: 1380, y: -1400, r: 450, o: 17 },
    { boss: 'tq_chiyou', reg: 4, x: 1420, y: 120, r: 470, o: 20 }, { boss: 'tq_gonggong', reg: 4, x: 50, y: 0, r: 600, o: 23 }],
  packs: [
    { reg: 1, o: 1, at: [1250, 1420], mobs: [['tq_bingfeng', -60, 0], ['tq_bingfeng', 60, 0], ['tq_jufu', 0, -60]] },                 // 站桩：两头并封（冲最远的人——副坦去接）、一只举父（扔断木——躲影子）
    { reg: 1, o: 2, pat: [[880, 1050], [880, 1800]], mobs: [['tq_jufu', -40, 0], ['tq_jufu', 40, 0]] },                                  // 巡逻：两只举父
    { reg: 1, o: 4, at: [-420, 1430], mobs: [['tq_min', -70, 0], ['tq_min', 70, 0], ['tq_bingfeng', 0, -60]] },                       // 鲲鹏门口：两只鴖（读条射寒羽——打断）
    { reg: 1, o: 5, pat: [[-860, 1050], [-860, 1800]], mobs: [['tq_manman', -40, 0], ['tq_manman', 40, 0], ['tq_min', 0, 50]] },        // 巡逻：两只蛮蛮（连羽线——金线靠拢、青线分开）
    { reg: 2, o: 7, at: [-1500, 400], mobs: [['tq_hui', -70, 0], ['tq_hui', 70, 0], ['tq_hui', 0, -60]] },                            // 三条化蛇：打死了踩它的蜕
    { reg: 2, o: 8, pat: [[-1950, 230], [-1050, 230]], mobs: [['tq_xixi', -45, 0], ['tq_xixi', 45, 0]] },                              // 巡逻：两条鳛鳛（游在一起互相护着）
    { reg: 2, o: 10, at: [-1500, -960], mobs: [['tq_cong', -80, 0], ['tq_cong', 80, 0], ['tq_cong', 0, -50], ['tq_xixi', 0, 60]] },
    { reg: 3, o: 12, at: [-520, -1420], mobs: [['tq_yiji', -60, 0], ['tq_yiji', 60, 0], ['tq_panzu', 0, -60]] },                     // 焚天台门口：两只㺔即（往人身上点火——奶满才灭）
    { reg: 3, o: 15, at: [750, -1200], mobs: [['tq_panzu', -60, 0], ['tq_panzu', 60, 0], ['tq_panshe', -40, -70], ['tq_panshe', 40, -70]] },      // 叛将门口：叛卒和弩手
    { reg: 3, o: 16, at: [760, -1700], mobs: [['tq_yiji', -50, 0], ['tq_yiji', 50, 0]] },
    { reg: 4, o: 18, at: [1700, -480], mobs: [['tq_tongtou', -60, 0], ['tq_tongtou', 60, 0], ['tq_shuijing', 0, -60]] },              // 进残基：铜头兵（一矛一条线）、水精（回血，打断）
    { reg: 4, o: 19, pat: [[1050, -560], [2000, -560]], mobs: [['tq_fuyue', -40, 0], ['tq_fuyue', 40, 0]] },                            // 巡逻：执钺兵（劈前面大半圈）
    { reg: 4, o: 21, at: [800, -480], mobs: [['tq_tongtou', -60, 0], ['tq_fuyue', 60, 0], ['tq_shuijing', 0, -60]] },                   // 共工门口
    { reg: 4, o: 22, at: [820, 560], mobs: [['tq_shuijing', -50, 0], ['tq_shuijing', 50, 0], ['tq_fuyue', 0, 60]] }],    // 三祝门口：三个祝从（死一个剩下的更凶）
  route: [[1750, 1740], [1500, 1550], [1250, 1500], [880, 1430], [250, 1400], [-420, 1500], [-860, 1430], [-1480, 1390], [-1500, 950], [-1500, 520], [-1500, 230], [-1500, -330], [-1500, -960], [-1500, -1540], [-1000, -1500], [-520, -1420], [120, -1400], [750, -1200], [1380, -1400], [1700, -1000], [1700, -480], [1420, 120], [820, -300], [50, 0]] };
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

/* 20_sim.js */
/* ================= 战斗内核：固定节拍，不碰画面，不碰存档 =================
   一秒 30 拍。同一个种子、同样的操作，算出来的结果一位不差（随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2）。
   野外（field）和副本（dungeon）是同一套：单位、技能、仇恨、地上的范围、怪的招式、电脑队友。
   经验、掉落、任务这些不在这里算：内核只往 G.ev 里报事件（kill、clear……），外面拿去结算、放特效。 */
const TICK = 1 / 30;
/* 各挂各的减益：同一个怪身上，玩家和电脑队友（1.0.2 起也点天赋）的毒、流血、灼痕、灼魂、炎爆灼烧、破甲……各算各的，不互相顶掉（以前后挂的把先挂的整个顶掉，层数、主人都换了）。
   带 by 加上去的这几种按「种类 + 谁挂的」找；hasBuff 不写 by 还是找第一个（谁的都算），写了 by 只找那个人的 */
const OWN_BUFF = { poison: 1, bleed: 1, sear: 1, drain: 1, pyro: 1, sunder: 1, t_burn: 1, t_sprout: 1 };
function hasBuff(u, id, by) { for (const b of u.buffs) if (b.id === id && (by === undefined || b.by === by)) return b; return null }
function addBuff(u, id, t, o) { let b = OWN_BUFF[id] && o && o.by !== undefined ? hasBuff(u, id, o.by) : hasBuff(u, id); if (!b) { b = { id, t }; u.buffs.push(b) } b.t = t; if (o) Object.assign(b, o); return b }
function rmBuff(u, id, by) { const i = u.buffs.findIndex(b => b.id === id && (by === undefined || b.by === by)); if (i >= 0) u.buffs.splice(i, 1) }
function dist(a, b) { return len2(a.x - b.x, a.y - b.y) }
function ev(G, o) { if (!G.opts.noev) G.ev.push(o) }
function addThreat(e, u, v) { e.threat[u.id] = (e.threat[u.id] || 0) + v }
function gainRes(u, v) { u.res = Math.min(u.resMax, u.res + v) }
function clampB(G, u) {
  const B = G.bounds;
  if (B.t === 'm') { clampMap(G, u); return }      /* 团本大地图（21_raidmap.js） */
  if (B.t === 'c') { const d = len2(u.x, u.y), lim = B.r - u.r; if (d > lim) { u.x *= lim / d; u.y *= lim / d } }
  else { const hw = B.w / 2 - u.r, hh = B.h / 2 - u.r; if (u.x < -hw) u.x = -hw; else if (u.x > hw) u.x = hw; if (u.y < -hh) u.y = -hh; else if (u.y > hh) u.y = hh }
}
function baseG(kind, seed, opts) {
  return { kind, tick: 0, t: 0, seed: seed >>> 0, rnd: mkRng(seed), units: [], byId: {}, party: [], proj: [], zones: [], fz: [], traps: [], ev: [], nid: 1, state: 'play', result: '', endIn: 0, opts: opts || {}, auto: !!(opts && opts.auto),
    input: { mx: 0, my: 0, press: [], hold: [0, 0, 0, 0, 0, 0], target: 0, ftarget: -1, cycle: 0, pot: 0 }, bounds: { t: 'c', r: 500 }, pull: false, pullT: 0, castN: 0, intr: null, boss: null, tank: null, calm: 9, respawn: [], cleared: false, pillars: [], pads: [], beam: null, pb: {}, pbT: 0, stageT: 0,
    st: { intr: 0, miss: 0, hitZone: 0, shock: 0, deaths: 0 } };
}
function mkUnit(G, o) {
  const u = Object.assign({ id: G.nid++, team: 0, kind: 'pc', cls: '', name: '', lv: 1, x: 0, y: 0, px: 0, py: 0, r: 12, face: -PI / 2, mx: 0, my: 0, moving: 0, walk: 0, spd: 150, alive: true, hp: 1, hpMax: 1, res: 0, resMax: 0, resRegen: 0, armor: 0, thr: 1, pow: 1, crit: 0, dmgK: 1,
    gcd: 0, cds: {}, cast: null, bc: null, queue: null, autoT: 0, buffs: [], shield: 0, shieldT: 0, target: 0, ftarget: 0, threat: null, act: '', actT: 9, actId: '', hitT: 0, stun: 0, dash: null, swing: null, dmg: 0, heal: 0, taken: 0, ai: null, sk: null, mods: null, flags: {}, potCd: 0, pot: 0, combat: false, deadT: 0 }, o);
  u.px = u.x; u.py = u.y; G.units.push(u); G.byId[u.id] = u; return u;
}
/* ps：角色面板算好的一张表 {cls,name,lv,race,fac,look,pow,hpMax,armor,crit,sk,mods,flags,thrK,spdK,regenK,rageK,pot} */
/* 天赋带来的：站哪个位置、伤害和治疗的倍率、契兽 */
function heroExtra(G, u, ps) {
  const C = CLS[u.cls]; u.role = ps.role || C.role; u.thr = (u.role === 'tank' ? C.thr : 1) * (1 + (ps.thrK || 0)); u.dmgP = ps.dmgP || 1; u.healP = ps.healP || 1;
  if (ps.pet) { if (!u.pet) u.pet = { x: u.x - 30, y: u.y + 20, px: u.x - 30, py: u.y + 20, t: 1, tid: 0, face: 0, act: '', actT: 9, walk: 0, mv: 0 }; u.pet.k = ps.pet } else u.pet = null;
  tal2Init(G, u, ps);      /* 天赋第二层以后的（21_tal2.js）：有没有点、状态 */
}
const roleOf = u => u.role || CLS[u.cls].role;
function addStk(u, id, max, dur) { if (!u.stk || u.stk.id !== id) u.stk = { id, n: 0, t: dur }; u.stk.n = Math.min(max, u.stk.n + 1); u.stk.t = dur }
function behind(src, tg) { return dcos(tg.face) * (src.x - tg.x) + dsin(tg.face) * (src.y - tg.y) < 0 }
const hasteK = u => (hasBuff(u, 'berserk') ? .7 : 1) * (u.stk && u.stk.id === 'fury' ? 1 - .04 * Math.min(5, u.stk.n) : 1);      /* 血怒加攻速只算前 5 层（嗜血叠上去的只加伤害） */
/* 英雄打怪的伤害倍率：天赋的位置加成、破甲、审判、血怒、充能、背袭、同猎 */
function heroMul(G, src, tg, o) {
  let k = src.dmgP || 1; const f = src.flags || {};
  const sd = hasBuff(tg, 'sunder', src.id); if (sd) k *= 1 + .05 * sd.n;
  if (hasBuff(tg, 'judged')) k *= 1.08;
  if (src.stk) k *= src.stk.id === 'fury' ? 1 + .04 * src.stk.n : src.stk.id === 'charge' ? 1 + .05 * src.stk.n : 1;
  if (f.backstab && o.melee && behind(src, tg)) k *= 1.15;
  if (f.pack && src.pet && src.pet.tid === tg.id) k *= 1.06;
  if (src.t2) k *= tal2Mul(G, src, tg, o);      /* 天赋第二层以后的伤害加成（21_tal2.js） */
  return k;
}
function critChance(G, src, tg, o) {
  if (o.crit || hasBuff(src, 'shcrit')) return 2; const f = src.flags || {};
  const c2 = src.t2 ? tal2Crit(G, src, tg, o) : 0; if (c2 >= 2) return 2;      /* 天赋第二层以后的暴击（21_tal2.js） */
  return c2 + src.crit + (G.pb.m_wit > 0 ? .03 : 0) + (hasBuff(src, 'berserk') ? .3 : 0) + (f.shatter && (hasBuff(tg, 'chill') || hasBuff(tg, 'slow') || hasBuff(tg, 'root')) ? .4 : 0);
}
/* 契兽：跟着主人，咬主人的目标；不会挨打，伤害算主人的 */
function petTick(G, u, dt) {
  const p = u.pet; p.px = p.x; p.py = p.y; p.actT += dt; const tg = G.byId[u.target], on = tg && tg.alive && tg.team === 1 && !tg.reset && (tg.combat || u.cast || u.act === 'shoot');
  let gx = u.x - dcos(u.face) * 34 + 14, gy = u.y - dsin(u.face) * 34 + 16, stop = 10; p.tid = 0;
  if (on) { gx = tg.x; gy = tg.y; stop = tg.r + 26; p.tid = tg.id }
  const dx = gx - p.x, dy = gy - p.y, d = len2(dx, dy);
  if (d > 420 && !on) { p.x = u.x; p.y = u.y } else if (d > stop) { const st = Math.min(d - stop, 215 * dt); p.x += dx / d * st; p.y += dy / d * st; p.walk += st * .11; p.mv = 1; p.face = datan2(dy, dx) } else p.mv = 0;
  p.t -= dt; if (on && d <= stop + 14 && p.t <= 0) { p.t = 1.4; p.act = 'atk'; p.actT = 0; p.face = datan2(tg.y - p.y, tg.x - p.x); dealDmg(G, u, tg, 48 * p.k, { phys: 1, nocrit: 1 }) }
}
function mkHero(G, ps, x, y, me) {
  const C = CLS[ps.cls];
  const u = mkUnit(G, { kind: me ? 'pc' : 'bot', cls: ps.cls, name: ps.name, lv: ps.lv, race: ps.race || 'human', fac: ps.fac || 'seal', gear: ps.gear || null, x, y, r: C.r, spd: C.spd * (1 + (ps.spdK || 0)), hp: ps.hpMax, hpMax: ps.hpMax, armor: ps.armor, crit: ps.crit, pow: ps.pow,
    thr: C.thr, res: C.res ? C.res.start : 0, resMax: C.res ? C.res.max : 0, resRegen: C.res ? C.res.regen * (1 + (ps.regenK || 0)) : 0, rageK: 1 + (ps.rageK || 0), sk: ps.sk.slice(), mods: ps.mods || {}, flags: ps.flags || {}, pot: ps.pot || 0,
    ai: { dz: 0, react: 0, goal: null, slot: 0, addDelay: .6 + G.rnd() * 1, dsp: 0 } });
  heroExtra(G, u, ps); G.party.push(u); if (me) G.player = u; return u;
}
const BOT_ARM = { warrior: .35, paladin: .35, priest: .03, mage: .03, hunter: .12, rogue: .12 };
const BOT_RACE = { seal: { warrior: 'dwarf', priest: 'human', mage: 'elf', hunter: 'elf', rogue: 'human' }, star: { warrior: 'kuafu', priest: 'zhong', mage: 'zhong', hunter: 'qingqiu', rogue: 'qingqiu' } };
function botSheet(cls, lv, fac, name) { const C = CLS[cls], L = lv || 10; return botTalSheet({ cls, name: name || BOT_NAME[cls], lv: L, fac: fac || 'seal', race: (BOT_RACE[fac] || BOT_RACE.seal)[cls], pow: lvK(L), hpMax: Math.round(C.hp * lvK(L)), armor: BOT_ARM[cls], crit: .15, sk: C.sk.filter(id => SK[id].lv <= L).concat(C.buff && SK[C.buff].lv <= L ? [C.buff] : []) }) }      /* 电脑队友也点天赋（24_bottal.js）：按名字挑主修 */
/* 升级、换装备、点天赋以后，把场上那个人的数值换成新的（血量按比例留着） */
function refreshHero(G, ps) {
  const u = G.player, C = CLS[ps.cls], k = u.hpMax > 0 ? u.hp / u.hpMax : 1; u.lv = ps.lv; u.pow = ps.pow; u.hpMax = ps.hpMax; u.hp = Math.max(1, Math.round(ps.hpMax * k)); u.armor = ps.armor; u.crit = ps.crit; u.sk = ps.sk.slice(); u.mods = ps.mods || {}; u.flags = ps.flags || {}; u.pot = ps.pot || 0; u.gear = ps.gear || null;
  u.thr = C.thr * (1 + (ps.thrK || 0)); u.spd = C.spd * (1 + (ps.spdK || 0)); u.resRegen = C.res.regen * (1 + (ps.regenK || 0)); u.rageK = 1 + (ps.rageK || 0); heroExtra(G, u, ps);
}
function mkMob(G, id, lv, x, y, o) {
  const D = MOB[id], k = lvK(lv), hk = (o && o.hpK) || 1, dk = (o && o.dmgK) || 1, hp = Math.round(D.hp * k * hk * (G.hpT || 1));      /* G.hpT：副本、团本里队友点了天赋，怪血跟着乘（24_bottal.js 的 DG_TALK） */
  const e = mkUnit(G, { team: 1, kind: D.boss ? 'boss' : 'mob', cls: 'mob', mob: id, def: D, name: D.n, lv, elite: D.elite || 0, x, y, r: D.r, spd: D.spd, hp, hpMax: hp, pow: k * dk, face: PI / 2, threat: {}, hx: x, hy: y, reset: false, aggro: D.aggro || 190, autoT: .5, lock: 0, stacks: 0, enr: 0, atkK: 1, sumI: 0, frz: 0, starN: 0, combatT: 0,
    wand: { t: 2 + G.rnd() * 6, x, y }, spawnI: o && o.spawnI !== undefined ? o.spawnI : -1, pack: o && o.pack !== undefined ? o.pack : -1, sumBy: (o && o.sumBy) || 0,
    abil: (D.abil || []).map(a => ({ a, t: a.first !== undefined ? a.first : a.cd ? a.cd * (.35 + G.rnd() * .4) : 0 })) });
  if (o && o.face !== undefined) e.face = o.face; return e;
}
/* ---------- 伤害、治疗、死亡 ---------- */
function engage(G, e, p) {
  if (e.combat || !e.alive || e.reset) return; e.combat = true; e.combatT = G.t; if (p && !(e.threat[p.id] > 0)) addThreat(e, p, 1);
  if (!G.pull) { G.pull = true; G.pullT = G.t; ev(G, { k: 'pull' }) }
  for (const m of G.units) if (m.team === 1 && m.alive && !m.combat && !m.reset && m !== e && ((G.kind === 'dungeon' && !G.big) || (m.pack >= 0 && m.pack === e.pack) || (m.sumBy && m.sumBy === e.id) || (e.sumBy && e.sumBy === m.id))) { m.combat = true; m.combatT = G.t; if (p) addThreat(m, p, 1) }
}
function dealDmg(G, src, tg, amt, o) {
  if (G.kind === 'arena') return arenaDmg(G, src, tg, amt, o);      // 竞技场：两边都是英雄，另算（22_arena.js）
  if (G.kind === 'bg') return bgDmg(G, src, tg, amt, o);            /* 战场：十六个英雄，另算（23_bg.js） */
  if (!tg.alive || G.state !== 'play') return 0; o = o || {};
  if (tg.reset) return 0;
  if (tg.down > 0) return 0;      // 垂死的同命鸟打不动（第二个副本）
  if (tg.fly || (tg.swal > 0 && !o.swal)) return 0;      /* 团本：飞上狱墙的穷奇、被饕餮吞进肚子的坦克打不到 */
  if (tg.kind === 'boss') { if (tg.guardK > 0) amt *= tg.guardK; if (tg.vulnT > 0) amt *= tg.vulnK }
  if (G.t2on && tg.team === 0) { amt = tal2Taken(G, src, tg, amt, o); if (!(amt > 0)) return 0 }      /* 天赋第二层以后的减伤、转伤（21_tal2.js） */
  if (tg.m5k) amt = mech5Hit(G, src, tg, amt, o);      /* 第四个小副本：大蟹缩壳（只挨一成，打它的人挨回一半） */
  if (tg.m6fl && src && src.team === 0) amt *= m6FlankK(tg, src);      /* 第五个小副本：翻鳞，打在鳞甲上只算三成半（23_mech6.js） */
  if (tg.m7k > 0) amt *= tg.m7k;      /* 天倾墟：相柳的头护着身子、三祝同源（23_mech7.js） */
  if (src && src.team === 0 && tg.team === 1) amt *= heroMul(G, src, tg, o) * (1 + (G.pb.w_shout > 0 ? .05 : 0) + (G.pb.h_horn > 0 ? .02 : 0));      // 天赋的各种加成；战吼、猎号
  else if (tg.team === 0) {
    if (hasBuff(tg, 'immune')) { ev(G, { k: 'miss', t: tg.id }); return 0 }                                                                              // 圣盾
    if (G.pb.pl_bless > 0) amt *= .95; if (hasBuff(tg, 'bell')) amt *= .4;                                                                              // 祝福、金钟
    if (o.melee && src && src.alive && hasBuff(tg, 'reflect')) { amt *= .5; dealDmg(G, tg, src, amt, { nocrit: 1, thr: 2 }) }                           // 盾反：减半，弹回去
  }      // 帮手活着减伤；露出破绽多挨
  if (o.melee && tg.team === 0 && hasBuff(tg, 'evade')) { ev(G, { k: 'miss', t: tg.id }); return 0 }
  if (o.av && tg.team === 0) amt *= dgScar(G, tg, src);
  if (G.dmgT && tg.team === 0) amt *= dgTalHit(G, tg);      /* 副本、团本：队友点了天赋，挨的打跟着乘（24_bottal.js 的 DG_TALD） */      /* 前四个五人本：带着「破绽」再吃该躲的，挨得更重（24_cost.js） */
  let d = o.raw ? amt : amt * src.pow * src.dmgK;
  if (o.phys && tg.armor) d *= 1 - tg.armor;
  if (hasBuff(tg, 'wall')) d *= .5;
  let crit = false; if (src && src.team === 0 && tg.team === 1 && !o.nocrit && G.rnd() < critChance(G, src, tg, o)) { d *= 1.6 + (src.t2 ? tal2CritDmg(src) : 0); crit = true; if (src.flags && src.flags.fury) addStk(src, 'fury', 5 + (src.flags.t_furymax || 0), 8) }
  d = Math.floor(d + .5); let abs = 0;
  if (tg.shield > 0) { abs = Math.min(tg.shield, d); tg.shield -= abs; d -= abs; if (tg.shield <= 0) wardEnd(G, tg) }
  tg.hp -= d; tg.taken += d; tg.hitT = .2; if (src) src.dmg += d + abs;
  if (tg.threat && src && src.team === 0) { addThreat(tg, src, (d + abs) * src.thr * (o.thr || 1)); if (!tg.combat) engage(G, tg, src) }
  if (tg.cls === 'warrior' && d > 0) gainRes(tg, (2 + d / (60 * tg.pow)) * (tg.rageK || 1));
  if (crit && src.flags.lifecrit) healU(G, src, src, src.hpMax * .03, 1);
  ev(G, { k: 'dmg', s: src ? src.id : 0, t: tg.id, v: d, abs, crit, av: o.av ? 1 : 0 });
  if (o.av && tg === G.player) G.st.hitZone++;
  if (tg.team === 0) G.calm = 0;
  if (G.t2on) tal2Hit(G, src, tg, d, crit, o, abs);      /* 天赋第二层以后：暴击回血、要命时不倒、毒传开……（21_tal2.js） */
  if (tg.hp <= 0) kill(G, tg, src);
  return crit ? -d - 1 : d;
}
function healU(G, src, tg, amt, raw) {
  if (G.kind === 'arena') amt *= arenaHealK(G, src);                // 竞技场：治疗打折
  if (G.kind === 'bg') amt *= bgHealK(G, src);                      /* 战场：治疗打折（23_bg.js） */
  if (src && src.healP > 1 && !raw) amt *= src.healP;
  if (src && src.t2) amt = tal2HealPre(G, src, tg, amt, raw);      /* 天赋第二层以后的治疗加成（21_tal2.js） */
  if (tg.habs > 0) { amt = habsEat(G, src, tg, amt, raw); if (amt <= 0) return 0 }      /* 团本：噬心先吃掉治疗 */
  if (!tg.alive) return 0; const v = Math.min(tg.hpMax - tg.hp, Math.floor((raw ? amt : amt * src.pow) + .5)); tg.hp += v;
  if (src) { src.heal += v; if (v > 0 && src.team === 0) for (const e of G.units) if (e.team === 1 && e.alive && e.combat) addThreat(e, src, v * .25) }
  if (src && src.t2 && v > 0) tal2HealPost(G, src, tg, v, raw);      /* 天赋第二层以后：加血攒层、给自己回一点（21_tal2.js） */
  ev(G, { k: 'heal', s: src ? src.id : 0, t: tg.id, v }); return v;
}
function wardEnd(G, u) { u.shield = 0; if (u.wardBy) { const s = G.byId[u.wardBy]; u.wardBy = 0; if (s && u.alive) healU(G, s, u, 300) } }
function kill(G, u, src) {
  if (u.team === 1 && u.def.twin && twinDown(G, u)) return;      // 同命：先垂死，另一只也倒了才真死（第二个副本）
  if (u.team === 1 && G.m6 && u.def.m6 && mech6Down(G, u)) return;      /* 第五个小副本：九凤涅槃，打空了先化成火茧（23_mech6.js） */
  if (u.team === 1 && G.m7 && u.def.m7 && mech7Down(G, u)) return;      /* 天倾墟：沉祝先倒了就沉进水里，等另两个祝也倒了才真死（23_mech7.js） */
  u.alive = false; u.hp = 0; u.cast = null; u.bc = null; u.queue = null; u.mx = u.my = 0; u.moving = 0; u.buffs.length = 0; u.shield = 0; u.act = 'die'; u.actT = 0; u.dash = null; u.swing = null; u.deadT = 0; u.combat = false;
  ev(G, { k: 'die', u: u.id });
  if (G.raid) mech3Kill(G, u, src);      /* 团本 */
  if (u.team === 1) {
    for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === u.id) G.zones.splice(i, 1);
    const D = u.def; if (D.burst) addZone(G, { kind: 'circle', x: u.x, y: u.y, r: D.burst.r, t: D.burst.delay, dmg: D.burst.dmg * u.pow, s: 0, n: '碎裂' });
    ev(G, { k: 'kill', mob: u.mob, lv: u.lv, elite: u.elite, boss: D.boss ? 1 : 0, x: u.x, y: u.y, sum: u.sumBy ? 1 : 0 });
    if (D.orb || D.twin) mech2Kill(G, u, src);
    if (G.kind === 'field') fieldKill(G, u, src);      /* 野外打倒怪：刺客「趁势」回血（文件末尾） */
    if (D.boss) for (const a of G.units) if (a.team === 1 && a.alive && a.sumBy === u.id) kill(G, a, null);
    if (u.spawnI >= 0) G.respawn.push({ i: u.spawnI, t: u.elite ? 150 : 45 });
  } else {
    G.st.deaths++;
    if (G.kind === 'dungeon' && !G.party.some(p => p.alive)) { G.state = 'wipe'; ev(G, { k: 'wipe' }) }
    if (G.kind === 'field' && u === G.player) G.pdead = 3.5;
  }
}
/* ---------- 地上的范围：圈、扇形、直线；己方的持续区域；猎人的兽夹 ---------- */
function inZone(z, x, y, m) {
  const dx = x - z.x, dy = y - z.y, d = len2(dx, dy);
  if (z.kind === 'circle' || z.kind === 'soak') return d <= z.r + m;
  if (z.kind === 'line') { const c = dcos(z.a), s = dsin(z.a), al = dx * c + dy * s, pe = -dx * s + dy * c; return al >= -m && al <= z.len + m && Math.abs(pe) <= z.w / 2 + m }
  if (d > z.r + m) return false; if (d < 1) return true;
  return Math.abs(angDiff(z.a, datan2(dy, dx))) <= z.half + (m > 0 ? m / d : 0);
}
function addZone(G, o) { const z = Object.assign({ id: G.nid++, team: 0, t: 1, dur: 1 }, o); z.dur = z.t; G.zones.push(z); return z }
function addProj(G, src, tg, kind, spd, o) { G.proj.push(Object.assign({ id: G.nid++, k: kind, x: src.x, y: src.y, px: src.x, py: src.y, tid: tg.id, s: src.id, spd, dmg: 0, phys: 0, slow: 0 }, o)) }
/* ---------- 放技能 ---------- */
function skv(u, id, k) {
  let v = SK[id][k]; const m = u.mods && u.mods[id]; if (!m) return v;
  if (k === 'cd') { if (m.cdSet !== undefined) v = m.cdSet; return Math.max(0, v + (m.cd || 0)) }
  if (k === 'cast') { if (v <= 0) return 0; return Math.max(.3, v + (m.cast || 0)) }
  if (k === 'cost') return Math.floor(v * (1 + (m.cost || 0)) + .5);
  return v;
}
const skb = (u, id, k) => { const m = u.mods && u.mods[id]; return m && m[k] ? m[k] : 0 };
function nearestEnemy(G, u, eng) { let best = null, bd = 1e9; for (const e of G.units) if (e.team !== u.team && e.alive && !e.reset && (!eng || e.combat)) { const d = dist(u, e) - e.r; if (d < bd) { bd = d; best = e } } return best }
function pickAlly(G, u, id) {
  const inR = p => p.alive && dist(u, p) <= HEAL_RANGE, ft = G.byId[u.ftarget];
  let best = null, bv = 9;
  if (id === 'p_purify') { if (ft && inR(ft) && hasBuff(ft, 'dot')) return ft; for (const p of G.party) if (inR(p) && hasBuff(p, 'dot')) { const v = p.hp / p.hpMax; if (v < bv) { bv = v; best = p } } return best }
  if (ft && ft.team === 0 && inR(ft)) return ft;
  for (const p of G.party) if (inR(p)) { let v = p.hp / p.hpMax; if (id === 'p_hot' && hasBuff(p, 'hot')) v += .5; if ((id === 'p_ward' || id === 'pl_ward') && p.shield > 0) v += .5; if (p === G.tank) v -= .001; if (v < bv) { bv = v; best = p } }
  return best;
}
function setIntrDuty(G, e) {
  const P = G.player, can = P.alive && !!INTR_SK[P.cls] && P.sk.indexOf(INTR_SK[P.cls]) >= 0; G.castN++;
  const mine = can && (G.party.length === 1 || G.castN % 2 === 1);      // 副本里第 1、3、5 次读条归玩家打断，电脑只在最后关头补一下，还不一定补得上
  G.intr = { eid: e.id, who: mine ? 'player' : 'bots', at: .3 + G.rnd() * .35, backup: mine ? (G.rnd() < .6 ? .87 : 0) : 0, done: 0 };
}
function tryIntr(G, u, tg) {
  if (G.kind === 'arena') return arenaIntr(G, u, tg);               // 竞技场：断的是英雄的读条
  if (G.kind === 'bg') return bgIntr(G, u, tg);                     /* 战场：断的是英雄的读条（23_bg.js） */
  if (tg.bc && tg.bc.intr) { const n = tg.bc.n; tg.bc = null; tg.stun = 1.3; tg.act = 'stag'; tg.actT = 0; G.st.intr++; if (G.intr && G.intr.eid === tg.id) G.intr.done = 1; ev(G, { k: 'intr', by: u.id, t: tg.id, n }); return true }
  return false;
}
function cancelCast(G, u) { if (u.cast) { u.cast = null; u.act = ''; ev(G, { k: 'cancel', u: u.id }) } }
function castSk(G, u, id, loud) {
  const sk = SK[id], fail = why => { if (loud && u === G.player) ev(G, { k: 'fail', why, id }); return why };
  if (!u.alive) return 'dead'; if (u.sk.indexOf(id) < 0) return 'unknown'; if (u.stun > 0 || u.dash) return fail('stun');
  if ((u.cds[id] || 0) > 0) return fail('cd');
  if (sk.gcd && u.gcd > 0) { if (loud && u.gcd <= .45) u.queue = { id, t: .7 }; return fail('gcd') }
  if (u.cast && (sk.gcd || sk.cast > 0)) { if (loud && u.cast.dur - u.cast.t <= .45) u.queue = { id, t: .7 }; return fail('busy') }
  const cost = hasBuff(u, 'flurry') ? 0 : u.t2 ? tal2Cost(G, u, id) : skv(u, id, 'cost'); if (u.res < cost) return fail('res');
  let tg = null;
  if (sk.tg === 'enemy') {
    tg = G.byId[u.target]; if (!tg || !tg.alive || tg.team === u.team || tg.reset) { tg = nearestEnemy(G, u, true) || (G.big ? raidNear(G, u) : nearestEnemy(G, u)); if (tg) u.target = tg.id }      /* 团本大地图：不去追墙那边、别的首领场地里的怪（21_raidmap.js） */
    if (!tg) return fail('notarget');
    const d = dist(u, tg) - tg.r, rg = sk.range === 'melee' ? u.r + MELEE_R : sk.range;
    if (d > rg) return sk.range === 'melee' && u === G.player && d < rg + 340 ? 'range' : fail('range');      // 近战够不着但不远：不报错，交给「追击」自己跑过去 if (sk.minRange && d < sk.minRange) return fail('close');
  } else if (sk.tg === 'ally') { tg = pickAlly(G, u, id); if (!tg) return fail(id === 'p_purify' ? 'nodot' : 'notarget') }
  let ct = skv(u, id, 'cast'); if ((id === 'm_bolt' || id === 'm_pyro') && u.hot) ct = 0; if (id === 'h_aim' && u.steady) ct *= .5; if (id === 'h_bite' && !u.pet) return fail('notarget');
  if (u.t2) ct = tal2Cast(G, u, id, ct);      /* 天赋第二层以后：哪些时候不用读条（21_tal2.js） */
  if (ct > 0 && (u.mx !== 0 || u.my !== 0)) return fail('moving');
  if (tg && tg !== u) u.face = datan2(tg.y - u.y, tg.x - u.x);
  if (sk.gcd) u.gcd = GCD;
  if (ct > 0) { u.cast = { id, sk, t: 0, dur: ct, tid: tg ? tg.id : 0, cost }; u.act = 'cast'; u.actT = 0; u.actId = id; ev(G, { k: 'cast', u: u.id, id }) }
  else { if (id === 'm_bolt' || id === 'm_pyro') u.hot = 0; u.res -= cost; u.cds[id] = skv(u, id, 'cd'); doSkill(G, u, id, tg) }
  return 'ok';
}
function finishCast(G, u) {
  const c = u.cast; u.cast = null; let tg = c.tid ? G.byId[c.tid] : null;
  if (c.tid && (!tg || !tg.alive)) { u.act = ''; ev(G, { k: 'cancel', u: u.id }); return }
  if (u.res < c.cost) { u.act = ''; return }
  u.res -= c.cost; u.cds[c.id] = skv(u, c.id, 'cd'); doSkill(G, u, c.id, tg);
}
function stunMob(e, t) { if (e.kind === 'mob' && e.alive) { e.stun = Math.max(e.stun, t); if (e.bc && !e.bc.hard) e.bc = null } }
function doSkill(G, u, id, tg) {
  if (u.flags.charge && !SK[id].buff) addStk(u, 'charge', 4 + (u.flags.t_chargemax || 0), 4);
  u.act = 'skill'; u.actT = 0; u.actId = id; const m = 1 + skb(u, id, 'dmg'), foes = r => G.units.filter(e => e.team === 1 && e.alive && !e.reset && dist(u, e) - e.r <= r);
  if ((u.t2 || SK[id].t2) && tal2Do(G, u, id, tg, m)) { tal2After(G, u, id, tg); ev(G, { k: 'sk', u: u.id, id, t: tg ? tg.id : 0 }); return }      /* 天赋第二层以后改了用法的技能、招牌技能（21_tal2.js） */
  switch (id) {
    case 'w_shout': case 'pl_bless': case 'p_pray': case 'm_wit': case 'h_horn': case 'r_oil': G.pb[id] = PB_DUR; ev(G, { k: 'pbuff', id, u: u.id }); break;
    case 'w_slash': dealDmg(G, u, tg, 180 * m * (u.flags.exec && tg.hp < tg.hpMax * .3 ? 1.5 : 1), { phys: 1, melee: 1, thr: 1.5 }); gainRes(u, 10); if (u.flags.sunder && tg.alive) { const b = hasBuff(tg, 'sunder', u.id); addBuff(tg, 'sunder', 12, { n: Math.min(3, (b ? b.n : 0) + 1), by: u.id }) } u.act = 'atk'; break;
    case 'w_bash': dealDmg(G, u, tg, 70 * m, { phys: 1, melee: 1, thr: 2 }); tryIntr(G, u, tg); u.act = 'bash'; break;
    case 'w_taunt': case 'pl_taunt': { addBuff(tg, 'taunt', 5, { by: u.id }); let mx = 0; for (const k in tg.threat) if (tg.threat[k] > mx) mx = tg.threat[k]; tg.threat[u.id] = mx * 1.2 + 400; tg.target = u.id; engage(G, tg, u) } break;
    case 'w_quake': for (const e of foes(135)) { dealDmg(G, u, e, 260 * m, { phys: 1, thr: 3 }); stunMob(e, 2) } break;
    case 'w_wall': addBuff(u, 'wall', 6); break;
    case 'w_charge': u.dash = { tid: tg.id, t: 0 }; gainRes(u, 20); engage(G, tg, u); break;
    case 'pl_strike': dealDmg(G, u, tg, 190 * m, { melee: 1, thr: 1.6 }); if (u.flags.seal && tg.alive) { const b = hasBuff(tg, 'seal'); addBuff(tg, 'seal', 15, { n: Math.min(3, (b ? b.n : 0) + 1) }) } u.act = 'atk'; break;
    case 'pl_light': healU(G, u, tg, 520 * m); break;
    case 'pl_hammer': dealDmg(G, u, tg, 120 * m, { thr: 2 }); tryIntr(G, u, tg); stunMob(tg, 2); u.act = 'bash'; break;
    case 'pl_ground': G.fz.push({ id: G.nid++, k: 'holy', x: u.x, y: u.y, r: u.flags.bigground ? 137 : 105, t: 8, acc: 0, dmg: 55 * m, thr: 3, by: u.id }); break;
    case 'pl_ward': tg.shield = 900 * u.pow; tg.shieldT = 8; tg.wardBy = 0; break;
    case 'p_smite': addProj(G, u, tg, 'holy', 700, { dmg: 330 * m * u.pow }); if (u.flags.sear) addBuff(tg, 'sear', 8, { dps: 70 * m * u.pow, by: u.id, acc: 0 }); break;
    case 'p_mend': healU(G, u, tg, 620 * m); break;
    case 'p_purify': { const pb = hasBuff(tg, 'dot'); rmBuff(tg, 'dot'); if (pb && pb.fei) plagueBurst(G, tg, pb) } break;
    case 'p_hot': addBuff(tg, 'hot', 8 + skb(u, id, 'dur'), { hps: 120 * m * u.pow, by: u.id, acc: 0 }); break;
    case 'p_ward': tg.shield = 700 * m * u.pow; tg.shieldT = 12; tg.wardBy = 0; if (u.flags.wardmend) healU(G, u, tg, tg.hpMax * .08, 1); break;
    case 'p_prayer': for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) healU(G, u, p, 380 * m); break;
    case 'm_bolt': addProj(G, u, tg, 'fire', 620, { dmg: 560 * m * u.pow, hs: u.flags.hotstreak ? 1 : 0 }); break;
    case 'm_counter': tryIntr(G, u, tg); engage(G, tg, u); break;
    case 'm_ice': addProj(G, u, tg, 'ice', 780, { dmg: 190 * m * u.pow, slow: 3 }); break;
    case 'm_ring': for (const e of foes(150)) { dealDmg(G, u, e, 180 * m, {}); if (e.kind === 'mob' && e.alive) addBuff(e, 'root', 3) } break;
    case 'm_blink': case 'h_roll': {
      let dx = u.mx, dy = u.my; const L = id === 'h_roll' ? 150 : 175;
      if (dx === 0 && dy === 0) { dx = dcos(u.face); dy = dsin(u.face); if (id === 'h_roll') { dx = -dx; dy = -dy } }
      const ox = u.x, oy = u.y; u.x += dx * L; u.y += dy * L; clampB(G, u); rmBuff(u, 'slow'); u.px = u.x; u.py = u.y; ev(G, { k: 'blink', u: u.id, ox, oy, roll: id === 'h_roll' ? 1 : 0 });
    } break;
    case 'm_meteor': G.proj.push({ id: G.nid++, k: 'meteor', x: tg.x, y: tg.y, px: tg.x, py: tg.y, t: .5, s: u.id, tid: tg.id, dmg: 1250 * m * u.pow }); engage(G, tg, u); break;
    case 'h_aim': addProj(G, u, tg, 'arrow', 950, { dmg: 360 * m * u.pow, phys: 1, big: 1 }); u.steady = 0; u.act = 'shoot'; break;
    case 'h_quick': addProj(G, u, tg, 'arrow', 950, { dmg: 170 * m * u.pow, phys: 1 }); if (u.flags.steady) u.steady = 1; if (u.flags.venomshot) addBuff(tg, 'poison', 6, { dps: 80 * m * u.pow, by: u.id, acc: 0 }); u.act = 'shoot'; break;
    case 'h_trap': G.traps.push({ id: G.nid++, x: u.x, y: u.y, r: 46, t: 20, by: u.id, root: 4 + skb(u, id, 'dur'), dmg: 100 * u.pow, boom: u.flags.boomtrap ? 300 * u.pow : 0 }); break;
    case 'h_conc': dealDmg(G, u, tg, 80 * m, { phys: 1 }); tryIntr(G, u, tg); if (tg.kind === 'mob' && tg.alive) addBuff(tg, 'slow', 3); u.act = 'shoot'; break;
    case 'h_rain': G.fz.push({ id: G.nid++, k: 'rain', x: tg.x, y: tg.y, r: 110, t: 3, acc: 0, dmg: 130 * m, thr: 1, by: u.id }); engage(G, tg, u); u.act = 'shoot'; break;
    case 'r_cut': dealDmg(G, u, tg, 98 * m, { phys: 1, melee: 1 }); u.cp = Math.min(5, (u.cp || 0) + 1); u.act = 'atk'; if (u.flags.venom && tg.alive && G.rnd() < .3) { const pz = hasBuff(tg, 'poison', u.id); if (pz) dealDmg(G, u, tg, pz.dps, { raw: 1 }) } break;
    case 'r_poison': addBuff(tg, 'poison', 12 + skb(u, id, 'dur'), { dps: 60 * m * u.pow, by: u.id, acc: 0 }); engage(G, tg, u); u.cp = Math.min(5, (u.cp || 0) + 1); u.act = 'atk'; break;
    case 'r_kick': dealDmg(G, u, tg, 50 * m, { phys: 1, melee: 1 }); tryIntr(G, u, tg); u.act = 'atk'; break;
    case 'r_step': { if (u.flags.shcrit) addBuff(u, 'shcrit', 4); const ox = u.x, oy = u.y, d = tg.r + u.r + 6; u.x = tg.x - dcos(tg.face) * d; u.y = tg.y - dsin(tg.face) * d; clampB(G, u); u.px = u.x; u.py = u.y; u.face = tg.face; ev(G, { k: 'blink', u: u.id, ox, oy }) } break;
    case 'r_evade': addBuff(u, 'evade', 4 + skb(u, id, 'dur')); break;
    case 'r_exec': { const n = Math.max(1, u.cp || 0); u.cp = 0; dealDmg(G, u, tg, (50 + 72 * n) * m * (tg.hp < tg.hpMax * .35 ? 1.6 : 1), { phys: 1, melee: 1 }); ev(G, { k: 'finish', u: u.id, n }); u.act = 'atk' } break;
    /* —— 天赋学到的 —— */
    case 'w_reflect': addBuff(u, 'reflect', 4); break;
    case 'w_cleave': { const b = hasBuff(tg, 'sunder', u.id); dealDmg(G, u, tg, 270 * m * (1 + .2 * (b ? b.n : 0)) * (tg.hp < tg.hpMax * .3 ? 1.5 : 1), { phys: 1, melee: 1 }); u.act = 'atk' } break;
    case 'w_rage': addBuff(u, 'berserk', 10); break;
    case 'pl_shield': addBuff(u, 'immune', 3); break;
    case 'pl_dawn': for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) healU(G, u, p, 420 * m); break;
    case 'pl_judge': { const b = hasBuff(tg, 'seal'), n = b ? b.n : 0; if (b) b.t = 0; dealDmg(G, u, tg, (200 + 130 * n) * m, {}); if (tg.alive) addBuff(tg, 'judged', 8) } break;
    case 'h_pierce': { const a = datan2(tg.y - u.y, tg.x - u.x), cs = dcos(a), sn = dsin(a); for (const e of G.units) if (e.team === 1 && e.alive && !e.reset) { const dx = e.x - u.x, dy = e.y - u.y, al = dx * cs + dy * sn, pe = Math.abs(-dx * sn + dy * cs); if (al > 0 && al < 540 && pe < 26 + e.r) dealDmg(G, u, e, 450 * m, { phys: 1 }) } ev(G, { k: 'pierce', u: u.id, a }); u.act = 'shoot' } break;
    case 'h_bite': { const p = u.pet; p.x = tg.x - dcos(u.face) * (tg.r + 20); p.y = tg.y - dsin(u.face) * (tg.r + 20); p.act = 'atk'; p.actT = 0; p.tid = tg.id; dealDmg(G, u, tg, 220 * m * p.k, { phys: 1 }); if (tg.alive) addBuff(tg, 'bleed', 8, { dps: 60 * m * u.pow * p.k, by: u.id, acc: 0 }) } break;
    case 'h_bomb': G.proj.push({ id: G.nid++, k: 'meteor', x: tg.x, y: tg.y, px: tg.x, py: tg.y, t: 1, s: u.id, tid: tg.id, dmg: 520 * m * u.pow }); engage(G, tg, u); u.act = 'shoot'; break;
    case 'r_stab': dealDmg(G, u, tg, 235 * m, { phys: 1, melee: 1, crit: behind(u, tg) ? 1 : 0 }); u.cp = Math.min(5, (u.cp || 0) + 2); u.act = 'atk'; break;
    case 'r_cloud': G.fz.push({ id: G.nid++, k: 'cloud', x: tg.x, y: tg.y, r: 110, t: 8, acc: 0, dmg: 78 * m, thr: 1, by: u.id }); engage(G, tg, u); break;
    case 'r_flurry': addBuff(u, 'flurry', 8); break;
    case 'p_bloom': for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) addBuff(p, 'hot', 10, { hps: 60 * m * u.pow, by: u.id, acc: 0 }); break;
    case 'p_bell': addBuff(tg, 'bell', 5); break;
    case 'p_drain': addBuff(tg, 'drain', 6, { dps: 150 * m * u.pow, by: u.id, acc: 0, leech: .5 }); engage(G, tg, u); break;
    case 'm_pyro': addProj(G, u, tg, 'fire', 620, { dmg: 1300 * m * u.pow, hs: u.flags.hotstreak ? 1 : 0, big: 1 }); addBuff(tg, 'pyro', 6, { dps: 60 * m * u.pow, by: u.id, acc: 0 }); break;
    case 'm_freeze': for (const e of foes(170)) { dealDmg(G, u, e, 420 * m, {}); if (e.kind === 'mob' && e.alive) addBuff(e, 'root', 4); else if (e.alive) addBuff(e, 'slow', 4) } break;
    case 'm_chain': { let cur = tg; const hit = []; for (let i = 0; i < 4 && cur; i++) { dealDmg(G, u, cur, 285 * m, {}); hit.push(cur.id); let nx = null, bd = 220; for (const e of G.units) if (e.team === 1 && e.alive && !e.reset && hit.indexOf(e.id) < 0) { const d = dist(cur, e); if (d < bd) { bd = d; nx = e } } cur = nx } ev(G, { k: 'chain', u: u.id, ids: hit }) } break;
  }
  if (u.t2) tal2After(G, u, id, tg);      /* 天赋第二层以后：放完技能顺手的事（21_tal2.js） */
  ev(G, { k: 'sk', u: u.id, id, t: tg ? tg.id : 0 });
}
/* ---------- 仇恨：谁最招恨打谁 ---------- */
function pickTarget(G, e) {
  const tb = hasBuff(e, 'taunt'); if (tb) { const t = G.byId[tb.by]; if (t && t.alive) { e.target = t.id; return t } }
  let cur = G.byId[e.target]; if (cur && (!cur.alive || cur.team === e.team)) cur = null;
  let best = null, bv = -1; for (const p of G.party) if (p.alive) { const v = e.threat[p.id] || 0; if (v > bv) { bv = v; best = p } }
  if (!best) return null;
  if (bv <= 0) { let bd = 1e9; for (const p of G.party) if (p.alive) { const d = dist(e, p); if (d < bd) { bd = d; best = p } } }
  if (!cur) { e.target = best.id; return best }
  if (best !== cur && bv > (e.threat[cur.id] || 0) * 1.15 + 60) { e.target = best.id; return best }
  return cur;
}
/* ---------- 怪：闲逛、被惊动、追人、放招、脱战回家 ---------- */
function spawnAdds(G, e, a) {
  const P = G.player;
  for (let i = 0; i < a.cnt; i++) {
    const ang = e.face + PI + (i - (a.cnt - 1) / 2) * 1.15, ad = mkMob(G, a.mob, e.lv, e.x + dcos(ang) * (e.r + 90), e.y + dsin(ang) * (e.r + 90), { hpK: a.hpK || 1, dmgK: e.pow / lvK(e.lv), sumBy: e.id, face: ang });
    ad.stun = .9; ad.idx = i; ad.prio = 2; clampB(G, ad); ad.px = ad.x; ad.py = ad.y; ad.hx = e.hx; ad.hy = e.hy; ad.combat = true; ad.combatT = G.t;
    const pool = G.party.filter(p => p.alive && p !== G.tank), p = i === 0 && P.alive && P !== G.tank ? P : pool.length ? pool[Math.floor(G.rnd() * pool.length)] : G.party.find(q => q.alive); if (p) addThreat(ad, p, 150);
  }
  G.addsT = G.t; ev(G, { k: 'adds', by: e.id });
}
function mobCastDone(G, e, c) {
  const a = c.ab;
  if (c.el) return eliteCastDone(G, e, c);      /* 精英的新招：跃扑、飞钩（16_anim.js） */
  if (c.id === 'pcharge') {      // 冲出去：路上有柱子就撞在柱子上，晕、露破绽，柱子碎一阵子
    const ox = e.x, oy = e.y, L = Math.max(0, c.len - e.r); e.x += dcos(c.ang) * L; e.y += dsin(c.ang) * L; clampB(G, e); ev(G, { k: 'rush', u: e.id, ox, oy });
    if (c.pil >= 0) { const p = G.pillars[c.pil]; p.t = 22; e.stun = a.stun; e.vulnT = a.stun; e.vulnK = a.vuln; e.swing = null; e.act = 'stag'; e.actT = 0; ev(G, { k: 'pillar', u: e.id, x: p.x, y: p.y }) }
  }
  else if (c.id === 'line') { const ox = e.x, oy = e.y; e.x += dcos(c.ang) * (a.len - e.r); e.y += dsin(c.ang) * (a.len - e.r); clampB(G, e); ev(G, { k: 'rush', u: e.id, ox, oy }) }
  else if (c.id === 'cast') {
    if (a.eff === 'bolt') { const t = G.byId[c.tid]; if (t && t.alive) addProj(G, e, t, 'vbolt', 560, { dmg: a.dmg * e.pow * e.dmgK }) }
    else if (a.eff === 'shock') { G.st.shock++; if (G.intr && !G.intr.done && G.intr.who === 'player') G.st.miss++; ev(G, { k: 'shock', u: e.id }); for (const p of G.party) if (p.alive) dealDmg(G, e, p, p.hpMax * a.pct * e.dmgK, { raw: 1 }); e.stacks++; e.dmgK *= 1.08 }
    else if (a.eff === 'heal') { let low = null, lv = 1; for (const m of G.units) if (m.team === 1 && m.alive && m.hp / m.hpMax < lv) { lv = m.hp / m.hpMax; low = m } if (low) { const v = Math.min(low.hpMax - low.hp, Math.round(low.hpMax * a.pct)); low.hp += v; ev(G, { k: 'mheal', t: low.id, v }) } }
  } else if (c.id === 'summon') spawnAdds(G, e, a);
  else if (c.id === 'los' || c.id === 'chain') mech2CastDone(G, e, c);
  else if (G.raid) mech3CastDone(G, e, c);      /* 团本的读条 */
}
function mobAbil(G, e, ab, tg, reach) {
  const a = ab.a, K = e.pow * e.dmgK, P = G.player; e.wind = a.wind || a.cast || 1.2;
  if (ELITE_K[a.k]) return eliteAbil(G, e, ab, tg);      /* 精英的新招：跃扑、飞钩、裂地（16_anim.js） */
  switch (a.k) {
    case 'cone': if (!reach) return false; e.bc = { id: 'cone', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1 }; addZone(G, { kind: 'cone', x: e.x, y: e.y, r: a.range, a: e.face, half: a.half, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n }); e.act = 'cleave'; break;
    case 'pbaoe': if (!reach) return false; e.bc = { id: 'pbaoe', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1 }; addZone(G, { kind: 'circle', x: e.x, y: e.y, r: a.r, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n }); e.act = 'spin'; break;
    case 'circleT': {
      let pool = G.party.filter(p => p.alive && (a.self || p.id !== e.target)); if (!pool.length) pool = G.party.filter(p => p.alive); if (!pool.length) return false; e.starN++;
      const n = Math.min(pool.length, a.cnt + (a.more && G.rnd() < a.more ? 1 : 0) + (a.star && e.sumI > 0 ? 1 : 0));
      for (let i = 0; i < n; i++) { const j = i + Math.floor(G.rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t }
      if (e.starN % 2 === 1 && P.alive && (a.self || P.id !== e.target) && pool.indexOf(P) >= n) pool[0] = P;      // 隔一次必点玩家一次
      for (let i = 0; i < n; i++) addZone(G, { kind: 'circle', x: pool[i].x, y: pool[i].y, r: a.r, t: a.delay + i * .12, dmg: a.dmg * K, s: e.id, n: a.n, star: a.star ? 1 : 0 });
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'mcast', id: 'circleT', u: e.id, n: a.n }); return true;
    }
    case 'line': {
      let t = tg; if (a.pick === 'far') { let bd = -1; for (const p of G.party) if (p.alive) { const d = dist(e, p); if (d > bd) { bd = d; t = p } } }
      const ang = datan2(t.y - e.y, t.x - e.x); e.face = ang; e.bc = { id: 'line', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1, ang, ab: a };
      addZone(G, { kind: 'line', x: e.x, y: e.y, a: ang, len: a.len, w: a.w, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n, stun: a.stun || 0 }); e.act = 'charge';
    } break;
    case 'cast':
      if (a.eff === 'heal') { let need = false; for (const m of G.units) if (m.team === 1 && m.alive && m.hp < m.hpMax * .7) need = true; if (!need) { ab.t = 1.5; return false } }
      e.bc = { id: 'cast', n: a.n, t: 0, dur: a.cast, intr: a.intr ? 1 : 0, ab: a, tid: tg.id }; if (a.intr) setIntrDuty(G, e); e.act = 'cast'; break;
    case 'dot': { const pool = G.party.filter(p => p.alive && p.id !== e.target && !hasBuff(p, 'dot')); if (!pool.length) return false; const p = pool[Math.floor(G.rnd() * pool.length)]; addBuff(p, 'dot', a.t, { pct: a.pct, acc: 0 }); ev(G, { k: 'dot', t: p.id, n: a.n }); return true }
    case 'fixate': {      // 追猎：隔一次必盯玩家一次（玩家是坦克就不盯）
      const pool = G.party.filter(p => p.alive && p !== G.tank); if (!pool.length) return false; e.fixN = (e.fixN || 0) + 1;
      let t = pool[Math.floor(G.rnd() * pool.length)]; if (e.fixN % 2 === 1 && P.alive && P !== G.tank) t = P;
      e.fix = { id: t.id, t: a.t, a }; e.spd *= a.spdK; e.vulnT = a.t; e.vulnK = a.vuln; e.act = 'raise'; e.actT = 0; ev(G, { k: 'fixate', u: e.id, t: t.id, n: a.n }); return true;
    }
    case 'pcharge': {     // 冲撞：先瞄，瞄的时候线跟着人转；最后半秒锁死
      let pool = G.party.filter(p => p.alive && p !== G.tank); if (!pool.length) pool = G.party.filter(p => p.alive); if (!pool.length) return false; e.pcN = (e.pcN || 0) + 1;
      let t = pool[Math.floor(G.rnd() * pool.length)]; if (e.pcN % 2 === 1 && P.alive && P !== G.tank) t = P;
      const ang = datan2(t.y - e.y, t.x - e.x); e.face = ang; e.bc = { id: 'pcharge', n: a.n, t: 0, dur: a.aim, intr: 0, hard: 1, ang, ab: a, tid: t.id, len: a.len, pil: -1 };
      addZone(G, { kind: 'line', x: e.x, y: e.y, a: ang, len: a.len, w: a.w, t: a.aim, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n, stun: 1.5, pc: 1 }); e.act = 'charge'; e.actT = 0; ev(G, { k: 'pcharge', u: e.id, t: t.id, n: a.n }); return true;
    }
    case 'soak': {
      const pool = G.party.filter(p => p.alive && p !== G.tank), t = pool.length ? pool[Math.floor(G.rnd() * pool.length)] : G.party.find(p => p.alive); if (!t) return false;
      addZone(G, { kind: 'soak', x: t.x, y: t.y, r: a.r, t: a.delay, dmg: a.dmg * K, s: e.id, n: a.n }); e.act = 'raise'; e.actT = 0; ev(G, { k: 'soak', u: e.id, n: a.n }); return true;
    }
    case 'pads': {
      const free = G.pads.filter(p => !(p.on > 0)); if (free.length < a.cnt) return false; const n = a.cnt + (e.hp < e.hpMax * .5 ? 1 : 0), lit = [];
      for (let i = 0; i < n && free.length; i++) { const p = free.splice(Math.floor(G.rnd() * free.length), 1)[0]; p.on = p.dur = a.t; p.p = 0; p.need = a.need; p.pct = a.pct * e.dmgK; p.by = 0; p.me = 0; p.s = e.id; lit.push(p) }
      if (P.alive && P !== G.tank) { let b = lit[0]; for (const p of lit) if (len2(p.x - P.x, p.y - P.y) < len2(b.x - P.x, b.y - P.y)) b = p; b.me = 1 }      // 离玩家最近的那块留给玩家
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'pads', u: e.id, n: a.n }); return true;
    }
    case 'beam': G.beam = { x: e.x, y: e.y, a: e.face, om: a.om * (G.rnd() < .5 ? 1 : -1), half: a.half, len: a.len, warm: a.warm, t: a.t, pct: a.pct * e.dmgK, acc: 0, s: e.id }; e.bc = { id: 'beam', n: a.n, t: 0, dur: a.warm + a.t, intr: 0, hard: 1, ab: a }; e.act = 'cast'; ev(G, { k: 'beam', u: e.id }); break;
    default: return mech2Abil(G, e, ab, tg);      // 第二个副本的机制
  }
  e.actT = 0; ev(G, { k: 'mcast', id: a.k, u: e.id, n: a.n, eff: a.eff || '', intr: a.intr ? 1 : 0 });
  return true;
}
function mobReset(G, e) {
  e.combat = false; e.threat = {}; e.reset = true; e.bc = null; e.swing = null; e.target = 0; e.buffs.length = 0; e.sumI = 0; e.frz = 0; e.atkK = 1; if (e.fix) { e.spd /= e.fix.a.spdK; e.fix = null } e.vulnT = 0; e.addsN = 0; e.guardK = 0; if (e.kind === 'boss') { G.beam = null; for (const p of G.pads) p.on = 0 }
  if (e.kind === 'boss' && G.marks) mech2Reset(G, e);
  if (e.kind === 'boss' && G.raid) mech3Reset(G, e);
  if (e.kind === 'boss') mech4Reset(G, e);      /* 第三个小副本 */
  if (e.kind === 'boss') mech5Reset(G, e);      /* 第四个小副本 */
  if (G.m6) mech6Reset(G, e);      /* 第五个小副本（23_mech6.js） */
  if (G.m7) mech7Reset(G, e);      /* 天倾墟（23_mech7.js） */
  for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1);
  for (const ab of e.abil) ab.t = ab.a.first !== undefined ? ab.a.first : ab.a.cd ? ab.a.cd * .5 : 0;
  if (e.sumBy) kill(G, e, null);
}
/* ---------- 首领的机制（0.5）：追猎、帮手、冲撞撞柱、分摊、踩水晶、扫场光束、核心暴露 ---------- */
function bossAdds(G, e, D) {      // 召出来的小怪还活着几只：活着时首领减伤（guard）；死光那一下露破绽（expose）
  if (e.sumAb === undefined) e.sumAb = (D.abil || []).find(a => a.k === 'summon') || null; const sa = e.sumAb; if (!sa || !(sa.guard || sa.expose)) return;
  let n = 0; for (const m of G.units) if (m.alive && m.sumBy === e.id) n++;
  if (e.addsN > 0 && n === 0 && sa.expose) { e.vulnT = sa.expose; e.vulnK = sa.vuln; ev(G, { k: 'expose', u: e.id, t: sa.expose }) }
  e.addsN = n; e.guardK = n > 0 && sa.guard ? sa.guard : 0;
}
function aimCharge(G, e, c) {     // 瞄准：线跟着人转；路上最近的那根柱子会把线截短（柱子后面是安全的）
  const a = c.ab, t = G.byId[c.tid]; if (t && t.alive) { c.ang = datan2(t.y - e.y, t.x - e.x); e.face = c.ang }
  const cs = dcos(c.ang), sn = dsin(c.ang); let L = a.len, pi = -1;
  for (let i = 0; i < G.pillars.length; i++) { const p = G.pillars[i]; if (p.t > 0) continue; const dx = p.x - e.x, dy = p.y - e.y, al = dx * cs + dy * sn, pe = Math.abs(-dx * sn + dy * cs); if (al > e.r && al < L && pe < p.r + a.w * .5 - 10) { L = al; pi = i } }
  c.len = pi >= 0 ? L - 4 : a.len; c.pil = pi;
  for (const z of G.zones) if (z.pc && z.s === e.id) { z.a = c.ang; z.len = c.len }
}
function soakHit(G, z) {
  const src = G.byId[z.s] || null, ins = G.party.filter(u => u.alive && len2(u.x - z.x, u.y - z.y) <= z.r + 6); ev(G, { k: 'soaked', n: ins.length, x: z.x, y: z.y, r: z.r });
  if (ins.length) for (const u of ins) dealDmg(G, src, u, z.dmg / ins.length, { raw: 1 }); else for (const u of G.party) if (u.alive) dealDmg(G, src, u, z.dmg * .5, { raw: 1 });
}
function mechTick(G, dt) {
  if (G.dg && G.dg.m7) mech7Tick(G, dt);      /* 第二个团本「天倾墟」（23_mech7.js） */
  if (G.m6) mech6Tick(G, dt);      /* 第五个小副本「北极天柜」（23_mech6.js） */
  for (const p of G.pillars) if (p.t > 0) p.t -= dt;
  const P = G.player;
  for (const p of G.pads) if (p.on > 0) {
    // 派人去踩：电脑队友里挑最近的（治疗尽量不派）；开着自动时玩家也算。手动时留给玩家的那块先等 3.5 秒，玩家没去再派电脑
    const by = G.byId[p.by];
    if ((!by || !by.alive) && !(p.me && !G.auto && p.dur - p.on < 3.5 && P.alive && p.p <= 0)) {
      let best = null, bd = 1e9; for (const q of G.party) if (q.alive && q !== G.tank && (q.kind === 'bot' || G.auto) && !G.pads.some(o => o !== p && o.on > 0 && o.by === q.id)) { const d = len2(q.x - p.x, q.y - p.y) + (roleOf(q) === 'heal' ? 170 : 0); if (d < bd) { bd = d; best = q } }
      p.by = best ? best.id : 0;
    }
    let st = false; for (const u of G.party) if (u.alive && len2(u.x - p.x, u.y - p.y) <= p.r) { st = true; break }
    if (st) { p.p += dt; if (p.p >= p.need) { p.on = 0; p.by = 0; ev(G, { k: 'padOk', i: p.i, x: p.x, y: p.y }); continue } }
    p.on -= dt; if (p.on <= 0) { p.on = 0; p.by = 0; const src = G.byId[p.s] || null; ev(G, { k: 'padBoom', i: p.i, x: p.x, y: p.y }); for (const u of G.party) if (u.alive) dealDmg(G, src, u, u.hpMax * p.pct, { raw: 1 }) }
  }
  const b = G.beam; if (b) {
    const src = G.byId[b.s]; if (!src || !src.alive || G.state !== 'play') G.beam = null; else if (b.warm > 0) b.warm -= dt;
    else { b.a += b.om * dt; b.t -= dt; b.acc += dt;
      if (b.acc >= .3) { b.acc -= .3; for (const u of G.party) if (u.alive) { const d = len2(u.x - b.x, u.y - b.y); if (d < b.len && d > 24 && Math.abs(angDiff(b.a, datan2(u.y - b.y, u.x - b.x))) < b.half + u.r / Math.max(70, d)) { dealDmg(G, src, u, u.hpMax * b.pct * dgStay(G, u, .4), { raw: 1 }); ev(G, { k: 'beamHit', t: u.id }) } } }
      if (b.t <= 0) G.beam = null }
  }
  mech2Tick(G, dt);
  if (G.raid) mech3Tick(G, dt);
  mech4Tick(G, dt);      /* 第三个小副本「黑水玄宫」（23_mech4.js） */
  mech5Tick(G, dt);      /* 第四个小副本「流波海墟」（23_mech5.js） */
}
/* 电脑队友（和开着自动的玩家）该干的活。返回 1 = 正在赶路；2 = 到位了，站着可以接着打；0 = 没活 */
function mechDuty(G, u) {
  if (u.skill !== undefined && !G.skD) return skillDuty(G, u);      /* 子：有水平的电脑——机制反应慢、偶尔漏、点名了往人堆里跑（21_skill.js） */
  if (G.m6) { const d6 = mech6Duty(G, u); if (d6) return d6 }      /* 第五个小副本 */
  if (G.m7) { const d7 = mech7Duty(G, u); if (d7) return d7 }      /* 天倾墟 */
  if (G.raid) { const d3 = mech3Duty(G, u); if (d3) return d3 }      /* 团本 */
  const d5 = mech5Duty(G, u); if (d5) return d5;      /* 第四个小副本 */
  const d2 = mech2Duty(G, u); if (d2) return d2;
  const d4 = mech4Duty(G, u); if (d4) return d4;      /* 第三个小副本 */
  const b = G.beam;
  if (b) { const d = len2(u.x - b.x, u.y - b.y), ua = datan2(u.y - b.y, u.x - b.x), sg = b.om > 0 ? 1 : -1, rel = angDiff(b.a, ua) * sg;      // 我在光前面多少弧度（顺着它转的方向）
    if (rel > -.05 && rel < 1.25 && d < b.len + 40) { const na = ua + sg * .55, r = clamp(d, 130, 220); moveTo(u, b.x + dcos(na) * r, b.y + dsin(na) * r, 3); return 1 } }
  for (const e of G.units) if (e.team === 1 && e.alive) {
    if (e.bc && e.bc.id === 'pcharge' && e.bc.tid === u.id) {      // 冲撞瞄着我：躲到离我最近的柱子背后
      let best = null, bd = 1e9; for (const p of G.pillars) if (p.t <= 0) { const d = len2(p.x - u.x, p.y - u.y); if (d < bd) { bd = d; best = p } }
      if (best) { const dx = best.x - e.x, dy = best.y - e.y, l = len2(dx, dy) || 1; return moveTo(u, best.x + dx / l * (best.r + 30), best.y + dy / l * (best.r + 30), 5) ? 2 : 1 }
    }
    if (e.fix && e.fix.id === u.id) {      // 被追：背着它跑，快到墙了就贴着墙切过去
      const dx = u.x - e.x, dy = u.y - e.y, d = len2(dx, dy) || 1, B = G.bounds, lim = (B.t === 'c' ? B.r : Math.min(B.w, B.h) / 2) - 110, cd = len2(u.x, u.y) || 1; let vx = dx / d, vy = dy / d;
      if (cd > lim) { const tx = -u.y / cd, ty = u.x / cd, sg = tx * vx + ty * vy >= 0 ? 1 : -1; vx = tx * sg - u.x / cd * .6; vy = ty * sg - u.y / cd * .6 }
      const l = len2(vx, vy) || 1; u.mx = vx / l; u.my = vy / l; return 1;
    }
  }
  if (u !== G.tank) {
    for (const z of G.zones) if (z.kind === 'soak') { if (len2(u.x - z.x, u.y - z.y) > z.r * .5) { moveTo(u, z.x + (u.id % 3 - 1) * 24, z.y + (u.id % 2 ? 18 : -18), 5); return 1 } return 2 }
    for (const p of G.pads) if (p.on > 0 && p.by === u.id) { if (len2(u.x - p.x, u.y - p.y) > p.r * .45) { moveTo(u, p.x, p.y, 5); return 1 } return 2 }
  }
  return 0;
}
/* ---------- 首领的机制（二）：第二个副本「凶水泽」 ----------
   火引（点名跑开）、焚天（躲石柱）、同命与换羽（两只一起打倒、轮流转火）、水火分界（半边场地轮流烧）、水幕与火婴（把小怪引到首领身边打爆）、九首连啼（连着三声都要打断）。
   写法跟上面一样：mech2Abil 出招、mech2Tick 每拍结算、mech2Duty 电脑队友（和开着自动的玩家）该去哪、mech2Target 该打谁。 */
function mech2Stage(G) {
  G.marks = []; G.half = null; G.twins = null; G.twinT = 0; G.twinG = 0;
  const tw = G.units.filter(e => e.team === 1 && e.def.twin);
  if (tw.length === 2) { tw.sort((a, b) => (a.def.swap ? 0 : 1) - (b.def.swap ? 0 : 1)); G.twins = tw; G.boss = tw[0]; G.twinG = tw[0].id }      // 带 swap 的那只（近身的）排前面，镜头和坦克都跟它
}
function mech2Reset(G, e) { G.marks.length = 0; G.half = null; e.veil = null; e.chain = null; e.down = 0; G.twinT = 0 }
function pickMarks(G, e, n, key) {      // 点 n 个人（不点坦克）。只点一个人的时候隔一次必点玩家一次；点两个以上本来就常点到，不用硬塞
  const P = G.player, pool = G.party.filter(p => p.alive && p !== G.tank); if (!pool.length) return pool; n = Math.min(n, pool.length); e[key] = (e[key] || 0) + 1;
  for (let i = 0; i < n; i++) { const j = i + Math.floor(G.rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t }
  if (n === 1 && e[key] % 2 === 1 && P.alive && P !== G.tank && pool.indexOf(P) >= n) pool[0] = P;
  pool.length = n; return pool;
}
function mech2Abil(G, e, ab, tg) {
  const a = ab.a, K = e.pow * e.dmgK;
  switch (a.k) {
    case 'brand': {      // 火引：点两个人，几秒后从他们身上炸开——炸的是旁边的人
      if (G.marks.length) return false; const who = pickMarks(G, e, a.cnt, 'brN'); if (!who.length) return false;
      who.forEach((p, i) => { G.marks.push({ id: p.id, t: a.t + i * .15, dur: a.t, r: a.r, dmg: a.dmg * K, self: a.self * K, s: e.id, n: a.n }); p.ai.flee = null });
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'brand', u: e.id, ids: who.map(p => p.id), n: a.n }); return true;
    }
    case 'los': {        // 焚天：读条放全场大火，石柱挡得住
      if (G.marks.length || !G.pillars.some(p => p.t <= 0)) return false;
      e.bc = { id: 'los', n: a.n, t: 0, dur: a.cast, intr: 0, hard: 1, ab: a }; e.swing = null; e.act = 'cast'; e.actT = 0; ev(G, { k: 'los', u: e.id, n: a.n }); return true;
    }
    case 'chain': {      // 九首连啼：连着读 cnt 次条
      if (G.half || e.veil) return false;
      e.chain = { a, left: a.cnt, i: 0, gap: 0, miss: 0 }; ev(G, { k: 'chain', u: e.id, n: a.n, cnt: a.cnt }); chainStep(G, e, 0); return true;
    }
    case 'half': {       // 水火分界：过场地正中画一条线，一边起火；下一次烧另一边
      if (e.veil || e.chain) return false; e.halfN = (e.halfN || 0) + 1;
      e.halfA = e.halfN % 2 === 1 ? Math.floor(G.rnd() * 4) * PI / 2 : e.halfA + PI;
      G.half = { x: 0, y: 0, a: e.halfA, warm: a.warm, wd: a.warm, t: a.t, dur: a.t, acc: 0, pct: a.pct * e.dmgK, s: e.id, n: a.n };
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'half', u: e.id, n: a.n }); return true;
    }
    case 'orbs': {       // 水幕：披上水幕，放出火婴各追一个人
      if (G.half || e.chain) return false; const who = pickMarks(G, e, a.cnt, 'orbN'); if (!who.length) return false;
      e.veil = { n: who.length, t: a.t, dur: a.t, a }; e.guardK = a.guard;
      who.forEach((p, i) => {
        const ang = datan2(p.y - e.y, p.x - e.x) + (i % 2 ? -1 : 1) * (1.25 + G.rnd() * .5), w = mkMob(G, a.mob, e.lv, e.x + dcos(ang) * (e.r + 340), e.y + dsin(ang) * (e.r + 340), { sumBy: e.id });
        clampB(G, w); w.px = w.x; w.py = w.y; w.orbT = p.id; w.orbA = a; w.stun = 1; w.combat = true; w.combatT = G.t; w.hx = e.hx; w.hy = e.hy;
      });
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'orbs', u: e.id, ids: who.map(p => p.id), n: a.n }); return true;
    }
  }
  return mech3Abil(G, e, ab, tg);      /* 团本的机制 */
}
function chainStep(G, e, dt) {      // 一声读完（或者被打断、晕完）接下一声
  const ch = e.chain, a = ch.a;
  if (ch.gap > 0) { ch.gap -= dt; return true }
  if (ch.left <= 0) { e.chain = null; ev(G, { k: 'chainEnd', u: e.id, miss: ch.miss, cnt: a.cnt }); return false }
  ch.left--; ch.i++; const P = G.player, can = P.alive && !!INTR_SK[P.cls] && P.sk.indexOf(INTR_SK[P.cls]) >= 0, mine = can && ch.i === 1;      // 一个人的打断技能来不及连用：第一声归玩家，后面两声归电脑
  e.bc = { id: 'chain', n: a.n + ' ' + ch.i + '/' + a.cnt, t: 0, dur: a.cast, intr: 1, ab: a }; e.swing = null; e.act = 'cast'; e.actT = 0; e.wind = a.cast;
  G.castN++; G.intr = { eid: e.id, who: mine ? 'player' : 'bots', at: .3 + G.rnd() * .35, backup: mine ? (G.rnd() < .6 ? .87 : 0) : 0, done: 0 };
  ev(G, { k: 'wailCast', u: e.id, i: ch.i, cnt: a.cnt, mine: mine ? 1 : 0 }); return true;
}
function losSafe(G, e, u) {      // 石柱挡在首领和我中间
  const dx = u.x - e.x, dy = u.y - e.y, d = len2(dx, dy); if (d < 1) return false; const cs = dx / d, sn = dy / d;
  for (const p of G.pillars) { if (p.t > 0) continue; const px = p.x - e.x, py = p.y - e.y, al = px * cs + py * sn, pe = Math.abs(-px * sn + py * cs); if (al > 0 && al < d && pe <= p.r + 8) return true }
  return false;
}
function mech2CastDone(G, e, c) {
  const a = c.ab;
  if (c.id === 'los') { const hit = G.party.filter(p => p.alive && !losSafe(G, e, p)); ev(G, { k: 'losDone', u: e.id, n: hit.length, me: hit.indexOf(G.player) >= 0 ? 1 : 0 }); for (const p of hit) { ev(G, { k: 'losHit', t: p.id }); dealDmg(G, e, p, p.hpMax * a.pct * e.dmgK, { raw: 1 }) } }
  else if (c.id === 'chain') {      // 这一声没断掉：全队掉血，它更凶一点
    const ch = e.chain; if (G.intr && !G.intr.done && G.intr.who === 'player') G.st.miss++; if (ch) { ch.miss++; ch.gap = .7 }
    ev(G, { k: 'wail', u: e.id }); e.stacks++; e.dmgK *= 1.06; for (const p of G.party) if (p.alive) dealDmg(G, e, p, p.hpMax * a.pct * e.dmgK, { raw: 1 });
  }
}
/* 同命：一只血打空了先「垂死」，另一只在时限内也倒下才算完；不然垂死的那只带着一截血站起来 */
function twinDown(G, e) {
  const tw = G.twins; if (!tw) return false; const o = tw[0] === e ? tw[1] : tw[0]; if (!o.alive || o.down > 0) return false;
  const S = tw[0].def.swap; e.hp = 1; e.down = S.down; e.stun = S.down; e.bc = null; e.swing = null; e.act = 'stag'; e.actT = 0; e.guardK = 0; e.vulnT = 0;
  for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1);
  ev(G, { k: 'twinDown', u: e.id, o: o.id, t: S.down }); return true;
}
function mech2Kill(G, u, src) {      // 挂在 kill 里：火婴死了炸开；同命的一只真死了，垂死的那只跟着倒
  if (u.def.orb && (src || u.orbHit)) orbBurst(G, u);
  const tw = u.def.twin ? G.twins : null; if (tw) { const o = tw[0] === u ? tw[1] : tw[0]; if (o.alive && o.down > 0) { o.down = 0; kill(G, o, src) } }
}
/* 火婴：只会朝被点名的人飘；碰到人就炸（疼）；被打爆也炸（轻）。炸的时候九婴在旁边，就炸掉一层水幕 */
function orbAI(G, e, dt) {
  if (e.stun > 0) return; let t = G.byId[e.orbT];
  if (!t || !t.alive) { let bd = 1e9; t = null; for (const p of G.party) if (p.alive) { const d = dist(e, p); if (d < bd) { bd = d; t = p } } if (!t) return; e.orbT = t.id }
  const dx = t.x - e.x, dy = t.y - e.y, d = len2(dx, dy) || 1; e.face = datan2(dy, dx);
  if (d <= e.r + t.r + 8) { e.orbHit = 1; kill(G, e, null); return }
  if (!hasBuff(e, 'root')) { e.mx = dx / d; e.my = dy / d }
}
function orbBurst(G, u) {
  const a = u.orbA, B = G.byId[u.sumBy], hit = u.orbHit ? 1 : 0, near = !!(B && B.alive && B.veil && dist(u, B) - B.r <= a.r);
  ev(G, { k: 'orbBoom', x: u.x, y: u.y, r: a.r, hit, near: near ? 1 : 0 });
  for (const p of G.party) if (p.alive && len2(p.x - u.x, p.y - u.y) <= a.r) dealDmg(G, B || null, p, p.hpMax * (hit ? a.hit : a.pop) * (B ? B.dmgK : 1), { raw: 1 });
  if (near && G.state === 'play') { B.veil.n--; if (B.veil.n <= 0) { B.veil = null; B.guardK = 0; B.vulnT = a.expose; B.vulnK = a.vuln; ev(G, { k: 'veilBreak', u: B.id, t: a.expose }) } else ev(G, { k: 'veilHit', u: B.id, left: B.veil.n }) }
}
function mech2Tick(G, dt) {
  // 火引：到点从带火的人身上炸开
  for (let i = G.marks.length - 1; i >= 0; i--) {
    const m = G.marks[i], u = G.byId[m.id], src = G.byId[m.s]; if (!u || !u.alive || !src || !src.alive) { G.marks.splice(i, 1); continue }
    m.t -= dt; if (m.t > 0) continue; G.marks.splice(i, 1); u.ai.flee = null;
    const hits = G.party.filter(p => p.alive && p !== u && len2(p.x - u.x, p.y - u.y) <= m.r);
    ev(G, { k: 'brandBoom', u: u.id, x: u.x, y: u.y, r: m.r, n: hits.length }); dealDmg(G, src, u, m.self, { raw: 1 }); for (const p of hits) dealDmg(G, src, p, m.dmg, { raw: 1 });
  }
  // 水火分界：先亮几秒，然后那半边每秒烧一次
  const h = G.half; if (h) {
    const src = G.byId[h.s]; if (!src || !src.alive || G.state !== 'play') G.half = null;
    else if (h.warm > 0) { h.warm -= dt; if (h.warm <= 0) ev(G, { k: 'halfOn' }) }
    else { h.t -= dt; h.acc += dt;
      if (h.acc >= 1) { h.acc -= 1; const nx = dcos(h.a), ny = dsin(h.a); for (const p of G.party) if (p.alive && (p.x - h.x) * nx + (p.y - h.y) * ny > 0) { ev(G, { k: 'halfHit', t: p.id }); dealDmg(G, src, p, p.hpMax * h.pct, { raw: 1 }) } }
      if (h.t <= 0) G.half = null }
  }
  // 水幕：到时间自己散（没炸穿就白挨了这么久）
  for (const e of G.units) if (e.veil && e.alive) { e.veil.t -= dt; if (e.veil.t <= 0) { ev(G, { k: 'veilEnd', u: e.id, left: e.veil.n }); e.veil = null; e.guardK = 0; for (const w of G.units) if (w.alive && w.sumBy === e.id && w.def.orb) kill(G, w, null) } }
  // 同命与换羽
  const tw = G.twins; if (tw) {
    const a = tw[0], b = tw[1], S = a.def.swap;
    for (const e of tw) if (e.alive && e.down > 0) { e.down -= dt; e.stun = Math.max(e.stun, .2); if (e.down <= 0) { e.down = 0; e.stun = 0; e.act = ''; const o = e === a ? b : a; e.hp = Math.round(e.hpMax * S.back); if (o.alive) o.hp = Math.max(o.hp, Math.round(o.hpMax * S.back)); G.twinT = Math.min(G.twinT, 2); ev(G, { k: 'twinUp', u: e.id }) } }      // 没赶上：它站起来，两只的血都回到同一条线上，从头再来
    if (a.alive && b.alive && (a.combat || b.combat)) {
      const dn = a.down > 0 ? a : b.down > 0 ? b : null;
      if (dn) { const o = dn === a ? b : a; o.guardK = 0; o.vulnT = .2; o.vulnK = S.vuln }      // 一只垂死：另一只护羽没了，全力打
      else {
        G.twinT -= dt; if (G.twinT <= 0) { G.twinT = S.t; G.twinG = G.twinG === a.id ? b.id : a.id; ev(G, { k: 'swap', g: G.twinG, o: G.twinG === a.id ? b.id : a.id }) }
        const g = G.twinG === a.id ? a : b, o = g === a ? b : a; g.guardK = S.guard; g.vulnT = 0; o.guardK = 0; o.vulnT = .2; o.vulnK = S.vuln;
      }
    }
  }
}
/* 带着火往哪跑：四周挑一个离队友最远、不在红圈和火里的落脚点 */
function fleeSpot(G, u, R) {
  let best = null, bs = -1e9; const h = G.half, g = { x: 0, y: 0, r: u.r };
  for (let i = 0; i < 12; i++) for (const k of [1, 1.7]) {
    const a = i * TAU / 12; g.x = u.x + dcos(a) * R * k; g.y = u.y + dsin(a) * R * k; clampB(G, g);
    let md = 400; for (const p of G.party) if (p.alive && p !== u) { const d = len2(p.x - g.x, p.y - g.y); if (d < md) md = d }
    let sc = md - len2(g.x - u.x, g.y - u.y) * .2; for (const z of G.zones) if (z.team === 0 && z.kind !== 'soak' && inZone(z, g.x, g.y, 14)) sc -= 300;
    if (h && (g.x - h.x) * dcos(h.a) + (g.y - h.y) * dsin(h.a) > -30) sc -= 300;
    const B = G.boss; if (B && B.alive && len2(g.x - B.x, g.y - B.y) < B.r + 60) sc -= 120;
    if (sc > bs) { bs = sc; best = { x: g.x, y: g.y } }
  }
  return best;
}
/* 机制要人待在原地的时候：不许用冲锋、影步这类自己贴上去的技能（让它们一直差一点冷却）；踩着红圈先让开 */
function dutyHold(u) { for (const id of ['w_charge', 'r_step']) if (u.sk.indexOf(id) >= 0 && !(u.cds[id] > .15)) u.cds[id] = .15 }
function dutyStand(G, u) {
  for (const z of G.zones) if (z.team === 0 && z.kind !== 'soak' && !(u === G.tank && z.kind === 'cone') && inZone(z, u.x, u.y, 16)) { escapeZone(G, u, z); return 1 }
  return 2;
}
/* 电脑队友（和开着自动的玩家）该干的活。返回 1 = 正在赶路（或者在躲红圈）；2 = 到位了站着打；0 = 没活 */
function mech2Duty(G, u) {
  const ai = u.ai;
  if (G.marks.length) {
    let mine = null; for (const m of G.marks) if (m.id === u.id) mine = m;
    if (mine) {      // 我带着火：跑到离所有队友都够远的地方再站住
      dutyHold(u); let near = false; for (const p of G.party) if (p.alive && p !== u && len2(p.x - u.x, p.y - u.y) < mine.r + 34) { near = true; break }
      if (!near) { ai.flee = null; return dutyStand(G, u) }
      if (!ai.flee || len2(ai.flee.x - u.x, ai.flee.y - u.y) < 10) ai.flee = fleeSpot(G, u, mine.r + 70);
      moveTo(u, ai.flee.x, ai.flee.y, 6); return 1;
    }
    if (u !== G.tank) for (const m of G.marks) {      // 带火的人没走开（多半是手动的玩家）：快炸了我自己让开
      const q = G.byId[m.id]; if (!q || !q.alive || m.t > 2.4) continue; const dx = u.x - q.x, dy = u.y - q.y, d = len2(dx, dy);
      if (d < m.r + 24) { dutyHold(u); if (d < 1) { u.mx = 1; u.my = 0 } else { u.mx = dx / d; u.my = dy / d } return 1 }
    }
  }
  for (const e of G.units) if (e.team === 1 && e.alive && e.bc && e.bc.id === 'los') {      // 焚天：躲到离我最近的石柱背后
    let best = null, bd = 1e9; for (const p of G.pillars) if (p.t <= 0) { const dx = p.x - e.x, dy = p.y - e.y, l = len2(dx, dy); if (l < e.r + p.r + 24) continue; const hx = p.x + dx / l * (p.r + 30), hy = p.y + dy / l * (p.r + 30), d = len2(hx - u.x, hy - u.y); if (d < bd) { bd = d; best = [hx, hy] } }
    if (best) { dutyHold(u); return moveTo(u, best[0], best[1], 6) ? 2 : 1 }
  }
  const h = G.half; if (h) {      // 水火分界：站到没烧的那半边；坦克走深一点，好把首领带过来；近战贴着首领靠安全的那一侧
    const nx = dcos(h.a), ny = dsin(h.a), dep = (u.x - h.x) * nx + (u.y - h.y) * ny, tank = u === G.tank; dutyHold(u);
    if (dep > (tank ? -150 : -28)) { const go = tank ? -215 : -75; moveTo(u, u.x - nx * (dep - go), u.y - ny * (dep - go), 4); return 1 }
    const A = CLS[u.cls].auto, B = G.boss;
    if (!tank && A && A.melee && B && B.alive) { const gx = B.x - nx * (B.r + u.r + 10), gy = B.y - ny * (B.r + u.r + 10); if ((gx - h.x) * nx + (gy - h.y) * ny < -28 && len2(gx - u.x, gy - u.y) > 22) { moveTo(u, gx, gy, 6); return 1 } }
    return dutyStand(G, u);
  }
  for (const w of G.units) if (w.team === 1 && w.alive && w.def.orb && w.orbT === u.id) {      // 火婴追我：绕到九婴背着火婴的那一侧，贴着九婴站
    const B = G.byId[w.sumBy]; if (!B || !B.alive || !B.veil) break;
    const dx = B.x - w.x, dy = B.y - w.y, l = len2(dx, dy) || 1, g = { x: B.x + dx / l * (B.r + u.r + 36), y: B.y + dy / l * (B.r + u.r + 36), r: u.r }; clampB(G, g);
    if (len2(g.x - u.x, g.y - u.y) > 26) { moveTo(u, g.x, g.y, 6); return 1 } return dutyStand(G, u);
  }
  return 0;
}
/* 该打谁。返回 null = 照平常的来 */
function mech2Target(G, u, tg, foes) {
  const tw = G.twins;
  if (tw) {
    const a = tw[0], b = tw[1], ok = e => e.alive && !(e.down > 0); if (!ok(a)) return ok(b) ? b : null; if (!ok(b)) return a;
    const open = a.guardK > 0 ? b : a, shut = open === a ? b : a, fo = open.hp / open.hpMax, fs = shut.hp / shut.hpMax, wait = fo < .1 && fs > fo + .1;
    if (u === G.tank) return wait && open === a ? b : a;      // 坦克平常贴着近身的那只；它快死了而另一只还早，就先去打另一只
    return wait ? shut : open;      // 没披护羽的那只快死了、另一只还剩一大截：先别打死它，不然来不及
  }
  let any = false, pick = null; const B = G.boss;
  for (const f of foes) if (f.def.orb) {
    any = true; if (u === G.tank || !B || !B.alive) continue; const a = f.orbA, t = G.byId[f.orbT], db = dist(f, B) - B.r;
    if (db <= a.r - 24) { pick = f; break }                                                                  // 飘到九婴身边了：打爆它
    if (!pick && t && t.alive && dist(t, B) - B.r > a.r - 10 && dist(f, t) < 250) pick = f;                  // 被点的人没往九婴那边走：别让它撞上人，远远地打掉
  }
  return any ? pick || (B && B.alive ? B : null) : null;
}
function mobAI(G, e, dt) {
  const D = e.def; e.mx = e.my = 0;
  if (D.orb) { orbAI(G, e, dt); return }      // 火婴自己一套走法（第二个副本）
  if (D.brood) { broodAI(G, e, dt); return }      /* 团本：鼍鼓叫出来的小鼍只往大鼍那儿爬（23_raid2.js） */
  if (e.reset) {      // 脱战：跑回原地，回满血
    const dx = e.hx - e.x, dy = e.hy - e.y, d = len2(dx, dy); e.hp = Math.min(e.hpMax, e.hp + e.hpMax * .25 * dt);
    if (d < 12) { e.reset = false; e.hp = e.hpMax } else { e.mx = dx / d * 1.7; e.my = dy / d * 1.7 } return;
  }
  if (!e.combat) {
    if (G.big) { raidIdle(G, e, dt); return }      /* 团本大地图：远的睡着、巡逻、走近了整窝冲过来 */
    if (G.kind === 'field') {
      const P = G.player, dx = P.x - e.x, dy = P.y - e.y;
      if (dx > 900 || dx < -900 || dy > 700 || dy < -700) return;
      if (P.alive && len2(dx, dy) < e.aggro * (P.lv - e.lv >= 4 ? .45 : 1)) { engage(G, e, P); return }
      const w = e.wand; w.t -= dt; if (w.t <= 0) { w.t = 4 + G.rnd() * 7; const a = G.rnd() * TAU, r = G.rnd() * 70; w.x = e.hx + dcos(a) * r; w.y = e.hy + dsin(a) * r }
      const wx = w.x - e.x, wy = w.y - e.y, wd = len2(wx, wy); if (wd > 6) { e.mx = wx / wd * .4; e.my = wy / wd * .4 }
    } else for (const p of G.party) if (p.alive && dist(p, e) < 235) { engage(G, e, p); break }
    return;
  }
  if (!e.enr && D.enrage && G.t - e.combatT >= D.enrage) { e.enr = 1; e.dmgK *= 2.5; ev(G, { k: 'enrage', u: e.id }) }
  if (e.vulnT > 0) e.vulnT -= dt; if (D.boss) bossAdds(G, e, D);
  if (e.swing) { e.swing.t -= dt; if (e.swing.t <= 0) { const t = G.byId[e.swing.tid]; e.swing = null; if (t && t.alive && dist(e, t) - t.r <= e.r + 60) { dealDmg(G, e, t, D.dmg * (e.fix && e.fix.id === t.id ? e.fix.a.hitK : 1), { phys: 1, melee: 1 }); ev(G, { k: 'smash', t: t.id, u: e.id }) } } }
  if (e.stun > 0) return;
  let tg = pickTarget(G, e); if (!tg) { mobReset(G, e); return }
  if (e.fix) { e.fix.t -= dt; const f = G.byId[e.fix.id]; if (e.fix.t <= 0 || !f || !f.alive) { e.spd /= e.fix.a.spdK; e.fix = null } else tg = f }
  if (G.kind === 'field' && len2(e.x - e.hx, e.y - e.hy) > 620) { mobReset(G, e); return }
  if (G.big && !D.boss && len2(e.x - e.hx, e.y - e.hy) > 1100) { mobReset(G, e); return }      /* 团本大地图：小怪追远了回家 */
  if (e.bc) { const c = e.bc; c.t += dt; if (c.id === 'pcharge' && c.t < c.dur - .45) aimCharge(G, e, c); if (c.t >= c.dur) { e.bc = null; mobCastDone(G, e, c) } return }
  if (e.chain && chainStep(G, e, dt)) return;
  const dx = tg.x - e.x, dy = tg.y - e.y, d = len2(dx, dy), want = datan2(dy, dx), tr = D.boss ? 2.6 : 7;
  e.face += clamp(angDiff(e.face, want), -tr * dt, tr * dt);
  // 血量到线：召小怪、发狂
  for (const ab of e.abil) {
    const a = ab.a;
    if (a.k === 'summon' && e.sumI < a.at.length && e.hp <= e.hpMax * a.at[e.sumI]) { e.sumI++; e.swing = null; e.bc = { id: 'summon', n: a.n, t: 0, dur: a.cast || 1.2, intr: 0, hard: 1, ab: a }; e.act = 'cast'; e.actT = 0; ev(G, { k: 'mcast', id: 'summon', u: e.id, n: a.n }); return }
    if (a.k === 'frenzy' && !e.frz && e.hp <= e.hpMax * a.at) { e.frz = 1; e.atkK = 1.5; ev(G, { k: 'frenzy', u: e.id }) }
  }
  const rg = D.ranged || 0, reach = rg ? d - tg.r <= rg : d - tg.r <= e.r + (D.boss ? 38 : 22);
  e.lock -= dt; for (const ab of e.abil) if (ab.a.cd) ab.t -= dt;
  if (e.lock <= 0 && !e.swing) for (const ab of e.abil) { const a = ab.a; if (a.cd && ab.t <= 0 && mobAbil(G, e, ab, tg, reach)) { ab.t = (a.cd2 && e.sumI > 0 ? a.cd2 : a.cd) + G.rnd() * (D.boss ? 2 : 1.5); e.lock = D.boss ? 1 : .6; return } }
  if (!reach) { if (!hasBuff(e, 'root')) { e.mx = dx / d; e.my = dy / d } return }
  if (D.noauto && rg) return;
  e.autoT -= dt * e.atkK;
  if (e.autoT <= 0 && !e.swing && Math.abs(angDiff(e.face, want)) < .9) {
    e.autoT = D.iv; e.act = rg ? 'shoot' : 'atk'; e.actT = 0;
    if (rg) addProj(G, e, tg, D.proj || 'arrow', 620, { dmg: D.dmg * e.pow * e.dmgK, phys: 1 });
    else e.swing = { t: D.boss ? .42 : .22, tid: tg.id };
  }
}
/* ---------- 电脑队友（开自动时玩家的角色也走这一套） ---------- */
function moveTo(u, x, y, stop) { const dx = x - u.x, dy = y - u.y, d = len2(dx, dy); if (d <= (stop || 6)) return true; u.mx = dx / d; u.my = dy / d; return false }
function escapeZone(G, u, z) {
  if (z.side !== undefined) return escapeSide(G, u, z);      /* 一排连着的圈：往线的侧面躲（16_anim.js） */
  let dx = u.x - z.x, dy = u.y - z.y; const d = len2(dx, dy);
  if (z.kind === 'circle') {
    if (d < 3) { const b = G.byId[z.s], bx = b ? u.x - b.x : 0, by = b ? u.y - b.y : 0, bd = len2(bx, by), c = len2(u.x, u.y); if (b && b.alive && bd < 170 && bd > 1) { dx = bx / bd; dy = by / bd } else if (c > 2) { dx = -u.x / c; dy = -u.y / c } else { dx = 1; dy = 0 } }
    else { dx /= d; dy /= d }
  } else { const side = angDiff(z.a, datan2(dy, dx)) >= 0 ? 1 : -1; dx = -dsin(z.a) * side; dy = dcos(z.a) * side }
  u.mx = dx; u.my = dy;
}
function wantIntr(G, u) {
  const I = G.intr, e = I && G.byId[I.eid]; if (!I || I.done || !e || !e.alive || !e.bc || !e.bc.intr) return null; const fr = e.bc.t / e.bc.dur;
  if (u === G.player) return (I.who === 'player' ? fr >= .35 : fr >= .9) ? e : null;
  if (u.skill !== undefined) return skillIntr(G, u, I, e, fr);      /* 子：打断归一个人，他可能晚了、漏了（21_skill.js） */
  return (I.who === 'bots' ? fr >= I.at : (I.backup > 0 && fr >= I.backup)) ? e : null;
}
function botPos(G, u, tg, A) {
  const ai = u.ai, C = CLS[u.cls];
  if (u === G.tank) {
    let cx = 0, cy = 0, n = 0; for (const p of G.party) if (p.alive && p !== u) { cx += p.x; cy += p.y; n++ }
    if (!n) { if (dist(u, tg) - tg.r > u.r + 26) moveTo(u, tg.x, tg.y, 8); return true }
    let dx = tg.x - cx / n, dy = tg.y - cy / n; const l = len2(dx, dy) || 1; dx /= l; dy /= l;
    const gx = tg.x + dx * (tg.r + u.r + 8), gy = tg.y + dy * (tg.r + u.r + 8);
    if (len2(gx - u.x, gy - u.y) > 30) moveTo(u, gx, gy, 8);
    return true;
  }
  if (C.auto && C.auto.melee) {
    let gx, gy;
    if (tg.kind === 'boss') { const ga = tg.face + PI + ai.slot; gx = tg.x + dcos(ga) * (tg.r + u.r + 10); gy = tg.y + dsin(ga) * (tg.r + u.r + 10) }
    else { const dx = u.x - tg.x, dy = u.y - tg.y, l = len2(dx, dy) || 1; gx = tg.x + dx / l * (tg.r + u.r + 8); gy = tg.y + dy / l * (tg.r + u.r + 8) }
    if (len2(gx - u.x, gy - u.y) > 24) moveTo(u, gx, gy, 8);
    return true;
  }
  const dxb = u.x - A.x, dyb = u.y - A.y, db = len2(dxb, dyb), front = A.kind === 'boss' && db < 310 && Math.abs(angDiff(A.face, datan2(dyb, dxb))) < 1.05;
  if (ai.goal && len2(ai.goal.x - u.x, ai.goal.y - u.y) < 14) ai.goal = null;
  if (!ai.goal) {
    if (tg !== A && dist(u, tg) - tg.r > C.rng - 30) { const dx = u.x - tg.x, dy = u.y - tg.y, l = len2(dx, dy) || 1, k = Math.min(l, 300); ai.goal = { x: tg.x + dx / l * k, y: tg.y + dy / l * k } }
    else if (A.alive && (db < 215 || db > 395 || front)) {
      const tk = G.tank, back = A.kind === 'boss' ? A.face + PI : (tk && tk.alive && tk !== u ? datan2(A.y - tk.y, A.x - tk.x) + PI : datan2(dyb, dxb)), ga = back + ai.slot + (G.rnd() - .5) * .3;
      const g = { x: A.x + dcos(ga) * 310, y: A.y + dsin(ga) * 310, r: 20 }; clampB(G, g); const l = len2(g.x - A.x, g.y - A.y);
      if (l >= 200 && len2(g.x - u.x, g.y - u.y) > 40) ai.goal = g;
    }
  }
  if (ai.goal) { moveTo(u, ai.goal.x, ai.goal.y, 8); return false }
  return true;
}
function botAct(G, u, tg, foes, still) {
  if (u.skill !== undefined && skillHold(G, u)) return;      /* 子：发呆的时候不出手（21_skill.js） */
  const ce = INTR_SK[u.cls] ? wantIntr(G, u) : null;
  if (ce) { const k = u.target; u.target = ce.id; castSk(G, u, INTR_SK[u.cls]); u.target = k }
  const near = r => { let n = 0; for (const f of foes) if (dist(u, f) - f.r <= r) n++; return n };
  { // 天赋学到的技能：条件到了就用
    const hurt = k => { let n = 0; for (const p of G.party) if (p.alive && p.hp < p.hpMax * k) n++; return n }, sd = hasBuff(tg, 'sunder', u.id), sl = hasBuff(tg, 'seal');
    const want = { w_reflect: () => u === G.tank && u.hp < u.hpMax * .7, w_cleave: () => !u.flags.sunder || (sd && sd.n >= 2) || tg.hp < tg.hpMax * .3, w_rage: () => tg.kind === 'boss' || foes.length > 1, pl_shield: () => u.hp < u.hpMax * .3,
      pl_dawn: () => hurt(.7) >= 2, pl_judge: () => !u.flags.seal || (sl && sl.n >= 3), h_pierce: () => still, h_bite: () => true, h_bomb: () => true, r_stab: () => (u.cp || 0) < 4, r_cloud: () => tg.hp > 900 * tg.pow, r_flurry: () => u.res < 45,
      p_bloom: () => hurt(.8) >= 2, p_bell: () => hurt(.45) >= 1, p_drain: () => tg.hp > 600 * tg.pow, m_pyro: () => still || u.hot, m_freeze: () => near(150) >= 2, m_chain: () => true };
    for (const id of u.sk) if (id && SK[id].tal && want[id] && want[id]() && castSk(G, u, id) === 'ok') { if (SK[id].gcd || SK[id].cast) return; break }
    if ((u.t2 || u.cls === 'priest' || u.cls === 'warrior') && tal2Bot(G, u, tg, foes, still, near, hurt)) return;      /* 天赋第二层以后学的、改了用法的技能，电脑怎么用（21_tal2.js） */
    if (u.flags.shcrit && dist(u, tg) - tg.r < 300) castSk(G, u, 'r_step');                                                  // 影袭：影步好了就用，换 4 秒必暴击
    if (u.flags.shatter && !hasBuff(tg, 'chill') && castSk(G, u, 'm_ice') === 'ok') return;                                   // 碎冰：先让目标挂着寒气
    if (u.cls === 'paladin' && roleOf(u) === 'heal' && still && hurt(.72) >= 1 && castSk(G, u, 'pl_light') === 'ok') return;
  }
  switch (u.cls) {
    case 'warrior': case 'paladin': {
      const W = u.cls === 'warrior';
      if (u === G.tank || G.party.length === 1) for (const f of foes) if (f.target !== u.id && !hasBuff(f, 'taunt') && G.t - f.combatT > .8 && !(G.tanks && G.tanks.indexOf(G.byId[f.target]) >= 0)) { const k = u.target; u.target = f.id; castSk(G, u, W ? 'w_taunt' : 'pl_taunt'); u.target = k; break }
      if (W) {
        if ((tg.bc && tg.bc.hard) || u.hp < u.hpMax * .45) castSk(G, u, 'w_wall');
        if (dist(u, tg) - tg.r > u.r + 60) castSk(G, u, 'w_charge');
        if (u.res >= 40 && (near(135) > 1 || u.res >= 78)) castSk(G, u, 'w_quake');
        castSk(G, u, 'w_slash');
      } else {
        if (u.hp < u.hpMax * .5) { u.ftarget = u.id; castSk(G, u, 'pl_ward') }
        if (u.cast || u.gcd > 0) return;
        if (still && u.hp < u.hpMax * .45 && G.party.length === 1) { u.ftarget = u.id; if (castSk(G, u, 'pl_light') === 'ok') return }
        if (near(100) > 0 && castSk(G, u, 'pl_ground') === 'ok') return;
        castSk(G, u, 'pl_strike');
      }
    } break;
    case 'mage': {
      if (u.cast || u.gcd > 0) return;
      if (!still) { castSk(G, u, 'm_ice'); return }
      if (near(120) > 0 && castSk(G, u, 'm_ring') === 'ok') return;
      if (tg.hp > 1500 * tg.pow && castSk(G, u, 'm_meteor') === 'ok') return;
      if (castSk(G, u, 'm_bolt') !== 'ok') castSk(G, u, 'm_ice');
    } break;
    case 'priest': {
      const ai = u.ai; let low = null, lv = 9, hurt = 0, dot = null;
      for (const p of G.party) if (p.alive) { const v = p.hp / p.hpMax; if (v < .72) hurt++; if (v < lv) { lv = v; low = p } if (!dot && hasBuff(p, 'dot')) dot = p }
      if (!low || u.cast || u.gcd > 0) return;
      if (dot) { if (!ai.dsp) ai.dsp = G.t + .9 + G.rnd() * 1.2; if (G.t >= ai.dsp) { u.ftarget = dot.id; if (castSk(G, u, 'p_purify') === 'ok') { ai.dsp = 0; return } } } else ai.dsp = 0;
      if (still && hurt >= 3 && castSk(G, u, 'p_prayer') === 'ok') return;
      const tk = G.tank || u;
      if (tk.alive && tk.shield <= 0 && tk.hp < tk.hpMax * .9 && foes.length) { u.ftarget = tk.id; if (castSk(G, u, 'p_ward') === 'ok') return }
      if (tk.alive && !hasBuff(tk, 'hot') && tk.hp < tk.hpMax * .95) { u.ftarget = tk.id; if (castSk(G, u, 'p_hot') === 'ok') return }
      u.ftarget = low.id;
      if (G.party.length === 1) {      // 一个人练级：血掉到一半再加，其余时间打
        if (lv < .5) { if (!hasBuff(u, 'hot') && castSk(G, u, 'p_hot') === 'ok') return; if (still && castSk(G, u, 'p_mend') === 'ok') return }
        if (still) castSk(G, u, 'p_smite'); return;
      }
      if (lv < .82) { if (still && castSk(G, u, 'p_mend') === 'ok') return; if (!hasBuff(low, 'hot') && lv < .7 && castSk(G, u, 'p_hot') === 'ok') return }
      if (still && lv >= .82 && u.res > u.resMax * .6) castSk(G, u, 'p_smite');
    } break;
    case 'hunter': {
      if (u.cast || u.gcd > 0) return;
      if (!still) { castSk(G, u, 'h_quick'); return }
      if (tg.hp > 1200 * tg.pow && castSk(G, u, 'h_rain') === 'ok') return;
      if (castSk(G, u, 'h_aim') !== 'ok') castSk(G, u, 'h_quick');
    } break;
    case 'rogue': {
      if (u.hp < u.hpMax * .85 && tg.target === u.id) castSk(G, u, 'r_evade');
      if (dist(u, tg) - tg.r > 120) castSk(G, u, 'r_step');
      if (u.gcd > 0) return;
      if (!hasBuff(tg, 'poison', u.id) && tg.hp > 500 * tg.pow && castSk(G, u, 'r_poison') === 'ok') return;
      if (((u.cp || 0) >= 4 || tg.hp < tg.hpMax * .08) && castSk(G, u, 'r_exec') === 'ok') return;
      castSk(G, u, 'r_cut');
    } break;
  }
}
function botAI(G, u, dt) {
  const ai = u.ai, C = CLS[u.cls]; u.mx = u.my = 0; if (u.dash || u.stun > 0) return;
  if (u.skill !== undefined && skillAI(G, u, dt)) return;      /* 子：发呆、开怪前乱跑、新来的人从入口跑进来（21_skill.js） */
  if (C.buff && !(G.pb[C.buff] > 30) && u.sk.indexOf(C.buff) >= 0 && !(u.cds[C.buff] > 0)) castSk(G, u, C.buff);
  const foes = []; let boss = null; for (const e of G.units) if (e.team === 1 && e.alive && e.combat) { foes.push(e); if (e.kind === 'boss') boss = e }
  if (G.big && !foes.length) { raidWalk(G, u, dt); return }      /* 团本大地图：不在打的时候跟着走、领队往前推 */
  if (!foes.length) {      // 开打前：坦克等一会儿去拉怪，其他人原地
    if (u === G.tank && !G.cleared && G.t - G.stageT > 2.2) { const e = nearestEnemy(G, u); if (e) { u.target = e.id; if (castSk(G, u, 'w_charge') !== 'ok') moveTo(u, e.x, e.y, e.r + u.r + 20) } }
    return;
  }
  if (G.kind === 'dungeon') { const md = mechDuty(G, u); if (md) { ai.goal = null; ai.dz = 0; if (md === 1 && u.cast) cancelCast(G, u); const t0 = G.byId[u.target]; botAct(G, u, t0 && t0.alive && t0.team === 1 ? t0 : foes[0], foes, md === 2); return } }
  let dz = null, dzT = 99; for (const z of G.zones) if (z.team === 0 && z.kind !== 'soak' && z.t < dzT && inZone(z, u.x, u.y, 16)) { dz = z; dzT = z.t }
  if (dz && !(u === G.tank && dz.kind === 'cone')) {
    if (!ai.dz) { ai.dz = 1; ai.react = .25 + G.rnd() * .4 + (G.rnd() < .05 ? .7 : 0) }
    if (u.skill !== undefined && ai.dz === 1) { ai.dz = 2; ai.react += skillReact(G, u) }      /* 子：反应慢的多站一会儿才走（21_skill.js） */
    ai.react -= dt;
    if (ai.react <= 0) { escapeZone(G, u, dz); ai.goal = null; if (u.cast) cancelCast(G, u); const t0 = G.byId[u.target]; botAct(G, u, t0 && t0.alive && t0.team === 1 ? t0 : foes[0], foes, false); return }
  } else ai.dz = 0;
  // 目标：会加血的怪 > 会读条的怪和召出来的小怪 > 别的 > 首领
  let tg = foes[0], bp = -1; for (const f of foes) { const p = f.prio || f.def.prio || (f.kind === 'boss' ? 0 : 1); if (p > bp) { bp = p; tg = f } }
  if (u === G.tank) tg = boss || tg;
  else if (tg.sumBy && G.t - (G.addsT || 0) < ai.addDelay) tg = boss || tg;
  if (G.kind === 'dungeon') tg = mech2Target(G, u, tg, foes) || tg;      // 第二个副本：该打哪只
  if (G.raid) tg = mech3Target(G, u, tg, foes) || tg;      /* 团本：该打哪只 */
  if (G.kind === 'dungeon') tg = mech4Target(G, u, tg, foes) || tg;      /* 第三个小副本：幻身时只打真身 */
  if (G.kind === 'dungeon') tg = mech5Target(G, u, tg, foes) || tg;      /* 第四个小副本：有大泡先打泡 */
  if (G.m7) tg = mech7Target(G, u, tg, foes) || tg;      /* 天倾墟：三祝的击杀顺序、相柳先砍头（23_mech7.js） */
  if (u.pick) { const pk = G.byId[u.pick]; if (pk && pk.alive && pk.team === 1 && pk.combat) tg = pk; else u.pick = 0 }      // 开着自动时玩家自己点了一个怪：先打它
  u.target = tg.id; const tk = G.tank, tt = tk && tk.alive ? G.byId[tk.target] : null, A = boss || (tt && tt.alive && tt.team === 1 ? tt : tg);
  if (u !== G.tank && G.t - G.pullT < .9) return;
  if (C.role === 'heal') { let low = null, lv = .8; for (const p of G.party) if (p.alive && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p } if (low && dist(u, low) > HEAL_RANGE - 20) { moveTo(u, low.x, low.y, 300); ai.goal = null; botAct(G, u, tg, foes, false); return } }
  let still = botPos(G, u, tg, A);
  if (u.skill !== undefined) still = skillPos(G, u, tg, A, still);      /* 子：站错地方（21_skill.js） */
  if (u.mx !== 0 || u.my !== 0) for (const z of G.zones) if (z.team === 0 && inZone(z, u.x + u.mx * 26, u.y + u.my * 26, 10)) { u.mx = u.my = 0; still = u === G.tank || !!(C.auto && C.auto.melee); break }
  botAct(G, u, tg, foes, still && u.mx === 0 && u.my === 0);
}
/* 野外的自动战斗。G.autoOpt = {ax, ay, r, mobs, hold}：只在开自动的那个地方附近找怪（不会满地图跑），优先打任务要的怪，
   不主动惹精英和高两级以上的；血少了先歇着；hold（在营地里）时不主动找怪。没有 autoOpt 是测试用的老办法：挑 G.autoMob 里的怪打。 */
function soloAI(G, u, dt) {
  const C = CLS[u.cls], O = G.autoOpt; u.mx = u.my = 0; if (u.dash || u.stun > 0) return;
  if (C.buff && !(G.pb[C.buff] > 30) && u.sk.indexOf(C.buff) >= 0 && !(u.cds[C.buff] > 0)) castSk(G, u, C.buff);
  const foes = []; for (const e of G.units) if (e.team === 1 && e.alive && e.combat) foes.push(e);
  if (u.hp < u.hpMax * .35 && foes.length) G.input.pot = 1;
  let dz = null; for (const z of G.zones) if (z.team === 0 && inZone(z, u.x, u.y, 16)) { dz = z; break }
  if (dz) { escapeZone(G, u, dz); if (u.cast) cancelCast(G, u); if (foes.length) botAct(G, u, foes[0], foes, false); return }
  let tg = null; const pk = u.pick ? G.byId[u.pick] : null; if (pk && pk.alive && pk.team === 1 && !pk.reset) tg = pk; else u.pick = 0;
  if (!tg && foes.length) { const cur = G.byId[u.target]; if (cur && cur.alive && cur.combat) tg = cur; else { let bd = 1e9; for (const e of foes) { const d = dist(u, e); if (d < bd) { bd = d; tg = e } } } }
  if (!tg) {
    if (u.hp < u.hpMax * .85 || (u.resRegen && C.res.max > 100 && u.res < u.resMax * .4)) return;
    if (O && O.hold) return; let bs = 1e9;
    for (const e of G.units) { if (e.team !== 1 || !e.alive || e.reset) continue;
      if (O) { if (e.elite || e.lv > u.lv + 2 || len2(e.x - O.ax, e.y - O.ay) > O.r) continue } else if (G.autoMob && G.autoMob.indexOf(e.mob) < 0) continue;
      const sc = dist(u, e) - (O && O.mobs && O.mobs.indexOf(e.mob) >= 0 ? 2000 : 0); if (sc < bs) { bs = sc; tg = e } }
  }
  if (!tg) return; u.target = tg.id;
  const d = dist(u, tg) - tg.r, rg = C.auto && C.auto.melee ? u.r + 26 : C.rng - 50;
  if (d > rg) { moveTo(u, tg.x, tg.y, 4); botAct(G, u, tg, foes, false); return }
  botAct(G, u, tg, foes.length ? foes : [tg], true);
}
/* ---------- 每一拍 ---------- */
function cycleTarget(G, P) { const es = G.units.filter(e => e.team === 1 && e.alive && !e.reset && (e.combat || dist(P, e) < 520)); if (!es.length) return; es.sort((a, b) => dist(P, a) - dist(P, b)); const i = es.findIndex(e => e.id === P.target); P.target = es[(i + 1) % es.length].id }
function usePotion(G, P) { if (!P.alive || P.pot <= 0 || P.potCd > 0 || P.hp >= P.hpMax) return false; P.pot--; P.potCd = 45; healU(G, P, P, P.hpMax * .35, 1); ev(G, { k: 'pot', u: P.id }); return true }
function inputPick(G, P, I, auto) {
  if (I.target) { const t = G.byId[I.target]; if (t && t.alive && t.team === 1) { P.target = t.id; if (auto) P.pick = t.id } I.target = 0 }
  if (I.cycle) { cycleTarget(G, P); if (auto) P.pick = P.target; I.cycle = 0 }
  if (I.ftarget >= 0) { P.ftarget = P.ftarget === I.ftarget ? 0 : I.ftarget; I.ftarget = -1 }
  if (I.pot) { I.pot = 0; usePotion(G, P) }
}
function applyInput(G, P, I) {
  let mx = I.mx, my = I.my; const l = len2(mx, my); if (l < .05) { mx = my = 0 } else { mx /= l; my /= l; P.chase = null }
  P.mx = mx; P.my = my; inputPick(G, P, I, false);
  const cur = G.byId[P.target]; if (!cur || !cur.alive || cur.reset) { const e = nearestEnemy(G, P, true); P.target = e ? e.id : 0 }
  const ft = G.byId[P.ftarget]; if (ft && !ft.alive) P.ftarget = 0;
  for (const i of I.press) if (P.sk[i]) meleeCast(G, P, P.sk[i], true);
  I.press.length = 0;
  for (let i = 0; i < 6; i++) if (I.hold[i] && P.sk[i] && SK[P.sk[i]].gcd) meleeCast(G, P, P.sk[i], false);      // 按住不放：一好就接着放
  // 追击：按了近战技能但够不着，就自己朝目标跑过去，到了就出手；推轮盘随时打断
  const ch = P.chase; if (ch) {
    const tg = G.byId[P.target]; ch.t -= TICK;
    if (!tg || !tg.alive || tg.reset || ch.t <= 0 || P.stun > 0) P.chase = null;
    else { const d = dist(P, tg) - tg.r; if (d <= P.r + MELEE_R - 6) { P.chase = null; castSk(G, P, ch.id, false) } else { const dx = tg.x - P.x, dy = tg.y - P.y, dd = len2(dx, dy) || 1; P.mx = dx / dd; P.my = dy / dd } }
  }
}
function meleeCast(G, P, id, loud) { const r = castSk(G, P, id, loud); if (r === 'range' && SK[id].range === 'melee') P.chase = { id, t: 1.5 }; return r }
function unitUpdate(G, u, dt) {
  if (u.gcd > 0) u.gcd -= dt; for (const k in u.cds) if (u.cds[k] > 0) u.cds[k] -= dt; if (u.potCd > 0) u.potCd -= dt;
  if (u.hitT > 0) u.hitT -= dt; u.actT += dt; if (u.stun > 0) u.stun -= dt;
  if (u.stk && (u.stk.t -= dt) <= 0) u.stk = null; if (u.pet && u.alive) petTick(G, u, dt);
  if (u.t2 && u.alive) tal2Tick(G, u, dt);      /* 天赋第二层以后每一拍的事（21_tal2.js） */
  for (let i = u.buffs.length - 1; i >= 0; i--) {
    const bf = u.buffs[i]; bf.t -= dt;
    if (G.led) G.led.at(bf.by, bf.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    if (bf.id === 'hot') { bf.acc += dt; if (bf.acc >= 1) { bf.acc -= 1; healU(G, G.byId[bf.by] || null, u, bf.hps, 1) } }
    else if (bf.id === 'dot') { bf.acc += dt; if (bf.acc >= 1) { bf.acc -= 1; dealDmg(G, null, u, u.hpMax * bf.pct, { raw: 1 }); if (!u.alive) return } }
    else if (bf.id === 'poison' || bf.id === 'bleed' || bf.id === 'sear' || bf.id === 'pyro' || bf.id === 'drain') { bf.acc += dt; if (bf.acc >= 1) { bf.acc -= 1; const s = G.byId[bf.by]; if (s) { dealDmg(G, s, u, bf.dps, { raw: 1 }); if (bf.leech && s.alive) healU(G, s, s, bf.dps * bf.leech, 1) } if (!u.alive) return } }
    if (bf.t <= 0) u.buffs.splice(i, 1);
  }
  if (u.shield > 0) { u.shieldT -= dt; if (u.shieldT <= 0) wardEnd(G, u) }
  if (u.resRegen) u.res = Math.min(u.resMax, u.res + u.resRegen * dt * (u.team === 0 && G.pb.r_oil > 0 ? 1.1 : 1));
  if (u.team === 0 && G.calm > 4) { u.hp = Math.min(u.hpMax, u.hp + u.hpMax * .07 * dt); if (u.cls === 'warrior') u.res = Math.max(0, u.res - 4 * dt); else if (u.resRegen) u.res = Math.min(u.resMax, u.res + u.resMax * .06 * dt) }
  u.moving = 0;
  if (u.dash) {
    const tg = G.byId[u.dash.tid]; u.dash.t += dt;
    if (!tg || !tg.alive || u.dash.t > .8) u.dash = null;
    else { const dx = tg.x - u.x, dy = tg.y - u.y, d = len2(dx, dy), stop = tg.r + u.r + 8; if (d <= stop + 2) u.dash = null; else { const st = Math.min(1500 * dt, d - stop); u.x += dx / d * st; u.y += dy / d * st; u.face = datan2(dy, dx); u.moving = 1; u.walk += st * .11 } }
  } else if ((u.mx !== 0 || u.my !== 0) && u.stun <= 0 && !hasBuff(u, 'root')) {
    if (u.cast) cancelCast(G, u);
    let sp = u.spd; if (hasBuff(u, 'slow')) sp *= .6;
    { const s2 = sp * (u.team === 0 && G.pb.h_horn > 0 ? 1.08 : 1); u.x += u.mx * s2 * dt; u.y += u.my * s2 * dt } u.moving = 1; u.walk += sp * len2(u.mx, u.my) * dt * .11;
    if (u.team === 0 || !u.combat) u.face = datan2(u.my, u.mx);
  }
  clampB(G, u);
  const b = G.boss; if (b && u !== b && b.alive) { const dx = u.x - b.x, dy = u.y - b.y, d = len2(dx, dy), min = b.r * .8 + u.r * .6; if (d < min) { if (d < .01) u.y += min; else { u.x = b.x + dx / d * min; u.y = b.y + dy / d * min } } }
  if (u.team !== 0) return;
  if (u.cast) { u.cast.t += dt; if (u.cast.t >= u.cast.dur) finishCast(G, u) }
  if (u.queue) { u.queue.t -= dt; if (castSk(G, u, u.queue.id, false) === 'ok' || u.queue.t <= 0) u.queue = null }
  // 普攻：只打已经开打的怪
  const A = CLS[u.cls].auto; if (!A) return;
  if (u.autoT > 0) u.autoT -= dt;
  if (u.cast || u.stun > 0 || u.dash || u.autoT > 0) return;
  const tg = G.byId[u.target]; if (!tg || !tg.alive || tg.team === u.team || !tg.combat) return;
  if (u.kind === 'bot' && u !== G.tank && G.t - G.pullT < .9) return;
  const d = dist(u, tg) - tg.r; if (d > (A.melee ? u.r + MELEE_R : A.range)) return;
  if (!A.melee && u.moving) return;
  u.autoT = A.iv * hasteK(u); if (!u.moving) u.face = datan2(tg.y - u.y, tg.x - u.x);
  if (u.act !== 'skill' || u.actT > .3) { u.act = A.melee ? 'atk' : 'shoot'; u.actT = 0 }
  if (G.led) G.led.at(u.id, 'auto');      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
  if (A.melee) { dealDmg(G, u, tg, A.dmg, { phys: 1, melee: 1 }); if (u.cls === 'warrior') gainRes(u, 8); ev(G, { k: 'swing', u: u.id, t: tg.id }) }
  else { addProj(G, u, tg, A.proj, 840, { dmg: A.dmg * u.pow, phys: A.proj === 'arrow' ? 1 : 0 }); ev(G, { k: 'shoot', u: u.id }) }
  if (u.cls === 'warrior' && u.res >= WAR_OVF.at && u.lv >= WAR_OVF.lv && roleOf(u) === 'dps' && tg.alive) warOverflow(G, u, tg);      /* 怒溢：输出战士怒气快满时，这一下普攻多耗怒、多砍一截（21_tal2.js） */
}
function tickG(G) {
  if (G.kind === 'arena') return arenaTick(G);                      // 竞技场：自己的一拍（22_arena.js）
  if (G.kind === 'bg') return bgTick(G);                            /* 战场：自己的一拍（23_bg.js） */
  const dt = TICK; if (G.state === 'done') return;
  G.tick++; G.t += dt;
  for (const u of G.units) { u.px = u.x; u.py = u.y }
  if (G.state !== 'play') { for (const u of G.units) u.actT += dt; if (G.state === 'ending') { G.endIn -= dt; if (G.endIn <= 0) G.state = 'done' } return }
  const P = G.player, I = G.input, manual = !G.auto || I.mx > .05 || I.mx < -.05 || I.my > .05 || I.my < -.05; G.calm += dt; G.manual = manual;      // 开着自动，摇杆一动就归手动
  if (!P.alive) { I.press.length = 0; I.target = 0; I.cycle = 0; I.ftarget = -1; I.pot = 0 }
  else if (manual) applyInput(G, P, I);
  else { inputPick(G, P, I, true); for (const i of I.press) if (P.sk[i]) castSk(G, P, P.sk[i], true); I.press.length = 0 }
  for (let i = 0; i < G.units.length; i++) {
    const u = G.units[i]; if (!u.alive) { u.actT += dt; u.deadT += dt; continue }
    if (u.team === 1) { if (u.combat) G.calm = 0; mobAI(G, u, dt) } else if (u !== P) botAI(G, u, dt); else if (!manual) { if (G.kind === 'field') soloAI(G, u, dt); else botAI(G, u, dt) }
  }
  for (let i = 0; i < G.units.length; i++) { const u = G.units[i]; if (u.alive && G.state === 'play') unitUpdate(G, u, dt) }
  // 飞行物
  for (let i = G.proj.length - 1; i >= 0; i--) {
    const p = G.proj[i]; if (G.state !== 'play') break; const src = G.byId[p.s];
    if (G.led) G.led.at(p.s, p.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    if (p.k === 'meteor') { p.t -= dt; if (p.t <= 0) { G.proj.splice(i, 1); ev(G, { k: 'boom', x: p.x, y: p.y, r: 95, fire: 1 }); if (src) for (const e of G.units) if (e.team === 1 && e.alive && len2(e.x - p.x, e.y - p.y) - e.r <= 95) dealDmg(G, src, e, e.id === p.tid ? p.dmg : p.dmg * .5, { raw: 1 }) } continue }
    const tg = G.byId[p.tid]; if (!tg || !tg.alive || !src) { G.proj.splice(i, 1); continue }
    p.px = p.x; p.py = p.y; const dx = tg.x - p.x, dy = tg.y - p.y, d = len2(dx, dy), st = p.spd * dt;
    if (d <= st + tg.r * .6) {
      if (src.t2) src.t2p = p;      /* 天赋第二层以后：这一下是哪种飞行物（21_tal2.js） */
      G.proj.splice(i, 1); ev(G, { k: 'hit', p: p.k, t: tg.id }); const r = dealDmg(G, src, tg, p.dmg, { phys: p.phys, raw: 1 });
      if (src.t2) tal2Proj(G, src, tg, p, r);
      if (p.slow && tg.alive) addBuff(tg, 'chill', 5); if (p.slow && tg.kind === 'mob' && tg.alive) addBuff(tg, 'slow', p.slow); if (p.hs && r < 0) { src.hot = 1; ev(G, { k: 'proc', u: src.id }) }
    } else { p.x += dx / d * st; p.y += dy / d * st }
  }
  for (const k in G.pb) if (G.pb[k] > 0) G.pb[k] -= dt;
  if (G.pb.p_pray > 0) { G.pbT += dt; if (G.pbT >= 3) { G.pbT -= 3; for (const u of G.party) if (u.alive && u.hp < u.hpMax) healU(G, null, u, u.hpMax * .01, 1) } }
  if (G.kind === 'dungeon') mechTick(G, dt);
  // 地上的范围到点就炸
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const z = G.zones[i]; z.t -= dt; if (z.t > 0) continue;
    if (z.kind === 'soak') { G.zones.splice(i, 1); soakHit(G, z); if (G.state !== 'play') break; continue }
    G.zones.splice(i, 1); const src = G.byId[z.s] || null; ev(G, { k: 'boom', x: z.x, y: z.y, r: z.r || z.len, kind: z.kind, a: z.a, half: z.half, len: z.len, w: z.w, star: z.star ? 1 : 0 });
    for (const u of G.units) if (u.team === z.team && u.alive && inZone(z, u.x, u.y, 0)) {
      // 坠星：吃一个留「灼伤」30 秒，带着灼伤再吃一个伤害翻倍——失误一次能救回来，连着失误就倒
      const bn = z.star ? hasBuff(u, 'burn') : null, k = (bn ? 1 + bn.n : 1) * dgAvK(G, u, z);      /* 前四个五人本：站在范围里的人挨得更重（24_cost.js） */
      dealDmg(G, src, u, z.dmg * k, { phys: z.phys, av: 1, raw: 1 }); if (z.star && u.alive) addBuff(u, 'burn', 30, { n: (bn ? bn.n : 0) + 1 }); if (z.stun && u.alive) u.stun = Math.max(u.stun, z.stun);
    }
    if (G.state !== 'play') break;
  }
  // 己方的持续区域（灼地、箭雨）：每半秒伤一次
  for (let i = G.fz.length - 1; i >= 0; i--) {
    const f = G.fz[i]; f.t -= dt; f.acc += dt; const src = G.byId[f.by];
    if (G.led) G.led.at(f.by, f.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    if (f.acc >= .5 && src) { f.acc -= .5; for (const e of G.units) if (e.team === 1 && e.alive && !e.reset && len2(e.x - f.x, e.y - f.y) - e.r <= f.r) dealDmg(G, src, e, f.dmg, { thr: f.thr, nocrit: 1 }) }
    if (f.t <= 0 || !src) G.fz.splice(i, 1);
  }
  for (let i = G.traps.length - 1; i >= 0; i--) {
    const tr = G.traps[i]; tr.t -= dt; let hit = null; const src = G.byId[tr.by];
    if (G.led) G.led.at(tr.by, tr.lsk || 'h_trap');      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    for (const e of G.units) if (e.team === 1 && e.alive && !e.reset && len2(e.x - tr.x, e.y - tr.y) - e.r <= tr.r) { hit = e; break }
    if (hit && src) { G.traps.splice(i, 1); ev(G, { k: 'trap', x: tr.x, y: tr.y, boom: tr.boom ? 1 : 0 }); dealDmg(G, src, hit, tr.dmg, { raw: 1 }); if (hit.alive && hit.kind === 'mob') addBuff(hit, 'root', tr.root); if (tr.boom) for (const e of G.units) if (e.team === 1 && e.alive && e !== hit && len2(e.x - tr.x, e.y - tr.y) - e.r <= 110) dealDmg(G, src, e, tr.boom, { raw: 1 }) }
    else if (tr.t <= 0) G.traps.splice(i, 1);
  }
  if (G.kind === 'dungeon') skillTick(G, dt);      /* 子：失误统计，只数数（21_skill.js） */
  if (G.state !== 'play') return;
  if (G.kind === 'field') fieldTick(G, dt); else dungeonTick(G, dt);
  // 尸体留 6 秒就清掉
  if (G.tick % 30 === 0) for (let i = G.units.length - 1; i >= 0; i--) { const u = G.units[i]; if (u.team === 1 && !u.alive && u.deadT > 6) { G.units.splice(i, 1); delete G.byId[u.id] } }
}
/* ---------- 野外 ---------- */
const FIELD_DMG = .85;      // 野外的怪手轻一点：练级是放松的，难的留给精英和副本
function zoneSpawns(Z) {      // 按地图数据把怪摆出来：每片区域几窝，一窝一到两只，窝和窝之间隔开，免得一拉拉一串（位置是定死的）
  const R = mkRng(4711), out = [], cs = []; let pack = 0;
  for (const A of Z.areas) for (let i = 0; i < A.packs; i++) {
    let cx = 0, cy = 0;
    for (let k = 0; k < 60; k++) { const a = R() * TAU, d = Math.sqrt(R()) * A.r; cx = A.x + dcos(a) * d; cy = A.y + dsin(a) * d; const min = 250 - k * 2.5; let ok = len2(cx - Z.camp.seal[0], cy - Z.camp.seal[1]) > 430 && len2(cx - Z.camp.star[0], cy - Z.camp.star[1]) > 430; for (const c of cs) if (len2(c[0] - cx, c[1] - cy) < min) { ok = false; break } if (ok) break }
    cs.push([cx, cy]); const n = A.size[1] > A.size[0] && R() < .35 ? A.size[1] : A.size[0]; pack++;
    for (let j = 0; j < n; j++) out.push({ mob: A.mobs[Math.floor(R() * A.mobs.length)], lv: A.lv[0] + Math.floor(R() * (A.lv[1] - A.lv[0] + 1)), x: cx + (j ? (R() - .5) * 90 : 0), y: cy + (j ? 30 + R() * 40 : 0), pack, area: A.id });
  }
  for (const e of Z.elites) { pack++; out.push({ mob: e.mob, lv: e.lv, x: e.x, y: e.y, pack, elite: 1 }) }
  return out;
}
function newField(ps, fac, seed, opts) {
  if (opts && opts.zone) setZone(opts.zone);      // 去哪张图（不写就是当前这一张）
  const G = baseG('field', seed, opts), Z = ZONE; G.zone = Z; G.fac = fac; G.bounds = { t: 'r', w: Z.w, h: Z.h }; G.camp = Z.camp[fac];
  const at = (opts && opts.at) || [G.camp[0], G.camp[1] + 70]; mkHero(G, ps, at[0], at[1], true);
  G.spawns = zoneSpawns(Z); G.spawns.forEach((s, i) => mkMob(G, s.mob, s.lv, s.x, s.y, { spawnI: i, pack: s.pack, dmgK: FIELD_DMG }));
  G.pull = true; return G;
}
function fieldTick(G, dt) {
  // 怪到点重新刷出来；人正站在跟前就晚十来秒再刷，不会一直不刷
  const P = G.player;
  for (let i = G.respawn.length - 1; i >= 0; i--) { const r = G.respawn[i]; r.t -= dt; if (r.t <= 0) { const s = G.spawns[r.i]; if (len2(P.x - s.x, P.y - s.y) < 260 && (r.hold || 0) < 3) { r.t = 4; r.hold = (r.hold || 0) + 1; continue } G.respawn.splice(i, 1); mkMob(G, s.mob, s.lv, s.x, s.y, { spawnI: r.i, pack: s.pack, dmgK: FIELD_DMG }) } }
  if (!P.alive) { G.pdead -= dt; if (G.pdead <= 0) { P.alive = true; P.hp = Math.round(P.hpMax * .6); P.x = P.px = G.camp[0]; P.y = P.py = G.camp[1] + 70; P.act = ''; P.buffs.length = 0; P.res = CLS[P.cls].res.start; P.target = 0; for (const e of G.units) if (e.team === 1 && e.alive && e.combat) mobReset(G, e); G.zones.length = 0; ev(G, { k: 'respawn' }) } }
}
/* ---------- 副本 ---------- */
function newDungeon(ps, id, seed, opts) {
  if (DUNGEON[id].size > 5) return newRaid(ps, id, seed, opts);      /* 十人团本（首领的机制（三）一段） */
  const G = baseG('dungeon', seed, opts), DG = DUNGEON[id], role = ps.role || CLS[ps.cls].role, L = DG.lv; G.dg = DG; G.dgId = id; G.stageI = -1; G.hpT = dgTalK(id); G.dmgT = dgTalD(id);
  const dps = ['mage', 'hunter', 'rogue'].filter(c => c !== ps.cls), bs = c => botSheet(c, L, ps.fac);
  const order = role === 'tank' ? [ps, bs('priest'), bs('mage'), bs('hunter'), bs('rogue')] : role === 'heal' ? [bs('warrior'), ps, bs('mage'), bs('hunter'), bs('rogue')] : [bs('warrior'), bs('priest'), ps, bs(dps[0]), bs(dps[1])];
  let si = 0;
  for (const s of order) { const u = mkHero(G, s, 0, 0, s === ps), r = roleOf(u), A = CLS[u.cls].auto; if (r === 'tank' && !G.tank) G.tank = u; u.ai.slot = r === 'heal' ? 0 : A && A.melee ? .4 : [.85, -.85, .45][si++ % 3] }
  nextStage(G); return G;
}
function nextStage(G) {
  G.stageI++; const S = G.dg.stages[G.stageI]; G.stage = S; G.bounds = S.room === 'seal' ? { t: 'c', r: 500 } : { t: 'r', w: S.w || 1160, h: S.h || 800 };
  G.pillars = (S.pillars || []).map(q => ({ x: q[0], y: q[1], r: 26, t: 0 })); G.pads = (S.pads || []).map((q, i) => ({ i, x: q[0], y: q[1], r: 38, on: 0, dur: 1, p: 0, need: 2, by: 0, me: 0 })); G.beam = null;
  for (let i = G.units.length - 1; i >= 0; i--) { const u = G.units[i]; if (u.team === 1) { G.units.splice(i, 1); delete G.byId[u.id] } }
  G.zones.length = G.proj.length = G.fz.length = G.traps.length = 0; G.pull = false; G.cleared = false; G.boss = null; G.intr = null; G.state = 'play'; G.stageT = G.t; G.calm = 9;
  const sy = S.room === 'seal' ? 250 : 230, pos = G.party.length > 5 ? G.party.map((u, i) => [-240 + (i % 5) * 120, sy - 40 + Math.floor(i / 5) * 80]) : [[0, sy - 40], [-55, sy + 70], [75, sy + 80], [-150, sy + 50], [150, sy + 20]];
  G.party.forEach((u, i) => { u.alive = true; u.hp = u.hpMax; u.res = CLS[u.cls].res.n === '怒气' ? 0 : u.resMax; u.x = u.px = pos[i][0]; u.y = u.py = pos[i][1]; u.face = -PI / 2; u.buffs.length = 0; u.shield = 0; u.cast = null; u.act = ''; u.target = 0; u.dash = null; u.stun = 0; u.ai.goal = null; u.ai.dz = 0; u.mx = u.my = 0 });
  for (const [m, x, y] of S.mobs) { const e = mkMob(G, m, G.dg.lv, x, y, { hpK: S.hpK || 1, dmgK: S.dmgK || 1 }); if (e.kind === 'boss') G.boss = e }
  mech2Stage(G);
  if (G.raid) mech3Stage(G);
  mech4Stage(G);      /* 第三个小副本 */
  mech5Stage(G);      /* 第四个小副本 */
  mech6Stage(G);      /* 第五个小副本 */
  ev(G, { k: 'stage', i: G.stageI });
}
function retryStage(G) { if (G.big) return raidRespawn(G); G.stageI--; nextStage(G) }
function dungeonTick(G, dt) {
  if (G.big) return raidMapTick(G, dt);      /* 团本大地图 */
  if (G.cleared || !G.pull) return;
  for (const u of G.units) if (u.team === 1 && u.alive) return;
  G.cleared = true; G.zones.length = 0; const last = G.stageI >= G.dg.stages.length - 1;
  for (const u of G.party) if (!u.alive) { u.alive = true; u.hp = Math.round(u.hpMax * .5); u.act = ''; u.buffs.length = 0 }
  ev(G, { k: 'clear', i: G.stageI, boss: G.stage.boss || '', last: last ? 1 : 0 });
  if (last) { G.result = 'win'; G.state = 'ending'; G.endIn = 2.8 }
}
/* 局面指纹：两边对一下就知道算得一不一样 */
function fightHash(G) { let h = G.tick | 0; const mix = v => { h = (Math.imul(h ^ (v | 0), 0x9E3779B1) + 0x7F4A7C15) | 0 }; for (const u of G.units) { mix(u.hp); mix(Math.floor(u.x * 64)); mix(Math.floor(u.y * 64)); mix(Math.floor(u.res * 16)) } return h >>> 0 }
/* ---------- 首领的机制（三）：第一个十人团本「幽都狱」 ----------
   十个人：两个坦克（G.tanks）、两个治疗（G.heals，ai.heal 是 'tank' 专管坦克或 'raid' 管全团）、六个输出。G.tank 一直是「现在拉着首领的那个」，换坦以后跟着换。
   换坦叠层（碎骨）、全员分散（凶顽）、全团掉血（震狱、饥饿）、两组分摊（噬义）、移动的旋风（风旋）、转阶段（腾空、饥饿）、两个治疗分工（噬心）、全团集合分摊（坍缩）、四块地轮流起火（乱舞）、往嘴里吸（吞噬）、吞掉主坦（吞坦）。
   写法跟（二）一样：mech3Abil 出招、mech3CastDone 读条读完、mech3Tick 每拍结算、mech3Duty 电脑（和开着自动的玩家）该去哪、mech3Target 该打谁。状态都在 G.r3 里，进关时 mech3Stage 清掉。
   随机数只在团本里调 G.rnd()，五人本的指纹不受影响。 */
const RAID_SLOT = { melee: [.45, -.45, .9, -.9], range: [.85, -.85, .45, -.45, 1.25, -1.25, .15, -.15] };
function raidSheet(cls, lv, fac, k) { const s = botSheet(cls, lv, fac, RAID_NAME[cls][k % 2]); s.name = RAID_NAME[cls][k % 2]; s.race = (RAID_RACE[fac] || RAID_RACE.seal)[cls][k % 2]; return s }
/* 十人队伍：按玩家的位置补齐两坦（战士 + 圣骑士）、两治疗（牧师）、六输出（法师、猎人、刺客各两个，玩家占掉自己那一个） */
function newRaid(ps, id, seed, opts) {
  const G = baseG('dungeon', seed, opts), DG = DUNGEON[id], role = ps.role || CLS[ps.cls].role, L = DG.lv, cnt = {}; G.dg = DG; G.dgId = id; G.raid = 1; G.hpT = dgTalK(id); G.dmgT = dgTalD(id);
  cnt[ps.cls] = 1; const bs = c => { cnt[c] = (cnt[c] || 0) + 1; return raidSheet(c, L, ps.fac, cnt[c] - 1) };
  const tanks = role === 'tank' ? [ps, bs(ps.cls === 'warrior' ? 'paladin' : 'warrior')] : [bs('warrior'), bs('paladin')];
  const heals = role === 'heal' ? [ps, bs('priest')] : [bs('priest'), bs('priest')];
  const pool = ['mage', 'hunter', 'rogue', 'mage', 'hunter', 'rogue']; if (role === 'dps') { const i = pool.indexOf(ps.cls); pool.splice(i >= 0 ? i : pool.length - 1, 1) }
  const dps = (role === 'dps' ? [ps] : []).concat(pool.map(bs));
  G.tanks = []; G.heals = []; let mi = 0, ri = 0;
  for (const s of tanks.concat(heals, dps)) {
    const u = mkHero(G, s, 0, 0, s === ps), r = roleOf(u), A = CLS[u.cls].auto;
    if (r === 'tank') G.tanks.push(u); else if (r === 'heal') { u.ai.heal = G.heals.length ? 'raid' : 'tank'; G.heals.push(u) }
    u.ai.slot = r === 'tank' ? 0 : A && A.melee ? RAID_SLOT.melee[mi++ % 4] : RAID_SLOT.range[ri++ % 8];
  }
  if (DG.map) { raidMapInit(G, DG, opts); return G }      /* 大地图团本（21_raidmap.js） */
  G.tank = G.tanks[0]; G.stageI = Math.max(0, (opts && opts.from) || 0) - 1; nextStage(G); return G;
}
const isTank = (G, u) => !!G.tanks && G.tanks.indexOf(u) >= 0;
function mech3Stage(G) {
  G.r3 = { spread: null, splits: [], splitG: {}, gales: [], quake: null, eat: null, gather: null, dance: null, inhale: null, swal: null, hunger: null, swap: null, tauntMe: 0, hold: 0 };
  G.tank = G.tanks.find(u => u.alive) || G.tanks[0]; for (const u of G.party) { u.swal = 0; u.habs = 0; u.ai.tq = 0 }
  ydStage(G);      /* 幽都狱第二步（23_raid2.js） */
}
function mech3Reset(G, e) { const R = G.r3; if (!R) return; for (const u of G.party) { if (u.swal > 0) { u.swal = 0; u.stun = 0 } u.habs = 0 } mech3Stage(G); e.fly = null; ydReset(G, e) }
/* 点 n 个人（不点两个坦克、不点被吞的）；隔一次必点玩家一次 */
function pickMarks3(G, e, n, key) {
  const P = G.player, pool = G.party.filter(p => p.alive && !isTank(G, p) && !(p.swal > 0)); n = Math.min(n, pool.length); e[key] = (e[key] || 0) + 1;
  for (let i = 0; i < n; i++) { const j = i + Math.floor(G.rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t }
  if (e[key] % 2 === 1 && P.alive && !isTank(G, P) && pool.indexOf(P) >= n) pool[0] = P;
  pool.length = n; return pool;
}
/* 噬心：治疗先被吃掉（算在治疗的人头上），吃满了才真的加上 */
function habsEat(G, src, tg, amt, raw) {
  const h = raw ? amt : amt * (src ? src.pow : 1), a = Math.min(tg.habs, h); tg.habs -= a; if (src) src.heal += Math.round(a);
  if (tg.habs <= 0) { tg.habs = 0; ev(G, { k: 'habsOff', t: tg.id }) }
  return a >= h ? 0 : raw ? h - a : (h - a) / src.pow;
}
const raidHit = (G, src, p, pct) => dealDmg(G, src, p, p.hpMax * pct, { raw: 1 });
const liveP = G => G.party.filter(p => p.alive && !(p.swal > 0));
function mech3Abil(G, e, ab, tg) {
  if (!G.raid || !G.r3) return false;
  const a = ab.a, K = e.pow * e.dmgK, R = G.r3, busy = !(G.yd && G.yd.force) && (!!(R.spread || R.splits.length || R.gather || R.dance || R.quake || R.eat || R.inhale || R.swal || e.fly) || ydBusy(G));
  if (a.ph && a.ph.indexOf(e.ph3 || 1) < 0) return false;      /* 饕餮：这一招只在 ph 写的几个阶段用 */
  const go = (act, o) => { e.act = act; e.actT = 0; e.actId = a.k; e.swing = null; ev(G, Object.assign({ k: a.k, u: e.id, n: a.n }, o || {})); if (a.with) ydForce(G, e, a.with); return true };
  switch (a.k) {
    case 'plague': {    // 疫气：点几个人中疫（每秒掉血），等牧师驱散；驱散后脚下冒疫云
      if (busy) return false; const who = pickMarks3(G, e, a.cnt + (e.hp < e.hpMax * a.more ? 1 : 0), 'plN').filter(p => !hasBuff(p, 'dot')); if (!who.length) return false;
      for (const p of who) addBuff(p, 'dot', a.t, { pct: a.pct * e.dmgK, acc: 0, fei: e.id, a }); return go('raise', { ids: who.map(p => p.id) });
    }
    case 'gnaw': {      // 碎骨：对着拉住它的那个人蓄一下力，重重一口，叠一层
      const t = G.byId[e.target]; if (!t || !t.alive || dist(e, t) - t.r > e.r + 40) return false;
      e.face = datan2(t.y - e.y, t.x - e.x); e.wind = a.wind; e.bc = { id: 'gnaw', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1, ab: a, tid: t.id }; return go('cleave', { t: t.id });
    }
    case 'spread3': {   // 凶顽：每个人脚下一个圈，几秒后一起炸
      if (busy) return false; R.spread = { t: a.t, dur: a.t, r: a.r, pct: a.pct * e.dmgK, self: a.self * e.dmgK, s: e.id, n: a.n, spots: spreadSpots(G, e, a.r) }; return go('raise');
    }
    case 'quake3': {    // 震狱：读条，读完连着震几下
      if (busy) return false; e.wind = a.cast; e.bc = { id: 'quake3', n: a.n, t: 0, dur: a.cast, intr: 0, hard: 1, ab: a }; return go('cast');
    }
    case 'split3': {    // 噬义：点两个人，其余的人分两组过去分摊
      if (busy) return false; const who = pickMarks3(G, e, a.cnt, 'spN'); if (who.length < 2) return false;
      R.splits = who.map((p, i) => ({ id: p.id, t: a.t, dur: a.t, r: a.r, tot: a.tot, cap: a.cap, need: a.need, s: e.id, side: i ? -1 : 1 }));
      const P = G.player, man = !G.auto && P.alive ? P : null; R.splitG = {}; let k = 0;
      if (man && who.indexOf(man) >= 0) { const B = e, tk = G.tank || P, dx = tk.x - B.x, dy = tk.y - B.y, l = len2(dx, dy) || 1, s = (P.x - B.x) * -dy / l + (P.y - B.y) * dx / l; R.splits[who.indexOf(man)].side = s >= 0 ? 1 : -1; R.splits[1 - who.indexOf(man)].side = s >= 0 ? -1 : 1 }      // 玩家被点了：电脑那一个去另一侧
      for (const p of G.party) if (p.alive && p !== G.tank && p !== man && who.indexOf(p) < 0 && !(p.swal > 0)) R.splitG[p.id] = k++ % 2;      // 只按电脑的人头轮流分，手动的玩家不算
      return go('raise', { ids: who.map(p => p.id) });
    }
    case 'gale': {      // 风旋：几股旋风从墙边朝人刮过来，先画出路线
      if (R.gales.length) return false; const F = fightBox(G), pool = G.party.filter(p => p.alive && !isTank(G, p) && !(p.swal > 0)); if (!pool.length) return false;
      for (let i = 0; i < a.cnt; i++) {
        const t = pool[Math.floor(G.rnd() * pool.length)]; let an = G.rnd() * TAU, L = 0;
        for (let k = 0; k < 9; k++, an += .7) { L = boxReach(F, t.x, t.y, an, a.r); if (L >= 450) break }      // 从场地边上起刮：离被瞄的人至少 450，留出躲的时间
        const sx = t.x + dcos(an) * L, sy = t.y + dsin(an) * L, dx = t.x - sx, dy = t.y - sy, l = len2(dx, dy) || 1; R.gales.push({ x: sx, y: sy, px: sx, py: sy, dx: dx / l, dy: dy / l, r: a.r, spd: a.spd, warm: a.warm + i * .35, life: 9, pct: a.pct * e.dmgK, push: a.push, hit: {}, s: e.id });
      }
      return go('raise');
    }
    case 'eat': {       // 噬心：主坦身上一层吃治疗的盾，全团跟着掉血
      if (busy) return false; const t = G.byId[e.target]; if (!t || !t.alive || !isTank(G, t)) return false;
      t.habs = t.habsMax = Math.round(t.hpMax * a.pct); R.eat = { id: t.id, t: a.t, dur: a.t, acc: 0, gap: a.gap, raid: a.raid * e.dmgK, s: e.id, n: a.n }; return go('cast', { t: t.id });
    }
    case 'gather': {    // 坍缩：点一个人，全团挤过去
      if (busy) return false; const who = pickMarks3(G, e, 1, 'gaN'); if (!who.length) return false;
      R.gather = { id: who[0].id, t: a.t, dur: a.t, r: a.r, tot: a.tot, cap: a.cap, s: e.id, n: a.n }; return go('raise', { t: who[0].id });
    }
    case 'dance': {     // 乱舞：以它为中心分四块，三块起火一块安全，一拍一拍转
      if (busy) return false; R.dance = { x: e.x, y: e.y, q: Math.floor(G.rnd() * 4), dir: G.rnd() < .5 ? 1 : -1, beat: 1, beats: a.beats, w: a.warm, wd: a.warm, gap: a.gap, pct: a.pct * e.dmgK, s: e.id, n: a.n }; return go('spin');
    }
    case 'inhale': {    // 吞噬：张嘴往里吸
      if (busy) return false; e.wind = a.warn; e.bc = { id: 'inhale', n: a.n, t: 0, dur: a.t, intr: 0, hard: 1, ab: a }; R.inhale = { s: e.id, acc: 0, a, pct: a.pct * e.dmgK }; return go('cast');
    }
    case 'swallow': {   // 吞坦：先张嘴扑一下（蓄势），咬住就吞进肚子
      if (busy) return false; const t = G.byId[e.target], o = G.tanks.find(x => x !== t && x.alive); if (!t || !t.alive || !isTank(G, t) || !o || dist(e, t) - t.r > e.r + 50) return false;
      e.face = datan2(t.y - e.y, t.x - e.x); e.wind = 1.1; e.bc = { id: 'swallow', n: a.n, t: 0, dur: 1.1, intr: 0, hard: 1, ab: a, tid: t.id }; return go('cleave', { t: t.id });
    }
  }
  return ydAbil(G, e, ab, tg, busy);      /* 幽都狱第二步的机制（23_raid2.js） */
}
function mech3CastDone(G, e, c) {
  const a = c.ab, R = G.r3; if (!R) return;
  if (c.id === 'gnaw') { const t = G.byId[c.tid]; if (t && t.alive && dist(e, t) - t.r <= e.r + 70) { const b = hasBuff(t, 'gnaw'), n = b ? b.n : 0; e.act = 'atk'; e.actT = 0; dealDmg(G, e, t, a.dmg * (1 + a.stk * n), { phys: 1, melee: 1 }); if (t.alive) addBuff(t, 'gnaw', a.dur, { n: n + 1 }); ev(G, { k: 'gnawHit', u: e.id, t: t.id, n: n + 1 }) } }
  else if (c.id === 'quake3') { R.quake = { left: a.cnt, acc: 1, pct: a.pct * e.dmgK, s: e.id }; e.act = 'spin'; e.actT = 0 }
  else if (c.id === 'inhale') { R.inhale = null; ev(G, { k: 'inhaleEnd', u: e.id }); if (a.then) ydForce(G, e, a.then) }      /* 饕餮第三阶段：吸完马上接凶顽 */
  else if (c.id === 'swallow') {
    const t = G.byId[c.tid], o = G.tanks.find(x => x !== t && x.alive); if (!t || !t.alive || !o || dist(e, t) - t.r > e.r + 80) return;
    e.act = 'atk'; e.actT = 0; R.swal = { id: t.id, t: a.t, dur: a.t, acc: 0, pct: a.pct * e.dmgK, s: e.id, by: o.id, at: G.t + .5 + G.rnd() * .6 };
    t.swal = a.t; t.stun = a.t; cancelCast(G, t); t.dash = null; t.mx = t.my = 0; t.chase = null; e.threat[t.id] = 0; rmBuff(e, 'taunt'); ev(G, { k: 'swallowed', u: e.id, t: t.id, by: o.id });
  }
  else ydCastDone(G, e, c);      /* 幽都狱第二步（23_raid2.js） */
}
/* 凶顽的落脚点：主坦不动、手动的玩家不动；其余的人在首领周围三圈里挑离自己近、离别人都够远的点 */
function spreadSpots(G, e, r) {
  const P = G.player, fixed = [], out = {}, cs = [], need = r + 32;
  if (G.tank && G.tank.alive) fixed.push(G.tank); if (P.alive && !G.auto && P !== G.tank) fixed.push(P);
  for (const [R0, n] of [[175, 6], [330, 9], [470, 12]]) for (let i = 0; i < n; i++) { const an = e.face + PI + i * TAU / n + (R0 > 200 ? PI / n : 0); { const g = { x: e.x + dcos(an) * R0, y: e.y + dsin(an) * R0, r: 30 }; clampB(G, g); cs.push(g) } }
  const who = G.party.filter(p => p.alive && fixed.indexOf(p) < 0 && !(p.swal > 0)); who.sort((p, q) => (CLS[q.cls].auto && CLS[q.cls].auto.melee ? 1 : 0) - (CLS[p.cls].auto && CLS[p.cls].auto.melee ? 1 : 0));
  const taken = fixed.map(p => ({ x: p.x, y: p.y }));
  for (const p of who) {
    let best = null, bd = 1e9, alt = null, ad = -1;
    for (const c of cs) { if (c.used) continue; let md = 1e9; for (const q of taken) md = Math.min(md, len2(c.x - q.x, c.y - q.y)); const d = len2(c.x - p.x, c.y - p.y); if (md >= need && d < bd) { bd = d; best = c } if (md > ad) { ad = md; alt = c } }
    const c = best || alt; if (!c) break; c.used = 1; taken.push(c); out[p.id] = { x: c.x, y: c.y };
  }
  return out;
}
/* 噬义：被点的人站到首领的左右两侧（避开首领正面） */
function splitSpot(G, m) {
  const B = G.byId[m.s] || G.boss, tk = G.tank && G.tank.alive ? G.tank : null; let dx = tk ? tk.x - B.x : dcos(B.face), dy = tk ? tk.y - B.y : dsin(B.face); const l = len2(dx, dy) || 1; dx /= l; dy /= l;
  const g = { x: B.x - dy * 215 * m.side - dx * 50, y: B.y + dx * 215 * m.side - dy * 50, r: 14 }; clampB(G, g); return g;
}
/* 坍缩：被点的人走到首领背后贴着站，全团好挤在一起又能接着打 */
function gatherSpot(G, B) { const tk = G.tank && G.tank.alive ? G.tank : null; let dx = tk ? B.x - tk.x : 0, dy = tk ? B.y - tk.y : 1; const l = len2(dx, dy) || 1; const g = { x: B.x + dx / l * (B.r + 44), y: B.y + dy / l * (B.r + 44), r: 14 }; clampB(G, g); return g }
const danceIn = (D, x, y) => { const dx = x - D.x, dy = y - D.y; return len2(dx, dy) >= 24 && Math.abs(angDiff(D.q * PI / 2, datan2(dy, dx))) < PI / 4 };
function danceSpot(G, u, D) {
  const tank = u === G.tank, mel = !tank && CLS[u.cls].auto && CLS[u.cls].auto.melee, base = D.q * PI / 2, off = clamp(u.ai.slot || 0, -.5, .5) * .6, g = { x: 0, y: 0, r: u.r };
  for (const d of tank ? [150, 110, 80] : mel ? [115, 90, 70] : [215, 160, 110, 80]) { const an = base + (tank ? 0 : off); g.x = D.x + dcos(an) * d; g.y = D.y + dsin(an) * d; clampB(G, g); if (danceIn(D, g.x, g.y) && Math.abs(angDiff(base, datan2(g.y - D.y, g.x - D.x))) < PI / 4 - .12) return g }
  return g;
}
function mech3Tick(G, dt) {
  const R = G.r3; if (!R) return; const P = G.player, B = G.boss;
  if (G.tank && (!G.tank.alive || G.tank.swal > 0)) { const o = G.tanks.find(u => u.alive && !(u.swal > 0)); if (o) G.tank = o }
  for (const e of G.units) if (e.team === 1 && e.alive && e.kind === 'boss' && e.combat) {
    const D = e.def;
    if (!e.r3a) { e.r3a = {}; for (const a of D.abil || []) e.r3a[a.k] = a }
    const h = G.byId[e.target];      // 拉着首领的那个坦克：嘲讽换过去了就跟着换
    if (h && h.alive && isTank(G, h) && !(h.swal > 0) && !e.fly) {
      if (h !== G.tank) { const old = G.tank; G.tank = h; if (old && old.alive) e.threat[old.id] = Math.min(e.threat[old.id] || 0, (e.threat[h.id] || 0) * .6); if (R.swap && R.swap.by === h.id) { R.swap = null; ev(G, { k: 'swapped', u: h.id, o: old ? old.id : 0 }) } }
      for (const o of G.tanks) if (o !== h && o.alive && !hasBuff(e, 'taunt') && (e.threat[o.id] || 0) > (e.threat[h.id] || 0) * 1.05) e.threat[o.id] = (e.threat[h.id] || 0) * .9;      // 副坦打得再狠也别把首领抢回去（换坦靠嘲讽）
    }
    const gA = e.r3a.gnaw; if (gA && h && isTank(G, h)) {      // 碎骨叠到线：另一个坦克该嘲讽了
      const b = hasBuff(h, 'gnaw'), o = G.tanks.find(x => x !== h && x.alive && !(x.swal > 0)), ob = o ? hasBuff(o, 'gnaw') : null;
      if (b && b.n >= gA.swap && o && (!ob || ob.n < b.n)) { if (!R.swap || R.swap.by !== o.id) { R.swap = { by: o.id, from: h.id, n: b.n, at: G.t + .4 + G.rnd() * .8 }; ev(G, { k: 'swapNeed', u: o.id, from: h.id, n: b.n }) } }
      else if (R.swap && R.swap.from === h.id && !(b && b.n >= gA.swap)) R.swap = null;
    }
    const F = e.r3a.fly; if (F && !e.flyDone && !e.fly && e.hp <= e.hpMax * F.at && !e.bc) flyStart(G, e, F);
    if (e.fly) flyTick(G, e, dt);
    const Hn = e.r3a.hunger; if (Hn && !R.hunger && e.hp <= e.hpMax * Hn.at) { R.hunger = { acc: 0, n: 0, a: Hn, s: e.id }; if (!e.bc) { e.act = 'raise'; e.actT = 0; e.actId = 'hunger' } ev(G, { k: 'hunger', u: e.id }) }
  }
  // 该你嘲讽了（玩家是坦克、手动）
  { let me = 0; if (P.alive && isTank(G, P) && !(P.swal > 0) && (!G.auto || G.manual) && B && B.alive && B.combat && !B.fly && B.target !== P.id) { const tt = G.byId[B.target]; me = (R.swap && R.swap.by === P.id) || (R.swal && R.swal.by === P.id) || (tt && tt.alive && !isTank(G, tt)) ? 1 : 0 } if (me && !R.tauntMe) ev(G, { k: 'tauntMe', why: R.swal ? 'swal' : R.swap ? 'swap' : 'loose' }); R.tauntMe = me }
  const S = R.spread; if (S) { const src = G.byId[S.s]; if (!src || !src.alive) R.spread = null; else if ((S.t -= dt) <= 0) {      // 凶顽：圈里每多一个别人，多挨一下
    R.spread = null; const ps = liveP(G); let bad = 0; for (const u of ps) { let n = 0; for (const v of ps) if (v !== u && len2(v.x - u.x, v.y - u.y) <= S.r) n++; if (n) bad++; raidHit(G, src, u, S.self + S.pct * n) } ev(G, { k: 'spreadBoom', u: S.s, bad }) } }
  const Q = R.quake; if (Q) { const src = G.byId[Q.s]; if (!src || !src.alive || G.state !== 'play') R.quake = null; else if ((Q.acc += dt) >= 1) { Q.acc -= 1; Q.left--; src.act = 'spin'; src.actT = 0; src.actId = 'quake3'; ev(G, { k: 'quakeHit', u: Q.s }); for (const p of liveP(G)) raidHit(G, src, p, Q.pct); if (Q.left <= 0) R.quake = null } }
  if (R.splits.length) { const m0 = R.splits[0]; if ((m0.t -= dt) <= 0) {      // 噬义：两个圈一起结算
    const src = G.byId[m0.s]; for (const m of R.splits) { const u = G.byId[m.id]; if (!u || !u.alive || !src) continue; const ins = liveP(G).filter(p => len2(p.x - u.x, p.y - u.y) <= m.r); ev(G, { k: 'splitBoom', u: u.id, n: ins.length, need: m.need, x: u.x, y: u.y, r: m.r }); for (const p of ins) raidHit(G, src, p, Math.min(m.cap, m.tot / ins.length) * src.dmgK) }
    R.splits = []; R.splitG = {} } else for (const m of R.splits) m.t = m0.t }
  for (let i = R.gales.length - 1; i >= 0; i--) {      // 风旋：先停在墙边亮路线，然后一直刮过去
    const w = R.gales[i], src = G.byId[w.s]; w.px = w.x; w.py = w.y; if (!src || !src.alive) { R.gales.splice(i, 1); continue }
    if (w.warm > 0) { w.warm -= dt; continue } w.x += w.dx * w.spd * dt; w.y += w.dy * w.spd * dt; w.life -= dt;
    if (w.life <= 0 || !inBox(fightBox(G), w.x, w.y, -w.r)) { R.gales.splice(i, 1); continue }
    for (const p of liveP(G)) if (!w.hit[p.id] && len2(p.x - w.x, p.y - w.y) <= w.r + p.r) { w.hit[p.id] = 1; const sg = (-(p.x - w.x) * w.dy + (p.y - w.y) * w.dx) >= 0 ? 1 : -1; p.x += -w.dy * sg * w.push + w.dx * 30; p.y += w.dx * sg * w.push + w.dy * 30; clampB(G, p); cancelCast(G, p); ev(G, { k: 'galeHit', t: p.id }); raidHit(G, src, p, w.pct) }
  }
  const E = R.eat; if (E) { const u = G.byId[E.id], src = G.byId[E.s];      // 噬心：吃治疗的盾；全团每隔一会儿掉血；时间到没吃满的变成伤害
    if (!src || !src.alive || !u || !u.alive) { if (u) u.habs = 0; R.eat = null }
    else { E.t -= dt; E.acc += dt; if (E.acc >= E.gap) { E.acc -= E.gap; ev(G, { k: 'songHit', u: E.s }); for (const p of liveP(G)) raidHit(G, src, p, E.raid) }
      if (E.t <= 0 || u.habs <= 0) { const left = u.habs; u.habs = 0; R.eat = null; ev(G, { k: 'eatEnd', t: u.id, left: Math.round(left / u.hpMax * 100) }); if (left > 0) dealDmg(G, src, u, left, { raw: 1 }) } } }
  const Ga = R.gather; if (Ga) { const u = G.byId[Ga.id], src = G.byId[Ga.s]; if (!u || !u.alive || !src || !src.alive) R.gather = null; else if ((Ga.t -= dt) <= 0) {      // 坍缩：圈里的人平分
    R.gather = null; const ins = liveP(G).filter(p => len2(p.x - u.x, p.y - u.y) <= Ga.r); ev(G, { k: 'gatherBoom', u: u.id, n: ins.length, x: u.x, y: u.y, r: Ga.r }); for (const p of ins) raidHit(G, src, p, Math.min(Ga.cap, Ga.tot / ins.length) * src.dmgK) } }
  const Da = R.dance; if (Da) { const src = G.byId[Da.s]; if (!src || !src.alive) R.dance = null; else if ((Da.w -= dt) <= 0) {      // 乱舞：一拍——不在安全那块的都挨
    let n = 0; for (const p of liveP(G)) if (!danceIn(Da, p.x, p.y)) { n++; ev(G, { k: 'danceHit', t: p.id }); raidHit(G, src, p, Da.pct) } src.act = 'spin'; src.actT = 0; ev(G, { k: 'danceBeat', u: Da.s, i: Da.beat, n, x: Da.x, y: Da.y, q: Da.q });
    if (++Da.beat > Da.beats) R.dance = null; else { Da.q = (Da.q + Da.dir + 4) % 4; Da.w = Da.wd = Da.gap } } }
  const I = R.inhale; if (I) { const e = G.byId[I.s];      // 吞噬：把人往嘴里拽；嘴边一圈每秒咬一口
    if (!e || !e.alive || !e.bc || e.bc.id !== 'inhale') R.inhale = null;
    else if (e.bc.t > I.a.warn) { const ps = liveP(G); for (const p of ps) { const dx = e.x - p.x, dy = e.y - p.y, d = len2(dx, dy); if (d > e.r + p.r + 4) { const st = Math.min(d - e.r - p.r - 4, I.a.pull * dt); p.x += dx / d * st; p.y += dy / d * st; clampB(G, p) } }
      if ((I.acc += dt) >= 1) { I.acc -= 1; for (const p of ps) if (dist(e, p) - p.r <= e.r + I.a.r) { ev(G, { k: 'inhaleHit', t: p.id }); raidHit(G, e, p, I.pct) } } } }
  const W = R.swal; if (W) { const u = G.byId[W.id], e = G.byId[W.s];      // 吞坦：在肚子里每秒掉血；时间到（或者它死了）吐出来
    if (!u || !u.alive) R.swal = null;
    else if (!e || !e.alive || (W.t -= dt) <= 0) { R.swal = null; u.swal = 0; u.stun = .6; const an = e ? e.face : -PI / 2; if (e) { u.x = e.x + dcos(an) * (e.r + u.r + 40); u.y = e.y + dsin(an) * (e.r + u.r + 40) } clampB(G, u); u.px = u.x; u.py = u.y; if (e) { e.act = 'shoot'; e.actT = 0; e.actId = 'spit' } ev(G, { k: 'spit', t: u.id }) }
    else { u.swal = W.t; u.x = e.x; u.y = e.y; u.stun = Math.max(u.stun, .1); if ((W.acc += dt) >= 1) { W.acc -= 1; dealDmg(G, e, u, u.hpMax * W.pct, { raw: 1, swal: 1 }) } } }
  for (const u of G.party) if (u.alive) { const b = hasBuff(u, 'dot'); if (b && b.fei && !b.sp && b.t <= TICK * 1.5) { b.sp = 1; plagueSpread(G, u, b) } }      // 疫气：没人驱散，到点传给旁边两个人
  const Hg = R.hunger; if (Hg) { const src = G.byId[Hg.s]; if (!src || !src.alive || G.state !== 'play') R.hunger = null; else if ((Hg.acc += dt) >= Hg.a.gap) {      // 饥饿：越来越疼
    Hg.acc -= Hg.a.gap; const p = Math.min(Hg.a.max, Hg.a.pct + Hg.a.ramp * Hg.n++) * src.dmgK; ev(G, { k: 'hungerHit', u: Hg.s, p: Math.round(p * 1000) / 10 }); for (const q of liveP(G)) raidHit(G, src, q, p) } }
  ydTick(G, dt);      /* 幽都狱第二步（23_raid2.js） */
}
/* 腾空：半血飞上狱墙（打不到），放小怪、扔羽刃；时间到或者小怪死光落回来砸一圈；没杀掉的小怪被它吃了，让它更凶 */
function flyStart(G, e, F) {
  const B = fightBox(G); e.fly = { t: F.t, a: F, x0: e.x, y0: e.y, tx: B.cx + (e.x - B.cx) * .4, ty: B.cy - B.hh + 70, k: 0, fc: 2.5, land: null }; e.bc = null; e.swing = null; e.act = 'raise'; e.actT = 0; e.actId = 'fly'; e.stun = .3;
  const pool = G.party.filter(p => p.alive && !isTank(G, p)); let i = 0;
  for (const [m, n] of F.adds) for (let j = 0; j < n; j++, i++) {
    const sd = i % 2 ? 1 : -1, ad = mkMob(G, m, e.lv, B.cx + sd * (B.hw - 110), B.cy - 120 + i * 70, { hpK: F.hpK, dmgK: e.pow / lvK(e.lv), sumBy: e.id, face: sd > 0 ? PI : 0 });
    clampB(G, ad); ad.px = ad.x; ad.py = ad.y; ad.hx = e.hx; ad.hy = e.hy; ad.stun = .9; ad.prio = 2; ad.combat = true; ad.combatT = G.t; const p = pool.length ? pool[Math.floor(G.rnd() * pool.length)] : null; if (p) addThreat(ad, p, 150);
  }
  G.addsT = G.t; ev(G, { k: 'fly', u: e.id, n: F.n });
}
function flyTick(G, e, dt) {
  const f = e.fly, F = f.a, K = e.pow * e.dmgK; e.stun = Math.max(e.stun, .2); e.vulnT = 0; e.swing = null;
  if (f.k < 1) { f.k = Math.min(1, f.k + dt / .9); e.x = lerp(f.x0, f.tx, f.k); e.y = lerp(f.y0, f.ty, f.k); e.face = PI / 2 }
  if (f.land) { f.land.t -= dt; if (f.land.t <= 0) { e.x = f.land.x; e.y = f.land.y; clampB(G, e); e.fly = null; e.flyDone = 1; e.stun = .5; e.act = 'spin'; e.actT = 0; e.actId = 'land'; let n = 0; for (const m of G.units) if (m.alive && m.sumBy === e.id) { n++; kill(G, m, null) } if (n) e.dmgK *= 1 + F.buff * n; ev(G, { k: 'flyEnd', u: e.id, left: n }) } return }
  f.t -= dt; f.fc -= dt; let adds = 0; for (const m of G.units) if (m.alive && m.sumBy === e.id) adds++;
  if (f.fc <= 0 && f.t > 2) { f.fc = F.feather.cd; const pool = G.party.filter(p => p.alive && !isTank(G, p)); for (let i = 0; i < F.feather.cnt && pool.length; i++) { const p = pool.splice(Math.floor(G.rnd() * pool.length), 1)[0]; addZone(G, { kind: 'circle', x: p.x, y: p.y, r: F.feather.r, t: F.feather.delay + i * .15, dmg: F.feather.dmg * K, s: e.id, n: '羽刃' }) } e.act = 'shoot'; e.actT = 0; e.actId = 'feather'; ev(G, { k: 'feather', u: e.id }) }
  if (f.t <= 0 || (adds === 0 && F.t - f.t > 8)) { const tk = G.tank && G.tank.alive ? G.tank : null, L = F.land; f.land = { x: tk ? tk.x : 0, y: tk ? tk.y : 0, t: L.delay }; addZone(G, { kind: 'circle', x: f.land.x, y: f.land.y, r: L.r, t: L.delay, dmg: L.dmg * K, s: e.id, n: '落地' }); e.act = 'charge'; e.actT = 0; e.actId = 'land'; ev(G, { k: 'flyLand', u: e.id, left: adds }) }
}
function mech3Kill(G, u, src) {
  const R = G.r3; if (!R) return;
  if (u.kind === 'boss') { const W = R.swal; if (W && W.s === u.id) { const t = G.byId[W.id]; if (t) { t.swal = 0; t.stun = .4; t.x = u.x; t.y = u.y + u.r + 30; clampB(G, t); t.px = t.x; t.py = t.y } R.swal = null } for (const k of ['spread', 'quake', 'eat', 'gather', 'dance', 'inhale', 'hunger']) if (R[k] && R[k].s === u.id) { if (k === 'eat') { const t = G.byId[R.eat.id]; if (t) t.habs = 0 } R[k] = null } R.splits = []; R.gales.length = 0; R.swap = null }
  if (u.team === 0) { u.habs = 0; if (u === G.tank) { const o = G.tanks.find(t => t !== u && t.alive); if (o) G.tank = o } }
  ydKill(G, u, src);      /* 幽都狱第二步（23_raid2.js） */
}
/* 该打谁：穷奇飞上去时打小怪（坦克先拉打着别人的）；副坦先拉打着别人的小怪，没有就打首领 */
function mech3Target(G, u, tg, foes) {
  const B = G.boss, tank = isTank(G, u); { const yt = ydTarget(G, u, tg, foes); if (yt) return yt }      /* 鼍鼓的小鼍（23_raid2.js） */
  if (B && B.alive && B.fly) { let best = null, bv = -1e9; for (const f of foes) if (f !== B && !f.fly) { let v = -dist(u, f); const t = G.byId[f.target]; if (tank) { if (t && t.alive && !isTank(G, t)) v += 2000; else if (f.target === u.id) v += 1000 } else if (f.prio) v += 300; if (v > bv) { bv = v; best = f } } return best }
  if (tank && u !== G.tank) { for (const f of foes) if (f !== B && !f.fly) { const t = G.byId[f.target]; if (t && t.alive && !isTank(G, t)) return f } for (const f of foes) if (f !== B && f.target === u.id) return f; return B && B.alive && B.combat ? B : null }
  return null;
}
/* 电脑（和开着自动的玩家）该干的活。返回 1 = 正在赶路或在躲；2 = 到位了站着打；0 = 没活 */
function mech3Duty(G, u) {
  const R = G.r3; if (!R || u.swal > 0) return 0; const B = G.boss, tank = isTank(G, u);
  // 坦克：该嘲讽就嘲讽（换坦、主坦被吞、首领打着别人）
  if (tank && B && B.alive && B.combat && !B.fly && B.target !== u.id) {
    const tt = G.byId[B.target]; let need = (R.swap && R.swap.by === u.id && G.t >= R.swap.at) || (R.swal && R.swal.by === u.id && G.t >= R.swal.at);
    if (tt && tt.alive && !isTank(G, tt) && !hasBuff(B, 'taunt')) { if (!u.ai.tq) u.ai.tq = G.t + .5 + G.rnd() * .6; if (G.t >= u.ai.tq) need = true } else u.ai.tq = 0;
    if (need) { u.target = B.id; if (dist(u, B) - B.r > 320) { moveTo(u, B.x, B.y, B.r + 40); return 1 } if (castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt') === 'ok') { u.ai.tq = 0; ev(G, { k: 'taunt3', u: u.id }) } }
  }
  { const dy = ydDuty(G, u); if (dy) return dy }      /* 幽都狱第二步：振翅、四目、自号、焚风、双首齐啄、喷泥、拖出泥潭、去喝泉水（23_raid2.js） */
  // 躲旋风：看它的路线会不会扫到我
  for (const w of R.gales) { const al = (u.x - w.x) * w.dx + (u.y - w.y) * w.dy, pe = -(u.x - w.x) * w.dy + (u.y - w.y) * w.dx, lim = w.r + u.r + 26;
    if (al > -lim && Math.abs(pe) < lim && al / w.spd + Math.max(0, w.warm) < 2.6) { let sg = pe >= 0 ? 1 : -1; if (!inBox(fightBox(G), u.x - w.dy * sg * 70, u.y + w.dx * sg * 70, 20)) sg = -sg; dutyHold(u); u.mx = -w.dy * sg; u.my = w.dx * sg; return 1 } }
  const I = R.inhale; if (I) { const e = G.byId[I.s]; if (e && e.alive) { const dx = u.x - e.x, dy = u.y - e.y, d = len2(dx, dy) || 1; if (d < e.r + I.a.r + u.r + 90) { dutyHold(u); u.mx = dx / d; u.my = dy / d; return 1 } u.target = e.id; return dutyStand(G, u) } }
  const D = R.dance; if (D) { const g = danceSpot(G, u, D); if (len2(g.x - u.x, g.y - u.y) > 14) { dutyHold(u); moveTo(u, g.x, g.y, 8); return 1 } return dutyStand(G, u) }
  const S = R.spread; if (S && S.spots[u.id]) { const g = S.spots[u.id]; dutyHold(u); if (len2(g.x - u.x, g.y - u.y) > 12) { moveTo(u, g.x, g.y, 6); return 1 } return dutyStand(G, u) }
  if (R.splits.length) {
    const mi = R.splits.findIndex(m => m.id === u.id);
    if (mi >= 0) { const g = splitSpot(G, R.splits[mi]); dutyHold(u); if (len2(g.x - u.x, g.y - u.y) > 14) { moveTo(u, g.x, g.y, 8); return 1 } return dutyStand(G, u) }
    const gi = R.splitG[u.id]; if (gi !== undefined) { const m = G.byId[R.splits[gi].id]; if (m && m.alive) { const an = (u.id % 6) * 1.05, gx = m.x + dcos(an) * 24, gy = m.y + dsin(an) * 18; dutyHold(u); if (len2(gx - u.x, gy - u.y) > 16) { moveTo(u, gx, gy, 8); return 1 } return dutyStand(G, u) } }
  }
  const Ga = R.gather; if (Ga) { const m = G.byId[Ga.id];
    if (m && m.alive) { if (m === u) { const g = gatherSpot(G, G.byId[Ga.s] || B); dutyHold(u); if (len2(g.x - u.x, g.y - u.y) > 12) { moveTo(u, g.x, g.y, 6); return 1 } return dutyStand(G, u) }
      if (u !== G.tank) { const an = (u.id % 7) * .9, gx = m.x + dcos(an) * 30, gy = m.y + dsin(an) * 22; dutyHold(u); if (len2(gx - u.x, gy - u.y) > 18) { moveTo(u, gx, gy, 8); return 1 } return dutyStand(G, u) } } }
  // 噬心：专管坦克的治疗一直给主坦读大治疗，把盾吃穿；另一个在最后几秒也来帮
  const E = R.eat; if (E && roleOf(u) === 'heal') { const tk = G.byId[E.id];
    if (tk && tk.alive && tk.habs > 0 && (u.ai.heal === 'tank' || (E.t < 5 && tk.habs > tk.habsMax * .3))) {
      if (dist(u, tk) > HEAL_RANGE - 40) { moveTo(u, tk.x, tk.y, HEAL_RANGE - 80); return 1 }
      if (!u.cast && !(u.gcd > 0)) { u.ftarget = tk.id; const id = u.cls === 'priest' ? (hasBuff(tk, 'hot') ? 'p_mend' : 'p_hot') : 'pl_light'; castSk(G, u, id) }
      return u.cast || u.gcd > 0 ? dutyStand(G, u) : 0;
    } }
  // 副坦：先拉打着别人的小怪；打首领时站在首领侧面（不吃正面的扇形），随时准备接手
  if (tank && u !== G.tank) {
    for (const f of G.units) if (f.team === 1 && f.alive && f.combat && f !== B && !f.fly) { const t = G.byId[f.target]; if (t && t.alive && !isTank(G, t) && !hasBuff(f, 'taunt') && G.t - f.combatT > .8) { const k = u.target; u.target = f.id; if (castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt') !== 'ok') u.target = k; return 0 } }
    if (B && B.alive && B.combat && !B.fly && !G.units.some(f => f.team === 1 && f.alive && f !== B && f.target === u.id)) {
      const cx = -dsin(B.face), cy = dcos(B.face), sd = (u.x - B.x) * cx + (u.y - B.y) * cy >= 0 ? 1 : -1, g = { x: B.x + cx * sd * (B.r + u.r + 14), y: B.y + cy * sd * (B.r + u.r + 14), r: u.r }; clampB(G, g); u.target = B.id;
      if (len2(g.x - u.x, g.y - u.y) > 22) { moveTo(u, g.x, g.y, 8); return 1 } return dutyStand(G, u);
    }
  }
  return 0;
}
/* 疫气（蜚）：驱散后那人脚下冒一圈疫云，过一会儿炸——走开；没驱散到点传给离他最近的两个人 */
function plagueBurst(G, u, b) { const e = G.byId[b.fei], a = b.a; if (!e || !e.alive) return; addZone(G, { kind: 'circle', x: u.x, y: u.y, r: a.r, t: a.delay, dmg: a.bdmg * e.pow * e.dmgK, s: e.id, n: '疫云' }); ev(G, { k: 'plagueBurst', t: u.id, x: u.x, y: u.y, r: a.r }) }
function plagueSpread(G, u, b) {
  const e = G.byId[b.fei]; if (!e || !e.alive) return; const near = G.party.filter(p => p !== u && p.alive && !(p.swal > 0) && !hasBuff(p, 'dot')).sort((p, q) => dist(p, u) - dist(q, u)).slice(0, 2);
  for (const p of near) addBuff(p, 'dot', b.a.t, { pct: b.pct, acc: 0, fei: b.fei, a: b.a }); ev(G, { k: 'plagueSpread', t: u.id, ids: near.map(p => p.id) });
}

/* ---------- 野外：刺客「趁势」（等级开到 30 那一块加的，2026-12-15） ----------
   刺客单刷死得比别的职业多（模拟 10→20 级死 8 次，别的 1–3 次）：怪一直正对着你，「背袭」「背刺必暴」用不上，野外打得最慢；
   又是皮甲近战、没有自疗和宠物，打一只怪掉的血是战士、猎人、法师的两倍，接连撞上两三只就倒。
   办法只动野外：刺客在野外每打倒一只怪（毒、毒雾打死的也算）回一成二的血。副本、竞技场不受影响。 */
const ROGUE_KILL_HEAL = .12;
function fieldKill(G, u, src) {
  if (src && src.team === 0 && src.alive && src.cls === 'rogue' && !u.sumBy) healU(G, null, src, src.hpMax * ROGUE_KILL_HEAL, 1);
}

/* 21_tal2.js */
/* ================= 天赋第二层以后的内核（2026-12-15，帮手「庚」） =================
   天赋数据在 13_talents.js 的 TREE_MORE；这里按 flag 名字（都以 t_ 开头）找效果。多点的 flag 值就是点了几点（f.t_xxx = 1 / 2 / 3）。
   挂进旧流程的地方（20_sim.js、22_arena.js）都是单独一行，没点这些天赋的人（u.t2 为假）一行都不走，原来的指纹不变：
     heroExtra → tal2Init      有没有点（u.t2）、身上的状态（u.t2s）、内置冷却（u.t2c）、自己放在地上的东西（u.t2z）
     heroMul   → tal2Mul       伤害加成              critChance → tal2Crit   暴击（返回 2 = 必定暴击）
     dealDmg   → tal2Taken     挨打的一方：减伤、转伤（arenaDmg 里也有）     tal2CritDmg  暴击伤害
               → tal2Hit       打完以后：暴击回血、要命时不倒、毒传开、庇护碎了……（arenaDmg 里也有）
     healU     → tal2HealPre / tal2HealPost
     castSk    → tal2Cost 耗多少、tal2Cast 读多久
     doSkill   → tal2Do        改了用法的技能、招牌技能（返回 true = 这一招这里放完了，原来那段不走）
               → tal2After     放完技能顺手的事
     unitUpdate→ tal2Tick      每一拍：地上的东西、连震、朱雀、自动保命……
     飞行物打中 → tal2Proj      （t2p 是正在打中的那一个）
     botAct    → tal2Bot       电脑（队友、开自动的玩家、竞技场的对手）怎么用这些技能
   确定性照旧：随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2。
   T2K 是要调的数（每秒伤害对齐用），改了跑 node test/builds.js（README「天赋补到满级」一节）。 */
const T2K = {
  shatter: 55,       // 崩甲：每层破甲引爆打多少（重斩是 180）
  army: 200,         // 破军砸地
  sea: [80, 12],     // 怒海：狂暴结束炸开 = 底数 + 每次暴击
  quake: .35,         // 三叠浪每下是震地的几成
  ray: [640, 190],   // 陨光：底数 + 每层圣印
  sealburst: .5,     // 印爆溅射几成
  locust: 200,       // 飞蝗每箭
  phantom: 235,      // 无影每刀
  soulburn: 2.5,       // 焚魄：剩下的持续伤害乘几
  hex: 240,          // 咒焰
  phoenix: .25,      // 朱雀每团火是炎弹的几成
  abyss: 150,        // 北冥每秒
  storm: [130, 30],  // 九霄每道雷 = 底数 + 每层充能
  discharge: 90,     // 放电每层充能
  firering: 1,     // 炎环比霜环疼多少
  burn: 50,          // 炎环、火遁烧的每秒
  spring: 110,       // 圣泉每秒
  grove: 70,         // 灵木每秒
  thunderlock: 300,  // 雷锁
  pstack: .3,       // 叠毒：多出来的每层是一层毒伤的几成
  envenom: 1.2,        // 蚀心：处决打出毒几秒的伤害
  wave: .1,          // 血浪：第二刀几成（血浪已撤，w37 改成「血刃」；这段留着不生效）
  kindle: .01,       // 薪火：每点每层多少暴击
  chase: .2,         // 追焰：追的那团火几成
  frostbolt: 1.25,      // 寒魄：寒弹是炎弹的几成伤害
  twinsear: .25,     // 双灼：圣击多几成
  searproc: .05,     // 燎魂：每点每秒几率
  tox: 1,            // 毒爆：剩下的毒伤乘几
};
const t2n = (u, k) => (u.flags && u.flags[k]) || 0;      // 这个天赋点了几点
const t2ok = (u, e) => e && e.alive && !e.reset && e.team !== u.team;
function t2foes(G, u, x, y, r) { const out = []; for (const e of G.units) if (e.team !== u.team && e.alive && !e.reset && len2(e.x - x, e.y - y) - e.r <= r) out.push(e); return out }
function t2cone(G, u, a, r, half) { const out = []; for (const e of G.units) if (e.team !== u.team && e.alive && !e.reset) { const dx = e.x - u.x, dy = e.y - u.y, d = len2(dx, dy); if (d - e.r <= r && (d < e.r + u.r || Math.abs(angDiff(a, datan2(dy, dx))) <= half + e.r / Math.max(30, d))) out.push(e) } return out }
function t2taunt(G, u, e, t) { if (!e.threat) return; addBuff(e, 'taunt', t, { by: u.id }); let mx = 0; for (const k in e.threat) if (e.threat[k] > mx) mx = e.threat[k]; e.threat[u.id] = mx * 1.2 + 400; e.target = u.id; engage(G, e, u) }
function t2behind(G, u, tg) {      // 闪到目标背后（不算影步）
  const ox = u.x, oy = u.y, d = tg.r + u.r + 6; u.x = tg.x - dcos(tg.face) * d; u.y = tg.y - dsin(tg.face) * d; clampB(G, u); u.px = u.x; u.py = u.y; u.face = tg.face; ev(G, { k: 'blink', u: u.id, ox, oy });
}
const t2cap = u => 3 + t2n(u, 't_sunder5');                 // 破甲最多几层
const t2fury = u => 5 + t2n(u, 't_furymax');                // 血怒最多几层
const t2charge = u => 4 + t2n(u, 't_chargemax');            // 充能最多几层
const t2pcap = u => 1 + t2n(u, 't_poisonstack');            // 淬毒最多几层
function t2poison(G, u, e, add) {      // 给 e 叠 add 层淬毒（刺客的）
  const b = hasBuff(e, 'poison', u.id), mine = !!b, n = Math.min(t2pcap(u), (mine ? b.n || 1 : 0) + add), base = 60 * (1 + skb(u, 'r_poison', 'dmg')) * u.pow;
  addBuff(e, 'poison', 12 + skb(u, 'r_poison', 'dur'), { dps: base * (1 + T2K.pstack * (n - 1)), by: u.id, acc: mine ? b.acc : 0, n });
}
/* 没点第二层以后天赋的人也会走到 tal2Do / tal2After（等级技能裂锋、血刃带 t2）：身上的状态、内置冷却、地上的东西三样一起建，免得以后点了天赋 tal2Init 以为建过了 */
function t2state(u) { u.t2s = {}; u.t2c = u.t2c || {}; u.t2z = u.t2z || []; return u.t2s }
function tal2Init(G, u, ps) {
  let on = false; for (const k in u.flags) if (k.charCodeAt(0) === 116 && k[1] === '_') { on = true; break }
  u.t2 = on; if (!on) return; G.t2on = 1;
  if (!u.t2s) { u.t2s = {}; u.t2c = {}; u.t2z = [] }
  if (u.pet && u.flags.t_beastking) { u.pet.k *= 1.2; u.pet.sz = 1.35 } else if (u.pet) u.pet.sz = 1;
}
/* ---------- 伤害、暴击 ---------- */
function tal2Mul(G, u, tg, o) {
  const f = u.flags; let k = 1, b;
  if (f.t_warpath && hasBuff(u, 't_war')) k *= 1 + .03 * f.t_warpath;
  if (u.t2sk === 'pl_strike' && hasBuff(u, 't_ray')) k *= 1.4;
  if (f.t_eagle && dist(u, tg) > 260) k *= 1 + .06 * f.t_eagle;
  if (f.t_bond && u.stk && u.stk.id === 'bond') k *= 1 + .01 * f.t_bond * u.stk.n;
  if ((f.t_venomdmg || f.t_rot) && (b = hasBuff(tg, 'poison', u.id))) { if (f.t_venomdmg) k *= 1 + .04 * f.t_venomdmg; if (f.t_rot && u.t2sk === 'r_cut') k *= 1 + .02 * f.t_rot * (b.n || 1) }
  if (f.t_shadowheart) { let n = 0; for (const id of ['sear', 'drain']) if (hasBuff(tg, id, u.id)) n++; k *= 1 + .03 * f.t_shadowheart * n }
  if (f.t_frozenheart && hasBuff(tg, 'chill')) k *= 1 + .06 * f.t_frozenheart;
  if (f.t_stormheart && u.stk && u.stk.id === 'charge') k *= 1 + .01 * f.t_stormheart * u.stk.n;
  if (f.t_shadowenergy && hasBuff(u, 't_glide')) k *= 1 + .05 * f.t_shadowenergy;
  if (f.t_windshadow && hasBuff(u, 'flurry')) k *= 1.12;
  return k;
}
function tal2Crit(G, u, tg, o) {
  const f = u.flags, S = u.t2s, p = u.t2p; let c = 0;
  if (f.t_windshadow && o.melee && hasBuff(u, 'flurry')) return 2;
  if (p && p.t2big) return 2;                                                        // 穿杨
  if (f.t_kindling && p && p.k === 'fire' && !p.t2sub) c += T2K.kindle * f.t_kindling * (S.kin || 0);
  if (f.t_judgecrit && hasBuff(tg, 'judged')) c += .12 * f.t_judgecrit;
  if (f.t_scorchlow && tg.hp < tg.hpMax * .3) c += .07 * f.t_scorchlow;
  return c;
}
const tal2CritDmg = u => .03 * t2n(u, 't_critdmg') + (u.flags.t_shadowloop && hasBuff(u, 'shcrit') ? .2 : 0);
/* ---------- 挨打的一方（tg 是英雄）：减伤、镇岳转伤、还光记账 ---------- */
function tal2Taken(G, src, tg, amt, o) {
  if (o.t2r) return amt;
  const S = tg.t2s;
  if (S && S.rl && hasBuff(tg, 'immune')) { S.rl.acc += o.raw ? amt : amt * (src ? src.pow * src.dmgK : 1); return amt }      // 还光：圣盾期间记账（圣盾照样挡掉）
  if (hasBuff(tg, 'immune') || (o.melee && hasBuff(tg, 'evade'))) return amt;
  if (G.t2mount && !hasBuff(tg, 'mount')) for (const p of G.party) if (p !== tg && p.alive && hasBuff(p, 'mount') && len2(p.x - tg.x, p.y - tg.y) <= 160) {      // 镇岳：三成转给立地的那个人
    const part = amt * .3; amt -= part; dealDmg(G, src, p, o.raw ? part : part * (src ? src.pow * src.dmgK : 1), { raw: 1, t2r: 1, phys: o.phys }); break;
  }
  const f = tg.flags || {}; let k = 1, b;
  if (f.t_bastion && hasBuff(tg, 't_bastion')) k *= 1 - .04 * f.t_bastion;
  if (f.t_ragearmor && tg.cls === 'warrior') k *= 1 - .01 * f.t_ragearmor * Math.floor(tg.res / 20);
  if (hasBuff(tg, 'mount')) k *= .6;
  if (f.t_holyground) for (const z of G.fz) if (z.by === tg.id && z.k === 'holy' && len2(tg.x - z.x, tg.y - z.y) <= z.r) { k *= 1 - .04 * f.t_holyground; break }
  if (f.t_holyarmor && (b = hasBuff(tg, 't_harm'))) k *= 1 - .01 * f.t_holyarmor * b.n;
  if (f.t_guardian && tg.pet) k *= 1 - .05 * f.t_guardian;
  if (f.t_snake && hasBuff(tg, 't_snake')) k *= 1 - .08 * f.t_snake;
  if (f.t_blinkguard && hasBuff(tg, 't_bguard')) k *= 1 - .08 * f.t_blinkguard;
  if (f.t_selfhot && hasBuff(tg, 'hot')) k *= 1 - .05 * f.t_selfhot;
  if (f.t_icearmor) { k *= 1 - .03 * f.t_icearmor; if (o.melee && src && src.alive && src.team !== tg.team) addBuff(src, 'chill', 3) }
  if (src && src.team !== tg.team) {      // 别人的天赋罩着我：炽壤（怪站在灼地里）、虚脱（怪中了毒）
    for (const z of G.fz) if (z.k === 'holy' && len2(src.x - z.x, src.y - z.y) <= z.r + src.r) { const w = G.byId[z.by]; if (w && w.flags && w.flags.t_scorch) { k *= .85; break } }
    if ((b = hasBuff(src, 'poison'))) { const w = G.byId[b.by]; if (w && w.flags && w.flags.t_weaken) k *= 1 - .04 * w.flags.t_weaken }
  }
  if (tg.shield > 0 && tg.t2ward) { const w = G.byId[tg.t2ward]; if (w && w.flags && w.flags.t_faith) k *= 1 - .04 * w.flags.t_faith }      // 坚信：套着庇护
  return amt * k;
}
/* ---------- 打完一下以后（src 打 tg，d 是掉的血，abs 是盾挡掉的） ---------- */
function tal2Hit(G, src, tg, d, crit, o, abs) {
  if (tg.t2) {
    const f = tg.flags, C = tg.t2c;
    if (tg.hp <= 0 && f.t_laststand && !(C.ls > 0)) { tg.hp = Math.round(tg.hpMax * .1); addBuff(tg, 'wall', 4); C.ls = [120, 90, 60][f.t_laststand - 1]; ev(G, { k: 't2', e: 'laststand', u: tg.id }) }      // 不退
  }
  if (abs > 0 && tg.shield <= 0 && tg.t2ward) { const w = G.byId[tg.t2ward]; tg.t2ward = 0; if (w && w.alive && w.flags.t_wardbreak && tg.hp > 0) { healU(G, w, tg, tg.hpMax * .03 * w.flags.t_wardbreak, 1); ev(G, { k: 't2', e: 'wardbreak', u: tg.id }) } }      // 反哺
  if (!src || !src.t2 || src.team === tg.team) return;
  const f = src.flags, S = src.t2s;
  if (crit) {
    if (f.t_lifecrit) healU(G, src, src, src.hpMax * .01 * f.t_lifecrit, 1);
    if (f.t_ragesea && S.bz) { const b = hasBuff(src, 'berserk'); S.bzCrit++; if (b && S.bzExt < 2.5) { b.t += .5; S.bzExt += .5 } }
    if (f.t_shadowloop && hasBuff(src, 'shcrit')) { if (src.cds.r_step > 0) src.cds.r_step = Math.max(0, src.cds.r_step - 1); gainRes(src, 4) }
    if (f.t_ruthless && o.melee && G.rnd() < .2 * f.t_ruthless) src.cp = Math.min(5, (src.cp || 0) + 1);
  }
  if (f.t_leech && o.raw && !('phys' in o) && d > 0 && src.cls === 'priest') healU(G, src, src, d * .1 * f.t_leech, 1);      // 饮魂：持续伤害每跳回血
  if (tg.hp <= 0 && f.t_plaguebody) { const b = hasBuff(tg, 'poison', src.id); if (b) { const near = t2foes(G, src, tg.x, tg.y, 260).filter(e => e !== tg).sort((a, c) => len2(a.x - tg.x, a.y - tg.y) - len2(c.x - tg.x, c.y - tg.y)).slice(0, 2); for (const e of near) t2poison(G, src, e, b.n || 1); if (near.length) ev(G, { k: 't2', e: 'spread', x: tg.x, y: tg.y, ids: near.map(e => e.id) }) } }      // 蛊身：毒跳开
}
/* ---------- 治疗 ---------- */
function tal2HealPre(G, u, tg, amt, raw) {
  const f = u.flags;
  if (f.t_rescue && tg.hp < tg.hpMax * .35) amt *= 1 + .1 * f.t_rescue;
  if (f.t_nourish && raw && tg.hp < tg.hpMax * .5 && (hasBuff(tg, 'hot') || hasBuff(tg, 't_sprout'))) amt *= 1 + .15 * f.t_nourish;
  return amt;
}
function tal2HealPost(G, u, tg, v, raw) {
  const f = u.flags;
  if (f.t_selfheal && tg !== u && u.alive) healU(G, null, u, v * .1 * f.t_selfheal, 1);
  if (f.t_spring && raw && tg !== u && u.cls === 'priest' && (hasBuff(tg, 'hot') || hasBuff(tg, 't_sprout'))) addStk(u, 'spring', 10, 30);
  else if (f.t_spring && raw && tg === u && hasBuff(u, 'hot')) addStk(u, 'spring', 10, 30);
}
/* ---------- 放技能：耗多少、读多久 ---------- */
function tal2Cost(G, u, id) {
  if (id === 'w_cleave' && hasBuff(u, 't_army')) return 0;
  if (id === 'pl_light' && hasBuff(u, 't_corona')) return 0;
  if (id === 'h_aim' && u.steady && u.flags.t_steadydmg) return Math.max(0, skv(u, id, 'cost') - 8 * u.flags.t_steadydmg);
  return skv(u, id, 'cost');
}
function tal2Cast(G, u, id, ct) {
  const f = u.flags, S = u.t2s;
  switch (id) {
    case 'pl_light': if (hasBuff(u, 't_corona')) { S.inst = 'corona'; return 0 } if (f.t_overflow && u.stk && u.stk.id === 'glow' && u.stk.n >= 5) { S.inst = 'glow'; return 0 } S.inst = ''; return ct;
    case 'h_aim': if (S.rollshot) return 0; if (f.t_hundred && (S.aimN || 0) % 3 === 2) return ct * .5; return ct;
    case 'p_prayer': if (f.t_prayershield) return 0; if (f.t_hexflame) return 1.5; if (f.t_rebirth && u.stk && u.stk.id === 'spring' && u.stk.n >= 10) return 0; return ct;
    case 'p_smite': return S.fast ? 0 : ct;
    case 'm_bolt': if (f.t_frostbolt && ct > 0) ct = Math.max(.3, ct - .2); if (u.hot && f.t_chase) S.hsNow = 1; return ct;
    case 'm_pyro': if (u.hot && f.t_chase) S.hsNow = 1; return ct;
  }
  return ct;
}
/* ---------- 放技能：改了用法的、招牌的。返回 true = 这里放完了 ---------- */
function tal2Do(G, u, id, tg, m) {
  const f = u.flags, S = u.t2s || t2state(u); u.t2sk = id;
  if (id === 'm_blink') { S.bx = u.x; S.by = u.y }
  if (f.t_windshadow && tg && t2ok(u, tg) && SK[id].range === 'melee' && hasBuff(u, 'flurry') && !behind(u, tg)) t2behind(G, u, tg);      // 风影：每一刀先绕到背后
  switch (id) {
    /* —— 战士 —— */
    case 'w_slash': {
      if (!(f.t_sunder5 || f.t_shatter || f.t_furywave)) return false;
      const cap = t2cap(u), b0 = hasBuff(tg, 'sunder', u.id), n0 = b0 ? b0.n : 0;
      dealDmg(G, u, tg, 180 * m * (f.exec && tg.hp < tg.hpMax * .3 ? 1.5 : 1), { phys: 1, melee: 1, thr: 1.5 }); gainRes(u, 10);
      if (f.sunder && tg.alive) {
        if (f.t_shatter && n0 >= cap) { b0.n = Math.floor(n0 / 2); dealDmg(G, u, tg, T2K.shatter * n0 * m, { phys: 1, melee: 1, thr: 2 }); stunMob(tg, 1.5); if (f.t_warpath) addBuff(u, 't_war', 8); ev(G, { k: 't2', e: 'shatter', u: u.id, t: tg.id, n: n0 }) }
        else { const b = hasBuff(tg, 'sunder', u.id); addBuff(tg, 'sunder', 12, { n: Math.min(cap, (b ? b.n : 0) + 1), by: u.id }) }
      }
      if (f.t_furywave && f.fury && u.stk && u.stk.id === 'fury' && u.stk.n >= t2fury(u) && tg.alive) { dealDmg(G, u, tg, 180 * m * T2K.wave, { phys: 1, melee: 1, thr: 1.5 }); u.stk.t = 8; ev(G, { k: 't2', e: 'wave', u: u.id, t: tg.id }) }
      u.act = 'atk'; return true;
    }
    case 'w_bash': {
      if (!f.t_bashaoe) return false;
      const hit = t2foes(G, u, u.x, u.y, 120); if (hit.indexOf(tg) < 0) hit.push(tg);
      for (const e of hit) { dealDmg(G, u, e, 70 * m, { phys: 1, melee: 1, thr: 2 }); tryIntr(G, u, e); if (e.alive && e.kind === 'mob') t2taunt(G, u, e, 3) }
      ev(G, { k: 't2', e: 'bashring', u: u.id }); u.act = 'bash'; return true;
    }
    case 'w_taunt': {
      if (!f.t_throwtaunt) return false;
      const hit = [tg]; let cur = tg; t2taunt(G, u, tg, 5); dealDmg(G, u, tg, 60 * m, { phys: 1, thr: 2 });
      for (let i = 0; i < 2; i++) { let nx = null, bd = 230; for (const e of t2foes(G, u, cur.x, cur.y, 230)) if (hit.indexOf(e) < 0) { const d = dist(cur, e); if (d < bd) { bd = d; nx = e } } if (!nx) break; hit.push(nx); t2taunt(G, u, nx, 5); dealDmg(G, u, nx, 60 * m, { phys: 1, thr: 2 }); cur = nx }
      ev(G, { k: 't2', e: 'bounce', u: u.id, ids: hit.map(e => e.id) }); return true;
    }
    case 'w_quake': {
      if (!f.t_tripquake) return false;
      S.quake = { n: 3, t: 0, m }; tal2Quake(G, u); return true;
    }
    case 'w_cleave': {
      if (!f.t_sweep) return false;
      const a = datan2(tg.y - u.y, tg.x - u.x); u.face = a; const hit = t2cone(G, u, a, u.r + MELEE_R + 50, 1.05); if (hit.indexOf(tg) < 0) hit.push(tg);
      for (const e of hit) { const b = hasBuff(e, 'sunder', u.id); dealDmg(G, u, e, 270 * m * (1 + .2 * (b ? b.n : 0)) * (e.hp < e.hpMax * .3 ? 1.5 : 1), { phys: 1, melee: 1 }) }
      ev(G, { k: 't2', e: 'sweep', u: u.id, a, r: u.r + MELEE_R + 50 }); u.act = 'atk'; return true;
    }
    case 'w_army': {
      const ox = u.x, oy = u.y, a = datan2(u.y - tg.y, u.x - tg.x), d = tg.r + u.r + 8; u.x = tg.x + dcos(a) * d; u.y = tg.y + dsin(a) * d; clampB(G, u); u.px = u.x; u.py = u.y; u.face = a + PI;
      for (const e of t2foes(G, u, u.x, u.y, 150)) { dealDmg(G, u, e, T2K.army * m, { phys: 1, thr: 2 }); if (e.alive && f.sunder) addBuff(e, 'sunder', 12, { n: t2cap(u), by: u.id }) }
      addBuff(u, 't_army', 6); gainRes(u, 20); ev(G, { k: 'blink', u: u.id, ox, oy, roll: 1 }); ev(G, { k: 't2', e: 'army', u: u.id, x: u.x, y: u.y }); u.act = 'atk'; return true;
    }
    case 'w_rend': {      // 裂锋：耗怒的单体一刀。破甲叠一层；血怒（狂澜）这一刀暴击 +20%
      const ck = f.fury ? WAR_K.rendCrit : 0; u.crit += ck; dealDmg(G, u, tg, WAR_K.rend * m, { phys: 1, melee: 1, thr: 1.5 }); u.crit -= ck;
      if (f.sunder && tg.alive) { const b = hasBuff(tg, 'sunder', u.id); addBuff(tg, 'sunder', 12, { n: Math.min(t2cap(u), (b ? b.n : 0) + 1), by: u.id }) }
      u.act = 'atk'; return true;
    }
    case 'w_bloodblade': {      // 血刃：血怒每层多一成五伤害、多 5% 暴击
      const n = u.stk && u.stk.id === 'fury' ? u.stk.n : 0, ck = .05 * n; u.crit += ck; dealDmg(G, u, tg, WAR_K.blade * m * (1 + WAR_K.bladeN * n), { phys: 1, melee: 1, thr: 1.5 }); u.crit -= ck;
      if (n >= 5) ev(G, { k: 't2', e: 'bblade', u: u.id, t: tg.id, n }); u.act = 'atk'; return true;
    }
    case 'w_mount': {
      addBuff(u, 'mount', 10); G.t2mount = 1; for (const e of t2foes(G, u, u.x, u.y, 160)) if (e.kind === 'mob' || e.kind === 'boss') t2taunt(G, u, e, 3);
      ev(G, { k: 't2', e: 'mount', u: u.id }); return true;
    }
    /* —— 圣骑士 —— */
    case 'pl_taunt': {
      if (!f.t_masstaunt) return false;
      const hit = t2foes(G, u, u.x, u.y, 220); if (hit.indexOf(tg) < 0) hit.push(tg); for (const e of hit) t2taunt(G, u, e, 5);
      ev(G, { k: 't2', e: 'masstaunt', u: u.id }); return true;
    }
    case 'pl_shield': {
      if (!f.t_returnlight) return false;
      addBuff(u, 'immune', 5); S.rl = { acc: 0 }; ev(G, { k: 't2', e: 'rlon', u: u.id }); return true;
    }
    case 'pl_ground': {
      const r = f.bigground ? 137 : 105;
      if (f.t_holyspring) { let low = null, lv = 2; const ft = G.byId[u.ftarget]; if (ft && ft.team === u.team && ft.alive) low = ft; else for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p } const at = low || u; u.t2z.push({ k: 'spring', x: at.x, y: at.y, r, t: 8, dur: 8, acc: 0, v: T2K.spring * m }); ev(G, { k: 't2', e: 'spring', u: u.id, x: at.x, y: at.y }); return true }
      if (f.t_followground) { G.fz.push({ id: G.nid++, k: 'holy', x: u.x, y: u.y, r, t: 8, acc: 0, dmg: 55 * m, thr: 3, by: u.id, follow: u.id }); S.follow = 1; return true }
      return false;
    }
    case 'pl_dawn': {
      if (!f.t_glow) return false;
      const n = u.stk && u.stk.id === 'glow' ? u.stk.n : 0, k = 1 + .08 * f.t_glow * n; if (n) u.stk = null;
      for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) healU(G, u, p, 420 * m * k);
      if (n) ev(G, { k: 't2', e: 'glowburst', u: u.id, n }); return true;
    }
    case 'pl_judge': {
      if (!f.t_sealburst) return false;
      const b = hasBuff(tg, 'seal'), n = b ? b.n : 0; if (b) b.t = 0; dealDmg(G, u, tg, (200 + 130 * n) * m, {}); if (tg.alive) addBuff(tg, 'judged', 8);
      if (n >= 3) { for (const e of t2foes(G, u, tg.x, tg.y, 130)) if (e !== tg) { dealDmg(G, u, e, (200 + 130 * n) * m * T2K.sealburst, {}); if (e.alive && f.seal) { const c = hasBuff(e, 'seal'); addBuff(e, 'seal', 15, { n: Math.min(3, (c ? c.n : 0) + 1) }) } } ev(G, { k: 't2', e: 'sealburst', u: u.id, x: tg.x, y: tg.y }) }
      return true;
    }
    case 'pl_corona': addBuff(u, 't_corona', 10); ev(G, { k: 't2', e: 'corona', u: u.id }); return true;
    case 'pl_ray': {
      const b = hasBuff(tg, 'seal'), n = b ? b.n : 0, v = (T2K.ray[0] + T2K.ray[1] * n) * m; dealDmg(G, u, tg, v, {});
      for (const e of t2foes(G, u, tg.x, tg.y, 110)) if (e !== tg) dealDmg(G, u, e, v * .5, {});
      addBuff(u, 't_ray', 8); ev(G, { k: 't2', e: 'ray', u: u.id, x: tg.x, y: tg.y }); return true;
    }
    /* —— 猎人 —— */
    case 'h_aim': {
      if (!(f.t_steadydmg || f.t_chainstring || f.t_rollshot || f.t_hundred)) return false;
      const st = u.steady, k = 1 + (st && f.t_steadydmg ? .12 * f.t_steadydmg : 0); S.aimN = (S.aimN || 0) + 1;
      if (f.t_hundred && S.aimN % 3 === 0) {      // 穿杨：打穿一条线，必定暴击
        const a = datan2(tg.y - u.y, tg.x - u.x), cs = dcos(a), sn = dsin(a);
        for (const e of G.units) if (e.team !== u.team && e.alive && !e.reset) { const dx = e.x - u.x, dy = e.y - u.y, al = dx * cs + dy * sn, pe = Math.abs(-dx * sn + dy * cs); if (e === tg || (al > 0 && al < 600 && pe < 26 + e.r)) dealDmg(G, u, e, 360 * m * k, { phys: 1, crit: 1 }) }
        ev(G, { k: 'pierce', u: u.id, a }); ev(G, { k: 't2', e: 'hundred', u: u.id, a });
      } else addProj(G, u, tg, 'arrow', 950, { dmg: 360 * m * k * u.pow, phys: 1, big: 1 });
      if (st && f.t_chainstring) { u.cds.h_quick = 0; gainRes(u, 10) }
      u.steady = 0; S.rollshot = 0; u.act = 'shoot'; return true;
    }
    case 'h_quick': {
      if (!f.t_twinshot) return false;
      let a2 = tg, bd = 230; for (const e of t2foes(G, u, tg.x, tg.y, 230)) if (e !== tg) { const d = dist(e, tg); if (d < bd) { bd = d; a2 = e } }
      for (const e of [tg, a2]) { addProj(G, u, e, 'arrow', 950, { dmg: 170 * m * .6 * u.pow, phys: 1 }); if (f.venomshot) addBuff(e, 'poison', 6, { dps: 80 * m * u.pow, by: u.id, acc: 0 }) }
      if (f.steady) u.steady = 1; u.act = 'shoot'; return true;
    }
    case 'h_rain': {
      if (!f.t_followrain) return false;
      G.fz.push({ id: G.nid++, k: 'rain', x: tg.x, y: tg.y, r: 110, t: 4, acc: 0, dmg: 130 * m, thr: 1, by: u.id, followT: tg.id }); S.follow = 1; engage(G, tg, u); u.act = 'shoot'; return true;
    }
    case 'h_conc': {
      if (!f.t_petintr) return false;
      const p = u.pet; if (p) { p.x = tg.x - dcos(u.face) * (tg.r + 18); p.y = tg.y - dsin(u.face) * (tg.r + 18); p.act = 'atk'; p.actT = 0; p.tid = tg.id }
      dealDmg(G, u, tg, 160 * m, { phys: 1 }); const ok = tryIntr(G, u, tg); if (tg.kind === 'mob' && tg.alive) addBuff(tg, 'slow', 3);
      if (ok && p) { addBuff(u, 't_frenzy', 4); ev(G, { k: 't2', e: 'frenzy', u: u.id }) } u.act = 'shoot'; return true;
    }
    case 'h_locust': addBuff(u, 't_locust', 4); S.loc = { acc: 0, m, tid: tg.id }; ev(G, { k: 't2', e: 'locust', u: u.id }); u.act = 'shoot'; return true;
    /* —— 刺客 —— */
    case 'r_cut': {
      if (!(f.t_backcut || f.t_windblade)) return false;
      const hit = f.t_windblade ? t2cone(G, u, datan2(tg.y - u.y, tg.x - u.x), u.r + MELEE_R + 30, 1) : [tg]; if (hit.indexOf(tg) < 0) hit.push(tg);
      const bk = behind(u, tg); for (const e of hit) dealDmg(G, u, e, 98 * m, { phys: 1, melee: 1 });
      u.cp = Math.min(5, (u.cp || 0) + 1 + (f.t_backcut && bk ? 1 : 0)); u.act = 'atk';
      if (f.venom && tg.alive && G.rnd() < .3) { const pz = hasBuff(tg, 'poison', u.id); if (pz) dealDmg(G, u, tg, pz.dps, { raw: 1 }) }
      if (hit.length > 1) ev(G, { k: 't2', e: 'sweep', u: u.id, a: datan2(tg.y - u.y, tg.x - u.x), r: u.r + MELEE_R + 30 }); return true;
    }
    case 'r_poison': {
      if (!f.t_poisonstack) return false;
      t2poison(G, u, tg, 1); engage(G, tg, u); u.cp = Math.min(5, (u.cp || 0) + 1); u.act = 'atk'; return true;
    }
    case 'r_exec': {
      if (!(f.t_chainkill || f.t_envenom)) return false;
      const n = Math.max(1, u.cp || 0), bk = behind(u, tg); u.cp = 0;
      dealDmg(G, u, tg, (50 + 72 * n) * m * (tg.hp < tg.hpMax * .35 ? 1.6 : 1), { phys: 1, melee: 1 }); ev(G, { k: 'finish', u: u.id, n }); u.act = 'atk';
      if (f.t_envenom && tg.alive) { const pz = hasBuff(tg, 'poison', u.id); if (pz) { dealDmg(G, u, tg, pz.dps * T2K.envenom, { raw: 1 }); ev(G, { k: 't2', e: 'envenom', u: u.id, t: tg.id }) } }
      if (f.t_chainkill && n >= 5 && bk) { u.cp = 3; ev(G, { k: 't2', e: 'chainkill', u: u.id }) }
      return true;
    }
    case 'r_cloud': {
      if (!f.t_plaguebody) return false;
      G.fz.push({ id: G.nid++, k: 'cloud', x: u.x, y: u.y, r: 150, t: 8, acc: 0, dmg: 78 * m, thr: 1, by: u.id, follow: u.id, pacc: 0 }); S.follow = 1; return true;
    }
    case 'r_phantom': {
      const list = [tg].concat(t2foes(G, u, u.x, u.y, 300).filter(e => e !== tg).sort((a, b) => dist(u, a) - dist(u, b))).slice(0, 3); while (list.length < 3) list.push(tg);
      for (const e of list) if (e.alive) { t2behind(G, u, e); dealDmg(G, u, e, T2K.phantom * m, { phys: 1, melee: 1, crit: 1 }) }
      if (tg.alive) t2behind(G, u, tg); u.cp = 5; ev(G, { k: 't2', e: 'phantom', u: u.id }); u.act = 'atk'; return true;
    }
    /* —— 牧师 —— */
    case 'p_smite': {
      if (!f.t_twinsear) return false;
      const s = hasBuff(tg, 'sear', u.id), d = hasBuff(tg, 'drain', u.id), both = !!(s && d);
      addProj(G, u, tg, 'holy', 700, { dmg: 330 * m * u.pow * (both ? 1 + T2K.twinsear : 1), big: both ? 1 : 0 }); if (f.sear) addBuff(tg, 'sear', 8, { dps: 70 * m * u.pow, by: u.id, acc: 0 }); return true;
    }
    case 'p_prayer': {
      if (f.t_hexflame) {
        const c = t2ok(u, tg) ? tg : G.byId[u.target]; if (!t2ok(u, c)) return true;
        for (const e of t2foes(G, u, c.x, c.y, 150)) { dealDmg(G, u, e, T2K.hex * m, {}); if (e.alive) addBuff(e, 'sear', 8, { dps: 70 * (1 + skb(u, 'p_smite', 'dmg')) * u.pow, by: u.id, acc: 0 }) }
        engage(G, c, u); ev(G, { k: 't2', e: 'hexflame', u: u.id, x: c.x, y: c.y }); return true;
      }
      if (f.t_prayershield) { const v = 700 * (1 + skb(u, 'p_ward', 'dmg')) * u.pow * .4; for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE && p.shield < v) { p.shield = v; p.shieldT = 12; p.wardBy = 0; p.t2ward = u.id } ev(G, { k: 't2', e: 'massward', u: u.id }); return true }
      if (!(f.t_spring || f.t_rebirth)) return false;
      const n = u.stk && u.stk.id === 'spring' ? u.stk.n : 0, k = 1 + .04 * (f.t_spring || 0) * n, full = f.t_rebirth && n >= 10; if (n) u.stk = null;
      for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) { healU(G, u, p, 380 * m * k); if (full) addBuff(p, 'hot', 8 + skb(u, 'p_hot', 'dur'), { hps: 120 * (1 + skb(u, 'p_hot', 'dmg')) * u.pow, by: u.id, acc: 0 }) }
      if (n) ev(G, { k: 't2', e: 'springburst', u: u.id, n }); return true;
    }
    case 'p_ward': {
      if (f.t_sprout) { addBuff(tg, 't_sprout', 12, { hps: 75 * m * u.pow, by: u.id, acc: 0, pop: 620 * (1 + skb(u, 'p_mend', 'dmg')) * .8 * u.pow }); return true }
      if (!(f.t_massward || f.t_wardbreak || f.t_faith)) return false;
      S.wardN = (S.wardN || 0) + 1; const all = f.t_massward && S.wardN % 5 === 0;
      for (const p of all ? G.party : [tg]) if (p.alive && (p === tg || dist(u, p) <= HEAL_RANGE)) { p.shield = 700 * m * u.pow * (p === tg ? 1 : .6); p.shieldT = 12; p.wardBy = 0; p.t2ward = u.id; if (f.wardmend) healU(G, u, p, p.hpMax * .08, 1) }
      if (all) ev(G, { k: 't2', e: 'massward', u: u.id }); return true;
    }
    case 'p_bloom': {
      if (!f.t_grove) return false;
      u.t2z.push({ k: 'grove', x: u.x, y: u.y, r: 200, t: 12, dur: 12, acc: 0, v: T2K.grove * m }); ev(G, { k: 't2', e: 'grove', u: u.id, x: u.x, y: u.y }); return true;
    }
    case 'p_soulburn': {
      let tot = 0; for (const k of ['sear', 'drain']) { const b = hasBuff(tg, k, u.id); if (b) { tot += b.dps * Math.max(0, b.t); b.t = 0 } }
      dealDmg(G, u, tg, tot * T2K.soulburn + 200 * m * u.pow, { raw: 1 });
      for (const e of t2foes(G, u, tg.x, tg.y, 160)) addBuff(e, 'sear', 8, { dps: 70 * (1 + skb(u, 'p_smite', 'dmg')) * u.pow, by: u.id, acc: 0 });
      ev(G, { k: 't2', e: 'soulburn', u: u.id, x: tg.x, y: tg.y }); return true;
    }
    /* —— 法师 —— */
    case 'm_bolt': {
      if (f.t_frostbolt) { addProj(G, u, tg, 'ice', 760, { dmg: 560 * m * u.pow * T2K.frostbolt, slow: 3, big: 1 }); S.hsNow = 0; return true }
      if (!S.hsNow) return false;
      addProj(G, u, tg, 'fire', 620, { dmg: 560 * m * u.pow, hs: f.hotstreak ? 1 : 0, t2hs: 1 }); S.hsNow = 0; return true;
    }
    case 'm_pyro': {
      if (!S.hsNow) return false;
      addProj(G, u, tg, 'fire', 620, { dmg: 1300 * m * u.pow, hs: f.hotstreak ? 1 : 0, big: 1, t2hs: 1 }); addBuff(tg, 'pyro', 6, { dps: 60 * m * u.pow, by: u.id, acc: 0 }); S.hsNow = 0; return true;
    }
    case 'm_ring': {
      if (!f.t_firering) return false;
      const c = G.byId[u.target], at = t2ok(u, c) && dist(u, c) - c.r <= 460 ? c : u;
      for (const e of t2foes(G, u, at.x, at.y, 150)) { dealDmg(G, u, e, 180 * m * T2K.firering, {}); if (e.alive) addBuff(e, 't_burn', 4, { dps: T2K.burn * m * u.pow, by: u.id, acc: 0 }) }
      if (f.hotstreak) { u.hot = 1; ev(G, { k: 'proc', u: u.id }) } if (at !== u) engage(G, at, u); ev(G, { k: 't2', e: 'firering', u: u.id, x: at.x, y: at.y }); return true;
    }
    case 'm_counter': {
      if (!f.t_thunderlock) return false;
      tryIntr(G, u, tg); engage(G, tg, u); dealDmg(G, u, tg, T2K.thunderlock * m, {}); if (tg.alive) { if (tg.kind === 'mob') addBuff(tg, 'root', 3); else addBuff(tg, 'slow', 3) }
      if (f.charge) u.stk = { id: 'charge', n: t2charge(u), t: f.t_stormheart ? 8 : 4 }; ev(G, { k: 't2', e: 'thunder', u: u.id, x: tg.x, y: tg.y }); return true;
    }
    case 'm_phoenix': S.phx = { t: 12, acc: .5, m, a: u.face }; ev(G, { k: 't2', e: 'phoenix', u: u.id }); return true;
    case 'm_abyss': u.t2z.push({ k: 'abyss', x: tg.x, y: tg.y, r: 160, t: 8, dur: 8, acc: .5, v: T2K.abyss * m }); engage(G, tg, u); ev(G, { k: 't2', e: 'abyss', u: u.id, x: tg.x, y: tg.y }); return true;
    case 'm_storm': addBuff(u, 't_storm', 10); ev(G, { k: 't2', e: 'storm', u: u.id }); return true;
  }
  return false;
}
function tal2Quake(G, u) {      // 三叠浪：震一下
  const Q = u.t2s.quake; for (const e of t2foes(G, u, u.x, u.y, 135)) dealDmg(G, u, e, 260 * Q.m * T2K.quake, { phys: 1, thr: 3 });
  if (u.flags.fury) addStk(u, 'fury', t2fury(u), 8); ev(G, { k: 't2', e: 'quake', u: u.id, x: u.x, y: u.y });
  Q.n--; Q.t = .6; if (Q.n <= 0) u.t2s.quake = null;
}
/* ---------- 放完技能顺手的事（原来那段和上面 tal2Do 放完都走这里） ---------- */
function tal2After(G, u, id, tg) {
  const f = u.flags, S = u.t2s || t2state(u), m = 1 + skb(u, id, 'dmg'), foe = t2ok(u, tg) ? tg : null; u.t2sk = '';
  switch (id) {
    case 'w_bash': if (f.t_bastion) addBuff(u, 't_bastion', 6); break;
    case 'w_charge': if (f.t_chargesunder && f.sunder && foe) { const b = hasBuff(foe, 'sunder', u.id); addBuff(foe, 'sunder', 12, { n: Math.min(t2cap(u), (b ? b.n : 0) + 2), by: u.id }) } break;
    case 'w_rage': if (f.t_ragesea) { S.bz = 1; S.bzExt = 0; S.bzCrit = 0 } break;
    case 'pl_strike':
      if (foe && f.seal && ((f.t_sealx && G.rnd() < .2 * f.t_sealx) || hasBuff(u, 't_ray'))) { const b = hasBuff(foe, 'seal'); if (b) b.n = Math.min(3, b.n + 1) }
      if (f.t_holyarmor) { const b = hasBuff(u, 't_harm'); addBuff(u, 't_harm', 10, { n: Math.min(5, (b ? b.n : 0) + 1) }) }
      break;
    case 'pl_judge': if (f.t_sealward) { const v = 200 * f.t_sealward * u.pow; if (u.shield < v) { u.shield = v; u.shieldT = 8; u.wardBy = 0 } } break;
    case 'pl_light': {
      if (S.inst === 'glow' && u.stk && u.stk.id === 'glow') {      // 满溢：用掉光蕴，溅给血最少的另一个人
        u.stk = null; let low = null, lv = 2; for (const p of G.party) if (p.alive && p !== tg && dist(u, p) <= HEAL_RANGE && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p }
        if (low) healU(G, u, low, 520 * m); ev(G, { k: 't2', e: 'overflow', u: u.id });
      } else if (f.t_glow) addStk(u, 'glow', 5, 30);
      if (hasBuff(u, 't_corona')) for (const p of G.party) if (p.alive && p !== tg && dist(u, p) <= HEAL_RANGE) healU(G, u, p, 520 * m * .2);
      S.inst = ''; break;
    }
    case 'h_quick': if (f.t_echo && foe && u.pet) { const p = u.pet; p.act = 'atk'; p.actT = 0; p.tid = foe.id; p.face = datan2(foe.y - p.y, foe.x - p.x); dealDmg(G, u, foe, 48 * p.k, { phys: 1, nocrit: 1 }); t2petBite(G, u, foe) } break;
    case 'h_roll': if (f.t_rollshot) S.rollshot = 1; if (f.t_snake) addBuff(u, 't_snake', 4); break;
    case 'h_bite': if (f.t_beastking && foe) for (const e of t2foes(G, u, foe.x, foe.y, 120)) if (e !== foe) addBuff(e, 'bleed', 8, { dps: 60 * m * u.pow * u.pet.k, by: u.id, acc: 0 }); break;
    case 'h_bomb': if (f.t_toxicburst && foe) u.t2z.push({ k: 'tox', x: foe.x, y: foe.y, r: 95, t: 1, dur: 1 }); break;
    case 'r_step':
      if (f.t_ghost) addBuff(u, 'evade', Math.max(t2n(u, 't_ghost'), (hasBuff(u, 'evade') || { t: 0 }).t));
      if (f.t_daze && foe) stunMob(foe, .3 * f.t_daze);
      if (f.t_shadowlong) { const b = hasBuff(u, 'shcrit'); if (b) b.t += f.t_shadowlong }
      if (f.t_shadowenergy) { gainRes(u, 15 * f.t_shadowenergy); addBuff(u, 't_glide', 6) }
      if (f.t_poisonstep && foe) { for (const e of t2foes(G, u, foe.x, foe.y, 120)) t2poison(G, u, e, 1); ev(G, { k: 't2', e: 'poisonstep', u: u.id, x: foe.x, y: foe.y }) }
      break;
    case 'r_flurry': if (f.t_windshadow) { const b = hasBuff(u, 'flurry'); if (b) b.t += 4 } break;
    case 'p_smite': S.fast = 0; break;
    case 'p_bell': if (f.t_massbell && tg) { for (const p of G.party) if (p !== tg && p.alive && dist(p, tg) <= 200) { const b = hasBuff(p, 'bell'); if (!b || b.t < 3) addBuff(p, 'bell', 3) } ev(G, { k: 't2', e: 'massbell', u: tg.id }) } break;
    case 'm_blink': if (f.t_firetrail && S.bx !== undefined) u.t2z.push({ k: 'flame', x: S.bx, y: S.by, r: 90, t: 4, dur: 4, acc: 0, v: T2K.burn * 1.2 }); if (f.t_blinkguard) addBuff(u, 't_bguard', 3); break;
  }
  if (SK[id].buff) return;
  if (f.t_stormheart && u.stk && u.stk.id === 'charge') u.stk.t = 8;
  if (f.t_discharge && f.charge) {      // 放电：叠满以后再出手的那一下放出去
    if (S.dis) { S.dis = 0; const c = foe || G.byId[u.target], n = u.stk && u.stk.id === 'charge' ? u.stk.n : t2charge(u); if (t2ok(u, c)) { for (const e of t2foes(G, u, c.x, c.y, 120)) dealDmg(G, u, e, T2K.discharge * n, {}); ev(G, { k: 't2', e: 'discharge', u: u.id, x: c.x, y: c.y }) } u.stk = null }
    else if (u.stk && u.stk.id === 'charge' && u.stk.n >= t2charge(u)) S.dis = 1;
  }
  if (hasBuff(u, 't_storm') && id !== 'm_storm') { const c = foe || G.byId[u.target]; if (t2ok(u, c)) { dealDmg(G, u, c, T2K.storm[0] + T2K.storm[1] * (u.stk && u.stk.id === 'charge' ? u.stk.n : 0), {}); ev(G, { k: 't2', e: 'bolt', u: u.id, x: c.x, y: c.y }) } }
}
/* 怒溢：输出战士怒气 80 以上，普攻之后多耗 20 怒气多砍一截（不占公共冷却）。破甲每层多一成，血怒必定暴击 */
const WAR_K = { rend: 260, rendCrit: .1, blade: 170, bladeN: .1, dump: 90, dumpGap: 70, gap: .5 };      // 裂锋、血刃的伤害（强度 100% 时）、裂锋给狂澜加的暴击、血刃每层血怒加几成；电脑：怒气到 dump 先按裂锋，重斩在冷却时到 dumpGap 就按，重斩还要等 gap 秒以上时裂锋补空档
function warOverflow(G, u, tg) {
  u.res -= WAR_OVF.cost; const sd = u.flags.sunder ? hasBuff(tg, 'sunder', u.id) : null, k = 1 + (sd ? .1 * sd.n : 0);
  const ck = u.flags.fury ? .3 : 0; u.crit += ck; dealDmg(G, u, tg, WAR_OVF.dmg * k, { phys: 1, melee: 1 }); u.crit -= ck; ev(G, { k: 't2', e: 'ovf', u: u.id, t: tg.id });
}
/* 契兽咬了一口以后：同心叠层、兽王溅射 */
function t2petBite(G, u, tg) {
  const f = u.flags; if (!tg) return;
  if (f.t_bond) addStk(u, 'bond', 5, 6);
  if (f.t_beastking) for (const e of t2foes(G, u, tg.x, tg.y, 90)) if (e !== tg) dealDmg(G, u, e, 24 * u.pet.k, { phys: 1, nocrit: 1 });
}
/* ---------- 飞行物打中以后 ---------- */
function tal2Proj(G, u, tg, p, r) {
  const f = u.flags, S = u.t2s; u.t2p = null;
  if (p.k === 'fire' && f.t_kindling && !p.t2sub && !p.t2bird) S.kin = r < 0 ? 0 : (S.kin || 0) + 1;
  if (p.t2hs && f.t_chase && tg.alive) addProj(G, u, tg, 'fire', 720, { dmg: p.dmg * T2K.chase, t2sub: 1 });
  if (p.k === 'ice' && f.t_icesplit && r < 0 && hasBuff(tg, 'chill')) { for (const e of t2foes(G, u, tg.x, tg.y, 130)) if (e !== tg) { dealDmg(G, u, e, p.dmg * .5, { raw: 1 }); if (e.alive) addBuff(e, 'chill', 5) } ev(G, { k: 't2', e: 'icesplit', x: tg.x, y: tg.y }) }
}
/* ---------- 每一拍 ---------- */
function tal2Tick(G, u, dt) {
  const f = u.flags, S = u.t2s, C = u.t2c;
  if (S.stg !== G.stageI) { S.stg = G.stageI; u.t2z.length = 0; S.quake = null; S.phx = null; S.rl = null; S.loc = null; S.bz = 0; S.dis = 0 }      // 进了下一关：地上的东西清掉
  for (const k in C) if (C[k] > 0) C[k] -= dt;
  const P = u.pet; if (P && P.act === 'atk' && P.actT === 0) { if (f.t_petspeed) P.t -= .1 * f.t_petspeed; if (hasBuff(u, 't_frenzy')) P.t *= .5; t2petBite(G, u, G.byId[P.tid]) }      // 契兽这一拍刚咬了一口
  if (f.t_autoward && u.hp < u.hpMax * .35 && !(C.aw > 0) && u.shield <= 0) { u.shield = 900 * u.pow; u.shieldT = 8; u.wardBy = 0; C.aw = [90, 70, 50][f.t_autoward - 1]; ev(G, { k: 't2', e: 'autoward', u: u.id }) }
  if (f.t_vanish && u.hp < u.hpMax * .4 && !(C.vn > 0)) { addBuff(u, 'evade', 3); C.vn = [90, 70, 50][f.t_vanish - 1]; ev(G, { k: 't2', e: 'vanish', u: u.id }) }
  if (f.t_autobell && u.hp < u.hpMax * .4 && !(C.ab > 0)) { addBuff(u, 'bell', 5); C.ab = [90, 70, 50][f.t_autobell - 1]; ev(G, { k: 't2', e: 'autobell', u: u.id }) }
  if (S.follow) { let any = false; for (const z of G.fz) if (z.by === u.id) { if (z.follow) { z.x = u.x; z.y = u.y; any = true } else if (z.followT) { const t = G.byId[z.followT]; if (t && t.alive) { z.x = t.x; z.y = t.y } any = true }
      if (z.pacc !== undefined && f.t_plaguebody) { z.pacc += dt; if (z.pacc >= 1) { z.pacc -= 1; for (const e of t2foes(G, u, z.x, z.y, z.r)) t2poison(G, u, e, 1) } } }
    if (!any) S.follow = 0 }
  if (S.quake) { S.quake.t -= dt; if (S.quake.t <= 0) tal2Quake(G, u) }
  if (G.led) G.led.at(u.id, S.bz ? S.bzK : 0);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
  if (S.bz && !hasBuff(u, 'berserk')) { S.bz = 0; for (const e of t2foes(G, u, u.x, u.y, 160)) dealDmg(G, u, e, T2K.sea[0] + T2K.sea[1] * S.bzCrit, { phys: 1 }); ev(G, { k: 't2', e: 'sea', u: u.id, x: u.x, y: u.y, n: S.bzCrit }) }      // 怒海：狂暴结束炸开
  if (G.led) G.led.at(u.id, S.rl && S.rl.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
  if (S.rl && !hasBuff(u, 'immune')) {      // 还光：圣盾结束，记下的伤害一半治疗、一半圣火
    const v = S.rl.acc * .5, al = G.party.filter(p => p.alive && dist(u, p) <= 300), fs = t2foes(G, u, u.x, u.y, 160); S.rl = null;
    if (v > 0) { for (const p of al) healU(G, u, p, v / al.length, 1); for (const e of fs) dealDmg(G, u, e, v, { raw: 1, thr: 2 }) } ev(G, { k: 't2', e: 'rloff', u: u.id, v: Math.round(v) });
  }
  if (G.led) G.led.at(u.id, S.loc && S.loc.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
  if (S.loc) {      // 飞蝗
    if (!hasBuff(u, 't_locust')) S.loc = null;
    else { S.loc.acc += dt; if (S.loc.acc >= .5) { S.loc.acc -= .5; const c = G.byId[S.loc.tid], at = t2ok(u, c) ? c : G.byId[u.target]; if (t2ok(u, at)) { for (const e of t2foes(G, u, at.x, at.y, 200)) { dealDmg(G, u, e, T2K.locust * S.loc.m, { phys: 1 }); if (e.alive) addBuff(e, 'poison', 6, { dps: 80 * (1 + skb(u, 'h_quick', 'dmg')) * u.pow, by: u.id, acc: 0 }) } ev(G, { k: 't2', e: 'volley', u: u.id, x: at.x, y: at.y }) } } }
  }
  if (S.phx) {      // 朱雀：绕着飞，每秒吐一团火
    const B = S.phx; B.t -= dt; B.a += dt * 2.2; B.acc -= dt;
    if (B.t <= 0) S.phx = null;
    else if (B.acc <= 0) { B.acc += 1; const c = G.byId[u.target]; if (t2ok(u, c) && dist(u, c) < 560) { const bx = u.x + dcos(B.a) * 42, by = u.y + dsin(B.a) * 26; G.proj.push({ id: G.nid++, k: 'fire', x: bx, y: by, px: bx, py: by, tid: c.id, s: u.id, spd: 640, dmg: 560 * T2K.phoenix * B.m * u.pow, phys: 0, slow: 0, hs: f.hotstreak ? 1 : 0, t2bird: 1 }); if (c.threat && !c.combat) engage(G, c, u) } }
  }
  if (hasBuff(u, 't_storm') && u.stk && u.stk.id === 'charge' && u.stk.t < 1) u.stk.t = 1;      // 九霄：充能不散
  if ((f.t_searproc || f.t_plague || f.t_scorch) && (S.sec = (S.sec || 0) + dt) >= 1) {      // 每秒算一次的：燎魂、百毒、炽壤
    S.sec -= 1;
    let pz = 0;      /* 百毒：只要有怪中着我的毒就掷一次（以前是每只中毒的怪各掷一次——一群怪全中毒时爆裂陷阱几乎每秒都好，跟毒爆一起无限循环） */
    for (const e of G.units) if (e.team !== u.team && e.alive && !e.reset) {
      if (f.t_searproc && !S.fast) { const b = hasBuff(e, 'sear', u.id); if (b && G.rnd() < T2K.searproc * f.t_searproc) { S.fast = 1; ev(G, { k: 't2', e: 'searproc', u: u.id }) } }
      if (f.t_plague && !pz && hasBuff(e, 'poison', u.id)) pz = 1;
      if (f.t_scorch) for (const z of G.fz) if (z.by === u.id && z.k === 'holy' && len2(e.x - z.x, e.y - z.y) <= z.r + e.r) { gainRes(u, 6); break }
    }
    if (pz && u.cds.h_bomb > 0 && G.rnd() < .1 * f.t_plague) { u.cds.h_bomb = 0; ev(G, { k: 't2', e: 'plague', u: u.id }) }
  }
  /* 挂在怪身上、由我来跳的：炎环、火遁的灼烧（t_burn）；挂在队友身上的春芽 */
  for (const e of G.units) { if (!e.alive) continue; const b = e.buffs.length ? hasBuff(e, e.team === u.team ? 't_sprout' : 't_burn', u.id) : null; if (!b) continue;
    if (G.led) G.led.at(u.id, b.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    b.acc += dt; if (b.acc < 1) continue; b.acc -= 1;
    if (b.id === 't_burn') dealDmg(G, u, e, b.dps, { raw: 1 });
    else { healU(G, u, e, b.hps, 1); if (e.hp < e.hpMax * .5) { healU(G, u, e, b.pop, 1); rmBuff(e, 't_sprout'); ev(G, { k: 't2', e: 'sprout', u: e.id }) } }
  }
  /* 自己放在地上的：圣泉、灵木、北冥、火遁留下的火、毒爆的定时 */
  for (let i = u.t2z.length - 1; i >= 0; i--) {
    const z = u.t2z[i]; z.t -= dt;
    if (G.led) G.led.at(u.id, z.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    if (z.k === 'tox') { if (z.t <= 0) { u.t2z.splice(i, 1); tal2Tox(G, u, z) } continue }
    z.acc -= dt; if (z.acc <= 0) { z.acc += z.k === 'flame' ? .5 : 1;
      if (z.k === 'spring' || z.k === 'grove') { for (const p of G.party) if (p.alive && len2(p.x - z.x, p.y - z.y) <= z.r) healU(G, u, p, z.v); if (z.k === 'grove' && f.t_spring) addStk(u, 'spring', 10, 30) }
      else for (const e of t2foes(G, u, z.x, z.y, z.r)) { dealDmg(G, u, e, z.v, { nocrit: z.k === 'flame' ? 1 : 0 }); if (z.k === 'abyss' && e.alive) { addBuff(e, 'chill', 1.5); if (e.kind === 'mob') addBuff(e, 'slow', 1.5) } }
    }
    if (z.t <= 0) u.t2z.splice(i, 1);
  }
}
function tal2Tox(G, u, z) {      // 毒爆：爆裂陷阱落地那一下，引爆中毒的（剩下的毒伤一下打出来，毒就散了）、没中毒的染上毒
  const base = 80 * (1 + skb(u, 'h_quick', 'dmg')) * u.pow; let n = 0;      /* 引爆完不再给它续一整份新毒：以前炸完马上又挂满 6 秒，陷阱一好就再炸一整份，毒伤翻了好几倍 */
  for (const e of t2foes(G, u, z.x, z.y, z.r)) { const b = hasBuff(e, 'poison', u.id); if (b) { dealDmg(G, u, e, b.dps * Math.max(0, b.t) * T2K.tox, { raw: 1 }); rmBuff(e, 'poison', u.id); n++; gainRes(u, 5) } else if (e.alive) addBuff(e, 'poison', 6, { dps: base, by: u.id, acc: 0 }) }
  ev(G, { k: 't2', e: 'tox', x: z.x, y: z.y, n });
}
/* ---------- 电脑怎么用（botAct 里：原来 want 表那一圈之后、按职业出手之前）。返回 true = 这一下出手了 ---------- */
function tal2Bot(G, u, tg, foes, still, near, hurt) {
  const f = u.flags, S = u.t2s || {}, has = id => u.sk.indexOf(id) >= 0, ready = id => has(id) && !((u.cds[id] || 0) > 0), go = id => castSk(G, u, id) === 'ok';
  const big = tg.kind === 'boss' || foes.length >= 2 || G.kind === 'arena';
  switch (u.cls) {
    case 'warrior':
      if (roleOf(u) === 'dps' && u.gcd <= 0 && !u.cast && dist(u, tg) - tg.r <= u.r + MELEE_R) {      // 输出战士：怒气快满先用裂锋泄掉，再打体系（血刃 / 断岳），重斩好了先按重斩（不要钱还涨怒气），重斩还要等一阵时裂锋补空档
        const keep = (has('w_cleave') && !(u.cds.w_cleave > 1.5) ? skv(u, 'w_cleave', 'cost') : 0) + (has('w_bloodblade') && !(u.cds.w_bloodblade > 1.5) ? 20 : 0);
        if (near(135) >= 2 && ready('w_quake') && u.res >= 40 && go('w_quake')) return true;      /* 身边两只以上：先震地 */
        if (ready('w_rend') && (u.res >= WAR_K.dump || (u.res >= WAR_K.dumpGap && (u.cds.w_slash || 0) > 0)) && go('w_rend')) return true;      /* 怒气快满：先泄（重斩好了的时候等更满一点再泄） */
        if (ready('w_bloodblade') && (!f.fury || (u.stk && u.stk.id === 'fury' && u.stk.n >= 3)) && go('w_bloodblade')) return true;
        if (ready('w_rend') && (u.cds.w_slash || 0) > WAR_K.gap && u.res >= 30 + keep && go('w_rend')) return true;      /* 重斩还要等一阵：裂锋补空档（只差一点就等重斩，重斩不要钱还涨怒气） */
      }
      if (ready('w_mount') && big && (u === G.tank || G.party.length === 1) && (u.hp < u.hpMax * .6 || hurt(.6) >= 2)) go('w_mount');
      if (ready('w_army') && big && dist(u, tg) - tg.r < 400 && go('w_army')) return true;
      if (f.t_tripquake && !S.quake && u.res >= 40 && near(135) >= 1 && go('w_quake')) return true;
      if (f.t_throwtaunt && (u === G.tank) && ready('w_taunt')) { let loose = 0; for (const e of foes) if (e.target !== u.id && e.kind === 'mob') loose++; if (loose >= 2) { go('w_taunt') } }
      break;
    case 'paladin': {
      const r = roleOf(u);
      if (ready('pl_corona') && (hurt(.55) >= 2 || (G.party.length === 1 && u.hp < u.hpMax * .5))) go('pl_corona');
      if (r === 'heal') {
        if (hasBuff(u, 't_corona')) { let low = null, lv = .95; for (const p of G.party) if (p.alive && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p } if (low) { u.ftarget = low.id; if (go('pl_light')) return true } }
        if (f.t_holyspring && ready('pl_ground') && hurt(.8) >= 1 && go('pl_ground')) return true;
        if (f.t_glow && ready('pl_dawn') && u.stk && u.stk.id === 'glow' && u.stk.n >= 5 && hurt(.8) >= 2 && go('pl_dawn')) return true;
        if (f.t_overflow && still && u.stk && u.stk.id === 'glow' && u.stk.n >= 5 && hurt(.75) >= 1) { let low = null, lv = 2; for (const p of G.party) if (p.alive && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p } u.ftarget = low.id; if (go('pl_light')) return true }
      }
      if (ready('pl_ray') && go('pl_ray')) return true;
      if (f.t_masstaunt && u === G.tank && ready('pl_taunt')) { let loose = 0; for (const e of foes) if (e.target !== u.id && e.kind === 'mob') loose++; if (loose >= 2) go('pl_taunt') }
      break;
    }
    case 'hunter':
      if (ready('h_locust') && go('h_locust')) return true;
      if (f.steady && !u.steady && still && !u.cast && u.gcd <= 0 && ready('h_quick') && go('h_quick')) return true;      // 蓄势：先速射，下一发瞄射读条减半
      if (f.t_rollshot && S.rollshot && go('h_aim')) return true;
      break;
    case 'rogue':
      if (ready('r_phantom') && big && go('r_phantom')) return true;
      if (f.t_windshadow && ready('r_flurry') && big && dist(u, tg) - tg.r < 120) castSk(G, u, 'r_flurry');      // 风影：疾风成了爆发，好了就开
      if (f.t_poisonstep && ready('r_step') && foes.length >= 2 && dist(u, tg) - tg.r < 300) castSk(G, u, 'r_step');
      if ((f.t_ghost || f.t_daze) && ready('r_step') && tg.target === u.id && (f.t_daze || u.hp < u.hpMax * .8) && dist(u, tg) - tg.r < 200) castSk(G, u, 'r_step');      // 绕后、鬼影：被怪盯着打就影步到它背后（愣住、躲几秒）
      if (f.t_poisonstack && u.gcd <= 0 && tg.hp > 500 * tg.pow) { const b = hasBuff(tg, 'poison', u.id); if ((!b || (b.n || 1) < t2pcap(u) || b.t < 4) && (u.cp || 0) < 5 && go('r_poison')) return true }
      break;
    case 'priest': {
      if (roleOf(u) === 'dps') {      // 咒系当输出：别把公共冷却全花在加血上（原来的牧师那段是按治疗写的）
        if (u.cast || u.gcd > 0) return true;
        if (u.hp < u.hpMax * .4 && u.shield <= 0) { u.ftarget = u.id; if (go('p_ward')) return true }
        if (G.party.length === 1 && u.hp < u.hpMax * .5) { u.ftarget = u.id; if (!hasBuff(u, 'hot') && go('p_hot')) return true; if (still && u.hp < u.hpMax * .35 && go('p_mend')) return true }      // 一个人练级：自己顶一顶
        if (ready('p_soulburn')) { const s = hasBuff(tg, 'sear', u.id), d = hasBuff(tg, 'drain', u.id); if (s && d && d.t < 3.5 && go('p_soulburn')) return true }
        if (has('p_drain') && !hasBuff(tg, 'drain', u.id) && tg.hp > 600 * tg.pow && go('p_drain')) return true;
        if (f.t_hexflame && still && ready('p_prayer') && go('p_prayer')) return true;
        if (G.party.length > 1 && hurt(.35) >= 1) { let low = null, lv = 2; for (const p of G.party) if (p.alive && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p } if (low && !hasBuff(low, 'hot')) { u.ftarget = low.id; if (go('p_hot')) return true } }
        if (still || S.fast) go('p_smite');
        return true;
      }
      if (f.t_rebirth && u.stk && u.stk.id === 'spring' && u.stk.n >= 10 && hurt(.85) >= 2 && go('p_prayer')) return true;
      if (f.t_prayershield && ready('p_prayer') && foes.length) { let bare = 0; for (const p of G.party) if (p.alive && p.shield <= 0) bare++; if (bare >= 3 && go('p_prayer')) return true }
      if (f.t_massbell && ready('p_bell') && hurt(.6) >= 3) { const tk = G.tank && G.tank.alive ? G.tank : u; u.ftarget = tk.id; go('p_bell') }
      break;
    }
    case 'mage':
      if (ready('m_storm') && big) go('m_storm');
      if (ready('m_phoenix') && big && go('m_phoenix')) return true;
      if (ready('m_abyss') && (tg.hp > 1500 * tg.pow || foes.length >= 3) && go('m_abyss')) return true;
      if (f.t_firering && ready('m_ring') && go('m_ring')) return true;
      break;
  }
  return false;
}

/* 21_raidmap.js */
/* ================= 团本大地图（帮手「乙」）：幽都狱像野外那样一张大图，十个人一路跑过去 =================
   G.kind 还是 'dungeon'（首领机制、电脑队友、掉落、团灭那一套照用），另加 G.big = 1、G.map（RAID_MAP 里的一张）、G.bounds = { t: 'm' }（clampB 转到 clampMap）。
   · 区域之间是墙，墙上的门（gate）在这个区域的首领都倒了以后才开（G.gates[区域号]）；首领在自己的圆场地里，开打 3 秒后场地封住（G.seal），场外的人卷进来，打完或团灭才开。
   · 小怪一窝一窝的（pack）：站桩的、巡逻的；走近了整窝冲过来（engage 在大地图里按窝拉，不再整张图一起上）；离镜头远的睡着不算。
   · 不在打的时候（raidWalk）：九个电脑排着队跟着领队走（手动时领队是玩家，开自动时是主坦）；玩家走近一窝怪、走进首领场地或按「开怪」，主坦先冲上去；
     开自动时主坦按 o 的顺序一窝一窝往前推，大家血蓝回到八成五 / 六成再走。
   · 团灭：在这个区域的复活点站起来（raidRespawn，retryStage 转过来）；倒下的首领、清掉的小怪不复活。打完一场，死了的队友被扶起来（三成血）。
   · 每周进度照旧：这周打倒的首领不刷出来；一个区域的首领都倒了，这个区域的小怪也不刷、门直接开。
   随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2。 */
const regionAt = (M, x, y) => { for (const r of M.regions) if (x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) return r; return null };
const gateBetween = (M, a, b) => M.walls.find(w => w.gate && w.gate.r === Math.min(a.id, b.id));
const RAID_FORM = [[-70, -60], [-70, 60], [-140, -100], [-140, 0], [-140, 100], [-210, -70], [-210, 70], [-280, -40], [-280, 40]];      // 跟着走的队形（领队身后几排：往后多远、往旁边多远）
function raidMapInit(G, DG, opts) {
  const M = RAID_MAP[DG.map], done = (opts && opts.done) || []; G.big = 1; G.map = M; G.bounds = { t: 'm', w: M.w, h: M.h }; G.gates = {}; G.seal = null; G.bossU = []; G.objs = [];
  for (const r of M.regions) { const bs = M.arenas.filter(a => a.reg === r.id); if (bs.length && bs.every(a => done.indexOf(a.boss) >= 0)) G.gates[r.id] = 1 }
  let pid = 0;
  for (const pk of M.packs) {
    pid++; if (G.gates[pk.reg]) continue; const cx = pk.at ? pk.at[0] : (pk.pat[0][0] + pk.pat[1][0]) / 2, cy = pk.at ? pk.at[1] : (pk.pat[0][1] + pk.pat[1][1]) / 2;
    for (const [m, dx, dy] of pk.mobs) { const e = mkMob(G, m, DG.lv, cx + dx, cy + dy, { hpK: M.hpK, dmgK: M.dmgK, pack: pid }); e.pk = pk; e.pkOff = [dx, dy]; if (pk.pat) e.pat = { i: 0 }; if (pk.aggro) e.aggro = pk.aggro }
    G.objs.push({ o: pk.o, reg: pk.reg, pack: pid });
  }
  for (const a of M.arenas) { pid++; if (done.indexOf(a.boss) >= 0) continue; const e = mkMob(G, a.boss, DG.lv, a.x, a.y, { pack: pid }); e.arena = a; e.aggro = a.pull || 230; G.bossU.push(e); G.objs.push({ o: a.o, reg: a.reg, boss: e }) }
  G.objs.sort((p, q) => p.o - q.o);
  G.region = M.regions[0]; G.stage = { n: G.region.n, room: 'big', boss: '' }; G.stageI = 0; G.stageT = 0; G.pull = true; G.calm = 9; G.boss = null;
  const [ex, ey] = M.entry; G.party.forEach((u, i) => { u.x = u.px = ex + ((i % 5) - 2) * 60; u.y = u.py = ey - 40 + Math.floor(i / 5) * 60; u.face = -PI / 2; u.hp = u.hpMax; u.res = CLS[u.cls].res.n === '怒气' ? 0 : u.resMax });
  mech2Stage(G); mech3Stage(G); G.r3.head = -PI / 2; G.door = { x: ex, y: ey - 40 };      /* 中途换人从这儿跑进来（子的 crewDoor） */
}
/* 走不出地图、穿不过关着的门和墙；首领场地封住以后，里面的出不去、外面的进不来（没有 team 的点——机制算的落脚点——当成在里面） */
function clampMap(G, u) {
  const M = G.map, hw = M.w / 2 - u.r, hh = M.h / 2 - u.r;
  if (u.x < -hw) u.x = -hw; else if (u.x > hw) u.x = hw; if (u.y < -hh) u.y = -hh; else if (u.y > hh) u.y = hh;
  for (const W of M.walls) {
    const v = W.a === 'h', p = v ? u.y : u.x, q = v ? u.x : u.y, lim = u.r + 16; if (q < W.from - u.r || q > W.to + u.r || Math.abs(p - W.at) >= lim) continue;
    const g = W.gate; if (g && G.gates[g.r] && Math.abs(q - g.c) <= g.w / 2 - u.r) continue;
    const pp = u.py !== undefined ? (v ? u.py : u.px) : p, side = (pp !== W.at ? pp - W.at : p - W.at) >= 0 ? 1 : -1; if (v) u.y = W.at + side * lim; else u.x = W.at + side * lim;
  }
  const S = G.seal; if (S && S.closed) {
    const dx = u.x - S.x, dy = u.y - S.y, d = len2(dx, dy) || 1, inside = u.team === undefined || (u.team === 0 ? u.sealIn : u.id === S.b || u.sumBy === S.b);
    if (inside) { const m = S.r - u.r; if (d > m) { u.x = S.x + dx / d * m; u.y = S.y + dy / d * m } }
    else if (u.team === 0) { const m = S.r + u.r + 4; if (d < m) { u.x = S.x + dx / d * m; u.y = S.y + dy / d * m } }
  }
}
/* 首领场地（机制要用的范围）：封着的时候是那一圈，不然照旧是房间 */
function fightBox(G) { const S = G.seal; if (G.big && S) return { cx: S.x, cy: S.y, r: S.r, hw: S.r, hh: S.r }; const B = G.bounds; return B.t === 'c' ? { cx: 0, cy: 0, r: B.r, hw: B.r, hh: B.r } : { cx: 0, cy: 0, hw: B.w / 2, hh: B.h / 2 } }
/* 从 (x, y) 朝 an 方向走到场地边上有多远（留出 m） */
function boxReach(F, x, y, an, m) {
  const c = dcos(an), s = dsin(an);
  if (F.r) { const ox = x - F.cx, oy = y - F.cy, R = F.r - m, b = ox * c + oy * s, cc = ox * ox + oy * oy - R * R, D = b * b - cc; return D > 0 ? -b + Math.sqrt(D) : 0 }
  return Math.min(c > .01 ? (F.cx + F.hw - m - x) / c : c < -.01 ? (F.cx - F.hw + m - x) / c : 1e9, s > .01 ? (F.cy + F.hh - m - y) / s : s < -.01 ? (F.cy - F.hh + m - y) / s : 1e9);
}
const inBox = (F, x, y, m) => F.r ? len2(x - F.cx, y - F.cy) <= F.r - m : Math.abs(x - F.cx) <= F.hw - m && Math.abs(y - F.cy) <= F.hh - m;
/* 不在打的怪：远的睡着；巡逻的在两个点之间来回走；有人走近整窝冲过来（首领要有人进了它的场地才动） */
function raidIdle(G, e, dt) {
  const P = G.player; if (Math.abs(e.x - P.x) > 1700 || Math.abs(e.y - P.y) > 1300) return;
  for (const p of G.party) if (p.alive && !(p.swal > 0) && dist(p, e) < e.aggro) { if (e.arena && dist(p, e.arena) > e.arena.r) continue; engage(G, e, p); return }
  const pt = e.pat && e.pk.pat; if (pt) { const k = e.pat.i, tx = pt[k][0] + e.pkOff[0], ty = pt[k][1] + e.pkOff[1], dx = tx - e.x, dy = ty - e.y, d = len2(dx, dy); if (d < 8) e.pat.i = 1 - k; else { e.mx = dx / d * .45; e.my = dy / d * .45 } }
}
/* 谁领队：手动的玩家领；开着自动（或者测试里写了 lead）由主坦领 */
function raidLeader(G) { const P = G.player; if (P.alive && !(P.swal > 0) && !G.opts.lead && (!G.auto || G.manual)) return P; return G.tank && G.tank.alive ? G.tank : G.party.find(p => p.alive) }
/* 往 (x, y) 走；不在一个区域就先走到两个区域之间的门口，再穿过去 */
function navTo(G, u, x, y, stop) {
  const M = G.map, ra = regionAt(M, u.x, u.y), rb = regionAt(M, x, y);
  if (ra && rb && ra !== rb) {
    const nx = M.regions[M.regions.indexOf(ra) + (rb.id > ra.id ? 1 : -1)], W = nx && gateBetween(M, ra, nx);
    if (W) { const g = W.gate, v = W.a === 'h', sa = Math.sign(v ? (ra.y0 + ra.y1) / 2 - W.at : (ra.x0 + ra.x1) / 2 - W.at), off = (v ? u.x : u.y) - g.c, near = Math.abs((v ? u.y : u.x) - W.at) < 130, k = Math.abs(off) < g.w / 2 - 30 && near ? -110 : 95;
      if (v) moveTo(u, g.c, W.at + sa * k, 10); else moveTo(u, W.at + sa * k, g.c, 10); return false }
  }
  return moveTo(u, x, y, stop);
}
const raidFighting = G => G.units.some(e => e.team === 1 && e.alive && e.combat);
function raidReady(G) { for (const p of G.party) if (p.alive) { if (p.hp < p.hpMax * .85) return false; if (CLS[p.cls].res.n === '法力' && p.res < p.resMax * .6) return false } return true }
/* 下一个要打的：按 o 的顺序，门开着的区域里还有活物的第一个（返回那一窝里离领队最近的一只，或者首领） */
function raidNext(G, from) {
  for (const ob of G.objs) {
    if (ob.reg > 1 && !G.gates[ob.reg - 1]) continue;
    if (ob.boss) { if (ob.boss.alive) return ob.boss; continue }
    let best = null, bd = 1e9; for (const e of G.units) if (e.team === 1 && e.alive && e.pack === ob.pack) { const d = dist(from, e); if (d < bd) { bd = d; best = e } } if (best) return best;
  }
  return null;
}
/* 开自动时的领队（主坦）：大家血蓝够了、人都跟上了，就去拉下一窝；首领要等人更齐 */
function raidLeadAI(G, u) {
  const R = G.r3, tg = raidNext(G, u); if (!tg) return; const tank = isTank(G, u);
  let ok = raidReady(G); if (ok && tg.arena) for (const p of G.party) if (p.alive && dist(p, u) > 380) { ok = false; break }
  if (!ok) { if (!R.waitT) R.waitT = G.t; if (G.t - R.waitT < 25) return } else R.waitT = 0;      // 等满 25 秒就不再等（打起来时清掉，见 raidMapTick）
  u.target = tg.id; const d = dist(u, tg) - tg.r;
  if (tank && !tg.arena && d < 420) { if (u.cls === 'warrior' && castSk(G, u, 'w_charge') === 'ok') return; if (d < 320 && castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt') === 'ok') return }
  navTo(G, u, tg.x, tg.y, tg.r + u.r + 8);
}
function raidFollow(G, u, L) {
  const R = G.r3; if (L.moving) R.head = L.face; const h = R.head === undefined ? -PI / 2 : R.head, fol = G.party.filter(p => p.alive && p !== L && !(p.swal > 0)), i = fol.indexOf(u), S = RAID_FORM[Math.max(0, i) % RAID_FORM.length];
  const ch = dcos(h), sh = dsin(h), g = { x: L.x + ch * S[0] - sh * S[1], y: L.y + sh * S[0] + ch * S[1], r: u.r }; clampB(G, g);
  if (len2(g.x - u.x, g.y - u.y) > 26) navTo(G, u, g.x, g.y, 10);
}
/* 电脑（和开着自动的玩家）不在打的时候：主坦有「开怪」的活先去拉；领队往前推；其余的人跟着走 */
function raidWalk(G, u, dt) {
  const R = G.r3; if (!R) return; const L = raidLeader(G);
  if (u === G.tank && R.pullT) { const t = G.byId[R.pullT];
    if (!t || !t.alive || t.combat) R.pullT = 0;
    else { u.target = t.id; const d = dist(u, t) - t.r; if (d < 430 && u.cls === 'warrior' && castSk(G, u, 'w_charge') === 'ok') return; if (d < 320 && castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt') === 'ok') return; navTo(G, u, t.x, t.y, t.r + u.r + 8); return } }
  if (u === L) { raidLeadAI(G, u); return }
  raidFollow(G, u, L);
}
/* 每一拍（dungeonTick 转过来）：玩家在哪个区域、首领场地封不封、首领倒了开门和掉落、打完扶起倒下的队友、手动领队时谁去开怪 */
function raidMapTick(G, dt) {
  const M = G.map, R = G.r3, P = G.player, I = G.input;
  { const r = regionAt(M, P.x, P.y); if (r && r !== G.region) { G.region = r; G.stage.n = r.n; G.door = { x: r.cp[0], y: r.cp[1] }; ev(G, { k: 'region', n: r.n, id: r.id }) } }
  for (const e of G.bossU) {
    if (e.alive && e.combat && !G.seal) { G.seal = { x: e.arena.x, y: e.arena.y, r: e.arena.r, b: e.id, t: 3, closed: 0 }; G.boss = e; R.pullT = 0; for (const p of G.party) p.sealIn = 0; ev(G, { k: 'seal', u: e.id, t: 3 }) }
    if (!e.alive && !e.r3done) {
      e.r3done = 1; const reg = e.arena.reg, left = G.bossU.filter(b => b.alive).length; G.stage.boss = e.mob; if (G.boss === e) G.boss = null; G.seal = null;
      if (G.bossU.filter(b => b.arena.reg === reg).every(b => !b.alive) && !G.gates[reg]) { G.gates[reg] = 1; ev(G, { k: 'gateOpen', r: reg }) }
      ev(G, { k: 'clear', i: Math.max(0, G.dg.stages.findIndex(s => s.boss === e.mob)), boss: e.mob, last: left ? 0 : 1 }); if (!left) { G.result = 'win'; G.state = 'ending'; G.endIn = 2.8 }
    }
  }
  const S = G.seal; if (S) { const e = G.byId[S.b];
    if (!e || !e.alive || e.reset) { G.seal = null; if (G.boss === e) G.boss = null; ev(G, { k: 'unseal' }) }
    else if (!S.closed && (S.t -= dt) <= 0) { S.closed = 1;
      for (const p of G.party) if (p.alive) { const dx = p.x - S.x, dy = p.y - S.y, d = len2(dx, dy) || 1; if (d <= S.r - p.r) p.sealIn = 1; else if (d < S.r + 900) { const ox = p.x, oy = p.y, k = (S.r - 50) / d; p.x = p.px = S.x + dx * k; p.y = p.py = S.y + dy * k; p.sealIn = 1; p.dash = null; ev(G, { k: 'blink', u: p.id, ox, oy }) } }
      ev(G, { k: 'sealClose', u: e.id }) } }
  const fight = raidFighting(G); if (fight) R.waitT = 0;
  if (!fight && G.calm > 3) for (const u of G.party) if (!u.alive) { u.alive = true; u.hp = Math.round(u.hpMax * .3); u.act = ''; u.buffs.length = 0; u.swal = 0; u.habs = 0; ev(G, { k: 'revive', u: u.id }) }
  // 手动领队（玩家不是坦克）：走近一窝怪、走进首领场地、或者按了「开怪」——主坦去拉
  if (I.pull || (!fight && raidLeader(G) === P && P !== G.tank && !R.pullT)) {
    let best = null, bd = I.pull ? 700 : 300;
    for (const e of G.units) if (e.team === 1 && e.alive && !e.combat && !e.reset) { if (e.arena) { if (dist(P, e.arena) < e.arena.r - 30 || (I.pull && dist(P, e) < 700)) { best = e; break } continue } const d = dist(P, e); if (d < bd) { bd = d; best = e } }
    if (best && !fight) R.pullT = best.id;
  }
  I.pull = 0;
}
/* 团灭：在这个区域的复活点站起来；正在打的怪回家回满血（首领从头来），倒下的首领和清掉的小怪不复活 */
function raidRespawn(G) {
  const M = G.map, r = G.region || M.regions[0], [cx, cy] = r.cp;
  for (const e of G.units) if (e.team === 1 && e.alive && (e.combat || e.reset)) {
    mobReset(G, e); if (!e.alive) continue; e.reset = false; e.x = e.px = e.hx; e.y = e.py = e.hy; e.hp = e.hpMax; e.stun = 0; e.bc = null; e.swing = null; e.act = '';
    if (e.kind === 'boss') { e.dmgK = 1; e.enr = 0; e.stacks = 0; e.flyDone = 0; e.fly = null; e.r3a = null; e.face = PI / 2; e.guardK = 0; ydReset(G, e) }
    if (e.pat) e.pat.i = 0;
  }
  G.zones.length = G.proj.length = G.fz.length = G.traps.length = 0; G.seal = null; G.boss = null; G.intr = null;
  G.party.forEach((u, i) => { u.alive = true; u.hp = u.hpMax; u.res = CLS[u.cls].res.n === '怒气' ? 0 : u.resMax; u.x = u.px = cx + ((i % 5) - 2) * 55; u.y = u.py = cy + (Math.floor(i / 5) - .5) * 55; u.buffs.length = 0; u.shield = 0; u.cast = null; u.act = ''; u.target = 0; u.dash = null; u.stun = 0; u.swal = 0; u.habs = 0; u.sealIn = 0; u.ai.goal = null; u.ai.dz = 0; u.mx = u.my = 0 });
  mech3Stage(G); G.state = 'play'; G.calm = 9; ev(G, { k: 'respawn3', n: r.n });
}
/* 放技能时手上没有目标（也没有在打的怪）：只挑够得着的——离得不远（600 以内）、同一个区域或门开着、首领要人已经站进它的场地 */
function raidNear(G, u) {
  const M = G.map, ra = regionAt(M, u.x, u.y); let best = null, bd = 600;
  for (const e of G.units) { if (e.team === u.team || !e.alive || e.reset) continue; const d = dist(u, e) - e.r; if (d >= bd) continue;
    if (e.arena && dist(u, e.arena) > e.arena.r) continue; const rb = regionAt(M, e.x, e.y); if (ra && rb && ra !== rb && !G.gates[Math.min(ra.id, rb.id)]) continue; bd = d; best = e }
  return best;
}
/* 测试用（LAZY=1）：玩家「站着不动」在大地图上的意思——不躲机制、只按第一个技能，但不打的时候会跟着队伍走 */
function raidLazy(G) { const P = G.player, I = G.input; I.mx = I.my = 0; if (!P.alive || raidFighting(G)) return; const L = G.tank && G.tank.alive ? G.tank : null; if (!L) return; const dx = L.x - P.x, dy = L.y - P.y, d = len2(dx, dy); if (d > 160) { I.mx = dx / d; I.my = dy / d } }


/* 21_skill.js */
/* ================= 电脑队友的水平：会犯错的电脑（帮手「子」，2026-12-15） =================
   玩家原话：「电脑 ai 玩家不可能完全不犯错嘛，也有偶尔犯错，经常犯错的我就给他踢出去，组新的人。」
   - 每个电脑队友可以带一个水平 u.skill：一个 0–1 的数（1 最稳；癸的模拟玩家给的就是这个数），或者一个档名（'steady' / 'ok' / 'sloppy'），
     或者一张表（字段见 SK_ASPECT，0 = 一点不犯错，1 = 老犯错；可以只写一部分，再写一个 k 当综合）。
     **不设 u.skill 的人跟原来一模一样**：下面的钩子都先看 u.skill，不设就不多调一次 G.rnd，原有副本、天赋、练级的指纹一位不差。
   - 犯错全用 G.rnd（内核的种子）：同一个种子、同一队人，错得一模一样。
   - 失误统计 u.mis = { hit 吃机制, intr 漏打断, die 倒下, gap 发呆 } 在所有副本里都记（只数数，不改战斗，不调随机数）。
   挂进旧流程的地方（20_sim.js，每处单独一行，注释里带「子」）：
     botAI 开头        skillAI     发呆（输出断档、治疗慢半拍、坦克走神）、开怪前乱跑去拉怪、新招来的人从入口跑进来
     botAI 躲红圈      skillReact  反应慢的多站一会儿才走
     botAI 站位以后    skillPos    站错地方：输出站到首领正面、坦克把首领的脸转向大家
     botAct 开头       skillHold   发呆的时候不出手（也不打断、不嘲讽）
     wantIntr          skillIntr   打断归一个人：他可能晚了、漏了；别人偶尔在最后关头补
     mechDuty 开头     skillDuty   机制反应慢、整个漏掉、点名了还往人堆里跑
     tickG             skillTick   失误统计；电脑犯了错报一个 oops 事件（头顶冒一句话用，67_party.js）
   换人：crewSet 把场上一个电脑队友整个换成另一个人（同一个单位对象，id 和在队里的位置不变），crewEnter 让他从入口跑进来。 */
const SK_ASPECT = { re: '躲红圈的反应', me: '机制（分摊、点名、躲柱子……）', it: '打断', dp: '输出手法（断档）', hl: '治疗手快手慢', tk: '坦克（走神丢仇恨、脸没转开）', wd: '乱跑（开怪前去拉怪、站错位置）' };
/* 三种人：综合水平 k（1 最稳）落在哪一段。招人时按「大多数偶尔犯错、少数经常犯错、极少数很稳」来抽（SK_MIX） */
const SK_TIER = { steady: { n: '很稳', lo: .86, hi: .98 }, ok: { n: '偶尔犯错', lo: .45, hi: .8 }, sloppy: { n: '经常犯错', lo: .12, hi: .38 } };
const SK_MIX = [['steady', .08], ['ok', .72], ['sloppy', .2]];
/* 犯错的总力度：1 = 现在这样；调大整体更容易出事（发呆、站错、机制漏掉的几率和反应慢的秒数都乘它），调小更稳。改了要跑 test/skill.js */
const SK_HARD = 1;
const skTier = x => x >= .84 ? 'steady' : x >= .42 ? 'ok' : 'sloppy';
function skHash(s) { let h = 0x811c9dc5; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return h >>> 0 }
/* 把 u.skill 摊成各项的「犯错倾向」（0–1）。一个数的时候：每项 = 1 − 水平，再按名字加一点固定的偏差（有人打断好、躲圈差），每次算出来一样 */
function skillOf(u) {
  const src = u.skill; let P = u.skp; if (P && P.src === src && P.nm === u.name) return P;
  P = { src, nm: u.name };
  if (src && typeof src === 'object') { P.k = src.k !== undefined ? clamp(src.k, 0, 1) : .6; for (const a in SK_ASPECT) P[a] = src[a] !== undefined ? clamp(src[a], 0, 1) : 1 - P.k }
  else { const T = SK_TIER[src], x = T ? (T.lo + T.hi) / 2 : clamp(+src || 0, 0, 1), R = mkRng(skHash(u.name || u.id)); P.k = x; for (const a in SK_ASPECT) P[a] = clamp(1 - x + (R() - .5) * .2, 0, 1) }
  P.tier = skTier(P.k); u.skp = P; return P;
}
const skState = u => u.ai.sk || (u.ai.sk = { idle: 0, pos: 0, acc: 0, stg: -1, wan: -1, d: null });
const skIsTank = (G, u) => u === G.tank || (!!G.tanks && G.tanks.indexOf(u) >= 0);
const skFight = G => { for (const e of G.units) if (e.team === 1 && e.alive && e.combat) return true; return false };
/* botAI 开头：返回 true = 这一拍就到这儿（在赶路），false = 照常往下走 */
function skillAI(G, u, dt) {
  const S = skillOf(u), k = skState(u), ai = u.ai;
  if (k.idle > 0) k.idle -= dt; if (k.pos > 0) k.pos -= dt;
  const fight = skFight(G);
  if (ai.walkIn) { if (fight) ai.walkIn = null; else { if (moveTo(u, ai.walkIn.x, ai.walkIn.y, 12)) ai.walkIn = null; return true } }      // 新招来的人：从入口跑到队伍边上
  if (fight) { k.acc += dt; if (k.acc >= 1) { k.acc -= 1; skRoll(G, u, S, k) } return false }
  k.idle = 0; k.pos = 0;
  if (G.cleared || G.pull) return false;
  if (u === G.tank && G.party.some(p => p.alive && p.ai && p.ai.walkIn)) return true;      // 坦克等新来的人跑到了再开怪
  if (k.stg !== G.stageT) { k.stg = G.stageT; k.wanN = 0; k.wan = u !== G.tank && G.rnd() < S.wd * S.wd * .25 ? .3 + G.rnd() * 1.2 : -1 }
  if (k.wan >= 0 && G.t - G.stageT >= k.wan) {      // 乱跑：坦克还没开怪，自己先冲上去打（拉到怪）
    const e = nearestEnemy(G, u); if (!e || dist(u, e) > 900) { k.wan = -1; return false }
    if (!k.wanN) { k.wanN = 1; skMis(G, u, 'pull') }
    u.target = e.id; const A = CLS[u.cls].auto, rg = A && A.melee ? u.r + 30 : (CLS[u.cls].rng || 400) - 40;
    if (dist(u, e) - e.r > rg) moveTo(u, e.x, e.y, 4); else botAct(G, u, e, [e], true);
    return true;
  }
  return false;
}
/* 打着的时候每秒掷一次：要不要发呆（输出断档、治疗慢半拍、坦克走神），要不要站错地方 */
function skRoll(G, u, S, k) {
  const role = roleOf(u);
  if (k.idle <= 0) {
    const e = role === 'heal' ? S.hl : role === 'tank' ? S.tk : S.dp, rate = role === 'heal' ? .08 : role === 'tank' ? .04 : .06;
    if (G.rnd() < e * e * rate * SK_HARD) { k.idle = (role === 'heal' ? (1.2 + G.rnd() * 2.5) * (.5 + e) : (1 + G.rnd() * 2.2) * (.6 + e)); skMis(G, u, 'gap') }
  }
  if (k.pos <= 0 && role !== 'heal') {
    const e = role === 'tank' ? S.tk : S.wd, rate = role === 'tank' ? .03 : .025;
    if (G.rnd() < e * e * rate * SK_HARD && G.boss && G.boss.alive && G.boss.combat) k.pos = 2.5 + G.rnd() * 2;
  }
}
/* botAct 开头：发呆的时候这一拍不出手。治疗还有「慢半拍」：有人血掉下来（不到六成）以后，要过一会儿才反应过来去加（水平越差越慢）；血回到七成以上算这一下过去了 */
function skillHold(G, u) {
  const k = u.ai.sk; if (!k) return false; if (k.idle > 0) return true;
  if (roleOf(u) !== 'heal') return false;
  let low = 1; for (const p of G.party) if (p.alive && !(p.swal > 0)) low = Math.min(low, p.hp / p.hpMax);
  if (low >= .7) { k.hd = 0; return false } if (low >= .6 && !k.hd) return false;
  if (!k.hd) { const e = skillOf(u).hl; k.hd = G.t + e * e * (1.5 + G.rnd() * 4.5) * SK_HARD }
  return G.t < k.hd;
}
/* 躲红圈：第一次发现脚下有圈时多算的反应时间（秒） */
function skillReact(G, u) { const e = skillOf(u).re; return SK_HARD * (e * e * (.5 + G.rnd() * 1.2) + (G.rnd() < e * e * .5 ? .6 + G.rnd() * .8 : 0)) }
/* 站位以后：站错地方的那几秒——坦克站到大家那一边（首领的脸就冲着大家），输出站到首领正面 */
function skillPos(G, u, tg, A, still) {
  const k = u.ai.sk; if (!k || !(k.pos > 0)) return still;
  const B = A && A.kind === 'boss' && A.alive ? A : null; if (!B) return still;
  const g = { x: 0, y: 0, r: u.r };
  if (u === G.tank) { let cx = 0, cy = 0, n = 0; for (const p of G.party) if (p.alive && p !== u) { cx += p.x; cy += p.y; n++ } if (!n) return still; const dx = cx / n - B.x, dy = cy / n - B.y, l = len2(dx, dy) || 1; g.x = B.x + dx / l * (B.r + u.r + 8); g.y = B.y + dy / l * (B.r + u.r + 8) }
  else { const d = CLS[u.cls].auto && CLS[u.cls].auto.melee ? B.r + u.r + 10 : 190; g.x = B.x + dcos(B.face) * d; g.y = B.y + dsin(B.face) * d }
  clampB(G, g); u.mx = u.my = 0; u.ai.goal = null; return moveTo(u, g.x, g.y, 10);
}
/* 打断：这一下归谁断（在会打断、技能好了的电脑里挑一个），他会晚多少、漏不漏；别人只在最后关头偶尔补一下。玩家的那一下照旧 */
function skillIntr(G, u, I, e, fr) {
  if (I.who !== 'bots') return I.backup > 0 && fr >= I.backup ? e : null;
  if (I.skW === undefined) {
    const ok = p => p.alive && p.kind === 'bot' && p.skill !== undefined && INTR_SK[p.cls] && p.sk.indexOf(INTR_SK[p.cls]) >= 0 && !(p.cds[INTR_SK[p.cls]] > 0);
    const c = G.party.filter(ok), w = c.length ? c[Math.floor(G.rnd() * c.length)] : null; I.skW = w ? w.id : 0; I.skB = {};
    if (w) { const s = skillOf(w); I.skAt = I.at + s.it * (.1 + G.rnd() * .5); I.skMiss = G.rnd() < (.02 + Math.pow(s.it, 1.5) * .5) * SK_HARD }
  }
  if (u.id === I.skW) return !I.skMiss && fr >= I.skAt ? e : null;
  let b = I.skB[u.id]; if (b === undefined) b = I.skB[u.id] = G.rnd() < .55 * (1 - skillOf(u).it) ? .86 + G.rnd() * .08 : 2;
  return fr >= b ? e : null;
}
/* 机制：mechDuty 照常算出该干什么，再看这个人反应过来没有。一个「活」从出现到消失（中间断开 0.6 秒以内算同一个）只掷一次：
   大多时候晚一点（水平越差越晚），少数时候这一下整个没反应过来（最多 12 秒），其中一半是做反了——身上点了名还往人堆里跑 */
function skillDuty(G, u) {
  G.skD = 1; const md = mechDuty(G, u); G.skD = 0;
  const S = skillOf(u), k = skState(u), d = k.d || (k.d = { on: 0, t0: 0, last: -9, late: 0, wrong: 0, forgot: 0 });
  if (!md) { if (d.on && G.t - d.last > .6) d.on = 0; return 0 }
  d.last = G.t;
  if (!d.on) { d.on = 1; d.t0 = G.t; const e = S.me; if (G.rnd() < (.01 + e * e * .75) * SK_HARD) { d.late = 12; d.wrong = G.rnd() < .5 ? 1 : 0; d.forgot = 1 } else { d.late = e * e * (.6 + G.rnd() * 3) * SK_HARD; d.wrong = 0; d.forgot = 0 } }
  if (G.t - d.t0 >= d.late) return md;
  u.mx = u.my = 0;      // 还没反应过来：照平常打
  if (d.wrong && skMarked(G, u)) { let cx = 0, cy = 0, n = 0; for (const p of G.party) if (p.alive && p !== u) { cx += p.x; cy += p.y; n++ } if (n && !moveTo(u, cx / n, cy / n, 24)) return 1 }
  return 0;
}
const skLate = (G, u) => { const k = u.ai && u.ai.sk, d = k && k.d; return !!d && d.on && G.t - d.t0 < d.late };
/* 身上有点名：火引、火婴追着、噬义、坍缩、桎梏、潜渊、喷泥 */
function skMarked(G, u) {
  if (G.marks && G.marks.some(m => m.id === u.id)) return true;
  const R = G.r3; if (R && ((R.splits || []).some(m => m.id === u.id) || (R.gather && R.gather.id === u.id))) return true;
  const M4 = G.m4; if (M4 && ((M4.chain && (M4.chain.a === u.id || M4.chain.b === u.id)) || (M4.dive && M4.dive.v === u.id))) return true;      /* 黑水玄宫：桎梏、潜渊 */
  const M7 = G.m7; if (M7 && (M7.teth.some(T => T.a === u.id || T.b === u.id) || (M7.gore && M7.gore.c === u.id))) return true;      /* 天倾墟：连着羽线、被派去接抵角 */
  const Y = G.yd; if (Y && Y.sludge && Y.sludge.id === u.id) return true;      /* 幽都狱（乙）：喷泥点了名 */
  for (const w of G.units) if (w.alive && w.def && w.def.orb && w.orbT === u.id) return true;
  return false;
}
/* 记一次失误；有水平的电脑犯了错报一个 oops 事件（画面上头顶冒一句） */
function skMis(G, u, why) { const m = u.mis || (u.mis = { hit: 0, intr: 0, die: 0, gap: 0, pull: 0 }); m[why] = (m[why] || 0) + 1; if (u.skill !== undefined && u.kind === 'bot' && why !== 'gap') ev(G, { k: 'oops', u: u.id, why }) }
function skLateMis(G) { for (const u of G.party) if (u.alive && u.skill !== undefined && skLate(G, u)) skMis(G, u, 'hit') }
/* 每拍最后：漏了的打断记在该断的人头上；吃了机制、倒下的记一笔。只数数 */
function skillTick(G, dt) {
  const I = G.intr;
  if (I && !I.done && !I.skR) { const e = G.byId[I.eid];
    if (!e || !e.alive) I.skR = 1;
    else if (e.bc && e.bc.intr) { I.skP = e.bc.t / e.bc.dur; I.skDur = e.bc.dur }
    else { I.skR = 1; if ((I.skP || 0) + TICK / (I.skDur || 1) >= .995) { const w = I.who === 'player' ? G.player : I.skW ? G.byId[I.skW] : null; if (w) skMis(G, w, 'intr') } } }      // 读到头了还没人断（被晕掉、它死了都不算）
  if (G.opts.noev) return;
  let kind = '';
  for (let i = 0, n = G.ev.length; i < n; i++) {
    const e = G.ev[i]; if (e.sk) continue; e.sk = 1;
    switch (e.k) {
      case 'boom': kind = e.kind || ''; break;
      case 'dmg': if (e.av) { const t = G.byId[e.t]; if (t && t.team === 0 && !(kind === 'cone' && skIsTank(G, t))) skMis(G, t, 'hit') } break;      // 坦克吃首领正面的扇形是本分，不算
      case 'losHit': case 'halfHit': case 'beamHit': case 'galeHit': case 'danceHit': case 'inhaleHit': { const t = G.byId[e.t]; if (t && t.team === 0) skMis(G, t, 'hit') } break;
      case 'brandBoom': if (e.n) { const t = G.byId[e.u]; if (t) skMis(G, t, 'hit') } break;      // 带着火没跑开，炸到了旁人
      case 'orbBoom': if (e.hit) { let b = null, bd = 1e9; for (const p of G.party) if (p.alive) { const d = len2(p.x - e.x, p.y - e.y); if (d < bd) { bd = d; b = p } } if (b) skMis(G, b, 'hit') } break;      // 火婴撞到人
      case 'spreadBoom': if (e.bad) skLateMis(G); break;
      case 'splitBoom': if (e.n < e.need) skLateMis(G); break;
      case 'gatherBoom': if (e.n < 7) skLateMis(G); break;
      case 'soaked': if (e.n < 3) skLateMis(G); break;
      case 'padBoom': skLateMis(G); break;
      case 'die': { const t = G.byId[e.u]; if (t && t.team === 0) skMis(G, t, 'die') } break;
      /* 黑水玄宫（23_mech4.js）：羽刺、潜渊是地上的圈，上面已经数了；这里是它自己的几样 */
      case 'm4spike': kind = ''; break;
      case 'm4shackleHit': for (const id of e.ids || []) { const t = G.byId[id]; if (t) skMis(G, t, 'hit') } break;      // 锁在一起没拉开
      case 'm4leak': { const b = G.m4 && G.m4.beam; if (b && !b.skB) { b.skB = 1; const t = G.byId[b.by]; if (t) skMis(G, t, 'hit') } } break;      // 药光没人挡：记在派去挡的人头上（一次药光只记一次）
      case 'm4drain': case 'm4pounce': skLateMis(G); break;      // 被迷住的人没人拉、幻身没找到真身：记在正「没反应过来」的人头上
      case 'm7hit': { const t = G.byId[e.t]; if (t && t.team === 0) skMis(G, t, 'hit') } break;      /* 天倾墟（23_mech7.js）：抵角冲到了不是坦克的人、站在冲的路上、坠海时没出来、线没做对 */
      /* 幽都狱第二步（乙，23_raid2.js）：撞墙、没躲到羽毛后、脸朝着四目、自号时在读条记在本人头上；喷泥线上人不够、双首齐啄副坦没过来、小鼍爬到了记在正「没反应过来」的人头上 */
      case 'ydWall': case 'ydBurn': case 'ydGazeHit': case 'ydScreamHit': { const t = G.byId[e.t]; if (t && t.team === 0) skMis(G, t, 'hit') } break;
      case 'ydSludgeBoom': if (e.n < e.need) skLateMis(G); break;
      case 'ydTwinHit': if (e.tk < 2) skLateMis(G); break;
      case 'ydEat': skLateMis(G); break;
    }
  }
}
/* ---------- 换人 ---------- */
/* 把场上一个电脑队友整个换成另一个人。s 是 botSheet 那样的一张表，可以多带：skill（水平）、gear（{look, eq} 一身装备）、soc（癸的模拟玩家序号）、il（装等，只给界面看）。
   同一个单位对象：id、在 G.party 里的位置、HUD 的格子、G.tank / G.tanks / G.heals 里的引用都不变 */
function crewSet(G, u, s) {
  const C = CLS[s.cls];
  Object.assign(u, { cls: s.cls, name: s.name, lv: s.lv, race: s.race || 'human', fac: s.fac || u.fac, gear: s.gear || null, r: C.r, spd: C.spd, hp: s.hpMax, hpMax: s.hpMax, armor: s.armor, crit: s.crit, pow: s.pow, thr: C.thr,
    res: C.res ? (C.res.n === '怒气' ? 0 : C.res.max) : 0, resMax: C.res ? C.res.max : 0, resRegen: C.res ? C.res.regen : 0, rageK: 1, sk: s.sk.slice(), mods: s.mods || {}, flags: s.flags || {}, pot: 0,
    cds: {}, gcd: 0, cast: null, queue: null, buffs: [], shield: 0, stk: null, cp: 0, hot: 0, steady: 0, dash: null, swing: null, stun: 0, act: '', actT: 9, target: 0, ftarget: 0, chase: null, pick: 0,
    dmg: 0, heal: 0, taken: 0, mis: null, skill: s.skill, skp: null, soc: s.soc, il: s.il, alive: true, deadT: 0 });
  heroExtra(G, u, s); u.ai.goal = null; u.ai.dz = 0; u.ai.sk = null; u.ai.walkIn = null; u.ai.flee = null;
  return u;
}
/* 入口：团本大地图以后可以在 G.door 写复活点 / 入口；没写就是场地南边正中 */
function crewDoor(G) { if (G.door) return G.door; const B = G.bounds; return B.t === 'c' ? { x: 0, y: B.r - 36 } : { x: 0, y: B.h / 2 - 36 } }
/* 新来的人从入口跑进来，跑到队伍边上（不在打的时候；打起来就直接上） */
function crewEnter(G, u) {
  const D = crewDoor(G); let cx = 0, cy = 0, n = 0; for (const p of G.party) if (p !== u && p.alive) { cx += p.x; cy += p.y; n++ }
  u.x = u.px = D.x; u.y = u.py = D.y; u.face = -PI / 2; clampB(G, u); u.px = u.x; u.py = u.y;
  if (n) { const g = { x: cx / n + (u.id % 3 - 1) * 40, y: cy / n + 46, r: u.r }; clampB(G, g); u.ai.walkIn = { x: g.x, y: g.y } }
  return u;
}

/* 23_mech4.js */
/* ---------- 首领的机制（四）：第三个小副本「黑水玄宫」 ----------
   写法照凶水泽的「首领的机制（二）」：mech4Stage 进关清状态、mech4Tick 每拍结算、mech4Duty 电脑队友（和开着自动的玩家）该去哪、mech4Target 该打谁、mech4Reset 脱战清状态。
   挂进旧流程的只有 20_sim.js 里单独的五行（mechTick、mechDuty、botAI 选目标、nextStage、mobReset）。
   这三只首领的机制写在 MOB[..].m4 里，不走 mobAbil（免得跟别人改同一行）：mech4Tick 自己倒数、自己出招；读条照样用 e.bc（能打断），读完没读完在这里看。
   一号 蛊雕：掠食（叼走一个人，全队打够它的血才松口）、角羽（满地插羽刺，踩到就疼）；
   二号 九尾狐：九尾幻身（分成四只，地上带九点狐火的才是真身）、媚眼（读条迷住一个人；没断掉就去贴着他把他拉醒）；
   三号 猰貐：不死药（巫像往它身上灌药，站到药光里挡住）、桎梏（两个人锁在一起，要拉开）、潜渊（钻进弱水，从某个人脚下冒出来）。
   内核的规矩照旧：随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2；别的副本 G.m4 是 null，这里一个随机数都不取，原来的指纹不会变。 */
function mech4Stage(G) {
  G.m4 = null; const bs = G.units.filter(e => e.team === 1 && e.def.m4); if (!bs.length) return;
  for (const e of bs) e.m4t = e.def.m4.map(a => ({ a, t: a.first }));
  G.m4 = { bosses: bs, grab: null, fall: [], mir: null, cc: null, charm: null, beam: null, chain: null, dive: null };
}
function mech4Reset(G, e) {      // 脱战（多半是团灭）：机制全清，首领的招从头倒数
  const M = G.m4; if (!M || M.bosses.indexOf(e) < 0) return;
  if (e.def.sunk) e.def = MOB[e.mob]; e.down = 0;
  for (const k of ['grab', 'charm']) if (M[k]) { const v = G.byId[M[k].v]; if (v) v.stun = 0 }
  m4MirEnd(G, 0); M.grab = M.mir = M.cc = M.charm = M.beam = M.chain = M.dive = null; M.fall.length = 0;
  for (const s of e.m4t) s.t = s.a.first;
}
/* 被叼走、被迷住：站不住、放不了技能（内核按「晕」算），位置由这里管 */
function m4Hold(G, v, t) { v.stun = Math.max(v.stun, t); if (v.cast) cancelCast(G, v); v.queue = null; v.dash = null; v.chase = null; v.mx = v.my = 0 }
function mech4Tick(G, dt) {
  const M = G.m4; if (!M || G.state !== 'play') return;
  for (const e of M.bosses) if (e.alive && e.combat && !e.reset) {
    for (const s of e.m4t) s.t -= dt;
    if (e.stun > 0 || e.bc || e.swing || e.lock > 0 || e.down > 0) continue;
    for (const s of e.m4t) if (s.t <= 0 && m4Fire(G, e, s.a)) { s.t = s.a.cd + G.rnd() * 2; e.lock = 1; break }
  }
  m4Grab(G, dt); m4Quill(G, dt); m4Mirror(G, dt); m4Charm(G, dt); m4Beam(G, dt); m4Chain(G, dt); m4Dive(G, dt);
}
/* 出招。返回 true = 出了；false = 这会儿不合适（别的机制正在走），下一拍再问 */
function m4Fire(G, e, a) {
  const M = G.m4, K = e.pow * e.dmgK, P = G.player;
  switch (a.k) {
    case 'snatch': {      // 掠食：叼走一个人（不叼坦克；隔一次必叼玩家）
      if (M.grab) return false; const v = pickMarks(G, e, 1, 'snN')[0]; if (!v) return false;
      const tk = G.tank && G.tank.alive ? G.tank : v, base = datan2(e.y - tk.y, e.x - tk.x); let h = null, hs = -1e9;      // 叼起来往后一跳（离开坦克），好让人看清爪子底下挂着谁；不跳到羽刺上
      for (const da of [0, .7, -.7, 1.4, -1.4]) { const q = { x: e.x + dcos(base + da) * 90, y: e.y + dsin(base + da) * 90, r: e.r + 30 }; clampB(G, q); let sc = len2(q.x - e.x, q.y - e.y) - Math.abs(da) * 20; for (const z of G.zones) if (z.spike && len2(z.x - q.x, z.y - q.y) < z.r + 60) sc -= 200; if (sc > hs) { hs = sc; h = q } }
      M.grab = { e: e.id, v: v.id, t: a.t, dur: a.t, hp0: e.hp, need: e.hpMax * a.need, acc: 0, a, hx: h.x, hy: h.y };
      e.stun = a.t + .2; e.swing = null; e.act = 'raise'; e.actT = 0; m4Hold(G, v, a.t + .3);
      ev(G, { k: 'm4snatch', u: e.id, t: v.id, n: a.n, dur: a.t }); return true;
    }
    case 'quill': {       // 角羽：两根照着人落，其余撒在场地里；离首领太近的不落（近战和坦克的地方留干净）
      const B = G.bounds, pts = [], ok = (x, y) => { for (const q of pts) if (len2(q[0] - x, q[1] - y) < 90) return false; return len2(x - e.x, y - e.y) > e.r + 120 };
      const pool = G.party.filter(p => p.alive && p !== G.tank);
      for (let i = 0; i < a.aim && pool.length; i++) { const p = pool.splice(Math.floor(G.rnd() * pool.length), 1)[0]; if (ok(p.x, p.y)) pts.push([p.x, p.y]) }
      for (let k = 0; pts.length < a.cnt && k < 40; k++) { const x = (G.rnd() - .5) * (B.w - 150), y = (G.rnd() - .5) * (B.h - 150); if (ok(x, y)) pts.push([x, y]) }
      pts.forEach((q, i) => { const d = a.delay + i * .07; addZone(G, { kind: 'circle', x: q[0], y: q[1], r: a.r + 8, t: d, dmg: a.dmg * K, s: e.id, n: a.n }); M.fall.push({ x: q[0], y: q[1], t: d, s: e.id, a }) });
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'm4quill', u: e.id, n: a.n, cnt: pts.length }); return true;
    }
    case 'mirror': {      // 九尾幻身：化烟，真身随机落在四个点里的一个，另外三个点是幻象
      const spots = G.stage.foxAt; if (!spots || M.mir || M.cc || M.charm) return false;
      const ri = Math.floor(G.rnd() * spots.length), fakes = [], ox = e.x, oy = e.y;
      e.x = e.px = spots[ri][0]; e.y = e.py = spots[ri][1]; e.face = datan2(160 - e.y, -e.x); e.swing = null; e.act = 'raise'; e.actT = 0; e.stun = .6;
      spots.forEach((q, i) => {
        if (i === ri) return; const f = mkMob(G, 'xg_huan', e.lv, q[0], q[1], {}); f.kind = 'boss'; f.combat = true; f.combatT = G.t; f.pow = e.pow; f.m4of = e.id; f.m4bolt = 1.2 + G.rnd() * 1.5;
        f.face = datan2(160 - q[1], -q[0]); f.act = 'raise'; f.actT = 0; if (G.tank && G.tank.alive) addThreat(f, G.tank, 1e9); fakes.push(f.id);      // 幻象只盯着坦克（坦克就不会去嘲讽它们）
      });
      M.mir = { e: e.id, t: a.t, dur: a.t, hp0: e.hp, need: e.hpMax * a.need, a, fakes, pops: 0, ri };
      const onFake = z => spots.some((q, j) => j !== ri && len2(q[0] - z.x, q[1] - z.y) <= z.r + 50);      // 化烟把幻象脚下已经铺着的灼地、箭雨、毒雾、兽夹吹散（不然幻象一落地就挨打，算不到谁头上）
      for (let i = G.fz.length - 1; i >= 0; i--) if (onFake(G.fz[i])) G.fz.splice(i, 1); for (let i = G.traps.length - 1; i >= 0; i--) if (onFake(G.traps[i])) G.traps.splice(i, 1);
      for (const u of G.party) if (u.alive) {      // 玩家手上的目标丢了，要自己找；电脑队友愣一下（0.7～1.7 秒）才认出真身
        if (u === P && !G.auto) { if (P.target === e.id) P.target = 0; continue }
        const d = .7 + G.rnd(); u.gcd = Math.max(u.gcd, d); u.autoT = Math.max(u.autoT, d); u.ai.look = G.t + d; if (u.cast) cancelCast(G, u);
      }
      ev(G, { k: 'm4mirror', u: e.id, n: a.n, spots, ri, ox, oy }); return true;
    }
    case 'charm': {       // 媚眼：读条，能打断（第 1、3、5 次归玩家断，跟别的读条一样排）
      if (M.mir || M.cc || M.charm) return false; const v = m4CharmPick(G, e); if (!v) return false;
      e.bc = { id: 'm4charm', n: a.n, t: 0, dur: a.cast, intr: 1, ab: a, tid: v.id }; e.swing = null; e.act = 'cast'; e.actT = 0; e.wind = a.cast; e.face = datan2(v.y - e.y, v.x - e.x);
      setIntrDuty(G, e); M.cc = { c: e.bc, e: e.id };
      ev(G, { k: 'm4charmCast', u: e.id, t: v.id, n: a.n, mine: G.intr && G.intr.who === 'player' ? 1 : 0 }); return true;
    }
    case 'elixir': {      // 不死药：离它远一点的巫像里挑一尊
      const W = G.stage.wu; if (!W || M.beam || M.dive) return false; const ok = [];
      W.forEach((q, i) => { if (len2(q[0] - e.x, q[1] - e.y) > 320) ok.push(i) }); if (!ok.length) return false;
      const i = ok[Math.floor(G.rnd() * ok.length)];
      M.beam = { e: e.id, i, x: W[i][0], y: W[i][1], t: a.t, dur: a.t, acc: 0, a, by: 0, blk: 0, leak: 0, held: 0 }; m4BeamPick(G);
      ev(G, { k: 'm4elixir', u: e.id, i, n: a.n }); return true;
    }
    case 'shackle': {     // 桎梏：锁两个人（不锁坦克、不锁正在挡药的；隔一次必锁玩家）
      if (M.chain || M.dive) return false; const by = M.beam ? M.beam.by : 0, pool = G.party.filter(p => p.alive && p !== G.tank && p.id !== by); if (pool.length < 2) return false;
      e.shN = (e.shN || 0) + 1; for (let i = 0; i < 2; i++) { const j = i + Math.floor(G.rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t }
      if (e.shN % 2 === 1 && P.alive && pool.indexOf(P) >= 2) pool[1] = P;
      const A = pool[0], B = pool[1], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, ux = B.x - A.x, uy = B.y - A.y, ul = len2(ux, uy) || 1, mid = { x: mx, y: my, r: 40 }; clampB(G, mid);      // 锁链一收，两人先被拽到一块儿（各离中点 30 码）
      M.chain = { e: e.id, a: A.id, b: B.id, t: a.t, dur: a.t, far: a.far, ok: 0, A: a, pull: .45, ga: { x: mid.x - ux / ul * 30, y: mid.y - uy / ul * 30 }, gb: { x: mid.x + ux / ul * 30, y: mid.y + uy / ul * 30 } };
      m4Hold(G, A, .45); m4Hold(G, B, .45);
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'm4shackle', u: e.id, ids: [pool[0].id, pool[1].id], n: a.n }); return true;
    }
    case 'dive': {        // 潜渊：钻进弱水（打不着、看不见），从被盯的人脚下冒出来
      if (M.dive || M.beam || M.chain) return false; const v = pickMarks(G, e, 1, 'dvN')[0]; if (!v) return false;
      const T = a.sink + a.t; M.dive = { e: e.id, v: v.id, x: v.x, y: v.y, ox: e.x, oy: e.y, el: 0, sunk: 0, a };
      addZone(G, { kind: 'circle', x: v.x, y: v.y, r: a.r, t: T, dmg: a.dmg * K, s: e.id, n: a.n, m4dive: 1 });
      e.down = T + .1; e.stun = T + .1; e.swing = null; e.bc = null; e.act = 'dive'; e.actT = 0;
      ev(G, { k: 'm4dive', u: e.id, t: v.id, x: v.x, y: v.y, n: a.n }); return true;
    }
  }
  return false;
}
/* 媚眼盯谁：站得离它远的（贴着它的近战被迷住立刻就被吸，没得救）；隔一次必盯玩家一次（玩家也得站得远）；都贴着它就盯最远的那个 */
function m4CharmPick(G, e) {
  const P = G.player, all = G.party.filter(p => p.alive && p !== G.tank); if (!all.length) return null; e.chN = (e.chN || 0) + 1;
  const far = all.filter(p => dist(p, e) - e.r > 150);
  if (!far.length) { let best = all[0]; for (const p of all) if (dist(p, e) > dist(best, e)) best = p; return best }
  if (e.chN % 2 === 1 && far.indexOf(P) >= 0) return P;
  return far[Math.floor(G.rnd() * far.length)];
}
/* —— 掠食：被叼的人挂在它爪子下（位置跟着它），每秒掉一点血；全队在时限内打掉它 need 的血它就松口、晕住、露破绽；没打够就从高处摔下来 —— */
function m4Grab(G, dt) {
  const M = G.m4, g = M.grab; if (!g) return; const e = G.byId[g.e], v = G.byId[g.v];
  if (!e || !e.alive || !v || !v.alive) { M.grab = null; if (v && v.alive) v.stun = Math.min(v.stun, .3); if (e && e.alive) { e.stun = 0; e.act = '' } return }
  { const dx = g.hx - e.x, dy = g.hy - e.y, d = len2(dx, dy); if (d > 1) { const st = Math.min(d, 300 * dt); e.x += dx / d * st; e.y += dy / d * st } }
  v.x = e.x; v.y = e.y - 6; v.mx = v.my = 0; v.stun = Math.max(v.stun, .2);      /* 地上那个身子藏在它身后，画面层另在它爪子底下画一个吊起来的（45_mech4.js） */
  g.acc += dt; if (g.acc >= 1) { g.acc -= 1; dealDmg(G, e, v, v.hpMax * g.a.hold, { raw: 1 }); if (!v.alive) { M.grab = null; e.stun = 0; e.act = ''; return } }
  if (g.hp0 - e.hp >= g.need) { M.grab = null; v.stun = .3; e.stun = g.a.stun; e.vulnT = g.a.stun; e.vulnK = g.a.vuln; e.act = 'stag'; e.actT = 0; e.swing = null; ev(G, { k: 'm4free', u: e.id, t: v.id, left: g.t }); return }
  g.t -= dt; if (g.t <= 0) { M.grab = null; e.stun = 0; e.act = ''; ev(G, { k: 'm4drop', u: e.id, t: v.id, x: v.x, y: v.y }); dealDmg(G, e, v, v.hpMax * g.a.drop, { raw: 1 }); if (v.alive) v.stun = 1.2 }
}
/* —— 角羽：落地的那一下是普通的红圈（G.zones 自己结算）；落地以后变成「羽刺」——也放在 G.zones 里（电脑躲红圈、不往红圈里走的老办法直接管用），
   只是它不会到点炸（t 给得很长，寿命 life 由这里管），谁踩上去谁挨一下、定身 1 秒，羽刺就碎了 —— */
function m4Quill(G, dt) {
  const M = G.m4;
  for (let i = M.fall.length - 1; i >= 0; i--) {
    const f = M.fall[i]; f.t -= dt; if (f.t > 0) continue; M.fall.splice(i, 1); const src = G.byId[f.s]; if (!src || !src.alive) continue;
    addZone(G, { kind: 'circle', x: f.x, y: f.y, r: f.a.r, t: 98, dmg: 0, s: f.s, n: '羽刺', spike: 1, life: f.a.life, step: f.a.step, ph: G.nid % 7 });
    let n = 0, old = null; for (const z of G.zones) if (z.spike) { n++; if (!old) old = z } if (n > f.a.max && old) G.zones.splice(G.zones.indexOf(old), 1);      // 地上最多插这么多根，多了最老的那根先碎
  }
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const z = G.zones[i]; if (!z.spike) continue; z.life -= dt; if (z.life <= 0) { G.zones.splice(i, 1); continue }
    for (const u of G.party) if (u.alive && !(M.grab && M.grab.v === u.id) && len2(u.x - z.x, u.y - z.y) <= z.r + u.r * .35) {      // 被叼在半空的不算踩
      G.zones.splice(i, 1); ev(G, { k: 'm4spike', t: u.id, x: z.x, y: z.y }); dealDmg(G, G.byId[z.s] || null, u, u.hpMax * z.step, { raw: 1, av: 1 }); if (u.alive) addBuff(u, 'root', 1); break;
    }
  }
}
/* —— 九尾幻身：幻象一挨打就炸（内核看它的 taken）；真身挨够 need 幻象就散；时候到了幻象各扑一个人 —— */
function m4Vanish(f) { f.alive = false; f.hp = 0; f.act = 'die'; f.actT = 0; f.combat = false; f.deadT = 0; f.mx = f.my = 0 }
function m4MirEnd(G, how) {      // how：0 静静散掉；1 找到真身了；2 时候到了，幻象扑人
  const M = G.m4, m = M && M.mir; if (!m) return; M.mir = null; const e = G.byId[m.e];
  for (const id of m.fakes) {
    const f = G.byId[id]; if (!f || !f.alive) continue;
    if (how === 2) { const pool = G.party.filter(p => p.alive); if (pool.length) { const t = pool[Math.floor(G.rnd() * pool.length)]; ev(G, { k: 'm4pounce', u: f.id, t: t.id, x: f.x, y: f.y }); dealDmg(G, e && e.alive ? e : null, t, t.hpMax * m.a.pounce, { raw: 1 }) } }
    m4Vanish(f);
  }
  if (how) ev(G, { k: how === 1 ? 'm4found' : 'm4mirEnd', u: m.e, pops: m.pops });
}
function m4Mirror(G, dt) {
  const M = G.m4, m = M.mir; if (!m) return; const e = G.byId[m.e]; if (!e || !e.alive) { m4MirEnd(G, 0); return }
  for (const id of m.fakes) {
    const f = G.byId[id]; if (!f || !f.alive) continue;
    if (f.taken > 0) {      // 打到幻象了：炸开，旁边的人疼，真身回一口血
      m.pops++; const P = G.player, hit = G.party.filter(p => p.alive && len2(p.x - f.x, p.y - f.y) <= m.a.r); let me = 0;
      for (const v of G.ev) if (v.k === 'dmg' && v.t === f.id && v.s === P.id) me = 1;      // 谁打的：看这一拍的伤害事件（只为了大字说「你」还是「有人」）
      ev(G, { k: 'm4pop', u: f.id, x: f.x, y: f.y, r: m.a.r, n: hit.length, me });
      for (const p of hit) dealDmg(G, e, p, p.hpMax * m.a.pop, { raw: 1 });
      const v = Math.min(e.hpMax - e.hp, Math.round(e.hpMax * m.a.heal)); if (v > 0) { e.hp += v; ev(G, { k: 'mheal', t: e.id, v }) }
      m4Vanish(f); continue;
    }
    f.m4bolt -= dt; if (f.m4bolt <= 0) {      // 隔一会儿朝人吐一团狐火（不疼，但一直挨着也受不了）
      f.m4bolt = m.a.iv + G.rnd() * .8; const pool = G.party.filter(p => p.alive);
      if (pool.length) { const t = pool[Math.floor(G.rnd() * pool.length)]; f.face = datan2(t.y - f.y, t.x - f.x); f.act = 'shoot'; f.actT = 0; addProj(G, f, t, 'vbolt', 520, { dmg: m.a.bolt * e.pow * e.dmgK }) }
    }
  }
  if (m.hp0 - e.hp >= m.need) { m4MirEnd(G, 1); return }
  m.t -= dt; if (m.t <= 0) m4MirEnd(G, 2);
}
/* —— 媚眼：读完了被盯的人就被迷住，慢慢走到它跟前被吸一口；有队友贴着他（46 码内）他就走不动，贴够 1 秒就醒 —— */
function m4Charm(G, dt) {
  const M = G.m4;
  if (M.cc) {
    const e = G.byId[M.cc.e], c = M.cc.c;
    if (!e || !e.alive) M.cc = null;
    else if (e.bc !== c) {      // 读条没了：读满了就是迷住了；没读满是被打断（或者晕了）
      M.cc = null; const v = G.byId[c.tid];
      if (c.t >= c.dur && v && v.alive) { M.charm = { e: e.id, v: v.id, t: c.ab.t, hold: 0, a: c.ab, by: 0 }; m4Hold(G, v, .2); ev(G, { k: 'm4charm', u: e.id, t: v.id }) }
      else ev(G, { k: 'm4charmBroke', u: e.id, t: c.tid });
    }
  }
  const ch = M.charm; if (!ch) return; const e = G.byId[ch.e], v = G.byId[ch.v];
  if (!e || !e.alive || !v || !v.alive) { if (v && v.alive) v.stun = 0; M.charm = null; return }
  m4Hold(G, v, .15);
  { const by = G.byId[ch.by]; if (!by || !by.alive || by.stun > 0) {      // 派一个人去拉：离得近的（坦克不去，治疗尽量不去）；开着自动时玩家也算
    let best = null, bd = 1e9; for (const q of G.party) if (q.alive && q !== v && q !== G.tank && q.stun <= 0 && (q.kind === 'bot' || G.auto)) { const d = dist(q, v) + (roleOf(q) === 'heal' ? 160 : 0); if (d < bd) { bd = d; best = q } }
    ch.by = best ? best.id : 0 } }
  let held = false; for (const p of G.party) if (p.alive && p !== v && p.stun <= 0 && len2(p.x - v.x, p.y - v.y) <= 46) { held = true; break }
  if (held) { ch.hold += dt; if (ch.hold >= ch.a.free) { v.stun = 0; M.charm = null; ev(G, { k: 'm4charmFree', t: v.id }); return } }
  else { const dx = e.x - v.x, dy = e.y - v.y, d = len2(dx, dy) || 1, st = Math.min(d, v.spd * ch.a.spd * dt); v.x += dx / d * st; v.y += dy / d * st; v.face = datan2(dy, dx); v.moving = 1; v.walk += st * .11; clampB(G, v) }
  if (dist(v, e) - e.r <= 24) {      // 走到跟前了：吸一口
    M.charm = null; ev(G, { k: 'm4drain', u: e.id, t: v.id }); dealDmg(G, e, v, v.hpMax * ch.a.drain, { raw: 1 });
    const hv = Math.min(e.hpMax - e.hp, Math.round(e.hpMax * ch.a.heal)); if (hv > 0) { e.hp += hv; ev(G, { k: 'mheal', t: e.id, v: hv }) } if (v.alive) v.stun = .6; return;
  }
  ch.t -= dt; if (ch.t <= 0) { v.stun = 0; M.charm = null; ev(G, { k: 'm4charmFree', t: v.id, late: 1 }) }
}
/* —— 不死药：药光从巫像照到猰貐身上；路上离巫像最近的那个人把它挡住（挡的人疼），没人挡它就回血 —— */
function m4BeamPick(G) {      // 派谁去挡：远程输出优先，其次近战，治疗最后；坦克、被锁的、被迷的不派
  const M = G.m4, b = M.beam, e = G.byId[b.e]; if (!e) return; const ch = M.chain, mx = (b.x + e.x) / 2, my = (b.y + e.y) / 2; let best = null, bs = 1e9;
  for (const q of G.party) if (q.alive && q !== G.tank && q.stun <= 0 && (q.kind === 'bot' || G.auto) && !(ch && (ch.a === q.id || ch.b === q.id)) && !(M.charm && M.charm.v === q.id)) {
    const A = CLS[q.cls].auto, s = len2(q.x - mx, q.y - my) + (roleOf(q) === 'heal' ? 260 : A && A.melee ? 140 : 0); if (s < bs) { bs = s; best = q } }
  b.by = best ? best.id : 0;
}
function m4BeamBlocker(G, b, e) {
  const dx = e.x - b.x, dy = e.y - b.y, L = len2(dx, dy) || 1, cs = dx / L, sn = dy / L; let best = null, ba = 1e9;
  for (const u of G.party) if (u.alive) { const ux = u.x - b.x, uy = u.y - b.y, al = ux * cs + uy * sn, pe = Math.abs(-ux * sn + uy * cs); if (al > 24 && al < L - e.r * .5 && pe <= 14 + u.r && al < ba) { ba = al; best = u } }
  return best;
}
function m4BeamSpot(b, e) {      // 挡药站哪：药光上、离猰貐 110 码左右（远程还打得着它，又不贴脸挨扇形）
  const dx = b.x - e.x, dy = b.y - e.y, L = len2(dx, dy) || 1, k = Math.max(Math.min(e.r + 110, L - 50), Math.min(e.r + 40, L * .5)); return { x: e.x + dx / L * k, y: e.y + dy / L * k };
}
function m4Beam(G, dt) {
  const M = G.m4, b = M.beam; if (!b) return; const e = G.byId[b.e]; if (!e || !e.alive || e.down > 0) { M.beam = null; return }
  { const by = G.byId[b.by]; if (!by || !by.alive || by.stun > 0) m4BeamPick(G) }
  const u = m4BeamBlocker(G, b, e); b.blk = u ? u.id : 0; b.t -= dt; b.acc += dt;
  if (b.acc >= b.a.tick) {
    b.acc -= b.a.tick;
    if (u) { b.held++; dealDmg(G, e, u, u.hpMax * b.a.burn, { raw: 1 }); ev(G, { k: 'm4block', t: u.id }) }
    else { b.leak++; const v = Math.min(e.hpMax - e.hp, Math.round(e.hpMax * b.a.heal)); e.hp += v; ev(G, { k: 'm4leak', u: e.id, v }) }
  }
  if (b.t <= 0) { M.beam = null; ev(G, { k: 'm4elixirEnd', u: e.id, leak: b.leak, held: b.held }) }
}
/* —— 桎梏：两人拉开到 far 以外站半秒，锁链就断；到时候还连着，两人各挨一下、晕住 —— */
function m4Chain(G, dt) {
  const M = G.m4, c = M.chain; if (!c) return; const a = G.byId[c.a], b = G.byId[c.b], e = G.byId[c.e];
  if (!a || !b || !a.alive || !b.alive || !e || !e.alive) { M.chain = null; ev(G, { k: 'm4shackleGone' }); return }
  if (c.pull > 0) {      // 正被拽过去：位置这里管，到了才能跑
    for (const [u, g] of [[a, c.ga], [b, c.gb]]) { const dx = g.x - u.x, dy = g.y - u.y, d = len2(dx, dy), st = Math.min(d, d / c.pull * dt * 1.6 + 2); if (d > .5) { u.x += dx / d * st; u.y += dy / d * st; clampB(G, u) } }
    c.pull -= dt; c.t -= dt; return;
  }
  if (dist(a, b) >= c.far) { c.ok += dt; if (c.ok >= .5) { M.chain = null; ev(G, { k: 'm4shackleOk', ids: [a.id, b.id], left: c.t }); return } } else c.ok = 0;
  c.t -= dt; if (c.t <= 0) { M.chain = null; ev(G, { k: 'm4shackleHit', ids: [a.id, b.id] }); for (const p of [a, b]) { dealDmg(G, e, p, p.hpMax * c.A.dmg, { raw: 1 }); if (p.alive) { p.stun = Math.max(p.stun, c.A.stun); if (p.cast) cancelCast(G, p) } } }
}
/* —— 潜渊：先沉下去（sink 秒，还看得见），然后换成看不见的画法、打不着（down），到点在被盯的人原来站的地方冒出来 —— */
function m4Dive(G, dt) {
  const M = G.m4, d = M.dive; if (!d) return; const e = G.byId[d.e]; if (!e || !e.alive) { M.dive = null; return }
  d.el += dt; if (!d.sunk && d.el >= d.a.sink) { d.sunk = 1; e.def = MOB.xg_sunk; ev(G, { k: 'm4sunk', u: e.id, x: e.x, y: e.y }) }
  if (d.el >= d.a.sink + d.a.t) {
    M.dive = null; e.def = MOB[e.mob]; e.x = e.px = d.x; e.y = e.py = d.y; clampB(G, e); e.down = 0; e.stun = .8; e.act = 'rise'; e.actT = 0;
    let n = 0; for (const p of G.party) if (p.alive && len2(p.x - d.x, p.y - d.y) <= d.a.r) n++;
    ev(G, { k: 'm4rise', u: e.id, x: d.x, y: d.y, r: d.a.r, n });
  }
}
/* 被锁住的往哪跑：离同伴 R 远的落脚点。先试正对着跑开，撞墙了就往两边偏；红圈里、首领脸上的不要 */
function m4Apart(G, u, o, R) {
  const base = datan2(u.y - o.y, u.x - o.x), B = G.boss; let best = null, bs = -1e9;
  for (const da of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6]) {
    const a = base + da, g = { x: o.x + dcos(a) * R, y: o.y + dsin(a) * R, r: u.r + 40 }; clampB(G, g);
    let s = len2(g.x - o.x, g.y - o.y) - Math.abs(da) * 25 - len2(g.x - u.x, g.y - u.y) * .15;
    for (const z of G.zones) if (z.team === 0 && z.kind !== 'soak' && inZone(z, g.x, g.y, 14)) s -= 300;
    if (B && B.alive && len2(g.x - B.x, g.y - B.y) < B.r + 90) s -= 150;
    if (s > bs) { bs = s; best = { x: g.x, y: g.y } }
  }
  return best;
}
/* 电脑队友（和开着自动的玩家）该干的活。返回 1 = 正在赶路；2 = 到位了站着打；0 = 没活 */
function mech4Duty(G, u) {
  const M = G.m4; if (!M) return 0; const ai = u.ai;
  const c = M.chain; if (c && (c.a === u.id || c.b === u.id)) {      // 锁在一起：往跟同伴相反的方向跑
    const o = G.byId[c.a === u.id ? c.b : c.a]; if (o && o.alive) { dutyHold(u); if (dist(u, o) >= c.far + 25) return dutyStand(G, u); const g = m4Apart(G, u, o, c.far + 70); moveTo(u, g.x, g.y, 6); return 1 }
  }
  const ch = M.charm; if (ch && ch.by === u.id) {      // 去把被迷住的人拉住
    const v = G.byId[ch.v]; if (v && v.alive) { dutyHold(u); if (dist(u, v) > 30) { moveTo(u, v.x, v.y, 18); return 1 } return 2 }
  }
  const b = M.beam; if (b && b.by === u.id) {      // 站到药光里挡住
    const e = G.byId[b.e]; if (e && e.alive) { const g = m4BeamSpot(b, e); dutyHold(u); u.target = e.id; if (len2(g.x - u.x, g.y - u.y) > 10) { moveTo(u, g.x, g.y, 4); return 1 } return dutyStand(G, u) }
  }
  const m = M.mir; if (m) {      // 幻身：先愣一下，然后打真身；远程和治疗走到够得着真身的地方；幻象旁边别放范围技
    const e = G.byId[m.e]; if (e && e.alive) m4NoAoe(G, u, m, e);
    if (e && e.alive && u !== G.tank) {
      u.target = e.id; if (ai.look && G.t < ai.look) { u.mx = u.my = 0; return 1 }
      const A = CLS[u.cls].auto; if (!(A && A.melee)) { const rg = roleOf(u) === 'heal' ? 300 : CLS[u.cls].rng - 40; if (dist(u, e) - e.r > rg) { moveTo(u, e.x, e.y, rg - 20); return 1 } return dutyStand(G, u) }
    }
  }
  return 0;
}
/* 幻身的时候电脑别把幻象一起打了：幻象离自己近就不放身边一圈的技能，离真身近就不放落在目标身上的范围技，穿透箭整段都不放（让这些技能一直差一点冷却，跟 dutyHold 一样） */
function m4NoAoe(G, u, m, e) {
  const near = (x, y, r) => m.fakes.some(id => { const f = G.byId[id]; return f && f.alive && len2(f.x - x, f.y - y) <= r + f.r + 20 }), hold = id => { if (u.sk.indexOf(id) >= 0 && !(u.cds[id] > .2)) u.cds[id] = .2 };
  if (near(u.x, u.y, 170)) for (const id of ['w_quake', 'm_ring', 'm_freeze', 'pl_ground']) hold(id);
  if (near(e.x, e.y, 230)) for (const id of ['h_rain', 'r_cloud', 'm_meteor', 'h_bomb', 'm_chain']) hold(id);
  hold('h_pierce');
}
/* 该打谁：幻身的时候只打真身。返回 null = 照平常的来 */
function mech4Target(G, u, tg, foes) {
  const M = G.m4; if (!M || !M.mir) return null; const e = G.byId[M.mir.e]; return e && e.alive ? e : null;
}

/* 23_mech5.js */
/* ---------- 首领的机制（五）：第四个小副本「流波海墟」 ----------
   写法照凶水泽的「首领的机制（二）」和辛的（四）：mech5Stage 进关清状态、mech5Tick 每拍结算、mech5Duty 电脑队友（和开着自动的玩家）该去哪、mech5Target 该打谁、mech5Reset 脱战清状态、
   mech5Hit 大蟹缩壳时挨打（反弹）。挂进 20_sim.js 旧流程的都是单独的一行（mechTick、mechDuty、botAI 选目标、nextStage、mobReset、dealDmg）。
   三只首领的机制写在 MOB[..].m5 里，不走 mobAbil：mech5Tick 自己倒数、自己出招。要首领站住不动的招用 e.bc（hard: 1，不能打断），首领血条下面就有读条；读完 mobCastDone 不认得这些 id，什么也不做。
   一号 夔：雷环（三圈往外扩的雷环，每圈一道缺口）、雷骨（传球：越拿越疼，碰一下没发麻的队友传出去）；
   二号 大蟹：缩壳（停手：打壳会被弹回来；出壳后软壳多挨打）、吐沫（大泡追人困人：半路打破，或者打破泡救人）；
   三号 鲲：涨潮（场地从四边往里收，一次比一次小）、潮印（金印青印：同色的站一起、别挨异色、别落单）、摆尾（身后的扇形）、归墟（三成五血以下水不退了）。
   内核的规矩照旧：随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2；别的副本 G.m5 是 null，这里一个随机数都不取，原来的指纹不会变。 */
function mech5Stage(G) {
  G.m5 = null; const bs = G.units.filter(e => e.team === 1 && e.def.m5); if (!bs.length) return;
  for (const e of bs) { e.m5t = e.def.m5.filter(a => a.cd).map(a => ({ a, t: a.first })); e.m5k = 0; e.m5deep = 0 }
  const ta = bs[0].def.m5.find(a => a.k === 'tide') || null, c = G.stage.tideAt || [0, -40];
  G.m5 = { bosses: bs, ring: null, bone: null, shell: null, foam: [], tide: null, mark: null, base: 0, wacc: 0, ta, cx: c[0], cy: c[1] };
}
function mech5Reset(G, e) {      // 脱战（多半是团灭）：机制全清，首领的招从头倒数
  const M = G.m5; if (!M || M.bosses.indexOf(e) < 0) return;
  for (const f of M.foam) { const v = G.byId[f.v]; if (f.trap && v) v.stun = 0; const b = G.byId[f.id]; if (b && b.alive) m5Vanish(b) }
  M.ring = M.bone = M.shell = M.tide = M.mark = null; M.foam.length = 0; M.base = 0; e.m5k = 0; e.m5deep = 0;
  for (const s of e.m5t) s.t = s.a.first;
}
/* 被泡困住：站不住、放不了技能（内核按「晕」算），位置由这里管 */
function m5Hold(G, v, t) { v.stun = Math.max(v.stun, t); if (v.cast) cancelCast(G, v); v.queue = null; v.dash = null; v.chase = null; v.mx = v.my = 0 }
function m5Vanish(f) { f.alive = false; f.hp = 0; f.act = 'die'; f.actT = 0; f.combat = false; f.deadT = 0; f.mx = f.my = 0 }      // 不报 kill（不给金币、不算杀）
/* 现在的海水：正中能站的那一圈的半径；0 = 没涨水 */
function m5Water(G) { const M = G.m5; if (!M) return 0; const R = M.tide ? M.tide.R : M.base; return R > 0 && R < 750 ? R : 0 }
function mech5Tick(G, dt) {
  const M = G.m5; if (!M || G.state !== 'play') return;
  for (const e of M.bosses) if (e.alive && e.combat && !e.reset) {
    for (const s of e.m5t) s.t -= dt;
    const dp = e.def.m5.find(a => a.k === 'deep'); if (dp && !e.m5deep && e.hp <= e.hpMax * dp.at) { e.m5deep = 1; M.base = dp.r; if (!e.bc) { e.act = 'raise'; e.actT = 0; e.actId = 'deep' } ev(G, { k: 'm5deep', u: e.id, n: dp.n }) }
    if (e.stun > 0 || e.bc || e.swing || e.lock > 0) continue;
    for (const s of e.m5t) if (s.t <= 0 && m5Fire(G, e, s.a)) { s.t = s.a.cd + G.rnd() * 2; e.lock = 1; break }
  }
  m5Ring(G, dt); m5Bone(G, dt); m5Shell(G, dt); m5Foam(G, dt); m5Tide(G, dt); m5Mark(G, dt);
}
/* 出招。返回 true = 出了；false = 这会儿不合适（别的机制正在走），下一拍再问 */
function m5Fire(G, e, a) {
  const M = G.m5, K = e.pow * e.dmgK, P = G.player, go = (act, id) => { e.act = act; e.actT = 0; e.actId = id || a.k; e.swing = null };
  switch (a.k) {
    case 'ring': {        // 雷环：蓄势（独足抬起）→ 顿地三下，每下一圈雷环；缺口一圈比一圈转过去
      if (M.bone) return false; const sg = G.rnd() < .5 ? 1 : -1, a0 = G.rnd() * TAU, waves = [];
      for (let i = 0; i < a.cnt; i++) waves.push({ g: a0 + sg * a.turn * i, at: a.wind + a.gap * i, R: -1, hit: {}, n: 0 });
      e.wind = a.wind; e.bc = { id: 'm5ring', n: '顿地 · ' + a.n, t: 0, dur: a.wind + a.gap * (a.cnt - 1) + .4, intr: 0, hard: 1, ab: a };
      M.ring = { e: e.id, x: e.x, y: e.y, waves, t: 0, a, hits: 0 }; go('raise', 'ring');
      ev(G, { k: 'm5ring', u: e.id, n: a.n, cnt: a.cnt }); return true;
    }
    case 'bone': {        // 雷骨：甩出一根带雷的兽骨，粘在一个人身上（不点坦克；隔一次必点玩家）
      if (M.ring || M.bone) return false; const v = pickMarks(G, e, 1, 'boneN')[0]; if (!v) return false;
      M.bone = { e: e.id, h: v.id, hold: 0, acc: 0, t: a.t, numb: {}, passes: 0, a, fly: .6 }; go('shoot', 'bone');
      ev(G, { k: 'm5bone', u: e.id, t: v.id, n: a.n }); return true;
    }
    case 'shell': {       // 缩壳：缩进壳里不动，只挨一成；打它的人挨回一半
      if (M.foam.length) return false; e.wind = a.t; e.bc = { id: 'm5shell', n: a.n, t: 0, dur: a.t, intr: 0, hard: 1, ab: a }; e.m5k = a.guard;
      M.shell = { e: e.id, t: a.t, dur: a.t, a, K, refl: 0, hits: 0, by: {}, wave: 0 }; go('raise', 'shell');
      ev(G, { k: 'm5shell', u: e.id, n: a.n, t: a.t }); return true;
    }
    case 'foam': {        // 吐沫：三个大泡各追一个人
      if (M.shell || M.foam.length) return false; const who = pickMarks(G, e, a.cnt, 'foamN'); if (!who.length) return false;
      who.forEach((p, i) => {
        const ang = datan2(p.y - e.y, p.x - e.x) + (i - (who.length - 1) / 2) * .55, b = mkMob(G, a.mob, e.lv, e.x + dcos(ang) * (e.r + 46), e.y + dsin(ang) * (e.r + 46), { sumBy: e.id });
        clampB(G, b); b.px = b.x; b.py = b.y; b.hx = e.hx; b.hy = e.hy; b.combat = true; b.combatT = G.t; b.stun = 99; b.prio = 2; b.face = ang;
        M.foam.push({ id: b.id, v: p.id, trap: 0, t: a.t, acc: 0, a, s: e.id });
      });
      G.addsT = G.t; go('shoot', 'foam'); ev(G, { k: 'm5foam', u: e.id, ids: who.map(p => p.id), n: a.n }); return true;
    }
    case 'tide': {        // 涨潮：吼一声，海水从四边往里涨
      if (M.tide) return false; e.tideN = (e.tideN || 0) + 1; const R0 = M.base || a.full;
      M.tide = { e: e.id, ph: 0, t: a.warm, R: R0, R0, R1: Math.max(a.min, Math.min(R0 - 40, a.r - a.step * (e.tideN - 1))), a };
      e.wind = 1.2; e.bc = { id: 'm5tide', n: a.n, t: 0, dur: 1.2, intr: 0, hard: 1, ab: a }; go('raise', 'tide');
      ev(G, { k: 'm5tide', u: e.id, n: a.n, r: M.tide.R1 }); return true;
    }
    case 'mark': {        // 潮印：除了坦克每人一个金印或青印，两两一样
      if (M.mark) return false; const pool = G.party.filter(p => p.alive && p !== G.tank); if (pool.length < 2) return false;
      for (let i = 0; i < pool.length; i++) { const j = i + Math.floor(G.rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t }
      const col = {}; pool.forEach((p, i) => { col[p.id] = i % 2 });
      M.mark = { e: e.id, t: a.warm, dur: a.warm, col, a }; go('raise', 'mark');
      ev(G, { k: 'm5mark', u: e.id, n: a.n, me: col[P.id] === undefined ? -1 : col[P.id] }); return true;
    }
    case 'tail': {        // 摆尾：身后一大片扇形（站在它两侧）
      e.wind = a.wind; e.bc = { id: 'm5tail', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1, ab: a };
      addZone(G, { kind: 'cone', x: e.x, y: e.y, r: a.range, a: e.face + PI, half: a.half, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n }); go('spin', 'tail');
      ev(G, { k: 'mcast', id: 'tail', u: e.id, n: a.n, eff: '', intr: 0 }); return true;
    }
  }
  return false;
}
/* —— 雷环：每圈从首领脚下往外扩（每秒 spd 码），碰到谁看谁站没站在缺口里 —— */
function m5Ring(G, dt) {
  const M = G.m5, R = M.ring; if (!R) return; const e = G.byId[R.e];
  if (!e || !e.alive || e.reset) { M.ring = null; return }
  R.t += dt; const a = R.a; let live = 0;
  R.waves.forEach((w, i) => {
    if (R.t < w.at) { live++; return }
    if (w.R < 0) { e.act = 'spin'; e.actT = 0; e.actId = 'stomp'; ev(G, { k: 'm5stomp', u: e.id, i, x: R.x, y: R.y, g: w.g, gap: i < R.waves.length - 1 ? a.gap : 0 }) }
    w.R = e.r * .6 + (R.t - w.at) * a.spd; if (w.R > a.max) return; live++;
    for (const u of G.party) if (u.alive && !w.hit[u.id]) {
      const d = len2(u.x - R.x, u.y - R.y); if (Math.abs(d - w.R) > 15 + u.r * .6) continue; w.hit[u.id] = 1;
      if (Math.abs(angDiff(w.g, datan2(u.y - R.y, u.x - R.x))) <= a.half + u.r / Math.max(d, 40)) continue;      // 站在缺口里
      w.n++; R.hits++; ev(G, { k: 'm5ringHit', t: u.id, i }); dealDmg(G, e, u, u.hpMax * a.pct * e.dmgK, { raw: 1, av: 1 }); if (u.alive) { u.stun = Math.max(u.stun, a.stun); if (u.cast) cancelCast(G, u) }
    }
  });
  if (!live) { M.ring = null; ev(G, { k: 'm5ringEnd', u: e.id, hits: R.hits }) }
}
/* —— 雷骨：在谁身上谁每秒掉血（越拿越疼）；拿满 arm 秒后碰到没发麻的队友就传过去；一个人拿满 fuse 秒就炸 —— */
function m5BoneTo(G, B, h, reach) {      // 传给谁：离得最近的、没发麻的（坦克不接）
  let best = null, bd = reach || 1e9; for (const p of G.party) if (p !== h && p.alive && p !== G.tank && !(B.numb[p.id] > G.t)) { const d = dist(p, h); if (d <= bd) { bd = d; best = p } }
  return best;
}
function m5Bone(G, dt) {
  const M = G.m5, B = M.bone; if (!B) return; const e = G.byId[B.e]; if (!e || !e.alive || e.reset) { M.bone = null; return }
  if (B.fly > 0) { B.fly -= dt; if (B.fly <= 0) ev(G, { k: 'm5boneOn', t: B.h }); return }      // 还在半空飞
  let h = G.byId[B.h];
  if (!h || !h.alive) { const n = m5BoneTo(G, B, h || e); if (!n) { M.bone = null; ev(G, { k: 'm5boneEnd', passes: B.passes }); return } B.h = n.id; B.hold = 0; B.acc = 0; h = n; ev(G, { k: 'm5bonePass', from: 0, t: n.id }) }      // 拿着的人倒了：跳到最近的人身上
  B.t -= dt; B.hold += dt; B.acc += dt;
  if (B.acc >= 1) { B.acc -= 1; dealDmg(G, e, h, h.hpMax * (B.a.base + B.a.ramp * Math.floor(B.hold)) * e.dmgK, { raw: 1 }); if (!h.alive) return }
  if (B.hold >= B.a.fuse) {      // 拿太久：炸
    M.bone = null; ev(G, { k: 'm5boneBoom', u: e.id, t: h.id, x: h.x, y: h.y }); dealDmg(G, e, h, h.hpMax * B.a.boom * e.dmgK, { raw: 1 });
    for (const p of G.party) if (p.alive && p !== h) dealDmg(G, e, p, p.hpMax * B.a.splash * e.dmgK, { raw: 1 }); return;
  }
  if (B.t <= 0) { M.bone = null; ev(G, { k: 'm5boneEnd', u: e.id, t: h.id, passes: B.passes }); return }      // 时候到了，雷骨飞回去
  if (B.hold >= B.a.arm) { const n = m5BoneTo(G, B, h, B.a.reach); if (n) { B.numb[h.id] = G.t + B.a.numb; B.h = n.id; B.hold = 0; B.acc = 0; B.passes++; ev(G, { k: 'm5bonePass', from: h.id, t: n.id }) } }
}
/* —— 缩壳：挨打时只挨 m5k；打它的人挨回一半（挂在 dealDmg 里的一行） —— */
function mech5Hit(G, src, tg, amt, o) {
  const S = G.m5 && G.m5.shell; if (!S || S.e !== tg.id) return amt;
  if (src && src.team === 0 && src.alive) {
    const raw = o.raw ? amt : amt * (src.pow || 1) * (src.dmgK || 1), r = Math.min(raw * S.a.refl, src.hpMax * S.a.cap);
    if (r >= 1) { S.refl += r; S.hits++; S.by[src.id] = (S.by[src.id] || 0) + 1; ev(G, { k: 'm5thorn', u: tg.id, t: src.id }); dealDmg(G, tg, src, r, { raw: 1 }) }
  }
  return amt * tg.m5k;
}
function m5Shell(G, dt) {
  const M = G.m5, S = M.shell; if (!S) return; const e = G.byId[S.e];
  if (!e || !e.alive || e.reset) { if (e) e.m5k = 0; M.shell = null; return }
  S.t -= dt; const W = S.a.wave;
  if (!S.wave && S.t <= W.warn) { S.wave = 1; addZone(G, { kind: 'circle', x: e.x, y: e.y, r: W.r, t: W.warn, dmg: W.dmg * S.K, s: e.id, n: '潮涌' }) }      // 出壳前身边一圈潮涌
  if (S.t <= 0) {
    M.shell = null; e.m5k = 0; if (e.bc && e.bc.id === 'm5shell') e.bc = null; e.vulnT = S.a.soft; e.vulnK = S.a.vuln; e.act = 'spin'; e.actT = 0; e.actId = 'unshell';
    ev(G, { k: 'm5unshell', u: e.id, hits: S.hits, refl: Math.round(S.refl), who: Object.keys(S.by).length, t: S.a.soft });
  }
}
/* —— 吐沫：大泡朝自己盯的人慢慢飘；碰到就把他困住（跟着他、他晕着）；困住 t 秒没打破就压碎 —— */
function m5Foam(G, dt) {
  const M = G.m5;
  for (let i = M.foam.length - 1; i >= 0; i--) {
    const f = M.foam[i], b = G.byId[f.id], a = f.a, src = G.byId[f.s]; let v = G.byId[f.v];
    if (!b || !b.alive) { M.foam.splice(i, 1); if (f.trap && v && v.alive) v.stun = Math.min(v.stun, .1); ev(G, { k: 'm5pop', x: b ? b.x : 0, y: b ? b.y : 0, save: f.trap ? 1 : 0, t: f.v }); continue }      // 打破了
    b.stun = 99; b.mx = b.my = 0;
    if (f.trap) {
      if (!v || !v.alive) { m5Vanish(b); M.foam.splice(i, 1); continue }
      b.x = v.x; b.y = v.y; m5Hold(G, v, .15); f.acc += dt; if (f.acc >= 1) { f.acc -= 1; dealDmg(G, src || null, v, v.hpMax * a.drown * (src ? src.dmgK : 1), { raw: 1 }) }
      f.t -= dt; if (f.t <= 0) { M.foam.splice(i, 1); m5Vanish(b); ev(G, { k: 'm5crush', t: v.id, x: v.x, y: v.y }); if (v.alive) { v.stun = .5; dealDmg(G, src || null, v, v.hpMax * a.burst * (src ? src.dmgK : 1), { raw: 1 }) } }
      continue;
    }
    if (!v || !v.alive) { let bd = 1e9; v = null; for (const p of G.party) if (p.alive && p !== G.tank && !M.foam.some(q => q.trap && q.v === p.id)) { const d = dist(p, b); if (d < bd) { bd = d; v = p } } if (!v) { m5Vanish(b); M.foam.splice(i, 1); continue } f.v = v.id }
    const dx = v.x - b.x, dy = v.y - b.y, d = len2(dx, dy) || 1;
    if (d <= b.r + v.r + 2) { f.trap = 1; f.acc = 0; m5Hold(G, v, .2); ev(G, { k: 'm5trap', t: v.id, u: b.id }); continue }
    const st = Math.min(d, a.spd * dt); b.x += dx / d * st; b.y += dy / d * st; b.face = datan2(dy, dx); clampB(G, b);
  }
}
/* —— 涨潮：0 先亮着 → 1 往里涨 → 2 停着 → 3 退回去；水里（圈外）每 tick 秒掉一口、走得慢。归墟以后不退到底，只退到 base —— */
function m5Tide(G, dt) {
  const M = G.m5, T = M.tide;
  if (T) { const e = G.byId[T.e], a = T.a;
    if (!e || !e.alive || e.reset) { M.tide = null; if (!e || !e.alive) M.base = 0 }
    else { T.t -= dt; const ph = T.ph, d = [a.warm, a.rise, a.hold, a.ebb][ph], k = clamp(1 - T.t / d, 0, 1), back = M.base || a.full;
      T.R = ph === 0 ? T.R0 : ph === 1 ? lerp(T.R0, T.R1, k) : ph === 2 ? T.R1 : lerp(T.R1, back, k);
      if (T.t <= 0) { if (ph === 3) { M.tide = null; ev(G, { k: 'm5tideEnd', u: e.id }) } else { T.ph++; T.t = [a.warm, a.rise, a.hold, a.ebb][T.ph]; if (T.ph === 1) ev(G, { k: 'm5tideRise', u: e.id }) } } } }
  if (M.base && !M.bosses.some(e => e.alive)) M.base = 0;
  const R = m5Water(G), a = M.ta; if (!R || !a) { M.wacc = 0; return }
  M.wacc += dt; if (M.wacc < a.tick) return; M.wacc -= a.tick; const src = M.bosses.find(e => e.alive) || null;
  for (const p of G.party) if (p.alive && len2(p.x - M.cx, p.y - M.cy) > R + 2) { ev(G, { k: 'm5tideHit', t: p.id }); dealDmg(G, src, p, p.hpMax * a.pct * (src ? src.dmgK : 1), { raw: 1 }); if (p.alive) addBuff(p, 'slow', a.tick + .2) }
}
/* —— 潮印：到点结算——身边每个异色的人挨一下，没有同色的（落单）也挨一下 —— */
function m5Mark(G, dt) {
  const M = G.m5, Mk = M.mark; if (!Mk) return; const e = G.byId[Mk.e]; if (!e || !e.alive || e.reset) { M.mark = null; return }
  Mk.t -= dt; if (Mk.t > 0) return; M.mark = null; const a = Mk.a;
  const ps = G.party.filter(p => p.alive && Mk.col[p.id] !== undefined); let bad = 0, lone = 0, mix = 0;
  for (const u of ps) {
    let same = 0, opp = 0; for (const v of ps) if (v !== u && len2(v.x - u.x, v.y - u.y) <= a.r) { if (Mk.col[v.id] === Mk.col[u.id]) same++; else opp++ }
    const p = opp * a.pair + (same ? 0 : a.lone); if (opp) mix++; if (!same) lone++;
    if (p > 0) { bad++; ev(G, { k: 'm5markHit', t: u.id, opp, lone: same ? 0 : 1 }); dealDmg(G, e, u, u.hpMax * p * e.dmgK, { raw: 1 }) }
  }
  ev(G, { k: 'm5markBoom', u: e.id, bad, lone, mix, x: e.x, y: e.y });
}
/* 潮印的两个落脚点：首领两侧（离正面、背后都远），有水时拉回圈里；手动的玩家在哪，他那个颜色就去他那儿，另一个颜色去离他远的那一侧 */
function m5MarkSpots(G, Mk) {
  const M = G.m5, B = G.byId[Mk.e] || G.boss, tk = G.tank && G.tank.alive ? G.tank : null; let fx = tk ? tk.x - B.x : dcos(B.face), fy = tk ? tk.y - B.y : dsin(B.face); const l = len2(fx, fy) || 1; fx /= l; fy /= l;
  const F = B.r + 115, A = [{ x: B.x - fy * F - fx * 40, y: B.y + fx * F - fy * 40, r: 14 }, { x: B.x + fy * F - fx * 40, y: B.y - fx * F - fy * 40, r: 14 }], R = m5Water(G);
  for (const p of A) { if (R) { const dx = p.x - M.cx, dy = p.y - M.cy, d = len2(dx, dy), lim = R - 50; if (d > lim) { p.x = M.cx + dx / d * lim; p.y = M.cy + dy / d * lim } } clampB(G, p) }
  const P = G.player; if (P.alive && Mk.col[P.id] !== undefined && (!G.auto || G.manual)) { const c = Mk.col[P.id], far = len2(A[0].x - P.x, A[0].y - P.y) > len2(A[1].x - P.x, A[1].y - P.y) ? A[0] : A[1]; A[1 - c] = far; A[c] = { x: P.x, y: P.y, r: 14 } }
  return A;
}
/* 机制要人待在原地时：别往首领身上打（缩壳）——打人的技能一直差一点冷却、普攻和契兽停一停；加血、保命、全队增益照放 */
const M5_HIT = { w_quake: 1, m_ring: 1, m_freeze: 1, pl_ground: 1, h_trap: 1, w_charge: 1, r_step: 1 };
function m5NoHit(u) { for (const id of u.sk) if (id && (SK[id].tg === 'enemy' || M5_HIT[id]) && !(u.cds[id] > .2)) u.cds[id] = .2; if (u.autoT < .2) u.autoT = .2; if (u.pet && u.pet.t < .3) u.pet.t = .3 }
/* 雷环：下一圈还没扫过我的，它的缺口在哪——往那个方向、离首领不远（弧短）的地方站 */
function m5RingSpot(G, R, u) {
  const e = G.byId[R.e], d = len2(u.x - R.x, u.y - R.y);
  for (const w of R.waves) { if (w.R > d + u.r + 14) continue; const rr = clamp(d, (e ? e.r : 30) + u.r + 12, 120), g = { x: R.x + dcos(w.g) * rr, y: R.y + dsin(w.g) * rr, r: u.r }; clampB(G, g); return g }
  return null;
}
/* 往哪躲：背着 (x, y) 跑，快到墙了贴着墙切过去 */
function m5Away(G, u, x, y) {
  const dx = u.x - x, dy = u.y - y, d = len2(dx, dy) || 1, B = G.bounds, hw = B.w / 2 - 90, hh = B.h / 2 - 90; let vx = dx / d, vy = dy / d;
  if (Math.abs(u.x) > hw && vx * u.x > 0) { vx = 0; vy = vy >= 0 ? 1 : -1 } if (Math.abs(u.y) > hh && vy * u.y > 0) { vy = 0; vx = vx >= 0 ? 1 : -1 }
  u.mx = vx; u.my = vy;
}
/* 电脑队友（和开着自动的玩家）该干的活。返回 1 = 正在赶路；2 = 到位了站着打；0 = 没活 */
function mech5Duty(G, u) {
  const M = G.m5; if (!M) return 0; const mel = !!(CLS[u.cls].auto && CLS[u.cls].auto.melee);
  const R = M.ring; if (R) { const g = m5RingSpot(G, R, u); if (g) { dutyHold(u); if (len2(g.x - u.x, g.y - u.y) > 10) { moveTo(u, g.x, g.y, 6); return 1 } return 2 } }      // 雷环：站进下一圈的缺口
  const Bn = M.bone; if (Bn && !(Bn.fly > 0)) {
    const h = G.byId[Bn.h];
    if (h === u) { if (Bn.hold >= Bn.a.pass + .25) { const n = m5BoneTo(G, Bn, u); if (n) { dutyHold(u); moveTo(u, n.x, n.y, 16); return 1 } } }      // 我拿着：走到最近的、没发麻的队友身上
    else if (h && h.alive && u !== G.tank && !(Bn.numb[u.id] > G.t) && m5BoneTo(G, Bn, h) === u) {      // 我是下一个接的：迎上去（手动的玩家拿着，等他拿一会儿再过去接）
      const man = h === G.player && (!G.auto || G.manual); if (Bn.hold >= (man ? 1.8 : Bn.a.pass - .3)) { dutyHold(u); moveTo(u, h.x, h.y, 16); return 1 }
    }
  }
  if (M.shell) { m5NoHit(u); return dutyStand(G, u) }      // 缩壳：停手，等它出壳（潮涌的圈照样躲）
  for (const f of M.foam) if (!f.trap && f.v === u.id) { const b = G.byId[f.id]; if (b && b.alive && dist(u, b) < 150) { dutyHold(u); m5Away(G, u, b.x, b.y); return 1 } }      // 大泡追我：贴近了就躲开
  const Mk = M.mark; if (Mk && Mk.col[u.id] !== undefined) {      // 潮印：到自己颜色那一侧，挨着同色的站
    const A = m5MarkSpots(G, Mk), p = A[Mk.col[u.id]], gx = p.x + (u.id % 3 - 1) * 20, gy = p.y + (u.id % 2 ? 12 : -12); dutyHold(u);
    if (len2(gx - u.x, gy - u.y) > 18) { moveTo(u, gx, gy, 8); return 1 } return dutyStand(G, u);
  }
  const W = m5Water(G); if (W) {      // 涨潮：都站进正中那一圈；坦克把首领带到圈里
    const dc = len2(u.x - M.cx, u.y - M.cy);
    if (u === G.tank) { if (dc > W - 110) { moveTo(u, M.cx, M.cy, 30); return 1 } return 0 }
    if (mel) { if (dc > W - 30) { moveTo(u, M.cx, M.cy, 20); return 1 } return 0 }
    if (dc > W - 45) { const k = Math.max(0, W - 75) / (dc || 1); moveTo(u, M.cx + (u.x - M.cx) * k, M.cy + (u.y - M.cy) * k, 6); return 1 }
    return dutyStand(G, u);
  }
  return 0;
}
/* 该打谁：有大泡的时候远程先打泡（困着人的最先），近战只打身边的泡和困着人的泡。返回 null = 照平常的来 */
function mech5Target(G, u, tg, foes) {
  const M = G.m5; if (!M || !M.foam.length || u === G.tank) return null; const mel = !!(CLS[u.cls].auto && CLS[u.cls].auto.melee); let best = null, bs = 1e9;
  for (const f of M.foam) { const b = G.byId[f.id]; if (!b || !b.alive) continue; const d = dist(u, b); if (mel && d > (f.trap ? 320 : 150)) continue; const s = d - (f.trap ? 500 : 0); if (s < bs) { bs = s; best = b } }
  const B = G.boss; return best || (B && B.alive ? B : null);
}

/* 23_mech6.js */
/* ---------- 首领的机制（六）：第五个小副本「北极天柜」 ----------
   写法照凶水泽的「首领的机制（二）」：mech6Stage 进关清状态、mech6Tick 每拍结算、mech6Duty 电脑队友（和开着自动的玩家）该去哪、mech6Reset 脱战清状态、
   mech6Down 九凤涅槃（挂在 kill 里）、m6FlankK 翻鳞（挂在 dealDmg 里：打在鳞甲上只算三成半）。
   挂进 20_sim.js 旧流程的都是单独一行（kill、dealDmg、mobReset、mechTick、mechDuty、nextStage），都先看 G.m6 / tg.m6fl，别的副本碰都不碰。
   机制写在 MOB[..].m6 里，不走 mobAbil（免得跟别人改同一行）：mech6Tick 自己倒数、自己出招；「一次一样」的（伏听、循迹、镇龙符）同一时间只走一样，翻鳞、火迹是一直在的。
   一号 巴蛇：伏听（它伏地听动静——谁在动咬谁，站着别动）、循迹（盯上一个人的气味：他走过的路，过几秒巴蛇照原样滑一遍——带着它往没人的地方走）；
   二号 龙螭：翻鳞（一身鳞甲只露一面，鳞缝隔一阵翻到另一面——绕到露出来的那一面打）、镇龙符（地上亮一道符——坦克把它引上去，镇住 6 秒；引不上去它更凶）；
   三号 九凤：火迹（站在一个地方久了脚下起火——坦克牵着它走）、九首环顾（半血以后：跟巴蛇的伏听一样，谁动啄谁）、涅槃（打空了化成火茧——15 秒内打碎，不然浴火重生）。
   内核的规矩照旧：随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2；别的副本 G.m6 是 null，这里一个随机数都不取，原来的指纹不会变。 */
function mech6Stage(G) {
  G.m6 = null; for (const p of G.party) p.m6x = p.m6y = 0;
  const us = G.units.filter(e => e.team === 1 && e.def.m6); if (!us.length) return;
  for (const e of us) { e.m6t = e.def.m6.map(a => ({ a, t: a.first || 0 })); const fl = e.def.m6.find(a => a.k === 'flank'); if (fl) e.m6fl = { a: fl, dir: PI, nd: null, t: fl.first } }
  G.m6 = { us, still: null, trail: null, seal: null, fire: [], dw: null, go: null, fireAcc: 0 };
}
function mech6Reset(G, e) {      // 脱战（多半是团灭）：机制全清，招从头倒数
  const M = G.m6; if (!M || M.us.indexOf(e) < 0) return;
  M.still = M.trail = M.seal = M.dw = M.go = null; M.fire.length = 0; e.m6egg = null; for (const s of e.m6t) s.t = s.a.first || 0; if (e.m6fl) { e.m6fl.dir = PI; e.m6fl.nd = null; e.m6fl.t = e.m6fl.a.first }
}
const m6Busy = M => !!(M.still || M.trail || M.seal);
function mech6Tick(G, dt) {
  const M = G.m6; if (!M || G.state !== 'play') return;
  for (const e of M.us) if (e.alive && e.combat && !e.reset) {
    for (const s of e.m6t) { if (!s.a.cd || s.a.k === 'flank') continue; if (s.a.below && e.hp > e.hpMax * s.a.below) s.t = Math.max(s.t, s.a.first); else s.t -= dt }      // below：血掉到这条线以下才开始倒数
    if (e.stun > 0 || e.bc || e.swing || e.lock > 0 || e.m6egg) continue;
    for (const s of e.m6t) if (s.a.cd && s.a.k !== 'flank' && s.t <= 0 && m6Fire(G, e, s)) { s.t = s.a.cd + G.rnd() * 2; e.lock = 1; break }
  }
  m6Still(G, dt); m6Trail(G, dt); m6Flank(G, dt); m6Seal(G, dt); m6Scorch(G, dt); m6Egg(G, dt);
}
/* 出招。返回 true = 出了；false = 这会儿不合适（别的机制正在走），下一拍再问 */
function m6Fire(G, e, s) {
  const M = G.m6, a = s.a; if (m6Busy(M)) return false;
  const react = () => { for (const p of G.party) p.ai.m6r = G.t + .25 + G.rnd() * .55 };
  switch (a.k) {
    case 'still': {      // 伏听 / 九首环顾：伏下不动（读条的样子），先预警，再听；谁动咬谁
      M.still = { s: e.id, warn: a.warn, wd: a.warn, t: a.t, dur: a.t, a, hit: {}, n: 0 };
      e.bc = { id: 'still', n: a.n, t: 0, dur: a.warn + a.t, intr: 0, hard: 1 }; e.swing = null; e.act = 'cast'; e.actT = 0; e.actId = 'still'; react();
      ev(G, { k: 'm6still', u: e.id, n: a.n, warn: a.warn, t: a.t, boss: e.kind === 'boss' ? 1 : 0 }); return true;
    }
    case 'trail': {      // 循迹：盯上一个人（不盯坦克，隔一次必盯玩家），记下他接下来 rec 秒走过的路
      const t = pickMarks(G, e, 1, 'm6trN')[0]; if (!t) return false;
      M.trail = { s: e.id, id: t.id, rec: a.rec, rd: a.rec, pts: [[t.x, t.y]], go: null, a, hit: {} }; t.ai.m6flee = null;
      e.act = 'raise'; e.actT = 0; e.actId = 'trail'; e.swing = null; ev(G, { k: 'm6trail', u: e.id, t: t.id, n: a.n, rec: a.rec }); return true;
    }
    case 'seal': {       // 镇龙符：在它侧面（离队伍远的那一边）亮一道符
      const tk = G.tank && G.tank.alive ? G.tank : null, ba = tk ? datan2(tk.y - e.y, tk.x - e.x) : e.face; let best = null, bs = -1e9;
      for (const sg of [1, -1]) for (const da of [PI / 2, PI / 3, PI * 2 / 3]) {
        const ang = ba + sg * da, q = { x: e.x + dcos(ang) * a.dist, y: e.y + dsin(ang) * a.dist, r: a.r + 60 }; clampB(G, q); const d = len2(q.x - e.x, q.y - e.y); if (d < a.dist * .6) continue;
        let near = 1e9; for (const p of G.party) if (p.alive && p !== tk) near = Math.min(near, len2(p.x - q.x, p.y - q.y)); const sc = near + d * .3 + G.rnd() * 40; if (sc > bs) { bs = sc; best = q } }
      if (!best) return false; M.seal = { s: e.id, x: best.x, y: best.y, r: a.r, t: a.t, dur: a.t, a };
      e.act = 'raise'; e.actT = 0; e.actId = 'seal'; react(); ev(G, { k: 'm6seal', u: e.id, n: a.n, x: best.x, y: best.y, t: a.t }); return true;
    }
  }
  return false;
}
/* —— 伏听：先 warn 秒预警，再 t 秒里谁挪了步（一拍走出 3 码以上，冲锋、闪现都算）就咬谁，一人一次 —— */
function m6Still(G, dt) {
  const M = G.m6, S = M.still; if (!S) return; const src = G.byId[S.s]; if (!src || !src.alive || src.reset || src.m6egg) { M.still = null; return }
  if (S.warn > 0) { S.warn -= dt; if (S.warn <= 0) { for (const p of G.party) { p.m6x = p.x; p.m6y = p.y } ev(G, { k: 'm6listen', u: src.id, t: S.t }) } return }
  S.t -= dt;
  for (const p of G.party) {
    if (!p.alive) continue; const mv = len2(p.x - p.m6x, p.y - p.m6y) > 3; p.m6x = p.x; p.m6y = p.y; if (!mv || S.hit[p.id]) continue;
    S.hit[p.id] = 1; S.n++; src.face = datan2(p.y - src.y, p.x - src.x); src.act = 'atk'; src.actT = 0; src.actId = 'stillBite';
    ev(G, { k: 'm6stillHit', u: src.id, t: p.id }); dealDmg(G, src, p, p.hpMax * S.a.pct * src.dmgK, { raw: 1 }); if (G.state !== 'play') return;
  }
  if (S.t <= 0) { ev(G, { k: 'm6stillEnd', u: src.id, n: S.n }); M.still = null }
}
/* —— 循迹：先记路（被盯的人每走 step 码记一个点），记完后巴蛇从自己那儿出发、沿着这条路滑过去；
   路上一段段红线（普通的直线范围，到点就砸，电脑照平常躲红圈的办法躲），它滑到哪段哪段砸；最后停在被盯的人最后站的地方 —— */
function m6Trail(G, dt) {
  const M = G.m6, T = M.trail; if (!T) return; const src = G.byId[T.s], a = T.a; if (!src || !src.alive || src.reset || src.m6egg) { M.trail = null; return }
  if (!T.go) {
    const u = G.byId[T.id]; T.rec -= dt;
    if (u && u.alive) { const L = T.pts[T.pts.length - 1]; if (len2(u.x - L[0], u.y - L[1]) >= a.step) T.pts.push([u.x, u.y]) }
    if (T.rec > 0 && u && u.alive) return;
    if (u && u.alive) { const L = T.pts[T.pts.length - 1]; if (len2(u.x - L[0], u.y - L[1]) > 8) T.pts.push([u.x, u.y]); u.ai.m6flee = null }
    const path = [[src.x, src.y]].concat(T.pts), cum = [0]; for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + len2(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const K = src.pow * src.dmgK, total = cum[cum.length - 1];
    for (let i = 1; i < path.length; i++) { const p0 = path[i - 1], p1 = path[i], sl = cum[i] - cum[i - 1]; if (sl < 1) continue; addZone(G, { kind: 'line', x: p0[0], y: p0[1], a: datan2(p1[1] - p0[1], p1[0] - p0[0]), len: sl, w: a.w, t: a.warn + cum[i - 1] / a.spd + .03, dmg: a.dmg * K, s: src.id, n: a.n, m6tr: 1 }) }      /* 蛇头一进这一段就砸（等它滑到段尾再砸，人已经被它的身子挤开了） */
    T.go = { path, cum, total, t: -a.warn };
    src.bc = { id: 'trail', n: a.n, t: 0, dur: a.warn + total / a.spd + .3, intr: 0, hard: 1 }; src.swing = null; src.act = 'charge'; src.actT = 0; src.actId = 'trail';
    ev(G, { k: 'm6trailGo', u: src.id, t: T.id, len: Math.round(total) }); return;
  }
  for (const z of G.zones) if (z.m6tr && z.t <= dt + 1e-6) for (const p of G.party) if (p.alive && !T.hit[p.id] && inZone(z, p.x, p.y, 0)) { T.hit[p.id] = 1; ev(G, { k: 'm6trailHit', t: p.id, u: src.id }) }      // 记下谁挨了（统计用；伤害照普通直线范围走）
  const g = T.go; g.t += dt; if (g.t < 0) return;
  const d = Math.min(g.total, g.t * a.spd); let i = 1; while (i < g.path.length - 1 && g.cum[i] < d) i++;
  const p0 = g.path[i - 1], p1 = g.path[i], sl = Math.max(1, g.cum[i] - g.cum[i - 1]), k = clamp((d - g.cum[i - 1]) / sl, 0, 1);
  src.x = p0[0] + (p1[0] - p0[0]) * k; src.y = p0[1] + (p1[1] - p0[1]) * k; clampB(G, src); if (len2(p1[0] - p0[0], p1[1] - p0[1]) > 1) src.face = datan2(p1[1] - p0[1], p1[0] - p0[0]); src.moving = 1;
  if (d >= g.total) { ev(G, { k: 'm6trailEnd', u: src.id, n: Object.keys(T.hit).length }); M.trail = null; if (src.bc && src.bc.id === 'trail') src.bc = null; src.act = '' }
}
/* —— 翻鳞：鳞缝在哪一面（相对它的朝向：PI 背后、±PI/2 两侧），隔一阵翻到另一面（先 warn 秒预告）。打在鳞缝那一面 ×good，别的地方 ×bad —— */
function m6Flank(G, dt) {
  for (const e of G.m6.us) { const F = e.m6fl; if (F && !e.alive && !F.done) { F.done = 1; ev(G, { k: 'm6flankStat', u: e.id, bg: F.bg || 0, bx: F.bx || 0, pg: F.pg || 0, px: F.px || 0, boss: e.kind === 'boss' ? 1 : 0 }) }      // 打完报一次：几下打在鳞缝上
    if (!F || !e.alive || !e.combat || e.reset) continue; const a = F.a;
    F.t -= dt;
    if (F.nd === null && F.t <= a.warn) { const opts = [PI, PI / 2, -PI / 2].filter(v => v !== F.dir); F.nd = opts[Math.floor(G.rnd() * opts.length)]; ev(G, { k: 'm6flankWarn', u: e.id, d: m6Side(F.nd), boss: e.kind === 'boss' ? 1 : 0 }) }
    if (F.t <= 0 && F.nd !== null) { F.dir = F.nd; F.nd = null; F.t = a.cd + G.rnd() * 2; for (const p of G.party) p.ai.m6r = G.t + .2 + G.rnd() * .5; if (e.kind === 'boss') { e.act = 'raise'; e.actT = 0; e.actId = 'flank' } ev(G, { k: 'm6flank', u: e.id, d: m6Side(F.dir), boss: e.kind === 'boss' ? 1 : 0 }) } }
}
const m6Side = d => d > 3 ? 0 : d > 0 ? 1 : -1;      // 0 背后，1 它的右手边（朝向 +90°），-1 左手边
function m6FlankK(tg, src) {      /* 挂在 dealDmg 里：打它的人站在鳞缝那一面才打得进去 */
  const F = tg.m6fl; if (!F || !tg.alive) return 1; const ok = Math.abs(angDiff(tg.face + F.dir, datan2(src.y - tg.y, src.x - tg.x))) <= F.a.arc, k = src.kind === 'pc' ? 'p' : 'b';      // 记一笔：打在鳞缝上的有多少（统计用，不影响结算）
  F[k + (ok ? 'g' : 'x')] = (F[k + (ok ? 'g' : 'x')] || 0) + 1; return ok ? F.a.good : F.a.bad;
}
const m6FlankOk = (e, u, dir, m) => { const F = e.m6fl; return !F || Math.abs(angDiff(e.face + (dir === undefined ? F.dir : dir), datan2(u.y - e.y, u.x - e.x))) <= F.a.arc - (m === undefined ? .12 : m) };      // 电脑留 0.12 的余量，画面提示不留
/* —— 镇龙符：亮 t 秒；它的身子进了符的圈就被镇住（晕 stun 秒，多挨 vuln）；到时没引上去，它更凶一截 —— */
function m6Seal(G, dt) {
  const M = G.m6, S = M.seal; if (!S) return; const src = G.byId[S.s]; if (!src || !src.alive || src.reset) { M.seal = null; return }
  S.t -= dt; const a = S.a;
  if (len2(src.x - S.x, src.y - S.y) <= S.r) { M.seal = null; src.stun = Math.max(src.stun, a.stun); src.vulnT = a.stun; src.vulnK = a.vuln; src.bc = null; src.swing = null; src.act = ''; src.actT = 0; src.actId = 'sealed'; ev(G, { k: 'm6sealOk', u: src.id, x: S.x, y: S.y, t: a.stun }); return }
  if (S.t <= 0) { M.seal = null; src.dmgK *= a.fail; src.m6sf = (src.m6sf || 0) + 1; src.act = 'raise'; src.actT = 0; src.actId = 'sealFail'; ev(G, { k: 'm6sealFail', u: src.id, n: src.m6sf }) }
}
/* —— 火迹：九凤在一个地方站满 dwell 秒，脚下起一片火（留 life 秒，最多 max 片）；站在火里每 tick 秒掉 pct（伏听的时候不起火，免得逼人动） —— */
function m6Scorch(G, dt) {
  const M = G.m6; let e = null, a = null; for (const u of M.us) { const q = u.def.m6.find(o => o.k === 'scorch'); if (q) { e = u; a = q } } if (!e) return;
  for (let i = M.fire.length - 1; i >= 0; i--) { const f = M.fire[i]; f.t -= dt; if (f.t <= 0) M.fire.splice(i, 1) }
  if (e.alive && e.combat && !e.reset && !e.m6egg && !M.still) {
    if (!M.dw || len2(e.x - M.dw.x, e.y - M.dw.y) > 30) M.dw = { x: e.x, y: e.y, t: 0 }; M.dw.t += dt;
    if (M.dw.t >= a.dwell) { M.fire.push({ x: e.x, y: e.y, r: a.r, t: a.life, dur: a.life }); if (M.fire.length > a.max) M.fire.shift(); M.dw.t = -1.5; e.act = 'raise'; e.actT = 0; e.actId = 'scorch'; ev(G, { k: 'm6scorch', u: e.id, x: e.x, y: e.y, r: a.r }) }
  }
  if (!M.fire.length) return; M.fireAcc += dt; if (M.fireAcc < a.tick) return; M.fireAcc -= a.tick;
  for (const p of G.party) if (p.alive && m6InFire(M, p.x, p.y, 0)) { ev(G, { k: 'm6scorchHit', t: p.id }); dealDmg(G, e, p, p.hpMax * a.pct * e.dmgK, { raw: 1 }); if (G.state !== 'play') return }
}
function m6InFire(M, x, y, m) { for (const f of M.fire) if (len2(x - f.x, y - f.y) <= f.r + (m || 0)) return f; return null }
/* —— 涅槃：九凤血打空了先化成火茧（挂在 kill 里，返回 true 就先不死）；火茧每隔一会儿烧全队；到时没打碎就浴火重生 —— */
function mech6Down(G, e) {
  const M = G.m6, a = e.def.m6.find(q => q.k === 'rebirth'); if (!M || !a || e.m6egg || e.reset) return false;
  e.m6egg = { t: a.t, dur: a.t, acc: 0, a, hp0: Math.round(e.hpMax * a.hp * Math.pow(a.weak || 1, e.m6re || 0)) }; e.hp = e.m6egg.hp0; e.bc = null; e.swing = null; e.stun = a.t + .5; e.act = 'cast'; e.actT = 0; e.actId = 'rebirth'; e.guardK = 0; e.vulnT = 0;      /* 每重生一次，下一个火茧弱一截 */
  for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1);
  M.still = null; ev(G, { k: 'm6egg', u: e.id, t: a.t, hp: Math.round(e.hp / e.hpMax * 100), n: (e.m6re || 0) + 1 }); return true;
}
function m6Egg(G, dt) {
  for (const e of G.m6.us) if (e.alive && e.m6egg) {
    const E = e.m6egg, a = E.a; E.t -= dt; E.acc += dt; e.stun = Math.max(e.stun, .3); e.bc = null; e.swing = null;
    if (E.acc >= a.pulse) { E.acc -= a.pulse; ev(G, { k: 'm6eggPulse', u: e.id }); for (const p of G.party) if (p.alive) { dealDmg(G, e, p, p.hpMax * a.pct * e.dmgK, { raw: 1 }); if (G.state !== 'play') return } }
    if (E.t <= 0) { e.m6egg = null; e.stun = 0; e.act = 'raise'; e.actT = 0; e.actId = 'reborn'; e.hp = Math.max(e.hp, Math.round(e.hpMax * a.back)); e.dmgK *= a.enr; e.m6re = (e.m6re || 0) + 1; ev(G, { k: 'm6reborn', u: e.id, hp: Math.round(a.back * 100), n: e.m6re }) }
  }
}
/* —— 电脑队友（和开着自动的玩家）。返回 1 = 正在赶路；2 = 到位了站着打；0 = 没活 —— */
function mech6Duty(G, u) {
  const M = G.m6; if (!M) return 0; const ai = u.ai, late = G.t < (ai.m6r || 0), tank = u === G.tank;
  if (M.still && !late) {      // 伏听：一步都别动（预警的时候先从火里出来，再站住）
    const g = M.still.warn > .5 && M.fire.length && m6InFire(M, u.x, u.y, u.r) ? m6FireOut(G, u) : null; if (g) { dutyHold(u); moveTo(u, g.x, g.y, 4); return 1 }
    dutyHold(u); u.mx = u.my = 0; return 2 }
  const T = M.trail; if (T && !T.go && T.id === u.id) {      // 循迹：被盯的往离大家最远的地方走（隔一会儿重挑一次），一路别穿过人堆
    dutyHold(u); if (!ai.m6flee || G.t >= (ai.m6ft || 0) || len2(ai.m6flee.x - u.x, ai.m6flee.y - u.y) < 20) { ai.m6flee = m6FarSpot(G, u); ai.m6ft = G.t + 1.5 } moveTo(u, ai.m6flee.x, ai.m6flee.y, 6); return 1;
  }
  if (T && T.go) { dutyHold(u); return dutyStand(G, u) }      // 巴蛇沿着路滑的时候：谁都别追它（追上去正好踩在刚砸的那段上），站着、躲开红线
  const S = M.seal; if (S && tank && !late) {      // 镇龙符：坦克站到符的另一边，让它追过来正好踩在符上
    const e = G.byId[S.s]; if (e && e.alive) { dutyHold(u); const dx = S.x - e.x, dy = S.y - e.y, l = len2(dx, dy) || 1, g = { x: S.x + dx / l * (e.r + 26), y: S.y + dy / l * (e.r + 26), r: u.r }; clampB(G, g); if (len2(g.x - u.x, g.y - u.y) > 10) { moveTo(u, g.x, g.y, 6); return 1 } return 2 }
  }
  if (M.fire.length) {
    if (tank) { const e = M.us.find(q => q.alive && q.def.m6.some(o => o.k === 'scorch'));      // 火迹：首领站进火里了，坦克牵着它挪到干净的地方（走到那儿为止）
      if (e && !e.m6egg) { if (!M.go && (m6InFire(M, e.x, e.y, 6) || m6InFire(M, u.x, u.y, u.r))) M.go = m6CleanSpot(G, e);      /* 首领或者坦克自己站在火里都挪 */ const g = M.go; if (g) { if (G.t > g.t || len2(g.x - u.x, g.y - u.y) < 14) M.go = null; else { dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 } } } }
    else if (m6InFire(M, u.x, u.y, u.r)) {      // 站在火里的往火外走（挑最近的、不挨着别的火的地方；治疗往坦克那边挑）。路过不算：站着不动的 0.25 秒、走着的 0.8 秒还在火里才让开；治疗够不着要奶的人时照直穿过去
      ai.m6fire = (ai.m6fire || 0) + TICK; let far = false; if (roleOf(u) === 'heal') for (const p of G.party) if (p.alive && p.hp < p.hpMax * .8 && dist(u, p) > HEAL_RANGE - 20) far = true;
      if ((ai.m6fire > .8 || (ai.m6fire > .25 && !u.moving)) && !far) { const g = m6FireOut(G, u); if (g) { dutyHold(u); moveTo(u, g.x, g.y, 4); return 1 } } }
    else ai.m6fire = 0;
  }
  if (!tank && roleOf(u) !== 'heal' && !late) {      // 翻鳞：输出站到鳞缝那一面（快翻的时候提前过去）
    const e = G.byId[u.target]; if (e && e.alive && e.m6fl && e.combat) { const F = e.m6fl, dir = F.nd !== null && F.t < .9 ? F.nd : F.dir;
      if (!m6FlankOk(e, u, dir)) { const A = CLS[u.cls].auto, mel = A && A.melee, ang = e.face + dir + (mel ? 0 : (ai.slot || 0) * .45), R = mel ? e.r + u.r + 10 : 290, g = { x: e.x + dcos(ang) * R, y: e.y + dsin(ang) * R, r: u.r }; clampB(G, g);
        if (len2(g.x - u.x, g.y - u.y) > 18 && !m6InFire(M, g.x, g.y, u.r)) { moveTo(u, g.x, g.y, 6); return 1 } } }
  }
  return 0;
}
function m6FireOut(G, u) {      // 从火里出来往哪走：一圈圈找最近的、离所有火都有一个身位的地方；治疗偏向坦克，别的偏向首领
  const M = G.m6, B = G.boss, aim = roleOf(u) === 'heal' && G.tank && G.tank.alive ? G.tank : B && B.alive ? B : null, g = { x: 0, y: 0, r: u.r }; let best = null, bs = 1e9;
  for (const R of [50, 100, 160, 230]) { for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.x = u.x + dcos(a) * R; g.y = u.y + dsin(a) * R; clampB(G, g); if (m6InFire(M, g.x, g.y, u.r + 10)) continue;
      const sc = len2(g.x - u.x, g.y - u.y) + (aim ? len2(g.x - aim.x, g.y - aim.y) * .3 : 0); if (sc < bs) { bs = sc; best = { x: g.x, y: g.y } } } if (best) break }
  return best;
}
function m6FarSpot(G, u) {      // 离队友和首领都远、又不贴墙角的地方
  let best = null, bs = -1e9; const B = G.boss, g = { x: 0, y: 0, r: 60 };
  for (let i = 0; i < 16; i++) for (const k of [1, 1.8]) { const a = i * TAU / 16; g.x = u.x + dcos(a) * 160 * k; g.y = u.y + dsin(a) * 160 * k; clampB(G, g);
    let md = 1e9; for (const p of G.party) if (p.alive && p !== u) md = Math.min(md, len2(p.x - g.x, p.y - g.y)); if (B && B.alive) md = Math.min(md, len2(B.x - g.x, B.y - g.y) * 1.2);
    const sc = md - len2(g.x - u.x, g.y - u.y) * .15; if (sc > bs) { bs = sc; best = { x: g.x, y: g.y } } }
  return best;
}
function m6CleanSpot(G, e) {      // 首领该挪到哪：离它 230 码左右、首领落脚的地方和坦克站的地方（再往外 70 码，首领追到跟前正好停在落脚处）都离火远、离队友远
  const M = G.m6, tk = G.tank; let best = null, bs = -1e9; const g = { x: 0, y: 0, r: 110 }, q = { x: 0, y: 0, r: 20 };
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.x = e.x + dcos(a) * 230; g.y = e.y + dsin(a) * 230; clampB(G, g); const dx = g.x - e.x, dy = g.y - e.y, l = len2(dx, dy) || 1; q.x = g.x + dx / l * 70; q.y = g.y + dy / l * 70; clampB(G, q);
    let md = 600; for (const f of M.fire) md = Math.min(md, len2(g.x - f.x, g.y - f.y) - f.r, (len2(q.x - f.x, q.y - f.y) - f.r) * 1.5); let sc = md + (tk ? -len2(q.x - tk.x, q.y - tk.y) * .2 : 0);
    for (const p of G.party) if (p.alive && p !== tk) { const d = len2(g.x - p.x, g.y - p.y); if (d < 200) sc -= (200 - d) * 1.5 }      /* 别把它拖到人跟前（它在那儿站久了要起火） */
    if (sc > bs) { bs = sc; best = { x: q.x, y: q.y, t: G.t + 4 } } }
  return best;
}
/* —— 攻击动作（己的 16_anim.js）：普通的招按名字配；m6 的机制在 45_mech6.js 的 mech6Events 里直接 anStart —— */
if (typeof anSet === 'function') {
  anSet('tg_dashe', { atk: '扑咬', 吞象: '扑咬' });                                  // 巴蛇：探头咬；吞象是张大嘴往前一吞
  anSet('tg_longchi', { atk: '顶角', 螭爪: ['爪击', { claw: 3 }], 龙吟: '咆哮' });   // 龙螭：低头顶角；螭爪三道爪痕；龙吟仰头长吼
  anSet('tg_jiufeng', { atk: '啄', 九首啄: '啄', 落焰: '喷吐' });                   // 九凤：探颈啄；落焰是九个头朝天喷火
  anSet('tg_changshe', { atk: '扑咬' }); anSet('tg_feiyi', { atk: '扑咬' }); anSet('tg_gui', { atk: '扑咬', 缩壳一撞: '甩尾' });
}

/* 23_raid2.js */
/* ================= 首领的机制（三）续：幽都狱第二步（帮手「乙」，2026-12-15） =================
   三个新首领和饕餮的三个阶段。写法跟 20_sim.js「首领的机制（三）」一样，那几处各转一行到这里：
   ydAbil 出招、ydCastDone 读条读完、ydTick 每拍结算、ydDuty 电脑（和开着自动的玩家）该去哪、ydTarget 该打谁、ydKill 有单位倒下、ydStage 进场清状态。状态都在 G.yd 里。
   鼍：沉泥（泥潭里它只挨四成五、回血——主坦把它拖出来）、喷泥（一条线上的人一起分摊）、鼍鼓（小鼍从场边爬向它，路上打死，爬到了它吃掉回血变凶）
   鸓：双首齐啄（主坦身边的人平分——副坦站过去）、焚风（三根御火羽，每根只护四个人）、振翅（全员往外推，撞上封墙要晕）
   颙：大旱（全团一层层焦渴，泉眼每眼四口）、四目（到点还脸朝着它的挨）、自号（到点正在读条的挨）
   饕餮：phase（七成、四成血仰头咆哮，换阶段；ph 写一招在哪几个阶段用）、with（两样一起出）、then（吞噬吸完马上接凶顽）
   随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2。 */
function ydStage(G) { G.yd = { mud: [], sludge: null, drum: null, twin: null, shel: null, flap: null, dr: null, springs: [], gaze: null, scream: null, ph: null, force: 0 }; for (const u of G.party) { u.thirst = 0; u.kb = null } }
function ydReset(G, e) { e.ph3 = 1; e.yda = null; e.mudIn = 0; e.ydEat = 0 }
const ydBusy = G => { const Y = G.yd; return !!Y && !!(Y.sludge || Y.twin || Y.shel || Y.flap || Y.gaze || Y.scream || Y.ph) };
const r3Busy = G => { const R = G.r3; return !!R && !!(R.spread || R.splits.length || R.gather || R.dance || R.quake || R.eat || R.inhale || R.swal) };
/* 跟着上一招一起出（with）、上一招完了马上接（then）：不管「正忙着」 */
function ydForce(G, e, kind) {
  const ab = e.abil.find(x => x.a.k === kind), Y = G.yd; if (!ab || !Y || Y.force) return false;
  Y.force = 1; const r = mobAbil(G, e, ab, G.byId[e.target] || G.player, true); Y.force = 0; return r;
}
function ydAbil(G, e, ab, tg, busy) {
  const Y = G.yd, a = ab.a; if (!Y) return false;
  const go = (act, o) => { e.act = act; e.actT = 0; e.actId = a.k; e.swing = null; ev(G, Object.assign({ k: 'yd' + a.k[0].toUpperCase() + a.k.slice(1), u: e.id, n: a.n }, o || {})); if (a.with) ydForce(G, e, a.with); return true };
  const cast = (id, dur) => { e.wind = dur; e.bc = { id, n: a.n, t: 0, dur, intr: 0, hard: 1, ab: a } };
  switch (a.k) {
    case 'mire': {      // 沉泥：脚下吐一片泥潭（它已经躺在泥里就不吐）
      if (Y.mud.some(m => len2(e.x - m.x, e.y - m.y) < m.r * .8)) return false;
      const mine = Y.mud.filter(m => m.s === e.id); if (mine.length >= a.max) Y.mud.splice(Y.mud.indexOf(mine[0]), 1);
      Y.mud.push({ x: e.x, y: e.y, r: a.r, t: a.life, dur: a.life, s: e.id }); return go('spin', { x: e.x, y: e.y, r: a.r });
    }
    case 'sludge': {    // 喷泥：点一个人（不点坦克，隔一次必点玩家），几秒后泥浆冲向他
      if (busy) return false; const who = pickMarks3(G, e, 1, 'slN'); if (!who.length) return false; const t = who[0];
      Y.sludge = { id: t.id, x: t.x, y: t.y, t: a.t, dur: a.t, w: a.w, tot: a.tot, cap: a.cap, need: a.need, s: e.id, n: a.n }; return go('raise', { t: t.id });
    }
    case 'brood': {     // 鼍鼓：敲几下肚子（全团掉血），小鼍从场边往它身上爬
      if (Y.drum) return false; const F = fightBox(G), n = a.cnt + (e.hp < e.hpMax * a.more ? 1 : 0), far = len2(F.cx - e.x, F.cy - e.y) > 60 ? datan2(F.cy - e.y, F.cx - e.x) : G.rnd() * TAU;      // 从场地离它远的那半边爬出来
      for (let i = 0; i < n; i++) {
        const an = far + (n > 1 ? (i / (n - 1) - .5) * 2.4 : 0) + (G.rnd() - .5) * .3, L = boxReach(F, F.cx, F.cy, an, 34), w = mkMob(G, a.mob, e.lv, F.cx + dcos(an) * L, F.cy + dsin(an) * L, { dmgK: e.pow / lvK(e.lv), sumBy: e.id, face: an + PI });
        clampB(G, w); w.px = w.x; w.py = w.y; w.hx = e.hx; w.hy = e.hy; w.stun = 1.2; w.combat = true; w.combatT = G.t; w.prio = 3; w.broodA = a;
      }
      G.addsT = G.t; Y.drum = { left: a.beats, acc: .5, s: e.id, pct: a.pct }; return go('raise', { cnt: n });
    }
    case 'twin': {      // 双首齐啄：两个头一起啄主坦，主坦身边的人平分
      if (busy) return false; const t = G.byId[e.target]; if (!t || !t.alive || !isTank(G, t) || t.swal > 0 || dist(e, t) - t.r > e.r + 60) return false;
      e.face = datan2(t.y - e.y, t.x - e.x); cast('twin', a.wind); e.bc.tid = t.id; Y.twin = { id: t.id, r: a.r, s: e.id, end: G.t + a.wind }; return go('cleave', { t: t.id });
    }
    case 'shelter': {   // 焚风：先插下几根御火羽，它张翅蓄火，到点扫过全场
      if (busy) return false; const F = fightBox(G), fs = [], a0 = G.rnd() * TAU;
      for (let i = 0; i < a.cnt; i++) { const an = a0 + i * TAU / a.cnt, g = { x: F.cx + dcos(an) * F.r * .56, y: F.cy + dsin(an) * F.r * .56, r: 20 }; clampB(G, g); fs.push({ x: g.x, y: g.y }) }
      Y.shel = { fs, t: a.t, dur: a.t, r: a.r, cap: a.cap, pct: a.pct * e.dmgK, s: e.id, as: null, end: G.t + a.t }; cast('shelter', a.t); return go('cast');
    }
    case 'flap': {      // 振翅：蓄力，然后两翅一扇
      if (busy) return false; cast('flap', a.wind); Y.flap = { s: e.id, push: a.push, end: G.t + a.wind }; return go('raise');
    }
    case 'gaze': {      // 四目：睁开四只眼
      if (busy) return false; cast('gaze', a.wind); Y.gaze = { s: e.id, half: a.half, end: G.t + a.wind }; return go('raise');
    }
    case 'scream': {    // 自号：叫自己的名字
      if (busy) return false; cast('scream', a.cast); Y.scream = { s: e.id, end: G.t + a.cast }; return go('cast');
    }
  }
  return false;
}
/* 往外推：u.kb 一段飞出去的速度，撞上场地边（封墙）就停、掉血、晕 */
function ydPush(G, e, u, push, wall, stun) { const dx = u.x - e.x, dy = u.y - e.y, d = len2(dx, dy) || 1, T = .45; u.kb = { vx: dx / d * push / T, vy: dy / d * push / T, t: T, wall, stun, s: e.id }; u.stun = Math.max(u.stun, T); cancelCast(G, u); u.dash = null }
function ydCastDone(G, e, c) {
  const Y = G.yd, a = c.ab; if (!Y) return;
  switch (c.id) {
    case 'twin': { Y.twin = null; const t = G.byId[c.tid]; if (!t || !t.alive) return; e.act = 'atk'; e.actT = 0; e.actId = 'twin';
      const ins = liveP(G).filter(p => len2(p.x - t.x, p.y - t.y) <= a.r + p.r), amt = a.dmg * e.pow * e.dmgK / Math.max(1, ins.length), tk = ins.filter(p => isTank(G, p)).length;
      ev(G, { k: 'ydTwinHit', u: e.id, t: t.id, n: ins.length, tk, x: t.x, y: t.y, r: a.r }); for (const p of ins) dealDmg(G, e, p, amt, { raw: 1, phys: 1 }); return }
    case 'shelter': { const S = Y.shel; Y.shel = null; if (!S) return; e.act = 'spin'; e.actT = 0; e.actId = 'shelter'; const safe = {};
      for (const f of S.fs) { const ins = liveP(G).filter(p => len2(p.x - f.x, p.y - f.y) <= S.r + p.r).sort((p, q) => len2(p.x - f.x, p.y - f.y) - len2(q.x - f.x, q.y - f.y)); for (let i = 0; i < Math.min(S.cap, ins.length); i++) safe[ins[i].id] = 1 }
      const hit = liveP(G).filter(p => !safe[p.id]); ev(G, { k: 'ydShelterBoom', u: e.id, n: hit.length }); for (const p of hit) { ev(G, { k: 'ydBurn', t: p.id }); raidHit(G, e, p, S.pct) } return }
    case 'flap': { Y.flap = null; e.act = 'spin'; e.actT = 0; e.actId = 'flap'; ev(G, { k: 'ydFlapGo', u: e.id }); for (const p of liveP(G)) ydPush(G, e, p, a.push, a.wall * e.dmgK, a.stun); return }
    case 'gaze': { Y.gaze = null; e.act = 'spin'; e.actT = 0; e.actId = 'gaze'; let n = 0;
      for (const p of liveP(G)) if (Math.abs(angDiff(p.face, datan2(e.y - p.y, e.x - p.x))) < a.half) { n++; ev(G, { k: 'ydGazeHit', t: p.id }); cancelCast(G, p); p.stun = Math.max(p.stun, a.stun); raidHit(G, e, p, a.pct * e.dmgK) }
      ev(G, { k: 'ydGazeEnd', u: e.id, n }); return }
    case 'scream': { Y.scream = null; e.act = 'raise'; e.actT = 0; e.actId = 'scream'; let n = 0;
      for (const p of liveP(G)) if (p.cast) { n++; ev(G, { k: 'ydScreamHit', t: p.id }); cancelCast(G, p); p.stun = Math.max(p.stun, a.stun); raidHit(G, e, p, a.pct * e.dmgK) }
      ev(G, { k: 'ydScreamEnd', u: e.id, n }); return }
    case 'phase': { Y.ph = null; e.ph3 = (e.ph3 || 1) + 1; e.act = 'spin'; e.actT = 0; e.actId = 'phase';
      for (const ab of e.abil) if (ab.a.ph && ab.a.ph.indexOf(e.ph3) >= 0) ab.t = ab.a.first;
      for (const p of liveP(G)) { raidHit(G, e, p, a.pct * e.dmgK); ydPush(G, e, p, a.push, 0, 0) }
      ev(G, { k: 'ydPhaseOn', u: e.id, ph: e.ph3, n: a.n[e.ph3 - 2] }); return }
  }
}
/* 小鼍：不打人，一直往大鼍那儿爬；爬到了被吃掉——它回血、更凶 */
function broodAI(G, e, dt) {
  if (e.stun > 0) return; const b = G.byId[e.sumBy]; if (!b || !b.alive) { kill(G, e, null); return }
  const dx = b.x - e.x, dy = b.y - e.y, d = len2(dx, dy) || 1; e.face = datan2(dy, dx);
  if (d <= b.r + e.r + 10) { const a = e.broodA; kill(G, e, null); b.hp = Math.min(b.hpMax, b.hp + b.hpMax * a.eat); b.dmgK *= 1 + a.buff; b.ydEat = (b.ydEat || 0) + 1; b.act = 'atk'; b.actT = 0; b.actId = 'eat'; ev(G, { k: 'ydEat', u: b.id, n: b.ydEat, x: e.x, y: e.y }); return }
  if (!hasBuff(e, 'root')) { e.mx = dx / d; e.my = dy / d }
}
/* 泉眼冒在哪：场地里离它、离别的泉眼都远一点 */
function springSpots(G, e, n, r) {
  const F = fightBox(G), out = [];
  for (let k = 0; k < 40 && out.length < n; k++) { const an = G.rnd() * TAU, d = (F.r || F.hw) * (.2 + .62 * G.rnd()), x = F.cx + dcos(an) * d, y = F.cy + dsin(an) * d;
    if (len2(x - e.x, y - e.y) < e.r + r + 90 || out.some(s => len2(s.x - x, s.y - y) < 170) || !inBox(F, x, y, r + 30)) continue; out.push({ x, y }) }
  return out;
}
function ydTick(G, dt) {
  const Y = G.yd; if (!Y) return;
  for (const e of G.units) if (e.team === 1 && e.alive && e.kind === 'boss' && e.combat) {
    if (!e.yda) { e.yda = {}; for (const a of e.def.abil || []) e.yda[a.k] = a; if (!e.ph3) e.ph3 = 1 }
    const A = e.yda;
    if (A.mire) { const inM = Y.mud.some(m => m.s === e.id && len2(e.x - m.x, e.y - m.y) <= m.r); if (inM !== !!e.mudIn) ev(G, { k: inM ? 'ydMudIn' : 'ydMudOut', u: e.id }); e.mudIn = inM ? 1 : 0; e.guardK = inM ? A.mire.guard : 0; if (inM) e.hp = Math.min(e.hpMax, e.hp + e.hpMax * A.mire.regen * dt) }
    if (A.drought && !Y.dr) Y.dr = { s: e.id, a: A.drought, acc: 0, sec: 0, wave: A.drought.w1 };
    const Ph = A.phase; if (Ph && e.ph3 <= Ph.at.length && e.hp <= e.hpMax * Ph.at[e.ph3 - 1] && !e.bc && !Y.ph && !ydBusy(G) && !r3Busy(G) && !e.fly) {      // 换阶段：等手上的机制都完了再吼
      e.wind = Ph.cast; e.bc = { id: 'phase', n: Ph.n[e.ph3 - 1], t: 0, dur: Ph.cast, intr: 0, hard: 1, ab: Ph }; e.swing = null; e.act = 'raise'; e.actT = 0; e.actId = 'phase'; Y.ph = { s: e.id, end: G.t + Ph.cast }; ev(G, { k: 'ydPhase', u: e.id, ph: e.ph3 + 1, n: Ph.n[e.ph3 - 1] });
    }
  }
  // 泥潭：到点干掉；人走在泥里慢
  for (let i = Y.mud.length - 1; i >= 0; i--) { const m = Y.mud[i], s = G.byId[m.s]; if ((m.t -= dt) <= 0 || !s || !s.alive) Y.mud.splice(i, 1) }
  if (Y.mud.length) for (const u of G.party) if (u.alive && Y.mud.some(m => len2(u.x - m.x, u.y - m.y) <= m.r)) addBuff(u, 'slow', .2);
  // 喷泥：到点从它嘴里冲向被点的人，冲到场边；线上的人一起分摊
  const S = Y.sludge; if (S) { const src = G.byId[S.s], t = G.byId[S.id]; if (t && t.alive) { S.x = t.x; S.y = t.y }
    if (!src || !src.alive) Y.sludge = null;
    else if ((S.t -= dt) <= 0) { Y.sludge = null; const an = datan2(S.y - src.y, S.x - src.x), L = boxReach(fightBox(G), src.x, src.y, an, 8), c = dcos(an), s = dsin(an);
      const ins = liveP(G).filter(p => { const dx = p.x - src.x, dy = p.y - src.y, al = dx * c + dy * s; return al >= 0 && al <= L + p.r && Math.abs(-dx * s + dy * c) <= S.w / 2 + p.r });
      src.act = 'shoot'; src.actT = 0; src.actId = 'sludge'; src.face = an; ev(G, { k: 'ydSludgeBoom', u: src.id, n: ins.length, need: S.need, x: src.x, y: src.y, a: an, len: L, w: S.w });
      for (const p of ins) raidHit(G, src, p, Math.min(S.cap, S.tot / ins.length) * src.dmgK) } }
  // 鼍鼓：一下一下敲
  const D = Y.drum; if (D) { const src = G.byId[D.s]; if (!src || !src.alive) Y.drum = null; else if ((D.acc -= dt) <= 0) { D.acc = 1; D.left--; src.act = 'atk'; src.actT = 0; src.actId = 'drum'; ev(G, { k: 'ydBeat', u: src.id, x: src.x, y: src.y }); for (const p of liveP(G)) raidHit(G, src, p, D.pct * src.dmgK); if (D.left <= 0) Y.drum = null } }
  // 焚风：开始时给电脑分好去哪根羽毛；倒数
  if (Y.shel) { Y.shel.t = Math.max(0, Y.shel.end - G.t); if (!Y.shel.as) shelAssign(G, Y.shel) }
  // 被扇飞的人
  for (const u of G.party) if (u.kb) { const k = u.kb;
    if (!u.alive) { u.kb = null; continue }
    const x1 = u.x + k.vx * dt, y1 = u.y + k.vy * dt; u.x = x1; u.y = y1; clampB(G, u); k.t -= dt;
    if (len2(u.x - x1, u.y - y1) > 3) { u.kb = null; if (k.wall > 0) { const src = G.byId[k.s]; u.stun = Math.max(u.stun, k.stun); ev(G, { k: 'ydWall', t: u.id, x: u.x, y: u.y }); raidHit(G, src || null, u, k.wall) } }
    else if (k.t <= 0) u.kb = null }
  // 大旱：一层层焦渴；泉眼
  const Dr = Y.dr; if (Dr) { const src = G.byId[Dr.s], a = Dr.a;
    if (!src || !src.alive || !src.combat) { Y.dr = null; Y.springs.length = 0; for (const u of G.party) u.thirst = 0 }
    else {
      if ((Dr.acc += dt) >= a.gap) { Dr.acc -= a.gap; let mx = 0; for (const u of liveP(G)) { u.thirst = (u.thirst || 0) + 1; mx = Math.max(mx, u.thirst) } ev(G, { k: 'ydThirst', n: mx }) }
      if ((Dr.sec += dt) >= 1) { Dr.sec -= 1; for (const u of liveP(G)) if (u.thirst > 0) raidHit(G, src, u, a.pct * u.thirst * src.dmgK) }
      if ((Dr.wave -= dt) <= 0) { Dr.wave = a.wave; for (const g of springSpots(G, src, a.cnt, a.r)) Y.springs.push({ x: g.x, y: g.y, r: a.r, sips: a.sips, max: a.sips, t: a.life, dur: a.life, res: {} }); ev(G, { k: 'ydSprings', n: Y.springs.length }) }
    } }
  for (let i = Y.springs.length - 1; i >= 0; i--) { const s = Y.springs[i];
    for (const u of liveP(G)) if (u.thirst > 0 && s.sips > 0 && len2(u.x - s.x, u.y - s.y) <= s.r + u.r * .5) { ev(G, { k: 'ydDrink', t: u.id, n: u.thirst, x: s.x, y: s.y }); u.thirst = 0; s.sips--; delete s.res[u.id] }
    if ((s.t -= dt) <= 0 || s.sips <= 0) { Y.springs.splice(i, 1); ev(G, { k: 'ydSpringGone', x: s.x, y: s.y, left: s.sips }) } }
}
/* 焚风：每根羽毛分几个人（最多 cap 个）。手动的玩家多半去离他最近的那根，先给他留一个位 */
function shelAssign(G, S) {
  S.as = {}; const cnt = S.fs.map(() => 0), P = G.player, man = !G.auto && P.alive ? P : null, d2 = (f, p) => len2(f.x - p.x, f.y - p.y);
  if (man) { let bi = 0; S.fs.forEach((f, i) => { if (d2(f, P) < d2(S.fs[bi], P)) bi = i }); cnt[bi]++ }
  for (const p of liveP(G)) { if (p === man) continue; let bi = 0, bv = 1e9; S.fs.forEach((f, i) => { if (cnt[i] >= S.cap) return; const v = d2(f, p) + cnt[i] * 70; if (v < bv) { bv = v; bi = i } }); S.as[p.id] = bi; cnt[bi]++ }
}
/* 拖出泥潭：场地里找一个离所有泥潭都够远（首领跟过来也踩不着泥）的点，挑离坦克最近的 */
function mudSpot(G, B, u) {
  const Y = G.yd, F = fightBox(G), R0 = F.r || Math.min(F.hw, F.hh); let best = null, bd = 1e9;
  for (const rr of [0, .33, .6, .82]) for (let i = 0; i < (rr ? 12 : 1); i++) { const an = i * TAU / 12 + rr * 2, x = F.cx + dcos(an) * R0 * rr, y = F.cy + dsin(an) * R0 * rr;
    if (!inBox(F, x, y, u.r + 30)) continue; if (Y.mud.some(m => len2(x - m.x, y - m.y) < m.r + B.r * 2 + 50)) continue; const d = len2(x - u.x, y - u.y); if (d < bd) { bd = d; best = { x, y } } }
  return best;
}
function ydDuty(G, u) {
  const Y = G.yd; if (!Y) return 0; const B = G.boss, F = fightBox(G), tank = isTank(G, u);
  if (u.kb) return 1;
  // 振翅：往它身边靠，让「被推出去 push 码」以后还在场地里
  if (Y.flap) { const b = G.byId[Y.flap.s]; if (b && b.alive) {
    const dx = u.x - b.x, dy = u.y - b.y, d = len2(dx, dy) || 1, an = datan2(dy, dx), room = boxReach(F, b.x, b.y, an, u.r + 26) - Y.flap.push;
    if (d > room) { dutyHold(u); const want = Math.max(b.r + u.r + 6, room - 20); if (room < b.r + u.r + 6) { const ca = datan2(F.cy - b.y, F.cx - b.x); moveTo(u, b.x + dcos(ca) * (b.r + u.r + 10), b.y + dsin(ca) * (b.r + u.r + 10), 6) } else moveTo(u, b.x + dx / d * want, b.y + dy / d * want, 6); return 1 }
    return dutyStand(G, u) } }
  // 四目：最后一秒多往外走（脸就背过去了）
  if (Y.gaze) { const b = G.byId[Y.gaze.s]; if (b && b.alive && Y.gaze.end - G.t < 1.15) { const dx = u.x - b.x, dy = u.y - b.y, d = len2(dx, dy) || 1; dutyHold(u); u.mx = dx / d; u.my = dy / d; return 1 } }
  // 自号：最后一秒停手（不读条，瞬发的照放）
  if (Y.scream && Y.scream.end - G.t < 1.0) { u.mx = u.my = 0; dutyHold(u); return 1 }
  // 焚风：去分给自己的那根羽毛
  const Sh = Y.shel; if (Sh && Sh.as) { const i = Sh.as[u.id]; if (i !== undefined) { const f = Sh.fs[i], an = (u.id % 4) * PI / 2 + .4, g = { x: f.x + dcos(an) * 20, y: f.y + dsin(an) * 14, r: u.r }; dutyHold(u); if (len2(g.x - u.x, g.y - u.y) > 12) { moveTo(u, g.x, g.y, 6); return 1 } return 2 } }
  // 双首齐啄：副坦贴着主坦站；别的人离开主坦身边
  const Tw = Y.twin; if (Tw) { const t = G.byId[Tw.id]; if (t && t.alive && u !== t) {
    if (tank) { dutyHold(u); const b = G.byId[Tw.s], an = b ? datan2(t.y - b.y, t.x - b.x) + 1.2 : 0, g = { x: t.x + dcos(an) * (t.r + u.r + 4), y: t.y + dsin(an) * (t.r + u.r + 4), r: u.r }; clampB(G, g); if (len2(g.x - u.x, g.y - u.y) > 10) { moveTo(u, g.x, g.y, 4); return 1 } return 2 }
    const dx = u.x - t.x, dy = u.y - t.y, d = len2(dx, dy) || 1; if (d < Tw.r + u.r + 16) { dutyHold(u); u.mx = dx / d; u.my = dy / d; return 1 } } }
  // 喷泥：被点的人站到首领背后（线不扫主坦）；其余的人（主坦除外）沿着线排开
  const Sl = Y.sludge; if (Sl) { const b = G.byId[Sl.s], t = G.byId[Sl.id]; if (b && b.alive && t && t.alive && u !== G.tank) {
    dutyHold(u);
    if (u === t) { const tk = G.tank && G.tank.alive ? G.tank : null, an = tk ? datan2(b.y - tk.y, b.x - tk.x) + .5 : PI / 2, g = { x: b.x + dcos(an) * 250, y: b.y + dsin(an) * 250, r: u.r }; clampB(G, g); if (len2(g.x - u.x, g.y - u.y) > 14) { moveTo(u, g.x, g.y, 8); return 1 } return dutyStand(G, u) }
    const ps = G.party.filter(p => p.alive && p !== G.tank && p !== t), i = Math.max(0, ps.indexOf(u)), dx = t.x - b.x, dy = t.y - b.y, L = len2(dx, dy) || 1, f = (b.r + 26) / L + (.92 - (b.r + 26) / L) * (ps.length > 1 ? i / (ps.length - 1) : .5), side = (i % 2 ? 1 : -1) * 10;
    const g = { x: b.x + dx * f - dy / L * side, y: b.y + dy * f + dx / L * side, r: u.r }; if (len2(g.x - u.x, g.y - u.y) > 12) { moveTo(u, g.x, g.y, 6); return 1 } return dutyStand(G, u) } }
  // 主坦：它躺在泥里就把它拖出来；会振翅的首领尽量拉在场地中间
  if (u === G.tank && B && B.alive && B.combat && !B.fly && B.target === u.id) {
    if (B.mudIn) { const ai = u.ai; if (!ai.mudG || Y.mud.some(m => len2(ai.mudG.x - m.x, ai.mudG.y - m.y) < m.r + B.r * 2 + 40)) ai.mudG = mudSpot(G, B, u); const g = ai.mudG; if (g) { dutyHold(u); if (len2(g.x - u.x, g.y - u.y) > 16) { moveTo(u, g.x, g.y, 8); return 1 } } }
    else u.ai.mudG = null;
    if (B.yda && B.yda.flap && !B.bc && len2(B.x - F.cx, B.y - F.cy) > 150) { moveTo(u, F.cx + (u.x - B.x) * .3, F.cy + (u.y - B.y) * .3, 30); return 1 }
  }
  // 大旱：焦渴到三层（泉眼快干了两层也去）就去喝一口：先在泉眼上记个名，免得五个人挤一眼
  if (Y.springs.length && (u.thirst || 0) >= 2) { let mine = Y.springs.find(s => s.res[u.id]);
    if (!mine && (u.thirst >= 3 || Y.springs.some(s => s.t < 5))) { let bd = 1e9; for (const s of Y.springs) { const n = Object.keys(s.res).length; if (s.sips - n <= 0) continue; const d = len2(s.x - u.x, s.y - u.y); if (d < bd) { bd = d; mine = s } } if (mine) mine.res[u.id] = 1 }
    if (mine) { dutyHold(u); moveTo(u, mine.x, mine.y, 4); return 1 } }
  return 0;
}
/* 该打谁：小鼍爬着的时候，输出分头去打（按「还要几秒爬到」排，快死的那只算更急），几个输出轮流分到前几只；手上打着的别轻易换 */
function ydTarget(G, u, tg, foes) {
  if (isTank(G, u) || roleOf(u) === 'heal') return null; const ys = [];
  for (const f of foes) if (f.def.brood) { const b = G.byId[f.sumBy]; ys.push({ f, v: (b ? dist(f, b) - b.r : 0) / (f.spd || 60) + 3 * f.hp / f.hpMax }) }
  if (!ys.length) return null; ys.sort((p, q) => p.v - q.v);
  const cur = G.byId[u.target]; if (cur && cur.alive && cur.def && cur.def.brood && ys.findIndex(y => y.f === cur) <= 1) return cur;
  const dps = G.party.filter(p => p.alive && !isTank(G, p) && roleOf(p) !== 'heal'), i = Math.max(0, dps.indexOf(u));
  return ys[i % Math.min(ys.length, 2)].f;
}
function ydKill(G, u, src) {
  const Y = G.yd; if (!Y) return;
  if (u.kind === 'boss') { for (const k of ['sludge', 'drum', 'twin', 'shel', 'flap', 'gaze', 'scream', 'ph']) if (Y[k] && Y[k].s === u.id) Y[k] = null; Y.mud = Y.mud.filter(m => m.s !== u.id); if (Y.dr && Y.dr.s === u.id) { Y.dr = null; Y.springs.length = 0; for (const p of G.party) p.thirst = 0 } }
  if (u.team === 0) { u.kb = null; u.thirst = 0 }
}

/* 23_mech7.js */
/* ---------- 首领的机制（七）：第二个十人团本「天倾墟」（帮手「寅」） ----------
   一个团本是一条教学曲线：前两个首领各教两样，第三个教「先砍头、封断颈」，第四个（议会战）把前面学的叠在一起，再加「拉开」和「击杀顺序」。
     抵角 gore     ：它盯着离它最远的那个人，到点冲过去——最远的挨重的（坦克扛得住，别人扛不住），冲的路上的人也挨一下。派副坦跑到最远处去接，别人别比他远、别站在中间。
                   still：不冲过去，只是一股水（潮祝的逆潮）
     撼林 lanes    ：场边几棵大树（几股腥雨）朝场子里倒下来——看地上的倒影躲开（用内核的直线范围，电脑自己会躲）
     坠海 collapse ：血量到线，场地四块里塌一块（预警 5 秒）——塌了的那块是海，站不上去；正中一小块永远不塌
     羽缚 tether   ：两个人连上一根线：near（金线「比翼」/ 沉锁）要靠到一起，far（青线「分飞」）要离远；没做到两人各挨一下、晕一下
     九首 heads    ：相柳身边长着几个头（单独的怪）；头越多它挨的伤害越少、齐啸越疼。砍掉一个头留一截断颈：有人站上去封住，不封过一会儿长出两个
     九首齐啸 chorus：读条，全团掉「头数 × 几成」的血
     议会 council  ：沉渊三祝——另两个祝开打时跟着上；两个祝靠得近就「同源」（减伤、回血）；死了一个，它的咒交给一个接班的、剩下的更凶（承咒）；沉祝先倒了就沉进水里等另两个
     熔核 pyre + 炎吐 breath（祝融）：地上冒熔核，到点炸全团；只有它冲着坦克喷的火能烧掉熔核——坦克把它的脸转向熔核
     焚心 kindle   ：几个人身上起火，越烧越疼；治疗把他们奶到九成五以上才灭，拖太久就炸（治疗检查）
     铁甲 armor + 弩车（叛将）：披上铁甲只挨一成；场边的弩车站上去一会儿射一箭——铁甲碎、晕住、露破绽（开机关）
     斩将 duel     ：把一个人拉进圈里单挑，圈外的人进不去，亲卫冲出来（坦克接）；圈里的人死了它更凶
     五兵 stance   ：蚩尤矛、斧、钺轮着用——矛刺穿坦克身后一条线、斧劈前面大半圈、钺斩血最少的人
     大雾 fog      ：满场大雾，只有指南车那一圈亮的地方不掉血；车绕着场子走，大家跟着走（坦克把首领也带进来）
     触柱 ram + 天倾 tilt（共工）：它冲一根残柱，副坦挡在柱前接住；柱子断了天往西北倾一截——所有人往西北滑，西北边是洪水
     phase / ramp  ：共工三个阶段（七成、四成血仰天长啸换阶段，ph 写一招在哪几个阶段用）；三阶段洪荒——全团掉血一次比一次疼
     小怪的小样    ：gore / lanes / tether / kindle 照用（数小一点）；regrow（死了留一张蜕，没人踩就再爬出来）、bond（两只游在一起互相护着、回血）、inherit（死一个剩下的更凶）
   挂进旧流程的都是单独一行：mechTick 开头（mech7Tick）、mechDuty（mech7Duty）、botAI 挑目标（mech7Target）、mobReset（mech7Reset）、kill（mech7Down）、dealDmg（m7k：相柳的头护着身子、同源减伤），
   都先看 G.m7 / tg.m7k，别的副本碰都不碰。
   团本里电脑队友的装备跟玩家一个档次（m7Gear：按玩家身上看得见的六件的平均装等放大、缩小电脑的强度和血量），这样「要幽都狱的紫装」对整队都算数。
   内核的规矩照旧：随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2；别的副本 G.m7 是 null，这里一个随机数都不取。 */
const m7K = e => e.kind === 'boss' ? e.dmgK : 1;      // 机制伤害跟着首领的狂暴、承咒涨；小怪的不乘地图的 dmgK（不然小样也秒人）
const m7Big = M => !!(M.gore || M.chorus || M.sink || M.ram || M.roar);
/* —— 玩家的装等：身上看得见的六件（头、胸、手、腿、脚、武器）的平均，空着的算 0 —— */
function m7Il(G) { const eq = G.player && G.player.gear && G.player.gear.eq; if (!eq) return G.dg.gearIl; let s = 0; for (const k of ['weapon', 'head', 'chest', 'hands', 'legs', 'feet']) { const it = ITEM[eq[k]]; if (it) s += it.il } return s / 6 }
/* —— 电脑队友跟着玩家的装备档次：比 gearIl 每高一点强度多 3.9%、血量多 2.3%（一身幽都狱紫装比一身蓝装大约就差这么多）；中途换进来的人也补上 —— */
function m7Gear(G) {
  const M = G.m7, D = G.dg, il = clamp(M.il, D.gearIl - 8, D.gearIl + 12), kp = 1 + (il - D.gearIl) * .039, kh = 1 + (il - D.gearIl) * .023;
  for (const u of G.party) if (u !== G.player && u.m7g !== u.pow) { u.pow *= kp; const f = u.hpMax > 0 ? u.hp / u.hpMax : 1; u.hpMax = Math.round(u.hpMax * kh); u.hp = Math.round(u.hpMax * f); u.m7g = u.pow }
}
function m7Init(G) {
  const M = G.m7 = { us: [], gore: null, chorus: null, sink: null, sea: [], teth: [], stumps: [], cores: [], breath: [], balls: [], duel: null, fog: null, pillars: [], ram: null, roar: null, tilt: 0, tiltS: 0, il: m7Il(G) };
  ev(G, { k: 'm7gear', il: Math.round(M.il) });      // 进门告诉玩家：队友的装备跟着你
  m7Scan(G);
  for (const e of M.us) { const c = e.def.m7.find(a => a.k === 'council'); if (c && e.alive) m7Sibs(G, e, c) }      // 沉渊三祝：另两个祝先站到场地里
}
/* 新冒出来的怪（相柳的头、三祝、从蜕里爬出来的化蛇）也排进来 */
function m7Scan(G) { const M = G.m7; for (const e of G.units) if (e.team === 1 && e.def && e.def.m7 && !e.m7t && e.alive) { e.m7t = e.def.m7.filter(a => a.cd).map(a => ({ a, t: a.first || 0 })); M.us.push(e) } }
function m7Gone(e) { e.m7dd = 1; e.alive = false; e.hp = 0; e.combat = false; e.bc = null; e.swing = null; e.x = e.px = e.hx = 1e6; e.y = e.py = e.hy = 1e6 }      // 悄悄撤掉（团灭重来时换新的），不算打死
/* —— 三祝：另两个祝。挂在沉祝身上（sumBy），一起进结界、一起开打 —— */
function m7Sibs(G, e, c) {
  const A = e.arena; if (!A) return; e.m7c = { c, sibs: [] };
  for (const [m, fx, fy] of c.sib) { const s = mkMob(G, m, e.lv, A.x + fx * A.r, A.y + fy * A.r, { sumBy: e.id, pack: e.pack }); s.arena = A; s.aggro = 120; s.m7main = e.id; e.m7c.sibs.push(s.id) }
  m7Scan(G);
}
const m7Council = (G, e) => e.m7c ? [e].concat(e.m7c.sibs.map(id => G.byId[id]).filter(Boolean)) : null;
const m7Live = u => u && u.alive && !u.m7down;
function mech7Reset(G, e) {      // 脱战（多半是团灭）：机制全清，招从头倒数；三祝换一套新的、相柳的头缩回去
  const M = G.m7; if (!M) return;
  if (e.m7main || (e.sumBy && e.def === MOB.tq_shou)) { e.m7dd = 1; return }      // 跟班先别管：沉祝、相柳那边一起换
  if (!e.def.m7) return;      // 没有 m7 的怪（寒羽鴖、叛军弩手、亲卫……）没东西要清——不加这一行，团灭时这些怪一回家就报错
  if (M.gore && M.gore.s === e.id) M.gore = null; if (M.chorus && M.chorus.s === e.id) M.chorus = null; if (M.sink && M.sink.s === e.id) M.sink = null; if (e.def.m7.some(a => a.k === 'collapse')) { M.sea.length = 0; e.m7ci = 0 }
  M.teth = M.teth.filter(T => T.s !== e.id); M.stumps = M.stumps.filter(S => S.s !== e.id);
  if (e.m7t) e.m7t = e.def.m7.filter(a => a.cd).map(a => ({ a, t: a.first || 0 }));
  M.cores = M.cores.filter(q => q.s !== e.id); M.breath = M.breath.filter(q => q.s !== e.id); if (M.duel && M.duel.s === e.id) M.duel = null; if (M.fog && M.fog.s === e.id) M.fog = null; if (M.ram && M.ram.s === e.id) M.ram = null; if (M.roar && M.roar.s === e.id) M.roar = null;
  if (e.kind === 'boss') for (const p of G.party) p.m7kin = null;
  if (e.def.m7.some(a => a.k === 'armor')) { M.balls.length = 0; e.m7arm = null; e.m7k = 0 }
  if (e.def.m7.some(a => a.k === 'ram')) { M.pillars.length = 0; M.tilt = 0; M.tiltS = 0 } e.m7st = null; e.m7ph = 1; e.m7rp = 0; e.m7rn = 0;
  if (e.m7h) { for (const s of e.m7h.slots) { const h = G.byId[s.id]; if (h && h.alive) m7Gone(h) } e.m7h = null; e.m7k = 0 }
  if (e.m7c) { for (const id of e.m7c.sibs) { const s = G.byId[id]; if (s && !s.m7dd) m7Gone(s); else if (s) { s.x = s.px = s.hx = 1e6; s.y = s.py = s.hy = 1e6 } } e.down = 0; e.m7down = 0; e.def = MOB[e.mob]; e.m7k = 0; e.m7link = 0; m7Sibs(G, e, e.m7c.c) }
}
/* —— 三祝里沉祝先倒了：沉进水里（打不着、不动），等另两个也倒了才真死；它的咒交给剩下的（挂在 kill 里，返回 true 就先不死） —— */
function mech7Down(G, e) {
  if (!e.m7c || e.m7down || e.reset) return false; const L = m7Council(G, e).filter(u => u !== e && m7Live(u)); if (!L.length) return false;
  e.hp = 1; e.down = 1e9; e.m7down = 1; e.stun = 1e9; e.bc = null; e.swing = null; e.act = 'stag'; e.actT = 0; e.m7k = 0; e.m7link = 0;
  e.def = Object.assign({}, e.def, { art: e.def.art.slice(0, 3).concat(['opacity(.35) saturate(.3) brightness(.8)']) });
  for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1);
  m7Inherit(G, e, L); if (G.boss === e) G.boss = L[0]; ev(G, { k: 'm7down', u: e.id }); return true;
}
/* 承咒：死（或沉下去）的那个的咒交给一个接班的（沉祝还站着就是沉祝，不然是剩下的那个），剩下的都更凶。最后站着的那个身上三样咒都有 */
function m7Inherit(G, d, L) {
  const c = G.byId[d.m7main] ? G.byId[d.m7main].m7c.c : d.m7c && d.m7c.c, heir = L.find(u => u.m7c) || L[0], add = (d.m7t || []).map(s => s.a).filter(a => a.k !== 'council');
  for (const a of add) if (!heir.m7t.some(s => s.a === a)) heir.m7t.push({ a, t: 8 + G.rnd() * 6 });
  for (const u of L) u.dmgK *= c ? c.inh : 1.25;
  ev(G, { k: 'm7inherit', u: d.id, to: heir.id, all: L.map(u => u.id), n: add.map(a => a.n).join('、') });
}
function mech7Tick(G, dt) {
  if (!G.m7) m7Init(G); const M = G.m7; if (G.state !== 'play') return;
  m7Gear(G);
  for (const e of M.us) {
    if (!e.alive) { if (!e.m7dd) m7Died(G, e); continue }
    if (e.m7c && e.combat && !e.reset) m7Bond(G, m7Council(G, e).filter(m7Live), e.m7c.c, 1);      // 沉祝沉下去了也照样算另两个
    if (!e.combat || e.reset || e.m7down) continue;
    if (e.enr && e.kind === 'boss') { e.m7enr = (e.m7enr || 0) + dt; if (e.m7enr >= 1.5) { e.m7enr -= 1.5; ev(G, { k: 'm7enrage', u: e.id }); for (const p of G.party) if (p.alive && !(p.swal > 0)) { dealDmg(G, e, p, p.hpMax * .3, { raw: 1 }); if (G.state !== 'play') return } } }      // 狂暴以后：每 1.5 秒全团掉三成——几秒内打不死就是团灭（装备够不够在这儿见分晓）
    const ram = e.def.m7.find(a => a.k === 'rampage'), fast = ram && e.hp < e.hpMax * ram.at ? ram.cdK : 1;
    const ph = e.m7ph || 1, inPh = a => !a.ph || a.ph.indexOf(ph) >= 0;
    for (const s of e.m7t) if (inPh(s.a)) s.t -= dt / fast;
    m7Passive(G, e, dt, inPh); if (G.state !== 'play') return;
    const hd = e.def.m7.find(a => a.k === 'heads'); if (hd) m7Heads(G, e, hd, dt);
    const cl = e.def.m7.find(a => a.k === 'collapse'); if (cl && !M.sink && (e.m7ci || 0) < cl.at.length && e.hp < e.hpMax * cl.at[e.m7ci || 0]) { e.m7ci = (e.m7ci || 0) + 1; m7Sink(G, e, cl) }
    if (e.stun > 0 || e.bc || e.swing || e.lock > 0) continue;
    for (const s of e.m7t) if (s.t <= 0 && inPh(s.a) && m7Fire(G, e, s.a)) { s.t = s.a.cd + G.rnd() * 2; e.lock = 1; break }
  }
  { const packs = {}; for (const e of M.us) { if (!e.alive || !e.combat) continue; const b = e.def.m7.find(a => a.k === 'bond'); if (b) (packs[e.pack] || (packs[e.pack] = { b, L: [] })).L.push(e) } for (const k in packs) m7Bond(G, packs[k].L, packs[k].b, 0) }
  m7Gore(G, dt); m7SinkTick(G, dt); m7Teth(G, dt); m7Chorus(G, dt); m7Stumps(G, dt); m7Fire2(G, dt); if (G.state !== 'play') return; m7Moves(G, dt);
}
/* 一只带 m7 的怪倒了：相柳的头留断颈、化蛇留蜕、祝从和三祝承咒 */
function m7Died(G, e) {
  e.m7dd = 1; const M = G.m7;
  const rg = e.def.m7.find(a => a.k === 'regrow'); if (rg) { M.stumps.push({ s: 0, mob: e.mob, lv: e.lv, pack: e.pack, x: e.x, y: e.y, t: rg.t, dur: rg.t, need: rg.seal, p: 0, r: rg.r, back: rg.back, by: 0, kind: 'slough', pk: e.pk, pkOff: e.pkOff }); ev(G, { k: 'm7slough', x: e.x, y: e.y }) }
  if (e.def.m7.some(a => a.k === 'inherit')) { const L = M.us.filter(u => u !== e && u.alive && u.pack === e.pack && u.def.m7.some(a => a.k === 'inherit')); for (const u of L) u.dmgK *= e.def.m7.find(a => a.k === 'inherit').dmg; if (L.length) ev(G, { k: 'm7inheritS', u: e.id, to: L.map(u => u.id) }) }
  const main = e.m7main ? G.byId[e.m7main] : null;
  if (main && main.m7c) { const L = m7Council(G, main).filter(u => u !== e && m7Live(u)); if (L.length) { m7Inherit(G, e, L); if (G.boss === e || !m7Live(G.boss)) G.boss = L[0] }
    else if (main.alive && main.m7down) { main.down = 0; main.m7down = 0; main.stun = 0; main.def = MOB[main.mob]; G.boss = main; kill(G, main, null) } }      // 最后一个也倒了：沉在水里的沉祝跟着真死
}
/* —— 出招。返回 true = 出了；false = 这会儿不合适（别的大机制正在走），下一拍再问 —— */
function m7Fire(G, e, a) {
  const M = G.m7, go = (act, id) => { e.act = act; e.actT = 0; e.actId = id; e.swing = null };
  switch (a.k) {
    case 'gore': {      // 抵角 / 逆潮：盯着离它最远的人；派一个没在拉它的坦克去当「最远的那个」
      if (m7Big(M)) return false; const t = m7Far(G, e, a); if (!t) return false; let c = null, cd = -1;
      if (G.tanks) for (const q of G.tanks) if (q.alive && q.id !== e.target && !(q.swal > 0)) { const d = dist(q, e); if (d > cd) { cd = d; c = q } }
      M.gore = { s: e.id, id: t.id, c: c ? c.id : 0, warn: a.warn, dur: a.warn, a, x0: e.x, y0: e.y, tx: t.x, ty: t.y, go: null };
      e.bc = { id: 'm7gore', n: a.n, t: 0, dur: a.warn + (a.still ? .15 : .7), intr: 0, hard: 1 }; go('cast', 'm7gore');
      ev(G, { k: 'm7gore', u: e.id, c: c ? c.id : 0, n: a.n, warn: a.warn, boss: e.kind === 'boss' ? 1 : 0, still: a.still ? 1 : 0 }); return true;
    }
    case 'lanes': {     // 撼林 / 掷木 / 腥雨：从场边（小怪是身边一圈）朝里倒下几条直线范围
      if (m7Big(M)) return false; const F = fightBox(G), cx = F.r ? F.cx : e.x, cy = F.r ? F.cy : e.y, R0 = F.r ? F.r : a.r, base = G.rnd() * TAU;
      for (let i = 0; i < a.cnt; i++) { const an = base + i * TAU / a.cnt + (G.rnd() - .5) * .5, dir = an + PI + (G.rnd() - .5) * .7;
        addZone(G, { kind: 'line', x: cx + dcos(an) * R0, y: cy + dsin(an) * R0, a: dir, len: R0 * 1.25, w: a.w, t: a.warn, dmg: a.dmg * e.pow * m7K(e), stun: a.stun || 0, s: e.id, n: a.n, m7: 1 }) }
      e.bc = { id: 'm7lanes', n: a.n, t: 0, dur: .9, intr: 0, hard: 1 }; go('cast', 'm7lanes'); ev(G, { k: 'm7lanes', u: e.id, n: a.n, boss: e.kind === 'boss' ? 1 : 0 }); return true;
    }
    case 'pyre': {      // 熔核：场地里冒出几个熔核（离正中 140 码以外、彼此隔开、别贴着首领）
      const A = m7Arena(G, e); if (!A) return false; const n = a.cnt + (a.more && e.hp < e.hpMax * a.more ? 1 : 0); let got = 0;
      for (let k = 0; k < 40 && got < n; k++) { const an = G.rnd() * TAU, d = 140 + G.rnd() * (A.r - 220), x = A.cx + dcos(an) * d, y = A.cy + dsin(an) * d; if (len2(x - e.x, y - e.y) < 160 || M.cores.some(q => len2(q.x - x, q.y - y) < 170) || m7InSea(M, x, y, 30)) continue; M.cores.push({ s: e.id, x, y, t: a.t, dur: a.t, r: a.r, a }); got++ }
      if (!got) return false; go('raise', 'm7pyre'); ev(G, { k: 'm7pyre', u: e.id, n: got, t: a.t }); return true;
    }
    case 'breath': {    // 炎吐：冲着它的目标喷一口火（正面一长条），熔核在火里就烧没
      const t = G.byId[e.target]; if (!t || !t.alive) return false; const ang = datan2(t.y - e.y, t.x - e.x); e.face = ang;
      addZone(G, { kind: 'cone', x: e.x, y: e.y, r: a.range, a: ang, half: a.half, t: a.warn, dmg: a.dmg * e.pow * m7K(e), s: e.id, n: a.n, phys: 0 }); M.breath.push({ s: e.id, x: e.x, y: e.y, a: ang, half: a.half, r: a.range, t: a.warn });
      e.bc = { id: 'm7breath', n: a.n, t: 0, dur: a.warn, intr: 0, hard: 1 }; go('cast', 'm7breath'); ev(G, { k: 'm7breath', u: e.id }); return true;
    }
    case 'kindle': {    // 焚心：点几个人（不点坦克）身上起火
      const who = pickMarks3(G, e, a.cnt, 'm7kiN').filter(p => !p.m7kin); if (!who.length) return false;
      for (const p of who) { p.m7kin = { s: e.id, t: 0, acc: 0, a }; if (a.hit) dealDmg(G, e, p, p.hpMax * a.hit * m7K(e), { raw: 1 }) } go('raise', 'm7kindle'); ev(G, { k: 'm7kindle', u: e.id, n: a.n, ids: who.map(p => p.id), boss: e.kind === 'boss' ? 1 : 0 }); return true;
    }
    case 'armor': {     // 铁甲：只挨一成，直到弩车射穿或者时间到
      if (e.m7arm) return false; e.m7arm = { t: a.t, dur: a.t, a }; e.m7k = a.dr; for (const b of M.balls) b.p = 0;
      go('raise', 'm7armor'); ev(G, { k: 'm7armor', u: e.id, n: a.n, t: a.t }); return true;
    }
    case 'duel': {      // 斩将：点一个人（不点坦克），在他那儿画一个圈，自己跳进去单挑；亲卫冲出来
      if (M.duel) return false; const A = m7Arena(G, e), t = pickMarks3(G, e, 1, 'm7duN')[0]; if (!t || !A) return false;
      const dx = t.x - A.cx, dy = t.y - A.cy, d = len2(dx, dy) || 1, k = Math.min(1, (A.r - a.r - 30) / d), cx = A.cx + dx * k, cy = A.cy + dy * k;
      M.duel = { s: e.id, id: t.id, x: cx, y: cy, r: a.r, t: a.t, dur: a.t, a, dk0: e.dmgK }; e.dmgK *= a.dk;
      t.x = t.px = cx + 30; t.y = t.py = cy; t.dash = null; e.x = e.px = cx - 40; e.y = e.py = cy; e.bc = null; e.swing = null; addBuff(e, 'taunt', a.t, { by: t.id }); e.target = t.id;
      const [gm, gn] = a.guards; for (let i = 0; i < gn; i++) { const an = datan2(A.cy - cy, A.cx - cx) + (i - (gn - 1) / 2) * .7, g = mkMob(G, gm, e.lv, A.cx + dcos(an) * 120, A.cy + dsin(an) * 120, { sumBy: e.id, pack: e.pack, hpK: 4, dmgK: e.pow / lvK(e.lv) }); engage(G, g, G.tank && G.tank.alive ? G.tank : t) }
      go('raise', 'm7duel'); ev(G, { k: 'm7duel', u: e.id, n: a.n, t: t.id, dur: a.t }); return true;
    }
    case 'fog': {       // 大雾：指南车从场边起步，绕着场子走
      if (M.fog) return false; const A = m7Arena(G, e); if (!A) return false; const an = G.rnd() * TAU, rr = A.r * .55;
      M.fog = { s: e.id, t: a.t, dur: a.t, r: a.r, cx: A.cx, cy: A.cy, rr, an, w: a.spd / rr * (G.rnd() < .5 ? 1 : -1), x: A.cx + dcos(an) * rr, y: A.cy + dsin(an) * rr, acc: 0, a };
      go('raise', 'm7fog'); ev(G, { k: 'm7fog', u: e.id, n: a.n, t: a.t }); return true;
    }
    case 'ram': {       // 触柱：挑一根还立着的残柱冲过去（先画出路线）；副坦去柱子前面接
      if (m7Big(M)) return false; const L = M.pillars.filter(q => q.alive); if (!L.length) return false; const P = L[Math.floor(G.rnd() * L.length)], dx = P.x - e.x, dy = P.y - e.y, d = len2(dx, dy) || 1;
      let c = null, cd = 1e9; if (G.tanks) for (const q of G.tanks) if (q.alive && q.id !== e.target) { const dd = dist(q, P); if (dd < cd) { cd = dd; c = q } }
      M.ram = { s: e.id, p: M.pillars.indexOf(P), warn: a.warn, dur: a.warn, a, c: c ? c.id : 0, go: null }; e.face = datan2(dy, dx);
      addZone(G, { kind: 'line', x: e.x, y: e.y, a: e.face, len: Math.max(60, d - 70), w: a.w, t: a.warn, dmg: a.dmg * e.pow * m7K(e) * .5, s: e.id, n: a.n });
      e.bc = { id: 'm7ram', n: a.n, t: 0, dur: a.warn + .7, intr: 0, hard: 1 }; go('cast', 'm7ram'); ev(G, { k: 'm7ram', u: e.id, n: a.n, c: c ? c.id : 0, x: P.x, y: P.y, t: a.warn }); return true;
    }
    case 'tether': {
      if (M.teth.some(T => T.s === e.id)) return false;
      const mode = a.mode || (((e.m7tm = (e.m7tm || 0) + 1) % 2) ? 'near' : 'far');
      const np = (a.pairs || 1) + (a.more && e.hp < e.hpMax * a.more ? 1 : 0), who = pickMarks3(G, e, np * 2, 'm7teN'); if (who.length < 2) return false;
      for (let i = 0; i + 1 < who.length; i += 2) M.teth.push({ s: e.id, a: who[i].id, b: who[i + 1].id, mode, t: a.t, dur: a.t, ab: a });
      go('raise', 'm7teth'); ev(G, { k: 'm7teth', u: e.id, n: a.n, mode, ids: who.map(p => p.id), t: a.t, boss: e.kind === 'boss' ? 1 : 0 }); return true;
    }
    case 'chorus': {
      if (m7Big(M)) return false; M.chorus = { s: e.id, warn: a.warn, dur: a.warn, a };
      e.bc = { id: 'm7chorus', n: a.n, t: 0, dur: a.warn + .2, intr: 0, hard: 1 }; go('cast', 'm7chorus');
      ev(G, { k: 'm7chorus', u: e.id, n: a.n, warn: a.warn, h: m7HeadN(G, e) }); return true;
    }
  }
  return false;
}
/* —— 抵角：预警时线一直指着「现在最远的人」；到点结算——最远的挨重的，路上的人挨一下，再冲过去 —— */
function m7Far(G, e, a) { let t = null, bd = -1; for (const p of G.party) if (p.alive && !(p.swal > 0)) { const d = dist(p, e); if ((!a.max || d < a.max) && d > bd) { bd = d; t = p } } return t }
function m7GoreIn(R, p, er) { const dx = R.tx - R.x0, dy = R.ty - R.y0, L = len2(dx, dy) || 1, ux = dx / L, uy = dy / L, px = p.x - R.x0, py = p.y - R.y0, al = px * ux + py * uy, off = Math.abs(px * uy - py * ux); return al > er * .4 && al < L - p.r && off < R.a.w / 2 + p.r }
function m7Gore(G, dt) {
  const M = G.m7, R = M.gore; if (!R) return; const e = G.byId[R.s]; if (!e || !e.alive || e.reset || e.m7down) { M.gore = null; return }
  if (R.go) { const g = R.go; g.t += dt; const f = Math.min(1, g.t / g.dur); e.x = lerp(g.x0, g.x1, f); e.y = lerp(g.y0, g.y1, f); clampB(G, e); if (f >= 1) { e.bc = null; e.act = ''; M.gore = null } return }
  const t = m7Far(G, e, R.a); if (t) { R.id = t.id; R.tx = t.x; R.ty = t.y } R.x0 = e.x; R.y0 = e.y; e.face = datan2(R.ty - e.y, R.tx - e.x);
  R.warn -= dt; if (R.warn > 0) return; if (!t) { M.gore = null; return }
  const tk = isTank(G, t), ins = G.party.filter(p => p.alive && p !== t && !(p.swal > 0) && m7GoreIn(R, p, e.r));
  ev(G, { k: 'm7goreHit', u: e.id, t: t.id, tank: tk ? 1 : 0, n: ins.length, x0: R.x0, y0: R.y0, x1: R.tx, y1: R.ty, w: R.a.w, still: R.a.still ? 1 : 0, boss: e.kind === 'boss' ? 1 : 0 });
  if (!tk) ev(G, { k: 'm7hit', t: t.id, w: 'gore' }); dealDmg(G, e, t, t.hpMax * (tk ? R.a.tank : R.a.hit) * m7K(e), { raw: 1 }); if (G.state !== 'play') { M.gore = null; return }
  for (const p of ins) { ev(G, { k: 'm7hit', t: p.id, w: 'gorePath' }); dealDmg(G, e, p, p.hpMax * R.a.path * m7K(e), { raw: 1 }); if (G.state !== 'play') { M.gore = null; return } }
  if (R.a.still) { M.gore = null; return }
  const dx = R.tx - R.x0, dy = R.ty - R.y0, L = len2(dx, dy) || 1, back = Math.min(L, e.r * .8); R.go = { t: 0, dur: clamp(L / 1500, .15, .5), x0: e.x, y0: e.y, x1: R.tx - dx / L * back, y1: R.ty - dy / L * back }; e.act = 'charge'; e.actT = 0;
}
/* —— 坠海：场地（首领场地的圆，按东南西北分四块）塌一块，预警 5 秒；塌了的那块是海，谁都站不上去（正中 r0 以内永远不塌） —— */
function m7Arena(G, e) { const A = e.arena || (G.seal ? { x: G.seal.x, y: G.seal.y, r: G.seal.r } : null); return A ? { cx: A.x, cy: A.y, r: A.r } : null }
const m7InSec = (S, x, y, m) => { const d = len2(x - S.cx, y - S.cy); return d >= S.r0 - (m || 0) && d <= S.r + 60 && Math.abs(angDiff(S.a, datan2(y - S.cy, x - S.cx))) <= S.half + (m || 0) / Math.max(40, d) };
const m7InSea = (M, x, y, m) => M.sea.some(S => m7InSec(S, x, y, m));
function m7Sink(G, e, a) {
  const M = G.m7, A = m7Arena(G, e); if (!A) return; let best = -1, bn = 1e9;
  for (let k = 0; k < 4; k++) { const an = k * PI / 2; if (M.sea.some(S => Math.abs(angDiff(S.a, an)) < .1)) continue; let n = G.rnd() * .5; for (const p of G.party) if (p.alive && m7InSec({ cx: A.cx, cy: A.cy, a: an, half: PI / 4, r0: a.r0, r: A.r }, p.x, p.y, 0)) n++; if (n < bn) { bn = n; best = k } }
  if (best < 0) return; M.sink = { s: e.id, cx: A.cx, cy: A.cy, a: best * PI / 2, half: PI / 4, r0: a.r0, r: A.r, t: a.warn, dur: a.warn, ab: a };
  e.act = 'raise'; e.actT = 0; e.actId = 'm7sink'; for (const p of G.party) p.ai.m7r = G.t + .2 + G.rnd() * .5; ev(G, { k: 'm7sink', u: e.id, n: a.n, t: a.warn, a: M.sink.a });
}
function m7SinkTick(G, dt) {
  const M = G.m7, S = M.sink; if (!S) return; const e = G.byId[S.s]; if (!e || !e.alive || e.reset) { M.sink = null; return }
  S.t -= dt; if (S.t > 0) return; M.sink = null; M.sea.push(S); let n = 0;
  for (const p of G.party) if (p.alive && m7InSec(S, p.x, p.y, 0)) { n++; ev(G, { k: 'm7hit', t: p.id, w: 'sea' }); p.stun = Math.max(p.stun, S.ab.stun); cancelCast(G, p); dealDmg(G, e, p, p.hpMax * S.ab.pct * m7K(e), { raw: 1 }); if (G.state !== 'play') return }
  ev(G, { k: 'm7sunk', u: e.id, n, a: S.a });
}
/* 塌了的海里站不住：人和怪都推到最近的岸上（往正中退，或者往旁边那块挪，挑近的） */
function m7SeaOut(S, u, m) {
  const dx = u.x - S.cx, dy = u.y - S.cy, d = len2(dx, dy) || 1, an = datan2(dy, dx), df = angDiff(S.a, an), rad = d - (S.r0 - m), side = d * (S.half - Math.abs(df)) + m;
  if (rad <= side) { const k = (S.r0 - m) / d; return { x: S.cx + dx * k, y: S.cy + dy * k } }
  const na = S.a + (df >= 0 ? 1 : -1) * (S.half + m / d); return { x: S.cx + dcos(na) * d, y: S.cy + dsin(na) * d };
}
function m7Moves(G, dt) {
  const M = G.m7;
  if (M.tilt > 0) { const ux = dcos(M.tiltDir) * M.tilt * dt, uy = dsin(M.tiltDir) * M.tilt * dt; for (const p of G.party) if (p.alive && !(p.swal > 0)) { p.x += ux; p.y += uy; clampB(G, p) } }      // 天倾：往西北滑
  const D = M.duel; if (D) for (const u of G.units) if (u.alive && (u.team === 0 || u.id === D.s)) { const inn = u.id === D.id || u.id === D.s, dx = u.x - D.x, dy = u.y - D.y, d = len2(dx, dy) || 1;      // 斩将的圈：里面的出不去、外面的进不来
    if (inn && d > D.r - u.r) { u.x = D.x + dx / d * (D.r - u.r); u.y = D.y + dy / d * (D.r - u.r) } else if (!inn && d < D.r + u.r) { u.x = D.x + dx / d * (D.r + u.r); u.y = D.y + dy / d * (D.r + u.r) } }
  if (!M.sea.length) return; M.sea = M.sea.filter(S => { const e = G.byId[S.s]; return e && e.alive && e.combat && !e.reset }); if (!M.sea.length) return;      // 打完（或团灭）海就退了，不然挡着去下一个区域的门
  for (const u of G.units) if (u.alive && (u.team === 0 || u.def && (u.def.boss || u.sumBy))) for (const S of M.sea) if (m7InSec(S, u.x, u.y, 0)) { const g = m7SeaOut(S, u, u.r * .5 + 2); u.x = g.x; u.y = g.y }
}
/* —— 每个首领身上一直在走的：三阶段、五兵、铁甲和弩车、触柱的残柱、洪荒 —— */
function m7Passive(G, e, dt, inPh) {
  const M = G.m7, D = e.def.m7;
  const ph = D.find(a => a.k === 'phase'); if (ph && !M.roar && (e.m7ph || 1) - 1 < ph.at.length && e.hp < e.hpMax * ph.at[(e.m7ph || 1) - 1]) {      // 换阶段：仰天长啸
    const i = (e.m7ph || 1) - 1; e.m7ph = i + 2; M.roar = { s: e.id, t: ph.cast, pct: ph.pct, n: ph.n[i], ph: e.m7ph }; e.bc = { id: 'm7phase', n: ph.n[i], t: 0, dur: ph.cast, intr: 0, hard: 1 }; e.swing = null; e.act = 'cast'; e.actT = 0; e.actId = 'm7phase';
    ev(G, { k: 'm7phase', u: e.id, n: ph.n[i], ph: e.m7ph, t: ph.cast }) }
  const st = D.find(a => a.k === 'stance'); if (st) { const S = e.m7st || (e.m7st = { i: 0, t: st.t, acc: 0 }); S.t -= dt; if (S.t <= 0) { S.i = (S.i + 1) % st.list.length; S.t = st.t; S.acc = 0; ev(G, { k: 'm7stance', u: e.id, w: st.list[S.i] }) }
    const w = st.list[S.i], c = st[w]; S.acc += dt; const t = G.byId[e.target];
    if (S.acc >= c.iv && t && t.alive && !e.bc && !(e.stun > 0) && !M.roar) { S.acc = 0; const ang = datan2(t.y - e.y, t.x - e.x);
      if (w === 'spear') { e.face = ang; addZone(G, { kind: 'line', x: e.x, y: e.y, a: ang, len: c.len, w: c.w, t: c.warn, dmg: c.dmg * e.pow * m7K(e), s: e.id, n: '矛', m7s: 1 }); e.act = 'cleave'; e.actT = 0; ev(G, { k: 'm7poke', u: e.id, w }) }
      else if (w === 'axe') { e.face = ang; addZone(G, { kind: 'cone', x: e.x, y: e.y, r: c.r, a: ang, half: c.half, t: c.warn, dmg: c.dmg * e.pow * m7K(e), s: e.id, n: '斧', phys: 1, m7s: 1 }); e.act = 'cleave'; e.actT = 0; ev(G, { k: 'm7poke', u: e.id, w }) }
      else { let lo = null, lv = 2; for (const p of G.party) if (p.alive && !isTank(G, p) && !(p.swal > 0) && dist(p, e) < c.r && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; lo = p } if (lo) { e.act = 'cleave'; e.actT = 0; ev(G, { k: 'm7chop', u: e.id, t: lo.id }); dealDmg(G, e, lo, lo.hpMax * c.pct * m7K(e), { raw: 1 }) } } } }
  const ar = D.find(a => a.k === 'armor'); if (ar) { const A = m7Arena(G, e); if (A && !M.balls.length) for (const [fx, fy] of ar.balls) M.balls.push({ s: e.id, x: A.cx + fx * A.r, y: A.cy + fy * A.r, p: 0, by: 0 });
    const R = e.m7arm; if (R) { R.t -= dt; if (R.t <= 0) { e.m7arm = null; e.m7k = 0; e.dmgK *= 1 + ar.enr; ev(G, { k: 'm7armorEnd', u: e.id }) } } }
  const rm = D.find(a => a.k === 'ram'); if (rm && !M.pillars.length) { const A = m7Arena(G, e); if (A) for (const [fx, fy] of rm.pillars) M.pillars.push({ x: A.cx + fx * A.r, y: A.cy + fy * A.r, alive: 1 }); const tl = D.find(a => a.k === 'tilt'); M.tiltS = e.id; M.tiltDir = tl ? tl.dir : 0; M.tiltA = tl }
  const rp = D.find(a => a.k === 'ramp'); if (rp && inPh(rp)) { e.m7rp = (e.m7rp || 0) + dt; if (e.m7rp >= rp.iv) { e.m7rp -= rp.iv; const k = rp.pct + rp.grow * (e.m7rn = (e.m7rn || 0) + 1) - rp.grow; ev(G, { k: 'm7ramp', u: e.id, pct: Math.round(k * 1000) / 10 }); for (const p of G.party) if (p.alive && !(p.swal > 0)) { dealDmg(G, e, p, p.hpMax * k * m7K(e), { raw: 1 }); if (G.state !== 'play') return } } }
}
/* —— 别的每拍结算：熔核、炎吐、焚心、弩车、斩将、大雾、触柱、长啸、天倾的洪水 —— */
function m7Fire2(G, dt) {
  const M = G.m7, dead = id => { const e = G.byId[id]; return !e || !e.alive || e.reset };
  for (let i = M.breath.length - 1; i >= 0; i--) { const B = M.breath[i]; B.t -= dt; if (B.t > 0) continue; M.breath.splice(i, 1);
    for (let j = M.cores.length - 1; j >= 0; j--) { const q = M.cores[j], dx = q.x - B.x, dy = q.y - B.y, d = len2(dx, dy); if (d <= B.r + q.r && (d < 1 || Math.abs(angDiff(B.a, datan2(dy, dx))) <= B.half + q.r / Math.max(60, d))) { M.cores.splice(j, 1); ev(G, { k: 'm7coreOk', x: q.x, y: q.y }) } } }
  for (let i = M.cores.length - 1; i >= 0; i--) { const q = M.cores[i]; if (dead(q.s)) { M.cores.splice(i, 1); continue } q.t -= dt; if (q.t > 0) continue; M.cores.splice(i, 1); const e = G.byId[q.s]; e.dmgK *= 1 + q.a.enr;
    ev(G, { k: 'm7coreBoom', u: e.id, x: q.x, y: q.y }); for (const p of G.party) if (p.alive && !(p.swal > 0)) { dealDmg(G, e, p, p.hpMax * q.a.pct * m7K(e), { raw: 1 }); if (G.state !== 'play') return } }
  for (const p of G.party) { const K = p.m7kin; if (!K) continue; const e = G.byId[K.s]; if (!p.alive || !e || !e.alive) { p.m7kin = null; continue } K.t += dt; K.acc += dt;
    if (K.t >= K.a.min && p.hp >= p.hpMax * K.a.clear) { p.m7kin = null; ev(G, { k: 'm7kindleOff', t: p.id }); continue }
    if (K.t >= K.a.max) { p.m7kin = null; ev(G, { k: 'm7kindleBoom', t: p.id }); ev(G, { k: 'm7hit', t: p.id, w: 'kindle' }); dealDmg(G, e, p, p.hpMax * K.a.boom * m7K(e), { raw: 1 }); for (const q of G.party) if (q !== p && q.alive && dist(q, p) < 90) dealDmg(G, e, q, q.hpMax * K.a.boom * .5 * m7K(e), { raw: 1 }); if (G.state !== 'play') return; continue }
    if (K.acc >= .5) { K.acc -= .5; dealDmg(G, e, p, p.hpMax * (K.a.base + K.a.grow * K.t) * .5 * m7K(e), { raw: 1 }); if (G.state !== 'play') return } }
  for (const b of M.balls) { const e = G.byId[b.s]; if (!e || !e.alive || !e.m7arm) { b.p = 0; b.by = 0; continue }
    const on = G.party.some(p => p.alive && !p.stun && len2(p.x - b.x, p.y - b.y) <= 42); if (on) b.p += dt;
    if (b.p >= e.m7arm.a.load) { const a = e.m7arm.a; e.m7arm = null; e.m7k = 0; e.stun = a.stun; e.bc = null; e.swing = null; e.act = 'stag'; e.actT = 0; e.vulnT = a.vt; e.vulnK = a.vuln; for (const q of M.balls) { q.p = 0; q.by = 0 } ev(G, { k: 'm7ballista', u: e.id, x: b.x, y: b.y }); break } }
  if (M.balls.some(b => { const e = G.byId[b.s]; return e && e.alive && e.m7arm })) { let bb = null, bq = null, bd = 1e9; for (const b of M.balls) for (const q of G.party) if (q.alive && !isTank(G, q) && roleOf(q) !== 'heal' && (q.kind === 'bot' || G.auto) && !m7Partner(M, q) && !(M.duel && M.duel.id === q.id)) { const d = dist(q, b); if (d < bd) { bd = d; bb = b; bq = q } } for (const b of M.balls) b.by = b === bb && bq ? bq.id : 0 }
  const D = M.duel; if (D) { const e = G.byId[D.s], t = G.byId[D.id]; D.t -= dt; if (!e || !e.alive || e.reset) M.duel = null;
    else if (D.t <= 0 || !t || !t.alive) { const lost = !t || !t.alive; e.dmgK = D.dk0 * (lost ? D.a.win : 1); M.duel = null; e.buffs = e.buffs.filter(b => b.id !== 'taunt'); ev(G, { k: 'm7duelEnd', u: e.id, t: D.id, lost: lost ? 1 : 0 }) } }
  const F = M.fog; if (F) { const e = G.byId[F.s]; if (!e || !e.alive || e.reset) M.fog = null; else { F.t -= dt; F.an += F.w * dt; F.x = F.cx + dcos(F.an) * F.rr; F.y = F.cy + dsin(F.an) * F.rr; F.acc += dt;
      if (F.acc >= 1) { F.acc -= 1; for (const p of G.party) if (p.alive && !(p.swal > 0) && len2(p.x - F.x, p.y - F.y) > F.r) { dealDmg(G, e, p, p.hpMax * F.a.pct * m7K(e), { raw: 1 }); if (G.state !== 'play') return } }
      if (F.t <= 0) { M.fog = null; ev(G, { k: 'm7fogEnd', u: e.id }) } } }
  const R = M.ram; if (R) { const e = G.byId[R.s]; if (!e || !e.alive || e.reset) M.ram = null;
    else if (R.go) { const g = R.go; g.t += dt; const f = Math.min(1, g.t / g.dur); e.x = lerp(g.x0, g.x1, f); e.y = lerp(g.y0, g.y1, f); clampB(G, e); if (f >= 1) { e.bc = null; e.act = ''; M.ram = null } }
    else { R.warn -= dt; const P = M.pillars[R.p]; e.face = datan2(P.y - e.y, P.x - e.x); if (R.warn <= 0) { const dx = P.x - e.x, dy = P.y - e.y, d = len2(dx, dy) || 1, gx = P.x - dx / d * 50, gy = P.y - dy / d * 50; let blk = null;
        for (const q of G.party) if (q.alive && isTank(G, q) && q.id !== e.target && len2(q.x - gx, q.y - gy) < 80) { blk = q; break }
        if (blk) { ev(G, { k: 'm7ramBlock', u: e.id, t: blk.id }); dealDmg(G, e, blk, blk.hpMax * R.a.tank * m7K(e), { raw: 1 }); if (G.state !== 'play') return; const k = Math.max(0, dist(e, blk) - e.r - blk.r - 4) / d; R.go = { t: 0, dur: .35, x0: e.x, y0: e.y, x1: e.x + dx * k, y1: e.y + dy * k } }
        else { P.alive = 0; M.tilt += R.a.tilt; ev(G, { k: 'm7ramBreak', u: e.id, x: P.x, y: P.y, n: M.pillars.filter(q => q.alive).length }); R.go = { t: 0, dur: .4, x0: e.x, y0: e.y, x1: P.x - dx / d * (e.r + 10), y1: P.y - dy / d * (e.r + 10) } }
        e.act = 'charge'; e.actT = 0 } } }
  const Ro = M.roar; if (Ro) { const e = G.byId[Ro.s]; if (!e || !e.alive || e.reset) M.roar = null; else { Ro.t -= dt; if (Ro.t <= 0) { M.roar = null; if (Ro.ph >= 3) M.tilt += 15; ev(G, { k: 'm7roar', u: e.id, n: Ro.n }); for (const p of G.party) if (p.alive && !(p.swal > 0)) { dealDmg(G, e, p, p.hpMax * Ro.pct * m7K(e), { raw: 1 }); if (G.state !== 'play') return } } } }
  if (M.tilt > 0) { const e = G.byId[M.tiltS], A = e && m7Arena(G, e); if (!e || !e.alive || !e.combat || e.reset || !A) M.tilt = 0;
    else { M.tiltAcc = (M.tiltAcc || 0) + dt; const ux = dcos(M.tiltDir), uy = dsin(M.tiltDir), lim = A.r - M.tiltA.water, hurt = M.tiltAcc >= 1; if (hurt) M.tiltAcc -= 1;
      for (const p of G.party) if (p.alive && !(p.swal > 0)) { if ((p.x - A.cx) * ux + (p.y - A.cy) * uy > lim && hurt) { ev(G, { k: 'm7flood', t: p.id }); dealDmg(G, e, p, p.hpMax * M.tiltA.pct * m7K(e), { raw: 1 }); if (G.state !== 'play') return } } } }
}
/* —— 羽缚 / 沉锁：到点量两个人隔多远 —— */
function m7Teth(G, dt) {
  const M = G.m7; if (!M.teth.length) return;
  for (let i = M.teth.length - 1; i >= 0; i--) {
    const T = M.teth[i], A = G.byId[T.a], B = G.byId[T.b], e = G.byId[T.s]; if (!A || !B || !A.alive || !B.alive || !e || !e.alive || e.reset) { M.teth.splice(i, 1); continue }
    T.t -= dt; if (T.t > 0) continue; M.teth.splice(i, 1); const d = dist(A, B), ok = T.mode === 'near' ? d <= T.ab.near : d >= T.ab.far;
    ev(G, { k: ok ? 'm7tethOk' : 'm7tethHit', u: e.id, a: A.id, b: B.id, mode: T.mode });
    if (!ok) for (const p of [A, B]) { ev(G, { k: 'm7hit', t: p.id, w: 'teth' }); p.stun = Math.max(p.stun, T.ab.stun); cancelCast(G, p); dealDmg(G, e, p, p.hpMax * T.ab.pct * m7K(e), { raw: 1 }); if (G.state !== 'play') return }
  }
}
/* —— 相柳的头：开打长出 start 个；砍掉留断颈；每 grow 秒自己再长一个；头越多它挨得越少 —— */
const m7HeadN = (G, e) => e.m7h ? e.m7h.slots.filter(s => { const h = G.byId[s.id]; return h && h.alive }).length : 0;
function m7Head(G, e, i) {
  const S = e.m7h.slots[i], h = mkMob(G, e.m7h.a.mob, e.lv, S.x, S.y, { sumBy: e.id, pack: e.pack, face: datan2(S.y - e.y, S.x - e.x) }); h.m7slot = i; S.id = h.id;
  const t = G.byId[e.target]; engage(G, h, t && t.alive ? t : G.tank); ev(G, { k: 'm7head', u: e.id, h: h.id }); return h;
}
function m7FreeSlot(G, e, near) {
  const H = e.m7h, M = G.m7; let best = -1, bs = 1e9;
  for (let i = 0; i < H.slots.length; i++) { const s = H.slots[i]; if (s.id || M.stumps.some(q => q.s === e.id && q.slot === i)) continue; const sc = (s.burnt > G.t ? 100 : 0) + (near >= 0 ? Math.min(Math.abs(i - near), 9 - Math.abs(i - near)) : G.rnd() * 9); if (sc < bs) { bs = sc; best = i } }
  return best;
}
function m7Heads(G, e, a, dt) {
  if (!e.m7h) { e.m7h = { a, g: a.grow, slots: [] }; for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + .17; e.m7h.slots.push({ x: e.x + dcos(an) * a.ring, y: e.y + dsin(an) * a.ring * .9, id: 0, burnt: 0 }) } for (let k = 0; k < a.start; k++) m7Head(G, e, Math.round(k * 9 / a.start) % 9); m7Scan(G) }
  const H = e.m7h, M = G.m7;
  for (let i = 0; i < 9; i++) { const s = H.slots[i], h = s.id ? G.byId[s.id] : null; if (!s.id || (h && h.alive)) continue; s.id = 0; if (!h || h.m7dd) continue; h.m7dd = 1;      // 砍掉一个头：留一截断颈
    M.stumps.push({ s: e.id, slot: i, x: s.x, y: s.y, t: a.regrow, dur: a.regrow, need: a.seal, p: 0, r: a.sr, blood: a.blood, acc: 0, by: 0, kind: 'neck' }); ev(G, { k: 'm7cut', u: e.id, x: s.x, y: s.y }) }
  const n = m7HeadN(G, e); e.m7k = Math.max(a.floor, 1 - a.cut * n);
  H.g -= dt; if (H.g <= 0) { H.g = a.grow; if (n < a.max) { const i = m7FreeSlot(G, e, -1); if (i >= 0) { m7Head(G, e, i); ev(G, { k: 'm7grow', u: e.id }) } } }
}
/* —— 断颈、蜕：派一个人去站（电脑里挑最近的输出；手动的玩家自己去也算），站够了封住；没封住就长回来 —— */
function m7Sealer(G, S) {
  const M = G.m7; let best = null, bd = 1e9;
  for (const q of G.party) if (q.alive && !isTank(G, q) && (q.kind === 'bot' || G.auto) && !M.stumps.some(o => o !== S && o.by === q.id)) { const d = dist(q, S) + (roleOf(q) === 'heal' ? 400 : 0) + (M.teth.some(T => T.a === q.id || T.b === q.id) ? 600 : 0); if (d < bd) { bd = d; best = q } }
  return best;
}
function m7Stumps(G, dt) {
  const M = G.m7; if (!M.stumps.length) return;
  for (let i = M.stumps.length - 1; i >= 0; i--) {
    const S = M.stumps[i], B = S.s ? G.byId[S.s] : null; if (S.s && (!B || !B.alive || B.reset)) { M.stumps.splice(i, 1); continue }
    const by = G.byId[S.by]; if (!by || !by.alive) { const q = m7Sealer(G, S); S.by = q ? q.id : 0 }
    const on = G.party.filter(p => p.alive && len2(p.x - S.x, p.y - S.y) <= S.r + p.r * .5);
    if (on.length) { S.p += dt; if (S.blood) { S.acc += dt; if (S.acc >= .5) { S.acc -= .5; for (const p of on) { dealDmg(G, B, p, p.hpMax * S.blood * .5, { raw: 1 }); if (G.state !== 'play') return } } }
      if (S.p >= S.need) { M.stumps.splice(i, 1); if (B) B.m7h.slots[S.slot].burnt = G.t + 45; ev(G, { k: 'm7sealOk', x: S.x, y: S.y, kind: S.kind, by: on[0].id }); continue } }
    S.t -= dt; if (S.t > 0) continue; M.stumps.splice(i, 1);
    if (S.kind === 'neck') { if (!B || !B.m7h) continue; const a = B.m7h.a; let n = m7HeadN(G, B), got = 0; if (n < a.max) { m7Head(G, B, S.slot); n++; got++ } if (n < a.max) { const j = m7FreeSlot(G, B, S.slot); if (j >= 0) { m7Head(G, B, j); got++ } } ev(G, { k: 'm7regrow', u: B.id, x: S.x, y: S.y, n: got }) }
    else { const e = mkMob(G, S.mob, S.lv, S.x, S.y, { hpK: G.map ? G.map.hpK : 1, dmgK: G.map ? G.map.dmgK : 1, pack: S.pack }); e.hp = Math.round(e.hpMax * S.back); e.pk = S.pk; e.pkOff = S.pkOff; m7Scan(G); let t = null, bd = 1e9; for (const p of G.party) if (p.alive) { const d = dist(p, e); if (d < bd) { bd = d; t = p } } if (t) engage(G, e, t); ev(G, { k: 'm7revive', x: S.x, y: S.y, u: e.id }) }
  }
}
/* —— 九首齐啸：全团掉「头数 × pct」（一个头都没有也吼一声，算 0.3 个） —— */
function m7Chorus(G, dt) {
  const M = G.m7, S = M.chorus; if (!S) return; const e = G.byId[S.s]; if (!e || !e.alive || e.reset) { M.chorus = null; return }
  S.warn -= dt; if (S.warn > 0) return; M.chorus = null; const h = m7HeadN(G, e), k = S.a.pct * Math.max(.3, h) * m7K(e);
  ev(G, { k: 'm7chorusHit', u: e.id, h }); for (const p of G.party) if (p.alive && !(p.swal > 0)) { dealDmg(G, e, p, p.hpMax * k, { raw: 1 }); if (G.state !== 'play') return }
}
/* —— 同源（三祝）/ 同游（鳛鳛）：两只靠得近就互相护着（挨的伤害乘 guard，走 dealDmg 里的 m7k 那一行）、慢慢回血 —— */
function m7Bond(G, L, b, boss) {
  for (const e of L) { let o = null; for (const q of L) if (q !== e && len2(q.x - e.x, q.y - e.y) < b.near) { o = q; break }
    e.m7link = o ? o.id : 0; e.m7k = o ? b.guard : 0; if (o && e.hp < e.hpMax) e.hp = Math.min(e.hpMax, e.hp + e.hpMax * b.heal * TICK) }
}
/* —— 电脑队友（和开着自动的玩家）。返回 1 = 正在赶路；2 = 到位了站着打；0 = 没活 —— */
function m7Partner(M, u) { for (const T of M.teth) { if (T.a === u.id) return [T, T.b]; if (T.b === u.id) return [T, T.a] } return null }
function mech7Duty(G, u) {
  const M = G.m7; if (!M) return 0; const ai = u.ai, late = G.t < (ai.m7r || 0), tank = isTank(G, u);
  /* 坠海：预警的时候从要塌的那块里出来（坦克把首领一起带出来） */
  const K = M.sink; if (K && !late && m7InSec(K, u.x, u.y, u.r + 24)) { const g = Object.assign(m7SeaOut(K, u, u.r + 40), { r: u.r }); clampB(G, g); dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 }
  /* 天倾：往西北滑到洪水边上了，往上坡走 */
  if (M.tilt > 0 && M.tiltA && !late) { const e = G.byId[M.tiltS], A = e && m7Arena(G, e); if (A) { const ux = dcos(M.tiltDir), uy = dsin(M.tiltDir); if ((u.x - A.cx) * ux + (u.y - A.cy) * uy > A.r - M.tiltA.water - 70) { const g = { x: u.x - ux * 140, y: u.y - uy * 140, r: u.r }; clampB(G, g); dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 } } }
  /* 大雾：都进指南车的亮光里。坦克站在亮光朝车走的那一边，首领跟过来停在光里；别人站在首领背后（还在光里），躲开斧子和矛 */
  const F = M.fog; if (F && !late) { const B = G.byId[F.s], hx = dcos(F.an + PI / 2) * Math.sign(F.w), hy = dsin(F.an + PI / 2) * Math.sign(F.w), tk = B && G.byId[B.target]; let g;
    if (tank && B && B.target === u.id) g = { x: F.x + hx * F.r * .45, y: F.y + hy * F.r * .45, r: u.r };
    else if (B && tk && len2(B.x - F.x, B.y - F.y) < F.r + 40) { const dx = B.x - tk.x, dy = B.y - tk.y, l = len2(dx, dy) || 1, an = datan2(dy, dx) + ((u.id % 5) - 2) * .32, rr = B.r + 30 + (u.id % 3) * 22; g = { x: B.x + dcos(an) * rr, y: B.y + dsin(an) * rr, r: u.r }; const ex = g.x - F.x, ey = g.y - F.y, el = len2(ex, ey); if (el > F.r - 30) { g.x = F.x + ex / el * (F.r - 30); g.y = F.y + ey / el * (F.r - 30) } }
    else { const an = u.id * 2.39996, rr = 40 + (u.id % 3) * 28; g = { x: F.x + dcos(an) * rr, y: F.y + dsin(an) * rr, r: u.r } }
    clampB(G, g); if (len2(g.x - u.x, g.y - u.y) > 26) { dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 } dutyHold(u); u.mx = u.my = 0; return dutyStand(G, u) }
  /* 触柱：派去接的坦克站到那根柱子朝着共工的那一面 */
  const Rm = M.ram; if (Rm && !Rm.go && Rm.c === u.id && !late) { const e = G.byId[Rm.s], P = M.pillars[Rm.p]; if (e && P) { const dx = e.x - P.x, dy = e.y - P.y, l = len2(dx, dy) || 1, g = { x: P.x + dx / l * 45, y: P.y + dy / l * 45, r: u.r }; dutyHold(u); return moveTo(u, g.x, g.y, 8) ? 2 : 1 } }
  /* 斩将：圈里那个人照常打；别人在圈里的走出去 */
  const Du = M.duel; if (Du && u.id !== Du.id) { const dx = u.x - Du.x, dy = u.y - Du.y, d = len2(dx, dy) || 1; if (d < Du.r + u.r + 12) { const g = { x: Du.x + dx / d * (Du.r + 55), y: Du.y + dy / d * (Du.r + 55), r: u.r }; clampB(G, g); dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 } }
  /* 弩车：派到我了就去站着 */
  for (const b of M.balls) if (b.by === u.id) { dutyHold(u); return moveTo(u, b.x, b.y, 14) ? 2 : 1 }
  /* 熔核：拉着祝融的坦克站到最快要炸的那个熔核后面，让它冲着熔核喷火 */
  if (M.cores.length && u === G.tank && !late) { const B = G.byId[M.cores[0].s]; if (B && B.alive && B.target === u.id) { let q = M.cores[0]; for (const c of M.cores) if (c.t < q.t) q = c; const dx = q.x - B.x, dy = q.y - B.y, l = len2(dx, dy) || 1, g = { x: q.x + dx / l * 70, y: q.y + dy / l * 70, r: u.r }; clampB(G, g); dutyHold(u); return moveTo(u, g.x, g.y, 12) ? 2 : 1 } }
  /* 羽缚 / 沉锁：金线两个人往中间靠（抵角的时候别靠到冲的路上）；青线离首领远的那个往外走到够远 */
  const pt = m7Partner(M, u); if (pt && !late) { const [T, oid] = pt, o = G.byId[oid];
    if (o && o.alive) { const d = dist(u, o);
      if (T.mode === 'near') { if (d <= T.ab.near * .55) { dutyHold(u); u.mx = u.my = 0; return 2 } const g = { x: (u.x + o.x) / 2, y: (u.y + o.y) / 2, r: u.r }; clampB(G, g); if (m7InSea(M, g.x, g.y, u.r)) { g.x = o.x; g.y = o.y } dutyHold(u); moveTo(u, g.x, g.y, 4); return 1 }
      const e = G.byId[T.s], du = e ? dist(u, e) : 0, dO = e ? dist(o, e) : 0; if (du < dO || (du === dO && u.id < o.id)) return 0;
      if (d >= T.ab.far + 25) { dutyHold(u); u.mx = u.my = 0; return 2 }
      const F = fightBox(G), q = { x: 0, y: 0, r: u.r }; let best = null, bs = 1e9; for (let i = 0; i < 20; i++) { const an = i * TAU / 20; q.x = o.x + dcos(an) * (T.ab.far + 70); q.y = o.y + dsin(an) * (T.ab.far + 70); if (!inBox(F, q.x, q.y, u.r + 20) || m7InSea(M, q.x, q.y, u.r + 20)) continue; const sc = len2(q.x - u.x, q.y - u.y); if (sc < bs) { bs = sc; best = { x: q.x, y: q.y } } }
      if (best) { dutyHold(u); moveTo(u, best.x, best.y, 6); return 1 } } }
  /* 抵角：派去接的坦克跑到离它最远的地方（正拉着三祝的不挪）；别人别比他远、别站在它和他中间 */
  const R = M.gore, ge = R && !R.go && G.byId[R.s], cat = R && G.byId[R.c]; if (ge && cat && cat.alive && !late) {
    if (u === cat && !m7Holding(G, u)) { const F = fightBox(G); let g; if (F.r) { const dx = F.cx - ge.x, dy = F.cy - ge.y, l = len2(dx, dy); const ux = l > 30 ? dx / l : (u.x - ge.x) / (dist(u, ge) || 1), uy = l > 30 ? dy / l : (u.y - ge.y) / (dist(u, ge) || 1); g = { x: F.cx + ux * (F.r - 40), y: F.cy + uy * (F.r - 40), r: u.r } } else { const l = dist(u, ge) || 1; g = { x: ge.x + (u.x - ge.x) / l * 460, y: ge.y + (u.y - ge.y) / l * 460, r: u.r } }
      clampB(G, g); if (!m7InSea(M, g.x, g.y, u.r)) { dutyHold(u); return moveTo(u, g.x, g.y, 10) ? 2 : 1 } }
    else if (u !== cat && u.id !== ge.target) { const dc = dist(cat, ge), du = dist(u, ge);
      if (du > dc - 70) { const k = Math.max(ge.r + 40, dc - 140) / (du || 1), g = { x: ge.x + (u.x - ge.x) * k, y: ge.y + (u.y - ge.y) * k, r: u.r }; clampB(G, g); dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 }
      const L = { x0: ge.x, y0: ge.y, tx: cat.x, ty: cat.y, a: R.a }; if (m7GoreIn(L, u, ge.r)) { const dx = cat.x - ge.x, dy = cat.y - ge.y, l = len2(dx, dy) || 1, sg = ((u.x - ge.x) * dy - (u.y - ge.y) * dx) > 0 ? 1 : -1, g = { x: u.x + dy / l * 90 * sg, y: u.y - dx / l * 90 * sg, r: u.r }; clampB(G, g); dutyHold(u); moveTo(u, g.x, g.y, 6); return 1 } } }
  /* 断颈、蜕：派到我了就去站着 */
  for (const S of M.stumps) if (S.by === u.id) { dutyHold(u); return moveTo(u, S.x, S.y, Math.max(8, S.r * .45)) ? 2 : 1 }
  /* 三祝：两个坦克把两个祝拉到场地两头（沉祝往西、腥祝往东），潮祝站在北边的石台上不动 */
  if (tank) { const B = G.boss, main = B && (B.m7c ? B : G.byId[B.m7main]); if (main && main.m7c) { const A = main.arena, L = m7Council(G, main), mob = L.filter(q => m7Live(q) && q.combat && q.def.spd > 0), o = G.tanks.find(q => q !== u && q.alive);
      if (mob.length === 2 && o && mob.every(q => q.target === o.id)) { const w = mob.find(q => q.mob === 'tq_xing') || mob[1];      // 两个祝都在另一个坦克身上：嘲讽腥祝拉走
        if (!hasBuff(w, 'taunt')) { u.target = w.id; dutyHold(u); if (dist(u, w) - w.r > 320) { moveTo(u, w.x, w.y, w.r + 40); return 1 } castSk(G, u, u.cls === 'warrior' ? 'w_taunt' : 'pl_taunt') } }
      const mine = L.find(q => m7Live(q) && q.target === u.id && q.def.spd > 0);
      if (mine) { const west = mine === main, g = { x: A.x + (west ? -.6 : .6) * A.r, y: A.y + .12 * A.r, r: u.r }; dutyHold(u); return moveTo(u, g.x, g.y, 14) ? 2 : 1 } } }
  /* 三祝：打站着不动的潮祝时，远程站在它朝场子正中那一边、三百码上下（不然老想绕到它背后——背后是场边，来回挪着读不了条）；治疗站在正中 */
  if (!tank) { const B = G.boss, main = B && (B.m7c ? B : G.byId[B.m7main]), A = main && main.m7c && main.arena, tg = G.byId[u.target], CA = CLS[u.cls].auto;
    if (A && tg && tg.alive && (roleOf(u) === 'heal' || (tg.def.spd === 0 && tg.m7main && !(CA && CA.melee)))) { const heal = roleOf(u) === 'heal', o = heal ? { x: A.x, y: A.y } : tg, dx = A.x - tg.x, dy = A.y - tg.y, l = len2(dx, dy) || 1, an = datan2(dy, dx) + (ai.slot || 0) * .55, rr = heal ? 70 : Math.min(300, CLS[u.cls].rng - 60), g = { x: o.x + (heal ? dcos(an + PI) : dcos(an)) * rr, y: o.y + (heal ? dsin(an + PI) : dsin(an)) * rr, r: u.r };
      clampB(G, g); if (len2(g.x - u.x, g.y - u.y) > 30) { moveTo(u, g.x, g.y, 10); return 1 } return 2 } }
  return 0;
}
const m7Holding = (G, u) => { const B = G.boss, main = B && (B.m7c ? B : G.byId[B.m7main]); return !!(main && main.m7c && m7Council(G, main).some(q => m7Live(q) && q.def.spd > 0 && q.target === u.id)) };
/* —— 挑目标：三祝按「潮祝 → 腥祝 → 沉祝」打（坦克各拉各的）；相柳先砍头 —— */
function mech7Target(G, u, tg, foes) {
  const M = G.m7, tank = isTank(G, u), B = G.boss; if (!B) return null;
  if (M.duel && u.id !== M.duel.id) { const CA = CLS[u.cls].auto; if (tank || (CA && CA.melee)) { let best = null, bd = 1e9; for (const f of foes) if (f.sumBy === M.duel.s && f.alive) { const d = dist(u, f); if (d < bd) { bd = d; best = f } } if (best) return best } }      // 斩将：坦克、近战去打亲卫（叛将在圈里够不着）
  const main = B.m7c ? B : B.m7main ? G.byId[B.m7main] : null;
  if (main && main.m7c) { const L = m7Council(G, main), by = m => L.find(q => q.mob === m && m7Live(q) && q.combat);
    if (tank) return u === G.tank ? by('tq_chen') || by('tq_xing') || by('tq_chao') : by('tq_xing') || by('tq_chen') || by('tq_chao');
    return by('tq_chao') || by('tq_xing') || by('tq_chen') || null }
  if (B.m7h && !tank && roleOf(u) !== 'heal') { let best = null, bd = 1e9; for (const f of foes) if (f.sumBy === B.id && f.alive && f.def === MOB.tq_shou) { const d = dist(u, f); if (d < bd) { bd = d; best = f } } if (best) return best }
  return null;
}
/* —— 攻击动作（己的 16_anim.js）：普通的招按名字配；m7 的机制在 45_mech7.js 的 mech7Events 里直接 anStart —— */
if (typeof anSet === 'function') {
  anSet('tq_xiqu', { atk: '顶角', 顶角: '顶角' });                       // 犀渠：低头顶角
  anSet('tq_kunpeng', { atk: '啄', 垂天之翼: '振翅' });                  // 鲲鹏：探颈啄；垂天之翼是一翅膀扫过去
  anSet('tq_xiangliu', { atk: '扑咬', 巨口: '扑咬' });                   // 相柳：探头咬
  anSet('tq_shou', { atk: '喷吐' });                                      // 相柳之首：吐毒涎
  anSet('tq_zhurong', { atk: '扑咬', 火鞭: '甩尾' });                  // 祝融：火鞭是尾巴一甩
  anSet('tq_chiyou', { atk: '抡臂' });                                    // 蚩尤：抡兵器
  anSet('tq_gonggong', { atk: '扑咬', 怒首: '顶角' });                  // 共工：怒首是低头一顶
  anSet('tq_yiji', { atk: '扑咬' }); anSet('tq_shuijing', { atk: '甩尾' });
  anSet('tq_bingfeng', { atk: '顶角' }); anSet('tq_jufu', { atk: '抡臂', 掷木: '投掷' }); anSet('tq_min', { atk: '啄' }); anSet('tq_manman', { atk: '啄' }); anSet('tq_hui', { atk: '扑咬' }); anSet('tq_xixi', { atk: '扑咬' });
}

/* 24_cost.js */
/* ================= 犯错的代价：前四个五人本（帮手「乙」，2026-12-15） =================
   玩家原话：「电脑ai玩家，不可能完全不犯错嘛，也有偶尔犯错，经常犯错的我就给他踢出去，组新的人。」——犯错得有代价，踢人才有意义。
   原来星陨遗迹、凶水泽、黑水玄宫、流波海墟「全经常犯错」的队伍也照样通关。这里只加重犯错的后果，不动首领血量和普攻，不犯错、正常水平的队伍时长基本不变：
   1. 地上的范围（扇形、直线、圈）打在不该站在那儿的人身上，伤害乘 DG_AVK（坦克吃首领正面的扇形是本分，不乘）。越往后的本越重。
   2. 各本机制没处理好的后果加重——数字直接改在各本的数据里，注释里写着原来的数（搜「犯错代价」）。
   3. 「破绽」：在这几个本里吃了一下该躲的（地上的范围、雷环、羽刺、潮水……坦克除外），身上留一层破绽（60 秒，再吃一下重新计时）；一分钟里吃到第三下起，每多一层多挨 DG_SCAR——
      偶尔失误一次能救回来，连着失误就倒，倒下记在他自己头上。同一下机制里连着挨（4 秒以内）算一次。队友格子上一个红点写着层数。
   4. 「越待越疼」：站在光束里（星陨遗迹的扫场光束）一下接一下挨的，连着挨的每一下比上一下多 DG_STAY——
      踩一脚马上出来不要紧，愣在里面不走（经常犯错的人「整个没反应过来」能愣十来秒）几秒就倒。
   5. 「首领更凶」：被首领该躲的招打中一下（同一下机制只算一次），这个首领这一场的伤害多 DG_RAGE（一直叠，团灭重来清掉）——
      一个人老吃机制，全队跟着挨更重的打；屏幕上写是谁吃的。九婴「九首连啼」漏一声它更凶，是同一个意思。
   野外、竞技场、战场、团本、北极天柜都不走这里。 */
const DG_AVK = { ruins: 1.6, xiong: 1.5, xuangong: 2.2, liubo: 1.75 };
const DG_SCAR = { ruins: .8, xiong: 1.5, xuangong: 3, liubo: 3.5 };
const DG_STAY = { ruins: .5 };
const DG_RAGE = { ruins: .05, xiong: .06, xuangong: .1, liubo: .035 };
const dgCostOn = (G, T) => G.kind === 'dungeon' && !G.raid ? T[G.dgId] || 0 : 0;
function dgAvK(G, u, z) { const k = dgCostOn(G, DG_AVK); if (!k || u.team !== 0 || (z.kind === 'cone' && u === G.tank)) return 1; return k }
/* 连着挨（两下之间不超过 gap 秒）：第 n 下乘 1 + n × DG_STAY */
function dgStay(G, u, gap) { const k = dgCostOn(G, DG_STAY); if (!k) return 1; const n = u.stayT !== undefined && G.t - u.stayT <= gap + .05 ? (u.stayN || 0) + 1 : 0; u.stayN = n; u.stayT = G.t; return 1 + n * k }
function dgScar(G, u, src) {
  const k = dgCostOn(G, DG_SCAR); if (!k || u === G.tank) return 1;
  const b = hasBuff(u, 'scar'), n = b ? b.n : 0; if (b && G.t - b.at < 4) return 1 + Math.max(0, n - 3) * k;      // 同一下机制里连着挨：照上一下算，不再叠
  addBuff(u, 'scar', 60, { n: n + 1, at: G.t });
  const B = src ? (src.kind === 'boss' ? src : src.sumBy ? G.byId[src.sumBy] : null) : null, r = dgCostOn(G, DG_RAGE);      // 首领更凶
  if (r && B && B.alive && B.kind === 'boss') { B.dmgK *= 1 + r; B.dgRage = (B.dgRage || 0) + 1; ev(G, { k: 'dgRage', u: B.id, t: u.id, n: B.dgRage }) }
  return 1 + Math.max(0, n - 2) * k;      // 一分钟里第三下起才多挨：偶尔失误一两次不要紧，接二连三就倒
}
/* 画面（40_render.js 的事件转过来；内核不调）：首领头上冒「更凶 ×n」，下面一行字写是谁吃的 */
function dgRageEv(G, e) { const B = G.byId[e.u], u = G.byId[e.t], P = G.player; if (B) ftext(B.x, B.y, 110, '更凶 ×' + e.n, '#ff7050', 13, { vx: 0 }); toast((u === P ? '你' : u ? u.name : '有人') + '吃了机制——首领更凶了（×' + e.n + '）', 'rage'); return true }

/* 24_bottal.js */
/* ================= 电脑队友点天赋（帮手「乙」，2026-12-15） =================
   原来副本、团本里的电脑队友只有职业的基础技能、没有天赋，秒伤只有玩家的三分之一上下。现在跟玩家一样点：
   · 主修按它在队里的位置挑：坦克（战士、圣骑士）点坦克系，治疗（牧师）在两个治疗系里挑一个，输出在本职业几个输出系里挑一个——
     按名字固定（同一个人每次都是那一系，不同的人分散开），不掷随机数，指纹只跟名字有关。
   · 点法跟 test/builds.js 一样：主修从上往下点满，剩下的点副系（主修是输出就挑另一个输出系，奇袭、炎例外；坦克、治疗挑下一系）。
     点数按自己的等级（talPoints：等级 − 1），不到 40 级的点得少。
   · 只换天赋带来的东西（技能栏、技能改动、天赋效果、暴击、护甲、威胁、位置加成、宠物）；强度和血量照旧按等级（天倾墟「装备跟玩家走」在这之上照乘）。
   · 坦克的技能栏一定留着挑衅（botKeep，见下面）。
   · 竞技场、战场的电脑自己有一套（庚的 arenaBuild、丁二的战场），不走这里。
   挂进旧流程：botSheet 末尾（20_sim.js）、raidSheet 传名字、子的 crewSheet 传名字、癸的 socialParty 换了人以后（botTalUnit）。 */
/* 队友点了天赋以后全队输出高了一截，副本、团本的怪（小怪、首领、召出来的）血量都乘 DG_TALK（mkMob 里乘 G.hpT），首领战的时长跟原来差不多。
   这个数先用 node test/talk.js 量（同一份代码里天赋关 / 开，不犯错的队伍、六个职业的玩家各打一遍：「点了天赋的全队首领战秒伤 ÷ 没点的」），
   再按 node test/skill.js 的通关时长微调到跟原来（队友没天赋，1.0）差不多。各系输出调过以后（甲拉平输出系）要重新量一次。
   BOT_TAL_ON 关掉 = 跟原来一样（队友不点天赋、怪血和挨打都不乘），测试对照用。
   电脑队友挨的打也乘 DG_TALD = [坦克, 别人]（dealDmg 里乘 G.dmgT，机制也算；玩家自己不乘）：坦克系的减伤、护佑的盾、输出系的「要命时不倒」「减伤」点上以后，
   首领战里全队挨的打少了三到六成，光加血量的话经常犯错的队伍也不倒人了（北极天柜 6/12 → 12/12）。talk.js 给一个起点（原来每秒挨的打 ÷ 点了天赋以后的），
   但护盾挡掉的不算在挨的打里，起点偏大，最后按 skill.js 四种队伍的通关率、团灭次数对到原来那张表。 */
let BOT_TAL_ON = 1;
const DG_TALK = { ruins: 1.24, xiong: 1.46, xuangong: 1.64, liubo: 2.2, tiangui: 2.16, youdu: 2.32, tianqing: 2.25 };
const DG_TALD = { ruins: [1.1, 1.1], xiong: [1.15, 1.25], xuangong: [1.1, 1.15], liubo: [1.2, 1.38], tiangui: [1.2, 2.85], youdu: [1.35, 1.7], tianqing: [1.1, 1.25] };
const dgTalK = id => BOT_TAL_ON ? DG_TALK[id] || 1 : 1, dgTalD = id => BOT_TAL_ON ? DG_TALD[id] || null : null;
/* 打在电脑队友身上的伤害乘多少：坦克一个数，别人一个数。玩家自己不乘（玩家的天赋本来就有，没变）。
   别人那个数只在首领战里乘（G.boss 还活着：小副本进了首领那一间、团本封了场）：量下来清小怪时输出、治疗挨的打点不点天赋差不多（×0.9），
   天赋让他们少挨的打主要在首领战（护盾、减伤、免死），小怪也乘的话不犯错的队伍在小怪堆里就倒人 */
const dgTalHit = (G, u) => u.kind !== 'bot' ? 1 : u === G.tank || (G.tanks && G.tanks.indexOf(u) >= 0) ? G.dmgT[0] : G.boss && G.boss.alive ? G.dmgT[1] : 1;
const BOT_ROLE = { warrior: 'tank', paladin: 'tank', priest: 'heal', mage: 'dps', hunter: 'dps', rogue: 'dps' };
const BOT_TAL_SUB = { rogue: { 0: 2 }, mage: { 0: 2 } };      // 跟 builds.js 的 SUB 一样：奇袭的副系挑影遁、炎的副系挑雷
function botHash(s) { let h = 0x811c9dc5; s = String(s || ''); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return h >>> 0 }
/* 主修哪一系：本职业里跟它位置一样的几系，按名字挑 */
function botTree(cls, name) {
  const T = TREE[cls], role = BOT_ROLE[cls] || CLS[cls].role, c = []; T.forEach((t, i) => { if ((t.role || 'dps') === role) c.push(i) });
  return c.length ? c[botHash(name) % c.length] : 0;
}
function botSub(cls, ti) { if (BOT_TAL_SUB[cls] && BOT_TAL_SUB[cls][ti] !== undefined) return BOT_TAL_SUB[cls][ti]; const T = TREE[cls], r = T[ti].role || 'dps'; for (let k = 1; k < 3; k++) { const j = (ti + k) % 3; if ((T[j].role || 'dps') === r) return j } return (ti + 1) % 3 }
/* 这个人点的哪一系（界面上显示用）：「冰」「守誓」…… */
const botSpecN = (cls, name) => TREE[cls] ? TREE[cls][botTree(cls, name)].n : '';
/* 坦克队友的技能栏一定留着挑衅：没有挑衅它就拉不回乱跑的怪（castSk 要技能在栏上），小怪全去打输出。
   原来天赋学到的新技能按玩家那套规矩（talRepSlot）会把挑衅顶掉，这里放回挑衅原来那一格，那一格上天赋学到的技能让出来。
   1.0.2 以后玩家那套规矩自己就不顶坦克的挑衅了（13_talents.js 的 tankKeeps / tankSlot），点出来的结果跟这里一样，这个留着兜底 */
const BOT_KEEP = { warrior: 'w_taunt', paladin: 'pl_taunt' };
function botKeep(ch) {
  const id = BOT_KEEP[ch.cls]; if (!id || (BOT_ROLE[ch.cls] || CLS[ch.cls].role) !== 'tank' || SK[id].lv > ch.lv || ch.bar.indexOf(id) >= 0) return;
  const i = CLS[ch.cls].sk.indexOf(id); if (i >= 0) ch.bar[i] = id;
}
/* 算一次（职业、等级、主修）的天赋结果，存起来 */
const BOT_TAL_C = {};
function botTalOf(cls, lv, ti, fac, race) {
  const key = cls + '|' + lv + '|' + ti; if (BOT_TAL_C[key]) return BOT_TAL_C[key];
  const mk = () => ({ cls, lv, tal: {}, bar: CLS[cls].sk.slice(), eq: {}, race: race || 'human', fac: fac || 'seal', name: '', pot: 0 }), ch = mk();
  for (const j of [ti, botSub(cls, ti)]) for (const t of TREE[cls][j].t) for (let i = 0; i < t.max; i++) talAdd(ch, t.id);
  botKeep(ch);
  const o = charStats(ch), b = charStats(mk());
  return BOT_TAL_C[key] = { tree: ti, mods: o.mods, flags: o.flags, sk: o.sk, thrK: o.thrK, dmgK: o.dmgK, petK: o.petK, spdK: o.spdK - b.spdK, regenK: o.regenK - b.regenK, rageK: o.rageK - b.rageK, role: o.role, dmgP: o.dmgP, healP: o.healP, pet: o.pet, crit: o.crit - b.crit, armor: o.armor - b.armor };
}
const botClone = o => JSON.parse(JSON.stringify(o));
/* 给一张电脑的表（botSheet 那样的）点上天赋：按 s.name 挑主修 */
function botTalSheet(s) {
  if (!BOT_TAL_ON || !TREE[s.cls] || talPoints(s.lv) <= 0) return s; const ti = botTree(s.cls, s.name), r = botTalOf(s.cls, s.lv, ti, s.fac, s.race);
  s.mods = botClone(r.mods); s.flags = botClone(r.flags); s.sk = r.sk.slice(); s.thrK = r.thrK; s.dmgK = r.dmgK; s.petK = r.petK; s.spdK = r.spdK; s.regenK = r.regenK; s.rageK = r.rageK;
  s.role = r.role; s.dmgP = r.dmgP; s.healP = r.healP; s.pet = r.pet; s.crit = (s.crit || 0) + r.crit; s.armor = Math.min(.6, (s.armor || 0) + r.armor); s.tree = ti; return s;
}
/* 场上已经有的电脑换了名字（癸的公会成员顶上来）：照新名字重新点一遍，别的（强度、血量、装备）不动 */
function botTalUnit(G, u) {
  if (!u || u.kind !== 'bot' || !TREE[u.cls]) return; const s = botTalSheet({ cls: u.cls, lv: u.lv, fac: u.fac, race: u.race, name: u.name, crit: .15, armor: BOT_ARM[u.cls], sk: u.sk }), C = CLS[u.cls];
  u.mods = s.mods; u.flags = s.flags; u.sk = s.sk.slice(); u.crit = s.crit; u.armor = s.armor; u.spd = C.spd * (1 + (s.spdK || 0)); if (C.res) u.resRegen = C.res.regen * (1 + (s.regenK || 0)); u.rageK = 1 + (s.rageK || 0); u.tree = s.tree;
  heroExtra(G, u, s);
}

/* 24_led.js */
/* ================= 伤害统计按来源记账（帮手「寅」，2026-12-15） =================
   副本、团本里每个人（玩家和电脑队友）打出的伤害、治疗按来源分开记：每个技能、普攻、契兽、天赋、药水、其他。只记账，不碰战斗：不调随机数、不改任何数，指纹不变。
   - 账本 G.led（只有 G.kind === 'dungeon' 才有：包 baseG）：m[单位 id] = { d: { 来源: 量 }, h: { 来源: 量 }, sd 伤害合计, sh 治疗合计（不含吸收）, ab 护盾吸收合计 }；
     cu / ck =「当前来源」（哪个人、哪个键）。内核里的钩子都写成 if (G.led) …，没装这个文件（node 里只装了一部分文件的测试）就什么都不做。
   - 怎么记：包 ev。dealDmg / healU 给 src.dmg / src.heal 加一笔的同时都会出一个 'dmg' / 'heal' 事件，事件里的量就是加的量（伤害是 v + abs，治疗是 v），
     按当前来源记一笔；当前来源不是这个人的，记「其他」。护盾吸收：'dmg' 事件的 abs 记到挂盾那个人的治疗里（挂盾的时候记下 u.shU 谁挂的 / u.shK 哪个技能）。
   - 当前来源怎么来：
     · 放技能：包 doSkill，期间来源 = 技能 id；放完给这次新出的飞行物、地面效果（G.fz）、陷阱、天赋放在地上的（u.t2z）标上 lsk = 技能；
       addBuff 挂上的（by 是当前这个人的：毒、流血、灼烧、回春……）也标上；毒、流血、灼魂、炎爆灼烧、汲取有「本家」技能（LED_HOME），会那一招的人挂的都算那一招。addProj 出的飞行物按当前来源标（普攻的箭、追击的火球跟着它的来源）。
     · 结算的时候按标签设来源：飞行物、地面、陷阱、身上的减益 / 增益每一跳、天赋的灼烧 / 春芽、天赋放在地上的——内核里每处加了一行 if (G.led) G.led.at(谁, 标签)。
     · 天赋改了用法、之后每一拍才打的（三叠浪、还光、飞蝗、朱雀、怒海）：放技能时给挂在身上的那一份标上技能，21_tal2.js 每一块前面加一行设来源；朱雀吐的火、三叠浪后两下按标签算。
     · 普攻（内核里加一行，怒溢跟着算普攻）、契兽（包 petTick、t2petBite）、天赋每一拍别的事（包 tal2Tick，记「天赋」；续上的毒不改原来算哪一招）、喝药（包 usePotion）、护盾到时的回血（包 wardEnd）、
       盾反弹回去的（包 dealDmg，只认盾反那一种调用）、盾破了的「反哺」（包 tal2Hit，算挂盾的那个技能）。
     · 每个单位的一拍（unitUpdate）、怪和电脑的 AI、首领机制每一拍、失误统计、副本每一拍：进去先清掉当前来源、出来再清，免得上一个来源串到别处。
   - 来源的键：技能 id；'auto' 普攻；'pet' 契兽；'tal' 天赋；'pot' 药水；'other' 其他（团本机制的反伤、对不上的）。
   - 换人（踢人招人把单位整个换成另一个人，dmg / heal 清零）：记账时发现合计比账上少，账也清掉。
   界面（点伤害统计表上的名字看详细）在 52_meter.js。 */
let LED_G = null;      /* 现在在跑的那一局（addBuff 没有 G，从这里拿） */
/* 持续伤害的「本家」技能：会这一招的人挂上的这种减益，不管是哪一招、哪个天赋续上的，都算这一招（毒算淬毒……）；不会这一招的按挂它的那一招算 */
const LED_HOME = { poison: 'r_poison', bleed: 'h_bite', sear: 'p_smite', pyro: 'm_pyro', drain: 'p_drain' };
function ledNew() { return { m: {}, cu: 0, ck: '', at(u, k) { this.cu = u || 0; this.ck = k || 'tal' } } }
function ledOf(L, id) { return L.m[id] || (L.m[id] = { d: {}, h: {}, sd: 0, sh: 0, ab: 0 }) }
const ledHero = u => !!(u && u.cls && CLS[u.cls]);
function ledBook(G, o) {
  const L = G.led;
  if (o.k === 'dmg') {
    if (o.abs > 0) { const tg = G.byId[o.t], S = tg && tg.shU ? G.byId[tg.shU] : null; if (ledHero(S)) { const A = ledOf(L, S.id); A.h[tg.shK] = (A.h[tg.shK] || 0) + o.abs; A.ab += o.abs } }      /* 护盾挡掉的算挂盾那个人的治疗 */
    const src = G.byId[o.s], v = o.v + (o.abs || 0); if (!ledHero(src) || !(v > 0)) return;
    const A = ledOf(L, src.id); if (src.dmg < A.sd + v - .5) { A.d = {}; A.sd = 0 }
    const k = L.cu === src.id && L.ck ? L.ck : 'other'; A.d[k] = (A.d[k] || 0) + v; A.sd += v;
  } else {
    const src = G.byId[o.s]; if (!ledHero(src) || !(o.v > 0)) return;
    const A = ledOf(L, src.id); if (src.heal < A.sh + o.v - .5) { A.h = {}; A.sh = 0; A.ab = 0 }
    const k = L.cu === src.id && L.ck ? L.ck : 'other'; A.h[k] = (A.h[k] || 0) + o.v; A.sh += o.v;
  }
}
/* 这次新出的飞行物、地面效果、陷阱、天赋放在地上的，标上来源（id 是 G.nid 发的，比进来时大的就是新的） */
function ledTag(G, u, k, n0) {
  const S = u.t2s, sk = k !== 'tal' && k !== 'pet' && k !== 'pot' && k !== 'auto';
  for (const p of G.proj) if (!(p.id < n0) && p.s === u.id && !p.lsk) p.lsk = (p.t2bird && S && S.phx && S.phx.lsk) || k;      /* 朱雀吐的火：算朱雀那一招 */
  for (const f of G.fz) if (!(f.id < n0) && f.by === u.id && !f.lsk) f.lsk = k;
  for (const t of G.traps) if (!(t.id < n0) && t.by === u.id && !t.lsk) t.lsk = k;
  if (u.t2z) for (const z of u.t2z) if (!z.lsk) z.lsk = k;
  if (S && sk) { for (const nm of ['quake', 'rl', 'loc', 'phx']) if (S[nm] && typeof S[nm] === 'object' && !S[nm].lsk) S[nm].lsk = k; if (S.bz && !S.bzK) S.bzK = k }      /* 天赋改了用法的技能挂在身上、之后每一拍才打的：三叠浪、还光、飞蝗、朱雀、怒海 */
}
/* 在「u 的 k」这个来源下跑 fn；tag：跑完给新出的东西标来源、谁的护盾是这次挂上的 */
function ledRun(G, u, k, fn, self, args, tag) {
  const L = G.led; if (!L) return fn.apply(self, args);
  LED_G = G; const cu = L.cu, ck = L.ck, n0 = G.nid;
  if (tag && u) for (const p of G.party) { p.shP = p.shield; p.shTP = p.shieldT }
  L.cu = u ? u.id : 0; L.ck = k;
  try { return fn.apply(self, args) }
  finally { if (tag && u) { ledTag(G, u, k, n0); for (const p of G.party) if (p.shield > p.shP || p.shieldT > p.shTP) { p.shU = u.id; p.shK = k } } L.cu = cu; L.ck = ck }
}
/* 清掉当前来源再跑（出来也清） */
function ledClean(G, fn, self, args) { const L = G.led; if (!L) return fn.apply(self, args); L.cu = 0; try { return fn.apply(self, args) } finally { L.cu = 0 } }
/* —— 包内核的函数（没有的就不包：node 里有的测试只装了一部分文件） —— */
if (typeof baseG === 'function') { const f = baseG; baseG = function (kind, seed, opts) { const G = f(kind, seed, opts); if (kind === 'dungeon') G.led = ledNew(); return G } }
if (typeof ev === 'function') { const f = ev; ev = function (G, o) { if (G.led && (o.k === 'dmg' || o.k === 'heal')) ledBook(G, o); return f(G, o) } }
if (typeof tickG === 'function') { const f = tickG; tickG = function (G) { LED_G = G.led ? G : null; if (G.led) G.led.cu = 0; return f.apply(this, arguments) } }
if (typeof doSkill === 'function') { const f = doSkill; doSkill = function (G, u, id) { return ledRun(G, u, id, f, this, arguments, 1) } }
if (typeof petTick === 'function') { const f = petTick; petTick = function (G, u) { return ledRun(G, u, 'pet', f, this, arguments, 0) } }
if (typeof tal2Tick === 'function') { const f = tal2Tick; tal2Tick = function (G, u) { const r = ledRun(G, u, 'tal', f, this, arguments, 1); if (G.led && u.t2s && !u.t2s.bz) u.t2s.bzK = 0; return r } }
if (typeof tal2Quake === 'function') { const f = tal2Quake; tal2Quake = function (G, u) { const q = u.t2s && u.t2s.quake; return q && q.lsk ? ledRun(G, u, q.lsk, f, this, arguments, 0) : f.apply(this, arguments) } }      /* 三叠浪后两下：算放它的那一招 */
if (typeof t2petBite === 'function') { const f = t2petBite; t2petBite = function (G, u) { return ledRun(G, u, 'pet', f, this, arguments, 0) } }      /* 契兽咬完的溅射：算契兽 */
if (typeof usePotion === 'function') { const f = usePotion; usePotion = function (G, P) { return ledRun(G, P, 'pot', f, this, arguments, 0) } }
if (typeof wardEnd === 'function') { const f = wardEnd; wardEnd = function (G, u) { if (!G.led || !u.wardBy) return f.apply(this, arguments); return ledRun(G, G.byId[u.wardBy] || null, u.shU === u.wardBy && u.shK ? u.shK : 'tal', f, this, arguments, 0) } }
if (typeof dealDmg === 'function') { const f = dealDmg; dealDmg = function (G, src, tg, amt, o) {      /* 盾反：挨打的战士把一半弹回去，那时候的来源是打他的怪的 */
  if (G.led && o && o.thr === 2 && o.nocrit && src && G.led.cu !== src.id && ledHero(src)) { const b = hasBuff(src, 'reflect'); if (b) return ledRun(G, src, b.lsk || 'w_reflect', f, this, arguments, 0) }
  return f.apply(this, arguments) } }
if (typeof tal2Hit === 'function') { const f = tal2Hit; tal2Hit = function (G, src, tg, d, crit, o, abs) {      /* 反哺：盾被打破，挂盾的人给他回一点（那时候的来源是打人的怪的） */
  if (G.led && abs > 0 && tg && tg.t2ward && tg.shield <= 0 && G.led.cu !== tg.t2ward) { const w = G.byId[tg.t2ward]; if (ledHero(w)) return ledRun(G, w, tg.shU === w.id && tg.shK ? tg.shK : 'tal', f, this, arguments, 0) }
  return f.apply(this, arguments) } }
if (typeof addBuff === 'function') { const f = addBuff; addBuff = function (u, id, t, o) {
  const b = f(u, id, t, o), G = LED_G, L = G && G.led; if (!L || !b || !o || o.by === undefined) return b;
  const hm = LED_HOME[id], w = hm ? G.byId[o.by] : null; if (w && w.sk && w.sk.indexOf(hm) >= 0) b.lsk = hm;
  else if (L.cu && L.ck && o.by === L.cu && !(L.ck === 'tal' && b.lsk)) b.lsk = L.ck;      /* 天赋每一拍续上的不改原来算哪一招 */
  return b } }
if (typeof addProj === 'function') { const f = addProj; addProj = function (G, src) { const r = f.apply(this, arguments), L = G.led; if (L && L.cu && L.ck && src && L.cu === src.id) { const p = G.proj[G.proj.length - 1]; if (p && p.s === src.id && !p.lsk) p.lsk = L.ck } return r } }
if (typeof unitUpdate === 'function') { const f = unitUpdate; unitUpdate = function (G) { return ledClean(G, f, this, arguments) } }
if (typeof mobAI === 'function') { const f = mobAI; mobAI = function (G) { return ledClean(G, f, this, arguments) } }
if (typeof botAI === 'function') { const f = botAI; botAI = function (G) { return ledClean(G, f, this, arguments) } }
if (typeof mechTick === 'function') { const f = mechTick; mechTick = function (G) { return ledClean(G, f, this, arguments) } }
if (typeof skillTick === 'function') { const f = skillTick; skillTick = function (G) { return ledClean(G, f, this, arguments) } }
if (typeof dungeonTick === 'function') { const f = dungeonTick; dungeonTick = function (G) { return ledClean(G, f, this, arguments) } }

/* 25_char.js */
/* ================= 角色：面板、经验、任务、掉落、掷点、挂机、存档 =================
   这一层不在战斗内核里：内核报「杀了什么」，这里算给多少经验、掉什么、任务走到哪。 */
const BAG_MAX = 24, POT_MAX = 20, POT_PRICE = 8, CHAR_MAX = 4;
const DAY_XP = 12000;                 // 1–9 级每天打怪能拿的足额经验；超过以后只给一成（任务经验不算在里面）
const dayXp = lv => lv < 10 ? DAY_XP : (lv < 20 ? 100 : 100 + 2 * (lv - 20)) * (45 + 12 * lv);      // 10 级起：每天足额 = 100 只同级怪的经验（10 级 16,500，19 级 27,300）；20 级起每级多 2 只，正好是升一级要的量（20 级 28,500，29 级 46,374）
const IDLE_PER_H = 4, IDLE_MAX_H = 12;      // 离线挂机：每小时顶 4 只同级怪，最多攒 12 小时
let SAVE = { v: 1, chars: [], cur: -1, set: { snd: 1, low: 0 }, cid: '' }, CH = null, MRND = Math.random;
/* 升一级要的经验。1–9 级是原来那条二次曲线；10 级起改成平缓的：每级 = 同级怪 80 只起、每级多 2 只（原来那条到 19 级要 312 只，太陡） */
const xpNeed = L => Math.round((45 + 12 * L) * (L < 10 ? 3 + 2 * L + .75 * L * L : 80 + 2 * (L - 10)));
const mobXp = (m, L) => { const d = m - L; return Math.round((45 + 12 * m) * (d <= -5 ? .1 : d <= -3 ? .5 : d >= 3 ? 1.2 : 1)) };
const tierOf = lv => clamp(Math.floor((lv - 1) / 2), 0, TIER_MAX);      // 绿装的档：每两级一档，0–9
function dayKey(t) { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() }
function newChar(fac, race, cls, name) {
  const C = CLS[cls];
  return { id: Date.now().toString(36) + Math.floor(MRND() * 1e6).toString(36), fac, race, cls, name, lv: 1, xp: 0, gold: 0, pot: 0, eq: { weapon: 'w_' + C.wt, chest: 'w_' + C.at + '_chest', legs: 'w_' + C.at + '_legs', feet: 'w_' + C.at + '_feet' }, bag: [], tal: {}, bar: C.sk.slice(), tv: TAL_VER,
    q: {}, qd: {}, day: { k: 0, xp: 0 }, last: Date.now(), dg: {}, pity: 0, kills: 0, seen: {} };
}
/* 试玩角色：直接 10 级、一身绿装、天赋点没用，能马上进副本 */
function testChar(fac, race, cls) {
  const ch = newChar(fac, race, cls, '试玩' + clsN(cls, fac)); ch.lv = 10; ch.gold = 200; ch.pot = 10; ch.test = 1;
  for (const s of SLOTS) ch.eq[s] = s === 'trinket' ? 'g_trk_2' : greenFor(cls, s, 4);
  for (const Q of QUEST) if (Q.id !== 'q12' && (Q.zone || 'wastes') === 'wastes') ch.qd[Q.id] = 1;      /* 只算陨星荒原（1–10 级）的任务做完；以前写成「全部」，加了青岚泽以后 10–20 级的任务也被标成做完了 */
  ch.qfix = 1; return ch;
}
/* —— 面板：把等级、装备、天赋算成内核要的一张表 —— */
function talSpent(ch, tree) { let n = 0; for (const id in ch.tal) if (TAL[id] && TAL[id].cls === ch.cls && (tree === undefined || TAL[id].tree === tree)) n += ch.tal[id]; return n }
/* 哪一系点得最多，进副本就按那一系的位置；一点没点按职业默认 */
function roleOfChar(ch) { const C = CLS[ch.cls], trs = TREE[ch.cls]; let best = -1, bn = 0; trs.forEach((t, i) => { const n = talSpent(ch, i); if (n > bn) { bn = n; best = i } }); return best >= 0 && trs[best].role ? trs[best].role : C.role }
const ROLE_N = { tank: '坦克', heal: '治疗', dps: '输出' };
function charStats(ch) {
  const C = CLS[ch.cls]; let pw = 16 + 5 * ch.lv, sta = 30 + 5 * ch.lv, arm = C.arm0 * 100, crit = 5, il = 0, tier = 0;
  for (const s of SLOTS) { const it = ITEM[ch.eq[s]]; if (!it) continue; pw += it.pow; sta += it.sta; arm += it.arm; crit += it.crit; il += it.il; if (s === 'chest') tier = it.q >= 2 ? 5 : (it.tier || 0) }
  /* 外观档次：看头、胸、武器三件。两件蓝装以上 = 高阶；一件蓝装或胸甲是三档以上的绿装 = 精良；其余普通 */
  let blue = 0; for (const k of ['head', 'chest', 'weapon']) { const it = ITEM[ch.eq[k]]; if (it && it.q >= 2) blue++ }
  const lookT = blue >= 2 ? 2 : blue >= 1 || tier >= 3 ? 1 : 0, R = RACE[ch.race] || {};
  const o = { cls: ch.cls, name: ch.name, lv: ch.lv, race: ch.race, fac: ch.fac, mods: {}, flags: {}, thrK: 0, dmgK: 0, petK: 0, spdK: R.spd || 0, regenK: R.regen || 0, rageK: R.regen || 0, pot: ch.pot, gear: { tier, look: lookT, wq: ITEM[ch.eq.weapon] ? ITEM[ch.eq.weapon].q : 0, head: !!ch.eq.head, eq: { weapon: ch.eq.weapon, head: ch.eq.head, chest: ch.eq.chest, hands: ch.eq.hands, legs: ch.eq.legs, feet: ch.eq.feet } } };      // eq：身上看得见的六件，人物按这个一件件画（29b_wear.js）
  pw = pw * (1 + (R.pw || 0)); sta = sta * (1 + (R.sta || 0)); arm += R.arm || 0; crit += R.crit || 0;
  if (R.moveCd) for (const id of C.sk) if (MOVE_SK[id]) (o.mods[id] || (o.mods[id] = {})).cd = -SK[id].cd * R.moveCd;
  for (const id in ch.tal) {
    const t = TAL[id], n = ch.tal[id]; if (!t || !n) continue;
    if (t.stat === 'arm') arm += t.v * n * 100; else if (t.stat === 'crit') crit += t.v * n * 100; else if (t.stat) o[t.stat + 'K'] += t.v * n;
    if (t.flag) o.flags[t.flag] = (o.flags[t.flag] || 0) + n;      // 多点的 flag：值就是点了几点（0.6 的都是 1 点，照旧是 1）
    if (t.sk) { const m = o.mods[t.sk] || (o.mods[t.sk] = {}); for (const k of ['dmg', 'cd', 'cost', 'cast', 'dur']) if (t[k]) m[k] = (m[k] || 0) + t[k] * n; if (t.cdSet !== undefined) m.cdSet = t.cdSet }
  }
  o.role = roleOfChar(ch); o.dmgP = (1 + o.dmgK) * (o.role === 'dps' && C.role !== 'dps' ? OFF_DPS[ch.cls] || 1 : 1); o.healP = o.role === 'heal' && C.role !== 'heal' ? OFF_HEAL[ch.cls] || 1 : 1;
  if (o.role === 'dps' && C.role !== 'dps') o.dmgP *= offLvK(ch.cls, ch.lv);      /* 输出战士的补偿按等级打折（13_talents.js） */
  o.pet = ch.cls === 'hunter' && talSpent(ch, 1) > 0 ? 1 + o.petK : 0;
  pw = Math.round(pw); sta = Math.round(sta); o.power = pw; o.sta = sta; o.pow = pw / 100; o.hpMax = Math.round(C.hp * sta / 100); o.armor = Math.min(.6, arm / 100); o.crit = crit / 100; o.il = Math.round(il / SLOTS.length * 10) / 10;
  o.sk = ch.bar.map(id => SK[id].lv <= ch.lv ? id : ''); o.sk.push(C.buff && SK[C.buff].lv <= ch.lv ? C.buff : '');      // 第七个：职业的增益技能
  return o;
}
/* —— 经验 —— */
function gainXp(ch, v, src) {
  if (ch.lv >= LV_CAP || v <= 0) return { v: 0, up: 0, thin: 0 }; let thin = 0;
  if (src === 'kill') { const k = dayKey(Date.now()); if (ch.day.k !== k) ch.day = { k, xp: 0 }; const left = Math.max(0, dayXp(ch.lv) - ch.day.xp), full = Math.min(v, left); ch.day.xp += v; if (full < v) { thin = 1; v = full + Math.round((v - full) * .1) } }
  ch.xp += v; let up = 0; while (ch.lv < LV_CAP && ch.xp >= xpNeed(ch.lv)) { ch.xp -= xpNeed(ch.lv); ch.lv++; up++ }
  if (up) lvLearn(ch);      /* 升了级学到等级技能：输出位置的战士放上技能栏（13_talents.js） */
  if (ch.lv >= LV_CAP) ch.xp = 0; return { v, up, thin };
}
/* —— 背包、装备 —— */
const itemScore = it => it ? it.pow * 1.5 + it.sta + it.arm * 1.2 + it.crit * 2 + it.il * .01 : -1;
const isUp = (ch, id) => { const it = ITEM[id]; return canUse(ch.cls, it) && itemScore(it) > itemScore(ITEM[ch.eq[it.slot]]) + .001 };
const hasItem = (ch, id) => ch.bag.indexOf(id) >= 0 || SLOTS.some(s => ch.eq[s] === id);
function addItem2(ch, id) { if (ch.bag.length >= BAG_MAX) { ch.gold += ITEM[id].price; return 'sold' } ch.bag.push(id); return 'bag' }
function equip(ch, bi) { const id = ch.bag[bi], it = ITEM[id]; if (!it || !canUse(ch.cls, it)) return false; const old = ch.eq[it.slot]; ch.eq[it.slot] = id; if (old) ch.bag[bi] = old; else ch.bag.splice(bi, 1); return true }
function equipBest(ch) { let n = 0; for (let go = true; go;) { go = false; for (let i = 0; i < ch.bag.length; i++) if (isUp(ch, ch.bag[i])) { equip(ch, i); n++; go = true; break } } return n }
function sellAt(ch, bi) { const it = ITEM[ch.bag[bi]]; if (!it) return 0; ch.bag.splice(bi, 1); ch.gold += it.price; return it.price }
function sellJunk(ch) { let g = 0, n = 0; for (let i = ch.bag.length - 1; i >= 0; i--) if (!isUp(ch, ch.bag[i])) { g += sellAt(ch, i); n++ } return { g, n } }
function buyPot(ch, n) { n = Math.min(n, POT_MAX - ch.pot, Math.floor(ch.gold / POT_PRICE)); if (n <= 0) return 0; ch.pot += n; ch.gold -= n * POT_PRICE; return n }
/* —— 天赋 —— */
const talLeft = ch => talPoints(ch.lv) - talSpent(ch);
const talNeed = t => TAL_NEED[t.row || 0];      // 这一系要先投几点才能点它（3 / 5 / 10 / 15 / 20，表在 13_talents.js）
function talCan(ch, id) { const t = TAL[id]; if (!t || t.cls !== ch.cls || talLeft(ch) <= 0 || (ch.tal[id] || 0) >= t.max) return false; return talSpent(ch, t.tree) >= talNeed(t) }
function talAdd(ch, id) {
  if (!talCan(ch, id)) return false; ch.tal[id] = (ch.tal[id] || 0) + 1; const t = TAL[id];
  if (t.learn && ch.bar.indexOf(t.learn) < 0) { let i = ch.bar.indexOf(t.rep); if (i >= 0 && tankKeeps(ch, t.rep)) i = tankSlot(ch); else if (i < 0) i = talRepSlot(ch, t); if (i >= 0) ch.bar[i] = t.learn }      // 新学的技能先顶掉一个，技能页里可以自己换；坦克位置不顶挑衅（13_talents.js 的 tankSlot）
  lvLearn(ch);      /* 点成了输出位置：等级技能放上技能栏 */
  tankTaunt(ch);      /* 点成了坦克位置：被天赋技能顶掉的挑衅放回来（乙） */
  return true;
}
/* 现在会的主动技能：职业的六个 + 天赋学到的 */
function knownSkills(ch) { const a = CLS[ch.cls].sk.concat(lvSkills(ch)); for (const id in ch.tal) if (ch.tal[id] > 0 && TAL[id] && TAL[id].cls === ch.cls && TAL[id].learn) a.push(TAL[id].learn); return a }
function barSwap(ch, slot, id) { lvMark(ch, slot, id); tkMark(ch, slot, id); const j = ch.bar.indexOf(id); if (j >= 0) { ch.bar[j] = ch.bar[slot]; ch.bar[slot] = id } else ch.bar[slot] = id }
function talFix(ch) { if (ch.tv !== TAL_VER) { ch.tal = {}; ch.bar = CLS[ch.cls].sk.slice(); ch.tv = TAL_VER } const k = knownSkills(ch); ch.bar = ch.bar.map((id, i) => k.indexOf(id) >= 0 ? id : CLS[ch.cls].sk[i]); lvLearn(ch); return ch }
const respecCost = ch => 10 * ch.lv;
function talReset(ch) { if (!talSpent(ch) || ch.gold < respecCost(ch)) return false; ch.gold -= respecCost(ch); ch.tal = {}; ch.bar = CLS[ch.cls].sk.slice(); delete ch.tkOff; lvLearn(ch); return true }
/* —— 任务 —— */
const QBY = {}; for (const Q of QUEST) QBY[Q.id] = Q;
const qNeed = Q => Q.obj.n || 1;
function qState(ch, Q) { if (ch.qd[Q.id]) return 'done'; const s = ch.q[Q.id]; if (s) return s.n >= qNeed(Q) ? 'ready' : 'on'; if ((Q.pre && !ch.qd[Q.pre]) || ch.lv < Q.lv) return 'locked'; return 'avail' }
function qAt(ch, npc) { const out = []; for (const Q of QUEST) if (Q.npc === npc) { const st = qState(ch, Q); if (st === 'avail' || st === 'on' || st === 'ready') out.push({ Q, st }) } const w = { ready: 0, avail: 1, on: 2 }; out.sort((a, b) => w[a.st] - w[b.st]); return out }
function qAccept(ch, id) { const Q = QBY[id]; if (qState(ch, Q) !== 'avail') return false; ch.q[id] = { n: Q.obj.k === 'talk' ? 1 : 0, got: [] }; return true }
function qRewardItem(ch, Q) { const r = Q.rew; return r.q5 ? 'b_q5_' + CLS[ch.cls].wt : r.bw ? r.bw + CLS[ch.cls].wt : r.trk ? r.trk : r.slot ? greenFor(ch.cls, r.slot, r.t) : '' }
function qTurnIn(ch, id) {
  const Q = QBY[id]; if (qState(ch, Q) !== 'ready') return null; delete ch.q[id]; ch.qd[id] = 1; const r = Q.rew, it = qRewardItem(ch, Q), out = { xp: 0, up: 0, gold: r.gold || 0, item: it, pot: r.pot || 0, worn: 0 };
  ch.gold += out.gold; if (r.pot) ch.pot = Math.min(POT_MAX, ch.pot + r.pot);
  if (it) { addItem2(ch, it); if (isUp(ch, it)) { equip(ch, ch.bag.lastIndexOf(it)); out.worn = 1 } }      // 任务给的装备比身上好就直接换上
  const g = gainXp(ch, r.xp, 'quest'); out.xp = g.v; out.up = g.up; return out;
}
function qBump(ch, id, n) { const s = ch.q[id], Q = QBY[id]; if (!s || s.n >= qNeed(Q)) return null; s.n = Math.min(qNeed(Q), s.n + (n || 1)); return { Q, n: s.n, need: qNeed(Q), done: s.n >= qNeed(Q) } }
function qOnKill(ch, mob) {
  const out = [];
  for (const id in ch.q) { const o = QBY[id].obj; let r = null;
    if (o.k === 'kill' && o.mobs.indexOf(mob) >= 0) r = qBump(ch, id);
    else if (o.k === 'collect' && o.mobs.indexOf(mob) >= 0 && MRND() < o.p) r = qBump(ch, id);
    else if ((o.k === 'elite' || o.k === 'boss') && o.mob === mob) r = qBump(ch, id);
    if (r) out.push(r) }
  return out;
}
/* 任务要去的地方：正在做的指向目标，做完了指回营地 */
function qWhere(ch, Q) {
  const Z = ZONES[qZone(Q)], st = qState(ch, Q), camp = Z.camp[ch.fac]; if (st === 'ready' || st === 'avail') { const n = NPC[ch.fac].find(p => p.id === Q.npc); return [camp[0] + n.dx, camp[1] + n.dy] }      // 按任务所在的那张图找
  const at = Q.obj.at; if (at === 'gate' && Z.gate) return Z.gate; if (Z.spots && Z.spots[at]) return Z.spots[at]; const e = Z.elites.find(e => e.mob === at); if (e) return [e.x, e.y];
  let best = null, bd = 1e9; for (const A of Z.areas) if (A.id === at || A.id.indexOf(at) === 0) { const d = len2(A.x - camp[0], A.y - camp[1]); if (d < bd) { bd = d; best = A } }
  return best ? [best.x, best.y] : camp;
}
function qTrack(ch, zone) { const out = []; for (const id in ch.q) { const Q = QBY[id], s = ch.q[id], o = Q.obj, nd = qNeed(Q); if (zone && qZone(Q) !== zone) continue; out.push({ Q, done: s.n >= nd, txt: Q.n + (s.n >= nd ? '（回去交）' : o.k === 'kill' || o.k === 'collect' || o.k === 'relic' ? ' ' + s.n + '/' + nd : '') }) } return out }
/* —— 打死一只怪：经验、金币、掉落、任务 —— */
function lootGreen(ch, lv) { const s = ['weapon', 'head', 'chest', 'hands', 'legs', 'feet', 'ring'][Math.floor(MRND() * 7)]; return greenFor(ch.cls, s, tierOf(lv)) }
const ELITE_DROP = { greymane: 'b_greymane', hook: 'b_hook', shardmom: 'b_shardmom' };
function onKill(ch, e, inDg) {
  const out = { xp: 0, up: 0, thin: 0, gold: 0, items: [], q: [] }; ch.kills++;
  if (!inDg) { const g = gainXp(ch, Math.round(mobXp(e.lv, ch.lv) * (e.elite ? 4 : 1) * (e.sum ? .3 : 1)), 'kill'); out.xp = g.v; out.up = g.up; out.thin = g.thin }
  out.gold = Math.max(1, Math.round((1 + e.lv * .5) * (e.elite ? 6 : e.boss ? 10 : 1) * (e.sum ? .3 : 1) * (.7 + MRND() * .6))); ch.gold += out.gold;
  if (!inDg && !e.sum) {
    if (e.elite) { const b = ELITE_DROP[e.mob] || MOB[e.mob].drop; out.items.push(b && !hasItem(ch, b) ? b : lootGreen(ch, e.lv)) }
    else if (MRND() < .11) out.items.push(lootGreen(ch, e.lv));
    for (const id of out.items) addItem2(ch, id);
  }
  out.q = qOnKill(ch, e.mob); return out;
}
/* —— 副本掷点：谁的职业用得上谁掷，没人用得上就都掷；点数最大的拿走 —— */
function rollLoot(ch, boss, party) {
  const tab = DROP[boss], mine = tab.filter(o => canUse(ch.cls, o)), first = !ch.dg[boss], picks = [];
  if (mine.length) picks.push(mine[Math.floor(MRND() * mine.length)]);
  const rest = tab.filter(o => picks.indexOf(o) < 0); picks.push(rest[Math.floor(MRND() * rest.length)]);
  const N3 = DROP_N[boss]; if (N3) while (picks.length < N3) { const r3 = tab.filter(o => picks.indexOf(o) < 0); if (!r3.length) break; picks.push(r3[Math.floor(MRND() * r3.length)]) }      /* 团本的首领掉三件 */
  ch.dg[boss] = (ch.dg[boss] || 0) + 1;
  if (N3) raidMark(ch, boss);      /* 团本：记进这一周的进度 */
  return picks.map((it, pi) => {
    const need = party.filter(p => canUse(p.cls, it)), greed = !need.length, pool = greed ? party : need, rolls = [];
    for (const p of pool) {
      const me = p.kind === 'pc';
      if (me && hasItem(ch, it.id)) { rolls.push({ n: p.name, cls: p.cls, race: p.race, fac: p.fac, me: 1, v: 0, pass: '已经有了' }); continue }
      if (!me && !greed && (MRND() < .4 || (first && pi === 0 && canUse(ch.cls, it)))) { rolls.push({ n: p.name, cls: p.cls, race: p.race, fac: p.fac, me: 0, v: 0, pass: first && pi === 0 ? '让给你' : '用不上，放弃' }); continue }
      const base = 1 + Math.floor(MRND() * 100), bonus = me && !greed ? ch.pity : 0; rolls.push({ n: p.name, cls: p.cls, race: p.race, fac: p.fac, me: me ? 1 : 0, v: base + bonus, base, bonus });
    }
    let win = -1, bv = 0; rolls.forEach((r, i) => { if (r.v > bv || (r.v === bv && r.v > 0 && r.me)) { bv = r.v; win = i } });
    const meR = rolls.find(r => r.me), won = win >= 0 && rolls[win].me === 1;
    if (won) { addItem2(ch, it.id); if (!greed) ch.pity = 0 } else if (meR && meR.v > 0 && !greed) ch.pity = Math.min(40, ch.pity + 10);
    return { id: it.id, greed, rolls, win, won, up: won && isUp(ch, it.id) };
  });
}
/* —— 离线挂机 —— */
function idleCalc(ch, now) {
  const h = Math.min(IDLE_MAX_H, (now - ch.last) / 3600e3); if (!(h >= .15)) return null;
  const k = h * IDLE_PER_H, out = { h, xp: 0, up: 0, gold: Math.round(k * (1 + ch.lv * .5) * 1.5), items: [] }; ch.gold += out.gold;
  const g = gainXp(ch, Math.round(k * (45 + 12 * ch.lv)), 'idle'); out.xp = g.v; out.up = g.up;
  const n = Math.floor(k / 12 + MRND() * .999); for (let i = 0; i < n; i++) { const id = lootGreen(ch, ch.lv); out.items.push(id); addItem2(ch, id) }
  ch.last = now; return out;
}
/* —— 存档 —— */
function saveGame() { return false }
function loadGame() { return SAVE }
/* 修 0.7–0.8 建的试玩角色：那时把青岚泽的任务也标成了做完，接不到任务没法升级。试玩角色不可能真做过这些（标成做完就接不了），全部还原成没做 */
function qFixTest(c) { if (!c.test || c.qfix) return; for (const Q of QUEST) if ((Q.zone || 'wastes') !== 'wastes' && c.qd[Q.id]) delete c.qd[Q.id]; c.qfix = 1 }
/* 1.0.2 以前的坦克：点了副系的断岳、狂暴、普照、审判，挑衅被顶掉了。读档时放回来一次（13_talents.js 的 tankTaunt：放进坦克用不上的格子，没有这种格子就不动；记 tkFix，以后不再管） */
function tkFix(c) { if (c.tkFix) return; tankTaunt(c); c.tkFix = 1 }
function pickChar(i) { SAVE.cur = i; CH = SAVE.chars[i] || null; return CH }
function addChar(ch) { if (SAVE.chars.length >= CHAR_MAX) return false; lvLearn(ch); SAVE.chars.push(ch); pickChar(SAVE.chars.length - 1); saveGame(); return true }
function delChar(i) { SAVE.chars.splice(i, 1); SAVE.cur = -1; CH = null; saveGame() }
/* —— 团本的每周进度：每周一（本地时间）重置；打倒的首领记在角色身上 ch.raid = { wk: 这周一的日期数, done: [首领键…] }（老存档没有这个字段，读的时候补） —— */
function weekKey(t) { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayKey(d.getTime()) }
function raidWeek(ch) { const wk = weekKey(Date.now()); if (!ch.raid || ch.raid.wk !== wk || !Array.isArray(ch.raid.done)) ch.raid = { wk, done: [] }; return ch.raid }
function raidMark(ch, boss) { const r = raidWeek(ch); if (r.done.indexOf(boss) < 0) r.done.push(boss) }
function raidBosses(id) { const out = []; for (const S of DUNGEON[id].stages) if (S.boss) out.push(S.boss); return out }
/* 进团本从第几关开始：这周一个没打从头来；打过的直接到下一个没打的首领那一关；全打完了返回 -1 */
function raidFrom(ch, id) {
  const D = DUNGEON[id]; if (!D || !D.raid) return 0; const done = raidWeek(ch).done; if (!done.length) return 0;
  for (let i = 0; i < D.stages.length; i++) { const b = D.stages[i].boss; if (b && done.indexOf(b) < 0) return i } return -1;
}

/* 《开荒》单场试玩入口。在独立闭包里使用原版战斗规则，不读取或创建任何存档。 */
const sampleStart = {
  warrior: [-165,30,.78], priest: [-340,135,.84], mage: [-60,285,0],
  hunter: [325,165,.64], rogue: [175,20,.61]
};
// 巨像体型远大于普通怪物，把近战位留在两臂下方，减少立绘对队员的遮挡。
// 激光散开后重新站回扇形阵。水晶、光束、躲红圈和碎片优先，治疗先救人。
const sampleBotPos = botPos;
botPos = function(g,u,tg,anchor){
  if (tg && tg === g.boss && tg.mob === 'golem') {
    if (u.cls === 'warrior' || u.cls === 'rogue') {
      const a = u.cls === 'warrior' ? 2.72 : .4;
      moveTo(u, tg.x+dcos(a)*(tg.r+33), tg.y+dsin(a)*(tg.r+33), 9);
      return true;
    }
    if (!g.beam && !g.zones.length && !g.pads.some(p=>p.on>0) &&
        !u.cast && !(u.cls==='priest' && g.party.some(p=>p.alive&&p.hp<p.hpMax*.75))) {
      const [x,y] = sampleStart[u.cls];
      if (len2(x-u.x,y-u.y)>55 && len2(tg.x-x,tg.y-y)<430){
        u.ai.goal=null;
        return moveTo(u,x,y,30);
      }
    }
  }
  return sampleBotPos(g,u,tg,anchor);
};
const sampleDuty = setIntrDuty;
setIntrDuty = function(g,b){
  sampleDuty(g,b);
  // 优先交给法师。法师阵亡或打断技能无法及时转好，队友才会接手。
  if(b.mob==='golem'){
    const ready = g.player.alive && !(g.player.cds.m_counter > 2.4);
    g.intr.who = ready ? 'player':'bots';
    g.intr.backup = 0;
  }
};

function sampleEncounter(seed = 42){
  const ch = testChar('seal','human','mage');
  ch.name = '星野'; ch.pot = 8;
  const g = newDungeon(charStats(ch), 'ruins', seed, {auto:false});
  g.stageI = g.dg.stages.findIndex(s=>s.boss==='golem')-1;
  nextStage(g);
  g.ev.length = 0;
  g.character = ch;
  const b = g.boss;
  b.x = b.px = b.hx = 0; b.y = b.py = b.hy = -50;
  b.face = 2.72; b.r = 108;
  // 试玩版把高手的操作收益前置，同时将首领战收束在约 80 秒。
  b.hp = b.hpMax = 134000;
  b.def = { ...b.def, enrage:100 };
  for (const ab of b.abil) {
    const startAt = {cone:2,cast:5,pads:10,beam:19}[ab.a.k];
    if (startAt !== undefined) ab.t = startAt;
  }
  for (const u of g.party){
    const [x,y,skill] = sampleStart[u.cls];
    u.x = u.px = x; u.y = u.py = y;
    u.face = datan2(b.y-y,b.x-x);
    u.target = b.id;
    if (skill) u.skill = skill;
  }
  g.player.dmgP *= 1.6;
  g.playerIntr = 0; g.playerPads = 0;
  return g;
}
function sampleStep(g){
  if (g.state==='done'||g.state==='wipe') return [];
  g.ev = [];
  tickG(g);
  for(const e of g.ev){
    if(e.k==='intr' && e.by===g.player.id) g.playerIntr++;
    if(e.k==='padOk' && g.player.alive && dist(g.player,e)<=g.pads[e.i].r) g.playerPads++;
    if(e.k==='clear') g.clearTime = g.t;
  }
  return g.ev;
}
function sampleLoot(g){
  if(g.result!=='win') return null;
  if(!g.rolls) {
    const prev=MRND;
    try {
      MRND=mkRng(g.seed ^ 0xab313);
      g.rolls=rollLoot(g.character,'golem',g.party);
    } finally { MRND=prev }
  }
  const won=g.rolls.find(r=>r.won);
  return won ? ITEM[won.id] : null;
}
window.KH = {
  start:sampleEncounter, step:sampleStep, loot:sampleLoot, SK, CLS, GCD, TICK, ITEM, dist, inZone, skv, fightHash, hasBuff,
  move(g,x=0,y=0){g.input.mx = Number.isFinite(x) ? clamp(x,-1,1):0; g.input.my = Number.isFinite(y)?clamp(y,-1,1):0},
  cast(g,i){
    if(g.state!=='play' || !g.player.alive || !Number.isInteger(i) || !(i>=0&&i<6))return false;
    if(i===4 && g.boss.bc?.intr)g.input.target = g.boss.id;
    g.input.press.push(i); return true;
  },
  hold(g,i,on){if(Number.isInteger(i)&&i>=0&&i<6) g.input.hold[i]=on?1:0},
  potion(g){ const p=g.player; if(g.state!=='play'||!p.alive||p.hp>=p.hpMax||p.pot<=0||p.potCd>0)return false; g.input.pot=1; return true },
  auto(g,on){ g.auto=!!on; g.player.ai.goal=null; g.player.pick=0; g.input.hold.fill(0); return g.auto },
  target(g,id){const u=g.byId[id]; if(!u||!u.alive||u.team!==1)return false; g.input.target=u.id; return true },
  stop(g){g.input.mx=g.input.my=0;g.input.hold.fill(0);g.input.press.length=0;g.input.pot=0;g.player.queue=null}
};

})(typeof window === "undefined" ? globalThis : window);

;
window.anchors = {
  "mage-idle": {
    "w": 259,
    "h": 260,
    "fx": 0.587,
    "fy": 0.977
  },
  "mage-attack": {
    "w": 311,
    "h": 259,
    "fx": 0.466,
    "fy": 0.977
  },
  "mage-run": {
    "w": 266,
    "h": 237,
    "fx": 0.421,
    "fy": 0.975
  },
  "mage-run2": {
    "w": 261,
    "h": 234,
    "fx": 0.483,
    "fy": 0.974
  },
  "warrior-idle": {
    "w": 230,
    "h": 270,
    "fx": 0.609,
    "fy": 0.978
  },
  "warrior-attack": {
    "w": 312,
    "h": 257,
    "fx": 0.532,
    "fy": 0.977
  },
  "warrior-run": {
    "w": 258,
    "h": 255,
    "fx": 0.585,
    "fy": 0.976
  },
  "warrior-run2": {
    "w": 244,
    "h": 261,
    "fx": 0.59,
    "fy": 0.977
  },
  "priest-idle": {
    "w": 256,
    "h": 269,
    "fx": 0.523,
    "fy": 0.978
  },
  "priest-attack": {
    "w": 293,
    "h": 263,
    "fx": 0.403,
    "fy": 0.977
  },
  "priest-run": {
    "w": 263,
    "h": 237,
    "fx": 0.464,
    "fy": 0.975
  },
  "priest-run2": {
    "w": 246,
    "h": 244,
    "fx": 0.411,
    "fy": 0.975
  },
  "rogue-idle": {
    "w": 238,
    "h": 255,
    "fx": 0.429,
    "fy": 0.976
  },
  "rogue-attack": {
    "w": 296,
    "h": 229,
    "fx": 0.52,
    "fy": 0.974
  },
  "rogue-run": {
    "w": 243,
    "h": 252,
    "fx": 0.412,
    "fy": 0.976
  },
  "rogue-run2": {
    "w": 238,
    "h": 251,
    "fx": 0.42,
    "fy": 0.976
  },
  "hunter-idle": {
    "w": 232,
    "h": 264,
    "fx": 0.431,
    "fy": 0.977
  },
  "hunter-attack": {
    "w": 291,
    "h": 282,
    "fx": 0.515,
    "fy": 0.979
  },
  "hunter-run": {
    "w": 262,
    "h": 257,
    "fx": 0.508,
    "fy": 0.977
  },
  "hunter-run2": {
    "w": 244,
    "h": 262,
    "fx": 0.439,
    "fy": 0.977
  },
  "magefront-idle": {
    "w": 291,
    "h": 287,
    "fx": 0.574,
    "fy": 0.979
  },
  "magefront-attack": {
    "w": 302,
    "h": 284,
    "fx": 0.467,
    "fy": 0.979
  },
  "magefront-run": {
    "w": 304,
    "h": 279,
    "fx": 0.47,
    "fy": 0.978
  },
  "magefront-run2": {
    "w": 284,
    "h": 280,
    "fx": 0.504,
    "fy": 0.979
  }
}

;
/* ================= 音效：全部现场合成，没有音频文件 ================= */
let AC = null, MASTER = null, SND_ON = true; const SND_LAST = {};
function sndInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); MASTER = AC.createGain(); MASTER.gain.value = .55; MASTER.connect(AC.destination) } catch (e) { AC = null }
}
function tone(f0, f1, dur, type, vol, delay) {
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + dur + .03);
}
let NOISE = null;
function noise(dur, vol, fq, q, delay, type, f1) {
  if (!NOISE) { NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = NOISE; s.loop = true; f.type = type || 'bandpass'; f.frequency.setValueAtTime(fq, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q || 1;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(MASTER); s.start(t, Math.random() * .5); s.stop(t + dur + .03);
}
function sfx(n, v) {
  if (!AC || !SND_ON || AC.state !== 'running') return; const now = AC.currentTime; if (SND_LAST[n] && now - SND_LAST[n] < .05) return; SND_LAST[n] = now; const k = v === undefined ? 1 : v;
  switch (n) {
    case 'swing': noise(.13, .16 * k, 2400, .8, 0, 'bandpass', 900); break;
    case 'hit': noise(.09, .22 * k, 900, 1.2); tone(160, 70, .09, 'triangle', .16 * k); break;
    case 'clang': tone(980, 620, .16, 'square', .07 * k); noise(.1, .16 * k, 3200, 2); break;
    case 'bow': tone(240, 120, .09, 'triangle', .14 * k); noise(.07, .1 * k, 3000, 1); break;
    case 'cast': tone(340, 520, .35, 'sine', .07 * k); break;
    case 'fire': noise(.28, .2 * k, 700, .7, 0, 'bandpass', 1800); tone(220, 90, .25, 'sawtooth', .06 * k); break;
    case 'fireHit': noise(.3, .28 * k, 500, .6, 0, 'lowpass', 120); tone(120, 50, .25, 'triangle', .2 * k); break;
    case 'ice': tone(1500, 2600, .12, 'triangle', .08 * k); noise(.12, .12 * k, 5200, 3); break;
    case 'heal': tone(660, 880, .22, 'sine', .09 * k); tone(990, 1320, .26, 'sine', .06 * k, .06); break;
    case 'holy': tone(880, 1180, .3, 'sine', .08 * k); tone(1320, 1760, .34, 'sine', .05 * k, .08); break;
    case 'shield': tone(520, 780, .2, 'triangle', .09 * k); break;
    case 'blink': noise(.2, .14 * k, 1200, 2, 0, 'bandpass', 5200); tone(500, 1400, .16, 'sine', .07 * k); break;
    case 'quake': noise(.45, .34 * k, 240, .7, 0, 'lowpass', 70); tone(90, 40, .4, 'sine', .3 * k); break;
    case 'taunt': tone(180, 240, .22, 'sawtooth', .1 * k); tone(270, 360, .22, 'sawtooth', .07 * k, .02); break;
    case 'warn': tone(520, 520, .13, 'square', .06 * k); tone(520, 520, .13, 'square', .06 * k, .18); break;
    case 'alarm': tone(740, 560, .2, 'sawtooth', .08 * k); tone(740, 560, .2, 'sawtooth', .08 * k, .24); tone(740, 560, .2, 'sawtooth', .08 * k, .48); break;
    case 'boom': noise(.5, .36 * k, 320, .6, 0, 'lowpass', 60); tone(110, 38, .45, 'sine', .32 * k); break;
    case 'star': noise(.35, .2 * k, 2600, 1.5, 0, 'bandpass', 500); tone(1300, 300, .32, 'triangle', .07 * k); break;
    case 'smash': noise(.22, .3 * k, 260, .8, 0, 'lowpass', 90); tone(100, 45, .2, 'sine', .28 * k); break;
    case 'intr': tone(1200, 400, .14, 'square', .09 * k); noise(.16, .2 * k, 2200, 1.5); break;
    case 'shock': noise(.9, .4 * k, 900, .5, 0, 'lowpass', 80); tone(70, 30, .9, 'sawtooth', .22 * k); tone(420, 90, .7, 'sine', .12 * k); break;
    case 'die': tone(300, 90, .5, 'sawtooth', .1 * k); break;
    case 'fail': tone(180, 150, .1, 'square', .05 * k); break;
    case 'click': tone(700, 500, .06, 'triangle', .09 * k); break;
    case 'pull': tone(196, 196, .5, 'sawtooth', .07 * k); tone(294, 294, .6, 'sawtooth', .06 * k, .12); break;
    case 'win': [392, 523, 659, 784].forEach((f, i) => tone(f, f, .5, 'triangle', .11, i * .14)); break;
    case 'lose': [330, 262, 220, 165].forEach((f, i) => tone(f, f, .6, 'sawtooth', .07, i * .2)); break;
    case 'roar': noise(.8, .3 * k, 300, .9, 0, 'bandpass', 140); tone(95, 60, .8, 'sawtooth', .2 * k); break;
    case 'coin': tone(1560, 1560, .08, 'square', .05 * k); tone(2080, 2080, .14, 'square', .05 * k, .07); break;
    case 'loot': tone(784, 784, .1, 'triangle', .1 * k); tone(1047, 1047, .1, 'triangle', .1 * k, .09); tone(1319, 1319, .22, 'triangle', .1 * k, .18); break;
    case 'levelup': [392, 494, 587, 784, 988].forEach((f, i) => tone(f, f, .42, 'triangle', .12 * k, i * .1)); noise(.6, .06 * k, 5000, 2, .3); break;
    case 'quest': [523, 659, 784].forEach((f, i) => tone(f, f, .3, 'sine', .11 * k, i * .11)); break;
    case 'dice': for (let i = 0; i < 5; i++) noise(.04, .16 * k, 1800 + i * 300, 3, i * .07); break;
    case 'growl': noise(.3, .2 * k, 240, 1.2, 0, 'bandpass', 160); tone(110, 80, .3, 'sawtooth', .1 * k); break;
    case 'rush': noise(.35, .26 * k, 400, .7, 0, 'bandpass', 1400); break;
    case 'poison': tone(300, 180, .2, 'sine', .08 * k); noise(.2, .08 * k, 2600, 4); break;
    case 'open': tone(196, 262, .3, 'sine', .08 * k); break;
  }
}

;
/* 开荒 · 封印大厅。以双足中心为锚点。手臂按肩、腕两段关节运动，施法时星核把碎石吸向双拳。 */
(() => {
  'use strict';
  const { sin, cos, max, min, PI } = Math;
  const unit = v => min(1, max(0, v || 0));
  const ease = v => { const x = unit(v); return x*x*(3 - 2*x); };
  const art = k => window.ART[k];
  function image(c, a, x, y, w, angle, hurt, fx=.5, fy=.5) {
    if (!a || !a.width) return;
    const h = w * a.height / a.width;
    c.save(); c.translate(x,y); c.rotate(angle);
    c.drawImage(a,-fx*w,-fy*h,w,h);
    if (hurt > 0) {
      c.globalCompositeOperation='lighter'; c.globalAlpha *= min(.84, hurt*.85);
      c.drawImage(a,-fx*w,-fy*h,w,h);
    }
    c.restore();
  }
  function shade(c,x,y,w,h,alpha) {
    c.save(); c.translate(x,y); c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(4,7,15,.95)'); g.addColorStop(.4,'rgba(7,9,19,.78)'); g.addColorStop(1,'rgba(7,10,23,0)');
    c.globalAlpha *= alpha; c.fillStyle=g; c.fillRect(-1,-1,2,2); c.restore();
  }
  function glow(c,x,y,r,a,rgb='56,222,255') {
    if (a<.008 || r<=0) return;
    c.save(); c.translate(x,y); c.globalCompositeOperation='lighter'; c.globalAlpha*=min(a,1);
    const f=c.createRadialGradient(0,0,0,0,0,r);
    f.addColorStop(0,'rgba('+rgb+',1)'); f.addColorStop(.37,'rgba('+rgb+',.41)'); f.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=f; c.fillRect(-r,-r,2*r,2*r); c.restore();
  }
  function spike(c,x,y,r,a,angle) {
    c.save(); c.translate(x,y); c.rotate(angle); c.globalAlpha*=min(1,a);
    c.fillStyle='#efffff';c.beginPath();
    c.moveTo(0,-r);c.lineTo(.09*r,-.08*r);c.lineTo(r*.9,0);c.lineTo(.09*r,.08*r);
    c.lineTo(0,r);c.lineTo(-.09*r,.08*r);c.lineTo(-r*.9,0);c.lineTo(-.09*r,-.08*r);c.closePath();c.fill();c.restore();
  }
  function rock(c,x,y,r,a,lit) {
    c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
    c.beginPath(); c.moveTo(-.77,-.56);c.lineTo(.21,-1.24);c.lineTo(.94,-.23);c.lineTo(.61,.77);c.lineTo(-.24,1.04);c.lineTo(-.93,.15); c.closePath();
    c.fillStyle='#111a2c'; c.fill();c.lineWidth=.11;c.strokeStyle='#172033';c.stroke();
    c.fillStyle=lit?'#2999ac':'#435273';
    c.beginPath(); c.moveTo(-.77,-.56);c.lineTo(.21,-1.24);c.lineTo(.94,-.23);c.lineTo(0,.08);c.lineTo(-.23,.75);c.closePath();c.fill();
    c.fillStyle=lit?'#73e5ef':'#a9bfde';
    c.beginPath();c.moveTo(-.77,-.56);c.lineTo(.21,-1.24);c.lineTo(.42,-.97);c.lineTo(-.57,-.47);c.closePath();c.fill();
    c.fillStyle=lit?'#41ebff':'#6e759b';c.beginPath();c.moveTo(.94,-.23);c.lineTo(.61,.77);c.lineTo(0,.08);c.closePath();c.fill();
    c.restore();
  }
  const stones = [
    [-226,-74,11,.4],[-146,-86,6,1.1],[-169,-112,4,1.9],[-27,-127,7,2.7],
    [174,-276,8,3.5],[221,-216,7,4],[120,-288,5,5.6],[170,-58,8,6.1],
    [119,-112,4,5],[-136,-291,6,4.8],[-286,-126,5,4.2],[274,-202,4,2.2]
  ];
  // 'cast' and 'slam' range from 0 to 1 over their respective actions.
  window.drawTitan = (c,x,y,h,t,s={}) => {
    const dead=unit(s.dead), hurt=unit(s.hurt);
    if (h<=0 || dead>=1) return;
    const cast=unit(s.cast), charge=ease(cast*3)*(.52+.48*cast), exposed=!!s.exposed;
    const p=unit(s.slam), wind=ease(p/.31)*(1-ease((p-.31)/.22));
    const strike=ease((p-.31)/.22)*(1-ease((p-.6)/.4));
    const jolt=sin(p*107)*ease((p-.49)*28)*(1-ease((p-.55)*5));
    const drop=ease((dead-.13)*1.27), burst=ease(dead*2.1);
    const breathe=sin(t*2.2), hurtShift=sin(t*80)*hurt;
    const dx=1.25*breathe+2.2*hurtShift-4*strike+3*wind;
    const dy=-2.5*breathe+3*strike-6*charge-3*wind+7*exposed+2*jolt;
    const coreX=dx+11, coreY=dy-173;
    c.save();c.translate(x,y);c.scale(h/340,h/340);c.globalAlpha*=1-ease((dead-.55)/.45);
    shade(c,0,-5,197,51,.77);shade(c,-77,-7,66,18,.78);shade(c,75,-7,64,18,.75);
    if (charge>0 || exposed) glow(c,dx,dy-202,186,.3*charge+.16*exposed);
    for (let i=0;i<stones.length;i++) {
      const [sx,sy,size,seed]=stones[i], v=t*1.8+seed;
      const rx=sx+5*sin(v)+burst*sx*.48;
      const ry=sy+(10+size*.3)*cos(v*1.1)+13*sin(t*.6+seed)-charge*33-burst*50+drop*275;
      rock(c,rx,ry,size,.43*t+seed,charge>.32 || i%3===0);
    }
    const shoulderY=dy-217;
    const leftAngle=1.55+sin(t*2.45)*.09+.27*charge+.35*wind-1.2*strike-.22*exposed;
    const rightAngle=-.76+cos(t*2.3)*.08-.67*charge+.13*wind-.42*strike+.28*exposed;
    const lX=dx-111-105*burst, rX=dx+109+105*burst;
    const lY=shoulderY+sin(t*2.1)*4+drop*218, rY=shoulderY+14+cos(t*2.3)*4+drop*218;
    const lfX=lX-28*cos(leftAngle)-103*sin(leftAngle)-23+24*strike-76*burst;
    const lfY=lY-28*sin(leftAngle)+103*cos(leftAngle)+45*strike+drop*30;
    const rfX=rX+32*cos(rightAngle)-103*sin(rightAngle)+24+66*burst;
    const rfY=rY+32*sin(rightAngle)+103*cos(rightAngle)+2+drop*30;
    image(c,art('titan-arm-l'),lX,lY,158,leftAngle-1.65*burst,hurt,.515,.3);
    image(c,art('titan-arm-r'),rX,rY,154,rightAngle+1.65*burst,hurt,.485,.3);
    // Plant the feet while the shoulders shift, then let the joints rupture independently.
    if (dead) c.save();
    if (dead) c.globalAlpha*=1-ease((dead-.38)*2);
    image(c,art('titan-body'),dx,dy+drop*61,264, .006*breathe+.015*strike-.008*wind+.18*drop,hurt+burst*.2,.5,1);
    if (dead) c.restore();
    if (strike>.2) shade(c,lfX,9,104,27,strike*.8);
    image(c,art('titan-fist-l'),lfX,lfY,181,.045*sin(t*2.4)-.24*wind-.24*charge+.75*strike-dead*2.3,hurt);
    image(c,art('titan-fist-r'),rfX,rfY,174,.1*cos(t*2.15)+.38*charge-.16*strike+dead*2.6,hurt);
    const pulse=.5+.5*sin(t*(exposed?10:4));
    glow(c,coreX,coreY,73+22*pulse+40*charge,.14+.08*pulse+.59*charge+.32*exposed+.35*dead);
    if (exposed) {
      glow(c,coreX,coreY,98,.45+.16*pulse,'255,157,36');
      c.save(); c.translate(coreX,coreY); c.rotate(t*.78);
      c.strokeStyle='#fff2ae';c.lineWidth=2;c.globalAlpha*=.8;
      for(let n=0;n<4;n++){ c.rotate(PI/2);c.beginPath();c.arc(0,0,52+4*pulse,.3,PI/2-.3);c.stroke();spike(c,53+4*pulse,0,9,.94,0); }
      c.restore();
    }
    if (charge>0 || dead>0) {
      const k=max(charge,dead);
      glow(c,lfX+4,lfY+12,104,.44*k);glow(c,rfX-5,rfY+8,100,.47*k);
      for(let i=0;i<18;i++) {
        const prog=(i*.573+t*(.7+i*.017))%1;
        const ang=i*1.915+t*.7, dst=17+prog*(142+65*sin(i*4.6));
        const xx=coreX+cos(ang)*dst, yy=coreY+sin(ang)*dst*.74;
        spike(c,xx,yy,2+8*sin(prog*PI),.8*k,ang);
      }
    }
    if (dead) {
      const energy=sin(dead*PI);
      glow(c,coreX,coreY,235*energy,energy);
      for(let i=0;i<21;i++){
        const a=i*2.4, q=(140+133*(.5+.5*cos(i*3.73)))*burst;
        rock(c,coreX+cos(a)*q,coreY+sin(a)*q*.55+drop*154,3+i%5*2.2,a+dead*5,i%3===0);
      }
    }
    spike(c,coreX,coreY,10+5*pulse+32*charge+11*exposed,.68+.28*charge,.02*sin(t));
    c.restore();
  };
  window.drawSplinter = (c,x,y,h,t,s={}) => {
    if(h<=0 || s.dead>=1) return;
    const d=unit(s.dead), moving=s.moving?1:0;
    const jump=sin(t*(moving?16:5)), lunge=sin(unit(s.slam)*PI);
    c.save();c.translate(x,y);c.scale(h/100,h/100);c.globalAlpha*=1-d;
    shade(c,0,0,69,17,.75);
    image(c,art('splinter'),jump*moving*3,-1-(moving*7+1.7)*Math.abs(jump)-7*lunge+d*15,115.2,jump*(moving*.1+.02)-lunge*.16+d*.6,unit(s.hurt),.5,1);
    glow(c,0,-55,49,.14+.09*jump+.45*lunge+.62*d);
    c.restore();
  };
})();

;
// Foreground battle effects. Only read the simulation, never use its random generator.
(() => {
  'use strict';
  const TAU = 2 * Math.PI, {cos,sin,pow,min,max,abs,hypot,atan2} = Math;
  const lim = x => min(1,max(0,x)), mix = (a,b,u) => a+(b-a)*u;
  const frac = x => x-Math.floor(x);
  const rand = n => frac(11936.13*sin(n*94.3985+23.07));
  const fire = ['#ff3910','#ff9a13','#ffe769','#fffde4'],
    ice = ['#1278ff','#39cfff','#a0faff','#faffff'],
    arc = ['#7132ed','#c378ff','#eeb4ff','#fff3ff'],
    holy = ['#ff9318','#ffcc45','#fff6ab','#fffdf1'],
    leaf = ['#00bf8f','#24f789','#c2ff9e','#fffdee'];
  const effects=[], tracking=new Map();
  let time=0, serial=1;
  const clear = () => {time=0; serial=1; effects.length=0; tracking.clear()};
  const add = (kind,life,a,b,col,size=1) => {
    if(effects.length>=100) effects.shift();
    effects.push({kind,life,a,b,col,size,id:serial++,age:0});
  };
  const anchor = (u,z=height(u),x=0) => [u.x,u.y,z,x];
  const height = u => u.mob==='golem' ? 140 : u.team ? 45 : 73;
  const muzzle = (u,P) => {
    if(window.spellMuzzle && !u.team && ['mage','priest','hunter'].includes(u.cls)){
      const v=window.spellMuzzle(u,P); if(v && isFinite(v[0]) && isFinite(v[1]))return v;
    }
    const [x,y]=P(u.x,u.y),dir=cos(u.face)>=0?1:-1;
    switch(u.cls){
      case 'mage': return [x+dir*78,y-123];
      case 'priest': return [x+dir*70,y-116];
      case 'hunter': return [x+dir*73,y-90];
      default: return [x,y-height(u)];
    }
  };
  function pos(a,P){
    if (!Array.isArray(a))return muzzle(a,P);
    const [x,y]=P(a[0],a[1]);return [x+(a[3]||0),y-(a[2]||0)];
  }
  const burst=(at,color,size=1) => add('burst',.25+.12*size,at,null,color,size);
  function push(G,events){
    const ids=G.byId;
    for(const e of events){
      const from=ids[e.u||e.s||e.by], tg=ids[e.t];
      switch(e.k){
        case 'sk': {
          if(!from)break;
          const s=e.id;
          if(s==='m_ring'||s==='m_freeze') add('nova',.71,anchor(from,4),null,ice);
          else if(s==='m_counter' && tg && !events.some(x=>x.k==='intr'&&x.by===from.id))
            add('ray',.22,from,anchor(tg),arc,.51);
          else if(s==='p_ward'||s==='p_hot'||s==='p_bell'||s==='p_mend'){
            if(tg && !events.some(x=>x.k==='heal'&&x.t===tg.id&&x.s===from.id&&x.v>95))add('heal',.66,from,anchor(tg),holy,.87);
          } else if(s==='w_wall'||s==='w_reflect') add('ward',.58,anchor(from),null,ice);
          else if(s==='w_quake')add('wave',.39,anchor(from,0),null,holy,165);
          else if(tg && /^(w_(slash|bash|cleave)|r_(cut|stab|exec|kick|poison))$/.test(s))
            add('slash',.29,anchor(from,64),anchor(tg,tg.mob==='golem'?76:51),s==='r_poison'?leaf:holy,(s==='r_exec'||s==='w_cleave')?1.24:1);
          break;
        }
        case 'swing': if(from&&tg)add('slash',.19,anchor(from,66),anchor(tg,75),holy,.7); break;
        case 'hit': if(tg) burst(anchor(tg),e.p==='ice'?ice:e.p==='fire'?fire:e.p==='vbolt'?arc:holy,e.p==='fire'?1.24:e.p==='ice'?.92:.56); break;
        case 'boom': if(e.fire){
            const q=[e.x,e.y,20,0]; add('wave',.52,q,null,fire,143);
            burst([e.x,e.y,65,0],fire,1.9); add('eruption',.52,q,null,fire);
          } break;
        case 'blink': if(from)add('dash',.45,[e.ox,e.oy,65,0],anchor(from,65),arc,e.roll?.5:1);break;
        case 'intr': if(from&&tg){
          add('ray',.32,from,anchor(tg),arc,1);add('seal',.51,anchor(tg),null,arc);burst(anchor(tg),arc,1.31);
        } break;
        case 'heal': if(tg && e.v>0){
          if(from && from!==tg && e.v>95) add('heal',.74,from,anchor(tg),holy,min(1,e.v/510+.48));
          else if(e.v>53)add('plus',.65,anchor(tg),null,leaf,e.v>130?1:.6);
        } break;
        case 'dmg': if(tg){
          if(tg.team===0 && e.v>50)burst(anchor(tg),e.abs?ice:fire,e.v>350?.78:.45);
          else if(tg.team===1 && e.crit && from && e.v>135 && (from.cls==='warrior'||from.cls==='rogue'))
            burst(anchor(tg,87,from.x>tg.x?44:-44),holy,.71);
        }break;
        case 'smash': if(tg)add('wave',.3,anchor(tg,8),null,fire,83);break;
        case 'shock': if(from)add('wave',.62,anchor(from,15),null,ice,620);break;
        case 'padOk': case 'padBoom': burst([e.x,e.y,30],e.k==='padOk'?leaf:fire,1.1);break;
        case 'expose': if(from) burst(anchor(from),ice,1.45);break;
        case 'die': if(from && from.team===1) burst(anchor(from),ice,from.mob==='golem'?2.8:.95);break;
      }
    }
    // Record original release coordinates, separate from the kernel's projectile objects.
    for(const p of G.proj)if(!tracking.has(p.id)){
      const s=ids[p.s]; if(!s)continue;
      tracking.set(p.id,{x:s.x,y:s.y,t:G.t,off:null,stamp:time});
    }
    for(const id of tracking.keys())if(!G.proj.some(p=>p.id===id))tracking.delete(id);
  }

  function disk(c,x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  }
  function aura(c,x,y,r,col,a=1){
    if(r<.3||a<.01)return;
    const g=c.createRadialGradient(x,y,0,x,y,r), b=c.globalAlpha;
    g.addColorStop(0,col+'ff');g.addColorStop(.23,col+'99');g.addColorStop(.56,col+'32');g.addColorStop(1,col+'00');
    c.globalAlpha=b*lim(a); c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=b;
  }
  function star(c,x,y,r,col,ratio=1){
    const h=r*ratio, k=r*.13;
    c.fillStyle=col;c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x-k,y-k,x,y-h);
    c.quadraticCurveTo(x+k,y-k,x+r,y);c.quadraticCurveTo(x+k,y+k,x,y+h);
    c.quadraticCurveTo(x-k,y+k,x-r,y);c.fill();
  }
  function stroke(c,col,w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  function ribbon(c,x1,y1,bx,by,x2,y2,w,col){
    const a=atan2(y2-y1,x2-x1),dx=sin(a)*w,dy=cos(a)*w;
    c.fillStyle=col;c.beginPath();c.moveTo(x1,y1);
    c.quadraticCurveTo(bx-dx,by+dy,x2,y2);c.quadraticCurveTo(bx+dx,by-dy,x1,y1);c.fill();
  }
  function sparks(c,r,col,t,id,n=12,s=1){
    for(let i=0;i<n;i++){
      const a=(i*2.39996+id),q=rand(i+id*9),d=(.22+q*.79)*r*(1-(1-t)**2),x=cos(a)*d,y=sin(a)*d+34*t*t;
      const l=s*(.5+q)*((1-t)*27+1);
      const k=(q*1.4+.6)*s;
      c.fillStyle=col[1+(i%3)];c.beginPath();c.moveTo(x+cos(a)*l,y+sin(a)*l);c.lineTo(x-sin(a)*k,y+cos(a)*k);c.lineTo(x-cos(a)*l*.6,y-sin(a)*l*.6);c.lineTo(x+sin(a)*k,y-cos(a)*k);c.fill();
      if(i%4===1)star(c,x,y,2*k,col[2]);
    }
  }
  function plus(c,x,y,r,col){
    c.beginPath(); c.moveTo(x-r,y); c.lineTo(x+r,y); c.moveTo(x,y-r);c.lineTo(x,y+r);
    stroke(c,col[0]+'8c',r*.62);stroke(c,col[3],r*.38);
  }
  function crosses(c,t,r,col,id){
    for(let i=0;i<4;i++){
      const q=lim(t*1.45-.15*i),x=cos(i*2.26+id)*r*.87,y=43-q*93+sin(7*i+id)*r*.43;
      const w=(6+rand(i)*7)*sin(q*Math.PI);
      if(w<.25) continue;
      aura(c,x,y,w*2.1,col[1],.75); plus(c,x,y,w,col);
    }
  }

  function comet(c,len,r,T,isMeteor){
    // Wavering brush-shaped tongues point back towards the staff.
    const s=r/20;
    aura(c,-len*.26,0,r*3.45,fire[0],.81);
    c.save(); c.globalCompositeOperation='source-over';
    // Outer wisps peel off the luminous core at different rates and distances.
    for(let i=0;i<12;i++){
      const phase=T*(6+i%3)+i*1.73, side=(i%2?1:-1), band=Math.floor(i/4);
      const size=(1.15-band*.25)*(1-.2*(i%4)), L=len*size*(.87+.13*sin(phase));
      const w=r*(band===0?.58:band===1?.32:.17), h=side*r*(band===0?.48:band===1?.34:.17);
      const endY=h*1.2+sin(phase+1.2)*r*.64, y1=h*.67+cos(phase)*r*.33, y2=h*1.3+sin(phase)*r*.73;
      c.fillStyle=['#ff4209b0','#ffac08f5','#fff385'][band];
      c.beginPath(); c.moveTo(r*.41,h-w);
      c.bezierCurveTo(-L*.26,y1-w*.79,-L*.29,y2-w*.3,-L*.62,y2-w*.28);
      c.quadraticCurveTo(-L*.81,y2*.72,-L,endY);
      c.quadraticCurveTo(-L*.84,y2,-L*.61,y2+w*.29);
      c.bezierCurveTo(-L*.39,y2+w*.48,-L*.25,y1+w*.96,r*.41,h+w);
      c.fill();
    }
    for(let i=0;i<4;i++){
      const a=T*4+i*Math.PI*.5,R=r*(1.05+.16*sin(7*T+i));
      c.beginPath(); c.arc(0,0,R,a,a+1.28);stroke(c,i%2?'#ff830e':'#ffe056',s*(1.35+i*.61));
    }
    disk(c,0,0,r*.92,'#ff8507');
    c.restore();
    for(let i=0;i<30;i++){
      const q=frac(T*(1.19+rand(i)*.7)+rand(i+27)),x=-q*len,y=sin(13*i+T*4)*r*(1.05+q*.85),w=max(.37,(1-q)*1.95*s);
      ribbon(c,x,y,x-w*5,y,x-w*12,y+4*sin(i),w*1.65,fire[1+i%3]);
      if(i%6===0)star(c,x,y,w*2.4,fire[1+i%2]);
    }
    aura(c,0,0,r*1.6,fire[1],.68);disk(c,0,0,r*.59,fire[2]);
    if(isMeteor){
      c.save();c.globalCompositeOperation='source-over'; c.rotate(T*5);
      for(let i=0;i<8;i++){
        const a=i*TAU/8,b=(i+1)*TAU/8,R=r*(.64+rand(i)*.24);
        c.beginPath();c.moveTo(0,0);c.lineTo(R*cos(a),R*sin(a));c.lineTo(.76*r*cos(b),.76*r*sin(b));c.closePath();
        c.fillStyle=['#6b1d19','#b93110','#e4511a'][i%3];c.fill();stroke(c,'#ffbf49',1.5);
      } c.restore();
    } else {
      star(c,0,0,.91*r,fire[3]); star(c,r*.43,-r*.68,r*.32,fire[3]);
    }
  }
  function bolt(c,color,big,frozen){
    const r=big?1.25:1;
    c.scale(r,r);
    for(let i=-1;i<=1;i++) ribbon(c,0,0,-43,6*i,-100+i*14,9*i,i===0?7:2,color[1]+'c4');
    aura(c,0,0,39,color[1],.8);
    if(frozen){
      c.save();c.globalCompositeOperation='source-over';
      for(let i=0;i<2;i++){
        const s=i===0?1:-1; c.beginPath(); c.moveTo(30,0); c.lineTo(-17,11*s);c.lineTo(-27,0);c.closePath();
        c.fillStyle=i?'#b8fdff':'#2e89eb';c.fill();stroke(c,'#ecffff',1.45);
      }
      ribbon(c,30,0,-8,-4,-22,0,3,'#fff');c.restore();
      star(c,9,-1,9,color[3]);star(c,-22,8,5,color[2]);
    }else{
      disk(c,0,0,6,color[3]);star(c,0,0,19,color[2],.86);
    }
  }
  function arrow(c,big){
    const s=big?1.17:.91;c.scale(s,s);
    ribbon(c,10,0,-45,0,-128,0,big?10:6,'#ffab206d');ribbon(c,10,0,-35,0,-116,0,2,'#ffeb76');
    c.beginPath();c.moveTo(-48,0);c.lineTo(7,0);stroke(c,'#fff6b7',2.55);
    c.beginPath();c.moveTo(18,0);c.lineTo(2,-6);c.lineTo(6,0);c.lineTo(2,6);c.fillStyle='#fffad9';c.fill();
    for(const s of [-1,1]){c.beginPath();c.moveTo(-36,0);c.lineTo(-44,5*s);c.lineTo(-53,5*s);c.lineTo(-48,0);c.fillStyle='#d9ff80';c.fill()}
    aura(c,10,0,19,'#ffcf36'); star(c,12,0,8,'#ffffff');
  }
  function projectiles(c,G,P){
    for(const p of G.proj){
      const tg=G.byId[p.tid],s=G.byId[p.s];if(!s)continue;
      const tr=tracking.get(p.id) || {x:s.x,y:s.y,stamp:time,t:G.t};
      // Blend simulation ticks to avoid stair-stepping fast projectiles on 60/120 Hz displays.
      if(G.t !== tr.t){ tr.t=G.t; tr.stamp=time }
      const phase=lim((time-tr.stamp)*30);
      if(p.k==='meteor'){
        const [x,y]=P(p.x,p.y), q=lim((p.t+(1-phase)/30)/.51);
        if(q>=1)continue;
        c.save();c.translate(x+q*225,y-39-q*(505-120*q));c.rotate(2.04);
        comet(c,173,34,time,true); c.restore();continue;
      }
      if(!tg)continue;
      const o=P(tr.x,tr.y),end=pos(anchor(tg),P);
      if(!tr.off){ const m=muzzle(s,P),a=P(s.x,s.y);tr.off=[m[0]-a[0],m[1]-a[1]] }
      const startX=o[0]+tr.off[0],startY=o[1]+tr.off[1];
      const worldX=mix(p.px??p.x,p.x,phase),worldY=mix(p.py??p.y,p.y,phase);
      const q=lim(1-(hypot(worldX-tg.x,worldY-tg.y)-tg.r*.6)/max(1,hypot(tr.x-tg.x,tr.y-tg.y)-tg.r*.6));
      const dX=end[0]-startX,dY=end[1]-startY,arcHeight=(p.k==='fire'?22:p.k==='holy'?40:6);
      c.save();c.translate(startX+dX*q,startY+dY*q-sin(Math.PI*q)*arcHeight);
      c.rotate(atan2(dY-Math.PI*arcHeight*cos(Math.PI*q),dX));
      if(p.k==='fire')comet(c,min(135,max(17,q*hypot(dX,dY))),p.big?24:18,time,false);
      else if(p.k==='arrow')arrow(c,p.big);
      else bolt(c,p.k==='ice'?ice:p.k==='holy'?holy:arc,p.big,p.k==='ice');
      c.restore();
    }
  }

  function drawCharge(c,u,P){
    if(!u.alive||!u.cast)return;
    const a=u.cast,q=lim(a.t/a.dur),mage=u.cls==='mage',col=mage?fire:holy;
    if(!mage&&u.cls!=='priest')return;
    const [x,y]=muzzle(u,P),r=(mage?20:14)*(q*.7+.36);
    c.save();c.translate(x,y);aura(c,0,0,r*3.2,col[0],.7+.19*sin(12*time));
    c.beginPath();c.arc(0,0,r,0,TAU);stroke(c,col[1],2.1);
    for(let i=0;i<3;i++){
      const angle=i*2.0944+time*4.8;
      c.beginPath();c.arc(0,0,r*1.26,angle,angle+1.28);stroke(c,col[2],1.4);
      star(c,r*1.26*cos(angle),r*1.26*sin(angle),3,col[3]);
    }
    for(let i=0;i<13;i++){
      const k=frac(i*.376-time*1.17),a=i*2.62+k*2.25,T=r*(1.45+2.28*k);
      star(c,T*cos(a),T*sin(a),sin(Math.PI*k)*3.8,col[i%2+1],1.4);
    }
    disk(c,0,0,r*.49,col[1]);star(c,0,0,r*.95,col[2]);
    if(!mage)plus(c,0,0,r*1.4,col);
    c.restore();
  }
  function drawEffect(c,e,P){
    const t=lim(e.age/e.life), f=1-t, ease=1-(1-t)**3, s=e.size, col=e.col;
    const [x,y]=pos(e.a,P), b=e.b&&pos(e.b,P),dx=b?b[0]-x:0,dy=b?b[1]-y:0;
    const a=atan2(dy,dx),d=hypot(dx,dy);
    c.save();c.translate(x,y);
    switch(e.kind){
      case 'burst': {
        c.globalAlpha*=f;
        aura(c,0,0,76*s,col[0],.85*f);
        if(t<.5){c.save();c.rotate(.28);star(c,0,0,41*s*(1-t*2),col[2],.7);c.restore()}
        sparks(c,s*90,col,t,e.id,Math.round(11*s+3),s);
        break;
      }
      case 'eruption': {
        c.globalAlpha*=f;
        for(let i=-5;i<=5;i++){
          const h=ease*(52+109*rand(i+13)),a=rand(8+i),l=i*17;
          ribbon(c,l*.4,8,l*.57,-h*.44,l+h*.36,-h,11*a+4,fire[0]);
          ribbon(c,l*.4,8,l*.57,-h*.44,l+h*.34,-h*.9,5*a+2,fire[2]);
        }break;
      }
      case 'wave': case 'nova': {
        const nova=e.kind==='nova', R=(nova?206:s)*(.07+.93*ease);
        c.globalAlpha*=f**.8;
        c.save(); c.scale(1,.49);c.beginPath();c.arc(0,0,R,0,TAU);
        stroke(c,col[0]+'4d',22*f);stroke(c,col[1],5*f);stroke(c,col[3],2*f);
        c.restore();
        if(nova){
          for(let i=0;i<22;i++){
            const a=i*TAU/22+.1, u=rand(i+2), h=(19+41*u)*sin(t*Math.PI)**.48;
            c.save();c.translate(R*cos(a),.49*R*sin(a));c.rotate(.88*cos(a));
            c.beginPath();c.moveTo(-8,0);c.lineTo(0,-h);c.lineTo(8,0);c.lineTo(0,8);c.closePath();c.fillStyle='#4cb1ff';c.fill();stroke(c,col[2],1.8);
            c.beginPath();c.moveTo(-8,0);c.lineTo(0,-h);c.lineTo(1,7);c.fillStyle='#e5fdff';c.fill();
            star(c,0,-h,3+3*u,col[3]);c.restore();
          }
        } break;
      }
      case 'slash': {
        const R=74*s,dir=e.id%2?1:-1;
        c.globalAlpha*=min(1,f*2);c.rotate(a);
        c.translate(min(59,d*.43),0);c.scale(1,dir*.75);
        c.rotate(-.7+1.2*ease);
        const span=1.16;
        c.beginPath();c.arc(0,0,R,-span,span);
        c.quadraticCurveTo(R*1.38,5,cos(span)*R,-sin(span)*R);
        c.fillStyle=col[1]+'b7';c.fill();
        c.beginPath();c.arc(0,0,R,-span*.91,span*.92);
        stroke(c,col[2],3.2*s);
        c.beginPath();c.arc(0,0,R*.87,-.54,.9);stroke(c,col[1]+'cf',1.7);
        aura(c,R,0,20,col[1]);star(c,R,0,11*s,col[3]);
        break;
      }
      case 'ward':{
        c.globalAlpha*=f;c.beginPath();c.ellipse(0,0,54+ease*8,77+ease*9,0,0,TAU);stroke(c,col[2],2.5);star(c,42,-61,15,col[2]);break;
      }
      case 'ray': {
        c.globalAlpha*=f*s;c.rotate(a);
        const n=max(5,Math.ceil(d/29));
        c.beginPath();c.moveTo(0,0);
        for(let i=1;i<n;i++)c.lineTo(i*d/n,(rand(i+e.id*13+Math.floor(t*6)*4)-.5)*37);
        c.lineTo(d,0);stroke(c,col[0]+'7e',16);stroke(c,col[1],7);stroke(c,col[3],2.6);break;
      }
      case 'seal': {
        c.globalAlpha*=f; const R=32+ease*37;
        c.rotate(.78);c.beginPath();c.arc(0,0,R,0,TAU);stroke(c,col[0],8);stroke(c,col[2],3);
        c.beginPath();c.moveTo(-R*1.35,0);c.lineTo(R*1.35,0);c.moveTo(0,-R*1.35);c.lineTo(0,R*1.35);
        stroke(c,col[0],12);stroke(c,col[2],5);break;
      }
      case 'dash':{
        c.globalAlpha*=f*s;c.rotate(a);
        for(let i=0;i<9;i++){
          const y=(i-4)*9;
          ribbon(c,d*rand(i)*.52,y,d*.6,y+6*sin(i),d*(.84+rand(23+i)*.24),y*.84,2+rand(i)*6,col[1+i%2]);
        }
        for(const p of [0,d]){
          aura(c,p,0,72,col[0],.81);star(c,p,0,28,col[1],2.2);star(c,p,0,17,col[3],2.6);
        } break;
      }
      case 'plus': c.globalAlpha*=s*f**.6;crosses(c,t,51,col,e.id);break;
      case 'heal':{
        c.globalAlpha*=s*min(1,f*1.9);
        const h=min(d*.32,84), by=dy*.5-2*h,bx=dx*.5+8;
        const px=q=>q*q*dx+2*(1-q)*q*bx,py=q=>q*q*dy+2*(1-q)*q*by;
        if(d>34){
          const head=lim(3.5*t),tail=lim((t-.37)*1.65);
          c.beginPath();c.moveTo(px(tail),py(tail));
          for(let j=1;j<=16;j++){const k=mix(tail,head,j/16);c.lineTo(px(k),py(k))}
          stroke(c,col[0]+'62',12);stroke(c,col[1],4.3);stroke(c,col[3],1.9);
          for(let i=0;i<13;i++){
            const q=frac(i*.618+t*1.85);
            if(q<tail||q>head)continue;
            const X=px(q)+9*cos(5*i),Y=py(q)+sin(17*i+3*t)*(12+i);
            if(i%4===2)plus(c,X,Y,6+3*rand(i),col);else star(c,X,Y,5*rand(i)+2,col[2]);
          }
          star(c,px(head),py(head),12,col[3]);
        }
        aura(c,0,0,44,col[1]);star(c,0,0,18,col[3]);
        c.translate(dx,dy);crosses(c,t,57,col,e.id);break;
      }
    }
    c.restore();
  }
  function draw(c,G,dt,P){
    const delta=Number.isFinite(dt)?max(0,dt):0;
    time+=delta;
    c.save(); c.globalCompositeOperation='lighter'; c.lineCap='round'; c.lineJoin='round';
    for(const u of G.party)drawCharge(c,u,P);
    projectiles(c,G,P);
    let n=0;
    for(let i=0;i<effects.length;i++){
      const e=effects[i]; e.age+=delta;
      if(e.age>=e.life)continue;
      effects[n++]=e; drawEffect(c,e,P);
    }
    effects.length=n;
    c.restore();
  }
  window.SpellFX={clear,push,draw};
})();

;
/* 开荒 / 星陨遗迹 · 战斗界面，逻辑分辨率 1821 x 864 */
(()=>{
const tau=Math.PI*2, clamp=n=>Math.max(0,Math.min(1,n)), toN=n=>Math.max(0,Math.round(n)).toLocaleString('en-US');
const ser='"Songti SC","Noto Serif CJK SC","STSong","SimSun",serif',ui='"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
let c,S,G,p,b,t;
const ivory='#fff1cf',silver='#d0e3fd',gold='#ffdc88',ink='#080d1e';
const palettes={hp:['#e2ffb7','#78f367','#229147','#167332','#4ace66'],mana:['#c2ffff','#35beff','#2176ea','#174aae','#559fff'],boss:['#ffb19e','#fa4e54','#bd182c','#8d0e21','#f34e4c'],cast:['#ffffd7','#ffd976','#e78514','#af4913','#fbb23a'],shield:['#f2f7ff','#9bf5ff','#449edb','#495ac6','#a0f9ff']};
const controls=[[1651,741,85],[1462,719,58],[1687,585,56],[1556,603,55],[1592,471,59],[1737,453,55]],icons=['bolt','ice','ring','blink','counter','meteor'],hot=['1','2','3','4','5','6'];
const joy=[172,690,116], pot=[1327,761,46];
const time=n=>('0'+Math.floor(n/60)).slice(-2)+':'+('0'+Math.floor(n%60)).slice(-2);
function rect(id,x,y,w,h){S.buttons.push({id,x,y,w,h})}
function circ(id,x,y,r){S.buttons.push({id,x,y,r})}
function line(x,y,x2,y2,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function poly(pts,f,s,w=1){
 c.beginPath();for(let i=0;i<pts.length;i+=2)i?c.lineTo(pts[i],pts[i+1]):c.moveTo(pts[0],pts[1]);c.closePath();if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
function grad(x,y,u,v,a){const g=c.createLinearGradient(x,y,u,v);a.forEach((col,i)=>g.addColorStop(i/(a.length-1),col));return g}
const gild=(y,h)=>grad(0,y,0,y+h,['#fff6cc','#dcaa69','#92552a','#ffeab0','#b97434']);
function text(v,x,y,size,col=ivory,a='center',family=ser,stroke=4,weight=800){
 c.save();c.textAlign=a;c.textBaseline='middle';c.font=weight+' '+size+'px '+family;c.lineJoin='round';
 if(stroke){c.lineWidth=stroke;c.strokeStyle='#0c0c16df';c.strokeText(v,x,y)}c.fillStyle=col;c.fillText(v,x,y);c.restore()
}
function circle(x,y,r,fill,s,w=1){
 c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
function diamond(x,y,r,col,edge,w=1){poly([x,y-r,x+r,y,x,y+r,x-r,y],col,edge,w)}
function glint(x,y,r){
 c.save();c.translate(x,y);poly([0,-r,r*.25,-r*.24,r,0,.23*r,.24*r,0,r,-r*.24,.24*r,-r,0,-r*.25,-r*.24],gild(-r,r*2),'#543113',1.5);
 poly([0,-r*.72,0,0,-r*.68,0,-.18*r,-.19*r],'#ffefb4');poly([0,0,r*.7,0,.16*r,.17*r,0,.74*r],'#955d32');diamond(0,0,r*.25,'#fffbdc');c.restore()
}
function medallion(name,x,y,r){
 const a=ART['i-'+name];c.save();circle(x,y,r+2,'#171121','#371d12',2);circle(x,y,r+1,null,gild(y-r,2*r),3);circle(x,y,r);c.clip();c.drawImage(a,x-r,y-r,r*2,r*2);c.restore()
}
function plate(x,y,w,h,cut,f,edge,l=2){
 const X=x+w,Y=y+h;poly([x+cut,y,X-cut,y,X,y+h/2,X-cut,Y,x+cut,Y,x,y+h/2],f,edge,l)
}
function gauge(x,y,w,h,v,style='hp',lag=0){
 const s=h>19?3:2;
 plate(x-2,y-2,w+4,h+4,h*.45,'#0b101f','#321e14',2);
 plate(x,y,w,h,h*.44,'#151723',gild(y,h),s*.75);
 c.save();plate(x+s,y+s,w-s*2,h-s*2,h*.39);c.clip();
 if(lag>v){c.fillStyle='#ffd790';c.fillRect(x,y,w*lag,h)}
 c.fillStyle=grad(0,y+s,0,y+h-s,palettes[style]);c.fillRect(x+s,y+s,(w-2*s)*clamp(v),h-2*s);
 if(v>0&&v<.999)line(x+s+(w-2*s)*v,y+s,x+s+(w-2*s)*v,y+h-s,'#fffce1',2);
 c.restore()
}
function titleboard(x,y,w,h){
 const g=grad(x,y,x+w,y,['#09112700','#090f20bc','#080d19ea','#0c1224bc','#07152d00']);
 c.fillStyle=g;c.fillRect(x,y,w,h);const k=grad(x,y,x+w,y,['#f0b35400','#ffd5869e','#fff1b3','#ffd5869e','#f0b35400']);line(x,y,x+w,y,k,1.5);line(x,y+h,x+w,y+h,k,1.5);
}
function tag(v,x,y,w,h,mode=false,sz=24){
 const z=mode?'#ffcf6e':'#a89783';plate(x-w/2,y-h/2,w,h,10,mode?'#45220bea':'#0c142aeb',z,2);text(v,x,y,sz,mode?'#fff1b7':ivory,'center',ui,2)
}
function party(){
 const x=66;const cs=['mage','warrior','priest','hunter','rogue'],marks=['cast','tank','holy','bow','dag'];
 c.fillStyle=grad(0,0,308,0,['#040917c0','#04091782','#04091700']);c.fillRect(0,0,308,435);
 cs.forEach((k,i)=>{
 const u=G.party.find(a=>a.cls==k), y=i?142+(i-1)*78:59, r=i?34:49;
 c.save();if(!u.alive)c.globalAlpha=.48;
 medallion(k,x,y,r);if(!i){glint(x,y-r+2,13);glint(x-r+4,y+10,7)}
 const X=i?123:141;medallion(marks[i],X,y-11,15);
 text(u.name,X+26,y-14,i?25:29,ivory,'left');gauge(X-13,y+9,146,15,u.hp/u.hpMax);
 if(!i)gauge(X-13,y+30,124,13,u.res/u.resMax,'mana');
 if(u.shield>0)gauge(X-13,y+28,138,6,u.shield/u.hpMax,'shield');
 c.restore();if(!u.alive)text('倒下',X+56,y+15,21,'#eeccc1');
 });
 rect('stats',10,4,277,409)
}
function bossFrame(){
 titleboard(548,0,724,47);text('碎星巨像',910,25,35);glint(792,23,20);glint(1028,23,20);
 const hp=b.hp/b.hpMax;gauge(587,48,646,28,hp,'boss',S.hpLag);
 for(const sign of [-1,1]){c.save();c.translate(910+sign*319,62);c.scale(sign,1);
 poly([-37,-15,5,-16,35,0,6,15,-32,13,-5,10,5,0,-6,-10],gild(-15,30),'#4d301c',2);diamond(10,0,9,'#472725',ivory,1.5);glint(11,0,7);c.restore()}
 text(Math.ceil(hp*100)+'%',910,62,27,'#fffbf1','center','Georgia,serif');
 let bc=b.bc;
 if(bc){const f=bc.t/bc.dur;gauge(689,85,442,28,f,'cast');text(bc.n+'   '+(Math.max(0,bc.dur-bc.t)).toFixed(1)+' 秒',910,99,23,'#fffaea')}
 else if(b.vulnT>0)tag('核心暴露  '+b.vulnT.toFixed(1)+' 秒',910,102,260,35,true);
 else if(b.stun>0)tag('打断成功',910,102,172,35,true);
 else if(b.enr)tag('狂暴',910,102,130,36,true);
 rect('boss',555,0,714,91)
}
function roundBtn(id,x,y,r){
 circle(x,y,r,'#0b1223db',gild(y-r,r*2),3);circle(x,y,r-5,null,'#d397574e',1.3);circ(id,x,y,r+11);
}
function map(){
 let x=1638,y=147,r=83;
 titleboard(1335,11,387,48);glint(1385,35,23);text('星陨遗迹',1416,35,26,ivory,'left');circle(1576,34,12,null,ivory,2.5);line(1576,34,1576,27,ivory,2);line(1576,34,1583,38,ivory,2);text(time(G.clearTime??G.t),1600,35,25,ivory,'left','Georgia,serif',3);
 circle(x,y,r,'#0d1627','#402517',8);circle(x,y,r+1,null,gild(y-r,2*r),4);
 c.save();circle(x,y,r-4);c.clip();c.drawImage(ART.arena,284,202,1266,536,x-r,y-r,r*2,r*2);circle(x,y,r,'#07112699');c.restore();
 for(let j=0;j<4;j++){let a=j*tau/4;glint(x+Math.cos(a)*r,y+Math.sin(a)*r,12)}
 const pos=u=>[x+u.x*.144,y+u.y*.144];
 for(let a of G.pads)if(a.on>0)diamond(...pos(a),6,gold,'#6d3312',1.5);
 for(let u of G.units)if(u.alive){let [X,Y]=pos(u);
 if(u===b){diamond(X,Y,14,'#b31e35','#ffc3a3',1.6);text('×',X,Y,22,'#ffe9c6','center',ui,0)}
 else circle(X,Y,u===p?8:5.4,u===p?'#3efaff':u.team?'#ff5353':'#9ffd7e',u===p?'#fff':'#071c28',1.5)}
 circ('map',x,y,r);
 roundBtn('pause',1766,49,32);for(let i of [-1,1]){c.fillStyle=gild(37,23);c.fillRect(1762+i*7,36,8,25)}
 roundBtn('sound',1766,138,30);poly([1750,133,1757,133,1766,125,1766,151,1757,143,1750,143],ivory);
 if(S.sound)for(let r of [9,15]){c.beginPath();c.arc(1764,138,r,-1,1);c.lineWidth=2.5;c.strokeStyle=ivory;c.stroke()}
 else {line(1771,132,1782,144,ivory,2.6);line(1771,144,1782,132,ivory,2.6)}
 roundBtn('guide',1766,221,29);text('?',1766,221,37,gold,'center','Georgia,serif',1)
 tag(G.auto?'自动中':'自动',x,283,134,53,G.auto,26);rect('auto',x-80,249,160,70);
}
function joystick(){
 let [x,y,r]=joy, j=S.joy;
 if(j){x=j.x;y=j.y}
 c.save();c.globalAlpha=j?.id!=null?.98:.87;
 circle(x,y,r,'#0b172450','#5d3618',6);circle(x,y,r,null,gild(y-r,2*r),3);
 circle(x,y,r-9,null,'#ffe2a588',1.4);
 for(let i=0;i<4;i++){let a=i*tau/4;line(x+Math.cos(a)*44,y+Math.sin(a)*44,x+Math.cos(a)*r,y+Math.sin(a)*r,'#e4c6885e',1.2);glint(x+Math.cos(a)*r,y+Math.sin(a)*r,19)}
 x+=(j?.dx||0)*76;y+=(j?.dy||0)*76;circle(x,y,46,grad(x,y-45,x,y+45,['#36415c','#15213d','#111422']),'#251716',8);circle(x,y,47,null,gild(y-47,94),3);circle(x,y,40,null,'#fcdda44f',1.5);
 c.restore();circ('joystick',joy[0],joy[1],joy[2]+33)
}
function skills(){
 for(let i=0;i<6;i++){
  const [x,y,R]=controls[i],id=p.sk[i],sk=KH.SK[id],cd=p.cds[id]||0, gcd=sk.gcd?p.gcd:0;
  const hi=(i===4&&b.bc?.intr&&cd<=0)||(i===0&&S.phase==='ready'),down=S.press.has(i),r=R*(down?.935:1);
  c.save();if(hi){c.shadowColor='#ffba33';c.shadowBlur=26+6*Math.sin(9*t);circle(x,y,r+4,'#ffdc64');c.shadowBlur=0;circle(x,y,r+6,null,'#fff1b9',2);for(let j=0;j<4;j++){let a=t*1.5+j*1.5708;glint(x+Math.cos(a)*(r+6),y+Math.sin(a)*(r+6),12)}}
  else {circle(x,y+4,r+3,'#07060ab0','#392113',2)}
  medallion(icons[i],x,y,r);if(cd>0||gcd>0||!p.alive){
   const frac=Math.max(cd>0?cd/Math.max(.1,KH.skv(p,id,'cd')):0,gcd/KH.GCD);
   c.beginPath();c.moveTo(x,y);c.arc(x,y,r-5,-Math.PI/2,-Math.PI/2+tau*clamp(frac));c.closePath();c.fillStyle='#090d20b2';c.fill();
   if(cd>0)text(cd<1?cd.toFixed(1):Math.ceil(cd),x,y,36,'#fff','center',ui,5)
  }
  if(sk.cost>p.res)circle(x,y,r-4,'#142863a6');
  if(!i){glint(x,y-r+5,16);glint(x,y+r-6,12)}
  if(!S.touch) {circle(x-r*.71,y+r*.67,14,'#0c1223f5','#ebc89c',1.3);text(hot[i],x-r*.71,y+r*.67,20,ivory,'center',ui,2)}
  if(i===4&&hi)tag('断咒',x,y-r-24,114,37,true,25);
  else if(S.phase==='ready'||i===4)tag(sk.n,x,y+r-4,i?80:98,i?30:35,false,i?20:23);
  c.restore();circ('s'+i,x,y,R+8)
 }
 const[x,y,r]=pot;medallion('pot',x,y,r);circle(x+32,y+30,19,'#090c16','#e9c982',2);text(p.pot,x+32,y+32,24);
 if(p.potCd>0){circle(x,y,41,'#0a1028b8');text(Math.ceil(p.potCd),x,y,30)}
 circ('pot',x,y,r+10);
 const u=1346,v=638;roundBtn('cycle',u,v,36);circle(u,v,17,null,ivory,2.5);
 for(let i=0;i<4;i++){let a=i*tau/4;line(u+Math.cos(a)*12,v+Math.sin(a)*12,u+Math.cos(a)*24,v+Math.sin(a)*24,gold,3)}
 circle(u,v,4,'#ff9366');
}


function button(id,label,x,y,w,primary=true,h=77){
 const r=w/2, yy=y-h/2, outline=gild(yy,h);
 const color=primary?['#e15e37','#a92723','#811520','#57121c','#ae3328']:['#344667','#192644','#101b30','#1e3052'];
 c.save();c.shadowColor=primary?'#ed882270':'#050717ba';c.shadowBlur=primary?17:6;plate(x-r,y-h/2,w,h,27,'#3f1b12',outline,4);
 c.shadowBlur=0;plate(x-r+6,yy+6,w-12,h-12,22,grad(0,yy,0,yy+h,color),outline,2);
 for(let sign of [-1,1]){let a=x+sign*(r-20);glint(a,y,primary?20:14);if(primary) {
 poly([a,y,a+sign*43,y-18,a+sign*29,y+1,a+sign*13,y+7],outline,'#633516',1.5);
 poly([a,y+9,a+sign*31,y+5,a+sign*19,y+16,a,y+23],outline,'#633516',1.3)}}
 if(primary){glint(x,yy,12);glint(x,y+h/2,12)}text(label,x,y-1,h>68?35:26,ivory,'center',ser,3);c.restore();rect(id,x-r-5,yy-7,w+10,h+14)
}
function bottom(){
 if(S.phase==='ready'){
  button('start','开始战斗',910,768,340,true,80);
  text(S.touch?'按住炎弹连续施法，拖动左侧摇杆走位':'WASD 移动    ·    长按空格施法    ·    Q 断咒',910,835,23,ivory,'center',ui,5);
  return
 }
 let y=784;
 if(p.y>390&&Math.abs(p.x)<235)y=800;
 titleboard(518,y-22,765,75);
 gauge(638,y-13,554,26,p.hp/p.hpMax,'hp',S.lifeLag);gauge(638,y+18,554,24,p.res/p.resMax,'mana');
 text(toN(p.hp)+' / '+toN(p.hpMax),915,y,22,'#fff','center','Georgia,serif',4);
 text(toN(p.res)+' / '+toN(p.resMax),915,y+30,22,'#fff','center','Georgia,serif',4);
 diamond(610,y+15,37,'#3e2a2d',gild(y-21,68),4);diamond(610,y+15,30,'#24181a','#ffdc92',1.5);text('10',610,y+16,27);
 if(p.cast){let q=p.cast;gauge(717,y-53,387,29,q.t/q.dur,'cast');text(q.sk.n+'  '+Math.max(0,q.dur-q.t).toFixed(1)+' 秒',910,y-39,23)}
}
function panel(title,w,h){
 S.buttons.length=0;const x=910-w/2,y=432-h/2;
 c.fillStyle='#030816a6';c.fillRect(0,0,1821,864);
 for(let i of [0,7]){const r=x+i,z=y+i,v=x+w-i,b=y+h-i;
 poly([r+32,z,v-32,z,v,z+32,v,b-32,v-32,b,r+32,b,r,b-32,r,z+32],i?'#0c172af7':'#241b1b',gild(z,h),i?1.2:3)}
 glint(910,y,24);glint(910,864-y,17);titleboard(595,y+24,630,68);text(title,910,y+60,39,ivory);
 for(let s of [-1,1])glint(910+196*s,y+58,18)
}
function overlay(){
 const won=S.phase==='win',end=won||S.phase==='loss';
 if(S.phase==='guide'){
  panel('战斗指南',1220,744);
  const rows=['按住连续发射，移动会中断读条','瞬发，适合走位时攻击','近身冰冻，控制星骸裂片','向移动方向闪现，越过光束','打断星骸震荡，可在施法时使用','范围轰击，优先砸向聚集的裂片'];
  for(let i=0;i<6;i++){const x=394+Math.floor(i/3)*559,y=218+(i%3)*105;
   medallion(icons[i],x,y,41);const sk=KH.SK[p.sk[i]];
   text((i+1)+'  '+sk.n,x+64,y-18,27,gold,'left');text(sk.cd?('冷却 '+sk.cd+' 秒'):'读条 1.7 秒',x+221,y-18,21,silver,'left',ui,1,500);
   text(rows[i],x+64,y+20,23,'#fff2dc','left',ui,1,500)}
  line(390,494,1430,494,'#c495584f',2);
  text('踩住亮起的水晶 2 秒，避开红色扇形与旋转光束。',910,542,27,ivory,'center',ui,0,500);
  text(S.touch?'点怪切换目标，按住炎弹连续施法。拖动左侧摇杆即可接管自动走位。':'WASD 移动   ·   空格 炎弹   ·   Q 断咒   ·   R 喝药   ·   Tab 切换目标   ·   T 自动',910,600,24,silver,'center',ui,0,500);
  button('resume','返回',910,715,284);
  return
 }
 if(S.phase==='map'){
  panel('封印大厅',870,780);
  const ctr=[910,435],r=238;circle(...ctr,r+5,'#0e1931',gold,3);c.save();circle(...ctr,r);c.clip();c.drawImage(ART.arena,232,206,1360,534,910-r,435-r,r*2,r*2);circle(...ctr,r,'#00091d72');c.restore();
  for(let j of G.pads)diamond(910+j.x*.454,435+j.y*.454,16,j.on>0?'#ffbd33':'#4e6289',ivory,2);
  for(let u of G.units)if(u.alive){const X=910+u.x*.454,Y=435+u.y*.454;
    if(u.team)diamond(X,Y,u===b?24:13,'#b52c34','#ffd69a',3);else medallion(u.cls,X,Y,u===p?25:20)}
  button('resume','返回战场',910,743,320);
  return
 }
 if(S.phase==='pause'){
  panel('战斗暂停',890,578);text('星陨遗迹   ·   封印大厅     '+time(G.t),910,287,29,silver);
  button('resume',S.from==='ready'?'返回战场':'继续战斗',910,394,368);
  button('guide','战斗指南',735,514,290,false);button('stats','小队统计',1085,514,290,false);
  button('reset','重新挑战',735,621,290,false);button('sound',S.sound?'音效已开':'音效已关',1085,621,290,false);
  return
 }
 panel(end?(won?'挑战成功':'小队倒下了'):'小队统计',1110,730);
 text('碎星巨像   ·   '+time(G.clearTime??G.t)+'     ｜     你的打断  '+G.playerIntr+'     ｜     熄灭水晶  '+G.playerPads,910,199,26,gold);
 const party=[...G.party].sort((a,b)=>b.dmg-a.dmg);
 ['队员','总伤害','治疗量','承受伤害'].forEach((v,i)=>text(v,[510,867,1100,1313][i],256,23,silver,'center',ui,0,500));
 party.forEach((u,i)=>{
  const y=311+i*59;
  if(u===p)titleboard(392,y-27,1030,54);
  medallion(u.cls,454,y,23);text(u.name,500,y,25,u===p?gold:ivory,'left');
  c.fillStyle='#23304b';c.fillRect(619,y-5,136,10);
  c.fillStyle=u===p?'#fbd084':'#70b0df';c.fillRect(619,y-5,136*u.dmg/Math.max(1,party[0].dmg),10);
  for(let j=0;j<3;j++)text(toN([u.dmg,u.heal,u.taken][j]),[867,1100,1313][j],y,26,j===1?'#95ecbb':ivory,'center',ui,1,600)
 });
 if(end){
  text(won?(S.loot?'获得  '+S.loot.n+'    ·    装等 '+S.loot.il+'    ·    本场试玩':'封印已恢复'):'先用断咒打断震荡，再点亮起的水晶走过去。',910,622,27,won?'#8ceaff':gold);
  button('reset','返回备战',722,717,266,false);button('again','再战一次',1100,717,316)
 }else button('resume','返回战场',910,705,317)
}
function hud(ctx,state){
 c=ctx;S=state;G=S.g;p=G.player;b=G.boss;t=S.clock;S.buttons.length=0;
 c.save();c.lineJoin='round';c.lineCap='round';
 party();bossFrame();map();joystick();skills();bottom();
 if(S.phase==='play'||S.phase==='ready'){
 let help='',bc=b.bc;
 if(!p.alive)help='你已倒下，正在观战';
 else if(bc?.intr&&G.intr?.who==='player')help='按断咒打断震荡'+(S.touch?'':'  [Q]');
 else if(G.pads.some(a=>a.on>0&&a.me))help='点金色水晶，踩住 2 秒';
 else if(G.beam)help='避开旋转光束';
 else if(bc?.id==='summon')help='优先击破星骸裂片';
 else if(G.zones.some(z=>z.team===0&&KH.inZone(z,p.x,p.y,0)))help='离开红色区域';
 if(S.until>t)help=S.tip;
 if(help){const w=Math.max(240,help.length*29+75);titleboard(910-w/2,116,w,43);text(help,910,137,25,S.until>t?S.tint:gold,'center',ui,3)}
 }else overlay();
 c.restore()
}
window.Hud={draw:hud,controls,joy}
})();

;
/* 封印大厅，场景与触控使用同一组坐标换算。 */
(()=>{
const {sin,cos,PI,abs,min,max,hypot}=Math,T=PI*2,cl=x=>max(0,min(1,x));
const P=(x,y)=>[911+1.44*x,498+.626*y+25*sin(cl(y/500)*PI)];
const unproject=(x,y)=>{let w=(y-498)/.626;for(let k=0;k<6;k++)w=(y-498-25*sin(cl(w/500)*PI))/.626;return [(x-911)/1.44,w]};
const iso=(x,y)=>[x*1.44,y*.63];
let c,S,G,t;
const pos=u=>P(u.px+(u.x-u.px)*S.f,u.py+(u.y-u.py)*S.f);
function fillPath(pts,color,stroke,w=2){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(color){c.fillStyle=color;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}}
function glow(x,y,w,h,rgb,a,mode='lighter'){
 c.save();c.translate(x,y);c.scale(w,h);c.globalCompositeOperation=mode;c.globalAlpha*=cl(a);let g=c.createRadialGradient(0,0,0,0,0,1);
 for(let [k,l] of [[0,1],[.44,.42],[1,0]])g.addColorStop(k,'rgba('+rgb+','+l+')');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function ring(x,y,w,h,col,l,from=0,to=T){c.beginPath();c.ellipse(x,y,w,h,0,from,to);c.strokeStyle=col;c.lineWidth=l;c.stroke()}
function txt(v,x,y,size,ink,crit=false){
 c.save();c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';c.font=(crit?'italic 900 ':'bold ')+size+'px Georgia,"Songti SC","Noto Serif CJK SC",serif';c.strokeStyle='#110a17e8';c.lineWidth=4;c.strokeText(v,x,y);c.fillStyle=ink;c.fillText(v,x,y);c.restore()
}
function embers(){
 c.drawImage(ART.arena,0,0,1821,864);
 let pi=0;
 for(let [x,y] of [[95,558],[335,261],[552,214],[1272,220],[1671,362]]){
 const k=pi++,a=.33+.08*sin(k+t*7)+.08*cos(k+t*12);
 glow(x,y-8,83,75,'255,128,31',a);glow(x,y-15,20,40,'255,215,99',a);
 c.fillStyle='#ffe39c';for(let i=0;i<10;i++){let p=(t*.41+i*.9431+k*.459)%1;c.globalAlpha=.95-p*.85;c.fillRect(x+19*sin(i*73+k+p*2)+p*17,y-5-p*83,2+i%2,2+i%3)}
 c.globalAlpha=1;
 }
 for(let i=0;i<42;i++){const a=(i*1351.54+13)%1630+80+17*cos(i+t*.6),b=780-(i*193.97+t*(8+(i%5)))%705;c.globalAlpha=.36+.32*cos(i*6.55+t*2);c.fillStyle=i%2?'#ffe0a3':'#a4fbff';c.fillRect(a,b,3,3)}c.globalAlpha=1;
 const g=c.createLinearGradient(0,0,0,864);g.addColorStop(0,'#00071ec9');g.addColorStop(.14,'#00091b00');g.addColorStop(.81,'#02071600');g.addColorStop(1,'#02102891');c.fillStyle=g;c.fillRect(0,0,1821,864)
}
function sector(x,y,a,h,r,f,edge,l){
 const pts=[P(x,y)];let n=Math.max(4,Math.ceil(h*18));
 for(let i=0;i<=n;i++){let b=a-h+2*h*i/n;pts.push(P(x+r*cos(b),y+r*sin(b)))}
 fillPath(pts,f,edge,l)
}
function danger(){
 for(let z of G.zones){
  if(z.team!==0)continue;
  const f=1-z.t/z.dur;
  if(z.kind==='cone'||z.kind==='circle'){
  const a=z.a||0,h=z.kind==='circle'?PI:z.half;
  sector(z.x,z.y,a,h,z.r,'#e20d225b','#ff8a77',3);
  sector(z.x,z.y,a,h,z.r*cl(f),'#ff39249c','#ffcdc4',2)}
 }
 const q=G.beam;
 if(q){const warm=q.warm>0,L=q.len;
  sector(q.x,q.y,q.a,q.half,L,warm?'#ed305d69':'#fe293575','#ff8790',2);
  c.save();c.globalCompositeOperation='lighter';
  sector(q.x,q.y,q.a,warm?.006:.046,L,warm?'#ff8565':'#ff4337cd',null);
  if(!warm)sector(q.x,q.y,q.a,.012,L,'#fde5ab',null);
  c.restore()
 }
}
function crystals(top){
 for(const a of G.pads){
  if(a.on<=0)continue;
  const [x,y]=P(a.x,a.y),mine=a.me===1,met=a.p/a.need,w=a.r*1.44,h=a.r*.655;
  let co=mine?'#ffe17e':'#69faff';
  if(!top){
   glow(x,y,w*2,h*2,mine?'255,174,27':'20,200,255',.74);
   ring(x,y,w,h,'#0b2138',9);ring(x,y,w,h,co,4);
   ring(x,y,w+7,h+4,'#fffbe7',5,-PI/2,-PI/2+met*T);
   if(mine){
    const [X,Y]=P(G.player.x,G.player.y);if(hypot(X-x,Y-y)>w+12){c.save();c.setLineDash([9,10]);c.lineDashOffset=-t*31;c.beginPath();c.moveTo(X,Y);c.lineTo(x,y);c.strokeStyle='#ffec9980';c.lineWidth=4;c.stroke();c.restore()}
   }
  }else{
   const yy=y-55+5*sin(t*3.7);c.save();c.globalAlpha=met>.02?.65:1;
   glow(x,yy,51,75,mine?'255,197,49':'59,255,242',.7);
   fillPath([[x,yy-39],[x+20,yy-5],[x,yy+32],[x-20,yy-5]],mine?'#da6713':'#099dc8',co,3);
   fillPath([[x,yy-39],[x+20,yy-5],[x,yy+32]],co);fillPath([[x-20,yy-5],[x,yy-39],[x-5,yy-4]],'#fffcdc');
   c.restore();txt((mine?'踩住 ':'')+a.on.toFixed(1),x,y-116,25,co)
  }
 }
}
function activeRing(x,y,R,selected){
 let l=selected?'#3affcd':'#ff4f39',h=R*.33;
 glow(x,y,R+13,h+13,selected?'0,246,177':'254,45,26',selected?.43:.35);
 ring(x,y,R,h,l,7);ring(x,y,R,h,selected?'#eaffda':'#ffc273',2);
 for(let i=0;i<3;i++){let a=t*1.8+i*T/3;ring(x,y,R+5,h+4,l,2,a,a+.49)}
}
function foe(u){
 const [x,y]=pos(u),boss=u===G.boss,g=u.actT,cast=u.bc,a=cast?cast.t/cast.dur:0;
 const state={dead:u.alive?0:cl((u.deadT+(G.state==='ending'&&boss?2.8-G.endIn:0))/(boss?1.8:.52)),cast:cast?.id==='cone'?0:cast?.id==='beam'?1:a,slam:cast?.id==='cone'?a:(u.act==='atk'?cl(g/.68):0),hurt:cl((u.hitT-.08)*4),moving:u.moving,exposed:u.vulnT>0};
 if(state.slam>=1)state.slam=0;
 if(state.dead>=1)return;
 if(u.alive&&G.player.target===u.id)activeRing(x,y,boss?168:47,false);
 if(boss){c.save();if(G.player.y<u.y&&abs(G.player.x-u.x)<215)c.globalAlpha=.67;
 window.drawTitan(c,x,y,Math.min(348,Math.max(240,y-105)),t,state);c.restore();
 if(G.beam){const q=G.beam, [X,Y]=P(q.x+cos(q.a)*q.len,q.y+sin(q.a)*q.len);
 c.save();c.globalCompositeOperation='lighter';const yy=y-173;c.beginPath();c.moveTo(x+10,yy);c.lineTo(X,Y);c.lineCap='round';
 for(const [w,col] of [[38,'#f5134730'],[16,'#fd300b80'],[6,'#ffddaa']]){c.globalAlpha=q.warm>0?.33:.9;c.strokeStyle=col;c.lineWidth=w;c.stroke()}glow(x+10,yy,78,78,'255,51,23',.7);c.restore()}}
 else{
 window.drawSplinter(c,x,y,97,t,state);if(u.alive)smallbar(x,y-112,u.hp/u.hpMax,false);
 }
 S.targets.push({id:u.id,x,y:y-(boss?151:50),rx:boss?271:71,ry:boss?178:59,alive:u.alive});
}
function smallbar(x,y,v,ally=true){
 c.fillStyle='#130e17e6';c.beginPath();if(c.roundRect)c.roundRect(x-37,y-6,74,12,5);else c.rect(x-37,y-6,74,12);c.fill();c.strokeStyle='#f8dc9b9f';c.lineWidth=1.4;c.stroke();
 let g=c.createLinearGradient(0,y-4,0,y+4);g.addColorStop(0,ally?'#cdffab':'#fdafa2');g.addColorStop(1,ally?'#22b947':'#db1330');c.fillStyle=g;c.fillRect(x-34,y-3.5,68*cl(v),7)
}
const hs={mage:187,priest:162,warrior:152,hunter:158,rogue:144};
function hero(u){
 let [x,y]=pos(u), me=u===G.player, key=u.cls;
 let active=u.act&&u.act!=='die'&&u.actT<.38||!!u.cast||u.dash;
 const running=u.moving&&!u.cast&&!u.dash;
 let movingX=u.x-u.px,movingY=u.y-u.py;
 const look=running?movingX:cos(u.face),defaultD=key==='rogue'||key==='hunter'?-1:1;
 let dir=abs(look)>.015?Math.sign(look):x>910?-1:1,front=me&&(running?movingY>.15:sin(u.face)>.16);
 let base=front?'magefront':key;
 let anim=!u.alive?'idle':running?(Math.floor(u.walk*.49)%2?'run':'run2'):active?'attack':'idle';
 let tag=base+'-'+anim,m=anchors[tag],img=ART[tag],flip=dir/defaultD;
 let scale=hs[key]/anchors[base+'-idle'].h*(.98+.06*cl(u.y/305));
 const w=m.w*scale,h=m.h*scale;
 let lift=running?abs(sin(u.walk*1.55))*6:sin(t*3.12+u.id)*1.7;
 const k=cl(1-u.actT/.32), jump=active&&!u.cast?sin(k*PI):0;
 const xx=x+dir*jump*10,yy=y-lift-6*jump;
 glow(x,y,hs[key]*.49,21,'4,4,16',.88,'source-over');
 if(me&&u.alive)activeRing(x,y,73,true);
 c.save();c.translate(xx,yy);c.scale(flip,1);
 if(!u.alive){c.globalAlpha=.56;c.rotate(-1.42);c.translate(35,22)}
 c.drawImage(img,-m.fx*w,-m.fy*h,w,h);
 if(u.hitT>.10){c.globalAlpha=cl((u.hitT-.10)*3.3);c.globalCompositeOperation='lighter';c.drawImage(img,-m.fx*w,-m.fy*h,w,h)}
 c.restore();
 if(!u.alive)return;
 const top=max(113,yy-m.fy*h-11);
 if(me){
   c.save();c.translate(x,top-24+sin(t*4)*3);fillPath([[-17,-9],[0,-2],[17,-9],[0,13]],'#ffb52b','#361925',4);fillPath([[-15,-8],[0,-2],[15,-8],[0,5]],'#fff6b6');c.restore()
 }
 smallbar(x,top,u.hp/u.hpMax);
 const mt=base==='magefront'?[.455,-.884]:me?[.539,-.851]:key==='priest'?[.485,-.795]:[.505,-.62];
 u._spell=[xx+mt[0]*h*dir,yy+mt[1]*h];
 if(me&&!u.cast&&anim==='idle')glow(xx+dir*(front?.28:.32)*h,yy-h*.83,32,35,'255,128,26',.4+.18*sin(t*4))
}
window.spellMuzzle=(u,pr)=>u._spell;
function nums(){
 for(const q of S.nums){
 const age=t-q.start, f=cl(age/q.life);if(f>=1)continue;
 c.save();c.globalAlpha=cl((1-f)*3.4);let size=q.size*(1+.2*sin(cl(age/.17)*PI));
 txt(q.s,q.x+q.dx*f,q.y-(q.hero?56:39)*f,size,q.color,q.hero);c.restore()
 }
}
function draw(ctx,state,dt){
 c=ctx;S=state;G=S.g;t=S.clock;S.targets.length=0;
 c.save();c.translate(3*S.shake*sin(t*76),S.shake*5*cos(t*64));
 embers();danger();crystals(false);let b=G.boss;
 for(let u of G.units)if(u.team===1&&u!==b&&u.y<b.y)foe(u);
 foe(b);
 for(let u of G.party.filter(q=>q!==G.player).sort((a,b)=>a.y-b.y))hero(u);
 for(let u of G.units)if(u.team===1&&u!==b&&u.y>=b.y)foe(u);
 hero(G.player);
 crystals(true);
 window.SpellFX.draw(c,G,dt,P);nums();c.restore();
 if(G.player.hp/G.player.hpMax<.35&&G.player.alive){
 let v=c.createRadialGradient(910,432,400,910,432,930);v.addColorStop(0,'#ff000000');v.addColorStop(1,'#ff091d68');c.fillStyle=v;c.globalAlpha=.65+sin(5*t)*.3;c.fillRect(0,0,1821,864);c.globalAlpha=1}
}
window.Field={draw,P,unproject};
})();

;
/* 开荒 · 星陨遗迹  |  触控、键盘、战斗反馈与固定步长循环 */
(()=>{
'use strict';
const files=["arena","hunter-attack","hunter-idle","hunter-run","hunter-run2","i-blink","i-bolt","i-bow","i-cast","i-counter","i-dag","i-holy","i-hunter","i-ice","i-mage","i-meteor","i-pot","i-priest","i-ring","i-rogue","i-tank","i-warrior","mage-attack","mage-idle","mage-run","mage-run2","magefront-attack","magefront-idle","magefront-run","magefront-run2","priest-attack","priest-idle","priest-run","priest-run2","rogue-attack","rogue-idle","rogue-run","rogue-run2","splinter","titan-arm-l","titan-arm-r","titan-body","titan-fist-l","titan-fist-r","warrior-attack","warrior-idle","warrior-run","warrior-run2"];
const canvas=document.getElementById('play'), c=canvas.getContext('2d',{alpha:false});
const load=document.getElementById('load');
let loaded=0, live=false;
window.ART={};
function loadOne(name){
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>{
   ART[name]=img;
   loaded++;
   window.bootProgress(80+19*loaded/files.length,'正在唤醒碎星巨像');
   resolve();
  };
  img.onerror=()=>reject(Error('图片解码失败 '+name));
  if(!window.inlineImages[name])return reject(Error('图片缺失 '+name));
  img.src=window.inlineImages[name];
 });
}
let s, last=0, bank=0, dirty=true, dest=null, trial=0, lastOther=0, lane=0;
const taps=new Map(), down=new Set(), walkKeys=['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
const codeSkill={Space:0,Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5,KeyQ:4};
const choice={KeyR:'pot',KeyT:'auto',Tab:'cycle',KeyM:'sound'};
const play=()=>s.phase==='play'||s.phase==='ready';
const ended=()=>s.phase==='loss'||s.phase==='win';
function stop(){
 down.clear();taps.clear();dest=null;s.joy=null;s.press.clear();KH.stop(s.g);
}
function reset(go=false){
 if(s)stop();SpellFX.clear();last=bank=lastOther=lane=0;dirty=true;
 s={g:KH.start(42+trial++),touch:matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0,clock:0,phase:'ready',press:new Set(),hpLag:1,lifeLag:1,buttons:[],targets:[],nums:[],sound:SND_ON,f:1,shake:0,joy:null,until:0,tip:'',tint:'#ffecb7',from:'ready',loot:null};
 if(go)start()
}
function start(){
 if(s.phase==='ready'){s.phase='play';last=bank=0;dirty=true;sfx('pull');sfx('growl',.7)}
}
function overlay(name){
 if(ended())return;
 if(play())s.from=s.phase;
 stop();s.phase=name;last=0;dirty=true
}
function tip(str,col='#ffe0a1',d=1.2){
 if(s.g.boss.bc?.intr)return;
 s.tip=str;s.tint=col;s.until=s.clock+d
}
function cast(i,ptr){
 const g=s.g,p=g.player;if(!p.alive||g.state!=='play')return;
 if(i===4&&!g.boss.bc?.intr){tip('等巨像施放星骸震荡再打断');return}
 start();
 if(i===0||KH.SK[p.sk[i]].cast>0)dest=null;
 taps.set(ptr,i);s.press.add(i);KH.cast(g,i);
 if(i===0)KH.hold(g,0,true)
}
function release(ptr){
 if(!s)return;
 if(s.joy?.id===ptr)s.joy=null;
 if(!taps.has(ptr))return;
 const i=taps.get(ptr);taps.delete(ptr);
 if(![...taps.values()].includes(i)){s.press.delete(i);if(i===0)KH.hold(s.g,0,false)}
}
function action(id,ptr){
 const g=s.g,p=g.player;
 if(id==='sound'){SND_ON=s.sound=!s.sound;dirty=true;if(SND_ON){sndInit();sfx('click')}return}
 if(ended()){if(id==='again'||id==='reset')reset(id==='again');return}
 if(id==='resume'){s.phase=s.from;dirty=true;last=0;sfx('open');return}
 if(id==='reset'){reset();return}
 if(['pause','guide','map','stats'].includes(id)){sfx('open');overlay(id);return}
 if(!play()||g.state!=='play')return;
 if(id==='start'){start();return}
 if(/^s[0-5]$/.test(id))return cast(+id[1],ptr);
 if(id==='auto'){
  start();stop();KH.auto(g,!g.auto);
  tip(g.auto?'自动战斗已开启':'已切换为手动战斗');sfx('click');return
 }
 if(id==='pot'){
  if(!KH.potion(g))tip(!p.alive?'角色已倒下':p.hp>=p.hpMax?'生命已满':p.potCd>0?'药水冷却中':'药水已用完');
  return
 }
 if(id==='boss'||id==='cycle'){
  const foes=g.units.filter(u=>u.alive&&u.team===1);
  if(!foes.length)return;
  const u=id==='boss'?g.boss:foes[(foes.findIndex(v=>v.id===p.target)+1)%foes.length];
  if(KH.target(g,u.id))sfx('click')
 }
}
function point(e){
 const r=canvas.getBoundingClientRect();
 let x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 if(window.rot)[x,y]=[y,1-x];
 return [x*1821,y*864]
}
function hit(x,y){
 for(let i=s.buttons.length-1;i>=0;i--){
  const q=s.buttons[i],a=x-q.x,b=y-q.y;
  if(q.r?a*a+b*b<=q.r*q.r:a>=0&&b>=0&&a<=q.w&&b<=q.h)return q.id
 }
}
function drag(x,y){
 const j=s.joy,a=x-j.x,b=y-j.y,len=Math.hypot(a,b),d=Math.max(76,len);
 j.dx=len<9?0:a/d;j.dy=len<9?0:b/d;dest=null;
 if(j.dx||j.dy)start()
}
function moveHere(x,y){
 const scale=Math.min(1,485/Math.max(1,Math.hypot(x,y)));
 dest=[x*scale,y*scale];start();sfx('click',.52);
}
function pointer(e){
 if(!live||e.button>0)return;
 e.preventDefault();sndInit();const ptr=e.pointerId;
 try{canvas.setPointerCapture(ptr)}catch{}
 const [x,y]=point(e),id=hit(x,y);
 if(id==='joystick'&&play()&&!s.joy){s.joy={id:ptr,x:Hud.joy[0],y:Hud.joy[1],dx:0,dy:0};drag(x,y);return}
 if(id){action(id,ptr);return}
 if(!play())return;
 for(const pad of s.g.pads)if(pad.on>0){
  const [a,b]=Field.P(pad.x,pad.y);
  if(Math.hypot(a-x,(b-36-y)*.89)<92){moveHere(pad.x,pad.y);return}
 }
 for(let i=s.targets.length-1;i>=0;i--){
  const u=s.targets[i];if(u.alive&&Math.hypot((x-u.x)/u.rx,(y-u.y)/u.ry)<1){
   if(KH.target(s.g,u.id))sfx('click');return
  }
 }
 if(s.phase==='play'&&y>163&&y<763&&x>212&&x<1600)moveHere(...Field.unproject(x,y))
}
function drive(){
 let x=s.joy?.dx||0,y=s.joy?.dy||0;
 const held=(a,b)=>Number(down.has(a)||down.has(b));
 x+=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');
 y+=held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
 if(x||y){dest=null;x*=.48}
 else if(dest){
  const p=s.g.player;x=dest[0]-p.x;y=dest[1]-p.y;
  if(Math.hypot(x,y)<9||!p.alive){dest=null;x=y=0}
 }
 const d=Math.hypot(x,y)||1;
 KH.move(s.g,x/d,y/d)
}
function key(e){
 if(!live||e.metaKey||e.altKey||e.ctrlKey)return;
 const k=e.code;
 if(!walkKeys.includes(k)&&!(k in codeSkill)&&!(k in choice)&&k!=='Escape'&&k!=='Enter')return;
 e.preventDefault();if(e.repeat)return;sndInit();
 if(k==='Escape')return action(play()?'pause':'resume');
 if(k==='Enter')return action(ended()?'again':play()?'start':'resume');
 if(!play())return;
 if(k in codeSkill)return action('s'+codeSkill[k],k);
 if(k in choice)return action(choice[k],k);
 start();down.add(k)
}
canvas.addEventListener('pointerdown',pointer);
canvas.addEventListener('pointermove',e=>{
 if(!live)return;
 const [x,y]=point(e);
 if(s.joy?.id===e.pointerId)drag(x,y);
 else if(e.pointerType==='mouse')canvas.style.cursor=hit(x,y)?'pointer':play()?'crosshair':'default'
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>release(e.pointerId));
canvas.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',key);
window.addEventListener('keyup',e=>{down.delete(e.code);release(e.code)});
function suspend(){if(live&&s.phase==='play')overlay('pause')}
window.addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();last=0;dirty=true});
window.addEventListener('resize',()=>{if(live){s.joy=null;dirty=true}});
window.addEventListener('pagehide',suspend);
window.addEventListener('pageshow',()=>{if(live){last=0;dirty=true}});

const misses={res:'法力不足',range:'距离太远，靠近目标',close:'离目标太近',cd:'技能冷却中',notarget:'请先选中敌人',stun:'受控中',moving:'停下脚步才能读条'};
const sounds={m_bolt:'fire',m_meteor:'rush',m_blink:'blink',m_ring:'ice',m_ice:'ice',m_counter:'intr'};
function float(e){
 const g=s.g,u=g.byId[e.t];if(!u||!e.v)return;
 const [a,b]=Field.P(u.x,u.y), self=e.s===g.player.id, me=u===g.player, heal=e.k==='heal',crit=!!e.crit,hero=self&&!heal;
 let x=a,y=b-166,dx=18,size=29,color='#fff1d2',str=Math.round(e.v).toLocaleString('en-US');
 if(heal){if(e.v<38&&!me)return;color='#90ffad';str='+'+str;x-=58;dx=-20;if(me)sfx('heal',.36)}
 else if(!u.team){if(!me&&e.v<110)return;x+=32;color='#ff7766';str='−'+str;size=me?40:25;if(me){sfx('hit');s.shake=Math.max(s.shake,.45)}}
 else{
  if(!self&&(g.t-lastOther<.4||e.v<70))return;
  if(!self)lastOther=g.t;
  if(u===g.boss){if(self){x+=247;y-=104;dx=61}else{x-=217+(lane++%2)*92;y-=63+(lane%2)*21;dx=-27}}else y+=48;
  if(self){size=crit?60:49;color=crit?'#ffd04c':'#ffe486';sfx('fireHit',.68);if(crit)s.shake=.42}
  else if(crit){size=34;color='#ffdc98'}
 }
 s.nums.push({start:s.clock,life:hero?1.09:.79,x:Math.max(60,Math.min(1710,x)),y:Math.max(y,176),dx,s:str,color,size,hero})
}
function feedback(g,events){
 SpellFX.push(g,events);
 for(let e of events)switch(e.k){
 case 'cast':if(e.u===g.player.id)sfx('cast');break;
 case 'sk':if(e.u===g.player.id)sfx(sounds[e.id]||'star');
  else if(/^h_/.test(e.id))sfx('bow',.32);
  else if(/^w_/.test(e.id))sfx('swing',.33);
  else if(/^r_/.test(e.id))sfx('clang',.18);break;
 case 'dmg':case 'heal':float(e);break;
 case 'mcast':if(e.intr){s.until=0;sfx('alarm')}else sfx('warn',.47);break;
 case 'intr':s.until=0;sfx('intr');s.shake=.37;break;
 case 'padOk':sfx('holy');break;
 case 'padBoom':case 'smash':case 'shock':s.shake=1;sfx('quake');break;
 case 'boom':s.shake=Math.max(s.shake,e.fire?.8:.62);sfx(e.fire?'boom':'smash',.8);break;
 case 'adds':sfx('growl');tip('击破星骸裂片，暴露核心','#ffda9a',2.6);break;
 case 'expose':sfx('star');tip('集火巨像！','#98fafa',1.44);break;
 case 'die':if(e.u===g.boss.id||e.u===g.player.id)sfx('die');break;
 case 'clear':sfx('boom');s.shake=1.45;s.until=0;break;
 case 'pot':sfx('heal');break;
 case 'fail':if(misses[e.why])tip(misses[e.why],'#ffba94',.82);break
 }
}
function tick(){
 const g=s.g;drive();feedback(g,KH.step(g));
 if(g.state==='wipe'||g.state==='done'){
  stop();const win=g.result==='win';s.phase=win?'win':'loss';s.loot=win?KH.loot(g):null;dirty=true;sfx(win?'win':'lose')
 }
}
function render(dt){
 const g=s.g,p=g.player;
 s.hpLag=Math.max(g.boss.hp/g.boss.hpMax,s.hpLag-dt*.036);
 s.lifeLag=Math.max(p.hp/p.hpMax,s.lifeLag-dt*.35);
 s.nums=s.nums.filter(q=>s.clock-q.start<q.life);s.shake=Math.max(0,s.shake-dt*3.2);
 Field.draw(c,s,dt);
 if(dest){
  const [x,y]=Field.P(...dest);c.save();c.strokeStyle='#b8ffff';c.lineWidth=3;
  c.globalAlpha=.8;c.beginPath();c.ellipse(x,y,24+5*Math.sin(s.clock*9),10,0,0,Math.PI*2);c.stroke();c.restore()
 }
 Hud.draw(c,s);dirty=false
}
// 逻辑仍以每秒 30 步推进。仅在连续低帧率下减少像素填充，坐标与命中判定不变。
let quality=0,samples=0,drawTime=0;
function adapt(delta){
 if(!delta||!play())return;
 samples++;drawTime+=delta;
 if(samples<12&&drawTime<1.45)return;
 const avg=drawTime/samples;
 if(quality<2 && avg>.054){
  quality+=1;
  const k=quality===1?.79:.625;
  canvas.width=Math.round(1821*k);canvas.height=Math.round(864*k);
  c.setTransform(canvas.width/1821,0,0,canvas.height/864,0,0)
 }
 samples=drawTime=0;
}
function frame(now){
 const delta=last?Math.max(0,Math.min(.4,(now-last)/1000)):0;
 if(!document.hidden&&(dirty||play())&&(dirty||!last||delta>=(s.phase==='ready'?.032:.015))){
  last=now;const dt=play()?delta:0;adapt(dt);s.clock+=dt;
  if(s.phase==='play'){
   bank+=dt;
   while(bank>=KH.TICK&&s.phase==='play'){bank-=KH.TICK;tick()}
   s.f=bank/KH.TICK
  }
  render(dt)
 }
 requestAnimationFrame(frame)
}
Promise.resolve(window.artReady).then(()=>{
 document.documentElement.style.setProperty('--scene','url("'+window.inlineImages.arena+'")');
 return Promise.all(files.map(loadOne));
}).then(()=>{
 reset();render(0);live=true;load.remove();requestAnimationFrame(frame);
 if(window.bootOK)window.bootOK();
 window.inlineImages=null;
}).catch(error=>{
 console.error('加载战场失败',error);
 window.bootRetry('战场未能加载，请重试或用 Safari 打开')
});
})();

