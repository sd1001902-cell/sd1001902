module.exports=function(g,b,s,assert){
  const n=g.night,p=g.player,o=s.plan.area;
  g.t=n.next;o.tick(g,b,n,TICK);
  assert(n.cast.wave);g.t=n.cast.wave.end;o.tick(g,b,n,TICK);
  if(g.crown){
    assert(!n.chase);
    assert.equal(g.rideQuest.phase,'run');
    assert.equal(g.rideQuest.b,b.id);
    assert(g.rideQuest.form[p.id]&&b.ntHorse);
    assert.equal(g.seal.court,null);
    return;
  }
  assert.equal(n.chase.hp,100);assert.equal(khRideSpeed(g,p),1.7);assert(khOrSkate(g,p,'m_bolt'));
  const q=n.chase;q.go=g.t;q.icd=g.t;q.d=0;
  for(const u of g.party)if(u!==p){u.x=b.arena.x;u.y=b.arena.y-200}
  for(let i=0;i<17;i++){
    g.t+=TICK;p.x=b.arena.x-160+q.d+120;p.y=b.arena.y+200;
    o.tick(g,b,n,TICK)
  }
  assert.equal(q.intercepts,1);assert.equal(q.mine,1);assert(q.hp<87);assert(q.icd-g.t>2.5&&q.icd-g.t<3.21);
  // 坦克见真人已在马头前就不抢。近战输出贴着马才有加速。
  const w={alive:true,cls:'warrior',flags:{khBranch:2},x:b.x+60,y:b.y};
  if(roleOf(w)==='dps'){assert.equal(s.plan.haste(g,b,s,w),1.45);w.x=b.x+300;assert.equal(s.plan.haste(g,b,s,w),1)}
  assert.equal(s.plan.haste(g,b,s,p),1);
  q.intercepts=3;q.hp=0;o.tick(g,b,n,TICK);
  assert(s.triple);assert(n.head);assert.equal(n.chase,null);assert.equal(khRideSpeed(g,p),1)
};
