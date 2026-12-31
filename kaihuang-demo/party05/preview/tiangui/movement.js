// 地图点选、战斗镜头点地和全自动共用 tgRoute 与 twMove。移动指令优先于自动选路。
function tgStop(g){
 const q=g.tw;
 q.destination=null;q.aim=null;q.interest=null;q.resumeAt=g.t+.75;
 g.five.walk=g.five.order=false
}
function tgWalkTo(g,x,y){
 if(!g.player.alive||g.state!=='play')return;
 tgStop(g);
 const dst=twNear(g,x,y),path=tgRoute(...plane(g.player),...dst);
 if(!path.length){toast('这里过不去');return}
 g.tw.destination={x:dst[0],y:dst[1],path,wasFighting:g.pull};
 g.player.chase=null;g.player.pick=0;
 if(!g.pull)g.player.target=0
}
function tgTarget(e){
 tgStop(G);
 if(e.combat)return;
 if(!tgCanPull(G,e)){
   if(e.mob==='tg_jiufeng'&&!tgSummitOpen(G.tw))toast('请先击败巴蛇和龙螭');
   else toast(e.kind==='boss'&&G.tw.activeBoss!=null?'已有首领在交战':'暂时无法接战');
   return
 }
 G.tw.aim=e.id;G.tw.pullAtPick=G.pull;
 G.player.chase=null;G.player.pick=0
}
function tgGroundDown(e,p,left){
 if(e.button>0)return true;
 const X=CAM.x+SX+(p.x-LW/2-CAM.sx)/VIEW.z;
 const Y=CAM.y*KY+SY+(p.y-LH/2-CAM.sy)/VIEW.z;
 if(left){
   if(!JOY.on){
     startJoy(e.pointerId,p);
     PT.set(e.pointerId,{role:'tgWalk',x:p.x,y:p.y,X,Y})
   }
 }else tgWalkTo(G,X,Y);
 return true
}
const tgUp=onUp;
onUp=function(e){
 const tap=PT.get(e.pointerId);
 if(tap?.role==='tgWalk'&&e.type==='pointerup'&&live()&&khWalk.quick()){
   const p=toLog(e);
   if(Math.hypot(tap.x-p.x,tap.y-p.y)<9)tgWalkTo(G,tap.X,tap.Y)
 }
 tgUp(e)
};
twMarch=function(g,u){
 const p=g.player;
 if(u===p)return;
 const [X,Y]=plane(p),slot=g.party.indexOf(u),i=slot-(slot>g.party.indexOf(p)?1:0);
 // 按玩家以外的四人排队。切换战士或法师后都给中心留位，避免长时间叠在治疗身上。
 let dx=[-62,62,-118,118][i],dy=i<2?18:55;
 if(dist(u,p)>230||!twFree(g,X,Y,X+dx,Y+dy)){dx=0;dy=0}
 twMove(g,u,X+dx,Y+dy,dx?8:42)
};

// 比较折线的实际战斗距离，不能用画面上的直线距离把队伍拉到峡谷对岸。
function tgPathDistance(a,b){
 const path=tgRoute(...a,...b);
 if(path.length<2)return Infinity;
 let d=0;
 for(let j=1;j<path.length;j++)d+=Math.hypot(path[j][0]-path[j-1][0],(path[j][1]-path[j-1][1])/KY);
 return d
}
// 尾王后补组、地图主动选怪共用。直线距离只作下界，已找到更近通路时不再搜索远端。
function tgNearbyPack(g){
 if(g.tk.sup>=KS_NEED)return null;
 const from=plane(g.player),queue=[];
 for(const i of g.tw.loaded){
   if(!groups[i][3])continue;
   for(const e of g.tw.packs[i])if(tgCanPull(g,e)&&!e.combat)queue.push([dist(g.player,e),e])
 }
 queue.sort((a,b)=>a[0]-b[0]);
 let best=Infinity,goal=null;
 for(const [min,e] of queue){
   if(min>=best)break;
   const d=tgPathDistance(from,plane(e));
   if(d<best){best=d;goal=e}
 }
 return goal
}
function tgPlan(g){
 const p=g.player,q=g.tw,from=plane(p);
 if(q.beaten[q.bossGroups[15]])return tgNearbyPack(g);
 let best=Infinity,boss;
 for(const i of Object.values(q.bossGroups)){
   const e=q.packs[i].find(m=>tgCanPull(g,m));
   if(!e)continue;
   const d=tgPathDistance(from,plane(e));
   if(d<best){best=d;boss=e}
 }
 if(!boss||best<340||g.tk.sup>=KS_NEED)return boss;
 const b=q.bossGroups,defeated=Number(q.beaten[b[7]])+Number(q.beaten[b[12]]);
 // 把规划中的顺路镇压作为绕行偏好，到达首领后仍可立即开战。
 const useful=g.tk.sup<[3400,7000,KS_NEED][defeated];
 let score=Infinity,goal=boss;
 const to=plane(boss);
 // 每组仅计算视野内最近一只。绕行后的剩余路程必须更短，不能离开主路回头凑镇压。
 for(const i of q.loaded){
   if(!groups[i][3])continue;
   let mob,d=Infinity;
   for(const e of q.packs[i]){
     const gap=dist(p,e);
     if(gap>=d||gap>1050||!tgCanPull(g,e)||!twFree(g,...from,...plane(e)))continue;
     d=gap;mob=e
   }
   if(!mob)continue;
   const remaining=tgPathDistance(plane(mob),to),extra=d+remaining-best;
   const cost=d+Math.max(0,extra)*.6;
   if(remaining>best-45||extra>(useful?500:80)||cost>=score)continue;
   score=cost;goal=mob
 }
 return goal
}
function tgAutoWalk(g,u){
 const q=g.tw;
 if(!g.auto||g.manual||g.pull||u.cast||g.t<q.resumeAt)return;
 let goal=g.byId[q.interest];
 // 巡逻可能离开折线，绕过山崖也会看见新的怪群。按秒复查目标，不在每帧重跑整图寻路。
 if(!tgCanPull(g,goal)||g.t>=q.replanAt){
   goal=tgPlan(g);
   q.interest=goal?.id;
   q.replanAt=g.t+1.5;
   if(!goal){q.resumeAt=g.t+.35;return}
   q.next=goal.twIdx
 }
 // 只走进警戒范围，由同一套视线和接战判定唤醒整组，避免远程隔墙引怪。
 twMove(g,u,...plane(goal),48)
}

