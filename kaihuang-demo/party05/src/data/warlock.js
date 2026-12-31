/* ================= 数据：术士（首版试做，2026-12-30） =================
   远程法术输出，只有折磨、召唤两系，共用一条七魄（满 7）。七个可换格两系各一套，第八格是主修爆发。
   没投点时按折磨起步；哪一系投得多就用哪一系的技能，技能栏的位置原样对换（khWlBar）。
   所有数值都是试做，集中在 KH_WL 里调。内核在 combat/warlock.js，电脑打法在 combat/rotation-warlock.js。 */
const KH_WL=Object.freeze({
  need:7,                          // 剥一道魂、下一次号令要几魄
  // 折磨：每跳伤害（强度 100%）。首跳与每跳同一个数
  rot:{dmg:88,dur:18}, pain:{dmg:70,dur:15,grow:.05,cap:10}, soul:{dmg:92,dur:12,every:4},
  drain:{dmg:165,beat:1,gain:2}, husk:{dur:8,max:3,back:.15,rip:.05/3},
  biteQi:.3, sideQi:.05,          // 当前目标每跳回多少魄、传染出去的每跳回多少
  spread:{r:210,max:5}, fast:3,
  // 召唤：秒是两次攻击的间隔
  bolt:{dmg:330,gain:2},
  qi:{dmg:160,iv:1.6}, zheng:{dmg:78,iv:.8,enter:180}, bi:{dmg:98,iv:1.5,enter:150,side:.6,r:115},
  life:20, every:4,                // 副兽待多久；三只兽合计打中几下回 1 魄
  order:{bi:230,side:.6,zheng:110,qi:430,quake:150,r:155,cost:4}, pounce:340, haste:1.5,
  shell:{k:.25,dur:8}
});
Object.assign(SK,{
  wl_rot:   { n:'蚀骨咒', lv:1, ic:'wl_rot',   col:'#a5e36b', cast:0, cd:0, cost:0, gcd:1, range:440, tg:'enemy', wl:0, d:'瞬发。命中先疼一下，之后每秒掉血，持续 18 秒。换目标、躲圈时照样掉。' },
  wl_drain: { n:'抽魂',   lv:1, ic:'wl_drain', col:'#c08cff', cast:1, cd:0, cost:0, gcd:1, range:440, tg:'enemy', wl:0, chan:1, d:'按一次就一直引导，每秒造成伤害并得 2 魄。满 7 魄自动剥下一道生魂，持续 8 秒，最多三道。每道生魂把目标受到的诅咒伤害再反馈 15%。中途放别的咒，放完自动接回。' },
  wl_pain:  { n:'苦痛咒', lv:2, ic:'wl_pain',  col:'#ff8a5c', cast:0, cd:0, cost:0, gcd:1, range:440, tg:'enemy', wl:0, d:'每秒掉血，持续 15 秒。每跳一次疼 5%，最多疼 50%。断之前续上，涨上去的不会掉。' },
  wl_soul:  { n:'噬魂咒', lv:6, ic:'wl_soul',  col:'#7fc4ff', cast:0, cd:0, cost:0, gcd:1, range:440, tg:'enemy', wl:0, d:'每秒掉血，持续 12 秒。同一目标上蚀骨、苦痛合计跳 4 次，噬魂多跳 1 次。' },
  wl_bolt:  { n:'摄魂弹', lv:1, ic:'wl_bolt',  col:'#b98cff', cast:1.5, cd:0, cost:0, gcd:1, range:440, tg:'enemy', wl:1, d:'读条 1.5 秒，命中得 2 魄。' },
  wl_order: { n:'兽王号令', lv:1, ic:'wl_order', col:'#ffc46b', cast:0, cd:0, cost:7, gcd:1, range:480, tg:'enemy', wl:1, d:'耗 7 魄，在场的异兽依次合击：毕方俯冲、狰三连咬、穷奇跃砸。不占住你的脚步，也不会消耗异兽。' },
  wl_zheng: { n:'召唤·狰', lv:2, ic:'wl_zheng', col:'#ff9d6b', cast:0, cd:30, cost:0, gcd:1, range:480, tg:'enemy', wl:1, d:'召来狰，入场立刻扑咬目标，之后贴身快攻，待 20 秒。已经在场就刷新时间。' },
  wl_bifang:{ n:'召唤·毕方', lv:6, ic:'wl_bifang', col:'#ff7a4c', cast:0, cd:30, cost:0, gcd:1, range:480, tg:'enemy', wl:1, d:'召来毕方，入场立刻喷火，之后在空中烧一片，待 20 秒。已经在场就刷新时间。' },
  wl_hush:  { n:'禁咒',   lv:8, ic:'wl_hush',  col:'#b58cf0', cast:0, cd:14, cost:0, gcd:0, range:440, tg:'enemy', intr:1, d:'打断对方读条。不占公共冷却，引导中也能按。' },
  wl_shell: { n:'魂魄护体', lv:4, ic:'wl_shell', col:'#9fd6ff', cast:0, cd:30, cost:0, gcd:0, tg:'self', d:'给自己套一层护盾，能挡最大生命 25% 的伤害，持续 8 秒。' },
  wl_lamp:  { n:'引魂灯', lv:3, ic:'wl_lamp',  col:'#d3b0ff', cast:0, cd:20, cost:0, gcd:0, tg:'self', buff:1, d:'全队受到的治疗提高 3%，持续 10 分钟。' },
  wl_plague: TS('瘟疫蔓延','wl_plague','#8fdc6a',{cd:12,range:440,wl:0},'把目标身上自己的三种咒连剩余时间一起传给周围最多 5 个敌人，没交战的也会传到，跟着开打。原目标身上的咒不会少。'),
  wl_pounce: TS('凶兽突袭','wl_pounce','#ffb052',{cd:12,range:480,wl:1},'穷奇立刻扑向选中的目标，在场的副兽一起转火。'),
  // 只用来在战报里归类，不能装上技能栏
  wl_husk:  { n:'生魂反馈', lv:0, ic:'wl_husk', col:'#d9c4ff', cast:0, cd:0, cost:0, gcd:0, tg:'self', hidden:1, d:'生魂把本体受到的诅咒伤害再反馈给本体。' },
  wl_beast: { n:'异兽', lv:0, ic:'wl_pounce', col:'#ffc46b', cast:0, cd:0, cost:0, gcd:0, tg:'self', hidden:1, d:'穷奇、狰、毕方的普通攻击。' }
});
CLS.warlock={ n:'术士', role:'dps', roleN:'输出', hp:2900, arm0:0, at:'cloth', wt:'staff', thr:1, spd:158, r:12,
  res:{ n:'七魄', max:7, start:0, regen:0, col:'#a56bf0' }, auto:null, rng:440,
  sk:['wl_rot','wl_pain','wl_soul','wl_drain','wl_hush','wl_shell'], intro:'挂咒抽魂，或带三只异兽一起打。站远了打，攒满七魄再出手。', trial:1 };
