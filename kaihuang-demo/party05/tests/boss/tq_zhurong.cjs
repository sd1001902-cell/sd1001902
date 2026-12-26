module.exports=function(g,b,s,assert){
 s.core=0;s.plan.tick(g,b,s,TICK);
 assert.equal(g.m7.cores.length,3);assert.equal(s.forges.length,3);
 const q=s.forges[0],a=b.arena;
 q.hot=1;
 s.next={flame:{x:a.x,y:a.y,s:b.id,a:tqPlanKit.angle(a,q),r:a.r,half:.5,t:0}};
 s.plan.tick(g,b,s,TICK);assert(q.ready>11);assert.equal(q.cd>29,true);
 const hp=b.hp;Object.assign(g.player,{x:q.x,y:q.y});
 for(let i=0;i<16;i++)s.plan.tick(g,b,s,TICK);
 assert(b.hp<hp);assert.equal(s.used,1);
 for(const item of s.forges.slice(1)){
   item.hot=1;
   s.next={flame:{x:a.x,y:a.y,s:b.id,a:tqPlanKit.angle(a,item),r:a.r,half:.5,t:0}};
   s.plan.tick(g,b,s,TICK);
   assert(item.ready>11);
   Object.assign(g.player,{x:item.x,y:item.y});
   for(let i=0;i<16;i++)s.plan.tick(g,b,s,TICK)
 }
 assert.equal(s.dual,3);assert(s.hard);
 // 踩盾和鼎的本人连续承受两次烫手，护盾已被消耗，其余队友保留完整盾。
 assert(g.party.filter(u=>u!==g.player&&u.alive).every(u=>u.shield>=u.hpMax*.15));
 assert.equal(g.m7.cores.length,2);
 b.bc=null;b.stun=-.02;s.cd=0;s.plan.tick(g,b,s,TICK);assert(s.next?.flame)
}
