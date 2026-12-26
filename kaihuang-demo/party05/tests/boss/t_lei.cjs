module.exports=function(g,b,s,assert){
  assert.deepEqual(b.abil.map(a=>a.a.k),['twin']);
  b.bc=null;b.hp=b.hpMax*.4;g.t=s.start+9;s.plan.tick(g,b,s,TICK);
  const w=s.wind;
  assert.equal(w.dir,1);assert(w.again);assert.equal(w.islands.length,3);
  assert(w.islands.every(f=>f.n<=4));
  const p=g.player;Object.assign(p,w.seats[p.id]);
  const q=ydWindLand(g,p,w);assert(w.islands.some(f=>dist(q,f)<=34));
  g.t=w.at;ydWindTick(g,b,s);g.t=w.end;ydWindTick(g,b,s);
  assert(dist(p,q)<.01);assert.equal(s.wind.dir,-1);assert.equal(s.wind.at,g.t+3);
  assert.equal(s.plan.damage(g,b,s,p,b,100),125)
}
