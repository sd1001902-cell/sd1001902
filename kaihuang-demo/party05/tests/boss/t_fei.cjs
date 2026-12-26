module.exports=function(g,b,s,assert){
  g.t=s.start+5;s.plan.tick(g,b,s,TICK);assert.equal(s.fields[0].r,92);
  assert(!ydFeiCover(s,b));g.t+=3.5;s.plan.tick(g,b,s,TICK);assert(ydFeiCover(s,b));
  g.t=s.next;s.plan.tick(g,b,s,TICK);assert(Math.abs(s.fields[1].r-124.2)<.01);
  ydFeiCloud(g,b,s,{x:b.x+130,y:b.y,r:125});assert.equal(s.fields.length,2);
  ydFeiCloud(g,b,s,{x:b.x,y:b.y,r:125});assert.equal(s.fields.length,1);
  assert.equal(s.green.length,1);assert.equal(b.vulnK,1.25);assert(!s.hard)
}
