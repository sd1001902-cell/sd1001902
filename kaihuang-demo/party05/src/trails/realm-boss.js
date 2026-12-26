// 一张地图共用同一关。只借原关卡的机制坐标，不带入房间底图、滤镜或镜头。
function twRealmClear(g){
  if(g.dgId==='ruins')return;
  if(g.intr?.eid===g.tw.arena?.id)g.intr=null;
  g.tw.arena=null;
  g.pillars=[];g.marks=[];g.half=null;
  g.m4=g.m5=g.m6=null;
  delete g.stage.wu;delete g.stage.tideAt;
  for(const p of g.party){
    p.ai.flee=p.ai.m6flee=null;
    p.ai.m6fire=p.ai.m6ft=p.ai.m6r=0
  }
}
function twRealmSpawn(g,e,zone){
  const first=zone===7,s=DUNGEON[g.dgId].stages[first?1:4];
  const center=first?unproj(...groups[e.twIdx].slice(1,3)):{x:0,y:0};
  g.tw.arena={...center,id:e.id,w:s.w||1160,h:s.h||800};
  // 毕方原出生点在石柱阵中间，四柱须和它一起平移，保证柱后有遮挡区。
  if(s.pillars){
    const [,bx,by]=s.mobs.find(m=>m[0]===e.mob);
    g.pillars=s.pillars.map(([x,y])=>({x:center.x+x-bx,y:center.y+y-by,r:26,t:0}))
  }
  // 尾王场以世界原点为中心。巫像、药光和潮圈沿用原场地布局。
  if(s.wu)g.stage.wu=s.wu.map(([x,y])=>[center.x+x,center.y+y]);
  if(s.tideAt)g.stage.tideAt=[center.x+s.tideAt[0],center.y+s.tideAt[1]]
}
function twRealmLoaded(g){
  if(g.pull)return;
  // 引擎通常只在 setupStage 时初始化。分区载入时也为活着的敌人建立原版计时器。
  // 保留尸体供渲染，但不能让已死的夔成为鲲的机制来源。天柜小怪同样需要 m6。
  const active={units:g.units.filter(e=>e.team===1&&e.alive),stage:g.stage,party:g.party};
  mech4Stage(active);mech5Stage(active);mech6Stage(active);
  g.m4=active.m4;g.m5=active.m5;g.m6=active.m6
}
