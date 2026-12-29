// 火茧仍是同一只九凤。只改自动转火小鲲的结果，保留原来的反应时间与词缀记录。
;(()=>{
  const select=ksTarget;
  ksTarget=function(g,u,target,foes){
    const next=select(g,u,target,foes),boss=g.boss;
    if(next?.ksKun&&g.dgId==='tiangui'&&g.tw&&boss?.mob==='tg_jiufeng'&&
       boss.m6egg&&!boss.reset&&next.sumBy===boss.id&&foes.includes(boss)&&
       !u.pick&&!g.khOrder?.focus&&!(u===g.player&&g.manual))return boss;
    return next
  }

  // 只在队友已经决定离开旧火、原落点会踏入落焰预警时重选，不提前躲、不改火场。
  const leave=m6FireOut;
  m6FireOut=function(g,u){
    const goal=leave(g,u),boss=g.boss;
    if(!goal||!g.tw||g.dgId!=='tiangui'||boss?.mob!=='tg_jiufeng'||
       u===g.player&&(!g.auto||g.manual))return goal;
    const circles=g.zones.filter(z=>z.team===0&&z.s===boss.id&&z.kind==='circle');
    if(!circles.some(z=>inZone(z,goal.x,goal.y,16)))return goal;
    const m6={...g.m6,fire:g.m6.fire.concat(circles)};
    return leave({...g,m6},u)||goal
  }
})();
