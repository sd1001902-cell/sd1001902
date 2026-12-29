module.exports=function(g,b,s,assert){
  assert.deepEqual(b.abil.map(a=>a.a.k),['cone']);
  b.hp=b.hpMax*.3;b.bc=null;g.t=s.start+14;s.plan.tick(g,b,s,TICK);
  const d=s.drum;
  assert.equal(d.seq.length,g.heroic?5:4);
  assert.equal(d.seq.filter(q=>q===0).length,1);
  assert(d.rev);assert.equal(d.q,d.seq[d.seq.length-1]);
  for(const q of [...d.seq].reverse()){
    assert.equal(q,d.q);
    for(const u of g.party)Object.assign(u,ydPolar(d,q*PI/2,85));
    g.t=d.at;ydDrumTick(g,b,s)
  }
  assert(!s.drum);assert.equal(b.vulnK,g.heroic?1.25:1.35);for(const u of g.party)if(u.alive)assert.equal(s.rhythm[u.id],g.t+8);
  assert.equal(s.plan.heal(g,b,s,g.player,g.tank,100),100*(g.heroic?1.15:1.10));
  for(let k=1;k<=2;k++){
    const u=g.tank;
    s.drum={x:b.x,y:b.y,q:1,beat:0,total:1,miss:3,bad:{},at:g.t,seq:[1]};
    for(const p of g.party)Object.assign(p,ydPolar(b,PI/2,85));
    ydDrumTick(g,b,s);
    assert(s.anger);assert.equal(s.streak,k);
    assert.equal(s.plan.damage(g,b,s,b,u,100),100*(1+.08*(g.heroic?k:1)))
  }
  // 十人里只漏一成半以内，鼓照样破。队友踩错不碰真人的狠打法，连错也不再加重。
  const mate=g.party.find(u=>u!==g.player&&!isTank(g,u)),p=g.player;s.hard=true;
  const lost=(who,again)=>{
    s.offbeat=again?{[who.id]:1}:{};for(const u of g.party){u.hp=u.hpMax;u.shield=0;Object.assign(u,ydPolar(b,PI/2,85))}
    Object.assign(who,ydPolar(b,-PI/2,85));
    s.drum={x:b.x,y:b.y,q:1,beat:0,total:0,miss:0,bad:again?{[who.id]:1}:{},at:g.t,seq:[1]};ydDrumTick(g,b,s);
    return who.hpMax-who.hp
  };
  const one=lost(mate,false);assert(one>0);assert(!s.anger);assert.equal(b.stun,6);assert.equal(s.rhythm[mate.id],undefined);assert.equal(s.plan.heal(g,b,s,mate,p,100),100);
  assert(lost(mate,true)<one*1.4);assert(s.hard);
  lost(p,true);assert(!s.hard)
}
