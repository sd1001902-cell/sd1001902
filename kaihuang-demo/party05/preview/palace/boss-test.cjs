'use strict';
// 测试使用隔离的临时角色。边界用例有意搬动单位、调用出招和死亡逻辑，整趟行走见自动回归。
const run=require('./engine.cjs');
run(function edges(){
 const teleport=(u,v,dx=0,dy=0)=>{u.x=u.px=v.x+dx;u.y=u.py=v.y+dy};
 const place=(g,e)=>g.party.forEach((u,i)=>teleport(u,e,(i-2)*29,110));
 const events=()=>{metaEvents();G.ev.length=0};
 const boss=(g,z)=>g.tw.packs[g.tw.bossGroups[z]][0];
 function startBoss(g,z){
   const e=boss(g,z),p=g.player;place(g,e);
   p.target=e.id;
   engage(g,e,p);check.ok(g.boss===e&&e.combat&&g.pull,'没有开王 '+e.mob);
   check.ok(g.m4&&g.m4.bosses.length===1&&g.m4.bosses[0]===e);
   return e
 }
 function clear(g,i){
   const pack=g.tw.packs[i];place(g,pack[0]);g.player.target=pack[0].id;
   engage(g,pack[0],g.player);
   for(const e of pack)if(e.alive)kill(g,e,g.player);
   twTick(g,TICK);events()
 }
 function summon(g,e,key){
   const skill=e.def.m4.find(a=>a.k===key);
   check.ok(m4Fire(g,e,skill),key+' 未能起手');
   return skill
 }
 {
   const g=start(),q=g.tw;
   check.ok(!g.m4&&!g.boss&&!g.stage.foxAt&&!g.stage.wu);
   check.deepEqual(Object.keys(q.bossGroups),['7','12','15']);
   check.ok(!q.packs.flat().some(e=>e.combat));
   const all=groups.filter(s=>s[3]),values=all.map(s=>s[3]);
   check.ok(values.length>6);
   const least=values.sort((a,b)=>a-b).slice(0,6).reduce((a,b)=>a+b);
   check.ok(least>=KS_NEED);
   console.log(values.length,'组全选镇压',values.reduce((a,b)=>a+b)/100,'%，任取六组最少',least/100,'%');
   const b=boss(g,7);place(g,b);twMob(g,b);check.equal(g.boss,b);
   const ql=summon(g,b,'quill');check.equal(g.m4.fall.length,ql.cnt);
   for(const pt of g.m4.fall){
     check.ok(twFind(g,...plane(pt))>=0&&jadeSight(g,b,pt));
     check.ok(Math.abs(pt.x-q.arena.x)<580&&Math.abs(pt.y-q.arena.y)<400)
   }
   summon(g,b,'snatch');const grab=g.m4.grab;
   check.ok(jadeSight(g,b,{x:grab.hx,y:grab.hy}));
   m4Grab(g,TICK);check.ok(dist(g.byId[grab.v],b)<10);
   b.hp-=grab.need+1;m4Grab(g,TICK);check.ok(!g.m4.grab&&b.vulnT>0);
   place(g,boss(g,12));for(let j=0;j<50;j++)twTick(g,TICK);
   check.ok(!q.beaten[b.twIdx]&&b.reset&&!g.boss&&!g.m4&&!g.pull&&!g.zones.length);
   console.log('蛊雕接触开战、六处角羽、掠食跳跃与救人、跨区撤离通过');
   const fox=startBoss(g,12);
   check.deepEqual(g.stage.foxAt,palaceMarks(12));
   check.equal(g.stage.foxAt.length,4);check.ok(!g.stage.wu);
   summon(g,fox,'charm');
   check.ok(fox.bc.intr&&g.m4.cc);fox.bc=null;m4Charm(g,TICK);
   check.ok(!g.m4.charm&&!g.m4.cc);
   summon(g,fox,'mirror');
   const allFox=[fox,...g.m4.mir.fakes.map(id=>g.byId[id])];check.equal(allFox.length,4);
   for(const [x,y] of g.stage.foxAt){
     check.ok(allFox.some(f=>f.x===x&&f.y===y));
     check.ok(twFind(g,x+SX,y*KY+SY)>=0);
   }
   allFox[1].taken=1;m4Mirror(g,TICK);check.ok(!allFox[1].alive&&!g.ks.sup);
   place(g,boss(g,15));for(let j=0;j<50;j++)twTick(g,TICK);
   check.ok(!g.stage.foxAt&&!g.boss&&!g.m4&&!g.pull&&!g.ks.sup&&allFox.slice(1).every(f=>!f.alive));
   console.log('媚眼中断、四处幻身、假身消散不计分、退战清除通过')
 }
 for(const order of [[12,7],[7,12]]){
   const g=start(),q=g.tw,k=g.ks,p=g.player,b=q.bossGroups;
   const tail=boss(g,15);place(g,tail);p.target=tail.id;
   for(const e of [p,g.tank]){engage(g,tail,e);t2taunt(g,e,tail,8);check.equal(dealDmg(g,e,tail,1e9,{raw:1}),0)}
   check.ok(ydPullBlocked(g,p,tail)&&!g.pull&&!tail.combat&&tail.hp===tail.hpMax);
   for(const [j,z] of order.entries()){
     const e=startBoss(g,z);
     check.ok(!xiongCanPull(g,tail));
     if(!j)check.ok(!xiongCanPull(g,boss(g,order[1])));
     check.ok(g.units.every(m=>!m.combat||m===e));
     step();kill(g,e,p);step();
     check.ok(q.beaten[e.twIdx]&&!g.m4&&!g.boss&&!k.sup&&!k.done)
   }
   place(g,tail);p.target=0;
   check.ok(xiongCanPull(g,tail));
   for(let j=0;j<60;j++)twMob(g,tail);
   engage(g,tail,g.tank);t2taunt(g,g.tank,tail,8);check.equal(dealDmg(g,p,tail,1e9,{raw:1}),0);
   check.ok(!tail.combat&&!g.pull&&!k.done,'路过药坛不应接战');
   startBoss(g,15);
   const W=g.stage.wu,A=q.arena;
   check.deepEqual(W,palaceMarks(15));check.equal(W.length,6);
   check.ok(!g.stage.foxAt);
   for(const [j,[x,y]] of W.entries()){
     const [dx,dy]=DUNGEON.xuangong.stages[4].wu[j];
     check.equal(x,A.x+dx);check.equal(y,A.y+dy);
     check.ok(jadeSight(g,tail,{x,y}),'第 '+(j+1)+' 尊巫像遭遮挡');
     const shot={x,y},v=m4BeamSpot(shot,tail);
     for(const u of g.party)teleport(u,tail);
     teleport(p,v);check.equal(m4BeamBlocker(g,shot,tail),p)
   }
   place(g,tail);summon(g,tail,'elixir');const beam=g.m4.beam;
   teleport(p,m4BeamSpot(beam,tail));m4Beam(g,beam.a.tick+.01);
   check.equal(beam.held,1);g.m4.beam=null;
   summon(g,tail,'shackle');const c=g.m4.chain;
   m4Chain(g,.45);teleport(g.byId[c.a],g.byId[c.b],c.far+10);m4Chain(g,.51);check.ok(!g.m4.chain);
   place(g,tail);const dive=summon(g,tail,'dive'),d=g.m4.dive;
   m4Dive(g,dive.sink);check.ok(tail.def.sunk&&tail.down>0);
   m4Dive(g,dive.t+.01);check.equal(tail.x,d.x);check.equal(tail.y,d.y);check.ok(!tail.def.sunk);
   kill(g,tail,p);tickG(g);
   check.ok(g.ev.some(e=>e.k==='clear'&&e.boss==='yayu')&&!g.ev.some(e=>e.k==='ksDone'));
   check.deepEqual(q.runLog.map(r=>r.zone),[...order,15]);
   check.ok(q.runLog.every(r=>r.sup===0&&r.count===0));
   events();
   check.ok(q.beaten[b[15]]&&!k.done&&!k.paid&&!k.sup&&!g.stage.wu&&g.state==='play');
   const t0=k.t0,n=q.packs[0].length;
   const e=q.packs[0][0];place(g,e);engage(g,e,p);kill(g,e,p);step();
   check.equal(k.sup,0);
   for(const u of g.party)kill(g,u,null);
   check.equal(g.state,'wipe');events();check.ok(PEND?.fn===showWipe,'基础自动不代重整');
   const present=popup;let modal;
   popup=(title,html,buttons)=>{modal={title,html,buttons}};
   PEND.fn();popup=present;
   check.ok(PAUSED&&modal.title.includes('全队倒地')&&!modal.html.includes('掉层'));
   check.equal(modal.buttons[0].t,'本区重整');
   modal.buttons[0].fn();modal.buttons[0].fn();step();
   check.ok(!PAUSED&&g.state==='play'&&q.wipes===1&&khMode(g)===1);
   check.equal(k.t0,t0);check.equal(q.packs[0].length,n-1);
   check.ok([7,12,15].every(z=>q.beaten[b[z]]&&!q.packs[b[z]].length));
   check.deepEqual(q.runLog.map(r=>r.zone),[...order,15]);
   g.t=k.limit+t0+1;
   for(const [i,s] of groups.entries())if(s[3]&&k.sup<KS_NEED)clear(g,i);
   check.equal(k.sup,KS_NEED);check.equal(k.res.deaths,5);
   check.ok(k.done&&k.paid&&!k.res.inTime&&k.saved&&g.result==='win');
   check.equal(k.res.time,g.t-t0+5*KS_DEATH_S);
   check.equal(Object.keys(k.khOr).length,3);
   const key={...CH.keystone},count=CH.bag.length;
   retryStage(g);ksPayNow(g);check.equal(CH.bag.length,count);check.deepEqual(CH.keystone,key);
   console.log(order.join(' → '),'宫心通行、伤害和嘲讽门槛、六巫挡药、桎梏、潜渊、零镇压开尾王、补分、超时与支付去重通过')
 }
 {
   const g=start(),q=g.tw,k=g.ks;
   for(const [i,s] of groups.entries())if(s[3]&&k.sup<KS_NEED)clear(g,i);
   check.ok(k.sup===KS_NEED&&!k.done&&!k.paid);
   for(const z of [7,12])clear(g,q.bossGroups[z]);
   const tail=startBoss(g,15);
   const spare=q.packs.find((pack,i)=>!q.beaten[i]&&groups[i][3]);
   place(g,spare[0]);engage(g,spare[0],g.player);
   kill(g,tail,g.player);twTick(g,TICK);events();
   check.ok(q.runLog.at(-1).sup===100&&q.runLog.at(-1).count>0);
   check.ok(!k.done&&!k.paid&&g.pull,'未脱战不得结算');
   for(const e of spare)kill(g,e,g.player);
   twTick(g,TICK);events();check.ok(k.done&&k.paid&&k.res.inTime&&g.result==='win');
   console.log('先满镇压、三王击杀、另组未脱战不结算、满分封顶通过')
 }
 {
   const g=start(),q=g.tw,k=g.ks;
   k.lv=18;retryStage(g);
   const e=startBoss(g,7);
   g.t+=2;twHighTick(g,TICK);
   const a=e.twHigh.cast;
   check.ok(a&&a.key==='xuangong'&&a.x===g.player.x);
   const to=twHighSpot(g,g.player,a);check.ok(to&&twHighSafe(to,a));
   g.t=a.end;twHighTick(g,TICK);check.ok(!e.twHigh.cast&&g.player.hp<g.player.hpMax);
   console.log('18 层镜裂预警、可达躲避点与受击判定通过')
 }
 {
   const g=start(),q=g.tw,k=g.ks;
   khSetMode(2);const e=startBoss(g,7);step();kill(g,e,g.player);
   for(let j=0;j<3;j++){
     for(const u of g.party)kill(g,u,null);
     events();check.ok(q.beaten[e.twIdx]);
     step(95);
     if(j<2){
       check.ok(g.auto&&g.state==='play'&&q.autoRetries===j+1&&q.aim,'自动重整后继续选敌');
       check.equal(k.deaths,(j+1)*5);check.ok(!q.packs[e.twIdx].length)
     }else check.ok(g.state==='wipe'&&PEND?.fn===showWipe)
   }
   console.log('击杀与团灭同拍保留战果、全自动两次重整续行、第三次交回玩家通过')
 }
});
