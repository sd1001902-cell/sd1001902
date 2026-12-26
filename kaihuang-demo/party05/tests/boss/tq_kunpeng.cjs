module.exports=function(g,b,s,assert){
 const a=b.arena,p=g.player,k=s.plan,pt=tqPlanKit.pt;
 for(const u of g.party)Object.assign(u,pt(a,0,221));
 s.cd=0;k.tick(g,b,s,TICK);
 assert.equal(b.m7k,.5);assert.equal(s.dive.q.i,0);
 if(g.heroic)g.m7.sea.push(s.ice[1],s.ice[3]);
 s.dive.t=3;k.tick(g,b,s,TICK);assert(s.dive.locked);
 if(g.heroic)assert.equal(g.m7.sea.length,1,'即使两侧缺冰，也有一边能乘浪');
 for(const u of g.party)Object.assign(u,pt(a,PI/4+.22,221));
 s.dive.t=.005;k.tick(g,b,s,TICK);
 assert.equal(s.waves,1);assert.equal(g.m7.sea.length,g.heroic?2:1);
 assert.equal(k.damage(g,b,s,p,b,100),125);
 b.hp=b.hpMax*.45;s.linkCd=0;k.tick(g,b,s,TICK);
 assert(s.flying);assert.equal(g.m7.sea.length,0);assert.equal(s.chain.pairs.length,g.heroic?3:2);
 const saved=s.hard;k.reset(g,b,s,true);assert(!g.m7.kunEcho);
 s.hard=saved;s.waves=s.leaps=3;k.reset(g,b,s,true);assert.equal(g.m7.kunEcho,1)
}
