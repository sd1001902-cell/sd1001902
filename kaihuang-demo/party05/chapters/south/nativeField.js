// 南境五图共用原版 field。地图点位仅在场景边界换算，战斗与移动仍由 tickG 结算。
// 地图已预绘透视，纵轴抵消原相机的 KY。禁止将点位比例乘进速度、攻击距离或属性。
const PineField=(()=>{
 const active=g=>g&&g.pine&&g.pine.nativeGame===g;
 function sync(g){
    if(g.pine.voyage)return; // 航行期间角色存档始终取安全码头。
    const d=g.pine,u=g.player,p=d.p,x=u.x/d.K,y=u.y/d.KY;
    const len=Math.hypot(x-p.x,y-p.y);
    if(len>.00001){
      p.dirX=(x-p.x)/len;p.dirY=(y-p.y)/len;
      d.anim+=len*.24;
    }
    if(Math.abs(Math.cos(u.face))>.06)p.face=Math.cos(u.face)>0?1:-1;
    p.x=x;p.y=y;p.max=u.hpMax;p.hp=u.hp;p.moving=!!u.moving&&len>.00001;
    d.mode=khMode(g);d.ride=khRideSpeed(g,u)>1?g.khRide:'';
 }
 function setup(g,d){
    const {start,n,w,h}=DT.maps[d.zone],p=dFocus(d.zone,start);
    g.pine=d;g.zone={id:d.zone,n,w:w*d.K,h:h*d.KY};
    g.camp=[p.x*d.K,p.y*d.KY-70];g.bounds={t:'r',w:g.zone.w,h:g.zone.h};
    g.spawns=[];g.npcs=[];g.pull=true;return g
 }
 function attach(d){
    const headless=d.headless,p=d.p;
    d.K=2.2;d.KY=d.K/KY;d.pendingExit=null;d.waitRevive=false;
    if(!headless)resetPlay();
    const ch=d.ch, g=newField(charStats(ch),ch.fac,d.seed??(Date.now()&0xfffffff),{pine:d,at:[p.x*d.K,p.y*d.KY]});
    d.nativeGame=g;
    // opts 不存活地图，存档里只保留坐标和任务状态。
    delete g.opts.pine;
    g.bar=ch.bar;g.player.hp=clamp(p.hp||g.player.hpMax,1,g.player.hpMax);
    khMountSync(g,ch);
    if(d.zone==='hollow')g.khRide='';
    if(!headless){
       G=g;hudLayout();pineScene(g);
       CAM.x=g.player.x;CAM.y=g.player.y-40; HUD.joyTip=Capital.active()?0:1;khBeginControls();
       // 与原游戏一致。重新进场按本机偏好使用基础自动或手动，全自动只在本次游戏内生效。
       if(d.travelMode===2)khSetMode(2);d.ui=pineUI(g)
    }else{g.auto=d.mode===2;g.khBasic=d.mode===1}
    d.fight=PineFight(d,g,d.K);
    if(d.zone==='hollow')HollowFight(d,g);
    sync(g);
 }
 function ready(d){
   const g=d.nativeGame;
   if(!g)return;
   g.player.hp=clamp(d.p.hp||g.player.hpMax,1,g.player.hpMax);
   sync(g);d.q=d.story.info();d.fresh=.11;
   if(!d.headless){hudMeta();d.ui.tracker();LAST=performance.now()}
 }
 function detach(d){
   if(!d.nativeGame)return;
   if(!d.headless){
     d.travelMode=khMode(d.nativeGame);d.ui?.dispose();khReleaseControls();G=null;resetPlay();PineView.clear()
   }
   d.nativeGame=null;d.ui=null;d.pendingExit=null;d.fight=null
 }
 // 一次位移沿整段可走轨迹检验。冲锋与击退也不能越过河岸和墙。
 function clip(g,u){
   const d=g.pine;
   if(!Number.isFinite(u.x)||!Number.isFinite(u.y)){u.x=u.px;u.y=u.py;return}
   if(u.x===u.px&&u.y===u.py)return;
   if(!Number.isFinite(u.px)||!Number.isFinite(u.py)){
      const q=DT.snap(d.zone,u.x/d.K,u.y/d.KY);u.x=q.x*d.K;u.y=q.y*d.KY;return
   }
   const a={x:u.px/d.K,y:u.py/d.KY},b={x:u.x/d.K,y:u.y/d.KY};
   if(!DT.free(d.zone,a.x,a.y)){
      const q=DT.snap(d.zone,b.x,b.y);u.x=u.px=q.x*d.K;u.y=u.py=q.y*d.KY;return
   }
   if(DT.clear(d.zone,a,b))return;
   const q=DT.move(d.zone,a,b.x-a.x,b.y-a.y);
   u.x=q.x*d.K;u.y=q.y*d.KY;
   if(Math.hypot(u.x-u.px,u.y-u.py)<.005){u.moving=0;if(u.dash)u.dash=null}
 }
 function beforeTick(g){
    if(g.pine.zone==='hollow')g.khRide='';
    const d=g.pine,I=g.input;
    d.t+=TICK;d.state.seconds+=TICK;d.fresh-=TICK;d.saveIn-=TICK;
    d.roadLimit=null;d.mode=khMode(g);d.weak=!d.headless&&(FX.low||khSamplePerf.step>=2);
    d.handPressed=!d.headless&&JOY.on;
    if(g.auto&&(I.mx||I.my||d.trip&&!d.fight.battle()))autoAnchor();
    if(d.trip&&(d.handPressed||I.mx||I.my||I.press.length||I.target||I.cycle||!g.player.alive))d.stop();
 }
 // 寻路仅产生方向输入。手动移动、速度、减速、坐骑与走路动画都走 unitUpdate。
 function navigate(g){
   const d=g.pine,u=g.player;
   if(!d.trip)return;
   let node;
   while((node=d.road[d.roadIdx])&&Math.hypot(node.x*d.K-u.x,node.y*d.KY-u.y)<.08)d.roadIdx++;
   u.mx=u.my=0;
   if(!node){
      const to=d.trip.zone;
      if(to&&to!==d.zone&&dPortal(d.zone,to)){
        if(d.fight.info().battle){d.guide('脱战后继续赶路');d.fight.cancel?.();return}
        d.pendingExit=to==='marsh'?'marsh':DORDER[DORDER.indexOf(d.zone)+Math.sign(DORDER.indexOf(to)-DORDER.indexOf(d.zone))];
      }else d.finishWalk();
      return
   }
   const dx=node.x*d.K-u.x,dy=node.y*d.KY-u.y,r=Math.hypot(dx,dy);
   u.mx=dx/r;u.my=dy/r;
   d.roadLimit=r;
 }
 function finishRoute(d){
   if(!d?.pendingExit)return false;
   const to=d.pendingExit,from=d.zone;d.pendingExit=null;
   d.gate(to,true);if(d.zone===from)d.stop();
   return true
 }
 function field(g,dt){
   const d=g.pine,p=g.player;
   if(!p.alive&&!d.waitRevive){d.stop();d.waitRevive=true;d.story.event('death',{by:d.fight.killer?.()})}
   const ox=d.p.x,oy=d.p.y;
   sync(g);
   d.fight.field(dt);
   // 沿用原版野外死亡、重生时钟及恢复量。怪物复刷新点由本村维护。
   fieldTick(g,dt);
   if(d.waitRevive&&p.alive){d.fight.revived?.();d.waitRevive=false;p.mx=p.my=0;sync(g)}
   if(p.alive){
     if(d.trip&&(!g.auto||!d.fight.battle())&&d.road[d.roadIdx]&&!p.stun&&!hasBuff(p,'root')){
       if(Math.hypot(d.p.x-ox,d.p.y-oy)>.0001)d.arriveIn=0;
       else if((d.arriveIn+=dt)>.5){d.stop();d.toast('路被挡住了，请重新选点')}
     }
     d.story.tick(dt);d.events?.tick(dt);d.wind?.tick(dt);
   }
   if(d.ch.lv!==d.prevLv){
     d.prevLv=d.ch.lv;d.fight.stats();d.fx(d.p.x,d.p.y-20,'升至 '+d.ch.lv+' 级','#ffd665');d.level?.();d.save();d.fresh=0
   }
   if((d.statsDue-=dt)<=0){
     d.statsDue=.35;
     for(const [id,a] of Object.entries(DT.maps[d.zone].points))if(dDist(d.p,a)<32)d.state.pins[d.zone+'.'+id]=1
   }
   if(d.fresh<=0){d.fresh=.115;d.q=d.story.info();if(!d.headless)d.ui.tracker()}
   if(d.saveIn<=0)d.save();
 }
 function step(d){
    const g=d.nativeGame;
    if(!d.headless)throw Error('原生场景由 khFrame 驱动');
    if(finishRoute(d))return;
    tickG(g);g.ev.length=0;
    if(d.pendingExit)finishRoute(d)
 }
 function tap(g,pt,walk){
    if(khTownField(g)&&SCREEN!=='play')return;
    const d=g.pine;
    if(d.voyage||d.loadingHollow)return;
    if(!g.player.alive||d.handPressed||JOY.on||d.ui?.open())return;
    // 南境和井下有独立的点地入口，优先拾取与采集。摇杆只在无位移抬手时进入这里。
    if(khEcoScene.tap(g,pt.x,pt.y))return;
    const x=(CAM.x+(pt.x-LW/2-CAM.sx)/VIEW.z)/d.K;
    const y=(CAM.y+(pt.y-LH/2-CAM.sy)/(VIEW.z*KY))/d.KY;
    if(d.fight.info().battle)return;
    if(Hollow.tap(d,x,y))return;
    if((d.zone==='bell'||d.zone==='sun')&&Capital.tap(x,y))return;
    const pickup=d.story.propTarget?.(x,y);
    // 冒险者常站在机关边上办事，点得离谁近就算谁。
    if(d.friends?.tap(x,y,pickup&&dFocus(d.zone,pickup)))return;
    if(pickup)return d.walk(d.zone,pickup);
    if(d.events?.tap(x,y))return;
    const npc=d.story.residents().filter(n=>n.name&&Math.abs(x-n.x)<=13&&y>=n.y-38&&y<=n.y+4)
      .sort((a,b)=>Math.hypot(x-a.x,y-a.y+12)-Math.hypot(x-b.x,y-b.y+12))[0];
    if(npc){
      const task=d.story.info(),goal=dGoal(d,task.zone,task.at);
      if(dDist(goal,npc)<=43)return d.walk(d.zone,goal);
      const k=Math.min(1,11/Math.max(.01,dDist(d.p,npc)));
      return d.walk(d.zone,DT.move(d.zone,npc,(d.p.x-npc.x)*k,(d.p.y-npc.y)*k))
    }
    if(!walk)return;
    const q=DT.snap(d.zone,x,y);
    if(Math.hypot(q.x-x,q.y-y)<18)d.walk(d.zone,q)
 }
 return {setup,attach,ready,detach,sync,clip,beforeTick,navigate,field,finishRoute,step,tap}
})();
