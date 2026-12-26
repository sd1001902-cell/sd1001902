module.exports=function(g,b,s,assert){
 const p=g.player,q=s.posts.find(v=>v.id==="spear");
 assert.equal(s.posts.length,g.heroic?4:3);
 s.cd=0;s.plan.tick(g,b,s,TICK);
 const f=s.fog;assert.equal(f.by,p);
 for(const u of [p,f])Object.assign(u,{x:q.x,y:q.y});
 f.held=0;f.pulse=10;
 for(let i=0;i<125;i++)s.plan.tick(g,b,s,TICK);
 assert(s.taken.has('spear'));assert(s.posture!==q);
 assert.equal(s.plan.damage(g,b,s,p,b,100),102);
 f.away=3;p.x=q.x+300;s.plan.tick(g,b,s,TICK);assert(f.by!==p);
 Object.assign(p,{x:f.x,y:f.y});f.back=1;s.plan.tick(g,b,s,TICK);assert.equal(f.by,p);
 const axe=s.posts.find(v=>v.id==="axe");
 for(const u of [p,f])Object.assign(u,{x:axe.x,y:axe.y});
 for(let i=0;i<125;i++)s.plan.tick(g,b,s,TICK);
 assert(s.taken.has('axe')&&s.hard);
 assert.equal(s.plan.damage(g,b,s,b,p,100),94);
 assert.equal(s.plan.damage(g,b,s,p,b,100),104);
 s.taken.add('yue');assert.equal(s.plan.damage(g,b,s,p,b,100),106);
 b.hp=b.hpMax*.25;assert(Math.abs(s.plan.damage(g,b,s,p,b,100)-118.72)<.001)
}
