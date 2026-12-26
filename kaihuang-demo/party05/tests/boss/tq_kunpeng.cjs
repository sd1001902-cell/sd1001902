module.exports=function(g,b,s,assert){
 const a=b.arena,p=g.player,k=s.plan,pt=tqPlanKit.pt;
 for(const u of g.party)Object.assign(u,pt(a,0,221));
 s.cd=0;k.tick(g,b,s,TICK);
 assert.equal(b.m7k,.5);assert.equal(s.dive.q.i,0);
 if(g.heroic)g.m7.sea.push(s.ice[1],s.ice[3]);
 s.dive.t=3;k.tick(g,b,s,TICK);assert(s.dive.locked);
 if(g.heroic)assert.equal(g.m7.sea.length,1,'即使两侧缺冰，也有一边能乘浪');
 for(const u of g.party)Object.assign(u,pt(a,PI/4+.22,221));
 s.dive.t=.005;k.tick(g,b,s,TICK);
 assert.equal(s.waves,1);assert.equal(g.m7.sea.length,g.heroic?2:1);
 assert.equal(k.damage(g,b,s,p,b,100),125);
 b.hp=b.hpMax*.45;s.linkCd=0;k.tick(g,b,s,TICK);
 assert(s.flying);assert.equal(g.m7.sea.length,0);assert.equal(s.chain.pairs.length,g.heroic?3:2);
 const saved=s.hard;k.reset(g,b,s,true);assert(!g.m7.kunEcho);
 s.hard=saved;s.waves=s.leaps=3;k.reset(g,b,s,true);assert.equal(g.m7.kunEcho,1);
 // 自动推出海面并不等于脱离碎冰。检查旧移动层实际给出的岸线位置和走回冰心后的清除。
 g.t+=25;b.hp=b.hpMax*.8;
 s.cd=12;s.flying=false;s.chain=null;s.dive={q:s.ice[0],t:.005,locked:true,dir:0};
 for(const u of g.party)Object.assign(u,pt(a,PI/2,205));
 Object.assign(p,pt(a,0,200));p.shield=p.hpMax*2;
 k.tick(g,b,s,TICK);assert(s.drift[p.id]);assert.equal(s.frost[p.id].n,1);
 m7Moves(g,TICK);assert(!m7InSea(g.m7,p.x,p.y,0));
 k.tick(g,b,s,TICK);assert(s.drift[p.id]);
 assert.equal(k.duty(g,b,s,p),1);
 Object.assign(p,pt(a,0,65));k.tick(g,b,s,TICK);assert(!s.drift[p.id]);
 // 首领搁浅时，站位点落在海里的远程就地站住，不顶着岸边走。
 const u=g.party.find(u=>!CLS[u.cls].auto?.melee&&roleOf(u)==='dps');
 if(u){
   s.beach={t:9,q:s.ice[0]};s.dive=s.chain=s.shake=null;g.zones.length=0;Object.assign(b,pt(a,0,102));
   g.m7.sea=[s.ice[0]];Object.assign(u,pt(a,PI/4+.12,300));b.face=PI;u.mx=u.my=0;
   for(let i=0;i<150&&k.duty(g,b,s,u)===1;i++){u.x+=u.mx*5;u.y+=u.my*5;assert(!m7InSea(g.m7,u.x,u.y,0));u.mx=u.my=0}
   assert.equal(k.duty(g,b,s,u),2);assert(!u.mx&&!u.my);assert(dist(u,b)-b.r<CLS[u.cls].rng)
 }
}
