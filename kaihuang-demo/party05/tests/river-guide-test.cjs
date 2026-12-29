'use strict';
// node tests/river-guide-test.cjs index.html
// 只在内存里重建低等级角色和各处交接状态。检查指引、寻路，不模拟发奖。
const sandbox=require('./world-sandbox.cjs');
async function check(fac){
 Date.now=()=>1798500000000;Math.random=mkRng(5019);
 boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 const ch=newChar(fac,FAC[fac].races[0],'hunter','寻踪');ch.lv=6;assert(addChar(ch));
 const W='waste',map=DT.maps.waste;
 South.enter(W,map.points.north);
 const d=G.pine,s=d.state.story;
 Object.assign(s,{i:19,part:1,track:'',branch:'pit'});s.basin8.done[19]=50;
 const action=()=>d.controls().find(q=>q.id.startsWith('assist-'));
 const start=[s.i,s.part,ch.lv,ch.xp,ch.gold,JSON.stringify(s.book8)];
 function checkGuide(id){
   const q=d.story.info(),a=action();
   assert(q.practice&&q.desc.includes(d.story.log().find(t=>t.id===id)?.title),q.desc);
   assert.equal(a?.id,'assist-'+id);a.act();
   assert.equal(s.track,id);assert(d.trip);
   const p=dFocus(W,d.story.info().at);assert(DT.free(W,p.x,p.y));
   assert(!action(),'追踪时不应抢目标');d.stop();d.story.track('main');
 }
 checkGuide('fishLamp');
 s.kills.wolf=6;checkGuide('millHunt');
 const stale=action();s.steps.millHunt=1;stale.act();assert(!s.track&&!d.trip,'失效的指引不能继续追踪');
 assert.deepEqual([s.i,s.part,ch.lv,ch.xp,ch.gold,JSON.stringify(s.book8)],start);
 ch.lv=8;assert(!action());assert.equal(d.story.info().priest,true);
 Object.assign(s,{i:21,part:0,priestDown:1});
 assert.equal(action()?.id,'assist-northRun');action().act();
 assert.equal(s.track,'rope');assert.equal(s.convoy,1);d.stop();d.story.track('main');
 assert(!s.convoy);
 ch.lv=10;assert(!action());assert.equal(d.story.info().at,'toMarsh');
 const route=['rope','pillar','northBoat','beacon','firstSail'];
 for(const id of route){
   s.basin8.done['field-'+id]=5;
   const n=id==='beacon'||id==='firstSail'?2:4;
   for(let j=0;j<n;j++){
     s.steps[id]=j;assert(d.story.track(id));
     const q=d.story.info(),a=dFocus(W,q.at);
     assert(q.label&&DT.free(W,a.x,a.y),id+' '+j+' '+q.desc);
     const hit=d.story.propTarget(a.x,a.y-3);
     assert(dDist(hit,a)<1,id+' 交接点与导航目标不一致');
     if(id==='northBoat'&&j!==2||id==='firstSail'&&j===1){
       const y=id==='northBoat'?[253,280,0,256][j]:265;
       const dest=d.story.propTarget(a.x,y);
       assert(dDist(dest,a)<1,id+' 点河中船体应导航至原岸边');
     }
   }
   s.steps[id]=n
 }
 assert(!KH_FAULT.open);
 console.log(fac,'烛渊前与过桥前推荐、狩猎交付、失效指引、无提前奖励、16 处交接与 4 个船上点选通过')
}
(async()=>{for(const f of ['seal','star'])await sandbox(check,f)})().catch(e=>{console.error(e);process.exitCode=1});
