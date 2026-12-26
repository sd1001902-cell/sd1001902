module.exports=function(g,b,s,assert){
  g.t=s.next;s.plan.tick(g,b,s,TICK);const w=s.wave,p=g.player;
  assert.equal(w.items.length,3);
  for(const u of g.party){u.x=b.x;u.y=b.y}
  Object.assign(p,{x:w.items[0].x,y:w.items[0].y});
  s.plan.tick(g,b,s,.5);assert.equal(w.eat,1);assert(s.fed[p.id]>g.t);
  g.t=w.share;s.plan.tick(g,b,s,TICK);
  assert.equal(w.parties.length,2);assert(!w.parties.some(q=>q.group.includes(p)));
  const q=w.parties[0];
  for(const h of w.parties)for(const u of h.group)Object.assign(u,{x:h.home.x,y:h.home.y});
  Object.assign(p,{x:q.home.x,y:q.home.y});g.t=w.end;
  const dmg=ydMeatHits(g,b,s,w).find(h=>h[0]===p);assert(dmg);assert.equal(dmg[1],1.6/q.group.length);
  s.plan.tick(g,b,s,TICK);
  assert(!s.wave);b.hp=b.hpMax*.48;s.plan.tick(g,b,s,TICK);
  assert.equal(s.wave.items.length,6);assert.equal(s.plan.damage(g,b,s,p,b,100),0);
  g.t=s.wave.share;s.plan.tick(g,b,s,TICK);assert(s.wave.parties.length)

  if(g.heroic){
    // 漏一次只影响分摊。连续漏掉才会反噬本人，回到圈内立即清零。
    const others=g.party.filter(u=>u!==p&&u.alive),mark=others[0];
    s.fed={};s.miss={};
    for(const u of others){u.x=mark.x;u.y=mark.y;u.hp=u.hpMax}
    p.hp=p.hpMax;p.x=mark.x+180;p.y=mark.y;
    const share=()=>ydMeatEnd(g,b,s,{parties:[{mark,group:[...others,p],need:others.length+1}]});
    share();assert.equal(s.miss[p.id],1);assert.equal(p.hp,p.hpMax);
    share();assert.equal(s.miss[p.id],2);assert(p.hp<p.hpMax);
    p.x=mark.x;p.hp=p.hpMax;share();assert.equal(s.miss[p.id],0)
  }
}
