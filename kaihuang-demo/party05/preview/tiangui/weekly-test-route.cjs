'use strict';
// 序列化进 05 测试闭包，和游戏共用同一份地图、队伍、时钟。只经指路、点怪入口操作。
module.exports=function weeklyRoute(g,r,active,round){
  const {tw:q,ks:k,player:p}=g,west=r.order.startsWith('west'),auto=r.order==='auto';
  const order=west?[7,12,15]:[12,7,15],snow=r.order.endsWith('snow');
  const via=snow?8:r.order.endsWith('bridge')?9:0;
  const phases=west?[[[2,0],[5,0]],[[6,0],[9,0],[10,0]],[[11,0],[14,0]]]:
    [[[2,0],[3,0]],[[10,0],[8,0],[8,1],[6,0]],[[11,1],[13,0]]];
  const targets=phases.map(part=>part.map(([zone,index])=>{
    const i=groups.findIndex(s=>rooms[s[0]].zone===zone&&s.pack===index);
    assert(i>=0,'指路怪组不存在 '+zone+'/'+index);return i
  }));
  assert.equal(g.dgId,'tiangui');assert.equal(rooms.length,14);assert.equal(rooms[q.where].zone,2);
  assert.equal(groups.length,26);
  r.available=groups.reduce((n,s)=>n+s[3],0);assert(r.available>=KS_NEED);
  r.groupHP=g.units.filter(u=>u.team===1).map(u=>[u.twIdx,u.mob,u.hpMax]);
  assert.equal(r.groupHP.length,groups.reduce((n,s)=>n+s[4].trim().split(/\s+/).length,0));
  r.guardGroups=g.units.filter(u=>u.twGuard).map(u=>u.twIdx);
  Object.assign(r,{route:[],tail:null,clicks:0,points:0,lines:[],aggro:[],eggs:[],over:[],
    maxOwn:0,maxFoe:0,ownFar:0,chaseFar:0,track:[],maxPhase:0});
  const seen=new Set();
  let crossed=false,lastPack=0,maxGap=0,bossSec=0,eggAt=null,was=false;
  function navigate(){
    if(auto||g.state!=='play'||g.pull||!p.alive||p.cast)return;
    if(active)g.input.mx=g.input.my=0;
    if(q.aim||q.destination)return;
    const n=order.filter(z=>q.beaten[q.bossGroups[z]]).length,z=order[n];
    if(n===1&&via&&!crossed){
      tgWalkTo(g,...rooms.find(room=>room.zone===via).center);r.points++;return
    }
    const i=z&&r.order.endsWith('packs')&&k.sup<KS_NEED?targets[n].find(i=>!q.beaten[i]):null;
    // 指路的自动队伍自行补怪。按键模拟没有全自动寻怪，需要继续点选地图上的就近怪组。
    const goal=z?q.packs[i??q.bossGroups[z]].find(e=>tgCanPull(g,e)):active?tgNearbyPack(g):null;
    if(goal){tgTarget(goal);g.input.target=goal.id;r.clicks++}
  }
  function monitor(){
    if(!g.pull||via&&!crossed){
      const [x,y]=tgUV(...plane(p));
      if(via&&q.beaten[q.bossGroups[order[0]]]&&!q.beaten[q.bossGroups[order[1]]]&&
         Math.abs(x-768)<55&&Math.abs(y-(snow?702:1212))<(snow?58:30))crossed=true;
      const [a,b]=r.lines.at(-1)||[0,0];
      if(!g.pull&&Math.hypot(x-a,y-b)>50)r.lines.push([Math.round(x),Math.round(y)])
    }
    if(g.pull&&q.activeBoss!=null)bossSec+=TICK;
    if(g.pull&&!was)r.aggro.push([round(ksTime(g)),rooms[q.where].name,g.boss?.mob||'mob']);
    was=g.pull;
    if(g.boss?.mob==='tg_jiufeng')assert(tgSummitOpen(q),'未击败前两王先开九凤');
    if(g.boss?.m6egg){
      assert(g.boss.alive&&!q.beaten[q.bossGroups[15]]&&!k.done,'火茧提前计胜');
      if(eggAt===null)eggAt=ksTime(g)
    }else if(eggAt!==null){r.eggs.push(round(ksTime(g)-eggAt));eggAt=null}
    if(g.state==='play')maxGap=Math.max(maxGap,g.t-lastPack);
    for(let i=0;i<q.beaten.length;i++)if(q.beaten[i]&&!seen.has(i)){
      seen.add(i);lastPack=g.t;
      const loc=rooms[groups[i][0]];
      const rec={time:round(ksTime(g)),sup:k.sup,i,name:loc.name,boss:!!TW_BOSS_STAGE[loc.zone],dead:k.deaths};
      r.route.push(rec);
      if(loc.zone===15)r.tail={...rec,packs:seen.size-3}
    }
  }
  // 远目标可能尚在地图另一侧。宠物在主人附近，或已赶到正在交战的目标附近，均属正常。
  // 单侧超过 700 码仅采样，连续 5 秒两边都不在才沿用原测试的掉队断言。
  function petFar(u,chase,dt){
    if(!u.alive||!u.pet)return false;
    const owner=dist(u,u.pet),target=chase?.alive?dist(chase,u.pet):0;
    r.maxOwn=Math.max(r.maxOwn,Math.round(owner));r.maxFoe=Math.max(r.maxFoe,Math.round(target));
    if(owner>700)r.ownFar+=dt;
    if(target>700)r.chaseFar+=dt;
    if(g.tick%30===1&&(owner>700||target>700))
      r.track.push([round(ksTime(g)),u.cls,Math.round(owner),Math.round(target),chase?.mob,!!chase?.combat,rooms[q.where].name]);
    return owner>700&&!(chase?.alive&&chase.combat&&!chase.reset&&target<=700)
  }
  // 记录最长阶段，并沿用原有的 270 秒停滞保护。
  function observe(phaseAt){
    r.maxPhase=Math.max(r.maxPhase,round(g.t-phaseAt));
    if(g.t-phaseAt>=270&&r.over.at(-1)?.key!==phaseAt)
      r.over.push({key:phaseAt,at:round(ksTime(g)),where:rooms[q.where].name,boss:g.boss?.mob,hp:g.boss?.hp,dead:k.deaths})
    assert(g.t-phaseAt<270,'同一阶段持续 270 秒仍未完成')
  }
  function verify(expected){
    const ids=r.bosses.map(b=>b[0]);
    assert.deepEqual([...ids].sort(),[...expected].sort(),'三王有遗漏或重复');
    assert.equal(ids.at(-1),expected.at(-1));
    assert(r.tail&&k.sup===KS_NEED&&r.events.m6egg>0);
    assert(r.tail.sup>=KS_NEED*.8&&r.tail.sup<=KS_NEED,'正常路线九凤破茧时镇压未达 80% 至 100%');
    assert.equal(r.guardGroups.length,7,'20 层头领组数变化');
    assert.equal(r.route.filter(x=>x.boss).length,3);
    assert.equal(r.route.at(-1).sup,KS_NEED);
    if(auto)assert.equal(r.clicks+r.points,0);
    else assert.equal(ids[0],expected[west?0:1]);
    if(via)assert(crossed&&r.visits.some(i=>rooms[i].zone===via),'未经过指定栈桥或雪道');
    if(active)assert(r.inputs.press>0,'未模拟按键')
  }
  function finish(){
    r.combatBoss=round(bossSec);r.beforeStart=round(k.t0);r.elapsed=round(g.t);
    r.maxGap=round(maxGap);r.packs=r.route.filter(s=>!s.boss).length;
    r.ownFar=round(r.ownFar);r.chaseFar=round(r.chaseFar);
    if(r.tail){
      r.extraPacks=r.packs-r.tail.packs;
      r.extraSeconds=round(ksTime(g)-r.tail.time)
    }
  }
  return {navigate,monitor,petFar,observe,verify,finish}
}