const tgGuideAI=twGuide;
twGuide=function(g,u){
 if(u!==g.player){
   if(u.team===1&&u.reset&&!twFree(g,...plane(u),u.hx+SX,u.hy*KY+SY)){
     twMove(g,u,u.hx+SX,u.hy*KY+SY,8);return
   }
   if(u.team===0&&u.cast)return;
   return tgGuideAI(g,u)
 }
 const q=g.tw,I=g.input,d=q.destination;
 if(!u.alive||Math.abs(I.mx)+Math.abs(I.my)>.05||d&&g.pull&&!d.wasFighting){
   tgStop(g);return
 }
 if(u.stun>0||u.dash||u.kb)return;
 if(HUD.mapBig&&!g.pull){u.mx=u.my=0;return}
 const e=g.byId[q.aim];
 if(e&&tgCanPull(g,e)&&!e.combat){
   // 远处点名途中遇敌，先打眼前这组。战斗中显式点另一组仍可主动连拉。
   if(g.pull&&!q.pullAtPick)return tgGuideAI(g,u);
   const to=plane(e);
   u.mx=u.my=0;u.target=e.id;
   const range=CLS[u.cls].auto?.melee?u.r+MELEE_R-6:Math.min(310,CLS[u.cls].rng-30);
   if(dist(u,e)>range+e.r||!twFree(g,...plane(u),...to)){
     // 重选的远目标可能跨越数次接战。只在脱战行进时清理已经结束的射击动作，
     // 防止契兽把上一次射击当成对远方目标的指令，提前冲出队伍。
     if(!g.pull&&u.pet&&!u.cast&&u.act==='shoot'&&u.actT>=.5)u.act='';
     twMove(g,u,...to,10);return
   }
   if(!u.cast&&u.gcd<=0)castSk(g,u,khOpenId(u),false);
   if(u.cast)q.aim=null;
   return
 }
 q.aim=null;
 if(d){
   u.mx=u.my=0;
   if(twMove(g,u,d.x,d.y,12))tgStop(g);
   return
 }
 if(g.auto&&g.pull)tgGuideAI(g,u);
 else if(g.auto)tgAutoWalk(g,u)
};
const tgInput=khFiveInput;
khFiveInput=function(g){
 const i=g.input;
 if(i.press.length||i.cycle||i.pot||Math.hypot(i.mx,i.my)>.05)tgStop(g);
 if(!g.auto)g.tw.interest=null;
 tgInput(g)
};
twContext=function(g){
 HUD.ctxOn=null;
 const q=g.tw;
 if(!q.discovered.has(q.where)){
   q.discovered.add(q.where);
   if(!g.pull&&!HUD.mapBig)feed('发现 · '+rooms[q.where].name,'#b8f0cc')
 }
};
window.addEventListener('keydown',e=>{
 if(!G?.tw||!live()||e.repeat)return;
 const key=e.key.toLowerCase();
 if(key==='m'||HUD.mapBig&&key==='escape'){
   e.stopImmediatePropagation();e.preventDefault();HUD.mapBig=!HUD.mapBig;khReleaseControls(true);return
 }
 if(/^(w|a|s|d|arrowup|arrowleft|arrowdown|arrowright)$/.test(key))HUD.mapBig=false;
 if(key===' '&&!HUD.mapBig&&!G.pull){
   e.preventDefault();e.stopImmediatePropagation();
   const target=G.byId[G.player.target]||G.units.filter(u=>u.team===1&&tgCanPull(G,u)&&dist(u,G.player)<440)
      .sort((a,b)=>dist(a,G.player)-dist(b,G.player))[0];
   if(target&&dist(target,G.player)<540)tgTarget(target)
 }
},true);
