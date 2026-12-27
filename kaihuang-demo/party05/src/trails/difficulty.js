// 五座秘境从 2 层起按统一比例增加生命。首领倍率说明和实际生成走同一条曲线。
function twLevelHp(lv){
  return Math.pow(1.069,clamp(lv,KS_MIN,KS_TOP)-KS_MIN);
}
// 以下只调小怪。15 层后收窄额外生命，连同每层 6.9% 的成长，实际生命仍然逐层增加。
// 相邻档线性过渡。出招更快时仍保留原读条和躲避时间。
const TW_PRESSURE=[
  // 层数 生命 技能间隔 技能伤害
  [2, 1,    1,   1],
  [5, 1.04, .94, 1.15],
  [10,1.16, .84, 1.45],
  [15,1.42, .72, 2.10],
  [18,1.44, .68, 2.60],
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
function twTuneMob(g,e){
  if(!g.tw||!g.ks||g.raid||e.kind==='boss'||!e.ksKey||e.sumBy)return;
  const [,hp,pace,base]=twPressure(g.ks.lv);
  // 玄宫的近身范围技密集，避免一轮重叠伤害直接击倒近战。
  const power=g.dgId==='xuangong'?1+(base-1)*.70:base;
  const area=1+(TW_GROUP_HP[g.dgId]||0)*clamp((g.ks.lv-10)/10,0,1);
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
