// 一张地图共用同一关。只借原关卡的机制坐标，不带入房间底图、滤镜或镜头。
function twRealmClear(g){
  if(g.intr&&(g.intr.eid===g.tw.arena?.id||g.twins?.some(e=>e.id===g.intr.eid)))g.intr=null;
  g.tw.arena=null;
  g.pillars=[];g.marks=[];g.half=null;
  g.twins=null;g.twinT=g.twinG=0;
  g.m4=g.m5=g.m6=null;
  delete g.stage.wu;delete g.stage.tideAt;delete g.stage.foxAt;delete g.stage.bn;
  for(const p of g.party){
    p.ai.flee=p.ai.m6flee=null;
    p.ai.m6fire=p.ai.m6ft=p.ai.m6r=p.ai.look=0
  }
}
function twRealmSpawn(g,e,zone){
  const first=zone===7,middle=zone===12,s=DUNGEON[g.dgId].stages[TW_BOSS_STAGE[zone]];
  if(e.mob!==s.boss)return; // 双禽共用一个场地
  if(g.tw.arena)twRealmClear(g);
  const [room,x,y]=groups[e.twIdx],center=zone===15?{x:0,y:0}:unproj(x,y);
  const plate=middle&&footprints[rooms[room].gate];
  g.tw.arena={...center,id:e.id,w:plate?plate.r-plate.l:s.w||1160,h:plate?(plate.b-plate.a)/KY:s.h||800};
  // 毕方以出生点对齐阵心。二号保留原关的相对站位，四柱和幻身落点只平移一次。
  if(s.pillars){
    const [,bx,by]=first?s.mobs[0]:[null,0,0];
    g.pillars=s.pillars.map(([x,y])=>({x:center.x+x-bx,y:center.y+y-by,r:26,t:0}))
  }
  if(s.foxAt)g.stage.foxAt=s.foxAt.map(([x,y])=>[center.x+x,center.y+y]);
  if(s.bn)g.stage.bn=s.bn;
  // 尾王场以世界原点为中心。巫像、药光和潮圈沿用原场地布局。
  if(s.wu)g.stage.wu=s.wu.map(([x,y])=>[center.x+x,center.y+y]);
  if(s.tideAt)g.stage.tideAt=[center.x+s.tideAt[0],center.y+s.tideAt[1]]
}
function twRealmLoaded(g){
  if(g.pull)return;
  // 上一位首领的尸体仍可留在视野中，但柱阵、幻身落点不能延续到下一场。
  if(g.tw.arena&&(!g.boss?.alive||g.tw.arena.id!==g.boss.id))twRealmClear(g);
  // 引擎通常只在 setupStage 时初始化。分区载入时也为活着的敌人建立原版计时器。
  // 保留尸体供渲染，但不能让已死的夔成为鲲的机制来源。天柜小怪同样需要 m6。
  const active={units:g.units.filter(e=>e.team===1&&e.alive),stage:g.stage,party:g.party};
  mech2Stage(active);mech4Stage(active);mech5Stage(active);mech6Stage(active);
  g.twins=active.twins;g.twinT=active.twinT;g.twinG=active.twinG;
  g.m4=active.m4;g.m5=active.m5;g.m6=active.m6
}
