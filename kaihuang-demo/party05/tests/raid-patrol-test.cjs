'use strict';
// Independent source regression. Never modifies the deployed bundle.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function expand(name){return fs.readFileSync(__dirname+'/../src/'+name,'utf8').replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const raw=expand('game.js');
function test(){
  const ch=newChar('seal','human','mage','巡使');ch.lv=40;
  const ps=charStats(ch);
  const put=(p,x,y)=>{p.x=p.px=x;p.y=p.py=y};
  let n=0;
  for(const heroic of [false,true])for(const id of ['youdu','tianqing','night']){
    const fresh=(done=[])=>newDungeon(ps,id,517,{heroic,done});
    {
      const g=fresh(),army=g.landForces||g.courtMarch;
      const keeper=g.units.filter(e=>e.name?.startsWith('守门·'));
      assert.equal(keeper.length,1,id+' gatekeeper name');
      assert.equal(g.bossU.filter(b=>khRaidGatekeeper(g,b)===keeper[0]).length,1);
      const first=g.bossU[0],p=g.player;
      put(p,first.arena.x,first.arena.y);g.region=regionAt(g.map,p.x,p.y);
      for(let i=0;i<20;i++){
        g.t+=.5;
        if(g.landForces)khForceTick(g);else ntLifeTick(g,TICK);
        assert(!army.recall&&!raidFighting(g),id+' no remote pull at boss');
      }
      if(g.courtMarch){
        const a=g.ntLife.groups.checkpoint;
        assert(!ntCourtAdvance(g,a[0].pk,a));
        put(p,a[0].x,a[0].y);ntCourtMarchTick(g);
        assert(a[0].combat,'T3 ordinary proximity');
        assert(!g.ntLife.groups.marshal.some(e=>e.combat),'T3 no chain');
      }
    }
    for(const mode of ['join','leave','preclear','busy','far']){
      const g=fresh(raidBosses(id).slice(0,id==='youdu'?3:id==='night'?1:2));
      const army=g.landForces||g.courtMarch,pk=army.watch,team=pk.team||g.ntLife.groups[pk.life];
      const b=g.bossU.find(b=>b.mob===(pk.forceEnd||'nt_'+pk.end)),p=g.player;
      const near=g.ydRaid?[1710,-5780]:g.khLand?[-2250,267]:[-2730,1160];
      if(g.ydRaid)for(const e of team){
        const [dx,dy]=e.pkOff,[start,end]=pk.pat;
        assert(ydFree(start[0]+dx,start[1]+dy,end[0]+dx,end[1]+dy,e.r),'entire patrol segment walkable');
        put(e,end[0]+dx,end[1]+dy)
      }
      put(p,...near);g.region=regionAt(g.map,p.x,p.y);
      assert(raidInRoom(b.arena,p));
      assert(team.every(e=>dist(e,p)>e.aggro)&&team.some(e=>dist(e,p)<320),'inside warning band');
      const at=t=>{g.t=t;if(g.landForces)khForceTick(g);raidMapTick(g,TICK)};
      const active=()=>g.units.filter(v=>v.pk&&v.team===1&&v.alive&&v.combat);
      if(mode==='preclear')for(const e of team)m7Gone(e);
      if(mode==='far')put(p,b.arena.x,b.arena.y);
      if(mode==='busy'){
        const other=g.units.find(v=>v.pk!==pk&&v.alive&&v.team===1&&v.pk?.reg===pk.reg&&
            (v.pk.forceEnd===b.mob||v.pk.end&&'nt_'+v.pk.end===b.mob)&&!v.courtReserve);
        assert(other);engage(g,other,g.tank);assert(other.combat,id+' carryover source');
      }
      at(1);
      if(mode==='join')assert(g.ev.some(v=>!v.bad&&v.text?.includes('可先杀')),id+' prewarning');
      assert.equal(raidPullTarget(g)?.id,b.id,id+'/'+mode+' target boss');
      g.input.pull=1;at(2);at(2.1);at(2.2);
      assert(g.seal?.closed&&g.seal.b===b.id,id+' sealed');
      assert(!team.some(e=>e.combat));
      if(mode==='join'||mode==='leave')assert(g.ev.some(v=>!v.bad&&v.dur===5&&v.text?.includes('5秒内远离')),id+' 5s warning');
      if(mode==='leave')put(p,b.arena.x,b.arena.y);
      at(3);
      if(mode==='leave'){
        assert(g.ev.some(v=>v.ok&&v.text?.includes('已避开')));
        put(p,...near);
      }
      at(6.9);
      assert(!team.some(e=>e.combat),id+' no early pull');
      const before=g.units.length;
      at(7.5);at(8);at(9);
      if(mode==='join'){
        assert.equal(g.raidPatrol?.joined===pk,true,id+' patrol joins');
        assert(team.every(e=>e.combat&&raidInsideSeal(g.seal,e)&&e.threat[g.tank.id]>0),id+' escort + threat');
        assert.equal(active().length,team.length,id+' one existing pack');
        assert.equal(g.units.length,before);
        assert.equal(g.ev.filter(v=>v.text?.includes('巡逻队参战')).length,1);
        if(g.ntLife)assert(ntLifeCanEngage(g,team[0]));
        if(g.khLand)assert(khLandCanEngage(g,team[0]));
        b.alive=false;at(10);
        assert(team.every(v=>v.alive&&v.combat),id+' boss death leaves fighting pack');
      }else{
        assert(!g.raidPatrol?.joined&&!team.some(e=>e.combat),id+' skip '+mode);
        if(mode==='busy')assert(active().length>0);
        if(mode==='leave'){
          at(15);assert(!g.raidPatrol?.joined&&!team.some(e=>e.combat),id+' no re-alert');
        }
      }
      n++;
    }
    console.log(id,heroic?'英雄':'普通','通过');
  }
  console.log(n+' 组巡逻分支 + 6 组绕行与守门判定通过');
}
const env={assert,console,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:180000});
