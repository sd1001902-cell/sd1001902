// 五座秘境 2～5 层保留入门成长，6 层起放缓。首领预览、怪群和实战共用这一条曲线。
function twLevelHp(lv){
  const level=clamp(lv,KS_MIN,KS_TOP);
  return 1.069**(Math.min(level,5)-KS_MIN)*1.050**Math.max(0,level-5);
}
// 收窄 15 与 18 层小怪的额外生命，避免 19、20 层实际生命低于前一层。
// 相邻档线性过渡。出招更快时仍保留原读条和躲避时间。
const TW_PRESSURE=[
  // 层数 生命 技能间隔 技能伤害
  [2, 1,    1,   1],
  [5, 1.04, .94, 1.15],
  [10,1.16, .84, 1.45],
  [15,1.37, .72, 2.10],
  [18,1.38, .68, 2.60],
  [20,1.31, .64, 3.00]
];
function twPressure(lv){
  const b=TW_PRESSURE.findIndex(row=>row[0]>=lv);
  if(b<=0)return TW_PRESSURE[b===0?0:TW_PRESSURE.length-1];
  const lo=TW_PRESSURE[b-1],hi=TW_PRESSURE[b],t=(lv-lo[0])/(hi[0]-lo[0]);
  return lo.map((v,i)=>v+t*(hi[i]-v))
}
// 八周轮换中玄宫、流波、天柜的高层小怪清场较早，10 层以后逐步补差。
const TW_GROUP_HP={xuangong:.09,liubo:.045,tiangui:.15};
// 顶层另外校准普通怪群。连拉与远程转火更新之后，只改五图原有的清场差额。
// 不看队员身份、职业、装备或剩余时间。首领、召唤物和非秘境沿用各自的规则。
const TW_TOP_GROUP_HP={ruins:.016,xiong:.021,xuangong:.073,liubo:.045,tiangui:.136};
function twTuneMob(g,e){
  if(!g.tw||!g.ks||g.raid||e.kind==='boss'||!e.ksKey||e.sumBy)return;
  const [,hp,pace,base]=twPressure(g.ks.lv);
  // 玄宫的近身范围技密集，避免一轮重叠伤害直接击倒近战。
  const power=g.dgId==='xuangong'?1+(base-1)*.70:base;
  const extra=g.ks.lv===20?TW_TOP_GROUP_HP[g.dgId]:(TW_GROUP_HP[g.dgId]||0)*clamp((g.ks.lv-10)/10,0,1);
  const area=1+(extra||0);
  e.hp=e.hpMax=Math.round(e.hpMax*hp*area);
  for(const ab of e.abil){
    const a=ab.a;
    // 冲撞开门、回血、召唤和持续伤害保持原节奏。专属脚本另有自己的时间轴。
    if(e.twRam||a.eff==='heal'||a.k==='dot'||(!a.dmg&&a.eff!=='shock'))continue;
    const next=ab.a={...a};
    if(a.cd)next.cd=Math.max(a.cd*pace,(a.cast||a.wind||0)+2);
    // 玄蛇多只同时绞身，照常缩短间隔，单次保留原本的逐层倍率。
    if(a.dmg&&!(e.mob==='xg_she'&&a.k==='pbaoe'))next.dmg=Math.round(a.dmg*power);
    if(a.eff==='shock')next.pct=Math.min(a.pct*(1+(power-1)*.45),.20);
    ab.t*=Math.max(.80,pace);
  }
}
