'use strict';
// node tests/crag-paths-test.cjs index.html
// 直接运行构建中的地图与战斗代码。全分区两两路线、进度门与周记录另见 raid-lands-test。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function test(){
  const ch=newChar('seal','human','mage','巡使');ch.lv=40;
  const ps=charStats(ch),id='tianqing',bosses=raidBosses(id);
  const make=(k=0,heroic=false)=>newRaid(ps,id,517,{heroic,done:bosses.slice(0,k)});
  const g=make(),m=g.map,open=make(7);
  const put=(u,x,y)=>{u.x=u.px=x;u.y=u.py=y};
  const onFloor=(u,tag)=>assert(cragCell(m,u.x,u.y,u.r),tag+' '+u.x+','+u.y);
  function step(run,u){
    u.px=u.x;u.py=u.y;
    u.x+=u.mx*u.spd*TICK;u.y+=u.my*u.spd*TICK;
    if(u.mx||u.my){u.face=datan2(u.my,u.mx);u.moving=1}
    clampMap(run,u);onFloor(u,u.name);
  }
  assert.equal(m.cragWays.length,16);
  for(const z of m.zones){
    assert.equal(cragCell(m,...z.nav,20),z);
    if(z.spot)assert.equal(cragCell(m,z.spot.x,z.spot.y,z.spot.r),z);
  }
  for(const e of g.units){
    onFloor(e,e.name);
    for(const [x,y] of e.pk?.pat||[])onFloor({x:x+e.pkOff[0],y:y+e.pkOff[1],r:e.r},e.name);
  }
  for(const w of m.cragWays){
    const x=(w.x+w.X)/2,y=(w.y+w.Y)/2;
    assert.equal(cragCell(m,x,y,18),w);
    for(const side of [-1,1]){
      const u={r:18,team:0,dash:{}};
      put(u,x,y);u.x+=side*w.dy/w.l*380;u.y-=side*w.dx/w.l*380;
      clampMap(open,u);onFloor(u,'冲刺出桥');
      assert(!u.dash&&Math.abs(len2(u.x-x,u.y-y)-(w.r-u.r))<.1);
    }
  }
  // 入场、重整与首领封场。外圈可移动到旧圆外，但不能沿桥离开。
  for(const heroic of [false,true])for(let k=0;k<8;k++){
    const run=make(k,heroic),p=run.player,b=run.bossU[0],a=b.arena,z=m.zones[a.zone-1];
    for(const u of run.party)onFloor(u,'进场');
    raidRespawn(run);for(const u of run.party)onFloor(u,'重整');
    put(p,a.x,a.y);run.input.pull=1;raidMapTick(run,TICK);raidMapTick(run,TICK);
    assert(run.seal?.closed&&run.seal.court===a&&a.edges===z.edges);
    const F=fightBox(run),length=boxReach(F,a.x,a.y,0,p.r);
    assert(length>a.r-p.r&&inBox(F,a.x+length-1,a.y,p.r));
    p.x=a.x+length-1;clampMap(run,p);assert.equal(p.x,a.x+length-1);
    const w=z.bridges[0];put(p,a.x,a.y);p.x=(w.x+w.X)/2;p.y=(w.y+w.Y)/2;
    clampMap(run,p);assert(ntRoomHas(a,p.x,p.y,p.r));
  }
  // 在断崖两边不能直接开怪。开打后，守军能从桥口追上玩家并沿桥返回。
  const e=g.units.find(u=>u.pk?.o===2),p=g.player;
  put(e,e.hx,1750);put(p,1320,1750);
  assert(!khLandCanEngage(g,e)&&raidPullTarget(g)!==e);
  put(p,e.x,e.y);engage(g,e,p);assert(e.combat);
  put(p,1320,1750);e.abil=[];
  for(let i=0;i<280&&dist(e,p)>60;i++){mobAI(g,e,TICK);step(g,e)}
  assert(dist(e,p)<=60);
  mobReset(g,e);
  for(let i=0;i<280&&e.reset;i++){mobAI(g,e,TICK);step(g,e)}
  assert(!e.reset&&len2(e.x-e.hx,e.y-e.hy)<12);
  // 随队走过三道门、最后的回环以及支路转角。
  const leader=open.player;
  khLandMove(open,m.regions[0],true);
  for(const z of m.zones){
    let arrived=false;
    for(let i=0;i<1000&&!arrived;i++){
      leader.mx=leader.my=0;arrived=navTo(open,leader,...z.nav,9);step(open,leader);
      for(const u of open.party)if(u!==leader){u.mx=u.my=0;raidFollow(open,u,leader);step(open,u)}
    }
    assert(arrived&&open.party.every(u=>dist(leader,u)<550),'落队 '+z.n);
  }
}
const env={assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:60000});
console.log('天倾墟通过 16 座桥、普通及英雄 8 首领整屋封场、复活、巡逻、追击、返程和十人过桥。');
