'use strict';
// 两阵营以正式技能、碰撞与位移完成星河战斗。只用内存角色，不给战斗中的角色加血、改伤或传送。
const sandbox=require('./world-sandbox.cjs');
async function suite({fac,cls}){
  Date.now=()=>1798500000488; Math.random=mkRng(488);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  assert.equal(typeof HollowFight,'function','缺少地下遭遇');
  const ch=newChar(fac,FAC[fac].races[0],cls,'听潮');
  assert(addChar(ch));
  ch.lv=8;ch.xp=0;ch.pot=5;
  for(const slot of SLOTS){
    const id=greenFor(cls,slot,tierOf(ch.lv));
    if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[slot]=id
  }
  eachSkillBar(ch,lvLearn);
  const h={},s={i:12},stamp=()=>JSON.stringify([ch.xp,ch.gold,ch.kills,ch.q,ch.qd,ch.bag,s]);
  const original=stamp();
  let d,g;
  function start(x,y){
    if(d)PineField.detach(d);
    assert(DT.free('hollow',x,y),'不可行走的测试起点 '+x+','+y);
    d={headless:true,seed:488,zone:'hollow',ch,p:{x,y,hp:charStats(ch).hpMax},state:{seconds:0,pins:{},story:s,hollow:h},
      quest:{tick:noop,info:()=>({}),packs:()=>[],prey:()=>null,holding:()=>false,quarry:()=>'',refuge:()=>false,passed:()=>false,casted:noop,leveled:noop,
        kill:a=>assert(a.story,'地下击杀算进了地面任务')},
      anim:0,t:0,road:[],mode:2,prevLv:ch.lv,fresh:0,statsDue:0,saveIn:0,save:noop,stop:noop,toast:noop,fx:noop};
    PineField.attach(d);g=d.nativeGame;
    d.fight.enter();PineField.ready(d);
    assert.equal(typeof d.fight.drawHollow,'function');
    d.fight.drawHollow(document.createElement('canvas').getContext('2d'))
  }
  const enemies=()=>g.units.filter(a=>a.alive&&a.team===1);
  const tick=()=>{
    NOW+=TICK;tickG(g);
    for(const a of [g.player,...enemies()])assert(DT.free('hollow',a.x/d.K,a.y/d.KY),a.name+' 穿越地形');
    assert(g.player.alive,'测试角色倒地 '+cls);
    g.ev.length=0
  };
  function duel(id){
    const unit=enemies().find(a=>a.mob===id);
    assert(unit,id+' 未出现');
    assert(d.fight.pick(unit.pineActor.x,unit.pineActor.y-10));
    let fought=false,warned=false;
    for(let i=0;i<90/TICK&&unit.alive;i++){
      tick();
      fought ||= d.fight.battle();
      warned ||= g.zones.some(z=>z.s===unit.id&&z.t>=1)
    }
    assert(fought,id+' 未交战');
    assert(!unit.alive,id+' 未击败');
    if(unit.kind==='boss')assert(warned,'首领没有先给出完整的预警');
    assert(!g.zones.some(z=>z.s===unit.id),'击败后仍有预警');
    assert.equal(stamp(),original,'主线、升级或掉落被篡改');
    assert(!g.respawn.length,'不能刷取地下怪')
  }
  start(267,585);
  assert.equal(enemies().length,2);
  for(let i=0;i<3/TICK;i++)tick();
  assert(!d.fight.battle()&&!g.player.target,'骨桥边误拉');
  duel('hollow_fox');assert.equal(h.hunts,1);
  start(1401,427);
  assert.equal(enemies().length,1);
  duel('hollow_shell');assert.equal(h.hunts,3);
  start(867,137);
  assert.equal(enemies().length,0,'转镜前提前现身');
  h.mirror=1;
  for(let i=0;i<3/TICK;i++)tick();
  assert.equal(enemies().length,1,'镜子只唤醒一次');
  assert(!d.fight.battle()&&!g.player.target,'经过星台自动开怪');
  assert.equal(enemies()[0].kind,'boss');
  start(867,137);
  duel('hollow_guard');
  assert.equal(h.boss,1);
  start(867,137);
  for(let i=0;i<100;i++)tick();
  assert.deepEqual(enemies(),[],'重进已完成遭遇不能复刷');
  assert.equal(stamp(),original);
  console.log('倒悬星河',fac,cls,'两处遭遇、隐藏首领、脱离进度与重进通过')
}
(async()=>{for(const [fac,cls] of [['seal','warrior'],['star','hunter']])await sandbox(suite,{fac,cls})})()
.catch(e=>{console.error(e.stack);process.exitCode=1});
