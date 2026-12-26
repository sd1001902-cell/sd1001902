module.exports=function(g,b,s,assert){
 assert.equal(s.heads.length,3);assert(s.heads.some(h=>h.bite));
 s.cd=0;s.plan.tick(g,b,s,TICK);
 const h=s.song.lead,hp=b.hp;
 h.alive=false;h.hp=0;s.plan.tick(g,b,s,TICK);
 assert.equal(s.necks.length,1);
 assert.equal(b.hp,hp-Math.round(.06*b.hpMax));
 s.necks[0].t=0;s.plan.tick(g,b,s,TICK);
 assert.equal(s.heads.length,4);
 for(let i=0;i<2;i++){
   s.heads[0].alive=false;s.plan.tick(g,b,s,TICK);
   s.necks[0].t=0;s.plan.tick(g,b,s,TICK)
 }
 assert.equal(s.heads.length,6);
 for(const u of s.heads)u.alive=false;
 s.plan.tick(g,b,s,TICK);
 assert(s.hard);assert.equal(b.stun,12);assert.equal(b.vulnK,1.3)
}
