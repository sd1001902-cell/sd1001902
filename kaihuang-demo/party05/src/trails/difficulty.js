// 只调五座秘境的小怪实例。角色、普通副本和首领均不读这张表。
// 相邻档线性过渡。出招更快时仍保留原读条和躲避时间。
const TW_PRESSURE=[
  // 层数 生命 技能间隔 技能伤害
  [2, 1,    1,   1],
  [5, 1.01, .94, 1.15],
  [10,1.04, .84, 1.45],
  [15,1.12, .72, 1.75],
  [18,1.18, .68, 1.90],
  [20,1.26, .64, 2.05]
];
function twPressure(lv){
  const b=TW_PRESSURE.findIndex(row=>row[0]>=lv);
  if(b<=0)return TW_PRESSURE[b===0?0:TW_PRESSURE.length-1];
  const lo=TW_PRESSURE[b-1],hi=TW_PRESSURE[b],t=(lv-lo[0])/(hi[0]-lo[0]);
  return lo.map((v,i)=>v+t*(hi[i]-v))
}
function twTuneMob(g,e){
  if(!g.tw||!g.ks||g.raid||e.kind==='boss'||!e.ksKey||e.sumBy)return;
  const [,hp,pace,base]=twPressure(g.ks.lv);
  // 玄宫的近身范围技密集，避免一轮重叠伤害直接击倒近战。
  const power=g.dgId==='xuangong'?1+(base-1)*.70:base;
  // 天柜修正循迹的重叠伤害后，15～20 层比其他四图更早清场。把差额放在小怪血量上。
  const vault=g.dgId==='tiangui'&&g.ks.lv>=15?1.035+.005*(g.ks.lv-15):1;
  e.hp=e.hpMax=Math.round(e.hpMax*hp*vault);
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
