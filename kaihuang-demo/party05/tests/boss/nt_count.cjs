module.exports=function(g,b,s,assert){
  const n=g.night,o=s.plan,m=n.manor,u=g.player;
  assert(!b.abil.some(v=>v.a.n==='血蔷薇'));
  // 自己身上在沸腾就先不飞血，血滴在飞就先不点沸腾。
  m.burn.push({u,end:g.t+2,next:g.t+9,x:u.x,y:u.y});m.returnAt=g.t;o.area.tick(g,b,n,.01);
  assert.equal(m.drops.length,0);assert(Math.abs(m.returnAt-g.t-2.3)<.02);m.burn.length=0;
  m.returnAt=g.t;o.area.tick(g,b,n,.01);assert.equal(m.drops.length,g.heroic?7:5);
  assert.equal(m.drops.filter(z=>z.id===u.id).length,2);
  m.boil=g.t;o.area.tick(g,b,n,.01);assert.equal(m.burn.length,0);assert(m.boil>g.t);
  const z=m.drops[0];z.fly=g.t-1;
  // 真人的血滴，队友站在上面也不抢。
  z.x=b.x+240;z.y=b.y;const mate=g.party.find(a=>a!==u);mate.x=z.x;mate.y=z.y;u.x=b.x-200;u.y=b.y;
  o.area.tick(g,b,n,.01);assert.equal(m.drops.length,g.heroic?7:5);u.x=z.x;u.y=z.y;u.hp=u.hpMax*.5;
  for(const a of g.party)if(a!==u)a.x=u.x+70;
  m.energy=12;o.area.tick(g,b,n,.01);
  assert.equal(m.drops.length,g.heroic?6:4);assert.equal(m.rage[u.id].k,1);assert(u.hp>u.hpMax*.54);
  assert.equal(o.damage(g,b,s,u,b,100),104);assert.equal(o.heal(g,b,s,u,u,100),104);
  m.rage[u.id].end=g.t;assert.equal(o.damage(g,b,s,u,b,100),100);
  m.drops=[{x:b.x,y:b.y,fly:g.t-1}];for(const a of g.party)a.x=b.x+85;
  const prev=m.energy;o.area.tick(g,b,n,.01);assert.equal(m.failed,1);assert(m.energy>=prev+7);
};
