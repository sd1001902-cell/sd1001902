/* ================= 数据：天赋 =================
   每个职业三系。5 级起每升一级给一点。每系第一层两个天赋，第二层一个招牌天赋（这一系投够 3 点才能点）。后面几层随等级上限开放。
   效果写成数据：sk + dmg / cd / cost / cast / dur 是改某个技能（每点的量）；stat 是改属性；flag 是特殊效果（内核里按名字找） */
const TREE = {
  warrior: [
    { n: '铁壁', d: '更耐打，拉得更稳', t: [{ id: 'w11', n: '坚甲', max: 3, stat: 'arm', v: .03, d: '护甲 +3%' }, { id: 'w12', n: '激怒', max: 2, stat: 'rage', v: .25, d: '挨打涨的怒气 +25%' }, { id: 'w13', n: '连环盾', max: 1, row: 1, sk: 'w_bash', cd: -4, d: '盾击的冷却缩短 4 秒' }] },
    { n: '破阵', d: '每一刀更重', t: [{ id: 'w21', n: '重击', max: 3, sk: 'w_slash', dmg: .08, d: '重斩伤害 +8%' }, { id: 'w22', n: '余震', max: 2, sk: 'w_quake', dmg: .15, d: '震地伤害 +15%' }, { id: 'w23', n: '斩杀', max: 1, row: 1, flag: 'exec', d: '目标血量低于三成时，重斩伤害 +50%' }] },
    { n: '狂澜', d: '出手更快，越打越凶', t: [{ id: 'w31', n: '快刀', max: 3, sk: 'w_slash', cd: -.3, d: '重斩的冷却缩短 0.3 秒' }, { id: 'w32', n: '血气', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' }, { id: 'w33', n: '嗜战', max: 1, row: 1, flag: 'lifecrit', d: '打出暴击时回复 3% 生命' }] },
  ],
  paladin: [
    { n: '守誓', d: '更耐打，拉得更稳', t: [{ id: 'l11', n: '厚甲', max: 3, stat: 'arm', v: .03, d: '护甲 +3%' }, { id: 'l12', n: '威压', max: 2, stat: 'thr', v: .1, d: '仇恨 +10%' }, { id: 'l13', n: '燎原', max: 1, row: 1, flag: 'bigground', d: '灼地的范围扩大三成' }] },
    { n: '圣疗', d: '加血更多更快', t: [{ id: 'l21', n: '暖光', max: 3, sk: 'pl_light', dmg: .08, d: '圣疗治疗量 +8%' }, { id: 'l22', n: '省力', max: 2, sk: 'pl_light', cost: -.1, d: '圣疗耗的法力 -10%' }, { id: 'l23', n: '快手', max: 1, row: 1, sk: 'pl_light', cast: -.5, d: '圣疗的读条缩短 0.5 秒' }] },
    { n: '惩戒', d: '打得更疼', t: [{ id: 'l31', n: '重裁', max: 3, sk: 'pl_strike', dmg: .08, d: '裁决伤害 +8%' }, { id: 'l32', n: '锐气', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' }, { id: 'l33', n: '重槌', max: 1, row: 1, sk: 'pl_hammer', dmg: 2, cd: -4, d: '制裁的伤害变成三倍，冷却缩短 4 秒' }] },
  ],
  priest: [
    { n: '愈光', d: '单个加血更强', t: [{ id: 'p11', n: '暖流', max: 3, sk: 'p_mend', dmg: .08, d: '愈合治疗量 +8%' }, { id: 'p12', n: '熟手', max: 2, sk: 'p_mend', cast: -.1, d: '愈合的读条缩短 0.1 秒' }, { id: 'p13', n: '绵长', max: 1, row: 1, sk: 'p_hot', dur: 4, d: '抚慰多持续 4 秒' }] },
    { n: '庇佑', d: '护盾更厚更勤', t: [{ id: 'p21', n: '厚盾', max: 3, sk: 'p_ward', dmg: .12, d: '庇护能挡的伤害 +12%' }, { id: 'p22', n: '勤护', max: 2, sk: 'p_ward', cd: -1, d: '庇护的冷却缩短 1 秒' }, { id: 'p23', n: '余晖', max: 1, row: 1, flag: 'wardheal', d: '庇护被打破或到期时，给目标回一口血' }] },
    { n: '黯蚀', d: '自己打得更疼', t: [{ id: 'p31', n: '灼光', max: 3, sk: 'p_smite', dmg: .08, d: '圣击伤害 +8%' }, { id: 'p32', n: '凝神', max: 2, sk: 'p_smite', cost: -.1, d: '圣击耗的法力 -10%' }, { id: 'p33', n: '疾咒', max: 1, row: 1, sk: 'p_smite', cast: -.3, d: '圣击的读条缩短 0.3 秒' }] },
  ],
  mage: [
    { n: '烈焰', d: '炎弹更疼', t: [{ id: 'm11', n: '炽热', max: 3, sk: 'm_bolt', dmg: .06, d: '炎弹伤害 +6%' }, { id: 'm12', n: '疾咏', max: 2, sk: 'm_bolt', cast: -.1, d: '炎弹的读条缩短 0.1 秒' }, { id: 'm13', n: '连珠', max: 1, row: 1, flag: 'hotstreak', d: '炎弹打出暴击后，下一发炎弹瞬发' }] },
    { n: '寒霜', d: '边走边打，控场更勤', t: [{ id: 'm21', n: '锐冰', max: 3, sk: 'm_ice', dmg: .1, d: '冰刺伤害 +10%' }, { id: 'm22', n: '寒潮', max: 2, sk: 'm_ring', cd: -3, d: '霜环的冷却缩短 3 秒' }, { id: 'm23', n: '冰雨', max: 1, row: 1, sk: 'm_ice', cdSet: 0, d: '冰刺没有冷却' }] },
    { n: '星术', d: '法力更足，大招更勤', t: [{ id: 'm31', n: '冥想', max: 3, stat: 'regen', v: .1, d: '法力回复 +10%' }, { id: 'm32', n: '轻身', max: 2, sk: 'm_blink', cd: -2, d: '瞬步的冷却缩短 2 秒' }, { id: 'm33', n: '流星', max: 1, row: 1, sk: 'm_meteor', cd: -10, d: '坠焰的冷却缩短 10 秒' }] },
  ],
  hunter: [
    { n: '神射', d: '站定了一箭一箭地射', t: [{ id: 'h11', n: '准星', max: 3, sk: 'h_aim', dmg: .07, d: '瞄射伤害 +7%' }, { id: 'h12', n: '鹰眼', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' }, { id: 'h13', n: '快瞄', max: 1, row: 1, sk: 'h_aim', cast: -.3, d: '瞄射的读条缩短 0.3 秒' }] },
    { n: '游猎', d: '边走边射', t: [{ id: 'h21', n: '连珠箭', max: 3, sk: 'h_quick', dmg: .1, d: '速射伤害 +10%' }, { id: 'h22', n: '轻足', max: 2, stat: 'spd', v: .03, d: '移动速度 +3%' }, { id: 'h23', n: '疾射', max: 1, row: 1, sk: 'h_quick', cd: -1.5, d: '速射的冷却缩短 1.5 秒' }] },
    { n: '机关', d: '兽夹和箭雨', t: [{ id: 'h31', n: '密雨', max: 3, sk: 'h_rain', dmg: .1, d: '箭雨伤害 +10%' }, { id: 'h32', n: '铁齿', max: 2, sk: 'h_trap', dur: 1, d: '冰夹多定身 1 秒' }, { id: 'h33', n: '爆夹', max: 1, row: 1, flag: 'boomtrap', d: '冰夹触发时炸开，伤到周围的敌人' }] },
  ],
  rogue: [
    { n: '刺杀', d: '每一刀更狠', t: [{ id: 'r11', n: '利刃', max: 3, sk: 'r_cut', dmg: .07, d: '撕裂伤害 +7%' }, { id: 'r12', n: '要害', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' }, { id: 'r13', n: '补刀', max: 1, row: 1, sk: 'r_exec', cd: -3, d: '处决的冷却缩短 3 秒' }] },
    { n: '淬毒', d: '让毒去咬', t: [{ id: 'r21', n: '烈毒', max: 3, sk: 'r_poison', dmg: .1, d: '淬毒伤害 +10%' }, { id: 'r22', n: '久毒', max: 2, sk: 'r_poison', dur: 2, d: '淬毒多持续 2 秒' }, { id: 'r23', n: '毒发', max: 1, row: 1, flag: 'venom', d: '撕裂有三成几率让目标身上的毒立刻多咬一口' }] },
    { n: '影遁', d: '更灵活，更难打中', t: [{ id: 'r31', n: '调息', max: 3, stat: 'regen', v: .08, d: '能量回复 +8%' }, { id: 'r32', n: '滑步', max: 2, sk: 'r_evade', dur: .5, d: '闪避多持续 0.5 秒' }, { id: 'r33', n: '如影', max: 1, row: 1, sk: 'r_step', cd: -5, d: '影步的冷却缩短 5 秒' }] },
  ],
};
const TAL = {}; for (const c in TREE) TREE[c].forEach((tr, ti) => tr.t.forEach(t => { t.tree = ti; t.cls = c; TAL[t.id] = t }));
const talPoints = lv => Math.max(0, lv - 4);
