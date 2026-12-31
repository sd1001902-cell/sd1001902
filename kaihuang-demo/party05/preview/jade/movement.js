// 石庭试玩。点地、点怪和全自动共用实际路网，手动与基础自动只接受玩家指定的目的地。
function xiongStop(g){
 const q=g.tw;
 q.destination=q.aim=q.cover=q.autoAim=null;
 q.retryAt=0;g.five.walk=g.five.order=false;
}
function jadePendingShot(g){
 return g.proj.some(a=>a.s===g.player.id&&g.byId[a.tid]?.team===1)
}
function xiongWalkTo(g,x,y){
 if(!g.player.alive||g.state!=='play')return;
 const p=g.player,q=g.tw,dst=twNear(g,x,y),path=xiongRoute(...plane(p),...dst);
 if(!path.length){toast('这里过不去');return}
 // 远程出手后弹道尚未命中，点墙后仍属于撤回命令，不能在接战那一帧丢失它。
 const retreat=g.pull||jadePendingShot(g);
 xiongStop(g);
 q.destination={x:dst[0],y:dst[1],path,wasFighting:retreat};
 if(retreat)q.cover={x:dst[0],y:dst[1],until:Infinity};
 p.chase=null;p.pick=0;
 if(!retreat)p.target=0;
}
function xiongTarget(e){
 if(!e?.alive||e.reset||!G.player.alive||G.state!=='play')return;
 if(!e.combat&&!xiongCanPull(G,e)){toast('暂时无法接战');return}
 xiongStop(G);
 G.player.chase=null;G.input.target=e.id;
 if(!e.combat)G.tw.aim=e.id;
}

function xiongGroundDown(e,p,left){
 if(e.button>0)return true;
 const X=CAM.x+SX+(p.x-LW/2-CAM.sx)/VIEW.z;
 const Y=CAM.y*KY+SY+(p.y-LH/2-CAM.sy)/VIEW.z;
 if(left){
   if(!JOY.on){
     startJoy(e.pointerId,p);
     PT.set(e.pointerId,{role:'xiongWalk',x:p.x,y:p.y,X,Y});
   }
 }else xiongWalkTo(G,X,Y);
 return true
}
const xiongUp=onUp;
onUp=function(e){
 const tap=PT.get(e.pointerId);
 if(tap?.role==='xiongWalk'&&e.type==='pointerup'&&live()&&khWalk.quick()){
   const p=toLog(e);
   if(Math.hypot(tap.x-p.x,tap.y-p.y)<9)xiongWalkTo(G,tap.X,tap.Y)
 }
 xiongUp(e)
};
twMarch=function(g,u){
 const p=g.player;
 if(u===p)return;
 const [X,Y]=plane(p),i=g.party.indexOf(u);
 let dx=[-57,51,0,-103,101][i],dy=i<3?32:61;
 if(p===g.tank&&i===2)dx=-42;
 if(dist(u,p)>230||!twFree(g,X,Y,X+dx,Y+dy)){dx=0;dy=0}
 twMove(g,u,X+dx,Y+dy,dx?16:42)
};

