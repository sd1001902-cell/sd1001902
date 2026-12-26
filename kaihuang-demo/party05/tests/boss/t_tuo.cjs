module.exports=function(g,b,s,assert){
  assert.deepEqual(b.abil.map(a=>a.a.k),['cone']);
  b.hp=b.hpMax*.3;b.bc=null;g.t=s.start+14;s.plan.tick(g,b,s,TICK);
  const d=s.drum;
  assert.equal(d.seq.length,g.heroic?5:4);
  assert.equal(d.seq.filter(q=>q===0).length,1);
  assert(d.rev);assert.equal(d.q,d.seq[d.seq.length-1]);
  for(const q of [...d.seq].reverse()){
    assert.equal(q,d.q);
    for(const u of g.party)Object.assign(u,ydPolar(d,q*PI/2,85));
    g.t=d.at;ydDrumTick(g,b,s)
  }
  assert(!s.drum);assert.equal(b.vulnK,g.heroic?1.25:1.35);assert.equal(s.rhythm,g.t+8);
  assert.equal(s.plan.heal(g,b,s,g.player,g.tank,100),g.heroic?140:120);
  for(let k=1;k<=2;k++){
    const u=g.tank;
    s.drum={x:b.x,y:b.y,q:1,beat:0,total:1,miss:2,bad:{},at:g.t,seq:[1]};
    for(const p of g.party)Object.assign(p,ydPolar(b,PI/2,85));
    ydDrumTick(g,b,s);
    assert(s.anger);assert.equal(s.streak,k);
    assert.equal(s.plan.damage(g,b,s,b,u,100),100*(1+.08*(g.heroic?k:1)))
  }
}
