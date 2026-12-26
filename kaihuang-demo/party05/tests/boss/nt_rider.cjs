module.exports=function(g,b,s,assert){
  const n=g.night,p=g.player,o=s.plan.area;
  g.t=n.next;o.tick(g,b,n,TICK);
  assert(n.cast.wave);g.t=n.cast.wave.end;o.tick(g,b,n,TICK);
  assert.equal(n.chase.hp,100);assert.equal(khRideSpeed(g,p),1.7);assert(khOrSkate(g,p,'m_bolt'));
  const q=n.chase;q.go=g.t;q.icd=g.t;q.d=0;
  for(const u of g.party)if(u!==p){u.x=b.arena.x;u.y=b.arena.y-200}
  for(let i=0;i<17;i++){
    g.t+=TICK;p.x=b.arena.x-160+q.d+120;p.y=b.arena.y+200;
    o.tick(g,b,n,TICK)
  }
  assert.equal(q.intercepts,1);assert(q.hp<87);
  q.intercepts=3;q.hp=0;o.tick(g,b,n,TICK);
  assert(s.triple);assert(n.head);assert.equal(n.chase,null);assert.equal(khRideSpeed(g,p),1)
};
