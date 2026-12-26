module.exports=function(g,b,s,assert){
  assert.deepEqual(b.abil.map(a=>a.a.k),['gaze','scream']);
  for(const u of g.party){u.x=b.x;u.y=b.y}
  g.t=s.next;s.plan.tick(g,b,s,TICK);assert.equal(s.wells.length,3);
  const w=s.wells[0],p=g.player;Object.assign(p,{x:w.x,y:w.y,thirst:3});
  s.plan.tick(g,b,s,.1);assert.equal(w.left,2);assert.equal(p.thirst,0);assert(s.hard,'自己喝水不算破');
  s.plan.tick(g,b,s,1.1);assert.equal(w.left,1);assert.equal(s.plan.speed(g,b,s,p),.8);
  g.t+=.4;p.x=b.x;p.y=b.y;s.plan.tick(g,b,s,TICK);
  assert.equal(s.stacks,1);assert(s.wave.mine);assert.equal(s.plan.speed(g,b,s,p),1);
  const u=g.tank;u.thirst=6;u.x=b.x+120;p.x=u.x;u.y=p.y=b.y;
  s.carry[p.id]={until:g.t+10};ydWaterCarry(g,b,s,p,s.carry[p.id]);assert.equal(u.thirst,0);
  // 喂手只认主坦：路过首领和别的队友都不倒掉。主坦渴到八层，替补也改去喂。
  const f=s.wave.feeder,h=s.wave.assist;assert(f&&h);
  u.thirst=5;Object.assign(f,{x:b.x,y:b.y});s.carry[f.id]={until:g.t+10};ydWaterCarry(g,b,s,f,s.carry[f.id]);assert(s.carry[f.id]);
  f.x=u.x;f.y=u.y;ydWaterCarry(g,b,s,f,s.carry[f.id]);assert(!s.carry[f.id]);assert.equal(u.thirst,0);
  assert(!ydWaterFeeds(g,s.wave,h));u.thirst=8;assert(ydWaterFeeds(g,s.wave,h));assert(!ydWaterFeeds(g,s.wave,p));
  p.stun=.5;s.carry[p.id]={until:g.t+10};ydWaterCarry(g,b,s,p,s.carry[p.id]);assert(!s.carry[p.id]);
  assert(!s.hard,'洒了就算破');s.hard=true;s.wave.mine=false;s.wave.ruined=true;ydWaterDone(g,s);assert(!s.hard);p.stun=0;
  p.thirst=9;s.plan.damage(g,b,s,b,p,100,{khN:'四目'});
  assert.equal(p.thirst,g.heroic?12:9);
  assert.equal(s.plan.heal(g,b,s,g.tank,p,100),g.heroic?89:100)
}
