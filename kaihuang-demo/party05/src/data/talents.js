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
    { n: '破阵', role: 'dps', d: '输出 · 撕裂流血，破甲断岳，残血斩杀', t: [
      { id: 'w21', n: '重击', max: 3, sk: 'w_slash', dmg: .08, d: '重斩伤害 +8%' }, { id: 'w22', n: '余震', max: 2, sk: 'w_quake', dmg: .15, d: '震地伤害 +15%' },
      { id: 'w23', n: '破甲', max: 1, row: 1, flag: 'sunder', sk: 'w_slash', d: '重斩给目标叠「破甲」（最多 3 层，12 秒），每层让你对它的伤害 +5%' }, { id: 'w24', n: '断岳', max: 1, row: 2, learn: 'w_cleave', rep: 'w_taunt', d: '学会断岳。破甲越多伤害越高，目标生命低于 30% 时再提高 15%。' }] },
    { n: '狂澜', role: 'dps', d: '输出 · 暴击叠血怒，越打越快', t: [
      { id: 'w31', n: '快刀', max: 3, sk: 'w_slash', cd: -.25, d: '重斩的冷却缩短 0.25 秒' }, { id: 'w32', n: '血气', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' },
      { id: 'w33', n: '血怒', max: 1, row: 1, flag: 'fury', ic: 'flame', d: '每次暴击叠一层「血怒」（最多 5 层，8 秒），每层伤害 +4%、普通攻击快 4%' }, { id: 'w34', n: '狂暴', max: 1, row: 2, learn: 'w_rage', rep: 'w_taunt', d: '学会「狂暴」：10 秒内暴击率 +30%，普通攻击快三成' }] },
  ],
  paladin: [
    { n: '守誓', role: 'tank', d: '坦克 · 更耐打，拉得更稳', t: [
      { id: 'l11', n: '厚甲', max: 3, stat: 'arm', v: .03, d: '护甲 +3%', alt: ['t_a_hp', '主修惩戒时，每点最大生命 +2%'] }, { id: 'l12', n: '威压', max: 2, stat: 'thr', v: .1, d: '仇恨 +10%', alt: ['t_a_calm', '主修惩戒时反过来，每点仇恨 −10%'] },
      { id: 'l13', n: '燎原', max: 1, row: 1, flag: 'bigground', sk: 'pl_ground', d: '灼地的范围扩大三成', alt: ['t_a_ground', '主修惩戒时，站在自己的灼地里每秒回 1% 生命'] }, { id: 'l14', n: '圣盾', max: 1, row: 2, learn: 'pl_shield', rep: 'pl_ward', d: '学会「圣盾」：3 秒内不受任何伤害' }] },
    { n: '圣疗', role: 'heal', d: '治疗 · 盯着血条加血', t: [
      { id: 'l21', n: '暖光', max: 3, sk: 'pl_light', dmg: .08, d: '圣疗治疗量 +8%', alt: ['t_a_strike', '主修惩戒时，裁决打中，每点回自己 0.5% 生命'] }, { id: 'l22', n: '省力', max: 2, sk: 'pl_light', cost: -.1, d: '圣疗耗的法力 −10%', alt: ['t_a_mana', '主修惩戒时，每点让法力回得快 10%'] },
      { id: 'l23', n: '快手', max: 1, row: 1, sk: 'pl_light', cast: -.5, d: '圣疗的读条缩短 0.5 秒', alt: ['t_a_brave', '主修惩戒时，生命低于一半，裁决的回血翻倍'] }, { id: 'l24', n: '普照', max: 1, row: 2, learn: 'pl_dawn', rep: 'pl_taunt', d: '学会「普照」：立刻给全队加一口血' }] },
    { n: '惩戒', role: 'dps', d: '输出 · 裁决和剑光叠印，风暴群攻，审判引爆', t: [
      { id: 'l31', n: '重裁', max: 3, sk: 'pl_strike', dmg: .08, d: '裁决伤害 +8%' }, { id: 'l32', n: '锐气', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' },
      { id: 'l33', n: '圣印', max: 1, row: 1, flag: 'seal', sk: 'pl_strike', d: '裁决给目标叠「圣印」（最多 3 层，15 秒）。每名圣骑士各叠各的，只能引爆自己的' }, { id: 'l34', n: '审判', max: 1, row: 2, learn: 'pl_judge', rep: 'pl_taunt', d: '学会「审判」：远远一击引爆自己的圣印，每层再加伤害，并让目标 8 秒内多挨 8%' }] },
  ],
  hunter: [
    { n: '精准', d: '速射蓄势，瞄射重击', t: [
      { id: 'h11', n: '稳瞄', max: 3, sk: 'h_aim', dmg: .08, d: '瞄射伤害 +8%' }, { id: 'h12', n: '快拉', max: 2, sk: 'h_aim', cast: -.15, d: '瞄射的读条缩短 0.15 秒' },
      { id: 'h13', n: '蓄势', max: 1, row: 1, flag: 'steady', sk: 'h_quick', d: '速射出手后，下一发瞄射读条减半' }, { id: 'h14', n: '穿云箭', max: 1, row: 2, learn: 'h_pierce', rep: 'h_trap', d: '学会「穿云箭」：读条 1.5 秒，一箭穿透一条线上所有的怪' }] },
    { n: '驭兽', d: '带一只契兽一起打', t: [
      { id: 'h21', n: '驯养', max: 3, stat: 'pet', v: .12, ic: 'slash', d: '契兽伤害 +12%（这一系点了任意一点就有契兽跟着你）' }, { id: 'h22', n: '协同', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' },
      { id: 'h23', n: '同猎', max: 1, row: 1, flag: 'pack', ic: 'aim', d: '你和契兽打同一个目标时，你的伤害 +6%' }, { id: 'h24', n: '扑咬', max: 1, row: 2, learn: 'h_bite', rep: 'h_trap', d: '学会「扑咬」：让契兽狠咬一口，目标流血 8 秒。野外和副本中，目标周围 160 码内的交战敌人各受八成伤害' }] },
    { n: '游猎', d: '毒箭和陷阱，边走边打', t: [
      { id: 'h31', n: '利箭', max: 3, sk: 'h_quick', dmg: .08, d: '速射伤害 +8%' }, { id: 'h32', n: '轻身', max: 2, sk: 'h_roll', cd: -1.5, d: '翻滚的冷却缩短 1.5 秒' },
      { id: 'h33', n: '毒箭', max: 1, row: 1, flag: 'venomshot', ic: 'poison', d: '速射命中后让目标中毒 6 秒，连射的追加箭只造成直接伤害' }, { id: 'h34', n: '爆裂陷阱', max: 1, row: 2, learn: 'h_bomb', rep: 'h_trap', d: '学会「爆裂陷阱」：往目标脚下扔一个陷阱，1 秒后炸开一片' }] },
  ],
  rogue: [
    { n: '奇袭', d: '绕到背后下重手', t: [
      { id: 'r11', n: '狠手', max: 3, sk: 'r_cut', dmg: .08, d: '撕裂伤害 +8%' }, { id: 'r12', n: '冷血', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' },
      { id: 'r13', n: '背袭', max: 1, row: 1, flag: 'backstab', sk: 'r_step', d: '在目标背后出手，伤害 +15%' }, { id: 'r14', n: '背刺', max: 1, row: 2, learn: 'r_stab', rep: 'r_evade', d: '学会「背刺」：狠狠一刺，得 2 个连击点；在背后时必定暴击' }] },
    { n: '淬毒', d: '毒越挂越多，持续掉血', t: [
      { id: 'r21', n: '剧毒', max: 3, sk: 'r_poison', dmg: .1, d: '淬毒的伤害 +10%' }, { id: 'r22', n: '持久', max: 2, sk: 'r_poison', dmg: .05, d: '淬毒伤害再 +5%' },
      { id: 'r23', n: '毒发', max: 1, row: 1, flag: 'venom', sk: 'r_poison', d: '撕裂有三成几率让目标身上的毒立刻再发作一次' }, { id: 'r24', n: '毒雾', max: 1, row: 2, learn: 'r_cloud', rep: 'r_evade', d: '学会「毒雾」：在目标脚下放一片毒雾 8 秒' }] },
    { n: '影遁', d: '来去如风，能量用不完', t: [
      { id: 'r31', n: '调息', max: 3, flag: 't_cutpower', ic: 'slash', on: 'r_cut', d: '撕裂、背刺伤害 +4%' }, { id: 'r32', n: '滑步', max: 2, sk: 'r_evade', dur: .5, d: '闪避多持续 0.5 秒' },
      { id: 'r33', n: '影袭', max: 1, row: 1, flag: 'shcrit', sk: 'r_step', cd: -4, d: '影步的冷却缩短 4 秒，影步之后 4 秒内暴击率 +60%。野外和副本中，溢出部分转为暴击伤害，最多 +20%' }, { id: 'r34', n: '疾风', max: 1, row: 2, learn: 'r_flurry', rep: 'r_evade', d: '学会「疾风」：8 秒内出手不耗能量' }] },
  ],
  priest: [
    { n: '祈愈', role: 'heal', d: '治疗 · 加得多，加得久', t: [
      { id: 'p11', n: '妙手', max: 3, sk: 'p_mend', dmg: .08, d: '愈合治疗量 +8%', alt: ['t_a_give', '主修咒时，放灼魂，每点给血最少的队友回 1% 生命'] }, { id: 'p12', n: '绵长', max: 2, sk: 'p_hot', dur: 2, d: '抚慰多持续 2 秒', alt: ['t_a_hp', '主修咒时，每点最大生命 +2%'] },
      { id: 'p13', n: '齐心', max: 1, row: 1, sk: 'p_prayer', cd: -4, d: '群愈的冷却缩短 4 秒' }, { id: 'p14', n: '回春', max: 1, row: 2, learn: 'p_bloom', rep: 'p_purify', d: '学会「回春」：全队 10 秒内持续回血' }] },
    { n: '护佑', role: 'heal', d: '治疗 · 先套盾，少挨打', t: [
      { id: 'p21', n: '厚盾', max: 3, sk: 'p_ward', dmg: .1, d: '庇护能挡的伤害 +10%', alt: ['t_a_shell', '主修咒时，放灼魂给自己套一层盾，每点能挡 100 伤害'] }, { id: 'p22', n: '勤护', max: 2, sk: 'p_ward', cd: -2, d: '庇护的冷却缩短 2 秒', alt: ['t_a_guard', '主修咒时，身上有盾，每点受到的伤害 −3%'] },
      { id: 'p23', n: '余荫', max: 1, row: 1, flag: 'wardmend', sk: 'p_ward', d: '套上庇护时立刻给目标回 8% 生命', alt: ['t_a_ward', '主修咒时，生命掉到四成以下，自动给自己套一层庇护，冷却 45 秒'] }, { id: 'p24', n: '金钟', max: 1, row: 2, learn: 'p_bell', rep: 'p_purify', d: '学会「金钟」：给一个人罩上金钟，5 秒内只挨四成伤害' }] },
    { n: '咒', role: 'dps', d: '输出 · 圣击挂灼痕，灼魂吸血', t: [
      { id: 'p31', n: '厉击', max: 3, sk: 'p_smite', dmg: .1, d: '圣击伤害 +10%' }, { id: 'p32', n: '明心', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' },
      { id: 'p33', n: '灼痕', max: 1, row: 1, flag: 'sear', sk: 'p_smite', d: '圣击命中后留下灼痕，持续 8 秒' }, { id: 'p34', n: '灼魂', max: 1, row: 2, learn: 'p_drain', rep: 'p_purify', d: '学会「灼魂」：目标 6 秒内持续掉血，掉的血一半回给你' }] },
  ],
  mage: [
    { n: '炎', d: '暴击连珠，炎爆收尾', t: [
      { id: 'm11', n: '炽焰', max: 3, sk: 'm_bolt', dmg: .1, d: '炎弹伤害 +10%' }, { id: 'm12', n: '燃心', max: 2, stat: 'crit', v: .02, d: '暴击 +2%' },
      { id: 'm13', n: '连珠', max: 1, row: 1, flag: 'hotstreak', sk: 'm_bolt', d: '主修炎系并装备炎爆后，炎弹暴击只强化炎爆。点出连珠后，炎环也能触发焰心，全自动也生效。对战中只提供瞬发' }, { id: 'm14', n: '炎爆', max: 1, row: 2, learn: 'm_pyro', rep: 'm_ice', d: '学会炎爆，读条 2 秒，命中后灼烧 6 秒。主修炎系并装备后，炎弹暴击刷新炎爆（每 8 秒最多一次），8 秒内下一发炎爆瞬发，只耗四成法力，直接伤害提高 25%' }] },
    { n: '冰', d: '冻住再打碎', t: [
      { id: 'm21', n: '寒锋', max: 3, sk: 'm_ice', dmg: .15, d: '冰刺伤害 +15%' }, { id: 'm22', n: '霜纹', max: 2, sk: 'm_ring', cd: -2, flag: 't_frostrune', d: '霜环的冷却缩短 2 秒，寒弹伤害 +4%' },
      { id: 'm23', n: '碎冰', max: 1, row: 1, flag: 'shatter', sk: 'm_ice', d: '冰刺打中的目标 5 秒内带着寒气。对带寒气、被减速或定住的目标，冰刺和寒弹暴击率 +40%，其他法术 +15%；主修冰系或对战中全部 +40%' }, { id: 'm24', n: '冰封', max: 1, row: 2, learn: 'm_freeze', rep: 'm_meteor', d: '学会「冰封」：把周围的怪冻住 4 秒并造成伤害' }] },
    { n: '雷', d: '连着出手叠充能', t: [
      { id: 'm31', n: '导能', max: 3, sk: 'm_bolt', cast: -.1, d: '炎弹的读条缩短 0.1 秒' }, { id: 'm32', n: '聚气', max: 2, flag: 't_conduct', ic: 'chain', on: 'm_chain', d: '带有充能时，连环电伤害 +8%' },
      { id: 'm33', n: '充能', max: 1, row: 1, flag: 'charge', ic: 'quick', d: '每放一个技能叠一层「充能」（最多 4 层，4 秒不出手就散），每层伤害 +5%' }, { id: 'm34', n: '连环电', max: 1, row: 2, learn: 'm_chain', rep: 'm_ice', d: '学会「连环电」：一道电在最多 4 个怪之间跳，第一下最重' }] },
  ],
};
/* ================= 天赋补到满级（2026-12-15，帮手「庚」） =================
   每系往下加三层（第四、五、六层），第二、三层各添一个 3 点的——不然前三层只有 7 点，够不着第四层要的 10 点。
   每一系七个新天赋，顺序固定：[第二层加深, 第三层加深, 第四层体系推进, 第四层保命机动, 第五层改用法, 第五层强被动, 第六层招牌]。
   on 是这个天赋改的是哪个技能（天赋学来的新技能顶技能栏时不顶它，见 talRepSlot）。
   id 接着原来的往下排（w15…w1b），原来的 id 一个没动，旧存档多出来的点数可以直接投到新层。
   内核效果都在 21_tal2.js（按 flag 名字找）；新学的主动技能在下面的 SK 里（t2: 1）。col 是天赋页上图标圈的颜色。 */
/* 惩戒、咒的副系全是坦克、治疗的天赋，输出点了用不上。alt 是给这两系主修另加的一句：[flag, 说明]，只在主修是 TAL_ALT_TI 那一系时
   生效（charStats 写进 flags，效果在 combat/talents.js，都以 t_a_ 开头），原来的效果照旧。坦克、治疗主修读不到。只管保命和资源，不加伤害。
   只在野外和副本里算，和套装、橙装一样：竞技场按原来的天赋调过，带进去惩戒胜率会从四成半涨到八成。 */
const TAL_ALT_TI = { paladin: 2, priest: 2 };
const TAL_NEED = [0, 3, 5, 10, 15, 20];      // 第几层（row）要这一系先投几点
const TREE_MORE = {
  warrior: [
    [ // 铁壁：盾击减伤、一盾震一圈，扔盾嘲讽一串，招牌是替队友扛伤害
      { id: 'w15', n: '砺盾', max: 3, row: 1, flag: 't_bastion', ic: 'bash', col: '#e0b860', on: 'w_bash', d: '盾击打中后 6 秒内，受到的伤害 −4%' },
      { id: 'w16', n: '铁誓', max: 3, row: 2, sk: 'w_reflect', cd: -3, d: '盾反的冷却缩短 3 秒' },
      { id: 'w17', n: '震怒', max: 1, row: 3, flag: 't_bashaoe', ic: 'quake', col: '#e0b860', on: 'w_bash', d: '盾击改成震一圈：身边 120 码的怪都挨一下、读条都被打断，小怪全转过来打你 3 秒（山海秘境里 200 码、5 秒）' },
      { id: 'w18', n: '不退', max: 3, row: 3, flag: 't_laststand', ic: 'wall', col: '#c0d0e0', d: '挨了要命的一下时不倒：留一成血、立刻铁壁 4 秒。冷却 120 / 90 / 60 秒（点 1 / 2 / 3 点）' },
      { id: 'w19', n: '回旋盾', max: 1, row: 4, flag: 't_throwtaunt', ic: 'throwham', col: '#d8583c', on: 'w_taunt', d: '挑衅改成扔盾：打中目标后在身边的怪之间再弹两下，三只怪都被嘲讽 5 秒（山海秘境里弹四下，五只怪）' },
      { id: 'w1a', n: '蓄怒', max: 3, row: 4, flag: 't_ragearmor', ic: 'st_rage', d: '身上的怒气每有 20 点，受到的伤害 −1%——攒着怒气就是一层甲（满怒、点满 −15%）' },
      { id: 'w1b', n: '镇岳', max: 1, row: 5, flag: 't_cap', learn: 'w_mount', rep: 'w_charge', d: '学会「镇岳」：立地 10 秒，身边队友挨的伤害三成转到你身上，你自己只挨六成，身边的怪都来打你' }],
    [ // 破阵：破甲叠得更深、叠满了一刀引爆，断岳横着扫，招牌是跳进人堆
      { id: 'w25', n: '重伤', max: 3, row: 1, flag: 't_sunder5', ic: 'rend', col: '#e0a070', d: '每点使破甲上限增加 1 层。主修破阵时，第 1 点起直接攻击暴击使目标流血 6 秒，最多 3 层。可与撕裂并存。' },
      { id: 'w26', n: '岳势', max: 3, row: 2, sk: 'w_cleave', dmg: .05, d: '断岳伤害 +5%' },
      { id: 'w27', n: '崩甲', max: 1, row: 3, flag: 't_shatter', ic: 'exec', col: '#f0a060', d: '破甲叠满以后，下一记重斩把它引爆：每层再打一截伤害，小怪晕 1.5 秒；破甲掉一半接着叠' },
      { id: 'w28', n: '踏阵', max: 3, row: 3, flag: 't_chargesunder', sk: 'w_charge', cd: -2, d: '每点使冲锋的冷却缩短 2 秒，冲锋撞上后直接叠两层破甲' },
      { id: 'w29', n: '横岳', max: 1, row: 4, flag: 't_sweep', ic: 'cleave', col: '#f0a060', on: 'w_cleave', d: '断岳改成横着一扫：身前的怪全挨，每只按它自己身上的破甲算' },
      { id: 'w2a', n: '猝死', max: 3, row: 4, flag: 't_warpath', ic: 'shout', col: '#f0a060', d: '每点使崩甲后的战意增伤 3%，持续 8 秒。第 1 点起直接攻击有 8% 几率使裂锋变为免费斩杀。8 秒内手动施放一次，无视血量，按 50 怒气结算。每 10 秒最多触发一次。' },
      { id: 'w2b', n: '破军', max: 1, row: 5, flag: 't_cap', learn: 'w_army', rep: 'w_wall', d: '学会「破军」：跳到目标身边砸地，身边的怪全部叠满破甲；之后 6 秒断岳不耗怒气' }],
    [ // 狂澜：血怒叠得更高、叠满了一刀两下，震地连震三下，招牌是狂暴越打越长
      { id: 'w35', n: '赤水', max: 3, row: 1, flag: 't_furymax', ic: 'st_rage', d: '血怒最多叠的层数 +1（5 层 → 8 层；多出来的层只加伤害，不加攻速）' },
      { id: 'w36', n: '怒涛', max: 3, row: 2, sk: 'w_rage', cd: -5, d: '狂暴的冷却缩短 5 秒' },
      { id: 'w37', n: '血刃', max: 1, row: 3, flag: 't_bblade', learn: 'w_bloodblade', rep: 'w_wall', on: 'w_bloodblade', d: '学会「血刃」：耗 20 怒气重砍一刀，血怒每层多打一成、暴击多 5%——血怒越高越狠（冷却 6 秒）' },
      { id: 'w38', n: '饮血', max: 3, row: 3, flag: 't_lifecrit', ic: 'mend', col: '#f08070', d: '每次暴击回 1% 生命' },
      { id: 'w39', n: '三叠浪', max: 1, row: 4, flag: 't_tripquake', ic: 'quake', col: '#f0603c', on: 'w_quake', d: '震地改成连震三下（隔 0.6 秒一下，每下都是满伤害、不再晕怪，能边走边震），每下给血怒叠一层。竞技场与战场每下六成' },
      { id: 'w3a', n: '猝死', max: 3, row: 4, flag: 't_critdmg', ic: 'st_crit', d: '每点提高 3% 暴击伤害。第 1 点起直接攻击有 8% 几率使裂锋变为免费斩杀。8 秒内手动施放一次，无视血量，按 50 怒气结算。每 10 秒最多触发一次。' },
      { id: 'w3b', n: '怒海', max: 1, row: 5, flag: 't_ragesea', ic: 'rage', col: '#ff5030', d: '狂暴期间每暴击一次，狂暴多 0.5 秒（最多多 2.5 秒）；狂暴结束时炸开一圈怒浪，这次狂暴里暴击越多越疼' }],
  ],
  paladin: [
    [ // 守誓：站在灼地里更硬、怪在灼地里手软，一声喝令拉一片，招牌是圣盾挨的伤害变成治疗和圣火
      { id: 'l15', n: '圣壤', max: 3, row: 1, flag: 't_holyground', ic: 'ground', col: '#f0c060', on: 'pl_ground', d: '站在自己的灼地里时，受到的伤害 −4%' },
      { id: 'l16', n: '长誓', max: 3, row: 2, sk: 'pl_shield', cd: -8, d: '圣盾的冷却缩短 8 秒' },
      { id: 'l17', n: '炽壤', max: 1, row: 3, flag: 't_scorch', ic: 'ground', col: '#ff9a50', on: 'pl_ground', d: '站在你灼地里的怪打人伤害 −15%；灼地里每有一只怪，你每秒回 6 点法力' },
      { id: 'l18', n: '护持', max: 3, row: 3, flag: 't_autoward', ic: 'ward', col: '#fff0b0', d: '生命掉到三成五以下时，自动给自己套一层圣佑。冷却 90 / 70 / 50 秒（点 1 / 2 / 3 点）' },
      { id: 'l19', n: '号令', max: 1, row: 4, flag: 't_masstaunt', ic: 'taunt', col: '#d8583c', on: 'pl_taunt', d: '喝令改成号令全场：身边 220 码的怪全部来打你 5 秒。山海秘境内范围 320 码，非召唤小怪持续 8 秒' },
      { id: 'l1a', n: '圣甲', max: 3, row: 4, flag: 't_holyarmor', ic: 'st_arm', on: 'pl_strike', d: '裁决每打中一次攒一层「圣甲」（最多 5 层，10 秒），每层受到的伤害 −1%' },
      { id: 'l1b', n: '还光', max: 1, row: 5, flag: 't_returnlight', ic: 'aegis', col: '#fff0b0', on: 'pl_shield', d: '圣盾改成 5 秒：照样不掉血，但挨的伤害都记下来，结束时一半变成治疗分给身边的队友、一半变成圣火砸在身边的怪身上' }],
    [ // 圣疗：圣疗攒光蕴、普照一次放光，灼地变圣泉，招牌是一段圣疗不读条
      { id: 'l25', n: '光蕴', max: 3, row: 1, flag: 't_glow', ic: 'dawn', col: '#f0e0a0', on: 'pl_dawn', d: '每读完一次圣疗攒一层「光蕴」（最多 5 层），普照把它花掉：每层多加 8%', alt: ['t_a_judge', '主修惩戒时，审判打中，每点给血最少的队友回 0.5% 生命'] },
      { id: 'l26', n: '普济', max: 3, row: 2, sk: 'pl_dawn', cd: -4, d: '普照的冷却缩短 4 秒' },
      { id: 'l27', n: '满溢', max: 1, row: 3, flag: 't_overflow', ic: 'mend', col: '#fff4c8', on: 'pl_light', d: '光蕴攒满 5 层时，下一次圣疗不用读条，还同时加给血最少的另一个人（用掉光蕴）' },
      { id: 'l28', n: '自省', max: 3, row: 3, flag: 't_selfheal', ic: 'mend', col: '#e0d0a0', d: '你给别人加血时，自己也回这口血的 10%' },
      { id: 'l29', n: '圣泉', max: 1, row: 4, flag: 't_holyspring', ic: 'ground', col: '#9fe0f0', on: 'pl_ground', d: '灼地改成圣泉：在血最少的队友脚下涌出 8 秒泉水，站在里面的队友每秒回血（不再烧怪）' },
      { id: 'l2a', n: '援危', max: 3, row: 4, flag: 't_rescue', ic: 'st_regen', d: '给血量低于三成五的人加血，多加 10%' },
      { id: 'l2b', n: '日冕', max: 1, row: 5, flag: 't_cap', learn: 'pl_corona', rep: 'pl_hammer', d: '学会「日冕」：10 秒内圣疗不用读条、不耗法力，每一下还溅给身边的队友各两成' }],
    [ // 惩戒：圣印叠得快、审判炸一片，灼地跟着人走，招牌是一道光柱
      { id: 'l35', n: '连印', max: 3, row: 1, flag: 't_sealx', ic: 'judge', col: '#f0c060', d: '裁决有 20% 几率一下叠两层圣印' },
      { id: 'l36', n: '速判', max: 3, row: 2, sk: 'pl_judge', cd: -1, dmg: .05, d: '审判的冷却缩短 1 秒、伤害 +5%' },
      { id: 'l37', n: '印爆', max: 1, row: 3, flag: 't_sealburst', ic: 'judge', col: '#ffd766', on: 'pl_judge', d: '审判引爆 3 层圣印时，圣光溅到目标身边的怪（各挨不到四成），并给它们各叠一层圣印' },
      { id: 'l38', n: '护印', max: 3, row: 3, flag: 't_sealward', ic: 'ward', col: '#fff0b0', on: 'pl_judge', d: '审判打中时给自己套一层盾，能挡 200 伤害，持续 8 秒' },
      { id: 'l39', n: '随焰', max: 1, row: 4, flag: 't_followground', ic: 'ground', col: '#ffb060', on: 'pl_ground', d: '灼地改成跟着你走：你走到哪烧到哪' },
      { id: 'l3a', n: '神裁', max: 3, row: 4, flag: 't_judgecrit', ic: 'st_crit', d: '被你审判过的目标（多挨 8% 的那 8 秒），你打它暴击 +12%' },
      { id: 'l3b', n: '陨光', max: 1, row: 5, flag: 't_cap', learn: 'pl_ray', rep: 'pl_ward', d: '学会「陨光」：天上落下一道光柱砸目标（身边的怪各挨不到四成），你叠的圣印每层再疼一截、不用掉；之后 8 秒裁决伤害 +40%、每下叠两层' }],
  ],
  hunter: [
    [ // 精准：蓄势那一箭更狠、接着速射，翻滚后一箭瞬发，箭雨钉在身上，招牌是第四箭穿杨
      { id: 'h15', n: '凝神', max: 3, row: 1, flag: 't_steadydmg', ic: 'aim', col: '#f0e0a0', on: 'h_aim', d: '蓄势触发的那一发瞄射少耗 8 点专注、伤害 +12%' },
      { id: 'h16', n: '透甲', max: 3, row: 2, sk: 'h_pierce', cast: -.3, dmg: .1, d: '穿云箭的读条缩短 0.3 秒、伤害 +10%' },
      { id: 'h17', n: '连弦', max: 1, row: 3, flag: 't_chainstring', ic: 'quick', col: '#f0e0a0', on: 'h_aim', d: '蓄势的瞄射打出去，速射立刻冷却好、还你 10 点专注——速射、瞄射、速射、瞄射连成一串' },
      { id: 'h18', n: '退射', max: 3, row: 3, flag: 't_rollshot', sk: 'h_roll', cd: -1, d: '每点使翻滚的冷却缩短 1 秒，翻滚后下一发瞄射不用读条' },
      { id: 'h19', n: '追雨', max: 1, row: 4, flag: 't_followrain', ic: 'rain', col: '#d8c890', on: 'h_rain', d: '箭雨改成钉在目标身上：它走到哪下到哪，时间 3 秒 → 4 秒' },
      { id: 'h1a', n: '鹰目', max: 3, row: 4, flag: 't_eagle', ic: 'st_crit', d: '离目标远（260 码以外）时，伤害 +6%' },
      { id: 'h1b', n: '穿杨', max: 1, row: 5, flag: 't_hundred', ic: 'pierce', col: '#9fd8ff', d: '每第三发瞄射变成「穿杨」：读条减半、必定暴击、打穿一条线上所有的怪' }],
    [ // 驭兽：契兽咬得快、跟着速射补口，护主，招牌是契兽长成兽王
      { id: 'h25', n: '野性', max: 3, row: 1, flag: 't_petspeed', ic: 'paw', col: '#d8a060', d: '契兽咬得更快：每口的间隔 −0.1 秒（1.4 秒 → 1.1 秒）' },
      { id: 'h26', n: '猛咬', max: 3, row: 2, flag: 't_bitebleed', ic: 'bite', on: 'h_bite', d: '扑咬的流血伤害 +10%' },
      { id: 'h27', n: '呼应', max: 1, row: 3, flag: 't_echo', ic: 'bite', col: '#e0b070', on: 'h_quick', d: '你的速射一出手，契兽马上跟着补咬一口' },
      { id: 'h28', n: '护主', max: 3, row: 3, flag: 't_guardian', ic: 'paw', col: '#c0d0e0', d: '契兽替你挡着：受到的伤害 −5%' },
      { id: 'h29', n: '扑断', max: 1, row: 4, flag: 't_petintr', ic: 'conc', col: '#e0b860', on: 'h_conc', d: '震箭改成契兽扑上去打断：伤害翻倍；断成了契兽狂咬 4 秒（咬得快一倍）' },
      { id: 'h2a', n: '同心', max: 3, row: 4, flag: 't_bond', ic: 'paw', col: '#f0d070', d: '契兽每咬一口，你叠一层「同心」（最多 5 层，6 秒），每层伤害 +1%' },
      { id: 'h2b', n: '兽王', max: 1, row: 5, flag: 't_beastking', ic: 'bite', col: '#ffb040', on: 'h_bite', d: '契兽长大一圈成了「兽王」：伤害 +20%，每咬一口，目标身边的怪都挨同样一口（对战中减半），扑咬让身边的怪都流血' }],
    [ // 游猎：中毒的怪更脆，陷阱引爆毒，速射一次两箭，招牌是一阵飞蝗箭
      { id: 'h35', n: '蚀骨', max: 3, row: 1, flag: 't_venomdmg', ic: 'poison', col: '#90d060', d: '中了你的毒的目标，挨你的伤害 +4%' },
      { id: 'h36', n: '连环陷', max: 3, row: 2, sk: 'h_bomb', cd: -2, d: '爆裂陷阱的冷却缩短 2 秒' },
      { id: 'h37', n: '毒爆', max: 1, row: 3, flag: 't_toxicburst', ic: 'bomb', col: '#b0e060', on: 'h_bomb', d: '爆裂陷阱炸到中毒的怪，把它身上的毒一下引爆（剩下的毒伤立刻全打出来，毒就散了）；炸到的没中毒的怪染上毒；每引爆一只回 5 点专注' },
      { id: 'h38', n: '蛇行', max: 3, row: 3, flag: 't_snake', ic: 'roll', col: '#90d060', on: 'h_roll', d: '翻滚之后 4 秒内受到的伤害 −8%' },
      { id: 'h39', n: '双飞', max: 1, row: 4, flag: 't_twinshot', ic: 'quick', col: '#b0e060', on: 'h_quick', d: '速射一次射两箭，各造成六成伤害。第二箭优先射向附近另一只怪。学会毒箭后，各箭命中时上毒，同目标刷新持续时间' },
      { id: 'h3a', n: '百毒', max: 3, row: 4, flag: 't_plague', ic: 'poison', col: '#c0f080', on: 'h_bomb', d: '只要有怪中着你的毒，每秒有 10% 几率让爆裂陷阱立刻冷却好（中毒的怪再多也只算一次）' },
      { id: 'h3b', n: '飞蝗', max: 1, row: 5, flag: 't_cap', learn: 'h_locust', rep: 'h_rain', d: '学会「飞蝗」：4 秒内朝目标那一片不停放箭（能边走边放），身边 200 码的怪每半秒挨一箭、都中毒' }],
  ],
  rogue: [
    [ // 奇袭：影步更勤、背刺更省，背后终结返连击点，招牌是连闪三刀
      { id: 'r15', n: '绕后', max: 3, row: 1, flag: 't_daze', sk: 'r_step', cd: -2, d: '影步的冷却缩短 2 秒；落到背后时小怪愣住 0.3 秒、转不过身来（首领不吃）' },
      { id: 'r16', n: '透心', max: 3, row: 2, sk: 'r_stab', cd: -.5, d: '背刺的冷却缩短 0.5 秒' },
      { id: 'r17', n: '连杀', max: 1, row: 3, flag: 't_chainkill', ic: 'exec', col: '#f0603c', on: 'r_exec', d: '在目标背后用处决花满 5 个连击点，立刻还你 3 个' },
      { id: 'r18', n: '鬼影', max: 3, row: 3, flag: 't_ghost', ic: 'evade', col: '#b58cf0', on: 'r_step', d: '影步之后 1 秒内躲开所有近身攻击' },
      { id: 'r19', n: '背割', max: 1, row: 4, flag: 't_backcut', ic: 'rend', col: '#e0d0c0', on: 'r_cut', d: '撕裂在目标背后出手时多得 1 个连击点。处决溅射附近最多 3 个交战目标，各五成伤害' },
      { id: 'r1a', n: '夺命', max: 3, row: 4, flag: 't_ruthless', ic: 'st_crit', d: '近身暴击时有 20% 几率多得 1 个连击点' },
      { id: 'r1b', n: '无影', max: 1, row: 5, flag: 't_cap', learn: 'r_phantom', rep: 'r_evade', d: '学会「无影」：连闪三下，在身边三只怪（不够就同一只）背后各刺一刀、必定暴击，最后回到目标背后，连击点攒满' }],
    [ // 淬毒：毒能叠层、处决引爆毒，影步带毒，招牌是毒雾跟着人走
      { id: 'r25', n: '叠毒', max: 3, row: 1, flag: 't_poisonstack', ic: 'poison', col: '#90d060', on: 'r_poison', d: '淬毒能叠层：最多 2 / 3 / 4 层（点 1 / 2 / 3 点），每多一层毒伤多三成' },
      { id: 'r26', n: '毒瘴', max: 3, row: 2, sk: 'r_cloud', cd: -1.5, d: '毒雾的冷却缩短 1.5 秒' },
      { id: 'r27', n: '蚀心', max: 1, row: 3, flag: 't_envenom', ic: 'exec', col: '#90d060', on: 'r_exec', d: '处决额外结算 1.9 秒的淬毒伤害，毒仍保留。竞技场与战场结算 1.2 秒。' },
      { id: 'r28', n: '虚脱', max: 3, row: 3, flag: 't_weaken', ic: 'cloud', col: '#c0d0e0', d: '中了你的毒的怪，打人的伤害 −4%' },
      { id: 'r29', n: '毒步', max: 1, row: 4, flag: 't_poisonstep', ic: 'shadow', col: '#90d060', on: 'r_step', d: '影步改成带毒：闪到背后的同时，给目标和它身边的怪各叠一层淬毒' },
      { id: 'r2a', n: '腐骨', max: 3, row: 4, flag: 't_rot', ic: 'rend', col: '#b0e060', on: 'r_cut', d: '目标身上你的毒每有一层，你的撕裂伤害 +2%' },
      { id: 'r2b', n: '蛊身', max: 1, row: 5, flag: 't_plaguebody', ic: 'cloud', col: '#c0f080', on: 'r_cloud', d: '毒雾改成跟着你走、更大（半径 150），烟里的怪每秒叠一层淬毒；中了毒的怪一死，毒跳到身边最近的两只身上' }],
    [ // 影遁：影步的暴击加成更高、暴击缩影步，撕裂扫一片，招牌是疾风里来去无形
      { id: 'r35', n: '残影', max: 3, row: 1, flag: 't_shadowcrit', ic: 'shadow', col: '#b58cf0', on: 'r_step', d: '影步后 4 秒内暴击率再 +5%' },
      { id: 'r36', n: '御风', max: 3, row: 2, sk: 'r_flurry', cd: -4, d: '疾风的冷却缩短 4 秒' },
      { id: 'r37', n: '影返', max: 1, row: 3, flag: 't_shadowloop', ic: 'shadow', col: '#d0b0ff', on: 'r_step', d: '影步后的 4 秒内，暴击的伤害再 +20%，每暴击一次影步的冷却 −1 秒、回 4 点能量。对首领两次影步至少隔 4 秒' },
      { id: 'r38', n: '遁形', max: 3, row: 3, flag: 't_vanish', ic: 'evade', col: '#c0d0e0', d: '生命掉到四成以下时，自动闪避 3 秒。冷却 90 / 70 / 50 秒（点 1 / 2 / 3 点）' },
      { id: 'r39', n: '风刃', max: 1, row: 4, flag: 't_windblade', ic: 'flurry', col: '#d8c040', on: 'r_cut', d: '撕裂改成风刃：身前的怪一刀全砍到（连击点还是 1 个）。处决溅射附近最多 3 个交战目标，各五成伤害' },
      { id: 'r3a', n: '掠影', max: 3, row: 4, flag: 't_shadowenergy', ic: 'st_regen', on: 'r_step', d: '每次影步回 15 点能量，之后 6 秒伤害 +5%' },
      { id: 'r3b', n: '风影', max: 1, row: 5, flag: 't_windshadow', ic: 'flurry', col: '#ffe070', on: 'r_flurry', d: '疾风多 4 秒；疾风期间伤害 +12%，每一刀出手前先绕到目标背后，必定暴击' }],
  ],
  priest: [
    [ // 祈愈：抚慰攒春意、群愈一次大加，庇护改成春芽，招牌是回春种出灵木
      { id: 'p15', n: '春意', max: 3, row: 1, flag: 't_spring', ic: 'hot', col: '#9fe08a', on: 'p_prayer', d: '抚慰、回春每跳一次给你攒一层「春意」（最多 10 层），群愈把它花掉：每层多加 4%', alt: ['t_a_rain', '主修咒时，放焚魄，每点给身边的队友都回 1% 生命'] },
      { id: 'p16', n: '繁生', max: 3, row: 2, sk: 'p_bloom', cd: -2, d: '回春的冷却缩短 2 秒' },
      { id: 'p17', n: '生生', max: 1, row: 3, flag: 't_rebirth', ic: 'prayer', col: '#c0f0a0', on: 'p_prayer', d: '春意攒满 10 层时，群愈不用读条，还给每个人挂上一层抚慰' },
      { id: 'p18', n: '护身', max: 3, row: 3, flag: 't_selfhot', ic: 'hot', col: '#c0d0e0', d: '你自己身上挂着抚慰时，受到的伤害 −5%' },
      { id: 'p19', n: '春芽', max: 1, row: 4, flag: 't_sprout', ic: 'bloom', col: '#9fe08a', on: 'p_ward', d: '庇护改成种下春芽：12 秒内持续回血；他的血一掉到一半以下，春芽立刻绽开回一大口' },
      { id: 'p1a', n: '滋养', max: 3, row: 4, flag: 't_nourish', ic: 'st_regen', d: '你的抚慰、回春给血量低于一半的人，加得多 15%' },
      { id: 'p1b', n: '灵木', max: 1, row: 5, flag: 't_grove', ic: 'bloom', col: '#7fe08a', on: 'p_bloom', d: '回春改成种下一棵灵木：12 秒，树下 200 码的队友每秒回血，每秒给你攒一层春意' }],
    [ // 护佑：庇护碎了回血、套五次全队一起套，群愈变成全队薄盾，招牌是金钟罩一片
      { id: 'p25', n: '反哺', max: 3, row: 1, flag: 't_wardbreak', ic: 'ward', col: '#f0e0a0', on: 'p_ward', d: '你的庇护被打碎时，给被护的人回 3% 生命', alt: ['t_a_break', '主修咒时，身上的盾被打碎，每点回 2% 生命'] },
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
      { id: 'm16', n: '烈焰', max: 3, row: 2, sk: 'm_pyro', dmg: .06, d: '炎爆伤害 +6%' },
      { id: 'm17', n: '追焰', max: 1, row: 3, flag: 't_chase', ic: 'flame', col: '#ffc060', on: 'm_pyro', d: '瞬发炎爆命中后追加两成伤害。野外和副本中，另对目标周围 130 码内最多 6 个交战敌人各造成 75% 基础伤害，分击不留余火' },
      { id: 'm18', n: '火遁', max: 3, row: 3, flag: 't_firetrail', sk: 'm_blink', cd: -2, d: '每点使瞬步的冷却缩短 2 秒，瞬步的地方留下一圈火，烧 4 秒' },
      { id: 'm19', n: '炎环', max: 1, row: 4, flag: 't_firering', ic: 'firering', col: '#f08a3c', on: 'm_ring', d: '霜环改成炎环：在目标身上炸开一圈火（能远远地放），炸到的怪烧 4 秒，点出连珠后也能触发焰心' },
      { id: 'm1a', n: '焚炽', max: 3, row: 4, flag: 't_scorchlow', ic: 'st_crit', d: '目标血量低于三成时，你的暴击 +7%' },
      { id: 'm1b', n: '朱雀', max: 1, row: 5, flag: 't_cap', learn: 'm_phoenix', rep: 'm_meteor', d: '学会「朱雀」：召来一只朱雀绕着你飞 12 秒，每秒朝你的目标吐一团火（炎系点满 20 点后，每次召唤后的首次暴击触发焰心）' }],
    [ // 冰：冰刺更勤，暴击炸开寒气，炎弹变寒弹，招牌是北冥寒潮
      { id: 'm25', n: '冰棱', max: 3, row: 1, flag: 't_iceshard', ic: 'ice', on: 'm_ice', d: '强化冰刺伤害 +15%' },
      { id: 'm26', n: '凝寒', max: 3, row: 2, sk: 'm_freeze', cd: -2, d: '冰封的冷却缩短 2 秒' },
      { id: 'm27', n: '冰裂', max: 1, row: 3, flag: 't_icesplit', ic: 'ice', col: '#c0f0ff', on: 'm_ice', d: '冰刺、寒弹打带寒气的目标打出暴击时，寒气炸开：身边的怪各挨三成，都带上寒气' },
      { id: 'm28', n: '冰甲', max: 3, row: 3, flag: 't_icearmor', ic: 'freeze', col: '#c0d0e0', d: '每点使受到的伤害 −3%，近身打你的怪带上寒气' },
      { id: 'm29', n: '寒魄', max: 1, row: 4, flag: 't_frostbolt', ic: 'ice', col: '#8fd0f0', on: 'm_bolt', d: '炎弹改成寒弹：读条短 0.2 秒，打中带上寒气（小怪还减速），用来攒玄霜，伤害是炎弹的七成半。冰刺变成主要伤害：普通冰刺 +60%，强化冰刺翻倍' },
      { id: 'm2a', n: '冰心', max: 3, row: 4, flag: 't_frozenheart', ic: 'st_crit', d: '带着寒气的目标挨你的伤害 +6%' },
      { id: 'm2b', n: '北冥', max: 1, row: 5, flag: 't_cap', learn: 'm_abyss', rep: 'm_meteor', d: '学会「北冥」：在目标脚下招来 8 秒寒潮（半径 160），里面的怪每秒挨冻、一直带着寒气，小怪被减速' }],
    [ // 雷：充能叠得更高、叠满放电，断咒带雷，招牌是九霄落雷
      { id: 'm35', n: '蓄电', max: 3, row: 1, flag: 't_chargemax', ic: 'quick', col: '#b58cf0', d: '充能最多叠的层数 +1（4 层 → 7 层）' },
      { id: 'm36', n: '多跳', max: 3, row: 2, sk: 'm_chain', cd: -1, d: '连环电的冷却缩短 1 秒' },
      { id: 'm37', n: '放电', max: 1, row: 3, flag: 't_discharge', ic: 'chain', col: '#d0b0ff', d: '充能叠满以后再出手，放出一道雷：打目标和它身边的怪，充能有几层就有几份（野外和副本中，身边的各挨六成）；放完充能清零' },
      { id: 'm38', n: '雷遁', max: 3, row: 3, flag: 't_blinkguard', sk: 'm_blink', cd: -2, d: '每点使瞬步的冷却缩短 2 秒，并使瞬步后 3 秒内受到的伤害 −8%' },
      { id: 'm39', n: '雷锁', max: 1, row: 4, flag: 't_thunderlock', ic: 'counter', col: '#b58cf0', on: 'm_counter', d: '断咒改成雷锁：打断的同时劈一道雷，小怪定住 3 秒（首领减速）。真断掉读条，充能才直接叠满；对战中放出就叠满' },
      { id: 'm3a', n: '雷心', max: 3, row: 4, flag: 't_stormheart', ic: 'st_regen', d: '每点使每层充能再 +1% 伤害，充能延长至 8 秒' },
      { id: 'm3b', n: '九霄', max: 1, row: 5, flag: 't_cap', learn: 'm_storm', rep: 'm_meteor', d: '学会「九霄」：10 秒内你每放一个技能，天上落一道雷劈你的目标（充能越多越疼），充能不会散' }],
  ],
};
for (const c in TREE_MORE) TREE_MORE[c].forEach((a, ti) => { for (const t of a) TREE[c][ti].t.push(t) });
TREE.warlock = KH_WL_TREE;      // 术士只有两系（data/warlock.js）
/* 招牌和天赋学到的新主动技能（t2: 1 的效果在 21_tal2.js 的 tal2Do） */
Object.assign(SK, {
  w_mount:    TS('镇岳', 'wall', '#ffd766', { cd: 60, gcd: 0, tg: 'self', t2: 1 }, '立地 10 秒：身边 160 码的队友挨的伤害三成转到你身上，你自己只挨六成；身边的怪都转过来打你。'),
  w_army:     TS('破军', 'quake', '#f0a060', { cd: 40, cost: 0, range: 420, t2: 1 }, '跳到目标身边砸地，身边的怪全挨一下、全部叠满破甲；之后 6 秒断岳不耗怒气。'),
  w_tear:     TS('撕裂', 'wartear', '#ed6151', { cd: 0, cost: 15, range: 'melee', t2: 1 }, '破阵专属。撕开伤口，流血 15 秒，每 3 秒造成一次伤害。可与重伤并存。学会破甲后，命中叠 1 层破甲。'),
  w_execute:  TS('斩杀', 'warexec', '#ff4539', { cd: 0, cost: 20, range: 'melee', t2: 1 }, '主修破阵或狂澜时，目标生命低于 30%，裂锋原位变为斩杀。消耗 20 至 50 怒气，怒气越多伤害越高。学会破甲后，命中叠 1 层破甲。触发猝死后可无视血量，手动免费打出一次 50 怒气的斩杀。'),
  pl_corona:  TS('日冕', 'dawn', '#fff4c8', { cd: 50, gcd: 0, tg: 'self', t2: 1 }, '10 秒内圣疗不用读条、不耗法力，每一下还溅给身边的队友各两成。'),
  pl_ray:     TS('陨光', 'judge', '#ffe890', { cd: 20, cost: 60, range: 400, t2: 1 }, '天上落下一道光柱砸目标，身边的怪各挨不到四成；你叠的圣印每层再疼一截，不用掉。之后 8 秒裁决伤害 +40%、每下叠两层圣印。'),
  pl_blade:   TS('圣光之刃', 'sunblade', '#ffcf68', { cd: 6, cost: 12, range: 400, t2: 1 }, '惩戒专属。剑光贯穿前方直线，给主目标叠 1 层圣印。目标生命低于 30% 时变为天罚之锤，对主目标增伤 80%。锤击暴击有 35% 几率立即刷新此招，每 6 秒最多刷新一次。'),
  pl_storm:   TS('神圣风暴', 'sunstorm', '#fff2a1', { cd: 10, tg: 'self', t2: 1 }, '惩戒专属。挥锤横扫身边 135 码内已交战的敌人，主目标以外的怪受七成半。对带着你的圣印的敌人额外造成 40% 伤害，不消耗圣印。'),
  h_locust:   TS('飞蝗', 'rain', '#b0e060', { cd: 30, cost: 40, gcd: 1, range: 480, t2: 1 }, '4 秒内朝目标那一片不停放箭（能边走边放）：目标身边 200 码的怪每半秒挨一箭，都中毒。'),
  r_phantom:  TS('无影', 'shadow', '#e0d0ff', { cd: 40, cost: 30, range: 300, t2: 1 }, '连闪三下，在身边三只怪（不够就同一只）背后各刺一刀、必定暴击，最后回到目标背后，连击点攒满。'),
  p_soulburn: TS('焚魄', 'drain', '#d090ff', { cd: 20, cost: 60, range: 440, t2: 1 }, '把目标身上你的灼痕、灼魂剩下的伤害一下全烧出来（两倍半），再给它身边的怪都挂上灼痕。'),
  m_phoenix:  TS('朱雀', 'pyro', '#ff8040', { cd: 45, cost: 100, tg: 'self', t2: 1 }, '召来一只朱雀绕着你飞 12 秒，每秒朝你的目标吐一团火（炎系点满 20 点后，每次召唤后的首次暴击触发焰心）。'),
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
  for (const id of lvSkills(ch)) { if (ch.bar.indexOf(id) >= 0 || (ch.lvOff && ch.lvOff[id])) continue; let j = -1; for (const x of LV_DROP[ch.cls]) if (j < 0 && !(x === 'w_charge' && ch.tal?.w28)) j = ch.bar.indexOf(x); if (j >= 0) ch.bar[j] = id }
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
const TAL_CORE = { warrior: ['w_slash'], paladin: ['pl_strike', 'pl_light'], hunter: ['h_aim', 'h_quick'], rogue: ['r_cut', 'r_exec'], priest: ['p_smite', 'p_mend', 'p_hot'], mage: ['m_bolt', 'm_ice'], warlock: ['wl_rot', 'wl_drain', 'wl_bolt', 'wl_order'] };      // 打法离不开的，新技能不顶它们
function talRepSlot(ch, t) {
  if (LV_DROP[ch.cls] && roleOfChar(ch) === 'dps') for (const x of LV_DROP[ch.cls]) { if (x === 'w_charge' && ch.tal?.w28) continue; const j = ch.bar.indexOf(x); if (j >= 0) return j }      // 输出位置的战士：先顶坦克技能，再顶冲锋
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

