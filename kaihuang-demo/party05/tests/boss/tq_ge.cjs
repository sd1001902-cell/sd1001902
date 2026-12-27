module.exports=function(g,b,s,assert){
 s.cd=0;s.plan.tick(g,b,s,TICK);
 const d=s.duel,seq=[];
 assert.equal(d.id,g.player.id);assert.equal(d.r,170);
 for(let round=1;round<=3;round++){
   if(round>1){s.cd=0;s.armor=0;s.plan.tick(g,b,s,TICK)}
   const w=s.duel;
   for(let i=0;i<405&&s.duel===w;i++){
     const m=w.strike;
     if(m&&!m.seen){m.seen=1;seq.push(m.type)}
     if(m){
       // 只控制脚点，三种拆招和五招奖励由正式结算。
       if(m.type===0)Object.assign(g.player,tqPlanKit.pt(w,tqPlanKit.angle(b,w),140));
       if(m.type===1)Object.assign(g.player,tqPlanKit.pt(tqPlanKit.pt(m,m.a,80),m.a+PI/2,70));
       if(m.chase)Object.assign(g.player,tqPlanKit.pt(b,tqPlanKit.angle(b,w),60));
     }
     s.plan.tick(g,b,s,TICK)
   }
   assert.equal(w.n,5);assert.equal(w.ok,5);
   assert.equal(s.moves,round*5);assert.equal(b.vulnK,1.3);
   assert(!s.duel);assert(s.armor>3)
 }
 for(let i=2;i<seq.length;i++)assert(!(seq[i]===seq[i-1]&&seq[i]===seq[i-2]),'同一招不能连三次');
 // 站着不动时直刺必中；队友躲直刺先选定一侧，之后不改。
 s.cd=0;s.armor=0;s.plan.tick(g,b,s,TICK);
 const w=s.duel,u=g.player;w.next=0;s.plan.tick(g,b,s,TICK);w.strike.type=1;
 s.plan.duty(g,b,s,u);const side=w.strike.side;assert(side);
 Object.assign(u,side);s.plan.duty(g,b,s,u);assert.equal(w.strike.side,side);
 // 普通五招只对两招、英雄只对三招，全团替他挨一波，不会当场炸团。再多对一招就不挨。
 const lose=g.heroic?3:2;
 for(const ok of [lose+1,lose]){
   s.strikes=0;s.strikeAt=undefined;g.khDuty.wave=null;
   s.duel=g.m7.duel=Object.assign(w,{n:5,ok,elapsed:13.49,strike:null});
   for(const v of g.party){v.hp=v.hpMax;v.shield=0}
   const other=g.party.find(v=>v!==u&&v.alive);
   s.plan.tick(g,b,s,TICK);assert.equal(s.strikes,ok===lose?1:0,'拆对 '+ok);
   const wave=g.khDuty.wave;assert.equal(!!wave,ok===lose);
   if(!wave)continue;
   assert(wave.reason.startsWith('斩将失手'));
   while(g.khDuty.wave){g.t=Math.max(g.t,g.khDuty.wave.at);khAftershockTick(g,g.khDuty)}
   assert(other.hp<other.hpMax&&other.alive)
 }
 s.hard=true;s.plan.reset(g,b,s,true);assert(s.hard)
}
