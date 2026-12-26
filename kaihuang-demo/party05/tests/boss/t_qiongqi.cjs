module.exports=function(g,b,s,assert){
  g.t=s.next;s.plan.tick(g,b,s,TICK);const w=s.wave,p=g.player;
  assert.equal(w.items.length,3);
  for(const u of g.party){u.x=b.x;u.y=b.y}
  Object.assign(p,{x:w.items[0].x,y:w.items[0].y});
  s.plan.tick(g,b,s,.5);assert.equal(w.eat,1);assert(s.fed[p.id]>g.t);
  g.t=w.share;s.plan.tick(g,b,s,TICK);
  assert.equal(w.parties.length,2);assert(!w.parties.some(q=>q.group.includes(p)));
  const q=w.parties[0];
  for(const h of w.parties)for(const u of h.group)Object.assign(u,{x:h.home.x,y:h.home.y});
  Object.assign(p,{x:q.home.x,y:q.home.y});g.t=w.end;
  const dmg=ydMeatHits(g,b,s,w).find(h=>h[0]===p);assert(dmg);assert.equal(dmg[1],1.6/q.group.length);
  s.plan.tick(g,b,s,TICK);
  assert(!s.wave);b.hp=b.hpMax*.48;s.plan.tick(g,b,s,TICK);
  assert.equal(s.wave.items.length,6);assert.equal(s.plan.damage(g,b,s,p,b,100),0);
  g.t=s.wave.share;s.plan.tick(g,b,s,TICK);assert(s.wave.parties.length)
}
