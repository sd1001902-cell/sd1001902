module.exports=function(g,b,s,assert){
 const plan=s.plan;
 s.cd=0;plan.tick(g,b,s,TICK);
 assert(s.ram&&!s.ram.locked);assert.equal(s.ram.mark,m7Far(g,b,{}).id);
 s.ram.t=.71;plan.tick(g,b,s,TICK);assert(s.ram.locked);
 const a=s.ram.a,p=g.byId[s.ram.mark];p.x+=82;
 plan.tick(g,b,s,TICK);assert.equal(s.ram.a,a);
 assert(!b.def.m7.some(a=>a.k==='lanes'||a.k==='gore'));
}
