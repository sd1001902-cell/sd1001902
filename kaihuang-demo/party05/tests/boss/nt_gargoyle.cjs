module.exports=function(g,b,s,assert){
  const n=g.night,q=g.byId[n.twin],o=s.plan;
  b.face=0;
  for(const [angle,key] of [[PI,'wing'],[0,'horn'],[PI/2,'leg']]){
    q.x=b.x+dcos(angle)*230;q.y=b.y+dsin(angle)*230;
    o.begin(g,b,n,false);const j=n.cast;
    assert.equal(j.part,key);assert.equal(j.stone,b.id);
    bridgeFinish(g,b,n,j,true,'撞碎');assert(n.broken[key]);
  }
  assert.equal(n.debris.length,3);assert.equal(n.claw,Infinity);assert.equal(n.rock,Infinity);
  assert.equal(o.speed(g,b,s,b),.7);assert.equal(o.speed(g,b,s,g.player),1)
};
