// 每组小怪独立接战。给保留在场的单位更新巡逻锚点，整组离开后只清自己的残弹。
function xiongCanPull(g,e){
 if(!e?.alive||e.reset||e.team!==1||g.state!=='play')return false;
 const q=g.tw,i=e.twIdx;
 return i==null?!!e.combat:!q.beaten[i]&&!q.packs[i].some(m=>m.alive&&m.reset)
}
;(()=>{
 const pull=engage,blocked=ydPullBlocked;
 twGenerate=function(g){
   const q=g.tw;
   q.where=q.retryRoom??q.where??0;q.retryRoom=null;
   q.loaded=new Set();q.packs=groups.map(()=>[]);q.anchors=[];q.reached=q.where;
   q.front=rooms.length-1;q.selectedRoom=null;twDropChain(g);twRealmClear(g);
   g.stage.n=rooms[q.where].name;g.stage.boss='';g.tk.wvT=g.stageT;
   twPlaceParty(g,q.where);
   for(const [i,s] of groups.entries()){
     if(q.beaten[i])continue;
     const first=g.units.length;
     twSpawn(g,i);q.loaded.add(i);
     const pack=q.packs[i]=g.units.slice(first);
     for(const e of pack){
       e.ksOpt=1;
       if(!s.patrol)continue;
       const [x,y]=s.patrol[0],dx=e.x-(x-SX),dy=e.y-(y-SY)/KY;
       e.xgPath=s.patrol.map(([a,b])=>unproj(a+dx,b+dy*KY));
       e.xgNode=1;e.xgDirection=1;
     }
   }
   g.boss=null;
 };
 function denied(g,e,u){
   if(!g?.tw?.jade||e?.team!==1||e.combat||e.twIdx==null)return false;
   return !xiongCanPull(g,e)||(g.jadeOpening!==e.id&&!!(u&&u.team===0&&!jadeSight(g,u,e)))
 }
 ydPullBlocked=function(g,u,e){return denied(g,e,u)||blocked(g,u,e)};
 engage=function(g,e,u,...args){
   if(!g?.tw?.jade||e.twIdx==null||e.combat)return pull(g,e,u,...args);
   if(denied(g,e,u))return;
   const q=g.tw,i=e.twIdx;
   pull(g,e,u,...args);
   if(!e.combat)return;
   q.next=i;
   q.anchors[i]={x:e.x,y:e.y,out:0};
   for(const m of q.packs[i])if(m.xgPath){m.hx=m.x;m.hy=m.y}
 };
 twMob=function(g,e){
   if(!e.alive||e.combat||e.reset||e.twIdx==null)return;
   const p=g.player,d=dist(p,e);
   if(p.alive&&d<=Math.min(e.def.aggro||150,155)&&jadeSight(g,p,e)){
     engage(g,e,p);
     if(e.combat)return
   }
   if(e.xgPath){
     const path=e.xgPath;
     if(dist(e,path[e.xgNode])<12){
       if(e.xgNode===0||e.xgNode===path.length-1)e.xgDirection*=-1;
       e.xgNode+=e.xgDirection
     }
     twMove(g,e,...plane(path[e.xgNode]),6);
     const k=72/e.spd;e.mx*=k;e.my*=k
   }else if(d<320&&p.alive)e.face=datan2(p.y-e.y,p.x-e.x);
 };
 function disengage(g,pack){
   const ids=new Set(pack.map(m=>m.id));
   for(const a of g.units)if(a.alive&&ids.has(a.sumBy)){ids.add(a.id);kill(g,a,null)}
   for(const list of [g.proj,g.zones,g.fz,g.traps]){
     for(let i=list.length-1;i>=0;i--){
       const a=list[i];
       if(ids.has(a.s)||ids.has(a.tid))list.splice(i,1)
     }
   }
   for(const e of pack)if(e.alive){
     mobReset(g,e);e.enr=e.fiveRage=e.stacks=0;e.dmgK=1;
     e.down=e.stun=0;e.act='';e.shield=0;e.bc=null;e.jadeTarget=0
   }
 }
 function complete(g,i){
   const q=g.tw,k=g.tk;
   q.beaten[i]=true;q.loaded.delete(i);
   const earned=Math.min(KS_NEED-k.sup,groups[i][3]);
   if(earned>0){
     k.sup+=earned;ev(g,{k:'ksSup',v:earned});
     if(k.sup===KS_NEED)ev(g,{k:'ksFull'})
   }
 }
 function rest(g){
    if(g.pull){
      g.five.walk=g.five.order=false;
      g.proj.length=g.zones.length=g.fz.length=g.traps.length=0;
      for(const u of g.party){twResetAI(u);rmBuff(u,'dot');u.stun=0}
    }
    for(const u of g.party)if(!u.alive&&(g.pull||u.deadT>=3)){
      twResetAI(u);u.target=0;u.ai.flee=null;u.stun=0;
      u.alive=true;u.hp=Math.round(u.hpMax*.5);u.buffs.length=0;u.act='';
      twClamp(g,u);u.px=u.x;u.py=u.y;
    }
    g.pull=false;
  }

 twTick=function(g,dt){
   const q=g.tw,k=g.tk;
   if(g.state!=='play'||k.done)return;
   const where=twRoom(g.player);
   if(where!==q.where){
     q.where=where;g.stage.n=rooms[where].name;
     ev(g,{k:'twEnter',place:g.stage.n})
   }
   twGuardTick(g,dt);ksTick(g,dt);
   if(g.state!=='play')return;
   for(const i of q.loaded){
     const pack=q.packs[i],anchor=q.anchors[i];
     if(!pack.some(m=>m.alive)){complete(g,i);continue}
     if(!anchor||!pack.some(e=>e.alive&&e.combat))continue;
     // 不能因坦克与玩家分处断墙两侧而清仇恨。整队撤出才回位。
     const far=g.party.filter(u=>u.alive).every(u=>dist(u,anchor)>790);
     anchor.out=far?anchor.out+dt:0;
     if(anchor.out>=1.4){disengage(g,pack);q.anchors[i]=null}
   }
   if(g.units.some(m=>m.team===1&&m.alive&&m.combat))return;
   rest(g);
   if(q.beaten[q.next])q.next=q.beaten.indexOf(false);
   if(q.loaded.size===0&&k.sup===KS_NEED){
     g.result='win';g.state='ending';g.endIn=1.5;g.cleared=true;ksFinish(g)
   }
 };
})();
