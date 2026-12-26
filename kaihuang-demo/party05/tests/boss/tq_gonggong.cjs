module.exports=function(g,b,s,assert){
 const k=s.plan,p=g.player;
 assert.equal(s.cols.length,4);assert.equal(k.angle(g,b,s),0);
 Object.assign(p,{x:s.cols[0].x,y:s.cols[0].y});s.cd=0;k.tick(g,b,s,TICK);
 assert.equal(s.ram.pole,s.cols[0]);
 Object.assign(p,s.ram.blue);
 s.ram.held=1.1;s.ram.t=TICK*.5;k.tick(g,b,s,TICK);
 assert.equal(s.count,1);assert(!s.cols[0].alive);assert(s.dir);
 k.tick(g,b,s,TICK);assert(k.angle(g,b,s)!==0);
 assert(!b.def.m7.some(a=>['collapse','tether','lanes'].includes(a.k)));
}
