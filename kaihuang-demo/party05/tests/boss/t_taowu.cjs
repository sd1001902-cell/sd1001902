module.exports=function(g,b,s,assert){
  g.t=s.next;s.plan.tick(g,b,s);
  assert(!b.abil.some(a=>a.a.k==='quake3'));assert.equal(s.posts.length,4);
  Object.assign(b,ydPolar(b.arena,ydBearing(s.post,b.arena),170));
  ydLockTight(g,b,s);assert(s.link?.alive);assert.equal(s.link.hpMax,Math.round(b.hpMax*.008));
  g.r3.spread={};ydLockTight(g,b,s);assert(!s.link);
  g.r3.spread=null;ydLockTight(g,b,s);s.link.alive=false;ydLockTight(g,b,s);
  assert.equal(s.next,g.t+8);assert.equal(b.stun,6);assert.equal(b.vulnK,1.5);
  assert.equal(b.abil.find(a=>a.a.k==='cone').a.range,215)

  if(g.heroic){
    const p=g.player;
    const mark=()=>{
      g.r3.spread={s:b.id,t:TICK};
      s.plan.tick(g,b,s);
      g.r3.spread=null;
    };
    mark();assert.equal(s.scars[p.id],1);
    p.hp=p.hpMax;
    mark();assert.equal(s.scars[p.id],2);
    // 成功离开一轮，解除累计的锁印。
    p.hp=p.hpMax;
    g.r3.spread={s:b.id,t:TICK,scar:{[p.id]:{x:p.x-120,y:p.y}}};
    s.plan.tick(g,b,s);assert.equal(s.scars[p.id],0);
    g.r3.spread=null;
  }
}
