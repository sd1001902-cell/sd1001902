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
 for(const i of [2,1,3]){
   const pole=s.cols[i];
   s.jump.t=0;k.tick(g,b,s,TICK);
   Object.assign(p,{x:pole.x,y:pole.y});
   s.cd=0;k.tick(g,b,s,TICK);assert.equal(s.ram.pole,pole);
   for(let j=0;j<33;j++){
     Object.assign(p,s.ram.blue);
     k.tick(g,b,s,TICK)
   }
   assert.equal(s.ram.release,true);
   s.ram.t=.005;k.tick(g,b,s,TICK);
   if(i===2)assert(!s.dir,'对角恢复水平')
 }
 assert.equal(s.count,4);assert.equal(s.blocked,0);
 k.reset(g,b,s);assert(s.hard)
}
