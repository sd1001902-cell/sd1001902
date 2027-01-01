/* 异兽共鸣。借用主修亮键与预按判定，原有召唤冷却继续走。
   只在完整三兽号令的最后一砸判定，套装、禹鼎、追击都不能再掷一次。 */
// 狰的五次命中与画面共用同一组时间点。
const WL_ECHO_BITES=[.13,.27,.41,.55,.69];
const WL_ECHO_KEYS={
  wl_zheng:{k:'zheng',name:'撕天裂地',desc:'狰连咬五次，穷奇扑杀。选狰或毕方一次，随后突袭强化。'},
  wl_bifang:{k:'bi',name:'焚天之翼',desc:'毕方喷火、穷奇震地。选狰或毕方一次，随后突袭强化。'}
};
function khWlResonate(g,u,king){
  const p=khPath(g,u);
  if(!p||p.ti!==1||!khWlHas(u,'zheng')||!khWlHas(u,'bi'))return;
  const s=p.s,R=KH_WL.echo;
  // 保底只算可触发的合击。爆发首轮可越过间隔，未用的共鸣只刷新，不叠两份。
  if(king&&!king.wlEcho)king.wlEcho=true;
  else{
    if(g.t+1e-7<s.nextEcho||khReady(g,'wl_zheng',u)||khReady(g,'wl_bifang',u))return;
    s.miss=(s.miss||0)+1;
    if(s.miss<R.sure&&g.rnd()>=R.chance)return;
  }
  s.miss=0;s.nextEcho=g.t+R.icd;
  for(const [id,key] of Object.entries(WL_ECHO_KEYS)){
    khOffer(g,u,{id,name:key.name,desc:key.desc,color:SK[id].col,dur:R.keep,bypass:true,free:true,data:{wlEcho:true}});
  }
}
function khWlEchoStart(g,u,t,id){
  const R=KH_WL.echo,b=khWlHas(u,WL_ECHO_KEYS[id].k);
  // khProcTake 已取走按下的那一枚，另一枚同步作废。
  khClear(g,id==='wl_zheng'?'wl_bifang':'wl_zheng',u);
  engage(g,t,u);
  const row=id==='wl_zheng'
    ?[...WL_ECHO_BITES.map(at=>['zheng',at]),['qi',.9]]
    :[['bi',.15],['qi',.65]];
  b.left=Math.max(b.left,.75); // 只保证已下达的连击打完
  u.wl.combo.push({t:0,tid:t.id,row,echo:id,x:t.x,y:t.y});
  khOffer(g,u,{id:'wl_pounce',name:'凶神降临',desc:'穷奇双倍扑击，副兽各追击一次，回 2 魄。',color:SK.wl_pounce.col,
    dur:R.keep,reset:true,data:{wlRush:true}});
}
// 共用号令的逐拍出手、死亡换怪与跳跃动作。伤害按原键统计，不重复计算号令增伤。
function khWlEchoStep(g,u,b,t,id){
  const R=KH_WL.echo,finish=b.k==='qi',area=id==='wl_bifang';
  if(area){
    const dmg=finish?R.slam:R.fire;
    const near=g.units.filter(e=>e!==t&&e.combat&&khWlFoe(g,u,e)&&dist(t,e)-e.r<=R.r);
    khWlHit(g,u,b,t,dmg,id);
    for(const e of near)khWlHit(g,u,b,e,dmg,id);
  }else khWlHit(g,u,b,t,finish?R.finish:R.bite,id);
  if(finish)ev(g,{k:'wlSlam',u:u.id,x:t.x,y:t.y,echo:id});
}
