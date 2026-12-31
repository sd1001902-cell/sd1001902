// 地图点选、战斗镜头点地和全自动共用 tgRoute 与 twMove。移动指令优先于自动选路。
function tgStop(g){
 const q=g.tw;
 q.destination=null;q.aim=null;q.interest=null;q.branch=null;q.resumeAt=g.t+.75;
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
   if(e.mob==='golem'&&!tgSummitOpen(G.tw))toast('请先击败朱厌和诸怀');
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
// 路线偏好只用于全自动过河。手动与基础自动下，按钮本身相当于一次点地。
function tgCrossing(g,zone){
 if(g.state!=='play'||![9,10].includes(zone))return;
 const q=g.tw,w=q.wall,branch=q.branch;
 tgStop(g);q.crossing=zone;
 if(g.auto){q.branch=branch;return}
 const dst=zone===10?tgXY(1024,175):w.open?plane(w):groups[w.pack].slice(1,3);
 tgWalkTo(g,...dst)
}
function tgBranch(g,zone){
 let total=0,progress=0;
 groups.forEach((s,i)=>{
   if(rooms[s[0]].zone===zone){total++;if(g.tw.beaten[i])progress++}
 });
 return {zone,total,progress,reachable:progress<total}
}
// 直线距离只用来剪枝。隔着坑壁或未开的裂墙仍按整条可走折线计算。
function tgNearest(g,zones,extras=true){
 const queue=[],from=plane(g.player),q=g.tw;
 for(const i of q.loaded){
   const s=groups[i],z=rooms[s[0]].zone;
   if(!s[3]||zones&&!zones.includes(z)||!extras&&s.extra)continue;
   for(const e of q.packs[i])if(!e.combat&&tgCanPull(g,e))queue.push([dist(g.player,e),e])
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
function tgNearbyPack(g){
 return g.tk.sup>=KS_NEED?null:tgNearest(g)
}
function tgChooseBranch(g,zone){
 if(g.state!=='play'||!g.player.alive||![3,4,5].includes(zone))return false;
 const e=tgNearest(g,[zone]);
 if(!e)return false;
 if(g.auto){tgStop(g);g.tw.branch=zone}
 else tgWalkTo(g,...plane(e));
 return true
}
function tgPlan(g){
 const p=g.player,q=g.tw,w=q.wall,b=q.bossGroups,k=g.tk;
 const zone=rooms[twRoom(p)].zone,west=q.beaten[b[7]],east=q.beaten[b[12]];
 if(q.branch!=null){
   const chosen=tgNearest(g,[q.branch]);
   if(chosen)return chosen;
   if(!tgBranch(g,q.branch).reachable)q.branch=null
 }
 if(q.beaten[b[15]])return tgNearbyPack(g);
 const main=(...zones)=>k.sup<KS_NEED?tgNearest(g,zones,false):null;
 // 只在外城起步时顺路选一条支路。手动走到东坡则直接从东侧进攻。
 if(!west&&!east&&zone<=5&&q.relay==null){
   const next=main(zone)||(zone===2&&main(3,4,5));
   if(next)return next
 }
 let best=Infinity,boss;
 for(const i of Object.values(b)){
   const e=q.packs[i].find(m=>tgCanPull(g,m));
   if(!e)continue;
   const d=tgPathDistance(plane(p),plane(e));
   if(d<best){best=d;boss=e}
 }
 if(!boss||best<340)return boss;
 if(!west&&!east){
   const local=zone===6||zone===13?main(zone):null;
   if(local)return local
 }
 // 两王间走北壁。未开洞从东岸返回必须绕桥，不在墙背对着并封施法。
 const westBank=[6,7,8,9].includes(zone),eastBank=[11,12,13].includes(zone);
 if(west&&!east&&westBank){
   const guard=zone!==9&&main(8);
   if(guard)return guard;
   if(q.crossing===9){
     if(!w.open){
       const ram=g.byId[w.id];
       if(!tgCanPull(g,ram))return null;
       return main(9)||ram
     }
     return main(11)||boss
   }
   return main(10)||boss
 }
 if(east&&!west&&eastBank)return main(11)||main(10)||boss;
 if(west!==east){
   const local=zone===10?main(10):zone===11&&!east?main(11):zone===8&&!west?main(8):null;
   if(local)return local
 }
 if(west&&east){
   const last=([12,13].includes(zone)&&main(13))||main(14);
   if(last)return last
 }
 return boss
}
// 已开墙时仍可绕桥。矿洞西岸延伸过了地图中线，该处以实际墙面为界。
function tgBridgeVia(g,u,goal){
 const q=g.tw,w=q.wall;
 if(goal?.twIdx==null||tgSummitOpen(q)||q.crossing!==10&&w.open)return null;
 if(goal.kind!=='boss'&&rooms[groups[goal.twIdx][0]].zone!==10)return null;
 const area=rooms[twRoom(u)].zone;
 if(area<6||area>13)return null;
 const bank=a=>{
   const [x,y]=tgUV(...plane(a));
   if(tgZone(x,y)===9)return (a.x-w.x)*w.nx+(a.y-w.y)*w.ny;
   return x-1024
 };
 const side=bank(u);
 if(side*bank(goal)>=0)return null;
 const [px,py]=tgUV(...plane(u));
 // 刚破墙时，从缺口出发到桥中心的最短路可能先穿墙。先指向自己这岸的桥头。
 if(Math.abs(py-175)<=40&&Math.abs(px-1024)<291)return null;
 return tgXY(side<0?752:1296,175)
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
 const via=tgBridgeVia(g,u,goal);
 if(via){twMove(g,u,...via,8);return}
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
