/* ================= 数据：天赋（0.6 重做） =================
   每个职业三系 = 三种打法。2 级起每升一级给一点（10 级 9 点）。每一系四个天赋：
     第一层 两个被动（3 点、2 点）
     第二层 row:1  这一系投够 3 点才能点——这一系的「体系」：改掉某个技能的用法（flag）
     第三层 row:2  这一系投够 5 点才能点——学一个新的主动技能（learn），默认顶掉技能栏上的 rep
   带 role 的系决定进副本站哪个位置：哪一系点得最多，就按那一系的位置（一样多取靠前的；一点没点按职业默认）。
   效果写成数据：sk + dmg / cd / cost / cast / dur 是改某个技能（每点的量）；stat 是改属性；flag 是特殊效果（内核里按名字找）。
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
      { id: 'p11', n: '妙手', max: 3, sk: 'p_heal', dmg: .08, d: '愈合治疗量 +8%' }, { id: 'p12', n: '绵长', max: 2, sk: 'p_hot', dur: 2, d: '抚慰多持续 2 秒' },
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
const TAL = {}; for (const c in TREE) TREE[c].forEach((tr, ti) => tr.t.forEach(t => { t.tree = ti; t.cls = c; TAL[t.id] = t }));
const talPoints = lv => Math.max(0, lv - 1);
const TAL_VER = 2;                                                 // 存档里的天赋是哪一版的；不是这一版就清掉、退点
const OFF_DPS = { warrior: 1.2, paladin: 1.3, priest: 1.45 };       // 本来不是输出的职业点了输出系：伤害乘这么多，补上基础技能的差距
const OFF_HEAL = { paladin: 1.5 };
