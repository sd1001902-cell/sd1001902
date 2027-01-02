module.exports=function(g,b,s,assert){
  g.t=s.next;s.plan.tick(g,b,s,TICK);const w=s.wave,p=g.player;
  // 队伍里有谁跟着当天日期变。只查机制，每段开头全队抬满、去掉盾。
  const full=()=>{for(const u of g.party)if(u.alive){u.hp=u.hpMax;u.shield=0;u.habs=0}};
  assert.equal(w.items.length,3);
  for(const u of g.party){u.x=b.x;u.y=b.y}
  Object.assign(p,{x:w.items[0].x,y:w.items[0].y});
  s.plan.tick(g,b,s,.5);assert.equal(w.eat,1);assert(s.fed[p.id]>g.t);
  assert(w.mine);assert.equal(s.plan.damage(g,b,s,p,b,100),roleOf(p)==='dps'?135:100);
  // 分摊前扑向叼肉的人。电脑主坦接得住就转去扑主坦，漏了那人挨一口。
  g.rnd=()=>.99;g.t=w.share-3;b.bc=null;b.wind=0;rmBuff(b,'taunt');s.plan.tick(g,b,s,TICK);
  assert.equal(s.pounce.id,p.id);assert.equal(b.bc.id,'pounce');assert(!s.pounce.skip);
  const tk=g.tank;Object.assign(tk,{x:b.x+60,y:b.y,stun:0});tk.cds[TANK_TAUNT[tk.cls]]=0;p.hp=p.hpMax;
  g.t=s.pounce.react;s.plan.tick(g,b,s,TICK);s.plan.tick(g,b,s,TICK);
  assert(!s.pounce);assert(!b.bc);assert.equal(p.hp,p.hpMax);assert.equal(hasBuff(b,'taunt').by,tk.id);
  rmBuff(b,'taunt');w.pounced=false;g.rnd=()=>0;g.t=w.share-3;s.plan.tick(g,b,s,TICK);assert(s.pounce.skip);
  g.t=s.pounce.end;s.plan.tick(g,b,s,TICK);assert(!s.pounce);assert(g.ev.some(e=>e.k==='dmg'&&e.n==='扑食'&&e.t===p.id));assert(dist(p,b)<b.r+p.r+9);
  p.hp=p.hpMax;
  g.t=w.share;s.plan.tick(g,b,s,TICK);
  assert.equal(w.parties.length,2);assert(!w.parties.some(q=>q.group.includes(p)));
  const q=w.parties[0];
  for(const h of w.parties)for(const u of h.group)Object.assign(u,{x:h.home.x,y:h.home.y});
  Object.assign(p,{x:q.home.x,y:q.home.y});g.t=w.end;full();
  const dmg=ydMeatHits(g,b,s,w).find(h=>h[0]===p);assert(dmg);assert.equal(dmg[1],khFeast(g).share/q.group.length);
  assert(s.hard===false,'吃过又闯进分摊圈');s.hard=true;
  s.plan.tick(g,b,s,TICK);
  assert(!s.wave);
  // 英雄每轮分摊做齐了也追来一只狡，到点没杀掉全团掉血。普通没有。
  if(g.heroic){
    assert.equal(s.chase.team.length,1);assert.equal(s.chase.end,g.t+khFeast(g).hunt);assert(!s.front.short);
    assert(khFeast(g).catch>1.5*KH_FEAST.normal.catch&&khFeast(g).gather<KH_FEAST.normal.gather);
    kill(g,s.chase.team[0],p);ydMeatCheck(g,b,s);assert.equal(s.front.killed,1)
  }
  assert(!s.chase);full();b.hp=b.hpMax*.48;s.plan.tick(g,b,s,TICK);
  assert.equal(s.wave.items.length,6);assert.equal(s.plan.damage(g,b,s,p,b,100),0);
  full();g.t=s.wave.share;s.plan.tick(g,b,s,TICK);assert(s.wave.parties.length);full()

  if(g.heroic){
    // 漏一次只影响分摊。连续漏掉才会反噬本人，回到圈内立即清零。
    const others=g.party.filter(u=>u!==p&&u.alive),mark=others[0];
    s.fed={};s.miss={};
    for(const u of others){u.x=mark.x;u.y=mark.y;u.hp=u.hpMax}
    p.hp=p.hpMax;p.x=mark.x+180;p.y=mark.y;
    const share=()=>ydMeatEnd(g,b,s,{parties:[{mark,group:[...others,p],need:others.length+1}]});
    share();assert.equal(s.miss[p.id],1);assert.equal(p.hp,p.hpMax);
    full();share();assert.equal(s.miss[p.id],2);assert(p.hp<p.hpMax);
    p.x=mark.x;p.hp=p.hpMax;share();assert.equal(s.miss[p.id],0)
  }
}
