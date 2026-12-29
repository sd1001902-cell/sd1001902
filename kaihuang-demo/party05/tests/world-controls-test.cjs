'use strict';
const sandbox=require('./world-sandbox.cjs');
async function suite(){
 const pause=async()=>{for(let i=0;i<30;i++)await Promise.resolve()};
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 Date.now=()=>1798500000000;Math.random=mkRng(170);
 boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 localStorage.setItem('kh_party05_tut_field','1');
 const ch=newChar('seal','human','warrior','石砚');ch.lv=40;
 for(const s of SLOTS){const id=greenFor(ch.cls,s,tierOf(ch.lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
 eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();await pause();
 const {QL:L,Journey:J,Beast:B,Flight:F}=Ridge;
 const tick=()=>{
   NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;if(!(G.tick%6))slowTick();
   assert(!KH_FAULT.open);
   if(!F.active)assert((G.ridge?Ridge.QGeo:QGeo).free(G.player.x,G.player.y,!!G.ql?.sub),'角色穿入地形');
 };
 const point=b=>{const k=CSSH/LH,x=(b.x+b.w/2)*k,y=(b.y+b.h/2)*k;
   return {clientX:ROT?window.innerWidth-y:x,clientY:ROT?x:y,preventDefault(){}}};
 function nav(api,id,goal){
   api.setup(id);const q=G.ql||G.ridge,p=G.player;
   assert(HUD.basic.h>=34);
   khSetMode(2);api.nav(goal,'测试点',8);
   assert(q.road?.length&&G.auto);for(let i=0;i<240&&q.road;i++)tick();
   assert(!q.road&&G.auto&&dist(goal,p)<15,id+' 自动模式到达');
   assert(Math.hypot(p.x-G.autoOpt.ax,p.y-G.autoOpt.ay)<7);
   api.nav(api.spawn(id));assert(q.road);G.input.mx=.7;tick();
   assert(!q.road&&G.auto&&p.mx>0,id+' 摇杆应打断寻路');
   G.input.mx=0;api.nav(api.spawn(id));assert(q.road);khCycleMode();tick();
   assert(!q.road&&khMode(G)===0,id+' 手动切换应优先');
   khSetMode(1);api.nav(api.spawn(id));api.cancel();assert.equal(khMode(G),1);
 }
 assert(await Journey.warp('marsh'));nav(QL,'bridge',QL.smooth('bridge',320,185));
 assert(await Journey.warp('youshan'));nav(L,'s01',L.smooth('s01',290,234));
 L.state.main=2;const aim=F.targets('s03')[0];L.setup('s03',aim);khSetMode(2);
 for(let i=0;i<8;i++)tick();assert.equal(L.state.main,2,'走到落点不能算飞行');
 assert(F.start());F.touchDown();for(let i=0;i<40&&F.active;i++)tick();
 assert(!F.active&&G.auto&&L.state.main===2,'原地起降不应过关');
 L.setup('s03',L.smooth('s03',352,215));khSetMode(2);
 const from={x:G.player.x,y:G.player.y},t=J.target();assert(dist(t,from)>90&&dist(from,aim)>140);
 assert(F.start()&&F.data.aim.id==='s03');assert(G.auto);khSetMode(0);
 for(let i=0;i<750&&dist(G.player,aim)>8;i++)tick();
 assert(F.active&&dist(G.player,aim)<=8&&dist(G.player,from)>100&&L.state.main===2);
 F.touchDown();for(let i=0;i<40&&F.active;i++)tick();
 assert(!F.active&&L.state.main===3&&khMode(G)===0,'飞行落地或手动模式丢失');
 assert(await Journey.warp('zhuolu'));nav(L,'g01',L.smooth('g01',290,225));
 for(const [m,form] of [[23,'rhino'],[35,'ape']]){
   L.state.main=m;
   // 巨犀破石前先清路。走正式击杀事件，未凑齐要求时不能直接进入化身阶段。
   if(m===23){
     const first=J.target();
     assert.equal(first.key,'m23');assert.equal(first.id,'g04');assert.equal(first.need,16);
     for(let n=0;n<first.need;n++){
       const t=J.target();assert.equal(t.kind,'hunt');assert.equal(t.form,undefined);
       L.setup(t.id,t);
       const e=G.units.find(u=>u.alive&&u.wildPoint&&!u.elite&&u.zoneId===t.id&&!u.wildPoint.road);
       assert(e&&!J.kill(e));
       dealDmg(G,G.player,e,1e7,{phys:1,melee:1,khFrom:'auto'});
       assert(!e.alive);metaEvents();drainEvents(G);G.ev.length=0;
       assert.equal(L.state.hunts.m23,n+1);assert(!J.kill(e));
     }
     assert.equal(J.target().kind,'power');
   }
   const task=J.target();L.setup(task.id,task);khSetMode(0);
   assert.equal(task.form,form);assert(HUD.ctxOn.s.includes('化身'));
   const b=L.detourBtn();assert(b.h>=34&&b.x>=HUD.basic.x+HUD.basic.w+8);
   assert(L.tap(point(b)));assert.equal(J.target().kind,'go');
   assert(!J.power('tiger',task,new Set()));assert.equal(L.state.main,m);
   assert(B.enter(form)&&B.press(1));while(B.busy())tick();
   assert.equal(L.state.main,m+1,'绕行中仍应允许破石');
   assert.equal(L.state.rewards[task.key],1);assert(!J.power(form,task,new Set()));
 }
 for(const form of ['ape','tiger','rhino']){
   L.state.main=40;L.setup('g13',L.smooth('g13',280,209));khSetMode(2);
   const e=G.units.find(u=>u.alive&&u.zoneId==='g13'&&u.mtype==='toujufu'),p=G.player;
   const start={x:p.x,y:p.y};assert(e&&dist(p,e)>260);assert(B.enter(form));
   G.input.target=e.id;tick();assert.equal(p.target,e.id);
   let signature=false;
   for(let i=0;i<900&&e.alive;i++){tick();if(B.busy())signature=true}
   assert(signature&&p.alive&&dist(start,p)>60&&!e.alive,form+' 未追击或没有使用技能');
   L.setup('g01');khSetMode(2);assert(B.enter(form));L.nav(L.smooth('g01',290,225));tick();
   assert(!B.form&&G.auto,'脱战寻路未恢复人形');
   L.setup('g01');khSetMode(0);assert(B.enter(form));const saved={x:G.player.x,y:G.player.y};
   for(let i=0;i<30;i++)tick();assert(!B.busy()&&dist(saved,G.player)<.1,'手动模式不应自动出招');
 }
 console.log('青岚泽/雪山/草原寻路、摇杆与手动优先、真实飞行、双路线切换、三种兽形追击与脱战通过');
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
