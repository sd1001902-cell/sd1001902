module.exports=function(g,b,s,assert){
  const n=g.night,o=s.plan,p=g.player;
  n.ring=g.t;o.area.tick(g,b,n,.01);const j=n.cast;
  assert.equal(j.kind,'ring');assert.equal(j.cells.length,10);
  g.t+=3;o.area.tick(g,b,n,.01);
  const z=j.main;p.x=z.x;p.y=z.y;
  o.block(g,p,'m_ice',true,false,n);assert.equal(z.guarded,p.id);
  for(const q of j.attack.cells)q.guarded=q.id;
  const hp=b.hp;g.t+=1.21;o.area.tick(g,b,n,.01);
  assert(b.hp<hp);assert.equal(j.misses,0);
  assert.equal(j.count,g.heroic?4:3);j.wave=j.count-1;g.t=j.next;o.area.tick(g,b,n,.01);assert(j.attack.gold);
  for(const u of g.party){u.x=j.center.x;u.y=j.center.y}
  g.t+=1.21;o.area.tick(g,b,n,.01);assert.equal(n.weakK,1.4);assert.equal(n.cast,null)
};
