module.exports=function(g,b,s,assert){
 assert.equal(s.heads.length,3);assert(s.heads.some(h=>h.bite));
 s.cd=0;s.plan.tick(g,b,s,TICK);
 const h=s.song.lead,hp=b.hp;
 // 领唱前四秒留给真人，之后队友补上。
 const ally=g.party.find(u=>u!==g.player&&u.alive&&!isTank(g,u)&&roleOf(u)==='dps');
 assert.notEqual(s.plan.target(g,b,s,ally,b),h);
 if(roleOf(g.player)==='dps')assert.equal(s.plan.target(g,b,s,g.player,b),h);
 s.song.t=3.9;assert.equal(s.plan.target(g,b,s,ally,b),h);
 // 蛇头死时，身上的持续伤害流回本体。
 b.buffs=b.buffs.filter(q=>q.id!=='poison');h.buffs.push({id:'poison',by:ally.id,t:9,dps:50,acc:0});
 s.plan.tick(g,b,s,TICK);h.buffs.length=0;
 h.alive=false;h.hp=0;s.plan.tick(g,b,s,TICK);
 assert.equal(s.necks.length,1);assert(b.buffs.some(q=>q.id==='poison'&&q.by===ally.id));
 assert.equal(b.hp,hp-Math.round(.02*b.hpMax),'三个头时一刀百分之二');
 s.necks[0].t=0;s.plan.tick(g,b,s,TICK);
 assert.equal(s.heads.length,4);
 for(let i=0;i<2;i++){
   s.heads[0].alive=false;s.plan.tick(g,b,s,TICK);
   s.necks[0].t=0;s.plan.tick(g,b,s,TICK)
 }
 assert.equal(s.heads.length,6);
 for(const u of s.heads)u.alive=false;
 s.plan.tick(g,b,s,TICK);
 assert(s.hard);assert.equal(b.stun,12);assert.equal(b.vulnK,1.3);
 // 一个头都没有时打本体不算表态；齐啸前补到三个头。
 s.focus=b.id;s.choice=0;s.since=g.t-9;s.plan.tick(g,b,s,TICK);assert.equal(s.since,g.t);s.focus=0;
 s.song=null;s.cd=0;s.plan.tick(g,b,s,TICK);assert(s.heads.length>=3);assert(s.heads.includes(s.song.lead));
 // 四分之一血以下全队转火本体，只有领唱还要补断。
 s.song=null;b.hp=Math.round(b.hpMax*.24);assert.equal(s.plan.target(g,b,s,ally,b),b)
}
