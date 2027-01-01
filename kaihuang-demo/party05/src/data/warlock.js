/* ================= 数据：术士（首版试做，2026-12-30） =================
   远程法术输出，只有折磨、召唤两系，共用一条七魄（满 7）。七个可换格两系各一套，第八格是主修爆发。
   没投点时按折磨起步；哪一系投得多就用哪一系的技能，技能栏的位置原样对换（khWlBar）。
   所有数值都是试做，集中在 KH_WL 里调。内核在 combat/warlock.js，电脑打法在 combat/rotation-warlock.js。 */
const KH_WL=Object.freeze({
  need:7,                          // 剥一道魂、下一次号令要几魄
  // 折磨：每跳伤害（强度 100%）。首跳与每跳同一个数。一秒一跳，急速越高跳得越快
  rot:{dmg:76,dur:18}, pain:{dmg:60,dur:15,grow:.04,cap:15}, soul:{dmg:79,dur:12,every:4},
  drain:{dmg:165,beat:1,gain:2}, husk:{dur:8,max:3,back:.15,rip:.05/3},
  // 三咒成环（combat/warlock-ring.js）。cry 每拍勾出夜哭的几率，sure 连着几拍没有就必出；pain 是痛极抵几跳；
  // push 吞魂给苦痛加几层；rip 三魂俱裂连跳几次；eat 护体吃魂多挡几成生命；drain、back 是成环以后抽魂一拍和一道生魂的数
  ring:{cry:.04,cryUp:.02,sure:12,store:2,keep:15,cryDmg:640,cryQi:1,pain:11,soul:1900,push:4,rip:3,recall:10,eat:.2,drain:80,back:.05},
  // 忘川骨笛：每跳触发几率，减几秒冷却；三阶每次延长几秒，一次爆发最多延长几秒
  flute:{p:.04,cut:2,more:.5,max:2},
  biteQi:.3, sideQi:.05,          // 当前目标每跳回多少魄、传染出去的每跳回多少
  spread:{r:210}, fast:3,
  // 召唤：秒是两次攻击的间隔
  bolt:{dmg:330,gain:2},
  qi:{dmg:160,iv:1.6}, zheng:{dmg:78,iv:.8,enter:180}, bi:{dmg:98,iv:1.5,enter:150,side:.6,r:115},
  life:20, every:4,                // 副兽待多久；三只兽合计打中几下回 1 魄
  order:{bi:230,side:.6,zheng:70,qi:280,quake:150,r:155,cost:4}, pounce:340, haste:1.5,
  // 共鸣追击按各自的按键记账，不算普攻、号令或再次召兽。
  echo:{chance:.4,sure:3,icd:6,keep:8,bite:100,finish:480,fire:200,slam:350,r:115,rush:2,gain:2},
  shell:{k:.25,dur:8}
});
const WL_SPREAD_TEXT='把目标身上你施加的咒传给目标周围 '+KH_WL.spread.r+' 码内的所有敌人，未交战的也会开打。';
Object.assign(SK,{
  wl_rot:   { n:'蚀骨咒', lv:1, ic:'wl_rot',   col:'#a5e36b', cast:0, cd:0, cost:0, gcd:1, range:440, tg:'enemy', wl:0, d:'瞬发。命中先疼一下，之后持续掉血 18 秒，急速越高跳得越快。抽魂会勾出「夜哭」点亮它，亮着按下去是一记重击，还多得 1 魄。夜哭能存两次，留着走路时打。' },
  wl_drain: { n:'抽魂',   lv:1, ic:'wl_drain', col:'#c08cff', cast:1, cd:0, cost:0, gcd:1, range:440, tg:'enemy', wl:0, chan:1, d:'按一次就一直引导，每秒造成伤害并得 2 魄，有几率勾出夜哭。满 7 魄自动剥下一道生魂，待 8 秒，最多三道。中途放别的咒会自动接回。' },
  wl_pain:  { n:'苦痛咒', lv:2, ic:'wl_pain',  col:'#ff8a5c', cast:0, cd:0, cost:0, gcd:1, range:440, tg:'enemy', wl:0, d:'持续掉血 15 秒，每跳一次疼 4%，最多 60%，断之前续上不掉。涨满是「痛极」：亮着按下去一次结清，从头再涨，并送一次夜哭。' },
  wl_soul:  { n:'噬魂咒', lv:6, ic:'wl_soul',  col:'#7fc4ff', cast:0, cd:0, cost:0, gcd:1, range:440, tg:'enemy', wl:0, d:'持续掉血 12 秒，蚀骨、苦痛合计跳 4 次它多跳 1 次。有三道生魂就能「吞魂」：吃掉它们打出最重的一击，苦痛再涨 4 层。' },
  wl_bolt:  { n:'摄魂弹', lv:1, ic:'wl_bolt',  col:'#b98cff', cast:1.5, cd:0, cost:0, gcd:1, range:440, tg:'enemy', wl:1, d:'读条 1.5 秒，命中得 2 魄。' },
  wl_order: { n:'兽王号令', lv:1, ic:'wl_order', col:'#ffc46b', cast:0, cd:0, cost:7, gcd:1, range:480, tg:'enemy', wl:1, d:'耗 7 魄，异兽依次合击，不消耗异兽。野外和副本主修召唤满 5 点，三兽合击有 40% 几率共鸣，前两次没亮则第三次必亮。间隔 6 秒，万兽之王期间第一次三兽合击必亮。' },
  wl_zheng: { n:'召唤·狰', lv:2, ic:'wl_zheng', col:'#ff9d6b', cast:0, cd:30, cost:0, gcd:1, range:480, tg:'enemy', wl:1, d:'召来狰扑咬，待 20 秒，在场时再召可续时。共鸣时变为「撕天裂地」，狰连咬五次、穷奇扑杀。8 秒内和毕方选一次，不耗魄，召唤冷却照走。' },
  wl_bifang:{ n:'召唤·毕方', lv:6, ic:'wl_bifang', col:'#ff7a4c', cast:0, cd:30, cost:0, gcd:1, range:480, tg:'enemy', wl:1, d:'召来毕方喷火，待 20 秒，在场时再召可续时。共鸣时变为「焚天之翼」，毕方喷火、穷奇震地，打击目标及周围已交战敌人。8 秒内和狰选一次，不耗魄，召唤冷却照走。' },
  wl_hush:  { n:'禁咒',   lv:8, ic:'wl_hush',  col:'#b58cf0', cast:0, cd:14, cost:0, gcd:0, range:440, tg:'enemy', intr:1, d:'打断对方读条。不占公共冷却，引导中也能按。' },
  wl_shell: { n:'魂魄护体', lv:4, ic:'wl_shell', col:'#9fd6ff', cast:0, cd:30, cost:0, gcd:0, tg:'self', d:'给自己套护盾，能挡最大生命 25% 的伤害，持续 8 秒。主修折磨时，目标身上有三道生魂就一起吃掉，改为挡 45%。' },
  wl_lamp:  { n:'引魂灯', lv:3, ic:'wl_lamp',  col:'#d3b0ff', cast:0, cd:20, cost:0, gcd:0, tg:'self', buff:1, d:'全队受到的治疗提高 3%，持续 10 分钟。' },
  wl_plague: TS('瘟疫蔓延','wl_plague','#8fdc6a',{cd:12,range:440,wl:0},WL_SPREAD_TEXT+'换目标时先从上一个目标补齐缺少的咒，持续时间重新计算。上一个目标倒下后 '+KH_WL.ring.recall+' 秒内仍可移咒。'),
  wl_pounce: TS('凶兽突袭','wl_pounce','#ffb052',{cd:12,range:480,wl:1},'穷奇扑击，副兽转火。用掉共鸣后立即刷新，8 秒内可打出「凶神降临」，扑击伤害翻倍，在场副兽各追击一次，回 2 魄。'),
  // 只用来在战报里归类，不能装上技能栏
  wl_husk:  { n:'生魂反馈', lv:0, ic:'wl_husk', col:'#d9c4ff', cast:0, cd:0, cost:0, gcd:0, tg:'self', hidden:1, d:'生魂把本体受到的诅咒伤害再反馈给本体。' },
  wl_cry:   { n:'夜哭', lv:0, ic:'wl_rot', col:'#a5e36b', cast:0, cd:0, cost:0, gcd:0, tg:'self', hidden:1, d:'亮着的蚀骨咒打出的一记重击。' },
  wl_devour:{ n:'吞魂', lv:0, ic:'wl_soul', col:'#7fc4ff', cast:0, cd:0, cost:0, gcd:0, tg:'self', hidden:1, d:'亮着的噬魂咒吃掉三道生魂打出的一击。' },
  wl_agony: { n:'痛极', lv:0, ic:'wl_pain', col:'#ff8a5c', cast:0, cd:0, cost:0, gcd:0, tg:'self', hidden:1, d:'亮着的苦痛咒把疼痛一次结清。' },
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
  { n:'折磨', role:'dps', d:'输出 · 抽魂点咒，三咒成环', t:[
    { id:'k11', n:'蚀心', max:3, stat:'dmg', v:.01, ic:'wl_rot', col:'#c79bff', d:'造成的伤害 +1%' },
    { id:'k12', n:'凝魄', max:2, flag:'wl_shellk', ic:'wl_shell', col:'#9fd6ff', on:'wl_shell', d:'魂魄护体能挡的伤害 +10%' },
    { id:'k13', n:'余魂', max:1, row:1, flag:'wl_reap', ic:'wl_husk', col:'#d9c4ff', d:'击杀敌人得 1 魄，每 5 秒最多一次' },
    { id:'k14', n:'幽行', max:3, row:1, stat:'spd', v:.02, ic:'st_regen', col:'#a8e0ff', d:'移动速度 +2%' },
    { id:'k15', n:'瘟疫蔓延', max:1, row:2, learn:'wl_plague', rep:'wl_shell', d:'学会「瘟疫蔓延」。'+WL_SPREAD_TEXT+'换目标时先从上一个目标补齐缺少的咒。' },
    { id:'k16', n:'深痛', max:3, row:2, sk:'wl_pain', dmg:.06, d:'苦痛咒伤害 +6%' },
    { id:'k17', n:'绵延不绝', max:1, row:3, flag:'wl_long', ic:'wl_drain', col:'#c08cff', on:'wl_drain', d:'抽魂每持续 3 秒，给目标身上自己剩余时间最短的一道咒续 3 秒' },
    { id:'k18', n:'摄魂', max:3, row:3, sk:'wl_drain', dmg:.10, flag:'wl_lure', d:'抽魂伤害 +10%，每秒勾出夜哭的几率 +2%' },
    { id:'k19', n:'恶咒传承', max:1, row:4, flag:'wl_heir', ic:'wl_plague', col:'#8fdc6a', on:'wl_plague', d:'瘟疫蔓延传出去、搬过来的苦痛咒，连已经涨上去的层数一起带走' },
    { id:'k1a', n:'离魂', max:3, row:4, flag:'wl_rip', ic:'wl_husk', col:'#e6d4ff', d:'每道生魂把目标受到的咒伤害再多反馈 1.7% / 3.3% / 5%（点 1 / 2 / 3 点）' },
    { id:'k1b', n:'三魂俱裂', max:1, row:5, flag:'wl_split', ic:'wl_frenzy', col:'#ff9ad0', on:'wl_soul', d:'吞魂之后，目标身上的三种咒立刻各连跳 3 次，咒都留着' },
    { id:'k1c', n:'万般苦痛', max:4, row:5, enh:1, flag:'wl_curse', ic:'wl_pain', col:'#ff8a5c', d:'三种咒每跳的伤害 +3%' },
    { id:'k1e', n:'噬魂入骨', max:4, row:5, enh:1, flag:'wl_into', ic:'wl_soul', col:'#7fc4ff', d:'夜哭、吞魂、痛极的伤害 +4%' },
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
