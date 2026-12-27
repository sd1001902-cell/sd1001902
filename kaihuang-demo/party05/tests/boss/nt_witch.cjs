module.exports=function(g,b,s,assert){
  const n=g.night,o=s.plan,p=g.player;
  n.next=g.t;o.area.tick(g,b,n,.01);
  const j=n.cast;
  assert.equal(j.kind,'mirror');assert.equal(j.shards.length,3);assert.equal(j.holes.length,g.heroic?2:1);
  assert(j.holes.every(z=>z.next>g.t));
  for(const q of j.shards){
    assert(Math.abs(2*j.x-q.pt.x-q.x)<.001);assert.equal(q.pt.y,q.y);
    p.x=q.pt.x;p.y=q.pt.y;o.area.tick(g,b,n,.01);assert(q.done)
  }
  assert.equal(n.weakK,1.3);assert.equal(n.cast,null);
  // 从场中开第二轮。凹角处的镜心会被裁回场内，开镜时可能已自动拾取一片。
  p.x=b.arena.x;p.y=b.arena.y;
  n.next=g.t;b.hp=b.hpMax*.45;o.area.tick(g,b,n,.01);
  assert.equal(n.cast.both,!!g.heroic);p.x=n.cast.x;p.y=n.cast.y;o.area.tick(g,b,n,.01);
  assert(n.reverse>g.t);assert.equal(n.cast.found,0);
  g.t+=9.1;o.area.tick(g,b,n,.01);assert.equal(n.brand,1);
  // 回响到点、镜子快来时，棱光都让路。
  const m=n.manor;n.next=g.t+20;m.cast=g.t+9;assert(!o.pause(g,b,n));
  m.cast=g.t;assert(o.pause(g,b,n));m.cast=g.t+9;n.next=g.t+4;assert(o.pause(g,b,n))
};
