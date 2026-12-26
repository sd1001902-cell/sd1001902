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
  assert.equal(j.count,g.heroic?4:3);j.wave=j.count-1;g.t=j.next;
  for(const u of g.party){u.x=j.center.x;u.y=j.center.y}
  p.x=z.x+36;p.y=z.y;s.hard=true;
  o.area.tick(g,b,n,.01);assert(j.attack.gold);assert.equal(j.attack.bait,p.id);
  for(const u of g.party){u.x=j.center.x;u.y=j.center.y}
  g.t+=1.21;o.area.tick(g,b,n,.01);assert.equal(n.weakK,1.4);assert.equal(n.cast,null);assert(s.hard);
  // 金爪亮起时格里没人，狼王不会栽倒。
  n.weak=0;n.ring=g.t;o.area.tick(g,b,n,.01);const k=n.cast;k.wave=k.count-1;g.t=k.next;
  for(const u of g.party){u.x=k.center.x;u.y=k.center.y}
  o.area.tick(g,b,n,.01);assert(k.attack.gold);g.t+=1.21;o.area.tick(g,b,n,.01);
  assert.equal(n.cast,null);assert(!(n.weak>g.t));assert(!s.hard);
  // 英雄漏两格就群嚎，普通三格。
  n.ring=g.t;o.area.tick(g,b,n,.01);const f=n.cast;f.misses=g.heroic?1:2;g.t=f.next;o.area.tick(g,b,n,.01);
  assert(f.attack.cells.includes(f.main));f.attack.cells=[f.main];
  for(const u of g.party){u.hp=u.hpMax;u.x=f.center.x;u.y=f.center.y}
  n.faults=0;const from=g.ev.length;g.t+=1.21;o.area.tick(g,b,n,.01);assert(n.cast!==f);
  assert(g.ev.slice(from).some(e=>e.k==='khDuty'&&e.bad&&/^群嚎|^狼王挣脱/.test(e.text)));
  if(g.heroic)assert.equal(n.faults||0,0)
};
