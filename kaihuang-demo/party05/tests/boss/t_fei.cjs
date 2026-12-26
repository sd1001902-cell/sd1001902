module.exports=function(g,b,s,assert){
  g.t=s.start+5;s.plan.tick(g,b,s,TICK);assert.equal(s.fields[0].r,125);
  assert(!ydFeiCover(s,b));g.t+=3.5;s.plan.tick(g,b,s,TICK);assert(ydFeiCover(s,b));
  g.t=s.next;s.plan.tick(g,b,s,TICK);assert(Math.abs(s.fields[1].r-168.75)<.01);
  ydFeiCloud(g,b,s,{x:b.x+130,y:b.y,r:125});assert.equal(s.fields.length,2);
  ydFeiCloud(g,b,s,{x:b.x,y:b.y,r:125});assert.equal(s.fields.length,1);
  assert.equal(s.green.length,1);assert.equal(b.vulnK,1.25);
  // 队友清地不碰真人的狠打法，自己的疫云清了才算破。
  assert.equal(s.hard,g.heroic);
  s.fields[0].dead=true;ydFeiCloud(g,b,s,{x:s.fields[0].x,y:s.fields[0].y,r:125,kh:'cloud'});assert(!s.hard);
  // 两朵疫云同时炸，合起来也只掉六成血。隔开再炸才重新算。
  const p=g.player,k=b.khRaidTune?.[1]||1,hit=n=>s.plan.damage(g,b,s,b,p,n*p.hpMax,{khN:'疫云'})*k/p.hpMax;
  s.burst={};
  assert(Math.abs(hit(.4)-.4*k)<1e-6);assert(Math.abs(hit(3)-(.6-.4*k))<1e-6);
  g.t+=1;assert(Math.abs(hit(3)-.6)<1e-6);
  assert.equal(s.plan.damage(g,b,s,b,p,90,{khN:'枯地'}),90)
}
