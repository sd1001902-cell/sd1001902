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
  for(const heroic of [false,true])for(const id of ['youdu','tianqing']){
    const make=(done=[],khLandVisit)=>newRaid(ps,id,517,{heroic,done,khLandVisit});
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
      put(g.player,b.x,b.y);
      assert.equal(raidPullTarget(g),b);
      g.input.ntPullId=b.id+1;g.input.pull=1;raidMapTick(g,TICK);
      assert(!raidFighting(g));
      g.input.ntPullId=b.id;g.input.pull=1;raidMapTick(g,TICK);
      assert(b.combat);
      raidMapTick(g,3.1);
      assert(g.seal?.closed&&g.party.every(p=>p.sealIn&&dist(p,g.seal)<=g.seal.r-p.r+.01));
      b.hp=0;b.alive=false;raidMapTick(g,TICK);
      assert(!g.seal);assert(khLandFlags(g)[b.mob]);
      assert.equal(!!g.gates[r.id],k%2===1);
      if(k===7){assert.equal(g.result,'win');continue}
      if(k%2){
        const a=khLandAction(g);assert(a&&a.run());assert(!a.run());
        assert.equal(g.region.id,r.id+1);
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
    for(const event of start.khLand.calls)for(const mode of ['live','dead','stun']){
      const pk=event.leader.pk,g=make(bosses.slice(0,(pk.reg-1)*2));
      const call=g.khLand.calls.find(c=>c.order===event.order),lead=call.leader;
      const patrol=g.khLand.groups[call.order];
      put(g.player,lead.x,lead.y);engage(g,lead,g.player);khLandTick(g);
      g.t+=10;khLandTick(g);assert(!patrol.some(e=>e.combat));
      if(mode==='dead')lead.alive=false;
      if(mode==='stun')lead.stun=2;
      g.t+=1.1;khLandTick(g);
      assert.equal(patrol.every(e=>e.combat),mode==='live');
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
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:30000});
console.log('幽都狱、天倾墟普通与英雄通过，32 区、960 条有向路线、门锁、支线、呼援、封场、灭团及周进度。');