CLS.warlock.buff='wl_lamp';
INTR_SK.warlock='wl_hush'; BOT_NAME.warlock='幽烛';
/* 能创建、能招募的职业。CLS_LIST 仍是六个老职业，物品、居民按它的顺序生成，术士的套装橙装另外排在后面建，老的一件不动。 */
const CLS_ALL=CLS_LIST.concat('warlock');
const KH_WL_KIT=[['wl_rot','wl_pain','wl_soul','wl_drain','wl_plague'],['wl_bolt','wl_zheng','wl_bifang','wl_order','wl_pounce']];
const KH_WL_BASE=['wl_hush','wl_shell'];
/* 推荐顺序：1–4 主键，5 天赋键，6 打断，7 保命 */
const KH_WL_BAR=ti=>[...KH_WL_KIT[ti].slice(0,4),'',...KH_WL_BASE];
const khFreshBar=cls=>cls==='warlock'?KH_WL_BAR(0):CLS[cls].sk.concat('');
/* 现在用哪一系的技能：主修优先，还没到 5 点时看哪一系投得多，都没投按折磨 */
function khWlTi(ch){
  const main=khSpec(ch);
  return main?main.ti:talSpent(ch,1)>talSpent(ch,0)?1:0;
}
function khWlKnown(ch){
  const ti=khWlTi(ch),id=ti?'k25':'k15';
  return [...KH_WL_KIT[ti].slice(0,4),...KH_WL_BASE,...(ch.tal?.[id]?[KH_WL_KIT[ti][4]]:[])];
}
/* 换系：每一格原地换成另一系对应的那一招，手动排过的位置不变。补上漏掉的和天赋新学的 */
function khWlBar(c){
  if(!Array.isArray(c.bar))c.bar=KH_WL_BAR(khWlTi(c));
  const ti=khWlTi(c),known=khWlKnown(c),out=Array(SK_SLOTS).fill('');
  for(let i=0;i<SK_SLOTS;i++){
    let id=c.bar[i];const j=KH_WL_KIT[1-ti].indexOf(id);
    if(j>=0)id=KH_WL_KIT[ti][j];
    if(known.includes(id)&&!out.includes(id))out[i]=id;
  }
  const want=KH_WL_BAR(ti);want[4]=KH_WL_KIT[ti][4];
  want.forEach((id,i)=>{
    if(!known.includes(id)||out.includes(id))return;
    const at=out[i]?out.indexOf(''):i;
    if(at>=0)out[at]=id;
  });
  c.bar=out;
  return c;
}
/* 两棵树。前两层两系通用，第三层起只能投主修。row 5 除招牌外另有三项强化，每项 4 点、一共最多 8 点（enh）。
   主修 22 + 强化 8 + 副修前两层 9 = 39 点。 */
