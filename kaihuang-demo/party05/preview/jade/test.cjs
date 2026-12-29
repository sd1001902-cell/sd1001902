'use strict';
// 此处走正常落脚、巡逻和基础自动。两个开局的点位一样，只改变接近缺口的时机。
const run=require('./engine.cjs');
run(function compare(){
 for(const delay of [0,499]){
   const g=start('mage'),q=g.tw,p=g.player;
   step(delay);
   check.ok(!g.pull&&khMode(g)===1);
   xiongWalkTo(g,...xiongXY(521,368));
   let first=false,both=false,back=false;
   const cleared=delay?2:1;
   for(let i=0;i<1900&&g.state==='play';i++){
     const position=plane(p);
     step();
     check.ok(twFree(g,...position,...plane(p)),'拉怪时穿墙');
     if(!first&&g.pull){first=true;xiongWalkTo(g,...xiongXY(535,391))}
     const active=q.packs.map(a=>a.filter(e=>e.combat&&e.alive).length);
     check.ok(!active.slice(cleared).some(Boolean),'意外引到其他组');
     if(!both&&active[0]===3&&active[1]===3){
       both=true;xiongWalkTo(g,...xiongXY(396,350))
     }
     if(both&&!q.destination&&xiongUV(...plane(p))[0]<410)back=true;
     if(!g.pull&&g.ks.sup>0)break
   }
   check.equal(both,!!delay);check.equal(back,!!delay);
   check.equal(g.ks.sup,cleared*2000);
   check.equal(q.packs.flat().filter(m=>!m.alive).length,cleared*3);
   check.equal(g.ks.deaths,0);
   console.log('巡逻'+(both?'近':'远'),'击杀',cleared*3,'镇压',g.ks.sup/100,'战斗秒',Math.round(g.t-g.ks.t0));
   const before=q.beaten.slice();
   twRetryStage(g);step();
   check.deepEqual(q.beaten,before);
   check.equal(g.ks.sup,cleared*2000);
   check.equal(q.packs.flat().filter(m=>m.alive).length,15-cleared*3);
   check.ok(!g.pull&&!q.destination&&!q.aim)
 }
});
run(function paths(){
 const g=start('warrior'),q=g.tw;
 const nodes=[...rooms.map(r=>r.at),...q.packs.flat().map(plane)];
 for(const m of q.packs.flat())if(m.xgPath)nodes.push(...m.xgPath.map(plane));
 for(const [x,y,w,h] of jadeWalls)check.equal(twFind(g,...xiongXY(x+w/2,y+h/2)),-1);
 let count=0;
 for(const a of nodes){
   check.ok(twFind(g,...a)>=0,'警戒或巡逻脚点在障碍中 '+xiongUV(...a));
   for(const b of nodes){
     if(a===b)continue;
     const path=xiongRoute(...a,...b);
     check.ok(path.length,'重整/巡逻不可达');
     for(let i=1;i<path.length;i++)check.ok(twFree(g,...path[i-1],...path[i]));
     count++
   }
 }
 for(let i=0;i<2700;i++){
   step();
   check.ok(!g.pull,'巡逻不应进入出生点');
   for(const e of q.packs.flat())check.ok(twFind(g,...plane(e))>=0,'怪物穿墙')
 }
 console.log(count,'条路径通过，原地停留 90 秒未引怪')
});
run(function selectiveReset(){
 const g=start('mage'),q=g.tw;
 // 构造两组同时战斗，先把玩家单独移开，再令全队撤离第一组。
 const a=q.packs[0][1],b=q.packs[2][1],t=g.tank;
 const move=(u,v)=>{u.x=u.px=v.x;u.y=u.py=v.y};
 move(t,a);engage(g,a,t);
 for(const u of g.party)if(u!==t)move(u,b);
 engage(g,b,g.player);
 check.ok(g.pull&&a.combat&&b.combat);
 for(let i=0;i<54;i++)twTick(g,1/30);
 check.ok(a.combat&&a.threat[t.id]>0,'坦克在场时不许重置');
 move(t,b);
 g.proj.push({s:a.id,tid:t.id},{s:b.id,tid:t.id});
 g.zones.push({s:a.id},{s:b.id});
 for(let i=0;i<54;i++)twTick(g,1/30);
 check.ok(!a.combat&&b.combat&&g.pull);
 for(const list of [g.proj,g.zones]){
   check.ok(!list.some(k=>k.s===a.id),'第一组残留');
   check.ok(list.some(k=>k.s===b.id),'误清第二组')
 }
 console.log('单组回位，残弹与范围清理通过')
});