// 以绕过最后一个墙角、获得视线后实际还要走多远为准。路径断开就换组，
// 不拿怪群编号作路线，也不把墙另一侧的近邻当作已经够得着的目标。
function jadeBestTarget(g,limit=Infinity){
 const q=g.tw,p=g.player,from=plane(p),reach=jadePullRange(p);
 let best=null,cost=Infinity;
 for(const pack of q.packs)for(const e of pack){
   if(e.combat||!xiongCanPull(g,e)||dist(p,e)>limit)continue;
   const path=xiongRoute(...from,...plane(e));
   if(path.length<2)continue;
   let walk=0;
   for(let j=1;j<path.length;j++){
     const distance=Math.hypot(path[j][0]-path[j-1][0],(path[j][1]-path[j-1][1])/KY);
     walk+=j===path.length-1?Math.max(0,distance-reach-e.r):distance;
   }
   const score=walk+dist(p,e)*.025;
   if(score<cost){cost=score;best=e}
 }
 return best
}
function jadePullRange(u){
 return CLS[u.cls].auto?.melee||roleOf(u)==='tank'?72:Math.min(310,(CLS[u.cls].rng||360)-32)
}
function jadeAdvance(g,u,e){
 const q=g.tw,to=plane(e);
 u.mx=u.my=0;u.target=e.id;
 if(u.cast)return;
 if(dist(u,e)>jadePullRange(u)+e.r||!twFree(g,...plane(u),...to)){
   twMove(g,u,...to,10);
   return;
 }
 // 起手只走真实技能。近战距离不够或没有资源时继续接近，交给接触判定。
 if(u.gcd>0)return;
 const result=castSk(g,u,khOpenId(u),false);
 if(result==='ok'||u.cast){
   q.aim=q.autoAim=null;
   q.retryAt=g.t+1.25;
 }else twMove(g,u,...to,8);
}
const jadeBaseGuide=twGuide;
twGuide=function(g,u){
 if(u!==g.player){
   if(jadeGuide(g,u))return;
   if(u.team===0&&u.cast)return;
   return jadeBaseGuide(g,u)
 }
 const q=g.tw;
 if(!u.alive||u.stun>0||u.dash||u.kb||Math.hypot(g.input.mx,g.input.my)>.05)return;
 if(HUD.mapBig&&!g.pull){u.mx=u.my=0;return}
 if(q.destination){
   const d=q.destination;
   if(g.pull&&!d.wasFighting)q.destination=null;
   else{
     u.mx=u.my=0;
     if(twMove(g,u,d.x,d.y,9)){
       q.destination=null;
       if(q.cover)q.cover.until=g.t+3.5;
       q.retryAt=g.t+.8;
     }
     return;
   }
 }
 let e=g.byId[q.aim];
 if(e&&(e.combat||!xiongCanPull(g,e)||q.autoAim&&g.pull)){
   e=null;q.aim=q.autoAim=null;
 }
 if(!g.pull&&g.auto&&!g.manual&&!e&&!u.cast&&!q.cover&&g.t>=(q.retryAt||0)&&!jadePendingShot(g)){
   e=jadeBestTarget(g);
   if(e){
     q.aim=q.autoAim=e.id;
     q.next=e.twIdx;
   }else q.retryAt=g.t+.4;
 }
 if(e)return jadeAdvance(g,u,e);
 if(!g.pull)return;
 const guided=jadeGuide(g,u);
 // 眼前已有近战怪，也不该为追拐角外的读条怪离开玩家指定的掩体。
 if(q.cover&&!u.ai.dz){u.mx=u.my=0;return}
 if(guided)return;
 if(g.auto&&!g.manual)jadeBaseGuide(g,u)
};
const jadeFiveInput=khFiveInput;
khFiveInput=function(g){
 const q=g.tw,i=g.input;
 if(q.cover?.until<=g.t||q.wasFighting&&!g.pull)q.cover=null;
 q.wasFighting=g.pull;
 if(Math.hypot(i.mx,i.my)>.05){
   xiongStop(g);
   q.retryAt=g.t+.9;
   if(g.pull){
     const [x,y]=plane(g.player);
     q.cover={x,y,until:g.t+3.5};
   }
 }else if(i.press.length||i.cycle||i.pot){
   q.destination=q.aim=q.autoAim=null;
   if(q.cover)q.cover.until=g.t+3.5;
   q.retryAt=g.t+.7;
 }
 jadeFiveInput(g)
};
const jadeSetAuto=setAuto;
setAuto=function(on){
 if(G?.tw?.jade){
   if(!on&&G.player.cast?.khAuto)cancelCast(G,G.player);
   xiongStop(G);
 }
 return jadeSetAuto(on)
};
twContext=function(g){
 HUD.ctxOn=null;
 const q=g.tw;
 if(!q.discovered.has(q.where)){
   q.discovered.add(q.where);
   if(!g.pull&&!HUD.mapBig)feed('发现 · '+rooms[q.where].name,'#b8f0cc');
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
   const picked=G.byId[G.player.target];
   const target=picked?.alive&&!picked.reset&&dist(picked,G.player)<540?picked:jadeBestTarget(G,540);
   if(target&&dist(target,G.player)<540)xiongTarget(target)
 }
},true);
