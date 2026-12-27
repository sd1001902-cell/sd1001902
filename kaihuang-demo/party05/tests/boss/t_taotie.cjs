module.exports=function(g,b,s,assert){
  assert.equal(s.echo.length,4);assert(s.hard);
  b.bc=null;g.t=s.next;s.plan.tick(g,b,s,TICK);assert(s.go);assert.equal(s.go.crew.length,2);
  const p=g.player;for(const u of g.party){u.x=b.x+270;u.y=b.y+270}
  p.x=s.go.x;p.y=s.go.y;g.t=s.go.until;s.plan.tick(g,b,s,TICK);
  const c=s.belly;assert(p.belly);assert(c.mob.alive);
  // 英雄胃结要三个人一起打，普通两个人就够。
  const knot=c.mob.hpMax/b.hpMax;assert(g.heroic?knot>.012&&knot<.03:knot>.004&&knot<.012,'胃结占首领生命 '+knot);
  p.x+=990;clampMap(g,p);assert(dist(p,c)<151);assert.equal(s.plan.damage(g,b,s,p,b,90,{}),0);
  assert.equal(s.plan.heal(g,b,s,g.tank,p,90),0);assert.equal(s.plan.damage(g,b,s,p,c.mob,90,{}),90);
  assert(!regionAt(g.map,c.x,c.y),'肚子不能落在任何分区里');
  c.mob.alive=false;g.r3.hunger={n:12};ydTaoInside(g,b,s);
  assert(!p.belly);assert.equal(g.r3.hunger.n,0);assert.equal(b.vulnK,1.4);assert.equal(b.stun,5);
  assert(s.hard);assert(Math.abs(s.plan.damage(g,b,s,p,b,100,{})-115)<1e-6);assert.equal(s.plan.damage(g,b,s,g.tank,b,100,{}),100);
  s.full={};assert.equal(s.plan.damage(g,b,s,p,b,100,{}),100);
  g.r3.hunger=null;b.stun=0;b.bc=null;b.hp=.68*b.hpMax;s.plan.tick(g,b,s,TICK);assert.equal(s.phase,2);
  g.t=s.echoAt;s.plan.tick(g,b,s,TICK);assert.equal(s.idx,1);assert(liveP(g).some(p=>hasBuff(p,'dot')?.fei===b.id));
  b.hp=.31*b.hpMax;s.plan.tick(g,b,s,TICK);assert.equal(s.phase,3);
  g.t=s.next;s.plan.tick(g,b,s,TICK);assert(s.go);for(const u of g.party){u.x=b.x+260;u.y=b.y+210}
  const old=g.tank;ydTaoEnter(g,b,s);assert(old.belly);assert.notEqual(old.id,g.tank.id);s.plan.reset(g,b,s);assert(!old.belly);

  // 英雄回放 i7：外场九人阵亡，最后一人被吞，饕餮不应回满血脱战。
  const party=g.party,units=g.units,hp=b.hp,last=party.find(u=>u!==p&&roleOf(u)==='dps');
  for(const u of party)if(u!==p&&u!==last)kill(g,u,b);
  b.bc=null;b.stun=0;b.khPull=0;rmBuff(b,'taunt');
  last.x=b.x+25;last.y=b.y;
  s.go={x:p.x,y:p.y};ydTaoEnter(g,b,s);
  const solo=s.belly;assert(solo&&p.belly===solo);
  b.target=p.id;addBuff(b,'taunt',3,{by:p.id});b.lock=b.autoT=3;
  mobAI(g,b,TICK);assert.equal(b.target,last.id,'外场不能追着腹内嘲讽跑');
  last.buffs.length=last.shield=0;last.hp=1;last.sec=null;
  if(g.heroic){
    const a=b.def.abil.find(a=>a.k==='hunger'),insideHP=p.hp;
    g.r3.hunger={a,acc:a.gap,n:0,s:b.id};mech3Tick(g,TICK);
    assert.equal(p.hp,insideHP,'腹内不吃饥饿');
  }else{
    b.swing={t:0,tid:last.id};mobAI(g,b,TICK);
  }
  assert(!last.alive&&p.alive&&g.state==='play','外场最后一人死亡不能误判团灭');
  b.mx=1;b.target=p.id;
  for(let i=0;i<3;i++)mobAI(g,b,TICK);
  assert(b.combat&&!b.reset&&g.bp===s,'腹内还有活人时首领不能脱战');
  assert(g.party===party&&g.units===units&&p.belly===solo);
  assert.equal(b.hp,hp);assert.equal(b.target,0);assert.equal(b.mx,0);
  g.t=solo.end;p.hp=p.hpMax;
  bpTick(g,TICK);mobAI(g,b,TICK);
  assert(!s.belly&&!p.belly&&!solo.mob.alive&&p.alive);
  assert.equal(b.target,p.id);assert(b.hp>hp&&b.hp<b.hpMax);
  assert.equal(g.state,'play');
}
