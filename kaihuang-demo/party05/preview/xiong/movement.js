// 点击、摇杆与按键优先。走到目的地或进入战斗时只清行进状态，不延长玩家接管时间。
function xiongStop(g,manual=false){
 const q=g.tw;
 q.destination=null;q.aim=q.autoAim=null;g.five.walk=g.five.order=false;
 if(manual)q.autoPause=g.t+1.5;
}
function xiongWalkTo(g,x,y){
 if(!g.player.alive||g.state!=='play')return;
 xiongStop(g,true);
 const dst=twNear(g,x,y),path=xiongRoute(...plane(g.player),...dst);
 if(!path.length){toast('这里过不去');return}
 g.tw.destination={x:dst[0],y:dst[1],path,wasFighting:g.pull};
 g.player.chase=null;g.player.pick=0;
 if(!g.pull)g.player.target=0
}
function xiongTarget(e){
 xiongStop(G,true);
 if(G.pull||e.combat)return;
 if(!xiongCanPull(G,e)){
    toast(e.mob==='jiuying'?'九婴封印未解，先击败毕方和双禽':'暂时无法接战');return
 }
 G.tw.aim=e.id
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
const xiongGuideAI=twGuide;
twGuide=function(g,u){
 if(u!==g.player){
   if(u.team===1&&u.reset&&!twFree(g,...plane(u),u.hx+SX,u.hy*KY+SY)){
     twMove(g,u,u.hx+SX,u.hy*KY+SY,8);return
   }
   if(u.team===0&&u.cast)return;
   return xiongGuideAI(g,u)
 }
 const q=g.tw,I=g.input,d=q.destination;
 if(!u.alive||Math.abs(I.mx)+Math.abs(I.my)>.05||d&&g.pull&&!d.wasFighting){
   xiongStop(g);return
 }
 if(g.pull||q.autoAim&&(!g.auto||g.manual))q.aim=q.autoAim=null;
 if(u.stun>0||u.dash||u.kb)return;
 if(HUD.mapBig&&!g.pull){u.mx=u.my=0;return}
 const e=g.byId[q.aim];
 if(e&&xiongCanPull(g,e)&&!e.combat){
   const to=plane(e);
   u.mx=u.my=0;
   // 赶路时只记意图，过早写入战斗目标会让仍在射击动作中的猎人契兽独自扑向远处。
   if(u.target===e.id)u.target=0;
   // 战士、刺客与圣骑士的接敌距离取自起手技能，不能按坦克、治疗或输出职责推断。
   const id=khOpenId(u),reach=SK[id].range;
   const range=reach==='melee'?u.r+MELEE_R:Math.min(310,reach-30);
   if(dist(u,e)>range+e.r||!twFree(g,...plane(u),...to)){
     twMove(g,u,...to,10);return
   }
   // 定点接战，技能和伤害仍走原有目标、射程和读条检查。
   if(!u.cast&&u.gcd<=0){
     u.target=e.id;
     if(castSk(g,u,id,false)==='ok'){
       // 弹道命中前可能还未进入战斗，短暂保留这次自动开怪的方向。
       if(q.autoAim===e.id)q.autoPause=Math.max(q.autoPause||0,g.t+.9);
       q.aim=q.autoAim=null
     }else if(u.target===e.id)u.target=0
   }
   return
 }
 q.aim=q.autoAim=null;
 if(d){
   u.mx=u.my=0;
   if(twMove(g,u,d.x,d.y,12))xiongStop(g);
   return
 }
 if(g.auto&&g.pull)xiongGuideAI(g,u)
};
const xiongInput=khFiveInput;
khFiveInput=function(g){
 const i=g.input;
 if(i.press.length||i.cycle||i.pot||Math.hypot(i.mx,i.my)>.05)xiongStop(g,true);
 xiongInput(g)
};
twContext=function(g){
 HUD.ctxOn=null;
 const q=g.tw;
 if(q.lockHintUntil>g.t&&(!q.lastLock||g.t-q.lastLock>5)){
   toast('九婴封印未解，先击败毕方和双禽');q.lastLock=g.t
 }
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
   const target=G.byId[G.player.target]||G.units.filter(u=>u.team===1&&xiongCanPull(G,u)&&dist(u,G.player)<440)
      .sort((a,b)=>dist(a,G.player)-dist(b,G.player))[0];
   if(target&&dist(target,G.player)<540)xiongTarget(target)
 }
},true);
