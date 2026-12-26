module.exports=function(g,b,s,assert){
  assert.deepEqual(b.abil.map(a=>a.a.k),['twin']);
  b.bc=null;b.hp=b.hpMax*.4;g.t=s.start+9;s.plan.tick(g,b,s,TICK);
  const w=s.wind;
  assert.equal(w.dir,1);assert(w.again);assert.equal(w.islands.length,3);
  assert(w.islands.every(f=>f.n<=4));
  const p=g.player;Object.assign(p,w.seats[p.id]);
  const q=ydWindLand(g,p,w);assert(w.islands.some(f=>dist(q,f)<=34));
  // 队友和真人落在同一圈金羽里，只有一人拿到增伤，狠打法照样成立。
  const u=g.party.find(u=>u!==p&&u.alive);Object.assign(u,{x:p.x,y:p.y});
  g.t=w.at;ydWindTick(g,b,s);g.t=w.end;ydWindTick(g,b,s);
  assert(dist(p,q)<.01);assert.equal(s.wind.dir,-1);assert.equal(s.wind.at,g.t+3);
  assert(s.hard);s.feather={[p.id]:g.t+8};assert.equal(s.plan.damage(g,b,s,p,b,100),125);
  // 近战队友算好路程再走，时间不够了才动身。
  const m=g.party.find(u=>u!==p&&u.alive&&!isTank(g,u)&&CLS[u.cls].auto?.melee),v=s.wind;
  if(m){v.at=g.t+9;assert.equal(ydWindDuty(g,b,s,m),0);v.at=g.t+.5;assert(ydWindDuty(g,b,s,m))}
  Object.assign(p,{x:b.x,y:b.y+30});g.t=v.at;ydWindTick(g,b,s);p.x=v.shadows[p.id].x=b.x;p.y=v.shadows[p.id].y=b.y;
  g.t=v.end;ydWindTick(g,b,s);assert(!s.hard)
}
