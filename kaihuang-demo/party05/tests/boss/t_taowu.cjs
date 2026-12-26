module.exports=function(g,b,s,assert){
  g.t=s.next;s.plan.tick(g,b,s);
  assert(!b.abil.some(a=>a.a.k==='quake3'));assert.equal(s.posts.length,4);
  Object.assign(b,ydPolar(b.arena,ydBearing(s.post,b.arena),170));
  ydLockTight(g,b,s);assert(s.link?.alive);assert.equal(s.link.hpMax,Math.round(b.hpMax*.008));
  g.r3.spread={};ydLockTight(g,b,s);assert(!s.link);
  g.r3.spread=null;ydLockTight(g,b,s);s.link.alive=false;ydLockTight(g,b,s);
  assert.equal(s.next,g.t+8);assert.equal(b.stun,6);assert.equal(b.vulnK,1.8,'抢在队友前面断掉，易伤更高');
  assert.equal(b.abil.find(a=>a.a.k==='cone').a.range,215)

  // 拖到队友跟手的血线再断，只有原来的易伤。挣断全团掉两成半，狠打法作废。
  const again=hp=>{
    b.hp=b.hpMax*hp;b.stun=0;g.t=s.next;s.plan.tick(g,b,s);
    Object.assign(b,ydPolar(b.arena,ydBearing(s.post,b.arena),170));ydLockTight(g,b,s);
  };
  const p=g.player;
  again(.62);p.target=s.link.id;s.plan.damage(g,b,s,p,s.link,1);assert(s.post.mine);
  s.link.alive=false;ydLockTight(g,b,s);assert.equal(b.vulnK,1.5);assert(s.miss,'第一根不是真人打的');
  again(.5);for(const u of g.party){u.hp=u.hpMax;u.shield=0}
  const seen=[],hit=g.ev.length;b.hp=b.hpMax*.39;s.plan.tick(g,b,s);assert.equal(s.times.length,3);
  for(const e of g.ev.slice(hit))if(e.k==='dmg'&&e.n==='挣断')seen.push(e.t);
  assert(seen.length);assert(!s.hard);
  for(const u of g.party)u.hp=u.hpMax;b.hp=b.hpMax;

  if(g.heroic){
    const mark=()=>{
      g.r3.spread={s:b.id,t:TICK};
      s.plan.tick(g,b,s);
      g.r3.spread=null;
    };
    p.shield=p.hpMax*3;      // 只看累计次数，别让人先倒下
    mark();assert.equal(s.scars[p.id],1);
    p.hp=p.hpMax;
    mark();assert.equal(s.scars[p.id],2);
    // 成功离开一轮，解除累计的锁印。
    p.hp=p.hpMax;
    g.r3.spread={s:b.id,t:TICK,scar:{[p.id]:{x:p.x-120,y:p.y}}};
    s.plan.tick(g,b,s);assert.equal(s.scars[p.id],0);
    g.r3.spread=null;
  }
}
