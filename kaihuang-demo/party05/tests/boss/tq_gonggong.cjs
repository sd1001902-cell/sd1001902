module.exports=function(g,b,s,assert){
 const k=s.plan,p=g.player;
 assert(!/水涡|换边浪/.test(k.notes.concat(k.fault).join()),'普通没有的招不在通用提示里');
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
 // 水涡压在首领脚边时，近战绕到首领另一面，仍在出手距离内。
 const m=g.party.find(u=>CLS[u.cls].auto?.melee&&u.id!==b.target&&!isTank(g,u));
 if(m){
   const a=b.arena;s.ram=s.jump=s.wave=null;s.cd=20;
   Object.assign(b,{x:a.x,y:a.y});Object.assign(m,{x:a.x+b.r+34,y:a.y});
   s.eddy={x:m.x,y:m.y,r:76,warn:1.7,t:5};
   for(let i=0;i<60&&k.duty(g,b,s,m)===1;i++){m.x+=m.mx*5;m.y+=m.my*5}
   assert(dist(m,s.eddy)>s.eddy.r);assert(dist(m,b)-b.r<=m.r+MELEE_R);s.eddy=null
 }
 k.reset(g,b,s);assert(s.hard)
}
