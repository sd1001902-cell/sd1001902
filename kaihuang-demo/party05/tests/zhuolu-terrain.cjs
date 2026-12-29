'use strict';
// node tests/zhuolu-terrain.cjs index.html
// 真实构建入口、内存角色。检查路线经过画中石阶，只有“能到”不足以排除绕山。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','hunter','逐鹿试行');ch.lv=35;
  ch.ridgeV1={id:'g10',main:31,mode:0,last:{g:{id:'g10'}}};
  assert(addChar(ch));assert(await Ridge.QL.enter('zhuolu',true));
  const {QL:L,Journey:J,QGeo:geo,QPts:pts,QXY:point}=Ridge;
  const area=Object.keys(pts).filter(k=>k[0]==='g'),free=p=>geo.free(p.x,p.y),clear=(p,q)=>geo.clear(p.x,p.y,q.x,q.y);
  assert.equal(area.length,18);
  for(const id of area){
    const origin=L.spawn(id);
    assert(free(pts[id])&&free(origin));
    for(const [x,y] of [...pts[id].units,...pts[id].wild])assert(free(point(id,x,y)),id+' 地物脚点 '+x+','+y);
    for(const dst of Object.values(pts).filter(p=>p.id[0]==='g'&&p.id!==id)){
      const end=L.spawn(dst.id),steps=geo.path(origin.x,origin.y,end.x,end.y);
      assert(steps.length,id+' 无路到 '+dst.id);
      let prev=origin;
      for(const p of steps){assert(clear(prev,p),id+' 路线穿墙 '+dst.id);prev=p}
      assert.equal(prev.x,end.x);assert.equal(prev.y,end.y);
    }
  }
  for(const [id,x,y,u,v] of [
    ['g01',318,257,259,215],['g10',432,208,630,278],['g10',610,124,642,206],
    ['g11',432,208,277,117],['g11',432,208,505,271]
  ]){
    const a=point(id,x,y),b=point(id,u,v);
    assert(free(a)&&!free(b)&&!clear(a,b),id+' 实体边界');
    const moved=geo.move(a.x,a.y,b.x-a.x,b.y-a.y);
    const dash={...b,px:a.x,py:a.y,dash:{}};L.clip(G,dash);
    assert(free(dash)&&!dash.dash&&moved.x===dash.x&&moved.y===dash.y,id+' 冲撞未拦截');
    assert(free(geo.snap(b.x,b.y)));
  }
  // 原试段的视线起点恰好落在旧树缝。新树要封住它，并从西岸可走点隔树复核同一个目标。
  assert(!free(point('g11',620,40)),'旧树根缺口');
  for(const [id,x,y,u,v] of [['g01',151,285,171,316],['g01',692,200,746,222],['g10',470,143,534,187],['g11',554,79,762,161]]){
    const a=point(id,x,y),b=point(id,u,v);
    L.setup(id,a);
    assert(free(a)&&free(b)&&!clear(a,b));
    const t={id,...b,kind:'act',r:Math.hypot(a.x-b.x,a.y-b.y)+1};
    assert(!J.inReach(t,G),'隔障碍交互 '+id);
    assert(ydPullBlocked(G,G.player,{...b,team:1}),'隔障碍锁敌 '+id);
    assert(J.inReach({...t,...a},G));
    assert(!ydPullBlocked(G,G.player,{...a,team:1}));
  }
  L.setup('g10');
  for(const id of ['g11','g10']){
    const dest=L.spawn(id),arrival=J.target();L.nav(dest,id,12);assert(G.ridge.road?.length);
    let steps=0,stair=0;
    while(G.ridge.road&&steps++<1200){
      NOW+=TICK;tickG(G);metaEvents();drainEvents(G);
      const p=G.player;assert(p.alive&&free(p));
      const x=(p.x-pts.g10.x)*.85,y=(p.y-pts.g10.y)*.527;
      if(x>340&&x<760){assert(y> -300&&y< -126,'绕出石阶');stair++}
    }
    assert(stair>10&&steps<1200&&G.ridge.id===id,'未走完 '+id);
    if(id==='g11'){
      // 进入树下触发圈会中止寻路，必须在圈里并已进入让路步骤。
      assert(arrival.key==='m31'&&arrival.part===0&&J.inReach(arrival,G));
      assert(J.target().key==='m31'&&J.target().part===1);
      L.nav(dest,id,12);
      for(let i=0;G.ridge.road&&i<100;i++){NOW+=TICK;tickG(G);metaEvents();drainEvents(G)}
    }
    assert(Math.hypot(G.player.x-dest.x,G.player.y-dest.y)<17,id+' 落点');
  }
  console.log('涿鹿全图通过 · 306条跨区路径、5处实体与冲撞、4组交互和锁敌视线、石阶往返');
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
