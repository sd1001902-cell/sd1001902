'use strict';
// node preview/liubo/auto-test.cjs。实际战斗种子来自 Date.now，临时角色不接触存档。
const run=require('./engine.cjs');
run(function automatic(){
 const stamp=Date.now();
 for(const [offset,delay] of [[0,0],[45119,12],[132387,24]])for(const cls of ['mage','warrior']){
   Date.now=()=>stamp+offset;
   const g=start(cls),q=g.tw,p=g.player;
   check.equal(g.dgId,'liubo');
   check.ok(jadeSightOn(g));
   check.equal(g.seed,(stamp+offset)&0xfffffff);
   check.equal(khMode(g),1);
   check.equal(q.packs.length,7);
   const spawn=plane(p);
   while(g.t<delay)step();
   check.ok(!g.pull&&!q.aim&&!q.destination,'基础自动不代开');
   check.deepEqual(plane(p),spawn);
   khSetMode(2);
   let last=g.t,walking=0,engagements=0,points=0;
   const dead=new Set();
   function advance(){
     const from=plane(p),pulled=g.pull;
     step();
     if(!pulled)walking+=Math.hypot(p.x+SX-from[0],p.y-(from[1]-SY)/KY);
     if(g.pull&&!pulled)engagements++;
     check.ok(twFree(g,...from,...plane(p)),'玩家穿过船舷或礁石');
     for(const [i,pack] of q.packs.entries())if(q.beaten[i]&&!dead.has(i)){
       check.ok(pack.length&&pack.every(e=>!e.alive),'清组时仍有活怪');
       dead.add(i);points+=groups[i][3];last=g.t;
     }
     check.equal(g.ks.sup,Math.min(KS_NEED,points),'计分遗漏或重复');
   }
   while(g.state==='play'&&!q.ready&&g.t-last<100&&g.t<400){
     check.equal(khMode(g),2);
     advance()
   }
   console.log(cls,'全自动','种子',g.seed,'起步',delay,'用时',Math.round(g.t-delay),'清组',[...dead].join(','),
     '镇压',g.ks.sup/100,'接战',engagements,'非战步行',Math.round(walking),'倒地',g.ks.deaths);
   check.ok(engagements>0&&walking>0);
   check.ok(q.ready&&!g.pull&&g.ks.sup===KS_NEED&&dead.size>=5,'未能自行完成镇压');
   check.equal(khMode(g),1,'达标后等待玩家决定');
   if(offset===0){
     // 继续探索时不强制离场，重新开启全自动可以清完余下的组。
     khSetMode(2);
     while(g.state==='play'&&g.t-last<100&&g.t<500)advance();
     check.equal(dead.size,q.packs.length);
     check.ok(q.packs.flat().every(e=>!e.alive))
   }else check.ok(liuboFinish(g));
   check.ok(g.result==='win'&&g.ks.done,'结算未完成');
 }
},{timeout:240000});