module.exports=function(g,b,s,assert){
 const plan=s.plan;
 s.cd=0;plan.tick(g,b,s,TICK);
 assert(s.ram&&!s.ram.locked);assert.equal(s.ram.mark,m7Far(g,b,{}).id);
 s.ram.t=.71;plan.tick(g,b,s,TICK);assert(s.ram.locked);
 const a=s.ram.a,p=g.byId[s.ram.mark];p.x+=82;
 plan.tick(g,b,s,TICK);assert.equal(s.ram.a,a);
 assert(!b.def.m7.some(a=>a.k==='lanes'||a.k==='gore'));
 for(let i=0;i<5;i++){
   const t=i*PI/4,A=b.arena;
   for(const u of [b,...g.party])Object.assign(u,{x:A.x,y:A.y});
   Object.assign(g.player,tqPlanKit.pt(A,t,A.r-52));
   s.ram=s.fall=null;s.cd=0;plan.tick(g,b,s,TICK);
   assert.equal(s.ram.mark,g.player.id);
   s.ram.t=.67;plan.tick(g,b,s,TICK);assert(s.ram.locked);
   Object.assign(g.player,tqPlanKit.pt(g.player,t+PI/2,79));
   s.ram.t=0;plan.tick(g,b,s,TICK);assert(s.ram.crash);
   for(let j=0;j<12;j++)plan.tick(g,b,s,TICK);
   assert.equal(s.fall.ends.length,g.heroic?4:3);
   assert.equal(b.vulnK,g.heroic?1.30:1.20);
   assert.equal(s.hard,i===4);
 }
}