const KH_ENH_MAX=8;
const KH_WL_TREE=[
  { n:'折磨', role:'dps', d:'输出 · 三咒齐挂，抽魂剥魄', t:[
    { id:'k11', n:'蚀心', max:3, stat:'dmg', v:.01, ic:'wl_rot', col:'#c79bff', d:'造成的伤害 +1%' },
    { id:'k12', n:'凝魄', max:2, flag:'wl_shellk', ic:'wl_shell', col:'#9fd6ff', on:'wl_shell', d:'魂魄护体能挡的伤害 +10%' },
    { id:'k13', n:'余魂', max:1, row:1, flag:'wl_reap', ic:'wl_husk', col:'#d9c4ff', d:'击杀敌人得 1 魄，每 5 秒最多一次' },
    { id:'k14', n:'幽行', max:3, row:1, stat:'spd', v:.02, ic:'st_regen', col:'#a8e0ff', d:'移动速度 +2%' },
    { id:'k15', n:'瘟疫蔓延', max:1, row:2, learn:'wl_plague', rep:'wl_shell', d:'学会「瘟疫蔓延」：把目标身上自己的三种咒连剩余时间一起传给周围最多 5 个敌人，没交战的也算' },
    { id:'k16', n:'深痛', max:3, row:2, sk:'wl_pain', dmg:.06, d:'苦痛咒伤害 +6%' },
    { id:'k17', n:'绵延不绝', max:1, row:3, flag:'wl_long', ic:'wl_drain', col:'#c08cff', on:'wl_drain', d:'抽魂每持续 3 秒，给目标身上自己剩余时间最短的一道咒续 3 秒' },
    { id:'k18', n:'摄魂', max:3, row:3, sk:'wl_drain', dmg:.10, d:'抽魂伤害 +10%' },
    { id:'k19', n:'恶咒传承', max:1, row:4, flag:'wl_heir', ic:'wl_plague', col:'#8fdc6a', on:'wl_plague', d:'瘟疫蔓延传出去的苦痛咒，连已经涨上去的伤害一起带过去' },
    { id:'k1a', n:'离魂', max:3, row:4, flag:'wl_rip', ic:'wl_husk', col:'#e6d4ff', d:'每道生魂的反馈从 15% 提高到 16.7% / 18.3% / 20%（点 1 / 2 / 3 点）' },
    { id:'k1b', n:'三魂俱裂', max:1, row:5, flag:'wl_split', ic:'wl_frenzy', col:'#ff9ad0', on:'wl_drain', d:'目标身上已有三道生魂时，抽魂再用掉七魄，它身上的三种咒各多跳一次，咒都留着' },
    { id:'k1c', n:'万般苦痛', max:4, row:5, enh:1, flag:'wl_curse', ic:'wl_pain', col:'#ff8a5c', d:'三种咒的伤害 +3%' },
    { id:'k1e', n:'噬魂入骨', max:4, row:5, enh:1, flag:'wl_into', ic:'wl_soul', col:'#7fc4ff', d:'抽魂时，目标受到你的咒伤害 +3.75%' },
    { id:'k1d', n:'万疫横行', max:4, row:5, enh:1, flag:'wl_wide', ic:'wl_plague', col:'#8fdc6a', d:'传染出去的咒伤害 +5%' }] },
  { n:'召唤', role:'dps', d:'输出 · 三兽同场，号令合击', t:[
    { id:'k21', n:'凶性', max:3, stat:'crit', v:.01, ic:'st_crit', col:'#ffb070', d:'自己和异兽的暴击率 +1%' },
    { id:'k22', n:'强韧', max:2, flag:'wl_tough', ic:'wl_shell', col:'#e0c090', d:'最大生命 +3%' },
    { id:'k23', n:'先机', max:1, row:1, flag:'wl_first', ic:'wl_order', col:'#ffc46b', d:'进入战斗时得 1 魄' },
    { id:'k24', n:'护身', max:3, row:1, flag:'wl_guard', ic:'st_arm', col:'#c0d0e0', d:'受到的伤害 −2%' },
    { id:'k25', n:'凶兽突袭', max:1, row:2, learn:'wl_pounce', rep:'wl_shell', d:'学会「凶兽突袭」：穷奇立刻扑向选中的目标，在场的副兽一起转火' },
    { id:'k26', n:'利爪', max:3, row:2, flag:'wl_claw', ic:'wl_beast', col:'#ffb052', d:'穷奇的普通攻击伤害 +8%' },
    { id:'k27', n:'长契', max:1, row:3, flag:'wl_bond', ic:'wl_order', col:'#ffd98a', on:'wl_order', d:'每次号令，在场的副兽多待 3 秒' },
    { id:'k28', n:'兽群', max:3, row:3, flag:'wl_pack', ic:'wl_zheng', col:'#ff9d6b', d:'狰和毕方的伤害 +6%' },
    { id:'k29', n:'凶威', max:1, row:4, flag:'wl_dread', ic:'wl_pounce', col:'#ff8050', on:'wl_pounce', d:'凶兽突袭之后 6 秒，自己的异兽打这个目标伤害 +15%' },
    { id:'k2a', n:'统御', max:3, row:4, flag:'wl_rule', ic:'wl_order', col:'#ffc46b', d:'兽王号令的伤害 +8%' },
    { id:'k2b', n:'上古凶神', max:1, row:5, flag:'wl_elder', ic:'wl_king', col:'#ff7050', on:'wl_order', d:'穷奇永久进阶，样子更凶。三兽合击的最后一砸再震一圈' },
    { id:'k2c', n:'凶神之力', max:4, row:5, enh:1, flag:'wl_god', ic:'wl_beast', col:'#ffb052', d:'穷奇的伤害 +4%' },
    { id:'k2e', n:'万兽齐鸣', max:4, row:5, enh:1, flag:'wl_choir', ic:'wl_order', col:'#ffe08a', d:'三兽合击的伤害 +5%' },
    { id:'k2d', n:'双兽同心', max:4, row:5, enh:1, flag:'wl_twin', ic:'wl_bifang', col:'#ff7a4c', d:'狰和毕方的伤害 +5%' }] }
];
