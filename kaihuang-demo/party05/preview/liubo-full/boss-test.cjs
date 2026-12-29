'use strict';
// 仅内存角色。此处搬动脚点、指定技能和击杀，单独验证机制与结算边界；实走交给 auto-test。
const run=require('./engine.cjs');
run(function seaBossTests(){
 const at=(u,p,dx=0,dy=0)=>{u.px=u.x=p.x+dx;u.py=u.y=p.y+dy};
 const place=(g,e)=>g.party.forEach((p,i)=>at(p,e,29*(i-2),106));
 const boss=(g,z)=>g.tw.packs[g.tw.bossGroups[z]][0];
 const events=()=>{metaEvents();G.ev.length=0};
 const fire=(g,k)=>{
   const e=g.boss,a=e.def.m5.find(a=>a.k===k);
   check.ok(m5Fire(g,e,a),'未出招 '+k);return a
 };
 function wake(g,z){
   const e=boss(g,z);place(g,e);g.player.target=e.id;engage(g,e,g.player);
   check.ok(g.pull&&e.combat&&g.boss===e&&g.tw.activeBoss===e.twIdx);
   check.ok(g.m5.bosses.length===1&&g.m5.bosses[0]===e);
   check.equal(g.stage.boss,e.mob);return e
 }
 function asleep(g){
   check.ok(!g.m5&&!g.stage.tideAt&&!g.boss&&!g.stage.boss&&!g.tw.arena&&g.tw.activeBoss==null);
   check.equal(m5Water(g),0)
 }
 function leave(g,e){
   place(g,unproj(...rooms[0].at));
   for(let i=0;i<50;i++)twTick(g,TICK);
   check.ok(e.reset&&!e.m5t&&!g.tw.beaten[e.twIdx]&&!g.pull&&!g.zones.length);asleep(g)
 }
 function killGroup(g,i){
   const pack=g.tw.packs[i];place(g,pack[0]);g.player.target=pack[0].id;engage(g,pack[0],g.player);
   check.ok(pack[0].combat);
   for(const e of pack)if(e.alive)kill(g,e,g.player);
   twTick(g,TICK);events()
 }
 function checkWall(g,warning){
   const m=g.m5,r=warning?m.tide.R1:m5Water(g),[x,y]=W2S(m.cx,m.cy);
   const labels=[],rings=[];
   const c=new Proxy({ellipse:(...a)=>rings.push(a),fillText:s=>labels.push(s)},
     {get:(a,k)=>a[k]??(()=>{})});
   drawMech5(c,g,g.t);drawMechTop5(c,g,g.t);
   check.ok(rings.some(([a,b,w,h])=>a===x&&b===y&&w===r*VIEW.z&&h===w*KY),'潮墙绘制与判定未重合');
   if(warning)check.ok(labels.some(s=>s.includes('绿圈')));
   else check.equal(labels.includes('潮墙外，回圈！'),seaOutside(m,g.player,r));
   if(m.mark)for(const pt of m5MarkSpots(g,m.mark)){
     const [u,v]=W2S(pt.x,pt.y);
     check.ok(rings.some(([a,b,w])=>a===u&&b===v&&w===m.mark.a.r*.55*VIEW.z))
   }
 }
 {
   const g=start(),q=g.tw,p=g.player;
   asleep(g);
   for(const z of [7,12,15]){
     const e=boss(g,z),home=unproj(...xiongXY(...seaSites[e.mob]));
     check.ok(dist(home,e)<.01&&!e.combat&&!e.m5t)
   }
   const kun=boss(g,15);
   place(g,kun);at(p,kun);
   for(const t of [0,24,48]){
     g.t=t;check.equal(xiongDepthAt(...xiongUV(...plane(p))),2);step(24);
     check.ok(!g.pull&&!hasBuff(p,'slow')&&p.hp===p.hpMax);
     asleep(g)
   }
   const [x,y,wid,hgt]=jadeWalls[0],above=unproj(...xiongXY(x+wid/2,y-36));
   const below=unproj(...xiongXY(x+wid/2,y+hgt+20));
   check.ok(!jadeSight(g,above,below));
   const e=boss(g,7);place(g,e);twMob(g,e);
   check.ok(g.boss===e&&!xiongCanPull(g,boss(g,12)));
   const a=fire(g,'ring'),r=g.m5.ring,w=r.waves[0];
   check.equal(r.waves.length,3);
   for(const v of r.waves){
     const to={x:e.x+120*dcos(v.g),y:e.y+120*dsin(v.g)};
     check.ok(jadeSight(g,e,to)&&twFind(g,...plane(to))>=0)
   }
   at(p,e,100*dcos(w.g),100*dsin(w.g));at(g.tank,e,-100*dcos(w.g),-100*dsin(w.g));
   m5Ring(g,a.wind+(100-e.r*.6)/a.spd);
   check.ok(p.hp===p.hpMax&&g.tank.hp<g.tank.hpMax&&g.tank.stun>0);
   m5Ring(g,20);place(g,e);
   const bone=fire(g,'bone'),b=g.m5.bone,h=g.byId[b.h],next=m5BoneTo(g,b,h);
   at(next,h,1);m5Bone(g,b.fly);m5Bone(g,bone.arm+.01);
   check.ok(b.h===next.id&&b.passes===1&&b.numb[h.id]>g.t);
   at(e,above);at(next,below);
   const hp=next.hp;m5Bone(g,1);
   check.ok(next.hp<hp,'已落在身上的雷骨不能被首领和队员之间的掩体解除');
   leave(g,e);check.ok(!e.boneN&&!q.beaten[e.twIdx]);
   console.log('深水穿鲲与自然潮汐无伤、三王驻地、夔三圈缺口、雷骨交接和撤离通过');
   const crab=wake(g,12),line=crab.abil.find(v=>v.a.k==='line');
   at(p,crab,300,0);check.ok(mobAbil(g,crab,line,g.tank,true));
   const warn=g.zones.at(-1);
   check.equal(warn.a,crab.bc.ang);check.equal(warn.len,crab.bc.ab.len);
   check.ok(warn.jadeMask&&inZone(warn,p.x,p.y,0)&&!inZone(warn,g.tank.x,g.tank.y,0));
   const home={x:crab.x,y:crab.y};
   at(crab,above);place(g,crab);at(p,below);at(g.party[1],above,0,145);
   check.ok(mobAbil(g,crab,line,g.tank,true));
   const clipped=g.zones.at(-1);
   check.ok(clipped.len<line.a.len&&clipped.len===crab.bc.ab.len);
   check.ok(inZone(clipped,g.party[1].x,g.party[1].y,0)&&!inZone(clipped,p.x,p.y,0));
   mobCastDone(g,crab,crab.bc);
   check.ok(jadeSight(g,crab,above)&&Math.abs(dist(crab,above)-(clipped.len-crab.r))<.1);
   at(crab,home);place(g,crab);
   crab.bc=null;
   const shell=fire(g,'shell');
   dealDmg(g,p,crab,200,{raw:1,nocrit:1});
   check.ok(p.hp<p.hpMax&&g.m5.shell.hits===1&&crab.m5k===shell.guard);
   m5Shell(g,shell.t);check.ok(crab.vulnT>0&&!crab.m5k&&!g.m5.shell);
   const foam=fire(g,'foam'),bubbles=g.m5.foam.map(f=>g.byId[f.id]);
   check.equal(bubbles.length,foam.cnt);
   const [first,second]=g.m5.foam;
   for(const f of [first,second])at(g.byId[f.id],g.byId[f.v]);
   m5Foam(g,TICK);check.ok(first.trap&&second.trap&&g.byId[first.v].stun);
   kill(g,bubbles[0],p);m5Foam(g,TICK);
   check.ok(!g.m5.foam.includes(first)&&g.byId[first.v].stun<=.1&&!g.ks.sup);
   const v=g.byId[g.m5.foam.at(-1).v],bubble=bubbles.at(-1);
   at(v,unproj(...xiongXY(x+wid-12,y+hgt+20)));
   at(bubble,unproj(...xiongXY(x+wid-12,y-20)));
   check.ok(!jadeSight(g,bubble,v));
   for(let i=0;i<800&&dist(v,bubble)>10;i++){
     const past=plane(bubble);bubble.px=bubble.x;bubble.py=bubble.y;
     seaFoamStep(g,bubble,v,foam.spd,TICK);
     check.ok(twFree(g,...past,...plane(bubble)))
   }
   check.ok(dist(v,bubble)<=10);
   const trapped=g.byId[second.v],before=trapped.hp;
   at(crab,above);at(trapped,below);m5Foam(g,1);
   check.ok(trapped.hp<before);
   leave(g,crab);check.ok(!g.byId[second.v].stun&&bubbles.every(b=>!b.alive)&&!g.ks.sup);
   console.log('大蟹横行预警、缩壳反弹、出壳易伤、泡沫绕船舷、救人和撤离清场通过')
 }
 for(const order of [[12,7],[7,12]]){
   const g=start(),q=g.tw,k=g.ks,p=g.player,b=q.bossGroups,e=boss(g,15);
   place(g,e);p.target=e.id;
   for(const u of [p,g.tank]){
     engage(g,e,u);t2taunt(g,u,e,8);check.equal(dealDmg(g,u,e,1e9,{raw:1}),0)
   }
   check.ok(!g.pull&&!e.combat&&ydPullBlocked(g,p,e)&&e.hp===e.hpMax);
   for(const z of order){
     check.ok(!xiongCanPull(g,e));
     killGroup(g,b[z]);check.ok(q.beaten[b[z]]&&!k.done&&!k.sup);asleep(g)
   }
   check.ok(xiongCanPull(g,e));place(g,e);p.target=0;
   twMob(g,e);engage(g,e,g.tank);t2taunt(g,g.tank,e,8);
   check.equal(dealDmg(g,p,e,1e9,{raw:1}),0);
   check.ok(!e.combat&&!g.pull);
   wake(g,15);
   const m=g.m5,center={x:m.cx,y:m.cy};
   check.deepEqual(g.stage.tideAt,[e.hx,e.hy+80]);
   check.deepEqual(g.stage.tideAt,[m.cx,m.cy]);check.ok(twFind(g,...plane(center))>=0);
   const a=fire(g,'tide');
   checkWall(g,true);m5Tide(g,a.warm);checkWall(g,true);
   for(let j=0;j<210&&m.tide.ph<2;j++)m5Tide(g,TICK);
   const r=m5Water(g);check.equal(r,a.r);
   at(p,center,r+2);m.wacc=0;m5Tide(g,a.tick);checkWall(g,false);
   check.ok(p.hp===p.hpMax&&!hasBuff(p,'slow')&&!khFiveViewTask(g,p));
   at(p,center,r+3);m5Tide(g,a.tick);checkWall(g,false);
   check.ok(p.hp<p.hpMax&&hasBuff(p,'slow',e.id)&&g.ev.some(v=>v.k==='m5tideHit'&&v.t===p.id));
   check.deepEqual(khFiveViewTask(g,p)[0],center);
   fire(g,'mark');const mk=m.mark;
   at(e,center,610);const wall=m5MarkSpots(g,mk);
   check.ok(wall.every(t=>dist(t,center)<=r-49.99)&&dist(wall[0],wall[1])>mk.a.r);
   checkWall(g,false);
   for(const u of g.party)if(mk.col[u.id]!=null)at(u,wall[mk.col[u.id]]);
   m5Mark(g,mk.dur);
   check.ok(g.ev.some(v=>v.k==='m5markBoom'&&!v.bad));
   if(order[0]===7){
     const [x,y,w,h]=jadeWalls[0],near=unproj(...xiongXY(x+w/2,y-30));
     at(e,unproj(...xiongXY(x+w/2,y+h+30)));
     for(const u of g.party)at(u,near);
     const hp=p.hp;check.ok(!jadeSight(g,p,e));
     m5Tide(g,a.tick);check.ok(p.hp<hp);
     const left=p.hp;
     fire(g,'mark');m5Mark(g,m.mark.dur);
     check.ok(g.ev.some(v=>v.k==='m5markBoom'&&v.mix===4)&&p.hp<left)
   }
   at(e,center,0,-80);fire(g,'tail');check.ok(g.zones.some(z=>z.n==='摆尾'));
   if(order[0]===12){
     leave(g,e);
     check.ok(!hasBuff(p,'slow')&&!e.tideN&&!e.m5deep);
     step(5);check.ok(!e.reset);wake(g,15);fire(g,'tide');check.equal(g.m5.tide.R1,a.r)
   }
   kill(g,e,p);twTick(g,TICK);
   check.ok(g.ev.some(v=>v.k==='clear'&&v.boss==='kun')&&!g.ev.some(v=>v.k==='ksDone'));
   events();asleep(g);
   check.ok(!hasBuff(p,'slow')&&!k.done&&!k.paid&&!k.sup&&!g.zones.length);
   check.deepEqual(q.runLog.map(a=>a.zone),[...order,15]);
   for(const i of [13,14,15,16])killGroup(g,i);
   check.ok(k.sup===8200&&!k.done);
   killGroup(g,17);
   check.ok(k.sup===KS_NEED&&k.done&&k.paid&&k.res.inTime&&g.result==='win');
   const count=CH.bag.length,stone={...CH.keystone};
   retryStage(g);ksPayNow(g);check.deepEqual(CH.keystone,stone);check.equal(CH.bag.length,count);
   console.log(order.join(' → '),'双王锁、主动开鲲、潮墙与印圈坐标、圈内外判伤、摆尾、零镇压击鲲、82% 补至满分与结算去重通过')
 }
 {
   const g=start(),k=g.ks,q=g.tw;
   for(const i of [13,14,15,16,17])killGroup(g,i);
   for(const z of [7,12])killGroup(g,q.bossGroups[z]);
   const e=wake(g,15);
   e.hp=.34*e.hpMax;mech5Tick(g,TICK);
   check.equal(m5Water(g),e.def.m5.find(a=>a.k==='deep').r);
   const group=q.packs[0];place(g,group[0]);engage(g,group[0],g.player);
   kill(g,e,g.player);twTick(g,TICK);events();asleep(g);
   check.ok(!k.done&&!k.paid&&g.pull&&k.sup===KS_NEED);
   g.t=k.t0+k.limit+1;
   for(const u of group)kill(g,u,g.player);
   twTick(g,TICK);events();
   check.ok(k.done&&k.paid&&!k.res.inTime&&g.result==='win');
   console.log('归墟固定潮墙、合拉未脱战不结算、超时脱战后结算通过')
 }
 {
   const g=start(),k=g.ks,q=g.tw;
   k.lv=18;retryStage(g);
   const e=wake(g,7);at(g.player,e,260);
   g.t+=2;twHighTick(g,TICK);const a=e.twHigh.cast;
   check.ok(a?.key==='liubo'&&a.x===e.x&&a.y===e.y);
   check.ok(twHighSafe(twHighSpot(g,g.player,a),a));
   g.t=a.end;twHighTick(g,TICK);
   check.ok(!e.twHigh.cast&&g.player.hp<g.player.hpMax);
   fire(g,'ring');addZone(g,{s:e.id,kind:'circle',r:90,x:e.x,y:e.y});
   for(const u of g.party)kill(g,u,null);
   events();asleep(g);check.ok(PEND?.fn===showWipe&&!e.m5t&&!e.bc&&!e.combat&&!g.zones.length);
   const show=popup;let modal;
   popup=(title,body,buttons)=>{modal={title,body,buttons}};
   PEND.fn();popup=show;
   check.ok(PAUSED&&modal.title.includes('全队倒地')&&!modal.body.includes('掉层'));
   modal.buttons[0].fn();check.ok(!PAUSED&&q.wipes===1&&k.deaths===5);
   asleep(g);
   khSetMode(2);const next=wake(g,7);step();kill(g,next,g.player);
   for(let j=0;j<3;j++){
     for(const u of g.party)kill(g,u,null);
     events();check.ok(q.beaten[next.twIdx]);step(95);
     if(j<2)check.ok(g.state==='play'&&g.auto&&q.autoRetries===j+1&&!q.packs[next.twIdx].length);
     else check.ok(g.state==='wipe'&&PEND?.fn===showWipe)
   }
   console.log('18 层回潮、团灭清招、手动重整、同拍保留战果、全自动两次重整后交回玩家通过')
 }
},{timeout:240000});
