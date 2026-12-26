module.exports=function(g,b,s,assert){
  assert.deepEqual(b.abil.map(a=>a.a.k),['gaze','scream']);
  for(const u of g.party){u.x=b.x;u.y=b.y}
  g.t=s.next;s.plan.tick(g,b,s,TICK);assert.equal(s.wells.length,3);
  const w=s.wells[0],p=g.player;Object.assign(p,{x:w.x,y:w.y,thirst:3});
  s.plan.tick(g,b,s,.1);assert.equal(w.left,2);assert.equal(p.thirst,0);assert(!s.hard);
  s.plan.tick(g,b,s,1.1);assert.equal(w.left,1);assert.equal(s.plan.speed(g,b,s,p),.8);
  g.t+=.4;p.x=b.x;p.y=b.y;s.plan.tick(g,b,s,TICK);
  assert.equal(s.stacks,1);assert.equal(s.plan.speed(g,b,s,p),1);
  const u=g.tank;u.thirst=6;u.x=b.x+120;p.x=u.x;u.y=p.y=b.y;
  s.carry[p.id]={until:g.t+10};ydWaterCarry(g,b,s,p,s.carry[p.id]);assert.equal(u.thirst,0);
  p.stun=.5;s.carry[p.id]={until:g.t+10};ydWaterCarry(g,b,s,p,s.carry[p.id]);assert(!s.carry[p.id]);
  p.thirst=9;s.plan.damage(g,b,s,b,p,100,{khN:'四目'});
  assert.equal(p.thirst,g.heroic?12:9);
  assert.equal(s.plan.heal(g,b,s,g.tank,p,100),g.heroic?89:100)
}
