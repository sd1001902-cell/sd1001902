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
 const {QL:L,Beast:B,Flight:F}=Ridge;
 const tick=()=>{
   NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;if(!(G.tick%6))slowTick();
   assert(!KH_FAULT.open);
   if(!F.active)assert((G.ridge?Ridge.QGeo:QGeo).free(G.player.x,G.player.y,!!G.ql?.sub),'角色穿入地形');
 };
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
 // 飞行是可去可不去的玩法：原地起降不挪地方，飞过去能落在瞄准点，途中切成手动落地后还是手动。
 const aim=F.targets('s03')[0];L.setup('s03',aim);khSetMode(2);
 const posts=()=>JSON.stringify(KhPosts.state('youshan',ch));for(let i=0;i<8;i++)tick();
 const before=posts();
 assert(!F.start()&&!F.active,'不在起飞台也能起飞');
 L.setup('s16',Ridge.QXY('s16',...F.pads.s16));khSetMode(2);const spot={x:G.player.x,y:G.player.y};
 assert(F.start());assert(F.active);F.touchDown();for(let i=0;i<40&&F.active;i++)tick();
 assert(!F.active&&G.auto&&dist(G.player,spot)<60,'原地起降后不在原处或丢了自动');
 L.setup('s03',Ridge.QXY('s03',...F.pads.s03));khSetMode(2);
 const from={x:G.player.x,y:G.player.y};assert(dist(from,aim)>140);
 assert(F.start()&&F.data.auto&&F.data.aim.id===aim.id);assert(G.auto);khSetMode(0);
 for(let i=0;i<750&&dist(G.player,aim)>8;i++)tick();
 assert(F.active&&dist(G.player,aim)<=8&&dist(G.player,from)>100);
 F.touchDown();for(let i=0;i<40&&F.active;i++)tick();
 assert(!F.active&&G.ridge.id===aim.id&&khMode(G)===0,'飞行落地或手动模式丢失');
 assert.equal(posts(),before,'飞一趟不该动据点任务');
 assert(await Journey.warp('zhuolu'));nav(L,'g01',L.smooth('g01',290,225));
 for(const form of ['ape','tiger','rhino']){
   L.setup('g13',L.smooth('g13',280,209));khSetMode(2);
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
 console.log('青岚泽/雪山/草原寻路、摇杆与手动优先、真实飞行、三种兽形追击与脱战通过');
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
