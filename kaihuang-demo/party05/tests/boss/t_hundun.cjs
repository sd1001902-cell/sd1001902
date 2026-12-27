module.exports=function(g,b,s,assert){
  const p=g.player;for(const u of g.party){u.x=b.x+150;u.y=b.y}
  p.x=b.x+50;assert.equal(pickTarget(g,b).id,p.id);assert.equal(s.plan.damage(g,b,s,b,p,100,{melee:true}),60);
  for(const hp of [1,.7,.4]){
    b.stun=0;b.hp=b.hpMax*hp;g.t=s.start+15;s.plan.tick(g,b,s,TICK);
    assert.equal(s.dig.list.length,2);
    if(!g.heroic&&hp===1)assert.deepEqual(s.dig.list,['eye','eye']);
    // 两侧各算各的，差一点不算开，一侧打满才开。英雄要打的伤害比普通多。
    const k=s.dig.list[0],need=s.dig.need;assert(g.heroic?need>b.hpMax*.02:need<b.hpMax*.02);
    p.x=b.x+90;s.plan.hit(g,b,s,p,b,need*.9);p.x=b.x-90;s.plan.hit(g,b,s,p,b,need*.9);
    assert(s.dig&&!s.open[k]&&!(b.stun>0));
    s.plan.hit(g,b,s,p,b,need*.2);assert(!s.dig&&s.open[k]);assert.equal(b.stun,4)
  }
  assert.equal(Object.keys(s.open).length,3);assert(!s.hard);
  b.stun=0;b.hp=.2*b.hpMax;s.plan.tick(g,b,s,TICK);p.x=s.last.x;p.y=s.last.y;
  s.plan.tick(g,b,s,.75);s.plan.hit(g,b,s,p,b,s.dig.need);assert(s.hard);assert.equal(Object.keys(s.open).length,4);
  g.t++;s.plan.tick(g,b,s,TICK);assert(Math.abs(b.hp/b.hpMax-.195)<.001);
  b.stun=0;ydFaceCast(g,b,s,'ear');for(const u of g.party)u.y+=170;ydFaceEnd(g,b,s);assert.equal(b.stun,.8);
  b.stun=0;for(const u of g.party)u.hp=u.hpMax;ydFaceCast(g,b,s,'nose');ydFaceEnd(g,b,s);assert.equal(b.stun,1)
}
