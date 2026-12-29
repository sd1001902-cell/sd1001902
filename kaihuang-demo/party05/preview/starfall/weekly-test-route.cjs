'use strict';
// 此函数由 weekly-test.cjs 序列化到游戏闭包中。只允许通过点怪和按键入口操作。
module.exports=function weeklyRoute(g,r,active,round){
  const {tw:q,ks:k,player:p,party:team}=g;
  assert.equal(g.dgId,'ruins');assert.equal(rooms.length,14);assert.equal(rooms[q.where].zone,2);
  assert.equal(groups.length,3+groups.filter(s=>s[3]).length);
  r.available=groups.reduce((n,s)=>n+s[3],0);assert(r.available>=KS_NEED);
  r.groupHP=g.units.filter(u=>u.team===1).map(u=>[u.twIdx,u.mob,u.hpMax]);
  assert.equal(r.groupHP.length,groups.reduce((n,s)=>n+s[4].trim().split(/\s+/).length,0));
  r.bossHP=Object.fromEntries(g.units.filter(e=>e.kind==='boss').map(e=>[e.mob,e.hpMax]));
  r.guardGroups=g.units.filter(u=>u.twGuard).map(u=>u.twIdx);
  Object.assign(r,{route:[],tail:null,clicks:0,aggro:[],maxOwn:0,maxFoe:0,ownFar:0,chaseFar:0});
  // 沿用广场、栈道、山门、朱厌、矿洞破墙、暗河、诸怀、长阶、观星殿、巨像。
  // 依地标与组号固定路线。不得按词缀、胜负或本轮调整改变按键策略。
  const targets=r.order==='direct'?[12,7,15].map(z=>q.bossGroups[z]):[[2,0],[2,1],[5,0],[5,1],[6,0],[6,1],[7,0],[8,0],[8,1],[9,0],[9,1],
    [11,0],[11,1],[12,0],[13,0],[13,1],[14,1],[14,0],[15,0]].map(([zone,j])=>{
      const i=groups.findIndex(s=>rooms[s[0]].zone===zone&&s.pack===j);
      assert(i>=0,'未找到指路组 '+zone+'/'+j);return i
    });
  function navigate(){
    g.input.mx=g.input.my=0;
    if(g.state!=='play'||!p.alive||p.cast||q.aim||q.destination)return;
    const i=targets.find(i=>!q.beaten[i]);
    if(i!=null&&rooms[groups[i][0]].zone===11&&!q.wall.open)return;
    const e=i==null?tgNearbyPack(g):q.packs[i].find(m=>tgCanPull(g,m));
    if(e){tgTarget(e);g.input.target=e.id;r.clicks++}
  }
  const seen=new Set();
  let bossSec=0,was=false;
  function monitor(){
    if(g.pull&&q.activeBoss!=null)bossSec+=TICK;
    if(g.pull&&!was)r.aggro.push([round(ksTime(g)),q.next,rooms[q.where].name,g.boss?.mob||'mob']);
    was=g.pull;
    if(g.boss?.mob==='golem')assert(tgSummitOpen(q),'未过两翼先开巨像');
    for(let i=0;i<q.beaten.length;i++)if(q.beaten[i]&&!seen.has(i)){
      seen.add(i);
      const loc=rooms[groups[i][0]];
      const rec={time:round(ksTime(g)),sup:k.sup,i,name:loc.name,boss:!!TW_BOSS_STAGE[loc.zone],dead:k.deaths};
      r.route.push(rec);
      if(loc.zone===15)r.tail={...rec,packs:seen.size-3}
    }
  }
  // 远处点怪尚未接战，契兽可能在主人身边。和主人、交战目标都相隔 700 码才计入掉队。
  function petFar(u,chase,dt){
    if(!u.alive||!u.pet)return false;
    const owner=dist(u,u.pet),target=chase?.alive?dist(chase,u.pet):0;
    r.maxOwn=Math.max(r.maxOwn,Math.round(owner));r.maxFoe=Math.max(r.maxFoe,Math.round(target));
    if(owner>700)r.ownFar+=dt;
    if(target>700)r.chaseFar+=dt;
    return owner>700&&!(chase?.alive&&chase.combat&&!chase.reset&&target<=700)
  }
  // 每 0.2 秒观察当前目标与移动。独立统计小怪和首领战，重叠状态不相加。
  const counters=()=>team.map(()=>({alive:0,move:0,cast:0,ready:0,low:0,noTarget:0,far:0,hidden:0,elapsed:0}));
  r.activity={boss:counters(),packs:counters()};
  function sample(dt){
    if(!g.pull)return;
    const tracks=q.activeBoss!=null?r.activity.boss:r.activity.packs;
    team.forEach((u,j)=>{
      if(!u.alive)return;
      const t=g.byId[u.target],a=tracks[j];
      a.alive+=dt;
      if(Math.abs(u.mx)+Math.abs(u.my)>.05)a.move+=dt;
      if(u.cast)a.cast+=dt;
      if(!u.cast&&u.gcd<=0&&!u.stun)a.ready+=dt;
      if(u.res<u.resMax*.1)a.low+=dt;
      if(!t?.alive||t.team!==1||!t.combat){a.noTarget+=dt;return}
      const d=dist(u,t)-t.r,cap=CLS[u.cls].auto?.melee?u.r+MELEE_R:CLS[u.cls].rng;
      if(d>cap)a.far+=dt;
      if(!twFree(g,...plane(u),...plane(t)))a.hidden+=dt;
      a.elapsed+=d*dt
    })
  }
  function verify(expected){
    const ids=r.bosses.map(b=>b[0]);
    assert.deepEqual([...ids].sort(),[...expected].sort(),'三王有遗漏或重复');
    assert.equal(ids.at(-1),'golem');
    if(r.order==='direct')assert.deepEqual(ids,['tusk','badger','golem'],'东起直点顺序有误');
    assert.deepEqual(Object.keys(r.bossHP).sort(),[...expected].sort());
    assert.equal(r.route.filter(x=>x.boss).length,3);
    assert.equal(r.route.at(-1).sup,KS_NEED);
    assert(r.tail&&k.sup===KS_NEED);
    if(active)assert(r.inputs.press>0&&r.clicks>0,'未模拟按键或指路');
    else assert.equal(r.clicks,0)
  }
  function finish(){
    r.combatBoss=round(bossSec);r.beforeStart=round(k.t0);r.elapsed=round(g.t);
    r.packs=r.route.filter(s=>!s.boss).length;r.wall=q.wall.by;r.relay=q.relay;
    r.ownFar=round(r.ownFar);r.chaseFar=round(r.chaseFar);
    for(const a of [...r.activity.boss,...r.activity.packs]){
      a.distance=a.elapsed/Math.max(TICK,a.alive-a.noTarget);delete a.elapsed;
      for(const key of Object.keys(a))a[key]=round(a[key])
    }
    if(r.tail){
      r.extraPacks=r.packs-r.tail.packs;
      r.extraSeconds=round(ksTime(g)-r.tail.time)
    }
  }
  return {navigate,monitor,petFar,sample,verify,finish}
}
