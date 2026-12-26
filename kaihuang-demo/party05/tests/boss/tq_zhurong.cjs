module.exports=function(g,b,s,assert){
 s.core=0;s.plan.tick(g,b,s,TICK);
 assert.equal(g.m7.cores.length,3);assert.equal(s.forges.length,3);
 const a=b.arena,ang=tqPlanKit.angle;
 // 至少一颗熔核在所选砧台的背面，离另外两座也隔着半个扇面以上。
 const mine=g.m7.cores[0].forge,far=g.m7.cores.find(c=>!c.forge);
 assert(Math.abs(angDiff(ang(a,mine),ang(a,far)))>PI/2);
 assert(s.forges.every(f=>Math.abs(angDiff(ang(a,f),ang(a,far)))>.75));
 const q=s.forges[0];
 q.hot=1;
 s.next={flame:{x:a.x,y:a.y,s:b.id,a:tqPlanKit.angle(a,q),r:a.r,half:.5,t:0}};
 s.plan.tick(g,b,s,TICK);assert(q.ready>11);assert.equal(q.cd>29,true);
 const hp=b.hp;Object.assign(g.player,{x:q.x,y:q.y});
 for(let i=0;i<16;i++)s.plan.tick(g,b,s,TICK);
 assert(b.hp<hp);assert.equal(s.used,1);
 for(const item of s.forges.slice(1)){
   item.hot=1;
   s.next={flame:{x:a.x,y:a.y,s:b.id,a:tqPlanKit.angle(a,item),r:a.r,half:.5,t:0}};
   s.plan.tick(g,b,s,TICK);
   assert(item.ready>11);
   Object.assign(g.player,{x:item.x,y:item.y});
   for(let i=0;i<16;i++)s.plan.tick(g,b,s,TICK)
 }
 // 真人站在砧台边才算自己选的，三次还不够。
 assert(!s.hard);
 const f=s.forges[0];
 const fire=()=>{f.cd=f.ready=f.hot=0;const core=tqPlanKit.pt(a,ang(a,f),a.r*.5);g.m7.cores.push({...core,s:b.id,t:9,dur:20,r:40,a:{pct:0,enr:0}});
   s.next={flame:{x:a.x,y:a.y,s:b.id,a:ang(a,f),r:a.r,half:.5,t:0}};s.plan.tick(g,b,s,TICK);g.m7.cores.pop()};
 const n=s.dual,was=b.target;b.target=g.party.find(u=>u!==g.player).id;
 Object.assign(g.player,tqPlanKit.pt(a,ang(a,f)+PI,200));s.pick=null;fire();assert.equal(s.dual,n,'没站砧台不算');
 Object.assign(g.player,{x:f.x,y:f.y});fire();assert.equal(s.dual,n+1);
 // 离开躲火八秒内仍算选了这座，过了就不算。
 Object.assign(g.player,tqPlanKit.pt(a,ang(a,f)+PI,200));g.t+=3;fire();assert.equal(s.dual,n+2);g.t+=6;fire();assert.equal(s.dual,n+2);
 Object.assign(g.player,{x:f.x,y:f.y});while(s.dual<5)fire();assert(s.hard);b.target=was;
 g.m7.cores.length=2;
 // 踩盾和鼎的本人连续承受两次烫手，护盾已被消耗，其余队友保留完整盾。
 assert(g.party.filter(u=>u!==g.player&&u.alive).every(u=>u.shield>=u.hpMax*.15));
 assert.equal(g.m7.cores.length,2);
 // 真人当主坦时，打断交给队友。
 b.target=g.player.id;g.intr={eid:b.id,who:'player',at:.4,done:0};s.plan.tick(g,b,s,TICK);assert.equal(g.intr.who,'bots');g.intr=null;b.target=was;
 b.bc=null;b.stun=-.02;s.cd=0;s.plan.tick(g,b,s,TICK);assert(s.next?.flame)
}
