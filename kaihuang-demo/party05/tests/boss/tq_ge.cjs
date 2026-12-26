module.exports=function(g,b,s,assert){
 s.cd=0;s.plan.tick(g,b,s,TICK);
 const d=s.duel;
 assert.equal(d.id,g.player.id);assert.equal(d.r,170);
 for(let round=1;round<=3;round++){
   if(round>1){s.cd=0;s.armor=0;s.plan.tick(g,b,s,TICK)}
   const w=s.duel;
   for(let i=0;i<365;i++){
     const m=w.strike;
     if(m){
       // 只控制脚点，三种拆招和五招奖励由正式结算。
       if(m.type===0)Object.assign(g.player,tqPlanKit.pt(w,tqPlanKit.angle(b,w),140));
       if(m.type===1)Object.assign(g.player,tqPlanKit.pt(w,m.a+PI/2,90));
       if(m.chase)Object.assign(g.player,tqPlanKit.pt(b,tqPlanKit.angle(b,w),60));
     }
     s.plan.tick(g,b,s,TICK)
   }
   assert.equal(w.n,5);assert.equal(w.ok,5);
   assert.equal(s.moves,round*5);assert.equal(b.vulnK,1.3);
   assert(!s.duel);assert(s.armor>3)
 }
 s.plan.reset(g,b,s,true);assert(s.hard)
}
