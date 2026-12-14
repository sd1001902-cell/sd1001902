/* ================= 数据：职业、技能、首领（样板） ================= */
const ARENA_R = 500, KY = 0.62, GCD = 1.0, HEAL_RANGE = 470;
/* tg：enemy 要敌方目标 / ally 加给队友 / self 自己；gcd：占不占公共冷却；cast：读条秒数（读条要站定）；intr：能打断 */
const SK = {
  // —— 战士（坦克）——
  w_slash:  { n: '重斩', ic: 'slash',  col: '#d9d2c2', cast: 0, cd: 3,  cost: 0,  gcd: 1, range: 'melee', tg: 'enemy', d: '近身一刀，伤害不低，涨 15 点怒气，很招仇恨。' },
  w_bash:   { n: '盾击', ic: 'bash',   col: '#e0b860', cast: 0, cd: 10, cost: 0,  gcd: 0, range: 'melee', tg: 'enemy', intr: 1, d: '用盾猛撞，打断对方读条。不占公共冷却。' },
  w_taunt:  { n: '挑衅', ic: 'taunt',  col: '#d8583c', cast: 0, cd: 8,  cost: 0,  gcd: 0, range: 340, tg: 'enemy', d: '逼目标来打你 5 秒，仇恨拉到最高。小怪跑去打队友时用。' },
  w_quake:  { n: '震地', ic: 'quake',  col: '#c8924e', cast: 0, cd: 14, cost: 40, gcd: 1, tg: 'self', d: '耗 40 怒气，震伤身边所有敌人，小怪眩晕 2 秒，仇恨很高。' },
  w_wall:   { n: '铁壁', ic: 'wall',   col: '#9fb2c6', cast: 0, cd: 24, cost: 0,  gcd: 0, tg: 'self', d: '6 秒内受到的伤害减半。首领抬手横扫时开。' },
  w_charge: { n: '冲锋', ic: 'charge', col: '#d9d2c2', cast: 0, cd: 12, cost: 0,  gcd: 0, range: 470, minRange: 70, tg: 'enemy', d: '冲到目标面前，涨 20 点怒气。' },
  // —— 法师（远程输出）——
  m_bolt:   { n: '炎弹', ic: 'flame',  col: '#f08a3c', cast: 1.7, cd: 0,  cost: 30, gcd: 1, range: 440, tg: 'enemy', d: '读条 1.7 秒，主要的输出手段。读条时不能动。' },
  m_counter:{ n: '断咒', ic: 'counter',col: '#b58cf0', cast: 0, cd: 14, cost: 0,  gcd: 0, range: 440, tg: 'enemy', intr: 1, d: '打断对方读条。不占公共冷却，读条中也能按。' },
  m_ice:    { n: '冰刺', ic: 'ice',    col: '#8fd0f0', cast: 0, cd: 2.5,cost: 20, gcd: 1, range: 440, tg: 'enemy', d: '瞬发，走位时也能放。小怪被打中会减速 3 秒。' },
  m_ring:   { n: '霜环', ic: 'ring',   col: '#8fd0f0', cast: 0, cd: 18, cost: 40, gcd: 1, tg: 'self', d: '震伤身边的敌人，小怪定身 3 秒。被小怪贴脸时用。' },
  m_blink:  { n: '瞬步', ic: 'blink',  col: '#b58cf0', cast: 0, cd: 14, cost: 0,  gcd: 0, tg: 'self', d: '朝走的方向闪出一段。来不及走出圈时救命。' },
  m_meteor: { n: '坠焰', ic: 'meteor', col: '#f0603c', cast: 2.2, cd: 30, cost: 80, gcd: 1, range: 440, tg: 'enemy', d: '读条 2.2 秒，砸下一团烈焰，伤害很高，旁边的敌人也挨一半。' },
  // —— 牧师（治疗）——
  p_mend:   { n: '愈合', ic: 'mend',   col: '#f0e0a0', cast: 1.5, cd: 0,  cost: 28, gcd: 1, tg: 'ally', d: '读条 1.5 秒，治疗一个队友。没点人就加给血最少的。' },
  p_purify: { n: '净化', ic: 'purify', col: '#c8f0e0', cast: 0, cd: 5,  cost: 15, gcd: 1, tg: 'ally', d: '解掉队友身上的「蚀星」。' },
  p_hot:    { n: '抚慰', ic: 'hot',    col: '#a8e0a0', cast: 0, cd: 0,  cost: 30, gcd: 1, tg: 'ally', d: '瞬发，8 秒内持续回血。走位时也能放。' },
  p_ward:   { n: '庇护', ic: 'ward',   col: '#f0e0a0', cast: 0, cd: 7,  cost: 35, gcd: 1, tg: 'ally', d: '瞬发，给队友套一层能挡 700 伤害的护盾。' },
  p_prayer: { n: '群愈', ic: 'prayer', col: '#f0e0a0', cast: 2,  cd: 10, cost: 70, gcd: 1, tg: 'self', d: '读条 2 秒，治疗附近所有队友。全队一起掉血时用。' },
  p_grace:  { n: '神恩', ic: 'grace',  col: '#fff0b0', cast: 0, cd: 40, cost: 0,  gcd: 0, tg: 'ally', d: '瞬间回满队友将近一半的血。救急用，不占公共冷却。' },
  // —— 电脑队友专用 ——
  h_pierce: { n: '穿甲箭', cast: 1.0, cd: 6, cost: 0, gcd: 1, range: 480, tg: 'enemy' },
  r_stab:   { n: '背刺', cast: 0, cd: 5, cost: 0, gcd: 1, range: 'melee', tg: 'enemy' },
  r_kick:   { n: '封喉', cast: 0, cd: 20, cost: 0, gcd: 0, range: 'melee', tg: 'enemy', intr: 1 },
};
/* 技能盘 6 个键：第 1 个是右下角的大键，第 2～4 个贴着它，第 5、6 个在外圈 */
const CLS = {
  warrior: { n: '战士', role: 'tank', roleN: '坦克', hp: 5600, armor: .35, thr: 3.4, spd: 158, r: 13, res: { n: '怒气', max: 100, start: 0, regen: 0, col: '#c0442e' }, auto: { dmg: 95, iv: 1.6, melee: 1 },
    sk: ['w_slash', 'w_bash', 'w_taunt', 'w_quake', 'w_wall', 'w_charge'], intro: '顶在最前面挨打。把首领的脸转开，别让它对着队友；小怪出来要拉住。' },
  mage: { n: '法师', role: 'dps', roleN: '输出', hp: 2800, armor: 0, thr: 1, spd: 158, r: 12, res: { n: '法力', max: 1000, start: 1000, regen: 13, col: '#3f78d8' }, auto: null, rng: 440,
    sk: ['m_bolt', 'm_counter', 'm_ice', 'm_ring', 'm_blink', 'm_meteor'], intro: '站远了读条打伤害。地上起圈就走，首领读条就打断。' },
  priest: { n: '牧师', role: 'heal', roleN: '治疗', hp: 3000, armor: 0, thr: 1, spd: 158, r: 12, res: { n: '法力', max: 1000, start: 1000, regen: 15, col: '#3f78d8' }, auto: { dmg: 42, iv: 2, proj: 'holy', range: 440 }, rng: 440,
    sk: ['p_mend', 'p_purify', 'p_hot', 'p_ward', 'p_prayer', 'p_grace'], intro: '盯着左边的血条，谁掉血加谁。点一下血条可以指定加给谁。' },
  hunter: { n: '猎人', role: 'dps', roleN: '输出', hp: 3200, armor: .1, thr: 1, spd: 158, r: 12, res: null, auto: { dmg: 175, iv: 1.5, proj: 'arrow', range: 480 }, rng: 480, sk: [] },
  rogue: { n: '刺客', role: 'dps', roleN: '输出', hp: 3400, armor: .15, thr: 1, spd: 164, r: 12, res: null, auto: { dmg: 118, iv: 1.0, melee: 1 }, sk: [] },
};
const BOT_NAME = { warrior: '铁砧', priest: '白芷', mage: '灰袍', hunter: '长耳', rogue: '夜枭' };
const BOSS = {
  n: '碎星巨像', hp: 118000, r: 46, spd: 92,
  melee: { dmg: 460, iv: 1.8 },
  cleave: { n: '横扫', dmg: 900, range: 220, half: .95, wind: 1.4, cd: 11 },
  star: { n: '坠星', dmg: 1050, r: 72, delay: 1.8, cd: 14, cd2: 10.5 },
  shock: { n: '星骸震荡', cast: 3, pct: .3, cd: 24, first: 15 },
  dot: { n: '蚀星', pct: .025, t: 12, cd: 20, first: 9 },
  adds: { n: 3, hp: 4200, dmg: 100, iv: 1.4, spd: 118, r: 15, name: '星骸裂片' },
  shatter: { n: '崩解', cast: 2.2, at: .5 },
  enrage: 280,
};
