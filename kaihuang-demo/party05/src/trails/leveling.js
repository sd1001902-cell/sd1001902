// 普通五人本固定走一条完整路线。五个战斗点沿用本图的营地、首领场与入口，
// 战斗表、等级、结算仍归 DUNGEON。途中经过的地区只更新地名，不发过关事件。
function twLevelGroups(){
  const stops=[2,7,twB,12,15].map(zone=>groups.find(s=>rooms[s[0]].zone===zone&&!s.extra));
  // 前哨只有一队，正对集结点排开，给两侧留出近战绕背和位移的空间。
  const [x,y]=rooms[0].at;
  stops[0][1]=x;stops[0][2]=y-145;
  return stops
}
function twLevelRoad(g){
  const q=g.tw;
  q.beaten=groups.map((s,i)=>i<g.five.done);
  q.next=Math.min(g.five.done,groups.length-1);
  q.front=groups[q.next][0];
  q.last=rooms[q.front].gate;
}
function twLevelSpawn(g,stage,travel){
  const q=g.tw,i=g.stageI,[room,x,y]=groups[i],zone=rooms[room].zone;
  twLevelRoad(g);
  q.skipped=groups.map(()=>false);
  if(!travel){
    q.where=room;
    g.five.readyAt=0;
    twPlaceParty(g,room)
  }
  q.reached=Math.max(q.reached||0,q.where);
  g.stage={...stage,n:rooms[q.where].name};
  q.arena=null;
  q.floor=twFind(g,x,y);
  if(g.cleared)return;
  stage.mobs.forEach(([mob,dx,dy],j)=>{
    // 双禽和幻殿保留原站位。其他营地围绕导航点展开，各成员共享同一场战斗。
    const offset=(j-(stage.mobs.length-1)/2)*62;
    const p=zone===12?unproj(x+dx,y+dy*KY):unproj(x+offset,y+(stage.boss?0:j%2?21:-16));
    const e=mkMob(g,mob,g.dg.lv,p.x,p.y,{hpK:stage.hpK||1,dmgK:stage.dmgK||1});
    e.twIdx=i;
    twClamp(g,e);e.hx=e.px=e.x;e.hy=e.py=e.y;
    if(mob===stage.boss){g.boss=e;twRealmSpawn(g,e,zone)}
  })
}
function twLevelTravel(g){
  const q=g.tw,where=twRoom(g.player);
  if(q.where===where)return;
  q.where=where;q.reached=Math.max(q.reached,where);
  g.stage.n=rooms[where].name;
  if(g.cleared&&where===q.front&&g.five.done<groups.length){
    for(const u of g.party){
      twResetAI(u);u.ai.flee=u.chase=u.queue=u.dash=null;u.target=0
    }
    setupStage(g,g.five.done,true);
    // 保留过区的战斗统计切换。全图使用同一坐标系，镜头和特效无需平移。
    ev(g,{k:'fiveShift',i:g.stageI,dy:0})
  }else ev(g,{k:'twEnter',place:g.stage.n})
}
function twLevelDone(g,i){
  const j=groups.findIndex(s=>s[0]===i);
  return j<0?i<g.tw.reached:g.tw.beaten[j]
}
