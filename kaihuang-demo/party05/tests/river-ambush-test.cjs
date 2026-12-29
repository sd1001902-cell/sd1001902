'use strict';
// 回到机关的精确寻路终点，按普通警戒和视线重新开战。手动模式，无选怪、自动索敌或技能。
const sandbox=require('./world-sandbox.cjs');
async function test({road,fac}){
 Date.now=()=>1798500000000;Math.random=MRND=mkRng(5019);
 boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 const ch=newChar(fac,FAC[fac].races[0],'hunter','归来');ch.lv=6;lvLearn(ch);assert(addChar(ch));
 const W='waste',area=road==='east'?'crystal':'pit',a=DT.maps.waste.points[area];
 const at={x:a.x+(road==='east'?-11:11),y:a.y-1};
 South.enter(W,at);khSetMode(0);
 const d=G.pine,s=d.state.story;
 Object.assign(s,{i:12,part:1,road,track:''});s.basin8.done[road==='east'?'12e':'12w']=5;
 const q=d.story.info();assert.equal(q.id,road,q.title);assert(dDist(d.p,dFocus(W,q.at))<1);
 const foe=()=>G.units.filter(u=>u.alive&&u.pineActor?.story&&u.pineActor.area===area);
 for(let i=0;i<50&&!foe().some(u=>u.combat);i++){
   NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0
 }
 const enemies=foe();assert.equal(enemies.length,1);
 const u=enemies[0],e=u.pineActor;
 assert(DT.clear(W,e.home,d.p));assert(d.fight.canHit(u,G.player));
 assert(dDist(d.p,e.home)+3<65,area+' 回巢后超出引怪距离 '+dDist(d.p,e.home));
 assert(u.combat&&d.fight.battle(),area+' 未能重新触发');
 assert.equal(s.i,12);assert(!s.props[area]);assert(!KH_FAULT.open);
 console.log(fac,area,'机关寻路终点正常接战，警戒与视线通过')
}
(async()=>{for(const fac of ['star','seal'])for(const road of ['east','west'])await sandbox(test,{fac,road})})().catch(e=>{console.error(e);process.exitCode=1});
