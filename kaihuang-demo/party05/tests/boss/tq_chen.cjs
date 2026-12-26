module.exports=function(g,b,s,assert){
 const p=g.player;
 assert.equal(s.all.length,3);
 const ally=g.party.find(u=>u!==p&&!isTank(g,u)&&roleOf(u)==='dps');
 for(const next of s.all){
   g.input.target=next.id;bpSelect(g,next);s.since=g.t-3.1;bpTick(g,TICK);
   assert.equal(bpChoice(g),next);
   assert.equal(s.plan.target(g,b,s,ally,b),next)
 }
 g.input.target=0;
 s.clocks.tq_chao=0;s.plan.tick(g,b,s,TICK);
 assert(s.back);s.back.t=2.9;s.plan.tick(g,b,s,TICK);
 const x=p.x,y=p.y;p.x+=67;
 s.back.t=0;s.plan.tick(g,b,s,TICK);
 assert.equal(p.x,x);assert.equal(p.y,y);assert(s.immune>0);
 s.gap=0;s.clocks.tq_xing=0;s.plan.tick(g,b,s,TICK);
 assert.equal(s.red.ids.size,g.heroic?4:3);
 const u=g.byId[Array.from(s.red.ids)[0]];
 assert.equal(s.plan.heal(g,b,s,p,u,100,{effect:'p_mend'}),0);
 assert.equal(s.plan.heal(g,b,s,p,u,100,{effect:'p_prayer'}),100)
}
