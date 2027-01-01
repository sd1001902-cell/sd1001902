'use strict';
// node tests/raid-lands-test.cjs index.html
// 使用发布包的实际地图、寻路、周记录和刷怪数据。只在内存中创建测试角色。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function test(){
  const ch=newChar('seal','human','mage','巡使');ch.lv=40;
  const ps=charStats(ch);
  const put=(p,x,y)=>{p.x=p.px=x;p.y=p.py=y};
  // 只有指定守门人能挡住开战。后续门锁、周进度和封场用例仍清场以隔离变量。
  function sweep(g,b){
    if(!g.landForces)return;
    assert(khForceNext(g,b));
    const locked=['t_taotie','tq_gonggong'].includes(b.mob);
    assert.equal(khForceBlocked(g,b),locked,b.mob);
    if(locked){
      assert.notEqual(raidPullTarget(g)?.id,b.id);
      const was=g.player.target;
      g.player.target=b.id;
      assert(!raidCanPull(g,b,g.player));
      g.player.target=was;
      const keeper=khRaidGatekeeper(g,b);
      assert.equal(keeper.landElite,'6');keeper.alive=false;keeper.hp=0;
      assert(khForceNext(g,b)&&!khForceBlocked(g,b));
    }
    let n=0;
    while(khForceNext(g,b)){
      const e=khForceNext(g,b);assert.equal(e.pk.forceEnd,b.mob);
      e.alive=false;e.hp=0;assert(++n<55)
    }
    assert(!khForceBlocked(g,b))
  }
  function prison(heroic){
    const id='youdu',bosses=raidBosses(id);
    const make=(done=[],khLandVisit)=>newDungeon(ps,id,517,{heroic,done,khLandVisit});
    const g=make(),m=g.map;
    assert(g.ydRaid&&!g.khLand&&m===YD_MAP);
    assert.equal(g.heroic,heroic);assert.equal(g.party.length,10);
    assert.equal(g.tanks.length,2);assert.equal(g.heals.length,2);
    assert.equal(m.arenas.length,8);assert.equal(m.regions.length,4);
    assert.equal(new Set(ydRooms.map(h=>h.n)).size,16);
    assert.equal(new Set(m.packs.map(p=>p.o)).size,m.packs.length);
    assert(m.packs.length>=28&&m.packs.filter(p=>p.march).length>=13);
    for(const [i,h] of ydRooms.entries()){
      assert.equal(ydRoomName(h),h.n);assert.equal(h.reg,1+(i>>2));
      assert.equal(ydRegion(h.x,h.y),h.reg);
      if(i%2){
        const a=m.arenas[i>>1];
        assert.equal(h.boss,bosses[i>>1]);assert.equal(a.boss,h.boss);
        assert.equal(a.x,h.x);assert.equal(a.y,h.y);
        for(let j=0;j<72;j++)assert(ydInside(h.x+a.r*dcos(j*PI/36),h.y+a.r*dsin(j*PI/36)));
      }else assert(m.packs.some(pk=>pk.reg===h.reg&&dist(h,{x:(pk.at||pk.pat[0])[0],y:(pk.at||pk.pat[0])[1]})<650));
      if(h.reg>1){ydStartPath(g,h.key);assert(!g.ydDest&&!g.ydPath)}
    }
    for(const e of g.units.filter(u=>u.team===1)){
      assert(ydInside(e.x,e.y),e.name);assert(dist(g.player,e)>e.aggro);
      for(const [x,y] of e.pk?.pat||[])assert(ydInside(x+e.pkOff[0],y+e.pkOff[1]));
      assert.equal(ydLockedMob(g,e),e.pk?.o===8||(e.pk||e.arena).reg>1);
      if(ydLockedMob(g,e)){
        const hp=e.hp;engage(g,e,g.player);assert(!e.combat);
        assert.equal(dealDmg(g,g.player,e,1,{}),0);assert.equal(e.hp,hp);
      }
    }
    function facing(run){
      const b=run.bossU.find(e=>e.alive&&e.arena.reg===run.region.id);
      const angle=run.ydCP==='entry'?-PI/2:datan2(b.y-run.door.y,b.x-run.door.x);
      assert(run.party.every(u=>u.face===run.r3.head));
      assert(Math.abs(angDiff(angle,run.r3.head))<.001,'队伍朝向与复活点不符 '+run.ydCP);
    }
    // 首领既可正序也可反序。复用旧周记录，其他团本的击杀不能混入计数。
    for(let k=0;k<8;k++)for(const reverse of [false,true]){
      const order=bosses.map((b,i)=>bosses[reverse?i^1:i]),done=order.slice(0,k);
      const save=newChar('seal','human','mage','守门人');
      for(const b of [raidBosses('tianqing')[0],...done])raidMark(save,b,heroic);
      const ch2=JSON.parse(JSON.stringify(save));
      assert.equal(raidWeek(ch2,!heroic).done.length,0);
      assert.equal(DUNGEON[id].stages[raidFrom(ch2,id,heroic)].boss,bosses.find(b=>!done.includes(b)));
      const r=1+(k>>1),run=make(raidWeek(ch2,heroic).done),p=run.player;
      const cp=k%2?m.arenas.find(a=>a.boss===done[k-1]).key:ydStarts[r-1];
      assert.equal(run.ydCP,cp);assert.deepEqual(run.ydCPxy,ydNodes[cp].slice(0,2));
      assert.deepEqual(run.ydKills,done);assert.equal(run.bossU.length,8-k);
      assert.equal(run.region.id,r);assert(run.party.every(u=>dist(u,run.door)<=155));facing(run);
      assert(run.units.every(e=>!e.pk||e.pk.reg>=r));
      for(let j=1;j<=4;j++)assert.equal(!!run.gates[j],j<r);
      const b=run.bossU.find(e=>e.mob===order[k]);put(p,b.x,b.y);sweep(run,b);
      assert.equal(raidPullTarget(run),b);
      run.input.ntPullId=b.id+1;run.input.pull=1;raidMapTick(run,TICK);assert(!raidFighting(run));
      run.input.ntPullId=b.id;run.input.pull=1;raidMapTick(run,TICK);assert(b.combat);
      raidMapTick(run,3.1);
      assert(run.seal?.closed&&run.party.every(u=>u.sealIn&&ntRoomHas(run.seal.court,u.x,u.y,u.r-.01)));
      b.hp=0;b.alive=false;raidMapTick(run,TICK);
      assert(!run.seal);assert.deepEqual(run.ydKills,order.slice(0,k+1));
      assert.equal(!!run.gates[r],k%2===1);
      const clear=run.ev.filter(e=>e.k==='clear');
      assert.equal(clear.length,1);assert.equal(clear[0].boss,b.mob);assert.equal(!!clear[0].last,k===7);
      if(k===7){assert.equal(run.result,'win');continue}
      assert.equal(run.ydCP,b.arena.key);
      if(k%2){
        put(p,...ydNodes[ydStarts[r]]);raidMapTick(run,TICK);
        assert.equal(run.ydCP,ydStarts[r]);assert.equal(run.region.id,r+1);
        assert.equal(run.crownTransfer?.kind,'prison');
        for(let i=0;i<114;i++)tickG(run);
        assert(!run.crownTransfer);
      }
      ydStartPath(run,cp);assert(run.ydPath?.length);run.input.ntPullId=b.id;
      run.state='wipe';retryStage(run);
      assert.equal(run.state,'play');assert(!run.ydPath&&!run.ydDest&&!run.input.ntPullId);
      assert(run.party.every(u=>u.alive&&dist(u,run.door)<125&&ydInside(u.x,u.y)));
      assert.equal(run.door.x,run.ydCPxy[0]);assert.equal(run.door.y,run.ydCPxy[1]);
      assert(!b.alive&&run.ydKills.includes(b.mob));facing(run);
    }
    // 三处清守卫撤兵，最后一处需要亲自斩断粮索。重登不重复撤兵或串周。
    const visit=RAID_MAP.youdu.spots;assert.equal(visit.length,4);
    for(const s of visit){
      const done=bosses.slice(0,(s.reg-1)*2),run=make(done),flag=ydVisitFlags[s.key];
      const {groups}=run.ydElites,targets=groups[s.withdraw],guards=groups[s.guards[0]];
      const save=newChar('seal','human','mage','访客'),week=raidWeek(save,heroic);
      week.khLandVisit={tianqing:{sentinel:true}};
      assert(guards.length&&targets.length&&!run[flag]);assert(!ydRecord(run,save));
      put(run.player,...ydNodes[ydRooms[s.id-1].key]);assert(!ydAction(run));
      for(const e of guards){e.alive=false;e.hp=0}
      targets[0].combat=true;ydElitesTick(run,TICK);
      if(s.key==='supply'){
        assert(!ydAction(run));targets[0].combat=false;
        const a=ydAction(run);assert.equal(a?.label,s.label);
        const {x,y}=run.player;put(run.player,x+240,y);assert(!a.run());
        put(run.player,x,y);assert(a.run());assert(!a.run());
      }else{
        assert(targets.every(e=>e.alive));targets[0].combat=false;ydElitesTick(run,TICK);
      }
      assert(run[flag]&&targets.every(e=>!e.alive));assert(ydRecord(run,save));assert(!ydRecord(run,save));
      assert(week.khLandVisit.tianqing.sentinel&&week.khLandVisit.youdu[s.key]);
      assert(!raidWeek(save,!heroic).khLandVisit);
      const replay=make(done,JSON.parse(JSON.stringify(week.khLandVisit.youdu)));
      assert(replay[flag]&&replay.ydElites.groups[s.withdraw].every(e=>!e.alive));
      assert(!make(done)[flag]);
    }
    for(const mode of ['live','dead','stun','careful','standard']){
      const run=make(),{gate,patrol}=run.ydElites;
      run.landPace=['careful','standard'].includes(mode)?mode:'bold';
      put(run.player,gate.x,gate.y);engage(run,gate,run.player);ydElitesTick(run,TICK);
      run.t+=10;ydElitesTick(run,TICK);assert(!patrol.some(e=>e.combat));
      if(mode==='dead')gate.alive=false;
      if(mode==='stun')gate.stun=3;
      run.t+=2.1;ydElitesTick(run,TICK);assert.equal(patrol.every(e=>e.combat),mode==='live');
    }
    // 三道门朝向不同，沿法线用位移技能跨门。未解锁要截断，解锁后也不能穿出石桥。
    const open=make(bosses);
    for(const q of ydLocks){
      const [dx,dy]=[[0,-1],[1,0],[0,1]][q.reg-1];
      for(const run of [g,open]){
        const u={r:18,team:0,dash:{}};
        put(u,q.x-100*dx,q.y-100*dy);u.x+=200*dx;u.y+=200*dy;
        clampMap(run,u);assert.equal((u.x-q.x)*dx+(u.y-q.y)*dy>0,run===open);
        if(run===g)assert(!u.dash);
        put(u,q.x-dx*100,q.y-dy*100);u.x+=dy*400;u.y-=dx*400;
        clampMap(run,u);assert(!u.dash&&ydInside(u.x,u.y));
      }
    }
    // 每条路线实际移动到终点。测试角色禁用全自动，避免到达后自行选择下一目标。
    const p=open.player;
    for(const a of ydRooms)for(const b of ydRooms)if(a!==b){
      put(p,...ydNodes[a.key]);ydStartPath(open,b.key);assert(open.ydPath?.length);
      const tag=a.n+'→'+b.n;
      for(let i=0;i<5000&&open.ydPath;i++){
        p.mx=p.my=0;ydStep(open);open.t+=TICK;
        p.px=p.x;p.py=p.y;p.x+=p.mx*8;p.y+=p.my*8;clampMap(open,p);
        assert(len2(p.x-p.px,p.y-p.py)<8.1&&ydInside(p.x,p.y),tag);
      }
      const [x,y]=ydNodes[b.key];assert(!open.ydPath&&len2(p.x-x,p.y-y)<=44,tag+' 卡在 '+[p.x,p.y]);
    }
  }
  for(const heroic of [false,true])for(const id of ['youdu','tianqing']){
    if(id==='youdu'){prison(heroic);continue}
    const make=(done=[],khLandVisit)=>newDungeon(ps,id,517,{heroic,done,khLandVisit});
    const bosses=raidBosses(id),start=make(),m=start.map;
    assert.equal(bosses.length,8);
    assert.equal(new Set(m.zones.map(z=>z.n)).size,16);
    assert.equal(m.spots.length,4);
    assert.equal(start.district,1);
    assert.equal(khLandOffer(start),null);
    assert(!raidFighting(start));
    for(const [i,z] of m.zones.entries()){
      assert.equal(khLandAt(m,z.x,z.y),z);
      assert.equal(khLandAt(m,...z.nav),z);
      assert.equal(z.reg,Math.floor(i/4)+1);
      assert.equal(ntAtlasLock(start,z)!=='',z.reg>1);
      if(z.boss){
        const a=m.arenas.find(a=>a.boss===z.boss);
        assert.equal(a.zone,z.id);
        assert(a.r<Math.min(z.w,z.h)/2);
        assert.equal(a.boss,bosses[(z.id/2)-1]);
      }else{
        assert(m.packs.some(p=>p.land===z.id));
        if(z.spot)assert.equal(khLandAt(m,z.spot.x,z.spot.y),z);
      }
    }
    for(const e of start.units.filter(e=>e.pk)){
      assert.equal(khLandAt(m,e.x,e.y).id,e.pk.land);
      for(const [x,y] of e.pk.pat||[])assert.equal(khLandAt(m,x+e.pkOff[0],y+e.pkOff[1]).id,e.pk.land);
      if(e.pk.reg!==1)assert(!khLandCanEngage(start,e));
      assert(dist(start.player,e)>e.aggro);
    }
    function facing(g){
      const b=g.bossU.find(e=>e.alive&&e.arena.reg===g.region.id);
      const z=m.zones[b.arena.zone-2],d=g.door;
      assert(g.party.every(p=>p.face===g.r3.head));
      assert(Math.abs(angDiff(g.r3.head,datan2(z.y-d.y,z.x-d.x)))<.001);
    }
    // 恢复各阶段进度，含同区先打第二王；复活、换人坐标与入场点同步。
    for(let k=0;k<8;k++){
      const done=bosses.slice(0,k),g=make(done),r=m.regions[Math.floor(k/2)];
      assert.equal(g.region,r);assert.equal(g.bossU.length,8-k);
      assert(g.party.every(p=>dist(p,g.door)<125));facing(g);
      assert.equal(khLandLock(g,m.zones[2*k]),'');
      assert(g.units.every(e=>!e.pk||!e.alive||!done.includes(e.pk.end)));
      const b=g.bossU[k%2?0:1];
      put(g.player,b.x,b.y);sweep(g,b);
      assert.equal(raidPullTarget(g),b);
      g.input.ntPullId=b.id+1;g.input.pull=1;raidMapTick(g,TICK);
      assert(!raidFighting(g));
      g.input.ntPullId=b.id;g.input.pull=1;raidMapTick(g,TICK);
      assert(b.combat);
      raidMapTick(g,3.1);
      assert(g.seal?.closed&&g.party.every(p=>p.sealIn&&dist(p,g.seal)<=g.seal.r-p.r+.01));
      // 直接开怪也会创建三祝。沉祝先倒仍锁在本区，三祝全灭才能使用云渡。
      if(b.mob==='tq_chen'&&g.bp?.id==='tq_chen'){
        const council=m7Council(g,b);
        assert.equal(council.length,3);
        kill(g,b,g.player);raidMapTick(g,TICK);
        assert(b.m7down&&g.seal&&!khLandAction(g));
        for(const u of council.slice(1))kill(g,u,g.player);
        mech7Tick(g,TICK);
      }else kill(g,b,g.player);
      assert(!b.alive);
      raidMapTick(g,TICK);
      assert(!g.seal);assert(khLandFlags(g)[b.mob]);
      assert.equal(!!g.gates[r.id],k%2===1);
      if(k===7){assert.equal(g.result,'win');continue}
      if(k%2){
        const a=khLandAction(g);assert(a&&a.run());assert(!a.run());
        assert.equal(g.region.id,r.id);assert.equal(g.crownTransfer?.kind,'cloud');
        for(let i=0;i<204;i++)tickG(g);
        assert(!g.crownTransfer);assert.equal(g.region.id,r.id+1);
      }else{
        assert(!khLandAction(g));assert.equal(g.door.x,b.x);assert.equal(g.door.y,b.y);
        const replay=make([...done,b.mob]);
        facing(replay);assert.equal(replay.door.x,b.x);assert.equal(replay.door.y,b.y);
      }
      g.ntRoute={};g.input.ntPullId=b.id;raidRespawn(g);
      assert(!g.ntRoute&&!g.input.ntPullId);
      assert(g.party.every(p=>dist(p,g.door)<125));facing(g);
    }
    // 互动必须清守军、在原地、脱战。只撤目标编队，周内续打保留效果。
    const week=raidWeek(ch,heroic);
    assert(!week.khLandVisit?.[id]);
    for(const s of m.spots){
      const done=bosses.slice(0,(s.reg-1)*2),g=make(done),{groups}=g.khLand;
      const patrol=groups[s.withdraw];assert(patrol?.length);
      put(g.player,...m.zones[s.id-1].nav);
      for(let i=0;i<200&&!navTo(g,g.player,s.x,s.y,100);i++){
        const p=g.player;p.px=p.x;p.py=p.y;p.x+=p.mx*8;p.y+=p.my*8;clampMap(g,p);
      }
      assert(dist(g.player,s)<=100);assert(!khLandAction(g));
      for(const k of s.guards)for(const u of groups[k]){u.alive=false;u.hp=0}
      const a=khLandAction(g);assert.equal(a?.label,s.label);
      put(g.player,...m.zones[s.id-1].nav);assert(!a.run());
      put(g.player,s.x,s.y+90);patrol[0].combat=true;assert(!a.run());patrol[0].combat=false;
      assert(a.run());assert(!a.run());
      assert(patrol.every(u=>!u.alive));assert(!groups[s.withdraw]);
      assert(khLandFlags(g)[s.key]);assert(khLandRecord(g,ch));assert(!khLandRecord(g,ch));
      const replay=make(done,week.khLandVisit[id]);
      assert(khLandFlags(replay)[s.key]);assert(!replay.khLand.groups[s.withdraw]);
      assert(!khLandFlags(make(done))[s.key]);
    }
    // 援军来自活着的另一批巡逻怪，压住发令者可以打断。
    for(const event of start.khLand.calls)for(const mode of ['live','dead','stun','careful','standard']){
      const pk=event.leader.pk,g=make(bosses.slice(0,(pk.reg-1)*2));
      const call=g.khLand.calls.find(c=>c.order===event.order),lead=call.leader;
      const patrol=g.khLand.groups[call.order];
      g.landPace=['careful','standard'].includes(mode)?mode:'bold';
      put(g.player,lead.x,lead.y);engage(g,lead,g.player);khLandTick(g);
      g.t+=10;khLandTick(g);assert(!patrol.some(e=>e.combat));
      if(mode==='dead')lead.alive=false;
      if(mode==='stun')lead.stun=2;
      g.t+=1.1;khLandTick(g);
      const together=mode==='live'||mode==='standard'&&lead.pk.forceKind!=='elite'&&patrol[0].pk.forceKind!=='elite';
      assert.equal(patrol.every(e=>e.combat),together);
    }
    // 关门不可闪现穿过；开门后也必须走门洞。
    const open=make(bosses.slice(0,7));
    for(const w of m.walls.filter(w=>w.gate)){
      const h=w.a==='h',c=w.gate.c;
      for(const g of [start,open])for(const off of [0,280])for(const sign of [-1,1]){
        const p={r:15},a=w.at+sign*100,b=w.at-sign*100;
        put(p,h?c+off:a,h?a:c+off);if(h)p.y=b;else p.x=b;
        clampMap(g,p);assert.equal(Math.sign((h?p.y:p.x)-w.at),(g===open&&!off)?-sign:sign);
      }
    }
    // 逐步往返所有分区，穿门、拐角与绕行地标都不能卡住或瞬移。
    for(const a of m.zones)for(const b of m.zones)if(a!==b){
      const u={r:18,team:0},[x,y]=b.nav;
      put(u,...a.nav);
      for(let i=0;i<3500;i++){
        if(navTo(open,u,x,y,9))break;
        u.px=u.x;u.py=u.y;u.x+=u.mx*8;u.y+=u.my*8;clampMap(open,u);
        assert(len2(u.x-u.px,u.y-u.py)<8.1,id+' '+a.n+'→'+b.n+' '+JSON.stringify(u));
      }
      assert(len2(u.x-x,u.y-y)<=9,id+' '+a.n+'→'+b.n+' 卡在 '+Math.round(u.x)+','+Math.round(u.y));
    }
  }
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:180000});
console.log('幽都狱、天倾墟普通与英雄通过，32 区、960 条有向路线、门锁、支线、呼援、封场、灭团及周进度。');
