'use strict';
// 正式入口流波驻军分层、重整和自由选路。构造边界，不作为周测成绩。
require('./world-sandbox.cjs')(function sea(){
 let seed=711;
 Date.now=()=>Date.UTC(2027,0,6,5);
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 loadGame();LW=CSSW=880;LH=CSSH=420;SND_ON=false;
 const ch=newChar('star','zhong','mage','潮色');
 ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);assert(addChar(ch));socWorld();
 const tune=twTuneMob,guard=twGuardIndex,intr=tryIntr;
 const place=(g,e)=>g.party.forEach((u,i)=>{u.px=u.x=e.x+i*4;u.py=u.y=e.y+45});
 function start(lv,auto){
   const g=G=newDungeon(charStats(ch),'liubo',911,{auto,ks:{lv}});
   g.bar=ch.bar;hudLayout();afterStage();hudMeta();
   assert.equal(g.ks.lv,lv);assert.equal(g.ks.limit,720);
   if(!auto)khSetMode(0);
   const q=g.tw,map=khAtlas(g);
   assert.equal(groups.length,21);assert.equal(groups.filter(s=>s.patrol).length,6);
   const bosses=[7,12,15].map(z=>q.packs[q.bossGroups[z]][0]);
   assert(map.canPull(g,bosses[0])&&map.canPull(g,bosses[1])&&!map.canPull(g,bosses[2]));
   for(const b of bosses)assert(!b.twGuard);
   for(const [i,a] of q.packs.entries())for(const [j,e] of a.entries()){
     const [,x,y]=groups[i],pos=plane(e),pt=[x+(j-(a.length-1)/2)*62,y+(a.length===1?0:j%2?21:-16)];
     assert(Math.hypot(pt[0]-pos[0],pt[1]-pos[1])<.05,'出生不可依赖挤出 '+[lv,i,j]);
     if(e.xgPath)assert(twFree(g,...plane(e.xgPath[0]),...plane(e.xgPath[1])),'巡游不可穿礁 '+[lv,i,j]);
   }
   for(const [i,r] of rooms.entries()){
     twPlaceParty(g,i);
     for(const u of g.party)for(const e of q.packs.flat()){
       const [a,b]=e.xgPath||[e,e],dx=b.x-a.x,dy=b.y-a.y;
       const k=clamp(((u.x-a.x)*dx+(u.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
       const near=Math.hypot(u.x-a.x-dx*k,u.y-a.y-dy*k);
       assert(near>155,'重整点不可接战 '+[lv,r.name,e.twIdx,near]);
     }
   }
   const alive=q.packs.flat();
   assert.equal(alive.filter(e=>e.twGuard).length,lv<5?0:lv<10?3:10);
   assert.equal(groups.filter(s=>s.patrol&&s[3]===1900).length,lv<10?0:3);
   assert.equal(groups.reduce((n,s)=>n+s[3],0),lv<10?36000:29700);
   if(lv>=10){
     for(const [i,s] of groups.slice(0,18).entries()){
       assert.equal(!!s.gold,!!s.patrol&&s[3]===1900);
       assert.equal(q.packs[i].length,lv<15||s.patrol?4:5);
       if(s.guard!=null)assert(['lb_gui','lb_ge'].includes(q.packs[i][s.guard].mob));
     }
     assert.equal(groups[10][3],1600);
     assert.equal(q.packs[10].filter(e=>e.mob==='lb_gui').length,lv>=15?3:1);
     assert.equal([3,1,5,8,2,11].reduce((sum,i)=>sum+groups[i][3],0),KS_NEED);
   }
   if(lv===20){
     assert.deepEqual(bosses.map(b=>b.hpMax),[2780331,2476233,4083612]);
     const p=g.player;
     if(auto){
       // 同组怒号只触发一次，不能取消预警或延缓另一组正在读的技能。
       const team=q.packs[5],lead=team.find(e=>e.twGuard),other=q.packs[4][1];
       place(g,lead);engage(g,lead,p);assert(team.every(e=>e.combat));
       const timing=lead.twGuard.wait;
       lead.twGuard.wait=0;twGuardTick(g,TICK);assert(lead.bc?.twGuard);
       const arm=team.find(e=>e.mob==='lb_ran').abil[0],out=other.abil[0];
       arm.t=out.t=team[0].autoT=.3;
       const swing=team[0].swing={t:.1,tid:p.id};
       assert(tryIntr(g,p,lead));assert.equal(lead.ksSoftUntil,g.t+5);
       assert.equal(team[0].swing,swing);assert.equal(team[0].autoT,1.5);
       assert.equal(arm.t,3);assert.equal(out.t,.3);
       arm.t=.3;assert(!tryIntr(g,p,lead));assert.equal(arm.t,.3);
       // 整队离开原地后，旧易伤与读条都不得带到下一次接敌。
       place(g,bosses[1]);twTick(g,1.5);
       assert.equal(lead.twGuard.wait,timing);assert(!lead.ksSoftUntil&&lead.reset);
       const pack=q.packs[1],head=pack.find(e=>e.twGuard);place(g,head);engage(g,head,p);
       kill(g,head,p);twTick(g,TICK);assert.equal(g.ks.sup,0);
       khRegroup();assert(!q.packs[1].some(e=>e.twGuard));assert.equal(q.packs[1].length,3);
       for(const e of q.packs[1])kill(g,e,p);
       twTick(g,TICK);twTick(g,TICK);assert.equal(g.ks.sup,1900);
       khRegroup();assert.equal(g.ks.sup,1900);assert(!q.packs[1].length);
     }else{
       // 蟹先、夔后。刻意跳怪时可以零镇压开鲲，不能提前结算。
       for(const b of [bosses[1],bosses[0],bosses[2]]){
         place(g,b);p.target=b.id;engage(g,b,p);assert(b.combat&&g.boss===b);
         g.input.mx=1;khFiveInput(g);g.input.mx=0;
         assert(!map.jadeCovering(g)&&g.party.every(u=>!map.jadeHolding(g,u)));
         const old=q.cover.until;g.t+=.3;g.input.pot=true;khFiveInput(g);assert.equal(q.cover.until,old);
         kill(g,b,p);twTick(g,TICK);
       }
       assert.equal(g.ks.sup,0);assert(!g.ks.done);
       assert(map.canPull(g,q.packs[1][0]));
     }
   }
   khLeaveAtlas();assert.equal(tune,twTuneMob);assert.equal(guard,twGuardIndex);assert.equal(intr,tryIntr)
 }
 for(const lv of [3,5,9,10,14,15,20])start(lv,true);
 start(20,false);
 // 上一发射击动作残留时，猎宠不可先追尚未接战的远处首领。
 const h=newChar('star','zhong','hunter','听潮');h.lv=LV_CAP;h.qd.q11=1;lvLearn(h);h.tal.h21=1;
 assert(addChar(h));CH=h;
 const g=G=newDungeon(charStats(h),'liubo',54674,{auto:true,ks:{lv:20}}),u=g.player;
 g.bar=h.bar;hudLayout();afterStage();hudMeta();assert(u.pet);
 const boss=g.tw.packs[g.tw.bossGroups[7]][0],mob=g.tw.packs[3][0];
 u.act='shoot';u.target=boss.id;assert(dist(u,boss)>2000);
 for(let j=0;j<180;j++)petTick(g,u,TICK);
 assert(!u.pet.tid&&!boss.combat&&dist(u.pet,u)<100);
 u.target=mob.id;engage(g,mob,u);assert(mob.combat);
 petTick(g,u,TICK);assert.equal(u.pet.tid,mob.id);
 u.target=boss.id;u.cast={tid:boss.id};petTick(g,u,TICK);
 assert(!u.pet.tid&&u.target===boss.id);khLeaveAtlas();
 console.log('流波分层、巡游与重整点、打断、脱战、重整、自由跳怪、首领走位和猎宠跟队通过')
}).catch(error=>{console.error(error);process.exitCode=1});
